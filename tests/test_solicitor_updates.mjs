import assert from "node:assert/strict";
import {firebaseConfig} from "../static/firebase-config.js";
import {encodeFields,decodeFields} from "../static/firebase-rest.js";
const prefix="projects/"+firebaseConfig.projectId+"/databases/(default)/documents/";
const map=new Map();
let reads=[],authCalls=[],writeAttempt=0,commitBatches=[],authLimited=false,workspaceLimited=false;
const owner={email:"cliffjandee@prevailfamilylaw.com.au",uid:"cliffUID",password:"test-owner"};
const melissa={email:"melissa@prevailfamilylaw.com.au",uid:"melissaUID",password:"test-melissa"};
const staff={email:"staff@example.test",uid:"staffUID",password:"test-staff"};
let authUsers=[owner,staff,melissa];
let denyChat=false;
const timestamp=()=>new Date(Date.now()+writeAttempt++).toISOString();
function doc(path,obj){const t=timestamp();map.set(prefix+path,{name:prefix+path,fields:encodeFields(obj),createTime:t,updateTime:t})}
doc("users/"+owner.uid,{Admin:true,Active:true,Name:"Cliff Jandee Medrano",Email:owner.email});
doc("users/"+melissa.uid,{Admin:false,Active:true,Name:"Melissa Gok",Email:melissa.email,Role:"Solicitor"});
doc("users/"+staff.uid,{Admin:false,Active:true,Name:"Other Staff",Email:staff.email,Role:"Staff"});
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
  if(denyChat&&writes.some(w=>w.update?.name.includes("/teamMessages/")))return json({error:{status:"PERMISSION_DENIED"}},403);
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
const login=async user=>{await request("login","POST",{email:user.email,password:user.password});return request("state")};
const chat=()=>[...map.values()].filter(x=>x.name.startsWith(prefix+"teamMessages/")).map(x=>decodeFields(x.fields));
const lead=(name,phone)=>({name,phone,source:"Referral",service:"Property",status:"New enquiry",priority:"Normal"});
await login(melissa);
const handoff=await request("handoff","POST",{assignee:{email:owner.email},lead:lead("Melissa Lead","0412345678"),task:{title:"Call new lead",date:"2027-01-05",priority:"Normal",status:"To do"}});
assert.ok(handoff.id&&handoff.taskId);
await login(owner);
await request("records/leads","POST",lead("Own Lead","0400999999"));
await request("state");
const call={contact:"Melissa Lead",phone:"+61 412 345 678",direction:"Outbound",status:"Answered",date:"2027-01-04",time:"10:24",duration:2,followup_status:"Need follow-up",next_followup:"2027-01-05",notes:"Browser call duration: 01:28.\nCall ended.\nClient requested an intake form."};
const saved=await request("records/calls","POST",{...call,client_event_id:"call-event-1"});
assert.equal(saved.solicitorUpdated,true);
assert.equal(chat().length,1);
const replay=await request("records/calls","POST",{...call,client_event_id:"call-event-1"});
assert.equal(replay.id,saved.id);assert.equal(replay.solicitorUpdated,true);assert.equal(chat().length,1);
assert.ok(chat()[0].text.includes("Called by Cliff Jandee:"));
assert.match(chat()[0].text,/Result: Answered/);
assert.match(chat()[0].text,/Duration: 01:28/);
assert.match(chat()[0].text,/Callback date: 2027-01-05/);
assert.match(chat()[0].text,/Summary: Client requested an intake form/);
assert.ok(!chat()[0].text.includes("Call ended."));
assert.equal(chat()[0].senderUid,owner.uid);
assert.ok(commitBatches.at(-1).some(w=>w.update?.name===prefix+"crmRecords/"+saved.id));
assert.ok(commitBatches.at(-1).some(w=>w.update?.name.includes("/teamMessages/lead-update-")));
assert.equal((await request("records/calls/"+saved.id,"PUT",{status:"Answered"})).solicitorUpdated,false);
assert.equal(chat().length,1);
assert.equal((await request("records/calls/"+saved.id,"PUT",{status:"Left voicemail",notes:"Left a voicemail requesting a callback."})).solicitorUpdated,true);
assert.match(chat().at(-1).text,/Call update by Cliff Jandee:.*Result: Left voicemail/s);
assert.equal((await request("records/calls","POST",{...call,status:"No answer",notes:""})).solicitorUpdated,true);
assert.match(chat().at(-1).text,/Result: No answer.*No call notes provided/s);
const note={contact:"Melissa Lead",channel:"Other",direction:"Outbound",subject:"Annotation / Note",message:"Intake link sent; client will complete it tomorrow.",date:"2027-01-04",status:"Logged"};
const annotation=await request("records/conversations","POST",note);
assert.equal(annotation.solicitorUpdated,true);
assert.match(chat().at(-1).text,/Annotation by Cliff Jandee:.*Intake link sent/s);
assert.equal((await request("records/conversations/"+annotation.id,"PUT",{message:note.message})).solicitorUpdated,false);
assert.equal((await request("records/conversations/"+annotation.id,"PUT",{message:"Client confirmed tomorrow."})).solicitorUpdated,true);
assert.match(chat().at(-1).text,/Annotation updated by Cliff Jandee/);
const count=chat().length;
assert.equal((await request("records/calls","POST",{...call,contact:"Own Lead",phone:"0400999999"})).solicitorUpdated,false);
assert.equal((await request("records/calls","POST",{...call,phone:"0400999999"})).solicitorUpdated,false);
assert.equal((await request("records/conversations","POST",{...note,channel:"Email",subject:"Email log"})).solicitorUpdated,false);
assert.equal(chat().length,count);
const long=await request("records/conversations","POST",{...note,message:"😀".repeat(5000)});
assert.equal(long.solicitorUpdated,true);
assert.ok(Array.from(chat().at(-1).text).length<=4000);
assert.match(chat().at(-1).text,/Full details are saved in the CRM/);
denyChat=true;
const before=map.size;
await assert.rejects(()=>request("records/calls","POST",call),/Firebase rules denied/);
assert.equal(map.size,before);
denyChat=false;
const jpeg="data:image/jpeg;base64,/9j/4AAQ";
const imageNote=await request("records/conversations","POST",{...note,message:"",attachments:[jpeg]});
assert.equal(imageNote.record.message,"Image attachment");
assert.deepEqual(imageNote.record.attachments,[jpeg]);
assert.match(chat().at(-1).text,/Pictures attached in CRM: 1/);
assert.ok(!chat().at(-1).text.includes(jpeg));
const editedImage=await request("records/conversations/"+imageNote.id,"PUT",{message:"Screenshot evidence attached."});
assert.deepEqual(editedImage.record.attachments,[jpeg]);
await assert.rejects(()=>request("records/conversations","POST",{...note,attachments:["data:image/svg+xml;base64,AAAA"]}),/compressed JPEG/);
await assert.rejects(()=>request("records/conversations","POST",{...note,channel:"Email",subject:"Email log",attachments:[jpeg]}),/internal notes/);
await assert.rejects(()=>request("records/conversations","POST",{...note,attachments:[jpeg,jpeg,jpeg,jpeg]}),/up to 3/);
const summarized=await request("records/calls","POST",{...call,notes:"Full original notes retained.",summary:"Client requested a callback."});
assert.equal(summarized.record.notes,"Full original notes retained.");
assert.match(chat().at(-1).text,/Summary: Client requested a callback/);
assert.ok(!chat().at(-1).text.includes("Full original notes"));
const initialReport=await request("daily-activity-report","POST",{});
assert.equal(initialReport.alreadySent,false);assert.match(initialReport.message.text,/Daily Activity Report/);
assert.equal((await request("daily-activity-report","POST",{})).alreadySent,true);
const root="lead-update-"+summarized.id;
// Melissa can read the private chat but saving her own call doesn't echo back.
await login(melissa);
assert.equal((await request("team-messages")).messages.length,chat().length);
const reply=await request("team-reply","POST",{id:"reply-one",replyTo:root,text:"Please book a follow-up for tomorrow."});
assert.match(reply.message.text,/Lead: Melissa Lead\nPlease book a follow-up/);
assert.equal((await request("team-reply","POST",{id:"reply-one",replyTo:root,text:"Please book a follow-up for tomorrow."})).message.id,reply.message.id);
await assert.rejects(()=>request("team-reply","POST",{id:"own-reply",replyTo:reply.message.id,text:"Self reply"}),/incoming/);
await assert.rejects(()=>request("daily-activity-report","POST",{}),/Only Cliff/);
await login(owner);
const answer=await request("team-reply","POST",{id:"reply-two",replyTo:reply.message.id,text:"Will do."});
assert.match(answer.message.text,new RegExp("Lead reply to "+root));
await login(melissa);
assert.equal((await request("records/calls","POST",call)).solicitorUpdated,false);
await login(staff);
assert.equal((await request("records/conversations","POST",note)).solicitorUpdated,false);
await assert.rejects(()=>request("team-messages"),/only to Cliff and Melissa/);
await assert.rejects(()=>request("team-reply","POST",{id:"x",replyTo:root,text:"Not allowed"}),/only to Cliff and Melissa/);
console.log("PASS: solicitor handoff result, notes, follow-up, edits, atomic private chat delivery, no-op dedupe, unrelated and ambiguous records, Unicode limits, chat access and failure safety.");
