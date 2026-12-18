import assert from "node:assert/strict";
import {createBrowserPhone,connectionOptions,normalizeNumber,SIP_WSS,SIP_HOST} from "../static/browser-phone.js";
class FakeSIP {
 static latest;
 constructor(url,options){this.url=url;this.options=options;this.delegate=options.delegate;FakeSIP.latest=this}
 async connect(){this.connected=true}
 async register(){this.delegate.onRegistered()}
 async disconnect(){this.connected=false}
 async call(target,options,invite){this.target=target;this.invite=invite;this.delegate.onCallCreated()}
 async hangup(){this.delegate.onCallHangup()}
 async decline(){this.delegate.onCallHangup()}
 async answer(){this.delegate.onCallAnswered()}
 mute(){this.muted=true}unmute(){this.muted=false}
}
const audio={pause(){},play(){return Promise.resolve()},srcObject:null};
let now=100000;let snapshot;
const phone=createBrowserPhone({SimpleUser:FakeSIP,audio,now:()=>now,onChange:x=>snapshot=x,timeoutMs:100});
assert.equal(phone.snapshot().phase,"disconnected");
await assert.rejects(phone.dial("+61400000000"),/Connect Crazytel/);
assert.equal(normalizeNumber("+61 400-000-000"),"+61400000000");
assert.throws(()=>normalizeNumber("sip:attacker@other.test"),/valid phone/);
assert.throws(()=>connectionOptions({username:"x@other.test",password:"test"},audio,{}),/Hybrid trunk username/);
await phone.connect({username:"ct-example",password:"example-not-real"});
assert.equal(snapshot.phase,"registered");assert.equal(FakeSIP.latest.url,SIP_WSS);
assert.equal(FakeSIP.latest.options.aor,"sip:ct-example@"+SIP_HOST);
assert(!JSON.stringify(snapshot).includes("example-not-real"));
await phone.dial("+61 400 000 000","Example Contact");assert.equal(snapshot.call.state,"dialing");
assert.equal(FakeSIP.latest.target,"sip:+61400000000@"+SIP_HOST);
await assert.rejects(phone.dial("+61411111111"),/already in progress/);
FakeSIP.latest.invite.requestDelegate.onProgress({message:{statusCode:180}});
assert.equal(snapshot.call.state,"ringing");
FakeSIP.latest.delegate.onCallAnswered();assert.equal(snapshot.call.state,"active");
phone.toggleMute();assert(FakeSIP.latest.muted);assert(snapshot.call.muted);phone.toggleMute();assert(!FakeSIP.latest.muted);
now+=61000;await phone.hangup();assert.equal(snapshot.call.state,"ended");assert.equal(snapshot.call.duration,61);
phone.clearCall();assert.equal(snapshot.call,null);
FakeSIP.latest.delegate.onCallReceived();assert.equal(snapshot.call.state,"incoming");
await phone.answer();assert.equal(snapshot.call.state,"active");await phone.hangup();assert.equal(snapshot.call.direction,"Inbound");
await phone.disconnect();assert.equal(snapshot.phase,"disconnected");assert.equal(snapshot.active,false);
class RejectSIP extends FakeSIP {async register(options){options.requestDelegate.onReject()}}
const rejected=createBrowserPhone({SimpleUser:RejectSIP,audio,timeoutMs:50});
await assert.rejects(rejected.connect({username:"example",password:"fake"}),/rejected registration/);assert.equal(rejected.snapshot().phase,"error");
class SilentSIP extends FakeSIP {async register(){}}
const timeout=createBrowserPhone({SimpleUser:SilentSIP,audio,timeoutMs:10});
await assert.rejects(timeout.connect({username:"example",password:"fake"}),/timed out/);
console.log("PASS: WebRTC registration, rejected/timeout handling, validated dialing, actual SIP events, call timer, mute, hangup, incoming, disconnect");
