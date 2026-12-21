// Contact data is untrusted OCR output. Never auto-correct extracted addresses.
export const normalizePhone=v=>String(v||"").replace(/\D/g,"").replace(/^0061(?=[2-478])/,"61").replace(/^61(?=[2-478])/,"0");
const emailKey=v=>String(v||"").trim().toLowerCase();
const nameKey=v=>String(v||"").trim().toLowerCase().replace(/\s+/g," ");
const knownTypos=new Set(["gmail.xom","gmail.con","gmail.co","gmial.com","gmai.com","gmal.com","gamil.com","gmail.cmo","hotmail.con","hotmial.com","outlook.con","yahoo.con"]);
export function contactIssue(row){
 const name=String(row?.name||"").trim(),email=emailKey(row?.email),phone=String(row?.phone||"").trim();
 if(row?.clearDetails!==true||!name||(!email&&!phone))return "Missing or unclear name/contact information";
 if(email){
  const parts=email.split("@"),domain=parts[1]||"";
  if(email.length>254||parts.length!==2||!parts[0]||parts[0].length>64||/\s|\.\.|^\.|\.@/.test(email)||! /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))return "Invalid email format";
  if(knownTypos.has(domain))return "Possible email domain typo; verify before importing";
 }
 if(phone&&(!/^\+?[\d\s().-]+$/.test(phone)||normalizePhone(phone).length<6||normalizePhone(phone).length>16))return "Invalid or unclear phone number";
 return "";
}
export function identityMatch(a,b){
 const email=emailKey(a.email),phone=normalizePhone(a.phone);
 return !!((email&&email===emailKey(b.email))||(phone&&phone===normalizePhone(b.phone)));
}
export function possibleDuplicate(row,existing){
 return existing.find(x=>identityMatch(row,x))||existing.find(x=>nameKey(row.name)&&nameKey(row.name)===nameKey(x.name));
}
export function importSummary(rows){
 const count=status=>rows.filter(r=>r.status===status).length;
 return {total:rows.length,created:count("created"),duplicates:count("duplicate"),review:count("review"),failed:count("failed"),rows};
}
