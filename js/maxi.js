// Maxiscooter 4 tempi: SH 300, TMAX 500 a carburatori e TMAX 560. Catalogo, motore, turbo.
// Dati di serie da schede Honda e Yamaha. Potenze alla ruota, prestazioni dei ricambi e pressioni sono stime.
// Prezzi veri dove trovati (dicembre 2026): cilindro Pinasco 340, Malossi 560, variatori e frizioni Malossi e Polini, scarichi Akrapovic e Termignoni, kit turbo e MaxxECU di FD Motoracing per TMAX 560. Gli altri sono stimati.
Object.assign(MODELLI,{
  sh300:{fam:'sh',n:'Honda SH 300i', price:5490, cc:279, dk:0,cx:1.12,wl:1.3,gr:.99,ag:.9,st:1.12,br:1.02,ci:1.82, d:'Monocilindrico 4 tempi, 25 CV al motore, ruote da 16. Accetta il 340 e il turbo.', c:['#5a5f66','#e9ebec','#1d1f22']},
  tmax500:{fam:'t1',n:'Yamaha TMAX 500 prima serie', price:2300, cc:499, dk:0,cx:1.07,wl:1.5,gr:1.05,ag:.84,st:1.2,br:1.0,ci:1.75, d:'Quello del 2001, bicilindrico a carburatori da 40 CV al motore. Usato. La base storica delle elaborazioni.', c:['#dba400','#c9ccd0','#1b1c1f']},
  tmax560:{fam:'t5',n:'Yamaha TMAX 560', price:13499, cc:562, dk:0,cx:1.05,wl:1.52,gr:1.1,ag:.88,st:1.2,br:1.15,ci:1.77, d:'Ultima generazione, a iniezione: 48 CV al motore, freni e telaio da moto.', c:['#e4e7e9','#8d9399','#17181b']}});
const F4=['sh','t1','t5'],TM=['t1','t5'];
const famiglia=m=>m==='runner'||m==='runner125'?'r':MODELLI[m]?.fam||'z', is4=m=>!!MODELLI[m]?.fam;
const nelCat=(d,m)=>d.t4===undefined||d.t4===is4(m); // categorie solo 2 tempi o solo 4 tempi
for(const k of['car','lam','alb'])PARTS[k].t4=false;
{const add=(k,f,L)=>PARTS[k].items.push(...L.map(i=>({f,...i})));
Object.assign(PARTS,{
  cam:{label:'Alberi a camme',tab:'motore',t4:true,items:[{id:'no',name:'Originali',m:1,price:0}]},
  tur:{label:'Kit turbo',tab:'turbo',t4:true,items:[{id:'no',name:'Nessun turbo, aspirato',bar:0,price:0}]},
  ic:{label:'Raffreddamento dell’aria',tab:'turbo',t4:true,items:[{id:'no',name:'Intercooler del kit',e:.72,price:0}]}});
for(const k of['cam','tur','ic'])PARTS[k].items[0].f=F4;
add('car',F4,[{id:'c4',name:'Originale',m:1,price:0}]);
add('cil',['sh'],[
  {id:'sh279',name:'Originale 279 cc',note:'Alesaggio 72, corsa 68,5.',ms:[72,68.5],n:1,cc:300,p:21.5,rpm:7500,rc:10.5,max:9400,bar:0,price:0},
  {id:'sh279f',name:'279 cc con pistone forgiato',note:'Regge più pressione.',ms:[72,68.5],n:1,cc:300,p:22.2,rpm:7600,rc:11,max:9600,bar:.35,price:390},
  {st:1,id:'sh340',name:'Pinasco 340 cc',note:'Alluminio, alesaggio 79, corsa originale.',ms:[79,68.5],n:1,cc:300,p:25.6,rpm:7400,rc:11,max:9200,bar:.1,price:347},
  {id:'sh340t',name:'340 cc forgiato a bassa compressione',note:'Fatto per il turbo.',ms:[79,68.5],n:1,cc:300,p:24.6,rpm:7400,rc:9,max:9400,bar:.55,price:690}]);
add('cil',['t1'],[
  {id:'t499',name:'Originale 499 cc',note:'Due cilindri, alesaggio 66, corsa 73.',ms:[66,73],n:2,cc:500,p:34.5,rpm:7000,rc:11,max:8700,bar:0,price:0},
  {st:1,id:'t560',name:'Malossi Super T-Max 560',note:'Alesaggio 70, corsa 73. A listino per i 500 dal 2004: qui va anche sulla prima serie.',ms:[70,73],n:2,cc:560,p:39.7,rpm:7200,rc:12,max:9000,bar:.1,price:735},
  {id:'t560t',name:'560 cc con pistoni forgiati per turbo',note:'Bassa compressione, prigionieri maggiorati.',ms:[70,73],n:2,cc:560,p:38,rpm:7200,rc:9.2,max:9200,bar:.6,price:1290}]);
add('cil',['t5'],[
  {id:'t562',name:'Originale 562 cc',note:'Due cilindri, alesaggio 70, corsa 73.',ms:[70,73],n:2,cc:560,p:41,rpm:7100,rc:10.9,max:8900,bar:0,price:0},
  {id:'t562f',name:'562 cc con pistoni forgiati',note:'Più compressione, per motori aspirati spinti.',ms:[70,73],n:2,cc:560,p:43,rpm:7300,rc:12.2,max:9300,bar:.3,price:980},
  {id:'t595',name:'Maggiorato 595 cc',note:'Alesaggio 72, corsa 73.',ms:[72,73],n:2,cc:560,p:45.5,rpm:7300,rc:11.8,max:9200,bar:.2,price:1490},
  {id:'t562t',name:'562 cc forgiato a bassa compressione',note:'Fatto per il turbo, con prigionieri maggiorati.',ms:[70,73],n:2,cc:560,p:40,rpm:7200,rc:9,max:9400,bar:.7,price:1190}]);
add('cam',F4,[{st:1,id:'sport',name:'Camme sportive',note:'Più alzata, minimo ancora regolare.',m:1.04,rpm:200,price:290},{id:'gara',name:'Camme da corsa con molle rinforzate',note:'Spostano la potenza in alto e reggono 500 giri in più.',m:1.085,rpm:500,giri:500,price:560}]);
add('ela',F4,[{id:'n4',name:'Nessuna lavorazione',m:1,price:0},{st:1,id:'r4',name:'Lucidatura dei condotti',m:1.025,heat:1,price:220},{id:'v4',name:'Testa lavorata e valvole maggiorate',m:1.06,rpm:150,heat:2,ott:.2,price:720},{id:'g4',name:'Preparazione da gara',note:'Testa al banco di flusso, sedi rifatte, motore bilanciato.',m:1.1,rpm:300,heat:4,ott:.4,price:1650}]);
add('rin',F4,[{id:'b0',name:'Bielle e viti di serie',note:'Reggono circa 0,55 bar di turbo.',giri:0,bar:.55,price:0},{st:1,id:'b1',name:'Viti biella e prigionieri rinforzati',note:'Fino a circa 0,8 bar.',giri:250,bar:.8,price:180},{id:'b2',name:'Bielle forgiate',note:'Fino a circa 1,2 bar.',giri:700,bar:1.2,price:690},{id:'b3',name:'Bielle in acciaio al cromo e albero bilanciato',note:'Fino a circa 1,8 bar.',giri:1200,bar:1.8,price:1450}]);
add('carb',['sh'],[{id:'i0',name:'Iniezione originale',cap:31,price:0},{st:1,id:'i1',name:'Iniettore maggiorato',cap:48,price:140},{id:'i2',name:'Corpo farfallato, iniettore e pompa maggiorati',cap:95,price:520}]);
add('carb',['t1'],[{id:'k0',name:'Due carburatori originali',cap:47,price:0},{st:1,id:'k1',name:'Kit getti e filtri racing',cap:58,m:1.015,price:110},{id:'k2',name:'Coppia di carburatori a valvola piatta',cap:76,m:1.03,price:790},{id:'k3',name:'Carburatori pressurizzati per turbo',note:'Con pompa e regolatore di pressione della benzina.',cap:185,price:980}]);
add('carb',['t5'],[{id:'j0',name:'Iniezione originale',cap:62,price:0},{st:1,id:'j1',name:'Iniettori maggiorati',cap:98,price:260},{id:'j2',name:'Iniettori grandi e pompa benzina maggiorata FD',cap:215,price:640}]);
add('mar',['sh'],[{id:'s0',name:'Originale catalizzata',m:1,rpm:0,price:0},{st:1,id:'s1',name:'Terminale sportivo',m:1.03,rpm:100,price:290},{id:'s2',name:'Scarico completo da pista',m:1.065,rpm:200,price:560}]);
add('mar',['t1'],[{id:'u0',name:'Originale',m:1,rpm:0,price:0},{st:1,id:'u1',name:'Terminale sportivo',m:1.03,rpm:100,price:340},{id:'u2',name:'Scarico completo 2 in 1 da pista',m:1.075,rpm:250,price:790}]);
add('mar',['t5'],[{id:'x0',name:'Originale catalizzata',m:1,rpm:0,price:0},{st:1,id:'x1',name:'Termignoni completo in titanio',m:1.045,rpm:150,price:896},{id:'x2',name:'Akrapovič Racing Line in titanio',m:1.075,rpm:250,price:1749}]);
add('acc',['sh','t5'],[{id:'e0',name:'Centralina originale',m:1,lim:8900,price:0},{st:1,id:'e1',name:'Modulo aggiuntivo per la mappa',m:1.02,lim:9200,price:260},{id:'e2',name:'MaxxECU Street programmabile',note:'Mappe libere per aspirato e turbo.',m:1.035,lim:10800,prog:1,price:1950}]);
add('acc',['t1'],[{id:'a0',name:'Accensione originale',m:1,lim:8500,price:0},{st:1,id:'a1',name:'Centralina senza limitatore',m:1.015,lim:9800,price:230},{id:'a2',name:'Accensione programmabile con sensore di pressione',note:'Toglie anticipo quando il turbo spinge.',m:1.03,lim:10800,prog:1,price:690}]);
add('raf',F4,[{id:'w0',name:'Originale',cool:0,price:0},{st:1,id:'w1',name:'Radiatore maggiorato',cool:7,price:260},{id:'w2',name:'Radiatore da corsa e radiatore dell’olio',cool:14,price:620},{id:'w3',name:'Radiatore da corsa, olio e pompa elettrica',cool:20,price:980}]);
add('var',['sh'],[{id:'v0',name:'Originale',eff:.82,lo:2.3,hi:.82,price:0},{st:1,id:'v1',name:'Malossi Multivar 2000 MHR',eff:.86,lo:2.4,hi:.77,price:171},{id:'v2',name:'Malossi completo: variatore, cinghia, semipuleggia',eff:.89,lo:2.45,hi:.72,price:449}]);
add('var',TM,[{id:'q0',name:'Originale',eff:.84,lo:2.04,hi:.76,price:0},{st:1,id:'q1',name:'Malossi Multivar MHR Next',eff:.87,lo:2.12,hi:.73,price:212},{b:'pol',id:'q2',name:'Polini Hi-Speed Evolution',eff:.885,lo:2.18,hi:.71,price:375},{id:'q3',name:'Malossi Over Range MHR Next',eff:.9,lo:2.25,hi:.66,price:497}]);
add('fri',['sh'],[{id:'f0',name:'Originale',bite:.84,cv:34,price:0},{st:1,id:'f1',name:'Molle Malossi rinforzate',bite:.89,cv:40,price:25},{id:'f2',name:'Malossi Maxi Delta Clutch',bite:.97,cv:75,price:159}]);
add('fri',TM,[{id:'g0',name:'Originale a dischi',bite:.86,cv:56,price:0},{st:1,b:'pol',id:'g1',name:'Dischi frizione Polini',bite:.93,cv:85,price:117},{id:'g2',name:'Frizione rinforzata per turbo',note:'Dischi, molle e campana in acciaio.',bite:1,cv:170,price:520}]);
add('gom',F4,[{id:'m0',name:'Stradali di serie',mu:.98,price:0},{st:1,id:'m1',name:'Sportive a doppia mescola',mu:1.07,price:260},{id:'m2',name:'Racing stradali',mu:1.15,price:340},{id:'m3',name:'Slick',mu:1.24,price:480}]);
add('fre',F4,[{id:'d0',name:'Originali',br:.95,price:0},{st:1,id:'d1',name:'Pastiglie racing e tubi in treccia',br:1.03,price:190},{id:'d2',name:'Dischi flottanti e pinze radiali',br:1.12,price:980}]);
add('forc',F4,[{id:'h0',name:'Forcella originale',g:1,price:0},{st:1,id:'h1',name:'Molle progressive e olio',g:1.012,price:170},{id:'h2',name:'Cartucce regolabili',g:1.03,price:790}]);
add('amm',F4,[{id:'o0',name:'Originale',g:1,price:0},{st:1,id:'o1',name:'Ammortizzatori sportivi regolabili',g:1.015,price:292},{id:'o2',name:'Racing con serbatoio separato',g:1.035,price:890}]);
add('peso',['sh'],[{id:'p0',name:'Completo',kg:167,price:0},{st:1,id:'p1',name:'Senza accessori, 9 kg in meno',kg:158,price:120},{id:'p2',name:'Allestimento corsa, 24 kg in meno',kg:143,price:890}]);
add('peso',['t1'],[{id:'l0',name:'Completo',kg:214,price:0},{st:1,id:'l1',name:'Senza accessori, 12 kg in meno',kg:202,price:140},{id:'l2',name:'Allestimento corsa, 34 kg in meno',kg:180,price:1300}]);
add('peso',['t5'],[{id:'n0',name:'Completo',kg:216,price:0},{st:1,id:'n1',name:'Senza accessori, 11 kg in meno',kg:205,price:150},{id:'n2',name:'Allestimento corsa, 33 kg in meno',kg:183,price:1600}]);
add('oil',F4,[{id:'y0',name:'Olio motore di serie 10W-40',film:0,m:1,price:0},{st:1,id:'y1',name:'Sintetico con esteri 5W-40',film:5,m:1.003,price:48},{id:'y2',name:'Motul 300V Factory Line 10W-40',note:'Esteri, da competizione.',film:10,m:1.008,price:72},{id:'y3',name:'Motul 300V Factory Line 15W-50',note:'Più denso: per il turbo e i tiri lunghi.',film:14,m:1.004,price:74}]);
// bar: pressione massima, def: quella consigliata, on e pieno: giri a cui comincia a spingere e a cui è a regime
add('tur',['sh'],[{id:'fs1',name:'FD Motoracing turbo per SH 300',note:'Turbina piccola, collettore e intercooler. Vuole benzina e centralina adatte.',bar:.9,def:.5,on:3200,pieno:5200,kg:9,price:5500},{id:'fs2',name:'Turbo SH 300 maggiorato con MaxxECU',note:'Turbina più grande, centralina compresa.',bar:1.5,def:.9,on:4000,pieno:6200,kg:11,ecu:1,price:8900}]);
add('tur',['t1'],[{id:'ft1',name:'FD Motoracing turbo per T-MAX 500',note:'Sui carburatori pressurizzati. Turbina piccola, pronta in basso.',bar:.9,def:.5,on:2800,pieno:4700,kg:12,price:6500},{id:'ft2',name:'Turbo T-MAX 500 maggiorato',note:'Turbina grande, accensione programmabile compresa.',bar:1.6,def:1,on:3700,pieno:5900,kg:14,ecu:1,price:9400}]);
add('tur',['t5'],[{id:'fx1',name:'FD Motoracing turbo senza elettronica',note:'Turbina piccola. Centralina a parte.',bar:.9,def:.5,on:2800,pieno:4600,kg:12,price:6500},{id:'fx2',name:'FD Motoracing turbo con MaxxECU Street',note:'Il kit completo.',bar:1.2,def:.8,on:3100,pieno:5000,kg:12,ecu:1,price:9500},{id:'fx3',name:'Turbina grande da record',note:'Più ritardo, molta più aria.',bar:1.9,def:1.4,on:4100,pieno:6200,kg:15,ecu:1,price:13500}]);
add('ic',F4,[{id:'z1',name:'Intercooler frontale maggiorato',e:.86,cool:2,price:420},{id:'z2',name:'Intercooler e iniezione di acqua e metanolo',note:'Raffredda l’aria e allontana la detonazione.',e:.93,ott:1.2,cool:4,price:1150}]);}
// Ingranaggi per famiglia: denti stimati, rapporti totali vicini a quelli veri
const ZPF={z:ZP,r:ZP,sh:[[15,52],[16,51],[17,50],[18,49],[19,48],[20,47],[21,46]]},ZSF={z:ZS,r:ZS,sh:[[16,50],[17,49],[18,48],[19,47],[20,46]]};
ZPF.t1=ZPF.t5=[[22,52],[23,51],[24,50],[25,49],[26,48],[27,47],[28,46]];ZSF.t1=ZSF.t5=[[17,49],[18,48],[19,47],[20,46],[21,45]];
// Regolazioni che cambiano nome o campo sui 4 tempi. no: non esiste
ADJ.bst={tab:'turbo',label:'Pressione del turbo',min:0,max:1.9,step:.05,u:' bar',tip:'La wastegate apre qui. Più pressione = più coppia, ma servono alimentazione, bielle e benzina antidetonante all’altezza. Con la centralina programmabile la mappa segue da sola, sui carburatori cambia i getti a mano.'};
const INI={jet:{label:'Benzina in alto',u:'%',min:60,max:220,tip:'Mappa a pieno gas: 100 è la quantità di serie. Con il turbo ne serve molta di più.'},pil:{label:'Benzina al minimo',u:'%',min:60,max:150,tip:'Regolarità in basso e riapertura del gas.'},spi:{label:'Benzina ai medi',step:1,u:'',names:['','−10%','−5%','Base','+5%','+10%'],tip:'Mappa a gas parzializzato.'}};
const T4A={mix:{no:1},sq:{no:1},adv:{min:8,max:42,step:1,tip:'Con il turbo si toglie anticipo, altrimenti detona.'},vc:{label:'Volume della camera, per cilindro',min:16,max:62,step:.25,tip:'Meno volume = più compressione. Con il turbo serve abbassarla.'},rol:{min:8,max:36,step:.5},cl:{min:2000,max:7500,tip:'A quanti giri parte lo scooter. Con il turbo conviene alzarlo, così la turbina è già in pressione.'},pf:{min:1.2,max:3},pr:{min:1.2,max:3}};
const ADJF={sh:{...T4A,...INI},t5:{...T4A,...INI},t1:{...T4A,jet:{label:'Getti del massimo',min:90,max:320},pil:{label:'Getti del minimo',min:30,max:90}}};
const adjD=(k,m=S.mount.m)=>{const f=famiglia(m),d={...ADJ[k],...(ADJF[f]?.[k]||{})};if(k==='zp')d.names=ZPF[f].map(z=>z.join('/'));if(k==='zs')d.names=ZSF[f].map(z=>z.join('/'));if(k==='bst'){const b=part('tur',S.mount.tur).bar;d.no=!b;d.max=b||1.9}if(k==='vc'&&f==='z')d.max=11;return d};

// --- motore 4 tempi
const RUL={sh:[7300,20],t1:[6800,23],t5:[6900,22]}; // giri di cambiata con i rulli di serie
const PA=k=>k*.86; // quanto rende ogni bar in più, prima delle perdite di calore
// senza regolazioni (a) propone la pressione che le bielle montate reggono
function ideals4(m,trk,a){
  const q=k=>part(k,m[k]),cil=q('cil'),cam=q('cam'),acc=q('acc'),tur=q('tur'),ic=q('ic'),ela=q('ela'),reg=Math.floor((q('rin').bar+(cil.bar||0)*.5)*20+.001)/20,b=tur.bar?Math.min(a?.bst??Math.min(tur.def,reg),tur.bar):0,f=famiglia(m.m);
  const peak=cil.rpm+cam.rpm*1||cil.rpm,pk=peak+(q('mar').rpm||0)+(ela.rpm||0),max=cil.max+(cam.giri||0)+q('rin').giri,lim=Math.min(acc.lim,max+200),use=Math.min(pk,lim-250);
  const air=(1-.0026*(trk.temp-20))*(1-.00009*trk.alt),ott=q('ben').ott+(ela.ott||0)+(b?ic.ott||0:0),rcMax=(12.4+ott*.7)/(1+b*.44*(1.55-ic.e)),jet0=f==='t1'?138:100;
  return{peak:pk,use,lim,max,b,rcMax,jet:jet0*air*(1+(q('mar').m-1)*.4+(cil.p/part('cil',PARTS.cil.items.find(i=>i.f?.[0]===f).id).p-1)*.35)*(1+.5*b),pil:(f==='t1'?47:100)*(.5+.5*air),rc:Math.min(cil.rc,rcMax-.3),adv:Math.round(30-9*b),mix:3,
    fp:5+trk.bump,fd:7-trk.bump*4,rp:6-trk.bump*2,rd:6.5-trk.bump*3.5,press:2.3-(trk.temp-15)*.012,rol:RUL[f][1]*Math.pow(RUL[f][0]/use,2),cl:use*(b?.68:.6)};
}
const sali=(r,t)=>{const x=clamp((r-t.on)/(t.pieno-t.on),0,1);return x*x*(3-2*x)};
function calc4(m,a,trk){
  const MD=MODELLI[m.m],kc=CIRC/MD.ci,q=k=>part(k,m[k]),I=ideals4(m,trk,a),cil=q('cil'),mar=q('mar'),carb=q('carb'),acc=q('acc'),va=q('var'),fri=q('fri'),ela=q('ela'),ben=q('ben'),oil=q('oil'),tur=q('tur'),ic=q('ic'),rin=q('rin'),b=I.b;
  const prog=acc.prog||tur.ecu, eMax=a.jet/I.jet-1-(b&&!prog?.12*b:0), ePil=a.pil/I.pil-1, eMid=eMax*.45+(a.spi-3)*.05;
  const mix=e=>clamp(e>0?1-3*e*e:1-.12*e-7*e*e,.35,1.01),rc=compressione(cil,a).rc,dR=rc-cil.rc,dA=a.adv-I.adv,fin=totale(a.zp,a.zs,m.m);
  const det=Math.max(0,rc-I.rcMax)*1.1+Math.max(0,dA-2)*.22+(b?Math.max(0,-eMax-.05)*9*b:0)+(b&&!prog?.35*b:0),tocca=0,kb=PA(b)*(.62+.42*ic.e);
  let P=cil.p*mar.m*q('cam').m*ela.m*acc.m*(carb.m||1)*ben.m*oil.m*(1+.022*dR)*(1-.0014*dA*dA)*(1-.02*Math.min(20,det*det));
  const peak=I.peak,lim=acc.lim,max=I.max,wr=.17;
  const forma=r=>{const x=r/peak,T=Math.max(.35,1+.13*(1-Math.pow((x-.72)/.28,2)));return x<1?x*T:Math.exp(-Math.pow((x-1)/wr,2))}; // aspirato: coppia piena ai medi
  const tetto=p=>p/Math.pow(1+Math.pow(p/carb.cap,6),1/6),mx=mix(eMax);
  const curve=r=>{const x=r/peak,e=x<.5?ePil*.6+eMid*.4:x<.8?eMid:0;return tetto(P*forma(r)*(1+kb*(b?sali(r,tur):0)))*mx*(x<.8?mix(e):1)*(r>lim?Math.max(0,1-(r-lim)/250):1)};
  let Pm=0,pk=peak;for(let r=2000;r<=Math.min(lim,11500);r+=100){const p=curve(r);if(p>Pm){Pm=p;pk=r}}
  const kMol=[.95,1,1.06][a.mol],R=RUL[famiglia(m.m)],shift=R[0]*Math.sqrt(R[1]/a.rol)*kMol,eff=va.eff*[1.005,1,.985][a.mol];
  const sus=1-.0011*(Math.pow(a.fp-I.fp,2)+Math.pow(a.fd-I.fd,2)+Math.pow(a.rp-I.rp,2)+Math.pow(a.rd-I.rd,2))*1.1,pr=1-.2*(Math.pow(a.pf-I.press,2)+Math.pow(a.pr-I.press,2));
  const grip=MD.gr*q('gom').mu*q('forc').g*q('amm').g*clamp(sus,.86,1)*clamp(pr,.85,1),slitta=Math.max(0,Pm/fri.cv-1);
  const heat=74+trk.temp*.3+Pm*(m.m==='sh300'?.28:.17)+b*7-q('raf').cool-(b?ic.cool||0:0)+Math.max(0,-eMax)*150-Math.max(0,eMax)*25+Math.max(0,dA)*1.2+Math.max(0,dR)*2+det*5+(ela.heat||0)+(ben.heat||0);
  const kg=q('peso').kg+(q('aer').kg||0)+(tur.kg||0);
  return{t4:1,P:Pm,peak:pk,lim,max,tmax:111+oil.film,oil,dO:0,curve,shift,eff,grip,heat,eMax,eMid,ePil,I,b,tur:b?tur:0,kb,rc,prog,slitta,cv:fri.cv,clutch:a.cl,bite:fri.bite*clamp(1-Math.pow((a.cl-I.cl)/I.use*1.6,2),.6,1)/(1+slitta*1.2),
    lo:va.lo*fin*kc,hi:va.hi*fin*kc,vlo:va.lo*kc,vhi:va.hi*kc,fin,det,tocca,car:Math.max(0,b-rin.bar-(cil.bar||0)*.5),
    wl:MD.wl*G*(.485+a.alt*.0015)/.62,mass:kg+pesoPil(m),cx:MD.cx*q('aer').cx*(1+(PIL0.cm-172)*.004)*(1+(pesoPil(m)-68)*.002),brake:MD.br*q('fre').br*(1-Math.pow((a.bb-70)/60,2)),agile:MD.ag*(q('aer').ag||1),stab:MD.st,bb:a.bb};
}
function baseSetup4(m,trk){
  const I=ideals4(m,trk),cil=part('cil',m.cil),D=k=>({...ADJ[k],...(ADJF[famiglia(m.m)][k]||{})}),fit=(k,x)=>{const d=D(k);return+clamp(Math.round(x/d.step)*d.step,d.min,d.max).toFixed(2)};
  return{mix:3,sq:.6,bst:I.b,jet:fit('jet',I.jet),pil:fit('pil',I.pil),spi:3,adv:fit('adv',I.adv),vc:fit('vc',camera(cil,I.rc)),zp:3,zs:2,rol:fit('rol',I.rol),mol:1,cl:fit('cl',I.cl),
    fp:fit('fp',I.fp),fd:fit('fd',I.fd),rp:fit('rp',I.rp),rd:fit('rd',I.rd),alt:0,pf:fit('pf',I.press),pr:fit('pr',I.press),bb:70};
}
function advice4(m,a,trk){
  const c=calc4(m,a,trk),I=c.I,o=[],q=k=>part(k,m[k]),ini=m.m!=='tmax500',bz=ini?'benzina':'getto',n=(v,d=1)=>v.toFixed(d).replace('.',','),z=m.m;
  const plug=c.eMax<-.09?['Candela bianca','Magra: scalda e detona. Più '+bz+' in alto.','#f3f0e6']:c.eMax<-.04?['Candela chiara','Un filo magra: più '+bz+' in alto.','#d9c9a4']:c.eMax<.06?['Candela nocciola','Carburazione giusta a pieno gas.','#a8713a']:c.eMax<.16?['Candela scura','Un po’ grassa: meno '+bz+' in alto.','#5a3a22']:['Candela nera','Molto grassa: perdi cavalli.','#1b1512'];
  const T=tiro(c,trk),g=c.tmax-T,gr=perf(c).vmax/3.6/CIRC*60*c.hi,over=Math.max(Math.min(c.shift,c.lim+250),Math.min(gr,c.lim+250))-c.max;
  if(g<0)o.push(`<b>Così grippa:</b> arriva a ${Math.round(T)} °C e questo olio regge fino a ${Math.round(c.tmax)} °C. Più radiatore, olio migliore o meno pressione.`);else if(g<4)o.push(`Margine stretto sulla temperatura: ${Math.round(T)} °C previsti, l’olio cede a ${Math.round(c.tmax)} °C.`);
  if(c.car>.03)o.push(`<b>Così pieghi le bielle:</b> ${n(c.b,2)} bar sono troppi per quelle montate. Bielle forgiate o ${n(c.car,2)} bar in meno.`);
  if(over>300)o.push(`<b>Fuori giri:</b> il motore regge ${Math.round((c.max+300)/50)*50} giri. Rulli più pesanti o rapporti più lunghi.`);
  if(c.det>.6)o.push(`<b>Detona:</b> ${c.rc>I.rcMax?`compressione ${n(c.rc)}:1, con questa ${c.b?'pressione':'benzina'} il limite è ${n(I.rcMax)}:1. Aumenta il volume della camera, usa benzina da corsa${c.b?' o abbassa la pressione':''}.`:'troppo anticipo o miscela magra. A insistere buchi il pistone.'}`);
  if(c.b&&!c.prog)o.push('Il turbo vuole una centralina programmabile: con quella montata la miscela resta magra.');
  if(c.b&&c.P>part('carb',m.carb).cap*.9)o.push('L’alimentazione è al limite: non arriva abbastanza benzina per questa pressione.');else if(!c.b&&c.P>part('carb',m.carb).cap*.85)o.push('L’alimentazione strozza il motore: monta quella maggiorata.');
  if(c.slitta>.02)o.push(`La frizione slitta: regge ${c.cv} CV, tu ne hai ${Math.round(c.P)}.`);
  const d=c.shift-I.use;if(d>400)o.push('Cambia '+Math.round(d/50)*50+' giri sopra il regime ideale: rulli più pesanti.');if(d<-400)o.push('Cambia '+Math.round(-d/50)*50+' giri sotto il regime ideale: rulli più leggeri.');
  if(a.cl<I.cl-900)o.push('La frizione attacca troppo presto: alza lo stacco.');if(a.cl>I.cl+900)o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  if(Math.abs(c.eMid)>.09)o.push(c.eMid<0?'Vuoto ai medi: arricchisci.':'Borbotta ai medi: smagrisci.');
  if(!c.b&&c.rc<q('cil').rc-1)o.push('Compressione bassa per un motore aspirato: riduci il volume della camera.');
  if(c.b&&c.tur.on>a.cl+300)o.push('Alla partenza la turbina dorme: alza lo stacco della frizione.');
  const k=rapporti(c,trk,z),nm=ZPF[famiglia(z)][k.zp].join('/')+' e '+ZSF[famiglia(z)][k.zs].join('/');if(c.fin>k.r*1.1)o.push('Rapporti troppo corti: finisci i giri presto. Prova '+nm+'.');if(c.fin<k.r*.9)o.push('Rapporti troppo lunghi: perdi spunto. Prova '+nm+'.');
  if(Math.max(a.pf,a.pr)>I.press+.35)o.push('Gomme troppo gonfie per questa strada.');if(Math.min(a.pf,a.pr)<I.press-.35)o.push('Gomme troppo sgonfie per questa strada.');
  if(!o.length)o.push('Per me è a posto. Si va a correre.');return{plug,tips:o,c};
}
// Riparazioni: sui maxi costano di più
const guasto4=m=>{const c=part('cil',m.cil),n=c.n,x={grip:180*n+c.price*.4,pist:220*n+c.price*.45,alb:520+c.price*.2,bie:260*n+part('rin',m.rin).price*.6}[m.rotto]||0;return Math.round(x/10)*10};
// Piloti del tabellone e del duello quando corri con un maxi: stesso modello, preparazione secondo il livello
const RIV4=(m,liv)=>{const f=famiglia(m),k=(k,i)=>{const L=PARTS[k].items.filter(x=>inFam(k,x,f));return L[Math.min(i,L.length-1)].id},n={amatore:0,esperto:1,pro:2}[liv]??1,o={m,pil:{kg:75,cm:175}};
  for(const q of['cam','ela','mar','carb','var','fri','gom','fre','forc','amm','peso','raf','rin','acc','oil','cil'])o[q]=k(q,n);if(n===2){o.tur=k('tur',1);o.carb=k('carb',9);o.cil=k('cil',9);o.rin=k('rin',9);o.fri=k('fri',9);o.aer='gara';o.raf=k('raf',9)}return o};
SFIDANTI.push(
  {id:'s10',name:'Donna Rosalia',num:300,max:12000,k:.99,m:{m:'sh300',pil:{kg:75,cm:175},cil:'sh340t',cam:'gara',ela:'g4',rin:'b2',carb:'i2',mar:'s2',acc:'e2',raf:'w2',var:'v2',fri:'f2',gom:'m2',peso:'p2',oil:'y2',ben:'race',tur:'fs2',ic:'z1'},d:'SH 300 turbo, sembra quello della spesa',f:1,r:1,c:['#e9ebec','#8c1420','#1d1f22']},
  {id:'s11',name:'Tano',num:500,max:18000,k:.99,m:{m:'tmax500',pil:{kg:75,cm:175},cil:'t560t',cam:'gara',ela:'g4',rin:'b2',carb:'k3',mar:'u2',acc:'a2',raf:'w2',var:'q3',fri:'g2',gom:'m2',peso:'l2',oil:'y3',ben:'race',tur:'ft2',ic:'z1',aer:'gara'},d:'TMAX 500 del 2001 turbo, 560 cc',f:1,r:1,c:['#dba400','#1b1c1f','#1b1c1f']},
  {id:'s12',name:'Il Notaio',num:560,max:30000,k:1,m:{m:'tmax560',pil:{kg:75,cm:175},cil:'t562t',cam:'gara',ela:'g4',rin:'b3',carb:'j2',mar:'x2',acc:'e2',raf:'w3',var:'q3',fri:'g2',gom:'m3',peso:'n2',oil:'y3',ben:'race',tur:'fx3',ic:'z2',aer:'filante'},d:'TMAX 560 con turbina grande, tutto quello che si può comprare',f:1,r:1,c:['#101114','#d9a520','#101114']});
PUNTATE.push(12000,20000,30000);
