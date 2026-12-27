// Cerca ogni canzone nel catalogo iTunes e salva numero del brano e anteprima.
import fs from 'node:fs';
const F='strumenti/canzoni-trovate.json', done=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{};
const n=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)|\[.*?\]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const BAD=/karaoke|tribute|cover|made famous|instrumental|strumentale|remix|mixed|live|dal vivo|acoustic|acustic|originally|base music|8d|sped|slowed|lullaby|ninna|piano version|demo/i;
const nap=ms=>new Promise(r=>setTimeout(r,ms));
for(const l of fs.readFileSync('strumenti/canzoni.txt','utf8').split(/\r?\n/).filter(Boolean)){
  const [a,t,y,k]=l.split('|'),id=a+'|'+t; if(done[id]?.p)continue;
  let j; for(let i=0;i<5;i++){try{const r=await fetch('https://itunes.apple.com/search?'+new URLSearchParams({term:a.replace(/&/g,' ')+' '+t.replace(/[()#]/g,' '),country:'IT',media:'music',entity:'song',limit:25}));if(r.ok){j=await r.json();break}}catch{}await nap(30000)}
  const wa=n(a).split(' ').filter(w=>w.length>1),nt=n(t);
  const c=(j?.results||[]).filter(r=>r.previewUrl).map(r=>{const ra=n(r.artistName),rt=n(r.trackName);let s=0;
    if(wa.every(w=>ra.includes(w)))s+=4;else if(wa.some(w=>ra.includes(w)))s+=2;else s-=9;
    if(rt===nt)s+=4;else if(rt.startsWith(nt)||nt.startsWith(rt))s+=2;else s-=9;
    if(BAD.test(r.trackName)&&!BAD.test(t))s-=5;if(BAD.test(r.collectionName||''))s-=3;return{s,r}}).sort((x,y)=>y.s-x.s)[0];
  done[id]=c&&c.s>=4?{i:c.r.trackId,p:c.r.previewUrl,ta:c.r.artistName,tt:c.r.trackName,al:c.r.collectionName,ry:+(c.r.releaseDate||'').slice(0,4),s:c.s}:{no:(j?.results||[]).slice(0,3).map(r=>r.artistName+' - '+r.trackName)};
  fs.writeFileSync(F,JSON.stringify(done,null,1)); await nap(3200);
}
const v=Object.entries(done);console.log('trovate',v.filter(x=>x[1].p).length,'mancanti',v.filter(x=>!x[1].p).map(x=>x[0]+' => '+x[1].no.join(' / ')).join('\n'));
