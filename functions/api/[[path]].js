import {SCHEMA,CFG} from "../../lib/schema.js";
import {ensure,first,rows,run,statement} from "../../lib/db.js";
import {token,hash,same,passwordHash,verify,now,time,emailValid,passValid,cookie,cookieToken} from "../../lib/security.js";
import {ApiError,fail,clean,validateRecord,cleanSettings} from "../../lib/validation.js";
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
function bootstrapReady(env){return emailValid(env.CRM_ADMIN_EMAIL)&&passValid(env.CRM_ADMIN_PASSWORD)}
function hasPepper(env){return typeof env.CRM_AUTH_PEPPER==="string"&&env.CRM_AUTH_PEPPER.length>=32}
async function userSession(db,req){
 const raw=cookieToken(req);if(!raw)return null;
 return first(db,"SELECT u.id,u.email,u.name,u.role,s.csrf,s.token FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.active=1",await hash(raw),time())
}
async function publicConfig(env){
 if(!env.DB)return {demo:false,ready:false,setup:"Bind a Cloudflare D1 database to this Pages project as DB, then redeploy."};
 if(!hasPepper(env))return {demo:false,ready:false,setup:"Configure CRM_AUTH_PEPPER as a Cloudflare secret, at least 32 random characters, then redeploy."};
 await ensure(env.DB);
 const user=await first(env.DB,"SELECT id FROM users LIMIT 1");
 if(!user&&!bootstrapReady(env))return {demo:false,ready:false,setup:"Set CRM_ADMIN_EMAIL and CRM_ADMIN_PASSWORD (at least 14 characters) in Cloudflare to create the first owner account."};
 return {demo:false,ready:true}
}
async function authenticate(req,env,p){
 const db=env.DB,email=typeof p.email==="string"?p.email.trim().toLowerCase().slice(0,254):"",password=typeof p.password==="string"?p.password.slice(0,256):"";
 const ip=await hash((req.headers.get("CF-Connecting-IP")||"unknown")+"|"+env.CRM_AUTH_PEPPER);
 const stamp=time();
 const rate=await first(db,`INSERT INTO login_attempts(ip_hash,window_start,attempts) VALUES(?,?,1)
 ON CONFLICT(ip_hash) DO UPDATE SET window_start=CASE WHEN window_start<? THEN excluded.window_start ELSE window_start END,
 attempts=CASE WHEN window_start<? THEN 1 ELSE attempts+1 END RETURNING attempts`,ip,stamp,stamp-300,stamp-300);
 if(rate.attempts>8)fail("Too many attempts. Try again in five minutes.",429);
 let user=await first(db,"SELECT * FROM users WHERE email=? AND active=1",email);
 if(!user){
  const existing=await first(db,"SELECT id FROM users LIMIT 1");
  if(!existing&&bootstrapReady(env)&&same(email,env.CRM_ADMIN_EMAIL.toLowerCase().trim())&&same(password,env.CRM_ADMIN_PASSWORD)){
   const hashed=await passwordHash(password,env.CRM_AUTH_PEPPER);
   await run(db,"INSERT OR IGNORE INTO users(email,name,role,hash) SELECT ?,?,'Owner',? WHERE NOT EXISTS(SELECT 1 FROM users)",email,String(env.CRM_ADMIN_NAME||"Administrator").slice(0,120),hashed);
   user=await first(db,"SELECT * FROM users WHERE email=? AND active=1",email);
  }
 }
 if(!user||!await verify(password,user.hash,env.CRM_AUTH_PEPPER))fail("Incorrect email or password.",401);
 const raw=token(),sessionHash=await hash(raw),csrf=token();
 await db.batch([
  statement(db,"DELETE FROM sessions WHERE expires<=?",stamp),
  statement(db,"DELETE FROM login_attempts WHERE ip_hash=? OR window_start<?",ip,stamp-86400),
  statement(db,"INSERT INTO sessions(token,user_id,csrf,expires) VALUES(?,?,?,?)",sessionHash,user.id,csrf,stamp+43200),
  auditStmt(db,user.email,"Login","Successful sign-in")
 ]);
 return reply({ok:true},200,{"Set-Cookie":cookie(req,raw)})
}
async function getState(db,u,env){
 const records=await rows(db,"SELECT * FROM records ORDER BY id DESC");
 const result=Object.fromEntries(Object.keys(SCHEMA).map(k=>[k,[]]));
 for(const r of records)if(Object.hasOwn(result,r.kind))result[r.kind].push({...JSON.parse(r.data),id:r.id,created:r.created,updated:r.updated});
 Object.assign(result,{user:{id:u.id,name:u.name,email:u.email,role:u.role},csrf:u.csrf,settings:await config(db),smtp:false,webhook:typeof env.CRM_WEBHOOK_SECRET==="string"&&env.CRM_WEBHOOK_SECRET.length>=24,demo:false});
 if(u.role==="Owner"){result.users=await rows(db,"SELECT id,name,email,role,active FROM users ORDER BY id");result.audit=await rows(db,"SELECT * FROM audit ORDER BY id DESC LIMIT 100")}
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
  if(!env.DB||!hasPepper(env))fail("CRM setup is incomplete. Configure the D1 binding and authentication secret in Cloudflare.",503);
  const db=env.DB;await ensure(db);
  if(!["GET","HEAD","POST","PUT","DELETE"].includes(method))fail("Method not allowed.",405);
  if(method!=="GET"&&method!=="HEAD"&&path!=="/api/webhooks/lead"){
   const origin=req.headers.get("Origin");if(origin&&origin!==url.origin)fail("Cross-origin requests are not allowed.",403);
   if(req.headers.get("Sec-Fetch-Site")==="cross-site")fail("Cross-site requests are not allowed.",403);
  }
  if(path==="/api/login"&&method==="POST")return await authenticate(req,env,await data(req));
  if(path==="/api/webhooks/lead"&&method==="POST"){
   if(typeof env.CRM_WEBHOOK_SECRET!=="string"||env.CRM_WEBHOOK_SECRET.length<24||!same(req.headers.get("Authorization")||"","Bearer "+env.CRM_WEBHOOK_SECRET))fail("Unauthorized.",401);
   if(!await first(db,"SELECT id FROM users WHERE role='Owner' AND active=1 LIMIT 1"))fail("Complete owner setup before accepting leads.",503);
   const p=clean("leads",await data(req));return reply({id:await addRecord(db,"leads",p,"integration")},201)
  }
  const u=await userSession(db,req);if(!u)fail("Please sign in.",401);
  if(method!=="GET"&&method!=="HEAD"&&!signed(req,u.token,u.csrf))fail("Invalid session token.",403);
  if(path==="/api/state"&&method==="GET")return reply(await getState(db,u,env));
  if(path==="/api/logout"&&method==="POST"){
   await run(db,"DELETE FROM sessions WHERE token=?",u.token);return reply({ok:true},200,{"Set-Cookie":cookie(req,"",0)})
  }
  if(path==="/api/settings"&&method==="PUT"){
   owner(u);const next=cleanSettings(await data(req),await config(db));
   await db.batch([...Object.entries(next).map(([k,v])=>statement(db,"INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)",k,JSON.stringify(v))),auditStmt(db,u.email,"Updated settings","Firm configuration")]);
   return reply({ok:true})
  }
  if(path==="/api/users"&&method==="POST"){
   owner(u);let p=await data(req);
   if(typeof p.name!=="string"||!p.name.trim()||p.name.length>120||!emailValid(p.email)||!["Owner","Solicitor","Staff"].includes(p.role)||!passValid(p.password))fail("Enter a valid email, role and password of at least 14 characters.");
   const hashed=await passwordHash(p.password,env.CRM_AUTH_PEPPER);
   await db.batch([statement(db,"INSERT INTO users(email,name,role,hash) VALUES(?,?,?,?)",p.email.toLowerCase(),p.name.trim(),p.role,hashed),auditStmt(db,u.email,"Created user",p.email)]);
   return reply({ok:true},201)
  }
  const userPath=path.match(/^\/api\/users\/(\d+)$/);
  if(userPath&&method==="PUT"){
   owner(u);const id=Number(userPath[1]);if(id===u.id)fail("You cannot disable your own account.");const p=await data(req);
   if(!await first(db,"SELECT id FROM users WHERE id=?",id))fail("User not found.",404);
   await db.batch([statement(db,"UPDATE users SET active=? WHERE id=?",p.active?1:0,id),statement(db,"DELETE FROM sessions WHERE user_id=?",id),auditStmt(db,u.email,"Updated user","User #"+id)]);
   return reply({ok:true})
  }
  if(path==="/api/password"&&method==="POST"){
   const p=await data(req),existing=await first(db,"SELECT hash FROM users WHERE id=?",u.id);
   if(typeof p.current!=="string"||p.current.length>256||!passValid(p.password)||!await verify(p.current,existing.hash,env.CRM_AUTH_PEPPER))fail("Current password must match and new password must be at least 14 characters.");
   await db.batch([statement(db,"UPDATE users SET hash=? WHERE id=?",await passwordHash(p.password,env.CRM_AUTH_PEPPER),u.id),statement(db,"DELETE FROM sessions WHERE user_id=? AND token<>?",u.id,u.token),auditStmt(db,u.email,"Changed password","Account security")]);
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
