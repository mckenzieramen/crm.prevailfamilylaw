import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
let app=fs.readFileSync(new URL("../static/app.js",import.meta.url),"utf8");
const i=app.indexOf("(async function init(){"),j=app.indexOf('window.addEventListener("focus"',i);
app=app.slice(0,i)+app.slice(j);
const handlers={},attrs={},rows=[];
const cls=(name)=>({contains:n=>n===name});
const input={classList:cls("dial-contact-input"),value:"",setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],closest:()=>field};
const number={value:"",focus:()=>{number.focused=true}};
const list={hidden:true,id:"test-results",innerHTML:"",querySelectorAll:()=>rows,querySelector:s=>s.includes("aria-selected")?rows.find(r=>r.aria==="true"):rows[0]};
const field={classList:cls("dial-contact-field"),querySelector:s=>s===".dial-contact-input"?input:list};
const root={querySelector:s=>s===".dial-number-input"?number:input};
const panel={querySelector:()=>null,querySelectorAll:()=>[],innerHTML:""};
const document={currentScript:{src:"https://crm.test/static/app.js"},querySelector:()=>panel,querySelectorAll:s=>s===".dial-contact-field"?[field]:s===".dial-controls"?[root]:[],addEventListener:(k,v)=>handlers[k]=v,activeElement:null,body:{style:{}}};
const c={document,window:{addEventListener(){}},location:{pathname:"/"},URL,Intl,Date,console,setTimeout,clearTimeout,assert,input,number,list,field,root};
vm.createContext(c);
vm.runInContext(app+`\nstate={user:{id:"test",role:"Owner"},contacts:[{name:"Jordan Taylor",phone:"+61400123456",email:"jordan@example.test"},{name:"Élodie Test",phone:"0411222333"},{name:"Jordan Taylor",phone:"0499999999"}],leads:[{name:"Jordan Taylor",phone:"0400123456"},{name:"Casey Lead",phone:"0422222222"},{name:"No Number"}],calls:[],conversations:[]};`,c);
const run=s=>vm.runInContext(s,c);
assert.equal(run('dialContactMatches("jordan").length'),2);
assert.equal(run('dialContactMatches("0400").length'),1);
assert.equal(run('dialContactMatches("+61400")[0].name'),"Jordan Taylor");
assert.equal(run('dialContactMatches("elodie")[0].name'),"Élodie Test");
assert.equal(run('dialContactMatches("jordan@example")[0].name'),"Jordan Taylor");
assert.equal(run('dialContactMatches("Casey")[0].label'),"Lead");
assert.equal(run('dialContactMatches("absent").length'),0);
const markup=run('dialControls("","",true)');
assert.match(markup,/role="combobox"/);assert.match(markup,/role="listbox"/);assert.doesNotMatch(markup,/<datalist/);assert.match(markup,/<span>AU<\/span>/);assert.doesNotMatch(markup,/🇦🇺/);
input.value="Jordan";run("showDialContactResults(input)");assert.equal(list.hidden,false);assert.equal(attrs["aria-expanded"],"true");assert.match(list.innerHTML,/Jordan Taylor/);assert.match(list.innerHTML,/\+61400123456/);assert.match(list.innerHTML,/0499999999/);
const row=(name,phone,id)=>({id,aria:"false",dataset:{contactName:name,contactPhone:phone},closest:()=>root,getAttribute(){return this.aria},setAttribute(k,v){this.aria=v},scrollIntoView(){}});
rows.push(row("Jordan Taylor","+61400123456","test-1"),row("Jordan Taylor","0499999999","test-2"));
c.keyEvent={target:input,key:"ArrowDown",preventDefault(){}};
assert.equal(run("dialContactKeydown(keyEvent)"),true);assert.equal(rows[0].aria,"true");assert.equal(attrs["aria-activedescendant"],"test-1");
run("dialContactKeydown(keyEvent)");assert.equal(rows[1].aria,"true");
c.keyEvent.key="Enter";assert.equal(run("dialContactKeydown(keyEvent)"),true);assert.equal(run("dialValue"),"0499999999");assert.equal(number.value,"0499999999");assert.equal(input.value,"Jordan Taylor");assert.equal(list.hidden,true);assert.equal(number.focused,true);
input.value="zzzz";run("showDialContactResults(input)");assert.match(list.innerHTML,/No matching contacts/);c.keyEvent.key="Escape";assert.equal(run("dialContactKeydown(keyEvent)"),true);assert.equal(list.hidden,true);
console.log("PASS: contact/lead autocomplete, number variants, duplicates, accent/email search, keyboard selection, phone autofill, no-match state, single AU label");

const prefs=new Map();c.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)};
c.response={configured:false,reason:"missing-config"};c.calls=[];c.localPhone=null;c.vaultReads=0;
run('phoneDeviceModule=Promise.resolve({readRememberedPhone:async uid=>{vaultReads++;assert.equal(uid,"test");return localPhone}})');
run('refreshPhoneUI=()=>{};firebaseModule=Promise.resolve({request:async()=>{calls.push("fetch");return response}});phoneController=null;ensurePhone=async()=>{phoneController={snapshot:()=>({phase:"registered",active:false}),connect:async x=>{calls.push("register");assert.equal(x.password,"test-password")},disconnect:async()=>{}};return phoneController}');
assert.equal(await run("restorePhoneConnection()"),false);assert.equal(run("phoneAutoStatus"),"missing-config");assert.match(run("phoneAutoNotice()"),/Remember this device/);
c.response={configured:true,credentials:{username:"HybridTest",password:"test-password"}};
assert.equal(await run("restorePhoneConnection(true)"),true);assert.deepEqual(c.calls,["fetch","fetch","register"]);
run("phoneController=null;setPhoneAutoPaused(true)");assert.equal(await run("restorePhoneConnection()"),false);assert.equal(run("phoneAutoStatus"),"paused");assert.equal(c.calls.length,3);
assert.equal(await run("restorePhoneConnection(true)"),true);assert.equal(run("phoneAutoPaused()"),false);assert.ok([...prefs.values()].every(v=>v==="1"));
console.log("PASS: startup diagnostics, retry of newly available saved configuration, deliberate pause/resume and no credential storage in localStorage");

assert.equal(run('groups.flatMap(group=>group[1]).includes("pipeline")'),false);
assert.equal(run('groups.flatMap(group=>group[1]).includes("calls")'),false);
for(const p of ["leads","conversations","call-history","integrations"])assert.equal(run('groups.flatMap(group=>group[1]).includes('+JSON.stringify(p)+')'),true);
assert.equal(run('workspacePage("pipeline")'),"leads");assert.equal(run('workspacePage("calls")'),"call-history");
assert.equal(run('workspacePage("conversations")'),"conversations");assert.match(run('callHistoryPage()'),/Open dialer/);
console.log("PASS: redundant navigation removed; legacy URLs redirect and Call History dialer remains accessible");

c.response={configured:false,reason:"invalid-config"};c.localPhone={username:"HybridTest",password:"test-password"};
run("phoneController=null;phoneAutoStatus='unknown';phoneDeviceSaved=false");assert.equal(await run("restorePhoneConnection()"),true);assert.equal(run("phoneAutoStatus"),"device-saved");assert.equal(run("phoneDeviceSaved"),true);assert.match(run("crazytelIntegrationContents()"),/Remembered on this device/);
const reads=c.vaultReads;run('phoneController=null;firebaseModule=Promise.resolve({request:async()=>{throw Object.assign(Error("denied"),{code:"PHONE_MEMBERSHIP_DENIED"})}})');
assert.equal(await run("restorePhoneConnection()"),false);assert.equal(c.vaultReads,reads);assert.equal(run("phoneAutoStatus"),"membership-denied");
console.log("PASS: remembered device restores with invalid cloud config only after authenticated response; denied membership never reads local credentials");

const callClasses=new Set(),callAttrs={},readout={textContent:""},clockNode={textContent:""},callClockNode={textContent:""};
const topCall={dataset:{action:"global-dialer-toggle"},classList:{toggle:(name,on)=>on?callClasses.add(name):callClasses.delete(name)},setAttribute:(k,v)=>callAttrs[k]=v,querySelector:s=>s===".top-call-state"?readout:clockNode};
const oldQuery=document.querySelectorAll;document.querySelectorAll=s=>s.includes("global-dialer-toggle")?[topCall]:s==="[data-phone-call-clock]"?[clockNode]:s==="#browser-call-timer"?[callClockNode]:oldQuery(s);
c.snap={phase:"registered",active:false,call:null};run("phoneController={snapshot:()=>snap};dialPanelOpen=false;dialMinimized=false;updateThreadDialerButtons()");assert.ok(!callClasses.has("has-live-call"));assert.ok(callClasses.has("phone-connected"));assert.equal(readout.textContent,"");
c.snap={phase:"registered",active:true,call:{state:"incoming",direction:"Inbound",duration:0}};run("updateThreadDialerButtons()");assert.ok(callClasses.has("has-live-call"));assert.ok(callClasses.has("call-incoming"));assert.equal(readout.textContent,"Incoming");assert.equal(clockNode.textContent,"");
c.snap.call={state:"ringing",direction:"Outbound",duration:0};run("updateThreadDialerButtons()");assert.equal(readout.textContent,"Ringing");assert.ok(!callClasses.has("call-timed"));
c.snap.call={state:"active",direction:"Outbound",answeredAt:1,duration:14};run("updateThreadDialerButtons()");assert.equal(readout.textContent,"On call");assert.equal(clockNode.textContent,"00:14");assert.ok(callClasses.has("call-timed"));
c.snap.call.duration=65;run("updatePhoneTimers()");assert.equal(clockNode.textContent,"01:05");assert.equal(callClockNode.textContent,"01:05");
run("dialPanelOpen=true;dialMinimized=true;updateThreadDialerButtons()");assert.ok(callClasses.has("has-live-call"));assert.match(callAttrs["aria-label"],/Open call controls/);
c.snap.active=false;c.snap.call.state="ended";run("updateThreadDialerButtons()");assert.ok(!callClasses.has("has-live-call"));assert.ok(!callClasses.has("call-timed"));assert.equal(clockNode.textContent,"");assert.equal(readout.textContent,"");
console.log("PASS: incoming/ringing call pill, answered timer, minimized call ticker, ended call collapses to icon");

// The call wrap-up is captured once, even if the dialer was minimized.
c.snap={phase:"registered",active:false,call:{state:"ended",startedAt:Date.parse("2026-12-19T08:00:00Z"),answeredAt:Date.parse("2026-12-19T08:00:04Z"),endedAt:Date.parse("2026-12-19T08:01:09Z"),direction:"Outbound",contact:"Jordan Taylor",number:"+61400123456",duration:65,reason:"Call ended"}};
run("dialPanelOpen=false;dialMinimized=true");assert.equal(run("captureBrowserOutcome(snap)"),true);assert.equal(run("dialPanelOpen"),true);assert.equal(run("dialMinimized"),false);assert.equal(run("captureBrowserOutcome(snap)"),false);assert.equal(run("pendingBrowserCalls.length"),1);
let wrap=run("browserOutcomeCard(pendingBrowserCalls[0])");assert.match(wrap,/Call ended/);assert.match(wrap,/01:05/);assert.match(wrap,/Left voicemail/);assert.match(wrap,/Voicemail full/);assert.match(wrap,/Wrong number/);assert.match(wrap,/outcome-followup-step" hidden/);assert.match(wrap,/Need follow-up/);assert.match(wrap,/Not to proceed/);
assert.throws(()=>run("browserOutcomePayload(pendingBrowserCalls[0])"),/Select both/);
run('pendingBrowserCalls[0].status="Left voicemail";pendingBrowserCalls[0].followup_status="Need follow-up";pendingBrowserCalls[0].next_followup="2026-12-21";pendingBrowserCalls[0].notes="Asked for a callback."');
wrap=run("browserOutcomeCard(pendingBrowserCalls[0])");assert.doesNotMatch(wrap,/outcome-followup-step" hidden/);assert.doesNotMatch(wrap,/id="outcome-callback" class="outcome-callback" hidden/);
const payload=run("browserOutcomePayload(pendingBrowserCalls[0])");assert.equal(payload.contact,"Jordan Taylor");assert.equal(payload.status,"Left voicemail");assert.equal(payload.followup_status,"Need follow-up");assert.equal(payload.next_followup,"2026-12-21");assert.equal(payload.date,"2026-12-19");assert.equal(payload.time,"19:00");assert.match(payload.notes,/Browser call duration: 01:05/);assert.match(payload.notes,/Asked for a callback/);
c.payload=payload;const timeline=run('timelineCard({name:"Jordan Taylor"},{r:{...payload,id:"abc"},kind:"calls",day:payload.date,time:payload.time+":00"})');assert.match(timeline,/Left voicemail/);assert.match(timeline,/Need follow-up/);assert.match(timeline,/01:05/);assert.match(timeline,/Callback/);
run('pendingBrowserCalls[0].followup_status="Finished"');assert.equal(run("browserOutcomePayload(pendingBrowserCalls[0]).next_followup"),"");
// A subsequent call does not overwrite an unsaved result.
c.snap.call={...c.snap.call,startedAt:c.snap.call.startedAt+100000,endedAt:c.snap.call.endedAt+100000,contact:"Second caller"};assert.equal(run("captureBrowserOutcome(snap)"),true);assert.equal(run("pendingBrowserCalls.length"),2);assert.equal(run("pendingBrowserCalls[0].contact"),"Jordan Taylor");run("updateThreadDialerButtons()");assert.ok(callClasses.has("has-pending-outcome"));
console.log("PASS: automatic post-call wrap-up, two decisions and callback in payload, exact duration and timeline details, no duplicate capture, pending queue preserved");

c.saved=[];c.fakeForm={dataset:{key:run("pendingBrowserCalls[0].key")}};c.formValue={contact:"Jordan Taylor",phone:"+61400123456",status:"Left voicemail",followup_status:"Need follow-up",next_followup:"2026-12-21",notes:"Callback confirmed."};
run('formObject=()=>formValue;api=async(path,method,p)=>{saved.push({path,method,p})};refresh=async()=>{};render=()=>{};toast=()=>{};syncDialer=()=>{};page="conversations"');
await run("saveBrowserOutcome(fakeForm)");assert.equal(c.saved.length,1);assert.equal(c.saved[0].path,"records/calls");assert.equal(c.saved[0].method,"POST");assert.equal(c.saved[0].p.followup_status,"Need follow-up");assert.equal(c.saved[0].p.status,"Left voicemail");assert.equal(run("pendingBrowserCalls.length"),1);assert.equal(run("selectedThread"),"Jordan Taylor");
c.fakeForm.dataset.key=run("pendingBrowserCalls[0].key");run('api=async()=>{throw Error("Network unavailable")}');await run("saveBrowserOutcome(fakeForm)");assert.equal(run("pendingBrowserCalls.length"),1);assert.equal(run("browserOutcomeSaving"),false);
console.log("PASS: call record saved once with follow-up fields; failed save leaves the draft available for retry");

// Live disposition remains a draft and transfers into the same call's wrap-up.
run('page="dashboard";pendingBrowserCalls=[];activeBrowserDraft=null;capturedBrowserCalls.clear()');
c.snap={phase:"registered",active:true,call:{state:"active",startedAt:Date.parse("2026-12-19T09:00:00Z"),answeredAt:Date.parse("2026-12-19T09:00:02Z"),endedAt:null,direction:"Outbound",number:"+61400123456",contact:"Jordan Taylor",duration:16}};
run("syncActiveBrowserDraft(snap)");assert.equal(run("activeBrowserDraft.status"),"");let live=run("browserOutcomeCard(activeBrowserDraft,true)");assert.match(live,/data-mode="live"/);assert.match(live,/Call details/);assert.match(live,/Draft updates appear/);assert.doesNotMatch(live,/type="submit"/);assert.equal(run("pendingBrowserCalls.length"),0);
const followupStep={hidden:true},callbackStep={hidden:true};const fakeLiveForm={dataset:{key:run("activeBrowserDraft.key"),mode:"live"},querySelector:s=>s==="#outcome-followup-step"?followupStep:s==="#outcome-callback"?callbackStep:null};
const editLive=(name,value)=>{c.liveTarget={name,value,closest:()=>fakeLiveForm};assert.equal(run("updateBrowserOutcomeDraft(liveTarget)"),true)};
editLive("status","Answered");assert.equal(followupStep.hidden,false);editLive("followup_status","Need follow-up");assert.equal(callbackStep.hidden,false);editLive("next_followup","2026-12-21");editLive("notes","Client requests callback.");
const draftCard=run('browserDraftCardList("Jordan Taylor")');assert.match(draftCard,/Call in progress/);assert.match(draftCard,/Unsaved draft/);assert.match(draftCard,/Answered/);assert.match(draftCard,/Need follow-up/);assert.match(draftCard,/Client requests callback/);assert.match(draftCard,/Edit draft/);assert.equal(run('browserDraftCardList("Second caller")'),"");
c.snap.call.duration=24;run("syncActiveBrowserDraft(snap)");assert.equal(run("activeBrowserDraft.notes"),"Client requests callback.");assert.match(run('browserDraftCardList("Jordan Taylor")'),/00:24/);
// Editing an outcome does not trigger a write while the call is active.
c.fakeForm=fakeLiveForm;const numSaved=c.saved.length;await run("saveBrowserOutcome(fakeForm)");assert.equal(c.saved.length,numSaved);
c.snap.active=false;c.snap.call.state="ended";c.snap.call.endedAt=Date.parse("2026-12-19T09:00:26Z");assert.equal(run("captureBrowserOutcome(snap)"),true);assert.equal(run("activeBrowserDraft"),null);assert.equal(run("pendingBrowserCalls.length"),1);assert.equal(run("pendingBrowserCalls[0].status"),"Answered");assert.equal(run("pendingBrowserCalls[0].followup_status"),"Need follow-up");assert.equal(run("pendingBrowserCalls[0].notes"),"Client requests callback.");assert.match(run("browserOutcomeCard(pendingBrowserCalls[0])"),/value="Answered" checked/);assert.match(run('browserDraftCardList("Jordan Taylor")'),/Call ended/);
run('pendingBrowserCalls[0].status="Left voicemail";pendingBrowserCalls[0].followup_status="Finished"');const corrected=run("browserOutcomePayload(pendingBrowserCalls[0])");assert.equal(corrected.status,"Left voicemail");assert.equal(corrected.followup_status,"Finished");assert.equal(corrected.next_followup,"");assert.match(timeline,/Edit outcome/);
console.log("PASS: live selections and notes, contact-specific conversation draft preview, timer, no premature write, preservation and correction after hangup, edit outcome action");

// Contact panel displays real latest outcomes and outstanding, separately tracked actions.
run('activeBrowserDraft=null;pendingBrowserCalls=[];state.calls=[{id:"older",contact:"Jordan Taylor",date:"2026-12-01",time:"10:00",status:"Left voicemail",followup_status:"Need follow-up",next_followup:"2026-12-02",created:"2026-12-25T00:00:00Z"},{id:"latest",contact:"Jordan Taylor",date:"2026-12-19",time:"11:00",direction:"Outbound",status:"Answered",followup_status:"Finished",notes:"Browser call duration: 01:12. Confirmed.",created:"2026-12-19T00:00:00Z"},{id:"other",contact:"Other client",date:"2026-12-20",status:"Missed"}];state.tasks=[{id:"t1",title:"Send intake",contact:"Jordan Taylor",date:"2026-12-03",status:"To do"},{id:"t2",title:"Check form",contact:"Jordan Taylor",date:"2026-12-21",status:"In progress"},{id:"t3",title:"Completed action",contact:"Jordan Taylor",date:"2026-12-01",status:"Completed"}];state.leads=[{id:"lead1",name:"Jordan Taylor",status:"Contacted",assigned:"Staff member",next_followup:"2026-12-22"}];state.contacts[0].id="contact1";state.intakes=[{id:"i1",contact:"Jordan Taylor",status:"Sent"}];state.appointments=[{id:"a1",contact:"Jordan Taylor",status:"Scheduled",date:"2099-12-21",time:"09:30"}]');
assert.equal(run('latestContactCall("Jordan Taylor").id'),"latest");
let profile=run('threadDetails({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:state.leads[0]})');
for(const label of ["Latest call","Answered","Finished","01:12","Next action","Send intake","Overdue","Other pending actions","Check form","Lead follow-up","Client progress","Staff member","Contacted","Consultation","Scheduled","Edit outcome"])assert.ok(profile.includes(label),label);
assert.doesNotMatch(profile,/Completed action|data-id="older"|data-id="other"/);
assert.match(profile,/data-kind="calls" data-id="latest"/);
assert.match(profile,/data-kind="appointments" data-id="a1"/);
run('state.calls[1].followup_status="Need follow-up";state.calls[1].next_followup=""');
assert.equal(run('contactNextActions("Jordan Taylor",state.leads[0],latestContactCall("Jordan Taylor")).at(-1).label'),"Callback");
run('state.tasks=[];state.leads[0].next_followup=""');
assert.match(run('contactWorkflowSummary("Jordan Taylor",state.leads[0])'),/No date/);
assert.match(run('contactWorkflowSummary("Jordan Taylor",state.leads[0])'),/Schedule/);
c.snap={phase:"registered",active:true,call:{state:"active",startedAt:Date.now(),direction:"Outbound",number:"+61400123456",contact:"Jordan Taylor",duration:34}};
run('syncActiveBrowserDraft(snap);activeBrowserDraft.status="Left voicemail";activeBrowserDraft.followup_status="Need follow-up";activeBrowserDraft.next_followup="2026-12-21"');
profile=run('contactWorkflowSummary("Jordan Taylor",state.leads[0])');
assert.match(profile,/Call in progress/);assert.match(profile,/00:34/);assert.match(profile,/Draft/);assert.match(profile,/Proposed callback/);assert.match(profile,/Last saved/);assert.match(profile,/Edit draft/);
assert.doesNotMatch(run('contactWorkflowSummary("Other client",null)'),/Proposed callback|Draft/);
console.log("PASS: contact profile latest call, live draft isolation, independently scheduled follow-ups, completed task filtering, appointment and edit controls");

// Copy the exact displayed contact or linked lead email; never report success on clipboard failure.
profile=run('threadDetails({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:state.leads[0]})');
assert.match(profile,/data-action="copy-contact-email"[^>]*aria-label="Copy email address"[^>]*data-email="jordan@example.test"/);
assert.doesNotMatch(run('threadDetails({name:"Other client",p:{name:"Other client"},lead:null})'),/data-action="copy-contact-email"/);
assert.match(run('threadDetails({name:"Fallback",p:{name:"Fallback"},lead:{email:"fallback@example.test"}})'),/data-email="fallback@example.test"/);
c.copied=[];c.messages=[];c.navigator={clipboard:{writeText:async value=>{c.copied.push(value)}}};run('toast=(message,error=false)=>messages.push({message,error})');
assert.equal(await run('copyContactEmail("jordan@example.test")'),true);assert.deepEqual(c.copied,["jordan@example.test"]);assert.equal(c.messages.at(-1).error,false);assert.match(c.messages.at(-1).message,/Email copied/);
c.navigator.clipboard.writeText=async()=>{throw Error("Permission denied")};assert.equal(await run('copyContactEmail("jordan@example.test")'),false);assert.equal(c.messages.at(-1).error,true);assert.match(c.messages.at(-1).message,/Unable to copy/);
assert.equal(await run('copyContactEmail("")'),false);
console.log("PASS: email copy icon, linked lead fallback, no missing-email button, real clipboard result and error feedback");

// A restricted Clipboard API can still use a supported browser selection-copy command.
const fallbackField={value:"",style:{},setAttribute(){},focus(){},select(){},setSelectionRange(start,end){assert.equal(start,0);assert.equal(end,this.value.length)},remove(){this.removed=true}};
document.createElement=()=>fallbackField;document.body.appendChild=()=>{};document.execCommand=command=>{assert.equal(command,"copy");return true};
assert.equal(await run('copyContactEmail("fallback@example.test")'),true);assert.equal(fallbackField.value,"fallback@example.test");assert.equal(fallbackField.removed,true);assert.equal(c.messages.at(-1).error,false);
const feedbackClasses=new Set(),feedbackAttrs={};c.copyControl={isConnected:true,innerHTML:"",classList:{add:v=>feedbackClasses.add(v),remove:v=>feedbackClasses.delete(v)},setAttribute:(k,v)=>feedbackAttrs[k]=v};
assert.equal(await run('copyContactEmail("fallback@example.test",copyControl)'),true);assert.ok(feedbackClasses.has("is-copied"));assert.equal(feedbackAttrs["aria-label"],"Email copied");clearTimeout(c.copyControl.copyResetTimer);
document.execCommand=()=>false;assert.equal(await run('copyContactEmail("fallback@example.test")'),false);assert.equal(c.messages.at(-1).error,true);
console.log("PASS: restricted Clipboard API fallback, visible success check and unsupported-copy error");

// Redesigned panel preserves all working controls and does not invent activity.
run('activeBrowserDraft=null;pendingBrowserCalls=[];state.calls=[];state.tasks=[];state.appointments=[];state.intakes=[];state.leads=[]');
profile=run('threadDetails({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:null})');
for(const label of ["premium-contact-profile","profile-identity-card","profile-body","profile-latest-call","profile-next-action","profile-progress-list","profile-secondary-list","No calls recorded","No pending follow-up","Tags (comma-separated)","Not recorded"])assert.ok(profile.includes(label),label);
assert.match(profile,/data-action="copy-contact-email"/);
assert.match(profile,/data-action="dial-from"/);
assert.match(profile,/data-action="related" data-kind="calls" data-name="Jordan Taylor"/);
assert.match(profile,/data-action="related" data-kind="tasks" data-name="Jordan Taylor"/);
assert.match(profile,/data-action="related" data-kind="appointments"/);
assert.match(profile,/data-action="intake-open"/);
assert.match(profile,/name="tags" aria-label="Tags/);
assert.doesNotMatch(profile,/Answered|Finished|Overdue|Confirmed|Scheduled/);
assert.equal((profile.match(/id="contact-workflow-summary"/g)||[]).length,1);
assert.ok(profile.indexOf("profile-identity-card")<profile.indexOf("profile-latest-call"));
assert.ok(profile.indexOf("profile-latest-call")<profile.indexOf("profile-progress-list"));
console.log("PASS: redesigned identity, empty workflow and contact actions; no manufactured history or status");

// In-panel contact fields are editable without the pencil modal; save only changes.
assert.match(profile,/name="name" aria-label="Full name"/);
assert.match(profile,/name="email" aria-label="Email address"/);
assert.match(profile,/name="phone" aria-label="Phone number"/);
assert.match(profile,/name="type" aria-label="Contact type"/);
assert.match(profile,/name="service" aria-label="Area of law"/);
assert.match(profile,/name="notes" aria-label="Private notes"/);
assert.doesNotMatch(profile,/aria-label="Edit contact information"|data-action="thread-tags"|Edit lead assignment/);
c.editForm={id:"inline-profile-contacts-contact1",dataset:{kind:"contacts",id:"contact1"},elements:[],hasAttribute:k=>k==="data-inline-profile"};
c.fieldTarget={form:c.editForm,name:"email",value:"new@example.test",dataset:{profileOriginal:"jordan@example.test"}};
assert.equal(run("updateInlineProfileDraft(fieldTarget)"),true);
assert.equal(run('profileDraft("contacts","contact1").email'),"new@example.test");
assert.match(run('threadDetails({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:null})'),/value="new@example.test"/);
assert.match(run('profileSaveBar("contacts",state.contacts[0])'),/Unsaved changes/);
run('api=async(path,method,p)=>{saved.push({path,method,p})};refresh=async()=>{};renderView=()=>{};syncDialer=()=>{};page="conversations";selectedThread="Jordan Taylor";busy=false');
const beforeInline=c.saved.length;
await run("saveInlineProfile(editForm)");
assert.equal(c.saved.length,beforeInline+1);
assert.equal(c.saved.at(-1).path,"records/contacts/contact1");
assert.equal(c.saved.at(-1).method,"PUT");
assert.equal(JSON.stringify(c.saved.at(-1).p),'{"email":"new@example.test"}');
assert.equal(run('Object.keys(profileDraft("contacts","contact1")).length'),0);
c.fieldTarget.value="cancel@example.test";run("updateInlineProfileDraft(fieldTarget)");run('cancelInlineProfile("contacts","contact1")');assert.equal(run('Object.keys(profileDraft("contacts","contact1")).length'),0);
c.fieldTarget.value="retry@example.test";run("updateInlineProfileDraft(fieldTarget)");run('api=async()=>{throw Error("Network unavailable")}');await run("saveInlineProfile(editForm)");assert.equal(run('profileDraft("contacts","contact1").email'),"retry@example.test");assert.equal(run("busy"),false);
console.log("PASS: inline profile editing, explicit save/cancel, changed-field-only update and failed-save draft retention");

 // Resizable columns: desktop splitters are visible only when the layout fits.
assert.equal(run("fitConversationWidths(739,{})"),null);
let widths=run("fitConversationWidths(1240,{})");
assert.equal(widths.left+widths.center+widths.right,1212);
assert.ok(widths.left>=180&&widths.right>=230&&widths.center>=310);
let squeezed=run("fitConversationWidths(850,{left:600,right:650})");
assert.equal(squeezed.left+squeezed.center+squeezed.right,822);
assert.ok(squeezed.left>=180&&squeezed.right>=230&&squeezed.center>=310);
c.widths=widths;let changed=run('resizeConversationWidth(1240,widths,"left",widths.left+90)');
assert.equal(changed.left,widths.left+90);assert.equal(changed.right,widths.right);assert.equal(changed.center,widths.center-90);
changed=run('resizeConversationWidth(1240,widths,"right",10000)');
assert.equal(changed.center,310);assert.equal(changed.left,widths.left);
assert.equal(run('resizeConversationWidth(1240,widths,"right",0).right'),230);
assert.equal(run('resizeConversationWidth(1240,widths,"left",-100).left'),180);
assert.match(run('conversationSplitter("left")'),/role="separator".*Resize Inbox/);
assert.match(run('conversationSplitter("right")'),/aria-controls="conversation-contact-details"/);
let savedWidthValues=new Map();c.localStorage={getItem:key=>savedWidthValues.get(key)||null,setItem:(key,value)=>savedWidthValues.set(key,value)};
run('rememberConversationWidths({left:275,right:365})');run("conversationWidthPrefs=null");
assert.equal(JSON.stringify(run("readConversationWidths()")),'{"left":275,"right":365}');
assert.equal(run('fitConversationWidths(1240,readConversationWidths()).left'),275);
assert.equal(run('fitConversationWidths(1240,readConversationWidths()).right'),365);
console.log("PASS: splitters, safe minimum widths, independent resizing, keyboard-accessible markup, remembered widths");

 // Exercise the actual pointer and keyboard handlers without redrawing the contact or composer.
const splitterState=(side)=>{const listeners={},attributes={};let capture=null;return {dataset:{conversationSplit:side},listeners,attributes,tabIndex:-1,addEventListener:(name,fn)=>listeners[name]=fn,setAttribute:(k,v)=>attributes[k]=v,focus(){},setPointerCapture(id){capture=id},hasPointerCapture:id=>capture===id,releasePointerCapture(){capture=null}}};
const splitLeft=splitterState("left"),splitRight=splitterState("right"),gridClasses=new Set(),gridStyles={};
const splitGrid={clientWidth:1240,isConnected:true,querySelectorAll:()=>[splitLeft,splitRight],style:{setProperty:(k,v)=>gridStyles[k]=v},classList:{toggle:(k,v)=>v?gridClasses.add(k):gridClasses.delete(k),add:k=>gridClasses.add(k),remove:k=>gridClasses.delete(k),contains:k=>gridClasses.has(k)}};
const oldSelector=document.querySelector;document.querySelector=s=>s===".unified-conversations .conversation-grid"?splitGrid:oldSelector(s);
const resizeListeners={};c.window.matchMedia=()=>({matches:true});c.window.addEventListener=(name,fn)=>resizeListeners[name]=fn;c.window.removeEventListener=(name,fn)=>{if(resizeListeners[name]===fn)delete resizeListeners[name]};
run("bindConversationResizers()");assert.ok(gridClasses.has("conversation-resizable"));assert.equal(splitLeft.tabIndex,0);assert.equal(gridStyles["--inbox-width"],"275px");assert.equal(gridStyles["--contact-width"],"365px");
const down=(x,id=1)=>({button:0,isPrimary:true,clientX:x,pointerId:id,preventDefault(){}});
splitLeft.listeners.pointerdown(down(300));splitLeft.listeners.pointermove({clientX:360,pointerId:1});assert.equal(gridStyles["--inbox-width"],"335px");assert.equal(gridStyles["--contact-width"],"365px");assert.ok(gridClasses.has("is-resizing"));
splitLeft.listeners.pointerup({pointerId:1});assert.ok(!gridClasses.has("is-resizing"));assert.equal(run("readConversationWidths().left"),335);
splitRight.listeners.pointerdown(down(900,2));splitRight.listeners.pointermove({clientX:850,pointerId:2});assert.equal(gridStyles["--contact-width"],"415px");splitRight.listeners.pointercancel({pointerId:2});assert.equal(gridStyles["--contact-width"],"365px");assert.equal(run("readConversationWidths().right"),365);
splitRight.listeners.keydown({key:"ArrowLeft",shiftKey:false,preventDefault(){},stopPropagation(){}});assert.equal(gridStyles["--contact-width"],"381px");
splitGrid.clientWidth=850;resizeListeners.resize();assert.ok(Number(splitLeft.attributes["aria-valuenow"])>=180);assert.ok(Number(splitRight.attributes["aria-valuenow"])>=230);
splitGrid.clientWidth=650;resizeListeners.resize();assert.ok(gridClasses.has("conversation-compact"));assert.equal(splitLeft.tabIndex,-1);assert.ok(!gridClasses.has("conversation-resizable"));
splitGrid.clientWidth=1240;resizeListeners.resize();assert.equal(gridStyles["--inbox-width"],"335px");assert.equal(gridStyles["--contact-width"],"381px");
splitRight.listeners.dblclick({preventDefault(){}});assert.equal(gridStyles["--inbox-width"],"335px");assert.equal(gridStyles["--contact-width"],"309px");
splitLeft.listeners.pointerdown(down(300,3));splitLeft.listeners.pointerup({pointerId:3,clientX:320});assert.equal(gridStyles["--inbox-width"],"355px");
splitLeft.listeners.pointerdown(down(320,4));splitLeft.listeners.pointermove({pointerId:4,clientX:340});splitLeft.listeners.keydown({key:"Escape",preventDefault(){},stopPropagation(){}});assert.equal(gridStyles["--inbox-width"],"355px");
run("cleanupConversationResizers()");assert.equal(resizeListeners.resize,undefined);document.querySelector=oldSelector;
console.log("PASS: real pointer-drag handlers, cancel, keyboard adjustment, double-click reset, viewport clamp and saved restoration");

 // Intake workspace opens the matching client's saved intake without a modal.
run('state.contacts[0].type="Client";state.contacts[0].service="Divorce & separation";state.settings={intake_url:"https://example.test/intake"};state.intakes=[{id:"intake-a",contact:"Jordan Taylor",service:"Divorce & separation",status:"Sent",sent_date:"2026-12-18",completed_date:"",notes:"Intake details <private>"},{id:"intake-b",contact:"Different Client",service:"Property settlement",status:"Completed",notes:"Unrelated details"}];intakeWorkspace={contact:"Jordan Taylor",id:"intake-a",draft:{},dirty:false,saving:false,composer:null};selectedThread="Jordan Taylor";page="conversations";busy=false');
const intakeMarkup=run('intakeWorkspaceMarkup({name:"Jordan Taylor",p:person("Jordan Taylor")})');
for(const part of ["Intake form","Client details","Jordan Taylor","jordan@example.test","Intake information","Client intake details / notes","2026-12-18","Intake details &lt;private&gt;","Open external form","External responses are not automatically imported","Save changes"])assert.ok(intakeMarkup.includes(part),part);
assert.doesNotMatch(intakeMarkup,/Unrelated details|Different Client/);
assert.equal(run('intakeRecordFor("Jordan Taylor","intake-b")'),undefined);
assert.equal(run('intakeSafeLink("javascript:alert(1)")'),"");
assert.equal(run('intakeSafeLink("https://example.test/intake")'),"https://example.test/intake");
const intakeProfile=run('threadDetails({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:null})');assert.match(intakeProfile,/profile-fixed-identity/);assert.match(intakeProfile,/id="profile-detail-scroll"/);assert.ok(intakeProfile.indexOf("profile-fixed-identity")<intakeProfile.indexOf("profile-detail-scroll"));assert.match(intakeProfile,/data-action="intake-open"[^>]*data-id="intake-a"[^>]*aria-expanded="true"/);
const intakeThread=run('threadPanel({name:"Jordan Taylor",p:person("Jordan Taylor"),lead:null,messages:[],calls:[]})');assert.match(intakeThread,/id="thread-conversation-pane"[^>]*hidden/);assert.match(intakeThread,/id="thread-intake-pane"/);assert.match(intakeThread,/id="thread-compose"/);assert.match(intakeThread,/id="inline-intake-form"/);
c.painted=[];run('paintIntakeWorkspace=()=>painted.push(intakeWorkspace?.id||"closed");refreshInlineProfile=()=>{};captureIntakeComposer=()=>({message:"Unsent note",channel:"Note"});restoreIntakeComposer=saved=>painted.push(saved?.message||"")');
c.confirm=()=>true;run("intakeWorkspace=null;openIntakeWorkspace('Jordan Taylor','intake-a')");assert.equal(run("intakeWorkspace.id"),"intake-a");assert.equal(run("intakeWorkspace.composer.message"),"Unsent note");
run('openIntakeWorkspace("Jordan Taylor","intake-b")');assert.equal(run("intakeWorkspace.id"),"intake-a");
c.intakeField={name:"notes",value:"Edited intake details",closest:()=>({dataset:{contact:"Jordan Taylor"}})};assert.equal(run("updateIntakeDraft(intakeField)"),true);assert.equal(run("intakeWorkspace.draft.notes"),"Edited intake details");assert.equal(run("intakeWorkspace.dirty"),true);
c.confirm=()=>false;run("backFromIntakeWorkspace()");assert.equal(run("intakeWorkspace.id"),"intake-a");
c.intakeForm={dataset:{contact:"Jordan Taylor",id:"intake-a"},elements:[]};c.intakeValues={service:"Divorce & separation",status:"Completed",sent_date:"2026-12-18",completed_date:"2026-12-19",notes:"Edited intake details",contact:"Different Client"};
run('formObject=()=>intakeValues;api=async(path,method,p)=>{saved.push({path,method,p});return {id:"intake-a"}};refresh=async()=>{};busy=false');
const beforeIntake=c.saved.length;await run("saveInlineIntake(intakeForm)");assert.equal(c.saved.length,beforeIntake+1);assert.equal(c.saved.at(-1).path,"records/intakes/intake-a");assert.equal(c.saved.at(-1).method,"PUT");assert.equal(c.saved.at(-1).p.contact,"Jordan Taylor");assert.equal(c.saved.at(-1).p.notes,"Edited intake details");assert.equal(run("intakeWorkspace.dirty"),false);
run("backFromIntakeWorkspace()");assert.equal(run("intakeWorkspace"),null);assert.equal(c.painted.at(-1),"Unsent note");
run('openIntakeWorkspace("Jordan Taylor","",true)');assert.equal(run("intakeWorkspace.id"),"");c.intakeForm.dataset.id="";run('api=async(path,method,p)=>{saved.push({path,method,p});return {id:"new-intake"}}');await run("saveInlineIntake(intakeForm)");assert.equal(c.saved.at(-1).method,"POST");assert.equal(c.saved.at(-1).path,"records/intakes");assert.equal(run("intakeWorkspace.id"),"new-intake");
console.log("PASS: fixed profile markup, contact-scoped intake workspace, safe links, conversation retained, draft protection, create and update intake");

const summer=run('dialAustralianTime(Date.parse("2026-12-19T13:00:15Z"))');
assert.equal(summer.clock,"12:00:15 AM");assert.match(summer.date,/20 Dec/);assert.equal(summer.zone,"AEDT");
const winter=run('dialAustralianTime(Date.parse("2026-07-01T00:30:05Z"))');
assert.equal(winter.clock,"10:30:05 AM");assert.equal(winter.zone,"AEST");
const clockMarkup=run("dialAustralianClock()");
assert.match(clockMarkup,/Sydney, AU/);assert.match(clockMarkup,/data-dial-au-clock/);assert.match(clockMarkup,/data-dial-au-zone/);assert.match(clockMarkup,/data-dial-au-date/);
assert.match(run('dialControls("Test","+61400000000",false)'),/dial-au-time/);
assert.doesNotMatch(run('dialControls("Test","+61400000000",true)'),/dial-au-time/); // floating parent supplies one shared clock
const clockEl={textContent:"",dateTime:""},dateEl={textContent:""},zoneEl={textContent:""};
const clockRoot={querySelector:s=>s==="[data-dial-au-clock]"?clockEl:s==="[data-dial-au-date]"?dateEl:zoneEl};
const oldQueryAll=c.document.querySelectorAll;c.document.querySelectorAll=s=>s===".dial-au-time"?[clockRoot]:oldQueryAll(s);
run('dialPanelOpen=true;refreshDialAustralianClocks()');
assert.match(clockEl.textContent,/\d{1,2}:\d{2}:\d{2} [AP]M/);assert.ok(clockEl.dateTime);assert.match(zoneEl.textContent,/AEST|AEDT/);
c.document.querySelectorAll=oldQueryAll;
console.log("PASS: live Sydney Australian clock, midnight date rollover, AEST/AEDT, and no duplicate dialer clock");
