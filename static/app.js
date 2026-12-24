"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#app"), overlay=$("#overlay"), dialPanel=$("#dial-panel");
const solicitorPortal=/^\/(?:owner|solicitor)(?:\/|$)/.test(location.pathname||"");
const solicitorPages=["solicitor-overview","solicitor-leads","solicitor-tasks","automation-chat","settings"];
const solicitorRoutes=[...solicitorPages,"solicitor-desk"];
const esc=v=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const icons={
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
 integrations:'<rect x="9" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M12 9v3M6 15v-3h12v3"/>',
 refresh:'<path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/>',
 userAdd:'<circle cx="9" cy="7" r="3.5"/><path d="M2 21v-2.5a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5V21M19 8v6M16 11h6"/>',
 tag:'<path d="M3 3h8l10 10-8 8L3 11V3z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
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
 desk:'<path d="M3 21h18M4 21V8l8-5 8 5v13M9 21v-7h6v7M8 10h.01M12 10h.01M16 10h.01"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.5 2.3-2 .9-2-.9-2.1 2.1.9 2-.9 2L1 12l2.5.6.14 2-.9 2 2.1 2.1 2-.9 2 .9L10 21h3l.5-2.3 2-.9 2 .9 2.1-2.1-.9-2 .9-2L22 12l-2.5-.6-.9-2 .9-2-2.1-2.1-2 .9-2-.9L13 3z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>', down:'<path d="m6 9 6 6 6-6"/>', bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',logout:'<path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>', download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 check:'<path d="m4 12 5 5 11-11"/>',eye:'<path d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',external:'<path d="M13 4h7v7M20 4l-9 9M10 4H4v16h16v-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',filter:'<path d="M3 6h18M6 12h12M9 18h6"/>', flag:'<path d="M5 21V4m0 1c4-4 10 4 14 0v10c-4 4-10-4-14 0"/>', shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>', edit:'<path d="m13 6 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};
Object.assign(icons,{
 home:'<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',
 message:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1.5-5A9 9 0 1 1 21 11Z"/>',
 scales:'<path d="M12 3v17M5 21h14M3 6h18M6 6 2 14h8L6 6Zm12 0-4 8h8l-4-8Z"/><circle cx="12" cy="5" r="2"/>',
 link:'<path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.92)"/>',
 send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>',
 backspace:'<path d="M8 5h13v14H8l-6-7 6-7Zm5 4 5 6m0-6-5 6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3m0 3h.01"/>',
 note:'<path d="M5 3h14v12l-6 6H5zM13 21v-6h6M8 8h8M8 12h6"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
});
Object.assign(icons,{
 navChecklist:'<path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17M10 6h11M10 12h11M10 18h11"/>',
 navMessages:'<path d="M4 4h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-5 4V6a2 2 0 0 1 1-2Z"/><path d="M21 10v8a2 2 0 0 1-2 2h-4l-3 2v-4"/>',
 navTeamChat:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1.5-5A9 9 0 1 1 21 11Z"/><path d="M8 11h.01M12 11h.01M16 11h.01" stroke-width="2.8"/>',
 navCalendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" stroke-width="2"/>',
 navCallHistory:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.9 19.9 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 1.9 1.8l.4 2.5a2 2 0 0 1-.6 1.8L8.5 10.5a16 16 0 0 0 5 5l1.4-1.3a2 2 0 0 1 1.8-.6l2.5.4a2 2 0 0 1 2.1 2.9Z"/><path d="M16 3h5v5M15 9l6-6"/>',
 navTeam:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 4a3 3 0 0 1 0 6M22 20v-2a4 4 0 0 0-3-3.9"/>',
 navSettings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.3v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2H15v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" transform="translate(-1.35 -.65)"/>'
});
Object.assign(icons,{sidebarCollapse:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-11-3 3 3 3"/>',sidebarExpand:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m4-11 3 3-3 3"/>'});
const ic=n=>'<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+(icons[n]||icons.info)+'</svg></span>';
const ASSET_ROOT=document.currentScript?.src?new URL(".",document.currentScript.src).href:"";
const BRAND='<div class="brand"><div class="logo-panel"><img class="brand-logo" src="'+esc(ASSET_ROOT+"assets/prevail-logo.webp")+'" alt="Prevail Family Law"></div></div>';
const STAGES=["New enquiry","Contacted","Intake sent","Intake completed","Consultation booked","Retained","On hold","Completed","Lost lead","Closed"];
const CONTACT_STAGES=["New Lead","Contacted","Intake Sent","Intake Completed","Consultation Booked","Client","On Hold","Completed","Lost Lead","Closed","Referral Partner","Other"];
const LEAD_CONTACT_STAGE={"New enquiry":"New Lead","Contacted":"Contacted","Intake sent":"Intake Sent","Intake completed":"Intake Completed","Consultation booked":"Consultation Booked","Retained":"Client","On hold":"On Hold","Completed":"Completed","Lost lead":"Lost Lead","Closed":"Closed"};
const CONTACT_LEAD_STAGE={"New Lead":"New enquiry","Contacted":"Contacted","Intake Sent":"Intake sent","Intake Completed":"Intake completed","Consultation Booked":"Consultation booked","Client":"Retained","On Hold":"On hold","Completed":"Completed","Lost Lead":"Lost lead","Closed":"Closed"};
const directoryKind=r=>d("contacts").includes(r)?"contacts":"leads";
function directoryRows(){
 const contacts=d("contacts"),orphans=d("leads").filter(l=>contacts.filter(c=>stagePersonMatch(c,l)).length!==1);
 const newest=r=>{const linked=d("leads").filter(l=>stagePersonMatch(r,l));return [r.created,...(linked.length===1?linked.map(l=>l.created):[])].filter(Boolean).sort().at(-1)||""};
 return [...contacts,...orphans].map(r=>({r,created:newest(r)})).sort((a,b)=>String(b.created).localeCompare(String(a.created))).map(x=>x.r);
}
function stagePersonMatch(a,b){
 if(String(a.name||"").trim().toLowerCase()!==String(b.name||"").trim().toLowerCase())return false;
 const email=x=>String(x.email||"").trim().toLowerCase(),phone=x=>String(x.phone||"").replace(/\D/g,"").replace(/^61(?=4)/,"0");
 return !(email(a)&&email(b)&&email(a)!==email(b)&&!(phone(a)&&phone(a)===phone(b)))&&!(phone(a)&&phone(b)&&phone(a)!==phone(b)&&!(email(a)&&email(a)===email(b)));
}
function contactStage(r){
 if(directoryKind(r)==="leads")return LEAD_CONTACT_STAGE[r.status]||"Other";
 if(CONTACT_STAGES.includes(r.stage)){
  if(r.stage==="Contacted"){
   const linked=d("leads").filter(l=>stagePersonMatch(r,l));
   if(linked.length===1&&["Intake sent","Intake completed"].includes(linked[0].status))return LEAD_CONTACT_STAGE[linked[0].status];
  }
  return r.stage;
 }
 if(r.type==="Client")return "Client";
 if(r.type==="Not Proceeding")return "Lost Lead";
 if(r.type==="Referral partner")return "Referral Partner";
 const matches=d("leads").filter(l=>stagePersonMatch(r,l));
 if(matches.length===1&&LEAD_CONTACT_STAGE[matches[0].status])return LEAD_CONTACT_STAGE[matches[0].status];
 return r.type==="Prospective client"?"New Lead":"Other";
}
const contactStageCount=key=>key==="All"?directoryRows().length:directoryRows().filter(r=>contactStage(r)===key).length;
const LEAD_TABS=[["New Lead","New Lead"],["On Hold","On Hold"],["In Progress","progress"],["Clients","clients"],["Closed","Closed"],["Lost Leads","Lost Lead"],["All Leads","All"]];
function matchesLeadTab(stage,key){
 if(!key||key==="All")return true;
 if(key==="progress")return ["Contacted","Intake Sent","Intake Completed","Consultation Booked"].includes(stage);
 if(key==="clients")return ["Client","Completed"].includes(stage);
 return stage===key;
}
const leadTabCount=key=>directoryRows().filter(r=>matchesLeadTab(contactStage(r),key)).length;
const contactStageTabs=()=>LEAD_TABS.map(([label,key])=>[label,key,leadTabCount(key)]);
function refreshContactStageCounts(){
 const tabs=$(".view-contacts .contact-category-tabs");if(!tabs)return;
 $$("[data-kind=contacts]",tabs).forEach(el=>{const count=$("span",el);if(count)count.textContent=String(leadTabCount(el.dataset.value))});
}

const SERVICES=["Divorce & separation","Parenting & children","Property settlement","Spousal maintenance","Family violence","Litigation","Family law advice","Other"];
const SOURCES=["Google Ads","Website","Facebook","Instagram","TikTok","Referral","Organic search","Phone","Other"];
const PRIORITIES=["Normal","High","Urgent"];
const LEAD_PRIORITIES=["Low","Medium","High","Urgent"];
const CALL_OUTCOMES=["Answered","No answer","Left voicemail","Voicemail full","Rejected","Wrong number","Busy","Missed","Failed"];
const CALL_FOLLOWUP=["Need follow-up","Finished","Not to proceed"];
const CONTACT_TYPES=["Client","Prospective client","Referral partner","Not Proceeding","Other"];
const contactTypeLabel=v=>v==="Prospective client"?"Lead":v==="Referral partner"?"Referral Partner":v==="Not Proceeding"?"Lost Lead":v||"Contact";
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const fmtDate=v=>v?new Date(v+"T12:00:00").toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"}):"—";
const fmtTime=v=>v?new Date("2000-01-01T"+v).toLocaleTimeString("en-AU",{hour:"numeric",minute:"2-digit"}):"—";
const money=v=>new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD"}).format(Number(v)||0);
const initials=v=>String(v||"?").split(/\s+/).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join("");
const cap=v=>v.replaceAll("_"," ").replace(/^./,a=>a.toUpperCase());
const F=(key,label,type="text",required=false,options=[],extra={})=>({key,label,type,required,options,...extra});
const definitions={
 leads:{title:"Leads",singular:"Lead",icon:"pipeline",description:"Track enquiries from first contact to consultation and retention.",columns:["name","service","source","status","priority","next_followup"],fields:[F("name","Full name","text",true),F("email","Email address","email"),F("phone","Phone number","tel"),F("source","Lead source","select",true,SOURCES),F("service","Area of law","text",true),F("status","Pipeline stage","select",true,STAGES),F("priority","Priority","select",true,LEAD_PRIORITIES),F("assigned","Assigned to","staff"),F("next_followup","Next follow-up","date"),F("tags","Tags (comma-separated)"),F("legal_timing","When looking to obtain legal advice?"),F("separated","Have you and your partner separated?"),F("enquiry_reason","Reason for enquiry","textarea"),F("preferred_contact","Preferred contact method"),F("intake_details","Other intake details","textarea"),F("notes","Enquiry and follow-up notes","textarea")]},
 contacts:{title:"Leads",singular:"Lead",icon:"users",description:"Manage prospective clients, retained clients and referral contacts.",columns:["name","phone","email","stage","priority","created","last_activity","notes"],fields:[F("name","Full name","text",true),F("email","Email address","email"),F("phone","Phone number","tel"),F("stage","Stage","select",true,CONTACT_STAGES),F("service","Area of law","text",false),F("tags","Tags (comma-separated)"),F("legal_timing","When looking to obtain legal advice?"),F("separated","Have you and your partner separated?"),F("enquiry_reason","Reason for enquiry","textarea"),F("preferred_contact","Preferred contact method"),F("intake_details","Other intake details","textarea"),F("notes","Private contact notes","textarea")]},
 conversations:{title:"Conversations",singular:"Conversation",icon:"message",description:"Record emails, messages and communication history in one place.",columns:["contact","channel","subject","direction","status","date"],fields:[F("contact","Contact","contact",true),F("channel","Channel","select",true,["Email","SMS","WhatsApp","Other"]),F("direction","Direction","select",true,["Outbound","Inbound"]),F("recipient","Recipient email","email"),F("subject","Subject"),F("message","Message or communication notes","textarea",true),F("date","Date","date"),F("status","Status","select",true,["Logged","Draft","Received"])]},
 calls:{title:"Phone System",singular:"Call log",icon:"phone",description:"Capture call outcomes, notes and scheduled callbacks.",columns:["contact","phone","direction","status","followup_status","date","time","duration","next_followup"],fields:[F("contact","Contact","contact",true),F("phone","Phone number","tel"),F("direction","Direction","select",true,["Outbound","Inbound"]),F("status","Call outcome","select",true,[...CALL_OUTCOMES,"Voicemail"]),F("followup_status","Follow-up decision","select",false,CALL_FOLLOWUP),F("date","Date","date"),F("time","Time","time"),F("duration","Duration (minutes)","number"),F("next_followup","Callback date","date"),F("notes","Call notes","textarea"),F("summary","Solicitor summary (optional)","textarea")]},
 intakes:{title:"Intake Forms",singular:"Intake record",icon:"clipboard",description:"Track intake invitations, completions and reviews.",columns:["contact","service","status","sent_date","completed_date"],fields:[F("contact","Contact","contact",true),F("service","Area of law","select",true,SERVICES),F("status","Intake status","select",true,["Not sent","Sent","Completed","Needs review"]),F("sent_date","Date sent","date"),F("completed_date","Date completed","date"),F("notes","Internal notes","textarea")]},
 appointments:{title:"Calendar",singular:"Consultation",icon:"calendar",description:"Schedule consultations and review the firm's appointment calendar.",columns:["contact","service","date","time","duration","status","fee"],fields:[F("contact","Contact","contact",true),F("service","Area of law","select",true,SERVICES),F("date","Appointment date","date",true),F("time","Start time (Sydney)","time",true),F("duration","Duration (minutes)","number",true),F("status","Booking status","select",true,["Scheduled","Confirmed","Completed","Cancelled","No show"]),F("fee","Consultation fee (AUD)","number"),F("location","Location / meeting link"),F("notes","Booking notes","textarea")]},
 tasks:{title:"Tasks",singular:"Task",icon:"tasks",description:"Prioritise callbacks, deadlines and daily work.",columns:["title","contact","date","priority","assigned","status"],fields:[F("title","Task title","text",true),F("contact","Related contact","contact"),F("date","Due date (optional)","date"),F("priority","Priority","select",true,PRIORITIES),F("status","Status","select",true,["To do","In progress","Completed"]),F("assigned","Assigned to","staff"),F("notes","Task notes","textarea")]},
 payments:{title:"Payments",singular:"Payment record",icon:"money",description:"Track consultation fees and payment records in Australian dollars.",columns:["contact","description","amount","date","status","method"],fields:[F("contact","Contact","contact",true),F("description","Description","text",true),F("amount","Amount (AUD)","number",true),F("date","Payment date","date",true),F("status","Payment status","select",true,["Pending","Paid","Refunded","Waived"]),F("method","Payment method","select",true,["Bank transfer","Card","Cash","Other"]),F("reference","Payment reference"),F("notes","Notes","textarea")]},
 matters:{title:"Matters",singular:"Matter",icon:"briefcase",description:"Manage retained clients and internal matter progress.",columns:["title","contact","reference","service","assigned","status"],fields:[F("title","Matter title","text",true),F("contact","Client","contact",true),F("reference","Matter reference"),F("service","Area of law","select",true,SERVICES),F("status","Matter status","select",true,["Open","On hold","Closed"]),F("assigned","Assigned solicitor","staff"),F("date","Opened date","date"),F("notes","Matter notes","textarea")]}
};
const groups=[["Workspace",["dashboard","my-work","contacts","conversations","automation-chat","appointments","call-history"]],["Management",["reports","team","integrations","settings"]]];
const adminNavIcons={dashboard:"dashboard","my-work":"navChecklist",contacts:"users",conversations:"navMessages","automation-chat":"navTeamChat",appointments:"navCalendar","call-history":"navCallHistory",reports:"report",team:"navTeam",integrations:"integrations",settings:"settings"};
const other={"automation-chat":{title:"Team Chat",icon:"integrations"},"solicitor-overview":{title:"Overview",icon:"home"},"solicitor-desk":{title:"New assignment",icon:"plus"},"solicitor-leads":{title:"Submitted leads",icon:"users"},"solicitor-tasks":{title:"Delegated tasks",icon:"tasks"},"my-work":{title:"Tasks",icon:"tasks"},dashboard:{title:"Overview",icon:"home"},pipeline:{title:"Pipeline",icon:"pipeline"},"call-history":{title:"Call History",icon:"clock"},team:{title:"Team Management",icon:"users"},integrations:{title:"Integrations",icon:"integrations"},marketing:{title:"Marketing",icon:"report"},reports:{title:"Reports",icon:"report"},settings:{title:"Settings",icon:"settings"}};
let state=null,page="dashboard",filters={},pages={},leadView="table",calendarView="week",month=new Date(today()+"T12:00:00"),settingsTab="firm",busy=false,dragId=null,toastTimer=null;
let focusedConversationTask="",selectedThread="",threadQuery="",threadChannel="All",threadComposeMode="Note",threadSort="Newest",dialContact="",dialValue="",threadMobileOpen=false,reportDays=30;
let dialPanelOpen=false,dialMinimized=false,dialLaunched=false,dialClosingTimer=null;
let phoneController=null,phoneLoading=null,phoneTimer=null;
let phoneMicHealth={kind:"unknown",text:"Microphone not checked"},phoneMicPermission=null,phoneMicCheck=0,phoneMicWatch=false;
let phoneCallerOpen=false,phoneAudioOpen=false,phoneAudioDevices=[],phoneAudioBusy=false,phoneAudioResult="",phoneAudioReport=null,phoneAudioPolling=false;
let pendingBrowserCalls=[],activeBrowserDraft=null,capturedBrowserCalls=new Set(),browserOutcomeSaving=false;
let phoneAutoTask=null,phoneAutoEpoch=0,phoneAutoStatus="unknown",phoneDeviceModule=null,phoneDeviceSaved=false;
const phoneDeviceVault=()=>phoneDeviceModule||(phoneDeviceModule=import(ASSET_ROOT+"phone-device.js?v=5.6.14"));

let deskMode="lead",deskQueue="open",directoryLoading=false,directoryReady=false,lastWorkRefresh=0,workRefreshing=false,dialogFocus=null;
const NOTE_SUBJECT="Annotation / Note";
const d=kind=>state[kind]||[];
const doneTask=t=>t.status==="Completed";
const statusColor=v=>["Retained","Paid","Completed","Confirmed","Answered","Finished","Open","Received","Sent","Intake completed","Client","Solved"].includes(v)?"green":["Urgent","Missed","Failed","Rejected","Wrong number","Cancelled","Refunded","Closed","Not Proceeding","Lost Lead","Lost lead"].includes(v)?"red":["New enquiry","High","Pending","Voicemail","Left voicemail","Voicemail full","No answer","Busy","Need follow-up","Intake sent","Needs review","To do","Not sent"].includes(v)?"gold":["Contacted","Scheduled","In progress","Intake sent","Prospective client","New Lead","In Progress"].includes(v)?"blue":["Consultation booked","On hold","On Hold","Consultation Booked"].includes(v)?"purple":"gray";
const pill=v=>'<span class="pill '+statusColor(v)+'">'+esc(v==="Not Proceeding"?contactTypeLabel(v):v||"—")+'</span>';
const button=(label,action,icon="",style="",extra="")=>'<button type="button" class="btn '+style+'" data-action="'+action+'" '+extra+'>'+ (icon?ic(icon):"")+esc(label)+'</button>';
const link=(label,action,extra="")=>'<button type="button" class="link-btn" data-action="'+action+'" '+extra+'>'+esc(label)+ic("chevron")+'</button>';
const empty=(label="No records yet",sub="Add a record to get started.")=>'<div class="empty">'+ic("clipboard")+'<strong>'+esc(label)+'</strong>'+esc(sub)+'</div>';
const NAME_AVATAR_HUES=[8,217,148,267,44,191,109,326,245,173,26,282,84,203,354,137,231,55,164,305,98,255,198,340,35,124];
function nameAvatarTone(value){
 const first=Array.from(String(value||"").trim().normalize("NFKD")).find(c=>/\p{L}/u.test(c));
 if(!first)return {key:"neutral",bg:"#edf1f5",ink:"#526173",edge:"#dfe5ec"};
 const upper=first.toUpperCase(),idx=/^[A-Z]$/.test(upper)?upper.charCodeAt(0)-65:upper.codePointAt(0)%26,h=NAME_AVATAR_HUES[idx];
 return {key:String.fromCharCode(65+idx),bg:"hsl("+h+" 73% 90%)",ink:"hsl("+h+" 58% 28%)",edge:"hsl("+h+" 65% 84%)"}
}
function nameAvatar(value,cls="avatar"){
 const tone=nameAvatarTone(value);
 return '<span class="'+cls+' name-avatar" data-avatar-color="'+tone.key+'" style="background-color:'+tone.bg+';color:'+tone.ink+';border-color:'+tone.edge+'">'+esc(initials(String(value||"?").trim()))+'</span>'
}
const avatar=v=>nameAvatar(v);
let firebaseModule;
function workspaceCooldownUntil(){let until=0;try{until=Number(sessionStorage.getItem("prevail-firebase-rest-v1-cooldown-firestore"))||0}catch{}try{until=Math.max(until,Number(localStorage.getItem("prevail-firebase-rest-v1-cooldown-firestore"))||0)}catch{}return until}
function workspaceWaitMessage(){return "Connection paused. Reconnecting automatically in "+Math.max(1,Math.ceil((workspaceCooldownUntil()-Date.now())/1000))+" seconds."}
async function api(url,method="GET",data=null){
 try{
  if(!firebaseModule)firebaseModule=import(ASSET_ROOT+"firebase-store.js?v=5.6.91");
  const mod=await firebaseModule;return await mod.request(url,method,data)
 }catch(e){if(e.status===401&&state){state=null;renderLogin()}throw e}
}
const managementPages=new Set(["team","settings","integrations"]);let managementLoading=false;
async function refresh(){state=await api(state?.managementOnly&&managementPages.has(page)?"management-state":"state");lastWorkRefresh=Date.now();syncNotificationState()}
async function loadWorkspace(){const route=workspacePage(location.hash.slice(1));state=await api(solicitorPortal&&managementPages.has(route)?"management-state":"state");if(state.managementOnly&&!managementPages.has(landingPage()))state=await api("state");lastWorkRefresh=Date.now();syncNotificationState()}
let ownerLoading=false,ownerDataError="";
let rolePolicyDraft=null,rolePolicyDraftUid="",rolePermissionSaving=false;
async function fetchOwnerData(){
 if(ownerLoading||state?.user?.role!=="Owner")return;
 ownerLoading=true;ownerDataError="";const uid=state.user.id,requestedTab=settingsTab;
 try{const data=await api(requestedTab==="audit"?"owner-audit":"team-directory");if(state?.user?.id===uid&&state.user.role==="Owner")Object.assign(state,data);if(requestedTab==="roles"){const permissions=await api("role-permissions");if(state?.user?.id===uid&&state.user.role==="Owner"){Object.assign(state,permissions);if(permissions.rolePolicyAvailable){rolePolicyDraft=null;rolePolicyDraftUid=""}}}}
 catch(e){if(state?.user?.id===uid){ownerDataError=e.message||"Unable to load team management.";toast(ownerDataError,true)}}
 finally{ownerLoading=false;if(state?.user?.id===uid&&["settings","team"].includes(page)&&["team","roles","audit"].includes(settingsTab)){renderView();if(requestedTab!==settingsTab)void fetchOwnerData()}}
}
function toast(message,error=false){clearTimeout(toastTimer);$("#toast").innerHTML='<div class="toast '+(error?"error":"")+'">'+ic(error?"info":"check")+esc(message)+'</div>';toastTimer=setTimeout(()=>$("#toast").innerHTML="",3500)}
function errorMessage(message){const el=$(".alert",overlay);if(el){el.textContent=message;el.classList.add("show")}else toast(message,true)}
function setBusy(value){
 busy=value;$$("button[type=submit]",overlay).forEach(el=>{
  if(value){el.dataset.saveLabel=el.innerHTML;el.innerHTML='<span class="saving-spinner"></span> Saving…';el.disabled=true}
  else{el.disabled=false;if(el.dataset.saveLabel){el.innerHTML=el.dataset.saveLabel;delete el.dataset.saveLabel}}
 });
}
let directoryAutosave=null;
function activeDirectoryAutosave(){return directoryAutosave&&directoryAutosave.form?.isConnected!==false?directoryAutosave:null}
function releaseDirectoryAutosave(){if(directoryAutosave){clearTimeout(directoryAutosave.timer);directoryAutosave=null}}
function directoryDock(){return $(".directory-dock:not(.is-closing)",overlay)}
function directoryDockId(){return directoryDock()?.dataset.contactId||""}
function discardDirectoryDock(){
 const ctx=activeDirectoryAutosave();if(ctx)return !busy&&(ctx.discarded||!directoryAutosavePending(ctx));
 if(!directoryDock())return true;
 return !busy&&($("#dialog-form",overlay)?.dataset.dirty!=="true"||confirm("Discard your unsaved contact changes?"))
}
function syncDirectorySelection(){
 const selected=directoryDockId();
 $$(".contact-directory-row").forEach(row=>{
  const active=!!selected&&row.dataset.id===selected;
  row.classList.toggle("is-selected",active);
  row.querySelector(".directory-name")?.setAttribute("aria-expanded",String(active))
 });
}
function closeOverlay(animate=false){
 const focus=dialogFocus,dock=directoryDock();releaseDirectoryAutosave();dialogFocus=null;busy=false;document.body.style.overflow="";
 if(animate&&dock){
  dock.classList.add("is-closing");dock.setAttribute("aria-hidden","true");dock.inert=true;
  setTimeout(()=>{if(dock.parentNode===overlay&&dock.classList.contains("is-closing"))dock.remove()},240);
 }else overlay.innerHTML="";
 syncDirectorySelection();
 if(focus?.isConnected&&typeof focus.focus==="function")focus.focus({preventScroll:true})
}
function dismissOverlay(animate=false){
 if(busy)return;
 const ctx=activeDirectoryAutosave();
 if(ctx&&!ctx.discarded&&directoryAutosavePending(ctx)){void prepareDirectoryLeave(ctx).then(ok=>{if(ok&&activeDirectoryAutosave()===ctx)closeOverlay(animate)});return}
 const form=$("#dialog-form",overlay);if(!ctx&&form?.dataset.dirty==="true"&&!confirm("Discard your unsaved changes?"))return;
 closeOverlay(animate)
}
function openOverlay(title,sub,body,footer="",form=false,modal=false,dialogIcon="clipboard",dock=false){
 closeContactWorkflowMenu();closeThreadAssignmentMenu();closeAnnotationCommands();
 if(!overlay.innerHTML||$(".directory-dock.is-closing",overlay)||dock&&directoryDock())dialogFocus=document.activeElement;
 releaseDirectoryAutosave();
 const wide=modal==="record",box=modal?"div":"aside",cls=modal?"modal "+(wide?"record-modal":"compact-modal"):"drawer";
 overlay.innerHTML='<div class="overlay'+(dock?' directory-dock':'')+'" '+(dock?'':'data-backdrop="true"')+'><'+box+' class="'+cls+'" '+(dock?'role="complementary"':'role="dialog" aria-modal="true"')+' aria-label="'+esc(title)+'"><header class="drawer-header"><span class="dialog-heading-icon">'+ic(dialogIcon)+'</span><div class="dialog-heading"><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':"")+'</div><button type="button" class="icon-btn dialog-close" data-action="close" title="Close" aria-label="Close dialog">'+ic("close")+'</button></header>'+(form?'<form id="dialog-form">':"")+'<div class="drawer-body"><div class="alert" role="alert"></div>'+body+'</div>'+(footer?'<footer class="drawer-footer">'+(form?'<span class="dialog-footer-hint">* Required fields</span>':"")+'<div class="dialog-footer-actions">'+footer+'</div></footer>':"")+(form?'</form>':"")+'</'+box+'></div>';
 document.body.style.overflow=dock?"":"hidden";if(!dock)syncDirectorySelection();const opened=overlay.firstElementChild;
 setTimeout(()=>{if(overlay.firstElementChild!==opened||opened?.classList?.contains("is-closing"))return;const input=dock?$(".dialog-close",overlay):$("input:not([type=hidden]),textarea,select",overlay)||$(".dialog-close",overlay);if(input&&typeof input.focus==="function")input.focus({preventScroll:true})},50)
}
const cancel=()=>button("Cancel","close","","");
const submit=(label="Save record")=>'<button class="btn primary" type="submit">'+ic("check")+esc(label)+'</button>';
function stageTone(value){
 const stage=stageDisplay(value);
 if(["New Lead","In Progress"].includes(stage))return "blue";
 if(stage==="Client")return "green";
 if(stage==="Consultation Booked")return "purple";
 if(stage==="On Hold")return "gold";
 if(stage==="Lost Lead")return "red";
 return "gray";
}
function stageDisplay(value){
 const stage=LEAD_CONTACT_STAGE[value]||value;
 if(["Contacted","Intake Sent","Intake Completed","Consultation Booked"].includes(stage))return "In Progress";
 if(stage==="Completed")return "Client";
 return stage;
}
const COMPACT_CONTACT_STAGE_VALUES=["New Lead","On Hold","Contacted","Client","Closed","Lost Lead"];
const COMPACT_LEAD_STAGE_VALUES=["New enquiry","On hold","Contacted","Retained","Closed","Lost lead"];
function stageMenuValues(select){
 const available=Array.from(select.options).filter(o=>!o.disabled),has=v=>available.some(o=>o.value===v);
 const ordered=(has("New enquiry")?COMPACT_LEAD_STAGE_VALUES:COMPACT_CONTACT_STAGE_VALUES).filter(has);
 return select.dataset.filterStatus&&has("")?["",...ordered]:ordered;
}
function stageMenuCurrent(select,values){
 const current=select.value,group=stageDisplay(current);
 return values.find(v=>stageDisplay(v)===group)??current;
}
function stagePickerMarkup(native,current,label,variant="field",placeholder="Select stage",id=""){
 const displayed=current?stageDisplay(current):placeholder;
 return '<span class="stage-picker stage-picker-'+esc(variant)+'">'+native.replace("<select ",'<select data-stage-native="true" tabindex="-1" aria-hidden="true" ')+'<button type="button" '+(id?'id="'+esc(id)+'" ':'')+'class="stage-picker-trigger contact-workflow-control '+stageTone(current)+'" data-stage-picker="true" role="combobox" aria-label="'+esc(label)+'" aria-haspopup="listbox" aria-expanded="false"><span class="contact-workflow-dot" aria-hidden="true"></span><span class="contact-workflow-text">'+esc(displayed)+'</span><span class="contact-workflow-chevron" aria-hidden="true">'+ic("down")+'</span></button></span>';
}
function syncStagePicker(select){
 const wrap=select?.closest?.(".stage-picker"),trigger=wrap&&$("button[data-stage-picker]",wrap);if(!trigger)return;
 const option=select.selectedOptions?.[0],text=$(".contact-workflow-text",trigger);
 if(text)text.textContent=select.value?stageDisplay(select.value):option?.textContent||"Select stage";
 for(const color of ["blue","green","gold","purple","red","gray"])trigger.classList.toggle(color,color===stageTone(select.value));
 trigger.disabled=select.disabled;trigger.setAttribute("aria-busy",String(select.disabled));if(select.value)trigger.removeAttribute("aria-invalid");
}
function field(f,v){
 let id="f-"+f.key,base='id="'+esc(id)+'" name="'+esc(f.key)+'" '+(f.required?"required ":"");
 let html="";
 if(f.type==="select"||f.type==="staff"){
  let options=f.type==="staff"?[...new Set([state.user.name,...(state.users||[]).filter(u=>u.active).map(u=>u.name),...d("leads").map(x=>x.assigned).filter(Boolean),...d("tasks").map(x=>x.assigned).filter(Boolean)])]:f.options;
  if(v&&!options.includes(v))options=[v,...options];
  html='<select '+base+'><option value="">Select '+esc(f.label.toLowerCase())+'</option>'+options.map(o=>'<option '+(o===v?"selected":"")+' value="'+esc(o)+'">'+esc(f.key==="type"?contactTypeLabel(o):o)+'</option>').join("")+'</select>';
 }else if(f.type==="textarea"){html='<textarea '+base+' placeholder="'+esc(f.label)+'" maxlength="15000">'+esc(v)+'</textarea>'}
 else if(f.type==="contact"){html='<input '+base+' list="contact-list" value="'+esc(v)+'" placeholder="Select or enter a contact"><datalist id="contact-list">'+[...new Set([...d("contacts"),...d("leads")].map(r=>r.name))].sort().map(n=>'<option value="'+esc(n)+'"></option>').join("")+'</datalist>'}
 else {html='<input '+base+' type="'+esc(f.type)+'" value="'+esc(v)+'" '+(f.type==="number"?'min="0" step="any" ':"")+'placeholder="'+esc(f.label)+'">'}
 const stageField=f.type==="select"&&(f.key==="stage"||f.label==="Pipeline stage");
 if(stageField)html=stagePickerMarkup(html,v,"Select "+f.label.toLowerCase(),"field","Select "+f.label.toLowerCase(),id+"-picker");
 return '<div class="field '+(f.type==="textarea"||f.full?"full":"")+'"><label for="'+esc(stageField?id+"-picker":id)+'">'+esc(f.label)+(f.required?' <span>*</span>':"")+'</label>'+html+'</div>';
}
function defaults(kind){const s=state.settings;return {
 leads:{status:"New enquiry",priority:"Medium",source:"Website",assigned:state.user.name},
 contacts:{type:"Prospective client",status:"Open",stage:"New Lead"},
 conversations:{channel:"Email",direction:"Outbound",status:"Logged",date:today()},
 calls:{direction:"Outbound",status:"No answer",duration:0,date:today(),time:new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date())},
 intakes:{status:"Not sent"},appointments:{date:today(),time:s.office_start,duration:s.consultation_duration,fee:s.consultation_fee,status:"Scheduled",location:"Online"},
 tasks:{date:"",status:"To do",priority:"Normal",assigned:state.user.name},
 payments:{amount:s.consultation_fee,description:"Initial consultation",date:today(),status:"Pending",method:"Bank transfer"},
 matters:{status:"Open",date:today(),assigned:state.user.name}
 }[kind]||{}}
function formObject(form){return Object.fromEntries(new FormData(form).entries())}
function record(kind,id){return d(kind).find(r=>String(r.id)===String(id))}
function recordFields(kind,rec){
 const groups={
  leads:[["Contact details",["name","email","phone"]],["Enquiry details",["source","service","status"]],["Follow-up & assignment",["priority","assigned","next_followup","tags","notes"]]],
  contacts:[["Contact details",["name","phone","email","stage"]],["Client information",["service","tags"]],["Notes",["notes"]]],
  tasks:[["Task details",["title","contact","notes"]],["Assignment & deadline",["assigned","date","priority","status"]]],
  appointments:[["Consultation details",["contact","service","location"]],["Date, time & fee",["date","time","duration","fee","status"]],["Notes",["notes"]]],
  calls:[["Call details",["contact","phone","direction","status"]],["Timing & follow-up",["date","time","duration","followup_status","next_followup","notes","summary"]]],
  conversations:[["Communication details",["contact","channel","direction","recipient","subject","date","status"]],["Message",["message"]]],
  intakes:[["Intake details",["contact","service","status","sent_date","completed_date"]],["Notes",["notes"]]],
  payments:[["Payment details",["contact","description","amount","date","status","method","reference"]],["Notes",["notes"]]],
  matters:[["Matter details",["title","contact","reference","service","status","assigned","date"]],["Notes",["notes"]]]
 }[kind]||[["Details",definitions[kind].fields.map(f=>f.key)]];
 return groups.map(([title,keys])=>'<section class="dialog-form-section"><h3>'+esc(title)+'</h3><div class="form-grid">'+keys.map(key=>{const f=definitions[kind].fields.find(x=>x.key===key);return f?field({...f,full:["title","subject","description","location","tags"].includes(key)},rec[key]??""):""}).join("")+'</div></section>').join("")
}

function internalAnnotationEditor(r){
 if(!r||!noteRecord(r)||busy)return;
 const composer=page==="conversations"?captureIntakeComposer():null,thread=selectedThread;
 const input=field({...F("message","Description","textarea",true),full:true},r.message||"");
 openOverlay("Edit annotation",r.contact||"",'<div class="annotation-edit-body">'+input+'</div>',cancel()+submit("Save changes"),true,"record","note");
 $("#dialog-form").addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;
  const message=String(formObject(e.target).message||"").trim();if(!message){errorMessage("Enter a note description.");return}
  setBusy(true);
  try{
   const response=await api("records/conversations/"+r.id,"PUT",{message});
   const saved=applyAcknowledgedRecord("conversations",response);
   if(saved){closeOverlay();if(page==="conversations")paintSavedConversation(saved.contact);else if(page==="contacts")renderResults("contacts");else render()}
   else{await refresh();closeOverlay();render();if(page==="conversations"&&selectedThread===thread&&composer)restoreIntakeComposer(composer)}
   toast(response?.solicitorUpdated?"Annotation updated · sent to Melissa":"Annotation updated")
  }catch(err){errorMessage(err.message||"Could not update annotation.");setBusy(false)}
 });
}

function editor(kind,id=null,pre={},options={}){
 const def=definitions[kind],existing=id?record(kind,id):null, rec={...defaults(kind),...existing,...pre};
 if(kind==="conversations"&&existing&&noteRecord(existing)){internalAnnotationEditor(existing);return}
 if(kind==="contacts"&&existing)rec.stage=contactStage(existing);
 if(existing?.status==="Sent"&&kind==="conversations"){detail(kind,id);return}
 let body=recordFields(kind,rec);
 if(kind==="tasks"){
 const taskField=(key,full=false)=>{const f=def.fields.find(x=>x.key===key);return f?field({...f,full},rec[key]??""):""};
 body='<div class="quick-task-editor" style="display:grid;gap:16px"><div style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid rgba(128,128,128,.2);border-radius:10px">'+avatar(rec.contact||"Task")+'<div style="flex:1;min-width:0"><strong>'+esc(rec.contact||"Unlinked task")+'</strong><div style="font-size:12px;opacity:.7">Linked contact · Tasks</div></div>'+ic("link")+'</div><div class="form-grid">'+taskField("title",true)+taskField("contact",true)+taskField("notes",true)+'</div><div style="border-top:1px solid rgba(128,128,128,.2);padding-top:14px"><div class="form-grid">'+taskField("assigned")+taskField("date")+taskField("priority")+taskField("status")+'</div></div><div style="font-size:12px;opacity:.75;display:flex;align-items:center;gap:6px">'+ic("link")+' Tasks appear in the Tasks workspace and the linked conversation.</div></div>';
 }
 if(kind==="conversations")body+='<div class="section-note">Saving logs a communication in the CRM. It does not deliver an email, SMS or WhatsApp message. '+(state.smtp&&!state.demo?"Use Send email to deliver through the configured SMTP service.":"")+'</div>';
 if(kind==="appointments")body+='<div class="section-note">Consultations use Sydney time. The system checks for overlapping bookings within office hours.</div>';
 const send=kind==="conversations"&&!existing&&state.smtp&&!state.demo?'<button type="button" class="btn dark" data-action="send-email">'+ic("inbox")+'Send email</button>':"";
 openOverlay((existing?"Edit ":"New ")+def.singular.toLowerCase(),existing?"Update the record details.":"",body,cancel()+send+submit(existing?"Save changes":"Create "+def.singular.toLowerCase()),true,"record",def.icon);
 if(kind==="tasks"){const panel=$("#dialog-form")?.closest('[role="dialog"]');if(panel){panel.style.width="min(520px, calc(100vw - 24px))";panel.style.maxWidth="520px";panel.style.borderRadius="16px"}const notes=$("#f-notes");if(notes){notes.style.minHeight="64px";notes.style.height="64px"}}
 $("#dialog-form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;setBusy(true);try{const payload=formObject(e.target);if(kind==="calls"&&["Finished","Not to proceed"].includes(payload.followup_status))payload.next_followup="";const response=await api("records/"+kind+(id?"/"+id:""),id?"PUT":"POST",payload);await refresh();if(page==="conversations"&&(kind==="conversations"||kind==="contacts"&&!existing)){selectedThread=String(kind==="contacts"?payload.name:payload.contact).trim();threadMobileOpen=true;threadComposeMode="Note";threadQuery="";threadChannel="All"}if(kind==="calls"){dialLaunched=false;if(page==="conversations"){selectedThread=payload.contact;threadMobileOpen=true;threadQuery="";threadChannel="All"}if(options.browserCall)phoneController?.clearCall()}closeOverlay();render();toast(response?.solicitorUpdated?(kind==="calls"?"Call outcome saved · sent to Melissa":"Annotation saved · sent to Melissa"):existing?"Record updated":"Record created")}catch(e){errorMessage(e.message);setBusy(false)}});
}
function detail(kind,id){
 if(kind==="contacts"){openContactDirectoryProfile(id);return}
 const r=record(kind,id);if(!r)return;if(kind==="leads")markLeadNotificationsRead(kind,id);const def=definitions[kind];const name=r.name||r.contact||r.title||def.singular;let body='<div class="quick-profile">'+(r.status?pill(r.status):"")+(r.priority?pill(r.priority):"")+'</div><div class="form-grid">'+def.fields.map(f=>'<div class="field '+(f.type==="textarea"?"full":"")+'"><label>'+esc(kind==="calls"&&f.key==="duration"?"Call duration":f.label)+'</label><div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;min-height:23px">'+esc(kind==="calls"&&f.key==="duration"?timelineCallDuration(r):kind==="contacts"&&f.key==="type"?contactTypeLabel(r[f.key]):displayPlain(f.key,r[f.key]))+'</div></div>').join("")+'</div>';
 if(["leads","contacts"].includes(kind)){
  const fn=r.name;
  body+='<div class="profile-actions"><h3>Quick actions</h3><div class="btn-group">'+button("Dial contact","dial-from","phone","primary",'data-name="'+esc(fn)+'" data-phone="'+esc(r.phone||"")+'"')+button("Log call","related","phone","",'data-kind="calls" data-name="'+esc(fn)+'" data-phone="'+esc(r.phone||"")+'"')+button("Log message","related","inbox","",'data-kind="conversations" data-name="'+esc(fn)+'" data-email="'+esc(r.email||"")+'"')+button("Book consultation","related","calendar","",'data-kind="appointments" data-name="'+esc(fn)+'" data-service="'+esc(r.service||"")+'"')+button("Add follow-up","related","tasks","",'data-kind="tasks" data-name="'+esc(fn)+'"')+button("Track intake","related","clipboard","",'data-kind="intakes" data-name="'+esc(fn)+'" data-service="'+esc(r.service||"")+'"')+(kind==="leads"?button("Create contact","related","users","",'data-kind="contacts" data-name="'+esc(fn)+'" data-phone="'+esc(r.phone||"")+'" data-email="'+esc(r.email||"")+'" data-service="'+esc(r.service||"")+'"'):"")+'</div></div>';
  const related=[...d("calls").filter(x=>x.contact===fn).map(x=>({kind:"calls",r:x,label:x.status+" call",date:x.date})),...d("conversations").filter(x=>x.contact===fn).map(x=>({kind:"conversations",r:x,label:x.subject||x.channel,date:x.date})),...d("appointments").filter(x=>x.contact===fn).map(x=>({kind:"appointments",r:x,label:"Consultation · "+x.status,date:x.date})),...d("tasks").filter(x=>x.contact===fn).map(x=>({kind:"tasks",r:x,label:x.title,date:x.date}))].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  body+='<div class="profile-actions"><h3>Communication & activity history</h3>'+ (related.length?related.map(x=>'<button class="record-row" data-action="detail" data-kind="'+x.kind+'" data-id="'+esc(x.r.id)+'">'+ic(definitions[x.kind].icon)+'<div class="record-main"><strong>'+esc(x.label)+'</strong><small>'+esc(fmtDate(x.date))+'</small></div>'+ic("chevron")+'</button>').join(""):empty("No linked activity","Calls and other linked records will appear here."))+'</div>';
 }
 if(kind==="intakes"&&state.settings.intake_url)body+='<div class="profile-actions"><a class="btn" href="'+esc(state.settings.intake_url)+'" target="_blank" rel="noopener noreferrer">'+ic("external")+'Open intake form</a></div>';
 if(kind==="tasks"&&r.contact&&canNavigate("conversations"))body+='<div class="profile-actions">'+taskContactLink(r,true)+'</div>';
 if(kind==="tasks")body+='<div class="profile-actions task-detail-attribution"><h3>Task ownership</h3>'+taskAttribution(r)+'</div>';
 if(kind==="leads"&&r.assigned_by)body+='<div class="assigned-origin">'+ic("users")+'<span>Assigned by <strong>'+esc(r.assigned_by)+'</strong></span></div>';
 const finishedTask=kind==="tasks"&&doneTask(r),locked=kind==="conversations"&&r.status==="Sent"||finishedTask;
 openOverlay(name,def.singular,body,(state.user.role==="Owner"&&!finishedTask?button("Delete","delete","trash","danger",'data-kind="'+kind+'" data-id="'+esc(id)+'"'):"")+button("Close","close")+(locked?"":button("Edit record","edit","edit","primary",'data-kind="'+kind+'" data-id="'+esc(id)+'"')));
}
function displayPlain(k,v){if(v===undefined||v===null||v==="")return "—";if(k==="amount"||k==="fee")return money(v);if(k==="duration")return v+" min";if(k==="time")return fmtTime(v);if(k==="date"||k.endsWith("_date")||k==="next_followup")return fmtDate(v);return String(v)}
function cell(kind,k,r){let v=r[k];if(kind==="tasks"&&k==="contact"&&v)return taskContactLink(r,true);if(["status","priority","type","followup_status"].includes(k))return pill(v);if(["name","contact","title"].includes(k)){let task=kind==="tasks"&&k==="title";return '<div class="name-cell">'+(task?'<button class="task-check '+(doneTask(r)?"done":"")+'" data-action="toggle-task" data-id="'+esc(r.id)+'" title="Toggle completion">'+(doneTask(r)?ic("check"):"")+'</button>':avatar(v))+esc(v||"—")+'</div>'} if(k==="email"||k==="phone")return esc(v||"—");if(kind==="calls"&&k==="duration")return esc(timelineCallDuration(r));return esc(displayPlain(k,v))}
const labels={name:"Name",title:"Title",contact:"Contact",service:"Area of law",next_followup:"Next follow-up",followup_status:"Follow-up decision",date:"Date",sent_date:"Sent date",completed_date:"Completed date",fee:"Fee (AUD)",duration:"Duration",reference:"Reference"};
function currentFilter(kind){return filters[kind]??{query:"",status:"",quick:kind==="contacts"?"New Lead":"All"}}
function filtered(kind){let f=currentFilter(kind),q=f.query.toLowerCase().trim();if(kind==="contacts")return directoryRows().filter(r=>{const stage=contactStage(r);return (!f.status||stageDisplay(stage)===stageDisplay(f.status))&&matchesLeadTab(stage,f.quick)&&(!q||stage.toLowerCase().includes(q)||stageDisplay(stage).toLowerCase().includes(q)||contactTypeLabel(r.type).toLowerCase().includes(q)||Object.entries(r).some(([k,v])=>k!=="id"&&String(v).toLowerCase().includes(q)))});return d(kind).filter(r=>(!f.status||r.status===f.status||r.type===f.status||r.direction===f.status)&&(!f.quick||f.quick==="All"||f.quick==="Mine"&&assignedToMe(r)||kind==="calls"&&f.quick==="Today"&&r.date===today()||f.quick==="Due today"&&!doneTask(r)&&r.date===today()||f.quick==="Overdue"&&!doneTask(r)&&r.date&&r.date<today()||f.quick==="Completed"&&doneTask(r)||f.quick===r.type||f.quick===r.status||f.quick===r.direction||kind==="calls"&&f.quick==="Voicemail"&&["Left voicemail","Voicemail full"].includes(r.status))&&(!q||kind==="contacts"&&contactTypeLabel(r.type).toLowerCase().includes(q)||Object.entries(r).some(([k,v])=>k!=="id"&&String(v).toLowerCase().includes(q))))}
function toolbar(kind,more=""){
 const f=currentFilter(kind),def=definitions[kind],options=kind==="contacts"?CONTACT_STAGES:def.fields.find(x=>x.key==="status"||x.key==="type")?.options||[];
 const stages=kind==="contacts"||kind==="leads",label=stages?"Filter stage":"Filter status",placeholder=stages?"All stages":"All statuses";
 const native='<select aria-label="'+label+'" data-filter-status="'+kind+'"><option value="">'+placeholder+'</option>'+options.map(s=>'<option '+(f.status===s?"selected":"")+'>'+esc(s)+'</option>').join("")+'</select>';
 const filter=options.length?stages?stagePickerMarkup(native,f.status,label,"filter",placeholder):'<label class="filterbox">'+ic("filter")+native+'</label>':"";
 return '<div class="toolbar"><div class="toolbar-left"><label class="filterbox">'+ic("search")+'<input aria-label="Search '+esc(def.title)+'" data-filter="'+kind+'" value="'+esc(f.query)+'" placeholder="Search records..."></label>'+filter+'</div><div class="toolbar-right">'+more+button("Export CSV","export","download","small",'data-kind="'+kind+'"')+'</div></div>'
}

function contactDirectoryActivity(name){
 const activities=workspaceActivity(name);
 for(const kind of ["payments","matters"]){
  for(const r of matching(kind,name))activities.push({kind,r,icon:definitions[kind].icon,title:kind==="payments"?"Payment · "+r.status:"Matter · "+r.title,sub:r.description||r.status||""});
 }
 return activities.map(a=>{
  const r=a.r;
  let entry=timelineEntry(a.kind,r,["calls","conversations"].includes(a.kind)?null:a);
  // A scheduled date is not a completed activity; use when it was actually recorded.
  if(!["calls","conversations"].includes(a.kind)){
   const actual=[r.created,r.updated].filter(Boolean).sort().at(-1);
   if(actual)entry=timelineEntry(a.kind,{...r,created:actual},a);
  }
  return {...a,entry,label:a.title.endsWith(" · "+name)?a.title.slice(0,-name.length-3):a.title};
 }).sort((a,b)=>b.entry.key.localeCompare(a.entry.key)||String(b.r.created||"").localeCompare(String(a.r.created||"")));
}

function directoryActivityDescription(a){
 const r=a?.r||{},clean=v=>String(v??"").trim();
 if(!a)return "";
 if(a.kind==="conversations"){
  if(noteRecord(r))return clean(r.message)||"Internal note";
  return clean(r.subject)||clean(r.message)||a.label;
 }
 if(a.kind==="calls"){
  const notes=clean(r.notes).replace(/^Browser call duration:\s*\d+:\d{2}(?::\d{2})?\.\s*/i,"").trim();
  return notes||[a.label,clean(r.status)].filter(Boolean).join(" · ");
 }
 if(["intakes","appointments","tasks","matters","leads"].includes(a.kind))return clean(r.notes)||clean(r.title)||a.label;
 if(a.kind==="payments")return clean(r.description)||a.label;
 return a.label||""
}
function directoryActivityPreview(a){
 const description=directoryActivityDescription(a),isAnnotation=a.kind==="conversations"&&noteRecord(a.r),action=isAnnotation?"edit":"detail";
 return '<button type="button" class="directory-activity-preview" data-action="'+action+'" data-kind="'+esc(a.kind)+'" data-id="'+esc(a.r.id)+'" title="'+esc(description)+'" aria-label="'+esc((isAnnotation?"Edit annotation: ":"View activity: ")+description)+'"><span class="directory-activity-icon">'+ic(a.icon)+'</span><span class="directory-activity-text"><strong>'+esc(description)+'</strong>'+directoryActivityRelativeMarkup(a)+'</span><span class="directory-activity-edit" aria-hidden="true">'+ic(isAnnotation?"edit":"chevron")+'</span></button>'
}

function directoryActivityDate(a){return a?.entry?.day?fmtDate(a.entry.day):"Date not recorded"}

const CONTACT_WORKFLOW_STATUSES=["Open","Pending","On hold","Solved","Closed"];
const contactWorkflowSaving=new Set(),contactWorkflowPending=new Map();
let contactWorkflowMenu=null;
function contactWorkflowControl(r,where="table"){
 const current=String(contactWorkflowPending.get(String(r.id))??r.status??""),pending=contactWorkflowSaving.has(String(r.id)),color=statusColor(current);
 return '<button type="button" class="contact-workflow-control contact-workflow-'+esc(where)+' '+esc(color)+(pending?" is-saving":"")+'" role="combobox" aria-label="Change status for '+esc(r.name)+'" aria-haspopup="listbox" aria-expanded="false" data-contact-workflow="'+esc(r.id)+'" value="'+esc(current)+'" '+(pending?"disabled":"")+'><span class="contact-workflow-dot" aria-hidden="true"></span><span class="contact-workflow-text">'+esc(current||"Not set")+'</span><span class="contact-workflow-chevron" aria-hidden="true">'+ic("down")+'</span></button>'
}
function workflowMenuMarkup(current,values=["",...CONTACT_WORKFLOW_STATUSES],priority=false,stageSelect=null){
 if(stageSelect){
  const label=stageSelect.dataset.filterStatus?"Filter by stage":"Choose stage",opts=new Map(Array.from(stageSelect.options).map(o=>[o.value,o.textContent]));
  return '<div class="workflow-menu-heading">'+label+'</div><div id="contact-workflow-options" class="workflow-menu-list" role="listbox" aria-label="'+label+'">'+values.map((v,i)=>'<button type="button" tabindex="-1" class="workflow-menu-option '+stageTone(v)+'" id="workflow-option-'+i+'" data-workflow-option="'+esc(v)+'" role="option" aria-selected="'+(v===current)+'"><span class="workflow-option-dot"></span><span class="workflow-option-label">'+esc(v?stageDisplay(v):opts.get(v)||"All stages")+'</span>'+(v===current?'<span class="workflow-option-check">'+ic("check")+'</span>':"")+'</button>').join("")+'</div>';
 }
 return '<div class="workflow-menu-heading">'+(priority?"Change priority":"Change status")+'</div><div id="contact-workflow-options" class="workflow-menu-list" role="listbox" aria-label="'+(priority?"Client priority":"Contact status")+'">'+values.map((s,i)=>'<button type="button" tabindex="-1" class="workflow-menu-option '+(priority?priorityColor(s):statusColor(s))+'" id="workflow-option-'+i+'" data-workflow-option="'+esc(s)+'" role="option" aria-selected="'+(s===current)+'"><span class="workflow-option-dot"></span><span class="workflow-option-label">'+esc(s||"Not set")+'</span>'+(s===current?'<span class="workflow-option-check">'+ic("check")+'</span>':"")+'</button>').join("")+'</div>'
}
function closeContactWorkflowMenu(focus=false){
 const m=contactWorkflowMenu;if(!m)return;contactWorkflowMenu=null;
 m.trigger.setAttribute("aria-expanded","false");m.trigger.removeAttribute("aria-controls");m.trigger.removeAttribute("aria-activedescendant");m.panel.remove();
 if(focus&&m.trigger.isConnected)m.trigger.focus({preventScroll:true})
}
function positionContactWorkflowMenu(){
 const m=contactWorkflowMenu;if(!m)return;
 if(!m.trigger.isConnected||m.trigger.disabled){closeContactWorkflowMenu();return}
 const rect=m.trigger.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight,gap=7,margin=9;
 if(!rect.width||rect.bottom<margin||rect.top>h-margin){closeContactWorkflowMenu();return}
 const width=Math.min(m.stageSelect?Math.max(220,Math.min(320,rect.width)):214,w-2*margin),below=h-rect.bottom-gap-margin,above=rect.top-gap-margin,down=below>=230||below>=above;
 m.panel.style.width=width+"px";m.panel.style.left=Math.max(margin,Math.min(rect.left,w-width-margin))+"px";
 m.panel.style.maxHeight=Math.max(90,Math.min(m.stageSelect?430:300,down?below:above))+"px";
 const height=m.panel.getBoundingClientRect().height;
 m.panel.style.top=Math.max(margin,Math.min(h-height-margin,down?rect.bottom+gap:rect.top-height-gap))+"px";
 m.panel.dataset.placement=down?"below":"above"
}
function setWorkflowActive(index,scroll=false){
 const m=contactWorkflowMenu;if(!m)return;
 const options=$$(".workflow-menu-option",m.panel);if(!options.length)return;
 m.index=(index+options.length)%options.length;
 options.forEach((option,i)=>option.classList.toggle("is-active",i===m.index));
 m.trigger.setAttribute("aria-activedescendant",options[m.index].id);
 if(scroll)options[m.index].scrollIntoView?.({block:"nearest"})
}
function selectWorkflowOption(value){
 const m=contactWorkflowMenu;if(!m||!m.values.includes(value))return;
 const trigger=m.trigger,priority=m.priority,stageSelect=m.stageSelect;closeContactWorkflowMenu(true);
 if(stageSelect){if(stageSelect.disabled||stageDisplay(stageSelect.value)===stageDisplay(value))return;stageSelect.value=value;syncStagePicker(stageSelect);stageSelect.dispatchEvent(new Event("change",{bubbles:true}));return}
 trigger.value=value;if(priority)void changeThreadPriority(trigger);else void changeContactWorkflow(trigger)
}
function openContactWorkflowMenu(trigger){
 if(!trigger||trigger.disabled||!state)return;
 if(contactWorkflowMenu?.trigger===trigger){closeContactWorkflowMenu(true);return}
 closeAnnotationCommands();closeContactWorkflowMenu();closeThreadAssignmentMenu();
 const priority=!!trigger.dataset.threadPriority,kind=priority?trigger.dataset.threadPriority:"contacts",id=priority?trigger.dataset.recordId:trigger.dataset.contactWorkflow;
 const stageSelect=trigger.dataset.stagePicker?trigger.closest(".stage-picker")?.querySelector("select[data-stage-native]"):null;
 const r=stageSelect?null:record(kind,id);if(!stageSelect&&!r||stageSelect?.disabled)return;
 const values=stageSelect?stageMenuValues(stageSelect):priority?priorityValues(kind):["",...CONTACT_WORKFLOW_STATUSES],current=stageSelect?stageMenuCurrent(stageSelect,values):priority?normalizedPriority(r.priority):String(r.status||""),panel=document.createElement("div");
 if(!values.length)return;
 panel.className="contact-workflow-menu"+(priority?" thread-priority-menu":"")+(stageSelect?" stage-choice-menu":"");panel.id="contact-workflow-menu";panel.innerHTML=workflowMenuMarkup(current,values,priority,stageSelect);
 panel.addEventListener("mousedown",e=>{if(e.target.closest?.(".workflow-menu-option"))e.preventDefault()});
 panel.addEventListener("click",e=>{const option=e.target.closest?.("[data-workflow-option]");if(option){e.preventDefault();e.stopPropagation();selectWorkflowOption(option.dataset.workflowOption)}});
 document.body.appendChild(panel);contactWorkflowMenu={trigger,panel,priority,stageSelect,values,index:Math.max(0,values.indexOf(current))};
 trigger.setAttribute("aria-controls","contact-workflow-options");trigger.setAttribute("aria-expanded","true");
 positionContactWorkflowMenu();setWorkflowActive(contactWorkflowMenu?.index||0)
}
function contactWorkflowKeydown(e){
 const trigger=e.target.closest?.("button[data-contact-workflow],button[data-thread-priority],button[data-stage-picker]"),m=contactWorkflowMenu;
 if(!trigger||e.isComposing)return false;
 if(m?.trigger!==trigger){
  if(["Enter"," ","ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();openContactWorkflowMenu(trigger);return true}
  return false
 }
 if(e.key==="Escape"){e.preventDefault();closeContactWorkflowMenu(true);return true}
 if(e.key==="Tab"){closeContactWorkflowMenu();return false}
 if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){e.preventDefault();setWorkflowActive(e.key==="Home"?0:e.key==="End"?m.values.length-1:m.index+(e.key==="ArrowDown"?1:-1),true);return true}
 if(["Enter"," "].includes(e.key)){e.preventDefault();selectWorkflowOption(m.values[m.index]);return true}
 if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const idx=m.values.findIndex(v=>(v||"Not set").toLowerCase().startsWith(e.key.toLowerCase()));if(idx>=0){e.preventDefault();setWorkflowActive(idx,true);return true}}
 return false
}


const threadAssignmentSaving=new Set(),threadAssignmentPending=new Map();
let threadAssignmentMenu=null;
function threadAssigneeRecord(t){
 if(!t)return null;
 const lead=t.lead?.id?t.lead:d("leads").find(r=>r.name===t.name);
 if(lead?.id)return {kind:"leads",r:lead};
 const contact=d("contacts").find(r=>r.name===t.name);
 return contact?.id?{kind:"contacts",r:contact}:null
}
function assignmentMembers(){return activeAssignees().filter(u=>u.id&&u.name)}
function assignmentChoice(r){
 const members=assignmentMembers(),uid=String(r.assigned_uid||""),name=String(r.assigned||"");
 const matches=members.filter(u=>u.name===name||String(u.email||"").toLowerCase()===name.toLowerCase());
 return uid&&members.some(u=>String(u.id)===uid)?uid:!uid&&name&&matches.length===1?String(matches[0].id):uid||name?"__current__":""
}
function assignmentPresentation(kind,r){
 const key=kind+":"+r.id,pending=threadAssignmentPending.get(key),uid=pending?pending.uid:assignmentChoice(r),member=assignmentMembers().find(u=>String(u.id)===uid),name=pending?pending.name:member?.name||r.assigned||"";
 return {uid,name,pending:threadAssignmentSaving.has(key)}
}
function assignmentAvatar(name){
 return name?nameAvatar(name,"assignee-avatar"):'<span class="assignee-avatar assignee-empty">'+ic("users")+'</span>'
}
function assignmentButtonContent(v,where="header"){
 return assignmentAvatar(v.name)+'<span class="assignee-button-copy">'+(where==="header"?'<span class="assignee-button-label">Assigned to</span>':"")+'<span class="assignee-button-name">'+esc(v.name||"Unassigned")+'</span></span><span class="assignee-button-end">'+(v.pending?'<span class="assignee-saving-spinner" aria-hidden="true"></span>':ic("down"))+'</span>'
}
function threadAssignmentControl(t,where="header"){
 const target=threadAssigneeRecord(t);if(!target)return "";
 const {kind,r}=target,v=assignmentPresentation(kind,r);
 return '<button type="button" class="thread-assignee-control thread-assignee-'+where+(v.pending?' is-saving':'')+'" aria-label="Assigned to '+esc(v.name||"Unassigned")+'" title="Assigned to: '+esc(v.name||"Unassigned")+'" aria-haspopup="dialog" aria-expanded="false" data-thread-assignee="'+kind+'" data-record-id="'+esc(r.id)+'" value="'+esc(v.uid)+'" '+(v.pending?'disabled aria-busy="true"':'')+'>'+assignmentButtonContent(v,where)+'</button>'
}
function assignmentMenuChoices(r,query=""){
 const members=assignmentMembers(),selected=assignmentChoice(r),q=String(query||"").trim().toLowerCase();
 const options=[{uid:"",name:"Unassigned",detail:"No assigned team member"},...members.map(u=>({uid:String(u.id),name:u.name,detail:u.role||"Team member",email:u.email||""}))];
 if(selected==="__current__")options.splice(1,0,{uid:"__current__",name:r.assigned||"Assigned member",detail:"Current assignment",disabled:true});
 return options.filter(u=>!q||[u.name,u.detail,u.email].some(v=>String(v||"").toLowerCase().includes(q)))
}
function assignmentMenuRows(r,query=""){
 const selected=assignmentChoice(r),choices=assignmentMenuChoices(r,query);
 return choices.length?choices.map((u,i)=>'<button type="button" tabindex="-1" id="assignment-option-'+i+'" class="assignment-menu-option" data-assignment-option="'+esc(u.uid)+'" role="option" aria-selected="'+(u.uid===selected)+'" '+(u.disabled?'disabled':'')+'>'+assignmentAvatar(u.uid?u.name:"")+'<span class="assignment-option-copy"><strong>'+esc(u.name)+'</strong><small>'+esc(u.detail)+'</small></span>'+(u.uid===selected?'<span class="assignment-option-check">'+ic("check")+'</span>':"")+'</button>').join(""):'<div class="assignment-menu-empty">No matching team members</div>'
}
function closeThreadAssignmentMenu(focus=false){
 const m=threadAssignmentMenu;if(!m)return;threadAssignmentMenu=null;
 m.trigger.setAttribute("aria-expanded","false");m.trigger.removeAttribute("aria-controls");m.panel.remove();
 if(focus&&m.trigger.isConnected)m.trigger.focus({preventScroll:true})
}
function positionThreadAssignmentMenu(){
 const m=threadAssignmentMenu;if(!m)return;
 if(!m.trigger.isConnected||m.trigger.disabled){closeThreadAssignmentMenu();return}
 const rect=m.trigger.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight,margin=10,gap=7;
 if(!rect.width||rect.bottom<margin||rect.top>h-margin){closeThreadAssignmentMenu();return}
 const width=Math.min(286,w-margin*2),below=h-rect.bottom-gap-margin,above=rect.top-gap-margin,down=below>=310||below>=above;
 m.panel.style.width=width+"px";m.panel.style.left=Math.max(margin,Math.min(rect.right-width,w-width-margin))+"px";
 m.panel.style.maxHeight=Math.max(124,Math.min(360,down?below:above))+"px";
 const height=m.panel.getBoundingClientRect().height;
 m.panel.style.top=Math.max(margin,Math.min(h-height-margin,down?rect.bottom+gap:rect.top-height-gap))+"px";
}
function assignmentMenuActive(index,scroll=false){
 const m=threadAssignmentMenu;if(!m)return;
 const rows=$$(".assignment-menu-option:not(:disabled)",m.panel);if(!rows.length){m.index=-1;m.input.removeAttribute("aria-activedescendant");return}
 m.index=(index+rows.length)%rows.length;rows.forEach((row,i)=>row.classList.toggle("is-active",i===m.index));
 m.input.setAttribute("aria-activedescendant",rows[m.index].id);if(scroll)rows[m.index].scrollIntoView?.({block:"nearest"})
}
function refreshAssignmentMenu(){
 const m=threadAssignmentMenu;if(!m)return;const r=state&&record(m.kind,m.id);if(!r){closeThreadAssignmentMenu();return}
 m.list.innerHTML=assignmentMenuRows(r,m.input.value);
 const rows=$$(".assignment-menu-option:not(:disabled)",m.panel),index=rows.findIndex(x=>x.dataset.assignmentOption===assignmentChoice(r));
 assignmentMenuActive(Math.max(0,index));positionThreadAssignmentMenu()
}
function chooseAssignmentOption(uid){
 const m=threadAssignmentMenu;if(!m||uid==="__current__")return;
 const trigger=m.trigger;closeThreadAssignmentMenu(true);trigger.value=uid;void changeThreadAssignment(trigger)
}
function openThreadAssignmentMenu(trigger){
 if(!state||!trigger||trigger.disabled)return;if(threadAssignmentMenu?.trigger===trigger){closeThreadAssignmentMenu(true);return}
 closeContactWorkflowMenu();closeAnnotationCommands();closeThreadAssignmentMenu();
 const kind=trigger.dataset.threadAssignee,id=trigger.dataset.recordId,r=record(kind,id);if(!r)return;
 const panel=document.createElement("div");panel.className="assignment-menu";panel.id="thread-assignment-menu";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Assign to team member");
 panel.innerHTML='<div class="assignment-menu-title">Assigned to</div><label class="assignment-menu-search">'+ic("search")+'<input role="combobox" aria-label="Search team members" aria-autocomplete="list" aria-expanded="true" aria-controls="assignment-menu-list" placeholder="Search team members…" autocomplete="off"></label><div class="assignment-menu-list" id="assignment-menu-list" role="listbox" aria-label="Team members"></div>';
 document.body.appendChild(panel);const input=$("input",panel),list=$("#assignment-menu-list",panel);if(!input||!list){panel.remove();return}
 threadAssignmentMenu={trigger,panel,input,list,kind,id,index:0};trigger.setAttribute("aria-expanded","true");trigger.setAttribute("aria-controls",panel.id);
 input.addEventListener("input",refreshAssignmentMenu);panel.addEventListener("mousedown",e=>{if(e.target.closest?.("[data-assignment-option]"))e.preventDefault()});
 panel.addEventListener("click",e=>{const option=e.target.closest?.("[data-assignment-option]");if(option&&!option.disabled){e.preventDefault();e.stopPropagation();chooseAssignmentOption(option.dataset.assignmentOption)}});
 refreshAssignmentMenu();input.focus({preventScroll:true});
 if(state.user.role==="Owner")void loadDirectory()
}
function threadAssignmentKeydown(e){
 const trigger=e.target.closest?.("button[data-thread-assignee]"),m=threadAssignmentMenu;
 if(e.isComposing)return false;
 if(trigger&&(!m||m.trigger!==trigger)&&["Enter"," ","ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();openThreadAssignmentMenu(trigger);return true}
 if(!m||e.target!==m.input)return false;
 if(e.key==="Escape"){e.preventDefault();closeThreadAssignmentMenu(true);return true}
 if(e.key==="Tab"){closeThreadAssignmentMenu(true);return false}
 if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){e.preventDefault();const count=$$(".assignment-menu-option:not(:disabled)",m.panel).length;assignmentMenuActive(e.key==="Home"?0:e.key==="End"?count-1:m.index+(e.key==="ArrowDown"?1:-1),true);return true}
 if(e.key==="Enter"&&m.index>=0){e.preventDefault();const row=$$(".assignment-menu-option:not(:disabled)",m.panel)[m.index];if(row)chooseAssignmentOption(row.dataset.assignmentOption);return true}
 return false
}
function syncThreadAssignmentControls(){
 $$("button[data-thread-assignee]").forEach(el=>{
  const kind=el.dataset.threadAssignee,r=state&&record(kind,el.dataset.recordId);if(!r)return;
  const v=assignmentPresentation(kind,r);el.value=v.uid;el.innerHTML=assignmentButtonContent(v,el.classList.contains("thread-assignee-header")?"header":"profile");el.disabled=v.pending;el.classList.toggle("is-saving",v.pending);
  el.setAttribute("aria-label","Assigned to "+(v.name||"Unassigned"));el.setAttribute("title","Assigned to: "+(v.name||"Unassigned"));el.setAttribute("aria-busy",String(v.pending))
 });
 if(threadAssignmentMenu)refreshAssignmentMenu()
}
async function changeThreadAssignment(el){
 const kind=el.dataset.threadAssignee,id=String(el.dataset.recordId||""),r=state&&record(kind,id),key=kind+":"+id,uid=String(el.value||"");
 if(!r||!["contacts","leads"].includes(kind)||threadAssignmentSaving.has(key))return;
 const member=assignmentMembers().find(u=>String(u.id)===uid);
 if(uid&&!member){syncThreadAssignmentControls();return}
 if(uid===assignmentChoice(r))return;
 threadAssignmentSaving.add(key);threadAssignmentPending.set(key,{uid,name:member?.name||""});syncThreadAssignmentControls();
 try{
  const result=await api("records/"+kind+"/"+id+"/assignment","PUT",{uid});
  const current=state&&record(kind,id);if(current)Object.assign(current,{assigned:result.assigned,assigned_uid:result.assigned_uid,assigned_by:result.assigned_by,assigned_by_uid:result.assigned_by_uid});
  toast(uid?"Assignment updated":"Unassigned")
 }catch(err){toast(err.message||"Unable to update assignment.",true)}
 finally{threadAssignmentPending.delete(key);threadAssignmentSaving.delete(key);syncThreadAssignmentControls()}
}


const threadPriorityPending=new Map();
const priorityValues=kind=>kind==="leads"?LEAD_PRIORITIES:["",...LEAD_PRIORITIES];
function normalizedPriority(v){return v==="Normal"?"Medium":LEAD_PRIORITIES.includes(v)?v:""}
function priorityColor(v){return "priority-"+(normalizedPriority(v)||"unset").toLowerCase()}
function priorityButtonContent(value,where,pending){
 return '<span class="priority-flag" aria-hidden="true">'+ic("flag")+'</span><span class="priority-copy">'+(where==="header"?'<span class="priority-label">Priority</span>':"")+'<span class="priority-value">'+esc(value||"Not set")+'</span></span><span class="priority-chevron" aria-hidden="true">'+(pending?'<span class="assignee-saving-spinner"></span>':ic("down"))+'</span>'
}
function threadPriorityControl(t,where="header"){
 const target=threadAssigneeRecord(t);if(!target)return "";
 const {kind,r}=target,key=kind+":"+r.id,pending=threadPriorityPending.has(key),value=pending?threadPriorityPending.get(key):normalizedPriority(r.priority);
 return '<button type="button" class="contact-workflow-control thread-priority-control thread-priority-'+where+' '+priorityColor(value)+(pending?' is-saving':'')+'" role="combobox" aria-label="Priority: '+esc(value||"Not set")+'" title="Priority: '+esc(value||"Not set")+'" aria-haspopup="listbox" aria-expanded="false" data-thread-priority="'+kind+'" data-record-id="'+esc(r.id)+'" value="'+esc(value)+'" '+(pending?'disabled aria-busy="true"':'')+'>'+priorityButtonContent(value,where,pending)+'</button>'
}
function syncThreadPriorityControls(kind,id){
 const r=state&&record(kind,id);if(!r)return;
 const key=kind+":"+id,pending=threadPriorityPending.has(key),value=pending?threadPriorityPending.get(key):normalizedPriority(r.priority);
 $$("button[data-thread-priority]").forEach(el=>{
  if(el.dataset.threadPriority!==kind||el.dataset.recordId!==String(id))return;
  el.value=value;el.disabled=pending;el.classList.toggle("is-saving",pending);
  for(const color of ["low","medium","high","urgent","unset"])el.classList.toggle("priority-"+color,priorityColor(value)==="priority-"+color);
  el.innerHTML=priorityButtonContent(value,el.classList.contains("thread-priority-header")?"header":"profile",pending);
  el.setAttribute("aria-label","Priority: "+(value||"Not set"));el.setAttribute("title","Priority: "+(value||"Not set"));el.setAttribute("aria-busy",String(pending))
 });
 $$("[data-inbox-priority-id]").forEach(el=>{
  if(el.dataset.inboxPriorityKind===kind&&el.dataset.inboxPriorityId===String(id))syncInboxChip(el,value,"Priority",priorityColor(value),["priority-low","priority-medium","priority-high","priority-urgent","priority-unset"],"No priority")
 })
}
async function changeThreadPriority(el){
 const kind=el.dataset.threadPriority,id=String(el.dataset.recordId||""),r=state&&record(kind,id),key=kind+":"+id,value=String(el.value||"");
 if(!r||!["contacts","leads"].includes(kind)||threadPriorityPending.has(key)||!priorityValues(kind).includes(value))return;
 if(normalizedPriority(r.priority)===value)return;
 threadPriorityPending.set(key,value);syncThreadPriorityControls(kind,id);
 try{
  const response=await api("records/"+kind+"/"+id,"PUT",{priority:value});
  const latest=state&&record(kind,id);if(latest)latest.priority=response?.record?.priority??value;
  toast("Priority updated")
 }catch(err){toast(err.message||"Unable to save priority.",true)}
 finally{threadPriorityPending.delete(key);syncThreadPriorityControls(kind,id)}
}

function threadWorkflowControl(t){
 if(!t)return "";
 const r=threadStageRecord(t);
 if(r)return contactStageControl(r,"header");
 return '<button type="button" class="btn small thread-workflow-add" data-action="related" data-kind="contacts" data-name="'+esc(t.name)+'" data-phone="'+esc(t.p?.phone||"")+'" data-email="'+esc(t.p?.email||"")+'" title="Add a contact to enable stage editing">'+ic("userAdd")+' Add contact</button>'
}
function syncContactWorkflowControls(id,repaint=true){
 const r=state&&record("contacts",id);if(!r)return;
 $$("button[data-contact-workflow]").forEach(el=>{
  if(el.dataset.contactWorkflow!==String(id))return;
  const label=el.closest(".contact-workflow-control"),pending=contactWorkflowSaving.has(String(id));
  const display=contactWorkflowPending.get(String(id))??r.status??"";el.value=display;el.disabled=pending;const text=$(".contact-workflow-text",el);if(text)text.textContent=display||"Not set";el.setAttribute?.("aria-busy",String(pending));
  if(label){for(const c of ["green","gold","red","purple","blue","gray"])label.classList.toggle(c,c===statusColor(display));label.classList.toggle("is-saving",pending)}
 });
 const display=contactWorkflowPending.get(String(id))??r.status??"";
 $$("[data-inbox-status-id]").forEach(el=>{if(el.dataset.inboxStatusId===String(id))syncInboxChip(el,display,"Status",statusColor(display),["green","gold","red","purple","blue","gray"],"No status")});
 if(page==="contacts"&&repaint)renderResults("contacts");if(page==="conversations"&&repaint)refreshThreadInbox();
}
async function changeContactWorkflow(el){
 const id=String(el.dataset.contactWorkflow||""),r=state&&record("contacts",id),next=String(el.value||"");
 if(!r||contactWorkflowSaving.has(id)||!["",...CONTACT_WORKFLOW_STATUSES].includes(next)){if(r)el.value=r.status||"";return}
 if(next===(r.status||""))return;
 const ctx=activeDirectoryAutosave();
 if(ctx?.id===id){
  const field=ctx.form.elements.namedItem("status");if(field){field.value=next;contactWorkflowSaving.add(id);contactWorkflowPending.set(id,next);el.disabled=true;el.closest(".contact-workflow-control")?.classList.add("is-saving");syncContactWorkflowControls(id,false);
   try{await flushDirectoryAutosave(ctx,true)}finally{contactWorkflowPending.delete(id);contactWorkflowSaving.delete(id);syncContactWorkflowControls(id)}
   return}
 }
 contactWorkflowSaving.add(id);contactWorkflowPending.set(id,next);el.disabled=true;el.closest(".contact-workflow-control")?.classList.add("is-saving");syncContactWorkflowControls(id,false);
 try{
  await api("records/contacts/"+id,"PUT",{status:next});
  const latest=state&&record("contacts",id);if(latest)latest.status=next;
  toast("Status updated")
 }catch(err){toast(err.message||"Could not save status. Please retry.",true)}
 finally{contactWorkflowPending.delete(id);contactWorkflowSaving.delete(id);syncContactWorkflowControls(id)}
}

function directoryStatus(r){return pill(stageDisplay(contactStage(r)))}
function contactStageControl(r,where="table"){
 const current=contactStage(r),kind=directoryKind(r),stages=kind==="leads"?CONTACT_STAGES.filter(s=>CONTACT_LEAD_STAGE[s]||s===current):CONTACT_STAGES;
 const native='<select data-contact-stage="'+esc(r.id)+'" data-stage-kind="'+kind+'" aria-label="Change stage for '+esc(r.name)+'">'+stages.map(s=>'<option value="'+esc(s)+'"'+(s===current?' selected':'')+'>'+esc(s)+'</option>').join("")+'</select>';
 return stagePickerMarkup(native,current,"Change stage for "+r.name,where);
}
async function changeContactStage(el){
 const id=el.dataset.contactStage,kind=el.dataset.stageKind==="leads"?"leads":"contacts",r=record(kind,id),next=el.value;if(!r||!CONTACT_STAGES.includes(next)||kind==="leads"&&!CONTACT_LEAD_STAGE[next])return;
 const prior=contactStage(r),ctx=activeDirectoryAutosave();if(next===prior)return;
 if(page==="conversations"&&selectedThread===r.name&&(busy||!discardIntakeWorkspace())){el.value=prior;syncStagePicker(el);return}
 if(kind==="contacts"&&ctx?.id===String(id)){
  const field=ctx.form.elements.namedItem("stage");if(field){field.value=next;syncStagePicker(field);el.disabled=true;syncStagePicker(el);const ok=await flushDirectoryAutosave(ctx,true);if(!ok&&el.isConnected){el.value=prior;el.disabled=false;syncStagePicker(el)}return}
 }
 el.disabled=true;syncStagePicker(el);
 try{await api("records/"+kind+"/"+id,"PUT",kind==="leads"?{status:CONTACT_LEAD_STAGE[next]}:{stage:next});await refresh();if(page==="contacts"){renderResults("contacts");refreshContactStageCounts()}else if(page==="conversations"){if(selectedThread===r.name){clearInboxSelection();renderView()}else refreshThreadInbox()}toast("Stage updated")}
 catch(err){el.value=prior;el.disabled=false;syncStagePicker(el);toast(err.message||"Unable to update stage",true)}
}

const directorySydneyParts=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
function directorySydneyClock(ms){
 const p=Object.fromEntries(directorySydneyParts.formatToParts(new Date(ms)).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
 return {day:p.year+"-"+p.month+"-"+p.day,time:p.hour+":"+p.minute+":"+p.second}
}
function directorySydneyTimestamp(day,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day||"")||!/^\d{2}:\d{2}(:\d{2})?$/.test(time||""))return NaN;
 const target=Date.parse(day+"T"+time+(time.length===5?":00":"")+"Z");if(!Number.isFinite(target))return NaN;
 let guess=target;
 // Resolve Sydney's UTC offset for the actual event date, including daylight saving.
 for(let i=0;i<3;i++){const local=directorySydneyClock(guess);const asUTC=Date.parse(local.day+"T"+local.time+"Z");guess+=target-asUTC}
 return guess
}
function directoryRelativeActivity(day,time,now=Date.now()){
 if(!day)return "Date not recorded";
 const todaySydney=directorySydneyClock(now).day,days=Math.floor((Date.parse(todaySydney+"T00:00:00Z")-Date.parse(day+"T00:00:00Z"))/86400000);
 if(!time){if(!Number.isFinite(days)||days<0)return fmtDate(day);return days===0?"Today":days===1?"Yesterday":days+" days ago"}
 const when=directorySydneyTimestamp(day,time);if(!Number.isFinite(when))return fmtDate(day);
 const seconds=Math.floor((now-when)/1000);
 if(seconds<0)return fmtDate(day);
 if(seconds<60)return "Just now";
 const minutes=Math.floor(seconds/60);if(minutes<60)return minutes+(minutes===1?" min ago":" mins ago");
 const hours=Math.floor(minutes/60);if(hours<24)return hours+(hours===1?" hour ago":" hours ago");
 const elapsedDays=Math.floor(hours/24);return elapsedDays+(elapsedDays===1?" day ago":" days ago")
}
function directoryActivityTooltip(day,time,now=Date.now()){
 if(!day)return "Date not recorded";
 const yesterday=Math.round((Date.parse(directorySydneyClock(now).day+"T00:00:00Z")-Date.parse(day+"T00:00:00Z"))/86400000)===1;
 return (yesterday?"Yesterday · ":"")+fmtDate(day)+(time?" · "+fmtTime(time.slice(0,5))+" Sydney time":"")
}
function directoryActivityRelativeMarkup(a){
 const day=a.entry.day||"",time=a.entry.time||"";
 return '<small data-last-activity-day="'+esc(day)+'" data-last-activity-time="'+esc(time)+'" title="'+esc(directoryActivityTooltip(day,time))+'">'+esc(directoryRelativeActivity(day,time))+'</small>'
}
function refreshDirectoryActivityLabels(){
 if(!["contacts","conversations"].includes(page)||!state)return;
 $$("[data-last-activity-day]").forEach(el=>{const day=el.dataset.lastActivityDay,time=el.dataset.lastActivityTime;el.textContent=directoryRelativeActivity(day,time);el.title=directoryActivityTooltip(day,time)})
}
function directoryCreatedMarkup(r){
 const value=String(r.created||""),ms=Date.parse(value);if(!value||!Number.isFinite(ms))return '<span class="directory-muted">—</span>';
 if(/^\d{4}-\d{2}-\d{2}$/.test(value))return '<time class="directory-created" datetime="'+esc(value)+'">'+esc(fmtDate(value))+'</time>';
 const {day,time}=directorySydneyClock(ms);
 return '<time class="directory-created" datetime="'+esc(value)+'" title="'+esc(fmtDate(day)+" · "+fmtTime(time.slice(0,5))+" Sydney time")+'"><strong>'+esc(fmtDate(day))+'</strong><small>'+esc(fmtTime(time.slice(0,5)))+'</small></time>'
}


const DIRECTORY_COLUMNS=["Name","Phone number","Email","Stage","Priority","Created","Last activity","Notes"];
const DIRECTORY_COLUMN_MIN=[90,85,105,78,78,84,95,64];
const DIRECTORY_COLUMN_STORAGE="prevail-contacts-columns-v2",DIRECTORY_COLUMN_LEGACY="prevail-contacts-columns-v1";
let directoryColumnPrefs=null,directoryColumnDrag=null;
function readDirectoryColumnWidths(){
 if(directoryColumnPrefs)return directoryColumnPrefs;
 try{
  const valid=(v,length)=>Array.isArray(v)&&v.length===length&&v.every(x=>Number.isFinite(x)&&x>=3&&x<=70)&&Math.abs(v.reduce((s,x)=>s+x,0)-100)<0.5;
  const v=JSON.parse(localStorage.getItem(DIRECTORY_COLUMN_STORAGE)||"null");
  if(valid(v,DIRECTORY_COLUMNS.length))directoryColumnPrefs=v;
  else if(v===null){const old=JSON.parse(localStorage.getItem(DIRECTORY_COLUMN_LEGACY)||"null");if(valid(old,7)){const scaled=old.map(x=>x*.88+3/7);scaled.splice(4,9);storeDirectoryColumnWidths(scaled)}}
 }catch{}
 return directoryColumnPrefs
}
function storeDirectoryColumnWidths(widths){
 directoryColumnPrefs=widths;
 try{if(widths)localStorage.setItem(DIRECTORY_COLUMN_STORAGE,JSON.stringify(widths));else localStorage.removeItem(DIRECTORY_COLUMN_STORAGE);localStorage.removeItem(DIRECTORY_COLUMN_LEGACY)}catch{}
}
function directoryColumnMarkup(){
 const widths=readDirectoryColumnWidths();
 return '<colgroup>'+DIRECTORY_COLUMNS.map((_,i)=>'<col data-directory-col="'+i+'"'+(widths?' style="width:'+widths[i]+'%"':"")+'>').join("")+'</colgroup>'
}
function directoryHeaderMarkup(){
 const widths=readDirectoryColumnWidths();
 return DIRECTORY_COLUMNS.map((label,i)=>'<th scope="col"'+(widths?' style="width:'+widths[i]+'%"':"")+'>'+esc(label)+(i<DIRECTORY_COLUMNS.length-1?'<span class="directory-column-grip" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize '+esc(label)+' column" data-directory-resize="'+i+'" title="Drag to resize · Double-click to reset"'+(widths?' aria-valuenow="'+Math.round(widths[i])+'"':"")+'></span>':"")+'</th>').join("")
}
function resizeDirectoryWidths(widths,i,deltaPx,tableWidth){
 if(!Array.isArray(widths)||widths.length!==DIRECTORY_COLUMNS.length||i<0||i>=widths.length-1||!Number.isFinite(deltaPx)||tableWidth<701)return widths;
 const left=widths[i],right=widths[i+1],minL=Math.min(left,DIRECTORY_COLUMN_MIN[i]/tableWidth*100),minR=Math.min(right,DIRECTORY_COLUMN_MIN[i+1]/tableWidth*100);
 const delta=Math.max(minL-left,Math.min(right-minR,deltaPx/tableWidth*100)),next=[...widths];
 next[i]=Number((left+delta).toFixed(4));next[i+1]=Number((left+right-next[i]).toFixed(4));return next
}
function measureDirectoryColumns(table){
 const width=table?.getBoundingClientRect?.().width||0,cols=$$("thead th",table);
 if(width<701||cols.length!==DIRECTORY_COLUMNS.length)return null;
 const widths=cols.map(c=>c.getBoundingClientRect().width/width*100);
 return {width,widths}
}
function paintDirectoryColumns(table,widths){
 if(!table||!widths)return;
 $$("col[data-directory-col]",table).forEach((col,i)=>{col.style.width=widths[i]+"%"});
 $$("thead th",table).forEach((th,i)=>{th.style.width=widths[i]+"%";th.querySelector(".directory-column-grip")?.setAttribute("aria-valuenow",String(Math.round(widths[i])))})
}
function beginDirectoryColumnResize(e){
 const grip=e.target.closest?.("[data-directory-resize]");if(!grip||e.button!==0)return;
 const table=grip.closest("table"),measured=table&&measureDirectoryColumns(table);if(!measured)return;
 e.preventDefault();closeContactWorkflowMenu();const i=Number(grip.dataset.directoryResize);
 directoryColumnDrag={grip,table,i,start:e.clientX,width:measured.width,original:measured.widths,current:measured.widths,pointer:e.pointerId};
 grip.setPointerCapture?.(e.pointerId);table.classList.add("is-column-resizing")
}
function moveDirectoryColumnResize(e){
 const drag=directoryColumnDrag;if(!drag||e.pointerId!==drag.pointer)return;
 e.preventDefault();drag.current=resizeDirectoryWidths(drag.original,drag.i,e.clientX-drag.start,drag.width);paintDirectoryColumns(drag.table,drag.current)
}
function finishDirectoryColumnResize(e,save=true){
 const drag=directoryColumnDrag;if(!drag||e&&e.pointerId!==drag.pointer)return;
 directoryColumnDrag=null;drag.table.classList.remove("is-column-resizing");
 if(save)storeDirectoryColumnWidths(drag.current);else paintDirectoryColumns(drag.table,drag.original);
 if(drag.grip.hasPointerCapture?.(drag.pointer))drag.grip.releasePointerCapture?.(drag.pointer)
}
function directoryColumnKeydown(e){
 const grip=e.target.closest?.("[data-directory-resize]");if(!grip)return false;
 const table=grip.closest("table"),m=table&&measureDirectoryColumns(table);if(!m)return false;
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const widths=resizeDirectoryWidths(m.widths,Number(grip.dataset.directoryResize),(e.key==="ArrowLeft"?-1:1)*(e.shiftKey?24:10),m.width);storeDirectoryColumnWidths(widths);paintDirectoryColumns(table,widths);return true}
 return false
}
function resetDirectoryColumns(e){
 const grip=e.target.closest?.("[data-directory-resize]");if(!grip)return;
 e.preventDefault();finishDirectoryColumnResize(null,false);storeDirectoryColumnWidths(null);renderResults("contacts")
}

function contactDirectoryTable(){
 const rows=filtered("contacts"),count=rows.length,pg=Math.max(0,Math.min(pages.contacts||0,Math.ceil(count/10)-1));pages.contacts=pg;
 const headers=DIRECTORY_COLUMNS;
 const contents=rows.slice(pg*10,pg*10+10).map(r=>{
  const activity=contactDirectoryActivity(r.name)[0],notes=String(r.notes||"").trim(),selected=directoryDockId()===String(r.id);
  const kind=directoryKind(r),attr='data-action="'+(kind==="contacts"?"contact-directory-open":"detail")+'" data-kind="'+kind+'" data-id="'+esc(r.id)+'"';
  const note=notes?'<span class="directory-note" title="'+esc(notes)+'">'+esc(notes)+'</span>':'<span class="directory-muted">—</span>';
  return '<tr class="contact-directory-row'+(selected?' is-selected':'')+'" '+attr+'><td data-label="Name"><button type="button" class="directory-name" '+attr+' aria-expanded="'+selected+'" aria-label="Open contact '+esc(r.name)+'">'+avatar(r.name)+'<span><strong>'+esc(r.name)+leadUnreadDot(kind,r.id)+'</strong><small>'+esc(r.type?contactTypeLabel(r.type):"Lead")+'</small></span></button></td><td class="directory-phone" data-label="Phone number">'+esc(r.phone||"—")+'</td><td data-label="Email"><span class="directory-email">'+esc(r.email||"—")+'</span></td><td data-label="Stage">'+contactStageControl(r)+'</td><td data-label="Priority">'+threadPriorityControl({name:r.name,p:r},"table")+'</td><td data-label="Created">'+directoryCreatedMarkup(r)+'</td><td data-label="Last activity">'+(activity?directoryActivityPreview(activity):'<span class="directory-muted">No activity yet</span>')+'</td><td data-label="Notes"><div class="directory-note-cell">'+note+'<span class="directory-chevron" aria-hidden="true">'+ic("chevron")+'</span></div></td></tr>';
 }).join("");
 return '<div class="table-wrap directory-table-wrap">'+(count?'<table class="contact-directory-table">'+directoryColumnMarkup()+'<thead><tr>'+directoryHeaderMarkup()+'</tr></thead><tbody>'+contents+'</tbody></table>':empty("No matching leads","Add a lead or change your filters."))+'</div><div class="table-footer"><span>'+(count?((pg*10+1)+"–"+Math.min(count,pg*10+10)+" of "+count+" records"):"0 records")+'</span><div class="pager"><button data-action="pager" data-kind="contacts" data-step="-1" '+(pg===0?"disabled":"")+'>Previous</button><span>Page '+(pg+1)+'</span><button data-action="pager" data-kind="contacts" data-step="1" '+((pg+1)*10>=count?"disabled":"")+'>Next</button></div></div>';
}
function directoryProfileHero(r){return avatar(r.name)+'<div><h3>'+esc(r.name)+'</h3><small>'+esc(contactTypeLabel(r.type))+'</small></div>'+directoryStatus(r)}
function directoryProfileActions(r){
 const attrs='data-name="'+esc(r.name)+'"';
 return button("Conversation","contact-directory-conversation","message","primary",'data-id="'+esc(r.id)+'"')+(r.phone?button("Call","dial-from","phone","",attrs+' data-phone="'+esc(r.phone)+'"'):"")+(r.email?button("Copy email","copy-contact-email","copy","",'data-email="'+esc(r.email)+'"'):"")
}
function contactDirectoryProfileBody(r){
 const attrs='data-name="'+esc(r.name)+'"',service='data-service="'+esc(r.service||"")+'"',activity=contactDirectoryActivity(r.name);
 const actions=directoryProfileActions(r);
 const lead=sortRecent(d("leads").filter(l=>l.name===r.name))[0];
 const context=lead?'<div class="directory-profile-context"><div><small>Lead stage</small>'+pill(stageDisplay(lead.status))+'</div><div><small>Assigned to</small><strong>'+esc(lead.assigned||"Unassigned")+'</strong></div><div><small>Lead source</small><strong>'+esc(lead.source||"Not recorded")+'</strong></div></div>':"";
 const related=button("Log call","related","phone","small",'data-kind="calls" '+attrs+' data-phone="'+esc(r.phone||"")+'"')+button("Book consultation","related","calendar","small",'data-kind="appointments" '+attrs+' '+service)+button("Track intake","related","clipboard","small",'data-kind="intakes" '+attrs+' '+service)+button("Add follow-up","related","tasks","small",'data-kind="tasks" '+attrs);
 return '<div class="directory-profile-hero">'+directoryProfileHero(r)+'</div><div class="directory-profile-actions">'+actions+'</div><div class="directory-priority-field"><span>Priority</span>'+threadPriorityControl({name:r.name,p:r},"profile")+'</div>'+recordFields("contacts",{...r,stage:contactStage(r)})+context+'<section class="dialog-form-section"><h3>Client actions</h3><div class="btn-group">'+related+'</div></section><section class="dialog-form-section"><h3>Activity history <span class="directory-history-count">'+activity.length+'</span></h3>'+(activity.length?'<div class="directory-history">'+activity.map(a=>'<button type="button" class="activity-row" data-action="'+(a.kind==="conversations"&&noteRecord(a.r)?"edit":"detail")+'" data-kind="'+esc(a.kind)+'" data-id="'+esc(a.r.id)+'"><span class="activity-icon activity-'+esc(a.kind)+'">'+ic(a.icon)+'</span><div><strong>'+esc(directoryActivityDescription(a))+'</strong>'+(a.kind==="conversations"&&noteRecord(a.r)?"":'<small>'+esc(a.sub||"")+'</small>')+'</div><time>'+esc(directoryActivityDate(a))+'</time>'+ic("chevron")+'</button>').join("")+'</div>':empty("No activity yet","Calls, messages and follow-ups will appear here."))+'</section>';
}

const DIRECTORY_AUTOSAVE_FIELDS=["name","phone","email","stage","service","tags","notes"];
function directoryAutosaveValues(ctx){
 const out={};
 for(const key of DIRECTORY_AUTOSAVE_FIELDS){
  const el=ctx.form.elements.namedItem(key);if(el)out[key]=String(el.value??"").trim();
 }
 return out
}
function directoryAutosavePatch(ctx){
 const values=directoryAutosaveValues(ctx),patch={};
 for(const key of Object.keys(values))if(values[key]!==ctx.saved[key])patch[key]=values[key];
 return patch
}
function directoryAutosavePending(ctx){return !!ctx&&(!!ctx.promise||Object.keys(directoryAutosavePatch(ctx)).length>0)}
function directoryAutosaveFooter(r){
 return '<div class="directory-autosave-info"><span class="directory-autosave-status" data-state="saved" role="status" aria-live="polite">'+ic("check")+'<span>Auto-save on</span></span><span class="directory-autosave-error" hidden></span></div>'+button("Retry","contact-autosave-retry","refresh","small directory-autosave-retry",'hidden')+(state.user.role==="Owner"?button("Delete","delete","trash","danger",'data-kind="contacts" data-id="'+esc(r.id)+'"'):"")
}
function paintDirectoryAutosave(ctx,mode,message=""){
 if(activeDirectoryAutosave()!==ctx)return;
 const form=ctx.form,indicator=$(".directory-autosave-status",form),error=$(".directory-autosave-error",form),retry=$(".directory-autosave-retry",form);
 form.dataset.dirty=String(directoryAutosavePending(ctx)&&!ctx.discarded);
 if(indicator){indicator.dataset.state=mode;indicator.innerHTML=(mode==="saving"?'<span class="saving-spinner"></span>':ic(mode==="error"?"info":mode==="pending"?"clock":"check"))+'<span>'+esc({saved:"All changes saved",saving:"Saving…",pending:"Changes pending…",error:"Not saved"}[mode]||"Auto-save on")+'</span>'}
 if(error){error.hidden=!message;error.textContent=message}
 if(retry)retry.hidden=mode!=="error";
}
function refreshDirectoryAutosaveUI(ctx,r){
 if(!state||!r)return;
 if(page==="contacts"){
  renderResults("contacts");
  refreshContactStageCounts();
 }
 if(activeDirectoryAutosave()!==ctx)return;
 $$("select[data-stage-native]",ctx.form).forEach(syncStagePicker);
 const hero=$(".directory-profile-hero",ctx.form),actions=$(".directory-profile-actions",ctx.form);
 if(hero)hero.innerHTML=directoryProfileHero(r);
 if(actions)actions.innerHTML=directoryProfileActions(r);
 $$('[data-action="related"]',ctx.form).forEach(el=>{el.dataset.name=r.name;if(el.dataset.kind==="calls")el.dataset.phone=r.phone||"";if(["appointments","intakes"].includes(el.dataset.kind))el.dataset.service=r.service||""});
}
function directoryAutosaveValidation(ctx,patch,r){
 for(const key of Object.keys(patch)){
  const el=ctx.form.elements.namedItem(key);
  if(key==="name"&&!patch.name)return "Enter the full name.";
  if(key==="type"&&!patch.type)return "Select a contact type.";
  if(el?.checkValidity&&!el.checkValidity())return el.validationMessage||"Check the "+key+" field.";
 }
 if(Object.hasOwn(patch,"name")&&patch.name!==r.name&&(contactBrowserDrafts(r.name).length||phoneSnapshot().active&&phoneSnapshot().call?.contact===r.name))return "Save the current call outcome before changing this contact’s name.";
 return ""
}
function queueDirectoryAutosave(ctx,immediate=false,forceName=false){
 if(activeDirectoryAutosave()!==ctx)return;
 ctx.discarded=false;clearTimeout(ctx.timer);
 if(!directoryAutosavePending(ctx)){paintDirectoryAutosave(ctx,"saved");return}
 if(!ctx.promise)paintDirectoryAutosave(ctx,"pending");
 if(immediate){void flushDirectoryAutosave(ctx,forceName);return}
 ctx.timer=setTimeout(()=>{ctx.timer=null;void flushDirectoryAutosave(ctx,false)},700)
}
function flushDirectoryAutosave(ctx=activeDirectoryAutosave(),forceName=true){
 if(!ctx||activeDirectoryAutosave()!==ctx||!state)return Promise.resolve(!ctx);
 clearTimeout(ctx.timer);ctx.timer=null;ctx.forceName=ctx.forceName||forceName;
 if(ctx.promise)return ctx.promise;
 let outcome="saved",message="";
 const work=async()=>{
  while(activeDirectoryAutosave()===ctx&&state){
   const patch=directoryAutosavePatch(ctx);
   // Renaming also updates linked records; wait until the name edit is finished.
   if(!ctx.forceName&&document.activeElement===ctx.form.elements.namedItem("name"))delete patch.name;
   ctx.forceName=false;
   if(!Object.keys(patch).length){outcome=Object.keys(directoryAutosavePatch(ctx)).length?"pending":"saved";return true}
   const r=record("contacts",ctx.id);
   if(!r){outcome="error";message="Contact not found. Reopen the contact.";return false}
   const problem=directoryAutosaveValidation(ctx,patch,r);
   if(problem){outcome="error";message=problem;return false}
   paintDirectoryAutosave(ctx,"saving");
   const priorName=r.name;
   let response;try{response=await api("records/contacts/"+ctx.id,"PUT",patch)}
   catch(err){outcome="error";message=err.message||"Could not save. Check your connection and retry.";return false}
   if(!state||activeDirectoryAutosave()!==ctx)return false;
   // The server acknowledged the changed fields. Never acknowledge a newer unsent edit.
   Object.assign(ctx.saved,patch);Object.assign(r,patch);
   if(patch.name&&patch.name!==priorName){
    if(selectedThread===priorName)selectedThread=patch.name;
    if(intakeWorkspace?.contact===priorName)intakeWorkspace.contact=patch.name;
    if(dialContact===priorName&&!phoneSnapshot().active)dialContact=patch.name;
   }
   refreshDirectoryAutosaveUI(ctx,r);
   try{
    const acknowledged=Object.hasOwn(patch,"stage")||patch.name&&patch.name!==priorName?null:applyAcknowledgedRecord("contacts",response);
    if(!acknowledged)await refresh();
    if(activeDirectoryAutosave()!==ctx||!state)return false;
    const saved=record("contacts",ctx.id)||r;
    for(const key of Object.keys(patch)){
     const el=ctx.form.elements.namedItem(key),canonical=String(saved[key]??patch[key]).trim();
     if(el&&String(el.value??"").trim()===patch[key]&&canonical!==patch[key])el.value=canonical;
     ctx.saved[key]=canonical;
    }
    refreshDirectoryAutosaveUI(ctx,saved);
   }catch(err){
    if(!state||activeDirectoryAutosave()!==ctx)return false;
    // A refresh failure is not a failed write; preserve the acknowledged values.
    message="Saved. Refresh the workspace to sync linked records.";
   }
   // New changes made while saving are sent in order, using a fresh field delta.
  }
  return false
 };
 // Store the single in-flight promise before executing the write loop.
 ctx.promise=Promise.resolve().then(work).catch(err=>{outcome="error";message=err.message||"Could not save changes.";return false}).finally(()=>{
  ctx.promise=null;ctx.forceName=false;
  if(activeDirectoryAutosave()===ctx){
   if(outcome!=="error"&&Object.keys(directoryAutosavePatch(ctx)).length)outcome="pending";
   paintDirectoryAutosave(ctx,outcome,message);
  }
 });
 return ctx.promise
}
async function prepareDirectoryLeave(ctx=activeDirectoryAutosave()){
 if(!ctx||ctx.discarded)return true;
 if(ctx.leaving)return false;
 ctx.leaving=true;
 try{
  if(!directoryAutosavePending(ctx))return true;
  const ok=await flushDirectoryAutosave(ctx,true);
  if(activeDirectoryAutosave()!==ctx)return false;
  if(ok&&!directoryAutosavePending(ctx))return true;
  if(confirm("Some contact changes could not be saved. Discard unsaved changes and continue?")){ctx.discarded=true;ctx.form.dataset.dirty="false";return true}
  return false
 }finally{ctx.leaving=false}
}
function openContactDirectoryProfile(id){
 const r=record("contacts",id);if(!r||busy)return;
 const dock=page==="contacts";
 if(dock&&directoryDockId()===String(id)){markLeadNotificationsRead("contacts",id);return;}
 if(!discardDirectoryDock())return;
 markLeadNotificationsRead("contacts",id);
 openOverlay("Contact details","",contactDirectoryProfileBody(r),directoryAutosaveFooter(r),true,false,"users",dock);
 $(".drawer",overlay)?.classList.add("contact-directory-drawer");
 if(dock&&directoryDock()){directoryDock().dataset.contactId=String(id);syncDirectorySelection()}
 const form=$("#dialog-form",overlay),ctx={id:String(id),form,saved:{},timer:null,promise:null,forceName:false,leaving:false,discarded:false};
 directoryAutosave=ctx;ctx.saved=directoryAutosaveValues(ctx);form.dataset.autosave="true";form.dataset.dirty="false";
 form.addEventListener("input",e=>{if(DIRECTORY_AUTOSAVE_FIELDS.includes(e.target.name))queueDirectoryAutosave(ctx,false)});
 form.addEventListener("change",e=>{if(DIRECTORY_AUTOSAVE_FIELDS.includes(e.target.name))queueDirectoryAutosave(ctx,true,e.target.name==="name")});
 form.addEventListener("focusout",e=>{if(DIRECTORY_AUTOSAVE_FIELDS.includes(e.target.name)&&directoryAutosavePending(ctx))queueDirectoryAutosave(ctx,true,e.target.name==="name")});
 form.addEventListener("submit",e=>{e.preventDefault();void flushDirectoryAutosave(ctx,true)});
}

function table(kind){
 if(kind==="contacts")return contactDirectoryTable();
 let rows=filtered(kind),count=rows.length,pg=Math.max(0,Math.min(pages[kind]||0,Math.ceil(count/10)-1));pages[kind]=pg;const def=definitions[kind];
 return '<div class="table-wrap">'+(count?'<table><thead><tr>'+def.columns.map(k=>'<th>'+esc(labels[k]||cap(k))+'</th>').join("")+'<th class="text-right">Actions</th></tr></thead><tbody>'+rows.slice(pg*10,pg*10+10).map(r=>'<tr>'+def.columns.map(k=>'<td>'+cell(kind,k,r)+'</td>').join("")+'<td class="text-right"><div class="table-action-group">'+(["leads","contacts"].includes(kind)&&r.phone?button("","dial-from","phone","icon-only",'title="Dial '+esc(r.name)+'" aria-label="Dial '+esc(r.name)+'" data-name="'+esc(r.name)+'" data-phone="'+esc(r.phone)+'"'):"")+'<button class="icon-btn" title="View record" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'">'+ic("more")+'</button></div></td></tr>').join("")+'</tbody></table>':empty("No matching records","Add a record or change your filters."))+'</div><div class="table-footer"><span>'+ (count?((pg*10+1)+"–"+Math.min(count,pg*10+10)+" of "+count+" records"):"0 records")+'</span><div class="pager"><button data-action="pager" data-kind="'+kind+'" data-step="-1" '+(pg===0?"disabled":"")+'>Previous</button><span>Page '+(pg+1)+'</span><button data-action="pager" data-kind="'+kind+'" data-step="1" '+((pg+1)*10>=count?"disabled":"")+'>Next</button></div></div>';
}
function pageHeader(title,desc,actions="",eyebrow=""){return '<div class="page-head"><div>'+(eyebrow?'<div class="eyebrow">'+esc(eyebrow)+'</div>':"")+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="btn-group">'+actions+'</div></div>'}
function card(title,subtitle,body,action=""){return '<section class="card"><div class="card-header"><div><h2>'+esc(title)+'</h2>'+(subtitle?'<p>'+esc(subtitle)+'</p>':"")+'</div>'+action+'</div><div class="card-body">'+body+'</div></section>'}
function metric(title,val,sub,icon,green=false){return '<div class="card metric"><div class="metric-top"><span>'+esc(title)+'</span><span class="metric-icon '+(green?"green":"")+'">'+ic(icon)+'</span></div><div class="metric-value">'+esc(val)+'</div><div class="metric-foot">'+esc(sub)+'</div></div>'}
function taskProgressData(tasks){const total=tasks.length,completed=tasks.filter(doneTask).length;return {total,completed,remaining:total-completed,percent:total?Math.round(completed/total*100):0}}
function taskProgressBar(tasks){const p=taskProgressData(tasks);return '<div class="task-progress-track '+(p.total?"":"is-empty")+'" role="progressbar" aria-label="Task completion" aria-valuenow="'+p.percent+'" aria-valuemin="0" aria-valuemax="100" aria-valuetext="'+esc(p.completed+" of "+p.total+" tasks completed")+'"><div class="task-progress-fill" data-task-progress="'+p.percent+'" style="width:'+p.percent+'%"></div></div>'}
function taskProgressMetric(tasks){const p=taskProgressData(tasks);return '<div class="card metric task-progress-metric"><div class="metric-top"><span>Open tasks</span><span class="metric-icon '+(p.remaining===0&&p.total?"green":"")+'">'+ic("tasks")+'</span></div><div class="task-progress-number"><strong class="metric-value">'+p.remaining+'</strong><span class="task-progress-percentage">'+p.percent+'%</span></div>'+taskProgressBar(tasks)+'<div class="metric-foot">'+p.completed+' of '+p.total+' completed</div></div>'}
function animateTaskProgress(previous){const el=$("[data-task-progress]");if(!el||previous==null||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||!el.animate)return;const next=Number(el.dataset.taskProgress);if(next!==previous)el.animate([{width:previous+"%"},{width:next+"%"}],{duration:450,easing:"ease-out"})}
const metricGrid=items=>'<div class="metric-grid">'+items.join("")+'</div>';
function bars(rows,color="#a89063"){let max=Math.max(1,...rows.map(r=>r[1]));return '<div class="funnel">'+rows.map(([label,n],i)=>'<div class="funnel-row"><span>'+esc(label)+'</span><div class="track"><i style="width:'+n/max*100+'%;background:'+color+'"></i></div><b>'+esc(n)+'</b></div>').join("")+'</div>'}
function rowList(kind,rows,primary,secondary,badgeKey){return rows.length?'<div class="record-list">'+rows.map(r=>'<button class="record-row" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'">'+avatar(r.name||r.contact||r.title)+'<div class="record-main"><strong>'+esc(primary(r))+'</strong><small>'+esc(secondary(r))+'</small></div>'+(badgeKey?pill(r[badgeKey]):ic("chevron"))+'</button>').join("")+'</div>':empty("Nothing scheduled","New records will appear here.")}
function sourceChart(input=d("leads")){
 const colors=["#a48754","#567261","#c6b48e","#8192a0","#c9a8a0","#b3b7a2","#7b6991","#97a3a0","#d1d2c7"];
 const entries=SOURCES.map((s,i)=>[s,input.filter(r=>r.source===s).length,colors[i]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),total=input.length;let pct=0;let gradient=entries.map(([s,n,c])=>{let start=pct;pct+=n/total*100;return c+" "+start+"% "+pct+"%"}).join(",");
 return '<div class="donut-wrap"><div class="donut" style="background:'+(gradient?"conic-gradient("+gradient+")":"#eeeee8")+'"><div class="donut-inner"><b>'+total+'</b><small>Total leads</small></div></div><div class="source-list">'+(entries.length?entries.map(([s,n,c])=>'<div class="source-row"><span class="source-dot" style="background:'+c+'"></span><span>'+esc(s)+'</span><strong>'+n+'</strong></div>').join(""):'<span class="muted">No source data yet</span>')+'</div></div>'
}
function overviewMetric(label,value,sub,icon,attrs,tone=""){
 return '<button type="button" class="card overview-metric '+tone+'" '+attrs+'><span class="overview-metric-label">'+ic(icon)+esc(label)+ic("chevron")+'</span><strong>'+esc(value)+'</strong><small>'+esc(sub)+'</small></button>'
}
function overviewTaskRows(entries){
 return entries.length?'<div class="overview-queue">'+entries.slice(0,5).map(r=>{const bucket=followupBucket(r),label=bucket==="overdue"?"Overdue":bucket==="today"?"Due today":bucket==="unscheduled"?"No due date":fmtDate(r.date);return '<article class="overview-queue-row">'+avatar(r.name)+'<button type="button" class="overview-row-main" data-action="detail" data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'"><strong>'+esc(r.name)+'</strong><small>'+esc(r.label)+'</small></button><span class="followup-due '+bucket+'">'+esc(label)+'</span>'+button("","overview-task-open","chevron","icon-only",'title="Open in Tasks" aria-label="Open in Tasks" data-value="'+bucket+'"')+'</article>'}).join("")+'</div>':empty("You’re all caught up","No outstanding tasks or follow-ups.")
}
function dashboard(){
 const leads=directoryRows(),calls=d("calls"),day=today(),todayCalls=calls.filter(c=>c.date===day),upcoming=d("appointments").filter(a=>a.date>=day&&["Scheduled","Confirmed"].includes(a.status)).sort((a,b)=>(String(a.date||"")+String(a.time||"")).localeCompare(String(b.date||"")+String(b.time||"")));
 const scope=state.user.role==="Owner"?"all":"mine",queue=followupEntries(scope),overdue=queue.filter(t=>followupBucket(t)==="overdue"),due=queue.filter(t=>followupBucket(t)==="today"),unscheduled=queue.filter(t=>followupBucket(t)==="unscheduled"),newLeads=leads.filter(l=>contactStage(l)==="New Lead"),completed=d("tasks").filter(t=>(scope==="all"||assignedToMe(t))&&doneTask(t));
 const first=(state.user.name||"").split(" ")[0],hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",hourCycle:"h23"}).format(new Date())),date=new Intl.DateTimeFormat("en-AU",{weekday:"long",day:"numeric",month:"short",year:"numeric",timeZone:"Australia/Sydney"}).format(new Date());
 const taskNav='data-action="overview-task-open" data-value="all"';
 const stats=[overviewMetric("New leads",newLeads.length,leads.length+" total contacts","users",'data-action="stage-overview" data-stage="New Lead"'),overviewMetric("Open tasks",queue.length,overdue.length+" overdue · "+due.length+" due today","tasks",taskNav,overdue.length?"attention":""),overviewMetric("Calls today",todayCalls.length,todayCalls.filter(c=>c.status==="Answered").length+" answered","phone",'data-action="overview-calls-today"'),overviewMetric("Consultations",upcoming.length,"Upcoming appointments","calendar",'data-action="nav" data-page="appointments"')];
 const stages=LEAD_TABS.filter(([label,key])=>key!=="All");
 const stageBody='<div class="overview-stages">'+stages.map(([label,key],i)=>'<button type="button" class="overview-stage stage-color-'+i+'" data-action="stage-overview" data-stage="'+esc(key)+'"><span>'+esc(label)+'</span><strong>'+leadTabCount(key)+'</strong>'+ic("chevron")+'</button>').join("")+'</div>';
 const queueHead='<div class="overview-queue-summary">'+[["Overdue",overdue.length,"overdue"],["Due today",due.length,"today"],["No due date",unscheduled.length,"unscheduled"]].map(([label,num,key])=>'<button type="button" class="overview-queue-chip '+key+'" data-action="overview-task-open" data-value="'+key+'"><strong>'+num+'</strong> '+esc(label)+'</button>').join("")+'</div>';
 const activity=workspaceActivity().slice(0,5);
 return '<div class="overview-dashboard">'+pageHeader("Good "+(hour<12?"morning":hour<18?"afternoon":"evening")+", "+first,date+' · Sydney time',button("Refresh","refresh-work","refresh")+button("Add lead","new","plus","primary",'data-kind="leads"'))+'<div class="overview-metrics">'+stats.join("")+'</div>'+
 card("Lead pipeline","",stageBody,link("All leads","stage-overview",'data-stage="All"'))+
 '<div class="overview-main">'+card("Tasks & follow-ups",scope==="all"?"Team queue":"My queue",queueHead+overviewTaskRows(queue),link("View tasks","overview-task-open",'data-value="all"'))+
 card("Recent activity","",activityList(activity),link("Conversations","nav",'data-page="conversations"'))+'</div>'+
 '<div class="overview-bottom">'+card("Upcoming consultations","",rowList("appointments",upcoming.slice(0,4),r=>r.contact,r=>fmtDate(r.date)+" · "+fmtTime(r.time),"status"),link("Calendar","nav",'data-page="appointments"'))+
 card("Task progress","",'<div class="overview-progress"><div><strong>'+completed.length+'</strong><span>Completed</span></div><div><strong>'+queue.length+'</strong><span>Remaining</span></div></div>'+taskProgressBar([...completed,...queue.map(r=>({status:"To do"}))]),link("Task history","overview-task-open",'data-value="completed"'))+'</div></div>'
}
function pipeline(){
 let rows=filtered("leads");return '<div class="pipeline" id="pipeline">'+STAGES.map(stage=>'<div class="stage stage-color-'+STAGES.indexOf(stage)+'" data-stage="'+esc(stage)+'"><div class="stage-head">'+pill(stage)+'<span class="count">'+rows.filter(r=>r.status===stage).length+'</span></div>'+rows.filter(r=>r.status===stage).map(r=>'<button class="lead-card" draggable="true" data-action="detail" data-kind="leads" data-id="'+esc(r.id)+'"><h3>'+esc(r.name)+'</h3><p>'+esc(r.service)+'</p><div class="quick-profile">'+pill(r.priority)+'<span class="status-tag">'+esc(r.source)+'</span></div><div class="lead-meta">'+esc(r.next_followup?"Follow-up "+fmtDate(r.next_followup):"No callback set")+'<span>'+esc(initials(r.assigned))+'</span></div></button>').join("")+'<button class="stage-add" data-action="new" data-kind="leads" data-status="'+esc(stage)+'">+ Add lead</button></div>').join("")+'</div>';
}
function quickTabs(kind,items){
 const active=currentFilter(kind).quick||"All",contacts=kind==="contacts";
 return '<div class="subtabs quick-tabs'+(contacts?' contact-category-tabs':'')+'"'+(contacts?' role="group" aria-label="Filter contacts by stage"':'')+'>'+items.map(([label,key,count])=>'<button type="button" class="'+(active===key?"active":"")+'"'+(contacts?' aria-pressed="'+String(active===key)+'"':'')+' data-action="quick-filter" data-kind="'+kind+'" data-value="'+esc(key)+'">'+esc(label)+(count!==undefined?' <span>'+count+'</span>':"")+'</button>').join("")+'</div>'
}
function leadPage(board=page==="pipeline"){
 leadView=board?"board":"table";
 const rows=d("leads"),stages=STAGES.map(s=>[s,s,rows.filter(r=>r.status===s).length]);
 return pageHeader(board?"Lead Pipeline":"Leads",rows.length+" total leads",button("Add lead","new","plus","primary",'data-kind="leads"'))+
 (board?'<div class="pipeline-summary">'+stages.map(([label,key,count])=>'<div><strong>'+count+'</strong><small>'+esc(label)+'</small></div>').join("")+'</div>':quickTabs("leads",[["All leads","All",rows.length],...stages]))+
 '<div class="card" style="margin-bottom:14px">'+toolbar("leads")+'</div><div id="results">'+(board?pipeline():'<div class="card table-card">'+table("leads")+'</div>')+'</div>'
}

const calendarTypes={
 consultation:{label:"Consultation",icon:"calendar"},
 lead:{label:"Lead follow-up",icon:"users"},
 client:{label:"Client follow-up",icon:"message"},
 callback:{label:"Callback",icon:"phone"},
 task:{label:"Other task",icon:"tasks"},
 completed:{label:"Completed",icon:"check"}
};
let calendarTypeFilter="all",calendarShowCompleted=false;
function calendarIsOverdue(r,day=today()){return !!r.date&&r.date<day&&!r.completed&&!["Completed","Cancelled","No show"].includes(r.status)}
function calendarTaskType(item){
 if(item.completed)return "completed";
 if(item.kind==="appointments")return "consultation";
 const title=String(item.label||"").toLowerCase();
 if(/client\s+follow[ -]?up/.test(title))return "client";
 if(item.kind==="calls"||/callback|call back|return call/.test(title))return "callback";
 if(item.kind==="leads"||/lead|enquir|inquir/.test(title))return "lead";
 if(/follow[ -]?up/.test(title))return "client";
 return "task";
}
// Every saved task date belongs on the calendar, regardless of whether it is still in the work queue.
function calendarItems(){
 const queue=followupEntries("all"),queuedTasks=new Map(queue.filter(r=>r.kind==="tasks").map(r=>[String(r.id),r]));
 const rows=queue.filter(r=>r.date&&r.kind!=="tasks").map(r=>({...r,assigneeName:taskDisplayPerson(r.assignee?.assigned,r.assignee?.assigned_uid)||"Unassigned"}));
 for(const r of d("tasks").filter(t=>t.date&&(calendarShowCompleted||!doneTask(t)))){
  const q=queuedTasks.get(String(r.id)),assignment=q?.assignee||r;
  rows.push({kind:"tasks",id:r.id,date:r.date,name:r.contact||"",label:r.title||"Task",status:r.status,completed:doneTask(r),assigneeName:taskDisplayPerson(assignment.assigned,assignment.assigned_uid)||"Unassigned"});
 }
 for(const r of d("appointments").filter(a=>a.date&&(calendarShowCompleted||a.status!=="Completed"))){
  rows.push({kind:"appointments",id:r.id,date:r.date,time:r.time||"",duration:Number(r.duration)||30,name:r.contact||"",label:r.service||"Consultation",status:r.status,completed:r.status==="Completed",assigneeName:taskDisplayPerson(r.assigned,r.assigned_uid)||""});
 }
 const day=today();return rows.map(r=>({...r,type:calendarTaskType(r),overdue:calendarIsOverdue(r,day)})).filter(r=>calendarTypeFilter==="all"||(calendarTypeFilter==="overdue"?r.overdue:r.type===calendarTypeFilter)).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||"").localeCompare(b.time||"")||a.label.localeCompare(b.label)||String(a.name||"").localeCompare(String(b.name||"")));
}
function calendarEvent(r,cls=""){
 const type=calendarTypes[r.type],title=r.name&&r.name!==r.label?r.name:r.label;
 const subtitle=[r.name&&r.name!==r.label?r.label:"",r.assigneeName].filter(Boolean).join(" · ");
 const description=[r.time?fmtTime(r.time):"",title,subtitle,r.status,r.overdue?"Overdue":""].filter(Boolean).join(" · ");
 return '<button type="button" class="crm-calendar-event calendar-type-'+r.type+' '+cls+(r.overdue?" calendar-overdue":"")+(r.status==="Cancelled"?" cancelled":"")+'" data-action="cal-open" data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'" title="'+esc(description)+'" aria-label="'+esc("Open "+description)+'"><span class="cal-card-heading">'+ic(type.icon)+'<strong>'+esc((r.time?fmtTime(r.time)+" · ":"")+title)+'</strong></span>'+(r.name&&r.name!==r.label?'<small class="calendar-task-label">'+esc(r.label)+'</small>':"")+(r.assigneeName?'<small class="calendar-assignee">'+ic("users")+esc(r.assigneeName)+'</small>':"")+(r.overdue?'<small class="calendar-event-overdue">'+ic("clock")+'Overdue</small>':"")+(r.completed?'<small class="calendar-event-completed">'+ic("check")+'Completed</small>':"")+'</button>';
}
function calendarDayEvents(rows,iso){return rows.filter(r=>r.date===iso)}
function calendarLegend(){
 return '<div class="calendar-controls"><div class="calendar-legend" role="group" aria-label="Filter calendar by event type">'+[["all","All events"],["overdue","Overdue"],...Object.entries(calendarTypes).filter(([k])=>k!=="completed"||calendarShowCompleted).map(([k,v])=>[k,v.label])].map(([k,label])=>'<button type="button" class="calendar-filter '+(calendarTypeFilter===k?"active":"")+(k==="all"?"":" calendar-type-"+k)+'" data-action="cal-filter" data-value="'+k+'" aria-pressed="'+(calendarTypeFilter===k)+'">'+(k==="all"?"":'<i></i>')+esc(label)+'</button>').join("")+'</div><button type="button" class="calendar-completed-toggle" data-action="cal-completed" aria-pressed="'+calendarShowCompleted+'">'+ic(calendarShowCompleted?"check":"tasks")+(calendarShowCompleted?"Hide completed":"Show completed")+'</button></div>';
}
function calendarHeader(label,period){
 return '<div class="card-header"><div class="btn-group"><button class="icon-btn" data-action="cal-prev" title="Previous '+period+'">'+ic("left")+'</button><h2>'+esc(label)+'</h2><button class="icon-btn" data-action="cal-next" title="Next '+period+'">'+ic("chevron")+'</button>'+button("Today","cal-today","","small")+'</div><span class="muted calendar-zone">Australia/Sydney</span></div>';
}
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,start=new Date(y,m,1-offset),rows=calendarItems(),dayCount=Math.ceil((offset+new Date(y,m+1,0).getDate())/7)*7,currentDay=today();let grid="";
 for(let i=0;i<dayCount;i++){const date=dateShift(start,i),iso=isoDate(date),events=calendarDayEvents(rows,iso).sort((a,b)=>Number(b.overdue)-Number(a.overdue));grid+='<div class="day '+(date.getMonth()!==m?"other ":"")+([0,6].includes(date.getDay())?"calendar-weekend ":"")+(iso===currentDay?"today":"")+'"><div class="calendar-day-heading"><button type="button" class="day-number" data-action="cal-day" data-date="'+iso+'" title="View day '+iso+'">'+date.getDate()+'</button><button type="button" class="calendar-add-day" data-action="new" data-kind="appointments" data-date="'+iso+'" aria-label="Add consultation on '+iso+'">'+ic("plus")+'</button></div><div class="calendar-month-events">'+events.slice(0,2).map(r=>calendarEvent(r)).join("")+(events.length>2?'<button type="button" class="calendar-more" data-action="cal-day" data-date="'+iso+'" aria-label="View all '+events.length+' events on '+iso+'">+'+(events.length-2)+' more '+ic("chevron")+'</button>':"")+'</div></div>'}
 return '<div class="card calendar-workspace">'+calendarHeader(month.toLocaleDateString("en-AU",{month:"long",year:"numeric"}),"month")+'<div class="calendar-overflow calendar-month-overflow"><div class="date-grid">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>'<div class="day-head">'+x+'</div>').join("")+grid+'</div></div></div>';
}
function isoDate(date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0")}
function dateShift(date,days){let x=new Date(date);x.setDate(x.getDate()+days);return x}
function calendarTimedLanes(events,mins){
 const sorted=[...events].sort((a,b)=>mins(a.time)-mins(b.time)||b.duration-a.duration),out=[];let group=[],end=-1,lanes=[];
 const finish=()=>{for(const e of group)out.push({...e,lanes:lanes.length});group=[];lanes=[];end=-1};
 for(const r of sorted){const start=mins(r.time),stop=start+r.duration;if(group.length&&start>=end)finish();let lane=lanes.findIndex(t=>t<=start);if(lane<0)lane=lanes.length;lanes[lane]=stop;end=Math.max(end,stop);group.push({r,lane})}if(group.length)finish();return out;
}
function calendarWeek(single=false){
 const start=single?new Date(month):dateShift(month,-((month.getDay()+6)%7)),days=Array.from({length:single?1:7},(_,i)=>dateShift(start,i)),end=days[days.length-1];
 const label=single?start.toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):start.toLocaleDateString("en-AU",{day:"numeric",month:"short"})+" – "+end.toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"});
 const rows=calendarItems(),timeLabel=h=>String(Math.floor(h)).padStart(2,"0")+":"+(h%1?"30":"00"),mins=v=>{const a=String(v||"").split(":").map(Number);return v&&a.length>=2?a[0]*60+(a[1]||0):NaN};
 const timed=rows.filter(r=>r.kind==="appointments"&&r.date>=isoDate(start)&&r.date<=isoDate(end)&&Number.isFinite(mins(r.time)));
 const startMin=Math.max(0,Math.min(480,...timed.map(r=>Math.floor(mins(r.time)/30)*30))),endMin=Math.min(1440,Math.max(1080,...timed.map(r=>Math.ceil((mins(r.time)+r.duration)/30)*30))),span=endMin-startMin;
 const hours=Array.from({length:span/30},(_,i)=>(startMin+i*30)/60);
 return '<div class="card calendar-workspace">'+calendarHeader(label,"period")+'<div class="calendar-overflow"><div class="week-calendar" style="--days:'+days.length+';--slots:'+hours.length+'"><div class="week-time-head">Time</div>'+days.map(date=>'<button type="button" class="week-date '+(isoDate(date)===today()?"current":"")+'" data-action="cal-day" data-date="'+isoDate(date)+'"><span>'+esc(date.toLocaleDateString("en-AU",{weekday:"short"}))+'</span><strong>'+date.getDate()+'</strong></button>').join("")+'<div class="week-all-day">All-day</div>'+days.map(date=>{const events=calendarDayEvents(rows,isoDate(date)).filter(r=>r.kind!=="appointments"||!Number.isFinite(mins(r.time)));return '<div class="week-tasks">'+(events.length?'<div class="calendar-all-day-list">'+events.map(r=>calendarEvent(r)).join("")+'</div>'+(events.length>3&&!single?'<button type="button" class="calendar-more" data-action="cal-day" data-date="'+isoDate(date)+'">View all '+events.length+' items</button>':""):"")+'</div>'}).join("")+'<div class="week-hours">'+hours.map(h=>'<div>'+timeLabel(h)+'</div>').join("")+'</div>'+days.map(date=>{const iso=isoDate(date),events=timed.filter(r=>r.date===iso);return '<div class="week-day '+(iso===today()?"current":"")+'">'+hours.map(h=>'<button class="week-slot" data-action="new" data-kind="appointments" data-date="'+iso+'" data-time="'+timeLabel(h)+'" aria-label="New consultation '+iso+' '+timeLabel(h)+'"></button>').join("")+calendarTimedLanes(events,mins).map(({r,lane,lanes})=>{const offset=mins(r.time)-startMin,duration=Math.min(span-offset,r.duration);return '<div class="calendar-timed-event" style="top:'+offset/span*100+'%;height:'+Math.max(0,duration/span*100)+'%;left:calc('+lane/lanes*100+'% + 2px);width:calc('+100/lanes+'% - 4px);right:auto">'+calendarEvent(r,"calendar-timed-card")+'</div>'}).join("")+'</div>'}).join("")+'</div></div></div>';
}
function calendarAgenda(){
 const prefix=isoDate(month).slice(0,7),rows=calendarItems().filter(r=>r.date.startsWith(prefix)),groups=groupedByContact(rows,r=>r.date);
 return '<div class="card calendar-workspace">'+calendarHeader(month.toLocaleDateString("en-AU",{month:"long",year:"numeric"}),"month")+'<div class="calendar-agenda">'+(rows.length?[...groups].map(([date,events])=>'<section class="calendar-agenda-day"><h3>'+esc(new Date(date+"T12:00:00").toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"short"}))+'</h3><div>'+events.map(r=>calendarEvent(r)).join("")+'</div></section>').join(""):empty("No scheduled events","Choose another month or event type."))+'</div></div>';
}
function openCalendarItem(kind,id){
 const r=record(kind,id);if(!r)return;
 if(kind==="appointments"){detail(kind,id);return}
 const name=kind==="leads"||kind==="contacts"?r.name:r.contact;
 // Conversations are name-keyed; never route an ambiguous contact to the wrong client.
 const ambiguous=name&&directoryRows().filter(p=>p.name===name).length>1;
 if(name&&!ambiguous&&canNavigate("conversations")){
  if(kind==="tasks"){openTaskConversation(id);return}
  navigate("conversations",{name});return;
 }
 if(kind==="tasks"&&canNavigate("my-work"))navigate("my-work");
 detail(kind,id);
}
function appointmentsPage(){return pageHeader("Calendar","Consultations, follow-ups and scheduled tasks.",button("Refresh","refresh-work","refresh")+button("New consultation","new","plus","primary",'data-kind="appointments"'))+'<div class="subtabs quick-tabs">'+[["calendar","Month"],["week","Week"],["day","Day"],["list","Agenda"]].map(([v,label])=>'<button class="'+(calendarView===v?"active":"")+'" data-action="cal-view" data-view="'+v+'">'+label+'</button>').join("")+'</div>'+calendarLegend()+(calendarView==="calendar"?calendar():calendarView==="week"||calendarView==="day"?calendarWeek(calendarView==="day"):calendarAgenda())}
function genericPage(kind){
 const def=definitions[kind];let extras="";
 if(kind==="calls")extras=button("Open dialer","dialer","phone","dark");
 if(kind==="intakes")extras=state.settings.intake_url?'<a class="btn" href="'+esc(state.settings.intake_url)+'" target="_blank" rel="noopener noreferrer">'+ic("external")+'Intake form</a>':button("Configure intake link","nav","settings","",'data-page="settings"');
 let metrics="";
 if(kind==="payments"){metrics=metricGrid([metric("Total received",money(d(kind).filter(p=>p.status==="Paid").reduce((s,p)=>s+Number(p.amount),0)),"Recorded paid transactions","money",true),metric("Pending fees",money(d(kind).filter(p=>p.status==="Pending").reduce((s,p)=>s+Number(p.amount),0)),"Outstanding consultation fees","clock"),metric("Paid records",d(kind).filter(p=>p.status==="Paid").length,"All recorded payment dates","check",true),metric("Consultation fee",money(state.settings.consultation_fee),state.settings.consultation_duration+" minute consultation","calendar")]);}
 if(kind==="calls")metrics=metricGrid([metric("Total calls",d(kind).length,"Manually logged calls","phone"),metric("Answered",d(kind).filter(x=>x.status==="Answered").length,"Successful connections","check",true),metric("Voicemail",d(kind).filter(x=>["Voicemail","Left voicemail","Voicemail full"].includes(x.status)).length,"Voicemail messages","inbox"),metric("Callbacks due",d(kind).filter(x=>x.next_followup&&x.next_followup<=today()).length,"Today or overdue","clock")]);
 if(kind==="tasks")metrics=metricGrid([taskProgressMetric(d(kind)),metric("Due today",d(kind).filter(t=>t.date===today()&&!doneTask(t)).length,"Due on Sydney date","calendar"),metric("Overdue",d(kind).filter(t=>t.date&&t.date<today()&&!doneTask(t)).length,"Requires attention","clock"),metric("Completed",d(kind).filter(doneTask).length,"All completed tasks","check",true)]);
 let tabs=kind==="contacts"?quickTabs(kind,contactStageTabs()):kind==="tasks"?quickTabs(kind,[["All","All",d(kind).length],["My tasks","Mine",d(kind).filter(assignedToMe).length],["Due today","Due today",d(kind).filter(t=>!doneTask(t)&&t.date===today()).length],["Overdue","Overdue",d(kind).filter(t=>!doneTask(t)&&t.date&&t.date<today()).length],["Completed","Completed",d(kind).filter(doneTask).length]]):"";
 if(kind==="contacts")extras+=button("Review duplicates","review-duplicates","users");
 return pageHeader(def.title,(kind==="contacts"?directoryRows().length+" total records":def.description),extras+button("Add "+def.singular.toLowerCase(),"new","plus","primary",'data-kind="'+(kind==="contacts"?"leads":kind)+'"'))+tabs+metrics+'<div class="card table-card">'+toolbar(kind)+'<div id="results">'+table(kind)+'</div></div>'
}
async function reviewDuplicates(){
 if(!state||state.managementOnly)return;const snapshot=state,uid=state.user.id;
 const {duplicateGroups}=await import(ASSET_ROOT+"ai-lead-import.js?v=5.6.88");
 if(state!==snapshot||state?.user.id!==uid||page!=="contacts")return;
 const leads=d("leads"),contacts=d("contacts"),groups=duplicateGroups(leads,contacts);
 const rows=groups.map((g,i)=>'<section class="card" style="margin:12px 0"><div class="card-header"><strong>'+esc(g.kind==="leads"?"Lead records":"Contact records")+' · '+g.records.length+' matches</strong><span class="muted">'+(g.sharedName?"Same name":"Shared contact details")+'</span></div><div class="card-body">'+g.records.map(r=>'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #eceae4"><div style="min-width:0;overflow-wrap:anywhere"><strong>'+esc(r.name||"Unnamed")+'</strong><div class="muted">'+esc([r.email,r.phone,r.created?.slice(0,10)].filter(Boolean).join(" · "))+'</div></div>'+button("Review","detail","eye","small",'data-kind="'+g.kind+'" data-id="'+esc(r.id)+'"')+'</div>').join("")+'</div></section>').join("");
 const body='<div class="notice">'+ic("info")+'Read-only review of the currently loaded data. Matching contact details can belong to different people. A linked lead and contact are not duplicates. Nothing is deleted.</div><div class="metric-grid" style="margin:12px 0">'+metric("Lead records",leads.length,"Loaded","users")+metric("Contact records",contacts.length,"Loaded","users")+metric("Possible duplicate groups",groups.length,"Review required","clipboard")+'</div>'+(groups.length?rows:empty("No matching duplicate groups","No repeated email or phone within the same record type in the loaded data."));
 openOverlay("Duplicate review","Uses already loaded data — no additional database scan.",body,button("Close","close",""),false,"record","users")
}
function marketing(){
 let leads=d("leads"),converted=leads.filter(l=>["Retained","Completed"].includes(l.status)).length;
 return pageHeader("Marketing","Understand enquiry sources and track attributed lead outcomes.",button("Export leads","export","download","",'data-kind="leads"'))+metricGrid([metric("Total enquiries",leads.length,"All sources","users"),metric("Google Ads",leads.filter(l=>l.source==="Google Ads").length,"Attributed leads","report"),metric("Social media",leads.filter(l=>["Facebook","Instagram","TikTok"].includes(l.source)).length,"Attributed leads","inbox"),metric("Retained",converted,"Converted clients","check",true)])+'<div class="dash-grid">'+card("Enquiries by source","CRM attribution, not live ad-platform metrics",sourceChart())+card("Retained by source","Recorded retained clients",bars(SOURCES.map(s=>[s,leads.filter(l=>l.source===s&&["Retained","Completed"].includes(l.status)).length]),"#668a6b"))+'</div>'+card("Lead source performance","Based on the source selected on each lead.",'<div class="table-wrap"><table><thead><tr><th>Source</th><th>Enquiries</th><th>Consultation booked</th><th>Retained</th><th>Retention rate</th></tr></thead><tbody>'+SOURCES.map(s=>{let l=leads.filter(r=>r.source===s),r=l.filter(x=>x.status==="Retained").length;return '<tr><td>'+esc(s)+'</td><td>'+l.length+'</td><td>'+l.filter(x=>x.status==="Consultation booked").length+'</td><td>'+r+'</td><td>'+(l.length?Math.round(r/l.length*100)+"%":"—")+'</td></tr>'}).join("")+'</tbody></table></div>')
}
function reports(){
 const end=new Date(today()+"T12:00:00"),start=dateShift(end,-(reportDays-1)),from=isoDate(start);
 const inRange=r=>{const day=r.date||r.created?.slice(0,10);return day&&day>=from&&day<=today()};
 const leads=d("leads").filter(inRange),calls=d("calls").filter(inRange),ap=d("appointments").filter(inRange),retained=leads.filter(l=>["Retained","Completed"].includes(l.status)).length,answered=calls.filter(c=>c.status==="Answered").length;
 const bins=Array.from({length:7},(_,i)=>{let a=isoDate(dateShift(start,Math.floor(i*reportDays/7))),b=isoDate(dateShift(start,Math.floor((i+1)*reportDays/7)));return {label:shortDate(a),value:leads.filter(l=>{const date=l.created?.slice(0,10)||l.date||"";return date>=a&&date<b}).length}});
 const max=Math.max(1,...bins.map(b=>b.value));
 const graph='<div class="trend-chart">'+bins.map(bin=>'<div class="trend-column"><span>'+bin.value+'</span><div class="trend-track"><i style="height:'+bin.value/max*100+'%"></i></div><small>'+esc(bin.label)+'</small></div>').join("")+'</div>';
 return pageHeader("Reports","Lead performance, call activity and consultation outcomes.",'<label class="filterbox">'+ic("calendar")+'<select id="report-range" aria-label="Reporting period">'+[7,30,90].map(v=>'<option value="'+v+'" '+(v===reportDays?"selected":"")+'>Last '+v+' days</option>').join("")+'</select></label>')+
 metricGrid([metric("Leads",leads.length,retained+" retained","users"),metric("Call answer rate",calls.length?Math.round(answered/calls.length*100)+"%":"0%",answered+" of "+calls.length+" calls","phone",true),metric("Conversion rate",leads.length?Math.round(retained/leads.length*100)+"%":"0%","Retained leads","report"),metric("Booked consultations",ap.filter(a=>["Scheduled","Confirmed","Completed"].includes(a.status)).length,"During selected period","calendar",true)])+
 '<div class="dash-grid equal">'+card("Leads by source","",sourceChart(leads))+card("Leads over time","",graph)+'</div><div class="dash-grid equal">'+card("Lead status breakdown","",bars(STAGES.map(s=>[s,leads.filter(l=>l.status===s).length])))+card("Call outcomes","",bars([...CALL_OUTCOMES,"Voicemail"].map(s=>[s,calls.filter(c=>c.status===s).length]),"#71ab85"))+'</div>'+card("Data exports","Export individual CRM datasets as CSV.",'<div class="form-grid">'+Object.keys(definitions).map(k=>'<div class="integration-row">'+ic(definitions[k].icon)+'<div class="record-main"><strong>'+esc(definitions[k].title)+'</strong><small>'+d(k).length+' records</small></div>'+button("CSV","export","download","small",'data-kind="'+k+'"')+'</div>').join("")+'</div>')
}
function ownerTableStatus(rows,columns,label){
 if(Array.isArray(rows)&&rows.length)return "";
 if(ownerDataError)return '<tr><td colspan="'+columns+'"><div class="empty"><strong>Unable to load '+esc(label)+'</strong><p>'+esc(ownerDataError)+'</p>'+button("Retry","owner-data-retry","refresh")+'</div></td></tr>';
 if(Array.isArray(rows))return '<tr><td colspan="'+columns+'">'+empty("No "+label+" yet","Records will appear here.")+'</td></tr>';
 return '<tr aria-busy="true"><td colspan="'+columns+'"><div class="owner-table-skeleton" role="status" aria-label="Loading '+esc(label)+'">'+Array.from({length:3},()=>'<div><i></i><i></i><i></i></div>').join("")+'</div></td></tr>';
}
function permissionStatus(allowed){
 return '<span title="Protected system permission" class="permission-indicator '+(allowed?"permission-on":"permission-off")+'"><span class="permission-track" aria-hidden="true"><i></i></span><span>'+(allowed?"On":"Off")+'</span></span>'
}
function memberAccessSwitch(u){
 const self=u.id===state.user.id;
 return '<button type="button" class="member-access-switch '+(u.active?"is-on":"is-off")+'" role="switch" aria-checked="'+String(!!u.active)+'" aria-label="'+esc("Workspace access for "+u.name)+'" data-action="toggle-user" data-id="'+esc(u.id)+'" data-active="'+(u.active?0:1)+'" '+(self?'disabled title="Current account cannot be disabled here"':'title="'+(u.active?"Disable access":"Enable access")+'"')+'><span class="permission-track" aria-hidden="true"><i></i></span><span>'+(u.active?"On":"Off")+'</span></button>'
}
function rolePermissionSwitch(role,key){
 const policy=state.rolePolicy||{Solicitor:{readRecords:true,createRecords:true,editRecords:true},Staff:{readRecords:true,createRecords:true,editRecords:true}};
 const draft=rolePolicyDraftUid===state.user.id?rolePolicyDraft:null,values=(draft||policy)[role],value=!!values[key],blocked=key!=="readRecords"&&!values.readRecords;
 return '<button type="button" role="switch" aria-checked="'+String(value&&!blocked)+'" aria-label="'+esc(role+" "+key)+'" class="member-access-switch '+(value&&!blocked?"is-on":"is-off")+'" data-action="role-permission-toggle" data-role="'+role+'" data-key="'+key+'" data-value="'+String(!value)+'" '+(rolePermissionSaving||blocked||!state.rolePolicy?'disabled':'')+' title="'+esc(blocked?"Enable View client records first":state.rolePolicyAvailable?"Change and save permission":"Preview only until Firebase rules are published")+'"><span class="permission-track" aria-hidden="true"><i></i></span><span>'+(value&&!blocked?"On":"Off")+'</span></button>'
}
function rolePermissionsPage(){
 const policies=[
 ["Client records",[["View client records",true,"readRecords","readRecords"],["Create records & tasks",true,"createRecords","createRecords"],["Edit records & tasks",true,"editRecords","editRecords"],["Delete CRM records",true,false,false]]],
 ["Practice administration",[["View own profile",true,true,true],["View team directory",true,false,false],["Manage other team members",true,false,false],["Read firm settings",true,true,true],["Change firm settings",true,false,false]]],
 ["Audit & security",[["View activity log",true,false,false],["Record attributed audit events",true,true,true],["Edit or delete audit history",false,false,false]]]
 ];
 const cards=[["Owner","Practice administration","Full CRM access and team management","shield"],["Solicitor","Legal work","Client records, appointments and assignments","clipboard"],["Staff","Legal assistant","Client records and day-to-day workflow","users"]].map(([role,sub,desc,icon])=>'<article class="permission-role-card"><span class="permission-role-icon">'+ic(icon)+'</span><div><h3>'+esc(role)+'</h3><small>'+esc(sub)+'</small><p>'+esc(desc)+'</p></div></article>').join("");
 const rows=policies.map(([group,items])=>'<tr class="permission-group"><th colspan="4" scope="colgroup">'+esc(group)+'</th></tr>'+items.map(([label,...access])=>'<tr><th scope="row">'+esc(label)+'</th>'+access.map((on,index)=>'<td>'+(typeof on==="string"?rolePermissionSwitch(index===1?"Solicitor":"Staff",on):permissionStatus(on))+'</td>').join("")+'</tr>').join("")).join("");
 const users=state.users||[],members=users.map(u=>'<tr><td><div class="permission-member">'+avatar(u.name)+'<div><strong>'+esc(u.name)+'</strong><small>'+esc(u.email)+'</small></div></div></td><td>'+esc(u.role)+'</td><td>'+memberAccessSwitch(u)+(u.id===state.user.id?'<small class="permission-current">Current account</small>':"")+'</td></tr>').join("");
 return '<div class="permission-layout"><div class="permission-role-grid">'+cards+'</div><section class="card permission-card"><div class="card-header"><div><h2>Role permissions</h2><p>Owner-managed access · shared across Admin and Owner Portal</p></div><span class="permission-rule-label">'+ic("shield")+(state.rolePolicyAvailable?" Live permission controls":state.rolePolicyAvailable===undefined?" Loading permissions":" Firebase rules required")+"</span></div>"+(state.rolePolicyAvailable===undefined?'<div class="permission-notice">Loading role permissions…</div>':!state.rolePolicyAvailable?'<div class="permission-notice"><div><strong>Preview mode — not enforced</strong><p>Publish the updated Firestore rules to enable saved role permissions. Changes here are previews only.</p><button type="button" class="btn small" data-action="owner-data-retry">Check connection</button></div></div>':"")+'<div class="table-wrap permission-matrix"><table><thead><tr><th scope="col">Permission</th><th scope="col">Owner</th><th scope="col">Solicitor</th><th scope="col">Staff</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="permission-notice">'+ic("info")+'<div><strong>Workspace-wide client access</strong><p>Enabled roles can access all CRM records. Turning View off also blocks Create and Edit. Owner privileges, account administration, deletion, and immutable audit controls are protected. Private Team Chat remains restricted to authorised accounts.</p></div></div></section><section class="card permission-card"><div class="card-header"><div><h2>Team member access</h2><p>Switch access off to deactivate a member, or on to restore their existing role.</p></div></div><div class="table-wrap"><table class="permission-members"><thead><tr><th scope="col">Team member</th><th scope="col">Role</th><th scope="col">Workspace access</th></tr></thead><tbody>'+members+ownerTableStatus(state.users,3,"team members")+'</tbody></table></div></section></div>'
}
// HighLevel uses its own authenticated web dialer. This is an external handoff, not a SIP/API connection.
const HIGHLEVEL_HOME="https://app.gohighlevel.com/";
function highLevelLocationUrl(value){
 try{const u=new URL(String(value||"").trim());if(u.protocol!=="https:"||u.hostname!=="app.gohighlevel.com"||u.port||u.username||u.password)return "";
 const m=u.pathname.match(/^\/v2\/location\/([A-Za-z0-9_-]{5,100})(?:\/|$)/);
 return m?HIGHLEVEL_HOME+"v2/location/"+m[1]+"/contacts/smart_list/All":"";
 }catch{return ""}
}
function highLevelKey(){return "prevail-highlevel-workspace-v1:"+String(state?.user?.id||"")}
function savedHighLevelUrl(){try{return highLevelLocationUrl(localStorage.getItem(highLevelKey()))||""}catch{return ""}}
function highLevelUrl(){return savedHighLevelUrl()||HIGHLEVEL_HOME}
function highLevelIntegrationContents(){return ic("phone")+'<div class="record-main"><strong>GoHighLevel / Web Dialer</strong><small>'+esc(savedHighLevelUrl()?"Workspace link saved on this device.":"Open your signed-in HighLevel workspace.")+' Calls happen in HighLevel; log outcomes in Prevail. No automatic sync.</small></div>'+pill("External")+dialProviderSwitch()+'<div class="btn-group">'+button("Open","ghl-open","external","small")+button("Configure","ghl-config","settings","small")+'</div>'}
function configureHighLevel(){
 if(!state)return;
 openOverlay("GoHighLevel workspace","Link your existing authorised sub-account",'<div class="form-grid"><div class="field full"><label>HighLevel sub-account URL</label><input name="url" type="url" autocomplete="off" value="'+esc(savedHighLevelUrl())+'" placeholder="https://app.gohighlevel.com/v2/location/…"><small>Paste the address of your HighLevel sub-account. Leave blank to use the main login page.</small></div></div><div class="section-note">This only saves a link for your current CRM account on this browser. No login credentials or API keys are stored.</div>',cancel()+submit("Save link"),true,true,"phone");
 const form=$("#dialog-form",overlay);form.addEventListener("submit",e=>{e.preventDefault();const val=form.elements.url.value.trim(),url=highLevelLocationUrl(val);if(val&&!url){errorMessage("Use the official HighLevel sub-account URL beginning https://app.gohighlevel.com/v2/location/.");return}try{if(url)localStorage.setItem(highLevelKey(),url);else localStorage.removeItem(highLevelKey())}catch{errorMessage("Unable to save this browser’s workspace link.");return}closeOverlay();if(page==="integrations")renderView();syncDialer();toast("HighLevel workspace link saved.")});
}
async function launchHighLevelDial(el){
 if(phoneSnapshot().active||!state)return;
 if(pendingBrowserCalls.length){toast("Save the previous call outcome first.",true);return}
 const n=dialNumber(el);if(!/^\+?[0-9]{6,20}$/.test(n))throw Error("Enter a valid phone number first.");
 dialContact=dialName(el);dialValue=n;syncDialInputs();
 // Open synchronously from the user's click, with no client data in the URL.
 let copied=false,copyPromise=null;
 if(navigator.clipboard?.writeText){try{copyPromise=navigator.clipboard.writeText(n)}catch{}}else copied=fallbackCopyText(n);
 window.open(highLevelUrl(),"_blank","noopener,noreferrer");
 if(copyPromise)try{await copyPromise;copied=true}catch{copied=false}
 dialLaunched="highlevel";if(dialPanelOpen)syncDialer();
 toast(copied?"Number copied. Paste it into the HighLevel web dialer.":"HighLevel opened separately. Copy the number from Prevail and paste it in HighLevel.");
}
function settingsPage(){
 const s=state.settings,owner=state.user.role==="Owner";
 let tabs=page==="team"&&owner?[["team","Team Members"],["roles","Roles & Permissions"],["audit","Activity Log"]]:page==="integrations"&&owner?[["integrations","Business tools"]]:solicitorPortal&&!owner?[["account","My account"]]:page==="integrations"?[["integrations","Business tools"]]:[["firm","Firm & booking"],["account","My account"]];
 if(!tabs.some(t=>t[0]===settingsTab))settingsTab=tabs[0][0];
 let header=pageHeader(page==="team"?"Team Management":page==="integrations"?"Integrations":"Settings",page==="team"?"Manage your team’s workspace access.":page==="integrations"?"Manage connected business tools.":"Manage firm preferences and access.")+'<div class="subtabs">'+tabs.map(([k,v])=>'<button data-action="settings-tab" data-tab="'+k+'" class="'+(k===settingsTab?"active":"")+'">'+esc(v)+'</button>').join("")+'</div>';
 let body="";
 if(settingsTab==="firm"){
 let fields=[F("firm","Firm name","text",true),F("business_email","Business email","email"),F("business_phone","Business phone","tel"),F("consultation_fee","Consultation fee (AUD)","number",true),F("consultation_duration","Consultation duration (minutes)","number",true),F("office_start","Opening time (Sydney)","time",true),F("office_end","Closing time (Sydney)","time",true),F("intake_url","External intake form URL","url"),F("booking_url","External booking URL","url")];
 body=card("Firm details","Office hours: Monday to Friday · Australia/Sydney",'<form id="settings-form"><div class="alert"></div><div class="form-grid">'+fields.map(f=>field(f,s[f.key])).join("")+'</div><div class="section-note">Settings affect future records and booking validation. Existing appointments and fees are not changed automatically.</div>'+(owner?submit("Save settings"):'<p class="muted">Only owners can update firm settings.</p>')+'</form>');
 }else if(settingsTab==="integrations"){
 const items=[["Google Calendar","Not connected","CRM consultations and tasks use the internal Sydney calendar. External calendar synchronisation is not configured."],["Email / SMTP",state.smtp&&!state.demo?"Configured":"Not configured","Optional SMTP email delivery. Direct email delivery is not connected; use your approved mail service."],["Lead webhook",state.webhook?"Configured":"Not configured","Direct webhooks require a separately deployed authenticated Firebase Cloud Function; this static workspace logs lead sources manually."],["Australian calling / VoIP","Browser + fallback","Integrated browser dialing is available after successful Crazytel WebRTC registration. Your installed calling app remains a manual fallback."],["SMS & WhatsApp","External","Open a configured device or service to send messages; log outcomes in Conversations."],["Google Ads & Meta","Manual attribution","Capture lead source when a lead is added. A provider-specific webhook bridge is needed for direct sync."],["Intake form",s.intake_url?"Configured":"Not configured","External intake form link configured in Firm & booking."],["Payment gateway","Manual records","Record payment status here. No card details are collected or charged by this CRM."]];
 body=card("Communication & lead integrations","Configuration status for this installation",'<div class="integration-row" id="crazytel-integration">'+crazytelIntegrationContents()+'</div><div class="integration-row" id="highlevel-integration">'+highLevelIntegrationContents()+'</div>'+items.map(([name,status,desc])=>'<div class="integration-row">'+ic("settings")+'<div class="record-main"><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small></div>'+pill(status)+'</div>').join("")+'<div class="section-note">Provider credentials are not included in the ZIP. See the setup guide for server configuration and integration boundaries.</div>');
 }else if(settingsTab==="account"){
 body=state.authProvider==="firebase"?card("Account security",state.user.email+" · "+state.user.role,'<div class="section-note">Your password is managed by Firebase Authentication. Request a secure password-reset email to your registered address. Never share your password with the CRM team.</div>'+button("Send password reset","firebase-reset","inbox","primary")):card("Account security",state.user.email+" · "+state.user.role,'<form id="password-form"><div class="form-grid">'+field(F("current","Current password","password",true),"")+field(F("password","New password","password",true),"")+'</div><p class="hint">Use at least 14 characters. Changing your password revokes other sessions.</p>'+submit("Change password")+'</form>');
 }else if(settingsTab==="team"){
 body=card("Team access","Owners can add and deactivate workspace users.",'<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Workspace access</th></tr></thead><tbody>'+(state.users||[]).map(u=>'<tr><td>'+esc(u.name)+'</td><td>'+esc(u.email)+(state.authProvider==="firebase"&&!u.firebase_uid?' <span class="muted">(Not linked)</span>':"")+'</td><td>'+esc(u.role)+'</td><td>'+pill(u.active?"Active":"Disabled")+'</td><td>'+(memberAccessSwitch(u)+(u.id===state.user.id?'<small class="permission-current">Current account</small>':""))+'</td></tr>').join("")+ownerTableStatus(state.users,5,"team members")+'</tbody></table></div>',button("Add user","new-user","plus","primary"));
 }else if(settingsTab==="roles"){
 body=rolePermissionsPage();
 }else if(settingsTab==="audit"){
 body=card("Audit history","Most recent 100 actions. Client notes are excluded.",'<div class="table-wrap audit-table-scroll" role="region" aria-label="Scrollable activity log" tabindex="0"><table><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Record</th></tr></thead><tbody>'+(state.audit||[]).map(a=>'<tr><td>'+esc(a.created.slice(0,19).replace("T"," "))+'</td><td>'+esc(a.actor)+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.detail)+'</td></tr>').join("")+ownerTableStatus(state.audit,4,"activity records")+'</tbody></table></div>')
 }return header+body
}
/* Workspace channels use existing, authorised Firebase records. No demo counts,
   fake deliveries, audio recordings or background provider connections. */
function chron(r){return r.created||((r.date||r.sent_date||r.completed_date||r.next_followup||"")+"T"+(r.time||"00:00"))}
function sortRecent(rows){return [...rows].sort((a,b)=>chron(b).localeCompare(chron(a)))}
function shortDate(v){return v?new Date(v.slice(0,10)+"T12:00:00").toLocaleDateString("en-AU",{month:"short",day:"numeric"}):""}
const threadStampFormatter=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Sydney",hour:"numeric",minute:"2-digit"});
function stamp(r){const t=r.created?new Date(r.created):null;return t&&!isNaN(t)?threadStampFormatter.format(t):r.time?fmtTime(r.time):shortDate(r.date)}
function person(name){
 const existing=d("contacts").find(c=>c.name===name)||d("leads").find(c=>c.name===name);
 if(existing)return existing;
 const call=sortRecent(d("calls").filter(c=>c.contact===name&&c.phone))[0];
 const email=sortRecent(d("conversations").filter(c=>c.contact===name&&c.channel==="Email"&&c.direction==="Outbound"&&c.recipient))[0];
 return {name,phone:call?.phone||contactBrowserDrafts(name).find(x=>x.phone)?.phone||"",email:email?.recipient||""}
}
function callPhoneKey(v){const raw=String(v||"").trim();if(!/^[+\d().\s-]+$/.test(raw))return "";const digits=raw.replace(/\D/g,"");return digits.length>=8?digits.replace(/^(?:0061|61)(?=[23478]\d{8}$)/,"0"):""}
function callContactName(r){
 const name=String(r.contact||"").trim(),phone=callPhoneKey(r.phone)||callPhoneKey(name);
 // Only resolve number-only or unknown call labels; do not reassign named calls.
 if(!phone||(name&&!callPhoneKey(name)&&!/^unknown(?: caller)?$/i.test(name)))return name;
 const rows=[...d("contacts"),...d("leads")],names=[...new Set(rows.filter(p=>callPhoneKey(p.phone)===phone).map(p=>String(p.name||"").trim()).filter(Boolean))];
 return names.length===1?names[0]:name;
}
function matching(kind,name){return d(kind).filter(r=>(kind==="calls"?callContactName(r):r.contact)===name)}
function noteRecord(r){return r.channel==="Other"&&r.subject===NOTE_SUBJECT}
function workspaceActivity(name){
 const names=name?x=>(x.contact||x.name)===name:()=>true;
 const types=[
  ["leads","users",r=>"New enquiry · "+r.name,r=>r.source+" · "+r.service],
  ["calls","phone",r=>r.direction+" call · "+r.contact,r=>r.status+(r.duration?" · "+r.duration+" min":"")],
  ["conversations","message",r=>(noteRecord(r)?"Annotation added":r.channel+" · "+r.status)+" · "+r.contact,r=>r.subject||r.channel],
  ["intakes","clipboard",r=>"Intake · "+r.contact,r=>r.status],
  ["appointments","calendar",r=>"Consultation · "+r.contact,r=>r.status+" · "+fmtDate(r.date)],
  ["tasks","tasks",r=>r.title,r=>r.status+" · "+fmtDate(r.date)]
 ];
 return types.flatMap(([kind,icon,title,sub])=>d(kind).filter(names).map(r=>({kind,icon,title:title(r),sub:sub(r),r}))).sort((a,b)=>chron(b.r).localeCompare(chron(a.r)))
}
function activityList(items){
 return items.length?'<div class="activity-list">'+items.map(({kind,icon,title,sub,r})=>'<button class="activity-row" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'"><span class="activity-icon activity-'+kind+'">'+ic(icon)+'</span><div><strong>'+esc(title)+'</strong><small>'+esc(sub||"")+'</small></div><time>'+esc(shortDate(r.date||r.created||r.sent_date))+'</time></button>').join("")+'</div>':empty("No activity yet","Your recorded calls, enquiries and follow-ups will appear here.")
}

function groupedByContact(rows,key){
 const groups=new Map();
 for(const r of rows){const name=key(r);if(!name)continue;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(r)}
 return groups
}
let inboxStatus="New Lead",inboxRailCollapsed=true;
const inboxComposerDrafts=new Map();
function clearInboxSelection(){
 if(selectedThread){const saved=captureIntakeComposer();if(saved&&(saved.message.trim()||saved.subject.trim()))inboxComposerDrafts.set(selectedThread,saved)}
 selectedThread="";focusedConversationTask="";threadMobileOpen=false;threadComposeMode="Note";
 profileSectionsOpen.clear();for(const section of defaultProfileSections)profileSectionsOpen.add(section);
}
function switchInboxStatus(status){
 if(busy||!discardIntakeWorkspace())return;
 clearInboxSelection();inboxStatus=status;threadQuery="";renderView();resetInboxScroll();
}
try{inboxRailCollapsed=localStorage.getItem("prevail-inbox-rail-v2")!=="expanded"}catch{}
const INBOX_STAGE_ITEMS=[["New Lead","userAdd"],["On Hold","clock"],["In Progress","pipeline"],["Client","briefcase"],["Closed","check"],["Lost Lead","close"]];
function threadStageRecord(t){
 if(!t)return null;
 return t.contact?.id?t.contact:d("contacts").find(c=>c.name===t.name)||t.lead||d("leads").find(l=>l.name===t.name)||null;
}
function inboxStageGroup(r){
 const stage=r?stageDisplay(contactStage(r)):"New Lead";
 return INBOX_STAGE_ITEMS.some(([v])=>v===stage)?stage:"Other";
}
function inboxThreadStatus(t){return inboxStageGroup(threadStageRecord(t))}
function inboxVisibleThreads(threads){return threadQuery.trim()?threads:threads.filter(t=>inboxThreadStatus(t)===inboxStatus)}
function inboxStatusRail(threads){
 const counts=new Map();for(const t of threads){const k=inboxThreadStatus(t);counts.set(k,(counts.get(k)||0)+1)}
 const items=counts.get("Other")||inboxStatus==="Other"?[...INBOX_STAGE_ITEMS,["Other","tag"]]:INBOX_STAGE_ITEMS;
 const toggle='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m4-11 3 3-3 3"/></svg>';
 return '<nav class="inbox-stage-rail '+(inboxRailCollapsed?'is-collapsed':'is-expanded')+'" aria-label="Conversation stages"><button type="button" class="inbox-stage-toggle" data-action="inbox-rail-toggle" title="'+(inboxRailCollapsed?'Expand':'Collapse')+' stage navigation" aria-label="'+(inboxRailCollapsed?'Expand':'Collapse')+' stage navigation" aria-expanded="'+!inboxRailCollapsed+'">'+toggle+'</button>'+items.map(([v,icon])=>{const count=counts.get(v)||0,active=v===inboxStatus;return '<button type="button" class="inbox-stage-button '+stageTone(v)+(active?' is-active':'')+'" data-action="inbox-status" data-status="'+esc(v)+'" aria-pressed="'+active+'" aria-label="'+esc(v+' · '+count)+'" title="'+esc(v+' · '+count)+'">'+ic(icon)+'<span class="inbox-stage-label">'+esc(v)+'</span><span class="inbox-stage-count">'+count+'</span></button>'}).join("")+'</nav>'
}
function taskContactLink(t,withAvatar=false){
 const name=String(t.contact||"").trim();if(!name)return "—";
 if(!canNavigate("conversations"))return '<span class="name-cell">'+(withAvatar?avatar(name):"")+esc(name)+'</span>';
 return '<button type="button" class="name-cell task-contact-link" data-action="task-open-conversation" data-id="'+esc(t.id)+'" title="Open conversation and task" aria-label="Open '+esc(name)+' conversation and task">'+(withAvatar?avatar(name):ic("message"))+'<span>'+esc(name)+'</span>'+ic("chevron")+'</button>';
}
function taskNoticeKey(t){return "task-assigned:"+t.id+":"+(t.created||"")}
function taskIsNew(t){return !doneTask(t)&&!notificationRead.has(taskNoticeKey(t))}
function contactTaskBadge(name){const tasks=matching("tasks",name).filter(t=>!doneTask(t));if(!tasks.length)return "";const fresh=tasks.some(taskIsNew);return '<span class="thread-task-indicator '+(fresh?"is-new":"")+'" title="'+esc(tasks.length+" pending task"+(tasks.length===1?"":"s")+(fresh?" · New":""))+'"><i></i>'+esc(fresh?"New task"+(tasks.length>1?"s · "+tasks.length:""):tasks.length+" task"+(tasks.length===1?"":"s"))+'</span>'}
function markTaskNotificationsRead(name){
 let changed=false;for(const t of matching("tasks",name))if(taskIsNew(t)){notificationRead.add(taskNoticeKey(t));changed=true}
 if(changed){saveNotificationReads();updateNotificationUI()}
}
const conversationTaskModes=new Map();
const taskCompletionTime=t=>Date.parse(t.completed_at||t.updated||t.created||"")||0;
function conversationTaskMarkup(name,now=Date.now()){
 const all=matching("tasks",name);
 if(!all.length)return "";
 const open=sortTasks(all.filter(t=>!doneTask(t))),completed=all.filter(doneTask).sort((a,b)=>taskCompletionTime(b)-taskCompletionTime(a));
 const mode=conversationTaskModes.get(name)||"auto",expanded=mode==="history"||(mode==="auto"&&open.length>0);
 const visible=mode==="history"?[...open,...completed]:open,selected=visible.find(t=>t.id===focusedConversationTask);
 const active=selected||visible[0],index=visible.indexOf(active),items=active?[active]:[];
 const step=(offset,icon,label)=>{const target=visible[index+offset];return '<button type="button" class="thread-task-step" data-action="thread-task-page" data-id="'+esc(target?.id||"")+'" aria-label="'+label+'" title="'+label+'"'+(target?"":" disabled")+'>'+ic(icon)+'</button>';};
 const pager=visible.length>1?'<nav class="thread-task-pager" aria-label="Related task navigation">'+step(-1,"left","Previous task")+'<span>'+(index+1)+' / '+visible.length+'</span>'+step(1,"chevron","Next task")+'</nav>':"";
 const recent=mode==="history"?[]:completed.filter(t=>taskCompletionTime(t)>0&&taskCompletionTime(t)+3600000>now);
 const expiry=recent.length?Math.min(...recent.map(t=>taskCompletionTime(t)+3600000)):0;
 const recentMarkup=recent.length?'<button type="button" class="thread-task-recent" data-action="task-open-conversation" data-id="'+esc(recent[0].id)+'" data-task-completed-until="'+expiry+'" title="View completed task">'+ic("check")+'<strong>Completed</strong><span>'+esc(recent[0].title||"Task")+(recent.length>1?' · +'+(recent.length-1)+' more':'')+'</span>'+ic("chevron")+'</button>':"";
 return '<section class="thread-tasks-panel" aria-label="Related tasks"><header><button type="button" class="thread-task-toggle" data-action="thread-task-toggle" aria-expanded="'+expanded+'" aria-controls="related-task-list">'+ic("tasks")+'<strong>Related tasks</strong><span class="thread-task-count">'+open.length+' pending</span>'+ic("down")+'</button><div class="thread-task-header-actions">'+(completed.length&&open.length&&mode!=="history"&&expanded?button("Completed ("+completed.length+")","thread-task-history","clock","small"):"")+button("Add task","related","plus","small",'data-kind="tasks" data-name="'+esc(name)+'"')+'</div></header>'+recentMarkup+(expanded?'<div id="related-task-list" class="thread-task-list">'+items.map(t=>'<article class="thread-task-card '+(t.id===focusedConversationTask?"is-focused ":"")+(doneTask(t)?"is-completed":"")+'" data-conversation-task-id="'+esc(t.id)+'" tabindex="-1"><div class="thread-task-card-heading"><strong>'+esc(t.title||"Task")+'</strong><div>'+pill(t.priority)+pill(t.status)+'</div></div><div class="thread-task-card-meta">'+ic("calendar")+'<span>'+esc(t.date?fmtDate(t.date):"No due date")+'</span>'+ic("users")+'<span>'+esc(t.assigned||"Unassigned")+'</span>'+(t.assigned_by?'<span>Assigned by '+esc(t.assigned_by)+'</span>':"")+'</div>'+(t.notes?'<div class="thread-task-instructions" tabindex="0" aria-label="Task instructions">'+esc(t.notes)+'</div>':"")+'<div class="thread-task-card-footer">'+pager+'<div class="thread-task-card-actions">'+button("Details","detail","eye","small",'data-kind="tasks" data-id="'+esc(t.id)+'"')+(!doneTask(t)&&(state.user.role==="Owner"||assignedToMe(t))?button("Done","conversation-task-state","check","small primary",'data-id="'+esc(t.id)+'" data-status="Completed"'):"")+'</div></div></article>').join("")+'</div>':"")+'</section>'
}
function refreshConversationTaskPanel(){
 if(page!=="conversations"||!selectedThread)return;
 const panel=$("#thread-related-tasks");if(!panel)return;
 const prev=panel.querySelector(".thread-task-list")?.scrollTop||0;
 const signature=()=>[panel.querySelector(".thread-task-toggle")?.getAttribute("aria-expanded"),panel.querySelector("[data-conversation-task-id]")?.dataset.conversationTaskId,panel.querySelector("[data-task-completed-until]")?.dataset.id].join("|");
 const before=signature();panel.innerHTML=conversationTaskMarkup(selectedThread);const list=panel.querySelector(".thread-task-list");if(list)list.scrollTop=prev;
 if(before!==signature())workspaceEnter(panel,3);
}
function toggleConversationTaskPanel(history=false){
 if(!selectedThread)return;
 const expanded=$("#thread-related-tasks .thread-task-toggle")?.getAttribute("aria-expanded")==="true";
 focusedConversationTask="";
 conversationTaskModes.set(selectedThread,history?"history":expanded?"closed":"history");
 refreshConversationTaskPanel();
 $("#thread-related-tasks .thread-task-toggle")?.focus({preventScroll:true});
}
function expireConversationTaskPreview(){
 const preview=$("[data-task-completed-until]");
 if(preview&&Number(preview.dataset.taskCompletedUntil)<=Date.now())refreshConversationTaskPanel();
}
setInterval(expireConversationTaskPreview,10000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)expireConversationTaskPreview()});
function refreshConversationTasks(){
 if(page!=="conversations"||!selectedThread)return;
 refreshConversationTaskPanel();
 refreshThreadInbox();
 const t={name:selectedThread,p:person(selectedThread),lead:d("leads").find(r=>r.name===selectedThread),messages:sortRecent(matching("conversations",selectedThread)),calls:sortRecent(matching("calls",selectedThread))};
 const history=$("#thread-history-content"),scroll=$("#thread-scroll");if(history){const previous=scroll?.scrollTop||0,near=scroll&&scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<80;history.innerHTML=threadTimeline(t);history.dataset.empty=String(timelineItems(t).length===0);history.hidden=timelineItems(t).length===0&&contactBrowserDrafts(t.name).length>0;if(scroll)scroll.scrollTop=near?scroll.scrollHeight:previous}
 if(!document.activeElement?.closest(".thread-aside")&&inlineProfileDrafts.size===0)refreshInlineProfile();
}
function openTaskConversation(id){
 const t=record("tasks",id);if(!t||!t.contact){toast("This task has no linked contact.",true);return}
 const all=directoryRows().filter(r=>r.name===t.contact);if(all.length>1){toast("More than one contact has this name. Resolve the duplicate contacts before opening this task.",true);return}
 if(!canNavigate("conversations")){detail("tasks",id);return}
 if(doneTask(t))conversationTaskModes.set(t.contact,"history");else conversationTaskModes.delete(t.contact);
 if(page==="conversations"&&selectedThread===t.contact&&!intakeActiveFor(t.contact)&&!overlay.innerHTML){focusedConversationTask=id;markTaskNotificationsRead(t.contact);refreshConversationTasks();const el=$$("[data-conversation-task-id]").find(x=>x.dataset.conversationTaskId===id);el?.focus({preventScroll:true});el?.scrollIntoView({block:"nearest"});return}
 navigate("conversations",{name:t.contact,taskId:id});
}
async function changeConversationTask(id,status,el){
 const task=record("tasks",id);if(!task||!(state.user.role==="Owner"||assignedToMe(task))||busy)return;
 if(!["To do","Completed","In progress"].includes(status))return;
 const previous=$("#view [data-task-progress]")?Number($("#view [data-task-progress]").dataset.taskProgress):null;busy=true;if(el)el.disabled=true;
 try{const result=await api("records/tasks/"+id,"PUT",{status});if(result.relatedChanged||!applyAcknowledgedRecord("tasks",result))await refresh();else syncNotificationState();conversationTaskModes.delete(task.contact);if(page==="conversations"){focusedConversationTask=status==="Completed"?"":id;refreshConversationTasks()}else{render();animateTaskProgress(previous)}toast("Task status updated");return true}
 catch(err){toast(err.message,true);return false}
 finally{busy=false;if(el?.isConnected)el.disabled=false}
}
function threadPeople(){
 const contacts=groupedByContact(d("contacts"),r=>r.name),leads=groupedByContact(d("leads"),r=>r.name),messagesBy=groupedByContact(d("conversations"),r=>r.contact),callsBy=groupedByContact(d("calls"),callContactName),draftsBy=groupedByContact(allBrowserDrafts(),r=>String(r.contact||"").trim()),tasksBy=groupedByContact(d("tasks"),r=>r.contact);
 const names=new Set([...contacts.keys(),...leads.keys(),...messagesBy.keys(),...callsBy.keys(),...draftsBy.keys(),...tasksBy.keys()]),query=threadQuery.toLowerCase(),result=[];
 for(const name of names){
  const messages=sortRecent(messagesBy.get(name)||[]),calls=sortRecent(callsBy.get(name)||[]),drafts=draftsBy.get(name)||[],lead=leads.get(name)?.[0],existing=contacts.get(name)?.[0]||lead;
  const p=existing||{name,phone:calls.find(c=>c.phone)?.phone||drafts.find(c=>c.phone)?.phone||"",email:messages.find(r=>r.channel==="Email"&&r.direction==="Outbound"&&r.recipient)?.recipient||""};
  if(query&&![name,p.email,p.phone,p.tags,lead?.tags,...messages.map(r=>r.message),...calls.map(r=>r.notes),...(tasksBy.get(name)||[]).map(r=>r.title)].some(v=>String(v||"").toLowerCase().includes(query)))continue;
  if(threadChannel!=="All"&&!(threadChannel==="Follow-up"&&(lead?.next_followup||calls.some(c=>c.next_followup)||drafts.some(c=>c.followup_status==="Need follow-up")||(tasksBy.get(name)||[]).some(x=>!doneTask(x)))||threadChannel==="Calls"&&(calls.length||drafts.length)||messages.some(r=>r.channel===threadChannel)))continue;
  const tasks=tasksBy.get(name)||[],last=messages[0]&&calls[0]?(chron(messages[0]).localeCompare(chron(calls[0]))>=0?messages[0]:calls[0]):messages[0]||calls[0];
  result.push({name,p,contact:contacts.get(name)?.[0],messages,calls,last,lead,drafts,tasks})
 }
 return result.sort((a,b)=>{
  // No-history contacts always go after actual activity; "T00:00" previously sorted ahead of dates.
  if(threadSort==="Newest"&&Boolean(a.drafts.length)!==Boolean(b.drafts.length))return Number(Boolean(b.drafts.length))-Number(Boolean(a.drafts.length));
  const aNew=a.tasks.some(taskIsNew),bNew=b.tasks.some(taskIsNew);if(threadSort==="Newest"&&aNew!==bNew)return Number(bNew)-Number(aNew);
  const aHas=!!a.last,bHas=!!b.last;if(aHas!==bHas)return Number(bHas)-Number(aHas);
  const order=(b.last?chron(b.last):"").localeCompare(a.last?chron(a.last):"");
  return (threadSort==="Oldest"?-order:order)||a.name.localeCompare(b.name)
 })
}
function inboxPriorityMarkup(kind,id,value){
 return '<span class="inbox-priority-chip '+priorityColor(value)+'" data-inbox-priority-kind="'+esc(kind||"")+'" data-inbox-priority-id="'+esc(id||"")+'" title="Priority: '+esc(value||"Not set")+'" aria-label="Priority: '+esc(value||"Not set")+'">'+ic("flag")+'<span class="inbox-chip-value">'+esc(value||"No priority")+'</span></span>'
}
function inboxStatusMarkup(id,value){
 return '<span class="inbox-status-chip '+stageTone(value)+'" data-inbox-stage-id="'+esc(id||"")+'" title="Stage: '+esc(value)+'" aria-label="Stage: '+esc(value)+'"><span class="inbox-status-dot" aria-hidden="true"></span><span class="inbox-chip-value">'+esc(value)+'</span></span>'
}
function inboxRowBadges(t){
 const contact=t.contact,priorityRecord=t.lead?.id?t.lead:contact,kind=t.lead?.id?"leads":"contacts",id=priorityRecord?.id,key=kind+":"+id,stageRecord=threadStageRecord(t);
 const priority=id?(threadPriorityPending.get(key)??normalizedPriority(priorityRecord.priority)):"",stage=stageRecord?stageDisplay(contactStage(stageRecord)):"New Lead";
 return '<div class="thread-row-badges">'+inboxPriorityMarkup(kind,id,priority)+inboxStatusMarkup(stageRecord?.id,stage)+'</div>'
}
function syncInboxChip(el,value,label,color,colors,fallback){
 for(const c of colors)el.classList.toggle(c,c===color);
 const text=$(".inbox-chip-value",el);if(text)text.textContent=value||fallback;
 el.setAttribute("title",label+": "+(value||"Not set"));el.setAttribute("aria-label",label+": "+(value||"Not set"))
}
function threadRow(t){let preview=t.drafts?.length?(t.drafts.some(x=>x===activeBrowserDraft)?"Call in progress · Draft":"Call outcome pending"):t.last?.message||t.last?.notes||(t.last?.status?"Call · "+t.last.status:(t.tasks||[]).find(x=>!doneTask(x))?.title||"No communications yet");return '<button class="thread-row '+(selectedThread===t.name?"selected":"")+'" data-action="select-thread" data-name="'+esc(t.name)+'">'+avatar(t.name)+'<div class="thread-text"><strong>'+'<span class="thread-name-label">'+esc(t.name)+'</span>'+contactTaskBadge(t.name)+'</strong><small>'+esc(preview)+'</small></div><div class="thread-time"><span>'+esc(t.last?stamp(t.last):"")+'</span>'+(t.last?ic(t.last.channel?"message":"phone"):"")+'</div>'+inboxRowBadges(t)+'</button>'}
function threadList(threads=threadPeople()){
 return threads.length?threads.map(threadRow).join(""):empty("No conversations found","Add a contact or start a conversation.")
}
let inboxScrollPosition=0;
function rememberInboxScroll(){
 const items=$("#thread-list-items");if(items&&items.clientHeight>0)inboxScrollPosition=items.scrollTop
}
function restoreInboxScroll(){
 const items=$("#thread-list-items");if(items&&items.clientHeight>0)items.scrollTop=inboxScrollPosition
}
function resetInboxScroll(){
 inboxScrollPosition=0;restoreInboxScroll()
}
function refreshThreadInbox(reset=false){
 if(!reset)rememberInboxScroll();else inboxScrollPosition=0;
 const all=threadPeople(),threads=inboxVisibleThreads(all),items=$("#thread-list-items"),count=$(".thread-filter-row span");const rail=$("#inbox-status-rail");if(rail)rail.innerHTML=inboxStatusRail(all);
 if(items){items.innerHTML=threadList(threads);restoreInboxScroll()}if(count)count.textContent=threads.length+" contacts";
}
function applyAcknowledgedRecord(kind,result){
 const r=result?.record;if(!state||!r||r.kind!==kind||!r.id||r.id!==result.id||!r.created||!r.updated)return null;
 const found=record(kind,r.id);if(found){Object.assign(found,r);return found}
 if(!Array.isArray(state[kind]))state[kind]=[];state[kind].push(r);return r
}
function paintSavedConversation(contact){
 if(!state||page!=="conversations")return;
 refreshThreadInbox();
 if(selectedThread===contact){
  const t={name:contact,p:person(contact),lead:d("leads").find(r=>r.name===contact),messages:sortRecent(matching("conversations",contact)),calls:sortRecent(matching("calls",contact))};
  const history=$("#thread-history-content"),scroll=$("#thread-scroll");
  if(history){const prior=new Set($$("[data-timeline-author-id]",history).map(n=>n.dataset.timelineAuthorKind+":"+n.dataset.timelineAuthorId));history.innerHTML=threadTimeline(t);history.dataset.empty="false";history.hidden=false;
  for(const n of $$("[data-timeline-author-id]",history)){if(!prior.has(n.dataset.timelineAuthorKind+":"+n.dataset.timelineAuthorId))workspaceEnter(n.closest("article"),5)}
 }
  refreshConversationDraftPreview(false);if(scroll)scroll.scrollTop=scroll.scrollHeight;
 }
 const badge=$('.nav [data-page="conversations"] .nav-count');if(badge)badge.textContent=String(new Set(d("conversations").map(r=>r.contact)).size)
}
function threadDialerExpanded(name){
 return dialPanelOpen&&!dialMinimized&&(phoneSnapshot().active||dialContact===name)
}
function threadHeaderActions(t){
 const name=t?.name||"",p=t?.p||{},attr='data-name="'+esc(name)+'"',expanded=threadDialerExpanded(name);
 const dialTitle=expanded?"Close floating dialer":"Open floating dialer";
 return '<div class="btn-group thread-header-actions">'+button("","thread-dialer-toggle","phone","icon-only thread-phone-button"+(expanded?" is-open":""),'title="'+dialTitle+'" aria-label="'+dialTitle+'" aria-expanded="'+expanded+'" aria-controls="dial-panel" '+attr+' data-phone="'+esc(p.phone||"")+'"')+'</div>'
}
function topConversationActions(){
 return '<div id="top-conversation-actions" class="top-conversation-actions"'+(page==="conversations"?"":" hidden")+'>'+button("","top-add-contact","userAdd","icon-only top-conversation-icon",'title="Add contact" aria-label="Add contact"')+button("","top-new-conversation","message","icon-only top-conversation-icon",'title="New conversation" aria-label="New conversation"')+'</div>'
}
function threadHeader(t){
 const p=t?.p||{};
 return '<header class="thread-header">'+(t?'<button type="button" class="icon-btn thread-back" data-action="thread-back" title="Back to conversations" aria-label="Back to conversations">'+ic("left")+'</button>'+avatar(t.name)+'<div class="thread-contact"><h2>'+esc(t.name)+'</h2><div>'+(p.phone?ic("phone")+' '+esc(p.phone):p.email?ic("inbox")+' '+esc(p.email):pill(p.type==="Not Proceeding"?"Not Proceeding":t.lead?"Lead":p.type||"Contact"))+'</div></div>':'<div class="thread-contact"><h2>No contact selected</h2></div>')+'<div class="thread-header-controls">'+threadAssignmentControl(t,"header")+threadPriorityControl(t,"header")+threadWorkflowControl(t)+threadHeaderActions(t)+'</div></header>'
}
function threadCreatedDay(r){
 const t=new Date(r.created||"");
 return isNaN(t)?"":new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"}).format(t)
}
function threadCreatedTime(r){
 const t=new Date(r.created||"");
 return isNaN(t)?"":new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(t)
}
function timelineEntry(kind,r,activity=null){
 const system=!!activity,createdDay=threadCreatedDay(r);
 const day=(system?createdDay:r.date)||createdDay||r.sent_date||"";
 const explicit=kind==="calls"&&/^\d{2}:\d{2}$/.test(r.time||"")?r.time+":00":"";
 const time=explicit||(createdDay===day?threadCreatedTime(r):"");
 return {kind,r,activity,day,time,key:(day||"0000-00-00")+"T"+(time||"00:00:00")}
}
function timelineItems(t){
 return [...t.messages.map(r=>timelineEntry("conversations",r)),...t.calls.map(r=>timelineEntry("calls",r)),...workspaceActivity(t.name).filter(x=>!["calls","conversations"].includes(x.kind)).map(x=>timelineEntry(x.kind,x.r,x))].sort((a,b)=>a.key.localeCompare(b.key)||(a.r.created||"").localeCompare(b.r.created||""))
}
function timelineTime(entry){
 return entry.time?fmtTime(entry.time.slice(0,5)):""
}
function timelineDetail(kind,r,description){
 return '<button type="button" class="timeline-detail" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'" title="'+esc(description)+'" aria-label="'+esc(description)+'">'+ic("more")+'</button>'
}
function timelineMeta(entry,extra=""){
 return '<div class="timeline-meta">'+(extra?'<span>'+esc(extra)+'</span>':"")+(timelineTime(entry)?'<time>'+esc(timelineTime(entry))+'</time>':"")+timelineDetail(entry.kind,entry.r,"View record details")+'</div>'
}
function timelineCallDuration(r){
 const exact=String(r.notes||"").match(/Browser call duration:\s*(\d+:\d{2}(?::\d{2})?)/i);
 if(exact)return exact[1];
 return Number(r.duration)>0?String(r.duration)+" min":"—"
}
function timelineAuthorIdentity(r,kind){
 const name=String(r.author_name||"").trim();
 if(name)return {name,known:true};
 const audit=(state?.audit||[]).find(a=>a.action==="Created"&&a.detail===kind+" #"+r.id);
 const uid=String(r.author_uid||audit?.actorUid||"");
 const actor=String(audit?.actor||"").trim();
 const member=[state?.user,...(state?.users||[])].filter(Boolean).find(u=>(uid&&String(u.id)===uid)||(!uid&&actor&&String(u.email||"").toLowerCase()===actor.toLowerCase()));
 if(member?.name)return {name:member.name,known:true};
 if(actor)return {name:actor,known:true};
 return {name:"Author not recorded",known:false}
}
function timelineEventInfo(kind,r){
 if(kind==="calls")return {icon:"phone",tone:"call",label:(r.direction||"Phone")+" call"};
 if(noteRecord(r))return {icon:"note",tone:"note",label:"Private note"};
 if(r.channel==="Email")return {icon:"inbox",tone:"email",label:(r.direction||"")+" email"};
 return {icon:"message",tone:"text",label:r.channel||"Message"}
}
function timelineAuthorVisual(identity,event){
 const name=identity.name;
 return '<span class="timeline-author-avatar" title="'+esc(name)+'">'+(identity.known?nameAvatar(name,"timeline-person-avatar"):'<span class="timeline-person-avatar timeline-person-unknown">'+ic("users")+'</span>')+'<span class="timeline-activity-icon '+event.tone+'-event-icon" title="'+esc(event.label)+'" aria-label="'+esc(event.label)+'">'+ic(event.icon)+'</span></span>'
}
function timelineAuthorHeader(r,kind,secondary="",event=timelineEventInfo(kind,r)){
 const identity=timelineAuthorIdentity(r,kind);
 return '<div class="timeline-author-identity" data-timeline-author-kind="'+esc(kind)+'" data-timeline-author-id="'+esc(r.id||"")+'">'+timelineAuthorVisual(identity,event)+'<div class="timeline-author-copy"><strong class="timeline-author-name">'+esc(identity.name)+'</strong>'+(secondary?'<small>'+esc(secondary)+'</small>':"")+'</div></div>'
}
function syncTimelineAuthorLabels(){
 $$("[data-timeline-author-id]").forEach(el=>{
  const kind=el.dataset.timelineAuthorKind,r=state&&el.dataset.timelineAuthorId&&record(kind,el.dataset.timelineAuthorId);if(!r)return;
  const name=$(".timeline-author-name",el),visual=$(".timeline-author-avatar",el),identity=timelineAuthorIdentity(r,kind);
  if(name)name.textContent=identity.name;
  if(visual)visual.outerHTML=timelineAuthorVisual(identity,timelineEventInfo(kind,r))
 })
}
let legacyTimelineRequestedFor="";
function loadTimelineDirectory(){
 if(state?.user?.role!=="Owner")return;
 const uid=state.user.id;
 const legacy=[...matching("conversations",selectedThread),...matching("calls",selectedThread)].some(r=>!r.author_name);
 if(!legacy||legacyTimelineRequestedFor===uid){void loadDirectory();return}
 legacyTimelineRequestedFor=uid;
 // Legacy records can only be identified using real creation audit events.
 // Owner-only history is fetched asynchronously; never block the Inbox.
 void api("owner-state").then(result=>{
  if(state?.user.id!==uid)return;
  if(Array.isArray(result.audit))state.audit=result.audit;
  if(Array.isArray(result.users)){state.users=result.users;directoryReady=true;syncThreadAssignmentControls()}
  syncTimelineAuthorLabels()
 }).catch(()=>{if(state?.user.id===uid)void loadDirectory()})
}
function formatAIAnnotation(r){
 if(r.author_name!=="AI Prevail Family Law")return esc(r.message);
 return String(r.message??"").split(/\r?\n/).filter(line=>!/^CLIENT INFO\s*$/i.test(line.trim())).map(line=>{
  const match=line.match(/^((?:Area of law|When looking to obtain legal advice|When are you looking to obtain legal assistance\??|Have you and your partner separated\?|Enquiry reason|Reason for enquiry|Preferred contact method|Additional intake details|Other intake details|Solicitor instructions):)(.*)$/i);
  return match?"<strong>"+esc(match[1])+"</strong>"+esc(match[2]):esc(line);
 }).join("\n");
}
function timelineCard(t,entry){
 const {r,kind,activity}=entry;
 if(kind==="tasks"&&activity){return '<div class="timeline-system"><button type="button" class="timeline-system-event" data-action="task-open-conversation" data-id="'+esc(r.id)+'">'+ic("tasks")+'<span>'+esc(r.title||"Task")+' · '+esc(r.status)+'</span>'+ic("chevron")+'</button></div>'}
 if(activity){
  return '<div class="timeline-system"><button type="button" class="timeline-system-event" data-action="detail" data-kind="'+kind+'" data-id="'+esc(r.id)+'">'+ic(activity.icon)+'<span>'+esc(activity.title)+(activity.sub?' · '+esc(activity.sub):"")+'</span>'+(timelineTime(entry)?'<time>'+esc(timelineTime(entry))+'</time>':"")+'</button></div>'
 }
 const outbound=r.direction==="Outbound",direction=outbound?"outbound":"inbound";
 if(kind==="calls"){
  const note=String(r.notes||"").replace(/^Browser call duration:\s*\d+:\d{2}(?::\d{2})?\.\s*/i,"");
  const secondary=(r.direction||"Phone")+" call"+(r.phone?" · "+r.phone:"");
  return '<article class="timeline-row timeline-call '+direction+'"><div class="timeline-card call-event"><div class="timeline-card-head">'+timelineAuthorHeader(r,kind,secondary)+pill(r.status)+'</div><div class="call-summary"><span>'+ic("clock")+' Duration <strong>'+esc(timelineCallDuration(r))+'</strong></span>'+(r.followup_status?'<span class="call-followup-decision">'+ic("tasks")+' '+pill(r.followup_status)+'</span>':"")+(r.next_followup?'<span>'+ic("calendar")+' Callback '+esc(fmtDate(r.next_followup))+'</span>':"")+'</div>'+(r.summary?'<div class="timeline-body"><strong>Solicitor summary</strong>\n'+esc(r.summary)+'</div>':"")+(note?'<div class="timeline-body">'+esc(note)+'</div>':"")+'<div class="call-audio-unavailable">'+ic("phone")+'<span>Audio recording unavailable</span></div><div class="call-record-edit"><button type="button" class="link-btn" data-action="edit" data-kind="calls" data-id="'+esc(r.id)+'">'+ic("edit")+' Edit outcome</button></div>'+timelineMeta(entry)+'</div></article>'
 }
 if(noteRecord(r)){
  return '<article class="timeline-row outbound timeline-note"><div class="timeline-card note-event"><div class="timeline-card-head">'+timelineAuthorHeader(r,kind)+'</div><div class="timeline-body">'+formatAIAnnotation(r)+'</div>'+(r.attachments?.length?'<div class="note-saved-pictures">'+noteAttachmentMarkup(r)+'</div>':"")+timelineMeta(entry)+'</div></article>'
 }
 if(r.channel==="Email"){
  const secondary=(r.direction||"Email")+(r.recipient?" · To: "+r.recipient:"");
  return '<article class="timeline-email"><div class="timeline-card email-event"><div class="timeline-card-head">'+timelineAuthorHeader(r,kind,secondary)+pill(r.status)+'</div><div class="timeline-body">'+(r.subject?'<strong class="timeline-email-subject">'+esc(r.subject)+'</strong>':"")+esc(r.message)+'</div>'+timelineMeta(entry)+'</div></article>'
 }
 if(r.channel==="Automation"||r.channel==="Other"&&/^automation\b/i.test(r.subject||"")){
  return '<article class="timeline-system timeline-automation"><div class="timeline-card automation-event"><div class="timeline-card-head">'+ic("settings")+'<div><strong>'+esc(r.subject||"Automation")+'</strong></div></div><div class="timeline-body">'+esc(r.message)+'</div>'+timelineMeta(entry,r.status)+'</div></article>'
 }
 return '<article class="timeline-row '+direction+'"><div class="timeline-card text-event"><div class="timeline-card-head">'+timelineAuthorHeader(r,kind,(r.channel||"Message")+(r.direction?" · "+r.direction:""))+pill(r.status)+'</div><div class="timeline-body">'+(r.subject?'<strong class="timeline-email-subject">'+esc(r.subject)+'</strong>':"")+esc(r.message)+'</div>'+timelineMeta(entry)+'</div></article>'
}
function threadTimeline(t){
 const entries=timelineItems(t);let lastDay=null;
 return entries.length?entries.map(entry=>{const day=entry.day,label=day===today()?"Today":day?fmtDate(day):"Undated";
 const header=day!==lastDay?'<div class="message-date timeline-date"><span>'+ic("calendar")+esc(label)+'</span></div>':"";lastDay=day;return header+timelineCard(t,entry)}).join(""):empty("No conversation history","Log a communication or add an internal note to get started.")
}

const ANNOTATION_COMMANDS=[
 {key:"note",label:"Structured note",description:"Summary and next step",icon:"message",text:"Summary: \nNext step: "},
 {key:"follow-up",label:"Follow-up required",description:"Reason and next follow-up",icon:"clock",text:"Follow-up required.\nReason: \nNext follow-up: "},
 {key:"answered",label:"Call answered",description:"Document the discussion",icon:"phone",text:"Call answered.\nDiscussion: \nNext step: "},
 {key:"no-answer",label:"No answer",description:"Record an unsuccessful attempt",icon:"phone",text:"Call attempted; no answer.\nNext step: "},
 {key:"voicemail",label:"Left voicemail",description:"Summarise the voice message",icon:"phone",text:"Voicemail left.\nMessage summary: \nNext step: "},
 {key:"voicemail-full",label:"Voicemail full",description:"Unable to leave a message",icon:"phone",text:"Unable to leave voicemail (mailbox full).\nNext step: "},
 {key:"wrong-number",label:"Wrong number",description:"Record number verification",icon:"phone",text:"Phone number appears incorrect.\nVerification / next step: "},
 {key:"callback",label:"Callback requested",description:"Preferred time and reason",icon:"calendar",text:"Callback requested.\nPreferred date/time: \nReason: "},
 {key:"intake",label:"Intake form update",description:"Track the intake progress",icon:"clipboard",text:"Intake form update:\nStatus: \nNext step: "},
 {key:"consultation",label:"Consultation update",description:"Date, status and notes",icon:"calendar",text:"Consultation update:\nDate/time: \nStatus: \nNotes: "},
 {key:"email",label:"Email follow-up",description:"Summarise email correspondence",icon:"inbox",text:"Email follow-up:\nSummary: \nNext step: "},
 {key:"action",label:"Action note",description:"Action, owner and due date",icon:"tasks",text:"Action required: \nAssigned to: \nDue: "},
 {key:"not-proceeding",label:"Not proceeding",description:"Record reason and next step",icon:"info",text:"Client not proceeding.\nReason: \nNext step: "}
];
let annotationMenu=null;
function annotationCommandToken(input){
 if(!input||typeof input.value!=="string"||input.selectionStart!==input.selectionEnd)return null;
 const end=input.selectionEnd??input.value.length,prior=input.value.slice(0,end),m=prior.match(/(?:^|\s)\/([a-z0-9-]*)$/i);
 if(!m)return null;
 const query=m[1].toLowerCase(),tail=input.value.slice(end).match(/^[a-z0-9-]*/i)?.[0]||"";
 // Only replace an existing command suffix, never ordinary note text after the caret.
 const extra=query&&ANNOTATION_COMMANDS.some(c=>c.key===query+tail.toLowerCase())?tail.length:0;
 return {start:end-m[1].length-1,end:end+extra,query}
}
function annotationCommandMatches(query){
 const q=String(query||"").toLowerCase().trim();
 return ANNOTATION_COMMANDS.filter(c=>!q||[c.key,c.label,c.description].some(v=>v.toLowerCase().includes(q)))
}
function annotationInputAllowed(input){
 return input?.name==="message"&&input.form?.id==="thread-compose"&&input.form.elements.channel.value==="Note"&&input.isConnected!==false&&!input.disabled&&!intakeActiveFor(selectedThread)
}
function closeAnnotationCommands(){
 if(!annotationMenu)return;
 const {input,panel}=annotationMenu;annotationMenu=null;
 input.removeAttribute?.("aria-controls");input.removeAttribute?.("aria-activedescendant");input.removeAttribute?.("aria-haspopup");
 input.form?.querySelector?.(".annotation-command-trigger")?.setAttribute("aria-expanded","false");panel?.remove?.()
}
function positionAnnotationCommands(){
 if(!annotationMenu)return;
 const {panel,input}=annotationMenu;if(!annotationInputAllowed(input)){closeAnnotationCommands();return}
 const rect=input.getBoundingClientRect();if(!rect.width||!rect.height){closeAnnotationCommands();return}
 const vw=window.innerWidth,vh=window.innerHeight,margin=10,width=Math.min(390,Math.max(285,rect.width),vw-2*margin),above=rect.top-margin-8,below=vh-rect.bottom-margin-8,topSide=above>=200||above>=below;
 panel.style.width=width+"px";panel.style.left=Math.max(margin,Math.min(rect.left,vw-width-margin))+"px";panel.style.maxHeight=Math.max(92,Math.min(350,topSide?above:below))+"px";
 const height=panel.getBoundingClientRect().height;
 panel.style.top=Math.max(margin,Math.min(vh-height-margin,topSide?rect.top-height-8:rect.bottom+8))+"px";
 panel.dataset.placement=topSide?"above":"below";
}
function annotationSetActive(index,scroll=false){
 const m=annotationMenu;if(!m||!m.matches.length)return;
 m.index=(index+m.matches.length)%m.matches.length;
 const rows=$$(".annotation-command-option",m.panel);
 rows.forEach((row,i)=>row.setAttribute("aria-selected",String(i===m.index)));
 const active=rows[m.index];if(active){m.input.setAttribute("aria-activedescendant",active.id);if(scroll)active.scrollIntoView?.({block:"nearest"})}
}
function renderAnnotationCommands(){
 const m=annotationMenu;if(!m)return;
 const query=m.token.query;
 m.panel.innerHTML='<div class="annotation-command-heading"><span class="annotation-command-mark">/</span><div><strong>Annotation commands</strong><small>Insert an editable note template</small></div><button type="button" class="annotation-command-close" aria-label="Close commands">'+ic("close")+'</button></div><div class="annotation-command-list" id="annotation-command-list" role="listbox" aria-label="Annotation commands">'+(m.matches.length?m.matches.map((c,i)=>'<button type="button" tabindex="-1" class="annotation-command-option" id="annotation-command-'+i+'" role="option" aria-selected="'+(i===m.index)+'" data-annotation-command="'+esc(c.key)+'"><span class="annotation-command-icon">'+ic(c.icon)+'</span><span class="annotation-command-copy"><strong>'+esc(c.label)+'</strong><small>'+esc(c.description)+'</small></span><kbd>/'+esc(c.key)+'</kbd></button>').join(""):'<div class="annotation-command-empty">No matching commands for /'+esc(query)+'</div>')+'</div><div class="annotation-command-footer"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Insert</span><span><kbd>Esc</kbd> Close</span></div>';
 m.input.setAttribute("aria-controls","annotation-command-list");m.input.setAttribute("aria-haspopup","listbox");
 m.input.form?.querySelector?.(".annotation-command-trigger")?.setAttribute("aria-expanded","true");
 if(m.matches.length)annotationSetActive(m.index);else m.input.removeAttribute("aria-activedescendant");
 positionAnnotationCommands()
}
function showAnnotationCommands(input){
 if(!annotationInputAllowed(input)){closeAnnotationCommands();return}
 const token=annotationCommandToken(input);if(!token){closeAnnotationCommands();return}
 if(annotationMenu?.input!==input)closeAnnotationCommands();
 const matches=annotationCommandMatches(token.query);
 if(!annotationMenu){
  const panel=document.createElement("div");panel.className="annotation-command-popover";panel.id="annotation-command-popover";
  panel.addEventListener("mousedown",e=>{if(e.target.closest?.(".annotation-command-option,.annotation-command-close"))e.preventDefault()});
  panel.addEventListener("click",e=>{
   const row=e.target.closest?.("[data-annotation-command]");
   if(row){e.preventDefault();e.stopPropagation();insertAnnotationCommand(row.dataset.annotationCommand)}
   else if(e.target.closest?.(".annotation-command-close")){e.preventDefault();e.stopPropagation();closeAnnotationCommands();input.focus({preventScroll:true})}
  });
  document.body.appendChild(panel);annotationMenu={input,panel,token,matches,index:0};
 }else{
  const old=annotationMenu,oldKey=old.matches[old.index]?.key;
  old.token=token;old.matches=matches;old.index=Math.max(0,matches.findIndex(c=>c.key===oldKey))
 }
 renderAnnotationCommands()
}
function insertAnnotationCommand(key){
 const m=annotationMenu,c=ANNOTATION_COMMANDS.find(x=>x.key===key);if(!m||!c||!annotationInputAllowed(m.input))return false;
 const input=m.input,token=annotationCommandToken(input);if(!token){closeAnnotationCommands();return false}
 const text=c.text,nextLength=input.value.length-(token.end-token.start)+text.length;
 if(input.maxLength>0&&nextLength>input.maxLength){toast("The note is too long for this template.",true);return false}
 input.setRangeText(text,token.start,token.end,"end");
 // Place the caret at the first empty field rather than at the end of the note.
 const firstBlank=text.indexOf(" \n"),caret=token.start+(firstBlank>=0?firstBlank+1:text.length);
 closeAnnotationCommands();input.focus({preventScroll:true});input.setSelectionRange(caret,caret);
 input.dispatchEvent(new Event("input",{bubbles:true}));
 return true
}
function toggleAnnotationCommands(trigger){
 const input=trigger?.closest?.("form")?.elements?.message;
 if(!annotationInputAllowed(input))return;
 if(annotationMenu?.input===input){closeAnnotationCommands();input.focus({preventScroll:true});return}
 input.focus({preventScroll:true});
 if(!annotationCommandToken(input)){
  const i=input.selectionEnd??input.value.length,pre=i>0&&!/\s/.test(input.value[i-1])?" ":"",post=i<input.value.length&&!/\s/.test(input.value[i])?" ":"";
  if(input.maxLength>0&&input.value.length+pre.length+1+post.length>input.maxLength)return;
  input.setRangeText(pre+"/"+post,i,i,"end");input.setSelectionRange(i+pre.length+1,i+pre.length+1)
 }
 showAnnotationCommands(input)
}
function annotationCommandKeydown(e){
 const m=annotationMenu;if(!m||e.target!==m.input||e.isComposing)return false;
 if(e.key==="Escape"){e.preventDefault();closeAnnotationCommands();return true}
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();annotationSetActive(m.index+(e.key==="ArrowDown"?1:-1),true);return true}
 if((e.key==="Enter"&&!e.shiftKey||e.key==="Tab"&&!e.shiftKey)&&m.matches.length){e.preventDefault();insertAnnotationCommand(m.matches[m.index].key);return true}
 if(e.key==="Tab"||e.key==="Enter"&&e.shiftKey){closeAnnotationCommands()}
 return false
}

const noteImageDrafts=new Map(),noteImageWorking=new Set();
const noteImageSafe=v=>typeof v==="string"&&v.length<=90000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v);
function notePictureMarkup(){
 return '<div class="note-pictures" id="note-pictures"><div id="note-picture-preview" class="note-picture-preview"></div><div class="note-pictures-tools"><button type="button" class="btn small note-attach-button" id="note-picture-pick" title="Attach up to 3 pictures">'+ic("image")+'<span>Attach image</span></button><input type="file" id="note-picture-file" accept="image/png,image/jpeg,image/webp" multiple hidden><small id="note-picture-status" role="status" hidden></small></div></div>'
}
function noteImagePreview(form,contact){
 const list=noteImageDrafts.get(contact)||[],preview=$("#note-picture-preview",form),status=$("#note-picture-status",form);
 if(preview)preview.innerHTML=list.map((src,i)=>noteImageSafe(src)?'<div class="note-picture-thumb"><img src="'+esc(src)+'" alt="Pending note picture '+(i+1)+'"><button type="button" data-note-remove="'+i+'" title="Remove picture" aria-label="Remove picture '+(i+1)+'">'+ic("close")+'</button></div>':"").join("");
 if(status){status.hidden=!noteImageWorking.has(contact);status.textContent=status.hidden?"":"Preparing pictures…"}
 if(form.elements.message)form.elements.message.required=form.elements.channel.value!=="Note"||!list.length;
 const pick=$("#note-picture-pick",form);if(pick)pick.disabled=noteImageWorking.has(contact)||list.length>=3||busy;
 const save=$("button[type=submit]",form);if(save)save.disabled=noteImageWorking.has(contact)||busy;
}
async function compressNotePicture(file){
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>8*1024*1024)throw Error("Choose PNG, JPEG or WebP pictures under 8 MB each.");
 const bmp=await createImageBitmap(file);
 try{
  if(bmp.width<1||bmp.height<1||bmp.width>16000||bmp.height>16000)throw Error("Unsupported image dimensions.");
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");let scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
  for(let i=0;i<9;i++){
   canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);
   for(const q of [.82,.68,.52,.38]){const src=canvas.toDataURL("image/jpeg",q);if(src.length<=65000&&noteImageSafe(src))return src}
   scale*=.77;
  }
  throw Error("Picture could not be compressed. Try a smaller image.");
 }finally{bmp.close?.()}
}
async function addNotePictures(files,form,contact){
 const uid=state?.user.id;
 if(!uid||busy||noteImageWorking.has(contact)||form.elements.channel.value!=="Note")return;
 const list=noteImageDrafts.get(contact)||[],valid=Array.from(files).filter(x=>x&&x.type?.startsWith("image/"));
 if(!valid.length)return;
 if(valid.length+list.length>3){toast("Attach up to 3 pictures per note.",true);return}
 noteImageWorking.add(contact);noteImagePreview(form,contact);
 try{
  const added=[];for(const file of valid)added.push(await compressNotePicture(file));
  if(state?.user.id!==uid)return;
  noteImageDrafts.set(contact,[...list,...added]);
 }catch(err){if(state?.user.id===uid)toast(err.message||"Unable to prepare picture.",true)}
 finally{noteImageWorking.delete(contact);if(state?.user.id===uid&&selectedThread===contact){const current=$("#thread-compose");if(current)noteImagePreview(current,contact)}}
}
function bindNotePictures(form,contact){
 const picker=$("#note-picture-file",form),region=$("#note-pictures",form);if(!picker||!region)return;
 $("#note-picture-pick",form).onclick=()=>picker.click();
 picker.onchange=()=>{void addNotePictures(picker.files,form,contact);picker.value=""};
 region.addEventListener("click",e=>{const btn=e.target.closest?.("[data-note-remove]");if(!btn||busy||noteImageWorking.has(contact))return;noteImageDrafts.set(contact,(noteImageDrafts.get(contact)||[]).filter((_,i)=>i!==Number(btn.dataset.noteRemove)));noteImagePreview(form,contact)});
 form.addEventListener("paste",e=>{if(form.elements.channel.value!=="Note")return;const files=Array.from(e.clipboardData?.items||[]).filter(x=>x.kind==="file"&&x.type.startsWith("image/")).map(x=>x.getAsFile()).filter(Boolean);if(files.length){e.preventDefault();void addNotePictures(files,form,contact)}});
 form.addEventListener("dragover",e=>{if(form.elements.channel.value==="Note"&&Array.from(e.dataTransfer?.types||[]).includes("Files")){e.preventDefault();region.classList.add("is-dragging")}});
 form.addEventListener("dragleave",e=>{if(!form.contains(e.relatedTarget))region.classList.remove("is-dragging")});
 form.addEventListener("drop",e=>{region.classList.remove("is-dragging");if(form.elements.channel.value==="Note"&&e.dataTransfer?.files?.length){e.preventDefault();e.stopPropagation();void addNotePictures(e.dataTransfer.files,form,contact)}});
}
function noteAttachmentMarkup(r){
 return (Array.isArray(r.attachments)?r.attachments:[]).filter(noteImageSafe).map((src,i)=>'<button type="button" class="note-saved-picture" data-action="note-image-open" data-id="'+esc(r.id)+'" data-index="'+i+'" title="View picture"><img loading="lazy" src="'+esc(src)+'" alt="Attached note picture '+(i+1)+'"></button>').join("");
}
function threadComposer(t){
 const choices=[["Note","Internal note"],["Email","Email"],["SMS","SMS"],["WhatsApp","WhatsApp"],["Other","Other"]];
 return '<form id="thread-compose" class="thread-compose unified-compose"><div class="compose-toolbar"><label class="compose-channel-label">'+ic("message")+'<select name="channel" id="compose-channel" aria-label="Communication type">'+choices.map(([value,label])=>'<option value="'+value+'"'+(threadComposeMode===value?" selected":"")+'>'+label+'</option>').join("")+'</select></label></div><div class="compose-email-fields" id="compose-email-fields" hidden><label id="compose-subject-field"><span>Subject</span><input name="subject" placeholder="Email subject" maxlength="500"></label><label><span>Direction</span><select name="direction"><option value="Outbound">Outbound</option><option value="Inbound">Inbound</option></select></label></div><div class="compose-editor"><div class="compose-row"><textarea name="message" aria-label="Communication content" placeholder="Write an internal note… type / for commands" required rows="3" maxlength="15000"></textarea></div><div class="compose-footer">'+notePictureMarkup()+'<button type="submit" class="btn primary compose-submit" title="Save to conversation" aria-label="Save note">'+ic("check")+'<span id="compose-submit-label">Save note</span></button></div></div><small id="compose-hint">Internal note · visible to your team only</small></form>'
}
// Contact-scoped intake workspace. The existing conversation stays mounted
// while the intake is open, so drafts and scroll position are not discarded.
let intakeWorkspace=null;
const INTAKE_FIELDS=["service","status","sent_date","completed_date","notes"];
function intakeActiveFor(name){return !!intakeWorkspace&&intakeWorkspace.contact===name}
function intakeRecordFor(name,id){return id?matching("intakes",name).find(r=>String(r.id)===String(id)):null}
function intakeSafeLink(value){try{const u=new URL(String(value||""));return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}}
function intakeRecordData(name,id,draft={}){
 const r=intakeRecordFor(name,id),p=person(name),lead=d("leads").find(x=>x.name===name);
 return {service:p.service||lead?.service||"",status:"Not sent",sent_date:"",completed_date:"",notes:"",...r,...draft,contact:name}
}
function intakeWorkspaceMarkup(t){
 const mode=intakeWorkspace;if(!t||!intakeActiveFor(t.name))return "";
 const r=intakeRecordFor(t.name,mode.id),v=intakeRecordData(t.name,mode.id,mode.draft),records=sortRecent(matching("intakes",t.name)),url=intakeSafeLink(state.settings?.intake_url);
 const def=definitions.intakes.fields,renderField=key=>field({...def.find(f=>f.key===key),...(key==="notes"?{label:"Client intake details / notes",full:true}:{})},v[key]||"").replaceAll('id="f-','id="intake-f-').replaceAll('for="f-','for="intake-f-');
 const readInfo=(label,icon,value)=>'<div class="intake-client-field">'+ic(icon)+'<div><span>'+esc(label)+'</span><strong>'+esc(value||"Not recorded")+'</strong></div></div>';
 const history=records.length>1?'<details class="intake-history-list"><summary>'+ic("clock")+' Intake records ('+records.length+')</summary>'+records.map(x=>'<button type="button" class="intake-history-record '+(String(x.id)===String(mode.id)?"selected":"")+'" data-action="intake-open" data-name="'+esc(t.name)+'" data-id="'+esc(x.id)+'"><span>'+esc(x.service||"Intake record")+'<small>'+esc(fmtDate(x.completed_date||x.sent_date||x.created?.slice(0,10)))+'</small></span>'+pill(x.status)+ic("chevron")+'</button>').join("")+'</details>':"";
 return '<header class="intake-view-header"><button type="button" class="icon-btn intake-back-button" data-action="intake-back" title="Back to conversation" aria-label="Back to conversation">'+ic("left")+'</button><div><h2>Intake form</h2><p>'+esc(t.name)+'</p></div>'+(r?pill(r.status):'<span class="pill gray">Not created</span>')+'</header><form id="inline-intake-form" class="inline-intake-form" data-contact="'+esc(t.name)+'" data-id="'+esc(mode.id||"")+'"><div class="intake-view-body"><section class="intake-client-card"><div class="intake-section-heading"><h3>Client details</h3></div><div class="intake-client-info">'+readInfo("Full name","users",t.name)+readInfo("Email address","inbox",t.p.email)+readInfo("Phone number","phone",t.p.phone)+'</div></section><section class="intake-editor-card"><div class="intake-section-heading"><h3>Intake information</h3>'+(r?button("New intake","intake-new","plus","small",'data-name="'+esc(t.name)+'"'):"")+'</div>'+history+'<div class="form-grid intake-fields">'+renderField("service")+renderField("status")+renderField("sent_date")+renderField("completed_date")+renderField("notes")+'</div></section><section class="intake-form-source"><span class="icon-wrap">'+ic("link")+'</span><div><strong>External intake form</strong><p>External responses are not automatically imported. Record the submitted details in the notes above.</p>'+(url?'<a class="btn small" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+ic("external")+' Open external form</a>':'<small>No external form link configured.</small>')+'</div></section></div><footer class="intake-footer"><span class="intake-dirty-note" id="intake-dirty-note" role="status">'+(mode.dirty?"Unsaved changes":r?"Saved intake record":"Create intake record")+'</span>'+button("Back","intake-back","left","small")+'<button type="submit" class="btn primary small" '+(mode.saving?"disabled":"")+'>'+ic("check")+(mode.saving?"Saving…":r?"Save changes":"Create intake")+'</button></footer></form>'
}
function captureIntakeComposer(){
 const f=$("#thread-compose"),e=f?.elements;
 return e?.message?{message:e.message.value,subject:e.subject?.value||"",direction:e.direction?.value||"Outbound",channel:e.channel?.value||"Note",scrollTop:$("#thread-scroll")?.scrollTop||0}:null
}
function restoreIntakeComposer(saved){
 const f=$("#thread-compose"),e=f?.elements;if(!saved||!e?.message)return;
 e.message.value=saved.message;e.subject.value=saved.subject;e.direction.value=saved.direction;e.channel.value=saved.channel;threadComposeMode=saved.channel;syncThreadComposer(f);
 const scroll=$("#thread-scroll");if(scroll)scroll.scrollTop=saved.scrollTop
}
function paintIntakeWorkspace(){
 closeAnnotationCommands();if(page!=="conversations"||!selectedThread)return;
 const conversation=$("#thread-conversation-pane"),pane=$("#thread-intake-pane");
 if(!conversation||!pane){renderView();return}
 const active=intakeActiveFor(selectedThread);
 conversation.hidden=active;pane.hidden=!active;
 pane.innerHTML=active?intakeWorkspaceMarkup({name:selectedThread,p:person(selectedThread),lead:d("leads").find(r=>r.name===selectedThread)}):"";
 for(const b of $$('[data-action="intake-open"]'))if(b.dataset.name===selectedThread&&b.closest(".profile-progress")){b.setAttribute("aria-expanded",String(active));b.classList.toggle("is-active",active)}
}
function discardIntakeWorkspace(){
 if(!intakeWorkspace)return true;
 if(intakeWorkspace.saving||busy)return false;
 if(intakeWorkspace.dirty&&!confirm("Discard unsaved intake changes?"))return false;
 intakeWorkspace=null;return true
}
function openIntakeWorkspace(name,id="",forceNew=false){
 if(!state||busy||page!=="conversations"||name!==selectedThread)return;
 if(!forceNew&&!id)id=sortRecent(matching("intakes",name))[0]?.id||"";
 if(id&&!intakeRecordFor(name,id)){toast("Intake record not found for this contact.",true);return}
 if(intakeActiveFor(name)&&String(intakeWorkspace.id)===String(id))return;
 const composer=intakeActiveFor(name)?intakeWorkspace.composer:captureIntakeComposer();
 if(intakeWorkspace&&!discardIntakeWorkspace())return;
 intakeWorkspace={contact:name,id:String(id||""),draft:{},dirty:false,saving:false,composer};
 threadMobileOpen=true;paintIntakeWorkspace();if(window.matchMedia?.("(max-width: 720px)").matches)$("#thread-intake-pane")?.scrollIntoView?.({block:"start",behavior:"smooth"})
}
function backFromIntakeWorkspace(){
 if(!intakeActiveFor(selectedThread))return;
 const saved=intakeWorkspace.composer;
 if(!discardIntakeWorkspace())return;
 paintIntakeWorkspace();restoreIntakeComposer(saved)
}
function updateIntakeDraft(target){
 const form=target?.closest?.("#inline-intake-form");if(!form)return false;
 if(!intakeWorkspace||intakeWorkspace.saving||form.dataset.contact!==intakeWorkspace.contact||!INTAKE_FIELDS.includes(target.name))return true;
 intakeWorkspace.draft[target.name]=target.value;intakeWorkspace.dirty=true;
 const n=$("#intake-dirty-note");if(n)n.textContent="Unsaved changes";return true
}
async function saveInlineIntake(form){
 const mode=intakeWorkspace;if(!state||!mode||mode.saving||busy||form.dataset.contact!==mode.contact||selectedThread!==mode.contact||String(form.dataset.id||"")!==mode.id)return;
 if(mode.id&&!intakeRecordFor(mode.contact,mode.id)){toast("Intake record no longer available. Refresh and try again.",true);return}
 const values=formObject(form),payload={contact:mode.contact};for(const k of INTAKE_FIELDS)payload[k]=String(values[k]||"").trim();
 if(!payload.service||!["Not sent","Sent","Completed","Needs review"].includes(payload.status)){toast("Choose the area of law and intake status.",true);return}
 if(payload.sent_date&&payload.completed_date&&payload.completed_date<payload.sent_date){toast("Completion date cannot be before the date sent.",true);return}
 mode.saving=true;busy=true;const controls=Array.from(form.elements||[]);controls.forEach(el=>el.disabled=true);
 let stored=false;
 try{
  const result=await api("records/intakes"+(mode.id?"/"+mode.id:""),mode.id?"PUT":"POST",payload);
  stored=true;mode.id=String(mode.id||result?.id||"");mode.draft={...payload};mode.dirty=false;
  await refresh();if(intakeWorkspace===mode&&page==="conversations"&&selectedThread===mode.contact){
   if(!mode.id)mode.id=String(sortRecent(matching("intakes",mode.contact))[0]?.id||"");
   mode.draft={};mode.saving=false;refreshInlineProfile();paintIntakeWorkspace()
  }
  toast("Intake record saved")
 }catch(err){toast(stored?"Intake saved. Refresh the CRM to see the latest record.":err.message||"Unable to save intake record.",true)}
 finally{mode.saving=false;busy=false;controls.forEach(el=>el.disabled=false)}
}
function threadPanel(t){
 if(!t)return '<section class="card thread-panel unified-thread thread-empty" aria-label="Conversation"><div class="thread-empty-main inbox-empty-conversation"><div>'+ic("message")+'<strong>Select a conversation</strong><span>Choose a contact from the inbox.</span></div></div></section>';
 const noHistory=timelineItems(t).length===0,hasDraft=contactBrowserDrafts(t.name).length>0;
 const intakeActive=intakeActiveFor(t.name);
 return '<section class="card thread-panel unified-thread"><div id="thread-conversation-pane" class="thread-conversation-pane" '+(intakeActive?"hidden":"")+'>'+threadHeader(t)+'<div id="thread-related-tasks">'+conversationTaskMarkup(t.name)+'</div><div class="thread-scroll unified-timeline" id="thread-scroll" aria-label="Conversation history"><div id="thread-history-content" data-empty="'+noHistory+'" '+(noHistory&&hasDraft?"hidden":"")+' >'+threadTimeline(t)+'</div><div id="thread-browser-drafts">'+browserDraftCardList(t.name)+'</div></div>'+threadComposer(t)+'</div><div id="thread-intake-pane" class="thread-intake-pane" '+(intakeActive?"":"hidden")+'>'+(intakeActive?intakeWorkspaceMarkup(t):"")+'</div></section>'
}
function contactTagList(p,lead){
 const value=Object.hasOwn(p,"tags")?p.tags:lead?.tags;
 return String(value||"").split(",").map(v=>v.trim()).filter(Boolean)
}
function latestContactCall(name){
 return matching("calls",name).map(r=>timelineEntry("calls",r)).sort((a,b)=>b.key.localeCompare(a.key)||(b.r.created||"").localeCompare(a.r.created||""))[0]?.r
}
function contactNextActions(name,lead,lastCall){
 const actions=[];
 // Only the newest call's disposition defines the current call-related callback.
 // Independent lead reminders and open tasks remain visible until updated separately.
 if(lastCall?.next_followup&&(!lastCall.followup_status||lastCall.followup_status==="Need follow-up"))actions.push({kind:"calls",r:lastCall,date:lastCall.next_followup,label:"Callback"});
 else if(lastCall?.followup_status==="Need follow-up")actions.push({kind:"calls",r:lastCall,date:"",label:"Callback"});
 if(lead?.next_followup)actions.push({kind:"leads",r:lead,date:lead.next_followup,label:"Lead follow-up"});
 for(const r of matching("tasks",name).filter(r=>!doneTask(r)))actions.push({kind:"tasks",r,date:r.date||"",label:r.title||"Follow-up task"});
 return actions.sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"))
}
function contactWorkflowSummary(name,lead){
 const last=latestContactCall(name),drafts=contactBrowserDrafts(name),draft=drafts.find(x=>x===activeBrowserDraft)||[...drafts].sort((a,b)=>(b.call.startedAt||0)-(a.call.startedAt||0))[0];
 const editBtn=(kind,id,label="Edit")=>button(label,"edit","edit","small profile-mini-action",'data-kind="'+kind+'" data-id="'+esc(id)+'"');
 const draftCall=draft?.call,live=draft&&draft===activeBrowserDraft;
 let callContent="";
 if(draft){
  callContent='<div class="profile-status-line"><strong>'+esc(live?"Call in progress":"Call ended")+'</strong><span class="pill gold">Draft</span></div><div class="profile-call-meta">'+esc(draftCall.direction||"Call")+' · <span '+(live?"data-live-draft-clock":"")+'>'+esc(callClock(draftCall.duration))+'</span></div><div class="profile-status-chips">'+(draft.status?pill(draft.status):"")+(draft.followup_status?pill(draft.followup_status):"")+'</div>'+(draft.followup_status==="Need follow-up"&&draft.next_followup?'<div class="profile-call-meta">Proposed callback: '+esc(fmtDate(draft.next_followup))+'</div>':"")+'<div class="profile-call-bottom"><small>Not saved yet</small>'+button("Edit draft","phone-draft-open","edit","small profile-mini-action",'data-key="'+esc(draft.key)+'"')+'</div>';
  if(last)callContent+='<div class="profile-previous-call"><span>Last saved</span>'+pill(last.status)+'</div>';
 }else if(last){
  callContent='<div class="profile-status-line"><strong>'+esc(last.direction||"Phone")+' call</strong>'+pill(last.status)+'</div><div class="profile-call-meta">'+esc([last.date?fmtDate(last.date):"",last.time?fmtTime(last.time):"",timelineCallDuration(last)].filter(Boolean).join(" · "))+'</div>'+(last.followup_status?'<div class="profile-status-chips">'+pill(last.followup_status)+'</div>':"")+'<div class="call-audio-unavailable">'+ic("phone")+'<span>Audio recording unavailable</span></div><div class="profile-call-bottom"><span></span>'+editBtn("calls",last.id,"Edit outcome")+'</div>';
 }else callContent='<div class="profile-empty-row"><span class="profile-empty">No saved call logs</span>'+button("Log call","related","plus","small profile-mini-action",'data-kind="calls" data-name="'+esc(name)+'" data-phone="'+esc(person(name).phone||"")+'"')+'</div>';
 const actions=contactNextActions(name,lead,last),next=actions[0],add=button("Add task","quick-followup-task","plus","small profile-mini-action",'data-name="'+esc(name)+'"');
 const actionContent=next?'<div class="profile-status-line"><strong>'+esc(next.label)+'</strong>'+(next.date?'<span class="pill '+(next.date<today()?"red":next.date===today()?"gold":"blue")+'">'+(next.date<today()?"Overdue":next.date===today()?"Due today":"Scheduled")+'</span>':'<span class="pill gold">No date</span>')+'</div><div class="profile-call-meta">'+esc(next.date?fmtDate(next.date):"Set a callback date")+'</div><div class="profile-call-bottom">'+'<span></span>'+editBtn(next.kind,next.r.id,next.date?"Edit":"Schedule")+'</div>':'<span class="muted profile-empty">No pending follow-up</span>';
 const extra=actions.length>1?'<details class="profile-more-actions" id="profile-more-actions"><summary>'+ic("down")+' Other pending actions ('+(actions.length-1)+')</summary><div>'+actions.slice(1).map(a=>'<div class="profile-extra-action"><div><strong>'+esc(a.label)+'</strong><small>'+esc(a.date?fmtDate(a.date):"No date scheduled")+'</small></div>'+editBtn(a.kind,a.r.id,a.date?"Edit":"Schedule")+'</div>').join("")+'</div></details>':"";
 return '<div class="profile-workflow"><section class="profile-insight profile-latest-call'+(draft?" is-draft":"")+'"><div class="profile-insight-heading"><span class="profile-section-icon call-accent">'+ic("phone")+'</span><h3>Latest call</h3></div><div class="profile-insight-content">'+callContent+'</div></section><section class="profile-insight profile-next-action"><div class="profile-insight-heading"><span class="profile-section-icon task-accent">'+ic("calendar")+'</span><h3>Next action</h3>'+add+'</div><div class="profile-insight-content">'+actionContent+extra+'</div></section></div>' 
}
function fallbackCopyText(value){
 // Some browser policies restrict Clipboard API access. Try the browser's
 // selection-based copy command without changing or submitting contact data.
 if(typeof document.execCommand!=="function"||!document.body?.appendChild||!document.createElement)return false;
 const previous=document.activeElement,field=document.createElement("textarea");
 field.value=value;field.readOnly=true;field.setAttribute("aria-label","Email address for copy");field.style.cssText="position:fixed;top:0;left:0;opacity:0;width:1px;height:1px;pointer-events:none";
 try{document.body.appendChild(field);field.focus({preventScroll:true});field.select();field.setSelectionRange(0,value.length);return document.execCommand("copy")===true}
 catch{return false}
 finally{field.remove();previous?.focus?.({preventScroll:true})}
}
async function copyContactEmail(email,control){
 const value=String(email||"").trim();if(!value)return false;
 try{await navigator.clipboard.writeText(value)}
 catch{if(!fallbackCopyText(value)){toast("Unable to copy email. Select the address and copy it manually.",true);return false}}
 if(control?.isConnected){
  clearTimeout(control.copyResetTimer);
  control.innerHTML=ic("check");control.classList.add("is-copied");control.setAttribute("title","Email copied");control.setAttribute("aria-label","Email copied");
  control.copyResetTimer=setTimeout(()=>{if(!control.isConnected)return;control.innerHTML=ic("copy");control.classList.remove("is-copied");control.setAttribute("title","Copy email address");control.setAttribute("aria-label","Copy email address")},1700)
 }
 toast("Email copied to clipboard");return true
}
// In-panel edits are staged by record ID, not by display name. Only fields
// changed by the user are sent to Firebase; drafts survive contact switches.
const inlineProfileDrafts=new Map(),profileAutoTimers=new Map(),profileCommittedFields=new Map(),profileSaveFailures=new Set();
const defaultProfileSections=["contact","general","intake-details","additional"],profileSectionsOpen=new Set(defaultProfileSections);
function profileSection(key,label,icon,content){return '<details class="profile-accordion" data-profile-section="'+key+'" '+(profileSectionsOpen.has(key)?"open":"")+'><summary>'+ic(icon)+'<span>'+esc(label)+'</span><span class="profile-accordion-chevron">'+ic("down")+'</span></summary><div class="profile-accordion-content">'+content+'</div></details>'}
document.addEventListener("toggle",e=>{const el=e.target;if(!el?.dataset?.profileSection||!el.isConnected)return;if(el.open)profileSectionsOpen.add(el.dataset.profileSection);else profileSectionsOpen.delete(el.dataset.profileSection)},true);
const profileFormId=(kind,id)=>"inline-profile-"+kind+"-"+id;
const profileDraftKey=(kind,id)=>kind+":"+id;
function profileDraft(kind,id){return inlineProfileDrafts.get(profileDraftKey(kind,id))||{}}
function profileEditField(kind,r,key,label,type="text",options=[],extra=""){
 if(!r?.id)return "";
 const form=profileFormId(kind,r.id),value=Object.hasOwn(profileDraft(kind,r.id),key)?profileDraft(kind,r.id)[key]:String(r[key]??"");
 const original=String(r[key]??""),attr='form="'+esc(form)+'" name="'+esc(key)+'" aria-label="'+esc(label)+'" data-profile-original="'+esc(original)+'" class="profile-inline-control" '+extra;
 if(type==="select"){
  const vals=value&&!options.includes(value)?[value,...options]:options;
  return '<select '+attr+'><option value="" '+(!value?"selected":"")+'>Select / not recorded</option>'+vals.map(v=>'<option value="'+esc(v)+'" '+(v===value?"selected":"")+'>'+esc(key==="type"?contactTypeLabel(v):v)+'</option>').join("")+'</select>'
 }
 if(type==="textarea")return '<textarea '+attr+' rows="3" maxlength="15000" placeholder="Add '+esc(label.toLowerCase())+'…">'+esc(value)+'</textarea>';
 return '<input '+attr+' type="'+esc(type)+'" value="'+esc(value)+'" placeholder="'+esc(label)+'" autocomplete="off">'
}
function profileForm(kind,r){
 if(!r?.id)return "";
 return '<form id="'+esc(profileFormId(kind,r.id))+'" data-inline-profile data-kind="'+kind+'" data-id="'+esc(r.id)+'"></form>'
}
function profileSaveBar(kind,r,label="Save changes"){
 if(!r?.id)return "";
 const id=profileFormId(kind,r.id),dirty=Object.keys(profileDraft(kind,r.id)).length>0;
 return '<div class="profile-save-bar'+(profileSaveFailures.has(profileDraftKey(kind,r.id))?" save-failed":"")+'" data-profile-save="'+esc(id)+'" '+(dirty?"":"hidden")+'><span class="profile-unsaved" role="status">Unsaved changes</span><div><button type="button" class="btn small" data-action="profile-inline-cancel" data-kind="'+kind+'" data-id="'+esc(r.id)+'">Cancel</button><button type="submit" form="'+esc(id)+'" class="btn primary small">'+ic("check")+esc(label)+'</button></div></div>'
}
function scheduleProfileAutosave(form){
 const {kind,id}=form.dataset,key=profileDraftKey(kind,id),uid=state?.user?.id;clearTimeout(profileAutoTimers.get(key));
 if(!uid||!Object.keys(profileDraft(kind,id)).length){profileAutoTimers.delete(key);return}
 profileAutoTimers.set(key,setTimeout(()=>{profileAutoTimers.delete(key);if(state?.user?.id!==uid)return;if(busy||browserOutcomeSaving){scheduleProfileAutosave(form);return}void saveInlineProfile(form,true)},450));
}
function updateInlineProfileDraft(el,commit=false){
 const form=el?.form;if(!form?.hasAttribute?.("data-inline-profile")||el.dataset.profileOriginal===undefined)return false;
 const {kind,id}=form.dataset,key=profileDraftKey(kind,id),draft={...profileDraft(kind,id)};
 if(el.value===el.dataset.profileOriginal)delete draft[el.name];else draft[el.name]=el.value;
 if(Object.keys(draft).length)inlineProfileDrafts.set(key,draft);else inlineProfileDrafts.delete(key);
 const bar=$('[data-profile-save="'+form.id+'"]');if(bar){bar.hidden=!Object.keys(draft).length;bar.classList.remove("save-failed")}profileSaveFailures.delete(key);
 const committed=profileCommittedFields.get(key)||new Set();if(commit&&Object.hasOwn(draft,el.name))committed.add(el.name);else committed.delete(el.name);if(committed.size)profileCommittedFields.set(key,committed);else profileCommittedFields.delete(key);
 if(commit)scheduleProfileAutosave(form);
 return true
}
document.addEventListener("focusout",e=>{const el=e.target;if(el?.dataset?.profileOriginal===undefined||!el.form?.hasAttribute?.("data-inline-profile"))return;updateInlineProfileDraft(el,true)});
function refreshInlineProfile(){
 if(page!=="conversations"||!selectedThread)return;
 const panel=$(".thread-aside");if(!panel)return;
 const scroll=panel.querySelector?.(".profile-body")?.scrollTop??panel.scrollTop,active=document.activeElement,focus=panel.contains(active)&&active?.dataset?.profileOriginal!==undefined?{name:active.name,form:active.form?.id,start:active.selectionStart,end:active.selectionEnd}:null;
 panel.outerHTML=threadDetails({name:selectedThread,p:person(selectedThread),lead:d("leads").find(r=>r.name===selectedThread)});
 const next=$(".thread-aside");if(next){const body=next.querySelector?.(".profile-body");if(body)body.scrollTop=scroll;else next.scrollTop=scroll;if(focus){const target=Array.from(next.querySelectorAll(".profile-inline-control")).find(el=>el.name===focus.name&&el.form?.id===focus.form);if(target){target.focus({preventScroll:true});if(focus.start!=null&&typeof target.setSelectionRange==="function")try{target.setSelectionRange(focus.start,focus.end)}catch{}}}}
}
function cancelInlineProfile(kind,id){if(busy)return;const key=profileDraftKey(kind,id);clearTimeout(profileAutoTimers.get(key));profileAutoTimers.delete(key);profileCommittedFields.delete(key);profileSaveFailures.delete(key);inlineProfileDrafts.delete(key);refreshInlineProfile()}
async function saveInlineProfile(form,auto=false){
 if(busy||browserOutcomeSaving||!state)return;
 const {kind,id}=form.dataset,r=record(kind,id);if(!r||!["contacts","leads"].includes(kind))return;
 const key=profileDraftKey(kind,id),payload={...profileDraft(kind,id)};clearTimeout(profileAutoTimers.get(key));profileAutoTimers.delete(key);if(auto){const committed=profileCommittedFields.get(key);for(const field of Object.keys(payload))if(!committed?.has(field))delete payload[field]}if(!Object.keys(payload).length)return;form=document.getElementById(form.id)||form;
 const fail=message=>{profileSaveFailures.add(key);const bar=$('[data-profile-save="'+form.id+'"]');if(bar){bar.classList.add("save-failed");bar.hidden=false;const status=$(".profile-unsaved",bar);if(status)status.textContent="Unable to save changes"}toast(message,true)};
 const controls=Array.from(form.elements||[]).filter(el=>Object.hasOwn(payload,el.name));if(controls.some(el=>!el.checkValidity())){fail("Check the highlighted contact details.");return}
 if(Object.hasOwn(payload,"name")){
  payload.name=String(payload.name).trim();if(!payload.name){fail("Enter the full name.");return}
  if(payload.name!==r.name&&(contactBrowserDrafts(r.name).length||phoneSnapshot().active&&phoneSnapshot().call?.contact===r.name)){fail("Save the current call outcome before changing this contact’s name.");return}
 }
 const priorName=r.name,nextName=payload.name||priorName,wasSelected=page==="conversations"&&selectedThread===priorName;
 controls.forEach(el=>el.disabled=true);busy=true;profileSaveFailures.delete(key);const savingBar=$('[data-profile-save="'+form.id+'"]');if(savingBar){savingBar.classList.remove("save-failed");const status=$(".profile-unsaved",savingBar);if(status)status.textContent="Saving changes…"}
 let stored=false;
 try{
  await api("records/"+kind+"/"+id,"PUT",payload);stored=true;const remaining={...profileDraft(kind,id)};for(const field of Object.keys(payload)){delete remaining[field];profileCommittedFields.get(key)?.delete(field)}if(!profileCommittedFields.get(key)?.size)profileCommittedFields.delete(key);if(Object.keys(remaining).length)inlineProfileDrafts.set(key,remaining);else inlineProfileDrafts.delete(key);
  if(nextName!==priorName){
   if(selectedThread===priorName)selectedThread=nextName;if(intakeWorkspace?.contact===priorName)intakeWorkspace.contact=nextName;
   if(dialContact===priorName&&!phoneSnapshot().active)dialContact=nextName;
  }
  // Retain the unsent conversation composer through the profile refresh.
  const composer=$("#thread-compose"),composeText=composer?.elements?.message?.value,composeSubject=composer?.elements?.subject?.value,composeDirection=composer?.elements?.direction?.value;
  await refresh();
  if(wasSelected&&page==="conversations"&&selectedThread===nextName){
   if(nextName!==priorName){if(noteImageDrafts.has(priorName)){noteImageDrafts.set(nextName,noteImageDrafts.get(priorName));noteImageDrafts.delete(priorName)}renderView();const next=$("#thread-compose");if(next&&composeText!==undefined){next.elements.message.value=composeText;next.elements.subject.value=composeSubject||"";next.elements.direction.value=composeDirection||"Outbound"}syncDialer()}else{const header=$(".thread-header");if(header&&(Object.hasOwn(payload,"email")||Object.hasOwn(payload,"phone")))header.outerHTML=threadHeader({name:nextName,p:person(nextName),lead:d("leads").find(l=>l.name===nextName)});refreshInlineProfile();refreshThreadInbox();updateThreadDialerButtons()}
  }
  if(page==="conversations"&&(!wasSelected||selectedThread!==nextName))refreshThreadInbox();if(!auto)toast("Contact details saved")
 }catch(err){if(stored){toast("Changes saved. Refresh the CRM to see the updated contact.",true);refreshInlineProfile()}else fail(err.message||"Unable to save contact details.")}
 finally{busy=false;controls.forEach(el=>el.disabled=false)}
}
function conversationWorkSummary(t){
 const entries=followupEntries("all").filter(r=>r.name===t.name),tasks=matching("tasks",t.name).filter(r=>!doneTask(r)),attr='data-name="'+esc(t.name)+'"';
 return '<div class="profile-progress-list" style="display:grid;gap:10px"><div style="display:flex;align-items:center;justify-content:space-between"><strong>'+entries.length+' pending follow-ups</strong>'+button("Add task","related","plus","small",'data-kind="tasks" '+attr)+'</div>'+entries.map(r=>'<div style="border:1px solid rgba(128,128,128,.2);border-radius:8px;padding:10px;display:grid;gap:6px"><strong>'+esc(r.label)+'</strong><small>'+esc(r.date?fmtDate(r.date):"Not scheduled")+' · '+esc(followupBucket(r))+'</small>'+button("Review","edit","edit","small",'data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'"')+'</div>').join("")+tasks.filter(r=>assignedToMe(r)).map(r=>button("Complete: "+r.title,"work-task-state","check","small",'data-id="'+esc(r.id)+'" data-status="Completed"')).join("")+button("Open My Work","nav","tasks","small",'data-page="my-work"')+'</div>'
}
function threadDetails(t){
 if(!t)return '<aside class="thread-aside" id="conversation-contact-details"><section class="card contact-card contact-profile improved-contact-profile premium-contact-profile inline-profile accordion-profile minimal-profile empty-contact-profile"><div class="contact-card-heading"><h2>Contact details</h2></div><div class="empty-contact-body" aria-label="No contact selected"></div></section></aside>';
 const p=t.p,lead=t.lead,stageRecord=threadStageRecord(t),intake=sortRecent(matching("intakes",t.name))[0],appointments=matching("appointments",t.name),appt=appointments.filter(r=>["Scheduled","Confirmed"].includes(r.status)&&r.date>=today()).sort((a,b)=>(a.date+"T"+(a.time||"")).localeCompare(b.date+"T"+(b.time||"")))[0]||sortRecent(appointments)[0];
 const kind=d("contacts").includes(p)?"contacts":"leads",attr='data-name="'+esc(t.name)+'"',service='data-service="'+esc(p.service||lead?.service||"")+'"';
 const edit=p.id?"":button("Add contact","related","userAdd","small",'data-kind="contacts" '+attr+' data-phone="'+esc(p.phone||"")+'" data-email="'+esc(p.email||"")+'"');
 const editable=!!p.id,leadEditable=lead?.id&&kind==="contacts",leadForm=leadEditable?profileForm("leads",lead):"";
 const input=(key,label,type="text",options=[],extra="")=>profileEditField(kind,p,key,label,type,options,extra);
 const info=(label,icon,value,action="",control="")=>'<div class="contact-detail-row"><span class="contact-field-icon">'+ic(icon)+'</span><div class="profile-field-value"><span class="profile-field-label">'+esc(label)+'</span>'+(control||'<strong class="'+(!value?"profile-value-empty":"")+'">'+esc(value||"Not recorded")+'</strong>')+'</div>'+action+'</div>';

 const appointmentMarkup=appt?'<button class="profile-appointment" type="button" data-action="detail" data-kind="appointments" data-id="'+esc(appt.id)+'">'+pill(appt.status)+'<span>'+esc([appt.date?fmtDate(appt.date):"",appt.time?fmtTime(appt.time):""].filter(Boolean).join(" · "))+'</span>'+ic("chevron")+'</button>':button("Book","related","calendar","small profile-progress-action",'data-kind="appointments" '+attr+' '+service);
 const stage=(label,icon,content)=>'<div class="profile-progress-row"><span class="profile-progress-icon">'+ic(icon)+'</span><span class="profile-progress-label">'+esc(label)+'</span><div class="profile-progress-value">'+content+'</div></div>';
 const email=editable?String(p.email||""):p.email||lead?.email||"",phone=editable?String(p.phone||""):p.phone||lead?.phone||"";
 const contactMethods=info("Email address","inbox",email,email?button("","copy-contact-email","copy","icon-only profile-copy-action",'title="Copy email address" aria-label="Copy email address" data-email="'+esc(email)+'"'):"",input("email","Email address","email",[],'maxlength="254"'))+info("Phone number","phone",phone,"",input("phone","Phone number","tel",[],'maxlength="100"'));
 const leadInput=(key,label,options,required=false)=>kind==="leads"?input(key,label,"select",options,required?"required":""):leadEditable?profileEditField("leads",lead,key,label,"select",options,required?"required":""):"";
 const identity='<div class="profile-identity-edit"><span class="profile-field-label">Full name</span>'+(editable?input("name","Full name","text",[],'required maxlength="150"'):'<strong class="profile-identity-name">'+esc(t.name)+'</strong>')+'<div class="profile-identity-stage">'+(stageRecord?contactStageControl(stageRecord,"table"):'<span class="pill blue">New Lead</span>')+'</div></div>';
 const quickActions='<div class="profile-quick-actions">'+button("Call","dial-from","phone","profile-quick-action",attr+' data-phone="'+esc(phone)+'" '+(phone?'title="Call contact"':'disabled title="Add a phone number first"'))+button("Email","related","inbox","profile-quick-action",'data-kind="conversations" '+attr+' data-email="'+esc(email)+'" title="Open email communication form" '+(!email?'disabled':' '))+button("Book","related","calendar","profile-quick-action",'data-kind="appointments" '+attr+' '+service+' title="Book consultation"')+'</div>';
 const stickyIdentity='<div class="profile-sticky-identity"><div class="profile-identity-card"><div class="contact-identity">'+avatar(t.name)+identity+'</div></div>'+quickActions+'</div>';
 const notes=editable?'<div class="profile-inline-notes"><label class="profile-field-label">Private notes</label>'+input("notes","Private notes","textarea")+'</div>':"";
 const activity=contactDirectoryActivity(t.name)[0],lastActivity=info("Last activity","clock","No activity yet","",activity?directoryActivityRelativeMarkup(activity):"");
 const contactContent='<div class="profile-contact-methods">'+contactMethods+'</div>';
 const generalContent='<div class="profile-accordion-fields">'+info("Area of law","briefcase",p.service||lead?.service,"",(!p.service&&leadEditable&&lead.service?profileEditField("leads",lead,"service","Area of law","text",[],"required"):input("service","Area of law","text",[],kind==="leads"?"required":"")))+info("Lead source","link",lead?.source||p.source,"",leadInput("source","Lead source",SOURCES,true))+'</div>';
 const intakeContent='<div class="profile-accordion-fields">'+[["legal_timing","When are you looking to obtain legal assistance?","clock"],["separated","Have you and your partner separated?","users"],["enquiry_reason","Reason for enquiry","note"],["preferred_contact","Preferred contact method","message"],["intake_details","Other intake details","clipboard"]].map(([key,label,icon])=>info(label,icon,p[key]||lead?.[key],"",(!p[key]&&leadEditable&&lead[key]?profileEditField("leads",lead,key,label,["enquiry_reason","intake_details"].includes(key)?"textarea":"text"):input(key,label,["enquiry_reason","intake_details"].includes(key)?"textarea":"text")))).join("")+'</div>';
 const additionalContent='<div id="contact-workflow-summary">'+contactWorkflowSummary(t.name,lead)+'</div><div class="profile-accordion-fields">'+lastActivity+'</div>'+notes;
 return '<aside class="thread-aside" id="conversation-contact-details"><section class="card contact-card contact-profile improved-contact-profile premium-contact-profile inline-profile accordion-profile minimal-profile"><div class="contact-card-heading"><h2>Contact details</h2>'+edit+'</div>'+profileForm(kind,p)+leadForm+stickyIdentity+'<div class="profile-body" id="profile-detail-scroll">'+profileSection("contact","Contact","users",contactContent)+profileSection("general","General Info","clipboard",generalContent)+profileSection("intake-details","Request details","clipboard",intakeContent)+profileSection("work","My Work","tasks",conversationWorkSummary(t))+profileSection("additional","Additional Info","note",additionalContent)+'</div><div class="profile-save-actions">'+profileSaveBar(kind,p)+(leadEditable?profileSaveBar("leads",lead,"Save lead changes"):"")+'</div></section></aside>'
}
function editThreadTags(kind,id){
 const r=record(kind,id);if(!r||!["contacts","leads"].includes(kind)||busy)return;
 const existing=contactTagList(r,kind==="contacts"?d("leads").find(l=>l.name===r.name):null).join(", ");
 const body='<div class="field"><label for="thread-tags-input">Tags (comma-separated)</label><input id="thread-tags-input" name="tags" maxlength="1000" value="'+esc(existing)+'" placeholder="e.g. New enquiry, Follow-up"></div><p class="hint">Add or remove labels for this client.</p>';
 openOverlay("Contact tags",r.name,body,cancel()+submit("Save tags"),true,true,"tag");
 $("#dialog-form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;setBusy(true);try{await api("records/"+kind+"/"+id,"PUT",{tags:formObject(e.target).tags});await refresh();closeOverlay();render();toast("Tags saved")}catch(err){errorMessage(err.message);setBusy(false)}})
}
// The two desktop splitters resize only the current layout. No page re-render
// or client-data writes are needed, so in-progress notes/forms are preserved.
const CONVERSATION_SPLIT_KEY="prevail-crm-conversation-widths-v1";
const CONVERSATION_SPLIT_SIZE=14,CONVERSATION_MIN_LEFT=180,CONVERSATION_MIN_CENTER=310,CONVERSATION_MIN_RIGHT=230;
const conversationMinLeft=()=>inboxRailCollapsed?CONVERSATION_MIN_LEFT:285;
const conversationMinWidth=()=>conversationMinLeft()+CONVERSATION_MIN_CENTER+CONVERSATION_MIN_RIGHT+2*CONVERSATION_SPLIT_SIZE;
let conversationWidthPrefs=null,conversationResizeCleanup=null;
function conversationSplitter(side){
 const name=side==="left"?"Inbox":"Contact details";
 return '<div class="conversation-splitter" data-conversation-split="'+side+'" role="separator" aria-label="Resize '+name+'" aria-orientation="vertical" aria-controls="'+(side==="left"?"conversation-inbox":"conversation-contact-details")+'" tabindex="-1" title="Drag to resize '+name+'; double-click to reset width"><span></span></div>'
}
function readConversationWidths(){
 if(conversationWidthPrefs!==null)return conversationWidthPrefs;
 try{const v=JSON.parse(localStorage.getItem(CONVERSATION_SPLIT_KEY)||"null");if(v&&[v.left,v.right].every(n=>Number.isFinite(n)&&n>=0&&n<=10000))return conversationWidthPrefs={left:v.left,right:v.right}}catch{}
 return conversationWidthPrefs={}
}
function rememberConversationWidths(widths){
 conversationWidthPrefs={left:Math.round(widths.left),right:Math.round(widths.right)};
 try{localStorage.setItem(CONVERSATION_SPLIT_KEY,JSON.stringify(conversationWidthPrefs))}catch{}
}
function fitConversationWidths(width,prefs={}){
 const available=Math.max(0,Math.floor(width)-2*CONVERSATION_SPLIT_SIZE);
 if(available<conversationMinLeft()+CONVERSATION_MIN_CENTER+CONVERSATION_MIN_RIGHT)return null;
 const spare=available-conversationMinLeft()-CONVERSATION_MIN_CENTER-CONVERSATION_MIN_RIGHT;
 let leftExtra=Math.max(0,(Number.isFinite(prefs.left)?prefs.left:Math.round(available*.22))-conversationMinLeft());
 let rightExtra=Math.max(0,(Number.isFinite(prefs.right)?prefs.right:Math.round(available*.255))-CONVERSATION_MIN_RIGHT);
 if(leftExtra+rightExtra>spare){const ratio=spare/(leftExtra+rightExtra);leftExtra*=ratio;rightExtra*=ratio}
 const left=conversationMinLeft()+Math.floor(leftExtra),right=CONVERSATION_MIN_RIGHT+Math.floor(rightExtra);
 return {left,right,center:available-left-right}
}
function resizeConversationWidth(width,current,side,requested){
 if(!current||!["left","right"].includes(side)||!Number.isFinite(requested))return current;
 const available=Math.floor(width)-2*CONVERSATION_SPLIT_SIZE;
 const opposite=side==="left"?"right":"left",min=side==="left"?conversationMinLeft():CONVERSATION_MIN_RIGHT;
 const max=available-CONVERSATION_MIN_CENTER-current[opposite];
 if(max<min)return fitConversationWidths(width,current);
 const value=Math.max(min,Math.min(max,Math.round(requested))),next={...current,[side]:value};
 next.center=available-next.left-next.right;return next
}
function cleanupConversationResizers(){
 if(conversationResizeCleanup){conversationResizeCleanup();conversationResizeCleanup=null}
}
function bindConversationResizers(){
 cleanupConversationResizers();
 const grid=$(".unified-conversations .conversation-grid");if(!grid?.querySelectorAll)return;
 const handles=$$("[data-conversation-split]",grid);if(handles.length!==2)return;
 let current=null,active=null,observedWidth=-1,observer=null;
 const desktop=()=>typeof window.matchMedia==="function"?window.matchMedia("(min-width: 1051px)").matches:window.innerWidth>1050;
 function paint(widths){
  current=widths;if(!widths)return;
  grid.style.setProperty("--inbox-width",widths.left+"px");grid.style.setProperty("--contact-width",widths.right+"px");
  for(const handle of handles){
   const side=handle.dataset.conversationSplit,min=side==="left"?conversationMinLeft():CONVERSATION_MIN_RIGHT,other=side==="left"?widths.right:widths.left;
   handle.setAttribute("aria-valuemin",String(min));handle.setAttribute("aria-valuemax",String(Math.max(min,grid.clientWidth-2*CONVERSATION_SPLIT_SIZE-CONVERSATION_MIN_CENTER-other)));
   handle.setAttribute("aria-valuenow",String(widths[side]));handle.setAttribute("aria-valuetext",widths[side]+" pixels")
  }
 }
 function stopDrag(save){
  if(!active)return;
  const drag=active;active=null;grid.classList.remove("is-resizing");drag.handle.classList?.remove("is-dragging");
  if(save&&current)rememberConversationWidths(current);else if(current&&drag.initial)paint(drag.initial);
  try{if(drag.handle.hasPointerCapture?.(drag.pointer))drag.handle.releasePointerCapture(drag.pointer)}catch{}
 }
 function fit(){
  const width=grid.clientWidth,enabled=desktop()&&width>=conversationMinWidth();
  if(active&&(width!==observedWidth||!enabled))stopDrag(false);
  grid.classList.toggle("conversation-resizable",enabled);
  grid.classList.toggle("conversation-compact",desktop()&&!enabled);
  for(const h of handles)h.tabIndex=enabled?0:-1;
  if(enabled)paint(fitConversationWidths(width,readConversationWidths()));else current=null;
  observedWidth=width
 }
 for(const h of handles){
  const side=h.dataset.conversationSplit;
  h.addEventListener("pointerdown",e=>{
   if(!current||active||e.button!==0||e.isPrimary===false)return;
   e.preventDefault();h.focus({preventScroll:true});
   active={handle:h,side,pointer:e.pointerId,x:e.clientX,initial:{...current}};
   grid.classList.add("is-resizing");h.classList?.add("is-dragging");try{h.setPointerCapture(e.pointerId)}catch{}
  });
  h.addEventListener("pointermove",e=>{
   if(!active||active.handle!==h||active.pointer!==e.pointerId)return;
   const delta=(e.clientX-active.x)*(side==="left"?1:-1);
   paint(resizeConversationWidth(grid.clientWidth,active.initial,side,active.initial[side]+delta))
  });
  h.addEventListener("pointerup",e=>{if(active?.handle===h&&active.pointer===e.pointerId){if(Number.isFinite(e.clientX)){const delta=(e.clientX-active.x)*(side==="left"?1:-1);paint(resizeConversationWidth(grid.clientWidth,active.initial,side,active.initial[side]+delta))}stopDrag(true)}});
  h.addEventListener("pointercancel",e=>{if(active?.handle===h&&active.pointer===e.pointerId)stopDrag(false)});
  h.addEventListener("lostpointercapture",e=>{if(active?.handle===h&&active.pointer===e.pointerId)stopDrag(true)});
  h.addEventListener("dblclick",e=>{
   if(!current)return;e.preventDefault();const ideal=fitConversationWidths(grid.clientWidth,{});if(!ideal)return;
   paint(resizeConversationWidth(grid.clientWidth,current,side,ideal[side]));rememberConversationWidths(current)
  });
  h.addEventListener("keydown",e=>{
   if(e.key==="Escape"&&active?.handle===h){e.preventDefault();e.stopPropagation();stopDrag(false);return}
   if(!current||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();e.stopPropagation();
   const direction=(e.key==="ArrowRight"?1:-1)*(side==="left"?1:-1),step=e.shiftKey?32:16;
   let target=e.key==="Home"?0:e.key==="End"?grid.clientWidth:current[side]+direction*step;
   paint(resizeConversationWidth(grid.clientWidth,current,side,target));rememberConversationWidths(current)
  })
 }
 const onResize=()=>{if(!grid.isConnected){observer?.disconnect();return}if(grid.clientWidth!==observedWidth||desktop()!==grid.classList.contains("conversation-resizable")&&grid.clientWidth>=conversationMinWidth())fit()};
 if(typeof ResizeObserver==="function"){observer=new ResizeObserver(onResize);observer.observe(grid)}
 window.addEventListener("resize",fit,{passive:true});
 conversationResizeCleanup=()=>{stopDrag(false);observer?.disconnect();window.removeEventListener?.("resize",fit)};
 fit()
}
function conversationsPage(){
 const all=threadPeople(),threads=inboxVisibleThreads(all),allNames=new Set([...d("contacts").map(r=>r.name),...d("leads").map(r=>r.name),...d("conversations").map(r=>r.contact),...d("calls").map(r=>callContactName(r)),...d("tasks").map(r=>r.contact),...allBrowserDrafts().map(r=>String(r.contact||"").trim()).filter(Boolean)]);if(selectedThread&&!allNames.has(selectedThread))clearInboxSelection();
 const t=selectedThread?{name:selectedThread,p:person(selectedThread),lead:d("leads").find(r=>r.name===selectedThread),messages:sortRecent(matching("conversations",selectedThread)),calls:sortRecent(matching("calls",selectedThread))}:null;
 const filters=["All","Email","SMS","WhatsApp","Calls","Follow-up"];
 return '<div class="conversation-page unified-conversations '+(threadMobileOpen?"mobile-thread-open":"")+'" data-inbox-stage="'+esc(inboxStatus)+'" data-selected-thread="'+esc(selectedThread)+'" data-thread-channel="'+esc(threadChannel)+'"><div class="conversation-grid"><section class="card thread-list" id="conversation-inbox" style="display:flex;flex-direction:row;min-width:0"><div id="inbox-status-rail" style="display:flex;flex:none">'+inboxStatusRail(all)+'</div><div style="display:flex;flex-direction:column;flex:1;min-width:0;min-height:0"><div class="thread-list-filter"><div class="inbox-list-heading"><h2>Inbox</h2></div><label class="filterbox">'+ic("search")+'<input id="thread-query" aria-label="Search conversations" placeholder="Search conversations…" value="'+esc(threadQuery)+'"></label><div class="thread-filter-row"><select id="thread-filter" aria-label="Filter conversations">'+filters.map(v=>'<option value="'+v+'"'+(threadChannel===v?" selected":"")+'>'+v+'</option>').join("")+'</select><span>'+threads.length+' contacts</span><select id="thread-sort" aria-label="Sort conversations"><option '+(threadSort==="Newest"?"selected":"")+'>Newest</option><option '+(threadSort==="Oldest"?"selected":"")+'>Oldest</option></select></div></div><div class="thread-list-scroll" id="thread-list-items">'+threadList(threads)+'</div></div></section>'+conversationSplitter("left")+threadPanel(t)+conversationSplitter("right")+threadDetails(t)+'</div></div>'
}
// Sydney office time. Browser's locale or current location must not change this clock.
const dialSydneyTimeFormat=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Sydney",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true,timeZoneName:"short"});
const dialSydneyDateFormat=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Sydney",weekday:"short",day:"numeric",month:"short"});
function dialAustralianTime(now=Date.now()){
 const date=new Date(now),parts=Object.fromEntries(dialSydneyTimeFormat.formatToParts(date).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
 return {clock:parts.hour+":"+parts.minute+":"+parts.second+" "+String(parts.dayPeriod||"").toUpperCase(),zone:parts.timeZoneName,date:dialSydneyDateFormat.format(date),iso:date.toISOString()}
}
const expectedBusinessCallerId="0285308354";
let callerIdTrunkKey="";
function normalizeCallerId(value){
 const digits=String(value||"").trim().replace(/[\s().-]/g,"");
 if(!/^\+?\d{6,15}$/.test(digits))return "";
 const n=digits.replace(/^\+/,"");
 return /^61[2-478]\d{8}$/.test(n)?"0"+n.slice(2):n;
}
function formatCallerId(value){
 const n=normalizeCallerId(value);
 return /^0[2378]\d{8}$/.test(n)?n.slice(0,2)+" "+n.slice(2,6)+" "+n.slice(6):/^04\d{8}$/.test(n)?n.slice(0,4)+" "+n.slice(4,7)+" "+n.slice(7):n;
}
async function setCallerIdTrunk(uid,username,epoch){
 callerIdTrunkKey="";
 try{
  const name=String(username||"").trim().replace(/^sip:/i,"").replace(/@hybrid\.sip\.crazytel\.net\.au$/i,"").toLowerCase();
  if(!uid||!name||!globalThis.crypto?.subtle)return;
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(uid+"|"+name));
  if(state?.user?.id===uid&&phoneAutoEpoch===epoch)callerIdTrunkKey="prevail-caller-id-v1:"+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
 }catch{}
}
function recordedCallerId(){
 if(!callerIdTrunkKey||!["registered","reconnecting"].includes(phoneSnapshot().phase))return null;
 try{const item=JSON.parse(localStorage.getItem(callerIdTrunkKey)||"null");if(item?.mode==="private")return item;if(item?.mode==="number"&&normalizeCallerId(item.number))return item}catch{}return null;
}
function callerIdMarkup(){
 const record=recordedCallerId(),snap=phoneSnapshot();
 const value=record?.mode==="private"?"Private / withheld":record?.mode==="number"?formatCallerId(record.number):"Not verified";
 const matches=record?.mode==="number"&&normalizeCallerId(record.number)===expectedBusinessCallerId;
 const warning=!record?"Expected: "+formatCallerId(expectedBusinessCallerId):record.mode==="number"&&!matches?"Different from expected business line":"Last checked in Crazytel by you";
 const enabled=callerIdTrunkKey&&snap.phase==="registered"&&!snap.active;
 return '<div class="dial-caller-id '+(matches?"matches":record?"mismatch":"unverified")+'" aria-label="Outbound caller ID"><span class="dial-caller-id-icon">'+ic("shield")+'</span><div><small>Outbound caller ID</small><strong>'+esc(value)+'</strong><small>'+esc(warning)+'</small></div><button class="btn small" type="button" data-action="caller-id-check" '+(enabled?"":"disabled")+' title="Record the caller ID shown in Crazytel">'+(record?"Edit":"Check")+'</button></div>';
}
function showCallerIdCheck(){
 if(!callerIdTrunkKey||phoneSnapshot().phase!=="registered"||phoneSnapshot().active||busy)return;
 const current=recordedCallerId(),key=callerIdTrunkKey;
 const body='<div class="section-note">Check the Hybrid trunk’s <strong>Caller ID</strong> and <strong>Hide Caller ID</strong> in <a href="https://myaccount.crazytel.com.au/" target="_blank" rel="noopener noreferrer">Crazytel</a>. Record what the portal shows. This only updates the CRM display, not Crazytel settings.</div><div class="form-grid"><div class="field full"><label>Caller ID shown by Crazytel</label><select name="mode"><option value="number" '+(current?.mode!=="private"?"selected":"")+'>Phone number</option><option value="private" '+(current?.mode==="private"?"selected":"")+'>Private / withheld</option><option value="unknown">Not verified</option></select></div><div class="field full"><label>Phone number</label><input type="tel" name="number" value="'+esc(current?.number||'')+'" autocomplete="off"><small>Expected firm line: '+formatCallerId(expectedBusinessCallerId)+'</small></div></div><label class="phone-remember-option"><input type="checkbox" name="confirmed"><span>I checked this caller ID in Crazytel.</span></label>';
 openOverlay("Check outbound caller ID","Crazytel Hybrid SIP",body,cancel()+submit("Record caller ID"),true,true,"shield");
 const form=$("#dialog-form",overlay);
 form.addEventListener("submit",e=>{e.preventDefault();if(phoneSnapshot().active||key!==callerIdTrunkKey)return;const mode=form.elements.mode.value,number=normalizeCallerId(form.elements.number.value);
  if(mode!=="unknown"&&!form.elements.confirmed.checked){errorMessage("Confirm you checked this caller ID in Crazytel.");return}
  if(mode==="number"&&!number){errorMessage("Enter the phone number shown in Crazytel.");return}
  try{if(mode==="unknown")localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify({mode,number:mode==="number"?number:"",checkedAt:Date.now()}))}
  catch{errorMessage("Unable to store the caller ID on this device.");return}
  closeOverlay();if(page==="calls")renderView();syncDialer();toast(mode==="unknown"?"Caller ID marked unverified":"Caller ID display updated. Crazytel settings unchanged.");
 });
}
function dialAustralianClock(){
 const t=dialAustralianTime();
 return '<div class="dial-au-time" aria-label="Australian time in Sydney">'+ic("clock")+'<div class="dial-au-location"><strong>Sydney, AU</strong><small data-dial-au-date>'+esc(t.date)+'</small></div><div class="dial-au-readout"><time data-dial-au-clock datetime="'+esc(t.iso)+'">'+esc(t.clock)+'</time><small data-dial-au-zone>'+esc(t.zone)+'</small></div></div>'
}
function refreshDialAustralianClocks(){
 if(!state||!dialPanelOpen&&page!=="calls")return;
 const roots=$$(".dial-au-time");if(!roots.length)return;
 const t=dialAustralianTime();
 for(const root of roots){
  const time=$("[data-dial-au-clock]",root),date=$("[data-dial-au-date]",root),zone=$("[data-dial-au-zone]",root);
  if(time){time.textContent=t.clock;time.dateTime=t.iso}
  if(date&&date.textContent!==t.date)date.textContent=t.date;
  if(zone&&zone.textContent!==t.zone)zone.textContent=t.zone
 }
}
let keypadAudio;
function keypadTone(key){
 const rows=["123","456","789","*0#"], row=rows.findIndex(r=>r.includes(key));
 if(row<0||key.length!==1)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;keypadAudio ||= new Audio();const ctx=keypadAudio;void ctx.resume().catch(()=>{});const t=ctx.currentTime,g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.008);g.gain.setValueAtTime(.055,t+.065);g.gain.linearRampToValueAtTime(0,t+.085);g.connect(ctx.destination);for(const f of [[697,770,852,941][row],[1209,1336,1477][rows[row].indexOf(key)]]){const o=ctx.createOscillator();o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+.09);o.onended=()=>o.disconnect()}setTimeout(()=>g.disconnect(),180)}catch{}
}
function preferredDialProvider(){try{return localStorage.getItem(highLevelKey()+":provider")==="highlevel"?"highlevel":"crazytel"}catch{return "crazytel"}}
function dialProviderSwitch(){const p=preferredDialProvider();return '<div class="btn-group" role="group" aria-label="Calling provider">'+["crazytel","highlevel"].map(k=>'<button type="button" class="btn '+(p===k?'primary':'')+'" data-action="dial-provider" data-provider="'+k+'" aria-pressed="'+(p===k)+'">'+(k==="crazytel"?"Crazytel":"GoHighLevel")+'</button>').join("")+'</div>'}
function dialControls(name="",number="",modal=false){
 const listId=modal?"dial-quick-contact-results":"dial-page-contact-results",phase=phoneSnapshot().phase;
 const keys=[["1",""],["2","ABC"],["3","DEF"],["4","GHI"],["5","JKL"],["6","MNO"],["7","PQRS"],["8","TUV"],["9","WXYZ"],["*",""],["0","+"],["#",""]];
 return '<div class="dial-controls">'+dialProviderSwitch()+(modal?"":dialAustralianClock()+callerIdMarkup())+'<div class="field dial-contact-field"><label for="'+listId+'-input">Contact</label><div class="dial-contact-search">'+ic("search")+'<input id="'+listId+'-input" class="dial-contact-input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="'+listId+'" autocomplete="off" value="'+esc(name)+'" placeholder="Search name or phone"></div><div id="'+listId+'" class="dial-contact-results" role="listbox" aria-label="Matching contacts" hidden></div></div><label class="dial-display"><span class="country-code" title="Australia"><span>AU</span></span><input class="dial-number-input" type="tel" inputmode="tel" autocomplete="off" aria-label="Phone number" placeholder="+61 4XX XXX XXX" value="'+esc(number)+'"><button class="icon-btn dial-clear" data-action="dial-key" data-key="⌫" title="Delete last digit" aria-label="Delete last digit">'+ic("backspace")+'</button></label><div class="dialpad">'+keys.map(([n,abc])=>'<button class="dial-tile" data-action="dial-key" data-key="'+n+'"><strong>'+n+'</strong><small>'+abc+'</small></button>').join("")+'</div><div class="dial-actions"><button class="icon-btn" data-action="dial-key" data-key="+" title="Add country code" aria-label="Add plus">+</button><button class="call-button" data-action="dial-call" title="'+esc(dialCaption(phase))+'" aria-label="'+esc(dialCaption(phase))+'">'+ic("phone")+'</button><button class="icon-btn" data-action="dial-log" title="Log call" aria-label="Log call">'+ic("clipboard")+'</button></div><div class="dial-caption">'+esc(dialCaption(phase))+'</div><button type="button" class="btn dial-highlevel-button" data-action="dial-highlevel">'+ic("external")+' Open GoHighLevel'+ic("copy")+'</button><small class="dial-highlevel-hint">Copies number · verify caller ID in HighLevel</small><button class="btn dial-log-button" data-action="dial-log">'+ic("clipboard")+' Log call outcome</button><div class="call-privacy">'+ic("shield")+'<span>Confirm private caller ID in Crazytel trunk settings before calling. <button type="button" class="link-btn dial-external" data-action="dial-external">Use installed app instead '+ic("external")+'</button></span></div></div>'
}
function phonePage(){
 const calls=sortRecent(d("calls")),todayCalls=calls.filter(r=>r.date===today()),answered=todayCalls.filter(r=>r.status==="Answered").length;
 return pageHeader("Phone System","Make calls and manage call outcomes.",'<span class="provider-label phone-provider"><i></i> '+esc("Crazytel "+phonePhaseLabel(phoneSnapshot().phase).toLowerCase())+'</span>'+button("Connect / settings","phone-setup","settings"))+
 '<div class="subtabs quick-tabs"><button class="active" data-action="nav" data-page="calls">Make a Call</button><button data-action="nav" data-page="call-history">Call History</button><button data-action="nav" data-page="integrations">Call Settings</button></div>'+
 '<div class="phone-grid"><section class="card dial-card"><div class="card-header"><h2>Make a call</h2><span class="muted">Australian numbers</span></div><div class="card-body">'+dialControls(dialContact,dialValue)+'</div></section><div class="phone-side"><div class="phone-metrics">'+metric("Calls today",todayCalls.length,"Logged calls","phone")+metric("Answered today",answered,"Recorded outcomes","check",true)+'</div>'+card("Recent calls","",calls.length?'<div class="call-list">'+calls.slice(0,8).map(r=>'<div class="recent-call"><span class="activity-icon activity-calls">'+ic("phone")+'</span><button class="record-main" data-action="detail" data-kind="calls" data-id="'+esc(r.id)+'"><strong>'+esc(r.contact)+'</strong><small>'+esc(r.phone||"No number recorded")+'</small></button><div class="recent-call-meta"><small>'+esc(fmtDate(r.date))+'</small>'+pill(r.status)+'</div>'+button("","dial-from","phone","icon-only",'title="Dial again" aria-label="Dial again" data-name="'+esc(r.contact)+'" data-phone="'+esc(r.phone||"")+'"')+'</div>').join("")+'</div>':empty("No calls logged","After a call, log the outcome to see your history here."),link("View all","nav",'data-page="call-history"'))+card("Callbacks due","",rowList("calls",calls.filter(c=>c.next_followup&&c.next_followup<=today()).slice(0,5),c=>c.contact,c=>fmtDate(c.next_followup),"status"))+'</div></div>'
}
function callHistoryPage(){const rows=d("calls");return pageHeader("Call History",rows.length+" recorded calls",button("Log call","new","plus","primary",'data-kind="calls"')+button("Open dialer","dialer","phone"))+quickTabs("calls",[["All calls","All",rows.length],["Today","Today",rows.filter(r=>r.date===today()).length],["Outbound","Outbound",rows.filter(r=>r.direction==="Outbound").length],["Inbound","Inbound",rows.filter(r=>r.direction==="Inbound").length],["Missed","Missed",rows.filter(r=>r.status==="Missed").length],["Voicemail","Voicemail",rows.filter(r=>["Voicemail","Left voicemail","Voicemail full"].includes(r.status)).length]])+'<div class="card table-card">'+toolbar("calls")+'<div id="results">'+table("calls")+'</div></div>'}
function syncThreadComposer(form){
 const mode=form.elements.channel.value,note=mode==="Note",email=mode==="Email";
 const fields=$("#compose-email-fields",form),subject=$("#compose-subject-field",form);
 fields.hidden=note;subject.hidden=!email;form.elements.subject.disabled=!email;form.elements.direction.disabled=note;
 if(!note)closeAnnotationCommands();
 form.elements.message.placeholder=note?"Write an internal note… type / for commands":"Log "+(email?"an email":mode==="Other"?"a communication":mode+" message")+"…";
 const pictures=$("#note-pictures",form);if(pictures)pictures.hidden=!note;noteImagePreview(form,selectedThread);
 const label=note?"Save note":"Log "+(email?"email":"message"),submit=$("button[type=submit]",form);
 $("#compose-submit-label",form).textContent=label;submit.setAttribute("aria-label",label);
 $("#compose-hint",form).textContent=note?"Internal note · visible to your team only":"Logs communication only; does not send a message."; 
}
function offerAnnotationTaskCompletion(contact){
 if(page!=="conversations"||selectedThread!==contact||overlay.innerHTML||intakeActiveFor(contact))return;
 const eligible=sortTasks(matching("tasks",contact).filter(t=>!doneTask(t)&&(state.user.role==="Owner"||assignedToMe(t))));
 if(!eligible.length)return;
 const options=(eligible.length>1?'<option value="">Select a task</option>':"")+eligible.map(t=>'<option value="'+esc(t.id)+'">'+esc((t.title||"Task")+(t.date?" · "+fmtDate(t.date):"")+(t.priority?" · "+t.priority:""))+'</option>').join("");
 openOverlay("Mark a task as complete?","Annotation saved for "+contact,'<div class="annotation-task-prompt"><p>Did this annotation finish a related task? You can mark it as completed now, or keep it pending.</p><div class="field"><label for="annotation-task-select">Related task</label><select id="annotation-task-select" name="task_id" required>'+options+'</select></div></div>',button("Keep pending","close","","")+submit("Mark complete"),true,true,"tasks");
 const dialog=$("#dialog-form",overlay);dialog.addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const t=record("tasks",dialog.elements.task_id.value);if(!t||t.contact!==contact||doneTask(t)||!(state.user.role==="Owner"||assignedToMe(t))){errorMessage("This task is no longer available. Keep it pending or close this dialog.");return}const ok=await changeConversationTask(t.id,"Completed",$("button[type=submit]",dialog));if(ok&&dialog.isConnected)closeOverlay();else if(!ok&&dialog.isConnected)errorMessage("Unable to complete the task. Your annotation is already saved.");});
}
function bindConversations(){
 bindConversationResizers();
 loadTimelineDirectory();
 const form=$("#thread-compose");if(form){
  syncThreadComposer(form);bindNotePictures(form,selectedThread);
  form.elements.channel.addEventListener("change",()=>{closeAnnotationCommands();threadComposeMode=form.elements.channel.value;syncThreadComposer(form)});
  const noteInput=form.elements.message;
  noteInput.addEventListener("input",e=>{if(!e.isComposing)showAnnotationCommands(noteInput)});
  noteInput.addEventListener("click",()=>{if(annotationMenu)showAnnotationCommands(noteInput)});
  noteInput.addEventListener("keyup",e=>{if(annotationMenu&&["ArrowLeft","ArrowRight","Home","End"].includes(e.key))showAnnotationCommands(noteInput)});
  noteInput.addEventListener("compositionend",()=>showAnnotationCommands(noteInput));
  form.addEventListener("submit",async e=>{e.preventDefault();closeAnnotationCommands();if(!selectedThread||busy)return;const payload=formObject(form),note=payload.channel==="Note",images=note?(noteImageDrafts.get(selectedThread)||[]):[],msg=String(payload.message||"").trim()||(images.length?"Image attachment":"");if(!msg||noteImageWorking.has(selectedThread))return;const btn=$("button[type=submit]",form),contact=selectedThread;busy=true;btn.disabled=true;try{
   const response=await api("records/conversations","POST",{contact,channel:note?"Other":payload.channel,direction:note?"Outbound":payload.direction||"Outbound",subject:note?NOTE_SUBJECT:payload.channel==="Email"?payload.subject||"":"",message:msg,date:today(),status:!note&&payload.direction==="Inbound"?"Received":"Logged",recipient:!note&&payload.channel==="Email"&&payload.direction!=="Inbound"?person(contact).email||"":"",...(note&&images.length?{attachments:images}:{})});
   if(note){noteImageDrafts.delete(contact);if(form.isConnected)noteImagePreview(form,contact)}
   if(applyAcknowledgedRecord("conversations",response)){if(form.isConnected&&selectedThread===contact&&form.elements.channel.value===payload.channel&&form.elements.message.value.trim()===String(payload.message||"").trim()&&String(form.elements.subject.value||"")===String(payload.subject||"")){form.elements.message.value="";form.elements.subject.value=""}paintSavedConversation(contact);btn.disabled=false}else{await refresh();render()}toast(response?.solicitorUpdated?"Note saved · sent to Melissa":note?"Note saved":"Communication logged");if(note)offerAnnotationTaskCompletion(contact)
  }catch(err){toast(err.message,true);btn.disabled=false}finally{busy=false;if(form.isConnected)noteImagePreview(form,contact)}});
 }
 const scroll=$("#thread-scroll");if(scroll)scroll.scrollTop=scroll.scrollHeight;
 if(intakeActiveFor(selectedThread))restoreIntakeComposer(intakeWorkspace.composer);
 else if(form&&inboxComposerDrafts.has(selectedThread)){restoreIntakeComposer(inboxComposerDrafts.get(selectedThread));inboxComposerDrafts.delete(selectedThread)}
}

/* Shared database, separate workflows. Assignments do not change permissions. */
function assignedToMe(r){
 if(r.assigned_uid)return r.assigned_uid===state.user.id;
 const val=String(r.assigned||"").trim().toLowerCase();
 return !!val&&[state.user.name,state.user.email,state.user.email?.split("@")[0]].some(x=>String(x||"").toLowerCase()===val)
}
function taskDisplayPerson(value,uid=""){const team=(state?.users||[]).find(x=>uid&&x.id===uid)||[state?.user].filter(Boolean).find(x=>uid&&x.id===uid);const name=String(team?.name||value||"").trim(),email=String(team?.email||value||"").toLowerCase();if(email==="cliffjandee@prevailfamilylaw.com.au"||/^cliff(?:\s|[._-]?jandee(?:medrano)?$|$)/i.test(name))return "Cliff Jandee";if(email==="melissa@prevailfamilylaw.com.au"||/^melissa\s+gok$/i.test(name))return "Melissa Gok";return name}
function taskAttribution(r,assignment=r){const event=r?.kind==="tasks"&&r?.id?(state?.audit||[]).find(e=>["Created","Created lead & assigned follow-up","Delegated task"].includes(e.action)&&String(e.detail||"").split(" · ").includes("tasks #"+r.id)):null;const created=taskDisplayPerson(r?.created_by,r?.created_by_uid)||(event?taskDisplayPerson(event.actor,event.actorUid):"")||(r?.kind==="calls"?taskDisplayPerson(r.author_name,r.author_uid):"");const by=taskDisplayPerson(assignment?.assigned_by,assignment?.assigned_by_uid),to=taskDisplayPerson(assignment?.assigned,assignment?.assigned_uid);return '<span class="task-attribution" aria-label="Task ownership"><span>Created by <b>'+esc(created||"Not recorded")+'</b></span><span>Assigned by <b>'+esc(by||"Not recorded")+'</b></span><span>Assigned to <b>'+esc(to||"Unassigned")+'</b></span></span>'}
function delegatedByMe(r){return r.assigned_by_uid?r.assigned_by_uid===state.user.id:!!r.assigned_by&&r.assigned_by===state.user.name}
function myOpenTasks(){return d("tasks").filter(t=>assignedToMe(t)&&!doneTask(t))}
function sortTasks(items){return [...items].sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999")||Number(b.priority==="Urgent")-Number(a.priority==="Urgent")||chron(b).localeCompare(chron(a)))}
function dueLabel(t){return !t.date?"No due date":!doneTask(t)&&t.date===today()?"Due today":!doneTask(t)&&t.date&&t.date<today()?"Overdue":fmtDate(t.date)}
function handoffTaskRows(items,{mine=false}={}){
 if(!items.length)return empty(mine?"No tasks here":"No delegated tasks yet",mine?"Assigned tasks will appear here.":"Assigned tasks will appear here.");
 return '<div class="work-task-list">'+items.map(t=>'<article class="work-task-row"><div class="work-task-main"><button type="button" class="work-task-title" data-action="detail" data-kind="tasks" data-id="'+esc(t.id)+'">'+esc(t.title)+'</button><div class="work-task-meta">'+(t.contact?taskContactLink(t):"")+'<span class="'+(!doneTask(t)&&t.date&&t.date<today()?"work-overdue":"")+'">'+ic("calendar")+esc(dueLabel(t))+'</span>'+pill(t.priority)+pill(t.status)+'</div>'+(t.notes?'<p class="work-note">'+esc(t.notes)+'</p>':"")+''+taskAttribution(t)+'</div><div class="work-task-actions">'+(mine&&!doneTask(t)?(t.status==="To do"?button("Start","work-task-state","clock","small",'data-id="'+esc(t.id)+'" data-status="In progress"'):"")+button("Complete","work-task-state","check","primary small",'data-id="'+esc(t.id)+'" data-status="Completed"'):button("View","detail","","small",'data-kind="tasks" data-id="'+esc(t.id)+'"'))+'</div></article>').join("")+'</div>'
}
// Use the same stage categories as the contact directory, scoped to my assigned leads.
let myWorkLeadTab="New Lead";
function myWorkLeadsInTab(leads,key){return leads.filter(r=>matchesLeadTab(LEAD_CONTACT_STAGE[r.status]||"Other",key))}
function myWorkLeadTabs(leads){
 return '<div class="my-work-lead-tabs" role="group" aria-label="Filter my leads by status">'+LEAD_TABS.map(([label,key])=>'<button type="button" class="'+(myWorkLeadTab===key?"active":"")+'" aria-pressed="'+(myWorkLeadTab===key)+'" data-action="my-work-lead-tab" data-value="'+esc(key)+'">'+esc(label)+' <span>'+myWorkLeadsInTab(leads,key).length+'</span></button>').join("")+'</div>'
}
function myWorkLeadList(leads){
 const shown=myWorkLeadsInTab(leads,myWorkLeadTab);
 return shown.length||!leads.length?workLeadRows(shown):empty("No leads in this status","Choose another status to view your assigned leads.")
}
function workLeadRows(items){
 return items.length?'<div class="work-lead-list">'+sortRecent(items).map(r=>'<div class="work-lead-row">'+avatar(r.name)+'<button class="record-main" type="button" data-action="detail" data-kind="leads" data-id="'+esc(r.id)+'"><strong>'+esc(r.name)+'</strong><small>'+esc(r.service||"Family law enquiry")+' · '+esc(r.assigned||"Unassigned")+'</small></button><div class="work-lead-status">'+pill(r.status)+(r.next_followup?'<small>'+esc(fmtDate(r.next_followup))+'</small>':"")+'</div>'+(r.phone?button("","dial-from","phone","icon-only",'title="Dial contact" aria-label="Dial contact" data-name="'+esc(r.name)+'" data-phone="'+esc(r.phone)+'"'):"")+'</div>').join("")+'</div>':empty("No assigned leads","Submitted leads will appear here.")
}
// Work queue and progress derive from the same underlying records.
let followupTab="all",followupScope="mine";
function taskWorkspaceScope(){return state.user.role==="Owner"&&followupScope==="all"?"all":"mine"}
function sameWorkAssignee(a,b){return a.assigned_uid&&b.assigned_uid?a.assigned_uid===b.assigned_uid:!!a.assigned&&String(a.assigned).trim().toLowerCase()===String(b.assigned).trim().toLowerCase()}
function sharedLeadSchedule(lead,task){
 if(!lead.next_followup||lead.name!==task.contact||lead.next_followup!==task.date||!sameWorkAssignee(lead,task))return false;
 const linked=task.followup_kind==="leads"&&task.followup_id===lead.id;
 const legacy=!task.followup_kind&&!!lead.created&&lead.created===task.created;
 return (linked||legacy)&&(!doneTask(task)||!!task.updated&&String(task.updated)>=String(lead.updated||lead.created||""))
}
function followupEntries(scope="all"){
 if(!state)return [];
 const people=directoryRows(),byName=groupedByContact(people,r=>r.name),latestCalls=groupedByContact(d("calls"),r=>r.contact),allTasks=d("tasks"),openTasks=allTasks.filter(r=>!doneTask(r)),items=[],terminal=new Set(["Closed","Lost Lead","Lost Leads","Completed"]),pendingNames=new Set(),leadRows=d("leads");
 const personFor=name=>{const rows=byName.get(name)||[];return rows.length===1?rows[0]:null};
 const leadFor=p=>{if(!p)return null;if(directoryKind(p)==="leads")return p;const matches=leadRows.filter(r=>stagePersonMatch(p,r));return matches.length===1?matches[0]:null};
 const assignment=(r,p)=>r?.assigned_uid||r?.assigned?r:leadFor(p)||p||{};
 const visible=(r,p)=>scope==="all"||assignedToMe(assignment(r,p));
 const closed=p=>p&&terminal.has(contactStage(p));
 const latest=calls=>calls?.map(r=>timelineEntry("calls",r)).sort((x,y)=>y.key.localeCompare(x.key)||String(y.r.created||"").localeCompare(String(x.r.created||"")))[0]?.r;
 const append=(kind,r,name,label,date,p,extra={})=>{pendingNames.add(name);if(!visible(r,p))return;items.push({kind,id:r.id,name,label,date:date||"",phone:closed(p)?"":String(r.phone||p?.phone||""),assigned:assignment(r,p).assigned||"Unassigned",assignee:assignment(r,p),status:r.status||"",hasContact:kind!=="tasks"||!!r.contact,...extra})};
 for(const r of openTasks){const name=r.contact||r.title||"Unlinked task";append("tasks",r,name,r.title||"Task",r.date,personFor(r.contact))}
 for(const [name,calls] of latestCalls){const r=latest(calls),p=personFor(name);if(!r||closed(p))continue;if(r.followup_status==="Need follow-up"||r.next_followup&&!r.followup_status)append("calls",r,name,"Callback",r.next_followup,p)}
 for(const r of leadRows){const p=personFor(r.name);if(closed(p)||terminal.has(LEAD_CONTACT_STAGE[r.status]))continue;if(r.next_followup){if(allTasks.some(t=>sharedLeadSchedule(r,t))){pendingNames.add(r.name);continue}append("leads",r,r.name,"Lead follow-up",r.next_followup,p||r,{status:stageDisplay(LEAD_CONTACT_STAGE[r.status]||r.status)})}}
 for(const p of people){
  const r=leadFor(p)||p,kind=directoryKind(r);
  if((kind==="leads"?LEAD_CONTACT_STAGE[r.status]:contactStage(p))!=="New Lead"||pendingNames.has(p.name)||!visible(r,p)||latest(latestCalls.get(p.name))||allTasks.some(t=>t.followup_kind===kind&&t.followup_id===r.id||kind==="leads"&&!t.followup_kind&&!!r.created&&r.created===t.created&&t.contact===r.name&&sameWorkAssignee(r,t)&&(!t.date||t.date===r.next_followup)))continue;
  append(kind,r,p.name,"New lead review","",p,{status:"New Lead",first:true})
 }
 // One callback + its matching lead reminder is a single work item.
 // Distinct dates, assignees, ambiguous names, or mismatched phones stay separate.
 const paired=new Set(),phoneKey=v=>String(v||"").replace(/\D/g,"").replace(/^61(?=4)/,"0");
 for(const item of items.filter(x=>x.kind==="calls")){
  const p=personFor(item.name),linked=leadFor(p),call=record("calls",item.id);
  const candidates=items.filter(x=>x.kind==="leads"&&x.name===item.name&&x.id===linked?.id&&(!item.date||item.date===x.date)&&!paired.has(x.id));
  if(candidates.length!==1||!call)continue;
  const reminder=candidates[0],known=[p?.phone,linked?.phone].map(phoneKey).filter(Boolean);
  if(phoneKey(call.phone)&&(known.length&&!known.includes(phoneKey(call.phone))||people.some(x=>x.name!==item.name&&phoneKey(x.phone)===phoneKey(call.phone))))continue;
  if(!sameWorkAssignee(item.assignee,reminder.assignee)&&!(item.assigned==="Unassigned"&&reminder.assigned==="Unassigned"))continue;
  paired.add(reminder.id);item.relatedLeadId=reminder.id;item.date=item.date||reminder.date;item.label="Client follow-up";
 }
 const queue=items.filter(x=>x.kind!=="leads"||!paired.has(x.id));
 const order={overdue:0,today:1,unscheduled:2,upcoming:3};return queue.sort((x,y)=>order[followupBucket(x)]-order[followupBucket(y)]||(x.date||"9999").localeCompare(y.date||"9999")||String(x.name).localeCompare(String(y.name)))
}
function followupBucket(item){return !item.date?"unscheduled":item.date<today()?"overdue":item.date===today()?"today":"upcoming"}
function followupRow(r){
 const bucket=followupBucket(r),attrs='data-kind="'+esc(r.kind)+'" data-id="'+esc(r.id)+'"',menuId="task-options-"+r.kind+"-"+r.id;
 const label=bucket==="overdue"?"Overdue":bucket==="today"?"Due today":bucket==="unscheduled"?"No due date":"Upcoming";
 const menu='<div id="'+esc(menuId)+'" class="followup-options" popover="auto" role="group" aria-label="Task options">'+(r.kind==="tasks"&&r.status==="To do"?button("Start task","work-task-state","clock","followup-option",'data-id="'+esc(r.id)+'" data-status="In progress"'):"")+button(r.date?"Change due date":"Set due date","followup-reschedule","calendar","followup-option",attrs)+(r.date?button("Remove due date","followup-clear-date","close","followup-option",attrs):"")+(r.kind!=="tasks"?button("No follow-up needed","followup-dismiss","check","followup-option",attrs):"")+button("View details","detail","eye","followup-option",attrs)+'</div>';
 return '<article class="followup-row"><div class="followup-person">'+avatar(r.name)+'<div><strong>'+esc(r.name)+'</strong>'+taskAttribution(record(r.kind,r.id)||{},r.kind==="tasks"?(record(r.kind,r.id)||{}):r.assignee)+'</div></div><div class="followup-work"><button type="button" class="followup-detail-link" data-action="detail" '+attrs+' title="View record">'+esc(r.label)+'</button><small>'+esc(r.status||"Open")+(r.relatedLeadId?' · includes lead reminder':'')+'</small></div><div class="followup-date"><span class="followup-due '+bucket+'">'+label+'</span>'+(r.date?'<small>'+esc(fmtDate(r.date))+'</small>':"")+'</div><div class="followup-actions">'+(r.phone?button("","dial-from","phone","icon-only followup-call",'aria-label="Call '+esc(r.name)+'" title="Call contact" data-name="'+esc(r.name)+'" data-phone="'+esc(r.phone)+'"'):"")+(r.hasContact?button("","work-open-conversation","message","icon-only",'title="Open conversation" aria-label="Open conversation" data-name="'+esc(r.name)+'"'):"")+button("Done","followup-done","check","small followup-done",attrs+' title="Mark done"')+button("","followup-options","more","icon-only",'title="More actions" aria-label="More actions" aria-expanded="false" aria-controls="'+esc(menuId)+'"')+menu+'</div></article>'
}
function showFollowupOptions(trigger){
 const menu=document.getElementById(trigger.getAttribute("aria-controls"));if(!menu)return;
 if(typeof menu.showPopover!=="function"){openOverlay("Task options","",menu.innerHTML,button("Close","close"),false,true,"tasks");return}
 if(menu.matches(":popover-open")){menu.hidePopover();return}
 menu.style.visibility="hidden";menu.showPopover();const a=trigger.getBoundingClientRect(),m=menu.getBoundingClientRect(),gap=5;
 menu.style.left=Math.max(8,Math.min(innerWidth-m.width-8,a.right-m.width))+"px";
 menu.style.top=Math.max(8,a.bottom+m.height+gap<=innerHeight-8?a.bottom+gap:a.top-m.height-gap)+"px";
 menu.style.visibility="";trigger.setAttribute("aria-expanded","true");
 menu.ontoggle=()=>{if(!menu.matches(":popover-open"))trigger.setAttribute("aria-expanded","false")};
 menu.querySelector("button")?.focus({preventScroll:true});
}
function completedTaskRows(items){
 return '<div class="work-task-list completed-task-list">'+items.map(t=>{
  const when=taskCompletionTime(t),date=when?fmtDate(directorySydneyClock(when).day):"";
  return '<button type="button" class="work-task-row completed-task-row" data-action="detail" data-kind="tasks" data-id="'+esc(t.id)+'"><span class="completed-task-check">'+ic("check")+'</span><span class="completed-task-main"><strong>'+esc(t.title||"Task")+'</strong><small>'+esc([t.contact,date].filter(Boolean).join(" · "))+'</small>'+taskAttribution(t)+'</span><span class="completed-task-badge">Completed</span>'+ic("chevron")+'</button>'
 }).join("")+'</div>'
}
function followupManager(entries,scope){
 const tabs=[["all","All"],["overdue","Overdue"],["today","Due today"],["upcoming","Upcoming"],["unscheduled","No due date"]],shown=entries.filter(r=>followupTab==="all"||followupBucket(r)===followupTab);
 return '<section class="card followup-manager my-work-panel"><div class="followup-heading"><div><h2>Open tasks & follow-ups</h2><p>Assignments, callbacks and lead reminders in one queue.</p></div>'+(state.user.role==="Owner"?'<div class="followup-scope" aria-label="Task scope"><button type="button" data-action="followup-scope" data-value="all" aria-pressed="'+(scope==="all")+'">Team</button><button type="button" data-action="followup-scope" data-value="mine" aria-pressed="'+(scope==="mine")+'">My tasks</button></div>':"")+'</div><div class="followup-tabs">'+tabs.map(([key,label])=>'<button type="button" class="followup-tab '+key+'" data-action="followup-filter" data-value="'+key+'" aria-pressed="'+(followupTab===key)+'"><span>'+label+'</span><strong>'+entries.filter(r=>key==="all"||followupBucket(r)===key).length+'</strong></button>').join("")+'</div><div class="followup-list my-work-scroll" data-scroll-key="followup-'+esc(scope)+'-'+esc(followupTab)+'"><div class="followup-column-head" aria-hidden="true"><span>Contact / task</span><span>Work item</span><span>Schedule</span><span>Actions</span></div>'+(shown.map(followupRow).join("")||empty("No open items here","You're all caught up in this view."))+'</div></section>'
}
function workOverview(entries,completed){
 const due=entries.filter(t=>followupBucket(t)==="today"),overdue=entries.filter(t=>followupBucket(t)==="overdue"),total=completed.length+entries.length,progress=total?(entries.length?Math.min(99,Math.round(completed.length/total*100)):100):0;
 const metrics=[["Open",entries.length,"All pending work","tasks","#5278b6","all"],["Due today",due.length,"Tasks and follow-ups","clock","#a77b30","today"],["Overdue",overdue.length,"Requires attention","calendar","#b94747","overdue"],["Completed",completed.length,"Recorded completions","check","#328259","completed"]];
 return '<section class="my-work-summary" aria-label="Task summary">'+metrics.map(([label,count,desc,icon,color,filter])=>'<button type="button" class="card my-work-metric" style="--metric-color:'+color+'" '+(filter==="completed"?'data-action="task-history-focus"':'data-action="followup-filter" data-value="'+filter+'"')+'><span class="my-work-metric-label">'+ic(icon)+esc(label)+'</span><strong>'+count+'</strong><small>'+esc(desc)+'</small></button>').join("")+'<div class="card my-work-progress"><div class="my-work-progress-heading"><h2>Task progress</h2><strong>'+progress+'%</strong></div><div role="progressbar" aria-label="Task progress" aria-valuenow="'+progress+'" aria-valuemin="0" aria-valuemax="100" class="task-progress-track '+(total?"":"is-empty")+'"><div class="task-progress-fill" data-task-progress="'+progress+'" style="width:'+progress+'%"></div></div><small>'+completed.length+' of '+total+' done · '+entries.length+' remaining</small></div></section>'
}
function myWorkPage(){
 const scope=taskWorkspaceScope(),tasks=d("tasks").filter(t=>scope==="all"||assignedToMe(t)),leads=d("leads").filter(assignedToMe),entries=followupEntries(scope),completed=tasks.filter(doneTask).sort((a,b)=>String(b.updated||b.created||"").localeCompare(String(a.updated||a.created||"")));
 return pageHeader("Tasks","Manage assignments, lead follow-ups and callbacks.",button("Refresh","refresh-work","refresh")+button("New task","new","plus","primary",'data-kind="tasks"'))+
 workOverview(entries,completed)+
 '<div class="my-work-panels task-layout-reordered">'+followupManager(entries,scope)+
 '<section class="card my-work-panel my-work-leads"><div class="card-header"><h2>My leads <span class="my-work-lead-count">'+leads.length+'</span></h2>'+link("View leads","nav",'data-page="leads"')+'</div>'+myWorkLeadTabs(leads)+'<div class="card-body my-work-scroll" data-scroll-key="leads">'+myWorkLeadList(leads)+'</div></section>'+
 '<section class="card work-card my-work-panel" id="task-history" tabindex="-1"><div class="card-header"><div><h2>Completed tasks <span class="my-work-lead-count">'+completed.length+'</span></h2><p>'+(scope==="all"?"Team history":"My history")+'</p></div></div><div class="card-body my-work-scroll" data-scroll-key="completed-'+esc(scope)+'">'+(completed.length?completedTaskRows(completed):empty("No completed tasks yet","Completed work will appear here."))+'</div></section></div>'
}
async function saveWorkAction(item,row,mode,newDate,trigger){
 if(busy)return;
 const paired=item.relatedLeadId?record("leads",item.relatedLeadId):null;
 if(item.relatedLeadId&&!paired){toast("The linked reminder changed. Refresh Tasks.",true);return}
 const payload={kind:item.kind,id:item.id,action:mode,expectedUpdated:row.updated,...(mode==="reschedule"?{newDate}:{}),...(paired?{relatedLeadId:paired.id,relatedLeadUpdated:paired.updated}:{})};
 setBusy(true);if(trigger)trigger.disabled=true;
 try{
  const result=await api("followup-action","POST",payload);
  if(overlay.innerHTML)closeOverlay();
  try{await refresh();renderView();toast(result.solicitorUpdated?"Follow-up updated · sent to Melissa":mode==="done"||mode==="dismiss"?"Completed":mode==="clear-date"?"Due date removed":"Schedule updated")}catch{toast("Saved. Refresh Tasks to see the updated queue.",true)}
 }catch(err){if(overlay.innerHTML)errorMessage(err.message);else toast(err.message,true)}
 finally{setBusy(false);if(trigger?.isConnected)trigger.disabled=false}
}
function followupActionDialog(kind,id,mode,trigger){
 if(busy||page!=="my-work")return;
 const item=followupEntries(taskWorkspaceScope()).find(r=>r.kind===kind&&r.id===id),row=record(kind,id);if(!item||!row){toast("This item is no longer open.",true);renderView();return}
 if(mode==="done"&&!item.relatedLeadId||mode==="clear-date"){void saveWorkAction(item,row,mode,"",trigger);return}
 const done=mode==="done"||mode==="dismiss",date=item.date||"";
 const summary='<div class="followup-dialog-contact">'+avatar(item.name)+'<div><strong>'+esc(item.name)+'</strong><small>'+esc(item.label)+(item.date?" · "+esc(fmtDate(item.date)):"")+'</small></div></div>';
 const body=summary+(done?'<p class="followup-dialog-copy">'+(item.relatedLeadId?"Complete the callback and its matching lead reminder together?":"Mark this reminder complete without changing the client status?")+' No new call or appointment will be logged.</p>':'<div class="field"><label for="followup-new-date">Due date (Sydney time)</label><input id="followup-new-date" name="newDate" type="date" value="'+esc(date)+'" required></div>');
 openOverlay(done?"Mark as done":item.date?"Change due date":"Set due date","",body,cancel()+submit(done?"Done":"Save due date"),true,true,done?"check":"calendar");
 $("#dialog-form").addEventListener("submit",e=>{e.preventDefault();void saveWorkAction(item,row,mode,done?"":e.target.elements.newDate.value,trigger)});
}

function activeAssignees(){
 return [...new Map([...(state.users||[]).filter(u=>u.active),{id:state.user.id,name:state.user.name,email:state.user.email,active:true}].map(u=>[String(u.id),u])).values()].sort((a,b)=>String(a.name).localeCompare(String(b.name)))
}
function assigneeOptions(selected=""){
 return '<option value="">Choose team member</option>'+activeAssignees().map(u=>'<option value="'+esc(u.id)+'" '+(String(u.id)===selected?"selected":"")+'>'+esc(u.name+(u.email&&u.email!==u.name?" · "+u.email:""))+'</option>').join("")
}
function deskAssignee(){
 if(state.user.role==="Owner")return '<div class="field full"><label for="desk-assignee">Assign to <span>*</span></label><select id="desk-assignee" name="assignee_uid" required>'+assigneeOptions()+'</select><small class="hint" id="desk-directory-hint">'+(directoryLoading?"Loading active team members…":activeAssignees().length<=1?"Only your account is visible. Link a team member first if you need to delegate.":"Select an active workspace member.")+'</small></div>';
 return field({...F("assignee_email","Assignee’s exact CRM email","email",true),full:true},"")+'<p class="hint full">Enter the existing team member’s sign-in email. Assigning a task does not grant account access.</p>'
}
function deskForm(){
 let newLead=deskMode!=="task",leadOnly=deskMode==="lead-only";
 return '<form id="desk-form" class="desk-form"><div class="alert" id="desk-error" role="alert"></div>'+
 (newLead?'<section class="desk-form-section"><h3>'+ic("users")+' Client information</h3><div class="form-grid">'+[F("lead_name","Full name","text",true),F("lead_phone","Phone number","tel"),F("lead_email","Email address","email"),F("lead_source","Lead source","select",true,SOURCES),F("lead_service","Area of law","select",true,SERVICES),F("lead_notes","Enquiry notes","textarea")].map(f=>field(f,f.key==="lead_source"?"Referral":"")).join("")+'</div></section>':"")+
 (leadOnly?'<section class="desk-form-section"><h3>'+ic("users")+' Lead assignment</h3><div class="form-grid">'+deskAssignee()+field(F("lead_due","Next follow-up (optional)","date"),"")+field(F("lead_priority","Priority","select",true,LEAD_PRIORITIES),"Medium")+'</div></section>':'<section class="desk-form-section"><h3>'+ic("tasks")+' '+(newLead?"Follow-up task":"Task details")+'</h3><div class="form-grid">'+field({...F("task_title","Task title","text",true),full:true},newLead?"Follow up new enquiry":"")+(newLead?"":field({...F("task_contact","Related contact","contact"),full:true},""))+field({...F("task_notes","Instructions for the assignee","textarea"),full:true},"")+deskAssignee()+field(F("task_date","Due date (optional · Sydney)","date"),"")+field(F("task_priority","Priority","select",true,PRIORITIES),"Normal")+'</div></section>')+'<div class="desk-submit-row"><button type="button" class="btn" data-action="desk-reset">Clear form</button><button class="btn primary" type="submit">'+ic("check")+(leadOnly?"Create assigned lead":newLead?"Create lead & assign task":"Assign task")+'</button></div></form>'
}
function deskQueueContent(all=false){
 const rows=d("tasks").filter(delegatedByMe),open=rows.filter(t=>!doneTask(t)),complete=rows.filter(doneTask),shown=deskQueue==="completed"?complete:deskQueue==="all"?rows:open;
 return '<div class="work-tabs desk-queue-tabs">'+[["open","Open",open.length],["completed","Completed",complete.length],["all","All",rows.length]].map(([key,label,count])=>'<button type="button" data-action="desk-queue" data-queue="'+key+'" class="'+(key===deskQueue?"active":"")+'">'+label+' <span>'+count+'</span></button>').join("")+'</div>'+handoffTaskRows(all?sortTasks(shown):sortTasks(shown).slice(0,10))
}
let teamTaskType="New lead",teamReplyTarget=null;
let teamChatIdentity="",teamChatMessages=[],teamChatReady=false,teamChatLoading=false,teamChatSending=false,teamChatError="",teamChatPending=null,teamChatSignature="",teamAIChatUid="",teamPeerPresence=null,teamPresenceReady=false,teamPulseBusy=false,teamTypingAt=0,teamPulseTimer=null,teamLastPulse=0,teamChatLastFetch=0;
const teamChatEmails=["cliffjandee@prevailfamilylaw.com.au","melissa@prevailfamilylaw.com.au"];
function teamChatPeer(){return String(state?.user?.email||"").toLowerCase()===teamChatEmails[0]?"Melissa Gok":"Cliff Jandee Medrano"}
function teamChatAllowed(){return teamChatEmails.includes(String(state?.user?.email||"").toLowerCase())}
function resetTeamChat(){teamReplyTarget=null;teamChatIdentity="";teamChatMessages=[];teamChatReady=false;teamChatLoading=false;teamChatSending=false;teamChatError="";teamChatPending=null;teamChatSignature="";teamAIChatUid="";teamPeerPresence=null;teamPresenceReady=false;teamPulseBusy=false;teamTypingAt=0;teamLastPulse=0;teamChatLastFetch=0;clearTimeout(teamPulseTimer)}
function teamMessageTime(value){if(!value)return "";const d=new Date(value);return Number.isFinite(+d)?new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Sydney",dateStyle:"medium",timeStyle:"short"}).format(d):""}
function teamChatFeedback(err){return err?.code==="PERMISSION_DENIED"?"Private chat is waiting for its Firebase access rules to be published.":err?.code==="RELAY_REQUEST_REJECTED"?"Chat connection is waiting for the website update.":err?.message||"Unable to connect to private chat. Please retry."}
function teamReceipt(m){const t=Date.parse(m.created),p=teamPeerPresence;if(m.pending)return {label:"Sending",icon:"clock",cls:"pending"};if(p&&Number.isFinite(t)&&Date.parse(p.seenThrough)>=t)return {label:"Seen",icon:"double",cls:"seen"};if(p&&Number.isFinite(t)&&Date.parse(p.deliveredThrough)>=t)return {label:"Delivered",icon:"double",cls:"delivered"};return {label:"Sent",icon:"check",cls:"sent"}}
function teamReceiptHtml(m){const q=teamReceipt(m);return '<span class="team-receipt '+q.cls+'" title="'+q.label+'" aria-label="'+q.label+'">'+(q.icon==="double"?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 12 4 4 9-9M10 16l11-11"/></svg>':ic(q.icon))+'</span>'}
function teamPresenceStatus(){const age=Date.now()-Date.parse(teamPeerPresence?.updated||"");return !teamPresenceReady?"unknown":age>=0&&age<45000?"active":"offline"}
async function pulseTeamChat(){
 if(!state||page!=="automation-chat"||!teamChatAllowed()||!teamChatReady||teamPulseBusy||document.visibilityState!=="visible"||workspaceCooldownUntil()>Date.now()||Date.now()-teamLastPulse<10000)return;
 const uid=state.user.id,body=$("#team-chat-messages"),dialog=$("#team-task-dialog"),atBottom=body&&body.scrollHeight-body.scrollTop-body.clientHeight<120;
 const latest=teamChatMessages.filter(m=>m.senderUid!==uid).map(m=>m.created).filter(v=>Number.isFinite(Date.parse(v))).sort((a,b)=>Date.parse(a)-Date.parse(b)).at(-1)||"";
 teamPulseBusy=true;teamLastPulse=Date.now();
 try{const out=await api("team-presence","POST",{typing:Date.now()-teamTypingAt<15000,deliveredThrough:latest,seenThrough:document.hasFocus()&&atBottom&&!dialog?.open?latest:""});if(state?.user.id===uid&&teamChatIdentity===uid){teamPeerPresence=out.peer;teamPresenceReady=true}}
 catch{if(state?.user.id===uid&&teamChatIdentity===uid){teamPresenceReady=false;teamPeerPresence=null}}
 finally{if(teamChatIdentity===uid){teamPulseBusy=false;syncTeamChat()}}
}
function scheduleTeamPulse(){clearTimeout(teamPulseTimer);teamPulseTimer=setTimeout(()=>void pulseTeamChat(),Math.max(250,10000-(Date.now()-teamLastPulse)))}
function teamLeadReplyInfo(m){
 if(!m)return null;
 if(/^lead-update-[A-Za-z0-9_-]+$/.test(String(m.id||""))){
  const name=String(m.text||"").split("\n").find(line=>line.startsWith("Lead: "))?.slice(6).trim();
  return name?{id:m.id,name}:null;
 }
 if(String(m.id||"").startsWith("lead-reply-")){
  const match=String(m.text||"").match(/^Lead reply to (lead-update-[A-Za-z0-9_-]+)\nLead: ([^\n]+)\n([\s\S]+)$/);
  if(match)return {id:match[1],name:match[2],text:match[3]};
 }
 return null;
}
function syncTeamReply(){
 const box=$("#team-reply-preview"),input=$("#team-message-input");if(!box||!input)return;
 box.hidden=!teamReplyTarget;
 if(teamReplyTarget){
  box.innerHTML='<span>'+ic("message")+' Replying about <strong>'+esc(teamReplyTarget.name)+'</strong></span><button type="button" class="icon-btn" id="team-reply-cancel" aria-label="Cancel reply" title="Cancel reply">'+ic("close")+'</button>';
  $("#team-reply-cancel",box).onclick=()=>{if(!teamChatSending){teamReplyTarget=null;teamChatPending=null;syncTeamReply();input.focus()}};
 }else box.innerHTML="";
 input.maxLength=teamReplyTarget?3400:4000;input.placeholder=teamReplyTarget?"Write instructions or a reply…":"Write a team message...";
}
function chooseTeamReply(id){
 if(teamChatSending||!teamChatReady)return;
 const m=teamChatMessages.find(x=>x.id===id),ref=teamLeadReplyInfo(m);
 if(!ref||m.senderUid===state?.user.id)return;
 teamReplyTarget={id:m.id,name:ref.name};teamChatPending=null;syncTeamReply();$("#team-message-input")?.focus({preventScroll:true})
}
function parseDailyActivityReport(m){
 if(!/^daily-report-\d{4}-\d{2}-\d{2}$/.test(String(m?.id||"")))return null;
 const text=String(m.text||"").replace(/\r\n/g,"\n");
 const lines=text.split("\n");
 if(lines.length!==11||lines[0]!=="Daily Activity Report — Cliff Jandee")return null;
 const date=lines[1].match(/^Reporting date: (\d{4}-\d{2}-\d{2}) \(Sydney\)$/),calls=lines[2].match(/^Calls logged: (\d+)$/),direction=lines[3].match(/^Outbound: (\d+) · Inbound: (\d+)$/),outcome=lines[4].match(/^Answered: (\d+) · No answer \/ missed: (\d+) · Voicemail: (\d+)$/),leads=lines[5].match(/^Unique leads attempted: (\d+) · Reached: (\d+)$/),annotations=lines[6].match(/^Annotations saved: (\d+)$/),callbacks=lines[7].match(/^Pending callbacks \(latest logged call per contact\): (\d+)$/),tasks=lines[8].match(/^Open assigned tasks \(current\): (\d+)$/),consultations=lines[9].match(/^New consultations booked \(firm-wide\): (\d+)$/),generated=lines[10].match(/^Generated: (.+ Sydney time\.)$/);
 if([date,calls,direction,outcome,leads,annotations,callbacks,tasks,consultations,generated].some(x=>!x)||date[1]!==String(m.id).slice(13))return null;
 return {date:date[1],calls:calls[1],outbound:direction[1],inbound:direction[2],answered:outcome[1],missed:outcome[2],voicemail:outcome[3],attempted:leads[1],reached:leads[2],annotations:annotations[1],callbacks:callbacks[1],tasks:tasks[1],consultations:consultations[1],generated:generated[1]};
}
function dailyActivityReportCard(report,m,mine){
 const stat=(label,value,extra="")=>'<div class="daily-report-stat"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':"")+'</div>';
 const entry=(label,value,cls="")=>'<div class="daily-report-detail '+cls+'"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
 return '<article class="daily-report-card" aria-label="Daily activity report for '+esc(report.date)+'"><header class="daily-report-header"><span class="daily-report-icon">'+ic("report")+'</span><div><h3>Daily activity report</h3><p>Cliff Jandee · '+esc(fmtDate(report.date))+' (Sydney)</p></div></header><div class="daily-report-stats">'+stat("Calls logged",report.calls)+stat("Leads reached",report.reached,report.attempted+" unique attempted")+stat("Annotations",report.annotations)+'</div><section class="daily-report-section"><h4>Call activity</h4><div class="daily-report-details">'+entry("Outbound",report.outbound)+entry("Inbound",report.inbound)+entry("Answered",report.answered,"positive")+entry("No answer / missed",report.missed)+entry("Voicemail",report.voicemail)+'</div></section><section class="daily-report-section"><h4>Follow-ups &amp; tasks</h4><div class="daily-report-followups">'+entry("Pending callbacks",report.callbacks,Number(report.callbacks)>0?"attention":"")+entry("Open assigned tasks · current",report.tasks)+entry("New consultations booked · firm-wide",report.consultations)+'</div><small class="daily-report-note">Callbacks reflect the latest logged call per contact.</small></section><footer class="daily-report-footer"><span>Generated: '+esc(report.generated)+'</span><span class="daily-report-time"><time>'+esc(m.pending?"":teamMessageTime(m.created))+'</time>'+(mine?teamReceiptHtml(m):"")+'</span></footer></article>';
}
function teamChatSkeleton(){
 return '<div class="team-chat-skeleton" role="status" aria-label="Loading private messages">'+['incoming short','outgoing medium','incoming medium','outgoing long','incoming short','outgoing medium'].map(t=>'<div class="team-skeleton-row '+t+'" aria-hidden="true"><div class="team-skeleton-bubble"><i></i><i></i><i></i></div></div>').join("")+'</div>';
}
function syncTeamChat(){
 const body=$("#team-chat-messages"),input=$("#team-message-input"),send=$("#team-message-send"),status=$("#team-message-status");if(!body||!input||!send||!status||!state)return;
 const allowed=teamChatAllowed(),presence=teamPresenceStatus(),typing=presence==="active"&&teamPeerPresence?.typing===true&&Date.now()-Date.parse(teamPeerPresence.updated)<18000;
 const peerStatus=$("#team-peer-status");if(peerStatus){peerStatus.className="team-peer-status "+presence;peerStatus.textContent=typing?"Typing…":presence==="active"?"Active now":presence==="offline"?"Away":"Status unavailable";}
 const messages=teamChatSending&&teamChatPending&&!teamChatMessages.some(m=>m.id===teamChatPending.id)?[...teamChatMessages,{...teamChatPending,senderUid:state.user.id,created:new Date().toISOString(),pending:true}]:teamChatMessages;
 const signature=JSON.stringify([allowed,teamChatReady,workspaceCooldownUntil()>Date.now()?"paused":teamChatError,messages.map(m=>[m.id,m.text,m.pending?true:m.created,m.senderUid]),teamChatLoading&&!teamChatReady,teamAIChatUid,typing,teamPeerPresence?.deliveredThrough,teamPeerPresence?.seenThrough]);
 if(body.dataset.signature!==signature){
  const wasSkeleton=!!body.querySelector(".team-chat-skeleton");const previous=new Set(Array.from(body.querySelectorAll("[data-team-message-id]")).map(el=>el.dataset.teamMessageId));const initialized=!!body.dataset.signature; const initialLoading=allowed&&!teamChatReady&&!messages.length&&(teamChatLoading||!teamChatError);body.setAttribute("aria-busy",String(initialLoading));
  const near=body.scrollHeight-body.scrollTop-body.clientHeight<100||!body.dataset.signature;
  body.dataset.signature=signature;
  if(!allowed){body.innerHTML='<div class="team-chat-empty"><span class="team-chat-empty-icon">'+ic("shield")+'</span><h3>Private conversation</h3><p>This chat is available only to Cliff and Melissa.</p></div>';body.classList.remove("has-messages")}
  else if(initialLoading){body.classList.remove("has-messages");if(!wasSkeleton)body.innerHTML=teamChatSkeleton()}
  else if(messages.length){body.classList.add("has-messages");body.innerHTML=messages.map(m=>{const report=parseDailyActivityReport(m);if(report){const mine=m.senderUid===state.user.id;return '<div data-team-message-id="'+esc(m.id)+'" class="team-message-row daily-report-row '+(mine?"is-mine":"")+(initialized&&!wasSkeleton&&!previous.has(String(m.id))?" team-message-enter":"")+'">'+dailyActivityReportCard(report,m,mine)+'</div>'}const automated=/^Automation: (?:New lead created for |Lead created for |Bulk lead import:)/.test(m.text||"");const mine=!automated&&m.senderUid===state.user.id,name=automated?"AI Prevail Family Law":mine?(state.user.name||"You"):teamChatPeer(),ref=teamLeadReplyInfo(m),reply=ref?.text!==undefined,canReply=ref&&!mine&&!m.pending;return '<div data-team-message-id="'+esc(m.id)+'" class="team-message-row '+(mine?"is-mine":"")+(initialized&&!wasSkeleton&&!previous.has(String(m.id))?" team-message-enter":"")+'"><div class="team-message-bubble">'+'<strong class="team-sender">'+esc(name)+'</strong>'+'<div class="team-message-text">'+(reply?'<span class="team-reply-quote">'+ic("message")+' <strong>Re: '+esc(ref.name)+'</strong></span>':"")+esc(reply?ref.text:automated?m.text.replace(/^Automation: /,""):m.text)+'</div><div class="team-message-meta"><time>'+esc(m.pending?"":teamMessageTime(m.created))+'</time>'+(mine?teamReceiptHtml(m):"")+(canReply?'<button type="button" class="team-lead-reply" data-team-reply="'+esc(m.id)+'" title="Reply to lead update">'+ic("message")+' Reply</button>':"")+'</div></div></div>'}).join("");if(near)body.scrollTop=body.scrollHeight}
  else{body.classList.remove("has-messages");body.innerHTML='<div class="team-chat-empty"><span class="team-chat-empty-icon">'+ic("message")+'</span><h3>'+(teamChatReady?"Start a conversation":teamChatError?(workspaceCooldownUntil()>Date.now()?"Reconnecting…":"Unable to connect"):"Connecting to chat…")+'</h3><p>'+esc(teamChatReady?"Send a private message to "+teamChatPeer()+".":teamChatError||"Loading your private messages.")+'</p></div>'}
  if(allowed&&teamAIChatUid===state.user.id){if(!messages.length)body.replaceChildren();body.classList.add("has-messages");body.insertAdjacentHTML("beforeend",'<div class="team-message-row team-message-enter" role="status" aria-live="polite"><div class="team-message-bubble team-ai-typing"><strong>AI Prevail Family Law</strong><span class="team-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="team-typing-label">Processing your task…</span></div></div>');body.scrollTop=body.scrollHeight}else if(near)body.scrollTop=body.scrollHeight;
  if(allowed&&typing){if(!messages.length&&teamAIChatUid!==state.user.id)body.replaceChildren();body.classList.add("has-messages");body.insertAdjacentHTML("beforeend",'<div class="team-message-row"><div class="team-message-bubble team-ai-typing"><strong>'+esc(teamChatPeer())+'</strong><span class="team-typing-dots" aria-label="Typing"><i></i><i></i><i></i></span></div></div>');if(near)body.scrollTop=body.scrollHeight}
  if(wasSkeleton&&teamChatReady&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches!==true){const headerAndComposer=Array.from(body.closest(".team-chat")?.querySelectorAll(".team-chat-head > :not(.team-header-skeleton), .team-chat-composer-row")||[]);headerAndComposer.forEach(el=>el.animate?.([{opacity:.2},{opacity:1}],{duration:220,easing:"ease-out"}));const entries=Array.from(body.querySelectorAll(".team-message-row, .team-chat-empty")).slice(-8);entries.forEach((el,i)=>el.animate?.([{opacity:.15,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:240,delay:Math.min(i,4)*18,easing:"cubic-bezier(.2,.75,.25,1)",fill:"backwards"}))}
 }
 input.disabled=!allowed||!teamChatReady;send.disabled=!allowed||!teamChatReady||teamChatSending||workspaceCooldownUntil()>Date.now()||!input.value.trim();
 status.textContent=teamChatError||"";status.hidden=!status.textContent;
 syncTeamReply();
 const retry=$("#team-chat-retry");if(retry){retry.hidden=!allowed||!teamChatError||teamChatLoading;retry.disabled=workspaceCooldownUntil()>Date.now()}
}
async function refreshTeamMessages(force=false){
 if(!state||page!=="automation-chat"||!teamChatAllowed()||teamChatLoading||teamChatSending)return;
 if(workspaceCooldownUntil()>Date.now()){teamChatError=workspaceWaitMessage();syncTeamChat();return}
 if(!force&&Date.now()-teamChatLastFetch<15000)return;
 const uid=state.user.id;teamChatLastFetch=Date.now();teamChatLoading=true;syncTeamChat();
 try{const result=await api("team-messages");if(state?.user.id!==uid||teamChatIdentity!==uid)return;teamChatMessages=Array.isArray(result.messages)?result.messages:[];teamChatReady=true;teamChatError=""}
 catch(err){if(state?.user.id!==uid||teamChatIdentity!==uid)return;teamChatError=workspaceCooldownUntil()>Date.now()?workspaceWaitMessage():teamChatFeedback(err);if(err.code==="PERMISSION_DENIED"){teamChatReady=false;teamChatMessages=[];teamPeerPresence=null;teamPresenceReady=false}}
 finally{if(teamChatIdentity===uid){teamChatLoading=false;syncTeamChat();void pulseTeamChat()}}
}
async function submitTeamMessage(){
 const input=$("#team-message-input");if(!input||!teamChatReady||teamChatSending||!state||!teamChatAllowed())return;
 if(workspaceCooldownUntil()>Date.now()){teamChatError=workspaceWaitMessage();syncTeamChat();return}
 const text=input.value.trim();if(!text)return;
 if(Array.from(text).length>(teamReplyTarget?3400:4000)){teamChatError="Message is too long for this reply.";syncTeamChat();return}
 const uid=state.user.id,replyTo=teamReplyTarget?.id||"";if(!teamChatPending||teamChatPending.text!==text||(teamChatPending.replyTo||"")!==replyTo)teamChatPending={id:crypto.randomUUID().replace(/-/g,""),text,...(replyTo?{replyTo}:{})};
 const payload=teamChatPending;teamChatSending=true;teamTypingAt=0;teamChatError="";syncTeamChat();const chatBody=$("#team-chat-messages");if(chatBody)chatBody.scrollTop=chatBody.scrollHeight;scheduleTeamPulse();
 try{const result=await api(replyTo?"team-reply":"team-messages","POST",payload);if(state?.user.id!==uid||teamChatIdentity!==uid)return;const m=result.message;if(!m?.id)throw Error("Message delivery could not be confirmed. Retry to check.");teamChatMessages=[...teamChatMessages.filter(x=>x.id!==m.id),m];teamChatPending=null;teamReplyTarget=null;if(input.isConnected&&input.value.trim()===text)input.value="";teamChatError="";syncTeamChat();const body=$("#team-chat-messages");if(body)body.scrollTop=body.scrollHeight}
 catch(err){if(state?.user.id===uid&&teamChatIdentity===uid)teamChatError=teamChatFeedback(err)}
 finally{if(teamChatIdentity===uid){teamChatSending=false;syncTeamChat();if(input.isConnected)input.focus({preventScroll:true})}}
}

const teamTaskTypes=[["New lead","userAdd"],["Make follow-up","refresh"],["Admin task","clipboard"],["Custom task","edit"]];
function teamTaskFields(){
 const names=[...new Set([...d("contacts"),...d("leads")].map(x=>x.name).filter(Boolean))].sort();
 return teamTaskType==="New lead"?'<div class="team-task-upload"><button type="button" class="team-upload-trigger" id="team-picture-trigger"><span class="team-upload-icon">'+ic("plus")+'</span><strong>Upload enquiry or lead table screenshots</strong><span>PNG, JPG or WebP · 8 MB total</span><span class="team-upload-action">Choose picture</span></button><input id="team-lead-picture" type="file" multiple accept="image/png,image/jpeg,image/webp" hidden style="display:none"><div id="team-picture-preview" aria-live="polite"></div></div>':teamTaskType==="Make follow-up"?'<div class="team-contact-picker"><label for="team-contact-search">Select contacts</label><div class="team-contact-search">'+ic("search")+'<input id="team-contact-search" type="search" placeholder="Search contacts"></div><div class="team-chat-contacts">'+(names.length?names.map(n=>'<label><input type="checkbox" value="'+esc(n)+'"><span>'+esc(n)+'</span></label>').join(""):'<p class="muted">No contacts available.</p>')+'<p class="muted" id="team-no-contact" hidden>No matching contacts.</p></div></div><label>Reason for follow-up<textarea rows="2" placeholder="What should be followed up?"></textarea></label>':'<label>Task title<input placeholder="Enter task title"></label>';
}
function automationChatPage(){
 return '<style>.team-message-enter{animation:teamBubbleIn .28s ease-out both}.team-ai-typing{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.team-ai-typing strong{font-size:12px;color:#846631}.team-typing-label{font-size:12px;color:#70685d}.team-typing-dots{display:inline-flex;gap:4px;align-items:center}.team-typing-dots i{width:6px;height:6px;border-radius:50%;background:#a78243;animation:teamDot 1.1s infinite ease-in-out}.team-typing-dots i:nth-child(2){animation-delay:.15s}.team-typing-dots i:nth-child(3){animation-delay:.3s}@keyframes teamDot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}@keyframes teamBubbleIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}@media(prefers-reduced-motion:reduce){.team-message-enter,.team-typing-dots i{animation:none}}.solicitor-shell.executive-portal:has(#view.view-automation-chat){height:100dvh;min-height:0;grid-template-rows:76px minmax(0,1fr);overflow:hidden}.executive-portal .solicitor-main:has(#view.view-automation-chat){padding:14px;min-height:0;height:100%;display:flex;flex-direction:column;overflow:hidden}.shell:has(#view.view-automation-chat){height:100dvh;min-height:0;overflow:hidden}.shell .main:has(#view.view-automation-chat){height:100dvh;display:flex;flex-direction:column;min-height:0;overflow:hidden}.shell .main:has(#view.view-automation-chat)>.topbar{flex-shrink:0}.shell .content:has(#view.view-automation-chat){flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;padding:14px}#view.view-automation-chat{flex:1;display:flex;min-height:0;min-width:0;overflow:hidden}.team-chat{position:relative;width:100%;min-width:0;min-height:0;max-width:none;margin:0;display:flex;flex-direction:column;border-radius:14px;overflow:hidden}.team-chat-head{padding:14px 20px;border-bottom:1px solid #e6e0d6;display:flex;align-items:center;gap:12px;flex:none;background:white}.team-chat-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:24px;background:#faf9f6;display:grid;place-items:center;text-align:center}.team-chat-compose{padding:12px 18px;flex:none;border-top:1px solid #e6e0d6;background:white}.team-chat-composer-row{display:flex;align-items:center;gap:8px}.team-chat-composer-row textarea{flex:1;min-width:0;resize:none;height:44px}.team-chat-actions{display:flex;align-items:center;flex:none;gap:6px}.team-chat-compose textarea,.team-task-dialog textarea,.team-task-dialog select,.team-task-dialog input:not([type=checkbox]):not([type=file]){width:100%;box-sizing:border-box;border:1px solid #ddd6ca;border-radius:8px;padding:10px;background:white;color:#222}.team-task-dialog{position:fixed;inset:auto auto var(--task-bottom,80px) var(--task-left,12px);margin:0;width:min(460px,var(--task-width,calc(100vw - 24px)));max-width:none;max-height:min(720px,calc(100dvh - 36px));padding:0;border:1px solid #e1d9ca;border-radius:16px;background:white;color:#292820;box-shadow:0 18px 70px #19171144;overflow:hidden}.team-task-dialog[open]{display:flex;flex-direction:column}.team-task-dialog::backdrop{background:transparent}.team-task-head{flex:none;display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #e8e3d8}.team-task-head h2{font-size:17px;margin:0}.team-task-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px;display:grid;gap:12px}.team-chat-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}.team-task-body label{display:grid;gap:6px;font-size:13px}.team-task-body textarea{resize:vertical;min-height:64px}.team-chat-contacts{max-height:150px;overflow:auto;border:1px solid #ddd6ca;border-radius:8px;padding:10px;grid-column:1/-1}.team-chat-contacts label{display:flex;align-items:center;gap:8px;padding:5px}.team-task-footer{flex:none;border-top:1px solid #e8e3d8;padding:12px 16px;display:flex;justify-content:flex-end;gap:8px}.team-task-upload{border:1px dashed #bda579;border-radius:12px;padding:16px;text-align:center}.team-task-upload h3{margin:6px 0;font-size:14px}.team-task-upload p{margin:6px 0 12px}.team-chat-compose .muted,.team-task-body .muted{font-size:11px;margin:6px 0 0}.team-chat-head h2{font-size:17px}.team-chat-head .muted{font-size:12px}@media(max-width:760px){.solicitor-shell.executive-portal:has(#view.view-automation-chat){height:100dvh;display:flex;flex-direction:column}.executive-portal:has(#view.view-automation-chat)>.solicitor-topbar,.executive-portal:has(#view.view-automation-chat)>.solicitor-nav{flex:none}.executive-portal .solicitor-main:has(#view.view-automation-chat){height:auto;flex:1;padding:8px}.shell .content:has(#view.view-automation-chat){padding:8px}.team-chat-head{padding:10px 12px}.team-chat-compose{padding:9px}.team-chat-composer-row{flex-wrap:wrap}.team-chat-composer-row textarea{flex:1 1 100%;order:-1}.team-chat-actions{margin-left:auto}.team-chat-body{padding:12px}.team-task-dialog{width:var(--task-width,calc(100vw - 24px));max-height:var(--task-height,calc(100dvh - 20px))}}.team-chat{--team-gold:#a78243;--team-ink:#282821;--team-border:#e7e1d7;border:1px solid var(--team-border);border-radius:16px;box-shadow:0 4px 20px #26221908;background:#fff;color:var(--team-ink)}.team-chat-head{padding:16px 22px;gap:13px;border-color:var(--team-border);background:#fff}.team-chat-head .name-avatar{width:46px;height:46px;font-size:15px;border:1px solid #e1d1b1!important;background:#f3ead9!important;color:#8c6e37!important}.team-chat-head h2{font-size:17px;font-weight:700;letter-spacing:-.35px}.team-chat-head .muted{color:#78766b;font-size:12px}.team-chat-private{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;color:#777362}.team-chat-private .icon{width:15px;height:15px;color:#a78243}.team-chat-body{background:linear-gradient(180deg,#faf9f6,#f6f4ef)}.team-chat-empty{max-width:280px;display:grid;justify-items:center;gap:7px}.team-chat-empty-icon{display:grid;place-items:center;width:54px;height:54px;border-radius:18px;background:#eee7da;border:1px solid #e3d9c8;color:#97763e;margin-bottom:7px}.team-chat-empty-icon .icon{width:24px;height:24px}.team-chat-empty h3{font-size:16px;margin:0;font-weight:650;letter-spacing:-.25px}.team-chat-empty p{margin:0;color:#78766b;font-size:12px;line-height:1.6}.team-chat-compose{padding:14px 20px;background:#fff;border-color:var(--team-border)}.team-chat-composer-row{gap:10px}.team-chat-composer-row textarea{height:44px;border:1px solid #e7e1d7;background:#f8f7f4;border-radius:22px;padding:12px 16px;line-height:18px}.team-create-button{display:flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap;min-height:40px;padding:0 13px;border-radius:10px;border:1px solid #d9c6a2;background:#f6efe1;color:#785b2e;font-size:12px;font-weight:700}.team-create-button:hover{background:#ede1cc}.team-chat-actions .team-icon-button{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;color:#847859;background:transparent}.team-chat-actions .team-icon-button .icon{width:18px;height:18px}.team-chat-actions .team-send-button{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#a78243;color:white;flex:none}.team-chat-actions .team-send-button .icon{width:18px;height:18px}.team-task-dialog{--team-gold:#a78243;--team-ink:#282821;--team-border:#e7e1d7;width:min(480px,var(--task-width,calc(100vw - 24px)));border:1px solid #ded5c5;border-radius:18px;box-shadow:0 18px 70px #24201b38;max-height:min(800px,var(--task-height,calc(100dvh - 36px)))}.team-task-dialog::backdrop{background:transparent;backdrop-filter:none}.team-task-head{padding:17px 20px;border-bottom:1px solid var(--team-border);background:#fff}.team-task-head h2{font-size:18px;letter-spacing:-.4px}.team-task-head .icon-btn{border-radius:50%;background:#f5f3ef;color:#615e54}.team-task-body{padding:18px 20px;gap:15px}.team-task-body label{font-size:12px;font-weight:650;color:#555047}.team-task-body input,.team-task-body select,.team-task-body textarea{font-size:13px}.team-task-body select,.team-task-body input:not([type=checkbox]):not([type=file]),.team-task-body textarea{border-color:#e2dbd0;background:#fcfbf9;border-radius:10px;padding:10px 11px}.team-task-body input[readonly]{color:#777164;background:#f7f5f0}.team-task-type-label{font-size:12px;font-weight:650;color:#555047;margin-bottom:7px}.team-task-type-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.team-task-option{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid #e5e0d7;border-radius:11px;padding:11px 10px;color:#555047;background:white;font-weight:650;font-size:12px;min-height:48px}.team-task-option .icon{color:#a78243;width:17px;height:17px}.team-task-option:hover{border-color:#c2ab84}.team-task-option[aria-pressed=true]{border-color:#b89a65;background:#f8f1e4;color:#654c25;box-shadow:0 0 0 1px #b89a6522}.team-task-option .team-task-check{margin-left:auto;display:none}.team-task-option[aria-pressed=true] .team-task-check{display:inline-flex}.team-task-upload{padding:0;border:1px dashed #cbb88f;border-radius:12px;overflow:hidden;background:#faf8f3}.team-upload-trigger{width:100%;padding:16px 10px;display:grid;justify-items:center;gap:5px;color:#463d2e}.team-upload-trigger:hover{background:#f4eee2}.team-upload-icon{display:grid;place-items:center;width:35px;height:35px;background:#ede3d0;color:#93733f;border-radius:10px;margin-bottom:3px}.team-upload-trigger strong{font-size:13px}.team-upload-trigger>span:not(.team-upload-icon){font-size:11px;color:#817469}.team-upload-trigger .team-upload-action{border-radius:7px;padding:6px 12px;background:white;border:1px solid #ded3be;color:#876a35!important;font-weight:650;margin-top:5px}#team-picture-preview:not(:empty){padding:0 12px 12px;font-size:12px;overflow-wrap:anywhere}.team-contact-picker{display:grid;gap:7px}.team-contact-search{display:flex;align-items:center;gap:6px;border:1px solid #e2dbd0;border-radius:10px;padding-left:10px;color:#a78243;background:#fcfbf9}.team-contact-search input{border:0!important;background:transparent!important;min-width:0}.team-chat-contacts{border-color:#e5e0d7;border-radius:10px;max-height:140px}.team-chat-contacts label{padding:8px 5px;font-weight:500}.team-chat-contacts input{accent-color:#a78243}.team-chat-contacts label[hidden]{display:none}.team-task-footer{padding:12px 20px;border-color:var(--team-border);background:#fcfbf9}.team-task-footer .btn{border-radius:10px;font-weight:650}.team-task-footer .btn.primary{background:#a78243;color:#fff;border-color:#a78243}.team-task-status{display:flex;gap:7px;color:#7a7263;font-size:11px;line-height:1.5;align-items:flex-start}.team-task-status .icon{width:14px;height:14px;flex:none;color:#94763e}@media(max-width:760px){.team-chat-head{padding:12px 14px}.team-chat-private{display:none}.team-chat-compose{padding:10px 12px}.team-chat-composer-row textarea{flex:1 1 100%}.team-chat-actions{gap:5px}.team-task-head,.team-task-body,.team-task-footer{padding-left:14px;padding-right:14px}.team-task-dialog{width:var(--task-width,calc(100vw - 24px))}.team-task-option{padding:10px 8px}.team-task-option .team-task-check{display:none!important}}.team-chat-body.has-messages{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:12px;text-align:left;padding:22px clamp(12px,3vw,36px)}.team-peer-status{display:inline-flex;align-items:center;gap:5px;margin-left:7px;font-size:11px;font-weight:500;color:#777}.team-peer-status:before{content:"";width:7px;height:7px;border-radius:50%;background:#a5a5a5}.team-peer-status.active{color:#15803d}.team-peer-status.active:before{background:#22a06b}.team-sender{display:block;font-size:11px;color:#846631;margin-bottom:4px}.team-message-row.is-mine .team-sender{color:#fff;opacity:.88}.team-message-meta{display:flex;justify-content:flex-end;align-items:center;gap:5px;margin-top:4px}.team-message-meta time{margin:0}.team-receipt{display:inline-flex;align-items:center;color:inherit;opacity:.85}.team-receipt svg,.team-receipt .icon{width:15px;height:15px}.team-receipt.seen{color:#d7f7ff;opacity:1}.team-message-row{display:flex;justify-content:flex-start;flex:none}.team-message-row.is-mine{justify-content:flex-end}.team-message-bubble{max-width:min(75%,560px);border:1px solid #e5dfd4;background:#fff;border-radius:4px 15px 15px 15px;padding:10px 14px;box-shadow:0 2px 6px #28211908;color:#292820}.team-message-row.is-mine .team-message-bubble{background:#a78243;border-color:#a78243;color:#fff;border-radius:15px 4px 15px 15px}.team-message-text{white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.5}.team-message-bubble time{display:block;margin-top:4px;font-size:10px;opacity:.72;text-align:right}.team-chat-feedback{display:flex;align-items:center;gap:8px;color:#815c35;font-size:11px}.team-chat-feedback:has(#team-message-status[hidden]):has(#team-chat-retry[hidden]){display:none}.team-chat-feedback button{color:#816133;text-decoration:underline;padding:4px;font-weight:650}.team-chat-feedback button[hidden]{display:none}</style>'+
 '<section class="card team-chat"><header class="team-chat-head">'+avatar(teamChatPeer())+'<div><h2 style="margin:0">'+esc(teamChatPeer())+' <span id="team-peer-status" class="team-peer-status unknown">Status unavailable</span></h2><p class="muted" style="margin:3px 0">'+(teamChatPeer()==="Cliff Jandee Medrano"?"Admin":"Principal Solicitor")+'</p></div><span class="team-chat-private">'+ic("shield")+' Private conversation</span><div class="team-header-skeleton" aria-hidden="true"><i class="team-skeleton-avatar"></i><span class="team-skeleton-identity"><i></i><i></i></span><i class="team-skeleton-private"></i></div></header><div class="team-chat-body" id="team-chat-messages" role="log" aria-label="Private messages" aria-busy="true">'+teamChatSkeleton()+'</div><div class="team-chat-compose"><div id="team-reply-preview" class="team-reply-preview" hidden></div><div class="team-chat-composer-row"><button type="button" class="team-create-button" id="team-auto" aria-haspopup="dialog" aria-controls="team-task-dialog">'+ic("plus")+' Create Task</button><textarea id="team-message-input" rows="1" maxlength="4000" aria-label="Team message" placeholder="Write a team message..." disabled></textarea><div class="team-chat-actions"><button type="button" class="team-icon-button" disabled aria-label="Attach photo" title="Attach photo">'+ic("image")+'</button><button type="button" class="team-icon-button" disabled aria-label="Record audio" title="Record audio">'+ic("mic")+'</button><button type="button" class="team-send-button" id="team-message-send" disabled aria-label="Send message" title="Send message">'+ic("send")+'</button></div></div><div class="team-chat-feedback"><span id="team-message-status" role="status" hidden></span><button id="team-chat-retry" type="button" hidden>Retry connection</button></div><div class="team-composer-skeleton" aria-hidden="true"><i class="team-skeleton-create"></i><i class="team-skeleton-input"></i><i class="team-skeleton-action"></i><i class="team-skeleton-action"></i><i class="team-skeleton-send"></i></div></div>'+
 '<dialog class="team-task-dialog" id="team-task-dialog" aria-labelledby="team-task-title"><header class="team-task-head"><div><h2 id="team-task-title">Create Task</h2><small id="team-step-label"></small></div><button type="button" class="icon-btn" id="team-task-close" aria-label="Close task">'+ic("close")+'</button></header><div class="team-task-body"><div><div class="team-task-type-label" id="team-task-type-label">Task type</div><div class="team-task-type-grid" id="team-task-options" role="group" aria-labelledby="team-task-type-label">'+teamTaskTypes.map(([v,icon])=>'<button type="button" class="team-task-option" data-team-task="'+esc(v)+'" aria-pressed="'+(v===teamTaskType)+'">'+ic(icon)+'<span>'+esc(v)+'</span><span class="team-task-check">'+ic("check")+'</span></button>').join("")+'</div></div><div id="team-task-fields">'+teamTaskFields()+'</div><div class="team-chat-fields"><label>Due date (optional)<input id="team-task-date" type="date"></label><label>Priority<select id="team-task-priority"><option>Normal</option><option>Low</option><option>High</option><option>Urgent</option></select></label></div><label>Automatically assigned to<input value="Cliff Jandee Medrano" readonly></label><label>Additional note (optional)<textarea id="team-task-note" rows="2" placeholder="Add instructions for Cliff..."></textarea></label><label id="team-ai-consent-row" '+(teamTaskType==="New lead"?"":"hidden")+' style="display:flex;gap:8px;align-items:flex-start;font-weight:500"><input id="team-ai-consent" type="checkbox"> <span>I confirm the firm authorises sending this screenshot to OpenAI for lead intake. Remove unrelated confidential information.</span></label><div class="team-task-status">'+ic("info")+'<span id="team-ai-status" role="status">Upload an individual enquiry or a table of up to 30 leads. Unclear or invalid rows will be flagged for review.</span></div></div><footer class="team-task-footer"><button type="button" class="btn" id="team-task-cancel">Cancel</button><button type="button" class="btn" id="team-task-back">Back</button><button type="button" class="btn primary" id="team-task-next">Next</button><button type="button" class="btn primary" id="team-task-submit" disabled>Send to Cliff</button></footer></dialog></section>';
}
let teamAIWorking=false;
function syncAITask(){
 const btn=$("#team-task-submit"),picture=$("#team-lead-picture"),consent=$("#team-ai-consent"),row=$("#team-ai-consent-row"),status=$("#team-ai-status");if(!btn||!consent||!row||!status)return;
 const isLead=teamTaskType==="New lead";row.style.display=isLead?"flex":"none";btn.disabled=!isLead||!teamChatAllowed()||!picture?.files?.[0]||!consent.checked||teamAIWorking;btn.textContent=teamAIWorking?"Processing…":"Send to Cliff";
 if(!isLead)status.textContent="Other task types are not connected yet.";
}
async function submitAILead(){
 if(teamAIWorking||teamTaskType!=="New lead"||!teamChatAllowed())return;
 const picture=$("#team-lead-picture"),files=Array.from(picture?.files||[]),file=files[0],consent=$("#team-ai-consent"),status=$("#team-ai-status"),dialog=$("#team-task-dialog");
 if(!file||!consent?.checked||!status)return;
 if(files.length>20||files.some(f=>!["image/png","image/jpeg","image/webp"].includes(f.type))||files.reduce((n,f)=>n+f.size,0)>8*1024*1024){status.textContent="Choose a PNG, JPEG or WebP under 8 MB.";return}
 const uid=state.user.id,date=$("#team-task-date")?.value||"",priority=$("#team-task-priority")?.value||"Normal",note=$("#team-task-note")?.value||"";
 teamAIWorking=true;teamAIChatUid=uid;syncAITask();status.textContent="Reading screenshot and checking existing leads…";if(dialog?.open)dialog.close();syncTeamChat();const started=Date.now();
 try{
  const images=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error("Unable to read picture."));reader.readAsDataURL(file)})));
  if(state?.user.id!==uid)throw Error("Session changed. Try again.");
  const out=await api("ai-lead","POST",{image:images[0],images,consent:true,date,priority,note,intakeVersion:"5.6.62"});
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,850-(Date.now()-started))));
  if(state?.user.id!==uid)return;
  if(out.status==="bulk"){
   const result=out.summary,heading=result.total+" detected · "+result.created+" created · "+result.duplicates+" duplicates · "+result.review+" need review · "+result.failed+" not confirmed";
   const details=result.rows.map(r=>"#"+r.row+" "+(r.name||"Unreadable name")+" — "+r.status+(r.reason?": "+r.reason:"")).join("\n");
   if(picture.isConnected)picture.value="";if(consent.isConnected)consent.checked=false;$("#team-picture-preview")?.replaceChildren();
   let synced=true;try{await refresh();if(state?.user.id===uid&&page!=="automation-chat"&&["contacts","leads","pipeline","tasks","my-work","solicitor-leads","solicitor-tasks","solicitor-overview"].includes(page))renderView()}catch{synced=false}
   if(state?.user.id!==uid)return;
   toast(heading,!synced||result.failed>0);
   if(status.isConnected){status.style.whiteSpace="pre-wrap";status.textContent=heading+"\n"+details+(!synced?"\nRecords may be saved; automatic refresh failed.":"")+(!out.acknowledgement?"\nChat confirmation unavailable.":"");}
   // Retain a readable result even if the private-chat confirmation fails.
   if(!out.acknowledgement&&dialog?.isConnected&&!dialog.open&&page==="automation-chat")dialog.showModal();
   void refreshTeamMessages();return;
  }
  if(out.status==="duplicate"){toast("Existing record found: "+out.name+". No duplicate created.");if(status.isConnected)status.textContent="Existing record found: "+out.name+". No duplicate created.";return}
  if(out.status==="updated"){toast("Existing lead updated: "+out.name+". AI annotation saved.");if(status.isConnected)status.textContent="Intake details and annotation saved.";if(picture.isConnected)picture.value="";if(consent.isConnected)consent.checked=false;$("#team-picture-preview")?.replaceChildren();if(dialog?.open)dialog.close();try{await refresh()}catch{};return}
  if(out.status!=="created")throw Error("Lead creation could not be confirmed.");
  toast("New lead created: "+out.name+". Follow-up assigned to Cliff.");
  if(status.isConnected)status.textContent="Lead and task saved."+(out.acknowledgement?" Confirmation sent.":" Chat confirmation unavailable.");
  if(picture.isConnected)picture.value="";if(consent.isConnected)consent.checked=false;$("#team-picture-preview")?.replaceChildren();if(dialog?.open)dialog.close();void refreshTeamMessages();try{await refresh()}catch{}
 }catch(err){if(state?.user.id===uid){const msg=err.message||"AI processing failed. Retry with a clearer screenshot.";if(status.isConnected)status.textContent=msg;toast(msg,true);if(dialog?.isConnected&&!dialog.open&&page==="automation-chat")dialog.showModal()}}
 finally{teamAIWorking=false;if(teamAIChatUid===uid)teamAIChatUid="";syncAITask();syncTeamChat();void refreshTeamMessages()}
}
function bindTeamPicture(){const picture=$("#team-lead-picture"),trigger=$("#team-picture-trigger");if(!picture||!trigger)return;trigger.onclick=()=>picture.click();picture.onchange=()=>{const preview=$("#team-picture-preview"),files=Array.from(picture.files||[]);preview.replaceChildren();if(files.length>20||files.some(f=>!["image/png","image/jpeg","image/webp"].includes(f.type))||files.reduce((n,f)=>n+f.size,0)>8*1024*1024){picture.value="";preview.textContent="Choose supported images under 8 MB total.";syncAITask();return}for(const file of files){const row=document.createElement("div"),img=document.createElement("img"),name=document.createElement("span");row.style.cssText="display:flex;align-items:center;gap:10px;padding:8px 0";img.style.cssText="width:44px;height:44px;object-fit:cover;border-radius:6px";img.alt="Screenshot thumbnail";name.textContent=file.name+" · Uploaded";row.append(img,name);preview.append(row);const reader=new FileReader();reader.onload=()=>img.src=String(reader.result);reader.readAsDataURL(file)}if(files.length){const clear=document.createElement("button");clear.type="button";clear.className="btn";clear.textContent="Remove all";clear.onclick=()=>{picture.value="";preview.replaceChildren();syncAITask()};preview.append(clear)}syncAITask()}}
function bindTeamTaskFields(){bindTeamPicture();syncAITask();const search=$("#team-contact-search"),empty=$("#team-no-contact");if(search)search.oninput=()=>{let shown=0;const q=search.value.toLowerCase().trim();for(const label of document.querySelectorAll("#team-task-fields .team-chat-contacts label")){label.hidden=!label.textContent.toLowerCase().includes(q);if(!label.hidden)shown++}if(empty)empty.hidden=shown>0||!q}}
function bindTeamChat(){
 if(teamChatIdentity!==state.user.id){resetTeamChat();teamChatIdentity=state.user.id}
 const input=$("#team-message-input"),send=$("#team-message-send"),retry=$("#team-chat-retry");
 if(input&&send){input.addEventListener("input",()=>{teamTypingAt=input.value.trim()?Date.now():0;syncTeamChat();scheduleTeamPulse()});input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();void submitTeamMessage()}});send.onclick=()=>void submitTeamMessage()}
 if(retry)retry.onclick=()=>void refreshTeamMessages(true);$("#team-chat-messages")?.addEventListener("click",e=>{const btn=e.target.closest?.("[data-team-reply]");if(btn)chooseTeamReply(btn.dataset.teamReply)});$("#team-chat-messages")?.addEventListener("scroll",()=>{if(!teamPulseBusy)scheduleTeamPulse()},{passive:true});
 syncTeamChat();void refreshTeamMessages(true);
 const consent=$("#team-ai-consent"),taskSubmit=$("#team-task-submit");if(consent)consent.onchange=syncAITask;if(taskSubmit)taskSubmit.onclick=()=>void submitAILead();
 const toggle=$("#team-auto"),dialog=$("#team-task-dialog"),options=$("#team-task-options"),fields=$("#team-task-fields");
 if(!toggle||!dialog||!options||!fields)return;
 const positionTask=()=>{const chat=dialog.closest(".team-chat"),compose=chat?.querySelector(".team-chat-compose"),head=chat?.querySelector(".team-chat-head");if(!compose||!head)return;const c=compose.getBoundingClientRect(),h=head.getBoundingClientRect(),b=toggle.getBoundingClientRect(),left=Math.max(8,b.left),bottom=Math.max(8,window.innerHeight-c.top+8);dialog.style.setProperty("--task-left",left+"px");dialog.style.setProperty("--task-bottom",bottom+"px");dialog.style.setProperty("--task-width",Math.max(0,Math.min(c.right-left-8,window.innerWidth-left-8))+"px");dialog.style.setProperty("--task-height",Math.max(0,c.top-Math.max(8,h.bottom)-16)+"px")};const taskObserver=new ResizeObserver(()=>{if(dialog.open)positionTask()});const observeTask=()=>{positionTask();taskObserver.observe(dialog.closest(".team-chat"));window.addEventListener("resize",positionTask)};let step=0;const body=dialog.querySelector(".team-task-body"),parts=Array.from(body.children),back=$("#team-task-back"),next=$("#team-task-next");const showStep=()=>{parts.forEach((el,i)=>{el.style.display=(step===0?i===0:step===1?i===1: i>=2)?(i===5&&teamTaskType!=="New lead"?"none":i===5?"flex":""):"none"});back.style.display=step?"":"none";next.style.display=step<2?"":"none";taskSubmit.style.display=step===2?"":"none";$("#team-step-label").textContent=["Step 1 of 3 · Task type","Step 2 of 3 · Task details","Step 3 of 3 · Send to Cliff"][step];};next.onclick=()=>{if(step===0&&teamTaskType!=="New lead"){toast("This task type is not connected yet.",true);return}if(step===1&&!$("#team-lead-picture")?.files?.length){toast("Choose at least one screenshot.",true);return}step++;showStep()};back.onclick=()=>{if(!teamAIWorking){step--;showStep()}};toggle.onclick=()=>{if(teamAIWorking)return;if(!dialog.open){step=0;showStep();observeTask();dialog.showModal()}};
 const dismiss=()=>{if(dialog.open)dialog.close()};
 $("#team-task-close").onclick=dismiss;$("#team-task-cancel").onclick=dismiss;
 dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dismiss()});
 dialog.addEventListener("close",()=>{taskObserver.disconnect();window.removeEventListener("resize",positionTask);if(toggle.isConnected)toggle.focus({preventScroll:true})});
 options.addEventListener("click",e=>{const btn=e.target.closest?.("[data-team-task]");if(!btn||!options.contains(btn)||teamAIWorking)return;const selected=btn.dataset.teamTask;if(!teamTaskTypes.some(([v])=>v===selected)||selected===teamTaskType)return;teamTaskType=selected;if(consent)consent.checked=false;const aiStatus=$("#team-ai-status");if(aiStatus)aiStatus.textContent="Upload an individual enquiry or a table of up to 30 leads. Unclear or invalid rows will be flagged for review.";for(const option of options.querySelectorAll("[data-team-task]"))option.setAttribute("aria-pressed",String(option.dataset.teamTask===selected));fields.innerHTML=teamTaskFields();bindTeamTaskFields()});
 bindTeamTaskFields();
}
function solicitorOverviewPage(){
 const leads=d("leads").filter(r=>state.user.role==="Owner"||delegatedByMe(r)),tasks=d("tasks").filter(r=>state.user.role==="Owner"||delegatedByMe(r)),open=tasks.filter(t=>!doneTask(t)),due=open.filter(t=>t.date&&t.date<=today()),completed=tasks.filter(doneTask),progress=tasks.length?Math.round(completed.length/tasks.length*100):0;
 return '<section style="background:linear-gradient(110deg,#fff 0%,#faf5e9 100%);border:1px solid #e6ddca;border-left:4px solid #b49555;color:#292820;border-radius:12px;padding:22px 26px;margin-bottom:22px"><div style="color:#8b713e;font-size:11px;letter-spacing:1.6px;text-transform:uppercase">Prevail Family Law · Owner workspace</div><h1 style="font-size:26px;margin:9px 0 6px;color:#292820">Welcome, '+esc(state.user.name.split(" ")[0])+'.</h1><p style="color:#655e51;margin:0 0 16px">Manage your enquiries and delegated work in one place.</p><div style="display:flex;flex-wrap:wrap;gap:10px">'+button("Add enquiry","portal-new","plus","primary",'data-mode="lead-only"')+button("Assign task","portal-new","tasks","",'data-mode="task"')+button("Refresh","refresh-work","clock")+'</div></section>'+
 '<div class="desk-stat-grid portal-overview-stats">'+metric("Submitted leads",leads.length,"Total enquiries","users")+taskProgressMetric(tasks)+metric("Completed tasks",completed.length,"Recorded outcomes","check",true)+'</div>'+
 '<section class="card" style="margin:18px 0;padding:20px;border-radius:14px"><div style="display:flex;justify-content:space-between;align-items:center"><strong>Delegated work progress</strong><strong>'+progress+'%</strong></div><div role="progressbar" aria-label="Task completion" aria-valuenow="'+progress+'" aria-valuemin="0" aria-valuemax="100" style="height:8px;background:#e9e5dd;border-radius:8px;margin:14px 0;overflow:hidden"><div style="height:100%;background:#ad8b49;width:'+progress+'%"></div></div><span class="muted">'+completed.length+' of '+tasks.length+' tasks completed</span></section>'+
 '<div class="portal-overview-grid">'+card("Recent leads","",workLeadRows(sortRecent(leads).slice(0,5)),link("View all","nav",'data-page="solicitor-leads"'))+card("Outstanding tasks","",handoffTaskRows(sortTasks(open).slice(0,5)),link("View all","nav",'data-page="solicitor-tasks"'))+'</div>';
}
function solicitorDeskPage(){
 const title=deskMode==="task"?"Assign task":deskMode==="lead-only"?"Add lead":"Add lead & follow-up";
 return pageHeader(title,"",button("Back to overview","nav","left","",'data-page="solicitor-overview"'))+
 '<section class="card desk-card portal-assignment-card"><div class="work-tabs desk-tabs"><button type="button" data-action="desk-mode" data-mode="lead-only" class="'+(deskMode==="lead-only"?"active":"")+'">'+ic("users")+' Lead only</button><button type="button" data-action="desk-mode" data-mode="lead" class="'+(deskMode==="lead"?"active":"")+'">Lead & task</button><button type="button" data-action="desk-mode" data-mode="task" class="'+(deskMode==="task"?"active":"")+'">'+ic("tasks")+' Task only</button></div><div class="card-body">'+deskForm()+'</div></section>';
}
function discardDesk(){const form=$("#desk-form");return !form||form.dataset.dirty!=="true"||confirm("Discard your unsaved changes?")}
async function loadDirectory(){
 if(!state||state.user.role!=="Owner"||directoryLoading||directoryReady)return;
 directoryLoading=true;const uid=state.user.id;
 try{const result=await api("team-directory");if(state?.user.id!==uid)return;state.users=result.users;directoryReady=true;syncThreadAssignmentControls();syncTimelineAuthorLabels();
  const select=$("#desk-assignee");if(select){let value=select.value;select.innerHTML=assigneeOptions(value);if(value)select.value=value}
  const hint=$("#desk-directory-hint");if(hint)hint.textContent=activeAssignees().length<=1?"No other active team members. Link their Firebase account in Team Management first.":"Select an active workspace member."
 }catch(e){if(state?.user.id===uid){const hint=$("#desk-directory-hint");if(hint)hint.textContent="Unable to load team members. Use Refresh to retry.";toast(e.message,true)}}
 finally{directoryLoading=false}
}
function bindDesk(){
 const form=$("#desk-form");if(!form)return;
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;
  const data=formObject(form),includeLead=deskMode!=="task",includeTask=deskMode!=="lead-only",payload={
   assignee:{uid:data.assignee_uid||"",email:data.assignee_email||""},
   task:{title:data.task_title,contact:data.task_contact||"",notes:data.task_notes||"",date:data.task_date,priority:data.task_priority,status:"To do"}
  };
  if(!includeTask)delete payload.task;
  if(includeLead)payload.lead={name:data.lead_name,phone:data.lead_phone||"",email:data.lead_email||"",source:data.lead_source,service:data.lead_service,notes:data.lead_notes||"",status:"New enquiry",priority:includeTask?data.task_priority:data.lead_priority,next_followup:includeTask?data.task_date:data.lead_due||""};
  const err=$("#desk-error"),btn=$("button[type=submit]",form);err.classList.remove("show");busy=true;btn.disabled=true;let original=btn.innerHTML;btn.innerHTML='<span class="saving-spinner"></span> Saving…';
  try{await api("handoff","POST",payload)}catch(error){err.textContent=error.message;err.classList.add("show");busy=false;btn.disabled=false;btn.innerHTML=original;return}
  form.dataset.dirty="false";form.reset();busy=false;btn.disabled=false;btn.innerHTML=original;
  toast(includeLead?(includeTask?"Lead and follow-up task assigned":"Lead assigned"):"Task assigned");
  try{await refresh();if(page==="solicitor-desk"&&$("#desk-form")?.dataset.dirty!=="true")navigate(includeLead?"solicitor-leads":"solicitor-tasks");}catch(error){toast("Assignment saved. Refresh to view the updated records.",true)}
 });
 loadDirectory()
}
async function refreshWork(manual=false){
 if(!state||state.managementOnly||workRefreshing||busy||overlay.innerHTML||(!manual&&workspaceCooldownUntil()>Date.now())||(!manual&&($("#desk-form")?.dataset.dirty==="true"||Date.now()-lastWorkRefresh<300000)))return;
 if(manual&&!discardDesk())return;workRefreshing=true;lastWorkRefresh=Date.now();
 const requestedPage=page,uid=state.user.id,form=$("#desk-form");
 if(manual&&form)form.dataset.dirty="false";
 try{const next=await api("state");if(state?.user.id!==uid)return;state=next;syncNotificationState();directoryReady=false;
  if(page===requestedPage&&!overlay.innerHTML&&!busy&&$("#desk-form")?.dataset.dirty!=="true")render();
  if(manual)toast("Workspace refreshed")
 }catch(e){if(manual)toast(e.message,true)}
 finally{workRefreshing=false}
}

function portalAllowed(){return ["Owner","Solicitor"].includes(state?.user?.role)}
function canNavigate(p){
 if(solicitorPortal)return portalAllowed()&&(solicitorRoutes.includes(p)||(state.user.role==="Owner"&&groups.some(([,keys])=>keys.includes(p))));
 return (Object.hasOwn(definitions,p)||Object.hasOwn(other,p))&&!(p!=="settings"&&p!=="automation-chat"&&solicitorRoutes.includes(p))&&!(p==="team"&&state?.user?.role!=="Owner")
}
function portalLeadsPage(){
 const leads=d("leads").filter(r=>state.user.role==="Owner"||delegatedByMe(r));
 return pageHeader("Submitted leads","Track the enquiries you have handed over to your team.",button("Refresh","refresh-work","clock")+button("Add lead","portal-new","plus","primary",'data-mode="lead-only"'))+
 '<section class="card portal-list-card"><div class="card-header"><h2>Your submitted leads</h2><span class="muted">'+leads.length+' records</span></div><div class="card-body">'+workLeadRows(leads)+'</div></section>'
}
function portalTasksPage(){
 const tasks=d("tasks").filter(r=>state.user.role==="Owner"||delegatedByMe(r)),open=tasks.filter(t=>!doneTask(t)),complete=tasks.filter(doneTask);
 return pageHeader("Delegated tasks","Review task progress and instructions you have sent to your team.",button("Refresh","refresh-work","clock")+button("Assign task","portal-new","plus","primary",'data-mode="task"'))+
 '<div class="desk-stat-grid">'+taskProgressMetric(tasks)+metric("Due or overdue",open.filter(t=>t.date&&t.date<=today()).length,"Sydney time","calendar")+metric("Completed",complete.length,"Recorded outcomes","check",true)+'</div><section class="card portal-list-card"><div class="card-header"><h2>Task history</h2></div><div class="card-body" id="desk-queue-list">'+deskQueueContent(true)+'</div></section>'
}
function renderPortalDenied(){
 closeOverlay();resetDialer();
 app.innerHTML='<div class="portal-denied"><div class="portal-denied-card">'+BRAND+'<h1>Owner portal access required</h1><p>This portal is available to active Solicitor and Owner accounts. Your current account does not have that role.</p><a class="btn primary" href="/">Open full CRM</a>'+button("Sign out","logout","logout")+'</div></div>'
}
function portalDisplayIdentity(){
 const user=state.user,name=String(user.name||"").trim(),email=String(user.email||"").toLowerCase(),cliff=email===teamChatEmails[0]||/^cliff(?:\s|[._-]?jandee(?:medrano)?$|$)/i.test(name),melissa=email===teamChatEmails[1];
 return {name:cliff?"Cliff Jandee":melissa?"Melissa Gok":name||"Team member",title:cliff?"Legal Assistant":melissa?"Principal Solicitor":user.role||"Workspace"};
}
let ownerSidebarCollapsed=false,ownerSidebarTimer=null;
try{ownerSidebarCollapsed=localStorage.getItem("prevail-owner-sidebar-v1")==="collapsed"}catch{}
function ownerSidebarToggleMarkup(){
 const label=ownerSidebarCollapsed?"Expand sidebar":"Collapse sidebar";
 return '<button type="button" class="icon-btn owner-sidebar-toggle" data-action="owner-sidebar-toggle" aria-controls="owner-sidebar" aria-expanded="'+String(!ownerSidebarCollapsed)+'" title="'+label+'" aria-label="'+label+'">'+ic(ownerSidebarCollapsed?"sidebarExpand":"sidebarCollapse")+'</button>';
}
function toggleOwnerSidebar(){
 const shell=$(".executive-portal"),trigger=shell?.querySelector(".owner-sidebar-toggle");if(!shell||!trigger)return;
 ownerSidebarCollapsed=!ownerSidebarCollapsed;shell.classList.add("owner-sidebar-animating");shell.classList.toggle("owner-sidebar-collapsed",ownerSidebarCollapsed);
 try{localStorage.setItem("prevail-owner-sidebar-v1",ownerSidebarCollapsed?"collapsed":"expanded")}catch{}
 const label=ownerSidebarCollapsed?"Expand sidebar":"Collapse sidebar";
 trigger.setAttribute("aria-expanded",String(!ownerSidebarCollapsed));trigger.setAttribute("aria-label",label);trigger.title=label;trigger.innerHTML=ic(ownerSidebarCollapsed?"sidebarExpand":"sidebarCollapse");
 window.dispatchEvent(new Event("resize"));clearTimeout(ownerSidebarTimer);ownerSidebarTimer=setTimeout(()=>{shell.classList.remove("owner-sidebar-animating");window.dispatchEvent(new Event("resize"))},300);
}
function portalSidebarMarkup(role,activePage){
 const labels={"automation-chat":role==="Owner"?"Team Chat":"Chat with Admin","solicitor-tasks":"Delegated tasks","solicitor-leads":"Submitted leads","settings":role==="Owner"?"Settings":"Account settings"},identity=portalDisplayIdentity();
 const sections=role==="Owner"?[["Workspace",["dashboard","my-work","contacts","conversations","automation-chat","appointments","call-history","solicitor-tasks"]],["Management",["reports","team","integrations","settings"]]]:[["Workspace",["solicitor-overview","solicitor-leads","automation-chat","solicitor-tasks"]],["Management",["settings"]]];
 const nav=sections.map(([label,keys])=>{
  const items=keys.filter(canNavigate);
  if(!items.length)return "";
  return '<section class="portal-nav-group" aria-label="'+esc(label)+'"><div class="portal-nav-label">'+esc(label)+'</div>'+items.map(k=>{
   const item=other[k]||definitions[k],name=labels[k]||item.title,icon=adminNavIcons[k]||({"solicitor-overview":"dashboard","solicitor-leads":"users","solicitor-tasks":"navChecklist"}[k])||item.icon;
   return '<button type="button" data-action="nav" data-page="'+k+'" title="'+esc(name)+'" aria-label="'+esc(name)+'" class="'+(activePage===k?"active":"")+'" '+(activePage===k?'aria-current="page"':"")+'>'+ic(icon)+'<span class="owner-nav-text">'+esc(name)+'</span></button>'
  }).join("")+'</section>'
 }).join("");
 return '<nav class="solicitor-nav nav" id="owner-sidebar" aria-label="Owner portal"><div class="portal-side-brand"><span class="portal-side-mark"><img src="'+esc(ASSET_ROOT+"assets/prevail-favicon.png?v=5.6.14")+'" alt=""></span><div><strong>PREVAIL CRM</strong><small>Prevail Family Law</small></div></div><div class="portal-side-menu">'+nav+'</div><div class="portal-side-footer">'+(role==="Owner"?'<a class="portal-crm-link" href="/" title="CRM workspace" aria-label="CRM workspace">'+ic("dashboard")+'<span>CRM workspace</span>'+ic("external")+'</a>':"")+'<div class="owner-sidebar-profile"><span class="avatar" aria-hidden="true">'+esc(initials(identity.name))+'</span><div class="owner-profile-text"><strong>'+esc(identity.name)+'</strong><small>'+esc(identity.title)+'</small></div><button class="icon-btn" data-action="logout" title="Sign out" aria-label="Sign out">'+ic("logout")+'</button></div></div></nav>'
}
function renderPortal(){
 if(!portalAllowed()){renderPortalDenied();return}
 const identity=portalDisplayIdentity();
 app.innerHTML='<div class="solicitor-shell executive-portal'+(ownerSidebarCollapsed?' owner-sidebar-collapsed':'')+'"><div class="owner-mobile-scrim" data-action="mobile-close" aria-hidden="true"></div>'+portalSidebarMarkup(state.user.role,page)+'<header class="solicitor-topbar"><div class="owner-topbar-left">'+ownerSidebarToggleMarkup()+mobileNavigationButton("owner-sidebar","owner-mobile-menu")+'<div class="portal-heading">Owner Portal<small>Practice management</small></div></div><div class="solicitor-account"><span class="avatar">'+esc(initials(identity.name))+'</span><div><strong>'+esc(identity.name)+'</strong><small>'+esc(identity.title)+'</small></div>'+button("Sign out","logout","logout","portal-logout")+'</div></header><main class="solicitor-main content"><div id="view"></div></main></div>';
 renderView();syncDialer();
}
function teamTabFromHash(hash=location.hash.slice(1)){return hash==="team/roles"?"roles":hash==="team/audit"?"audit":hash==="team/members"||hash==="team"?"team":""}
function workspacePage(p){if(teamTabFromHash(p))return "team";if(p==="tasks")return "my-work";return ["leads","pipeline"].includes(p)?"contacts":p==="calls"?"call-history":p}
function workspaceHash(p){if(p==="team")return settingsTab==="roles"?"team/roles":settingsTab==="audit"?"team/audit":"team";if(p==="my-work")return "tasks";return !solicitorPortal&&p==="contacts"?"leads":p}
function landingPage(){
 const h=workspacePage(location.hash.slice(1));
 if(solicitorPortal)return canNavigate(h)?h:state.user.role==="Owner"?"dashboard":"solicitor-overview";
 return canNavigate(h)?h:state.user.role==="Staff"?"my-work":"dashboard"
}
let dailyReportBusy=false,dailyReportKey="",dailyReportRetryAt=0;
function dailyReportTarget(now=Date.now()){
 const clock=directorySydneyClock(now),day=new Date(clock.day+"T12:00:00Z");
 if(clock.time<"17:30:00")day.setUTCDate(day.getUTCDate()-1);
 while([0,6].includes(day.getUTCDay()))day.setUTCDate(day.getUTCDate()-1);
 return day.toISOString().slice(0,10);
}
async function maybeSendDailyReport(){
 if(workspaceCooldownUntil()>Date.now()||!state?.user?.id||String(state.user.email||"").toLowerCase()!==teamChatEmails[0]||dailyReportBusy||busy||browserOutcomeSaving||phoneSnapshot().active||Date.now()<dailyReportRetryAt)return;
 const uid=state.user.id,day=dailyReportTarget(),key="prevail-daily-report-"+uid;
 if(dailyReportKey===uid+"|"+day)return;
 try{if(localStorage.getItem(key)===day){dailyReportKey=uid+"|"+day;return}}catch{}
 dailyReportBusy=true;
 try{
  const result=await api("daily-activity-report","POST",{});
  if(state?.user.id!==uid||!result?.day)return;
  dailyReportKey=uid+"|"+result.day;try{localStorage.setItem(key,result.day)}catch{}
  if(!result.alreadySent){toast("Daily activity report sent to Melissa.");if(page==="automation-chat")void refreshTeamMessages()}
 }catch{dailyReportRetryAt=Date.now()+300000}
 finally{dailyReportBusy=false}
}
function startWorkspace(){
 if(!solicitorPortal&&portalAllowed()&&(state.user.role==="Solicitor"||location.hash==="#solicitor-desk")){location.replace("/owner/");return}
 page=landingPage();if(page==="team")settingsTab=teamTabFromHash()||"team";if(location.hash&&workspaceHash(page)!==location.hash.slice(1))history.replaceState(null,"","#"+workspaceHash(page));if(solicitorPortal&&page==="settings")settingsTab="account";if(page==="integrations")settingsTab="integrations";render();if(page==="team")fetchOwnerData();void restorePhoneConnection();void maybeSendDailyReport()
}
function mobileNavigationButton(sidebar,cls){return '<button type="button" class="icon-btn '+cls+'" data-action="mobile-open" aria-controls="'+sidebar+'" aria-expanded="false" aria-label="Open navigation" title="Open navigation">'+ic("menu")+'</button>'}
function setMobileNavigation(open,restoreFocus=false){const shell=solicitorPortal?$(".executive-portal"):$(".shell");if(!shell)return;const trigger=shell.querySelector('[data-action="mobile-open"]'),nav=shell.querySelector(solicitorPortal?"#owner-sidebar":"#admin-sidebar");const wasOpen=shell.classList.contains("mobile-open");shell.classList.toggle("mobile-open",open);trigger?.setAttribute("aria-expanded",String(open));if(open)requestAnimationFrame(()=>(nav?.querySelector('[aria-current="page"]')||nav?.querySelector('[data-page]'))?.focus({preventScroll:true}));else if(wasOpen&&restoreFocus&&trigger?.offsetParent!==null)trigger?.focus({preventScroll:true})}
function navActive(){
 $$(".nav [data-page]").forEach(el=>{el.classList.toggle("active",el.dataset.page===page);if(el.dataset.page===page)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current")});
 const title=$("#mobile-page-title");if(title)title.textContent=(definitions[page]||other[page]||other.dashboard).title;
 const quick=$("#top-conversation-actions");if(quick)quick.hidden=page!=="conversations";
 positionFloatingDialer();
}
let adminSidebarCollapsed=false,sidebarLayoutTimer=null;
try{adminSidebarCollapsed=localStorage.getItem("prevail-admin-sidebar-v1")==="collapsed"}catch{}
function sidebarToggleMarkup(){
 const label=adminSidebarCollapsed?"Expand sidebar":"Collapse sidebar";
 return '<button type="button" class="icon-btn sidebar-toggle" data-action="sidebar-toggle" aria-controls="admin-sidebar" aria-expanded="'+String(!adminSidebarCollapsed)+'" title="'+label+'" aria-label="'+label+'">'+ic(adminSidebarCollapsed?"sidebarExpand":"sidebarCollapse")+'</button>';
}
function toggleAdminSidebar(){
 const shell=$(".shell"),trigger=shell?.querySelector(".sidebar-toggle");if(!shell||!trigger)return;
 adminSidebarCollapsed=!adminSidebarCollapsed;shell.classList.add("sidebar-animating");shell.classList.toggle("sidebar-collapsed",adminSidebarCollapsed);
 try{localStorage.setItem("prevail-admin-sidebar-v1",adminSidebarCollapsed?"collapsed":"expanded")}catch{}
 const label=adminSidebarCollapsed?"Expand sidebar":"Collapse sidebar";
 trigger.setAttribute("aria-expanded",String(!adminSidebarCollapsed));trigger.setAttribute("aria-label",label);trigger.title=label;trigger.innerHTML=ic(adminSidebarCollapsed?"sidebarExpand":"sidebarCollapse");
 window.dispatchEvent(new Event("resize"));clearTimeout(sidebarLayoutTimer);sidebarLayoutTimer=setTimeout(()=>{shell.classList.remove("sidebar-animating");window.dispatchEvent(new Event("resize"))},300);
}
function render(){
 if(!state)return;
 if(page==="conversations")rememberInboxScroll();
 if(solicitorPortal){renderPortal();return}
 const unreadSections=notificationUnreadSections();
 const isCliff=/^cliff(?:\s|[._-]?jandee(?:medrano)?$|$)/i.test(String(state.user.name||"").trim()),footerName=isCliff?"Cliff Jandee":state.user.name||"Team member",footerRole=isCliff?"Legal Assistant":state.user.role||"Workspace";
 const firmBrand='<div class="workspace-brand"><span class="workspace-brand-icon"><img src="'+esc(ASSET_ROOT+"assets/prevail-favicon.png?v=5.6.14")+'" alt=""></span><div><strong>PREVAIL CRM</strong><small>Prevail Family Law</small></div></div>';
 const nav=groups.map(([head,keys])=>(head?'<div class="nav-heading">'+head+'</div>':"")+keys.filter(canNavigate).map(k=>{const n=definitions[k]||other[k];return '<button data-action="nav" data-page="'+k+'" title="'+esc(n.title)+'" aria-label="'+esc(n.title)+'" class="'+(page===k?"active":"")+'" '+(page===k?'aria-current="page"':"")+'>'+ic(adminNavIcons[k]||n.icon)+'<span>'+esc(n.title)+'</span>'+notificationNavDot(k,unreadSections)+'</button>'}).join("")).join("");
 app.innerHTML='<div class="shell'+(adminSidebarCollapsed?' sidebar-collapsed':'')+'"><div class="mobile-scrim" data-action="mobile-close"></div><aside class="sidebar" id="admin-sidebar">'+firmBrand+'<nav class="nav" aria-label="Main navigation">'+nav+'</nav><div class="sidebar-footer"><span class="avatar" aria-hidden="true">'+esc(initials(footerName))+'</span><div class="user-info"><strong>'+esc(footerName)+'</strong><small>'+esc(footerRole)+'</small></div><button class="icon-btn" data-action="logout" title="Sign out" aria-label="Sign out">'+ic("logout")+'</button></div></aside><main class="main"><header class="topbar"><div class="topbar-left">'+sidebarToggleMarkup()+mobileNavigationButton("admin-sidebar","mobile-menu")+'<span id="mobile-page-title" class="mobile-page-title">'+esc((definitions[page]||other[page]||other.dashboard).title)+'</span><button class="search-btn" data-action="search" title="Global search">'+ic("search")+'<span>Search contacts, leads, calls, messages, or notes…</span><kbd>Ctrl K</kbd></button></div><div class="top-actions">'+topConversationActions()+'<button class="icon-btn top-call" data-action="global-dialer-toggle" title="Open floating dialer" aria-label="Open floating dialer" aria-controls="dial-panel" aria-expanded="false"><span class="top-call-readout" aria-hidden="true"><span class="top-call-state"></span><span class="top-call-clock" data-phone-call-clock></span></span>'+ic("phone")+'</button>'+notificationBellMarkup()+'<button class="icon-btn top-help" data-action="help" title="Help" aria-label="Help">'+ic("help")+'</button><button class="top-profile" data-action="account" title="My account"><span class="avatar">'+esc(initials(state.user.name))+'</span><span class="top-profile-name"><strong>'+esc(footerName)+'</strong><small>'+esc(footerRole)+'</small></span>'+ic("down")+'</button></div></header><div class="content">'+(state.demo?'<div class="notice">'+ic("info")+'Demo workspace · fictional records. Do not enter confidential client information here.</div>':"")+'<div id="view"></div></div></main></div>';
 renderView();syncDialer();updateNotificationUI();
}
// Animate intentional navigation, not every background repaint or keystroke.
function workspaceMotionAllowed(){return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches}
function workspaceEnter(el,offset=4){
 if(!el?.animate||!workspaceMotionAllowed())return;
 el.animate([{opacity:.72,transform:"translateY("+offset+"px)"},{opacity:1,transform:"none"}],{duration:180,easing:"cubic-bezier(.2,.7,.25,1)"});
}
function inboxRowSignature(root){return root?Array.from(root.querySelectorAll("[data-action='select-thread']")).map(el=>el.dataset.name).join("\u0001"):""}
function workspaceTransition(view,previous){
 const inbox=view.querySelector(".unified-conversations");
 if(!inbox){if(previous.page!==view.className)workspaceEnter(view,3);return}
 const group=inbox.dataset.inboxStage,selection=inbox.dataset.selectedThread,channel=inbox.dataset.threadChannel;
 if(previous.page!==view.className||previous.group!==group||previous.channel!==channel||previous.rows!==inboxRowSignature(inbox))workspaceEnter(inbox.querySelector("#thread-list-items"),4);
 if(previous.page!==view.className||previous.selection!==selection||previous.group!==group||previous.channel!==channel){workspaceEnter(inbox.querySelector(".thread-panel"),5);workspaceEnter(inbox.querySelector(".thread-aside"),3)}
}
function renderView(){
 if(page==="conversations")rememberInboxScroll();
 finishDirectoryColumnResize(null,true);closeContactWorkflowMenu();closeThreadAssignmentMenu();closeAnnotationCommands();cleanupConversationResizers();
 const view=$("#view");if(!view)return;
 const workScroll=page==="my-work"&&view.classList.contains("view-my-work")?new Map(Array.from(view.querySelectorAll(".my-work-scroll"),el=>[el.dataset.scrollKey,el.scrollTop])):null;
 const prevInbox=view.querySelector(".unified-conversations"),previous={page:view.className,group:prevInbox?.dataset.inboxStage,selection:prevInbox?.dataset.selectedThread,channel:prevInbox?.dataset.threadChannel,rows:inboxRowSignature(prevInbox)};
 if(solicitorPortal&&!portalAllowed()){renderPortalDenied();return}
 if(page==="team"&&!(state.user.role==="Owner"))page="settings";
 if(page==="pipeline")leadView="board";else if(page==="leads")leadView="table";
 view.innerHTML=state.recordReadRestricted&&!["settings","team","integrations","automation-chat"].includes(page)?pageHeader("CRM access restricted","Your Owner has disabled client record access for your role.",button("Refresh access","refresh-work","refresh"))+card("Client records unavailable","Contact your Owner if you need access.",empty("Access restricted","No client records are loaded.")):page==="automation-chat"?automationChatPage():page==="dashboard"?dashboard():page==="solicitor-overview"?solicitorOverviewPage():page==="solicitor-desk"?solicitorDeskPage():page==="solicitor-leads"?portalLeadsPage():page==="solicitor-tasks"?portalTasksPage():page==="my-work"?myWorkPage():page==="leads"||page==="pipeline"?leadPage(page==="pipeline"):page==="appointments"?appointmentsPage():page==="marketing"?marketing():page==="reports"?reports():["settings","team","integrations"].includes(page)?settingsPage():page==="conversations"?conversationsPage():page==="calls"?phonePage():page==="call-history"?callHistoryPage():genericPage(page);
 view.className="view-"+page;
 if(workScroll)for(const el of view.querySelectorAll(".my-work-scroll"))el.scrollTop=workScroll.get(el.dataset.scrollKey)||0;
 if(["settings","team","integrations"].includes(page))bindSettings();
 if(page==="conversations"){bindConversations();restoreInboxScroll();if(focusedConversationTask){const el=$$("[data-conversation-task-id]").find(x=>x.dataset.conversationTaskId===focusedConversationTask);el?.scrollIntoView({block:"nearest"})}}
 if(page==="solicitor-desk")bindDesk();
 if(page==="automation-chat")bindTeamChat();
 workspaceTransition(view,previous);
}
function renderResults(kind){
 if(kind==="contacts"){finishDirectoryColumnResize(null,true);closeContactWorkflowMenu()}
 const el=$("#results");if(!el)return;
 el.innerHTML=kind==="leads"?(page==="pipeline"?pipeline():'<div class="card table-card">'+table(kind)+'</div>'):table(kind);
}
function navigate(p,linked=null,fromHistory=false){
 closeNotifications();p=workspacePage(p);
 if(!canNavigate(p)||busy&&page==="solicitor-desk"||page==="solicitor-desk"&&p!==page&&!discardDesk()||!discardDirectoryDock())return;
 if(state.managementOnly&&!managementPages.has(p)){if(managementLoading)return;managementLoading=true;const previous=state;toast("Loading client workspace…");void api("state").then(next=>{if(state!==previous)return;state=next;lastWorkRefresh=Date.now();syncNotificationState();navigate(p,linked,fromHistory)}).catch(e=>{if(state===previous){toast(e.message,true);if(fromHistory)history.replaceState(null,"","#"+workspaceHash(page))}}).finally(()=>managementLoading=false);return}
 
 if(page==="conversations"&&(p!=="conversations"||linked&&(linked.name!==selectedThread||intakeActiveFor(selectedThread)))&&!discardIntakeWorkspace())return;
 page=p;closeOverlay();
 if(p==="team"&&!["team","roles","audit"].includes(settingsTab))settingsTab="team";else if(p==="integrations")settingsTab="integrations";else if(p==="settings"&&!["firm","account","audit"].includes(settingsTab))settingsTab="firm";
 if(p==="conversations"){threadMobileOpen=!!linked;if(linked){selectedThread=linked.name;focusedConversationTask=linked.taskId||"";threadQuery="";threadChannel="All";threadComposeMode="Note";inboxStatus=inboxStageGroup(threadStageRecord({name:linked.name}));inboxScrollPosition=0;profileSectionsOpen.clear();for(const section of defaultProfileSections)profileSectionsOpen.add(section);if(linked.taskId)profileSectionsOpen.add("work");markConversationNotificationsRead(selectedThread);markTaskNotificationsRead(selectedThread)}}else focusedConversationTask="";
 if($("#view")){navActive();setMobileNavigation(false);renderView()}else render();
 window.scrollTo(0,0);if(location.hash.slice(1)!==workspaceHash(p)){if(fromHistory)history.replaceState(null,"","#"+workspaceHash(p));else history.pushState(null,"","#"+workspaceHash(p))}if(p==="contacts")void pollNotifications(true);
 if(p==="team")fetchOwnerData()
}
function restoreNavigationRoute(){if(!state)return;const target=landingPage(),tab=target==="team"?teamTabFromHash():null;if(tab&&tab!==settingsTab){settingsTab=tab;navigate(target,null,true);return}if(target===page)return;navigate(target,null,true);if(page!==target&&!managementLoading)history.replaceState(null,"","#"+workspaceHash(page))}
window.addEventListener("popstate",restoreNavigationRoute);
window.addEventListener("hashchange",restoreNavigationRoute);
function bindSettings(){
 const form=$("#settings-form");if(form)form.addEventListener("submit",async e=>{e.preventDefault();try{await api("settings","PUT",formObject(form));await refresh();render();toast("Settings saved")}catch(e){toast(e.message,true)}});
 const pw=$("#password-form");if(pw)pw.addEventListener("submit",async e=>{e.preventDefault();try{await api("password","POST",formObject(pw));pw.reset();toast("Password changed")}catch(e){toast(e.message,true)}});
}
let loginBusy=false,loginCooldownTimer=null;
function loginAlert(error){
 const el=$("#login-error");if(!el)return;
 el.textContent=typeof error==="string"?error:error?.message||"";el.classList[el.textContent?"add":"remove"]("show");
 clearTimeout(loginCooldownTimer);
 const retry=$("#retry-workspace button"),authenticated=!!$("#login-form")?.hidden,controls=[$("#login-form button[type=submit]"),retry].filter(Boolean);
 const until=Math.max(Number(error?.retryAt)||0,authenticated&&error?workspaceCooldownUntil():0);
 if(until<=Date.now()){if(!loginBusy)for(const b of controls)b.disabled=false;return}
 const tick=()=>{
  if(!el.isConnected)return;
  const remaining=Math.ceil((Math.max(until,authenticated?workspaceCooldownUntil():0)-Date.now())/1000);
  if(remaining>0){for(const b of controls)b.disabled=true;const wait=remaining>=60?Math.ceil(remaining/60)+" min":remaining+" sec";el.textContent=authenticated?(error?.rateKind==="daily"?"Firebase daily read quota is exhausted. Next check in ":error?.rateKind==="quota"?"Firebase quota is still unavailable. Next check in ":error?.rateAttempts>1?"Firebase is still rate-limited. Next check in ":"Database requests are temporarily limited. Next check in ")+wait+". Your saved sign-in session has not been cleared.":"Too many requests. Try again in "+wait+".";if(authenticated&&retry)retry.textContent="Next connection check in "+wait;loginCooldownTimer=setTimeout(tick,1000);return}
  if(loginBusy||authenticated&&document.hidden){loginCooldownTimer=setTimeout(tick,1000);return}
  for(const b of controls)b.disabled=false;
  if(authenticated&&retry){retry.textContent="Reload authenticated workspace";retry.click()}else el.textContent="You can try signing in again.";
 };tick()
}
function renderLogin(demoFlag=false,setup="",hasSession=false,error=null){
 ownerDataError="";noteImageDrafts.clear();noteImageWorking.clear();
 clearTimeout(loginCooldownTimer);
 resetTeamChat();
 resetNotifications();
 inboxScrollPosition=0;legacyTimelineRequestedFor="";
 closeContactWorkflowMenu();closeThreadAssignmentMenu();closeAnnotationCommands();closeOverlay();resetDialer();app.innerHTML='<div class="login '+(solicitorPortal?"solicitor-login":"")+'"><div class="login-hero">'+BRAND+'<div><h1>'+(solicitorPortal?'Owner<br><em>portal.</em>':'Client care,<br><em>with clarity.</em>')+'</h1><p>'+(solicitorPortal?'Submit enquiries, delegate follow-ups and monitor progress in your dedicated owner workspace.':'One workspace to manage enquiries, consultations, client relationships and your firm’s daily work.')+'</p></div><footer>Prevail Family Law · '+(solicitorPortal?"Owner portal":"Client management workspace")+'</footer></div><div class="login-main"><div class="login-card"><div class="eyebrow">'+(solicitorPortal?"Owner portal":"Client management workspace")+'</div><h2>'+(hasSession?"Reconnecting workspace.":"Welcome back.")+'</h2><p>'+(hasSession?"Your saved sign-in session will be checked again when the database is available.":solicitorPortal?"Sign in with your authorised account.":"Sign in to your Prevail Family Law workspace.")+'</p><div class="alert" id="login-error" role="alert"></div>'+'<form id="login-form" '+(hasSession?'hidden style="display:none"':'')+'><div class="field"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="username" required placeholder="name@yourfirm.com.au"></div><div class="field"><label for="login-password">Password</label><div class="password-wrap"><input id="login-password" name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"><button type="button" data-action="show-password" title="Show or hide password">'+ic("eye")+'</button></div></div><button class="btn primary" type="submit">Sign in '+ic("chevron")+'</button></form><div id="retry-workspace" style="margin-top:10px;'+(hasSession?"":"display:none")+'"><button class="btn" data-action="retry-workspace">Reload authenticated workspace</button><button class="link-btn" type="button" data-action="switch-login-account">Use a different account</button></div>'+(demoFlag?'<div class="demo-info"><strong>Demo credentials</strong><br>owner@prevail.demo<br>PrevailDemo!2026<br><button class="link-btn" data-action="fill-demo">Fill demo login</button></div>':"")+'</div></div></div>';
 const form=$("#login-form"),b=$("button[type=submit]",form);
 if(setup||error)loginAlert(error||setup);
 form.addEventListener("submit",async e=>{e.preventDefault();if(loginBusy||b.disabled||hasSession)return;loginBusy=true;loginAlert("");b.disabled=true;b.textContent="Verifying Firebase account…";let authenticated=false;
  try{await api("login","POST",formObject(form));authenticated=true;$("#login-password").value="";b.textContent="Authenticated · Loading workspace…";await loadWorkspace();startWorkspace()}
  catch(err){loginBusy=false;if(authenticated){const cfg=await api("public-config");renderLogin(demoFlag,"",cfg.hasSession,err)}else{b.innerHTML='Sign in '+ic("chevron");loginAlert(err)}}
  finally{loginBusy=false}
 });

}
// Per-account read state lives only in this browser; recent lead data stays in memory.
const notificationContacts=new Map(),notificationLeads=new Map(),notificationConversations=new Map();
let notificationUid="",notificationRead=new Set(),notificationOpen=false,notificationFilter="all",notificationFetching=false,notificationLastPoll=0,notificationError=false,notificationEpoch=0;
const notificationStorageKey=uid=>"prevail-notification-read-v1:"+uid;
function closeNotifications(focus=false){notificationOpen=false;$("#notification-panel")?.remove();const bell=$('[data-action="notifications"]');if(bell){bell.setAttribute("aria-expanded","false");if(focus)bell.focus({preventScroll:true})}}
function resetNotifications(){closeNotifications();notificationContacts.clear();notificationLeads.clear();notificationConversations.clear();notificationRead=new Set();notificationUid="";notificationFilter="all";notificationLastPoll=0;notificationError=false;notificationFetching=false;notificationEpoch++}
function syncNotificationState(){
 if(!state?.user?.id){resetNotifications();return}
 const uid=state.user.id;if(notificationUid!==uid){resetNotifications();notificationUid=uid;try{const saved=JSON.parse(localStorage.getItem(notificationStorageKey(uid))||"[]");if(Array.isArray(saved))notificationRead=new Set(saved.filter(x=>typeof x==="string").slice(-500))}catch{}}
 notificationContacts.clear();notificationLeads.clear();notificationConversations.clear();
 for(const r of d("contacts"))notificationContacts.set(String(r.id),r);
 for(const r of d("leads"))notificationLeads.set(String(r.id),r);
 for(const r of d("conversations"))if(isIncomingNotification(r))notificationConversations.set(String(r.id),r);
 updateNotificationUI();
}
function isIncomingNotification(r){return r.direction==="Inbound"&&!noteRecord(r)}
function notificationItems(now=Date.now()){
 if(!state||notificationUid!==state.user.id)return [];
 const contacts=[...notificationContacts.values()],leads=[...notificationLeads.values()],paired=new Set(),items=[],cutoff=now-7*86400000,byName=rows=>{const groups=new Map();for(const r of rows){const name=String(r.name||"").trim().toLowerCase();if(!groups.has(name))groups.set(name,[]);groups.get(name).push(r)}return groups},contactGroups=byName(contacts),leadGroups=byName(leads);
 function addPerson(r,kind,linked){
  const created=[r.created,linked?.created].filter(Boolean).sort().at(-1)||"",ms=Date.parse(created);if(!Number.isFinite(ms)||ms<cutoff)return;
  const lead=kind==="leads"||!!linked||r.type==="Prospective client"||r.stage==="New Lead";
  items.push({key:kind+":"+r.id+":"+created,kind,id:r.id,linkedLeadId:linked?.id,name:r.name||"Unnamed contact",title:lead?"New lead":"New contact",description:r.name||"Unnamed contact",time:created,ms,icon:"userAdd",group:"lead"});
 }
 for(const r of contacts){const name=String(r.name||"").trim().toLowerCase(),matching=(leadGroups.get(name)||[]).filter(l=>stagePersonMatch(r,l)&&(contactGroups.get(name)||[]).filter(c=>stagePersonMatch(c,l)).length===1);const linked=matching.length===1?matching[0]:null;if(linked)paired.add(linked.id);addPerson(r,"contacts",linked)}
 for(const r of leads)if(!paired.has(r.id))addPerson(r,"leads",null);
 for(const r of notificationConversations.values()){const ms=Date.parse(r.created||"");if(!Number.isFinite(ms)||ms<cutoff)continue;items.push({key:"conversations:"+r.id+":"+r.created,kind:"conversations",id:r.id,name:r.contact,title:"Incoming "+(r.channel==="Email"?"email":r.channel==="SMS"?"SMS":r.channel==="WhatsApp"?"WhatsApp message":"message"),description:r.contact||"Incoming communication",time:r.created,ms,icon:"message",group:"conversation"})}
 for(const t of d("tasks"))if(!doneTask(t)&&(assignedToMe(t)||state.user.role==="Owner")&&(!notificationRead.has(taskNoticeKey(t))||Date.parse(t.created||"")>=cutoff))items.push({key:taskNoticeKey(t),kind:"tasks",id:t.id,name:t.contact,title:"New task",description:[t.contact,t.title].filter(Boolean).join(" · "),time:t.created||today(),ms:Date.parse(t.created)||0,icon:"tasks",group:"task"});
 for(const r of followupEntries("all"))if(r.date&&r.date<=today())items.push({key:r.kind+":"+r.id+":"+r.date,kind:r.kind,id:r.id,title:r.kind==="calls"?"Callback due":r.kind==="leads"?"Lead follow-up due":"Task due",description:r.kind==="tasks"?r.label:r.name,time:r.date,ms:Date.parse(r.date)||0,icon:r.kind==="calls"?"phone":"calendar",group:"reminder"});
 return items.sort((x,y)=>y.ms-x.ms||x.key.localeCompare(y.key));
}
function leadNotificationFor(kind,id,items=notificationItems()){
 return items.find(x=>x.group==="lead"&&x.title==="New lead"&&((x.kind===kind&&String(x.id)===String(id))||(kind==="leads"&&x.linkedLeadId!=null&&String(x.linkedLeadId)===String(id))));
}
function leadUnreadDot(kind,id){
 const item=leadNotificationFor(kind,id);if(!item)return "";
 return '<span data-lead-notification="'+esc(item.key)+'" role="img" title="Unread new lead" aria-label="Unread new lead" style="width:8px;height:8px;flex:none;border-radius:50%;background:#dc2626;margin-left:6px;vertical-align:middle;display:'+(notificationRead.has(item.key)?'none':'inline-block')+'"></span>';
}
function markLeadNotificationsRead(kind,id){
 const item=leadNotificationFor(kind,id);if(item&&!notificationRead.has(item.key))markNotificationRead(item.key);
}
function notificationUnreadSections(items=notificationItems()){const sections=new Set();for(const item of items){if(notificationRead.has(item.key))continue;if(item.group==="lead")sections.add("contacts");else if(item.group==="conversation")sections.add("conversations");else if(item.group==="task"){sections.add("tasks");sections.add("conversations");sections.add("my-work")}else if(item.group==="reminder")sections.add(item.kind==="tasks"?"tasks":"my-work")}return sections}
function notificationNavDot(k,sections){if(!["contacts","leads","conversations","tasks","my-work"].includes(k))return "";const section=k==="leads"?"contacts":k;return '<span class="nav-unread-dot" data-notification-nav="'+section+'" role="img" aria-label="Unread notifications" title="Unread notifications" '+(sections.has(section)?"":"hidden")+'></span>'}
function notificationBellMarkup(){const unread=notificationItems().filter(x=>!notificationRead.has(x.key)).length;return '<button type="button" class="icon-btn notification-bell '+(notificationOpen?"is-open":"")+'" data-action="notifications" aria-label="Notifications'+(unread?", "+unread+" unread":"")+'" title="Notifications" aria-expanded="'+notificationOpen+'" aria-controls="notification-panel">'+ic("bell")+'<span class="notification-count" '+(!unread?"hidden":"")+'>'+esc(unread>99?"99+":unread)+'</span></button>'}
function notificationTime(item){if(item.group==="reminder")return item.time===today()?"Due today":"Due "+fmtDate(item.time);const clock=directorySydneyClock(item.ms);return directoryRelativeActivity(clock.day,clock.time)}
function positionNotifications(){const panel=$("#notification-panel"),bell=$('[data-action="notifications"]');if(!panel||!bell)return;const rect=bell.getBoundingClientRect(),width=Math.min(416,window.innerWidth-16),left=Math.max(8,Math.min(window.innerWidth-width-8,rect.right-width));panel.style.setProperty("--notify-left",left+"px");panel.style.setProperty("--notify-top",Math.max(8,rect.bottom+10)+"px")}
function updateNotificationUI(){
 if(!state||solicitorPortal)return;
 const items=notificationItems(),unread=items.filter(x=>!notificationRead.has(x.key)).length,bell=$('[data-action="notifications"]');
 const sections=notificationUnreadSections(items);$$("[data-notification-nav]").forEach(el=>el.hidden=!sections.has(el.dataset.notificationNav));$$("[data-lead-notification]").forEach(el=>{el.style.display=notificationRead.has(el.dataset.leadNotification)?"none":"inline-block"});
 if(bell){const count=$(".notification-count",bell);if(count){count.hidden=!unread;count.textContent=unread>99?"99+":String(unread)}bell.classList.toggle("is-open",notificationOpen);bell.setAttribute("aria-expanded",String(notificationOpen));bell.setAttribute("aria-label","Notifications"+(unread?", "+unread+" unread":""))}
 if(!notificationOpen||!bell)return;
 let panel=$("#notification-panel");if(!panel){panel=document.createElement("section");panel.id="notification-panel";panel.className="notification-panel";panel.setAttribute("aria-label","Notifications");document.body.appendChild(panel)}
 const shown=notificationFilter==="unread"?items.filter(x=>!notificationRead.has(x.key)):items,signature=JSON.stringify([notificationFilter,unread,notificationError,shown.map(x=>[x.key,x.title,x.description,notificationRead.has(x.key),notificationTime(x)])]);
 if(panel.dataset.signature!==signature){const scroll=$(".notification-list",panel)?.scrollTop||0;panel.dataset.signature=signature;panel.innerHTML='<header class="notification-heading"><div><h2>Notifications</h2><small>'+unread+' unread</small></div><button type="button" class="notification-mark-all" data-action="notification-read-all" '+(!unread?"disabled":"")+'>Mark all as read</button><button type="button" class="icon-btn notification-close" data-action="notification-close" title="Close notifications" aria-label="Close notifications">'+ic("close")+'</button></header><div class="notification-tabs"><button type="button" data-action="notification-filter" data-value="all" aria-pressed="'+(notificationFilter==="all")+'">All</button><button type="button" data-action="notification-filter" data-value="unread" aria-pressed="'+(notificationFilter==="unread")+'">Unread'+(unread?' <span>'+unread+'</span>':"")+'</button></div>'+(notificationError?'<div class="notification-error">Could not check new notifications. <button data-action="notification-retry" type="button">Retry</button></div>':"")+'<div class="notification-list">'+(shown.length?shown.map(x=>'<button type="button" class="notification-row '+(!notificationRead.has(x.key)?"is-unread":"")+'" data-action="notification-item" data-key="'+esc(x.key)+'" aria-label="'+esc(x.title+": "+x.description+(!notificationRead.has(x.key)?", unread":""))+'"><span class="notification-event-icon '+x.group+'">'+ic(x.icon)+'</span><span class="notification-copy"><strong>'+esc(x.title)+'</strong><span>'+esc(x.description)+'</span><small>'+esc(notificationTime(x))+'</small></span>'+(!notificationRead.has(x.key)?'<i class="notification-unread-dot" aria-hidden="true"></i>':"")+ic("chevron")+'</button>').join(""):'<div class="notification-empty">'+ic("bell")+'<strong>'+(notificationFilter==="unread"?"You’re all caught up":"No notifications yet")+'</strong><span>'+(notificationFilter==="unread"?"No unread notifications.":"New leads, incoming messages and reminders will appear here.")+'</span></div>')+'</div><footer class="notification-footer"><span>Recent activity · last 7 days</span><button type="button" data-action="notification-retry" title="Check for new notifications">'+ic("refresh")+'</button></footer>';const list=$(".notification-list",panel);if(list)list.scrollTop=scroll}
 positionNotifications();
}
function saveNotificationReads(){try{localStorage.setItem(notificationStorageKey(notificationUid),JSON.stringify([...notificationRead].slice(-500)))}catch{}}
function markNotificationRead(key){notificationRead.add(key);saveNotificationReads();updateNotificationUI()}
function markConversationNotificationsRead(name){let changed=false;for(const item of notificationItems())if(item.group==="conversation"&&item.name===name&&!notificationRead.has(item.key)){notificationRead.add(item.key);changed=true}if(changed){saveNotificationReads();updateNotificationUI()}}
function markAllNotificationsRead(){for(const item of notificationItems())notificationRead.add(item.key);saveNotificationReads();updateNotificationUI()}
async function pollNotifications(force=false){
 if(workspaceCooldownUntil()>Date.now()||teamChatLoading||state?.managementOnly||state?.recordReadRestricted||!state?.user?.id||(solicitorPortal&&!["conversations","tasks","my-work","appointments","solicitor-tasks","solicitor-leads","solicitor-overview"].includes(page))||notificationFetching||document.visibilityState==="hidden"||(!force&&Date.now()-notificationLastPoll<45000))return;
 const uid=state.user.id,epoch=notificationEpoch,initialState=state;notificationFetching=true;notificationLastPoll=Date.now();
 try{
  const result=await api("notification-feed");if(state?.user?.id!==uid||epoch!==notificationEpoch)return;
  notificationError=false;
  const changes=Array.isArray(result.changes)?result.changes:[];
  if(state!==initialState||busy||overlay.innerHTML||directoryColumnDrag||teamAIWorking||$("#desk-form")?.dataset.dirty==="true"||inlineProfileDrafts.size)return;
  const changed=changes.filter(r=>{if(!r?.id||!r.updated||!Array.isArray(state[r.kind]))return false;const prior=record(r.kind,r.id);return !prior||r.updated!==prior.updated&&Date.parse(r.updated)>=Date.parse(prior.updated||"1970-01-01")});
  if(!changed.length)return;
  // If an entire update window is new, re-read once to catch larger bulk imports.
  if(result.windowFull&&changes.length===changed.length){
   const next=await api("state");if(state!==initialState||state?.user?.id!==uid||epoch!==notificationEpoch||busy||overlay.innerHTML)return;state=next;lastWorkRefresh=Date.now();
  }else{
   for(const r of changed){const list=state[r.kind],i=list.findIndex(x=>x.id===r.id);if(i<0)list.push(r);else list[i]=r}for(const kind of new Set(changed.map(r=>r.kind)))state[kind].sort((x,y)=>String(y.created||"").localeCompare(String(x.created||"")))
  }
  syncNotificationState();
  if(["contacts","leads","pipeline","tasks","my-work","solicitor-tasks","solicitor-leads","solicitor-overview","dashboard","appointments"].includes(page))renderView();
  if(page==="conversations"){refreshThreadInbox();if(changed.some(r=>r.kind==="tasks"))refreshConversationTasks();if(changed.some(r=>r.name===selectedThread||r.contact===selectedThread)&&!document.activeElement?.closest(".thread-aside")&&!inlineProfileDrafts.size){const sc=$("#thread-scroll"),top=sc?.scrollTop,near=!sc||sc.scrollHeight-sc.clientHeight-top<100;paintSavedConversation(selectedThread);if(!near&&sc)sc.scrollTop=top;refreshInlineProfile()}}
 }
 catch(e){if(epoch===notificationEpoch){notificationError=true;if(e.code==="PERMISSION_DENIED"&&state?.user?.id===uid&&state.user.role!=="Owner"){try{const next=await api("state");if(state?.user?.id===uid&&next.recordReadRestricted){state=next;closeOverlay();syncNotificationState();render()}}catch{}}}}
 finally{if(epoch===notificationEpoch){notificationFetching=false;updateNotificationUI()}}
}
function notifications(){if(notificationOpen){closeNotifications(true);return}notificationOpen=true;notificationFilter="all";updateNotificationUI();void pollNotifications(true)}
async function openNotificationItem(key){
 if(busy||!state)return;const item=notificationItems().find(x=>x.key===key);if(!item)return;
 try{if(!record(item.kind,item.id))await refresh();const r=record(item.kind,item.id);if(!r){toast("This record is no longer available.",true);return}if(item.kind==="tasks"&&r.contact&&canNavigate("conversations")){openTaskConversation(r.id);return}if(item.group==="conversation"){if(page==="conversations"&&selectedThread!==r.contact&&!discardIntakeWorkspace())return;if(page!=="conversations"){navigate("conversations");if(page!=="conversations")return}selectedThread=r.contact;threadMobileOpen=true;threadComposeMode="Note";threadQuery="";threadChannel="All";inboxStatus=inboxStageGroup(threadStageRecord({name:r.contact}));markConversationNotificationsRead(r.contact);closeNotifications();renderView();return}if(item.group==="lead"){if(page!=="contacts"){navigate("leads");if(page!=="contacts")return}markNotificationRead(key);closeNotifications();detail(item.kind,item.id)}else{markNotificationRead(key);closeNotifications();detail(item.kind,item.id)}}catch(err){toast(err.message||"Unable to open notification.",true)}
}
function globalSearch(){if(state?.managementOnly){toast("Open Overview to load the client workspace before searching.");return}openOverlay("Search workspace","Find contacts, leads, calls, appointments and more.",'<label class="filterbox">'+ic("search")+'<input id="global-search" style="width:100%" placeholder="Search names, records or notes…" autocomplete="off"></label><div class="search-results" id="search-results">'+empty("Start typing","Search across all CRM records.")+'</div>',"",false,true);$("#global-search").addEventListener("input",e=>{let q=e.target.value.trim().toLowerCase();if(!q){$("#search-results").innerHTML=empty("Start typing","Search across all CRM records.");return}let results=Object.keys(definitions).filter(k=>k!=="leads").flatMap(k=>(k==="contacts"?directoryRows():d(k)).filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))||k==="contacts"&&contactStage(r).toLowerCase().includes(q)).map(r=>({k:k==="contacts"?directoryKind(r):k,r}))).slice(0,30);$("#search-results").innerHTML=results.length?results.map(({k,r})=>'<button class="record-row" data-action="detail" data-kind="'+k+'" data-id="'+esc(r.id)+'">'+ic(definitions[k].icon)+'<div class="record-main"><strong>'+esc(r.name||r.contact||r.title)+'</strong><small>'+esc(definitions[k].title+" · "+(["contacts","leads"].includes(k)?contactStage(r):r.status||r.service||"Record"))+'</small></div>'+ic("chevron")+'</button>').join(""):empty("No results","Try another search.")})}
function phoneSnapshot(){
 const snap=phoneController?.snapshot()||{phase:"disconnected",message:"",call:null,active:false};
 return phoneAutoTask&&snap.phase==="disconnected"?{...snap,phase:"connecting",message:"Checking saved Crazytel connection…"}:snap
}
function phoneAutoPaused(uid=state?.user?.id){
 try{return !!uid&&localStorage.getItem("prevail-phone-auto-paused:"+uid)==="1"}catch{return false}
}
function setPhoneAutoPaused(value,uid=state?.user?.id){
 if(!uid)return;try{if(value)localStorage.setItem("prevail-phone-auto-paused:"+uid,"1");else localStorage.removeItem("prevail-phone-auto-paused:"+uid)}catch{}
}
function cancelPhoneRestore(){phoneMicCheck++;phoneMicHealth={kind:"unknown",text:"Microphone not checked"};phoneCallerOpen=false;phoneAudioOpen=false;phoneAudioDevices=[];phoneAudioResult="";phoneAudioReport=null;phoneAutoEpoch++;phoneAutoTask=null;phoneAutoStatus="unknown";phoneDeviceSaved=false;callerIdTrunkKey=""}
function phoneAutoNotice(){
 return ({
  paused:"Automatic connection is paused. Click Connect to resume.",
  "missing-config":"Account auto-connect is not configured. Remember this device for local use, or link the Crazytel connection once for all computers.",
  "invalid-config":"Connect once and select Remember this device. The optional Cloudflare configuration is invalid.",
  "not-linked":"This CRM account is not linked to a cloud phone connection yet. Remembering a device does not transfer to another computer.",
  "device-saved":"Automatically reconnects on this browser. Link your account for automatic connection on other computers.",
  "device-unavailable":"Could not read the saved connection on this device. Connect again to replace it.",
  "device-save-failed":"Connected for this tab only. Your browser could not save the connection. Try again on your trusted browser.",
  "device-forgotten":"Remembered connection removed from this device.",
  "auth-denied":"Saved connection could not verify your CRM account. Sign in again or connect manually.",
  "membership-denied":"Saved connection is not available for this CRM membership.",
  "registration-failed":"Saved connection could not register with Crazytel. Check its WebRTC password.",
  "unavailable":"Could not load the saved connection. Retry or connect manually.",
  configured:"Account auto-connect is configured for authorized sign-ins on any computer."
 })[phoneAutoStatus]||""
}
async function restorePhoneConnection(manual=false){
 const uid=state?.user?.id;
 if(!uid||state.demo||solicitorPortal&&!portalAllowed())return false;startMicWatch();
 if(!manual&&phoneAutoPaused(uid)){phoneAutoStatus="paused";refreshPhoneUI();return false}
 if(phoneAutoTask)return phoneAutoTask;
 const phase=phoneController?.snapshot()?.phase;
 if(phase==="registered"||phase==="reconnecting")return true;
 if(phase==="connecting")return false;
 const epoch=phoneAutoEpoch;
 phoneAutoStatus="checking";
 const current=()=>epoch===phoneAutoEpoch&&state?.user?.id===uid;
 let credentials=null;
 const task=(async()=>{
  try{
   // Fetch only during authenticated startup, using the current Firebase ID token.
   // The server verifies the account and returns credentials solely to that UID.
   if(!firebaseModule)firebaseModule=import(ASSET_ROOT+"firebase-store.js?v=5.6.89");
   const result=await (await firebaseModule).request("phone-credentials","GET");
   if(!current())return false;
   // Only a successful authenticated server response permits local credential access.
   if(result?.configured!==true&&result?.configured!==false){phoneAutoStatus="unavailable";return false}
   let deviceError=false;
   try{credentials=await (await phoneDeviceVault()).readRememberedPhone(uid)}catch{deviceError=true}
   if(!current())return false;
   phoneDeviceSaved=Boolean(credentials);
   if(result.configured&&result.credentials){phoneAutoStatus="configured";credentials=result.credentials}
   else if(credentials)phoneAutoStatus="device-saved";
   else{phoneAutoStatus=deviceError?"device-unavailable":["missing-config","invalid-config","not-linked"].includes(result?.reason)?result.reason:"unavailable";return false}
   const controller=await ensurePhone();
   if(!current())return false;
   callerIdTrunkKey="";await controller.connect(credentials);
   if(!current()){await controller.disconnect();return false}
   await setCallerIdTrunk(uid,credentials.username,epoch);if(!current()){await controller.disconnect();return false}
   setPhoneAutoPaused(false,uid);return true
  }catch(err){
   if(current())phoneAutoStatus=["configured","device-saved"].includes(phoneAutoStatus)?"registration-failed":err?.code==="PHONE_MEMBERSHIP_DENIED"?"membership-denied":["PHONE_AUTH_DENIED","PHONE_AUTH_REQUIRED"].includes(err?.code)?"auth-denied":"unavailable";
   return false
  }
  finally{credentials=null}
 })();
 phoneAutoTask=task;refreshPhoneUI();
 try{return await task}finally{if(phoneAutoTask===task){phoneAutoTask=null;if(current())refreshPhoneUI()}}
}
function phonePhaseLabel(phase){return ({registered:"Connected",connecting:"Connecting…",reconnecting:"Reconnecting…",error:"Connection failed",disconnected:"Not connected"})[phase]||"Not connected"}
function dialCaption(phase){if(preferredDialProvider()==="highlevel")return "Open HighLevel web dialer";return phase==="registered"?"Call in browser":phase==="reconnecting"?"Crazytel reconnecting automatically…":phase==="connecting"?"Connecting to Crazytel…":"Connect Crazytel first"}
function callClock(seconds){const n=Math.max(0,Math.floor(Number(seconds)||0));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function phoneToolbarState(snap){
 const c=snap?.call;if(!snap?.active||!c||c.state==="ended")return {active:false,label:"",clock:"",timed:false,kind:"idle"};
 const timed=c.state==="active"||c.state==="ending"&&c.answeredAt!=null;
 const label=c.state==="incoming"?"Incoming":c.state==="ringing"?"Ringing":c.state==="ending"?"Ending":c.state==="active"?"On call":c.direction==="Inbound"?"Answering":"Calling";
 return {active:true,label,clock:timed?callClock(c.duration):"",timed,kind:c.state==="active"?"active":c.state==="incoming"?"incoming":"pending"}
}
function updatePhoneTimers(){
 void updatePhoneAudioStats();
 const snap=phoneSnapshot(),display=phoneToolbarState(snap),clock=callClock(snap.call?.duration);
 if(activeBrowserDraft&&snap.active&&activeBrowserDraft.key===browserLiveKey(snap.call))activeBrowserDraft.call={...snap.call};
 $$("#browser-call-timer").forEach(el=>{el.textContent=clock});
 $$("[data-phone-call-clock]").forEach(el=>{el.textContent=display.clock});
 $$("[data-live-draft-clock]").forEach(el=>{el.textContent=clock});
}
function browserCallKey(c){return c&&c.endedAt!=null?[c.startedAt,c.endedAt,c.direction,c.number||""].join("|"):""}
function browserLiveKey(c){return c&&c.startedAt!=null?["live",c.startedAt,c.direction,c.number||""].join("|"):""}
function newBrowserDraft(key,c){return {key,call:{...c},contact:c.contact||c.number||"",phone:c.number||"",status:"",followup_status:"",next_followup:"",notes:"",summary:"",summaryConsent:false,summaryWorking:false}}
function syncActiveBrowserDraft(snap){
 const c=snap?.call,key=browserLiveKey(c);if(!state||!snap?.active||!key)return null;
 if(!activeBrowserDraft||activeBrowserDraft.key!==key)activeBrowserDraft=newBrowserDraft(key,c);
 else activeBrowserDraft.call={...c};return activeBrowserDraft
}
function allBrowserDrafts(){return [...(activeBrowserDraft?[activeBrowserDraft]:[]),...pendingBrowserCalls]}
function contactBrowserDrafts(name){return allBrowserDrafts().filter(draft=>String(draft.contact||"").trim()===name)}
function browserDraftCardList(name){
 return contactBrowserDrafts(name).map(draft=>{const live=draft===activeBrowserDraft,c=draft.call;return '<article class="timeline-row timeline-call '+(c.direction==="Inbound"?"inbound":"outbound")+'"><div class="timeline-card call-event browser-draft-event"><div class="timeline-card-head">'+timelineAuthorHeader({author_name:state?.user?.name||"",direction:c.direction},"calls",(live?(c.state==="incoming"?"Incoming call":"Call in progress"):"Call ended")+' · '+(c.direction||"Call")+' · Unsaved draft')+(draft.status?pill(draft.status):'<span class="pill gold">Draft</span>')+'</div><div class="call-summary"><span>'+ic("clock")+' Duration <strong '+(live?"data-live-draft-clock":"")+'>'+esc(callClock(c.duration))+'</strong></span>'+(draft.followup_status?'<span>'+pill(draft.followup_status)+'</span>':"")+(draft.followup_status==="Need follow-up"&&draft.next_followup?'<span>'+ic("calendar")+' Callback '+esc(fmtDate(draft.next_followup))+'</span>':"")+'</div>'+(draft.notes?'<div class="timeline-body">'+esc(draft.notes)+'</div>':"")+'<div class="draft-event-footer"><span>Not saved yet</span><button type="button" class="link-btn" data-action="phone-draft-open" data-key="'+esc(draft.key)+'">'+ic("edit")+' Edit draft</button></div></div></article>'}).join("")
}
function refreshConversationDraftPreview(updateInbox=false){
 if(!state||page!=="conversations")return;
 const draft=allBrowserDrafts().find(x=>String(x.contact||"").trim());
 if(!selectedThread&&draft&&!busy){selectedThread=String(draft.contact).trim();threadMobileOpen=true;renderView();return}
 const node=$("#thread-browser-drafts"),history=$("#thread-history-content"),scroll=$("#thread-scroll"),hasDraft=contactBrowserDrafts(selectedThread).length>0;
 const nearBottom=scroll&&scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<80;
 if(node)node.innerHTML=browserDraftCardList(selectedThread);if(history?.dataset?.empty==="true")history.hidden=hasDraft;
 const summary=$("#contact-workflow-summary");if(summary&&selectedThread){const expanded=$("#profile-more-actions",summary)?.open;summary.innerHTML=contactWorkflowSummary(selectedThread,d("leads").find(r=>r.name===selectedThread));const more=$("#profile-more-actions",summary);if(more&&expanded)more.open=true}
 if(nearBottom&&scroll)scroll.scrollTop=scroll.scrollHeight;
 if(updateInbox)refreshThreadInbox()
}
function openBrowserDraft(key){
 if(!state||busy)return;
 const match=allBrowserDrafts().find(x=>x.key===key);if(!match)return;
 if(match!==activeBrowserDraft){if(phoneSnapshot().active){toast("Finish the current call before editing an earlier outcome.");return}pendingBrowserCalls=[match,...pendingBrowserCalls.filter(x=>x!==match)]}
 dialPanelOpen=true;dialMinimized=false;syncDialer();
}
function captureBrowserOutcome(snap){
 const c=snap?.call,key=browserCallKey(c);
 if(!state||!key||snap.active||c.state!=="ended")return false;
 if(capturedBrowserCalls.has(key)){const draft=pendingBrowserCalls.find(x=>x.key===key);if(draft)draft.call={...c};return false}
 capturedBrowserCalls.add(key);
 const prior=activeBrowserDraft?.key===browserLiveKey(c)?activeBrowserDraft:null;
 pendingBrowserCalls.push(prior?{...prior,key,call:{...c}}:newBrowserDraft(key,c));
 if(prior)activeBrowserDraft=null;
 dialPanelOpen=true;dialMinimized=false;return true
}
function browserOutcomeSuggestion(c){
 if(c.answeredAt!=null)return "Answered";
 if(c.direction==="Inbound")return c.localHangup?"Rejected":"Missed";
 if([486,600].includes(c.sipStatus))return "Busy";if(c.sipStatus===603)return "Rejected";if([404,410,484,604].includes(c.sipStatus))return "Wrong number";
 if(c.sipStatus&&![408,480,487].includes(c.sipStatus)||/Connection lost|Disconnected|Unable to start/.test(c.reason||""))return "Failed";
 return "No answer";
}
function browserCallDiagnostics(c){
 const parts=[c.reason||"End reason unavailable"];
 if(Number.isFinite(c.attemptDuration))parts.push("Attempt "+callClock(c.attemptDuration));
 if(Number.isFinite(c.ringDuration))parts.push("Alerting "+callClock(c.ringDuration));
 return parts.join(" · ");
}
function callSummaryMarkup(draft){
 return '<div class="call-ai-box"><label for="outcome-summary-text">Solicitor summary (optional)</label><textarea id="outcome-summary-text" name="summary" rows="3" maxlength="2000" placeholder="Write or generate a summary for Melissa…">'+esc(draft.summary||"")+'</textarea><label class="call-ai-consent"><input type="checkbox" name="summary_consent" '+(draft.summaryConsent?"checked":"")+'> <span>I am authorised to send these typed notes to AI. I removed identifying or sensitive details not needed for the summary.</span></label><button type="button" class="btn small" data-action="ai-call-summary" '+(!draft.summaryConsent||!String(draft.notes||"").trim()||draft.summaryWorking?"disabled":"")+'>'+ic("refresh")+(draft.summaryWorking?"Generating…":"Generate AI summary")+'</button><small class="muted">Review the draft before saving. Your original notes are retained; the summary is sent with Melissa’s lead update.</small></div>';
}
async function generateCallSummary(el){
 const form=el.closest("#browser-outcome-form"),draft=pendingBrowserCalls.find(x=>x.key===form?.dataset.key);
 if(!draft||draft.summaryWorking||!draft.summaryConsent||!String(draft.notes||"").trim())return;
 const uid=state?.user.id,notes=draft.notes,oldSummary=draft.summary;
 draft.summaryWorking=true;el.disabled=true;el.textContent="Generating…";const save=$("button[type=submit]",form);if(save)save.disabled=true;
 try{
  const result=await api("ai-call-summary","POST",{notes,consent:true});
  if(state?.user.id!==uid||!pendingBrowserCalls.includes(draft))return;
  if(draft.notes!==notes||draft.summary!==oldSummary){toast("Notes or summary changed. Generate again if needed.");return}
  if(typeof result?.summary!=="string"||!result.summary.trim())throw Error("AI returned no draft.");
  draft.summary=result.summary;toast("AI draft ready. Review before saving.");
 }catch(err){if(state?.user.id===uid)toast(err.message||"AI summary unavailable. Original notes can still be saved.",true)}
 finally{draft.summaryWorking=false;if(state?.user.id===uid)syncDialer()}
}
function browserOutcomeCard(draft,live=false){
 const c=draft.call,options=CALL_OUTCOMES.map(status=>'<label class="outcome-choice"><input type="radio" name="status" value="'+esc(status)+'" '+(draft.status===status?"checked":"")+' required><span>'+esc(status)+'</span></label>').join("");
 const actions=CALL_FOLLOWUP.map(value=>'<label class="outcome-choice followup-choice"><input type="radio" name="followup_status" value="'+esc(value)+'" '+(draft.followup_status===value?"checked":"")+' required><span>'+esc(value)+'</span></label>').join("");
 const summary='<div class="outcome-summary"><span class="outcome-summary-icon">'+ic("check")+'</span><div><strong>Call ended</strong><small>'+esc(c.direction||"Call")+(pendingBrowserCalls.length>1?" · "+pendingBrowserCalls.length+" pending":"")+'</small></div><span class="outcome-duration">'+esc(callClock(c.duration))+'</span></div>';
 return '<form id="browser-outcome-form" class="browser-outcome-form" data-mode="'+(live?"live":"ended")+'" data-key="'+esc(draft.key)+'">'+(live?'<div class="live-outcome-heading"><strong>Call details</strong><span class="pill gold">Draft</span></div>':summary+'<div class="section-note" role="status">'+esc(browserCallDiagnostics(c))+'</div>')+'<div class="outcome-contact"><label for="outcome-contact-name">Contact</label><input id="outcome-contact-name" name="contact" value="'+esc(draft.contact)+'" placeholder="Enter contact name" required><label for="outcome-contact-phone">Phone number</label><input id="outcome-contact-phone" name="phone" type="tel" value="'+esc(draft.phone)+'" placeholder="Enter phone if known"></div><fieldset class="outcome-section"><legend>1. Call outcome</legend><small class="outcome-hint">'+(live?"Choose a provisional outcome; you can change it after the call.":"Suggested: "+esc(browserOutcomeSuggestion(c))+" · Confirm the actual result.")+'</small><div class="outcome-grid">'+options+'</div></fieldset><fieldset class="outcome-section" id="outcome-followup-step" '+(draft.status?"":"hidden")+'><legend>2. Follow-up decision</legend><div class="followup-grid">'+actions+'</div><div id="outcome-callback" class="outcome-callback" '+(draft.followup_status==="Need follow-up"?"":"hidden")+'><label for="outcome-date">Callback date (optional)</label><input type="date" id="outcome-date" name="next_followup" value="'+esc(draft.next_followup)+'"></div></fieldset><div class="outcome-notes"><label for="outcome-notes">Call notes (optional)</label><textarea name="notes" id="outcome-notes" rows="2" maxlength="14000" placeholder="Add a brief summary…">'+esc(draft.notes)+'</textarea>'+(String(state?.user?.email||"").toLowerCase()===teamChatEmails[0]?'<small class="muted">Saved results and notes for Melissa’s assigned leads are shared in your private Team Chat.</small>':"")+'</div>'+(!live&&teamChatAllowed()?callSummaryMarkup(draft):'')+(live?'<div class="live-outcome-note">'+ic("info")+' Draft updates appear in Conversations. Review and save after the call.</div>':'<div class="outcome-footer"><button type="button" class="btn small" data-action="phone-outcome-later" '+(browserOutcomeSaving?"disabled":"")+'>Later</button><button type="submit" class="btn primary" '+(!draft.status||!draft.followup_status||browserOutcomeSaving||draft.summaryWorking?"disabled":"")+'>'+ic("check")+(browserOutcomeSaving?"Saving…":"Save outcome")+'</button></div>')+'</form>'
}
function updateBrowserOutcomeDraft(target){
 const form=target?.closest?.("#browser-outcome-form");if(!form)return false;
 const draft=allBrowserDrafts().find(x=>x.key===form.dataset.key);if(!draft||browserOutcomeSaving&&draft!==activeBrowserDraft)return true;
 const name=target.name,value=target.value;
 if(["contact","phone","notes","summary","next_followup"].includes(name))draft[name]=value;
 if(name==="summary_consent")draft.summaryConsent=target.checked;
 const ai=$("[data-action=ai-call-summary]",form);if(ai)ai.disabled=!draft.summaryConsent||!String(draft.notes||"").trim()||draft.summaryWorking;
 if(name==="status"&&CALL_OUTCOMES.includes(value))draft.status=value;
 if(name==="followup_status"&&CALL_FOLLOWUP.includes(value))draft.followup_status=value;
 const step=$("#outcome-followup-step",form),callback=$("#outcome-callback",form),save=$('button[type="submit"]',form);
 if(step)step.hidden=!draft.status;if(callback)callback.hidden=draft.followup_status!=="Need follow-up";
 if(save)save.disabled=!draft.status||!draft.followup_status||draft.summaryWorking;refreshConversationDraftPreview(name==="contact"||name==="status"||name==="followup_status");return true
}
function browserOutcomePayload(draft){
 const c=draft.call,started=new Date(Number(c.startedAt)||Date.now()),contact=callContactName({contact:draft.contact,phone:draft.phone});
 if(!contact)throw Error("Enter the contact name (or Unknown caller).");
 if(!CALL_OUTCOMES.includes(draft.status)||!CALL_FOLLOWUP.includes(draft.followup_status))throw Error("Select both the call outcome and follow-up decision.");
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(started),date=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(started);
 const notes=["Browser call duration: "+callClock(c.duration)+".",browserCallDiagnostics(c),String(draft.notes||"").trim()].filter(Boolean).join("\n");
 return {contact,phone:String(draft.phone||"").trim(),direction:c.direction==="Inbound"?"Inbound":"Outbound",status:draft.status,followup_status:draft.followup_status,date:date.year+"-"+date.month+"-"+date.day,time,duration:Math.ceil(Math.max(0,Number(c.duration)||0)/60),next_followup:draft.followup_status==="Need follow-up"?draft.next_followup||"":"",notes,summary:String(draft.summary||"").trim()};
}
async function saveBrowserOutcome(form){
 if(!state||busy||browserOutcomeSaving||form.dataset.mode==="live")return;
 const draft=pendingBrowserCalls.find(x=>x.key===form.dataset.key);if(!draft||draft.summaryWorking)return;
 const values=formObject(form);for(const k of ["contact","phone","notes","summary","status","followup_status","next_followup"])if(Object.hasOwn(values,k))draft[k]=values[k];
 let payload;try{payload=browserOutcomePayload(draft);payload.client_event_id=draft.key}catch(err){toast(err.message,true);return}
 const uid=state.user.id;browserOutcomeSaving=true;syncDialer();
 try{
  const response=await api("records/calls","POST",payload);
  if(state?.user.id!==uid)return;
  pendingBrowserCalls=pendingBrowserCalls.filter(x=>x.key!==draft.key);
  if(browserCallKey(phoneSnapshot().call)===draft.key)phoneController?.clearCall();
  dialLaunched=false;
  if(page==="conversations"){selectedThread=payload.contact;threadMobileOpen=true;threadQuery="";threadChannel="All"}
  try{await refresh();if(state?.user.id===uid)render()}catch{toast(response?.solicitorUpdated?"Call outcome saved and sent to Melissa. Refresh to see the record.":"Call outcome saved. Refresh the workspace to see it.",true);return}
  toast(response?.solicitorUpdated?"Call outcome saved · sent to Melissa":"Call outcome saved to contact history.");
 }catch(err){if(state?.user.id===uid)toast(err.message||"Unable to save call outcome.",true)}
 finally{browserOutcomeSaving=false;if(state?.user.id===uid)syncDialer()}
}
function activeCallKeypad(snap){
 const ready=snap.active&&snap.call?.state==="active",keys=[["1",""],["2","ABC"],["3","DEF"],["4","GHI"],["5","JKL"],["6","MNO"],["7","PQRS"],["8","TUV"],["9","WXYZ"],["*",""],["0",""],["#",""]];
 return '<section class="active-call-keypad" aria-label="In-call dial pad"><div class="active-keypad-heading"><strong>Dial pad</strong><small>'+ (ready?"Phone menu":"Available when connected")+'</small></div><div class="dialpad">'+keys.map(([n,abc])=>'<button type="button" class="dial-tile" data-action="phone-dtmf" data-key="'+n+'" aria-label="Send '+(n==="*"?"star":n==="#"?"hash":n)+'" '+(ready?"":"disabled")+'><strong>'+n+'</strong><small>'+abc+'</small></button>').join("")+'</div></section>'
}
function phoneStatusBlock(){
 const snap=phoneSnapshot(),c=snap.call;
 const connected=snap.phase==="registered";
 let status="";
 if(snap.message&&!connected)status+='<div class="dial-handoff-note" role="status">'+ic("info")+esc(snap.message)+'</div>';
 if(!connected&&["disconnected","error"].includes(snap.phase)&&phoneAutoNotice())status+='<div class="dial-auto-notice" role="status">'+esc(phoneAutoNotice())+'</div>';
 if(c){
  const title=c.state==="incoming"?"Incoming call":c.state==="active"?"Call connected":c.state==="ringing"?"Ringing…":c.state==="ending"?"Ending call…":c.state==="ended"?"Call ended":"Calling…";
  status+='<div class="browser-call-card"><div class="browser-call-head"><div><strong>'+esc(title)+'</strong><small>'+esc(c.contact||c.number||(c.direction==="Inbound"?"Incoming caller":"Unknown number"))+'</small></div><span class="browser-call-clock" id="browser-call-timer">'+esc(callClock(c.duration))+'</span></div>'+
   (c.state==="incoming"?'<div class="browser-call-actions">'+button("Answer","phone-answer","phone","phone-answer-btn")+button("Decline","phone-hangup","close","danger")+'</div>':
   snap.active?'<div class="browser-call-actions">'+(c.state==="active"?button(c.muted?"Unmute":"Mute","phone-mute","phone","small"):"")+button("Hang up","phone-hangup","phone","danger")+'</div>':
   '<div class="browser-call-end"><small>'+esc(c.reason||"Review the outcome before saving.")+'</small>'+button("Log outcome","browser-log","clipboard","primary small")+button("Dismiss","browser-clear","","small")+'</div>')+'</div>';
 }
 return status
}
function crazytelIntegrationContents(){
 const snap=phoneSnapshot(), phase=snap.phase;
 const connected=phase==="registered", connecting=phase==="connecting", reconnecting=phase==="reconnecting", failed=phase==="error";
 const label=phonePhaseLabel(phase);
 const color=connected?"green":connecting||reconnecting?"gold":failed?"red":"gray";
 const automatic=phoneAutoNotice();
 const description=connected?"Crazytel WebRTC registered. "+(phoneAutoStatus==="configured"?"Automatically connects on authorized CRM sign-in across computers.":phoneDeviceSaved?"Remembered on this device. Automatically reconnects after refresh or browser restart.":"Connected for this tab. "+automatic):connecting?"Connecting to Crazytel and registering the phone…":reconnecting?(snap.message||"Automatically restoring your connection…"):failed?(snap.message||"Connection failed. Check your WebRTC settings and try again.")+(automatic?" "+automatic:""):"Connect your Hybrid SIP trunk using its WebRTC credentials."+(automatic?" "+automatic:"");
 return ic("settings")+'<div class="record-main"><strong>Crazytel / VoIP</strong><small aria-live="polite">'+esc(description)+'</small></div><span role="status" class="pill '+color+'">'+esc(label)+'</span>'+button(connected||reconnecting?"Disconnect":connecting?"Connecting…":failed?"Retry":"Connect","phone-setup","phone","small",connecting||snap.active?"disabled":"")+(phoneDeviceSaved||phoneAutoStatus==="device-unavailable"?button("Forget this device","phone-forget","trash","small",connecting||snap.active?"disabled":""):"");
}
function refreshPhoneUI(){
 if(!state)return;
 const snap=phoneSnapshot();
 if(snap.call?.state==="incoming"){dialPanelOpen=true;dialMinimized=false}
 const previousDraft=activeBrowserDraft?.key||"";if(snap.active)syncActiveBrowserDraft(snap);const ended=captureBrowserOutcome(snap);
 syncDialer();refreshConversationDraftPreview(ended||previousDraft!==(activeBrowserDraft?.key||""));
 $$(".dial-controls").forEach(root=>{
  const c=$('[data-action="dial-call"]',root),label=$(".dial-caption",root),caller=$(".dial-caller-id",root);
  if(caller)caller.outerHTML=callerIdMarkup();
  if(c){c.title=dialCaption(snap.phase);c.setAttribute("aria-label",c.title)}
  if(label)label.textContent=dialCaption(snap.phase);
  $$("input,.dial-tile,.dial-clear,[data-action=dial-call],[data-action=dial-external],[data-action=dial-highlevel],[data-action=dial-log],[data-action=dial-key]",root).forEach(el=>el.disabled=snap.active);
 });
 const integration=$("#crazytel-integration");if(integration)integration.innerHTML=crazytelIntegrationContents();
 const provider=$(".phone-provider");if(provider)provider.innerHTML='<i></i> '+esc("Crazytel "+phonePhaseLabel(snap.phase).toLowerCase());
}
async function ensurePhone(){
 if(phoneController)return phoneController;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)throw Error("Browser calling requires HTTPS, microphone support and a modern browser.");
 const epoch=phoneAutoEpoch;
 if(!phoneLoading)phoneLoading=Promise.all([import(ASSET_ROOT+"browser-phone.js?v=5.6.94"),import(ASSET_ROOT+"vendor/sip-0.21.2.js")]).then(async ([mod,sip])=>{
  let audio=document.getElementById("remote-call-audio");if(!(audio instanceof HTMLAudioElement)){audio?.remove();audio=document.createElement("audio");audio.id="remote-call-audio";}audio.autoplay=true;audio.playsInline=true;audio.hidden=true;document.body.appendChild(audio);
  const controller=mod.createBrowserPhone({SimpleUser:sip.SimpleUser,audio,onChange:refreshPhoneUI,onAudioIssue:message=>{if(/microphone/i.test(message)){phoneMicHealth={kind:"problem",text:message};paintMicBadge()}toast(message,true)}});await controller.selectMicrophone(micPreference().selected);return controller
 });
 const loading=phoneLoading;
 try{const controller=await loading;if(epoch!==phoneAutoEpoch)throw Error("Your CRM session changed. Sign in again.");phoneController=controller;startMicWatch();if(!phoneTimer)phoneTimer=setInterval(updatePhoneTimers,1000);return phoneController}finally{if(phoneLoading===loading)phoneLoading=null}
}
function phoneSetup(){
 if(!state||busy)return;const snap=phoneSnapshot();if(snap.active){toast("Finish your current call before changing connection settings.",true);return}
 if(snap.phase==="registered"||snap.phase==="reconnecting"){if(confirm("Disconnect the browser phone and pause automatic sign-in connection on this browser?")){setPhoneAutoPaused(true);phoneAutoStatus="paused";phoneController.disconnect().catch(()=>toast("Unable to disconnect. Refresh the page.",true))}return}
 if(snap.phase==="connecting"){toast("Crazytel connection is in progress.");return}
 // Always check the saved connection again when the user clicks Connect;
 // a new Pages deployment may have made it available since startup.
 const uid=state.user.id,epoch=phoneAutoEpoch;
 void restorePhoneConnection(true).then(ok=>{if(!ok&&state?.user.id===uid&&epoch===phoneAutoEpoch&&!busy)showPhoneSetupForm()});
}
function showPhoneSetupForm(){
 if(!state||busy)return;
 const fields=(phoneAutoNotice()&&phoneAutoStatus!=="configured"?'<div class="section-note" role="status">'+esc(phoneAutoNotice())+'</div>':"")+'<div class="phone-setup-provider">'+ic("phone")+'<div><strong>Crazytel Hybrid SIP</strong><small>Secure WebRTC connection · Australian business calling</small></div></div><div class="form-grid">'+field({...F("username","Hybrid trunk username","text",true),full:true},"")+field({...F("password","WebRTC password","password",true),full:true},"")+'</div><p class="hint">Use the separate WebRTC password in Crazytel → Hybrid SIP → Manage → Settings → WebRTC, not your normal CrazyPhone login.</p><details class="turn-details"><summary>Advanced audio relay (optional)</summary><p class="hint">Only enter TURN credentials if provided by Crazytel. Leave blank otherwise.</p><div class="form-grid">'+field(F("turnUsername","TURN username"),"")+field(F("turnPassword","TURN password","password"),"")+'</div></details><label class="phone-remember-option"><input type="checkbox" name="rememberDevice" value="yes"><span><strong>Remember this device</strong><small>Connect automatically after refresh or browser restart. Only select on your private, trusted work computer.</small></span></label><div class="section-note"><strong>Connect on any computer</strong><p>Account-wide automatic connection requires the administrator to link this CRM account securely in Cloudflare once. CRM user ID: <strong>'+esc(state.user.id)+'</strong></p><p>Audio follows your system’s default input and output. Allow microphone access once on each browser when prompted.</p></div><p class="hint">Stored encrypted in your browser profile, not in Firebase or GitHub. A compromised browser or device can still access it. Signing out, Forget this device, or clearing site data removes it. Confirm private caller ID before calling.</p>';
 openOverlay("Connect Crazytel","Browser-based business calling",fields,cancel()+submit("Connect phone"),true,true,"phone");
 const setupForm=$("#dialog-form");setupForm.setAttribute("autocomplete","off");$$("input[type=password]",setupForm).forEach(input=>input.setAttribute("autocomplete","new-password"));
 $("#dialog-form").addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;const form=e.target,account=state?.user.id,epoch=phoneAutoEpoch,remember=form.elements.rememberDevice.checked;let credentials=formObject(form);delete credentials.rememberDevice;setBusy(true);
  try{const controller=await ensurePhone();if(state?.user.id!==account)throw Error("Your CRM session changed. Sign in again.");
   callerIdTrunkKey="";await controller.connect(credentials);if(state?.user.id!==account||epoch!==phoneAutoEpoch){await controller.disconnect();return}
   await setCallerIdTrunk(account,credentials.username,epoch);if(state?.user.id!==account||epoch!==phoneAutoEpoch){await controller.disconnect();return}
   let saveFailed=false;
   try{if(remember){await (await phoneDeviceVault()).rememberPhone(account,credentials);phoneDeviceSaved=true;phoneAutoStatus="device-saved"}else if(phoneDeviceSaved||phoneAutoStatus==="device-unavailable"){await (await phoneDeviceVault()).forgetPhone(account);phoneDeviceSaved=false;phoneAutoStatus="device-forgotten"}}catch{saveFailed=true;phoneAutoStatus="device-save-failed"}
   if(state?.user.id!==account||epoch!==phoneAutoEpoch){if(remember)try{await (await phoneDeviceVault()).forgetPhone(account)}catch{};await controller.disconnect();return}
   form.reset();credentials=null;setPhoneAutoPaused(false,account);closeOverlay();dialPanelOpen=true;dialMinimized=false;refreshPhoneUI();toast(saveFailed?"Crazytel connected, but device storage failed. Reconnect and try again.":phoneDeviceSaved?"Crazytel connected and remembered on this device.":phoneAutoStatus==="configured"?"Crazytel connected.":"Crazytel connected for this tab only. Select Remember this device next time.",saveFailed)
  }catch(err){if(state?.user.id===account){errorMessage(err.message);setBusy(false)}}
  finally{credentials=null}
 });
}
async function forgetPhoneDevice(){
 if(!state||busy||phoneSnapshot().active)return;
 if(!confirm("Remove the saved Crazytel connection from this browser? You will need to enter the credentials again unless cloud setup is configured."))return;
 const uid=state.user.id;try{await (await phoneDeviceVault()).forgetPhone(uid);if(state?.user.id!==uid)return;phoneDeviceSaved=false;if(phoneAutoStatus!=="configured")phoneAutoStatus="device-forgotten";refreshPhoneUI();toast("Saved connection removed from this device.")}catch{toast("Could not remove the saved connection. Clear this site’s browser data.",true)}
}
function resetDialer(){
 pendingBrowserCalls=[];activeBrowserDraft=null;capturedBrowserCalls.clear();browserOutcomeSaving=false;
 cancelPhoneRestore();phoneLoading=null;
 clearTimeout(dialClosingTimer);dialClosingTimer=null;
 dialPanelOpen=false;dialMinimized=false;dialLaunched=false;dialContact="";dialValue="";
 if(phoneTimer){clearInterval(phoneTimer);phoneTimer=null}
 if(phoneController){const old=phoneController;phoneController=null;old.disconnect().catch(()=>{})}
 if(dialPanel)dialPanel.innerHTML="";
}
function updateThreadDialerButtons(){
 const snap=phoneSnapshot(),display=phoneToolbarState(snap);
 $$('[data-action="thread-dialer-toggle"],[data-action="global-dialer-toggle"]').forEach(el=>{
  const global=el.dataset.action==="global-dialer-toggle",expanded=global?dialPanelOpen&&!dialMinimized:threadDialerExpanded(el.dataset.name||"");
  let title=expanded?"Close floating dialer":"Open floating dialer";
  el.classList.toggle("is-open",expanded);el.classList.toggle("phone-connected",snap.phase==="registered");
  if(global){
   const status=$(".top-call-state",el),clock=$(".top-call-clock",el);
   el.classList.toggle("has-live-call",display.active);el.classList.toggle("call-timed",display.timed);el.classList.toggle("call-incoming",display.kind==="incoming");el.classList.toggle("call-pending",display.kind==="pending");
   if(status)status.textContent=display.label;if(clock)clock.textContent=display.clock;
   el.classList.toggle("has-pending-outcome",!display.active&&pendingBrowserCalls.length>0);
   if(display.active)title=display.label+" · "+(expanded?"Minimize call controls":"Open call controls");else if(pendingBrowserCalls.length)title="Unsaved call outcome · "+(expanded?"Close call outcome":"Open call outcome");
  }
  el.setAttribute("aria-expanded",String(expanded));el.setAttribute("aria-label",title);el.title=title
 })
}
function dialerPlacement(anchorRect,barRect,viewportWidth,panelWidth){
 const width=Math.min(panelWidth||296,Math.max(0,viewportWidth-16)),rightEdge=anchorRect?anchorRect.right:viewportWidth-8;
 const left=Math.max(8,Math.min(viewportWidth-width-8,rightEdge-width));
 const top=Math.max(8,Math.ceil((barRect?.bottom||0)+5),Math.ceil((anchorRect?.bottom||0)+8));
 return {top,right:Math.max(8,Math.round(viewportWidth-left-width))}
}
function positionFloatingDialer(){
 if(!dialPanel||!dialPanelOpen)return;
 const popover=$(".floating-dialer",dialPanel);if(!popover)return;
 const anchor=$(".topbar .top-call"),bar=$(".topbar")||$(".solicitor-topbar");
 const vw=window.innerWidth||document.documentElement.clientWidth;
 const placement=dialerPlacement(anchor?.getBoundingClientRect(),bar?.getBoundingClientRect(),vw,popover.getBoundingClientRect().width);
 popover.style.setProperty("--dial-top",placement.top+"px");popover.style.setProperty("--dial-right",placement.right+"px");
}
function closeFloatingDialer(immediate=false){
 if(!dialPanelOpen&&!immediate)return;
 // Leave active calls accessible in the minimized header; never hang up or unregister.
 if(phoneSnapshot().active){if(!dialMinimized){dialMinimized=true;syncDialer()}return}
 dialPanelOpen=false;dialMinimized=false;phoneCallerOpen=false;phoneAudioOpen=false;updateThreadDialerButtons();
 if(immediate){clearTimeout(dialClosingTimer);dialClosingTimer=null;if(dialPanel)dialPanel.innerHTML="";return}
 const popover=dialPanel&&$(".floating-dialer",dialPanel);
 if(!popover||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){syncDialer();return}
 popover.classList.add("dial-closing");popover.setAttribute("aria-hidden","true");popover.inert=true;
 clearTimeout(dialClosingTimer);
 dialClosingTimer=setTimeout(()=>{dialClosingTimer=null;if(!dialPanelOpen&&dialPanel)dialPanel.innerHTML=""},170);
}
function deferBrowserOutcome(el){
 if(browserOutcomeSaving||phoneSnapshot().active)return;
 const form=el?.closest?.("#browser-outcome-form"),draft=form&&pendingBrowserCalls.find(x=>x.key===form.dataset.key);
 if(form&&draft){
  const values=formObject(form);
  for(const k of ["contact","phone","notes","status","followup_status","next_followup"])if(Object.hasOwn(values,k))draft[k]=values[k];
 }
 // Keep the pending in-memory draft, but remove the popover immediately.
 closeFloatingDialer(true);
 if(selectedThread)refreshConversationDraftPreview(true);
}
// A selection or drag starting inside the dialer is not an outside click.
let dialPointerStartedInside=false;
document.addEventListener("pointerdown",e=>{
 if(e.isPrimary===false)return;
 dialPointerStartedInside=!!e.target?.closest?.("#dial-panel");
},true);
document.addEventListener("pointercancel",()=>{dialPointerStartedInside=false},true);
function handleDialerOutsideClick(e){
 const startedInside=dialPointerStartedInside;
 dialPointerStartedInside=false;
 if(startedInside&&e.detail!==0)return;
 if(!dialPanelOpen||dialMinimized||!state||overlay?.innerHTML)return;
 const target=e.target;
 if(!target?.closest||target.closest('#dial-panel, #overlay, [data-action="global-dialer-toggle"], [data-action="thread-dialer-toggle"], [data-action="dialer"], [data-action="dial-from"], [data-action="dial-call"], [data-action="phone-setup"]'))return;
 closeFloatingDialer();
}
// A successful local test or observed outgoing microphone signal is remembered on
// this browser per account, never in Firebase. No automatic microphone capture.
function micPreference(uid=state?.user?.id){
 try{if(!uid)return {selected:"default"};const p=JSON.parse(localStorage.getItem("prevail-mic-v1:"+uid)||"{}");return {selected:typeof p.selected==="string"&&p.selected.length<=512&&p.selected?p.selected:"default",verifiedId:typeof p.verifiedId==="string"?p.verifiedId:"",verifiedLabel:typeof p.verifiedLabel==="string"?p.verifiedLabel:"",verified:!!p.verified}}catch{return {selected:"default"}}
}
function saveMicPreference(p,uid=state?.user?.id){if(!uid)return;try{const serialized=JSON.stringify(p);const k="prevail-mic-v1:"+uid;if(localStorage.getItem(k)!==serialized)localStorage.setItem(k,serialized)}catch{}}
function rememberMicSignal(result){if(!result?.label&&!result?.deviceId)return;const selected=phoneController?.selectedMicrophone?.()||micPreference().selected,p={selected,verified:true,verifiedId:result.deviceId||selected,verifiedLabel:result.label||""};saveMicPreference(p);phoneMicHealth={kind:"ready",text:"Microphone ready · saved on this browser"}}
function micDeviceLabel(v){return String(v||"").replace(/^(default|communications)\s*[-–:]\s*/i,"").trim().toLowerCase()}
function evaluateMicrophone(permission,devices,p){
 if(permission==="denied")return {kind:"problem",text:"Microphone permission blocked"};
 const visible=devices.filter(d=>d.kind==="audioinput"),named=visible.filter(d=>d.deviceId&&d.label),chosen=p.selected==="default"?visible.find(d=>d.deviceId==="default")||visible.find(d=>d.deviceId&&d.deviceId!=="communications"):visible.find(d=>d.deviceId===p.selected);
 if(permission==="granted"&&!visible.length)return {kind:"problem",text:"No microphone connected"};
 if(permission==="granted"&&p.selected!=="default"&&!chosen)return {kind:"problem",text:"Selected microphone disconnected"};
 if(permission==="prompt")return {kind:"unknown",text:"Microphone permission needed on first use"};
 if(p.verified&&chosen&&(permission==="granted"||chosen.label)){
  const same=p.selected!=="default"?chosen.deviceId===p.selected:((p.verifiedLabel&&chosen.label&&micDeviceLabel(p.verifiedLabel)===micDeviceLabel(chosen.label))||(p.verifiedId&&p.verifiedId!=="default"&&chosen.deviceId===p.verifiedId));
  if(same)return {kind:"ready",text:"Microphone ready · saved on this browser"};
 }
 if(permission==="granted"&&visible.length||named.length)return {kind:"unknown",text:"Microphone available · test once to verify"};
 return {kind:"unknown",text:"Microphone not checked"};
}
function micBadge(){
 const current=phoneSnapshot().call;
 if(current?.state==="active"){
  if(current.muted||phoneAudioReport?.track==="muted")return {kind:"problem",text:"Microphone muted"};
  if(["missing","ended","unavailable"].includes(phoneAudioReport?.track))return {kind:"problem",text:"Microphone disconnected or unavailable"};
  if(phoneAudioReport?.track==="live"&&phoneAudioReport.level>=.008)return {kind:"ready",text:"Microphone signal detected"};
 }
 return phoneMicHealth
}
function paintMicBadge(){
 const status=micBadge();$$(".dial-header-mic").forEach(el=>{el.classList.toggle("mic-problem",status.kind==="problem");el.classList.toggle("mic-ready",status.kind==="ready");el.classList.toggle("mic-unknown",status.kind==="unknown");el.title=status.text;el.setAttribute("aria-label","Microphone & audio · "+status.text)});
 $$("[data-phone-mic-health]").forEach(el=>{el.textContent=status.text;el.dataset.micState=status.kind});
}
async function refreshMicAvailability(){
 if(!state?.user?.id)return;const uid=state.user.id,token=++phoneMicCheck,p=micPreference(uid);let permission="unsupported";
 if(!navigator.mediaDevices?.enumerateDevices){phoneMicHealth={kind:"problem",text:"Microphone access unavailable"};paintMicBadge();return}
 try{if(navigator.permissions?.query){const status=await navigator.permissions.query({name:"microphone"});permission=status.state;if(phoneMicPermission!==status){if(phoneMicPermission)phoneMicPermission.onchange=null;phoneMicPermission=status;status.onchange=()=>{void refreshMicAvailability()}}}}catch{}
 let devices;try{devices=await navigator.mediaDevices.enumerateDevices()}catch{if(state?.user?.id===uid&&token===phoneMicCheck){phoneMicHealth={kind:"unknown",text:"Could not check microphone"};paintMicBadge()}return}
 if(state?.user?.id!==uid||token!==phoneMicCheck)return;
 phoneMicHealth=evaluateMicrophone(permission,devices,p);paintMicBadge()
}
function startMicWatch(){
 if(!phoneMicWatch){phoneMicWatch=true;navigator.mediaDevices?.addEventListener?.("devicechange",()=>{void refreshMicAvailability()});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void refreshMicAvailability()})}
 void refreshMicAvailability()
}
function phoneAudioText(){
 const report=phoneAudioReport;if(!report)return "Waiting for audio diagnostics…";
 if(report.track==="muted")return "Microphone muted — unmute to speak.";
 if(report.track==="missing"||report.track==="ended"||report.track==="unavailable")return "Microphone unavailable — select a device or reconnect mic.";
 if(["failed","disconnected"].includes(report.ice))return "Media connection interrupted — check network.";
 const level=report.level===null?"Voice level unavailable":report.level>=.008?"Microphone signal detected":"Low or no microphone input";
 return level+" · "+(report.flow==="sending"?"Audio packets sent":report.flow==="idle"?"No new audio packets":"Checking audio transport");
}
async function updatePhoneAudioStats(){
 if(phoneAudioPolling||!phoneController||phoneSnapshot().call?.state!=="active"){if(phoneSnapshot().call?.state!=="active")phoneAudioReport=null;return}
 phoneAudioPolling=true;const controller=phoneController,key=browserLiveKey(phoneSnapshot().call);
 try{const report=await controller.inspectAudio();if(controller!==phoneController||key!==browserLiveKey(phoneSnapshot().call)||phoneSnapshot().call?.state!=="active")return;phoneAudioReport=report;if(report?.track==="live"&&report.level>=.008)rememberMicSignal(report);paintMicBadge();$$("[data-phone-audio-status]").forEach(el=>el.textContent=phoneAudioText());$$("[data-phone-audio-meter]").forEach(el=>{el.value=Math.min(100,Math.round((report?.level||0)*250));el.hidden=report?.level==null})}catch{}finally{phoneAudioPolling=false}
}
function dialHeaderTools(){
 const caller=recordedCallerId(),matches=caller?.mode==="number"&&normalizeCallerId(caller.number)===expectedBusinessCallerId;
 const callerLabel=matches?"Caller ID: verified business line":caller?.mode==="private"?"Caller ID: private / withheld":caller?"Caller ID: different from expected":"Caller ID: not verified";
 const mic=micBadge();
 return '<button type="button" class="icon-btn dial-header-tool '+(phoneCallerOpen?"is-open ":"")+(matches?"caller-ok":"caller-warning")+'" data-action="phone-caller-toggle" aria-expanded="'+String(phoneCallerOpen&&!dialMinimized)+'" aria-label="'+esc(callerLabel)+'" title="'+esc(callerLabel)+'">'+ic("shield")+'<i aria-hidden="true"></i></button><button type="button" class="icon-btn dial-header-tool dial-header-mic '+(phoneAudioOpen?"is-open ":"")+("mic-"+mic.kind)+'" data-action="phone-audio-toggle" aria-expanded="'+String(phoneAudioOpen&&!dialMinimized)+'" aria-label="'+esc("Microphone & audio · "+mic.text)+'" title="'+esc(mic.text)+'">'+ic("mic")+'<i aria-hidden="true"></i></button>'
}
function phoneAudioMarkup(){
 const snap=phoneSnapshot(),active=snap.call?.state==="active",selected=phoneController?.selectedMicrophone?.()||"default",devices=phoneAudioDevices.length?phoneAudioDevices:[{id:"default",label:"System default microphone"}];
 const options=devices.some(d=>d.id===selected)?devices:[...devices,{id:selected,label:"Selected microphone (not listed)"}];
 return '<section class="dial-audio-box"><div class="dial-audio-toggle dial-audio-panel-heading">'+ic("mic")+'<span><strong>Microphone & audio</strong><small>'+(active?"Check outgoing audio":"Choose and test your microphone")+'</small></span><button type="button" class="icon-btn" data-action="phone-audio-toggle" aria-label="Close microphone settings" title="Close microphone settings">'+ic("close")+'</button></div>'+(active?'<div class="dial-audio-live"><small data-phone-audio-status>'+esc(phoneAudioText())+'</small><meter data-phone-audio-meter min="0" max="100" value="0" hidden aria-label="Microphone signal"></meter></div>':"")+(phoneAudioOpen?'<div class="dial-audio-options"><small class="mic-health" data-phone-mic-health data-mic-state="'+micBadge().kind+'">'+esc(micBadge().text)+'</small><label for="phone-microphone-select">Microphone input</label><select id="phone-microphone-select" '+(phoneAudioBusy||snap.active&&!active?"disabled":"")+'>'+options.map(d=>'<option value="'+esc(d.id)+'" '+(d.id===selected?"selected":"")+'>'+esc(d.label)+'</option>').join("")+'</select><div class="dial-audio-actions"><button type="button" class="btn small" data-action="'+(active?"phone-audio-repair":"phone-audio-test")+'" '+(phoneAudioBusy||snap.active&&!active?"disabled":"")+'>'+(phoneAudioBusy?"Working…":active?"Reconnect microphone":"Test microphone")+'</button><button type="button" class="btn small" data-action="phone-audio-refresh" '+(phoneAudioBusy?"disabled":"")+'>Refresh devices</button></div>'+(phoneAudioResult?'<small role="status">'+esc(phoneAudioResult)+'</small>':"")+'<small class="muted">'+(active?"Sending packets does not guarantee the other person can hear you.":"Speak during the local test. No audio is recorded or uploaded.")+'</small></div>':"")+'</section>'
}
async function phoneAudioAction(action,value){
 if(phoneAudioBusy)return;phoneAudioBusy=true;const uid=state?.user?.id,active=phoneSnapshot().call?.state==="active";
 if(action==="test")phoneAudioResult="Speak now for 3 seconds…";else if(action==="repair"||action==="select")phoneAudioResult="Updating microphone…";syncDialer();
 try{const controller=await ensurePhone();
  if(action==="select"){await controller.selectMicrophone(value);saveMicPreference({selected:value,verified:false});phoneMicHealth={kind:"unknown",text:"Microphone changed · test once"};phoneAudioResult=active?"Microphone changed. Ask the caller to confirm.":"Microphone selected. Test before calling."}
  if(action==="repair"){await controller.repairMicrophone();phoneAudioResult="Microphone reconnected. Ask the caller to confirm."}
  if(action==="test"){const result=await controller.testMicrophone();if(result.detected)rememberMicSignal(result);else{saveMicPreference({selected:controller.selectedMicrophone(),verified:false});phoneMicHealth={kind:"unknown",text:"No clear sound detected · test again"}}phoneAudioResult=result.detected?"Sound detected — "+result.label:"No clear sound detected. Check Windows microphone input, unmute, or choose another microphone."}
  phoneAudioDevices=await controller.microphones();
 }catch(e){phoneAudioResult=e.message||"Microphone unavailable.";if(/permission blocked|unavailable|no live microphone|allow microphone/i.test(phoneAudioResult))phoneMicHealth={kind:"problem",text:phoneAudioResult};toast(phoneAudioResult,true)}finally{phoneAudioBusy=false;if(state?.user?.id===uid){syncDialer();void refreshMicAvailability();void updatePhoneAudioStats()}}
}
function syncDialer(){
 updateThreadDialerButtons();
 if(!dialPanel)return;
 if(!state||solicitorPortal&&!portalAllowed()){clearTimeout(dialClosingTimer);dialClosingTimer=null;dialPanel.innerHTML="";return}
 if(!dialPanelOpen){if(dialClosingTimer===null)dialPanel.innerHTML="";return}
 const previous=$(".floating-dialer",dialPanel),entering=!previous||dialClosingTimer!==null;
 const focused=previous?.contains(document.activeElement)&&document.activeElement?.classList.contains("dial-contact-input")?document.activeElement:null;
 const caret=focused?[focused.selectionStart,focused.selectionEnd]:null;
 const activeInput=previous?.contains(document.activeElement)&&document.activeElement?.closest?.("#browser-outcome-form")?document.activeElement:null;
 const outcomeFocus=activeInput?.id?{id:activeInput.id,start:activeInput.selectionStart,end:activeInput.selectionEnd}:null;
 clearTimeout(dialClosingTimer);dialClosingTimer=null;
 const snap=phoneSnapshot(),live=snap.active?syncActiveBrowserDraft(snap):null,pending=!snap.active?pendingBrowserCalls[0]:null,label=phonePhaseLabel(snap.phase),statusAction=snap.phase==="registered"||snap.phase==="reconnecting"?"Disconnect Crazytel":"Connect Crazytel";
 const connectionStatus='<button type="button" class="dial-header-status '+esc(snap.phase)+'" data-action="phone-setup" title="'+esc(statusAction)+'" aria-label="'+esc(label+". "+statusAction)+'" '+(snap.active||snap.phase==="connecting"?"disabled":"")+'><span class="dial-header-dot" aria-hidden="true"></span><span role="status">'+esc(label)+'</span></button>';
 dialPanel.innerHTML='<section class="floating-dialer anchored-dialer '+(dialMinimized?"minimized":"")+(entering?" dial-entering":"")+'" role="region" aria-label="CRM quick dial"><header class="floating-dialer-header"><span class="floating-dialer-icon">'+ic("phone")+'</span><div><strong>Quick dial</strong>'+connectionStatus+'</div>'+dialHeaderTools()+'<button type="button" class="icon-btn" data-action="dial-minimize" aria-label="'+(dialMinimized?"Expand dialer":"Minimize dialer")+'" title="'+(dialMinimized?"Expand":"Minimize")+'">'+(dialMinimized?ic("chevron"):'<span class="dial-minus">−</span>')+'</button><button type="button" class="icon-btn" data-action="dial-close" title="Close dialer" aria-label="Close dialer">'+ic("close")+'</button></header>'+(dialMinimized?"":'<div class="floating-dialer-body">'+dialAustralianClock()+(phoneCallerOpen?callerIdMarkup():"")+(phoneAudioOpen?phoneAudioMarkup():"")+(pending?browserOutcomeCard(pending):snap.active?phoneStatusBlock()+activeCallKeypad(snap):phoneStatusBlock()+(dialLaunched?'<div class="dial-handoff-note" role="status">'+ic("info")+(dialLaunched==="highlevel"?" HighLevel handoff. Place the call there, then log its outcome here.":" Dial request opened. Log the outcome after your call.")+'</div>':"")+dialControls(dialContact,dialValue,true))+'</div>')+'</section>';
 positionFloatingDialer();
 if(caret&&!snap.active&&!dialMinimized){const input=$(".dial-contact-input",dialPanel);if(input){input.focus({preventScroll:true});input.setSelectionRange(...caret)}}
 if(outcomeFocus&&!dialMinimized){const input=$("[id=\""+outcomeFocus.id+"\"]",dialPanel);if(input){input.focus({preventScroll:true});if(typeof input.setSelectionRange==="function"&&outcomeFocus.start!=null)input.setSelectionRange(outcomeFocus.start,outcomeFocus.end)}}
 if(snap.active)$$(".dial-controls",dialPanel).forEach(root=>$$("input,.dial-tile,.dial-clear,[data-action=dial-call],[data-action=dial-external],[data-action=dial-log],[data-action=dial-key]",root).forEach(el=>el.disabled=true))
}
function toggleGlobalDialer(){
 if(!state||busy)return;
 if(dialPanelOpen&&!dialMinimized){closeFloatingDialer();return}
 if(page==="conversations"&&selectedThread){dialer(selectedThread,person(selectedThread).phone||"");return}
 dialer()
}
function toggleThreadDialer(name,number){
 if(!state||busy)return;
 if(threadDialerExpanded(name)){closeFloatingDialer();return}
 dialer(name,number)
}
function dialer(name,number){
 if(busy||!state)return;
 if(overlay.innerHTML){dismissOverlay();if(overlay.innerHTML)return}
 if(name!==undefined&&!phoneSnapshot().active){dialContact=name;dialValue=number||"";dialLaunched=false}
 dialPanelOpen=true;dialMinimized=false;syncDialer();syncDialInputs();
 $(".dial-number-input",dialPanel)?.focus({preventScroll:true});
}
function dialSearchText(value){return String(value||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function dialSearchDigits(value){return String(value||"").replace(/\D/g,"")}
function dialNumberVariants(value){
 const p=dialSearchDigits(value);if(!p)return [];
 return [p,...(p.startsWith("61")?["0"+p.slice(2)]:p.startsWith("0")?["61"+p.slice(1)]:[])]
}
function dialContactMatches(query=""){
 const q=dialSearchText(query),digits=/^[+\d\s().-]+$/.test(q)?dialSearchDigits(q):"";
 const candidates=new Map();
 for(const [kind,label] of [["contacts","Contact"],["leads","Lead"]]){
  for(const record of d(kind)){
   const name=String(record.name||"").trim();if(!name)continue;
   const phone=String(record.phone||"").trim(),email=String(record.email||"").trim();
   const key=dialSearchText(name)+"|"+(dialNumberVariants(phone).sort()[0]||"");
   if(!candidates.has(key))candidates.set(key,{name,phone,email,label});
  }
 }
 const values=[...candidates.values()],withPhone=new Set(values.filter(c=>c.phone).map(c=>dialSearchText(c.name)));
 const all=values.filter(c=>c.phone||!withPhone.has(dialSearchText(c.name)));
 return all.map(c=>{const n=dialSearchText(c.name),email=dialSearchText(c.email),numbers=dialNumberVariants(c.phone);
 const rank=!q?1:n===q?6:n.startsWith(q)?5:digits&&numbers.some(v=>v.startsWith(digits))?4:n.includes(q)?3:digits&&numbers.some(v=>v.includes(digits))?2:email.includes(q)?1:0;
 return {...c,rank}
 }).filter(c=>c.rank>0).sort((a,b)=>b.rank-a.rank||Number(Boolean(b.phone))-Number(Boolean(a.phone))||a.name.localeCompare(b.name)).slice(0,8)
}
function closeDialContactResults(root){
 const field=root?.classList?.contains("dial-contact-field")?root:root?.closest?.(".dial-contact-field");if(!field)return;
 const input=$(".dial-contact-input",field),list=$(".dial-contact-results",field);
 if(list){list.hidden=true;list.innerHTML=""}
 if(input){input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant")}
}
function showDialContactResults(input){
 if(!state||!input||input.disabled||phoneSnapshot().active)return;
 const field=input.closest(".dial-contact-field"),list=field&&$(".dial-contact-results",field);if(!list)return;
 $$(".dial-contact-field").forEach(other=>{if(other!==field)closeDialContactResults(other)});
 const matches=dialContactMatches(input.value);
 list.innerHTML=matches.length?matches.map((c,i)=>'<button type="button" tabindex="-1" role="option" aria-selected="false" id="'+esc(list.id+"-"+i)+'" class="dial-contact-option" data-action="dial-contact-select" data-contact-name="'+esc(c.name)+'" data-contact-phone="'+esc(c.phone)+'">'+nameAvatar(c.name,"dial-contact-avatar")+'<span class="dial-contact-result-text"><strong>'+esc(c.name)+'</strong><small>'+esc(c.phone||c.email||"No phone recorded")+'</small></span><span class="dial-contact-kind">'+esc(c.label)+'</span></button>').join(""):'<div class="dial-contact-empty">No matching contacts</div>';
 list.hidden=false;input.setAttribute("aria-expanded","true");input.removeAttribute("aria-activedescendant")
}
function selectDialContact(option){
 if(!state||phoneSnapshot().active)return;
 const name=option.dataset.contactName,phone=option.dataset.contactPhone||"";if(!name)return;
 const root=dialRoot(option);
 dialContact=name;dialValue=phone;dialLaunched=false;syncDialInputs();
 $$(".dial-contact-field").forEach(closeDialContactResults);
 if(root)$(".dial-number-input",root)?.focus({preventScroll:true});
}
function dialContactKeydown(e){
 const input=e.target;if(!input?.classList?.contains("dial-contact-input"))return false;
 const field=input.closest(".dial-contact-field"),list=field&&$(".dial-contact-results",field);if(!list)return false;
 if(e.key==="Escape"&&!list.hidden){e.preventDefault();closeDialContactResults(field);return true}
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  e.preventDefault();if(list.hidden)showDialContactResults(input);
  const rows=$$(".dial-contact-option",list);if(!rows.length)return true;
  let i=rows.findIndex(row=>row.getAttribute("aria-selected")==="true");
  i=i<0?(e.key==="ArrowDown"?0:rows.length-1):(i+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length;
  rows.forEach((row,j)=>row.setAttribute("aria-selected",String(i===j)));
  input.setAttribute("aria-activedescendant",rows[i].id);rows[i].scrollIntoView({block:"nearest"});return true
 }
 if(e.key==="Enter"&&!list.hidden){
  const selected=$('[aria-selected="true"]',list)||$(".dial-contact-option",list);
  if(selected){e.preventDefault();selectDialContact(selected);return true}
 }
 return false
}
function dialRoot(el){return el?.closest(".dial-controls")||$(".dial-controls",dialPanel)||$(".dial-controls",app)}
function dialInput(el){const root=dialRoot(el);return root?$(".dial-number-input",root):null}
function dialNumber(el){return String(dialInput(el)?.value??dialValue).replace(/[^+0-9*#]/g,"")}
function dialName(el){const root=dialRoot(el);return (root?$(".dial-contact-input",root)?.value:dialContact)?.trim()||""}
function syncDialInputs(source=null){
 if(!state)return;
 $$(".dial-controls").forEach(root=>{
  const n=$(".dial-number-input",root),c=$(".dial-contact-input",root);
  if(n&&n!==source)n.value=dialValue;
  if(c&&c!==source)c.value=dialContact;
 });
}
function exportCSV(kind){
 const def=definitions[kind],rows=filtered(kind),fields=[...def.fields.map(f=>f.key),...(kind==="contacts"?["priority","last_activity"]:[]),"created","updated"];
 const safe=v=>{let s=String(v??"");if(/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const csv=[fields.map(safe).join(","),...rows.map(r=>fields.map(k=>safe(k==="last_activity"&&kind==="contacts"?(contactDirectoryActivity(r.name)[0]?.entry?.day||""):k==="stage"&&kind==="contacts"?contactStage(r):k==="priority"&&kind==="contacts"?normalizedPriority(threadAssigneeRecord({name:r.name,p:r})?.r.priority):r[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="Prevail-"+(kind==="contacts"?"leads":kind)+"-"+today()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("CSV export ready");
}
function newUser(){const firebase=state.authProvider==="firebase";const fields=[F("name","Full name","text",true),F("email","Email address","email",true),F("role","Role","select",true,["Owner","Solicitor","Staff"]),firebase?F("firebase_uid","Firebase user UID","text",true):F("password","Temporary password (14+ characters)","password",true)];openOverlay("Add team member","Only invite authorised staff.",'<div class="form-grid">'+fields.map(f=>field(f,f.key==="role"?"Staff":"")).join("")+'</div><div class="section-note">'+(firebase?"Create the user in Firebase Authentication first, then paste the exact UID and email. ":"")+'All active team members can access CRM records. Owners also manage users and settings.</div>',cancel()+submit("Add user"),true,true);$("#dialog-form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;setBusy(true);try{await api("users","POST",formObject(e.target));await refresh();closeOverlay();render();fetchOwnerData();directoryReady=false;toast("Team member created")}catch(e){errorMessage(e.message);setBusy(false)}})}
document.addEventListener("click",async e=>{
 if(notificationOpen&&!e.target.closest?.("#notification-panel,[data-action=notifications]"))closeNotifications();
 const assignmentTrigger=e.target.closest?.("button[data-thread-assignee]");if(assignmentTrigger){openThreadAssignmentMenu(assignmentTrigger);return}
 if(threadAssignmentMenu&&!e.target.closest?.("#thread-assignment-menu"))closeThreadAssignmentMenu();
 if(e.target.closest?.("#thread-assignment-menu"))return;
 if(annotationMenu&&e.target!==annotationMenu.input&&!e.target.closest?.("#annotation-command-popover,.annotation-command-trigger"))closeAnnotationCommands();
 const workflowTrigger=e.target.closest?.("button[data-contact-workflow],button[data-thread-priority],button[data-stage-picker]");
 if(workflowTrigger){openContactWorkflowMenu(workflowTrigger);return}
 if(contactWorkflowMenu&&!e.target.closest?.("#contact-workflow-menu"))closeContactWorkflowMenu();
 if(e.target.closest?.(".contact-workflow-control,#contact-workflow-menu,.contact-stage-control"))return;
 if(!e.target.closest(".dial-contact-field"))$$(".dial-contact-field").forEach(closeDialContactResults);
 handleDialerOutsideClick(e);
 const el=e.target.closest("[data-action]");if(!el){if(e.target.dataset.backdrop==="true")dismissOverlay();return}
 const {action,kind,id}=el.dataset;
 const taskMenu=el.closest?.(".followup-options");if(taskMenu?.matches?.(":popover-open"))taskMenu.hidePopover();
 const autoCtx=activeDirectoryAutosave(),fromDirectory=!!el.closest(".contact-directory-drawer");
 if(autoCtx&&["nav","close","contact-directory-open","contact-directory-conversation","new","edit","detail","related","dial-from","delete","search","account","help","notification-item","logout","top-add-contact","top-new-conversation","phone-setup","global-dialer-toggle","dialer"].includes(action)){
  if(action==="contact-directory-open"&&String(id)===autoCtx.id)return;
  if(!(await prepareDirectoryLeave(autoCtx)))return;
  const latest=state&&record("contacts",autoCtx.id);
  if(latest&&fromDirectory){
   if(el.dataset.name!==undefined)el.dataset.name=latest.name;
   if(el.dataset.phone!==undefined)el.dataset.phone=latest.phone||"";
   if(el.dataset.email!==undefined)el.dataset.email=latest.email||"";
   if(el.dataset.service!==undefined)el.dataset.service=latest.service||"";
  }
 }
 if(directoryDock()&&!fromDirectory&&["new","edit","detail","related","search","account","help","notification-item","logout","top-add-contact","top-new-conversation","phone-setup","global-dialer-toggle","dialer"].includes(action)){
  if(!discardDirectoryDock())return;
  closeOverlay();
 }
 if(fromDirectory&&["detail","edit","related","dial-from","contact-directory-conversation","delete"].includes(action)){
  e.preventDefault();if(busy)return;const f=$("#dialog-form",overlay);if(!autoCtx&&f?.dataset.dirty==="true"&&!confirm("Discard your unsaved contact changes?"))return;
  if(action==="dial-from")closeOverlay();
 }
 try{
 switch(action){
 case "note-image-open":{const r=record("conversations",id),src=(Array.isArray(r?.attachments)?r.attachments:[]).filter(noteImageSafe)[Number(el.dataset.index)];if(src)openOverlay("Note picture",r.contact,'<img class="note-image-full" src="'+esc(src)+'" alt="Note picture">',button("Close","close"),false,"record","image");break}
 case "ai-call-summary":await generateCallSummary(el);break;
 case "nav":if(workspacePage(el.dataset.page)===page){setMobileNavigation(false,true);break}navigate(el.dataset.page);break;
 case "desk-queue":deskQueue=el.dataset.queue;$("#desk-queue-list").innerHTML=deskQueueContent(page==="solicitor-tasks");break;
 case "portal-new":if(solicitorPortal&&!busy&&discardDesk()){deskMode=el.dataset.mode;navigate("solicitor-desk")}break;
 case "desk-mode":if(!busy&&discardDesk()){deskMode=el.dataset.mode;renderView()}break;
 case "desk-reset":if(!busy&&discardDesk())renderView();break;
 case "task-history-focus":$("#task-history")?.focus({preventScroll:true});$("#task-history")?.scrollIntoView({block:"nearest",behavior:"smooth"});break;
 case "followup-done":followupActionDialog(kind,id,"done",el);break;
 case "followup-options":showFollowupOptions(el);break;
 case "followup-clear-date":followupActionDialog(kind,id,"clear-date",el);break;
 case "followup-dismiss":followupActionDialog(kind,id,"dismiss",el);break;
 case "followup-reschedule":followupActionDialog(kind,id,"reschedule",el);break;
 case "my-work-lead-tab":{
  const key=el.dataset.value;if(page!=="my-work"||!LEAD_TABS.some(([,value])=>key===value))break;
  myWorkLeadTab=key;const panel=$(".my-work-leads"),list=panel?.querySelector(".my-work-scroll");
  if(list){list.innerHTML=myWorkLeadList(d("leads").filter(assignedToMe));list.scrollTop=0}
  if(panel)for(const b of panel.querySelectorAll('[data-action="my-work-lead-tab"]')){const active=b.dataset.value===key;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))}
  break
 }
 case "overview-calls-today":filters.calls={query:"",status:"",quick:"Today"};pages.calls=0;navigate("call-history");break;
 case "overview-task-open":{followupScope=state.user.role==="Owner"?"all":"mine";followupTab=el.dataset.value==="completed"?"all":el.dataset.value||"all";navigate("my-work");if(el.dataset.value==="completed")$("#task-history")?.scrollIntoView({block:"nearest",behavior:"smooth"});break;}
 case "followup-filter":followupTab=el.dataset.value;renderView();break;
 case "followup-scope":followupScope=el.dataset.value==="mine"?"mine":"all";followupTab="all";renderView();break;
 case "refresh-work":await refreshWork(true);break;
 case "work-task-state":await changeConversationTask(id,el.dataset.status,el);break;
 case "help":openOverlay("Workspace help","Prevail CRM",'<div class="section-note">Use Leads to manage contacts and enquiries, Conversations to log communication, and the Quick dial button to dial from any page. Connect your approved Crazytel Hybrid WebRTC trunk for browser calls. Live messaging providers are not connected.</div>',button("Close","close"),false,true);break;
 case "quick-filter":filters[kind]={...currentFilter(kind),quick:el.dataset.value,status:""};pages[kind]=0;renderView();break;
 case "stage-overview":filters.contacts={query:"",status:"",quick:el.dataset.stage};pages.contacts=0;navigate("leads");break;
 case "work-open-conversation":navigate("conversations",{name:el.dataset.name});break;
 case "task-open-conversation":openTaskConversation(id);break;
 case "thread-task-page":{const t=record("tasks",id);if(t&&t.contact===selectedThread){focusedConversationTask=id;refreshConversationTaskPanel();$(".thread-task-card")?.focus({preventScroll:true})}break;}
 case "thread-task-toggle":toggleConversationTaskPanel();break;
 case "thread-task-history":toggleConversationTaskPanel(true);break;
 case "conversation-task-state":await changeConversationTask(id,el.dataset.status,el);break;
 case "select-thread":if(el.dataset.name!==selectedThread&&!discardIntakeWorkspace())break;focusedConversationTask="";if(el.dataset.name!==selectedThread){profileSectionsOpen.clear();for(const section of defaultProfileSections)profileSectionsOpen.add(section)}selectedThread=el.dataset.name;threadComposeMode="Note";threadMobileOpen=true;markConversationNotificationsRead(selectedThread);markTaskNotificationsRead(selectedThread);renderView();break;
 case "thread-back":if(busy||!discardIntakeWorkspace())break;clearInboxSelection();renderView();break;
 case "inbox-rail-toggle":inboxRailCollapsed=!inboxRailCollapsed;try{localStorage.setItem("prevail-inbox-rail-v2",inboxRailCollapsed?"collapsed":"expanded")}catch{}refreshThreadInbox();bindConversationResizers();break;
 case "inbox-status":switchInboxStatus(el.dataset.status);break;
 case "thread-channel":if(busy||!discardIntakeWorkspace())break;clearInboxSelection();threadChannel=el.dataset.channel;renderView();resetInboxScroll();break;
 case "thread-tags":editThreadTags(kind,id);break;
 case "intake-open":openIntakeWorkspace(el.dataset.name||selectedThread,id||"");break;
 case "intake-new":openIntakeWorkspace(el.dataset.name||selectedThread,"",true);break;
 case "intake-back":backFromIntakeWorkspace();break;
 case "profile-inline-cancel":cancelInlineProfile(kind,id);break;
 case "copy-contact-email":await copyContactEmail(el.closest(".contact-directory-drawer")?activeDirectoryAutosave()?.form.elements.namedItem("email")?.value:el.closest(".contact-detail-row")?.querySelector('input[name="email"]')?.value??el.dataset.email,el);break;
 case "thread-dialer-toggle":{const name=el.dataset.name||"";toggleThreadDialer(name,el.dataset.phone||person(name).phone||"");break}
 case "dial-from":{const name=el.dataset.name||"";dialer(name,el.dataset.phone||person(name).phone||"");break}
 case "sidebar-toggle":toggleAdminSidebar();break;
 case "owner-sidebar-toggle":toggleOwnerSidebar();break;
 case "mobile-open":setMobileNavigation(true);break;
 case "mobile-close":setMobileNavigation(false,true);break;
 case "close":dismissOverlay(true);break;
 case "new":editor(kind,null,{...(el.dataset.status?{status:el.dataset.status}:{}),...(el.dataset.date?{date:el.dataset.date}:{}),...(el.dataset.time?{time:el.dataset.time}:{})});break;
 case "edit":editor(kind,id);break;
 case "annotation-commands":toggleAnnotationCommands(el);break;
 case "contact-autosave-retry":await flushDirectoryAutosave(activeDirectoryAutosave(),true);break;
 case "contact-directory-open":openContactDirectoryProfile(id);break;
 case "contact-directory-conversation":{const r=record("contacts",id);if(!r)break;navigate("conversations",{name:r.name});break}
 case "review-duplicates":await reviewDuplicates();break;
 case "detail":detail(kind,id);break;
 case "delete":{
 const ok=confirm("Delete this record permanently? This cannot be undone.");if(!ok)return;
 await api("records/"+kind+"/"+id,"DELETE");await refresh();closeOverlay();render();toast("Record deleted");break}
 case "quick-followup-task":{const name=el.dataset.name,last=latestContactCall(name),p=person(name),callback=last?.followup_status==="Need follow-up"||!!last?.next_followup;editor("tasks",null,{contact:name,title:callback?"Return callback":"Follow up with "+name,notes:last?.status?"Previous call outcome: "+last.status:"",date:last?.next_followup||today(),assigned:p.assigned||state.user.name,priority:PRIORITIES.includes(p.priority)?p.priority:"Normal",status:"To do"});break;}
 case "related":{const n=el.dataset.name;editor(kind,null,{...(kind==="contacts"?{name:n}:{contact:n}),...(el.dataset.phone?{phone:el.dataset.phone}:{}),...(el.dataset.email?{[kind==="conversations"?"recipient":"email"]:el.dataset.email}:{}),...(el.dataset.service?{service:el.dataset.service}:{})});break}
 case "pager":pages[kind]=(pages[kind]||0)+Number(el.dataset.step);renderResults(kind);break;
 case "lead-view":leadView=el.dataset.view;renderView();break;
 case "cal-view":calendarView=el.dataset.view;renderView();break;
 case "cal-filter":if(["all","overdue"].includes(el.dataset.value)||Object.hasOwn(calendarTypes,el.dataset.value)){calendarTypeFilter=el.dataset.value;renderView()}break;
 case "cal-completed":calendarShowCompleted=!calendarShowCompleted;if(!calendarShowCompleted&&calendarTypeFilter==="completed")calendarTypeFilter="all";renderView();break;
 case "cal-day":month=new Date(el.dataset.date+"T12:00:00");calendarView="day";renderView();break;
 case "cal-open":openCalendarItem(kind,id);break;
 case "cal-prev":month=calendarView==="week"?dateShift(month,-7):calendarView==="day"?dateShift(month,-1):new Date(month.getFullYear(),month.getMonth()-1,1);renderView();break;
 case "cal-next":month=calendarView==="week"?dateShift(month,7):calendarView==="day"?dateShift(month,1):new Date(month.getFullYear(),month.getMonth()+1,1);renderView();break;
 case "cal-today":month=new Date(today()+"T12:00:00");renderView();break;
 case "owner-data-retry":if(state.user.role==="Owner"){ownerDataError="";renderView();void fetchOwnerData()}break;
 case "settings-tab":settingsTab=el.dataset.tab;if(["team","roles","audit"].includes(settingsTab)){navigate("team")}else if(settingsTab==="integrations"){navigate("integrations")}else {page="settings";navActive();renderView();history.replaceState(null,"","#settings");if(settingsTab==="audit")fetchOwnerData()}break;
 case "account":settingsTab="account";navigate("settings");break;
 case "new-user":newUser();break;
 case "firebase-reset":if(confirm("Send a password reset email to "+state.user.email+"?")){await api("reset-password","POST",{});toast("Password reset email requested")};break;
 case "role-permission-toggle":{const role=el.dataset.role,key=el.dataset.key,value=el.dataset.value==="true";if(state.user.role!=="Owner"||rolePermissionSaving||el.disabled||!["Solicitor","Staff"].includes(role)||!["readRecords","createRecords","editRecords"].includes(key))break;if(!state.rolePolicyAvailable){if(rolePolicyDraftUid!==state.user.id||!rolePolicyDraft){rolePolicyDraft=JSON.parse(JSON.stringify(state.rolePolicy));rolePolicyDraftUid=state.user.id}rolePolicyDraft[role][key]=value;renderView();toast("Preview only. Publish Firebase rules to save.");break}if(!confirm((value?"Enable":"Disable")+" "+key+" for every "+role+" account?"))break;rolePermissionSaving=true;const uid=state.user.id;renderView();try{const data=await api("role-permissions","PUT",{role,key,value});if(state?.user?.id===uid){Object.assign(state,data);toast("Role permissions saved")}}finally{rolePermissionSaving=false;if(state?.user?.id===uid&&page==="team")renderView()}break}
 case "toggle-user":{const target=(state.users||[]).find(u=>String(u.id)===String(id)),active=Number(el.dataset.active)===1;if(!target||target.id===state.user.id||state.user.role!=="Owner"||el.disabled)break;if(confirm((active?"Enable":"Disable")+" workspace access for "+target.name+"?")){el.disabled=true;try{await api("users/"+id,"PUT",{active:Number(active)});target.active=active;renderView();directoryReady=false;toast(active?"Workspace access enabled":"Workspace access disabled")}finally{if(el.isConnected)el.disabled=false}}break}
 case "search":globalSearch();break;
 case "notifications":notifications();break;
 case "notification-filter":notificationFilter=el.dataset.value==="unread"?"unread":"all";updateNotificationUI();break;
 case "notification-read-all":markAllNotificationsRead();break;
 case "notification-close":closeNotifications(true);break;
 case "notification-retry":await pollNotifications(true);break;
 case "notification-item":await openNotificationItem(el.dataset.key);break;
 case "top-add-contact":{if(busy)break;const p=page==="conversations"&&selectedThread?person(selectedThread):null;editor("contacts",null,p&&!p.id?{name:p.name,phone:p.phone||"",email:p.email||""}:{});break}
 case "top-new-conversation":{if(busy)break;const p=page==="conversations"&&selectedThread?person(selectedThread):null;editor("conversations",null,p?{contact:p.name,recipient:p.email||""}:{});break}
 case "global-dialer-toggle":toggleGlobalDialer();break;
 case "dialer":dialer();break;
 case "dial-minimize":dialMinimized=!dialMinimized;syncDialer();break;
 case "dial-close":closeFloatingDialer();break;
 case "dial-contact-select":selectDialContact(el);break;
 case "dial-provider":{if(phoneSnapshot().active)break;try{localStorage.setItem(highLevelKey()+":provider",el.dataset.provider)}catch{toast("Unable to save provider preference.",true);break}render();syncDialer();break}
 case "dial-key":{let n=dialInput(el);if(!n)break;const key=el.dataset.key;keypadTone(key);n.value=key==="⌫"?n.value.slice(0,-1):key==="+"?(n.value.startsWith("+")?n.value:"+"+n.value):n.value+key;dialValue=n.value;dialLaunched=false;syncDialInputs(n);break}
 case "phone-setup":phoneSetup();break;
 case "caller-id-check":showCallerIdCheck();break;
 case "phone-forget":await forgetPhoneDevice();break;
 case "phone-caller-toggle":{const show=dialMinimized||!phoneCallerOpen;dialMinimized=false;phoneCallerOpen=show;phoneAudioOpen=false;syncDialer();break}
 case "phone-audio-toggle":{const show=dialMinimized||!phoneAudioOpen;dialMinimized=false;phoneAudioOpen=show;phoneCallerOpen=false;syncDialer();if(show)await phoneAudioAction("refresh");break}
 case "phone-audio-refresh":await phoneAudioAction("refresh");break;
 case "phone-audio-test":await phoneAudioAction("test");break;
 case "phone-audio-repair":await phoneAudioAction("repair");break;
 case "phone-answer":if(phoneAudioBusy){toast("Finish the microphone test first.",true);break}await phoneController?.answer();break;
 case "phone-hangup":await phoneController?.hangup();break;
 case "phone-mute":phoneController?.toggleMute();break;
 case "phone-dtmf":if(phoneController&&phoneSnapshot().call?.state==="active"){try{keypadTone(el.dataset.key);await phoneController.sendDTMF(el.dataset.key)}catch(err){toast(err.message||"Unable to send phone menu digit.",true)}}break;
 case "phone-draft-open":openBrowserDraft(el.dataset.key);break;
 case "browser-clear":closeFloatingDialer();break;
 case "phone-outcome-later":e.preventDefault();deferBrowserOutcome(el);break;
 case "browser-log":captureBrowserOutcome(phoneSnapshot());dialPanelOpen=true;dialMinimized=false;syncDialer();break;
 case "dial-call":if(preferredDialProvider()==="highlevel"){await launchHighLevelDial(el);break}if(phoneAudioBusy){toast("Finish the microphone test first.",true);break}{if(phoneSnapshot().active)break;if(pendingBrowserCalls.length){dialPanelOpen=true;dialMinimized=false;syncDialer();toast("Save the previous call outcome first.");break}if(phoneSnapshot().phase==="reconnecting"){toast("Crazytel is reconnecting automatically. Please wait.");break}if(phoneSnapshot().phase!=="registered"){phoneSetup();break}
  let n=dialNumber(el);if(!/^\+?[0-9]{6,20}$/.test(n))throw new Error("Enter a valid phone number (6–20 digits; optional leading +).");
  const name=dialName(el);dialValue=n;dialContact=name;dialLaunched=false;dialPanelOpen=true;dialMinimized=false;syncDialInputs();await phoneController.dial(n,name);break}
 case "ghl-config":configureHighLevel();break;
 case "ghl-open":window.open(highLevelUrl(),"_blank","noopener,noreferrer");break;
 case "dial-highlevel":await launchHighLevelDial(el);break;
 case "dial-external":{if(phoneSnapshot().active)break;let n=dialNumber(el);if(!/^\+?[0-9]{6,20}$/.test(n))throw new Error("Enter a valid phone number (6–20 digits; optional leading +).");dialValue=n;dialContact=dialName(el);syncDialInputs();if(!confirm("Open your installed business calling app for "+n+"? Check private caller ID there."))return;dialLaunched=true;if(dialPanelOpen)syncDialer();window.location.href="tel:"+n;break}
 case "dial-log":{let n=dialNumber(el),name=dialName(el);dialValue=n;dialContact=name;syncDialInputs();editor("calls",null,{contact:name,phone:n});break}
 case "export":exportCSV(kind);break;
 case "toggle-task":{
 const r=record("tasks",id);if(!r)break;await changeConversationTask(id,doneTask(r)?"To do":"Completed",el);break}
 case "send-email":{
 if(busy)return;const form=$("#dialog-form");if(!form.reportValidity())return;const p=formObject(form);if(p.channel!=="Email"||p.direction!=="Outbound")throw new Error("Select an outbound email.");if(!confirm("Send this email now to "+p.recipient+"?"))return;setBusy(true);
 try{await api("send-email","POST",p);await refresh();closeOverlay();render();toast("Email accepted by SMTP server")}catch(e){errorMessage(e.message);setBusy(false)}break}
 case "logout":if(busy||browserOutcomeSaving||pendingBrowserCalls.some(x=>x.summaryWorking)||!discardDesk()||!discardIntakeWorkspace())break;if([...noteImageDrafts.values()].some(x=>x.length)&&!confirm("Discard unsaved note pictures?"))break;if(pendingBrowserCalls.length&&!confirm("You have unsaved call outcomes. Sign out without saving them?"))break;if(phoneSnapshot().active&&!confirm("Signing out will end your browser call. Continue?"))break;{const uid=state.user.id;cancelPhoneRestore();await phoneController?.disconnect();try{await (await phoneDeviceVault()).forgetPhone(uid)}catch{toast("Could not clear saved phone data. Clear this site’s browser data on shared devices.",true)}await api("logout","POST",{});}inboxComposerDrafts.clear();noteImageDrafts.clear();noteImageWorking.clear();inlineProfileDrafts.clear();for(const timer of profileAutoTimers.values())clearTimeout(timer);profileAutoTimers.clear();profileCommittedFields.clear();profileSaveFailures.clear();profileSectionsOpen.clear();for(const section of defaultProfileSections)profileSectionsOpen.add(section);intakeWorkspace=null;directoryReady=false;directoryLoading=false;lastWorkRefresh=0;workTab="open";followupTab="all";followupScope="";deskMode="lead";deskQueue="open";selectedThread="";threadQuery="";threadComposeMode="Note";threadChannel="All";threadMobileOpen=false;dialValue="";dialContact="";filters={};pages={};const demo=state.demo;state=null;page="dashboard";history.replaceState(null,"",location.pathname);renderLogin(demo);break;
 case "retry-workspace":{if(loginBusy||el.disabled)break;loginBusy=true;loginAlert("");el.disabled=true;el.textContent="Loading workspace…";try{await loadWorkspace();startWorkspace()}catch(err){loginBusy=false;const cfg=await api("public-config");renderLogin(cfg.demo,"",cfg.hasSession,err)}finally{loginBusy=false}break}
 case "switch-login-account":{if(loginBusy)break;loginBusy=true;try{await api("logout","POST",{});renderLogin()}catch(err){loginBusy=false;loginAlert(err)}finally{loginBusy=false}break}
 case "show-password":{const p=$("#login-password");p.type=p.type==="password"?"text":"password";break}
 case "fill-demo":$("#login-email").value="owner@prevail.demo";$("#login-password").value="PrevailDemo!2026";break;
 }
 }catch(err){errorMessage(err.message)}
});
document.addEventListener("invalid",e=>{if(e.target.matches?.("select[data-stage-native]")){const trigger=e.target.closest(".stage-picker")?.querySelector("button[data-stage-picker]");if(trigger){e.preventDefault();trigger.focus({preventScroll:true});trigger.setAttribute("aria-invalid","true");toast("Choose a stage.",true)}}},true);
document.addEventListener("submit",e=>{if(e.target.id==="browser-outcome-form"){e.preventDefault();void saveBrowserOutcome(e.target)}else if(e.target.hasAttribute?.("data-inline-profile")){e.preventDefault();void saveInlineProfile(e.target)}else if(e.target.id==="inline-intake-form"){e.preventDefault();void saveInlineIntake(e.target)}});
document.addEventListener("input",e=>{if(e.target.closest?.('[data-autosave="true"]'))return;if(updateBrowserOutcomeDraft(e.target)||updateInlineProfileDraft(e.target)||updateIntakeDraft(e.target))return;const dirty=e.target.closest("#dialog-form,#desk-form");if(dirty)dirty.dataset.dirty="true";if(!state)return;if(e.target.id==="thread-query"){threadQuery=e.target.value;refreshThreadInbox(true);return}if(e.target.classList.contains("dial-number-input")){if(e.inputType==="insertText"&&typeof e.data==="string")keypadTone(e.data);dialValue=e.target.value;dialLaunched=false;syncDialInputs(e.target);return}if(e.target.classList.contains("dial-contact-input")){const old=dialContact;dialContact=e.target.value;if(old!==dialContact&&dialContactMatches(old).some(c=>c.name===old&&c.phone===dialValue))dialValue="";dialLaunched=false;syncDialInputs(e.target);showDialContactResults(e.target);return}let k=e.target.dataset.filter;if(k){filters[k]={...currentFilter(k),query:e.target.value};pages[k]=0;renderResults(k)}});
document.addEventListener("change",async e=>{if(e.target.id==="phone-microphone-select"){await phoneAudioAction("select",e.target.value);return}if(e.target.dataset?.threadAssignee){await changeThreadAssignment(e.target);return}if(e.target.dataset?.contactStage){await changeContactStage(e.target);return}if(e.target.dataset?.contactWorkflow){await changeContactWorkflow(e.target);return}if(e.target.closest?.('[data-autosave="true"]'))return;if(updateBrowserOutcomeDraft(e.target)||updateInlineProfileDraft(e.target,true)||updateIntakeDraft(e.target))return;const dirty=e.target.closest("#dialog-form,#desk-form");if(dirty)dirty.dataset.dirty="true";if(!state)return;if(e.target.id==="report-range"){reportDays=Number(e.target.value)||30;renderView();return}if(e.target.id==="thread-filter"){if(busy||!discardIntakeWorkspace()){e.target.value=threadChannel;return}clearInboxSelection();threadChannel=e.target.value;renderView();resetInboxScroll();return}if(e.target.id==="thread-sort"){threadSort=e.target.value;refreshThreadInbox(true);return}if(e.target.dataset.threadStatus){const el=e.target,k=el.dataset.threadStatus,r=record(k,el.dataset.recordId);if(!r)return;el.disabled=true;syncStagePicker(el);try{await api("records/"+k+"/"+r.id,"PUT",{...r,[el.dataset.statusKey]:el.value});await refresh();render();toast("Status updated")}catch(err){el.value=r[el.dataset.statusKey];el.disabled=false;syncStagePicker(el);toast(err.message,true)}return}let k=e.target.dataset.filterStatus;if(k){filters[k]={...currentFilter(k),status:e.target.value,...(k==="contacts"&&e.target.value?{quick:"All"}:{})};pages[k]=0;if(k==="contacts")renderView();else renderResults(k)}});
document.addEventListener("focusin",e=>{if(e.target.classList?.contains("dial-contact-input"))showDialContactResults(e.target);else if(!e.target.closest(".dial-contact-field"))$$(".dial-contact-field").forEach(closeDialContactResults)});
document.addEventListener("pointerdown",e=>{if(e.target.closest(".dial-contact-option"))e.preventDefault()});
document.addEventListener("keydown",e=>{if(directoryColumnKeydown(e)||threadAssignmentKeydown(e)||contactWorkflowKeydown(e)||annotationCommandKeydown(e)||dialContactKeydown(e))return;if(e.key==="Escape"&&notificationOpen){closeNotifications(true);e.preventDefault();return}if(e.key==="Escape"){if(overlay.innerHTML)dismissOverlay(true);else setMobileNavigation(false,true)}if(e.key==="Tab"&&overlay.innerHTML&&!directoryDock()&&!$(".directory-dock.is-closing",overlay)){const nodes=$$('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]',overlay).filter(x=>x.offsetParent!==null);if(nodes.length){const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}if(state&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(activeDirectoryAutosave()){const ctx=activeDirectoryAutosave();void prepareDirectoryLeave(ctx).then(ok=>{if(ok&&activeDirectoryAutosave()===ctx){closeOverlay();globalSearch()}})}else if(directoryDock()){if(discardDirectoryDock()){closeOverlay();globalSearch()}}else if(!overlay.innerHTML)globalSearch()}if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("day")){e.preventDefault();e.target.click()}});
document.addEventListener("pointerdown",beginDirectoryColumnResize);
document.addEventListener("pointermove",moveDirectoryColumnResize);
document.addEventListener("pointerup",e=>finishDirectoryColumnResize(e,true));
document.addEventListener("pointercancel",e=>finishDirectoryColumnResize(e,false));
document.addEventListener("dblclick",resetDirectoryColumns);
document.addEventListener("dragstart",e=>{const c=e.target.closest(".lead-card");if(c){dragId=c.dataset.id;e.dataTransfer.setData("text/plain",dragId);e.dataTransfer.effectAllowed="move"}});
document.addEventListener("dragover",e=>{const stage=e.target.closest(".stage");if(stage&&dragId){e.preventDefault();stage.classList.add("dragover")}});
document.addEventListener("dragleave",e=>{const stage=e.target.closest(".stage");if(stage&&!stage.contains(e.relatedTarget))stage.classList.remove("dragover")});
document.addEventListener("dragend",()=>{$$(".stage").forEach(s=>s.classList.remove("dragover"));dragId=null});
document.addEventListener("drop",async e=>{let stage=e.target.closest(".stage");if(!stage||!dragId)return;e.preventDefault();let id=dragId;dragId=null;$$(".stage").forEach(s=>s.classList.remove("dragover"));let r=record("leads",id);if(!r||r.status===stage.dataset.stage)return;try{await api("records/leads/"+id,"PUT",{...r,status:stage.dataset.stage});await refresh();render();toast("Lead moved to "+stage.dataset.stage)}catch(e){toast(e.message,true)}});
(async function init(){try{await loadWorkspace();startWorkspace()}catch(e){try{let cfg=await api("public-config");renderLogin(cfg.demo,cfg.ready===false?cfg.setup:"",cfg.hasSession,e.status===401&&!cfg.hasSession?null:e)}catch(e){app.innerHTML='<div class="boot"><img class="boot-logo" src="'+esc(ASSET_ROOT+"assets/prevail-logo.webp")+'" alt="Prevail Family Law"><div>Unable to connect to the CRM server.</div><div>Check your Firebase configuration, network connection and published Firestore rules.</div></div>'}}})();

window.addEventListener("focus",()=>{if(["dashboard","my-work","appointments","solicitor-overview","solicitor-desk","solicitor-leads","solicitor-tasks"].includes(page))refreshWork()});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&["dashboard","my-work","appointments","solicitor-overview","solicitor-desk","solicitor-leads","solicitor-tasks"].includes(page))refreshWork()});

window.addEventListener("online",()=>{phoneController?.networkChanged();if(state&&!phoneAutoPaused()&&phoneAutoStatus==="unavailable")void restorePhoneConnection()});
window.addEventListener("offline",()=>phoneController?.networkChanged());
window.addEventListener("resize",positionFloatingDialer,{passive:true});
 window.addEventListener("resize",positionAnnotationCommands,{passive:true});
 window.addEventListener("resize",positionContactWorkflowMenu,{passive:true});
 window.addEventListener("resize",positionThreadAssignmentMenu,{passive:true});
 window.addEventListener("scroll",positionThreadAssignmentMenu,{capture:true,passive:true});
 window.addEventListener("scroll",positionContactWorkflowMenu,{capture:true,passive:true});
 window.addEventListener("scroll",positionAnnotationCommands,{capture:true,passive:true});
window.addEventListener("scroll",positionFloatingDialer,{passive:true});
window.setInterval?.(refreshDirectoryActivityLabels,30000);
window.setInterval?.(()=>void maybeSendDailyReport(),60000);
window.addEventListener("focus",()=>void maybeSendDailyReport());
window.setInterval?.(()=>{if(state&&["dashboard","my-work","appointments","solicitor-overview","solicitor-leads","solicitor-tasks"].includes(page)&&document.visibilityState==="visible"&&!notificationOpen)void refreshWork()},300000);
window.setInterval?.(()=>void pollNotifications(),45000);
window.setInterval?.(()=>{if(document.visibilityState==="visible"&&page==="automation-chat")void refreshTeamMessages()},5000);
window.addEventListener("focus",()=>void pollNotifications());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void pollNotifications()});
window.addEventListener("resize",positionNotifications,{passive:true});
window.addEventListener("storage",e=>{if(!notificationUid||e.key!==notificationStorageKey(notificationUid))return;try{const saved=JSON.parse(e.newValue||"[]");if(Array.isArray(saved)){notificationRead=new Set(saved.filter(x=>typeof x==="string").slice(-500));updateNotificationUI()}}catch{}});
window.setInterval?.(refreshDialAustralianClocks,1000);
window.addEventListener("beforeunload",e=>{if(phoneSnapshot().active||pendingBrowserCalls.length||[...noteImageDrafts.values()].some(x=>x.length)||intakeWorkspace?.dirty||directoryAutosavePending(activeDirectoryAutosave())||directoryDock()&&$("#dialog-form",overlay)?.dataset.dirty==="true"){e.preventDefault();e.returnValue=""}});
