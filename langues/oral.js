"use strict";
// Questions pour parler sans IA : [niveau, question, français, exemple de réponse, français, mots utiles]
const QO={ru:[
[1,'Как вас зовут?','Comment vous appelez-vous ?','Меня зовут Марк.','Je m’appelle Marc.','меня зовут'],
[1.4,'Где вы живёте?','Où habitez-vous ?','Я живу в Бельгии, в Льеже.','J’habite en Belgique, à Liège.','я живу, в'],
[1.7,'Что вы делаете вечером?','Que faites-vous le soir ?','Вечером я читаю и слушаю музыку.','Le soir, je lis et j’écoute de la musique.','вечером, читаю, смотрю'],
[2,'Какая сегодня погода?','Quel temps fait-il aujourd’hui ?','Сегодня холодно, идёт снег.','Il fait froid, il neige.','сегодня, холодно, тепло, дождь'],
[2.3,'Что вы делали вчера?','Qu’avez-vous fait hier ?','Вчера я работал, а потом встретился с другом.','Hier j’ai travaillé, puis j’ai retrouvé un ami.','вчера, потом'],
[2.7,'Куда вы хотите поехать летом?','Où voulez-vous aller cet été ?','Летом я хочу поехать на море.','En été, je veux aller à la mer.','летом, хочу поехать, на море'],
[3,'Почему вы учите русский язык?','Pourquoi apprenez-vous le russe ?','Я учу русский, чтобы говорить с друзьями.','J’apprends le russe pour parler avec des amis.','потому что, чтобы'],
[3.6,'Что бы вы сделали, если бы у вас был свой самолёт?','Que feriez-vous si vous aviez votre avion ?','Если бы у меня был самолёт, я бы летал каждый день.','Si j’avais un avion, je volerais chaque jour.','если бы, я бы']],
sv:[
[1,'Vad heter du?','Comment t’appelles-tu ?','Jag heter Marc.','Je m’appelle Marc.','jag heter'],
[1.2,'Var bor du?','Où habites-tu ?','Jag bor i Belgien.','J’habite en Belgique.','jag bor i'],
[1.5,'Vad gör du på kvällen?','Que fais-tu le soir ?','På kvällen läser jag en bok.','Le soir, je lis un livre.','på kvällen, läser, tittar på'],
[1.9,'Hur är vädret i dag?','Quel temps fait-il aujourd’hui ?','I dag är det kallt och det regnar.','Aujourd’hui il fait froid et il pleut.','i dag är det, kallt, varmt'],
[2.3,'Vad gjorde du i går?','Qu’as-tu fait hier ?','I går arbetade jag och sedan träffade jag en vän.','Hier j’ai travaillé, puis j’ai vu un ami.','i går, sedan'],
[2.6,'Vad tycker du om att göra?','Qu’aimes-tu faire ?','Jag tycker om att laga mat och att resa.','J’aime cuisiner et voyager.','jag tycker om att'],
[3,'Varför lär du dig svenska?','Pourquoi apprends-tu le suédois ?','Jag lär mig svenska eftersom jag vill arbeta i Sverige.','J’apprends le suédois parce que je veux travailler en Suède.','eftersom, vill'],
[3.6,'Vad skulle du göra om du hade mer tid?','Que ferais-tu si tu avais plus de temps ?','Om jag hade mer tid skulle jag resa mer.','Si j’avais plus de temps, je voyagerais plus.','om jag hade, skulle jag']]};
// Vidéos : par leçon de grammaire, pour les sons (_sons) et l'écoute (_ecoute)
const VIDL={ru:{prep:[['Vij7y-3nxRo','Le prépositionnel avec в, на et о']],acc:[['qaQQUQQ8mO0','L’accusatif']],gen:[['4JPOYXRxNy0','Vue d’ensemble des cas']],dat:[['DFChJ8l7lnE','Les six cas du russe']],instr:[['Tj5_BTsTF-c','L’instrumental']],aspect:[['M35fd3NQp7A','L’aspect du verbe : introduction'],['Diwr_Lr9Jto','Perfectif ou imperfectif ?']],motion:[['6P6aK3-0Lcg','Les verbes de mouvement'],['tCH7aTc41tI','Les préfixes de mouvement']],
_sons:[['5mzDyFyGQk8','Le o non accentué'],['HPx-eJgztW8','Ы ou И'],['xKjkVZRiNoc','Ш ou Щ']],_ecoute:[['ntZebzzBRw4','Une heure d’écoute facile, A1 à A2'],['N9XrjiJfKB4','Histoires faciles, A1 à A2'],['SgQEBTG_glQ','Conversation, A2'],['ADukWZJtfhM','Russe lent, A1 à A2']]},
sv:{enett:[['FWxNTso7Fp0','Les noms en et ett, singulier, pluriel, défini']],v2:[['GRAyd0aeKgA','L’ordre des mots et la règle V2'],['QrVyXbD8Jp8','Construire une phrase principale']],plur:[['FWxNTso7Fp0','Les noms, dont le pluriel']],past:[['aMzc0gNgXZE','Le prétérit expliqué'],['eHuqq9oT3rA','Les verbes du groupe 1']],perf:[['VE4tzL7og0A','Présent, prétérit et supin']],bisats:[['thkYryw7VmQ','La subordonnée et la place de inte'],['JOmL_lDM8Ks','La subordonnée avec inte']],sin:[['dbfKBPgvKJA','Pronoms et sin, sitt'],['qjJpBk3Qih4','Sin ou hennes ?']],
_sons:[['ocMhK6oxUto','Le son sj'],['KtpbB5-kA_0','Le son tj']],_ecoute:[['4bBRV_iAP2I','Vue d’ensemble de la grammaire'],['l_Yjyv-Zh9g','10 dialogues'],['YsJCXFOgvMM','Écoute en suédois 1'],['5EqwMJrIzqo','Écoute en suédois 2'],['6swEOQeEICU','Au restaurant et au café']]}};
const videosFor=k=>(VIDL[L][k]||[]).map(videoHTML).join('');

// --- Exercices oraux : le téléphone écoute et compare, sans IA
let OR=null;
const oralOK=()=>canHear();
// Compare mot à mot. Un nombre écrit en chiffres par le téléphone vaut un mot
function wordScore(said,target){const T=norm(target).split(' ').filter(Boolean),W=norm(said).split(' ').filter(Boolean),eq=(a,b)=>a===b||loose(a)===loose(b)||(a.length>3&&dist(loose(a),loose(b))<=1)||/^\d+$/.test(b)&&a.length>2;
  const m=T.length,n=W.length,D=Array.from({length:m+1},()=>Array(n+1).fill(0));for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)D[i][j]=eq(T[i],W[j])?1+D[i+1][j+1]:Math.max(D[i+1][j],D[i][j+1]);
  const hit=[];let i=0,j=0;while(i<m&&j<n){if(eq(T[i],W[j])&&D[i][j]===1+D[i+1][j+1]){hit[i]=1;i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  return{hit:T.map((_,k)=>!!hit[k]),r:m?D[0][0]/m:0}}
const best=(alts,t)=>alts.map(a=>({a,...wordScore(a,t)})).sort((x,y)=>y.r-x.r)[0]||{a:'',hit:[],r:0};
function oralRepeat(){const t=st().th.p,l=shuffle(nearList(words().filter(x=>x.ex.split(' ').length<9),t+.2,14)).slice(0,8);OR={kind:'rep',items:l.map(x=>({t:x.ex,fr:x.exfr,b:x.b})),i:0,ok:0};drawOral()}
const nearList=(a,t,n)=>[...a].sort((x,y)=>Math.abs(x.b-t)-Math.abs(y.b-t)).slice(0,n);
acts.oRep=()=>oralRepeat();
acts.oDia=i=>{const d=DIA[L][i],me=d.l[1][0];OR={kind:'dia',d,items:d.l.map(x=>({who:x[0],t:x[1],fr:x[2],mine:x[0]===me,b:d.n})),i:0,ok:0};drawOral()};
acts.oQ=()=>{OR={kind:'q',items:shuffle(QO[L].map(q=>({b:q[0],ask:q[1],askfr:q[2],t:q[3],fr:q[4],kw:q[5]})).sort((a,b)=>Math.abs(a.b-st().th.p)-Math.abs(b.b-st().th.p)).slice(0,5)),i:0,ok:0};drawOral()};
const micSVG='<svg width="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
function drawOral(auto=true){const o=OR,x=o.items[o.i],n=o.items.length;if(!x)return endOral();const r=x.res,mine=o.kind!=='dia'||x.mine;
  const target=r?`<p class="sent" lang="${L}">${o.kind==='q'?esc(x.t):x.t.split(' ').map((w,k)=>`<span class="${r.hit[k]?'hitw':'missw'}">${esc(w)}</span>`).join(' ')}</p>`:x.show||o.kind==='rep'?`<p class="sent" lang="${L}">${esc(x.t)}</p>`:'';
  let h;
  if(o.kind==='dia'&&!x.mine)h=`<p class="mute">${esc(x.who)} te dit :</p><div style="display:flex;gap:14px;align-items:center"><p class="sent" lang="${L}">${esc(x.t)}</p>${spk(x.t)}</div><p class="mute">${esc(x.fr)}</p><div class="end"><button class="btn" data-a="oNext">Répondre</button></div>`;
  else h=`${o.kind==='q'?`<div style="display:flex;gap:14px;align-items:center"><p class="word" lang="${L}" style="font-size:26px">${esc(x.ask)}</p>${spk(x.ask)}</div><p class="mute">${esc(x.askfr)}</p>${r?'':`<p>Mots utiles : <b lang="${L}">${esc(x.kw)}</b></p>`}`:`<p>${o.kind==='rep'?'Écoute, puis répète à voix haute.':'À toi. Dis en '+NAMES[L].toLowerCase()+' :'}</p>${o.kind==='dia'?`<p class="sent"><b>${esc(x.fr)}</b></p>`:''}`}
    ${r&&o.kind==='q'?'<p class="mute">Exemple de réponse :</p>':''}${target}${o.kind==='rep'?`<p class="mute">${esc(x.fr)}</p>${spk(x.t)}`:r&&o.kind==='q'?`<p class="mute">${esc(x.fr)}</p>${spk(x.t)}`:''}
    ${r?`<div class="fb ${r.r>=.75||o.kind==='q'?'good':'bad'}" role="status"><b>${o.kind==='q'?'Tu as dit':r.r>=.95?'Parfait':r.r>=.75?'Bien compris':'Pas encore clair'}</b><p lang="${L}">${esc(r.a||'(rien entendu)')}</p>${o.kind==='q'?'<p class="mute">Compare avec l’exemple, puis redis-le en changeant un détail.</p>':r.r<.95?'<p class="mute">Les mots soulignés n’ont pas été reconnus. Écoute-les et réessaie.</p>':''}</div>`:''}
    <button class="spk xl mic" data-a="oMic" aria-label="Parler" id="mic">${micSVG}</button><p class="mute" id="micmsg" role="status" style="text-align:center">${r?'Touche le micro pour réessayer':'Touche le micro et parle'}</p>
    <div class="end">${o.kind==='dia'&&!r&&!x.show?'<button class="btn alt" data-a="oShow">Voir la phrase</button>':''}${o.kind==='dia'&&(x.show||r)?`<button class="btn alt" data-a="say" data-v="${esc(x.t)}">Écouter le modèle</button>`:''}<button class="btn ${r?'':'alt'}" data-a="oNext">${r?'Continuer':'Passer'}</button></div>`;
  $('#app').innerHTML=`<div class="ses"><div class="top"><button class="link" data-a="oQuit">Quitter</button><div><i style="width:${o.i/n*100}%"></i></div><span class="mute">${o.i+1}/${n}</span></div>${h}</div>`;
  if(auto&&!r){scrollTo(0,0);if(o.kind==='q')say(x.ask);else if(o.kind==='rep'||!mine)say(x.t)}}
acts.oShow=()=>{OR.items[OR.i].show=1;drawOral(false)};
acts.oQuit=()=>{hearStop();try{speechSynthesis.cancel()}catch{}OR=null;draw()};
acts.oNext=()=>{hearStop();const o=OR,x=o.items[o.i];if(x.res){const ok=o.kind==='q'?x.res.a.split(' ').length>2:x.res.r>=.75;if(ok)o.ok++;if(o.kind!=='q')learn('p',x.b+.2,ok,.05);tally(st(),ok);Store.save(L);o.said=(o.said||0)+1}o.i++;drawOral()};
acts.oMic=async()=>{const o=OR,x=o.items[o.i],m=$('#mic'),g=t=>{const e=$('#micmsg');if(e)e.textContent=t};if(m.classList.contains('on')){hearStop();return}
  try{speechSynthesis.cancel()}catch{}m.classList.add('on');g('Je t’écoute…');
  try{const alts=await hear(TAG[L],t=>g(t));if(OR!==o||o.items[o.i]!==x)return;const b=o.kind==='q'?{a:alts[0]||'',hit:[],r:0}:best(alts,x.t);if(!x.res||o.kind==='q'||b.r>=x.res.r||b.a)x.res=b;drawOral(false)}
  catch(e){if(OR===o){m.classList.remove('on');g(e.message)}}};
function endOral(){const o=OR,F=flame();OR=null;rapState(F,0);$('#app').innerHTML=`<div class="hero"><span class="big" aria-hidden="true">${BIG[L]}</span><div class="fill"></div><h1 class="st">${o.said?`${o.ok} sur ${o.said} bien dites`:'Terminé'}</h1>${flameBar(F)}</div><main><section class="box"><button class="btn" data-a="go" data-v="talk">Continuer à parler</button><button class="btn alt" data-a="go" data-v="home">Retour à l'accueil</button></section></main>`;scrollTo(0,0)}
const oralHTML=()=>oralOK()?`<section class="box"><h2>À voix haute, sans IA</h2><p class="mute">Ton téléphone écoute et vérifie chaque mot. Il faut Internet et l'accès au micro.</p><button class="btn" data-a="oRep">Répéter 8 phrases</button><button class="btn alt" data-a="oQ">Répondre à 5 questions</button><h3>Jouer un dialogue</h3><div class="rows">${DIA[L].map((d,i)=>`<button data-a="oDia" data-v="${i}"><span>${esc(d.f)}</span><small>${LV(d.n)}</small></button>`).join('')}</div></section>`:inClaude()?'':`<p class="mute">Ce navigateur ne sait pas écouter ta voix. Ouvre l'appli avec Chrome sur Android.</p>`;
