// Scooter a marce: Smallframe 50 e Largeframe 125. Modelli, ricambi di serie e cambio.
// Il motore è un due tempi come gli altri (calc2 in js/engine.js); qui c'è quello che sta fra
// albero motore e ruota: primaria, rapporti, frizione e la mano di chi cambia.
// Rapporti di serie veri, primarie da listini di ricambi (31/66 e 33/64 della Smallframe sono
// stimate); potenze alla ruota, masse volaniche e tenuta della frizione sono stime.
Object.assign(MODELLI, {
  small: {
    marce: 's',
    n: 'Smallframe 50',
    price: 1400,
    cc: 50,
    dk: -13,
    cx: 0.98,
    wl: 0.99,
    gr: 0.96,
    ag: 1.05,
    st: 0.96,
    br: 0.8,
    ci: 1.3,
    d: 'Lamiera, motore laterale e quattro marce al manubrio. Compatto, stretto e leggero.',
    c: ['#84a9f0', '#eef3f8', '#22356f'],
    rim: '#c9ccd0',
  },
  large: {
    marce: 'l',
    n: 'Largeframe 125',
    price: 2600,
    cc: 125,
    dk: 12,
    cx: 1.06,
    wl: 1.03,
    gr: 0.98,
    ag: 0.95,
    st: 1.03,
    br: 0.85,
    ci: 1.35,
    d: 'Lamiera, quattro marce al manubrio, passo di 1,26 m e 97 kg a secco. Più lungo e più largo.',
    c: ['#1b4f2a', '#1b4f2a', '#2a6fb5'],
    rim: '#92948f',
  },
});

const FAM_MARCE = ['s', 'l'];
// pezzi senza i quali un cilindro non si monta
const OBBLIGATORI = ['car', 'alb', 'mar'];
const conMarce = m => !!MODELLI[m]?.marce;
// ricambi senza una famiglia che vanno bene anche qui
const COMUNI_MARCE = ['aer', 'ben', 'zav', 'cro', 'ela', 'rin', 'oil', 'gom', 'peso'];

// Motori della Smallframe. Misure e prezzi da negozi e listini online, CV alla ruota da banchi e
// prove dove trovati, altrimenti stimati: la nota lo dice. I dati cercati e le fonti sono in README.md.
// gr: gruppo del cilindro, cioè il carter e lo scarico che accetta. kit: il resto del motore
// completo, dimensionato sui suoi cavalli
function motoriSmall(aggiungi) {
  const pezzo = (tipo, voce) => aggiungi(tipo, 's', voce);

  pezzo('car', {
    id: 'scar51',
    st: 1,
    name: 'Carter di serie adattato alla corsa 51',
    note: 'Basamento e travasi lavorati. Tiene anche i cilindri in corsa 43. Prezzo stimato.',
    gr: ['a', 'b'],
    m: 1,
    price: 180,
  });
  pezzo('car', {
    id: 'sbar',
    name: 'Carter barenato',
    note:
      'Imbocco allargato e travasi riportati, per cilindri da 57 a 60 mm da corsa. Prezzo ' +
      'stimato.',
    gr: ['c'],
    m: 1.02,
    price: 320,
  });
  pezzo('car', {
    id: 'ssip',
    name: 'SIP Evo',
    note: 'Per i cilindri in corsa 51.',
    gr: ['b', 'c'],
    corsa: 51,
    m: 1.025,
    price: 563,
  });
  pezzo('car', {
    id: 'sslave',
    name: 'Pinasco Slave X8',
    note: 'Lamellare, per i cilindri in corsa 51. Prezzo stimato.',
    gr: ['b', 'c'],
    corsa: 51,
    m: 1.03,
    price: 850,
  });
  pezzo('car', {
    id: 'sc1',
    name: 'Quattrini C1',
    note: 'Per i cilindri da corsa da 57 a 60 mm.',
    gr: ['c'],
    m: 1.035,
    price: 560,
  });
  pezzo('car', {
    id: 'sc200',
    name: 'Quattrini C-200',
    note: 'Fuso e lavorato in Italia, solo per il cilindro M200.',
    gr: ['m200'],
    m: 1.03,
    price: 800,
  });
  pezzo('car', {
    id: 'sb288',
    name: 'BFA Motori 288',
    note: 'Fusione dedicata, solo per il cilindro BFA 288.',
    gr: ['b288'],
    m: 1.03,
    price: 1990,
  });

  // max e cv degli alberi sono stime
  pezzo('alb', {
    id: 's51',
    st: 1,
    name: 'BGM Pro Racing, corsa 51',
    note: 'Biella 97, anticipato per la valvola rotante.',
    gr: ['b'],
    corsa: 51,
    m: 1.01,
    max: 8900,
    cv: 16,
    price: 139,
  });
  pezzo('alb', {
    id: 'stam',
    st: 1,
    name: 'Tameni anticipato, corsa 51',
    note: 'Biella 97, cono 20. CV sopportati stimati.',
    gr: ['b'],
    corsa: 51,
    m: 1.015,
    max: 9100,
    cv: 18,
    price: 142,
  });
  pezzo('alb', {
    id: 'sdrt',
    name: 'DRT spalle piene, corsa 51',
    note: 'Biella 97, cono 20. CV sopportati stimati.',
    gr: ['b', 'c'],
    corsa: 51,
    m: 1.025,
    max: 11200,
    cv: 30,
    price: 220,
  });
  pezzo('alb', {
    id: 's51f',
    name: 'Fabbri Racing spalle piene, corsa 51',
    note: 'Per i cilindri lamellari.',
    gr: ['b', 'c'],
    corsa: 51,
    m: 1.03,
    max: 12200,
    cv: 38,
    price: 429,
  });
  pezzo('alb', {
    id: 's54',
    name: 'Polini Evolution, corsa 54',
    note: 'Biella 105, spalle piene. Il carter va aperto.',
    corsa: 54,
    m: 1.03,
    max: 11500,
    cv: 40,
    price: 692,
  });
  pezzo('alb', {
    id: 's565',
    name: 'Quattrini spalle piene, corsa 56,5',
    note: 'Biella 116, solo per il cilindro M200.',
    corsa: 56.5,
    m: 1.03,
    max: 11200,
    cv: 48,
    price: 390,
  });
  pezzo('alb', {
    id: 's60',
    name: 'BFA Motori spalle piene, corsa 60',
    note: 'Biella 120, solo per il cilindro BFA 288.',
    corsa: 60,
    m: 1.03,
    max: 10800,
    cv: 66,
    price: 1159,
  });

  for (const [id, name, cap, jet, min, price, note] of [
    ['sc19', 'Dell’Orto SHBC 19', 11, 86, 40, 90, ''],
    ['sc24', 'Dell’Orto PHBL 24', 19, 102, 44, 119, ''],
    ['sc30', 'Dell’Orto PHBH 30', 38, 126, 48, 165, 'Prezzo stimato.'],
    ['sc34', 'Dell’Orto VHSB 34', 58, 140, 50, 235, 'Prezzo stimato.'],
    ['sc39', 'Dell’Orto VHSB 39', 85, 158, 54, 280, 'Prezzo stimato.'],
  ]) {
    pezzo('carb', {
      id,
      ...(cap < 20 && { st: 1 }),
      name,
      ...(note && { note }),
      cap,
      jet,
      min,
      price,
    });
  }

  pezzo('mar', {
    id: 'sm1',
    st: 1,
    name: 'Polini Original a sinistra',
    note: 'Per i cilindri in ghisa fino a 130 cc.',
    gr: ['a', 'b'],
    m: 1.05,
    rpm: 7200,
    price: 195,
  });
  pezzo('mar', {
    id: 'svmc',
    name: 'VMC Evo Racer 52',
    note: 'Per i cilindri in corsa 51 e 54.',
    gr: ['b', 'c'],
    m: 1.07,
    rpm: 8600,
    price: 210,
  });
  pezzo('mar', {
    id: 'sm2',
    name: 'Polini For Race',
    note: 'Per cilindri da 130 a 150 cc.',
    gr: ['b', 'c'],
    m: 1.08,
    rpm: 8800,
    price: 335,
  });
  pezzo('mar', {
    id: 'sm3',
    name: 'Espansione da gara a risonanza',
    note: 'Fatta a mano per i lamellari da 57 a 60 mm. Prezzo stimato.',
    gr: ['c'],
    m: 1.1,
    rpm: 10200,
    price: 420,
  });
  pezzo('mar', {
    id: 'sfalc',
    name: 'Falc Racing',
    note: 'Per i cilindri da corsa da 57 a 60 mm.',
    gr: ['c'],
    m: 1.105,
    rpm: 9900,
    price: 537,
  });
  pezzo('mar', {
    id: 'sm3rr',
    name: 'Quattrini M3RR 53',
    note: 'Nata per il Quattrini M1L-60. Prezzo stimato.',
    gr: ['c'],
    m: 1.11,
    rpm: 9400,
    price: 629,
  });
  pezzo('mar', {
    id: 'sm4',
    name: 'Quattrini M3-200',
    note: 'Solo per il cilindro M200.',
    gr: ['m200'],
    m: 1.1,
    rpm: 9400,
    price: 515,
  });
  pezzo('mar', {
    id: 'sm5',
    name: 'BFA Motori 288',
    note: 'Solo per il cilindro BFA 288. Il telaio va adattato.',
    gr: ['b288'],
    m: 1.1,
    rpm: 8700,
    price: 995,
  });

  pezzo('acc', {
    id: 'svape',
    st: 1,
    name: 'Vape 12 V',
    note: 'Volano da 1.400 g.',
    m: 1.01,
    lim: 11000,
    vol: 0.0026,
    price: 349,
  });
  pezzo('acc', {
    id: 'svt',
    name: 'Vespatronic',
    note: 'Volano da 1.000 g, anticipo che varia di circa 8°.',
    m: 1.02,
    lim: 13000,
    vol: 0.0019,
    price: 330,
  });
  pezzo('acc', {
    id: 'spol',
    name: 'Polini analogica',
    note: 'Volano da 1.100 g: i giri salgono più in fretta.',
    m: 1.02,
    lim: 13500,
    vol: 0.002,
    price: 410,
  });
  pezzo('acc', {
    id: 'spk',
    name: 'Parmakit',
    note: 'Volano da 1.000 g, anticipo che varia di 7°.',
    m: 1.025,
    lim: 13800,
    vol: 0.0018,
    price: 400,
  });

  pezzo('var', {
    id: 'scro',
    st: 1,
    name: 'Quattro marce, crociera DRT rinforzata',
    rap: [5.8, 3.857, 2.778, 2.091],
    inn: 0.07,
    eff: 0.9,
    cv: 31,
    price: 80,
  });
  pezzo('var', {
    id: 'squar',
    st: 1,
    name: 'Quarta corta VMC e crociera DRT',
    note: 'Quarta 21/46: meno salto fra terza e quarta, meno velocità massima.',
    rap: [5.8, 3.857, 2.778, 2.19],
    inn: 0.07,
    eff: 0.9,
    cv: 31,
    price: 164,
  });
  pezzo('var', {
    id: 'sgara',
    name: 'Quattro marce da gara',
    note: 'Ingranaggi e crociera in acciaio da corsa. Prezzo stimato.',
    rap: [5.8, 3.857, 2.778, 2.238],
    inn: 0.06,
    eff: 0.91,
    cv: 58,
    price: 690,
  });
  pezzo('var', {
    id: 'scri',
    name: 'Crimaz Gran Turismo',
    note: 'Quattro marce in acciaio pieno: 10/55, 14/53, 18/50, 21/47. CV sopportati stimati.',
    rap: [5.5, 3.786, 2.778, 2.238],
    inn: 0.055,
    eff: 0.915,
    cv: 60,
    price: 1000,
  });

  pezzo('fri', {
    id: 'sf15',
    st: 1,
    name: 'Polini For Race, quattro dischi',
    note: 'Fino a 15 CV secondo Polini.',
    bite: 1,
    cv: 15,
    price: 155,
  });
  pezzo('fri', {
    id: 'sfb24',
    name: 'Fabbri Racing FB24',
    note: 'Quattro dischi, fino a 24 CV dichiarati.',
    bite: 1.01,
    cv: 24,
    price: 190,
  });
  pezzo('fri', {
    id: 'sfb24e',
    name: 'Fabbri Racing FB24 Evo',
    note: 'Fino a 30 CV dichiarati.',
    bite: 1.02,
    cv: 30,
    price: 210,
  });
  pezzo('fri', {
    id: 'sm2q',
    name: 'Quattrini M2',
    note: 'Quattro dischi. Oltre 30 CV dichiarati, il valore preciso è una stima.',
    bite: 1.02,
    cv: 32,
    price: 237,
  });
  pezzo('fri', {
    id: 'scm4',
    name: 'Crimaz CM4',
    note: 'Oltre 30 CV dichiarati, il valore preciso è una stima.',
    bite: 1.03,
    cv: 34,
    price: 300,
  });
  pezzo('fri', {
    id: 'sf36',
    name: 'Fabbri Racing FB36',
    note: 'Sedici molle, fino a 36 CV dichiarati.',
    bite: 1.03,
    cv: 36,
    price: 299,
  });
  pezzo('fri', {
    id: 'shz4',
    name: 'MMW Hartz4',
    note: 'Quattro dischi da moto. CV sopportati stimati.',
    bite: 1.04,
    cv: 40,
    price: 479,
  });
  pezzo('fri', {
    id: 'sf36r',
    name: 'Fabbri Racing FB36 rinforzata',
    note: 'Fino a 45 CV dichiarati. Prezzo stimato.',
    bite: 1.04,
    cv: 45,
    price: 340,
  });
  pezzo('fri', {
    id: 'sffalc',
    name: 'Falc Racing',
    note: 'Per i motori più potenti. Tenuta stimata.',
    bite: 1.05,
    cv: 70,
    price: 345,
  });

  pezzo('raf', {
    id: 'scuf',
    name: 'Cuffia Crimaz e ventola da corsa',
    note: 'Porta più aria sulle alette.',
    cool: 8,
    price: 95,
  });

  const lamellare = {
    lam: { name: 'Lamelle al cilindro', note: 'Comprese nel cilindro.', m: 1.02 },
  };
  const base = {
    car: 'scar',
    alb: 'salb',
    mar: 'sm1',
    carb: 'sc19',
    acc: 'sacc',
    fri: 'sfri',
    var: 'scam',
    raf: 'sraf',
  };
  const lunga = { ...base, car: 'scar51', alb: 's51', fri: 'sf15', acc: 'svape' };
  const corsa = {
    car: 'sbar',
    alb: 's51f',
    mar: 'sm3',
    carb: 'sc30',
    acc: 'spol',
    fri: 'sf36',
    var: 'scro',
    raf: 'scuf',
  };

  for (const { kit, ...cilindro } of [
    {
      id: 's75',
      st: 1,
      gr: 'a',
      name: 'Polini 75, 47 × 43',
      note: 'Ghisa, sei travasi. Circa 7 CV secondo i negozi.',
      cc: 75,
      ms: [47, 43, 97],
      fase: [164, 118],
      p: 6.6,
      rpm: 7000,
      rc: 10,
      cool: -2,
      price: 163,
      kit: base,
    },
    {
      id: 's102',
      st: 1,
      gr: 'a',
      name: 'Polini 102, 55 × 43',
      note: 'Ghisa. 7-8 CV alla ruota secondo chi lo usa.',
      cc: 102,
      ms: [55, 43, 97],
      fase: [164, 118],
      p: 7.75,
      rpm: 7000,
      rc: 10,
      cool: -2,
      price: 168,
      kit: base,
    },
    {
      id: 's125',
      st: 1,
      gr: 'b',
      name: '125 di serie, 55 × 51',
      note: 'Il cilindro delle 125 dell’epoca, 121 cc. Potenza e prezzo stimati.',
      cc: 121,
      ms: [55, 51, 97],
      fase: [158, 114],
      p: 5.75,
      rpm: 6200,
      rc: 9,
      cool: -2,
      price: 180,
      kit: { ...lunga, fri: 'sfri', acc: 'sacc' },
    },
    {
      id: 's130',
      st: 1,
      gr: 'b',
      name: 'Polini 130, 57 × 51',
      note: 'Ghisa, sette travasi. 12,2 CV dichiarati al motore, alla ruota è una stima.',
      cc: 130,
      ms: [57, 51, 97],
      fase: [170, 122],
      p: 10.25,
      rpm: 7600,
      rc: 11.4,
      price: 208,
      kit: { ...lunga, carb: 'sc24' },
    },
    {
      id: 'sz130',
      gr: 'b',
      name: 'Zirri 130, 57 × 51',
      note: 'Lamellare al cilindro, fuori produzione. Misure, potenza e prezzo sono stime.',
      cc: 130,
      ms: [57, 51, 97],
      fase: [174, 124],
      p: 11.85,
      rpm: 8000,
      rc: 11.5,
      price: 235,
      suo: lamellare,
      kit: { ...lunga, mar: 'sm2', carb: 'sc24' },
    },
    {
      id: 'sf130',
      gr: 'c',
      name: 'Falc 130, 57 × 51',
      note: 'Alluminio, lamellare al cilindro. 20-24 CV dichiarati al motore, alla ruota è una stima.',
      cc: 130,
      ms: [57, 51, 105],
      fase: [186, 128],
      p: 17.6,
      rpm: 9400,
      rc: 12.5,
      cool: 4,
      price: 525,
      suo: lamellare,
      kit: corsa,
    },
    {
      id: 'ssp09',
      gr: 'c',
      name: 'Parmakit SP09 Evo 144, 60 × 51',
      note:
        'Aspira dal carter con la valvola rotante, fuori produzione. 28 CV dichiarati a 11.500 ' +
        'giri, alla ruota è una stima. Prezzo stimato.',
      cc: 144,
      ms: [60, 51, 97],
      fase: [192, 130],
      p: 20.6,
      rpm: 11000,
      rc: 13,
      cool: 6,
      price: 500,
      kit: corsa,
    },
    {
      id: 'swf',
      gr: 'c',
      name: 'Parmakit W-Force 144, 60 × 51',
      note: 'Due pacchi lamellari al cilindro. Circa 28 CV dichiarati, alla ruota è una stima.',
      cc: 144,
      ms: [60, 51, 97],
      fase: [188, 128],
      p: 20.8,
      rpm: 9900,
      rc: 12.8,
      cool: 6,
      price: 550,
      suo: lamellare,
      kit: corsa,
    },
    {
      id: 'sevo',
      gr: 'c',
      name: 'Polini Evolution 152, 60 × 54',
      note:
        'Alluminio, lamellare al cilindro, scarico 194° e travasi 130°. 630 € più IVA di ' +
        'listino. Potenza alla ruota stimata.',
      cc: 152,
      ms: [60, 54, 105],
      fase: [194, 130],
      p: 21.9,
      rpm: 9500,
      rc: 14.2,
      cool: 7,
      price: 769,
      suo: lamellare,
      kit: { ...corsa, alb: 's54' },
    },
    {
      id: 'sm1l',
      gr: 'c',
      name: 'Quattrini M1L-60 GTR, 60 × 51',
      note: 'Lamellare al cilindro, scarico 178° e travasi 127°. 25-30 CV alla ruota dichiarati.',
      cc: 144,
      ms: [60, 51, 97],
      fase: [178, 127],
      p: 22.9,
      rpm: 9400,
      rc: 13,
      cool: 7,
      price: 516,
      suo: lamellare,
      kit: corsa,
    },
    {
      id: 'sf144',
      gr: 'c',
      name: 'Falc 144, 60 × 51',
      note: 'Alluminio, sei travasi, lamellare al cilindro. 27 CV misurati al banco.',
      cc: 144,
      ms: [60, 51, 105],
      fase: [190, 129],
      p: 22.6,
      rpm: 10000,
      rc: 13.2,
      cool: 7,
      price: 558,
      suo: lamellare,
      kit: corsa,
    },
    {
      id: 'sf153',
      gr: 'c',
      name: 'Falc 153, 60 × 54',
      note: 'Il 144 con la corsa 54. Potenza e prezzo stimati.',
      cc: 153,
      ms: [60, 54, 105],
      fase: [190, 129],
      p: 25.5,
      rpm: 9800,
      rc: 13.2,
      cool: 9,
      price: 600,
      suo: lamellare,
      kit: { ...corsa, alb: 's54' },
    },
    {
      id: 'sdea',
      gr: 'c',
      name: 'DEA 135, 58 × 51',
      note:
        'Travasi da corsa e scarico in tre parti. Oltre 40 CV secondo un forum, alla ruota è una ' +
        'stima.',
      cc: 135,
      ms: [58, 51, 105],
      fase: [198, 133],
      p: 28.8,
      rpm: 11200,
      rc: 14,
      cool: 12,
      price: 865,
      suo: lamellare,
      kit: { ...corsa, carb: 'sc34', var: 'sgara' },
    },
    {
      id: 'szh2o',
      gr: 'c',
      name: 'Zirri M1L H2O 130, 57 × 51',
      note:
        'A liquido, con radiatore e pompa. Pezzo raro: un forum dice che non è mai entrato in ' +
        'produzione. Misure e potenza stimate.',
      cc: 130,
      ms: [57, 51, 97],
      fase: [192, 130],
      p: 25.4,
      rpm: 10400,
      rc: 13.5,
      kg: 3,
      price: 620,
      suo: {
        ...lamellare,
        raf: { name: 'A liquido', note: 'Radiatore e pompa compresi.', cool: 20 },
      },
      kit: { ...corsa, raf: undefined },
    },
    {
      id: 'sm200',
      gr: 'm200',
      name: 'Quattrini M200, 67 × 56,5',
      note: 'Lamellare al cilindro. 37-39 CV misurati al banco.',
      cc: 200,
      ms: [67, 56.5, 116],
      fase: [188, 128],
      p: 30.6,
      rpm: 9200,
      rc: 12.6,
      cool: 14,
      price: 755,
      suo: lamellare,
      kit: {
        car: 'sc200',
        alb: 's565',
        mar: 'sm4',
        carb: 'sc34',
        acc: 'spol',
        fri: 'sffalc',
        var: 'sgara',
        raf: 'scuf',
      },
    },
    {
      id: 'sb288',
      gr: 'b288',
      name: 'BFA 288, 78 × 60',
      note: 'Lamellare al cilindro. Circa 55 CV dichiarati, 45 alla ruota.',
      cc: 288,
      ms: [78, 60, 120],
      fase: [186, 126],
      p: 37.0,
      rpm: 8600,
      rc: 12,
      cool: 21,
      price: 2130,
      suo: lamellare,
      kit: {
        car: 'sb288',
        alb: 's60',
        mar: 'sm5',
        carb: 'sc39',
        acc: 'spol',
        fri: 'sffalc',
        var: 'sgara',
        raf: 'scuf',
      },
    },
    {
      id: 'sf175',
      gr: 'f175',
      name: 'Falc 175 completo, 64 × 54',
      note:
        'Venduto solo come motore finito: 33 CV dichiarati, altri ne misurano 37-38. Prezzo di un ' +
        'motore completo, da 3.000 a 3.500 €.',
      cc: 175,
      ms: [64, 54, 110],
      fase: [188, 128],
      pronto: 1,
      p: 31,
      rpm: 9400,
      rc: 12.8,
      ric: 620,
      price: 3400,
      alb: { name: 'Falc, corsa 54', note: 'Biella 110.', m: 1, max: 11400 },
      suo: {
        ...lamellare,
        car: { name: 'Carter Falc', note: '', m: 1 },
        mar: { name: 'Espansione Falc', note: '', m: 1, rpm: 9500 },
        carb: { name: 'Dell’Orto VHSB 37', note: '', cap: 72, jet: 148, min: 52 },
        acc: { name: 'Accensione a volano leggero', note: '', m: 1, lim: 13000, vol: 0.002 },
        fri: { name: 'Frizione Falc Racing', note: '', bite: 1.05, cv: 52 },
        var: {
          name: 'Quattro marce Falc',
          note: '',
          rap: [5.8, 3.857, 2.778, 2.238],
          inn: 0.06,
          eff: 0.91,
        },
        raf: { name: 'Cuffia e ventola Falc', note: '', cool: 20 },
      },
      kit: {},
    },
    {
      id: 'stm',
      gr: 'tm',
      name: 'TM KZ-R2 completo, 54 × 54,4',
      note:
        'Motore da kart a liquido con sei marce, circa 50 CV al motore. Compreso il telaio ' +
        'modificato, a costo stimato: il solo motore è a listino da 5.906 €. Potenza alla ruota ' +
        'stimata.',
      cc: 125,
      ms: [54, 54.43, 110],
      fase: [199, 133],
      pronto: 1,
      p: 40.9,
      rpm: 12600,
      rc: 14,
      kg: 9,
      ric: 850,
      price: 7400,
      alb: { name: 'TM, corsa 54,4', note: '', m: 1, max: 14600 },
      suo: {
        car: { name: 'Carter TM con il cambio', note: '', m: 1 },
        lam: { name: 'Lamelle nel carter', note: '', m: 1 },
        mar: { name: 'Espansione TM', note: '', m: 1, rpm: 12600 },
        carb: { name: 'Dell’Orto VHSH 30', note: '', cap: 85, jet: 158, min: 54 },
        acc: { name: 'Accensione TM', note: '', m: 1, lim: 14700, vol: 0.0016 },
        fri: { name: 'Frizione TM', note: '', bite: 1.05, cv: 66 },
        var: {
          name: 'Sei marce TM',
          note: 'Innesti frontali.',
          rap: [7.3, 5.25, 4.35, 3.56, 3.13, 2.75],
          inn: 0.045,
          eff: 0.9,
        },
        raf: { name: 'A liquido', note: 'Radiatore e pompa compresi.', cool: 32 },
      },
      kit: {},
    },
  ]) {
    motoreCompleto(pezzo, cilindro, kit);
  }
}

// un cilindro e la configurazione intera che gli sta intorno
function motoreCompleto(pezzo, cilindro, kit) {
  pezzo('cil', cilindro);
  const mount = { cil: cilindro.id, ...kit };
  Object.keys(mount).forEach(k => mount[k] || delete mount[k]);
  CONFIGURAZIONI.push({ id: cilindro.id, n: cilindro.name, d: cilindro.note, mount });
}

// Motori della Largeframe, con le stesse regole. Gruppi: a carter 125/150, b carter 200 con biella
// di serie, q carter 200 con biella lunga, b225 e b306 carter BFA
function motoriLarge(aggiungi) {
  const pezzo = (tipo, voce) => aggiungi(tipo, 'l', voce);

  pezzo('car', {
    id: 'l200',
    st: 1,
    name: 'Carter 200',
    note: 'Revisionato, per i cilindri da 210 a 244 cc. I 72 mm chiedono di allargare l’imbocco.',
    gr: ['b', 'q'],
    m: 1,
    price: 685,
  });
  pezzo('car', {
    id: 'lpm1',
    name: 'Pinasco Master 2.0 125/150',
    note: 'Aspira dalla valvola rotante, travasi più larghi.',
    gr: ['a'],
    m: 1.02,
    price: 834,
  });
  pezzo('car', {
    id: 'lvr1',
    name: 'Malossi VR-One 125/150',
    note: 'Aspirazione lamellare nel carter.',
    gr: ['a'],
    m: 1.035,
    price: 1125,
  });
  pezzo('car', {
    id: 'lpm2',
    name: 'Pinasco Master 2.0 200',
    note: 'Aspira dalla valvola rotante, travasi più larghi.',
    gr: ['b', 'q'],
    m: 1.02,
    price: 834,
  });
  pezzo('car', {
    id: 'lvr2',
    name: 'Malossi VR-One 200',
    note: 'Aspirazione lamellare nel carter.',
    gr: ['b', 'q'],
    m: 1.035,
    price: 1174,
  });
  pezzo('car', {
    id: 'lb225',
    name: 'BFA 225',
    note: 'Fusione dedicata, solo per il cilindro BFA 225.',
    gr: ['b225'],
    m: 1.03,
    price: 1115,
  });
  pezzo('car', {
    id: 'lb306',
    name: 'BFA 306',
    note: 'Fusione dedicata, solo per il cilindro BFA 306.',
    gr: ['b306'],
    m: 1.03,
    price: 1549,
  });

  // max e cv degli alberi sono stime
  pezzo('alb', {
    id: 'lp57',
    st: 1,
    name: 'Polini anticipato, corsa 57',
    note: 'Biella 105, per carter 125/150. CV sopportati stimati.',
    gr: ['a'],
    corsa: 57,
    m: 1.015,
    max: 9400,
    cv: 26,
    price: 192,
  });
  pezzo('alb', {
    id: 'l57',
    st: 1,
    name: 'Anticipato rinforzato, corsa 57',
    note: 'Biella 105, per carter 125/150. Prezzo stimato.',
    gr: ['a'],
    corsa: 57,
    m: 1.01,
    max: 9600,
    cv: 30,
    price: 175,
  });
  pezzo('alb', {
    id: 'l60',
    st: 1,
    name: 'BGM Pro Touring, corsa 60',
    note: 'Biella 105, per carter 125/150.',
    gr: ['a'],
    corsa: 60,
    m: 1.01,
    max: 9200,
    cv: 28,
    price: 199,
  });
  pezzo('alb', {
    id: 'lp60',
    st: 1,
    name: 'Polini anticipato, corsa 60',
    note: 'Biella 105, per carter 125/150. CV sopportati stimati.',
    gr: ['a'],
    corsa: 60,
    m: 1.015,
    max: 9400,
    cv: 30,
    price: 218,
  });
  pezzo('alb', {
    id: 'lk60',
    name: 'Kingwelle, corsa 60',
    note: 'Spalle piene, biella 110, per carter 125/150. CV sopportati stimati.',
    gr: ['a'],
    corsa: 60,
    m: 1.03,
    max: 10200,
    cv: 45,
    price: 569,
  });
  pezzo('alb', {
    id: 'l257',
    st: 1,
    name: 'Anticipato per carter 200, corsa 57',
    note: 'Biella 110. Prezzo stimato.',
    gr: ['b'],
    corsa: 57,
    m: 1.01,
    max: 9400,
    cv: 32,
    price: 190,
  });
  pezzo('alb', {
    id: 'lt260',
    st: 1,
    name: 'Tameni anticipato, corsa 60',
    note: 'Biella 110, per carter 200. CV sopportati stimati.',
    gr: ['b'],
    corsa: 60,
    m: 1.01,
    max: 9000,
    cv: 30,
    price: 150,
  });
  pezzo('alb', {
    id: 'l260',
    st: 1,
    name: 'BGM Pro Touring Evo, corsa 60',
    note: 'Biella 110, per carter 200.',
    gr: ['b'],
    corsa: 60,
    m: 1.02,
    max: 9200,
    cv: 34,
    price: 199,
  });
  pezzo('alb', {
    id: 'lq57',
    name: 'Quattrini, corsa 57',
    note: 'Biella 126, per il cilindro M232.',
    gr: ['q'],
    corsa: 57,
    m: 1.03,
    max: 9600,
    cv: 46,
    price: 428,
  });
  pezzo('alb', {
    id: 'lq244',
    name: 'Quattrini, corsa 60',
    note: 'Per il cilindro M244, il carter va barenato. CV sopportati stimati.',
    gr: ['q'],
    corsa: 60,
    m: 1.025,
    max: 9300,
    cv: 48,
    price: 360,
  });
  pezzo('alb', {
    id: 'lq60',
    name: 'BFA Motori, corsa 60',
    note: 'Biella 127, per i 244 di Quattrini e BFA. Prezzo convertito dai dollari.',
    gr: ['q'],
    corsa: 60,
    m: 1.03,
    max: 9400,
    cv: 52,
    price: 515,
  });
  pezzo('alb', {
    id: 'lk62',
    name: 'Kingwelle, corsa 62',
    note: 'Spalle piene, biella 128. Porta il Quattrini M244 a 252 cc. CV sopportati stimati.',
    gr: ['q'],
    corsa: 62,
    m: 1.03,
    max: 9300,
    cv: 55,
    price: 599,
  });
  pezzo('alb', {
    id: 'lk64',
    name: 'Kingwelle, corsa 64',
    note: 'Spalle piene, biella 128. Porta il Quattrini M244 a 261 cc. CV sopportati stimati.',
    gr: ['q'],
    corsa: 64,
    m: 1.03,
    max: 9200,
    cv: 60,
    price: 649,
  });
  pezzo('alb', {
    id: 'l225',
    name: 'Primatist per BFA 225, corsa 60',
    note: 'Spalle piene, biella 120.',
    gr: ['b225'],
    corsa: 60,
    m: 1.03,
    max: 10600,
    cv: 58,
    price: 770,
  });
  pezzo('alb', {
    id: 'l306',
    name: 'Primatist per BFA 306, corsa 64',
    note: 'Spalle piene, biella 135.',
    gr: ['b306'],
    corsa: 64,
    m: 1.03,
    max: 9800,
    cv: 78,
    price: 949,
  });

  for (const [id, name, cap, jet, min, price, note] of [
    ['lc24', 'Dell’Orto SI 24', 24, 116, 46, 125, 'Prezzo stimato.'],
    ['lc30', 'Dell’Orto PHBH 30', 38, 126, 48, 165, 'Prezzo stimato.'],
    ['lc34', 'Dell’Orto VHSB 34', 58, 140, 50, 235, 'Prezzo stimato.'],
    ['lc39', 'Dell’Orto VHSB 39', 85, 158, 54, 280, 'Prezzo stimato.'],
  ]) {
    pezzo('carb', { id, ...(cap < 25 && { st: 1 }), name, note, cap, jet, min, price });
  }

  pezzo('mar', {
    id: 'lm1',
    st: 1,
    name: 'Polini a cassetta 125/150',
    note: 'Aspetto di serie, collettore più largo.',
    gr: ['a'],
    m: 1.04,
    rpm: 6800,
    price: 165,
  });
  pezzo('mar', {
    id: 'lbb1',
    st: 1,
    name: 'BGM BigBox Touring V2 125/150',
    note: 'A cassetta, più coppia ai bassi.',
    gr: ['a'],
    m: 1.045,
    rpm: 6900,
    price: 153,
  });
  pezzo('mar', {
    id: 'lsip1',
    st: 1,
    name: 'SIP Road 3.0 125/150',
    note: 'A cassetta, più giri della BigBox. Prezzo stimato.',
    gr: ['a'],
    m: 1.055,
    rpm: 7300,
    price: 190,
  });
  pezzo('mar', {
    id: 'lm2',
    name: 'Polini a risonanza 125/150',
    note: 'Esce a destra. Prezzo convertito dai dollari.',
    gr: ['a'],
    m: 1.08,
    rpm: 8000,
    price: 195,
  });
  pezzo('mar', {
    id: 'lm3',
    st: 1,
    name: 'Polini a cassetta 200',
    note: 'Coppia ai bassi, per tutti i cilindri su carter 200.',
    gr: ['b', 'q'],
    m: 1.04,
    rpm: 6500,
    price: 179,
  });
  pezzo('mar', {
    id: 'lbb2',
    st: 1,
    name: 'BGM BigBox Touring V2 200',
    note: 'A cassetta, più coppia ai bassi.',
    gr: ['b', 'q'],
    m: 1.045,
    rpm: 6600,
    price: 168,
  });
  pezzo('mar', {
    id: 'lmpc',
    st: 1,
    name: 'Malossi Power Classic 200',
    note: 'A cassetta, aspetto di serie.',
    gr: ['b', 'q'],
    m: 1.05,
    rpm: 6800,
    price: 184,
  });
  pezzo('mar', {
    id: 'lsip2',
    st: 1,
    name: 'SIP Road 3.0 200',
    note: 'A cassetta, più giri della BigBox.',
    gr: ['b', 'q'],
    m: 1.055,
    rpm: 7000,
    price: 190,
  });
  pezzo('mar', {
    id: 'lm4',
    name: 'Polini Evolution 200',
    note: 'Espansione da gara per i cilindri da 68,5 mm.',
    gr: ['b'],
    m: 1.09,
    rpm: 7900,
    price: 429,
  });
  pezzo('mar', {
    id: 'lsns',
    name: 'Scooter & Service M244',
    note: 'Esce a destra, per i cilindri da 72 mm.',
    gr: ['q'],
    m: 1.095,
    rpm: 7500,
    price: 499,
  });
  pezzo('mar', {
    id: 'lm5',
    name: 'Posch Racing Resi',
    note: 'Fatta in Germania per i cilindri da 72 mm.',
    gr: ['q'],
    m: 1.1,
    rpm: 7700,
    price: 539,
  });
  pezzo('mar', {
    id: 'lnes',
    name: 'Posch Racing Nessi',
    note: 'Per i cilindri Malossi e Quattrini su carter 200.',
    gr: ['b', 'q'],
    m: 1.1,
    rpm: 7900,
    price: 539,
  });
  pezzo('mar', {
    id: 'lm6',
    name: 'Espansione per BFA 225 e 306',
    note: 'Fatta a mano, con collettore largo. Prezzo stimato.',
    gr: ['b225', 'b306'],
    m: 1.1,
    rpm: 8100,
    price: 690,
  });

  pezzo('acc', {
    id: 'lpk',
    name: 'Parmakit',
    note: 'Volano da 2.400 g, anticipo che varia di 7°.',
    m: 1.025,
    lim: 11800,
    vol: 0.0042,
    price: 370,
  });
  pezzo('acc', {
    id: 'lvape',
    st: 1,
    name: 'Vape Sport',
    note: 'Anticipo che varia con i giri, volano più leggero.',
    m: 1.02,
    lim: 11500,
    vol: 0.0036,
    price: 239,
  });
  pezzo('acc', {
    id: 'lvt',
    name: 'Vespatronic',
    note: 'Volano da 1.800 g, anticipo che varia di circa 8°.',
    m: 1.025,
    lim: 12000,
    vol: 0.003,
    price: 409,
  });
  pezzo('acc', {
    id: 'lpol',
    name: 'Polini analogica',
    note: 'Volano da 1.400 g, curva fissa: i giri salgono più in fretta.',
    m: 1.02,
    lim: 12500,
    vol: 0.0025,
    price: 304,
  });

  pezzo('var', {
    id: 'lcro',
    st: 1,
    name: 'Quattro marce, crociera rinforzata',
    note: 'Prezzo stimato.',
    rap: [4.75, 3.231, 2.235, 1.714],
    inn: 0.075,
    eff: 0.9,
    cv: 34,
    price: 90,
  });
  pezzo('var', {
    id: 'lquar',
    st: 1,
    name: 'Quarta corta DRT e crociera rinforzata',
    note: 'Quarta 20/36: meno salto fra terza e quarta, meno velocità massima. Prezzo stimato.',
    rap: [4.75, 3.231, 2.235, 1.8],
    inn: 0.075,
    eff: 0.9,
    cv: 34,
    price: 248,
  });
  pezzo('var', {
    id: 'lgara',
    name: 'Quattro marce da gara',
    note: 'Ingranaggi e crociera in acciaio da corsa. Prezzo stimato.',
    rap: [4.75, 3.231, 2.235, 1.714],
    inn: 0.065,
    eff: 0.91,
    cv: 62,
    price: 760,
  });

  pezzo('fri', {
    id: 'lf20',
    st: 1,
    name: 'BGM Pro Superstrong',
    note: 'Molle fino a 20 CV dichiarati.',
    bite: 1,
    cv: 20,
    price: 240,
  });
  pezzo('fri', {
    id: 'lf35',
    name: 'BGM Pro Superstrong, molle rinforzate',
    note: 'Fino a 35 CV dichiarati. Prezzo convertito dai dollari.',
    bite: 1.03,
    cv: 35,
    price: 365,
  });
  pezzo('fri', {
    id: 'lcmx5',
    name: 'Crimaz CMX Easy Five',
    note: 'Cinque dischi. CV sopportati stimati.',
    bite: 1.03,
    cv: 38,
    price: 459,
  });
  pezzo('fri', {
    id: 'lf44',
    name: 'BGM Pro Superstrong 2.0 CR80',
    note: 'Con corona a denti dritti. Oltre 40 CV dichiarati. Prezzo convertito dai dollari.',
    bite: 1.04,
    cv: 44,
    price: 545,
  });
  pezzo('fri', {
    id: 'lcmx',
    name: 'Crimaz CMX',
    note: 'Otto molle, per motori oltre 40 CV. CV sopportati stimati.',
    bite: 1.05,
    cv: 50,
    price: 475,
  });
  pezzo('fri', {
    id: 'lf60',
    name: 'SIP Race Supersport',
    note: 'La frizione dei motori BFA. Tenuta e prezzo stimati.',
    bite: 1.06,
    cv: 72,
    price: 620,
  });

  pezzo('raf', {
    id: 'lcuf',
    name: 'Cuffia chiusa e ventola da corsa',
    note: 'Porta più aria sulle alette. Prezzo stimato.',
    cool: 8,
    price: 110,
  });

  const lamellare = {
    lam: { name: 'Lamelle al cilindro', note: 'Comprese nel cilindro.', m: 1.02 },
  };
  const base = { alb: 'l57', mar: 'lm1', carb: 'lc24', acc: 'lvape', fri: 'lf20', var: 'lcam' };
  const corsa = {
    car: 'l200',
    carb: 'lc34',
    acc: 'lvape',
    fri: 'lf35',
    var: 'lcro',
    raf: 'lcuf',
  };
  const lunga = { ...corsa, mar: 'lm5', fri: 'lf44', var: 'lgara' };
  const bfa = { ...corsa, mar: 'lm6', carb: 'lc39', fri: 'lf60', var: 'lgara' };

  for (const { kit, ...cilindro } of [
    {
      id: 'l177',
      st: 1,
      gr: 'a',
      name: 'Polini 177 ghisa, 63 × 57',
      note: 'Sette travasi. 15,5 CV dichiarati, 16-17 su un banco.',
      cc: 177,
      ms: [63, 57, 105],
      fase: [168, 120],
      p: 14.44,
      rpm: 7100,
      rc: 10.6,
      price: 315,
      kit: base,
    },
    {
      id: 'l177a',
      st: 1,
      gr: 'a',
      name: 'Polini 177 alluminio, 63 × 57',
      note: 'Scalda meno della ghisa. Potenza stimata.',
      cc: 177,
      ms: [63, 57, 105],
      fase: [172, 122],
      p: 15.92,
      rpm: 7300,
      rc: 11,
      cool: 6,
      price: 497,
      kit: base,
    },
    {
      id: 'l187',
      gr: 'a',
      name: 'Polini 187, 63 × 60',
      note: 'Il 177 in alluminio con la corsa 60. Potenza stimata, prezzo da un forum.',
      cc: 187,
      ms: [63, 60, 105],
      fase: [174, 122],
      p: 17.95,
      rpm: 7300,
      rc: 11.2,
      cool: 6,
      price: 399,
      kit: { ...base, alb: 'l60', mar: 'lm2', carb: 'lc30', var: 'lcro' },
    },
    {
      id: 'lm1x',
      gr: 'a',
      name: 'Quattrini M1X, 62 × 57',
      note: 'Alluminio, aspira dal carter. 22 CV con la corsa 57 secondo chi lo usa.',
      cc: 172,
      ms: [62, 57, 105],
      fase: [178, 124],
      p: 19.53,
      rpm: 7800,
      rc: 11.5,
      cool: 6,
      price: 499,
      kit: { ...base, mar: 'lm2', carb: 'lc30', fri: 'lf35', var: 'lcro', raf: 'lcuf' },
    },
    {
      id: 'lm1x60',
      gr: 'a',
      name: 'Quattrini M1X in corsa 60, 62 × 60',
      note: 'Lo stesso cilindro con uno spessore alla base. Potenza stimata.',
      cc: 181,
      ms: [62, 60, 110],
      fase: [180, 125],
      p: 20.4,
      rpm: 7800,
      rc: 11.6,
      cool: 6,
      price: 499,
      kit: {
        ...base,
        alb: 'lk60',
        mar: 'lm2',
        carb: 'lc30',
        fri: 'lf35',
        var: 'lcro',
        raf: 'lcuf',
      },
    },
    {
      id: 'lm1xl',
      gr: 'a',
      name: 'Quattrini M1XL, 62 × 57',
      note: 'Lamellare al cilindro. 24 CV dichiarati, un banco ne misura 29.',
      cc: 172,
      ms: [62, 57, 105],
      fase: [182, 126],
      p: 21,
      rpm: 8200,
      rc: 12,
      cool: 6,
      price: 639,
      suo: lamellare,
      kit: { ...base, mar: 'lm2', carb: 'lc30', fri: 'lf35', var: 'lcro', raf: 'lcuf' },
    },
    {
      id: 'l210',
      gr: 'b',
      name: 'Malossi 210 MHR, 68,5 × 57',
      note: 'Alluminio. Potenza e prezzo stimati.',
      cc: 210,
      ms: [68.5, 57, 110],
      fase: [184, 126],
      p: 22.1,
      rpm: 7900,
      rc: 11.8,
      cool: 8,
      price: 500,
      kit: { ...corsa, alb: 'l257', mar: 'lm4', carb: 'lc30' },
    },
    {
      id: 'l221',
      gr: 'b',
      name: 'Malossi 221 MHR, 68,5 × 60',
      note: 'Alluminio, corsa lunga. Da 26 a 31 CV misurati al banco.',
      cc: 221,
      ms: [68.5, 60, 110],
      fase: [186, 126],
      p: 25.22,
      rpm: 7800,
      rc: 12,
      cool: 9,
      price: 565,
      kit: { ...corsa, alb: 'l260', mar: 'lm4' },
    },
    {
      id: 'l232',
      gr: 'q',
      name: 'Quattrini M232, 72 × 57',
      note: 'Sei travasi. 33 CV secondo un forum.',
      cc: 232,
      ms: [72, 57, 126],
      fase: [184, 126],
      p: 28.2,
      rpm: 7800,
      rc: 12,
      cool: 11,
      price: 699,
      kit: { ...lunga, alb: 'lq57' },
    },
    {
      id: 'l244',
      gr: 'q',
      name: 'Quattrini M244, 72 × 60',
      note: 'Il 232 con la corsa 60. 32 CV da turismo, 40-42 preparato secondo un forum.',
      cc: 244,
      ms: [72, 60, 126],
      fase: [186, 127],
      p: 32.72,
      rpm: 7700,
      rc: 12,
      cool: 14,
      price: 775,
      kit: { ...lunga, alb: 'lq60' },
    },
    {
      id: 'l252',
      gr: 'q',
      name: 'Quattrini M244 in corsa 62, 72 × 62',
      note: 'Lo stesso cilindro con uno spessore alla base e il carter lamellare. Potenza stimata.',
      cc: 252,
      ms: [72, 62, 128],
      fase: [187, 127],
      p: 33.6,
      rpm: 7600,
      rc: 12,
      cool: 15,
      price: 775,
      kit: { ...lunga, car: 'lvr2', alb: 'lk62' },
    },
    {
      id: 'l261',
      gr: 'q',
      name: 'Quattrini M244 in corsa 64, 72 × 64',
      note: 'Lo stesso cilindro con uno spessore alla base e il carter lamellare. Potenza stimata.',
      cc: 261,
      ms: [72, 64, 128],
      fase: [188, 128],
      p: 34.6,
      rpm: 7500,
      rc: 12,
      cool: 16,
      price: 775,
      kit: { ...lunga, car: 'lvr2', alb: 'lk64' },
    },
    {
      id: 'lb244',
      gr: 'q',
      name: 'BFA 244, 72 × 60',
      note: 'Testa a otto viti, sei travasi e scarico in tre parti. Potenza stimata.',
      cc: 244,
      ms: [72, 60, 127],
      fase: [188, 127],
      p: 33.64,
      rpm: 7800,
      rc: 12.2,
      cool: 15,
      price: 1139,
      kit: { ...lunga, alb: 'lq60' },
    },
    {
      id: 'lbfa225',
      gr: 'b225',
      name: 'BFA 225, 69 × 60',
      note: 'Aspira dal carter con le lamelle. Potenza stimata.',
      cc: 225,
      ms: [69, 60, 120],
      fase: [190, 129],
      p: 32.76,
      rpm: 8500,
      rc: 12.4,
      cool: 16,
      price: 899,
      suo: { lam: { name: 'Lamelle nel carter', note: 'Comprese nel carter BFA.', m: 1.02 } },
      kit: { ...bfa, car: 'lb225', alb: 'l225' },
    },
    {
      id: 'lbfa306',
      gr: 'b306',
      name: 'BFA 306, 78 × 64',
      note:
        'Testa a otto viti. 50 CV alla ruota su un banco, 55 per chi lo vende, oltre 70 con una ' +
        'preparazione estrema.',
      cc: 306,
      ms: [78, 64, 135],
      fase: [188, 127],
      p: 41,
      rpm: 7900,
      rc: 12,
      cool: 23,
      price: 1199,
      suo: { lam: { name: 'Lamelle nel carter', note: 'Comprese nel carter BFA.', m: 1.02 } },
      kit: { ...bfa, car: 'lb306', alb: 'l306' },
    },
  ]) {
    motoreCompleto(pezzo, cilindro, kit);
  }
}

{
  const aggiungi = (tipo, famiglia, voce) => PARTS[tipo].items.push({ f: [famiglia], ...voce });

  aggiungi('car', 's', { id: 'scar', name: 'Carter di serie', gr: ['a'], m: 1, price: 0 });
  aggiungi('car', 'l', { id: 'lcar', name: 'Carter di serie', gr: ['a'], m: 1, price: 0 });
  // ms: alesaggio, corsa, biella
  aggiungi('cil', 's', {
    id: 's50',
    name: 'Di serie 50 cc, 38,4 × 43',
    cc: 50,
    gr: 'a',
    ms: [38.4, 43, 97],
    fase: [146, 108],
    p: 2.4,
    rpm: 5200,
    rc: 7.4,
    price: 0,
  });
  aggiungi('cil', 'l', {
    id: 'l125',
    name: 'Di serie 125 cc, 52,5 × 57',
    cc: 125,
    gr: 'a',
    ms: [52.5, 57, 105],
    fase: [148, 110],
    p: 6.6,
    rpm: 5700,
    rc: 8.2,
    price: 0,
  });
  aggiungi('alb', 's', {
    id: 'salb',
    name: 'Di serie, corsa 43',
    corsa: 43,
    m: 1,
    max: 7800,
    cv: 9,
    price: 0,
  });
  aggiungi('alb', 'l', {
    id: 'lalb',
    name: 'Di serie, corsa 57',
    corsa: 57,
    m: 1,
    max: 7000,
    cv: 16,
    price: 0,
  });
  aggiungi('carb', 's', {
    id: 'sc16',
    name: 'Di serie da 16 mm',
    cap: 5,
    jet: 66,
    min: 38,
    price: 0,
  });
  aggiungi('carb', 'l', {
    id: 'lc20',
    name: 'Di serie da 20 mm',
    cap: 12,
    jet: 100,
    min: 45,
    price: 0,
  });

  for (const f of FAM_MARCE) {
    aggiungi('lam', f, { id: f + 'lam', name: 'Valvola rotante sull’albero', m: 1, price: 0 });
    aggiungi('raf', f, { id: f + 'raf', name: 'Ad aria, ventola di serie', cool: 0, price: 0 });
    aggiungi('fre', f, { id: f + 'fre', name: 'Tamburi di serie', br: 0.84, price: 0 });
    aggiungi('forc', f, { id: f + 'forc', name: 'Molla e idraulico di serie', g: 1, price: 0 });
    aggiungi('amm', f, { id: f + 'amm', name: 'Di serie', g: 1, price: 0 });
  }

  // carburatori che vanno su tutti e due
  for (const [mm, nome, cap, jet, min, price] of [
    ['22', 'PHBL 22', 15, 96, 42, 131],
    ['25', 'PHBL 25', 21, 106, 44, 129],
    ['26', 'PHBH 26', 25, 112, 46, 149],
    ['28', 'PHBH 28', 31, 119, 47, 135],
    ['28p', 'VHST 28', 34, 122, 47, 172],
    ['36', 'VHSB 36', 67, 147, 52, 250],
    ['38', 'VHSB 38', 79, 154, 53, 280],
  ]) {
    for (const f of FAM_MARCE) {
      aggiungi('carb', f, {
        id: f + 'c' + mm,
        ...(cap < 26 && { st: 1 }),
        name: 'Dell’Orto ' + nome,
        ...(nome.startsWith('V') && { note: 'Valvola piatta.' }),
        cap,
        jet,
        min,
        price,
      });
    }
  }

  // Freni e sospensioni: quanto frenano e tengono è una stima
  for (const [tipo, f, voce] of [
    [
      'fre',
      's',
      {
        id: 'sdis',
        name: 'Crimaz a disco idraulico',
        note: 'Disco perimetrale all’anteriore.',
        br: 0.96,
        price: 575,
      },
    ],
    [
      'fre',
      'l',
      {
        id: 'ldis',
        name: 'Grimeca a disco semidraulico',
        note: 'All’anteriore, perno da 20 mm.',
        br: 0.94,
        price: 479,
      },
    ],
    [
      'forc',
      's',
      { id: 'sfy', st: 1, name: 'Ammortizzatore YSS', note: 'Prezzo stimato.', g: 1.01, price: 58 },
    ],
    [
      'forc',
      's',
      {
        id: 'sfbg',
        name: 'BGM Pro SC F16, 200 mm',
        note: 'Regolabile. Prezzo stimato.',
        g: 1.025,
        price: 280,
      },
    ],
    ['forc', 's', { id: 'sfb', name: 'Bitubo a gas', note: 'Regolabile.', g: 1.03, price: 281 }],
    ['forc', 'l', { id: 'lfy', st: 1, name: 'Ammortizzatore YSS, 255 mm', g: 1.01, price: 91 }],
    ['forc', 'l', { id: 'lfb', name: 'Bitubo a gas', note: 'Regolabile.', g: 1.025, price: 259 }],
    [
      'forc',
      'l',
      { id: 'lfbg', name: 'BGM Pro SC F16, 240 mm', note: 'Regolabile.', g: 1.03, price: 280 },
    ],
    ['amm', 's', { id: 'say', st: 1, name: 'YSS', note: 'Prezzo stimato.', g: 1.01, price: 57 }],
    [
      'amm',
      's',
      {
        id: 'sabg',
        name: 'BGM Pro SC R12, 320 mm',
        note: 'Regolabile. Prezzo stimato.',
        g: 1.025,
        price: 290,
      },
    ],
    ['amm', 's', { id: 'sab', name: 'Bitubo a gas', note: 'Regolabile.', g: 1.03, price: 292 }],
    ['amm', 'l', { id: 'lay', st: 1, name: 'YSS', g: 1.01, price: 177 }],
    ['amm', 'l', { id: 'lab', name: 'Bitubo a gas', note: 'Regolabile.', g: 1.025, price: 292 }],
    [
      'amm',
      'l',
      { id: 'labg', name: 'BGM Pro SC R12, 330 mm', note: 'Regolabile.', g: 1.03, price: 295 },
    ],
  ]) {
    aggiungi(tipo, f, voce);
  }

  aggiungi('mar', 's', {
    id: 'smar',
    name: 'Padellino di serie',
    gr: ['a', 'b'],
    m: 1,
    rpm: 5200,
    price: 0,
  });
  aggiungi('mar', 'l', {
    id: 'lmar',
    name: 'Padellone di serie',
    gr: ['a'],
    m: 1,
    rpm: 5700,
    price: 0,
  });
  // vol: inerzia di volano e albero, in kg m². Più è leggero più i giri salgono e scendono in fretta
  aggiungi('acc', 's', { id: 'sacc', name: 'Di serie', m: 1, lim: 7600, vol: 0.004, price: 0 });
  aggiungi('acc', 'l', { id: 'lacc', name: 'Di serie', m: 1, lim: 8000, vol: 0.0065, price: 0 });
  // rap: rapporti delle marce. inn: secondi che la crociera impiega a innestare una marcia
  aggiungi('var', 's', {
    id: 'scam',
    name: 'Quattro marce di serie',
    rap: [5.8, 3.857, 2.778, 2.091],
    inn: 0.075,
    eff: 0.9,
    cv: 14,
    price: 0,
  });
  aggiungi('var', 'l', {
    id: 'lcam',
    name: 'Quattro marce di serie',
    rap: [4.75, 3.231, 2.235, 1.714],
    inn: 0.08,
    eff: 0.9,
    cv: 18,
    price: 0,
  });
  // cv: potenza che i dischi trasmettono senza slittare. Su crociera e albero, quella oltre cui si
  // consumano fino a rompersi
  aggiungi('fri', 's', { id: 'sfri', name: 'Tre dischi di serie', bite: 1, cv: 9, price: 0 });
  aggiungi('fri', 'l', { id: 'lfri', name: 'Dischi di serie', bite: 1, cv: 12, price: 0 });

  motoriSmall(aggiungi);
  motoriLarge(aggiungi);

  // al calcolo del motore servono la marcia più corta e la più lunga
  for (const cambio of [...PARTS.var.items, ...PARTS.cil.items.map(cil => cil.suo?.var || {})]) {
    if (cambio.rap) {
      cambio.lo = cambio.rap[0];
      cambio.hi = cambio.rap.at(-1);
    }
  }
}

// Primarie, dalla corta alla lunga. Dopo la primaria ci sono solo le marce
ZPF.s = [
  [15, 69],
  [16, 68],
  [18, 67],
  [22, 72],
  [24, 72],
  [27, 69],
  [29, 68],
  [31, 66],
  [33, 64],
];
ZPF.l = [
  [20, 68],
  [21, 68],
  [22, 68],
  [23, 65],
  [23, 64],
  [24, 63],
  [25, 62],
  [26, 61],
];
ZSF.s = ZSF.l = [[1, 1]];

ADJF.l = {
  zp: { label: 'Primaria', tip: 'Pignone/corona. Verso destra si allungano tutte le marce.' },
  zs: { no: 1 },
  rol: { no: 1 },
  mol: { no: 1 },
  cl: {
    label: 'Giri di stacco',
    min: 2500,
    tip:
      'Quando il cambio aiuta alla partenza, la frizione chiude a questi giri. Con la frizione ' +
      'manuale decidi tu.',
  },
};
ADJF.s = { ...ADJF.l, zp: { ...ADJF.l.zp, max: ZPF.s.length - 1 } };
ADJF.l.zp.max = ZPF.l.length - 1;

const ETICHETTE_MARCE = {
  var: 'Cambio',
  lam: 'Ammissione',
  raf: 'Raffreddamento',
  forc: 'Sospensione anteriore',
  fre: 'Freni',
};

// Avversari: stesso modello e stesso motore di chi gioca. Il livello decide potenza e mano
const RIVALE_MARCE = { amatore: [0.86, 0], esperto: [0.95, 0.5], pro: [1.01, 0.9] };

// giudizi su una cambiata, e come si scrivono in gara
const CAMBIATE = {
  perfetta: ['Cambiata perfetta', 'good'],
  buona: ['Buona', ''],
  presto: ['Troppo presto', 'bad'],
  tardi: ['Fuori giri', 'bad'],
  lenta: ['Frizione lenta', 'bad'],
  sfollata: ['Marcia non entrata: ripremi', 'bad'],
  spento: ['Motore spento! Aspetta e ripremi', 'bad'],
};

const Marce = {
  memoria: new WeakMap(),

  // Quello che del cambio non varia durante la corsa: rapporti totali, giri a cui conviene passare
  // alla marcia dopo, coppia che la frizione regge
  dati(c) {
    let d = this.memoria.get(c);

    if (d) {
      return d;
    }

    const scala = c.lo / c.vlo;
    const rap = c.marce.map(r => r * scala);
    const f = costanti(c);
    const tetto = Math.min(c.lim - 100, c.max + 150);
    // si cambia quando, alla stessa velocità, la marcia dopo dà la stessa potenza
    const cambi = rap.map((r, i) => {
      if (i === rap.length - 1) {
        return Infinity;
      }

      let giri = Math.min(tetto, c.I.use * 0.85);

      while (giri < tetto && c.curve(giri) > c.curve((giri * rap[i + 1]) / r)) {
        giri += 20;
      }

      return giri;
    });
    const regge = (c.dischi * CV) / PERDITA / (f.rs * GIRO);
    d = { rap, cambi, tieni: 1.5 * c.mor * regge, ultima: rap.length - 1 };
    this.memoria.set(c, d);
    return d;
  },

  // giri a cui lasciare la frizione al via: più su si scalda e la ruota scappa, più giù si siede
  giriPartenza: c => Math.min(c.I.use * 0.95, c.lim - 300),

  // Quanto sbanda a una certa velocità, da 0 a 1: comincia a 120 km/h e cresce con i pezzi di serie
  sbanda: (c, v) => (clamp((v * 3.6 - 120) / 35, 0, 1) * c.molle.length) / 3,

  // Lo scooter che serpeggia: spinge la traiettoria a destra e a sinistra, di più con meno aiuti
  serpeggia(X, c, t, dt, aiuti) {
    const quanto = this.sbanda(c, X.v);

    if (quanto) {
      X.psi +=
        quanto * (aiuti ? 0.26 : 0.16) * (Math.sin(t * 4.4) + 0.5 * Math.sin(t * 2.7 + 1)) * dt;
      X.lean += quanto * 0.5 * Math.sin(t * 4.4) * dt;
    }

    return quanto;
  },

  // Troppi cavalli per i pezzi montati: cosa cede, detto prima della gara
  rischi(c, trk) {
    const quanti = v => virg(v, 1) + ' CV';
    const o = [];

    for (const [regge, nome, cosa, rimedio] of [
      [c.crociera, 'crociera', 'salta', 'Serve una crociera rinforzata'],
      [c.imbiellaggio, 'albero motore', 'si rompe', 'Serve un albero da corsa'],
    ]) {
      const troppo = picco(c) / regge;

      // da qui in su cede entro 402 m
      if (troppo > 1.25) {
        o.push(
          `<b>Così ${nome === 'albero motore' ? 'l’' : 'la '}${nome} ${cosa}:</b> il motore dà ` +
            `${quanti(picco(c))}, regge fino a ${quanti(regge)}. ${rimedio}.`,
        );
      } else if (troppo > 1) {
        o.push(
          `${maiuscola(nome)} al limite: regge fino a ${quanti(regge)}, il motore ne dà ${quanti(picco(c))}.`,
        );
      }
    }

    const arrivo = c.molle.length ? tempo(c, ...pista(trk)).v * 3.6 : 0;

    if (arrivo > 122) {
      const nomi = c.molle.map(
        k => ({ fre: 'freni', forc: 'ammortizzatore davanti', amm: 'ammortizzatore dietro' })[k],
      );
      o.push(
        `Instabile oltre 120 km/h, e qui arrivi a ${Math.round(arrivo)}: ` +
          `${nomi.length > 1 ? nomi.slice(0, -1).join(', ') + ' e ' : ''}${nomi.at(-1)} di serie. ` +
          `Lo scooter serpeggia e va tenuto nella corsia.`,
      );
    }

    return o;
  },

  // crociera e albero si caricano a pieni cavalli, e si riprendono appena si chiude il gas
  sforzo(P, c, u, dt) {
    const cv = c.curve(P.rpm) * P.thr * (P.leva ? 0 : 1);

    for (const [k, regge] of [
      ['cro', c.crociera],
      ['tor', c.imbiellaggio],
    ]) {
      const troppo = cv / regge - 1;
      u[k] = Math.max(0, (u[k] || 0) + (troppo > 0 ? troppo : -0.1) * dt);
    }
  },

  // cambio in prima, frizione chiusa
  riparti(X) {
    return Object.assign(X, {
      marcia: 0,
      folle: 0,
      prossima: 0, // marcia che entra ripremendo, se si è in folle
      leva: 0, // 1: frizione tirata
      fri: 1, // quanto i dischi sono chiusi, da 0 a 1
      innesto: -1, // marcia che sta entrando
      tInn: 0,
      tLeva: 0,
      tMolla: 9, // secondi da quando si è lasciata la leva
      daGiri: 0,
      giriVia: 0, // giri a cui si è lasciata la frizione al via
      tasto: 0,
      spento: 0,
    });
  },

  chiedi(X, marcia) {
    X.leva = 1;
    X.tLeva = 0;
    X.innesto = marcia;
    X.tInn = 0;
    X.da = X.folle ? -1 : X.marcia;
    X.daGiri = X.rpm;
    X.gRit = X.gSal;
  },

  segnala(X, giudizio) {
    X.esito = giudizio;

    if (giudizio !== 'spento') {
      (X.cambiate ||= []).push(giudizio);
    }
  },

  // Secondi che mancano al giro giusto per cambiare (negativi: è passato), e la finestra in cui la
  // cambiata è perfetta. In prima i giri salgono in fretta e la finestra è un attimo
  scarto(d, marcia, giri, sale) {
    const punto = d.cambi[marcia];
    const s = Math.max(400, sale || 0);
    const manca = (punto - giri) / s;
    const largo = (punto * 0.022) / s;
    return {
      manca,
      perfetta:
        manca < Math.max(0.09, largo) && manca > -Math.max(0.07, largo) && giri < punto * 1.035,
      buona:
        manca < Math.max(0.24, largo * 3) &&
        manca > -Math.max(0.17, largo * 2.4) &&
        giri < punto * 1.065,
    };
  },

  valuta(c, d, X) {
    if (X.da < 0 || X.marcia <= X.da) {
      return;
    }

    const s = this.scarto(d, X.da, X.daGiri, X.gRit);
    const pausa = X.tLeva - c.inn;
    this.segnala(
      X,
      !s.buona
        ? s.manca > 0
          ? 'presto'
          : 'tardi'
        : pausa > 0.2
          ? 'lenta'
          : s.perfetta && pausa < 0.12
            ? 'perfetta'
            : 'buona',
    );
  },

  // La mano sinistra. k: cambio.tipo 0 automatico, 1 marce a mano e frizione da sola, 2 tutto a
  // mano; su, giu, fri: comandi tenuti premuti
  mano(c, d, X, u, h) {
    const k = u.cambio;
    const tipo = k?.tipo || 0;
    const premuto = tipo ? (k.su ? 1 : k.giu ? -1 : k.fri ? 2 : 0) : 0;
    const nuovo = premuto && !X.tasto;

    if (X.leva) {
      X.tLeva += h;
      X.tMolla = 0;
    } else {
      X.tMolla += h;
    }

    if (nuovo && !X.spento && !X.leva && !u.fermo) {
      const ferma = X.v < 1 && !X.marcia;
      const verso = X.folle
        ? X.prossima
        : ferma || premuto === 2
          ? X.marcia
          : clamp(X.marcia + premuto, 0, d.ultima);

      if (verso !== X.marcia || X.folle) {
        this.chiedi(X, verso);
      } else if (tipo === 2 && (ferma || premuto !== 1)) {
        X.leva = 1;
        X.tLeva = 0;
        X.da = -1;
      }
    }

    if (tipo === 2) {
      // il tasto è la leva: la frizione si chiude quando si lascia, e la marcia deve essere entrata
      if (X.tasto && !premuto && X.leva) {
        X.leva = 0;
        X.giriVia = X.rpm;

        if (X.innesto >= 0) {
          X.folle = 1;
          X.prossima = X.innesto;
          X.innesto = -1;
          this.segnala(X, 'sfollata');
        } else {
          this.valuta(c, d, X);
        }
      }
    } else {
      if (!tipo && !X.leva && !u.fermo && X.fri > 0.9 && !X.spento) {
        const giri = (X.v / CIRC) * 60 * d.rap[X.marcia];

        if (X.folle) {
          this.chiedi(X, X.prossima);
        } else if (giri >= d.cambi[X.marcia] * (u.svelto ? 1 : 0.985)) {
          this.chiedi(X, X.marcia + 1);
        } else if (
          X.marcia &&
          (giri * d.rap[X.marcia - 1]) / d.rap[X.marcia] < d.cambi[X.marcia - 1] * 0.84
        ) {
          this.chiedi(X, X.marcia - 1);
        }
      }

      // quanto ci mette chi lascia la leva al posto del pilota
      const pausa = u.svelto ? 0 : tipo ? 0.07 : (u.pausa ?? 0.19);

      if (X.leva && X.innesto < 0 && X.tLeva > c.inn + 0.03 + pausa) {
        X.leva = 0;

        if (tipo) {
          this.valuta(c, d, X);
        }
      }
    }

    X.tasto = premuto;
    // dischi: si aprono subito, si chiudono con più dolcezza
    const chiude = u.svelto ? 0.06 : tipo === 2 ? 0.07 : X.v < 3 && !X.marcia ? 0.26 : 0.13;
    X.fri = clamp(X.fri + (X.leva ? -h / 0.035 : h / chiude), 0, 1);

    if (X.innesto >= 0 && X.fri < 0.3) {
      X.tInn += h;

      if (X.tInn >= c.inn) {
        X.marcia = X.innesto;
        X.folle = 0;
        X.innesto = -1;
      }
    }

    // senza frizione manuale il gas si chiude da solo mentre la leva è tirata
    return u.thr * (X.leva && tipo < 2 ? (u.svelto ? 0.6 : 0.2) : 1);
  },

  // Dalla coppia del motore alla spinta sulla ruota, in N. Aggiorna giri, marcia e frizione
  spinta(c, X, u, h, f, fade) {
    const d = this.dati(c);

    if (X.fri == null) {
      this.riparti(X);
    }

    const thr = this.mano(c, d, X, u, h);
    const rap = d.rap[X.marcia];
    const w = (X.v / CIRC) * 60;
    X.rap = rap;

    if (X.spento) {
      // il pedale d'avviamento
      X.spento = Math.max(0, X.spento - h);
      X.att = 0;
      X.rpm = X.spento ? Math.max(0, X.rpm - 9000 * h) : 1600;
      X.gi = 0;
      return 0;
    }

    const libera = X.folle || (X.innesto >= 0 && X.tInn > 0) || X.fri <= 0;
    const r = X.att && !libera ? w * rap : X.rpm;
    const Tm = leggi(f.C, r) * (u.pow ?? 1);
    const Tf = 0.16 * f.T * Math.min(1.3, r / f.rs);
    const Te = thr * Tm - (1 - thr) * (r > 1600 ? Tf : -0.3 * f.T * Math.min(1, (1600 - r) / 400));
    X.sfr = 0;
    X.gi = 0;

    if (u.fermo && !(u.cambio?.tipo === 2)) {
      // ruota ferma: giri appena sotto lo stacco, come sugli altri scooter
      const want = lerp(1700, Math.min(c.clutch * 0.985, c.lim), u.thr);
      X.att = 0;
      X.sfr = 1;
      X.rpm =
        r +
        (clamp((want - r) * GIRO * 9, -Tf / f.Ie, (Tm * Math.max(thr, 0.15)) / f.Ie) / GIRO) * h;
      return 0;
    }

    if (libera) {
      // da fermo il pilota dosa il gas: i giri salgono e scendono con calma
      const calma = X.v < 1 ? 0.4 : 1;
      X.att = 0;
      X.rpm = Math.max(0, r + ((Te / f.Ie) * calma * h) / GIRO);
      return 0;
    }

    let cap = d.tieni * X.fri ** 1.6 * fade;

    if ((u.cambio?.tipo || 0) < 2) {
      // da sola la frizione morde in base ai giri, e in partenza non spegne il motore
      const cl = c.clutch * (X.marcia ? 0.5 : 1);
      cap = Math.min(cap, 1.05 * f.T * Math.max(0, (r - cl * 0.8) / (cl * 0.2)));
    } else if (!X.marcia && !X.att && X.v < 12) {
      // al via la mano accompagna i dischi: tiene il motore ai giri a cui si è lasciata la leva e lo
      // porta piano a quelli giusti. Lasciata con pochi giri il motore si siede, con troppi i
      // dischi slittano: in tutti e due i casi per un po' spinge meno. Troppo pochi: si spegne
      const giusti = this.giriPartenza(c);
      const via = X.giriVia / giusti;
      const tenuti = lerp(X.giriVia, giusti, Math.min(1, X.tMolla / (via > 1 ? 0.6 : 1.1)));
      const errore = Math.max(0, 0.88 - via, via - 1.12);
      const presa = 1 - Math.min(0.75, errore * 3) * clamp(2 - X.tMolla / 0.7, 0, 1);
      cap =
        via < 0.4
          ? f.T * 0.6
          : Math.min(
              cap,
              presa *
                Math.max(r > giusti * 0.9 ? 0.6 * f.T : 0, Te + (r - tenuti) * GIRO * f.Ie * 14),
            );
    }

    // oltre la potenza che regge slitta, molto oltre si brucia
    if (cap > 0 && siBrucia(c, X, thr, u.pow)) {
      X.brucia = 1;
    }

    cap = X.brucia ? 0 : Math.min(cap, tettoFrizione(c, f, u.pow));

    // k: radianti di albero per metro di strada
    const k = (rap * 2 * Math.PI) / CIRC;

    if (X.att) {
      // motore e ruota girano insieme: anche il volano va accelerato
      const m = c.mass + INE;
      const cede = ((u.res || 0) + (u.fre || 0)) * c.mass;
      const a = (Te * k * c.eff - cede) / (m + f.Ie * k * k * c.eff);
      const Tc = Te - f.Ie * k * a;

      if (Math.abs(Tc) <= cap) {
        X.rpm = r;
        return Tc * k * c.eff;
      }

      X.att = 0;
    }

    const rb = w * rap;
    const sg = r >= rb ? 1 : -1;
    const al = (Te - sg * cap) / f.Ie;
    X.cal += (Math.abs(cap * (r - rb)) * GIRO * h) / f.Cf;
    X.rpm = Math.max(0, r + (al * h) / GIRO);
    X.sfr = X.rpm > 500 ? clamp(1 - rb / X.rpm, 0, 1) : 0;
    X.gi = sg;

    if (X.rpm < 850 && u.cambio?.tipo === 2) {
      X.spento = 0.9;
      X.folle = 1;
      X.prossima = 0;
      X.leva = 0;
      this.segnala(X, 'spento');
    }

    return sg * cap * k * c.eff;
  },

  // fine del passo: i dischi si fermano uno sull'altro quando motore e ruota vanno pari
  aggancia(X, h) {
    const rb = (X.v / CIRC) * 60 * X.rap;

    if (X.att) {
      // quanto in fretta salgono i giri, in giri al secondo: serve a sapere quando cambiare
      const s = clamp((rb - X.rpm) / h, 0, 9000);
      X.gSal = X.gSal ? X.gSal + (s - X.gSal) * Math.min(1, h * 12) : s;
      X.rpm = rb;
    } else if (X.gi && (X.rpm - rb) * X.gi <= 0) {
      X.att = 1;
      X.rpm = rb;
      X.sfr = 0;
      X.gSal = 0;
    }

    return X;
  },
};
