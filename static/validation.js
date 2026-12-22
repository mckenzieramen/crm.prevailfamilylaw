import {SCHEMA,DEFAULTS,CFG} from "./schema.js?v=5.6.89";
const emailValid=v=>typeof v==="string"&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export class ApiError extends Error { constructor(message,status=400){super(message);this.status=status} }
export const fail=(message,status=400)=>{throw new ApiError(message,status)};
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
const validTime=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const timeMinutes=v=>Number(v.slice(0,2))*60+Number(v.slice(3,5));
export function clean(kind,p){
 if(!p||typeof p!=="object"||Array.isArray(p))fail("Expected a record object.");
 const out={};
 // Store a compact, re-encoded JPEG array in the private note document.
 // Never accept remote URLs, SVG, markup, or unbounded binary data.
 if(kind==="conversations"&&Object.hasOwn(p,"attachments")){
  const images=p.attachments;
  if(!Array.isArray(images)||images.length>3||images.some(v=>typeof v!=="string"||v.length>90000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v))||images.reduce((n,v)=>n+v.length,0)>200000)fail("Choose up to 3 compressed JPEG pictures (200 KB combined).");
  if(images.length&&(p.channel!=="Other"||p.subject!=="Annotation / Note"||p.status!=="Logged"))fail("Pictures can only be attached to internal notes.");
  if(images.length)out.attachments=[...images];
  if(images.length&&!String(p.message||"").trim())p={...p,message:"Image attachment"};
 }
 for(const [key,rule] of Object.entries(SCHEMA[kind])){
  let v=Object.hasOwn(p,key)?p[key]:DEFAULTS[kind]?.[key]??"";
  if(Array.isArray(rule)){if(!rule.includes(v))fail("Invalid "+key.replaceAll("_"," "));out[key]=v;continue}
  if(["number","number_required","positive"].includes(rule)){
   if((v===""||v===null)&&rule==="number_required")fail(key+" is required.");
   if(typeof v!=="number"&&typeof v!=="string")fail("Invalid "+key);
   v=Number(v);if(!Number.isFinite(v)||v<0||v>10000000||(rule==="positive"&&v<=0))fail("Invalid "+key);out[key]=v;continue
  }
  if(typeof v!=="string")fail("Invalid "+key);
  v=v.trim();if(key==="tags"){const tags=[...new Map(v.split(",").map(x=>x.trim()).filter(Boolean).map(x=>[x.toLowerCase(),x])).values()];if(tags.length>20||tags.some(x=>x.length>40))fail("Use up to 20 tags, with at most 40 characters each.");v=tags.join(", ");}if(v.length>15000)fail(key+" is too long.");
  if(["required","date_required"].includes(rule)&&!v)fail(key.replaceAll("_"," ")+" is required.");
  if(rule.startsWith("date")&&v&&!validDate(v))fail("Invalid date.");
  if(rule==="email"&&v&&!emailValid(v))fail("Invalid email address.");
  out[key]=v;
 }
 return out;
}
export function validateRecord(kind,p,cfg){
 if(kind==="conversations"&&p.status==="Sent")fail("Sent email status cannot be entered manually. Log historical messages as Logged.");
 if(kind==="appointments"){
  if(!validTime(p.time))fail("Invalid appointment start time.");
  if(!Number.isInteger(p.duration)||p.duration<1||p.duration>480)fail("Consultation duration must be 1–480 whole minutes.");
  if(["Scheduled","Confirmed"].includes(p.status)){
   const day=new Date(p.date+"T00:00:00Z").getUTCDay();
   if(day===0||day===6)fail("Consultations are scheduled Monday to Friday.");
   const start=timeMinutes(p.time);if(start<timeMinutes(cfg.office_start)||start+p.duration>timeMinutes(cfg.office_end))fail("Appointment must be within office hours.");
  }
 }
 if(kind==="calls"&&p.time&&!validTime(p.time))fail("Invalid call time.");
}
export function cleanSettings(input,prior){
 if(!input||typeof input!=="object"||Array.isArray(input))fail("Invalid settings.");
 const next={...prior};
 for(const [k,v] of Object.entries(input)){
  if(!Object.hasOwn(CFG,k)||k==="timezone")continue;
  if(["consultation_fee","consultation_duration"].includes(k)){
   let n=Number(v);if(!Number.isFinite(n)||n<0||n>100000||k==="consultation_duration"&&(!Number.isInteger(n)||n<1||n>480))fail("Invalid consultation settings.");
   next[k]=n;continue;
  }
  if(typeof v!=="string"||v.length>2000)fail("Invalid "+k);
  if(k.endsWith("_url")&&v){try{let u=new URL(v);if(u.protocol!=="https:"||u.username||u.password)throw Error()}catch{fail("Use a valid HTTPS link.")}}
  if(["office_start","office_end"].includes(k)&&!validTime(v))fail("Invalid office hours.");
  if(k==="business_email"&&v&&!emailValid(v))fail("Invalid business email.");
  next[k]=v.trim()
 }
 if(next.office_start>=next.office_end)fail("Opening time must be before closing time.");
 return next
}
