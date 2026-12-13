(async function(){
// ---------- PadangBooking account (created on the landing page)
const ACC_KEY="pb-account";
let ACC=null; try{ACC=JSON.parse(localStorage.getItem(ACC_KEY)||"null")}catch(e){}
if(!ACC||!ACC.venue){location.replace("index.html#signup");return}
ACC.payments=ACC.payments||[]; ACC.alerts=ACC.alerts||{};
const saveAcc=()=>{try{localStorage.setItem(ACC_KEY,JSON.stringify(ACC))}catch(e){}};
const VENUE=ACC.venue;
// Where venues pay their PadangBooking subscription. PLACEHOLDER: replace with the real business account and DuitNow QR.
const PB_PAY={bank:"Maybank",name:"PadangBooking",acct:"5640 1234 5678",qr:null,sample:true};
const PLANS={monthly:{name:"Monthly",price:199,months:1,blurb:"No lock-in. Stop any month."},yearly:{name:"Yearly",price:1990,months:12,blurb:"2 months free. Works out to RM166 a month."}};
const PAY_METHODS=["DuitNow QR","Bank transfer"];
const payLbl=m=>m==="online"?"DuitNow QR":m==="counter"?"Bank transfer":m;
if(!ACC.venuePay){ACC.venuePay={bank:"Maybank",name:VENUE,acct:"5123 4567 8901",qr:null,sample:true};saveAcc()}
const DAYN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], DAYL=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], MONL=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DOW_ORDER=[1,2,3,4,5,6,0];
const BANKS=["Maybank","CIMB","Public Bank","RHB","Hong Leong Bank","AmBank","Bank Islam","Bank Rakyat","BSN","Affin Bank"];
const ROLEL={admin:"Admin",staff:"Counter staff",owner:"Owner",customer:"Customer"};
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,"0");
const key=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rm=n=>"RM"+Math.round(n).toLocaleString("en-MY");
const tm=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mi=m%60;return (h%12||12)+":"+pad(mi)+(h<12?"am":"pm")};
const tmx=m=>tm(m)+(m>=1440?" (next day)":"");
const sha=async s=>{let h=2166136261;for(const c of "cove:"+s){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return "f"+h.toString(16)};
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const clone=o=>JSON.parse(JSON.stringify(o));

// Days: index 0 is yesterday (sample history), index 1 is today; admin can book about 6 months ahead
const today=new Date(); today.setHours(0,0,0,0);
const HORIZON=190, T=1;
const DAYS=[...Array(HORIZON+1)].map((_,i)=>{const d=new Date(today);d.setDate(d.getDate()+i-1);return d});
const IDX=Object.fromEntries(DAYS.map((d,i)=>[key(d),i]));
const idxOf=dk=>IDX[dk]==null?-1:IDX[dk];
const dayOff=n=>key(new Date(today.getFullYear(),today.getMonth(),today.getDate()+n));
const fmtDk=dk=>{const [y,m,d]=dk.split("-").map(Number);const x=new Date(y,m-1,d);return DAYN[x.getDay()]+" "+d+" "+MON[m-1]+(y!==today.getFullYear()?" "+y:"")};
const addMonths=(dk,m)=>{const [y,mo,d]=dk.split("-").map(Number);const x=new Date(y,mo-1+m,d);x.setDate(x.getDate()-1);return key(x)};
const dlabel=i=>(i===0?"Yesterday, ":i===T?"Today, ":i===T+1?"Tomorrow, ":"")+fmtDk(key(DAYS[i]));
const short=i=>fmtDk(key(DAYS[i]));
const at=(dk,m)=>{const d=new Date(DAYS[idxOf(dk)]);d.setMinutes(m);return d};
const stamp=d=>(d||new Date()).toISOString();
const fmtStamp=iso=>{const d=new Date(iso);return fmtDk(key(d))+", "+tm(d.getHours()*60+d.getMinutes())};

// ---------- sample venue setup
const S11=[480,600,720,900,990,1080,1200], MT=[1320,1440], WS=[1290,1380]; // Mon–Tue end with 10pm and 12am slots; Wed–Sun with 9:30pm and 11pm
const row11=(late,a)=>Object.fromEntries(S11.concat(late).map((s,i)=>[s,a[i]]));
const grid11={1:row11(MT,[250,250,150,300,300,600,1000,1000,900]),2:row11(MT,[250,250,150,300,300,600,1000,1000,900]),3:row11(WS,[250,250,150,300,300,600,1000,1000,900]),4:row11(WS,[250,250,150,300,300,600,1000,1000,900]),5:row11(WS,[250,250,150,300,300,600,1050,1050,1050]),6:row11(WS,[350,350,350,350,350,900,1050,1050,1050]),0:row11(WS,[350,350,350,350,350,900,1050,900,800])};
const S9=[480,600,720,900,990,1080,1170,1260,1350];
const row9=a=>Object.fromEntries(S9.map((s,i)=>[s,a[i]]));
const wk9=[200,200,300,200,230,250,280,350,250];
const grid9={1:row9(wk9),2:row9(wk9),3:row9(wk9),4:row9(wk9),5:row9([200,200,300,200,230,250,300,400,300]),6:row9([250,250,300,230,250,300,300,400,300]),0:row9([250,250,300,230,250,300,300,350,300])};
const ALLT=["11-a-side","9-a-side"];
const EMAIL_TYPES=[["confirm","Booking confirmation","Sent as soon as a booking is made."],["remind","Reminder the day before","Sent 24 hours before the game, with the balance to bring."]];
const DEF={
  deposit:150, notice:48, window:14, creditMode:"credit",
  fields:[
    {id:"F01",name:"Padang A (FIFA)",type:"11-a-side",size:"105m × 68m",active:true},
    {id:"F02",name:"Padang 9 – 1",type:"9-a-side",size:"64m × 49m",active:true},
    {id:"F03",name:"Padang 9 – 2",type:"9-a-side",size:"64m × 49m",active:true}
  ],
  types:{"11-a-side":{starts:S11.concat(WS,MT).sort((a,b)=>a-b),grid:grid11,refFrom:1080},"9-a-side":{starts:S9.slice(),grid:grid9,refFrom:null}},
  questions:[
    {id:"ball",label:"Ball required?",type:"yesno",fee:10,on:true},
    {id:"ref",label:"Referee required?",type:"yesno",fee:150,on:true}
  ],
  tiers:[
    {id:"M1",name:"Academy",price:200,months:6,pct:30,from:480,to:1200,quota:0,types:ALLT.slice()},
    {id:"M2",name:"Social Team",price:200,months:6,pct:15,from:480,to:1560,quota:3,types:ALLT.slice()}
  ],
  offpeak:[],
  promos:[],
  emails:{confirm:true,remind:true},
  blocks:[{field:"F02",day:dayOff(2),start:null,reason:"Turf grooming"}]
};
let DEP,NOTICE,WINDOW,CREDIT_MODE,FIELDS,TYPES,QUESTIONS,TIERS,OFFPEAK,PROMOS,EMAILS,blocks;
const applyCfg=c=>{
  DEP=c.deposit;NOTICE=c.notice;WINDOW=c.window||14;CREDIT_MODE=c.creditMode||"credit";FIELDS=c.fields;TYPES=c.types;
  QUESTIONS=c.questions||clone(DEF.questions);TIERS=c.tiers||[];OFFPEAK=c.offpeak||[];PROMOS=c.promos||[];EMAILS=Object.assign({},DEF.emails,c.emails||{});blocks=c.blocks||[];
  Object.values(TYPES).forEach(t=>{t.grid=t.grid||{};for(let w=0;w<7;w++){t.grid[w]=t.grid[w]||{}}});
};
applyCfg(clone(DEF));
const cfgNow=()=>({deposit:DEP,notice:NOTICE,window:WINDOW,creditMode:CREDIT_MODE,fields:FIELDS,types:TYPES,questions:QUESTIONS,tiers:TIERS,offpeak:OFFPEAK,promos:PROMOS,emails:EMAILS,blocks});

const fieldById=id=>FIELDS.find(f=>f.id===id);
const tierById=id=>TIERS.find(t=>t.id===id);
// A slot runs until the next one starts; the last slot of the day runs as long as the one before it
function slotsFor(fid,d){
  const f=fieldById(fid); const t=f&&TYPES[f.type]; if(!t) return [];
  const g=t.grid[d.getDay()]||{};
  const st=Object.keys(g).map(Number).filter(s=>g[s]>0).sort((a,b)=>a-b);
  return st.map((s,i)=>({start:s,end:i<st.length-1?st[i+1]:s+(i>0?s-st[i-1]:120),price:g[s]}));
}
const hasRef=(fid,s)=>{const f=fieldById(fid),t=f&&TYPES[f.type];return !!(t&&t.refFrom!=null&&s>=t.refFrom)};
const active=b=>b.status!=="cancelled"&&b.status!=="no-show";
const isBlocked=(fid,dk,s)=>blocks.some(b=>b.field===fid&&b.day===dk&&(b.start==null||b.start===s));
const slotState=(fid,dk,s)=>isBlocked(fid,dk,s)?"blocked":bookings.some(b=>active(b)&&b.field===fid&&b.day===dk&&b.start===s)?"busy":"free";
const passed=(dk,s)=>at(dk,s)<=new Date();
const ended=b=>at(b.day,b.end)<=new Date();
const hoursTo=b=>(at(b.day,b.start)-new Date())/36e5;
const overdue=b=>b.status==="confirmed"&&ended(b);
const balanceOf=b=>Math.max(0,b.amount-b.dep);
const depFor=amount=>Math.min(DEP,amount);
const exLabel=q=>q.id==="ball"?"Ball":q.id==="ref"?"Referee":q.label.replace(/\?$/,"");

// ---------- users
let users=[];
const userById=id=>users.find(u=>u.id===id);
const memberActive=(u,dk)=>!!(u&&u.membership&&tierById(u.membership.tier)&&u.membership.from<=dk&&dk<=u.membership.until);
let bookings=[], n=1;
const memberUsed=(uid,dk,exclude)=>bookings.filter(b=>b.uid===uid&&b.id!==exclude&&active(b)&&b.disc&&b.disc.kind==="member"&&b.day.slice(0,7)===dk.slice(0,7)).length;
function promoCheck(code){
  const p=PROMOS.find(x=>x.code.toUpperCase()===String(code).trim().toUpperCase());
  if(!p) return {err:"That code doesn't exist. Check the spelling."};
  if(!p.on) return {err:"This code is no longer active."};
  if(p.until<key(today)) return {err:`This code ended on ${fmtDk(p.until)}.`};
  if(p.used>=p.max) return {err:"This code has been fully used."};
  return {p};
}
// Price for one booking: slot price, then the better of member or off-peak discount, then promo code, then paid extras
function quote(fid,dk,start,uid,opts){
  opts=opts||{};
  const i=idxOf(dk); if(i<0) return null; const d=DAYS[i], f=fieldById(fid), slot=slotsFor(fid,d).find(s=>s.start===start); if(!slot||!f) return null;
  const base=slot.price; let disc=null, note="";
  const u=userById(uid);
  if(memberActive(u,dk)){const t=tierById(u.membership.tier);
    if(t.types.includes(f.type)&&start>=t.from&&start<t.to){
      const used=memberUsed(uid,dk,opts.exclude);
      if(!t.quota||used<t.quota) disc={kind:"member",name:t.name,pct:t.pct,amt:Math.round(base*t.pct/100)};
      else note=`${t.name} discount not applied: all ${t.quota} discounted bookings for ${MONL[+dk.slice(5,7)-1]} are used.`;
    } else note=`${t.name} discount applies ${tmx(t.from)} – ${tmx(t.to)} on ${t.types.join(" and ")} fields only.`;
  }
  OFFPEAK.forEach(r=>{if(r.days.includes(d.getDay())&&r.types.includes(f.type)&&start>=r.from&&start<r.to){const amt=Math.round(base*r.pct/100);if(!disc||amt>disc.amt){disc={kind:"offpeak",name:r.name,pct:r.pct,amt};note=""}}});
  let after=base-(disc?disc.amt:0), promo=null, promoErr="";
  if(opts.code){const c=promoCheck(opts.code);if(c.err) promoErr=c.err; else {const amt=Math.min(after,c.p.kind==="pct"?Math.round(after*c.p.value/100):c.p.value);promo={code:c.p.code,amt}}}
  after-=promo?promo.amt:0;
  const ans=opts.answers||{}, extras=[];
  QUESTIONS.forEach(q=>{if(!q.on||q.type!=="yesno"||!(q.fee>0)) return; if(q.id==="ref"&&hasRef(fid,start)) return; if(ans[q.id]===true) extras.push({label:exLabel(q),fee:q.fee})});
  return {base,disc,promo,promoErr,extras,total:after+extras.reduce((a,x)=>a+x.fee,0),note,slot};
}

// ---------- sample customers and bookings
let seed=20261118; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const phone=()=>"01"+Math.floor(rnd()*9)+"-"+Math.floor(100+rnd()*899)+" "+Math.floor(1000+rnd()*8999);
const CUST=[["Ahmad Faiz","Gamuda Cove Strikers"],["Hafiz Rahman","Shah Alam Rangers"],["Daniel Lim","Bangi Ballers"],["Suresh Kumar","Petaling Jaya Vets"],["Azlan Idris","Kampung Baru United"],["Nurul Huda","Office league – Finance"],["Kevin Tan","Cyberjaya Tech FC"],["Faris Hakim","Banting Boys"],["Iqbal Zainal","Dengkil Dynamos"],["Amir Hamzah","Uni Selangor Alumni"],["Razak Osman","Klang Valley Kickers"],["Ong Wei Jie","Sepang Sunday Club"],["Cikgu Rosli","Akademi Bola Gamuda Cove"],["Zul Ariffin","Cove Vets FC"],["Farah Nadia","Kelab Korporat Gamuda"],["Haris Shah","Liga Hujung Minggu Gamuda Cove"]];
const H={cust:await sha("demo1234"),admin:await sha("admin1234"),staff:await sha("staff1234"),owner:await sha("owner1234")};
const SEED_USERS=[
  {id:"U01",name:"Admin",team:"",phone:"012-700 1188",email:"admin@covearena.my",role:"admin",pass:H.admin,bank:"",acct:"",credit:0},
  {id:"U02",name:"Siti Aminah",team:"",phone:"013-455 2019",email:"staff@covearena.my",role:"staff",pass:H.staff,bank:"",acct:"",credit:0},
  {id:"U03",name:"Encik Kamal",team:"",phone:"019-880 4410",email:"owner@covearena.my",role:"owner",pass:H.owner,bank:"",acct:"",credit:0}
].concat(CUST.map(([nm,team],i)=>({id:"U"+pad(i+4),name:nm,team,phone:i===0?"012-345 6789":phone(),email:i===0?"ahmad@example.com":nm.toLowerCase().replace(/[^a-z ]/g,"").trim().replace(/\s+/g,".")+"@example.com",role:"customer",pass:H.cust,bank:i%3===2?"":BANKS[i%5],acct:i%3===2?"":String(Math.floor(1e11+rnd()*8.9e11)),credit:0})));
const byTeam=t=>SEED_USERS.find(u=>u.team===t);
byTeam("Gamuda Cove Strikers").membership={tier:"M2",from:dayOff(-50),until:addMonths(dayOff(-50),6)};
byTeam("Akademi Bola Gamuda Cove").membership={tier:"M1",from:dayOff(-100),until:addMonths(dayOff(-100),6)};
byTeam("Shah Alam Rangers").membership={tier:"M2",from:dayOff(-176),until:addMonths(dayOff(-176),6)};
users=clone(SEED_USERS);
const SEED_SALES=[{uid:byTeam("Gamuda Cove Strikers").id,tier:"M2",price:200,at:stamp(new Date(today.getTime()-50*864e5+11*36e5))},{uid:byTeam("Akademi Bola Gamuda Cove").id,tier:"M1",price:200,at:stamp(new Date(today.getTime()-100*864e5+10*36e5))},{uid:byTeam("Shah Alam Rangers").id,tier:"M2",price:200,at:stamp(new Date(today.getTime()-176*864e5+15*36e5))}];
let memberSales=clone(SEED_SALES);

const addB=o=>{const b=Object.assign({id:"B"+String(n++).padStart(4,"0"),dep:0,depBy:"",bal:0,status:"confirmed",forfeited:false,refund:null,noDeposit:false,via:"Online",series:null,label:"",answers:{},disc:null,promo:null,extras:[]},o);bookings.push(b);return b};
const mkB=(fid,dk,start,uid,extra)=>{const ans=extra&&extra.answers||{};const q=quote(fid,dk,start,uid,{answers:ans});if(!q) return null;
  return addB(Object.assign({field:fid,day:dk,start,end:q.slot.end,uid,base:q.base,disc:q.disc,promo:null,extras:q.extras,amount:q.total,answers:ans},extra||{}))};
const rndAns=(fid,s)=>({ball:rnd()<0.4,ref:hasRef(fid,s)?false:rnd()<0.25});
const REG=[["F02",[2,4],990,"Akademi Bola Gamuda Cove",8,"Training"],["F01",[6],1080,"Cove Vets FC",8,""],["F03",[3],1170,"Kelab Korporat Gamuda",8,""],["F03",[6,0],480,"Liga Hujung Minggu Gamuda Cove",12,"Weekend league"]];
REG.forEach((r,k)=>{const sid="S"+(k+1);for(let i=0;i<=Math.min(HORIZON,T+7*r[4]);i++){const d=DAYS[i];if(!r[1].includes(d.getDay())) continue;
  if(isBlocked(r[0],key(d),r[2])||!slotsFor(r[0],d).some(x=>x.start===r[2])) continue;
  mkB(r[0],key(d),r[2],byTeam(r[3]).id,{via:"Front desk",series:sid,label:r[5],noDeposit:k===3,answers:{ball:k===0}});}});
const POOL=SEED_USERS.filter(u=>u.role==="customer").slice(0,12);
for(let i=0;i<=T+13;i++){const d=DAYS[i],dk=key(d),wknd=d.getDay()===0||d.getDay()===6;
  FIELDS.forEach(f=>{const sl=slotsFor(f.id,d);const ps=sl.map(s=>s.price);const lo=Math.min(...ps),hi=Math.max(...ps);
    sl.forEach(s=>{if(slotState(f.id,dk,s.start)!=="free") return;
      const p=0.15+0.55*(hi>lo?(s.price-lo)/(hi-lo):0.5)+(wknd?0.12:0);
      if(rnd()<p){const u=POOL[Math.floor(rnd()*POOL.length)];mkB(f.id,dk,s.start,u.id,{via:["Online","Online","WhatsApp","Walk-in"][Math.floor(rnd()*4)],answers:rndAns(f.id,s.start)})}
    })})}
bookings.forEach(b=>{const i=idxOf(b.day);
  if(ended(b)){b.dep=b.noDeposit?0:depFor(b.amount);b.depBy=b.noDeposit?"":(parseInt(b.id.slice(1),10)%3?"DuitNow QR":"Bank transfer");b.bal=balanceOf(b);b.balBy=parseInt(b.id.slice(1),10)%2?"DuitNow QR":"Bank transfer";b.status="completed";return}
  if(b.noDeposit){b.status="confirmed";return}
  const paid=i<=T+14&&rnd()<0.85; b.dep=paid?depFor(b.amount):0; b.depBy=paid?(parseInt(b.id.slice(1),10)%3?"DuitNow QR":"Bank transfer"):""; b.status=paid?"confirmed":"pending";
});
let waitlist=[], outbox=[], logs=[], wn=1, mn=1;
const ahmad=byTeam("Gamuda Cove Strikers");
{ const y=bookings.filter(b=>b.day===key(DAYS[0])&&!b.noDeposit&&!b.series).sort((a,b)=>a.start-b.start);
  if(y[1]) Object.assign(y[1],{status:"no-show",bal:0,forfeited:true});
  if(y[3]) Object.assign(y[3],{status:"confirmed",bal:0});
  if(y[2]){Object.assign(y[2],{uid:ahmad.id,status:"cancelled",bal:0,refund:"credited"});userById(ahmad.id).credit=y[2].dep}
  const t1=bookings.filter(b=>b.day===key(DAYS[T+1])&&b.status==="confirmed"&&!b.series&&b.uid!==ahmad.id);
  if(t1[0]) Object.assign(t1[0],{status:"cancelled",forfeited:true});
  const d4=bookings.filter(b=>b.day===key(DAYS[T+4])&&b.status==="confirmed"&&!b.series);
  if(d4[0]){Object.assign(d4[0],{status:"cancelled",refund:"credited"});userById(d4[0].uid).credit+=d4[0].dep}
  const d6=bookings.filter(b=>b.day===key(DAYS[T+6])&&b.status==="confirmed"&&!b.series);
  if(d6[0]){Object.assign(d6[0],{status:"cancelled",refund:"credited"});userById(d6[0].uid).credit+=d6[0].dep}
  const w=bookings.find(b=>b.day===key(DAYS[T+3])&&b.field==="F01"&&b.start>=1200&&active(b)&&!b.series&&b.uid!==ahmad.id);
  if(w){waitlist.push({id:"W"+wn++,uid:ahmad.id,field:w.field,day:w.day,start:w.start,at:stamp(new Date(Date.now()-20*36e5)),notified:false});
        waitlist.push({id:"W"+wn++,uid:byTeam("Bangi Ballers").id,field:w.field,day:w.day,start:w.start,at:stamp(new Date(Date.now()-6*36e5)),notified:false});}
  // sample activity
  const staff="U02";
  bookings.filter(b=>b.day===key(DAYS[0])).forEach(b=>{const t=stamp(at(b.day,b.end));
    if(b.status==="completed"&&b.bal>0) logs.push({at:t,uid:staff,text:`Collected ${rm(b.bal)} balance from ${uname(b.uid)} (${fname(b.field)}, ${tm(b.start)})`});
    if(b.status==="no-show") logs.push({at:stamp(at(b.day,b.start+30)),uid:staff,text:`Marked ${uname(b.uid)} as no-show (${fname(b.field)}, ${tm(b.start)}). ${rm(b.dep)} deposit forfeited`});
    if(b.refund==="credited") logs.push({at:stamp(at(b.day,b.start-3000)),uid:b.uid,text:`Cancelled own booking (${fname(b.field)}, ${short(0)} ${tm(b.start)}). ${rm(b.dep)} kept as credit`});
  });
  logs.push({at:stamp(new Date(today.getTime()-864e5+9*36e5)),uid:"U01",text:"Changed 9-a-side Saturday 9:00pm price to RM400"});
  logs.sort((a,b)=>b.at.localeCompare(a.at));
}
function uname(uid){const u=userById(uid)||SEED_USERS.find(x=>x.id===uid);return u?(u.team||u.name):"Unknown"}
function fname(fid){const f=fieldById(fid);return f?f.name:fid}

// ---------- this browser's changes
const LS="pb-demo-v1", CFG="pb-config-v1", SES="pb-session-v1", USR="pb-users-v1";
{const s=lsGet(LS); if(s&&s.base===key(today)&&Array.isArray(s.bookings)){bookings=s.bookings;n=s.n;waitlist=s.waitlist||[];outbox=s.outbox||[];logs=s.logs||[];memberSales=s.sales||memberSales;wn=s.wn||wn;mn=s.mn||mn}}
{const c=lsGet(CFG); if(c&&Array.isArray(c.fields)&&c.types) applyCfg(c)}
{const u=lsGet(USR); if(Array.isArray(u)&&u.length) users=u}
{let o=users.find(x=>x.id==="UOWN"); if(!o){o={id:"UOWN",role:"admin",team:"",bank:"",acct:"",credit:0};users.unshift(o)}
 Object.assign(o,{name:ACC.name,email:ACC.email,phone:ACC.phone,pass:ACC.pass}); lsSet(USR,users)}
if(lsGet("pb-owner-session")){lsSet(SES,"UOWN");try{localStorage.removeItem("pb-owner-session")}catch(e){}}
const save=()=>lsSet(LS,{base:key(today),bookings,n,waitlist,outbox,logs:logs.slice(0,400),sales:memberSales,wn,mn});
const saveUsers=()=>lsSet(USR,users);
const saveCfg=()=>lsSet(CFG,cfgNow());
let me=userById(lsGet(SES)||"")||null;
const role=()=>me?me.role:"guest";
const isAdmin=()=>role()==="admin";

function toast(msg){const t=$("toast");t.textContent=msg;t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,4200)}
function log(text){logs.unshift({at:stamp(),uid:me?me.id:null,text});}
const custName=uid=>{const u=userById(uid);return u?(u.team||u.name):"Unknown customer"};
const bWhen=b=>`${fname(b.field)}, ${fmtDk(b.day)} ${tm(b.start)}`;

// ---------- emails
function send(kind,uid,subject,body){
  if(!EMAILS[kind]) return;
  const u=userById(uid); if(!u||!u.email) return;
  outbox.unshift({id:"E"+mn++,at:stamp(),kind,to:u.email,uid,subject,body});
  if(outbox.length>200) outbox.length=200;
}
const priceLines=b=>[`Slot price: ${rm(b.base)}`].concat(b.disc?[`${b.disc.name} discount (${b.disc.pct}%): −${rm(b.disc.amt)}`]:[],b.promo?[`Promo ${b.promo.code}: −${rm(b.promo.amt)}`]:[],(b.extras||[]).map(x=>`${x.label}: +${rm(x.fee)}`),[`Total: ${rm(b.amount)}`]).join("\n");
function mailConfirm(b){const u=userById(b.uid)||{};send("confirm",b.uid,`Booking confirmed: ${bWhen(b)}`,
`Hi ${u.name},\n\nYour booking at ${VENUE} is confirmed.\n\nField: ${fname(b.field)}\nDate: ${fmtDk(b.day)}\nTime: ${tm(b.start)} – ${tm(b.end)}\nReference: ${b.id}\n\n${priceLines(b)}\nDeposit paid: ${rm(b.dep)}\nBalance to pay at the field after the game: ${rm(balanceOf(b))}\n\nNeed to cancel? Do it at least ${NOTICE} hours before the game to keep your deposit.\n\nSee you on the pitch,\n${VENUE}`)}
function mailCancel(b,how){const u=userById(b.uid)||{};const line=!b.dep?"No deposit was paid for this booking.":b.forfeited?`Because this was less than ${NOTICE} hours before the game, the ${rm(b.dep)} deposit is forfeited.`:how==="credit"?`Your ${rm(b.dep)} deposit has been added to your account as credit. It's used automatically on your next booking.`:`Your ${rm(b.dep)} deposit will be refunded to ${u.bank||"your bank account"}${u.acct?" ending "+u.acct.slice(-4):""}.`;
  send("cancel",b.uid,`Booking cancelled: ${bWhen(b)}`,`Hi ${u.name},\n\nYour booking ${b.id} (${bWhen(b)}) has been cancelled.\n\n${line}\n\n${VENUE}`)}
function notifyWaitlist(fid,dk,start){
  return 0;
  const ws=waitlist.filter(w=>w.field===fid&&w.day===dk&&w.start===start&&!w.notified);
  ws.forEach(w=>{w.notified=true;const u=userById(w.uid)||{};send("waitlist",w.uid,`A slot you wanted is free: ${fname(fid)}, ${fmtDk(dk)} ${tm(start)}`,`Hi ${u.name},\n\nGood news: ${fname(fid)} on ${fmtDk(dk)} at ${tm(start)} is free again.\n\nEveryone on the waiting list has been told, so book it now if you still want it. The first person to pay the deposit gets the slot.\n\n${VENUE}`)});
  if(ws.length) log(`Waiting list: emailed ${ws.length} customer${ws.length>1?"s":""} that ${fname(fid)}, ${fmtDk(dk)} ${tm(start)} is free`);
  return ws.length;
}

// ---------- navigation and account
const NAVS={guest:[["book","Book a field"],["membership","Membership"]],customer:[["book","Book a field"],["mine","My bookings"],["membership","Membership"]],staff:[["desk","Front desk"],["customers","Customers"]],owner:[["owner","Reports"],["activity","Activity log"]],admin:[["desk","Front desk"],["customers","Customers"],["emails","Emails"],["owner","Reports"],["activity","Activity log"],["setup","Setup"],["billing","Plan & payments"],["book","Customer view"]]};
const ACCESS={desk:["admin","staff"],customers:["admin","staff"],emails:["admin"],owner:["admin","owner"],activity:["admin","owner"],setup:["admin"],billing:["admin"],mine:["customer"]};
const HOME={guest:"book",customer:"book",admin:"desk",staff:"desk",owner:"owner"};
const VIEWS=["book","auth","mine","membership","desk","customers","emails","owner","activity","setup","billing"];
let view="book", afterAuth="book";
function renderChrome(){
  const r=role();
  $("nav").innerHTML=NAVS[r].map(([v,l])=>`<button role="tab" data-view="${v}" aria-selected="${v===view}">${l}</button>`).join("");
  $("nav").querySelectorAll("button").forEach(b=>b.onclick=()=>show(b.dataset.view));
  $("acct").innerHTML=me?`<span class="who" title="${esc(me.email)}">${esc(me.name)}${me.role!=="customer"?" · "+ROLEL[me.role]:""}</span><button type="button" id="logout">Log out</button>`:`<button type="button" id="login-btn">Log in</button>`;
  if(me) $("logout").onclick=()=>{me=null;lsSet(SES,null);selStart=null;toast("Logged out.");show("book")};
  else $("login-btn").onclick=()=>{afterAuth=view;show("auth")};
}
function show(v){
  if(ACCESS[v]&&!ACCESS[v].includes(role())){if(!me){afterAuth=v;v="auth"} else v=HOME[role()]}
  view=v; renderChrome();
  VIEWS.forEach(x=>$("view-"+x).hidden=x!==v);
  ({book:renderBook,auth:renderAuth,mine:renderMine,membership:renderMembership,desk:renderDesk,customers:renderCustomers,emails:renderEmails,owner:renderOwner,activity:renderActivity,setup:renderSetup,billing:renderBilling})[v]();
  renderSubBar();
  window.scrollTo({top:0});
}

// ---------- log in and register
function renderAuth(){
  $("r-note").textContent=CREDIT_MODE==="credit"?"If you cancel in time, your deposit is kept as credit and used automatically on your next booking.":"If you cancel in time, your deposit is kept as credit for your next booking. Bank details are only asked for if you choose a refund to your bank instead.";
  ["l-err","r-err"].forEach(id=>$(id).hidden=true);
}
const signIn=u=>{me=u;lsSet(SES,u.id);const allowed=v=>!ACCESS[v]||ACCESS[v].includes(u.role);const go=afterAuth!=="auth"&&allowed(afterAuth)&&!(u.role!=="customer"&&afterAuth==="book")?afterAuth:HOME[u.role];toast(`Welcome, ${u.name}.`);show(go)};
document.querySelectorAll("[data-fill]").forEach(b=>b.onclick=()=>{const [e,p]=b.dataset.fill.split("|");$("l-email").value=e;$("l-pass").value=p});
$("login-form").onsubmit=async e=>{e.preventDefault();
  const em=$("l-email").value.trim().toLowerCase(), h=await sha($("l-pass").value.trim());
  const u=users.find(x=>x.email.toLowerCase()===em);
  if(!u||!u.pass||u.pass!==h){const er=$("l-err");er.textContent=u&&!u.pass?"This customer was registered at the front desk. Register on the right with the same email to set a password.":"That email and password don't match. Check them and try again.";er.hidden=false;return}
  $("l-pass").value=""; signIn(u);
};
const PHONE=/^[0-9+\-\s]{9,14}$/, EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/, ACCT=/^[0-9\s-]{6,20}$/;
const nextUid=()=>"U"+pad(Math.max(0,...users.map(x=>parseInt(x.id.slice(1),10)||0))+1);
$("reg-form").onsubmit=async e=>{e.preventDefault();
  const v=id=>$(id).value.trim(), er=$("r-err"), bad=m=>{er.textContent=m;er.hidden=false};
  const name=v("r-name"),team=v("r-team"),ph=v("r-phone"),em=v("r-email").toLowerCase(),pw=$("r-pass").value.trim();
  if(!name) return bad("Enter your full name.");
  if(!PHONE.test(ph)) return bad("Enter a phone number with 9 to 12 digits.");
  if(!EMAIL.test(em)) return bad("Enter an email address like name@example.com.");
  if(pw.length<8) return bad("Use a password with at least 8 characters.");
  const ex=users.find(u=>u.email.toLowerCase()===em);
  if(ex&&ex.pass) return bad("There's already an account with this email. Log in instead.");
  if(ex&&ex.role!=="customer") return bad("This email belongs to a staff account. Log in instead.");
  const h=await sha(pw); let u;
  if(ex){Object.assign(ex,{name,team,phone:ph,pass:h});u=ex}
  else{u={id:nextUid(),name,team,phone:ph,email:em,role:"customer",pass:h,bank:"",acct:"",credit:0};users.push(u)}
  me=u; log(`Registered as a customer (${em})`); me=null;
  saveUsers(); save(); $("reg-form").reset(); signIn(u);
};

// ---------- book a field (customers: rolling window)
let selDay=T, selField="F01", selStart=null, draft={answers:{},code:"",useCredit:true};
const resetDraft=()=>{draft={answers:{},code:"",useCredit:true}};
const waitFor=(fid,dk,s)=>[];
function renderBook(){
  const last=Math.min(HORIZON,T+WINDOW-1);
  if(selDay>last) selDay=T;
  $("book-lede").textContent=`Book up to ${WINDOW} days ahead. Pay a ${rm(DEP)} deposit by DuitNow QR or bank transfer to hold a slot; the balance is paid the same way after the game. Members get their discount automatically. For leagues and longer bookings, contact the front desk.`;
  $("days").innerHTML=DAYS.slice(T,last+1).map((d,k)=>{const i=k+T;return `<button class="day" aria-pressed="${i===selDay}" data-i="${i}"><small>${i===T?"Today":DAYN[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></button>`}).join("");
  $("days").querySelectorAll(".day").forEach(b=>b.onclick=()=>{selDay=+b.dataset.i;selStart=null;resetDraft();renderBook()});
  const d=DAYS[selDay], dk=key(d);
  const open=FIELDS.filter(f=>f.active!==false);
  if(!open.length){$("fields").innerHTML=`<div class="empty">No fields are taking bookings.</div>`;$("slots").innerHTML="";selStart=null;renderSummary();return}
  if(!open.some(f=>f.id===selField)){selField=open[0].id;selStart=null}
  $("fields").innerHTML=open.map(f=>{
    const free=slotsFor(f.id,d).filter(s=>slotState(f.id,dk,s.start)==="free"&&!passed(dk,s.start)).length;
    return `<button class="field-card" aria-pressed="${f.id===selField}" data-f="${f.id}"><span class="nm">${esc(f.name)}</span><span class="meta">${esc(f.type)} · ${esc(f.size||"")}</span><span class="free">${free} slot${free===1?"":"s"} free</span></button>`}).join("");
  $("fields").querySelectorAll(".field-card").forEach(b=>b.onclick=()=>{selField=b.dataset.f;selStart=null;resetDraft();renderBook()});
  const sl=slotsFor(selField,d), uid=me&&me.role==="customer"?me.id:null;
  $("slots").innerHTML=sl.length?sl.map(s=>{
    const st=slotState(selField,dk,s.start), past=passed(dk,s.start);
    const cls=["slot"]; let p=rm(s.price), extra="";
    if(past){cls.push(st==="busy"?"busy":"past");p=st==="busy"?"Booked":"Passed"}
    else if(st==="busy"){cls.push("busy");p="Booked";}
    else if(st==="blocked"){cls.push("blocked");p="Closed"}
    else {const q=quote(selField,dk,s.start,uid);if(q&&q.disc){p=`<s>${rm(s.price)}</s> ${rm(q.base-q.disc.amt)}`;extra=`<span class="disc">${esc(q.disc.name)} −${q.disc.pct}%</span>`}}
    if(s.start===selStart) cls.push("sel");
    const dis=past||st==="blocked"||st==="busy";
    return `<button class="${cls.join(" ")}" data-s="${s.start}" ${dis?"disabled":""} aria-pressed="${s.start===selStart}"><span class="t">${tm(s.start)} – ${tm(s.end)}</span><span class="p">${p}</span>${extra}${hasRef(selField,s.start)?`<span class="ref">+ Referee</span>`:""}</button>`}).join("")
    :`<div class="empty">No slots on this field on ${DAYL[d.getDay()]}.</div>`;
  $("slots").querySelectorAll(".slot:not([disabled])").forEach(b=>b.onclick=()=>{const s=+b.dataset.s;selStart=selStart===s?null:s;resetDraft();renderBook()});
  renderSummary();
}
function questionsHtml(fid,start){
  const qs=QUESTIONS.filter(q=>q.on);
  if(!qs.length) return "";
  return `<div class="qs"><span class="label">A few questions</span>${qs.map(q=>{
    if(q.id==="ref"&&hasRef(fid,start)) return `<div class="qrow"><span class="ql">${esc(q.label)}</span><span class="note">A referee is included with this slot.</span></div>`;
    if(q.type==="text") return `<div class="qrow"><label class="ql" for="qa-${q.id}">${esc(q.label)}</label><input id="qa-${q.id}" data-q="${q.id}" value="${esc(draft.answers[q.id]||"")}" autocomplete="off"></div>`;
    const v=draft.answers[q.id]===true;
    return `<div class="qrow"><span class="ql">${esc(q.label)}${q.fee>0?` <span class="note">(+${rm(q.fee)})</span>`:""}</span><div class="radio-row"><label><input type="radio" name="qa-${q.id}" data-q="${q.id}" value="no" ${v?"":"checked"}> No</label><label><input type="radio" name="qa-${q.id}" data-q="${q.id}" value="yes" ${v?"checked":""}> Yes</label></div></div>`}).join("")}</div>`;
}
function linesHtml(q){
  return `<div class="lines"><div><span>Slot price</span><span>${rm(q.base)}</span></div>${q.disc?`<div class="neg"><span>${esc(q.disc.name)} ${q.disc.kind==="member"?"member ":""}discount (${q.disc.pct}%)</span><span>−${rm(q.disc.amt)}</span></div>`:""}${q.promo?`<div class="neg"><span>Promo ${esc(q.promo.code)}</span><span>−${rm(q.promo.amt)}</span></div>`:""}${q.extras.map(x=>`<div><span>${esc(x.label)}</span><span>+${rm(x.fee)}</span></div>`).join("")}</div>`;
}
function renderSummary(){
  const s=$("summary"), rule=`<div class="rule"><span><b>${rm(DEP)} deposit</b> holds the slot. Pay the balance after the game by DuitNow QR or bank transfer.</span><span>Cancel at least <b>${NOTICE} hours</b> before the slot and your deposit comes back${CREDIT_MODE==="credit"?" as credit for your next booking":" as credit or to your bank account"}. Later than that, or a no-show, and it's forfeited.</span></div>`;
  if(selStart==null){s.innerHTML=`<h2>Your booking</h2><div class="empty">Tap an available slot to start.</div>${rule}`;return}
  const f=fieldById(selField), d=DAYS[selDay], dk=key(d), slot=slotsFor(selField,d).find(x=>x.start===selStart);
  if(!slot){selStart=null;return renderSummary()}
  const when=`<dl><dt>Field</dt><dd>${esc(f.name)}</dd><dt>Date</dt><dd>${DAYN[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}</dd><dt>Time</dt><dd>${tm(slot.start)} – ${tm(slot.end)}</dd><dt>Referee</dt><dd>${hasRef(selField,slot.start)?"Included":"Not included"}</dd></dl>`;
  if(slotState(selField,dk,selStart)==="busy"){
    const wl=waitFor(selField,dk,selStart);
    if(!me){s.innerHTML=`<h2>This slot is booked</h2>${when}<div class="empty">Log in to join the waiting list. We'll email you if the slot frees up.</div><button class="btn" type="button" id="go-login">Log in or register</button>`;$("go-login").onclick=()=>{afterAuth="book";show("auth")};return}
    if(me.role!=="customer"){s.innerHTML=`<h2>This slot is booked</h2>${when}<p class="note">${wl.length} customer${wl.length===1?" is":"s are"} on the waiting list.</p>`;return}
    const mine=wl.find(w=>w.uid===me.id);
    s.innerHTML=`<h2>This slot is booked</h2>${when}<p class="note">${wl.length} on the waiting list.</p>${mine?`<div class="rule"><span>You're <b>number ${wl.indexOf(mine)+1}</b> on the waiting list.</span><span>If it frees up, we'll email ${esc(me.email)}. The first to book gets it.</span></div><button class="btn ghost" type="button" id="wl-leave">Leave waiting list</button>`:`<button class="btn" type="button" id="wl-join">Join waiting list</button><p class="note">We'll email you if this slot frees up.</p>`}`;
    if($("wl-join")) $("wl-join").onclick=()=>{waitlist.push({id:"W"+wn++,uid:me.id,field:selField,day:dk,start:selStart,at:stamp(),notified:false});log(`Joined waiting list for ${fname(selField)}, ${fmtDk(dk)} ${tm(selStart)}`);save();renderBook();toast("You're on the waiting list. We'll email you if it frees up.")};
    if($("wl-leave")) $("wl-leave").onclick=()=>{waitlist=waitlist.filter(w=>w!==mine);log(`Left waiting list for ${fname(selField)}, ${fmtDk(dk)} ${tm(selStart)}`);save();renderBook();toast("You've left the waiting list.")};
    return;
  }
  const uid=me&&me.role==="customer"?me.id:null;
  const q=quote(selField,dk,selStart,uid,{answers:draft.answers,code:draft.code});
  const dep=depFor(q.total);
  const head=`<h2>Your booking</h2>${when}`;
  if(!me){s.innerHTML=head+linesHtml(q)+`<div class="total"><span class="label">Total</span><b>${rm(q.total)}</b></div><div class="empty">Log in or register to book. Members see their discount after logging in.</div><button class="btn" type="button" id="go-login">Log in or register</button>${rule}`;
    $("go-login").onclick=()=>{afterAuth="book";show("auth")};return}
  if(me.role!=="customer"){s.innerHTML=head+linesHtml(q)+`<div class="total"><span class="label">Total</span><b>${rm(q.total)}</b></div><div class="empty">This is the customer view. To book for a customer, use Front desk → Add booking.</div>${rule}`;return}
  const credit=me.credit||0, useCr=credit>0&&draft.useCredit, crUsed=useCr?Math.min(credit,dep):0, payNow=dep-crUsed;
  const mem=memberActive(me,dk)?tierById(me.membership.tier):null;
  s.innerHTML=head+questionsHtml(selField,selStart)+linesHtml(q)+
  `<div class="total"><span class="label">Total</span><b>${rm(q.total)}</b></div>
  ${q.note?`<p class="note" style="margin:0">${esc(q.note)}</p>`:""}
  ${mem&&mem.quota?`<p class="note" style="margin:0">${esc(mem.name)}: ${Math.max(0,mem.quota-memberUsed(me.id,dk))} of ${mem.quota} discounted bookings left in ${MONL[d.getMonth()]}.</p>`:""}
  <div class="lines"><div><span>Deposit now</span><span>${rm(dep)}</span></div>${crUsed?`<div class="neg"><span>Paid from your credit</span><span>−${rm(crUsed)}</span></div>`:""}<div><b>Pay now</b><b>${rm(payNow)}</b></div><div class="note"><span>Balance at the field after the game</span><span>${rm(q.total-dep)}</span></div></div>
  ${credit>0?`<label class="chk"><input type="checkbox" id="use-credit" ${useCr?"checked":""}> Use my credit (${rm(credit)} available)</label>`:""}
  <form class="cust" id="cust" novalidate>
    <p class="err" id="c-err" hidden></p>
    <button class="btn" type="submit">${payNow>0?`Pay ${rm(payNow)} and book`:"Book using my credit"}</button>
    ${payNow>0?`<p class="note">Pay by DuitNow QR or bank transfer to ${esc(VENUE)}. The next step shows the QR code and account details.</p>`:""}
  </form>${rule}`;
  s.querySelectorAll('input[type="radio"][data-q]').forEach(r=>r.onchange=()=>{draft.answers[r.dataset.q]=r.value==="yes";renderSummary()});
  s.querySelectorAll('input[type="text"][data-q],input:not([type])[data-q]').forEach(t=>t.oninput=()=>{draft.answers[t.dataset.q]=t.value});
  if($("use-credit")) $("use-credit").onchange=()=>{draft.useCredit=$("use-credit").checked;renderSummary()};
  $("cust").onsubmit=async e=>{e.preventDefault();
    const er=$("c-err");
    if(slotState(selField,dk,selStart)!=="free"||passed(dk,selStart)){er.textContent="Someone just booked this slot. Pick another one.";er.hidden=false;selStart=null;renderBook();return}
    const fq=quote(selField,dk,selStart,me.id,{answers:draft.answers,code:draft.code});
    if(draft.code&&fq.promoErr){er.textContent=fq.promoErr+" Remove it to book without a code.";er.hidden=false;return}
    const fdep=depFor(fq.total), fcr=draft.useCredit?Math.min(me.credit||0,fdep):0;
    const ans={};QUESTIONS.forEach(x=>{if(x.on&&draft.answers[x.id]!==undefined&&draft.answers[x.id]!=="") ans[x.id]=draft.answers[x.id]});
    let pay=null;
    if(fdep-fcr>0){pay=await payDialog({title:"Pay your deposit",amount:fdep-fcr,to:ACC.venuePay,payee:VENUE,ref:`${me.team||me.name} ${fmtDk(dk)}`});
      if(!pay) return;
      if(slotState(selField,dk,selStart)!=="free"){er.textContent="Someone just booked this slot. Pick another one.";er.hidden=false;selStart=null;renderBook();return}}
    const b=addB({field:selField,day:dk,start:selStart,end:fq.slot.end,uid:me.id,base:fq.base,disc:fq.disc,promo:fq.promo,extras:fq.extras,amount:fq.total,answers:ans,dep:fdep,depBy:!pay?(fdep?"credit":""):fcr>0?"credit + "+pay.method:pay.method,depRef:pay?pay.ref:"",status:"confirmed",via:"Online"});
    if(fcr){me.credit-=fcr;saveUsers()}
    if(fq.promo){const p=PROMOS.find(x=>x.code===fq.promo.code);if(p){p.used++;saveCfg()}}
    waitlist=waitlist.filter(w=>!(w.uid===me.id&&w.field===b.field&&w.day===b.day&&w.start===b.start));
    log(`Booked ${bWhen(b)} (${b.id}), total ${rm(b.amount)}, deposit ${rm(b.dep)}${fcr?` (${rm(fcr)} from credit)`:""}`);
    mailConfirm(b); save(); selStart=null; resetDraft(); renderBook();
    toast(`Booked ${fname(b.field)}, ${fmtDk(b.day)} ${tm(b.start)}. Ref ${b.id}. Confirmation emailed.`);
  };
}

// ---------- shared cancel logic
// how: "credit" or "bank" for a deposit returned in time
function cancelBooking(b,how){
  const late=hoursTo(b)<NOTICE; b.status="cancelled";
  if(b.dep){ if(late) b.forfeited=true; else if(how==="credit"){b.refund="credited";const u=userById(b.uid);if(u){u.credit=(u.credit||0)+b.dep;saveUsers()}} else b.refund="owed"; }
  mailCancel(b,how);
  if(!ended(b)) notifyWaitlist(b.field,b.day,b.start);
  return late;
}
function cancelChoiceHtml(b,prefix){
  if(!b.dep||hoursTo(b)<NOTICE) return "";
  const u=userById(b.uid)||{};
  if(CREDIT_MODE==="credit") return `<span class="note">The ${rm(b.dep)} deposit becomes credit for the next booking.</span><input type="hidden" name="${prefix}-how" value="credit">`;
  return `<div class="radio-row"><label><input type="radio" name="${prefix}-how" value="credit" checked> Keep ${rm(b.dep)} as credit</label><label><input type="radio" name="${prefix}-how" value="bank"> Refund to ${u.acct?esc(u.bank)+" ending "+esc(u.acct.slice(-4)):"my bank (add your account in My details)"}</label></div>`;
}
const howOf=prefix=>{const el=document.querySelector(`[name="${prefix}-how"]:checked`)||document.querySelector(`input[type="hidden"][name="${prefix}-how"]`);return el?el.value:"bank"};
function noticeText(b){
  if(!b.dep) return b.noDeposit?"No deposit was taken for this booking.":"No deposit was paid, so there's nothing to return.";
  const h=hoursTo(b);
  return h>=NOTICE?`${Math.floor(h)} hours' notice, more than ${NOTICE}: the ${rm(b.dep)} deposit comes back.`
    :`Only ${Math.max(0,Math.floor(h))} hours' notice, less than ${NOTICE}: the ${rm(b.dep)} deposit is forfeited.`;
}
const depCell=b=>b.forfeited?`<span class="pay none">${rm(b.dep)} forfeited</span>`:b.refund==="owed"?`<span class="pay part"><b>${rm(b.dep)} to refund</b></span>`:b.refund==="paid"?`<span class="pay muted">${rm(b.dep)} refunded</span>`:b.refund==="credited"?`<span class="pay muted">${rm(b.dep)} kept as credit</span>`:b.noDeposit?`<span class="pay muted">Not required</span>`:b.dep?`<span class="pay full">${rm(b.dep)} paid</span>${b.depBy?`<br><span class="note">by ${esc(payLbl(b.depBy))}</span>`:""}`:`<span class="pay part">Not paid</span>`;
const balCell=b=>!active(b)?`<span class="note">—</span>`:b.status==="completed"?`<span class="pay full">${rm(b.bal)} collected</span>${b.balBy?`<br><span class="note">by ${esc(payLbl(b.balBy))}</span>`:""}`:overdue(b)?`<span class="pay none"><b>${rm(balanceOf(b))} overdue</b></span>`:`<span class="pay muted">${rm(balanceOf(b))} after game</span>`;
const PILL={pending:["pending","Deposit due"],confirmed:["confirmed","Confirmed"],completed:["completed","Paid in full"],"no-show":["no-show","No-show"],cancelled:["cancelled","Cancelled"]};
const pillOf=b=>{const [c,t]=overdue(b)?["no-show","Balance overdue"]:PILL[b.status];return `<span class="pill ${c}">${t}</span>`};
const priceCell=b=>{const full=b.base+(b.extras||[]).reduce((a,x)=>a+x.fee,0);return `${rm(b.amount)}${(b.disc||b.promo)&&b.amount<full?`<br><span class="note"><s>${rm(full)}</s></span>`:""}`};
function chipsOf(b,withWait){
  const c=[];
  QUESTIONS.forEach(q=>{const a=b.answers&&b.answers[q.id];if(a===true) c.push(`<span class="chip">${esc(exLabel(q))}</span>`);else if(typeof a==="string"&&a.trim()) c.push(`<span class="chip">${esc(exLabel(q))}: ${esc(a)}</span>`)});
  if(hasRef(b.field,b.start)) c.push(`<span class="chip">Referee included</span>`);
  if(b.disc) c.push(`<span class="chip disc">${esc(b.disc.name)} −${b.disc.pct}%</span>`);
  if(b.promo) c.push(`<span class="chip disc">${esc(b.promo.code)} −${rm(b.promo.amt)}</span>`);
  if(withWait){const w=waitFor(b.field,b.day,b.start).length;if(w) c.push(`<span class="chip warn">${w} on waiting list</span>`)}
  return c.length?`<div class="chips">${c.join("")}</div>`:"";
}

// ---------- my bookings (customer)
let mineOpen=null;
function renderMine(){
  const mine=bookings.filter(b=>b.uid===me.id).sort((a,b)=>idxOf(a.day)-idxOf(b.day)||a.start-b.start);
  const up=mine.filter(b=>active(b)&&b.status!=="completed"&&!ended(b)), past=mine.filter(b=>!up.includes(b)).reverse();
  const owed=mine.filter(b=>b.refund==="owed").reduce((a,b)=>a+b.dep,0);
  const mem=memberActive(me,key(today))?tierById(me.membership.tier):null;
  $("mine-lede").textContent=`${up.length} upcoming booking${up.length===1?"":"s"}.${owed?` ${rm(owed)} refund on the way to your bank account.`:""} To move a booking, contact the front desk.`;
  $("mine-kpis").innerHTML=`<div class="kpi"><b>${rm(me.credit||0)}</b><span>Credit, used automatically on your next deposit</span></div><div class="kpi"><b>${mem?esc(mem.name):"None"}</b><span>${mem?`Membership until ${fmtDk(me.membership.until)}${mem.quota?` · ${Math.max(0,mem.quota-memberUsed(me.id,key(today)))} of ${mem.quota} discounted bookings left this month`:""}`:"Membership. See the Membership page"}</span></div><div class="kpi"><b>${up.length}</b><span>Upcoming bookings</span></div>`;
  const head=`<thead><tr><th>Date</th><th>Time</th><th>Field</th><th class="num">Price</th><th>Deposit</th><th>Balance</th><th>Status</th><th></th></tr></thead>`;
  const row=(b,acts)=>`<tr><td>${fmtDk(b.day)}${b.series?`<span class="tag">${esc(b.label||"Repeat")}</span>`:""}</td><td>${tm(b.start)} – ${tm(b.end)}</td><td>${esc(fname(b.field))}${chipsOf(b,false)}</td><td class="num">${priceCell(b)}</td><td>${depCell(b)}</td><td>${balCell(b)}</td><td>${pillOf(b)}</td><td>${acts?`<button class="btn sm ghost" type="button" data-a="m-cancel" data-id="${b.id}">Cancel</button>`:""}</td></tr>`+
    (mineOpen===b.id?`<tr class="act"><td colspan="8"><div class="act-row"><span>${noticeText(b)}</span>${cancelChoiceHtml(b,"m")}<button class="btn sm" type="button" data-a="m-do" data-id="${b.id}">Cancel booking</button><button class="btn sm ghost" type="button" data-a="m-close">Keep it</button></div></td></tr>`:"");
  $("mine-up").innerHTML=head+`<tbody>${up.length?up.map(b=>row(b,true)).join(""):`<tr><td colspan="8" class="empty-row">No upcoming bookings. Pick a slot in Book a field.</td></tr>`}</tbody>`;
  $("mine-past").innerHTML=head+`<tbody>${past.length?past.map(b=>row(b,false)).join(""):`<tr><td colspan="8" class="empty-row">Nothing here yet.</td></tr>`}</tbody>`;
  $("view-mine").querySelectorAll("button[data-a]").forEach(btn=>btn.onclick=()=>{
    const a=btn.dataset.a,b=bookings.find(x=>x.id===btn.dataset.id);
    if(a==="m-cancel"){mineOpen=b.id;return renderMine()}
    if(a==="m-close"){mineOpen=null;return renderMine()}
    if(a==="m-do"){const how=howOf("m");const late=cancelBooking(b,how);mineOpen=null;
      log(`Cancelled own booking ${b.id} (${bWhen(b)}). ${!b.dep?"No deposit":late?rm(b.dep)+" deposit forfeited":how==="credit"?rm(b.dep)+" kept as credit":rm(b.dep)+" to refund to bank"}`);
      save();renderMine();
      toast(!b.dep?"Booking cancelled.":late?`Cancelled. The ${rm(b.dep)} deposit is forfeited.`:how==="credit"?`Cancelled. ${rm(b.dep)} added to your credit.`:me.acct?`Cancelled. ${rm(b.dep)} will be refunded to ${me.bank} ending ${me.acct.slice(-4)}.`:`Cancelled. Add a bank account below so we can refund your ${rm(b.dep)}.`)}
  });
  $("me-form").innerHTML=`
    <div class="fld"><label for="m-name">Full name</label><input id="m-name" value="${esc(me.name)}"></div>
    <div class="fld"><label for="m-team">Team</label><input id="m-team" value="${esc(me.team)}"></div>
    <div class="fld"><label for="m-phone">Phone</label><input id="m-phone" inputmode="tel" value="${esc(me.phone)}"></div>
    ${CREDIT_MODE==="credit"?"":`<div class="fld"><label for="m-bank">Bank for refunds (optional)</label><select id="m-bank"><option value="">Choose a bank</option>${BANKS.map(b=>`<option ${b===me.bank?"selected":""}>${b}</option>`).join("")}</select></div>
    <div class="fld"><label for="m-acct">Account number</label><input id="m-acct" inputmode="numeric" value="${esc(me.acct)}"></div>`}
    <button class="btn" type="submit">Save details</button>
    ${CREDIT_MODE==="credit"?"":`<p class="note" style="grid-column:1/-1;margin:0">Bank details are only needed if you want a deposit refunded to your bank instead of kept as credit.</p>`}
    <p class="err" id="m-err" hidden></p>`;
  $("me-form").onsubmit=e=>{e.preventDefault();
    const v=id=>$(id).value.trim(), bad=m=>{$("m-err").textContent=m;$("m-err").hidden=false};
    const name=v("m-name"),ph=v("m-phone"),bank=$("m-bank")?v("m-bank"):me.bank,acct=$("m-acct")?v("m-acct"):me.acct;
    if(!name) return bad("Enter your full name.");
    if(!PHONE.test(ph)) return bad("Enter a phone number with 9 to 12 digits.");
    if((bank&&!acct)||(!bank&&acct)) return bad("Add both the bank and the account number, or leave both empty.");
    if(acct&&!ACCT.test(acct)) return bad("Account numbers have 6 to 20 digits.");
    Object.assign(me,{name,team:v("m-team"),phone:ph,bank,acct});saveUsers();log("Updated own details");save();renderChrome();renderMine();toast("Details saved.");
  };
}

// ---------- membership
function activateMembership(u,t,how){
  const td=key(today), cur=memberActive(u,td)&&u.membership.tier===t.id?u.membership:null;
  let start=td; if(cur){const [y,m,d]=cur.until.split("-").map(Number);start=key(new Date(y,m-1,d+1))}
  u.membership={tier:t.id,from:cur?cur.from:td,until:addMonths(start,t.months)};
  memberSales.push({uid:u.id,tier:t.id,price:t.price,at:stamp()});
  send("member",u.id,`Your ${t.name} membership is ${cur?"renewed":"active"}`,`Hi ${u.name},\n\nYour ${t.name} membership at ${VENUE} is ${cur?"renewed":"active"} until ${fmtDk(u.membership.until)}.\n\nYou get ${t.pct}% off bookings starting ${tmx(t.from)} – ${tmx(t.to)} on ${t.types.join(" and ")} fields${t.quota?`, for up to ${t.quota} bookings a month`:""}. The discount is applied automatically when you book.\n\nPaid: ${rm(t.price)} (${how})\n\n${VENUE}`);
  saveUsers(); return u.membership;
}
function renderMembership(){
  const td=key(today), mine=me&&me.role==="customer"&&memberActive(me,td)?tierById(me.membership.tier):null;
  $("mem-mine").innerHTML=mine?`<div class="mine-card"><span class="label">Your membership</span><b style="font-size:20px">${esc(mine.name)} · until ${fmtDk(me.membership.until)}</b><span>${mine.pct}% off bookings starting ${tmx(mine.from)} – ${tmx(mine.to)}${mine.quota?` · ${Math.max(0,mine.quota-memberUsed(me.id,td))} of ${mine.quota} discounted bookings left in ${MONL[today.getMonth()]}`:" · no monthly limit"}</span></div>`:"";
  $("tiers").innerHTML=TIERS.map(t=>`<div class="panel tier"><h2>${esc(t.name)}</h2><div><span class="big">${rm(t.price)}</span> <span class="note">for ${t.months} month${t.months>1?"s":""}</span></div>
    <ul><li><b>${t.pct}% off</b> every booking starting ${tmx(t.from)} – ${tmx(t.to)}</li><li>${t.quota?`Up to <b>${t.quota} discounted bookings</b> a month`:"<b>No monthly limit</b> on discounted bookings"}</li><li>${t.types.map(esc).join(" and ")} fields</li><li>Discount applied automatically when you book</li></ul>
    ${me&&me.role==="customer"?`<button class="btn${mine&&mine.id!==t.id?" ghost":""}" type="button" data-tier="${t.id}">${mine&&mine.id===t.id?`Renew for ${rm(t.price)}`:`Join for ${rm(t.price)}`}</button>`:!me?`<button class="btn ghost" type="button" data-login="1">Log in to join</button>`:`<p class="note">Members join online, or you can activate a membership for a customer in Customers.</p>`}</div>`).join("")||`<div class="empty">No membership plans yet.</div>`;
  $("tiers").querySelectorAll("[data-login]").forEach(b=>b.onclick=()=>{afterAuth="membership";show("auth")});
  $("tiers").querySelectorAll("[data-tier]").forEach(b=>b.onclick=()=>{const t=tierById(b.dataset.tier);
    if(mine&&mine.id!==t.id){toast(`You already have ${mine.name} until ${fmtDk(me.membership.until)}. Ask the front desk to change plans.`);return}
    payDialog({title:`${t.name} membership`,amount:t.price,to:ACC.venuePay,payee:VENUE,ref:`${me.team||me.name} membership`}).then(p=>{if(!p) return;
      activateMembership(me,t,p.method);log(`Bought ${t.name} membership online (${rm(t.price)} by ${p.method}, ref ${p.ref})`);save();renderMembership();toast(`${t.name} membership active until ${fmtDk(me.membership.until)}.`)})});
}

// ---------- front desk (admin, staff)
let deskIdx=T, openAct=null, addOpen=false;
const custOpts=sel=>users.filter(u=>u.role==="customer").sort((a,b)=>(a.team||a.name).localeCompare(b.team||b.name)).map(u=>`<option value="${u.id}" ${u.id===sel?"selected":""}>${esc(u.team?u.team+" – "+u.name:u.name)}</option>`).join("");
function freeSlotsFor(b){
  const out=[];
  for(let i=T;i<=Math.min(HORIZON,T+27);i++){const dk=key(DAYS[i]);
    slotsFor(b.field,DAYS[i]).forEach(s=>{if(!(dk===b.day&&s.start===b.start)&&slotState(b.field,dk,s.start)==="free"&&!passed(dk,s.start)) out.push({i,dk,s})})}
  return out;
}
const laterInSeries=b=>b.series?bookings.filter(x=>x.series===b.series&&x!==b&&active(x)&&x.status!=="completed"&&idxOf(x.day)>idxOf(b.day)):[];
function setDesk(i){deskIdx=Math.max(0,Math.min(HORIZON,i));openAct=null;renderDesk()}
$("desk-prev").onclick=()=>setDesk(deskIdx-1);
$("desk-next").onclick=()=>setDesk(deskIdx+1);
$("desk-date").onchange=()=>{const i=idxOf($("desk-date").value);if(i>=0) setDesk(i); else {toast(`Pick a date between ${short(0)} and ${short(HORIZON)}.`);renderDesk()}};
$("desk-add").onclick=()=>{addOpen=!addOpen;renderDesk();if(addOpen) $("add-panel").scrollIntoView({block:"start"})};

function renderAdd(){
  const p=$("add-panel"); p.hidden=!addOpen; $("desk-add").textContent=addOpen?"Close add booking":"Add booking";
  if(!addOpen) return;
  $("add-note").textContent=`For walk-ins, WhatsApp bookings, regulars and leagues. You can book any date up to ${short(HORIZON)}; customers can only book ${WINDOW} days ahead. Member discounts apply automatically.`;
  const f=$("add-form");
  if(!f.dataset.ready){
    const d0=key(DAYS[Math.max(T,deskIdx)]);
    f.innerHTML=`
      <div class="fld"><label for="a-cust">Customer</label><select id="a-cust">${custOpts("")}</select></div>
      <div class="fld"><label for="a-field">Field</label><select id="a-field">${FIELDS.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
      <div class="fld"><label for="a-slot">Slot start</label><select id="a-slot"></select></div>
      <div class="fld"><label for="a-from">From</label><input type="date" id="a-from" value="${d0}" min="${key(DAYS[T])}" max="${key(DAYS[HORIZON])}"></div>
      <div class="fld"><label for="a-to">To</label><input type="date" id="a-to" value="${d0}" min="${key(DAYS[T])}" max="${key(DAYS[HORIZON])}"></div>
      <div class="fld" style="grid-column:1/-1"><span class="label">Repeat on</span><div class="dows">${DOW_ORDER.map(w=>`<label><input type="checkbox" data-dow="${w}" ${w===DAYS[idxOf(d0)].getDay()?"checked":""}> ${DAYN[w]}</label>`).join("")}</div></div>
      ${QUESTIONS.filter(q=>q.on).map(q=>q.type==="text"?`<div class="fld"><label for="a-q-${q.id}">${esc(q.label)}</label><input id="a-q-${q.id}" data-aq="${q.id}" autocomplete="off"></div>`:`<label class="chk"><input type="checkbox" id="a-q-${q.id}" data-aq="${q.id}"> ${esc(exLabel(q))}${q.fee>0?` (+${rm(q.fee)})`:""}</label>`).join("")}
      <div class="fld"><label for="a-label">Name for this booking (optional)</label><input id="a-label" placeholder="e.g. Liga Hujung Minggu" autocomplete="off"></div>
      <div class="fld"><label for="a-dep">Deposit</label><select id="a-dep"><option value="due">${rm(DEP)} due per booking</option><option value="paid-qr">${rm(DEP)} paid per booking by DuitNow QR</option><option value="paid-bank">${rm(DEP)} paid per booking by bank transfer</option><option value="none">No deposit (agreed with customer)</option></select></div>
      <div class="fld"><label for="a-via">Booked through</label><select id="a-via"><option>Front desk</option><option>WhatsApp</option><option>Phone</option><option>Walk-in</option></select></div>
      <div class="preview" id="a-prev"></div>
      <button class="btn" type="submit" id="a-go">Book</button>
      <p class="err" id="a-err" hidden></p>`;
    f.dataset.ready="1";
    const fillSlot=()=>{const fl=fieldById($("a-field").value);const st=fl?TYPES[fl.type].starts.slice().sort((a,b)=>a-b):[];const cur=$("a-slot").value;$("a-slot").innerHTML=st.map(s=>`<option value="${s}" ${String(s)===cur?"selected":""}>${tm(s)}</option>`).join("")};
    fillSlot();
    $("a-field").onchange=()=>{fillSlot();preview()};
    f.querySelectorAll("select,input").forEach(el=>{if(el.id!=="a-field"){el.addEventListener("change",preview);el.addEventListener("input",preview)}});
    f.onsubmit=e=>{e.preventDefault();const r=planAdd();const er=$("a-err");
      if(r.error){er.textContent=r.error;er.hidden=false;return}
      if(!r.ok.length){er.textContent="None of those dates can be booked. Change the dates, days or slot.";er.hidden=false;return}
      er.hidden=true;
      const sid=r.ok.length>1?"S"+n:null, mode=$("a-dep").value, made=[];
      r.ok.forEach(x=>{const q=quote(r.fid,x.dk,x.s.start,r.uid,{answers:r.ans});made.push(addB({field:r.fid,day:x.dk,start:x.s.start,end:x.s.end,uid:r.uid,base:q.base,disc:q.disc,extras:q.extras,amount:q.total,answers:r.ans,via:$("a-via").value,series:sid,label:$("a-label").value.trim(),
        noDeposit:mode==="none",dep:mode.startsWith("paid")?depFor(q.total):0,depBy:mode==="paid-qr"?"DuitNow QR":mode==="paid-bank"?"Bank transfer":"",status:mode==="due"?"pending":"confirmed"}))});
      log(`Added ${made.length} booking${made.length>1?"s":""} for ${custName(r.uid)}: ${fname(r.fid)} ${tm(made[0].start)}, ${fmtDk(made[0].day)}${made.length>1?" to "+fmtDk(made[made.length-1].day):""}${$("a-label").value.trim()?" ("+$("a-label").value.trim()+")":""}`);
      if(made.length===1) mailConfirm(made[0]); else send("confirm",r.uid,`${made.length} bookings confirmed${$("a-label").value.trim()?": "+$("a-label").value.trim():""}`,`Hi ${(userById(r.uid)||{}).name},\n\n${made.length} bookings at ${VENUE} are confirmed on ${fname(r.fid)} at ${tm(made[0].start)}:\n\n${made.map(b=>`${fmtDk(b.day)} · ${rm(b.amount)}`).join("\n")}\n\n${VENUE}`);
      save(); toast(`${made.length} booking${made.length>1?"s":""} added for ${custName(r.uid)}.${r.skip.length?` ${r.skip.length} date${r.skip.length>1?"s":""} skipped.`:""}`);
      setDesk(idxOf(made[0].day));
    };
  }
  preview();
}
function planAdd(){
  const uid=$("a-cust").value, fid=$("a-field").value, start=+$("a-slot").value;
  const a=idxOf($("a-from").value), b=idxOf($("a-to").value);
  const dows=[...$("add-form").querySelectorAll("input[data-dow]:checked")].map(x=>+x.dataset.dow);
  const ans={};$("add-form").querySelectorAll("[data-aq]").forEach(el=>{const v=el.type==="checkbox"?el.checked:el.value.trim();if(v) ans[el.dataset.aq]=v});
  if(!uid) return {error:"Register the customer first in Customers."};
  if(a<0||b<0) return {error:`Pick dates between ${short(T)} and ${short(HORIZON)}.`};
  if(b<a) return {error:"The end date must be on or after the start date."};
  if(!dows.length) return {error:"Tick at least one day of the week."};
  const ok=[],skip=[];
  for(let i=Math.max(a,T);i<=b;i++){const d=DAYS[i];if(!dows.includes(d.getDay())) continue;const dk=key(d);
    const s=slotsFor(fid,d).find(x=>x.start===start);
    if(!s){skip.push(`${short(i)} (no ${tm(start)} slot)`);continue}
    const st=slotState(fid,dk,start);
    if(st!=="free"||passed(dk,start)){skip.push(`${short(i)} (${st==="busy"?"booked":st==="blocked"?"closed":"passed"})`);continue}
    ok.push({i,dk,s});}
  return {uid,fid,ok,skip,ans};
}
function preview(){
  const r=planAdd(), p=$("a-prev");
  if(r.error){p.className="preview bad";p.textContent=r.error;$("a-go").textContent="Book";return}
  let total=0,disc=0;r.ok.forEach(x=>{const q=quote(r.fid,x.dk,x.s.start,r.uid,{answers:r.ans});total+=q.total;disc+=q.disc?q.disc.amt:0});
  p.className="preview"+(r.ok.length?"":" bad");
  p.innerHTML=r.ok.length?`<b>${r.ok.length} booking${r.ok.length>1?"s":""}</b> from ${short(r.ok[0].i)} to ${short(r.ok[r.ok.length-1].i)}, worth ${rm(total)}${disc?` after ${rm(disc)} in discounts`:""}.${r.skip.length?` Skipped ${r.skip.length}: ${esc(r.skip.slice(0,4).join(", "))}${r.skip.length>4?"…":""}.`:""}`
    :`Nothing to book.${r.skip.length?" "+esc(r.skip.slice(0,4).join(", "))+".":""}`;
  $("a-go").textContent=r.ok.length>1?`Book ${r.ok.length} slots`:"Book";
}

function renderDesk(){
  $("desk-date").min=key(DAYS[0]); $("desk-date").max=key(DAYS[HORIZON]); $("desk-date").value=key(DAYS[deskIdx]);
  renderAdd();
  const dk=key(DAYS[deskIdx]);
  const list=bookings.filter(b=>b.day===dk).sort((a,b)=>a.start-b.start||a.field.localeCompare(b.field));
  const live=list.filter(active);
  const value=live.reduce((a,b)=>a+b.amount,0), deps=live.reduce((a,b)=>a+b.dep,0);
  const toCollect=live.filter(b=>b.status!=="completed").reduce((a,b)=>a+balanceOf(b),0);
  const lost=list.filter(b=>b.forfeited).reduce((a,b)=>a+b.dep,0);
  const od=live.filter(overdue).length;
  $("desk-kpis").innerHTML=`<div class="kpi"><b>${live.length}</b><span>Bookings, ${esc(dlabel(deskIdx))}</span></div><div class="kpi"><b>${rm(value)}</b><span>Booking value</span></div><div class="kpi"><b>${rm(deps)}</b><span>Deposits collected</span></div><div class="kpi"><b>${rm(toCollect)}</b><span>Balance to collect${od?` · <span class="pay none">${od} overdue</span>`:""}</span></div><div class="kpi"><b>${rm(lost)}</b><span>Deposits forfeited</span></div>`;
  const row=b=>{
    const u=userById(b.uid)||{}, bal=balanceOf(b);
    let acts=`<span class="note">—</span>`;
    if(b.status==="pending") acts=`<div class="actions"><button class="btn sm" data-a="dep" data-id="${b.id}">Record ${rm(depFor(b.amount))} deposit</button><button class="btn sm ghost" data-a="cancel" data-id="${b.id}">Cancel</button></div>`;
    if(b.status==="confirmed") acts=`<div class="actions"><button class="btn sm" data-a="bal" data-id="${b.id}">Collect ${rm(bal)}</button>${ended(b)?"":`<button class="btn sm ghost" data-a="move" data-id="${b.id}">Move</button>`}<button class="btn sm ghost" data-a="noshow" data-id="${b.id}">No-show</button>${ended(b)?"":`<button class="btn sm ghost" data-a="cancel" data-id="${b.id}">Cancel</button>`}</div>`;
    let extra="";
    if(openAct&&openAct.id===b.id){
      if(openAct.mode==="cancel"){const later=laterInSeries(b);
        extra=`<tr class="act"><td colspan="8"><div class="act-row"><span>Cancel ${esc(custName(b.uid))}, ${tm(b.start)}? ${noticeText(b)}</span>${cancelChoiceHtml(b,"d")}${later.length?`<label class="chk"><input type="checkbox" id="c-series"> Also cancel the ${later.length} later booking${later.length>1?"s":""} in ${esc(b.label||"this series")}</label>`:""}<button class="btn sm" data-a="do-cancel" data-id="${b.id}">Cancel booking</button><button class="btn sm ghost" data-a="close">Keep it</button></div></td></tr>`}
      if(openAct.mode==="move"){const fs=freeSlotsFor(b);
        extra=`<tr class="act"><td colspan="8"><div class="act-row"><label for="mv-to">Move to</label>${fs.length?`<select id="mv-to">${fs.map(x=>`<option value="${x.dk}|${x.s.start}">${short(x.i)}, ${tm(x.s.start)} – ${tm(x.s.end)} · ${rm(x.s.price)}</option>`).join("")}</select><button class="btn sm" data-a="do-move" data-id="${b.id}">Move booking</button>`:`<span class="note">No free slots on this field in the next 4 weeks.</span>`}<button class="btn sm ghost" data-a="close">Keep it</button></div><p class="note" style="margin:8px 0 0">${b.dep&&hoursTo(b)<NOTICE?`Only ${Math.max(0,Math.floor(hoursTo(b)))} hours' notice: the ${rm(b.dep)} deposit is forfeited and the new slot needs a fresh deposit.`:"The deposit moves with the booking. The new slot's price and discounts apply."}</p></td></tr>`}
    }
    return `<tr><td>${tm(b.start)} – ${tm(b.end)}</td><td>${esc(fname(b.field))}</td><td>${esc(u.team||u.name||"Unknown")}${b.series?`<span class="tag">${esc(b.label||"Repeat")}</span>`:""}<br><span class="note">${u.team?esc(u.name)+" · ":""}${esc(u.phone||"")} · ${esc(b.via)}</span>${chipsOf(b,true)}</td><td class="num">${priceCell(b)}</td><td>${depCell(b)}</td><td>${balCell(b)}</td><td>${pillOf(b)}</td><td>${acts}</td></tr>${extra}`};
  $("desk-table").innerHTML=`<thead><tr><th>Time</th><th>Field</th><th>Customer and requests</th><th class="num">Price</th><th>Deposit</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.length?list.map(row).join(""):`<tr><td colspan="8" class="empty-row">No bookings on this day yet.</td></tr>`}</tbody>`;
  $("desk-table").querySelectorAll("button[data-a]").forEach(btn=>btn.onclick=()=>{
    const a=btn.dataset.a, b=bookings.find(x=>x.id===btn.dataset.id);
    if(a==="close"){openAct=null;return renderDesk()}
    if(a==="cancel"||a==="move"){openAct={id:b.id,mode:a};return renderDesk()}
    if(a==="dep"||a==="bal"){
      const amt=a==="dep"?depFor(b.amount):balanceOf(b);
      const done=p=>{
        if(a==="dep"){b.dep=amt;b.depBy=p.method;b.depRef=p.ref;b.status="confirmed";log(`Recorded ${rm(b.dep)} deposit from ${custName(b.uid)} by ${p.method}${p.ref?" (ref "+p.ref+")":""} (${bWhen(b)})`);toast(`${rm(b.dep)} deposit recorded for ${custName(b.uid)}.`)}
        else{b.bal=amt;b.balBy=p.method;b.balRef=p.ref;b.status="completed";log(`Collected ${rm(b.bal)} balance from ${custName(b.uid)} by ${p.method}${p.ref?" (ref "+p.ref+")":""} (${bWhen(b)})`);toast(`${rm(b.bal)} balance collected from ${custName(b.uid)}. Paid in full.`)}
        openAct=null; save(); renderDesk();
      };
      if(amt<=0) return done({method:"",ref:""});
      payDialog({desk:true,title:a==="dep"?`Deposit from ${custName(b.uid)}`:`Balance from ${custName(b.uid)}`,amount:amt,to:ACC.venuePay,payee:VENUE,ref:b.id}).then(p=>{if(p) done(p)});
      return;
    }
    if(a==="noshow"){b.status="no-show";b.forfeited=b.dep>0;log(`Marked ${custName(b.uid)} as no-show (${bWhen(b)})${b.dep?`. ${rm(b.dep)} deposit forfeited`:""}`);toast(b.dep?`No-show. The ${rm(b.dep)} deposit is forfeited and the slot is free again.`:`No-show recorded. The slot is free again.`)}
    if(a==="do-cancel"){const how=howOf("d");const all=$("c-series")&&$("c-series").checked?[b,...laterInSeries(b)]:[b];
      let owed=0,lost=0,cred=0,woke=0;all.forEach(x=>{const before=waitFor(x.field,x.day,x.start).length;const late=cancelBooking(x,how);woke+=before;if(x.dep){late?lost+=x.dep:how==="credit"?cred+=x.dep:owed+=x.dep}});
      const u=userById(b.uid)||{};
      log(`Cancelled ${all.length>1?all.length+" bookings from "+bWhen(b)+" onwards":"booking "+bWhen(b)} for ${custName(b.uid)}.${owed?` ${rm(owed)} to refund.`:""}${cred?` ${rm(cred)} kept as credit.`:""}${lost?` ${rm(lost)} forfeited.`:""}`);
      toast(`${all.length>1?all.length+" bookings":"Booking"} cancelled.${owed?` Refund ${rm(owed)} to ${u.acct?u.bank+" "+u.acct:u.name+" (no bank account on file)"}.`:""}${cred?` ${rm(cred)} added to ${u.name}'s credit.`:""}${lost?` ${rm(lost)} deposit forfeited.`:""}${woke?` ${woke} on the waiting list emailed.`:""}`)}
    if(a==="do-move"){const [dk,s]=$("mv-to").value.split("|");const st=+s;const sl=slotsFor(b.field,DAYS[idxOf(dk)]).find(x=>x.start===st);
      if(!sl||slotState(b.field,dk,st)!=="free"){toast("That slot was just taken. Pick another.");return renderDesk()}
      const from={field:b.field,day:b.day,start:b.start}, was=bWhen(b);
      const q=quote(b.field,dk,st,b.uid,{answers:b.answers,exclude:b.id});
      if(b.dep&&hoursTo(b)<NOTICE){b.status="cancelled";b.forfeited=true;
        const nb=addB({field:b.field,day:dk,start:sl.start,end:sl.end,uid:b.uid,base:q.base,disc:q.disc,extras:q.extras,amount:q.total,answers:b.answers,via:"Moved",status:"pending"});
        log(`Moved ${custName(b.uid)} late from ${was} to ${bWhen(nb)}. ${rm(b.dep)} deposit forfeited`);
        toast(`Moved late. ${rm(b.dep)} deposit forfeited; new booking ${nb.id} needs a fresh deposit.`)}
      else{const promo=b.promo?b.promo.amt:0;Object.assign(b,{day:dk,start:sl.start,end:sl.end,base:q.base,disc:q.disc,extras:q.extras,amount:Math.max(0,q.total-promo)});
        log(`Moved ${custName(b.uid)} from ${was} to ${bWhen(b)}`);toast(`Moved to ${short(idxOf(dk))}, ${tm(sl.start)}. Deposit carried over.`)}
      notifyWaitlist(from.field,from.day,from.start)}
    openAct=null; save(); renderDesk();
  });
}

// ---------- customers (admin, staff)
function renderCustomers(){
  const q=$("c-search").value.trim().toLowerCase(), adm=isAdmin(), td=key(today);
  const cs=users.filter(u=>u.role==="customer");
  const stat=u=>{const bs=bookings.filter(b=>b.uid===u.id);return {
    upcoming:bs.filter(b=>active(b)&&b.status!=="completed"&&!ended(b)).length,
    owed:bs.filter(b=>b.refund==="owed").reduce((a,b)=>a+b.dep,0),
    overdue:bs.filter(b=>active(b)&&overdue(b)).reduce((a,b)=>a+balanceOf(b),0),
    depDue:bs.filter(b=>b.status==="pending"&&!ended(b)).length}};
  const rows=cs.map(u=>({u,s:stat(u)})).filter(({u})=>!q||[u.name,u.team,u.phone,u.email].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>(b.s.owed+b.s.overdue)-(a.s.owed+a.s.overdue)||(a.u.team||a.u.name).localeCompare(b.u.team||b.u.name));
  const all=cs.map(stat), members=cs.filter(u=>memberActive(u,td));
  $("cust-kpis").innerHTML=`<div class="kpi"><b>${cs.length}</b><span>Registered customers</span></div><div class="kpi"><b>${members.length}</b><span>Active members</span></div>${CREDIT_MODE==="credit"?"":`<div class="kpi"><b>${rm(all.reduce((a,s)=>a+s.owed,0))}</b><span>Refunds to send</span></div>`}<div class="kpi"><b>${rm(all.reduce((a,s)=>a+s.overdue,0))}</b><span>Balances overdue</span></div><div class="kpi"><b>${rm(cs.reduce((a,u)=>a+(u.credit||0),0))}</b><span>Credit held for customers</span></div>`;
  const memCell=u=>{if(!memberActive(u,td)) return u.membership&&tierById(u.membership.tier)?`<span class="note">${esc(tierById(u.membership.tier).name)} ended ${fmtDk(u.membership.until)}</span>`:`<span class="note">None</span>`;
    const t=tierById(u.membership.tier), soon=u.membership.until<=dayOff(14);return `${esc(t.name)}<br><span class="note${soon?" pay part":""}">until ${fmtDk(u.membership.until)}${t.quota?` · ${Math.max(0,t.quota-memberUsed(u.id,td))}/${t.quota} left`:""}</span>`};
  const bankCell=u=>u.acct?`${esc(u.bank)}<br><span class="note">${adm?esc(u.acct):"•••• "+esc(u.acct.slice(-4))}</span>`:`<span class="pay part">None yet</span>`;
  $("cust-table").innerHTML=`<thead><tr><th>Customer</th><th>Contact</th><th>Membership</th><th class="num">Credit</th>${CREDIT_MODE==="credit"?"":"<th>Refund account</th>"}<th class="num">Upcoming</th><th>To follow up</th>${adm?"<th>Actions</th>":""}</tr></thead><tbody>${rows.length?rows.map(({u,s})=>`<tr><td><b>${esc(u.team||u.name)}</b><br><span class="note">${esc(u.team?u.name:"")}${u.pass?"":`${u.team?" · ":""}Registered at front desk`}</span></td><td>${esc(u.phone)}<br><span class="note">${esc(u.email)}</span></td><td>${memCell(u)}</td><td class="num">${u.credit?rm(u.credit):`<span class="note">—</span>`}</td>${CREDIT_MODE==="credit"?"":`<td>${bankCell(u)}</td>`}<td class="num">${s.upcoming}</td><td>${[s.owed?`<span class="pay part"><b>Refund ${rm(s.owed)}</b></span>`:"",s.overdue?`<span class="pay none"><b>${rm(s.overdue)} balance overdue</b></span>`:"",s.depDue?`<span class="pay muted">${s.depDue} deposit${s.depDue>1?"s":""} due</span>`:""].filter(Boolean).join("<br>")||`<span class="note">Nothing</span>`}</td>${adm?`<td><div class="actions">${s.owed?`<button class="btn sm" type="button" data-a="refunded" data-id="${u.id}">Mark ${rm(s.owed)} refunded</button>`:""}${TIERS.length?`<select class="sm-in" id="mt-${u.id}" aria-label="Membership plan">${TIERS.map(t=>`<option value="${t.id}">${esc(t.name)} · ${rm(t.price)}</option>`).join("")}</select><button class="btn sm ghost" type="button" data-a="member" data-id="${u.id}">${memberActive(u,td)?"Renew":"Activate"}</button>`:""}</div></td>`:""}</tr>`).join(""):`<tr><td colspan="${(adm?8:7)-(CREDIT_MODE==="credit"?1:0)}" class="empty-row">No customers match "${esc(q)}".</td></tr>`}</tbody>`;
  $("cust-table").querySelectorAll('button[data-a]').forEach(btn=>btn.onclick=()=>{
    const u=userById(btn.dataset.id);
    if(btn.dataset.a==="refunded"){let t=0;bookings.forEach(b=>{if(b.uid===u.id&&b.refund==="owed"){b.refund="paid";t+=b.dep}});
      log(`Marked ${rm(t)} refund to ${custName(u.id)} as sent (${u.bank||"no bank"} ${u.acct||""})`);
      send("cancel",u.id,"Your refund has been sent",`Hi ${u.name},\n\nWe've sent your ${rm(t)} deposit refund to ${u.bank||"your bank account"}${u.acct?" ending "+u.acct.slice(-4):""}. It should reach you within 1 to 3 working days.\n\n${VENUE}`);
      save();renderCustomers();toast(`${rm(t)} refund to ${u.name} marked as sent and emailed.`)}
    if(btn.dataset.a==="member"){const t=tierById($("mt-"+u.id).value);
      if(memberActive(u,key(today))&&u.membership.tier!==t.id){toast(`${u.name} has ${tierById(u.membership.tier).name} until ${fmtDk(u.membership.until)}. It must end before switching plans.`);return}
      activateMembership(u,t,"paid at the counter");log(`Activated ${t.name} membership for ${custName(u.id)} until ${fmtDk(u.membership.until)} (${rm(t.price)} paid at counter)`);save();renderCustomers();toast(`${t.name} membership active for ${u.name} until ${fmtDk(u.membership.until)}.`)}
  });
  const f=$("nc-form");
  if(!f.dataset.ready){f.dataset.ready="1";
    f.innerHTML=`
      <div class="fld"><label for="n-name">Full name</label><input id="n-name" autocomplete="off"></div>
      <div class="fld"><label for="n-team">Team (optional)</label><input id="n-team" autocomplete="off"></div>
      <div class="fld"><label for="n-phone">Phone</label><input id="n-phone" inputmode="tel" autocomplete="off"></div>
      <div class="fld"><label for="n-email">Email</label><input id="n-email" type="email" autocomplete="off"></div>
      <button class="btn" type="submit">Register customer</button>
      <p class="err" id="n-err" hidden></p>`;
    f.onsubmit=e=>{e.preventDefault();
      const v=id=>$(id).value.trim(), bad=m=>{$("n-err").textContent=m;$("n-err").hidden=false};
      const name=v("n-name"),ph=v("n-phone"),em=v("n-email").toLowerCase();
      if(!name) return bad("Enter the customer's full name.");
      if(!PHONE.test(ph)) return bad("Enter a phone number with 9 to 12 digits.");
      if(!EMAIL.test(em)) return bad("Enter an email address like name@example.com.");
      if(users.some(u=>u.email.toLowerCase()===em)) return bad("Someone with this email is already registered.");
      users.push({id:nextUid(),name,team:v("n-team"),phone:ph,email:em,role:"customer",pass:null,bank:"",acct:"",credit:0});
      log(`Registered customer ${name} (${em})`);
      saveUsers();save();f.reset();$("n-err").hidden=true;const af=$("add-form");if(af) af.dataset.ready="";renderCustomers();toast(`${name} registered. You can now add bookings for them at the front desk.`);
    };
  }
}
$("c-search").oninput=renderCustomers;

// ---------- emails (admin)
function renderEmails(){
  const due=[], now=new Date();
  if(EMAILS.remind) bookings.filter(b=>active(b)&&b.status!=="completed"&&!ended(b)).forEach(b=>{const sendAt=new Date(at(b.day,b.start)-864e5);if(sendAt>now&&sendAt-now<2*864e5) due.push({when:sendAt,kind:"Reminder",to:custName(b.uid),about:`${bWhen(b)} · balance ${rm(balanceOf(b))}`})});
  if(EMAILS.balance) bookings.filter(b=>active(b)&&overdue(b)).forEach(b=>{const d=new Date(at(b.day,0));d.setDate(d.getDate()+1);d.setHours(10,0,0,0);if(d<now){d.setTime(now.getTime());d.setDate(d.getDate()+1);d.setHours(10,0,0,0)}due.push({when:d,kind:"Balance reminder",to:custName(b.uid),about:`${rm(balanceOf(b))} unpaid for ${bWhen(b)}`})});
  if(EMAILS.member) users.filter(u=>u.role==="customer"&&memberActive(u,key(today))&&u.membership.until<=dayOff(7)).forEach(u=>{const t=tierById(u.membership.tier);due.push({when:new Date(today.getTime()+9*36e5),kind:"Membership ending",to:custName(u.id),about:`${t.name} ends ${fmtDk(u.membership.until)}`})});
  due.sort((a,b)=>a.when-b.when);
  $("mail-due").innerHTML=due.length?`<div class="tbl-wrap flat" style="margin:0"><table class="compact"><thead><tr><th>Sends</th><th>Email</th><th>To</th><th>About</th></tr></thead><tbody>${due.slice(0,40).map(x=>`<tr><td>${fmtStamp(x.when.toISOString())}</td><td>${x.kind}</td><td>${esc(x.to)}</td><td>${esc(x.about)}</td></tr>`).join("")}</tbody></table></div>${due.length>40?`<p class="note">And ${due.length-40} more.</p>`:""}`:`<div class="empty">Nothing scheduled in the next two days.</div>`;
  const kindL=Object.fromEntries(EMAIL_TYPES.map(([k,l])=>[k,l]));
  $("mail-sent").innerHTML=outbox.length?outbox.slice(0,60).map(m=>`<details class="mail"><summary><span class="s">${esc(m.subject)}</span><span class="m">${esc(kindL[m.kind]||m.kind)} · to ${esc(m.to)} · ${fmtStamp(m.at)}</span></summary><pre>${esc(m.body)}</pre></details>`).join(""):`<div class="empty">No emails sent yet. Make a booking and its confirmation email appears here.</div>`;
}

// ---------- reports (admin, owner)
function renderOwner(){
  const next=DAYS.slice(T,T+7), live=bookings.filter(active), td=key(today);
  const byF=FIELDS.map(f=>{let off=0,bk=0,val=0;next.forEach(d=>{const dk=key(d);off+=slotsFor(f.id,d).filter(s=>!isBlocked(f.id,dk,s.start)).length;
    const bs=live.filter(b=>b.field===f.id&&b.day===dk);bk+=bs.length;val+=bs.reduce((a,b)=>a+b.amount,0)});return {f,off,bk,val}});
  const off=byF.reduce((a,x)=>a+x.off,0), bk=byF.reduce((a,x)=>a+x.bk,0), val=byF.reduce((a,x)=>a+x.val,0);
  const nk=new Set(next.map(key)), wk=live.filter(b=>nk.has(b.day));
  const discGiven=wk.reduce((a,b)=>a+(b.disc?b.disc.amt:0),0);
  const forf=bookings.filter(b=>b.forfeited), kept=forf.reduce((a,b)=>a+b.dep,0);
  const od=live.filter(overdue);
  const mk=td.slice(0,7), sales=memberSales.filter(s=>s.at.slice(0,7)===mk);
  const members=users.filter(u=>u.role==="customer"&&memberActive(u,td)).length;
  const credit=users.reduce((a,u)=>a+(u.credit||0),0);
  $("own-kpis").innerHTML=`<div class="kpi"><b>${off?Math.round(bk/off*100):0}%</b><span>Utilisation, next 7 days</span></div><div class="kpi"><b>${rm(val)}</b><span>Booking value, next 7 days</span></div><div class="kpi"><b>${rm(discGiven)}</b><span>Member discounts, next 7 days</span></div><div class="kpi"><b>${members}</b><span>Active members · ${rm(sales.reduce((a,s)=>a+s.price,0))} sold in ${MONL[today.getMonth()]}</span></div><div class="kpi"><b>${rm(kept)}</b><span>Deposits kept from ${forf.length} no-show${forf.length===1?"":"s"} and late changes</span></div><div class="kpi"><b>${rm(od.reduce((a,b)=>a+balanceOf(b),0))}</b><span>Balances overdue (${od.length})</span></div><div class="kpi"><b>${rm(credit)}</b><span>Credit held for customers (owed as future bookings)</span></div>`;
  const maxV=Math.max(...byF.map(x=>x.val),1);
  $("util").innerHTML=byF.map(x=>{const p=x.off?Math.round(x.bk/x.off*100):0;return `<div class="bar-row"><span>${esc(x.f.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div><span class="v">${p}%</span></div>`}).join("");
  $("rev").innerHTML=byF.map(x=>`<div class="bar-row"><span>${esc(x.f.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${x.val/maxV*100}%;background:var(--peak)"></div></div><span class="v">${(x.val/1000).toFixed(1)}k</span></div>`).join("");
  const starts=[...new Set(Object.values(TYPES).flatMap(t=>Object.values(t.grid).flatMap(g=>Object.keys(g).filter(s=>g[s]>0).map(Number))))].sort((a,b)=>a-b);
  let html=`<span></span>`+next.map(d=>`<span class="d">${DAYN[d.getDay()]} ${d.getDate()}</span>`).join("");
  starts.forEach(s=>{html+=`<span class="h">${tm(s)}</span>`;
    next.forEach(d=>{const dk=key(d);const offering=FIELDS.filter(f=>slotsFor(f.id,d).some(x=>x.start===s));
      if(!offering.length){html+=`<span class="c none" title="No slot at ${tm(s)}"></span>`;return}
      const c=offering.filter(f=>live.some(b=>b.field===f.id&&b.day===dk&&b.start===s)).length;
      html+=`<span class="c" style="opacity:${c===0?0.08:0.25+0.75*c/offering.length}" title="${c} of ${offering.length} booked"></span>`})});
}

// ---------- activity log (admin, owner)
function renderActivity(){
  const sel=$("log-who"), cur=sel.value;
  const ids=[...new Set(logs.map(l=>l.uid).filter(Boolean))];
  const ppl=ids.map(id=>userById(id)).filter(Boolean).sort((a,b)=>(a.role==="customer")-(b.role==="customer")||a.name.localeCompare(b.name));
  sel.innerHTML=`<option value="">Everyone</option><option value="team" ${cur==="team"?"selected":""}>Staff and admin only</option>`+ppl.map(u=>`<option value="${u.id}" ${u.id===cur?"selected":""}>${esc(u.name)}${u.role!=="customer"?" ("+ROLEL[u.role]+")":""}</option>`).join("");
  sel.onchange=renderActivity;
  const rows=logs.filter(l=>{if(!sel.value) return true;if(sel.value==="team"){const u=userById(l.uid);return u&&u.role!=="customer"}return l.uid===sel.value}).slice(0,300);
  $("log-table").innerHTML=`<thead><tr><th>When</th><th>Who</th><th>What</th></tr></thead><tbody>${rows.length?rows.map(l=>{const u=userById(l.uid);return `<tr><td style="white-space:nowrap">${fmtStamp(l.at)}</td><td>${u?esc(u.name)+`<br><span class="role ${u.role}">${ROLEL[u.role]}</span>`:`<span class="note">System</span>`}</td><td>${esc(l.text)}</td></tr>`}).join(""):`<tr><td colspan="3" class="empty-row">No activity yet.</td></tr>`}</tbody>`;
}

// ---------- setup (admin)
let editId=null;
const opts=(pairs,cur)=>pairs.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(cur)?"selected":""}>${esc(l)}</option>`).join("");
const TIMES=[];for(let m=360;m<=1560;m+=30) TIMES.push([m,tmx(m)]);
const fail=(id,msg)=>{const e=$(id);e.textContent=msg;e.hidden=false};
const changed=(msg,what)=>{saveCfg();if(what) log(what);save();selStart=null;resetDraft();const af=$("add-form");if(af) af.dataset.ready="";renderSetup();toast(msg)};
const futureAt=(type,start,dow)=>bookings.filter(b=>active(b)&&b.status!=="completed"&&b.start===start&&(fieldById(b.field)||{}).type===type&&(dow==null||DAYS[idxOf(b.day)].getDay()===dow)&&!ended(b));
const typeChecks=(prefix,i,sel)=>Object.keys(TYPES).map(t=>`<label><input type="checkbox" data-${prefix}="${i}" data-type="${esc(t)}" ${sel.includes(t)?"checked":""}> ${esc(t)}</label>`).join("");
const dowChecks=(i,sel)=>DOW_ORDER.map(w=>`<label><input type="checkbox" data-opd="${i}" data-dow="${w}" ${sel.includes(w)?"checked":""}> ${DAYN[w]}</label>`).join("");
function renderSetup(){
  const types=Object.keys(TYPES), ef=editId?fieldById(editId):null;
  const upBlocks=blocks.map((b,i)=>({...b,i})).filter(b=>idxOf(b.day)>=T).sort((a,b)=>a.day.localeCompare(b.day));
  const bf=$("b-field")?$("b-field").value:FIELDS[0]&&FIELDS[0].id, bd=$("b-day")?$("b-day").value:key(DAYS[T]);
  $("setup-body").innerHTML=`
  <div class="panel">
    <h2>1 · Fields</h2>
    <p class="note">Each field is booked on its own. Switch off "Taking bookings" to hide a field without losing its booking history.</p>
    <div class="tbl-wrap flat"><table class="compact"><thead><tr><th>Field</th><th>Type</th><th>Size</th><th>Taking bookings</th><th></th></tr></thead><tbody>
    ${FIELDS.map(f=>{const on=f.active!==false;return `<tr><td><b>${esc(f.name)}</b><br><span class="note">${f.id}</span></td><td>${esc(f.type)}</td><td>${esc(f.size||"")}</td><td><label class="chk"><input type="checkbox" data-a="toggle" data-id="${f.id}" ${on?"checked":""}> ${on?"Open":"Closed"}</label></td><td><div class="actions"><button class="btn sm ghost" type="button" data-a="edit" data-id="${f.id}">Edit</button><button class="btn sm ghost" type="button" data-a="remove" data-id="${f.id}">Remove</button></div></td></tr>`}).join("")||`<tr><td colspan="5" class="empty-row">No fields yet. Add your first one below.</td></tr>`}
    </tbody></table></div>
    <form class="row-form" id="f-form" novalidate>
      <h3>${ef?"Edit "+esc(ef.name):"Add a field"}</h3>
      <div class="fld"><label for="f-name">Name</label><input id="f-name" value="${ef?esc(ef.name):""}" placeholder="e.g. Padang 9 – 3" autocomplete="off"></div>
      <div class="fld"><label for="f-type">Type (sets slots and prices)</label><select id="f-type">${opts(types.map(t=>[t,t]),ef?ef.type:types[0])}</select></div>
      <div class="fld"><label for="f-size">Size</label><input id="f-size" value="${ef?esc(ef.size||""):""}" placeholder="e.g. 64m × 49m" autocomplete="off"></div>
      <div class="actions"><button class="btn" type="submit">${ef?"Save changes":"Add field"}</button>${ef?`<button class="btn ghost" type="button" id="f-cancel">Cancel</button>`:""}</div>
      <p class="err" id="f-err" hidden></p>
    </form>
  </div>

  ${types.map((t,ti)=>{const T_=TYPES[t];const st=T_.starts.slice().sort((a,b)=>a-b);const used=FIELDS.filter(f=>f.type===t).length;return `
  <div class="panel">
    <h2>2 · Slots and prices: ${esc(t)}</h2>
    <p class="note">${used} field${used===1?"":"s"} use this. One price per booking, in RM. Leave a box empty where there's no slot that day. A slot runs until the next one starts; the last slot runs as long as the one before it.</p>
    <form id="g-form-${ti}" novalidate>
      <div class="tbl-wrap flat"><table class="narrow" style="min-width:${120+st.length*84}px"><thead><tr><th>Day</th>${st.map(s=>`<th class="num">${tm(s)}<button class="x" type="button" data-a="rmcol" data-type="${esc(t)}" data-start="${s}" aria-label="Remove ${tm(s)} slot">×</button></th>`).join("")}</tr></thead><tbody>
      ${DOW_ORDER.map(w=>`<tr><td><b>${DAYL[w]}</b></td>${st.map(s=>{const v=T_.grid[w][s];return `<td class="num"><input class="grid-in" type="number" min="1" step="1" inputmode="numeric" data-w="${w}" data-s="${s}" value="${v>0?v:""}" aria-label="${DAYL[w]} ${tm(s)} price"></td>`}).join("")}</tr>`).join("")}
      </tbody></table></div>
      <div class="toolbar" style="align-items:end">
        <div class="actions" style="align-items:end"><div class="fld"><label for="g-ref-${ti}">Referee included from</label><select id="g-ref-${ti}" style="width:auto">${opts([["","No referee"]].concat(st.map(s=>[s,tm(s)])),T_.refFrom==null?"":T_.refFrom)}</select></div><button class="btn" type="submit">Save ${esc(t)} prices</button></div>
        <div class="actions" style="align-items:end"><div class="fld"><label for="g-new-${ti}">Add a slot starting at</label><input id="g-new-${ti}" type="time" step="900"></div><button class="btn ghost" type="button" data-a="addcol" data-ti="${ti}" data-type="${esc(t)}">Add slot time</button>${used?"":`<button class="btn ghost" type="button" data-a="rmtype" data-type="${esc(t)}">Remove type</button>`}</div>
      </div>
      <p class="err" id="g-err-${ti}" hidden></p>
    </form>
  </div>`}).join("")}

  <div class="two">
    <div class="panel">
      <h2>3 · Booking rules</h2>
      <p class="note">Customers pay the deposit when they book and the balance at the field after the game. Admin can book any date, whatever the window.</p>
      <form class="row-form top" id="d-form" novalidate>
        <div class="fld"><label for="d-amt">Deposit per booking, RM</label><input id="d-amt" type="number" min="1" inputmode="numeric" value="${DEP}"></div>
        <div class="fld"><label for="d-hrs">Notice to cancel or move, hours</label><input id="d-hrs" type="number" min="0" max="168" inputmode="numeric" value="${NOTICE}"></div>
        <div class="fld"><label for="d-win">Customers can book ahead, days</label><input id="d-win" type="number" min="1" max="90" inputmode="numeric" value="${WINDOW}"></div>
        <div class="fld" style="grid-column:1/-1"><label for="d-credit">Deposits returned for cancelling in time</label><select id="d-credit">${opts([["credit","Kept as credit for the next booking"]],CREDIT_MODE)}</select></div>
        <button class="btn" type="submit">Save rules</button>
        <p class="err" id="d-err" hidden></p>
      </form>
      <p class="note">With less notice than this, or a no-show, the deposit is forfeited.</p>
    </div>
    <div class="panel">
      <h2>4 · Booking questions</h2>
      <p class="note">Asked when customers book, and shown at the front desk. A fee is added to the balance when the answer is Yes. The referee question is skipped for slots that already include a referee.</p>
      <form id="q-form" novalidate>
        <div class="tbl-wrap flat"><table class="narrow"><thead><tr><th>Ask</th><th>Question</th><th>Answer</th><th class="num">Fee if Yes, RM</th></tr></thead><tbody>
        ${QUESTIONS.map((q,i)=>`<tr><td><input type="checkbox" id="qa-on-${i}" ${q.on?"checked":""} aria-label="Ask this question" style="width:auto"></td><td>${q.id==="q3"?`<input class="sm-in" id="ql-${i}" value="${esc(q.label)}" aria-label="Your own question">`:`<b>${esc(q.label)}</b>`}</td><td>${q.id==="q3"?`<select class="sm-in" id="qt-${i}" aria-label="Answer type">${opts([["yesno","Yes or no"],["text","Short answer"]],q.type)}</select>`:"Yes or no"}</td><td class="num"><input class="grid-in" id="qf-${i}" type="number" min="0" step="1" inputmode="numeric" value="${q.fee||0}" ${q.type==="text"?"disabled":""} aria-label="Fee"></td></tr>`).join("")}
        </tbody></table></div>
        <button class="btn" type="submit">Save questions</button>
        <p class="err" id="q-err" hidden style="margin-top:8px"></p>
      </form>
    </div>
  </div>

  <div class="panel">
    <h2>5 · Membership plans</h2>
    <p class="note">Members get the discount automatically on bookings that start inside the time window. Set a monthly limit to cap discounted bookings per calendar month; 0 means no limit.</p>
    <form id="t-form2" novalidate>
      <div class="tbl-wrap flat"><table style="min-width:980px"><thead><tr><th>Plan</th><th class="num">Price RM</th><th class="num">Months</th><th class="num">Discount %</th><th>From</th><th>To</th><th class="num">Monthly limit</th><th>Fields</th><th class="num">Members</th><th></th></tr></thead><tbody>
      ${TIERS.map((t,i)=>{const cnt=users.filter(u=>u.role==="customer"&&memberActive(u,key(today))&&u.membership.tier===t.id).length;return `<tr><td><input class="sm-in" id="tn-${i}" value="${esc(t.name)}" aria-label="Plan name"></td><td class="num"><input class="grid-in" id="tp-${i}" type="number" min="1" value="${t.price}" aria-label="Price"></td><td class="num"><input class="grid-in" id="tm-${i}" type="number" min="1" max="24" value="${t.months}" aria-label="Months"></td><td class="num"><input class="grid-in" id="td-${i}" type="number" min="1" max="100" value="${t.pct}" aria-label="Discount percent"></td><td><select class="sm-in" id="tf-${i}" aria-label="From">${opts(TIMES,t.from)}</select></td><td><select class="sm-in" id="tt-${i}" aria-label="To">${opts(TIMES,t.to)}</select></td><td class="num"><input class="grid-in" id="tq-${i}" type="number" min="0" value="${t.quota}" aria-label="Monthly limit"></td><td><div class="dows">${typeChecks("tty",i,t.types)}</div></td><td class="num">${cnt}</td><td><button class="btn sm ghost" type="button" data-a="rmtier" data-i="${i}">Remove</button></td></tr>`}).join("")||`<tr><td colspan="10" class="empty-row">No plans yet.</td></tr>`}
      </tbody></table></div>
      <div class="actions"><button class="btn" type="submit">Save plans</button><button class="btn ghost" type="button" data-a="addtier">Add a plan</button></div>
      <p class="err" id="t-err2" hidden style="margin-top:8px"></p>
    </form>
  </div>

  <div>
    <div class="panel">
      <h2>Add a field type</h2>
      <p class="note">For a new kind of field, such as futsal. Then add its slot times and prices.</p>
      <form class="row-form top" id="t-form" novalidate>
        <div class="fld"><label for="t-name">Type name</label><input id="t-name" placeholder="e.g. Futsal" autocomplete="off"></div>
        <button class="btn ghost" type="submit">Add type</button>
        <p class="err" id="t-err" hidden></p>
      </form>
    </div>
  </div>

`;

  const fillSlots_unused=()=>{const fid=$("b-field").value,i=idxOf($("b-day").value);$("b-slot").innerHTML=`<option value="all">All day</option>`+(fid&&i>=0?slotsFor(fid,DAYS[i]).map(s=>`<option value="${s.start}">${tm(s.start)} – ${tm(s.end)}</option>`).join(""):"")};
  if($("qt-2")) $("qt-2").onchange=()=>{$("qf-2").disabled=$("qt-2").value==="text"};

  // read editable tables back from the page
  const readTiers=()=>TIERS.map((t,i)=>({id:t.id,name:$("tn-"+i).value.trim(),price:+$("tp-"+i).value,months:+$("tm-"+i).value,pct:+$("td-"+i).value,from:+$("tf-"+i).value,to:+$("tt-"+i).value,quota:+$("tq-"+i).value,types:[...document.querySelectorAll(`[data-tty="${i}"]:checked`)].map(x=>x.dataset.type)}));
  const readOff=()=>OFFPEAK.map((r,i)=>({id:r.id,name:$("on-"+i).value.trim(),days:[...document.querySelectorAll(`[data-opd="${i}"]:checked`)].map(x=>+x.dataset.dow),from:+$("of-"+i).value,to:+$("ot-"+i).value,pct:+$("od-"+i).value,types:[...document.querySelectorAll(`[data-oty="${i}"]:checked`)].map(x=>x.dataset.type)}));
  const readPromos=()=>PROMOS.map((p,i)=>({code:$("pc-"+i).value.trim().toUpperCase(),kind:$("pk-"+i).value,value:+$("pv-"+i).value,until:$("pu-"+i).value,max:+$("pm-"+i).value,used:p.used,on:$("pa-"+i).checked}));

  const body=$("setup-body");
  body.querySelectorAll('input[data-a="toggle"]').forEach(el=>el.onchange=()=>{const f=fieldById(el.dataset.id);f.active=el.checked;changed(el.checked?`${f.name} is taking bookings again.`:`${f.name} is hidden from customers.`,`${el.checked?"Opened":"Closed"} ${f.name} for bookings`)});
  body.querySelectorAll('button[data-a]').forEach(el=>el.onclick=()=>{
    const a=el.dataset.a, t=el.dataset.type;
    if(a==="edit"){editId=el.dataset.id;renderSetup();$("f-form").scrollIntoView({block:"center"});$("f-name").focus();return}
    if(a==="remove"){const f=fieldById(el.dataset.id);
      if(bookings.some(b=>b.field===f.id)){toast(`${f.name} has bookings on record. Switch off "Taking bookings" instead.`);return}
      FIELDS=FIELDS.filter(x=>x!==f);blocks=blocks.filter(b=>b.field!==f.id);if(editId===f.id)editId=null;changed(`${f.name} removed.`,`Removed field ${f.name}`);return}
    if(a==="rmtype"){delete TYPES[t];changed(`${t} removed.`,`Removed field type ${t}`);return}
    if(a==="rmblock"){const b=blocks[+el.dataset.i];blocks.splice(+el.dataset.i,1);changed("Closure removed. Those slots are bookable again.",`Removed closure on ${fname(b.field)}, ${fmtDk(b.day)}`);return}
    if(a==="rmcol"){const s=+el.dataset.start;const clash=futureAt(t,s);
      if(clash.length){toast(`${clash.length} upcoming booking${clash.length>1?"s use":" uses"} the ${tm(s)} slot. Move or cancel ${clash.length>1?"them":"it"} first.`);return}
      const T_=TYPES[t];T_.starts=T_.starts.filter(x=>x!==s);for(let w=0;w<7;w++) delete T_.grid[w][s];changed(`${tm(s)} slot removed from ${t}.`,`Removed ${tm(s)} slot from ${t}`);return}
    if(a==="addcol"){const v=$("g-new-"+el.dataset.ti).value;
      if(!v) return fail("g-err-"+el.dataset.ti,"Pick a start time first.");
      const [h,m]=v.split(":").map(Number);const s=h*60+m;const T_=TYPES[t];
      if(T_.starts.includes(s)) return fail("g-err-"+el.dataset.ti,`${tm(s)} is already a slot.`);
      T_.starts.push(s);changed(`${tm(s)} added to ${t}. Enter its prices, then save.`,`Added ${tm(s)} slot to ${t}`);return}
    if(a==="addtier"){TIERS=readTiers();const nx=Math.max(0,...TIERS.map(x=>parseInt(x.id.slice(1),10)||0))+1;TIERS.push({id:"M"+nx,name:"New plan",price:100,months:3,pct:10,from:480,to:1080,quota:0,types:Object.keys(TYPES)});changed("Plan added. Set its details, then save.","Added a membership plan");return}
    if(a==="rmtier"){const i=+el.dataset.i, tr=TIERS[i];const cnt=users.filter(u=>u.role==="customer"&&memberActive(u,key(today))&&u.membership.tier===tr.id).length;
      if(cnt){toast(`${cnt} customer${cnt>1?"s have":" has"} an active ${tr.name} membership. Remove the plan after ${cnt>1?"they end":"it ends"}.`);return}
      TIERS=readTiers();TIERS.splice(i,1);changed(`${tr.name} removed.`,`Removed membership plan ${tr.name}`);return}
    if(a==="addop"){OFFPEAK=readOff();const nx=Math.max(0,...OFFPEAK.map(x=>parseInt(x.id.slice(1),10)||0))+1;OFFPEAK.push({id:"O"+nx,name:"New discount",days:[1,2,3,4,5],from:480,to:1080,pct:10,types:Object.keys(TYPES)});changed("Discount added. Set its details, then save.","Added an off-peak discount");return}
    if(a==="rmop"){const r=OFFPEAK[+el.dataset.i];OFFPEAK=readOff();OFFPEAK.splice(+el.dataset.i,1);changed(`${r.name} removed.`,`Removed off-peak discount ${r.name}`);return}
    if(a==="addpromo"){PROMOS=readPromos();let c="NEW"+(PROMOS.length+1);while(PROMOS.some(p=>p.code===c)) c+="X";PROMOS.push({code:c,kind:"pct",value:10,until:dayOff(30),max:50,used:0,on:false});changed("Code added, switched off. Set its details, tick Active, then save.","Added a promo code");return}
    if(a==="rmpromo"){const p=PROMOS[+el.dataset.i];PROMOS=readPromos();PROMOS.splice(+el.dataset.i,1);changed(`${p.code} removed.`,`Removed promo code ${p.code}`);return}
  });
  if($("f-cancel")) $("f-cancel").onclick=()=>{editId=null;renderSetup()};

  $("f-form").onsubmit=e=>{e.preventDefault();
    const name=$("f-name").value.trim();
    if(!name) return fail("f-err","Give the field a name customers will recognise.");
    if(!types.length) return fail("f-err","Add a field type first.");
    if(FIELDS.some(f=>f.name.toLowerCase()===name.toLowerCase()&&f.id!==editId)) return fail("f-err",`There's already a field called ${name}.`);
    const data={name,type:$("f-type").value,size:$("f-size").value.trim()};
    if(ef){Object.assign(ef,data);editId=null;changed(`${name} updated.`,`Edited field ${name}`)}
    else{const nx=Math.max(0,...FIELDS.map(f=>parseInt(f.id.slice(1),10)||0))+1;FIELDS.push({id:"F"+pad(nx),...data,active:true});changed(`${name} added. It's now bookable.`,`Added field ${name}`)}
  };
  types.forEach((t,ti)=>{$("g-form-"+ti).onsubmit=e=>{e.preventDefault();
    const ins=[...$("g-form-"+ti).querySelectorAll("input.grid-in")];
    if(ins.some(i=>i.value!==""&&!(+i.value>0))) return fail("g-err-"+ti,"Prices must be more than RM0, or left empty for no slot.");
    const removed=ins.filter(i=>i.value===""&&TYPES[t].grid[+i.dataset.w][+i.dataset.s]>0);
    const clash=removed.flatMap(i=>futureAt(t,+i.dataset.s,+i.dataset.w));
    if(clash.length) return fail("g-err-"+ti,`${clash.length} upcoming booking${clash.length>1?"s are":" is"} in a slot you emptied. Move or cancel ${clash.length>1?"them":"it"} first.`);
    let ch=0;ins.forEach(i=>{const w=+i.dataset.w,s=+i.dataset.s,old=TYPES[t].grid[w][s]||0,nv=i.value===""?0:Math.round(+i.value);if(old!==nv) ch++;if(!nv) delete TYPES[t].grid[w][s]; else TYPES[t].grid[w][s]=nv});
    const rv=$("g-ref-"+ti).value; TYPES[t].refFrom=rv===""?null:+rv;
    changed(`${t} prices saved. New bookings use these prices; existing bookings keep theirs.`,`Saved ${t} prices (${ch} price${ch===1?"":"s"} changed)`);
  }});
  $("d-form").onsubmit=e=>{e.preventDefault();
    const a=+$("d-amt").value,h=+$("d-hrs").value,w=+$("d-win").value;
    if(!(a>0)) return fail("d-err","Enter a deposit of at least RM1.");
    if(!(h>=0&&h<=168)) return fail("d-err","Notice must be between 0 and 168 hours.");
    if(!(w>=1&&w<=90)) return fail("d-err","The booking window must be between 1 and 90 days.");
    DEP=Math.round(a);NOTICE=Math.round(h);WINDOW=Math.round(w);CREDIT_MODE=$("d-credit").value;
    changed(`Deposit ${rm(DEP)}, ${NOTICE} hours' notice, customers book up to ${WINDOW} days ahead.`,`Saved booking rules: deposit ${rm(DEP)}, ${NOTICE}h notice, ${WINDOW}-day window, ${CREDIT_MODE==="credit"?"credit only":"credit or bank refund"}`);
  };
  $("q-form").onsubmit=e=>{e.preventDefault();
    const next=QUESTIONS.map((q,i)=>Object.assign({},q,{on:$("qa-on-"+i).checked,fee:Math.round(+$("qf-"+i).value||0)},q.id==="q3"?{label:$("ql-"+i).value.trim(),type:$("qt-"+i).value}:{}));
    if(next.some(q=>q.fee<0)) return fail("q-err","Fees can't be negative.");
    QUESTIONS=next;changed("Booking questions saved.",`Saved booking questions (${next.filter(q=>q.on).map(q=>q.label).join("; ")||"none asked"})`);
  };
  $("t-form2").onsubmit=e=>{e.preventDefault();
    const next=readTiers();
    for(const t of next){
      if(!t.name) return fail("t-err2","Every plan needs a name.");
      if(!(t.price>0)) return fail("t-err2",`${t.name}: price must be more than RM0.`);
      if(!(t.months>=1&&t.months<=24)) return fail("t-err2",`${t.name}: months must be 1 to 24.`);
      if(!(t.pct>=1&&t.pct<=100)) return fail("t-err2",`${t.name}: discount must be 1% to 100%.`);
      if(!(t.to>t.from)) return fail("t-err2",`${t.name}: the window must end after it starts.`);
      if(!(t.quota>=0)) return fail("t-err2",`${t.name}: monthly limit can't be negative.`);
      if(!t.types.length) return fail("t-err2",`${t.name}: tick at least one field type.`);
    }
    if(new Set(next.map(t=>t.name.toLowerCase())).size!==next.length) return fail("t-err2","Two plans have the same name.");
    TIERS=next.map(t=>Object.assign(t,{price:Math.round(t.price),months:Math.round(t.months),pct:Math.round(t.pct),quota:Math.round(t.quota)}));
    changed("Membership plans saved. New bookings use these discounts.",`Saved membership plans: ${TIERS.map(t=>`${t.name} ${t.pct}%${t.quota?" ("+t.quota+"/month)":""}`).join(", ")}`);
  };
  $("t-form").onsubmit=e=>{e.preventDefault();
    const name=$("t-name").value.trim();
    if(!name) return fail("t-err","Name the type, e.g. Futsal.");
    if(types.some(t=>t.toLowerCase()===name.toLowerCase())) return fail("t-err",`${name} already exists.`);
    TYPES[name]={starts:[],grid:{0:{},1:{},2:{},3:{},4:{},5:{},6:{}},refFrom:null};changed(`${name} added. Add its slot times and prices below.`,`Added field type ${name}`);
  };
}
// ---------- PadangBooking subscription: 30-day trial, reminders, QR / bank transfer payment
const DAY=864e5;
const fmtD=d=>fmtDk(key(d));
const daysLeft=d=>Math.max(0,Math.ceil((d-new Date())/DAY));
const plusMonths=(d,m)=>{const x=new Date(d);x.setMonth(x.getMonth()+m);return x};
const refCode="PB-"+(VENUE.replace(/[^A-Za-z0-9]/g,"").slice(0,8).toUpperCase()||"VENUE");
function subState(){
  const now=new Date(), sub=ACC.sub, te=new Date(ACC.trialEnds);
  if(sub&&new Date(sub.until)>now) return te>now?{kind:"trial-paid",ends:te,sub}:{kind:"paid",ends:new Date(sub.until),sub};
  if(te>now) return {kind:"trial",ends:te};
  return {kind:"expired",ends:sub?new Date(sub.until):te,wasPaid:!!sub};
}
// A sample QR pattern; a venue that uploads its own DuitNow QR sees that instead
function sampleQr(seed){
  const N=25; let h=2166136261; for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const r=()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296};
  const fin=(x,y)=>[[0,0],[N-7,0],[0,N-7]].some(([a,b])=>x>=a-1&&x<=a+7&&y>=b-1&&y<=b+7);
  let p="";
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(fin(x,y)) continue; if(x>=9&&x<=15&&y>=10&&y<=14) continue; if(r()<0.48) p+=`M${x} ${y}h1v1h-1z`}
  const f=([a,b])=>`M${a} ${b}h7v7h-7zM${a+1} ${b+1}v5h5v-5zM${a+2} ${b+2}h3v3h-3z`;
  return `<svg viewBox="-1 -1 ${N+2} ${N+2}" shape-rendering="crispEdges" role="img" aria-label="Sample DuitNow QR code"><path fill="#172119" fill-rule="evenodd" d="${p}${[[0,0],[N-7,0],[0,N-7]].map(f).join("")}"/><rect x="9" y="10.5" width="7" height="4" rx=".6" fill="#ec1c6c"/><text x="12.5" y="13.4" font-size="2.2" font-family="sans-serif" font-weight="700" fill="#fff" text-anchor="middle">DuitNow</text></svg>`;
}
// Ask for payment by DuitNow QR or bank transfer. Resolves {method, ref} or null if closed.
function payDialog(o){
  return new Promise(res=>{
    const dlg=$("pay-dlg"), body=$("pay-body"), to=o.to; let method="DuitNow QR", out=null;
    const draw=()=>{
      body.innerHTML=`<div><span class="label">${o.desk?"Record a payment":"Pay "+esc(o.payee)}</span><h2 style="margin-top:4px">${esc(o.title)}</h2></div>
      <div class="dlg-amt">${rm(o.amount)}</div>
      <div class="radio-row" role="radiogroup" aria-label="How to pay">${PAY_METHODS.map(m=>`<label><input type="radio" name="pd-m" value="${m}" ${m===method?"checked":""}> ${m}</label>`).join("")}</div>
      ${method==="DuitNow QR"
        ?`<div class="qr-box">${to.qr?`<img src="${to.qr}" alt="DuitNow QR for ${esc(to.name)}">`:sampleQr(to.name+to.acct)}<span class="note">${o.desk?"Show this to the customer to scan.":"Scan with any Malaysian banking or e-wallet app."} Pay exactly <b>${rm(o.amount)}</b> to <b>${esc(to.name)}</b>.</span>${to.qr?"":`<span class="chip warn">Sample QR for this demo</span>`}</div>`
        :`<dl class="xfer"><dt>Bank</dt><dd>${esc(to.bank)}</dd><span></span><dt>Account name</dt><dd>${esc(to.name)}</dd><span></span><dt>Account no.</dt><dd>${esc(to.acct)}</dd><button class="btn sm ghost" type="button" id="pd-copy">Copy</button><dt>Reference</dt><dd>${esc(o.ref)}</dd><span></span></dl>
          <p class="note" style="margin:0">Transfer by DuitNow Transfer or IBG${o.desk?"":" from your banking app"}. ${to.sample?"<b>Sample account details for this demo.</b>":""}</p>`}
      <div class="fld"><label for="pd-ref">Transaction reference${o.desk?" (optional)":""}</label><input id="pd-ref" autocomplete="off" placeholder="From the bank or e-wallet receipt"></div>
      <p class="err" id="pd-err" hidden></p>
      <div class="dlg-btns"><button class="btn ghost" type="button" id="pd-cancel">Cancel</button><button class="btn" type="button" id="pd-ok">${o.desk?`Confirm ${rm(o.amount)} received`:`I've paid ${rm(o.amount)}`}</button></div>
      ${o.desk?`<p class="note" style="margin:0">Check the money has reached your account before you confirm.</p>`:`<p class="note" style="margin:0">${esc(o.payee)} matches your reference against their bank statement.</p>`}`;
      body.querySelectorAll('[name="pd-m"]').forEach(r=>r.onchange=()=>{const v=$("pd-ref").value;method=r.value;draw();$("pd-ref").value=v});
      if($("pd-copy")) $("pd-copy").onclick=()=>{try{navigator.clipboard.writeText(to.acct.replace(/\s/g,""));toast("Account number copied.")}catch(e){}};
      $("pd-cancel").onclick=()=>dlg.close();
      $("pd-ok").onclick=()=>{const ref=$("pd-ref").value.trim();
        if(!o.desk&&ref.length<4){const er=$("pd-err");er.textContent="Enter the transaction reference from your receipt, so the payment can be matched.";er.hidden=false;$("pd-ref").focus();return}
        out={method,ref};dlg.close()};
    };
    dlg.onclose=()=>res(out);
    draw(); dlg.showModal();
  });
}
function subscribe(planId){
  const p=PLANS[planId], st=subState();
  payDialog({title:`PadangBooking ${p.name} plan`,amount:p.price,to:PB_PAY,payee:"PadangBooking",ref:refCode}).then(r=>{if(!r) return;
    const now=new Date(), cur=ACC.sub&&new Date(ACC.sub.until)>now?new Date(ACC.sub.until):null, te=new Date(ACC.trialEnds);
    const from=cur||(te>now?te:now), until=plusMonths(from,p.months);
    ACC.sub={plan:planId,from:from.toISOString(),until:until.toISOString(),status:"verifying",method:r.method,ref:r.ref};
    ACC.payments.unshift({at:now.toISOString(),plan:planId,amount:p.price,method:r.method,ref:r.ref,status:"verifying",from:from.toISOString(),until:until.toISOString()});
    saveAcc();
    toast(`Thanks. ${p.name} plan paid until ${fmtD(until)}. We'll confirm your payment within 1 working day.`);
    show(view==="billing"?"billing":view);
  });
}
function renderSubBar(){
  const bar=$("sub-bar"), st=subState(), dl=daysLeft(st.ends), adm=role()==="admin", venueSide=["admin","staff","owner"].includes(role());
  let cls="", html="";
  if(st.kind==="trial"){
    cls=dl<=7?"warn":"";
    html=dl<=7?`<span><b>Your free trial ends in ${dl} day${dl===1?"":"s"}</b> (${fmtD(st.ends)}). Subscribe now so your booking page doesn't pause.</span>`
      :`<span>Free trial: <b>${dl} days left</b>, until ${fmtD(st.ends)}.</span>`;
    if(adm) html+=`<button class="btn sm" type="button" data-go-bill>${dl<=7?"Subscribe now":"Choose a plan"}</button>`;
  } else if(st.kind==="trial-paid"){
    html=`<span>Free trial: <b>${dl} days left</b>. Your ${PLANS[st.sub.plan].name} plan starts on ${fmtD(new Date(st.sub.from))}.${st.sub.status==="verifying"?" We're confirming your payment.":""}</span>`;
  } else if(st.kind==="paid"){
    if(dl<=7){cls="warn";html=`<span><b>Your ${PLANS[st.sub.plan].name} plan ends in ${dl} day${dl===1?"":"s"}</b> (${fmtD(st.ends)}). Renew to keep taking bookings.</span>`+(adm?`<button class="btn sm" type="button" data-go-bill>Renew now</button>`:"")}
    else if(st.sub.status==="verifying") html=`<span>Payment received for your ${PLANS[st.sub.plan].name} plan. We're confirming it, usually within 1 working day.</span>`;
  }
  bar.className="sub-bar"+(cls?" "+cls:"");
  bar.innerHTML=html; bar.hidden=!html||!venueSide;
  bar.querySelectorAll("[data-go-bill]").forEach(b=>b.onclick=()=>show("billing"));
  // Reminder pop-up 7, 3 and 1 day before the trial or plan ends, once each
  if(adm&&(st.kind==="trial"||st.kind==="paid")&&dl<=7){
    const step=dl<=1?1:dl<=3?3:7, k=`${st.kind}-${step}-${key(st.ends)}`;
    if(!ACC.alerts[k]){ACC.alerts[k]=stamp();saveAcc();openAlert(st,dl)}
  }
  // Expired: the app is paused until the venue subscribes
  const lock=$("lock"), locked=st.kind==="expired"&&view!=="billing"&&view!=="auth";
  lock.hidden=!locked;
  if(locked){
    $("lock-card").innerHTML=adm
      ?`<span class="label">${st.wasPaid?"Plan ended":"Free trial ended"} on ${fmtD(st.ends)}</span><h2>Subscribe to switch ${esc(VENUE)} back on</h2><p class="note" style="margin:0">Your booking page is paused, so customers can't book online. Your fields, customers and bookings are all kept. Pay by DuitNow QR or bank transfer and everything comes back straight away.</p><div class="actions"><button class="btn" type="button" id="lk-plans">See plans</button><button class="btn ghost" type="button" id="lk-out">Log out</button></div>`
      :`<span class="label">${esc(VENUE)}</span><h2>Online booking is paused</h2><p class="note" style="margin:0">Please contact the venue directly to book a field.</p><div class="actions"><button class="btn ghost" type="button" id="lk-login">Venue owner? Log in</button></div>`;
    if($("lk-plans")) $("lk-plans").onclick=()=>show("billing");
    if($("lk-out")) $("lk-out").onclick=()=>{me=null;lsSet(SES,null);show("book")};
    if($("lk-login")) $("lk-login").onclick=()=>{if(me){me=null;lsSet(SES,null)}afterAuth="billing";show("auth")};
  }
}
function openAlert(st,dl){
  const d=$("alert-dlg"), trial=st.kind==="trial";
  $("alert-body").innerHTML=`<span class="label">${trial?"Free trial reminder":"Renewal reminder"}</span>
    <h2>${trial?"Your free trial":`Your ${PLANS[st.sub.plan].name} plan`} ends in ${dl} day${dl===1?"":"s"}</h2>
    <p style="margin:0">On ${fmtD(st.ends)} your booking page pauses and customers can't book online. Subscribe ${trial?"now":"again"} to keep everything running. ${trial?"Your paid period starts when the trial ends, so you don't lose any free days.":"Your new period starts when the current one ends."}</p>
    <p class="note" style="margin:0">Monthly ${rm(PLANS.monthly.price)} or yearly ${rm(PLANS.yearly.price)}. Pay by DuitNow QR or bank transfer.</p>
    <div class="dlg-btns"><button class="btn ghost" type="button" id="al-later">Remind me later</button><button class="btn" type="button" id="al-go">${trial?"Subscribe now":"Renew now"}</button></div>`;
  $("al-later").onclick=()=>d.close();
  $("al-go").onclick=()=>{d.close();show("billing")};
  d.showModal();
}
function renderBilling(){
  const st=subState(), dl=daysLeft(st.ends), sub=ACC.sub, h=$("plan-head");
  h.className="plan-head"+(st.kind==="expired"?" bad":(st.kind==="trial"||st.kind==="paid")&&dl<=7?" warn":"");
  h.innerHTML=(st.kind==="trial"?`<span class="label">Free trial</span><b>${dl} day${dl===1?"":"s"} left</b><span>Your trial ends on ${fmtD(st.ends)}. Subscribe before then to keep taking bookings without a break. Your paid period starts when the trial ends, so you don't lose any free days.</span>`
    :st.kind==="trial-paid"?`<span class="label">Free trial · ${PLANS[sub.plan].name} plan paid</span><b>${dl} day${dl===1?"":"s"} of free trial left</b><span>Your ${PLANS[sub.plan].name} plan runs from ${fmtD(new Date(sub.from))} to ${fmtD(new Date(sub.until))}.</span>`
    :st.kind==="paid"?`<span class="label">${PLANS[sub.plan].name} plan</span><b>Active until ${fmtD(st.ends)}</b><span>${dl} days left. ${dl<=7?"Renew now to avoid a break.":"We'll remind you 7, 3 and 1 day before it ends."}</span>`
    :`<span class="label">${st.wasPaid?"Plan ended":"Free trial ended"} on ${fmtD(st.ends)}</span><b>Your booking page is paused</b><span>Subscribe to switch it back on. Your fields, customers and bookings are all kept.</span>`)
    +(sub&&sub.status==="verifying"&&new Date(sub.until)>new Date()?`<span class="note">Payment ref <b>${esc(sub.ref)}</b> is being confirmed, usually within 1 working day. Your access carries on meanwhile.</span>`:"");
  const active=sub&&new Date(sub.until)>new Date();
  $("plan-cards").innerHTML=Object.entries(PLANS).map(([id,p])=>`<div class="panel tier"><h2>${p.name}</h2><div><span class="big">${rm(p.price)}</span> <span class="note">/${p.months===1?"month":"year"}</span></div>
    <ul><li>${esc(p.blurb)}</li><li>Up to 3 fields, unlimited bookings</li><li>Pay by DuitNow QR or bank transfer</li></ul>
    <button class="btn${id==="yearly"?"":" ghost"}" type="button" data-plan="${id}">${active?`Add ${p.months===1?"a month":"a year"} for ${rm(p.price)}`:`Subscribe for ${rm(p.price)}`}</button></div>`).join("");
  $("plan-cards").querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>subscribe(b.dataset.plan));

  const vp=ACC.venuePay;
  $("vp-form").innerHTML=`<div class="fld"><label for="vp-bank">Bank</label><select id="vp-bank">${BANKS.map(b=>`<option ${b===vp.bank?"selected":""}>${b}</option>`).join("")}</select></div>
    <div class="fld"><label for="vp-name">Account name</label><input id="vp-name" value="${esc(vp.name)}"></div>
    <div class="fld"><label for="vp-acct">Account number</label><input id="vp-acct" inputmode="numeric" value="${esc(vp.acct)}"></div>
    <div class="fld"><label for="vp-qr">Your DuitNow QR (image)</label><input id="vp-qr" type="file" accept="image/*"></div>
    <div class="fld" style="grid-column:1/-1;grid-template-columns:auto 1fr;align-items:center;gap:12px">${vp.qr?`<img class="qr-prev" src="${vp.qr}" alt="Your DuitNow QR">`:`<div class="qr-prev">${sampleQr(vp.name+vp.acct)}</div>`}<span class="note">${vp.qr?"This QR is shown to customers when they pay.":"No QR uploaded yet, so customers see a sample QR. Upload the DuitNow QR from your bank's merchant app."}${vp.sample?" <b>The account details above are samples. Replace them with your own.</b>":""}</span></div>
    <p class="err" id="vp-err" hidden></p>
    <button class="btn" type="submit">Save payment details</button>`;
  let qrData=vp.qr;
  $("vp-qr").onchange=e=>{const f=e.target.files[0];if(!f) return;
    if(f.size>600*1024){const er=$("vp-err");er.textContent="That image is over 600 KB. Use a smaller screenshot of your QR.";er.hidden=false;e.target.value="";return}
    const rd=new FileReader();rd.onload=()=>{qrData=rd.result;$("vp-form").querySelector(".qr-prev").outerHTML=`<img class="qr-prev" src="${qrData}" alt="Your DuitNow QR">`};rd.readAsDataURL(f)};
  $("vp-form").onsubmit=e=>{e.preventDefault();const er=$("vp-err"),name=$("vp-name").value.trim(),acct=$("vp-acct").value.trim();
    if(!name){er.textContent="Enter the account name.";er.hidden=false;return}
    if(!ACCT.test(acct)){er.textContent="Enter an account number of 6 to 20 digits.";er.hidden=false;return}
    ACC.venuePay={bank:$("vp-bank").value,name,acct,qr:qrData,sample:false};saveAcc();log("Updated the bank account and DuitNow QR customers pay into");save();renderBilling();toast("Payment details saved. Customers see them when they pay.")};

  $("pay-hist").innerHTML=`<thead><tr><th>Paid on</th><th>Plan</th><th>Period</th><th class="num">Amount</th><th>Method</th><th>Reference</th><th>Status</th></tr></thead><tbody>${ACC.payments.length?ACC.payments.map(p=>`<tr><td>${fmtStamp(p.at)}</td><td>${PLANS[p.plan].name}</td><td>${fmtD(new Date(p.from))} – ${fmtD(new Date(p.until))}</td><td class="num">${rm(p.amount)}</td><td>${esc(p.method)}</td><td>${esc(p.ref)}</td><td>${p.status==="verifying"?`<span class="pill pending">Confirming</span>`:`<span class="pill confirmed">Confirmed</span>`}</td></tr>`).join(""):`<tr><td colspan="7" class="empty-row">No payments yet. You're on the free trial.</td></tr>`}</tbody>`;

  const tools=[["t6","Trial: 6 days left"],["t2","Trial: 1 day left"],["t0","End the trial now"],["t30","Restart the 30-day trial"]];
  $("demo-tools").innerHTML=tools.map(([id,l])=>`<button class="btn sm ghost" type="button" data-t="${id}">${l}</button>`).join("")+(ACC.payments.some(p=>p.status==="verifying")?`<button class="btn sm ghost" type="button" data-t="ok">Confirm my payment (as PadangBooking)</button>`:"");
  $("demo-tools").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t, now=Date.now();
    if(t==="ok"){ACC.payments.forEach(p=>p.status="confirmed");if(ACC.sub) ACC.sub.status="confirmed";saveAcc();toast("Payment confirmed.");return show("billing")}
    const d={t6:6,t2:1,t0:0,t30:30}[t];
    ACC.trialEnds=new Date(d?now+d*DAY-60e3:now-60e3).toISOString();ACC.sub=null;ACC.payments=[];ACC.alerts={};saveAcc();
    toast(d?`Trial now ends ${fmtD(new Date(ACC.trialEnds))}.`:"Trial ended.");show(d===0?"desk":"billing")});
}

$("reset-cfg").onclick=()=>{try{localStorage.removeItem(CFG)}catch(e){}applyCfg(clone(DEF));editId=null;selStart=null;resetDraft();log("Reset setup to the sample defaults");save();const af=$("add-form");if(af) af.dataset.ready="";renderSetup();toast("Back to the sample setup.")};

$("brand-name").textContent=VENUE; document.title=VENUE+" · PadangBooking";
show(HOME[role()]);
if(/[?&]welcome=1/.test(location.search)){history.replaceState(null,"",location.pathname);toast(`Welcome, ${ACC.name}. Your free trial runs until ${fmtD(new Date(ACC.trialEnds))}.`)}
})();
