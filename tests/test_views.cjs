/* Dependency-free render smoke test: node tests/test_views.js */
const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"../static/app.js"),"utf8").split("(async function init()")[0];
const mockNode={innerHTML:"",addEventListener(){},classList:{remove(){},add(){}}};
const sandbox={console,Intl,Date,Set,Map,document:{querySelector(){return mockNode},addEventListener(){},body:{style:{}}},setTimeout(){},clearTimeout(){},location:{hash:""},history:{replaceState(){}},window:{scrollTo(){}}};
vm.createContext(sandbox);
vm.runInContext(src,sandbox);
vm.runInContext(`
state={user:{id:1,name:"Demo Owner",email:"demo@example.test",role:"Owner"},settings:{consultation_fee:99,consultation_duration:30,office_start:"08:30",office_end:"17:30",intake_url:"",booking_url:""},demo:true,users:[],audit:[],smtp:false,webhook:false};
for(const k of Object.keys(definitions))state[k]=[];
state.leads=[{id:1,name:"Test <script> X",source:"Website",service:"Family law advice",status:"New enquiry",priority:"Normal",assigned:"Demo Owner",next_followup:today()}];
state.contacts=[{id:2,name:"Test",type:"Client",email:"test@example.test",phone:"123"}];
state.appointments=[{id:3,contact:"Test",date:today(),time:"10:00",duration:30,status:"Confirmed",fee:99}];
state.tasks=[{id:4,title:"Test task",contact:"Test",date:today(),priority:"High",status:"To do"}];
state.payments=[{id:5,contact:"Test",amount:99,status:"Paid"}];
state.conversations=[{id:"msg1",contact:"Test",channel:"Email",direction:"Inbound",subject:"Question",message:"<script>alert(1)</script>",date:today(),status:"Received"},{id:"note1",contact:"Test",channel:"Other",direction:"Outbound",subject:NOTE_SUBJECT,message:"Follow up",date:today(),status:"Logged"}];
state.calls=[{id:"call1",contact:"Test",phone:"+61400000000",direction:"Outbound",status:"Answered",date:today(),duration:3,time:"10:00",notes:"Call logged"}];
selectedThread="Test";
const conv=conversationsPage();
if(!conv.includes("Contact Details")||!conv.includes("Notes &amp; Annotations")&& !conv.includes("Notes & Annotations")||!conv.includes("Logs communication only")||conv.includes("<script>"))throw Error("Conversation layout or escaping failed");
threadTab="Notes & Annotations";if(!conversationsPage().includes("Follow up"))throw Error("Notes tab failed");
threadTab="Calls";if(!conversationsPage().includes("Outbound call · Answered"))throw Error("Call history tab failed");
threadTab="Messages";
threadQuery="contact not found";if(threadPeople().length!==0)throw Error("Conversation search failed");threadQuery="";
const dial=phonePage();if(!dial.includes("Phone number")||!dial.includes("dial-tile")||!dial.includes("private caller ID")||!dial.includes("View all"))throw Error("Dialer missing");
if(!table("contacts").includes('data-action="dial-from"'))throw Error("Contact table quick dial missing");
dialPanelOpen=true;dialContact="Test";dialValue="+61400000000";syncDialer();
if(!dialPanel.innerHTML.includes("CRM quick dial")||!dialPanel.innerHTML.includes("+61400000000"))throw Error("Floating dial panel missing");
dialMinimized=true;syncDialer();if(!dialPanel.innerHTML.includes("minimized")||dialPanel.innerHTML.includes("dial-tile"))throw Error("Floating dial panel minimize failed");
resetDialer();if(dialPanelOpen||dialValue||dialPanel.innerHTML)throw Error("Dial panel reset failed");
if(!callHistoryPage().includes("Call History"))throw Error("Call History missing");
filters.calls={query:"",status:"",quick:"Inbound"};if(filtered("calls").length!==0)throw Error("Call direction filter failed");delete filters.calls;
if(!leadPage(true).includes("stage-color"))throw Error("Pipeline view missing");
for(const v of ["calendar","week","day","list"]){calendarView=v;if(!appointmentsPage().includes("Calendar"))throw Error("Calendar "+v+" failed")}
state.user.id="ownerUID";state.users=[{id:"staffUID",name:"Assistant",email:"assistant@example.test",active:true}];
state.tasks[0].assigned_uid="ownerUID";state.tasks[0].assigned_by="Principal Solicitor";state.tasks[0].assigned_by_uid="principalUID";
const desk=solicitorDeskPage();if(!desk.includes("Create lead & assign task")||!desk.includes("Assistant")||!desk.includes("Instructions for the assignee"))throw Error("Solicitor desk incomplete");
deskMode="lead-only";if(!solicitorDeskPage().includes("Create assigned lead")||solicitorDeskPage().includes('name="task_title"'))throw Error("Lead-only mode failed");
deskMode="task";if(!solicitorDeskPage().includes("Task only")||solicitorDeskPage().includes('name="lead_name"'))throw Error("Task-only mode failed");deskMode="lead";
if(!myWorkPage().includes("Principal Solicitor")||!myWorkPage().includes("Test task")||!assignedToMe(state.tasks[0]))throw Error("My Work assignment preview failed");
if(assignedToMe({assigned_uid:"staffUID",assigned:state.user.name}))throw Error("UID assignment should override matching display name");
if(!recordFields("leads",defaults("leads")).includes("Follow-up &amp; assignment")&&!recordFields("leads",defaults("leads")).includes("Follow-up & assignment"))throw Error("Grouped lead form missing");
if(groups.some(([,keys])=>keys.some(k=>k.startsWith("solicitor-")))||canNavigate("solicitor-desk")||canNavigate("solicitor-overview"))throw Error("Solicitor pages must not appear in main CRM");
state.user.role="Staff";if(canNavigate("solicitor-desk")||!canNavigate("my-work"))throw Error("Workspace navigation role gate failed");state.user.role="Owner";
if(!portalLeadsPage().includes("Submitted leads")||!portalTasksPage().includes("Delegated tasks"))throw Error("Independent portal views missing");
const outputs=[portalLeadsPage(),portalTasksPage(),dashboard(),leadPage(),appointmentsPage(),marketing(),reports(),conversationsPage(),phonePage(),callHistoryPage(),solicitorDeskPage(),myWorkPage(),...Object.keys(definitions).filter(k=>!["leads","appointments"].includes(k)).map(k=>genericPage(k))];
for(const tab of ["firm","integrations","account","team","audit"]){settingsTab=tab;outputs.push(settingsPage())}
state.authProvider="firebase";page="settings";settingsTab="account";if(!settingsPage().includes("Send password reset"))throw Error("Firebase account settings missing");if(outputs.some(x=>typeof x!=="string"||x.length<100))throw Error("View did not render");
if(pipeline().includes("<script>"))throw Error("Unescaped record name");
console.log("PASS: "+outputs.length+" CRM views and escaped record rendering");
`,sandbox);

// Verify portal path mode with a separate VM context and the same app source.
const portalSandbox={...sandbox,location:{pathname:"/solicitor/",hash:"#contacts"}};
vm.createContext(portalSandbox);
vm.runInContext(src,portalSandbox);
vm.runInContext(`
state={user:{id:"s",role:"Solicitor",name:"Atty."},settings:{},tasks:[],leads:[],contacts:[]};
if(!solicitorPortal||landingPage()!=="solicitor-overview"||!canNavigate("solicitor-leads")||canNavigate("contacts")||canNavigate("team"))throw Error("Dedicated portal route gate failed");
if(!solicitorOverviewPage().includes("Add lead")||!solicitorOverviewPage().includes("Assign task")||solicitorOverviewPage().includes("desk-form")||solicitorPages.includes("solicitor-desk"))throw Error("Portal overview must separate dashboard from entry forms");
state.user.role="Staff";if(portalAllowed()||canNavigate("solicitor-desk"))throw Error("Staff should not enter solicitor portal");
console.log("PASS: separate portal navigation and role gate, floating dial render/minimize/reset");
`,portalSandbox);
for(const file of ["../solicitor/index.html","../static/solicitor/index.html"]){
 const html=fs.readFileSync(path.join(__dirname,file),"utf8");
 assert(html.includes("Prevail — Solicitor Portal")&&html.includes("dial-panel")&&html.includes("remote-call-audio")&&html.includes("v=5.3"),file+" portal entry missing");
}
