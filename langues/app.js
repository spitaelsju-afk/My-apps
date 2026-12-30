"use strict";
const APP='langues',APPN='Russe et suédois',APPURL='https://spitaelsju-afk.github.io/My-apps/langues/';
const NAMES={ru:'Russe',sv:'Suédois'},BIG={ru:'Ж',sv:'Å'},TAG={ru:'ru-RU',sv:'sv-SE'};
const LV=t=>t<1.25?'A1':t<1.75?'A1+':t<2.25?'A2':t<2.75?'A2+':t<3.25?'B1':t<3.75?'B1+':'B2';
const SK={v:'Vocabulaire',g:'Grammaire',l:'Écoute',p:'Production'};
const bare=s=>s.replace(/\u0301/g,'');
const VOC={},GI={};
for(const l in RAW){VOC[l]=Object.entries(RAW[l]).flatMap(([b,t])=>t.split('\n').map(x=>{const[w,fr,ex,exfr]=x.split('|');return{id:'v:'+bare(w),w,fr,ex,exfr,b:+b}}));
  GI[l]=GRAM[l].flatMap(([k,b,,,ex])=>ex.map((e,i)=>({id:`g:${k}:${i}`,k,q:e[0],a:e[1],d:e[2],fr:e[3],why:e[4],b:b+i*.12})))}
let L='ru',view='home',S=null,voc='';
try{L=localStorage.getItem('lang')==='sv'?'sv':'ru'}catch{}
// Point de départ : A2 en russe, débutant en suédois ; le test et les réponses corrigent.
const blank=l=>({cards:{},days:{},notes:{},extra:[],seen:{},placed:0,th:l==='ru'?{v:2,g:1.9,l:1.8,p:1.7}:{v:.8,g:.8,l:.8,p:.8},k:0,t:0});
Store.open('langues',['ru','sv'],blank,(s,loaded)=>{const e=$('#sync');if(e)e.textContent=syncText();if(loaded&&!S&&view!=='talk')draw()});
const st=()=>Store.get(L),level=()=>{const t=st().th;return t.v*.35+t.g*.3+t.l*.15+t.p*.2};
const flame=()=>flameOf([Store.get('ru').days,Store.get('sv').days]);
const syncText=()=>({sync:'Progrès sauvegardés sur ton compte',wait:'Sauvegarde en attente de connexion',local:'Progrès sauvegardés sur cet appareil'})[Store.state];
const words=()=>[...VOC[L],...(st().extra||[]).map(x=>({...x,id:'v:'+bare(x.w)}))];
const find=id=>id[0]==='g'?GI[L].find(x=>x.id===id):words().find(x=>x.id===id);

// --- Audio : voix du téléphone, sinon voix Claude
let tts=null;use('tts').then(t=>{tts=t});
const voice=()=>{try{return speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace('_','-').startsWith(L))}catch{return null}};
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch{}
const canSpeak=()=>!!(voice()||tts);
function say(t,rate=.9){t=bare(t).replace(/^(att|en|ett) (?=\S+$)/,(m)=>L==='sv'?m:'');const v=voice();
  if(v){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=rate;speechSynthesis.speak(u)}
  else if(tts)tts.speak(t,{language:L,rate}).catch(()=>{})}
acts.say=v=>say(v);acts.slow=v=>say(v,.7);
const spk=(t,xl)=>canSpeak()?`<button class="spk ${xl?'xl':''}" data-a="say" data-v="${esc(t)}" aria-label="Écouter"><svg width="${xl?44:24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg></button>`:'';

// --- Comparaison tolérante : accents, clavier latin pour le russe
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'iu',я:'ia'};
const norm=s=>bare(s).toLowerCase().replace(/ё/g,'е').replace(/[.,!?;:«»"()…]/g,'').replace(/\s+/g,' ').trim();
const loose=s=>L==='ru'?norm(s).replace(/[а-я]/g,c=>TR[c]).replace(/kh/g,'h').replace(/shch/g,'sh').replace(/['’]/g,'').replace(/y(?=[aue])/g,'i').replace(/j/g,'i').replace(/y/g,'i').replace(/io/g,'e'):norm(s).replace(/[åä]/g,'a').replace(/ö/g,'o').replace(/^(att|en|ett) /,'');
function dist(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
function check(inp,ans){if(!inp.trim())return 0;if(norm(inp)===norm(ans))return 2;const a=loose(inp),b=loose(ans);if(a===b)return 1;return b.length>5&&dist(a,b)===1?1:0}

// --- Modèle de niveau : probabilité de réussite selon l'écart niveau / difficulté
function learn(sk,b,ok,g){const s=st(),n=s.k++,K=s.placed||n>25?Math.max(.09,.5/Math.sqrt(1+n/4)):.55,p=g+(1-g)/(1+Math.exp(-1.7*(s.th[sk]-b)));
  const d=K*((ok?1:0)-p);s.th[sk]=clamp(s.th[sk]+d,.5,4.3);for(const o in s.th)if(o!==sk)s.th[o]=clamp(s.th[o]+d*(S?.test?.6:.12),.5,4.3)}

const isV=x=>L==='ru'?/(ть|ти|ться)$/.test(bare(x.w)):x.w.startsWith('att ');
function lures(it,n,key){const p=words().filter(x=>x.id!==it.id&&x.fr!==it.fr&&!x.fr.split(', ').some(f=>it.fr.split(', ').includes(f)));
  const same=p.filter(x=>isV(x)===isV(it)&&Math.abs(x.b-it.b)<=1);return shuffle(same.length>=n?same:p).slice(0,n).map(x=>x[key])}
function vocabQ(it){const c=st().cards[it.id],s=c?.s||0,n=it.ex.split(' ').length,pool=['fr'];
  if(s>=.5||st().th.v>it.b+.4)pool.push('to');if(canSpeak()&&(s>=.5||S?.test))pool.push('ear');
  if(!S?.test&&n>2&&n<8&&(s>=.5||st().th.p>it.b+.3))pool.push('order');if(!S?.test&&s>=2)pool.push('type','type');if(!S?.test&&canSpeak()&&n>2&&n<8&&s>=2)pool.push('dict');
  const m=pool[Math.random()*pool.length|0],o=(k,a)=>shuffle([a,...lures(it,3,k)]);
  if(m==='fr')return{m,it,sk:'v',b:it.b,g:.25,ans:it.fr,opts:o('fr',it.fr)};
  if(m==='to')return{m,it,sk:'v',b:it.b+.2,g:.25,ans:it.w,opts:o('w',it.w)};
  if(m==='ear')return{m,it,sk:'l',b:it.b+.3,g:.25,ans:it.fr,opts:o('fr',it.fr)};
  if(m==='order'||m==='dict'){const t=it.ex.replace(/[.!?]$/,'').split(' ');let q=shuffle(t);return{m,it,sk:m==='dict'?'l':'p',b:it.b+(m==='dict'?.6:.3),g:.05,ans:it.ex,tiles:q,pick:[]}}
  return{m,it,sk:'p',b:it.b+.7,g:0,ans:it.w}}
const gramQ=it=>({m:'gram',it,sk:'g',b:it.b,g:.33,ans:it.a,opts:shuffle([it.a,...it.d])});

function nearest(list,t){const c=list.map(x=>[x,Math.abs(x.b-t)+Math.random()*.35]).sort((a,b)=>a[1]-b[1]);return c[0]?.[0]}
function next(){
  const s=st(),used=S.used,fresh=x=>!s.cards[x.id]&&!used.has(x.id);let it;
  if(S.focus){const k=GI[L].filter(x=>x.k===S.focus&&!used.has(x.id));it=k[0]||S.again.shift()&&null;if(k[0]){used.add(k[0].id);return gramQ(k[0])}
    const id=S.redo.shift();return id?gramQ(find(id)):null}
  if(S.test){if(S.i>=S.n)return null;const g=S.i%3===2;it=nearest((g?GI[L]:VOC[L]).filter(x=>!used.has(x.id)),s.th[g?'g':'v']);used.add(it.id);return g?gramQ(it):vocabQ(it)}
  if(S.i>=S.n){const id=S.redo.shift();const x=id&&find(id);return x?(x.k?gramQ(x):vocabQ(x)):null}
  if(S.i%7===4&&!S.pr?.includes(S.i)){(S.pr??=[]).push(S.i);const q=pairsQ();if(q)return q}
  const d=due(s.cards).filter(k=>!used.has(k)&&find(k)),slot=S.i%5;
  if(d.length&&(slot<2||d.length>25||(slot===4&&d.length>4)))it=find(d[0]);
  else if(slot===2)it=nearest(GI[L].filter(fresh),s.th.g+.15);
  it=it||nearest(words().filter(fresh),s.th.v+.2)||nearest(GI[L].filter(fresh),s.th.g)||(d.length&&find(d[0]))||nearest(words().filter(x=>!used.has(x.id)),s.th.v);
  if(!it)return null;used.add(it.id);
  if(it.k){if(!s.seen[it.k]&&it.b>s.th.g-.4){s.seen[it.k]=1;return{m:'lesson',k:it.k,then:gramQ(it)}}return gramQ(it)}
  if(!s.cards[it.id]&&it.b>s.th.v-.3)return{m:'new',it};
  return vocabQ(it)}

// Associer 4 mots déjà vus à leur sens
function pairsQ(){const s=st(),k=shuffle(words().filter(x=>s.cards[x.id]));const L4=[],fr=new Set();for(const x of k){if(L4.length<4&&!fr.has(x.fr)){fr.add(x.fr);L4.push(x)}}if(L4.length<4)return null;return{m:'pairs',it:L4[0],sk:'v',b:L4.reduce((a,x)=>a+x.b,0)/4,g:.1,ans:'ok',L:L4,R:shuffle(L4),got:[],sel:null,err:0}}
function start(o={}){const F0=flame();S={lit:F0.done,i:0,n:15,ok:0,used:new Set(),redo:[],again:[],miss:[],from:level(),...o};step()}
function step(){const q=next();S.q=q;S.done=null;S.h=0;S.out=null;if(!q)return finish();drawQ()}
acts.start=()=>start();acts.focus=k=>start({focus:k,n:4});acts.next=()=>step();
acts.test=()=>{st().k=0;start({test:1,n:18})};
acts.quit=()=>{S=null;draw()};
acts.seen=()=>{const q=S.q;S.q=q.m==='lesson'?q.then:{...vocabQ(q.it)};drawQ()};
acts.known=()=>{const it=S.q.it;review(st().cards,it.id,true,1.5);st().cards[it.id].s=6;st().cards[it.id].d=Date.now()+6*DAY;S.i++;Store.save(L);step()};

function answer(val,lvl){
  if(S.done)return;const q=S.q,ok=lvl>0,s=st();S.done={val,ok,lvl};
  learn(q.sk,q.b,ok,q.g);tally(s,ok);S.i++;if(ok)S.ok++;
  if(q.m!=='pairs'&&(!S.test||!ok||q.b<s.th.v))review(s.cards,q.it.id,ok,s.th[q.sk]-q.b>.7?1.4:lvl===1&&q.m==='type'?.7:1);
  if(!ok&&!S.test&&q.m!=='pairs'){if(!S.redo.includes(q.it.id))S.redo.push(q.it.id)}if(!ok&&q.m!=='pairs')S.miss.push(q.it.id);
  Store.save(L);if(S.test)return step();drawQ()}
acts.opt=v=>answer(v,v===S.q.ans?2:0);acts.dunno=()=>answer('',0);
acts.tile=i=>{const q=S.q;q.pick.push(+i);drawQ()};acts.untile=i=>{S.q.pick.splice(+i,1);drawQ()};
acts.checkOrder=()=>{const q=S.q,t=q.pick.map(i=>q.tiles[i]).join(' ');answer(t,norm(t)===norm(q.ans)?2:0)};
acts.checkType=()=>{const v=$('#typed').value;answer(v,check(v,S.q.ans))};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='typed'&&!S?.done)acts.checkType();if(e.key==='Enter'&&e.target.id==='say'&&!e.shiftKey){e.preventDefault();acts.send()}});

function drawQ(){
  const q=S.q,d=S.done,app=$('#app'),it=q.it;let h='';
  const bar=`<div class="top"><button data-a="quit" aria-label="Quitter la séance" class="link">Quitter</button><div><i style="width:${Math.min(100,S.i/S.n*100)}%"></i></div><span class="mute">${Math.min(S.i+(d?0:1),S.n)}/${S.n}</span></div>`;
  const opts=()=>`<div class="opts">${q.opts.map(o=>`<button data-a="opt" data-v="${esc(o)}" ${d||o===S.out?'disabled':''} class="${o===S.out&&!d?'gone':d?(o===q.ans?'good':o===d.val?'bad':''):''}">${esc(o)}</button>`).join('')}</div>`;
  if(q.m==='new')h=`<p class="mute">Nouveau mot, niveau ${LV(it.b)}</p><div style="display:flex;gap:14px;align-items:center"><p class="word" lang="${L}">${esc(it.w)}</p>${spk(it.w)}</div><p class="sent">${esc(it.fr)}</p><div class="fb"><p class="sent" lang="${L}">${esc(it.ex)}</p><p>${esc(it.exfr)}</p>${canSpeak()?`<button class="link" style="justify-self:start" data-a="say" data-v="${esc(it.ex)}">Écouter la phrase</button>`:''}</div><div class="end"><button class="btn" data-a="seen">M'interroger dessus</button><button class="btn alt" data-a="known">Je le connais déjà</button></div>`;
  else if(q.m==='lesson'){const g=GRAM[L].find(x=>x[0]===q.k);h=`<p class="mute">Grammaire, niveau ${LV(g[1])}</p><h2>${esc(g[2])}</h2><p>${md(g[3])}</p>${g[4].slice(0,2).map(e=>`<div class="fb"><p class="sent" lang="${L}">${esc(e[0].replace('___',e[1]))}</p><p>${esc(e[3])}</p></div>`).join('')}<div class="end"><button class="btn" data-a="seen">M'entraîner</button></div>`}
  else{
    if(q.m==='fr')h=`<p>Que veut dire ce mot ?</p><div style="display:flex;gap:14px;align-items:center"><p class="word" lang="${L}">${esc(it.w)}</p>${spk(it.w)}</div>${opts()}`;
    if(q.m==='to')h=`<p>Comment dit-on ?</p><p class="word">${esc(it.fr)}</p>${opts()}`;
    if(q.m==='ear')h=`<p>Écoute et choisis le sens.</p>${spk(it.w,1)}<button class="link" style="justify-self:center" data-a="slow" data-v="${esc(it.w)}">Plus lentement</button>${d?`<p class="word" style="text-align:center">${esc(it.w)}</p>`:''}${opts()}`;
    if(q.m==='gram')h=`<p>Complète la phrase.</p><p class="sent" lang="${L}">${esc(q.it.q).replace('___',d?`<b>${esc(q.ans)}</b>`:'_____')}</p><p class="mute">${esc(it.fr)}</p>${opts()}`;
    if(q.m==='pairs')h=`<p>Associe chaque mot à son sens.</p><div class="pair"><div lang="${L}">${q.L.map(x=>`<button data-a="pl" data-v="${esc(x.id)}" ${d||q.got.includes(x.id)?'disabled':''} class="${q.got.includes(x.id)?'good':q.sel===x.id?'sel':''}">${esc(x.w)}</button>`).join('')}</div><div>${q.R.map(x=>`<button data-a="pr" data-v="${esc(x.id)}" ${d||q.got.includes(x.id)?'disabled':''} class="${q.got.includes(x.id)?'good':q.bad===x.id?'bad':''}">${esc(x.fr)}</button>`).join('')}</div></div>`;
    if(q.m==='order'||q.m==='dict')h=`${q.m==='dict'?`<p>Écoute la phrase et reconstruis-la.</p>${spk(it.ex,1)}<button class="link" style="justify-self:center" data-a="slow" data-v="${esc(it.ex)}">Plus lentement</button>`:`<p>Remets la phrase dans l'ordre.</p><p class="sent">${esc(it.exfr)}</p>`}<div class="tiles line" lang="${L}">${q.pick.map((x,i)=>`<button data-a="untile" data-v="${i}" ${d?'disabled':''}>${esc(q.tiles[x])}</button>`).join('')}</div><div class="tiles" lang="${L}">${q.tiles.map((x,i)=>q.pick.includes(i)?'':`<button data-a="tile" data-v="${i}">${esc(x)}</button>`).join('')}</div>${d?'':`<button class="btn" data-a="checkOrder" ${q.pick.length<q.tiles.length?'disabled':''}>Vérifier</button>`}`;
    if(q.m==='type')h=`<p>Écris en ${NAMES[L].toLowerCase()}.</p><p class="word">${esc(it.fr)}</p><input id="typed" lang="${L}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" ${d?`disabled value="${esc(d.val)}"`:''}><p class="mute">${L==='ru'?'En cyrillique ou en lettres latines (spasibo).':'Sans å, ä, ö sur ton clavier, écris a et o.'}</p>${d?'':`<button class="btn" data-a="checkType">Vérifier</button>`}`;
    if(d){const full=q.m==='order'||q.m==='dict'?q.ans:it.k?it.q.replace('___',it.a):it.ex;
      h+=`<div class="fb ${d.ok?'good':'bad'}" role="status"><b>${d.ok?(d.lvl===1?`Accepté. Forme exacte : ${esc(q.ans)}`:'Juste'):q.m==='pairs'?'Tout est associé, avec quelques erreurs':`Réponse : ${esc(q.ans)}`}</b>${it.why?`<p>${esc(it.why)}</p>`:`${q.m==='pairs'?'':`<p><span lang="${L}">${esc(it.ex)}</span><br>${esc(it.exfr)}</p>`}`}<div style="display:flex;gap:18px;flex-wrap:wrap">${canSpeak()&&q.m!=='pairs'?`<button class="link" data-a="say" data-v="${esc(full)}">Écouter</button>`:''}${!d.ok&&hasAI()&&q.m!=='pairs'?`<button class="link" data-a="why">M'expliquer</button>`:''}</div><div id="why"></div></div><div class="end"><button class="btn" id="go" data-a="next">Continuer</button></div>`}
    else h+=`${hintBox(q)}<div class="end"><button class="link" data-a="dunno">Je ne sais pas</button></div>`}
  app.innerHTML=`<div class="ses">${bar}${h}</div>`;
  if(d){$('#go').focus({preventScroll:true});$('#go').scrollIntoView({block:'nearest'})}else{scrollTo(0,0);if(q.m==='type')$('#typed').focus()}
  if(!d&&(q.m==='ear'||q.m==='dict')&&!q.played){q.played=1;say(q.m==='dict'?it.ex:it.w)}}
// --- Indices : d'abord où regarder, puis une mauvaise réponse barrée
function hintOf(q){const it=q.it,w=bare(it.w||'');
  if(q.m==='gram')return HINT[L][it.k]?.[+it.id.split(':')[2]];
  if(q.m==='fr'||q.m==='ear'&&S.h)return q.m==='ear'?'Écoute-le dans une phrase : '+it.ex:'Regarde-le dans une phrase : '+it.ex;
  if(q.m==='to')return it.k?'':`Il commence par « ${w.replace(/^(att|en|ett) /,'')[0]} ».`;
  if(q.m==='type'){const x=w.replace(/^(att|en|ett) /,'');return`${x!==w?`N'oublie pas « ${w.split(' ')[0]} ». `:''}Commence par « ${x.slice(0,2)} » et compte ${x.length} lettres.`}
  if(q.m==='order'||q.m==='dict')return L==='sv'?`Commence par « ${q.ans.split(' ')[0]} ». Dans une phrase simple, le verbe conjugué est en deuxième position.`:`Commence par « ${q.ans.split(' ')[0]} ». L'ordre russe est souple : suis d'abord l'ordre sujet, verbe, complément.`;
  return''}
function hintBox(q){if(S.test||q.m==='pairs')return'';const h=S.h||0,t=h?hintOf(q):'';
  return`<div class="hint">${h?`<div class="fb"><b>Indice</b><p>${esc(t)}</p></div>`:'<button class="btn alt" data-a="hint" data-v="1">Un indice</button>'}${h===1&&q.opts?'<button class="btn alt" data-a="hint" data-v="2">Barrer une mauvaise réponse</button>':''}${q.m==='gram'?'<button class="link" data-a="rule">Revoir la règle</button>':''}</div>`}
acts.hint=v=>{const y=scrollY,t=$('#typed')?.value;S.h=+v;if(S.h===2){S.out=shuffle(S.q.opts.filter(o=>o!==S.q.ans))[0];S.q.g=.5}drawQ();if(t&&$('#typed'))$('#typed').value=t;scrollTo(0,y)};
function sheet(h){let d=$('#sheet');if(!d){d=document.createElement('dialog');d.id='sheet';d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d)}d.innerHTML=`<div class="box">${h}<button class="btn" data-a="closeSheet">Fermer</button></div>`;if(!d.open)d.showModal();d.scrollTop=0}
acts.closeSheet=()=>$('#sheet')?.close();
acts.rule=()=>{const g=GRAM[L].find(x=>x[0]===S.q.it.k),me=+S.q.it.id.split(':')[2];sheet(`<h2>${esc(g[2])}</h2><p>${md(g[3])}</p>${g[4].filter((_,i)=>i!==me).slice(0,2).map(e=>`<div class="fb"><p class="sent" lang="${L}">${esc(e[0].replace('___',e[1]))}</p><p>${esc(e[3])}</p><p class="mute">${esc(e[4])}</p></div>`).join('')}`)};
acts.pl=k=>{S.q.sel=k;S.q.bad=null;const y=scrollY;drawQ();scrollTo(0,y)};
acts.pr=k=>{const q=S.q;if(!q.sel)return;if(k===q.sel){q.got.push(k);q.bad=null;q.sel=null}else{q.err++;q.bad=k}if(q.got.length===4)return answer('ok',q.err<2?2:0);const y=scrollY;drawQ();scrollTo(0,y)};
acts.why=async(_,b)=>{const q=S.q,d=S.done,w=$('#why');b.disabled=true;w.textContent='L’IA réfléchit…';
  try{const t=await ask(`Tu es prof de ${NAMES[L].toLowerCase()} pour un francophone de niveau ${LV(level())}. Exercice : « ${q.it.q||q.it.fr+' = '+q.it.w} » (${q.it.exfr||q.it.fr}). Bonne réponse : « ${q.ans} ». Sa réponse : « ${d.val||'aucune'} ». Explique en français, en 3 phrases maximum, pourquoi, puis donne un moyen de s'en souvenir et un autre exemple traduit.`);w.innerHTML=md(t)}catch(e){w.textContent=e.message;b.disabled=false}};

function finish(){
  const s=st(),lv=level(),t=S.test;if(t){s.placed=Date.now()}Store.save(L);rapState(flame(),0);
  const miss=[...new Set(S.miss)].map(find).filter(Boolean),F=flame();
  $('#app').innerHTML=`<div class="hero"><span class="big" aria-hidden="true">${BIG[L]}</span><div class="fill"></div><h1 class="st">${t?`Niveau ${LV(lv)}`:`${S.ok} sur ${S.i} justes`}</h1><p class="st">${t?"Estimation de départ. Chaque séance l'affine.":`Niveau estimé : ${LV(lv)}`}</p>${flameBar(F)}</div><main>${F.done&&!S.lit?`<section class="box"><h2>Flamme ${F.n>1?'gardée':'allumée'} : ${jours(F.n)}</h2><p>Objectif de ${F.goal} exercices atteint. Reviens demain pour continuer.</p></section>`:''}${miss.length&&!t?`<section><h2>À revoir</h2><div class="rows">${miss.map(x=>`<div><span lang="${L}">${esc(x.k?x.q.replace('___',x.a):x.w)}</span><small style="flex:0 1 auto;text-align:right">${esc(x.fr)}</small></div>`).join('')}</div></section>`:''}<div class="box"><button class="btn" data-a="start">${t?'Commencer la première séance':'Encore une séance'}</button><button class="btn alt" data-a="go" data-v="home">Retour à l'accueil</button></div></main>`;scrollTo(0,0);S.over=1}

// --- Écrans
const nav=()=>`<nav aria-label="Navigation">${[['home','Séance'],['path','Leçons'],['talk','Parler'],['prog','Progrès']].map(([v,t])=>`<button data-a="go" data-v="${v}" ${view===v?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
const langs=()=>`<div class="lang" role="group" aria-label="Langue">${['ru','sv'].map(l=>`<button data-a="lang" data-v="${l}" aria-pressed="${l===L}">${NAMES[l]}</button>`).join('')}</div>`;
acts.go=v=>{view=v;draw();scrollTo(0,0)};acts.lang=v=>{L=v;try{localStorage.setItem('lang',v)}catch{}chat=null;draw()};
function draw(){
  S=null;document.documentElement.dataset.l=L;const s=st(),lv=level(),D=due(s.cards).filter(find).length;let h='';
  if(view==='home')h=`<div class="hero">${langs()}${flameBar(flame())}<span class="big" aria-hidden="true">${BIG[L]}</span><div class="fill"></div><h1 class="st">${s.placed||s.k>20?`Niveau ${LV(lv)}`:NAMES[L]}</h1><button class="btn pop" data-a="${s.placed||s.k>20?'start':'test'}">${s.placed||s.k>20?'Commencer la séance':'Trouver mon niveau (18 questions)'}</button></div>
   <main><section class="box"><p>${D?`<b>${D}</b> ${D>1?'cartes à réviser':'carte à réviser'} aujourd'hui, puis du nouveau à ton niveau.`:s.placed||s.k>20?"Rien à réviser : la séance t'apporte du nouveau, juste au-dessus de ton niveau.":'Le test ajuste la difficulté à chaque réponse. Réponds « Je ne sais pas » plutôt que deviner.'}</p>${s.placed||s.k>20?'':`<button class="btn alt" data-a="start">Commencer sans le test</button>`}</section><section class="box"><h2>Cette semaine</h2>${weekBars(s)}</section><p class="mute" id="sync">${syncText()}</p></main>`;
  if(view==='path'){const G=GRAM[L];h=`<main><div class="lang" style="background:var(--main);padding:6px;border-radius:99px;justify-self:start">${langs()}</div><section class="box"><h1>Leçons</h1><div class="rows">${G.map(g=>{const c=g[4].filter((_,i)=>s.cards[`g:${g[0]}:${i}`]?.s>=1).length;return`<button data-a="lesson" data-v="${g[0]}"><span>${esc(g[2])}</span><small>${LV(g[1])}, ${c}/${g[4].length}</small></button>`}).join('')}</div></section>
   <section class="box"><h2>Dialogues</h2><div class="rows">${DIA[L].map((d,i)=>`<button data-a="dia" data-v="${i}"><span><span lang="${L}">${esc(d.t)}</span><br><span class="mute">${esc(d.f)}</span></span><small>${LV(d.n)}${s.dia?.[i]?', fait':''}</small></button>`).join('')}</div></section>
   <section><h2>Vidéos pour écouter</h2><p class="mute">Sur YouTube. Active les sous-titres au besoin.</p>${videosFor('_ecoute')}</section>
   <section class="box"><h2>Les sons à maîtriser</h2>${canSpeak()?'<p class="mute">Touche un mot pour l’écouter.</p>':''}<div class="rows">${SONS[L].map(x=>`<button data-a="say" data-v="${esc(x[0])}"><b lang="${L}">${esc(x[0])}</b><small style="flex:0 1 66%">${esc(x[1])}</small></button>`).join('')}</div>${videosFor('_sons')}</section>
   <section class="box" ${hasAI()?'':'hidden'}><h2>Ajouter des mots sur un thème</h2><p class="mute">L'IA choisit 8 mots à ton niveau et les ajoute à tes révisions.</p><input id="theme" placeholder="Ex. : aéronautique, cuisine, sport" aria-label="Thème"><button class="btn" data-a="gen">Créer les mots</button><div id="gen" role="status"></div></section>
   <section class="box"><h2>Tous les mots</h2><input id="find" placeholder="Chercher un mot" aria-label="Chercher un mot" value="${esc(voc)}"><div class="rows" id="list"></div></section></main>`}
  if(view==='talk')h=talk();
  if(view==='prog'){const c=Object.entries(s.cards),known=c.filter(([,x])=>x.s>=7).length,weak=c.filter(([k,x])=>x.x>1&&x.s<7&&find(k)).sort((a,b)=>b[1].x-a[1].x).slice(0,6);
   h=`<main><div class="lang" style="background:var(--main);padding:6px;border-radius:99px;justify-self:start">${langs()}</div><section><h1>Niveau ${LV(lv)}</h1>${Object.keys(SK).map(k=>`<div class="meter"><span>${SK[k]}</span><span><i style="width:${clamp((s.th[k]-.5)/3.7*100,3,100)}%"></i></span><b>${LV(s.th[k])}</b></div>`).join('')}</section><section class="box"><h2>${known} ${known>1?'éléments bien ancrés':'élément bien ancré'}</h2><p class="mute">${c.length} commencés. Bien ancré veut dire : prochaine révision dans une semaine ou plus.</p>${weekBars(s)}</section>${weak.length?`<section><h2>Ce qui te résiste</h2><div class="rows">${weak.map(([k,x])=>{const w=find(k);return`<div><span>${esc(w.k?w.q.replace('___',w.a):w.w)}</span><small>${x.x} erreurs</small></div>`}).join('')}</div></section>`:''}${flameInfo(flame())}${aiHTML()}${rapHTML()}${backupHTML()}<section class="box"><button class="btn alt" data-a="test">Refaire le test de niveau</button><button class="link" data-a="reset">Effacer mes progrès en ${NAMES[L].toLowerCase()}</button><p class="mute" id="sync">${syncText()}</p></section></main>`}
  $('#app').innerHTML=h+nav();if(view==='path')list();if(view==='talk')tail();rapState(flame(),D)}
acts.reset=(_,b)=>{if(b.dataset.sure){const r=Date.now();Object.assign(st(),blank(L),{reset:r,days:st().days});Store.save(L);draw()}else{b.dataset.sure=1;b.textContent='Toucher encore pour tout effacer'}};
function list(){const q=norm(voc),w=words().filter(x=>!q||norm(x.w).includes(q)||norm(x.fr).includes(q)||loose(x.w).includes(loose(voc))).slice(0,q?60:20);
  $('#list').innerHTML=w.map(x=>`<button data-a="say" data-v="${esc(x.w)}"><span lang="${L}">${esc(x.w)}</span><small style="flex:0 1 auto;text-align:right">${esc(x.fr)}</small></button>`).join('')||'<p class="mute">Aucun mot trouvé.</p>'}
document.addEventListener('input',e=>{if(e.target.id==='find'){voc=e.target.value;list()}});
acts.lesson=k=>{const g=GRAM[L].find(x=>x[0]===k);st().seen[k]=1;$('#app').innerHTML=`<div class="ses"><div class="top"><button class="link" data-a="quit">Retour</button></div><p class="mute">Niveau ${LV(g[1])}</p><h1>${esc(g[2])}</h1><p>${md(g[3])}</p>${g[4].map(e=>`<div class="fb"><p class="sent" lang="${L}">${esc(e[0].replace('___',e[1]))}</p><p>${esc(e[3])}</p><p class="mute">${esc(e[4])}</p></div>`).join('')}${videosFor(k)?`<h2>En vidéo</h2><div>${videosFor(k)}</div>`:''}<div class="end"><button class="btn" data-a="focus" data-v="${k}">M'entraîner</button></div></div>`;scrollTo(0,0)};
// --- Dialogues
let dlg=null,run=0;
acts.dia=i=>{dlg={i:+i,d:DIA[L][i],tr:false,a:{},o:DIA[L][i].q.map(q=>shuffle(q.slice(1)))};drawDia();scrollTo(0,0)};
function drawDia(){const{d,tr,a,o}=dlg;$('#app').innerHTML=`<div class="ses"><div class="top"><button class="link" data-a="stopDia">Retour</button></div><p class="mute">Dialogue, niveau ${LV(d.n)}</p><h1 lang="${L}">${esc(d.t)}</h1><div style="display:flex;gap:10px">${canSpeak()?'<button class="btn" data-a="playDia">Écouter tout</button>':''}<button class="btn alt" data-a="trDia">${tr?'Cacher':'Voir'} la traduction</button></div><div class="dlg ${tr?'':'hide'}">${d.l.map((x,k)=>`<button data-a="lineDia" data-v="${k}" id="ln${k}"><b>${x[0]}</b><span class="sent" lang="${L}">${esc(x[1])}</span><small>${esc(x[2])}</small></button>`).join('')}</div><h2>As-tu compris ?</h2>${d.q.map((q,k)=>`<section class="box"><p><b>${esc(q[0])}</b></p><div class="opts">${o[k].map(v=>`<button data-a="ansDia" data-v="${k}|${esc(v)}" ${a[k]?'disabled':''} class="${a[k]?(v===q[1]?'good':v===a[k]?'bad':''):''}">${esc(v)}</button>`).join('')}</div></section>`).join('')}${Object.keys(a).length===d.q.length?`<div class="fb good"><b>Dialogue terminé.</b><p>Réécoute-le sans la traduction, en répétant chaque phrase à voix haute.</p></div>`:''}</div>`}
acts.trDia=()=>{dlg.tr=!dlg.tr;drawDia()};
acts.stopDia=()=>{run++;try{speechSynthesis.cancel()}catch{}tts?.stop?.();acts.quit()};
acts.ansDia=v=>{const p=v.indexOf('|'),k=+v.slice(0,p),x=v.slice(p+1),q=dlg.d.q[k],s=st();if(dlg.a[k])return;dlg.a[k]=x;const y=scrollY;learn('l',dlg.d.n,x===q[1],.33);tally(s,x===q[1]);if(Object.keys(dlg.a).length===dlg.d.q.length)(s.dia??={})[dlg.i]=1;Store.save(L);drawDia();scrollTo(0,y)};
const sayWait=t=>new Promise(r=>{const v=voice();if(v){const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=st().th.l<1.8?.8:.92;u.onend=u.onerror=r;speechSynthesis.speak(u);sayWait.u=u}else if(tts)tts.speak(t,{language:L,rate:.9}).then(r,r);else r()});
async function lines(list){const me=++run;try{speechSynthesis.cancel()}catch{}for(const k of list){if(me!==run)return;document.querySelectorAll('.dlg .on').forEach(e=>e.classList.remove('on'));$('#ln'+k)?.classList.add('on');await sayWait(dlg.d.l[k][1])}if(me===run)document.querySelectorAll('.dlg .on').forEach(e=>e.classList.remove('on'))}
acts.playDia=()=>lines(dlg.d.l.map((_,k)=>k));acts.lineDia=k=>lines([+k]);
acts.gen=async(_,b)=>{const th=$('#theme').value.trim(),o=$('#gen'),l=L;if(!th){o.textContent='Écris un thème.';return}b.disabled=true;o.textContent='L’IA prépare tes mots…';
  try{const lv=level(),r=pickJSON(await ask(`Donne 8 mots ou expressions utiles en ${NAMES[l].toLowerCase()} sur le thème « ${th} », pour un francophone de niveau ${LV(lv)}. ${l==='sv'?'Noms avec en/ett, verbes avec att.':"Marque l'accent tonique avec U+0301 dans le champ w seulement ; verbes à l'infinitif."} Exclus : ${words().slice(-60).map(x=>bare(x.w)).join(', ')}. Vérifie chaque mot et chaque accord. Réponds uniquement par un tableau JSON : [{"w":"mot","fr":"traduction courte","ex":"phrase d'exemple de 3 à 7 mots","exfr":"traduction de la phrase"}]`));
    const have=new Set(words().map(x=>x.id)),add=r.filter(x=>['w','fr','ex','exfr'].every(k=>typeof x[k]==='string'&&x[k]&&x[k].length<120)&&!have.has('v:'+bare(x.w))).map(({w,fr,ex,exfr})=>({w,fr,ex,exfr,b:+lv.toFixed(2)}));
    const s=Store.get(l);s.extra=[...(s.extra||[]),...add];Store.save(l);if(l===L&&$('#gen')){list();$('#gen').innerHTML=`<div class="rows">${add.map(x=>`<div><span>${esc(x.w)}</span><small style="flex:0 1 auto;text-align:right">${esc(x.fr)}</small></div>`).join('')}</div><p class="mute">Ajoutés. Ils arrivent dans tes prochaines séances.</p>`}}
  catch(e){o.textContent=e.message&&!(e instanceof SyntaxError)?e.message:'La réponse était illisible. Réessaie.'}b.disabled=false};

// --- Conversation
let chat=null,scene=0,wait=false,live=false;try{live=localStorage.getItem('live')==='1'}catch{}
document.addEventListener('change',e=>{if(e.target.id==='live'){live=e.target.checked;try{localStorage.setItem('live',live?'1':'0')}catch{}}});
acts.endChat=()=>{hearStop();try{speechSynthesis.cancel()}catch{}chat=[];saveChat();draw();scrollTo(0,0)};
acts.talkMic=async()=>{const m=$('#tmic'),g=t=>{const e=$('#tmsg');if(e)e.textContent=t};if(!m||wait)return;if(m.classList.contains('on')){hearStop();return}try{speechSynthesis.cancel()}catch{}m.classList.add('on');g('Je t’écoute…');const c=chat;try{const[t]=await hear(TAG[L],x=>{const e=$('#say');if(e)e.value=x});if(chat!==c||view!=='talk'||S)return;$('#say').value=t;acts.send()}catch(e){$('#tmic')?.classList.remove('on');g(e.message)}};
const ck=()=>'chat:'+L,saveChat=()=>{try{localStorage.setItem(ck(),JSON.stringify({chat,scene}))}catch{}};
function loadChat(){if(chat)return;chat=[];try{const c=JSON.parse(localStorage.getItem(ck()));if(c){chat=c.chat;scene=c.scene}}catch{}}
function talk(){loadChat();return`<main><div class="lang" style="background:var(--main);padding:6px;border-radius:99px;justify-self:start">${langs()}</div><section class="box"><h1>Parler</h1>${chat.length?'':oralHTML()}${hasAI()?`<h2>Conversation libre</h2><p class="mute">L'IA te répond à ton niveau (${LV(level())}) et corrige tes phrases.</p>${canHear()&&canSpeak()?`<label class="tog"><input type="checkbox" id="live" ${live?'checked':''}>Mains libres : elle parle, puis t'écoute</label>`:''}`:''}<div class="chips" ${hasAI()?'':'hidden'}>${SCENES.map((x,i)=>`<button data-a="scene" data-v="${i}" aria-pressed="${i===scene&&chat.length>0}">${x[0]}</button>`).join('')}</div></section><section class="chat" id="chat" aria-live="polite"></section>${chat.length?`<section class="box">${canHear()?`<div class="say"><button class="spk xl mic" data-a="talkMic" id="tmic" aria-label="Parler">${micSVG}</button><p class="mute" id="tmsg" role="status">Touche le micro et réponds à voix haute</p></div>`:''}<textarea id="say" rows="2" lang="${L}" placeholder="${L==='ru'?'Напиши ответ…':'Skriv ditt svar…'}" aria-label="Ton message"></textarea><button class="btn" data-a="send">Envoyer</button><button class="link" data-a="endChat">Terminer cette conversation</button></section>`:hasAI()?'<p>Choisis une situation pour commencer.</p>':aiHTML()}</main>`}
function tail(){const c=$('#chat');if(!c)return;c.innerHTML=chat.map(m=>m.me?`<div class="msg me" lang="${L}">${esc(m.t)}</div>${m.fix?`<div class="msg" style="justify-self:end"><b lang="${L}">${esc(m.fix)}</b><small>${esc(m.why||'')}</small></div>`:''}`:`<div class="msg"><span lang="${L}">${esc(m.t)}</span><div style="display:flex;gap:16px">${canSpeak()?`<button class="link" data-a="say" data-v="${esc(m.t)}">Écouter</button>`:''}<button class="link" data-a="tr">Traduire</button></div><small hidden>${esc(m.fr)}</small></div>`).join('')+(wait?'<div class="msg"><small>L’IA écrit…</small></div>':'')}
acts.tr=(_,b)=>{const s=b.closest('.msg').querySelector('small');s.hidden=!s.hidden};
acts.scene=i=>{if(wait)return;scene=+i;chat=[];turn()};
acts.send=()=>{const t=$('#say').value.trim();if(!t||wait)return;chat.push({me:1,t});turn()};
async function turn(){const l=L,mine=chat;wait=true;draw();const lastEl=$('#chat').lastElementChild;lastEl?.scrollIntoView({block:'center'});
  try{const s=st(),k=words().filter(x=>s.cards[x.id]).slice(-25).map(x=>bare(x.w)).join(', ');
    const r=pickJSON(await ask(`Tu joues une conversation en ${NAMES[l].toLowerCase()} avec un francophone de niveau ${LV(level())}. Situation : ${SCENES[scene][0]}, ${SCENES[scene][1]}. Reste dans le rôle, 1 à 3 phrases courtes adaptées à ce niveau, et finis par une question. Réutilise si c'est naturel : ${k||'mots de base'}.
Échange jusqu'ici :\n${mine.slice(-14).map(m=>(m.me?'Élève : ':'Toi : ')+m.t).join('\n')||'(tu commences)'}
Réponds uniquement en JSON : {"t":"ta réplique","fr":"sa traduction en français","fix":"la dernière phrase de l'élève entièrement corrigée, ou vide si elle est déjà juste","why":"explication en français de la faute la plus importante, une phrase, ou vide"}`));
    if(typeof r.t!=='string')throw{message:'La réponse était illisible. Réessaie.'};
    const m=mine[mine.length-1];if(m?.me){m.fix=r.fix||'';m.why=r.why||'';const n=norm(m.t).split(' ').length;if(n>2&&l===L){learn('p',level(),!r.fix,0);tally(st(),!r.fix);Store.save(l)}}mine.push({t:r.t,fr:String(r.fr||'')})}
  catch(e){wait=false;const back=mine.length&&mine[mine.length-1].me?mine.pop().t:'';if(chat===mine&&view==='talk'&&!S){draw();$('#chat').insertAdjacentHTML('beforeend',`<div class="msg">${esc(e instanceof SyntaxError?'La réponse était illisible. Réessaie.':e.message)}</div>`);if($('#say'))$('#say').value=back}return}
  wait=false;if(chat===mine){saveChat();if(view==='talk'&&!S){draw();$('#chat').lastElementChild?.scrollIntoView({block:'center'});if(canHear()&&voice()){try{speechSynthesis.cancel()}catch{}await sayWait(mine[mine.length-1].t);if(live&&chat===mine&&view==='talk'&&!S&&!wait&&document.visibilityState==='visible')acts.talkMic()}}}}
draw();
