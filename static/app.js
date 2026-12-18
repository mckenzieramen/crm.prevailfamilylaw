"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#app"), overlay=$("#overlay");
const esc=v=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const icons={
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/>',
 pipeline:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M6 7v5M12 7v8M18 7v3"/>',
 inbox:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 5l9 8 9-8"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.9 19.9 0 0 1 3.1 5.2 2 2 0 0 1 2.9 3h3a2 2 0 0 1 2 1.7L8.7 8a2 2 0 0 1-.6 2.1l-1.3 1.2a16 16 0 0 0 5.9 5.9l1.3-1.3a2 2 0 0 1 2.1-.6l3.3.8a2 2 0 0 1 1.6 1.8z"/>',
 clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
 tasks:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m7 12 3 3 7-7"/>',
 money:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
 briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18M10 13v2h4v-2"/>',
 report:'<path d="M3 3v18h18M7 15v-4M12 15V5M17 15V8"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.5 2.3-2 .9-2-.9-2.1 2.1.9 2-.9 2L1 12l2.5.6.9 2-.9 2 2.1 2.1 2-.9 2 .9L10 21h3l.5-2.3 2-.9 2 .9 2.1-2.1-.9-2 .9-2L22 12l-2.5-.6-.9-2 .9-2-2.1-2.1-2 .9-2-.9L13 3z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>', down:'<path d="m6 9 6 6 6-6"/>', bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',logout:'<path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>', download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 check:'<path d="m4 12 5 5 11-11"/>',eye:'<path d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',external:'<path d="M13 4h7v7M20 4l-9 9M10 4H4v16h16v-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',filter:'<path d="M3 6h18M6 12h12M9 18h6"/>', shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>', edit:'<path d="m13 6 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};
const ic=n=>'<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+(icons[n]||icons.info)+'</svg></span>';
const ASSET_ROOT=document.currentScript?.src?new URL(".",document.currentScript.src).href:"";
const BRAND='<div class="brand"><div class="logo-panel"><img class="brand-logo" src="'+esc(ASSET_ROOT+"assets/prevail-logo.webp")+'" alt="Prevail Family Law"></div></div>';
const STAGES=["New enquiry","Contacted","Intake sent","Intake completed","Consultation booked","Retained","Closed"];
const SERVICES=["Divorce & separation","Parenting & children","Property settlement","Spousal maintenance","Family violence","Litigation","Family law advice","Other"];
const SOURCES=["Google Ads","Website","Facebook","Instagram","TikTok","Referral","Organic search","Phone","Other"];
const PRIORITIES=["Normal","High","Urgent"];
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const fmtDate=v=>v?new Date(v+"T12:00:00").toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"}):"—";
const fmtTime=v=>v?new Date("2000-01-01T"+v).toLocaleTimeString("en-AU",{hour:"numeric",minute:"2-digit"}):"—";
const money=v=>new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD"}).format(Number(v)||0);
const initials=v=>String(v||"?").split(/\s+/).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join("");
const cap=v=>v.replaceAll("_"," ").replace(/^./,a=>a.toUpperCase());
const F=(key,label,type="text",required=false,options=[],extra={})=>({key,label,type,required,options,...extra});
const definitions={
 leads:{title:"Lead Pipeline",singular:"Lead",icon:"pipeline",description:"Track enquiries from first contact to consultation and retention.",columns:["name","service","source","status","priority","next_followup"],fields:[F("name","Full name","text",true),F("email","Email address","email"),F("phone","Phone number","tel"),F("source","Lead source","select",true,SOURCES),F("service","Area of law","select",true,SERVICES),F("status","Pipeline stage","select",true,STAGES),F("priority","Priority","select",true,PRIORITIES),F("assigned","Assigned to","staff"),F("next_followup","Next follow-up","date"),F("notes","Enquiry and follow-up notes","textarea")]},
 contacts:{title:"Contacts",singular:"Contact",icon:"users",description:"Manage prospective clients, retained clients and referral contacts.",columns:["name","email","phone","type","service"],fields:[F("name","Full name","text",true),F("email","Email address","email"),F("phone","Phone number","tel"),F("type","Contact type","select",true,["Prospective client","Client","Referral partner","Other"]),F("service","Area of law","select",false,SERVICES),F("notes","Private contact notes","textarea")]},
 conversations:{title:"Conversations",singular:"Conversation",icon:"inbox",description:"Record emails, messages and communication history in one place.",columns:["contact","channel","subject","direction","status","date"],fields:[F("contact","Contact","contact",true),F("channel","Channel","select",true,["Email","SMS","WhatsApp","Other"]),F("direction","Direction","select",true,["Outbound","Inbound"]),F("recipient","Recipient email (for SMTP)","email"),F("subject","Subject"),F("message","Message or communication notes","textarea",true),F("date","Date","date"),F("status","Status","select",true,["Logged","Draft","Received"])]},
 calls:{title:"Phone System",singular:"Call log",icon:"phone",description:"Capture call outcomes, notes and scheduled callbacks.",columns:["contact","phone","direction","status","date","duration","next_followup"],fields:[F("contact","Contact","contact",true),F("phone","Phone number","tel"),F("direction","Direction","select",true,["Outbound","Inbound"]),F("status","Call outcome","select",true,["Answered","No answer","Voicemail","Missed","Failed"]),F("date","Date","date"),F("time","Time","time"),F("duration","Duration (minutes)","number"),F("next_followup","Callback date","date"),F("notes","Call notes","textarea")]},
 intakes:{title:"Intake Forms",singular:"Intake record",icon:"clipboard",description:"Track intake invitations, completions and reviews.",columns:["contact","service","status","sent_date","completed_date"],fields:[F("contact","Contact","contact",true),F("service","Area of law","select",true,SERVICES),F("status","Intake status","select",true,["Not sent","Sent","Completed","Needs review"]),F("sent_date","Date sent","date"),F("completed_date","Date completed","date"),F("notes","Internal notes","textarea")]},
 appointments:{title:"Calendar",singular:"Consultation",icon:"calendar",description:"Schedule consultations and review the firm's appointment calendar.",columns:["contact","service","date","time","duration","status","fee"],fields:[F("contact","Contact","contact",true),F("service","Area of law","select",true,SERVICES),F("date","Appointment date","date",true),F("time","Start time (Sydney)","time",true),F("duration","Duration (minutes)","number",true),F("status","Booking status","select",true,["Scheduled","Confirmed","Completed","Cancelled","No show"]),F("fee","Consultation fee (AUD)","number"),F("location","Location / meeting link"),F("notes","Booking notes","textarea")]},
 tasks:{title:"Tasks & Follow-ups",singular:"Task",icon:"tasks",description:"Prioritise callbacks, deadlines and daily work.",columns:["title","contact","date","priority","assigned","status"],fields:[F("title","Task title","text",true),F("contact","Related contact","contact"),F("date","Due date","date",true),F("priority","Priority","select",true,PRIORITIES),F("status","Status","select",true,["To do","In progress","Completed"]),F("assigned","Assigned to","staff"),F("notes","Task notes","textarea")]},
 payments:{title:"Payments",singular:"Payment record",icon:"money",description:"Track consultation fees and payment records in Australian dollars.",columns:["contact","description","amount","date","status","method"],fields:[F("contact","Contact","contact",true),F("description","Description","text",true),F("amount","Amount (AUD)","number",true),F("date","Payment date","date",true),F("status","Payment status","select",true,["Pending","Paid","Refunded","Waived"]),F("method","Payment method","select",true,["Bank transfer","Card","Cash","Other"]),F("reference","Payment reference"),F("notes","Notes","textarea")]},
 matters:{title:"Matters",singular:"Matter",icon:"briefcase",description:"Manage retained clients and internal matter progress.",columns:["title","contact","reference","service","assigned","status"],fields:[F("title","Matter title","text",true),F("contact","Client","contact",true),F("reference","Matter reference"),F("service","Area of law","select",true,SERVICES),F("status","Matter status","select",true,["Open","On hold","Closed"]),F("assigned","Assigned solicitor","staff"),F("date","Opened date","date"),F("notes","Matter notes","textarea")]}
};
const groups=[["WORKSPACE",["dashboard","leads","contacts","conversations","calls"]],["CLIENT MANAGEMENT",["intakes","appointments","tasks","payments","matters"]],["INSIGHTS & ADMIN",["marketing","reports","settings"]]];
const other={dashboard:{title:"Overview",icon:"dashboard"},marketing:{title:"Marketing",icon:"report"},reports:{title:"Reports",icon:"report"},settings:{title:"Settings",icon:"settings"}};
let state=null,page="dashboard",filters={},pages={},leadView="board",calendarView="calendar",month=new Date(),settingsTab="firm",busy=false,dragId=null,toastTimer=null;
const d=kind=>state[kind]||[];
const doneTask=t=>t.status==="Completed";
const statusColor=v=>["Retained","Paid","Completed","Confirmed","Answered","Open","Received","Sent","Intake completed","Client"].includes(v)?"green":["Urgent","Missed","Failed","Cancelled","Refunded","Closed"].includes(v)?"red":["New enquiry","High","Pending","Voicemail","Intake sent","Needs review","To do","Not sent"].includes(v)?"gold":["Contacted","Scheduled","In progress","Intake sent","Prospective client"].includes(v)?"blue":["Consultation booked","On hold"].includes(v)?"purple":"gray";
const pill=v=>'<span class="pill '+statusColor(v)+'">'+esc(v||"—")+'</span>';
const button=(label,action,icon="",style="",extra="")=>'<button class="btn '+style+'" data-action="'+action+'" '+extra+'>'+ (icon?ic(icon):"")+esc(label)+'</button>';
const link=(label,action,extra="")=>'<button class="link-btn" data-action="'+action+'" '+extra+'>'+esc(label)+ic("chevron")+'</button>';
const empty=(label="No records yet",sub="Add a record to get started.")=>'<div class="empty">'+ic("clipboard")+'<strong>'+esc(label)+'</strong>'+esc(sub)+'</div>';
const avatar=v=>'<span class="avatar">'+esc(initials(v))+'</span>';
let firebaseModule;
async function api(url,method="GET",data=null){
 try{
  if(!firebaseModule)firebaseModule=import(ASSET_ROOT+"firebase-store.js");
  const mod=await firebaseModule;return await mod.request(url,method,data)
 }catch(e){if(e.status===401&&state){state=null;renderLogin()}throw e}
}
async function refresh(){state=await api("state");}
let ownerLoading=false;
async function fetchOwnerData(){
 if(ownerLoading||state?.user?.role!=="Owner")return;
 ownerLoading=true;
 try{const data=await api("owner-state");if(state)Object.assign(state,data);}
 catch(e){toast(e.message,true)}
 finally{ownerLoading=false;if(state&&page==="settings"&&["team","audit"].includes(settingsTab))renderView()}
}
function toast(message,error=false){clearTimeout(toastTimer);$("#toast").innerHTML='<div class="toast '+(error?"error":"")+'">'+ic(error?"info":"check")+esc(message)+'</div>';toastTimer=setTimeout(()=>$("#toast").innerHTML="",3500)}
function errorMessage(message){const el=$(".alert",overlay);if(el){el.textContent=message;el.classList.add("show")}else toast(message,true)}
function setBusy(value){busy=value;$$("button[type=submit]",overlay).forEach(el=>el.disabled=value)}
function closeOverlay(){overlay.innerHTML="";busy=false;document.body.style.overflow=""}
function openOverlay(title,sub,body,footer="",form=false,modal=false){
 overlay.innerHTML='<div class="overlay" data-backdrop="true"><'+(modal?'div class="modal"':'aside class="drawer"')+' role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><header class="drawer-header"><div><h2>'+esc(title)+'</h2><p>'+esc(sub)+'</p></div><button class="icon-btn" data-action="close" title="Close">'+ic("close")+'</button></header>'+(form?'<form id="dialog-form">':"")+'<div class="drawer-body"><div class="alert" role="alert"></div>'+body+'</div>'+(footer?'<footer class="drawer-footer">'+footer+'</footer>':"")+(form?'</form>':"")+'</'+(modal?'div':'aside')+'></div>';
 document.body.style.overflow="hidden";setTimeout(()=>{const input=$("input:not([type=hidden]),textarea,select",overlay);if(input)input.focus()},50);
}
const cancel=()=>button("Cancel","close","","");
const submit=(label="Save record")=>'<button class="btn primary" type="submit">'+ic("check")+esc(label)+'</button>';
function field(f,v){
 let id="f-"+f.key,base='id="'+esc(id)+'" name="'+esc(f.key)+'" '+(f.required?"required ":"");
 let html="";
 if(f.type==="select"||f.type==="staff"){
  let options=f.type==="staff"?[...new Set([state.user.name,...(state.users||[]).filter(u=>u.active).map(u=>u.name),...d("leads").map(x=>x.assigned).filter(Boolean)])]:f.options;
  if(v&&!options.includes(v))options=[v,...options];
  html='<select '+base+'><option value="">Select '+esc(f.label.toLowerCase())+'</option>'+options.map(o=>'<option '+(o===v?"selected":"")+' value="'+esc(o)+'">'+esc(o)+'</option>').join("")+'</select>';
 }else if(f.type==="textarea"){html='<textarea '+base+' placeholder="'+esc(f.label)+'">'+esc(v)+'</textarea>'}
 else if(f.type==="contact"){html='<input '+base+' list="contact-list" value="'+esc(v)+'" placeholder="Select or enter a contact"><datalist id="contact-list">'+[...new Set([...d("contacts"),...d("leads")].map(r=>r.name))].sort().map(n=>'<option value="'+esc(n)+'"></option>').join("")+'</datalist>'}
 else {html='<input '+base+' type="'+esc(f.type)+'" value="'+esc(v)+'" '+(f.type==="number"?'min="0" step="any" ':"")+'placeholder="'+esc(f.label)+'">'}
 return '<div class="field '+(f.type==="textarea"?"full":"")+'"><label for="'+esc(id)+'">'+esc(f.label)+(f.required?' <span>*</span>':"")+'</label>'+html+'</div>';
}
function defaults(kind){const s=state.settings;return {
 leads:{status:"New enquiry",priority:"Normal",source:"Website",assigned:state.user.name},
 contacts:{type:"Prospective client"},
 conversations:{channel:"Email",direction:"Outbound",status:"Logged",date:today()},
 calls:{direction:"Outbound",status:"No answer",duration:0,date:today(),time:new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date())},
 intakes:{status:"Not sent"},appointments:{date:today(),time:s.office_start,duration:s.consultation_duration,fee:s.consultation_fee,status:"Scheduled",location:"Online"},
 tasks:{date:today(),status:"To do",priority:"Normal",assigned:state.user.name},
 payments:{amount:s.consultation_fee,description:"Initial consultation",date:today(),status:"Pending",method:"Bank transfer"},
 matters:{status:"Open",date:today(),assigned:state.user.name}
 }[kind]||{}}
function formObject(form){return Object.fromEntries(new FormData(form).entries())}
function record(kind,id){return d(kind).find(r=>String(r.id)===String(id))}
function editor(kind,id=null,pre={}){
 const def=definitions[kind],existing=id?record(kind,id):null, rec={...defaults(kind),...existing,...pre};
 if(existing?.status==="Sent"&&kind==="conversations"){detail(kind,id);return}
 let body='<div class="form-grid">'+def.fields.map(f=>field(f,rec[f.key]??"")).join("")+'</div>';
 if(kind==="conversations")body+='<div class="section-note">Saving logs a communication in the CRM. It does not deliver an email, SMS or WhatsApp message. '+(state.smtp&&!state.demo?"Use Send email to deliver through the configured SMTP service.":"Direct email delivery is not configured for this workspace.")+'</div>';
 if(kind==="appointments")body+='<div class="section-note">Consultations use Sydney time. The system checks for overlapping bookings within office hours.</div>';
 const send=kind==="conversations"&&!existing&&state.smtp&&!state.demo?'<button type="button" class="btn dark" data-action="send-email">'+ic("inbox")+'Send email</button>':"";
 openOverlay((existing?"Edit ":"New ")+def.singular.toLowerCase(),existing?"Update this record.":"Complete the details below.",body,cancel()+send+submit(),true);
 $("#dialog-form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;setBusy(true);try{await api("records/"+kind+(id?"/"+id:""),id?"PUT":"POST",formObject(e.target));await refresh();closeOverlay();render();toast(existing?"Record updated":"Record created")}catch(e){errorMessage(e.message);setBusy(false)}});
}
function detail(kind,id){
 const r=record(kind,id);if(!r)return;const def=definitions[kind];const name=r.name||r.contact||r.title||def.singular;let body='<div class="quick-profile">'+(r.status?pill(r.status):"")+(r.priority?pill(r.priority):"")+'</div><div class="form-grid">'+def.fields.map(f=>'<div class="field '+(f.type==="textarea"?"full":"")+'"><label>'+esc(f.label)+'</label><div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;min-height:23px">'+esc(displayPlain(f.key,r[f.key]))+'</div></div>').join("")+'</div>';
 if(["leads","contacts"].includes(kind)){
  const fn=r.name;
  body+='<div class="profile-actions"><h3>Quick actions</h3><div class="btn-group">'+button("Log call","related","phone","",'data-kind="calls" data-name="'+esc(fn)+'" data-phone="'+esc(r.phone||"")+'"')+button("Log message","related","inbox","",'data-kind="conversations" data-name="'+esc(fn)+'" data-email="'+esc(r.email||"")+'"')+button("Book consultation","related","calendar","",'data-kind="appointments" data-name="'+esc(fn)+'" data-service="'+esc(r.service||"")+'"')+button("Add follow-up","related","tasks","",'data-kind="tasks" data-name="'+esc(fn)+'"')+button("Track intake","related","clipboard","",'data-kind="intakes" data-name="'+esc(fn)+'" data-service="'+esc(r.service||"")+'"')+(kind==="leads"?button("Create contact","related","users","",'data-kind="contacts" data-name="'+esc(fn)+'" data-phone="'+esc(r.phone||"")+'" data-email="'+esc(r.email||"")+'" data-service="'+esc(r.service||"")+'"'):"")+'</div></div>';
  const related=[...d("calls").filter(x=>x.contact===fn).map(x=>({kind:"calls",r:x,label:x.status+" call",date:x.date})),...d("conversations").filter(x=>x.contact===fn).map(x=>({kind:"conversations",r:x,label:x.subject||x.channel,date:x.date})),...d("appointments").filter(x=>x.contact===fn).map(x=>({kind:"appointments",r:x,label:"Consultation · "+x.status,date:x.date})),...d("tasks").filter(x=>x.contact===fn).map(x=>({kind:"tasks",r:x,label:x.title,date:x.date}))].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  body+='<div class="profile-actions"><h3>Communication & activity history</h3>'+ (related.length?related.map(x=>'<button class="record-row" data-action="detail" data-kind="'+x.kind+'" data-id="'+esc(x.r.id)+'">'+ic(definitions[x.kind].icon)+'<div class="record-main"><strong>'+esc(x.label)+'</strong><small>'+esc(fmtDate(x.date))+'</small></div>'+ic("chevron")+'</button>').join(""):empty("No linked activity","Calls and other linked records will appear here."))+'</div>';
 }
 if(kind==="intakes"&&state.settings.intake_url)body+='<div class="profile-actions"><a class="btn" href="'+esc(state.settings.intake_url)+'" target="_blank" rel="noopener noreferrer">'+ic("external")+'Open intake form</a></div>';
 const locked=kind==="conversations"&&r.status==="Sent";
 openOverlay(name,def.singular+" · #"+r.id,body,(state.user.role==="Owner"?button("Delete","delete","trash","danger",'data-kind="'+kind+'" data-id="'+esc(id)+'"'):"")+button("Close","close")+(locked?"":button("Edit record","edit","edit","primary",'data-kind="'+kind+'" data-id="'+esc(id)+'"')));
}
function displayPlain(k,v){if(v===undefined||v===null||v==="")return "—";if(k==="amount"||k==="fee")return money(v);if(k==="duration")return v+" min";if(k==="time")return fmtTime(v);if(k==="date"||k.endsWith("_date")||k==="next_followup")return fmtDate(v);return String(v)}
function cell(kind,k,r){let v=r[k];if(["status","priority","type"].includes(k))return pill(v);if(["name","contact","title"].includes(k)){let task=kind==="tasks"&&k==="title";return '<div class="name-cell">'+(task?'<button class="task-check '+(doneTask(r)?"done":"")+'" data-action="toggle-task" data-id="'+esc(r.id)+'" title="Toggle completion">'+(doneTask(r)?ic("check"):"")+'</button>':avatar(v))+esc(v||"—")+'</div>'} if(k==="email"||k==="phone")return esc(v||"—");return esc(displayPlain(k,v))}
const labels={name:"Name",title:"Title",contact:"Contact",service:"Area of law",next_followup:"Next follow-up",date:"Date",sent_date:"Sent date",completed_date:"Completed date",fee:"Fee (AUD)",duration:"Duration",reference:"Reference"};
function currentFilter(kind){return filters[kind]??{query:"",status:""}}
function filtered(kind){let f=currentFilter(kind),q=f.query.toLowerCase().trim();return d(kind).filter(r=>(!f.status||r.status===f.status||r.type===f.status)&&(!q||Object.entries(r).some(([k,v])=>k!=="id"&&String(v).toLowerCase().includes(q))))}
function toolbar(kind,more=""){
 const f=currentFilter(kind),def=definitions[kind],options=def.fields.find(x=>x.key==="status"||x.key==="type")?.options||[];
 return '<div class="toolbar"><div class="toolbar-left"><label class="filterbox">'+ic("search")+'<input aria-label="Search '+esc(def.title)+'" data-filter="'+kind+'" value="'+esc(f.query)+'" placeholder="Search records..."></label>'+(options.length?'<label class="filterbox">'+ic("filter")+'<select aria-label="Filter status" data-filter-status="'+kind+'"><option value="">All statuses</option>'+options.map(s=>'<option '+(f.status===s?"selected":"")+'>'+esc(s)+'</option>').join("")+'</select></label>':"")+'</div><div class="toolbar-right">'+more+button("Export CSV","export","download","small",'data-kind="'+kind+'"')+'</div></div>'
}
function table(kind){
 let rows=filtered(kind),count=rows.length,pg=Math.max(0,Math.min(pages[kind]||0,Math.ceil(count/10)-1));pages[kind]=pg;const def=definitions[kind];
 return '<div class="table-wrap">'+(count?'<table><thead><tr>'+def.columns.map(k=>'<th>'+esc(labels[k]||cap(k))+'</th>').join("")+'<th class="text-right">Actions</th></tr></thead><tbody>'+rows.slice(pg*10,pg*10+10).map(r=>'<tr>'+def.columns.map(k=>'<td>'+cell(kind,k,r)+'</td>').join("")+'<td class="text-right"><button class="icon-btn" title="View record" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'">'+ic("more")+'</button></td></tr>').join("")+'</tbody></table>':empty("No matching records","Add a record or change your filters."))+'</div><div class="table-footer"><span>'+ (count?((pg*10+1)+"–"+Math.min(count,pg*10+10)+" of "+count+" records"):"0 records")+'</span><div class="pager"><button data-action="pager" data-kind="'+kind+'" data-step="-1" '+(pg===0?"disabled":"")+'>Previous</button><span>Page '+(pg+1)+'</span><button data-action="pager" data-kind="'+kind+'" data-step="1" '+((pg+1)*10>=count?"disabled":"")+'>Next</button></div></div>';
}
function pageHeader(title,desc,actions="",eyebrow=""){return '<div class="page-head"><div>'+(eyebrow?'<div class="eyebrow">'+esc(eyebrow)+'</div>':"")+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="btn-group">'+actions+'</div></div>'}
function card(title,subtitle,body,action=""){return '<section class="card"><div class="card-header"><div><h2>'+esc(title)+'</h2>'+(subtitle?'<p>'+esc(subtitle)+'</p>':"")+'</div>'+action+'</div><div class="card-body">'+body+'</div></section>'}
function metric(title,val,sub,icon,green=false){return '<div class="card metric"><div class="metric-top"><span>'+esc(title)+'</span><span class="metric-icon '+(green?"green":"")+'">'+ic(icon)+'</span></div><div class="metric-value">'+esc(val)+'</div><div class="metric-foot">'+esc(sub)+'</div></div>'}
const metricGrid=items=>'<div class="metric-grid">'+items.join("")+'</div>';
function bars(rows,color="#a89063"){let max=Math.max(1,...rows.map(r=>r[1]));return '<div class="funnel">'+rows.map(([label,n],i)=>'<div class="funnel-row"><span>'+esc(label)+'</span><div class="track"><i style="width:'+n/max*100+'%;background:'+color+'"></i></div><b>'+esc(n)+'</b></div>').join("")+'</div>'}
function rowList(kind,rows,primary,secondary,badgeKey){return rows.length?'<div class="record-list">'+rows.map(r=>'<button class="record-row" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'">'+avatar(r.name||r.contact||r.title)+'<div class="record-main"><strong>'+esc(primary(r))+'</strong><small>'+esc(secondary(r))+'</small></div>'+(badgeKey?pill(r[badgeKey]):ic("chevron"))+'</button>').join("")+'</div>':empty("Nothing scheduled","New records will appear here.")}
function sourceChart(){
 const colors=["#a48754","#567261","#c6b48e","#8192a0","#c9a8a0","#b3b7a2","#7b6991","#97a3a0","#d1d2c7"];
 const entries=SOURCES.map((s,i)=>[s,d("leads").filter(r=>r.source===s).length,colors[i]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),total=d("leads").length;let pct=0;let gradient=entries.map(([s,n,c])=>{let start=pct;pct+=n/total*100;return c+" "+start+"% "+pct+"%"}).join(",");
 return '<div class="donut-wrap"><div class="donut" style="background:'+(gradient?"conic-gradient("+gradient+")":"#eeeee8")+'"><div class="donut-inner"><b>'+total+'</b><small>Total leads</small></div></div><div class="source-list">'+(entries.length?entries.map(([s,n,c])=>'<div class="source-row"><span class="source-dot" style="background:'+c+'"></span><span>'+esc(s)+'</span><strong>'+n+'</strong></div>').join(""):'<span class="muted">No source data yet</span>')+'</div></div>'
}
function dashboard(){
 const upcoming=d("appointments").filter(a=>a.date>=today()&&["Scheduled","Confirmed"].includes(a.status)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const tasks=d("tasks").filter(t=>!doneTask(t)).sort((a,b)=>a.date.localeCompare(b.date));const active=d("leads").filter(l=>!["Retained","Closed"].includes(l.status));const first=state.user.name.split(" ")[0];
 return pageHeader("Good "+(Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",hourCycle:"h23"}).format(new Date()))<12?"morning":Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",hourCycle:"h23"}).format(new Date()))<18?"afternoon":"evening")+", "+first+".","Here’s what’s happening across your client workspace.",button("New lead","new","plus","primary",'data-kind="leads"')+button("Schedule","new","calendar","",'data-kind="appointments"'),new Intl.DateTimeFormat("en-AU",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Australia/Sydney"}).format(new Date()))+
 metricGrid([metric("Active enquiries",active.length,d("leads").filter(l=>l.status==="New enquiry").length+" new enquiries","users"),metric("Upcoming consultations",upcoming.length,"Scheduled & confirmed","calendar",true),metric("Open follow-ups",tasks.length,tasks.filter(t=>t.date<=today()).length+" due today or overdue","tasks"),metric("Consultation payments",money(d("payments").filter(p=>p.status==="Paid").reduce((s,p)=>s+Number(p.amount),0)),"Total recorded payments","money",true)])+
 '<div class="dash-grid">'+card("Lead pipeline","Current status of all enquiries",bars(STAGES.map(s=>[s,d("leads").filter(l=>l.status===s).length])),link("View pipeline","nav",'data-page="leads"'))+card("Lead sources","Where your enquiries originate",sourceChart(),link("Marketing","nav",'data-page="marketing"'))+'</div>'+
 '<div class="dash-grid equal">'+card("Recent enquiries","Newest leads in your workspace",rowList("leads",d("leads").slice(0,5),r=>r.name,r=>r.service+" · "+r.source,"status"),link("View all","nav",'data-page="leads"'))+card("Upcoming consultations","Next scheduled appointments",rowList("appointments",upcoming.slice(0,5),r=>r.contact,r=>fmtDate(r.date)+" · "+fmtTime(r.time),"status"),link("Calendar","nav",'data-page="appointments"'))+'</div>'+
 '<div class="dash-grid equal">'+card("Follow-up tasks","Outstanding actions and callbacks",rowList("tasks",tasks.slice(0,5),r=>r.title,r=>r.contact+" · "+fmtDate(r.date),"priority"),link("All tasks","nav",'data-page="tasks"'))+card("Recent calls","Latest communications logged",rowList("calls",d("calls").slice(0,5),r=>r.contact,r=>r.direction+" · "+fmtDate(r.date),"status"),link("Phone system","nav",'data-page="calls"'))+'</div>'
}
function pipeline(){
 let rows=filtered("leads");return '<div class="pipeline" id="pipeline">'+STAGES.map(stage=>'<div class="stage" data-stage="'+esc(stage)+'"><div class="stage-head">'+pill(stage)+'<span class="count">'+rows.filter(r=>r.status===stage).length+'</span></div>'+rows.filter(r=>r.status===stage).map(r=>'<button class="lead-card" draggable="true" data-action="detail" data-kind="leads" data-id="'+esc(r.id)+'"><h3>'+esc(r.name)+'</h3><p>'+esc(r.service)+'</p><div class="quick-profile">'+pill(r.priority)+'<span class="status-tag">'+esc(r.source)+'</span></div><div class="lead-meta">'+esc(r.next_followup?"Follow-up "+fmtDate(r.next_followup):"No callback set")+'<span>'+esc(initials(r.assigned))+'</span></div></button>').join("")+'<button class="stage-add" data-action="new" data-kind="leads" data-status="'+esc(stage)+'">+ Add lead</button></div>').join("")+'</div>';
}
function leadPage(){let views='<div class="subtabs"><button data-action="lead-view" data-view="board" class="'+(leadView==="board"?"active":"")+'">Board</button><button data-action="lead-view" data-view="table" class="'+(leadView==="table"?"active":"")+'">List</button></div>';
return pageHeader("Lead Pipeline",definitions.leads.description,button("New lead","new","plus","primary",'data-kind="leads"'))+views+'<div class="card" style="margin-bottom:14px">'+toolbar("leads")+'</div><div id="results">'+(leadView==="board"?pipeline():'<div class="card table-card">'+table("leads")+'</div>')+'</div>'}
function calendar(){
 let y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,start=new Date(y,m,1-offset),grid="";
 for(let i=0;i<42;i++){let date=new Date(start);date.setDate(start.getDate()+i);let iso=date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");let events=d("appointments").filter(a=>a.date===iso).sort((a,b)=>a.time.localeCompare(b.time));grid+='<div class="day '+(date.getMonth()!==m?"other ":"")+(iso===today()?"today":"")+'" data-action="new" data-kind="appointments" data-date="'+iso+'" tabindex="0" role="button" aria-label="Add consultation on '+iso+'"><span class="day-number">'+date.getDate()+'</span>'+events.map(a=>'<button class="cal-event '+(a.status==="Cancelled"?"cancelled":"")+'" data-action="detail" data-kind="appointments" data-id="'+esc(a.id)+'" title="'+esc(a.contact+" · "+fmtTime(a.time))+'">'+esc(a.time+" "+a.contact)+'</button>').join("")+'</div>'}
 return '<div class="card"><div class="card-header"><div class="btn-group"><button class="icon-btn" data-action="cal-prev" title="Previous month">'+ic("left")+'</button><h2>'+month.toLocaleDateString("en-AU",{month:"long",year:"numeric"})+'</h2><button class="icon-btn" data-action="cal-next" title="Next month">'+ic("chevron")+'</button>'+button("Today","cal-today","","small")+'</div><span class="muted" style="font-size:11px">Australia/Sydney</span></div><div class="card-body"><div class="date-grid">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>'<div class="day-head">'+x+'</div>').join("")+grid+'</div></div></div>'
}
function appointmentsPage(){return pageHeader("Calendar",definitions.appointments.description,button("New consultation","new","plus","primary",'data-kind="appointments"'))+'<div class="subtabs"><button class="'+(calendarView==="calendar"?"active":"")+'" data-action="cal-view" data-view="calendar">Month</button><button class="'+(calendarView==="list"?"active":"")+'" data-action="cal-view" data-view="list">List</button></div>'+(calendarView==="calendar"?calendar():'<div class="card table-card">'+toolbar("appointments")+'<div id="results">'+table("appointments")+'</div></div>')}
function genericPage(kind){
 const def=definitions[kind];let extras="";
 if(kind==="calls")extras=button("Open dialer","dialer","phone","dark");
 if(kind==="intakes")extras=state.settings.intake_url?'<a class="btn" href="'+esc(state.settings.intake_url)+'" target="_blank" rel="noopener noreferrer">'+ic("external")+'Intake form</a>':button("Configure intake link","nav","settings","",'data-page="settings"');
 let metrics="";
 if(kind==="payments"){metrics=metricGrid([metric("Total received",money(d(kind).filter(p=>p.status==="Paid").reduce((s,p)=>s+Number(p.amount),0)),"Recorded paid transactions","money",true),metric("Pending fees",money(d(kind).filter(p=>p.status==="Pending").reduce((s,p)=>s+Number(p.amount),0)),"Outstanding consultation fees","clock"),metric("Paid records",d(kind).filter(p=>p.status==="Paid").length,"All recorded payment dates","check",true),metric("Consultation fee",money(state.settings.consultation_fee),state.settings.consultation_duration+" minute consultation","calendar")]);}
 if(kind==="calls")metrics=metricGrid([metric("Total calls",d(kind).length,"Manually logged calls","phone"),metric("Answered",d(kind).filter(x=>x.status==="Answered").length,"Successful connections","check",true),metric("Voicemail",d(kind).filter(x=>x.status==="Voicemail").length,"Voicemail messages","inbox"),metric("Callbacks due",d(kind).filter(x=>x.next_followup&&x.next_followup<=today()).length,"Today or overdue","clock")]);
 if(kind==="tasks")metrics=metricGrid([metric("Open tasks",d(kind).filter(t=>!doneTask(t)).length,"Awaiting action","tasks"),metric("Due today",d(kind).filter(t=>t.date===today()&&!doneTask(t)).length,"Due on Sydney date","calendar"),metric("Overdue",d(kind).filter(t=>t.date<today()&&!doneTask(t)).length,"Requires attention","clock"),metric("Completed",d(kind).filter(doneTask).length,"All completed tasks","check",true)]);
 return pageHeader(def.title,def.description,extras+button("New "+def.singular.toLowerCase(),"new","plus","primary",'data-kind="'+kind+'"'))+metrics+'<div class="card table-card">'+toolbar(kind)+'<div id="results">'+table(kind)+'</div></div>'
}
function marketing(){
 let leads=d("leads"),converted=leads.filter(l=>l.status==="Retained").length;
 return pageHeader("Marketing","Understand enquiry sources and track attributed lead outcomes.",button("Export leads","export","download","",'data-kind="leads"'))+metricGrid([metric("Total enquiries",leads.length,"All sources","users"),metric("Google Ads",leads.filter(l=>l.source==="Google Ads").length,"Attributed leads","report"),metric("Social media",leads.filter(l=>["Facebook","Instagram","TikTok"].includes(l.source)).length,"Attributed leads","inbox"),metric("Retained",converted,"Converted clients","check",true)])+'<div class="dash-grid">'+card("Enquiries by source","CRM attribution, not live ad-platform metrics",sourceChart())+card("Retained by source","Recorded retained clients",bars(SOURCES.map(s=>[s,leads.filter(l=>l.source===s&&l.status==="Retained").length]),"#668a6b"))+'</div>'+card("Lead source performance","Based on the source selected on each lead.",'<div class="table-wrap"><table><thead><tr><th>Source</th><th>Enquiries</th><th>Consultation booked</th><th>Retained</th><th>Retention rate</th></tr></thead><tbody>'+SOURCES.map(s=>{let l=leads.filter(r=>r.source===s),r=l.filter(x=>x.status==="Retained").length;return '<tr><td>'+esc(s)+'</td><td>'+l.length+'</td><td>'+l.filter(x=>x.status==="Consultation booked").length+'</td><td>'+r+'</td><td>'+(l.length?Math.round(r/l.length*100)+"%":"—")+'</td></tr>'}).join("")+'</tbody></table></div>')
}
function reports(){let leads=d("leads"),retained=leads.filter(l=>l.status==="Retained").length,calls=d("calls"),answered=calls.filter(c=>c.status==="Answered").length,ap=d("appointments");
 return pageHeader("Reports","Review activity and conversion across the CRM.")+metricGrid([metric("Retention rate",leads.length?Math.round(retained/leads.length*100)+"%":"0%",retained+" retained of "+leads.length+" enquiries","report",true),metric("Call answer rate",calls.length?Math.round(answered/calls.length*100)+"%":"0%",answered+" answered of "+calls.length+" calls","phone"),metric("Completed consultations",ap.filter(a=>a.status==="Completed").length,"Recorded completions","calendar",true),metric("Open matters",d("matters").filter(m=>m.status==="Open").length,"Current open matters","briefcase")])+'<div class="dash-grid equal">'+card("Lead status breakdown","All enquiry records",bars(STAGES.map(s=>[s,leads.filter(l=>l.status===s).length])))+card("Call outcomes","All manually recorded call logs",bars(["Answered","No answer","Voicemail","Missed","Failed"].map(s=>[s,calls.filter(c=>c.status===s).length]),"#718e76"))+'</div>'+card("Data exports","Export individual CRM datasets as CSV.",'<div class="form-grid">'+Object.keys(definitions).map(k=>'<div class="integration-row">'+ic(definitions[k].icon)+'<div class="record-main"><strong>'+esc(definitions[k].title)+'</strong><small>'+d(k).length+' records</small></div>'+button("CSV","export","download","small",'data-kind="'+k+'"')+'</div>').join("")+'</div>')
}
function settingsPage(){
 const s=state.settings,owner=state.user.role==="Owner";
 let tabs=[["firm","Firm & booking"],["integrations","Integrations"],["account","My account"],...(owner?[["team","Team access"],["audit","Audit log"]]:[])];
 if(!tabs.some(t=>t[0]===settingsTab))settingsTab="account";
 let header=pageHeader("Settings","Manage firm preferences, communication integrations and access.")+'<div class="subtabs">'+tabs.map(([k,v])=>'<button data-action="settings-tab" data-tab="'+k+'" class="'+(k===settingsTab?"active":"")+'">'+esc(v)+'</button>').join("")+'</div>';
 let body="";
 if(settingsTab==="firm"){
 let fields=[F("firm","Firm name","text",true),F("business_email","Business email","email"),F("business_phone","Business phone","tel"),F("consultation_fee","Consultation fee (AUD)","number",true),F("consultation_duration","Consultation duration (minutes)","number",true),F("office_start","Opening time (Sydney)","time",true),F("office_end","Closing time (Sydney)","time",true),F("intake_url","External intake form URL","url"),F("booking_url","External booking URL","url")];
 body=card("Firm details","Office hours: Monday to Friday · Australia/Sydney",'<form id="settings-form"><div class="alert"></div><div class="form-grid">'+fields.map(f=>field(f,s[f.key])).join("")+'</div><div class="section-note">Settings affect future records and booking validation. Existing appointments and fees are not changed automatically.</div>'+(owner?submit("Save settings"):'<p class="muted">Only owners can update firm settings.</p>')+'</form>');
 }else if(settingsTab==="integrations"){
 const items=[["Email / SMTP",state.smtp&&!state.demo?"Configured":"Not configured","Optional SMTP email delivery. Direct email delivery is not connected; use your approved mail service."],["Lead webhook",state.webhook?"Configured":"Not configured","Direct webhooks require a separately deployed authenticated Firebase Cloud Function; this static workspace logs lead sources manually."],["Australian calling / VoIP","External","Dialer opens your installed calling application. Connect an approved provider for in-browser calling, a business number and supported private caller ID."],["SMS & WhatsApp","External","Open a configured device or service to send messages; log outcomes in Conversations."],["Google Ads & Meta","Manual attribution","Capture lead source when a lead is added. A provider-specific webhook bridge is needed for direct sync."],["Intake form",s.intake_url?"Configured":"Not configured","External intake form link configured in Firm & booking."],["Payment gateway","Manual records","Record payment status here. No card details are collected or charged by this CRM."]];
 body=card("Communication & lead integrations","Configuration status for this installation",items.map(([name,status,desc])=>'<div class="integration-row">'+ic("settings")+'<div class="record-main"><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small></div>'+pill(status)+'</div>').join("")+'<div class="section-note">Provider credentials are not included in the ZIP. See the setup guide for server configuration and integration boundaries.</div>');
 }else if(settingsTab==="account"){
 body=state.authProvider==="firebase"?card("Account security",state.user.email+" · "+state.user.role,'<div class="section-note">Your password is managed by Firebase Authentication. Request a secure password-reset email to your registered address. Never share your password with the CRM team.</div>'+button("Send password reset","firebase-reset","inbox","primary")):card("Account security",state.user.email+" · "+state.user.role,'<form id="password-form"><div class="form-grid">'+field(F("current","Current password","password",true),"")+field(F("password","New password","password",true),"")+'</div><p class="hint">Use at least 14 characters. Changing your password revokes other sessions.</p>'+submit("Change password")+'</form>');
 }else if(settingsTab==="team"){
 body=card("Team access","Owners can add and deactivate workspace users.",'<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>'+(state.users||[]).map(u=>'<tr><td>'+esc(u.name)+'</td><td>'+esc(u.email)+(state.authProvider==="firebase"&&!u.firebase_uid?' <span class="muted">(Not linked)</span>':"")+'</td><td>'+esc(u.role)+'</td><td>'+pill(u.active?"Active":"Disabled")+'</td><td>'+(u.id!==state.user.id?button(u.active?"Deactivate":"Activate","toggle-user","","small",'data-id="'+esc(u.id)+'" data-active="'+(u.active?0:1)+'"'):"Current user")+'</td></tr>').join("")+'</tbody></table></div>',button("Add user","new-user","plus","primary"));
 }else if(settingsTab==="audit"){
 body=card("Audit history","Most recent 100 actions. Client notes are excluded.",'<div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Record</th></tr></thead><tbody>'+(state.audit||[]).map(a=>'<tr><td>'+esc(a.created.slice(0,19).replace("T"," "))+'</td><td>'+esc(a.actor)+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.detail)+'</td></tr>').join("")+'</tbody></table></div>')
 }return header+body
}
function render(){
 if(!state)return;const def=definitions[page]||other[page]||other.dashboard;
 let taskcount=d("tasks").filter(t=>!doneTask(t)).length;
 app.innerHTML='<div class="shell"><div class="mobile-scrim" data-action="mobile-close"></div><aside class="sidebar">'+BRAND+'<nav class="nav">'+groups.map(([head,keys])=>'<div class="nav-heading">'+head+'</div>'+keys.map(k=>{const n=definitions[k]||other[k];return '<button data-action="nav" data-page="'+k+'" class="'+(page===k?"active":"")+'">'+ic(n.icon)+'<span>'+esc(n.title)+'</span>'+(k==="tasks"&&taskcount?'<span class="nav-count">'+taskcount+'</span>':"")+'</button>'}).join("")).join("")+'</nav><div class="sidebar-footer">'+avatar(state.user.name)+'<div class="user-info"><strong>'+esc(state.user.name)+'</strong><small>'+esc(state.user.role)+'</small></div><button class="icon-btn" data-action="logout" title="Sign out">'+ic("logout")+'</button></div></aside><main class="main"><header class="topbar"><div class="btn-group"><button class="icon-btn mobile-menu" data-action="mobile-open" title="Open menu">'+ic("menu")+'</button><div class="breadcrumb"><span>Workspace</span>'+ic("chevron")+'<strong>'+esc(def.title)+'</strong></div></div><div class="top-actions"><button class="search-btn" data-action="search" title="Global search">'+ic("search")+'<span>Search workspace</span><kbd>Ctrl K</kbd></button><button class="icon-btn" data-action="notifications" title="Notifications">'+ic("bell")+(d("tasks").some(t=>!doneTask(t)&&t.date<=today())?'<i class="dot"></i>':"")+'</button><button class="avatar" data-action="account" title="My account">'+esc(initials(state.user.name))+'</button></div></header><div class="content">'+(state.demo?'<div class="notice">'+ic("info")+'Demo workspace · fictional records. Do not enter confidential client information here.</div>':"")+'<div id="view"></div></div></main></div>';
 renderView();
}
function renderView(){
 const view=$("#view");if(!view)return;
 view.innerHTML=page==="dashboard"?dashboard():page==="leads"?leadPage():page==="appointments"?appointmentsPage():page==="marketing"?marketing():page==="reports"?reports():page==="settings"?settingsPage():genericPage(page);
 if(page==="settings")bindSettings();
}
function renderResults(kind){
 const el=$("#results");if(!el)return;
 el.innerHTML=kind==="leads"?(leadView==="board"?pipeline():'<div class="card table-card">'+table(kind)+'</div>'):table(kind);
}
function navigate(p){if(!(p in definitions)&&!(p in other))return;page=p;closeOverlay();render();window.scrollTo(0,0);history.replaceState(null,"","#"+p)}
function bindSettings(){
 const form=$("#settings-form");if(form)form.addEventListener("submit",async e=>{e.preventDefault();try{await api("settings","PUT",formObject(form));await refresh();render();toast("Settings saved")}catch(e){toast(e.message,true)}});
 const pw=$("#password-form");if(pw)pw.addEventListener("submit",async e=>{e.preventDefault();try{await api("password","POST",formObject(pw));pw.reset();toast("Password changed")}catch(e){toast(e.message,true)}});
}
function renderLogin(demoFlag=false,setup="",hasSession=false){
 closeOverlay();app.innerHTML='<div class="login"><div class="login-hero">'+BRAND+'<div><h1>Client care,<br><em>with clarity.</em></h1><p>One workspace to manage enquiries, consultations, client relationships and your firm’s daily work.</p></div><footer>Prevail Family Law · Client management workspace</footer></div><div class="login-main"><div class="login-card"><div class="eyebrow">Client management workspace</div><h2>Welcome back.</h2><p>Sign in to your Prevail Family Law workspace.</p><div class="alert" id="login-error"></div>'+(setup?'<div class="section-note" role="status">'+esc(setup)+'</div>':"")+'<form id="login-form"><div class="field"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="username" required placeholder="name@yourfirm.com.au"></div><div class="field"><label for="login-password">Password</label><div class="password-wrap"><input id="login-password" name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"><button type="button" data-action="show-password" title="Show or hide password">'+ic("eye")+'</button></div></div><button class="btn primary" type="submit">Sign in '+ic("chevron")+'</button></form><div id="retry-workspace" style="margin-top:10px;'+(hasSession?"":"display:none")+'"><button class="btn" data-action="retry-workspace">Reload authenticated workspace</button></div>'+(demoFlag?'<div class="demo-info"><strong>Demo credentials</strong><br>owner@prevail.demo<br>PrevailDemo!2026<br><button class="link-btn" data-action="fill-demo">Fill demo login</button></div>':"")+'</div></div></div>';
 $("#login-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.target,b=$("button[type=submit]",form),el=$("#login-error");el.classList.remove("show");b.disabled=true;b.textContent="Verifying Firebase account…";try{await api("login","POST",formObject(form));$("#login-password").value="";$("#retry-workspace").style.display="";b.textContent="Authenticated · Loading workspace…";await refresh();page="dashboard";render()}catch(e){el.textContent=e.message;el.classList.add("show");b.disabled=false;b.innerHTML='Sign in '+ic("chevron")}});

}
function notifications(){let tasks=d("tasks").filter(t=>!doneTask(t)&&t.date<=today()).sort((a,b)=>a.date.localeCompare(b.date)),calls=d("calls").filter(c=>c.next_followup&&c.next_followup<=today());openOverlay("Notifications","Due today or overdue · Sydney timezone",'<h3>Outstanding tasks</h3>'+rowList("tasks",tasks,t=>t.title,t=>t.contact+" · "+fmtDate(t.date),"priority")+'<h3 style="margin-top:26px">Callback reminders</h3>'+rowList("calls",calls,c=>c.contact,c=>fmtDate(c.next_followup),"status"),button("Close","close"),false,true)}
function globalSearch(){openOverlay("Search workspace","Find contacts, leads, calls, appointments and more.",'<label class="filterbox">'+ic("search")+'<input id="global-search" style="width:100%" placeholder="Search names, records or notes…" autocomplete="off"></label><div class="search-results" id="search-results">'+empty("Start typing","Search across all CRM records.")+'</div>',"",false,true);$("#global-search").addEventListener("input",e=>{let q=e.target.value.trim().toLowerCase();if(!q){$("#search-results").innerHTML=empty("Start typing","Search across all CRM records.");return}let results=Object.keys(definitions).flatMap(k=>d(k).filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))).map(r=>({k,r}))).slice(0,30);$("#search-results").innerHTML=results.length?results.map(({k,r})=>'<button class="record-row" data-action="detail" data-kind="'+k+'" data-id="'+esc(r.id)+'">'+ic(definitions[k].icon)+'<div class="record-main"><strong>'+esc(r.name||r.contact||r.title)+'</strong><small>'+esc(definitions[k].title+" · "+(r.status||r.service||"Record"))+'</small></div>'+ic("chevron")+'</button>').join(""):empty("No results","Try another search.")})}
function dialer(){
 let body='<div class="form-grid">'+field(F("contact","Contact","contact"),"")+'<div class="field"><label for="dial-number">Phone number</label><input id="dial-number" type="tel" autofocus placeholder="+61"></div></div><div class="dialpad">'+["1","2","3","4","5","6","7","8","9","+","0","⌫"].map(x=>'<button data-action="dial-key" data-key="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div><div class="section-note">This dialer opens your device’s installed calling app. It does not create a VoIP connection or guarantee a private caller ID. Use an approved business provider and confirm caller ID settings before dialling.</div>';
 openOverlay("Phone dialer","Dial from your configured device or log a call.",body,button("Log call","dial-log","clipboard")+button("Open phone app","dial-call","phone","primary"),false,true);
 const input=$("#f-contact");if(input)input.addEventListener("change",()=>{const match=[...d("contacts"),...d("leads")].find(r=>r.name===input.value);if(match)$("#dial-number").value=match.phone||""});
}
function dialNumber(){let v=$("#dial-number")?.value||"";return v.replace(/[^+0-9*#]/g,"")}
function exportCSV(kind){
 const def=definitions[kind],rows=filtered(kind),fields=[...def.fields.map(f=>f.key),"created","updated"];
 const safe=v=>{let s=String(v??"");if(/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const csv=[fields.map(safe).join(","),...rows.map(r=>fields.map(k=>safe(r[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="Prevail-"+kind+"-"+today()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("CSV export ready");
}
function newUser(){const firebase=state.authProvider==="firebase";const fields=[F("name","Full name","text",true),F("email","Email address","email",true),F("role","Role","select",true,["Owner","Solicitor","Staff"]),firebase?F("firebase_uid","Firebase user UID","text",true):F("password","Temporary password (14+ characters)","password",true)];openOverlay("Add team member","Only invite authorised staff.",'<div class="form-grid">'+fields.map(f=>field(f,f.key==="role"?"Staff":"")).join("")+'</div><div class="section-note">'+(firebase?"Create the user in Firebase Authentication first, then paste the exact UID and email. ":"")+'All active team members can access CRM records. Owners also manage users and settings.</div>',cancel()+submit("Add user"),true,true);$("#dialog-form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;setBusy(true);try{await api("users","POST",formObject(e.target));await refresh();closeOverlay();render();fetchOwnerData();toast("Team member created")}catch(e){errorMessage(e.message);setBusy(false)}})}
document.addEventListener("click",async e=>{
 const el=e.target.closest("[data-action]");if(!el){if(e.target.dataset.backdrop==="true")closeOverlay();return}
 const {action,kind,id}=el.dataset;
 try{
 switch(action){
 case "nav":navigate(el.dataset.page);break;
 case "mobile-open":$(".shell").classList.add("mobile-open");break;
 case "mobile-close":$(".shell").classList.remove("mobile-open");break;
 case "close":closeOverlay();break;
 case "new":editor(kind,null,{...(el.dataset.status?{status:el.dataset.status}:{}),...(el.dataset.date?{date:el.dataset.date}:{})});break;
 case "edit":editor(kind,id);break;
 case "detail":detail(kind,id);break;
 case "delete":{
 const ok=confirm("Delete this record permanently? This cannot be undone.");if(!ok)return;
 await api("records/"+kind+"/"+id,"DELETE");await refresh();closeOverlay();render();toast("Record deleted");break}
 case "related":{const n=el.dataset.name;editor(kind,null,{...(kind==="contacts"?{name:n}:{contact:n}),...(el.dataset.phone?{phone:el.dataset.phone}:{}),...(el.dataset.email?{[kind==="conversations"?"recipient":"email"]:el.dataset.email}:{}),...(el.dataset.service?{service:el.dataset.service}:{})});break}
 case "pager":pages[kind]=(pages[kind]||0)+Number(el.dataset.step);renderResults(kind);break;
 case "lead-view":leadView=el.dataset.view;renderView();break;
 case "cal-view":calendarView=el.dataset.view;renderView();break;
 case "cal-prev":month=new Date(month.getFullYear(),month.getMonth()-1,1);renderView();break;
 case "cal-next":month=new Date(month.getFullYear(),month.getMonth()+1,1);renderView();break;
 case "cal-today":month=new Date();renderView();break;
 case "settings-tab":settingsTab=el.dataset.tab;renderView();if(["team","audit"].includes(settingsTab))fetchOwnerData();break;
 case "account":settingsTab="account";navigate("settings");break;
 case "new-user":newUser();break;
 case "firebase-reset":if(confirm("Send a password reset email to "+state.user.email+"?")){await api("reset-password","POST",{});toast("Password reset email requested")};break;
 case "toggle-user":if(confirm("Change this user's access?")){await api("users/"+id,"PUT",{active:Number(el.dataset.active)});await refresh();render();fetchOwnerData();toast("Access updated")}break;
 case "search":globalSearch();break;
 case "notifications":notifications();break;
 case "dialer":dialer();break;
 case "dial-key":{let n=$("#dial-number");n.value=el.dataset.key==="⌫"?n.value.slice(0,-1):n.value+el.dataset.key;break}
 case "dial-call":{let n=dialNumber();if(!/^[+]?[0-9*#]{3,20}$/.test(n))throw new Error("Enter a valid phone number.");window.location.href="tel:"+n;break}
 case "dial-log":{let n=dialNumber(),name=$("#f-contact").value;editor("calls",null,{contact:name,phone:n});break}
 case "export":exportCSV(kind);break;
 case "toggle-task":{
 const r=record("tasks",id);await api("records/tasks/"+id,"PUT",{...r,status:doneTask(r)?"To do":"Completed"});await refresh();render();toast("Task status updated");break}
 case "send-email":{
 if(busy)return;const form=$("#dialog-form");if(!form.reportValidity())return;const p=formObject(form);if(p.channel!=="Email"||p.direction!=="Outbound")throw new Error("Select an outbound email.");if(!confirm("Send this email now to "+p.recipient+"?"))return;setBusy(true);
 try{await api("send-email","POST",p);await refresh();closeOverlay();render();toast("Email accepted by SMTP server")}catch(e){errorMessage(e.message);setBusy(false)}break}
 case "logout":await api("logout","POST",{});const demo=state.demo;state=null;page="dashboard";history.replaceState(null,"",location.pathname);renderLogin(demo);break;
 case "retry-workspace":{el.disabled=true;el.textContent="Loading workspace…";try{await refresh();page="dashboard";render()}catch(e){const error=$("#login-error");if(error){error.textContent=e.message;error.classList.add("show")}el.disabled=false;el.textContent="Reload authenticated workspace"}break}
 case "show-password":{const p=$("#login-password");p.type=p.type==="password"?"text":"password";break}
 case "fill-demo":$("#login-email").value="owner@prevail.demo";$("#login-password").value="PrevailDemo!2026";break;
 }
 }catch(err){errorMessage(err.message)}
});
document.addEventListener("input",e=>{let k=e.target.dataset.filter;if(k){filters[k]={...currentFilter(k),query:e.target.value};pages[k]=0;renderResults(k)}});
document.addEventListener("change",e=>{let k=e.target.dataset.filterStatus;if(k){filters[k]={...currentFilter(k),status:e.target.value};pages[k]=0;renderResults(k)}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeOverlay();$(".shell")?.classList.remove("mobile-open")}if(state&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();globalSearch()}if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("day")){e.preventDefault();e.target.click()}});
document.addEventListener("dragstart",e=>{const c=e.target.closest(".lead-card");if(c){dragId=c.dataset.id;e.dataTransfer.setData("text/plain",dragId);e.dataTransfer.effectAllowed="move"}});
document.addEventListener("dragover",e=>{const stage=e.target.closest(".stage");if(stage&&dragId){e.preventDefault();stage.classList.add("dragover")}});
document.addEventListener("dragleave",e=>{const stage=e.target.closest(".stage");if(stage&&!stage.contains(e.relatedTarget))stage.classList.remove("dragover")});
document.addEventListener("dragend",()=>{$$(".stage").forEach(s=>s.classList.remove("dragover"));dragId=null});
document.addEventListener("drop",async e=>{let stage=e.target.closest(".stage");if(!stage||!dragId)return;e.preventDefault();let id=dragId;dragId=null;$$(".stage").forEach(s=>s.classList.remove("dragover"));let r=record("leads",id);if(!r||r.status===stage.dataset.stage)return;try{await api("records/leads/"+id,"PUT",{...r,status:stage.dataset.stage});await refresh();render();toast("Lead moved to "+stage.dataset.stage)}catch(e){toast(e.message,true)}});
(async function init(){try{await refresh();let h=location.hash.slice(1);page=(h in definitions||h in other)?h:"dashboard";render()}catch(e){try{let cfg=await api("public-config");renderLogin(cfg.demo,cfg.ready===false?cfg.setup:(e.status===401?"":e.message),cfg.hasSession)}catch(e){app.innerHTML='<div class="boot"><img class="boot-logo" src="'+esc(ASSET_ROOT+"assets/prevail-logo.webp")+'" alt="Prevail Family Law"><div>Unable to connect to the CRM server.</div><div>Check your Firebase configuration, network connection and published Firestore rules.</div></div>'}}})();
