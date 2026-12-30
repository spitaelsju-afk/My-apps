"use strict";
const BY=Object.fromEntries(LES.map(l=>[l.id,l]));
const blank=()=>({cards:{},days:{},notes:{},extra:[],read:{},th:1.4,m:{},placed:0,k:0,t:0});
const APP='aero',APPURL='https://spitaelsju-afk.github.io/My-apps/aero/';let APPN='Concevoir ce qui vole';
let view='home',S=null,track='A';
applyLang();
Store.open('aero',['prog'],blank,(s,loaded)=>{const e=$('#sync');if(e)e.textContent=syncText();if(loaded&&!S&&view!=='lesson')draw()});
const st=()=>Store.get('prog');
const flame=()=>flameOf([st().days]);
const syncText=()=>({sync:'Progrès sauvegardés sur ton compte',wait:'Sauvegarde en attente de connexion',local:'Progrès sauvegardés sur cet appareil'})[Store.state];
const tex=t=>window.katex?katex.renderToString('\\displaystyle '+t,{throwOnError:false}):`<code>${esc(t)}</code>`;
const mast=id=>st().m[id]??0,pct=id=>Math.round(mast(id)*100);
const LEV=t=>t<1.5?'Bases':t<2.3?'Avant-projet':t<3?'Conception détaillée':'Expert';
// Prochaine leçon : prérequis acquis, maîtrise la plus faible, difficulté proche du niveau
const nextLes=tr=>LES.filter(l=>(!tr||l.id[0]===tr)&&mast(l.id)<.75).map(l=>[l,l.pre.filter(p=>mast(p)<.45).length*3+Math.abs(l.d-st().th)*.6+(st().read[l.id]?-.5:0)+LES.indexOf(l)%12*.05]).sort((a,b)=>a[1]-b[1])[0]?.[0];

const ALL=LES.flatMap(l=>[...l.q.map((_,i)=>({id:l.id+':q'+i,l,i})),...l.pb.map((_,i)=>({id:l.id+':p'+i,l,i,p:1})),...EXTRA(l)]);
const kind=x=>x.p?'p':x.k||'q';
const find=id=>ALL.find(x=>x.id===id);
const rnd=(a,b,s)=>+(a+Math.round(Math.random()*Math.round((b-a)/s))*s).toFixed(4);
function make(x){if(x.k)return makeX(x);if(x.p)return{x,b:x.l.d+.6,g:0,...x.l.pb[x.i](rnd)};const q=x.l.q[x.i];return{x,b:x.l.d+.1,g:.33,q:q[0],ans:q[1],why:q[4],opts:shuffle(q.slice(1,4))}}
function pick(){const s=st(),u=S.used,free=ALL.filter(x=>!u.has(x.id));
  if(S.les){if(S.i<S.n){const c=shuffle(free.filter(x=>x.l.id===S.les)),w=[['v','m'],['q'],['s','o','m'],['e','q'],['p'],['s','o','q']][S.i%6];return shuffle(w).map(k=>c.find(x=>kind(x)===k&&(k==='p'||!S.k?.includes(k)||k==='q'))).find(Boolean)||c.find(x=>kind(x)!==S.k?.at(-1))||c[0]||null}return find(S.redo.shift())||null}
  if(S.test){if(S.i>=S.n)return null;const c={};for(const id of u)c[id.split(':')[0]]=1;
    return free.filter(x=>!c[x.l.id]&&x.l.id[0]===(S.i%2?'H':'A')&&!x.k&&(S.i%3===2)===!!x.p).sort((a,b)=>Math.abs(a.l.d-s.th)-Math.abs(b.l.d-s.th)+(Math.random()-.5)*.4)[0]||free[0]}
  if(S.i>=S.n)return find(S.redo.shift())||null;
  const d=due(s.cards).filter(k=>!u.has(k)&&find(k));if(d.length&&S.i%3<2)return find(d[0]);
  return free.filter(x=>s.read[x.l.id]&&!s.cards[x.id]).map(x=>[x,mast(x.l.id)+(S.k?.slice(-2).includes(kind(x))?.5:0)+Math.random()*.25]).sort((a,b)=>a[1]-b[1])[0]?.[0]||(d[0]&&find(d[0]))||free.map(x=>[x,Math.abs(x.l.d-s.th)+Math.random()*.6+(s.read[x.l.id]?0:.6)]).sort((a,b)=>a[1]-b[1])[0]?.[0]}
function start(o={}){const F0=flame();S={lit:F0.done,i:0,n:10,ok:0,used:new Set(),redo:[],miss:[],...o};step()}
function step(){const x=pick();S.done=null;if(!x)return finish();S.used.add(x.id);(S.k??=[]).push(kind(x));S.q=make(x);S.h=0;S.out=null;drawQ()}
acts.start=()=>start();acts.test=()=>{st().k=0;start({test:1,n:14})};acts.drill=id=>start({les:id,n:6});acts.next=()=>step();acts.quit=()=>{S=null;draw();scrollTo(0,0)};
const num=t=>{const s=t.trim().replace(/[\s\u202f\u00a0]/g,'').replace(',','.').replace(/[x×*]10\^?/i,'e');return s===''?NaN:Number(s)};
function answer(val,ok){if(S.done)return;const q=S.q,s=st(),id=q.x.l.id;S.done={val,ok};if(S.h===3&&ok)return assisted();
  const n=s.k++,p=q.g+(1-q.g)/(1+Math.exp(-1.7*(s.th-q.b))),d=(s.placed||n>20?Math.max(.08,.4/Math.sqrt(1+n/5)):.45)*((ok?1:0)-p);s.th=clamp(s.th+d,.8,3.6);
  const w=q.x.p?.3:.2;s.m[id]=clamp(ok?mast(id)+(1-mast(id))*w*(S.test?1.6:1):mast(id)*(1-w),0,1);
  if(S.test&&ok)for(const k of q.x.l.pre)s.m[k]=Math.max(mast(k),.45);
  review(s.cards,q.x.id,ok,s.th-q.b>.7?1.3:1);tally(s,ok);S.i++;if(ok)S.ok++;else{S.miss.push(q.x);if(!S.test&&S.redo.length<4&&!S.redo.includes(q.x.id))S.redo.push(q.x.id)}
  Store.save('prog');if(S.test)return step();drawQ()}
acts.opt=v=>answer(v,v===S.q.ans);acts.dunno=()=>answer('',false);
acts.checkNum=()=>{const v=$('#num').value,n=num(v);if(!Number.isFinite(n)){$('#hint').textContent='Écris un nombre, par exemple 12,5.';return}answer(v,Math.abs(n-S.q.a)<=Math.max(Math.abs(S.q.a)*.03,1e-9))};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='num'&&!S?.done)acts.checkNum()});
const sig=a=>{const p=Math.abs(a);return f(a,p>=100?0:p>=10?1:p>=1?2:p>=.1?3:p>=.01?4:5)};
// Réponse donnée après lecture de la solution : compte pour l'objectif du jour, pas pour la maîtrise, et la question revient
function assisted(){const q=S.q,s=st();review(s.cards,q.x.id,false);tally(s,true);S.i++;S.ok++;if(!S.test&&S.redo.length<4&&!S.redo.includes(q.x.id))S.redo.push(q.x.id);Store.save('prog');if(S.test)return step();drawQ()}
function drawQ(){const q=S.q,d=S.done,l=q.x.l;
  $('#app').innerHTML=`<div class="ses"><div class="top"><button class="link" data-a="quit">Quitter</button><div><i style="width:${Math.min(100,S.i/S.n*100)}%"></i></div><span class="mute">${Math.min(S.i+(d?0:1),S.n)}/${S.n}</span></div><p class="mute">${esc(l.t)}</p>${q.lab?`<p data-nt><b>${esc(q.lab)}</b></p>`:''}<p class="ask">${txa(q.q)}</p>${symBox(l.id,q.q+(q.opts?" "+q.opts.join(" "):"")+(d?" "+(q.why||q.s):""))}${q.m||q.o?`<div data-nt class="box">${bodyX(q,d)}</div>`:q.opts?`<div class="opts">${q.opts.map(o=>`<button data-a="opt" data-v="${esc(o)}" ${d||o===S.out?'disabled':''} class="${o===S.out&&!d?'gone':d?(o===q.ans?'good':o===d.val?'bad':''):''}">${tx(o)}</button>`).join('')}</div>`:`<div class="ans"><input id="num" inputmode="text" autocomplete="off" aria-label="Ta réponse" ${d?`disabled value="${esc(d.val)}"`:''}><b>${esc(q.u)}</b></div><p class="mute" id="hint">Tolérance de 3 %. ρ = 1,225 kg/m³, g = 9,81 m/s².</p>${d?'':`<button class="btn" data-a="checkNum">Vérifier</button>`}`}
  ${d?`<div class="fb ${d.ok?'good':'bad'}" role="status"><b>${d.ok?'Juste':q.m?L2('Tout est associé, avec quelques erreurs','All matched, with a few mistakes'):q.o?L2('Pas dans cet ordre','Not in this order'):'Réponse : '+tx(q.ans??sig(q.a)+' '+q.u)}</b>${d.ok&&!q.opts&&!q.m&&!q.o?`<p>Valeur calculée : ${esc(sig(q.a)+' '+q.u)}</p>`:''}${d.ok?'':`<div data-nt><p>${txa(ideaOf(q))}</p></div>`}<p>${txa(q.why||L2('Méthode : ','Method: ')+q.s)}</p>${q.x.p?`<div data-nt>${stepBox(q)}</div>`:''}<div style="display:flex;gap:18px;flex-wrap:wrap">${hasAI()?`<button class="link" data-a="why">Explication de l'IA</button>`:''}</div><div id="why" data-nt></div></div><div class="end"><button class="btn" id="go" data-a="next">Continuer</button></div>`:`${helpBox(q,d)}<div class="end"><button class="link" data-a="dunno">Je ne sais pas</button></div>`}</div>`;
  if(d){$('#go').focus({preventScroll:true});$('#go').scrollIntoView({block:'nearest'})}else scrollTo(0,0)}
const plainAsk=()=>L2('Écris en français, sans LaTeX : formules en texte simple (ρ, Ω, √, ²).','Écris ta réponse en anglais, sans LaTeX : formules en texte simple (ρ, Ω, √, ²).');
acts.why=async(_,b)=>{const q=S.q,w=$('#why');b.disabled=true;w.textContent="L'IA réfléchit…";try{w.innerHTML=md(await ask(`Tu es professeur de conception aéronautique. Leçon : ${q.x.l.t}. Question : ${q.q} Bonne réponse : ${q.ans??sig(q.a)+' '+q.u}. ${q.s?'Méthode : '+q.s+'.':''} Réponse de l'étudiant : ${S.done.val||'aucune'}. Explique pas à pas avec les nombres et leurs unités, dis d'où vient probablement son erreur s'il s'est trompé, et donne le sens physique. 150 mots maximum. ${plainAsk()}`))}catch(e){w.textContent=e.message;b.disabled=false}};
function finish(){const s=st(),t=S.test,id=S.les;if(t)s.placed=Date.now();Store.save('prog');const n=nextLes(),F=flame();rapState(F,0);
  $('#app').innerHTML=`<div class="hero">${plane()}<h1>${t?LEV(s.th):`${S.ok} sur ${S.i} justes`}</h1><p>${t?'Niveau de départ estimé. Les leçons proposées en tiennent compte.':id?`Maîtrise de la leçon : ${pct(id)} %`:`Niveau : ${LEV(s.th)}`}</p>${flameBar(F)}</div><main>${F.done&&!S.lit?`<section class="box"><h2>Flamme ${F.n>1?'gardée':'allumée'} : ${jours(F.n)}</h2><p>Objectif de ${F.goal} exercices atteint. Reviens demain pour continuer.</p></section>`:''}${S.miss.length?`<section><h2>${t?'Tes lacunes':'À revoir'}</h2><div class="rows">${[...new Set(S.miss.map(x=>x.l))].map(l=>`<button data-a="lesson" data-v="${l.id}"><span>${esc(l.t)}</span><small>Ouvrir</small></button>`).join('')}</div></section>`:''}<section class="box">${n?`<button class="btn" data-a="lesson" data-v="${n.id}">Leçon conseillée : ${esc(n.t)}</button>`:''}<button class="btn alt" data-a="go" data-v="home">Retour à l'accueil</button></section></main>`;scrollTo(0,0)}

// --- Dessin : rotor coaxial et avion, vus de dessus
function plane(){const bl=(a,c,w)=>`<rect x="-6" y="-${128}" width="${w}" height="128" fill="${c}" transform="rotate(${a})"/>`;
return`<svg viewBox="0 0 680 300" role="img" aria-label="Plan d'un avion et d'un rotor coaxial vus de dessus"><g transform="translate(205 152)"><path d="M-9-128Q0-150 9-128L13-52 196-24V0L13 14 7 92 62 112V126L0 120-62 126V112L-7 92-13 14-196 0V-24L-13-52Z" fill="#fff"/><path d="M0-141V120L62 126V112L7 92 13 14 196 0V-24L13-52 9-128Q5-140 0-141Z" fill="#17191b" opacity=".12"/><path d="M-6-92Q0-104 6-92L7-66H-7Z" fill="#17191b"/><path d="M-34-137H34" stroke="#17191b" stroke-width="5"/></g><g transform="translate(535 150)"><circle r="132" fill="#17191b"/><circle r="132" fill="none" stroke="#fff" stroke-width="2"/><path d="M-20-50Q0-80 20-50L24 26Q12 60 5 74V112H-5V74Q-12 60-24 26Z" fill="#ff5a1f"/>${[15,135,255].map(a=>bl(a,'#8d9296',12)).join('')}${[60,180,300].map(a=>bl(a,'#fff',12)).join('')}<circle r="15" fill="#fff"/><circle r="6" fill="#17191b"/></g></svg>`}

// --- Calculateurs
const cur={};
function toolHTML(l){const t=l.tool;if(!t)return'';cur[l.id]??=(()=>{const o=Object.fromEntries(t.s.map(s=>[s[0],s[5]]));try{Object.assign(o,JSON.parse(localStorage.getItem('tool:'+l.id)))}catch{}return o})();
  return`<section class="tool"><h2>${esc(t.t)}</h2>${t.plot?`<svg class="plot" id="plot" role="img" aria-label="${esc(t.t)}"></svg>`:''}<div class="outs" id="outs"></div>${t.s.map(s=>`<label class="sl" for="s-${s[0]}"><span>${tx(s[1])}</span><b id="o-${s[0]}"></b><input type="range" id="s-${s[0]}" data-k="${s[0]}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${cur[l.id][s[0]]}"></label>`).join('')}<button class="link" style="justify-self:start" data-a="resetTool" data-v="${l.id}">Valeurs de départ</button></section>`}
acts.resetTool=id=>{cur[id]=Object.fromEntries(BY[id].tool.s.map(s=>[s[0],s[5]]));for(const s of BY[id].tool.s)$('#s-'+s[0]).value=s[5];runTool(id)};
function runTool(id){const t=BY[id].tool,v=cur[id];for(const s of t.s)$('#o-'+s[0]).textContent=f(v[s[0]],3)+(s[6]?' '+s[6]:'');
  $('#outs').innerHTML=t.out(v).map(([a,b])=>`<div><b>${esc(b)}</b><span>${tx(a)}</span></div>`).join('');if(t.plot)chart($('#plot'),t.plot(v));try{localStorage.setItem('tool:'+id,JSON.stringify(v))}catch{}}
document.addEventListener('input',e=>{if(e.target.dataset?.k){cur[open][e.target.dataset.k]=+e.target.value;runTool(open)}if(e.target.id==='note'){clearTimeout(nt);const v=e.target.value,id=open;st().notes[id]={v,t:Date.now()};nt=setTimeout(()=>Store.save('prog'),700)}});
let nt=0,open=null;
const ticks=(a,b,n)=>{const r=(b-a)/n,m=10**Math.floor(Math.log10(r)),s=[1,2,5,10].map(k=>k*m).find(k=>k>=r)||r,o=[];for(let x=Math.ceil(a/s-1e-9)*s;x<=b+s*1e-6;x+=s)o.push(+x.toPrecision(8));return o};
function chart(el,p){const W=el.clientWidth||340,H=240,L=52,B=44,Rr=12,T=26,ys=p.ys.flatMap(s=>s.y).filter(Number.isFinite);if(!ys.length){el.innerHTML='<text x="16" y="120">Aucune solution avec ces valeurs</text>';return}
  const x0=p.x[0],x1=p.x[p.x.length-1];let a=Math.min(...ys),b=Math.min(p.ymax??1/0,Math.max(...ys));if(p.y0===0)a=Math.min(0,a);if(b-a<1e-9)b=a+1;b+=(b-a)*.06;
  const X=x=>L+(x-x0)/(x1-x0)*(W-L-Rr),Y=y=>H-B-(y-a)/(b-a)*(H-B-T),col=['var(--mute)','var(--ok)','var(--ko)','var(--link)'],C=i=>p.ys.length===1?'var(--link)':i===p.ys.length-1?'var(--link)':col[i];
  let g=ticks(a,b,4).map(y=>`<path d="M${L} ${Y(y)}H${W-Rr}" stroke="var(--line)"/><text x="${L-6}" y="${Y(y)+5}" text-anchor="end">${f(y,Math.abs(b)<.2?3:2)}</text>`).join('')+ticks(x0,x1,W<420?4:6).map(x=>`<text x="${X(x)}" y="${H-B+18}" text-anchor="middle">${f(x,2)}</text>`).join('')+`<text x="${W-Rr}" y="${H-5}" text-anchor="end">${esc(p.xl)}</text><text x="4" y="14">${esc(p.yl)}</text>`;
  if(p.mk>=x0&&p.mk<=x1)g+=`<path d="M${X(p.mk)} ${T}V${H-B}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  const used=[];p.ys.forEach((s,i)=>{let d='',pen=0;p.x.forEach((x,j)=>{const y=s.y[j];if(!Number.isFinite(y)||y>b){pen=0;return}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=1});g+=`<path d="${d}" fill="none" stroke="${C(i)}" stroke-width="${i===p.ys.length-1?3.5:2.5}" stroke-linejoin="round"/>`});
  if(p.ys.length>1){let x=W-Rr;for(let i=p.ys.length-1;i>=0;i--){const n=p.ys[i].n;g+=`<text x="${x}" y="14" text-anchor="end" style="fill:${C(i)};font-weight:600">${esc(n)}</text>`;x-=n.length*7.4+12}}
  el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=g}
addEventListener('resize',()=>{if(view==='lesson'&&open&&!S&&$('#plot'))runTool(open)});

// --- Leçon
acts.lesson=id=>{S=null;view='lesson';open=id;const l=BY[id],s=st();s.read[id]=1;Store.save('prog');
  const p=t=>`<p>${mda(t)}</p>`,weak=l.pre.filter(x=>mast(x)<.45);
  $('#app').innerHTML=`<main style="padding-top:12px"><div class="box"><div class="bar2"><button class="link" data-a="back">Retour aux leçons</button>${lgSw()}</div><h1>${esc(l.t)}</h1><p class="mute">${id[0]==='A'?'Avion':'Hélicoptère'}, ${['bases','avant-projet','approfondi'][l.d-1]}. Maîtrise ${pct(id)} %.</p>${weak.length?`<p class="mute">À voir avant : ${weak.map(x=>`<button class="link" data-a="lesson" data-v="${x}">${esc(BY[x].t)}</button>`).join(', ')}</p>`:''}</div>
  <section class="box" data-nt><p><b>${esc(L2(...PED[id].b))}</b></p><button class="btn" data-a="guide" data-v="${id}">${L2('Leçon guidée (5 min)','Guided lesson (5 min)')}</button><div class="fb"><b>${L2('Une image pour commencer','A picture to start with')}</b><p>${esc(L2(...PED[id].m))}</p></div></section>
  <section class="box">${l.txt.map(p).join('')}</section>${animHTML(id)}${toolHTML(l)}
  <section><h2>Les relations à connaître</h2>${l.fx.map(([t,d],i)=>`<div class="fx"><div>${tex(t)}</div><p class="mute">${tx(d)}</p>${legend(id,i)}</div>`).join('')}</section>
  ${l.ex?`<section class="box"><h2>Contrôle sur un cas réel</h2>${p(l.ex)}</section>`:''}
  <section class="box"><h2>Le piège</h2>${p(l.trap)}</section>
  <section class="box"><h2>Exemple résolu</h2><div id="exo"></div><button class="link" style="justify-self:start" data-a="exo">Un autre exemple</button></section>
  <button class="btn" data-a="drill" data-v="${id}">M'entraîner (6 questions)</button>
  <section><h2>En vidéo</h2><p class="mute">En anglais, sur YouTube. Active les sous-titres au besoin.</p>${VID[id].map(videoHTML).join('')}</section>
  <section class="box"><h2>Applique à ton projet</h2>${p(l.do)}<textarea id="note" rows="5" aria-label="Tes notes de projet" placeholder="Tes hypothèses, calculs et choix">${esc(s.notes[id]?.v||'')}</textarea>${canHear()?`<button class="btn alt" data-a="dict" data-v="note">Dicter</button>`:''}<button class="btn alt" data-a="crit">${hasAI()?"Faire critiquer par l'IA":'Copier pour le faire critiquer par Claude'}</button><div id="crit" role="status"></div></section>
  <section class="box"><h2>Poser une question</h2><textarea id="qst" rows="2" aria-label="Ta question sur la leçon" placeholder="Ex. : pourquoi κ vaut 1,15 ?"></textarea>${canHear()?`<button class="btn alt" data-a="dict" data-v="qst">Poser la question à voix haute</button>`:''}<button class="btn alt" data-a="tutor">${hasAI()?"Demander à l'IA":'Copier la question pour Claude'}</button><div id="tut" role="status"></div>${hasAI()?`<button class="link" style="justify-self:start" data-a="readTut">Écouter la réponse</button>`:''}</section>
  <p class="mute">Pour aller plus loin : ${esc(l.ref)}.</p></main>`+nav();
  if(l.tool)runTool(id);exN=0;acts.exo();startAnim(id);scrollTo(0,0)};
const legend=(id,i)=>`<div class="leg">${(LEG[id][i]||'').split(' ').filter(Boolean).map(k=>{const s=SY[k];return`<div><span>${texIn(s[0])}</span><span>${tx(s[1])}</span><span>${esc(s[2])}</span></div>`}).join('')}</div>`;
const texIn=t=>window.katex?katex.renderToString(t,{throwOnError:false}):esc(t);
let exN=0;acts.exo=()=>{const l=BY[open],e=l.pb[exN++%l.pb.length](rnd);$('#exo').innerHTML=`<div class="fb"><p><b>${txa(e.q)}</b></p><p>${L2('Méthode : ','Method: ')}${txa(e.s)}</p>${symBox(l.id,e.q+' '+e.s)}<p>Résultat : <b>${esc(sig(e.a)+' '+e.u)}</b></p></div>`};
// Animations
const animHTML=id=>{const a=ANI[id];if(!a)return'';const s=a.s;return`<section class="box"><h2>${esc(a.t)}</h2><canvas class="anim" id="anim" role="img" aria-label="${esc(a.cap)}"></canvas><label class="sl" for="an"><span>${esc(s[0])}</span><b id="anv"></b><input type="range" id="an" min="${s[1]}" max="${s[2]}" step="${s[3]}" value="${s[4]}"></label><p class="mute">${esc(a.cap)}</p><button class="link" style="justify-self:start" data-a="pause">Pause</button></section>`};
let raf=0,playing=true,clock=0;
acts.pause=(_,b)=>{playing=!playing;b.textContent=playing?'Pause':'Lecture'};
function startAnim(id){cancelAnimationFrame(raf);const a=ANI[id],cv=$('#anim');if(!a)return;playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;$('[data-a=pause]').textContent=playing?'Pause':'Lecture';clock=playing?0:1.3;let last=performance.now(),vis=true;
  const probe=n=>{const e=document.createElement('i');e.style.color=`var(--${n})`;cv.after(e);const c=getComputedStyle(e).color;e.remove();return c};let C,cn=0;
  const frame=now=>{if(!cv.isConnected)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(playing)clock+=dt;const r=cv.getBoundingClientRect();vis=r.bottom>0&&r.top<innerHeight;
    if(vis){if(cn++%60===0)C=Object.fromEntries(['ink','main','line','mute','ok','ko','link'].map(n=>[n,probe(n)]));const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w*d|0||cv.height!==h*d|0){cv.width=w*d|0;cv.height=h*d|0}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.lineCap='round';x.lineJoin='round';const v=+$('#an').value;$('#anv').textContent=f(v,2)+(a.s[5]?' '+a.s[5]:'');a.draw(x,w,h,clock,v,C)}
    raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)}
acts.back=()=>{view='path';track=open[0];draw();scrollTo(0,0)};
const ctx=()=>{const l=BY[open],v=l.tool&&l.tool.out(cur[open]).map(x=>x.join(' : ')).join(' ; ');return`Leçon « ${l.t} » : ${l.txt.join(' ')} Relations : ${l.fx.map(x=>x[0]).join(' | ')}.${v?` Calculateur de l'étudiant : ${l.tool.s.map(s=>s[1]+' '+cur[open][s[0]]+' '+s[6]).join(', ')} donne ${v}.`:''}`};
async function run(b,out,prompt){if(!hasAI()){out.className='fb';return toClaude(out,prompt)}b.disabled=true;out.className='fb';out.textContent="L'IA réfléchit…";try{out.innerHTML=md(await ask(prompt,{onText:({text})=>{out.innerHTML=md(text)}}))}catch(e){out.textContent=e.message}b.disabled=false}
acts.crit=(_,b)=>{const v=$('#note').value.trim();if(!v){$('#crit').textContent='Écris d’abord tes hypothèses ou ton calcul.';return}run(b,$('#crit'),`Tu es ingénieur en chef et tu fais la revue de conception d'un étudiant en aéronautique. ${ctx()} Travail demandé : ${BY[open].do} Son travail : « ${v} ». Sois exigeant et précis : 1) ce qui est juste, 2) erreurs de physique, d'unités ou d'ordre de grandeur, en refaisant les calculs, 3) l'hypothèse la plus fragile, 4) la vérification externe à faire (essai publié, appareil existant, expert). Ne valide rien que tu n'as pas pu vérifier. 250 mots maximum. ${plainAsk()}`)};
acts.tutor=(_,b)=>{const v=$('#qst').value.trim();if(!v){$('#tut').textContent='Écris ta question.';return}run(b,$('#tut'),`Tu es professeur de conception d'avions et d'hélicoptères. ${ctx()} Niveau de l'étudiant : ${LEV(st().th)}. Question : « ${v} ». Réponds avec rigueur, un exemple chiffré si utile, et signale ce qui est incertain. 200 mots maximum. ${plainAsk()}`)};

// Micro : dicte dans un champ ; une question dictée part toute seule si une IA est connectée
acts.dict=async(id,b)=>{const e=$('#'+id),t0=b.textContent;if(b.dataset.on){hearStop();return}b.dataset.on=1;b.textContent=L2('J’écoute… touche pour finir','Listening… tap to finish');
  const base=e.value.trim();try{const[t]=await hear(L2('fr-FR','en-US'),p=>{e.value=(base+' '+p).trim()});e.value=(base+' '+t).trim();e.dispatchEvent(new Event('input',{bubbles:true}));if(id==='qst'&&hasAI())$('[data-a=tutor]').click()}catch(x){(id==='qst'?$('#tut'):$('#crit')).textContent=x.message}delete b.dataset.on;b.textContent=t0};
acts.readTut=()=>{const t=$('#tut').textContent.trim();if(!t||!self.speechSynthesis)return;if(speechSynthesis.speaking){speechSynthesis.cancel();return}const u=new SpeechSynthesisUtterance(t);u.lang=L2('fr-FR','en-US');speechSynthesis.speak(u)};

// --- Écrans
const nav=()=>`<nav aria-label="Navigation">${[['home','Accueil'],['path','Leçons'],['calc','Calculs'],['glos','Sigles'],['prog','Progrès']].map(([v,t])=>`<button data-a="go" data-v="${v}" ${view===v||(view==='lesson'&&v==='path')?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
acts.go=v=>{view=v;draw();scrollTo(0,0)};acts.track=v=>{track=v;draw()};
const row=l=>`<button data-a="lesson" data-v="${l.id}"><span>${esc(l.t)}</span><small>${pct(l.id)} %</small><span class="bar"><i style="width:${pct(l.id)}%"></i></span></button>`;
const tracks=()=>`<div class="chips" role="group" aria-label="Parcours"><button data-a="track" data-v="A" aria-pressed="${track==='A'}">Avion</button><button data-a="track" data-v="H" aria-pressed="${track==='H'}">Hélicoptère</button></div>`;
function draw(){S=null;open=null;const s=st(),begun=s.placed||s.k>12,D=due(s.cards).filter(find).length;let h='';if(view==='lesson')view='path';
  if(view==='home'){const a=nextLes('A'),b=nextLes('H');h=`<div class="hero"><div class="bar2"><span></span>${lgSw()}</div>${plane()}<h1>${begun?LEV(s.th):'Concevoir ce qui vole'}</h1>${flameBar(flame())}<button class="btn dark" data-a="${begun?'start':'test'}">${begun?(D?`Réviser (${D} à revoir)`:'Séance de 10 questions'):'Situer mon niveau (14 questions)'}</button></div><main><section><h2>Leçons conseillées</h2><div class="rows">${[a,b].filter(Boolean).map(row).join('')||'<p>Toutes les leçons sont maîtrisées. Continue les révisions.</p>'}</div></section><section class="box"><h2>Cette semaine</h2>${weekBars(s)}</section><p class="mute" id="sync">${syncText()}</p></main>`}
  if(view==='path')h=`<main><section class="box"><h1>Leçons</h1>${tracks()}<div class="rows">${LES.filter(l=>l.id[0]===track).map(row).join('')}</div></section></main>`;
  if(view==='calc')h=`<main><section class="box"><h1>Calculateurs</h1><p class="mute">Ordres de grandeur d'avant-projet. À recouper avant tout choix réel.</p>${tracks()}<div class="rows">${LES.filter(l=>l.tool&&l.id[0]===track).map(l=>`<button data-a="calc" data-v="${l.id}"><span>${esc(l.tool.t)}</span><small>Ouvrir</small></button>`).join('')}</div></section></main>`;
  if(view==='glos')h=`<main><section class="box"><div class="bar2"><h1>Abréviations et symboles</h1>${lgSw()}</div><p class="mute">Touche une ligne pour l'explication. Dans les leçons, touche tout sigle souligné en pointillés.</p><input id="gq" type="search" value="${esc(gq)}" placeholder="Chercher un sigle ou un mot" aria-label="Chercher un sigle ou un mot"><div id="gls" class="box">${glossary()}</div></section></main>`;
  if(view==='prog'){const av=t=>{const x=LES.filter(l=>l.id[0]===t);return Math.round(x.reduce((a,l)=>a+mast(l.id),0)/x.length*100)},n=Object.entries(s.notes).filter(([k,x])=>x.v?.trim()&&BY[k]);
   h=`<main><section class="box"><h1>${LEV(s.th)}</h1><div class="outs"><div><b>${av('A')} %</b><span>Avion</span></div><div><b>${av('H')} %</b><span>Hélicoptère</span></div></div>${weekBars(s)}</section>${n.length?`<section><h2>Carnet de projet</h2><div class="rows">${n.map(([k,x])=>`<button data-a="lesson" data-v="${k}"><span>${esc(BY[k].t)}<br><span class="mute" data-nt>${esc(x.v.slice(0,90))}</span></span><small>Ouvrir</small></button>`).join('')}</div></section>`:''}${flameInfo(flame())}${aiHTML()}${rapHTML()}${backupHTML()}<section class="box"><button class="btn alt" data-a="test">Refaire le diagnostic</button><button class="link" data-a="reset">Effacer mes réponses</button><p class="mute" id="sync">${syncText()}</p></section></main>`}
  $('#app').innerHTML=h+nav();APPN=L2('Concevoir ce qui vole','Designing things that fly');rapState(flame(),D)}
acts.calc=id=>{acts.lesson(id);document.querySelector('.tool').scrollIntoView()};
acts.reset=(_,b)=>{if(b.dataset.sure){const n=st().notes;Object.assign(st(),blank(),{reset:Date.now(),notes:n,days:st().days});Store.save('prog');draw()}else{b.dataset.sure=1;b.textContent='Toucher encore pour tout effacer (tes notes restent)'}};
draw();
