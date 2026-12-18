const form=document.getElementById("profileForm"), message=document.getElementById("message");
const ids=["name","bio","skills","github","linkedin","website"];
const fields=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
function updatePreview(){
 const name=fields.name.value.trim();
 document.getElementById("previewAvatar").textContent=name.split(/\\s+/).filter(Boolean).map(x=>x[0]).join("").slice(0,2).toUpperCase()||"YU";
 document.getElementById("previewName").textContent=name||"Your Name";
 document.getElementById("previewBio").textContent=fields.bio.value.trim()||"Your short bio will appear here.";
 document.getElementById("bioCount").textContent=fields.bio.value.length;
 const skillBox=document.getElementById("previewSkills");skillBox.innerHTML="";
 (fields.skills.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,10).length?fields.skills.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,10):["Your skills"]).forEach(s=>{const tag=document.createElement("span");tag.className="skill";tag.textContent=s;skillBox.appendChild(tag);});
 const links=document.getElementById("previewLinks");links.innerHTML="";
 ["github","linkedin","website"].forEach(k=>{if(fields[k].value.trim()){const a=document.createElement("a");a.href=fields[k].value.trim();a.textContent=k;a.target="_blank";a.rel="noopener noreferrer";links.appendChild(a);}});
}
Object.values(fields).forEach(el=>el.addEventListener("input",updatePreview));
async function loadSaved(){
 try{const r=await fetch("/api/profiles"),d=await r.json(),box=document.getElementById("savedProfiles");box.innerHTML="";
 if(!d.profiles.length){box.textContent="No profiles saved yet.";return;}
 d.profiles.slice(0,8).forEach(p=>{const row=document.createElement("div");row.className="saved-item";const n=document.createElement("strong"),s=document.createElement("span");n.textContent=p.name;s.textContent=p.skills.slice(0,3).join(", ");row.append(n,s);box.appendChild(row);});
 }catch{document.getElementById("savedProfiles").textContent="Could not load saved profiles.";}
}
form.addEventListener("submit",async e=>{
 e.preventDefault();const button=document.getElementById("submitButton");button.disabled=true;button.textContent="Creating...";message.textContent="";
 try{
 const payload=Object.fromEntries(new FormData(form).entries());
 const r=await fetch("/api/profiles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
 const d=await r.json();if(!r.ok)throw new Error(d.message||"Could not create profile.");
 message.textContent=d.message;await loadSaved();
 }catch(err){message.textContent=err.message;}
 finally{button.disabled=false;button.textContent="Generate profile card";}
});
updatePreview();loadSaved();
