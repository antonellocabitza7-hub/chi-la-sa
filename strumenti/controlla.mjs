// Controlla i file di domande: node strumenti/controlla.mjs [strumenti/nuove/file.txt]
// Forma, lunghezze, doppioni (anche quasi uguali) contro tutte le altre domande.
import fs from 'node:fs';
const CARTELLA='strumenti/nuove/',FILE=['strumenti/domande.txt',...fs.readdirSync(CARTELLA).filter(f=>f.endsWith('.txt')).sort().map(f=>CARTELLA+f)];
const solo=process.argv[2]?.replace(/\\/g,'/').split('/').pop(),D=[];let guai=0;
const dice=(d,t)=>{if(solo&&!d.f.endsWith('/'+solo))return;guai++;console.log(`${d.f.split('/').pop()}:${d.riga} ${t} | ${d.t.slice(0,90)}`)};
for(const f of FILE){let cat='';fs.readFileSync(f,'utf8').split(/\r?\n/).forEach((l,i)=>{if(!l.trim())return;if(l.startsWith('# ')){cat=l.slice(2).trim();return}
  const p=l.split('|').map(x=>x.trim()),d={f,riga:i+1,cat,t:p[0],g:p[1],s:p.slice(2,5),n:p[5]};
  if(cat==='verofalso'){d.s=[];d.n=p[3];if(p.length<3||p.length>4)return dice(d,'servono 3 o 4 parti');if(!['Vero','Falso'].includes(d.g)||!['Vero','Falso'].includes(p[2])||p[2]===d.g)dice(d,'deve essere Vero|Falso o Falso|Vero');if(d.g==='Falso'&&!d.n)dice(d,'falso senza spiegazione')}
  else{if(p.length<5||p.length>6)return dice(d,'servono 5 o 6 parti, sono '+p.length);if(new Set([d.g,...d.s].map(x=>x.toLowerCase())).size!==4||[d.g,...d.s].some(x=>!x))dice(d,'risposte uguali o vuote')}
  if(!cat)dice(d,'senza categoria');D.push(d)})}
const vuote=new Set('il lo la i gli le l un uno una di del dello della dei degli delle d a al allo alla ai agli alle da dal dalla in nel nella nei nelle con su sul sulla per tra fra e o che chi cosa quale quali quanti quante quanto come si è era sono fu ha hanno qual dove quando in cui nome chiama chiamava anno questo questa'.split(' '));
const parole=s=>new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>1&&!vuote.has(w)));
for(const d of D){d.p=parole(d.t);d.k=[...parole(d.g)].join(' ')||d.g.toLowerCase()}
const nuovo=d=>!solo||d.f.endsWith('/'+solo),visti=new Map(),perRisposta=new Map();
for(const d of D){const k=[...d.p].sort().join(' ');if(visti.has(k)&&k){if(nuovo(d)||nuovo(visti.get(k)))dice(nuovo(d)?d:visti.get(k),'domanda già presente ('+visti.get(k).cat+')')}else visti.set(k,d);if(d.cat!=='verofalso')(perRisposta.get(d.k)||perRisposta.set(d.k,[]).get(d.k)).push(d)}
for(const L of perRisposta.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!nuovo(a)&&!nuovo(b))continue;const c=[...a.p].filter(x=>b.p.has(x)).length,m=Math.min(a.p.size,b.p.size);if(c>=2&&c/m>=.5){const q=nuovo(b)?b:a,z=q===b?a:b;dice(q,`stessa risposta (${q.g}) e quasi la stessa domanda di "${z.t.slice(0,80)}" [${z.cat}]`)}}
const conta={};let lunghe=0,tot=0;
for(const d of D){if(!nuovo(d))continue;conta[d.cat]=(conta[d.cat]||0)+1;if(!solo)continue;
  if(d.t.length>125)dice(d,'domanda lunga '+d.t.length);for(const x of[d.g,...d.s])if(x.length>38)dice(d,'risposta lunga: '+x);if(d.n?.length>130)dice(d,'nota lunga '+d.n.length);
  const tutto=[d.t,d.g,...d.s,d.n||''].join(' ');if(/[—–]/.test(tutto))dice(d,'trattino lungo');if(/\b(perchè|poichè|affinchè|nè|sè|E')\s/.test(tutto+' '))dice(d,'accento sbagliato');if(/[“”‘’]/.test(tutto))dice(d,'virgolette curve: usare " e \'');
  if(d.cat!=='verofalso'){tot++;if(d.s.every(x=>d.g.length>x.length+2))lunghe++;const w=d.k.split(' ').filter(x=>x.length>3);if(w.length&&w.every(x=>d.p.has(x)))dice(d,'la risposta si legge già nella domanda: '+d.g)}
  if(d.cat!=='verofalso'&&!/[?:…"]$/.test(d.t))dice(d,'manca il punto interrogativo')}
if(tot&&lunghe/tot>.3)console.log(`ATTENZIONE: la risposta giusta è la più lunga nel ${Math.round(100*lunghe/tot)}% dei casi, si indovina senza sapere`);
console.log(conta,'totale',Object.values(conta).reduce((a,b)=>a+b,0),'segnalazioni',guai);
