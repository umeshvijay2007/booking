(function(){
const ACC_KEY="pb-account", SES_KEY="pb-owner-session";
const $=id=>document.getElementById(id);
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// Same password hash as the app, so the owner can log in on either page
const sha=s=>{let h=2166136261;for(const c of "cove:"+s){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return "f"+h.toString(16)};
const PHONE=/^[0-9+\-\s]{9,14}$/, EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TRIAL_DAYS=30;

const acc=lsGet(ACC_KEY);
if(acc){
  $("hdr-cta").innerHTML=`<a class="btn sm" href="app.html">Go to ${acc.venue.replace(/[<>&"]/g,"")}</a>`;
}

function setTab(t){
  const su=t==="signup";
  $("tab-signup").setAttribute("aria-selected",su);$("tab-login").setAttribute("aria-selected",!su);
  $("signup-form").hidden=!su;$("login-form").hidden=su;
  ["s-err","l-err"].forEach(id=>$(id).hidden=true);
}
$("tab-signup").onclick=()=>setTab("signup");
$("tab-login").onclick=()=>setTab("login");
$("to-signup").onclick=()=>setTab("signup");
document.querySelectorAll("[data-tab]").forEach(a=>a.addEventListener("click",()=>setTab(a.dataset.tab)));
if(location.hash==="#login") setTab("login");

$("signup-form").onsubmit=e=>{
  e.preventDefault();
  const v=id=>$(id).value.trim(), er=$("s-err"), bad=(m,id)=>{er.textContent=m;er.hidden=false;if(id) $(id).focus()};
  const venue=v("s-venue"), name=v("s-name"), phone=v("s-phone"), email=v("s-email").toLowerCase(), pass=$("s-pass").value;
  if(!venue) return bad("Enter your venue's name.","s-venue");
  if(!name) return bad("Enter your name.","s-name");
  if(!PHONE.test(phone)) return bad("Enter a WhatsApp number with 9 to 12 digits.","s-phone");
  if(!EMAIL.test(email)) return bad("Enter an email address like name@example.com.","s-email");
  if(pass.length<8) return bad("Use a password with at least 8 characters.","s-pass");
  const old=lsGet(ACC_KEY);
  if(old&&old.email===email) return bad("There's already an account with this email. Log in instead.");
  const now=new Date(), ends=new Date(now.getTime()+TRIAL_DAYS*864e5);
  lsSet(ACC_KEY,{venue,name,phone,email,pass:sha(pass),created:now.toISOString(),trialEnds:ends.toISOString(),sub:null,payments:[],alerts:{}});
  lsSet(SES_KEY,true);
  location.href="app.html?welcome=1";
};

$("login-form").onsubmit=e=>{
  e.preventDefault();
  const er=$("l-err"), a=lsGet(ACC_KEY), email=$("l-email").value.trim().toLowerCase();
  if(!a||a.email!==email||a.pass!==sha($("l-pass").value)){
    er.textContent=a?"That email and password don't match. Check them and try again.":"No account found on this device. Start a free trial to create one.";
    er.hidden=false;return;
  }
  lsSet(SES_KEY,true);
  location.href="app.html";
};
})();
