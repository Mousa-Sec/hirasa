/* Hirasa — Ask-Sentinel floating assistant, shared across all pages.
   Set window.HIRASA_CTX = "short context line" before this loads to scope it
   (e.g. a lesson topic). Falls back to general cyber help on the home page. */
(function(){
  const CTX = window.HIRASA_CTX || "the Hirasa home page (general cybersecurity learning)";
  const SYS = `You are Sentinel, the built-in coach in Hirasa, a local-first cybersecurity learning app.
The learner is currently on: ${CTX}.
Rules: teach by guiding, not by dumping answers. Keep replies to 2-4 short sentences, plain language, friendly and direct. Give a tiny concrete example when it helps. Stay on cybersecurity and learning; if asked something unrelated, gently steer back. Never help with real-world illegal activity — frame everything as ethical/defensive learning in a lab context.`;

  const css = `
  .hz-fab{position:fixed;right:22px;bottom:22px;z-index:1200;display:inline-flex;align-items:center;gap:9px;background:var(--amber,#e8a33d);color:var(--amber-ink,#3a2a0f);font-weight:600;border:none;border-radius:999px;padding:13px 20px;font-size:14px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4);font-family:var(--fb,Inter,sans-serif);}
  .hz-fab:hover{filter:brightness(1.07);}
  .hz-bd{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:1200;opacity:0;pointer-events:none;transition:opacity .2s;}
  .hz-bd.show{opacity:1;pointer-events:auto;}
  .hz-dr{position:fixed;top:0;right:0;height:100%;width:min(420px,94vw);background:var(--raised,#1b212b);border-left:1px solid var(--line,#2a313d);z-index:1300;transform:translateX(100%);transition:transform .22s;display:flex;flex-direction:column;font-family:var(--fb,Inter,sans-serif);color:var(--text,#e6e9ee);}
  .hz-dr.show{transform:translateX(0);}
  .hz-hd{display:flex;align-items:center;justify-content:space-between;padding:15px 18px;border-bottom:1px solid var(--line,#2a313d);}
  .hz-hd .ttl{display:flex;align-items:center;gap:9px;font-family:var(--fd,'Space Grotesk',sans-serif);font-weight:600;font-size:15px;}
  .hz-hd .md{font-family:var(--fm,monospace);font-size:11px;color:var(--faint,#5f6878);}
  .hz-hd .x{color:var(--dim,#949cab);font-size:20px;width:32px;height:32px;border-radius:7px;border:none;background:none;cursor:pointer;}
  .hz-log{flex:1;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:12px;}
  .hz-msg{max-width:88%;padding:11px 14px;border-radius:12px;font-size:14px;line-height:1.5;}
  .hz-msg.s{align-self:flex-start;background:var(--sunken,#0f131a);border:1px solid var(--line,#2a313d);border-top-left-radius:2px;}
  .hz-msg.u{align-self:flex-end;background:var(--amber-soft,rgba(232,163,61,.12));border:1px solid var(--amber-line,rgba(232,163,61,.35));border-top-right-radius:2px;}
  .hz-msg .r{font-family:var(--fm,monospace);font-size:10px;letter-spacing:.06em;color:var(--faint,#5f6878);margin-bottom:4px;}
  .hz-in{display:flex;gap:9px;padding:14px;border-top:1px solid var(--line,#2a313d);}
  .hz-in textarea{flex:1;resize:none;background:var(--sunken,#0f131a);border:1px solid var(--line,#2a313d);border-radius:8px;color:var(--text,#e6e9ee);font-family:var(--fb,Inter,sans-serif);font-size:14px;padding:10px 12px;min-height:42px;max-height:110px;}
  .hz-in textarea:focus{outline:none;border-color:var(--amber-line,rgba(232,163,61,.35));}
  .hz-send{background:var(--amber,#e8a33d);color:var(--amber-ink,#3a2a0f);font-weight:600;border:none;border-radius:8px;padding:0 16px;font-size:14px;cursor:pointer;}
  .hz-send:disabled{opacity:.5;cursor:not-allowed;}
  .hz-think{display:inline-flex;gap:4px;align-items:center;}
  .hz-think i{width:5px;height:5px;border-radius:50%;background:var(--faint,#5f6878);animation:hzbl 1.2s infinite;}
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
    <div class="hz-in"><textarea id="hzInput" placeholder="Ask anything about this…" rows="1"></textarea>
      <button class="hz-send" id="hzSend">Send</button></div>`;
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
    input.value="";send.disabled=true;
    const th=thinking();
    try{
      const reply=await Sentinel.chat(SYS,history);
      th.remove();bubble("s",reply||"(no response)");history.push({role:"assistant",content:reply});
    }catch(err){
      th.remove();
      bubble("s","I can't reach your local Sentinel. Make sure Ollama is running and a model is installed, then try again. (First reply after switching models can take ~15s.)");
    }finally{send.disabled=false;refreshModel();}
  }
  send.onclick=()=>ask(input.value);
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask(input.value);}});

  function seed(text){open(); input.value=text; input.focus();}
  window.HirasaAssistant={open,close,seed};
})();
