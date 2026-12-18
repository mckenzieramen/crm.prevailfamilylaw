import assert from "node:assert/strict";
import {onRequest} from "../functions/api/firebase/[[route]].js";
import {relayURL} from "../static/firebase-rest.js";
import {firebaseConfig} from "../static/firebase-config.js";
const origin="https://crm-prevailfamilylaw.pages.dev",base=origin+"/api/firebase/";
let called=[];
globalThis.fetch=async (url,opts)=>{
 called.push({url,opts});return Response.json({ok:true});
};
async function req(path,method="GET",body,extra={}){
 return onRequest({request:new Request(base+path,{method,headers:{Origin:origin,...extra},...(body!==undefined?{body:JSON.stringify(body)}:{})})})
}
const login=await req("auth/signInWithPassword","POST",{email:"test@example.test",password:"only-test",returnSecureToken:true});
assert.equal(login.status,200);
assert.equal(login.headers.get("X-CRM-Firebase-Relay"),"1");
assert.ok(called[0].url.startsWith("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key="));
assert.equal(called[0].opts.headers.Referer,origin+"/");
assert.equal(called[0].opts.cache,undefined);
assert.equal(called[0].opts.redirect,"manual");
assert.equal(called[0].opts.cf.cacheTtl,0);
assert.equal((await req("auth/signUp","POST",{})).status,404);
assert.equal((await req("firestore/users/testuid")).status,401);
const bearer={Authorization:"Bearer "+"abcdef1234567890.abcdefghijklmnop.abcdefgh"};
assert.equal((await req("firestore/users/testuid","GET",undefined,bearer)).status,200);
assert.ok(called.at(-1).url.endsWith("/documents/users/testuid"));
assert.equal((await req("firestore/unknown","GET",undefined,bearer)).status,404);
assert.equal((await req("auth/signInWithPassword","POST",{}, {Origin:"https://evil.test"})).status,403);
assert.equal((await req("firestore/commit","POST",{writes:[{delete:"projects/another-project/databases/(default)/documents/users/uid"}]},bearer)).status,403);
let name="projects/"+firebaseConfig.projectId+"/databases/(default)/documents/crmRecords/test";
assert.equal((await req("firestore/commit","POST",{writes:[{update:{name,fields:{kind:{stringValue:"leads"}}}}]},bearer)).status,200);
globalThis.fetch=async (url,opts)=>{
 assert.equal(opts.body,"{}");
 return Response.json({error:{message:"MISSING_EMAIL"}},{status:400});
};
const health=await (await req("health")).json();
assert.equal(health.relayVersion,"4.3");
assert.equal(health.firebaseReachable,true);
assert.equal(health.firebaseCode,"MISSING_EMAIL");
globalThis.fetch=async()=>{throw new TypeError("The cache field on RequestInitializerDict is not implemented in fetch")};
assert.equal((await (await req("health")).json()).failure,"runtime_option");
globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:"https://another.example"}});
assert.equal((await req("auth/signInWithPassword","POST",{})).status,502);
globalThis.location=new URL(origin);
assert.equal(relayURL("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=key"),"/api/firebase/auth/signInWithPassword");
assert.equal(relayURL("https://securetoken.googleapis.com/v1/token?key=key"),"/api/firebase/token");
assert.equal(relayURL("https://firestore.googleapis.com/v1/projects/"+firebaseConfig.projectId+"/databases/(default)/documents:commit"),"/api/firebase/firestore/commit");
console.log("PASS: same-origin Firebase relay, allowed auth/Firestore operations, denied cross-origin/unauthenticated/out-of-scope operations, route translation.");
