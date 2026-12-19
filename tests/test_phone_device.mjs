import assert from "node:assert/strict";
// An asynchronous IndexedDB contract double; actual WebCrypto performs encryption.
// Browser-profile persistence is exercised as separate module lifetimes on the same store.
const records=new Map();
globalThis.isSecureContext=true;
globalThis.indexedDB={open(){
 const request={};
 queueMicrotask(()=>{
  request.result={objectStoreNames:{contains:()=>true},close(){},transaction(){
   const tx={abort(){queueMicrotask(()=>tx.onabort?.())},objectStore(){const op=action=>{const r={};queueMicrotask(()=>{try{r.result=action();r.onsuccess?.();queueMicrotask(()=>tx.oncomplete?.())}catch{r.onerror?.();tx.onerror?.()}});return r};return{
    put:value=>op(()=>{records.set(value.uid,structuredClone(value));return value.uid}),
    get:uid=>op(()=>structuredClone(records.get(uid))),
    delete:uid=>op(()=>records.delete(uid))
   }}};
   return tx
  }};
  request.onsuccess?.()
 });
 return request
}};
const first=await import("../static/phone-device.js");
const credential={username:"sip:HybridTest@hybrid.sip.crazytel.net.au",password:"test-password",turnUsername:"",turnPassword:""};
assert.equal(await first.readRememberedPhone("test-user"),null);
await first.rememberPhone("test-user",credential);
const entry=records.get("test-user");assert.equal(entry.key.extractable,false);assert.equal(entry.key.algorithm.name,"AES-GCM");assert.equal(entry.iv.length,12);assert.ok(!Object.hasOwn(entry,"password"));assert.ok(!Buffer.from(entry.ciphertext).includes(Buffer.from(credential.password)));await assert.rejects(crypto.subtle.exportKey("raw",entry.key));
const second=await import("../static/phone-device.js?fresh=1");
assert.deepEqual(await second.readRememberedPhone("test-user"),{...credential,username:"HybridTest"});assert.equal(await second.readRememberedPhone("other-user"),null);
// Copying a ciphertext/key to another account fails authenticated decryption.
records.set("other-user",{...entry,uid:"other-user"});await assert.rejects(second.readRememberedPhone("other-user"));await second.forgetPhone("other-user");assert.equal(await second.readRememberedPhone("other-user"),null);
const tampered=structuredClone(entry);new Uint8Array(tampered.ciphertext)[0]^=0xff;records.set("test-user",tampered);await assert.rejects(second.readRememberedPhone("test-user"));
await second.rememberPhone("test-user",{...credential,password:"new-password"});assert.equal((await first.readRememberedPhone("test-user")).password,"new-password");
await second.forgetPhone("test-user");assert.equal(await first.readRememberedPhone("test-user"),null);assert.equal(records.size,0);
await assert.rejects(first.rememberPhone("test-user",{username:"invalid@",password:"test"}));
console.log("PASS: actual AES-GCM encryption, non-extractable key, UID-bound decrypt, tamper detection, replacement, and deletion using IndexedDB contract double");
