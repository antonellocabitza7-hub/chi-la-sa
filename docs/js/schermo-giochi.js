// Schermate e tocchi dei mini giochi. app.js chiama collega() una volta, poi html/monta/tic/esito.
import {GIOCHI,introDi,OGGETTI,LARGO,ALTO,forma,pieni,torna} from './giochi.js';
import {SCHERMI as SCHERMI_NUOVI} from './schermo-nuovi.js';
import {SCHERMI_ALTRI} from './schermo-altri.js';
import {SCHERMI_VITA} from './schermo-vita.js';
import * as D from './disegni.js';
const $=s=>document.querySelector(s),INK='#12203f';
const SCHERMI={...SCHERMI_NUOVI,...SCHERMI_ALTRI,...SCHERMI_VITA};
let C=null,gi={k:''},presa=null; // presa = quello che si sta trascinando
export const collega=c=>C=c; // {S(), io(), e, fx, manda(x,ms), tasto, elenco, t0(), chiave(), ridisegna, sblocca}
const G=()=>C.S().gio;
export function nuovo(k){gi={k,testo:'',bits:null,pos:[],ord:null,si:null,n:0,err:0,presi:new Set(),mandato:0,rif:0,sbaglio:0};presa=null}
const passati=()=>C.t0()?Date.now()-C.t0():-1;
export const inIntro=()=>passati()<0;
const consegnato=()=>{const g=G(),p=C.io();return!!g.fatti[p]||(gi.k===C.chiave()&&gi.mandato&&(g.rif[p]||0)===gi.rif)};
function manda(x){if(gi.mandato&&(G().rif[C.io()]||0)===gi.rif)return;gi.rif=G().rif[C.io()]||0;gi.mandato=1;presa=null;C.manda(x,Math.max(0,passati()));C.ridisegna()}
// quello che serve ai giochi di schermo-nuovi.js
const cose=()=>({g:G(),gi,C,p:C.io(),manda,consegnato,ms:()=>Math.max(0,passati()),chiave:()=>C.chiave(),faccia,D});
const giudica=()=>G().dubbi.filter(p=>p!==C.io());

// ---- fiammiferi
const POSTI=(()=>{const P=[],cifra=x=>P.push([x+22,18,0],[x+44,39,90],[x+44,81,90],[x+22,102,0],[x,81,90],[x,39,90],[x+22,60,0]);cifra(16);cifra(124);cifra(236);P.push([92,60,0],[92,60,90]);return P})();
const stecco=(i,x,y,a,c='')=>`<g data-fi="${i}" class="${c}" transform="translate(${x} ${y}) rotate(${a})"><rect x="-23" y="-13" width="46" height="26" fill="transparent"/><rect x="-17" y="-3.500" width="33" height="7" rx="2" fill="#efbf78" stroke="${INK}" stroke-width="1.500"/><ellipse cx="15" rx="5.500" ry="5" fill="#e5342b" stroke="${INK}" stroke-width="1.500"/></g>`;
const conto=(B,{posti=false,via=-1,nuovo:n=-1}={})=>`${posti?POSTI.map(([x,y,a],i)=>B[i]?'':`<rect x="-16" y="-3" width="32" height="6" rx="3" transform="translate(${x} ${y}) rotate(${a})" class="posto" data-po="${i}"/>`).join(''):''}${via>=0?`<rect x="-16" y="-3" width="32" height="6" rx="3" transform="translate(${POSTI[via][0]} ${POSTI[via][1]}) rotate(${POSTI[via][2]})" class="posto"/>`:''}<path d="M190 52h28M190 68h28" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${B.map((b,i)=>b?stecco(i,...POSTI[i],i===n?'nuovo':''):'').join('')}`;
const contoSvg=(d,extra='')=>`<svg class="conto" viewBox="0 0 296 122" role="img" aria-label="Conto fatto con i fiammiferi" ${extra}>${d}</svg>`;

// ---- bagagliaio
const U=44,X0=60,Y0=16,PIC=.74;
const TINTA={valigia:'#d08a45',trolley:'#ff6b57',anguria:'#37b45a',scarpe:'#9fb0d0',bottiglia:'#7fd8ff',ombrellone:'#ffb3d1',telo:'#3ecf7f',canna:'#b98cff',monopattino:'#ffd23f',sedia:'#ff9d5c',papera:'#ffe559',tavolino:'#c79a6b'};
const ARTE={valigia:'<path d="M52 16V10H80V16M30 18V74M102 18V74"/><rect x="14" y="17" width="104" height="58" rx="8"/>',trolley:'<rect x="16" y="28" width="56" height="84" rx="8"/><path d="M32 28V12H56V28M32 44V98M44 44V98M56 44V98"/><circle cx="26" cy="119" r="4"/><circle cx="62" cy="119" r="4"/>',
 anguria:'<circle cx="44" cy="44" r="32" fill="#ff5d5d"/><path d="M34 32v5M52 30v5M44 46v5M30 54v5M58 54v5" stroke-width="5"/>',scarpe:'<path d="M9 30V16L19 15C22 22 34 22 38 28V33H9zM48 30V16L58 15C61 22 73 22 77 28V33H48z" fill="#fff"/>',bottiglia:'<path d="M17 10H27V24C27 30 33 32 33 40V72A6 6 0 0 1 27 78H17A6 6 0 0 1 11 72V40C11 32 17 30 17 24z" fill="#fff"/><path d="M11 48H33V62H11z" fill="#1660d6"/>',
 ombrellone:'<path d="M12 22H164"/><path d="M52 8L148 18V26L52 36z" fill="#ff6b57"/><path d="M84 11V33M116 14V30"/>',telo:'<rect x="10" y="9" width="112" height="26" rx="4" fill="#fff"/><path d="M34 9V35M58 9V35M82 9V35M106 9V35" stroke="#ff6b57" stroke-width="8"/>',canna:'<path d="M14 122L30 12C38 30 34 48 34 62"/><circle cx="19" cy="92" r="7" fill="#fff"/><path d="M34 62C26 68 26 78 34 84 40 78 40 68 34 62z" fill="#7fd8ff"/>',
 monopattino:'<path d="M12 14H32M22 14V108M22 108H70"/><circle cx="20" cy="117" r="8" fill="#fff"/><circle cx="70" cy="117" r="8" fill="#fff"/>',sedia:'<path d="M14 10V80M14 48H72V80M14 16H26V48"/>',papera:'<path d="M12 60C18 86 104 88 120 54 96 60 62 62 40 58 46 30 34 12 22 14 12 16 10 24 12 34 14 44 10 50 12 60z" fill="#fff6b8"/><circle cx="24" cy="26" r="2.500" fill="#12203f"/><path d="M12 30L2 34 12 38" fill="#ff9d5c"/>',tavolino:'<path d="M10 16H122M66 16V72M50 78H82M66 72L50 78M66 72L82 78" />'};
function oggetto(p){const[o,m]=p,F=forma(p),W=OGGETTI[o][0].length*U,ha=(x,y)=>F.some(c=>c[0]===x&&c[1]===y);let s='';for(const[x,y]of F){s+=`<rect x="${x*U+2}" y="${y*U+2}" width="40" height="40" rx="10"/>`;if(ha(x+1,y))s+=`<rect x="${x*U+24}" y="${y*U+2}" width="44" height="40"/>`;if(ha(x,y+1))s+=`<rect x="${x*U+2}" y="${y*U+24}" width="40" height="44"/>`;if(ha(x+1,y)&&ha(x,y+1)&&ha(x+1,y+1))s+=`<rect x="${x*U+24}" y="${y*U+24}" width="44" height="44"/>`}
  return`<g fill="${TINTA[o]}">${s}</g><g ${m?`transform="translate(${W} 0) scale(-1 1)"`:''} fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${ARTE[o]}</g>`}
function case_(pezzi){let x=0,y=0,h=0;const righe=[[]],P=[];pezzi.forEach((p,i)=>{const r=OGGETTI[p[0]],w=r[0].length*U*PIC,a=r.length*U*PIC;if(x+w>332){x=0;y+=h+12;h=0;righe.push([])}P[i]=[x,y];righe.at(-1).push([i,w]);x+=w+14;h=Math.max(h,a)});for(const R of righe){const t=R.reduce((s,[,w])=>s+w+14,-14);for(const[i]of R)P[i][0]+=(340-t)/2}return{P:P.map(([a,b])=>[a,b+Y0+ALTO*U+48]),H:Y0+ALTO*U+52+y+h}}
const auto=`<rect x="10" y="2" width="320" height="${ALTO*U+30}" rx="26" fill="#1660d6"/><rect x="${X0-8}" y="${Y0-8}" width="${LARGO*U+16}" height="${ALTO*U+16}" rx="14" fill="${INK}"/><rect x="18" y="70" width="24" height="52" rx="9" fill="#e5342b"/><rect x="298" y="70" width="24" height="52" rx="9" fill="#e5342b"/>${Array.from({length:LARGO*ALTO},(_,i)=>`<rect x="${X0+i%LARGO*U+2}" y="${Y0+Math.floor(i/LARGO)*U+2}" width="40" height="40" rx="8" fill="#2c3d66"/>`).join('')}`;
const pzSvg=(i,p,x,y,s)=>`<g data-pz="${i}" transform="translate(${x} ${y}) scale(${s})">${oggetto(p)}</g>`;
function baule(g,pos,alt){const K=case_(g.pezzi);return`<svg class="baule" viewBox="0 0 340 ${alt||K.H}" role="img" aria-label="Bagagliaio da riempire">${auto}<g id="ombra"></g>${g.pezzi.map((p,i)=>pos[i]?pzSvg(i,p,X0+pos[i][0]*U,Y0+pos[i][1]*U,1):pzSvg(i,p,...K.P[i],PIC)).join('')}</svg>`}

// ---- riflessi
const FACCE={asinello:'<path d="M-17-10C-26-34-20-42-13-38-6-32-6-20-6-14M17-10C26-34 20-42 13-38 6-32 6-20 6-14" fill="#8d97ab"/><path d="M-20-8C-20-24 20-24 20-8 20 10 15 30 0 30S-20 10-20-8z" fill="#a9b3c6"/><ellipse cy="19" rx="15" ry="12" fill="#eef1f7"/><path d="M-6 23Q0 28 6 23"/><g fill="#12203f" stroke="none"><circle cx="-9" cy="-3" r="3.500"/><circle cx="9" cy="-3" r="3.500"/><circle cx="-5" cy="16" r="1.800"/><circle cx="5" cy="16" r="1.800"/></g>',
 lupo:'<path d="M-24-34L-22-2-6-16zM24-34L22-2 6-16z" fill="#4a5470"/><path d="M-24-4C-22-22 22-22 24-4 24 6 12 12 8 26 4 34-4 34-8 26-12 12-24 6-24-4z" fill="#5b6684"/><path d="M-8 14L0 32 8 14z" fill="#fff"/><path d="M-14-6L-4-1M14-6L4-1" stroke-width="4"/><g fill="#ffd23f"><circle cx="-10" cy="2" r="4"/><circle cx="10" cy="2" r="4"/></g><circle cy="28" r="4" fill="#12203f"/>',
 gelato:'<path d="M-13 2L0 34 13 2z" fill="#e8b56a"/><circle cx="-8" cy="-6" r="13" fill="#ffb3d1"/><circle cx="9" cy="-6" r="13" fill="#fff6b8"/><circle cy="-20" r="13" fill="#8a4b2a"/>',calzino:'<path d="M-12-30H10V4C10 10 26 10 26 20S14 30 4 30-12 24-12 12z" fill="#7ea34a"/><path d="M-12-20H10M-12-10H10M20-18q5-5 0-10M27-8q5-5 0-10"/>',
 stella:'<path d="M0-32L9-11 32-9 14 6 20 29 0 17-20 29-14 6-32-9-9-11z" fill="#ffd23f"/><path d="M-6 6Q0 12 6 6"/><g fill="#12203f" stroke="none"><circle cx="-6" cy="-2" r="2.800"/><circle cx="6" cy="-2" r="2.800"/></g>',bomba:'<circle cy="8" r="23" fill="#2a3350"/><rect x="-7" y="-22" width="14" height="9" rx="3" fill="#2a3350"/><path d="M0-22C0-34 14-36 18-28"/><circle cx="19" cy="-27" r="5" fill="#ff6b57"/><path d="M-12 0A14 14 0 0 1-2-7" stroke="#fff"/>'};
const faccia=n=>`<svg viewBox="-40 -42 80 80" aria-hidden="true"><g stroke="${INK}" stroke-width="2.500" fill="none" stroke-linecap="round" stroke-linejoin="round">${FACCE[n]}</g></svg>`;

// ---- schermata
const campoTesto=(ph,max)=>`<form data-f="gtesto" class="scrivi"><input type="text" id="gt" maxlength="${max}" autocomplete="off" autocapitalize="sentences" placeholder="${ph}" aria-label="${ph}"><button class="b">Fatto</button></form>`;
export function html(testata){const S=C.S(),g=G(),p=C.io(),q=GIOCHI[g.tipo],e=C.e,nome=x=>e(S.g[x].nome),fatto=consegnato(),dentro=g.chi.includes(p),su=t=>`<main class="gara">${testata}${t}</main>`,cat=`<span class="cat" style="--k:var(--giallo)">${q.nome}</span>`;
  const tempo=`<div class="tempo"><div><i></i></div><span>${g.tempo} secondi</span></div>`,solo=S.g.length===1;
  if(inIntro()&&!g.parte)return su(`<section class="carta sola intro">${cat}<h1>${e(g.tipo==='riflessi'?g.testo:q.breve)}</h1><p>${e(g.tipo==='riflessi'?'Sono sempre più veloci. Ogni sbaglio toglie un punto.':solo?q.regola.replace(/ (Vince chi|Se sono tutte).*$/,''):q.regola)}</p>${g.tipo==='riflessi'?`<div class="coppiola"><div>${faccia(g.si)}Sì</div><div class="no">${faccia(g.no)}No</div></div>`:''}<p class="gran" id="conto">${introDi(g.tipo)}</p></section>`);
  const aspetto=g.chi.filter(x=>x!==p&&!g.fatti[x]&&!S.g[x].fuori&&!(g.parte&&g.dubbi?.length===1&&g.dubbi[0]===x)).map(nome),attesa=`<p class="fumo">${aspetto.length?`Aspetto ${C.elenco(aspetto)}…`:'Vediamo…'}</p>`;
  if(fatto||!dentro||(g.tipo==='unica'&&g.parte&&!giudica().length))return su(`<section class="carta sola">${cat}<h1>${!dentro?'Entri dal prossimo giro':g.tipo==='unica'&&g.parte?'Gli altri decidono se la tua risposta vale':e(SCHERMI[g.tipo]?.attesa?.(cose())||'Fatto!')}</h1></section><div class="fondo">${attesa}${tempo}</div>`);
  const resa=`<button type="button" class="resa" data-f="gresa">Mi arrendo</button>`;let t='',m='',f='';
  if(g.tipo==='bluff'){t=g.testo.replace('___','______');if(g.parte)m=`<div class="opz gvoti">${g.opz.map((o,i)=>`<button type="button" class="o" data-f="gvota" data-x="${i}" ${o.chi.includes(p)?'disabled':''}><span>${e(o.t)}</span><small>${o.chi.includes(p)?'La tua':''}</small></button>`).join('')}</div>`;else m=`<p class="centro">${g.rif[p]?'Hai scritto proprio quella vera! Scrivine una finta.':'Scrivi una risposta finta ma credibile:'}</p>${campoTesto('La tua bugia',40)}`}
  else if(g.tipo==='chidinoi'){t=`Chi di voi ${g.testo}?`;m=`<div class="voti v${g.chi.length}">${g.chi.map(x=>`<button type="button" data-f="gvota" data-x="${x}">${D.ritratto(x)}<b>${nome(x)}</b></button>`).join('')}</div>`}
  else if(g.tipo==='unica'){if(g.parte){t='Vale o non vale?';gi.si??=new Set(giudica());m=`<p class="centro">${e(g.testo)}</p>${giudica().map(x=>`<div class="giudizio"><div><b>${e(g.ris[x].t)}</b><small>${nome(x)}</small></div>${[[1,'Vale'],[0,'No']].map(([v,n])=>`<button type="button" class="chip" data-f="ggiudica" data-n="${x}" data-x="${v}" aria-pressed="${gi.si.has(x)===!!v}">${n}</button>`).join('')}</div>`).join('')}`;f=C.tasto('gfine','Fatto','g')}else{t=g.testo;m=`<p class="centro">Scrivine una che gli altri non penseranno:</p>${campoTesto('La tua risposta',30)}`}}
  else if(g.tipo==='fiammiferi'){t='Sposta un solo fiammifero';m='<div id="campo" class="mano"></div>';f=resa}
  else if(g.tipo==='bagagliaio'){m='<div id="campo" class="mano"></div>';f=resa}
  else if(g.tipo==='ordine'){t=g.testo;m=`<p class="capo">${e(g.su)}</p><div id="campo" class="mano righe"></div><p class="capo">${e(g.giu)}</p>`;f=C.tasto('gfine','Ho finito','g')}
  else if(g.tipo==='riflessi'){t=g.testo;m=`<div id="campo" class="mano buche">${'<button type="button" class="buca" aria-label="Buca"></button>'.repeat(12)}</div>`}
  const N=SCHERMI[g.tipo],y=N?.html(cose());if(y){t=y.t;m=y.m;f=y.f||''}
  if(N?.cieco)return su(`<section class="carta gio ${g.tipo}"><h1>${e(t)}</h1>${m}</section><div class="fondo">${y.basso}</div>`);
  return su(`<section class="carta gio ${g.tipo}">${t?`<h1>${e(t)}</h1>`:''}${m}</section><div class="fondo">${g.tipo==='riflessi'?'<p class="fumo" id="punti">0 punti</p>':y?.basso||''}${f}${tempo}</div>`)}
// riempie la parte che si muove; si può richiamare quando si vuole
export function monta(){const g=G(),c=$('#campo'),i=$('#gt');if(i){i.value=gi.testo;if(gi.fuoco)i.focus({preventScroll:true})}if(!c)return;if(SCHERMI[g.tipo])return SCHERMI[g.tipo].monta(cose(),c);
  if(g.tipo==='fiammiferi'){gi.bits??=[...g.bits];c.innerHTML=contoSvg(conto(gi.bits,{posti:true}))}
  else if(g.tipo==='bagagliaio')c.innerHTML=baule(g,gi.pos);
  else if(g.tipo==='ordine'){gi.ord??=[0,1,2,3,4];c.innerHTML=g.voci.map((v,i)=>`<div class="riga" data-ri="${i}" style="--c:${D.COL[[0,4,3,1,0][i]]}"><span>${C.e(v[0])}</span><i aria-hidden="true"></i></div>`).join('');metti()}
  else if(g.tipo==='riflessi')buche()}
const ALTR=()=>innerHeight<700?46:54;
function metti(){const c=$('#campo'),h=ALTR();if(!c)return;c.style.height=h*5+'px';gi.ord.forEach((v,k)=>{const el=c.querySelector(`[data-ri="${v}"]`);if(el&&presa?.el!==el){el.style.transform=`translateY(${k*h}px)`;el.classList.remove('su')}})}

// ---- tempo: lo chiama l'orologio dell'app dieci volte al secondo
export function tic(){const g=G();if(gi.k!==C.chiave())return;const ms=passati();if(!g.parte&&ms<0){const x=$('#conto'),n=String(Math.ceil(-ms/1000));if(x&&x.textContent!==n){x.textContent=n;C.fx.tic()}return}
  if(!gi.via){gi.via=1;C.ridisegna()}if(consegnato()){barra(g,ms);return}barra(g,ms,1);SCHERMI[g.tipo]?.tic?.(cose(),ms);
  if(g.tipo==='riflessi'&&ms>18600)return manda({n:gi.n,e:gi.err});
  if(ms>=g.tempo*1000)fine()}
function barra(g,ms,mio){const el=$('.tempo');if(!el)return;const r=Math.max(0,g.tempo-ms/1000),n=Math.ceil(r);el.firstElementChild.firstElementChild.style.transform=`scaleX(${r/g.tempo})`;el.lastElementChild.textContent=n+(n===1?' secondo':' secondi');el.classList.toggle('poco',r<=8);if(mio&&g.tipo!=='riflessi'&&r<=5&&r>0&&n!==gi.tic){gi.tic=n;C.fx.tic()}}
export function fine(){const g=G();if(!g.chi.includes(C.io()))return;manda(SCHERMI[g.tipo]?SCHERMI[g.tipo].fine(cose()):g.tipo==='bluff'?g.parte?{i:-1}:{t:$('#gt')?.value||gi.testo}:g.tipo==='unica'?g.parte?{si:[...(gi.si||[])]}:{t:$('#gt')?.value||gi.testo}:g.tipo==='bagagliaio'?{pos:g.pezzi.map((_,i)=>gi.pos[i]||null)}:g.tipo==='ordine'?{ord:gi.ord}:g.tipo==='riflessi'?{n:gi.n,e:gi.err}:{})}
// riflessi: 30 volte al secondo basta per far comparire e sparire le facce
let ultimaBuca=0;
function buche(){const g=G();if(!g||g.tipo!=='riflessi')return;const L=document.querySelectorAll('.buca'),ms=passati();L.forEach((b,c)=>{const k=g.seq.findIndex(([x,,t,d],i)=>x===c&&ms>=t&&ms<t+d&&!gi.presi.has(i));if(String(k)!==b.dataset.k){b.dataset.k=k;b.innerHTML=k<0?'':faccia(g.seq[k][1]?g.si:g.no)}})}
requestAnimationFrame(function f(t){if(t-ultimaBuca>33&&C?.S()?.fase==='gioco'&&$('.buca')){ultimaBuca=t;buche()}requestAnimationFrame(f)});
function colpo(b){const g=G(),k=+b.dataset.k;if(!(k>=0)||gi.presi.has(k)||consegnato())return;gi.presi.add(k);const si=g.seq[k][1];if(si){gi.n++;C.fx.passo()}else{gi.n=Math.max(0,gi.n-1);gi.err++;C.fx.sbagliata();navigator.vibrate?.(120)}b.classList.remove('bene','male');void b.offsetWidth;b.classList.add(si?'bene':'male');buche();const p=$('#punti');if(p)p.textContent=gi.n+(gi.n===1?' punto':' punti')}

// ---- tocchi sui pulsanti
export const tocchi={gvota(b){manda({i:+b.dataset.x})},gresa(){fine()},gfine(){fine()},ggiudica(b){const x=+b.dataset.n;+b.dataset.x?gi.si.add(x):gi.si.delete(x)}};
export const testo=()=>{const v=$('#gt')?.value.trim()||'';if(v)manda({t:v})};
document.addEventListener('input',ev=>{if(ev.target.id==='gt'){gi.testo=ev.target.value;gi.fuoco=1}});

// ---- trascinare
const inSvg=(svg,ev)=>{const m=svg.getScreenCTM().inverse();return[ev.clientX*m.a+m.e,ev.clientY*m.d+m.f]};
document.addEventListener('pointerdown',ev=>{const t=ev.target;if(!t.closest?.('#campo')||presa||consegnato())return;C.sblocca();
  const buca=t.closest('.buca');if(buca){ev.preventDefault();return colpo(buca)}
  if(SCHERMI[G().tipo]){ev.preventDefault();return SCHERMI[G().tipo].giu?.(cose(),t,ev)}
  const g=G(),tocco=ev.pointerType!=='mouse',riga=t.closest('[data-ri]'),fi=t.closest('[data-fi]'),pz=t.closest('[data-pz]');
  if(riga){ev.preventDefault();riga.classList.add('su');presa={id:ev.pointerId,el:riga,v:+riga.dataset.ri,y:ev.clientY,da:gi.ord.indexOf(+riga.dataset.ri)*ALTR()}}
  else if(fi&&!gi.sbaglio){ev.preventDefault();const svg=fi.ownerSVGElement,[x,y]=inSvg(svg,ev),i=+fi.dataset.fi;svg.append(fi);fi.classList.add('su');svg.classList.add('cerca');presa={id:ev.pointerId,svg,el:fi,fi:i,dx:POSTI[i][0]-x,dy:POSTI[i][1]-y-(tocco?22:0),meta:-1,x0:ev.clientX,y0:ev.clientY,mosso:false}}
  else if(pz){ev.preventDefault();const svg=pz.ownerSVGElement,[x,y]=inSvg(svg,ev),i=+pz.dataset.pz,K=case_(g.pezzi).P[i],q=gi.pos[i],[ox,oy]=q?[X0+q[0]*U,Y0+q[1]*U]:K,s=q?1:PIC;gi.pos[i]=null;svg.append(pz);pz.classList.add('su');presa={id:ev.pointerId,svg,el:pz,pz:i,dx:(ox-x)/s,dy:(oy-y)/s-(tocco?26:0),meta:null};muovi(ev)}});
function muovi(ev){const g=G();if(presa.v!==undefined){const h=ALTR(),y=Math.max(-8,Math.min(h*4+8,presa.da+ev.clientY-presa.y)),k=Math.max(0,Math.min(4,Math.round(y/h))),da=gi.ord.indexOf(presa.v);presa.el.style.transform=`translateY(${y}px)`;if(k!==da){gi.ord.splice(da,1);gi.ord.splice(k,0,presa.v);C.fx.passo();metti()}}
  else if(presa.fi!==undefined){if(!presa.mosso&&Math.hypot(ev.clientX-presa.x0,ev.clientY-presa.y0)<5)return;presa.mosso=true;const[x,y]=inSvg(presa.svg,ev),a=x+presa.dx,b=y+presa.dy,L=POSTI.map((p,i)=>[Math.hypot(p[0]-a,p[1]-b),i]).filter(([d,i])=>d<34&&(!gi.bits[i]||i===presa.fi)).sort((u,v)=>u[0]-v[0]),j=L.length?L[0][1]:-1;presa.meta=j;presa.el.setAttribute('transform',`translate(${a} ${b}) rotate(${POSTI[j<0?presa.fi:j][2]})`);presa.svg.querySelectorAll('.posto').forEach(r=>r.classList.toggle('qui',+r.dataset.po===j))}
  else{const[x,y]=inSvg(presa.svg,ev),a=x+presa.dx,b=y+presa.dy,c=[Math.round((a-X0)/U),Math.round((b-Y0)/U)],prova=[...gi.pos];prova[presa.pz]=c;const ok=pieni(g.pezzi,prova)>0;presa.meta=ok?c:null;presa.el.setAttribute('transform',`translate(${a} ${b})`);presa.svg.querySelector('#ombra').innerHTML=ok?forma(g.pezzi[presa.pz]).map(([u,v])=>`<rect x="${X0+(u+c[0])*U+2}" y="${Y0+(v+c[1])*U+2}" width="40" height="40" rx="8" fill="#ffd23f" opacity=".75"/>`).join(''):''}}
document.addEventListener('pointermove',ev=>{if(C?.S()?.fase==='gioco')SCHERMI[G().tipo]?.mosso?.(cose(),ev);if(presa&&ev.pointerId===presa.id&&presa.el.isConnected)muovi(ev)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,ev=>{if(C?.S()?.fase==='gioco')SCHERMI[G().tipo]?.su?.(cose(),ev);const P=presa;if(!P||ev.pointerId!==P.id)return;presa=null;if(!P.el.isConnected||C.S()?.fase!=='gioco')return;const g=G();
  if(P.v!==undefined)metti();
  else if(P.fi!==undefined){if(P.meta<0||P.meta===P.fi)return monta();const N=[...g.bits];N[P.fi]=0;N[P.meta]=1;gi.bits=N;monta();if(torna(N)){C.fx.giusta();manda({bits:N})}else{gi.sbaglio=1;C.fx.sbagliata();navigator.vibrate?.(80);$('.conto')?.classList.add('scuoti');const k=gi.k;setTimeout(()=>{if(gi.k!==k)return;gi.sbaglio=0;gi.bits=[...g.bits];monta()},900)}}
  else{gi.pos[P.pz]=P.meta;if(P.meta)C.fx.passo();monta();if(pieni(g.pezzi,gi.pos)===LARGO*ALTO){C.fx.giusta();manda({pos:g.pezzi.map((_,i)=>gi.pos[i])})}}});

// ---- com'è andata
export function esito(){const S=C.S(),g=S.gio,p=C.io(),e=C.e,q=GIOCHI[g.tipo],nome=x=>e(S.g[x].nome),pt=x=>`<i class="pt" style="background:${D.PCOL[x]}" title="${nome(x)}">${nome(x)[0].toUpperCase()}</i>`,F=g.fatti,sec=x=>Math.max(1,Math.round(F[x].ms/1000))+' s';let t='',m='';
  const riga=(x,a,b='')=>`<li>${pt(x)}<div><b>${nome(x)}</b>${a}</div>${b?`<small>${b}</small>`:''}</li>`,lista=(L,gente)=>`<ul class="lista ris ${gente?'gente':''}">${L.join('')}</ul>`;
  if(SCHERMI[g.tipo])({t,m}=SCHERMI[g.tipo].esito({g,F,p,nome,riga,lista,C,D,faccia}));
  else if(g.tipo==='bluff'){t=g.testo.replace('___','______');m=lista([...g.opz].sort((a,b)=>(b.vera||0)-(a.vera||0)).map(o=>{const i=g.opz.indexOf(o),v=g.chi.filter(x=>F[x].i===i);return`<li class="${o.vera?'vera':''}"><div><b>${e(o.t)}</b><br><span>${o.vera?'Quella vera':o.chi.length?'Bluff di '+C.elenco(o.chi.map(nome)):'Inventata dal gioco'}</span></div><small>${v.map(pt).join('')}</small></li>`}))+(g.nota?`<p class="nota centro">${e(g.nota)}</p>`:'')}
  else if(g.tipo==='chidinoi'){t=`Chi di voi ${g.testo}?`;m=`<div class="voti v${g.chi.length} fermi">${g.chi.map(x=>`<div>${D.ritratto(x)}<b>${nome(x)}</b><span>${g.chi.filter(y=>F[y].i===x).map(pt).join('')||'·'}</span></div>`).join('')}</div>`}
  else if(g.tipo==='unica'){t=g.testo;m=lista(g.chi.map(x=>{const r=g.ris[x];return riga(x,r?.t?': '+e(r.t):': niente',!r?.ok?(r?.t?'Non vale':''):r.solo?'Solo tua':'Uguale')}))}
  else if(g.tipo==='fiammiferi'){t='Ecco come si faceva';const via=g.bits.findIndex((b,i)=>b&&!g.sol[i]),n=g.bits.findIndex((b,i)=>!b&&g.sol[i]);m=contoSvg(conto(g.sol,{via,nuovo:n}))+lista(g.chi.map(x=>riga(x,F[x].ok?`: ${sec(x)}`:': no')),1)}
  else if(g.tipo==='bagagliaio'){t='Ecco un modo per chiuderlo';m=baule(g,g.sol,ALTO*U+34)+lista(g.chi.map(x=>riga(x,F[x].ok?`: ${sec(x)}`:`: ${F[x].n} su ${LARGO*ALTO}`)),1)}
  else if(g.tipo==='ordine'){t=g.testo;m=`<ul class="lista ris">${g.giusto.map((v,k)=>`<li class="${F[p]?.ord?.[k]===v?'vera':''}"><div><b>${e(g.voci[v][0])}</b></div><small>${e(g.voci[v][1])}</small></li>`).join('')}</ul><p class="nota centro">${g.chi.map(x=>`${nome(x)}: ${F[x].n} su 5`).join('. ')}.</p>`}
  else{t=g.testo;m=lista([...g.chi].sort((a,b)=>F[b].n-F[a].n).map(x=>riga(x,`: ${F[x].n} su ${g.max}`,F[x].e?F[x].e+(F[x].e===1?' errore':' errori'):'')),1)}
  return`<section class="carta gio risultato ${g.tipo}"><span class="cat" style="--k:var(--giallo)">${q.nome}</span><h1>${e(t)}</h1>${m}</section>`}
