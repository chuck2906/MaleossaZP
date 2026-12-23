// Modello del motore 2 tempi, della trasmissione CVT e dell'assetto.
const G=9.81, CV=735.5, CIRC=1.31;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const part=(k,id)=>PARTS[k].items.find(i=>i.id===id)||PARTS[k].items[0];
// Un pezzo si monta solo sulle cilindrate che accetta; il carter originale non prende i cilindri a flangia
const adatto=(k,i,cil)=>{const c=cil.cc||70;return c>=(i.min||0)&&c<=(i.max&&(k==='car'||k==='lam')?i.max:999)&&!(k==='car'&&i.id==='orig'&&cil.fl)};
const LU0={sc:0,la:0,tr:0,bo:0};
// Fasi in gradi: di serie stimate dal regime del cilindro, poi calcolate con corsa e biella
function fasi(cil,lu){
  const n=(cil.rpm-7600)/6100, big={94:[44,95],100:[47,100],115:[50,105]}[cil.cc]||[39.3,cil.x?90:85], r=big[0]/2, l=big[1];
  const y=t=>r*(1-Math.cos(t))+l-Math.sqrt(l*l-Math.pow(r*Math.sin(t),2));
  const alza=(d,mm)=>{const h=y((180-d/2)*Math.PI/180)-mm;let a=0,b=Math.PI;for(let i=0;i<30;i++){const m=(a+b)/2;y(m)<h?a=m:b=m}return 360-2*a*180/Math.PI};
  const sc=alza(172+26*n,lu.sc), tr=alza(112+20*n,lu.tr);
  return {sc,tr,pre:(sc-tr)/2};
}
const rientro=lu=>Math.max(0,lu.tr*1.6-lu.sc-.3); // travasi alti senza scarico: manca il prescarico
const resa=lu=>Object.entries(LUCI).reduce((p,[k,d])=>p+d.gain*(1-Math.pow(lu[k]/d.best-1,2)),1)-.05*Math.pow(rientro(lu),2);
// Classe di cilindrata: i rivali corrono con la stessa del giocatore
const classe=()=>part('cil',S.mount.cil).cc||70;
const rivali=d=>({...d,p:d.p*(part('cil',S.mount.cil).k||1)});
function ideals(mount,trk){
  const cil=part('cil',mount.cil), mar=part('mar',mount.mar), carb=part('carb',mount.carb), v=part('var',mount.var);
  const lu=mount.lu||LU0, peak=(cil.rpm+mar.rpm)/2+lu.sc*230+lu.tr*180, lim=Math.min(part('acc',mount.acc).lim,(cil.alb||part('alb',mount.alb)).max+300), use=Math.min(peak,lim-250); // giri sfruttabili prima del limitatore
  const air=(1-.0026*(trk.temp-20))*(1-.00009*trk.alt);
  return {peak, use, jet:carb.jet*air*(1+(mar.m-1)*.2), pil:carb.min*(.5+.5*air), rc:cil.rc, adv:17,
    fp:5+trk.bump*1, fd:7-trk.bump*4, rp:6-trk.bump*2, rd:6.5-trk.bump*3.5, press:1.42-(trk.temp-15)*.011+(part('gom',mount.gom).press||0), rol:6*Math.pow(9000/use,2), cl:use*.8,
    fin:use*CIRC/60/(v.hi*36*(cil.top||1))};
}
function calc(mount,a,trk){
  const lu=mount.lu||LU0, q=k=>part(k,mount[k]), I=ideals(mount,trk);
  const cil=q('cil'),mar=q('mar'),carb=q('carb'),acc=q('acc'),alb=cil.alb||q('alb'),va=q('var'),fri=q('fri');
  const eMax=a.jet/I.jet-1, ePil=a.pil/I.pil-1, eMid=eMax*.45+(a.spi-3)*.055;
  const mix=e=>clamp(e>0?1-7*e*e:1-.12*e-15*e*e,.35,1.01);
  const dA=a.adv-I.adv, dR=a.rc-cil.rc;
  let P=cil.p*resa(lu)*q('car').m*mar.m*(1-Math.pow((cil.rpm-mar.rpm)/6500,2))*q('lam').m*alb.m*acc.m;
  P+=acc.cv||0;
  P*=(1-.005*dA*dA)*(dR>0?1+.018*dR:1+.045*dR);
  P=P/Math.pow(1+Math.pow(P/carb.cap,6),1/6);
  if(carb.big&&(cil.cc||70)<100)P*=.9;
  P*=mix(eMax);
  const peak=I.peak-dA*70, lim=Math.min(acc.lim,alb.max+300);
  const wl=Math.max(.15,.34-.012*(peak/1000-7)-.016*lu.sc-.008*lu.tr-.006*lu.la+.018*lu.bo), wr=.13;
  const curve=r=>{ // potenza (CV) al regime r, a gas aperto
    const x=r/peak, s=x<1?Math.exp(-Math.pow((1-x)/wl,2))*.9+.1*x:Math.exp(-Math.pow((x-1)/wr,2));
    const e=x<.55?ePil*.6+eMid*.4:x<.85?eMid:0;
    return P*s*(x<.85?mix(e):1)*(r>lim?Math.max(0,1-(r-lim)/250):1);
  };
  const kMol=[.95,1,1.06][a.mol];
  const shift=9000*Math.sqrt(6/a.rol)*kMol;
  const eff=va.eff*[1.005,1,.985][a.mol];
  const sus=1-.0011*(Math.pow(a.fp-I.fp,2)+Math.pow(a.fd-I.fd,2)+Math.pow(a.rp-I.rp,2)+Math.pow(a.rd-I.rd,2))*1.1;
  const pr=1-.32*(Math.pow(a.pf-I.press,2)+Math.pow(a.pr-I.press,2));
  const grip=q('gom').mu*q('forc').g*q('amm').g*clamp(sus,.86,1)*clamp(pr,.85,1);
  const heat=66+trk.temp*.35+P*.75-q('raf').cool-(cil.cool||0)-(q('car').cool||0)+Math.max(0,lu.la-2.4)*5+Math.max(0,-eMax)*250-Math.max(0,eMax)*40+Math.max(0,dA)*2.4+Math.max(0,dR)*4;
  const c={P,peak,lim,curve,shift,eff,grip,heat,eMax,eMid,ePil,I,clutch:a.cl,bite:fri.bite*clamp(1-Math.pow((a.cl/I.use-.8)*1.6,2),.6,1),
    lo:va.lo*a.fin,hi:va.hi*a.fin,mass:q('peso').kg+68,brake:q('fre').b*(1-Math.pow((a.bb-70)/60,2)),
    agile:1+a.alt*.008,stab:1-a.alt*.006,bb:a.bb};
  return c;
}
function rpmAt(c,v,thr){
  const w=v/CIRC*60, lowR=w*c.lo, hiR=w*c.hi, sh=c.shift*(.72+.28*thr);
  if(hiR>sh) return hiR;
  if(lowR>sh) return sh;
  return Math.max(lowR, thr>.05?lerp(2200,Math.min(c.clutch,sh),Math.min(1,thr*1.6)):1900);
}
function driveForce(c,v,thr){
  if(thr<=0) return 0;
  const r=rpmAt(c,v,thr), veq=r/60*CIRC/c.lo;
  const slip=v<veq?c.bite:1;
  const hiPos=clamp((v*60/CIRC*c.hi)/c.shift,0,1), e=c.eff*(1-.05*Math.pow(hiPos,6));
  return c.curve(r)*CV*e/.88*slip*thr/Math.max(v,veq,2.5);
}
// Le potenze dei ricambi sono alla ruota con il variatore migliore: il rendimento è relativo a .88
function perf(c){ // prova strumentale simulata: 0-60, 0-100, velocità massima
  let v=0,t=0,t60=null,t100=null,F=0;
  while(t<40){F=Math.min(driveForce(c,v,1),c.mass*7.2)-.5*1.2*.42*v*v-.018*c.mass*G; v+=F/c.mass*.02; t+=.02;
    if(!t60&&v>16.67)t60=t; if(!t100&&v>27.78)t100=t; if(F<1)break;}
  return {t60,t100,vmax:v*3.6};
}
function autoSetup(mount,trk){
  const I=ideals(mount,trk);
  const fit=(k,x)=>{const d=ADJ[k];return +clamp(Math.round(x/d.step)*d.step,d.min,d.max).toFixed(2)};
  return {jet:fit('jet',I.jet),pil:fit('pil',I.pil),spi:3,adv:17,rc:fit('rc',I.rc),rol:fit('rol',I.rol),mol:1,cl:fit('cl',I.cl),fin:fit('fin',I.fin),
    fp:fit('fp',I.fp),fd:fit('fd',I.fd),rp:fit('rp',I.rp),rd:fit('rd',I.rd),alt:5,pf:fit('pf',I.press),pr:fit('pr',I.press),bb:70};
}
function advice(mount,a,trk){ // lettura della candela e consigli del meccanico
  const c=calc(mount,a,trk),I=c.I,o=[];
  const plug=c.eMax<-.06?['Candela bianca','Magra: rischi il grippaggio. Aumenta il getto del massimo.','#f3f0e6']:c.eMax<-.025?['Candela chiara','Un filo magra: spinge, ma scalda.','#d9c9a4']:c.eMax<.035?['Candela nocciola','Carburazione giusta al massimo.','#a8713a']:c.eMax<.09?['Candela scura','Un po’ grassa: riduci il getto del massimo.','#5a3a22']:['Candela nera e bagnata','Molto grassa: il motore mura e quattro-tempeggia.','#1b1512'];
  const d=c.shift-I.use;
  if(d>450)o.push('La trasmissione cambia '+Math.round(d/50)*50+' giri sopra il regime ideale: rulli più pesanti.');
  if(d<-450)o.push('La trasmissione cambia '+Math.round(-d/50)*50+' giri sotto il regime ideale: rulli più leggeri.');
  if(a.cl<I.use*.68)o.push('La frizione attacca troppo presto: alza lo stacco.'); if(a.cl>I.use*.93)o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  if(c.eMid<-.05)o.push('Vuoto ai medi: alza lo spillo.'); if(c.eMid>.06)o.push('Borbotta ai medi: abbassa lo spillo.');
  if(Math.abs(c.ePil)>.12)o.push(c.ePil<0?'Riapre magro: getto del minimo più grande.':'Riapre grasso: getto del minimo più piccolo.');
  if(c.shift>c.lim)o.push('Superi il limite di accensione o albero: '+Math.round(c.lim)+' giri.');
  if(I.use<I.peak-300)o.push('Il motore darebbe il meglio a '+Math.round(I.peak/100)*100+' giri, ma accensione o albero si fermano a '+Math.round(c.lim)+'.');
  if(c.heat>94)o.push('Temperatura a rischio: '+Math.round(c.heat)+' °C a regime.');
  if(a.fd>I.fd+2)o.push('Davanti saltella: togli idraulica.'); if(a.fd<I.fd-2)o.push('Davanti pompa: aggiungi idraulica.');
  if(a.rd>I.rd+2)o.push('Dietro saltella: togli idraulica.'); if(a.rd<I.rd-2)o.push('Dietro pompa: aggiungi idraulica.');
  if(Math.max(a.pf,a.pr)>I.press+.2)o.push('Gomme troppo gonfie per questa pista.'); if(Math.min(a.pf,a.pr)<I.press-.2)o.push('Gomme troppo sgonfie per questa pista.');
  if(part('cil',mount.cil).cc&&part('carb',mount.carb).cap<31)o.push('Il carburatore strozza questo cilindro: monta almeno il 28.');
  if(part('carb',mount.carb).big&&(part('cil',mount.cil).cc||70)<100)o.push('Questo carburatore è troppo grande per il cilindro: tienilo per i 100 cc e oltre.');
  const lu=mount.lu||LU0;
  if(rientro(lu)>.1)o.push('Travasi troppo alti rispetto allo scarico: alza lo scarico o abbassa i travasi.');
  if(lu.la>2.4)o.push('Scarico troppo largo: la fascia lavora male e il motore scalda.');
  if(lu.sc>1.8)o.push('Scarico troppo alto: perdi compressione e coppia.');
  if(!o.length)o.push('Per me è a posto. Dentro in pista.');
  return {plug,tips:o,c};
}
