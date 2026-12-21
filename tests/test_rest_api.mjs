import assert from "node:assert/strict";
import {firebaseConfig} from "../static/firebase-config.js";
import {encodeFields,decodeFields} from "../static/firebase-rest.js";
const prefix="projects/"+firebaseConfig.projectId+"/databases/(default)/documents/";
const map=new Map();
let reads=[],authCalls=[],writeAttempt=0,commitBatches=[],authLimited=false,workspaceLimited=false;
const owner={email:"owner@example.test",uid:"ownerUID",password:"test-owner"};
const staff={email:"staff@example.test",uid:"staffUID",password:"test-staff"};
let authUsers=[owner,staff];
const timestamp=()=>new Date(Date.now()+writeAttempt++).toISOString();
function doc(path,obj){const t=timestamp();map.set(prefix+path,{name:prefix+path,fields:encodeFields(obj),createTime:t,updateTime:t})}
doc("users/"+owner.uid,{Admin:true,Active:true,Name:"Test Owner",Email:owner.email});
const claims=account=>Buffer.from(JSON.stringify({aud:firebaseConfig.projectId,iss:"https://securetoken.google.com/"+firebaseConfig.projectId,sub:account.uid,email:account.email,exp:Math.floor(Date.now()/1000)+3600})).toString("base64url");
const json=(v,status=200)=>Response.json(v,{status});
globalThis.sessionStorage={s:new Map(),getItem(k){return this.s.get(k)||null},setItem(k,v){this.s.set(k,v)},removeItem(k){this.s.delete(k)}};
globalThis.fetch=async (url,opts)=>{
 const u=new URL(url),p=opts.body?JSON.parse(opts.body):null;
 if(u.hostname==="identitytoolkit.googleapis.com"){
  authCalls.push(u.pathname);
  if(u.pathname.endsWith(":sendOobCode"))return json({email:p.email});
  assert.equal(u.pathname,"/v1/accounts:signInWithPassword");
  if(authLimited)return Response.json({error:{message:"TOO_MANY_ATTEMPTS_TRY_LATER"}},{status:400,headers:{"Retry-After":"120"}});
  const a=authUsers.find(x=>x.email===p.email&&x.password===p.password);
  if(!a)return json({error:{message:"INVALID_LOGIN_CREDENTIALS"}},400);
  return json({localId:a.uid,email:a.email,idToken:"jwt."+claims(a)+".sig",refreshToken:"refresh-test",expiresIn:"3600"})
 }
 assert.equal(u.hostname,"firestore.googleapis.com");
 assert.ok(opts.headers.Authorization.startsWith("Bearer jwt."));
 const path=u.pathname.split("/documents").at(-1);reads.push(path);
 if(workspaceLimited)return json({error:{status:"RESOURCE_EXHAUSTED"}},429);
 if(path===":commit"){
  const writes=p.writes;commitBatches.push(writes);
  // Apply atomic commit against the same snapshot; verify existence and updateTime.
  for(const w of writes){const key=w.delete||w.update.name,old=map.get(key);if(w.currentDocument?.exists===false&&old)return json({error:{status:"ALREADY_EXISTS"}},409);if(w.currentDocument?.updateTime&&old?.updateTime!==w.currentDocument.updateTime)return json({error:{status:"FAILED_PRECONDITION"}},400)}
  const t=timestamp();
  for(const w of writes){
   if(w.delete){map.delete(w.delete);continue}
   const old=map.get(w.update.name);
   let fields=w.updateMask?{...old.fields,...w.update.fields}:{...w.update.fields};
   for(const x of w.updateTransforms||[])fields[x.fieldPath]={timestampValue:t};
   map.set(w.update.name,{name:w.update.name,fields,createTime:old?.createTime||t,updateTime:t})
  }
  return json({writeResults:writes.map(()=>({updateTime:t}))})
 }
 const parts=path.split("/").filter(Boolean).map(decodeURIComponent);
 if(parts.length===2){const d=map.get(prefix+parts.join("/"));return d?json(d):json({error:{status:"NOT_FOUND"}},404)}
 if(parts.length===1){return json({documents:[...map.values()].filter(d=>d.name.startsWith(prefix+parts[0]+"/"))})}
 throw Error("Unexpected URL "+u)
};
const {request}=await import("../static/firebase-store.js");
await assert.rejects(()=>request("state"),/Please sign in/);
await assert.rejects(()=>request("login","POST",{email:owner.email,password:"wrong"}),/Incorrect Firebase/);
await request("login","POST",{email:owner.email,password:owner.password});
let state=await request("state");assert.equal(state.user.role,"Owner");assert.equal(state.leads.length,0);assert.ok(!authCalls.some(x=>x.endsWith(":lookup")));assert.ok(!reads.includes("/users"));assert.ok(!reads.includes("/crmAudit"));
let records={
 leads:{name:"Example Lead",email:"lead@example.test",source:"Website",service:"Family law advice",status:"New enquiry",priority:"Normal"},
 contacts:{name:"Other Contact",email:"other@example.test",type:"Prospective client"},
 calls:{contact:"Example Lead",direction:"Outbound",status:"Answered",duration:5,date:"2027-01-04"},
 conversations:{contact:"Example Lead",channel:"Email",direction:"Outbound",subject:"Test",message:"Test",status:"Logged",date:"2027-01-04"},
 intakes:{contact:"Example Lead",service:"Family law advice",status:"Sent",sent_date:"2027-01-04"},
 appointments:{contact:"Example Lead",service:"Family law advice",date:"2027-01-04",time:"10:00",duration:30,status:"Scheduled",fee:99},
 tasks:{title:"Follow up",contact:"Example Lead",date:"2027-01-04",priority:"High",status:"To do"},
 payments:{contact:"Example Lead",description:"Consultation",amount:99,date:"2027-01-04",status:"Paid",method:"Bank transfer"},
 matters:{title:"Example matter",contact:"Example Lead",service:"Family law advice",status:"Open"}
};
const ids={};for(const [kind,p] of Object.entries(records)){const result=await request("records/"+kind,"POST",p);ids[kind]=result.id;assert.equal(result.record.id,result.id);assert.equal(result.record.kind,kind);assert.ok(result.record.created&&result.record.updated);}
state=await request("state");assert.ok(state.contacts.some(x=>x.email==="lead@example.test"));
for(const kind of ["conversations","calls"]){const created=state[kind].find(r=>r.id===ids[kind]);assert.equal(created.author_name,"Test Owner");assert.equal(created.author_uid,owner.uid)}
const spoofed=await request("records/conversations","POST",{...records.conversations,author_name:"Wrong name",author_uid:"wrong"});
assert.equal(spoofed.record.author_name,"Test Owner");assert.equal(spoofed.record.author_uid,owner.uid);
const original=await request("records/conversations/"+spoofed.id,"PUT",{message:"Edited",author_name:"Imposter",author_uid:"wrong"});
assert.equal(original.record.author_name,"Test Owner");assert.equal(original.record.author_uid,owner.uid);

for(const [kind,id] of Object.entries(ids))assert.ok(state[kind].some(r=>r.id===id));
await assert.rejects(()=>request("records/appointments","POST",{...records.appointments,time:"10:15"}),/overlaps/);
const second=(await request("records/appointments","POST",{...records.appointments,time:"11:00"})).id;
await assert.rejects(()=>request("records/appointments/"+second,"PUT",{...records.appointments,time:"10:10"}),/overlaps/);
const updateAck=await request("records/leads/"+ids.leads,"PUT",{...records.leads,status:"Contacted"});assert.equal(updateAck.record.status,"Contacted");assert.equal(updateAck.record.id,ids.leads);assert.ok(updateAck.record.created&&updateAck.record.updated);
let changed=(await request("state")).leads.find(r=>r.id===ids.leads);assert.equal(changed.status,"Contacted");
assert.ok(map.get(prefix+"crmRecords/"+ids.leads).fields.created.timestampValue);
await request("settings","PUT",{consultation_fee:110});assert.equal((await request("state")).settings.consultation_fee,110);
await request("users","POST",{name:"Test Staff",email:staff.email,role:"Staff",firebase_uid:staff.uid});
const team=await request("owner-state");assert.equal(team.users.length,2);assert.ok(team.audit.length>0);
const directory=await request("team-directory");assert.equal(directory.users.length,2);
const handoffPayload={assignee:{uid:staff.uid},lead:{name:"Handoff Lead",email:"handoff@example.test",source:"Referral",service:"Family law advice",status:"New enquiry",priority:"High"},task:{title:"Call new enquiry",notes:"Confirm intake and schedule consultation",date:"2027-01-05",priority:"High"}};
const beforeInvalid=commitBatches.length;
await assert.rejects(()=>request("handoff","POST",{...handoffPayload,task:{...handoffPayload.task,date:"invalid"}}),/Invalid date/);
await assert.rejects(()=>request("handoff","POST",{...handoffPayload,assignee:{uid:"missingUID"}}),/not active/);
assert.equal(commitBatches.length,beforeInvalid);
const handed=await request("handoff","POST",handoffPayload);
assert.ok(handed.id&&handed.taskId);
assert.equal(commitBatches.at(-1).length,4);
state=await request("state");
const handedLead=state.leads.find(r=>r.id===handed.id),handedTask=state.tasks.find(r=>r.id===handed.taskId);
assert.equal(handedLead.assigned_uid,staff.uid);assert.equal(handedTask.assigned_uid,staff.uid);assert.equal(handedTask.assigned_by_uid,owner.uid);
assert.equal(handedTask.contact,"Handoff Lead");assert.equal(handedLead.next_followup,"2027-01-05");
const sharedHandoff=await request("handoff","POST",{...handoffPayload,lead:{...handoffPayload.lead,name:"Shared schedule",email:"shared@example.test"}});
const standalone=await request("handoff","POST",{assignee:{uid:staff.uid},task:{title:"Prepare call summary",contact:"Handoff Lead",date:"2027-01-05",priority:"Normal"}});
assert.ok(standalone.id&&!standalone.taskId);
const onlyLead=await request("handoff","POST",{assignee:{uid:staff.uid},lead:{...handoffPayload.lead,name:"Lead only",email:"another@example.test"}});assert.ok(onlyLead.id&&!onlyLead.taskId);


const contactAssignmentId=ids.contacts;
for(const priority of ["Low","Medium","High","Urgent",""]){
 const ack=await request("records/contacts/"+contactAssignmentId,"PUT",{priority});assert.equal(ack.record.priority,priority);
}
await request("records/leads/"+ids.leads,"PUT",{priority:"Low"});
state=await request("state");assert.equal(state.leads.find(r=>r.id===ids.leads).priority,"Low");
assert.equal(state.contacts.find(r=>r.id===contactAssignmentId).priority,"");
await assert.rejects(()=>request("records/contacts/"+contactAssignmentId,"PUT",{priority:"Invalid"}),/Invalid priority/);

const firstAssignment=await request("records/contacts/"+contactAssignmentId+"/assignment","PUT",{uid:staff.uid});
assert.equal(firstAssignment.assigned_uid,staff.uid);assert.equal(firstAssignment.assigned_by_uid,owner.uid);
state=await request("state");assert.equal(state.contacts.find(r=>r.id===contactAssignmentId).assigned_uid,staff.uid);
await assert.rejects(()=>request("records/contacts/"+contactAssignmentId+"/assignment","PUT",{uid:"missingUID"}),/not active/);
await request("records/contacts/"+contactAssignmentId,"PUT",{notes:"Keep assignment on unrelated edit"});
state=await request("state");assert.equal(state.contacts.find(r=>r.id===contactAssignmentId).assigned_uid,staff.uid);
await request("records/contacts/"+contactAssignmentId+"/assignment","PUT",{uid:""});
state=await request("state");assert.equal(state.contacts.find(r=>r.id===contactAssignmentId).assigned_uid,"");assert.equal(state.contacts.find(r=>r.id===contactAssignmentId).notes,"Keep assignment on unrelated edit");
await request("records/leads/"+handed.id+"/assignment","PUT",{uid:owner.uid});
state=await request("state");assert.equal(state.leads.find(r=>r.id===handed.id).assigned_uid,owner.uid);
console.log("PASS: active staff assignment by UID for contacts and linked leads, reassignment, clearing and field preservation");
await request("reset-password","POST",{});await request("logout","POST",{});
assert.equal(sessionStorage.s.size,0);
await request("login","POST",{email:staff.email,password:staff.password});assert.equal((await request("state")).user.role,"Staff");
await assert.rejects(()=>request("settings","PUT",{consultation_fee:1}),/Owner access required/);
await assert.rejects(()=>request("team-directory"),/Owner access required/);
await assert.rejects(()=>request("handoff","POST",handoffPayload),/Solicitor or owner access required/);
const editedAuthor=await request("records/conversations/"+ids.conversations,"PUT",{message:"Staff edited this",author_name:"Wrong",author_uid:staff.uid});assert.equal(editedAuthor.record.author_uid,owner.uid);assert.equal(editedAuthor.record.author_name,"Test Owner");
const staffNote=await request("records/conversations","POST",{...records.conversations,channel:"Other",subject:"Annotation / Note",author_uid:owner.uid,author_name:"Owner"});assert.equal(staffNote.record.author_name,"Test Staff");assert.equal(staffNote.record.author_uid,staff.uid);
await request("records/tasks/"+handed.taskId,"PUT",{status:"Completed"});
state=await request("state");
const completedHandoff=state.tasks.find(r=>r.id===handed.taskId);
assert.equal(completedHandoff.status,"Completed");assert.equal(completedHandoff.assigned_uid,staff.uid);assert.equal(completedHandoff.assigned_by_uid,owner.uid);assert.equal(completedHandoff.notes,"Confirm intake and schedule consultation");
assert.equal(state.leads.find(r=>r.id===handed.id).next_followup,"2027-01-05"); // reassigned to owner: a distinct responsibility
let sharedTask=state.tasks.find(r=>r.id===sharedHandoff.taskId);
await request("followup-action","POST",{kind:"tasks",id:sharedTask.id,action:"reschedule",newDate:"2027-01-08",expectedUpdated:sharedTask.updated});
state=await request("state");sharedTask=state.tasks.find(r=>r.id===sharedHandoff.taskId);
assert.equal(state.leads.find(r=>r.id===sharedHandoff.id).next_followup,"2027-01-08");
await request("followup-action","POST",{kind:"tasks",id:sharedTask.id,action:"done",expectedUpdated:sharedTask.updated});
state=await request("state");assert.equal(state.leads.find(r=>r.id===sharedHandoff.id).next_followup,"");
assert.equal(state.leads.find(r=>r.id===handed.id).status,"New enquiry");
assert.equal(completedHandoff.followup_id,handed.id);
let followLead=state.leads.find(r=>r.id===onlyLead.id);
await request("followup-action","POST",{kind:"leads",id:followLead.id,action:"reschedule",newDate:"2027-01-10",expectedUpdated:followLead.updated});
state=await request("state");followLead=state.leads.find(r=>r.id===onlyLead.id);
assert.equal(followLead.next_followup,"2027-01-10");
assert.equal(followLead.status,"New enquiry");
const doneLeadRequest={kind:"leads",id:followLead.id,action:"done",expectedUpdated:followLead.updated};
await request("followup-action","POST",doneLeadRequest);
await assert.rejects(()=>request("followup-action","POST",doneLeadRequest),/changed/);
state=await request("state");followLead=state.leads.find(r=>r.id===onlyLead.id);
assert.equal(followLead.next_followup,"");assert.equal(followLead.status,"New enquiry");
const completedFollow=state.tasks.filter(t=>t.followup_kind==="leads"&&t.followup_id===onlyLead.id);
assert.equal(completedFollow.length,1);assert.equal(completedFollow[0].status,"Completed");assert.equal(completedFollow[0].assigned_uid,staff.uid);
const notMyTask=state.tasks.find(t=>t.id===ids.tasks);
await assert.rejects(()=>request("followup-action","POST",{kind:"tasks",id:notMyTask.id,action:"done",expectedUpdated:notMyTask.updated}),/not assigned/);
console.log("PASS: handoff completion clears only its linked schedule; standalone lead reschedule and atomic done history; stale replay and assignment protection.");

await assert.rejects(()=>request("records/leads/"+ids.leads,"DELETE"),/Owner access required/);
await request("logout","POST",{});await request("login","POST",{email:owner.email,password:owner.password});await request("state");
// Schedules are optional and can be explicitly added/removed without completing a task.
const unscheduled=await request("records/tasks","POST",{title:"No deadline",priority:"Normal",status:"To do",assigned:"Test Owner"});
assert.equal(unscheduled.record.date,"");
await request("followup-action","POST",{kind:"tasks",id:unscheduled.id,action:"reschedule",newDate:"2027-01-15",expectedUpdated:unscheduled.record.updated});
state=await request("state");let blankTask=state.tasks.find(t=>t.id===unscheduled.id);assert.equal(blankTask.date,"2027-01-15");
await request("followup-action","POST",{kind:"tasks",id:blankTask.id,action:"clear-date",expectedUpdated:blankTask.updated});
state=await request("state");blankTask=state.tasks.find(t=>t.id===unscheduled.id);assert.equal(blankTask.date,"");assert.equal(blankTask.status,"To do");
await request("followup-action","POST",{kind:"tasks",id:blankTask.id,action:"done",expectedUpdated:blankTask.updated});
state=await request("state");blankTask=state.tasks.find(t=>t.id===unscheduled.id);assert.equal(blankTask.date,"");assert.equal(blankTask.status,"Completed");
const pairLead=await request("records/leads","POST",{name:"Paired callback",email:"pair@example.test",source:"Referral",service:"Family law advice",status:"Contacted",priority:"Normal",assigned:"Test Owner",next_followup:"2027-01-12"});
const pairCall=await request("records/calls","POST",{contact:"Paired callback",direction:"Outbound",status:"Left voicemail",followup_status:"Need follow-up",date:"2027-01-10",next_followup:"2027-01-13"});
let pairAction={kind:"calls",id:pairCall.id,action:"done",expectedUpdated:pairCall.record.updated,relatedLeadId:pairLead.id,relatedLeadUpdated:pairLead.record.updated};
await assert.rejects(()=>request("followup-action","POST",pairAction),/linked reminder changed/i);
await request("followup-action","POST",{kind:"calls",id:pairCall.id,action:"clear-date",expectedUpdated:pairCall.record.updated});
state=await request("state");
const pairCurrent=state.calls.find(c=>c.id===pairCall.id);assert.equal(pairCurrent.next_followup,"");assert.equal(pairCurrent.followup_status,"Need follow-up");
pairAction.expectedUpdated=pairCurrent.updated;
await request("followup-action","POST",pairAction);
await assert.rejects(()=>request("followup-action","POST",pairAction),/changed/);
state=await request("state");const pairAfterLead=state.leads.find(l=>l.id===pairLead.id),pairAfterCall=state.calls.find(c=>c.id===pairCall.id);
assert.equal(pairAfterLead.next_followup,"");assert.equal(pairAfterLead.status,"Contacted");
assert.equal(pairAfterCall.status,"Left voicemail");assert.equal(pairAfterCall.followup_status,"Finished");
const pairHistory=state.tasks.filter(t=>t.followup_kind==="calls"&&t.followup_id===pairCall.id);
assert.equal(pairHistory.length,1);assert.equal(pairHistory[0].status,"Completed");
await request("records/leads/"+pairLead.id,"DELETE");await request("records/calls/"+pairCall.id,"DELETE");
console.log("PASS: optional task dates, clear-date without completion, paired atomic completion and distinct deadlines/stale replay protection.");
const callbackAck=await request("records/calls/"+ids.calls,"PUT",{followup_status:"Need follow-up",next_followup:"2027-01-12"});
await request("followup-action","POST",{kind:"calls",id:ids.calls,action:"done",expectedUpdated:callbackAck.record.updated});
state=await request("state");
const completedCallback=state.calls.find(r=>r.id===ids.calls);
assert.equal(completedCallback.status,records.calls.status);assert.equal(completedCallback.followup_status,"Finished");assert.equal(completedCallback.next_followup,"");
assert.equal(state.tasks.filter(t=>t.followup_kind==="calls"&&t.followup_id===ids.calls&&t.status==="Completed").length,1);
console.log("PASS: standalone callback completion preserves call result and creates one completed history task.");
await request("records/conversations/"+spoofed.id,"DELETE");await request("records/conversations/"+staffNote.id,"DELETE");
for(const [kind,id] of Object.entries(ids))await request("records/"+kind+"/"+id,"DELETE");
await request("records/leads/"+handed.id,"DELETE");
await request("records/leads/"+onlyLead.id,"DELETE");
await request("records/leads/"+sharedHandoff.id,"DELETE");
await request("records/tasks/"+sharedHandoff.taskId,"DELETE");
await request("records/tasks/"+handed.taskId,"DELETE");
await request("records/tasks/"+standalone.id,"DELETE");
assert.equal((await request("state")).leads.length,0);
console.log("PASS: Firebase REST login without lookup, membership, all nine record types, Firestore wire encoding, atomic booking preconditions, CRUD, atomic solicitor handoff, assignment attribution and completion, team roles, reset and logout.");

// Concurrent submits, workspace quota, and temporary auth throttling must not destroy valid sessions.
await request("logout","POST",{});
const before=authCalls.length;
const first=request("login","POST",{email:owner.email,password:owner.password});
await assert.rejects(request("login","POST",{email:owner.email,password:owner.password}),/already in progress/);
await first;assert.equal(authCalls.length,before+1);
workspaceLimited=true;
await assert.rejects(request("state"),e=>e.code==="RATE_LIMITED"&&e.retryAt>Date.now());
assert.equal((await request("public-config")).hasSession,true);
const count=reads.length;await assert.rejects(request("state"),/rate-limited/);assert.equal(reads.length,count);
authLimited=true;
await assert.rejects(request("login","POST",{email:owner.email,password:owner.password}),e=>e.code==="RATE_LIMITED"&&e.retryAt>=Date.now()+119000);
assert.equal((await request("public-config")).hasSession,true);
const authCount=authCalls.length;await assert.rejects(request("login","POST",{email:owner.email,password:owner.password}),/rate-limited/);assert.equal(authCalls.length,authCount);
console.log("PASS: duplicate submissions, provider retry deadline, no repeated requests during cooldown, preserved authenticated session.");
