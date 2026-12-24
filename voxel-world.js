/* Original, static voxel illustration. Redraws only when biome changes. */
(()=>{const canvas=document.querySelector('#voxel-world'),preview=document.querySelector('#voxel-preview');if(!canvas||!preview)return;const ctx=canvas.getContext('2d');if(!ctx)return;
const palettes={grove:{sky:['#122f39','#e1b575'],sun:'#ffe2a0',far:'#415d63',mid:'#3e6e60',ground:'#344e36',top:'#82b068',shade:'#213c2c',detail:'#acc17a',water:'#4b92a1'},canyon:{sky:['#432a51','#f4ac63'],sun:'#fff0af',far:'#875c72',mid:'#a76a52',ground:'#7d423a',top:'#d58b54',shade:'#512d37',detail:'#e5b16b',water:'#ad715c'},frost:{sky:['#25384f','#a5d6e0'],sun:'#eef9ff',far:'#526d8b',mid:'#708da1',ground:'#486779',top:'#b2d8d8',shade:'#354b69',detail:'#e4f6ed',water:'#679aaf'}};
const W=384,H=192;const shapes=[[15,14,12,15,17,13,11,8,7,9,13,10,12,15,14,11,9,6,9,12,11,14,16,14],[18,17,14,12,13,16,15,13,11,10,12,14,14,12,9,8,9,12,15,17,15,13,16,16]];
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function render(biome){const p=palettes[biome];const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,p.sky[0]);sky.addColorStop(1,p.sky[1]);rect(0,0,W,H,sky);
rect(272,24,43,43,p.sun);rect(267,32,53,27,p.sun);rect(280,19,27,53,p.sun);
for(let i=0;i<5;i++){const x=17+i*77;rect(x,19+(i%3)*10,32,4,'#ffffff28');rect(x+8,15+(i%3)*10,18,4,'#ffffff28')}
for(let j=0;j<2;j++){const v=shapes[j];for(let i=0;i<v.length;i++){const y=(j?86:44)+v[i]*4;rect(i*16,y,16,H-y,j?p.mid:p.far)}}
const heights=[19,18,17,17,16,18,18,20,20,19,17,16,16,17,19,18,17,18,20,21,19,18,17,17];for(let i=0;i<24;i++){let x=i*16,y=heights[i]*8-5;rect(x,y,16,H-y,p.ground);rect(x,y,16,5,p.top);rect(x,y+5,3,H-y-5,p.shade);for(let n=0;n<3;n++){let yy=y+10+n*10;if(yy<H)rect(x+((i*3+n*5)%10),yy,3,3,p.detail+'55')}}
for(const x of [36,100,330]){let i=Math.floor(x/16),y=heights[i]*8-5;if(biome==='canyon'){rect(x,y-26,7,26,p.mid);rect(x-9,y-21,10,6,p.detail);rect(x-9,y-29,5,12,p.detail)}else{rect(x,y-27,6,27,p.shade);rect(x-10,y-35,26,12,p.shade);rect(x-6,y-44,18,13,p.mid);rect(x-2,y-49,10,8,p.top);rect(x-8,y-35,15,4,p.top)}}
rect(125,155,40,4,p.water);rect(141,160,52,4,p.water);
for(let i=0;i<7;i++){const x=46+i*47,y=40+(i*19)%72;rect(x,y,2,2,p.sun)}
}
const buttons=[...document.querySelectorAll('[data-biome-choice]')];function choose(b){if(!Object.hasOwn(palettes,b))return;preview.dataset.biome=b;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.biomeChoice===b)));render(b)}buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.biomeChoice)));choose('grove');
})();