// Schermate dei giochi di giochi-vita.js. Il campo è una tela 300 x 320; le regole girano in SIM a 60 passi al secondo.
import {SIM,AW,AH,OL,OA,dove,MC,MR,SX,ST,VX,CW,TC,TR,GY,PY,PR,IL,TURNI,terre,puntiIsola,rinforzi,raggiungibili} from './giochi-vita.js';
const $=s=>document.querySelector(s),INK='#12203f';
const punti=t=>{const p=$('#punti');if(p&&p.textContent!==t)p.textContent=t};
const virgola=n=>(n/10).toFixed(1).replace('.',',');
let arena=null;globalThis.__arena=()=>arena?.st; // per le prove automatiche

// ---- figure: disegnate in svg, poi tenute pronte come immagini
const FIG={};
function figura(nome,vb,dentro){if(FIG[nome]!==undefined||typeof Image==='undefined')return;FIG[nome]=null;const[,,w,h]=vb.split(' ').map(Number),i=new Image();
  i.onload=()=>{const c=document.createElement('canvas');c.width=w*3;c.height=h*3;c.getContext('2d').drawImage(i,0,0,c.width,c.height);FIG[nome]=c};i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${h*3}" viewBox="${vb}"><g stroke="${INK}" stroke-width="2.500" fill="none" stroke-linecap="round" stroke-linejoin="round">${dentro}</g></svg>`)}
function metti(c,nome,x,y,w,{a=0,s=1}={}){const f=FIG[nome];if(!f)return;const h=w*f.height/f.width;c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1)c.scale(s,1);c.drawImage(f,-w/2,-h/2,w,h);c.restore()}
const corpo=(z1,z2)=>`<path d="M-24 6L${-24+z1} 27M-14 8L${-14-z1} 27M12 8L${12+z2} 27M21 6L${21-z2} 27" stroke-width="7"/><path d="M-24 6L${-24+z1} 26M-14 8L${-14-z1} 26M12 8L${12+z2} 26M21 6L${21-z2} 26" stroke="#8d97ab" stroke-width="3.500"/><path d="M-29-4Q-39 0-37 12"/><ellipse cx="-2" cy="-1" rx="28" ry="13.500" fill="#a9b3c6"/><path d="M14-6L24-24 38-16 28 4z" fill="#a9b3c6"/><path d="M26-26C20-40 24-46 28-44 34-41 34-32 33-27M33-25C32-40 38-44 41-41 45-37 41-29 38-24" fill="#8d97ab"/><path d="M22-24Q24-32 36-29L50-20Q55-14 49-9 42-5 33-11 23-14 22-24z" fill="#a9b3c6"/><path d="M43-24L50-20Q55-14 49-9 44-7 40-9z" fill="#eef1f7"/><path d="M12-8Q16-22 23-27" stroke-width="5"/><circle cx="35" cy="-20" r="2.600" fill="${INK}" stroke="none"/><circle cx="49" cy="-15" r="1.300" fill="${INK}" stroke="none"/>`;
const ala=su=>`<path d="M-30 4L-52 12M-30 8L-50 18" stroke="#ff8fb0" stroke-width="4"/><ellipse cx="-12" cy="2" rx="21" ry="12" fill="#ff9dbd"/><path d="M4-3C18-8 8-22 22-25 34-27 36-16 30-11" stroke="${INK}" stroke-width="10"/><path d="M4-3C18-8 8-22 22-25 34-27 36-16 30-11" stroke="#ff9dbd" stroke-width="5.500"/><path d="M25-21Q36-25 37-15 36-5 31-3 33-11 26-13z" fill="#fff"/><path d="M36-11Q36-5 31-3L33-10z" fill="${INK}"/><circle cx="29" cy="-18" r="1.800" fill="${INK}" stroke="none"/>${su?'<path d="M-4 0C-8-22-26-30-36-28-34-14-26-2-16 4z" fill="#ff6f9f"/><path d="M-36-28L-26-18" />':'<path d="M-4 0C-6 18-22 28-32 27-32 14-26 2-16-2z" fill="#ff6f9f"/><path d="M-32 27L-24 17"/>'}`;
function prepara(faccia){if(FIG.asinello!==undefined)return;const netta=n=>faccia(n).replace(/^<svg[^>]*>|<\/svg>$/g,'');
  figura('asinello','-40 -42 80 80',netta('asinello'));figura('lupo','-40 -42 80 80',netta('lupo'));
  figura('carota','-20 -24 40 46','<path d="M-3-8Q-10-18-14-14M0-8Q0-20 4-19M3-8Q12-16 14-11" stroke="#1f9d59" stroke-width="5"/><path d="M-9-7Q0-13 9-7 7 8 0 18-7 8-9-7z" fill="#ff9d3c"/><path d="M-5-2h5M0 5h4" stroke-width="1.800"/>');
  figura('campana','-22 -24 44 48','<path d="M-5-14V-20H5V-14"/><path d="M-10-14H10L15 12H-15z" fill="#ffd23f"/><path d="M-13 4H13" stroke="#c79a00"/><circle cy="16" r="4.500" fill="#c79a6b"/>');
  figura('cuore','-15 -14 30 28','<path d="M0 11C-22-4-10-16 0-5 10-16 22-4 0 11z" fill="#ff5d5d"/>');
  figura('corre0','-45 -48 104 80',corpo(9,9));figura('corre1','-45 -48 104 80',corpo(-5,-5));figura('corre2','-45 -48 104 80',corpo(14,-12));
  figura('fico','-20 -52 40 56','<ellipse cy="-13" rx="11" ry="14" fill="#4fb06d"/><ellipse cx="-9" cy="-32" rx="8" ry="11" transform="rotate(-22 -9 -32)" fill="#5cc47c"/><ellipse cx="9" cy="-33" rx="8" ry="12" transform="rotate(20 9 -33)" fill="#4fb06d"/><circle cx="-13" cy="-44" r="3.500" fill="#e5342b"/><circle cx="14" cy="-46" r="3.500" fill="#ff9d3c"/><circle cx="5" cy="-47" r="3" fill="#e5342b"/><path d="M-3-16v4M4-12v4M-10-33v3M9-35v3" stroke-width="1.800"/>');
  figura('vola0','-58 -40 104 74',ala(1));figura('vola1','-58 -40 104 74',ala(0));
  figura('stazione','-24 -26 48 48','<path d="M-16-4H16V18H-16z" fill="#fff6dd"/><path d="M-21-3L0-21 21-3z" fill="#ff6b57"/><path d="M-5 18V6H5V18z" fill="#1660d6"/><circle cy="-9" r="4" fill="#fff"/><path d="M0-11V-9H2" stroke-width="1.500"/>');
  figura('ombrello','-34 -36 68 68','<path d="M0-26V18Q0 27 8 27 14 27 14 20" stroke-width="4"/><path d="M-30-2C-30-36 30-36 30-2 24-9 15-9 10-2 6-9-6-9-10-2-15-9-24-9-30-2z" fill="#b98cff"/><path d="M-10-2Q-10-20 0-27 10-20 10-2"/>');
  figura('palla','-16 -16 32 32',`<circle r="13.500" fill="#fff"/><path d="M0-6L6-1 4 6H-4L-6-1z" fill="${INK}"/><path d="M0-6V-13M6-1L12-4M4 6L8 11M-4 6L-8 11M-6-1L-12-4" stroke-width="2"/>`)}

const tondo=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const scritta=(c,t,x,y,px,col='#fff',al='center')=>{c.font=`${px}px Lilita,Impact,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=px/4;c.strokeStyle=INK;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)};
const pieno=(c,col)=>{c.fillStyle=col;c.fillRect(0,0,AW,AH)};
const bordo=(c,w=2.5)=>{c.strokeStyle=INK;c.lineWidth=w;c.stroke()};
const pulsa=st=>st.inv>0&&Math.floor(st.inv*9)%2===0; // lampeggia dopo un colpo
const ROCCE=['#a89c8a','#958a79','#b7ab98','#c4b79f','#7c6a55'];
const OX=6,OY=29,OK=36,GC=27,GX=12,GY0=11,TK=25,TY=10;
const nuvola=(c,x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.rect(x,-10,w,y+10-h);c.fill();c.beginPath();for(let i=0;i<4;i++)c.arc(x+w*(i+.5)/4,y-h*.9-(i%2?0:3),w/6.2,0,7);c.fill()};

const DISEGNA={
 lupi(c,st,{col}){pieno(c,'#dff3c4');for(let i=0;i<OL*OA;i++)if((i%OL+Math.floor(i/OL))%2){c.fillStyle='#d3ecb2';c.fillRect(OX+i%OL*OK,OY+Math.floor(i/OL)*OK,OK,OK)}
  c.lineCap='round';for(const[w,k]of[[8,INK],[5,'#3c9a55']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<OL*OA;i++){const x=OX+i%OL*OK,y=OY+Math.floor(i/OL)*OK;if(!(st.M[i]&1)){c.moveTo(x,y);c.lineTo(x+OK,y)}if(!(st.M[i]&8)){c.moveTo(x,y);c.lineTo(x,y+OK)}if(Math.floor(i/OL)===OA-1){c.moveTo(x,y+OK);c.lineTo(x+OK,y+OK)}if(i%OL===OL-1){c.moveTo(x+OK,y);c.lineTo(x+OK,y+OK)}}c.stroke()}
  const P=([x,y])=>[OX+(x+.5)*OK,OY+(y+.5)*OK],cella=i=>P([i%OL,Math.floor(i/OL)]);for(const k of st.car)metti(c,'carota',...cella(k),22);if(st.camp!==null)metti(c,'campana',...cella(st.camp),28,{a:Math.sin(st.t*9)*.25});
  const[x,y]=P(dove(st.io));if(!pulsa(st))metti(c,'asinello',x,y,35);for(const l of st.L){c.globalAlpha=st.paura>0?(st.paura<1.2&&Math.floor(st.paura*8)%2?.9:.45):1;metti(c,'lupo',...P(dove(l)),35)}c.globalAlpha=1;
  tondo(c,120,6,172,13,6);c.fillStyle='#fff';c.fill();c.save();c.clip();c.fillStyle=st.en<.3?'#ff5d5d':'#ff9d3c';c.fillRect(120,6,172*st.en,13);c.restore();tondo(c,120,6,172,13,6);bordo(c,2);metti(c,'carota',108,12,17)},
 muretto(c,st){pieno(c,'#9fe0ff');c.fillStyle='#fff';tondo(c,GX-5,GY0-5,MC*GC+10,MR*GC+10,10);c.fill();bordo(c);
  const sasso=(i,j,k,x=GX,y=GY0,a=1)=>{c.globalAlpha=a;tondo(c,x+i*GC+1.5,y+j*GC+1.5,GC-3,GC-3,7);c.fillStyle=ROCCE[k-1];c.fill();bordo(c,2);c.fillStyle='#ffffff38';tondo(c,x+i*GC+5,y+j*GC+5,GC*.45,4,2);c.fill();c.globalAlpha=1};
  c.fillStyle='#eef3fb';for(let i=1;i<MC;i+=2)c.fillRect(GX+i*GC,GY0,GC,MR*GC);st.B.forEach((R,j)=>R.forEach((v,i)=>{if(v)sasso(i,j,v)}));
  const p=st.p;if(!st.finito){let y=p.y;while(SIM.muretto.sta(st,p.F,p.x,y+1))y++;if(y>p.y)for(const[a,b]of p.F)sasso(a+p.x,b+y,p.c,GX,GY0,.22)}for(const[a,b]of p.F)if(b+p.y>=0)sasso(a+p.x,b+p.y,p.c);
  scritta(c,'Dopo',252,24,17);for(const[a,b]of st.dopo.F)sasso(a,b,st.dopo.c,252-GC*(Math.max(...st.dopo.F.map(q=>q[0]))+1)/2,42);scritta(c,String(st.righe),252,140,38,'#ffd23f');scritta(c,st.righe===1?'fila':'file',252,168,16);
  const r=Math.max(0,Math.min(1,st.ter/8));scritta(c,'Terra',252,218,16,st.ter<1.6&&Math.floor(st.t*8)%2?'#ff8f80':'#fff');c.fillStyle='#fff';tondo(c,214,234,76,13,6);c.fill();c.save();c.clip();c.fillStyle='#c77b3a';c.fillRect(214,234,76*(1-r),13);c.restore();tondo(c,214,234,76,13,6);bordo(c,2)},
 salta(c,st){pieno(c,'#9fe0ff');c.fillStyle='#ffe9a8';c.beginPath();c.arc(244,56,24,0,7);c.fill();const colli=(p,y,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,AH);for(let x=0;x<=AW;x+=10)c.lineTo(x,y-Math.sin((x+st.km*p)/47)*h-Math.sin((x+st.km*p)/21)*h*.35);c.lineTo(AW,AH);c.fill()};colli(.12,196,22,'#8fcf9a');colli(.3,232,13,'#6fc07f');
  c.fillStyle='#d9b27a';c.fillRect(0,ST,AW,AH-ST);c.fillStyle=INK;c.fillRect(0,ST-1,AW,2.5);c.fillStyle='#c39a61';for(let i=0;i<8;i++){const x=((i*47-st.km)%376+376)%376-30;c.fillRect(x,ST+14+i%3*11,20,4)}
  for(const o of st.O){if(o.k===1)metti(c,'fico',o.x+o.w/2,ST-o.h/2-3,38);else for(let i=0;i<Math.round(o.w/13);i++)for(let j=0;j<2;j++){const l=o.w/Math.round(o.w/13);tondo(c,o.x+i*l,ST-(j+1)*13,l-1,12.5,4);c.fillStyle=ROCCE[(i+j)%4];c.fill();bordo(c,2)}}
  const f=st.y>0?'corre2':Math.floor(st.km/26)%2?'corre0':'corre1';if(!pulsa(st))metti(c,f,SX+2,ST-22-st.y,66,{a:st.y>0?-Math.max(-.25,Math.min(.25,st.vy/1700)):0})},
 vola(c,st){pieno(c,'#ffd9c2');c.fillStyle='#fff3c9';c.beginPath();c.arc(226,90,34,0,7);c.fill();c.fillStyle='#f0b7a6';c.beginPath();c.moveTo(0,AH);for(let x=0;x<=AW;x+=10)c.lineTo(x,236-Math.abs(Math.sin((x+st.km*.15)/70))*40);c.lineTo(AW,AH);c.fill();
  for(const o of st.O){const su=o.g-o.a/2,giu=o.g+o.a/2;nuvola(c,o.x-3,su+3,CW+6,14,INK);nuvola(c,o.x,su,CW,14,'#7d88a6');c.lineCap='round';for(let i=0;i<5;i++){const x=o.x+5+i*(CW-10)/4,y=giu+(i%2?7:0);for(const[w,k]of[[8,INK],[4.5,'#5fa653']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,AH);c.lineTo(x,y+10);c.stroke()}for(const[w,k]of[[11,INK],[7,'#9a5b2c']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y+5.5);c.lineTo(x,y+17);c.stroke()}}}
  c.fillStyle='#58b7dd';c.fillRect(0,AH-28,AW,28);c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();for(let i=0;i<7;i++){const x=((i*50-st.km)%350+350)%350-25;c.moveTo(x,AH-16+i%2*7);c.quadraticCurveTo(x+9,AH-21+i%2*7,x+18,AH-16+i%2*7)}c.stroke();
  if(!pulsa(st))metti(c,st.vy<-40?'vola1':'vola0',VX-2,st.y,58,{a:Math.max(-.4,Math.min(.6,st.vy/620))})},
 trenino(c,st){pieno(c,'#cfeab0');c.fillStyle='#c2e09f';for(let i=0;i<TC*TR;i++)if((i+Math.floor(i/TC))%2)c.fillRect(i%TC*TK,TY+Math.floor(i/TC)*TK,TK,TK);c.strokeStyle=INK;c.lineWidth=5;c.strokeRect(2,TY,AW-4,TR*TK);c.strokeStyle='#a5703f';c.lineWidth=2.5;c.strokeRect(2,TY,AW-4,TR*TK);
  const m=([a,b])=>[(a+.5)*TK,TY+(b+.5)*TK];metti(c,'stazione',...m(st.s),34);if(pulsa(st))return;const V=['#ff6b57','#ffd23f','#5aa9ff','#ff9dbd'];c.strokeStyle=INK;c.lineWidth=7;c.beginPath();st.T.forEach((q,i)=>i?c.lineTo(...m(q)):c.moveTo(...m(q)));c.stroke();
  for(let i=st.T.length-1;i>=0;i--){const[x,y]=m(st.T[i]);if(i){tondo(c,x-9.5,y-9.5,19,19,5);c.fillStyle=V[i%4];c.fill();bordo(c,2.2);c.fillStyle='#ffffff66';c.fillRect(x-5,y-5,10,4)}else{c.save();c.translate(x,y);c.rotate((st.d-1)*Math.PI/2);tondo(c,-12,-10.5,24,21,5);c.fillStyle='#1f9d59';c.fill();bordo(c);c.fillStyle=INK;c.beginPath();c.arc(4,0,4.5,0,7);c.fill();c.fillStyle='#ffd23f';for(const k of[-6,6]){c.beginPath();c.arc(11,k,3,0,7);c.fill()}c.fillStyle='#eafff2';tondo(c,-9,-7,7,14,2);c.fill();c.restore()}}},
 grandine(c,st){pieno(c,'#8fa4c9');c.fillStyle='#6d80a8';for(const[x,y,r]of[[30,0,38],[95,-8,42],[165,-4,40],[235,-9,44],[290,2,34]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.fillStyle='#7ccf7f';c.fillRect(0,GY+17,AW,AH);c.fillStyle=INK;c.fillRect(0,GY+16,AW,2.5);
  for(const o of st.C){if(o.o){metti(c,'ombrello',o.x,o.y,34,{a:Math.sin(st.t*4)*.2});continue}c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.fillStyle='#eaf6ff';c.fill();bordo(c,2.2);c.beginPath();c.arc(o.x-o.r*.3,o.y-o.r*.3,o.r*.28,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#ffffff77';c.lineWidth=2;c.beginPath();c.moveTo(o.x,o.y-o.r-4);c.lineTo(o.x,o.y-o.r-4-o.v*.06);c.stroke()}
  if(!pulsa(st))metti(c,'asinello',st.x,GY-2,46);if(st.omb>0&&(st.omb>1||Math.floor(st.omb*8)%2))metti(c,'ombrello',st.x+4,GY-34,74)},
 palloni(c,st,{col}){pieno(c,'#bfe8ff');c.fillStyle='#ffe9a8';c.fillRect(0,PY+12,AW,AH);c.fillStyle='#fff';for(const[x,y]of[[50,60],[220,110],[120,170]]){c.beginPath();c.arc(x,y,15,0,7);c.arc(x+17,y-6,19,0,7);c.arc(x+37,y,14,0,7);c.fill()}
  const l=SIM.palloni.largo(st);c.lineCap='round';if(!pulsa(st)){tondo(c,st.x-l/2,PY-4,l,13,6);c.fillStyle=col;c.fill();bordo(c);c.fillStyle='#ffffff77';for(let i=0;i<3;i++)c.fillRect(st.x-l/2+l*(i*2+1)/7,PY-2.5,l/7,10)}
  st.P.forEach((p,i)=>metti(c,'palla',p.x,p.y,PR*2.5,{a:st.t*(i%2?-3:3)*(p.dx>0?1:-1)}))}
};

// ---- comandi: dito o tastiera
const LATO=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
const qui=ev=>{const r=$('.arena canvas')?.getBoundingClientRect();return r?[(ev.clientX-r.x)*AW/r.width,(ev.clientY-r.y)*AH/r.height]:[0,0]};
const striscia={giu(st,S,d,p){d.da=p},mosso(st,S,d,p){const a=p[0]-d.da[0],b=p[1]-d.da[1];if(Math.hypot(a,b)<15)return;S.gira(st,LATO(a,b));d.da=p}},traina={giu(st,S,d,p){d.da=p[0];d.x=st.meta??st.x},mosso(st,S,d,p){S.vai(st,d.x+(p[0]-d.da)*1.25);if(p[0]!==d.da){const v=st.meta??st.x;if(Math.abs(v-(d.x+(p[0]-d.da)*1.25))>.5){d.x=v;d.da=p[0]}}}};
const DITO={lupi:striscia,trenino:striscia,grandine:traina,palloni:traina,salta:{giu:(st,S)=>S.su(st),su:(st,S)=>S.lascia(st)},vola:{giu:(st,S)=>S.su(st)},
 muretto:{giu(st,S,d,p){Object.assign(d,{da:p,inizio:p,t:Date.now(),mosso:0,p:st.p})},mosso(st,S,d,p){if(d.fine)return;const a=p[0]-d.da[0],b=p[1]-d.inizio[1];if(b>46&&b>2*Math.abs(p[0]-d.inizio[0])&&!d.mosso){d.fine=1;if(d.p===st.p)S.giu(st);return}for(let k=Math.trunc(a/GC);k;k-=Math.sign(k)){S.sposta(st,Math.sign(k));d.da[0]+=Math.sign(k)*GC;d.mosso=1}},su(st,S,d){if(!d.fine&&!d.mosso&&Date.now()-d.t<350)S.gira(st)}}};
const TASTI={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,' ':4};
if(typeof document!=='undefined'){document.addEventListener('keydown',ev=>{const k=TASTI[ev.key];if(k===undefined||!arena||!$('.arena')||arena.st.finito)return;const{st,S,tipo}=arena;ev.preventDefault();
  if(tipo==='lupi'||tipo==='trenino'){if(k<4)S.gira(st,k)}else if(tipo==='salta'||tipo==='vola'){if(!ev.repeat&&(k===0||k===4))S.su(st)}else if(tipo==='muretto')k===0?S.gira(st):k===1?S.sposta(st,1):k===3?S.sposta(st,-1):k===4||!ev.repeat?S.giu(st):0;else if(k===1||k===3)S.vai(st,(st.meta??st.x)+(k===1?34:-34))});
 document.addEventListener('keyup',ev=>{if(arena?.tipo==='salta'&&TASTI[ev.key]!==undefined)arena.S.lascia(arena.st)})}

// ---- il giro dell'animazione: fa avanzare le regole, suona e disegna. Se il telefono si è addormentato il tempo perso non conta
function gira(x){const{gi,g,C,D,p}=x;if(gi.gira)return;gi.gira=1;const k=gi.k,S=SIM[g.tipo],st=gi.st;arena={st,S,tipo:g.tipo};
  requestAnimationFrame(function f(){const tela=$('.arena canvas');if(gi.k!==k||x.chiave()!==k||!tela||x.consegnato()){gi.gira=0;return}
   const t=x.ms()/1000-(gi.perso||0),d=t-st.t;if(d>.4&&!st.finito&&gi.vinto===undefined)gi.perso=(gi.perso||0)+d-.05;for(let i=0;i<26&&!st.finito&&gi.vinto===undefined&&st.t+1/60<=x.ms()/1000-(gi.perso||0);i++)S.passo(st,1/60);
   for(const e of st.ev.splice(0))e==='fine'?(C.fx.perde(),navigator.vibrate?.(250)):e==='colpo'?(C.fx.sbagliata(),navigator.vibrate?.(120),gi.scossa=x.ms()):e==='premio'?C.fx.casella():e==='terra'?C.fx.tic():C.fx.passo();
   const q=Math.min(2.5,devicePixelRatio||1),w=Math.round(tela.clientWidth*q);if(w&&tela.width!==w){tela.width=w;tela.height=Math.round(w*AH/AW)}const c=tela.getContext('2d'),s=tela.width/AW,sc=x.ms()-(gi.scossa??-999);c.setTransform(s,0,0,s,sc<260?Math.sin(sc/18)*5*s:0,0);
   DISEGNA[g.tipo](c,st,{col:D.PCOL[p]});if(g.tipo!=='muretto')for(let i=0;i<st.vite;i++)metti(c,'cuore',18+i*25,14,22);
   if(st.t<2.6&&!st.finito){c.globalAlpha=Math.min(1,(2.6-st.t)*2);scritta(c,g.testo,AW/2,AH*.34,23);c.globalAlpha=1}
   if(gi.vinto!==undefined&&!st.finito){c.fillStyle='#12203f77';c.fillRect(0,0,AW,AH);scritta(c,'Ultimo in piedi!',AW/2,AH*.42,38,'#ffd23f');scritta(c,virgola(Math.floor(st.t*10))+' secondi',AW/2,AH*.57,26);if(x.ms()-gi.vinto>1500){gi.gira=0;return x.manda({n:Math.floor(st.t*10)})}requestAnimationFrame(f);return}
   if(st.finito){gi.morto??=x.ms();c.fillStyle='#12203f99';c.fillRect(-9,0,AW+18,AH);scritta(c,'Fuori!',AW/2,AH*.42,50,'#ffd23f');scritta(c,virgola(Math.floor(st.t*10))+' secondi',AW/2,AH*.57,26);if(x.ms()-gi.morto>1100){gi.gira=0;return x.manda({n:Math.floor(st.t*10)})}}
   requestAnimationFrame(f)})}
const dito=(x,ev,cosa)=>{const{gi,g}=x,d=gi.dito;if(!gi.st||gi.st.finito)return;if(cosa==='giu'){if(d)return;gi.dito={id:ev.pointerId}}else if(!d||d.id!==ev.pointerId)return;DITO[g.tipo][cosa]?.(gi.st,SIM[g.tipo],gi.dito,qui(ev));if(cosa==='su')gi.dito=null};
const VIVO={
 html:({g})=>({t:'',m:`<div id="campo" class="mano arena"><canvas width="600" height="640" role="img" aria-label="Campo di gioco"></canvas></div>`,basso:'<p class="fumo" id="punti">Via!</p>'}),
 monta(x){prepara(x.faccia);x.gi.st??=SIM[x.g.tipo].crea(x.g.seme);gira(x)},
 tic({g,gi,C,p},ms){gi.visti??=new Set();for(const q of g.chi)if(q!==p&&g.fatti[q]&&!gi.visti.has(q)){gi.visti.add(q);gi.avviso=[`${C.S().g[q].nome} è fuori: ${virgola(g.fatti[q].n||0)} secondi`,ms+2500]}
  // restano tutti fuori tranne me, e ho già fatto meglio di loro: inutile farli aspettare
  const S=C.S(),altri=g.chi.filter(q=>q!==p);if(gi.st&&!gi.st.finito&&gi.vinto===undefined&&altri.length&&altri.every(q=>g.fatti[q]||S.g[q].fuori)&&Math.floor(gi.st.t*10)>Math.max(0,...altri.map(q=>g.fatti[q]?.n||0))&&(S.modo!=='coppia'||gi.st.t>=18)){gi.vinto=ms;C.fx.vince()}
  if(gi.st)punti(gi.avviso?.[1]>ms?gi.avviso[0]:Math.floor(gi.st.t)+(Math.floor(gi.st.t)===1?' secondo':' secondi'))},
 giu(x,t,ev){dito(x,ev,'giu')},mosso(x,ev){dito(x,ev,'mosso')},su(x,ev){dito(x,ev,'su')},
 fine:({gi,g})=>({n:!gi.st?0:gi.st.finito||(gi.perso||0)>1?Math.floor(gi.st.t*10):g.tempo*10}),
 attesa:({g,p})=>`Hai resistito ${virgola(g.fatti[p]?.n||0)} secondi`,
 esito:x=>{const n=p=>x.F[p].n||0,m=Math.max(1,...x.g.chi.map(n));return{t:x.g.chi.length>1?'Quanto avete resistito':'Quanto hai resistito',m:x.g.chi.length>4?x.lista([...x.g.chi].sort((a,b)=>n(b)-n(a)).map(p=>x.riga(p,`: ${virgola(n(p))} s`)),1):`<div class="colonne">${[...x.g.chi].sort((a,b)=>n(b)-n(a)).map(p=>`<div><b>${virgola(n(p))}</b><i style="height:${Math.round(8+96*n(p)/m)}px;background:${x.D.PCOL[p]}"></i><span>${x.nome(p)}</span></div>`).join('')}</div><p class="nota centro">${x.g.chi.length>1?'In secondi':'Da soli: con 18 secondi avanzi di 1, con 33 di 2'}</p>`}}};

// ---- l'isola contesa
const HR=27,HW=HR*Math.sqrt(3),esa=(x,y,r)=>'M'+[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i-Math.PI/2;return`${(x+r*Math.cos(a)).toFixed(1)} ${(y+r*Math.sin(a)).toFixed(1)}`}).join('L')+'z';
const centroE=c=>[c%IL*HW+(Math.floor(c/IL)%2?HW/2:0)+HW/2,Math.floor(c/IL)*HR*1.5+HR];
const NURAGHE='<path d="M-9 8L-6.500-6H6.500L9 8z" fill="#c4b79f"/><path d="M-6.500-6L-5-11H5L6.500-6M-2.500 8V3Q0 0 2.500 3V8" fill="#8a8071"/><path d="M-7.500 0H7.500"/>';
function isolaSvg(G,{D,messi=[],puoi=null,segna=false}){const P=G.I.map(centroE),xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),x0=Math.min(...xs)-HW/2-7,y0=Math.min(...ys)-HR-7,w=Math.max(...xs)+HW/2+7-x0,h=Math.max(...ys)+HR+7-y0;
  return`<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="L'isola">${P.map(([x,y])=>`<path d="${esa(x,y,HR+6)}" fill="#ffe9a8"/>`).join('')}${P.map(([x,y],i)=>{const o=G.P[i],n=messi.filter(k=>k===i).length,b=segna&&G.B.find(q=>q[0]===i),no=puoi&&!puoi.includes(i);
   return`<g data-h="${i}" class="${no?'no':''} ${b?b[1]===b[2]?'tiene':'preso':''}"><path class="e" d="${esa(x,y,HR-1.5)}" fill="${o<0?'#a9dba0':D.PCOL[o]}" stroke="${INK}" stroke-width="2"/>${G.N[i]?`<g transform="translate(${x.toFixed(1)} ${(y-10).toFixed(1)}) scale(.9)" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round">${NURAGHE}</g>`:''}${G.A[i]?`<text x="${x.toFixed(1)}" y="${(y+(G.N[i]?18:7)).toFixed(1)}">${G.A[i]}</text>`:''}${n?`<circle cx="${(x+12).toFixed(1)}" cy="${(y-13).toFixed(1)}" r="11" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><text class="piu" x="${(x+12).toFixed(1)}" y="${(y-8.500).toFixed(1)}">+${n}</text>`:''}</g>`}).join('')}</svg>`}
const ISOLA={
 html:({g,C})=>({t:`Turno ${g.parte+1} di ${TURNI}`,m:'<div id="campo" class="mano isola"></div>',basso:'<p class="fumo" id="punti"></p>',f:C.tasto('gfine','Fatto','g')}),
 monta(x,c){const{g,gi,D,p}=x;gi.L??=[];const q=rinforzi(g,p)-gi.L.length;c.innerHTML=isolaSvg(g,{D,messi:gi.L,puoi:q?raggiungibili(g,p):null,segna:!gi.toccato&&g.parte>0})+`<button type="button" class="link" data-an ${gi.L.length?'':'style="visibility:hidden"'}>Togli e ricomincia</button>`;gi.avviso=undefined;this.scrivi(x)},
 scrivi({g,gi,p}){const q=rinforzi(g,p)-gi.L.length,T=terre(g,p);let t=q?`${gi.L.length?'Ancora':'Metti'} ${q} ${q===1?'cavaliere':'cavalieri'}`:'Tutti a posto: tocca Fatto';
  if(!gi.toccato&&g.parte>0){const su=g.B.filter(b=>b[2]===p&&b[1]!==p).length,giu=g.B.filter(b=>b[1]===p&&b[2]!==p).length;t=(su||giu?[su&&(su===1?'Presa una terra':`Prese ${su} terre`),giu&&(giu===1?'persa una':`perse ${giu}`)].filter(Boolean).join(', ').replace(/^p/,'P')+'. ':'')+t}if(!T.length)t=`Sei senza terre: sbarca dove vuoi. ${t}`;punti(t)},
 giu(x,t){const{g,gi,C,p}=x;if(t.closest('[data-an]')){gi.L=[];C.fx.tic();return this.monta(x,$('#campo'))}const h=t.closest('[data-h]');if(!h)return;const i=+h.dataset.h;gi.toccato=1;if(gi.L.length>=rinforzi(g,p)||!raggiungibili(g,p).includes(i)){C.fx.tic();return this.monta(x,$('#campo'))}gi.L.push(i);C.fx.passo();this.monta(x,$('#campo'))},
 fine:({gi})=>({L:gi.L||[]}),
 attesa:()=>'Ordini mandati',
 esito:({g,D,lista,riga})=>({t:'L\'isola alla fine',m:`<div class="isola">${isolaSvg(g,{D})}</div>`+lista([...g.chi].sort((a,b)=>puntiIsola(g,b)-puntiIsola(g,a)).map(q=>{const n=terre(g,q).filter(i=>g.N[i]).length;return riga(q,`: ${puntiIsola(g,q)}`,n?n+(n===1?' nuraghe':' nuraghi'):'')}),1)})};
export const SCHERMI_VITA={...Object.fromEntries(Object.keys(SIM).map(k=>[k,VIVO])),isola:ISOLA};
