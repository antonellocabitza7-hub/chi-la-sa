// Pesca le domande. Ogni domanda: {id,cat,tipo,testo,opz[4],ok,img?,sagoma?,audio?,nota?,fonte?}
import {domande,paesi,regioni,foto,canzoni,loghi,altriMarchi} from './banca.js';
import {frasi,rebus,altri as ALTRI} from './film.js';
import {scene} from './scene.js';
import {PAROLE} from './parole.js';
import {voidue} from './testi.js';

// Le categorie, a gruppi come si vedono nella schermata iniziale
const piene=new Set([...domande.map(d=>d[0]),'matematica','bandiere','musica','frasi','disegni','rebus','immagini','marchi','mano','voidue','giochi']);
export const GRUPPI=[
 ['Sapere',[['storia','Storia'],['scienza','Scienza'],['cultura','Cultura'],['arte','Arte e monumenti'],['libri','Libri e fumetti'],['miti','Miti e leggende'],['invenzioni','Invenzioni'],['tecnologia','Tecnologia'],['matematica','Matematica'],['italiano','Parole e italiano'],['inglese','Inglese facile'],['verofalso','Vero o falso']]],
 ['Mondo e natura',[['geografia','Geografia'],['bandiere','Bandiere'],['viaggi','Viaggi e usanze'],['animali','Animali'],['natura','Natura e piante'],['spazio','Spazio'],['corpo','Corpo umano']]],
 ['Spettacolo',[['musica','Musica'],['spettacolo','Cinema e spettacolo'],['anni8090','Anni 80 e 90'],['cartoni','Cartoni e fiabe'],['serie','Serie tv'],['programmitv','Programmi tv'],['frasi','Film: frasi'],['disegni','Film: disegni'],['rebus','Film: rebus']]],
 ['Sport e notizie',[['calcio','Calcio'],['sport','Sport'],['sportivi','Quale sportivo?'],['notizie','Notizie nuove'],['incredibili','Notizie incredibili'],['frasistoriche','Frasi storiche'],['gossip','Gossip'],['gossipsardo','Gossip sardo']]],
 ['Roba da ragazzi',[['creator','Youtuber e TikTok'],['videogiochi','Videogiochi'],['anime','Anime e mode'],['slang','Parole da ragazzi']]],
 ['Vita di tutti i giorni',[['sardegna','Sardegna'],['cucina','Cibo e cucina'],['feste','Feste e tradizioni'],['casa','Casa e cantiere'],['motori','Motori'],['proverbi','Proverbi']]],
 ['Per giocare',[['rompicapo','Rompicapo'],['immagini','Immagini'],['marchi','Loghi e marchi'],['giochi','Mini giochi'],['mano','Disegno col dito'],['voidue','Voi']]]].map(([g,L])=>[g,L.filter(c=>piene.has(c[0]))]);
export const CATEGORIE=GRUPPI.flatMap(g=>g[1]);
export const SPECIALI=['voidue','mano','giochi']; // non sono domande normali: hanno regole loro
export const NOME=Object.fromEntries(CATEGORIE);

export const mescola=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uno=(a,r)=>a[Math.floor(r()*a.length)];
const unici=a=>[...new Set(a)];

function completa(q,giusta,sbagliate,r){
  const opz=mescola([giusta,...unici(sbagliate).filter(x=>x!==giusta).slice(0,3)],r);
  return {...q,opz,ok:opz.indexOf(giusta)};
}
// Bandiere che si confondono: fanno da risposte sbagliate tra loro.
const SIMILI=['it ie ci mx hu bg','fr nl lu ru hr py si sk rs','no is dk se fi','ro md ad','co ec ve','au nz fj gb','id mc pl sg at','ml sn gn cm gh et bo','us my','jo ae kw qa bh','ar uy gt','jp bd','de be','ch dk ge','lv at qa bh','ee lt ua','cz ph sk cu','tr tn dz pk az','cr th nl kp','gb us au nz'].map(s=>s.split(' '));
const UGUALI=new Set(['id','mc']);
const perCodice=Object.fromEntries(paesi.map(p=>[p[0],p]));

function paesiVicini(p,r,filtro=()=>true){
  const sim=mescola(unici(SIMILI.filter(g=>g.includes(p[0])).flat()),r).map(c=>perCodice[c]).filter(Boolean);
  const cont=mescola(paesi.filter(x=>x[3]===p[3]),r), resto=mescola(paesi,r);
  // Indonesia e Monaco hanno la stessa bandiera: mai insieme
  return unici([...sim.slice(0,2),...cont,...resto]).filter(x=>x!==p&&filtro(x)&&!(UGUALI.has(x[0])&&(UGUALI.has(p[0])||r()<.5)));
}

// Conti sempre nuovi: ognuno restituisce [domanda, risultato, sbagli tipici, spiegazione]
const da=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const CONTI=[
 r=>{const a=da(r,13,89),b=da(r,13,89);return[`Quanto fa ${a} + ${b}?`,a+b,mescola([a+b+10,a+b-10,a+b+1,a+b-1],r)]},
 r=>{const b=da(r,13,59),a=b+da(r,14,60);return[`Quanto fa ${a} - ${b}?`,a-b,mescola([a-b+10,a-b-10,a-b+1,a-b+2],r)]},
 r=>{const a=da(r,3,9),b=da(r,6,9);return[`Quanto fa ${a} x ${b}?`,a*b,mescola([a*b+a,a*b-a,a*b+b,a*b-b],r)]},
 r=>{const a=da(r,3,9),b=da(r,11,19);return[`Quanto fa ${a} x ${b}?`,a*b,mescola([a*b+a,a*b-a,a*b+10,a*b-10],r),`${a} x 10 = ${a*10}, più ${a} x ${b-10} = ${a*(b-10)}.`]},
 r=>{const a=da(r,3,9),b=da(r,4,12);return[`Quanto fa ${a*b} diviso ${a}?`,b,mescola([b+1,b-1,b+2,a],r)]},
 r=>{const p=[10,20,25,50][da(r,0,3)],x=da(r,2,15)*20;return[`Quanto è il ${p}% di ${x}?`,x*p/100,mescola([x*p/100+10,x*p/50,x*p/200,x*p/100+5],r)]},
 r=>{const s=[10,20,25,30,50][da(r,0,4)],x=da(r,2,10)*20,v=x*(100-s)/100;return[`Una giacca da ${x} euro è scontata del ${s}%. Quanto la paghi?`,v+' euro',mescola([x-s,x*s/100,v+10,v-10],r).filter(y=>y>0),`Lo sconto è di ${x*s/100} euro.`]},
 r=>{const a=da(r,2,6),b=da(r,2,9),c=da(r,2,9);return[`Attento all'ordine: quanto fa ${a} + ${b} x ${c}?`,a+b*c,mescola([(a+b)*c,a+b+c,a*b+c],r),'Prima la moltiplicazione, poi la somma.']},
 r=>{const a=da(r,1,9),d=da(r,3,9);return[`Quale numero continua la serie? ${[0,1,2,3].map(i=>a+d*i).join(', ')}, …`,a+d*4,mescola([a+d*4+1,a+d*5,a+d*4-1,a+d*4+2],r),`Ogni volta si aggiunge ${d}.`]},
 r=>{const a=da(r,1,5);return[`Quale numero continua la serie? ${[1,2,4,8].map(i=>a*i).join(', ')}, …`,a*16,mescola([a*12,a*10,a*14,a*18],r),'Ogni volta raddoppia.']},
 r=>{const a=da(r,2,12);return[`Quanto fa ${a} al quadrato?`,a*a,mescola([a*2===a*a?a*a+3:a*2,a*a+a,a*a-a,a*a+1],r)]},
 r=>{const a=da(r,3,12);return[`Qual è la radice quadrata di ${a*a}?`,a,mescola([a+1,a-1,a+2,a*2],r)]},
 r=>{const p=da(r,2,6),n=da(r,3,6),t=[20,50][da(r,0,1)],s=p*n;return s<t?[`Compri ${n} caffè da ${p} euro l'uno in un bar carissimo e paghi con ${t} euro. Quanto resto?`,t-s+' euro',mescola([t-s+p,t-s-p,s,t-s+1],r).filter(x=>x>0)]:[`Quanto costano ${n} biglietti da ${p} euro?`,s+' euro',mescola([s+p,s-p,s+1,n+p],r)]},
 r=>{const h=da(r,2,5),m=[15,20,30,45][da(r,0,3)];return[`Quanti minuti sono ${h} ore e ${m} minuti?`,h*60+m,mescola([h*100+m,h*60-m,h*60+m+10,h*60+m-10],r)]},
 r=>{const v=[60,80,90,100,120][da(r,0,4)],h=da(r,2,4);return[`A ${v} km all'ora, quanta strada fai in ${h} ore?`,v*h+' km',mescola([v*h+v/2,v*h-20,v*(h-1),v*h+20],r)]},
 r=>{const a=da(r,2,9)*2,b=da(r,4,15);return[`Una stanza è ${a} metri per ${b}. Quanti metri quadri misura?`,a*b+' mq',mescola([a+b,(a+b)*2,a*b+a,a*b-b],r)]},
 r=>{const x=da(r,5,30);return[`Penso un numero, lo raddoppio e aggiungo 10: ottengo ${x*2+10}. Che numero ho pensato?`,x,mescola([x+5,x-1,x+10,x*2],r)]},
 r=>{const a=da(r,2,8)*3;return[`Quanto è un terzo di ${a*3}?`,a,mescola([a+3,a-3,a*2,a+1],r)]},
 r=>{const n=da(r,3,6);return[`Se ${n} persone si stringono tutte la mano una volta, quante strette sono?`,n*(n-1)/2,mescola([n*(n-1),n*2+1,n*n,n*(n-1)/2+1],r),'Ogni coppia si stringe la mano una volta sola.']},
 r=>{const b=da(r,6,14),d=da(r,20,30);return[`Un figlio ha ${b} anni, la madre ${b+d}. Quanti anni avrà lei quando lui ne avrà ${b+10}?`,b+d+10,mescola([b+d,b+d+b,b+d+20,b+d+5],r),'La differenza di età non cambia mai.']}];

function costruisci(){
  const M={}; for(const [c] of CATEGORIE)M[c]=[];
  for(const [cat,testo,[g,...s],nota] of domande)
    M[cat].push({id:'d:'+testo,fa:r=>cat==='verofalso'?{cat,tipo:'testo',testo,nota,opz:['Vero','Falso'],ok:g==='Vero'?0:1}:completa({cat,tipo:'testo',testo,nota},g,s,r)});
  CONTI.forEach((fa,i)=>{for(let k=0;k<6;k++)M.matematica.push({id:`m:${i}:${k}`,fa:r=>{const [testo,giusta,vicini,nota]=fa(r),un=typeof giusta==='string'?giusta.replace(/^[\d.,]+/,''):'',v=typeof giusta==='string'?parseFloat(giusta.replace(',','.')):giusta;
    const scritto=x=>String(Math.round(x*100)/100).replace('.',',')+un,prove=[...vicini,v+1,v-1,v+2,v+10,v-2,v+5].filter(x=>x>=0&&scritto(x)!==scritto(v));return completa({cat:'matematica',tipo:'testo',testo,nota},scritto(v),unici(prove.map(scritto)),r)}})});
  for(const p of paesi){
    M.bandiere.push({id:'b:'+p[0],fa:r=>completa({cat:'bandiere',tipo:'bandiera',testo:'Di quale Paese è questa bandiera?',img:`bandiere/${p[0]}.svg`,nota:p[2]?`La capitale è ${p[2]}.`:undefined},p[1],paesiVicini(p,r).map(x=>x[1]),r)});
    if(p[2]&&p[2]!==p[1])M.geografia.push({id:'c:'+p[0],peso:.35,fa:r=>completa({cat:'geografia',tipo:'testo',testo:`Qual è la capitale di questo Paese: ${p[1]}?`,mini:`bandiere/${p[0]}.svg`},p[2],paesiVicini(p,r,x=>x[2]).map(x=>x[2]),r)});
    if(p[4])M.geografia.push({id:'s:'+p[0],peso:.6,fa:r=>completa({cat:'geografia',tipo:'sagoma',testo:'Quale Paese ha questa forma?',sagoma:p[4]},p[1],paesiVicini(p,r,x=>x[4]).map(x=>x[1]),r)});
  }
  for(const g of regioni){
    M.geografia.push({id:'r:'+g[0],peso:.8,fa:r=>completa({cat:'geografia',tipo:'sagoma',testo:'Quale regione italiana è?',sagoma:g[2]},g[0],mescola(regioni,r).map(x=>x[0]),r)});
    M.geografia.push({id:'k:'+g[0],peso:.5,fa:r=>completa({cat:'geografia',tipo:'testo',testo:`Qual è il capoluogo di regione? ${g[0]}`},g[1],mescola(regioni,r).map(x=>x[1]),r)});
  }
  const F=g=>foto.filter(x=>x[0]===g);
  for(const f of foto){
    const [g,n,x,img,fonte]=f, base={cat:'immagini',tipo:'foto',img,fonte}, altri=(i,r,flt=()=>true)=>mescola(F(g).filter(y=>y!==f&&flt(y)),r).map(y=>y[i]);
    if(g==='m'){
      M.immagini.push({id:'fm:'+n,fa:r=>completa({...base,testo:'Dove si trova?',nota:n+'.'},x,altri(2,r),r)});
    }else if(g==='q'){
      const t=F('q').filter(y=>y[1]===n).length>1;
      M.immagini.push({id:'fq:'+n+x,fa:r=>!t&&r()<.4?completa({...base,testo:'Come si intitola questo quadro?',nota:'È di '+x+'.'},n,altri(1,r),r):completa({...base,testo:'Chi ha dipinto questo quadro?',nota:n+'.'},x,altri(2,r),r)});
    }else if(g==='a'){
      M.immagini.push({id:'fa:'+n,fa:r=>completa({...base,testo:'Che animale è?'},n,altri(1,r),r)});
    }else{
      const sesso=DONNE.has(n), simili=y=>DONNE.has(y[1])===sesso;
      const q={id:'fp:'+n,fa:r=>completa({...base,testo:'Chi è?'},n,[...altri(1,r,y=>simili(y)&&y[2]===x),...altri(1,r,simili)],r)};
      M.immagini.push(q);
      if(x==='sport'||x==='spettacolo')M[x].push({...q,peso:.5,fa:r=>({...q.fa(r),cat:x})});
    }
  }
  for(const c of canzoni){
    const [a,t,y,k,i,p]=c, base={cat:'musica',tipo:'musica',audio:{i,p}};
    const vicine=(r,flt=()=>true)=>mescola(canzoni.filter(z=>z!==c&&z[3]===k&&flt(z)),r).sort((u,v)=>Math.abs(u[2]-y)-Math.abs(v[2]-y)+(r()-.5)*24);
    M.musica.push({id:'mt:'+a+t,fa:r=>{
      const v=r();
      if(k!=='t'&&v<.38)return completa({...base,testo:'Chi canta?',nota:`${t}, ${y}.`},a,vicine(r,z=>z[0]!==a).map(z=>z[0]),r);
      if(k!=='t'&&v<.5){const s=[y-12,y-8,y-4,y+4,y+8,y+12].filter(n=>n<=2026);return completa({...base,testo:'In che anno è uscita?',nota:`${t}, ${a}.`},String(y),mescola(s,r).map(String),r)}
      return completa({...base,testo:k==='t'?'Che sigla è?':'Che canzone è?',nota:`${a}, ${y}.`},t,vicine(r).map(z=>z[1]),r);
    }});
  }
  const extra=Object.fromEntries(altriMarchi);
  for(const [g,n] of loghi)M.marchi.push({id:'l:'+n,fa:r=>completa({cat:'marchi',tipo:'logo',testo:'Che marchio è?',figura:n},n,mescola([...loghi.filter(x=>x[0]===g).map(x=>x[1]),...(extra[g]||[])],r),r)});
  const T={i:[],s:[],c:[]}; for(const [,t,g] of [...frasi,...rebus])T[g].push(t); for(const [t,g] of scene)T[g].push(t); for(const g in T)T[g]=unici([...T[g],...ALTRI[g]]);
  const film=(t,g,r)=>mescola(T[g].filter(x=>!x.startsWith(t)&&!t.startsWith(x)),r); // mai Rocky insieme a Rocky IV
  for(const [f,t,g] of frasi)M.frasi.push({id:'ff:'+f,fa:r=>completa({cat:'frasi',tipo:'testo',testo:`In quale film si dice: "${f}"`},t,film(t,g,r),r)});
  for(const [f,t,g] of rebus)M.rebus.push({id:'fe:'+f,fa:r=>completa({cat:'rebus',tipo:'rebus',testo:'Che film è?',figura:f},t,film(t,g,r),r)});
  for(const [t,g] of scene)M.disegni.push({id:'fd:'+t,fa:r=>completa({cat:'disegni',tipo:'scena',testo:'Che film è?',figura:t},t,film(t,g,r),r)});
  return M;
}
const DONNE=new Set(['Federica Pellegrini','Serena Williams','Sophia Loren','Monica Bellucci','Julia Roberts','Raffaella Carrà','Angelina Jolie','Meryl Streep','Audrey Hepburn','Marilyn Monroe','Rita Levi-Montalcini','Grazia Deledda']);
export const MAZZO=costruisci();
export const totale=()=>Object.values(MAZZO).reduce((s,a)=>s+a.length,0)+voidue.length;

// usate: Set di id già usciti (si azzera da sola quando una categoria è finita)
// senzaRete: canzoni e foto stanno su internet, quindi si saltano
const DA_INTERNET=/^(mt|f[mqap]):/;
export function pesca(cat,usate,r=Math.random,senzaRete=false){
  let T=MAZZO[cat];if(senzaRete){T=T.filter(q=>!DA_INTERNET.test(q.id));if(!T.length)T=MAZZO.cultura}
  let L=T.filter(q=>!usate.has(q.id));
  if(!L.length){for(const q of T)usate.delete(q.id);L=T}
  let q; for(let i=0;i<60;i++){q=uno(L,r);if(r()<(q.peso??1))break}
  usate.add(q.id); return {id:q.id,...q.fa(r)};
}
export function pescaVoiDue(nome,personali,usate,r=Math.random){
  const T=[...personali.map(p=>[p.t,p.o]),...voidue];
  let L=T.filter(x=>!usate.has('v:'+x[0])); if(!L.length){T.forEach(x=>usate.delete('v:'+x[0]));L=T}
  const pers=L.filter(x=>personali.some(p=>p.t===x[0])), x=pers.length&&r()<.5?uno(pers,r):uno(L,r);
  usate.add('v:'+x[0]);
  return {id:'v:'+x[0],cat:'voidue',tipo:'voidue',testo:x[0].replaceAll('{S}',nome),opz:[...x[1]],ok:-1};
}

// Una parola da disegnare, con tre risposte sbagliate dello stesso gruppo. gia: parole già date agli altri in questo giro
export function pescaParola(usate,r=Math.random,gia=[]){
  const T=PAROLE.flatMap(g=>g.map(t=>[t,g])).filter(x=>!gia.includes(x[0]));
  let L=T.filter(x=>!usate.has('z:'+x[0]));if(!L.length){T.forEach(x=>usate.delete('z:'+x[0]));L=T}
  const [t,g]=uno(L,r);usate.add('z:'+t);return {t,no:mescola(g.filter(x=>x!==t),r).slice(0,3)};
}
