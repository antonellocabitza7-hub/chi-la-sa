// Le regole. Gira solo sul telefono di chi crea la partita; gli altri ricevono una copia dello stato.
// Da 2 a 8 giocatori. Regola di fondo: a ogni domanda rispondono sempre tutti, nessuno resta a guardare.
// "capo" è chi si gioca la domanda (ha prenotato, ha vinto l'asta, è stato sfidato): se sbaglia contano le risposte degli altri.
import {pesca,pescaVoiDue,pescaParola,mescola,CATEGORIE,SPECIALI} from './mazzo.js';
import {penitenze} from './testi.js';
import {GIOCHI,introDi} from './giochi.js';

export const MAX=8;
export const MODI=[
 ['misto','Gran percorso','Un po\' di tutto: domande, prenotazioni, aste, disegni e mini giochi.'],
 ['classica','Sfida classica','Rispondete insieme. Ogni risposta giusta vale una casella, la più veloce 2.'],
 ['giochi','Solo giochi','Niente domande: bluff, fiammiferi, bagagliaio, riflessi e altri giochi da fare col dito.'],
 ['vita','Chi resiste?','Solo giochi in cui vince chi resta in gioco più a lungo: lupi, trenino, grandine, palloni… E l\'isola da conquistare.'],
 ['buzz','Prenotati!','Chi prenota per primo e indovina avanza di 2, se sbaglia torna indietro di una. Gli altri che rispondono giusto avanzano di una.'],
 ['asta','Quante note ti bastano?','Solo musica: si rilancia al ribasso sui secondi. Chi vince l\'asta e indovina avanza di 2, di 3 con pochissimi secondi. Se sbaglia, avanzano gli altri.'],
 ['duello','Duello','Scegli tu la categoria per un avversario. Se indovina avanza di 2, se sbaglia avanzi tu di una.'],
 ['mano','Disegna e indovina','Ognuno disegna col dito una parola segreta. Vince il disegno più chiaro.'],
 ['coppia','In squadra','Tutti insieme contro il Tempo: dovete arrivare prima di lui.']];
export const LUNGHEZZE={corta:12,media:20,lunga:30};
export const RILANCI=[10,8,6,5,4,3,2,1];
export const AIUTI={meta:'50 e 50',tempo:'+10 sec',gelo:'Congela'};
export const TEMPO_DISEGNO=60;

const nuovoG=(id,nome,pers=[])=>({id,nome,pers,pos:0,oltre:0,ok:0,no:0,doppio:false,fuori:false,aiuti:{meta:1,tempo:1,gelo:1}});
const altriCat=()=>CATEGORIE.map(c=>c[0]).filter(c=>!SPECIALI.includes(c));

export class Motore{
  constructor({r=Math.random,usate=new Set(),S=null}={}){this.r=r;this.usate=usate;
    this.S=S||{v:0,fase:'sala',k:0,g:[],imp:{modo:'misto',lung:'media',cat:CATEGORIE.map(c=>c[0]),audio:'tutti'},timer:null}}
  timer(ms){const k=++this.S.k;this.S.timer=ms?{k,ms}:null}
  nomi(p){return this.S.g[p]?.nome}
  get tutti(){return this.S.g.map((_,i)=>i)}
  get presenti(){return this.tutti.filter(i=>!this.S.g[i].fuori)}
  dopo(p,L=this.presenti){for(let i=1;i<=this.S.g.length;i++){const x=(p+i)%this.S.g.length;if(L.includes(x))return x}return L[0]??p}
  agisci(a){const f=this['_'+a.t];if(!f)return false;const e=f.call(this,a);if(e!==false){this.S.v++;return true}return false}

  _entra({id,nome,pers=[]}){const {g}=this.S,x=g.find(x=>x.id===id);nome=String(nome||'').trim().slice(0,14)||'Giocatore';pers=pulisci(pers);
    if(g.some(y=>y!==x&&y.nome===nome)){let n=2;const b=nome.slice(0,12);while(g.some(y=>y!==x&&y.nome===`${b} ${n}`))n++;nome=`${b} ${n}`}
    if(x){if(x.nome===nome&&!x.fuori&&JSON.stringify(x.pers)===JSON.stringify(pers))return false;x.nome=nome;x.pers=pers;if(x.fuori)this.rientra(g.indexOf(x));return}
    // in un girone chi arriva tardi parte da dove si trova l'ultimo
    if(this.S.torneo&&g.length<MAX&&!['sala','fine'].includes(this.S.fase)){const x=nuovoG(id,nome,pers);x.pos=x.oltre=Math.min(...g.map(y=>y.pos));g.push(x);this.rientra(g.length-1);return}
    if(g.length>=MAX||this.S.fase!=='sala')return false;g.push(nuovoG(id,nome,pers))}
  _caccia({p}){if(this.S.fase!=='sala'||!(p>0)||!this.S.g[p])return false;this.S.g.splice(p,1)}
  _imposta({imp}){if(this.S.fase!=='sala')return false;Object.assign(this.S.imp,imp)}
  _inizia({solo}){const S=this.S;if(S.fase!=='sala'||(!solo&&S.g.length<2))return false;
    S.g=S.g.slice(0,solo?1:MAX).map(x=>nuovoG(x.id,x.nome,x.pers));S.solo=!!solo;S.modo=solo?'solo':S.imp.modo;S.N=LUNGHEZZE[S.imp.lung]||28;
    S.contro=S.modo==='coppia'||solo?{pos:0}:null;S.giro=0;S.serie=0;S.record=0;S.penit=[];S.mosse=[];S.esito=null;S.dom=null;S.asta=null;S.dis=null;S.gio=null;S.sacco=[];S.coda=[];S.vince=null;
    S.caselle=this.creaCaselle(S.N);S.turno=Math.floor(this.r()*S.g.length);S.fase='percorso';S.avvio=true;this.timer(6000)}
  creaCaselle(N){const C=Array(N+1).fill('');const tipi=this.S.solo?['avanti','altri','regalo','stella']:['avanti','penitenza','altri','regalo','stella','penitenza'];let i=3,t=mescola(tipi,this.r),k=0;
    while(i<N-1){C[i]=t[k++%t.length];i+=2+Math.floor(this.r()*2)}return C}

  // Uno se ne va (o torna). La partita continua se restano almeno in due.
  _fuori({p,v}){const S=this.S,g=S.g[p];if(!g||p===0||g.fuori===!!v||S.fase==='sala')return false;if(v&&this.presenti.length<3)return false;if(v){g.fuori=true;this.senza(p)}else this.rientra(p)}
  // chi torna a domanda aperta può ancora rispondere
  rientra(p){const S=this.S,D=S.dom;S.g[p].fuori=false;if(S.fase==='domanda'&&!D.chi.includes(p)&&D.autore!==p)D.chi.push(p);if(S.fase==='gioco'&&!S.gio.parte&&!S.gio.chi.includes(p))S.gio.chi.push(p)}
  senza(p){const S=this.S,D=S.dom,A=S.asta;
    if(S.fase==='domanda'){if(D.tipo==='buzz'&&D.pren===null){if(Object.keys(D.buzz).length&&this.presenti.every(x=>D.buzz[x]!==undefined))this.assegna()}
      else if(D.chi.includes(p)&&!D.risp[p])this._rispondi({p,n:D.n,i:-1,ms:99999})}
    else if(S.fase==='asta'){A.dentro=A.dentro.filter(x=>x!==p);if(A.chi===p){A.sec=A.chi=null}if(A.dentro.length===1&&A.sec)this.ascolta();else if(A.turno===p){A.turno=this.dopo(p,A.dentro);this.timer(27000)}}
    else if(S.fase==='scelta'){if(S.scelta.chi===p)this._scegli({p,cat:S.scelta.cat[0]});else if(S.scelta.per===p)S.scelta.per=this.dopo(S.scelta.chi)}
    else if(S.fase==='disegno')this.tuttiHannoDisegnato();
    else if(S.fase==='gioco')this.tuttiHannoGiocato()}

  _avanti({k}={}){const S=this.S;if(k!==undefined&&k!==S.k)return false;
    if(S.fase==='percorso'){S.avvio=false;if(S.vince!==null){S.fase='fine';this.timer(0);return}
      if(S.penit.length){S.fase='penitenza';this.timer(0);return}return this.nuovoGiro()}
    if(S.fase==='esito'){this.muovi();return}
    if(S.fase==='penitenza'){S.penit.shift();if(!S.penit.length)return this.nuovoGiro();return}
    return false}

  cat(solite){const c=this.S.imp.cat.filter(c=>!solite||!SPECIALI.includes(c)),L=c.length?c:altriCat();return L[Math.floor(this.r()*L.length)]}
  nuovoGiro(){const S=this.S;S.giro++;S.mosse=[];S.esito=null;
    if(S.coda?.length)return this.mostraDisegno();
    const p=S.turno=this.dopo(S.turno);
    let tipo={classica:'doppia',buzz:'buzz',asta:'asta',duello:'duello',coppia:'coop',solo:'solo',mano:'mano',giochi:'giochi',vita:'giochi'}[S.modo];
    if(S.modo==='misto'){const x=this.r(),ha=c=>S.imp.cat.includes(c);tipo=x<.32?'doppia':x<.46?'buzz':x<.55?(ha('musica')?'asta':'buzz'):x<.63?'duello':x<.7?(ha('voidue')?'voidue':'doppia'):x<.76?(ha('mano')?'mano':'doppia'):ha('giochi')?'giochi':'doppia'}
    if(['solo','coppia'].includes(S.modo)&&S.imp.cat.includes('giochi')&&this.r()<.22)tipo='giochi';
    if(tipo==='asta'){S.fase='asta';S.dom=null;const dentro=[p];while(dentro.length<Math.min(4,this.presenti.length))dentro.push(this.dopo(dentro.at(-1)));S.asta={turno:p,sec:null,chi:null,dentro};this.timer(27000);return}
    if(tipo==='duello'){S.fase='scelta';S.dom=null;let L=S.imp.cat.filter(c=>!SPECIALI.includes(c));if(L.length<2)L=altriCat();S.scelta={chi:p,per:this.dopo(p),cat:mescola(L,this.r).slice(0,4)};this.timer(27000);return}
    let c=['voidue','mano','giochi'].includes(tipo)?tipo:this.cat(!['doppia','coop'].includes(tipo));
    if(c==='giochi')return this.giocate();if(c==='mano')return this.disegnate();
    if(c==='voidue'){const q=pescaVoiDue(S.g[p].nome,S.g[p].pers,this.usate,this.r);return this.apri(tipo==='coop'?'coopvoi':'voidue',q,25,{sogg:p})}
    const q=pesca(c,this.usate,this.r,!!S.solo&&globalThis.navigator?.onLine===false);this.apri(tipo,q,tempoPer(q))}
  apri(tipo,q,tempo,extra={},chi=this.presenti){const S=this.S;S.gio=null;S.fase='domanda';S.dom={n:S.giro,tipo,q,chi,tempo,risp:{},via:{},extra:{},gelo:{},buzz:{},pren:null,capo:null,...extra};this.timer(tempo*1000+3500)}

  _scegli({p,cat}){const S=this.S;if(S.fase!=='scelta'||p!==S.scelta.chi||!S.scelta.cat.includes(cat))return false;const q=pesca(cat,this.usate,this.r);this.apri('duello',q,tempoPer(q),{sfidante:p,capo:S.scelta.per})}
  _rilancia({p,sec}){const S=this.S,A=S.asta;if(S.fase!=='asta'||p!==A.turno||!RILANCI.includes(sec)||(A.sec&&sec>=A.sec))return false;A.sec=sec;A.chi=p;A.turno=this.dopo(p,A.dentro);if(sec===1||A.dentro.length<2)this.ascolta();else this.timer(27000)}
  _sentiamo({p}){const S=this.S,A=S.asta;if(S.fase!=='asta'||p!==A.turno||!A.sec)return false;const poi=this.dopo(p,A.dentro.filter(x=>x!==p));A.dentro=A.dentro.filter(x=>x!==p);if(A.dentro.length<2)this.ascolta();else{A.turno=poi;this.timer(27000)}}
  ascolta(){const A=this.S.asta,q=pesca('musica',this.usate,this.r);this.apri('asta',q,A.sec+15,{sec:A.sec,capo:A.chi})}

  _prenota({p,n,ms}){const S=this.S,D=S.dom;if(S.fase!=='domanda'||D.tipo!=='buzz'||D.n!==n||D.pren!==null||D.buzz[p]!==undefined||!D.chi.includes(p))return false;
    D.buzz[p]=+ms||0;if(D.chi.every(x=>S.g[x].fuori||D.buzz[x]!==undefined))this.assegna();else this.timer(700)}
  assegna(){const D=this.S.dom,L=Object.entries(D.buzz).sort((a,b)=>a[1]-b[1]);D.pren=D.capo=+L[0][0];D.tempo=12;D.fase2=1;this.timer(15500)}

  _rispondi({p,n,i,ms}){const S=this.S,D=S.dom;if(S.fase!=='domanda'||D.n!==n||D.risp[p]||!D.chi.includes(p)||(D.via[p]||[]).includes(i)||!(i>=-1&&i<D.q.opz.length))return false;
    if(D.tipo==='buzz'&&D.pren===null)return false;D.risp[p]={i,ms:+ms||0};
    // quando chi si gioca la domanda ha risposto, gli altri finiscono comunque: chi la sa avanza sempre
    if(D.capo===p){if(i!==D.q.ok){D.sbagliato=true;for(const x of D.chi)if(!D.risp[x]&&i>=0&&!D.via[x])D.via[x]=[i]}
      if(D.tipo==='buzz'&&D.chi.some(x=>!D.risp[x])){D.fase2=2;D.tempo=10;this.timer(13500)}}
    if(D.chi.every(x=>D.risp[x]))this.svela()}

  _aiuto({p,n,k}){const S=this.S,D=S.dom,g=S.g[p];if(S.fase!=='domanda'||D.n!==n||!g||!(g.aiuti[k]>0)||D.risp[p]||!D.chi.includes(p)||!['doppia','duello','solo','coop','asta'].includes(D.tipo))return false;
    if(k==='meta'){if(D.q.opz.length<4||(D.via[p]||[]).length>1)return false;D.via[p]=mescola(D.q.opz.map((_,i)=>i).filter(i=>i!==D.q.ok),this.r).slice(0,2)}
    else if(k==='tempo'){if(D.extra[p])return false;D.extra[p]=10;this.timer((D.tempo+10)*1000+3500)}
    else if(k==='gelo'){const L=D.chi.filter(x=>x!==p&&!D.risp[x]&&!D.gelo[x]);if(D.tipo!=='doppia'||!L.length)return false;for(const x of L)D.gelo[x]=p+1}
    else return false;
    g.aiuti[k]--}

  // ---- mini giochi: stessa prova per tutti, una o due parti
  giocate(){const S=this.S,solo=!!S.solo,adatti=Object.keys(GIOCHI).filter(k=>solo?GIOCHI[k].solo:S.modo==='vita'?GIOCHI[k].vita:S.modo!=='coppia'||!GIOCHI[k].gara);S.sacco=(S.sacco||[]).filter(k=>adatti.includes(k));if(!S.sacco.length)S.sacco=mescola(adatti,this.r);const tipo=S.sacco.pop(),g=GIOCHI[tipo];
    S.dom=null;S.fase='gioco';S.gio={n:S.giro,tipo,parte:0,chi:this.presenti,fatti:{},rif:{},tempo:g.tempo,...g.crea({r:this.r,usate:this.usate,chi:this.presenti})};this.timer((g.tempo+introDi(tipo))*1000+4000)}
  _gioca({p,n,parte,ms,x}){const S=this.S,G=S.gio;if(S.fase!=='gioco'||G.n!==n||G.parte!==parte||!G.chi.includes(p)||G.fatti[p])return false;const y=GIOCHI[G.tipo].accetta(G,p,x&&typeof x==='object'?x:{});if(y.no){G.rif[p]=(G.rif[p]||0)+1;return}G.fatti[p]={...y,ms:+ms||0};this.tuttiHannoGiocato()}
  tuttiHannoGiocato(forza){const S=this.S,G=S.gio,g=GIOCHI[G.tipo],nomi=S.g.map(x=>x.nome),aspetta=G.chi.filter(p=>!G.fatti[p]);if(!forza&&aspetta.some(p=>!S.g[p].fuori&&!(G.parte&&G.dubbi&&G.dubbi.length===1&&G.dubbi[0]===p)))return;
    for(const p of aspetta){const y=g.accetta(G,p,{});G.fatti[p]={...(y.no?{}:y),ms:999999}}
    if((!G.parte||g.turni)&&g.dopo?.(G,{r:this.r,nomi})){G.parte++;G.prima=G.fatti;G.fatti={};G.tempo=g.tempo2;this.timer(g.tempo2*1000+4000);return}
    const{testo,passi,buoni}=g.risolvi(G,nomi),k=buoni.length;for(const p of buoni)S.g[p].ok++;
    if(S.modo==='coppia')passi.fill(squadra(k,G.chi.length));S.esito={testo,passi};S.fase='esito';this.timer(16000)}

  // ---- disegno col dito
  disegnate(){const S=this.S,par={};S.dom=S.gio=null;const gia=[];for(const p of this.presenti){const x=pescaParola(this.usate,this.r,gia);gia.push(x.t);par[p]=x}
    S.fase='disegno';S.dis={n:S.giro,par,fatti:{},esiti:{}};this.timer(TEMPO_DISEGNO*1000+9000)}
  _disegna({p,n,tr}){const S=this.S;if(S.fase!=='disegno'||S.dis.n!==n||!S.dis.par[p]||S.dis.fatti[p])return false;S.dis.fatti[p]=pulisciTratti(tr);this.tuttiHannoDisegnato()}
  tuttiHannoDisegnato(forza){const S=this.S,d=S.dis;if(!forza&&!this.presenti.every(p=>d.fatti[p]||!d.par[p]))return;
    S.coda=mescola(this.tutti.filter(p=>d.fatti[p]?.length),this.r);if(!S.coda.length)return this.nuovoGiro();S.giro++;this.mostraDisegno()}
  mostraDisegno(){const S=this.S,p=S.coda.shift(),x=S.dis.par[p],opz=mescola([x.t,...x.no],this.r);
    this.apri('disegno',{id:'z:'+x.t,cat:'mano',tipo:'disegno',testo:`Cosa ha disegnato ${this.nomi(p)}?`,tratti:S.dis.fatti[p],opz,ok:opz.indexOf(x.t)},this.presenti.length>4?15:25,{autore:p},this.presenti.filter(x=>x!==p))}

  svela(){const S=this.S,D=S.dom,{q,risp:R,chi}=D,g=S.g,passi=g.map(()=>0),ok=p=>R[p]?.i>=0&&R[p].i===q.ok,n=x=>this.nomi(x);let testo='';
    const conta=p=>{if(ok(p))g[p].ok++;else if(R[p]?.i>=0||D.capo===null||D.capo===p)g[p].no++},v=chi.filter(ok).sort((a,b)=>R[a].ms-R[b].ms),c=D.capo;
        if(D.tipo==='doppia'){chi.forEach(conta);v.forEach((p,i)=>passi[p]=i?1:2);testo=v.length===chi.length?`Giusto ${chi.length===2?'tutti e due':'tutti'}! ${n(v[0])} più veloce.`:v.length>1?`${v.length} giuste! ${n(v[0])} più veloce.`:v.length?`Punto a ${n(v[0])}!`:'Nessuno la sapeva.'}
    else if(['buzz','asta','duello'].includes(D.tipo)){
      if(c===null)testo='Nessuno si è prenotato.';
      else{chi.forEach(p=>{if(R[p])conta(p)});const s=`${D.sec} second${D.sec===1?'o':'i'}`;
        if(ok(c)){passi[c]=D.tipo==='asta'&&D.sec<=3?3:2;v.forEach(p=>{if(p!==c)passi[p]=1});testo=D.tipo==='buzz'?`${n(c)} la sapeva!`:D.tipo==='asta'?`${n(c)} ce l'ha fatta con ${s}!`:`${n(c)} non si fa fregare!`}
        else{v.forEach(p=>passi[p]=D.tipo==='asta'?2:1);if(D.tipo==='buzz')passi[c]=-1;if(D.tipo==='duello'&&!g[D.sfidante].fuori)passi[D.sfidante]+=1;if(D.tipo==='asta')chi.forEach(p=>{if(p!==c&&!passi[p])passi[p]=1});
          testo=v.length?`${n(c)} no, ma ${n(v[0])} sì!`:D.tipo==='asta'?`${s} non sono bastati.`:D.tipo==='duello'?`${n(D.sfidante)} ha scelto bene la categoria.`:'Sbagliata!'}}}
    else if(D.tipo==='voidue'||D.tipo==='coopvoi'){const s=D.sogg,a=R[s]?.i??-1;q.ok=a;const w=a<0?[]:chi.filter(p=>p!==s&&R[p]?.i===a),t=chi.length-1;
      if(w.length){testo=`${w.map(n).join(w.length===2?' e ':', ')} ${w.length>1?'conoscono':'conosce'} bene ${n(s)}!`;if(D.tipo==='voidue'){w.forEach(p=>passi[p]=2);passi[s]=1}else passi.fill(squadra(w.length,t))}else testo=a<0?`${n(s)} non ha risposto.`:`Sorpresa: ${n(s)} dice "${q.opz[a]}".`}
    else if(D.tipo==='disegno'){chi.forEach(conta);const a=D.autore,E=S.dis.esiti;E[a]={n:v.length,ms:v.reduce((s,p)=>s+R[p].ms,0)};
      if(S.modo==='coppia'){passi.fill(v.length?1:0);testo=v.length?'Disegno capito!':`Era: ${q.opz[q.ok]}.`}
      else{v.forEach(p=>passi[p]=1);if(v.length)passi[a]=1;testo=v.length?`${v.length===chi.length&&chi.length>1?'Capito da tutti':`${v.map(n).join(', ')} ha${v.length>1?'nno':''} capito`}!`:'Non si capiva proprio!';
        if(!S.coda.length&&Object.keys(E).length>1){const L=Object.entries(E).filter(x=>x[1].n).sort((x,y)=>y[1].n-x[1].n||x[1].ms-y[1].ms);if(L.length){const w=+L[0][0];passi[w]+=1;testo+=` Il disegno più chiaro è di ${n(w)}: una casella in più.`}}}}
    else if(D.tipo==='coop'){chi.forEach(conta);const k=v.length;passi.fill(squadra(k,chi.length));testo=k===0?'Il Tempo ringrazia.':k===chi.length?`${k===2?'Tutti e due':'Tutti'}! Due caselle.`:k===1?'Una giusta: avanti piano.':`${k} giuste su ${chi.length}.`}
    else if(D.tipo==='solo'){conta(0);if(ok(0)){passi[0]=R[0].ms<6000?2:1;S.serie++;S.record=Math.max(S.record,S.serie);testo=S.serie>2?`${S.serie} di fila!`:'Giusta!'}else{S.serie=0;testo='Sbagliata.'}}
    S.esito={testo,passi};S.fase='esito';this.timer(D.tipo==='disegno'?12000:9000)}

  muovi(){const S=this.S,{passi}=S.esito,coop=S.modo==='coppia',spinte=[];S.mosse=[];S.penit=[];
    const sposta=(p,n)=>{const g=S.g[p];if(!n)return;let x2=false;if(n>0&&g.doppio){n++;g.doppio=false;x2=true}
      const da=g.pos;g.oltre=Math.max(0,da+n);g.pos=Math.min(S.N,g.oltre);const m={p,da,a:g.pos,x2};S.mosse.push(m);
      if(n<0||g.pos>=S.N)return;const c=S.caselle[g.pos];if(!c)return;m.casella=c;
      if(c==='avanti'){m.poi=g.pos=g.oltre=Math.min(S.N,g.pos+1)}
      else if(c==='altri')spinte.push(p)
      else if(c==='stella')g.doppio=true;
      else if(c==='regalo'){const k=mescola(S.solo||coop?['meta','tempo']:Object.keys(AIUTI),this.r)[0];g.aiuti[k]++;m.dono=k}
      else if(c==='penitenza')S.penit.push({p,testo:this.penitenza()})};
    if(coop){sposta(0,passi[0]);const a=S.g[0],m=S.mosse[0];for(const b of S.g.slice(1)){b.pos=a.pos;b.oltre=a.oltre;b.doppio=false;if(m?.dono)b.aiuti[m.dono]++}if(m)m.insieme=true;S.penit.forEach(x=>x.insieme=true)}
    else S.g.forEach((x,p)=>x.fuori||sposta(p,passi[p]));
    if(S.contro){const da=S.contro.pos,n=[1,1,2][S.giro%3];S.contro.pos=Math.min(S.N,da+n+spinte.length);S.mosse.push({p:'t',da,a:S.contro.pos})}
    // la casella che fa avanzare gli altri: una casella a testa, senza altri effetti
    else for(const p of spinte)S.g.forEach((g,q)=>{if(q===p||g.fuori||g.pos>=S.N)return;const da=g.pos;g.pos=g.oltre=da+1;S.mosse.push({p:q,da,a:g.pos,spinta:true})});
    if(S.contro){if(S.g[0].pos>=S.N)S.vince='noi';else if(S.contro.pos>=S.N)S.vince='tempo'}
    else{const L=this.tutti.filter(p=>S.g[p].pos>=S.N).sort((a,b)=>S.g[b].oltre-S.g[a].oltre||S.g[b].ok-S.g[a].ok||S.g[a].no-S.g[b].no);
      if(L.length)S.vince=!S.torneo&&L.length>1&&S.g[L[0]].oltre===S.g[L[1]].oltre&&S.g[L[0]].ok===S.g[L[1]].ok?'pari':L[0]}
    if(S.vince!==null){S.penit=[];S.coda=[]}
    S.fase='percorso';this.timer(9000)}
  penitenza(){let L=penitenze.filter(x=>!this.usate.has('p:'+x));if(!L.length){penitenze.forEach(x=>this.usate.delete('p:'+x));L=penitenze}const x=L[Math.floor(this.r()*L.length)];this.usate.add('p:'+x);return x}

  _tempo({k}){const S=this.S;if(!S.timer||S.timer.k!==k)return false;
    if(S.fase==='percorso'||S.fase==='esito')return this._avanti();
    if(S.fase==='asta'){const A=S.asta;if(A.sec)return this._sentiamo({p:A.turno});A.sec=10;A.chi=A.turno;return this.ascolta()}
    if(S.fase==='scelta')return this._scegli({p:S.scelta.chi,cat:S.scelta.cat[0]});
    if(S.fase==='disegno')return this.tuttiHannoDisegnato(true);
    if(S.fase==='gioco')return this.tuttiHannoGiocato(true);
    if(S.fase==='domanda'){const D=S.dom;if(D.tipo==='buzz'&&D.pren===null){if(Object.keys(D.buzz).length)return this.assegna();return this.svela()}
      if(D.tipo==='buzz'&&!D.risp[D.capo])return this._rispondi({p:D.capo,n:D.n,i:-1,ms:99999});
      for(const p of D.chi)D.risp[p]??={i:-1,ms:99999};return this.svela()}
    return false}
  _ancora(){const S=this.S;if(S.fase==='sala')return false;S.fase='sala';S.g=S.g.map(x=>nuovoG(x.id,x.nome,x.pers));S.dom=S.asta=S.esito=S.vince=S.dis=S.gio=null;S.coda=[];S.solo=false;S.contro=null;this.timer(0)}
}
const squadra=(k,t)=>k===0?0:k>=t*.75?2:1;
const tempoPer=q=>q.tipo==='musica'?25:q.opz.length<4?15:20;
export const pulisci=L=>(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.t==='string'&&Array.isArray(x.o)&&x.o.length===4&&x.o.every(o=>typeof o==='string'&&o.trim())&&new Set(x.o).size===4).slice(0,30).map(x=>({t:x.t.slice(0,120),o:x.o.map(o=>o.slice(0,40))}));
// Un disegno: tratti [colore,x,y,x,y...] su un foglio 300 x 300
export function pulisciTratti(L){let n=0;const o=[];for(const t of Array.isArray(L)?L:[]){if(!Array.isArray(t)||t.length<3)continue;const x=t.slice(0,Math.max(0,3200-n)).map(v=>Math.max(0,Math.min(300,Math.round(+v)||0)));if(x.length<3)break;if(x.length%2===0)x.pop();x[0]=Math.min(5,x[0]);n+=x.length;o.push(x)}return o}
