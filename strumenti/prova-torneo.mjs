// Un torneo intero con N telefoni finti (N=9 node strumenti/prova-torneo.mjs [url]): iscrizioni, gironi, uno che arriva tardi, uno che ricarica, finale.
import puppeteer from 'puppeteer-core';import fs from 'node:fs';import {server} from './server.mjs';import {giocaMini} from './mani.mjs';
const url=process.argv[2]||'http://localhost:5188/',s=process.argv[2]?null:await server(),N=+process.env.N||9,MODO=process.env.MODO||'classica',FUORI=!!process.env.ORGANIZZA;
const DIR='prove/torneo';fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',protocolTimeout:120000,args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const errori=[],nap=ms=>new Promise(r=>setTimeout(r,ms)),NOMI=['Anna','Bruno','Carla','Massimiliano','Elsa','Fabio','Ginevra','Ugo','Lia','Marco','Nora','Piero','Rita','Sandro','Tea','Vito'];
const P=[];for(let i=0;i<N;i++){const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:i%2?360:390,height:i%2?640:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});p.nome=NOMI[i];p.on('pageerror',e=>errori.push(p.nome+': '+e.message));p.on('console',m=>m.type()==='error'&&errori.push(p.nome+': '+m.text()));await p.goto(url);P.push(p)}
const clic=(p,sel)=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(x=>!x.disabled);e?.click();return!!e},sel),A=P[0];
const foto=async(p,n)=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(x>0)errori.push(n+' esce di lato '+x);await p.screenshot({path:`${DIR}/${n}.png`,fullPage:true})};
const st=p=>p.evaluate(()=>{const G=__quiz(),Q=__torneo(),S=G?.S,d=S?.dom;return{q:Q?.S&&{f:Q.S.fase,v:Q.S.v,pass:!!Q.S.passati},cod:G?.codice,f:S?.fase,ok:d?.q.ok,t:d?.tipo,pren:d?.pren,n:S?.g.length,r:G?.ruolo}});
await foto(P[1],'1-inizio');await clic(A,'[data-f=torneo]');await A.type('#nome','Anna');await clic(A,'form button.b');await A.waitForSelector('.codice.lungo');const cod=await A.$eval('.codice',e=>e.textContent);console.log('codice di',cod.length,'lettere');
await Promise.all(P.slice(1).map(async(p,i)=>{await nap(i*150);await p.goto(url+'#'+cod);await p.reload();await p.waitForSelector('#cod');await p.type('#nome',p.nome);await clic(p,'form button.b')}));
await A.waitForFunction(n=>__torneo().S.g.length===n,{timeout:30000},N);await nap(1500);if(FUORI){await clic(A,'[data-f=tgioco]');await nap(600)}if(process.env.K)await clic(A,`[data-f=tformula][data-x="${process.env.K}"]`);await clic(A,'[data-n=lung][data-x=corta]');await clic(A,`[data-n=modo][data-x=${MODO}]`);await nap(1200);await foto(A,'2-iscritti-organizza');await foto(P[1],'2-iscritti-altri');
// l'ultimo iscritto spegne il telefono subito dopo il sorteggio e torna a girone cominciato
const T=P[N-1];await clic(A,'[data-f=tsorteggia]');await T.waitForFunction(()=>__torneo()?.S?.fase==='gironi',{timeout:20000});const ospT=(await st(T)).r==='ospite';if(!ospT)await T.goto('about:blank');console.log('spento per un po\':',ospT?'no, ospita':T.nome);await nap(1500);await foto(P[1],'3-girone-sala');
const t0=Date.now(),visti=new Set();let ricaricato=false,tornato=ospT,tabFoto=0,tabVisto=0,finaleOra=false;const mossa=async p=>{if(p===T&&!tornato)return;const x=await st(p);
  if(x.f==='gioco')return giocaMini(p,{dito:true});if(x.f==='domanda'){await nap(300+Math.random()*900);if(Math.random()<.5)await clic(p,'[data-f=prenota]');const i=x.ok>=0&&Math.random()<.6?x.ok:Math.floor(Math.random()*4);await clic(p,`[data-f=opz][data-x="${i}"]`)}
  else if(x.f==='asta')Math.random()<.45&&await clic(p,'[data-f=sentiamo]')||await clic(p,'[data-f=rilancia]');else if(x.f==='scelta')await clic(p,'[data-f=scegli]');else if(x.f==='disegno')await clic(p,'[data-f=consegna]');
  else if(x.f==='fine'){if(!visti.has('fine')){visti.add('fine');await nap(500);await foto(p,'4-fine-girone')}await nap(1200);await clic(p,'[data-f=ttabellone]')}
  else if(x.f&&x.f!=='sala')await clic(p,'[data-f=avanti]');
  else if(!x.f&&x.q?.f==='gironi'&&!x.q.pass&&!tabFoto){tabFoto=1;await foto(p,'5-tabellone-attesa');await foto(A,'5-tabellone-organizza')}
  else if(!x.f&&x.q?.f==='finale'&&!tabVisto){tabVisto=1;await nap(9000);await foto(p,'7-finale-da-fuori')}};
let ultimo='';for(;;){if(Date.now()-t0>560000){for(const p of P)console.log(p.nome,JSON.stringify(await st(p)));errori.push('troppo lungo');break}
  await Promise.all(P.map(mossa));await nap(200);const q=await A.evaluate(()=>{const S=__torneo()?.S;return S&&{f:S.fase,pass:S.passati,g:[...S.gironi,S.finale].filter(Boolean).map(x=>[x.nome,x.ids.length,Object.keys(x.punti).length,!!x.classe])}});
  if(!tornato&&Date.now()-t0>58000){tornato=true;await T.goto(url+'#'+cod);await nap(800);const ha=await T.evaluate(()=>!!__torneo());if(!ha){await clic(T,'[data-f=riprenditorneo]')}await nap(2500);const y=await st(T);console.log('chi era spento rientra:',JSON.stringify(y))}
  if(!ricaricato&&Date.now()-t0>75000){ricaricato=true;const p=P[2];await p.reload();await nap(700);if(!await p.evaluate(()=>!!__torneo()))await clic(p,'[data-f=riprenditorneo]');await nap(2500);console.log('ricaricato a metà:',JSON.stringify(await st(p)))}
  const k=JSON.stringify(q?.g?.map(x=>x[3]));if(k!==ultimo){ultimo=k;console.log(Math.round((Date.now()-t0)/1000)+'s',JSON.stringify(q))}
  if(q?.pass&&q.f==='gironi'&&!finaleOra){finaleOra=true;for(const p of P)await clic(p,'[data-f=ttabellone]');await nap(3500);await foto(A,'6-passano-organizza');await foto(P[1],'6-passano-altri');await clic(A,'[data-f=tfinale]')}
  if(q?.f==='fine')break}
await nap(5000);for(const p of P)await clic(p,'[data-f=ttabellone]');await nap(1500);await foto(A,'8-fine-organizza');await foto(P[1],'8-fine-altri');
const v=await Promise.all(P.map(p=>p.evaluate(()=>JSON.stringify([__torneo()?.S?.classifica,__torneo()?.S?.gironi.map(x=>x.classe)]))));console.log(v.every(x=>x===v[0])?`stessa classifica su ${N} telefoni`:'DIVERSE '+v.map(x=>x?.slice(0,60)).join('\n'));
await clic(A,'[data-f=tdacapo]');await nap(2500);console.log('di nuovo iscritti:',await Promise.all(P.map(p=>p.evaluate(()=>__torneo()?.S?.fase))).then(L=>L.filter(x=>x==='iscrizioni').length),'su',N);
console.log('errori:',errori.length?[...new Set(errori)].join('\n'):'nessuno');await b.close();s?.close();process.exit(0);
