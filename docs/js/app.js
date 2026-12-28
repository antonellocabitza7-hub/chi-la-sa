import {Motore,MODI,RILANCI,AIUTI,MAX,TEMPO_DISEGNO,pulisci} from './motore.js';
import {CATEGORIE,GRUPPI,NOME,totale} from './mazzo.js';
import {loghi} from './banca.js';
import {scene} from './scene.js';
import {Rete,nuovoCodice} from './rete.js';
import {foto} from './banca.js';
import * as D from './disegni.js';
import {INTRO} from './giochi.js';
import * as SG from './schermo-giochi.js';
import {sblocca,setMuto,fx,suona,zitto} from './suoni.js';

const $=s=>document.querySelector(s),app=$('#app'),strato=$('#strato');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fermo=matchMedia('(prefers-reduced-motion: reduce)');
const KCOL=Object.fromEntries(CATEGORIE.map(([c],i)=>[c,['#ffd23f','#ffb3d1','#9fe0ff','#ffc7bf'][i%4]]));

// ---- memoria del telefono
const BASE={id:Math.random().toString(36).slice(2,12),nome:'',muto:false,imp:{modo:'misto',lung:'media',cat:CATEGORIE.map(c=>c[0]),audio:'tutti'},pers:[],usate:[],storico:{},sess:null,record:0};
const VERSIONE=document.documentElement.dataset.versione||'prova';
let memo=BASE;try{memo={...BASE,...JSON.parse(localStorage.getItem('chilasa')||'{}')}}catch{}
memo.imp={...BASE.imp,...memo.imp};memo.pers=pulisci(memo.pers);
// le categorie aggiunte da un aggiornamento partono accese
{const T=CATEGORIE.map(c=>c[0]),viste=memo.viste||(memo.usate.length||memo.nome?['musica','bandiere','geografia','storia','sport','spettacolo','gossip','cultura','scienza','immagini','sardegna','voidue','marchi','frasi','disegni','rebus','proverbi']:T);memo.imp.cat=T.filter(c=>memo.imp.cat.includes(c)||!viste.includes(c));if(!memo.imp.cat.length)memo.imp.cat=T;memo.viste=T;if(!MODI.some(m=>m[0]===memo.imp.modo))memo.imp.modo='misto'}
const salva=()=>{try{localStorage.setItem('chilasa',JSON.stringify(memo))}catch{}};
setMuto(memo.muto);

// ---- stato di questo telefono
let vista='inizio',G=null,avviso='',dialogo=null,errore='';
// G={ruolo:'ospite'|'sfidante'|'solo',codice,rete,mot,S,uscito,nato,usciti,pausa}
const io=()=>G.ruolo==='sfidante'?Math.max(0,G.S.g.findIndex(g=>g.id===memo.id)):0;
const elenco=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);
const online=()=>G?.rete?.attiva;
const inGioco=()=>G?.S&&!['sala','fine'].includes(G.S.fase);
// Chi ospita sa chi manca. Con almeno due presenti si va avanti, altrimenti la partita aspetta.
const assente=i=>{const id=G.S.g[i].id;return G.usciti.has(id)||Date.now()-Math.max(G.rete.ultimi.get(id)||0,G.nato)>10000};
function presenze(){if(G?.ruolo!=='ospite')return;if(inGioco())for(let i=1;i<G.S.g.length;i++){const v=assente(i);if(v!==G.S.g[i].fuori)fai({t:'fuori',p:i,v})}
  else if(G.S.fase==='sala')for(let i=G.S.g.length-1;i>0;i--)if(Date.now()-Math.max(G.rete.ultimi.get(G.S.g[i].id)||0,G.nato)>60000)fai({t:'caccia',p:i});
  G.pausa=inGioco()?G.S.g.filter((g,i)=>i&&!g.fuori&&assente(i)).map(g=>g.nome):[]}
const manca=()=>G.ruolo==='solo'?[]:G.ruolo==='sfidante'&&(G.uscito||Date.now()-Math.max(G.rete.ultimo,G.nato)>10000)?[G.S?.g[0].nome||'']:G.pausa||[];
const altroVivo=()=>!manca().length;

function apriRete(){G.nato=Date.now();G.usciti=new Set();G.pausa=[];G.rete=new Rete({codice:G.codice,id:memo.id,ospite:G.ruolo==='ospite',suMessaggio:arriva,suStato:()=>disegna()})}
function crea(solo){sblocca();chiudi(false);G={ruolo:solo?'solo':'ospite',codice:solo?'':nuovoCodice(),uscito:false};
  G.mot=new Motore({usate:new Set(memo.usate)});G.S=G.mot.S;Object.assign(G.S.imp,structuredClone(memo.imp));if(!solo)apriRete();
  fai({t:'entra',id:memo.id,nome:memo.nome,pers:memo.pers});if(solo)fai({t:'inizia',solo:true})}
function entra(codice){sblocca();chiudi(false);G={ruolo:'sfidante',codice,S:null,uscito:false};apriRete();presentati();disegna()}
const presentati=()=>G.rete.sicuro({t:'entra',nome:memo.nome,pers:memo.pers});
function riprendi(){sblocca();const s=memo.sess;if(!s)return;G={ruolo:s.ruolo,codice:s.codice,uscito:false,S:s.S||null};
  if(s.ruolo!=='sfidante'){s.S.caselle=(s.S.caselle||[]).map(c=>c==='indietro'?'altri':c);G.mot=new Motore({usate:new Set(memo.usate),S:s.S});G.S=G.mot.S;if(G.S.timer)G.S.timer={k:++G.S.k,ms:G.S.timer.ms};G.S.v+=5}
  if(s.ruolo!=='solo')apriRete();if(s.ruolo==='sfidante'){G.S=null;presentati()}else dopo()}
function chiudi(dimentica=true){if(G){if(G.rete){G.rete.manda({t:'via'});const r=G.rete;setTimeout(()=>r.chiudi(),600)}clearTimeout(G.sveglia);zitto()}G=null;if(dimentica){memo.sess=null;salva()}}

const MOSSE=['gioca','prenota','rispondi','rilancia','sentiamo','scegli','aiuto','avanti','ancora','disegna'];
function arriva(m){if(!G)return;if(m.t!=='via')G.uscito=false;
  if(G.ruolo==='ospite'){const p=G.S.g.findIndex((g,i)=>i&&g.id===m.da);if(m.t!=='via'&&G.usciti.delete(m.da))presenze();
    if(m.t==='entra'){fai({t:'entra',id:m.da,nome:m.nome,pers:m.pers});if(G.S.g.some(g=>g.id===m.da))spedisci();else G.rete.manda({t:'pieno',per:m.da,iniziata:G.S.fase!=='sala'})}
    else if(p<0){if(G.S.fase==='sala'&&m.t!=='via')G.rete.manda({t:'chi',per:m.da})}
    else if(m.t==='a'&&MOSSE.includes(m.a?.t))fai({...m.a,p});
    else if(m.t==='chiedi')spedisci();
    else if(m.t==='via'){if(G.S.fase==='sala')fai({t:'caccia',p});else{G.usciti.add(m.da);presenze();disegna()}}}
  else{if(m.t==='s'&&(!G.S||m.S.v>=G.S.v)){const prima=G.S;if(!m.S.g.some(g=>g.id===memo.id))return presentati();G.S=m.S;memo.sess={ruolo:'sfidante',codice:G.codice,t:Date.now()};salva();novita(prima);disegna()}
    else if(m.t==='h'){const P=m.pausa||[];if(P.join()!==(G.pausa||[]).join()){G.pausa=P;disegna()}if(!G.S)presentati();else if(m.v>G.S.v)G.rete.manda({t:'chiedi'})}
    else if(m.t==='chi')presentati();
    else if(m.t==='pieno'){chiudi();vista='codice';errore=m.iniziata?'Questa partita è già cominciata. Aspetta la prossima.':'In questa partita ci sono già quattro giocatori.';disegna()}
    else if(m.t==='via'){G.uscito=true;disegna()}}}
// agli altri non serve ricevere i disegni finché non tocca indovinarli
const perAltri=S=>({...S,g:S.g.map(({pers,...g})=>g),dis:S.dis&&{...S.dis,fatti:Object.fromEntries(Object.keys(S.dis.fatti).map(k=>[k,1]))}});
function spedisci(){for(const[k,x]of G.rete.attesa)if(x.m.t==='s')G.rete.attesa.delete(k);G.rete.sicuro({t:'s',S:perAltri(G.S)},G.S.g.slice(1).map(g=>g.id))}
// ogni mossa passa di qui: chi ospita la applica, l'altro la spedisce
function fai(a){if(G.ruolo==='sfidante'){G.rete.sicuro({t:'a',a});return true}
  a={p:0,...a};const prima=structuredClone({fase:G.S.fase,giro:G.S.giro,dom:G.S.dom&&{n:G.S.dom.n,pren:G.S.dom.pren,gelo:G.S.dom.gelo}});if(!G.mot.agisci(a))return false;dopo(prima);return true}
function dopo(prima){const S=G.S;memo.usate=[...G.mot.usate].slice(-2500);memo.sess={ruolo:G.ruolo,codice:G.codice,S,t:Date.now()};salva();
  if(S.timer?.k!==G.tk){G.tk=S.timer?.k;clearTimeout(G.sveglia);if(S.timer){const k=S.timer.k,batti=()=>{if(!G||G.S!==S)return;if(!altroVivo()){G.sveglia=setTimeout(batti,2500);return}fai({t:'tempo',k})};G.sveglia=setTimeout(batti,S.timer.ms)}}
  if(G.rete&&S.g.length>1)spedisci();novita(prima);disegna()}
setInterval(()=>{if(!G?.rete)return;presenze();G.rete.manda({t:'h',v:G.S?.v??-1,...(G.ruolo==='ospite'?{pausa:G.pausa}:{})});const v=manca().join();if(v!==G.vivo){G.vivo=v;disegna()}
  if(G.ruolo==='sfidante'&&!G.S&&Date.now()-G.nato>7000&&!G.lento){G.lento=true;disegna()}},2500);

// ---- cose da fare quando cambia lo stato: suoni, orologi, animazioni
let orologio={k:'',t0:0},audio='',mia={k:'',i:null,n:0},tratti=[],inchiostro=0,mano=null,consegnato='',cambio={k:'',t:0},anim={k:'',pos:{},fatta:true},geloDa=0,ultimoTic=0;
const chiaveDom=()=>{const d=G.S.dom;return d?`${G.codice}/${G.nato||0}/${d.n}/${d.fase2||0}`:''};
const chiaveGioco=()=>`${G.codice}/${G.nato||0}/gio/${G.S.gio.n}/${G.S.gio.parte}`;
function novita(prima){const S=G.S;
  {const k=[S.fase,S.giro,S.dom?.fase2,S.gio?.parte,S.penit?.length].join();if(cambio.k!==k){cambio={k,t:Date.now()};if(S.fase==='domanda'&&S.dom.fase2===1)setTimeout(disegna,BLOCCO+30)}}
  if(S.fase==='domanda'){const d=S.dom,k=chiaveDom();
    if(orologio.k!==k){orologio={k,t0:0};mia=mia.n===d.n&&mia.g===G.nato?{...mia,k}:{k,i:null,n:d.n,g:G.nato};geloDa=0;audio='';if(prima)scrollTo(0,0);
      if(d.q.tipo==='musica'&&!d.fase2){if(suonaQui())attacca(k);else setTimeout(()=>parti(k),900)}
      else if(d.q.img&&!d.fase2){const im=new Image();im.referrerPolicy='no-referrer';im.onload=im.onerror=()=>parti(k);im.src=d.q.img;setTimeout(()=>parti(k),2600)}
      else{if(d.fase2){zitto();fx.preno()}parti(k)}}
    if(d.gelo[io()]&&!geloDa){geloDa=Date.now();navigator.vibrate?.(200);setTimeout(disegna,5050)}}
  else if(S.fase==='disegno'){const k=`${G.codice}/${G.nato||0}/dis/${S.dis.n}`;if(orologio.k!==k){zitto();orologio={k,t0:Date.now()};tratti=[];mano=null;fx.preno();if(prima)scrollTo(0,0)}}
  else if(S.fase==='gioco'){const k=chiaveGioco();if(orologio.k!==k){zitto();orologio={k,t0:Date.now()+(S.gio.parte?0:INTRO*1000)};SG.nuovo(k);fx.preno();if(prima)scrollTo(0,0)}}
  else if(S.fase==='esito'&&prima?.fase!=='esito'&&S.gio){(S.esito.passi[io()]>0?fx.giusta:fx.casella)();scrollTo(0,0)}
  else if(S.fase==='esito'&&prima?.fase!=='esito'){const q=S.dom.q,r=S.dom.risp[io()];if(r&&q.ok>=0&&S.dom.sogg===undefined)(r.i===q.ok?fx.giusta:fx.sbagliata)();else fx.casella();if(S.dom.tipo==='asta')zitto()}
  else if(S.fase==='percorso'){const k=G.codice+'/'+(G.nato||0)+'/'+S.giro+'/'+(S.avvio?1:0);if(anim.k!==k){zitto();anima(k)}}
  else if(S.fase==='fine'&&prima&&prima.fase!=='fine')chiusura();
  else if(S.fase==='asta'||S.fase==='scelta')zitto()}
const suonaQui=()=>G.S.imp.audio!=='ospite'||G.ruolo!=='sfidante';
const parti=k=>{if(orologio.k===k&&!orologio.t0)orologio.t0=Date.now()};
async function attacca(k){const d=G.S.dom;setTimeout(()=>parti(k),2600);audio='va';const r=await suona(d.q.audio,d.sec||0,()=>{if(orologio.k===k){audio='finita';disegna()}});if(r==='vecchio'||orologio.k!==k)return;audio=r==='ok'?'va':r;parti(k);disegna()}
async function anima(k){const S=G.S;anim={k,pos:{},fatta:false};const T=D.chiGioca(S);for(const t of T){const m=S.mosse.find(m=>m.p===t||(m.insieme&&t!=='t'));anim.pos[t]=m?m.da:t==='t'?S.contro.pos:S.g[t].pos}
  await pausa(450);
  for(const m of S.mosse){const chi=m.insieme?S.g.map((_,i)=>i):[m.p];for(const meta of[m.a,m.poi])if(meta!==undefined){if(anim.k!==k)return;if(meta===m.poi)await pausa(350);await cammina(chi,meta,k)}if(m.casella&&!m.poi)fx.casella()}
  if(anim.k!==k)return;anim.fatta=true;disegna()}
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
function cammina(chi,meta,k){return new Promise(ok=>{const da=anim.pos[chi[0]],n=Math.abs(meta-da);if(!n||fermo.matches||document.hidden){chi.forEach(t=>anim.pos[t]=meta);piazza();return ok()}
  const t0=performance.now(),dur=n*300;let passo=0;const via=setTimeout(fine,dur+1500);let finito=false;function fine(){if(finito)return;finito=true;clearTimeout(via);chi.forEach(t=>anim.pos[t]=meta);piazza();ok()}
  requestAnimationFrame(function f(t){if(finito)return;if(anim.k!==k)return fine();const x=Math.min(1,Math.max(0,(t-t0)/dur));chi.forEach(c=>anim.pos[c]=da+(meta-da)*x);piazza();const p=Math.floor(x*n);if(p>passo){passo=p;fx.passo()}x<1?requestAnimationFrame(f):fine()})})}
function piazza(){const S=G?.S;if(!S||S.fase!=='percorso')return;const{P}=D.punti(S.N);document.querySelectorAll('[data-ped]').forEach(el=>{const t=el.dataset.ped==='t'?'t':+el.dataset.ped;D.piazza(el,t,S,P,anim.pos[t]??0)})}
function chiusura(){const S=G.S,v=S.vince;(v===io()||v==='noi'||v==='pari'?fx.vince:fx.perde)();const kf=`${G.codice}/${S.g[0].id}/${S.v}`;if(memo.ultimaFine===kf)return;memo.ultimaFine=kf;
  if(S.solo)memo.record=Math.max(memo.record,S.record);else if(typeof v==='number')for(const[i,g]of S.g.entries()){if(i===io()||(v!==io()&&v!==i))continue;const x=memo.storico[g.nome]??=[0,0];x[v===io()?0:1]++}salva()}

let battito=Date.now();
setInterval(()=>{const ora=Date.now(),passati=ora-battito;battito=ora;if(!['domanda','disegno','gioco'].includes(G?.S?.fase))return;if(orologio.t0&&!altroVivo())orologio.t0+=passati; // senza l'altro anche il tempo si ferma
  if(G.S.fase==='gioco')return SG.tic();if(G.S.fase==='disegno')return tempoDisegno();
  const d=G.S.dom,el=$('.tempo');insisti();if(!el)return;const extra=d.fase2?0:(d.extra[io()]||0),tot=d.tempo+extra,pass=orologio.t0?(Date.now()-orologio.t0)/1000:0,r=Math.max(0,tot-pass);
  el.firstElementChild.firstElementChild.style.transform=`scaleX(${r/tot})`;el.lastElementChild.textContent=Math.ceil(r)+(Math.ceil(r)===1?' secondo':' secondi');el.classList.toggle('poco',r<=5);
  if(possoRispondere()){if(r<=5&&r>0&&Math.ceil(r)!==ultimoTic){ultimoTic=Math.ceil(r);fx.tic()}if(r<=0&&orologio.t0)rispondi(-1)}},100);
function possoRispondere(){const d=G?.S?.dom;return G?.S?.fase==='domanda'&&d.chi.includes(io())&&!d.risp[io()]&&mia.i===null&&(d.tipo!=='buzz'||d.pren!==null)}
// La risposta è partita ma chi ospita non l'ha ancora segnata: si rimanda, oppure si riapre la scelta se quella casella intanto è stata tolta
function insisti(){const d=G.S.dom,p=io();if(G.ruolo!=='sfidante'||mia.i===null||mia.n!==d.n||d.risp[p]||Date.now()-mia.t<3000)return;if((d.via[p]||[]).includes(mia.i)){mia.i=null;disegna()}else{mia.t=Date.now();fai({t:'rispondi',n:d.n,i:mia.i,ms:mia.ms})}}
// Appena prenotato (da te o da un altro) le risposte restano ferme un attimo: il dito che voleva premere "Prenoto!" non ne sceglie una
const BLOCCO=1300,bloccate=()=>G.S.dom?.fase2===1&&Date.now()-cambio.t<BLOCCO;
function rispondi(i){if(!possoRispondere()||(i>=0&&bloccate())||(i>=0&&geloDa&&Date.now()-geloDa<5000))return;const d=G.S.dom,ms=Date.now()-(orologio.t0||Date.now());mia={...mia,k:orologio.k,i,n:d.n,g:G.nato,t:Date.now(),ms};fai({t:'rispondi',n:d.n,i,ms});disegna()}

// ---- schermate
const tasto=(f,t,c='',x='')=>`<button type="button" class="b ${c}" data-f="${f}" ${x}>${t}</button>`;
const barra=(t,f='casa')=>`<header class="barra"><button type="button" class="tondo" data-f="${f}" aria-label="Indietro">${D.ICO.ind}</button><h1>${t}</h1></header>`;
const chipCat=()=>GRUPPI.map(([g,L],i)=>{const tutte=L.every(([c])=>memo.imp.cat.includes(c));return`<div class="gruppo"><h3>${g}</h3><button type="button" data-f="gruppo" data-x="${i}">${tutte?'Togli tutte':'Metti tutte'}</button></div><div class="chips">${L.map(([c,n])=>`<button type="button" class="chip" data-f="cat" data-x="${c}" aria-pressed="${memo.imp.cat.includes(c)}" style="--k:${KCOL[c]}">${n}</button>`).join('')}</div>`}).join('');
const errHtml=()=>errore?`<p role="alert" style="color:#a3210f">${e(errore)}</p>`:'';

const VISTE={
 inizio(){const s=memo.sess,vivo=s&&Date.now()-s.t<6*36e5&&(s.ruolo==='sfidante'||s.S?.fase!=='fine'),st=Object.entries(memo.storico);
  return`<div class="testa">${D.scenaInizio()}<h1>Chi la sa?</h1></div><div class="foglio">${vivo?tasto('riprendi','Riprendi la partita','g'):''}${tasto('crea','Crea una partita')}<div class="due">${tasto('codice','Ho un codice','c')}${tasto('solo','Gioca da solo','c')}</div>
  <h2>Scegli le caselle</h2>${chipCat()}${st.length?`<p class="nota">Partite vinte: ${st.map(([n,[a,b]])=>`tu ${a}, ${e(n)} ${b}`).join('. ')}.</p>`:''}<div class="due">${tasto('voidue','Domande su di voi','c')}${tasto('crediti','Come funziona','c')}</div></div>`},
 nome(){return barra('Come ti chiami?')+`<form class="foglio pieno" data-f="nome"><label class="campo">Il tuo nome<input type="text" id="nome" maxlength="14" autocomplete="given-name" value="${e(memo.nome)}" required></label>${errHtml()}<button class="b">Avanti</button></form>`},
 codice(){return barra('Entra nella partita')+`<form class="foglio pieno" data-f="entra"><label class="campo">Il tuo nome<input type="text" id="nome" maxlength="14" autocomplete="given-name" value="${e(memo.nome)}" required></label><label class="campo">Codice di cinque lettere<input type="text" class="cod" id="cod" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${e(codiceLink)}" required></label>${errHtml()}<button class="b">Entra</button><p class="nota">Il codice lo vede chi ha creato la partita.</p></form>`},
 voidue(){return barra('Domande su di voi')+`<div class="foglio pieno"><p class="nota">Ce ne sono già pronte. Qui aggiungi le tue: durante la partita uno risponde la verità e gli altri provano a indovinare. Restano su questo telefono.</p>${memo.pers.length?`<ul class="lista">${memo.pers.map((x,i)=>`<li><div><b>${e(x.t.replaceAll('{S}',memo.nome||'tu'))}</b><br>${x.o.map(e).join(', ')}</div><button type="button" class="tondo" data-f="togli" data-x="${i}" aria-label="Togli questa domanda">${D.ICO.x}</button></li>`).join('')}</ul>`:''}
  <form data-f="aggiungi" style="display:flex;flex-direction:column;gap:12px"><h2>Nuova domanda su di te</h2><label class="campo">Domanda<input type="text" id="vt" maxlength="120" placeholder="Qual è il mio film preferito?" required></label>${[1,2,3,4].map(i=>`<label class="campo">Risposta ${i}<input type="text" id="v${i}" maxlength="40" required></label>`).join('')}${errHtml()}<button class="b">Aggiungi</button></form></div>`},
 crediti(){return barra('Come funziona')+`<div class="foglio pieno"><p class="nota">Si gioca da soli o fino in quattro, ognuno dal suo telefono. Uno crea la partita e manda il link, gli altri lo aprono e scrivono il nome. Vince chi arriva per primo alla bandierina. Rispondono sempre tutti e chi risponde giusto avanza sempre: di una casella, di 2 se è il più veloce o se la domanda era la sua.</p>${MODI.map(m=>`<div class="modo"><b>${m[1]}</b><span>${m[2]}</span></div>`).join('')}
  <h2>Le caselle speciali</h2><ul class="lista">${[['avanti','Una casella in avanti.'],['altri','Fa avanzare tutti gli altri di una casella.'],['regalo','Un aiuto in più.'],['stella','La prossima mossa vale una casella in più.'],['penitenza','Penitenza, da fare davvero.']].map(([c,t])=>`<li>${D.segno(c)}<div>${t}</div></li>`).join('')}</ul>
  <h2>Gli aiuti</h2><p class="nota">50 e 50 toglie due risposte sbagliate. +10 secondi allunga il tuo tempo. Congela blocca gli altri per cinque secondi.</p>
  <h2>Fonti</h2><p class="nota">Versione ${VERSIONE}. ${totale()} domande, più i conti di matematica, sempre nuovi. Le canzoni sono le anteprime di iTunes. Le bandiere vengono da flag-icons, i confini da Natural Earth e openpolis, i loghi da Simple Icons. Marchi e loghi sono dei rispettivi proprietari. I disegni dei film sono originali. Le foto sono di Wikimedia Commons:</p><p class="crediti">${foto.map(f=>`${e(f[1])}: ${e(f[4])}`).join('. ')}.</p></div>`}
};
function sala(){const S=G.S,host=G.ruolo==='ospite',m=MODI.find(m=>m[0]===S.imp.modo),n=S.g.length,link=location.origin+location.pathname+'#'+G.codice;
  const opz=(n,l)=>`<div class="chips">${l.map(([v,t])=>`<button type="button" class="chip" data-f="imp" data-n="${n}" data-x="${v}" aria-pressed="${S.imp[n]===v}">${t}</button>`).join('')}</div>`;
  return barra(host?'La tua partita':`Partita di ${e(S.g[0].nome)}`,'esci')+`<div class="foglio pieno">${host&&n<MAX?`<div class="codice" aria-label="Codice della partita">${G.codice}</div><a class="b v" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Ti sfido a "Chi la sa?" Apri e gioca con me: ${link}`)}">Manda il link su WhatsApp</a>${tasto('copia',avviso||'Copia il link','c')}<p class="nota">Lo stesso link va bene per tutti: si gioca da due a quattro.</p>`:''}
  <div class="sala ${n>2?'tanti':''}">${S.g.map((g,i)=>`<div class="salta">${D.ritratto(i)}${e(g.nome)}</div>`).join('')}${n<MAX?`<div style="opacity:.45">${D.ritratto(n)}${online()?'Aspetto…':'Mi collego…'}</div>`:''}</div>
  ${host?tasto('inizia',n<2?'Aspetto gli altri':n===2?'Si parte in due!':`Si parte in ${['','','','tre','quattro'][n]}!`,'',n<2?'disabled':''):`<p class="fumo" style="color:var(--ink)">Tra poco si parte: decide ${e(S.g[0].nome)}.</p>`}
  ${host?`<h2>Come giocate?</h2>${MODI.map(x=>`<button type="button" class="modo" data-f="imp" data-n="modo" data-x="${x[0]}" aria-pressed="${x===m}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}<h2>Quanto è lungo il percorso?</h2>${opz('lung',[['corta','Corto'],['media','Medio'],['lunga','Lungo']])}<h2>Dove suona la musica?</h2>${opz('audio',[['tutti','Su tutti'],['ospite','Solo sul mio']])}<p class="nota">Se siete nella stessa stanza conviene farla suonare solo sul tuo.</p><h2>Categorie</h2>${chipCat()}`:`<div class="modo" aria-pressed="true"><b>${m[1]}</b><span>${m[2]}</span></div>`}</div>`}

const testata=()=>{const S=G.S,bott=`<button type="button" class="tondo" data-f="muto" aria-label="${memo.muto?'Attiva':'Togli'} i suoni">${memo.muto?D.ICO.mut:D.ICO.son}</button><button type="button" class="tondo" data-f="esci" aria-label="Esci dalla partita">${D.ICO.x}</button>`,nome=(g,i)=>`<span class="${g.fuori?'via':''}"><i style="background:${D.PCOL[i]}"></i>${e(g.nome)}${g.doppio?' ★':''}</span>`;
  return S.g.length>2?`<div class="sopra tanti"><div>${S.g.map(nome).join('')}</div>${bott}</div>`:`<div class="sopra">${nome(S.g[0],0)}${bott}${S.g[1]?nome(S.g[1],1):'<span>Il Tempo</span>'}</div>`};
const avanti=(t='Avanti')=>tasto('avanti',t,'g');
function percorso(){const S=G.S,ok=anim.fatta;let t='';if(S.avvio)t=S.solo?`Arriva alla bandierina prima del Tempo, ${e(S.g[0].nome)}!`:S.modo==='coppia'?'Arrivate alla bandierina prima del Tempo!':'Vince chi arriva per primo alla bandierina.';
  else if(ok){const L=S.mosse.filter(m=>m.p!=='t').map(m=>{const n=m.insieme?'La squadra':S.g[m.p].nome,x={avanti:'scivola avanti di una',altri:S.contro?'fa avanzare anche il Tempo':'fa avanzare gli altri di una',regalo:`trova un aiuto: ${AIUTI[m.dono]}`,stella:'prende la stella, una casella in più alla prossima mossa',penitenza:'è su una penitenza'}[m.casella];return x?`${e(n)}: ${x}.`:m.x2?`${e(n)}: una casella in più con la stella!`:''}).filter(Boolean);t=L.join(' ')||(S.mosse.some(m=>m.p!=='t')?'Avanti così.':'Nessuna mossa.')}
  return`<main class="gara">${testata()}<div class="tab">${D.tabellone(S)}</div><div class="fondo"><p class="fumo" style="min-height:26px">${t}</p>${ok?avanti(S.vince!==null?'Vediamo chi ha vinto':S.avvio?'Si comincia':'Avanti'):`<button class="b g" disabled>Si muove…</button>`}</div></main>`}
function carta(){const S=G.S,d=S.dom,q=d.q,fine=S.fase==='esito';let m='';
  if(q.tipo==='bandiera')m=`<div class="riq"><img class="band" src="${e(q.img)}" alt="Bandiera da indovinare"></div>`;
  else if(q.tipo==='foto')m=`<div class="riq"><img src="${e(q.img)}" alt="Foto da indovinare" referrerpolicy="no-referrer"></div>`;
  else if(q.tipo==='sagoma')m=`<div class="riq"><svg class="sag" viewBox="0 0 200 150" role="img" aria-label="Sagoma da indovinare"><path d="${e(q.sagoma)}" fill="#1660d6"/></svg></div>`;
  else if(q.tipo==='logo'){const l=loghi.find(x=>x[1]===q.figura);if(l)m=`<div class="riq ${l[4]?'scuro':''}"><svg class="logo" viewBox="0 0 24 24" role="img" aria-label="Logo da indovinare"><path d="${l[3]}" fill="${l[2]}"/></svg></div>`}
  else if(q.tipo==='scena'){const l=scene.find(x=>x[0]===q.figura);if(l)m=`<div class="riq"><svg class="scena" viewBox="0 0 200 150" role="img" aria-label="Scena di film da indovinare">${l[2]}</svg></div>`}
  else if(q.tipo==='disegno')m=`<div class="riq schizzo"><svg class="tela" viewBox="0 0 300 300" role="img" aria-label="Disegno da indovinare">${D.foglio(q.tratti)}</svg></div>`;
  else if(q.tipo==='rebus')m=`<div class="riq emo ${[...new Intl.Segmenter().segment(q.figura)].length<4?'poche':''}">${e(q.figura)}</div>`;
  else if(q.tipo==='musica')m=`<div class="riq"><div class="onde ${audio==='va'&&!fine&&!d.fase2?'va':''}">${D.ondeSvg}${!suonaQui()?`<span>Suona sul telefono di ${e(S.g[0].nome)}</span>`:audio==='tocco'||audio==='rete'?`<button type="button" data-f="ascolta">${audio==='rete'?'Non parte: riprova':'Tocca per ascoltare'}</button>`:d.sec?`<span>${d.sec} second${d.sec===1?'o':'i'} e basta</span>`:'<span>Ascolta bene…</span>'}</div></div>`;
  let testo=q.testo;const s=d.sogg;
  return`<section class="carta ${m?'':'sola'}">${m||`<span class="cat" style="--k:${KCOL[q.cat]}">${NOME[q.cat]}</span>`}${q.mini?`<img class="mini" src="${e(q.mini)}" alt="">`:''}<h1>${e(testo)}</h1>${s!==undefined&&!fine?`<p style="text-align:center">${s===io()?'Rispondi la verità.':`Indovina cosa risponde ${e(S.g[s].nome)}.`}</p>`:''}</section>`}
function domanda(){const S=G.S,d=S.dom,q=d.q,p=io(),fine=S.fase==='esito',g=S.g[p],posso=possoRispondere(),via=d.via[p]||[],gelo=!fine&&geloDa&&Date.now()-geloDa<5000,mioI=d.risp[p]?.i??(mia.n===d.n?mia.i:null),nome=x=>e(S.g[x].nome),capo=d.capo===null||d.capo===undefined?null:d.capo;
  const ferma=!fine&&bloccate(),attesaBuzz=d.tipo==='buzz'&&d.pren===null&&!fine,autore=d.autore===p;let sotto='';
  if(attesaBuzz)sotto=d.buzz[p]!==undefined||mia.pren===orologio.k?`<button class="b preno" disabled>Prenotato!</button>`:tasto('prenota','Prenoto!','preno');
  else if(autore&&!fine)sotto='';
  else sotto=`<div class="opz ${q.opz.length<4?'coppia':''} ${gelo?'gelo':''} ${!fine&&!posso?'ferme':''} ${fine?'ferme':''} ${ferma?'blocco':''}">${q.opz.map((o,i)=>{const chi=fine&&!S.solo?S.g.map((x,j)=>d.risp[j]?.i===i?(S.g.length>2?`<i class="pt" style="background:${D.PCOL[j]}">${e(x.nome[0].toUpperCase())}</i>`:e(x.nome)):'').filter(Boolean):[],si=fine&&i===q.ok,no=fine&&!si&&d.risp[p]?.i===i;return`<button type="button" class="o ${via.includes(i)&&!si?'via':''} ${!fine&&mioI===i?'mia':''} ${si?'si':no?'no':''}" data-f="opz" data-x="${i}" ${posso&&!gelo&&!via.includes(i)?'':'disabled'}><span>${e(o)}</span><small>${[si&&d.sogg===undefined?'Giusta':'',S.g.length>2?chi.join(''):chi.join(', ')].filter(Boolean).join(S.g.length>2?' ':', ')}</small></button>`}).join('')}</div>`;
  let fondo;
  if(fine)fondo=`<div class="esito salta"><h2>${e(S.esito.testo)}</h2>${mosseFatte()}${q.nota?`<p>${e(q.nota)}</p>`:''}${q.fonte?`<p class="nota" style="font-size:13px">Foto: ${e(q.fonte)}</p>`:q.audio?'<p class="nota" style="font-size:13px">Anteprima di iTunes</p>':''}</div>${avanti()}`;
  else{let msg='';const aspetto=d.chi.filter(x=>x!==p&&!d.risp[x]).map(nome);
    if(ferma)msg=d.pren===p?'Hai prenotato! Preparati…':`Ha prenotato ${nome(d.pren)}. Preparati…`;
    else if(gelo)msg=`${nome(d.gelo[p]-1)} ti ha congelato! Aspetta…`;
    else if(attesaBuzz)msg='Le risposte compaiono dopo la prenotazione.';
    else if(autore)msg='È il tuo: speriamo che si capisca!';
    else if(posso&&capo!==null)msg=capo===p?(d.tipo==='duello'?`${nome(d.sfidante)} ha scelto per te: ${NOME[q.cat]}.`:d.tipo==='asta'?'Hai vinto l\'asta: tocca a te!':'Hai prenotato: rispondi!'):d.sbagliato?`${nome(capo)} ha sbagliato: la sai tu?`:d.risp[capo]?`${nome(capo)} ha risposto. La sai anche tu?`:`Gioca ${nome(capo)}, ma rispondi anche tu: se è giusta avanzi.`;
    else if(!posso&&!S.solo&&aspetto.length)msg=`Aspetto ${elenco(aspetto)}…`;
    const ai=posso&&['doppia','duello','solo','coop','asta'].includes(d.tipo)?`<div class="aiuti">${Object.entries(AIUTI).filter(([k])=>k!=='gelo'||d.tipo==='doppia').map(([k,n])=>`<button type="button" data-f="aiuto" data-x="${k}" ${g.aiuti[k]>0&&!(k==='meta'&&(via.length>1||q.opz.length<4))&&!(k==='tempo'&&d.extra[p])&&!(k==='gelo'&&!d.chi.some(x=>x!==p&&!d.risp[x]&&!d.gelo[x]))?'':'disabled'}>${n} (${g.aiuti[k]})</button>`).join('')}</div>`:'';
    fondo=`${msg?`<p class="fumo">${msg}</p>`:''}${ai}<div class="tempo"><div><i></i></div><span>${d.tempo} secondi</span></div>`}
  return`<main class="gara">${testata()}${fine?'':D.pista(S)}${carta()}${sotto}<div class="fondo">${fondo}</div></main>`}
// quante caselle fa ciascuno
function mosseFatte(){const S=G.S,P=S.esito.passi,v=n=>(n>0?'+':'')+n;if(S.solo||S.modo==='coppia')return P[0]?`<p class="passi"><span>${v(P[0])}</span></p>`:'';return P.some(Boolean)?`<p class="passi">${S.g.map((g,i)=>P[i]?`<span style="background:${D.PCOL[i]}">${e(g.nome)} ${v(P[i])}</span>`:'').join('')}</p>`:''}
// ---- mini giochi: le schermate stanno in schermo-giochi.js
SG.collega({S:()=>G?.S,io:()=>io(),e,fx,tasto:(...a)=>tasto(...a),elenco,t0:()=>orologio.t0,chiave:()=>chiaveGioco(),ridisegna:()=>disegna(),sblocca,manda:(x,ms)=>fai({t:'gioca',n:G.S.gio.n,parte:G.S.gio.parte,ms,x})});
const gioco=()=>SG.html(testata());
const esitoVista=()=>G.S.gio?`<main class="gara">${testata()}${SG.esito()}<div class="fondo"><div class="esito salta"><h2>${e(G.S.esito.testo)}</h2>${mosseFatte()}</div>${avanti()}</div></main>`:domanda();
// ---- disegno col dito
function disegno(){const S=G.S,d=S.dis,p=io(),x=d.par[p],fatto=!x||d.fatti[p]||consegnato===orologio.k,aspetto=S.g.map((g,i)=>i!==p&&!g.fuori&&d.par[i]&&!d.fatti[i]?e(g.nome):'').filter(Boolean);
  return`<main class="gara">${testata()}<section class="carta dis"><p style="text-align:center">${fatto?'Consegnato!':'Disegna, senza scrivere lettere o numeri:'}</p><h1>${x?e(x.t):'Guarda gli altri'}</h1><div class="foglietto"><svg id="tela" class="tela ${fatto?'ferma':''}" viewBox="0 0 300 300" role="img" aria-label="Foglio da disegno"></svg></div></section>
  ${fatto?'':`<div class="attrezzi">${D.INCHIOSTRI.map((c,i)=>`<button type="button" data-f="colore" data-x="${i}" aria-pressed="${i===inchiostro}" aria-label="Colore ${['nero','rosso','blu','verde','giallo','marrone'][i]}" style="--k:${c}"></button>`).join('')}<button type="button" class="annulla" data-f="annulla">Annulla</button></div>`}
  <div class="fondo">${fatto?`<p class="fumo">${aspetto.length?`Aspetto ${elenco(aspetto)}…`:'Si guarda!'}</p>`:tasto('consegna','Ho finito','g')}<div class="tempo"><div><i></i></div><span>${TEMPO_DISEGNO} secondi</span></div></div></main>`}
function tela(){const t=$('#tela');if(t){const m=G?.S?.dis?.fatti?.[io()];t.innerHTML=D.foglio(tratti.length?tratti:Array.isArray(m)?m:[])}}
function tempoDisegno(){const el=$('.tempo');if(!el)return;const r=Math.max(0,TEMPO_DISEGNO-(Date.now()-orologio.t0)/1000);el.firstElementChild.firstElementChild.style.transform=`scaleX(${r/TEMPO_DISEGNO})`;el.lastElementChild.textContent=Math.ceil(r)+(Math.ceil(r)===1?' secondo':' secondi');el.classList.toggle('poco',r<=10);if(r<=0)T.consegna()}
const punto=ev=>{const b=$('#tela').getBoundingClientRect();return[Math.max(0,Math.min(300,Math.round((ev.clientX-b.left)/b.width*300))),Math.max(0,Math.min(300,Math.round((ev.clientY-b.top)/b.height*300)))]};
document.addEventListener('pointerdown',ev=>{const t=ev.target.closest?.('#tela');if(!t||t.classList.contains('ferma')||mano!==null)return;ev.preventDefault();sblocca();mano=ev.pointerId;tratti.push([inchiostro,...punto(ev)]);tela()});
document.addEventListener('pointermove',ev=>{if(ev.pointerId!==mano||!$('#tela'))return;const s=tratti.at(-1);if(!s)return;for(const x of ev.getCoalescedEvents?.().length?ev.getCoalescedEvents():[ev]){const[a,b]=punto(x);if(Math.hypot(a-s.at(-2),b-s.at(-1))>=4)s.push(a,b)}$('#tela').lastElementChild?.setAttribute('d',D.dTratto(s))});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,ev=>{if(ev.pointerId===mano)mano=null});
function scelta(){const S=G.S,c=S.scelta,mio=c.chi===io(),a=e(S.g[c.per].nome);return`<main class="gara">${testata()}${D.pista(S)}<section class="carta sola"><h1>${mio?`Qual è il punto debole di ${a}?`:c.per===io()?`${e(S.g[c.chi].nome)} sceglie la categoria per te…`:`${e(S.g[c.chi].nome)} sfida ${a} e sceglie la categoria…`}</h1><p style="text-align:center">${mio?'Se sbaglia, avanzi anche tu di una.':'Risponderete tutti: preparati.'}</p></section>${mio?`<div class="scelte">${c.cat.map(k=>`<button type="button" data-f="scegli" data-x="${k}" style="--k:${KCOL[k]}">${NOME[k]}</button>`).join('')}</div>`:''}</main>`}
function asta(){const S=G.S,A=S.asta,mio=A.turno===io(),dentro=A.dentro.includes(io());return`<main class="gara">${testata()}${D.pista(S)}<section class="carta sola"><h1>${A.sec?`${e(S.g[A.chi].nome)} la indovina in`:'Quanti secondi ti bastano?'}</h1>${A.sec?`<p class="gran">${A.sec}</p><p style="text-align:center">second${A.sec===1?'o':'i'}</p>`:''}</section>
  ${mio?`<p class="fumo">${A.sec?`Offri meno secondi, oppure sfida ${e(S.g[A.chi].nome)} a indovinarla. Risponderai anche tu.`:'Fai la prima offerta. Chi vince e indovina avanza di 2, di 3 con 3 secondi o meno.'}</p><div class="rilanci">${RILANCI.map(s=>`<button type="button" data-f="rilancia" data-x="${s}" ${A.sec&&s>=A.sec?'disabled':''} aria-label="${s} secondi">${s}</button>`).join('')}</div>${A.sec?tasto('sentiamo',A.dentro.length>2?'Passo':'Vediamo se ci riesce!'):''}`:`<p class="fumo">Tocca a ${e(S.g[A.turno].nome)}…${dentro?'':' Tu hai passato, ma potrai rispondere.'}</p>`}</main>`}
function penitenza(){const S=G.S,x=S.penit[0];return`<main class="gara">${testata()}<div class="chi">${x.insieme?S.g.map((_,i)=>D.ritratto(i)).join(''):D.ritratto(x.p)}</div><section class="carta sola salta"><span class="cat" style="--k:var(--rosso)">Penitenza</span><p style="text-align:center">Tocca a ${x.insieme?'tutta la squadra':e(S.g[x.p].nome)}</p><h1>${e(x.testo)}</h1></section><div class="fondo">${tasto('avanti','Fatta!','g')}</div></main>`}
function finale(){const S=G.S,v=S.vince,t=v==='noi'?(S.solo?'Hai battuto il Tempo!':'Avete battuto il Tempo!'):v==='tempo'?'Ha vinto il Tempo':v==='pari'?'Pari e patta!':`Vince ${S.g[v].nome}!`,st=S.solo?[]:S.g.filter((g,i)=>i!==io()&&memo.storico[g.nome]).map(g=>[g.nome,memo.storico[g.nome]]),ordine=S.g.map((g,i)=>[g,i]).sort((a,b)=>S.contro?0:b[0].oltre-a[0].oltre||b[0].ok-a[0].ok);
  return`<div class="testa fine">${D.scenaFine(S,v)}</div><div class="foglio pieno"><h2 style="font-size:36px;text-align:center">${e(t)}</h2>${ordine.map(([g])=>`<p style="text-align:center">${e(g.nome)}: ${g.ok} ${g.ok===1?'giusta':'giuste'}, ${g.no} ${g.no===1?'sbagliata':'sbagliate'}</p>`).join('')}${S.solo?`<p class="nota" style="text-align:center">Risposte giuste di fila: ${S.record}. Il tuo record: ${memo.record}.</p>`:st.length?`<p class="nota" style="text-align:center">Partite vinte: ${st.map(([n,[a,b]])=>`tu ${a}, ${e(n)} ${b}`).join('. ')}.</p>`:''}${tasto(S.solo?'solo':'ancora',S.solo?'Un\'altra partita':'Rivincita')}${tasto('fuori','Torna all\'inizio','c')}</div>`}

let ultimo='',codiceLink='',dopoNome='crea';
function disegna(){let h;if(!G)h=VISTE[vista]();
  else if(!G.S)h=barra('Entro nella partita','esci')+`<div class="foglio pieno"><p>${!online()?'Mi collego…':G.lento?`Non trovo la partita ${e(G.codice)}. Controlla il codice e che l'altro telefono sia acceso sul gioco. Continuo a provare.`:'Cerco la partita…'}</p></div>`;
  else h=({sala,percorso,scelta,asta,domanda,esito:esitoVista,disegno,gioco,penitenza,fine:finale})[G.S.fase]();
  if(h!==ultimo){ultimo=h;app.innerHTML=h;if(G?.S?.fase==='percorso')piazza();else if(G?.S?.fase==='disegno')tela();else if(G?.S?.fase==='gioco')SG.monta()}
  let s='';if(dialogo)s=dialogo;else if(inGioco()&&G.rete&&G.S.g.length>1&&!altroVivo())s=`<div class="dia" role="alertdialog"><h2>${online()?`Aspetto ${e(elenco(manca()))}…`:'Sei senza rete'}</h2><p>${G.uscito||G.usciti.size?'Ha lasciato la partita. Può rientrare dal link o da "Riprendi la partita".':online()?'Telefono spento o senza rete. La partita riprende da sola.':'Appena torna la rete si riprende da qui.'}</p>${tasto('fuori','Lascia la partita','c')}</div>`;
  if(strato.innerHTML!==s&&strato.dataset.h!==s){strato.innerHTML=s;strato.dataset.h=s;strato.querySelector('button')?.focus({preventScroll:true})}}

// ---- tocchi
const T={...SG.tocchi,
 casa(){vista='inizio';errore='';if(location.hash)history.replaceState(null,'',location.pathname)},
 crea(){if(!memo.nome){vista='nome';dopoNome='crea'}else return crea(false)},
 solo(){if(!memo.nome){vista='nome';dopoNome='solo'}else return crea(true)},
 riprendi,codice(){vista='codice';errore=''},voidue(){vista='voidue';errore=''},crediti(){vista='crediti'},
 cat(b){const c=b.dataset.x,L=memo.imp.cat;memo.imp.cat=L.includes(c)?L.filter(x=>x!==c):[...L,c];if(!memo.imp.cat.length)memo.imp.cat=[c];salva();if(G)fai({t:'imposta',imp:{cat:[...memo.imp.cat]}})},
 imp(b){memo.imp[b.dataset.n]=b.dataset.x;salva();fai({t:'imposta',imp:{[b.dataset.n]:b.dataset.x}})},
 async copia(){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#'+G.codice);avviso='Link copiato'}catch{avviso='Copia non riuscita: detta il codice'}setTimeout(()=>{avviso='';disegna()},2500)},
 gruppo(b){const L=GRUPPI[b.dataset.x][1].map(c=>c[0]),C=memo.imp.cat,tutte=L.every(c=>C.includes(c)),N=tutte?C.filter(c=>!L.includes(c)):[...new Set([...C,...L])];if(!N.length)return;memo.imp.cat=N;salva();if(G)fai({t:'imposta',imp:{cat:[...N]}})},
 colore(b){inchiostro=+b.dataset.x},annulla(){tratti.pop();tela()},
 consegna(){if(G?.S?.fase!=='disegno'||consegnato===orologio.k||G.S.dis.fatti[io()])return;consegnato=orologio.k;mano=null;fai({t:'disegna',n:G.S.dis.n,tr:tratti});disegna()},
 inizia(){for(let i=G.S.g.length-1;i>0;i--)if(assente(i))fai({t:'caccia',p:i});fai({t:'inizia'})},avanti(){fai({t:'avanti',k:G.S.k})},
 opz(b){rispondi(+b.dataset.x)},prenota(){const d=G.S.dom;mia.pren=orologio.k;fai({t:'prenota',n:d.n,ms:Date.now()-(orologio.t0||Date.now())});navigator.vibrate?.(80)},
 aiuto(b){fai({t:'aiuto',n:G.S.dom.n,k:b.dataset.x})},scegli(b){fai({t:'scegli',cat:b.dataset.x})},rilancia(b){fai({t:'rilancia',sec:+b.dataset.x})},sentiamo(){fai({t:'sentiamo'})},
 ascolta(){attacca(orologio.k)},muto(){memo.muto=!memo.muto;setMuto(memo.muto);salva()},
 esci(){if(!G?.S||G.S.fase==='sala')return T.fuori();dialogo=`<div class="dia" role="dialog"><h2>Lasci la partita?</h2>${tasto('resta','Continuo a giocare','g')}${tasto('fuori','Esci','c')}</div>`},
 resta(){dialogo=null},fuori(){dialogo=null;const inCorso=inGioco();chiudi(!inCorso);vista='inizio';if(location.hash)history.replaceState(null,'',location.pathname)},
 ancora(){fai({t:'ancora'})},
 togli(b){memo.pers.splice(+b.dataset.x,1);salva()}};
// Se la schermata è appena cambiata il tocco era per quella di prima: non conta
const DA_PROTEGGERE=['opz','prenota','avanti','rilancia','sentiamo','scegli','gvota','gfine','gresa','aiuto'];
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-f]');if(!b||b.tagName==='FORM'||b.disabled)return;sblocca();if(G&&Date.now()-cambio.t<450&&DA_PROTEGGERE.includes(b.dataset.f))return;T[b.dataset.f]?.(b);disegna()});
document.addEventListener('submit',ev=>{ev.preventDefault();sblocca();const f=ev.target.dataset.f,v=i=>$('#'+i)?.value.trim()||'';errore='';
  if(f==='gtesto'){SG.testo();return disegna()}
  if(f==='nome'||f==='entra'){const n=v('nome');if(!n)errore='Scrivi il tuo nome.';else{memo.nome=n;salva();if(f==='nome')return crea(dopoNome==='solo');const c=v('cod').toUpperCase();if(!/^[A-Z]{5}$/.test(c)){errore='Il codice ha cinque lettere.';codiceLink=c}else{codiceLink='';return entra(c)}}}
  if(f==='aggiungi'){const x={t:v('vt'),o:[1,2,3,4].map(i=>v('v'+i))};const p=pulisci([x]);if(p.length){x.t=`Risponde {S}: ${p[0].t}`;memo.pers=[...memo.pers,...pulisci([x])].slice(-30);salva()}else errore='Servono quattro risposte tutte diverse.'}
  ultimo='';disegna()});
addEventListener('hashchange',daLink);
function daLink(){const c=decodeURIComponent(location.hash.slice(1)).toUpperCase();if(/^[A-Z]{5}$/.test(c)&&!G){const x=memo.sess;if(x?.codice===c&&Date.now()-x.t<6*36e5)return riprendi();codiceLink=c;vista='codice';disegna()}}
let sveglio=null;const tieniAcceso=async()=>{if(G&&!document.hidden&&!sveglio)try{sveglio=await navigator.wakeLock?.request('screen');sveglio?.addEventListener('release',()=>sveglio=null)}catch{}};
document.addEventListener('visibilitychange',tieniAcceso);setInterval(tieniAcceso,5000);
globalThis.__quiz=()=>G; // per le prove automatiche
disegna();daLink();
