(()=>{
const CONFIG={endpoint:"",whatsapp:""}; // endpoint: URL that accepts a JSON POST; whatsapp: number like 254700000000
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const CLASSES=[
 {id:"reformer",n:"Reformer Pilates",m:"50 min · All levels",img:"class_reformer.webp"},
 {id:"mat",n:"Mat Pilates",m:"45 min · All levels",img:"class_mat.webp",tag:"Your mat is waiting"},
 {id:"yoga",n:"Aerial Yoga",m:"60 min · All levels",img:"class_yoga.webp"},
 {id:"ball",n:"Ball Flow",m:"45 min · Gentle",img:"ball.webp"}
];
const TIMES=["07:00","08:30","10:00","12:15","17:30","19:00"];
const vw=$("#vw"),vt=$("#vt"),body=document.body,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
let cur=1,busy=false,playing=true,sel={cls:null,day:null,time:null};
const NAMES=["Welcome","Tour","Classes","Book"];
// pips
NAMES.forEach((n,i)=>{const b=document.createElement("button");b.setAttribute("aria-label",n);b.onclick=()=>go(i+1);$("#pips").appendChild(b)});
const pips=$$("#pips button");pips[0].classList.add("on");
// class cards
const ar=$("#arches");
CLASSES.forEach(c=>{const a=document.createElement("article");a.className="arch";a.innerHTML=`<div class="pic"><img src="${c.img}" alt="${c.n}" draggable="false">${c.tag?`<span class="tag">${c.tag}</span>`:""}</div><h3>${c.n}</h3><p>${c.m}</p><span class="go">Book <b>→</b></span>`;a.onclick=()=>{sel.cls=c.id;renderClass();go(4)};ar.appendChild(a)});
function rise(){$$(".arch").forEach((a,i)=>{a.getAnimations().forEach(x=>x.cancel());a.animate([{opacity:0,transform:"translateY(120px) rotateX(14deg)"},{opacity:1,transform:"none"}],{duration:1100,delay:350+i*140,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"})})}
// transitions
function go(n,opts={}){
  if(busy||n===cur)return;busy=true;
  const from=$("#sc"+cur),to=$("#sc"+n),fwd=n>cur,prev=cur;
  to.classList.add("on");to.style.zIndex=2;from.style.zIndex=1;
  let kf;
  if(reduce)kf=[{opacity:0},{opacity:1}];
  else if(n===2&&prev===1)kf=[{clipPath:"inset(20% 40% 0% 40% round 999px 999px 0 0)"},{clipPath:"inset(0% 0% 0% 0% round 0px 0px 0 0)"}];
  else if(fwd&&n===4)kf=[{clipPath:"circle(0% at 50% 100%)"},{clipPath:"circle(150% at 50% 100%)"}];
  else if(fwd)kf=[{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0 0 0 0)"}];
  else kf=[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}];
  body.className="s-"+n;
  pips.forEach((p,i)=>p.classList.toggle("on",i===n-1));
  if(n===1){resetWelcome();vw.currentTime=0;if(playing)vw.play().catch(fail)}
  if(n===2){vt.currentTime=0;if(playing)vt.play().catch(fail)}
  if(n===3)rise();
  if(n===4)renderClass();
  const a=to.animate(kf,{duration:reduce?300:1250,easing:"cubic-bezier(.7,0,.2,1)"});
  a.onfinish=()=>{from.classList.remove("on");from.style.zIndex="";to.style.zIndex="";busy=false;cur=n;vw.pause&&n!==1&&vw.pause();n!==2&&vt.pause()};
  cur=n;
}
function fail(){if(playing)$("#tap").hidden=false}
$("#tap").onclick=()=>{$("#tap").hidden=true;(cur===1?vw:vt).play().catch(()=>{})};
$("#pause").onclick=()=>{playing=!playing;$("#pause").textContent=playing?"❚❚":"▶";const v=cur===1?vw:vt;playing?v.play().catch(fail):v.pause()};
$("#snd").onclick=()=>{const m=!vw.muted;vw.muted=vt.muted=m;$("#snd").textContent=m?"Sound off":"Sound on"};
$("#bookTop").onclick=()=>go(4);$("#mark").onclick=e=>{e.preventDefault();go(1)};
document.addEventListener("keydown",e=>{if(/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==="ArrowRight")go(Math.min(4,cur+1));if(e.key==="ArrowLeft")go(Math.max(1,cur-1))});

// welcome text + tour captions on the video clock
function resetWelcome(){$$(".welcome .l").forEach(l=>l.classList.remove("in"))}
const CAPS=[{s:.15,e:3.1,no:"01",t:"Reformer Pilates",p:"Spring, stretch, strengthen."},{s:3.45,e:5.3,no:"02",t:"Mat Pilates",p:"Core, control, calm."},{s:6.3,e:8.9,no:"03",t:"Aerial Yoga",p:"Float, lengthen, let go."}];
let capI=-2;
function tick(){
  if(cur===1&&!busy){
    const t=vw.currentTime;
    $(".l.a").classList.toggle("in",t>.25);$(".l.b").classList.toggle("in",t>1.35);$(".l.c").classList.toggle("in",t>2.5);
    if(playing&&(t>=4.55||vw.ended))go(2);
  }else if(cur===2&&!busy){
    const t=vt.currentTime;let k=-1;CAPS.forEach((c,i)=>{if(t>=c.s&&t<c.e)k=i});
    if(k!==capI){capI=k;const cap=$("#cap");cap.classList.remove("in");
      if(k>=0){setTimeout(()=>{if(capI!==k)return;$("#capNo").textContent=CAPS[k].no;$("#capTitle").textContent=CAPS[k].t;$("#capSub").textContent=CAPS[k].p;cap.classList.add("in")},k===0?0:380)}}
    $("#matNote").classList.toggle("in",t>3.7&&t<5.3);
    $$("#tprog b").forEach((b,i)=>{const c=CAPS[i];b.style.setProperty("--p",Math.max(0,Math.min(1,(t-c.s)/(c.e-c.s))))});
    if(playing&&(t>=8.85||vt.ended))go(3);
  }
  requestAnimationFrame(tick);
}
vw.play().catch(fail);vt.load();requestAnimationFrame(tick);

// booking
function renderClass(){
  const el=$("#optClass");el.innerHTML="";
  CLASSES.forEach(c=>{const b=document.createElement("button");b.className="opt"+(sel.cls===c.id?" on":"");b.innerHTML=`<span><b>${c.n}</b><small>${c.m}</small></span>`;b.onclick=()=>{sel.cls=c.id;renderClass();upd()};el.appendChild(b)});
  show(1);upd();
}
const days=$("#days"),times=$("#times");
const dn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
for(let i=0;i<10;i++){const d=new Date();d.setDate(d.getDate()+i);const b=document.createElement("button");b.className="day";b.innerHTML=`<small>${i===0?"Today":dn[d.getDay()]}</small><b>${d.getDate()}</b>`;b.onclick=()=>{sel.day=d;$$(".day").forEach(x=>x.classList.toggle("on",x===b));upd()};b._d=d;days.appendChild(b)}
TIMES.forEach(t=>{const b=document.createElement("button");b.className="time";b.textContent=t;b.onclick=()=>{sel.time=t;$$(".time").forEach(x=>x.classList.toggle("on",x===b));upd()};times.appendChild(b)});
function upd(){
  const g=n=>$(`.next[data-go="${n}"]`);
  g(2).disabled=!sel.cls;g(3).disabled=!(sel.day&&sel.time);
  const c=CLASSES.find(x=>x.id===sel.cls);
  $("#sum").textContent=c&&sel.day&&sel.time?`${c.n} · ${fmt(sel.day)} · ${sel.time}`:"";
}
const fmt=d=>d.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
function show(p){$$(".pane").forEach(x=>x.classList.toggle("on",+x.dataset.p===p));$$("#steps b").forEach((b,i)=>{b.classList.toggle("on",i+1===p);b.classList.toggle("done",i+1<p)})}
$$("[data-go]").forEach(b=>b.onclick=()=>{if(!b.disabled)show(+b.dataset.go)});
$("#form").onsubmit=async e=>{
  e.preventDefault();const f=e.target,name=f.name.value.trim(),email=f.email.value.trim(),err=$("#err");
  if(!name||!/^\S+@\S+\.\S+$/.test(email)){err.hidden=false;err.textContent="Please add your name and a valid email.";return}
  err.hidden=true;
  const c=CLASSES.find(x=>x.id===sel.cls),when=`${fmt(sel.day)} · ${sel.time}`;
  const data={name,email,phone:f.phone.value.trim(),firstClass:f.first.checked,class:c.n,date:sel.day.toISOString().slice(0,10),time:sel.time};
  let sent=false;
  if(CONFIG.endpoint){try{const r=await fetch(CONFIG.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});sent=r.ok}catch(_){}}
  $("#tHead").textContent=`Your mat is here, waiting, ${name.split(" ")[0]}.`;
  $("#tDl").innerHTML=`<dt>Class</dt><dd>${c.n}</dd><dt>When</dt><dd>${when}</dd><dt>Name</dt><dd>${esc(name)}</dd>`;
  const wa=$("#wa");
  if(CONFIG.whatsapp){wa.hidden=false;wa.href=`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(`Hi Form & Flow, I'd like to book ${c.n} on ${when}. Name: ${name}`)}`}else wa.hidden=true;
  $("#tNote").textContent=sent?"We’ve received your request and will confirm by email.":(CONFIG.whatsapp?"Tap to send your booking to the studio.":"Demo booking — connect an inbox in main.js to receive real requests.");
  show(4);$$("#steps b").forEach(b=>b.classList.add("done"));
};
const esc=s=>s.replace(/[&<>]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m]));
$("#again").onclick=()=>{sel={cls:null,day:null,time:null};$$(".day,.time").forEach(x=>x.classList.remove("on"));$("#form").reset();renderClass()};
renderClass();
})();
