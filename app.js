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
  const frame=document.querySelector('.ember-frame');
  if(frame){frame.addEventListener('pointermove',ev=>{if(!root.classList.contains('motion-full')||reduced.matches||ev.pointerType!=='mouse')return; const r=frame.getBoundingClientRect();const x=(ev.clientX-r.left)/r.width-.5;const y=(ev.clientY-r.top)/r.height-.5;frame.style.transform='rotateY('+x*14+'deg) rotateX('+(-y*14)+'deg)';});frame.addEventListener('pointerleave',()=>frame.style.transform='');motion.addEventListener('change',()=>frame.style.transform='');}
  if('IntersectionObserver' in window && !reduced.matches && motion.value!=='quiet'){const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('show');obs.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pending');obs.observe(el);}});}
})();
