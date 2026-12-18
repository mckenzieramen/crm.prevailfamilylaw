const te=new TextEncoder();
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
const unhex=s=>Uint8Array.from(s.match(/.{2}/g)||[],x=>parseInt(x,16));
export const token=(bytes=32)=>hex(crypto.getRandomValues(new Uint8Array(bytes)));
export const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",te.encode(value))));
export function same(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
// Standard salted PBKDF2-HMAC-SHA256 plus a secret HMAC pepper kept outside D1.
export async function passwordHash(password,pepper,salt=token(16)){
 const hmacKey=await crypto.subtle.importKey("raw",te.encode(pepper),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const input=await crypto.subtle.sign("HMAC",hmacKey,te.encode(password));
 const key=await crypto.subtle.importKey("raw",input,"PBKDF2",false,["deriveBits"]);
 const result=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:unhex(salt),iterations:100000,hash:"SHA-256"},key,256));
 return "p100k:"+salt+":"+hex(result)
}
export async function verify(password,stored,pepper){
 const [type,salt]=String(stored).split(":");if(type!=="p100k"||!/^([a-f0-9]{32})$/.test(salt))return false;
 return same(await passwordHash(password,pepper,salt),stored)
}
export const now=()=>new Date().toISOString();
export const time=()=>Math.floor(Date.now()/1000);
export const emailValid=v=>typeof v==="string"&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const passValid=v=>typeof v==="string"&&v.length>=14&&v.length<=256;
export function cookie(req,t,seconds=43200){
 const url=new URL(req.url);return `prevail_session=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${seconds}`+(url.protocol==="https:"?"; Secure":"")
}
export const cookieToken=req=>req.headers.get("Cookie")?.match(/(?:^|;\s*)prevail_session=([a-f0-9]{64})(?:;|$)/)?.[1]||"";
