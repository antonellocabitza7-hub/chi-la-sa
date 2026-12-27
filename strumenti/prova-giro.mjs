// Due telefoni finti giocano partite intere passando dalla rete vera.
import puppeteer from 'puppeteer-core';import fs from 'node:fs';import {server} from './server.mjs';
const modi=(process.argv[2]||'misto,classica,buzz,asta,duello,coppia').split(','),url=process.argv[3]||'http://localhost:5188/';const s=process.argv[3]?null:await server();
const DIR='prove/schermate';fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const errori=[],nap=ms=>new Promise(r=>setTimeout(r,ms));
async function telefono(n,w=390,h=844){const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errori.push(n+': '+e.message));p.on('console',m=>m.type()==='error'&&errori.push(n+': '+m.text()+' '+(m.location()?.url||'')));await p.goto(url);return p}
const clic=(p,sel)=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(x=>!x.disabled);if(e){e.click();return true}return false},sel);
const A=await telefono('ospite'),B=await telefono('sfidante',360,640);const visti=new Set();
const foto=async(p,n)=>{if(visti.has(n))return;visti.add(n);const over=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight}));await p.screenshot({path:`${DIR}/${n}.png`});if(over.x>0)errori.push(`${n}: esce di lato di ${over.x}`);if(over.y>0&&/^[ab]-(dom|esi|per|ast|sce)/.test(n))console.log('scorre in basso',n,over.y)};
// CAT=marchi,rebus node strumenti/prova-giro.mjs : solo quelle categorie
if(process.env.CAT)for(const p of[A,B])await p.evaluate(L=>document.querySelectorAll('[data-f=cat]').forEach(x=>{if(!L.includes(x.dataset.x))document.querySelector(`[data-f=cat][data-x=${x.dataset.x}]`).click()}),process.env.CAT.split(','));
await foto(A,'a-inizio');await foto(B,'b-inizio');
await clic(A,'[data-f=crea]');await A.type('#nome','Anna');await foto(A,'a-nome');await clic(A,'form button.b');await A.waitForSelector('.codice');const cod=await A.$eval('.codice',e=>e.textContent);await nap(2500);await foto(A,'a-sala-vuota');
await B.goto(url+'#'+cod);await B.reload();await B.waitForSelector('#cod');await B.type('#nome','Bruno');await foto(B,'b-codice');await clic(B,'form button.b');
await A.waitForFunction(()=>document.querySelector('[data-f=inizia]')&&!document.querySelector('[data-f=inizia]').disabled,{timeout:20000});await foto(A,'a-sala');await foto(B,'b-sala');
async function mossa(p,lato){const st=await p.evaluate(()=>{const G=__quiz();if(!G?.S)return null;const S=G.S,d=S.dom;return{f:S.fase,t:d?.tipo,k:d?.q.tipo,io:G.ruolo==='sfidante'?1:0,ok:d?.q.ok,pren:d?.pren,v:S.v,modo:S.modo}});if(!st)return;
  if(!(st.f==='percorso'))await foto(p,`${lato}-${st.f}-${st.t&&/dom|esi/.test(st.f)?st.t+'-'+st.k+(st.pren!=null&&st.f==='domanda'?'-pren'+(st.pren===st.io?'io':'lui'):''):''}`);else if(await p.$('[data-f=avanti]'))await foto(p,`${lato}-percorso-${st.modo}`);
  if(st.f==='domanda'){await nap(150+Math.random()*500);if(Math.random()<.12)await clic(p,'[data-f=aiuto]');if(Math.random()<.5)await clic(p,'[data-f=prenota]');const i=st.ok>=0&&Math.random()<.65?st.ok:Math.floor(Math.random()*4);await clic(p,`[data-f=opz][data-x="${i}"]`)||0}
  else if(st.f==='asta'){Math.random()<.45&&await clic(p,'[data-f=sentiamo]')||await clic(p,'[data-f=rilancia]')}
  else if(st.f==='scelta')await clic(p,'[data-f=scegli]');
  else if(st.f!=='sala'&&st.f!=='fine'&&(lato==='a'||Math.random()<.3))await clic(p,'[data-f=avanti]')}
let caduta=false;
for(const m of modi){await clic(A,`[data-n=modo][data-x=${m}]`);await clic(A,'[data-n=lung][data-x=corta]');await nap(300);await clic(A,'[data-f=inizia]');const t0=Date.now();let fine=false;
  while(!fine){if(Date.now()-t0>420000)throw Error('troppo lunga '+m);await Promise.all([mossa(A,'a'),mossa(B,'b')]);await nap(120);
    if(!caduta&&Date.now()-t0>20000){caduta=true;await B.reload();await nap(800);await foto(B,'b-riprendi');await clic(B,'[data-f=riprendi]');await nap(1500);if(!await B.evaluate(()=>__quiz()?.S))errori.push('B non rientra');console.log('telefono B ricaricato a metà partita')}
    const f=await Promise.all([A,B].map(p=>p.evaluate(()=>__quiz()?.S?.fase)));fine=f[0]==='fine'&&f[1]==='fine'}
  const v=await Promise.all([A,B].map(p=>p.evaluate(()=>JSON.stringify([__quiz().S.vince,__quiz().S.g.map(g=>g.pos),__quiz().S.giro]))));await nap(300);visti.delete('a-fine-');await foto(A,'a-fine-'+m);await foto(B,'b-fine-'+m);
  console.log(m,v[0]===v[1]?'stesso risultato sui due telefoni':'DIVERSI',v[0],Math.round((Date.now()-t0)/1000)+'s');await clic(A,'[data-f=ancora]');await A.waitForSelector('[data-f=inizia]');await nap(500)}
await clic(A,'[data-f=esci]');await nap(500);await clic(A,'[data-f=solo]');await nap(500);for(let i=0;i<900;i++){await mossa(A,'solo');if(await A.evaluate(()=>__quiz()?.S?.fase)==='fine')break;await nap(150);if(await A.evaluate(()=>['percorso','esito'].includes(__quiz()?.S?.fase)))await clic(A,'[data-f=avanti]')}await foto(A,'solo-fine');
await clic(A,'[data-f=fuori]');await clic(A,'[data-f=crediti]');await foto(A,'a-crediti');await clic(A,'[data-f=casa]');await clic(A,'[data-f=voidue]');await foto(A,'a-voidue');await clic(A,'[data-f=casa]');await foto(A,'a-inizio-dopo');
console.log('errori:',errori.length?[...new Set(errori)].join('\n'):'nessuno');console.log(fs.readdirSync(DIR).length,'schermate');await b.close();s?.close();process.exit(0);
