/* Hirasa app: router, views, progress, quizzes. Everything is stored locally. */
(function(){
"use strict";
const D = window.HIRASA_DATA;
const L = window.LESSONS || {};
/* If js/sentinel.js didn't load, keep the app usable and say so, instead of breaking silently. */
const SENTINEL_OK = !!window.Sentinel;
const Sentinel = window.Sentinel || {
  CATALOG:[], recommendFor:()=>"", getModel:()=>"unavailable", setModel:()=>{}, listModels:async()=>null,
  pull:async()=>{throw new Error("js/sentinel.js is missing");}, chat:async()=>{throw new Error("js/sentinel.js is missing");}
};
if(SENTINEL_OK){ const _set=Sentinel.setModel; Sentinel.setModel=m=>{_set(m); scheduleSync();}; }
const LESSON_FILE = {net:"lessons/net.js", linux:"lessons/linux.js", web:"lessons/web.js", blue:"lessons/blue.js"};
const $ = (s, r=document) => r.querySelector(s);
const app = $("#app");

/* ---------------- helpers ---------------- */
const esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function lsGet(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){} if(k.startsWith("hirasa_")) scheduleSync();}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2200);}
function dateKey(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
const todayKey = () => dateKey(new Date());
function go(hash){ if(location.hash===hash) render(); else location.hash=hash; }
window.hirasaGo = go;

/* ---------------- state ---------------- */
const DEF_SET = {theme:"dark",size:"base",font:"off",contrast:"off",motion:"off"};
let DONE, PROFILE, ACT, SCORES, DAILY, SET;
function reloadState(){
  DONE    = new Set(lsGet("hirasa_done",[]));
  PROFILE = lsGet("hirasa_profile",null);
  ACT     = lsGet("hirasa_activity",{});
  SCORES  = lsGet("hirasa_scores",{});
  DAILY   = lsGet("hirasa_daily",{});
  SET     = Object.assign({},DEF_SET,lsGet("hirasa_set",{}));
}
reloadState();
const saveDone = () => lsSet("hirasa_done",[...DONE]);
function recordActivity(){const k=todayKey();ACT[k]=(ACT[k]||0)+1;lsSet("hirasa_activity",ACT);}

/* ---------------- curriculum ---------------- */
const LEVELS = ["Foundations","Core","Applied"];
const LEVEL_PLAIN = {Foundations:"Zero",Core:"Hero",Applied:"Advanced"};
const TRACKS = D.tracks;
TRACKS.forEach(t=>{ t.flat=[]; LEVELS.forEach(lv=>(t.levels[lv]||[]).forEach(l=>{l.level=lv;l.track=t;t.flat.push(l);})); });
const ALL = TRACKS.flatMap(t=>t.flat);
const findTrack = id => TRACKS.find(t=>t.id===id);
const findLesson = id => ALL.find(l=>l.id===id);
function trackStats(t){const done=t.flat.filter(l=>DONE.has(l.id)).length;return{done,total:t.flat.length,pct:Math.round(done/t.flat.length*100)};}
function nextLessonIn(t){return t.flat.find(l=>!DONE.has(l.id));}
function nextLessonGlobal(l){const i=ALL.indexOf(l);return ALL[i+1]||null;}
function prevLessonGlobal(l){const i=ALL.indexOf(l);return i>0?ALL[i-1]:null;}

/* ---------------- XP, levels, streaks ---------------- */
/* Chess ranks: every learner starts as a Pawn and is promoted as they learn.
   There is no King rank: the King is the system you protect. */
const RANKS=[[1,"Pawn","\u265F"],[2,"Knight","\u265E"],[4,"Bishop","\u265D"],[6,"Rook","\u265C"],[9,"Queen","\u265B"]];
const TXT="\uFE0E"; // render chess symbols as text, not emoji
function xpTotal(){
  const lessons=DONE.size*100;
  const quiz=Object.values(SCORES).reduce((a,b)=>a+(b||0),0)*10;
  const daily=Object.values(DAILY).filter(d=>d&&d.correct).length*50;
  return lessons+quiz+daily;
}
function levelInfo(){
  const xp=xpTotal(), per=500, level=Math.floor(xp/per)+1, into=xp%per;
  let rank=RANKS[0][1], icon=RANKS[0][2], next=null;
  for(const [lv,name,ic] of RANKS){ if(level>=lv){ rank=name; icon=ic; } else { next={lv,name,icon:ic}; break; } }
  return {xp,level,into,per,rank,icon,next,label:icon+TXT+" "+rank};
}
function streak(){
  const active=new Set(Object.keys(ACT).filter(k=>ACT[k]>0));
  let cur=0; const d=new Date(); d.setHours(0,0,0,0);
  if(!active.has(dateKey(d))) d.setDate(d.getDate()-1);
  while(active.has(dateKey(d))){cur++;d.setDate(d.getDate()-1);}
  let longest=0,run=0,prev=null;
  for(const k of [...active].sort()){const cd=new Date(k+"T00:00:00");run=(prev&&Math.round((cd-prev)/864e5)===1)?run+1:1;longest=Math.max(longest,run);prev=cd;}
  return {current:cur,longest,days:active.size};
}

/* ---------------- markdown ---------------- */
function inline(t){
  const codes=[];
  let h=String(t).replace(/`([^`]+)`/g,(m,c)=>{codes.push(c);return "\u0000"+(codes.length-1)+"\u0000";});
  h=esc(h);
  h=h.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
  h=h.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>");
  return h.replace(/\u0000(\d+)\u0000/g,(m,i)=>"<code>"+esc(codes[+i])+"</code>");
}
function md(src){
  const lines=String(src||"").split("\n"); let out="", i=0;
  while(i<lines.length){
    const ln=lines[i];
    if(ln.startsWith("```")){const buf=[];i++;while(i<lines.length&&!lines[i].startsWith("```")){buf.push(lines[i]);i++;}i++;
      out+='<pre><button class="copy" type="button">Copy</button><code>'+esc(buf.join("\n"))+"</code></pre>";continue;}
    if(/^#{2,3} /.test(ln)){out+="<h3>"+inline(ln.replace(/^#{2,3} /,""))+"</h3>";i++;continue;}
    if(ln.trim().startsWith("|")){const rows=[];while(i<lines.length&&lines[i].trim().startsWith("|")){rows.push(lines[i].trim());i++;}
      const cells=r=>r.replace(/^\||\|$/g,"").split("|").map(c=>c.trim());
      const body=rows.filter((r,k)=>!(k===1&&/^\|?[\s:-]+(\|[\s:-]+)*\|?$/.test(r)));
      out+='<div class="tbl"><table><thead><tr>'+cells(body[0]).map(c=>"<th>"+inline(c)+"</th>").join("")+"</tr></thead><tbody>"+
        body.slice(1).map(r=>"<tr>"+cells(r).map(c=>"<td>"+inline(c)+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";continue;}
    if(/^\s*- /.test(ln)){const items=[];while(i<lines.length&&/^\s*- /.test(lines[i])){items.push(lines[i].replace(/^\s*- /,""));i++;}
      out+="<ul>"+items.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ul>";continue;}
    if(/^\d+\. /.test(ln)){const items=[];while(i<lines.length&&/^\d+\. /.test(lines[i])){items.push(lines[i].replace(/^\d+\. /,""));i++;}
      out+="<ol>"+items.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ol>";continue;}
    if(ln.startsWith("> ")){out+='<p style="border-left:2px solid var(--accent);padding-left:12px;">'+inline(ln.slice(2))+"</p>";i++;continue;}
    if(ln.trim()===""){i++;continue;}
    out+="<p>"+inline(ln)+"</p>"; i++;
  }
  return out;
}
document.addEventListener("click",e=>{const b=e.target.closest(".copy");if(!b)return;
  const code=b.parentElement.querySelector("code").innerText;navigator.clipboard?.writeText(code).then(()=>{b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1200);});});

/* ---------------- icons ---------------- */
const ICON={
 net:'<circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="19" r="2.4"/><path d="M12 7.4V13M12 13l-6 4M12 13l6 4"/>',
 linux:'<rect x="3.5" y="4" width="17" height="13" rx="2"/><path d="M7.5 9l2.5 2.5L7.5 14M12.5 14h4M8 20.5h8"/>',
 web:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.7 2.7 2.7 14.3 0 17M12 3.5c-2.7 2.7-2.7 14.3 0 17"/>',
 blue:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'};
const icon = (k,size=28) => `<svg class="pc-ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${ICON[k]||ICON.blue}</svg>`;
const ARROW='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ---------------- settings ---------------- */
const root=document.documentElement;
function applySettings(){
  let th=SET.theme; if(th==="system") th=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
  root.setAttribute("data-theme",th); root.setAttribute("data-size",SET.size);
  SET.font==="on"?root.setAttribute("data-font","readable"):root.removeAttribute("data-font");
  SET.contrast==="on"?root.setAttribute("data-contrast","high"):root.removeAttribute("data-contrast");
  SET.motion==="on"?root.setAttribute("data-motion","off"):root.removeAttribute("data-motion");
}
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{if(SET.theme==="system")applySettings();});
function openSettings(){
  const dr=$("#settings");
  const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button data-set="${key}" data-v="${v}" class="${SET[key]===v?"on":""}">${l}</button>`).join("")}</div>`;
  const tog=(key,title,desc)=>`<button class="toggle ${SET[key]==="on"?"on":""}" data-tog="${key}"><div><div class="tt">${title}</div><div class="td">${desc}</div></div><span class="switch"><i></i></span></button>`;
  dr.innerHTML=`<div class="drawer-hd"><b>Settings</b><button class="icon-btn" data-close aria-label="Close">✕</button></div>
  <div class="drawer-body">
    <div class="set"><span class="eyebrow">Your name</span>
      <div style="display:flex;gap:8px;"><input class="input" id="set-name" value="${esc(PROFILE?.name||"")}" placeholder="What should we call you?"/><button class="btn sm" id="set-name-save">Save</button></div></div>
    <div class="set"><span class="eyebrow">AI model (Sentinel)</span>
      <div class="muted" style="font-size:14px;margin-bottom:8px;">Active: <b style="color:var(--text)">${esc(Sentinel.getModel())}</b></div>
      <div id="set-models" class="faint" style="font-size:13px;">checking…</div>
      <button class="btn ghost sm" style="margin-top:10px;width:100%;" data-go="#/models">Manage / download models</button></div>
    <div class="set"><span class="eyebrow">Theme</span>${seg("theme",[["dark","Dark"],["light","Light"],["system","System"]])}</div>
    <div class="set"><span class="eyebrow">Text size</span>${seg("size",[["base","Normal"],["lg","Large"],["xl","X-Large"]])}</div>
    <div class="set"><span class="eyebrow">Accessibility</span>
      ${tog("font","Readable font","Atkinson Hyperlegible, designed for low vision and dyslexia")}
      ${tog("contrast","High contrast","Stronger borders and text")}
      ${tog("motion","Reduce motion","Turn off animations and transitions")}</div>
    <div class="set"><span class="eyebrow">About Hirasa</span>
      <p class="muted" style="font-size:13.5px;margin:0 0 8px;">Hirasa (حِراسة, "guardianship") is a free, local-first blue-team learning platform. Sentinel runs on your machine through Ollama: private, offline, no accounts.</p>
      <a data-go="#/about" style="font-size:13.5px;">Read more →</a></div>
    <div class="set"><span class="eyebrow">Profile &amp; progress</span>
      <p class="faint" style="font-size:13px;margin:0 0 10px;">${SYNC.mode==="file"
        ?`Saved to a file on this computer: <code>${esc(SYNC.file||"~/.hirasa/progress.json")}</code>. It works at any address and in any browser. To move to another computer, export here and import there.`
        :`Saved in this browser only, for <code>${esc(location.origin)}</code>. Start Hirasa with <code>./start-hirasa.sh</code> to save progress to a file instead.`}</p>
      <div style="display:flex;gap:8px;margin-bottom:8px;"><button class="btn ghost sm" style="flex:1;" id="exp-prog">Export progress</button><button class="btn ghost sm" style="flex:1;" id="imp-prog">Import progress</button></div>
      <input type="file" id="imp-file" accept=".json,application/json" class="hide" aria-label="Choose a Hirasa backup file"/>
      <button class="btn ghost sm" style="width:100%;margin-bottom:8px;" data-go="#/onboard">Retake the role finder</button>
      <button class="btn ghost sm" style="width:100%;color:var(--red);border-color:var(--red);" id="reset-all">Reset all progress</button></div>
  </div>`;
  dr.classList.add("show"); $("#backdrop").classList.add("show");
  dr.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{SET[b.dataset.set]=b.dataset.v;lsSet("hirasa_set",SET);applySettings();openSettings();});
  dr.querySelectorAll("[data-tog]").forEach(b=>b.onclick=()=>{const k=b.dataset.tog;SET[k]=SET[k]==="on"?"off":"on";lsSet("hirasa_set",SET);applySettings();openSettings();});
  $("#set-name-save").onclick=()=>{PROFILE=PROFILE||{};PROFILE.name=$("#set-name").value.trim();lsSet("hirasa_profile",PROFILE);updateNav();toast("Name saved");render();};
  $("#exp-prog").onclick=exportProgress;
  $("#imp-prog").onclick=()=>$("#imp-file").click();
  $("#imp-file").onchange=e=>importProgress(e.target.files[0]);
  $("#reset-all").onclick=()=>{if(!confirm("Reset all progress, scores, streaks and your profile?"))return;
    ["hirasa_done","hirasa_profile","hirasa_activity","hirasa_scores","hirasa_daily"].forEach(k=>localStorage.removeItem(k));
    DONE=new Set();PROFILE=null;ACT={};SCORES={};DAILY={};pushNow({cleared:true});closeOverlays();go("#/onboard");};
  Sentinel.listModels().then(list=>{const box=$("#set-models");if(!box)return;
    if(list===null){box.textContent="Can't reach Ollama.";return;}
    if(!list.length){box.textContent="No models installed yet.";return;}
    box.innerHTML=list.map(m=>`<div class="mrow" style="padding:8px 0;"><span style="color:var(--text)">${esc(m)}</span><button class="btn sm ${m===Sentinel.getModel()?"green":"ghost"}" data-use="${esc(m)}">${m===Sentinel.getModel()?"Active":"Use"}</button></div>`).join("");
    box.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{Sentinel.setModel(b.dataset.use);updateNav();openSettings();});
  });
}
function closeOverlays(){$("#settings").classList.remove("show");$("#backdrop").classList.remove("show");
  document.querySelectorAll(".dd.open").forEach(d=>d.classList.remove("open"));$("#user-menu").classList.remove("open");$("#mobile-menu").classList.remove("open");}

/* ---------------- nav ---------------- */
function buildMenus(){
  $("#learn-menu").innerHTML='<div class="eyebrow lbl">Learning paths</div>'+TRACKS.map(t=>`<button class="dd-item" data-go="#/track/${t.id}"><b>${esc(t.name)}</b><span>${trackStats(t).done}/${t.flat.length} lessons · ${t.eyebrow.toLowerCase()}</span></button>`).join("")+
    '<button class="dd-item" data-go="#/"><b>All paths</b><span>Back to your dashboard</span></button>';
  $("#mobile-menu").innerHTML=[["#/","Home"],...TRACKS.map(t=>["#/track/"+t.id,t.name]),["#/daily","Daily challenge"],["#/interview","Interview prep"],["#/mock","Mock interview"],["#/tools","Blue-team tools"],["#/credits","Data sources & credits"],["#/profile","Your profile"],["#/about","About Hirasa"]]
    .map(([h,l])=>`<button class="dd-item" data-go="${h}"><b>${esc(l)}</b></button>`).join("");
}
function updateNav(){
  $("#nav-streak").textContent=streak().current;
  $("#nav-model").textContent=Sentinel.getModel();
  const nm=PROFILE?.name||"";
  $("#avatar").textContent=(nm.trim()[0]||"H").toUpperCase();
  const li=levelInfo(), st=streak();
  $("#user-menu").innerHTML=`<div class="um-head"><span class="avatar">${esc((nm.trim()[0]||"H").toUpperCase())}</span><div><b>${esc(nm||"Learner")}</b><div class="eyebrow">${esc(li.label)}</div></div></div>
    <div class="um-stats"><div><b>${li.level}</b><span>Level</span></div><div><b>${li.xp}</b><span>XP</span></div><div><b>${st.current}</b><span>Streak</span></div></div>
    <button class="um-item" data-go="#/profile">Profile &amp; progress</button><button class="um-item" data-go="#/daily">Daily challenge</button>
    <button class="um-item" id="um-settings">Settings</button><button class="um-item" data-go="#/onboard">Retake role finder</button>`;
  $("#um-settings").onclick=()=>{closeOverlays();openSettings();};
  buildMenus();
}
async function healthPing(){const list=await Sentinel.listModels();$("#nav-dot").className="dot "+(list===null?"off":"ok");}
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-go]"); if(g){e.preventDefault();closeOverlays();go(g.dataset.go);return;}
  if(e.target.closest("[data-close]")||e.target.id==="backdrop"){closeOverlays();return;}
  const ddb=e.target.closest(".dd-btn"); if(ddb){const dd=ddb.parentElement;const was=dd.classList.contains("open");closeOverlays();if(!was)dd.classList.add("open");return;}
  if(e.target.closest("#avatar")){const m=$("#user-menu");const was=m.classList.contains("open");closeOverlays();if(!was)m.classList.add("open");return;}
  if(e.target.closest("#menu-btn")){const m=$("#mobile-menu");const was=m.classList.contains("open");closeOverlays();if(!was)m.classList.add("open");return;}
  if(e.target.closest("#gear")){closeOverlays();openSettings();return;}
  if(!e.target.closest(".dd-menu,.user-menu,.drawer,.mobile-menu")) document.querySelectorAll(".dd.open,.user-menu.open,.mobile-menu.open").forEach(x=>x.classList.remove("open"));
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeOverlays();});

/* ---------------- router ---------------- */
function parse(){const h=(location.hash||"#/").replace(/^#\/?/,"");return h.split("/").filter(Boolean);}
function render(){
  const p=parse(); const view=p[0]||"home";
  $("#actionbar").classList.add("hide");
  window.HIRASA_CTX="the Hirasa dashboard (blue-team learning: networking, Linux, web, SOC & DFIR)";
  if(!(PROFILE&&PROFILE.ts) && !["onboard","models","about","credits"].includes(view)){ location.hash="#/onboard"; return; }
  const views={home:viewHome,track:viewTrack,lesson:viewLesson,profile:viewProfile,daily:viewDaily,interview:viewInterview,mock:viewMock,
    tools:viewTools,credits:viewCredits,about:viewAbout,onboard:viewOnboard,models:viewModels};
  (views[view]||viewHome)(p);
  $("#footer").classList.toggle("hide",view==="onboard");
  updateNav(); window.scrollTo(0,0);
}
window.addEventListener("hashchange",render);

/* ---------------- home ---------------- */
function viewHome(){
  const nm=PROFILE?.name; const rec=PROFILE?.rec||"net"; const st=streak(); const li=levelInfo();
  const cont=TRACKS.map(t=>({t,l:nextLessonIn(t),s:trackStats(t)})).find(x=>x.s.done>0&&x.l);
  let h=`<div class="wrap"><div class="hero"><div class="eyebrow">Your path</div>
    <h1>${nm?"Welcome back, "+esc(nm)+".":"Welcome to Hirasa."}</h1>
    <p>Pick where you're headed. Sentinel takes you the rest of the way.</p></div>`;
  if(cont) h+=`<button class="continue" data-go="#/lesson/${cont.l.id}"><div><div class="eyebrow accent">Continue</div><div class="t">${esc(cont.l.title)}</div><div class="s">${esc(cont.t.name)} · lesson ${cont.t.flat.indexOf(cont.l)+1} of ${cont.t.flat.length}</div></div><span class="go">Resume ${ARROW}</span></button>`;
  h+=`<div class="stats"><div class="stat"><div class="n">🔥 ${st.current}</div><div class="eyebrow l">Day streak</div></div>
    <div class="stat"><div class="n">${DONE.size}</div><div class="eyebrow l">Lessons done</div></div>
    <div class="stat"><div class="n">${li.level}</div><div class="eyebrow l">Level · ${esc(li.label)}</div></div>
    <div class="stat"><div class="n">${li.xp}</div><div class="eyebrow l">Total XP</div></div></div>`;
  h+=`<div class="grid">`+TRACKS.map(t=>{const s=trackStats(t);const match=t.id===rec;
    return `<button class="pcard ${match?"match":""}" data-go="#/track/${t.id}">
      ${s.done===s.total?'<span class="badge done">Complete</span>':match?'<span class="badge">Your match</span>':""}
      ${icon(t.icon)}<div class="eyebrow">${t.eyebrow}</div><h3>${esc(t.name)}</h3>
      <div class="desc">${esc(t.blurb)}</div><div class="topics">${esc(t.topics)}</div>
      <div class="mini-bar"><i style="width:${s.pct}%"></i></div>
      <div class="pc-foot"><span>${s.done}/${s.total} lessons · helps with ${esc(t.helps)}</span><span class="go">${s.done===s.total?"Review":s.done?"Continue":"Start this path"}</span></div></button>`;}).join("")+`</div>`;
  h+=`<div class="rows">
    <button class="row-link" data-go="#/onboard"><span class="q">Not sure where to start?</span><span class="a">Retake the role finder ${ARROW}</span></button>
    <button class="row-link" data-go="#/daily"><span class="q">Two minutes free?</span><span class="a">Today's daily challenge ${ARROW}</span></button>
    <button class="row-link" data-go="#/mock"><span class="q">Interview coming up?</span><span class="a">Mock interview with Sentinel ${ARROW}</span></button>
  </div></div>`;
  app.innerHTML=h;
}

/* ---------------- track roadmap ---------------- */
function viewTrack(p){
  const t=findTrack(p[1]); if(!t) return viewHome();
  window.HIRASA_CTX=`the "${t.name}" learning path overview`;
  const s=trackStats(t); const cur=nextLessonIn(t);
  const qs=t.flat.reduce((a,l)=>a+((L[l.id]?.checkpoint||[]).length),0);
  const mins=t.flat.reduce((a,l)=>a+(l.mins||10),0);
  let h=`<div class="wrap narrow"><a class="back" data-go="#/">← All paths</a>
    <div class="track-head"><div class="eyebrow">${t.eyebrow}</div><h1>${esc(t.name)}</h1><p class="muted" style="font-size:17px;margin:0;">${esc(t.blurb)}</p></div>
    <div class="track-meta">${t.flat.length} lessons · ~${Math.round(mins/60*10)/10} hrs · ${qs} checkpoint questions · helps with ${esc(t.helps)}</div>
    <div class="progress-line"><span class="bar"><i style="width:${s.pct}%"></i></span><span>${s.done===s.total?"All lessons complete":"Step "+(t.flat.indexOf(cur)+1)+" of "+s.total+" · "+s.done+" complete"}</span></div>
    <div class="careers">${t.roles.map(r=>`<span class="pill">${esc(r)}</span>`).join("")}</div>
    <p class="faint" style="font-size:14px;margin:14px 0 0;">${esc(t.intro)}</p>
    <div class="timeline">`;
  let n=0;
  LEVELS.forEach(lv=>{const ls=t.levels[lv]||[];if(!ls.length)return;
    h+=`<div class="tl-level"><span class="eyebrow">${lv} · ${LEVEL_PLAIN[lv]}</span></div>`;
    ls.forEach(l=>{n++;const done=DONE.has(l.id);const isCur=cur&&cur.id===l.id;const c=L[l.id]||{};
      const parts=["Theory"];if(c.commands)parts.push("Commands");if(c.lab)parts.push("Lab");if(c.practice&&!c.lab)parts.push("Practice");if(c.checkpoint)parts.push("Checkpoint");
      const best=SCORES[l.id];
      h+=`<div class="step ${done?"done":""} ${isCur?"current":""}"><span class="num">${done?"✓":n}</span>
        <div class="s-title" data-go="#/lesson/${l.id}"><h3>${esc(l.title)}</h3><span class="sub">${LEVEL_PLAIN[l.level]} · ~${l.mins||10} min</span></div>`;
      if(isCur){
        h+=`<div class="step-body">
          <button class="step-row" data-go="#/lesson/${l.id}/theory"><span class="k">Learn</span><span class="v">Read the theory</span><span class="go">Start ${ARROW}</span></button>
          ${c.commands||c.lab?`<button class="step-row" data-go="#/lesson/${l.id}/${c.commands?"commands":"lab"}"><span class="k">Practice</span><span class="v">${c.commands?"Commands, cheat-sheet and a hands-on lab":"Hands-on lab"}</span><span class="go">Open ${ARROW}</span></button>`:""}
          ${c.practice&&!c.lab?`<button class="step-row" data-go="#/lesson/${l.id}/practice"><span class="k">Practice</span><span class="v">${c.practice.type==="sim"?"Interactive simulator":"Explain it back to Sentinel"}</span><span class="go">Open ${ARROW}</span></button>`:""}
          ${c.checkpoint?`<button class="step-row" data-go="#/lesson/${l.id}/check"><span class="k">Prove</span><span class="v">${c.checkpoint.length}-question checkpoint${best!=null?" · best "+best+"/"+c.checkpoint.length:""}</span><span class="go">Check ${ARROW}</span></button>`:""}
        </div><div class="already">Already know this? <a data-mark="${l.id}">Mark complete</a></div>`;
      } else {
        h+=`<div class="s-parts">${parts.join(" · ")}${best!=null?' <span style="letter-spacing:0;text-transform:none;"> · best '+best+"/"+(c.checkpoint||[]).length+"</span>":""}</div>`;
      }
      h+=`</div>`;});
  });
  h+=`<div class="step ${s.done===s.total?"finish":"finish-pending"}"><span class="num">⚑</span><div class="s-title"><h3>${s.done===s.total?"Path complete":"Finish line"}</h3></div>
    <div class="s-meta">${s.done===s.total?"Every lesson done. Put it to work in a mock interview, or start the next path.":"Finish every lesson to complete this path."}</div></div>`;
  h+=`</div></div>`;
  app.innerHTML=h;
  app.querySelectorAll("[data-mark]").forEach(a=>a.onclick=()=>{setDone(a.dataset.mark,true);render();});
}
function setDone(id,on){
  if(on&&!DONE.has(id)){
    const before=levelInfo().rank; DONE.add(id);recordActivity();saveDone();
    const l=findLesson(id), after=levelInfo();
    if(l&&trackStats(l.track).done===l.track.flat.length) toast(`Path complete: ${l.track.name}. Your pawn reached the last rank!`);
    else if(after.rank!==before) toast(`Promoted to ${after.rank}! ${after.icon}${TXT}`);
    else toast("Lesson complete · +100 XP");
  }
  else if(!on&&DONE.has(id)){DONE.delete(id);saveDone();toast("Marked as not complete");}
  updateNav();
}

/* ---------------- lesson ---------------- */
let LQ=null;
function viewLesson(p){
  const l=findLesson(p[1]); if(!l) return viewHome();
  const t=l.track; const c=L[l.id];
  window.HIRASA_CTX=`the lesson "${l.title}" in the "${t.name}" path (lesson ${t.flat.indexOf(l)+1} of ${t.flat.length})`;
  if(!c){app.innerHTML=`<div class="wrap narrow"><a class="back" data-go="#/track/${t.id}">← ${esc(t.name)}</a><h1>${esc(l.title)}</h1><div class="banner red" style="margin-top:20px;">This lesson's file (<code>${esc(LESSON_FILE[t.id]||"lessons/")}</code>) didn't load. Start Hirasa from the full project folder, for example with <code>./start-hirasa.sh</code>.</div></div>`;return;}
  const tabs=[{id:"theory",label:"Theory",html:`<div class="prose">${md(c.theory)}</div>`}];
  if(c.commands) tabs.push({id:"commands",label:"Commands & cheat-sheet",html:`<div class="prose">${md(c.commands)}</div>`});
  if(c.lab) tabs.push({id:"lab",label:"Lab",html:`<div class="prose">${md(c.lab)}</div>${recallBox()}`});
  if(c.practice && !c.lab){
    const pr=c.practice;
    tabs.push({id:"practice",label:"Practice",html:pr.type==="sim"
      ?`<div class="prose"><p>${esc(pr.text||"Practise this live.")}</p></div><a class="btn" href="${esc(pr.url)}">${esc(pr.label||"Open")} ${ARROW}</a>${recallBox()}`
      :`<div class="prose"><p>${esc(pr.text||"Explain this lesson in your own words, then let Sentinel check your understanding.")}</p></div>${recallBox(true)}`});
  }
  if(c.checkpoint?.length) tabs.push({id:"check",label:"Checkpoint",html:`<div id="quiz"></div>`});
  let active=p[2]&&tabs.find(x=>x.id===p[2])?p[2]:tabs[0].id;
  const idx=t.flat.indexOf(l);
  app.innerHTML=`<div class="wrap narrow"><a class="back" data-go="#/track/${t.id}">← ${esc(t.name)}</a>
    <div class="lesson-head"><div class="eyebrow">Lesson ${idx+1} of ${t.flat.length} · ${l.level} (${LEVEL_PLAIN[l.level]})</div>
    <h1>${esc(l.title)}</h1>
    <div class="lesson-meta"><span>~${l.mins||10} min</span>${c.checkpoint?`<span>${c.checkpoint.length}-question checkpoint</span>`:""}${SCORES[l.id]!=null?`<span>Best score ${SCORES[l.id]}/${c.checkpoint.length}</span>`:""}${c.source?`<span>Source: ${esc(c.source)} · <a data-go="#/credits">credits</a></span>`:""}</div></div>
    <div class="tabs">${tabs.map((x,i)=>`<button class="tab ${x.id===active?"active":""}" data-tab="${x.id}"><span class="tn">${String(i+1).padStart(2,"0")}</span>${x.label}</button>`).join("")}</div>
    ${tabs.map(x=>`<div class="pane ${x.id===active?"":"hide"}" data-pane="${x.id}">${x.html}</div>`).join("")}
  </div>`;
  app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  app.querySelectorAll("[data-recall]").forEach(b=>b.onclick=()=>window.HirasaAssistant?.seed(`I just studied "${l.title}". Here's my understanding in my own words:\n\n(write it here)\n\nCan you check it, correct anything wrong, and fill any gaps?`));
  if(c.checkpoint?.length){LQ={id:l.id,qs:c.checkpoint,i:0,score:0,answered:false};renderQuiz();}

  function switchTab(id){
    active=id;
    app.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));
    app.querySelectorAll("[data-pane]").forEach(pn=>pn.classList.toggle("hide",pn.dataset.pane!==id));
    history.replaceState(null,"","#/lesson/"+l.id+"/"+id);
    drawBar(); window.scrollTo({top:0,behavior:"smooth"});
  }
  function drawBar(){
    const ti=tabs.findIndex(x=>x.id===active);
    const nextTab=tabs[ti+1], prevTab=tabs[ti-1];
    const nl=nextLessonGlobal(l), pl=prevLessonGlobal(l);
    const done=DONE.has(l.id);
    let nextLabel, nextAct;
    if(nextTab){nextLabel=`Next: ${nextTab.label.split(" ")[0]}`;nextAct=()=>switchTab(nextTab.id);}
    else if(nl){nextLabel=nl.track===t?"Next lesson":"Next path";nextAct=()=>go("#/lesson/"+nl.id);}
    else {nextLabel="Finish";nextAct=()=>go("#/track/"+t.id);}
    const prevAct=prevTab?()=>switchTab(prevTab.id):pl?()=>go("#/lesson/"+pl.id):null;
    const bar=$("#actionbar");
    bar.innerHTML=`<button class="check ${done?"on":""}" id="ab-check" aria-pressed="${done}"><span class="box">${done?"✓":""}</span>${done?"Completed":"Mark complete"}</button>
      <button class="btn ghost sm" id="ab-prev" ${prevAct?"":"disabled"} aria-label="Previous">←</button>
      <button class="btn sm" id="ab-next">${nextLabel} ${ARROW}</button>`;
    bar.classList.remove("hide");
    $("#ab-check").onclick=()=>{setDone(l.id,!DONE.has(l.id));drawBar();};
    $("#ab-next").onclick=nextAct; if(prevAct) $("#ab-prev").onclick=prevAct;
  }
  drawBar();
}
function recallBox(primary){return `<div class="recall"><p>Lock it in with active recall: explain the idea back and let Sentinel check you.</p><button class="btn ${primary?"":"ghost"} sm" data-recall>Explain it to Sentinel</button></div>`;}
function renderQuiz(){
  const box=$("#quiz"); if(!box||!LQ) return; const Q=LQ.qs[LQ.i];
  box.innerHTML=`<div class="q-meta"><span>Question ${LQ.i+1} of ${LQ.qs.length}</span><span>Score ${LQ.score}</span></div>
    <div class="q-bar"><i style="width:${LQ.i/LQ.qs.length*100}%"></i></div>
    <div class="q-text">${inline(Q.q)}</div>
    <div>${Q.o.map((o,i)=>`<button class="opt" data-o="${i}">${inline(o)}</button>`).join("")}</div>
    <div id="q-exp"></div>
    <div class="q-nav"><button class="btn" id="q-next" disabled>${LQ.i<LQ.qs.length-1?"Next question":"See result"}</button></div>`;
  box.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>pick(+b.dataset.o));
  $("#q-next").onclick=()=>{if(LQ.i<LQ.qs.length-1){LQ.i++;LQ.answered=false;renderQuiz();}else quizResult();};
}
function pick(i){
  if(LQ.answered) return; LQ.answered=true; const Q=LQ.qs[LQ.i];
  const opts=[...document.querySelectorAll("#quiz [data-o]")];
  opts.forEach((b,k)=>{b.disabled=true;b.classList.add(k===Q.c?"correct":"dim");});
  if(i===Q.c) LQ.score++; else {opts[i].classList.remove("dim");opts[i].classList.add("wrong");}
  $("#q-exp").innerHTML=`<div class="explain"><b style="color:${i===Q.c?"var(--green)":"var(--red)"}">${i===Q.c?"Correct.":"Not quite."}</b> ${inline(Q.e)}</div>`;
  $("#q-next").disabled=false; document.querySelector("#quiz .q-bar i").style.width=((LQ.i+1)/LQ.qs.length*100)+"%";
}
function quizResult(){
  const n=LQ.qs.length, pass=LQ.score>=Math.ceil(n*0.6), rankBefore=levelInfo().rank;
  const prev=SCORES[LQ.id]; if(prev==null||LQ.score>prev){SCORES[LQ.id]=LQ.score;lsSet("hirasa_scores",SCORES);}
  recordActivity();
  if(pass && !DONE.has(LQ.id)) setDone(LQ.id,true);
  else { const li2=levelInfo(); if(li2.rank!==rankBefore) toast(`Promoted to ${li2.rank}! ${li2.icon}${TXT}`); }
  $("#quiz").innerHTML=`<div class="result"><div class="score">${LQ.score}<span>/${n}</span></div>
    <div class="verdict ${pass?"pass":"fail"}">${pass?"Checkpoint cleared":"Not yet. Give it another pass"}</div>
    <p>${pass?"This lesson is marked complete and added to your streak.":"Re-read the theory, or ask Sentinel about what tripped you up, then retry. You need "+Math.ceil(n*0.6)+" of "+n+"."}</p>
    <div class="acts"><button class="btn ghost" id="q-retry">Retry</button>${pass?"":'<button class="btn" id="q-ask">Ask Sentinel</button>'}</div></div>`;
  $("#q-retry").onclick=()=>{LQ.i=0;LQ.score=0;LQ.answered=false;renderQuiz();};
  const a=$("#q-ask"); if(a) a.onclick=()=>window.HirasaAssistant?.open();
  // refresh the action bar so the checkbox reflects auto-completion
  const cb=$("#ab-check"); if(cb&&DONE.has(LQ.id)){cb.classList.add("on");cb.innerHTML='<span class="box">✓</span>Completed';}
}

/* ---------------- profile ---------------- */
function heatmap(){
  const weeks=26,today=new Date();today.setHours(0,0,0,0);
  const start=new Date(today);start.setDate(start.getDate()-(weeks*7-1));start.setDate(start.getDate()-start.getDay());
  const M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const col=c=>c<=0?"var(--border)":c===1?"rgba(242,169,59,.35)":c===2?"rgba(242,169,59,.6)":c===3?"rgba(242,169,59,.82)":"var(--accent)";
  let d=new Date(start),cols="",labels=[],last=-1;
  while(d<=today){const first=new Date(d);let cells="";
    for(let i=0;i<7;i++){if(d>today)cells+='<div class="hm-cell" style="background:transparent"></div>';else{const k=dateKey(d),n=ACT[k]||0;cells+=`<div class="hm-cell" title="${k}: ${n} activit${n===1?"y":"ies"}" style="background:${col(n)}"></div>`;}d=new Date(d);d.setDate(d.getDate()+1);}
    cols+=`<div class="hm-col">${cells}</div>`;const m=first.getMonth();labels.push(m!==last?M[m]:"");last=m;}
  // Labels need ~3 columns of room; if the first month only gets a sliver, drop it so it can't collide with the next.
  const nextAt=labels.findIndex((l,i)=>i>0&&l);
  if(labels[0]&&nextAt>0&&nextAt<3) labels[0]="";
  const months=labels.map(l=>`<span>${l}</span>`).join("");
  return `<div class="hm-wrap"><div class="hm-days"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div><div><div class="hm-months">${months}</div><div class="hm">${cols}</div></div></div>
    <div class="legend">Less ${[0,1,2,3,4].map(n=>`<i style="background:${col(n)}"></i>`).join("")} More</div>`;
}
const MOTIV=["The expert was once a beginner who kept going.","Every log you read makes the next one faster.","Small steps every day become unstoppable momentum.","Curiosity is the whole job. Keep pulling the thread.","Understanding beats memorising. You're doing it the right way.","Attackers need one gap. You're learning to close them all."];
function viewProfile(){
  const nm=PROFILE?.name||"Learner", li=levelInfo(), st=streak();
  const motiv=st.current>=30?"30 days straight. You're not dabbling, you're training.":st.current>=7?"A full week. Consistency beats intensity.":st.current>=3?`${st.current} days in a row. The habit is forming.`:MOTIV[new Date().getDate()%MOTIV.length];
  const quizzes=Object.keys(SCORES).length;
  const dailyRight=Object.values(DAILY).filter(x=>x&&x.correct).length;
  app.innerHTML=`<div class="wrap narrow">
    <div class="hero" style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
      <span class="avatar lg">${esc(nm[0].toUpperCase())}</span>
      <div style="flex:1;min-width:220px;"><div class="eyebrow">Analyst profile</div><h1 style="font-size:38px;margin:6px 0 4px;">${esc(nm)}</h1>
        <div class="eyebrow accent">${esc(li.label)} · Level ${li.level}</div></div></div>
    <div class="card" style="margin-bottom:20px;"><div style="display:flex;justify-content:space-between;font-size:13px;"><span class="eyebrow">Level ${li.level}</span><span class="faint">${li.into} / ${li.per} XP</span></div>
      <div class="xp"><i style="width:${li.into/li.per*100}%"></i></div>
      <div class="faint" style="font-size:12.5px;">${li.next?"Next promotion: "+esc(li.next.name)+" at level "+li.next.lv:"Top rank reached: Queen."} · Earn XP from lessons (+100), checkpoint answers (+10 each) and daily challenges (+50).</div></div>
    <div class="card" style="margin-bottom:20px;"><div class="eyebrow" style="margin-bottom:12px;">Your promotion path</div>
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">${RANKS.map(([lv,name,ic])=>{const on=li.level>=lv,cur=name===li.rank;return `<div style="flex:1;min-width:80px;text-align:center;padding:12px 6px;border-radius:10px;border:1px solid ${cur?"var(--accent-line)":"var(--border)"};background:${cur?"var(--accent-soft)":"transparent"};opacity:${on?1:.45}"><div style="font-size:30px;line-height:1;color:${cur?"var(--accent)":"var(--text)"}">${ic}${TXT}</div><div style="font-weight:600;font-size:13px;margin-top:6px;">${name}</div><div class="faint" style="font-size:11px;">Level ${lv}</div></div>`;}).join("")}</div>
      <p class="muted" style="font-size:13.5px;margin:14px 0 0;">In chess, a pawn that crosses the whole board is promoted to a stronger piece. Here you start as a Pawn and earn each promotion by learning. Finish a whole path and your pawn reaches the last rank. There's no King to unlock: the King is the system you protect.</p></div>
    <div class="stats"><div class="stat"><div class="n">🔥 ${st.current}</div><div class="eyebrow l">Current streak</div></div>
      <div class="stat"><div class="n">${st.longest}</div><div class="eyebrow l">Longest streak</div></div>
      <div class="stat"><div class="n">${st.days}</div><div class="eyebrow l">Active days</div></div>
      <div class="stat"><div class="n">${li.xp}</div><div class="eyebrow l">Total XP</div></div></div>
    <div class="banner">“${esc(motiv)}”</div>
    <div class="section-title"><span class="eyebrow">Your paths</span></div>
    <div class="list">${TRACKS.map(t=>{const s=trackStats(t);return `<button class="li" data-go="#/track/${t.id}"><span class="ic">${icon(t.icon,18)}</span><div style="flex:1;"><div class="t">${esc(t.name)}</div><div class="mini-bar" style="margin-top:8px;max-width:340px;"><i style="width:${s.pct}%"></i></div></div><span class="r">${s.done}/${s.total}</span></button>`;}).join("")}</div>
    <div class="section-title"><span class="eyebrow">Training log · last 26 weeks</span></div>
    <div class="card">${heatmap()}<div class="faint" style="font-size:12.5px;margin-top:10px;">${quizzes} checkpoints attempted · ${dailyRight} daily challenges solved. ${SYNC.mode==="file"?"Progress is saved to "+esc(SYNC.file||"~/.hirasa/progress.json")+" on this computer.":"Progress is saved in this browser only."}</div></div>
  </div>`;
}

/* ---------------- daily challenge ---------------- */
const QPOOL=ALL.flatMap(l=>(L[l.id]?.checkpoint||[]).map((q,i)=>({...q,lesson:l,key:l.id+":"+i})));
function viewDaily(){
  const k=todayKey(); let hash=0; for(const ch of k) hash=(hash*31+ch.charCodeAt(0))>>>0;
  const Q=QPOOL[hash%QPOOL.length]; const rec=DAILY[k]; const st=streak();
  window.HIRASA_CTX=`the daily challenge question: "${Q.q}" (from the lesson "${Q.lesson.title}"). Don't reveal the answer before they attempt it.`;
  const solved=Object.values(DAILY).filter(x=>x&&x.correct).length;
  let h=`<div class="wrap narrow"><div class="hero"><div class="eyebrow">Practice</div><h1>Daily challenge</h1>
    <p>One question a day from across every path. <b style="color:var(--accent)">+50 XP</b> when you get it right, and it counts toward your streak.</p></div>
    <div class="stats"><div class="stat"><div class="n">🔥 ${st.current}</div><div class="eyebrow l">Streak</div></div><div class="stat"><div class="n">${solved}</div><div class="eyebrow l">Solved</div></div><div class="stat"><div class="n">${k}</div><div class="eyebrow l">Today</div></div></div>
    <div class="card"><div class="eyebrow" style="margin-bottom:10px;">From: ${esc(Q.lesson.track.name)} · ${esc(Q.lesson.title)}</div>
    <div class="q-text">${inline(Q.q)}</div><div id="dopts">${Q.o.map((o,i)=>`<button class="opt" data-d="${i}">${inline(o)}</button>`).join("")}</div><div id="dexp"></div></div></div>`;
  app.innerHTML=h;
  const show=(i)=>{const opts=[...app.querySelectorAll("[data-d]")];opts.forEach((b,j)=>{b.disabled=true;b.classList.add(j===Q.c?"correct":"dim");});
    if(i!==Q.c){opts[i].classList.remove("dim");opts[i].classList.add("wrong");}
    $("#dexp").innerHTML=`<div class="explain"><b style="color:${i===Q.c?"var(--green)":"var(--red)"}">${i===Q.c?"Correct, +50 XP.":"Not quite."}</b> ${inline(Q.e)}</div>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;"><button class="btn ghost" data-go="#/lesson/${Q.lesson.id}">Review the lesson</button><span class="faint" style="align-self:center;font-size:13px;">Come back tomorrow for a new question.</span></div>`;};
  if(rec){show(rec.choice);return;}
  app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const i=+b.dataset.d;const rb=levelInfo().rank;DAILY[k]={choice:i,correct:i===Q.c};lsSet("hirasa_daily",DAILY);recordActivity();show(i);updateNav();const la=levelInfo();if(la.rank!==rb)toast(`Promoted to ${la.rank}! ${la.icon}${TXT}`);});
}

/* ---------------- interview ---------------- */
function viewInterview(p){
  if(p[1]){const c=D.interview.find(x=>x.id===p[1]);if(c)return viewIvCat(c);}
  window.HIRASA_CTX="interview preparation for blue-team (SOC analyst / incident responder) roles";
  const n=D.interview.reduce((a,c)=>a+c.qs.length,0);
  app.innerHTML=`<div class="wrap narrow"><div class="hero"><div class="eyebrow">Practice</div><h1>Interview prep</h1>
    <p>${n} questions asked in SOC analyst, incident responder and junior DFIR interviews, each with a model answer. Read them, then rehearse in a mock interview with Sentinel.</p></div>
    <button class="continue" data-go="#/mock"><div><div class="eyebrow accent">Recommended</div><div class="t">Mock interview with Sentinel</div><div class="s">Five random questions. Type your answer, get feedback.</div></div><span class="go">Start ${ARROW}</span></button>
    <div class="list">${D.interview.map(c=>`<button class="li" data-go="#/interview/${c.id}"><span class="ic">${c.icon}</span><div><div class="t">${esc(c.cat)}</div><div class="s">${c.qs.length} questions</div></div><span class="r">Open</span></button>`).join("")}</div></div>`;
}
function viewIvCat(c){
  window.HIRASA_CTX=`interview prep: the "${c.cat}" question set for blue-team roles`;
  app.innerHTML=`<div class="wrap narrow"><a class="back" data-go="#/interview">← Interview prep</a>
    <div class="hero"><div class="eyebrow">Interview prep</div><h1>${esc(c.cat)}</h1><p>Answer each one out loud first, then reveal the model answer. Use "Practise with Sentinel" to get feedback on your own wording.</p></div>
    ${c.qs.map((q,i)=>`<div class="qcard" id="qc${i}"><div class="qq">${esc(q.q)}</div><div class="ans">${esc(q.a)}</div>
      <div class="acts"><button class="btn ghost sm" data-rev="${i}">Reveal model answer</button><button class="btn sm" data-prac="${i}">Practise with Sentinel</button></div></div>`).join("")}</div>`;
  app.querySelectorAll("[data-rev]").forEach(b=>b.onclick=()=>{const qc=$("#qc"+b.dataset.rev);qc.classList.toggle("open");b.textContent=qc.classList.contains("open")?"Hide model answer":"Reveal model answer";});
  app.querySelectorAll("[data-prac]").forEach(b=>b.onclick=()=>{const q=c.qs[+b.dataset.prac];
    window.HirasaAssistant?.seed(`Act as my interviewer for a SOC analyst role. Here's the question: "${q.q}"\n\nMy answer:\n(write your answer here)\n\nGive me concise feedback and a stronger version.`);});
}
function viewMock(){
  const pool=D.interview.flatMap(c=>c.qs.map(q=>({...q,cat:c.cat})));
  const qs=[...pool].sort(()=>Math.random()-.5).slice(0,5); let i=0;
  window.HIRASA_CTX="a mock interview for a blue-team role";
  const draw=()=>{const q=qs[i];
    app.innerHTML=`<div class="wrap narrow"><a class="back" data-go="#/interview">← Interview prep</a>
      <div class="prog-top"><span class="bar"><i style="width:${i/qs.length*100}%"></i></span><span>Question ${i+1} of ${qs.length} · ${esc(q.cat)}</span></div>
      <div class="onb-q" style="margin-top:24px;">${esc(q.q)}</div>
      <p class="muted">Answer as you would in the interview. Sentinel compares it with a model answer and tells you how to strengthen it.</p>
      <textarea class="input" id="mk-ans" placeholder="Type your answer…"></textarea>
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;"><button class="btn" id="mk-fb">Get feedback</button><button class="btn ghost" id="mk-show">Show model answer</button><button class="btn ghost" id="mk-next" style="margin-left:auto;">${i<qs.length-1?"Next question":"Finish"} ${ARROW}</button></div>
      <div id="mk-out"></div></div>`;
    $("#mk-show").onclick=()=>{$("#mk-out").innerHTML=`<div class="feedback"><b style="color:var(--green)">Model answer.</b> ${esc(q.a)}</div>`;};
    $("#mk-next").onclick=()=>{if(i<qs.length-1){i++;draw();}else{recordActivity();updateNav();toast("Mock interview complete");go("#/interview");}};
    $("#mk-fb").onclick=async()=>{const ans=$("#mk-ans").value.trim();if(!ans){toast("Write an answer first");return;}
      const out=$("#mk-out");out.innerHTML='<div class="feedback">Sentinel is reviewing your answer…</div>';$("#mk-fb").disabled=true;
      try{const r=await Sentinel.chat(`You are a friendly but honest interviewer for an entry-level SOC analyst role. Give feedback in at most 6 short lines: what was good, what was missing, then a stronger version in 2-3 sentences. Use this model answer as the reference: ${q.a}`,[{role:"user",content:`Question: ${q.q}\n\nMy answer: ${ans}`}]);
        out.innerHTML=`<div class="feedback">${esc(r||"(no response)")}</div>`;}
      catch(e){out.innerHTML=`<div class="feedback"><b style="color:var(--red)">Sentinel isn't reachable</b> (is Ollama running?). Compare with the model answer instead:\n\n${esc(q.a)}</div>`;}
      $("#mk-fb").disabled=false;};
  };
  draw();
}

/* ---------------- tools ---------------- */
let TOOL_FILTER="All";
function viewTools(){
  window.HIRASA_CTX="the blue-team tools reference page";
  const cats=["All",...new Set(D.tools.map(t=>t.cat))];
  const list=D.tools.filter(t=>TOOL_FILTER==="All"||t.cat===TOOL_FILTER);
  app.innerHTML=`<div class="wrap"><div class="hero"><div class="eyebrow">Resources</div><h1>Blue-team tools</h1>
    <p>Free and free-tier tools that come up in the lessons, each linked to its official site. Descriptions are written by Hirasa.</p></div>
    <div class="banner red">Run tools only on systems you own or are authorised to test. Scanners generate active traffic, and some practice data contains live malware: use an isolated VM for those.</div>
    <div class="filters">${cats.map(c=>`<button class="fchip ${c===TOOL_FILTER?"on":""}" data-f="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <div class="tool-grid">${list.map(t=>`<div class="card tool"><div class="th"><b>${esc(t.name)}</b><a href="${esc(t.url)}" target="_blank" rel="noopener" style="font-size:13px;">Visit ↗</a></div>
      <p>${esc(t.desc)}</p>${t.warn?`<div class="warnline">⚠ ${esc(t.warn)}</div>`:""}
      <div class="tags"><span class="tag ${/^Free/.test(t.cost)?"free":""}">${esc(t.cost)}</span><span class="tag">${t.browser?"Runs in browser":"Install / lab"}</span><span class="tag">${esc(t.cat)}</span>
      ${(t.lessons||[]).slice(0,2).map(id=>{const l=findLesson(id);return l?`<a class="tag" data-go="#/lesson/${id}" style="cursor:pointer;">${esc(l.title.length>26?l.title.slice(0,26)+"…":l.title)}</a>`:"";}).join("")}</div></div>`).join("")}</div>
    <p class="faint" style="font-size:13px;margin-top:22px;">Inspired in part by <a href="https://github.com/A-poc/BlueTeam-Tools" target="_blank" rel="noopener">A-poc/BlueTeam-Tools</a>, which has no licence, so it's linked rather than reproduced. Links listed November 2026: check each tool's site for current details.</p></div>`;
  app.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{TOOL_FILTER=b.dataset.f;viewTools();});
}

/* ---------------- credits & about ---------------- */
function viewCredits(){
  app.innerHTML=`<div class="wrap narrow"><div class="hero"><div class="eyebrow">Built on open data</div><h1>Data sources &amp; credits</h1>
    <p>Lessons are written by Hirasa and grounded in public standards and openly licensed datasets. Nothing from paid courses or proprietary platforms is used.</p></div>
    <div class="list">${D.sources.map(s=>`<div class="li" style="align-items:flex-start;flex-direction:column;gap:6px;">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><span class="t">${esc(s.name)}</span><span class="tag ${s.status==="ok"?"ok":"verify"}">${s.status==="ok"?"Licence checked":"Re-check before publishing"}</span></div>
      <div class="muted" style="font-size:14px;">${esc(s.use)}</div>
      <div class="faint" style="font-size:13px;"><b style="color:var(--dim)">Licence:</b> ${esc(s.lic)}</div>
      <div class="faint" style="font-size:13px;"><b style="color:var(--dim)">Attribution:</b> ${esc(s.attr)}</div>
      <a href="${esc(s.url)}" target="_blank" rel="noopener" style="font-size:13px;">${esc(s.url)} ↗</a></div>`).join("")}</div>
    <p class="faint" style="font-size:13px;margin-top:18px;">Licence details were checked in November 2026. Licences can change, so confirm each one before redistributing data.</p></div>`;
}
function viewAbout(){
  app.innerHTML=`<div class="wrap narrow"><div class="hero"><div class="eyebrow">About</div><h1>Hirasa · حِراسة</h1><p>"Guardianship." A free, local-first platform for learning blue-team security, from the fundamentals to SOC and DFIR work.</p></div>
    <div class="prose">${md(`## How it teaches
Every lesson follows the same loop: **understand** it in the Theory tab, **practise** it with real commands and a hands-on lab, then **prove** it in a checkpoint. Nothing is locked, so experienced learners can jump straight to the Blue Team path.

## Sentinel, your coach
Sentinel is an AI coach that runs **on your own machine** through Ollama. It knows which lesson you're on, guides you instead of handing over answers, and powers the mock interviews. Your questions never leave your computer.

## Your data
Progress, streaks, scores and settings are stored in this browser only. There are no accounts and no tracking.

## Your rank
Hirasa borrows from chess. Every learner starts as a **Pawn**, the humblest piece, which moves forward one square at a time. Learning earns XP, and XP earns promotions: **Knight, Bishop, Rook, Queen**. Finishing a whole path is your pawn reaching the last rank. There's no King rank, because the King is the system you defend.

## Who made it
Hirasa was created by **Mousa Abu Aitah**, a cybersecurity student at Heriot-Watt University Dubai. The code is open source under the Apache License 2.0; the Hirasa name and logo are not licensed for reuse.

## Where the content comes from
Lessons are written for Hirasa and grounded in public standards (NIST, OWASP, IETF RFCs, MITRE ATT&CK) and vendor documentation. See **Data sources & credits** for licences and attributions.`)}</div>
    <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap;"><button class="btn" data-go="#/">Go to your paths</button><button class="btn ghost" data-go="#/credits">Data sources &amp; credits</button></div></div>`;
}

/* ---------------- onboarding ---------------- */
const ONB_Q=[
 {k:"name",type:"text",q:"First, what should we call you?",s:"A first name or handle is perfect. You can change it later."},
 {k:"level",q:"How would you describe your experience?",s:"Answer honestly. It only sets your starting point.",o:[["new","Complete beginner"],["basics","I know some basics"],["inter","Intermediate: I already work near security"],["adv","Advanced: I want the specialist material"]]},
 {k:"funda",q:"Are you comfortable with networking and Linux?",s:"Subnets, ports, the command line, permissions.",o:[["no","Not yet: start me from zero"],["some","Somewhat"],["yes","Yes: let me skip ahead"]]},
 {k:"goal",q:"What brings you here?",s:"",o:[["career","Break into a SOC or blue-team role"],["upskill","Level up in my current role"],["cert","Prepare for a certification (e.g. BTL1, CySA+)"],["curious","Curiosity"]]},
 {k:"time",q:"How much time can you give it each week?",s:"",o:[["low","A couple of hours"],["mid","3–5 hours"],["high","5–10 hours"],["max","10+ hours"]]},
];
let ONB={step:0,ans:{}};
function viewOnboard(){
  if(ONB.step===0&&!ONB.ans.name&&PROFILE?.name) ONB.ans.name=PROFILE.name;
  const Q=ONB_Q[ONB.step]; const val=ONB.ans[Q.k]; const last=ONB.step===ONB_Q.length-1;
  app.innerHTML=`<div class="wrap"><div class="onb">
    <div class="prog-top"><span class="bar"><i style="width:${(ONB.step)/ONB_Q.length*100}%"></i></span><span>Question ${ONB.step+1} of ${ONB_Q.length} · then pick your AI model</span></div>
    <div class="eyebrow" style="margin-top:34px;">Role finder</div>
    <div class="onb-q">${esc(Q.q)}</div>${Q.s?`<div class="onb-sub">${esc(Q.s)}</div>`:'<div style="height:14px"></div>'}
    ${Q.type==="text"?`<input class="input" id="onb-text" value="${esc(val||"")}" placeholder="Your name" style="font-size:17px;padding:14px 16px;"/>`
      :Q.o.map(([v,l])=>`<button class="onb-opt ${val===v?"sel":""}" data-v="${v}"><span class="box"></span>${esc(l)}</button>`).join("")}
    <div class="onb-nav"><button class="btn ghost" id="onb-back" ${ONB.step===0?'style="visibility:hidden"':""}>← Back</button>
      <button class="btn" id="onb-next" ${Q.type==="text"||val?"":"disabled"}>${last?"Next: choose your AI":"Next"} ${ARROW}</button></div>
  </div></div>`;
  if(Q.type==="text"){const inp=$("#onb-text");inp.focus();inp.oninput=()=>ONB.ans.name=inp.value;inp.onkeydown=e=>{if(e.key==="Enter")next();};}
  app.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ONB.ans[Q.k]=b.dataset.v;viewOnboard();});
  $("#onb-back").onclick=()=>{ONB.step--;viewOnboard();};
  $("#onb-next").onclick=next;
  function next(){
    if(!last){ONB.step++;viewOnboard();return;}
    const a=ONB.ans; const rec=(a.level==="new"||a.funda==="no")?"net":(a.funda==="some"?"linux":"blue");
    PROFILE=Object.assign({},PROFILE||{},a,{rec,ts:Date.now()}); lsSet("hirasa_profile",PROFILE);
    ONB={step:0,ans:{}}; go("#/models/setup");
  }
}

/* ---------------- models ---------------- */
const RAM_LABEL={"le8":"8 GB or less","8-16":"8–16 GB","16-32":"16–32 GB","ge32":"32 GB+","unsure":"Not sure"};
function viewModels(p){
  const setup=p[1]==="setup"; const ram=PROFILE?.ram||"unsure";
  const recName=Sentinel.recommendFor(ram); const rec=Sentinel.CATALOG.find(m=>m.name===recName)||Sentinel.CATALOG[0];
  window.HIRASA_CTX="the AI model setup page";
  app.innerHTML=`<div class="wrap narrow">${setup?"":`<a class="back" data-go="#/">← Home</a>`}
    <div class="hero"><div class="eyebrow">${setup?"Last step":"Settings"}</div><h1>Choose Sentinel's brain</h1>
      <p>Sentinel runs entirely on your machine through Ollama: private and free. Bigger models coach better but need more memory.</p></div>
    <div class="eyebrow" style="margin-bottom:10px;">How much RAM does your computer have?</div>
    <div class="seg" id="ram">${Object.entries(RAM_LABEL).map(([k,v])=>`<button data-r="${k}" class="${ram===k?"on":""}">${v}</button>`).join("")}</div>
    <p class="faint" style="font-size:12.5px;margin:8px 0 0;">Browsers can't read your RAM for privacy reasons. On Linux run <code>free -h</code>; on Windows open Task Manager → Performance.</p>
    <div class="card" style="margin-top:22px;border-color:var(--accent-line);background:var(--accent-soft);">
      <div class="eyebrow accent">Recommended for ${esc(RAM_LABEL[ram])}</div>
      <h3 style="font-size:22px;margin:8px 0 4px;">${esc(rec.label)}</h3><div class="muted" style="font-size:14px;">${esc(rec.name)} · ${esc(rec.size)} download · ${esc(rec.note)}</div>
      <div id="rec-act" style="margin-top:14px;"><button class="btn" data-pull="${esc(rec.name)}">Download &amp; use this model</button></div>
      <div class="pbar hide" id="pb-${rec.name.replace(/[^a-z0-9]/gi,"_")}"><i></i></div><div class="faint" style="font-size:12px;margin-top:6px;" id="pt-${rec.name.replace(/[^a-z0-9]/gi,"_")}"></div></div>
    <div id="reach"></div>
    <div class="section-title"><span class="eyebrow">Installed on this computer</span></div><div id="installed" class="card faint" style="font-size:14px;">Checking…</div>
    <div class="section-title"><span class="eyebrow">All models</span></div>
    <div class="card">${Sentinel.CATALOG.map(m=>{const id=m.name.replace(/[^a-z0-9]/gi,"_");return `<div class="mrow"><div><div class="n">${esc(m.label)} <span class="faint" style="font-weight:400;">· ${esc(m.name)}</span></div><div class="s">${esc(m.size)} · needs ~${m.minGB} GB RAM · ${esc(m.note)}</div>
      <div class="pbar hide" id="pb-${id}"><i></i></div><div class="faint" style="font-size:12px;" id="pt-${id}"></div></div><span id="mr-${id}"><button class="btn ghost sm" data-pull="${esc(m.name)}">Download</button></span></div>`;}).join("")}</div>
    <div style="display:flex;justify-content:flex-end;margin-top:22px;"><button class="btn" data-go="#/">${setup?"Finish: take me to my paths":"Done"} ${ARROW}</button></div></div>`;
  app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{PROFILE=PROFILE||{};PROFILE.ram=b.dataset.r;lsSet("hirasa_profile",PROFILE);viewModels(p);});
  app.querySelectorAll("[data-pull]").forEach(b=>b.onclick=()=>pull(b.dataset.pull));
  refreshInstalled();
}
async function refreshInstalled(){
  const list=await Sentinel.listModels(); const box=$("#installed"); if(!box) return;
  if(list===null){box.innerHTML="Can't reach Ollama.";$("#reach").innerHTML=`<div class="banner red" style="margin-top:18px;">Can't reach Ollama at localhost:11434. Start it, and if the browser is blocked run <code>OLLAMA_ORIGINS='*' ollama serve</code> (see the README). You can still use every lesson without it.</div>`;return;}
  $("#reach").innerHTML="";
  box.innerHTML=list.length?list.map(m=>`<div class="mrow"><span style="color:var(--text);font-weight:600;">${esc(m)}</span><button class="btn sm ${m===Sentinel.getModel()?"green":"ghost"}" data-use="${esc(m)}">${m===Sentinel.getModel()?"Active":"Use"}</button></div>`).join(""):"No models yet. Download one above.";
  box.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{Sentinel.setModel(b.dataset.use);updateNav();toast("Sentinel now uses "+b.dataset.use);refreshInstalled();});
  list.forEach(m=>{const s=$("#mr-"+m.replace(/[^a-z0-9]/gi,"_"));if(s)s.innerHTML=`<span class="tag ok">Installed</span>`;});
}
async function pull(name){
  const id=name.replace(/[^a-z0-9]/gi,"_"); const bar=$("#pb-"+id), txt=$("#pt-"+id);
  if(bar) bar.classList.remove("hide"); if(txt) txt.textContent="Starting download…";
  try{ await Sentinel.pull(name,({status,percent})=>{ if(bar&&percent!=null) bar.querySelector("i").style.width=percent+"%"; if(txt) txt.textContent=(status||"")+(percent!=null?" · "+percent+"%":""); });
    Sentinel.setModel(name); if(txt) txt.textContent="Installed and active ✓"; toast(name+" is ready"); updateNav(); healthPing(); refreshInstalled();
  }catch(e){ if(txt) txt.textContent="Download failed. Is Ollama running?"; }
}

/* ---------------- boot ---------------- */
/* ---------------- backup: export / import progress ---------------- */
const BACKUP_KEYS=["hirasa_done","hirasa_profile","hirasa_activity","hirasa_scores","hirasa_daily","hirasa_set","hirasa_model"];
const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const numObj=v=>isObj(v)&&Object.values(v).every(x=>typeof x==="number");
const VALID={
  hirasa_done:v=>Array.isArray(v)&&v.every(x=>typeof x==="string"),
  hirasa_profile:isObj, hirasa_activity:numObj, hirasa_scores:numObj, hirasa_daily:isObj, hirasa_set:isObj,
};
function exportProgress(){
  const data={}; BACKUP_KEYS.forEach(k=>{const v=localStorage.getItem(k); if(v!==null) data[k]=v;});
  const payload={app:"hirasa",version:1,exportedAt:new Date().toISOString(),from:location.origin,data};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
  const a=document.createElement("a"); a.href=url; a.download=`hirasa-progress-${todayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  toast("Progress exported");
}
async function importProgress(file){
  if(!file) return;
  if(file.size>2000000){toast("That file is too large to be a Hirasa backup");return;}
  let p; try{p=JSON.parse(await file.text());}catch(e){toast("That isn't a valid Hirasa backup file");return;}
  if(!isObj(p)||p.app!=="hirasa"||!isObj(p.data)){toast("That isn't a Hirasa backup file");return;}
  const clean=cleanData(p.data);
  if(!Object.keys(clean).length){toast("No Hirasa progress found in that file");return;}
  if(!confirm(`Replace the progress in this browser with the backup from ${String(p.exportedAt||"").slice(0,10)||"that file"}?`)) return;
  BACKUP_KEYS.forEach(k=>localStorage.removeItem(k));
  Object.entries(clean).forEach(([k,v])=>localStorage.setItem(k,v));
  await pushNow();
  location.reload();
}

/* ---------------- file sync: progress lives in ~/.hirasa/progress.json ----------------
   The local server (server.py) stores progress in a file, so it no longer depends on the
   address, the browser, or the browser clearing its data. The browser copy is a cache.
   Opened without server.py (e.g. plain http.server), Hirasa falls back to browser storage. */
const SYNC={mode:"browser",file:null,timer:null};
function cleanData(map){
  const clean={}; if(!isObj(map)) return clean;
  for(const k of BACKUP_KEYS){
    const raw=map[k]; if(typeof raw!=="string") continue;
    if(k==="hirasa_model"){ if(/^[\w.:\-\/]{1,100}$/.test(raw)) clean[k]=raw; continue; }
    try{ if(VALID[k](JSON.parse(raw))) clean[k]=raw; }catch(e){}
  }
  return clean;
}
function localData(){const d={}; BACKUP_KEYS.forEach(k=>{const v=localStorage.getItem(k); if(v!==null) d[k]=v;}); return d;}
/* Merge two progress sets without losing anything: lessons are combined, best scores and
   busiest days win; for profile/settings/model the file's version wins. */
function mergeData(fileD,browserD){
  const P=(m,k,d)=>{try{return m[k]!=null?JSON.parse(m[k]):d;}catch(e){return d;}};
  const out=Object.assign({},browserD,fileD);
  const done=[...new Set([...P(browserD,"hirasa_done",[]),...P(fileD,"hirasa_done",[])])];
  if(done.length) out.hirasa_done=JSON.stringify(done);
  for(const k of ["hirasa_scores","hirasa_activity"]){
    const a=P(browserD,k,{}), b=P(fileD,k,{}), m=Object.assign({},a);
    for(const [x,v] of Object.entries(b)) m[x]=Math.max(v,m[x]??-Infinity);
    if(Object.keys(m).length) out[k]=JSON.stringify(m);
  }
  const dl=Object.assign({},P(browserD,"hirasa_daily",{}),P(fileD,"hirasa_daily",{}));
  if(Object.keys(dl).length) out.hirasa_daily=JSON.stringify(dl);
  return out;
}
async function pushNow(opts={}){
  if(SYNC.mode!=="file") return;
  clearTimeout(SYNC.timer); SYNC.timer=null;
  const body=JSON.stringify({app:"hirasa",version:1,cleared:!!opts.cleared,data:opts.cleared?{}:localData()});
  try{
    const r=await fetch("api/progress",{method:"PUT",headers:{"Content-Type":"application/json"},body,keepalive:!!opts.keepalive});
    if(!r.ok) throw new Error(r.status);
  }catch(e){ if(!opts.keepalive) toast("Couldn't save progress to file. Is Hirasa still running?"); }
}
function scheduleSync(){ if(SYNC.mode!=="file") return; clearTimeout(SYNC.timer); SYNC.timer=setTimeout(()=>pushNow(),400); }
window.addEventListener("pagehide",()=>{ if(SYNC.timer) pushNow({keepalive:true}); });
async function syncFromFile(){
  let res;
  try{ const r=await fetch("api/progress",{cache:"no-store"}); if(!r.ok) return; res=await r.json(); }catch(e){ return; }
  if(!isObj(res)||res.app!=="hirasa") return;
  SYNC.mode="file"; SYNC.file=res.file||null;
  const fileD=cleanData(res.data), browserD=cleanData(localData());
  const firstContact=!localStorage.getItem("hirasa_synced");   // per address
  let merged;
  if(res.cleared) merged=fileD;                                  // a reset stays a reset
  else if(!Object.keys(fileD).length) merged=browserD;           // empty file: keep what's here
  else if(firstContact) merged=mergeData(fileD,browserD);        // bring old browser progress in
  else merged=fileD;                                             // the file is the source of truth
  BACKUP_KEYS.forEach(k=>localStorage.removeItem(k));
  Object.entries(merged).forEach(([k,v])=>localStorage.setItem(k,v));
  localStorage.setItem("hirasa_synced","1");
  if(JSON.stringify(merged)!==JSON.stringify(fileD) && Object.keys(merged).length) await pushNow();
}

/* ---------------- missing-file check ---------------- */
window.addEventListener("load",()=>{
  const missing=[];
  if(!SENTINEL_OK) missing.push("js/sentinel.js");
  if(!window.HirasaAssistant) missing.push("js/assistant.js");
  TRACKS.forEach(t=>{ if(!t.flat.some(l=>L[l.id])) missing.push(LESSON_FILE[t.id]); });
  if(!missing.length) return;
  const b=document.createElement("div");
  b.className="banner red"; b.setAttribute("role","alert");
  b.style.cssText="max-width:var(--maxw);margin:16px auto 0;";
  b.innerHTML=`Some Hirasa files didn't load: <code>${missing.map(esc).join("</code>, <code>")}</code>. Start Hirasa from the full project folder, for example with <code>./start-hirasa.sh</code>.`;
  document.body.insertBefore(b,$("#app"));
});

(async()=>{ await syncFromFile(); reloadState(); applySettings(); buildMenus(); healthPing(); render(); })();
})();
