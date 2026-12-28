// Il torneo: da 4 a 16 persone, da due a quattro gironi che giocano insieme e una finale. Solo regole, niente schermo.
// Lo tiene il telefono di chi organizza; ogni girone è una partita normale con il suo codice.
export const MAX_TORNEO=16,MIN_TORNEO=4;
const LETTERE='ABCD';
const misure=(n,k)=>Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0));
// Quanti vanno in finale: quattro (tre se siete in sei o sette, due in quattro o cinque); con due gironi grandi la metà, fino a otto.
export function formula(n,k){const finale=k===2&&n>=12?Math.min(8,2*Math.floor(n/4)):Math.min(4,Math.floor(n/2)),primi=Math.floor(finale/k);return{k,misure:misure(n,k),finale,primi,ripescati:finale-primi*k}}
export function formule(n){const L=[];for(let k=2;k<=4;k++){const m=misure(n,k);if(m.at(-1)>=(n<6?2:3)&&m[0]<=8)L.push(formula(n,k))}return L}
export const consigliata=n=>{const L=formule(n),k=Math.max(2,Math.min(4,Math.round(n/4)));return L.find(f=>f.k===k)||L[0]};
const ORD=['','primi','secondi','terzi','quarti','quinti'],ORD1=['','primo','secondo','terzo','quarto','quinto'];
export function spiega(f){const u=[...new Set(f.misure)],g=u.length===1?`${f.k} gironi da ${u[0]}`:`${f.k} gironi da ${u.join(' e ')}`,r=f.ripescati;
  return[g,`In finale vanno ${f.primi===1?'i primi':`i primi ${f.primi===2?'due':f.primi===3?'tre':'quattro'}`} di ogni girone${r?r===1?` e il miglior ${ORD1[f.primi+1]}`:` e i ${r===2?'due':'tre'} migliori ${ORD[f.primi+1]}`:''}: si finisce in ${f.finale}.`]}
export const nuovoTorneo=()=>({v:1,fase:'iscrizioni',g:[],k:null,gironi:[],finale:null,classifica:null,rinunce:[]});
export function iscrivi(S,{id,nome}){nome=String(nome||'').trim().slice(0,14)||'Giocatore';const x=S.g.find(g=>g.id===id);if(x&&S.fase!=='iscrizioni')return false;if(!x&&(S.fase!=='iscrizioni'||S.g.length>=MAX_TORNEO))return false;
  const b=nome;let n=2;while(S.g.some(g=>g.id!==id&&g.nome===nome))nome=`${b.slice(0,11)} ${n++}`;if(x){if(x.nome===nome)return false;x.nome=nome}else S.g.push({id,nome});S.v++;return true}
export function togli(S,id){const i=S.g.findIndex(g=>g.id===id);if(S.fase!=='iscrizioni'||i<0)return false;S.g.splice(i,1);S.v++;return true}
export function sorteggia(S,codici,r=Math.random){const n=S.g.length,f=formule(n).find(f=>f.k===S.k)||consigliata(n);if(S.fase!=='iscrizioni'||!f)return false;const L=S.g.map(g=>g.id);for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  S.formula=f;S.gironi=f.misure.map((m,i)=>({nome:'Girone '+LETTERE[i],codice:codici[i],ids:L.splice(0,m),punti:{},classe:null}));S.fase='gironi';S.v++;return true}
export const incontri=S=>[...S.gironi,...(S.finale?[S.finale]:[])];
export const mio=(S,id)=>S.fase==='finale'||S.fase==='fine'?(S.finale.ids.includes(id)?S.finale:null):S.gironi.find(x=>x.ids.includes(id))||null;
// punti: {id:[posizione,giuste,sbagliate]}
export const ordina=P=>Object.keys(P).sort((a,b)=>P[b][0]-P[a][0]||P[b][1]-P[a][1]||P[a][2]-P[b][2]);
const buoni=(x,P)=>Object.fromEntries(Object.entries(P||{}).filter(([k,v])=>x.ids.includes(k)&&Array.isArray(v)).map(([k,v])=>[k,v.slice(0,3).map(n=>Math.max(0,Math.min(99,+n||0)))]));
export function punti(S,codice,P,N){const x=incontri(S).find(x=>x.codice===codice);if(!x||x.classe)return false;P=buoni(x,P);if(JSON.stringify(P)===JSON.stringify(x.punti))return false;x.punti=P;x.N=+N||20;S.v++;return true}
// classe = ids in ordine d'arrivo; chi non è mai entrato resta in fondo
export function finito(S,codice,classe,P){const x=incontri(S).find(x=>x.codice===codice);if(!x||x.classe)return false;x.punti={...x.punti,...buoni(x,P)};const C=(Array.isArray(classe)?classe:ordina(x.punti)).filter((c,i,a)=>x.ids.includes(c)&&a.indexOf(c)===i);x.classe=[...C,...x.ids.filter(c=>!C.includes(c))];
  if(x===S.finale){S.fase='fine';S.classifica=[...x.classe]}else if(S.gironi.every(x=>x.classe))S.passati=chiPassa(S);S.v++;return true}
// Passano i primi di ogni girone; i posti che restano vanno ai migliori dopo di loro: più vicini alla bandierina, poi più risposte giuste, poi meno sbagli.
// Chi rinuncia (o ha il telefono spento) lascia il posto a chi viene dopo.
export function chiPassa(S){const f=S.formula,C=S.gironi.map(x=>x.classe.filter(id=>!S.rinunce.includes(id))),v=id=>S.gironi.map(x=>x.punti[id]).find(Boolean)||[0,0,0],primi=[];for(let k=0;k<f.primi;k++)for(const c of C)if(c[k])primi.push(c[k]);
  const manca=()=>f.finale-primi.length-rip.length,rip=[];for(let k=f.primi;manca()>0&&k<8;k++)rip.push(...ordina(Object.fromEntries(C.map(c=>c[k]).filter(Boolean).map(id=>[id,v(id)]))).slice(0,manca()));return{primi,ripescati:rip}}
export function rinuncia(S,id){if(S.fase!=='gironi'||!S.passati||![...S.passati.primi,...S.passati.ripescati].includes(id)||S.g.length-S.rinunce.length<=2)return false;S.rinunce.push(id);S.passati=chiPassa(S);S.v++;return true}
// un girone che si è bloccato riparte da capo con un codice nuovo e un altro telefono che ospita
export function ricomincia(S,vecchio,codice){const x=incontri(S).find(x=>x.codice===vecchio);if(!x||x.classe)return false;x.codice=codice;x.ids.push(x.ids.shift());x.punti={};S.v++;return true}
export const daCapo=S=>({...nuovoTorneo(),v:S.v+1,g:S.g,k:S.k});
export function viaFinale(S,codice){if(S.fase!=='gironi'||!S.passati)return false;S.finale={nome:'Finale',codice,ids:[...S.passati.primi,...S.passati.ripescati],punti:{},classe:null};S.fase='finale';S.v++;return true}
