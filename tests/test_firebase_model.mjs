import assert from "node:assert/strict";
import {clean,cleanSettings,validateRecord} from "../static/validation.js";
import {SCHEMA,CFG} from "../static/schema.js";
import {readableProfile,roleFor,updateDay} from "../static/booking.js";
import {firebaseConfig} from "../static/firebase-config.js";
assert.equal(firebaseConfig.projectId,"crmprevailfamilylaw");
assert.equal(firebaseConfig.authDomain,"crmprevailfamilylaw.firebaseapp.com");
assert.equal(readableProfile({Admin:true,Active:true},"owner","owner@example.test").role,"Owner");
assert.equal(roleFor({Admin:false,Role:"Solicitor"}),"Solicitor");
assert.throws(()=>readableProfile({Admin:"true",Active:"true"},"x","x@example.test"));
assert.throws(()=>readableProfile({Active:true,Email:"other@example.test"},"x","x@example.test"));
assert.equal(roleFor({Admin:"true"}),"Staff");
const date="2027-01-04";
const input={contact:"Example",service:"Family law advice",date,time:"10:00",duration:30,status:"Scheduled",fee:99};
const valid=clean("appointments",input);validateRecord("appointments",valid,CFG);
let slots=updateDay({},"first",valid);
assert.throws(()=>updateDay(slots,"second",{...valid,time:"10:15"}));
assert.equal(Object.keys(updateDay(slots,"second",{...valid,time:"10:30"})).length,2);
assert.equal(Object.keys(updateDay(slots,"first",null)).length,0);
assert.throws(()=>validateRecord("appointments",{...valid,time:"18:30"},CFG));
assert.throws(()=>validateRecord("appointments",{...valid,date:"2027-01-02"},CFG));
assert.throws(()=>cleanSettings({office_start:"19:00"},CFG));
assert.equal(cleanSettings({consultation_fee:99},CFG).consultation_fee,99);
assert.equal(Object.keys(SCHEMA).length,9);
console.log("PASS: Firebase profile roles, UID membership validation, record validation, booking conflict logic and firm settings.");

for(const status of ["Answered","No answer","Left voicemail","Voicemail full","Rejected","Wrong number","Busy","Missed","Failed","Voicemail"]){const call=clean("calls",{contact:"Example",status,followup_status:"Need follow-up",date:"2026-12-19",time:"19:00",next_followup:"2026-12-21",duration:2});validateRecord("calls",call,CFG);assert.equal(call.status,status);assert.equal(call.followup_status,"Need follow-up")}
assert.equal(clean("calls",{contact:"Legacy",status:"Voicemail"}).followup_status,"");assert.throws(()=>clean("calls",{contact:"Example",status:"Incorrect"}));assert.throws(()=>clean("calls",{contact:"Example",followup_status:"Unknown"}));
console.log("PASS: expanded call outcomes and follow-up decisions validated; legacy voicemail records remain valid");

// Name-keyed history must move only its association fields, with no accidental merge.
const {profileRenameLinks}=await import("../static/firebase-store.js");
const doc=(id,kind,data)=>({id,data:{kind,data},updateTime:"2026-12-19T00:00:00Z"});
const currentContact=doc("c","contacts",{name:"Jordan Taylor",email:"jordan@example.test",phone:"0400123456"});
const pairedLead=doc("l","leads",{name:"Jordan Taylor",email:"jordan@example.test"});
const histories=[doc("call","calls",{contact:"Jordan Taylor",notes:"Original call notes",phone:"0400123456"}),doc("msg","conversations",{contact:"Jordan Taylor",status:"Sent",message:"Original message"}),doc("task","tasks",{contact:"Jordan Taylor"}),doc("appt","appointments",{contact:"Jordan Taylor"}),doc("intake","intakes",{contact:"Jordan Taylor"})];
const other=doc("other","contacts",{name:"Different Client"});
const docs=[currentContact,pairedLead,...histories,other];
const links=profileRenameLinks(docs,"contacts","c","Jordan Taylor","Jordan A. Taylor");
assert.deepEqual(links.map(x=>[x.doc.id,x.key]),[["l","name"],["call","contact"],["msg","contact"],["task","contact"],["appt","contact"],["intake","contact"]]);
assert.equal(histories[0].data.data.notes,"Original call notes");
assert.equal(histories[1].data.data.message,"Original message");
assert.throws(()=>profileRenameLinks(docs,"contacts","c","Jordan Taylor","Different Client"),/already linked/);
assert.throws(()=>profileRenameLinks([...docs,doc("dup","contacts",{name:"Jordan Taylor"})],"contacts","c","Jordan Taylor","New Name"),/Multiple records/);
assert.throws(()=>profileRenameLinks([currentContact,doc("bad","leads",{name:"Jordan Taylor",email:"other@example.test"})],"contacts","c","Jordan Taylor","New Name"),/different contact details/);
assert.throws(()=>profileRenameLinks([currentContact,...Array.from({length:99},(_,i)=>doc("x"+i,"calls",{contact:"Jordan Taylor"}))],"contacts","c","Jordan Taylor","New Name"),/too many linked records/);
assert.equal(profileRenameLinks(docs,"contacts","c","Jordan Taylor","Jordan Taylor").length,0);
console.log("PASS: safe profile renaming links, duplicate/collision and batch-size guards");

for(const status of ["","Open","Pending","On hold","Solved","Closed"])assert.equal(clean("contacts",{name:"Example",status}).status,status);
assert.equal(clean("contacts",{name:"Legacy record"}).status,"");
assert.throws(()=>clean("contacts",{name:"Example",status:"Unknown"}),/Invalid status/);
assert.equal(clean("contacts",{name:"Example",status:"Pending",notes:"Call back"}).notes,"Call back");

const assignedContact=clean("contacts",{name:"Assigned example",assigned:"Team Member",assigned_uid:"staffUID",assigned_by:"Owner",assigned_by_uid:"ownerUID"});
assert.equal(assignedContact.assigned,"Team Member");assert.equal(assignedContact.assigned_uid,"staffUID");
assert.equal(clean("contacts",{name:"Legacy"}).assigned,"");
console.log("PASS: contacts support persistent assignment metadata and legacy unassigned records");

for(const priority of ["","Low","Medium","High","Urgent"])assert.equal(clean("contacts",{name:"Example",priority}).priority,priority);
for(const priority of ["Normal","Low","Medium","High","Urgent"])assert.equal(clean("leads",{name:"Example",source:"Website",service:"Family law advice",priority}).priority,priority);
assert.throws(()=>clean("contacts",{name:"Example",priority:"Invalid"}));
assert.equal(clean("contacts",{name:"Legacy"}).priority,"");
console.log("PASS: persistent contact priority and compatible lead priority validation");
