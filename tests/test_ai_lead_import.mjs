import assert from "node:assert/strict";
import {firebaseConfig} from "../static/firebase-config.js";
import {encodeFields,decodeFields} from "../static/firebase-rest.js";
const prefix="projects/"+firebaseConfig.projectId+"/databases/(default)/documents/";
const map=new Map();
let aiRows=[], aiCalls=0;
let reads=[],authCalls=[],writeAttempt=0,commitBatches=[],authLimited=false,workspaceLimited=false;
const owner={email:"cliffjandee@prevailfamilylaw.com.au",uid:"ownerUID",password:"test-owner"};
const staff={email:"staff@example.test",uid:"staffUID",password:"test-staff"};
let authUsers=[owner,staff];
const timestamp=()=>new Date(Date.now()+writeAttempt++).toISOString();
function doc(path,obj){const t=timestamp();map.set(prefix+path,{name:prefix+path,fields:encodeFields(obj),createTime:t,updateTime:t})}
doc("users/"+owner.uid,{Admin:true,Active:true,Name:"Test Owner",Email:owner.email});
const claims=account=>Buffer.from(JSON.stringify({aud:firebaseConfig.projectId,iss:"https://securetoken.google.com/"+firebaseConfig.projectId,sub:account.uid,email:account.email,exp:Math.floor(Date.now()/1000)+3600})).toString("base64url");
const json=(v,status=200)=>Response.json(v,{status});
globalThis.sessionStorage={s:new Map(),getItem(k){return this.s.get(k)||null},setItem(k,v){this.s.set(k,v)},removeItem(k){this.s.delete(k)}};
globalThis.fetch=async (url,opts)=>{
 const p=opts.body?JSON.parse(opts.body):null;
 if(url==="/api/firebase/ai-lead"){
  aiCalls++;assert.equal(p.intakeVersion,"5.6.62");assert.equal(p.consent,true);assert.equal(p.images.length,2);
  return Response.json({leads:aiRows},{headers:{"X-CRM-Firebase-Relay":"1"}});
 }
 const u=new URL(url);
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

const row=(name,email,phone="",other={})=>({name,email,phone,clearDetails:true,...other});
const payload={image:"data:image/png;base64,AAAA",images:["data:image/png;base64,AAAA","data:image/png;base64,BBBB"],consent:true,date:"2027-01-05",priority:"Normal"};
await request("login","POST",{email:owner.email,password:owner.password});
await request("state");
await request("records/contacts","POST",{name:"Existing",email:"existing@example.test",phone:"0400 123 456",type:"Prospective client"});
aiRows=[row("A","a@example.test","0412 345 678"),row("B","b@example.test"),row("Duplicate by phone","other@example.test","+61 412 345 678"),row("Existing duplicate","EXISTING@example.test"),row("Typo","someone@gmail.xom"),row("Missing","","",{clearDetails:false}),row("Malformed","bad@@example.test"),row("C","","0499 999 999"),row("D","d@example.test"),row("E","e@example.test")];
const result=await request("ai-lead","POST",payload);
assert.equal(result.status,"bulk");
assert.deepEqual([result.summary.total,result.summary.created,result.summary.duplicates,result.summary.review,result.summary.failed],[10,5,2,3,0]);
assert.equal(aiCalls,1);
let latest=await request("state");
assert.equal(latest.leads.length,5);assert.equal(latest.contacts.length,6);assert.equal(latest.tasks.length,5);assert.equal(latest.conversations.length,5);
assert.ok(latest.leads.every(x=>x.assigned_uid===owner.uid));
assert.equal((await request("ai-lead","POST",payload)).summary.created,0);
aiRows=[row("Single","single@example.test","0422 222 222",{service:"Property",separated:"Yes",legal_timing:"ASAP"})];
assert.equal((await request("ai-lead","POST",payload)).status,"created");
latest=await request("state");assert.equal(latest.leads.find(x=>x.name==="Single").priority,"Urgent");
await assert.rejects(()=>request("ai-lead","POST",{...payload,consent:false}),/confirmed/);
assert.equal(aiCalls,3);
console.log("PASS: bulk extraction forwarding, 10-row import, linked records, normalized duplicates, invalid email review, re-import protection, single enquiry and consent.");

// Relay contract: same auth + consent checks for old and new clients. No actual network calls.
const {onRequest}=await import("../functions/api/firebase/[[route]].js");
const origin="https://crm-prevailfamilylaw.pages.dev";
const jwt="jwt."+claims(owner)+".signature";
let modelCalls=0,modelResult={leads:[row("Table A","a@example.test"),row("Table B","b@example.test")],overflow:false};
globalThis.fetch=async (url,opts)=>{
 const dest=new URL(url);
 if(dest.hostname==="identitytoolkit.googleapis.com")return json({users:[{localId:owner.uid,email:owner.email}]});
 if(dest.hostname==="firestore.googleapis.com")return json({fields:encodeFields({Active:true,Email:owner.email})});
 assert.equal(dest.hostname,"api.openai.com");modelCalls++;
 const body=JSON.parse(opts.body);
 assert.equal(body.store,false);assert.equal(body.input[1].content.filter(x=>x.type==="input_image").length,2);
 assert.ok(body.text.format.schema.properties.leads||body.text.format.schema.properties.singleLead);
 return json({status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify(modelResult)}]}]});
};
const relayReq=(body,auth=true,env={OPENAI_API_KEY:"test",OPENAI_LEAD_PROCESSING_ENABLED:"true"})=>onRequest({request:new Request(origin+"/api/firebase/ai-lead",{method:"POST",headers:{Origin:origin,...(auth?{Authorization:"Bearer "+jwt}:{})},body:JSON.stringify(body)}),env});
const newPayload={...payload,intakeVersion:"5.6.62"};
assert.equal((await relayReq(newPayload,false)).status,401);
assert.equal((await relayReq({...newPayload,consent:false})).status,400);
assert.equal((await relayReq(newPayload,true,{OPENAI_API_KEY:"test"})).status,503);
assert.equal(modelCalls,0);
const relayBulk=await relayReq(newPayload);assert.equal(relayBulk.status,200);assert.equal((await relayBulk.json()).leads.length,2);
modelResult={leads:[],overflow:true};assert.equal((await relayReq(newPayload)).status,422);
modelResult={...row("Legacy","legacy@example.test"),singleLead:true};
const oldResult=await relayReq({...payload,intakeVersion:"5.6.45"});assert.equal(oldResult.status,200);assert.equal((await oldResult.json()).lead.name,"Legacy");
console.log("PASS: relay authorization, consent, opt-in activation, image array, bulk schema, overflow rejection, legacy single schema.");
