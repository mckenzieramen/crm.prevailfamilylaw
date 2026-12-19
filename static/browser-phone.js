/* Crazytel Hybrid SIP browser calling. Credentials remain in volatile memory.
   No third-party analytics, recording, Firestore or persistent password storage. */
export const SIP_HOST="hybrid.sip.crazytel.net.au";
export const SIP_WSS="wss://hybrid.sip.crazytel.net.au:8443";
export const TURN_HOST="turn.crazytel.net";
export function normalizeNumber(value){
 const raw=String(value||"").trim().replace(/[\s().-]/g,"");
 if(!/^\+?[0-9]{6,20}$/.test(raw))throw Error("Enter a valid phone number (6–20 digits, optional leading +).");
 return raw;
}
export function connectionOptions({username,password,turnUsername="",turnPassword=""},audio,delegate){
 const name=String(username||"").trim().replace(/^sip:/i,"").replace(new RegExp("@"+SIP_HOST.replaceAll(".","\\.")+"$","i"),"");
 if(!/^[A-Za-z0-9_.-]{1,80}$/.test(name)||!password)throw Error("Enter the Hybrid trunk username and its WebRTC password.");
 if(Boolean(turnUsername)!==Boolean(turnPassword))throw Error("Enter both TURN credentials or leave both empty.");
 const iceServers=[{urls:"stun:"+TURN_HOST+":3478"}];
 if(turnUsername&&turnPassword)iceServers.push({urls:["turn:"+TURN_HOST+":3478?transport=udp","turns:"+TURN_HOST+":5349?transport=tcp"],username:turnUsername,credential:turnPassword});
 return {aor:"sip:"+name+"@"+SIP_HOST,delegate,reconnectionAttempts:0,
  media:{constraints:{audio:true,video:false},remote:{audio}},
  userAgentOptions:{authorizationUsername:name,authorizationPassword:password,logBuiltinEnabled:false,logLevel:"error",transportOptions:{server:SIP_WSS,traceSip:false},sessionDescriptionHandlerFactoryOptions:{peerConnectionConfiguration:{iceServers}}}};
}
export function registrationError(response){
 const status=Number(response?.message?.statusCode);
 const prefix=Number.isInteger(status)&&status>=300&&status<=699?"Crazytel rejected registration (SIP "+status+"). ":"Crazytel rejected registration. ";
 const detail=status===401||status===407?"Authentication failed. Copy the current WebRTC password and confirm the trunk username.":status===403?"Registration forbidden. Verify WebRTC is saved and active; test Live → Softphone in Crazytel and contact Crazytel if it also fails.":status===404?"SIP account/domain not found. Verify the exact SIP address in Crazytel.":status===408?"Registration request timed out. Check your network and try again.":status===423?"Registration interval rejected. Contact Crazytel support.":status===429||status===503?"Provider is rate-limiting or unavailable. Wait before retrying.":status>=500?"Provider server error. Try the portal Softphone or contact Crazytel.":"Verify the WebRTC settings are saved and test the portal Softphone.";
 return prefix+detail;
}
export function createBrowserPhone({SimpleUser,audio,onChange=()=>{},now=()=>Date.now(),timeoutMs=20000}){
 let user=null,epoch=0,regTimer=null,pendingReject=null,call=null,phase="disconnected",message="",closing=false;
 const busy=()=>!!call&&!call.endedAt;
 const snapshot=()=>({phase,message,call:call?{...call,duration:call.answeredAt?Math.max(0,Math.floor(((call.endedAt||now())-call.answeredAt)/1000)):0}:null,active:busy()});
 function emit(){onChange(snapshot())}
 function setPhase(next,info=""){phase=next;message=info;emit()}
 function stopMedia(client=user){
  try{for(const track of client?.localMediaStream?.getTracks()||[])track.stop()}catch{}
  if(audio){try{audio.pause();audio.srcObject=null}catch{}}
 }
 function endCall(reason="Call ended"){
  if(!busy())return;
  call.endedAt=now();call.state="ended";call.muted=false;call.reason=reason;stopMedia();emit()
 }
 async function disconnect(){
  const old=user;epoch++;user=null;clearTimeout(regTimer);regTimer=null;
  if(pendingReject){const reject=pendingReject;pendingReject=null;reject(Error("Connection cancelled."))}
  closing=true;if(busy())endCall("Disconnected");
  try{if(old){try{await old.hangup()}catch{};stopMedia(old);await old.disconnect()}}catch{}finally{closing=false;setPhase("disconnected")}
 }
 async function connect(credentials){
  if(closing||phase==="connecting"||busy())throw Error("Finish the current connection or call first.");
  if(user)await disconnect();
  if(!audio)throw Error("Browser audio element unavailable.");
  const id=++epoch;
  setPhase("connecting");
  try{
   let resolveReg,rejectReg;
   const ready=new Promise((resolve,reject)=>{resolveReg=resolve;rejectReg=reject});ready.catch(()=>{});
   pendingReject=rejectReg;
   const current=()=>id===epoch;
   const failure=(text)=>{if(!current())return;setPhase("error",text);rejectReg(Error(text))};
   const delegate={
    onRegistered(){if(!current())return;clearTimeout(regTimer);pendingReject=null;setPhase("registered");resolveReg()},
    onUnregistered(){if(current()&&!closing&&phase==="registered")setPhase("error","The phone is no longer registered. Reconnect.")},
    onServerDisconnect(){if(!current()||closing)return;failure("Connection lost. Check internet and reconnect.");if(busy())endCall("Connection lost")},
    onCallCreated(){if(current()&&busy())emit()},
    onCallReceived(){if(!current())return;call={direction:"Inbound",number:"",contact:"",state:"incoming",startedAt:now(),answeredAt:null,endedAt:null,muted:false,reason:""};emit()},
    onCallAnswered(){if(!current()||!busy())return;call.answeredAt=now();call.state="active";call.muted=false;emit();try{audio.play()?.catch(()=>{})}catch{}},
    onCallHangup(){if(current())endCall(call?.reason||"Call ended")}
   };
   user=new SimpleUser(SIP_WSS,connectionOptions(credentials,audio,delegate));
   regTimer=setTimeout(()=>failure("Crazytel registration timed out. Verify WebRTC is enabled, credentials and network."),timeoutMs);
   await Promise.race([user.connect(),ready]);
   if(!current())throw Error("Connection cancelled.");
   await Promise.race([user.register({requestDelegate:{onReject(response){failure(registrationError(response))}}}),ready]);
   await ready;return snapshot()
  }catch(e){
   if(id===epoch){const failed=user;epoch++;user=null;clearTimeout(regTimer);pendingReject=null;stopMedia(failed);try{await failed?.disconnect()}catch{};setPhase("error",String(e.message||"Unable to register with Crazytel."))}
   throw Error(e.message||"Unable to register with Crazytel.")
  }
 }
 async function dial(number,contact=""){
  const n=normalizeNumber(number);if(phase!=="registered"||!user)throw Error("Connect Crazytel first.");if(busy())throw Error("A call is already in progress.");
  call={direction:"Outbound",number:n,contact:String(contact||""),state:"dialing",startedAt:now(),answeredAt:null,endedAt:null,muted:false,reason:""};emit();
  try{await user.call("sip:"+n+"@"+SIP_HOST,{}, {requestDelegate:{
   onProgress(response){if(busy()&&!call.answeredAt){call.state=response?.message?.statusCode===180?"ringing":"dialing";emit()}},
   onReject(){if(busy())call.reason="Call rejected or unavailable"}
  }});}
  catch(e){endCall("Unable to start call");throw Error(e.name==="NotAllowedError"?"Allow microphone access and retry.":"Unable to start the call. Check microphone and Crazytel connection.")}
 }
 async function answer(){if(!busy()||call.state!=="incoming")return;call.state="dialing";emit();try{await user.answer()}catch{endCall("Unable to answer");throw Error("Unable to answer. Check microphone permission.")}}
 async function hangup(){if(!busy())return;const incoming=call.state==="incoming";call.state="ending";emit();try{if(incoming)await user.decline();else await user.hangup()}catch{endCall("Call ended locally");throw Error("Call could not be ended normally. Disconnect and reconnect if needed.")}}
 function toggleMute(){if(!busy()||call.state!=="active"||!user)return;call.muted=!call.muted;if(call.muted)user.mute();else user.unmute();emit()}
 function clearCall(){if(!busy()){call=null;emit()}}
 return {snapshot,connect,disconnect,dial,answer,hangup,toggleMute,clearCall};
}
