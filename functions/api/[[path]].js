import {SCHEMA,CFG} from "../../lib/schema.js";
import {ensure,first,rows,run,statement} from "../../lib/db.js";
import {token,hash,same,now,time,emailValid,cookie,cookieToken} from "../../lib/security.js";
import {ApiError,fail,clean,validateRecord,cleanSettings} from "../../lib/validation.js";
import {firebaseReady,firebaseSignIn,sendReset,validUid} from "../../lib/firebase.js";
const common={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
const reply=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{...common,...headers}});
const signed=(req,session,csrf)=>same(req.headers.get("X-CSRF-Token")||"",csrf);
async function data(req){
 const type=req.headers.get("Content-Type")||"";if(!type.toLowerCase().includes("application/json"))fail("Expected JSON.",415);
 const s=await req.text();if(s.length>1000000)fail("Request too large.",413);
 try {const p=JSON.parse(s);if(!p||typeof p!=="object"||Array.isArray(p))throw Error();return p}catch{fail("Invalid JSON.")}
}
const auditStmt=(db,actor,action,detail)=>statement(db,"INSERT INTO audit(actor,action,detail,created) VALUES(?,?,?,?)",actor,action,detail,now());
const recordStmt=(db,kind,p)=>statement(db,"INSERT INTO records(kind,data,created,updated) VALUES(?,?,?,?)",kind,JSON.stringify(p),now(),now());
async function config(db){let r=await rows(db,"SELECT key,value FROM settings");return {...CFG,...Object.fromEntries(r.map(x=>[x.key,JSON.parse(x.value)]))}}
function bootstrapReady(env){return emailValid(env.CRM_ADMIN_EMAIL)&&validUid(env.CRM_ADMIN_UID)}
async function userSession(db,req){
 const raw=cookieToken(req);if(!raw)return null;
 return first(db,"SELECT u.id,u.email,u.name,u.role,s.csrf,s.token FROM firebase_sessions s JOIN users u ON u.id=s.user_id JOIN firebase_identities f ON f.user_id=u.id WHERE s.token=? AND s.expires>? AND u.active=1",await hash(raw),time())
}
async function publicConfig(env){
 if(!env.DB)return {demo:false,authProvider:"firebase",ready:false,setup:"Bind a Cloudflare D1 database to this Pages project as DB, then redeploy."};
 if(!firebaseReady(env))return {demo:false,authProvider:"firebase",ready:false,setup:"Set CRM_FIREBASE_API_KEY in the Cloudflare production environment."};
 await ensure(env.DB);
 const user=await first(env.DB,"SELECT u.id FROM users u JOIN firebase_identities f ON u.id=f.user_id WHERE u.role='Owner' AND u.active=1 LIMIT 1");
 if(!user&&!bootstrapReady(env))return {demo:false,authProvider:"firebase",ready:false,setup:"Create the owner in Firebase Authentication, then set CRM_ADMIN_EMAIL and CRM_ADMIN_UID in Cloudflare."};
 return {demo:false,authProvider:"firebase",ready:true}
}
async function authenticate(req,env,p){
 const db=env.DB,email=typeof p.email==="string"?p.email.trim().toLowerCase().slice(0,254):"",password=p.password;
 const ip=await hash((req.headers.get("CF-Connecting-IP")||"unknown")+"|"+env.CRM_FIREBASE_API_KEY);
 const stamp=time();
 const rate=await first(db,`INSERT INTO login_attempts(ip_hash,window_start,attempts) VALUES(?,?,1)
 ON CONFLICT(ip_hash) DO UPDATE SET window_start=CASE WHEN window_start<? THEN excluded.window_start ELSE window_start END,
 attempts=CASE WHEN window_start<? THEN 1 ELSE attempts+1 END RETURNING attempts`,ip,stamp,stamp-300,stamp-300);
 if(rate.attempts>8)fail("Too many attempts. Try again in five minutes.",429);
 const signedIn=await firebaseSignIn(env,email,password);
 let user=await first(db,"SELECT u.id,u.email,u.name,u.role,u.active FROM users u JOIN firebase_identities f ON f.user_id=u.id WHERE f.uid=? AND f.email=? AND u.email=? COLLATE NOCASE",signedIn.uid,signedIn.email,signedIn.email);
 if(!user){
  const existing=await first(db,"SELECT u.id FROM users u JOIN firebase_identities f ON f.user_id=u.id WHERE u.role='Owner' LIMIT 1");
  // Bootstrap only the specific Firebase UID and email explicitly set by the
  // workspace operator. Public sign-ups, including email lookalikes, gain no CRM access.
  if(!existing&&bootstrapReady(env)&&same(signedIn.email,env.CRM_ADMIN_EMAIL.toLowerCase().trim())&&same(signedIn.uid,env.CRM_ADMIN_UID)){
   await db.batch([
    statement(db,"INSERT OR IGNORE INTO users(email,name,role,hash) SELECT ?,?,'Owner','firebase-managed' WHERE NOT EXISTS(SELECT 1 FROM users WHERE role='Owner')",signedIn.email,String(env.CRM_ADMIN_NAME||"Administrator").slice(0,120)),
    statement(db,"INSERT OR IGNORE INTO firebase_identities(user_id,uid,email) SELECT id,?,? FROM users WHERE email=? COLLATE NOCASE AND role='Owner' AND active=1 AND NOT EXISTS(SELECT 1 FROM firebase_identities f JOIN users u ON u.id=f.user_id WHERE u.role='Owner')",signedIn.uid,signedIn.email,signedIn.email)
   ]);
   user=await first(db,"SELECT u.id,u.email,u.name,u.role,u.active FROM users u JOIN firebase_identities f ON f.user_id=u.id WHERE f.uid=? AND f.email=? AND u.email=? COLLATE NOCASE",signedIn.uid,signedIn.email,signedIn.email);
  }
 }
 if(!user||!user.active)fail("This Firebase account is not authorised for the CRM. Contact the workspace owner.",403);
 const raw=token(),sessionHash=await hash(raw),csrf=token(),expiry=Math.min(stamp+3600,signedIn.expires);
 await db.batch([
  statement(db,"DELETE FROM firebase_sessions WHERE expires<=?",stamp),
  statement(db,"DELETE FROM login_attempts WHERE ip_hash=? OR window_start<?",ip,stamp-86400),
  statement(db,"INSERT INTO firebase_sessions(token,user_id,csrf,expires) VALUES(?,?,?,?)",sessionHash,user.id,csrf,expiry),
  auditStmt(db,user.email,"Login","Successful Firebase sign-in")
 ]);
 return reply({ok:true},200,{"Set-Cookie":cookie(req,raw,Math.max(1,expiry-stamp))})
}
async function getState(db,u,env){
 const records=await rows(db,"SELECT * FROM records ORDER BY id DESC");
 const result=Object.fromEntries(Object.keys(SCHEMA).map(k=>[k,[]]));
 for(const r of records)if(Object.hasOwn(result,r.kind))result[r.kind].push({...JSON.parse(r.data),id:r.id,created:r.created,updated:r.updated});
 Object.assign(result,{user:{id:u.id,name:u.name,email:u.email,role:u.role},csrf:u.csrf,settings:await config(db),smtp:false,webhook:typeof env.CRM_WEBHOOK_SECRET==="string"&&env.CRM_WEBHOOK_SECRET.length>=24,demo:false,authProvider:"firebase"});
 if(u.role==="Owner"){result.users=await rows(db,"SELECT u.id,u.name,u.email,u.role,u.active,f.uid AS firebase_uid FROM users u LEFT JOIN firebase_identities f ON f.user_id=u.id ORDER BY u.id");result.audit=await rows(db,"SELECT * FROM audit ORDER BY id DESC LIMIT 100")}
 return result
}
function owner(u){if(u.role!=="Owner")fail("Owner access required.",403)}
function captureContactStmt(db,lead){
 const phone=lead.phone.replace(/[^0-9]/g,""),email=lead.email.toLowerCase();
 const p={name:lead.name,email:lead.email,phone:lead.phone,type:"Prospective client",service:lead.service,notes:""};
 // Match only explicit contact identifiers; do not overwrite an existing contact.
 return statement(db,`INSERT INTO records(kind,data,created,updated) SELECT 'contacts',?,?,?
 WHERE NOT EXISTS(SELECT 1 FROM records WHERE kind='contacts' AND
 ((?<>'' AND LOWER(json_extract(data,'$.email'))=?) OR
 (?<>'' AND REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(json_extract(data,'$.phone'),' ',''),'-',''),'+',''),'(',''),')','')=?)))`,
 JSON.stringify(p),now(),now(),email,email,phone,phone);
}
async function addRecord(db,kind,p,actor){
 let stmts=[recordStmt(db,kind,p)];if(kind==="leads")stmts.push(captureContactStmt(db,p));
 // Record and audit share one D1 transaction; ID can be obtained from first statement meta.
 stmts.splice(1,0,statement(db,"INSERT INTO audit(actor,action,detail,created) VALUES(?,? ,? || last_insert_rowid(),?)",actor,"Created",kind+" #",now()));
 const [r]=await db.batch(stmts);return r.meta.last_row_id
}
export async function onRequest(context){
 const {request:req,env}=context,url=new URL(req.url),method=req.method,path=url.pathname.replace(/\/$/,"")||"/";
 try{
  if(method==="GET"&&path==="/api/public-config")return reply(await publicConfig(env));
  if(!env.DB||!firebaseReady(env))fail("CRM setup is incomplete. Configure the D1 binding and Firebase API key in Cloudflare.",503);
  const db=env.DB;await ensure(db);
  if(!["GET","HEAD","POST","PUT","DELETE"].includes(method))fail("Method not allowed.",405);
  if(method!=="GET"&&method!=="HEAD"&&path!=="/api/webhooks/lead"){
   const origin=req.headers.get("Origin");if(origin&&origin!==url.origin)fail("Cross-origin requests are not allowed.",403);
   if(req.headers.get("Sec-Fetch-Site")==="cross-site")fail("Cross-site requests are not allowed.",403);
  }
  if(path==="/api/login"&&method==="POST")return await authenticate(req,env,await data(req));
  if(path==="/api/webhooks/lead"&&method==="POST"){
   if(typeof env.CRM_WEBHOOK_SECRET!=="string"||env.CRM_WEBHOOK_SECRET.length<24||!same(req.headers.get("Authorization")||"","Bearer "+env.CRM_WEBHOOK_SECRET))fail("Unauthorized.",401);
   if(!await first(db,"SELECT u.id FROM users u JOIN firebase_identities f ON f.user_id=u.id WHERE u.role='Owner' AND u.active=1 LIMIT 1"))fail("Complete owner setup before accepting leads.",503);
   const p=clean("leads",await data(req));return reply({id:await addRecord(db,"leads",p,"integration")},201)
  }
  const u=await userSession(db,req);if(!u)fail("Please sign in.",401);
  if(method!=="GET"&&method!=="HEAD"&&!signed(req,u.token,u.csrf))fail("Invalid session token.",403);
  if(path==="/api/state"&&method==="GET")return reply(await getState(db,u,env));
  if(path==="/api/logout"&&method==="POST"){
   await run(db,"DELETE FROM firebase_sessions WHERE token=?",u.token);return reply({ok:true},200,{"Set-Cookie":cookie(req,"",0)})
  }
  if(path==="/api/settings"&&method==="PUT"){
   owner(u);const next=cleanSettings(await data(req),await config(db));
   await db.batch([...Object.entries(next).map(([k,v])=>statement(db,"INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)",k,JSON.stringify(v))),auditStmt(db,u.email,"Updated settings","Firm configuration")]);
   return reply({ok:true})
  }
  if(path==="/api/users"&&method==="POST"){
   owner(u);let p=await data(req);
   if(typeof p.name!=="string"||!p.name.trim()||p.name.length>120||!emailValid(p.email)||!["Owner","Solicitor","Staff"].includes(p.role)||!validUid(p.firebase_uid))fail("Enter the existing Firebase user's email, UID, name and role.");
   const email=p.email.toLowerCase().trim();
   const existing=await first(db,"SELECT u.id,u.role,f.uid FROM users u LEFT JOIN firebase_identities f ON f.user_id=u.id WHERE u.email=? COLLATE NOCASE",email);
   if(existing?.uid)fail("This email is already linked to a Firebase account.",409);
   if(existing?.id===u.id)fail("You cannot relink your own account.",403);
   // An Owner may explicitly link a legacy non-Firebase account, but cannot
   // silently reassign identities that are already linked.
   await db.batch([
    statement(db,"INSERT OR IGNORE INTO users(email,name,role,hash) VALUES(?,?,?,'firebase-managed')",email,p.name.trim(),p.role),
    statement(db,"INSERT INTO firebase_identities(user_id,uid,email) SELECT id,?,? FROM users WHERE email=? COLLATE NOCASE",p.firebase_uid,email,email),
    statement(db,"UPDATE users SET name=?,role=? WHERE email=? COLLATE NOCASE",p.name.trim(),p.role,email),
    auditStmt(db,u.email,"Linked Firebase user",email)
   ]);
   return reply({ok:true},201)
  }
  const userPath=path.match(/^\/api\/users\/(\d+)$/);
  if(userPath&&method==="PUT"){
   owner(u);const id=Number(userPath[1]);if(id===u.id)fail("You cannot disable your own account.");const p=await data(req);
   if(!await first(db,"SELECT id FROM users WHERE id=?",id))fail("User not found.",404);
   await db.batch([statement(db,"UPDATE users SET active=? WHERE id=?",p.active?1:0,id),statement(db,"DELETE FROM firebase_sessions WHERE user_id=?",id),auditStmt(db,u.email,"Updated user","User #"+id)]);
   return reply({ok:true})
  }
  if(path==="/api/password"&&method==="POST"){
   fail("Passwords are managed by Firebase Authentication. Use Send password reset in Account security.",400)
  }
  if(path==="/api/reset-password"&&method==="POST"){
   const last=await first(db,"SELECT created FROM audit WHERE actor=? AND action='Password reset requested' ORDER BY id DESC LIMIT 1",u.email);
   if(last&&Date.now()-Date.parse(last.created)<300000)fail("Please wait five minutes before requesting another reset.",429);
   await sendReset(env,u.email);
   await db.batch([statement(db,"DELETE FROM firebase_sessions WHERE user_id=? AND token<>?",u.id,u.token),auditStmt(db,u.email,"Password reset requested","Firebase email")]);
   return reply({ok:true})
  }
  if(path==="/api/send-email"&&method==="POST")fail("Email delivery is not configured. Log the communication or use your approved email provider.",503);
  const match=path.match(/^\/api\/records\/([a-z]+)(?:\/(\d+))?$/);
  if(match&&Object.hasOwn(SCHEMA,match[1])){
   const kind=match[1],id=match[2]?Number(match[2]):null;
   if(method==="POST"&&id===null){const p=clean(kind,await data(req));validateRecord(kind,p,await config(db));return reply({id:await addRecord(db,kind,p,u.email)},201)}
   if(id!==null&&(method==="PUT"||method==="DELETE")){
    const existing=await first(db,"SELECT data FROM records WHERE kind=? AND id=?",kind,id);if(!existing)fail("Record not found.",404);
    if(method==="PUT"){
     if(kind==="conversations"&&JSON.parse(existing.data).status==="Sent")fail("Sent email history cannot be edited.");
     const p=clean(kind,await data(req));validateRecord(kind,p,await config(db));
     await db.batch([statement(db,"UPDATE records SET data=?,updated=? WHERE kind=? AND id=?",JSON.stringify(p),now(),kind,id),auditStmt(db,u.email,"Updated",kind+" #"+id)]);
     return reply({id})
    }
    owner(u);await db.batch([statement(db,"DELETE FROM records WHERE kind=? AND id=?",kind,id),auditStmt(db,u.email,"Deleted",kind+" #"+id)]);
    return reply({ok:true})
   }
  }
  fail("Not found.",404)
 }catch(e){
  if(e instanceof ApiError)return reply({error:e.message},e.status);
  if(String(e?.message).includes("appointment_overlap"))return reply({error:"This time overlaps with an existing consultation."},409);
  if(String(e?.message).includes("UNIQUE constraint"))return reply({error:"A record or account with these details already exists."},409);
  console.error("CRM API failure:",e?.name||"Error");
  return reply({error:"Unexpected server error. Check Cloudflare Function logs and database binding."},500)
 }
}
