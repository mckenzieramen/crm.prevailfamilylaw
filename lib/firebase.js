/* Firebase Authentication via Google's official REST API.
 * Web application project: crmprevailfamilylaw.
 * The Firebase web API key is supplied in the server environment to avoid
 * publishing an unverified API-key scope to the public repository.
 * No password or Firebase refresh token is persisted in D1.
 */
import {fail} from "./validation.js";
import {emailValid} from "./security.js";
export const FIREBASE_PROJECT="crmprevailfamilylaw";
export const FIREBASE_AUTH_DOMAIN="crmprevailfamilylaw.firebaseapp.com";
export const validUid=v=>typeof v==="string"&&v.length>0&&v.length<=128&&!/\s/.test(v);
export const firebaseReady=env=>typeof env.CRM_FIREBASE_API_KEY==="string"&&/^AIza[A-Za-z0-9_-]{30,}$/.test(env.CRM_FIREBASE_API_KEY);
async function call(env,operation,data,fetcher=fetch){
 if(!firebaseReady(env))fail("Firebase authentication is not configured.",503);
 let res;
 try{
  res=await fetcher("https://identitytoolkit.googleapis.com/v1/accounts:"+operation+"?key="+encodeURIComponent(env.CRM_FIREBASE_API_KEY),{
   method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),redirect:"error"
  });
 }catch{fail("Firebase Authentication is temporarily unavailable.",502)}
 let info;
 try{info=await res.json()}catch{fail("Firebase Authentication returned an invalid response.",502)}
 if(!res.ok){
  const code=String(info?.error?.message||"").split(" : ")[0];
  if(["INVALID_LOGIN_CREDENTIALS","INVALID_PASSWORD","EMAIL_NOT_FOUND","USER_DISABLED","INVALID_EMAIL","MISSING_PASSWORD","INVALID_IDENTIFIER"].includes(code))fail("Incorrect email or password, or the Firebase account is disabled.",401);
  if(["TOO_MANY_ATTEMPTS_TRY_LATER","QUOTA_EXCEEDED"].includes(code))fail("Too many login attempts. Please try again later.",429);
  if(["OPERATION_NOT_ALLOWED","CONFIGURATION_NOT_FOUND","API_KEY_INVALID","PROJECT_NOT_FOUND","INVALID_API_KEY"].includes(code))fail("Firebase email/password sign-in is not configured. Check the Firebase project and API key.",503);
  fail("Firebase Authentication could not complete the request.",502)
 }
 return info
}
function decodeClaims(jwt){
 try{
  const part=jwt.split(".")[1];if(!part||part.length>12000)return null;
  const b64=part.replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(atob(b64));
 }catch{return null}
}
export async function firebaseSignIn(env,email,password,fetcher=fetch){
 if(!emailValid(email)||typeof password!=="string"||!password.length||password.length>256)fail("Enter a valid email and password.",401);
 // The response arrives directly from Google's authenticated HTTPS API,
 // not from a browser-provided token. We use its authenticated uid and
 // require the signed-in project to match the project's intended identity.
 const result=await call(env,"signInWithPassword",{email,password,returnSecureToken:true},fetcher);
 const claims=decodeClaims(result.idToken||"");
 if(!validUid(result.localId)||!emailValid(result.email)||!claims||
    claims.aud!==FIREBASE_PROJECT||claims.iss!=="https://securetoken.google.com/"+FIREBASE_PROJECT||
    claims.sub!==result.localId||!Number.isFinite(claims.exp)||claims.exp<=Math.floor(Date.now()/1000))fail("Firebase project identity did not match the CRM configuration.",502);
 return {uid:result.localId,email:result.email.toLowerCase(),expires:claims.exp}
}
export async function sendReset(env,email,fetcher=fetch){
 if(!emailValid(email))fail("Invalid account email.");
 await call(env,"sendOobCode",{requestType:"PASSWORD_RESET",email},fetcher)
}
