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
