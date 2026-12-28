// Torneo in sei con i guai: chi organizza ricarica, chi ospita un girone sparisce, un finalista non c'è più, uno sconosciuto prova a entrare a torneo cominciato.
import puppeteer from 'puppeteer-core';import {server} from './server.mjs';
const url=process.argv[2]||'http://localhost:5188/',s=process.argv[2]?null:await server(),nap=ms=>new Promise(r=>setTimeout(r,ms)),errori=[];
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const tel=async nome=>{const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});p.nome=nome;p.on('pageerror',e=>errori.push(nome+': '+e.message));await p.goto(url);return p};
const clic=(p,sel)=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(x=>!x.disabled);e?.click();return!!e},sel),dice=(k,v)=>{console.log(v?'ok ':'NO ',k);if(!v)errori.push(k)};
const attesa=(p,f,ms=25000,...a)=>p.waitForFunction(f,{timeout:ms},...a).then(()=>true,()=>false);
const P=[];for(const n of['Anna','Bruno','Carla','Dino','Elsa','Fabio'])P.push(await tel(n));const A=P[0];
await clic(A,'[data-f=torneo]');await A.type('#nome','Anna');await clic(A,'form button.b');await A.waitForSelector('.codice.lungo');const cod=await A.$eval('.codice',e=>e.textContent);
const entra=async(p)=>{await p.goto(url+'#'+cod);await p.reload();await p.waitForSelector('#cod');await p.type('#nome',p.nome);await clic(p,'form button.b')};
for(const p of P.slice(1))await entra(p);dice('sei iscritti',await attesa(A,()=>__torneo().S.g.length===6));
await A.reload();await nap(800);await clic(A,'[data-f=riprenditorneo]');dice('chi organizza ricarica durante le iscrizioni e il torneo c\'è ancora',await attesa(A,()=>__torneo()?.S?.g.length===6));
await clic(A,'[data-n=lung][data-x=corta]');await clic(A,'[data-n=modo][data-x=classica]');await nap(4000);await clic(A,'[data-f=tsorteggia]');dice('tutti entrano da soli nel loro girone',(await Promise.all(P.map(p=>attesa(p,()=>__quiz()?.torneo&&__quiz().S)))).every(Boolean));
const X=await tel('Zoe');await entra(X);dice('a torneo cominciato uno sconosciuto resta fuori, con spiegazione',await attesa(X,()=>/già cominciato/.test(document.body.innerText)));
await attesa(A,()=>__quiz()?.S?.fase==='domanda');await A.reload();await nap(800);await clic(A,'[data-f=riprenditorneo]');dice('chi organizza ricarica durante il girone e rientra in partita',await attesa(A,()=>__quiz()?.S?.fase&&__quiz().S.fase!=='sala'&&__torneo().S.fase==='gironi'));
const S=await A.evaluate(()=>__torneo().S),idA=await A.evaluate(()=>JSON.parse(localStorage.getItem('chilasa')).id),ids=await Promise.all(P.map(p=>p.evaluate(()=>JSON.parse(localStorage.getItem('chilasa')).id))),di=id=>P[ids.indexOf(id)];
const gB=S.gironi.find(x=>x.ids[0]!==idA&&!x.ids.includes(idA))||S.gironi.find(x=>!x.ids.includes(idA)),gA=S.gironi.find(x=>x!==gB),morto=di(gB.ids[0]);await morto.goto('about:blank');console.log('sparisce',morto.nome,'che ospitava il',gB.nome);
await nap(12000);await clic(A,'[data-f=esci]');await nap(300);await clic(A,'[data-f=fuori]');dice('dalla partita si torna al tabellone',await attesa(A,()=>document.querySelector('.tabellone')));
await clic(A,`[data-f=tconf][data-x="${gB.codice}"]`);await nap(300);await clic(A,`[data-f=triparti][data-x="${gB.codice}"]`);const vivi=gB.ids.slice(1).map(di);
dice('il girone riparte con un altro telefono che ospita',(await Promise.all(vivi.map(p=>attesa(p,c=>__quiz()?.codice!==c&&__quiz()?.S?.g.length===2&&__quiz().S.fase!=='sala',60000,gB.codice)))).every(Boolean));
await nap(8000);for(const g of[gA,gB]){const c=await A.evaluate(n=>__torneo().S.gironi.find(x=>x.nome===n).codice,g.nome);await clic(A,`[data-f=tconf][data-x="${c}"]`);await nap(300);await clic(A,`[data-f=tchiudi][data-x="${c}"]`);await nap(700)}
dice('chi organizza chiude i gironi con i punti fatti',await attesa(A,()=>__torneo().S.passati));await nap(3000);
const fin=await A.evaluate(()=>[...__torneo().S.passati.primi,...__torneo().S.passati.ripescati]),via=fin.find(i=>i!==idA&&di(i)!==morto)||fin[1];await di(via).goto('about:blank');console.log('sparisce il finalista',di(via).nome);
dice('compare il pulsante per dare il posto a un altro',await attesa(A,i=>document.querySelector(`[data-f=trinuncia][data-x="${i}"]`),35000,via));
for(let k=0;k<3&&await clic(A,'[data-f=trinuncia]');k++)await nap(500);const f2=await A.evaluate(()=>[...__torneo().S.passati.primi,...__torneo().S.passati.ripescati]);dice('il posto passa a chi c\'è ('+f2.map(i=>di(i).nome)+')',!f2.includes(via)&&f2.length>=2&&f2.every(i=>di(i).url()!=='about:blank'));
await clic(A,'[data-f=tfinale]');dice('la finale parte',(await Promise.all(f2.map(i=>attesa(di(i),()=>__quiz()?.S&&__quiz().S.fase!=='sala'&&__torneo().S.fase==='finale',45000)))).every(Boolean));
const fuori=P.find((p,i)=>!f2.includes(ids[i])&&p.url()!=='about:blank');if(fuori)dice('chi è fuori vede la finale dal vivo',await attesa(fuori,()=>/La finale/.test(document.body.innerText)&&!__quiz()));
console.log('errori:',errori.length?[...new Set(errori)].join('\n'):'nessuno');await b.close();s?.close();process.exit(0);
