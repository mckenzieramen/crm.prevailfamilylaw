import assert from "node:assert/strict";
import {callRejectionReason,createLocalRingback,createBrowserPhone,connectionOptions,normalizeNumber,SIP_WSS,SIP_HOST} from "../static/browser-phone.js";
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

// Ringback follows actual SIP alerting, not the dial button or call duration.
const cues=[];const cue={prime(){cues.push("prime")},start(){cues.push("start")},stop(){cues.push("stop")},close(){cues.push("close")}};
const ringPhone=createBrowserPhone({SimpleUser:FakeSIP,audio,ringback:cue,now:()=>now,timeoutMs:100});
await ringPhone.connect({username:"example",password:"fake"});
await ringPhone.dial("+61400000000");const oldInvite=FakeSIP.latest.invite.requestDelegate;
assert.deepEqual(cues,["prime"]);
oldInvite.onProgress({message:{statusCode:180}});oldInvite.onProgress({message:{statusCode:180}});
assert.deepEqual(cues,["prime","start"]);
FakeSIP.latest.delegate.onCallAnswered();assert.deepEqual(cues,["prime","start","stop"]);
await ringPhone.hangup();
await ringPhone.dial("+61400000000");const nextInvite=FakeSIP.latest.invite.requestDelegate;
oldInvite.onProgress({message:{statusCode:180}});assert.equal(cues.at(-1),"prime");
nextInvite.onProgress({message:{statusCode:180}});assert.equal(cues.at(-1),"start");
nextInvite.onProgress({message:{statusCode:183,body:"v=0"}});assert.equal(cues.at(-1),"stop");
nextInvite.onProgress({message:{statusCode:180}});assert.equal(cues.at(-1),"start");
await ringPhone.hangup();assert.equal(cues.at(-1),"stop");
await ringPhone.dial("+61400000000");FakeSIP.latest.invite.requestDelegate.onProgress({message:{statusCode:180}});FakeSIP.latest.invite.requestDelegate.onReject();assert.equal(cues.at(-1),"stop");
await ringPhone.disconnect();assert.equal(cues.at(-1),"close");
let generated,played=0,stopped=0,closed=0;
class FakeContext {constructor(){this.state="suspended";this.sampleRate=8000;this.destination={}}async resume(){this.state="running"}createBuffer(ch,n){generated=new Float32Array(n);return {getChannelData:()=>generated}}createBufferSource(){return {connect(){},start(){played++},stop(){stopped++},disconnect(){}}}async close(){closed++;this.state="closed"}}
const local=createLocalRingback({AudioContext:FakeContext});await local.prime();local.start();await Promise.resolve();assert.equal(played,1);assert(generated.some(x=>x!==0));assert(generated.slice(10000).every(x=>x===0));local.stop();assert.equal(stopped,1);local.close();assert.equal(closed,1);
const cancelled=createLocalRingback({AudioContext:FakeContext});cancelled.start();cancelled.stop();await new Promise(r=>setTimeout(r,0));assert.equal(played,1);cancelled.close();
console.log("PASS: ringback cadence generation, actual alerting, early media, answer, hangup, reject, stale callbacks and cancelled playback");

assert.equal(callRejectionReason({message:{statusCode:486}}).reason,"SIP 486 — Destination busy");
assert.equal(callRejectionReason({message:{statusCode:603}}).sipStatus,603);
assert.equal(callRejectionReason({}).sipStatus,null);
const diagnostic=createBrowserPhone({SimpleUser:FakeSIP,audio,ringback:cue,now:()=>now,timeoutMs:100});
await diagnostic.connect({username:"example",password:"fake"});
await diagnostic.dial("+61400000000");const delegate=FakeSIP.latest.invite.requestDelegate;
now+=2000;delegate.onProgress({message:{statusCode:180}});
now+=7000;FakeSIP.latest.delegate.onCallHangup();
assert.equal(diagnostic.snapshot().call.reason,"Ended before answer (no SIP code reported)");
assert.equal(diagnostic.snapshot().call.duration,0);assert.equal(diagnostic.snapshot().call.attemptDuration,9);assert.equal(diagnostic.snapshot().call.ringDuration,7);
delegate.onReject({message:{statusCode:486}});
assert.equal(diagnostic.snapshot().call.sipStatus,486);assert.equal(diagnostic.snapshot().call.reason,"SIP 486 — Destination busy");
await diagnostic.dial("+61400000000");const invite2=FakeSIP.latest.invite.requestDelegate;await diagnostic.hangup();invite2.onReject({message:{statusCode:487}});assert.equal(diagnostic.snapshot().call.reason,"Ended from CRM (SIP 487)");
await diagnostic.disconnect();
console.log("PASS: SIP response, late final response, local hangup and separate attempt/ring duration");


const micTrack={kind:"audio",label:"USB headset",enabled:true,readyState:"live",muted:false,stop(){this.stopped=true}};
const replacement={kind:"audio",label:"USB chosen",enabled:true,readyState:"live",stop(){this.stopped=true}};
let lastConstraints,packets=0;
const media={async enumerateDevices(){return [{kind:"audioinput",deviceId:"usb",label:"USB headset"}]},async getUserMedia(c){lastConstraints=c;return {getAudioTracks:()=>[replacement],getTracks:()=>[replacement]}}};
class MicSIP extends FakeSIP{
 constructor(url,opts){super(url,opts);const sender={track:micTrack,async replaceTrack(track){this.track=track},async getStats(){return new Map([["source",{type:"media-source",kind:"audio",audioLevel:.1}],["rtp",{type:"outbound-rtp",kind:"audio",packetsSent:++packets}]])}};this.session={sessionDescriptionHandler:{peerConnection:{getSenders:()=>[sender],iceConnectionState:"connected"}}};this.sender=sender}
 async call(target,options,invite){this.dialOptions=options;return super.call(target,options,invite)}
}
const mic=createBrowserPhone({SimpleUser:MicSIP,audio,mediaDevices:media,ringback:cue,timeoutMs:100});
await mic.connect({username:"example",password:"fake"});
assert((await mic.microphones()).some(x=>x.id==="usb"));
await mic.selectMicrophone("usb");await mic.dial("+61400000000");
assert.equal(FakeSIP.latest.dialOptions.sessionDescriptionHandlerOptions.constraints.audio.deviceId.exact,"usb");
FakeSIP.latest.delegate.onCallAnswered();
assert.equal((await mic.inspectAudio()).track,"live");
assert.equal((await mic.inspectAudio()).flow,"sending");
mic.toggleMute();await mic.repairMicrophone();
assert.equal(lastConstraints.audio.deviceId.exact,"usb");assert.equal(replacement.enabled,false);assert.equal(micTrack.stopped,true);
await mic.hangup();assert.equal(replacement.stopped,true);
await mic.disconnect();console.log("PASS: explicit microphone selection, live audio stats, replacement preserving mute, cleanup");
