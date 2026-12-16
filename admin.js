import { auth, db } from "./firebase-config.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { collection, doc, getDoc, getDocs, orderBy, query, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $=id=>document.getElementById(id);
let allInquiries=[];
const loginView=$("loginView"), dashboardView=$("dashboardView");
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault(); $("loginMessage").textContent="Signing in...";
  try{await signInWithEmailAndPassword(auth,$("loginEmail").value.trim(),$("loginPassword").value);$("loginMessage").textContent="";}
  catch(err){$("loginMessage").textContent=authError(err);}
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
$("refreshBtn").addEventListener("click",loadInquiries);
$("searchInput").addEventListener("input",renderInquiries);
$("statusFilter").addEventListener("change",renderInquiries);

onAuthStateChanged(auth,async user=>{
  if(!user){loginView.hidden=false;dashboardView.hidden=true;$("accountArea").hidden=true;return;}
  try{
    const adminSnap=await getDoc(doc(db,"admins",user.uid));
    if(!adminSnap.exists()||adminSnap.data().role!=="superadmin"||adminSnap.data().status!=="active"){
      await signOut(auth);$("loginMessage").textContent="This account is not authorized as an active Super Admin.";return;
    }
    loginView.hidden=true;dashboardView.hidden=false;$("accountArea").hidden=false;$("adminEmail").textContent=user.email||"Administrator";
    await loadInquiries();
  }catch(err){console.error(err);$("loginMessage").textContent="Could not verify administrator access. Check Firestore rules.";}
});

async function loadInquiries(){
  const list=$("inquiryList");list.innerHTML='<div class="empty">Loading inquiries...</div>';
  try{
    const q=query(collection(db,"inquiries"),orderBy("createdAt","desc"));
    const snap=await getDocs(q);allInquiries=snap.docs.map(d=>({id:d.id,...d.data()}));
    updateStats();renderInquiries();$("dashboardMessage").textContent="";
  }catch(err){console.error(err);list.innerHTML='<div class="empty">Unable to load inquiries. Check your Firestore rules and indexes.</div>';$("dashboardMessage").textContent=err.message||"Loading failed.";}
}
function updateStats(){
  $("totalCount").textContent=allInquiries.length;
  for(const status of ["pending","contacted","approved","rejected"]) $(status+"Count").textContent=allInquiries.filter(x=>(x.status||"pending")===status).length;
}
function renderInquiries(){
  const term=$("searchInput").value.trim().toLowerCase(),status=$("statusFilter").value;
  const filtered=allInquiries.filter(x=>{
    const matchesStatus=status==="all"||(x.status||"pending")===status;
    const hay=[x.fullName,x.businessName,x.phone,x.email,x.software,x.package].join(" ").toLowerCase();
    return matchesStatus&&hay.includes(term);
  });
  if(!filtered.length){$("inquiryList").innerHTML='<div class="empty">No inquiries match your search.</div>';return;}
  $("inquiryList").innerHTML=filtered.map(x=>{
    const date=x.createdAt?.toDate?x.createdAt.toDate().toLocaleString():"Date unavailable";
    const safe=v=>escapeHtml(v??"");
    const state=x.status||"pending";
    return `<article class="inquiry-card"><div><h3>${safe(x.fullName)} <span class="pill ${safe(state)}">${safe(state)}</span></h3><div class="subline">${safe(x.businessName)} · ${safe(date)}</div><div class="details"><span><b>Phone:</b> ${safe(x.phone)}</span><span><b>Email:</b> ${safe(x.email)||"—"}</span><span><b>Software:</b> ${safe(x.software)}</span><span><b>Package:</b> ${safe(x.package)}</span><span><b>Branches:</b> ${safe(x.branches)||"—"}</span><span><b>Users:</b> ${safe(x.users)||"—"}</span></div>${x.message?`<div class="message-text"><b>Additional requirements:</b> ${safe(x.message)}</div>`:""}</div><div class="card-actions"><select aria-label="Update inquiry status" data-status-id="${safe(x.id)}"><option value="pending" ${state==="pending"?"selected":""}>Pending</option><option value="contacted" ${state==="contacted"?"selected":""}>Contacted</option><option value="approved" ${state==="approved"?"selected":""}>Approved</option><option value="rejected" ${state==="rejected"?"selected":""}>Rejected</option></select><a class="btn btn-light" href="https://wa.me/${safe((x.phone||"").replace(/[^0-9]/g,""))}" target="_blank" rel="noopener">WhatsApp customer</a></div></article>`;
  }).join("");
  document.querySelectorAll("[data-status-id]").forEach(sel=>sel.addEventListener("change",()=>changeStatus(sel.dataset.statusId,sel.value,sel)));
}
async function changeStatus(id,status,select){
  select.disabled=true;
  try{await updateDoc(doc(db,"inquiries",id),{status,updatedAt:new Date()});const item=allInquiries.find(x=>x.id===id);if(item)item.status=status;updateStats();renderInquiries();$("dashboardMessage").textContent="Inquiry status updated.";$("dashboardMessage").className="message success";}
  catch(err){console.error(err);$("dashboardMessage").textContent="Could not update status: "+(err.message||"permission denied");select.disabled=false;}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function authError(err){return ({"auth/invalid-credential":"Incorrect email or password.","auth/too-many-requests":"Too many attempts. Try again later.","auth/network-request-failed":"Network error. Check your internet connection."})[err.code]||err.message||"Sign-in failed.";}
