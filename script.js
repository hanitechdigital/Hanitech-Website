const nav=document.getElementById("mainNav");
const menu=document.getElementById("menuToggle");
const langBtn=document.getElementById("langToggle");
let language="en";
function setLanguage(lang){
  language=lang;
  document.documentElement.lang=lang;
  document.body.classList.toggle("am",lang==="am");
  document.querySelectorAll("[data-en][data-am]").forEach(el=>{
    el.innerHTML=el.dataset[lang];
  });
  langBtn.textContent=lang==="en"?"አማ":"EN";
  document.title=lang==="en"?"HaniTech Digital | Your Business Digital Assistant":"HaniTech Digital | የንግድዎ ዲጂታል ረዳት";
}
langBtn.addEventListener("click",()=>setLanguage(language==="en"?"am":"en"));
menu.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menu.setAttribute("aria-expanded",String(open));
  menu.textContent=open?"✕":"☰";
});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
  nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.textContent="☰";
}));
document.getElementById("year").textContent=new Date().getFullYear();
