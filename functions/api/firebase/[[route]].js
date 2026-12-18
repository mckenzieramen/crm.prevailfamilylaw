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
const collections=new Set(["users","crmRecords","crmSettings","crmAudit","calendarDays"]);
const idPattern=/^[A-Za-z0-9_-]{1,128}$/;
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","X-CRM-Firebase-Relay":"1"};
function reply(message,status=400,code="RELAY_REQUEST_REJECTED"){
 return new Response(JSON.stringify({error:{status:code,message:code+" : "+message}}),{status,headers})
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
export async function onRequest({request}){
 const url=new URL(request.url),method=request.method;
 // Browser clients must use their own Pages origin; no CORS surface is exposed.
 const origin=request.headers.get("Origin");
 if((origin&&origin!==url.origin)||request.headers.get("Sec-Fetch-Site")==="cross-site")return reply("Origin denied.",403);
 const target=route(url,method);if(!target)return reply("Restricted route.",404);
 const outgoing={Accept:"application/json",Referer:url.origin+"/"};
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
  const upstream=await fetch(target.target,{method,headers:outgoing,...(body!==undefined?{body}:{}),signal:controller.signal,redirect:"error",cache:"no-store"});
  // Read all response bytes before clearing the deadline.
  const response=await upstream.arrayBuffer();
  return new Response(response,{status:upstream.status,headers})
 }catch{return reply("Cloudflare could not reach the Firebase HTTPS service. Try again after a short wait.",502,"FIREBASE_UPSTREAM_UNAVAILABLE")}
 finally{clearTimeout(timer)}
}
