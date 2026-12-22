const fs=require("node:fs"), vm=require("node:vm"),assert=require("node:assert/strict");
const src=fs.readFileSync(require("node:path").join(__dirname,"../static/app.js"),"utf8").split("(async function init()")[0];
const mock={innerHTML:"",addEventListener(){},classList:{remove(){},add(){}}};
const sandbox={console,Intl,Date,Set,Map,document:{querySelector(){return mock},addEventListener(){},body:{style:{}}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},location:{hash:""},history:{replaceState(){}},window:{scrollTo(){},addEventListener(){}}};
vm.createContext(sandbox);vm.runInContext(src,sandbox);
vm.runInContext(`
state={user:{id:"cliff",name:"cliffjandee",email:"cliffjandee@prevailfamilylaw.com.au",role:"Owner"},users:[],audit:[],settings:{},demo:true};
for(const k of Object.keys(definitions))state[k]=[];
const iso=today();
state.leads=[{id:"L",name:"Client A",status:"New enquiry",assigned_uid:"cliff",next_followup:iso,created:"2026-01-01"}];
state.tasks=[{id:"T",title:"Follow up new enquiry",contact:"Client A",assigned_uid:"cliff",date:iso,status:"To do",followup_kind:"leads",followup_id:"L"},{id:"C",title:"Done",contact:"Client A",date:iso,status:"Completed"},{id:"X",title:"Admin task",date:iso,status:"To do"}];
state.appointments=[{id:"A",contact:"Client A",service:"Consultation",date:iso,time:"10:00",duration:30,status:"Confirmed"}];
const rows=calendarItems();
if(rows.length!==4||rows.some(r=>r.id==="L")||!rows.some(r=>r.id==="C"&&r.completed))throw Error("Saved schedules must be visible by default without duplicate reminders");
if(rows.find(r=>r.id==="T").assigneeName!=="Cliff Jandee"||rows.find(r=>r.id==="T").type!=="lead")throw Error("Task identity or color failed");
for(const mode of ["calendar","week","day","list"]){calendarView=mode;const html=appointmentsPage();if(!html.includes('data-action="cal-open"')||!html.includes("Client A")||!html.includes("Cliff Jandee"))throw Error("Missing calendar event in "+mode)}
const overlap=calendarTimedLanes([{time:"10:00",duration:30},{time:"10:15",duration:30},{time:"11:00",duration:30}],v=>Number(v.split(":")[0])*60+Number(v.split(":")[1]));if(overlap[0].lanes!==2||overlap[1].lane!==1||overlap[2].lanes!==1)throw Error("Overlap lanes failed");
calendarShowCompleted=false;if(calendarItems().some(r=>r.type==="completed"))throw Error("Hide completed failed");calendarShowCompleted=true;if(!calendarItems().some(r=>r.type==="completed"))throw Error("Show completed failed");
state.leads=[];state.appointments=[];state.tasks=state.tasks.filter(r=>r.id==="C");calendarView="week";if(!appointmentsPage().includes('data-id="C"'))throw Error("Completed-only week lost its saved schedule");state.tasks.push({id:"T",title:"Follow up",contact:"Client A",status:"To do",date:iso},{id:"X",title:"Admin",status:"To do",date:iso});state.leads.push({id:"L",name:"Client A"});state.appointments.push({id:"A",contact:"Client A",date:iso,time:"10:00",duration:30});
calendarTypeFilter="consultation";if(calendarItems().length!==1)throw Error("Type filter failed");
let route=[];navigate=(p,linked)=>route.push([p,linked]);detail=(k,id)=>route.push([k,id]);openTaskConversation=id=>route.push(["task-conversation",id]);
openCalendarItem("tasks","T");openCalendarItem("leads","L");openCalendarItem("tasks","X");openCalendarItem("appointments","A");
if(JSON.stringify(route)!==JSON.stringify([["task-conversation","T"],["conversations",{name:"Client A"}],["my-work",null],["tasks","X"],["appointments","A"]]))throw Error("Calendar navigation failed "+JSON.stringify(route));
`,sandbox);
console.log("Calendar rendering, deduplication, filtering and routing passed");
