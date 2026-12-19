import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
let app=fs.readFileSync(new URL("../static/app.js",import.meta.url),"utf8");const i=app.indexOf("(async function init(){"),j=app.indexOf('window.addEventListener("focus"',i);app=app.slice(0,i)+app.slice(j);
let menu=null;const attrs={},trigger={dataset:{contactWorkflow:"a"},value:"Pending",disabled:false,isConnected:true,getBoundingClientRect:()=>({left:610,top:400,bottom:429,width:85,height:29}),setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},focus(){},closest(){return this},classList:{add(){},toggle(){}}};
const blank={querySelector:()=>null,querySelectorAll:()=>[],innerHTML:""};
function node(){return {style:{},dataset:{},innerHTML:"",className:"",addEventListener(k,fn){this[k]=fn},querySelectorAll(){return [...this.innerHTML.matchAll(/id="workflow-option-(\d+)"/g)].map(m=>({id:"workflow-option-"+m[1],classList:{toggle(){}},scrollIntoView(){}}))},getBoundingClientRect(){return {height:Math.min(250,parseFloat(this.style.maxHeight)||250)}},remove(){menu=null}}}
const c={document:{currentScript:{src:"https://crm.test/static/app.js"},querySelector:()=>blank,querySelectorAll:()=>[],addEventListener(){},createElement:()=>node(),activeElement:trigger,body:{style:{},appendChild(n){menu=n}}},window:{innerWidth:1200,innerHeight:800,addEventListener(){}},location:{pathname:"/"},URL,Intl,Date,console,setTimeout,clearTimeout,trigger,saved:[]};
vm.createContext(c);const run=s=>vm.runInContext(s,c);run(app+'\nstate={user:{role:"Owner"},contacts:[{id:"a",name:"Demo",status:"Pending"}]};changeContactWorkflow=async el=>{saved.push(el.value)};');
run("openContactWorkflowMenu(trigger)");assert.ok(menu);assert.match(menu.innerHTML,/Change status/);assert.match(menu.innerHTML,/aria-selected="true"><span class="workflow-option-dot"><\/span><span class="workflow-option-label">Pending/);assert.equal(attrs["aria-expanded"],"true");assert.equal(menu.dataset.placement,"below");assert.equal(menu.style.left,"610px");assert.equal(attrs["aria-activedescendant"],"workflow-option-2");
c.e={target:trigger,key:"ArrowDown",preventDefault(){}};assert.equal(run("contactWorkflowKeydown(e)"),true);assert.equal(attrs["aria-activedescendant"],"workflow-option-3");c.e.key="Enter";assert.equal(run("contactWorkflowKeydown(e)"),true);assert.equal(c.saved[0],"On hold");assert.equal(menu,null);assert.equal(attrs["aria-expanded"],"false");
run("openContactWorkflowMenu(trigger)");c.e.key="Escape";assert.equal(run("contactWorkflowKeydown(e)"),true);assert.equal(menu,null);
trigger.getBoundingClientRect=()=>({left:1150,top:740,bottom:769,width:48,height:29});run("openContactWorkflowMenu(trigger)");assert.equal(menu.dataset.placement,"above");assert.equal(menu.style.left,"977px");run('selectWorkflowOption("Solved")');assert.equal(c.saved.at(-1),"Solved");assert.equal(menu,null);
console.log("PASS: custom status popover, checked selection, keyboard navigation, Escape, viewport-aware positioning and chosen status");

const aAttrs={},inputAttrs={};let popover=null,selection=null;
const aTrigger={dataset:{threadAssignee:"contacts",recordId:"a"},value:"",disabled:false,isConnected:true,getBoundingClientRect:()=>({left:1110,right:1190,top:740,bottom:774,width:80,height:34}),setAttribute(k,v){aAttrs[k]=v},removeAttribute(k){delete aAttrs[k]},focus(){},closest(){return this}};
const search={value:"",setAttribute(k,v){inputAttrs[k]=v},removeAttribute(k){delete inputAttrs[k]},focus(){},closest(){return null},addEventListener(k,v){this[k]=v}};
const list={innerHTML:""};
const pNode={id:"",style:{},dataset:{},innerHTML:"",setAttribute(){},addEventListener(k,v){this[k]=v},querySelector(s){return s==="input"?search:s==="#assignment-menu-list"?list:null},querySelectorAll(){return [...list.innerHTML.matchAll(/id="(assignment-option-\d+)"[^>]*data-assignment-option="([^"]*)"[^>]*>/g)].filter(x=>!x[0].includes(" disabled")).map(x=>({id:x[1],dataset:{assignmentOption:x[2]},classList:{toggle(){}},scrollIntoView(){}}))},getBoundingClientRect(){return {height:Math.min(280,parseFloat(this.style.maxHeight)||280)}},remove(){popover=null}};
c.document.createElement=()=>pNode;c.document.body.appendChild=n=>{popover=n};c.aTrigger=aTrigger;c.search=search;c.selection=[];
run('state.user={id:"self",name:"Current User",role:"Staff"};state.users=[{id:"staff",name:"Active Staff",active:true,role:"Solicitor"}];changeThreadAssignment=async el=>selection.push(el.value)');
run('openThreadAssignmentMenu(aTrigger)');assert.ok(popover);assert.equal(aAttrs["aria-expanded"],"true");assert.match(list.innerHTML,/Active Staff/);assert.match(list.innerHTML,/Unassigned/);assert.ok(parseFloat(popover.style.left)+parseFloat(popover.style.width)<=1200);assert.ok(parseFloat(popover.style.top)<740);
search.value="active";search.input();assert.match(list.innerHTML,/Active Staff/);assert.doesNotMatch(list.innerHTML,/Unassigned/);
c.assignKey={target:search,key:"Enter",preventDefault(){}};assert.equal(run("threadAssignmentKeydown(assignKey)"),true);assert.equal(c.selection[0],"staff");assert.equal(popover,null);assert.equal(aAttrs["aria-expanded"],"false");
search.value="";run("openThreadAssignmentMenu(aTrigger)");c.assignKey.key="Escape";assert.equal(run("threadAssignmentKeydown(assignKey)"),true);assert.equal(popover,null);
console.log("PASS: searchable assignment popover placement, filtering, keyboard selection and Escape dismissal");

c.document.createElement=()=>node();c.document.body.appendChild=n=>{menu=n};
const priorityTrigger={...trigger,dataset:{threadPriority:"contacts",recordId:"a"},value:"Medium",getBoundingClientRect:()=>({left:610,top:400,bottom:429,width:85,height:29})};
c.priorityTrigger=priorityTrigger;c.priorityChosen=[];
run('state.contacts[0].priority="Medium";changeThreadPriority=async el=>priorityChosen.push(el.value)');
run("openContactWorkflowMenu(priorityTrigger)");assert.match(menu.innerHTML,/Change priority/);assert.match(menu.innerHTML,/data-workflow-option="Medium" role="option" aria-selected="true"/);
c.e={target:priorityTrigger,key:"ArrowDown",preventDefault(){}};
assert.equal(run("contactWorkflowKeydown(e)"),true);c.e.key="Enter";assert.equal(run("contactWorkflowKeydown(e)"),true);assert.equal(c.priorityChosen[0],"High");assert.equal(menu,null);
console.log("PASS: premium priority menu selection and keyboard navigation");
