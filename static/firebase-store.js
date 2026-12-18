import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {initializeAuth,browserSessionPersistence,inMemoryPersistence,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {initializeFirestore,doc,collection,getDocFromServer,getDoc,getDocs,query,orderBy,limit,where,runTransaction,writeBatch,serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";
import {SCHEMA,CFG} from "./schema.js";
import {clean,validateRecord,cleanSettings} from "./validation.js";
import {activeBooking,updateDay,readableProfile,roleFor} from "./booking.js";
const app=initializeApp(firebaseConfig);
// This workspace uses email/password, not popup or redirect OAuth.
// Avoid loading an unnecessary OAuth iframe to authenticate.
const auth=initializeAuth(app,{persistence:[browserSessionPersistence,inMemoryPersistence]});
// Long polling can be more reliable behind browser proxies and filtering networks.
const db=initializeFirestore(app,{experimentalForceLongPolling:true});
const ready=auth.authStateReady();
const users=collection(db,"users"),records=collection(db,"crmRecords"),audits=collection(db,"crmAudit");
const firmRef=doc(db,"crmSettings","firm");
const dayRef=date=>doc(db,"calendarDays",date);
const dateString=v=>v?.toDate?.()?.toISOString()||"";
const profileRef=uid=>doc(users,uid);
const fail=message=>{throw Error(message)};
const validId=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
const owner=u=>{if(u.role!=="Owner")fail("Owner access required.")};
function message(error){
 const step=error.stage==="auth"?"Firebase Authentication":error.stage==="profile"?"Firestore membership":error.stage==="data"?"Firestore database":"Firebase";
 if(error.code==="auth/network-request-failed"||error.code==="unavailable")return step+" connection failed ("+(error.code||"network")+"). Verify your Firebase project, authorized domain, API key restrictions and internet connection. Please retry.";
 if(error.code==="auth/unauthorized-domain")return "Authorize crm-prevailfamilylaw.pages.dev in Firebase Authentication → Settings → Authorized domains.";
 if(["auth/invalid-api-key","auth/app-not-authorized","auth/configuration-not-found"].includes(error.code))return "Firebase Authentication configuration error ("+error.code+"). Confirm this web app's API key, Identity Toolkit API and allowed website referrers.";
 if(error.code==="auth/web-storage-unsupported")return "Your browser storage is blocked. Allow session storage for this CRM, then reload.";
 if(error.code==="permission-denied")return "Firebase access denied. Publish the CRM Firestore Security Rules and confirm your users document uses your exact Authentication UID.";
 if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(error.code))return "Incorrect email or password. Use your Firebase Authentication account.";
 if(error.code==="auth/user-disabled")return "Your Firebase account is disabled.";
 if(error.code==="auth/operation-not-allowed")return "Enable Email/Password in Firebase Authentication first.";
 if(error.code==="auth/too-many-requests")return "Too many attempts. Please wait and try again.";
 return error.message||"Firebase request failed.";
}
async function current(){
 await ready;let account=auth.currentUser;
 if(!account||!account.email){let e=Error("Please sign in.");e.status=401;throw e}
 let snap;try{snap=await getDocFromServer(profileRef(account.uid))}catch(e){e.stage="profile";throw e}
 return readableProfile(snap.exists()?snap.data():null,account.uid,account.email)
}
async function config(){let s=await getDoc(firmRef);return {...CFG,...(s.exists()?s.data():{})}}
function audit(tx,u,action,detail){
 tx.set(doc(audits),{actor:u.email,actorUid:u.id,action,detail,created:serverTimestamp()})
}
function parseRecord(s){
 let data=s.data();
 if(!Object.hasOwn(SCHEMA,data.kind))return null;
 return {...data.data,kind:data.kind,id:s.id,created:dateString(data.created),updated:dateString(data.updated)}
}
async function state(){
 const u=await current(),result=Object.fromEntries(Object.keys(SCHEMA).map(k=>[k,[]]));
 let list,settings;try{[list,settings]=await Promise.all([getDocs(records),config()])}catch(e){e.stage="data";throw e}
 for(const s of list.docs){let r=parseRecord(s);if(r)result[r.kind].push(r)}
 for(const rows of Object.values(result))rows.sort((a,b)=>b.created.localeCompare(a.created));
 Object.assign(result,{user:u,authProvider:"firebase",settings,csrf:"",smtp:false,webhook:false,demo:false});
 if(u.role==="Owner"){
  const [team,auditRows]=await Promise.all([getDocs(users),getDocs(query(audits,orderBy("created","desc"),limit(100)))]);
  result.users=team.docs.map(s=>{const d=s.data();return {id:s.id,firebase_uid:s.id,name:d.Name||d.Email||s.id,email:d.Email||"",role:roleFor(d),active:d.Active===true}});
  result.audit=auditRows.docs.map(s=>({...s.data(),id:s.id,created:dateString(s.data().created)}))
 }
 return result
}
async function makeRecord(kind,p,u){
 p=clean(kind,p);validateRecord(kind,p,await config());const ref=doc(records);
 // Reuse matching contact if there is a strong identifier; a matching contact
 // is only determined from the user's current Firestore records.
 let linkedContact=null;
 if(kind==="leads"){
  const list=await getDocs(query(records,where("kind","==","contacts")));
  const phone=p.phone.replace(/\D/g,""),email=p.email.toLowerCase();
  if(!list.docs.some(s=>{const c=s.data().data;return (email&&String(c.email||"").toLowerCase()===email)||(phone&&String(c.phone||"").replace(/\D/g,"")===phone)}))
   linkedContact={name:p.name,email:p.email,phone:p.phone,type:"Prospective client",service:p.service,notes:""};
 }
 await runTransaction(db,async tx=>{
  let day=null;
  if(kind==="appointments"&&activeBooking(p)){
   let dr=dayRef(p.date),s=await tx.get(dr);
   day={ref:dr,slots:updateDay(s.exists()?s.data().slots:{},ref.id,p)}
  }
  if(day)tx.set(day.ref,{slots:day.slots,updated:serverTimestamp()});
  tx.set(ref,{kind,data:p,created:serverTimestamp(),updated:serverTimestamp()});
  if(linkedContact)tx.set(doc(records),{kind:"contacts",data:linkedContact,created:serverTimestamp(),updated:serverTimestamp()});
  audit(tx,u,"Created",kind+" #"+ref.id)
 });
 return {id:ref.id}
}
async function changeRecord(kind,id,p,u,remove=false){
 if(!validId(id))fail("Invalid record ID.");
 if(remove)owner(u);
 let next=remove?null:clean(kind,p);
 if(next)validateRecord(kind,next,await config());
 const ref=doc(records,id);
 await runTransaction(db,async tx=>{
  const snap=await tx.get(ref);
  if(!snap.exists()||snap.data().kind!==kind)fail("Record not found.");
  const old=snap.data().data;
  if(kind==="conversations"&&old.status==="Sent"&&!remove)fail("Sent email history cannot be edited.");
  const days=new Map();
  if(kind==="appointments"){
   const dates=new Set([...(activeBooking(old)?[old.date]:[]),...(activeBooking(next)?[next.date]:[])]);
   for(const date of dates){const rr=dayRef(date),ss=await tx.get(rr);days.set(date,{ref:rr,slots:ss.exists()?ss.data().slots:{}})}
   if(activeBooking(old)){const o=days.get(old.date);o.slots=updateDay(o.slots,id,null)}
   if(activeBooking(next)){const n=days.get(next.date);n.slots=updateDay(n.slots,id,next)}
  }
  for(const d of days.values())tx.set(d.ref,{slots:d.slots,updated:serverTimestamp()});
  if(remove)tx.delete(ref);else tx.update(ref,{data:next,updated:serverTimestamp()});
  audit(tx,u,remove?"Deleted":"Updated",kind+" #"+id)
 });
 return {id,ok:true}
}
export async function request(path,method="GET",p=null){
 try{
  await ready;
  if(path==="public-config")return {ready:true,demo:false,authProvider:"firebase"};
  if(path==="login"&&method==="POST"){
   try{await signInWithEmailAndPassword(auth,String(p.email||"").trim(),String(p.password||""))}catch(e){e.stage="auth";throw e}
   try{await current()}catch(e){await signOut(auth);throw e}
   return {ok:true}
  }
  if(path==="logout"&&method==="POST"){await signOut(auth);return {ok:true}}
  if(path==="state")return await state();
  const u=await current();
  if(path==="settings"&&method==="PUT"){
   owner(u);const next=cleanSettings(p,await config()),batch=writeBatch(db);batch.set(firmRef,next);audit(batch,u,"Updated settings","Firm configuration");await batch.commit();return {ok:true}
  }
  if(path==="users"&&method==="POST"){
   owner(u);const uid=String(p.firebase_uid||""),name=String(p.name||"").trim(),email=String(p.email||"").trim().toLowerCase(),role=p.role;
   if(!validId(uid)||uid===u.id||!name||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||!["Owner","Solicitor","Staff"].includes(role))fail("Enter the Firebase user UID, email, name and role.");
   await runTransaction(db,async tx=>{
    const ref=profileRef(uid),prev=await tx.get(ref);if(prev.exists())fail("This UID is already linked.");
    tx.set(ref,{Admin:role==="Owner",Active:true,Name:name,Email:email,Role:role});
    audit(tx,u,"Linked Firebase user",email)
   });return {ok:true}
  }
  const userMatch=path.match(/^users\/([A-Za-z0-9_-]+)$/);
  if(userMatch&&method==="PUT"){
   owner(u);const uid=userMatch[1];if(uid===u.id)fail("You cannot disable your own account.");
   const batch=writeBatch(db);batch.update(profileRef(uid),{Active:Boolean(Number(p.active))});audit(batch,u,"Updated user",uid);await batch.commit();return {ok:true}
  }
  if(path==="reset-password"&&method==="POST"){await sendPasswordResetEmail(auth,u.email);return {ok:true}}
  if(path==="send-email")fail("Live email delivery is not connected. Log your communication manually.");
  const match=path.match(/^records\/([a-z]+)(?:\/([A-Za-z0-9_-]+))?$/);
  if(match&&Object.hasOwn(SCHEMA,match[1])){
   if(method==="POST"&&!match[2])return await makeRecord(match[1],p,u);
   if(match[2]&&["PUT","DELETE"].includes(method))return await changeRecord(match[1],match[2],p,u,method==="DELETE")
  }
  fail("Unknown CRM action.")
 }catch(e){let err=Error(message(e));err.status=e.status;err.code=e.code;err.stage=e.stage;throw err}
}
