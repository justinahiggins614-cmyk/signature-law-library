// Signature Law Library scan logic. Rant text is processed locally; only jurisdiction + issue keywords leave the device.
(function(root){
const ISSUE_KEYWORDS={
 "body-camera":["body camera","bodycam","body-worn","dashboard camera","body worn"],
 "public-records":["public record","records request","foia","open records","sunshine"],
 "eviction":["evict","lockout","locked out","landlord","tenant","lease","rent","guest","occupant","changed the locks"],
 "trespass":["trespass","unwelcome","banned","told to leave","refused to leave","came back"],
 "police-conduct":["officer","police","badge","sheriff","deputy","arrest","searched","handcuff"],
 "recording":["recorded","recording","video","audio","wiretap"],
 "harassment-threats":["harass","threat","stalk","intimidat"],
 "property-damage":["damage","broke","smashed","vandal","stole","theft","kicked the door"],
 "assault":["hit me","beat","assault","blood","punched","attacked","injury"],
 "civil-rights":["civil rights","discriminat","retaliat","first amendment","fourth amendment","due process"],
 "consumer":["scam","fraud","refund","debt collector"],
 "employment":["fired","employer","wages","overtime","workplace"],
 "court-procedure":["court","lawsuit","sue","hearing","appeal","filing"],
 "evidence":["evidence","screenshot","witness","preserve","photo"]
};
function extractIssues(rant){const t=(rant||"").toLowerCase();const out=[];
 for(const [issue,kws] of Object.entries(ISSUE_KEYWORDS)){const hits=kws.filter(k=>t.includes(k));if(hits.length)out.push({issue,matched:hits});}
 return out;}
function scanQuery(jurisdiction,issues){return "?jurisdiction="+encodeURIComponent(jurisdiction||"NC")+"&issue="+issues.map(i=>encodeURIComponent(typeof i==="string"?i:i.issue)).join(",");}
function candidates(records,jurisdiction,issues,issueMap){
 const slugs=new Set(issues.map(i=>typeof i==="string"?i:i.issue));
 const kws=new Set();(issueMap||[]).forEach(m=>{if(slugs.has(m.issue))m.keywords.forEach(k=>kws.add(k.toLowerCase()));});
 slugs.forEach(s=>{(ISSUE_KEYWORDS[s]||[]).forEach(k=>kws.add(k));});
 return records.filter(r=>{
   const jurOk=(r.jurisdiction===jurisdiction||r.jurisdiction==="US");
   if(!jurOk)return false;
   const hay=(r.title+" "+r.citation+" "+(r.keywords||[]).join(" ")+" "+r.elements_to_check).toLowerCase();
   // specific sections first-class; general codes included as research starting points for the jurisdiction
   if(r.kind==="statute-section")return [...kws].some(k=>hay.includes(k));
   return true;
 }).sort((a,b)=>(a.kind==="statute-section"?0:1)-(b.kind==="statute-section"?0:1)||a.level.localeCompare(b.level));
}
function deadlineEstimate(startISO,days){const d=new Date(startISO+"T12:00:00Z");if(isNaN(d))return null;
 d.setUTCDate(d.getUTCDate()+Number(days||0));return d.toISOString().slice(0,10);}
const api={ISSUE_KEYWORDS,extractIssues,scanQuery,candidates,deadlineEstimate};
if(typeof module!=="undefined")module.exports=api;root.LawScan=api;
})(typeof window!=="undefined"?window:globalThis);
