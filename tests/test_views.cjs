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
const outputs=[dashboard(),leadPage(),appointmentsPage(),marketing(),reports(),...Object.keys(definitions).filter(k=>!["leads","appointments"].includes(k)).map(k=>genericPage(k))];
for(const tab of ["firm","integrations","account","team","audit"]){settingsTab=tab;outputs.push(settingsPage())}
state.authProvider="firebase";settingsTab="account";if(!settingsPage().includes("Send password reset"))throw Error("Firebase account settings missing");if(outputs.some(x=>typeof x!=="string"||x.length<100))throw Error("View did not render");
if(pipeline().includes("<script>"))throw Error("Unescaped record name");
console.log("PASS: "+outputs.length+" CRM views and escaped record rendering");
`,sandbox);
