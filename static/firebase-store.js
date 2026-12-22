/* Firebase-only CRM store. Uses official HTTPS REST APIs — no D1, server
 * Functions, WebChannel/streaming or Firebase Auth SDK account lookup. */
import {SCHEMA,CFG} from "./schema.js?v=5.6.89";
import {clean,validateRecord,cleanSettings} from "./validation.js?v=5.6.89";
import {activeBooking,updateDay,readableProfile,roleFor} from "./booking.js";
import {signIn,logout,authUser,requestReset,getDoc,listDocs,newId,put,del,commit,retryConcurrent,hasSession,savedPhoneCredentials,extractLeadImage,summarizeCallNotes} from "./firebase-rest.js?v=5.6.87";
import {normalizePhone,identityMatch,contactIssue,possibleDuplicate,importSummary} from "./ai-lead-import.js?v=5.6.88";
import {dailyReportDay,dailyActivityText,leadUpdateRef,parseLeadReply} from "./workflow.js";
const fail=message=>{throw Error(message)};
const validId=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
const owner=u=>{if(u.role!=="Owner")fail("Owner access required.")};
let cachedUser=null,cacheTime=0;
let dataCache=null;
function message(e){
 if(e.code==="FIREBASE_UPSTREAM_UNAVAILABLE")return "The CRM connection bridge could not reach Firebase. Please retry shortly.";
 if(e.code==="PERMISSION_DENIED")return "Firebase rules denied "+(e.stage||"workspace access")+". Publish firestore.rules and confirm the users document has the exact Authentication UID with Active and Admin (boolean) true.";
 if(["INVALID_LOGIN_CREDENTIALS","INVALID_PASSWORD","EMAIL_NOT_FOUND","INVALID_EMAIL"].includes(e.code))return "Incorrect Firebase email or password.";
 if(e.code==="USER_DISABLED")return "Your Firebase account is disabled.";
 if(["OPERATION_NOT_ALLOWED","CONFIGURATION_NOT_FOUND"].includes(e.code))return "Enable Email/Password in Firebase Authentication.";
 if(["TOO_MANY_ATTEMPTS_TRY_LATER","QUOTA_EXCEEDED","RESOURCE_EXHAUSTED"].includes(e.code))return "Too many requests. Please wait and retry.";
 if(e.status===401&&e.stage!=="auth")return "Your Firebase session expired. Sign in again.";
 return e.message||"Firebase request failed."
}
async function current(force=false){
 const account=await authUser();
 if(!force&&cachedUser?.id===account.uid&&Date.now()-cacheTime<60000)return cachedUser;
 const member=await getDoc("users",account.uid,"membership");
 cachedUser=readableProfile(member?.data||null,account.uid,account.email);
 cacheTime=Date.now();return cachedUser
}
async function config(){
 if(dataCache?.settings)return dataCache.settings;
 return {...CFG,...(await getDoc("crmSettings","firm","firm settings"))?.data}
}
function audit(u,action,detail){return put("crmAudit",newId(),{actor:u.email,actorUid:u.id,action,detail},{prior:null,timestamps:["created"]})}
function parseRecord(s){
 const data=s.data;if(!Object.hasOwn(SCHEMA,data.kind))return null;
 return {...data.data,kind:data.kind,id:s.id,created:data.created||"",updated:data.updated||""}
}
const resultFromRecords=(list)=>{let result=Object.fromEntries(Object.keys(SCHEMA).map(k=>[k,[]]));for(const s of list){const r=parseRecord(s);if(r)result[r.kind].push(r)}for(const arr of Object.values(result))arr.sort((a,b)=>b.created.localeCompare(a.created));return result};
const rolePolicyDefaults=()=>({Solicitor:{readRecords:true,createRecords:true,editRecords:true},Staff:{readRecords:true,createRecords:true,editRecords:true}});
function normalRolePolicy(data){const result=rolePolicyDefaults();for(const role of ["Solicitor","Staff"])for(const key of Object.keys(result[role]))if(typeof data?.[role]?.[key]==="boolean")result[role][key]=data[role][key];return result}
async function readRolePolicy(u){owner(u);try{const doc=await getDoc("crmSettings","rolePermissions","role permissions");const result={rolePolicy:normalRolePolicy(doc?.data),rolePolicyAvailable:true};if(dataCache)Object.assign(dataCache,result);return result}catch(e){if(e.code==="PERMISSION_DENIED")return {rolePolicy:rolePolicyDefaults(),rolePolicyAvailable:false};throw e}}
async function updateRolePolicy(u,p){owner(u);const role=p?.role,key=p?.key;if(!["Solicitor","Staff"].includes(role)||!Object.hasOwn(rolePolicyDefaults()[role],key)||typeof p.value!=="boolean")fail("Invalid role permission.");let saved;
 await retryConcurrent(async()=>{const doc=await getDoc("crmSettings","rolePermissions","role permissions");saved=normalRolePolicy(doc?.data);saved[role][key]=p.value;
 return [put("crmSettings","rolePermissions",saved,{prior:doc,timestamps:["updated"]}),audit(u,"Updated role permission",role+" · "+key+" · "+(p.value?"ON":"OFF"))]});
 const result={rolePolicy:saved,rolePolicyAvailable:true};if(dataCache)Object.assign(dataCache,result);return result
}
async function readWorkspaceRecords(u){try{return {records:await listDocs("crmRecords",{stage:"CRM records"}),restricted:false}}catch(e){if(e.code!=="PERMISSION_DENIED"||u.role==="Owner")throw e;const doc=await getDoc("crmSettings","rolePermissions","role permissions");const role=u.role==="Solicitor"?"Solicitor":"Staff";if(doc?.data?.[role]?.readRecords===false)return {records:[],restricted:true};throw e}}
async function state(managementOnly=false){
 // Run membership, records and settings reads concurrently, all protected by
 // the same Firebase Security Rules. No SDK polling or extra account lookup.
 const u=await current(true);
 // Verify membership before spending any record-read quota.
 const [workspace,firm]=await Promise.all([managementOnly?Promise.resolve({records:[],restricted:false}):readWorkspaceRecords(u),getDoc("crmSettings","firm","firm settings")]);const all=workspace.records;
 const settings={...CFG,...firm?.data},result=resultFromRecords(all);
 Object.assign(result,{user:u,authProvider:"firebase",settings,csrf:"",smtp:false,webhook:false,demo:false,managementOnly,recordReadRestricted:workspace.restricted});
 // Render the main dashboard without waiting on optional owner-only lists.
 // Fetch these separately in the team / audit screen through owner-state.
 if(u.role==="Owner"){result.users=dataCache?.users||[{id:u.id,firebase_uid:u.id,name:u.name,email:u.email,role:u.role,active:true}];result.audit=dataCache?.audit;result.rolePolicy=dataCache?.rolePolicy;result.rolePolicyAvailable=dataCache?.rolePolicyAvailable}
 dataCache=result;return result
}
function teamProfiles(team){return team.map(s=>({id:s.id,firebase_uid:s.id,name:s.data.Name||s.data.Email||s.id,email:s.data.Email||"",role:roleFor(s.data),active:s.data.Active===true}))}
async function teamDirectory(){
 const u=await current();owner(u);
 const users=teamProfiles(await listDocs("users",{stage:"team"}));
 if(dataCache)dataCache.users=users;return {users}
}
async function ownerState(){
 const u=await current();owner(u);
 const [team,history]=await Promise.all([listDocs("users",{stage:"team"}),listDocs("crmAudit",{maximum:100,orderBy:"created desc",stage:"audit"})]);
 const users=teamProfiles(team);
 const auditRows=history.map(s=>({...s.data,id:s.id}));
 if(dataCache){dataCache.users=users;dataCache.audit=auditRows}
 return {users,audit:auditRows}
}
const assignmentKind=kind=>kind==="leads"||kind==="tasks"||kind==="contacts";
function assignmentFields(kind,p,u,previous=null,trusted=null){
 if(!assignmentKind(kind))return p;
 // The creation actor is stamped from the authenticated membership and is not changed on reassignment.
 if(kind==="tasks")p={...p,created_by:previous?previous.created_by||"":String(u.name||u.email||"").slice(0,254),created_by_uid:previous?previous.created_by_uid||"":u.id};
 if(trusted)return {...p,...trusted,assigned_by:trusted.assigned?u.name:"",assigned_by_uid:trusted.assigned?u.id:""};
 const unchanged=previous&&p.assigned===previous.assigned;
 if(unchanged)return {...p,assigned_uid:previous.assigned_uid||"",assigned_by:previous.assigned_by||"",assigned_by_uid:previous.assigned_by_uid||""};
 const peers=[{id:u.id,name:u.name,email:u.email,active:true},...(dataCache?.users||[])].filter(x=>x.active);
 const distinct=[...new Map(peers.map(x=>[x.id,x])).values()];
 const matches=distinct.filter(x=>x.name===p.assigned||x.email.toLowerCase()===p.assigned.toLowerCase());
 return {...p,assigned_uid:matches.length===1?matches[0].id:"",assigned_by:p.assigned?u.name:"",assigned_by_uid:p.assigned?u.id:""}
}
async function resolveHandoffAssignee(u,input){
 if(!input||typeof input!=="object")fail("Choose a task assignee.");
 const uid=String(input.uid||"").trim(),email=String(input.email||"").trim().toLowerCase();
 if(uid){
  if(uid===u.id)return {assigned:u.name,assigned_uid:u.id};
  owner(u);if(!validId(uid))fail("Invalid assignee.");
  const profile=await getDoc("users",uid,"assignee");if(!profile||profile.data.Active!==true)fail("The assigned team member is not active.");
  return {assigned:profile.data.Name||profile.data.Email||uid,assigned_uid:uid}
 }
 if(!/^\S+@\S+\.\S+$/.test(email)||email.length>254)fail("Enter the assignee's exact CRM email.");
 if(email===u.email.toLowerCase())return {assigned:u.name,assigned_uid:u.id};
 if(u.role==="Owner"){
  const users=teamProfiles(await listDocs("users",{stage:"team"})),match=users.find(x=>x.active&&x.email.toLowerCase()===email);
  if(!match)fail("This email is not an active workspace member. Link the Firebase user in Team Management first.");
  return {assigned:match.name,assigned_uid:match.id}
 }
 // Solicitors may address an assignment by the exact account email. This
 // records an assignment only; it does not grant or modify user access.
 return {assigned:email,assigned_uid:""}
}
async function handoff(p,u){
 if(!["Owner","Solicitor"].includes(u.role))fail("Solicitor or owner access required to create a handoff.");
 const assignment=await resolveHandoffAssignee(u,p.assignee);
 const lead=p.lead?clean("leads",{...p.lead,...assignment}):null;
 if(lead&&!p.task)return await makeRecord("leads",lead,u,{assignment});
 if(!p.task)fail("Enter a lead or task.");
 const task=clean("tasks",{...p.task,...assignment,...(lead?{contact:lead.name}:{})});
 if(lead&&!lead.next_followup)lead.next_followup=task.date;
 validateRecord("tasks",task,await config());
 if(lead)return await makeRecord("leads",lead,u,{assignment,task});
 return await makeRecord("tasks",task,u,{assignment})
}
// Poster metadata is derived from the authenticated membership, not the form.
// Preserve the original author when any team member edits the record later.
function communicationAuthor(kind,p,u,previous=null){
 if(!["calls","conversations"].includes(kind))return p;
 if(previous)return {...p,...(typeof previous.author_name==="string"&&previous.author_name?{author_name:previous.author_name}:{}),...(typeof previous.author_uid==="string"&&previous.author_uid?{author_uid:previous.author_uid}:{})};
 return {...p,author_name:String(u.name||u.email||"").slice(0,254),author_uid:u.id}
}
const CONTACT_STAGES=["New Lead","Contacted","Intake Sent","Intake Completed","Consultation Booked","Client","On Hold","Completed","Lost Lead","Closed","Referral Partner","Other"];
const LEAD_CONTACT_STAGE={"New enquiry":"New Lead","Contacted":"Contacted","Intake sent":"Intake Sent","Intake completed":"Intake Completed","Consultation booked":"Consultation Booked","Retained":"Client","On hold":"On Hold","Completed":"Completed","Lost lead":"Lost Lead","Closed":"Closed"};
function stagePersonMatch(a,b){
 if(String(a.name||"").trim().toLowerCase()!==String(b.name||"").trim().toLowerCase())return false;
 const email=x=>String(x.email||"").trim().toLowerCase(),phone=x=>String(x.phone||"").replace(/\D/g,"").replace(/^61(?=4)/,"0");
 return !(email(a)&&email(b)&&email(a)!==email(b)&&!(phone(a)&&phone(a)===phone(b)))&&!(phone(a)&&phone(b)&&phone(a)!==phone(b)&&!(email(a)&&email(a)===email(b)));
}
const STAGE_LEAD_STATUS={"New Lead":"New enquiry","Contacted":"Contacted","Intake Sent":"Intake sent","Intake Completed":"Intake completed","Consultation Booked":"Consultation booked","Client":"Retained","Completed":"Completed","On Hold":"On hold","Lost Lead":"Lost lead","Closed":"Closed"};
function stageType(s){return s==="Client"||s==="Completed"?"Client":s==="Lost Lead"?"Not Proceeding":s==="Referral Partner"?"Referral partner":s==="Other"?"Other":"Prospective client"}
const typeStage=t=>t==="Client"?"Client":t==="Not Proceeding"?"Lost Lead":t==="Referral partner"?"Referral Partner":t==="Other"?"Other":"New Lead";
function linkedStageRecord(list,kind,p){
 const matches=list.filter(x=>x.data.kind===kind&&stagePersonMatch(p,x.data.data));return matches.length===1?matches[0]:null
}
// Only Cliff's confirmed call logs and human annotations on Melissa's handoffs
// are sent to their existing private Team Chat. No client-facing delivery.
const CLIFF_EMAIL="cliffjandee@prevailfamilylaw.com.au",MELISSA_EMAIL="melissa@prevailfamilylaw.com.au";
const identityKey=v=>String(v||"").trim().toLowerCase().replace(/\s+/g," ");
const humanAnnotation=r=>r?.channel==="Other"&&r.subject==="Annotation / Note"&&r.status==="Logged"&&r.author_name!=="AI Prevail Family Law";
function leadUpdateType(kind,r,u,previous=null){
 if(identityKey(u.email)!==CLIFF_EMAIL||!r||!r.contact)return "";
 if(previous&&previous.author_uid&&previous.author_uid!==u.id)return "";
 if(kind==="calls")return "call";
 if(kind==="conversations"&&humanAnnotation(r)&&(!previous||humanAnnotation(previous)))return "annotation";
 return "";
}
// Match the workspace's existing contact-name association, but do not route
// ambiguous same-name records or conflicting numbers to the solicitor.
function handoffPerson(rows,r){
 const key=identityKey(r.contact),people=rows.filter(x=>["leads","contacts"].includes(x.kind)&&identityKey(x.name)===key);
 if(!key||!people.length||["leads","contacts"].some(k=>people.filter(x=>x.kind===k).length>1))return null;
 if(people.length===2&&!stagePersonMatch(people[0],people[1]))return null;
 const number=normalizePhone(r.phone),known=people.map(x=>normalizePhone(x.phone)).filter(Boolean);
 if(number&&known.length&&!known.includes(number))return null;
 if(number&&rows.some(x=>["leads","contacts"].includes(x.kind)&&identityKey(x.name)!==key&&normalizePhone(x.phone)===number))return null;
 return people;
}
function assignmentToCliff(r,u){
 return r.assigned_uid?r.assigned_uid===u.id:[CLIFF_EMAIL,identityKey(u.name),"cliff jandee medrano"].includes(identityKey(r.assigned))&&!!r.assigned;
}
async function melissaHandoff(r,u){
 // Reuse the workspace snapshot as an index, then re-read its relevant
 // records to confirm current assignment/identity without scanning all
 // records on every call. An unknown contact gets a fresh list.
 let rows=Object.values(dataCache||{}).flatMap(x=>Array.isArray(x)?x:[]).filter(x=>["leads","contacts","tasks"].includes(x.kind));
 if(!rows.some(x=>x.kind==="leads"&&identityKey(x.name)===identityKey(r.contact))&&!rows.some(x=>x.kind==="tasks"&&identityKey(x.contact)===identityKey(r.contact)&&assignmentToCliff(x,u))){
  rows=(await listDocs("crmRecords",{stage:"lead update association"})).map(parseRecord).filter(Boolean);
 }
 if(!handoffPerson(rows,r))return false;
 const key=identityKey(r.contact),matches=rows.filter(x=>["leads","contacts"].includes(x.kind)&&identityKey(x.name)===key||x.kind==="tasks"&&identityKey(x.contact)===key&&assignmentToCliff(x,u)&&!!(x.assigned_by_uid||x.assigned_by));
 const fresh=(await Promise.all(matches.map(x=>getDoc("crmRecords",x.id,"lead update association")))).filter(Boolean).map(parseRecord).filter(Boolean);
 if(!handoffPerson(fresh,r))return false;
 const candidates=fresh.filter(x=>assignmentToCliff(x,u)&&(x.kind==="tasks"?identityKey(x.contact)===key:identityKey(x.name)===key));
 for(const x of candidates){
  if(x.assigned_by_uid){
   if(x.assigned_by_uid===u.id||!validId(x.assigned_by_uid))continue;
   if(u.role!=="Owner")continue;
   const sender=await getDoc("users",x.assigned_by_uid,"lead update solicitor");
   if(sender?.data.Active===true&&identityKey(sender.data.Email)===MELISSA_EMAIL)return true;
  }else if([MELISSA_EMAIL,"melissa gok"].includes(identityKey(x.assigned_by))){
   // Legacy handoffs without UID are accepted only if the active directory
   // contains an unambiguous matching authorised solicitor account.
   if(u.role!=="Owner")continue;
   const peers=await listDocs("users",{stage:"lead update solicitor"});
   if(peers.filter(x=>x.data.Active===true&&identityKey(x.data.Email)===MELISSA_EMAIL).length===1)return true;
  }
 }
 return false;
}
function leadUpdateText(type,r,{edited=false}={}){
 const raw=String(r.notes||"").trim(),browser=raw.match(/^Browser call duration: (\d+:\d+)\.\n[^\n]*(?:\n|$)/);
 const summary=browser?raw.slice(browser[0].length).trim():raw;
 const duration=browser?browser[1]:Number(r.duration)>0?r.duration+" min":"";
 const lines=type==="call"?[
  edited?"Call update by Cliff Jandee:":"Called by Cliff Jandee:",
  "Lead: "+r.contact,
  "Result: "+r.status,
  "Direction: "+r.direction,
  duration?"Duration: "+duration:"",
  r.date?"Date: "+r.date+(r.time?" "+r.time+" (Sydney time)":""):"",
  r.followup_status?"Follow-up: "+r.followup_status:"",
  r.followup_status==="Need follow-up"&&r.next_followup?"Callback date: "+r.next_followup:"",
  "Summary: "+(String(r.summary||"").trim()||summary||"No call notes provided.")
 ]:[
  edited?"Annotation updated by Cliff Jandee:":"Annotation by Cliff Jandee:",
  "Lead: "+r.contact,
  r.date?"Date: "+r.date:"",
  "Summary: "+r.message,
  r.attachments?.length?"Pictures attached in CRM: "+r.attachments.length:""
 ];
 const text=lines.filter(Boolean).join("\n"),chars=Array.from(text);
 return chars.length>4000?chars.slice(0,3900).join("")+"…\nFull details are saved in the CRM.":text;
}
async function leadUpdateWrite(kind,r,u,id,previous=null){
 const type=leadUpdateType(kind,r,u,previous);
 if(!type)return null;
 if(previous&&leadUpdateText(type,previous)===leadUpdateText(type,r)&&JSON.stringify(previous.attachments||[])===JSON.stringify(r.attachments||[]))return null;
 if(!await melissaHandoff(r,u))return null;
 const text=leadUpdateText(type,r,{edited:!!previous});
 return put("teamMessages","lead-update-"+id,{senderUid:u.id,senderEmail:u.email,text},{prior:null,timestamps:["created"]});
}
async function makeRecord(kind,p,u,handoffOptions=null){
 // A browser call can be retried after an uncertain network response. Its
 // local completed-call key is hashed with the authenticated UID, never
 // stored verbatim. Reusing the key cannot create a second call/message.
 const eventKey=kind==="calls"&&typeof p?.client_event_id==="string"&&p.client_event_id.length<=256?p.client_event_id:"";
 const eventId=eventKey?"call-"+Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(u.id+"|"+eventKey))),b=>b.toString(16).padStart(2,"0")).join(""):"";
 if(kind==="contacts"){
  const existingLeads=(dataCache?.leads||[]).filter(l=>stagePersonMatch(p,l));
  const linkedStage=existingLeads.length===1?LEAD_CONTACT_STAGE[existingLeads[0].status]:"";
  const stage=linkedStage&&(!p.stage||p.stage==="New Lead")?linkedStage:CONTACT_STAGES.includes(p.stage)?p.stage:typeStage(p.type||"Prospective client");
  p={...p,stage,type:stageType(stage),status:p.status||"Open"};
 }

 p=communicationAuthor(kind,assignmentFields(kind,clean(kind,p),u,null,handoffOptions?.assignment),u);if(kind==="tasks"){p.followup_kind="";p.followup_id=""}validateRecord(kind,p,await config());
 // Use the already loaded authorised snapshot; do not scan all records per save.
 const personKind=["leads","contacts"].includes(kind);
 const email=String(p.email||"").trim().toLowerCase(),digits=normalizePhone(p.phone),phone=digits.length>=6?digits:"";
 const identityHash=async key=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key))),b=>b.toString(16).padStart(2,"0")).join("");
 const duplicateError=()=>Object.assign(new Error("A "+(kind==="leads"?"lead":"contact")+" with this email or phone already exists. Review the existing record in Leads before adding another."),{code:"DUPLICATE_RECORD"});
 if(personKind&&(!dataCache||dataCache.managementOnly||dataCache.user?.id!==u.id))await state();
 if(personKind&&dataCache?.user?.id!==u.id)fail("Session changed. Please sign in again.");
 if(personKind&&(dataCache?.[kind]||[]).some(r=>identityMatch(p,r)))throw duplicateError();
 // Manual and AI creations share deterministic identity IDs, preventing simultaneous
 // identical entries or an uncertain response retry from creating another record.
 const stableKey=personKind?(kind==="leads"?email||phone:phone||email):"";
 const stableId=stableKey?(kind==="leads"?"ai-":"ai-contact-")+await identityHash(stableKey):"";
 const id=handoffOptions?.recordId||eventId||stableId||newId();
 const existingCall=async()=>{
  if(!eventId)return null;
  const old=await getDoc("crmRecords",id,"existing call outcome");
  if(!old)return null;
  if(old.data.kind!==kind||old.data.data.author_uid!==u.id)fail("Unable to confirm the existing call outcome.");
  if(Object.keys(p).some(k=>JSON.stringify(old.data.data[k]??(k==="summary"?"":undefined))!==JSON.stringify(p[k])))fail("This call was already saved. Open Call History to edit its outcome.");
  const sent=identityKey(u.email)===CLIFF_EMAIL&&!!await getDoc("teamMessages","lead-update-"+id,"existing call update");
  return {id,solicitorUpdated:sent,record:parseRecord(old)};
 };
 const replay=await existingCall();if(replay)return replay;
 const followup=handoffOptions?.task?assignmentFields("tasks",clean("tasks",handoffOptions.task),u,null,handoffOptions.assignment):null;
 const taskId=followup?newId():null;
 if(followup&&kind==="leads"&&p.next_followup===followup.date){followup.followup_kind="leads";followup.followup_id=id}
 const annotation=handoffOptions?.annotation?aiAnnotation(handoffOptions.annotation,u):null,annotationId=annotation?newId():null;
 let linkedContact=null;
 if(kind==="leads"){
  const list=dataCache?.contacts||[];
  if(!list.some(c=>stagePersonMatch(c,p)||identityMatch(p,c)))
   linkedContact={name:p.name,email:p.email,phone:p.phone,stage:LEAD_CONTACT_STAGE[p.status]||"",type:stageType(LEAD_CONTACT_STAGE[p.status]||"New Lead"),status:"Open",priority:p.priority==="Normal"?"Medium":p.priority||"",service:p.service,tags:p.tags||"",notes:"",...Object.fromEntries(AI_INTAKE_FIELDS.map(k=>[k,p[k]||""]))};
 }
 const contactId=linkedContact?(handoffOptions?.contactId||(phone||email?"ai-contact-"+await identityHash(phone||email):newId())):null;
 const leadUpdate=await leadUpdateWrite(kind,p,u,id);
 let committed;try{committed=await retryConcurrent(async()=>{
  const writes=[];
  if(kind==="appointments"&&activeBooking(p)){
   const day=await getDoc("calendarDays",p.date,"booking calendar");
   const slots=updateDay(day?.data.slots||{},id,p);
   writes.push(put("calendarDays",p.date,{slots},{prior:day,timestamps:["updated"]}))
  }
  writes.push(put("crmRecords",id,{kind,data:p},{prior:null,timestamps:["created","updated"]}));
  if(linkedContact)writes.push(put("crmRecords",contactId,{kind:"contacts",data:linkedContact},{prior:null,timestamps:["created","updated"]}));
  if(followup)writes.push(put("crmRecords",taskId,{kind:"tasks",data:followup},{prior:null,timestamps:["created","updated"]}));
  if(annotation)writes.push(put("crmRecords",annotationId,{kind:"conversations",data:annotation},{prior:null,timestamps:["created","updated"]}));
  if(leadUpdate)writes.push(leadUpdate);
  writes.push(audit(u,followup?"Created lead & assigned follow-up":handoffOptions?(kind==="leads"?"Assigned lead":"Delegated task"):"Created",kind+" #"+id+(taskId?" · tasks #"+taskId:"")));return writes
 })}catch(err){if(eventId&&["ALREADY_EXISTS","FAILED_PRECONDITION"].includes(err.code)){const replay=await existingCall();if(replay)return replay}if(personKind&&stableId&&["ALREADY_EXISTS","FAILED_PRECONDITION"].includes(err.code))throw duplicateError();throw err}
 const stamp=committed?.commitTime||committed?.writeResults?.at(-1)?.updateTime;
 if(personKind&&stamp&&dataCache?.user?.id===u.id){
  const remember=(k,r)=>{const list=dataCache[k];if(Array.isArray(list)&&!list.some(x=>x.id===r.id))list.unshift(r)};
  remember(kind,{...p,kind,id,created:stamp,updated:stamp});
  if(linkedContact)remember("contacts",{...linkedContact,kind:"contacts",id:contactId,created:stamp,updated:stamp});
 }
 return {id,solicitorUpdated:!!leadUpdate,...(taskId?{taskId}:{}),...(stamp?{record:{...p,kind,id,created:stamp,updated:stamp}}:{})}
}
// This workspace's existing history references contact names. A rename must
// update only the association fields in a single version-checked commit.
export function profileRenameLinks(list,kind,id,oldName,newName){
 if(!["contacts","leads"].includes(kind)||oldName===newName)return [];
 const masters=list.filter(x=>["contacts","leads"].includes(x.data.kind));
 const oldMatches=masters.filter(x=>x.data.data.name===oldName);
 if(oldMatches.filter(x=>x.data.kind==="contacts").length>1||oldMatches.filter(x=>x.data.kind==="leads").length>1)fail("Multiple records share this name. Resolve duplicates before renaming.");
 const normalized=v=>String(v||"").trim().toLowerCase();
 if(oldMatches.length===2){
  const [a,b]=oldMatches.map(x=>x.data.data);
  const digits=v=>String(v||"").replace(/\D/g,"").replace(/^61(?=4)/,"0");
  const sameEmail=normalized(a.email)&&normalized(a.email)===normalized(b.email);
  const samePhone=digits(a.phone)&&digits(a.phone)===digits(b.phone);
  if((a.email||a.phone)&&(b.email||b.phone)&&!sameEmail&&!samePhone)fail("The lead and contact sharing this name have different contact details. Resolve the duplicate before renaming.");
 }
 if(masters.some(x=>x.id!==id&&normalized(x.data.data.name)===normalized(newName)&&x.data.data.name!==oldName)
 ||list.some(x=>!["contacts","leads"].includes(x.data.kind)&&normalized(x.data.data.contact)===normalized(newName)&&x.data.data.contact!==oldName))fail("That name is already linked to another record. Choose a distinct name.");
 const links=list.flatMap(x=>{
  if(x.id===id)return [];
  const k=x.data.kind,rec=x.data.data;
  if(["contacts","leads"].includes(k)&&rec.name===oldName)return [{doc:x,key:"name"}];
  if(Object.hasOwn(SCHEMA,k)&&Object.hasOwn(SCHEMA[k],"contact")&&rec.contact===oldName)return [{doc:x,key:"contact"}];
  return []
 });
 if(links.length>98)fail("This contact has too many linked records to rename safely at once. Contact your administrator.");
 return links
}
async function changeRecord(kind,id,p,u,remove=false,trustedAssignment=null,expectedUpdated=null){
 if(!validId(id))fail("Invalid record ID.");if(remove)owner(u);
 const cfg=await config();
 let confirmedRecord=null,solicitorUpdated=false,relatedChanged=false;
 const updateId=newId();
 const committed=await retryConcurrent(async()=>{
  const old=await getDoc("crmRecords",id,"record");
  if(!old||old.data.kind!==kind)fail("Record not found.");
  if(expectedUpdated!==null&&old.data.updated!==expectedUpdated)fail("This item changed. Refresh Tasks and try again.");
  if(kind==="conversations"&&old.data.data.status==="Sent"&&!remove)fail("Sent email history cannot be edited.");
  const previous=old.data.data,writes=[];
  let patch={...p};
  if(kind==="tasks"){patch.followup_kind=previous.followup_kind||"";patch.followup_id=previous.followup_id||""}
  if(!remove&&kind==="contacts"){
   if(Object.hasOwn(patch,"stage")&&CONTACT_STAGES.includes(patch.stage))patch.type=patch.stage==="Closed"?previous.type||"Prospective client":stageType(patch.stage);
   else if(Object.hasOwn(patch,"type")&&patch.type!==previous.type)patch.stage=typeStage(patch.type);
  }
  const next=remove?null:communicationAuthor(kind,assignmentFields(kind,clean(kind,{...previous,...patch}),u,previous,trustedAssignment),u,previous);if(next)validateRecord(kind,next,cfg);
  if(kind==="appointments"){
   const dates=[...new Set([...(activeBooking(previous)?[previous.date]:[]),...(activeBooking(next)?[next.date]:[])])];
   const docs=await Promise.all(dates.map(date=>getDoc("calendarDays",date,"booking calendar")));
   const days=new Map(dates.map((date,i)=>[date,{doc:docs[i],slots:docs[i]?.data.slots||{}}]));
   if(activeBooking(previous)){const d=days.get(previous.date);d.slots=updateDay(d.slots,id,null)}
   if(activeBooking(next)){const d=days.get(next.date);d.slots=updateDay(d.slots,id,next)}
   for(const [date,d] of days)writes.push(put("calendarDays",date,{slots:d.slots},{prior:d.doc,timestamps:["updated"]}));
  }
  if(next&&["contacts","leads"].includes(kind)){
   const renamed=next.name!==previous.name,stageChanged=kind==="contacts"&&Object.hasOwn(patch,"stage")&&next.stage!==previous.stage,leadChanged=kind==="leads"&&next.status!==previous.status;
   if(renamed||stageChanged||leadChanged){
    const list=await listDocs("crmRecords",{stage:"linked contact records"}),updates=new Map();
    const add=(doc,data)=>updates.set(doc.id,{doc,data:{...updates.get(doc.id)?.data,...data}});
    if(renamed)for(const {doc,key} of profileRenameLinks(list,kind,id,previous.name,next.name))add(doc,{[key]:next.name});
    if(stageChanged&&STAGE_LEAD_STATUS[next.stage]){
     const lead=linkedStageRecord(list,"leads",previous);
     if(lead&&(LEAD_CONTACT_STAGE[lead.data.data.status]!==next.stage))add(lead,{status:STAGE_LEAD_STATUS[next.stage]});
    }
    if(leadChanged&&LEAD_CONTACT_STAGE[next.status]){
     const contact=linkedStageRecord(list,"contacts",previous),stage=LEAD_CONTACT_STAGE[next.status];
     if(contact&&contact.data.data.type!=="Referral partner")add(contact,{stage,type:stage==="Closed"?contact.data.data.type||"Prospective client":stageType(stage)});
    }
    for(const {doc,data} of updates.values())writes.push(put("crmRecords",doc.id,{data},{prior:doc,mask:Object.keys(data).map(k=>"data."+k),timestamps:["updated"]}));
   }
  }
  // A handoff may have a task and a lead reminder for the same due date.
  // Clear or move only that verified shared schedule, not unrelated reminders.
  relatedChanged=false;
  if(next&&kind==="tasks"&&previous.status!=="Completed"&&(next.status==="Completed"||next.date!==previous.date)){
   const sourceKind=previous.followup_kind,sourceId=previous.followup_id;
   let candidate=sourceKind==="leads"&&validId(sourceId)?sourceId:null;
   if(!candidate&&!sourceKind&&old.data.created){
    const matches=(dataCache?.leads||[]).filter(l=>l.created===old.data.created&&l.name===previous.contact&&l.next_followup===previous.date&&sameWorkAssignee(l,previous));
    if(matches.length===1)candidate=matches[0].id;
   }
   if(candidate){
    const lead=await getDoc("crmRecords",candidate,"linked follow-up");
    if(lead?.data.kind==="leads"&&lead.data.data.name===previous.contact&&lead.data.data.next_followup===previous.date&&sameWorkAssignee(lead.data.data,previous)&&sameWorkAssignee(lead.data.data,next)&&(sourceKind==="leads"||lead.data.created===old.data.created)){
     writes.push(put("crmRecords",candidate,{kind:"leads",data:{...lead.data.data,next_followup:next.status==="Completed"?"":next.date}},{prior:lead,rawFields:{created:lead.fields.created},timestamps:["updated"]}));relatedChanged=true
    }
   }
   if(sourceKind==="calls"&&validId(sourceId)){
    const call=await getDoc("crmRecords",sourceId,"linked callback");
    if(call?.data.kind==="calls"&&call.data.data.contact===previous.contact&&call.data.data.next_followup===previous.date){
     const patch=next.status==="Completed"?{next_followup:"",followup_status:"Finished"}:{next_followup:next.date,followup_status:"Need follow-up"};
     writes.push(put("crmRecords",sourceId,{kind:"calls",data:{...call.data.data,...patch}},{prior:call,rawFields:{created:call.fields.created},timestamps:["updated"]}));relatedChanged=true
    }
   }
  }
  if(remove)writes.push(del("crmRecords",id,old));
  else writes.push(put("crmRecords",id,{kind,data:next},{prior:old,rawFields:{created:old.fields.created},timestamps:["updated"]}));
  confirmedRecord=next?{...next,kind,id,created:old.data.created||""}:null;
  const leadUpdate=next?await leadUpdateWrite(kind,next,u,updateId,previous):null;
  solicitorUpdated=!!leadUpdate;if(leadUpdate)writes.push(leadUpdate);
  writes.push(audit(u,remove?"Deleted":"Updated",kind+" #"+id));return writes
 });
 const stamp=committed?.commitTime||committed?.writeResults?.at(-1)?.updateTime;
 return {id,ok:true,solicitorUpdated,relatedChanged,...(confirmedRecord&&stamp?{record:{...confirmedRecord,updated:stamp}}:{})}
}
function sameWorkAssignee(a,b){
 if(a.assigned_uid&&b.assigned_uid)return a.assigned_uid===b.assigned_uid;
 return !!a.assigned&&identityKey(a.assigned)===identityKey(b.assigned)
}
function workAssignedTo(r,u){return r.assigned_uid?r.assigned_uid===u.id:!!r.assigned&&[u.name,u.email,u.email?.split("@")[0]].map(identityKey).includes(identityKey(r.assigned))}
const workDay=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
async function followupAction(input,u){
 const {kind,id,action,expectedUpdated,newDate,relatedLeadId,relatedLeadUpdated}=input||{};
 const done=action==="done"||action==="dismiss",schedule=action==="reschedule"?newDate:"";
 if(!["tasks","leads","contacts","calls"].includes(kind)||!validId(id)||!["done","dismiss","reschedule","clear-date"].includes(action)||typeof expectedUpdated!=="string"||!expectedUpdated)fail("Invalid follow-up action.");
 if(action==="reschedule"&&(!/^\d{4}-\d{2}-\d{2}$/.test(newDate||"")||!Number.isFinite(Date.parse(newDate))||new Date(newDate).toISOString().slice(0,10)!==newDate))fail("Choose a valid follow-up date.");
 if(relatedLeadId&&(kind!=="calls"||!validId(relatedLeadId)||typeof relatedLeadUpdated!=="string"||!relatedLeadUpdated))fail("Invalid linked reminder.");
 if(kind==="tasks"){
  const task=await getDoc("crmRecords",id,"follow-up task");
  if(!task||task.data.kind!==kind||task.data.updated!==expectedUpdated||task.data.data.status==="Completed")fail("This task changed. Refresh Tasks and try again.");
  if(u.role!=="Owner"&&!workAssignedTo(task.data.data,u))fail("This task is not assigned to you.");
  return changeRecord(kind,id,done?{status:"Completed"}:{date:schedule},u,false,null,expectedUpdated)
 }
 const historyId=newId(),updateId=newId();let solicitorUpdated=false;
 await retryConcurrent(async()=>{
  const source=await getDoc("crmRecords",id,"follow-up");
  if(!source||source.data.kind!==kind||source.data.updated!==expectedUpdated)fail("This follow-up changed. Refresh Tasks and try again.");
  const currentRecord=parseRecord(source),name=kind==="calls"?currentRecord.contact:currentRecord.name;
  const rows=(await listDocs("crmRecords",{stage:"follow-up association"})).map(parseRecord).filter(Boolean);
  const people=handoffPerson(rows,{contact:name,phone:currentRecord.phone});
  if(kind==="calls"&&!people&&u.role!=="Owner")fail("Resolve the linked contact before modifying this callback.");
  const person=people?.find(x=>x.kind==="contacts"),lead=people?.find(x=>x.kind==="leads");
  const ownerRecord=currentRecord.assigned_uid||currentRecord.assigned?currentRecord:lead?.assigned_uid||lead?.assigned?lead:person||{};
  if(u.role!=="Owner"&&!workAssignedTo(ownerRecord,u))fail("This follow-up is not assigned to you.");
  if(kind==="calls"){
   const matching=rows.filter(r=>r.kind==="calls"&&r.contact===name).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||String(b.time||"").localeCompare(String(a.time||""))||String(b.created).localeCompare(String(a.created)));
   if(matching[0]?.id!==id||!(currentRecord.followup_status==="Need follow-up"||currentRecord.next_followup&&!currentRecord.followup_status))fail("This callback is no longer pending.");
  }else if(kind==="contacts"){
   if(currentRecord.stage!=="New Lead"&&!(currentRecord.type==="Prospective client"&&!currentRecord.stage))fail("This is no longer a new lead.");
   if(lead)fail("Open the linked lead follow-up instead.");
  }else if(["Closed","Lost lead","Completed"].includes(currentRecord.status)||!currentRecord.next_followup&&currentRecord.status!=="New enquiry")fail("This follow-up is no longer pending.");
  const writes=[],existingReview=rows.some(r=>r.kind==="tasks"&&r.followup_kind===kind&&r.followup_id===id);
  if(kind!=="calls"&&!currentRecord.next_followup&&existingReview)fail("This lead review has already been handled.");
  // A displayed combined callback may finish or reschedule the matching lead
  // reminder too. Verify both record versions, identity, assignee and dates.
  let pairedLead=null;
  if(relatedLeadId){
   pairedLead=await getDoc("crmRecords",relatedLeadId,"paired lead reminder");
   const linked=pairedLead?.data.data;
   if(!linked||pairedLead.data.kind!=="leads"||pairedLead.data.updated!==relatedLeadUpdated||lead?.id!==relatedLeadId||!linked.next_followup||["Closed","Lost lead","Completed"].includes(linked.status)||(currentRecord.next_followup&&currentRecord.next_followup!==linked.next_followup)||!(sameWorkAssignee(ownerRecord,linked)||!ownerRecord.assigned&&!ownerRecord.assigned_uid&&!linked.assigned&&!linked.assigned_uid))fail("The linked reminder changed. Refresh Tasks and try again.");
   if(u.role!=="Owner"&&!workAssignedTo(linked,u))fail("The linked reminder is not assigned to you.");
   const hasSeparateAssignment=rows.some(t=>t.kind==="tasks"&&t.contact===linked.name&&t.date===linked.next_followup&&sameWorkAssignee(t,linked)&&((t.followup_kind==="leads"&&t.followup_id===relatedLeadId)||!t.followup_kind&&!!lead.created&&t.created===lead.created)&&(t.status!=="Completed"||t.updated&&t.updated>=lead.updated));
   if(hasSeparateAssignment)fail("This lead has a separate linked assignment. Refresh Tasks and try again.");
   writes.push(put("crmRecords",relatedLeadId,{kind:"leads",data:{...linked,next_followup:done?"":schedule}},{prior:pairedLead,rawFields:{created:pairedLead.fields.created},timestamps:["updated"]}))
  }
  const patch=kind==="calls"?(done?{next_followup:"",followup_status:"Finished"}:{next_followup:schedule,followup_status:"Need follow-up"}):kind==="leads"?{next_followup:done?"":schedule}:{};
  writes.push(put("crmRecords",id,{kind,data:{...source.data.data,...patch}},{prior:source,rawFields:{created:source.fields.created},timestamps:["updated"]}));
  // Each standalone completed follow-up becomes a real completed task, so
  // the unified progress total and history remain accurate after refresh.
  if(done||kind==="contacts"||kind==="leads"&&action==="clear-date"){
   const task=clean("tasks",{title:kind==="calls"?(pairedLead?"Client follow-up":"Callback"):currentRecord.next_followup?"Lead follow-up":"New lead review",contact:name,date:done?(currentRecord.next_followup||pairedLead?.data.data.next_followup||""):schedule,status:done?"Completed":"To do",priority:"Normal",assigned:ownerRecord.assigned||u.name,assigned_uid:ownerRecord.assigned_uid||(ownerRecord.assigned?"":u.id),assigned_by:ownerRecord.assigned_by||u.name,assigned_by_uid:ownerRecord.assigned_by_uid||u.id,created_by:String(u.name||u.email||"").slice(0,254),created_by_uid:u.id,notes:action==="dismiss"?"No further follow-up needed.":done?"Follow-up marked done.":schedule?"Follow-up scheduled.":"Open follow-up without a due date.",followup_kind:kind,followup_id:id});
   validateRecord("tasks",task,await config());writes.push(put("crmRecords",historyId,{kind:"tasks",data:task},{prior:null,timestamps:["created","updated"]}));
  }
  const msg=kind==="calls"?await leadUpdateWrite(kind,{...currentRecord,...patch},u,updateId,currentRecord):null;
  solicitorUpdated=!!msg;if(msg)writes.push(msg);
  writes.push(audit(u,done?"Completed follow-up":action==="clear-date"?"Removed follow-up date":"Rescheduled follow-up",kind+" #"+id));return writes
 });
 return {ok:true,id,solicitorUpdated,relatedChanged:true}
}
const teamChatEmails=new Set(["cliffjandee@prevailfamilylaw.com.au","melissa@prevailfamilylaw.com.au"]);
function teamChatAccess(u){if(!teamChatEmails.has(String(u.email||"").toLowerCase()))fail("This private chat is available only to Cliff and Melissa.")}
// Private messages are immutable. Read only the newest window on polling; refill
// the full 100-item history if the recent window has no overlap with our cache.
let teamMessageCache=null;
async function teamMessages(u){
 teamChatAccess(u);
 const prior=teamMessageCache?.uid===u.id?teamMessageCache.rows:null;
 let rows=await listDocs("teamMessages",{maximum:prior?4:100,orderBy:"created desc",stage:"private team chat"});
 if(prior&&rows.length===4){const ids=new Set(rows.map(r=>r.id));if(!prior.some(r=>ids.has(r.id)))rows=await listDocs("teamMessages",{maximum:100,orderBy:"created desc",stage:"private team chat"});else rows=[...rows,...prior.filter(r=>!ids.has(r.id))].slice(0,100)}
 // Cache is in memory only and scoped to the authenticated identity.
 teamMessageCache={uid:u.id,rows};
 return {messages:rows.map(r=>({id:r.id,senderUid:r.data.senderUid,senderEmail:r.data.senderEmail,text:r.data.text,created:r.data.created})).reverse()}
}
const receiptTime=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(v)&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():"";
async function teamPresence(p,u){
 teamChatAccess(u);
 const mine=u.email.toLowerCase()==="cliffjandee@prevailfamilylaw.com.au"?"cliff":"melissa",peer=mine==="cliff"?"melissa":"cliff";
 const delivered=receiptTime(p?.deliveredThrough),seen=receiptTime(p?.seenThrough);
 await retryConcurrent(async()=>{
  const old=await getDoc("teamPresence",mine,"private presence");
  const deliveredThrough=[receiptTime(old?.data?.deliveredThrough),delivered,seen].sort().at(-1);
  const seenThrough=[receiptTime(old?.data?.seenThrough),seen].sort().at(-1);
  return [put("teamPresence",mine,{typing:p?.typing===true,deliveredThrough,seenThrough},{prior:old||null,timestamps:["updated"]})];
 });
 const other=await getDoc("teamPresence",peer,"private presence");
 return {peer:other?.data||null};
}
async function sendTeamMessage(p,u){
 teamChatAccess(u);
 const id=p?.id,text=typeof p?.text==="string"?p.text.trim():"";
 if(!validId(id)||!text||Array.from(text).length>4000)fail("Enter a message of 1–4,000 characters.");
 const old=await getDoc("teamMessages",id,"private team chat");
 if(old){if(old.data.senderUid===u.id&&old.data.text===text)return {message:{id,...old.data}};fail("This message ID is already in use.")}
 let result;
 try{result=await commit([put("teamMessages",id,{senderUid:u.id,senderEmail:u.email,text},{prior:null,timestamps:["created"]})])}
 catch(error){if(!["ALREADY_EXISTS","FAILED_PRECONDITION"].includes(error.code))throw error;const saved=await getDoc("teamMessages",id,"private team chat");if(saved?.data.senderUid===u.id&&saved.data.text===text)return {message:{id,...saved.data}};throw error}
 return {message:{id,senderUid:u.id,senderEmail:u.email,text,created:result.commitTime||result.writeResults?.[0]?.updateTime||""}}
}
// A reply references the immutable lead-update message. The root contact is
// looked up from stored chat, never trusted from client-supplied text.
async function replyToLeadUpdate(p,u){
 teamChatAccess(u);
 if(!validId(p?.id)||!validId(p?.replyTo)||typeof p?.text!=="string"||!p.text.trim()||Array.from(p.text).length>3400)fail("Enter a reply of 1–3,400 characters.");
 const target=await getDoc("teamMessages",p.replyTo,"private lead reply");
 if(!target||target.data.senderUid===u.id)fail("Choose an incoming lead update or reply.");
 const message={id:target.id,...target.data},direct=leadUpdateRef(message),thread=parseLeadReply(message);
 let root=direct;
 if(!root&&thread){
  const source=await getDoc("teamMessages",thread.id,"private lead update");
  if(source&&identityKey(source.data.senderEmail)===CLIFF_EMAIL)root=leadUpdateRef({id:source.id,...source.data});
 }
 if(!root||direct&&identityKey(target.data.senderEmail)!==CLIFF_EMAIL)fail("This message is not a lead update.");
 return sendTeamMessage({id:"lead-reply-"+p.id,text:"Lead reply to "+root.id+"\nLead: "+root.name+"\n"+p.text.trim()},u);
}
async function sendDailyReport(u){
 teamChatAccess(u);if(identityKey(u.email)!==CLIFF_EMAIL)fail("Only Cliff may send his daily activity report.");
 const day=dailyReportDay(),id="daily-report-"+day;
 const old=await getDoc("teamMessages",id,"daily activity report");
 if(old)return {day,alreadySent:true};
 // Fresh CRM snapshot for the most recent business day at/after 5:30pm Sydney.
 const snapshot=await state();if(snapshot.user.id!==u.id)fail("Your session changed. Please sign in again.");
 const text=dailyActivityText(snapshot,u,day);
 try{
  const result=await commit([put("teamMessages",id,{senderUid:u.id,senderEmail:u.email,text},{prior:null,timestamps:["created"]})]);
  return {day,alreadySent:false,message:{id,senderUid:u.id,senderEmail:u.email,text,created:result.commitTime||result.writeResults?.[0]?.updateTime||""}};
 }catch(error){
  if(["ALREADY_EXISTS","FAILED_PRECONDITION"].includes(error.code)&&await getDoc("teamMessages",id,"daily activity report"))return {day,alreadySent:true};
  throw error;
 }
}
async function aiCallSummary(p,u){
 teamChatAccess(u);
 if(p?.consent!==true||typeof p?.notes!=="string"||!p.notes.trim()||p.notes.length>12000)fail("Enter call notes and confirm authorised AI processing.");
 return summarizeCallNotes({notes:p.notes.trim(),consent:true});
}
const AI_INTAKE_FIELDS=["legal_timing","separated","enquiry_reason","preferred_contact","intake_details"];
function aiAnnotation({name,message,date},u){
 return {...clean("conversations",{contact:name,channel:"Other",direction:"Inbound",subject:"Annotation / Note",message,date,status:"Logged",recipient:""}),author_name:"AI Prevail Family Law",author_uid:u.id};
}
function intakeSummary(service,fields,note){
 return [service?"Area of law: "+service:"",fields.legal_timing?"When looking to obtain legal advice: "+fields.legal_timing:"",fields.separated?"Have you and your partner separated?: "+fields.separated:"",fields.enquiry_reason?"Enquiry reason: "+fields.enquiry_reason:"",fields.preferred_contact?"Preferred contact method: "+fields.preferred_contact:"",fields.intake_details?"Additional intake details:\n"+fields.intake_details:"",note?"Solicitor instructions: "+String(note).slice(0,2000):""].filter(Boolean).join("\n");
}
async function createAILead(p,u){
 teamChatAccess(u);
 if(!["Owner","Solicitor"].includes(u.role))fail("Solicitor or owner access required.");
 if(p?.consent!==true)fail("Authorised AI processing must be confirmed.");
 const result=await extractLeadImage({image:p.image,images:p.images,consent:true,intakeVersion:"5.6.62"});
 const rows=result?.leads;
 if(!Array.isArray(rows)||!rows.length||rows.length>30)fail("AI returned no valid lead rows. No leads created.");
 if(rows.length===1&&!contactIssue(rows[0]))return await saveAILead(rows[0],p,u);
 const latest=await state();if(latest.user.id!==u.id)fail("Session changed. Please sign in again.");
 const existing=[...latest.leads,...latest.contacts],results=[];
 // Each row commits its lead, linked contact, task and annotation atomically.
 // Process sequentially, checking saved rows locally rather than rereading the whole CRM for each row.
 for(const [index,row] of rows.entries()){
  const name=String(row?.name||"").trim().slice(0,150),entry={row:index+1,name};
  const issue=contactIssue(row);
  if(issue){results.push({...entry,status:"review",reason:issue});continue}
  if(possibleDuplicate(row,existing)){results.push({...entry,status:"duplicate",reason:"Existing contact or matching name; not changed"});continue}
  try{
   const saved=await saveAILead(row,p,u,latest,true);
   results.push({...entry,status:saved.status,reason:saved.status==="duplicate"?"Existing contact; not changed":""});
   if(saved.status==="created")existing.push(row);
  }catch(error){
   results.push({...entry,status:"failed",reason:"Save not confirmed; check CRM before retrying"});
   // After an uncertain write, stop rather than risk creating further records in an expired session.
   for(let i=index+1;i<rows.length;i++)results.push({row:i+1,name:String(rows[i]?.name||"").slice(0,150),status:"failed",reason:"Not attempted after save failure"});
   break;
  }
 }
 const summary=importSummary(results);
 const heading="Bulk lead import: "+summary.total+" detected · "+summary.created+" created · "+summary.duplicates+" duplicates · "+summary.review+" need review · "+summary.failed+" not confirmed";
 const details=results.map(r=>"#"+r.row+" "+(r.name||"Unreadable name")+" — "+r.status+(r.reason?": "+r.reason:"")).join("\n");
 let acknowledgement=false;
 try{
  const messages=["Automation: "+heading];
  for(const line of details.split("\n")){
   if(messages.at(-1).length+line.length+1>3900)messages.push("Automation: Bulk lead import: continued");
   messages[messages.length-1]+="\n"+line;
  }
  for(const text of messages)await sendTeamMessage({id:newId(),text},u);
  acknowledgement=true;
 }catch{}
 return {status:"bulk",summary,acknowledgement};
}
async function saveAILead(l,p,u,snapshot=null,bulk=false){
 const name=String(l.name||"").trim(),email=String(l.email||"").trim().toLowerCase(),phone=String(l.phone||"").trim();
 const normPhone=normalizePhone,digits=normPhone(phone);
 if(!name||(!email&&!phone)||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||phone&&(digits.length<6||digits.length>16))fail("AI could not identify valid contact details. No lead created.");
 const latest=snapshot||await state();if(latest.user.id!==u.id||(await authUser()).uid!==u.id)fail("Session changed. Please sign in again.");
 const sameIdentity=x=>(email&&String(x.email||"").trim().toLowerCase()===email)||(digits&&normPhone(x.phone)===digits);
 const matches=[...latest.leads,...latest.contacts].filter(sameIdentity);
 const service=String(l.service||"").trim().slice(0,500);
 const intakeFields={legal_timing:String(l.legal_timing||""),separated:String(l.separated||""),enquiry_reason:String(l.reason||""),preferred_contact:String(l.preferred_contact||""),intake_details:String(l.intake_details||"")};
 const summary=intakeSummary(service,intakeFields,p.note);
 const date=String(p.date||"");
 const priority=/^(?:asap|as soon as possible|urgent|immediately)\b/i.test(intakeFields.legal_timing.trim())&&p.priority!=="Urgent"?"Urgent":(["Low","Normal","High","Urgent"].includes(p.priority)?p.priority:"Normal");
 const duplicate=matches[0]||[...latest.leads,...latest.contacts].find(x=>String(x.name||"").trim().toLowerCase()===name.toLowerCase());
 if(duplicate){
  if(bulk)return {status:"duplicate",name:duplicate.name};
  if(String(duplicate.name||"").trim().toLowerCase().replace(/\s+/g," ")!==name.toLowerCase().replace(/\s+/g," ")||!matches.length||matches.some(x=>x.name!==duplicate.name)||matches.filter(x=>x.kind==="leads").length>1||matches.filter(x=>x.kind==="contacts").length>1)return {status:"duplicate",name:duplicate.name};
  const fields={service,...intakeFields},annotationMessage=summary||"Client contact details confirmed from the enquiry screenshot.";
  const existing=latest.conversations.some(x=>x.contact===duplicate.name&&x.author_name==="AI Prevail Family Law"&&x.message===annotationMessage);
  const annotationHash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(duplicate.id+"|"+annotationMessage));
  const annotationId="ai-note-"+Array.from(new Uint8Array(annotationHash),b=>b.toString(16).padStart(2,"0")).join("");
  let changed=false;
  await retryConcurrent(async()=>{
   const writes=[];
   for(const match of matches){
    const doc=await getDoc("crmRecords",match.id,"AI intake enrichment");
    if(!doc||doc.data.kind!==match.kind||doc.data.data.name!==duplicate.name||!sameIdentity(doc.data.data))fail("The contact changed during intake. Try again.");
    const prior=doc.data.data,patch=Object.fromEntries(Object.entries(fields).filter(([k,v])=>v&&(!String(prior[k]||"").trim()||k==="service"&&["Other","Not specified"].includes(prior[k]))));
    if(priority==="Urgent"&&/^(?:asap|as soon as possible|urgent|immediately)\b/i.test(intakeFields.legal_timing.trim())&&prior.priority!=="Urgent")patch.priority="Urgent";
    if(Object.keys(patch).length)writes.push(put("crmRecords",doc.id,{data:patch},{prior:doc,mask:Object.keys(patch).map(k=>"data."+k),timestamps:["updated"]}));
   }
   if(!existing&&!await getDoc("crmRecords",annotationId,"AI annotation duplicate check"))writes.push(put("crmRecords",annotationId,{kind:"conversations",data:aiAnnotation({name:duplicate.name,message:annotationMessage,date:workDay()},u)},{prior:null,timestamps:["created","updated"]}));
   changed=!!writes.length;
   writes.push(audit(u,changed?"AI intake enriched":"AI intake checked","Matched client intake details"));return writes;
  });
  return {status:changed?"updated":"duplicate",name:duplicate.name};
 }
 const notes=summary;
 const assignment=await resolveHandoffAssignee(u,{email:"cliffjandee@prevailfamilylaw.com.au"});
 const lead=clean("leads",{name,email,phone,source:String(l.source||"").trim()||"Referral",service:service||"Not specified",...intakeFields,status:"New enquiry",priority:priority==="Normal"?"Medium":priority,notes,next_followup:date,...assignment});
 const task=clean("tasks",{title:"Follow up new enquiry",contact:name,date,priority:priority==="Low"?"Normal":priority,status:"To do",notes,...assignment});
 validateRecord("tasks",task,await config());
 const hashKey=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,"0")).join("");
 const id="ai-"+await hashKey(email||digits);
 const contactId="ai-contact-"+await hashKey(digits||email);
 let saved;
 try{saved=await makeRecord("leads",lead,u,{assignment,task,recordId:id,contactId,annotation:{name,message:summary||"Client contact details extracted from the enquiry screenshot.",date:workDay()}})}
 catch(err){if(err.code==="DUPLICATE_RECORD")return {status:"duplicate",name};if(!["ALREADY_EXISTS","FAILED_PRECONDITION"].includes(err.code))throw err;const fresh=await state();const old=[...fresh.leads,...fresh.contacts].find(sameIdentity);if(old)return {status:"duplicate",name:old.name};throw err}
 let acknowledgement=false;if(!bulk)try{await sendTeamMessage({id:newId(),text:"Automation: Lead created for "+name+". Cliff will call the client as soon as he sees the task."},u);acknowledgement=true}catch{}
 return {status:"created",name,id:saved.id,taskId:saved.taskId,acknowledgement}
}
export async function request(path,method="GET",p=null){
 try{
  if(path==="public-config")return {ready:true,demo:false,authProvider:"firebase",hasSession:hasSession()};
  if(path==="login"&&method==="POST"){cachedUser=null;dataCache=null;teamMessageCache=null;await signIn(p.email,p.password);return {ok:true}}
  if(path==="logout"&&method==="POST"){logout();cachedUser=null;dataCache=null;teamMessageCache=null;return {ok:true}}
  if(path==="state"||path==="management-state")return await state(path==="management-state");
  if(path==="phone-credentials"&&method==="GET")return await savedPhoneCredentials();
  if(path==="owner-state")return await ownerState();
  if(path==="owner-audit"){const u=await current();owner(u);const history=await listDocs("crmAudit",{maximum:100,orderBy:"created desc",stage:"audit"});const audit=history.map(s=>({...s.data,id:s.id}));if(dataCache)dataCache.audit=audit;return {audit}}
  if(path==="team-directory")return await teamDirectory();
  if(path==="role-permissions"){const u=await current(true);return method==="GET"?await readRolePolicy(u):method==="PUT"?await updateRolePolicy(u,p):fail("Unknown permission action.");}
  const u=await current();
  if(path==="ai-lead"&&method==="POST")return await createAILead(p,u);
  if(path==="ai-call-summary"&&method==="POST")return await aiCallSummary(p,u);
  if(path==="daily-activity-report"&&method==="POST")return await sendDailyReport(u);
  if(path==="team-reply"&&method==="POST")return await replyToLeadUpdate(p,u);
  if(path==="team-presence"&&method==="POST")return await teamPresence(p,u);
  if(path==="team-messages"&&method==="GET")return await teamMessages(u);
  if(path==="team-messages"&&method==="POST")return await sendTeamMessage(p,u);
  if(path==="notification-feed"&&method==="GET"){
   // Share the recent full snapshots already read for notifications with the UI.
   // This avoids repeating the entire collection read for routine remote edits.
   const list=await listDocs("crmRecords",{maximum:10,orderBy:"updated desc",stage:"recent updates"});
   const changes=list.map(parseRecord).filter(Boolean);
   return {changes,records:changes,windowFull:list.length===10}
  }
  if(path==="followup-action"&&method==="POST")return await followupAction(p,u);
  if(path==="handoff"&&method==="POST")return await handoff(p,u);
  if(path==="settings"&&method==="PUT"){
   owner(u);let next=cleanSettings(p,await config());
   await commit([put("crmSettings","firm",next),audit(u,"Updated settings","Firm configuration")]);return {ok:true}
  }
  if(path==="users"&&method==="POST"){
   owner(u);const uid=String(p.firebase_uid||""),name=String(p.name||"").trim(),email=String(p.email||"").trim().toLowerCase(),role=p.role;
   if(!validId(uid)||uid===u.id||!name||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||!["Owner","Solicitor","Staff"].includes(role))fail("Enter the Firebase user UID, email, name and role.");
   const old=await getDoc("users",uid,"team");if(old)fail("This UID is already linked.");
   await commit([put("users",uid,{Admin:role==="Owner",Active:true,Name:name,Email:email,Role:role},{prior:null}),audit(u,"Linked Firebase user",email)]);return {ok:true}
  }
  const matchUser=path.match(/^users\/([A-Za-z0-9_-]+)$/);
  if(matchUser&&method==="PUT"){
   owner(u);const uid=matchUser[1];if(uid===u.id)fail("You cannot disable your own account.");
   const old=await getDoc("users",uid,"team");if(!old)fail("User not found.");
   await commit([put("users",uid,{Active:Boolean(Number(p.active))},{prior:old,mask:["Active"]}),audit(u,"Updated user",uid)]);return {ok:true}
  }
  if(path==="reset-password"&&method==="POST"){await requestReset(u.email);return {ok:true}}
  if(path==="send-email")fail("Live email delivery is not connected. Log your communication manually.");
  const assignmentMatch=path.match(/^records\/(contacts|leads)\/([A-Za-z0-9_-]+)\/assignment$/);
  if(assignmentMatch&&method==="PUT"){
   if(!p||typeof p.uid!=="string"||p.uid&&!validId(p.uid))fail("Choose an active team member.");
   const assignment=p.uid?await resolveHandoffAssignee(u,{uid:p.uid}):{assigned:"",assigned_uid:""};
   const saved=await changeRecord(assignmentMatch[1],assignmentMatch[2],assignment,u,false,assignment);
   return {...saved,...assignment,assigned_by:assignment.assigned?u.name:"",assigned_by_uid:assignment.assigned?u.id:""}
  }
  const match=path.match(/^records\/([a-z]+)(?:\/([A-Za-z0-9_-]+))?$/);
  if(match&&Object.hasOwn(SCHEMA,match[1])){
   if(method==="POST"&&!match[2])return await makeRecord(match[1],p,u);
   if(match[2]&&["PUT","DELETE"].includes(method))return await changeRecord(match[1],match[2],p,u,method==="DELETE")
  }
  fail("Unknown CRM action.")
 }catch(e){let err=Error(message(e));err.status=e.status;err.code=e.code;err.stage=e.stage;err.retryAt=e.retryAt;err.rateKind=e.rateKind;err.rateAttempts=e.rateAttempts;throw err}
}
