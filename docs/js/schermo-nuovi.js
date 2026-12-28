// Schermate dei mini giochi aggiunti (regole in giochi-nuovi.js). schermo-giochi.js passa x={g,gi,C,p,manda,ms,faccia,nome,riga,lista,D}
import {TINTE4,campiona,tondo,mille} from './giochi-nuovi.js';
const $=s=>document.querySelector(s),INK='#12203f',PELLE=['#ffd23f','#ff9d8c','#8fd8ff','#c9a6ff','#7fdca4'],CARTE=['asinello','lupo','gelato','calzino','stella','bomba'],TASTI=['#ff5d4a','#ffc91f','#2ebd6b','#2f86ff'];
const virgola=(ms,n=2)=>(ms/1000).toFixed(n).replace('.',',');
const omino=v=>`<svg viewBox="-34 -40 68 74" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle r="27" fill="${PELLE[v.c]}"/>${['<path d="M-11-9V-6M11-9V-6" stroke-width="7"/>','<path d="M-11-9V-6" stroke-width="7"/><path d="M6-7H16"/>','<path d="M-16-6Q-11-12-6-6M6-6Q11-12 16-6"/>'][v.o]}${['<path d="M-11 8Q0 19 11 8"/>','<path d="M-11 15Q0 5 11 15"/>','<path d="M-10 11H10"/>','<circle cy="11" r="5" fill="#fff"/>'][v.b]}${['','<path d="M-6-27Q-8-37 0-36Q6-34 3-27"/>','<path d="M-25-14Q-22-37 0-37T25-14z" fill="#1660d6"/><path d="M20-14H33" stroke-width="5"/>'][v.h]}</g></svg>`;
const linea=(L,c,w=9)=>L?.length>3?`<polyline points="${L.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`:'';
const punti=t=>{const p=$('#punti');if(p&&p.textContent!==t)p.textContent=t};
const scuoti=(el,c)=>{if(!el)return;el.classList.remove('bene','male');void el.offsetWidth;el.classList.add(c)};
let tr=null; // il cerchio che si sta disegnando
const inTela=ev=>{const b=$('#campo svg').getBoundingClientRect();return[Math.round((ev.clientX-b.left)/b.width*300),Math.round((ev.clientY-b.top)/b.height*300)].map(v=>Math.max(0,Math.min(300,v)))};

export const SCHERMI={
 stima:{html:({g,gi,p,C})=>({t:g.testo,m:`${g.rif[p]?'<p class="centro">Serve un numero.</p>':''}<form data-f="gtesto" class="scrivi"><input type="text" inputmode="decimal" id="gt" maxlength="18" autocomplete="off" placeholder="Il tuo numero" aria-label="Il tuo numero">${g.u?`<p class="centro nota">in ${{km:'chilometri',m:'metri',cm:'centimetri',kg:'chili',g:'grammi','km²':'chilometri quadrati',gradi:'gradi'}[g.u]}</p>`:''}<button class="b">Fatto</button></form>`}),
  fine:({gi})=>({t:$('#gt')?.value||gi.testo}),
  esito:({g,F,riga,lista,C})=>({t:g.testo,m:`<p class="gran numero">${mille(g.v)}${g.u?` <small>${g.u}</small>`:''}</p>${lista([...g.chi].sort((a,b)=>(F[a].n==null)-(F[b].n==null)||Math.abs(F[a].n-g.v)-Math.abs(F[b].n-g.v)).map(x=>riga(x,F[x].n==null?': niente':': '+mille(F[x].n))),1)}${g.nota?`<p class="nota centro">${C.e(g.nota)}</p>`:''}`})},
 cerchio:{html:({C})=>({t:'',m:'<div id="campo" class="mano foglietto"></div>',basso:'<p class="fumo" id="punti">Un giro solo, col dito</p>',f:C.tasto('gfine','Tengo questo','g')}),
  monta({gi},c){c.innerHTML=`<svg viewBox="0 0 300 300" role="img" aria-label="Foglio per il cerchio"><circle cx="150" cy="150" r="3" fill="#cbd6ea"/><g id="tr">${linea(gi.pt,'#ff6b57')}</g>${gi.pt?`<text x="150" y="165" text-anchor="middle" class="perc">${gi.meglio}%</text>`:''}</svg>`;if(gi.prove)punti(gi.prove<3?`Ancora ${3-gi.prove===1?'una prova':'due prove'}`:'')},
  giu(x,t,ev){if(tr)return;tr={id:ev.pointerId,k:x.gi.k,L:inTela(ev)};const v=$('#campo svg text');if(v)v.remove()},
  mosso(x,ev){if(!tr||ev.pointerId!==tr.id||!$('#campo svg'))return;const q=inTela(ev);if(Math.hypot(q[0]-tr.L.at(-2),q[1]-tr.L.at(-1))<2)return;tr.L.push(...q);if(tr.L.length<1600)$('#tr').innerHTML=linea(tr.L,INK)},
  su(x,ev){if(!tr||ev.pointerId!==tr.id)return;const L=tr.L,k=tr.k;tr=null;if(k!==x.gi.k||!$('#campo'))return;if(L.length<16)return this.monta(x,$('#campo'));const q=campiona(L),n=tondo(q);x.gi.prove=(x.gi.prove||0)+1;if(!x.gi.pt||n>x.gi.meglio){x.gi.pt=q;x.gi.meglio=n;x.C.fx.passo()}else x.C.fx.sbagliata();this.monta(x,$('#campo'));if(x.gi.prove>=3)setTimeout(()=>{if(x.gi.k===x.chiave()&&!x.consegnato())x.manda({pt:x.gi.pt})},900)},
  fine:({gi})=>({pt:gi.pt||[]}),
  esito:({g,F,nome,D})=>({t:'I vostri cerchi',m:`<div class="voti v${g.chi.length} fermi tondi">${[...g.chi].sort((a,b)=>(F[b].n||0)-(F[a].n||0)).map(x=>`<div><svg viewBox="0 0 300 300">${linea(F[x].pt,D.PCOL[x],16)}</svg><b>${nome(x)}</b><span>${F[x].n||0}%</span></div>`).join('')}</div>`})},
 secondi:{cieco:1,html:({g})=>({t:g.testo,m:'<div id="campo" class="mano"><button type="button" class="stop"><b id="oro">0</b><span>Ferma!</span></button></div>',basso:'<p class="fumo" id="punti">Conta con l\'orologio, poi da solo</p>'}),
  monta(){},tic({},ms){const o=$('#oro');if(!o)return;const t=ms<3000?virgola(Math.max(0,ms),1):'?';if(o.textContent!==t)o.textContent=t;if(ms>=3000)punti('Adesso conta in testa')},
  giu(x,t){if(t.closest('.stop'))x.manda({t:x.ms()})},fine:()=>({t:null}),
  esito:({g,F,riga,lista})=>{const d=x=>F[x].t==null?1e9:Math.abs(F[x].t-g.meta*1000);return{t:`Bisognava fermarsi a ${g.meta} secondi`,m:lista([...g.chi].sort((a,b)=>d(a)-d(b)).map(x=>riga(x,F[x].t==null?': mai':`: ${virgola(F[x].t)}`)),1)}}},
 intruso:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano facce"></div>',basso:'<p class="fumo" id="punti">Quadro 1 di 6</p>'}),
  monta({g,gi},c){const Q=g.quadri[Math.min(5,gi.n)];c.style.setProperty('--l',Q.l);c.innerHTML=Array.from({length:Q.l*Q.l},(_,i)=>`<button type="button" data-q="${i}" aria-label="Faccia ${i+1}">${omino(i===Q.q?Q.d:Q.b)}</button>`).join('');punti(`Quadro ${Math.min(6,gi.n+1)} di 6`)},
  giu(x,t){const b=t.closest('[data-q]');if(!b||x.gi.n>=6)return;if(+b.dataset.q===x.g.quadri[x.gi.n].q){x.gi.n++;x.C.fx.passo();if(x.gi.n>=6)return x.manda({n:6,e:x.gi.err});this.monta(x,$('#campo'))}else{x.gi.err++;x.C.fx.sbagliata();navigator.vibrate?.(80);scuoti(b,'male')}},
  fine:({gi})=>({n:gi.n,e:gi.err}),
  esito:({g,F,riga,lista})=>({t:'Gli intrusi',m:`<div class="intrusi">${g.quadri.slice(3).map(Q=>`<div>${omino(Q.b)}${omino(Q.d)}</div>`).join('')}</div>`+lista([...g.chi].sort((a,b)=>F[b].n-F[a].n||F[a].ms+2000*F[a].e-F[b].ms-2000*F[b].e).map(x=>riga(x,F[x].ok?`: ${Math.max(1,Math.round((F[x].ms+2000*F[x].e)/1000))} s`:`: ${F[x].n||0} su 6`)),1)})},
 colori:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano tinte"></div>',basso:'<p class="fumo" id="punti">0 punti</p>'}),
  monta({g,gi},c){gi.i??=0;const[p,k]=g.seq[gi.i%60];if(!c.firstElementChild)c.innerHTML=`<b class="parola"></b>${TINTE4.map((t,i)=>`<button type="button" data-c="${i}" aria-label="${t[0].toLowerCase()}" style="background:${t[1]}"></button>`).join('')}`;const b=c.firstElementChild;b.textContent=TINTE4[p][0];b.style.color=TINTE4[k][1];punti(gi.n+(gi.n===1?' punto':' punti'))},
  giu(x,t){const b=t.closest('[data-c]');if(!b)return;const{g,gi,C}=x;if(+b.dataset.c===g.seq[gi.i%60][1]){gi.n++;C.fx.passo()}else{gi.n=Math.max(0,gi.n-1);gi.err++;C.fx.sbagliata();navigator.vibrate?.(80);scuoti($('.parola'),'male')}gi.i++;this.monta(x,$('#campo'))},
  fine:({gi})=>({n:gi.n,e:gi.err}),
  esito:({g,F,riga,lista})=>({t:'I vostri punti',m:lista([...g.chi].sort((a,b)=>(F[b].n||0)-(F[a].n||0)).map(x=>riga(x,`: ${F[x].n||0}`,F[x].e?F[x].e+(F[x].e===1?' errore':' errori'):'')),1)})},
 coppie:{html:({g})=>({t:'',m:'<div id="campo" class="mano carte"></div>',basso:'<p class="fumo" id="punti">0 coppie su 6</p>'}),
  monta({g,gi,faccia},c){gi.ap??=[];gi.fa??=new Set();c.innerHTML=g.carte.map((v,i)=>{const su=gi.ap.includes(i)||gi.fa.has(i);return`<button type="button" data-k="${i}" class="${su?'gir':''} ${gi.fa.has(i)?'presa':''}" aria-label="Carta ${i+1}">${su?faccia(CARTE[v]):''}</button>`}).join('');punti(`${gi.fa.size/2} coppie su 6`)},
  giu(x,t){const b=t.closest('[data-k]'),{g,gi,C}=x;if(!b)return;const i=+b.dataset.k;if(gi.fa.has(i)||gi.ap.includes(i))return;if(gi.ap.length>1){clearTimeout(gi.t);gi.ap=[]}gi.ap.push(i);C.fx.passo();
   if(gi.ap.length===2){gi.mosse=(gi.mosse||0)+1;const[a,q]=gi.ap;if(g.carte[a]===g.carte[q]){gi.fa.add(a).add(q);gi.ap=[];gi.n=gi.fa.size/2;C.fx.casella()}else{const k=gi.k;gi.t=setTimeout(()=>{if(gi.k!==k||!$('.carte')||x.consegnato())return;gi.ap=[];this.monta(x,$('#campo'))},750)}}
   this.monta(x,$('#campo'));if(gi.n>=6){C.fx.giusta();x.manda({n:6,m:gi.mosse})}},
  fine:({gi})=>({n:gi.n,m:gi.mosse||0}),
  esito:({g,F,riga,lista})=>({t:'Le vostre coppie',m:lista([...g.chi].sort((a,b)=>(F[b].n||0)-(F[a].n||0)||F[a].ms-F[b].ms).map(x=>riga(x,F[x].ok?`: ${Math.max(1,Math.round(F[x].ms/1000))} s`:`: ${F[x].n||0} su 6`,F[x].m?F[x].m+(F[x].m===1?' mossa':' mosse'):'')),1)})},
 ripeti:{html:()=>({t:'',m:'<div id="campo" class="mano tasti"></div>',basso:'<p class="fumo" id="punti">Guarda bene…</p>'}),
  monta({gi},c){gi.liv??=3;gi.ff??='mostra';if(!c.firstElementChild)c.innerHTML=TASTI.map((t,i)=>`<button type="button" data-t="${i}" aria-label="Tasto ${i+1}" style="--t:${t}"></button>`).join('')},
  tic({g,gi,C},ms){if(gi.ff!=='mostra'||!$('.tasti'))return;gi.da??=ms+500;const passo=Math.max(380,620-gi.liv*25),q=ms-gi.da,i=Math.floor(q/passo),L=document.querySelectorAll('.tasti button');if(q<0)return;
   if(i>=gi.liv){L.forEach(b=>b.classList.remove('acc'));gi.ff='tocca';gi.i=0;punti(`Tocca a te: ${gi.liv} di fila`);return}const acc=q%passo<passo*.68?g.seq[i]:-1;if(acc>=0&&gi.sen!==gi.liv*100+i){gi.sen=gi.liv*100+i;C.fx.tono(acc);punti('Guarda bene…')}L.forEach((b,k)=>b.classList.toggle('acc',k===acc))},
  giu(x,t){const b=t.closest('[data-t]'),{g,gi,C}=x;if(!b||gi.ff!=='tocca')return;const k=+b.dataset.t;C.fx.tono(k);b.classList.add('acc');setTimeout(()=>b.classList.remove('acc'),170);
   if(k!==g.seq[gi.i]){gi.ff='fine';C.fx.sbagliata();navigator.vibrate?.(120);scuoti($('.tasti'),'male');punti(gi.n?`Ti fermi a ${gi.n}`:'Peccato!');const z=gi.k;setTimeout(()=>{if(gi.k===z&&!x.consegnato())x.manda({n:gi.n})},900);return}
   if(++gi.i>=gi.liv){gi.n=gi.liv++;if(gi.n>=g.seq.length){C.fx.giusta();return x.manda({n:gi.n})}gi.ff='mostra';gi.da=x.ms()+900;punti('Giusto! Uno in più…')}},
  fine:({gi})=>({n:gi.n}),
  esito:({g,F,riga,lista})=>({t:'La memoria più lunga',m:`<div class="fila">${g.seq.slice(0,Math.max(3,...g.chi.map(x=>F[x].n||0))).map(k=>`<i style="background:${TASTI[k]}"></i>`).join('')}</div>`+lista([...g.chi].sort((a,b)=>(F[b].n||0)-(F[a].n||0)).map(x=>riga(x,F[x].n?`: ${F[x].n} di fila`:': niente')),1)})},
 miste:{html:({g})=>({t:g.testo,m:'<div id="campo" class="mano lettere"></div>',basso:'<p class="fumo" id="punti">Tocca le lettere in ordine</p>'}),
  monta({g,gi},c){gi.sc??=[];c.innerHTML=`<div class="posti">${g.L.map((_,i)=>`<button type="button" data-s="${i}" class="${gi.sc[i]===undefined?'':'piena'}">${gi.sc[i]===undefined?'':g.L[gi.sc[i]]}</button>`).join('')}</div><div class="tesse">${g.L.map((l,i)=>`<button type="button" data-l="${i}" class="${gi.sc.includes(i)?'via':''}">${l}</button>`).join('')}</div>`},
  tic({g},ms){if(ms>30000&&$('.lettere'))punti(`Comincia con ${g.parola.slice(0,ms>45000?2:1)}`)},
  giu(x,t){const{g,gi,C}=x,l=t.closest('[data-l]'),s=t.closest('[data-s]');if(gi.fermo)return;if(s&&gi.sc[+s.dataset.s]!==undefined)gi.sc.splice(+s.dataset.s,1);else if(l&&!gi.sc.includes(+l.dataset.l))gi.sc.push(+l.dataset.l);else return;C.fx.passo();this.monta(x,$('#campo'));
   if(gi.sc.length===g.L.length){const w=gi.sc.map(i=>g.L[i]).join('');if(w===g.parola){C.fx.giusta();return x.manda({w})}gi.fermo=1;C.fx.sbagliata();scuoti($('.posti'),'male');const k=gi.k;setTimeout(()=>{if(gi.k!==k)return;gi.fermo=0;gi.sc=[];if($('.lettere')&&!x.consegnato())this.monta(x,$('#campo'))},700)}},
  fine:()=>({w:''}),
  esito:({g,F,riga,lista})=>({t:g.testo,m:`<p class="gran numero">${g.parola}</p>`+lista([...g.chi].sort((a,b)=>F[b].ok-F[a].ok||F[a].ms-F[b].ms).map(x=>riga(x,F[x].ok?`: ${Math.max(1,Math.round(F[x].ms/1000))} s`:': no')),1)})}
};
