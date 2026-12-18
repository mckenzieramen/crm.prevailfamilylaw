// Calendar transaction helpers. Date locks serialize concurrent edits made by this CRM.
export const minutes=value=>Number(value.slice(0,2))*60+Number(value.slice(3,5));
export const activeBooking=r=>r&&["Scheduled","Confirmed"].includes(r.status);
export function updateDay(slots,id,record){
 const next={...slots};delete next[id];
 if(activeBooking(record)){
  const start=minutes(record.time),end=start+Number(record.duration);
  if(Object.values(next).some(s=>start<s.end&&end>s.start))throw Error("This time overlaps with an existing consultation.");
  next[id]={start,end};
 }
 if(Object.keys(next).length>100)throw Error("This date has reached its appointment limit.");
 return next
}
export function roleFor(d){return d.Admin===true?"Owner":d.Role==="Solicitor"?"Solicitor":"Staff"}
export function readableProfile(d,uid,authEmail){
 if(!d||d.Active!==true)throw Error("Your Firebase user is not active in the CRM. Ask the owner to create users/"+uid+" with Active (boolean) = true.");
 if(d.Email&&d.Email.toLowerCase()!==authEmail.toLowerCase())throw Error("CRM profile email does not match your Firebase account.");
 return {id:uid,email:authEmail,name:d.Name||authEmail.split("@")[0],role:roleFor(d)}
}
