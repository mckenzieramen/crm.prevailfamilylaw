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
[myWorkPage(),followupEntries("mine"),threadComposer({name:"Client 0"})]`,context);
assert.equal((workspace[0].match(/class="work-lead-row"/g)||[]).length,35);
assert.equal((workspace[0].match(/class="work-task-row completed-task-row"/g)||[]).length,13);
assert.equal(workspace[1].length,52);
assert.match(workspace[0],/aria-valuenow="20"/);
assert.match(workspace[0],/data-scroll-key="followup-mine-all"/);
assert.match(workspace[0],/data-scroll-key="completed-mine"/);
assert.match(workspace[0],/data-action="followup-done"/);
assert.match(workspace[0],/data-action="followup-reschedule"/);
assert.match(workspace[0],/data-scroll-key="leads"/);
assert.match(workspace[2],/class="compose-editor".*name="message".*class="compose-footer".*id="note-picture-preview".*id="note-picture-file".*id="compose-submit-label">Save note/);
console.log("PASS: compact My Work layout retains all leads, open/completed tasks and independent queue identities; integrated note editor retains attachment controls.");

// The My Leads status tabs reuse the directory's categories and include only
// assigned leads. All Leads restores the full list, including unknown stages.
const leadTabsResult=vm.runInContext(`
state.leads=[
 {id:"new-old",name:"Alex",status:"New enquiry",assigned_uid:"cliff",created:"2026-12-20T09:00:00Z"},
 {id:"new-latest",name:"Ramiz",status:"New enquiry",assigned_uid:"cliff",created:"2026-12-21T09:00:00Z"},
 {id:"hold1",name:"Hold 1",status:"On hold",assigned_uid:"cliff"},
 {id:"hold2",name:"Hold 2",status:"On hold",assigned_uid:"cliff"},
 {id:"hold3",name:"Hold 3",status:"On hold",assigned_uid:"cliff"},
 {id:"progress1",name:"Harry",status:"Contacted",assigned_uid:"cliff"},
 {id:"progress2",name:"Sunil",status:"Intake sent",assigned_uid:"cliff"},
 ...Array.from({length:4},(_,i)=>({id:"lost"+i,name:"Lost "+i,status:"Lost lead",assigned_uid:"cliff"})),
 {id:"other",name:"Not mine",status:"New enquiry",assigned_uid:"another"}
];
const mine=state.leads.filter(assignedToMe);
myWorkLeadTab="New Lead";
[myWorkPage(),LEAD_TABS.map(([,key])=>myWorkLeadsInTab(mine,key).length).join(","),
 ...LEAD_TABS.map(([,key])=>{myWorkLeadTab=key;return myWorkLeadList(mine)})]
`,context);
assert.match(leadTabsResult[0],/class="my-work-lead-tabs" role="group"/);
assert.match(leadTabsResult[0],/class="active" aria-pressed="true" data-action="my-work-lead-tab" data-value="New Lead">New Lead <span>2/);
assert.equal(leadTabsResult[1],"2,3,2,0,0,4,11");
assert.equal((leadTabsResult[2].match(/class="work-lead-row"/g)||[]).length,2);
assert.ok(leadTabsResult[2].indexOf("Ramiz")<leadTabsResult[2].indexOf("Alex"));
assert.equal((leadTabsResult[3].match(/class="work-lead-row"/g)||[]).length,3);
assert.equal((leadTabsResult[4].match(/class="work-lead-row"/g)||[]).length,2);
assert.match(leadTabsResult[5],/No leads in this status/);
assert.equal((leadTabsResult[7].match(/class="work-lead-row"/g)||[]).length,4);
assert.equal((leadTabsResult[8].match(/class="work-lead-row"/g)||[]).length,11);
assert.doesNotMatch(leadTabsResult[8],/Not mine/);
assert.doesNotMatch(leadTabsResult[0],/my-work-lead-sort/);
console.log("PASS: My Leads status tabs, assigned-only counts, newest-first rows, empty states and All Leads.");

// Sidebar redesign must not expose new navigation destinations to solicitors.
const portalNav=vm.runInContext(`[portalSidebarMarkup("Owner","my-work"),portalSidebarMarkup("Solicitor","automation-chat")]`,context);
const destinations=html=>[...html.matchAll(/data-page="([^"]+)"/g)].map(m=>m[1]).sort();
assert.deepEqual(destinations(portalNav[0]),["automation-chat","contacts","conversations","appointments","solicitor-tasks","my-work","call-history","reports","team","integrations","settings"].sort());
assert.deepEqual(destinations(portalNav[1]),["solicitor-tasks","automation-chat","settings"].sort());
assert.match(portalNav[0],/data-page="my-work" class="active" aria-current="page"/);
assert.match(portalNav[0],/Client work.*Work management.*Administration/);
assert.match(portalNav[0],/class="portal-crm-link" href="\/"/);
assert.doesNotMatch(portalNav[1],/class="portal-crm-link"/);
console.log("PASS: solicitor sidebar groups, active state, branding/footer and unchanged owner/solicitor navigation permissions.");

// A real shared handoff schedule appears once, while separate reminders remain
// pending even if all originally delegated assignments were completed.
const unified=vm.runInContext(`
state.leads=[
 {id:"shared",name:"Shared",status:"New enquiry",assigned:"Cliff",assigned_uid:"cliff",next_followup:today(),created:"2026-12-21T01:00:00Z",updated:"2026-12-21T01:00:00Z"},
 {id:"separate",name:"Separate",status:"Contacted",assigned:"Cliff",assigned_uid:"cliff",next_followup:today()},
 {id:"reviewed",name:"Reviewed",status:"New enquiry",assigned:"Cliff",assigned_uid:"cliff"},
 {id:"elsewhere",name:"Other",status:"Contacted",assigned:"Other",assigned_uid:"other",next_followup:today()}
];
state.tasks=[
 {id:"completed-shared",title:"Assigned task",contact:"Shared",assigned:"Cliff",assigned_uid:"cliff",status:"Completed",date:today(),followup_kind:"leads",followup_id:"shared",updated:"2026-12-21T02:00:00Z"},
 {id:"completed-review",title:"New lead review",contact:"Reviewed",assigned:"Cliff",assigned_uid:"cliff",status:"Completed",date:today(),followup_kind:"leads",followup_id:"reviewed"}
];
myWorkLeadTab="New Lead";followupScope="mine";followupTab="all";
[followupEntries("mine").map(r=>r.id).join(","),myWorkPage(),(followupScope="all",myWorkPage()),workspacePage("tasks"),workspaceHash("my-work")]
`,context);
assert.equal(unified[0],"separate");
assert.match(unified[1],/aria-valuenow="67"/);
assert.match(unified[1],/2 of 3 done · 1 remaining/);
assert.match(unified[2],/aria-valuenow="50"/);
assert.equal(unified[3],"my-work");assert.equal(unified[4],"tasks");
console.log("PASS: single Tasks route, shared handoff deduplication, independent due reminders, scope-aligned progress and completion history.");

// Unscheduled work stays open and never becomes overdue. Compatible lead
// reminders and callbacks share a row, while conflicting dates stay distinct.
const simpler=vm.runInContext(`
state.leads=[
 {kind:"leads",id:"leadA",name:"A",phone:"0412345678",status:"Contacted",assigned:"Cliff",assigned_uid:"cliff",next_followup:today(),updated:"2026-12-21T01:00:00Z"},
 {kind:"leads",id:"leadB",name:"B",status:"On hold",assigned:"Cliff",assigned_uid:"cliff",next_followup:today(),updated:"2026-12-21T01:00:00Z"}
];
state.calls=[
 {kind:"calls",id:"callA",contact:"A",phone:"0412345678",date:today(),time:"12:00",status:"Left voicemail",followup_status:"Need follow-up",next_followup:"",created:"2026-12-21T02:00:00Z"},
 {kind:"calls",id:"callB",contact:"B",date:today(),time:"12:00",status:"No answer",followup_status:"Need follow-up",next_followup:"2099-01-01",created:"2026-12-21T02:00:00Z"}
];
state.tasks=[{id:"unscheduled",title:"Review file",assigned:"Cliff",assigned_uid:"cliff",date:"",status:"To do"},{id:"finished",title:"Completed example",assigned:"Cliff",assigned_uid:"cliff",date:"",status:"Completed",notes:"Long completed notes should remain in the detail view"}];state.contacts=[];
followupScope="mine";followupTab="all";
[followupEntries("mine"),myWorkPage(),dueLabel(state.tasks[0]),defaults("tasks").date,definitions.tasks.fields.find(x=>x.key==="date").required]
`,context);
assert.equal(simpler[0].length,4);
assert.equal(simpler[0].find(r=>r.id==="callA").relatedLeadId,"leadA");
assert.ok(!simpler[0].some(r=>r.id==="leadA"));
assert.ok(simpler[0].some(r=>r.id==="leadB")&&simpler[0].some(r=>r.id==="callB"));
assert.equal(simpler[2],"No due date");assert.equal(simpler[3],"");assert.ok(!simpler[4]);
assert.match(simpler[1],/No due date/);assert.match(simpler[1],/popover="auto"/);
assert.match(simpler[1],/No follow-up needed/);assert.match(simpler[1],/Completed example/);
assert.doesNotMatch(simpler[1],/Long completed notes should remain in the detail view|>Reopen</);
console.log("PASS: optional schedules, compatible callback/lead grouping, distinct deadlines, overflow actions and compact completed history.");
