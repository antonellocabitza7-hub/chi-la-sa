// I giochi "chi resiste di più" e la conquista (01/01/2027). Qui solo regole e simulazioni, senza schermo: i disegni sono in schermo-vita.js.
// Ogni simulazione: crea(seme) → st, passo(st,dt) la fa avanzare, le altre funzioni sono i comandi del giocatore. st.ev = cose appena successe (per i suoni).
const intero=(x,max)=>Math.max(0,Math.min(max,Math.round(+x)||0)),elenco=L=>L.length>4?`${L.slice(0,3).join(', ')} e altri ${L.length-3}`:L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);
export const casoDa=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cresce=(t,da,a,in_)=>da+(a-da)*Math.min(1,t/in_),base=(seme,vite=2)=>({t:0,vite,inv:0,finito:0,ev:[],r:casoDa(seme)});
// Un colpo toglie una vita; poi per un attimo non si può essere colpiti
function colpito(st){if(st.inv>0||st.finito)return false;st.vite--;if(st.vite<=0){st.finito=1;st.ev.push('fine')}else{st.inv=1.8;st.ev.push('colpo')}return true}
const scorre=(st,dt)=>{st.t+=dt;st.inv=Math.max(0,st.inv-dt)};
export const AW=300,AH=320; // misura del campo per tutti i giochi

// ---- lupi nell'orto: 8 x 8 caselle con siepi sottili, senza vicoli ciechi. Passaggi: 0 su, 1 destra, 2 giù, 3 sinistra
export const OL=8,OA=8;const PASSI=[-OL,1,OL,-1];
const dentro=(c,d)=>d===0?c>=OL:d===1?c%OL<OL-1:d===2?c<OL*(OA-1):c%OL>0;
export function nuovoOrto(r){const M=Array(OL*OA).fill(0),apri=(c,d)=>{M[c]|=1<<d;M[c+PASSI[d]]|=1<<((d+2)%4)},P=[0],V=new Set(P);
  while(P.length){const c=P.at(-1),L=[0,1,2,3].filter(d=>dentro(c,d)&&!V.has(c+PASSI[d]));if(!L.length){P.pop();continue}const d=L[Math.floor(r()*L.length)];apri(c,d);V.add(c+PASSI[d]);P.push(c+PASSI[d])}
  const chiusi=c=>[0,1,2,3].filter(d=>dentro(c,d)&&!(M[c]>>d&1)),quanti=c=>[0,1,2,3].filter(d=>M[c]>>d&1).length;
  for(let c=0;c<M.length;c++)while(quanti(c)<2){const L=chiusi(c);apri(c,L[Math.floor(r()*L.length)])}
  for(let i=0;i<14;i++){const c=Math.floor(r()*M.length),L=chiusi(c);if(L.length)apri(c,L[Math.floor(r()*L.length)])}return M}
export function distanze(M,da){const D=Array(M.length).fill(99),Q=[da];D[da]=0;for(const c of Q)for(let d=0;d<4;d++)if(M[c]>>d&1){const b=c+PASSI[d];if(D[b]===99){D[b]=D[c]+1;Q.push(b)}}return D}
export const dove=a=>{const x=a.c%OL,y=Math.floor(a.c/OL);return[x+(a.v%OL-x)*a.f,y+(Math.floor(a.v/OL)-y)*a.f]};
export const lupi={
 crea(seme){const st=base(seme);st.M=nuovoOrto(st.r);st.io={c:OL*4+4,v:OL*4+4,f:0,d:-1,vuole:-1};st.L=[];st.en=1;st.paura=0;st.camp=null;st.prossima=9;st.car=[];for(let i=0;i<6;i++)this.semina(st);this.lupo(st);return st},
 semina(st){for(let i=0;i<60;i++){const c=Math.floor(st.r()*OL*OA);if(!st.car.includes(c)&&c!==st.camp&&c!==st.io.c){st.car.push(c);return}}},
 lupo(st){const D=distanze(st.M,st.io.c),m=Math.max(...D),c=D.indexOf(m);st.L.push({c,v:c,f:0,d:-1})},
 gira(st,d){const a=st.io;a.vuole=d;if(a.v!==a.c&&a.d===(d+2)%4){[a.c,a.v]=[a.v,a.c];a.f=1-a.f;a.d=d}},
 passo(st,dt){scorre(st,dt);const a=st.io,va=(x,d)=>d>=0&&st.M[x]>>d&1;
  const muovi=(o,v,scegli)=>{if(o.v===o.c){const d=scegli(o);if(d<0)return;o.d=d;o.v=o.c+PASSI[d];o.f=0}o.f+=v*dt;while(o.f>=1){o.f-=1;o.c=o.v;const d=scegli(o);if(d<0){o.f=0;o.v=o.c;break}o.d=d;o.v=o.c+PASSI[d]}};
  muovi(a,4.1,o=>va(o.c,o.vuole)?o.vuole:va(o.c,o.d)?o.d:-1);
  const D=distanze(st.M,a.f>.5?a.v:a.c),vl=(st.paura>0?1.6:cresce(st.t,1.9,3.9,55));
  for(const[i,l]of st.L.entries())muovi(l,vl*(1-i*.06),o=>{const L=[0,1,2,3].filter(d=>va(o.c,d)),K=L.length>1?L.filter(d=>d!==(o.d+2)%4):L;if(!st.paura&&st.r()>.62+.06*Math.min(4,st.t/12))return K[Math.floor(st.r()*K.length)];return K.sort((x,y)=>(D[o.c+PASSI[x]]-D[o.c+PASSI[y]])*(st.paura>0?-1:1))[0]});
  st.paura=Math.max(0,st.paura-dt);if(st.L.length<[1,2,3,4][Math.min(3,Math.floor(st.t/12))])this.lupo(st);
  const q=a.f>.5?a.v:a.c,k=st.car.indexOf(q);if(k>=0){st.car.splice(k,1);st.en=Math.min(1,st.en+.24);st.ev.push('mangia');this.semina(st)}
  if(st.camp===null&&(st.prossima-=dt)<=0){let c;do c=Math.floor(st.r()*OL*OA);while(c===q||st.car.includes(c));st.camp=c}
  if(st.camp===q&&st.camp!==null){st.camp=null;st.prossima=13;st.paura=4;st.ev.push('premio')}
  st.en-=dt*cresce(st.t,.075,.15,50);if(st.en<=0){st.fame=1;st.en=.6;if(st.inv<=0)colpito(st)}
  const[x,y]=dove(a);if(st.paura<=0&&st.L.some(l=>{const[u,v]=dove(l);return Math.hypot(u-x,v-y)<.52}))if(colpito(st)&&!st.finito)for(const l of st.L){const E=distanze(st.M,q),c=E.indexOf(Math.max(...E));l.c=l.v=c;l.f=0;l.d=-1}}};

// ---- muretto a secco: pietre piccole, da una a quattro caselle, in un campo di 7 x 11. Ogni tanto il terreno sale.
export const MC=7,MR=11;const PIETRE=[[[0,0]],[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[2,0],[0,1],[1,1],[2,1]]],PESI=[2,4,4,5,3,2,1];
export const muretto={
 crea(seme){const st=base(seme,1);st.B=Array.from({length:MR},()=>Array(MC).fill(0));st.righe=0;st.cad=0;st.ter=10;st.dopo=this.pesca(st);this.nuova(st);return st},
 pesca(st){let x=st.r()*PESI.reduce((a,b)=>a+b),i=0;while((x-=PESI[i])>0)i++;return{F:PIETRE[i],c:1+Math.floor(st.r()*4)}},
 nuova(st){const p=st.dopo;st.dopo=this.pesca(st);st.p={...p,x:2,y:0};st.cad=0;if(!this.sta(st,p.F,2,0)){st.finito=1;st.vite=0;st.ev.push('fine')}},
 sta:(st,F,x,y)=>F.every(([a,b])=>a+x>=0&&a+x<MC&&b+y<MR&&(b+y<0||!st.B[b+y][a+x])),
 sposta(st,d){const p=st.p;if(!st.finito&&this.sta(st,p.F,p.x+d,p.y)){p.x+=d;return true}return false},
 gira(st){if(st.finito)return;const p=st.p,h=Math.max(...p.F.map(c=>c[1])),N=p.F.map(([a,b])=>[h-b,a]);for(const k of[0,-1,1,-2])if(this.sta(st,N,p.x+k,p.y)){p.F=N;p.x+=k;st.ev.push('passo');return}},
 giu(st){if(st.finito)return;while(this.sta(st,st.p.F,st.p.x,st.p.y+1))st.p.y++;this.posa(st)},
 posa(st){const p=st.p;for(const[a,b]of p.F)if(b+p.y>=0)st.B[b+p.y][a+p.x]=p.c;const B=st.B.filter(R=>R.some(v=>!v)),n=MR-B.length;if(n){st.righe+=n;st.lampo=.3;st.ev.push('premio')}else st.ev.push('passo');while(B.length<MR)B.unshift(Array(MC).fill(0));st.B=B;this.nuova(st)},
 passo(st,dt){scorre(st,dt);st.lampo=Math.max(0,(st.lampo||0)-dt);st.cad+=dt;if(st.cad>=cresce(st.t,.62,.13,55)){st.cad=0;this.sta(st,st.p.F,st.p.x,st.p.y+1)?st.p.y++:this.posa(st)}
  if(!st.finito&&(st.ter-=dt)<=0){st.ter=cresce(st.t,8,2.6,55);if(st.B[0].some(Boolean)){st.finito=1;st.vite=0;st.ev.push('fine');return}const b=Math.floor(st.r()*MC);st.B.shift();st.B.push(Array.from({length:MC},(_,i)=>i===b?0:5));st.ev.push('terra');if(!this.sta(st,st.p.F,st.p.x,st.p.y))st.p.y--}}};

// ---- salta, asinello: si tocca per saltare, tenendo premuto si salta più in alto
export const SX=62,ST=268; // dove sta l'asinello e a che altezza è la terra
export const salta={
 crea(seme){const st=base(seme);Object.assign(st,{y:0,vy:0,preme:0,vuole:0,O:[],km:0,pros:330});return st},
 v:st=>cresce(st.t,170,490,55),
 su(st){st.vuole=.13;st.preme=1},lascia(st){st.preme=0;if(st.vy>230)st.vy=230},
 passo(st,dt){scorre(st,dt);const v=this.v(st);st.km+=v*dt;st.vuole=Math.max(0,st.vuole-dt);if(st.vuole>0&&st.y<=0){st.vy=st.preme?520:400;st.vuole=0;st.ev.push('passo')}
  st.vy-=1500*dt;st.y=Math.max(0,st.y+st.vy*dt);if(st.y<=0&&st.vy<0)st.vy=0;
  for(const o of st.O)o.x-=v*dt;st.O=st.O.filter(o=>o.x>-70);if((st.pros-=v*dt)<=0){const k=st.r(),t=st.t,o=k<.45?{k:0,w:24,h:26}:k<.75?{k:1,w:20,h:46}:t>8?{k:2,w:54,h:26}:{k:0,w:24,h:26};st.O.push({...o,x:330});st.pros=v*(.84+st.r()*.85)+o.w}
  const u=st.O.find(o=>o.x<SX+15&&o.x+o.w>SX-15&&st.y<o.h-5);if(u&&colpito(st))st.O=st.O.filter(o=>o!==u)}};

// ---- vola, fenicottero: ogni tocco un colpo d'ala, tra le canne e i nuvoloni
export const VX=78,CW=42;
export const vola={
 crea(seme){const st=base(seme);Object.assign(st,{y:140,vy:0,O:[],km:0,pros:190,via:0});return st},
 su(st){if(st.finito)return;st.via=1;st.vy=-265;st.ev.push('passo')},
 passo(st,dt){scorre(st,dt);const v=cresce(st.t,105,205,55);st.km+=v*dt;if(!st.via&&st.t<1.6)st.y=140+Math.sin(st.t*5)*5;else{st.vy+=820*dt;st.y+=st.vy*dt}if(st.y<12){st.y=12;st.vy=Math.max(0,st.vy)}
  for(const o of st.O)o.x-=v*dt;st.O=st.O.filter(o=>o.x>-CW-10);if((st.pros-=v*dt)<=0){const a=cresce(st.t,136,92,55),p=st.O.at(-1)?.g??150,g=Math.max(a/2+26,Math.min(AH-52-a/2,p+(st.r()-.5)*cresce(st.t,130,210,50)));st.O.push({x:310,g,a});st.pros=cresce(st.t,185,168,50)}
  const male=st.y>AH-34||st.O.some(o=>o.x<VX+12&&o.x+CW>VX-12&&Math.abs(st.y-o.g)>o.a/2-10);if(male&&colpito(st)&&!st.finito){st.O=st.O.filter(o=>o.x>VX+150||o.x+CW<VX-12);st.y=o_(st)}
  if(st.y>AH-34&&!st.finito){st.y=AH-34;st.vy=Math.min(st.vy,-200)}}};
const o_=st=>{st.vy=-120;return st.O.find(o=>o.x>VX)?.g??140};

// ---- trenino: si allunga da solo, alle stazioni lascia quattro vagoni
export const TC=12,TR=12;const GIRI=[[0,-1],[1,0],[0,1],[-1,0]];
export const trenino={
 crea(seme){const st=base(seme);st.acc=0;st.cr=0;this.parti(st);this.stazione(st);return st},
 parti(st){st.T=[[5,6],[4,6],[3,6]];st.d=1;st.Q=[]},
 stazione(st){for(let i=0;i<80;i++){const c=[1+Math.floor(st.r()*(TC-2)),1+Math.floor(st.r()*(TR-2))];if(!st.T.some(q=>q[0]===c[0]&&q[1]===c[1])&&Math.abs(c[0]-st.T[0][0])+Math.abs(c[1]-st.T[0][1])>3){st.s=c;return}}st.s=[1,1]},
 gira(st,d){const u=st.Q.at(-1)??st.d;if(d!==u&&d!==(u+2)%4&&st.Q.length<2)st.Q.push(d)},
 ritmo:st=>cresce(st.t,.235,.075,55),
 passo(st,dt){scorre(st,dt);st.acc+=dt;st.cr+=dt*cresce(st.t,1.4,4.4,50);if(st.acc<this.ritmo(st))return;st.acc=0;if(st.Q.length)st.d=st.Q.shift();
  const[a,b]=st.T[0],c=[a+GIRI[st.d][0],b+GIRI[st.d][1]],coda=st.cr<1?st.T.slice(0,-1):st.T;
  if(c[0]<0||c[1]<0||c[0]>=TC||c[1]>=TR||coda.some(q=>q[0]===c[0]&&q[1]===c[1])){st.inv=0;colpito(st);if(!st.finito){this.parti(st);if(st.T.some(q=>q[0]===st.s[0]&&q[1]===st.s[1]))this.stazione(st)}return}
  st.T.unshift(c);if(st.cr>=1)st.cr-=1;else st.T.pop();
  if(c[0]===st.s[0]&&c[1]===st.s[1]){st.T.length=Math.max(3,st.T.length-4);st.ev.push('premio');this.stazione(st)}}};

// ---- grandine: si trascina l'asinello, l'ombrello ripara per qualche secondo
export const GY=284;
export const grandine={
 crea(seme){const st=base(seme);Object.assign(st,{x:150,meta:150,C:[],pros:.6,omb:0,po:8});return st},
 vai(st,x){st.meta=Math.max(18,Math.min(AW-18,x))},
 passo(st,dt){scorre(st,dt);const d=st.meta-st.x,m=540*dt;st.x+=Math.abs(d)<m?d:Math.sign(d)*m;st.omb=Math.max(0,st.omb-dt);
  if((st.pros-=dt)<=0){st.pros=cresce(st.t,.5,.14,55)*(.7+st.r()*.6);const mira=st.r()<.3;st.C.push({x:mira?Math.max(14,Math.min(286,st.x+(st.r()-.5)*50)):14+st.r()*272,y:-20,r:7+st.r()*cresce(st.t,6,11,45),v:cresce(st.t,135,300,55)*(.8+st.r()*.5)})}
  if((st.po-=dt)<=0){st.po=13;st.C.push({x:30+st.r()*240,y:-20,r:15,v:110,o:1})}
  for(const c of st.C)c.y+=c.v*dt;
  st.C=st.C.filter(c=>{if(c.y>AH+20)return false;const q=Math.hypot(c.x-st.x,c.y-GY);if(c.o){if(q<36){st.omb=3.5;st.ev.push('premio');return false}return true}if(st.omb>0&&Math.hypot(c.x-st.x,c.y-GY+18)<c.r+32){st.ev.push('passo');return false}if(q<c.r+13)return!colpito(st);return true})}};

// ---- palloni: non farli cadere; diventano più veloci e di più
export const PY=292,PR=11;
export const palloni={
 crea(seme){const st=base(seme);Object.assign(st,{x:150,P:[],n:0,dopo:[]});this.nuovo(st);return st},
 nuovo(st){const a=(st.r()-.5)*1.3;st.P.push({x:90+st.r()*120,y:60,dx:Math.sin(a),dy:Math.cos(a)})},
 vai(st,x){const l=this.largo(st)/2;st.x=Math.max(l,Math.min(AW-l,x))},
 largo:st=>cresce(st.t,92,46,50),v:st=>cresce(st.t,190,540,55),
 passo(st,dt){scorre(st,dt);const v=this.v(st),l=this.largo(st)/2;st.dopo=st.dopo.map(x=>x-dt).filter(x=>x>0||(this.nuovo(st),false));if(st.P.length+st.dopo.length<[1,2,3][Math.min(2,Math.floor(st.t/16))])this.nuovo(st);
  st.P=st.P.filter((p,i)=>{const q=i?v*.86**i:v;p.x+=p.dx*q*dt;p.y+=p.dy*q*dt;if(p.x<PR||p.x>AW-PR){p.x=Math.max(PR,Math.min(AW-PR,p.x));p.dx*=-1}if(p.y<PR){p.y=PR;p.dy=Math.abs(p.dy)}
   if(p.dy>0&&p.y>PY-PR-3&&p.y<PY+8&&Math.abs(p.x-st.x)<l+PR*.7){const a=Math.max(-1,Math.min(1,(p.x-st.x)/l))*1.05;p.dx=Math.sin(a);p.dy=-Math.cos(a);p.y=PY-PR-3;st.n++;st.ev.push('passo')}
   if(p.y>AH+14){colpito(st);st.dopo.push(.7);return false}return true})}};
export const SIM={lupi,muretto,salta,vola,trenino,grandine,palloni};

// ---- l'isola contesa: caselle a sei lati, ordini segreti, tutti insieme. P padrone (-1 nessuno), A cavalieri, N nuraghe
export const IL=6,IA=7,TURNI=5;
export const confini=c=>{const x=c%IL,y=Math.floor(c/IL),o=y%2;return[[x-1,y],[x+1,y],[x-1+o,y-1],[x+o,y-1],[x-1+o,y+1],[x+o,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<IL&&b<IA).map(([a,b])=>b*IL+a)};
export function nuovaIsola(gente,r){const quante=[0,0,14,18,22,26,29,32,35][Math.max(2,Math.min(8,gente.length))],I=[3*IL+2+Math.floor(r()*2)];
  while(I.length<quante){const F=[...new Set(I.flatMap(confini))].filter(c=>!I.includes(c)).map(c=>[c,confini(c).filter(x=>I.includes(x)).length+r()*2.2]).sort((a,b)=>b[1]-a[1]);I.push(F[Math.floor(r()*Math.min(4,F.length))][0])}I.sort((a,b)=>a-b);
  const V=I.map(c=>confini(c).map(x=>I.indexOf(x)).filter(x=>x>=0)),P=I.map(()=>-1),A=I.map(()=>0),N=I.map(()=>0);
  const lontano=da=>{const D=I.map(()=>99),Q=[...da];da.forEach(x=>D[x]=0);for(const x of Q)for(const y of V[x])if(D[y]===99){D[y]=D[x]+1;Q.push(y)}return D};
  // le partenze più lontane possibile tra loro, poi a chi tocca quale lo decide il caso
  let meglio=null;for(let s=0;s<I.length;s++){const K=[s];while(K.length<gente.length){const D=lontano(K);K.push(D.indexOf(Math.max(...D)))}const m=Math.min(...K.map(k=>Math.min(99,...lontano([k]).filter((_,i)=>K.includes(i)&&i!==k))));if(!meglio||m>meglio[0]||(m===meglio[0]&&r()<.3))meglio=[m,K]}
  const K=meglio[1].map(k=>[k,r()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);gente.forEach((p,i)=>{P[K[i]]=p;A[K[i]]=2});
  const D=lontano(K),L=I.map((_,i)=>[i,D[i]+r()]).filter(([i])=>P[i]<0).sort((a,b)=>b[1]-a[1]);for(const[i]of L.slice(0,Math.max(2,Math.round(quante/9)))){N[i]=1;A[i]=1}
  return{I,V,P,A,N}}
export const terre=(G,p)=>G.P.flatMap((q,i)=>q===p?[i]:[]);
export const puntiIsola=(G,p)=>terre(G,p).reduce((s,i)=>s+1+G.N[i],0);
export const rinforzi=(G,p)=>Math.min(6,3+Math.floor(terre(G,p).length/3));
export function raggiungibili(G,p){const T=terre(G,p);return T.length?[...new Set(T.flatMap(i=>[i,...G.V[i]]))]:G.P.map((_,i)=>i)}
// Tutti gli ordini insieme. In ogni casella vince il più forte; in parità resta al padrone di prima, con un cavaliere solo.
export function battaglia(G,ordini){const P=[...G.P],A=[...G.A],B=[];for(let i=0;i<P.length;i++){const F=new Map();for(const[p,L]of ordini){const n=L.filter(x=>x===i).length;if(n)F.set(p,n)}if(!F.size)continue;const o=G.P[i],lite=[...F.keys()].some(p=>p!==o);if(!lite){A[i]=Math.min(9,G.A[i]+F.get(o));continue}
   F.set(o,(F.get(o)||0)+G.A[i]);const S=[...F].sort((a,b)=>b[1]-a[1]),[p,n]=S[0],due=S[1]?.[1]||0;if(n===due){A[i]=o<0?Math.min(G.A[i],1):1;B.push([i,o,o])}else{P[i]=p;A[i]=Math.max(1,n-due);B.push([i,o,p])}}
  return{P,A,B}}

const secondi=n=>(n/10).toFixed(1).replace('.',',')+' secondi';
// Chi resiste di più avanza di 2, chi passa la soglia di 1.
const SOGLIA=180,BRAVO=330,DURATA=60;
function aVita(G,nomi){const n=p=>G.fatti[p].n||0,passi=nomi.map(()=>0),buoni=G.chi.filter(p=>n(p)>=SOGLIA),m=Math.max(...G.chi.map(n)),w=m>0?G.chi.filter(p=>n(p)===m):[];buoni.forEach(p=>passi[p]=1);
  if(nomi.length===1)passi[0]=m>=BRAVO?2:m>=SOGLIA?1:0;else w.forEach(p=>passi[p]=2);
  const chi=elenco(w.map(p=>nomi[p])),pl=w.length>1;return{passi,buoni,testo:!w.length?'Nessuno ha resistito nemmeno un attimo!':m>=DURATA*10-6?`${chi}: fino all'ultimo secondo!`:`${chi} ${pl?'resistono':'resiste'} ${secondi(m)}!`}}
const vita=(nome,breve,regola,testo)=>({nome,breve,regola,tempo:DURATA,intro:7,solo:1,vita:1,crea:({r})=>({testo,seme:Math.floor(r()*2**31)}),accetta:(G,p,x)=>({n:intero(x.n,DURATA*10)}),risolvi:aVita});

export const VITA={
 lupi:vita('Lupi nell\'orto','Mangia le carote e non farti prendere dai lupi.','Scorri il dito per cambiare strada. Se non mangi hai fame, se il lupo ti prende perdi una vita: ne hai due. Il campanaccio li spaventa. Chi resiste di più avanza di 2.','Scorri il dito per girare'),
 muretto:vita('Muretto a secco','Incastra le pietre prima che arrivino in cima.','Trascina di lato per spostare la pietra, tocca per girarla, scorri in giù per lasciarla cadere. Le file piene spariscono, ma il terreno sale. Chi resiste di più avanza di 2.','Trascina, tocca per girare'),
 salta:vita('Salta, asinello!','Salta muretti e fichi d\'India.','Tocca per saltare, tieni premuto per saltare più in alto. Si va sempre più veloci e hai due vite. Chi resiste di più avanza di 2.','Tocca per saltare'),
 vola:vita('Vola, fenicottero!','Un tocco, un colpo d\'ala.','Tocca per volare e passa tra le canne e i nuvoloni, senza finire nello stagno. Hai due vite. Chi resiste di più avanza di 2.','Tocca per volare'),
 trenino:vita('Il trenino','I vagoni crescono: non andarci a sbattere.','Scorri il dito per girare. Il trenino si allunga da solo: alle stazioni lascia quattro vagoni. Non toccare i bordi né i tuoi vagoni: hai due vite. Chi resiste di più avanza di 2.','Scorri il dito per girare'),
 grandine:vita('Grandine','Schiva i chicchi, che arrivano grossi.','Trascina l\'asinello e schiva la grandine. L\'ombrello ti ripara per un po\'. Hai due vite. Chi resiste di più avanza di 2.','Trascina l\'asinello'),
 palloni:vita('Tienili su!','Non far cadere i palloni.','Trascina il telo e rimanda su i palloni. Diventano più veloci e sempre di più. Hai due vite. Chi resiste di più avanza di 2.','Trascina il telo'),
 isola:{nome:'L\'isola contesa',breve:'Cinque turni segreti per prenderti l\'isola.',regola:'Metti i cavalieri sulle terre vicine per prenderle, sulle tue per difenderle. Muovete tutti insieme, in segreto: vince chi ne ha di più, in parità resta com\'era. Una terra vale 1, un nuraghe 2. Chi ha più punti avanza di 2.',tempo:30,tempo2:22,intro:12,gara:1,vita:1,turni:TURNI,
  crea:({r,chi})=>({testo:'L\'isola contesa',...nuovaIsola(chi,r),B:[]}),
  accetta(G,p,x){const R=raggiungibili(G,p);return{L:(Array.isArray(x.L)?x.L:[]).map(Number).filter(i=>R.includes(i)).slice(0,rinforzi(G,p))}},
  dopo(G){Object.assign(G,battaglia(G,G.chi.map(p=>[p,G.fatti[p]?.L||[]])));return G.parte<TURNI-1},
  risolvi(G,nomi){const n=p=>puntiIsola(G,p),passi=nomi.map(()=>0),m=Math.max(...G.chi.map(n)),w=G.chi.filter(p=>n(p)===m),media=G.chi.reduce((s,p)=>s+n(p),0)/G.chi.length;G.chi.forEach(p=>{if(n(p)>=media)passi[p]=1});w.forEach(p=>passi[p]=2);
   return{passi,buoni:w,testo:w.length===1?`L'isola è di ${nomi[w[0]]}: ${m} punti!`:`Isola divisa tra ${elenco(w.map(p=>nomi[p]))}: ${m} punti!`}}}
};
