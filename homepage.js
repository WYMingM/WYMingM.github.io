const qs=(selector,root=document)=>root.querySelector(selector);
const all=s=>Array.from(document.querySelectorAll(s));
const menu=qs('.menu'),nav=qs('nav'),links=all('nav a');
function setMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
 qs('use',menu).setAttribute('href',open?'#close':'#burger');
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)});
const linked=links.map(a=>[a,qs(a.hash)]);
function highlight(){
 const pos=qs('header').offsetHeight+Math.min(115,window.innerHeight/5);
 let current=linked.filter(([,s])=>s.getBoundingClientRect().top<=pos).pop()?.[0] || links[0];
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=location.hash==='#background'&&qs('#background').getBoundingClientRect().top>0?links.at(-2):links.at(-1);
 for(const a of links)if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
let pending=false;
function onScroll(){if(!pending){pending=true;requestAnimationFrame(()=>{highlight();pending=false})}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);window.addEventListener('load',highlight);window.addEventListener('hashchange',highlight);highlight();
const box=qs('#filter'), input=qs('#keyword'), output=qs('#results'), papers=all('#publications .paper'), toggle=qs('.search-toggle');
function normalize(v){return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function filter(){
 const terms=normalize(input.value).split(/\s+/);
 let found=0;
 papers.forEach(p=>{const search=normalize(p.innerText+' '+p.textContent+' '+qs('.title',p).href);p.hidden=!terms.every(term=>search.includes(term));if(!p.hidden)found++});
 output.textContent=found?found+' of '+papers.length+' publications':'No publications found. Try a different keyword or year.';
}
function clearFilter(){input.value='';filter()}
function setSearch(open){
 box.hidden=!open;toggle.setAttribute('aria-expanded',String(open));qs('use',toggle).setAttribute('href',open?'#close':'#search');qs('span',toggle).textContent=open?'Close':'Search';
 if(open){filter();input.focus()}else{clearFilter()}
}
toggle.addEventListener('click',()=>setSearch(box.hidden));
input.addEventListener('input',filter);
input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setSearch(false);toggle.focus()}});
qs('#reset').addEventListener('click',()=>{clearFilter();input.focus()});
all('a[href^="#paper-"]').forEach(link=>link.addEventListener('click',()=>setSearch(false)));
const dialog=qs('dialog'), bib=qs('#bib'),copied=qs('#copied');
all('.cite-btn').forEach(button=>button.addEventListener('click',()=>{
 copied.textContent='';bib.value=qs('template',button.closest('article')).content.textContent;
 dialog.showModal();
}));
qs('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
qs('#copy').addEventListener('click',async()=>{
 const citation=bib.value;
 bib.focus({preventScroll:true});bib.select();
 let success=false;
 try{success=document.execCommand('copy')}catch{}
 if(success){copied.textContent='Copied.';return}
 copied.textContent='Selected for copying.';
 try{await navigator.clipboard.writeText(citation);if(bib.value===citation)copied.textContent='Copied.'}
 catch{if(bib.value===citation)copied.textContent='Press Ctrl+C or ⌘C to copy.'}
});

// KdV two-soliton solution: u = 2 (log tau)_xx.
function drawWaves(){
 const target=document.querySelector('.waves');
 if (!target) return;
 const a=.98,b=.66,c=((a-b)/(a+b))**2;
 const pulse=(x,t)=>{
  const r=Math.exp(2*a*(x-4*a*a*t)-.5*Math.log(c));
  const s=Math.exp(2*b*(x-4*b*b*t)-.5*Math.log(c));
  const z=1+r+s+c*r*s;
  return 8*((a*a*r+b*b*s+(a+b)**2*c*r*s)/z-((a*r+b*s+(a+b)*c*r*s)/z)**2);
 };
 for(let i=0;i<50;i++){
  const k=i/49, t=-1.24+k*2.35, points=[];
  for(let u=-20;u<=1100;u+=3){
   const y=223+103*k-pulse((u-530)/62,t)*93+.004*(u-500)*k;
   points.push(u+','+y.toFixed(1));
  }
  const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
  line.setAttribute('points',points.join(' '));
  target.appendChild(line);
 }
}
drawWaves();
