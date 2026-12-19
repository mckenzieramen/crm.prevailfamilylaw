/* Opt-in, device-local Crazytel storage. Not a password manager: the browser
 * profile holds both an origin-scoped non-extractable key and ciphertext.
 * Same-origin scripts and a compromised device can still access credentials.
 * The CRM reads the profile only after verifying the signed-in member.
 * Never upload the record or write a plaintext password to web storage. */
const DATABASE="prevail-phone-device-v1", STORE="connection";
const encoder=new TextEncoder(), decoder=new TextDecoder("utf-8",{fatal:true});
function accountKey(uid){if(typeof uid!=="string"||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error("Invalid CRM account.");return uid}
function normalize(value){
 const {username,password,turnUsername="",turnPassword=""}=value||{};
 const name=typeof username==="string"?username.trim().replace(/^sip:/i,"").replace(/@hybrid\.sip\.crazytel\.net\.au$/i,""):"";
 if(!/^[A-Za-z0-9_.-]{1,80}$/.test(name)||typeof password!=="string"||!password||password.length>512||typeof turnUsername!=="string"||typeof turnPassword!=="string"||turnUsername.length>512||turnPassword.length>512||Boolean(turnUsername)!==Boolean(turnPassword))throw Error("Invalid phone credentials.");
 return {username:name,password,turnUsername,turnPassword}
}
function cryptoAPI(){if(!globalThis.isSecureContext||!globalThis.crypto?.subtle||!globalThis.indexedDB)throw Error("Remember this device requires a secure browser with local storage enabled.");return globalThis.crypto}
function operation(mode,action){
 return new Promise((resolve,reject)=>{
  let db=null,tx=null,value,settled=false;const done=(err)=>{if(settled)return;settled=true;clearTimeout(timer);try{db?.close()}catch{};if(err)reject(err);else resolve(value)};
  const timer=setTimeout(()=>{try{tx?.abort()}catch{};done(Error("Device storage timed out."))},7000);
  try{
   const open=indexedDB.open(DATABASE,1);
   open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains(STORE))open.result.createObjectStore(STORE,{keyPath:"uid"})};
   open.onerror=()=>done(Error("Device storage unavailable."));
   open.onblocked=()=>done(Error("Device storage is blocked."));
   open.onsuccess=()=>{db=open.result;if(settled){db.close();return}try{
    tx=db.transaction(STORE,mode);tx.oncomplete=()=>done();tx.onabort=()=>done(Error("Device storage transaction cancelled."));tx.onerror=()=>done(Error("Device storage transaction failed."));
    const req=action(tx.objectStore(STORE));req.onsuccess=()=>{value=req.result};req.onerror=()=>done(Error("Device storage request failed."));
   }catch(e){done(e)}};
  }catch(e){done(e)}
 });
}
const aad=uid=>encoder.encode("prevail-phone-device/v1:"+uid);
export async function rememberPhone(uid,credentials){
 uid=accountKey(uid);const c=cryptoAPI(),clean=normalize(credentials);
 const key=await c.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),iv=c.getRandomValues(new Uint8Array(12));
 const plain=encoder.encode(JSON.stringify(clean));let ciphertext;
 try{ciphertext=await c.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(uid)},key,plain)}finally{plain.fill(0)}
 await operation("readwrite",store=>store.put({uid,version:1,key,iv,ciphertext}));
}
export async function readRememberedPhone(uid){
 uid=accountKey(uid);const c=cryptoAPI(),record=await operation("readonly",store=>store.get(uid));
 if(!record)return null;
 if(record.version!==1||record.uid!==uid||record.key?.algorithm?.name!=="AES-GCM"||record.key.extractable!==false||record.iv?.byteLength!==12||!record.ciphertext||record.ciphertext.byteLength>8192)throw Error("Saved phone connection is invalid.");
 let decrypted;
 try{decrypted=new Uint8Array(await c.subtle.decrypt({name:"AES-GCM",iv:record.iv,additionalData:aad(uid)},record.key,record.ciphertext));return normalize(JSON.parse(decoder.decode(decrypted)))}finally{decrypted?.fill(0)}
}
export async function forgetPhone(uid){uid=accountKey(uid);cryptoAPI();await operation("readwrite",store=>store.delete(uid))}
