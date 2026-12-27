// Le regole. Gira solo sul telefono di chi crea la partita; l'altro riceve una copia dello stato.
import {pesca,pescaVoiDue,mescola,CATEGORIE} from './mazzo.js';
import {penitenze} from './testi.js';

export const MODI=[
 ['misto','Gran percorso','Un po\' di tutto: sfide, prenotazioni, aste e "Voi due".'],
 ['classica','Sfida classica','Rispondete insieme. Giusta vale 2 caselle, la più veloce 3.'],
 ['buzz','Prenotati!','Chi preme per primo risponde: 3 caselle, ma se sbaglia ne perde 1.'],
 ['asta','Quante note ti bastano?','Solo musica: si rilancia al ribasso sui secondi di ascolto.'],
 ['duello','Duello','Scegli tu la categoria della domanda per l\'altro.'],
 ['coppia','In coppia','Insieme contro il Tempo: dovete arrivare prima di lui.']];
export const LUNGHEZZE={corta:18,media:28,lunga:40};
export const RILANCI=[10,8,6,5,4,3,2,1];
export const AIUTI={meta:'50 e 50',tempo:'+10 sec',gelo:'Congela'};

const nuovoG=(id,nome,pers=[])=>({id,nome,pers,pos:0,oltre:0,ok:0,no:0,doppio:false,aiuti:{meta:1,tempo:1,gelo:1}});

export class Motore{
  constructor({r=Math.random,usate=new Set(),S=null}={}){this.r=r;this.usate=usate;
    this.S=S||{v:0,fase:'sala',k:0,g:[],imp:{modo:'misto',lung:'media',cat:CATEGORIE.map(c=>c[0]),audio:'tutti'},timer:null}}
  timer(ms){const k=++this.S.k;this.S.timer=ms?{k,ms}:null}
  nomi(p){return this.S.g[p]?.nome}
  agisci(a){const f=this['_'+a.t];if(!f)return false;const e=f.call(this,a);if(e!==false){this.S.v++;return true}return false}

  _entra({id,nome,pers=[]}){const {g}=this.S,x=g.find(x=>x.id===id);nome=String(nome||'').trim().slice(0,14)||'Giocatore';pers=pulisci(pers);
    if(x){if(x.nome===nome&&JSON.stringify(x.pers)===JSON.stringify(pers))return false;x.nome=nome;x.pers=pers;return}
    if(g.length>=2||this.S.fase!=='sala')return false;g.push(nuovoG(id,nome,pers))}
  _caccia(){if(this.S.fase!=='sala'||this.S.g.length<2)return false;this.S.g.length=1}
  _imposta({imp}){if(this.S.fase!=='sala')return false;Object.assign(this.S.imp,imp)}
  _inizia({solo}){const S=this.S;if(S.fase!=='sala'||(!solo&&S.g.length<2))return false;
    S.g=S.g.slice(0,solo?1:2).map(x=>nuovoG(x.id,x.nome,x.pers));S.solo=!!solo;S.modo=solo?'solo':S.imp.modo;S.N=LUNGHEZZE[S.imp.lung]||28;
    S.contro=S.modo==='coppia'||solo?{pos:0}:null;S.giro=0;S.serie=0;S.record=0;S.penit=[];S.mosse=[];S.esito=null;S.dom=null;S.asta=null;S.vince=null;
    S.caselle=this.creaCaselle(S.N);S.primo=this.r()<.5?0:1;S.fase='percorso';S.avvio=true;this.timer(6000)}
  creaCaselle(N){const C=Array(N+1).fill('');const tipi=this.S.solo?['avanti','indietro','regalo','stella']:['avanti','penitenza','indietro','regalo','stella','penitenza'];let i=3,t=mescola(tipi,this.r),k=0;
    while(i<N-1){C[i]=t[k++%t.length];i+=2+Math.floor(this.r()*2)}return C}

  _avanti({k}={}){const S=this.S;if(k!==undefined&&k!==S.k)return false;
    if(S.fase==='percorso'){S.avvio=false;if(S.vince!==null){S.fase='fine';this.timer(0);return}
      if(S.penit.length){S.fase='penitenza';this.timer(0);return}return this.nuovoGiro()}
    if(S.fase==='esito'){this.muovi();return}
    if(S.fase==='penitenza'){S.penit.shift();if(!S.penit.length)return this.nuovoGiro();return}
    return false}

  cat(senzaVoi){const c=this.S.imp.cat.filter(c=>c!=='voidue'||!senzaVoi);const L=c.length?c:CATEGORIE.map(c=>c[0]).filter(c=>c!=='voidue');return L[Math.floor(this.r()*L.length)]}
  nuovoGiro(){const S=this.S;S.giro++;S.mosse=[];S.esito=null;const p=(S.primo+S.giro)%2;
    let tipo={classica:'doppia',buzz:'buzz',asta:'asta',duello:'duello',coppia:'coop',solo:'solo'}[S.modo];
    if(S.modo==='misto'){const x=this.r(),ha=c=>S.imp.cat.includes(c);tipo=x<.44?'doppia':x<.65?'buzz':x<.78?(ha('musica')?'asta':'buzz'):x<.89?'duello':(ha('voidue')?'voidue':'doppia')}
    if(tipo==='asta'){S.fase='asta';S.dom=null;S.asta={turno:p,sec:null,chi:null};this.timer(27000);return}
    if(tipo==='duello'){S.fase='scelta';S.dom=null;let L=S.imp.cat.filter(c=>c!=='voidue');if(L.length<2)L=CATEGORIE.map(c=>c[0]).filter(c=>c!=='voidue');S.scelta={chi:p,cat:mescola(L,this.r).slice(0,4)};this.timer(27000);return}
    let c=this.cat(!['doppia','coop'].includes(tipo)); if(tipo==='voidue')c='voidue';
    if(c==='voidue'){const q=pescaVoiDue(S.g[p].nome,S.g[p].pers,this.usate,this.r);return this.apri(tipo==='coop'?'coopvoi':'voidue',q,[0,1],25,{sogg:p})}
    const q=pesca(c,this.usate,this.r);
    this.apri(tipo,q,tipo==='solo'?[0]:[0,1],q.tipo==='musica'?25:20)}
  apri(tipo,q,chi,tempo,extra={}){const S=this.S;S.fase='domanda';S.dom={n:S.giro,tipo,q,chi,tempo,risp:{},via:{},extra:{},gelo:{},buzz:{},pren:null,...extra};this.timer(tempo*1000+3500)}

  _scegli({p,cat}){const S=this.S;if(S.fase!=='scelta'||p!==S.scelta.chi||!S.scelta.cat.includes(cat))return false;const q=pesca(cat,this.usate,this.r);this.apri('duello',q,[1-p],q.tipo==='musica'?25:20,{sfidante:p})}
  _rilancia({p,sec}){const S=this.S,A=S.asta;if(S.fase!=='asta'||p!==A.turno||!RILANCI.includes(sec)||(A.sec&&sec>=A.sec))return false;A.sec=sec;A.chi=p;A.turno=1-p;if(sec===1)this.ascolta();else this.timer(27000)}
  _sentiamo({p}){const S=this.S,A=S.asta;if(S.fase!=='asta'||p!==A.turno||!A.sec)return false;this.ascolta()}
  ascolta(){const A=this.S.asta,q=pesca('musica',this.usate,this.r);this.apri('asta',q,[A.chi],A.sec+15,{sec:A.sec})}

  _prenota({p,n,ms}){const S=this.S,D=S.dom;if(S.fase!=='domanda'||D.tipo!=='buzz'||D.n!==n||D.pren!==null||D.buzz[p]!==undefined)return false;
    D.buzz[p]=+ms||0;if(Object.keys(D.buzz).length===2)this.assegna();else this.timer(450)}
  assegna(){const D=this.S.dom,L=Object.entries(D.buzz).sort((a,b)=>a[1]-b[1]);D.pren=+L[0][0];D.tempo=10;D.fase2=1;this.timer(13500)}

  _rispondi({p,n,i,ms}){const S=this.S,D=S.dom;if(S.fase!=='domanda'||D.n!==n||D.risp[p]||!D.chi.includes(p)||(D.via[p]||[]).includes(i))return false;
    if(D.tipo==='buzz'){if(D.pren!==p)return false;D.risp[p]={i,ms};if(i!==D.q.ok&&!D.secondo){D.secondo=true;D.pren=1-p;D.via[1-p]=i>=0?[i]:[];D.fase2=2;this.timer(13500);return}return this.svela()}
    D.risp[p]={i,ms:+ms||0};if(D.chi.every(x=>D.risp[x]))this.svela()}

  _aiuto({p,n,k}){const S=this.S,D=S.dom,g=S.g[p];if(S.fase!=='domanda'||D.n!==n||!g||!(g.aiuti[k]>0)||D.risp[p]||!D.chi.includes(p)||!['doppia','duello','solo','coop','asta'].includes(D.tipo))return false;
    if(k==='meta'){if(D.via[p])return false;D.via[p]=mescola([0,1,2,3].filter(i=>i!==D.q.ok),this.r).slice(0,2)}
    else if(k==='tempo'){if(D.extra[p])return false;D.extra[p]=10;this.timer((D.tempo+10)*1000+3500)}
    else if(k==='gelo'){if(D.tipo!=='doppia'||D.gelo[1-p]||D.risp[1-p])return false;D.gelo[1-p]=true}
    else return false;
    g.aiuti[k]--}

  svela(){const S=this.S,D=S.dom,{q,risp:R}=D,g=S.g,ok=p=>!!R[p]&&R[p].i===q.ok&&q.ok>=0,passi=[0,0];let testo='';
    const conta=p=>{if(q.ok<0||!R[p]&&!D.chi.includes(p))return;if(ok(p)){g[p].ok++}else g[p].no++};
    if(D.tipo==='doppia'){[0,1].forEach(conta);const v=[0,1].filter(ok).sort((a,b)=>R[a].ms-R[b].ms);v.forEach((p,i)=>passi[p]=i?2:3);testo=v.length===2?`Giusto tutti e due! ${this.nomi(v[0])} più veloce.`:v.length?`Punto a ${this.nomi(v[0])}!`:'Nessuno la sapeva.'}
    else if(D.tipo==='buzz'){for(const p of[0,1])if(R[p]){conta(p);passi[p]=ok(p)?(D.secondo?2:3):-1}
      const v=[0,1].find(ok);testo=v!==undefined?`${this.nomi(v)} la sapeva!`:Object.keys(R).length?'Sbagliata!':'Nessuno si è prenotato.';if(D.secondo)for(const p of[0,1])if(R[p]&&R[p].i<0&&D.pren===p)passi[p]=0}
    else if(D.tipo==='duello'){const p=D.chi[0];conta(p);if(ok(p)){passi[p]=3;testo=`${this.nomi(p)} non si fa fregare!`}else{passi[1-p]=1;testo=`${this.nomi(1-p)} ha scelto bene la categoria.`}}
    else if(D.tipo==='asta'){const p=D.chi[0];conta(p);if(ok(p)){passi[p]=D.sec<=3?4:3;testo=`${this.nomi(p)} ce l'ha fatta con ${D.sec} second${D.sec===1?'o':'i'}!`}else{passi[1-p]=2;testo=`${D.sec} second${D.sec===1?'o':'i'} non sono bastati.`}}
    else if(D.tipo==='voidue'||D.tipo==='coopvoi'){const s=D.sogg,a=R[s]?.i??-1,b=R[1-s]?.i??-2;q.ok=a;const uguali=a>=0&&a===b;
      if(uguali){testo=`${this.nomi(1-s)} conosce bene ${this.nomi(s)}!`;if(D.tipo==='voidue'){passi[1-s]=3;passi[s]=1}else passi.fill(3)}else testo=a<0?`${this.nomi(s)} non ha risposto.`:`Sorpresa: ${this.nomi(s)} dice "${q.opz[a]}".`}
    else if(D.tipo==='coop'){[0,1].forEach(conta);const n=[0,1].filter(ok).length;passi.fill([0,1,3][n]);testo=['Il Tempo ringrazia.','Una giusta: avanti piano.','Tutti e due! Tre caselle.'][n]}
    else if(D.tipo==='solo'){conta(0);if(ok(0)){passi[0]=R[0].ms<6000?3:2;S.serie++;S.record=Math.max(S.record,S.serie);testo=S.serie>2?`${S.serie} di fila!`:'Giusta!'}else{S.serie=0;testo='Sbagliata.'}}
    S.esito={testo,passi};S.fase='esito';this.timer(9000)}

  muovi(){const S=this.S,{passi}=S.esito,coop=S.modo==='coppia';S.mosse=[];S.penit=[];
    const sposta=(p,n)=>{const g=S.g[p];if(!n)return;let x2=false;if(n>0&&g.doppio){n*=2;g.doppio=false;x2=true}
      const da=g.pos;g.oltre=Math.max(0,da+n);g.pos=Math.min(S.N,g.oltre);const m={p,da,a:g.pos,x2};S.mosse.push(m);
      if(n<0||g.pos>=S.N)return;const c=S.caselle[g.pos];if(!c)return;m.casella=c;
      if(c==='avanti'){m.poi=g.pos=g.oltre=Math.min(S.N,g.pos+2)}
      else if(c==='indietro'){m.poi=g.pos=g.oltre=Math.max(0,g.pos-2)}
      else if(c==='stella')g.doppio=true;
      else if(c==='regalo'){const k=mescola(S.solo||coop?['meta','tempo']:Object.keys(AIUTI),this.r)[0];g.aiuti[k]++;m.dono=k}
      else if(c==='penitenza')S.penit.push({p,testo:this.penitenza()})};
    if(coop){sposta(0,passi[0]);const a=S.g[0],b=S.g[1];b.pos=a.pos;b.oltre=a.oltre;b.doppio=false;if(S.mosse[0])S.mosse[0].insieme=true;S.penit.forEach(x=>x.insieme=true);
      if(S.mosse[0]?.dono)b.aiuti[S.mosse[0].dono]++}
    else S.g.forEach((_,p)=>sposta(p,passi[p]));
    if(S.contro){const da=S.contro.pos,n=[2,1,2][S.giro%3];S.contro.pos=Math.min(S.N,da+n);S.mosse.push({p:'t',da,a:S.contro.pos})}
    const [a,b]=S.g;
    if(S.contro){if(a.pos>=S.N)S.vince='noi';else if(S.contro.pos>=S.N)S.vince='tempo'}
    else if(a.pos>=S.N||b.pos>=S.N){const d=(a.oltre-b.oltre)||(a.ok-b.ok);S.vince=d>0?0:d<0?1:'pari'}
    if(S.vince!==null)S.penit=[];
    S.fase='percorso';this.timer(S.penit.length?0:9000);if(S.penit.length)this.timer(9000)}
  penitenza(){let L=penitenze.filter(x=>!this.usate.has('p:'+x));if(!L.length){penitenze.forEach(x=>this.usate.delete('p:'+x));L=penitenze}const x=L[Math.floor(this.r()*L.length)];this.usate.add('p:'+x);return x}

  _tempo({k}){const S=this.S;if(!S.timer||S.timer.k!==k)return false;
    if(S.fase==='percorso'||S.fase==='esito')return this._avanti();
    if(S.fase==='asta'){const A=S.asta;if(A.sec)return this.ascolta();A.sec=10;A.chi=A.turno;return this.ascolta()}
    if(S.fase==='scelta')return this._scegli({p:S.scelta.chi,cat:S.scelta.cat[0]});
    if(S.fase==='domanda'){const D=S.dom;if(D.tipo==='buzz'){if(D.pren===null){if(Object.keys(D.buzz).length)return this.assegna();return this.svela()}return this._rispondi({p:D.pren,n:D.n,i:-1,ms:0})}
      for(const p of D.chi)D.risp[p]??={i:-1,ms:99999};return this.svela()}
    return false}
  _ancora(){const S=this.S;if(S.fase==='sala')return false;S.fase='sala';S.g=S.g.map(x=>nuovoG(x.id,x.nome,x.pers));S.dom=S.asta=S.esito=S.vince=null;S.solo=false;S.contro=null;this.timer(0)}
}
export const pulisci=L=>(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.t==='string'&&Array.isArray(x.o)&&x.o.length===4&&x.o.every(o=>typeof o==='string'&&o.trim())&&new Set(x.o).size===4).slice(0,30).map(x=>({t:x.t.slice(0,120),o:x.o.map(o=>o.slice(0,40))}));
