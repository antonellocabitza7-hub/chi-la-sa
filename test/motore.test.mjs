import test from 'node:test';import assert from 'node:assert/strict';
import {Motore,MODI,RILANCI} from '../docs/js/motore.js';import {MAZZO,pesca,CATEGORIE} from '../docs/js/mazzo.js';
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function gioca(modo,seme,bravura=[.6,.6],lung='media'){const r=rnd(seme),solo=modo==='solo',m=new Motore({r}),visti={};
  m.agisci({t:'entra',id:'a',nome:'Anna'});if(!solo)m.agisci({t:'entra',id:'b',nome:'Bruno',pers:[{t:'Prova {S}?',o:['1','2','3','4']}]});
  m.agisci({t:'imposta',imp:{modo,lung}});assert(m.agisci({t:'inizia',solo}));let n=0;
  while(m.S.fase!=='fine'){if(++n>4000)throw Error('non finisce '+modo+' '+m.S.fase);const S=m.S;visti[S.fase+(S.dom&&S.fase==='domanda'?':'+S.dom.tipo:'')]=1;
    JSON.parse(JSON.stringify(S));for(const g of S.g){assert(g.pos>=0&&g.pos<=S.N);for(const k in g.aiuti)assert(g.aiuti[k]>=0)}
    if(r()<.06&&S.timer){assert(m.agisci({t:'tempo',k:S.timer.k}));continue}
    if(S.fase==='domanda'){const D=S.dom;
      if(D.tipo==='buzz'&&D.pren===null){if(Object.keys(D.buzz).length)m.agisci({t:'tempo',k:S.timer.k});else m.agisci({t:'prenota',p:r()<.5?0:1,n:D.n,ms:900});continue}
      const p=D.tipo==='buzz'?D.pren:D.chi.find(p=>!D.risp[p]);if(r()<.15)m.agisci({t:'aiuto',p,n:D.n,k:['meta','tempo','gelo'][Math.floor(r()*3)]});
      const via=D.via[p]||[],L=[0,1,2,3].filter(i=>!via.includes(i));const i=D.q.ok>=0&&r()<bravura[p]?D.q.ok:L[Math.floor(r()*L.length)];
      assert(m.agisci({t:'rispondi',p,n:D.n,i,ms:1000+r()*9000}),'rifiutata '+D.tipo)}
    else if(S.fase==='asta'){const A=S.asta;if(A.sec&&r()<.4)assert(m.agisci({t:'sentiamo',p:A.turno}));else{const L=RILANCI.filter(x=>!A.sec||x<A.sec);assert(m.agisci({t:'rilancia',p:A.turno,sec:L[0]}))}}
    else if(S.fase==='scelta')assert(m.agisci({t:'scegli',p:S.scelta.chi,cat:S.scelta.cat[1]}));
    else assert(m.agisci({t:'avanti'}),S.fase)}
  return{S:m.S,visti}}
test('ogni modo di gioco arriva in fondo',()=>{for(const modo of[...MODI.map(m=>m[0]),'solo'])for(let s=1;s<=120;s++)gioca(modo,s,undefined,['corta','media','lunga'][s%3])});
test('equilibrio: chi è più bravo vince più spesso, e contro il Tempo è una partita vera',()=>{const T={};
  for(const modo of['misto','classica','buzz','duello','asta']){let v=0,gi=0;for(let s=1;s<=300;s++){const{S}=gioca(modo,s,[.75,.45]);if(S.vince===0)v++;gi+=S.giro}T[modo]=[Math.round(v/3)+'%',(gi/300).toFixed(1)+' giri'];assert(v>190,modo+' '+v)}
  for(const modo of['coppia','solo'])for(const b of[.45,.6,.75]){let v=0,gi=0;for(let s=1;s<=300;s++){const{S}=gioca(modo,s,[b,b]);if(S.vince==='noi')v++;gi+=S.giro}T[modo+' '+b]=[Math.round(v/3)+'%',(gi/300).toFixed(1)+' giri']}console.log(T)});
test('prenotazione: vince il tempo più basso anche se arriva dopo',()=>{const m=new Motore({r:rnd(5)});m.agisci({t:'entra',id:'a',nome:'A'});m.agisci({t:'entra',id:'b',nome:'B'});m.agisci({t:'imposta',imp:{modo:'buzz'}});m.agisci({t:'inizia'});m.agisci({t:'avanti'});const n=m.S.dom.n;m.agisci({t:'prenota',p:0,n,ms:1200});m.agisci({t:'prenota',p:1,n,ms:1100});assert.equal(m.S.dom.pren,1);assert.equal(m.agisci({t:'rispondi',p:0,n,i:0,ms:1}),false)});
test('risposte doppie, vecchie o di un estraneo vengono ignorate',()=>{const m=new Motore({r:rnd(9)});m.agisci({t:'entra',id:'a',nome:'A'});m.agisci({t:'entra',id:'b',nome:'B'});assert.equal(m.agisci({t:'entra',id:'c',nome:'C'}),false);m.agisci({t:'imposta',imp:{modo:'classica',cat:['storia']}});m.agisci({t:'inizia'});m.agisci({t:'avanti'});const n=m.S.dom.n;assert(m.agisci({t:'rispondi',p:0,n,i:1,ms:5}));assert.equal(m.agisci({t:'rispondi',p:0,n,i:2,ms:5}),false);assert.equal(m.agisci({t:'rispondi',p:1,n:n-1,i:2,ms:5}),false)});
test('ogni domanda ha 4 risposte diverse e una giusta',()=>{for(const[c]of CATEGORIE)if(c!=='voidue')for(const q of MAZZO[c])for(let i=0;i<4;i++){const x=q.fa(rnd(i*77+1));assert.equal(new Set(x.opz).size,4,q.id);assert(x.opz.every(Boolean)&&x.ok>=0&&x.ok<4,q.id)}});
test('le domande non si ripetono finché non sono finite',()=>{const u=new Set(),v=new Set();for(let i=0;i<MAZZO.storia.length;i++)v.add(pesca('storia',u).id);assert.equal(v.size,MAZZO.storia.length)});
