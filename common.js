(function(){
  const C = window.BOT_MAP_CONFIG;
  const fmtTime = new Intl.DateTimeFormat('en-GB',{timeZone:C.DISPLAY_TZ,hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  const fmtDay = new Intl.DateTimeFormat('en-GB',{timeZone:C.DISPLAY_TZ,weekday:'short',day:'numeric',month:'short'});
  const fmtClock = new Intl.DateTimeFormat('en-GB',{timeZone:C.DISPLAY_TZ,weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
  const zfix=s=>s.replace(/GMT\+1\b/,'BST').replace(/GMT\+0\b|UTC/,'GMT');
  function when(iso){ if(!iso) return 'no recent activity'; const d=new Date(iso); const today=fmtDay.format(new Date())===fmtDay.format(d); return (today?'':fmtDay.format(d)+', ')+zfix(fmtTime.format(d)); }
  function ago(iso){ if(!iso) return 'never'; const s=(Date.now()-new Date(iso))/1000; if(s<60) return 'just now'; if(s<3600) return Math.round(s/60)+' min ago'; if(s<86400) return Math.round(s/3600)+' h ago'; return Math.round(s/86400)+' d ago'; }
  function el(tag, cls, text){ const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function clock(){ const c=document.getElementById('clock'); if(c){ const t=()=>c.textContent=zfix(fmtClock.format(new Date())); t(); setInterval(t,1000);} }
  async function load(){ const r=await fetch(C.FEED_URL+'?t='+Date.now(),{cache:'no-store'}); if(!r.ok) throw new Error('feed '+r.status); const f=await r.json(); if(f.schema!==1||!Array.isArray(f.bots)) throw new Error('bad feed'); return f; }
  function poll(cb){ const err=document.getElementById('err'); const go=()=>load().then(f=>{ if(err) err.style.display='none'; const u=document.getElementById('updated'); if(u) u.textContent='Updated '+when(f.generated_at); cb(f); }).catch(()=>{ if(err){err.textContent='Live feed unavailable, retrying…';err.style.display='block';} }); go(); setInterval(go,C.POLL_MS); }
  function ticker(f, byId){ const t=document.querySelector('#ticker .track'); if(!t) return; t.replaceChildren(); const evs=f.events.slice(0,40); if(!evs.length){ t.appendChild(el('span','ev','All quiet right now')); return; }
    for(const e of evs){ const b=byId[e.bot]; if(!b) continue; const s=el('span','ev'); s.appendChild(el('b',null,b.name)); s.appendChild(document.createTextNode(' · '+e.label+(e.count>1?' ×'+e.count:'')+' · '+when(e.at))); t.appendChild(s);} }
  window.BotMap = {C, when, ago, el, clock, poll, ticker};
})();
