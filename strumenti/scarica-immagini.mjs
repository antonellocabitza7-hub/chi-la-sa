// Per ogni voce trova la foto principale di Wikipedia, con autore e licenza.
import fs from 'node:fs';
const H={headers:{'User-Agent':'quiz-build-script/1.0'}};
const api=async(h,p)=>{for(let i=0;i<4;i++){const r=await fetch(`https://${h}/w/api.php?`+new URLSearchParams({format:'json',formatversion:2,action:'query',...p}),H);if(r.ok)return r.json();await new Promise(r=>setTimeout(r,8000))}throw Error('api')};
const L=fs.readFileSync('strumenti/immagini.txt','utf8').split(/\r?\n/).filter(Boolean).map(l=>{const[g,w,t,n,x]=l.split('|');return{g,w,t,n,x}});
const chunk=(a,n)=>a.length?[a.slice(0,n),...chunk(a.slice(n),n)]:[];
for(const w of['en','it'])for(const c of chunk(L.filter(x=>x.w===w),40)){
  const j=await api(w+'.wikipedia.org',{prop:'pageimages',piprop:'name',pilimit:50,redirects:1,titles:c.map(x=>x.t).join('|')});
  const m={};(j.query.normalized||[]).concat(j.query.redirects||[]).forEach(r=>m[r.from]=r.to);
  for(const x of c){let t=x.t;for(let i=0;i<3&&m[t];i++)t=m[t];const p=j.query.pages.find(p=>p.title===t);if(p?.pageimage)x.f=p.pageimage.replace(/_/g,' ')}
}
const strip=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#0?39;/g,"'").replace(/\s+/g,' ').trim();
for(const c of chunk(L.filter(x=>x.f),40)){
  const j=await api('commons.wikimedia.org',{prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:640,titles:c.map(x=>'File:'+x.f).join('|')});
  for(const x of c){const p=j.query.pages.find(p=>p.title==='File:'+x.f[0].toUpperCase()+x.f.slice(1));const i=p?.imageinfo?.[0];if(i){const e=i.extmetadata;x.u=i.thumburl;x.w0=i.width;x.h0=i.height;x.au=strip(e.Artist?.value).slice(0,70);x.li=strip(e.LicenseShortName?.value)}}
}
fs.writeFileSync('strumenti/immagini-trovate.json',JSON.stringify(L,null,1));
console.log('ok',L.filter(x=>x.u).length,'di',L.length);console.log(L.filter(x=>!x.u).map(x=>x.t+' ('+(x.f||'senza foto')+')').join('\n'));console.log([...new Set(L.map(x=>x.li))].join(' | '));
