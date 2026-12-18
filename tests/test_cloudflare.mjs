/* API tests with a D1-compatible adapter backed by Node's SQLite implementation.
   They validate API contract, SQL/trigger behavior and auth. They do not deploy to Cloudflare. */
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {onRequest} from "../functions/api/[[path]].js";
const db=new DatabaseSync(":memory:");
class Stmt {
 constructor(sql,params=[]){this.sql=sql;this.params=params}
 bind(...params){return new Stmt(this.sql,params)}
 async first(){return db.prepare(this.sql).get(...this.params)||null}
 async all(){return {results:db.prepare(this.sql).all(...this.params)}}
 async run(){let r=db.prepare(this.sql).run(...this.params);return {success:true,meta:{last_row_id:Number(r.lastInsertRowid),changes:r.changes}}}
}
const DB={prepare:sql=>new Stmt(sql),async batch(stmts){db.exec("BEGIN");try{const result=[];for(const s of stmts)result.push(await s.run());db.exec("COMMIT");return result}catch(e){db.exec("ROLLBACK");throw e}}};
const env={DB,CRM_ADMIN_EMAIL:"owner@example.test",CRM_ADMIN_UID:"owner-uid-test",CRM_ADMIN_NAME:"Example Owner",CRM_FIREBASE_API_KEY:"AIzaXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",CRM_WEBHOOK_SECRET:"test-webhook-secret-123456789"};
// Stub Google's HTTPS response; no live user account or email is accessed.
const firebaseUsers={
 "owner@example.test":{uid:"owner-uid-test",password:"Test-Password!2026"},
 "staff@example.test":{uid:"staff-uid-test",password:"Test-Staff-Password!2026"},
 "stranger@example.test":{uid:"stranger-uid-test",password:"Stranger-Password!2026"},
};
let resetCount=0;
globalThis.fetch=async (url,opts)=>{
 const endpoint=new URL(url);assert.equal(endpoint.hostname,"identitytoolkit.googleapis.com");assert.equal(endpoint.searchParams.get("key"),env.CRM_FIREBASE_API_KEY);
 const p=JSON.parse(opts.body),user=firebaseUsers[p.email];
 if(endpoint.pathname.endsWith("accounts:sendOobCode")){
  assert.equal(p.requestType,"PASSWORD_RESET");resetCount++;return Response.json({email:p.email})
 }
 assert.ok(endpoint.pathname.endsWith("accounts:signInWithPassword"));
 if(!user||p.password!==user.password)return Response.json({error:{message:"INVALID_LOGIN_CREDENTIALS"}},{status:400});
 const payload=Buffer.from(JSON.stringify({aud:"crmprevailfamilylaw",iss:"https://securetoken.google.com/crmprevailfamilylaw",sub:user.uid,exp:Math.floor(Date.now()/1000)+3600})).toString("base64url");
 return Response.json({email:p.email,localId:user.uid,idToken:"stub."+payload+".stub",refreshToken:"not-stored"});
};
let cookies="",csrf="";
async function req(path,method="GET",p,expected=200,extra={},environment=env){
 const res=await onRequest({request:new Request("https://crm.example.test/api/"+path,{method,headers:{"Content-Type":"application/json","Cookie":cookies,"X-CSRF-Token":csrf,"Origin":"https://crm.example.test",...extra},...(p!==undefined?{body:JSON.stringify(p)}:{})}),env:environment});
 const data=await res.json();
 assert.equal(res.status,expected,`${method} ${path}: ${JSON.stringify(data)}`);
 if(res.headers.has("Set-Cookie"))cookies=res.headers.get("Set-Cookie").split(";")[0];
 return data;
}
assert.equal((await req("public-config","GET",undefined,200,{},{})).ready,false);
assert.equal((await req("public-config")).ready,true);
await req("state","GET",undefined,401);
await req("login","POST",{email:"owner@example.test",password:"wrong"},401);
await req("login","POST",{email:"stranger@example.test",password:"Stranger-Password!2026"},403);
// A valid Firebase email alone is not sufficient to bootstrap an owner.
firebaseUsers["owner@example.test"].uid="wrong-uid";
await req("login","POST",{email:env.CRM_ADMIN_EMAIL,password:firebaseUsers["owner@example.test"].password},403);
firebaseUsers["owner@example.test"].uid=env.CRM_ADMIN_UID;
await req("login","POST",{email:env.CRM_ADMIN_EMAIL,password:firebaseUsers["owner@example.test"].password});
let state=await req("state");csrf=state.csrf;assert.equal(state.user.role,"Owner");assert.equal(state.leads.length,0);
const date="2027-01-04";
const records={
 leads:{name:"Integration Test",email:"it@example.test",source:"Website",service:"Family law advice",status:"New enquiry",priority:"Normal"},
 contacts:{name:"Separate Contact",email:"separate@example.test",type:"Prospective client"},
 calls:{contact:"Integration Test",direction:"Outbound",status:"Answered",date,duration:5},
 conversations:{contact:"Integration Test",channel:"Email",direction:"Outbound",subject:"Test",message:"Test content",status:"Logged",date},
 intakes:{contact:"Integration Test",service:"Family law advice",status:"Sent",sent_date:date},
 appointments:{contact:"Integration Test",service:"Family law advice",date,time:"14:00",duration:30,status:"Scheduled",fee:99},
 tasks:{title:"Callback",contact:"Integration Test",date,priority:"High",status:"To do"},
 payments:{contact:"Integration Test",description:"Consultation",amount:99,date,status:"Paid",method:"Bank transfer"},
 matters:{title:"Test matter",contact:"Integration Test",service:"Family law advice",status:"Open"}
};
let ids={};
for(const [kind,p] of Object.entries(records)){
 ids[kind]=(await req("records/"+kind,"POST",p,201)).id;
 assert.ok(Number.isInteger(ids[kind]));
 assert.ok((await req("state"))[kind].some(r=>r.id===ids[kind]));
}
state=await req("state");assert.ok(state.contacts.some(x=>x.email==="it@example.test"));assert.ok(state.audit.some(a=>a.detail==="leads #"+ids.leads));
await req("records/appointments","POST",{...records.appointments,time:"14:15"},409);
await req("records/appointments","POST",{...records.appointments,time:"22:00"},400);
const second=(await req("records/appointments","POST",{...records.appointments,time:"15:00"},201)).id;
await req("records/appointments/"+second,"PUT",{...records.appointments,time:"14:10"},409);
await req("records/leads/"+ids.leads,"PUT",{...records.leads,status:"Contacted"});
await req("records/tasks/"+ids.tasks,"PUT",{...records.tasks,status:"Completed"});
await req("records/leads","POST",records.leads,403,{"X-CSRF-Token":"wrong"});
await req("records/leads","POST",records.leads,403,{Origin:"https://untrusted.test"});
await req("webhooks/lead","POST",records.leads,401);
await req("webhooks/lead","POST",records.leads,201,{Authorization:"Bearer "+env.CRM_WEBHOOK_SECRET});
await req("users","POST",{name:"Test Staff",email:"staff@example.test",role:"Staff",firebase_uid:"staff-uid-test"},201);
let ownerCookies=cookies,ownerCsrf=csrf;cookies="";csrf="";
await req("login","POST",{email:"staff@example.test",password:"Test-Staff-Password!2026"});
state=await req("state");csrf=state.csrf;assert.equal(state.user.role,"Staff");assert.equal(state.users,undefined);
await req("settings","PUT",{firm:"NO"},403);
await req("records/leads/"+ids.leads,"DELETE",undefined,403);
await req("logout","POST",{});await req("state","GET",undefined,401);
cookies=ownerCookies;csrf=ownerCsrf;
await req("settings","PUT",{consultation_fee:99,office_start:"08:30",office_end:"17:30"});
await req("settings","PUT",{office_start:"18:00"},400);
for(const [kind,id] of Object.entries(ids))await req("records/"+kind+"/"+id,"DELETE",undefined);
await req("password","POST",{current:"anything",password:"anything"},400);
await req("reset-password","POST",{});assert.equal(resetCount,1);
await req("reset-password","POST",{},429);
await req("logout","POST",{});await req("state","GET",undefined,401);
await req("login","POST",{email:env.CRM_ADMIN_EMAIL,password:"wrong"},401);
await req("login","POST",{email:env.CRM_ADMIN_EMAIL,password:firebaseUsers["owner@example.test"].password});
console.log("PASS: Firebase API integration (mock), UID-based owner and staff authorisation, sessions, all 9 record types, booking conflicts, lead webhook, and password reset request.");
