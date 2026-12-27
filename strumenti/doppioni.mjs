// Elenca le domande con la stessa risposta nelle categorie simili: aiuta a trovare i doppioni.
import{domande}from'../docs/js/banca.js';
const simili={sportivi:'sport',programmitv:'spettacolo',gossipsardo:'gossip',sardegna:'sardegna',anime:'spettacolo',serie:'spettacolo'},g=new Map();
for(const d of domande){const r=[d[2]].flat()[0];if(d[0]==='verofalso')continue;const k=(simili[d[0]]||d[0])+' | '+String(r).toLowerCase();(g.get(k)||g.set(k,[]).get(k)).push(d[1])}
for(const[k,L]of g)if(L.length>1)console.log(k,'=>',L.map(x=>x.slice(0,80)).join(' ## '));
