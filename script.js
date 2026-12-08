const $ = (id) => document.getElementById(id);
const demoLogin = { email: "admin@medilink.com", password: "admin123" };

const defaultPatients = [
  {id:1001,name:"Ali Khan",email:"ali.demo@example.com",phone:"0300-0000001",age:28},
  {id:1002,name:"Sara Ahmed",email:"sara.demo@example.com",phone:"0300-0000002",age:34},
  {id:1003,name:"Hamza Noor",email:"hamza.demo@example.com",phone:"0300-0000003",age:41}
];
let patients = JSON.parse(localStorage.getItem("ml_patients") || "null") || defaultPatients;
let alerts = JSON.parse(localStorage.getItem("ml_alerts") || "null") || [
  {id:1,title:"Suspicious sign-in attempt",category:"Identity",severity:"High",time:"Today, 09:15",status:"Open"},
  {id:2,title:"Unusual appointment SQL errors",category:"Application",severity:"High",time:"Today, 08:40",status:"Open"},
  {id:3,title:"Patient portal traffic spike",category:"Availability",severity:"Medium",time:"Yesterday, 17:20",status:"Reviewed"},
  {id:4,title:"Staff phishing email reported",category:"Email security",severity:"High",time:"Yesterday, 14:05",status:"Open"}
];
let vendors = JSON.parse(localStorage.getItem("ml_vendors") || "null") || [];
let activity = ["Administrator opened the security dashboard","Daily security posture summary viewed","Demo environment initialized"];
let requestCount = 0;
let baselineHash = "";
let currentHash = "";

function saveData(){
  localStorage.setItem("ml_patients",JSON.stringify(patients));
  localStorage.setItem("ml_alerts",JSON.stringify(alerts));
  localStorage.setItem("ml_vendors",JSON.stringify(vendors));
}
function addActivity(message){activity.unshift(message);activity=activity.slice(0,5);renderActivity();}
function showApp(){
  $("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");
  $("todayDate").textContent=new Date().toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
  renderAll();
}
$("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  if($("loginEmail").value.trim()===demoLogin.email && $("loginPassword").value===demoLogin.password){
    $("loginError").textContent="";showApp();
  }else $("loginError").textContent="Incorrect demo email or password. Please try again.";
});
$("logoutBtn").addEventListener("click",()=>{$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden");$("loginPassword").value="";});

$("navigation").addEventListener("click",e=>{
  const btn=e.target.closest("[data-page]");if(!btn)return;
  document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x===btn));
  document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));
  $("page-"+btn.dataset.page).classList.add("active");
  const title=btn.textContent.trim().replace(/^[▦♙⌂⚑◉⌁⟳▤]\s*/,"");
  $("pageTitle").textContent=title;$("pageEyebrow").textContent="MEDILINK / "+title.toUpperCase();
});

function renderAll(){renderPatients();renderAlerts();renderFacilities();renderVendors();renderActivity();$("openAlertCount").textContent=alerts.filter(a=>a.status==="Open").length;}
function renderActivity(){
  $("recentActivity").innerHTML=activity.map((a,i)=>`<div class="activity"><div class="activity-icon">${i===0?"✓":"•"}</div><div><b>${escapeHtml(a)}</b><small>${i===0?"Just now":`${i*5+3} minutes ago`}</small></div></div>`).join("");
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

$("showPatientForm").addEventListener("click",()=>$("patientFormWrap").classList.remove("hidden"));
function closePatientForm(){$("patientFormWrap").classList.add("hidden");$("patientForm").reset();}
$("closePatientForm").addEventListener("click",closePatientForm);$("cancelPatient").addEventListener("click",closePatientForm);
$("patientForm").addEventListener("submit",e=>{
  e.preventDefault();
  const patient={id:patients.length?Math.max(...patients.map(p=>p.id))+1:1001,name:$("pName").value.trim(),email:$("pEmail").value.trim(),phone:$("pPhone").value.trim(),age:Number($("pAge").value)};
  patients.push(patient);saveData();renderPatients();closePatientForm();addActivity(`Demo patient ${patient.id} was added`);
});
$("patientSearch").addEventListener("input",renderPatients);
function renderPatients(){
  const q=$("patientSearch").value.toLowerCase();
  const rows=patients.filter(p=>String(p.id).includes(q)||p.name.toLowerCase().includes(q)||p.email.toLowerCase().includes(q));
  $("patientCount").textContent=patients.length;$("patientTotalLabel").textContent=`${patients.length} records`;
  $("patientTable").innerHTML=rows.length?rows.map(p=>`<tr><td>#${p.id}</td><td><b>${escapeHtml(p.name)}</b></td><td>${escapeHtml(p.email)}</td><td>${escapeHtml(p.phone)}</td><td>${p.age}</td><td><button class="table-action" data-delete-patient="${p.id}">Delete</button></td></tr>`).join(""):`<tr><td colspan="6" class="empty">No matching patient records.</td></tr>`;
}
$("patientTable").addEventListener("click",e=>{
  const b=e.target.closest("[data-delete-patient]");if(!b)return;
  const id=Number(b.dataset.deletePatient);if(!confirm("Delete this fictional demo record?"))return;
  patients=patients.filter(p=>p.id!==id);saveData();renderPatients();addActivity(`Demo patient ${id} was deleted`);
});

const facilities=[
  ...["Central City Hospital","Northside Medical Center","South Bay Hospital","Eastview General Hospital","Westland Health Center","Riverside Hospital"].map((name,i)=>({name,type:"Hospital",location:["Central District","North District","South District","East District","West District","Riverside"][i]})),
  ...Array.from({length:14},(_,i)=>({name:`MediLink Diagnostic Lab ${String(i+1).padStart(2,"0")}`,type:"Diagnostic Lab",location:["Central","North","South","East","West"][i%5]+" Zone"}))
];
$("facilitySearch").addEventListener("input",renderFacilities);
function renderFacilities(){
  const q=$("facilitySearch").value.toLowerCase();
  $("facilityGrid").innerHTML=facilities.filter(f=>(f.name+" "+f.type+" "+f.location).toLowerCase().includes(q)).map(f=>`<div class="facility-card"><div class="facility-icon">${f.type==="Hospital"?"⌂":"⚕"}</div><b>${escapeHtml(f.name)}</b><small>${f.type} · ${f.location}</small></div>`).join("")||'<p class="empty">No facilities found.</p>';
}
$("addAlertBtn").addEventListener("click",()=>{
  const id=alerts.length?Math.max(...alerts.map(a=>a.id))+1:1;
  alerts.unshift({id,title:"New simulated monitoring event",category:"Monitoring",severity:"Low",time:"Just now",status:"Open"});
  saveData();renderAlerts();addActivity("A new demo security alert was created");
});
$("alertFilter").addEventListener("change",renderAlerts);
function renderAlerts(){
  const filter=$("alertFilter").value;const list=alerts.filter(a=>filter==="all"||a.status===filter);
  $("alertTable").innerHTML=list.map(a=>`<tr><td><b>${escapeHtml(a.title)}</b></td><td>${escapeHtml(a.category)}</td><td><span class="risk-level ${a.severity==="High"?"high-text":"medium-text"}">${a.severity.toUpperCase()}</span></td><td>${a.time}</td><td><span class="tag ${a.status==="Open"?"orange":"green"}">${a.status}</span></td><td>${a.status==="Open"?`<button class="secondary" data-review-alert="${a.id}">Mark reviewed</button>`:"—"}</td></tr>`).join("")||'<tr><td colspan="6" class="empty">No alerts in this view.</td></tr>';
  $("openAlertCount").textContent=alerts.filter(a=>a.status==="Open").length;
}
$("alertTable").addEventListener("click",e=>{
  const b=e.target.closest("[data-review-alert]");if(!b)return;
  const a=alerts.find(x=>x.id===Number(b.dataset.reviewAlert));if(a){a.status="Reviewed";saveData();renderAlerts();addActivity(`Alert reviewed: ${a.title}`);}
});

const incidentTasks=[
  "Confirm the alert and record the time of detection",
  "Activate the incident response team and assign an incident lead",
  "Isolate affected non-critical systems using approved procedures",
  "Protect clinical operations and use validated downtime procedures",
  "Preserve logs, evidence and relevant system snapshots",
  "Assess whether patient information may have been accessed or copied",
  "Restore from verified clean backups and monitor after recovery",
  "Complete stakeholder communication and lessons-learned review"
];
$("incidentChecklist").innerHTML=incidentTasks.map((t,i)=>`<label class="check-row"><input type="checkbox" data-incident-task="${i}"><span>${t}</span></label>`).join("");
$("incidentChecklist").addEventListener("change",e=>{if(e.target.matches("input"))addActivity("Incident response checklist updated");});

$("vendorForm").addEventListener("submit",e=>{
  e.preventDefault();
  vendors.unshift({id:Date.now(),name:$("vendorName").value.trim(),reason:$("vendorReason").value.trim(),duration:$("vendorDuration").value,target:$("vendorTarget").value,status:"Pending"});
  saveData();renderVendors();e.target.reset();addActivity("A vendor access request was submitted");
});
function renderVendors(){
  $("vendorTable").innerHTML=vendors.length?vendors.map(v=>`<tr><td><b>${escapeHtml(v.name)}</b></td><td>${escapeHtml(v.reason)}</td><td>${escapeHtml(v.target)}</td><td>${v.duration}</td><td><span class="tag ${v.status==="Approved"?"green":v.status==="Pending"?"orange":"blue"}">${v.status}</span></td><td>${v.status==="Pending"?`<button class="secondary" data-vendor-action="Approved" data-vendor-id="${v.id}">Approve</button> <button class="table-action" data-vendor-action="Rejected" data-vendor-id="${v.id}">Reject</button>`:v.status==="Approved"?`<button class="table-action" data-vendor-action="Revoked" data-vendor-id="${v.id}">Revoke</button>`:"—"}</td></tr>`).join(""):'<tr><td colspan="6" class="empty">No vendor access requests yet.</td></tr>';
}
$("vendorTable").addEventListener("click",e=>{
  const b=e.target.closest("[data-vendor-action]");if(!b)return;
  const v=vendors.find(x=>x.id===Number(b.dataset.vendorId));if(!v)return;
  v.status=b.dataset.vendorAction;saveData();renderVendors();addActivity(`Vendor access for ${v.name}: ${v.status.toLowerCase()}`);
});

function updateRateLimit(){
  $("requestCount").textContent=requestCount;$("requestMeter").style.width=Math.min(requestCount/10*100,100)+"%";
}
$("sendRequest").addEventListener("click",()=>{
  requestCount++;updateRateLimit();
  if(requestCount<=5){$("rateMessage").textContent="Allowed: demo request accepted."; $("rateMessage").style.color="#16865b";}
  else{$("rateMessage").textContent="Blocked: demo rate limit reached. Try resetting the test."; $("rateMessage").style.color="#c64f49";}
});
$("resetRequests").addEventListener("click",()=>{requestCount=0;updateRateLimit();$("rateMessage").textContent="Test reset. Ready for new requests.";$("rateMessage").style.color="";});

$("hashFile").addEventListener("click",async()=>{
  const file=$("integrityFile").files[0];if(!file){$("integrityMessage").textContent="Please choose a file first.";return;}
  if(!window.crypto?.subtle){$("integrityMessage").textContent="SHA-256 requires a secure browser context. Open through localhost or a secure connection.";return;}
  try{
    const bytes=await file.arrayBuffer();const digest=await crypto.subtle.digest("SHA-256",bytes);
    currentHash=Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("");
    $("hashOutput").textContent=currentHash;$("saveHash").disabled=false;
    $("integrityMessage").textContent=baselineHash?(baselineHash===currentHash?"MATCH: File matches the saved baseline.":"MISMATCH: File differs from the saved baseline."):"Hash calculated. Save it as a baseline for comparison.";
    $("integrityMessage").style.color=baselineHash===currentHash&&baselineHash?"#16865b":"#68788b";
  }catch(err){$("integrityMessage").textContent="Could not calculate the file hash in this browser.";}
});
$("saveHash").addEventListener("click",()=>{if(!currentHash)return;baselineHash=currentHash;$("integrityMessage").textContent="Baseline saved for this page session. Recalculate after selecting another copy to compare.";$("integrityMessage").style.color="#16865b";});
$("printReport").addEventListener("click",()=>window.print());
renderFacilities();
