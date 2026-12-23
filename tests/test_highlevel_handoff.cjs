const fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync(require("node:path").join(__dirname,"../static/app.js"),"utf8").split("(async function init()")[0];
const mock={innerHTML:"",addEventListener(){},classList:{remove(){},add(){}}};
const saved=new Map(),sandbox={console,Intl,Date,Set,Map,URL,document:{querySelector(){return mock},addEventListener(){},body:{style:{}}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},location:{hash:""},history:{replaceState(){}},window:{scrollTo(){},addEventListener(){},open(){}},navigator:{clipboard:{writeText:async()=>{}}}};
vm.createContext(sandbox);vm.runInContext(src,sandbox);
(async()=>{await vm.runInContext(`(async()=>{
state={user:{id:"test",name:"Demo Owner",role:"Owner"},settings:{}};
const expected="https://app.gohighlevel.com/v2/location/example123/contacts/smart_list/All";
if(highLevelLocationUrl("https://app.gohighlevel.com/v2/location/example123/settings/company-billing/billing")!==expected)throw Error("Location normalization failed");
for(const url of ["https://app.gohighlevel.com.evil.test/v2/location/example123","https://evil.test/v2/location/example123","http://app.gohighlevel.com/v2/location/example123","https://app.gohighlevel.com@evil.test/v2/location/example123","https://app.gohighlevel.com/v2/location/../"])if(highLevelLocationUrl(url))throw Error("Unsafe workspace URL accepted");
localStorage.setItem(highLevelKey(),expected);if(highLevelUrl()!==expected)throw Error("Saved location not used");
let opened=[],numbers=[],messages=[];window.open=(...args)=>opened.push(args);navigator.clipboard.writeText=async val=>numbers.push(val);
phoneSnapshot=()=>({phase:"disconnected",active:false});dialNumber=()=>"+61400000000";dialName=()=>"Test contact";syncDialInputs=()=>{};toast=m=>messages.push(m);
await launchHighLevelDial(null);
if(opened.length!==1||opened[0][0]!==expected||numbers[0]!=="+61400000000"||dialLaunched!=="highlevel")throw Error("Handoff failed");
phoneSnapshot=()=>({active:true});await launchHighLevelDial(null);if(opened.length!==1)throw Error("Opened HighLevel during active call");
if(!highLevelIntegrationContents().includes("No automatic sync"))throw Error("Missing manual handoff disclosure");
})()`,sandbox);console.log("HighLevel safe workspace links, clipboard handoff, active-call guard passed")})().catch(e=>{console.error(e);process.exitCode=1});
