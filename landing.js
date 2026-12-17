"use strict";
{
const F0=new URLSearchParams(location.hash.slice(1));
if(F0.has('access')||F0.has('email-sign-in')){location.replace('https://app.prahaasnukala.com/sign-in'+location.hash)}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
// TX homeowners. FilingFocus submission dates and company impacts, checked against TDI.
const F=[
 {c:'Arbor Reciprocal Exchange Company',id:'PERR-135155548',req:10.5,f:'Nov 16'},
 {c:'Allstate Indemnity Company',id:'ALSE-135173519',req:9.7,f:'Nov 24'},
 {c:'Allstate Insurance Company',id:'ALSE-135174429',req:3.2,f:'Nov 24'}];
const avg=F.reduce((sum,x)=>sum+x.req,0)/F.length;
const source=x=>`<a class="chip" target="_blank" rel="noopener noreferrer" href="https://data.texas.gov/resource/ittv-5xew.json?serff_id=${x.id}">${x.id} ↗</a>`;
document.getElementById('sources').innerHTML=F.map(source).join('');
document.getElementById('filing-rows').innerHTML=F.map(x=>
 `<tr class="step-in"><td>${x.c}</td><td class="n">+${x.req.toFixed(1)}%</td><td class="n">${x.f}</td></tr>`).join('');
const fb=document.getElementById('fbody'),dots=[...document.querySelectorAll('#fdots i')];let fi=0;
function show(i){const x=F[i];fb.innerHTML=`<div><div class="who2">${x.c}</div><div class="meta">${x.id} · Texas · Homeowners</div></div>
<div class="big"><b>+${x.req.toFixed(1)}%</b><span>filed change</span></div>
<div class="cmp"><div><span>Filed</span><span class="track"><i data-w="${x.req/16*100}"></i></span><span class="n">+${x.req.toFixed(1)}%</span></div>
<div><span>Group avg</span><span class="track ap"><i data-w="${avg/16*100}"></i></span><span class="n">+${avg.toFixed(1)}%</span></div></div>
<div class="tl"><span>Filed<b>${x.f}, 2026</b></span><span>Texas Department of Insurance<b>${source(x)}</b></span></div>`;
 fb.querySelectorAll('[data-w]').forEach(el=>{el.style.width=el.dataset.w+'%'});
 dots.forEach((d,k)=>d.classList.toggle('on',k===i));document.getElementById('fn').textContent=(i+1)+' of 3'}
show(0);if(!RM)setInterval(()=>{if(!document.hidden){fi=(fi+1)%3;show(fi)}},6500);

const fmt=n=>Math.round(n).toLocaleString('en-US');
function count(el){const t=+el.dataset.n;if(RM){el.textContent=fmt(t);return}const t0=performance.now();
 const f=now=>{const p=Math.min(1,(now-t0)/1400),e=1-(1-p)**3;el.textContent=fmt(t*e);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

const sleep=ms=>new Promise(res=>setTimeout(res,RM?0:ms));
async function chat(){const Q='Which of these three Texas homeowners filings had the largest increase?';
 const qt=document.getElementById('qt'),think=document.getElementById('think'),ans=document.getElementById('ans');
 if(RM){qt.textContent=Q}else{for(let i=1;i<=Q.length;i++){qt.textContent=Q.slice(0,i);await sleep(24)}}
 document.getElementById('caret').remove();think.hidden=false;await sleep(1100);think.hidden=true;ans.hidden=false;
 for(const el of ans.querySelectorAll('.step-in')){await sleep(40);el.classList.add('on');await sleep(260)}}

const ANS=[
 {k:/book|renewal|dislocation|9\.8/i,t:'In the sample book, a <b>+9.8%</b> base change adds about <b>$1.9M</b> in premium. <a href="#dislocation">Try a different rate change</a>.',src:[]},
 {k:/allstate|alse-/i,t:'On November 24, 2026, Allstate Indemnity Company filed a <b>+9.7%</b> change and Allstate Insurance Company filed <b>+3.2%</b>. Both filings cover Texas condominium homeowners.',src:F.slice(1)},
 {k:/arbor|perr-|largest/i,t:'Arbor Reciprocal Exchange Company filed a <b>+10.5%</b> change for its Texas Homeowners Program on November 16, 2026.',src:[F[0]]},
 {k:/[\s\S]/,t:'This demo covers the three filings above and a sample book. <a href="https://app.prahaasnukala.com/sign-in">Sign in</a> to research other questions.',src:[]}];
const more=document.getElementById('more'),askq=document.getElementById('askq');
async function ask(q){q=q.trim();if(!q)return;askq.value='';const a=ANS.find(x=>x.k.test(q));
 const esc=t=>t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const w=document.createElement('div');w.innerHTML=`<div class="q"><span class="lab who">You</span><span class="t">${esc(q)}</span></div><div class="a"><span class="lab who accent">Filing</span><div class="grow"><div class="think"><i></i><i></i><i></i></div><div class="body" hidden><p class="lead step-in">${a.t}</p>${a.src.length?`<div class="src step-in">${a.src.map(source).join('')}</div>`:''}</div></div></div>`;
 more.appendChild(w);await sleep(900);w.querySelector('.think').remove();const b=w.querySelector('.body');b.hidden=false;
 for(const el of b.querySelectorAll('.step-in')){await sleep(40);el.classList.add('on');await sleep(220)}}
document.getElementById('askf').addEventListener('submit',e=>{e.preventDefault();ask(askq.value)});
document.getElementById('sugs').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')ask(e.target.textContent)});

const L=['< 0%','0–5%','5–10%','10–15%','15–20%','20–25%','> 25%'],ED=[-1e9,0,5,10,15,20,25,1e9];
const cols=document.getElementById('cols'),ax=document.getElementById('ax');
cols.innerHTML=L.map((_, k)=>`<div class="col${k>=4&&k<6?' hi':''}${k===6?' top':''}"></div>`).join('');
const cdf=(x,m,sd)=>{const z=(x-m)/(sd*Math.SQRT2),t=1/(1+.3275911*Math.abs(z)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return .5*(1+(z<0?-y:y))};
let shown=false;
function draw(rate,anim){const p=L.map((_, k)=>cdf(ED[k+1],rate,4.6)-cdf(ED[k],rate,4.6));
 [...cols.children].forEach((c,k)=>{const n=Math.round(p[k]*360),cur=c.children.length;
  if(n>cur){for(let j=cur;j<n;j++){const d=document.createElement('i');if(anim){d.className='pop';d.style.animationDelay=(k*90+(j-cur)*3)+'ms'}c.appendChild(d)}}
  else for(let j=cur;j>n;j--)c.lastElementChild.remove()});
 ax.innerHTML=L.map((l,k)=>`<div>${l}<b>${Math.round(p[k]*100)}%</b></div>`).join('');
 const over=(p[4]+p[5]+p[6])*4200;document.getElementById('k1').textContent=fmt(over);
 document.getElementById('k2').textContent='+$'+(rate*0.194).toFixed(1)+'M';document.getElementById('ro').textContent='+'+rate.toFixed(1)+'%'}
const rate=document.getElementById('rate');rate.addEventListener('input',()=>draw(+rate.value,false));

const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const t=e.target;t.classList.add('on');io.unobserve(t);
 t.querySelectorAll('[data-n]').forEach(count);
 if(t.id==='chat')chat();
 if(t.id==='dcard'&&!shown){shown=true;draw(+rate.value,!RM)}}},{threshold:.25});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
}
