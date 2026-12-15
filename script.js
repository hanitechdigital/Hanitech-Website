const nav=document.getElementById("mainNav");
const menu=document.getElementById("menuToggle");
const langBtn=document.getElementById("langToggle");
let language="en";
function setLanguage(lang){
  language=lang;
  document.documentElement.lang=lang;
  document.body.classList.toggle("am",lang==="am");
  document.querySelectorAll("[data-en][data-am]").forEach(el=>{el.innerHTML=el.dataset[lang];});
  langBtn.textContent=lang==="en"?"አማ":"EN";
  langBtn.setAttribute("aria-label",lang==="en"?"Switch to Amharic":"Switch to English");
  document.title=lang==="en"?"HaniTech Digital | Smart Technology. Better Business.":"HaniTech Digital | ዘመናዊ ቴክኖሎጂ። የተሻለ ንግድ።";
}
langBtn.addEventListener("click",()=>setLanguage(language==="en"?"am":"en"));
menu.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
  menu.innerHTML=open?"<span></span><span></span>":"<span></span><span></span>";
});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation");}));
document.getElementById("year").textContent=new Date().getFullYear();
