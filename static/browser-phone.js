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
export function microphoneConstraints(deviceId="default"){return {audio:{...(deviceId&&deviceId!=="default"?{deviceId:{exact:deviceId}}:{}),echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}}
export function connectionOptions({username,password,turnUsername="",turnPassword=""},audio,delegate){
 const name=String(username||"").trim().replace(/^sip:/i,"").replace(new RegExp("@"+SIP_HOST.replaceAll(".","\\.")+"$","i"),"");
 if(!/^[A-Za-z0-9_.-]{1,80}$/.test(name)||!password)throw Error("Enter the Hybrid trunk username and its WebRTC password.");
 if(Boolean(turnUsername)!==Boolean(turnPassword))throw Error("Enter both TURN credentials or leave both empty.");
 const iceServers=[{urls:"stun:"+TURN_HOST+":3478"}];
 if(turnUsername&&turnPassword)iceServers.push({urls:["turn:"+TURN_HOST+":3478?transport=udp","turns:"+TURN_HOST+":5349?transport=tcp"],username:turnUsername,credential:turnPassword});
 return {aor:"sip:"+name+"@"+SIP_HOST,delegate,reconnectionAttempts:0,sendDTMFUsingSessionDescriptionHandler:true,
  media:{constraints:microphoneConstraints(),remote:{audio}},
  userAgentOptions:{authorizationUsername:name,authorizationPassword:password,logBuiltinEnabled:false,logLevel:"error",transportOptions:{server:SIP_WSS,traceSip:false},sessionDescriptionHandlerFactoryOptions:{peerConnectionConfiguration:{iceServers}}}};
}
export function registrationError(response){
 const status=Number(response?.message?.statusCode);
 const prefix=Number.isInteger(status)&&status>=300&&status<=699?"Crazytel rejected registration (SIP "+status+"). ":"Crazytel rejected registration. ";
 const detail=status===401||status===407?"Authentication failed. Copy the current WebRTC password and confirm the trunk username.":status===403?"Registration forbidden. Verify WebRTC is saved and active; test Live → Softphone in Crazytel and contact Crazytel if it also fails.":status===404?"SIP account/domain not found. Verify the exact SIP address in Crazytel.":status===408?"Registration request timed out. Check your network and try again.":status===423?"Registration interval rejected. Contact Crazytel support.":status===429||status===503?"Provider is rate-limiting or unavailable. Wait before retrying.":status>=500?"Provider server error. Try the portal Softphone or contact Crazytel.":"Verify the WebRTC settings are saved and test the portal Softphone.";
 return prefix+detail;
}
// Local ringback is a playback-only cue for an outbound SIP 180 response.
// Prime the AudioContext from the Call button gesture; never send tones to the microphone.
export function createLocalRingback({AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext,onIssue=()=>{}}={}){
 let endSource=null,endGeneration=0;
 let context=null,source=null,desired=false,generation=0,resuming=null,reported=false;
 function prime(){
  try{
   if(!AudioContext)return Promise.resolve(false);
   if(!context||context.state==="closed"){context=new AudioContext();reported=false}
   if(context.state==="running")return Promise.resolve(true);
   if(!resuming){const current=context;resuming=Promise.resolve(current.resume()).then(()=>current===context&&current.state==="running",()=>false).finally(()=>{if(current===context)resuming=null})}
   return resuming;
  }catch{return Promise.resolve(false)}
 }
 function stop(){
  desired=false;generation++;
  if(source){try{source.stop()}catch{}try{source.disconnect()}catch{}source=null}
 }
 function issue(){if(!reported){reported=true;onIssue("Ringback audio could not play. Check your browser sound permission and speaker output.")}}
 function start(){
  if(desired)return;desired=true;const token=++generation;
  void prime().then(ok=>{
   if(!desired||token!==generation)return;
   if(!ok||!context){issue();return}
   try{
    const rate=context.sampleRate,seconds=3,buffer=context.createBuffer(1,Math.round(rate*seconds),rate),samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){const t=i/rate,v=t<.4?t:t>=.6&&t<1?t-.6:-1;if(v<0)continue;
     const fade=Math.min(1,v/.015,(.4-v)/.015);
     samples[i]=Math.max(0,fade)*.075*(Math.sin(2*Math.PI*400*t)+Math.sin(2*Math.PI*450*t));
    }
    source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(context.destination);source.start();
   }catch{stop();issue()}
  });
 }
 function cancelEnd(){endGeneration++;if(endSource){try{endSource.stop()}catch{}try{endSource.disconnect()}catch{}endSource=null}}
 function ended(){
  stop();cancelEnd();const token=endGeneration;
  void prime().then(ok=>{if(!ok||!context||token!==endGeneration)return;
   try{const rate=context.sampleRate,buffer=context.createBuffer(1,Math.round(rate*.36),rate),samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){const t=i/rate,v=t<.12?t:t>=.20&&t<.32?t-.20:-1;if(v<0)continue;const fade=Math.max(0,Math.min(1,v/.008,(.12-v)/.008));samples[i]=.16*fade*Math.sin(2*Math.PI*480*t)}
    const cue=context.createBufferSource();endSource=cue;cue.buffer=buffer;cue.connect(context.destination);cue.onended=()=>{try{cue.disconnect()}catch{}if(endSource===cue)endSource=null};cue.start();
   }catch{issue()}
  });
 }
 function close(){stop();cancelEnd();const old=context;context=null;resuming=null;if(old)try{Promise.resolve(old.close()).catch(()=>{})}catch{}}
 return {prime,start,stop,close,ended,cancelEnd};
}
export function callRejectionReason(response){
 const status=Number(response?.message?.statusCode);
 if(!Number.isInteger(status)||status<300||status>699)return {sipStatus:null,reason:"Call rejected or unavailable (no SIP code reported)"};
 const meaning={400:"Bad call request",401:"Authentication required",402:"Payment required",403:"Call forbidden",404:"Destination not found",407:"Proxy authentication required",408:"Request timed out",410:"Destination gone",480:"Temporarily unavailable",484:"Incomplete address",486:"Destination busy",487:"Request terminated",488:"Media or session not acceptable",500:"Server error",502:"Bad gateway",503:"Service unavailable",504:"Gateway timeout",600:"Busy everywhere",603:"Declined",604:"Destination does not exist",606:"Session not acceptable"}[status]||"Call rejected or unsuccessful";
 return {sipStatus:status,reason:"SIP "+status+" — "+meaning};
}
export function createBrowserPhone({SimpleUser,audio,onChange=()=>{},now=()=>Date.now(),timeoutMs=20000,isOnline=()=>typeof navigator==="undefined"||navigator.onLine!==false,retryDelays=[2000,5000,10000,20000,30000,60000],mediaDevices=globalThis.navigator?.mediaDevices,onAudioIssue=()=>{},ringback=createLocalRingback({onIssue:onAudioIssue})}){
 let user=null,epoch=0,regTimer=null,pendingReject=null,call=null,phase="disconnected",message="",closing=false;
 let hasRegistered=false,retryTimer=null,retryIndex=0,retryInFlight=false,retryNotBefore=0;
 let dtmfTail=Promise.resolve();
 let microphoneId="default",audioTimer=null,audioSwitchBusy=false,audioSwitchAgain=false,audioListening=false,ringbackEligible=false,ringbackPlaying=false,ringbackListening=false;
 const replacementTracks=new Set();
 let statsPrevious=null;
 const peer=()=>user?.session?.sessionDescriptionHandler?.peerConnection;
 const audioSender=pc=>pc?.getSenders?.().find(s=>s.track?.kind==="audio")||pc?.getTransceivers?.().find(t=>t.receiver?.track?.kind==="audio")?.sender;
 async function microphones(){const devices=await mediaDevices?.enumerateDevices?.()||[];return [{id:"default",label:"System default microphone"},...devices.filter(d=>d.kind==="audioinput"&&d.deviceId&&d.deviceId!=="default"&&d.deviceId!=="communications").map((d,i)=>({id:d.deviceId,label:d.label||"Microphone "+(i+1)}))]}
 function selectedMicrophone(){return microphoneId}
 async function selectMicrophone(id){if(typeof id!=="string"||!id||id.length>512)throw Error("Select a valid microphone.");if(busy()&&call.state!=="active")throw Error("Wait until the call connects.");if(busy())await switchDefaultMic(id,true);microphoneId=id;statsPrevious=null;return id}
 async function testMicrophone(){if(busy())throw Error("Use the live audio check during a call.");if(!mediaDevices?.getUserMedia)throw Error("Microphone access is unavailable.");const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)throw Error("Microphone level testing is unsupported.");let ctx,stream,source,analyser;try{ctx=new Context();await ctx.resume();stream=await mediaDevices.getUserMedia(microphoneConstraints(microphoneId));const track=stream.getAudioTracks()[0];if(!track||track.readyState==="ended")throw Error("No live microphone.");source=ctx.createMediaStreamSource(stream);analyser=ctx.createAnalyser();analyser.fftSize=2048;source.connect(analyser);const samples=new Float32Array(analyser.fftSize);let peak=0;for(let i=0;i<24;i++){analyser.getFloatTimeDomainData(samples);const rms=Math.sqrt(samples.reduce((v,n)=>v+n*n,0)/samples.length);peak=Math.max(peak,rms);await new Promise(resolve=>setTimeout(resolve,100))}return {label:track.label||"Microphone",deviceId:track.getSettings?.().deviceId||microphoneId,detected:peak>=0.008,level:peak}}catch(e){if(e.name==="NotAllowedError")throw Error("Microphone permission blocked. Allow it in Chrome site settings or Windows.");if(e.name==="NotFoundError"||e.name==="OverconstrainedError")throw Error("Selected microphone unavailable. Choose another device.");throw e}finally{try{source?.disconnect();analyser?.disconnect()}catch{}for(const t of stream?.getTracks?.()||[])t.stop();try{await ctx?.close()}catch{}}}
 async function inspectAudio(){const currentCall=call,pc=peer(),sender=audioSender(pc);if(!busy()||call.state!=="active")return null;const track=sender?.track;let out={label:track?.label||"",deviceId:track?.getSettings?.().deviceId||"",track:!track?"missing":track.readyState==="ended"?"ended":!track.enabled?"muted":track.muted?"unavailable":"live",level:null,packets:null,flow:"unknown",ice:pc?.iceConnectionState||"unknown"};try{const reports=await (sender?.getStats?.()||pc?.getStats?.());if(currentCall!==call||!busy())return null;let packets=0,hasPackets=false;reports?.forEach(s=>{if(s.kind!=="audio"&&s.mediaType!=="audio")return;if(s.type==="media-source"&&typeof s.audioLevel==="number")out.level=Math.max(out.level??0,s.audioLevel);if(s.type==="outbound-rtp"&&typeof s.packetsSent==="number"){packets+=s.packetsSent;hasPackets=true}});if(hasPackets){out.packets=packets;if(statsPrevious?.call===currentCall&&statsPrevious.sender===sender&&statsPrevious.packets<=packets)out.flow=packets>statsPrevious.packets?"sending":"idle";statsPrevious={call:currentCall,sender,packets}}}catch{}return out}

 const busy=()=>!!call&&!call.endedAt;
 const snapshot=()=>({phase,message,call:call?{...call,duration:call.answeredAt!=null?Math.max(0,Math.floor(((call.endedAt??now())-call.answeredAt)/1000)):0,attemptDuration:Math.max(0,Math.floor(((call.endedAt??now())-call.startedAt)/1000)),ringDuration:call.rangAt!=null?Math.max(0,Math.floor(((call.answeredAt??call.endedAt??now())-call.rangAt)/1000)):null}:null,active:busy()});
 function syncRingback(){
  const remotePlaying=!!audio?.srcObject&&!audio.paused&&audio.readyState>=2;
  const shouldPlay=busy()&&call.direction==="Outbound"&&call.state==="ringing"&&ringbackEligible&&!remotePlaying;
  if(shouldPlay&&!ringbackPlaying){ringbackPlaying=true;ringback.start()}
  else if(!shouldPlay&&ringbackPlaying){ringbackPlaying=false;ringback.stop()}
 }
 function observeRingbackAudio(){if(!ringbackListening&&audio?.addEventListener){for(const name of ["playing","pause","waiting","emptied"])audio.addEventListener(name,syncRingback);ringbackListening=true}}
 function stopRingback(){ringbackEligible=false;if(ringbackPlaying){ringbackPlaying=false;ringback.stop()}if(ringbackListening){for(const name of ["playing","pause","waiting","emptied"])audio.removeEventListener?.(name,syncRingback);ringbackListening=false}}
 function emit(){syncRingback();onChange(snapshot())}
 function setPhase(next,info=""){if(phase===next&&message===info)return;phase=next;message=info;emit()}
 function clearRetry(){clearTimeout(retryTimer);retryTimer=null;retryIndex=0;retryInFlight=false;retryNotBefore=0}
 // Do not request microphone access until a user has started or answered a call.
 // Follow the OS default speaker/headset. Keep a working mic if switching fails.
 function useDefaultOutput(){
  if(!audio||typeof audio.setSinkId!=="function"||!audio.sinkId||audio.sinkId==="default")return;
  try{Promise.resolve(audio.setSinkId("default")).catch(()=>{})}catch{}
 }
 function scheduleAudioSwitch(){
  useDefaultOutput();
  if(!busy()||call.state!=="active"||!mediaDevices?.getUserMedia)return;
  if(audioSwitchBusy){audioSwitchAgain=true;return}
  clearTimeout(audioTimer);audioTimer=setTimeout(()=>{audioTimer=null;void switchDefaultMic(microphoneId).catch(()=>{})},250)
 }
 async function switchDefaultMic(deviceId=microphoneId,manual=false){
  if(audioSwitchBusy||!busy()||call.state!=="active"||!mediaDevices?.getUserMedia){if(manual)throw Error("Microphone is busy or unavailable. Retry when connected.");return}
  const currentCall=call,client=user,pc=peer();
  const sender=audioSender(pc);if(!sender?.replaceTrack){if(manual)throw Error("No negotiated audio sender. Hang up and retry.");return}
  audioSwitchBusy=true;let stream=null,next=null,installed=false;
  try{
   stream=await mediaDevices.getUserMedia(microphoneConstraints(deviceId));
   next=stream.getAudioTracks()[0];if(!next)throw Error("No microphone");
   if(call!==currentCall||user!==client||!busy()||call.state!=="active"){if(manual)throw Error("Call ended before microphone changed.");return}
   const previous=sender.track;next.enabled=!currentCall.muted;
   await sender.replaceTrack(next);
   if(call!==currentCall||user!==client||!busy()||call.state!=="active"){if(manual)throw Error("Call ended before microphone changed.");return}
   next.enabled=!currentCall.muted;installed=true;replacementTracks.add(next);
   const local=client.localMediaStream;
   if(local){try{if(previous)local.removeTrack(previous);local.addTrack(next)}catch{}}
   if(previous&&previous!==next){replacementTracks.delete(previous);previous.stop()}statsPrevious=null;
  }catch(e){
   if(manual)throw Error(e.name==="NotAllowedError"?"Allow microphone access in Chrome and Windows.":e.name==="NotFoundError"||e.name==="OverconstrainedError"?"Selected microphone is unavailable. Choose another.":e.message||"Could not replace microphone.");
   if(call===currentCall&&busy()&&call.state==="active")onAudioIssue("Could not switch microphone automatically. Choose another microphone in Audio settings.");
  }finally{
   for(const t of stream?.getTracks?.()||[]){if(!installed||t!==next)t.stop()}
   audioSwitchBusy=false;
   if(audioSwitchAgain){audioSwitchAgain=false;scheduleAudioSwitch()}
  }
 }
 function startAudioRouting(){
  useDefaultOutput();
  if(!audioListening&&mediaDevices?.addEventListener){mediaDevices.addEventListener("devicechange",scheduleAudioSwitch);audioListening=true}
 }
 function stopAudioRouting(){
  clearTimeout(audioTimer);audioTimer=null;audioSwitchAgain=false;
  if(audioListening){mediaDevices?.removeEventListener?.("devicechange",scheduleAudioSwitch);audioListening=false}
  for(const t of replacementTracks){try{t.stop()}catch{}}replacementTracks.clear()
 }
 function stopMedia(client=user){
  stopRingback();stopAudioRouting();
  try{for(const track of client?.localMediaStream?.getTracks()||[])track.stop()}catch{}
  if(audio){try{audio.pause();audio.srcObject=null}catch{}}
 }
 function endCall(reason="Call ended"){
  if(!busy())return;
  call.endedAt=now();call.state="ended";call.muted=false;call.reason=reason;stopMedia();if(!closing)ringback.ended?.();emit()
 }
 async function disconnect(){
  const old=user;epoch++;user=null;hasRegistered=false;clearRetry();clearTimeout(regTimer);regTimer=null;
  if(pendingReject){const reject=pendingReject;pendingReject=null;reject(Error("Connection cancelled."))}
  closing=true;if(busy())endCall("Disconnected");stopRingback();ringback.close();
  try{if(old){try{Promise.resolve(old.hangup()).catch(()=>{})}catch{};stopMedia(old);await old.disconnect()}}catch{}finally{closing=false;setPhase("disconnected")}
 }
 // Keep only the current SIP client in memory; never persist its credentials.
 // Retry the same client, rather than creating additional SIP registrations.
 function scheduleRetry(delay){
  if(closing||!user||!hasRegistered||phase!=="reconnecting")return;
  if(!isOnline()){clearTimeout(retryTimer);retryTimer=null;setPhase("reconnecting","Waiting for internet. Crazytel will reconnect automatically.");return}
  if(retryTimer!==null||retryInFlight)return;
  const wait=Math.max(delay??retryDelays[Math.min(retryIndex,retryDelays.length-1)],retryNotBefore-now(),0);
  const id=epoch;retryTimer=setTimeout(()=>{retryTimer=null;void retryConnection(id)},wait);
 }
 function recovering(info="Connection interrupted. Reconnecting automatically…"){
  if(!hasRegistered||closing||!user)return;
  setPhase("reconnecting",info);scheduleRetry();
 }
 async function retryConnection(id){
  if(id!==epoch||!user||closing||phase!=="reconnecting"||retryInFlight)return;
  if(!isOnline()){scheduleRetry();return}
  if(retryNotBefore>now()){scheduleRetry();return}
  retryInFlight=true;const client=user;retryIndex++;
  try{
   await client.connect();
   // SIP.js may already have registered on transport recovery.
   if(id===epoch&&phase==="reconnecting")await client.register();
  }catch{/* back off and retry; a permanent SIP rejection is handled below */}
  finally{if(id===epoch){retryInFlight=false;if(phase==="reconnecting")scheduleRetry()}}
 }
 function networkChanged(){
  if(!hasRegistered||closing||!user)return;
  if(!isOnline()&&phase==="registered"){recovering("Waiting for internet. Crazytel will reconnect automatically.");return}
  if(phase!=="reconnecting")return;
  if(!isOnline()){clearTimeout(retryTimer);retryTimer=null;setPhase("reconnecting","Waiting for internet. Crazytel will reconnect automatically.");return}
  setPhase("reconnecting","Internet is available. Reconnecting automatically…");
  clearTimeout(retryTimer);retryTimer=null;scheduleRetry(0);
 }
 async function connect(credentials){
  if(closing||phase==="connecting"||busy())throw Error("Finish the current connection or call first.");
  if(user)await disconnect();
  if(!audio)throw Error("Browser audio element unavailable.");
  const id=++epoch;hasRegistered=false;clearRetry();
  setPhase("connecting");
  try{
   let resolveReg,rejectReg;
   const ready=new Promise((resolve,reject)=>{resolveReg=resolve;rejectReg=reject});ready.catch(()=>{});
   pendingReject=rejectReg;
   const current=()=>id===epoch;
   const failure=(text)=>{if(!current())return;setPhase("error",text);rejectReg(Error(text))};
   function handleRejection(response){
    if(!current())return;
    const info=registrationError(response),status=Number(response?.message?.statusCode);
    if(!hasRegistered){failure(info);return}
    if([408,429,500,502,503,504].includes(status)){
     // Observe provider throttling instead of repeatedly attempting authentication.
     const header=Number(response?.message?.getHeader?.("Retry-After"));
     if(status===429||status===503||header>0){
      retryNotBefore=Math.max(retryNotBefore,now()+Math.max(60000,Number.isFinite(header)?header*1000:0));
      clearTimeout(retryTimer);retryTimer=null;
     }
     recovering(info+" Retrying automatically.");return
    }
    // Invalid credentials, forbidden or other permanent rejection: stop retrying.
    const rejected=user;epoch++;user=null;hasRegistered=false;clearRetry();clearTimeout(regTimer);regTimer=null;pendingReject=null;
    if(busy())endCall("Registration rejected");
    stopMedia(rejected);try{Promise.resolve(rejected?.disconnect()).catch(()=>{})}catch{}
    setPhase("error",info);
   }
   function registered(){if(!current()||closing)return;clearTimeout(regTimer);regTimer=null;pendingReject=null;hasRegistered=true;clearRetry();setPhase("registered");resolveReg()}
   const delegate={
    onRegistered:registered,
    onUnregistered(){if(current()&&!closing&&hasRegistered)recovering("Registration interrupted. Reconnecting automatically…")},
    onServerDisconnect(){if(!current()||closing)return;if(busy())endCall("Connection lost");if(hasRegistered)recovering();else failure("Connection lost. Check internet and reconnect.")},
    onCallCreated(){if(current()&&busy())emit()},
    onCallReceived(){if(!current())return;call={direction:"Inbound",number:"",contact:"",state:"incoming",startedAt:now(),answeredAt:null,endedAt:null,muted:false,reason:""};emit()},
    onCallAnswered(){if(!current()||!busy())return;call.answeredAt=now();call.state="active";call.muted=false;startAudioRouting();const sender=audioSender(peer());if(sender?.track&&sender.track.readyState!=="ended"){sender.track.enabled=true}else if(sender)scheduleAudioSwitch();emit();try{audio.play()?.catch(()=>{})}catch{}},
    onCallHangup(){if(current())endCall(call?.reason||(call?.localHangup?"Ended from CRM":call?.answeredAt!=null?"Call ended":"Ended before answer (no SIP code reported)"))}
   };
   user=new SimpleUser(SIP_WSS,connectionOptions(credentials,audio,delegate));
   regTimer=setTimeout(()=>failure("Crazytel registration timed out. Verify WebRTC is enabled, credentials and network."),timeoutMs);
   await Promise.race([user.connect(),ready]);
   if(!current())throw Error("Connection cancelled.");
   await Promise.race([user.register({requestDelegate:{onAccept:registered,onReject:handleRejection,onRedirect:handleRejection}}),ready]);
   await ready;return snapshot()
  }catch(e){
   if(id===epoch){const failed=user;epoch++;user=null;hasRegistered=false;clearRetry();clearTimeout(regTimer);regTimer=null;pendingReject=null;stopMedia(failed);try{await failed?.disconnect()}catch{};setPhase("error",String(e.message||"Unable to register with Crazytel."))}
   throw Error(e.message||"Unable to register with Crazytel.")
  }
 }
 async function dial(number,contact=""){
  const n=normalizeNumber(number);if(phase!=="registered"||!user)throw Error("Connect Crazytel first.");if(busy())throw Error("A call is already in progress.");
  call={direction:"Outbound",number:n,contact:String(contact||""),state:"dialing",startedAt:now(),answeredAt:null,endedAt:null,muted:false,reason:""};ringbackEligible=false;ringback.cancelEnd?.();void ringback.prime();observeRingbackAudio();emit();
  const outboundCall=call,client=user;
  try{await client.call("sip:"+n+"@"+SIP_HOST,{sessionDescriptionHandlerOptions:{constraints:microphoneConstraints(microphoneId)}}, {requestDelegate:{
   onProgress(response){if(call!==outboundCall||user!==client||!busy()||call.answeredAt||call.state==="ending")return;const status=Number(response?.message?.statusCode);
    if(status===180){call.state="ringing";call.rangAt??=now();ringbackEligible=true}
    else if(status===183&&response?.message?.body){ringbackEligible=false;call.state="dialing"}
    emit()
   },
   onReject(response){if(call!==outboundCall||user!==client||call.answeredAt!=null)return;const result=callRejectionReason(response);call.sipStatus=result.sipStatus;const reason=call.localHangup?"Ended from CRM"+(result.sipStatus?" (SIP "+result.sipStatus+")":""):result.reason;call.reason=reason;if(busy())endCall(reason);else if(call.endedAt!=null)emit()}
  }});}
  catch(e){if(call===outboundCall&&user===client)endCall("Unable to start call");if(["NotAllowedError","NotFoundError","NotReadableError","OverconstrainedError","AbortError"].includes(e.name))onAudioIssue("Microphone could not be opened. Check permission, input device or another app using it.");throw Error(e.name==="NotAllowedError"?"Allow microphone access and retry.":"Unable to start the call. Check microphone and Crazytel connection.")}
 }
 async function answer(){if(!busy()||call.state!=="incoming")return;ringback.cancelEnd?.();void ringback.prime();call.state="dialing";emit();try{await user.answer({sessionDescriptionHandlerOptions:{constraints:microphoneConstraints(microphoneId)}})}catch(e){endCall("Unable to answer");if(["NotAllowedError","NotFoundError","NotReadableError","OverconstrainedError","AbortError"].includes(e?.name))onAudioIssue("Microphone could not be opened. Check permission, input device or another app using it.");throw Error("Unable to answer. Check microphone permission.")}}
 async function hangup(){if(!busy())return;void ringback.prime();const ending=call,incoming=call.state==="incoming";call.localHangup=true;call.reason=incoming?"Declined from CRM":"Ended from CRM";call.state="ending";emit();try{if(incoming)await user.decline();else await user.hangup();if(call===ending)endCall(call.reason||"Ended from CRM")}catch{if(call===ending)endCall("Call ended locally");throw Error("Call could not be ended normally. Disconnect and reconnect if needed.")}}
 function toggleMute(){if(!busy()||call.state!=="active"||!user)return;call.muted=!call.muted;if(call.muted)user.mute();else user.unmute();emit()}
 // Use negotiated RTP telephone-event tones for IVR, not the dial input.
 // Space fast successive presses so RTCDTMFSender does not replace a pending tone.
 async function sendDTMF(value){
  const digit=String(value||"");if(!/^[0-9*#]$/.test(digit))throw Error("Invalid phone menu digit.");
  if(!busy()||call.state!=="active"||!user)throw Error("Wait until the call is connected.");
  const currentCall=call,client=user;
  const send=dtmfTail.then(async()=>{
   if(call!==currentCall||user!==client||!busy()||call.state!=="active")throw Error("The call is no longer connected.");
   if(typeof client.sendDTMF!=="function")throw Error("This browser phone does not support phone menu tones.");
   try{await client.sendDTMF(digit)}catch{throw Error("Unable to send phone menu tone. Try again.")}
  });
  dtmfTail=send.catch(()=>{}).then(()=>new Promise(resolve=>setTimeout(resolve,200)));
  return send;
 }
 function clearCall(){if(!busy()){call=null;statsPrevious=null;emit()}}
 return {snapshot,connect,disconnect,networkChanged,dial,answer,hangup,toggleMute,sendDTMF,clearCall,microphones,selectedMicrophone,selectMicrophone,testMicrophone,inspectAudio,repairMicrophone:()=>selectMicrophone(microphoneId)};
}
