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
// Clé personnelle, enregistrée seulement dans ce navigateur (jamais dans les sauvegardes ni dans le dépôt)
const aiKey=()=>{try{return JSON.parse(localStorage.getItem('cle-ia'))}catch{return null}};
const hasAI=()=>!!sampleFn||(!window.claude?.use&&!!aiKey()?.k);
const aiErr=(m,e)=>({message:typeof LG!=='undefined'&&LG==='en'?e:m});
async function askKey(input,{p,k}){
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),45000);let r;
  const gem=m=>fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{role:'user',parts:[{text:input}]}]})});
  try{
    if(p==='gemini'){r=await gem('gemini-3.5-flash-lite');if(r.status===404)r=await gem('gemini-4-hydrogen')}
    else r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:2000,messages:[{role:'user',content:input}]})});
  }catch{throw aiErr("Pas de réponse. Vérifie ta connexion Internet et réessaie.",'No answer. Check your Internet connection and try again.')}finally{clearTimeout(to)}
  if(!r.ok){const t=await r.text().catch(()=>'');
    if(r.status===401||r.status===403||/API key not valid|API_KEY_INVALID/i.test(t))throw aiErr('Clé refusée. Vérifie-la dans Progrès > Conversation avec une IA.','Key refused. Check it under Progress > AI conversation.');
    if(r.status===429)throw aiErr('Limite atteinte pour cette clé. Attends un peu, ou vérifie ton quota.','Limit reached for this key. Wait a little, or check your quota.');
    if(/credit balance/i.test(t))throw aiErr('Ton compte n’a plus de crédit.','Your account has no credit left.');
    throw aiErr(`Le service a répondu par une erreur (${r.status}). Réessaie.`,`The service returned an error (${r.status}). Try again.`)}
  const j=await r.json(),t=p==='gemini'?(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join(''):(j.content||[]).map(x=>x.text||'').join('');
  if(!t)throw aiErr('Réponse vide. Réessaie.','Empty answer. Try again.');return t}
async function ask(input,o={}){
  if(!sampleFn){const k=aiKey();if(k?.k&&!window.claude?.use){const t=await askKey(input,k);o.onText?.({text:t});return t}throw aiErr("Aucune IA n'est connectée. Ajoute une clé dans Progrès, ou ouvre l'appli depuis Claude.",'No AI is connected. Add a key under Progress, or open the app from Claude.')}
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

// --- Rappels. Dans l'appli installée : le navigateur réveille l'appli de temps en temps et vérifie la flamme.
// À heure fixe : un événement quotidien que la personne enregistre elle-même dans son agenda.
const TT=(fr,en)=>typeof LG!=='undefined'&&LG==='en'?en:fr;
const rapOn=()=>{try{return localStorage.getItem(APP+':rappel')==='1'}catch{return false}};
// État lu par le service worker (il n'a pas accès au stockage local)
const rapAuto=()=>{try{return localStorage.getItem(APP+':auto')==='1'}catch{return false}};
async function rapReg(){let ok=false;try{const r=await navigator.serviceWorker.ready;if(r.periodicSync){await r.periodicSync.register('rappel',{minInterval:6*36e5});ok=true}}catch{}try{localStorage.setItem(APP+':auto',ok?'1':'0')}catch{}return ok}
let rapTried=false;
async function rapState(F,due){if(inClaude()||!('caches'in self))return;if(rapOn()&&!rapTried){rapTried=true;rapReg()}try{const c=await caches.open('rappel-'+APP);await c.put('etat',new Response(JSON.stringify({on:rapOn(),day:today(),n:F.n,goal:F.goal,did:F.did,done:F.done,due,en:TT(0,1)})));if(navigator.setAppBadge)F.done?navigator.clearAppBadge():navigator.setAppBadge(Math.max(1,F.goal-F.did)).catch(()=>{})}catch{}}
const rapCal=()=>{const h=(()=>{try{return localStorage.getItem(APP+':heure')}catch{}})()||'19:00',d=today().replace(/-/g,''),t=h.replace(':',''),e=String((+h.slice(0,2)*60+ +h.slice(3)+15)%1440),z=String(e/60|0).padStart(2,'0')+String(e%60).padStart(2,'0');
  const tom=new Date();tom.setDate(tom.getDate()+1);const d2=+z<+t?today(tom).replace(/-/g,''):d;
  return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(APPN+' : '+TT('ma séance du jour','my daily session'))+`&dates=${d}T${t}00/${d2}T${z}00&recur=RRULE:FREQ%3DDAILY&details=`+encodeURIComponent(TT('Garde ta flamme : ','Keep your flame: ')+APPURL)};
const rapLim=()=>TT("Notifications autorisées, mais ton navigateur ne sait pas encore réveiller l'appli tout seul. Ouvre-la depuis l'icône de l'écran d'accueil, ou utilise l'agenda.",'Notifications allowed, but your browser cannot wake the app by itself yet. Open it from the home screen icon, or use the calendar.');
const rapHTML=()=>{const h=(()=>{try{return localStorage.getItem(APP+':heure')}catch{}})()||'19:00',can=!inClaude()&&'Notification'in self&&'serviceWorker'in navigator;
  return`<section class="box" data-nt><h2>${TT('Rappels','Reminders')}</h2>${can?`<button class="btn ${rapOn()?'alt':''}" data-a="rapOn">${rapOn()?TT('Désactiver les notifications','Turn off notifications'):TT('Activer les notifications','Turn on notifications')}</button><p class="mute" id="rapmsg" role="status">${rapOn()&&!rapAuto()?rapLim():rapOn()?TT("Activées. Ton téléphone choisit le moment, une fois par jour au plus, et seulement si ta flamme n'est pas encore gardée.",'On. Your phone picks the moment, at most once a day, and only if your flame is not yet safe.'):TT('Un message par jour au plus, seulement si ta flamme est en danger.','One message a day at most, only if your flame is at risk.')}</p>`:`<p class="mute">${TT("Les notifications marchent dans l'appli installée sur ton écran d'accueil.",'Notifications work in the app installed on your home screen.')}</p>`}
  <p>${TT("Pour un rappel à l'heure exacte, passe par ton agenda :",'For a reminder at an exact time, use your calendar:')}</p><div class="rap"><input type="time" id="raph" value="${h}" aria-label="${TT('Heure du rappel','Reminder time')}"><a class="btn alt" id="rapa" href="${esc(rapCal())}" target="_blank" rel="noopener">${TT("Ajouter à l'agenda",'Add to calendar')}</a></div></section>`};
document.addEventListener('input',e=>{if(e.target.id==='raph'&&e.target.value){try{localStorage.setItem(APP+':heure',e.target.value)}catch{}$('#rapa').href=rapCal()}});
acts.rapOn=async()=>{const m=t=>{const e=$('#rapmsg');if(e)e.textContent=t},set=v=>{try{localStorage.setItem(APP+':rappel',v)}catch{}};
  try{const r=await navigator.serviceWorker.ready;
    if(rapOn()){set('0');await r.periodicSync?.unregister('rappel').catch(()=>{});draw();return}
    if(await Notification.requestPermission()!=='granted')return m(TT("Ton téléphone a refusé. Autorise les notifications de l'appli dans ses réglages, puis réessaie.",'Your phone said no. Allow notifications for the app in its settings, then try again.'));
    const auto=await rapReg();
    set('1');draw();await r.showNotification(APPN,{body:TT('Les notifications marchent. À demain !','Notifications work. See you tomorrow!'),icon:'icon-192.png',badge:'icon-192.png',tag:'rappel'});
}
  catch{m(TT("Impossible ici. Utilise l'agenda ci-dessous.",'Not possible here. Use the calendar below.'))}};

// --- Micro : reconnaissance vocale du navigateur
const SRec=self.SpeechRecognition||self.webkitSpeechRecognition;let recNow=null;
const canHear=()=>!!SRec&&!inClaude();
const hearStop=()=>{try{recNow?.stop()}catch{}};
function hear(lang,onPart){return new Promise((ok,ko)=>{try{recNow?.abort()}catch{}const r=recNow=new SRec();r.lang=lang;r.interimResults=true;r.maxAlternatives=5;r.continuous=false;let fin=null,last='';
  r.onresult=e=>{const x=e.results[e.results.length-1],full=[...e.results].map(y=>y[0].transcript).join(' ');last=full;onPart?.(full);if(x.isFinal){const head=[...e.results].slice(0,-1).map(y=>y[0].transcript).join(' ');fin=[...x].map(a=>(head+' '+a.transcript).trim())}};
  r.onerror=e=>{const m={'not-allowed':['Le micro est bloqué. Autorise-le pour cette appli dans les réglages du téléphone.','The microphone is blocked. Allow it for this app in your phone settings.'],'service-not-allowed':['La reconnaissance vocale est désactivée sur ce téléphone.','Speech recognition is turned off on this phone.'],'no-speech':['Je n’ai rien entendu. Réessaie.','I heard nothing. Try again.'],network:['Il faut Internet pour reconnaître ta voix.','You need Internet for voice recognition.'],'language-not-supported':['Cette langue n’est pas reconnue par ton téléphone.','Your phone does not recognise this language.'],'audio-capture':['Aucun micro trouvé.','No microphone found.']}[e.error]||['Je n’ai pas compris. Réessaie.','I did not catch that. Try again.'];ko(aiErr(...m))};
  r.onend=()=>{if(recNow===r)recNow=null;fin||last?ok(fin||[last]):ko(aiErr('Je n’ai rien entendu. Réessaie.','I heard nothing. Try again.'))};
  try{r.start()}catch{ko(aiErr('Le micro n’a pas démarré. Réessaie.','The microphone did not start. Try again.'))}})}

// --- Vidéos : lecteur dans l'appli installée, simple lien dans Claude (les lecteurs externes y sont bloqués)
const videoHTML=([id,t])=>{const u='https://www.youtube.com/watch?v='+id,ic='<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="6" fill="var(--main)"/><path d="M19 14v20l16-10z" fill="var(--vi,#fff)"/></svg>';return`<div class="vid">${inClaude()?`<a class="link" href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`:`<button class="play" data-a="video" data-v="${id}">${ic}<span>${esc(t)}</span></button><a class="link mute" href="${u}" target="_blank" rel="noopener">${TT('Ouvrir dans YouTube','Open in YouTube')}</a>`}</div>`};
acts.video=(id,b)=>{if(!navigator.onLine){b.querySelector('span').textContent=TT('Il faut une connexion Internet pour lire la vidéo.','You need an Internet connection to play the video.');return}const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=b.textContent;b.replaceWith(f)};

// --- Réglage de l'IA dans l'appli installée
let aiP=null;
const AIS={gemini:['Gemini (Google)','https://aistudio.google.com/apikey'],claude:['Claude (Anthropic)','https://platform.claude.com/settings/keys']};
const aiHTML=()=>{if(inClaude())return'';const c=aiKey(),p=aiP||c?.p||'gemini';if(c?.k&&!aiP)return`<section class="box" data-nt id="ia"><h2>${TT('Conversation avec une IA','AI conversation')}</h2><p>${TT('Connectée : ','Connected: ')}<b>${AIS[c.p][0]}</b></p><button class="btn alt" data-a="aiDel">${TT('Retirer la clé de ce téléphone','Remove the key from this phone')}</button></section>`;
  return`<section class="box" data-nt id="ia"><h2>${TT('Conversation avec une IA','AI conversation')}</h2><p class="mute">${TT('Pour discuter librement ici, l’appli a besoin d’une clé d’accès à ton nom. Elle reste sur ce téléphone et sert aux deux applis.','To chat freely here, the app needs an access key of your own. It stays on this phone and works for both apps.')}</p><div class="chips">${Object.keys(AIS).map(k=>`<button data-a="aiPick" data-v="${k}" aria-pressed="${k===p}">${AIS[k][0]}</button>`).join('')}</div><p class="mute">${p==='gemini'?TT('Quota gratuit, pour les 18 ans et plus. Google le destine aux développeurs, et ses règles demandent l’offre payante si d’autres personnes utilisent l’appli dans l’UE. N’écris rien de confidentiel.','Free quota, for people aged 18 and over. Google intends it for developers, and its rules require the paid tier if other people use the app in the EU. Do not write anything confidential.'):TT('Payant à l’usage, séparé de l’abonnement Claude. Fixe une limite de dépense sur ton compte.','Pay as you go, separate from the Claude subscription. Set a spending limit on your account.')}</p><a class="link" href="${AIS[p][1]}" target="_blank" rel="noopener">${TT('1. Créer une clé','1. Create a key')}</a><label for="aikey">${TT('2. La coller ici','2. Paste it here')}</label><input id="aikey" type="password" autocomplete="off" spellcheck="false"><button class="btn" data-a="aiSave">${TT('3. Tester et enregistrer','3. Test and save')}</button><p id="aimsg" role="status"></p></section>`};
const aiRedraw=()=>{const e=$('#ia');if(e){const d=document.createElement('div');d.innerHTML=aiHTML();e.replaceWith(d.firstChild)}};
acts.aiPick=p=>{aiP=p;aiRedraw()};
acts.aiDel=()=>{try{localStorage.removeItem('cle-ia')}catch{}aiP=null;draw()};
acts.aiSave=async(_,b)=>{const k=$('#aikey').value.trim(),m=$('#aimsg'),p=aiP||aiKey()?.p||'gemini';if(!/^[\x21-\x7e]{20,}$/.test(k)){m.textContent=TT('Cette clé semble incomplète.','This key looks incomplete.');return}b.disabled=true;m.textContent=TT('Je teste la clé…','Testing the key…');
  try{await askKey('Réponds seulement : ok',{p,k});localStorage.setItem('cle-ia',JSON.stringify({p,k}));aiP=null;draw()}catch(e){m.textContent=e.message||TT('Impossible d’enregistrer la clé ici.','The key cannot be saved here.');b.disabled=false}};
