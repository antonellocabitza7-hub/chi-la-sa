// Altri otto mini giochi, solo regole (stesso schema di giochi.js). Le schermate sono in schermo-nuovi.js.
const conta=(n,uno,tanti)=>n+' '+(n===1?uno:tanti),elenco=L=>L.length>4?`${L.slice(0,3).join(', ')} e altri ${L.length-3}`:L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pescaDa=(L,pre,usate,r)=>{let M=L.filter(x=>!usate.has(pre+x[0]));if(!M.length){L.forEach(x=>usate.delete(pre+x[0]));M=L}const x=M[Math.floor(r()*M.length)];usate.add(pre+x[0]);return x};
const sec=ms=>conta(Math.max(1,Math.round(ms/1000)),'secondo','secondi');
export const mille=n=>String(n).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,(m,_,i,s)=>s.indexOf(',')>=0&&i>s.indexOf(',')?'':'.');

// STIME: [domanda, valore, unità, nota]
export const STIME=[
['Quanti chilometri è lungo il Po?',652,'km'],['Quanti metri è alto il Monte Bianco?',4806,'m'],['Quanti metri è alta la Torre Eiffel, antenne comprese?',330,'m'],['Quanti metri è alta la Torre di Pisa?',56,'m'],
['Quanti metri è alto l\'Everest?',8849,'m'],['Quanti metri è alta Punta La Marmora, la cima più alta della Sardegna?',1834,'m'],['Quanti Comuni ci sono in Sardegna?',377,''],['Quanti Comuni ci sono in Italia, circa?',7900,''],
['Quanti chilometri quadrati è grande la Sardegna?',24090,'km²'],['Quanti chilometri di costa ha la Sardegna, isole comprese, circa?',1900,'km'],['Quanti nuraghi si contano in Sardegna, circa?',7000,''],['Quanti chilometri è lunga la statale 131, da Cagliari a Porto Torres, circa?',230,'km'],
['Quanti abitanti ha l\'Islanda, circa?',390000,''],['Quanti Stati fanno parte dell\'ONU?',193,''],['Quanti chilometri ci sono dalla Terra alla Luna, in media?',384400,'km'],['Quanti chilometri fa la luce in un secondo, circa?',300000,'km'],
['Quanti denti ha un cane adulto?',42,''],['Quanti denti ha un gatto adulto?',30,''],['Quanti tasti ha un pianoforte normale?',88,''],['Quante carte servono per la scala quaranta, jolly compresi?',108,''],
['Quanti puntini ci sono in tutto su un dado?',21,''],['Quanti minuti ci sono in un giorno?',1440,''],['Quante ore ci sono in una settimana?',168,''],['Quanti grammi pesa un pallone da calcio, circa?',430,'g'],
['A quanti centimetri da terra sta il canestro del basket?',305,'cm'],['Quanti centimetri è alta la rete della pallavolo maschile?',243,'cm'],['Quanti centimetri è larga una porta da calcio?',732,'cm'],['Quanti metri è lunga una maratona?',42195,'m'],
['Quanti chili pesa un grande elefante africano maschio, circa?',6000,'kg'],['Quanti gradi ci sono sulla superficie del Sole, circa?',5500,'gradi'],['Quanti metri era lungo il Titanic?',269,'m'],['Quante persone c\'erano a bordo del Titanic, circa?',2200,''],
['Quanti capitoli hanno I promessi sposi?',38,''],['Quanti metri è alta la Statua della Libertà, piedistallo compreso?',93,'m'],['Quanti metri è alto il Burj Khalifa di Dubai?',828,'m'],['Quanti chilometri è lunga in tutto la Muraglia cinese?',21196,'km','Contando tutti i tratti costruiti nei secoli.'],
['Quanti chilometri è lungo il Nilo, circa?',6650,'km'],['Quanti metri è profonda la Fossa delle Marianne, circa?',10900,'m'],['Quanti chilometri quadrati è grande il lago di Garda, circa?',370,'km²'],['Quanti metri è alto il Vesuvio?',1281,'m'],
['Quanti chilometri ci sono in linea d\'aria tra Roma e Milano, circa?',480,'km'],['Quante lettere ha la parola "precipitevolissimevolmente"?',26,''],['Quanti puntini, cioè i veri frutti, ci sono su una fragola, circa?',200,''],['Quante calorie ci sono in 100 grammi di Nutella, circa?',540,''],
['Quante zampe hanno in tutto 7 ragni e 5 mosche?',86,'','7 per 8 fa 56, 5 per 6 fa 30.'],['Che giorno dell\'anno è Ferragosto, contando da Capodanno, in un anno non bisestile?',227,''],['Quante volte batte il cuore in un giorno, circa?',100000,''],['Quante corde ha l\'arpa da concerto?',47,''],
['Quanti anni ha vissuto la persona più longeva mai registrata?',122,'','La francese Jeanne Calment.'],['Quanti chilometri è lunga l\'autostrada A1 da Milano a Napoli, circa?',760,'km'],['Quanti chilometri è lungo il tunnel sotto la Manica, circa?',50,'km'],['Quanti centesimi fai con una moneta per tipo, da 1 centesimo a 2 euro?',388,''],
['Quanto fa la somma dei numeri da 1 a 100?',5050,''],['Quanti metri è lungo di solito un campo di calcio di Serie A?',105,'m'],['Quanti gradini devi scendere se vai dal settimo piano a terra, con 18 gradini per piano?',126,'']];
export function numero(s){s=String(s??'').toLowerCase().trim();const m=s.match(/\d[\d.\s']*(?:,\d+)?/);if(!m)return null;let t=m[0].trim().replace(/[\s']/g,'');t=/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)?t.replace(/\./g,'').replace(',','.'):t.replace(',','.').replace(/\.$/,'');let n=parseFloat(t);if(/\bmila\b|\dmila/.test(s))n*=1e3;if(/milion/.test(s))n*=1e6;if(/miliard/.test(s))n*=1e9;return Number.isFinite(n)&&n<1e13?n:null}

// ---- cerchio: 0-100, conta quanto è tondo e quanto è chiuso
export function campiona(L,n=48){const P=[];for(let i=0;i+1<L.length;i+=2)P.push([L[i],L[i+1]]);if(P.length<3)return[];const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=D.at(-1),O=[];if(!T)return[];for(let k=0,i=1;k<n;k++){const d=T*k/(n-1);while(i<P.length-1&&D[i]<d)i++;const u=(d-D[i-1])/((D[i]-D[i-1])||1);O.push(Math.round(P[i-1][0]+(P[i][0]-P[i-1][0])*u),Math.round(P[i-1][1]+(P[i][1]-P[i-1][1])*u))}return O}
export function tondo(L){const n=L.length/2;if(n<24)return 0;let x=0,y=0;for(let i=0;i<n;i++){x+=L[2*i]/n;y+=L[2*i+1]/n}const R=[],S=new Set();let giro=0,prima=null;for(let i=0;i<n;i++){const a=L[2*i]-x,b=L[2*i+1]-y,t=Math.atan2(b,a);R.push(Math.hypot(a,b));S.add(Math.floor((t+Math.PI)/(2*Math.PI)*24)%24);if(prima!==null){let d=t-prima;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;giro+=d}prima=t}
  const m=R.reduce((a,b)=>a+b)/n;if(m<35)return 0;const e=R.reduce((s,v)=>s+Math.abs(v-m),0)/n/m,buco=Math.hypot(L[0]-L.at(-2),L[1]-L.at(-1))/m,g=Math.abs(giro)/(2*Math.PI);return Math.max(0,Math.round(100*(S.size/24)*Math.max(0,1-3.2*e)-Math.max(0,buco-.12)*18-Math.max(0,g-1.15)*60))}

// ---- parole mischiate: [parola, indizio]. Solo parole senza altri anagrammi comuni
export const MISTE=[['ELEFANTE','Un animale'],['GIRAFFA','Un animale'],['FARFALLA','Un animale'],['CAVALLO','Un animale'],['PINGUINO','Un animale'],['TARTARUGA','Un animale'],['ZANZARA','Un animale fastidioso'],['MUFLONE','Un animale sardo'],['ASINELLO','Un animale'],['DELFINO','Un animale'],
['OMBRELLO','Serve quando piove'],['CHITARRA','Si suona'],['PIANOFORTE','Si suona'],['TROMBETTA','Si suona'],['NURAGHE','Una cosa sarda'],['PECORINO','Si mangia'],['FORMAGGIO','Si mangia'],['PANETTONE','Si mangia a Natale'],['PANDORO','Si mangia a Natale'],['BISCOTTO','Si mangia'],['MELANZANA','Si mangia'],['FRAGOLA','Si mangia'],['CIOCCOLATO','Si mangia'],
['CAGLIARI','Una città'],['PALERMO','Una città'],['BOLOGNA','Una città'],['FIRENZE','Una città'],['VENEZIA','Una città'],['SARDEGNA','Un posto'],['MONTAGNA','Un posto'],['SPIAGGIA','Un posto'],['VULCANO','Un posto che scotta'],['DINOSAURO','Non c\'è più'],['FANTASMA','Fa paura'],['ASTRONAVE','Vola lontano'],['SEMAFORO','Sta in strada'],['TRATTORE','Ha le ruote'],['BICICLETTA','Ha le ruote'],['MACCHINA','Ha le ruote'],
['TELEFONO','Ce l\'hai in mano'],['OCCHIALI','Si mettono in faccia'],['CALZINO','Si perde sempre il secondo'],['VALIGIA','Si riempie troppo'],['BOTTIGLIA','Sta a tavola'],['FORCHETTA','Sta a tavola'],['CUSCINO','Sta sul letto'],['LAMPADINA','Fa luce'],['FRIGORIFERO','Sta in cucina'],['GEOMETRA','Un mestiere'],['PARRUCCHIERE','Un mestiere'],['POMPIERE','Un mestiere']].filter(x=>x[0].length<=10);

export const TINTE4=[['ROSSO','#e8392b'],['BLU','#1660d6'],['VERDE','#1fa257'],['GIALLO','#f2b705']];
const migliori=(G,nomi,v,ok)=>{const passi=nomi.map(()=>0),L=G.chi.filter(ok).sort((a,b)=>v(b)-v(a));L.forEach(p=>passi[p]=v(p)===v(L[0])?2:1);return{passi,L,primi:L.filter(p=>v(p)===v(L[0]))}};
const intero=(x,max)=>Math.max(0,Math.min(max,Math.round(+x)||0));
const solitario=nomi=>nomi.length===1;

export const NUOVI={
 stima:{nome:'A occhio',breve:'Spara un numero: vince chi va più vicino.',regola:'Nessuno lo sa di preciso: scrivi il tuo numero. Il più vicino avanza di 2, di 3 se lo azzecca. Avanza anche chi sbaglia di poco.',tempo:30,solo:1,
  crea:({r,usate})=>{const[testo,v,u,nota]=pescaDa(STIME,'g:s:',usate,r);return{testo,v,u,nota}},
  accetta(G,p,x){if(x.t===undefined||x.t==='')return{n:null};const n=numero(x.t);return n===null?{no:1}:{n}},
  risolvi(G,nomi){const passi=nomi.map(()=>0),d=p=>G.fatti[p].n==null?Infinity:Math.abs(G.fatti[p].n-G.v),m=Math.min(...G.chi.map(d)),w=m<Infinity?G.chi.filter(p=>d(p)===m):[],vicini=G.chi.filter(p=>d(p)<=G.v*.1),valore=mille(G.v)+(G.u?' '+G.u:'');
   if(solitario(nomi)){passi[0]=m<=G.v*.1?2:m<=G.v*.25?1:0;return{passi,buoni:m<=G.v*.25?[0]:[],testo:m===0?'Esatto!':m<=G.v*.25?'Ci vai vicino!':'Un po\' lontano!'}}
   vicini.forEach(p=>passi[p]=1);w.forEach(p=>passi[p]=m===0?3:2);return{passi,buoni:[...new Set([...w,...vicini])],testo:!w.length?`Nessun numero. Era ${valore}.`:m===0?`${elenco(w.map(p=>nomi[p]))}: numero esatto!`:`${elenco(w.map(p=>nomi[p]))} ${w.length>1?'ci vanno':'ci va'} più vicino di tutti.`}}},
 cerchio:{nome:'Cerchio perfetto',breve:'Disegna un cerchio con un dito solo.',regola:'Un giro solo, senza staccare il dito. Hai tre prove e vale la migliore. Il più tondo avanza di 2, dall\'80% in su avanzi comunque.',tempo:30,solo:1,
  crea:()=>({testo:'Il cerchio più tondo'}),
  accetta:(G,p,x)=>{const pt=campiona((Array.isArray(x.pt)?x.pt:[]).slice(0,800).map(v=>Math.max(0,Math.min(300,+v||0))));return{pt,n:tondo(pt)}},
  risolvi(G,nomi){const n=p=>G.fatti[p].n||0;if(solitario(nomi))return{passi:[n(0)>=90?2:n(0)>=80?1:0],buoni:n(0)>=80?[0]:[],testo:`Tondo al ${n(0)}%.`};const m=Math.max(...G.chi.map(n)),passi=nomi.map(()=>0),w=m>=40?G.chi.filter(p=>n(p)===m):[],b=G.chi.filter(p=>n(p)>=80);b.forEach(p=>passi[p]=1);w.forEach(p=>passi[p]=2);
   return{passi,buoni:b,testo:!w.length?'Quelli non erano cerchi…':`${elenco(w.map(p=>nomi[p]))}: tondo al ${m}%!`}}},
 secondi:{nome:'Orologio in testa',breve:'Ferma il tempo senza guardarlo.',regola:'L\'orologio parte e dopo tre secondi sparisce. Continua a contare in testa e ferma al momento giusto. Il più preciso avanza di 2.',tempo:19,solo:1,cieco:1,
  crea:({r})=>{const meta=7+Math.floor(r()*6);return{meta,testo:`Ferma a ${meta} secondi`}},
  accetta:(G,p,x)=>({t:+x.t>0?Math.round(Math.min(60000,+x.t)):null}),
  risolvi(G,nomi){const d=p=>G.fatti[p].t==null?Infinity:Math.abs(G.fatti[p].t-G.meta*1000),passi=nomi.map(()=>0),b=G.chi.filter(p=>d(p)<=600),s=x=>(x/1000).toFixed(2).replace('.',',');if(solitario(nomi)){passi[0]=d(0)<=250?2:d(0)<=600?1:0;return{passi,buoni:b,testo:d(0)<Infinity?`Fermato a ${s(G.fatti[0].t)}.`:'Non hai fermato il tempo.'}}
   const m=Math.min(...G.chi.map(d)),w=m<=3000?G.chi.filter(p=>d(p)===m):[];b.forEach(p=>passi[p]=1);w.forEach(p=>passi[p]=2);return{passi,buoni:b,testo:!w.length?'Orologi da buttare: nessuno vicino.':m<=100?`${elenco(w.map(p=>nomi[p]))}: un orologio svizzero!`:`${elenco(w.map(p=>nomi[p]))} ${w.length>1?'sbagliano':'sbaglia'} solo di ${s(m)} secondi.`}}},
 intruso:{nome:'Trova l\'intruso',breve:'Una faccia è diversa: toccala.',regola:'Sei quadri, sempre più pieni. In ognuno una sola faccia è diversa. Ogni tocco sbagliato costa 2 secondi. Il più veloce avanza di 2.',tempo:50,solo:1,
  crea:({r})=>({testo:'Tocca quella diversa',quadri:[3,3,4,4,5,5].map((l,i)=>{const n=k=>Math.floor(r()*k),b={c:n(5),o:n(3),b:n(4),h:n(3)},k=mescola(['o','b','h'],r)[0],d={...b};while(d[k]===b[k])d[k]=n({o:3,b:4,h:3}[k]);return{l,q:n(l*l),b,d}})}),
  accetta:(G,p,x)=>({n:intero(x.n,6),e:intero(x.e,99),ok:+x.n>=6}),
  risolvi(G,nomi){const tt=p=>G.fatti[p].ms+2000*(G.fatti[p].e||0),passi=nomi.map(()=>0),v=G.chi.filter(p=>G.fatti[p].ok).sort((a,b)=>tt(a)-tt(b));if(solitario(nomi)){passi[0]=v.length?tt(0)<=20000?2:1:0;return{passi,buoni:v,testo:v.length?`Tutti trovati in ${sec(tt(0))}.`:'Tempo finito!'}}v.forEach((p,i)=>passi[p]=i?1:2);return{passi,buoni:v,testo:v.length?`${nomi[v[0]]} li trova tutti in ${sec(tt(v[0]))}!`:'Nessuno li ha trovati tutti.'}}},
 colori:{nome:'Colori bugiardi',breve:'Conta il colore, non la parola.',regola:'Leggi una parola scritta col colore sbagliato: tocca il colore dell\'inchiostro, non quello che c\'è scritto. Ogni sbaglio toglie un punto.',tempo:20,solo:1,
  crea:({r})=>{const seq=[];let u=-1;for(let i=0;i<60;i++){const p=Math.floor(r()*4);let c=r()<.2?p:Math.floor(r()*4);if(c===u)c=(c+1+Math.floor(r()*3))%4;seq.push([p,c]);u=c}return{testo:'Di che colore è scritta?',seq}},
  accetta:(G,p,x)=>({n:intero(x.n,60),e:intero(x.e,99)}),
  risolvi(G,nomi){const n=p=>G.fatti[p].n||0,{passi,L,primi}=migliori(G,nomi,n,p=>n(p)>=8);if(solitario(nomi)){passi[0]=n(0)>=18?2:n(0)>=8?1:0;return{passi,buoni:L,testo:`${conta(n(0),'punto','punti')}.`}}return{passi,buoni:L,testo:L.length?`${elenco(primi.map(p=>nomi[p]))}: ${conta(n(primi[0]),'punto','punti')}!`:'I colori vi hanno fregato tutti!'}}},
 coppie:{nome:'Coppie',breve:'Gira le carte e trova le coppie.',regola:'Gira due carte alla volta e ricorda dove stanno. Chi trova per primo tutte e sei le coppie avanza di 2.',tempo:60,solo:1,
  crea:({r})=>({testo:'Trova le sei coppie',carte:mescola([0,0,1,1,2,2,3,3,4,4,5,5],r)}),
  accetta:(G,p,x)=>({n:intero(x.n,6),m:intero(x.m,999),ok:+x.n>=6}),
  risolvi(G,nomi){const passi=nomi.map(()=>0),v=G.chi.filter(p=>G.fatti[p].ok).sort((a,b)=>G.fatti[a].ms-G.fatti[b].ms);if(solitario(nomi)){passi[0]=v.length?G.fatti[0].ms<=25000?2:1:0;return{passi,buoni:v,testo:v.length?`Tutte in ${sec(G.fatti[0].ms)}.`:'Tempo finito!'}}v.forEach((p,i)=>passi[p]=i?1:2);
   if(v.length)return{passi,buoni:v,testo:`${nomi[v[0]]} finisce in ${sec(G.fatti[v[0]].ms)}!`};const m=Math.max(...G.chi.map(p=>G.fatti[p].n||0)),w=G.chi.filter(p=>G.fatti[p].n===m);if(m&&w.length===1)passi[w[0]]=1;return{passi,buoni:[],testo:'Nessuno le ha trovate tutte.'+(m&&w.length===1?` ${nomi[w[0]]} ne ha di più: ${m}.`:'')}}},
 ripeti:{nome:'Ripeti con me',breve:'Guarda, ascolta e rifallo uguale.',regola:'I tasti si accendono in fila: rifai la stessa sequenza. Ogni volta si allunga di uno. Al primo sbaglio ti fermi. Vince la memoria più lunga.',tempo:75,solo:1,
  crea:({r})=>{const seq=[];for(let i=0;i<12;i++){let k=Math.floor(r()*4);if(i>1&&seq[i-1]===k&&seq[i-2]===k)k=(k+1)%4;seq.push(k)}return{testo:'Ripeti la sequenza',seq}},
  accetta:(G,p,x)=>({n:intero(x.n,12)}),
  risolvi(G,nomi){const n=p=>G.fatti[p].n||0,{passi,L,primi}=migliori(G,nomi,n,p=>n(p)>=3);if(!solitario(nomi))for(const p of L)if(passi[p]===1&&n(p)<5)passi[p]=0;if(solitario(nomi))passi[0]=n(0)>=8?2:n(0)>=5?1:0;const b=L.filter(p=>n(p)>=5);return{passi,buoni:b,testo:!L.length?'Memoria di pesce rosso per tutti!':solitario(nomi)?`Arrivi a ${n(0)} di fila.`:`${elenco(primi.map(p=>nomi[p]))}: ${n(primi[0])} di fila!`}}},
 miste:{nome:'Parole mischiate',breve:'Rimetti in ordine le lettere.',regola:'Tocca le lettere nell\'ordine giusto e ricomponi la parola. Il più veloce avanza di 2.',tempo:60,solo:1,
  crea:({r,usate})=>{const[parola,indizio]=pescaDa(MISTE,'g:m:',usate,r);let L;do L=mescola([...parola],r);while(L.join('')===parola||L[0]===parola[0]);return{testo:indizio,parola,L}},
  accetta:(G,p,x)=>({ok:String(x.w||'').toUpperCase()===G.parola}),
  risolvi(G,nomi){const passi=nomi.map(()=>0),v=G.chi.filter(p=>G.fatti[p].ok).sort((a,b)=>G.fatti[a].ms-G.fatti[b].ms);v.forEach((p,i)=>passi[p]=i?1:2);if(solitario(nomi)&&v.length&&G.fatti[0].ms>25000)passi[0]=1;return{passi,buoni:v,testo:v.length?`${nomi[v[0]]} la trova in ${sec(G.fatti[v[0]].ms)}!`:`Nessuno l'ha trovata: era ${G.parola}.`}}}
};
