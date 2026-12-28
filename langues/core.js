"use strict";
// Socle commun : sauvegarde (compte + appareil), répétition espacée, audio, Claude.
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),DAY=864e5;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const use=async n=>{try{return window.claude?.use?await window.claude.use(n):null}catch{return null}};

const Store=(()=>{
  const mem={},dirty=new Set(),writable=new Set();let db=null,uid=null,busy=false,timer=0,onchange=()=>{},state='local',ns='';
  const lk=n=>ns+':'+n;
  const local=n=>{try{return JSON.parse(localStorage.getItem(lk(n)))}catch{return null}};
  const keep=n=>{try{localStorage.setItem(lk(n),JSON.stringify(mem[n]))}catch{}};
  // Fusion entre appareils : par carte / note la plus récente, par jour le maximum.
  function merge(a,b){
    if(!b)return a;if(!a)return b;
    const [o,n]=(a.t||0)>=(b.t||0)?[b,a]:[a,b],r={...o,...n};
    const reset=Math.max(a.reset||0,b.reset||0);r.reset=reset;
    r.cards={};for(const s of[o,n])for(const k in s.cards||{}){const c=s.cards[k];if(c.l>=reset&&(!r.cards[k]||c.l>=r.cards[k].l))r.cards[k]=c}
    r.days={};for(const s of[a,b])for(const k in s.days||{}){const p=r.days[k]||[0,0],d=s.days[k];r.days[k]=d[0]>=p[0]?d:p}
    r.notes={};for(const s of[o,n])for(const k in s.notes||{})if(!r.notes[k]||s.notes[k].t>=r.notes[k].t)r.notes[k]=s.notes[k];
    const ex=new Map();for(const s of[o,n])for(const x of s.extra||[])ex.set(x.w,x);r.extra=[...ex.values()];
    return r}
  async function flush(){
    if(!db||busy)return;busy=true;
    try{for(const n of[...dirty]){if(!writable.has(n))continue;dirty.delete(n);
      try{await db.doc(`data/users/${uid}/${n}`).set(JSON.parse(JSON.stringify(mem[n])));state='sync'}
      catch{dirty.add(n);state='wait'}}}finally{busy=false;onchange(state)}
    if([...dirty].some(n=>writable.has(n)))timer=setTimeout(flush,state==='wait'?20000:1500)}
  return{
    open(space,names,blank,cb){ns=space;onchange=cb;for(const n of names)mem[n]=merge(blank(n),local(n));
      (async()=>{const[d,u]=await Promise.all([use('db'),use('user')]);if(!d||!u)return;
        uid=await u.id().catch(()=>null);if(!uid)return;db=d;
        for(const n of names){try{const s=await d.doc(`data/users/${uid}/${n}`).get();
          if(s.exists){mem[n]=merge(mem[n],JSON.parse(JSON.stringify(s.data())));keep(n)}
          if(s.metadata?.fromCache)continue;
          writable.add(n);if(mem[n].t)dirty.add(n)}catch{}}
        state=writable.size?'sync':'local';onchange(state,true);flush()})()},
    get:n=>mem[n],
    // Sauvegarde à copier d'un appareil ou d'une version à l'autre
    dump:()=>JSON.stringify({v:1,ns,d:mem}),
    load(txt){let o;try{o=JSON.parse(txt)}catch{return false}if(o?.ns!==ns||typeof o.d!=='object')return false;const N=x=>Number(x)||0,mp=(x,fn)=>Object.fromEntries(Object.entries(x||{}).slice(0,5000).map(([k,v])=>[k,fn(v)]));
      for(const n in mem){const a=o.d[n];if(!a)continue;const c={t:N(a.t),k:N(a.k),placed:N(a.placed),reset:N(a.reset),cards:mp(a.cards,x=>({s:N(x.s),d:N(x.d),l:N(x.l),n:N(x.n),x:N(x.x)})),days:mp(a.days,x=>[N(x[0]),N(x[1])]),notes:mp(a.notes,x=>({v:String(x.v||''),t:N(x.t)})),extra:(a.extra||[]).map(x=>({w:String(x.w),fr:String(x.fr),ex:String(x.ex),exfr:String(x.exfr),b:N(x.b)})),th:typeof a.th==='object'?mp(a.th,N):N(a.th)};for(const k of['seen','read','m','dia'])if(a[k])c[k]=mp(a[k],N);
        mem[n]=merge(mem[n],c);keep(n);dirty.add(n)}flush();return true},
    save(n){mem[n].t=Date.now();keep(n);dirty.add(n);clearTimeout(timer);timer=setTimeout(flush,1200)},
    get state(){return state}}
})();
addEventListener('visibilitychange',()=>{});

// Répétition espacée. s = intervalle en jours, d = échéance, l = dernière fois, n = réussites, x = erreurs
function review(cards,id,ok,ease=1){
  const now=Date.now(),c=cards[id]||{s:0,n:0,x:0};let s=c.s;
  if(ok){const late=c.l?clamp((now-c.l)/DAY/Math.max(s,.01),.3,2):1;
    s=s<.5?(ease>1.3&&!c.n?4:1):s*(1+1.3*ease*late)}
  else s=s>8?1:.007;
  s=clamp(s,.007,365);
  cards[id]={s:+s.toFixed(3),d:Math.round(now+s*DAY*(.95+Math.random()*.1)),l:now,n:c.n+(ok?1:0),x:c.x+(ok?0:1)}}
function tally(st,ok){const k=today(),d=st.days[k]||[0,0];st.days[k]=[d[0]+1,d[1]+(ok?1:0)]}
const due=(cards,pre='')=>Object.keys(cards).filter(k=>k.startsWith(pre)&&cards[k].d<=Date.now()).sort((a,b)=>cards[a].d-cards[b].d);
const week=st=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{l:(typeof LG!=='undefined'&&LG==='en'?'smtwtfs':'dlmmjvs')[d.getDay()],v:(st.days[today(d)]||[0])[0]}});
const weekBars=st=>{const w=week(st),m=Math.max(20,...w.map(x=>x.v));return`<div class="week" role="img" aria-label="Exercices des 7 derniers jours : ${w.map(x=>x.v).join(', ')}">${w.map(x=>`<div><b>${x.v||''}</b><i style="height:${Math.max(3,x.v/m*76)}px"></i><span>${x.l}</span></div>`).join('')}</div>`};

// Claude dans la page
let sampleFn=null;const aiReady=use('sample').then(f=>{sampleFn=f;return!!f});
async function ask(input,o={}){
  if(!sampleFn)throw{message:"Claude n'est pas accessible ici. Ouvre l'appli depuis Claude, connecté à ton compte."};
  try{return(await sampleFn(input,{modelTier:'default',...o})).text}
  catch(e){throw{message:e?.code==='rate_limited'?'Trop de demandes pour le moment. Réessaie dans quelques minutes.':e?.code==='not_granted'?"L'accès à Claude n'a pas été autorisé pour cette page.":"Claude n'a pas répondu. Réessaie."}}}
function pickJSON(t){const i=t.search(/[\[{]/),j=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));return JSON.parse(t.slice(i,j+1))}

// Mise en forme minimale et sûre des réponses de Claude
const tx=s=>esc(s).replace(/([≈<>]|&lt;|&gt;) (?=\d)/g,'$1\u00a0').replace(/([A-Za-zΑ-Ωα-ω])_([A-Za-zé0-9Α-Ωα-ω]+)/g,'$1<sub>$2</sub>');
const md=t=>tx(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#+ (.+)$/gm,'<b>$1</b>').replace(/^[-*] /gm,'• ').replace(/\n/g,'<br>');

const acts={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)acts[b.dataset.a]?.(b.dataset.v,b)});

// Flamme : jours d'affilée où l'objectif est atteint. Tout se recalcule depuis le journal, donc identique sur chaque appareil.
// L'objectif part de 10 exercices, monte quand tu tiens le rythme avec au moins 75 % de réussite, baisse sinon.
// 7 jours d'affilée donnent un joker (2 au maximum), qui protège la flamme un jour manqué.
function flameOf(lists,now=new Date()){
  const days={};for(const l of lists)for(const k in l){const d=days[k]||(days[k]=[0,0]);d[0]+=l[k][0];d[1]+=l[k][1]}
  const T=today(now),first=Object.keys(days).sort()[0];let n=0,best=0,jok=0,goal=10,frozen=false;
  const r=()=>({n,best,jok,goal,did:(days[T]||[0])[0],frozen});
  if(!first||first>T)return{...r(),done:false};
  const[y,m,d]=first.split('-').map(Number);
  for(let c=new Date(y,m-1,d,12);;c.setDate(c.getDate()+1)){
    const k=today(c),x=days[k]||[0,0],ok=x[0]>=goal;
    if(k===T){const g=goal;if(ok){n++;if(n%7===0)jok=Math.min(2,jok+1)}best=Math.max(best,n);return{...r(),goal:g,done:ok}}
    if(ok){n++;best=Math.max(best,n);frozen=false;if(n%7===0)jok=Math.min(2,jok+1);
      const acc=x[1]/x[0];if(acc<.55)goal=Math.max(6,goal-2);else if(n%4===0&&acc>=.75)goal=Math.min(30,goal+2)}
    else{if(jok>0&&n>0){jok--;frozen=true}else{n=0;frozen=false;if(k>first)goal=Math.max(6,goal-2)}}}}
const flameSVG=(on,w=34)=>`<svg width="${w}" viewBox="0 0 48 58" aria-hidden="true"><path d="M25 2C28 14 43 21 43 37A19 19 0 0 1 5 37C5 27 11 23 13 14 18 17 20 20 20 24 25 19 27 11 25 2Z" fill="${on?'var(--fl,#ffd23e)':'none'}" stroke="${on?'none':'currentColor'}" stroke-width="3"/>${on?'<path d="M25 28C26 35 33 37 33 44A9 9 0 0 1 15 44C15 38 20 37 20 32 23 33 25 31 25 28Z" fill="var(--fl2,#fff)"/>':''}</svg>`;
const jours=n=>n+(n>1?' jours':' jour');
function flameBar(F){const left=F.goal-F.did;return`<div class="flame" role="group" aria-label="Flamme : ${jours(F.n)}">${flameSVG(F.done)}<b>${F.n}</b><span>${F.done?'Objectif du jour atteint':`${F.did}/${F.goal} exercices aujourd'hui`}<i><u style="width:${Math.min(100,F.did/F.goal*100)}%"></u></i></span></div>`}
function flameInfo(F){return`<section class="box"><h2>${F.n?`Flamme de ${jours(F.n)}`:'Allume ta flamme'}</h2><p>${F.done?`C'est fait pour aujourd'hui.`:F.n?`Encore ${Math.max(0,F.goal-F.did)} exercices pour la garder.`:`Fais ${Math.max(0,F.goal-F.did)} exercices aujourd'hui.`} Record : ${jours(F.best)}. Jokers : ${F.jok}/2.</p><p class="mute">L'objectif suit ton rythme et tes réussites, entre 6 et 30 exercices. Un joker se gagne tous les 7 jours et protège un jour manqué.</p></section>`}

const backupHTML=()=>`<section class="box"><h2>Sauvegarde</h2><p class="mute">Copie tes progrès pour les garder en lieu sûr ou les passer d'une version de l'appli à l'autre.</p><button class="btn alt" data-a="backup">Copier mes progrès</button><textarea id="bk" rows="2" aria-label="Sauvegarde à restaurer" placeholder="Colle ici une sauvegarde"></textarea><button class="btn alt" data-a="restore">Restaurer</button><p id="bkmsg" role="status"></p></section>`;
acts.backup=async()=>{const t=Store.dump(),m=$('#bkmsg');try{await navigator.clipboard.writeText(t);m.textContent='Copié. Colle ce texte dans une note ou un message à toi-même.'}catch{$('#bk').value=t;$('#bk').select();m.textContent='Copie le texte sélectionné ci-dessus.'}};
acts.restore=()=>{const ok=Store.load($('#bk').value.trim());if(ok)draw();const m=$('#bkmsg');m.textContent=ok?'Progrès restaurés et réunis avec ceux de cet appareil.':"Ce texte n'est pas une sauvegarde de cette appli."};

// Hors de Claude (appli installée), on copie la demande pour la coller dans une conversation
const inClaude=()=>!!window.claude?.use;
async function toClaude(out,prompt){try{await navigator.clipboard.writeText(prompt);out.innerHTML='<p>Demande copiée. <a class="link" href="https://claude.ai/new" target="_blank" rel="noopener">Ouvre Claude</a> et colle-la.</p>'}catch{out.innerHTML='<textarea rows="4" readonly aria-label="Demande à copier"></textarea>';out.firstChild.value=prompt;out.firstChild.select()}}
