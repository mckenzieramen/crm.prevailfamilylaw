// Shared, deterministic private workflow helpers. Dates use the firm's timezone.
const key=v=>String(v||"").trim().toLowerCase();
export function sydneyParts(value=new Date()){
 const date=new Date(value);
 if(!Number.isFinite(+date))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date).map(x=>[x.type,x.value]));
 return {day:p.year+"-"+p.month+"-"+p.day,time:p.hour+":"+p.minute};
}
export function dailyReportDay(now=new Date()){
 const clock=sydneyParts(now);if(!clock)return "";
 const date=new Date(clock.day+"T12:00:00Z");
 if(clock.time<"17:30")date.setUTCDate(date.getUTCDate()-1);
 while([0,6].includes(date.getUTCDay()))date.setUTCDate(date.getUTCDate()-1);
 return date.toISOString().slice(0,10);
}
export function dailyActivityText(snapshot,user,day,now=new Date()){
 const mine=r=>r.author_uid===user.id,assigned=r=>r.assigned_uid?r.assigned_uid===user.id:!!r.assigned&&[key(user.email),key(user.name)].includes(key(r.assigned));
 const sydneyDay=v=>sydneyParts(v)?.day;
 const calls=(snapshot.calls||[]).filter(r=>mine(r)&&r.date===day);
 const leads=new Set((snapshot.leads||[]).map(r=>key(r.name)));
 const attempted=new Set(calls.filter(r=>r.direction==="Outbound"&&leads.has(key(r.contact))).map(r=>key(r.contact)));
 const answered=new Set(calls.filter(r=>r.status==="Answered"&&leads.has(key(r.contact))).map(r=>key(r.contact)));
 const latest=new Map();
 for(const r of (snapshot.calls||[]).filter(mine).filter(r=>r.date&&r.date<=day).sort((a,b)=>(b.date+" "+(b.time||"")+" "+(b.created||"")).localeCompare(a.date+" "+(a.time||"")+" "+(a.created||"")))){
  if(!latest.has(key(r.contact))&&r.contact)latest.set(key(r.contact),r);
 }
 const callbacks=[...latest.values()].filter(r=>r.followup_status==="Need follow-up");
 const notes=(snapshot.conversations||[]).filter(r=>mine(r)&&r.date===day&&r.channel==="Other"&&r.subject==="Annotation / Note"&&r.author_name!=="AI Prevail Family Law");
 const tasks=(snapshot.tasks||[]).filter(assigned);
 const booked=(snapshot.appointments||[]).filter(r=>sydneyDay(r.created)===day&&["Scheduled","Confirmed","Completed"].includes(r.status)).length;
 const clock=sydneyParts(now);
 return [
  "Daily Activity Report — Cliff Jandee",
  "Reporting date: "+day+" (Sydney)",
  "Calls logged: "+calls.length,
  "Outbound: "+calls.filter(r=>r.direction==="Outbound").length+" · Inbound: "+calls.filter(r=>r.direction==="Inbound").length,
  "Answered: "+calls.filter(r=>r.status==="Answered").length+" · No answer / missed: "+calls.filter(r=>["No answer","Missed"].includes(r.status)).length+" · Voicemail: "+calls.filter(r=>["Voicemail","Left voicemail","Voicemail full"].includes(r.status)).length,
  "Unique leads attempted: "+attempted.size+" · Reached: "+answered.size,
  "Annotations saved: "+notes.length,
  "Pending callbacks (latest logged call per contact): "+callbacks.length,
  "Open assigned tasks (current): "+tasks.filter(r=>r.status!=="Completed").length,
  "New consultations booked (firm-wide): "+booked,
  "Generated: "+clock.day+" "+clock.time+" Sydney time."
 ].join("\n");
}
export function leadUpdateRef(message){
 if(!message||!/^lead-update-[A-Za-z0-9_-]+$/.test(String(message.id||"")))return null;
 const name=String(message.text||"").split("\n").find(line=>line.startsWith("Lead: "))?.slice(6).trim();
 return name?{id:message.id,name:name.slice(0,200)}:null;
}
export function parseLeadReply(message){
 if(!message||!String(message.id||"").startsWith("lead-reply-"))return null;
 const m=String(message.text||"").match(/^Lead reply to (lead-update-[A-Za-z0-9_-]+)\nLead: ([^\n]+)\n([\s\S]+)$/);
 return m?{id:m[1],name:m[2],text:m[3]}:null;
}
