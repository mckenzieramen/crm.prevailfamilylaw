/* Same-origin, fixed-project Firebase relay for browser/network compatibility.
 * No D1, admin SDK, service account, storage, password logs or privileged bypass.
 * Firebase Authentication + Firestore Security Rules remain the authority.
 */
import {firebaseConfig} from "../../../static/firebase-config.js";
const publicKey=encodeURIComponent(firebaseConfig.apiKey);
const project=encodeURIComponent(firebaseConfig.projectId);
const originPath="/api/firebase/";
const firestoreRoot="https://firestore.googleapis.com/v1/projects/"+project+"/databases/(default)/documents";
const firestoreName="projects/"+firebaseConfig.projectId+"/databases/(default)/documents/";
const collections=new Set(["users","crmRecords","crmSettings","crmAudit","calendarDays","teamMessages"]);
const idPattern=/^[A-Za-z0-9_-]{1,128}$/;
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","X-CRM-Firebase-Relay":"1"};
function reply(message,status=400,code="RELAY_REQUEST_REJECTED"){
 return new Response(JSON.stringify({error:{status:code,message:code+" : "+message}}),{status,headers})
}
// Use Workers-compatible fetch options even on older Pages compatibility dates.
function upstreamFetch(target,method,outgoing,body,signal){
 return fetch(target,{method,headers:outgoing,...(body!==undefined?{body}:{}),signal,redirect:"manual",cf:{cacheTtl:0,cacheEverything:false}})
}
function failureCode(error){
 if(error?.name==="AbortError")return "timeout";
 if(/cache field|cache mode|redirect mode|not implemented|unsupported/i.test(String(error?.message||"")))return "runtime_option";
 return "transport";
}
async function health(url){
 const start=Date.now(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  // Deliberately omit credentials. Firebase should reject the empty sign-in request.
  // No real user, password, record or token is accessed during this diagnostic.
  const response=await upstreamFetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key="+publicKey,"POST",{Accept:"application/json","Content-Type":"application/json",Referer:url.origin+"/","Cache-Control":"no-store, no-cache",Pragma:"no-cache"},"{}",controller.signal);
  const data=await response.json().catch(()=>null);
  const raw=String(data?.error?.message||data?.error?.status||"");
  const code=raw.match(/^[A-Z][A-Z0-9_]{2,90}/)?.[0]||"UNKNOWN";
  const reachable=!!data?.error&&response.status>=400&&response.status<500;
  return new Response(JSON.stringify({relayVersion:"4.3",firebaseReachable:reachable,upstreamHttpStatus:response.status,firebaseCode:code,elapsedMs:Date.now()-start}),{status:200,headers})
 }catch(e){
  return new Response(JSON.stringify({relayVersion:"4.3",firebaseReachable:false,failure:failureCode(e),elapsedMs:Date.now()-start}),{status:200,headers})
 }finally{clearTimeout(timer)}
}
function allowedName(v){
 if(typeof v!=="string"||!v.startsWith(firestoreName))return false;
 const parts=v.slice(firestoreName.length).split("/");
 return parts.length===2&&collections.has(parts[0])&&idPattern.test(parts[1])
}
function route(url,method){
 const path=url.pathname.slice(originPath.length),parts=path.split("/");
 if(!url.pathname.startsWith(originPath)||path.length>300)return null;
 if(parts.length===2&&parts[0]==="auth"&&["signInWithPassword","sendOobCode"].includes(parts[1])&&method==="POST")
  return {target:"https://identitytoolkit.googleapis.com/v1/accounts:"+parts[1]+"?key="+publicKey,type:"json",auth:false};
 if(path==="token"&&method==="POST")
  return {target:"https://securetoken.googleapis.com/v1/token?key="+publicKey,type:"form",auth:false};
 if(path==="firestore/commit"&&method==="POST")return {target:firestoreRoot+":commit",type:"commit",auth:true};
 if(parts[0]==="firestore"&&[2,3].includes(parts.length)&&collections.has(parts[1])&&method==="GET"){
  if(parts.length===3&&!idPattern.test(parts[2]))return null;
  const query=new URLSearchParams();
  for(const name of ["pageSize","pageToken","orderBy"]){let value=url.searchParams.get(name);if(value!==null)query.set(name,value)}
  if(query.has("pageSize")&&(!/^\d+$/.test(query.get("pageSize"))||Number(query.get("pageSize"))>300))return null;
  if(query.has("orderBy")&&query.get("orderBy")!=="created desc")return null;
  if(query.has("pageToken")&&query.get("pageToken").length>6000)return null;
  return {target:firestoreRoot+"/"+parts.slice(1).join("/")+(query.size?"?"+query.toString():""),auth:true};
 }
 return null
}
// Return account-specific WebRTC credentials only to the explicitly configured,
// active Firebase user. The Cloudflare encrypted secret is never logged or sent
// to any other account. No client-supplied UID is accepted.
const phoneReply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...headers,"Vary":"Authorization"}});
function jwtClaims(token){
 try{const parts=token.split(".");if(parts.length!==3)return null;
  const b64=parts[1].replace(/-/g,"+").replace(/_/g,"/");
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64),c=>c.charCodeAt(0))))
 }catch{return null}
}
function phoneConfig(raw){
 if(typeof raw!=="string"||!raw.trim())return {reason:"missing-config"};
 try{
  const x=JSON.parse(raw);
  const uid=typeof x?.uid==="string"?x.uid.trim():"";
  const username=typeof x?.username==="string"?x.username.trim().replace(/^sip:/i,"").replace(/@hybrid\.sip\.crazytel\.net\.au$/i,""):"";
  const password=x?.password;
  if(!idPattern.test(uid)||!username||!/^[A-Za-z0-9_.-]{1,80}$/.test(username)||typeof password!=="string"||!password||password.length>512||
   /^(REPLACE_WITH_YOUR_FIREBASE_UID|ILAGAY_ANG_FIREBASE_UID|FIREBASE_USER_UID|FIREBASE_UID)$/i.test(uid)||
   /^(REPLACE_WITH_YOUR_WEBRTC_PASSWORD|ILAGAY_ANG_WEBRTC_PASSWORD|WEBRTC_PASSWORD)$/i.test(password))return {reason:"invalid-config"};
  const tu=x.turnUsername??"",tp=x.turnPassword??"";
  if(typeof tu!=="string"||typeof tp!=="string"||tu.length>512||tp.length>512||Boolean(tu)!==Boolean(tp))return {reason:"invalid-config"};
  return {uid,username,password,turnUsername:tu,turnPassword:tp}
 }catch{return {reason:"invalid-config"}}
}
const phoneDenied=(code,status)=>phoneReply({configured:false,error:{status:code}},status);
async function phoneCredentials(request,url,env){
 const authorization=request.headers.get("Authorization")||"";
 if(!/^Bearer [A-Za-z0-9_.-]{20,16000}$/.test(authorization))return phoneDenied("PHONE_AUTH_REQUIRED",401);
 const token=authorization.slice(7),claims=jwtClaims(token),now=Math.floor(Date.now()/1000);
 if(!claims||claims.aud!==firebaseConfig.projectId||claims.iss!=="https://securetoken.google.com/"+firebaseConfig.projectId||!idPattern.test(claims.sub||"")||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.auth_time)||claims.auth_time>now+60)return phoneDenied("PHONE_AUTH_REQUIRED",403);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const outgoing={Accept:"application/json",Referer:url.origin+"/","Cache-Control":"no-store, no-cache",Pragma:"no-cache"};
  const lookup=await upstreamFetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+publicKey,"POST",{...outgoing,"Content-Type":"application/json"},JSON.stringify({idToken:token}),controller.signal);
  if(!lookup.ok)return phoneDenied(lookup.status>=500?"PHONE_AUTH_UNAVAILABLE":"PHONE_AUTH_DENIED",lookup.status>=500?502:403);
  const account=(await lookup.json())?.users?.[0];
  if(!account||account.disabled===true||account.localId!==claims.sub||!account.email||account.email!==claims.email||(account.validSince&&Number(account.validSince)>claims.auth_time))return phoneDenied("PHONE_AUTH_DENIED",403);
  const profile=await upstreamFetch(firestoreRoot+"/users/"+encodeURIComponent(account.localId),"GET",{...outgoing,Authorization:authorization},undefined,controller.signal);
  if(!profile.ok)return phoneDenied(profile.status>=500?"PHONE_AUTH_UNAVAILABLE":"PHONE_MEMBERSHIP_DENIED",profile.status>=500?502:403);
  const fields=(await profile.json())?.fields;
  if(fields?.Active?.booleanValue!==true||(fields.Email&&fields.Email.stringValue!==account.email))return phoneDenied("PHONE_MEMBERSHIP_DENIED",403);
  // Disclose only non-secret configuration diagnostics to verified active CRM members.
  const config=phoneConfig(env?.CRAZYTEL_WEBRTC_CONFIG);
  if(config.reason)return phoneReply({configured:false,reason:config.reason});
  if(config.uid!==account.localId)return phoneReply({configured:false,reason:"not-linked"});
  return phoneReply({configured:true,credentials:{username:config.username,password:config.password,turnUsername:config.turnUsername,turnPassword:config.turnPassword}})
 }catch{return phoneDenied("PHONE_AUTH_UNAVAILABLE",502)}
 finally{clearTimeout(timer)}
}
export async function onRequest({request,env}){
 const url=new URL(request.url),method=request.method;
 // Browser clients must use their own Pages origin; no CORS surface is exposed.
 const origin=request.headers.get("Origin");
 if((origin&&origin!==url.origin)||request.headers.get("Sec-Fetch-Site")==="cross-site")return reply("Origin denied.",403);
 if(url.pathname===originPath+"health"&&method==="GET")return health(url);
 if(url.pathname===originPath+"phone-credentials"&&method==="GET")return phoneCredentials(request,url,env);
 const target=route(url,method);if(!target)return reply("Restricted route.",404);
 const outgoing={Accept:"application/json",Referer:url.origin+"/","Cache-Control":"no-store, no-cache",Pragma:"no-cache"};
 if(target.auth){
  const token=request.headers.get("Authorization");
  if(!token||!/^Bearer [A-Za-z0-9_.-]{20,16000}$/.test(token))return reply("Firebase user token required.",401,"UNAUTHENTICATED");
  outgoing.Authorization=token
 }
 let body;
 if(method==="POST"){
  const limit=target.type==="commit"?500000:16000;
  const length=Number(request.headers.get("Content-Length")||0);
  if(length>limit)return reply("Request too large.",413);
  try{body=await request.text()}catch{return reply("Invalid request body.")}
  if(body.length>limit)return reply("Request too large.",413);
  outgoing["Content-Type"]=target.type==="form"?"application/x-www-form-urlencoded":"application/json";
  if(target.type==="commit"){
   try{
    const data=JSON.parse(body);
    if(!Array.isArray(data.writes)||!data.writes.length||data.writes.length>100)return reply("Invalid write batch.");
    if(data.writes.some(w=>!allowedName(w.update?.name||w.delete)||w.transform))return reply("Write outside CRM scope.",403);
   }catch{return reply("Invalid write batch.")}
  }
 }
 // No credentials or request bodies are logged or stored. No service-account
 // credential is supplied. The caller's own Firebase ID token reaches Firestore.
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),65000);
 try{
  const upstream=await upstreamFetch(target.target,method,outgoing,body,controller.signal);
  if(upstream.status>=300&&upstream.status<400)return reply("Unexpected redirect from Firebase.",502,"FIREBASE_UPSTREAM_UNAVAILABLE");
  // Read all response bytes before clearing the deadline.
  const response=await upstream.arrayBuffer();
  return new Response(response,{status:upstream.status,headers})
 }catch(e){return reply("Cloudflare could not reach the Firebase HTTPS service ("+failureCode(e)+").",502,"FIREBASE_UPSTREAM_UNAVAILABLE")}
 finally{clearTimeout(timer)}
}
