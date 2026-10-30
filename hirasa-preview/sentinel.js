/* Hirasa — Sentinel engine (shared by every page).
   Talks to your local Ollama: list models, pull a model with progress,
   pick the active model, and chat. No cloud, no keys. */
(function(){
  const HOST = "http://localhost:11434";

  // Catalog shown in the model picker. Sizes are approximate download sizes.
  const CATALOG = [
    {name:"gemma2:2b",    label:"Gemma 2 · 2B",   size:"1.6 GB", minGB:4,  note:"Fast. Great on modest laptops."},
    {name:"llama3.2:3b",  label:"Llama 3.2 · 3B", size:"2.0 GB", minGB:6,  note:"Small and capable."},
    {name:"phi3:mini",    label:"Phi-3 Mini",     size:"2.3 GB", minGB:6,  note:"Strong reasoning for its size."},
    {name:"llama3.1:8b",  label:"Llama 3.1 · 8B", size:"4.7 GB", minGB:8,  note:"Well-rounded mid-size."},
    {name:"gemma2:9b",    label:"Gemma 2 · 9B",   size:"5.4 GB", minGB:8,  note:"Better coaching. The sweet spot."},
    {name:"qwen2.5:14b",  label:"Qwen 2.5 · 14B", size:"9.0 GB", minGB:16, note:"Sharper, needs more RAM."},
    {name:"gemma2:27b",   label:"Gemma 2 · 27B",  size:"16 GB",  minGB:32, note:"High quality, heavy."},
  ];

  // RAM bucket -> recommended model name
  function recommendFor(bucket){
    return ({
      "le8":"gemma2:2b",
      "8-16":"gemma2:9b",
      "16-32":"qwen2.5:14b",
      "ge32":"gemma2:27b",
      "unsure":"gemma2:2b",
    })[bucket] || "gemma2:2b";
  }

  function getModel(){ try{return localStorage.getItem("hirasa_model")||"gemma2:9b";}catch(e){return "gemma2:9b";} }
  function setModel(m){ try{localStorage.setItem("hirasa_model",m);}catch(e){} }

  async function listModels(){
    try{
      const r = await fetch(HOST+"/api/tags");
      if(!r.ok) throw 0;
      const d = await r.json();
      return (d.models||[]).map(m=>m.name);
    }catch(e){ return null; } // null = couldn't reach Ollama
  }

  // Pull a model, streaming progress. onProgress({status, percent}).
  async function pull(name, onProgress){
    const res = await fetch(HOST+"/api/pull",{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({name, stream:true}),
    });
    if(!res.ok || !res.body) throw new Error("pull failed ("+res.status+")");
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while(true){
      const {done, value} = await reader.read();
      if(done) break;
      buf += dec.decode(value,{stream:true});
      let nl;
      while((nl = buf.indexOf("\n")) >= 0){
        const line = buf.slice(0,nl).trim(); buf = buf.slice(nl+1);
        if(!line) continue;
        try{
          const j = JSON.parse(line);
          let percent = null;
          if(j.total && j.completed!=null) percent = Math.round(j.completed/j.total*100);
          onProgress && onProgress({status:j.status||"", percent});
          if(j.error) throw new Error(j.error);
        }catch(e){ if(e instanceof Error && e.message!=="Unexpected end of JSON input") {/* ignore partial */} }
      }
    }
    return true;
  }

  // Chat: system string + [{role,content}] history. Returns assistant text.
  async function chat(system, messages){
    const res = await fetch(HOST+"/api/chat",{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({model:getModel(), stream:false, options:{temperature:0.4},
        messages:[{role:"system",content:system}, ...messages]}),
    });
    if(!res.ok) throw new Error("HTTP "+res.status);
    const d = await res.json();
    return ((d.message&&d.message.content)||"").trim();
  }

  window.Sentinel = { HOST, CATALOG, recommendFor, getModel, setModel, listModels, pull, chat };
})();
