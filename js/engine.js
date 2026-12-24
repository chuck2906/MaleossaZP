// Modello del motore 2 tempi (i 4 tempi sono in js/maxi.js), della trasmissione CVT e dell'assetto.
const G=9.81, CV=735.5, CIRC=1.31;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const part=(k,id)=>PARTS[k].items.find(i=>i.id===id)||PARTS[k].items[0];
// Un pezzo si monta solo sulle cilindrate che accetta; il carter originale non prende i cilindri a flangia
// I Runner hanno motore e trasmissione loro
const MOTO=['car','cil','alb','carb','lam','mar','acc','raf','var','fri'];
const isRun=m=>m==='runner'||m==='runner125';
// I maxi 4 tempi hanno un catalogo loro: in comune restano aerodinamica e benzina
const inFam=(k,i,F)=>i.f?i.f.includes(F):F==='z'||F==='r'?!MOTO.includes(k)||!!i.u||!!i.r===(F==='r'):['aer','ben','zav'].includes(k);
const famCil=c=>c.f?c.f[0]:c.r?'r':'z';
const perMod=(k,i,m)=>inFam(k,i,famiglia(m))&&(!i.per||i.per===m);
const adatto=(k,i,cil)=>{if(!inFam(k,i,famCil(cil)))return false;const c=cil.cc||70;return c>=(i.min||0)&&c<=(i.max&&(k==='car'||k==='lam')?i.max:999)&&!(k==='car'&&i.id==='orig'&&cil.fl)};
// Pilota: peso e altezza cambiano massa e resistenza all'aria
const PIL0={cm:175}, PESO=75, pesoPil=m=>m.pil?.kg||(S.boss?60:PESO); // peso del pilota fisso, altezza fissa di 175 cm per tutti
const LU0={sc:0,la:0,tr:0,bo:0};
// Fasi in gradi: di serie stimate dal regime del cilindro, poi calcolate con corsa e biella
function fasi(cil,lu){
  const n=(cil.rpm-7600)/6100, big=cil.ms?[cil.ms[1],cil.ms[1]*2.1]:{94:[44,95],100:[47,100],115:[50,105]}[cil.cc]||[39.3,cil.x?90:85], r=big[0]/2, l=big[1];
  const y=t=>r*(1-Math.cos(t))+l-Math.sqrt(l*l-Math.pow(r*Math.sin(t),2));
  const alza=(d,mm)=>{const h=y((180-d/2)*Math.PI/180)-mm;let a=0,b=Math.PI;for(let i=0;i<30;i++){const m=(a+b)/2;y(m)<h?a=m:b=m}return 360-2*a*180/Math.PI};
  const sc=alza(172+26*n,lu.sc), tr=alza(112+20*n,lu.tr);
  return {sc,tr,pre:(sc-tr)/2,hs:y((180-sc/2)*Math.PI/180)};
}
// Alesaggio e corsa in mm, cilindrata e rapporto di compressione (geometrico, ed effettivo da quando lo scarico si chiude)
const misure=cil=>cil.ms?cil.ms:cil.id==='orig'?[40,39.3]:{94:[52,44],100:[52,47],115:[54,50]}[cil.cc]||[47.6,39.3];
function compressione(cil,a,lu=LU0){const[b,s]=misure(cil),A=Math.PI*b*b/4e3;if(cil.f){const V=A*s,rc=1+V/a.vc;return{vs:V*cil.n,vt:a.vc,rc,eff:rc}}const vt=a.vc+A*a.sq,f=fasi(cil,lu);return{vs:A*s,vt,rc:1+A*s/vt,eff:1+A*f.hs/vt}}
const camera=(cil,rc,sq)=>{const[b,s]=misure(cil),A=Math.PI*b*b/4e3;return A*s/(rc-1)-(cil.f?0:A*sq)};
// Rapporto totale degli ingranaggi e coppia più vicina a un rapporto dato
const totale=(p,s,m='zip')=>{const P=ZPF[famiglia(m)][p],Q=ZSF[famiglia(m)][s];return P[1]/P[0]*Q[1]/Q[0]};
const copC={},coppie=(m='zip')=>copC[famiglia(m)]||(copC[famiglia(m)]=ZP.flatMap((_,p)=>ZS.map((_,s)=>({zp:p,zs:s,r:totale(p,s,m)}))));
const vicina=(r,m)=>coppie(m).reduce((a,b)=>Math.abs(b.r-r)<Math.abs(a.r-r)?b:a);
const rientro=lu=>Math.max(0,lu.tr*1.6-lu.sc-.3); // travasi alti senza scarico: manca il prescarico
const resa=lu=>Object.entries(LUCI).reduce((p,[k,d])=>p+d.gain*(1-Math.pow(lu[k]/d.best-1,2)),1)-.05*Math.pow(rientro(lu),2);
// Classe di cilindrata: i rivali corrono con la stessa del giocatore
const classe=()=>part('cil',S.mount.cil).cc||70;
const rivali=d=>({...d,p:d.p*(part('cil',S.mount.cil).k||1)});
function ideals(mount,trk){
  if(is4(mount.m))return ideals4(mount,trk);
  const cil=part('cil',mount.cil), mar=part('mar',mount.mar), carb=part('carb',mount.carb), v=part('var',mount.var);
  const lu=mount.lu||LU0, peak=(cil.rpm+mar.rpm)/2+lu.sc*230+lu.tr*180+(part('ela',mount.ela).rpm||0), lim=Math.min(part('acc',mount.acc).lim,(cil.alb||part('alb',mount.alb)).max+part('rin',mount.rin).giri+300), use=Math.min(peak,lim-250); // giri sfruttabili prima del limitatore
  const air=(1-.0026*(trk.temp-20))*(1-.00009*trk.alt);
  return {peak, use, jet:carb.jet*air*(1+(mar.m-1)*.2), pil:carb.min*(.5+.5*air), rc:cil.rc, adv:17, mix:part('oil',mount.oil).mix,
    fp:5+trk.bump*1, fd:7-trk.bump*4, rp:6-trk.bump*2, rd:6.5-trk.bump*3.5, press:1.42-(trk.temp-15)*.011+(part('gom',mount.gom).press||0), rol:6*Math.pow(9000/use,2), cl:use*.8};
}
// Baricentro con il pilota: distanza dal perno posteriore e altezza, in metri, con la zavorra z (kg) sull'anteriore. Da qui l'accelerazione oltre la quale la ruota si alza
function leva(wl,alt,M,z){const X=1.2*(1+(wl-1)*.6),x=(M*(.45+alt*.0012)*wl+z*X)/(M+z),h=(M*.64+z*.33)/(M+z);return{gx:x,gh:h,wl:G*x/h}}
// Spinta massima in partenza, m/s²
const spinta=c=>{let F=0;for(let v=.5;v<16;v+=.5)F=Math.max(F,driveForce(c,v,1)/c.mass);return F};
// Se si impenna, il meccanico prova le zavorre e propone la più veloce sulla distanza scelta
function consigliaZav(m,a,trk,c){const F=spinta(c);if(F<c.wl*1.04)return'';const q=pista(trk),t0=tempo(c,...q).t;let b=null;for(const i of PARTS.zav.items){if(i.id===part('zav',m.zav).id)continue;const t=tempo(calc({...m,zav:i.id},a,trk),...q).t;if(t<t0-.02&&(!b||t<b.t-.01))b={i,t}}
  return'<b>Si impenna:</b> spinge '+(F/G).toFixed(2).replace('.',',')+' g e l’anteriore si alza oltre '+(c.wl/G).toFixed(2).replace('.',',')+' g. '+(b?(b.i.kg?'Prova '+b.i.kg+' kg di zavorra davanti':'Togli la zavorra')+': circa '+(t0-b.t).toFixed(2).replace('.',',')+' s in meno.':'La zavorra è quella giusta: il resto lo fai con il gas.')}
function calc(mount,a,trk){
  if(is4(mount.m))return calc4(mount,a,trk);
  const MD=MODELLI[mount.m]||MODELLI.zip, kc=CIRC/MD.ci, lu=mount.lu||LU0, q=k=>part(k,mount[k]), I=ideals(mount,trk);
  const cil=q('cil'),mar=q('mar'),carb=q('carb'),acc=q('acc'),alb=cil.alb||q('alb'),va=q('var'),fri=q('fri'),ela=q('ela'),ben=q('ben'),oil=q('oil'),dO=(a.mix??oil.mix)-oil.mix; // dO: olio in più o in meno della dose giusta, in punti percentuali
  const eMax=a.jet/I.jet-1, ePil=a.pil/I.pil-1, eMid=eMax*.45+(a.spi-3)*.055;
  const mix=e=>clamp(e>0?1-7*e*e:1-.12*e-15*e*e,.35,1.01);
  const dA=a.adv-I.adv, dR=compressione(cil,a,LU0).rc-cil.rc, fin=totale(a.zp,a.zs);
  const det=Math.max(0,dR-1-(ela.ott||0)-(ben.ott||0))+Math.max(0,a.sq-.9)*4+Math.max(0,dA-1)*.4, tocca=Math.max(0,.45-a.sq)/.1; // detonazione, pistone contro la testa
  let P=cil.p*resa(lu)*q('car').m*mar.m*(1-Math.pow((cil.rpm-mar.rpm)/6500,2))*q('lam').m*alb.m*acc.m;
  P+=acc.cv||0;
  P*=(1-.005*dA*dA)*(dR>0?1+.018*dR:1+.045*dR);
  P*=(1-.12*Math.pow(a.sq-.6,2))*(1-.02*Math.min(25,det*det))*(1-.05*tocca);
  P*=ela.m*ben.m*oil.m*(1-.006*Math.max(0,dO));
  P=P/Math.pow(1+Math.pow(P/carb.cap,6),1/6);
  if(carb.big&&(cil.cc||70)<100)P*=.9;
  P*=mix(eMax);
  const peak=I.peak-dA*70-dR*60, lim=acc.lim, max=alb.max+q('rin').giri+Math.min(0,dO)*250; // max: giri che l'albero regge, oltre c'è una tolleranza di 300
  const wl=Math.max(.15,.34-.012*(peak/1000-7)-.016*lu.sc-.008*lu.tr-.006*lu.la+.018*lu.bo), wr=.13;
  const curve=r=>{ // potenza (CV) al regime r, a gas aperto
    const x=r/peak, s=x<1?Math.exp(-Math.pow((1-x)/wl,2))*.72+.28*x:Math.exp(-Math.pow((x-1)/wr,2));
    const e=x<.55?ePil*.6+eMid*.4:x<.85?eMid:0;
    return P*s*(x<.85?mix(e):1)*(r>lim?Math.max(0,1-(r-lim)/250):1);
  };
  const kMol=[.95,1,1.06][a.mol];
  const shift=9000*Math.sqrt(6/a.rol)*kMol;
  const eff=va.eff*[1.005,1,.985][a.mol];
  const sus=1-.0011*(Math.pow(a.fp-I.fp,2)+Math.pow(a.fd-I.fd,2)+Math.pow(a.rp-I.rp,2)+Math.pow(a.rd-I.rd,2))*1.1;
  const pr=1-.32*(Math.pow(a.pf-I.press,2)+Math.pow(a.pr-I.press,2));
  const grip=MD.gr*q('gom').mu*q('forc').g*q('amm').g*clamp(sus,.86,1)*clamp(pr,.85,1);
  const heat=66+trk.temp*.35+P*.75-q('raf').cool-(cil.cool||0)-(q('car').cool||0)+Math.max(0,lu.la-2.4)*5+Math.max(0,-eMax)*250-Math.max(0,eMax)*40+Math.max(0,dA)*2.4+Math.max(0,dR)*3+det*4+tocca*10+(ela.heat||0)+(ben.heat||0)+Math.max(0,-dO)*2;
  const tmax=93+oil.film+Math.min(0,dO)*8+Math.min(.8,Math.max(0,dO))+Math.min(0,eMax+.03)*50; // temperatura oltre la quale il velo d'olio cede e il pistone grippa
  const M0=MD.dk+q('peso').kg+(q('aer').kg||0)+pesoPil(mount),zv=q('zav').kg;
  const c={P,peak,lim,max,tmax,oil,dO,curve,shift,eff,grip,heat,eMax,eMid,ePil,I,clutch:a.cl,bite:fri.bite*clamp(1-Math.pow((a.cl/I.use-.8)*1.6,2),.6,1),
    lo:va.lo*fin*kc,hi:va.hi*fin*kc,vlo:va.lo*kc,vhi:va.hi*kc,fin,det,tocca,
    ...leva(MD.wl,a.alt,M0,zv),mass:M0+zv,cx:MD.cx*q('aer').cx*(1+(PIL0.cm-172)*.004)*(1+(pesoPil(mount)-68)*.002),brake:MD.br*q('fre').br*(1-Math.pow((a.bb-70)/60,2)),
    agile:MD.ag*(q('aer').ag||1)*(1+a.alt*.008),stab:MD.st*(1-a.alt*.006),bb:a.bb};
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
  // più i rapporti sono lunghi, più a lungo la frizione slitta e scalda
  const slip=v<veq?c.bite*clamp(1-(veq-8)*.05,.5,1):1;
  const hiPos=clamp((v*60/CIRC*c.hi)/c.shift,0,1), e=c.eff*(1-.05*Math.pow(hiPos,6));
  return c.curve(r)*CV*e/.88*slip*thr/Math.max(v,veq,2.5);
}
// Le potenze dei ricambi sono alla ruota con il variatore migliore: il rendimento è relativo a .88
function perf(c){ // prova strumentale simulata: 0-60, 0-100, velocità massima
  let v=0,t=0,t60=null,t100=null,F=0;
  while(t<150){F=Math.min(driveForce(c,v,1),c.mass*c.wl)-.5*1.2*.42*c.cx*v*v-.018*c.mass*G; v+=F/(c.mass+INE)*.02; t+=.02;
    if(!t60&&v>16.67)t60=t; if(!t100&&v>27.78)t100=t; if(F<1)break;}
  return {t60,t100,vmax:v*3.6};
}
const INE=9; // kg equivalenti di ruote, pulegge e albero da mettere in rotazione
function tempo(c,m,v=0,gr=0){let s=0,t=0;const h=m>700?.1:.04,tx=60+m/6;while(s<m&&t<tx){const F=Math.min(driveForce(c,v,1),c.mass*c.wl)-.5*1.2*(v>12?.42:.5)*c.cx*v*v-c.mass*(.18+G*gr);v=Math.max(0,v+F/(c.mass+INE)*h);s+=v*h;t+=h;if(t>3&&v<.5)break}return{t:s<m?999+m-s:t-(s-m)/v,v}}
// Rapporti migliori da fermi, sulla distanza scelta e con la pendenza media di quella strada
const pista=trk=>{const d=distPer(trk,UI.dr?.dist||402);return[d,0,pendenza(trk,d)]};
function rapporti(c,trk,mod){const q=pista(trk),lm=Math.min(c.lim,c.max+300),cu=c.curve;c={...c,curve:r=>cu(r)*(r>lm?Math.max(0,1-(r-lm)/250):1)};let b=null;for(const k of coppie(mod)){const t=tempo({...c,lo:c.vlo*k.r,hi:c.vhi*k.r},...q).t;if(!b||t<b.t)b={...k,t}}return b}
function autoSetup(mount,trk){
  const a=baseSetup(mount,trk),k=rapporti(calc(mount,a,trk),trk,mount.m);a.zp=k.zp;a.zs=k.zs;return a;
}
function baseSetup(mount,trk){
  if(is4(mount.m))return baseSetup4(mount,trk);
  const I=ideals(mount,trk),cil=part('cil',mount.cil);
  const fit=(k,x)=>{const d=ADJ[k];return +clamp(Math.round(x/d.step)*d.step,d.min,d.max).toFixed(2)};
  return {mix:fit('mix',I.mix),jet:fit('jet',I.jet),pil:fit('pil',I.pil),spi:3,adv:17,sq:.6,vc:fit('vc',camera(cil,I.rc+.9,.6)),zp:3,zs:2,rol:fit('rol',I.rol),mol:1,cl:fit('cl',I.cl),
    fp:fit('fp',I.fp),fd:fit('fd',I.fd),rp:fit('rp',I.rp),rd:fit('rd',I.rd),alt:20,pf:fit('pf',I.press),pr:fit('pr',I.press),bb:70};
}
// Temperatura che il motore raggiunge tirando: nelle prove corte si ferma prima, sui rettilinei lunghi arriva a regime
const tiro=(c,trk)=>{const T=51+(c.heat-48)*1.05,d=distPer(trk,UI.dr?.dist||402);return 62+(T-62)*Math.max(.66,1-Math.exp(-(8+d/38)/16))};
function rischi(c,trk){
  const o=[],n=x=>Math.round(x),T=tiro(c,trk),m=c.tmax-T,g=perf(c).vmax/3.6/CIRC*60*c.hi,r=Math.max(Math.min(c.shift,c.lim+250),Math.min(g,c.lim+250))-c.max;
  if(m<0)o.push('<b>Così grippa:</b> arriva a '+n(T)+' °C e questo olio, con questa miscela, regge fino a '+n(c.tmax)+' °C. Più raffreddamento, olio migliore o getto più grande.');
  else if(m<4)o.push('Margine stretto sulla temperatura: '+n(T)+' °C previsti, il velo d’olio cede a '+n(c.tmax)+' °C.');
  if(r>300)o.push('<b>Così spacchi l’albero:</b> gira a '+n((c.max+r)/50)*50+' giri e regge fino a '+n(c.max+300)+'. Rulli più pesanti, rapporti più lunghi o imbiellaggio rinforzato.');
  else if(r>0)o.push('Albero al limite: qualche centinaio di giri in più e si rompe.');
  if(c.det>.6||c.tocca)o.push('<b>'+(c.tocca?'Il pistone tocca la testa':'Detona')+':</b> insistendo '+(c.tocca?'rovini tutto.':'buchi il pistone.'));
  return o;
}
// Usura durante la corsa. cal: grippaggio, bat: detonazione e pistone, gir: fuori giri dell'albero. A 1 il motore si rompe
const GUASTI={grip:['Motore grippato','Il pistone si è fuso contro la canna: troppo caldo per l’olio che avevi.'],pist:['Pistone bucato','Detonazione o contatto con la testa: il cielo del pistone ha ceduto.'],alb:['Albero motore spezzato','Troppi giri per l’imbiellaggio: la biella ha ceduto.'],bie:['Biella piegata','Troppa pressione per le bielle montate: una ha ceduto.']};
function sforzo(P,c,dt,race){
  if(P.rotto||P.done||race.boss&&race.R)return;
  P.usa=P.usa||{cal:0,bat:0,gir:0,k:.85+Math.random()*.3};const u=P.usa,o=P.temp-c.tmax,g=P.rpm-c.max-300;
  u.cal=Math.max(0,u.cal+(o>0?o*dt/22:-dt*.04));
  if(P.thr>.2&&P.rpm>(c.t4?2800:5000))u.bat+=(Math.max(0,c.det-.6)/18*P.thr+c.tocca*Math.max(0,P.rpm/c.peak-.8)*.5)*dt;
  if(g>0)u.gir+=Math.pow((g+150)/500,1.5)*dt/3;
  if(c.car>.03&&P.bo>0)u.gir+=clamp((P.bo-(c.b-c.car))/.3,0,3)*dt/5;
  for(const[k,w,m]of[['cal','c','Il motore si indurisce: chiudi il gas!'],['bat','b','Batte in testa: chiudi il gas!'],['gir','g',c.car>.03?'Le bielle soffrono: chiudi il gas!':'Fuori giri: l’albero vibra!']])if(u[k]>.45&&!u[w]){u[w]=1;race.msg(m,'bad')}
  P.duro=clamp(1-Math.max(0,u.cal-.4)*.35,.7,1);
  const t=u.gir>u.k?(c.car>.03&&g<=0?'bie':'alb'):u.cal>u.k?'grip':u.bat>u.k?'pist':0;
  if(t){P.rotto=t;P.duro=0;S.mount.rotto=t;save();race.msg(GUASTI[t][0]+'!','bad');race.fx.crash=1}
}
const costoGuasto=m=>{if(is4(m.m))return guasto4(m);const cil=part('cil',m.cil),alb=part('alb',m.alb),x={grip:Math.max(60,cil.price*.35),pist:Math.max(80,cil.price*.45),alb:Math.max(130,(cil.alb?cil.price*.45:alb.price*.9)+cil.price*.15)}[m.rotto]||0;return Math.round(x/5)*5};
function advice(mount,a,trk){ // lettura della candela e consigli del meccanico
  if(is4(mount.m))return advice4(mount,a,trk);
  const c=calc(mount,a,trk),I=c.I,o=[];
  const plug=c.eMax<-.06?['Candela bianca','Magra: rischi il grippaggio. Aumenta il getto del massimo.','#f3f0e6']:c.eMax<-.025?['Candela chiara','Un filo magra: spinge, ma scalda.','#d9c9a4']:c.eMax<.035?['Candela nocciola','Carburazione giusta al massimo.','#a8713a']:c.eMax<.09?['Candela scura','Un po’ grassa: riduci il getto del massimo.','#5a3a22']:['Candela nera e bagnata','Molto grassa: il motore mura e quattro-tempeggia.','#1b1512'];
  const d=c.shift-I.use;
  if(d>450)o.push('La trasmissione cambia '+Math.round(d/50)*50+' giri sopra il regime ideale: rulli più pesanti.');
  if(d<-450)o.push('La trasmissione cambia '+Math.round(-d/50)*50+' giri sotto il regime ideale: rulli più leggeri.');
  if(a.cl<I.use*.68)o.push('La frizione attacca troppo presto: alza lo stacco.'); if(a.cl>I.use*.93)o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  if(c.eMid<-.05)o.push('Vuoto ai medi: alza lo spillo.'); if(c.eMid>.06)o.push('Borbotta ai medi: abbassa lo spillo.');
  if(Math.abs(c.ePil)>.12)o.push(c.ePil<0?'Riapre magro: getto del minimo più grande.':'Riapre grasso: getto del minimo più piccolo.');
  const m=rapporti(c,trk),nm=ZP[m.zp].join('/')+' e '+ZS[m.zs].join('/');
  if(c.fin>m.r*1.1)o.push('Rapporti troppo corti: finisci i giri presto. Prova '+nm+'.');if(c.fin<m.r*.9)o.push('Rapporti troppo lunghi: perdi spunto. Prova '+nm+'.');
  if(c.tocca)o.push('Squish troppo stretto: agli alti il pistone tocca la testa. Aggiungi spessore alla base.');else if(c.det>.6)o.push('Detona: troppa compressione, squish largo o troppo anticipo.');
  {const rc=compressione(part('cil',mount.cil),a).rc,i=part('cil',mount.cil).rc;if(rc<i-1)o.push('Compressione bassa per questo cilindro: riduci il volume della camera.')}
  {const z=consigliaZav(mount,a,trk,c);if(z)o.push(z)}
  if(c.shift>c.lim)o.push('Superi il limitatore: '+Math.round(c.lim)+' giri.');
  o.unshift(...rischi(c,trk));
  if(c.dO<-.25)o.push('Poco olio nella miscela: per questo olio ci vuole il '+String(c.oil.mix).replace('.',',')+'%.');if(c.dO>1)o.push('Troppo olio: fuma, sporca la candela e perdi cavalli.');
  if(I.use<I.peak-300)o.push('Il motore darebbe il meglio a '+Math.round(I.peak/100)*100+' giri, ma accensione o albero si fermano a '+Math.round(Math.min(c.lim,c.max+300))+'.');
  if(a.fd>I.fd+2)o.push('Davanti saltella: togli idraulica.'); if(a.fd<I.fd-2)o.push('Davanti pompa: aggiungi idraulica.');
  if(a.rd>I.rd+2)o.push('Dietro saltella: togli idraulica.'); if(a.rd<I.rd-2)o.push('Dietro pompa: aggiungi idraulica.');
  if(Math.max(a.pf,a.pr)>I.press+.2)o.push('Gomme troppo gonfie per questa strada.'); if(Math.min(a.pf,a.pr)<I.press-.2)o.push('Gomme troppo sgonfie per questa strada.');
  if(part('cil',mount.cil).cc&&part('cil',mount.cil).p>22&&part('carb',mount.carb).cap<31)o.push('Il carburatore strozza questo cilindro: monta almeno il 28.');
  if(part('carb',mount.carb).big&&(part('cil',mount.cil).cc||70)<100)o.push('Questo carburatore è troppo grande per il cilindro: tienilo per i 100 cc e oltre.');
  const lu=mount.lu||LU0;
  if(rientro(lu)>.1)o.push('Travasi troppo alti rispetto allo scarico: alza lo scarico o abbassa i travasi.');
  if(lu.la>2.4)o.push('Scarico troppo largo: la fascia lavora male e il motore scalda.');
  if(lu.sc>1.8)o.push('Scarico troppo alto: perdi compressione e coppia.');
  if(!o.length)o.push('Per me è a posto. Si va a correre.');
  return {plug,tips:o,c};
}
