// Schermate dei nove mini giochi di giochi-altri.js. schermo-giochi.js passa x={g,gi,C,p,manda,consegnato,ms,chiave,faccia,D}
import {LL,LA,ENTRA,ESCI,vicino,strada,mirino,puntiFreccia,indovinate,VITE} from './giochi-altri.js';
const $=s=>document.querySelector(s),INK='#12203f';
const punti=t=>{const p=$('#punti');if(p&&p.textContent!==t)p.textContent=t};
const scuoti=(el,c)=>{if(!el)return;el.classList.remove('bene','male');void el.offsetWidth;el.classList.add(c)};
const vibra=n=>navigator.vibrate?.(n);
const inSvg=(svg,ev)=>{const m=svg.getScreenCTM().inverse();return[ev.clientX*m.a+m.e,ev.clientY*m.d+m.f]};
const sec=f=>`: ${Math.max(1,Math.round((f.ms+2000*(+f.e||0))/1000))} s`;
const aPunti=(x,dopo=()=>'')=>x.lista([...x.g.chi].sort((a,b)=>(x.F[b].n||0)-(x.F[a].n||0)).map(p=>x.riga(p,`: ${x.F[p].n||0}`,dopo(x.F[p]))),1);
// Un'animazione che si ferma da sola quando lo schermo cambia. Una sola per gioco.
function anima(x,dentro,f){if(x.gi.gira)return;x.gi.gira=1;const k=x.gi.k,gi=x.gi;requestAnimationFrame(function g(){if(gi.k!==k||x.chiave()!==k||!$(dentro)||x.consegnato()){gi.gira=0;return}f(x.ms());requestAnimationFrame(g)})}

// ---- disegni
const PECORA='<g stroke="#12203f" stroke-width="2.200" stroke-linejoin="round"><path d="M-9 8v9M-3 9v9M5 9v9M10 8v9" stroke-width="3.500" stroke-linecap="round"/><path d="M-14 6a7 7 0 0 1-3-11 7 7 0 0 1 8-8 8 8 0 0 1 13-1 7 7 0 0 1 10 6 7 7 0 0 1 0 12 8 8 0 0 1-10 5 9 9 0 0 1-12 0 6 6 0 0 1-6-3z" fill="#fff"/><path d="M10-8q12-5 13 3 1 9-6 10-7-2-7-13z" fill="#4a5470"/></g><circle cx="17" cy="-3" r="1.600" fill="#fff"/>';
const LUPO='<g stroke="#12203f" stroke-width="2.200" stroke-linejoin="round"><path d="M-11 6v11M-5 7v11M6 7v11M11 5v11" stroke-width="3.500" stroke-linecap="round"/><path d="M-15 0l-8-7q0 10 7 10 1 6 8 7h14q6-1 8-8l10-1q2-6-5-8l-2-8-5 5-4-4-2 8q-8 5-21 6z" fill="#7a86a3"/></g><circle cx="16" cy="-6" r="1.700" fill="#ffd23f"/>';
const gregge=Q=>`<svg viewBox="0 0 280 268" role="img" aria-label="Gregge">${Q.pos.map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${(x+y)%2?-1:1} 1)">${i<Q.n?PECORA:LUPO}</g>`).join('')}</svg>`;
const K=36,cx=c=>c%LL*K+K/2+4,cy=c=>Math.floor(c/LL)*K+K/2+4;
function muri(M){let d='';for(let c=0;c<LL*LA;c++){const x=c%LL*K+4,y=Math.floor(c/LL)*K+4;if(!(M[c]&2))d+=`M${x+K} ${y}v${K}`;if(!(M[c]&4))d+=`M${x} ${y+K}h${K}`;if(c<LL)d+=`M${x} ${y}h${K}`;if(!(c%LL))d+=`M${x} ${y}v${K}`}return`<path d="${d}" stroke="${INK}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`}
const scia=(L,c)=>`<polyline points="${L.map(q=>cx(q)+','+cy(q)).join(' ')}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
const CAROTA=`<g transform="translate(${cx(ESCI)} ${cy(ESCI)}) scale(.8)" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"><path d="M-3-8Q-10-18-14-14M0-8Q0-20 4-19M3-8Q12-16 14-11" stroke="#1f9d59" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-9-7Q0-13 9-7 7 8 0 18-7 8-9-7z" fill="#ff9d3c"/></g>`;
const tavola=(g,L,colore,faccia)=>`<svg viewBox="0 0 ${LL*K+8} ${LA*K+8}" role="img" aria-label="Labirinto">${L.length>1?scia(L,colore):''}${muri(g.M)}${CAROTA}<svg x="${cx(L.at(-1))-16}" y="${cy(L.at(-1))-17}" width="32" height="32" viewBox="-40 -42 80 80">${faccia('asinello').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></svg>`;
const BERS=[['#12203f',110],['#dbe8ff',88],['#12203f',66],['#fff',44],['#2ebd6b',22],['#e5342b',11]].map(([c,r])=>`<circle r="${r}" fill="${c}" stroke="#fff" stroke-width="1.500"/>`).join('');
const freccia=([x,y],c)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" stroke="${INK}" stroke-width="1.500"><path d="M0 0L14-14" stroke-width="4" stroke-linecap="round"/><path d="M12-22L14-14 22-12 30-21 21-30z" fill="${c}"/><circle r="4" fill="${c}"/></g>`;
const ALFABETO=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],bella=w=>w.replace(' D ',' D\'');
// nuraghe: larghezza 300, la base è larga 130
const HP=22,BASE=130,TP=['#a89c8a','#958a79','#b7ab98','#8a8071'];
const pietra=(x,w,y,i,extra='')=>`<g ${extra}><rect x="${(x-w/2).toFixed(1)}" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="${HP-1}" rx="5" fill="${TP[i%4]}" stroke="${INK}" stroke-width="2"/></g>`;
const moto=(n,t)=>{const v=95+n*9,L=230,q=(t*v)%(2*L);return 150+(q<L?q:2*L-q)-L/2};

export const SCHERMI_ALTRI={
 numeri:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano numeretti"></div>',basso:'<p class="fumo" id="punti">Cerca il numero 1</p>'}),
  monta({g,gi},c){c.innerHTML=g.L.map(n=>`<button type="button" data-num="${n}" class="${n<=gi.n?'presa':''}">${n}</button>`).join('');punti(`Cerca il numero ${Math.min(16,gi.n+1)}`)},
  giu(x,t){const b=t.closest('[data-num]'),{gi,C}=x;if(!b)return;const n=+b.dataset.num;if(n<=gi.n)return;if(n===gi.n+1){gi.n=n;C.fx.passo();b.classList.add('presa');if(n===16){C.fx.giusta();return x.manda({n,e:gi.err})}punti(`Cerca il numero ${n+1}`)}else{gi.err++;C.fx.sbagliata();vibra(80);scuoti(b,'male')}},
  fine:({gi})=>({n:gi.n,e:gi.err}),
  esito:({g,F,riga,lista})=>({t:'I vostri tempi',m:lista([...g.chi].sort((a,b)=>F[b].n-F[a].n||F[a].ms+2000*F[a].e-F[b].ms-2000*F[b].e).map(x=>riga(x,F[x].ok?sec(F[x]):`: fino a ${F[x].n||0}`,F[x].e?F[x].e+(F[x].e===1?' errore':' errori'):'')),1)})},
 pecore:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano prato"></div>',basso:'<p class="fumo" id="punti">Gregge 1 di 3</p>'}),
  monta({g,gi},c){gi.R??=[];const i=Math.min(2,gi.R.length),Q=g.quadri[i];gi.ff??='guarda';punti(`Gregge ${i+1} di 3`);c.innerHTML=gi.ff==='guarda'?gregge(Q):`<div class="scelte">${Q.opz.map(n=>`<button type="button" data-o="${n}">${n}</button>`).join('')}</div>`;c.classList.toggle('vuoto',gi.ff!=='guarda')},
  tic(x,ms){const{gi}=x;if(!$('.prato')||gi.ff!=='guarda')return;gi.da??=ms;if(ms-gi.da>2600+(gi.R?.length||0)*700){gi.ff='scegli';this.monta(x,$('#campo'))}},
  giu(x,t){const b=t.closest('[data-o]'),{g,gi,C}=x;if(!b||gi.ff!=='scegli')return;const n=+b.dataset.o,si=n===g.quadri[gi.R.length].n;gi.R.push(n);si?C.fx.casella():C.fx.sbagliata();b.classList.add(si?'si':'no');gi.ff='dopo';const k=gi.k;setTimeout(()=>{if(gi.k!==k||x.consegnato())return;if(gi.R.length>=3)return x.manda({L:gi.R});gi.ff='guarda';gi.da=undefined;if($('.prato'))this.monta(x,$('#campo'))},600)},
  fine:({gi})=>({L:gi.R||[]}),
  esito:x=>({t:`Erano ${x.g.quadri.map(Q=>Q.n).join(', ').replace(/, (\d+)$/,' e $1')}`,m:`<div class="prato piccolo">${gregge(x.g.quadri[2])}</div>`+aPunti(x,f=>f.L.length?'Ha detto '+f.L.join(', '):'')})},
 labirinto:{html:({})=>({t:'',m:'<div id="campo" class="mano labirinto"></div>',basso:'<p class="fumo" id="punti">Trascina l\'asinello alla carota</p>'}),
  monta({g,gi,faccia},c){gi.L??=[ENTRA];c.innerHTML=tavola(g,gi.L,'#ffd23f',faccia)},
  vai(x,ev){const{g,gi,C}=x,s=$('#campo>svg');if(!s||x.consegnato())return;const[a,b]=inSvg(s,ev),X=Math.max(0,Math.min(LL-1,Math.floor((a-4)/K))),Y=Math.max(0,Math.min(LA-1,Math.floor((b-4)/K))),m=Y*LL+X;let mosso=0;
   // un passo alla volta verso il dito, finché non c'è un muro
   for(let k=0;k<20;k++){const q=gi.L.at(-1);if(q===m)break;const dx=X-q%LL,dy=Y-Math.floor(q/LL),P=[[Math.abs(dx),q+Math.sign(dx)],[Math.abs(dy),q+Math.sign(dy)*LL]].filter(p=>p[0]).sort((u,v)=>v[0]-u[0]).map(p=>p[1]).find(p=>vicino(g.M,q,p));if(P===undefined)break;gi.L.at(-2)===P?gi.L.pop():gi.L.push(P);mosso=1;if(P===ESCI)break}
   if(!mosso)return;C.fx.passo();this.monta(x,$('#campo'));if(gi.L.at(-1)===ESCI){C.fx.giusta();x.manda({L:gi.L})}},
  giu(x,t,ev){x.gi.dito=ev.pointerId;this.vai(x,ev)},mosso(x,ev){if(x.gi.dito===ev.pointerId)this.vai(x,ev)},su(x,ev){if(x.gi.dito===ev.pointerId)x.gi.dito=null},
  fine:({gi})=>({L:gi.L||[]}),
  esito:({g,F,riga,lista,faccia})=>({t:'La strada giusta',m:`<div class="labirinto">${tavola(g,strada(g.M),'#3ecf7f',faccia)}</div>`+lista([...g.chi].sort((a,b)=>F[b].ok-F[a].ok||F[a].ms-F[b].ms).map(x=>riga(x,F[x].ok?sec(F[x]):': perso')),1)})},
 manca:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano tavolo"></div>',basso:'<p class="fumo" id="punti">Guarda bene…</p>'}),
  monta({g,gi},c){gi.R??=[];gi.ff??='guarda';const i=Math.min(3,gi.R.length),Q=g.giri[i],L=gi.ff==='guarda'?Q.L:Q.dopo;punti(gi.ff==='guarda'?`Giro ${i+1} di 4: guarda bene…`:`Giro ${i+1} di 4: quale manca?`);c.innerHTML=`<div class="cose c${Q.L.length}">${gi.ff==='buio'?'':L.map(f=>`<span>${f}</span>`).join('')+(gi.ff==='guarda'?'':'<span class="buco">?</span>')}</div><div class="scelte quattro">${gi.ff==='scegli'?Q.opz.map((f,j)=>`<button type="button" data-o="${j}">${f}</button>`).join(''):''}</div>`},
  tic(x,ms){const{gi}=x;if(!$('.tavolo'))return;if(gi.ff==='guarda'){gi.da??=ms;if(ms-gi.da>3600+(gi.R?.length||0)*500){gi.ff='buio';gi.da=ms;this.monta(x,$('#campo'))}}else if(gi.ff==='buio'&&ms-gi.da>450){gi.ff='scegli';this.monta(x,$('#campo'))}},
  giu(x,t){const b=t.closest('[data-o]'),{g,gi,C}=x;if(!b||gi.ff!=='scegli')return;const j=+b.dataset.o,Q=g.giri[gi.R.length],si=Q.opz[j]===Q.via;gi.R.push(j);si?C.fx.casella():C.fx.sbagliata();b.classList.add(si?'si':'no');gi.ff='dopo';const k=gi.k;setTimeout(()=>{if(gi.k!==k||x.consegnato())return;if(gi.R.length>=4)return x.manda({L:gi.R});gi.ff='guarda';gi.da=undefined;if($('.tavolo'))this.monta(x,$('#campo'))},650)},
  fine:({gi})=>({L:gi.R||[]}),
  esito:x=>({t:'Mancavano queste',m:`<div class="cose c4">${x.g.giri.map(Q=>`<span>${Q.via}</span>`).join('')}</div>`+aPunti(x)})},
 torre:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano nuraghe"></div>',basso:'<p class="fumo" id="punti">0 pietre</p>'}),
  monta(x,c){const{gi}=x;gi.P??=[[150,BASE]];if(!c.firstElementChild)c.innerHTML='<svg viewBox="0 0 300 300" role="img" aria-label="Nuraghe da costruire"><rect width="300" height="300" fill="#9fe0ff"/><g id="torre"></g><g id="cade"></g><g id="mossa"></g></svg>';this.torre(gi);anima(x,'.nuraghe',ms=>this.passo(x,ms))},
  torre(gi){const t=$('#torre');if(!t)return;const giu=Math.max(0,gi.P.length-8)*HP;t.innerHTML=`<rect y="${278+giu}" width="300" height="60" fill="#5fbf6b"/>`+gi.P.map(([a,w],i)=>pietra(a,w,278-(i+1)*HP+giu,i)).slice(-14).join('')},
  passo({gi},ms){if(gi.fermo)return;gi.da??=ms;const n=gi.P.length,y=278-(n+1)*HP+Math.max(0,n-8)*HP;gi.x=moto(n,(ms-gi.da)/1000);const m=$('#mossa');if(m)m.innerHTML=pietra(gi.x,gi.P.at(-1)[1],y,n)},
  giu(x){const{gi,C}=x;if(gi.fermo||gi.x===undefined)return;const n=gi.P.length,[a,w]=gi.P.at(-1),d=gi.x-a,y=278-(n+1)*HP+Math.max(0,n-8)*HP;let nw=w-Math.abs(d),nx=a+d/2;const k=gi.k,cade=$('#cade');
   if(Math.abs(d)<4){nw=w;nx=a;C.fx.casella()}else if(nw>5){C.fx.passo();if(cade)cade.innerHTML=pietra(nx+Math.sign(d)*w/2,Math.abs(d),y,n,'class="giupietra"')}
   if(nw<=5){gi.fermo=1;C.fx.sbagliata();vibra(120);if(cade)cade.innerHTML=pietra(gi.x,w,y,n,'class="giupietra"');$('#mossa').innerHTML='';setTimeout(()=>{if(gi.k===k&&!x.consegnato())x.manda({n:gi.n})},900);return}
   gi.P.push([nx,nw]);gi.n++;gi.da=undefined;gi.x=undefined;punti(gi.n+(gi.n===1?' pietra':' pietre'));this.torre(gi)},
  fine:({gi})=>({n:gi.n}),
  esito:x=>{const m=Math.max(1,...x.g.chi.map(p=>x.F[p].n||0));return{t:'I vostri nuraghi',m:x.g.chi.length>4?aPunti(x):`<div class="colonne">${[...x.g.chi].sort((a,b)=>(x.F[b].n||0)-(x.F[a].n||0)).map(p=>`<div><b>${x.F[p].n||0}</b><i style="height:${Math.round(8+96*(x.F[p].n||0)/m)}px;background:${x.D.PCOL[p]}"></i><span>${x.nome(p)}</span></div>`).join('')}</div>`}}},
 freccette:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano bersaglio"></div>',basso:'<p class="fumo" id="punti">Tocca per tirare</p>'}),
  monta(x,c){const{g,gi,D,p}=x;gi.T??=[];c.innerHTML=`<svg viewBox="-135 -135 270 270" role="img" aria-label="Bersaglio"><rect x="-135" y="-135" width="270" height="270" rx="24" fill="#c79a6b"/>${BERS}${gi.T.map(t=>freccia(mirino(g,t),D.PCOL[p])).join('')}<g id="mira"><circle r="13" fill="none" stroke="#ffd23f" stroke-width="5"/><path d="M-20 0H20M0-20V20" stroke="#ffd23f" stroke-width="4"/></g></svg>`;anima(x,'.bersaglio',ms=>{const m=$('#mira');if(m){const[a,b]=mirino(g,ms);m.setAttribute('transform',`translate(${a.toFixed(1)} ${b.toFixed(1)})`)}})},
  giu(x){const{g,gi,C}=x,t=Math.round(x.ms());if(gi.T.length>=3||t-(gi.T.at(-1)??-999)<350)return;gi.T.push(t);const v=puntiFreccia(...mirino(g,t));v>=7?C.fx.casella():C.fx.passo();const tot=gi.T.reduce((s,q)=>s+puntiFreccia(...mirino(g,q)),0);this.monta(x,$('#campo'));punti(`${v===10?'Centro! ':''}${tot} ${tot===1?'punto':'punti'}, ${gi.T.length<3?(gi.T.length===2?'un tiro':'due tiri')+' ancora':'finite'}`);if(gi.T.length===3){const k=gi.k;setTimeout(()=>{if(gi.k===k&&!x.consegnato())x.manda({T:gi.T})},800)}},
  fine:({gi})=>({T:gi.T||[]}),
  esito:x=>({t:'Dove sono finite',m:`<div class="bersaglio"><svg viewBox="-135 -135 270 270"><rect x="-135" y="-135" width="270" height="270" rx="24" fill="#c79a6b"/>${BERS}${x.g.chi.flatMap(p=>x.F[p].T.map(t=>freccia(mirino(x.g,t),x.D.PCOL[p]))).join('')}</svg></div>`+aPunti(x,f=>f.V.join(' + '))})},
 lampo:{html:()=>({t:'',m:'<div id="campo" class="mano lampo"></div>',basso:'<p class="fumo" id="punti">0 punti</p>'}),
  monta({g,gi,C},c){gi.R??=[];const i=gi.R.length;if(i>=g.L.length)return;c.innerHTML=`<p class="frase">${C.e(g.L[i][0])}</p><div class="due"><button type="button" data-o="1" class="vf si">Vero</button><button type="button" data-o="0" class="vf no">Falso</button></div>`},
  giu(x,t){const b=t.closest('[data-o]'),{g,gi,C}=x,i=gi.R.length;if(!b||i>=g.L.length)return;const v=+b.dataset.o,si=v===g.L[i][1];gi.R.push(v);if(si){gi.n++;C.fx.passo()}else{gi.n=Math.max(0,gi.n-1);C.fx.sbagliata();vibra(80)}punti(gi.n+(gi.n===1?' punto':' punti'));if(gi.R.length>=g.L.length)return x.manda({R:gi.R});this.monta(x,$('#campo'));scuoti($('.frase'),si?'bene':'male')},
  fine:({gi})=>({R:gi.R||[]}),
  esito:x=>{const{g,F,C}=x,E=[...new Set(g.chi.flatMap(p=>F[p].e))].slice(0,g.chi.length>4?2:3);return{t:'I vostri punti',m:aPunti(x,f=>f.e.length?f.e.length+(f.e.length===1?' errore':' errori'):'')+(E.length?`<p class="capo">Dove avete sbagliato</p><ul class="lista ris">${E.map(i=>`<li><div>${C.e(g.L[i][0])}${g.L[i][2]?`<br><span>${C.e(g.L[i][2])}</span>`:''}</div><small>${g.L[i][1]?'Vero':'Falso'}</small></li>`).join('')}</ul>`:'')}}},
 nascosta:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano nascosta"></div>',basso:'<p class="fumo" id="punti">Scegli una lettera</p>'}),
  monta({g,gi,faccia},c){gi.L??=[];const{V,e}=indovinate(g.parola,gi.L);c.innerHTML=`<div class="fuga"><span style="left:${Math.round(e/VITE*76)}%">${faccia('lupo')}</span><span class="as">${faccia('asinello')}</span></div><div class="casel">${g.parola.split(' ').map(w=>`<div>${[...w].map(l=>`<b>${V.has(l)?l:''}</b>`).join('')}</div>`).join('')}</div><div class="alfa">${ALFABETO.map(l=>`<button type="button" data-l="${l}" class="${V.has(l)?g.parola.includes(l)?'si':'no':''}">${l}</button>`).join('')}</div>`},
  giu(x,t){const b=t.closest('[data-l]'),{g,gi,C}=x;if(!b||gi.fermo||gi.L.includes(b.dataset.l))return;const l=b.dataset.l;gi.L.push(l);const{e,ok}=indovinate(g.parola,gi.L);this.monta(x,$('#campo'));
   if(ok){C.fx.giusta();return x.manda({L:gi.L})}if(g.parola.includes(l))return C.fx.passo();C.fx.sbagliata();vibra(80);punti(e>=VITE?'Il lupo è arrivato!':e===VITE-1?'Attento, il lupo è a un passo!':`Il lupo si avvicina: ancora ${VITE-e} sbagli`);if(e>=VITE){gi.fermo=1;const k=gi.k;setTimeout(()=>{if(gi.k===k&&!x.consegnato())x.manda({L:gi.L})},1100)}},
  fine:({gi})=>({L:gi.L||[]}),
  esito:({g,F,riga,lista})=>({t:g.testo,m:`<p class="gran numero">${bella(g.parola)}</p>`+lista([...g.chi].sort((a,b)=>F[b].ok-F[a].ok||F[a].ms-F[b].ms).map(x=>riga(x,F[x].ok?sec({ms:F[x].ms}):': no',F[x].sb?F[x].sb+(F[x].sb===1?' sbaglio':' sbagli'):'')),1)})},
 corsa:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano corsa"></div>',basso:'<p class="fumo" id="punti">Via!</p>'}),
  monta({gi,faccia},c){if(!c.firstElementChild)c.innerHTML=`<div class="strada"><i></i><span>${faccia('asinello')}</span></div><div class="due"><button type="button" data-z="0">Sinistro</button><button type="button" data-z="1">Destro</button></div>`;this.segna(gi)},
  segna(gi){const s=$('.strada');if(!s)return;s.firstElementChild.style.backgroundPositionX=-gi.n*17+'px';s.lastElementChild.style.transform=`translateY(${gi.n%2?-9:0}px) rotate(${gi.n%2?-4:4}deg)`;document.querySelectorAll('.corsa [data-z]').forEach(b=>b.classList.toggle('ora',gi.z===undefined||+b.dataset.z!==gi.z));if(gi.n)punti(gi.n+(gi.n===1?' passo':' passi'))},
  giu(x,t){const b=t.closest('[data-z]'),{gi,C}=x;if(!b)return;const z=+b.dataset.z;if(z===gi.z)return;gi.z=z;gi.n++;if(gi.n%2)C.fx.passo();this.segna(gi)},
  fine:({gi})=>({n:gi.n}),
  esito:x=>({t:'Quanta strada!',m:aPunti(x)})}
};
