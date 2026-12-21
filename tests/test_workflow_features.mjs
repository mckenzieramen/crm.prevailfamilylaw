import assert from "node:assert/strict";
import {dailyReportDay,dailyActivityText,leadUpdateRef,parseLeadReply} from "../static/workflow.js";
import {firebaseConfig} from "../static/firebase-config.js";
import {encodeFields} from "../static/firebase-rest.js";
import {onRequest} from "../functions/api/firebase/[[route]].js";
assert.equal(dailyReportDay(new Date("2026-12-21T06:29:59Z")),"2026-12-18"); // Monday, 17:29 Sydney
assert.equal(dailyReportDay(new Date("2026-12-21T06:30:00Z")),"2026-12-21");
assert.equal(dailyReportDay(new Date("2026-12-20T09:00:00Z")),"2026-12-18");
const text=dailyActivityText({calls:[{author_uid:"cliff",date:"2026-12-21",direction:"Outbound",status:"Answered",contact:"A",followup_status:"Need follow-up"},{author_uid:"other",date:"2026-12-21",direction:"Outbound",status:"Answered",contact:"B"},{author_uid:"cliff",date:"2026-12-21",direction:"Outbound",status:"No answer",contact:"A"}],leads:[{name:"A"}],conversations:[],tasks:[{assigned_uid:"cliff",status:"To do"}],appointments:[{created:"2026-12-21T01:00:00Z",status:"Confirmed"}]},{id:"cliff",name:"Cliff"},"2026-12-21",new Date("2026-12-21T08:00:00Z"));
assert.match(text,/Calls logged: 2/);assert.match(text,/Unique leads attempted: 1 · Reached: 1/);assert.match(text,/New consultations booked \(firm-wide\): 1/);
assert.deepEqual(leadUpdateRef({id:"lead-update-123",text:"Called by Cliff Jandee:\nLead: Client A\nResult: Answered"}),{id:"lead-update-123",name:"Client A"});
assert.equal(parseLeadReply({id:"lead-reply-123",text:"Lead reply to lead-update-123\nLead: Client A\nPlease follow up."}).text,"Please follow up.");
const origin="https://crm-prevailfamilylaw.pages.dev",email="cliffjandee@prevailfamilylaw.com.au",now=Math.floor(Date.now()/1000);
const token="jwt."+Buffer.from(JSON.stringify({sub:"cliff",email,aud:firebaseConfig.projectId,iss:"https://securetoken.google.com/"+firebaseConfig.projectId,exp:now+1800,auth_time:now-60})).toString("base64url")+".signature";
let modelCalls=0;
globalThis.fetch=async (url,opts)=>{
 const dest=new URL(url);
 if(dest.hostname==="identitytoolkit.googleapis.com")return Response.json({users:[{localId:"cliff",email}]});
 if(dest.hostname==="firestore.googleapis.com")return Response.json({fields:encodeFields({Active:true,Email:email})});
 assert.equal(dest.hostname,"api.openai.com");modelCalls++;
 const p=JSON.parse(opts.body);assert.equal(p.store,false);
 assert.ok(!p.input[1].content.includes("someone@example.com"));assert.ok(!p.input[1].content.includes("0412345678"));assert.match(p.input[1].content,/Client requested a callback/);
 return Response.json({status:"completed",output:[{content:[{type:"output_text",text:"Client requested a callback."}]}]});
};
const enabled={OPENAI_API_KEY:"test-key",OPENAI_CALL_SUMMARY_ENABLED:"true"};
const req=(body,env=enabled,auth=true)=>onRequest({request:new Request(origin+"/api/firebase/ai-call-summary",{method:"POST",headers:{Origin:origin,...(auth?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body)}),env});
const notes="Client requested a callback. someone@example.com 0412345678";
assert.equal((await req({notes,consent:true},enabled,false)).status,401);
assert.equal((await req({notes,consent:false})).status,400);
assert.equal((await req({notes,consent:true,contact:"private"})).status,400);
assert.equal((await req({notes,consent:true},{OPENAI_API_KEY:"test-key"})).status,503);
assert.equal(modelCalls,0);
const result=await req({notes,consent:true});assert.equal(result.status,200);assert.deepEqual(await result.json(),{summary:"Client requested a callback."});assert.equal(modelCalls,1);
console.log("PASS: Sydney business-day cutoff, activity counts, reply references and explicitly authorised AI draft endpoint (notes-only, redaction, activation, no provider retention).");
import fs from "node:fs";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../static/app.js",import.meta.url),"utf8").split("(async function init()")[0];
const node={innerHTML:"",addEventListener(){},classList:{remove(){},add(){}}};
const context={console,Intl,Date,Set,Map,document:{querySelector(){return node},addEventListener(){},body:{style:{}}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},location:{hash:""},history:{replaceState(){}},window:{scrollTo(){}}};
vm.createContext(context);vm.runInContext(source,context);
const rendered=vm.runInContext(`state={user:{id:"cliff",name:"Cliff",email:"cliffjandee@prevailfamilylaw.com.au",role:"Owner"},settings:{},leads:[],contacts:[],calls:[],conversations:[],tasks:[]}; [threadComposer({name:"A"}),callSummaryMarkup({notes:"My notes",summary:"Draft",summaryConsent:true}),noteAttachmentMarkup({id:"n",attachments:["data:image/jpeg;base64,/9j/4AAQ","javascript:alert(1)"]}),teamLeadReplyInfo({id:"lead-reply-1",text:"Lead reply to lead-update-2\\nLead: A\\nReply text"}),dailyReportTarget(Date.parse("2026-12-21T06:30:00Z"))]`,context);
assert.match(rendered[0],/type="file".*id="note-picture-status" role="status" hidden/);
assert.doesNotMatch(rendered[0],/Paste or drag images here|>0\/3</);
assert.match(rendered[1],/Generate AI summary/);assert.match(rendered[1],/Draft/);
assert.match(rendered[2],/data:image\/jpeg/);assert.ok(!rendered[2].includes("javascript:"));
assert.equal(rendered[3].text,"Reply text");assert.equal(rendered[4],"2026-12-21");
console.log("PASS: note picture UI markup, call summary review control, safe JPEG rendering, lead replies and client-side Sydney report schedule.");

// Layout regression: the compact workspace never drops records, and both the
// attachment picker and labeled save action remain in the integrated editor.
const workspace=vm.runInContext(`
state.leads=Array.from({length:35},(_,i)=>({id:"lead"+i,name:"Client "+i,assigned_uid:"cliff",assigned:"Cliff",status:"New enquiry",service:"Family law enquiry",phone:"+61400000000",next_followup:today()}));
state.tasks=Array.from({length:30},(_,i)=>({id:"task"+i,title:"Follow-up "+i,assigned_uid:"cliff",assigned:"Cliff",assigned_by:"Team",status:i<13?"Completed":"To do",priority:"Medium",date:today()}));
[myWorkPage(),(workTab="completed",myWorkPage()),threadComposer({name:"Client 0"})]`,context);
assert.equal((workspace[0].match(/class="work-lead-row"/g)||[]).length,35);
assert.equal((workspace[0].match(/class="work-task-row"/g)||[]).length,17);
assert.equal((workspace[1].match(/class="work-task-row"/g)||[]).length,13);
assert.match(workspace[0],/aria-valuenow="43"/);
assert.match(workspace[0],/data-scroll-key="followup-all-all"/);
assert.match(workspace[0],/data-scroll-key="assignments-open"/);
assert.match(workspace[1],/data-scroll-key="assignments-completed"/);
assert.match(workspace[0],/data-scroll-key="leads"/);
assert.match(workspace[2],/class="compose-editor".*name="message".*class="compose-footer".*id="note-picture-preview".*id="note-picture-file".*id="compose-submit-label">Save note/);
console.log("PASS: compact My Work layout retains all leads, open/completed tasks and independent queue identities; integrated note editor retains attachment controls.");

// Smart attention sorting keeps due/overdue leads above future and terminal
// leads; alternative modes preserve all records and are deterministic.
const sortedLeadIds=vm.runInContext(`
const demoSortLeads=[
 {id:"lost",name:"Lost",status:"Lost lead",next_followup:"2026-12-19",created:"2026-12-21T12:00:00Z"},
 {id:"future",name:"Harry",status:"Contacted",next_followup:"2027-01-04",created:"2026-12-21T10:00:00Z"},
 {id:"today",name:"Ramiz",status:"New enquiry",next_followup:"2026-12-21",created:"2026-12-21T09:00:00Z"},
 {id:"overdue",name:"Zara",status:"Contacted",next_followup:"2026-12-20",created:"2026-12-20T09:00:00Z"},
 {id:"new",name:"Alex",status:"New enquiry",created:"2026-12-21T11:00:00Z"},
 {id:"unscheduled",name:"Bob",status:"Contacted",created:"2026-12-19T09:00:00Z"},
 {id:"closed",name:"Closed",status:"Closed",created:"2026-12-18T09:00:00Z"}
];
MY_WORK_LEAD_SORTS.map(([mode])=>sortWorkLeads(demoSortLeads,mode,"2026-12-21").map(r=>r.id).join(","))
`,context);
assert.equal(sortedLeadIds[0],"overdue,today,new,future,unscheduled,lost,closed");
assert.equal(sortedLeadIds[1],"lost,overdue,today,future,new,unscheduled,closed");
assert.equal(sortedLeadIds[2].split(",").slice(0,2).join(","),"today,new");
assert.equal(sortedLeadIds[3].split(",")[0],"lost");
assert.equal(sortedLeadIds[4].split(",")[0],"closed");
assert.equal(sortedLeadIds[5].split(",")[0],"new");
assert.match(workspace[0],/id="my-work-lead-sort".*value="priority" selected/);
console.log("PASS: My Leads smart priority, date, status, newest, oldest and alphabetical sort modes.");
