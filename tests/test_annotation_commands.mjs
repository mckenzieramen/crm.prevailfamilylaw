import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
let app=fs.readFileSync(new URL("../static/app.js",import.meta.url),"utf8");
const i=app.indexOf("(async function init(){"),j=app.indexOf('window.addEventListener("focus"',i);app=app.slice(0,i)+app.slice(j);
const handlers={};let menuNode=null;const attrs={},triggerAttrs={};const trigger={setAttribute(k,v){triggerAttrs[k]=v}};
const input={name:"message",value:"",selectionStart:0,selectionEnd:0,maxLength:15000,isConnected:true,disabled:false,form:{id:"thread-compose",elements:{channel:{value:"Note"}},querySelector:()=>trigger},getBoundingClientRect:()=>({left:230,top:640,bottom:700,width:500,height:60}),setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},focus(){},setSelectionRange(s,e){this.selectionStart=s;this.selectionEnd=e},setRangeText(text,s,e){this.value=this.value.slice(0,s)+text+this.value.slice(e);this.setSelectionRange(s+text.length,s+text.length)},dispatchEvent(){}};
input.form.elements.message=input;trigger.closest=()=>input.form;
function node(){return {style:{},dataset:{},innerHTML:"",id:"",className:"",addEventListener(k,fn){this[k]=fn},querySelectorAll(){return [...this.innerHTML.matchAll(/id="annotation-command-(\d+)"/g)].map(m=>({id:"annotation-command-"+m[1],setAttribute(){},scrollIntoView(){}}))},querySelector(){return null},getBoundingClientRect(){return {height:Math.min(320,parseFloat(this.style.maxHeight)||350)}},remove(){menuNode=null}}}
const blank={querySelector:()=>null,querySelectorAll:()=>[],innerHTML:""};
const doc={currentScript:{src:"https://crm.test/static/app.js"},querySelector:()=>blank,querySelectorAll:()=>[],addEventListener:(k,v)=>handlers[k]=v,createElement:()=>node(),activeElement:input,body:{style:{},appendChild(n){menuNode=n}}};
const c={document:doc,window:{innerWidth:1230,innerHeight:800,addEventListener(){}},location:{pathname:"/"},URL,Intl,Date,console,setTimeout,clearTimeout,Event:class{},input,trigger};
vm.createContext(c);const run=s=>vm.runInContext(s,c);run(app);
function type(v,caret=v.length){input.value=v;input.setSelectionRange(caret,caret)}
type("/");assert.equal(run('annotationCommandToken(input).query'),"");assert.equal(run('annotationCommandMatches("").length'),13);
run("showAnnotationCommands(input)");assert.ok(menuNode);assert.match(menuNode.innerHTML,/Annotation commands/);assert.match(menuNode.innerHTML,/role="listbox"/);assert.equal(triggerAttrs["aria-expanded"],"true");assert.equal(menuNode.dataset.placement,"above");assert.equal(menuNode.style.left,"230px");
type("Client note\n/follow");run("showAnnotationCommands(input)");assert.match(menuNode.innerHTML,/Follow-up required/);assert.ok(!menuNode.innerHTML.includes("Wrong number"));
assert.equal(run('insertAnnotationCommand("follow-up")'),true);assert.match(input.value,/^Client note\nFollow-up required\.\nReason: /);assert.equal(input.value.includes("/follow"),false);assert.equal(menuNode,null);assert.equal(triggerAttrs["aria-expanded"],"false");assert.equal(input.value.slice(input.selectionStart-8,input.selectionStart),"Reason: ");
type("start /client",7);assert.equal(run("annotationCommandToken(input).end"),7);run("showAnnotationCommands(input)");assert.equal(run('insertAnnotationCommand("note")'),true);assert.match(input.value,/client$/);
type("https://example.com/test");assert.equal(run("annotationCommandToken(input)"),null);type("12/03/2026");assert.equal(run("annotationCommandToken(input)"),null);
type("start /no-answer next",9);assert.equal(run("annotationCommandToken(input).end"),16);run("showAnnotationCommands(input)");assert.equal(run('insertAnnotationCommand("no-answer")'),true);assert.match(input.value,/^start Call attempted; no answer\.\nNext step:  next$/);
type("/zzz");run("showAnnotationCommands(input)");assert.match(menuNode.innerHTML,/No matching commands/);
c.e={target:input,key:"Escape",preventDefault(){}};assert.equal(run("annotationCommandKeydown(e)"),true);assert.equal(menuNode,null);
type("");run("toggleAnnotationCommands(trigger)");assert.equal(input.value,"/");assert.ok(menuNode);c.e.key="ArrowDown";assert.equal(run("annotationCommandKeydown(e)"),true);c.e.key="Enter";assert.equal(run("annotationCommandKeydown(e)"),true);assert.match(input.value,/Follow-up required/);
type("/");input.form.elements.channel.value="Email";run("showAnnotationCommands(input)");assert.equal(menuNode,null);input.form.elements.channel.value="Note";type("/");run("showAnnotationCommands(input)");input.isConnected=false;run("positionAnnotationCommands()");assert.equal(menuNode,null);
console.log("PASS: slash trigger, filtering, floating placement, keyboard selection, insertion preserving note text and caret, URL/date exclusion, no matches, close, mode isolation and cleanup");
