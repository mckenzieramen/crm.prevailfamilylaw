import assert from "node:assert/strict";
import {onRequest} from "../functions/api/firebase/[[route]].js";
import {firebaseConfig} from "../static/firebase-config.js";
const origin="https://crm-prevailfamilylaw.pages.dev";
const uid="test-uid";
const account={localId:uid,email:"test@example.test",validSince:"1"};
const secret={uid,username:"HybridTest",password:"test-only-password"};
const env={CRAZYTEL_WEBRTC_CONFIG:JSON.stringify(secret)};
const claims={aud:firebaseConfig.projectId,iss:"https://securetoken.google.com/"+firebaseConfig.projectId,sub:uid,email:account.email,exp:Math.floor(Date.now()/1000)+3600,auth_time:Math.floor(Date.now()/1000)-10};
const jwt=(x)=>["eyJhbGciOiJSUzI1NiJ9",Buffer.from(JSON.stringify(x)).toString("base64url"),"fake-signature"].join(".");
let lookups=0,profiles=0,lookupOk=true,profileActive=true,accountData=account;
globalThis.fetch=async(url,opts)=>{
 if(url.includes("accounts:lookup")){
  lookups++;assert.ok(JSON.parse(opts.body).idToken);return lookupOk?Response.json({users:[accountData]}):Response.json({error:"invalid token"},{status:400})
 }
 assert.ok(url.endsWith("/users/"+uid));assert.ok(opts.headers.Authorization.startsWith("Bearer "));profiles++;
 return Response.json({fields:{Active:{booleanValue:profileActive},Email:{stringValue:account.email}}})
};
const req=(token=jwt(claims),opts={})=>onRequest({request:new Request(origin+"/api/firebase/phone-credentials",{headers:{Origin:opts.origin??origin,...(token?{Authorization:"Bearer "+token}:{})}}),env:opts.env??env});
const none=await req(null);assert.equal(none.status,401);
const mismatch=await req(jwt({...claims,sub:"someone-else"}));assert.equal(mismatch.status,403);assert.equal(lookups,1);assert.equal(profiles,0);
const expired=await req(jwt({...claims,exp:1}));assert.equal(expired.status,403);
const cross=await req(jwt(claims),{origin:"https://bad.example"});assert.equal(cross.status,403);
const missing=await req(jwt(claims),{env:{}});assert.deepEqual(await missing.json(),{configured:false,reason:"missing-config"});
const notLinked=await req(jwt(claims),{env:{CRAZYTEL_WEBRTC_CONFIG:JSON.stringify({...secret,uid:"someone-else"})}});assert.deepEqual(await notLinked.json(),{configured:false,reason:"not-linked"});
const placeholder=await req(jwt(claims),{env:{CRAZYTEL_WEBRTC_CONFIG:JSON.stringify({...secret,uid:"FIREBASE_UID"})}});assert.deepEqual(await placeholder.json(),{configured:false,reason:"invalid-config"});
const invalidConfig=await req(jwt(claims),{env:{CRAZYTEL_WEBRTC_CONFIG:"not-json"}});assert.deepEqual(await invalidConfig.json(),{configured:false,reason:"invalid-config"});
const profilesBeforeInvalid=profiles;
lookupOk=false;const invalid=await req();assert.equal(invalid.status,403);assert.equal(profiles,profilesBeforeInvalid);
lookupOk=true;accountData={...account,disabled:true};assert.equal((await req()).status,403);
accountData={...account,validSince:String(claims.auth_time+100)};assert.equal((await req()).status,403);
accountData=account;profileActive=false;assert.equal((await req()).status,403);
profileActive=true;const good=await req();assert.equal(good.status,200);assert.match(good.headers.get("Cache-Control"),/no-store/);const data=await good.json();assert.equal(data.configured,true);assert.deepEqual(data.credentials,{username:secret.username,password:secret.password,turnUsername:"",turnPassword:""});assert(!Object.hasOwn(data.credentials,"uid"));
console.log("PASS: saved Crazytel credentials require configured UID, valid Firebase lookup and active membership; no-cache and cross-origin rejection");
