// Da lanciare prima di ogni pubblicazione.
import fs from 'node:fs';const d=new Date(),v=process.argv[2]||[d.getFullYear()%100,d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes()].map(x=>String(x).padStart(2,'0')).join('');
const js=fs.readdirSync('docs/js').filter(f=>f.endsWith('.js')&&f!=='app.js');let h=fs.readFileSync('docs/index.html','utf8');
h=h.replace(/<html lang="it"[^>]*>/,`<html lang="it" data-versione="${v}">`).replace(/\n<script type="importmap">.*?<\/script>/s,'').replace(/css\/app\.css[^"]*/,'css/app.css?v='+v).replace(/js\/app\.js[^"]*/,'js/app.js?v='+v)
 .replace('\n<link rel="stylesheet"',()=>`\n<script type="importmap">${JSON.stringify({imports:Object.fromEntries(js.map(f=>['./js/'+f,'./js/'+f+'?v='+v]))})}</script>\n<link rel="stylesheet"`);
fs.writeFileSync('docs/index.html',h);
// La copia che resta sul telefono (sw.js): elenco di tutti i file, rifatto a ogni versione
const tutti=(d='docs')=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?tutti(d+'/'+x.name):[(d+'/'+x.name).slice(5)]).filter(f=>!['.nojekyll','sw.js','index.html'].includes(f)).sort();
const file=['./',...tutti().map(f=>/^(js|css)\//.test(f)?f+'?v='+v:f)];
fs.writeFileSync('docs/sw.js',fs.readFileSync('strumenti/sw-modello.js','utf8').replace('{{VERSIONE}}',v).replace('[/*FILE*/]',()=>JSON.stringify(file)));
console.log('versione',v);
