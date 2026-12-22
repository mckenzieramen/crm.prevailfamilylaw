/* Direct Firebase Authentication and Firestore REST transport.
 * Only standard user ID tokens are used; Firestore Security Rules enforce access.
 * Credentials and tokens are never logged, and passwords are not stored.
 */
import {firebaseConfig} from "./firebase-config.js";
const project=firebaseConfig.projectId;
const AUTH_URL="https://identitytoolkit.googleapis.com/v1/accounts:";
const TOKEN_URL="https://securetoken.googleapis.com/v1/token";
const FS_URL="https://firestore.googleapis.com/v1/projects/"+encodeURIComponent(project)+"/databases/(default)/documents";
const namePrefix="projects/"+project+"/databases/(default)/documents/";
const key="?key="+encodeURIComponent(firebaseConfig.apiKey);
const storageKey="prevail-firebase-rest-v1";
let session=null,loaded=false,refreshing=null,signingIn=false;
const cooldowns=new Map();
const rateCodes=new Set(["TOO_MANY_ATTEMPTS_TRY_LATER","QUOTA_EXCEEDED","RESOURCE_EXHAUSTED","TOO_MANY_REQUESTS"]);
function cooldownKey(url){return url.startsWith(AUTH_URL)||url.startsWith(TOKEN_URL)?"auth":url.startsWith(FS_URL)?"firestore":""}
function cooldownUntil(scope){let persisted=0,shared=0;try{persisted=Number(sessionStorage.getItem(storageKey+"-cooldown-"+scope))||0}catch{}if(scope==="firestore")try{shared=Number(localStorage.getItem(storageKey+"-cooldown-"+scope))||0}catch{}return Math.max(cooldowns.get(scope)||0,persisted,shared)}
// Persist only non-sensitive retry metadata across the two workspace tabs.
function rateInfo(scope){
 try{return JSON.parse((scope==="firestore"?localStorage:sessionStorage).getItem(storageKey+"-rate-info-"+scope)||"null")||{}}catch{return {}}
}
function pacificReset(now){
 // Find the next midnight in Pacific time, including DST transitions.
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 for(let t=Math.ceil((now+60000)/60000)*60000;t<=now+26*3600000;t+=60000)if(fmt.format(t)==="00:00")return t+60000;
 return now+300000
}
function rateError(scope,stage,retryAt){
 const info=rateInfo(scope),seconds=Math.max(1,Math.ceil((retryAt-Date.now())/1000));
 const e=new RestError((scope==="auth"?"Firebase authentication":"Firebase workspace")+(info.kind==="daily"?" daily quota is exhausted.":info.kind==="quota"?" quota is temporarily unavailable.":" is temporarily rate-limited.")+" Retry in "+seconds+" seconds.",{code:"RATE_LIMITED",status:429,stage,retryAt});
 e.rateKind=info.kind||"throttle";e.rateAttempts=Number(info.attempts)||1;return e
}
function blockRate(scope,stage,value,detail=""){
 const now=Date.now(),seconds=Number(value),date=Date.parse(value||""),delay=value&&Number.isFinite(seconds)?seconds*1000:Number.isFinite(date)?date-now:0;
 const old=rateInfo(scope),active=cooldownUntil(scope)>now;
 const attempts=active?Math.max(1,Number(old.attempts)||1):now-(Number(old.at)||0)<20*60000?Math.min(5,(Number(old.attempts)||0)+1):1;
 const kind=scope==="firestore"&&/daily|per[ -]?day|requests?\/day|reads?\/day/i.test(detail)?"daily":scope==="firestore"&&/quota|resource_exhausted/i.test(detail)?"quota":active&&old.kind?old.kind:"throttle";
 const retryAt=Math.max(cooldownUntil(scope),now+Math.max(60000,delay,Math.min(300000,60000*2**(attempts-1))),kind==="daily"?pacificReset(now):0);
 cooldowns.set(scope,retryAt);
 try{sessionStorage.setItem(storageKey+"-cooldown-"+scope,String(retryAt))}catch{}
 if(scope==="firestore")try{localStorage.setItem(storageKey+"-cooldown-"+scope,String(retryAt))}catch{}
 try{(scope==="firestore"?localStorage:sessionStorage).setItem(storageKey+"-rate-info-"+scope,JSON.stringify({kind,attempts,at:now}))}catch{}
 return rateError(scope,stage,retryAt)
}
export class RestError extends Error{
 constructor(message,{code="",status=0,stage="",retryAt=0}={}){super(message);this.code=code;this.status=status;this.stage=stage;this.retryAt=retryAt}
}
const fail=(message,opts)=>{throw new RestError(message,opts)};
function readSession(){
 if(loaded)return;loaded=true;
 try{session=JSON.parse(sessionStorage.getItem(storageKey)||"null")}catch{session=null}
}
function save(s){
 session=s;loaded=true;
 try{if(s)sessionStorage.setItem(storageKey,JSON.stringify(s));else sessionStorage.removeItem(storageKey)}catch{}
}
export function logout(){save(null)}
export function hasSession(){readSession();return !!session?.refreshToken}
function tokenClaims(jwt){
 try{
  const part=jwt.split(".")[1];const bin=atob(part.replace(/-/g,"+").replace(/_/g,"/"));return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))))
 }catch{return null}
}
function validateSession(s){
 const claims=tokenClaims(s.idToken||"");
 if(!claims||claims.aud!==project||claims.iss!=="https://securetoken.google.com/"+project||claims.sub!==s.uid||claims.email!==s.email||!Number.isFinite(claims.exp)||claims.exp<=Date.now()/1000)
  fail("Firebase returned an account for an unexpected project or identity.",{code:"IDENTITY_MISMATCH",stage:"auth"});
 return {...s,expiresAt:Math.min(s.expiresAt,claims.exp*1000)}
}
// When hosted online, use the same-origin, allowlisted Firebase relay.
// Local tests can still exercise the official REST endpoint directly.
export function relayURL(url){
 if(url==="ai-lead")return "/api/firebase/ai-lead";
 if(url==="ai-call-summary")return "/api/firebase/ai-call-summary";
 if(url==="phone-credentials")return "/api/firebase/phone-credentials";
 const hosted=typeof location!=="undefined"&&location.protocol==="https:"&&!["localhost","127.0.0.1"].includes(location.hostname);
 if(!hosted)return url;
 if(url.startsWith(AUTH_URL)){
  const operation=url.slice(AUTH_URL.length).split("?")[0];
  return "/api/firebase/auth/"+operation
 }
 if(url.startsWith(TOKEN_URL))return "/api/firebase/token";
 if(url.startsWith(FS_URL)){
  const tail=url.slice(FS_URL.length);
  return "/api/firebase/firestore"+(tail===":commit"?"/commit":tail)
 }
 throw Error("Unrecognised Firebase request.")
}
async function http(url,{method="GET",body,headers={},stage="data",form=false,allow404=false,signalTimeout=95000}={}){
 const scope=cooldownKey(url),until=scope?cooldownUntil(scope):0;
 if(until>Date.now())throw rateError(scope,stage,until);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),signalTimeout);
 let response,raw;
 try{
  response=await fetch(relayURL(url),{method,headers:{Accept:"application/json",...(body!==undefined?{"Content-Type":form?"application/x-www-form-urlencoded":"application/json"}:{}),...headers},...(body!==undefined?{body:form?body:JSON.stringify(body)}:{}),signal:controller.signal,cache:"no-store",credentials:"omit",redirect:"error"});
  raw=await response.text()
 }catch(e){fail(e.name==="AbortError"?stage+" request timed out. Please retry.":stage+" connection failed to the CRM website. Please reload and retry.",{code:"NETWORK",stage})}
 finally{clearTimeout(timer)}
 if(scope&&response.status===429){let detail="";try{const err=JSON.parse(raw)?.error;detail=[err?.status,err?.message].filter(Boolean).join(" ")}catch{}throw blockRate(scope,stage,response.headers.get("Retry-After"),detail)}
 if(relayURL(url).startsWith("/")&&response.headers.get("X-CRM-Firebase-Relay")!=="1")
  fail("The Firebase connection bridge is not deployed yet. Wait for the latest Cloudflare Pages deployment and reload.",{code:"BRIDGE_NOT_DEPLOYED",status:503,stage});
 let data={};
 try{if(raw)data=JSON.parse(raw)}catch{fail(stage+" returned an unreadable response.",{code:"INVALID_RESPONSE",status:response.status,stage})}
 if(response.status===404&&allow404)return null;
 if(!response.ok){
  let code=String(data?.error?.status||data?.error?.message||"HTTP_"+response.status).split(" : ")[0];
  // Identity Toolkit's status is often INVALID_ARGUMENT while the message has the useful code.
  if(stage==="auth"||stage==="reset")code=String(data?.error?.message||code).split(" : ")[0];
  if(scope&&rateCodes.has(code))throw blockRate(scope,stage,response.headers.get("Retry-After"),[code,data?.error?.message].filter(Boolean).join(" "));
  fail(stage==="AI lead extraction"&&typeof data?.error?.message==="string"?data.error.message:stage+" request returned "+response.status+" ("+code+").",{status:response.status,code,stage})
 }
 return data
}
export async function signIn(email,password){
 if(signingIn)fail("A sign-in request is already in progress.",{code:"SIGN_IN_PENDING",stage:"auth"});
 signingIn=true;
 try{
 const result=await http(AUTH_URL+"signInWithPassword"+key,{method:"POST",body:{email:String(email).trim(),password:String(password),returnSecureToken:true},stage:"auth"});
 if(!result.localId||!result.refreshToken||!result.idToken||!result.email)fail("Firebase Auth returned an incomplete sign-in response.",{stage:"auth"});
 const s=validateSession({uid:result.localId,email:result.email,idToken:result.idToken,refreshToken:result.refreshToken,expiresAt:Date.now()+Number(result.expiresIn||3600)*1000});
 save(s);return {uid:s.uid,email:s.email}
 }finally{signingIn=false}
}
async function refresh(){
 if(refreshing)return refreshing;
 refreshing=(async()=>{
  const current=session;
  if(!current?.refreshToken)fail("Please sign in.",{status:401,stage:"auth"});
  try{
   const result=await http(TOKEN_URL+key,{method:"POST",body:new URLSearchParams({grant_type:"refresh_token",refresh_token:current.refreshToken}).toString(),form:true,stage:"auth"});
   if(session!==current)fail("Please sign in again.",{status:401,stage:"auth"});
   const s=validateSession({uid:result.user_id,email:current.email,idToken:result.id_token,refreshToken:result.refresh_token,expiresAt:Date.now()+Number(result.expires_in||3600)*1000});
   if(s.uid!==current.uid)fail("Firebase user changed. Sign in again.",{status:401,stage:"auth"});save(s);return s
  }catch(e){if(session===current&&["INVALID_REFRESH_TOKEN","TOKEN_EXPIRED","USER_DISABLED","USER_NOT_FOUND","INVALID_GRANT","INVALID_USER_TOKEN","IDENTITY_MISMATCH"].includes(e.code))logout();throw e}
 })();
 try{return await refreshing}finally{refreshing=null}
}
export async function authUser(){
 readSession();if(!session?.refreshToken)fail("Please sign in.",{status:401,stage:"auth"});
 if(!session.idToken||session.expiresAt-Date.now()<90000)await refresh();
 return {uid:session.uid,email:session.email}
}
export async function savedPhoneCredentials(){
 await authUser();
 return http("phone-credentials",{headers:{Authorization:"Bearer "+session.idToken},stage:"phone setup",signalTimeout:20000});
}
async function firestore(path,opts={}){
 await authUser();
 return http(FS_URL+path,{...opts,headers:{Authorization:"Bearer "+session.idToken},stage:opts.stage||"firestore"})
}
export async function summarizeCallNotes(payload){await authUser();return http("ai-call-summary",{method:"POST",body:payload,headers:{Authorization:"Bearer "+session.idToken},stage:"AI call summary",signalTimeout:35000})}
export async function extractLeadImage(payload){await authUser();return http("ai-lead",{method:"POST",body:payload,headers:{Authorization:"Bearer "+session.idToken},stage:"AI lead extraction",signalTimeout:65000})}
export async function requestReset(email){
 await http(AUTH_URL+"sendOobCode"+key,{method:"POST",body:{requestType:"PASSWORD_RESET",email},stage:"reset"})
}
// Firestore Value conversion. Timestamp values are preserved as RFC3339 strings.
export function encodeValue(v){
 if(v===null)return {nullValue:null};
 if(typeof v==="boolean")return {booleanValue:v};
 if(typeof v==="string")return {stringValue:v};
 if(typeof v==="number"){
  if(!Number.isFinite(v))throw Error("Invalid number.");
  return Number.isSafeInteger(v)?{integerValue:String(v)}:{doubleValue:v}
 }
 if(Array.isArray(v))return {arrayValue:{values:v.map(encodeValue)}};
 if(v&&typeof v==="object")return {mapValue:{fields:encodeFields(v)}};
 throw Error("Unsupported field value.")
}
export const encodeFields=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,encodeValue(v)]));
export function decodeValue(v){
 if("stringValue" in v)return v.stringValue;
 if("booleanValue" in v)return v.booleanValue;
 if("integerValue" in v)return Number(v.integerValue);
 if("doubleValue" in v)return v.doubleValue;
 if("timestampValue" in v)return v.timestampValue;
 if("nullValue" in v)return null;
 if("mapValue" in v)return decodeFields(v.mapValue.fields||{});
 if("arrayValue" in v)return (v.arrayValue.values||[]).map(decodeValue);
 return null
}
export const decodeFields=fields=>Object.fromEntries(Object.entries(fields||{}).map(([k,v])=>[k,decodeValue(v)]));
const unpack=d=>d?{id:d.name.split("/").at(-1),name:d.name,data:decodeFields(d.fields),fields:d.fields||{},updateTime:d.updateTime}:null;
const safePath=(collection,id)=>"/"+encodeURIComponent(collection)+(id!==undefined?"/"+encodeURIComponent(id):"");
export async function getDoc(collection,id,stage="firestore"){
 return unpack(await firestore(safePath(collection,id),{allow404:true,stage}))
}
export async function listDocs(collection,{maximum=Infinity,orderBy="",stage="firestore"}={}){
 let next="",out=[];
 do{
  const params=new URLSearchParams({pageSize:String(Math.min(300,maximum-out.length))});
  if(orderBy)params.set("orderBy",orderBy);
  if(next)params.set("pageToken",next);
  const r=await firestore(safePath(collection)+"?"+params,{stage});
  out.push(...(r.documents||[]).map(unpack));next=r.nextPageToken||"";
 }while(next&&out.length<maximum);
 return out
}
export const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
export function put(collection,id,data,{prior=undefined,timestamps=[],rawFields={},mask=undefined}={}){
 const fields={...encodeFields(data),...rawFields};
 // Preserve the existing Firestore timestamp type by injecting raw fields.
 const write={update:{name:namePrefix+collection+"/"+id,fields}};
 if(prior===null)write.currentDocument={exists:false};
 else if(prior?.updateTime)write.currentDocument={updateTime:prior.updateTime};
 if(mask)write.updateMask={fieldPaths:mask};
 if(timestamps.length)write.updateTransforms=timestamps.map(fieldPath=>({fieldPath,setToServerValue:"REQUEST_TIME"}));
 return write
}
export function del(collection,id,prior){return {delete:namePrefix+collection+"/"+id,...(prior?.updateTime?{currentDocument:{updateTime:prior.updateTime}}:{})}}
export async function commit(writes){
 // Atomic Firestore commit; each prior read supplies a version/existence precondition.
 return firestore(":commit",{method:"POST",body:{writes},stage:"firestore write"})
}
export async function retryConcurrent(build){
 for(let i=0;i<3;i++){
  const writes=await build();
  try{return await commit(writes)}
  catch(e){if(!["ABORTED","FAILED_PRECONDITION","ALREADY_EXISTS"].includes(e.code)||i===2)throw e}
 }
}
