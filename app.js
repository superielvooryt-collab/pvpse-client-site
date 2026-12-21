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
  filterButtons.forEach(btn=>btn.addEventListener('click',()=>{filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));document.querySelectorAll('[data-category]').forEach(card=>{card.hidden=btn.dataset.filter!=='all' && card.dataset.category!==btn.dataset.filter;});}));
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
  const values={Competitive:[6,5,120,"OFF"],Balanced:[10,8,120,"OFF"],Visual:[16,10,60,"ON"]};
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
