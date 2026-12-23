/* Original synthetic terrain demo. It does not read or connect to a Minecraft world. */
(()=> {
 const canvas=document.querySelector('#terrain-canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const $=id=>document.getElementById(id);
 const W=192,H=192,source=document.createElement('canvas');source.width=W;source.height=H;
 const sc=source.getContext('2d'),img=sc.createImageData(W,H);
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const rnd=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
 const smooth=t=>t*t*(3-2*t);
 function noise(x,z,scale){x/=scale;z/=scale;const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);return (rnd(i,j)*(1-u)+rnd(i+1,j)*u)*(1-v)+(rnd(i,j+1)*(1-u)+rnd(i+1,j+1)*u)*v}
 function elevation(x,z){return .58*noise(x,z,60)+.26*noise(x,z,22)+.12*noise(x,z,8)+.04*noise(x,z,2)}
 const river=z=>W*.5+Math.sin(z/31)*32+Math.sin(z/10)*7;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const h=elevation(x,y),d=Math.abs(x-river(y)),shade=clamp(1+(h-elevation(x-1,y)+h-elevation(x,y-1))*5,.72,1.22);
  let c=d<6?[36,98,148]:d<9?[102,156,163]:d<12?[187,164,113]:h>.68?[151,146,132]:h>.59?[100,119,82]:noise(x+120,y,9)>.52?[37,87,52]:[94,137,68];
  if(d>=12&&h<.59&&rnd(x,y)>.88)c=[42,91,52];
  const i=(y*W+x)*4;for(let j=0;j<3;j++)img.data[i+j]=Math.round(clamp(c[j]*shade,0,255));img.data[i+3]=255;
 }
 sc.putImageData(img,0,0);
 const points=[{x:68,y:67,name:'Base',category:'Base',color:'#ffd05a'},{x:127,y:126,name:'Portal',category:'Portal',color:'#cf8aff'},{x:51,y:141,name:'Mine',category:'Resource',color:'#7ee3ec'}];
 let angle=0,zoom=1,category='All',detail=true,tip=0;
 const lang=()=>document.documentElement.lang;
 const words={en:['Use terrain relief to see hills more clearly.','Your map stays local: loaded terrain only.','Keep VSync off when comparing FPS.'],nl:['Gebruik terreinschaduw om heuvels beter te zien.','Je kaart blijft lokaal: alleen geladen terrein.','Houd VSync uit bij FPS-vergelijkingen.'],fr:['Le relief rend les collines plus lisibles.','Carte locale : terrain chargé uniquement.','Désactivez VSync pour comparer les FPS.']};
 function render(){
  const size=canvas.width;ctx.fillStyle='#101922';ctx.fillRect(0,0,size,size);
  ctx.save();ctx.translate(size/2,size/2);ctx.rotate(angle*Math.PI/180);ctx.scale(size/W*zoom,size/H*zoom);ctx.translate(-W/2,-H/2);ctx.imageSmoothingEnabled=false;
  if(detail)ctx.drawImage(source,0,0);else {const small=document.createElement('canvas');small.width=24;small.height=24;let c=small.getContext('2d');c.drawImage(source,0,0,24,24);ctx.drawImage(small,0,0,W,H)}
  ctx.restore();
  const project=(x,y)=>{const a=angle*Math.PI/180,dx=(x-W/2)*size/W*zoom,dy=(y-H/2)*size/H*zoom;return [size/2+dx*Math.cos(a)-dy*Math.sin(a),size/2+dx*Math.sin(a)+dy*Math.cos(a)]};
  for(let p of points){if(category!=='All'&&category!==p.category)continue;const [x,y]=project(p.x,p.y);if(x<12||y<12||x>size-12||y>size-12)continue;ctx.fillStyle='#15151c';ctx.fillRect(x-6,y-6,12,12);ctx.fillStyle=p.color;ctx.fillRect(x-4,y-4,8,8);ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#11161d';ctx.strokeText(p.name,x,y-10);ctx.fillText(p.name,x,y-10)}
  ctx.fillStyle='#111820';ctx.beginPath();ctx.arc(size/2,size/2,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(size/2,size/2-9);ctx.lineTo(size/2-6,size/2+6);ctx.lineTo(size/2,size/2+3);ctx.lineTo(size/2+6,size/2+6);ctx.closePath();ctx.fill();
  $('terrain-range').textContent=Math.round(128/zoom)+' m';
  $('terrain-heading').textContent=((angle%360)+360)%360+'°';
  $('terrain-count').textContent=String(points.filter(p=>category==='All'||p.category===category).length);
 }
 $('terrain-in').onclick=()=>{zoom=Math.min(3,zoom+.5);render()};$('terrain-out').onclick=()=>{zoom=Math.max(1,zoom-.5);render()};
 $('terrain-rotate').onclick=()=>{angle=(angle+45)%360;render()};$('terrain-north').onclick=()=>{angle=0;render()};
 $('terrain-category').onchange=e=>{category=e.target.value;render()};
 $('terrain-quality').onchange=e=>{detail=e.target.value==='high';render()};
 const drawTip=()=>{$('ember-tip').textContent=(words[lang()]||words.en)[tip]};
 $('ember-next').onclick=()=>{tip=(tip+1)%3;drawTip()};$('language')?.addEventListener('change',drawTip);
 drawTip();render();
})();
