// Effetti fatti dal telefono e lettore dei pezzi di canzone.
let ctx=null,muto=false;
export const setMuto=m=>muto=m;
const VUOTO='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export const lettore=typeof Audio==='undefined'?null:new Audio();
let sbloccato=false;
export function sblocca(){ // i telefoni permettono l'audio solo dopo un tocco
  try{ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume()}catch{}
  if(!sbloccato&&lettore&&!lettore.src){sbloccato=true;lettore.src=VUOTO;lettore.play().catch(()=>{sbloccato=false;lettore.removeAttribute('src')})}}
function nota(f,t,d,tipo='triangle',v=.16){if(muto||!ctx||ctx.state!=='running')return;const o=ctx.createOscillator(),g=ctx.createGain(),q=ctx.currentTime+t;o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+.01);g.gain.exponentialRampToValueAtTime(.001,q+d);o.connect(g).connect(ctx.destination);o.start(q);o.stop(q+d+.02)}
export const fx={tono:k=>nota([392,523,659,784][k],0,.32,'triangle',.2),passo:()=>nota(520+Math.random()*60,0,.08),giusta:()=>[523,659,784].forEach((f,i)=>nota(f,i*.09,.2)),sbagliata:()=>[220,165].forEach((f,i)=>nota(f,i*.16,.26,'sawtooth',.08)),preno:()=>nota(880,0,.25,'square',.09),tic:()=>nota(990,0,.05,'square',.05),vince:()=>[523,659,784,1047,784,1047].forEach((f,i)=>nota(f,i*.13,.3)),perde:()=>[392,349,311,262].forEach((f,i)=>nota(f,i*.2,.35)),casella:()=>[660,880].forEach((f,i)=>nota(f,i*.08,.15))};
let turno=0,ferma=null;
// Suona un'anteprima. secondi: quanto farne sentire (0 = tutta). Restituisce 'ok' oppure 'tocco' o 'rete'.
export async function suona({i,p},secondi=0,suFine=()=>{}){const t=++turno;clearTimeout(ferma);const prova=async u=>{lettore.src=u;lettore.currentTime=0;await lettore.play()};
  try{await prova(p)}catch(e){if(t!==turno)return'vecchio';if(e.name==='NotAllowedError')return'tocco';
    try{const j=await(await fetch(`https://itunes.apple.com/lookup?id=${i}&country=IT`)).json();if(t!==turno)return'vecchio';await prova(j.results[0].previewUrl)}catch(e){return t!==turno?'vecchio':e.name==='NotAllowedError'?'tocco':'rete'}}
  if(t!==turno)return'vecchio';lettore.onended=()=>{if(t===turno)suFine()};if(secondi)ferma=setTimeout(()=>{if(t===turno){lettore.pause();suFine()}},secondi*1000);return'ok'}
export function zitto(){turno++;clearTimeout(ferma);if(lettore&&sbloccato)lettore.pause()}
