// I mini giochi: tutti fanno la stessa prova nello stesso momento. Qui ci sono solo le regole (niente schermo).
// Ogni gioco: crea → dati, accetta(G,p,x) → la consegna ripulita (null = non valida, {no:1} = da rifare), dopo → seconda parte, risolvi → {testo,passi,buoni}
import {BLUFF,CHIDINOI,ORDINE,UNICA} from './giochi-testi.js';
import {NUOVI} from './giochi-nuovi.js';
import {ALTRI} from './giochi-altri.js';
import {VITA} from './giochi-vita.js';
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const INTRO=5;
const pescaDa=(L,chiave,pre,usate,r)=>{let M=L.filter(x=>!usate.has(pre+chiave(x)));if(!M.length){L.forEach(x=>usate.delete(pre+chiave(x)));M=L}const x=M[Math.floor(r()*M.length)];usate.add(pre+chiave(x));return x};
const conta=(n,uno,tanti)=>n+' '+(n===1?uno:tanti),elenco=L=>L.length>4?`${L.slice(0,3).join(', ')} e altri ${L.length-3}`:L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);

// ---- parole scritte a mano: "La mela!" e "mele" sono la stessa risposta
export const norma=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:il|lo|la|i|gli|le|l|un|uno|una|dei|degli|delle|del|della|di) (?=\S)/,'').trim();
const radice=s=>norma(s).split(' ').map(w=>w.length>3?w.replace(/[aeio]+$/,'').replace(/([cg])h$/,'$1'):w).join(' ');
export function distanza(a,b){let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=i-1;r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(t+1,r[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return r[b.length]}
export function trova(L,s){const q=radice(s);if(!q)return-1;const M=L.map(v=>v.split('/').map(radice)),e=M.findIndex(m=>m.includes(q));if(e>=0||q.length<5)return e;const v=M.map((m,i)=>[Math.min(...m.map(x=>x.length<5?9:distanza(x,q))),i]).filter(x=>x[0]<=(q.length>7?2:1)).sort((a,b)=>a[0]-b[0]);return v.length&&(!v[1]||v[1][0]>v[0][0])?v[0][1]:-1}
export const troppoSimile=(a,vera)=>{const x=radice(a),y=radice(vera),w=t=>t.split(' ').filter(z=>z.length>2),X=w(x),Y=w(y);return x===y||(x.length>5&&distanza(x,y)<2)||(Y.length>0&&Y.every(z=>X.includes(z)))||(X.length>0&&X.every(z=>Y.includes(z)))};
const pulita=(s,n=40)=>{s=String(s??'').replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().replace(/[.!,;]+$/,'').slice(0,n);return s&&s[0].toUpperCase()+s.slice(1)};

// ---- fiammiferi: tre cifre a sette stecchi, più (h,v) dell'operazione. bits = 23 caselle
const CIFRE=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'].map(s=>[...'abcdefg'].map(c=>+s.includes(c)).join(''));
const scrivi=(a,op,b,c)=>[CIFRE[a],CIFRE[b],CIFRE[c],op==='+'?'11':'10'].join('').split('').map(Number);
export function leggiConto(B){const s=B.join(''),d=[0,7,14].map(i=>CIFRE.indexOf(s.slice(i,i+7))),o=s.slice(21);return d.includes(-1)||!['11','10'].includes(o)?null:{a:d[0],b:d[1],c:d[2],op:o==='11'?'+':'-'}}
export const torna=B=>{const c=leggiConto(B);return!!c&&(c.op==='+'?c.a+c.b:c.a-c.b)===c.c};
export const spostati=(A,B)=>A.length===B.length?A.reduce((s,x,i)=>s+(x!==B[i]),0)/2:99;
export function nuovoConto(r){for(;;){const a=1+Math.floor(r()*9),b=1+Math.floor(r()*9),op=r()<.5?'+':'-',c=op==='+'?a+b:a-b;if(c<0||c>9)continue;const B=scrivi(a,op,b,c),M=[];
  for(let i=0;i<23;i++)if(B[i])for(let j=0;j<23;j++)if(!B[j]){const N=[...B];N[i]=0;N[j]=1;if(leggiConto(N)&&!torna(N))M.push(N)}
  if(M.length)return{bits:M[Math.floor(r()*M.length)],sol:B}}}

// ---- bagagliaio: 5 x 4, sempre pieno con gli oggetti dati
export const LARGO=5,ALTO=4;
export const OGGETTI={valigia:['111','111'],trolley:['11','11','11'],anguria:['11','11'],scarpe:['11'],bottiglia:['1','1'],ombrellone:['1111'],telo:['111'],canna:['1','1','1'],monopattino:['10','10','11'],sedia:['10','11'],papera:['100','111'],tavolino:['111','010']};
export const forma=([o,m])=>OGGETTI[o].flatMap((r,y)=>[...r].map((c,x)=>c==='1'?[m?r.length-1-x:x,y]:0).filter(Boolean));
export function nuovoBagagliaio(r){const nomi=Object.keys(OGGETTI);for(;;){const T=Array(LARGO*ALTO).fill(0),pz=[],sol=[];let giri=0;
  const vai=()=>{const k=T.indexOf(0);if(k<0)return pz.length>=5&&pz.filter(p=>forma(p).length<OGGETTI[p[0]].length*OGGETTI[p[0]][0].length).length>=2;if(pz.length>=6||++giri>400)return false;const x0=k%LARGO,y0=(k-x0)/LARGO;
    for(const o of mescola(nomi.filter(n=>!pz.some(p=>p[0]===n)),r))for(const m of mescola([0,1],r)){const f=forma([o,m]),[fx]=f.find(c=>c[1]===0),q=f.filter(c=>c[1]===0).sort((a,b)=>a[0]-b[0])[0][0],C=f.map(([x,y])=>[x+x0-q,y+y0]);
      if(C.some(([x,y])=>x<0||x>=LARGO||y>=ALTO||T[y*LARGO+x]))continue;C.forEach(([x,y])=>T[y*LARGO+x]=1);pz.push([o,m]);sol.push([x0-q,y0]);if(vai())return true;C.forEach(([x,y])=>T[y*LARGO+x]=0);pz.pop();sol.pop()}
    return false};
  if(vai()){const O=mescola(pz.map((_,i)=>i),r);return{pezzi:O.map(i=>pz[i]),sol:O.map(i=>sol[i])}}}}
export function pieni(pezzi,pos){const T=new Set();for(const[i,p]of pezzi.entries()){const q=pos?.[i];if(!q)continue;for(const[x,y]of forma(p)){const a=x+q[0],b=y+q[1],k=a+','+b;if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=LARGO||b>=ALTO||T.has(k))return-1;T.add(k)}}return T.size}

const svelti=(G,ok)=>G.chi.filter(ok).sort((a,b)=>G.fatti[a].ms-G.fatti[b].ms);
const primo=(v,passi)=>v.forEach((p,i)=>passi[p]=i?1:2);
export const GIOCHI={
 bluff:{nome:'Bluff',breve:'Inventa una risposta finta, poi trova quella vera.',regola:'Scrivi una risposta finta ma credibile. Poi scegli quella vera: 2 caselle se la trovi, una per ogni persona che casca nella tua.',tempo:60,tempo2:35,gara:1,
  crea:({r,usate})=>{const[t,v,f,nota]=pescaDa(BLUFF,x=>x[0],'g:b:',usate,r);return{testo:t,vera:pulita(v),finte:mescola(f,r).map(x=>pulita(x)),nota}},
  accetta(G,p,x){if(G.parte===0){const t=pulita(x.t);return t&&troppoSimile(t,G.vera)?{no:1}:{t}}const o=G.opz[x.i];return{i:o&&!o.chi.includes(p)?x.i:-1}},
  dopo(G,{r,nomi}){const O=[{t:G.vera,chi:[],vera:1}];for(const p of G.chi){const t=G.fatti[p]?.t;if(!t)continue;const u=O.find(o=>!o.vera&&radice(o.t)===radice(t));if(u)u.chi.push(p);else O.push({t,chi:[p]})}
   for(const f of G.finte)if(O.length<Math.max(4,Math.min(6,nomi.length+2))&&!O.some(o=>radice(o.t)===radice(f)))O.push({t:f,chi:[]});G.opz=mescola(O,r);return true},
  risolvi(G,nomi){const passi=nomi.map(()=>0),cascati=nomi.map(()=>0),buoni=G.chi.filter(p=>G.opz[G.fatti[p].i]?.vera);buoni.forEach(p=>passi[p]=2);for(const p of G.chi)for(const a of G.opz[G.fatti[p].i]?.chi||[])cascati[a]++;cascati.forEach((n,p)=>passi[p]=Math.min(3,passi[p]+n));
   const m=Math.max(...cascati),w=nomi.filter((_,i)=>m&&cascati[i]===m);return{passi,buoni,testo:(buoni.length?`${elenco(buoni.map(p=>nomi[p]))} ${buoni.length>1?'trovano':'trova'} quella vera.`:'Nessuno ha trovato quella vera!')+(w.length?` Il bluff di ${elenco(w)} ha funzionato!`:'')}}},
 chidinoi:{nome:'Chi di noi?',breve:'Votate in segreto: conta pensarla uguale.',regola:'Vota in segreto chi di voi. Avanza di una casella chi la pensa come gli altri.',tempo:25,
  crea:({r,usate})=>({testo:pescaDa(CHIDINOI,x=>x,'g:c:',usate,r)}),
  accetta:(G,p,x)=>({i:G.chi.includes(x.i)?x.i:-1}),
  risolvi(G,nomi){const passi=nomi.map(()=>0),V=nomi.map((_,i)=>G.chi.filter(p=>G.fatti[p].i===i)),m=Math.max(...V.map(x=>x.length)),w=V.map((x,i)=>x.length===m?i:-1).filter(i=>i>=0),si=m>1&&w.length===1,buoni=si?V[w[0]]:[];buoni.forEach(p=>passi[p]=1);
   return{passi,buoni,testo:si?`${nomi[w[0]]}${m===G.chi.length?', senza dubbi!':', dice la maggioranza!'}`:G.chi.length===2?'Non siete d\'accordo: adesso discutetene.':'Nessun accordo: adesso discutetene.'}}},
 unica:{nome:'Solo tu',breve:'Trova una risposta che gli altri non danno.',regola:'Scrivi una risposta giusta che gli altri non daranno. Se è solo tua vale 2 caselle, se l\'ha scritta anche un altro ne vale una.',tempo:25,tempo2:25,solo2:1,
  crea:({r,usate})=>{const chiuso=r()<.55,[t,c,L]=pescaDa(UNICA.filter(x=>!!x[1]===chiuso),x=>x[0],'g:u:',usate,r);return{testo:t,chiuso:!!c,L}},
  accetta(G,p,x){if(G.parte===0)return{t:pulita(x.t,30)};return{si:(Array.isArray(x.si)?x.si:[]).filter(q=>G.dubbi.includes(q)&&q!==p)}},
  valuta(G){const R={};for(const p of G.chi){const t=G.fatti[p].t,k=t?trova(G.L,t):-1;R[p]={t:k>=0?G.L[k].split('/').find(a=>radice(a)===radice(t))||G.L[k].split('/')[0]:t,k:k>=0?'#'+k:radice(t),ok:k>=0?1:G.chiuso||!norma(t)?0:null}}return R},
  dopo(G){G.ris=this.valuta(G);G.dubbi=G.chi.filter(p=>G.ris[p].ok===null);return G.dubbi.length>0},
  risolvi(G,nomi){const passi=nomi.map(()=>0),R=G.ris;if(G.parte===1)for(const p of G.dubbi){const g=G.chi.filter(x=>x!==p),si=g.filter(x=>G.fatti[x]?.si?.includes(p)).length;R[p].ok=si*2>=g.length?1:0}
   const C=G.chi.filter(p=>R[p]),buoni=C.filter(p=>R[p].ok),uguale=p=>buoni.some(x=>x!==p&&R[x].k===R[p].k);for(const p of buoni){R[p].solo=!uguale(p);passi[p]=R[p].solo?2:1}const S=buoni.filter(p=>R[p].solo);
   return{passi,buoni:buoni.filter(p=>R[p].solo),testo:!buoni.length?'Nessuna risposta buona.':!S.length?'Avete pensato la stessa cosa!':S.length===C.length?'Tutte diverse: bravi!':`${elenco(S.map(p=>nomi[p]))}: risposta che non ha dato nessun altro!`}}},
 fiammiferi:{nome:'Fiammiferi',breve:'Spostane uno e fai tornare il conto.',regola:'Il conto è sbagliato. Trascina un solo fiammifero in un altro posto e fallo tornare.',tempo:75,solo:1,
  crea:({r})=>nuovoConto(r),
  accetta:(G,p,x)=>{const B=Array.isArray(x.bits)?x.bits.map(v=>v?1:0):null;return{ok:!!B&&B.length===23&&spostati(G.bits,B)===1&&torna(B)}},
  risolvi(G,nomi){const passi=nomi.map(()=>0),v=svelti(G,p=>G.fatti[p].ok);primo(v,passi);return{passi,buoni:v,testo:v.length?`${nomi[v[0]]} lo risolve in ${conta(Math.max(1,Math.round(G.fatti[v[0]].ms/1000)),'secondo','secondi')}!`:'Nessuno l\'ha risolto.'}}},
 bagagliaio:{nome:'Il bagagliaio',breve:'Fai entrare tutto in macchina.',regola:'Trascina tutto dentro il bagagliaio. Ci sta, ma solo se incastri bene. Vince chi chiude per primo.',tempo:80,solo:1,
  crea:({r})=>nuovoBagagliaio(r),
  accetta:(G,p,x)=>{const pos=(Array.isArray(x.pos)?x.pos:[]).slice(0,G.pezzi.length).map(q=>Array.isArray(q)?[+q[0],+q[1]]:null),n=pieni(G.pezzi,pos);return{n:Math.max(0,n),ok:n===LARGO*ALTO}},
  risolvi(G,nomi){const passi=nomi.map(()=>0),v=svelti(G,p=>G.fatti[p].ok);primo(v,passi);if(v.length)return{passi,buoni:v,testo:`${nomi[v[0]]} chiude il bagagliaio in ${conta(Math.max(1,Math.round(G.fatti[v[0]].ms/1000)),'secondo','secondi')}!`};
   const m=Math.max(...G.chi.map(p=>G.fatti[p].n)),w=G.chi.filter(p=>G.fatti[p].n===m);if(m&&w.length===1&&nomi.length>1)passi[w[0]]=1;return{passi,buoni:[],testo:'Il bagagliaio non si chiude.'+(m&&w.length===1&&nomi.length>1?` Il più pieno è quello di ${nomi[w[0]]}.`:'')}}},
 ordine:{nome:'Metti in ordine',breve:'Trascina le cinque cose al posto giusto.',regola:'Trascina le righe e mettile in ordine. Se sono tutte giuste avanzi, e il più veloce avanza di 2.',tempo:45,solo:1,
  crea:({r,usate})=>{const k=pescaDa(ORDINE.map((_,i)=>i),x=>x,'g:o:',usate,r),[testo,su,giu,V]=ORDINE[k],S=mescola(V,r).slice(0,5);if(S.every((x,i)=>!i||S[i-1][1]<x[1]))S.reverse();return{testo,su,giu,voci:S.map(x=>[x[0],String(x[2]??x[1])]),giusto:S.map((_,i)=>i).sort((a,b)=>S[a][1]-S[b][1])}},
  accetta:(G,p,x)=>{const o=Array.isArray(x.ord)?x.ord.map(Number):[];if(o.length!==5||new Set(o).size!==5||o.some(i=>!(i>=0&&i<5)))return{ord:null,n:0};return{ord:o,n:o.filter((v,i)=>v===G.giusto[i]).length}},
  risolvi(G,nomi){const passi=nomi.map(()=>0),v=svelti(G,p=>G.fatti[p].n===5);primo(v,passi);if(v.length)return{passi,buoni:v,testo:v.length===G.chi.length&&v.length>1?`Perfetti! ${nomi[v[0]]} più veloce.`:`Tutto giusto per ${elenco(v.map(p=>nomi[p]))}!`};
   const m=Math.max(...G.chi.map(p=>G.fatti[p].n)),w=G.chi.filter(p=>G.fatti[p].n===m);if(m>1&&w.length===1&&nomi.length>1)passi[w[0]]=1;return{passi,buoni:[],testo:'Nessuno le ha messe tutte giuste.'+(m>1&&w.length===1&&nomi.length>1?` Il migliore è ${nomi[w[0]]}: ${m} su 5.`:'')}}},
 riflessi:{nome:'Riflessi',breve:'Tocca quello giusto, schiva quello sbagliato.',regola:'',tempo:19,solo:1,
  crea:({r})=>{const T=[['asinello','lupo','Tocca l\'asinello, mai il lupo!'],['gelato','calzino','Tocca il gelato, mai il calzino puzzolente!'],['stella','bomba','Tocca la stella, mai la bomba!']][Math.floor(r()*3)],seq=[],libera=Array(12).fill(0);let t=300;
   while(t<17000){const k=t/17000,d=Math.round(1250-500*k),L=libera.map((x,i)=>x<t?i:-1).filter(i=>i>=0),c=L[Math.floor(r()*L.length)];seq.push([c,r()<.66?1:0,Math.round(t),d]);libera[c]=t+d+200;t+=720-360*k+r()*90}
   return{si:T[0],no:T[1],testo:T[2],seq,max:seq.filter(x=>x[1]).length}},
  accetta:(G,p,x)=>({n:Math.max(0,Math.min(G.max,Math.round(+x.n)||0)),e:Math.max(0,Math.min(99,Math.round(+x.e)||0))}),
  risolvi(G,nomi){const passi=nomi.map(()=>0),m=Math.max(...G.chi.map(p=>G.fatti[p].n)),buoni=G.chi.filter(p=>G.fatti[p].n>=G.max*.6),w=G.chi.filter(p=>m>0&&G.fatti[p].n===m);buoni.forEach(p=>passi[p]=1);if(m>0)w.forEach(p=>passi[p]=nomi.length===1?passi[p]:2);if(nomi.length===1&&m>=G.max*.85)passi[0]=2;
   return{passi,buoni,testo:!m?'Dormivate tutti?':nomi.length===1?`${conta(m,'punto','punti')} su ${G.max}.`:w.length>1?`Pari: ${m} punti per ${elenco(w.map(p=>nomi[p]))}!`:`${nomi[w[0]]} ha i riflessi migliori: ${conta(m,'punto','punti')}!`}}},
 ...NUOVI,
 ...ALTRI,
 ...VITA
};
// quanti secondi restano le regole sullo schermo prima del via
export const introDi=tipo=>GIOCHI[tipo].intro||INTRO;
