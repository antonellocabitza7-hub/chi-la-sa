// Nove mini giochi arrivati dopo (31/12/2026), solo regole: stesso schema di giochi.js. Le schermate sono in schermo-altri.js.
import {domande} from './banca.js';
const conta=(n,uno,tanti)=>n+' '+(n===1?uno:tanti),elenco=L=>L.length>4?`${L.slice(0,3).join(', ')} e altri ${L.length-3}`:L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pescaDa=(L,pre,usate,r)=>{let M=L.filter(x=>!usate.has(pre+x[0]));if(!M.length){L.forEach(x=>usate.delete(pre+x[0]));M=L}const x=M[Math.floor(r()*M.length)];usate.add(pre+x[0]);return x};
const sec=ms=>conta(Math.max(1,Math.round(ms/1000)),'secondo','secondi'),intero=(x,max)=>Math.max(0,Math.min(max,Math.round(+x)||0));

// Chi fa più punti avanza di 2 (anche in pari), chi arriva almeno alla soglia avanza di 1. Da soli: soglia e bravo.
function aPunti(G,nomi,{soglia,bravo,uno,tanti,zero}){const n=p=>G.fatti[p].n||0,passi=nomi.map(()=>0),buoni=G.chi.filter(p=>n(p)>=soglia);
  if(nomi.length===1){passi[0]=n(0)>=bravo?2:n(0)>=soglia?1:0;return{passi,buoni,testo:n(0)?`${conta(n(0),uno,tanti)}.`:zero}}
  const m=Math.max(...G.chi.map(n)),w=m>0?G.chi.filter(p=>n(p)===m):[];buoni.forEach(p=>passi[p]=1);w.forEach(p=>passi[p]=2);return{passi,buoni,testo:w.length?`${elenco(w.map(p=>nomi[p]))}: ${conta(m,uno,tanti)}!`:zero}}
// Chi finisce per primo avanza di 2, chi finisce dopo di 1. Ogni errore costa 2 secondi.
function aTempo(G,nomi,{svelto,niente,fa}){const t=p=>G.fatti[p].ms+2000*(G.fatti[p].e||0),passi=nomi.map(()=>0),v=G.chi.filter(p=>G.fatti[p].ok).sort((a,b)=>t(a)-t(b));v.forEach((p,i)=>passi[p]=i?1:2);if(nomi.length===1&&v.length&&t(0)>svelto)passi[0]=1;return{passi,buoni:v,testo:v.length?`${nomi[v[0]]} ${fa} in ${sec(t(v[0]))}!`:niente}}

// ---- labirinto: 8 x 9 caselle, ogni casella ha i passaggi aperti (1 su, 2 destra, 4 giù, 8 sinistra)
export const LL=8,LA=9,ENTRA=0,ESCI=LL*LA-1;const LATI=[[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]];
export function vicino(M,a,b){const dx=b%LL-a%LL,dy=Math.floor(b/LL)-Math.floor(a/LL),l=LATI.find(([,x,y])=>x===dx&&y===dy);return!!l&&b>=0&&b<LL*LA&&!!(M[a]&l[0])}
export function nuovoLabirinto(r){const M=Array(LL*LA).fill(0),P=[ENTRA],V=new Set(P);while(P.length){const a=P.at(-1),L=LATI.map(([k,dx,dy,o])=>{const x=a%LL+dx,y=Math.floor(a/LL)+dy;return x<0||y<0||x>=LL||y>=LA||V.has(y*LL+x)?0:[k,y*LL+x,o]}).filter(Boolean);if(!L.length){P.pop();continue}const[k,b,o]=L[Math.floor(r()*L.length)];M[a]|=k;M[b]|=o;V.add(b);P.push(b)}return M}
export function strada(M,da=ENTRA,a=ESCI){const D=new Map([[da,-1]]),Q=[da];for(const x of Q){if(x===a)break;for(const[k,dx,dy]of LATI)if(M[x]&k){const b=x+dx+dy*LL;if(!D.has(b)){D.set(b,x);Q.push(b)}}}const O=[];for(let x=a;x!==-1&&x!==undefined;x=D.get(x))O.unshift(x);return O}

// ---- freccette: il mirino gira da solo, conta dove si trova quando tocchi
export const mirino=(G,ms)=>[Math.sin(ms/1000*G.vx+G.fx)*108,Math.sin(ms/1000*G.vy+G.fy)*108];
export const puntiFreccia=(x,y)=>Math.max(0,10-Math.floor(Math.hypot(x,y)/11));

// ---- cosa manca: gruppi di figure chiare su ogni telefono
const FIGURE=['🍕','🍌','🍓','🍉','🥕','🌽','🍋','🍇','🍦','🍩','🥐','🧀','🐶','🐱','🐸','🐷','🐔','🐢','🐙','🐝','🦋','🐟','🐘','🦁','⚽','🏀','🎸','🎺','🎈','🎁','🔑','💡','📷','⏰','☂️','✂️','🚗','🚲','🚜','🚀','⛵','🚁','🌙','⭐','🌈','🔥','⛄','🌵','👑','🎩','👟','🧦','👓','💍'];

// ---- parola nascosta: solo lettere senza accento, si può mettere uno spazio
export const NASCOSTE=[['CULURGIONES','Si mangia in Ogliastra'],['MALLOREDDUS','Si mangiano in Sardegna'],['PORCEDDU','Un piatto sardo'],['CARASAU','Un pane sardo'],['MIRTO','Un liquore sardo'],['LAUNEDDAS','Si suonano in Sardegna'],['FENICOTTERO','Un animale'],['CINGHIALE','Un animale'],['IPPOPOTAMO','Un animale'],['COCCODRILLO','Un animale'],['RINOCERONTE','Un animale'],['SCOIATTOLO','Un animale'],['PIPISTRELLO','Un animale'],['LUCERTOLA','Un animale'],['PAPPAGALLO','Un animale'],['CAVALLETTA','Un insetto'],['CAMALEONTE','Un animale'],['ORNITORINCO','Un animale strano'],
['LAVASTOVIGLIE','Sta in cucina'],['CAFFETTIERA','Sta in cucina'],['TOSTAPANE','Sta in cucina'],['SCOLAPASTA','Sta in cucina'],['MATTARELLO','Sta in cucina'],['ASPIRAPOLVERE','Sta in casa'],['TELECOMANDO','Sta in casa e sparisce sempre'],['PIANEROTTOLO','Sta nelle scale'],['BETONIERA','Sta in cantiere'],['CARRIOLA','Sta in cantiere'],['IMPALCATURA','Sta in cantiere'],['CACCIAVITE','Un attrezzo'],['ELETTRICISTA','Un mestiere'],['FALEGNAME','Un mestiere'],['GIORNALISTA','Un mestiere'],['ASTRONAUTA','Un mestiere'],['PASTICCIERE','Un mestiere'],['VETERINARIO','Un mestiere'],
['TIRAMISU','Un dolce'],['MARMELLATA','Si mangia'],['PROSCIUTTO','Si mangia'],['MOZZARELLA','Si mangia'],['PARMIGIANA','Si mangia'],['CARBONARA','Si mangia'],['ZUCCHINA','Si mangia'],['RAVANELLO','Si mangia'],['LIQUIRIZIA','Si mangia'],['ALBICOCCA','Un frutto'],['MELOGRANO','Un frutto'],['FISARMONICA','Si suona'],['TAMBURELLO','Si suona'],['VIOLONCELLO','Si suona'],
['SOTTOMARINO','Un mezzo'],['ELICOTTERO','Un mezzo'],['MONGOLFIERA','Un mezzo'],['MONOPATTINO','Un mezzo'],['CAMPOBASSO','Una città'],['CATANZARO','Una città'],['BARCELLONA','Una città'],['PORTOGALLO','Un Paese'],['AUSTRALIA','Un Paese'],['GROENLANDIA','Un posto freddo'],['ARCOBALENO','Sta in cielo'],['TEMPORALE','Viene dal cielo'],['TERREMOTO','Fa paura'],['PALLACANESTRO','Uno sport'],['EQUITAZIONE','Uno sport'],['PATTINAGGIO','Uno sport'],['CORIANDOLI','Si tirano a Carnevale'],['FUOCHI D ARTIFICIO','Si vedono a Capodanno'],['BABBO NATALE','Arriva di notte'],['BEFANA','Arriva di notte'],['CAPITAN UNCINO','Un cattivo'],['BIANCANEVE','Una fiaba'],['PINOCCHIO','Una fiaba'],['CENERENTOLA','Una fiaba'],['CAPPUCCETTO ROSSO','Una fiaba'],['COMPLEANNO','Una festa'],['MATRIMONIO','Una festa'],['OMBRELLONE','Sta in spiaggia'],['SALVAGENTE','Sta in spiaggia'],['COLAZIONE','Si fa la mattina'],['SBADIGLIO','È contagioso'],['SOLLETICO','Fa ridere'],['INFLUENZA','Arriva d\'inverno']];
export const VITE=6;
export function indovinate(parola,L){const V=new Set();let e=0;for(const x of L){if(typeof x!=='string'||!/^[A-Z]$/.test(x)||V.has(x)||e>=VITE)continue;V.add(x);if(!parola.includes(x))e++}return{V,e,ok:e<VITE&&[...parola].every(c=>c===' '||V.has(c))}}

export const ALTRI={
 numeri:{nome:'Da 1 a 16',breve:'Tocca i numeri in ordine, più veloce che puoi.',regola:'Trova 1, poi 2, poi 3… fino a 16. Ogni tocco sbagliato costa 2 secondi. Il più veloce avanza di 2.',tempo:45,solo:1,
  crea:({r})=>({testo:'Tocca da 1 a 16',L:mescola(Array.from({length:16},(_,i)=>i+1),r)}),
  accetta:(G,p,x)=>({n:intero(x.n,16),e:intero(x.e,99),ok:+x.n>=16}),
  risolvi:(G,nomi)=>aTempo(G,nomi,{svelto:20000,fa:'arriva a 16',niente:'Nessuno è arrivato a 16.'})},
 pecore:{nome:'Conta le pecore',breve:'Guarda il gregge: quante pecore c\'erano?',regola:'Il gregge resta poco, poi scappa. Conta solo le pecore: i lupi non valgono. Tre greggi, chi ne azzecca di più avanza di 2.',tempo:40,solo:1,
  crea:({r})=>({testo:'Quante pecore?',quadri:[[5,8,0],[8,12,2],[12,17,3]].map(([a,b,lupi])=>{const n=a+Math.floor(r()*(b-a+1)),q=Math.floor(r()*4),C=mescola(Array.from({length:30},(_,i)=>i),r).slice(0,n+lupi);return{n,lupi,pos:C.map(c=>[Math.round(28+c%5*56+(r()-.5)*18),Math.round(25+Math.floor(c/5)*44+(r()-.5)*12)]),opz:[0,1,2,3].map(i=>n-q+i)}})}),
  accetta:(G,p,x)=>{const L=(Array.isArray(x.L)?x.L:[]).slice(0,3).map(v=>intero(v,99));return{L,n:G.quadri.filter((Q,i)=>L[i]===Q.n).length}},
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:2,bravo:3,uno:'gregge contato giusto',tanti:'greggi contati giusti',zero:'Vi siete addormentati contando!'})},
 labirinto:{nome:'Labirinto',breve:'Porta l\'asinello alla carota.',regola:'Trascina l\'asinello col dito fino alla carota, senza passare attraverso i muri. Il primo che arriva avanza di 2.',tempo:50,solo:1,
  crea:({r})=>{let M;do M=nuovoLabirinto(r);while(strada(M).length<22||strada(M).length>44);return{testo:'Fino alla carota',M}},
  accetta:(G,p,x)=>{const L=(Array.isArray(x.L)?x.L:[]).slice(0,LL*LA).map(Number);return{ok:L[0]===ENTRA&&L.at(-1)===ESCI&&L.every((c,i)=>!i||vicino(G.M,L[i-1],c))}},
  risolvi:(G,nomi)=>aTempo(G,nomi,{svelto:18000,fa:'arriva alla carota',niente:'L\'asinello è rimasto a digiuno.'})},
 manca:{nome:'Cosa manca?',breve:'Una cosa sparisce: quale?',regola:'Guarda bene tutte le cose sul tavolo. Poi una sparisce e le altre si mischiano: dì quale manca. Quattro giri, chi ne trova di più avanza di 2.',tempo:55,solo:1,
  crea:({r})=>({testo:'Cosa manca?',giri:[6,8,9,12].map(n=>{const L=mescola(FIGURE,r).slice(0,n),via=L[Math.floor(r()*n)],altre=L.filter(x=>x!==via);return{L,via,dopo:mescola(altre,r),opz:mescola([via,...mescola(FIGURE.filter(x=>!L.includes(x)),r).slice(0,3)],r)}})}),
  accetta:(G,p,x)=>{const L=(Array.isArray(x.L)?x.L:[]).slice(0,4).map(v=>intero(v,9));return{L,n:G.giri.filter((Q,i)=>Q.opz[L[i]]===Q.via).length}},
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:3,bravo:4,uno:'cosa ritrovata',tanti:'cose ritrovate',zero:'Qui manca la memoria!'})},
 torre:{nome:'Il nuraghe',breve:'Impila le pietre e fai il nuraghe più alto.',regola:'Tocca quando la pietra è sopra le altre: quello che sporge cade. Se la manchi del tutto hai finito. Il nuraghe più alto avanza di 2.',tempo:45,solo:1,
  crea:()=>({testo:'Tocca per posare la pietra'}),
  accetta:(G,p,x)=>({n:intero(x.n,60)}),
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:7,bravo:14,uno:'pietra',tanti:'pietre',zero:'Nemmeno una pietra: chiamate un muratore!'})},
 freccette:{nome:'Freccette',breve:'Il mirino balla: tira al momento giusto.',regola:'Hai tre freccette. Il mirino si muove da solo: tocca quando passa vicino al centro. Il centro vale 10. Chi fa più punti avanza di 2.',tempo:25,solo:1,
  crea:({r})=>({testo:'Tre tiri, mira al centro',vx:2.1+r()*.7,vy:3+r()*.8,fx:.8+r()*4,fy:1+r()*4}),
  accetta:(G,p,x)=>{let u=-300;const T=(Array.isArray(x.T)?x.T:[]).slice(0,9).map(Number).filter(t=>{const ok=t>=0&&t<=26000&&t-u>=300;if(ok)u=t;return ok}).slice(0,3).map(Math.round),V=T.map(t=>puntiFreccia(...mirino(G,t)));return{T,V,n:V.reduce((a,b)=>a+b,0)}},
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:16,bravo:24,uno:'punto',tanti:'punti',zero:'Tutte nel muro!'})},
 lampo:{nome:'Vero o falso lampo',breve:'Più risposte giuste che puoi in 30 secondi.',regola:'Leggi e tocca subito: vero o falso? Ogni giusta vale un punto, ogni sbagliata ne toglie uno. Chi fa più punti avanza di 2.',tempo:30,solo:1,
  crea:({r,usate})=>{const T=domande.filter(d=>d[0]==='verofalso'&&d[1].length<95).map(d=>[d[1],d[2][0]==='Vero'?1:0,d[3]||'']),L=[];for(let i=0;i<20;i++)L.push(pescaDa(T.filter(x=>!L.includes(x)),'g:l:',usate,r));return{testo:'Vero o falso?',L}},
  accetta:(G,p,x)=>{const R=(Array.isArray(x.R)?x.R:[]).slice(0,20).map(v=>v?1:0),e=R.flatMap((v,i)=>v===G.L[i][1]?[]:[i]);return{n:Math.max(0,R.length-2*e.length),e,q:R.length}},
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:5,bravo:9,uno:'punto',tanti:'punti',zero:'Zero punti: tutto falso!'})},
 nascosta:{nome:'Parola nascosta',breve:'Indovina la parola prima che arrivi il lupo.',regola:'Scegli le lettere una alla volta. Ogni lettera sbagliata il lupo fa un passo: al sesto si mangia l\'asinello. Chi la trova per primo avanza di 2.',tempo:60,solo:1,
  crea:({r,usate})=>{const[parola,indizio]=pescaDa(NASCOSTE,'g:n:',usate,r);return{testo:indizio,parola}},
  accetta:(G,p,x)=>{const{V,e,ok}=indovinate(G.parola,(Array.isArray(x.L)?x.L:[]).slice(0,40));return{ok,sb:e,n:[...V].length}},
  risolvi(G,nomi){const o=aTempo(G,nomi,{svelto:25000,fa:'la trova',niente:`Nessuno l'ha trovata: era ${G.parola.replace(' D ',' D\'')}.`});return o}},
 corsa:{nome:'Corri, asinello!',breve:'Uno zoccolo, poi l\'altro: più veloce che puoi.',regola:'Tocca i due zoccoli uno alla volta: sinistro, destro, sinistro… Se tocchi due volte lo stesso non vale. Chi fa più strada in 12 secondi avanza di 2.',tempo:12,solo:1,
  crea:()=>({testo:'Sinistro, destro, sinistro…'}),
  accetta:(G,p,x)=>({n:intero(x.n,200)}),
  risolvi:(G,nomi)=>aPunti(G,nomi,{soglia:50,bravo:75,uno:'passo',tanti:'passi',zero:'L\'asinello si è impuntato!'})}
};
