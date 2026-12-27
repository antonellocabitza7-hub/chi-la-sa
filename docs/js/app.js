import {Motore,MODI,LUNGHEZZE,RILANCI,AIUTI,pulisci} from './motore.js';
import {CATEGORIE,NOME,totale} from './mazzo.js';
import {loghi} from './banca.js';
import {scene} from './scene.js';
import {Rete,nuovoCodice} from './rete.js';
import {foto} from './banca.js';
import * as D from './disegni.js';
import {sblocca,setMuto,fx,suona,zitto} from './suoni.js';

const $=s=>document.querySelector(s),app=$('#app'),strato=$('#strato');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fermo=matchMedia('(prefers-reduced-motion: reduce)');
const KCOL={musica:'#ffd23f',bandiere:'#ffb3d1',geografia:'#9fe0ff',storia:'#ffc7bf',sport:'#ffd23f',spettacolo:'#ffb3d1',gossip:'#9fe0ff',cultura:'#ffc7bf',scienza:'#ffd23f',immagini:'#ffb3d1',sardegna:'#9fe0ff',voidue:'#ff9d8f',marchi:'#ffc7bf',frasi:'#ffd23f',disegni:'#ffb3d1',rebus:'#9fe0ff',proverbi:'#ffc7bf'};

// ---- memoria del telefono
const BASE={id:Math.random().toString(36).slice(2,12),nome:'',muto:false,imp:{modo:'misto',lung:'media',cat:CATEGORIE.map(c=>c[0]),audio:'tutti'},pers:[],usate:[],storico:{},sess:null,record:0};
let memo=BASE;try{memo={...BASE,...JSON.parse(localStorage.getItem('chilasa')||'{}')}}catch{}
memo.imp={...BASE.imp,...memo.imp};memo.pers=pulisci(memo.pers);
const salva=()=>{try{localStorage.setItem('chilasa',JSON.stringify(memo))}catch{}};
setMuto(memo.muto);

// ---- stato di questo telefono
let vista='inizio',G=null,avviso='',dialogo=null,errore='';
// G={ruolo:'ospite'|'sfidante'|'solo',codice,rete,mot,S,uscito,nato}
const io=()=>G.ruolo==='sfidante'?1:0;
const online=()=>G?.rete?.attiva;
const altroVivo=()=>G.ruolo==='solo'||(!G.uscito&&Date.now()-Math.max(G.rete.ultimo,G.nato)<10000);

function apriRete(){G.nato=Date.now();G.rete=new Rete({codice:G.codice,id:memo.id,suMessaggio:arriva,suStato:()=>disegna()})}
function crea(solo){sblocca();chiudi(false);G={ruolo:solo?'solo':'ospite',codice:solo?'':nuovoCodice(),uscito:false};
  G.mot=new Motore({usate:new Set(memo.usate)});G.S=G.mot.S;Object.assign(G.S.imp,structuredClone(memo.imp));if(!solo)apriRete();
  fai({t:'entra',id:memo.id,nome:memo.nome,pers:memo.pers});if(solo)fai({t:'inizia',solo:true})}
function entra(codice){sblocca();chiudi(false);G={ruolo:'sfidante',codice,S:null,uscito:false};apriRete();presentati();disegna()}
const presentati=()=>G.rete.sicuro({t:'entra',nome:memo.nome,pers:memo.pers});
function riprendi(){sblocca();const s=memo.sess;if(!s)return;G={ruolo:s.ruolo,codice:s.codice,uscito:false,S:s.S||null};
  if(s.ruolo!=='sfidante'){G.mot=new Motore({usate:new Set(memo.usate),S:s.S});G.S=G.mot.S;if(G.S.timer)G.S.timer={k:++G.S.k,ms:G.S.timer.ms};G.S.v+=5}
  if(s.ruolo!=='solo')apriRete();if(s.ruolo==='sfidante'){G.S=null;presentati()}else dopo()}
function chiudi(dimentica=true){if(G){if(G.rete){G.rete.manda({t:'via'});const r=G.rete;setTimeout(()=>r.chiudi(),600)}clearTimeout(G.sveglia);zitto()}G=null;if(dimentica){memo.sess=null;salva()}}

function arriva(m){if(!G)return;if(m.t!=='via')G.uscito=false;
  if(G.ruolo==='ospite'){const x=G.mot.S.g[1];
    if(m.t==='entra'){fai({t:'entra',id:m.da,nome:m.nome,pers:m.pers});if(G.mot.S.g[1]?.id!==m.da)G.rete.manda({t:'pieno',per:m.da});else spedisci()}
    else if(x?.id===m.da){if(m.t==='a'&&['prenota','rispondi','rilancia','sentiamo','scegli','aiuto','avanti','ancora'].includes(m.a?.t))fai({...m.a,p:1});
      else if(m.t==='chiedi')spedisci();else if(m.t==='via'){if(G.S.fase==='sala')fai({t:'caccia'});else{G.uscito=true;disegna()}}}}
  else{if(m.t==='s'&&(!G.S||m.S.v>=G.S.v)){const prima=G.S;G.S=m.S;memo.sess={ruolo:'sfidante',codice:G.codice,t:Date.now()};salva();novita(prima);disegna()}
    else if(m.t==='h'&&(!G.S||m.v>G.S.v))G.rete.manda({t:G.S?'chiedi':'entra',nome:memo.nome,pers:memo.pers});
    else if(m.t==='pieno'){chiudi();vista='codice';errore='In questa partita ci sono già due giocatori.';disegna()}
    else if(m.t==='via'){G.uscito=true;disegna()}}}
function spedisci(){for(const[k,x]of G.rete.attesa)if(x.m.t==='s')G.rete.attesa.delete(k);G.rete.sicuro({t:'s',S:{...G.S,g:G.S.g.map(({pers,...g})=>g)}})}
// ogni mossa passa di qui: chi ospita la applica, l'altro la spedisce
function fai(a){if(G.ruolo==='sfidante'){G.rete.sicuro({t:'a',a});return true}
  a={p:0,...a};const prima=structuredClone({fase:G.S.fase,giro:G.S.giro,dom:G.S.dom&&{n:G.S.dom.n,pren:G.S.dom.pren,gelo:G.S.dom.gelo}});if(!G.mot.agisci(a))return false;dopo(prima);return true}
function dopo(prima){const S=G.S;memo.usate=[...G.mot.usate].slice(-900);memo.sess={ruolo:G.ruolo,codice:G.codice,S,t:Date.now()};salva();
  if(S.timer?.k!==G.tk){G.tk=S.timer?.k;clearTimeout(G.sveglia);if(S.timer){const k=S.timer.k,batti=()=>{if(!G||G.S!==S)return;if(!altroVivo()){G.sveglia=setTimeout(batti,2500);return}fai({t:'tempo',k})};G.sveglia=setTimeout(batti,S.timer.ms)}}
  if(G.rete&&S.g.length>1)spedisci();novita(prima);disegna()}
setInterval(()=>{if(!G?.rete)return;G.rete.manda({t:'h',v:G.S?.v??-1});const v=altroVivo();if(v!==G.vivo){G.vivo=v;disegna()}
  if(G.ruolo==='sfidante'&&!G.S&&Date.now()-G.nato>7000&&!G.lento){G.lento=true;disegna()}},2500);

// ---- cose da fare quando cambia lo stato: suoni, orologi, animazioni
let orologio={k:'',t0:0},audio='',mia={k:'',i:null},anim={k:'',pos:{},fatta:true},geloDa=0,ultimoTic=0;
const chiaveDom=()=>{const d=G.S.dom;return d?`${G.codice}/${G.nato||0}/${d.n}/${d.fase2||0}`:''};
function novita(prima){const S=G.S;
  if(S.fase==='domanda'){const d=S.dom,k=chiaveDom();
    if(orologio.k!==k){orologio={k,t0:0};mia={k,i:null};geloDa=0;audio='';if(prima)scrollTo(0,0);
      if(d.q.tipo==='musica'&&!d.fase2){if(suonaQui())attacca(k);else setTimeout(()=>parti(k),900)}
      else if(d.q.img&&!d.fase2){const im=new Image();im.referrerPolicy='no-referrer';im.onload=im.onerror=()=>parti(k);im.src=d.q.img;setTimeout(()=>parti(k),2600)}
      else{if(d.fase2){zitto();fx.preno()}parti(k)}}
    if(d.gelo[io()]&&!geloDa){geloDa=Date.now();navigator.vibrate?.(200);setTimeout(disegna,5050)}}
  else if(S.fase==='esito'&&prima?.fase!=='esito'){const q=S.dom.q,r=S.dom.risp[io()];if(r&&q.ok>=0&&S.dom.sogg===undefined)(r.i===q.ok?fx.giusta:fx.sbagliata)();else fx.casella();if(S.dom.tipo==='asta')zitto()}
  else if(S.fase==='percorso'){const k=G.codice+'/'+(G.nato||0)+'/'+S.giro+'/'+(S.avvio?1:0);if(anim.k!==k){zitto();anima(k)}}
  else if(S.fase==='fine'&&prima&&prima.fase!=='fine')chiusura();
  else if(S.fase==='asta'||S.fase==='scelta')zitto()}
const suonaQui=()=>G.S.imp.audio!=='ospite'||G.ruolo!=='sfidante';
const parti=k=>{if(orologio.k===k&&!orologio.t0)orologio.t0=Date.now()};
async function attacca(k){const d=G.S.dom;setTimeout(()=>parti(k),2600);audio='va';const r=await suona(d.q.audio,d.sec||0,()=>{if(orologio.k===k){audio='finita';disegna()}});if(r==='vecchio'||orologio.k!==k)return;audio=r==='ok'?'va':r;parti(k);disegna()}
async function anima(k){const S=G.S;anim={k,pos:{},fatta:false};const T=D.chiGioca(S);for(const t of T){const m=S.mosse.find(m=>m.p===t||(m.insieme&&t!=='t'));anim.pos[t]=m?m.da:t==='t'?S.contro.pos:S.g[t].pos}
  await pausa(450);
  for(const m of S.mosse){const chi=m.insieme?[0,1]:[m.p];for(const meta of[m.a,m.poi])if(meta!==undefined){if(anim.k!==k)return;if(meta===m.poi)await pausa(350);await cammina(chi,meta,k)}if(m.casella&&!m.poi)fx.casella()}
  if(anim.k!==k)return;anim.fatta=true;disegna()}
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
function cammina(chi,meta,k){return new Promise(ok=>{const da=anim.pos[chi[0]],n=Math.abs(meta-da);if(!n||fermo.matches||document.hidden){chi.forEach(t=>anim.pos[t]=meta);piazza();return ok()}
  const t0=performance.now(),dur=n*300;let passo=0;const via=setTimeout(fine,dur+1500);let finito=false;function fine(){if(finito)return;finito=true;clearTimeout(via);chi.forEach(t=>anim.pos[t]=meta);piazza();ok()}
  requestAnimationFrame(function f(t){if(finito)return;if(anim.k!==k)return fine();const x=Math.min(1,Math.max(0,(t-t0)/dur));chi.forEach(c=>anim.pos[c]=da+(meta-da)*x);piazza();const p=Math.floor(x*n);if(p>passo){passo=p;fx.passo()}x<1?requestAnimationFrame(f):fine()})})}
function piazza(){const S=G?.S;if(!S||S.fase!=='percorso')return;const{P}=D.punti(S.N);document.querySelectorAll('[data-ped]').forEach(el=>{const t=el.dataset.ped==='t'?'t':+el.dataset.ped;D.piazza(el,t,S,P,anim.pos[t]??0)})}
function chiusura(){const S=G.S,v=S.vince;(v===io()||v==='noi'||v==='pari'?fx.vince:fx.perde)();const kf=`${G.codice}/${S.g[0].id}/${S.v}`;if(memo.ultimaFine===kf)return;memo.ultimaFine=kf;
  if(S.solo)memo.record=Math.max(memo.record,S.record);else if(typeof v==='number'){const a=S.g[1-io()].nome,x=memo.storico[a]??=[0,0];x[v===io()?0:1]++}salva()}

let battito=Date.now();
setInterval(()=>{const ora=Date.now(),passati=ora-battito;battito=ora;if(G?.S?.fase!=='domanda')return;if(orologio.t0&&!altroVivo())orologio.t0+=passati; // senza l'altro anche il tempo si ferma
  const d=G.S.dom,el=$('.tempo');if(!el)return;const extra=d.fase2?0:(d.extra[io()]||0),tot=d.tempo+extra,pass=orologio.t0?(Date.now()-orologio.t0)/1000:0,r=Math.max(0,tot-pass);
  el.firstElementChild.firstElementChild.style.transform=`scaleX(${r/tot})`;el.lastElementChild.textContent=Math.ceil(r)+(Math.ceil(r)===1?' secondo':' secondi');el.classList.toggle('poco',r<=5);
  if(possoRispondere()){if(r<=5&&r>0&&Math.ceil(r)!==ultimoTic){ultimoTic=Math.ceil(r);fx.tic()}if(r<=0&&orologio.t0)rispondi(-1)}},100);
function possoRispondere(){const d=G?.S?.dom;return G?.S?.fase==='domanda'&&d.chi.includes(io())&&!d.risp[io()]&&mia.i===null&&(d.tipo!=='buzz'||d.pren===io())}
function rispondi(i){if(!possoRispondere()||(i>=0&&geloDa&&Date.now()-geloDa<5000))return;const d=G.S.dom;mia={k:orologio.k,i};fai({t:'rispondi',n:d.n,i,ms:Date.now()-(orologio.t0||Date.now())});disegna()}

// ---- schermate
const tasto=(f,t,c='',x='')=>`<button type="button" class="b ${c}" data-f="${f}" ${x}>${t}</button>`;
const barra=(t,f='casa')=>`<header class="barra"><button type="button" class="tondo" data-f="${f}" aria-label="Indietro">${D.ICO.ind}</button><h1>${t}</h1></header>`;
const chipCat=()=>`<div class="chips">${CATEGORIE.map(([c,n])=>`<button type="button" class="chip" data-f="cat" data-x="${c}" aria-pressed="${memo.imp.cat.includes(c)}" style="--k:${KCOL[c]}">${n}</button>`).join('')}</div>`;
const errHtml=()=>errore?`<p role="alert" style="color:#a3210f">${e(errore)}</p>`:'';

const VISTE={
 inizio(){const s=memo.sess,vivo=s&&Date.now()-s.t<6*36e5&&(s.ruolo==='sfidante'||s.S?.fase!=='fine'),st=Object.entries(memo.storico);
  return`<div class="testa">${D.scenaInizio()}<h1>Chi la sa?</h1></div><div class="foglio">${vivo?tasto('riprendi','Riprendi la partita','g'):''}${tasto('crea','Crea una partita')}<div class="due">${tasto('codice','Ho un codice','c')}${tasto('solo','Gioca da solo','c')}</div>
  <h2>Scegli le caselle</h2>${chipCat()}${st.length?`<p class="nota">Partite vinte: ${st.map(([n,[a,b]])=>`tu ${a}, ${e(n)} ${b}`).join('. ')}.</p>`:''}<div class="due">${tasto('voidue','Domande su voi due','c')}${tasto('crediti','Come funziona','c')}</div></div>`},
 nome(){return barra('Come ti chiami?')+`<form class="foglio pieno" data-f="nome"><label class="campo">Il tuo nome<input type="text" id="nome" maxlength="14" autocomplete="given-name" value="${e(memo.nome)}" required></label>${errHtml()}<button class="b">Avanti</button></form>`},
 codice(){return barra('Entra nella partita')+`<form class="foglio pieno" data-f="entra"><label class="campo">Il tuo nome<input type="text" id="nome" maxlength="14" autocomplete="given-name" value="${e(memo.nome)}" required></label><label class="campo">Codice di cinque lettere<input type="text" class="cod" id="cod" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${e(codiceLink)}" required></label>${errHtml()}<button class="b">Entra</button><p class="nota">Il codice lo vede chi ha creato la partita.</p></form>`},
 voidue(){return barra('Domande su voi due')+`<div class="foglio pieno"><p class="nota">Ce ne sono già pronte. Qui aggiungi le tue: durante la partita uno risponde la verità e l'altro prova a indovinare. Restano su questo telefono.</p>${memo.pers.length?`<ul class="lista">${memo.pers.map((x,i)=>`<li><div><b>${e(x.t.replaceAll('{S}',memo.nome||'tu'))}</b><br>${x.o.map(e).join(', ')}</div><button type="button" class="tondo" data-f="togli" data-x="${i}" aria-label="Togli questa domanda">${D.ICO.x}</button></li>`).join('')}</ul>`:''}
  <form data-f="aggiungi" style="display:flex;flex-direction:column;gap:12px"><h2>Nuova domanda su di te</h2><label class="campo">Domanda<input type="text" id="vt" maxlength="120" placeholder="Qual è il mio film preferito?" required></label>${[1,2,3,4].map(i=>`<label class="campo">Risposta ${i}<input type="text" id="v${i}" maxlength="40" required></label>`).join('')}${errHtml()}<button class="b">Aggiungi</button></form></div>`},
 crediti(){return barra('Come funziona')+`<div class="foglio pieno"><p class="nota">Uno crea la partita e manda il link. L'altro lo apre dal suo telefono e scrive il nome. Vince chi arriva per primo alla bandierina.</p>${MODI.map(m=>`<div class="modo"><b>${m[1]}</b><span>${m[2]}</span></div>`).join('')}
  <h2>Le caselle speciali</h2><ul class="lista">${[['avanti','Due caselle in avanti.'],['indietro','Due caselle indietro.'],['regalo','Un aiuto in più.'],['stella','La prossima mossa vale doppio.'],['penitenza','Penitenza, da fare davvero.']].map(([c,t])=>`<li>${D.segno(c)}<div>${t}</div></li>`).join('')}</ul>
  <h2>Gli aiuti</h2><p class="nota">50 e 50 toglie due risposte sbagliate. +10 secondi allunga il tuo tempo. Congela blocca l'altro per cinque secondi.</p>
  <h2>Fonti</h2><p class="nota">${totale()} domande. Le canzoni sono le anteprime di iTunes. Le bandiere vengono da flag-icons, i confini da Natural Earth e openpolis, i loghi da Simple Icons. Marchi e loghi sono dei rispettivi proprietari. I disegni dei film sono originali. Le foto sono di Wikimedia Commons:</p><p class="crediti">${foto.map(f=>`${e(f[1])}: ${e(f[4])}`).join('. ')}.</p></div>`}
};
function sala(){const S=G.S,A=S.g[0],B=S.g[1],host=G.ruolo==='ospite',m=MODI.find(m=>m[0]===S.imp.modo),link=location.origin+location.pathname+'#'+G.codice;
  const opz=(n,l)=>`<div class="chips">${l.map(([v,t])=>`<button type="button" class="chip" data-f="imp" data-n="${n}" data-x="${v}" aria-pressed="${S.imp[n]===v}">${t}</button>`).join('')}</div>`;
  return barra(host?'La tua partita':`Partita di ${e(A.nome)}`,'esci')+`<div class="foglio pieno">${host&&!B?`<div class="codice" aria-label="Codice della partita">${G.codice}</div><a class="b v" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Ti sfido a "Chi la sa?" Apri e gioca con me: ${link}`)}">Manda il link su WhatsApp</a>${tasto('copia',avviso||'Copia il link','c')}`:''}
  <div class="sala"><div>${D.ritratto(0)}${e(A.nome)}</div><div ${B?'class="salta"':'style="opacity:.45"'}>${D.ritratto(1)}${B?e(B.nome):online()?'Aspetto…':'Mi collego…'}</div></div>
  ${host?tasto('inizia',B?'Si parte!':'Aspetto l\'altro giocatore','',B?'':'disabled'):`<p class="fumo" style="color:var(--ink)">Tra poco si parte: decide ${e(A.nome)}.</p>`}
  ${host?`<h2>Come giocate?</h2>${MODI.map(x=>`<button type="button" class="modo" data-f="imp" data-n="modo" data-x="${x[0]}" aria-pressed="${x===m}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}<h2>Quanto è lungo il percorso?</h2>${opz('lung',[['corta','Corto'],['media','Medio'],['lunga','Lungo']])}<h2>Dove suona la musica?</h2>${opz('audio',[['tutti','Su tutti e due'],['ospite','Solo sul mio']])}<p class="nota">Se siete nella stessa stanza conviene farla suonare solo sul tuo.</p><h2>Categorie</h2>${chipCat()}`:`<div class="modo" aria-pressed="true"><b>${m[1]}</b><span>${m[2]}</span></div>`}</div>`}

const testata=()=>{const S=G.S,[a,b]=S.g;return`<div class="sopra"><span>${e(a.nome)}${a.doppio?' ★':''}</span><button type="button" class="tondo" data-f="muto" aria-label="${memo.muto?'Attiva':'Togli'} i suoni">${memo.muto?D.ICO.mut:D.ICO.son}</button><button type="button" class="tondo" data-f="esci" aria-label="Esci dalla partita">${D.ICO.x}</button><span>${b?e(b.nome)+(b.doppio?' ★':''):'Il Tempo'}</span></div>`};
const avanti=(t='Avanti')=>tasto('avanti',t,'g');
function percorso(){const S=G.S,ok=anim.fatta;let t='';if(S.avvio)t=S.solo?`Arriva alla bandierina prima del Tempo, ${e(S.g[0].nome)}!`:S.modo==='coppia'?'Arrivate alla bandierina prima del Tempo!':'Vince chi arriva per primo alla bandierina.';
  else if(ok){const L=S.mosse.filter(m=>m.p!=='t').map(m=>{const n=m.insieme?'Voi due':S.g[m.p].nome,x={avanti:'scivola avanti di due',indietro:'torna indietro di due',regalo:`trova un aiuto: ${AIUTI[m.dono]}`,stella:'prende la stella: prossima mossa doppia',penitenza:'è su una penitenza'}[m.casella];return x?`${e(n)}: ${x}.`:m.x2?`${e(n)}: mossa doppia!`:''}).filter(Boolean);t=L.join(' ')||(S.mosse.some(m=>m.p!=='t')?'Avanti così.':'Nessuna mossa.')}
  return`<main class="gara">${testata()}<div class="tab">${D.tabellone(S)}</div><div class="fondo"><p class="fumo" style="min-height:26px">${t}</p>${ok?avanti(S.vince!==null?'Vediamo chi ha vinto':S.avvio?'Prima domanda':'Avanti'):`<button class="b g" disabled>Si muove…</button>`}</div></main>`}
function carta(){const S=G.S,d=S.dom,q=d.q,fine=S.fase==='esito';let m='';
  if(q.tipo==='bandiera')m=`<div class="riq"><img class="band" src="${e(q.img)}" alt="Bandiera da indovinare"></div>`;
  else if(q.tipo==='foto')m=`<div class="riq"><img src="${e(q.img)}" alt="Foto da indovinare" referrerpolicy="no-referrer"></div>`;
  else if(q.tipo==='sagoma')m=`<div class="riq"><svg class="sag" viewBox="0 0 200 150" role="img" aria-label="Sagoma da indovinare"><path d="${e(q.sagoma)}" fill="#1660d6"/></svg></div>`;
  else if(q.tipo==='logo'){const l=loghi.find(x=>x[1]===q.figura);if(l)m=`<div class="riq ${l[4]?'scuro':''}"><svg class="logo" viewBox="0 0 24 24" role="img" aria-label="Logo da indovinare"><path d="${l[3]}" fill="${l[2]}"/></svg></div>`}
  else if(q.tipo==='scena'){const l=scene.find(x=>x[0]===q.figura);if(l)m=`<div class="riq"><svg class="scena" viewBox="0 0 200 150" role="img" aria-label="Scena di film da indovinare">${l[2]}</svg></div>`}
  else if(q.tipo==='rebus')m=`<div class="riq emo ${[...new Intl.Segmenter().segment(q.figura)].length<4?'poche':''}">${e(q.figura)}</div>`;
  else if(q.tipo==='musica')m=`<div class="riq"><div class="onde ${audio==='va'&&!fine&&!d.fase2?'va':''}">${D.ondeSvg}${!suonaQui()?`<span>Suona sul telefono di ${e(S.g[0].nome)}</span>`:audio==='tocco'||audio==='rete'?`<button type="button" data-f="ascolta">${audio==='rete'?'Non parte: riprova':'Tocca per ascoltare'}</button>`:d.sec?`<span>${d.sec} second${d.sec===1?'o':'i'} e basta</span>`:'<span>Ascolta bene…</span>'}</div></div>`;
  let testo=q.testo;const s=d.sogg;
  return`<section class="carta ${m?'':'sola'}">${m||`<span class="cat" style="--k:${KCOL[q.cat]}">${NOME[q.cat]}</span>`}${q.mini?`<img class="mini" src="${e(q.mini)}" alt="">`:''}<h1>${e(testo)}</h1>${s!==undefined&&!fine?`<p style="text-align:center">${s===io()?'Rispondi la verità.':`Indovina cosa risponde ${e(S.g[s].nome)}.`}</p>`:''}</section>`}
function domanda(){const S=G.S,d=S.dom,q=d.q,p=io(),fine=S.fase==='esito',g=S.g[p],altro=S.g[1-p],posso=possoRispondere(),via=d.via[p]||[],gelo=!fine&&geloDa&&Date.now()-geloDa<5000,mioI=d.risp[p]?.i??(mia.k===orologio.k?mia.i:null);
  const attesaBuzz=d.tipo==='buzz'&&d.pren===null&&!fine;let sotto='';
  if(attesaBuzz)sotto=d.buzz[p]!==undefined||mia.pren===orologio.k?`<button class="b preno" disabled>Prenotato!</button>`:tasto('prenota','Prenoto!','preno');
  else sotto=`<div class="opz ${gelo?'gelo':''} ${!fine&&!posso?'ferme':''} ${fine?'ferme':''}">${q.opz.map((o,i)=>{const chi=fine?S.g.filter((_,x)=>d.risp[x]?.i===i).map(x=>x.nome):[],si=fine&&i===q.ok,no=fine&&!si&&d.risp[p]?.i===i;return`<button type="button" class="o ${via.includes(i)&&!si?'via':''} ${!fine&&mioI===i?'mia':''} ${si?'si':no?'no':''}" data-f="opz" data-x="${i}" ${posso&&!gelo&&!via.includes(i)?'':'disabled'}><span>${e(o)}</span><small>${[si&&d.sogg===undefined?'Giusta':'',...(S.solo?[]:chi.map(e))].filter(Boolean).join(', ')}</small></button>`}).join('')}</div>`;
  let fondo;
  if(fine)fondo=`<div class="esito salta"><h2>${e(S.esito.testo)}</h2>${q.nota?`<p>${e(q.nota)}</p>`:''}${q.fonte?`<p class="nota" style="font-size:13px">Foto: ${e(q.fonte)}</p>`:q.audio?'<p class="nota" style="font-size:13px">Anteprima di iTunes</p>':''}</div>${avanti()}`;
  else{let msg='';if(gelo)msg=`${e(altro.nome)} ti ha congelato! Aspetta…`;else if(attesaBuzz)msg='Le risposte compaiono dopo la prenotazione.';else if(posso)msg=d.tipo==='buzz'?(d.secondo?`${e(altro.nome)} ha sbagliato: tocca a te!`:'Hai prenotato: rispondi!'):d.tipo==='duello'?`${e(altro.nome)} ha scelto per te: ${NOME[q.cat]}.`:'';
    else msg=S.solo?'':d.chi.includes(p)&&mioI!==null&&d.tipo!=='buzz'?`Aspetto ${e(altro.nome)}…`:`Risponde ${e(altro.nome)}…`;
    const ai=posso&&['doppia','duello','solo','coop','asta'].includes(d.tipo)?`<div class="aiuti">${Object.entries(AIUTI).filter(([k])=>k!=='gelo'||d.tipo==='doppia').map(([k,n])=>`<button type="button" data-f="aiuto" data-x="${k}" ${g.aiuti[k]>0&&!(k==='meta'&&d.via[p])&&!(k==='tempo'&&d.extra[p])&&!(k==='gelo'&&(d.gelo[1-p]||d.risp[1-p]))?'':'disabled'}>${n} (${g.aiuti[k]})</button>`).join('')}</div>`:'';
    fondo=`${msg?`<p class="fumo">${msg}</p>`:''}${ai}<div class="tempo"><div><i></i></div><span>${d.tempo} secondi</span></div>`}
  return`<main class="gara">${testata()}${fine?'':D.pista(S)}${carta()}${sotto}<div class="fondo">${fondo}</div></main>`}
function scelta(){const S=G.S,c=S.scelta,mio=c.chi===io(),a=S.g[1-c.chi].nome;return`<main class="gara">${testata()}${D.pista(S)}<section class="carta sola"><h1>${mio?`Qual è il punto debole di ${e(a)}?`:`${e(S.g[c.chi].nome)} sceglie la categoria per te…`}</h1>${mio?'<p style="text-align:center">Se sbaglia, avanzi tu.</p>':''}</section>${mio?`<div class="scelte">${c.cat.map(k=>`<button type="button" data-f="scegli" data-x="${k}" style="--k:${KCOL[k]}">${NOME[k]}</button>`).join('')}</div>`:''}</main>`}
function asta(){const S=G.S,A=S.asta,mio=A.turno===io();return`<main class="gara">${testata()}${D.pista(S)}<section class="carta sola"><h1>${A.sec?`${e(S.g[A.chi].nome)} la indovina in`:'Quanti secondi ti bastano?'}</h1>${A.sec?`<p class="gran">${A.sec}</p><p style="text-align:center">second${A.sec===1?'o':'i'}</p>`:''}</section>
  ${mio?`<p class="fumo">${A.sec?'Rilancia più in basso, oppure falla sentire.':'Fai la prima offerta. Con 3 secondi o meno vale 4 caselle.'}</p><div class="rilanci">${RILANCI.map(s=>`<button type="button" data-f="rilancia" data-x="${s}" ${A.sec&&s>=A.sec?'disabled':''} aria-label="${s} secondi">${s}</button>`).join('')}</div>${A.sec?tasto('sentiamo','Sentiamo!'):''}`:`<p class="fumo">Tocca a ${e(S.g[A.turno].nome)}…</p>`}</main>`}
function penitenza(){const S=G.S,x=S.penit[0];return`<main class="gara">${testata()}<div class="chi">${x.insieme?D.ritratto(0)+D.ritratto(1):D.ritratto(x.p)}</div><section class="carta sola salta"><span class="cat" style="--k:var(--rosso)">Penitenza</span><p style="text-align:center">Tocca a ${x.insieme?'tutti e due':e(S.g[x.p].nome)}</p><h1>${e(x.testo)}</h1></section><div class="fondo">${tasto('avanti','Fatta!','g')}</div></main>`}
function finale(){const S=G.S,v=S.vince,t=v==='noi'?(S.solo?'Hai battuto il Tempo!':'Avete battuto il Tempo!'):v==='tempo'?'Ha vinto il Tempo':v==='pari'?'Pari e patta!':`Vince ${S.g[v].nome}!`,st=!S.solo&&memo.storico[S.g[1-io()].nome];
  return`<div class="testa fine">${D.scenaFine(S,v)}</div><div class="foglio pieno"><h2 style="font-size:36px;text-align:center">${e(t)}</h2>${S.g.map(g=>`<p style="text-align:center">${e(g.nome)}: ${g.ok} ${g.ok===1?'giusta':'giuste'}, ${g.no} ${g.no===1?'sbagliata':'sbagliate'}</p>`).join('')}${S.solo?`<p class="nota" style="text-align:center">Risposte giuste di fila: ${S.record}. Il tuo record: ${memo.record}.</p>`:st?`<p class="nota" style="text-align:center">Partite vinte: tu ${st[0]}, ${e(S.g[1-io()].nome)} ${st[1]}.</p>`:''}${tasto(S.solo?'solo':'ancora',S.solo?'Un\'altra partita':'Rivincita')}${tasto('fuori','Torna all\'inizio','c')}</div>`}

let ultimo='',codiceLink='',dopoNome='crea';
function disegna(){let h;if(!G)h=VISTE[vista]();
  else if(!G.S)h=barra('Entro nella partita','esci')+`<div class="foglio pieno"><p>${!online()?'Mi collego…':G.lento?`Non trovo la partita ${e(G.codice)}. Controlla il codice e che l'altro telefono sia acceso sul gioco. Continuo a provare.`:'Cerco la partita…'}</p></div>`;
  else h=({sala,percorso,scelta,asta,domanda,esito:domanda,penitenza,fine:finale})[G.S.fase]();
  if(h!==ultimo){ultimo=h;app.innerHTML=h;if(G?.S?.fase==='percorso')piazza()}
  let s='';if(dialogo)s=dialogo;else if(G?.S&&G.rete&&G.S.g.length>1&&!altroVivo()&&!['sala','fine'].includes(G.S.fase))s=`<div class="dia" role="alertdialog"><h2>${online()?`Aspetto ${e(G.S.g[1-io()].nome)}…`:'Sei senza rete'}</h2><p>${G.uscito?'Ha lasciato la partita. Può rientrare dal link o da "Riprendi la partita".':online()?'Il suo telefono è spento o senza rete. La partita riprende da sola.':'Appena torna la rete si riprende da qui.'}</p>${tasto('fuori','Lascia la partita','c')}</div>`;
  if(strato.innerHTML!==s&&strato.dataset.h!==s){strato.innerHTML=s;strato.dataset.h=s;strato.querySelector('button')?.focus({preventScroll:true})}}

// ---- tocchi
const T={
 casa(){vista='inizio';errore='';if(location.hash)history.replaceState(null,'',location.pathname)},
 crea(){if(!memo.nome){vista='nome';dopoNome='crea'}else return crea(false)},
 solo(){if(!memo.nome){vista='nome';dopoNome='solo'}else return crea(true)},
 riprendi,codice(){vista='codice';errore=''},voidue(){vista='voidue';errore=''},crediti(){vista='crediti'},
 cat(b){const c=b.dataset.x,L=memo.imp.cat;memo.imp.cat=L.includes(c)?L.filter(x=>x!==c):[...L,c];if(!memo.imp.cat.length)memo.imp.cat=[c];salva();if(G)fai({t:'imposta',imp:{cat:[...memo.imp.cat]}})},
 imp(b){memo.imp[b.dataset.n]=b.dataset.x;salva();fai({t:'imposta',imp:{[b.dataset.n]:b.dataset.x}})},
 async copia(){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#'+G.codice);avviso='Link copiato'}catch{avviso='Copia non riuscita: detta il codice'}setTimeout(()=>{avviso='';disegna()},2500)},
 inizia(){fai({t:'inizia'})},avanti(){fai({t:'avanti',k:G.S.k})},
 opz(b){rispondi(+b.dataset.x)},prenota(){const d=G.S.dom;mia.pren=orologio.k;fai({t:'prenota',n:d.n,ms:Date.now()-(orologio.t0||Date.now())});navigator.vibrate?.(80)},
 aiuto(b){fai({t:'aiuto',n:G.S.dom.n,k:b.dataset.x})},scegli(b){fai({t:'scegli',cat:b.dataset.x})},rilancia(b){fai({t:'rilancia',sec:+b.dataset.x})},sentiamo(){fai({t:'sentiamo'})},
 ascolta(){attacca(orologio.k)},muto(){memo.muto=!memo.muto;setMuto(memo.muto);salva()},
 esci(){if(!G?.S||G.S.fase==='sala')return T.fuori();dialogo=`<div class="dia" role="dialog"><h2>Lasci la partita?</h2>${tasto('resta','Continuo a giocare','g')}${tasto('fuori','Esci','c')}</div>`},
 resta(){dialogo=null},fuori(){dialogo=null;const inCorso=G?.S&&!['sala','fine'].includes(G.S.fase);chiudi(!inCorso);vista='inizio';if(location.hash)history.replaceState(null,'',location.pathname)},
 ancora(){fai({t:'ancora'})},
 togli(b){memo.pers.splice(+b.dataset.x,1);salva()}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-f]');if(!b||b.tagName==='FORM'||b.disabled)return;sblocca();T[b.dataset.f]?.(b);disegna()});
document.addEventListener('submit',ev=>{ev.preventDefault();sblocca();const f=ev.target.dataset.f,v=i=>$('#'+i)?.value.trim()||'';errore='';
  if(f==='nome'||f==='entra'){const n=v('nome');if(!n)errore='Scrivi il tuo nome.';else{memo.nome=n;salva();if(f==='nome')return crea(dopoNome==='solo');const c=v('cod').toUpperCase();if(!/^[A-Z]{5}$/.test(c)){errore='Il codice ha cinque lettere.';codiceLink=c}else{codiceLink='';return entra(c)}}}
  if(f==='aggiungi'){const x={t:v('vt'),o:[1,2,3,4].map(i=>v('v'+i))};const p=pulisci([x]);if(p.length){x.t=`Risponde {S}: ${p[0].t}`;memo.pers=[...memo.pers,...pulisci([x])].slice(-30);salva()}else errore='Servono quattro risposte tutte diverse.'}
  ultimo='';disegna()});
addEventListener('hashchange',daLink);
function daLink(){const c=decodeURIComponent(location.hash.slice(1)).toUpperCase();if(/^[A-Z]{5}$/.test(c)&&!G){const x=memo.sess;if(x?.codice===c&&Date.now()-x.t<6*36e5)return riprendi();codiceLink=c;vista='codice';disegna()}}
let sveglio=null;const tieniAcceso=async()=>{if(G&&!document.hidden&&!sveglio)try{sveglio=await navigator.wakeLock?.request('screen');sveglio?.addEventListener('release',()=>sveglio=null)}catch{}};
document.addEventListener('visibilitychange',tieniAcceso);setInterval(tieniAcceso,5000);
globalThis.__quiz=()=>G; // per le prove automatiche
disegna();daLink();
