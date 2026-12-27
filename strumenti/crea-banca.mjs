// Mette insieme tutte le domande e i dati in docs/js/banca.js
import fs from 'node:fs';
import * as ICONE from 'simple-icons';
import {feature} from 'topojson-client';
import {geoAzimuthalEqualArea,geoPath,geoCentroid,geoArea,geoDistance} from 'd3-geo';
const rd=f=>fs.readFileSync('strumenti/'+f,'utf8').split(/\r?\n/).filter(x=>x.trim());
let cat='';const D=[];
const FILE=['domande.txt',...(fs.existsSync('strumenti/nuove')?fs.readdirSync('strumenti/nuove').filter(f=>f.endsWith('.txt')).sort().map(f=>'nuove/'+f):[])],GIA=new Set();
for(const l of FILE.flatMap(rd)){if(!l.startsWith('# ')){const t=l.split('|')[0].toLowerCase();if(GIA.has(t)){console.log('doppia',l.slice(0,70));continue}GIA.add(t)}
  if(cat==='verofalso'&&!l.startsWith('# ')){const[t,g,,n]=l.split('|');D.push([cat,t,[g],...(n?[n]:[])]);continue}
  if(l.startsWith('# '))cat=l.slice(2).trim();else{const[t,...r]=l.split('|');D.push([cat,t,r.slice(0,4),...(r[4]?[r[4]]:[])])}}
const P=rd('paesi.txt').map(l=>l.split('|'));
for(const p of P)fs.copyFileSync(`node_modules/flag-icons/flags/4x3/${p[0]}.svg`,`docs/bandiere/${p[0]}.svg`);
function shape(g,far){
  let polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  const F=polys.map(c=>{let o={type:'Polygon',coordinates:c};if(geoArea(o)>6.28)o={type:'Polygon',coordinates:c.map(r=>[...r].reverse())};return{o,a:geoArea(o),c:geoCentroid(o)}}).filter(x=>x.a<6).sort((a,b)=>b.a-a.a);
  const keep=F.filter((x,i)=>!i||(x.a>F[0].a*.002&&geoDistance(x.c,F[0].c)<far));
  const m={type:'MultiPolygon',coordinates:keep.map(x=>x.o.coordinates)},c=geoCentroid(m);
  const pr=geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).fitExtent([[4,4],[196,146]],m);
  return geoPath(pr).digits(1)(m).replace(/M[^M]*?Z/g,s=>{const pts=s.slice(1,-1).split('L');if(pts.length<4)return'';let q=[pts[0]],l=pts[0].split(',').map(Number);for(const p of pts.slice(1)){const v=p.split(',').map(Number);if(Math.hypot(v[0]-l[0],v[1]-l[1])>.9){q.push(p);l=v}}return q.length>3?'M'+q.join('L')+'Z':''});
}
const W=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json')),wf=feature(W,W.objects.countries).features;
const paesi=P.map(([c,n,cap,k,en])=>{let s='';if(en){const f=wf.find(f=>f.properties.name===en);if(!f)console.log('manca sagoma',en);else s=shape(f.geometry,{us:.35,fr:.13,es:.1,pt:.08,no:.2,cl:.35,nl:.05,ec:.1}[c]||.5)}return[c,n,cap,k,s]});
const CAP={Piemonte:'Torino',"Valle d'Aosta":'Aosta',Liguria:'Genova',Lombardia:'Milano','Trentino-Alto Adige':'Trento',Veneto:'Venezia','Friuli-Venezia Giulia':'Trieste','Emilia-Romagna':'Bologna',Marche:'Ancona',Toscana:'Firenze',Umbria:'Perugia',Lazio:'Roma',Campania:'Napoli',Abruzzo:"L'Aquila",Molise:'Campobasso',Puglia:'Bari',Basilicata:'Potenza',Calabria:'Catanzaro',Sicilia:'Palermo',Sardegna:'Cagliari'};
const regioni=JSON.parse(fs.readFileSync('strumenti/regioni.geojson')).features.map(f=>{const n=f.properties.reg_name.split('/')[0];
  const s=shape(f.geometry,.05);if(!CAP[n])console.log('capoluogo?',n);return[n,CAP[n],s]});
const NO=['Gianfranco Zola','Marco Pantani','Capo Testa','Tharros'];
const foto=JSON.parse(fs.readFileSync('strumenti/immagini-trovate.json')).filter(x=>x.u&&!NO.includes(x.n)).map(x=>[x.g,x.n,x.x||'',x.u,(x.au||'autore ignoto')+', '+(x.li||'vedi Wikimedia Commons')]);
const TR=fs.existsSync('strumenti/canzoni-trovate.json')?JSON.parse(fs.readFileSync('strumenti/canzoni-trovate.json')):{};
const SCARTA=new Set(fs.existsSync('strumenti/canzoni-scartate.txt')?rd('canzoni-scartate.txt'):[]);
const canzoni=rd('canzoni.txt').map(l=>l.split('|')).filter(([a,t])=>TR[a+'|'+t]?.p&&!SCARTA.has(a+'|'+t)).map(([a,t,y,k])=>[a,t,+y,k,TR[a+'|'+t].i,TR[a+'|'+t].p]);
const TITOLI=new Map(Object.values(ICONE).filter(x=>x?.title).map(x=>[x.title.toLowerCase(),x]));
const chiaro=h=>{const[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));return .3*r+.59*g+.11*b>165};
const loghi=rd('loghi.txt').flatMap(l=>{const[g,si]=l.split('|');return si.split(', ').map(n=>{const x=TITOLI.get(n.toLowerCase());if(!x){console.log('manca logo',n);return null}return[g,n,'#'+x.hex,x.path,chiaro(x.hex)?1:0]}).filter(Boolean)});
const altriMarchi=rd('loghi.txt').map(l=>l.split('|')).filter(l=>l[2]).map(l=>[l[0],l[2].split(', ')]);
const o={domande:D,loghi,altriMarchi,paesi,regioni,foto,canzoni};
fs.writeFileSync('docs/js/banca.js','// File generato da strumenti/crea-banca.mjs\n'+Object.entries(o).map(([k,v])=>`export const ${k}=[\n${v.map(x=>JSON.stringify(x)).join(',\n')}\n];`).join('\n')+'\n');
console.log(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.length])),'KB',Math.round(fs.statSync('docs/js/banca.js').size/1024),'sagome',paesi.filter(p=>p[4]).length);
fs.writeFileSync('prove/sagome.html','<meta charset=utf-8><style>body{display:grid;grid-template-columns:repeat(12,1fr);font:12px Arial}svg{width:100%}</style>'+[...paesi.filter(p=>p[4]).map(p=>[p[1],p[4]]),...regioni.map(r=>[r[0],r[2]])].map(([n,s])=>`<div><svg viewBox="0 0 200 150"><path d="${s}" fill="#1660d6"/></svg>${n}</div>`).join(''));
