(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
  const lang = document.querySelector('#language');
  const motion = document.querySelector('#motion');
  const translate = (v) => {
    if (!['en','nl','fr'].includes(v)) v = 'en';
    root.lang = v; lang.value = v;
    document.querySelectorAll('[data-en]').forEach(el => {el.textContent = el.dataset[v] || el.dataset.en;});
    document.querySelectorAll('[data-label-en]').forEach(el => {el.setAttribute('aria-label', el.dataset['label'+v[0].toUpperCase()+v.slice(1)] || el.dataset.labelEn);});
    const title = document.querySelector('title');
    if(title?.dataset[v]) document.title = title.dataset[v];
    set('pvpse-language',v);
  };
  translate(get('pvpse-language') || 'en');
  lang.addEventListener('change', () => translate(lang.value));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(v) {
    if(!['quiet','smooth','full'].includes(v))v='smooth';
    root.classList.remove('motion-quiet','motion-smooth','motion-full');
    root.classList.add('motion-'+(reduced.matches?'quiet':v)); motion.value=v; set('pvpse-motion',v);
  }
  setMotion(get('pvpse-motion') || (reduced.matches?'quiet':'smooth'));
  motion.addEventListener('change',()=>setMotion(motion.value));
  reduced.addEventListener?.('change',()=>setMotion(motion.value));
  const menu=document.querySelector('#menu');
  const nav=document.querySelector('#navigation');
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open));});
  const filterButtons=[...document.querySelectorAll('[data-filter]')];
  const search=document.querySelector('#module-search');const moduleCount=document.querySelector('#module-count');
  function filterModules(){const active=filterButtons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.filter||'all';const q=(search?.value||'').trim().toLowerCase();let count=0;document.querySelectorAll('[data-category]').forEach(card=>{const terms=[card.textContent,...[...card.querySelectorAll('[data-en]')].flatMap(e=>['en','nl','fr'].map(k=>e.dataset[k]||''))].join(' ').toLowerCase();card.hidden=(active!=='all'&&card.dataset.category!==active)||!terms.includes(q);if(!card.hidden)count++;});if(moduleCount)moduleCount.textContent=count+' / '+document.querySelectorAll('[data-category]').length;}
  filterButtons.forEach(btn=>btn.addEventListener('click',()=>{filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));filterModules();}));search?.addEventListener('input',filterModules);if(search)filterModules();
  const sparks=document.querySelector('.sparks');
  if(sparks){for(let i=0;i<34;i++){const e=document.createElement('i');e.style.setProperty('--x',((i*37+12)%100)+'%');e.style.setProperty('--size',(3+(i%6))+'px');e.style.setProperty('--duration',(6+i%9)+'s');e.style.setProperty('--delay',(-i*.73)+'s');e.style.setProperty('--drift',((i%5-2)*24)+'px');sparks.append(e);}}
  if('IntersectionObserver' in window && !reduced.matches && motion.value!=='quiet'){const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('show');obs.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pending');obs.observe(el);}});}
})();

/* Original, opt-in Web Audio UI sounds. No external sound files or autoplay. */
(() => {
  const button = document.querySelector('#sfx-toggle');
  if (!button) return;
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let enabled = read('pvpse-sfx') === 'on';
  const storedVolume = read('pvpse-sfx-volume');
  let volume = storedVolume === null ? 25 : Number(storedVolume);
  if (!Number.isFinite(volume)) volume = 25;
  volume = Math.min(60, Math.max(0, volume));
  let context;
  let lastHover = 0;
  const slider = document.querySelector('#sound-volume');
  if (slider) {
    slider.value = String(volume);
    slider.addEventListener('input', () => { volume = Number(slider.value); write('pvpse-sfx-volume', String(volume)); });
  }
  function update() {
    button.setAttribute('aria-pressed', String(enabled));
    write('pvpse-sfx', enabled ? 'on' : 'off');
  }
  update();
  function unlock() {
    if (!enabled) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context) context = new Audio();
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch {}
  }
  const sounds = {
    hover: [{f: 620, end: 810, len: .045, type: 'sine', g: .095}],
    click: [{f: 420, end: 170, len: .07, type: 'triangle', g: .14}, {f: 850, end: 540, len: .045, type: 'sine', g: .07}],
    on: [{f: 440, end: 560, len: .095, type: 'sine', g: .17}, {f: 680, end: 880, delay: .07, len: .12, type: 'triangle', g: .10}],
    reset: [{f: 540, end: 440, len: .10, type: 'sine', g: .13}, {f: 380, end: 620, delay: .055, len: .105, type: 'triangle', g: .10}],
  };
  function play(kind) {
    if (!enabled || !context || context.state !== 'running' || volume <= 0) return;
    try {
      const now = context.currentTime;
      for (const note of sounds[kind] || sounds.click) {
        const osc = context.createOscillator(), gain = context.createGain();
        const start = now + (note.delay || 0), end = start + note.len;
        osc.type = note.type;
        osc.frequency.setValueAtTime(note.f, start);
        osc.frequency.exponentialRampToValueAtTime(note.end, end);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(note.g * volume / 100, start + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, end);
        osc.connect(gain); gain.connect(context.destination);
        osc.start(start); osc.stop(end + .015);
        osc.onended = () => {osc.disconnect();gain.disconnect();};
      }
    } catch {}
  }
  function preview() {
    enabled = true; update(); unlock();
    if (context?.state === 'running') play('on');
    else context?.resume().then(() => play('on')).catch(() => {});
  }
  button.addEventListener('click', () => {
    if (enabled) { enabled = false; update(); }
    else preview();
  });
  document.querySelector('#sound-preview')?.addEventListener('click', preview);
  // Only a direct visitor gesture can start AudioContext.
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('button,a,input,select,summary')) unlock();
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button,a,input,select,summary')) unlock();
  });
  document.addEventListener('click', e => {
    const target = e.target.closest('button,a,summary,label.lab-check,select');
    if (!target || target.closest('#sfx-toggle,#sound-preview')) return;
    play(target.id === 'lab-reset' ? 'reset' : 'click');
  });
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target.closest('button.button,a.button,.nav a,.lab-preset,.filter');
    if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;
    const now = performance.now();
    if (now - lastHover < 160) return;
    lastHover = now;
    play('hover');
  });
})();

/* Interactive HUD illustration. These controls affect the site preview only. */
(() => {
  const lab = document.querySelector('#hud-lab');
  if (!lab) return;
  const presets = [...document.querySelectorAll('[data-preset]')];
  const modules = [...document.querySelectorAll('[data-module]')];
  const updateModule = (input) => {
    const stat = lab.querySelector('[data-stat="' + input.dataset.module + '"]');
    if (stat) stat.hidden = !input.checked;
  };
  function applyTheme(theme) {
    lab.dataset.theme = theme;
    presets.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.preset === theme)));
  }
  presets.forEach(p => p.addEventListener('click', () => applyTheme(p.dataset.preset)));
  modules.forEach(input => input.addEventListener('change', () => updateModule(input)));
  document.querySelector('#lab-reset')?.addEventListener('click', () => {
    applyTheme('ignite');
    modules.forEach(i => {i.checked = true;updateModule(i);});
  });
})();

;(() => {
  const values={Competitive:[6,5,120,"OFF"],Balanced:[10,8,120,"OFF"],Visual:[16,10,60,"OFF"],Turbo:[4,5,240,"OFF"],"Low power":[6,5,60,"OFF"],"High refresh":[8,6,240,"OFF"]};
  const buttons=[...document.querySelectorAll("[data-profile]")];
  buttons.forEach(b=>b.addEventListener("click",()=>{
    const p=b.dataset.profile; const value=values[p]; if(!value)return;
    ["p-render","p-sim","p-fps","p-sync"].forEach((id,i)=>{const el=document.getElementById(id);if(el)el.textContent=value[i];});
    const preview=document.getElementById("preview-profile");if(preview)preview.textContent=p;
    buttons.forEach(other=>{const active=other===b;other.setAttribute("aria-pressed",String(active));other.classList.toggle("primary",active);other.classList.toggle("secondary",!active);});
  }));
})();

/* Local pointer animation: inert with reduced motion, touch or Calm mode. */
(() => {
  const root=document.documentElement;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  const enabled=()=>!reduced.matches&&fine.matches&&!root.classList.contains("motion-quiet");
  document.querySelectorAll(".hero,.ember-frame,.v2-window,.lab-screen").forEach(el=>{
    const halo=document.createElement("div");halo.className="pointer-glow";halo.setAttribute("aria-hidden","true");el.append(halo);
    let x=.5,y=.5,tx=.5,ty=.5,alpha=0,target=0,raf=0;
    const paint=()=>{
      if(!enabled()) {target=alpha=0;x=y=tx=ty=.5;el.style.setProperty("--pointer-strength","0");el.style.setProperty("--tilt-x","0deg");el.style.setProperty("--tilt-y","0deg");raf=0;return;}
      x+=(tx-x)*.12;y+=(ty-y)*.12;alpha+=(target-alpha)*.14;
      el.style.setProperty("--pointer-x",(x*100).toFixed(2)+"%");
      el.style.setProperty("--pointer-y",(y*100).toFixed(2)+"%");
      el.style.setProperty("--pointer-strength",alpha.toFixed(3));
      const tilt=root.classList.contains("motion-full")?7:3;
      el.style.setProperty("--tilt-x",((.5-y)*tilt*alpha).toFixed(2)+"deg");
      el.style.setProperty("--tilt-y",((x-.5)*tilt*alpha).toFixed(2)+"deg");
      if(Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(alpha-target)>.002){raf=requestAnimationFrame(paint);}else{raf=0;}
    };
    const wake=()=>{if(!raf)raf=requestAnimationFrame(paint)};
    el.addEventListener("pointermove",e=>{
      if(!enabled()||e.pointerType!=="mouse")return;
      const r=el.getBoundingClientRect();tx=Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width)));ty=Math.max(0,Math.min(1,(e.clientY-r.top)/Math.max(1,r.height)));target=1;wake();
    },{passive:true});
    el.addEventListener("pointerleave",()=>{tx=ty=.5;target=0;wake()});
    document.querySelector("#motion")?.addEventListener("change",()=>{tx=ty=.5;target=0;wake()});
    reduced.addEventListener?.("change",wake);
  });
})();

/* Ignite 3.0 launcher demo and platform selector */
(()=>{const tabs=[...document.querySelectorAll('[data-demo-tab]')];function show(name){for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.demoTab===name));for(const b of tabs){const panel=document.getElementById('demo-'+b.dataset.demoTab);if(panel)panel.hidden=b.dataset.demoTab!==name;}}tabs.forEach(b=>b.addEventListener('click',()=>show(b.dataset.demoTab)));document.querySelector('#demo-play')?.addEventListener('click',()=>show('account'));document.querySelector('#demo-profile')?.addEventListener('change',e=>document.querySelector('[data-profile="'+e.target.value+'"]')?.click());const ram=document.querySelector('#demo-ram');ram?.addEventListener('input',()=>document.querySelector('#demo-ram-result').textContent=ram.value+' GB');document.querySelectorAll('[data-platform-picker]').forEach(p=>{p.addEventListener('change',()=>document.querySelectorAll('[data-platform]').forEach(card=>card.hidden=p.value!=='all'&&card.dataset.platform!==p.value));});})();
/* Website-only HUD layout format; validated before use, no HTML injection. */
(()=>{const stage=document.querySelector('#studio-stage');if(!stage)return;
 const ids=['fps','cps','ping','keys','armor'],color=document.querySelector('#studio-color'),glow=document.querySelector('#studio-glow'),cross=document.querySelector('#studio-cross'),size=document.querySelector('#studio-size'),code=document.querySelector('#studio-code'),result=document.querySelector('#studio-result');
 const defaults=()=>({version:1,color:'#ff7638',glow:60,cross:'plus',size:24,positions:{fps:[15,15],cps:[15,28],ping:[80,20],keys:[18,72],armor:[80,72]},visible:[...ids]});
 let state=defaults();const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const say=(en,nl,fr)=>result.textContent=({en,nl,fr})[document.documentElement.lang]||en;
 function validate(raw){if(!raw||raw.version!==1||!/^#[0-9a-f]{6}$/i.test(raw.color)||!Number.isFinite(raw.glow)||!Number.isFinite(raw.size)||!['plus','dot','ring','none'].includes(raw.cross)||!Array.isArray(raw.visible)||!raw.visible.every(x=>ids.includes(x)))throw Error('invalid');const pos={};for(const id of ids){const p=raw.positions?.[id];if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw Error('invalid');pos[id]=p.map(x=>clamp(x,8,92));}return {version:1,color:raw.color,glow:clamp(raw.glow,0,100),cross:raw.cross,size:clamp(raw.size,12,48),positions:pos,visible:[...new Set(raw.visible)]};}
 function render(){stage.style.setProperty('--studio-accent',state.color);stage.style.setProperty('--studio-glow',state.glow/100);stage.style.setProperty('--cross-size',state.size+'px');document.querySelector('#studio-crosshair').dataset.shape=state.cross;color.value=state.color;glow.value=state.glow;cross.value=state.cross;size.value=state.size;
 for(const id of ids){const el=stage.querySelector('[data-widget="'+id+'"]');el.hidden=!state.visible.includes(id);el.style.left=state.positions[id][0]+'%';el.style.top=state.positions[id][1]+'%';document.querySelector('[data-studio-module="'+id+'"]').checked=!el.hidden;}}
 try{const saved=localStorage.getItem('ignite-studio-v1');if(saved)state=validate(JSON.parse(saved));}catch{}render();
 [color,glow,cross,size].forEach(el=>el.addEventListener('input',()=>{state.color=color.value;state.glow=+glow.value;state.cross=cross.value;state.size=+size.value;render();}));
 document.querySelectorAll('[data-studio-module]').forEach(el=>el.addEventListener('change',()=>{state.visible=ids.filter(id=>document.querySelector('[data-studio-module="'+id+'"]').checked);render();}));
 for(const el of stage.querySelectorAll('[data-widget]')){const id=el.dataset.widget;let drag=null;el.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;drag={pid:e.pointerId,x:e.clientX,y:e.clientY,start:[...state.positions[id]]};el.setPointerCapture(e.pointerId);});el.addEventListener('pointermove',e=>{if(!drag||drag.pid!==e.pointerId)return;const r=stage.getBoundingClientRect();const padX=Math.min(49,el.offsetWidth/r.width*50+1),padY=Math.min(49,el.offsetHeight/r.height*50+1);state.positions[id]=[clamp(drag.start[0]+(e.clientX-drag.x)/r.width*100,padX,100-padX),clamp(drag.start[1]+(e.clientY-drag.y)/r.height*100,padY,100-padY)];render();});for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>drag=null);el.addEventListener('keydown',e=>{if(e.target!==el)return;const d={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(d){e.preventDefault();state.positions[id]=state.positions[id].map((x,i)=>clamp(x+d[i],8,92));render();}});}
 const keys=[...stage.querySelectorAll('[data-key]')];stage.addEventListener('keydown',e=>{const b=keys.find(k=>k.dataset.key===e.key.toLowerCase());if(b){e.preventDefault();b.classList.add('pressed');}});stage.addEventListener('keyup',e=>{keys.find(k=>k.dataset.key===e.key.toLowerCase())?.classList.remove('pressed');});stage.addEventListener('focusout',()=>keys.forEach(k=>k.classList.remove('pressed')));keys.forEach(k=>{k.addEventListener('pointerdown',()=>k.classList.add('pressed'));for(const ev of ['pointerup','pointerleave','pointercancel'])k.addEventListener(ev,()=>k.classList.remove('pressed'));});
 const clickTimes=[];stage.addEventListener('click',()=>{const now=Date.now();clickTimes.push(now);document.querySelector('#studio-cps').textContent=clickTimes.filter(x=>now-x<1000).length;});setInterval(()=>{const now=Date.now();while(clickTimes.length&&now-clickTimes[0]>=1000)clickTimes.shift();document.querySelector('#studio-cps').textContent=clickTimes.length;},250);
 document.querySelector('#studio-reset').addEventListener('click',()=>{state=defaults();render();});document.querySelector('#studio-save').addEventListener('click',()=>{try{localStorage.setItem('ignite-studio-v1',JSON.stringify(state));say('Saved on this device.','Op dit apparaat opgeslagen.','Enregistré sur cet appareil.');}catch{say('Storage unavailable.','Opslag niet beschikbaar.','Stockage indisponible.');}});document.querySelector('#studio-export').addEventListener('click',()=>{code.value=JSON.stringify(state);say('Code ready.','Code klaar.','Code prêt.');});document.querySelector('#studio-import').addEventListener('click',()=>{try{state=validate(JSON.parse(code.value));render();say('Layout imported.','Layout geïmporteerd.','Disposition importée.');}catch{say('Invalid layout code.','Ongeldige layoutcode.','Code invalide.');}});document.querySelector('#studio-copy').addEventListener('click',async()=>{if(!code.value)code.value=JSON.stringify(state);try{await navigator.clipboard.writeText(code.value);say('Copied.','Gekopieerd.','Copié.');}catch{code.select();say('Select and copy the code.','Selecteer en kopieer de code.','Sélectionnez et copiez le code.');}});document.querySelectorAll('[data-studio-preset]').forEach(b=>b.addEventListener('click',()=>{state=defaults();if(b.dataset.studioPreset==='frost'){state.color='#78d9ff';state.cross='ring';}if(b.dataset.studioPreset==='minimal'){state.color='#eeeeee';state.glow=0;state.cross='dot';state.visible=['fps','keys'];}render();}));
})();

(()=>{const select=document.querySelector('#overdrive-preset');if(!select)return;const presets={Competitive:[6,5,'—'],Balanced:[10,8,'—'],Visual:[16,10,'—'],Turbo:[4,5,'2'], 'Low power':[6,5,'1']};function refresh(){const [distance,simulation,particles]=presets[select.value];document.querySelector('#overdrive-mode').textContent=select.value;document.querySelector('#overdrive-distance').textContent=distance;document.querySelector('#overdrive-simulation').textContent=simulation;document.querySelector('#overdrive-particles').textContent=particles;}select.addEventListener('change',refresh);refresh();})();

document.querySelectorAll('[data-gallery-preset]').forEach(a=>a.addEventListener('click',()=>document.querySelector('[data-studio-preset="'+a.dataset.galleryPreset+'"]')?.click()));

(()=>{const input=document.querySelector('#bench-input'),results=document.querySelector('#bench-results'),status=document.querySelector('#bench-status');if(!input)return;
 const lang=document.documentElement;const say=(e,n,f)=>({en:e,nl:n,fr:f}[lang.lang]||e);
 let rows=[];const baseline=document.querySelector('#bench-base');
 function updateBaseline(){if(!baseline)return;baseline.replaceChildren();if(!rows.length){let o=document.createElement('option');o.textContent=say('Load a report','Laad een rapport','Chargez un rapport');baseline.append(o);baseline.disabled=true;return;}baseline.disabled=false;rows.forEach((r,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=r.name;baseline.append(o);});let current=rows.findIndex(r=>r.name.toLowerCase()==='current');baseline.value=String(Math.max(0,current));}
 function parse(){
   rows=[];const re=/^([A-Za-z0-9 _-]{1,35}): (\d+(?:\.\d+)?) FPS, (\d+(?:\.\d+)?) 1% low, p95 (\d+(?:\.\d+)?)ms, p99 (\d+(?:\.\d+)?)ms; view (\d+), cap (\d+), VSync (true|false); (\d+)x(\d+)$/;
   if(!input.value.startsWith('PVPSE frame benchmark'))return false;
   for(const line of input.value.split(/\r?\n/).slice(0,100)){
     const m=line.trim().match(re);if(!m)continue;
     const r={name:m[1],fps:Number(m[2]),low:Number(m[3]),p95:Number(m[4]),p99:Number(m[5]),view:Number(m[6]),cap:Number(m[7]),vsync:m[8],resolution:m[9]+'×'+m[10]};
     if(![r.fps,r.low,r.p95,r.p99].every(n=>Number.isFinite(n)&&n>=0&&n<=100000)||r.fps===0||rows.length>=12)continue;
     rows.push(r);
   }return rows.length>0;
 }
 function render(){
   results.replaceChildren();if(!rows.length){results.textContent=say('No measurements loaded.','Geen metingen geladen.','Aucune mesure chargée.');return;}
   const max=Math.max(...rows.map(r=>Math.max(r.fps,r.low))),base=rows[Number(baseline?.value??0)]||rows[0];
   const summary=document.createElement('div');summary.className='bench-summary';const best=rows.reduce((a,b)=>a.low>=b.low?a:b);const headline=document.createElement('strong');headline.textContent=best.name+' · '+best.low.toFixed(1)+' FPS';const desc=document.createElement('p');desc.textContent=say('Highest measured 1% low in this report','Hoogste gemeten 1% low in dit rapport','Meilleur 1% low mesuré de ce rapport');summary.append(headline,desc);results.append(summary);
   const sort=document.querySelector('#bench-sort')?.value||'original';
   const sorted=[...rows];if(sort==='fps'||sort==='low')sorted.sort((a,b)=>b[sort]-a[sort]);else if(sort==='p99')sorted.sort((a,b)=>a.p99-b.p99);
   for(const r of sorted){
      const card=document.createElement('article');card.className='bench-result';const h=document.createElement('h3'),name=document.createElement('span'),value=document.createElement('strong');name.textContent=r.name;value.textContent=r.fps.toFixed(1)+' FPS';h.append(name,value);card.append(h);
      for(const [caption,metric,cls] of [['AVG',r.fps,'avg'],['1% LOW',r.low,'low']]){const line=document.createElement('div');line.className='bench-bar-row';const label=document.createElement('span');label.textContent=caption;const bar=document.createElement('div');bar.className='bench-track '+cls;const fill=document.createElement('i');fill.style.width=(100*metric/max)+'%';bar.append(fill);const num=document.createElement('b');num.textContent=metric.toFixed(1);line.append(label,bar,num);card.append(line);}
      const detail=document.createElement('p');detail.textContent='1% low: '+r.low.toFixed(1)+' FPS · p95: '+r.p95.toFixed(2)+' ms · p99: '+r.p99.toFixed(2)+' ms';card.append(detail);
      const settings=document.createElement('p');settings.textContent=say('View','Zichtafstand','Distance')+' '+r.view+' · '+say('FPS cap','FPS-limiet','Limite FPS')+' '+r.cap+' · VSync '+r.vsync+' · '+r.resolution;card.append(settings);
      if(base&&r!==base&&r.cap===base.cap&&r.vsync===base.vsync&&r.resolution===base.resolution){const delta=document.createElement('p'),pct=(r.fps/base.fps-1)*100;delta.className='bench-delta';const lowPct=base.low>0?(r.low/base.low-1)*100:null;delta.textContent=(pct>=0?'+':'')+pct.toFixed(1)+'% FPS · '+(lowPct===null?'—':(lowPct>=0?'+':'')+lowPct.toFixed(1)+'% 1% low')+' · vs '+base.name;card.append(delta);}else if(r!==base){const warning=document.createElement('p');warning.className='bench-warning';warning.textContent=say('Different cap, resolution or VSync: no percentage comparison.','Andere limiet, resolutie of VSync: geen procentuele vergelijking.','Limite, résolution ou VSync différente : pas de comparaison en pourcentage.');card.append(warning);}
      results.append(card);
   }
 }
 document.querySelector('#bench-read').addEventListener('click',()=>{const valid=parse();updateBaseline();render();status.textContent=valid?say('Measured values loaded; scenes must be comparable.','Gemeten waarden geladen; scènes moeten vergelijkbaar zijn.','Mesures chargées ; les scènes doivent être comparables.'):say('Invalid report. Copy it from the in-game benchmark.','Ongeldig rapport. Kopieer het uit de benchmark in Minecraft.','Rapport invalide. Copiez le benchmark du jeu.');});
 const fileInput=document.querySelector('#bench-file');let fileGeneration=0;
 fileInput?.addEventListener('change',async()=>{const gen=++fileGeneration,file=fileInput.files?.[0];if(!file)return;if(file.size>16000){status.textContent=say('Report too large.','Rapport te groot.','Rapport trop volumineux.');return;}try{const value=await file.text();if(gen!==fileGeneration)return;input.value=value;document.querySelector('#bench-read').click();}catch{status.textContent=say('Unable to read file.','Kan bestand niet lezen.','Impossible de lire le fichier.');}});
 document.querySelector('#bench-sort')?.addEventListener('change',render);baseline?.addEventListener('change',render);
 document.querySelector('#bench-clear').addEventListener('click',()=>{fileGeneration++;if(fileInput)fileInput.value='';input.value='';rows=[];updateBaseline();status.textContent='';render();});
 document.querySelector('#language')?.addEventListener('change',()=>{if(rows.length)render();});
})();

/* Original local hero preview, mirroring the actual adaptive-profile settings. */
(()=>{
 const consoleEl=document.querySelector('#ignite-console');if(!consoleEl)return;
 const profiles={competitive:[6,5],balanced:[10,8],turbo:[4,5],visual:[16,10]};
 const quality={competitive:['Clean interface · fewer effects','Strakke interface · minder effecten','Interface épurée · moins d’effets'],balanced:['Soft glow · rounded interface','Zachte gloed · ronde interface','Lueur douce · interface arrondie'],turbo:['Minimal glow · reduced motion','Minimale gloed · minder beweging','Lueur minimale · animations réduites'],visual:['Rich glow · layered depth · smooth motion','Rijke gloed · diepte · vloeiende beweging','Lueur riche · profondeur · animations fluides']};
 const buttons=[...consoleEl.querySelectorAll('[data-console-profile]')];
 function apply(name){if(!Object.hasOwn(profiles,name))return;consoleEl.dataset.active=name;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.consoleProfile===name)));document.querySelector('#console-render').textContent=profiles[name][0];document.querySelector('#console-sim').textContent=profiles[name][1];const detail=document.querySelector('#console-quality');if(detail)detail.textContent=quality[name][{en:0,nl:1,fr:2}[document.documentElement.lang]||0];}
 buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.consoleProfile)));document.querySelector('#language')?.addEventListener('change',()=>apply(consoleEl.dataset.active||'balanced'));apply('balanced');
})();

/* Local SHA-256 verification; never upload or execute the selected file. */
(()=>{
 const input=document.querySelector('#jar-check'),out=document.querySelector('#jar-result');if(!input||!out)return;
 let generation=0;
 function say(en,nl,fr){return ({en,nl,fr})[document.documentElement.lang]||en;}
 function status(state,message){out.dataset.state=state;out.textContent=message;}
 input.addEventListener('change',async()=>{
   const current=++generation,file=input.files?.[0];if(!file){status('','');return;}
   if(file.size>64*1024*1024){status('error',say('File too large (64 MB maximum).','Bestand te groot (maximaal 64 MB).','Fichier trop volumineux (64 Mo maximum).'));return;}
   status('',say('Checking locally…','Lokaal controleren…','Vérification locale…'));
   try{const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());if(current!==generation)return;
      const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');const expected=document.querySelector('#expected-hash').textContent.trim();
      if(actual===expected)status('ok',say('Verified: matches the official 5.7.0 release.','Geverifieerd: komt overeen met de officiële 5.7.0-release.','Vérifié : correspond à la version officielle 5.7.0.'));
      else status('error',say('Mismatch: this is not the official 5.7.0 JAR.','Komt niet overeen met de officiële 5.7.0-JAR.','Ne correspond pas au JAR officiel 5.7.0.'));
   }catch{if(current===generation)status('error',say('Verification unavailable in this browser.','Verificatie niet beschikbaar in deze browser.','Vérification indisponible dans ce navigateur.'));}
 });
})();

/* Cross-platform, portable preferences — same schema as launcher 3.4. */
(()=>{
 const name=document.querySelector('#profile-name');if(!name)return;
 const $=id=>document.getElementById(id);
 const preset=$('profile-preset'),ram=$('profile-ram'),sound=$('profile-sound'),motion=$('profile-motion'),against=$('profile-against'),chart=$('profile-chart'),code=$('profile-code'),status=$('profile-result');
 const configs={Competitive:[6,5,120,false],Balanced:[10,8,120,false],Turbo:[4,5,240,false],'Low power':[6,5,60,false],'High refresh':[8,6,240,false],Visual:[16,10,60,false],Custom:[null,null,null,null]};
 const validName=n=>typeof n==='string'&&/^[A-Za-z0-9][A-Za-z0-9 _-]{0,23}$/.test(n.trim());
 const say=(en,nl,fr)=>({en,nl,fr})[document.documentElement.lang]||en;
 const label=v=>preset.querySelectorAll('option')[Object.keys(configs).indexOf(v)]?.textContent||v;
 function notice(t){status.textContent=t;const other=$('profile-transfer-result');if(other)other.textContent=t;}
 function current(){if(!validName(name.value))throw Error('name');return {format:'pvpse-profile',version:1,name:name.value.trim(),prefs:{profile:preset.value,ram:Number(ram.value),sound:sound.checked,motion:motion.checked}};}
 function validate(obj){const keys=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===k.slice().sort().join('|');if(!keys(obj,['format','version','name','prefs'])||obj.format!=='pvpse-profile'||obj.version!==1||!validName(obj.name)||!keys(obj.prefs,['profile','ram','sound','motion']))return false;let d=obj.prefs;return Object.hasOwn(configs,d.profile)&&[2,3,4,6,8].includes(d.ram)&&typeof d.sound==='boolean'&&typeof d.motion==='boolean';}
 function render(){
    chart.replaceChildren();let a=configs[preset.value],b=configs[against.value];
    let metrics=[[say('Render distance','Zichtafstand','Distance de rendu'),0,16],[say('Simulation distance','Simulatieafstand','Distance de simulation'),1,10],[say('FPS cap','FPS-limiet','Limite FPS'),2,240],[say('VSync','VSync','VSync'),3,1]];
    for(const [title,idx,max] of metrics){const card=document.createElement('article');card.className='profile-chart-row';const h=document.createElement('h3');h.textContent=title;card.append(h);
      const bars=document.createElement('div');bars.className='profile-bars';
      for(const [val,profile,alt] of [[a[idx],preset.value,false],[b[idx],against.value,true]]){const info=document.createElement('div');info.className='profile-bar-info';const n=document.createElement('span'),v=document.createElement('strong');n.textContent=label(profile);v.textContent=val===null?'—':idx===3?(val?'ON':'OFF'):String(val);info.append(n,v);bars.append(info);const track=document.createElement('div');track.className='profile-bar-track'+(alt?' alt':'');const fill=document.createElement('i');fill.style.width=(val===null?0:Number(val)*100/max)+'%';track.append(fill);bars.append(track);}
      card.append(bars);chart.append(card);
    }
 }
 function generate(){try{const data=current();code.value=JSON.stringify(data,null,2);notice(say('Profile ready.','Profiel klaar.','Profil prêt.'));return data;}catch{notice(say('Use 1–24 letters, numbers, spaces, underscores or hyphens.','Gebruik 1–24 letters, cijfers, spaties, underscores of streepjes.','Utilisez 1–24 lettres, chiffres, espaces, tirets ou underscores.'));name.focus();return null;}}
 $('profile-generate').addEventListener('click',generate);
 $('profile-export').addEventListener('click',()=>{const data=generate();if(!data)return;const url=URL.createObjectURL(new Blob([code.value],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=data.name.replaceAll(' ','-')+'.pvpse-profile.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);});
 $('profile-import').addEventListener('click',()=>{try{const data=JSON.parse(code.value);if(!validate(data))throw Error();name.value=data.name.trim();preset.value=data.prefs.profile;ram.value=String(data.prefs.ram);sound.checked=data.prefs.sound;motion.checked=data.prefs.motion;render();notice(say('Imported settings.','Instellingen geïmporteerd.','Réglages importés.'));}catch{notice(say('Invalid profile. No settings changed.','Ongeldig profiel. Geen instellingen gewijzigd.','Profil invalide. Aucun réglage modifié.'));}});
 $('profile-copy').addEventListener('click',async()=>{if(!generate())return;try{await navigator.clipboard.writeText(code.value);notice(say('Copied profile.','Profiel gekopieerd.','Profil copié.'));}catch{code.focus();code.select();notice(say('Select and copy the JSON.','Selecteer en kopieer de JSON.','Sélectionnez et copiez le JSON.'));}});
 $('profile-reset').addEventListener('click',()=>{name.value='My PVPSE';preset.value='Balanced';ram.value='4';sound.checked=false;motion.checked=true;against.value='Turbo';code.value='';notice('');render();});
 for(const el of [preset,against,$('language')])el.addEventListener('change',render);
 render();
})();
