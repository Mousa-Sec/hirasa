/* Hirasa — Ask-Sentinel floating assistant, shared across all pages.
   Set window.HIRASA_CTX = "short context line" before this loads to scope it
   (e.g. a lesson topic). Falls back to general cyber help on the home page. */
(function(){
  // Context is read fresh on every question, so Sentinel always knows the current page/lesson.
  function sysPrompt(){
    const ctx = window.HIRASA_CTX || "the Hirasa home page (blue-team learning: networking, Linux, web, SOC & DFIR)";
    return `You are Sentinel, the built-in coach in Hirasa, a free, local-first blue-team (defensive security) learning platform.
The learner is currently on: ${ctx}.
Rules: teach by guiding, not by dumping answers. Keep replies to 2-5 short sentences, plain language, friendly and direct. Give a tiny concrete example when it helps. If the learner asks about a checkpoint question, help them reason rather than giving the letter. Stay on cybersecurity and learning; if asked something unrelated, gently steer back. Never help with real-world illegal activity: frame everything as ethical, defensive learning in a lab the learner owns.`;
  }

  const css = `
  .hz-fab{position:fixed;right:22px;bottom:22px;z-index:1200;display:inline-flex;align-items:center;gap:9px;background:var(--accent,#f2a93b);color:var(--accent-ink,#1a1206);font-weight:600;border:none;border-radius:999px;padding:13px 20px;font-size:14px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4);font-family:var(--font,Inter,sans-serif);}
  .hz-fab:hover{filter:brightness(1.07);}
  .hz-bd{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:1200;opacity:0;pointer-events:none;transition:opacity .2s;}
  .hz-bd.show{opacity:1;pointer-events:auto;}
  .hz-dr{position:fixed;top:0;right:0;height:100%;width:min(420px,94vw);background:var(--surface,#111113);border-left:1px solid var(--border,#232328);z-index:1300;transform:translateX(100%);transition:transform .22s;display:flex;flex-direction:column;font-family:var(--font,Inter,sans-serif);color:var(--text,#ededef);}
  .hz-dr.show{transform:translateX(0);}
  .hz-hd{display:flex;align-items:center;justify-content:space-between;padding:15px 18px;border-bottom:1px solid var(--border,#232328);}
  .hz-hd .ttl{display:flex;align-items:center;gap:9px;font-family:var(--font,Inter,sans-serif);font-weight:600;font-size:15px;}
  .hz-hd .md{font-family:var(--fm,monospace);font-size:11px;color:var(--faint,#62626b);}
  .hz-hd .x{color:var(--dim,#9a9aa3);font-size:20px;width:32px;height:32px;border-radius:7px;border:none;background:none;cursor:pointer;}
  .hz-log{flex:1;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:12px;}
  .hz-msg{max-width:88%;padding:11px 14px;border-radius:12px;font-size:14px;line-height:1.5;}
  .hz-msg.s{align-self:flex-start;background:var(--bg,#0a0a0b);border:1px solid var(--border,#232328);border-top-left-radius:2px;}
  .hz-msg.u{align-self:flex-end;background:var(--accent-soft,rgba(242,169,59,.12));border:1px solid var(--accent-line,rgba(242,169,59,.35));border-top-right-radius:2px;}
  .hz-msg .r{font-family:var(--fm,monospace);font-size:10px;letter-spacing:.06em;color:var(--faint,#62626b);margin-bottom:4px;}
  .hz-in{display:flex;align-items:flex-end;gap:9px;padding:14px 14px 6px;border-top:1px solid var(--border,#232328);}
  .hz-hint{padding:0 14px 12px;font-size:11.5px;color:var(--faint,#6b6b74);}
  .hz-in textarea{flex:1;resize:none;background:var(--bg,#0a0a0b);border:1px solid var(--border,#232328);border-radius:8px;color:var(--text,#ededef);font-family:var(--font,Inter,sans-serif);font-size:14.5px;line-height:1.5;padding:10px 12px;min-height:96px;max-height:45vh;overflow-y:auto;}
  .hz-in textarea:focus{outline:none;border-color:var(--accent-line,rgba(242,169,59,.35));}
  .hz-send{background:var(--accent,#f2a93b);color:var(--accent-ink,#1a1206);font-weight:600;border:none;border-radius:8px;padding:0 16px;height:42px;font-size:14px;cursor:pointer;}
  .hz-send:disabled{opacity:.5;cursor:not-allowed;}
  .hz-think{display:inline-flex;gap:4px;align-items:center;}
  .hz-think i{width:5px;height:5px;border-radius:50%;background:var(--faint,#62626b);animation:hzbl 1.2s infinite;}
  .hz-think i:nth-child(2){animation-delay:.2s;} .hz-think i:nth-child(3){animation-delay:.4s;}
  @keyframes hzbl{0%,60%,100%{opacity:.25;}30%{opacity:1;}}`;

  const style=document.createElement("style"); style.textContent=css; document.head.appendChild(style);

  const fab=document.createElement("button"); fab.className="hz-fab";
  fab.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> Ask Sentinel';
  document.body.appendChild(fab);

  const bd=document.createElement("div"); bd.className="hz-bd"; document.body.appendChild(bd);
  const dr=document.createElement("aside"); dr.className="hz-dr";
  dr.innerHTML=`
    <div class="hz-hd"><span class="ttl">🛡️ Ask Sentinel <span class="md" id="hzModel"></span></span>
      <button class="x" id="hzClose">×</button></div>
    <div class="hz-log" id="hzLog"></div>
    <div class="hz-in"><textarea id="hzInput" placeholder="Ask anything about this…" rows="4" aria-label="Message Sentinel"></textarea>
      <button class="hz-send" id="hzSend">Send</button></div>
    <div class="hz-hint">Enter to send · Shift+Enter for a new line</div>`;
  document.body.appendChild(dr);

  const log=dr.querySelector("#hzLog"), input=dr.querySelector("#hzInput"), send=dr.querySelector("#hzSend");
  const modelTag=dr.querySelector("#hzModel");
  let history=[], greeted=false;
  function profileName(){try{const p=JSON.parse(localStorage.getItem("hirasa_profile"));return p&&p.name?p.name:"";}catch(e){return "";}}

  function refreshModel(){ modelTag.textContent = "· "+(window.Sentinel?Sentinel.getModel():"local"); }
  function bubble(role,text){const d=document.createElement("div");d.className="hz-msg "+(role==="s"?"s":"u");
    d.innerHTML='<div class="r">'+(role==="s"?"SENTINEL":"YOU")+'</div><span class="t"></span>';
    d.querySelector(".t").textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d.querySelector(".t");}
  function thinking(){const d=document.createElement("div");d.className="hz-msg s";
    d.innerHTML='<div class="r">SENTINEL</div><span class="hz-think"><i></i><i></i><i></i></span>';
    log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}

  function open(){bd.classList.add("show");dr.classList.add("show");refreshModel();
    if(!greeted){greeted=true;const nm=profileName();bubble("s",(nm?("Hi "+nm+" — "):"")+"I'm Sentinel. Ask me anything about what you're learning — I'll help you reason it out. (Running on your local "+(window.Sentinel?Sentinel.getModel():"model")+".)");}
    input.focus();}
  function close(){bd.classList.remove("show");dr.classList.remove("show");}
  fab.onclick=open; bd.onclick=close; dr.querySelector("#hzClose").onclick=close;
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});

  async function ask(text){
    if(!text.trim()||!window.Sentinel)return;
    bubble("u",text);history.push({role:"user",content:text});
    input.value="";autosize();send.disabled=true;
    const th=thinking();
    try{
      const reply=await Sentinel.chat(sysPrompt(),history);
      th.remove();bubble("s",reply||"(no response)");history.push({role:"assistant",content:reply});
    }catch(err){
      th.remove();
      bubble("s","I can't reach your local Sentinel. Make sure Ollama is running and a model is installed, then try again. (First reply after switching models can take ~15s.)");
    }finally{send.disabled=false;refreshModel();}
  }
  send.onclick=()=>ask(input.value);
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask(input.value);}});
  // grow with the text (CSS caps it at 45% of the screen, then it scrolls)
  function autosize(){input.style.height="auto";input.style.height=input.scrollHeight+2+"px";}
  input.addEventListener("input",autosize);

  function seed(text){
    open(); input.value=text; autosize(); input.focus();
    // pre-select the "(write … here)" placeholder so the learner can type straight over it
    const m=text.match(/\(write[^)]*here\)/);
    if(m){ input.setSelectionRange(m.index,m.index+m[0].length); }
    else { input.setSelectionRange(text.length,text.length); }
  }
  window.HirasaAssistant={open,close,seed};
})();
