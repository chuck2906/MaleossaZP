// Dati di gioco: piloti, piste, ricambi, regolazioni.
// Titoli dei piloti da fonti pubbliche; numeri, livree e valori di abilità sono invenzioni di gioco (tranne il 46 e la livrea 1997 di Sanchini).
const RIDERS = [
  {id:'sciacca', name:'Vincenzo Sciacca', num:1, note:'Campione ScooterMatic 2024, 2025, 2026', skill:1.0, cons:.96, f:2, r:2, c:['#e1121b','#111111','#ffffff']},
  {id:'consoli', name:'Alberto Consoli', num:17, note:'Campione 2017, 2019, 2023', skill:.99, cons:.93, f:1, r:2, c:['#0b57d0','#ffffff','#ffd400']},
  {id:'sanchini', name:'Mauro Sanchini', num:46, note:'Campione nazionale scooter 1997', skill:.985, cons:.94, f:1, r:1, c:['#ff3b12','#ff9d1c','#b9e51e']},
  {id:'svara', name:'Klemen Svara', num:23, note:'Campione Scooter Velocità 2023', skill:.98, cons:.94, f:2, r:2, c:['#12b0a0','#101820','#ffffff']},
  {id:'rizzo', name:'Pietro Rizzo', num:21, note:'Campione ScooterMatic 2021', skill:.975, cons:.92, f:2, r:1, c:['#ffd400','#111111','#e1121b']},
  {id:'marino', name:'Samuele Marino', num:18, note:'Titolo italiano 2018', skill:.97, cons:.92, f:1, r:1, c:['#ffffff','#e1121b','#111111']},
  {id:'iannini', name:'Giuseppe Iannini', num:77, note:'Secondo nella finale 2023', skill:.972, cons:.9, f:2, r:2, c:['#7a1fd1','#ffffff','#111111']},
  {id:'scelzo', name:'Gennaro Scelzo', num:5, note:'Titolo Girone Sud 2026', skill:.962, cons:.9, f:1, r:2, c:['#38b6ff','#0a2a66','#ffffff']},
  {id:'bonomo', name:'Francesco Bonomo', num:91, note:'Vincitore a Triscina, Girone Sicilia', skill:.955, cons:.89, f:2, r:1, c:['#f26a00','#1b1b1b','#ffffff']},
  {id:'bernardelli', name:'Luca Bernardelli', num:12, note:'Campione Velocità Replica 2026', skill:.95, cons:.9, f:2, r:2, c:['#111111','#e1121b','#ffd400']},
  {id:'vacchiano', name:'Nando Vacchiano', num:33, note:'Titolo Regioni Sud', skill:.945, cons:.88, f:1, r:1, c:['#1fa84a','#ffffff','#e1121b']},
];
const POINTS = [25,20,16,13,11,10,9,8,7,6,5,4];
const PRIZE = [900,720,580,470,390,330,280,240,200,170,140,120];
const DIFF = {
  amatore:{name:'Amatore', p:9.8, grip:.84, pay:1},
  esperto:{name:'Esperto', p:14.5, grip:.98, pay:1.35},
  pro:{name:'Pro', p:20, grip:1.1, pay:1.8},
};
// Sfide a soldi sulla SS624: personaggi inventati, ognuno con il suo scooter. max è la puntata più alta che accettano, k la mano in partenza.
const SFIDANTI = [
  {id:'s1', name:'Peppe', num:50, max:50, k:.93, m:{pil:{kg:75,cm:175}}, d:'50 di serie, casco del fratello', f:1, r:1, c:['#1f5fbf','#1f5fbf','#22252a']},
  {id:'s2', name:'Giusy', num:7, max:100, k:.95, m:{m:'sfera',pil:{kg:75,cm:175},cil:'black',mar:'nardo',var:'multi'}, d:'Sfera con Top Black Trophy e Top Nardò', f:2, r:2, c:['#f4f4f0','#c23b78','#3a3d42']},
  {id:'s3', name:'Nino', num:13, max:200, k:.96, m:{m:'scarabeo',pil:{kg:75,cm:175},cil:'psport',mar:'team4',carb:'c19',var:'hs',fri:'sc3',gom:'sport'}, d:'Scarabeo con Polini Sport e Scooter Team 4', f:1, r:2, c:['#141414','#b9e51e','#141414']},
  {id:'s4', name:'Sara', num:88, max:400, k:.97, m:{pil:{kg:75,cm:175},aer:'pulita',cil:'pcorsa',mar:'fr4',carb:'cp21',var:'hs',fri:'sc3',lam:'plam',alb:'rhq',gom:'sport',peso:'medio'}, d:'Polini Corsa e For Race 4', f:2, r:1, c:['#d3151d','#ffffff','#111111']},
  {id:'s5', name:'Toni', num:34, max:800, k:.98, m:{m:'free',pil:{kg:75,cm:175},aer:'pulita',cil:'tpr',mar:'fr4',carb:'cp21',var:'hs',fri:'tfr',lam:'tvf',alb:'rhq',acc:'dig',gom:'tt',peso:'medio'}, d:'Free con Top TPR e V-Force, alleggerito', f:1, r:1, c:['#7a1fd1','#21d0c3','#111111']},
  {id:'s6', name:'Rosy', num:624, max:1500, k:.985, m:{pil:{kg:75,cm:175},aer:'gara',cil:'evo3',mar:'fr5',carb:'c28',var:'over',fri:'delta',lam:'tvf',alb:'ppre',acc:'dig',raf:'mag',gom:'tt',peso:'medio'}, d:'Polini Evolution 3 e For Race 5', f:2, r:2, c:['#ffd400','#111111','#ffd400']},
  {id:'s7', name:'Mimmo', num:9, max:3000, k:.99, m:{pil:{kg:75,cm:175},aer:'gara',car:'cone',cil:'cone',mar:'team',carb:'c28',var:'over',fri:'delta',lam:'mhr',alb:'team',acc:'rot',raf:'race',gom:'slick',peso:'corsa'}, d:'Malossi C-One 70, tutto da corsa', f:1, r:1, c:['#e1121b','#ffffff','#111111']},
  {id:'s8', name:'Il Professore', num:100, max:6000, k:1, m:{pil:{kg:75,cm:175},aer:'filante',car:'pre100',cil:'pre4100',mar:'team',carb:'c30',var:'over',fri:'delta',lam:'mhr',acc:'rot',raf:'race',gom:'slick',peso:'corsa'}, d:'Polini P.R.E. 4 da 100 cc', f:2, r:2, c:['#101820','#d9a520','#101820']},
  {id:'s9', name:'Ercole', num:180, max:10000, k:1, m:{m:'runner',pil:{kg:75,cm:175},aer:'filante',car:'rcar',cil:'r210',alb:'rmhr',mar:'rmhr',carb:'c30',var:'rovr',fri:'rdel',lam:'rlam',acc:'rdig',raf:'race',gom:'slick',peso:'corsa'}, d:'Runner 180 con il 210 Malossi', f:1, r:1, c:['#d3151d','#111111','#ffffff']},
];
const PUNTATE = [20,50,100,200,400,800,1500,3000,6000];
// Piste di fantasia. Punti di controllo in metri.
// Anello di velocità, di fantasia: due rettilinei in piano da 2,4 km uniti da curve di 180 m di raggio
const PROVA={id:'prova',prova:1,big:2.4,name:'Anello di velocità',place:'Pianura',temp:15,alt:20,bump:.1,w:13,sky:['#3d93dc','#dfeaf0'],sun:[-.5,.7,.45],sunC:'#fff1d6',grass:['#7d8a4a','#68763c'],theme:'poplar',hill:'#93a996',
  pts:(()=>{const p=[],r=180,l=1200;for(const e of[1,-1]){for(let x=-l;x<l;x+=240)p.push([e*x,-e*r]);for(let a=0;a<8;a++){const t=-Math.PI/2+a*Math.PI/8;p.push([e*(l+Math.cos(t)*r),e*Math.sin(t)*r])}}return p})()};
const TRACKS = [
  {id:'emilia', name:'Kartodromo Valle dei Motori', place:'Pianura emiliana', temp:17, alt:30, bump:.35, w:9.5, sky:['#4f9fe0','#dcecf2'], sun:[.5,.75,.35], sunC:'#fff2d8', grass:['#5b7440','#4a6335'], theme:'poplar', hill:'#8fae9a',
   pts:[[-150,-70],[-60,-72],[40,-72],[130,-70],[168,-46],[160,-14],[118,-4],[84,8],[92,36],[134,48],[142,80],[104,98],[52,88],[34,54],[22,16],[-8,-12],[-42,2],[-50,42],[-74,76],[-118,82],[-146,54],[-126,22],[-134,-8],[-176,-22],[-182,-54]]},
  {id:'riviera', name:'Pista Riviera Adriatica', place:'Costa romagnola', temp:27, alt:3, bump:.2, w:10, sky:['#2387d8','#fbe3b4'], sun:[-.6,.5,.4], sunC:'#ffe2ab', grass:['#a2a254','#8c9147'], theme:'pine', hill:'#4aa6c9',
   pts:[[-130,-90],[-30,-90],[80,-90],[160,-86],[190,-56],[172,-26],[128,-28],[84,-34],[56,-10],[80,20],[136,24],[176,46],[170,84],[126,98],[60,88],[10,92],[-30,70],[-20,34],[-50,8],[-94,18],[-104,58],[-140,82],[-178,58],[-176,6],[-176,-54]]},
  {id:'umbria', name:'Circuito dei Colli Umbri', place:'Umbria', temp:21, alt:420, bump:.6, w:9, sky:['#5b8fd0','#ffe0c0'], sun:[.7,.38,-.4], sunC:'#ffd29a', grass:['#727d45','#606b38'], theme:'cypress', hill:'#7f9a78',
   pts:[[-140,-60],[-60,-76],[30,-80],[100,-74],[128,-46],[106,-20],[66,-22],[34,-6],[48,24],[96,20],[140,28],[160,60],[136,92],[90,90],[56,66],[16,70],[-14,96],[-62,100],[-88,72],[-62,42],[-30,24],[-40,-12],[-84,-14],[-108,16],[-150,20],[-178,-10],[-174,-44]]},
  {id:'sicilia', name:"Autodromo dell'Etna", place:'Sicilia, tappa finale', temp:31, alt:160, bump:.45, w:10, sky:['#2b5aa8','#ffc79a'], sun:[-.75,.36,-.35], sunC:'#ffdcb4', grass:['#7a7850','#666440'], theme:'etna', hill:'#4b3f52',
   pts:[[-160,-84],[-50,-84],[60,-84],[150,-82],[196,-60],[200,-20],[166,0],[126,-16],[92,-40],[52,-34],[44,0],[76,26],[124,40],[150,72],[122,102],[72,96],[28,66],[-14,48],[-50,66],[-64,100],[-110,106],[-138,76],[-116,40],[-76,14],[-82,-20],[-124,-22],[-160,-2],[-196,-18],[-200,-60]]},
];
// Scooter del garage. dk: kg rispetto allo Zip SP; cx aria, wl impennata, gr tenuta, ag agilità, st stabilità, br freni (1 = Zip SP); ci: circonferenza della ruota in metri.
// Pesi a secco pubblicati: Free 73 kg, Scarabeo 71 kg, Runner FXR 180 107 kg. Sfera, coefficienti e prezzi dell'usato sono stime.
const MODELLI={
  zip:{n:'Piaggio Zip SP', price:1200, dk:0,cx:1,wl:1,gr:1,ag:1,st:1,br:1,ci:1.31, d:'Il riferimento: raffreddato a liquido, basso e corto.', c:['#ff3b12','#ff9d1c','#b9e51e']},
  free:{n:'Piaggio Free', price:650, dk:-7,cx:1.02,wl:1.03,gr:.975,ag:1.04,st:.98,br:.95,ci:1.52, d:'Leggero, ruote alte e strette. Parte bene, tiene meno.', c:['#f4f4f0','#1fa84a','#22252a']},
  scarabeo:{n:'Aprilia Scarabeo', price:850, dk:-9,cx:1.07,wl:1,gr:.985,ag:.95,st:1.08,br:.97,ci:1.68, d:'Ruote da 16: stabile e leggero, ma prende aria e vuole rapporti corti.', c:['#8c1420','#efe6d0','#3a2a22']},
  sfera:{n:'Piaggio Sfera', price:750, dk:-3,cx:.975,wl:1.03,gr:1.02,ag:1.02,st:1.02,br:1,ci:1.31, d:'Un po’ più filante e composto dello Zip.', c:['#1f5fbf','#f4f4f0','#22252a']},
  runner125:{n:'Gilera Runner FX 125', price:1500, cc:125, dk:28,cx:.93,wl:1.08,gr:1.05,ag:.93,st:1.08,br:1.05,ci:1.5, d:'Pesante ma potente già di serie. Accetta i kit 172 e 210 del Runner 180.', c:['#1f4fa8','#dfe3e6','#22252a']},
  runner:{n:'Gilera Runner FXR 180', dk:30,cx:.93,wl:1.08,gr:1.05,ag:.93,st:1.08,br:1.08,ci:1.5, d:'176 cc, 2 tempi. Pesa 30 kg in più, ma la coppia è un’altra cosa. Vuole ricambi suoi.', c:['#d3151d','#f4f4f0','#22252a']}};
// Premi del campionato: p = titoli che servono. Preparazione al massimo del catalogo, travasi e scarico compresi
const CORSA={raf:'race',fre:'hur',forc:'ergal',amm:'rs24',aer:'filante',peso:'corsa'};
const TROFEI={
  sfera:{p:1, vale:2500, n:'Sfera Trofeo 115', d:'Motore LMR 115 completo, trasmissione LMR, freni 8.1.', c:['#101820','#ffd400','#f4f4f0'], mount:{...CORSA,oil:'mtop',car:'rclmr',cil:'l115',alb:'l39',carb:'l38',lam:'vf3',mar:'lsc',acc:'sel2',var:'lcvt',fri:'stc',gom:'pmt'}},
  runner:{p:2, vale:3000, n:'Runner Trofeo 210', d:'FXR 180 con Malossi MHR 210, espansione, Overrange, freni 8.1.', c:['#d3151d','#111111','#f4f4f0'], mount:{...CORSA,oil:'mtop',car:'rcar',cil:'r210',alb:'rmhr',carb:'c30',lam:'rlam',mar:'rmhr',acc:'rdig',var:'rovr',fri:'rdel',gom:'slick'}}};
// Ricambi. r: solo per i Runner 125 e 180 (per: solo per quel modello); u: anche per i Runner. Potenze alla ruota indicative. b: marca con etichetta (top = Top Performances, pol = Polini); st: pezzo da strada, gli altri sono da pista.
// Prezzi Top e Polini da listini e negozi online. Stimati: carter P.R.E. 70, albero P.R.E. 70. Top Nardò: prezzo del 2007. Frizione Polini: del 2012 circa.
const PARTS = {
  // min e max: cilindrate che il pezzo accetta. I cilindri con fl hanno il fissaggio a flangia e non vanno sul carter originale.
  car:{label:'Carter motore', tab:'motore', items:[
    {id:'orig', name:'Originale Piaggio', note:'Fino a 70 cc.', m:1, max:70, price:0},
    {b:'pol', id:'pre70', name:'Polini Evolution P.R.E. 70', note:'Fino a 70 cc. Accetta anche cilindri a flangia.', m:1.018, max:70, price:750},
    {b:'pol', id:'pre100', name:'Polini Evolution P.R.E. 100', note:'Per 94 e 100 cc, alberi a corsa lunga.', m:1.02, min:94, max:100, price:799},
    {id:'cone', name:'Malossi C-One', note:'Fino a 70 cc. Accetta cilindri a prigionieri passanti e a flangia.', m:1.02, max:70, price:475},
    {id:'rcone', name:'Malossi RC-One', note:'Per 94 e 100 cc, con carter pompa per alberi a corsa lunga.', m:1.02, min:94, max:100, price:497},
    {x:'otto', id:'fire', name:'8.1 Fireblade', note:'Per 70, 94 e 100 cc. Dal pieno, raffreddato ad acqua e aria.', m:1.02, max:100, cool:3, price:1499},
    {x:'lmr', id:'rclmr', name:'Malossi RC-One lavorato LMR', note:'Per 94, 100 e 115 cc. È il carter dei motori completi LMR.', m:1.03, min:94, max:115, price:796},
    {r:1, id:'rcar', name:'Originale Gilera', m:1, price:0}]},
  cil:{label:'Gruppo termico', tab:'motore', items:[
    {id:'orig', name:'Originale 49,4 cc', p:4.6, rpm:7600, rc:11, price:0},
    {b:'top', st:1, id:'black', name:'Top Black Trophy 70 ghisa', p:9.4, rpm:9000, rc:11.5, price:206},
    {b:'pol', st:1, id:'psport', name:'Polini Sport 70 ghisa', note:'Pensato per l’uso di tutti i giorni.', p:9.8, rpm:9200, rc:11.8, price:219},
    {b:'top', st:1, id:'due', name:'Top Due Plus 70 ghisa', note:'Alesaggio 47,6.', p:10.8, rpm:9700, rc:12, price:238},
    {b:'pol', st:1, id:'pcorsa', name:'Polini Corsa 70 ghisa', note:'5 travasi, scarico ovale, pistone a due fasce.', p:12.3, rpm:10400, rc:12.5, price:288},
    {b:'top', id:'tpr', name:'Top TPR 70 alluminio', note:'5 travasi, scarico con traversino, pistone monofascia.', p:14, rpm:11200, rc:13, price:231},
    {b:'pol', id:'evo3', name:'Polini Evolution 3 70', p:17, rpm:12200, rc:14, price:385},
    {b:'pol', id:'pre470', name:'Polini Evolution P.R.E. 4 70', note:'Alesaggio 47,6. Fissaggio a flangia: vuole un carter P.R.E. o C-One.', car:'pre70', fl:1, p:20.4, rpm:13300, rc:14.5, price:567},
    {b:'pol', id:'pre4100', name:'Polini Evolution P.R.E. 4 100 cc', note:'Alesaggio 52, corsa 47. Albero compreso, carter escluso.', car:'pre100', p:27.4, rpm:13900, rc:14, price:1184, cc:100, k:1.36, top:1.1, alb:{name:'Polini P.R.E. 2 corsa 47', note:'Per il 100 cc Polini.', m:1.04,max:15200}},
    {st:1, id:'ghisa', name:'Malossi 70 ghisa', p:10.2, rpm:9400, rc:12, price:190},
    {id:'replica', name:'Malossi MHR Replica 70 alluminio', p:13.8, rpm:11000, rc:13, price:290},
    {id:'team', name:'Malossi MHR Team 70, 7 travasi', p:17.2, rpm:12300, rc:14, price:390},
    {id:'cone', name:'Malossi C-One 70', note:'Fissaggio a flangia: vuole il carter C-One.', car:'cone', fl:1, p:20.2, rpm:13300, rc:14.5, price:456},
    // 52x44 e 52x47: prezzo del cilindro dai listini Malossi più 430 € stimati per l'albero
    {id:'bb94', name:'Malossi MHR Big Bore 94 cc', note:'Alesaggio 52, corsa 44. Albero compreso, carter escluso.', car:'rcone', p:24.1, rpm:13300, rc:14, price:883, cc:94, k:1.22, top:1.05, alb:{name:'Malossi corsa 44', note:'Per il Big Bore 94 cc.', m:1.04,max:15200}},
    {id:'tr100', name:'Malossi MHR Testa Rossa 100 cc', note:'Alesaggio 52, corsa 47. Albero compreso, carter escluso.', car:'rcone', p:27.05, rpm:14000, rc:14, price:933, cc:100, k:1.36, top:1.1, alb:{name:'Malossi corsa 47', note:'Per il Testa Rossa 100 cc.', m:1.04,max:15200}},
    // Voci con x: cataloghi ottopuntouno.net (otto) e lmrengines.com (lmr). Misure e prezzi dai siti (dicembre 2026), prestazioni stimate.
    // Prezzo stimato dove manca a listino: carburatori, albero LMR 70 (differenza dal kit), V-Force 3, Selettra 2. I 100 e 115 sommano cilindro e albero.
    {x:'otto', id:'r18_70', name:'8.1 R-18 70 cc', note:'Alesaggio 47,6, corsa 39,3, luci booster.', car:'fire', p:21.35, rpm:13700, rc:14.5, price:649},
    {x:'otto', id:'r18_100', name:'8.1 R-18 100 cc', note:'Alesaggio 52, corsa 47, luci booster. Albero 8.1 biella 100 compreso, carter escluso.', car:'fire', p:28.4, rpm:14100, rc:14, price:1298, cc:100, k:1.36, top:1.1, alb:{name:'8.1 R-18 corsa 47', note:'Per il 100 cc 8.1. Biella 100, inserti in tungsteno, circa 1,8 kg.', m:1.05,max:15600}},
    {x:'lmr', id:'l70', name:'LMR 70 cc 2026', note:'Alesaggio 47,6, corsa 39,3, RDC 14,6:1, scarico booster.', car:'cone', p:21.6, rpm:13700, rc:14.6, price:649},
    {x:'lmr', id:'l100', name:'LMR 100 cc', note:'Alesaggio 52, corsa 47, RDC 15,7:1, squish 0,6. Albero LMR biella 100 compreso, carter escluso.', car:'rclmr', p:29.1, rpm:14000, rc:15.7, price:1362, cc:100, k:1.36, top:1.1, alb:{name:'LMR corsa 47', note:'Per il 100 cc LMR. Biella 100, 4 inserti in tungsteno, 1740 g.', m:1.05,max:15600}},
    {x:'lmr', id:'l115', name:'LMR 115 cc', note:'Alesaggio 54, corsa 50, RDC 15:1. Albero LMR biella 105 compreso, carter escluso.', car:'rclmr', p:31.55, rpm:13500, rc:15, cool:3, price:1377, cc:115, k:1.5, top:1.14, alb:{name:'LMR corsa 50', note:'Per il 115 cc LMR. Biella 105, 4 inserti in tungsteno, 1800 g.', m:1.05,max:15600}},
    // Runner: 172 da listino, il 210 è un vecchio kit fuori produzione con prezzo stimato
    {r:1, per:'runner125', id:'r125', name:'Originale 123,5 cc', note:'Alesaggio 55, corsa 52.', car:'rcar', ms:[55,52], p:13.5, rpm:8000, rc:10, price:0, cc:125, k:1},
    {r:1, per:'runner', id:'rorig', name:'Originale 176 cc', note:'Alesaggio 65,6, corsa 52.', car:'rcar', ms:[65.6,52], p:20, rpm:8000, rc:10, price:0, cc:180, k:1.45, top:1.12},
    {r:1, id:'r172', name:'Malossi MHR 172', note:'Alluminio, alesaggio 65.', car:'rcar', ms:[65,52], p:27.5, rpm:9700, rc:12.5, price:403, cc:180, k:1.45, top:1.12},
    {r:1, id:'r210', name:'Malossi MHR 210', note:'Fuori produzione, trovato in un magazzino. Albero compreso.', car:'rcar', ms:[68.5,57], p:35, rpm:9500, rc:12.5, price:990, cc:180, k:1.45, top:1.12, alb:{r:1,name:'Malossi corsa 57',note:'Per il 210 cc.',m:1.03,max:12500}}]},
  alb:{label:'Albero motore', tab:'motore', items:[
    {id:'orig', name:'Originale', m:1, max:11200, price:0},
    {st:1, id:'rhq', name:'Malossi RHQ', m:1.02, max:13000, price:210},
    {b:'pol', id:'ppre', name:'Polini Evolution P.R.E. per 70 cc', note:'Biella 85, perni da 25 mm.', m:1.038, max:15000, price:420},
    {id:'team', name:'Malossi MHR Team corsa', m:1.04, max:15200, price:430},
    {x:'otto', id:'r18', name:'8.1 R-18 per 70 cc', note:'Corsa 39,3, biella 90, inserti in tungsteno, circa 1,6 kg.', m:1.05, max:15600, price:649},
    {x:'lmr', id:'l39', name:'LMR a spalle piene per 70 cc', note:'Corsa 39,3, biella 90, 1590 g, bilanciatura 47%.', m:1.05, max:15600, price:413},
    {r:1, id:'rorig', name:'Originale', m:1, max:10300, price:0},
    {r:1, id:'rmhr', name:'Malossi MHR', m:1.03, max:12500, price:408}]},
  carb:{label:'Carburatore', tab:'motore', items:[
    {id:'c17', name:"Dell'Orto PHVA 17,5", cap:10, jet:72, min:32, price:0},
    {st:1, id:'c19', name:"Dell'Orto PHBG 19", cap:17.5, jet:86, min:42, price:90},
    {b:'pol', st:1, id:'cp21', name:'Polini CP 21 Evolution', cap:21.5, jet:98, min:46, price:144},
    {st:1, id:'c21', name:"Dell'Orto PHBG 21", cap:21, jet:98, min:46, price:120},
    {u:1, id:'c28', name:"Dell'Orto VHST 28 MHR Team", cap:31, jet:132, min:52, price:310},
    {u:1, id:'c30', name:"Dell'Orto VHSH 30", cap:40, jet:142, min:54, price:420},
    {x:'otto', id:'k12', name:'Alimentazione K12 con carburatore 35', note:'Per i 100 cc: su un cilindro più piccolo perde potenza.', cap:46, jet:154, min:57, big:1, price:369},
    {x:'lmr', id:'l38', name:'Alimentazione completa LMR con carburatore 38', note:'Per i 100 e 115 cc: su un cilindro più piccolo perde potenza.', cap:52, jet:162, min:58, big:1, price:407},
    {u:1, id:'v39', name:"Dell'Orto VHSB 39", note:'Per motori da oltre 40 CV: su un cilindro più piccolo di 100 cc perde potenza.', cap:62, jet:170, min:60, big:1, price:340},
    {r:1, id:'rorig', name:'Originale', cap:24, jet:92, min:40, price:0}]},
  lam:{label:'Pacco lamellare', tab:'motore', items:[
    {id:'orig', name:'Originale', m:1, price:0},
    {st:1, id:'carb', name:'Lamelle in carbonio', m:1.025, price:45},
    {b:'pol', st:1, id:'plam', name:'Polini maggiorato', m:1.035, price:68},
    {b:'top', id:'tvf', name:'Top V-Force', m:1.045, price:96},
    {id:'mhr', name:'Malossi MHR', m:1.055, price:140},
    {x:'otto', id:'k4', name:'8.1 K4 per 70 cc', note:'Lamelle in carbonio da 9/9 o 9/12.', m:1.065, max:70, price:89},
    {x:'otto', id:'k12', name:'8.1 K12 per 100 cc', note:'Lamelle in carbonio da 9/12 o 12/12.', m:1.065, min:94, max:115, price:89},
    {x:'lmr', id:'vf3', name:'LMR V-Force 3 con spacer', note:'Spacer LMR da 6 mm, come sui motori completi LMR.', m:1.065, price:150},
    {r:1, id:'rorig', name:'Originale', m:1, price:0},
    {r:1, id:'rlam', name:'Malossi racing', m:1.05, price:110}]},
  mar:{label:'Marmitta', tab:'motore', items:[
    {id:'orig', name:'Originale catalizzata', m:.72, rpm:7600, price:0},
    {b:'top', st:1, id:'nardo', name:'Top Nardò', note:'La stradale più vista sotto gli Zip SP.', m:.92, rpm:9100, price:155},
    {b:'pol', st:1, id:'team4', name:'Polini Scooter Team 4', m:.94, rpm:9400, price:218},
    {b:'pol', id:'fr4', name:'Polini For Race 4', m:1.03, rpm:11600, price:270},
    {b:'pol', id:'fr5', name:'Polini For Race 5', note:'Specifica per Zip SP.', m:1.065, rpm:12400, price:299},
    {st:1, id:'sport', name:'Malossi Flip', m:.93, rpm:9300, price:170},
    {id:'replica', name:'Malossi MHR Replica', m:1.0, rpm:11100, price:290},
    {id:'team', name:'Malossi MHR Team espansione', m:1.09, rpm:12900, price:480},
    {x:'otto', id:'r18', name:'8.1 R-18 artigianale', note:'Lamiera da 0,8 mm ribattuta a mano, silenziatore in alluminio.', m:1.11, rpm:13400, price:499},
    {x:'lmr', id:'lsc', name:'Scarico LMR versione pista', note:'Specifico per 70, 100 o 115 cc.', m:1.11, rpm:13300, price:563},
    {r:1, id:'rorig', name:'Originale catalizzata', m:.88, rpm:8000, price:0},
    {r:1, st:1, id:'rtec', name:'Tecnigas RS II', m:1, rpm:8900, price:230},
    {r:1, id:'rmhr', name:'Malossi MHR espansione', m:1.09, rpm:9900, price:420}]},
  acc:{label:'Accensione', tab:'motore', items:[
    {id:'orig', name:'Originale', m:1, lim:11800, price:0},
    {st:1, id:'dig', name:'Centralina digitale', m:1.015, lim:13800, price:130},
    {id:'rot', name:'MHR Team a rotore interno', m:1.035, lim:15600, price:390},
    {x:'lmr', id:'lsel', name:'LMR/Selettra a 2 mappe', note:'Rotore interno, anticipo variabile. LMR dichiara 0,7 CV in più in media.', m:1.035, cv:.7, lim:15600, price:396},
    {x:'lmr', id:'sel2', name:'LMR Malossi Selettra 2', note:'Programmabile, montata sui motori completi LMR.', m:1.04, lim:15600, price:390},
    {id:'lib', name:'Centralina programmabile senza limitatore', note:'Arriva a 17.500 giri: a fermarti resta solo l’albero, finché regge.', m:1.045, cv:.4, lim:17500, price:590},
    {r:1, id:'rorig', name:'Originale', m:1, lim:10300, price:0},
    {r:1, st:1, id:'rdig', name:'Centralina digitale', m:1.02, lim:12500, price:130},
    {r:1, id:'rlib', name:'Centralina programmabile senza limitatore', note:'Arriva a 14.500 giri: a fermarti resta solo l’albero, finché regge.', m:1.035, lim:14500, price:480}]},
  // Lavorazioni e rinforzi: guadagni, calore e margini sono stime. m: potenza, heat: °C in più, rpm: giri in più, ott: margine sulla detonazione
  ela:{label:'Elaborazione', tab:'motore', items:[
    {id:'no', name:'Nessuna lavorazione', m:1, price:0},
    {st:1, id:'racc', name:'Raccordatura di travasi, carter e collettore', m:1.02, heat:1, price:160},
    {id:'testa', name:'Raccordi e testa ricavata dal pieno', note:'Camera toroidale scomponibile, squish regolare.', m:1.04, heat:1, ott:.4, price:480},
    {id:'gara', name:'Preparazione da gara', note:'Raccordi, testa dal pieno, pistone alleggerito, carter barenato.', m:1.07, heat:4, rpm:150, ott:.4, price:980},
    {id:'rec', name:'Preparazione da record', note:'Tutto al limite, per poche tirate. Scalda molto: vuole raffreddamento, olio e rinforzi all’altezza.', m:1.1, heat:9, rpm:300, ott:.2, price:2400}]},
  rin:{label:'Rinforzo dell’imbiellaggio', tab:'motore', items:[
    {id:'no', name:'Cuscinetti e biella di serie', giri:0, price:0},
    {st:1, id:'c4', name:'Cuscinetti C4 rinforzati', note:'L’albero regge 300 giri in più.', giri:300, price:140},
    {id:'cer', name:'Cuscinetti ceramici e bilanciatura dedicata', note:'L’albero regge 700 giri in più.', giri:700, price:390},
    {id:'bie', name:'Biella racing, spinotto alleggerito e perno saldato', note:'L’albero regge 1.200 giri in più.', giri:1200, price:690}]},
  // Oli per la miscela. film: °C in più che il velo d'olio sopporta rispetto al minerale (stima), mix: percentuale consigliata. Prodotti veri, prezzi da negozi online dove trovati, altrimenti stimati
  oil:{label:'Olio per la miscela', tab:'carburazione', items:[
    {id:'min', name:'Olio minerale da scooter', note:'Va bene per il 50 di serie e poco altro. Miscela al 3%.', film:0, mix:3, m:1, price:0},
    {st:1, id:'msp', name:'Motul Scooter Power 2T', note:'100% sintetico con esteri. Dal 2 al 4%, ideale 3%.', film:4, mix:3, m:1.001, price:14},
    {st:1, id:'m71', name:'Malossi 7.1 Racing Full Synt 2T', note:'Sintetico, SAE 20W-30. Ideale 3%.', film:5, mix:3, m:1.002, price:18},
    {id:'m710', name:'Motul 710 2T', note:'100% sintetico con esteri. Dal 2 al 4%, ideale 3%.', film:6, mix:3, m:1.003, price:17},
    {id:'kxt', name:'Bardahl KXT Off Road 2T', note:'100% sintetico con formula Polar Plus, per alti regimi e uso severo. Ideale 3%.', film:7.5, mix:3, m:1.004, price:27},
    {id:'mtop', name:'Malossi 7.1 Top Racing 2T', note:'Sintetico con esteri, il migliore di Malossi. Ideale 3%.', film:8.5, mix:3, m:1.005, price:29},
    {id:'m800', name:'Motul 800 2T Factory Line Road Racing', note:'Esteri, punto di infiammabilità 274 °C. Dal 3 al 4%, ideale 3,5%.', film:10, mix:3.5, m:1.005, price:24},
    {id:'rav', name:'Ravenol Racing Castor 2T', note:'Olio di ricino ed esteri, nato per i kart 100 ad aria. Ideale 4%.', film:11, mix:4, m:1.002, price:22},
    {id:'a747', name:'Castrol Power1 A747', note:'Ricino e sintetico, da kart e motori da corsa. Il velo che regge più calore. Ideale 4%.', film:12.5, mix:4, m:1.003, price:26}]},
  ben:{label:'Benzina', tab:'carburazione', items:[
    {id:'v95', name:'Verde 95 ottani', m:1, ott:0, price:0},
    {st:1, id:'v100', name:'Verde 100 ottani', note:'Un po’ più di margine sulla compressione.', m:1.004, ott:.6, price:30},
    {id:'race', name:'Benzina da corsa 102 ottani', note:'Più fresca e resistente alla detonazione.', m:1.018, ott:1.6, heat:-2, price:190}]},
  raf:{label:'Radiatore', tab:'motore', items:[
    {u:1, id:'orig', name:'Originale', cool:0, price:0},
    {u:1, st:1, id:'mag', name:'Maggiorato', cool:6, price:120},
    {u:1, id:'race', name:'Doppio radiatore corsa', cool:11, price:280},
    {u:1, id:'max', name:'Radiatore corsa grande con pompa elettrica', cool:17, price:460}]},
  var:{label:'Variatore', tab:'trasmissione', items:[
    {id:'orig', name:'Originale', eff:.78, lo:2.35, hi:.98, price:0},
    {st:1, id:'multi', name:'Malossi Multivar', eff:.83, lo:2.5, hi:.86, price:95},
    {b:'top', st:1, id:'tgp', name:'Top TPR GP', eff:.835, lo:2.5, hi:.85, price:90},
    {b:'pol', st:1, id:'hs', name:'Polini Hi-Speed Evolution', eff:.85, lo:2.55, hi:.82, price:139},
    {id:'over', name:'Malossi MHR Overrange', eff:.88, lo:2.65, hi:.74, price:290},
    {x:'otto', id:'hyper', name:'8.1 Hyper Torque', note:'Semipuleggia da 105 mm e correttore da 134 mm a 13°, in ergal.', eff:.9, lo:2.68, hi:.73, price:518},
    {x:'lmr', id:'lcvt', name:'LMR completa per Zip SP', note:'Variatore e ventolino da 110 mm, correttori da 138 mm, cinghia 760 × 19,5.', eff:.9, lo:2.7, hi:.72, price:642},
    {r:1, id:'rorig', name:'Originale', eff:.8, lo:2.4, hi:.92, price:0},
    {r:1, st:1, id:'rmul', name:'Malossi Multivar 2000', eff:.85, lo:2.6, hi:.82, price:125},
    {r:1, id:'rovr', name:'Malossi Overrange', eff:.89, lo:2.7, hi:.74, price:310}]},
  fri:{label:'Frizione', tab:'trasmissione', items:[
    {id:'orig', name:'Originale', bite:.8, price:0},
    {st:1, id:'fly', name:'Malossi Fly Clutch', bite:.92, price:110},
    {b:'pol', st:1, id:'sc3', name:'Polini Speed Clutch 3G', bite:.94, price:66},
    {b:'top', st:1, id:'tfr', name:'Top TPR GP da 107 mm', bite:.93, price:67},
    {id:'delta', name:'Malossi MHR Delta Clutch', bite:1, price:240},
    {x:'lmr', id:'stc', name:'Reveno STC 50 2T', note:'Dal catalogo LMR.', bite:1.02, price:330},
    {r:1, id:'rorig', name:'Originale', bite:.85, price:0},
    {r:1, id:'rdel', name:'Malossi Delta Clutch', bite:1, price:240}]},
  gom:{label:'Gomme', tab:'assetto', items:[
    {id:'strada', name:'Stradali', mu:.97, price:0},
    {st:1, id:'sport', name:'Sportive mescola media', mu:1.05, price:120},
    {id:'tt', name:'Dunlop TT', mu:1.12, price:210},
    {id:'slick', name:'Slick da minimoto-scooter', mu:1.2, price:330},
    {x:'otto', id:'pmt', name:'PMT Slick R10 mescola M', note:'90/90 e 100/85-10. Vogliono pressioni alte: da 1,6 a 1,9 bar.', mu:1.215, press:.3, price:159}]},
  fre:{label:'Freni', tab:'assetto', items:[
    {id:'orig', name:'Disco 200 mm originale', b:.84, price:0},
    {st:1, id:'whoop', name:'Dischi Malossi e pastiglie racing', b:.94, price:130},
    {id:'race', name:'Pinza corsa e doppio disco', b:1.03, price:360},
    {x:'otto', id:'hur', name:'8.1 Hurricane e New Era con pompe MC-11', note:'Pinze CNC a 4 pistoncini, disco anteriore da 220 mm.', b:1.05, price:888}]},
  forc:{label:'Monobraccio anteriore', tab:'assetto', items:[
    {id:'orig', name:'Originale', g:1, price:0},
    {st:1, id:'f32', name:'Ammortizzatore regolabile', g:1.015, price:160},
    {id:'ergal', name:'Braccio in ergal e mono a serbatoio', g:1.035, price:420}]},
  amm:{label:'Ammortizzatore posteriore', tab:'assetto', items:[
    {id:'orig', name:'Originale', g:1, price:0},
    {st:1, id:'rs1', name:'Malossi RS1', g:1.015, price:150},
    {id:'rs24', name:'Malossi RS24', g:1.035, price:390}]},
  // cx: resistenza all'aria rispetto allo scooter completo (stime)
  aer:{label:'Aerodinamica', tab:'assetto', items:[
    {id:'orig', name:'Completa, con specchi e portatarga', cx:1, price:0},
    {st:1, id:'pulita', name:'Senza specchi e portatarga', cx:.97, price:20},
    {id:'gara', name:'Tabella portanumero e fessure chiuse', cx:.945, price:90},
    {id:'filante', name:'Kit filante: sella bassa e manubrio stretto', note:'Il pilota si raccoglie dietro lo scudo.', cx:.905, price:260},
    {id:'record', name:'Carenatura da record di velocità', note:'Pilota sdraiato, ruote coperte: 5 kg in più e meno agile in curva.', cx:.74, ag:.9, kg:5, price:1100}]},
  peso:{label:'Alleggerimento', tab:'assetto', items:[
    {id:'orig', name:'Completo', kg:85, price:0},
    {st:1, id:'medio', name:'Senza accessori, 9 kg in meno', kg:76, price:90},
    {id:'corsa', name:'Allestimento corsa, 17 kg in meno', kg:68, price:340}]},
};
// Regolazioni
// Lavorazione delle luci, in mm asportati. best è il punto di massima resa, gain il guadagno di potenza in quel punto (stime).
const LUCI = {
  sc:{label:'Altezza dello scarico', max:2.5, step:.1, best:1, gain:.022, tip:'Alzarlo aumenta la fase: più giri e allungo, meno coppia in basso.'},
  la:{label:'Larghezza dello scarico', max:4, step:.1, best:1.6, gain:.02, tip:'Più larga respira meglio. Oltre 2,4 mm la fascia lavora male e il motore scalda.'},
  tr:{label:'Altezza dei travasi', max:1.5, step:.1, best:.6, gain:.014, tip:'Va alzata insieme allo scarico, altrimenti i gas combusti rientrano.'},
  bo:{label:'Luci booster', max:2, step:.1, best:.8, gain:.008, tip:'Allargano la curva e riempiono i medi regimi.'},
};
// Coppie di ingranaggi, dal corto al lungo. Primari a listino: di serie 14/46, Stage6 13/39, 13/37 e 15/38, Polini e Malossi 14/39, Malossi 15/39 e 16/37.
// Secondari: di serie 15/48, Malossi 14/47; 13/48, 16/47 e 17/46 sono su misura.
const ZP=[[14,46],[13,39],[13,37],[14,39],[15,39],[15,38],[16,37]], ZS=[[13,48],[14,47],[15,48],[16,47],[17,46]];
const ADJ = {
  jet:{tab:'carburazione', label:'Getto del massimo', min:60, max:180, step:1, u:'', tip:'Comanda oltre i tre quarti di gas. Più grande = più grassa.'},
  pil:{tab:'carburazione', label:'Getto del minimo', min:26, max:66, step:1, u:'', tip:'Riapertura del gas e regolarità in basso.'},
  spi:{tab:'carburazione', label:'Tacca dello spillo', min:1, max:5, step:1, u:'ª', tip:'Medi regimi. Alzare lo spillo arricchisce.'},
  mix:{tab:'carburazione', label:'Olio nella miscela', min:1, max:6, step:.5, u:'%', tip:'Poco olio: il pistone grippa e la biella soffre. Troppo: fuma e perde cavalli. La dose giusta dipende dall’olio.'},
  adv:{tab:'carburazione', label:"Anticipo d'accensione", min:12, max:23, step:.5, u:'°', tip:'Troppo anticipo scalda il motore e toglie allungo.'},
  vc:{tab:'testa', label:'Volume della camera di scoppio', min:2.5, max:26, step:.05, u:' cc', tip:'Meno volume = più compressione: più coppia, ma più calore e rischio di detonazione.'},
  sq:{tab:'testa', label:'Squish (spessore alla base)', min:.3, max:1.6, step:.05, u:' mm', tip:'Distanza fra pistone e testa. Ideale 0,6 mm: sotto 0,45 il pistone può toccare, sopra 0,9 il motore detona prima.'},
  rol:{tab:'trasmissione', label:'Peso dei rulli', min:2.4, max:10, step:.1, u:' g', tip:'Più leggeri = cambiata a giri più alti.'},
  mol:{tab:'trasmissione', label:'Molla di contrasto', min:0, max:2, step:1, names:['Bianca, morbida','Gialla, media','Rossa, dura'], tip:'Più dura = più giri e scalata più pronta, con più attrito.'},
  cl:{tab:'trasmissione', label:'Stacco della frizione', min:3500, max:11500, step:100, u:' giri', tip:'Ideale poco sotto il regime di potenza massima.'},
  zp:{tab:'trasmissione', label:'Ingranaggi primari', min:0, max:6, step:1, names:ZP.map(z=>z.join('/')), tip:'Pignone/corona. Verso destra si allunga: meno spunto, più velocità.'},
  zs:{tab:'trasmissione', label:'Ingranaggi secondari', min:0, max:4, step:1, names:ZS.map(z=>z.join('/')), tip:'Si moltiplicano con i primari. Verso destra si allunga.'},
  fp:{tab:'assetto', label:'Precarico anteriore', min:0, max:10, step:1, u:'', tip:'Sostegno in staccata.'},
  fd:{tab:'assetto', label:'Idraulica anteriore', min:0, max:10, step:1, u:'', tip:'Le piste sconnesse vogliono meno freno idraulico.'},
  rp:{tab:'assetto', label:'Precarico posteriore', min:0, max:10, step:1, u:'', tip:'Trazione in uscita di curva.'},
  rd:{tab:'assetto', label:'Idraulica posteriore', min:0, max:10, step:1, u:'', tip:'Controlla il pompaggio sul gas.'},
  alt:{tab:'assetto', label:'Altezza posteriore', min:-10, max:20, step:1, u:' mm', tip:'Alta = agile, bassa = stabile.'},
  pf:{tab:'assetto', label:'Pressione anteriore', min:.8, max:2, step:.05, u:' bar', tip:"Con l'asfalto caldo serve partire più bassi."},
  pr:{tab:'assetto', label:'Pressione posteriore', min:.8, max:2, step:.05, u:' bar', tip:"Con l'asfalto caldo serve partire più bassi."},
  bb:{tab:'assetto', label:'Ripartizione frenata', min:50, max:90, step:1, u:'% ant.', tip:'Troppo davanti chiude lo sterzo in ingresso.'},
};
const LIVERIES = [
  {name:'Ufficiale 1997', c:['#ff3b12','#ff9d1c','#b9e51e']},
  {name:'Rosso corsa', c:['#e1121b','#ffffff','#111111']},
  {name:'Nero e oro', c:['#141414','#d9a520','#141414']},
  {name:'Bianco Luna', c:['#f4f4f0','#f4f4f0','#3a3d42']},
  {name:'Azzurro e giallo', c:['#0b57d0','#ffd400','#0b57d0']},
  {name:'Viola 90', c:['#7a1fd1','#21d0c3','#111111']},
];
