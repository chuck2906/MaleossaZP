// Generato da strumenti/pacchetto.js: non modificare qui, i sorgenti sono in js/
(()=>{
const VERSIONE_GIOCO = 59;
// Blinda: va per primo nel pacchetto. Blocca le funzioni di base del browser che ricevono i dati
// veri del gioco (soldi, garage, codici),
// così dalla console non si possono sostituire con altre che li cambiano. Non ferma chi modifica
// gioco.js o esegue codice prima del gioco.
{
  const chiodo = (o, k) => {
    const d = o && Object.getOwnPropertyDescriptor(o, k);

    if (!d?.configurable) {
      return;
    }

    try {
      Object.defineProperty(
        o,
        k,
        'value' in d ? { writable: false, configurable: false } : { configurable: false },
      );
    } catch (e) {}
  };

  const blocca = o => {
    if (!o) {
      return;
    }

    for (const k of Reflect.ownKeys(o)) {
      chiodo(o, k);
    }

    try {
      Object.preventExtensions(o);
    } catch (e) {}
  };

  const G = [
    'JSON',
    'Math',
    'Reflect',
    'Object',
    'Array',
    'String',
    'Number',
    'Date',
    'Map',
    'Set',
    'RegExp',
    'Promise',
    'Uint8Array',
    'TextEncoder',
    'TextDecoder',
  ];

  const iter = x => Object.getPrototypeOf(x[Symbol.iterator]());

  for (const n of G) {
    const g = globalThis[n];

    if (!g) {
      continue;
    }

    if (g.prototype && n !== 'Object') {
      blocca(g.prototype);
    }

    blocca(g);
  }

  for (const o of [
    iter([]),
    iter(new Map()),
    iter(new Set()),
    iter(''),
    iter('a'.matchAll(/a/g)),
    Object.getPrototypeOf(iter([])),
    Object.getPrototypeOf(Uint8Array),
    Object.getPrototypeOf(Uint8Array.prototype),
    globalThis.Crypto?.prototype,
    globalThis.SubtleCrypto?.prototype,
    globalThis.Performance?.prototype,
    globalThis.Storage?.prototype,
  ]) {
    blocca(o);
  }

  for (const k of ['call', 'apply', 'bind']) {
    chiodo(Function.prototype, k);
  }

  // Object.prototype resta scrivibile, le librerie ridefiniscono toString e constructor sui propri
  // oggetti: qui basta che non si possa aggiungere nulla
  Object.preventExtensions(Object.prototype);

  // anche gli oggetti veri, non solo i loro prototipi: altrimenti si aggiunge una funzione con lo
  // stesso nome direttamente lì sopra
  for (const o of [globalThis.crypto, globalThis.crypto?.subtle, globalThis.performance]) {
    if (o) {
      try {
        Object.preventExtensions(o);
      } catch (e) {}
    }
  }

  for (const k of [
    ...G,
    'crypto',
    'performance',
    'localStorage',
    'requestAnimationFrame',
    'setTimeout',
    'clearTimeout',
    'parseInt',
    'parseFloat',
    'isFinite',
  ]) {
    chiodo(globalThis, k);
  }
}

;
// Statistiche anonime con GoatCounter: visite e gare avviate. Attive solo sul sito GitHub Pages.
const Stats = {
  on: /\.github\.io$/.test(location.hostname),
  q: [],

  init() {
    if (!this.on) {
      return;
    }

    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = 'https://chuck2906.goatcounter.com/count';
    s.src = 'https://gc.zgo.at/count.js';
    s.onload = () => {
      this.ok = true;

      for (const e of this.q.splice(0)) {
        this.send(e);
      }
    };
    s.onerror = () => {
      this.on = false;
      this.q = [];
    };
    document.head.append(s);
  },

  send(e) {
    try {
      window.goatcounter?.count?.(e);
    } catch (x) {}
  },

  gara(o) {
    if (!this.on) {
      return;
    }

    const m = o.net ? 'drag-online' : 'drag';

    const e = {
      path: 'gara/' + m + '/' + o.track,
      title: 'Gara: ' + m + ', ' + o.track,
      event: true,
    };

    if (this.ok) {
      this.send(e);
    } else {
      this.q.push(e);
    }
  },
};

Stats.init();

;
// Dati di gioco: piloti, piste, ricambi, regolazioni.
// Titoli dei piloti da fonti pubbliche; numeri, livree e valori di abilità sono invenzioni di gioco
// (tranne il 46 e la livrea 1997 di Sanchini).
const RIDERS = [
  {
    id: 'sciacca',
    name: 'Vincenzo Sciacca',
    num: 1,
    note: 'Campione ScooterMatic 2024, 2025, 2026',
    skill: 1.0,
    cons: 0.96,
    f: 2,
    r: 2,
    c: ['#e1121b', '#111111', '#ffffff'],
  },
  {
    id: 'consoli',
    name: 'Alberto Consoli',
    num: 17,
    note: 'Campione 2017, 2019, 2023',
    skill: 0.99,
    cons: 0.93,
    f: 1,
    r: 2,
    c: ['#0b57d0', '#ffffff', '#ffd400'],
  },
  {
    id: 'sanchini',
    name: 'Mauro Sanchini',
    num: 46,
    note: 'Campione nazionale scooter 1997',
    skill: 0.985,
    cons: 0.94,
    f: 1,
    r: 1,
    c: ['#ff3b12', '#ff9d1c', '#b9e51e'],
  },
  {
    id: 'svara',
    name: 'Klemen Svara',
    num: 23,
    note: 'Campione Scooter Velocità 2023',
    skill: 0.98,
    cons: 0.94,
    f: 2,
    r: 2,
    c: ['#12b0a0', '#101820', '#ffffff'],
  },
  {
    id: 'rizzo',
    name: 'Pietro Rizzo',
    num: 21,
    note: 'Campione ScooterMatic 2021',
    skill: 0.975,
    cons: 0.92,
    f: 2,
    r: 1,
    c: ['#ffd400', '#111111', '#e1121b'],
  },
  {
    id: 'marino',
    name: 'Samuele Marino',
    num: 18,
    note: 'Titolo italiano 2018',
    skill: 0.97,
    cons: 0.92,
    f: 1,
    r: 1,
    c: ['#ffffff', '#e1121b', '#111111'],
  },
  {
    id: 'iannini',
    name: 'Giuseppe Iannini',
    num: 77,
    note: 'Secondo nella finale 2023',
    skill: 0.972,
    cons: 0.9,
    f: 2,
    r: 2,
    c: ['#7a1fd1', '#ffffff', '#111111'],
  },
  {
    id: 'scelzo',
    name: 'Gennaro Scelzo',
    num: 5,
    note: 'Titolo Girone Sud 2026',
    skill: 0.962,
    cons: 0.9,
    f: 1,
    r: 2,
    c: ['#38b6ff', '#0a2a66', '#ffffff'],
  },
  {
    id: 'bonomo',
    name: 'Francesco Bonomo',
    num: 91,
    note: 'Vincitore a Triscina, Girone Sicilia',
    skill: 0.955,
    cons: 0.89,
    f: 2,
    r: 1,
    c: ['#f26a00', '#1b1b1b', '#ffffff'],
  },
  {
    id: 'bernardelli',
    name: 'Luca Bernardelli',
    num: 12,
    note: 'Campione Velocità Replica 2026',
    skill: 0.95,
    cons: 0.9,
    f: 2,
    r: 2,
    c: ['#111111', '#e1121b', '#ffd400'],
  },
  {
    id: 'vacchiano',
    name: 'Nando Vacchiano',
    num: 33,
    note: 'Titolo Regioni Sud',
    skill: 0.945,
    cons: 0.88,
    f: 1,
    r: 1,
    c: ['#1fa84a', '#ffffff', '#e1121b'],
  },
];

const DIFF = {
  amatore: { name: 'Amatore', p: 9.8, grip: 0.84, pay: 1 },
  esperto: { name: 'Esperto', p: 14.5, grip: 0.98, pay: 1.35 },
  pro: { name: 'Pro', p: 20, grip: 1.1, pay: 1.8 },
};

// Sfide a soldi: personaggi inventati, ognuno con il suo scooter. max è la puntata più alta che
// accettano, k la mano in partenza.
const SFIDANTI = [
  {
    id: 's1',
    name: 'Peppe',
    num: 50,
    max: 100,
    k: 0.93,
    m: { pil: { kg: 75, cm: 175 } },
    d: '50 di serie, casco del fratello',
    f: 1,
    r: 1,
    c: ['#1f5fbf', '#1f5fbf', '#22252a'],
  },
  {
    id: 's2',
    name: 'Giusy',
    num: 7,
    max: 200,
    k: 0.95,
    m: { m: 'sfera', pil: { kg: 75, cm: 175 }, cil: 'black', mar: 'nardo', var: 'multi' },
    d: 'Sfera con Top Black Trophy e Top Nardò',
    f: 2,
    r: 2,
    c: ['#f4f4f0', '#c23b78', '#3a3d42'],
  },
  {
    id: 's3',
    name: 'Nino',
    num: 13,
    max: 400,
    k: 0.96,
    m: {
      m: 'scarabeo',
      pil: { kg: 75, cm: 175 },
      cil: 'psport',
      mar: 'team4',
      carb: 'c19',
      var: 'hs',
      fri: 'sc3',
      gom: 'sport',
    },
    d: 'Scarabeo con Polini Sport e Scooter Team 4',
    f: 1,
    r: 2,
    c: ['#141414', '#b9e51e', '#141414'],
  },
  {
    id: 's4',
    name: 'Sara',
    num: 88,
    max: 800,
    k: 0.97,
    m: {
      pil: { kg: 75, cm: 175 },
      aer: 'pulita',
      cil: 'pcorsa',
      mar: 'fr4',
      carb: 'cp21',
      var: 'hs',
      fri: 'sc3',
      lam: 'plam',
      alb: 'rhq',
      gom: 'sport',
      peso: 'medio',
    },
    d: 'Polini Corsa e For Race 4',
    f: 2,
    r: 1,
    c: ['#d3151d', '#ffffff', '#111111'],
  },
  {
    id: 's5',
    name: 'Toni',
    num: 34,
    max: 1500,
    k: 0.98,
    m: {
      m: 'free',
      pil: { kg: 75, cm: 175 },
      aer: 'pulita',
      cil: 'tpr',
      mar: 'fr4',
      carb: 'cp21',
      var: 'hs',
      fri: 'tfr',
      lam: 'tvf',
      alb: 'rhq',
      acc: 'dig',
      gom: 'tt',
      peso: 'medio',
    },
    d: 'Free con Top TPR e V-Force, alleggerito',
    f: 1,
    r: 1,
    c: ['#7a1fd1', '#21d0c3', '#111111'],
  },
  {
    id: 's6',
    name: 'Rosy',
    num: 624,
    max: 3000,
    k: 0.985,
    m: {
      pil: { kg: 75, cm: 175 },
      aer: 'gara',
      cil: 'evo3',
      mar: 'fr5',
      carb: 'c28',
      var: 'over',
      fri: 'delta',
      lam: 'tvf',
      alb: 'ppre',
      acc: 'dig',
      raf: 'mag',
      gom: 'tt',
      peso: 'medio',
    },
    d: 'Polini Evolution 3 e For Race 5',
    f: 2,
    r: 2,
    c: ['#ffd400', '#111111', '#ffd400'],
  },
  {
    id: 's7',
    name: 'Mimmo',
    num: 9,
    max: 3000,
    k: 0.99,
    m: {
      pil: { kg: 75, cm: 175 },
      aer: 'gara',
      car: 'cone',
      cil: 'cone',
      mar: 'team',
      carb: 'c28',
      var: 'over',
      fri: 'delta',
      lam: 'mhr',
      alb: 'team',
      acc: 'rot',
      raf: 'race',
      gom: 'slick',
      peso: 'corsa',
    },
    d: 'Malossi C-One 70, tutto da corsa',
    f: 1,
    r: 1,
    c: ['#e1121b', '#ffffff', '#111111'],
  },
  {
    id: 's8',
    name: 'Il Professore',
    num: 100,
    max: 6000,
    k: 1,
    m: {
      pil: { kg: 75, cm: 175 },
      aer: 'filante',
      car: 'pre100',
      cil: 'pre4100',
      mar: 'team',
      carb: 'c30',
      var: 'over',
      fri: 'delta',
      lam: 'mhr',
      acc: 'rot',
      raf: 'race',
      gom: 'slick',
      peso: 'corsa',
    },
    d: 'Polini P.R.E. 4 da 100 cc',
    f: 2,
    r: 2,
    c: ['#101820', '#d9a520', '#101820'],
  },
  {
    id: 's9',
    name: 'Ercole',
    num: 180,
    max: 10000,
    k: 1,
    m: {
      m: 'runner',
      pil: { kg: 75, cm: 175 },
      aer: 'filante',
      car: 'rcar',
      cil: 'r210',
      alb: 'rmhr',
      mar: 'rmhr',
      carb: 'c30',
      var: 'rovr',
      fri: 'rdel',
      lam: 'rlam',
      acc: 'rdig',
      raf: 'race',
      gom: 'slick',
      peso: 'corsa',
    },
    d: 'Runner 180 con il 210 Malossi',
    f: 1,
    r: 1,
    c: ['#d3151d', '#111111', '#ffffff'],
  },
];

const PUNTATE = [20, 50, 100, 200, 400, 800, 1500, 3000, 6000];

// Scooter del garage. dk: kg rispetto allo Zip SP; cx aria, wl impennata, gr tenuta, ag agilità, st
// stabilità, br freni (1 = Zip SP); ci: circonferenza della ruota in metri.
// Pesi a secco pubblicati: Free 73 kg, Scarabeo 71 kg, Runner FXR 180 107 kg. Sfera, coefficienti e
// prezzi dell'usato sono stime.
const MODELLI = {
  zip: {
    n: 'Piaggio Zip SP',
    price: 1200,
    dk: 0,
    cx: 1,
    wl: 1,
    gr: 1,
    ag: 1,
    st: 1,
    br: 1,
    ci: 1.31,
    d: 'Il riferimento: raffreddato a liquido, basso e corto.',
    c: ['#ff3b12', '#ff9d1c', '#b9e51e'],
  },
  free: {
    n: 'Piaggio Free',
    price: 650,
    dk: -7,
    cx: 1.02,
    wl: 1.03,
    gr: 0.975,
    ag: 1.04,
    st: 0.98,
    br: 0.95,
    ci: 1.52,
    d: 'Leggero, ruote alte e strette. Parte bene, tiene meno.',
    c: ['#f4f4f0', '#1fa84a', '#22252a'],
  },
  scarabeo: {
    n: 'Aprilia Scarabeo',
    price: 850,
    dk: -9,
    cx: 1.07,
    wl: 1,
    gr: 0.985,
    ag: 0.95,
    st: 1.08,
    br: 0.97,
    ci: 1.68,
    d: 'Ruote da 16: stabile e leggero, ma prende aria e vuole rapporti corti.',
    c: ['#8c1420', '#efe6d0', '#3a2a22'],
  },
  sfera: {
    n: 'Piaggio Sfera',
    price: 750,
    dk: -3,
    cx: 0.975,
    wl: 1.03,
    gr: 1.02,
    ag: 1.02,
    st: 1.02,
    br: 1,
    ci: 1.31,
    d: 'Un po’ più filante e composto dello Zip.',
    c: ['#1f5fbf', '#f4f4f0', '#22252a'],
  },
  runner125: {
    n: 'Gilera Runner FX 125',
    price: 1500,
    cc: 125,
    dk: 28,
    cx: 0.93,
    wl: 1.08,
    gr: 1.05,
    ag: 0.93,
    st: 1.08,
    br: 1.05,
    ci: 1.5,
    d: 'Pesante ma potente già di serie. Accetta i kit 172 e 210 del Runner 180.',
    c: ['#1f4fa8', '#dfe3e6', '#22252a'],
  },
  runner: {
    n: 'Gilera Runner FXR 180',
    dk: 30,
    cx: 0.93,
    wl: 1.08,
    gr: 1.05,
    ag: 0.93,
    st: 1.08,
    br: 1.08,
    ci: 1.5,
    d: '176 cc, 2 tempi. Pesa 30 kg in più, ma la coppia è un’altra cosa. Vuole ricambi suoi.',
    c: ['#d3151d', '#f4f4f0', '#22252a'],
  },
};

// Premi speciali: p = strade su cui bisogna battere l'ultimo sfidante. Preparazione al massimo del
// catalogo, travasi e scarico compresi
const CORSA = {
  raf: 'race',
  fre: 'hur',
  forc: 'ergal',
  amm: 'rs24',
  aer: 'filante',
  peso: 'corsa',
};

const TROFEI = {
  sfera: {
    p: 1,
    vale: 2500,
    n: 'Sfera Trofeo 115',
    d: 'Motore LMR 115 completo, trasmissione LMR, freni 8.1.',
    c: ['#101820', '#ffd400', '#f4f4f0'],
    mount: {
      ...CORSA,
      oil: 'mtop',
      car: 'rclmr',
      cil: 'l115',
      alb: 'l39',
      carb: 'l38',
      lam: 'vf3',
      mar: 'lsc',
      acc: 'sel2',
      var: 'lcvt',
      fri: 'stc',
      gom: 'pmt',
    },
  },
  runner: {
    p: 2,
    vale: 3000,
    n: 'Runner Trofeo 210',
    d: 'FXR 180 con Malossi MHR 210, espansione, Overrange, freni 8.1.',
    c: ['#d3151d', '#111111', '#f4f4f0'],
    mount: {
      ...CORSA,
      oil: 'mtop',
      car: 'rcar',
      cil: 'r210',
      alb: 'rmhr',
      carb: 'c30',
      lam: 'rlam',
      mar: 'rmhr',
      acc: 'rdig',
      var: 'rovr',
      fri: 'rdel',
      gom: 'slick',
    },
  },
};

// Ricambi. r: solo per i Runner 125 e 180 (per: solo per quel modello); u: anche per i Runner.
// Potenze alla ruota indicative. b: marca con etichetta (top = Top Performances, pol = Polini); st:
// pezzo da strada, gli altri sono da pista.
// Prezzi Top e Polini da listini e negozi online. Stimati: carter P.R.E. 70, albero P.R.E. 70. Top
// Nardò: prezzo del 2007. Frizione Polini: del 2012 circa.
const PARTS = {
  // min e max: cilindrate che il pezzo accetta. I cilindri con fl hanno il fissaggio a flangia e
  // non vanno sul carter originale.
  car: {
    label: 'Carter motore',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale Piaggio', note: 'Fino a 70 cc.', m: 1, max: 70, price: 0 },
      {
        b: 'pol',
        id: 'pre70',
        name: 'Polini Evolution P.R.E. 70',
        note: 'Fino a 70 cc. Accetta anche cilindri a flangia.',
        m: 1.018,
        max: 70,
        price: 750,
      },
      {
        b: 'pol',
        id: 'pre100',
        name: 'Polini Evolution P.R.E. 100',
        note: 'Per 94 e 100 cc, alberi a corsa lunga.',
        m: 1.02,
        min: 94,
        max: 100,
        price: 799,
      },
      {
        id: 'cone',
        name: 'Malossi C-One',
        note: 'Fino a 70 cc. Accetta cilindri a prigionieri passanti e a flangia.',
        m: 1.02,
        max: 70,
        price: 475,
      },
      {
        id: 'rcone',
        name: 'Malossi RC-One',
        note: 'Per 94 e 100 cc, con carter pompa per alberi a corsa lunga.',
        m: 1.02,
        min: 94,
        max: 100,
        price: 497,
      },
      {
        x: 'otto',
        id: 'fire',
        name: '8.1 Fireblade',
        note: 'Per 70, 94, 100 e 115 cc. Dal pieno, raffreddato ad acqua e aria.',
        m: 1.02,
        max: 115,
        cool: 3,
        price: 1499,
      },
      {
        x: 'lmr',
        id: 'rclmr',
        name: 'Malossi RC-One lavorato LMR',
        note: 'Per 94, 100 e 115 cc. È il carter dei motori completi LMR.',
        m: 1.03,
        min: 94,
        max: 115,
        price: 796,
      },
      { r: 1, id: 'rcar', name: 'Originale Gilera', m: 1, price: 0 },
    ],
  },
  cil: {
    label: 'Gruppo termico',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale 49,4 cc', p: 4.6, rpm: 7600, rc: 11, price: 0 },
      {
        b: 'top',
        st: 1,
        id: 'black',
        name: 'Top Black Trophy 70 ghisa',
        p: 9.4,
        rpm: 9000,
        rc: 11.5,
        price: 206,
      },
      {
        b: 'pol',
        st: 1,
        id: 'psport',
        name: 'Polini Sport 70 ghisa',
        note: 'Pensato per l’uso di tutti i giorni.',
        p: 9.8,
        rpm: 9200,
        rc: 11.8,
        price: 219,
      },
      {
        b: 'top',
        st: 1,
        id: 'due',
        name: 'Top Due Plus 70 ghisa',
        note: 'Alesaggio 47,6.',
        p: 10.8,
        rpm: 9700,
        rc: 12,
        price: 238,
      },
      {
        b: 'pol',
        st: 1,
        id: 'pcorsa',
        name: 'Polini Corsa 70 ghisa',
        note: '5 travasi, scarico ovale, pistone a due fasce.',
        p: 12.3,
        rpm: 10400,
        rc: 12.5,
        price: 288,
      },
      {
        b: 'top',
        id: 'tpr',
        name: 'Top TPR 70 alluminio',
        note: '5 travasi, scarico con traversino, pistone monofascia.',
        p: 14,
        rpm: 11200,
        rc: 13,
        price: 231,
      },
      {
        b: 'pol',
        id: 'evo3',
        name: 'Polini Evolution 3 70',
        p: 17,
        rpm: 12200,
        rc: 14,
        price: 385,
      },
      {
        b: 'pol',
        id: 'pre470',
        name: 'Polini Evolution P.R.E. 4 70',
        note: 'Alesaggio 47,6. Fissaggio a flangia: vuole un carter P.R.E. o C-One.',
        car: 'pre70',
        fl: 1,
        p: 20.4,
        rpm: 13300,
        rc: 14.5,
        price: 567,
      },
      {
        b: 'pol',
        id: 'pre4100',
        name: 'Polini Evolution P.R.E. 4 100 cc',
        note: 'Alesaggio 52, corsa 47. Albero compreso, carter escluso.',
        car: 'pre100',
        p: 27.4,
        rpm: 13900,
        rc: 14,
        price: 1184,
        cc: 100,
        k: 1.36,
        top: 1.1,
        alb: {
          name: 'Polini P.R.E. 2 corsa 47',
          note: 'Per il 100 cc Polini.',
          m: 1.04,
          max: 15200,
        },
      },
      { st: 1, id: 'ghisa', name: 'Malossi 70 ghisa', p: 10.2, rpm: 9400, rc: 12, price: 190 },
      {
        id: 'replica',
        name: 'Malossi MHR Replica 70 alluminio',
        p: 13.8,
        rpm: 11000,
        rc: 13,
        price: 290,
      },
      {
        id: 'team',
        name: 'Malossi MHR Team 70, 7 travasi',
        p: 17.2,
        rpm: 12300,
        rc: 14,
        price: 390,
      },
      {
        id: 'cone',
        name: 'Malossi C-One 70',
        note: 'Fissaggio a flangia: vuole il carter C-One.',
        car: 'cone',
        fl: 1,
        p: 20.2,
        rpm: 13300,
        rc: 14.5,
        price: 456,
      },
      // 52x44 e 52x47: prezzo del cilindro dai listini Malossi più 430 € stimati per l'albero
      {
        id: 'bb94',
        name: 'Malossi MHR Big Bore 94 cc',
        note: 'Alesaggio 52, corsa 44. Albero compreso, carter escluso.',
        car: 'rcone',
        p: 24.1,
        rpm: 13300,
        rc: 14,
        price: 883,
        cc: 94,
        k: 1.22,
        top: 1.05,
        alb: { name: 'Malossi corsa 44', note: 'Per il Big Bore 94 cc.', m: 1.04, max: 15200 },
      },
      {
        id: 'tr100',
        name: 'Malossi MHR Testa Rossa 100 cc',
        note: 'Alesaggio 52, corsa 47. Albero compreso, carter escluso.',
        car: 'rcone',
        p: 27.05,
        rpm: 14000,
        rc: 14,
        price: 933,
        cc: 100,
        k: 1.36,
        top: 1.1,
        alb: { name: 'Malossi corsa 47', note: 'Per il Testa Rossa 100 cc.', m: 1.04, max: 15200 },
      },
      // Voci con x: cataloghi ottopuntouno.net (otto) e lmrengines.com (lmr). Misure e prezzi dai
      // siti (dicembre 2026), prestazioni stimate.
      // Prezzo stimato dove manca a listino: carburatori, albero LMR 70 (differenza dal kit),
      // V-Force 3, Selettra 2. I 100 e 115 sommano cilindro e albero.
      {
        x: 'otto',
        id: 'r18_70',
        name: '8.1 R-18 70 cc',
        note: 'Alesaggio 47,6, corsa 39,3, luci booster.',
        car: 'fire',
        p: 21.35,
        rpm: 13700,
        rc: 14.5,
        price: 649,
      },
      {
        x: 'otto',
        id: 'r18_100',
        name: '8.1 R-18 100 cc',
        note:
          'Alesaggio 52, corsa 47, luci booster. Albero 8.1 biella 100 compreso, carter ' +
          'escluso.',
        car: 'fire',
        p: 28.4,
        rpm: 14100,
        rc: 14,
        price: 1298,
        cc: 100,
        k: 1.36,
        top: 1.1,
        alb: {
          name: '8.1 R-18 corsa 47',
          note: 'Per il 100 cc 8.1. Biella 100, inserti in tungsteno, circa 1,8 kg.',
          m: 1.05,
          max: 15600,
        },
      },
      {
        x: 'lmr',
        id: 'l70',
        name: 'LMR 70 cc 2026',
        note: 'Alesaggio 47,6, corsa 39,3, RDC 14,6:1, scarico booster.',
        car: 'cone',
        p: 21.6,
        rpm: 13700,
        rc: 14.6,
        price: 649,
      },
      {
        x: 'lmr',
        id: 'l100',
        name: 'LMR 100 cc',
        note:
          'Alesaggio 52, corsa 47, RDC 15,7:1, squish 0,6. Albero LMR biella 100 compreso, ' +
          'carter escluso.',
        car: 'rclmr',
        p: 29.1,
        rpm: 14000,
        rc: 15.7,
        price: 1362,
        cc: 100,
        k: 1.36,
        top: 1.1,
        alb: {
          name: 'LMR corsa 47',
          note: 'Per il 100 cc LMR. Biella 100, 4 inserti in tungsteno, 1740 g.',
          m: 1.05,
          max: 15600,
        },
      },
      {
        x: 'lmr',
        id: 'l115',
        name: 'LMR 115 cc',
        note: 'Alesaggio 54, corsa 50, RDC 15:1. Albero LMR biella 105 compreso, carter escluso.',
        car: 'rclmr',
        p: 31.55,
        rpm: 13500,
        rc: 15,
        cool: 3,
        price: 1377,
        cc: 115,
        k: 1.5,
        top: 1.14,
        alb: {
          name: 'LMR corsa 50',
          note: 'Per il 115 cc LMR. Biella 105, 4 inserti in tungsteno, 1800 g.',
          m: 1.05,
          max: 15600,
        },
      },
      // Runner: 172 da listino, il 210 è un vecchio kit fuori produzione con prezzo stimato
      {
        r: 1,
        per: 'runner125',
        id: 'r125',
        name: 'Originale 123,5 cc',
        note: 'Alesaggio 55, corsa 52.',
        car: 'rcar',
        ms: [55, 52],
        p: 13.5,
        rpm: 8000,
        rc: 10,
        price: 0,
        cc: 125,
        k: 1,
      },
      {
        r: 1,
        per: 'runner',
        id: 'rorig',
        name: 'Originale 176 cc',
        note: 'Alesaggio 65,6, corsa 52.',
        car: 'rcar',
        ms: [65.6, 52],
        p: 20,
        rpm: 8000,
        rc: 10,
        price: 0,
        cc: 180,
        k: 1.45,
        top: 1.12,
      },
      {
        r: 1,
        id: 'r172',
        name: 'Malossi MHR 172',
        note: 'Alluminio, alesaggio 65.',
        car: 'rcar',
        ms: [65, 52],
        p: 27.5,
        rpm: 9700,
        rc: 12.5,
        price: 403,
        cc: 180,
        k: 1.45,
        top: 1.12,
      },
      {
        r: 1,
        id: 'r210',
        name: 'Malossi MHR 210',
        note: 'Fuori produzione, trovato in un magazzino. Albero compreso.',
        car: 'rcar',
        ms: [68.5, 57],
        p: 35,
        rpm: 9500,
        rc: 12.5,
        price: 990,
        cc: 180,
        k: 1.45,
        top: 1.12,
        alb: { r: 1, name: 'Malossi corsa 57', note: 'Per il 210 cc.', m: 1.03, max: 12500 },
      },
    ],
  },
  alb: {
    label: 'Albero motore',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale', m: 1, max: 11200, price: 0 },
      { st: 1, id: 'rhq', name: 'Malossi RHQ', m: 1.02, max: 13000, price: 210 },
      {
        b: 'pol',
        id: 'ppre',
        name: 'Polini Evolution P.R.E. per 70 cc',
        note: 'Biella 85, perni da 25 mm.',
        m: 1.038,
        max: 15000,
        price: 420,
      },
      { id: 'team', name: 'Malossi MHR Team corsa', m: 1.04, max: 15200, price: 430 },
      {
        x: 'otto',
        id: 'r18',
        name: '8.1 R-18 per 70 cc',
        note: 'Corsa 39,3, biella 90, inserti in tungsteno, circa 1,6 kg.',
        m: 1.05,
        max: 15600,
        price: 649,
      },
      {
        x: 'lmr',
        id: 'l39',
        name: 'LMR a spalle piene per 70 cc',
        note: 'Corsa 39,3, biella 90, 1590 g, bilanciatura 47%.',
        m: 1.05,
        max: 15600,
        price: 413,
      },
      { r: 1, id: 'rorig', name: 'Originale', m: 1, max: 10300, price: 0 },
      { r: 1, id: 'rmhr', name: 'Malossi MHR', m: 1.03, max: 12500, price: 408 },
    ],
  },
  carb: {
    label: 'Carburatore',
    tab: 'motore',
    items: [
      { id: 'c17', name: "Dell'Orto PHVA 17,5", cap: 10, jet: 72, min: 32, price: 0 },
      { st: 1, id: 'c19', name: "Dell'Orto PHBG 19", cap: 17.5, jet: 86, min: 42, price: 90 },
      {
        b: 'pol',
        st: 1,
        id: 'cp21',
        name: 'Polini CP 21 Evolution',
        cap: 21.5,
        jet: 98,
        min: 46,
        price: 144,
      },
      { st: 1, id: 'c21', name: "Dell'Orto PHBG 21", cap: 21, jet: 98, min: 46, price: 120 },
      {
        u: 1,
        id: 'c28',
        name: "Dell'Orto VHST 28 MHR Team",
        cap: 31,
        jet: 132,
        min: 52,
        price: 310,
      },
      { u: 1, id: 'c30', name: "Dell'Orto VHSH 30", cap: 40, jet: 142, min: 54, price: 420 },
      {
        x: 'otto',
        id: 'k12',
        name: 'Alimentazione K12 con carburatore 35',
        note: 'Per i 100 cc: su un cilindro più piccolo perde potenza.',
        cap: 46,
        jet: 154,
        min: 57,
        big: 1,
        price: 369,
      },
      {
        x: 'lmr',
        id: 'l38',
        name: 'Alimentazione completa LMR con carburatore 38',
        note: 'Per i 100 e 115 cc: su un cilindro più piccolo perde potenza.',
        cap: 52,
        jet: 162,
        min: 58,
        big: 1,
        price: 407,
      },
      {
        u: 1,
        id: 'v39',
        name: "Dell'Orto VHSB 39",
        note: 'Per motori da oltre 40 CV: su un cilindro più piccolo di 100 cc perde potenza.',
        cap: 62,
        jet: 170,
        min: 60,
        big: 1,
        price: 340,
      },
      { r: 1, id: 'rorig', name: 'Originale', cap: 24, jet: 92, min: 40, price: 0 },
    ],
  },
  lam: {
    label: 'Pacco lamellare',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale', m: 1, price: 0 },
      { st: 1, id: 'carb', name: 'Lamelle in carbonio', m: 1.025, price: 45 },
      { b: 'pol', st: 1, id: 'plam', name: 'Polini maggiorato', m: 1.035, price: 68 },
      { b: 'top', id: 'tvf', name: 'Top V-Force', m: 1.045, price: 96 },
      { id: 'mhr', name: 'Malossi MHR', m: 1.055, price: 140 },
      {
        x: 'otto',
        id: 'k4',
        name: '8.1 K4 per 70 cc',
        note: 'Lamelle in carbonio da 9/9 o 9/12.',
        m: 1.065,
        max: 70,
        price: 89,
      },
      {
        x: 'otto',
        id: 'k12',
        name: '8.1 K12 per 100 cc',
        note: 'Lamelle in carbonio da 9/12 o 12/12.',
        m: 1.065,
        min: 94,
        max: 115,
        price: 89,
      },
      {
        x: 'lmr',
        id: 'vf3',
        name: 'LMR V-Force 3 con spacer',
        note: 'Spacer LMR da 6 mm, come sui motori completi LMR.',
        m: 1.065,
        price: 150,
      },
      { r: 1, id: 'rorig', name: 'Originale', m: 1, price: 0 },
      { r: 1, id: 'rlam', name: 'Malossi racing', m: 1.05, price: 110 },
    ],
  },
  mar: {
    label: 'Marmitta',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale catalizzata', m: 0.72, rpm: 7600, price: 0 },
      {
        b: 'top',
        st: 1,
        id: 'nardo',
        name: 'Top Nardò',
        note: 'La stradale più vista sotto gli Zip SP.',
        m: 0.92,
        rpm: 9100,
        price: 155,
      },
      {
        b: 'pol',
        st: 1,
        id: 'team4',
        name: 'Polini Scooter Team 4',
        m: 0.94,
        rpm: 9400,
        price: 218,
      },
      { b: 'pol', id: 'fr4', name: 'Polini For Race 4', m: 1.03, rpm: 11600, price: 270 },
      {
        b: 'pol',
        id: 'fr5',
        name: 'Polini For Race 5',
        note: 'Specifica per Zip SP.',
        m: 1.065,
        rpm: 12400,
        price: 299,
      },
      { st: 1, id: 'sport', name: 'Malossi Flip', m: 0.93, rpm: 9300, price: 170 },
      { id: 'replica', name: 'Malossi MHR Replica', m: 1.0, rpm: 11100, price: 290 },
      { id: 'team', name: 'Malossi MHR Team espansione', m: 1.09, rpm: 12900, price: 480 },
      {
        x: 'otto',
        id: 'r18',
        name: '8.1 R-18 artigianale',
        note: 'Lamiera da 0,8 mm ribattuta a mano, silenziatore in alluminio.',
        m: 1.11,
        rpm: 13400,
        price: 499,
      },
      {
        x: 'lmr',
        id: 'lsc',
        name: 'Scarico LMR versione pista',
        note: 'Specifico per 70, 100 o 115 cc.',
        m: 1.11,
        rpm: 13300,
        price: 563,
      },
      { r: 1, id: 'rorig', name: 'Originale catalizzata', m: 0.88, rpm: 8000, price: 0 },
      { r: 1, st: 1, id: 'rtec', name: 'Tecnigas RS II', m: 1, rpm: 8900, price: 230 },
      { r: 1, id: 'rmhr', name: 'Malossi MHR espansione', m: 1.09, rpm: 9900, price: 420 },
    ],
  },
  acc: {
    label: 'Accensione',
    tab: 'motore',
    items: [
      { id: 'orig', name: 'Originale', m: 1, lim: 11800, price: 0 },
      { st: 1, id: 'dig', name: 'Centralina digitale', m: 1.015, lim: 13800, price: 130 },
      { id: 'rot', name: 'MHR Team a rotore interno', m: 1.035, lim: 15600, price: 390 },
      {
        x: 'lmr',
        id: 'lsel',
        name: 'LMR/Selettra a 2 mappe',
        note: 'Rotore interno, anticipo variabile. LMR dichiara 0,7 CV in più in media.',
        m: 1.035,
        cv: 0.7,
        lim: 15600,
        price: 396,
      },
      {
        x: 'lmr',
        id: 'sel2',
        name: 'LMR Malossi Selettra 2',
        note: 'Programmabile, montata sui motori completi LMR.',
        m: 1.04,
        lim: 15600,
        price: 390,
      },
      {
        id: 'lib',
        name: 'Centralina programmabile senza limitatore',
        note: 'Arriva a 17.500 giri: a fermarti resta solo l’albero, finché regge.',
        m: 1.045,
        cv: 0.4,
        lim: 17500,
        price: 590,
      },
      { r: 1, id: 'rorig', name: 'Originale', m: 1, lim: 10300, price: 0 },
      { r: 1, st: 1, id: 'rdig', name: 'Centralina digitale', m: 1.02, lim: 12500, price: 130 },
      {
        r: 1,
        id: 'rlib',
        name: 'Centralina programmabile senza limitatore',
        note: 'Arriva a 14.500 giri: a fermarti resta solo l’albero, finché regge.',
        m: 1.035,
        lim: 14500,
        price: 480,
      },
    ],
  },
  // Lavorazioni e rinforzi: guadagni, calore e margini sono stime. m: potenza, heat: °C in più,
  // rpm: giri in più, ott: margine sulla detonazione
  ela: {
    label: 'Elaborazione',
    tab: 'motore',
    items: [
      { id: 'no', name: 'Nessuna lavorazione', m: 1, price: 0 },
      {
        st: 1,
        id: 'racc',
        name: 'Raccordatura di travasi, carter e collettore',
        m: 1.02,
        heat: 1,
        price: 160,
      },
      {
        id: 'testa',
        name: 'Raccordi e testa ricavata dal pieno',
        note: 'Camera toroidale scomponibile, squish regolare.',
        m: 1.04,
        heat: 1,
        ott: 0.4,
        price: 480,
      },
      {
        id: 'gara',
        name: 'Preparazione da gara',
        note: 'Raccordi, testa dal pieno, pistone alleggerito, carter barenato.',
        m: 1.07,
        heat: 4,
        rpm: 150,
        ott: 0.4,
        price: 980,
      },
      {
        id: 'rec',
        name: 'Preparazione da record',
        note:
          'Tutto al limite, per poche tirate. Scalda molto: vuole raffreddamento, olio e ' +
          'rinforzi all’altezza.',
        m: 1.1,
        heat: 9,
        rpm: 300,
        ott: 0.2,
        price: 2400,
      },
    ],
  },
  rin: {
    label: 'Rinforzo dell’imbiellaggio',
    tab: 'motore',
    items: [
      { id: 'no', name: 'Cuscinetti e biella di serie', giri: 0, price: 0 },
      {
        st: 1,
        id: 'c4',
        name: 'Cuscinetti C4 rinforzati',
        note: 'L’albero regge 300 giri in più.',
        giri: 300,
        price: 140,
      },
      {
        id: 'cer',
        name: 'Cuscinetti ceramici e bilanciatura dedicata',
        note: 'L’albero regge 700 giri in più.',
        giri: 700,
        price: 390,
      },
      {
        id: 'bie',
        name: 'Biella racing, spinotto alleggerito e perno saldato',
        note: 'L’albero regge 1.200 giri in più.',
        giri: 1200,
        price: 690,
      },
    ],
  },
  // Oli per la miscela. film: °C in più che il velo d'olio sopporta rispetto al minerale (stima),
  // mix: percentuale consigliata. Prodotti veri, prezzi da negozi online dove trovati, altrimenti
  // stimati
  oil: {
    label: 'Olio per la miscela',
    tab: 'carburazione',
    items: [
      {
        id: 'min',
        name: 'Olio minerale da scooter',
        note: 'Va bene per il 50 di serie e poco altro. Miscela al 3%.',
        film: 0,
        mix: 3,
        m: 1,
        price: 0,
      },
      {
        st: 1,
        id: 'msp',
        name: 'Motul Scooter Power 2T',
        note: '100% sintetico con esteri. Dal 2 al 4%, ideale 3%.',
        film: 4,
        mix: 3,
        m: 1.001,
        price: 14,
      },
      {
        st: 1,
        id: 'm71',
        name: 'Malossi 7.1 Racing Full Synt 2T',
        note: 'Sintetico, SAE 20W-30. Ideale 3%.',
        film: 5,
        mix: 3,
        m: 1.002,
        price: 18,
      },
      {
        id: 'm710',
        name: 'Motul 710 2T',
        note: '100% sintetico con esteri. Dal 2 al 4%, ideale 3%.',
        film: 6,
        mix: 3,
        m: 1.003,
        price: 17,
      },
      {
        id: 'kxt',
        name: 'Bardahl KXT Off Road 2T',
        note: '100% sintetico con formula Polar Plus, per alti regimi e uso severo. Ideale 3%.',
        film: 7.5,
        mix: 3,
        m: 1.004,
        price: 27,
      },
      {
        id: 'mtop',
        name: 'Malossi 7.1 Top Racing 2T',
        note: 'Sintetico con esteri, il migliore di Malossi. Ideale 3%.',
        film: 8.5,
        mix: 3,
        m: 1.005,
        price: 29,
      },
      {
        id: 'm800',
        name: 'Motul 800 2T Factory Line Road Racing',
        note: 'Esteri, punto di infiammabilità 274 °C. Dal 3 al 4%, ideale 3,5%.',
        film: 10,
        mix: 3.5,
        m: 1.005,
        price: 24,
      },
      {
        id: 'rav',
        name: 'Ravenol Racing Castor 2T',
        note: 'Olio di ricino ed esteri, nato per i kart 100 ad aria. Ideale 4%.',
        film: 11,
        mix: 4,
        m: 1.002,
        price: 22,
      },
      {
        id: 'a747',
        name: 'Castrol Power1 A747',
        note:
          'Ricino e sintetico, da kart e motori da corsa. Il velo che regge più calore. Ideale ' +
          '4%.',
        film: 12.5,
        mix: 4,
        m: 1.003,
        price: 26,
      },
    ],
  },
  ben: {
    label: 'Benzina',
    tab: 'carburazione',
    items: [
      { id: 'v95', name: 'Verde 95 ottani', m: 1, ott: 0, price: 0 },
      {
        st: 1,
        id: 'v100',
        name: 'Verde 100 ottani',
        note: 'Un po’ più di margine sulla compressione.',
        m: 1.004,
        ott: 0.6,
        price: 30,
      },
      {
        id: 'race',
        name: 'Benzina da corsa 102 ottani',
        note: 'Più fresca e resistente alla detonazione.',
        m: 1.018,
        ott: 1.6,
        heat: -2,
        price: 190,
      },
    ],
  },
  raf: {
    label: 'Radiatore',
    tab: 'motore',
    items: [
      { u: 1, id: 'orig', name: 'Originale', cool: 0, price: 0 },
      { u: 1, st: 1, id: 'mag', name: 'Maggiorato', cool: 6, price: 120 },
      { u: 1, id: 'race', name: 'Doppio radiatore corsa', cool: 11, price: 280 },
      { u: 1, id: 'max', name: 'Radiatore corsa grande con pompa elettrica', cool: 17, price: 460 },
    ],
  },
  var: {
    label: 'Variatore',
    tab: 'trasmissione',
    items: [
      { id: 'orig', name: 'Originale', eff: 0.78, lo: 2.35, hi: 0.98, price: 0 },
      { st: 1, id: 'multi', name: 'Malossi Multivar', eff: 0.83, lo: 2.5, hi: 0.86, price: 95 },
      { b: 'top', st: 1, id: 'tgp', name: 'Top TPR GP', eff: 0.835, lo: 2.5, hi: 0.85, price: 90 },
      {
        b: 'pol',
        st: 1,
        id: 'hs',
        name: 'Polini Hi-Speed Evolution',
        eff: 0.85,
        lo: 2.55,
        hi: 0.82,
        price: 139,
      },
      { id: 'over', name: 'Malossi MHR Overrange', eff: 0.88, lo: 2.65, hi: 0.74, price: 290 },
      {
        x: 'otto',
        id: 'hyper',
        name: '8.1 Hyper Torque',
        note: 'Semipuleggia da 105 mm e correttore da 134 mm a 13°, in ergal.',
        eff: 0.9,
        lo: 2.68,
        hi: 0.73,
        price: 518,
      },
      {
        x: 'lmr',
        id: 'lcvt',
        name: 'LMR completa per Zip SP',
        note: 'Variatore e ventolino da 110 mm, correttori da 138 mm, cinghia 760 × 19,5.',
        eff: 0.9,
        lo: 2.7,
        hi: 0.72,
        price: 642,
      },
      { r: 1, id: 'rorig', name: 'Originale', eff: 0.8, lo: 2.4, hi: 0.92, price: 0 },
      {
        r: 1,
        st: 1,
        id: 'rmul',
        name: 'Malossi Multivar 2000',
        eff: 0.85,
        lo: 2.6,
        hi: 0.82,
        price: 125,
      },
      { r: 1, id: 'rovr', name: 'Malossi Overrange', eff: 0.89, lo: 2.7, hi: 0.74, price: 310 },
    ],
  },
  fri: {
    label: 'Frizione',
    tab: 'trasmissione',
    items: [
      { id: 'orig', name: 'Originale', bite: 0.8, price: 0 },
      { st: 1, id: 'fly', name: 'Malossi Fly Clutch', bite: 0.92, price: 110 },
      { b: 'pol', st: 1, id: 'sc3', name: 'Polini Speed Clutch 3G', bite: 0.94, price: 66 },
      { b: 'top', st: 1, id: 'tfr', name: 'Top TPR GP da 107 mm', bite: 0.93, price: 67 },
      { id: 'delta', name: 'Malossi MHR Delta Clutch', bite: 1, price: 240 },
      {
        x: 'lmr',
        id: 'stc',
        name: 'Reveno STC 50 2T',
        note: 'Dal catalogo LMR.',
        bite: 1.02,
        price: 330,
      },
      { r: 1, id: 'rorig', name: 'Originale', bite: 0.85, price: 0 },
      { r: 1, id: 'rdel', name: 'Malossi Delta Clutch', bite: 1, price: 240 },
    ],
  },
  gom: {
    label: 'Gomme',
    tab: 'assetto',
    items: [
      { id: 'strada', name: 'Stradali', mu: 0.97, price: 0 },
      { st: 1, id: 'sport', name: 'Sportive mescola media', mu: 1.05, price: 120 },
      { id: 'tt', name: 'Dunlop TT', mu: 1.12, price: 210 },
      { id: 'slick', name: 'Slick da minimoto-scooter', mu: 1.2, price: 330 },
      {
        x: 'otto',
        id: 'pmt',
        name: 'PMT Slick R10 mescola M',
        note: '90/90 e 100/85-10. Vogliono pressioni alte: da 1,6 a 1,9 bar.',
        mu: 1.215,
        press: 0.3,
        price: 159,
      },
    ],
  },
  fre: {
    label: 'Freni',
    tab: 'assetto',
    items: [
      { id: 'orig', name: 'Disco 200 mm originale', br: 0.84, price: 0 },
      { st: 1, id: 'whoop', name: 'Dischi Malossi e pastiglie racing', br: 0.94, price: 130 },
      { id: 'race', name: 'Pinza corsa e doppio disco', br: 1.03, price: 360 },
      {
        x: 'otto',
        id: 'hur',
        name: '8.1 Hurricane e New Era con pompe MC-11',
        note: 'Pinze CNC a 4 pistoncini, disco anteriore da 220 mm.',
        br: 1.05,
        price: 888,
      },
    ],
  },
  forc: {
    label: 'Monobraccio anteriore',
    tab: 'assetto',
    items: [
      { id: 'orig', name: 'Originale', g: 1, price: 0 },
      { st: 1, id: 'f32', name: 'Ammortizzatore regolabile', g: 1.015, price: 160 },
      { id: 'ergal', name: 'Braccio in ergal e mono a serbatoio', g: 1.035, price: 420 },
    ],
  },
  amm: {
    label: 'Ammortizzatore posteriore',
    tab: 'assetto',
    items: [
      { id: 'orig', name: 'Originale', g: 1, price: 0 },
      { st: 1, id: 'rs1', name: 'Malossi RS1', g: 1.015, price: 150 },
      { id: 'rs24', name: 'Malossi RS24', g: 1.035, price: 390 },
    ],
  },
  // cx: resistenza all'aria rispetto allo scooter completo (stime)
  aer: {
    label: 'Aerodinamica',
    tab: 'assetto',
    items: [
      { id: 'orig', name: 'Completa, con portatarga', cx: 1, price: 0 },
      { st: 1, id: 'pulita', name: 'Senza portatarga', cx: 0.97, price: 20 },
      { id: 'gara', name: 'Tabella portanumero e fessure chiuse', cx: 0.945, price: 90 },
      {
        id: 'filante',
        name: 'Kit filante: sella bassa e manubrio stretto',
        note: 'Il pilota si raccoglie dietro lo scudo.',
        cx: 0.905,
        price: 260,
      },
      {
        id: 'record',
        name: 'Carenatura da record di velocità',
        note: 'Pilota sdraiato, ruote coperte: 5 kg in più e meno agile in curva.',
        cx: 0.74,
        ag: 0.9,
        kg: 5,
        price: 1100,
      },
    ],
  },
  peso: {
    label: 'Alleggerimento',
    tab: 'assetto',
    items: [
      { id: 'orig', name: 'Completo', kg: 85, price: 0 },
      { st: 1, id: 'medio', name: 'Senza accessori, 9 kg in meno', kg: 76, price: 90 },
      { id: 'corsa', name: 'Allestimento corsa, 17 kg in meno', kg: 68, price: 340 },
    ],
  },
  zav: {
    label: 'Zavorra anteriore',
    tab: 'assetto',
    items: [
      { id: 'no', name: 'Nessuna zavorra', kg: 0, price: 0 },
      {
        st: 1,
        id: 'z3',
        name: 'Piastra di piombo da 3 kg',
        note: 'Imbullonata davanti alla pedana.',
        kg: 3,
        price: 24,
      },
      { st: 1, id: 'z6', name: 'Piastre di piombo, 6 kg', kg: 6, price: 42 },
      {
        id: 'z10',
        name: 'Piastre di piombo, 10 kg',
        note: 'Per i motori da Trofeo.',
        kg: 10,
        price: 65,
      },
      { id: 'z15', name: 'Piastre di piombo, 15 kg', kg: 15, price: 90 },
      {
        id: 'z20',
        name: 'Piastre di tungsteno, 20 kg',
        note: 'Per i turbo: molto peso in poco spazio.',
        kg: 20,
        price: 380,
      },
    ],
  },
};

// Regolazioni
// Lavorazione delle luci, in mm asportati. best è il punto di massima resa, gain il guadagno di
// potenza in quel punto (stime).
const LUCI = {
  sc: {
    label: 'Altezza dello scarico',
    max: 2.5,
    step: 0.1,
    best: 1,
    gain: 0.022,
    tip: 'Alzarlo aumenta la fase: più giri e allungo, meno coppia in basso.',
  },
  la: {
    label: 'Larghezza dello scarico',
    max: 4,
    step: 0.1,
    best: 1.6,
    gain: 0.02,
    tip: 'Più larga respira meglio. Oltre 2,4 mm la fascia lavora male e il motore scalda.',
  },
  tr: {
    label: 'Altezza dei travasi',
    max: 1.5,
    step: 0.1,
    best: 0.6,
    gain: 0.014,
    tip: 'Va alzata insieme allo scarico, altrimenti i gas combusti rientrano.',
  },
  bo: {
    label: 'Luci booster',
    max: 2,
    step: 0.1,
    best: 0.8,
    gain: 0.008,
    tip: 'Allargano la curva e riempiono i medi regimi.',
  },
};

// Coppie di ingranaggi, dal corto al lungo. Primari a listino: di serie 14/46, Stage6 13/39, 13/37
// e 15/38, Polini e Malossi 14/39, Malossi 15/39 e 16/37.
// Secondari: di serie 15/48, Malossi 14/47; 13/48, 16/47 e 17/46 sono su misura.
const ZP = [
  [14, 46],
  [13, 39],
  [13, 37],
  [14, 39],
  [15, 39],
  [15, 38],
  [16, 37],
];

const ZS = [
  [13, 48],
  [14, 47],
  [15, 48],
  [16, 47],
  [17, 46],
];

const ADJ = {
  jet: {
    tab: 'carburazione',
    label: 'Getto del massimo',
    min: 60,
    max: 180,
    step: 1,
    u: '',
    tip: 'Comanda oltre i tre quarti di gas. Più grande = più grassa.',
  },
  pil: {
    tab: 'carburazione',
    label: 'Getto del minimo',
    min: 26,
    max: 66,
    step: 1,
    u: '',
    tip: 'Riapertura del gas e regolarità in basso.',
  },
  spi: {
    tab: 'carburazione',
    label: 'Tacca dello spillo',
    min: 1,
    max: 5,
    step: 1,
    u: 'ª',
    tip: 'Medi regimi. Alzare lo spillo arricchisce.',
  },
  mix: {
    tab: 'carburazione',
    label: 'Olio nella miscela',
    min: 1,
    max: 6,
    step: 0.5,
    u: '%',
    tip:
      'Poco olio: il pistone grippa e la biella soffre. Troppo: fuma e perde cavalli. La ' +
      'dose giusta dipende dall’olio.',
  },
  adv: {
    tab: 'carburazione',
    label: "Anticipo d'accensione",
    min: 12,
    max: 23,
    step: 0.5,
    u: '°',
    tip: 'Troppo anticipo scalda il motore e toglie allungo.',
  },
  vc: {
    tab: 'testa',
    label: 'Volume della camera di scoppio',
    min: 2.5,
    max: 26,
    step: 0.05,
    u: ' cc',
    tip: 'Meno volume = più compressione: più coppia, ma più calore e rischio di detonazione.',
  },
  sq: {
    tab: 'testa',
    label: 'Squish (spessore alla base)',
    min: 0.3,
    max: 1.6,
    step: 0.05,
    u: ' mm',
    tip:
      'Distanza fra pistone e testa. Ideale 0,6 mm: sotto 0,45 il pistone può toccare, ' +
      'sopra 0,9 il motore detona prima.',
  },
  rol: {
    tab: 'trasmissione',
    label: 'Peso dei rulli',
    min: 2.4,
    max: 10,
    step: 0.1,
    u: ' g',
    tip: 'Più leggeri = cambiata a giri più alti.',
  },
  mol: {
    tab: 'trasmissione',
    label: 'Molla di contrasto',
    min: 0,
    max: 2,
    step: 1,
    names: ['Bianca, morbida', 'Gialla, media', 'Rossa, dura'],
    tip: 'Più dura = più giri e scalata più pronta, con più attrito.',
  },
  cl: {
    tab: 'trasmissione',
    label: 'Stacco della frizione',
    min: 3500,
    max: 11500,
    step: 100,
    u: ' giri',
    tip: 'Ideale poco sotto il regime di potenza massima.',
  },
  zp: {
    tab: 'trasmissione',
    label: 'Ingranaggi primari',
    min: 0,
    max: 6,
    step: 1,
    names: ZP.map(z => z.join('/')),
    tip: 'Pignone/corona. Verso destra si allunga: meno spunto, più velocità.',
  },
  zs: {
    tab: 'trasmissione',
    label: 'Ingranaggi secondari',
    min: 0,
    max: 4,
    step: 1,
    names: ZS.map(z => z.join('/')),
    tip: 'Si moltiplicano con i primari. Verso destra si allunga.',
  },
  fp: {
    tab: 'assetto',
    label: 'Precarico anteriore',
    min: 0,
    max: 10,
    step: 1,
    u: '',
    tip: 'Sostegno in staccata.',
  },
  fd: {
    tab: 'assetto',
    label: 'Idraulica anteriore',
    min: 0,
    max: 10,
    step: 1,
    u: '',
    tip: 'Le piste sconnesse vogliono meno freno idraulico.',
  },
  rp: {
    tab: 'assetto',
    label: 'Precarico posteriore',
    min: 0,
    max: 10,
    step: 1,
    u: '',
    tip: 'Trazione in uscita di curva.',
  },
  rd: {
    tab: 'assetto',
    label: 'Idraulica posteriore',
    min: 0,
    max: 10,
    step: 1,
    u: '',
    tip: 'Controlla il pompaggio sul gas.',
  },
  alt: {
    tab: 'assetto',
    label: 'Altezza posteriore',
    min: -10,
    max: 20,
    step: 1,
    u: ' mm',
    tip: 'Alta = agile, bassa = stabile.',
  },
  pf: {
    tab: 'assetto',
    label: 'Pressione anteriore',
    min: 0.8,
    max: 2,
    step: 0.05,
    u: ' bar',
    tip: "Con l'asfalto caldo serve partire più bassi.",
  },
  pr: {
    tab: 'assetto',
    label: 'Pressione posteriore',
    min: 0.8,
    max: 2,
    step: 0.05,
    u: ' bar',
    tip: "Con l'asfalto caldo serve partire più bassi.",
  },
  bb: {
    tab: 'assetto',
    label: 'Ripartizione frenata',
    min: 50,
    max: 90,
    step: 1,
    u: '% ant.',
    tip: 'Troppo davanti chiude lo sterzo in ingresso.',
  },
};

const LIVERIES = [
  { name: 'Ufficiale 1997', c: ['#ff3b12', '#ff9d1c', '#b9e51e'] },
  { name: 'Rosso corsa', c: ['#e1121b', '#ffffff', '#111111'] },
  { name: 'Nero e oro', c: ['#141414', '#d9a520', '#141414'] },
  { name: 'Bianco Luna', c: ['#f4f4f0', '#f4f4f0', '#3a3d42'] },
  { name: 'Azzurro e giallo', c: ['#0b57d0', '#ffd400', '#0b57d0'] },
  { name: 'Viola 90', c: ['#7a1fd1', '#21d0c3', '#111111'] },
  // solo Zip, livree complete dei team (js/team.js)
  { name: 'Team Beep Beep', c: ['#0f5f55', '#fff0d2', '#ff7a1a'], l: 1 },
  { name: 'Training RR', c: ['#c8141d', '#ffffff', '#16181c'], l: 2 },
  { name: 'Team Tromba', c: ['#41178a', '#ffc52b', '#17101f'], l: 3 },
  { name: 'Team Lupo', c: ['#26313e', '#e4ebf1', '#1f9bff'], l: 4 },
];

;
// Maxiscooter 4 tempi: SH 300, TMAX 500 a carburatori e TMAX 560. Catalogo, motore, turbo.
// Dati di serie da schede Honda e Yamaha. Potenze alla ruota, prestazioni dei ricambi e pressioni
// sono stime.
// SH 300 tarato sulla prova inSella: 21,3 CV alla ruota, 132,8 km/h, 0-400 m in 17,8 s.
// Prezzi veri dove trovati (dicembre 2026): cilindro Pinasco 340, Malossi 560, variatori e frizioni
// Malossi e Polini, J.Costa, cinghia e frizione Polini per SH, scarichi Akrapovic e Termignoni, kit
// turbo e MaxxECU di FD Motoracing per TMAX 560. Gli altri sono stimati.
Object.assign(MODELLI, {
  sh300: {
    fam: 'sh',
    n: 'Honda SH 300i',
    price: 5490,
    cc: 279,
    dk: 0,
    cx: 1.09,
    wl: 1.2,
    gr: 0.99,
    ag: 0.9,
    st: 1.12,
    br: 1.02,
    ci: 1.82,
    d:
      'Monocilindrico 4 tempi, 25 CV al motore, ruote da 16. Con cilindro, bielle e turbo ' +
      'grande va ben oltre i 90 CV.',
    c: ['#5a5f66', '#e9ebec', '#1d1f22'],
  },
  tmax500: {
    fam: 't1',
    n: 'Yamaha TMAX 500 prima serie',
    price: 2300,
    cc: 499,
    dk: 0,
    cx: 1.07,
    wl: 1.5,
    gr: 1.05,
    ag: 0.84,
    st: 1.2,
    br: 1.0,
    ci: 1.75,
    d:
      'Quello del 2001, bicilindrico a carburatori da 40 CV al motore. Usato. La base ' +
      'storica delle elaborazioni.',
    c: ['#dba400', '#c9ccd0', '#1b1c1f'],
  },
  tmax560: {
    fam: 't5',
    n: 'Yamaha TMAX 560',
    price: 13499,
    cc: 562,
    dk: 0,
    cx: 1.05,
    wl: 1.52,
    gr: 1.1,
    ag: 0.88,
    st: 1.2,
    br: 1.15,
    ci: 1.77,
    d: 'Ultima generazione, a iniezione: 48 CV al motore, freni e telaio da moto.',
    c: ['#e4e7e9', '#8d9399', '#17181b'],
  },
});

const F4 = ['sh', 't1', 't5'];
const TM = ['t1', 't5'];
const famiglia = m => (m === 'runner' || m === 'runner125' ? 'r' : MODELLI[m]?.fam || 'z');
const is4 = m => !!MODELLI[m]?.fam;
// categorie solo 2 tempi o solo 4 tempi
const nelCat = (d, m) => d.t4 === undefined || d.t4 === is4(m);

for (const k of ['car', 'lam', 'alb']) {
  PARTS[k].t4 = false;
}

{
  const add = (k, f, L) => PARTS[k].items.push(...L.map(i => ({ f, ...i })));
  Object.assign(PARTS, {
    cam: {
      label: 'Alberi a camme',
      tab: 'motore',
      t4: true,
      items: [{ id: 'no', name: 'Originali', m: 1, price: 0 }],
    },
    tur: {
      label: 'Kit turbo',
      tab: 'turbo',
      t4: true,
      items: [{ id: 'no', name: 'Nessun turbo, aspirato', bar: 0, price: 0 }],
    },
    ic: {
      label: 'Raffreddamento dell’aria',
      tab: 'turbo',
      t4: true,
      items: [{ id: 'no', name: 'Intercooler del kit', e: 0.72, price: 0 }],
    },
    // Trasmissione dei maxi. e: rendimento, h: rapporto più lungo a variatore aperto, l: rapporto
    // più corto in partenza, cv: potenza che regge senza slittare, k: quanto aiuta la frizione, pr:
    // presa in partenza, cool: gradi in meno
    rul: {
      label: 'Rulli e cursori',
      tab: 'trasmissione',
      t4: true,
      items: [{ id: 'no', name: 'Rulli del variatore', e: 1, h: 1, price: 0 }],
    },
    cin: {
      label: 'Cinghia',
      tab: 'trasmissione',
      t4: true,
      items: [{ id: 'no', name: 'Originale', e: 1, cv: { sh: 42, t1: 72, t5: 78 }, price: 0 }],
    },
    cor: {
      label: 'Correttore di coppia e puleggia condotta',
      tab: 'trasmissione',
      t4: true,
      items: [{ id: 'no', name: 'Originali', e: 1, l: 1, h: 1, price: 0 }],
    },
    cpa: {
      label: 'Campana e raffreddamento della frizione',
      tab: 'trasmissione',
      t4: true,
      items: [{ id: 'no', name: 'Originale', k: 1, pr: 1, price: 0 }],
    },
    rid: {
      label: 'Riduttore finale',
      tab: 'trasmissione',
      t4: true,
      items: [{ id: 'no', name: 'Originale, con olio di serie', e: 1, price: 0 }],
    },
  });

  for (const k of ['cam', 'tur', 'ic', 'rul', 'cin', 'cor', 'cpa', 'rid']) {
    PARTS[k].items[0].f = F4;
  }

  add('car', F4, [{ id: 'c4', name: 'Originale', m: 1, price: 0 }]);
  add(
    'cil',
    ['sh'],
    [
      {
        id: 'sh279',
        name: 'Originale 279 cc',
        note: 'Alesaggio 72, corsa 68,5.',
        ms: [72, 68.5],
        n: 1,
        cc: 300,
        p: 21.5,
        rpm: 7500,
        rc: 10.5,
        max: 9400,
        bar: 0,
        price: 0,
      },
      {
        id: 'sh279f',
        name: '279 cc con pistone forgiato',
        note: 'Regge più pressione.',
        ms: [72, 68.5],
        n: 1,
        cc: 300,
        p: 22.2,
        rpm: 7600,
        rc: 11,
        max: 9600,
        bar: 0.35,
        price: 390,
      },
      {
        st: 1,
        id: 'sh340',
        name: 'Pinasco 340 cc',
        note: 'Alluminio, alesaggio 79, corsa originale.',
        ms: [79, 68.5],
        n: 1,
        cc: 300,
        p: 25.6,
        rpm: 7400,
        rc: 11,
        max: 9200,
        bar: 0.1,
        price: 347,
      },
      {
        id: 'sh340t',
        name: '340 cc forgiato a bassa compressione',
        note: 'Fatto per il turbo.',
        ms: [79, 68.5],
        n: 1,
        cc: 300,
        p: 24.6,
        rpm: 7400,
        rc: 9,
        max: 9400,
        bar: 0.55,
        price: 690,
      },
      {
        id: 'sh363',
        name: '363 cc corsa lunga da record',
        note: 'Alesaggio 79, corsa 74: albero, cilindro rinforzato e pistone forgiato.',
        ms: [79, 74],
        n: 1,
        cc: 300,
        p: 27.2,
        rpm: 7400,
        rc: 9.2,
        max: 9400,
        bar: 0.8,
        price: 1690,
      },
    ],
  );
  add(
    'cil',
    ['t1'],
    [
      {
        id: 't499',
        name: 'Originale 499 cc',
        note: 'Due cilindri, alesaggio 66, corsa 73.',
        ms: [66, 73],
        n: 2,
        cc: 500,
        p: 34.5,
        rpm: 7000,
        rc: 11,
        max: 8700,
        bar: 0,
        price: 0,
      },
      {
        st: 1,
        id: 't560',
        name: 'Malossi Super T-Max 560',
        note:
          'Alesaggio 70, corsa 73. A listino per i 500 dal 2004: qui va anche sulla prima ' +
          'serie.',
        ms: [70, 73],
        n: 2,
        cc: 560,
        p: 39.7,
        rpm: 7200,
        rc: 12,
        max: 9000,
        bar: 0.1,
        price: 735,
      },
      {
        id: 't560t',
        name: '560 cc con pistoni forgiati per turbo',
        note: 'Bassa compressione, prigionieri maggiorati.',
        ms: [70, 73],
        n: 2,
        cc: 560,
        p: 38,
        rpm: 7200,
        rc: 9.2,
        max: 9200,
        bar: 0.6,
        price: 1290,
      },
    ],
  );
  add(
    'cil',
    ['t5'],
    [
      {
        id: 't562',
        name: 'Originale 562 cc',
        note: 'Due cilindri, alesaggio 70, corsa 73.',
        ms: [70, 73],
        n: 2,
        cc: 560,
        p: 41,
        rpm: 7100,
        rc: 10.9,
        max: 8900,
        bar: 0,
        price: 0,
      },
      {
        id: 't562f',
        name: '562 cc con pistoni forgiati',
        note: 'Più compressione, per motori aspirati spinti.',
        ms: [70, 73],
        n: 2,
        cc: 560,
        p: 43,
        rpm: 7300,
        rc: 12.2,
        max: 9300,
        bar: 0.3,
        price: 980,
      },
      {
        id: 't595',
        name: 'Maggiorato 595 cc',
        note: 'Alesaggio 72, corsa 73.',
        ms: [72, 73],
        n: 2,
        cc: 560,
        p: 45.5,
        rpm: 7300,
        rc: 11.8,
        max: 9200,
        bar: 0.2,
        price: 1490,
      },
      {
        id: 't562t',
        name: '562 cc forgiato a bassa compressione',
        note: 'Fatto per il turbo, con prigionieri maggiorati.',
        ms: [70, 73],
        n: 2,
        cc: 560,
        p: 40,
        rpm: 7200,
        rc: 9,
        max: 9400,
        bar: 0.7,
        price: 1190,
      },
    ],
  );
  add('cam', F4, [
    {
      st: 1,
      id: 'sport',
      name: 'Camme sportive',
      note: 'Più alzata, minimo ancora regolare.',
      m: 1.04,
      rpm: 200,
      price: 290,
    },
    {
      id: 'gara',
      name: 'Camme da corsa con molle rinforzate',
      note: 'Spostano la potenza in alto e reggono 500 giri in più.',
      m: 1.085,
      rpm: 500,
      giri: 500,
      price: 560,
    },
  ]);
  add('ela', F4, [
    { id: 'n4', name: 'Nessuna lavorazione', m: 1, price: 0 },
    { st: 1, id: 'r4', name: 'Lucidatura dei condotti', m: 1.025, heat: 1, price: 220 },
    {
      id: 'v4',
      name: 'Testa lavorata e valvole maggiorate',
      m: 1.06,
      rpm: 150,
      heat: 2,
      ott: 0.2,
      price: 720,
    },
    {
      id: 'g4',
      name: 'Preparazione da gara',
      note: 'Testa al banco di flusso, sedi rifatte, motore bilanciato.',
      m: 1.1,
      rpm: 300,
      heat: 4,
      ott: 0.4,
      price: 1650,
    },
  ]);
  add('rin', F4, [
    {
      id: 'b0',
      name: 'Bielle e viti di serie',
      note: 'Reggono circa 0,55 bar di turbo.',
      giri: 0,
      bar: 0.55,
      price: 0,
    },
    {
      st: 1,
      id: 'b1',
      name: 'Viti biella e prigionieri rinforzati',
      note: 'Fino a circa 0,8 bar.',
      giri: 250,
      bar: 0.8,
      price: 180,
    },
    {
      id: 'b2',
      name: 'Bielle forgiate',
      note: 'Fino a circa 1,2 bar.',
      giri: 700,
      bar: 1.2,
      price: 690,
    },
    {
      id: 'b3',
      name: 'Bielle in acciaio al cromo e albero bilanciato',
      note: 'Fino a circa 1,8 bar.',
      giri: 1200,
      bar: 1.8,
      price: 1450,
    },
  ]);
  add(
    'carb',
    ['sh'],
    [
      { id: 'i0', name: 'Iniezione originale', cap: 31, price: 0 },
      { st: 1, id: 'i1', name: 'Iniettore maggiorato', cap: 48, price: 140 },
      { id: 'i2', name: 'Corpo farfallato, iniettore e pompa maggiorati', cap: 95, price: 520 },
      {
        id: 'i3',
        name: 'Doppio iniettore e pompa ad alta portata',
        note: 'Per il turbo oltre 1,2 bar.',
        cap: 150,
        price: 890,
      },
    ],
  );
  add(
    'carb',
    ['t1'],
    [
      { id: 'k0', name: 'Due carburatori originali', cap: 47, price: 0 },
      { st: 1, id: 'k1', name: 'Kit getti e filtri racing', cap: 58, m: 1.015, price: 110 },
      { id: 'k2', name: 'Coppia di carburatori a valvola piatta', cap: 76, m: 1.03, price: 790 },
      {
        id: 'k3',
        name: 'Carburatori pressurizzati per turbo',
        note: 'Con pompa e regolatore di pressione della benzina.',
        cap: 185,
        price: 980,
      },
    ],
  );
  add(
    'carb',
    ['t5'],
    [
      { id: 'j0', name: 'Iniezione originale', cap: 62, price: 0 },
      { st: 1, id: 'j1', name: 'Iniettori maggiorati', cap: 98, price: 260 },
      { id: 'j2', name: 'Iniettori grandi e pompa benzina maggiorata FD', cap: 215, price: 640 },
    ],
  );
  add(
    'mar',
    ['sh'],
    [
      { id: 's0', name: 'Originale catalizzata', m: 1, rpm: 0, price: 0 },
      { st: 1, id: 's1', name: 'Terminale sportivo', m: 1.03, rpm: 100, price: 290 },
      { id: 's2', name: 'Scarico completo da pista', m: 1.065, rpm: 200, price: 560 },
    ],
  );
  add(
    'mar',
    ['t1'],
    [
      { id: 'u0', name: 'Originale', m: 1, rpm: 0, price: 0 },
      { st: 1, id: 'u1', name: 'Terminale sportivo', m: 1.03, rpm: 100, price: 340 },
      { id: 'u2', name: 'Scarico completo 2 in 1 da pista', m: 1.075, rpm: 250, price: 790 },
    ],
  );
  add(
    'mar',
    ['t5'],
    [
      { id: 'x0', name: 'Originale catalizzata', m: 1, rpm: 0, price: 0 },
      { st: 1, id: 'x1', name: 'Termignoni completo in titanio', m: 1.045, rpm: 150, price: 896 },
      { id: 'x2', name: 'Akrapovič Racing Line in titanio', m: 1.075, rpm: 250, price: 1749 },
    ],
  );
  add(
    'acc',
    ['sh', 't5'],
    [
      { id: 'e0', name: 'Centralina originale', m: 1, lim: 8900, price: 0 },
      { st: 1, id: 'e1', name: 'Modulo aggiuntivo per la mappa', m: 1.02, lim: 9200, price: 260 },
      {
        id: 'e2',
        name: 'MaxxECU Street programmabile',
        note: 'Mappe libere per aspirato e turbo.',
        m: 1.035,
        lim: 10800,
        prog: 1,
        price: 1950,
      },
    ],
  );
  add(
    'acc',
    ['t1'],
    [
      { id: 'a0', name: 'Accensione originale', m: 1, lim: 8500, price: 0 },
      { st: 1, id: 'a1', name: 'Centralina senza limitatore', m: 1.015, lim: 9800, price: 230 },
      {
        id: 'a2',
        name: 'Accensione programmabile con sensore di pressione',
        note: 'Toglie anticipo quando il turbo spinge.',
        m: 1.03,
        lim: 10800,
        prog: 1,
        price: 690,
      },
    ],
  );
  add('raf', F4, [
    { id: 'w0', name: 'Originale', cool: 0, price: 0 },
    { st: 1, id: 'w1', name: 'Radiatore maggiorato', cool: 7, price: 260 },
    { id: 'w2', name: 'Radiatore da corsa e radiatore dell’olio', cool: 14, price: 620 },
    { id: 'w3', name: 'Radiatore da corsa, olio e pompa elettrica', cool: 20, price: 980 },
  ]);
  add(
    'var',
    ['sh'],
    [
      { id: 'v0', name: 'Originale', eff: 0.855, lo: 1.98, hi: 0.665, price: 0 },
      {
        st: 1,
        b: 'pol',
        id: 'v3',
        name: 'Polini Hi-Speed',
        note: 'Con semipuleggia e rulli 23 × 18.',
        eff: 0.86,
        lo: 2.36,
        hi: 0.66,
        price: 158,
      },
      {
        st: 1,
        id: 'v1',
        name: 'Malossi Multivar 2000 MHR',
        eff: 0.866,
        lo: 2.34,
        hi: 0.65,
        price: 171,
      },
      {
        st: 1,
        id: 'v4',
        name: 'J.Costa PRO',
        note: 'A massette trasversali: molto pronto in ripresa.',
        eff: 0.878,
        lo: 2.45,
        hi: 0.645,
        price: 299,
      },
      {
        id: 'v2',
        name: 'Malossi completo: variatore, cinghia, semipuleggia',
        eff: 0.888,
        lo: 2.42,
        hi: 0.63,
        price: 449,
      },
      {
        id: 'v5',
        name: 'Variatore da gara in ergal ricavato dal pieno',
        note: 'Piste più lunghe e semipuleggia ventilata.',
        eff: 0.898,
        lo: 2.55,
        hi: 0.61,
        price: 690,
      },
    ],
  );
  add('var', TM, [
    { id: 'q0', name: 'Originale', eff: 0.84, lo: 2.04, hi: 0.76, price: 0 },
    {
      st: 1,
      id: 'q1',
      name: 'Malossi Multivar MHR Next',
      eff: 0.87,
      lo: 2.12,
      hi: 0.73,
      price: 212,
    },
    {
      st: 1,
      id: 'q4',
      name: 'J.Costa PRO',
      note: 'A massette trasversali.',
      eff: 0.88,
      lo: 2.2,
      hi: 0.72,
      price: 327,
    },
    {
      b: 'pol',
      id: 'q2',
      name: 'Polini Hi-Speed Evolution',
      eff: 0.885,
      lo: 2.18,
      hi: 0.71,
      price: 375,
    },
    { id: 'q5', name: 'J.Costa XRP', eff: 0.892, lo: 2.24, hi: 0.685, price: 458 },
    { id: 'q3', name: 'Malossi Over Range MHR Next', eff: 0.9, lo: 2.25, hi: 0.66, price: 497 },
  ]);
  add(
    'fri',
    ['sh'],
    [
      { id: 'f0', name: 'Originale', bite: 0.76, cv: 36, price: 0 },
      { st: 1, id: 'f1', name: 'Molle Malossi rinforzate', bite: 0.89, cv: 42, price: 25 },
      {
        st: 1,
        b: 'pol',
        id: 'f3',
        name: 'Polini Maxi Speed Clutch 3G',
        note: 'Tre masse, stacco regolabile, 135 mm.',
        bite: 0.94,
        cv: 60,
        price: 96,
      },
      { st: 1, id: 'f4', name: 'Malossi Maxi Fly Clutch', bite: 0.93, cv: 56, price: 119 },
      { id: 'f2', name: 'Malossi Maxi Delta Clutch', bite: 0.97, cv: 75, price: 159 },
      {
        id: 'f5',
        name: 'Frizione da gara in materiale sinterizzato',
        note: 'Per i turbo sopra i 70 CV.',
        bite: 1,
        cv: 125,
        price: 390,
      },
    ],
  );
  add('fri', TM, [
    { id: 'g0', name: 'Originale a dischi', bite: 0.86, cv: 56, price: 0 },
    { st: 1, b: 'pol', id: 'g1', name: 'Dischi frizione Polini', bite: 0.93, cv: 85, price: 117 },
    { id: 'g3', name: 'J.Costa per TMAX', bite: 0.96, cv: 110, price: 384 },
    {
      id: 'g2',
      name: 'Frizione rinforzata per turbo',
      note: 'Dischi, molle e campana in acciaio.',
      bite: 1,
      cv: 170,
      price: 520,
    },
  ]);
  add('rul', F4, [
    {
      st: 1,
      id: 'r1',
      name: 'Rulli tecnici antiusura',
      note: 'Scorrono meglio e non si spianano.',
      e: 1.004,
      h: 1,
      price: 32,
    },
    {
      st: 1,
      id: 'r2',
      name: 'Cursori sagomati',
      note: 'Al posto dei rulli: aprono di più il variatore.',
      e: 1.007,
      h: 0.965,
      price: 58,
    },
    { id: 'r3', name: 'Cursori da gara con guide in teflon', e: 1.012, h: 0.95, price: 115 },
  ]);
  add(
    'cin',
    ['sh'],
    [
      {
        st: 1,
        b: 'pol',
        id: 'c1',
        name: 'Polini Aramid',
        note: 'Rinforzata in fibra aramidica.',
        e: 1.005,
        cv: 64,
        price: 128,
      },
      { st: 1, id: 'c2', name: 'Malossi X Kevlar', e: 1.008, cv: 72, price: 139 },
      {
        id: 'c3',
        name: 'Cinghia da gara in kevlar e carbonio',
        note: 'Dentata sui due lati, per i turbo.',
        e: 1.013,
        cv: 130,
        price: 245,
      },
    ],
  );
  add('cin', TM, [
    { st: 1, id: 'k1', name: 'Malossi X Kevlar', e: 1.006, cv: 115, price: 169 },
    {
      id: 'k2',
      name: 'Cinghia da gara in kevlar e carbonio',
      note: 'Per i turbo.',
      e: 1.012,
      cv: 190,
      price: 290,
    },
  ]);
  add('cor', F4, [
    {
      st: 1,
      id: 'o1',
      name: 'Piattello reggimolla su cuscinetto',
      note: 'La molla non si torce: cambiata più regolare.',
      e: 1.005,
      l: 1,
      h: 1,
      price: 45,
    },
    {
      st: 1,
      id: 'o2',
      name: 'Correttore di coppia sportivo',
      note: 'Scala prima e riprende più forte.',
      e: 1.008,
      l: 1.035,
      h: 1,
      price: 185,
    },
    {
      id: 'o3',
      name: 'Correttore e puleggia condotta da gara',
      note: 'Rampe regolabili e corsa più lunga.',
      e: 1.014,
      l: 1.06,
      h: 0.955,
      price: 420,
    },
  ]);
  add(
    'cpa',
    ['sh'],
    [
      {
        st: 1,
        b: 'pol',
        id: 'p1',
        name: 'Polini Evolution, 135 mm',
        note: '934 grammi: più leggera, sale prima di giri.',
        k: 1.05,
        pr: 1.03,
        price: 75,
      },
      {
        st: 1,
        id: 'p2',
        name: 'Malossi Maxi Wing Clutch Bell, 135 mm',
        note: 'Alettata ed equilibrata.',
        k: 1.1,
        pr: 1.035,
        cool: 1,
        price: 89,
      },
      {
        id: 'p3',
        name: 'Campana da gara ventilata con carter aperto',
        k: 1.18,
        pr: 1.06,
        cool: 2,
        price: 210,
      },
    ],
  );
  add('cpa', TM, [
    { st: 1, id: 'w1', name: 'Campana alleggerita', k: 1.06, pr: 1.03, price: 165 },
    {
      id: 'w2',
      name: 'Campana in acciaio e olio frizione maggiorato',
      k: 1.15,
      pr: 1.05,
      cool: 2,
      price: 340,
    },
  ]);
  add('rid', F4, [
    {
      st: 1,
      id: 'd1',
      name: 'Olio trasmissione da corsa e cuscinetti di qualità',
      e: 1.004,
      price: 55,
    },
    { id: 'd2', name: 'Cuscinetti ceramici e ingranaggi lappati', e: 1.01, price: 380 },
    {
      id: 'd3',
      name: 'Ingranaggi da gara a denti dritti',
      note: 'Meno attrito, fischiano.',
      e: 1.016,
      price: 640,
    },
  ]);
  add('gom', F4, [
    { id: 'm0', name: 'Stradali di serie', mu: 0.98, price: 0 },
    { st: 1, id: 'm1', name: 'Sportive a doppia mescola', mu: 1.07, price: 260 },
    { id: 'm2', name: 'Racing stradali', mu: 1.15, price: 340 },
    { id: 'm3', name: 'Slick', mu: 1.24, price: 480 },
  ]);
  add('fre', F4, [
    { id: 'd0', name: 'Originali', br: 0.95, price: 0 },
    { st: 1, id: 'd1', name: 'Pastiglie racing e tubi in treccia', br: 1.03, price: 190 },
    { id: 'd2', name: 'Dischi flottanti e pinze radiali', br: 1.12, price: 980 },
  ]);
  add('forc', F4, [
    { id: 'h0', name: 'Forcella originale', g: 1, price: 0 },
    { st: 1, id: 'h1', name: 'Molle progressive e olio', g: 1.012, price: 170 },
    { id: 'h2', name: 'Cartucce regolabili', g: 1.03, price: 790 },
  ]);
  add('amm', F4, [
    { id: 'o0', name: 'Originale', g: 1, price: 0 },
    { st: 1, id: 'o1', name: 'Ammortizzatori sportivi regolabili', g: 1.015, price: 292 },
    { id: 'o2', name: 'Racing con serbatoio separato', g: 1.035, price: 890 },
  ]);
  add(
    'peso',
    ['sh'],
    [
      { id: 'p0', name: 'Completo', kg: 167, price: 0 },
      { st: 1, id: 'p1', name: 'Senza accessori, 9 kg in meno', kg: 158, price: 120 },
      { id: 'p2', name: 'Allestimento corsa, 24 kg in meno', kg: 143, price: 890 },
    ],
  );
  add(
    'peso',
    ['t1'],
    [
      { id: 'l0', name: 'Completo', kg: 214, price: 0 },
      { st: 1, id: 'l1', name: 'Senza accessori, 12 kg in meno', kg: 202, price: 140 },
      { id: 'l2', name: 'Allestimento corsa, 34 kg in meno', kg: 180, price: 1300 },
    ],
  );
  add(
    'peso',
    ['t5'],
    [
      { id: 'n0', name: 'Completo', kg: 216, price: 0 },
      { st: 1, id: 'n1', name: 'Senza accessori, 11 kg in meno', kg: 205, price: 150 },
      { id: 'n2', name: 'Allestimento corsa, 33 kg in meno', kg: 183, price: 1600 },
    ],
  );
  add('oil', F4, [
    { id: 'y0', name: 'Olio motore di serie 10W-40', film: 0, m: 1, price: 0 },
    { st: 1, id: 'y1', name: 'Sintetico con esteri 5W-40', film: 5, m: 1.003, price: 48 },
    {
      id: 'y2',
      name: 'Motul 300V Factory Line 10W-40',
      note: 'Esteri, da competizione.',
      film: 10,
      m: 1.008,
      price: 72,
    },
    {
      id: 'y3',
      name: 'Motul 300V Factory Line 15W-50',
      note: 'Più denso: per il turbo e i tiri lunghi.',
      film: 14,
      m: 1.004,
      price: 74,
    },
  ]);
  // bar: pressione massima, def: quella consigliata, on e pieno: giri a cui comincia a spingere e a
  // cui è a regime
  // cap: CV alla ruota coperti da iniettori e pompa del kit, sc: guadagno del collettore di scarico
  add(
    'tur',
    ['sh'],
    [
      {
        id: 'fs1',
        name: 'FD Motoracing turbo per SH 300',
        note: 'Turbina piccola, collettore, intercooler, iniettore e pompa.',
        bar: 0.9,
        def: 0.55,
        on: 3000,
        pieno: 4900,
        kg: 9,
        cap: 62,
        sc: 1.05,
        price: 5500,
      },
      {
        id: 'fs2',
        name: 'Turbo SH 300 maggiorato con MaxxECU',
        note: 'Turbina più grande, iniettori e centralina compresi.',
        bar: 1.5,
        def: 1,
        on: 3700,
        pieno: 5900,
        kg: 11,
        cap: 105,
        sc: 1.06,
        ecu: 1,
        price: 8900,
      },
      {
        id: 'fs3',
        name: 'Turbina da record per SH 300',
        note: 'Per il 363 corsa lunga con bielle in acciaio al cromo. Spinge tardi, poi strappa.',
        bar: 2.1,
        def: 1.7,
        on: 4400,
        pieno: 6500,
        kg: 12,
        cap: 150,
        sc: 1.07,
        ecu: 1,
        price: 11900,
      },
    ],
  );
  add(
    'tur',
    ['t1'],
    [
      {
        id: 'ft1',
        name: 'FD Motoracing turbo per T-MAX 500',
        note: 'Con carburatori pressurizzati. Turbina piccola, pronta in basso.',
        bar: 0.9,
        def: 0.5,
        on: 2800,
        pieno: 4700,
        kg: 12,
        cap: 95,
        sc: 1.04,
        price: 6500,
      },
      {
        id: 'ft2',
        name: 'Turbo T-MAX 500 maggiorato',
        note: 'Turbina grande, carburatori pressurizzati e accensione programmabile compresi.',
        bar: 1.6,
        def: 1,
        on: 3700,
        pieno: 5900,
        kg: 14,
        cap: 185,
        sc: 1.05,
        ecu: 1,
        price: 9400,
      },
    ],
  );
  add(
    'tur',
    ['t5'],
    [
      {
        id: 'fx1',
        name: 'FD Motoracing turbo senza elettronica',
        note: 'Turbina piccola, iniettori compresi. Centralina a parte.',
        bar: 0.9,
        def: 0.5,
        on: 2800,
        pieno: 4600,
        kg: 12,
        cap: 105,
        sc: 1.04,
        price: 6500,
      },
      {
        id: 'fx2',
        name: 'FD Motoracing turbo con MaxxECU Street',
        note: 'Il kit completo.',
        bar: 1.2,
        def: 0.8,
        on: 3100,
        pieno: 5000,
        kg: 12,
        cap: 145,
        sc: 1.04,
        ecu: 1,
        price: 9500,
      },
      {
        id: 'fx3',
        name: 'Turbina grande da record',
        note: 'Più ritardo, molta più aria.',
        bar: 1.9,
        def: 1.4,
        on: 4100,
        pieno: 6200,
        kg: 15,
        cap: 215,
        sc: 1.05,
        ecu: 1,
        price: 13500,
      },
    ],
  );
  add('ic', F4, [
    { id: 'z1', name: 'Intercooler frontale maggiorato', e: 0.86, cool: 2, price: 420 },
    {
      id: 'z2',
      name: 'Intercooler e iniezione di acqua e metanolo',
      note: 'Raffredda l’aria e allontana la detonazione.',
      e: 0.93,
      ott: 1.2,
      cool: 4,
      price: 1150,
    },
  ]);
}

// Ingranaggi per famiglia: denti stimati, rapporti totali vicini a quelli veri
const ZPF = {
  z: ZP,
  r: ZP,
  sh: [
    [15, 52],
    [16, 51],
    [17, 50],
    [18, 49],
    [19, 48],
    [20, 47],
    [21, 46],
  ],
};

const ZSF = {
  z: ZS,
  r: ZS,
  sh: [
    [16, 50],
    [17, 49],
    [18, 48],
    [19, 47],
    [20, 46],
  ],
};

ZPF.t1 = ZPF.t5 = [
  [22, 52],
  [23, 51],
  [24, 50],
  [25, 49],
  [26, 48],
  [27, 47],
  [28, 46],
];

ZSF.t1 = ZSF.t5 = [
  [17, 49],
  [18, 48],
  [19, 47],
  [20, 46],
  [21, 45],
];

// Regolazioni che cambiano nome o campo sui 4 tempi. no: non esiste
ADJ.bst = {
  tab: 'turbo',
  label: 'Pressione del turbo',
  min: 0,
  max: 2.1,
  step: 0.05,
  u: ' bar',
  tip:
    'La wastegate apre qui. Più pressione = più coppia, ma servono alimentazione, bielle ' +
    'e benzina antidetonante all’altezza. Con la centralina programmabile la mappa segue ' +
    'da sola, sui carburatori cambia i getti a mano.',
};

const INI = {
  jet: {
    label: 'Benzina in alto',
    u: '%',
    min: 60,
    max: 220,
    tip: 'Mappa a pieno gas: 100 è la quantità di serie. Con il turbo ne serve molta di più.',
  },
  pil: {
    label: 'Benzina al minimo',
    u: '%',
    min: 60,
    max: 150,
    tip: 'Regolarità in basso e riapertura del gas.',
  },
  spi: {
    label: 'Benzina ai medi',
    step: 1,
    u: '',
    names: ['', '−10%', '−5%', 'Base', '+5%', '+10%'],
    tip: 'Mappa a gas parzializzato.',
  },
};

const T4A = {
  mix: { no: 1 },
  sq: { no: 1 },
  adv: { min: 8, max: 42, step: 1, tip: 'Con il turbo si toglie anticipo, altrimenti detona.' },
  vc: {
    label: 'Volume della camera, per cilindro',
    min: 16,
    max: 62,
    step: 0.25,
    tip: 'Meno volume = più compressione. Con il turbo serve abbassarla.',
  },
  rol: { min: 8, max: 36, step: 0.5 },
  cl: {
    min: 2000,
    max: 7500,
    tip:
      'A quanti giri parte lo scooter. Con il turbo conviene alzarlo, così la turbina è ' +
      'già in pressione.',
  },
  pf: { min: 1.2, max: 3 },
  pr: { min: 1.2, max: 3 },
};

const ADJF = {
  sh: { ...T4A, ...INI },
  t5: { ...T4A, ...INI },
  t1: {
    ...T4A,
    jet: { label: 'Getti del massimo', min: 90, max: 320 },
    pil: { label: 'Getti del minimo', min: 30, max: 90 },
  },
};

const adjD = (k, m = salvataggio.mount.m) => {
  const f = famiglia(m);
  const d = { ...ADJ[k], ...(ADJF[f]?.[k] || {}) };

  if (k === 'zp') {
    d.names = ZPF[f].map(z => z.join('/'));
  }

  if (k === 'zs') {
    d.names = ZSF[f].map(z => z.join('/'));
  }

  if (k === 'bst') {
    const b = part('tur', salvataggio.mount.tur).bar;
    d.no = !b;
    d.max = b || 2.1;
  }

  if (k === 'vc' && f === 'z') {
    d.max = 11;
  }

  return d;
};

// --- motore 4 tempi
// giri di cambiata con i rulli di serie
const RUL = { sh: [7300, 20], t1: [6800, 23], t5: [6900, 22] };
const PA = k => k * 0.95; // quanto rende ogni bar in più, prima delle perdite di calore

// senza regolazioni (a) propone la pressione che le bielle montate reggono
function ideals4(m, trk, a) {
  const q = k => part(k, m[k]);
  const cil = q('cil');
  const cam = q('cam');
  const acc = q('acc');
  const tur = q('tur');
  const ic = q('ic');
  const ela = q('ela');
  const reg = Math.floor((q('rin').bar + (cil.bar || 0) * 0.5) * 20 + 0.001) / 20;
  const b = tur.bar ? Math.min(a?.bst ?? Math.min(tur.def, reg), tur.bar) : 0;
  const f = famiglia(m.m);
  const peak = cil.rpm + cam.rpm * 1 || cil.rpm;
  const pk = peak + (q('mar').rpm || 0) + (ela.rpm || 0);
  const max = cil.max + (cam.giri || 0) + q('rin').giri;
  const lim = Math.min(acc.lim, max + 200);
  const use = Math.min(pk, lim - 250);
  const air = (1 - 0.0026 * (trk.temp - 20)) * (1 - 0.00009 * trk.alt);
  const ott = q('ben').ott + (ela.ott || 0) + (b ? ic.ott || 0 : 0);
  const rcMax = (12.4 + ott * 0.7) / (1 + b * 0.44 * (1.55 - ic.e));
  const jet0 = f === 't1' ? 138 : 100;
  return {
    peak: pk,
    use,
    lim,
    max,
    b,
    rcMax,
    jet:
      jet0 *
      air *
      (1 +
        (q('mar').m - 1) * 0.4 +
        (cil.p / part('cil', PARTS.cil.items.find(i => i.f?.[0] === f).id).p - 1) * 0.35) *
      (1 + 0.5 * b),
    pil: (f === 't1' ? 47 : 100) * (0.5 + 0.5 * air),
    rc: Math.min(cil.rc, rcMax - 0.3),
    adv: Math.round(30 - 9 * b),
    mix: 3,
    fp: 5 + trk.bump,
    fd: 7 - trk.bump * 4,
    rp: 6 - trk.bump * 2,
    rd: 6.5 - trk.bump * 3.5,
    press: 2.3 - (trk.temp - 15) * 0.012,
    rol: RUL[f][1] * Math.pow(RUL[f][0] / use, 2),
    cl: use * (b ? 0.68 : 0.6),
  };
}

const sali = (r, t) => {
  const x = clamp((r - t.on) / (t.pieno - t.on), 0, 1);
  return x * x * (3 - 2 * x);
};

function calc4(m, a, trk) {
  const MD = MODELLI[m.m];
  const kc = CIRC / MD.ci;
  const q = k => part(k, m[k]);
  const I = ideals4(m, trk, a);
  const cil = q('cil');
  const mar = q('mar');
  const carb = q('carb');
  const acc = q('acc');
  const va = q('var');
  const fri = q('fri');
  const ela = q('ela');
  const ben = q('ben');
  const oil = q('oil');
  const tur = q('tur');
  const ic = q('ic');
  const rin = q('rin');
  const b = I.b;
  const rul = q('rul');
  const cin = q('cin');
  const cor = q('cor');
  const cpa = q('cpa');
  const rid = q('rid');
  const cap = Math.max(carb.cap, (b && tur.cap) || 0);
  const prog = acc.prog || tur.ecu;
  const eMax = a.jet / I.jet - 1 - (b && !prog ? 0.12 * b : 0);
  const ePil = a.pil / I.pil - 1;
  const eMid = eMax * 0.45 + (a.spi - 3) * 0.05;
  const mix = e => clamp(e > 0 ? 1 - 3 * e * e : 1 - 0.12 * e - 7 * e * e, 0.35, 1.01);
  const rc = compressione(cil, a).rc;
  const dR = rc - cil.rc;
  const dA = a.adv - I.adv;
  const fin = totale(a.zp, a.zs, m.m);

  const det =
    Math.max(0, rc - I.rcMax) * 1.1 +
    Math.max(0, dA - 2) * 0.22 +
    (b ? Math.max(0, -eMax - 0.05) * 9 * b : 0) +
    (b && !prog ? 0.35 * b : 0);

  const tocca = 0;
  const kb = PA(b) * (0.62 + 0.42 * ic.e);
  let P =
    cil.p *
    Math.max(mar.m, b ? tur.sc : 0) *
    q('cam').m *
    ela.m *
    acc.m *
    (carb.m || 1) *
    ben.m *
    oil.m *
    (1 + 0.022 * dR) *
    (1 - 0.0014 * dA * dA) *
    (1 - 0.02 * Math.min(20, det * det));
  const peak = I.peak;
  const lim = acc.lim;
  const max = I.max;
  const wr = m.m === 'sh300' ? 0.22 : 0.17;

  const forma = r => {
    const x = r / peak;
    const T = Math.max(0.35, 1 + 0.13 * (1 - Math.pow((x - 0.72) / 0.28, 2)));
    return x < 1 ? x * T : Math.exp(-Math.pow((x - 1) / wr, 2));
  }; // aspirato: coppia piena ai medi

  const tetto = p => p / Math.pow(1 + Math.pow(p / cap, 6), 1 / 6);
  const mx = mix(eMax);

  const curve = r => {
    const x = r / peak;
    const e = x < 0.5 ? ePil * 0.6 + eMid * 0.4 : x < 0.8 ? eMid : 0;
    return (
      tetto(P * forma(r) * (1 + kb * (b ? sali(r, tur) : 0))) *
      mx *
      (x < 0.8 ? mix(e) : 1) *
      (r > lim ? Math.max(0, 1 - (r - lim) / 250) : 1)
    );
  };

  let Pm = 0;
  let pk = peak;

  for (let r = 2000; r <= Math.min(lim, 11500); r += 100) {
    const p = curve(r);

    if (p > Pm) {
      Pm = p;
      pk = r;
    }
  }

  const kMol = [0.95, 1, 1.06][a.mol];
  const R = RUL[famiglia(m.m)];
  const shift = R[0] * Math.sqrt(R[1] / a.rol) * kMol;
  const tieni = fri.cv * cpa.k;
  const cinCv = cin.cv.sh ? cin.cv[famiglia(m.m)] : cin.cv;
  const slC = Math.max(0, Pm / cinCv - 1);
  const ef = va.eff * rul.e * cin.e * cor.e * rid.e * [1.005, 1, 0.985][a.mol];
  // vicino al massimo i guadagni si sommano sempre meno
  const eff = (ef > 0.9 ? 0.9 + (ef - 0.9) * 0.6 : ef) / (1 + slC * 0.5);

  const sus =
    1 -
    0.0011 *
      (Math.pow(a.fp - I.fp, 2) +
        Math.pow(a.fd - I.fd, 2) +
        Math.pow(a.rp - I.rp, 2) +
        Math.pow(a.rd - I.rd, 2)) *
      1.1;

  const pr = 1 - 0.2 * (Math.pow(a.pf - I.press, 2) + Math.pow(a.pr - I.press, 2));

  const grip =
    MD.gr * q('gom').mu * q('forc').g * q('amm').g * clamp(sus, 0.86, 1) * clamp(pr, 0.85, 1);

  const slitta = Math.max(0, Pm / tieni - 1);
  const lo = va.lo * cor.l;
  const hi = va.hi * rul.h * cor.h;

  const heat =
    74 +
    trk.temp * 0.3 +
    Pm * (m.m === 'sh300' ? 0.28 : 0.17) +
    b * 7 -
    q('raf').cool -
    (b ? ic.cool || 0 : 0) -
    (cpa.cool || 0) +
    Math.max(0, -eMax) * 150 -
    Math.max(0, eMax) * 25 +
    Math.max(0, dA) * 1.2 +
    Math.max(0, dR) * 2 +
    det * 5 +
    (ela.heat || 0) +
    (ben.heat || 0);

  const kg = q('peso').kg + (q('aer').kg || 0) + (tur.kg || 0) + pesoPil(m);
  const zv = q('zav').kg;
  return {
    t4: 1,
    P: Pm,
    peak: pk,
    lim,
    max,
    tmax: 111 + oil.film,
    oil,
    dO: 0,
    curve,
    shift,
    eff,
    grip,
    heat,
    eMax,
    eMid,
    ePil,
    I,
    b,
    tur: b ? tur : 0,
    kb,
    rc,
    prog,
    slitta,
    cv: Math.round(tieni),
    slC,
    cinCv,
    cap,
    clutch: a.cl,
    mor: (fri.bite * cpa.pr) / (1 + slitta * 1.2),
    cc: cil.cc,
    lo: lo * fin * kc,
    hi: hi * fin * kc,
    vlo: lo * kc,
    vhi: hi * kc,
    fin,
    det,
    tocca,
    car: Math.max(0, b - rin.bar - (cil.bar || 0) * 0.5),
    ...leva(MD.wl, a.alt, kg, zv),
    mass: kg + zv,
    cx: MD.cx * q('aer').cx * (1 + (PIL0.cm - 172) * 0.004) * (1 + (pesoPil(m) - 68) * 0.002),
    brake: MD.br * q('fre').br * (1 - Math.pow((a.bb - 70) / 60, 2)),
    agile: MD.ag * (q('aer').ag || 1),
    stab: MD.st,
    bb: a.bb,
  };
}

function baseSetup4(m, trk) {
  const I = ideals4(m, trk);
  const cil = part('cil', m.cil);
  const D = k => ({ ...ADJ[k], ...(ADJF[famiglia(m.m)][k] || {}) });

  const fit = (k, x) => {
    const d = D(k);
    return +clamp(Math.round(x / d.step) * d.step, d.min, d.max).toFixed(2);
  };

  return {
    mix: 3,
    sq: 0.6,
    bst: I.b,
    jet: fit(
      'jet',
      I.jet * (I.b && !part('acc', m.acc).prog && !part('tur', m.tur).ecu ? 1 + 0.12 * I.b : 1),
    ),
    pil: fit('pil', I.pil),
    spi: 3,
    adv: fit('adv', I.adv),
    vc: fit('vc', camera(cil, I.rc)),
    zp: 3,
    zs: 2,
    rol: fit('rol', I.rol),
    mol: 1,
    cl: fit('cl', I.cl),
    fp: fit('fp', I.fp),
    fd: fit('fd', I.fd),
    rp: fit('rp', I.rp),
    rd: fit('rd', I.rd),
    alt: 0,
    pf: fit('pf', I.press),
    pr: fit('pr', I.press),
    bb: 70,
  };
}

function advice4(m, a, trk) {
  const c = calc4(m, a, trk);
  const I = c.I;
  const o = [];
  const q = k => part(k, m[k]);
  const ini = m.m !== 'tmax500';
  const bz = ini ? 'benzina' : 'getto';
  const n = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const z = m.m;

  const plug =
    c.eMax < -0.09
      ? ['Candela bianca', 'Magra: scalda e detona. Più ' + bz + ' in alto.', '#f3f0e6']
      : c.eMax < -0.04
        ? ['Candela chiara', 'Un filo magra: più ' + bz + ' in alto.', '#d9c9a4']
        : c.eMax < 0.06
          ? ['Candela nocciola', 'Carburazione giusta a pieno gas.', '#a8713a']
          : c.eMax < 0.16
            ? ['Candela scura', 'Un po’ grassa: meno ' + bz + ' in alto.', '#5a3a22']
            : ['Candela nera', 'Molto grassa: perdi cavalli.', '#1b1512'];

  const T = tiro(c, trk);
  const g = c.tmax - T;
  const gr = (perf(c).vmax / 3.6 / CIRC) * 60 * c.hi;
  const over = Math.max(Math.min(c.shift, c.lim + 250), Math.min(gr, c.lim + 250)) - c.max;

  if (g < 0) {
    o.push(
      `<b>Così grippa:</b> arriva a ${Math.round(T)} °C e questo olio regge fino ` +
        `a ${Math.round(c.tmax)} °C. Più radiatore, olio migliore o meno pressione.`,
    );
  } else if (g < 4) {
    o.push(
      `Margine stretto sulla temperatura: ${Math.round(T)} °C previsti, l’olio cede ` +
        `a ${Math.round(c.tmax)} °C.`,
    );
  }

  if (c.car > 0.03) {
    o.push(
      `<b>Così pieghi le bielle:</b> ${n(c.b, 2)} bar sono troppi per quelle montate. ` +
        `Bielle forgiate o ${n(c.car, 2)} bar in meno.`,
    );
  }

  if (over > 300) {
    o.push(
      `<b>Fuori giri:</b> il motore regge ${Math.round((c.max + 300) / 50) * 50} giri. ` +
        `Rulli più pesanti o rapporti più lunghi.`,
    );
  }

  if (c.det > 0.6) {
    o.push(
      `<b>Detona:</b> ` +
        (c.rc > I.rcMax
          ? `compressione ${n(c.rc)}:1, con questa ${c.b ? 'pressione' : 'benzina'} il limite ` +
            `è ${n(I.rcMax)}:1. Aumenta il volume della camera, usa benzina da ` +
            `corsa${c.b ? ' o abbassa la pressione' : ''}.`
          : 'troppo anticipo o miscela magra. A insistere buchi il pistone.'),
    );
  }

  if (c.b && !c.prog) {
    o.push(
      'Il turbo vuole una centralina programmabile: con quella montata serve più benzina e ' +
        'il motore è più vicino alla detonazione.',
    );
  }

  if (c.b && c.P > c.cap * 0.9) {
    o.push('L’alimentazione è al limite: non arriva abbastanza benzina per questa pressione.');
  } else if (!c.b && c.P > c.cap * 0.85) {
    o.push('L’alimentazione strozza il motore: monta quella maggiorata.');
  }

  if (c.slitta > 0.02) {
    o.push(`La frizione slitta: regge ${c.cv} CV, tu ne hai ${Math.round(c.P)}.`);
  }

  if (c.slC > 0.02) {
    o.push(`La cinghia slitta: regge ${c.cinCv} CV, tu ne hai ${Math.round(c.P)}.`);
  }

  const d = c.shift - I.use;

  if (d > 400) {
    o.push(
      'Cambia ' + Math.round(d / 50) * 50 + ' giri sopra il regime ideale: rulli più pesanti.',
    );
  }

  if (d < -400) {
    o.push(
      'Cambia ' + Math.round(-d / 50) * 50 + ' giri sotto il regime ideale: rulli più leggeri.',
    );
  }

  if (a.cl < I.cl - 900) {
    o.push('La frizione attacca troppo presto: alza lo stacco.');
  }

  if (a.cl > I.cl + 900) {
    o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  }

  if (Math.abs(c.eMid) > 0.09) {
    o.push(c.eMid < 0 ? 'Vuoto ai medi: arricchisci.' : 'Borbotta ai medi: smagrisci.');
  }

  if (!c.b && c.rc < q('cil').rc - 1) {
    o.push('Compressione bassa per un motore aspirato: riduci il volume della camera.');
  }

  if (c.b && c.tur.on > a.cl + 300) {
    o.push('Alla partenza la turbina dorme: alza lo stacco della frizione.');
  }

  const k = rapporti(c, trk, z);
  const nm = ZPF[famiglia(z)][k.zp].join('/') + ' e ' + ZSF[famiglia(z)][k.zs].join('/');

  if (c.fin > k.r * 1.1) {
    o.push('Rapporti troppo corti: finisci i giri presto. Prova ' + nm + '.');
  }

  if (c.fin < k.r * 0.9) {
    o.push('Rapporti troppo lunghi: perdi spunto. Prova ' + nm + '.');
  }

  if (Math.max(a.pf, a.pr) > I.press + 0.35) {
    o.push('Gomme troppo gonfie per questa strada.');
  }

  if (Math.min(a.pf, a.pr) < I.press - 0.35) {
    o.push('Gomme troppo sgonfie per questa strada.');
  }

  {
    const z = consigliaZav(m, a, trk, c);

    if (z) {
      o.push(z);
    }
  }

  if (!o.length) {
    o.push('Per me è a posto. Si va a correre.');
  }

  return { plug, tips: o, c };
}

// Riparazioni: sui maxi costano di più
const guasto4 = m => {
  const c = part('cil', m.cil);
  const n = c.n;

  const x =
    {
      grip: 180 * n + c.price * 0.4,
      pist: 220 * n + c.price * 0.45,
      alb: 520 + c.price * 0.2,
      bie: 260 * n + part('rin', m.rin).price * 0.6,
    }[m.rotto] || 0;

  return Math.round(x / 10) * 10;
};

// Piloti del tabellone e del duello quando corri con un maxi: stesso modello, preparazione secondo
// il livello
const RIV4 = (m, liv) => {
  const f = famiglia(m);

  const k = (k, i) => {
    const L = PARTS[k].items.filter(x => inFam(k, x, f));
    return L[Math.min(i, L.length - 1)].id;
  };

  const n = { amatore: 0, esperto: 1, pro: 2 }[liv] ?? 1;
  const o = { m, pil: { kg: 75, cm: 175 } };

  for (const q of [
    'cam',
    'ela',
    'mar',
    'carb',
    'var',
    'fri',
    'rul',
    'cin',
    'cor',
    'cpa',
    'rid',
    'gom',
    'fre',
    'forc',
    'amm',
    'peso',
    'raf',
    'rin',
    'acc',
    'oil',
    'cil',
  ]) {
    o[q] = k(q, n);
  }

  if (n === 2) {
    o.tur = k('tur', 1);
    o.carb = k('carb', 9);
    o.cil = k('cil', 9);
    o.rin = k('rin', 9);
    o.fri = k('fri', 9);
    o.cin = k('cin', 9);
    o.aer = 'gara';
    o.zav = 'z10';
    o.raf = k('raf', 9);
  }

  return o;
};

SFIDANTI.push(
  {
    id: 's10',
    name: 'Donna Rosalia',
    num: 300,
    max: 12000,
    k: 0.99,
    m: {
      m: 'sh300',
      pil: { kg: 75, cm: 175 },
      cil: 'sh340t',
      cam: 'gara',
      ela: 'g4',
      rin: 'b2',
      carb: 'i2',
      mar: 's2',
      acc: 'e2',
      raf: 'w2',
      var: 'v5',
      fri: 'f5',
      rul: 'r2',
      cin: 'c3',
      cor: 'o2',
      cpa: 'p2',
      rid: 'd1',
      gom: 'm2',
      peso: 'p2',
      oil: 'y2',
      ben: 'race',
      tur: 'fs2',
      ic: 'z1',
      zav: 'z15',
    },
    d: 'SH 300 turbo, sembra quello della spesa',
    f: 1,
    r: 1,
    c: ['#e9ebec', '#8c1420', '#1d1f22'],
  },
  {
    id: 's11',
    name: 'Tano',
    num: 500,
    max: 18000,
    k: 0.99,
    m: {
      m: 'tmax500',
      pil: { kg: 75, cm: 175 },
      cil: 't560t',
      cam: 'gara',
      ela: 'g4',
      rin: 'b2',
      carb: 'k3',
      mar: 'u2',
      acc: 'a2',
      raf: 'w2',
      var: 'q3',
      fri: 'g2',
      rul: 'r2',
      cin: 'k2',
      cor: 'o2',
      cpa: 'w1',
      rid: 'd1',
      gom: 'm2',
      peso: 'l2',
      oil: 'y3',
      ben: 'race',
      tur: 'ft2',
      ic: 'z1',
      aer: 'gara',
      zav: 'z15',
    },
    d: 'TMAX 500 del 2001 turbo, 560 cc',
    f: 1,
    r: 1,
    c: ['#dba400', '#1b1c1f', '#1b1c1f'],
  },
  {
    id: 's12',
    name: 'Il Notaio',
    num: 560,
    max: 30000,
    k: 1,
    m: {
      m: 'tmax560',
      pil: { kg: 75, cm: 175 },
      cil: 't562t',
      cam: 'gara',
      ela: 'g4',
      rin: 'b3',
      carb: 'j2',
      mar: 'x2',
      acc: 'e2',
      raf: 'w3',
      var: 'q3',
      fri: 'g2',
      rul: 'r3',
      cin: 'k2',
      cor: 'o3',
      cpa: 'w2',
      rid: 'd3',
      gom: 'm3',
      peso: 'n2',
      oil: 'y3',
      ben: 'race',
      tur: 'fx3',
      ic: 'z2',
      aer: 'filante',
      zav: 'z20',
    },
    d: 'TMAX 560 con turbina grande, tutto quello che si può comprare',
    f: 1,
    r: 1,
    c: ['#101114', '#d9a520', '#101114'],
  },
);

PUNTATE.push(12000, 20000, 30000);

;
// Modello del motore 2 tempi (i 4 tempi sono in js/maxi.js), della trasmissione CVT e dell'assetto.
const G = 9.81;
const CV = 735.5;
const CIRC = 1.31;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const part = (k, id) => PARTS[k].items.find(i => i.id === id) || PARTS[k].items[0];
// Un pezzo si monta solo sulle cilindrate che accetta; il carter originale non prende i cilindri a
// flangia
// I Runner hanno motore e trasmissione loro
const MOTO = ['car', 'cil', 'alb', 'carb', 'lam', 'mar', 'acc', 'raf', 'var', 'fri'];
const isRun = m => m === 'runner' || m === 'runner125';

// I maxi 4 tempi hanno un catalogo loro: in comune restano aerodinamica e benzina
const inFam = (k, i, F) =>
  i.f
    ? i.f.includes(F)
    : F === 'z' || F === 'r'
      ? !MOTO.includes(k) || !!i.u || !!i.r === (F === 'r')
      : ['aer', 'ben', 'zav'].includes(k);

const famCil = c => (c.f ? c.f[0] : c.r ? 'r' : 'z');
const perMod = (k, i, m) => inFam(k, i, famiglia(m)) && (!i.per || i.per === m);

const adatto = (k, i, cil) => {
  if (!inFam(k, i, famCil(cil))) {
    return false;
  }

  const c = cil.cc || 70;
  return (
    c >= (i.min || 0) &&
    c <= (i.max && (k === 'car' || k === 'lam') ? i.max : 999) &&
    !(k === 'car' && i.id === 'orig' && cil.fl)
  );
};

// Pilota: peso e altezza cambiano massa e resistenza all'aria
const PIL0 = { cm: 175 };
const PESO = 75;
// peso del pilota fisso, altezza fissa di 175 cm per tutti
const pesoPil = m => m.pil?.kg || (salvataggio.boss ? 60 : PESO);
const LU0 = { sc: 0, la: 0, tr: 0, bo: 0 };

// Fasi in gradi: di serie stimate dal regime del cilindro, poi calcolate con corsa e biella
function fasi(cil, lu) {
  const n = (cil.rpm - 7600) / 6100;

  const big = cil.ms
    ? [cil.ms[1], cil.ms[1] * 2.1]
    : { 94: [44, 95], 100: [47, 100], 115: [50, 105] }[cil.cc] || [39.3, cil.x ? 90 : 85];

  const r = big[0] / 2;
  const l = big[1];
  const y = t => r * (1 - Math.cos(t)) + l - Math.sqrt(l * l - Math.pow(r * Math.sin(t), 2));

  const alza = (d, mm) => {
    const h = y(((180 - d / 2) * Math.PI) / 180) - mm;
    let a = 0;
    let b = Math.PI;

    for (let i = 0; i < 30; i++) {
      const m = (a + b) / 2;

      if (y(m) < h) {
        a = m;
      } else {
        b = m;
      }
    }

    return 360 - (2 * a * 180) / Math.PI;
  };

  const sc = alza(172 + 26 * n, lu.sc);
  const tr = alza(112 + 20 * n, lu.tr);
  return { sc, tr, pre: (sc - tr) / 2, hs: y(((180 - sc / 2) * Math.PI) / 180) };
}

// Alesaggio e corsa in mm, cilindrata e rapporto di compressione (geometrico, ed effettivo da
// quando lo scarico si chiude)
const misure = cil =>
  cil.ms
    ? cil.ms
    : cil.id === 'orig'
      ? [40, 39.3]
      : { 94: [52, 44], 100: [52, 47], 115: [54, 50] }[cil.cc] || [47.6, 39.3];

function compressione(cil, a, lu = LU0) {
  const [b, s] = misure(cil);
  const A = (Math.PI * b * b) / 4e3;

  if (cil.f) {
    const V = A * s;
    const rc = 1 + V / a.vc;
    return { vs: V * cil.n, vt: a.vc, rc, eff: rc };
  }

  const vt = a.vc + A * a.sq;
  const f = fasi(cil, lu);
  return { vs: A * s, vt, rc: 1 + (A * s) / vt, eff: 1 + (A * f.hs) / vt };
}

const camera = (cil, rc, sq) => {
  const [b, s] = misure(cil);
  const A = (Math.PI * b * b) / 4e3;
  return (A * s) / (rc - 1) - (cil.f ? 0 : A * sq);
};

// Rapporto totale degli ingranaggi e coppia più vicina a un rapporto dato
const totale = (p, s, m = 'zip') => {
  const P = ZPF[famiglia(m)][p];
  const Q = ZSF[famiglia(m)][s];
  return ((P[1] / P[0]) * Q[1]) / Q[0];
};

const copC = {};

const coppie = (m = 'zip') =>
  copC[famiglia(m)] ||
  (copC[famiglia(m)] = ZP.flatMap((_, p) =>
    ZS.map((_, s) => ({ zp: p, zs: s, r: totale(p, s, m) })),
  ));

const vicina = (r, m) =>
  coppie(m).reduce((a, b) => (Math.abs(b.r - r) < Math.abs(a.r - r) ? b : a));

// travasi alti senza scarico: manca il prescarico
const rientro = lu => Math.max(0, lu.tr * 1.6 - lu.sc - 0.3);

const resa = lu =>
  Object.entries(LUCI).reduce(
    (p, [k, d]) => p + d.gain * (1 - Math.pow(lu[k] / d.best - 1, 2)),
    1,
  ) -
  0.05 * Math.pow(rientro(lu), 2);

// Classe di cilindrata: i rivali corrono con la stessa del giocatore
const classe = () => part('cil', salvataggio.mount.cil).cc || 70;
const rivali = d => ({ ...d, p: d.p * (part('cil', salvataggio.mount.cil).k || 1) });

function ideals(mount, trk) {
  if (is4(mount.m)) {
    return ideals4(mount, trk);
  }

  const cil = part('cil', mount.cil);
  const mar = part('mar', mount.mar);
  const carb = part('carb', mount.carb);
  const v = part('var', mount.var);
  const lu = mount.lu || LU0;

  const peak =
    (cil.rpm + mar.rpm) / 2 + lu.sc * 230 + lu.tr * 180 + (part('ela', mount.ela).rpm || 0);

  const lim = Math.min(
    part('acc', mount.acc).lim,
    (cil.alb || part('alb', mount.alb)).max + part('rin', mount.rin).giri + 300,
  );

  const use = Math.min(peak, lim - 250); // giri sfruttabili prima del limitatore
  const air = (1 - 0.0026 * (trk.temp - 20)) * (1 - 0.00009 * trk.alt);
  return {
    peak,
    use,
    jet: carb.jet * air * (1 + (mar.m - 1) * 0.2),
    pil: carb.min * (0.5 + 0.5 * air),
    rc: cil.rc,
    adv: 17,
    mix: part('oil', mount.oil).mix,
    fp: 5 + trk.bump * 1,
    fd: 7 - trk.bump * 4,
    rp: 6 - trk.bump * 2,
    rd: 6.5 - trk.bump * 3.5,
    press: 1.42 - (trk.temp - 15) * 0.011 + (part('gom', mount.gom).press || 0),
    rol: 6 * Math.pow(9000 / use, 2),
    cl: use * 0.8,
  };
}

// Baricentro con il pilota: distanza dal perno posteriore e altezza, in metri, con la zavorra z
// (kg) sull'anteriore. Da qui l'accelerazione oltre la quale la ruota si alza
function leva(wl, alt, M, z) {
  const X = 1.2 * (1 + (wl - 1) * 0.6);
  const x = (M * (0.45 + alt * 0.0012) * wl + z * X) / (M + z);
  const h = (M * 0.65 + z * 0.33) / (M + z);
  return { gx: x, gh: h, wl: (G * x) / h };
}

// Se si impenna, il meccanico prova le zavorre e propone la più veloce sulla distanza scelta
function consigliaZav(m, a, trk, c) {
  const F = spinta(c);

  if (F < c.wl * 1.04) {
    return '';
  }

  const q = pista(trk);
  const t0 = tempo(c, ...q).t;
  let b = null;

  for (const i of PARTS.zav.items) {
    if (i.id === part('zav', m.zav).id) {
      continue;
    }

    const t = tempo(calc({ ...m, zav: i.id }, a, trk), ...q).t;

    if (t < t0 - 0.02 && (!b || t < b.t - 0.01)) {
      b = { i, t };
    }
  }

  return (
    '<b>Si impenna:</b> spinge ' +
    (F / G).toFixed(2).replace('.', ',') +
    ' g e l’anteriore si alza oltre ' +
    (c.wl / G).toFixed(2).replace('.', ',') +
    ' g. ' +
    (b
      ? (b.i.kg ? 'Prova ' + b.i.kg + ' kg di zavorra davanti' : 'Togli la zavorra') +
        ': circa ' +
        (t0 - b.t).toFixed(2).replace('.', ',') +
        ' s in meno.'
      : 'La zavorra è quella giusta: il resto lo fai con il gas.')
  );
}

function calc(mount, a, trk) {
  if (is4(mount.m)) {
    return calc4(mount, a, trk);
  }

  const MD = MODELLI[mount.m] || MODELLI.zip;
  const kc = CIRC / MD.ci;
  const lu = mount.lu || LU0;
  const q = k => part(k, mount[k]);
  const I = ideals(mount, trk);
  const cil = q('cil');
  const mar = q('mar');
  const carb = q('carb');
  const acc = q('acc');
  const alb = cil.alb || q('alb');
  const va = q('var');
  const fri = q('fri');
  const ela = q('ela');
  const ben = q('ben');
  const oil = q('oil');
  // dO: olio in più o in meno della dose giusta, in punti percentuali
  const dO = (a.mix ?? oil.mix) - oil.mix;
  const eMax = a.jet / I.jet - 1;
  const ePil = a.pil / I.pil - 1;
  const eMid = eMax * 0.45 + (a.spi - 3) * 0.055;
  const mix = e => clamp(e > 0 ? 1 - 7 * e * e : 1 - 0.12 * e - 15 * e * e, 0.35, 1.01);
  const dA = a.adv - I.adv;
  const dR = compressione(cil, a, LU0).rc - cil.rc;
  const fin = totale(a.zp, a.zs);

  const det =
    Math.max(0, dR - 1 - (ela.ott || 0) - (ben.ott || 0)) +
    Math.max(0, a.sq - 0.9) * 4 +
    Math.max(0, dA - 1) * 0.4;

  const tocca = Math.max(0, 0.45 - a.sq) / 0.1; // detonazione, pistone contro la testa
  let P =
    cil.p *
    resa(lu) *
    q('car').m *
    mar.m *
    (1 - Math.pow((cil.rpm - mar.rpm) / 6500, 2)) *
    q('lam').m *
    alb.m *
    acc.m;
  P += acc.cv || 0;
  P *= (1 - 0.005 * dA * dA) * (dR > 0 ? 1 + 0.018 * dR : 1 + 0.045 * dR);
  P *=
    (1 - 0.12 * Math.pow(a.sq - 0.6, 2)) *
    (1 - 0.02 * Math.min(25, det * det)) *
    (1 - 0.05 * tocca);
  P *= ela.m * ben.m * oil.m * (1 - 0.006 * Math.max(0, dO));
  P = P / Math.pow(1 + Math.pow(P / carb.cap, 6), 1 / 6);

  if (carb.big && (cil.cc || 70) < 100) {
    P *= 0.9;
  }

  P *= mix(eMax);
  const peak = I.peak - dA * 70 - dR * 60;
  const lim = acc.lim;
  // max: giri che l'albero regge, oltre c'è una tolleranza di 300
  const max = alb.max + q('rin').giri + Math.min(0, dO) * 250;

  const wl = Math.max(
    0.15,
    0.34 -
      0.012 * (peak / 1000 - 7) -
      0.016 * lu.sc -
      0.008 * lu.tr -
      0.006 * lu.la +
      0.018 * lu.bo,
  );

  const wr = 0.13;

  const curve = r => {
    // potenza (CV) al regime r, a gas aperto
    const x = r / peak;

    const s =
      x < 1
        ? Math.exp(-Math.pow((1 - x) / wl, 2)) * 0.72 + 0.28 * x
        : Math.exp(-Math.pow((x - 1) / wr, 2));

    const e = x < 0.55 ? ePil * 0.6 + eMid * 0.4 : x < 0.85 ? eMid : 0;
    return P * s * (x < 0.85 ? mix(e) : 1) * (r > lim ? Math.max(0, 1 - (r - lim) / 250) : 1);
  };

  const kMol = [0.95, 1, 1.06][a.mol];
  const shift = 9000 * Math.sqrt(6 / a.rol) * kMol;
  const eff = va.eff * [1.005, 1, 0.985][a.mol];

  const sus =
    1 -
    0.0011 *
      (Math.pow(a.fp - I.fp, 2) +
        Math.pow(a.fd - I.fd, 2) +
        Math.pow(a.rp - I.rp, 2) +
        Math.pow(a.rd - I.rd, 2)) *
      1.1;

  const pr = 1 - 0.32 * (Math.pow(a.pf - I.press, 2) + Math.pow(a.pr - I.press, 2));

  const grip =
    MD.gr * q('gom').mu * q('forc').g * q('amm').g * clamp(sus, 0.86, 1) * clamp(pr, 0.85, 1);

  const heat =
    66 +
    trk.temp * 0.35 +
    P * 0.75 -
    q('raf').cool -
    (cil.cool || 0) -
    (q('car').cool || 0) +
    Math.max(0, lu.la - 2.4) * 5 +
    Math.max(0, -eMax) * 250 -
    Math.max(0, eMax) * 40 +
    Math.max(0, dA) * 2.4 +
    Math.max(0, dR) * 3 +
    det * 4 +
    tocca * 10 +
    (ela.heat || 0) +
    (ben.heat || 0) +
    Math.max(0, -dO) * 2;

  const tmax =
    93 +
    oil.film +
    Math.min(0, dO) * 8 +
    Math.min(0.8, Math.max(0, dO)) +
    // temperatura oltre la quale il velo d'olio cede e il pistone grippa
    Math.min(0, eMax + 0.03) * 50;

  const M0 = MD.dk + q('peso').kg + (q('aer').kg || 0) + pesoPil(mount);
  const zv = q('zav').kg;

  const c = {
    P,
    peak,
    lim,
    max,
    tmax,
    oil,
    dO,
    curve,
    shift,
    eff,
    grip,
    heat,
    eMax,
    eMid,
    ePil,
    I,
    clutch: a.cl,
    mor: fri.bite,
    cc: cil.cc || (cil.id === 'orig' ? 50 : 70),
    lo: va.lo * fin * kc,
    hi: va.hi * fin * kc,
    vlo: va.lo * kc,
    vhi: va.hi * kc,
    fin,
    det,
    tocca,
    ...leva(MD.wl, a.alt, M0, zv),
    mass: M0 + zv,
    cx: MD.cx * q('aer').cx * (1 + (PIL0.cm - 172) * 0.004) * (1 + (pesoPil(mount) - 68) * 0.002),
    brake: MD.br * q('fre').br * (1 - Math.pow((a.bb - 70) / 60, 2)),
    agile: MD.ag * (q('aer').ag || 1) * (1 + a.alt * 0.008),
    stab: MD.st * (1 - a.alt * 0.006),
    bb: a.bb,
  };

  return c;
}

// --- Fisica di motore, frizione, variatore e impennata: un solo modello per giocatore, rivali,
// prove e assetto automatico.
// Tutto è riportato all'albero motore con il rapporto più corto: la campana gira a (giri ruota ×
// rapporto), le masse a (giri motore × corto / rapporto)
const INE = 9;
// kg equivalenti di ruote e pulegge condotte; da giri al minuto a radianti al secondo
const GIRO = Math.PI / 30;
// metri di cui il pilota sposta il baricentro andando tutto avanti o tutto indietro
const CORPO = 0.08;
const fisC = new WeakMap();
// Nm a gas aperto, riferiti alla ruota
const coppia = (c, r) => (c.curve(r) * CV) / 0.88 / (Math.max(r, 900) * GIRO);

function costanti(c) {
  let f = fisC.get(c.curve);

  if (f) {
    return f;
  }

  // la frizione è dimensionata sul motore: con masse giuste e stacco ideale regge la coppia al
  // regime di potenza. Molle e stacco diversi spostano il punto in cui morde
  const rs = c.I.use * 0.985;
  const T = coppia(c, rs);
  const r0 = Math.min(c.I.cl, rs * 0.85);
  f = {
    T,
    rs,
    K: (c.mor * T) / (rs * rs - r0 * r0),
    Ie: c.t4 ? 0.0065 + 0.000022 * c.cc : 0.0012 + 0.00001 * c.cc,
    Cf: c.t4 ? 1500 : 420,
  };
  f.C = Array.from({ length: 401 }, (_, i) => coppia(c, i * 50));
  fisC.set(c.curve, f);
  return f;
}

const leggi = (C, r) => {
  const x = clamp(r / 50, 0, 399.99);
  const i = x | 0;
  return C[i] + (C[i + 1] - C[i]) * (x - i);
}; // tabella della coppia, ogni 50 giri

// Stato iniziale allo stacco, con freno e gas tenuti
const inizio = (c, o = {}) =>
  Object.assign(o, {
    v: o.v || 0,
    rpm: Math.min(c.clutch * 0.985, c.lim),
    rap: c.lo,
    att: 0,
    pitch: 0,
    wv: 0,
    su: 0,
    cal: 0,
    sfr: 1,
    Fr: 0,
    a: 0,
    bo: c.tur ? c.b * sali(c.clutch, c.tur) : 0,
  });

// Accelerazione che alza l'anteriore, all'angolo q: cala salendo e oltre il punto di equilibrio
// diventa negativa, cioè lo scooter cade all'indietro da solo
const equilibrio = (c, peso = 0) => Math.PI / 2 - Math.atan2(c.gh, c.gx + CORPO * peso);

const soglia = (c, q, peso = 0) =>
  G / Math.tan(Math.atan2(c.gh, c.gx + CORPO * peso) + Math.max(0, q));

// Un passo di h secondi. X: stato. u: thr gas, fermo ruota bloccata dal freno, fre frenata (m/s²),
// peso -1..1, aiuto 0 pieni 1 medi 2 nessuno,
// pow potenza relativa, ter variazione dell'aderenza, res resistenze (m/s²), ade(F) spinta massima
// della gomma, lim spinta che il pilota si concede
function passo(c, X, u, h) {
  const f = costanti(c);
  const thr = u.thr;
  const m = c.mass;
  const w = (X.v / CIRC) * 60;
  const sh = c.shift * (0.72 + 0.28 * thr);
  const A = (2 * Math.PI) / CIRC;

  const ew =
    c.eff *
    (1 -
      0.05 * Math.pow(clamp((w * c.hi) / c.shift, 0, 1), 6) -
      // la cinghia piegata stretta sulla puleggia motrice, a rapporto corto, perde di più
      ((c.t4 ? 0.045 : 0.1) * (X.rap - c.hi)) / (c.lo - c.hi));

  let r = X.att ? w * X.rap : X.rpm;
  let tb = 1;

  if (c.tur) {
    const s = sali(r, c.tur);
    const o = c.b * s * clamp(thr * 1.1, 0, 1);
    X.bo += (o - X.bo) * Math.min(1, h / (o > X.bo ? 0.22 + 0.2 * c.b : 0.1));
    tb = (1 + (c.kb * X.bo) / c.b) / (1 + c.kb * s);
  }

  const Tf = 0.16 * f.T * Math.min(1.3, r / f.rs);
  const Tm = leggi(f.C, r) * tb * (u.pow ?? 1);
  const Te = thr * Tm - (1 - thr) * (r > 1900 ? Tf : Math.min(0, Tf - (1900 - r) * 0.02));
  const fade = 1 - 0.5 * clamp((X.cal - 150) / 150, 0, 1);
  let F = 0;

  if (u.fermo) {
    // ruota ferma: il pilota tiene i giri appena sotto l'attacco delle masse
    const want = lerp(1900, Math.min(c.clutch * 0.985, c.lim), thr);
    X.att = 0;
    X.rap = c.lo;
    X.rpm =
      r + (clamp((want - r) * GIRO * 9, -Tf / f.Ie, (Tm * Math.max(thr, 0.15)) / f.Ie) / GIRO) * h;
    X.sfr = 1;
  } else {
    // la coppia trasmessa cresce col quadrato dei giri delle masse, oltre lo stacco
    const rd = (r * c.lo) / X.rap;
    const cap = rd > c.clutch ? ((f.K * (rd * rd - c.clutch * c.clutch) * X.rap) / c.lo) * fade : 0;

    if (X.att) {
      // variatore: il rapporto si allunga quanto basta per tenere il motore al regime di cambiata
      const wp = Math.max(1, ((X.v + X.a * h) / CIRC) * 60);

      const k1 =
        X.rap +
        clamp(
          clamp(sh / wp, c.hi, c.lo) - X.rap,
          -X.rap * Math.max(2.5 * h, 0.02),
          X.rap * Math.max(1.5 * h, 0.01),
        );

      const kp = (k1 - X.rap) / h;
      const al = A * (kp * X.v + X.rap * X.a);
      const Tc = Te - f.Ie * al;

      if (Math.abs(Tc) > cap && !(Tc < 0 && cap > 0 && -Tc < cap * 1.2)) {
        X.att = 0;
        X.rpm = r;
      } else {
        F = Tc * X.rap * A * ew;
        X.rap = k1;
        X.sfr = 0;
      }
    }

    if (!X.att) {
      const rb = w * X.rap;
      const sg = r >= rb ? 1 : -1;
      const d = cap ? (((2 * f.K * rd * c.lo) / X.rap / GIRO) * X.rap) / c.lo : 0;
      const al = (Te - sg * cap) / (f.Ie + h * d);
      const Tc = cap ? Te - f.Ie * al : 0;
      F = Tc * X.rap * A * ew;
      X.cal += (Math.abs(Tc * (r - rb)) * GIRO * h) / f.Cf;
      X.rpm = Math.max(0, r + (al * h) / GIRO);
      X.sfr = X.rpm > 500 ? clamp(1 - rb / X.rpm, 0, 1) : 0;

      if (thr > 0.05) {
        X.rap = clamp(X.rap * (1 - clamp((9 * (X.rpm - sh)) / sh, -3, 3) * h), c.hi, c.lo);
      }

      X.gi = sg;
    }
  }

  X.cal = Math.max(0, X.cal - (X.cal * h) / 45);
  // impennata: conta solo la spinta che arriva davvero a terra
  const p = u.peso || 0;
  const kg = 1 + ((u.ter ?? 1) - 1) * 1.3;
  const sq = q => soglia(c, q, p) * kg;
  const Fm = F / m;
  const tr = u.ade ? u.ade(Fm) : 1e9;
  let a = Math.min(Fm, tr);
  let fp = X.pitch > 0 ? u.fre || 0 : 0;
  X.pat = Fm > tr * 1.02;
  X.Fr = a;
  // il pilota esperto dosa con il freno posteriore: aiuti pieni la ruota si stacca appena, medi non
  // si ribalta, nessuno tutto a mano
  X.su = X.pitch > 0.02 ? X.su + h : Math.max(0, X.su - h * 2);
  let ai = 0;

  if (u.aiuto === 0) {
    ai =
      a -
      (sq(X.pitch) +
        50 * (lerp(0.12, 0.05, clamp((X.su - 0.3) / 0.8, 0, 1)) - X.pitch) -
        11 * X.wv);
  } else if (u.aiuto === 1) {
    ai = a - (sq(X.pitch) + 18 * (0.36 - X.pitch) - 5 * X.wv);
  }

  if (u.lim) {
    ai = Math.max(ai, a - u.lim);
  }

  ai = Math.max(0, Math.min(ai, a));
  a -= ai;
  X.ai = ai;

  if (X.pitch > 0 || a > sq(0)) {
    const r1 = Math.hypot(c.gx + CORPO * p, c.gh);
    const f0 = Math.atan2(c.gh, c.gx + CORPO * p);
    const hq = r1 * Math.sin(f0 + Math.max(0, X.pitch));
    X.wv += (((a - fp - sq(X.pitch)) * hq) / 1.7 - (X.pitch > 0 ? X.wv * 4 : 0)) * h;
    X.pitch += X.wv * h;

    if (X.pitch <= 0) {
      X.bot = X.wv < -0.9 && X.v > 1;
      X.pitch = 0;
      X.wv = 0;
    }
  } else {
    X.wv = 0;
  }

  const v0 = X.v;
  a = ((a - (u.fre || 0) - (u.res || 0)) * m) / (m + INE);
  X.v = u.fermo || (v0 < 0.05 && a < 0) ? 0 : Math.max(0, v0 + a * h);
  X.a = u.fermo ? 0 : (X.v - v0) / h;

  if (X.att) {
    X.rpm = (X.v / CIRC) * 60 * X.rap;
  } else if (!u.fermo) {
    const rb = (X.v / CIRC) * 60 * X.rap;

    if ((rb * c.lo) / X.rap > c.clutch && (X.rpm - rb) * X.gi <= 0) {
      X.att = 1;
      X.rpm = rb;
      X.sfr = 0;
    }
  }

  if (X.att && (X.rpm * c.lo) / X.rap < c.clutch * 0.97) {
    X.att = 0;
  }

  return X;
}

// Prova strumentale senza vento: tempo e velocità sulla distanza m, con pendenza media gr. Passo
// fine in partenza, poi più largo
function lancio(c, fine, gr = 0, o = {}, h0 = 1 / 60) {
  const X = inizio(c);
  const g = 0.18 + G * gr;
  const u = { thr: 1, aiuto: 0, ...o };
  let t = 0;
  let s = 0;

  while (t < 150) {
    const h = X.att && t > 0.8 && X.pitch <= 0 ? 0.05 : h0;
    u.res = (0.5 * 1.2 * (X.v > 12 ? 0.42 : 0.5) * c.cx * X.v * X.v) / c.mass + g;
    passo(c, X, u, h);
    s += X.v * h;
    t += h;

    if (fine(X, t, s)) {
      break;
    }
  }

  return { X, t, s };
}

function perf(c) {
  // prova strumentale simulata: 0-60, 0-100, velocità massima
  let t60 = null;
  let t100 = null;

  const R = lancio(c, (X, t) => {
    if (!t60 && X.v > 16.67) {
      t60 = t;
    }

    if (!t100 && X.v > 27.78) {
      t100 = t;
    }

    return t > 3 && X.a < 0.02;
  });

  return { t60, t100, vmax: R.X.v * 3.6 };
}

function tempo(c, m, v = 0, gr = 0, h0) {
  const tx = 60 + m / 6;
  const { X, t, s } = lancio(c, (X, t, s) => s >= m || t > tx || (t > 3 && X.v < 0.5), gr, {}, h0);
  return { t: s < m ? 999 + m - s : t - (s - m) / X.v, v: X.v };
}

// Spinta massima in partenza alla ruota, m/s², se l'anteriore restasse a terra
const spinta = c => {
  let F = 0;
  const X = inizio(c);
  const u = { thr: 1, aiuto: 0, lim: 0 };

  for (let i = 0; i < 260; i++) {
    u.res = 0.18 + (0.3 * c.cx * X.v * X.v) / c.mass;
    X.pitch = X.wv = 0;
    passo(c, X, u, 1 / 120);

    if (!X.att) {
      F = Math.max(F, X.Fr);
    }
  }

  return F;
};

// Rapporti migliori da fermi, sulla distanza scelta e con la pendenza media di quella strada
const pista = trk => {
  const d = distPer(trk, UI.scelteGara?.distanza || 402);
  return [d, 0, pendenza(trk, d)];
};

function rapporti(c, trk, mod) {
  const q = pista(trk);
  const lm = Math.min(c.lim, c.max + 300);
  const cu = c.curve;
  c = { ...c, curve: r => cu(r) * (r > lm ? Math.max(0, 1 - (r - lm) / 250) : 1) };

  const L = coppie(mod)
    .slice()
    .sort((a, b) => a.r - b.r);

  const T = [];
  const p = i => (T[i] ??= tempo({ ...c, lo: c.vlo * L[i].r, hi: c.vhi * L[i].r }, ...q, 1 / 30).t);
  let b = 0;

  // prima una coppia ogni quattro, poi le vicine della migliore
  for (let i = 0; i < L.length; i += 4) {
    if (p(i) < p(b)) {
      b = i;
    }
  }

  for (let i = Math.max(0, b - 3), e = Math.min(L.length - 1, b + 3); i <= e; i++) {
    if (p(i) < p(b)) {
      b = i;
    }
  }

  return { ...L[b], t: p(b) };
}

function autoSetup(mount, trk) {
  const a = baseSetup(mount, trk);
  const k = rapporti(calc(mount, a, trk), trk, mount.m);
  a.zp = k.zp;
  a.zs = k.zs;
  return a;
}

function baseSetup(mount, trk) {
  if (is4(mount.m)) {
    return baseSetup4(mount, trk);
  }

  const I = ideals(mount, trk);
  const cil = part('cil', mount.cil);

  const fit = (k, x) => {
    const d = ADJ[k];
    return +clamp(Math.round(x / d.step) * d.step, d.min, d.max).toFixed(2);
  };

  return {
    mix: fit('mix', I.mix),
    jet: fit('jet', I.jet),
    pil: fit('pil', I.pil),
    spi: 3,
    adv: 17,
    sq: 0.6,
    vc: fit('vc', camera(cil, I.rc + 0.9, 0.6)),
    zp: 3,
    zs: 2,
    rol: fit('rol', I.rol),
    mol: 1,
    cl: fit('cl', I.cl),
    fp: fit('fp', I.fp),
    fd: fit('fd', I.fd),
    rp: fit('rp', I.rp),
    rd: fit('rd', I.rd),
    alt: 20,
    pf: fit('pf', I.press),
    pr: fit('pr', I.press),
    bb: 70,
  };
}

// Temperatura che il motore raggiunge tirando: nelle prove corte si ferma prima, sui rettilinei
// lunghi arriva a regime
const tiro = (c, trk) => {
  const T = 51 + (c.heat - 48) * 1.05;
  const d = distPer(trk, UI.scelteGara?.distanza || 402);
  return 62 + (T - 62) * Math.max(0.66, 1 - Math.exp(-(8 + d / 38) / 16));
};

function rischi(c, trk) {
  const o = [];
  const n = x => Math.round(x);
  const T = tiro(c, trk);
  const m = c.tmax - T;
  const g = (perf(c).vmax / 3.6 / CIRC) * 60 * c.hi;
  const r = Math.max(Math.min(c.shift, c.lim + 250), Math.min(g, c.lim + 250)) - c.max;

  if (m < 0) {
    o.push(
      '<b>Così grippa:</b> arriva a ' +
        n(T) +
        ' °C e questo olio, con questa miscela, regge fino a ' +
        n(c.tmax) +
        ' °C. Più raffreddamento, olio migliore o getto più grande.',
    );
  } else if (m < 4) {
    o.push(
      'Margine stretto sulla temperatura: ' +
        n(T) +
        ' °C previsti, il velo d’olio cede a ' +
        n(c.tmax) +
        ' °C.',
    );
  }

  if (r > 300) {
    o.push(
      '<b>Così spacchi l’albero:</b> gira a ' +
        n((c.max + r) / 50) * 50 +
        ' giri e regge fino a ' +
        n(c.max + 300) +
        '. Rulli più pesanti, rapporti più lunghi o imbiellaggio rinforzato.',
    );
  } else if (r > 0) {
    o.push('Albero al limite: qualche centinaio di giri in più e si rompe.');
  }

  if (c.det > 0.6 || c.tocca) {
    o.push(
      '<b>' +
        (c.tocca ? 'Il pistone tocca la testa' : 'Detona') +
        ':</b> insistendo ' +
        (c.tocca ? 'rovini tutto.' : 'buchi il pistone.'),
    );
  }

  return o;
}

// Usura durante la corsa. cal: grippaggio, bat: detonazione e pistone, gir: fuori giri dell'albero.
// A 1 il motore si rompe
const GUASTI = {
  grip: [
    'Motore grippato',
    'Il pistone si è fuso contro la canna: troppo caldo per l’olio che avevi.',
  ],
  pist: ['Pistone bucato', 'Detonazione o contatto con la testa: il cielo del pistone ha ceduto.'],
  alb: ['Albero motore spezzato', 'Troppi giri per l’imbiellaggio: la biella ha ceduto.'],
  bie: ['Biella piegata', 'Troppa pressione per le bielle montate: una ha ceduto.'],
};

function sforzo(P, c, dt, race) {
  if (P.rotto || P.done || (race.boss && race.R)) {
    return;
  }

  P.usa = P.usa || { cal: 0, bat: 0, gir: 0, k: 0.85 + Math.random() * 0.3 };
  const u = P.usa;
  const o = P.temp - c.tmax;
  const g = P.rpm - c.max - 300;
  u.cal = Math.max(0, u.cal + (o > 0 ? (o * dt) / 22 : -dt * 0.04));

  if (P.thr > 0.2 && P.rpm > (c.t4 ? 2800 : 5000)) {
    u.bat +=
      ((Math.max(0, c.det - 0.6) / 18) * P.thr +
        c.tocca * Math.max(0, P.rpm / c.peak - 0.8) * 0.5) *
      dt;
  }

  if (g > 0) {
    u.gir += (Math.pow((g + 150) / 500, 1.5) * dt) / 3;
  }

  if (c.car > 0.03 && P.bo > 0) {
    u.gir += (clamp((P.bo - (c.b - c.car)) / 0.3, 0, 3) * dt) / 5;
  }

  for (const [k, w, m] of [
    ['cal', 'c', 'Il motore si indurisce: chiudi il gas!'],
    ['bat', 'b', 'Batte in testa: chiudi il gas!'],
    [
      'gir',
      'g',
      c.car > 0.03 ? 'Le bielle soffrono: chiudi il gas!' : 'Fuori giri: l’albero vibra!',
    ],
  ]) {
    if (u[k] > 0.45 && !u[w]) {
      u[w] = 1;
      race.msg(m, 'bad');
    }
  }

  P.duro = clamp(1 - Math.max(0, u.cal - 0.4) * 0.35, 0.7, 1);

  const t =
    u.gir > u.k
      ? c.car > 0.03 && g <= 0
        ? 'bie'
        : 'alb'
      : u.cal > u.k
        ? 'grip'
        : u.bat > u.k
          ? 'pist'
          : 0;

  if (t) {
    P.rotto = t;
    P.duro = 0;
    salvataggio.mount.rotto = t;
    salva();
    race.msg(GUASTI[t][0] + '!', 'bad');
    race.fx.crash = 1;
  }
}

const costoGuasto = m => {
  if (is4(m.m)) {
    return guasto4(m);
  }

  const cil = part('cil', m.cil);
  const alb = part('alb', m.alb);

  const x =
    {
      grip: Math.max(60, cil.price * 0.35),
      pist: Math.max(80, cil.price * 0.45),
      alb: Math.max(130, (cil.alb ? cil.price * 0.45 : alb.price * 0.9) + cil.price * 0.15),
    }[m.rotto] || 0;

  return Math.round(x / 5) * 5;
};

function advice(mount, a, trk) {
  // lettura della candela e consigli del meccanico
  if (is4(mount.m)) {
    return advice4(mount, a, trk);
  }

  const c = calc(mount, a, trk);
  const I = c.I;
  const o = [];

  const plug =
    c.eMax < -0.06
      ? ['Candela bianca', 'Magra: rischi il grippaggio. Aumenta il getto del massimo.', '#f3f0e6']
      : c.eMax < -0.025
        ? ['Candela chiara', 'Un filo magra: spinge, ma scalda.', '#d9c9a4']
        : c.eMax < 0.035
          ? ['Candela nocciola', 'Carburazione giusta al massimo.', '#a8713a']
          : c.eMax < 0.09
            ? ['Candela scura', 'Un po’ grassa: riduci il getto del massimo.', '#5a3a22']
            : [
                'Candela nera e bagnata',
                'Molto grassa: il motore mura e quattro-tempeggia.',
                '#1b1512',
              ];

  const d = c.shift - I.use;

  if (d > 450) {
    o.push(
      'La trasmissione cambia ' +
        Math.round(d / 50) * 50 +
        ' giri sopra il regime ideale: rulli più pesanti.',
    );
  }

  if (d < -450) {
    o.push(
      'La trasmissione cambia ' +
        Math.round(-d / 50) * 50 +
        ' giri sotto il regime ideale: rulli più leggeri.',
    );
  }

  if (a.cl < I.use * 0.68) {
    o.push('La frizione attacca troppo presto: alza lo stacco.');
  }

  if (a.cl > I.use * 0.93) {
    o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  }

  if (c.eMid < -0.05) {
    o.push('Vuoto ai medi: alza lo spillo.');
  }

  if (c.eMid > 0.06) {
    o.push('Borbotta ai medi: abbassa lo spillo.');
  }

  if (Math.abs(c.ePil) > 0.12) {
    o.push(
      c.ePil < 0
        ? 'Riapre magro: getto del minimo più grande.'
        : 'Riapre grasso: getto del minimo più piccolo.',
    );
  }

  const m = rapporti(c, trk);
  const nm = ZP[m.zp].join('/') + ' e ' + ZS[m.zs].join('/');

  if (c.fin > m.r * 1.1) {
    o.push('Rapporti troppo corti: finisci i giri presto. Prova ' + nm + '.');
  }

  if (c.fin < m.r * 0.9) {
    o.push('Rapporti troppo lunghi: perdi spunto. Prova ' + nm + '.');
  }

  if (c.tocca) {
    o.push(
      'Squish troppo stretto: agli alti il pistone tocca la testa. Aggiungi spessore alla base.',
    );
  } else if (c.det > 0.6) {
    o.push('Detona: troppa compressione, squish largo o troppo anticipo.');
  }

  {
    const rc = compressione(part('cil', mount.cil), a).rc;
    const i = part('cil', mount.cil).rc;

    if (rc < i - 1) {
      o.push('Compressione bassa per questo cilindro: riduci il volume della camera.');
    }
  }

  {
    const z = consigliaZav(mount, a, trk, c);

    if (z) {
      o.push(z);
    }
  }

  if (c.shift > c.lim) {
    o.push('Superi il limitatore: ' + Math.round(c.lim) + ' giri.');
  }

  o.unshift(...rischi(c, trk));

  if (c.dO < -0.25) {
    o.push(
      'Poco olio nella miscela: per questo olio ci vuole il ' +
        String(c.oil.mix).replace('.', ',') +
        '%.',
    );
  }

  if (c.dO > 1) {
    o.push('Troppo olio: fuma, sporca la candela e perdi cavalli.');
  }

  if (I.use < I.peak - 300) {
    o.push(
      'Il motore darebbe il meglio a ' +
        Math.round(I.peak / 100) * 100 +
        ' giri, ma accensione o albero si fermano a ' +
        Math.round(Math.min(c.lim, c.max + 300)) +
        '.',
    );
  }

  if (a.fd > I.fd + 2) {
    o.push('Davanti saltella: togli idraulica.');
  }

  if (a.fd < I.fd - 2) {
    o.push('Davanti pompa: aggiungi idraulica.');
  }

  if (a.rd > I.rd + 2) {
    o.push('Dietro saltella: togli idraulica.');
  }

  if (a.rd < I.rd - 2) {
    o.push('Dietro pompa: aggiungi idraulica.');
  }

  if (Math.max(a.pf, a.pr) > I.press + 0.2) {
    o.push('Gomme troppo gonfie per questa strada.');
  }

  if (Math.min(a.pf, a.pr) < I.press - 0.2) {
    o.push('Gomme troppo sgonfie per questa strada.');
  }

  if (
    part('cil', mount.cil).cc &&
    part('cil', mount.cil).p > 22 &&
    part('carb', mount.carb).cap < 31
  ) {
    o.push('Il carburatore strozza questo cilindro: monta almeno il 28.');
  }

  if (part('carb', mount.carb).big && (part('cil', mount.cil).cc || 70) < 100) {
    o.push('Questo carburatore è troppo grande per il cilindro: tienilo per i 100 cc e oltre.');
  }

  const lu = mount.lu || LU0;

  if (rientro(lu) > 0.1) {
    o.push('Travasi troppo alti rispetto allo scarico: alza lo scarico o abbassa i travasi.');
  }

  if (lu.la > 2.4) {
    o.push('Scarico troppo largo: la fascia lavora male e il motore scalda.');
  }

  if (lu.sc > 1.8) {
    o.push('Scarico troppo alto: perdi compressione e coppia.');
  }

  if (!o.length) {
    o.push('Per me è a posto. Si va a correre.');
  }

  return { plug, tips: o, c };
}

;
// Zip SP in 3D. Profili ricalcati in pixel da foto laterali e frontali, poi portati in metri (passo
// reale 1,205 m).
// Assi: x avanti, y su, z a destra. Origine: a terra sotto il perno posteriore.
const PX = p => (p - 286) * 0.001644;
const PY = p => 0.207 + (650 - p) * 0.001644;
const WB = 1.205;
const C3 = h => new THREE.Color(h);
const FONT = '"Saira Extra Condensed","Arial Narrow",Impact,sans-serif';

function tab(T, p, k) {
  // interpolazione morbida in tabella [py,...]
  if (p <= T[0][0]) {
    return T[0][k];
  }

  const n = T.length - 1;

  if (p >= T[n][0]) {
    return T[n][k];
  }

  let i = 0;

  while (p > T[i + 1][0]) {
    i++;
  }

  let t = (p - T[i][0]) / (T[i + 1][0] - T[i][0]);
  const p0 = T[Math.max(0, i - 1)][k];
  const p1 = T[i][k];
  const p2 = T[i + 1][k];
  const p3 = T[Math.min(n, i + 2)][k];
  return (
    p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
  );
}

class Geo {
  // accumula triangoli in una sola geometria
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.c = [];
  }

  add(g, color, m) {
    if (g.index) {
      g = g.toNonIndexed();
    } else {
      g = g.clone();
    }

    if (m) {
      g.applyMatrix4(m);
    }

    const P = g.attributes.position;
    const N = g.attributes.normal;
    const U = g.attributes.uv;
    const c = color ? C3(color) : null;

    for (let i = 0; i < P.count; i++) {
      this.p.push(P.getX(i), P.getY(i), P.getZ(i));
      this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);

      if (c) {
        this.c.push(c.r, c.g, c.b);
      }
    }

    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));

    if (this.c.length) {
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    }

    return g;
  }
}

function surf(nu, nv, f, uv) {
  // superficie parametrica; uv=[x,y,w,h] nell'atlante (0..1, y dall'alto)
  const pos = [];
  const uvs = [];
  const idx = [];

  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      const p = f(u, v);
      pos.push(p[0], p[1], p[2]);
      const a = p[3] === undefined ? u : p[3];
      const b = p[4] === undefined ? v : p[4];

      if (uv) {
        uvs.push(uv[0] + uv[2] * a, 1 - (uv[1] + uv[3] * b));
      } else {
        uvs.push(a, b);
      }
    }
  }

  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const sp = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);

function loft(S, n, seg = 20, nv = 24) {
  // S: [x,yTop,yBot,halfW] in metri; sezioni a superellisse
  const T = S.map((s, i) => [i, ...s]);
  return surf(seg, nv, (u, v) => {
    const i = v * (S.length - 1);
    const a = u * Math.PI * 2;
    const x = tab(T, i, 1);
    const t = tab(T, i, 2);
    const b = tab(T, i, 3);
    const w = Math.max(0.001, tab(T, i, 4));
    return [x, (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 2 / n), w * sp(Math.sin(a), 2 / n)];
  });
}

const pxS = a => a.map(s => [PX(s[0]), PY(s[1]), PY(s[2]), s[3]]);

function tube(pts, seg = 10) {
  // tubo a raggio variabile [x,y,z,r]
  const T = pts.map((p, i) => [i, ...p]);
  const L = pts.length - 1;
  const V = (i, k) => tab(T, i, k);
  return surf(seg, L * 5, (u, v) => {
    const i = v * L;
    const e = 0.02;

    const d = new THREE.Vector3(
      V(i + e, 1) - V(i - e, 1),
      V(i + e, 2) - V(i - e, 2),
      V(i + e, 3) - V(i - e, 3),
    ).normalize();

    const a = new THREE.Vector3(0, 0, 1).cross(d).normalize();
    const b = d.clone().cross(a);
    const r = V(i, 4);
    const q = u * Math.PI * 2;
    return [
      V(i, 1) + (a.x * Math.cos(q) + b.x * Math.sin(q)) * r,
      V(i, 2) + (a.y * Math.cos(q) + b.y * Math.sin(q)) * r,
      V(i, 3) + (a.z * Math.cos(q) + b.z * Math.sin(q)) * r,
    ];
  });
}

const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  );

const cyl = (r1, r2, h, s = 16) => new THREE.CylinderGeometry(r1, r2, h, s);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);

function rod(g, a, b, r, col, s = 8) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);

  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    d.clone().normalize(),
  );

  g.add(
    cyl(r, r, d.length(), s),
    col,
    new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)),
  );
}

// Scudo: [py, centro x, bordo x, mezza larghezza m, retroscudo x, incavo ruota px]
const SHIELD = {
  1: [
    [206, 890, 868, 0.112, 822, 0],
    [225, 925, 870, 0.135, 822, 0],
    [255, 960, 880, 0.158, 826, 0],
    [300, 990, 895, 0.182, 833, 0],
    [340, 1014, 908, 0.194, 840, 0],
    [390, 1042, 935, 0.203, 852, 0],
    [430, 1058, 943, 0.207, 866, 0],
    [455, 1062, 944, 0.207, 868, 4],
    [475, 1046, 941, 0.207, 858, 18],
    [490, 1008, 932, 0.206, 852, 34],
    [520, 972, 915, 0.202, 838, 58],
    [575, 928, 882, 0.192, 800, 72],
    [605, 892, 862, 0.18, 780, 62],
    [634, 852, 842, 0.168, 770, 30],
  ],
  2: [
    [206, 888, 866, 0.1, 822, 0],
    [225, 918, 868, 0.125, 822, 0],
    [255, 955, 876, 0.15, 826, 0],
    [300, 992, 888, 0.176, 833, 0],
    [340, 1018, 900, 0.19, 840, 0],
    [390, 1040, 922, 0.2, 852, 0],
    [430, 1046, 934, 0.2, 866, 0],
    [455, 1040, 936, 0.196, 868, 8],
    [475, 1022, 934, 0.192, 858, 20],
    [490, 1000, 928, 0.19, 852, 34],
    [520, 966, 912, 0.188, 838, 56],
    [575, 922, 880, 0.182, 800, 68],
    [605, 888, 860, 0.175, 780, 60],
    [634, 850, 842, 0.166, 770, 30],
  ],
};

const BULGE = { 1: 0.82, 2: 1.12 };

// Atlante carrozzeria
const AT = {
  sh: [0, 0, 0.5, 0.5],
  hb: [0.5, 0, 0.25, 0.25],
  ff: [0.75, 0, 0.25, 0.25],
  fl: [0.5, 0.25, 0.5, 0.25],
  br: [0, 0.5, 0.5, 0.5],
  bl: [0.5, 0.5, 0.5, 0.5],
};

const BODY = {
  // fiancata: sopra e sotto in funzione di s (0 coda, 1 anteriore), bordi x in funzione di q
  1: {
    top: [
      [0, 346],
      [0.12, 300],
      [0.3, 326],
      [0.5, 350],
      [0.7, 360],
      [0.85, 350],
      [1, 338],
    ],
    bot: [
      [0, 412],
      [0.17, 441],
      [0.32, 490],
      [0.5, 545],
      [0.7, 582],
      [0.85, 602],
      [1, 615],
    ],
    w: [
      [0, 0.075],
      [0.1, 0.115],
      [0.25, 0.145],
      [0.45, 0.17],
      [0.7, 0.178],
      [1, 0.172],
    ],
    rear: [
      [0, 222],
      [0.35, 226],
      [1, 246],
    ],
    front: [
      [0, 650],
      [0.18, 622],
      [0.45, 604],
      [0.7, 612],
      [1, 652],
    ],
  },
  2: {
    top: [
      [0, 312],
      [0.12, 298],
      [0.3, 316],
      [0.5, 342],
      [0.7, 352],
      [0.85, 346],
      [1, 332],
    ],
    bot: [
      [0, 372],
      [0.17, 440],
      [0.32, 498],
      [0.5, 552],
      [0.7, 584],
      [0.85, 604],
      [1, 617],
    ],
    w: [
      [0, 0.06],
      [0.1, 0.11],
      [0.25, 0.152],
      [0.45, 0.176],
      [0.7, 0.172],
      [1, 0.16],
    ],
    rear: [
      [0, 250],
      [0.35, 232],
      [1, 240],
    ],
    front: [
      [0, 652],
      [0.18, 628],
      [0.45, 612],
      [0.7, 618],
      [1, 650],
    ],
  },
};

const SEAT = {
  1: [
    [255, 250, 264, 0.045],
    [275, 234, 280, 0.1],
    [310, 232, 300, 0.13],
    [360, 240, 328, 0.142],
    [420, 251, 345, 0.146],
    [500, 272, 358, 0.15],
    [560, 276, 356, 0.15],
    [615, 273, 346, 0.142],
    [646, 290, 338, 0.115],
    [664, 314, 330, 0.055],
  ],
  2: [
    [252, 262, 274, 0.045],
    [275, 238, 284, 0.1],
    [310, 232, 302, 0.13],
    [370, 236, 326, 0.145],
    [440, 250, 342, 0.15],
    [495, 276, 352, 0.155],
    [555, 280, 352, 0.155],
    [612, 276, 344, 0.145],
    [646, 292, 336, 0.115],
    [664, 314, 328, 0.055],
  ],
};

// Altri scooter: stessi profili in pixel dello Zip, ridisegnati a occhio sulle forme dei modelli
// veri.
// R raggio e largo mezza larghezza delle ruote, fx avanzamento della ruota anteriore, hb
// coprimanubrio, fen parafango, tl fanale posteriore
const FORME = {
  sfera: {
    R: [0.207, 0.211],
    w: [0.05, 0.055],
    fx: 0,
    raz: 3,
    bul: 1.35,
    sh: [
      [206, 884, 866, 0.11, 822, 0],
      [255, 918, 874, 0.155, 826, 0],
      [300, 940, 882, 0.185, 833, 0],
      [340, 952, 888, 0.2, 840, 0],
      [390, 972, 898, 0.213, 852, 0],
      [430, 984, 905, 0.217, 866, 0],
      [475, 990, 908, 0.215, 862, 12],
      [520, 970, 902, 0.209, 838, 34],
      [575, 930, 880, 0.2, 800, 60],
      [605, 898, 862, 0.188, 780, 60],
      [634, 854, 842, 0.172, 770, 30],
    ],
    bo: {
      top: [
        [0, 330],
        [0.12, 310],
        [0.3, 320],
        [0.5, 340],
        [0.7, 348],
        [0.85, 345],
        [1, 338],
      ],
      bot: [
        [0, 424],
        [0.17, 470],
        [0.32, 514],
        [0.5, 556],
        [0.7, 588],
        [0.85, 604],
        [1, 615],
      ],
      w: [
        [0, 0.09],
        [0.1, 0.14],
        [0.25, 0.17],
        [0.45, 0.187],
        [0.7, 0.186],
        [1, 0.172],
      ],
      rear: [
        [0, 234],
        [0.35, 216],
        [1, 238],
      ],
      front: [
        [0, 650],
        [0.18, 622],
        [0.45, 604],
        [0.7, 612],
        [1, 652],
      ],
    },
    se: [
      [250, 262, 280, 0.05],
      [272, 240, 296, 0.11],
      [320, 238, 318, 0.14],
      [380, 244, 334, 0.15],
      [470, 264, 350, 0.155],
      [560, 276, 352, 0.152],
      [620, 280, 344, 0.14],
      [648, 294, 336, 0.11],
      [664, 314, 328, 0.05],
    ],
    hb: [
      [108, 814, 854, 0.09],
      [118, 792, 872, 0.125],
      [135, 786, 886, 0.132],
      [160, 796, 892, 0.122],
      [185, 806, 890, 0.095],
      [205, 815, 884, 0.07],
      [236, 824, 866, 0.058],
    ],
    fen: [
      [930, 560, 590, 0.05],
      [948, 505, 570, 0.09],
      [985, 478, 552, 0.108],
      [1030, 470, 545, 0.11],
      [1070, 484, 550, 0.1],
      [1098, 512, 560, 0.075],
      [1115, 545, 566, 0.02],
    ],
    tl: [
      [212, 340, 392, 0.08],
      [218, 330, 404, 0.112],
      [246, 326, 410, 0.135],
      [286, 336, 408, 0.15],
    ],
  },
  free: {
    R: [0.242, 0.242],
    w: [0.038, 0.042],
    fx: 0.05,
    raz: 5,
    bul: 1.1,
    sh: [
      [206, 872, 862, 0.1, 824, 0],
      [240, 888, 868, 0.14, 826, 0],
      [300, 908, 876, 0.165, 832, 0],
      [380, 930, 888, 0.18, 846, 0],
      [440, 940, 895, 0.182, 856, 0],
      [490, 936, 894, 0.18, 850, 14],
      [540, 916, 884, 0.176, 830, 26],
      [590, 888, 864, 0.168, 790, 30],
      [634, 848, 838, 0.155, 770, 12],
    ],
    bo: {
      top: [
        [0, 334],
        [0.2, 326],
        [0.5, 338],
        [0.8, 344],
        [1, 340],
      ],
      bot: [
        [0, 396],
        [0.17, 425],
        [0.32, 452],
        [0.5, 518],
        [0.7, 578],
        [0.85, 602],
        [1, 615],
      ],
      w: [
        [0, 0.075],
        [0.1, 0.105],
        [0.3, 0.13],
        [0.5, 0.142],
        [0.75, 0.146],
        [1, 0.142],
      ],
      rear: [
        [0, 256],
        [0.35, 246],
        [1, 256],
      ],
      front: [
        [0, 650],
        [0.18, 626],
        [0.45, 612],
        [0.7, 618],
        [1, 650],
      ],
    },
    se: [
      [285, 264, 300, 0.06],
      [310, 248, 325, 0.12],
      [380, 250, 338, 0.135],
      [480, 268, 346, 0.14],
      [580, 274, 346, 0.138],
      [640, 290, 340, 0.11],
      [660, 312, 332, 0.05],
    ],
    hb: [
      [108, 812, 848, 0.075],
      [118, 798, 862, 0.105],
      [135, 793, 872, 0.112],
      [160, 800, 874, 0.1],
      [185, 808, 872, 0.075],
      [205, 815, 866, 0.058],
      [236, 824, 858, 0.052],
    ],
    fen: [
      [925, 540, 575, 0.03],
      [950, 502, 550, 0.058],
      [990, 478, 536, 0.066],
      [1035, 474, 534, 0.066],
      [1070, 492, 540, 0.058],
      [1092, 520, 550, 0.03],
    ],
    tl: [
      [242, 342, 384, 0.05],
      [249, 334, 392, 0.075],
      [270, 332, 394, 0.09],
      [290, 336, 394, 0.095],
    ],
    rack: [300, 216, 300, 0.075],
  },
  scarabeo: {
    R: [0.267, 0.267],
    w: [0.038, 0.042],
    fx: 0.085,
    raz: 6,
    bul: 1.05,
    sh: [
      [206, 868, 858, 0.12, 826, 0],
      [240, 890, 866, 0.165, 830, 0],
      [300, 918, 878, 0.2, 838, 0],
      [380, 945, 892, 0.218, 850, 0],
      [440, 952, 898, 0.222, 858, 0],
      [490, 942, 896, 0.218, 852, 10],
      [540, 916, 884, 0.208, 832, 18],
      [590, 888, 866, 0.195, 795, 20],
      [634, 846, 836, 0.178, 770, 10],
    ],
    bo: {
      top: [
        [0, 356],
        [0.12, 326],
        [0.3, 324],
        [0.6, 338],
        [1, 338],
      ],
      bot: [
        [0, 396],
        [0.17, 424],
        [0.32, 442],
        [0.5, 508],
        [0.7, 574],
        [0.85, 602],
        [1, 615],
      ],
      w: [
        [0, 0.07],
        [0.1, 0.125],
        [0.25, 0.16],
        [0.45, 0.17],
        [0.7, 0.164],
        [1, 0.155],
      ],
      rear: [
        [0, 240],
        [0.35, 224],
        [1, 250],
      ],
      front: [
        [0, 650],
        [0.18, 624],
        [0.45, 608],
        [0.7, 614],
        [1, 652],
      ],
    },
    se: [
      [262, 270, 302, 0.06],
      [290, 250, 324, 0.125],
      [380, 250, 336, 0.147],
      [480, 268, 344, 0.15],
      [580, 276, 346, 0.148],
      [640, 292, 340, 0.115],
      [662, 314, 332, 0.05],
    ],
    hb: [
      [108, 812, 846, 0.06],
      [118, 800, 858, 0.09],
      [135, 794, 866, 0.1],
      [160, 800, 868, 0.09],
      [185, 808, 866, 0.07],
      [205, 815, 862, 0.055],
      [236, 824, 856, 0.05],
    ],
    fen: [
      [905, 590, 615, 0.04],
      [925, 535, 585, 0.07],
      [960, 494, 552, 0.08],
      [1010, 474, 540, 0.083],
      [1060, 480, 545, 0.08],
      [1100, 508, 560, 0.065],
      [1125, 545, 572, 0.03],
    ],
    tl: [
      [222, 352, 384, 0.06],
      [229, 344, 392, 0.08],
      [250, 342, 394, 0.092],
      [270, 344, 392, 0.1],
    ],
    rack: [292, 196, 300, 0.08],
  },
  runner: {
    R: [0.236, 0.243],
    w: [0.06, 0.066],
    fx: 0.07,
    raz: 3,
    bul: 1.35,
    sh: [
      [206, 930, 888, 0.07, 846, 0],
      [235, 965, 900, 0.115, 848, 0],
      [270, 1000, 915, 0.155, 852, 0],
      [310, 1035, 930, 0.182, 856, 0],
      [350, 1062, 942, 0.2, 862, 0],
      [390, 1080, 950, 0.207, 870, 0],
      [420, 1084, 952, 0.206, 874, 0],
      [450, 1062, 948, 0.202, 868, 8],
      [490, 1010, 935, 0.196, 856, 24],
      [530, 966, 916, 0.192, 838, 34],
      [575, 922, 893, 0.188, 808, 42],
      [605, 890, 870, 0.18, 786, 36],
      [634, 852, 845, 0.168, 775, 15],
    ],
    bo: {
      top: [
        [0, 262],
        [0.12, 268],
        [0.3, 296],
        [0.5, 326],
        [0.7, 344],
        [0.85, 346],
        [1, 340],
      ],
      bot: [
        [0, 320],
        [0.17, 392],
        [0.32, 450],
        [0.5, 522],
        [0.7, 578],
        [0.85, 602],
        [1, 615],
      ],
      w: [
        [0, 0.05],
        [0.1, 0.095],
        [0.25, 0.145],
        [0.45, 0.178],
        [0.7, 0.18],
        [1, 0.17],
      ],
      rear: [
        [0, 212],
        [0.35, 236],
        [1, 266],
      ],
      front: [
        [0, 652],
        [0.18, 630],
        [0.45, 614],
        [0.7, 618],
        [1, 650],
      ],
    },
    se: [
      [258, 240, 256, 0.04],
      [285, 226, 272, 0.09],
      [330, 226, 302, 0.12],
      [400, 246, 326, 0.14],
      [480, 276, 346, 0.15],
      [560, 284, 350, 0.15],
      [620, 280, 344, 0.14],
      [650, 294, 336, 0.11],
      [666, 314, 328, 0.05],
    ],
    hb: [
      [108, 815, 840, 0.05],
      [118, 805, 850, 0.08],
      [135, 798, 858, 0.09],
      [160, 802, 864, 0.08],
      [185, 810, 870, 0.07],
      [205, 815, 876, 0.06],
      [236, 824, 868, 0.05],
    ],
    fen: [
      [940, 540, 560, 0.05],
      [958, 500, 540, 0.085],
      [990, 480, 534, 0.1],
      [1045, 470, 531, 0.1],
      [1085, 488, 531, 0.085],
      [1112, 522, 536, 0.04],
    ],
    tl: [
      [206, 268, 312, 0.05],
      [213, 262, 320, 0.075],
      [240, 262, 326, 0.1],
      [262, 270, 330, 0.11],
    ],
  },
};

for (const k in FORME) {
  SHIELD[k] = FORME[k].sh;
  BULGE[k] = FORME[k].bul;
  BODY[k] = FORME[k].bo;
  SEAT[k] = FORME[k].se;
}

function pathText(x, t, px, py, h, col, o = {}) {
  x.save();
  x.translate(px, py);

  if (o.rot) {
    x.rotate(o.rot);
  }

  if (o.sx) {
    x.scale(o.sx, 1);
  }

  x.font = `italic 800 ${h}px ${FONT}`;
  x.textAlign = o.al || 'center';
  x.textBaseline = 'middle';
  x.fillStyle = col;

  if (o.st) {
    x.strokeStyle = o.st;
    x.lineWidth = h * 0.14;
    x.lineJoin = 'round';
    x.strokeText(t, 0, 0);
  }

  x.fillText(t, 0, 0, o.max);
  x.restore();
}

const lum = h => {
  const c = C3(h);
  return c.r * 0.3 + c.g * 0.6 + c.b * 0.1;
};

const inkOn = h => (lum(h) > 0.22 ? '#111' : '#fff');

function drawAtlas(look, size) {
  // look:{f,r,c:[c1,c2,c3],num,name}
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const [c1, c2, c3] = look.c;
  const K = size / 1024;
  x.scale(K, K);

  const reg = (k, fn) => {
    const r = AT[k];
    x.save();
    x.beginPath();
    x.rect(r[0] * 1024, r[1] * 1024, r[2] * 1024, r[3] * 1024);
    x.clip();
    x.translate(r[0] * 1024, r[1] * 1024);
    fn(r[2] * 1024, r[3] * 1024);
    x.restore();
  };

  const plate = lum(c1) > 0.7 && lum(c2) > 0.7 ? '#ffd400' : '#ffffff';
  const team = !FORME[look.f] && okTeam(look.l);
  const te = okTeam(look.te);

  if (FORME[look.f]) {
    // livrea degli altri modelli: niente sponsor dello Zip, nome del modello e tabelle
    const mo = look.f;
    const ik = inkOn(c1);
    const i2 = inkOn(c2);
    const i3 = inkOn(c3);
    const nome = { sfera: 'SFERA', free: 'FREE', scarabeo: 'SCARABEO', runner: 'RUNNER' }[mo];
    reg('sh', (W, H) => {
      const T = SHIELD[mo];

      const m = (z, py) => [
        W * (0.5 + Math.asin(clamp(z / tab(T, py, 3), -1, 1)) / Math.PI),
        ((py - 206) / 428) * H,
      ];

      const curve = (P, col, mir) => {
        for (const s of mir ? [1, -1] : [1]) {
          x.fillStyle = col;
          x.beginPath();
          const Q = P.map(p => m(p[0] * s, p[1]));
          const n = Q.length;
          let a = Q[n - 1];
          let b = Q[0];
          x.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);

          for (let i = 0; i < n; i++) {
            const p = Q[i];
            const q = Q[(i + 1) % n];
            x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
          }

          x.fill();
        }
      };

      x.fillStyle = c1;
      x.fillRect(0, 0, W, H);

      const tav = (z, py, w, h) => {
        const q = m(z, py);
        x.fillStyle = plate;
        x.beginPath();
        x.ellipse(q[0], q[1], w, h, 0, 0, 7);
        x.fill();
        pathText(x, String(look.num), q[0], q[1] + 3, h * 1.35, '#111', { max: w * 1.7 });
      };

      if (mo === 'runner') {
        curve(
          [
            [0, 470],
            [0.08, 455],
            [0.2, 420],
            [0.21, 640],
            [0, 640],
            [-0.21, 640],
            [-0.2, 420],
            [-0.08, 455],
          ],
          c2,
        );
        curve(
          [
            [0.012, 392],
            [0.05, 356],
            [0.11, 322],
            [0.165, 318],
            [0.17, 342],
            [0.13, 376],
            [0.07, 404],
            [0.02, 414],
          ],
          '#0c0e11',
          1,
        );
        curve(
          [
            [0.03, 388],
            [0.06, 362],
            [0.11, 334],
            [0.152, 328],
            [0.152, 342],
            [0.115, 368],
            [0.06, 394],
          ],
          '#eef3f5',
          1,
        );
        curve(
          [
            [0.11, 342],
            [0.15, 332],
            [0.148, 342],
            [0.115, 360],
          ],
          '#ff8a1f',
          1,
        );
        curve(
          [
            [0, 425],
            [0.06, 424],
            [0.1, 436],
            [0.06, 456],
            [0, 462],
            [-0.06, 456],
            [-0.1, 436],
            [-0.06, 424],
          ],
          '#0a0a0a',
        );

        {
          const q = m(0, 284);
          tav(0, 284, 44, 34);
        }

        pathText(x, 'GILERA', ...m(0, 238), 30, ik, { sx: 1.4 });
      } else if (mo === 'scarabeo') {
        curve(
          [
            [0, 560],
            [0.12, 548],
            [0.23, 500],
            [0.23, 640],
            [0, 645],
            [-0.23, 640],
            [-0.23, 500],
            [-0.12, 548],
          ],
          c2,
        );
        x.strokeStyle = c2;
        x.lineWidth = 7;
        x.beginPath();
        x.moveTo(...m(0, 214));
        x.lineTo(...m(0, 545));
        x.stroke();
        tav(0, 360, 62, 50);
        pathText(x, 'aprilia', ...m(0, 262), 30, ik, { sx: 1.2 });

        for (const s of [-1, 1]) {
          curve(
            [
              [0.12 * s, 300],
              [0.15 * s, 292],
              [0.165 * s, 304],
              [0.14 * s, 314],
            ],
            '#ff8a1f',
          );
        }
      } else if (mo === 'sfera') {
        curve(
          [
            [0, 500],
            [0.12, 486],
            [0.22, 440],
            [0.22, 640],
            [0, 645],
            [-0.22, 640],
            [-0.22, 440],
            [-0.12, 486],
          ],
          c2,
        );
        tav(0, 372, 64, 52);
        curve(
          [
            [0.1, 268],
            [0.15, 262],
            [0.165, 284],
            [0.13, 300],
            [0.1, 290],
          ],
          '#ff8a1f',
          1,
        );
        x.fillStyle = 'rgba(0,0,0,.75)';

        for (let i = 0; i < 4; i++) {
          const a = m(-0.09 + i * 0.006, 452 + i * 10);
          const b = m(0.09 - i * 0.006, 452 + i * 10);
          x.fillRect(a[0], a[1], b[0] - a[0], 5);
        }

        pathText(x, 'PIAGGIO', ...m(0, 246), 28, ik, { sx: 1.3 });
      } else {
        curve(
          [
            [0, 520],
            [0.08, 512],
            [0.19, 470],
            [0.19, 640],
            [0, 645],
            [-0.19, 640],
            [-0.19, 470],
            [-0.08, 512],
          ],
          c2,
        );
        tav(0, 390, 58, 48);
        x.fillStyle = c3;
        const a = m(-0.17, 452);
        const b = m(0.17, 452);
        x.fillRect(a[0], a[1], b[0] - a[0], 14);
        pathText(x, 'PIAGGIO', ...m(0, 262), 28, ik, { sx: 1.3 });
      }

      for (const u of [0.09, 0.91]) {
        pathText(x, 'MALOSSI', W * u, H * 0.62, 22, i2, { max: 86 });
      }
    });
    reg('hb', (W, H) => {
      x.fillStyle = mo === 'runner' ? '#17191c' : c1;
      x.fillRect(0, 0, W, H);
    });
    reg('ff', (W, H) => {
      x.fillStyle = mo === 'scarabeo' || mo === 'sfera' ? c1 : c2;
      x.fillRect(0, 0, W, H);
    });
    reg('fl', (W, H) => {
      x.fillStyle = c3;
      x.fillRect(0, 0, W, H);
      pathText(
        x,
        mo === 'runner' ? (look.m === 'runner125' ? 'FX 125' : 'FXR 180') : 'MALOSSI',
        W * 0.46,
        H * 0.52,
        66,
        i3,
        { sx: 1.4, max: 240 },
      );
    });

    const lato = (k, mir) =>
      reg(k, (W, H) => {
        const X = s => (mir ? W * (1 - s) : W * s);
        x.fillStyle = mo === 'runner' ? c2 : c1;
        x.fillRect(0, 0, W, H);
        x.fillStyle = mo === 'runner' ? c1 : c2;
        x.beginPath();

        if (mo === 'runner') {
          x.moveTo(X(0), 0);
          x.lineTo(X(0.62), 0);
          x.lineTo(X(0.34), H * 0.58);
          x.lineTo(X(0), H * 0.42);
        } else {
          x.moveTo(X(0), H);
          x.lineTo(X(0), H * 0.74);
          x.quadraticCurveTo(X(0.45), H * 0.6, X(1), H * 0.72);
          x.lineTo(X(1), H);
        }

        x.fill();
        x.fillStyle = c3;
        x.beginPath();

        if (mo === 'runner') {
          x.moveTo(X(0.62), 0);
          x.lineTo(X(0.69), 0);
          x.lineTo(X(0.37), H * 0.68);
          x.lineTo(X(0.34), H * 0.58);
        } else {
          x.moveTo(X(0), H * 0.74);
          x.quadraticCurveTo(X(0.45), H * 0.6, X(1), H * 0.72);
          x.lineTo(X(1), H * 0.76);
          x.quadraticCurveTo(X(0.45), H * 0.64, X(0), H * 0.78);
        }

        x.fill();
        const px = mo === 'runner' ? 0.25 : 0.3;
        const py = 0.43;
        x.fillStyle = plate;
        x.beginPath();
        x.ellipse(X(px), H * py, W * 0.125, H * 0.17, 0, 0, 7);
        x.fill();
        pathText(x, String(look.num), X(px), H * (py + 0.01), 112, '#111', { max: 105 });
        pathText(
          x,
          nome,
          X(0.73),
          H * 0.4,
          mo === 'scarabeo' ? 52 : 66,
          mo === 'runner' ? i2 : ik,
          { sx: 1.15, max: 210 },
        );
        pathText(x, 'MALOSSI', X(0.72), H * 0.88, 34, i2, { sx: 1.2, max: 180 });

        if (te) {
          stemma(x, te, X(0.73), H * 0.555, 45);
        }
      });

    lato('br', false);
    lato('bl', true);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  // --- scudo: coordinate (z in metri, py) proiettate sul parametro di sezione
  reg('sh', (W, H) => {
    const T = SHIELD[look.f];

    const m = (z, py) => {
      const w = tab(T, py, 3);
      return [W * (0.5 + Math.asin(clamp(z / w, -1, 1)) / Math.PI), ((py - 206) / 428) * H];
    };

    const poly = (P, col) => {
      x.fillStyle = col;
      x.beginPath();
      P.forEach((p, i) => {
        const q = m(...p);

        if (i) {
          x.lineTo(...q);
        } else {
          x.moveTo(...q);
        }
      });
      x.closePath();
      x.fill();
    };

    const both = (P, col) => {
      poly(P, col);
      poly(
        P.map(p => [-p[0], p[1]]),
        col,
      );
    };

    const curve = (P, col, mir) => {
      const go = s => {
        x.fillStyle = col;
        x.beginPath();
        const Q = P.map(p => m(p[0] * s, p[1]));
        const n = Q.length;
        let a = Q[n - 1];
        let b = Q[0];
        x.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);

        for (let i = 0; i < n; i++) {
          const p = Q[i];
          const q = Q[(i + 1) % n];
          x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        }

        x.fill();
      };

      go(1);

      if (mir) {
        go(-1);
      }
    };

    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c1);
    g.addColorStop(0.52, c1);
    g.addColorStop(0.66, c2);
    g.addColorStop(1, c2);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    if (look.f === 1) {
      // forature di raffreddamento
      x.fillStyle = 'rgba(0,0,0,.88)';

      const dot = (z, py, r = 4.4) => {
        const q = m(z, py);
        const q2 = m(-z, py);
        x.beginPath();
        x.ellipse(q[0], q[1], r * 1.05, r * 0.95, 0, 0, 7);
        x.ellipse(q2[0], q2[1], r * 1.05, r * 0.95, 0, 0, 7);
        x.fill();
      };

      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 14; i++) {
          dot(0.006 + i * 0.0105, 262 + r * 8 + i * i * 0.05);
        }
      }

      for (let r = 0; r < 4; r++) {
        for (let i = 0; i < 9 - r; i++) {
          dot(0.05 + i * 0.0105 + r * 0.004, 358 - i * 6.4 + r * 8.5);
        }
      }

      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 3; i++) {
          dot(0.008 + i * 0.011, 352 + r * 8);
        }
      }

      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 13 - r; i++) {
          dot(0.006 + i * 0.0108, 452 + r * 7.5 - i * i * 0.13);
        }
      }

      // narici triangolari con rete
      const nar = [
        [0.014, 286],
        [0.03, 281],
        [0.07, 281],
        [0.116, 284],
        [0.108, 300],
        [0.06, 342],
        [0.032, 349],
        [0.012, 345],
        [0.02, 315],
      ];

      curve(nar, '#0a0a0a', 1);
      // faro oscurato a mascherina
      curve(
        [
          [0, 392],
          [0.03, 390],
          [0.075, 374],
          [0.125, 376],
          [0.14, 392],
          [0.132, 418],
          [0.1, 440],
          [0.05, 446],
          [0, 447],
          [-0.05, 446],
          [-0.1, 440],
          [-0.132, 418],
          [-0.14, 392],
          [-0.125, 376],
          [-0.075, 374],
          [-0.03, 390],
        ],
        '#101214',
      );
      curve(
        [
          [0.02, 398],
          [0.075, 384],
          [0.115, 386],
          [0.12, 394],
          [0.07, 396],
          [0.03, 408],
        ],
        'rgba(255,255,255,.16)',
        1,
      );
      curve(
        [
          [0.168, 378],
          [0.185, 378],
          [0.187, 400],
          [0.17, 404],
        ],
        '#0a0a0a',
        1,
      );
    } else {
      // seconda serie: feritoie alte, bocca centrale alettata, gruppi ottici laterali
      curve(
        [
          [0.03, 252],
          [0.07, 238],
          [0.095, 236],
          [0.09, 250],
          [0.06, 262],
          [0.035, 266],
        ],
        '#0a0a0a',
        1,
      );
      curve(
        [
          [0, 312],
          [0.03, 308],
          [0.075, 284],
          [0.1, 286],
          [0.105, 310],
          [0.085, 350],
          [0.05, 392],
          [0.02, 412],
          [0, 415],
          [-0.02, 412],
          [-0.05, 392],
          [-0.085, 350],
          [-0.105, 310],
          [-0.1, 286],
          [-0.075, 284],
          [-0.03, 308],
        ],
        '#0c0d0f',
      );
      x.strokeStyle = '#3a3d42';
      x.lineWidth = 4;

      for (let i = 0; i < 5; i++) {
        const y = 328 + i * 17;
        const w = 0.088 - i * 0.013;
        x.beginPath();
        x.moveTo(...m(-w, y - 14));
        x.lineTo(...m(0, y));
        x.lineTo(...m(w, y - 14));
        x.stroke();
      }

      curve(
        [
          [0.1, 372],
          [0.14, 336],
          [0.178, 316],
          [0.186, 330],
          [0.172, 362],
          [0.13, 396],
          [0.085, 410],
          [0.078, 398],
        ],
        '#e9edf0',
        1,
      );
      curve(
        [
          [0.13, 352],
          [0.16, 332],
          [0.172, 336],
          [0.16, 356],
          [0.135, 372],
        ],
        '#ff8a1f',
        1,
      );
      both(
        [
          [0.112, 300],
          [0.19, 268],
          [0.19, 276],
          [0.115, 312],
        ],
        c3,
      );
      both(
        [
          [0.05, 428],
          [0.19, 392],
          [0.19, 402],
          [0.05, 440],
        ],
        c3,
      );
    }

    const ik = inkOn(c1);
    const i2 = inkOn(c2);

    for (const s of [1, -1]) {
      const q = m(0.062 * s, 240);
    }

    {
      const q = m(0, look.f === 1 ? 236 : 228);
      pathText(
        x,
        team ? TEAM[team].n.toUpperCase() : 'MALOSSI',
        q[0],
        q[1],
        look.f === 1 ? 34 : 24,
        ik,
        { sx: 1.5, max: team ? 150 : undefined },
      );
    }

    if (look.f === 2) {
      const q = m(0, 292);
      x.fillStyle = '#0b57d0';
      x.beginPath();
      x.arc(q[0], q[1], 8, 0, 7);
      x.fill();
    }

    // scritte laterali
    pathText(x, 'DUNLOP', W * 0.085, H * 0.24, 26, ik, { rot: -1.35 });
    pathText(x, 'DUNLOP', W * 0.915, H * 0.24, 26, ik, { rot: 1.35 });
    pathText(
      x,
      (look.name || '').split(' ').pop().toUpperCase(),
      W * 0.1,
      H * 0.42,
      19,
      '#ffd400',
      { st: '#111', max: 92 },
    );
    pathText(
      x,
      (look.name || '').split(' ').pop().toUpperCase(),
      W * 0.9,
      H * 0.42,
      19,
      '#ffd400',
      { st: '#111', max: 92 },
    );

    for (const u of [0.085, 0.915]) {
      x.fillStyle = '#fff';
      x.fillRect(W * u - 40, H * 0.585, 80, 30);
      pathText(x, '7.1 MALOSSI', W * u, H * 0.615, 19, '#c4122a', { max: 76 });
      x.fillStyle = '#fff';
      x.fillRect(W * u - 34, H * 0.67, 68, 22);
      x.fillStyle = '#1f8a3b';
      x.fillRect(W * u - 34, H * 0.67, 68, 5);
      x.fillStyle = '#d3202c';
      x.fillRect(W * u - 34, H * 0.67 + 17, 68, 5);
      pathText(x, "DELL'ORTO", W * u, H * 0.692, 13, '#111', { max: 62 });
      pathText(x, 'MHR', W * u, H * 0.775, 24, i2);
    }
  });
  reg('hb', (W, H) => {
    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);
    x.fillStyle = plate;
    x.beginPath();
    x.moveTo(W * 0.2, 0);
    x.lineTo(W * 0.8, 0);
    x.quadraticCurveTo(W * 0.82, H * 0.4, W * 0.5, H * 0.64);
    x.quadraticCurveTo(W * 0.18, H * 0.4, W * 0.2, 0);
    x.fill();
    pathText(x, String(look.num), W * 0.5, H * 0.3, 118, '#111', { max: 128, sx: 0.92 });
  });
  reg('ff', (W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    const fc = look.f === 2 && look.c[2] ? c3 : c2;
    g.addColorStop(0, fc);
    g.addColorStop(1, fc);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    pathText(x, 'MHR', W * 0.25, H * 0.45, 40, inkOn(fc));
    pathText(x, 'MHR', W * 0.75, H * 0.45, 40, inkOn(fc));
  });
  reg('fl', (W, H) => {
    x.fillStyle = c3;
    x.fillRect(0, 0, W, H);
    pathText(x, 'MALOSSI', W * 0.46, H * 0.52, 74, inkOn(c3), { sx: 1.5, max: 250 });
  });

  const side = (k, mir) =>
    reg(k, (W, H) => {
      // s: 0 coda .. 1 anteriore
      const X = s => (mir ? W * (1 - s) : W * s);
      x.fillStyle = c2;
      x.fillRect(0, 0, W, H);

      if (look.r === 1) {
        x.fillStyle = c3;
        x.beginPath();
        x.moveTo(X(0), H);
        x.lineTo(X(0), H * 0.8);
        x.lineTo(X(0.17), H * 0.74);
        x.quadraticCurveTo(X(0.34), H * 0.52, X(0.6), H * 0.53);
        x.lineTo(X(1), H * 0.6);
        x.lineTo(X(1), H);
        x.fill();
      } else {
        // seconda serie: guscio posteriore a foglia, zona centrale scura
        x.fillStyle = c3;
        x.fillRect(0, 0, W, H);
        x.fillStyle = c2;
        x.beginPath();
        x.moveTo(X(-0.02), 0);
        x.lineTo(X(0.42), 0);
        x.quadraticCurveTo(X(0.72), H * 0.02, X(0.7), H * 0.2);
        x.quadraticCurveTo(X(0.62), H * 0.62, X(0.4), H * 0.92);
        x.quadraticCurveTo(X(0.25), H * 1.02, X(0.12), H * 0.96);
        x.lineTo(X(-0.02), H * 0.9);
        x.fill();
        x.fillStyle = c1;
        x.beginPath();
        x.moveTo(X(0.3), H * 0.86);
        x.quadraticCurveTo(X(0.58), H * 0.5, X(0.68), H * 0.12);
        x.quadraticCurveTo(X(0.7), H * 0.5, X(0.4), H * 0.92);
        x.fill();
      }

      // tabella portanumero
      x.fillStyle = plate;
      x.beginPath();
      x.moveTo(X(0.13), H * 0.1);
      x.lineTo(X(0.47), H * 0.17);
      x.lineTo(X(0.47), H * 0.7);
      x.lineTo(X(0.36), H * 0.74);
      x.lineTo(X(0.16), H * 0.66);
      x.closePath();
      x.fill();
      pathText(x, String(look.num), X(0.305), H * 0.4, 176, '#111', { max: 150 });
      const ik = look.r === 1 ? inkOn(c2) : inkOn(c3);

      if (te) {
        stemma(
          x,
          te,
          X(look.r === 1 ? 0.74 : 0.84),
          H * (look.r === 1 ? 0.4 : 0.42),
          look.r === 1 ? 66 : 54,
        );
      } else {
        pathText(
          x,
          'MALOSSI',
          X(look.r === 1 ? 0.73 : 0.84),
          look.r === 1 ? H * 0.42 : H * 0.46,
          look.r === 1 ? 64 : 38,
          ik,
          { sx: 1.25, max: look.r === 1 ? 200 : 112, rot: mir ? -0.12 : 0.12 },
        );
      }

      pathText(x, 'RS24', X(0.62), H * 0.22, 40, '#e1121b', { st: '#fff' });
      pathText(x, 'MHR', X(0.27), H * 0.07, 24, inkOn(c2));

      if (look.r === 1) {
        pathText(x, 'DUNLOP', X(0.72), H * 0.645, 50, inkOn(c3), {
          sx: 1.25,
          rot: mir ? -0.08 : 0.08,
          max: 170,
        });
      } else {
        pathText(x, 'SP', X(0.55), H * 0.62, 96, '#e1121b', { st: '#fff', sx: 1.2 });
      }

      if (look.r === 1) {
        x.strokeStyle = 'rgba(0,0,0,.45)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(X(0), H * 0.5);
        x.lineTo(X(0.95), H * 0.52);
        x.stroke();
      }
    });

  if (team) {
    fiancoTeam(x, 'br', look);
    fiancoTeam(x, 'bl', look);
  } else {
    side('br', false);
    side('bl', true);
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const geoCache = {};
const wheelG = {};
let MAT;

function mats() {
  return (
    MAT ||
    (MAT = {
      solid: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      metal: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.32,
        metalness: 0.85,
        side: THREE.DoubleSide,
      }),
      vetro: new THREE.MeshStandardMaterial({
        color: '#39434b',
        roughness: 0.08,
        metalness: 0.3,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    })
  );
}

class Scooter {
  constructor(look, o = {}) {
    this.wb = WB;
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.o = o;
    this.steer = new THREE.Group();
    this.steer.position.set(WB, 0, 0);
    this.build(look);

    if (o.rider) {
      this.buildRider(look);
    }
  }

  build(l) {
    const fm = l.m === 'runner125' ? 'runner' : l.m;
    const mx = MAXI[fm];
    const mo = mx || FORME[fm] ? fm : null;
    this.buildFine(mx || PIC[mo || 'zip'], mo || 'zip', mo ? { ...l, f: mo, r: mo } : l);
  }

  buildFine(mx, mo, look) {
    // geometrie in js/maxi3d.js: un materiale per tipo di superficie
    const lo = !!this.o.lo;
    const m = matF();
    const P = !!mx.pic;
    const G = P ? geoPic(look, lo, !!look.tb) : geoFine(mo, lo, !!look.tb, !!look.np);
    const C = look.c;
    this.R = mx.R;
    this.wb = mx.wb;
    this.mx = mx;
    this.look = look;
    this.steer.position.x = this.wb;

    if (this.tex) {
      this.tex.dispose();
    }

    this.tex = (P ? atlasPic : atlasFine)(look, this.o.tex || 1024);

    const vern = () =>
      new THREE.MeshPhysicalMaterial({
        roughness: 0.3,
        metalness: 0,
        clearcoat: 0.75,
        clearcoatRoughness: 0.1,
        side: THREE.DoubleSide,
      });

    if (!this.pm) {
      this.pm = vern();
    }

    if (!this.pd) {
      this.pd = vern();
    }

    if (this.pd.map) {
      this.pd.map.dispose();
    }

    if (P) {
      Object.assign(this.pm, {
        map: this.tex,
        transparent: false,
        alphaTest: 0.5,
        depthWrite: true,
        polygonOffset: false,
        needsUpdate: true,
      });
    }

    Object.assign(P ? this.pd : this.pm, {
      map: P ? atlasTarga(look) : this.tex,
      alphaTest: 0,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      needsUpdate: true,
    });
    this.pv = this.pv || [vern(), vern(), vern()];
    this.pv.forEach((p, i) => p.color.set(C[i]));

    const mt = {
      ...m,
      v1: this.pv[0],
      v2: this.pv[1],
      v3: this.pv[2],
      ver: this.pm,
      dec: P ? this.pd : this.pm,
    };

    this.body.clear();
    this.steer.clear();

    const add = (p, g, t, k) => {
      const x = new THREE.Mesh(g, t);
      const tr = /dec|luce|lente|cristallo|vetro/.test(k || '');
      x.castShadow = !tr;
      x.receiveShadow = !lo && !tr;

      if (k === 'dec') {
        x.renderOrder = 1;
      }

      if (/lente|cristallo|vetro/.test(k || '')) {
        x.renderOrder = 2;
      }

      p.add(x);
      return x;
    };

    for (const k in G.corpo) {
      add(this.body, G.corpo[k], mt[k], k);
    }

    for (const k in G.sterzo) {
      add(this.steer, G.sterzo[k], mt[k], k);
    }

    this.body.add(this.steer);

    const rim = (this.rimM =
      this.rimM ||
      new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.45, side: THREE.DoubleSide }));

    rim.color.set(look.rim || (look.f === 2 ? '#e9e9e9' : '#17181a'));

    const wh = fr => {
      const w = new THREE.Group();
      const g = ruotaFine(fr, lo, mo);
      add(w, g.tyre, m.gommaT);
      add(w, g.fianco, m.gomma);
      add(w, g.rim, rim);
      add(w, g.met, m.metal);
      return w;
    };

    this.wf = wh(true);
    this.wf.position.set(mx.pic ? mx.fx : 0, mx.R[0], 0);
    this.steer.add(this.wf);
    this.wr = wh(false);
    this.wr.position.y = mx.R[1];
    this.body.add(this.wr);

    // zavorra: piastre impilate davanti alla pedana, appoggiate dove c'è la carrozzeria
    if (look.zv) {
      this.body.updateMatrixWorld(true);
      const X = this.wb - 0.43;
      const o = new THREE.Vector3(X, 0.62, 0).applyMatrix4(this.body.matrixWorld);

      const h = new THREE.Raycaster(o, new THREE.Vector3(0, -1, 0)).intersectObjects(
        this.body.children.filter(x => x.isMesh),
      )[0];

      const y = h ? 0.62 - h.distance : 0.3;
      const n = Math.max(1, Math.round(look.zv / 4));
      this.zm =
        this.zm ||
        new THREE.MeshStandardMaterial({ color: '#8b9198', roughness: 0.55, metalness: 0.7 });
      this.zg = this.zg || new THREE.BoxGeometry(0.15, 0.017, 0.2);

      for (let i = 0; i < n; i++) {
        const p = add(this.body, this.zg, this.zm);
        p.position.set(X, y + 0.011 + i * 0.019, 0);
        p.scale.z = 1 - i * 0.03;
      }
    }

    if (this.rider) {
      this.body.add(this.rider);
      this.pose(0, 0, 0);
    }
  }

  buildRider(look) {
    pilotaFine(this, look);
  }

  pose(tuck, lean, steer, peso = 0) {
    this.steer.rotation.y = -steer;

    if (this.PF) {
      posaFine(this, tuck, lean, steer, peso);
    }
  } // tuck 0..1, lean rad (destra positiva)

  spin(d) {
    this.wf.rotation.z -= d / this.R[0];
    this.wr.rotation.z -= d / this.R[1];
  }

  dispose() {
    this.tex.dispose();
    this.pm.dispose();

    if (this.pd) {
      this.pd.map?.dispose();
      this.pd.dispose();
    }

    for (const p of this.pv || []) {
      p.dispose();
    }

    this.rimM?.dispose();
    this.zm?.dispose();
    this.zg?.dispose();

    for (const g of this.geoP || []) {
      g.dispose();
    }
  }
}

const _up = new THREE.Vector3(0, 1, 0);

;
// Livrea "Team Beep Beep" per lo Zip. Saetta è una mascotte originale: una coturnice siciliana col
// casco, che corre lasciando una scia di fumo.
// Si disegna in piano, nelle misure della fiancata, e poi si adatta alla forma della prima o della
// seconda serie.
function saetta(x, c) {
  // rivolta a destra, larga circa 150, centrata sul corpo
  const O = '#1a1210';

  const pel = (f, col, w = 4) => {
    x.beginPath();
    f();

    if (col) {
      x.fillStyle = col;
      x.fill();
    }

    if (w) {
      x.strokeStyle = O;
      x.lineWidth = w;
      x.stroke();
    }
  };

  x.save();
  x.lineJoin = x.lineCap = 'round';

  // zampe da velocista: coscia piumata e muscolosa, stinco sottile, stivaletto
  const gamba = (A, G, E, rot, a, b) => {
    x.strokeStyle = O;
    x.lineWidth = 12;
    x.beginPath();
    x.moveTo(...G);
    x.lineTo(...E);
    x.stroke();
    x.strokeStyle = a;
    x.lineWidth = 6;
    x.stroke();
    const d = Math.atan2(G[1] - A[1], G[0] - A[0]);
    const l = Math.hypot(G[0] - A[0], G[1] - A[1]);
    x.save();
    x.translate(...A);
    x.rotate(d);
    pel(
      () => {
        x.moveTo(-9, -3);
        x.bezierCurveTo(-7, -17, l * 0.45, -15, l + 4, -5);
        x.quadraticCurveTo(l + 7, 3, l - 1, 5);
        x.bezierCurveTo(l * 0.5, 9, -10, 14, -9, -3);
        x.closePath();
      },
      b,
      3.5,
    );
    x.restore();
    x.save();
    x.translate(...E);
    x.rotate(rot);
    pel(
      () => {
        x.moveTo(-8, -11);
        x.lineTo(7, -11);
        x.lineTo(8, -3);
        x.quadraticCurveTo(25, -3, 25, 7);
        x.lineTo(-9, 7);
        x.closePath();
      },
      '#f4f4f0',
      3.5,
    );
    x.fillStyle = c[2];
    x.fillRect(-7, -9, 13, 4);
    x.restore();
  };

  gamba([-20, 10], [-48, 30], [-76, 26], 1.3, '#c94a35', '#7d4a30');

  // coda corta e affusolata
  for (const [a, k] of [
    [-0.2, '#6b4a36'],
    [0.06, '#8a6045'],
  ]) {
    x.save();
    x.translate(-44, 2);
    x.rotate(a);
    pel(
      () => {
        x.moveTo(8, -7);
        x.quadraticCurveTo(-22, -10, -36, -1);
        x.quadraticCurveTo(-22, 6, 8, 7);
        x.closePath();
      },
      k,
      3.5,
    );
    x.restore();
  }

  // busto a V: petto in fuori, vita stretta
  const busto = () => {
    x.moveTo(-50, -2);
    x.quadraticCurveTo(-20, -22, 20, -34);
    x.quadraticCurveTo(54, -40, 58, -12);
    x.quadraticCurveTo(58, 10, 30, 17);
    x.quadraticCurveTo(2, 17, -20, 15);
    x.quadraticCurveTo(-42, 12, -50, -2);
    x.closePath();
  };

  pel(busto, '#a8643f');
  x.save();
  x.beginPath();
  busto();
  x.clip();
  x.fillStyle = '#ffe3b5';
  x.beginPath();
  x.moveTo(62, -24);
  x.quadraticCurveTo(34, -12, 20, 2);
  x.quadraticCurveTo(-8, 9, -34, 10);
  x.lineTo(-30, 40);
  x.lineTo(64, 40);
  x.fill();

  // fianchi a barre bianche e nere
  for (let i = 0; i < 4; i++) {
    x.save();
    x.translate(-24 + i * 10, 9);
    x.rotate(0.45);
    x.fillStyle = '#fff';
    x.fillRect(-4, -8, 8, 22);
    x.fillStyle = '#1a1210';
    x.fillRect(-1, -8, 4, 22);
    x.restore();
  }

  // taglio del pettorale
  x.strokeStyle = '#c98f5a';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(53, -1);
  x.quadraticCurveTo(42, 8, 30, 3);
  x.stroke();
  x.restore();
  gamba([10, 11], [42, 20], [55, 48], -0.2, '#e2583f', '#a8643f');
  // ala raccolta come il braccio di chi scatta
  pel(
    () => {
      x.moveTo(30, -22);
      x.quadraticCurveTo(4, -30, -24, -25);
      x.quadraticCurveTo(-46, -24, -62, -32);
      x.quadraticCurveTo(-54, -18, -44, -14);
      x.quadraticCurveTo(-48, -10, -54, -10);
      x.quadraticCurveTo(-38, 0, -20, -1);
      x.quadraticCurveTo(18, 4, 30, -22);
    },
    '#7d4a30',
    3.5,
  );
  x.strokeStyle = '#5c3522';
  x.lineWidth = 3;

  for (const [a, b] of [
    [-6, -12],
    [-14, -6],
  ]) {
    x.beginPath();
    x.moveTo(a + 14, b);
    x.quadraticCurveTo(a - 8, b, a - 26, b - 5);
    x.stroke();
  }

  // testa più piccola, col collo corto e proteso
  x.translate(17, -9);
  x.scale(0.78, 0.78);
  x.rotate(0.06);
  // gola bianca col collare nero, testa grande e casco
  pel(() => x.ellipse(44, -26, 24, 22, 0.3, 0, 7), '#fff', 4);
  x.strokeStyle = O;
  x.lineWidth = 7;
  x.beginPath();
  x.arc(42, -28, 23, 0.35, 2.2);
  x.stroke();
  pel(
    () => {
      x.moveTo(70, -44);
      x.quadraticCurveTo(92, -42, 96, -31);
      x.quadraticCurveTo(82, -25, 68, -28);
      x.closePath();
    },
    '#e2402c',
    3.5,
  );
  pel(
    () => {
      x.moveTo(70, -28);
      x.quadraticCurveTo(82, -25, 86, -24);
      x.quadraticCurveTo(78, -16, 66, -20);
      x.closePath();
    },
    '#b52a1c',
    3,
  );
  pel(
    () => {
      x.moveTo(18, -30);
      x.quadraticCurveTo(12, -72, 48, -74);
      x.quadraticCurveTo(76, -74, 78, -48);
      x.lineTo(44, -46);
      x.quadraticCurveTo(40, -30, 18, -30);
    },
    c[2],
    4,
  );
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(30, -70);
  x.quadraticCurveTo(20, -55, 21, -34);
  x.lineTo(29, -34);
  x.quadraticCurveTo(28, -56, 40, -73);
  x.fill();
  // occhialoni e occhio deciso
  x.strokeStyle = O;
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(22, -46);
  x.lineTo(54, -44);
  x.stroke();
  pel(() => x.ellipse(63, -44, 15, 13, 0.05, 0, 7), '#fff', 5);
  x.fillStyle = O;
  x.beginPath();
  x.ellipse(68, -42, 5, 7, 0, 0, 7);
  x.fill();
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(51, -56);
  x.lineTo(75, -49);
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(70, -45, 1.8, 0, 7);
  x.fill();
  x.restore();
}

// La scia: nuvole che si gonfiano verso la coda dello scooter
function scia(x, x0, y0, x1, y1, r0, r1, n = 9) {
  const P = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return [lerp(x0, x1, t), lerp(y0, y1, t), lerp(r0, r1, t)];
  });

  const B = P.flatMap(([a, b, r], i) => [
    [a, b - r * 0.5, r * (i % 2 ? 0.62 : 0.74)],
    [a + r * 0.2, b + r * 0.5, r * (i % 2 ? 0.76 : 0.6)],
    [a, b, r * 0.8],
  ]);

  for (const [g, col] of [
    [5, '#1a1210'],
    [0, '#c9c4ba'],
  ]) {
    x.fillStyle = col;
    x.beginPath();

    for (const [a, b, r] of B) {
      x.moveTo(a + r + g, b);
      x.arc(a, b, r + g, 0, 7);
    }

    x.fill();
  }

  x.fillStyle = '#fffdf6';
  x.beginPath();

  for (const [a, b, r] of B) {
    x.moveTo(a + r * 0.92, b - r * 0.12);
    x.arc(a, b - r * 0.12, r * 0.9, 0, 7);
  }

  x.fill();
}

// Altezza lungo la fiancata: la curva vera del pannello, spezzata negli stessi punti in cui geoPic
// la divide in facce
const alt = (() => {
  const f = v => {
    const e = Math.cos(clamp(v, 0, 1) * Math.PI);
    return 0.5 - 0.5 * Math.sign(e) * Math.pow(Math.abs(e), 2 / 3.2);
  };

  const T = [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 7.2, 7.92, 9, 10, 11, 12].map(j => (j / 12) * 0.6),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map(j => 0.6 + (j / 8) * 0.4),
  ].map(v => [v, f(v)]);

  return v => lineare(T, v);
})();

// Sfondo della fiancata per gli altri team: bandiera a scacchi, onde sonore, graffi
function sfondoTeam(x, te, c) {
  x.save();
  x.lineCap = 'round';
  x.lineJoin = 'round';

  if (te === 2) {
    x.transform(1, 0.24, -0.35, 1, 452, 300);

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 13; j++) {
        x.globalAlpha = 0.95 - i * 0.12;
        x.fillStyle = (i + j) % 2 ? c[1] : c[2];
        x.fillRect(-i * 17, j * 15, 17, 15);
      }
    }
  } else if (te === 3) {
    x.strokeStyle = c[1];

    for (let i = 0; i < 5; i++) {
      x.globalAlpha = 0.85 - i * 0.13;
      x.lineWidth = 11 - i * 1.4;
      x.beginPath();
      x.arc(560, 476, 96 + i * 30, 2.55, 4.1);
      x.stroke();
    }
  } else {
    x.fillStyle = c[2];

    for (let i = 0; i < 4; i++) {
      const a = 470 + i * 17;
      const b = 318 + i * 10;
      x.beginPath();
      x.moveTo(a + 34, b);
      x.quadraticCurveTo(a - 2, b + 66, a - 34, b + 146 - i * 14);
      x.quadraticCurveTo(a - 16, b + 66, a + 22, b - 2);
      x.fill();
    }
  }

  x.restore();
}

function fiancoTeam(X, reg, look) {
  const mir = reg === 'bl';
  const B = BODY[look.r];
  const S = X.canvas.width;
  const k = S / 512;
  const ox = 215;
  const oy = 292;
  const w = 445;
  const h = 332;
  const c = look.c;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  const x = cv.getContext('2d', { willReadFrequently: true });

  const flip = f => {
    x.save();
    x.scale(k, k);

    if (mir) {
      x.translate(w, 0);
      x.scale(-1, 1);
    }

    x.translate(-ox, -oy);
    f();
    x.restore();
  };

  const te = okTeam(look.l) || 1;

  const testo = (t, a, b, H, col, o) => {
    x.save();
    x.scale(k, k);
    pathText(x, t, mir ? w - (a - ox) : a - ox, b - oy, H, col, {
      ...o,
      rot: mir ? -o.rot : o.rot,
    });
    x.restore();
  };

  flip(() => {
    x.fillStyle = c[0];
    x.fillRect(ox, oy, w, h);
    // fascia bassa e linee di velocità
    x.fillStyle = c[2];
    x.beginPath();
    x.moveTo(ox, 410);
    x.quadraticCurveTo(400, 528, 670, 556);
    x.lineTo(670, 640);
    x.lineTo(ox, 640);
    x.fill();
    x.strokeStyle = c[1];
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(ox, 404);
    x.quadraticCurveTo(400, 522, 670, 550);
    x.stroke();
    x.lineCap = 'round';
    x.lineWidth = 4;

    for (const [a, b, l] of [
      [455, 372, 60],
      [588, 388, 50],
      [596, 470, 40],
    ]) {
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + l, b + 5);
      x.stroke();
    }

    if (te === 1) {
      scia(x, 470, 486, 250, 340, 30, 74);
    } else {
      sfondoTeam(x, te, c);
    }

    x.translate(519, 470);
    x.rotate(te === 1 ? 0.06 : 0.1);
    const g = te === 1 ? 0.86 : 0.92;
    x.scale(g, g);
    FIGURE[te](x, c, mir);
  });

  {
    const [a, b] = TEAM[te].r;

    const k = [
      0,
      [c[0], '#d3151d', '#fff', 48],
      ['#fff', '#fff', _O, te === 2 ? 74 : 62],
      ['#fff', c[1], _O, 58],
      ['#fff', c[2], _O, 66],
    ][te];

    testo(a, 366, te === 1 ? 386 : 382, 36, k[0], {
      rot: 0.24,
      sx: 1.2,
      max: 140,
      ...(te > 1 ? { st: _O } : {}),
    });
    testo(b, 378, te === 1 ? 425 : 430, k[3], k[1], {
      rot: 0.24,
      sx: te === 2 ? 1.5 : 1.05,
      max: 140,
      st: k[2],
    });
  }

  testo('MALOSSI', 560, 580, 24, inkOn(c[2]), { rot: 0.06, sx: 1.3 });
  // dal piano alla texture: per ogni punto (s, q) della carrozzeria si legge il disegno dove quel
  // punto sta davvero
  const s = x.getImageData(0, 0, cv.width, cv.height).data;
  const W = cv.width;
  const H = cv.height;
  const a = AT[reg];
  const n = Math.round(a[2] * S);
  const D = new ImageData(n, n);
  const d = D.data;
  const top = [];
  const bot = [];

  for (let i = 0; i < n; i++) {
    const u = mir ? 1 - (i + 0.5) / n : (i + 0.5) / n;
    top[i] = tab(B.top, u, 1);
    bot[i] = tab(B.bot, u, 1);
  }

  for (let j = 0; j < n; j++) {
    const v = (j + 0.5) / n;
    const r = tab(B.rear, v, 1);
    const f = tab(B.front, v, 1);
    const q = alt(v);

    for (let i = 0; i < n; i++) {
      const u = mir ? 1 - (i + 0.5) / n : (i + 0.5) / n;
      const px = lerp(r, f, u) - ox;
      const X1 = clamp((mir ? w - px : px) * k - 0.5, 0, W - 1.01);
      const Y1 = clamp((lerp(top[i], bot[i], q) - oy) * k - 0.5, 0, H - 1.01);
      const xi = X1 | 0;
      const yi = Y1 | 0;
      const e = X1 - xi;
      const g = Y1 - yi;
      const p = (yi * W + xi) * 4;
      const o = (j * n + i) * 4;

      for (let m = 0; m < 3; m++) {
        d[o + m] =
          (s[p + m] * (1 - e) + s[p + 4 + m] * e) * (1 - g) +
          (s[p + W * 4 + m] * (1 - e) + s[p + W * 4 + 4 + m] * e) * g;
      }

      d[o + 3] = 255;
    }
  }

  X.putImageData(D, Math.round(a[0] * S), Math.round(a[1] * S));
}

;
// SH 300, TMAX 500 e TMAX 560 in 3D. Misure in metri: x dal perno posteriore in avanti, y da terra.
// SH e TMAX 560 ricalcati da foto laterali (Motorionline), il TMAX del 2001 ridisegnato a memoria
// sulle stesse proporzioni.
// Corpi: [x, sopra, sotto, mezza larghezza]. Scudi: [y, x al centro, x al bordo, mezza larghezza].
// pil: spostamento del pilota (anca x e y), manopola [x,y,z], piede [x,y,z]
const MAXI = {
  sh300: {
    wb: 1.438,
    R: [0.28, 0.294],
    w: [0.052, 0.064],
    rr: 0.203,
    raz: 6,
    fx: 0,
    sc: '#8d9196',
    nome: 'SH',
    marca: 'HONDA',
    pil: { h: [0.4, 0.9], g: [0.94, 1.045, 0.3], f: [0.86, 0.36, 0.15] },
    sh: [
      [0.15, 1.14, 1.02, 0.1],
      [0.2, 1.165, 1.02, 0.135],
      [0.3, 1.18, 1.03, 0.17],
      [0.4, 1.2, 1.035, 0.19],
      [0.5, 1.235, 1.045, 0.2],
      [0.6, 1.3, 1.055, 0.206],
      [0.68, 1.365, 1.06, 0.21],
      [0.74, 1.385, 1.065, 0.2],
      [0.8, 1.335, 1.06, 0.18],
      [0.88, 1.25, 1.06, 0.14],
      [0.95, 1.15, 1.07, 0.085],
    ],
    corpi: [
      // vernice
      [
        [-0.2, 0.865, 0.835, 0.04],
        [-0.1, 0.855, 0.745, 0.085],
        [0.05, 0.825, 0.7, 0.115],
        [0.2, 0.8, 0.64, 0.138],
        [0.35, 0.78, 0.57, 0.152],
        [0.5, 0.745, 0.46, 0.158],
        [0.6, 0.695, 0.38, 0.158],
        [0.7, 0.63, 0.33, 0.15],
        [0.79, 0.55, 0.31, 0.13],
      ],
      [
        [0.44, 0.36, 0.25, 0.1],
        [0.6, 0.33, 0.17, 0.15],
        [0.8, 0.305, 0.14, 0.17],
        [1, 0.3, 0.14, 0.165],
        [1.13, 0.27, 0.155, 0.12],
      ],
    ],
    scuri: [
      [
        [0.6, 0.69, 0.3, 0.1],
        [0.7, 0.64, 0.3, 0.1],
        [0.8, 0.56, 0.3, 0.09],
        [0.84, 0.45, 0.3, 0.07],
      ],
      [
        [-0.02, 0.72, 0.6, 0.06],
        [0.12, 0.66, 0.5, 0.09],
        [0.3, 0.6, 0.42, 0.1],
        [0.5, 0.5, 0.3, 0.11],
      ],
    ],
    sella: [
      [-0.02, 0.9, 0.86, 0.06],
      [0.08, 0.905, 0.83, 0.115],
      [0.22, 0.88, 0.8, 0.138],
      [0.34, 0.835, 0.78, 0.146],
      [0.48, 0.79, 0.735, 0.146],
      [0.6, 0.76, 0.7, 0.132],
      [0.7, 0.71, 0.62, 0.11],
      [0.79, 0.62, 0.52, 0.075],
    ],
    stop: [
      [-0.215, 0.862, 0.838, 0.035],
      [-0.17, 0.862, 0.8, 0.08],
      [-0.09, 0.855, 0.742, 0.1],
      [-0.04, 0.83, 0.725, 0.1],
    ],
    man: [
      [0.97, 1.06, 1, 0.09],
      [1.03, 1.12, 0.96, 0.13],
      [1.1, 1.13, 0.955, 0.12],
      [1.16, 1.1, 0.97, 0.095],
      [1.2, 1.05, 0.995, 0.05],
    ],
    scr: null,
    par: [0.32, 46, 128, 0.068],
    mari: [
      [0.46, 0.2, 0.05, 0.022],
      [0.34, 0.18, 0.11, 0.024],
      [0.24, 0.24, 0.155, 0.034],
      [0.16, 0.3, 0.17, 0.056],
      [0.02, 0.37, 0.178, 0.062],
      [-0.12, 0.435, 0.18, 0.054],
      [-0.145, 0.45, 0.18, 0.03],
    ],
    forc: [1.27, 0.66, 0.078, 0.019, '#3a3d42'],
    disc: 1,
  },
  tmax500: {
    wb: 1.575,
    R: [0.262, 0.283],
    w: [0.058, 0.075],
    rr: 0.178,
    raz: 5,
    fx: 0,
    sc: '#c4c8cc',
    nome: 'TMAX',
    marca: 'YAMAHA',
    pil: { h: [0.45, 0.92], g: [1.02, 1.07, 0.33], f: [0.98, 0.42, 0.2] },
    sh: [
      [0.2, 1.24, 1.12, 0.1],
      [0.3, 1.29, 1.14, 0.18],
      [0.42, 1.33, 1.16, 0.215],
      [0.54, 1.42, 1.18, 0.235],
      [0.64, 1.52, 1.2, 0.245],
      [0.72, 1.585, 1.21, 0.248],
      [0.8, 1.585, 1.2, 0.245],
      [0.88, 1.53, 1.17, 0.235],
      [0.95, 1.46, 1.14, 0.215],
      [1.01, 1.37, 1.13, 0.18],
      [1.06, 1.27, 1.14, 0.12],
    ],
    corpi: [
      [
        [-0.24, 0.9, 0.86, 0.05],
        [-0.14, 0.92, 0.78, 0.1],
        [0.02, 0.915, 0.71, 0.135],
        [0.18, 0.885, 0.64, 0.16],
        [0.34, 0.82, 0.56, 0.175],
        [0.5, 0.76, 0.48, 0.185],
        [0.64, 0.73, 0.42, 0.188],
        [0.78, 0.7, 0.4, 0.18],
        [0.92, 0.67, 0.41, 0.165],
        [1.04, 0.68, 0.42, 0.16],
        [1.16, 0.76, 0.44, 0.17],
      ],
      [
        [0.52, 0.42, 0.3, 0.12],
        [0.7, 0.42, 0.23, 0.21],
        [0.9, 0.41, 0.2, 0.235],
        [1.1, 0.41, 0.19, 0.225],
        [1.26, 0.4, 0.2, 0.14],
      ],
    ],
    scuri: [
      [
        [0.05, 0.66, 0.52, 0.09],
        [0.25, 0.58, 0.4, 0.12],
        [0.45, 0.5, 0.3, 0.14],
        [0.6, 0.45, 0.24, 0.15],
      ],
    ],
    sella: [
      [-0.02, 0.935, 0.9, 0.06],
      [0.08, 0.945, 0.88, 0.12],
      [0.24, 0.925, 0.84, 0.15],
      [0.34, 0.88, 0.8, 0.158],
      [0.42, 0.825, 0.765, 0.165],
      [0.56, 0.8, 0.74, 0.168],
      [0.7, 0.79, 0.72, 0.155],
      [0.82, 0.76, 0.69, 0.13],
      [0.92, 0.71, 0.66, 0.09],
    ],
    stop: [
      [-0.255, 0.9, 0.86, 0.045],
      [-0.21, 0.905, 0.815, 0.09],
      [-0.14, 0.905, 0.785, 0.115],
    ],
    man: null,
    scr: [1.4, 1.02, 1.16, 1.27, 0.18, 0.13],
    par: [0.3, 38, 125, 0.075],
    mari: [
      [0.52, 0.24, 0.05, 0.024],
      [0.42, 0.24, 0.13, 0.026],
      [0.32, 0.28, 0.18, 0.045],
      [0.2, 0.335, 0.2, 0.064],
      [0.04, 0.4, 0.21, 0.068],
      [-0.13, 0.465, 0.215, 0.064],
      [-0.17, 0.48, 0.215, 0.034],
    ],
    forc: [1.41, 0.66, 0.09, 0.022, '#b9bdc1'],
    disc: 1,
  },
  tmax560: {
    wb: 1.575,
    R: [0.274, 0.286],
    w: [0.058, 0.08],
    rr: 0.19,
    raz: 7,
    fx: 0,
    sc: '#2b2d30',
    nome: 'TMAX',
    marca: 'YAMAHA',
    pil: { h: [0.47, 0.93], g: [1.02, 1.06, 0.34], f: [0.93, 0.494, 0.198] },
    sh: [
      [0.21, 1.25, 1.14, 0.1],
      [0.3, 1.285, 1.15, 0.17],
      [0.42, 1.31, 1.17, 0.205],
      [0.52, 1.36, 1.19, 0.22],
      [0.61, 1.45, 1.2, 0.225],
      [0.69, 1.555, 1.21, 0.228],
      [0.75, 1.605, 1.2, 0.23],
      [0.8, 1.615, 1.18, 0.232],
      [0.88, 1.57, 1.15, 0.228],
      [0.95, 1.5, 1.12, 0.215],
      [1, 1.43, 1.11, 0.195],
      [1.05, 1.33, 1.12, 0.155],
      [1.085, 1.23, 1.14, 0.09],
    ],
    corpi: [
      [
        [-0.19, 0.93, 0.905, 0.03],
        [-0.1, 0.945, 0.84, 0.07],
        [0.04, 0.945, 0.775, 0.105],
        [0.18, 0.935, 0.7, 0.128],
        [0.3, 0.89, 0.655, 0.146],
        [0.42, 0.81, 0.6, 0.158],
        [0.54, 0.76, 0.55, 0.166],
        [0.66, 0.745, 0.46, 0.165],
        [0.78, 0.715, 0.42, 0.155],
        [0.9, 0.68, 0.41, 0.145],
        [1, 0.68, 0.41, 0.145],
        [1.12, 0.76, 0.42, 0.155],
        [1.2, 0.82, 0.44, 0.165],
      ],
      [
        [0.54, 0.4, 0.3, 0.14],
        [0.7, 0.41, 0.27, 0.225],
        [0.88, 0.405, 0.235, 0.24],
        [1.06, 0.4, 0.21, 0.225],
        [1.24, 0.36, 0.205, 0.16],
        [1.3, 0.32, 0.22, 0.1],
      ],
    ],
    scuri: [
      [
        [0.2, 0.62, 0.5, 0.08],
        [0.34, 0.6, 0.38, 0.12],
        [0.5, 0.55, 0.3, 0.14],
        [0.62, 0.46, 0.26, 0.13],
      ],
    ],
    sella: [
      [0.03, 0.962, 0.935, 0.05],
      [0.12, 0.968, 0.92, 0.105],
      [0.26, 0.945, 0.87, 0.135],
      [0.35, 0.895, 0.83, 0.15],
      [0.41, 0.838, 0.79, 0.158],
      [0.52, 0.818, 0.755, 0.164],
      [0.66, 0.822, 0.75, 0.155],
      [0.76, 0.808, 0.73, 0.13],
      [0.86, 0.76, 0.69, 0.105],
      [0.95, 0.7, 0.665, 0.065],
    ],
    stop: [
      [-0.195, 0.925, 0.905, 0.04],
      [-0.15, 0.918, 0.86, 0.078],
      [-0.1, 0.905, 0.832, 0.085],
      [-0.07, 0.89, 0.835, 0.08],
    ],
    man: null,
    scr: [1.4, 1.03, 1.17, 1.29, 0.17, 0.12],
    par: [0.3, 46, 118, 0.07],
    mari: [
      [0.5, 0.33, 0.08, 0.024],
      [0.38, 0.38, 0.14, 0.026],
      [0.27, 0.45, 0.175, 0.042],
      [0.17, 0.55, 0.19, 0.062],
      [0.03, 0.67, 0.2, 0.066],
      [-0.07, 0.755, 0.205, 0.05],
      [-0.09, 0.77, 0.205, 0.03],
    ],
    forc: [1.4, 0.66, 0.088, 0.026, '#c9962c'],
    disc: 2,
  },
};

const LATO = [-0.3, 1.75, 0, 1.12]; // porzione di fiancata coperta dalla texture: x0, x1, y0, y1

// Livrea dei maxi: fiancate disegnate in metri sulla vista laterale, muso in piano
function atlasMaxi(look, size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const [c1, c2, c3] = look.c;
  const K = size / 1024;
  const mo = look.f;
  const O = MAXI[mo];
  const sh = mo === 'sh300';
  const m5 = mo === 'tmax560';
  const ner = '#1c1e21';
  x.scale(K, K);

  const reg = (k, fn) => {
    const r = AT[k];
    x.save();
    x.beginPath();
    x.rect(r[0] * 1024, r[1] * 1024, r[2] * 1024, r[3] * 1024);
    x.clip();
    x.translate(r[0] * 1024, r[1] * 1024);
    fn(r[2] * 1024, r[3] * 1024);
    x.restore();
  };

  const plate = lum(c1) > 0.7 && lum(c2) > 0.7 ? '#ffd400' : '#ffffff';

  const lato = (k, mir) =>
    reg(k, (W, H) => {
      const m = (a, b) => {
        const u = (a - LATO[0]) / (LATO[1] - LATO[0]);
        return [W * (mir ? 1 - u : u), H * (1 - (b - LATO[2]) / (LATO[3] - LATO[2]))];
      };

      const pol = (P, c, lw) => {
        x.beginPath();
        P.forEach((p, i) => {
          const q = m(...p);

          if (i) {
            x.lineTo(...q);
          } else {
            x.moveTo(...q);
          }
        });

        if (lw) {
          x.strokeStyle = c;
          x.lineWidth = lw;
          x.stroke();
        } else {
          x.closePath();
          x.fillStyle = c;
          x.fill();
        }
      };

      const tx = (t, a, b, h, c, o) => pathText(x, t, ...m(a, b), h, c, o);

      const num = (a, b, w) => {
        const q = m(a, b);
        x.fillStyle = plate;
        x.beginPath();
        x.ellipse(q[0], q[1], w, w * 0.82, 0, 0, 7);
        x.fill();
        pathText(x, String(look.num), q[0], q[1] + 2, w * 1.25, '#111', { max: w * 1.7 });
      };

      if (sh) {
        x.fillStyle = c1;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [0.4, 0],
            [1.3, 0],
            [1.3, 0.31],
            [0.8, 0.31],
            [0.62, 0.34],
            [0.44, 0.37],
          ],
          c3,
        );
        pol(
          [
            [-0.02, 0.82],
            [0.3, 0.79],
            [0.5, 0.745],
            [0.62, 0.67],
            [0.7, 0.57],
            [0.7, 0.52],
            [0.72, 0.6],
            [0.64, 0.7],
            [0.5, 0.775],
            [0.3, 0.81],
          ],
          c2,
        );
        pol(
          [
            [-0.05, 0.775],
            [0.2, 0.7],
            [0.4, 0.6],
            [0.52, 0.5],
          ],
          'rgba(0,0,0,.4)',
          2,
        );
        num(0.27, 0.705, 27);
        tx('SH', 0.48, 0.655, 34, '#d3151d', { st: '#fff', max: 60 });
        tx('300i', 0.57, 0.585, 17, inkOn(c1), { max: 40 });
        tx('MALOSSI', 0.85, 0.22, 20, inkOn(c3), { sx: 1.3, max: 110 });

        if (okTeam(look.te)) {
          const q = m(0.145, 0.742);
          stemma(x, look.te, q[0], q[1], 19);
        }
      } else if (m5) {
        x.fillStyle = c3;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [-0.3, 1.1],
            [0.5, 1.1],
            [0.5, 0.755],
            [0.4, 0.735],
            [0.25, 0.65],
            [0.18, 0.71],
            [-0.08, 0.83],
            [-0.3, 0.95],
          ],
          c1,
        );
        pol(
          [
            [-0.1, 0.9],
            [0.12, 0.835],
            [0.18, 0.72],
            [0.05, 0.74],
            [-0.09, 0.83],
          ],
          ner,
        );
        pol(
          [
            [0.24, 0.645],
            [0.5, 0.735],
            [0.62, 0.73],
            [0.9, 0.655],
            [1.2, 0.7],
            [1.2, 0.6],
            [1.05, 0.51],
            [0.8, 0.53],
            [0.6, 0.52],
          ],
          c2,
        );
        pol(
          [
            [0.24, 0.645],
            [0.5, 0.735],
            [0.62, 0.73],
            [0.9, 0.655],
            [1.2, 0.7],
          ],
          'rgba(0,0,0,.55)',
          2.4,
        );
        pol(
          [
            [0.65, 0.4],
            [0.95, 0.355],
            [1.3, 0.215],
            [1.05, 0.225],
            [0.8, 0.32],
          ],
          c1,
        );
        pol(
          [
            [0.5, 0.25],
            [1.3, 0.2],
            [1.05, 0.225],
            [0.8, 0.32],
            [0.65, 0.4],
            [0.5, 0.4],
          ],
          ner,
        );
        num(0.44, 0.668, 25);
        tx('TMAX', 0.13, 0.87, 25, inkOn(c1), { sx: 1.2, max: 70 });
        tx('560', 0.92, 0.585, 30, inkOn(c2), { max: 60 });
        tx('MALOSSI', 0.98, 0.29, 17, inkOn(c1), { sx: 1.2, max: 84 });
      } else {
        x.fillStyle = c1;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [0.3, 0],
            [1.4, 0],
            [1.4, 0.41],
            [0.9, 0.42],
            [0.6, 0.45],
            [0.3, 0.58],
          ],
          c3,
        );
        pol(
          [
            [-0.3, 0.83],
            [0.1, 0.745],
            [0.45, 0.62],
            [0.8, 0.56],
            [1.2, 0.58],
            [1.2, 0.5],
            [0.8, 0.49],
            [0.45, 0.545],
            [0.1, 0.68],
            [-0.3, 0.79],
          ],
          c2,
        );
        pol(
          [
            [-0.1, 0.88],
            [0.3, 0.8],
            [0.55, 0.74],
          ],
          'rgba(0,0,0,.35)',
          2,
        );
        pol(
          [
            [0.62, 0.4],
            [1.05, 0.38],
            [1.28, 0.24],
            [1.0, 0.24],
            [0.72, 0.3],
          ],
          c1,
        );
        num(0.33, 0.735, 27);
        tx('TMAX', 0.64, 0.63, 42, inkOn(c1), { sx: 1.25, max: 120 });
        tx('500', 0.9, 0.61, 22, '#d3151d', { st: '#fff', max: 50 });
        tx('MALOSSI', 0.97, 0.315, 17, inkOn(c1), { sx: 1.2, max: 84 });
      }
    });

  lato('br', false);
  lato('bl', true);
  reg('sh', (W, H) => {
    const T = O.sh;
    const y0 = T[0][0];
    const y1 = T.at(-1)[0];

    const m = (z, y) => [
      W * (0.5 - Math.asin(clamp(z / tab(T, y, 3), -1, 1)) / Math.PI),
      ((y1 - y) / (y1 - y0)) * H,
    ];

    const cur = (P, c, mir, lw) => {
      for (const s of mir ? [1, -1] : [1]) {
        x.beginPath();
        P.forEach((p, i) => {
          const q = m(p[0] * s, p[1]);

          if (i) {
            x.lineTo(...q);
          } else {
            x.moveTo(...q);
          }
        });

        if (lw) {
          x.lineWidth = lw;
          x.strokeStyle = c;
          x.lineJoin = 'round';
          x.stroke();
        } else {
          x.closePath();
          x.fillStyle = c;
          x.fill();
        }
      }
    };

    const tav = (y, w, h) => {
      const q = m(0, y);
      x.fillStyle = plate;
      x.beginPath();
      x.ellipse(q[0], q[1], w, h, 0, 0, 7);
      x.fill();
      pathText(x, String(look.num), q[0], q[1] + 2, h * 1.35, '#111', { max: w * 1.6 });
    };

    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);

    if (sh) {
      cur(
        [
          [0, 0.71],
          [0.05, 0.735],
          [0.12, 0.79],
          [0.15, 0.86],
          [0.135, 0.87],
          [0.09, 0.82],
          [0.03, 0.765],
          [0, 0.755],
        ],
        '#dfe5e8',
        1,
      );
      cur(
        [
          [0.045, 0.745],
          [0.1, 0.8],
          [0.125, 0.85],
          [0.1, 0.83],
          [0.05, 0.775],
        ],
        '#ffffff',
        1,
      );
      cur(
        [
          [0.12, 0.72],
          [0.17, 0.76],
          [0.165, 0.8],
          [0.13, 0.77],
        ],
        '#ff8a1f',
        1,
      );
      cur(
        [
          [0, 0.7],
          [0.06, 0.725],
          [0.16, 0.75],
          [0.2, 0.72],
        ],
        c2,
        1,
        7,
      );
      cur(
        [
          [-0.09, 0.42],
          [0.09, 0.42],
          [0.075, 0.2],
          [-0.075, 0.2],
        ],
        ner,
      );
      x.strokeStyle = '#44484d';
      x.lineWidth = 3;

      for (let i = 0; i < 8; i++) {
        const a = m(-0.075, 0.235 + i * 0.024);
        const b = m(0.075, 0.235 + i * 0.024);
        x.beginPath();
        x.moveTo(...a);
        x.lineTo(...b);
        x.stroke();
      }

      tav(0.565, 42, 40);
      pathText(x, 'HONDA', ...m(0, 0.665), 24, '#d3151d', { sx: 1.2 });
    } else if (m5) {
      cur(
        [
          [-0.3, 0.7],
          [-0.13, 0.66],
          [0, 0.7],
          [0.13, 0.66],
          [0.3, 0.7],
          [0.3, 0.1],
          [-0.3, 0.1],
        ],
        c3,
      );
      cur(
        [
          [0, 0.75],
          [0.05, 0.735],
          [0.1, 0.69],
          [0.08, 0.62],
          [0, 0.6],
          [-0.08, 0.62],
          [-0.1, 0.69],
          [-0.05, 0.735],
        ],
        '#0b0c0e',
      );
      cur(
        [
          [0.035, 0.765],
          [0.09, 0.74],
          [0.16, 0.79],
          [0.2, 0.86],
          [0.205, 0.905],
          [0.13, 0.885],
          [0.06, 0.835],
        ],
        '#0d1013',
        1,
      );
      cur(
        [
          [0.05, 0.775],
          [0.09, 0.755],
          [0.15, 0.8],
          [0.182, 0.86],
          [0.13, 0.845],
          [0.08, 0.81],
        ],
        '#9db7c6',
        1,
      );
      cur(
        [
          [0.06, 0.778],
          [0.1, 0.785],
          [0.15, 0.825],
          [0.1, 0.812],
        ],
        '#f4fbff',
        1,
      );
      cur(
        [
          [0.17, 0.905],
          [0.12, 0.89],
          [0.06, 0.84],
        ],
        '#ffffff',
        1,
        5,
      );
      cur(
        [
          [0, 0.86],
          [0.05, 0.9],
          [0.14, 0.98],
        ],
        c2,
        1,
        5,
      );
      cur(
        [
          [-0.1, 0.46],
          [0.1, 0.46],
          [0.075, 0.24],
          [-0.075, 0.24],
        ],
        '#0b0c0e',
      );
      tav(0.945, 38, 27);
      pathText(x, 'YAMAHA', ...m(0, 0.54), 24, inkOn(c3), { sx: 1.3 });
    } else {
      cur(
        [
          [-0.3, 0.62],
          [0, 0.58],
          [0.3, 0.62],
          [0.3, 0.1],
          [-0.3, 0.1],
        ],
        c3,
      );
      cur(
        [
          [0.02, 0.72],
          [0.07, 0.7],
          [0.15, 0.715],
          [0.205, 0.76],
          [0.2, 0.82],
          [0.14, 0.84],
          [0.06, 0.81],
          [0.02, 0.77],
        ],
        '#15171a',
        1,
      );

      for (const s of [1, -1]) {
        for (const [z, y, r] of [
          [0.075, 0.765, 20],
          [0.145, 0.778, 19],
        ]) {
          const q = m(z * s, y);
          x.fillStyle = '#cfd8dd';
          x.beginPath();
          x.arc(q[0], q[1], r, 0, 7);
          x.fill();
          x.fillStyle = '#fff';
          x.beginPath();
          x.arc(q[0], q[1], r * 0.55, 0, 7);
          x.fill();
        }
      }

      cur(
        [
          [0.21, 0.75],
          [0.232, 0.77],
          [0.228, 0.82],
          [0.21, 0.81],
        ],
        '#ff8a1f',
        1,
      );
      cur(
        [
          [-0.09, 0.5],
          [0.09, 0.5],
          [0.07, 0.26],
          [-0.07, 0.26],
        ],
        '#0b0c0e',
      );
      cur(
        [
          [0, 0.66],
          [0.1, 0.665],
          [0.24, 0.7],
        ],
        c2,
        1,
        7,
      );
      tav(0.925, 42, 30);
      pathText(x, 'YAMAHA', ...m(0, 0.62), 24, inkOn(c1), { sx: 1.3 });
    }

    for (const u of [0.09, 0.91]) {
      pathText(x, 'MALOSSI', W * u, H * 0.72, 18, inkOn(sh ? c1 : c3), { max: 80 });
    }
  });
  reg('hb', (W, H) => {
    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);
  });
  reg('ff', (W, H) => {
    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);

    for (const v of [0.2, 0.8]) {
      pathText(x, O.marca, W * 0.5, H * v, 26, inkOn(c1), { sx: 1.2 });
    }
  });
  reg('fl', (W, H) => {
    x.fillStyle = c3;
    x.fillRect(0, 0, W, H);
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ===================== Versione rifinita, a pannelli =====================
// Ogni pannello è una pezza di superficie con bordo smussato,
// spessore e fuga vera: sotto la fuga c'è una flangia scura, così non si vede mai attraverso.
// misure della versione rifinita: coda (becco, fine becco, coperchio), linee del muso YL/YH/YS,
// cima dello scudo, bocche, spostamenti dei gruppi, scarico
MAXI.tmax560.f = {
  cx: [-0.188, -0.064, 0.055],
  se: [0.032, 0.385, 0.948],
  YL: [
    [0, 0.752],
    [0.1, 0.752],
    [0.256, 0.742],
    [0.488, 0.79],
    [0.7, 0.862],
    [1, 0.9],
  ],
  YH: [
    [0, 0.786],
    [0.1, 0.794],
    [0.17, 0.832],
    [0.37, 0.886],
    [0.7, 0.914],
    [1, 0.93],
  ],
  YS: [
    [0, 0.69],
    [0.32, 0.668],
    [0.7, 0.682],
    [1, 0.705],
  ],
  y1: 1.07,
  ba: 0.66,
  bo: [0.2, 0.24, 0.492, 0.598],
  ny: 0.9675,
  drl: 1,
  fi: 'v2',
  su: 'v3',
  sotto: 'v3',
  ma: [0, 0],
  pl: [0, 0],
  lu: [0, 0, 1],
  tg: [0, 0],
  sc: '#2f3236',
  cop: '#5d6267',
  pz: '#b98a22',
  st: [0.2, 0.73, 0.105],
  col: ['#8f8a84', '#33363a'],
  TB: [
    [0.6, 0.33, 0.05, 0.021],
    [0.5, 0.325, 0.115, 0.022],
    [0.41, 0.35, 0.15, 0.024],
    [0.325, 0.41, 0.166, 0.028],
    [0.28, 0.455, 0.177, 0.036],
  ],
  SI: [
    [0.292, 0.442, 0.174, 0.034],
    [0.272, 0.462, 0.178, 0.05],
    [0.245, 0.487, 0.182, 0.062],
    [0.2, 0.527, 0.188, 0.066],
    [0.11, 0.607, 0.197, 0.067],
    [0.03, 0.677, 0.203, 0.066],
    [-0.03, 0.727, 0.205, 0.062],
    [-0.06, 0.751, 0.205, 0.052],
  ],
};

MAXI.tmax500.f = {
  cx: [-0.238, -0.137, -0.012],
  se: [-0.012, 0.41, 0.912],
  YL: [
    [0, 0.69],
    [0.08, 0.69],
    [0.2, 0.692],
    [0.45, 0.7],
    [0.7, 0.752],
    [1, 0.79],
  ],
  YH: [
    [0, 0.735],
    [0.08, 0.745],
    [0.2, 0.805],
    [0.4, 0.842],
    [0.7, 0.838],
    [1, 0.84],
  ],
  YS: [
    [0, 0.605],
    [0.32, 0.592],
    [0.7, 0.602],
    [1, 0.62],
  ],
  y1: 1.045,
  ba: 0.63,
  bo: [0.206, 0.235, 0.44, 0.525],
  ny: 0.93,
  fi: 'v1',
  su: 'v1',
  sotto: 'v1',
  ma: [-0.03, -0.02],
  pl: [-0.012, -0.022],
  lu: [-0.056, -0.014, 1.15],
  tg: [-0.075, -0.03],
  sc: '#a3a7ab',
  cop: '#8d9195',
  pz: '#c0a040',
  st: [0.16, 0.37, 0.145],
  col: ['#9a958e', '#b4b8bc'],
  TB: [
    [0.6, 0.3, 0.05, 0.021],
    [0.51, 0.262, 0.1, 0.022],
    [0.43, 0.255, 0.14, 0.024],
    [0.365, 0.268, 0.168, 0.028],
    [0.325, 0.281, 0.178, 0.036],
  ],
  SI: [
    [0.335, 0.278, 0.176, 0.034],
    [0.312, 0.286, 0.184, 0.05],
    [0.28, 0.298, 0.192, 0.062],
    [0.21, 0.328, 0.204, 0.067],
    [0.09, 0.38, 0.211, 0.068],
    [-0.03, 0.428, 0.215, 0.067],
    [-0.115, 0.462, 0.216, 0.061],
    [-0.15, 0.476, 0.216, 0.051],
  ],
};

function sposta(B, A, dx = 0, dy = 0, sz = 1) {
  for (const k in B) {
    const b = B[k];
    const a = A[k];

    for (let i = 0; i < b.p.length; i += 3) {
      a.p.push(b.p[i] + dx, b.p[i + 1] + dy, b.p[i + 2] * sz);
      a.n.push(b.n[i], b.n[i + 1], b.n[i + 2]);
    }

    for (const v of b.u) {
      a.u.push(v);
    }

    for (const v of b.c) {
      a.c.push(v);
    }
  }
}

MAXI.tmax560.sh = [
  [0.21, 1.26, 1.13, 0.15],
  [0.3, 1.29, 1.145, 0.19],
  [0.42, 1.315, 1.165, 0.212],
  ...MAXI.tmax560.sh.slice(3),
];

const mix = (a, b, t) => a + (b - a) * t;

const liscia = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const U3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cr: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),

  uni: a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },

  mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
};

function griglia(R) {
  // R[j][i] punti -> geometria con normali morbide pesate sull'area
  const nj = R.length;
  const ni = R[0].length;
  const pos = [];
  const uv = [];
  const ix = [];
  R.forEach((r, j) =>
    r.forEach((p, i) => {
      pos.push(p[0], p[1], p[2]);

      if (p[3] === undefined) {
        uv.push(i / (ni - 1), j / (nj - 1));
      } else {
        uv.push(p[3], p[4]);
      }
    }),
  );

  for (let j = 0; j < nj - 1; j++) {
    for (let i = 0; i < ni - 1; i++) {
      const a = j * ni + i;
      const b = a + 1;
      const c = a + ni;
      const d = c + 1;
      ix.push(a, b, c, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

function lineare(T, x) {
  let i = 0;

  while (i < T.length - 2 && x > T[i + 1][0]) {
    i++;
  }

  return mix(T[i][1], T[i + 1][1], clamp((x - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1));
}

// tubo a raggio variabile, con meno anelli di tube
function tubo(pts, seg = 8) {
  const T = pts.map((p, i) => [i, ...p]);
  const L = pts.length - 1;
  const V = (i, k) => tab(T, i, k);
  return surf(seg, L * 2 + (L < 3 ? 1 : 0), (u, v) => {
    const i = v * L;
    const e = 0.02;

    const d = new THREE.Vector3(
      V(i + e, 1) - V(i - e, 1),
      V(i + e, 2) - V(i - e, 2),
      V(i + e, 3) - V(i - e, 3),
    ).normalize();

    const h = Math.abs(d.z) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    const a = h.cross(d).normalize();
    const b = d.clone().cross(a);
    const r = V(i, 4);
    const q = u * Math.PI * 2;
    return [0, 1, 2].map(
      k => V(i, k + 1) + (a.getComponent(k) * Math.cos(q) + b.getComponent(k) * Math.sin(q)) * r,
    );
  });
}

// P(s,t): superficie base. o: nu,nv suddivisioni; ht/hs nervature [[param,rilievo]]; g mezza fuga,
// b smusso, sp spessore,
// fondo: profondità se è un incavo; c: punto interno per orientare le normali; giu: abbassa tutto
// il pannello
function pan(P, o = {}) {
  const nu = o.nu || 16;
  const nv = o.nv || 10;
  const sp = o.sp ?? 0.006;
  const g = o.g ?? 0.00175;
  const b = o.b ?? 0.0026;
  const giu = o.giu || 0;
  const rif = o.c || (p => [p[0], p[1] - 0.05, 0]);

  const N0 = (s, t) => {
    s = clamp(s, 0.012, 0.988);
    t = clamp(t, 0.012, 0.988);
    const e = 0.006;
    return U3.uni(U3.cr(U3.sub(P(s + e, t), P(s - e, t)), U3.sub(P(s, t + e), P(s, t - e))));
  };

  const m = P(0.5, 0.5);
  const sg = Math.sign(U3.dot(N0(0.5, 0.5), U3.sub(m, rif(m)))) || 1;
  const sfu = o.sfuma ?? 0.12;

  const ril = (s, t) => {
    let h = -giu;

    if (o.ht) {
      h += lineare(o.ht, t) * liscia(0, sfu, s) * liscia(0, sfu, 1 - s);
    }

    if (o.hs) {
      h += lineare(o.hs, s) * liscia(0, sfu, t) * liscia(0, sfu, 1 - t);
    }

    return h;
  };

  const n = (s, t) => {
    const v = N0(s, t);
    return [v[0] * sg, v[1] * sg, v[2] * sg];
  };

  const Q = (s, t, d = 0) => U3.mad(P(s, t), n(s, t), ril(s, t) + d);

  const L = f => {
    let l = 0;
    let p = f(0);

    for (let i = 1; i <= 8; i++) {
      const q = f(i / 8);
      l += U3.len(U3.sub(q, p));
      p = q;
    }

    return Math.max(l, 0.004);
  };

  const Ls = t => L(x => P(x, t));
  const Lt = s => L(x => P(s, x));

  const bordo = o.fondo
    ? [
        [g, 0.0015],
        [g + 0.0006, 0.3 * o.fondo],
        [g + 0.002, o.fondo],
      ]
    : [
        [g, sp],
        [g, b * 0.8],
        [g + b, 0],
      ];

  const camp = (k, brk, len) => {
    const r = bordo.map(([m, d]) => [0, m, d]);
    const lim = (g + b + 0.004) / len;
    const cen = [];

    for (let i = 1; i < k; i++) {
      const f = i / k;

      if (f > lim && f < 1 - lim && !(brk || []).some(q => Math.abs(q[0] - f) < 0.014)) {
        cen.push([f, 0, o.fondo || 0]);
      }
    }

    for (const q of brk || []) {
      if (q[0] > lim && q[0] < 1 - lim) {
        cen.push([q[0], -0.0011, o.fondo || 0], [q[0], 0.0011, o.fondo || 0]);
      }
    }

    cen.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return [...r, ...cen, ...bordo.map(([m, d]) => [1, -m, d]).reverse()];
  };

  const ms = camp(nu, o.hs, Ls(0.5));
  const mt = camp(nv, o.ht, Lt(0.5));
  const cs = mt.map(a => Ls(a[0]));
  const ct = ms.map(a => Lt(a[0]));

  const at = (i, j) => {
    const s = ms[i][0] + clamp(ms[i][1] / cs[j], -0.3, 0.3);
    const t = mt[j][0] + clamp(mt[j][1] / ct[i], -0.3, 0.3);
    const q = Q(s, t, -(o.fondo ? Math.min(ms[i][2], mt[j][2]) : Math.max(ms[i][2], mt[j][2])));

    if (o.reg) {
      const w = P(clamp(s, 0, 1), clamp(t, 0, 1));
      const a = AT[o.reg];
      q[3] = a[0] + a[2] * w[3];
      q[4] = 1 - (a[1] + a[3] * w[4]);
    }

    return q;
  };

  const R = mt.map((_, j) => ms.map((_, i) => at(i, j)));
  // flangia sotto la fuga
  const fl = [];

  if (!o.fondo && !o.nofl) {
    const w = 0.0045;
    const k = Math.max(4, Math.round(Math.max(nu, nv) * 0.5));
    const d = -sp * 0.96;

    for (const e of [0, 1]) {
      const q = e ? -1 : 1;
      fl.push(
        griglia(
          [-w, g + 0.002].map(m =>
            Array.from({ length: k + 1 }, (_, i) => {
              const s = i / k;
              const l = Lt(s);
              return Q(s, e + (q * m) / l, d);
            }),
          ),
        ),
      );
      fl.push(
        griglia(
          [-w, g + 0.002].map(m =>
            Array.from({ length: k + 1 }, (_, i) => {
              const t = i / k;
              const l = Ls(t);
              return Q(e + (q * m) / l, t, d);
            }),
          ),
        ),
      );
    }
  }

  return { g: griglia(R), fl, Q, n, Ls, Lt };
}

function uvCassa(g, k) {
  // coordinate in metri per la grana dei materiali
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const u = g.attributes.uv;

  for (let i = 0; i < p.count; i += 3) {
    const a = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2));
    const b = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2));
    const c = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));

    for (let j = i; j < i + 3; j++) {
      const x = p.getX(j);
      const y = p.getY(j);
      const z = p.getZ(j);
      u.setXY(j, (a > b && a > c ? z : x) * k, (b >= a && b > c ? z : y) * k);
    }
  }

  return g;
}

const _qa = new THREE.Quaternion();
const _su = new THREE.Vector3(0, 1, 0);

const verso = (p, d) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromUnitVectors(_su, new THREE.Vector3(...d).normalize()),
    new THREE.Vector3(1, 1, 1),
  );

const tornio = (pr, s = 20) =>
  new THREE.LatheGeometry(
    pr.map(p => new THREE.Vector2(...p)),
    s,
  );

const netta = g => {
  g = g.index ? g.toNonIndexed() : g;
  g.computeVertexNormals();
  return g;
}; // spigoli vivi

const piatto = (o, a, b, w, h, x = {}) =>
  pan((s, t) => U3.mad(U3.mad(o, a, (s - 0.5) * w), b, (t - 0.5) * h), {
    nu: 2,
    nv: 2,
    g: 0,
    b: 0.0015,
    sp: 0.004,
    nofl: 1,
    ...x,
  });

const AD = {
  num: [0, 0, 0.25, 0.25],
  tmax: [0.25, 0, 0.5, 0.125],
  cc: [0.75, 0, 0.25, 0.125],
  mal: [0.25, 0.125, 0.5, 0.125],
  yam: [0.25, 0.25, 0.5, 0.125],
  yaf: [0.25, 0.375, 0.5, 0.125],
  mas: [0.25, 0.5, 0.5, 0.125],
  cru: [0, 0.25, 0.25, 0.125],
  tar: [0, 0.375, 0.25, 0.25],
  nuf: [0.75, 0.125, 0.25, 0.25],
};

// scritta appoggiata su un pannello, w e h in metri; su/sv: verso di lettura
function scritta(G, Q, s, t, w, h, reg, su, sv, lo) {
  const ls = w / Q.Ls(t);
  const lt = h / Q.Lt(s);
  const r = AD[reg];
  G.add(
    surf(
      lo ? 6 : 14,
      lo ? 3 : 6,
      (u, v) => {
        const p = Q.Q(s + (u - 0.5) * ls, t + (v - 0.5) * lt, 0.0009);
        p[3] = su > 0 ? u : 1 - u;
        p[4] = sv > 0 ? v : 1 - v;
        return p;
      },
      r,
    ),
  );
}

let GF;

function matF() {
  if (GF) {
    return GF;
  }

  const cv = (n, f) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    f(c.getContext('2d'), n);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };

  let sd = 7;
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  const punti = (x, n, k, r0, r1, a) => {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);

    for (let i = 0; i < k; i++) {
      const px = R() * n;
      const py = R() * n;
      const r = r0 + R() * (r1 - r0);
      const c = R() < 0.5 ? 0 : 255;

      for (const dx of [-n, 0, n]) {
        for (const dy of [-n, 0, n]) {
          x.fillStyle = `rgba(${c},${c},${c},${a})`;
          x.beginPath();
          x.arc(px + dx, py + dy, r, 0, 7);
          x.fill();
        }
      }
    }
  };

  const grana = cv(128, (x, n) => punti(x, n, 1500, 0.7, 1.8, 0.3));

  const pelle = cv(128, (x, n) => {
    x.fillStyle = '#b8b8b8';
    x.fillRect(0, 0, n, n);
    x.lineWidth = 1.3;
    x.strokeStyle = 'rgba(30,30,30,.65)';

    for (let i = 0; i < 230; i++) {
      const a = R() * n;
      const b = R() * n;
      const r = 2.5 + R() * 4;

      for (const dx of [-n, 0, n]) {
        for (const dy of [-n, 0, n]) {
          x.beginPath();

          for (let k = 0; k < 6; k++) {
            const q = k * 1.047 + a;
            const e = r * (0.75 + 0.4 * Math.sin(k * 2.1 + b));
            x.lineTo(a + dx + Math.cos(q) * e, b + dy + Math.sin(q) * e);
          }

          x.closePath();
          x.stroke();
        }
      }
    }
  });

  const pieghe = cv(256, (x, n) => {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    x.filter = 'blur(3px)';

    for (let i = 0; i < 46; i++) {
      const y = R() * n;
      const a = R() * n;
      const l = 40 + R() * 90;
      const c = R() < 0.5 ? 20 : 235;

      for (const dy of [-n, 0, n]) {
        for (const dx of [-n, 0, n]) {
          x.strokeStyle = `rgba(${c},${c},${c},.35)`;
          x.lineWidth = 2 + R() * 4;
          x.beginPath();
          x.moveTo(a + dx, y + dy);
          x.quadraticCurveTo(
            a + dx + l / 2,
            y + dy + 14 * (R() - 0.5),
            a + dx + l,
            y + dy + 22 * (R() - 0.5),
          );
          x.stroke();
        }
      }
    }
  });

  const disegno = (x, n, f, s) => {
    x.fillStyle = f;
    x.fillRect(0, 0, n, n);
    x.strokeStyle = s;
    x.lineCap = 'round';
    x.lineWidth = n * 0.055;

    for (const q of [-1, 0, 1]) {
      for (const e of [0, 1]) {
        const m = v => (e ? n - v : v);
        const o = (q + (e ? 0.5 : 0)) * n;
        x.beginPath();
        x.moveTo(o + n * 0.1, m(n * 0.47));
        x.quadraticCurveTo(o + n * 0.5, m(n * 0.4), o + n * 0.86, m(n * 0.24));
        x.stroke();
        x.lineWidth = n * 0.04;
        x.beginPath();
        x.moveTo(o + n * 0.62, m(n * 0.27));
        x.lineTo(o + n * 1.02, m(n * 0.18));
        x.stroke();
        x.lineWidth = n * 0.055;
      }
    }
  };

  const tb = cv(256, (x, n) => disegno(x, n, '#ffffff', '#000000'));
  const tc = cv(256, (x, n) => disegno(x, n, '#ffffff', '#4a4a4a'));

  for (const t of [tb, tc]) {
    t.repeat.set(20, 1);
  }

  const S = o =>
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });

  return (GF = {
    plast: S({ roughness: 0.62, metalness: 0, bumpMap: grana, bumpScale: 0.5 }),
    gomma: S({ roughness: 0.94, metalness: 0, bumpMap: grana, bumpScale: 0.8 }),
    sella: S({ roughness: 0.78, metalness: 0, bumpMap: pelle, bumpScale: 0.9 }),
    metal: S({ roughness: 0.34, metalness: 0.82 }),
    gommaT: S({ roughness: 0.93, metalness: 0, map: tc, bumpMap: tb, bumpScale: 3 }),
    luce: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    lente: S({
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    }),
    cristallo: new THREE.MeshStandardMaterial({
      color: '#cfe2ee',
      roughness: 0.03,
      metalness: 0.1,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    vetro: mats().vetro,
    tuta: S({ roughness: 0.66, metalness: 0, bumpMap: pieghe, bumpScale: 2.2 }),
    casco: S({ roughness: 0.2, metalness: 0.05 }),
  });
}

function gruppi() {
  const G = {};

  for (const k of [
    'ver',
    'v1',
    'v2',
    'v3',
    'dec',
    'plast',
    'gomma',
    'sella',
    'metal',
    'luce',
    'lente',
    'cristallo',
    'vetro',
  ]) {
    G[k] = new Geo();
  }

  return G;
}

function chiudi(G) {
  const o = {};

  for (const k in G) {
    if (G[k].p.length) {
      const g = (o[k] = G[k].build());

      if (k === 'plast' || k === 'gomma') {
        uvCassa(g, 16);
      }

      if (k === 'sella') {
        uvCassa(g, 13);
      }
    }
  }

  return o;
}

function pinzaF(N, lo, G, x, y, z, rot, col) {
  G.metal.add(
    loft(
      [
        [-0.044, 0.012, -0.012, 0.02],
        [-0.036, 0.021, -0.021, 0.026],
        [0.036, 0.023, -0.021, 0.026],
        [0.046, 0.012, -0.012, 0.019],
      ],
      4.5,
      N(16),
      N(8),
    ),
    col,
    M(x, y, z, 0, 0, rot),
  );

  if (!lo) {
    for (const e of [-1, 1]) {
      for (const w of [-1, 1]) {
        G.metal.add(
          tornio(
            [
              [0.013, 0],
              [0.013, 0.003],
              [0.0105, 0.004],
              [0.009, 0.002],
              [0, 0.002],
            ],
            14,
          ),
          '#2a2c2f',
          M(x, y, z, 0, 0, rot).multiply(verso([e * 0.019, 0.001, w * 0.025], [0, 0, w])),
        );
        G.metal.add(
          tornio(
            [
              [0.005, 0],
              [0.005, 0.005],
              [0, 0.005],
            ],
            8,
          ),
          '#c9ced2',
          M(x, y, z, 0, 0, rot).multiply(verso([e * 0.038, 0.009, w * 0.02], [0, 0, w])),
        );
      }
    }
  }
}

function manubrio(Z, g, W, N, lo, sc, cop, blk = '#17181a', dk = '#232528') {
  const [gx, gy, gz] = g;
  const X = gx - W;
  const k = gz / 0.34;
  Z.metal.add(
    tubo(
      [
        [X + (cop ? 0.045 : 0.095), gy + 0.012, -0.05, 0.0125],
        [X + (cop ? 0.045 : 0.095), gy + 0.012, 0, 0.0125],
        [X + (cop ? 0.045 : 0.095), gy + 0.012, 0.05, 0.0125],
      ].map(p => p),
      N(10),
    ),
    dk,
  );

  for (const s of [-1, 1]) {
    Z.metal.add(
      tubo(
        [
          [X + (cop ? 0.045 : 0.095), gy + 0.012, s * 0.04 * k, 0.0115],
          [X + (cop ? 0.044 : 0.085), gy + 0.014, s * 0.1 * k, 0.0112],
          [X + 0.04, gy + 0.008, s * 0.18 * k, 0.0112],
          [X + 0.006, gy, s * (gz - 0.095), 0.0112],
          [X, gy, s * (gz + 0.07), 0.0112],
        ],
        N(10),
      ),
      '#1d1f21',
    );
    Z.gomma.add(
      tornio(
        [
          [0.0115, -0.066],
          [0.0215, -0.064],
          [0.0215, -0.058],
          ...Array.from({ length: lo ? 2 : 8 }, (_, i) => [
            [0.0165, -0.055 + i * (lo ? 0.05 : 0.0143)],
            [0.0182, -0.0525 + i * (lo ? 0.05 : 0.0143)],
            [0.0182, -0.049 + i * (lo ? 0.05 : 0.0143)],
            [0.0165, -0.0465 + i * (lo ? 0.05 : 0.0143)],
          ]).flat(),
          [0.0172, 0.066],
          [0.0115, 0.067],
        ],
        N(16),
      ),
      '#0f1011',
      verso([X, gy, s * gz], [0, 0, s]),
    );
    Z.metal.add(
      tornio(
        [
          [0.012, 0],
          [0.0165, 0.003],
          [0.0165, 0.018],
          [0.013, 0.024],
          [0, 0.024],
        ],
        N(14),
      ),
      '#7e8489',
      verso([X, gy, s * (gz + 0.068)], [0, 0, s]),
    );
    Z.plast.add(
      loft(
        [
          [-0.028, 0.017, -0.017, 0.022],
          [-0.018, 0.021, -0.022, 0.027],
          [0.022, 0.02, -0.022, 0.027],
          [0.036, 0.012, -0.014, 0.02],
        ],
        4,
        N(14),
        N(8),
      ),
      blk,
      M(X + 0.004, gy + 0.001, s * (gz - 0.092)),
    );

    if (!lo) {
      for (const [dy, c] of [
        [0.008, '#c8202a'],
        [-0.006, '#d9dcde'],
      ]) {
        Z.plast.add(box(0.004, 0.007, 0.012), c, M(X - 0.026, gy + dy, s * (gz - 0.092)));
      }
    }

    Z.metal.add(
      loft(
        [
          [-0.012, 0.012, -0.012, 0.03],
          [0, 0.016, -0.015, 0.034],
          [0.022, 0.012, -0.012, 0.028],
        ],
        4,
        N(12),
        N(6),
      ),
      sc,
      M(X + 0.035, gy + 0.004, s * (gz - 0.115)),
    );
    Z.plast.add(
      tornio(
        [
          [0.0175, 0],
          [0.0185, 0.018],
          [0.0205, 0.02],
          [0.0205, 0.026],
          [0.017, 0.028],
          [0, 0.028],
        ],
        N(16),
      ),
      '#1e2022',
      verso([X + 0.04, gy + 0.014, s * (gz - 0.125)], [0.1, 1, 0]),
    );
    Z.metal.add(
      tubo(
        [
          [X + 0.045, gy + 0.002, s * (gz - 0.1), 0.0068],
          [X + 0.066, gy + 0.004, s * (gz - 0.07), 0.0056],
          [X + 0.068, gy, s * (gz - 0.01), 0.005],
          [X + 0.062, gy - 0.004, s * (gz + 0.045), 0.0046],
          [X + 0.054, gy - 0.004, s * (gz + 0.068), 0.0052],
          [X + 0.053, gy - 0.004, s * (gz + 0.074), 0.006],
          [X + 0.053, gy - 0.004, s * (gz + 0.079), 0.002],
        ],
        N(8),
      ),
      '#9ba1a6',
    );

    if (!cop) {
      Z.gomma.add(
        tubo(
          [
            [X + 0.05, gy + 0.004, s * (gz - 0.14), 0.0036],
            [X + 0.095, gy + 0.03, s * 0.15 * k, 0.0036],
            [X + 0.13, gy + 0.02, s * 0.09, 0.0036],
            [X + 0.17, gy - 0.03, s * 0.06, 0.0036],
          ],
          N(6),
        ),
        '#0b0b0c',
      );
    }
  }
}

// chiusura piatta di un loft nella sua prima sezione
function tappo(G, S, n, seg, col, dx = 0, k = 1) {
  const [x, t, b, w] = S;
  G.add(
    surf(seg, 1, (u, v) => {
      const a = u * Math.PI * 2;
      return [
        x + dx,
        (t + b) / 2 + ((t - b) / 2) * k * sp(Math.cos(a), 2 / n) * v,
        w * k * sp(Math.sin(a), 2 / n) * v,
      ];
    }),
    col,
  );
}

function geoFine(mo, lo, tb, np) {
  const key = 'F' + mo + (lo ? 'l' : '') + (tb ? 't' : '') + (np ? 'n' : '');

  if (geoCache[key]) {
    return geoCache[key];
  }

  const O = MAXI[mo];
  const A = gruppi();
  const Z = gruppi();
  const q = lo ? 0.36 : 0.68;
  const N = n => Math.max(4, Math.round(n * q));
  const blk = '#17181a';
  const dk = '#232528';
  const K = O.f;
  const sc = K.sc;
  const m5 = mo === 'tmax500';
  const yb = O.sh[0][0] + 0.004;
  const met = (P, o) => ({ ...o, nu: N(o.nu || 16), nv: N(o.nv || 10) });

  const posa = (G, grp, P, o, col) => {
    const p = pan(P, met(P, o));
    G[grp].add(p.g, /^v[123]$/.test(grp) ? null : col || blk);

    for (const f of p.fl) {
      G.plast.add(f, '#060607');
    }

    return p;
  };

  const vite = (G, p, s, t, r = 0.0048) => {
    if (lo) {
      return;
    }

    const a = p.Q(s, t, 0.0002);
    const n = p.n(s, t);
    G.metal.add(
      tornio(
        [
          [r, -0.001],
          [r * 0.86, 0.0026],
          [r * 0.5, 0.0026],
          [0, 0.0002],
        ],
        8,
      ),
      '#a9aeb3',
      verso(a, n),
    );
  };

  // --- sezioni: spigoli arrotondati al posto delle curve gonfie
  const sez = T => {
    const f = v => {
      let z = 0;
      let y = 0;

      for (let k = -2; k <= 2; k++) {
        const w = clamp(v + k * 0.013, 0, 1);
        z += lineare(
          T.map(r => [r[0], r[1]]),
          w,
        );
        y += lineare(
          T.map(r => [r[0], r[2]]),
          w,
        );
      }

      return [z / 5, y / 5];
    };

    const n = 400;
    const t = Array.from({ length: n + 2 }, (_, i) => f(Math.min(1, i / n)));

    return v => {
      const k = clamp(v, 0, 1) * n;
      const i = k | 0;
      const e = k - i;
      const a = t[i];
      const b = t[i + 1];
      return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    };
  };

  const corpo = (S, sz) => (x, v, s) => {
    const t = tab(S, x, 1);
    const b = tab(S, x, 2);
    const w = tab(S, x, 3);
    const [a, c] = sz(v);
    return [x, (t + b) / 2 + ((t - b) / 2) * c, s * w * a];
  };

  const s0 = sez([
    [0, 0, 1],
    [0.2, 0.5, 0.985],
    [0.36, 0.86, 0.8],
    [0.52, 1, 0.34],
    [0.7, 0.94, -0.2],
    [0.86, 0.78, -0.72],
    [1, 0.6, -1],
  ]);

  const s1 = sez([
    [0, 0, 1],
    [0.24, 0.86, 1],
    [0.36, 0.985, 0.8],
    [0.52, 1, 0.28],
    [0.7, 0.9, -0.32],
    [0.86, 0.62, -0.88],
    [1, 0.3, -1],
  ]);

  const C0 = corpo(O.corpi[0], s0);
  const C1 = corpo(O.corpi[1], s1);
  const T = O.sh;

  const vz = k => {
    let a = 0;
    let b = 0.5;

    for (let i = 0; i < 18; i++) {
      const m = (a + b) / 2;

      if (s0(m)[0] < k) {
        a = m;
      } else {
        b = m;
      }
    }

    return (a + b) / 2;
  };

  // --- muso: x lungo il lato con piani inclinati
  const FQ = [
    [0, 1],
    [0.2, 0.985],
    [0.6, 0.77],
    [0.9, 0.4],
    [1, 0],
  ];

  const Fq = x => {
    let r = 0;

    for (let k = -2; k <= 2; k++) {
      r += lineare(FQ, Math.min(1, Math.abs(x + k * 0.017)));
    }

    return r / 5;
  };

  const Mu = (t, y) => {
    const k = Math.sin((clamp(t, -1, 1) * Math.PI) / 2);
    const cx = tab(T, y, 1);
    const ex = tab(T, y, 2);
    return [ex + (cx - ex) * Fq(k), y, tab(T, y, 3) * k];
  };

  const cM = p => [1.12, p[1] - 0.02, 0];

  const xi = (y, z) => {
    const w = tab(T, y, 3);
    const k = Math.min(1, Math.abs(z) / w);
    return tab(T, y, 2) - 0.012 - 0.034 * Math.sqrt(1 - k * k);
  };

  const fine = (x, v, s, C) => {
    for (let i = 0; i < 3; i++) {
      const p = C(x, v, s);
      x = xi(p[1], p[2]) - 0.002;
    }

    return x;
  }; // dove il corpo incontra il retroscudo

  // ===== coda, fianchi, tunnel =====
  const memo = f => {
    const m = new Map();

    return x => {
      let y = m.get(x);

      if (y === undefined) {
        m.set(x, (y = f(x)));
      }

      return y;
    };
  };

  const tabella = (f, a, b, n) => {
    const t = Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

    return x => {
      const k = clamp(((x - a) / (b - a)) * n, 0, n - 1e-6);
      const i = k | 0;
      return t[i] + (t[i + 1] - t[i]) * (k - i);
    };
  };

  const sw = x => tab(O.sella, x, 3);

  const v0 = tabella(
    x =>
      x < O.sella[0][0]
        ? 0.25
        : Math.max(0.25, vz(Math.min(0.9, (sw(x) + 0.004) / tab(O.corpi[0], x, 3)))),
    -0.3,
    0.7,
    240,
  );

  const fA = v => 0.5 - 0.36 * v;

  const VT = x =>
    lineare(
      [
        [0.2, 0.24],
        [0.6, 0.27],
        [0.9, 0.37],
        [1.2, 0.5],
      ],
      x,
    );

  const VB = x =>
    lineare(
      [
        [0.2, 0.84],
        [0.6, 0.8],
        [0.8, 0.73],
        [1.05, 0.74],
        [1.2, 0.7],
      ],
      x,
    );

  const VL = 0.68;

  for (const s of [1, -1]) {
    // la giunzione codone-fianco è una curva sola, trovata per approssimazioni
    const cuce = (va, vb, t) => {
      let x = 0.34;
      let v = 0.4;

      for (let i = 0; i < 9; i++) {
        v = mix(va(x), vb(x), t);
        x = mix(x, fA(v), 0.7);
      }

      return x;
    };

    const cu1 = memo(t => cuce(v0, () => VL, t));
    const cu2 = memo(t => cuce(VT, VB, t));
    const fi1 = memo(v => fine(1.16, v, s, C0));

    const cod = posa(
      A,
      'v1',
      (a, t) => {
        const x = mix(K.cx[1], cu1(t), a);
        return C0(x, mix(v0(x), VL, t), s);
      },
      {
        nu: 26,
        nv: 14,
        ht: [
          [0, 0],
          [0.2, 0.0055],
          [0.27, -0.0005],
          [1, 0],
        ],
        sfuma: 0.25,
      },
    );

    posa(
      A,
      'plast',
      (a, t) => {
        const x = mix(K.cx[1], fA(mix(VL, 1, t)), a);
        return C0(x, mix(VL, 1, t), s);
      },
      { nu: 20, nv: 6, giu: 0.002 },
      dk,
    );

    const fi = posa(
      A,
      K.fi,
      (a, t) => {
        const vv = mix(0.3, 0.82, t);
        const x0 = cu2(t);
        const x = mix(x0, fi1(vv), a);
        return C0(x, mix(VT(x), VB(x), t), s);
      },
      {
        nu: 34,
        nv: 16,
        ht: [
          [0, 0],
          [0.4, 0.0085],
          [0.45, 0.0005],
          [0.78, 0.001],
          [0.82, 0.005],
          [1, 0.002],
        ],
        sfuma: 0.2,
      },
    );

    posa(
      A,
      K.su,
      (a, t) => {
        const x0 = 0.36;
        const x = mix(x0, fi1(mix(0, 0.45, t)), a);
        return C0(x, mix(0.0, VT(x), t), s);
      },
      {
        nu: 26,
        nv: 8,
        ht: [
          [0, 0],
          [0.6, 0.003],
          [0.66, 0],
          [1, 0],
        ],
        nofl: 0,
      },
    );
    posa(
      A,
      K.sotto,
      (a, t) => {
        const x = mix(fA(mix(0.82, 1, t)), fi1(mix(0.72, 1, t)), a);
        return C0(x, mix(VB(x), 1, t), s);
      },
      { nu: 28, nv: 6 },
    );

    if (m5) {
      for (const [q, t0, t1] of [
        [fi, 0.66, 0.84],
        [cod, 0.8, 0.97],
      ]) {
        A.v2.add(
          pan((u, w) => q.Q(mix(0.008, 0.992, u), mix(t0, t1, w), 0.0014), {
            nu: N(34),
            nv: 2,
            g: 0,
            b: 0.0008,
            sp: 0.0008,
            nofl: 1,
          }).g,
        );
      }

      scritta(A.dec, cod, 0.72, 0.42, 0.118, 0.098, 'num', s, 1, lo);
      scritta(A.dec, fi, 0.42, 0.31, 0.33, 0.0825, 'tmax', s, 1, lo);
      scritta(A.dec, fi, 0.72, 0.36, 0.12, 0.06, 'cc', s, 1, lo);
    } else {
      scritta(A.dec, cod, 0.46, 0.64, 0.21, 0.0525, 'tmax', s, 1, lo);
      scritta(A.dec, fi, 0.24, 0.6, 0.128, 0.106, 'num', s, 1, lo);
      scritta(A.dec, fi, 0.68, 0.62, 0.15, 0.075, 'cc', s, 1, lo);
    }

    vite(A, cod, 0.12, 0.86);
    vite(A, cod, 0.9, 0.86);
    vite(A, fi, 0.06, 0.86);
    vite(A, fi, 0.965, 0.12);
    vite(A, fi, 0.965, 0.86);
    // ===== carena bassa: pedana, lama chiara, sottopancia =====
    const xb = memo(v => Math.min(1.16, fine(1.14, v, s, C1)));

    const LA = x =>
      lineare(
        [
          [0.56, 0.3],
          [0.7, 0.31],
          [0.95, 0.44],
          [1.16, 0.64],
        ],
        x,
      );

    const LB = x =>
      lineare(
        [
          [0.56, 0.34],
          [0.8, 0.62],
          [1.05, 0.83],
          [1.16, 0.88],
        ],
        x,
      );

    const pe = posa(
      A,
      'plast',
      (a, t) => {
        const v = mix(0.1, 0.3, t);
        const x = mix(0.56, xb(v), a);
        return C1(x, v, s);
      },
      { nu: 22, nv: 6 },
      dk,
    );

    if (!lo) {
      for (let i = 0; i < 9; i++) {
        const a = 0.34 + i * 0.066;
        A.gomma.add(
          pan((u, w) => pe.Q(a + u * 0.045 + (w - 0.5) * 0.03, mix(0.3, 0.86, w), 0.0016), {
            nu: 2,
            nv: 4,
            g: 0,
            b: 0.0012,
            sp: 0.002,
            nofl: 1,
          }).g,
          '#0e0f10',
        );
      }
    }

    const la = posa(
      A,
      'v1',
      (a, t) => {
        const x = mix(0.6, xb(0.7), a);
        return C1(x, mix(LA(x), LB(x), t), s);
      },
      {
        nu: 28,
        nv: 8,
        ht: [
          [0, 0],
          [0.17, 0.004],
          [0.23, -0.0005],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    posa(
      A,
      'v3',
      (a, t) => {
        const x = mix(0.76, xb(0.45), a);
        return C1(x, mix(0.3, LA(x), t), s);
      },
      { nu: 18, nv: 5 },
    );
    posa(
      A,
      'v3',
      (a, t) => {
        const x = mix(0.58, xb(0.9), a);
        return C1(x, mix(LB(x), 1, t), s);
      },
      { nu: 24, nv: 8 },
    );
    scritta(A.dec, la, 0.56, 0.62, 0.17, 0.0425, 'mal', s, 1, lo);
    vite(A, la, 0.05, 0.5, 0.004);
    vite(A, la, 0.96, 0.5);
  }

  A.plast.add(
    surf(N(24), 2, (u, v) => {
      const x = mix(K.cx[1], 1.14, u);
      const p = C0(x, 1, 1);
      return [x, p[1] + 0.004, p[2] * (v * 2 - 1)];
    }),
    blk,
  );
  A.plast.add(
    surf(N(14), 2, (u, v) => {
      const x = mix(0.57, 1.15, u);
      const p = C1(x, 1, 1);
      return [x, p[1] + 0.004, p[2] * (v * 2 - 1)];
    }),
    blk,
  );

  for (const S of O.scuri) {
    A.plast.add(loft(S, 3.4, N(18), N(14)), blk);
    tappo(A.plast, S[0], 3.4, N(18), blk);
  }

  A.plast.add(
    loft(
      [
        [0.55, 0.5, 0.27, 0.1],
        [0.75, 0.47, 0.26, 0.13],
        [1, 0.46, 0.25, 0.13],
        [1.12, 0.5, 0.24, 0.12],
      ],
      4,
      N(14),
      N(10),
    ),
    blk,
  );
  // becco della coda e coperchio dietro la sella
  posa(
    A,
    'v1',
    (a, t) => {
      const k = t * 2 - 1;
      const x = mix(K.cx[0], K.cx[1], a);
      return C0(x, Math.abs(k) * 0.66, Math.sign(k) || 1);
    },
    { nu: 8, nv: 20 },
  );

  const cop = posa(
    A,
    'plast',
    (a, t) => {
      const k = t * 2 - 1;
      const x = mix(K.cx[1], K.cx[2], a);
      return C0(x, Math.abs(k) * 0.25, Math.sign(k) || 1);
    },
    { nu: 6, nv: 8, giu: 0.002 },
    dk,
  );

  A.plast.add(
    surf(N(8), 2, (u, v) => {
      const p = C0(mix(K.cx[0] + 0.002, K.cx[1] - 0.002, u), 0.66, 1);
      return [p[0], p[1] - 0.001, p[2] * (v * 2 - 1)];
    }),
    blk,
  );

  // maniglie passeggero
  {
    const A0 = A;

    {
      const A = gruppi();

      for (const s of [1, -1]) {
        A.plast.add(
          tubo(
            [
              [0.2, 0.93, s * 0.142, 0.009],
              [0.12, 0.968, s * 0.15, 0.0105],
              [0.02, 0.985, s * 0.138, 0.0105],
              [-0.07, 0.985, s * 0.1, 0.01],
              [-0.1, 0.965, s * 0.06, 0.009],
              [-0.09, 0.944, s * 0.045, 0.008],
            ],
            N(12),
          ),
          blk,
        );
        A.plast.add(
          tornio(
            [
              [0.016, -0.006],
              [0.016, 0.004],
              [0.012, 0.007],
              [0, 0.007],
            ],
            N(12),
          ),
          dk,
          verso([0.2, 0.925, s * 0.142], [0, 0.8, s * 0.6]),
        );
      }

      sposta(A, A0, ...K.ma);
    }
  }

  // ===== muso e scudo =====
  const YL = t => lineare(K.YL, Math.abs(t));
  const YH = t => lineare(K.YH, Math.abs(t));
  const YS = t => lineare(K.YS, Math.abs(t));
  const y1 = K.y1;

  const cup = posa(
    A,
    'v1',
    (s, t) => {
      const k = s * 2 - 1;
      return Mu(k, mix(YH(k), y1, t));
    },
    {
      nu: 44,
      nv: 18,
      c: cM,
      hs: [
        [0, 0],
        [0.12, 0],
        [0.3, 0.001],
        [0.335, 0.0065],
        [0.5, 0.009],
        [0.665, 0.0065],
        [0.7, 0.001],
        [0.88, 0],
        [1, 0],
      ],
      sfuma: 0.34,
    },
  );

  posa(
    A,
    'v1',
    (s, t) => {
      const k = mix(-0.1, 0.1, s);
      return Mu(k, mix(YL(k), YH(k), t));
    },
    { nu: 6, nv: 4, c: cM },
  );

  const men = posa(
    A,
    'v1',
    (s, t) => {
      const k = s * 2 - 1;
      return Mu(k, mix(YS(k), YL(k), t));
    },
    {
      nu: 44,
      nv: 9,
      c: cM,
      ht: [
        [0, 0],
        [0.4, 0.006],
        [0.48, 0],
        [1, 0],
      ],
      sfuma: 0.1,
    },
  );

  A.dec.add(
    surf(
      lo ? 6 : 14,
      lo ? 4 : 8,
      (u, v) => {
        const k = mix(-0.2, 0.2, u);
        const y = mix(K.ny - 0.0425, K.ny + 0.0425, v);
        const p = Mu(k, y);
        const n = U3.uni([1, 0.75, p[2] * 1.2]);
        const q = U3.mad(p, n, 0.0105);
        q[3] = 1 - u;
        q[4] = 1 - v;
        return q;
      },
      AD.nuf,
    ),
  );

  // filetto del colore 2 sopra i fari
  for (const s of [1, -1]) {
    A.v2.add(
      surf(N(24), 1, (u, v) => {
        const k = s * mix(0.13, 0.82, u);
        const w = 0.0035 + 0.004 * Math.sin(u * Math.PI);
        const p = Mu(k, YH(k) + 0.013 + v * w);
        const n = U3.uni([p[0] - 1.12, 0.05, p[2]]);
        return U3.mad(p, n, 0.0012);
      }),
    );
  }

  for (const s of [1, -1]) {
    const F = (a, t) => {
      const k = s * mix(0.1, 0.7, a);
      return Mu(k, mix(YL(k), YH(k), t));
    };

    // faro: incavo, parabole, lampade, luce diurna, vetro
    const va = pan(F, { nu: N(22), nv: N(8), c: cM, fondo: 0.044 });
    A.plast.add(va.g, '#040506');

    for (const [a, t, r] of [
      [0.36, 0.53, 0.031],
      [0.71, 0.5, 0.028],
    ]) {
      const n = va.n(a, t);
      const ax = U3.uni([n[0] * 0.55 + 0.45, n[1] * 0.4, n[2] * 0.55]);
      const p = va.Q(a, t, -0.0175);
      A.metal.add(
        tornio(
          [
            [r * 1.1, -0.012],
            [r * 1.1, 0.001],
            [r * 1.02, 0.003],
            [r * 0.96, 0],
          ],
          N(30),
        ),
        '#f4f7f9',
        verso(p, ax),
      );

      for (const [q0, q1, d0, d1, c] of [
        [0.96, 0.8, 0, -0.012, '#9aa4ac'],
        [0.8, 0.56, -0.012, -0.021, '#4c555c'],
        [0.56, 0.3, -0.021, -0.0255, '#c9d2d8'],
      ]) {
        A.metal.add(
          tornio(
            [
              [r * q0, d0],
              [(r * (q0 + q1)) / 2, (d0 + d1) / 2 - 0.001],
              [r * q1, d1],
            ],
            N(30),
          ),
          c,
          verso(p, ax),
        );
      }

      A.luce.add(
        tornio(
          [
            [r * 0.3, -0.026],
            [r * 0.29, -0.014],
            [r * 0.17, -0.009],
            [0, -0.008],
          ],
          N(16),
        ),
        '#ffffff',
        verso(p, ax),
      );
    }

    if (K.drl) {
      A.luce.add(
        tubo(
          [0.05, 0.2, 0.4, 0.6, 0.8, 0.95].map(a => [...va.Q(a, 0.15, -0.006), 0.0036]),
          N(6),
        ),
        '#f2f8ff',
      );
      A.luce.add(
        tubo(
          [0.9, 0.95, 0.965].map((a, i) => [...va.Q(a, 0.17 + i * 0.3, -0.006), 0.0034]),
          N(6),
        ),
        '#f2f8ff',
      );
    } else {
      A.luce.add(
        tubo(
          [0.1, 0.16, 0.22].map(a => [...va.Q(a, 0.45, -0.012), 0.006]),
          N(6),
        ),
        '#fff3d8',
      );
    }

    A.cristallo.add(
      pan(F, { nu: N(18), nv: N(6), c: cM, g: 0.0012, b: 0.002, sp: 0.004, nofl: 1 }).g,
    );

    // freccia incassata nella guancia
    const G = (a, t) => {
      const k = s * mix(0.7, 0.8, a);
      return Mu(k, mix(YL(k), YH(k), t));
    };

    const vf = pan(G, { nu: 4, nv: 4, c: cM, fondo: 0.012 });
    A.plast.add(vf.g, '#0c0d0f');
    A.luce.add(
      tubo(
        [0.15, 0.5, 0.85].map(t => [...vf.Q(0.5, t, -0.007), 0.004]),
        N(6),
      ),
      '#d9780c',
    );
    A.lente.add(
      pan(G, { nu: 4, nv: 4, c: cM, g: 0.0012, b: 0.002, sp: 0.004, nofl: 1 }).g,
      '#ff8a14',
    );

    const gu = posa(
      A,
      'v1',
      (a, t) => {
        const k = s * mix(0.8, 1, a);
        return Mu(k, mix(YL(k), YH(k), t));
      },
      { nu: 6, nv: 4, c: cM },
    );

    // ali dello scudo
    const al = posa(
      A,
      'v3',
      (a, t) => {
        const k = s * mix(0.3, 1, a);
        return Mu(k, mix(yb, YS(k), t));
      },
      {
        nu: 18,
        nv: 26,
        c: cM,
        hs: [
          [0, 0],
          [0.3, 0.001],
          [0.36, 0.007],
          [1, 0],
        ],
        sfuma: 0.16,
      },
    );

    scritta(A.dec, al, 0.5, 0.42, 0.12, 0.03, 'mas', -s, -1, lo);
    vite(A, al, 0.9, 0.06);
    vite(A, al, 0.9, 0.55);
    vite(A, men, 0.5 + s * 0.47, 0.5);
    vite(A, cup, 0.5 + s * 0.44, 0.5);
    // bordo in gomma che chiude scudo e retroscudo
    A.gomma.add(
      tubo(
        [yb, ...T.map(r => r[0]).filter(y => y > yb + 0.02 && y < y1 - 0.01), y1].map(y => [
          tab(T, y, 2) - 0.005,
          y,
          s * tab(T, y, 3) * 0.982,
          0.0085,
        ]),
        N(8),
      ),
      '#0d0e0f',
    );

    // retroscudo: bauletti e parte bassa
    const In = (k, y) => {
      const z = tab(T, y, 3) * 0.975 * Math.sin((k * Math.PI) / 2);
      return [xi(y, z), y, z];
    };

    const cI = p => [1.35, p[1], 0];

    const bau = posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(K.ba, y1 - 0.085, t)),
      {
        nu: 8,
        nv: 12,
        c: cI,
        b: 0.004,
        ht: [
          [0, 0],
          [0.1, 0.006],
          [0.9, 0.006],
          [1, 0],
        ],
      },
      dk,
    );

    posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(yb, K.ba, t)),
      { nu: 8, nv: 14, c: cI },
      blk,
    );
    posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(y1 - 0.085, y1 - 0.004, t)),
      { nu: 8, nv: 3, c: cI },
      blk,
    );

    if (!lo) {
      const p = bau.Q(0.5, 0.86, 0.001);
      A.metal.add(
        tornio(
          [
            [0.011, -0.002],
            [0.011, 0.003],
            [0.009, 0.004],
            [0, 0.004],
          ],
          14,
        ),
        '#8d9297',
        verso(p, bau.n(0.5, 0.86)),
      );
    }
  }

  {
    const cI = p => [1.35, p[1], 0];

    const In = (k, y) => {
      const z = tab(T, y, 3) * 0.975 * Math.sin((k * Math.PI) / 2);
      return [xi(y, z), y, z];
    };

    posa(
      A,
      'plast',
      (a, t) => In(mix(-0.32, 0.32, a), mix(yb, y1 - 0.004, t)),
      { nu: 8, nv: 20, c: cI },
      blk,
    );

    // bocca sotto il becco, fascia col nome, radiatore
    const cen = (y0, y1f) => (a, t) => {
      const k = mix(-0.3, 0.3, a);
      return Mu(k, mix(y0, y1f(k), t));
    };

    const bo = pan(cen(K.bo[3], YS), { nu: N(10), nv: N(5), c: cM, fondo: 0.035 });
    A.plast.add(bo.g, '#08090a');

    for (const t of [0.3, 0.55, 0.8]) {
      A.plast.add(
        tubo(
          [0.03, 0.25, 0.5, 0.75, 0.97].map(a => [...bo.Q(a, t, -0.012), 0.0042]),
          N(6),
        ),
        dk,
      );
    }

    const fa = posa(
      A,
      'v3',
      cen(K.bo[2], () => K.bo[3]),
      {
        nu: 14,
        nv: 7,
        c: cM,
        ht: [
          [0, 0],
          [0.5, 0.005],
          [1, 0],
        ],
      },
    );

    if (m5) {
      scritta(A.dec, men, 0.5, 0.32, 0.15, 0.0375, 'yam', -1, -1, lo);
      A.v2.add(
        pan((u, w) => men.Q(mix(0.006, 0.994, u), mix(0.76, 0.86, w), 0.0016), {
          nu: N(60),
          nv: 2,
          g: 0,
          b: 0.0008,
          sp: 0.0008,
          nofl: 1,
          c: cM,
        }).g,
      );
    } else {
      scritta(A.dec, fa, 0.5, 0.5, 0.15, 0.0375, 'yam', -1, -1, lo);
    }

    const ra = pan(
      cen(K.bo[1], () => K.bo[2]),
      { nu: N(10), nv: N(10), c: cM, fondo: 0.03 },
    );

    A.plast.add(ra.g, '#0a0b0c');
    A.metal.add(
      pan((a, t) => ra.Q(mix(0.06, 0.94, a), mix(0.05, 0.95, t), -0.026), {
        nu: 4,
        nv: 4,
        g: 0,
        b: 0.001,
        sp: 0.002,
        nofl: 1,
        c: cM,
      }).g,
      '#4a4f54',
    );

    if (!lo) {
      for (let i = 0; i < 13; i++) {
        A.metal.add(
          tubo(
            [0.06, 0.5, 0.94].map(a => [...ra.Q(a, 0.08 + i * 0.07, -0.0235), 0.0016]),
            4,
          ),
          '#7d8388',
        );
      }

      for (const a of [0.27, 0.5, 0.73]) {
        A.plast.add(
          tubo(
            [0.03, 0.5, 0.97].map(t => [...ra.Q(a, t, -0.008), 0.0035]),
            6,
          ),
          dk,
        );
      }
    }

    posa(
      A,
      'v3',
      cen(K.bo[0], () => K.bo[1]),
      { nu: 12, nv: 3, c: cM },
    );
  }

  // ===== plancia, strumenti, parabrezza =====
  {
    const r = T.at(-1);

    {
      const A0 = A;

      {
        const A = gruppi();
        A.plast.add(
          loft(
            [
              [1.075, 1.045, 1.02, 0.085],
              [1.09, 1.076, 1.03, 0.118],
              [1.16, 1.088, 1.03, 0.125],
              [1.24, 1.086, 1.03, 0.085],
              [1.292, 1.066, 1.035, 0.03],
            ],
            3.4,
            N(18),
            N(10),
          ),
          blk,
        );
        A.plast.add(
          loft(
            [
              [1.1, 1.098, 1.07, 0.088],
              [1.115, 1.13, 1.07, 0.098],
              [1.165, 1.158, 1.07, 0.1],
              [1.2, 1.15, 1.07, 0.09],
              [1.23, 1.1, 1.07, 0.07],
            ],
            4,
            N(20),
            N(10),
          ),
          dk,
        );
        const n = U3.uni([-0.62, 0.78, 0]);
        const e = U3.uni([0.78, 0.62, 0]);
        const cp = [1.1175, 1.139, 0];
        const sc1 = piatto(cp, [0, 0, 1], e, 0.168, 0.064, { c: () => [1.2, 1.05, 0] });
        A.plast.add(sc1.g, '#08090a');
        const rr = AD.cru;
        A.dec.add(
          surf(
            2,
            2,
            (u, v) => {
              const p = U3.mad(
                U3.mad(U3.mad(cp, [0, 0, 1], (u - 0.5) * 0.158), e, (0.5 - v) * 0.056),
                n,
                0.0012,
              );

              p[3] = u;
              p[4] = v;
              return p;
            },
            rr,
          ),
        );
        A.cristallo.add(
          piatto(U3.mad(cp, n, 0.002), [0, 0, 1], e, 0.164, 0.06, { c: () => [1.2, 1.05, 0] }).g,
        );
        sposta(A, A0, ...K.pl);
      }
    }

    const [xb, yb, xt, yt, wb, wt] = O.scr;

    const W = (s, t) => {
      const a = s * 2 - 1;
      const w = wb + (wt - wb) * t * t;
      const k = Math.abs(a);
      return [
        xb + (xt - xb) * t - 0.1 * a * a * (1 - 0.3 * t),
        yb +
          (yt - yb) * Math.pow(t, 0.9) -
          0.05 * a * a * t +
          0.012 * Math.max(0, 0.35 - k) * t * -1,
        w * a,
      ];
    };

    const cW = p => [p[0] - 0.3, p[1] - 0.3, 0];

    const ws = pan(W, {
      nu: N(24),
      nv: N(12),
      c: cW,
      g: 0,
      b: 0.0012,
      sp: 0.0032,
      nofl: 1,
      hs: [
        [0, 0],
        [0.22, 0],
        [0.26, 0.004],
        [0.5, 0.005],
        [0.74, 0.004],
        [0.78, 0],
        [1, 0],
      ],
      sfuma: 0.3,
    });

    A.vetro.add(ws.g);
    A.gomma.add(
      tubo(
        [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1].map(a => [...ws.Q(a, 0.012, -0.001), 0.0045]),
        N(8),
      ),
      blk,
    );
    A.plast.add(
      surf(N(20), 2, (u, v) => {
        const p = W(u, 0);
        const m = Mu((u * 2 - 1) * 0.86, y1 - 0.025);
        return [mix(p[0], m[0], v), mix(p[1] + 0.004, m[1] + 0.002, v), mix(p[2], m[2], v)];
      }),
      blk,
    );

    for (const a of [0.12, 0.36, 0.64, 0.88]) {
      vite(A, ws, a, 0.07, 0.0065);
    }
  }

  // ===== sella a sei pezze con cuciture =====
  const SE = (x, v) => {
    const t = tab(O.sella, x, 1);
    const b = tab(O.sella, x, 2);
    const w = tab(O.sella, x, 3);
    const a = v * 1.85;
    return [x, (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 0.72), w * sp(Math.sin(a), 0.72)];
  };

  const cS = p => [p[0], p[1] - 0.08, 0];
  const BR = k => K.se[1] - 0.03 * k * k;

  for (const [i, x0, x1] of [
    [0, () => K.se[0], BR],
    [1, BR, () => K.se[2]],
  ]) {
    for (const [a, b] of [
      [-1, -0.42],
      [-0.42, 0.42],
      [0.42, 1],
    ]) {
      const m = a === -0.42;

      const P = (s, t) => {
        const k = mix(a, b, t);
        return SE(mix(x0(k), x1(k), s), k);
      };

      const p = pan(P, {
        nu: N(i ? 24 : 18),
        nv: N(m ? 12 : 7),
        c: cS,
        g: 0.0006,
        b: 0.0045,
        sp: 0.009,
      });

      A.sella.add(p.g, m ? '#26272b' : '#16171a');

      for (const f of p.fl) {
        A.sella.add(f, '#050506');
      }

      if (m && !lo) {
        for (const t of [0, 1]) {
          const L = p.Ls(t);
          const k = Math.floor(L / 0.0115);
          const d = 0.0065 / p.Lt(0.5);

          for (let j = 1; j < k; j++) {
            const s = j / k;
            const A1 = p.Q(s - 0.0033 / L, t ? 1 - d : d, 0.0006);
            const B1 = p.Q(s + 0.0033 / L, t ? 1 - d : d, 0.0006);
            A.sella.add(
              griglia([
                [A1, B1],
                [
                  [A1[0], A1[1], A1[2] + 0.002],
                  [B1[0], B1[1], B1[2] + 0.002],
                ],
              ]),
              '#a3a8ad',
            );
          }
        }
      }
    }
  }

  A.plast.add(
    loft(
      O.sella.map(r => [
        r[0],
        mix(r[2], r[1], 0.55),
        Math.min(r[2] - 0.012, tab(O.corpi[0], r[0], 1) - 0.035),
        r[3] * 0.93,
      ]),
      4.5,
      N(22),
      N(20),
    ),
    blk,
  );
  // ===== fanale posteriore, portatarga =====
  A.plast.add(
    loft(
      O.stop.map(r => [r[0] + 0.006, r[1] - 0.008, r[2] + 0.008, r[3] * 0.84]),
      3.4,
      N(18),
      N(6),
    ),
    '#4d060b',
  );
  A.lente.add(loft(O.stop, 3.4, N(26), N(10)), '#d4101a');
  tappo(A.plast, O.stop[0], 3.4, N(18), '#4d060b', 0.012, 0.84);

  {
    const A0 = A;

    {
      const A = gruppi();

      for (const s of [1, -1]) {
        A.luce.add(
          tubo(
            [
              [-0.186, 0.915, s * 0.018, 0.003],
              [-0.166, 0.912, s * 0.05, 0.0042],
              [-0.13, 0.902, s * 0.074, 0.0045],
              [-0.088, 0.888, s * 0.079, 0.004],
            ],
            N(6),
          ),
          '#ff4534',
        );
        A.luce.add(
          tubo(
            [
              [-0.165, 0.884, s * 0.012, 0.003],
              [-0.152, 0.876, s * 0.048, 0.004],
              [-0.115, 0.862, s * 0.074, 0.004],
            ],
            N(6),
          ),
          '#ff3323',
        );
      }

      sposta(A, A0, ...K.lu);
    }
  }

  if (!np) {
    const A0 = A;

    {
      const A = gruppi();
      const ang = Math.atan2(-0.27, -0.2);
      const pt = [-0.075, 0.805];
      A.plast.add(
        loft(
          [
            [-0.02, 0.02, -0.02, 0.05],
            [0.1, 0.016, -0.012, 0.034],
            [0.22, 0.013, -0.01, 0.03],
            [0.33, 0.014, -0.008, 0.062],
            [0.36, 0.004, -0.006, 0.055],
          ],
          4,
          N(16),
          N(8),
        ),
        blk,
        M(pt[0], pt[1], 0, 0, 0, ang),
      );
      const e = U3.uni([-0.34, -0.9, 0]);
      const n = U3.uni([-0.9, 0.34, 0]);
      const c = [-0.292, 0.55, 0];
      const bk = () => [0, 0.6, 0];
      A.plast.add(piatto(c, [0, 0, 1], e, 0.19, 0.19, { c: bk, b: 0.003, sp: 0.006 }).g, blk);

      const tg = piatto(U3.mad(c, n, 0.003), [0, 0, 1], e, 0.172, 0.172, {
        c: bk,
        b: 0.0012,
        sp: 0.002,
      });

      A.metal.add(tg.g, '#eceeea');
      A.dec.add(
        surf(
          2,
          2,
          (u, v) => {
            const p = U3.mad(
              U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * 0.164), e, (v - 0.5) * 0.164),
              n,
              0.0042,
            );

            p[3] = u;
            p[4] = v;
            return p;
          },
          AD.tar,
        ),
      );

      for (const s of [1, -1]) {
        vite(A, tg, 0.5 + s * 0.36, 0.1, 0.005);
        const ax = [-0.245, 0.64, s * 0.035];
        A.plast.add(
          tubo(
            [
              [...ax, 0.008],
              [-0.25, 0.645, s * 0.075, 0.006],
              [-0.255, 0.648, s * 0.1, 0.009],
            ],
            N(8),
          ),
          blk,
        );

        const FR = (u, v) => {
          const a = u * Math.PI * 2;
          const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 2.4)), 0.45);
          return [
            -0.26 + Math.cos(a) * 0.015 * k,
            0.648 + Math.sin(a) * 0.0115 * k,
            s * (0.09 + v * 0.066),
          ];
        };

        A.lente.add(surf(N(14), N(10), FR), '#ff8a14');
        A.luce.add(
          tubo(
            [
              [-0.26, 0.648, s * 0.105, 0.003],
              [-0.26, 0.648, s * 0.142, 0.003],
            ],
            6,
          ),
          '#c96a08',
        );
      }

      A.lente.add(piatto([-0.262, 0.655, 0], [0, 0, 1], e, 0.05, 0.02, { c: bk }).g, '#c01018');
      sposta(A, A0, ...K.tg);
    }
  }

  // ===== meccanica =====
  for (const s of [-1, 1]) {
    A.metal.add(
      loft(
        [
          [-0.05, 0.31, 0.255, 0.016],
          [-0.02, 0.33, 0.24, 0.021],
          [0.06, 0.345, 0.262, 0.019],
          [0.26, 0.4, 0.318, 0.02],
          [0.42, 0.43, 0.335, 0.024],
          [0.5, 0.425, 0.34, 0.022],
        ],
        4.5,
        N(16),
        N(12),
      ),
      sc,
      M(0, 0, s * 0.125),
    );
    A.metal.add(
      tornio(
        [
          [0.026, -0.004],
          [0.026, 0.006],
          [0.022, 0.01],
          [0.014, 0.01],
          [0.012, 0.004],
          [0, 0.004],
        ],
        N(18),
      ),
      '#b9bec2',
      verso([0, O.R[1], s * 0.146], [0, 0, s]),
    );
    A.metal.add(
      tornio(
        [
          [0.092, -0.03],
          [0.092, 0.004],
          [0.086, 0.012],
          [0.07, 0.014],
          [0.064, 0.006],
          [0.034, 0.006],
          [0.03, 0.013],
          [0, 0.014],
        ],
        N(34),
      ),
      K.cop,
      verso([0.545, 0.425, s * 0.176], [0, 0, s]),
    );

    if (!lo) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3;
        A.metal.add(
          tornio(
            [
              [0.006, -0.002],
              [0.006, 0.004],
              [0.0035, 0.004],
              [0.0035, 0.001],
              [0, 0.001],
            ],
            8,
          ),
          '#b4b9bd',
          verso([0.545 + Math.cos(a) * 0.078, 0.425 + Math.sin(a) * 0.078, s * 0.19], [0, 0, s]),
        );
      }

      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.5;
        A.metal.add(
          pan(
            (u, v) => [
              0.545 +
                Math.cos(a) * mix(0.02, 0.07, u) -
                Math.sin(a) * (v - 0.5) * mix(0.017, 0.024, u),
              0.425 +
                Math.sin(a) * mix(0.02, 0.07, u) +
                Math.cos(a) * (v - 0.5) * mix(0.017, 0.024, u),
              s * 0.193,
            ],
            { nu: 2, nv: 2, g: 0, b: 0.002, sp: 0.012, nofl: 1, c: () => [0.545, 0.425, 0] },
          ).g,
          '#8d9297',
        );
      }
    }
  }

  A.metal.add(
    loft(
      [
        [0.38, 0.4, 0.27, 0.1],
        [0.42, 0.42, 0.24, 0.125],
        [0.6, 0.42, 0.235, 0.13],
        [0.74, 0.4, 0.25, 0.12],
        [0.78, 0.37, 0.28, 0.09],
      ],
      5,
      N(18),
      N(12),
    ),
    '#7a7f84',
  );
  A.metal.add(
    tornio(
      [
        [0.05, -0.1],
        [0.058, -0.09],
        [0.058, 0.09],
        [0.05, 0.1],
        [0, 0.1],
      ],
      N(18),
    ),
    '#8d9296',
    verso([0.78, 0.32, 0], [0.99, 0.12, 0]),
  );
  A.metal.add(
    tornio(
      [
        [0.075, -0.012],
        [0.1, -0.012],
        [0.104, 0],
        [0.1, 0.012],
        [0.075, 0.012],
      ],
      N(36),
    ),
    '#3a3d41',
    verso([0, O.R[1], -0.096], [0, 0, 1]),
  ); // corona della cinghia
  A.gomma.add(
    surf(N(40), 3, (u, v) => {
      const a = -1.66 + u * 3.32 + Math.PI;
      const cx = 0.0;
      return [Math.cos(a) * 0.108, O.R[1] + Math.sin(a) * 0.108, -0.096 + (v - 0.5) * 0.022];
    }),
    '#101112',
  );

  for (const y of [1, -1]) {
    A.gomma.add(
      surf(6, 2, (u, v) => [
        mix(-0.01, 0.5, u),
        mix(O.R[1] + y * 0.108, 0.4 + y * 0.045, u),
        -0.096 + (v - 0.5) * 0.022,
      ]),
      '#101112',
    );
  }

  A.metal.add(
    tubo(
      [
        [0.5, 0.27, -0.08, 0.011],
        [0.47, 0.16, -0.13, 0.0105],
        [0.44, 0.05, -0.19, 0.011],
      ],
      N(10),
    ),
    dk,
  );
  A.metal.add(
    tornio(
      [
        [0.018, -0.004],
        [0.02, 0],
        [0.018, 0.004],
        [0, 0.004],
      ],
      N(12),
    ),
    dk,
    verso([0.44, 0.047, -0.19], [0, 1, -0.15]),
  );
  // pinza posteriore
  const pinza = (...a) => pinzaF(N, lo, ...a);
  pinza(A, 0.1, O.R[1] + 0.045, 0.064, -1.1, K.pz);

  // ===== scarico: collettore, fascette, corpo, paracalore, staffa, uscita cava =====
  const canna = P => {
    const L = P.length - 1;
    const tt = P.map((p, i) => [i, ...p]);
    const V = (v, k) => tab(tt, v * L, k);

    return (v, a, dr = 0) => {
      const e = 0.004;

      const d = new THREE.Vector3(
        V(v + e, 1) - V(v - e, 1),
        V(v + e, 2) - V(v - e, 2),
        V(v + e, 3) - V(v - e, 3),
      ).normalize();

      const A1 = new THREE.Vector3(0, 0, 1).cross(d).normalize();
      const B1 = d.clone().cross(A1);
      const r = V(v, 4) + dr;
      return [
        V(v, 1) + (A1.x * Math.cos(a) + B1.x * Math.sin(a)) * r,
        V(v, 2) + (A1.y * Math.cos(a) + B1.y * Math.sin(a)) * r,
        V(v, 3) + (A1.z * Math.cos(a) + B1.z * Math.sin(a)) * r,
      ];
    };
  };

  {
    const TB = K.TB;
    const SI = K.SI;
    const F1 = canna(TB);
    const F2 = canna(SI);

    const giro = (F, n, v0, v1, m, dr = 0) =>
      surf(N(n), N(m), (u, v) => F(mix(v0, v1, v), u * Math.PI * 2, dr));

    A.metal.add(giro(F1, 18, 0, 1, 22), K.col[0]);
    A.metal.add(giro(F2, 28, 0, 1, 26), K.col[1]);

    const fasc = (F, v, w, col = '#b7bcc0') => {
      A.metal.add(
        griglia(
          [
            [-w, 0.0002],
            [-w, 0.0028],
            [w, 0.0028],
            [w, 0.0002],
          ].map(([d, r]) =>
            Array.from({ length: N(28) + 1 }, (_, i) => F(v + d, (i / N(28)) * Math.PI * 2, r)),
          ),
        ),
        col,
      );

      if (!lo) {
        const p = F(v, 2.2, 0.008);
        const q1 = F(v, 2.2, 0.02);
        A.metal.add(
          tornio(
            [
              [0.005, -0.012],
              [0.005, 0.012],
              [0.0032, 0.012],
              [0.003, 0.009],
              [0, 0.009],
            ],
            8,
          ),
          '#d4d8db',
          verso(
            p,
            U3.cr(U3.uni(U3.sub(q1, p)), U3.uni(U3.sub(F(v + 0.02, 2.2), F(v - 0.02, 2.2)))),
          ),
        );
      }
    };

    fasc(F1, 0.9, 0.022);
    fasc(F2, 0.3, 0.011);
    fasc(F2, 0.86, 0.011);

    const par = pan((s, t) => F2(mix(0.36, 0.8, s), mix(0.95, 2.95, t), 0.007), {
      nu: N(16),
      nv: N(10),
      c: p => [p[0], p[1], 0.12],
      b: 0.002,
      g: 0,
      sp: 0.005,
      nofl: 1,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.003],
        [0.66, 0.003],
        [0.7, 0],
        [1, 0],
      ],
    });

    A.plast.add(par.g, '#101113');

    if (!lo) {
      for (let i = 0; i < 4; i++) {
        A.metal.add(
          pan(
            (s, t) =>
              par.Q(0.2 + i * 0.17 + s * 0.05 + (t - 0.5) * 0.06, mix(0.42, 0.58, t), 0.0008),
            { nu: 2, nv: 3, g: 0, b: 0.0008, sp: 0.001, nofl: 1 },
          ).g,
          '#8b9095',
        );
      }
    }

    for (const a of [0.05, 0.95]) {
      for (const t of [0.12, 0.88]) {
        vite(A, par, a, t, 0.0045);
      }
    }

    scritta(A.dec, par, 0.52, 0.2, 0.0, 0.0, 'mal', 1, 1, 1);
    // uscita cava
    const a = SI.at(-2);
    const b = SI.at(-1);
    const d = U3.uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    A.metal.add(
      tornio(
        [
          [0.052, 0],
          [0.05, 0.008],
          [0.04, 0.013],
          [0.034, 0.013],
          [0.034, 0.038],
          [0.0325, 0.041],
          [0.0295, 0.041],
          [0.0285, 0.037],
          [0.0285, -0.018],
        ],
        lo ? 12 : 26,
      ),
      '#c3c8cc',
      verso(b.slice(0, 3), d),
    );
    A.plast.add(
      tornio(
        [
          [0.0272, 0.034],
          [0.026, -0.02],
          [0, -0.02],
        ],
        lo ? 12 : 26,
      ),
      '#040404',
      verso(b.slice(0, 3), d),
    );
    // staffa verso il telaio
    const p0 = F2(0.55, -0.9, 0);

    const st = pan(
      (s, t) => [
        mix(p0[0] - 0.005, K.st[0], s) + (t - 0.5) * mix(0.03, 0.05, s),
        mix(p0[1] + 0.0, K.st[1], s) + (t - 0.5) * 0.012,
        mix(p0[2], K.st[2], s),
      ],
      { nu: 4, nv: 2, g: 0, b: 0.0015, sp: 0.006, nofl: 1, c: () => [0.2, 0.3, 0.2] },
    );

    A.metal.add(st.g, '#2a2d30');
    vite(A, st, 0.12, 0.5, 0.006);
  }

  if (tb) {
    geoTurbo(A.metal, O, 0.72, 0.27, O.mari[0], lo, N);
  }

  // ===== sterzo: origine a terra sotto il perno anteriore =====
  const W = O.wb;
  const R0 = O.R[0];
  const [pr, a0, a1, pw] = O.par;
  const cR = p => [0, R0, 0];

  const pf = posa(
    Z,
    'v1',
    (s, t) => {
      const th = (mix(a0, a1, s) * Math.PI) / 180;
      const a = ((t * 2 - 1) * Math.PI) / 2;
      const k = Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.9));
      const r = pr + 0.02 * k - 0.045 * Math.pow(Math.abs(Math.sin(a)), 3);
      return [
        Math.cos(th) * r,
        R0 + Math.sin(th) * r,
        pw * (0.72 + 0.28 * k) * sp(Math.sin(a), 0.8),
      ];
    },
    {
      nu: 26,
      nv: 18,
      c: cR,
      sp: 0.004,
      g: 0,
      b: 0.0018,
      nofl: 1,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.0045],
        [0.66, 0.0045],
        [0.7, 0],
        [1, 0],
      ],
      sfuma: 0.3,
    },
  );

  Z.plast.add(
    surf(N(20), N(10), (u, v) => pf.Q(mix(0.03, 0.97, u), mix(0.03, 0.97, v), -0.0045)),
    '#0a0b0c',
  );

  for (const s of [1, -1]) {
    scritta(Z.dec, pf, 0.5, 0.5 + s * 0.3, 0.15, 0.0375, 'yaf', -s, s, lo);
  }

  const [fx, fy, fz] = O.forc;

  for (const s of [-1, 1]) {
    const P0 = [-0.012, R0, s * fz];
    const P1 = [fx - W, fy, s * fz];
    const d = U3.uni(U3.sub(P1, P0));
    const l = U3.len(U3.sub(P1, P0));
    const V = verso(P0, d);

    if (m5) {
      Z.metal.add(
        tornio(
          [
            [0.019, 0.0],
            [0.0265, 0.02],
            [0.0265, l * 0.3],
            [0.0285, l * 0.31],
            [0.0285, l * 0.43],
            [0.025, l * 0.44],
            [0.018, l * 0.445],
          ],
          N(20),
        ),
        '#a4a8ac',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.0185, l * 0.43],
            [0.0185, l * 0.98],
          ],
          N(16),
        ),
        '#d9dcdf',
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0185, l * 0.437],
            [0.024, l * 0.44],
            [0.0225, l * 0.465],
            [0.0187, l * 0.47],
          ],
          N(14),
        ),
        '#0d0e0f',
        V,
      );
    } else {
      Z.metal.add(
        tornio(
          [
            [0.0165, 0.02],
            [0.0165, l * 0.5],
          ],
          N(16),
        ),
        '#d9dcdf',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.018, l * 0.44],
            [0.0265, l * 0.445],
            [0.0275, l * 0.46],
            [0.0275, l * 0.485],
            [0.025, l * 0.49],
            [0.0255, l * 0.62],
            [0.0265, l * 0.63],
            [0.0265, l * 0.97],
            [0.022, l],
          ],
          N(20),
        ),
        O.forc[4],
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0168, l * 0.425],
            [0.021, l * 0.428],
            [0.022, l * 0.442],
            [0.018, l * 0.445],
          ],
          N(14),
        ),
        '#0d0e0f',
        V,
      );
    }

    Z.metal.add(
      loft(
        [
          [-0.03, 0.02, -0.02, 0.018],
          [-0.01, 0.03, -0.026, 0.023],
          [0.05, 0.026, -0.024, 0.022],
          [0.075, 0.017, -0.017, 0.018],
        ],
        3.5,
        N(14),
        N(8),
      ),
      '#34373b',
      V.clone().multiply(M(0, 0, 0, 0, 0, Math.PI / 2)),
    );
    Z.metal.add(
      tornio(
        [
          [0.013, 0],
          [0.013, 0.008],
          [0.01, 0.01],
          [0.007, 0.01],
          [0.006, 0.005],
          [0, 0.005],
        ],
        N(12),
      ),
      '#c9ced2',
      verso([-0.005, R0, s * (fz + 0.02)], [0, 0, s]),
    );

    if (O.disc < 2 && s > 0) {
      Z.metal.add(
        tubo(
          [
            [-0.03, R0 + 0.045, s * (fz - 0.002), 0.009],
            [-0.05, R0 + 0.052, s * 0.08, 0.008],
          ],
          6,
        ),
        sc,
      );
    } else {
      pinza(Z, -0.088, R0 + 0.078, s * 0.064, 0.98, K.pz);
      Z.metal.add(
        tubo(
          [
            [-0.03, R0 + 0.045, s * (fz - 0.002), 0.009],
            [-0.06, R0 + 0.06, s * 0.078, 0.008],
          ],
          N(8),
        ),
        '#34373b',
      );
    }

    const q0 = pf.Q(0.62, 0.5 + s * 0.36, -0.004);
    const q1 = [P0[0] + d[0] * l * 0.47 + 0.02, P0[1] + d[1] * l * 0.47, s * fz];
    Z.plast.add(
      pan(
        (a, t) => [
          mix(q0[0], q1[0], a) + (t - 0.5) * d[0] * mix(0.016, 0.034, a),
          mix(q0[1], q1[1], a) + (t - 0.5) * d[1] * mix(0.016, 0.034, a),
          mix(q0[2], q1[2], a),
        ],
        { nu: 3, nv: 2, g: 0, b: 0.0015, sp: 0.005, nofl: 1, c: () => [0, 0.6, 0] },
      ).g,
      blk,
    );

    if (O.disc < 2 && s > 0) {
      continue;
    }

    // tubo freno: dalla pinza alla forcella, poi dentro il muso
    Z.gomma.add(
      tubo(
        [
          [-0.105, R0 + 0.105, s * 0.07, 0.0036],
          [-0.135, R0 + 0.17, s * 0.078, 0.0036],
          [P0[0] + d[0] * l * 0.55 - 0.026, P0[1] + d[1] * l * 0.55, s * (fz + 0.012), 0.0036],
          [P0[0] + d[0] * l * 0.95 - 0.03, P0[1] + d[1] * l * 0.95, s * fz * 0.9, 0.0036],
        ],
        N(6),
      ),
      '#0b0b0c',
    );

    if (!lo) {
      Z.metal.add(
        tornio(
          [
            [0.0065, -0.004],
            [0.0065, 0.004],
            [0, 0.004],
          ],
          8,
        ),
        '#c9a23a',
        verso([-0.105, R0 + 0.108, s * 0.07], [0, 1, 0]),
      );
    }
  }

  Z.metal.add(
    tornio(
      [
        [0.0105, -fz - 0.02],
        [0.0105, fz + 0.02],
      ],
      N(12),
    ),
    '#cfd3d6',
    verso([0, R0, 0], [0, 0, 1]),
  );
  Z.metal.add(
    loft(
      [
        [-0.035, 0.018, -0.018, fz + 0.03],
        [0, 0.024, -0.024, fz + 0.034],
        [0.03, 0.016, -0.016, fz + 0.028],
      ],
      5,
      N(16),
      N(6),
    ),
    sc,
    M(fx - W, fy - 0.01, 0),
  );
  // manubrio, manopole, leve, pompe
  manubrio(Z, O.pil.g, W, N, lo, sc);
  return (geoCache[key] = { corpo: chiudi(A), sterzo: chiudi(Z) });
}

function geoTurbo(G, O, X, Y, S0, lo, N) {
  const Z = 0.25;
  G.add(
    tornio(
      [
        [0.026, -0.03],
        [0.034, -0.026],
        [0.034, 0.0],
        [0.03, 0.012],
        [0.034, 0.028],
        [0.031, 0.034],
        [0.025, 0.028],
        [0.02, -0.01],
        [0, -0.012],
      ],
      N(24),
    ),
    '#d9dde0',
    verso([X, Y, Z + 0.012], [0, 0, 1]),
  );

  const chi = (z, r, c) =>
    G.add(
      surf(N(30), N(12), (u, v) => {
        const a = u * Math.PI * 2;
        const b = v * Math.PI * 2;
        const k = 0.62 + 0.38 * u;
        const q = r * k;
        return [
          X + Math.cos(a) * (0.05 + Math.cos(b) * q),
          Y + Math.sin(a) * (0.05 + Math.cos(b) * q),
          z + Math.sin(b) * q,
        ];
      }),
      c,
    );

  chi(Z, 0.03, '#c4c8cc');
  chi(Z - 0.075, 0.028, '#7a5a42');
  G.add(
    tornio(
      [
        [0.03, -0.03],
        [0.026, 0],
        [0.03, 0.03],
      ],
      N(16),
    ),
    '#6d7276',
    verso([X, Y, Z - 0.037], [0, 0, 1]),
  );
  const fx = O.sh[1][1];
  G.add(
    tubo(
      [
        [X, Y + 0.055, Z - 0.01, 0.021],
        [X + 0.14, Y + 0.05, Z + 0.005, 0.021],
        [X + 0.32, Y + 0.02, 0.21, 0.021],
        [fx - 0.02, 0.3, 0.1, 0.021],
      ],
      N(12),
    ),
    '#b9bec3',
  );
  G.add(
    tubo(
      [
        [S0[0], S0[1] - 0.03, S0[2], 0.022],
        [X - 0.08, Y - 0.02, 0.16, 0.022],
        [X, Y - 0.03, Z - 0.08, 0.024],
      ],
      N(12),
    ),
    '#8a6a50',
  );

  if (!lo) {
    for (const [x, y, z] of [
      [X + 0.03, Y + 0.056, Z - 0.008],
      [X + 0.27, Y + 0.029, 0.222],
    ]) {
      G.add(
        tornio(
          [
            [0.0212, -0.006],
            [0.0235, -0.006],
            [0.0235, 0.006],
            [0.0212, 0.006],
          ],
          18,
        ),
        '#e2e5e7',
        verso([x, y, z], [1, -0.15, -0.1]),
      );
    }
  }

  const c = [fx + 0.03, 0.355, 0];
  G.add(
    piatto(c, [0, 0, 1], [-0.08, 1, 0], 0.24, 0.17, { c: () => [1, 0.35, 0], b: 0.003, sp: 0.03 })
      .g,
    '#aeb4b9',
  );

  if (!lo) {
    for (let i = 0; i < 10; i++) {
      G.add(box(0.004, 0.003, 0.225), '#6d7378', M(c[0] + 0.002, 0.283 + i * 0.016, 0));
    }
  }

  for (const s of [1, -1]) {
    G.add(
      tornio(
        [
          [0.018, -0.075],
          [0.022, -0.07],
          [0.022, 0.07],
          [0.018, 0.075],
          [0, 0.075],
        ],
        N(12),
      ),
      '#9aa0a5',
      verso([c[0] - 0.015, 0.355, s * 0.122], [-0.08, 1, 0]),
    );
  }
}

// ruote rifinite: gomma con battistrada, canale, razze smussate, dischi forati
function ruotaFine(fr, lo, mo) {
  const key = 'F' + fr + lo + mo;

  if (wheelG[key]) {
    return wheelG[key];
  }

  const MO = MAXI[mo] || PIC[mo];
  const R = MO.R[fr ? 0 : 1];
  const w = MO.w[fr ? 0 : 1];
  const rr = MO.rr;
  const n = lo ? 24 : 44;
  const T = new Geo();
  const C = new Geo();
  const B = new Geo();
  const asse = M(0, 0, 0, Math.PI / 2);
  const lat = (pr, s = n) => tornio(pr, s);
  const pt = [];

  for (let i = 0; i <= 10; i++) {
    const a = ((i / 10) * 2 - 1) * 1.18;
    pt.push([
      R - 0.052 + 0.052 * Math.pow(Math.cos(a * 0.98), 0.62),
      ((w * Math.sin(a)) / Math.sin(1.18)) * 0.985,
    ]);
  }

  T.add(lat(pt), '#1b1c1d', asse);

  for (const s of [1, -1]) {
    const a = pt.at(s > 0 ? -1 : 0);
    B.add(
      lat([
        [a[0], s * w * 0.985],
        [a[0] - 0.008, s * w * 1.0],
        [mix(rr, a[0], 0.62), s * w * 0.985],
        [mix(rr, a[0], 0.55), s * w * 0.998],
        [mix(rr, a[0], 0.3), s * w * 0.93],
        [rr + 0.004, s * w * 0.8],
        [rr - 0.004, s * w * 0.76],
      ]),
      '#17181a',
      asse,
    );
  }

  C.add(
    lat([
      [rr + 0.003, -w * 0.8],
      [rr + 0.004, -w * 0.74],
      [rr - 0.006, -w * 0.7],
      [rr - 0.012, -w * 0.5],
      [rr - 0.02, -w * 0.3],
      [rr - 0.022, 0],
      [rr - 0.02, w * 0.3],
      [rr - 0.012, w * 0.5],
      [rr - 0.006, w * 0.7],
      [rr + 0.004, w * 0.74],
      [rr + 0.003, w * 0.8],
    ]),
    null,
    asse,
  );
  const rz = MO.rz || 1;
  const cu = MO.cu ?? 0.35;

  const sez =
    rr > 0.17
      ? [
          [0.024, 0.026, 0.031],
          [0.055, 0.0175, 0.024],
          [0.11, 0.0125, 0.0165],
          [rr - 0.045, 0.014, 0.0165],
          [rr - 0.017, 0.023, 0.024],
        ]
      : [
          [0.024, 0.024, 0.028],
          [rr * 0.36, 0.017 * rz, 0.022],
          [rr * 0.6, 0.0135 * rz, 0.0165],
          [rr * 0.8, 0.0145 * rz, 0.0165],
          [rr - 0.014, 0.022 * rz, 0.024],
        ];

  for (let i = 0; i < MO.raz; i++) {
    const a0 = (i * Math.PI * 2) / MO.raz;

    const R1 = sez.map(([r, h, t]) => {
      const a = a0 + cu * (r / rr) * (r / rr);
      const c = Math.cos(a);
      const d = Math.sin(a);
      return [
        [h, t * 0.4],
        [h * 0.5, t],
        [-h * 0.5, t],
        [-h, t * 0.4],
        [-h, -t * 0.4],
        [-h * 0.5, -t],
        [h * 0.5, -t],
        [h, -t * 0.4],
        [h, t * 0.4],
      ].map(([y, z]) => [c * r - d * y, d * r + c * y, z]);
    });

    C.add(netta(griglia(R1)));
  }

  C.add(
    lat(
      [
        [0.0, 0.036],
        [0.026, 0.036],
        [0.031, 0.032],
        [0.034, 0.02],
        [0.034, -0.02],
        [0.031, -0.032],
        [0.026, -0.036],
        [0, -0.036],
      ],
      lo ? 16 : 28,
    ),
    null,
    asse,
  );

  if (!lo) {
    C.add(
      tornio(
        [
          [0.0035, 0],
          [0.0045, 0.012],
          [0.003, 0.022],
          [0, 0.022],
        ],
        8,
      ),
      null,
      verso(
        [(rr - 0.02) * Math.cos(0.42), (rr - 0.02) * Math.sin(0.42), 0.012],
        [-Math.cos(0.42), -Math.sin(0.42), 0.5],
      ),
    );
  }

  const met = new Geo();
  const ro = MO.dr || (fr ? 0.134 : 0.12);
  const ri = ro - 0.044;
  const dz = MO.dz || 0.064;
  const lati = fr ? (MO.disc < 2 ? [-1] : [-1, 1]) : MO.dr ? [] : [1];

  if (!fr && MO.dr) {
    met.add(
      tornio(
        [
          [0.03, -0.034],
          [0.078, -0.034],
          [0.084, -0.028],
          [0.084, -0.012],
          [0.05, -0.004],
          [0.03, -0.004],
        ],
        lo ? 16 : 30,
      ),
      '#8b9095',
      asse,
    );
  }

  for (const s of lati) {
    const z = s * dz - 0.002;

    if (lo) {
      met.add(new THREE.RingGeometry(ri, ro, 36, 1), '#c3c8cc', M(0, 0, z + 0.002));
    } else {
      const sh = new THREE.Shape();

      const giro = (p, q, n) =>
        p.setFromPoints(
          Array.from(
            { length: n },
            (_, i) =>
              new THREE.Vector2(Math.cos((i / n) * 6.28319) * q, Math.sin((i / n) * 6.28319) * q),
          ),
        );

      giro(sh, ro, 44);
      const h0 = new THREE.Path();
      giro(h0, ri, 30);
      sh.holes.push(h0);

      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 13; i++) {
          const a = (i / 13) * Math.PI * 2 + r * 0.16;
          const h = new THREE.Path();
          h.absarc(
            Math.cos(a) * (ri + 0.011 + r * 0.011),
            Math.sin(a) * (ri + 0.011 + r * 0.011),
            0.0031,
            0,
            Math.PI * 2,
            true,
          );
          sh.holes.push(h);
        }
      }

      met.add(
        new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false, curveSegments: 3 }),
        '#c3c8cc',
        M(0, 0, z),
      );
    }

    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4 + 0.2;
      const c = Math.cos(a);
      const d = Math.sin(a);
      met.add(
        netta(
          griglia(
            [
              [0.03, 0.013, 0.006],
              [ri * 0.6, 0.007, 0.004],
              [ri + 0.006, 0.011, 0.0045],
            ].map(([r, h, t]) =>
              [
                [h, t],
                [-h, t],
                [-h, -t],
                [h, -t],
                [h, t],
              ].map(([y, k]) => [c * r - d * y, d * r + c * y, z + 0.002 + k]),
            ),
          ),
        ),
        '#2c2f33',
      );
      met.add(
        tornio(
          [
            [0.0065, -0.007],
            [0.0065, 0.007],
            [0.004, 0.0085],
            [0, 0.0085],
          ],
          lo ? 6 : 10,
        ),
        '#b98a22',
        verso([c * (ri + 0.003), d * (ri + 0.003), z + 0.002], [0, 0, s]),
      );
    }
  }

  const bd = B.build();
  uvCassa(bd, 16);
  return (wheelG[key] = { tyre: T.build(), fianco: bd, rim: C.build(), met: met.build() });
}

function atlasFine(look, size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const K = size / 1024;
  const [c1, c2, c3] = look.c;
  x.scale(K, K);

  const r = (k, f) => {
    const a = AD[k].map(v => v * 1024);
    x.save();
    x.beginPath();
    x.rect(...a);
    x.clip();
    x.translate(a[0] + a[2] / 2, a[1] + a[3] / 2);
    f(a[2], a[3]);
    x.restore();
  };

  const pl = lum(c1) > 0.7 && lum(c2) > 0.7 ? '#ffd400' : '#ffffff';
  const tx = (k, t, h, c, o) => r(k, W => pathText(x, t, 0, 3, h, c, { max: W * 0.9, ...o }));

  const num = k =>
    r(k, (W, H) => {
      x.fillStyle = pl;
      x.beginPath();
      x.ellipse(0, 0, W * 0.46, H * 0.46, 0, 0, 7);
      x.fill();
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(20,22,25,.8)';
      x.stroke();
      pathText(x, String(look.num), 0, 5, 150, '#111', { max: W * 0.72 });
    });

  num('num');
  num('nuf');
  const m5 = look.f === 'tmax500';
  tx('tmax', 'TMAX', 112, inkOn(c1), { sx: 1.7 });

  if (m5) {
    tx('cc', '500', 112, '#d3151d', { sx: 1.25, st: '#fff' });
  } else {
    tx('cc', '560', 112, inkOn(c2), { sx: 1.25 });
  }

  if (okTeam(look.te)) {
    const T = look.te;
    r('cc', (W, H) => {
      x.clearRect(-W / 2, -H / 2, W, H);
      stemma(x, T, -W * 0.25, 0, 62);
      pathText(x, m5 ? '500' : '560', W * 0.24, 3, 84, m5 ? '#d3151d' : inkOn(c2), {
        max: W * 0.46,
        ...(m5 ? { st: '#fff' } : {}),
      });
    });
  }

  tx('mal', 'MALOSSI', 104, inkOn(c1), { sx: 1.5 });
  tx('yam', 'YAMAHA', 104, inkOn(m5 ? c1 : c3), { sx: 1.6 });
  tx('mas', 'MALOSSI', 104, inkOn(c3), { sx: 1.5 });
  tx('yaf', 'YAMAHA', 104, inkOn(c1), { sx: 1.6 });
  r('cru', (W, H) => {
    x.fillStyle = '#0a0f14';
    x.fillRect(-W / 2, -H / 2, W, H);

    if (m5) {
      for (const [a, q, t] of [
        [-78, 50, 'km/h'],
        [30, 44, 'giri'],
      ]) {
        x.fillStyle = '#eef0ea';
        x.beginPath();
        x.arc(a, 0, q, 0, 7);
        x.fill();
        x.strokeStyle = '#15171a';
        x.lineWidth = 4;

        for (let i = 0; i < 9; i++) {
          const g = 2.4 + i * 0.56;
          x.beginPath();
          x.moveTo(a + Math.cos(g) * q * 0.92, Math.sin(g) * q * 0.92);
          x.lineTo(a + Math.cos(g) * q * 0.74, Math.sin(g) * q * 0.74);
          x.stroke();
        }

        x.strokeStyle = '#d3151d';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(a, 0);
        x.lineTo(a + Math.cos(2.4) * q * 0.8, Math.sin(2.4) * q * 0.8);
        x.stroke();
        pathText(x, t, a, q * 0.5, 17, '#333', {});
      }

      x.fillStyle = '#22c04a';
      x.fillRect(90, -34, 16, 12);
      x.fillStyle = '#ff8a1f';
      x.fillRect(90, -8, 16, 12);
      x.fillStyle = '#2a6cff';
      x.fillRect(90, 18, 16, 12);
      return;
    }

    x.strokeStyle = '#ff5a2a';
    x.lineWidth = 7;
    x.beginPath();
    x.arc(-62, 18, 48, Math.PI, Math.PI * 1.75);
    x.stroke();
    x.strokeStyle = '#3a4650';
    x.beginPath();
    x.arc(-62, 18, 48, Math.PI * 1.75, Math.PI * 2);
    x.stroke();
    pathText(x, '0', -62, 20, 52, '#eef4f8', {});
    pathText(x, 'km/h', -62, 48, 18, '#8fa0ac', {});
    pathText(x, 'N', 42, -18, 54, '#8df06a', {});
    pathText(x, '25°  12:46', 46, 34, 26, '#cfdbe3', { max: 110 });
  });
  r('tar', (W, H) => {
    x.strokeStyle = '#1b2a55';
    x.lineWidth = 4;
    x.strokeRect(-W * 0.46, -H * 0.46, W * 0.92, H * 0.92);
    x.fillStyle = '#1f3f9c';
    x.fillRect(-W * 0.46, -H * 0.46, 26, H * 0.92);
    pathText(x, 'MZ', 14, -42, 88, '#15171a', { max: W * 0.6 });
    pathText(x, (m5 ? '500' : '560') + String(look.num).padStart(2, '0'), 14, 50, 88, '#15171a', {
      max: W * 0.72,
    });
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ===================== Pilota rifinito =====================
// Arti in metri con pieghe della tuta vicino a gomiti, ginocchia e vita. Asse y lungo l'arto, x
// verso il fronte.
function pilotaFine(sc, look) {
  const lo = sc.o.lo;
  const N = n => Math.max(4, Math.round(n * (lo ? 0.42 : 0.74)));
  const [c1, c2, c3] = look.c;
  const cA = c1;
  const cB = lum(c2) > 0.9 && lum(c1) > 0.9 ? '#222222' : c2;
  const K = '#141416';
  const G = matF();
  const g = (sc.rider = new THREE.Group());
  sc.body.add(g);
  sc.PF = {};

  const arto = (T, L, o = {}) =>
    surf(N(o.nu || 18), N(o.nv || 22), (u, v) => {
      const V = mix(T[0][0], T.at(-1)[0], v);
      const a = u * Math.PI * 2;

      const f = (o.pie || []).reduce(
        (s, [c, w, k]) =>
          s +
          k *
            Math.exp(-Math.pow((V - c) / w, 2)) *
            Math.sin((V - c) * 62 + 1.6 * Math.cos(a)) *
            0.55,
        0,
      );

      const r = 1 + (o.r || 0) * 0 + f;
      const e = o.e || 0;
      return [
        tab(T, V, 3) + Math.cos(a) * (tab(T, V, 1) * r + e),
        V * L,
        Math.sin(a) * (tab(T, V, 2) * r + e),
      ];
    });

  // pezza applicata: settore a0..a1 davanti, da v0 a v1
  const pezza = (T, L, v0, v1, a0, a1, e) =>
    pan(
      (s, t) => {
        const V = mix(v0, v1, s);
        const k = Math.pow(1 - Math.pow(Math.abs(s * 2 - 1), 3.2), 0.45) * 0.94 + 0.06;
        const a = (a0 + a1) / 2 + (a1 - a0) * (t - 0.5) * k;
        return [
          tab(T, V, 3) + Math.cos(a) * (tab(T, V, 1) + e),
          V * L,
          Math.sin(a) * (tab(T, V, 2) + e),
        ];
      },
      { nu: N(8), nv: N(8), g: 0, b: 0.003, sp: 0.006, nofl: 1, c: p => [0, p[1], 0] },
    ).g;

  const me = (n, b, mt = G.tuta) => {
    const q = b.build();

    if (mt === G.tuta) {
      uvCassa(q, 3.2);
    }

    const m = new THREE.Mesh(q, mt);
    m.castShadow = true;
    g.add(m);
    (sc.geoP = sc.geoP || []).push(q);
    return (sc.PF[n] = m);
  };

  const B = () => new Geo();

  const TT = [
    [-0.24, 0.02, 0.03, -0.01],
    [-0.2, 0.075, 0.105, -0.012],
    [-0.08, 0.112, 0.152, -0.012],
    [0.08, 0.112, 0.152, -0.01],
    [0.3, 0.1, 0.134, 0.004],
    [0.55, 0.112, 0.15, 0.0],
    [0.76, 0.112, 0.178, -0.012],
    [0.9, 0.088, 0.165, -0.016],
    [0.97, 0.066, 0.105, -0.01],
    [1.03, 0.05, 0.058, -0.002],
    [1.06, 0.03, 0.032, 0.0],
  ];

  const Lt = 0.5;

  {
    const b = B();
    b.add(
      arto(TT, Lt, {
        nu: 26,
        nv: 34,
        pie: [
          [0.24, 0.09, 0.03],
          [0.02, 0.06, 0.02],
        ],
      }),
      cA,
    );

    for (const s of [1, -1]) {
      b.add(
        pan(
          (u, v) => {
            const V = mix(0.1, 0.84, u);
            const a = s * mix(1.05, 2.0, v);
            return [
              tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.004),
              V * Lt,
              Math.sin(a) * (tab(TT, V, 2) + 0.004),
            ];
          },
          { nu: N(14), nv: N(6), g: 0, b: 0.003, sp: 0.006, nofl: 1, c: p => [0, p[1], 0] },
        ).g,
        cB,
      );
    }

    b.add(
      arto(
        [
          [0.98, 0.05, 0.06, -0.004],
          [1.01, 0.064, 0.071, -0.002],
          [1.1, 0.06, 0.064, 0.006],
          [1.13, 0.054, 0.058, 0.01],
          [1.26, 0.05, 0.052, 0.02],
        ],
        Lt,
        { nv: 7 },
      ),
      K,
    );
    b.add(
      surf(N(14), N(14), (u, v) => {
        const a = (u - 0.5) * 2.2 + Math.PI;
        const k = Math.sin(Math.PI * v);
        const V = mix(0.62, 1.12, v);
        return [
          tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.034 * k),
          V * Lt,
          Math.sin(a) * (tab(TT, V, 2) * 0.55 + 0.006),
        ];
      }),
      cA,
    );
    me('torso', b);

    if (okTeam(look.te)) {
      const q = B();
      q.add(
        surf(
          N(16),
          N(16),
          (u, v) => {
            const V = mix(0.6, 0.1, v);
            const a = Math.PI - (u - 0.5) * 1.75;
            return [
              tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.007),
              V * Lt,
              Math.sin(a) * (tab(TT, V, 2) + 0.007),
            ];
          },
          [0, 0, 1, 1],
        ),
      );
      const t = new THREE.Mesh(q.build(), toppa(look.te));
      sc.PF.torso.add(t);
      sc.geoP.push(t.geometry);
    }
  }

  const UA = [
    [-0.2, 0.012, 0.012, 0],
    [-0.15, 0.05, 0.05, 0],
    [0, 0.068, 0.066, 0],
    [0.2, 0.06, 0.058, 0.002],
    [0.5, 0.052, 0.05, 0.004],
    [0.85, 0.048, 0.046, 0],
    [1, 0.047, 0.045, -0.002],
    [1.1, 0.038, 0.036, -0.002],
    [1.16, 0.01, 0.01, 0],
  ];

  const FA = [
    [-0.14, 0.01, 0.01, 0],
    [-0.08, 0.036, 0.036, 0],
    [0, 0.047, 0.046, 0],
    [0.25, 0.049, 0.046, 0],
    [0.6, 0.041, 0.038, 0],
    [0.88, 0.034, 0.032, 0],
    [1, 0.032, 0.03, 0],
  ];

  const TH = [
    [-0.16, 0.02, 0.02, 0],
    [-0.1, 0.07, 0.075, 0],
    [0, 0.092, 0.092, -0.005],
    [0.25, 0.092, 0.088, 0.004],
    [0.6, 0.077, 0.072, 0.005],
    [0.88, 0.064, 0.06, 0.002],
    [1, 0.057, 0.053, -0.004],
    [1.07, 0.046, 0.043, -0.006],
    [1.12, 0.012, 0.012, 0],
  ];

  const SH = [
    [-0.1, 0.012, 0.012, 0],
    [-0.06, 0.046, 0.046, 0],
    [0, 0.061, 0.057, 0.002],
    [0.2, 0.061, 0.059, -0.01],
    [0.42, 0.057, 0.055, -0.014],
    [0.7, 0.046, 0.045, -0.006],
    [1, 0.041, 0.04, 0],
  ];

  for (const k of 'LR') {
    const s = k === 'R' ? 1 : -1;
    let b = B();
    b.add(
      arto(UA, 0.29, {
        pie: [
          [0.9, 0.13, 0.05],
          [0.12, 0.1, 0.03],
        ],
      }),
      cA,
    );
    b.add(pezza(UA, 0.29, -0.08, 0.3, s * 0.4, s * 2.7, 0.005), cB);
    me('ua' + k, b);
    b = B();
    b.add(arto(FA, 0.245, { pie: [[0.1, 0.12, 0.05]] }), cB);
    b.add(pezza(FA, 0.245, -0.03, 0.3, 2.2, 4.1, 0.006), K);
    b.add(
      arto(
        [
          [0.66, 0.044, 0.042, 0],
          [0.7, 0.049, 0.047, 0],
          [0.96, 0.041, 0.039, 0],
          [1, 0.034, 0.032, 0],
        ],
        0.245,
        { nv: 6 },
      ),
      K,
    );
    me('fa' + k, b);
    b = B();
    b.add(
      arto(TH, 0.44, {
        pie: [
          [0.8, 0.09, 0.03],
          [0.1, 0.1, 0.03],
        ],
      }),
      cA,
    );
    b.add(pezza(TH, 0.44, 0.15, 0.8, s * 0.95, s * 2.1, 0.004), cB);
    me('th' + k, b);
    b = B();
    b.add(arto(SH, 0.43, { pie: [[0.12, 0.1, 0.035]] }), cB);
    b.add(pezza(SH, 0.43, -0.03, 0.24, -0.95, 0.95, 0.009), K);
    b.add(
      arto(
        [
          [0.5, 0.056, 0.055, -0.012],
          [0.53, 0.064, 0.062, -0.012],
          [0.75, 0.055, 0.054, -0.006],
          [1, 0.05, 0.049, 0],
          [1.08, 0.046, 0.045, 0.004],
        ],
        0.43,
        { nv: 10 },
      ),
      K,
    );

    if (!lo) {
      b.add(
        pezza(
          [
            [0.5, 0.064, 0.062, -0.012],
            [0.75, 0.055, 0.054, -0.006],
            [1, 0.05, 0.049, 0],
          ],
          0.43,
          0.56,
          0.96,
          -0.35,
          0.35,
          0.004,
        ),
        '#3a3c40',
      );
    }

    me('sh' + k, b);
    // stivale: tomaia, suola, puntale. Origine alla caviglia, suola a -.09
    b = B();
    b.add(
      loft(
        [
          [-0.07, 0.0, -0.07, 0.022],
          [-0.055, 0.03, -0.082, 0.035],
          [-0.01, 0.045, -0.082, 0.041],
          [0.05, 0.02, -0.082, 0.043],
          [0.11, -0.018, -0.082, 0.045],
          [0.165, -0.034, -0.082, 0.042],
          [0.195, -0.05, -0.08, 0.03],
          [0.203, -0.062, -0.076, 0.012],
        ],
        3,
        N(18),
        N(16),
      ),
      K,
    );
    b.add(
      loft(
        [
          [-0.076, -0.066, -0.092, 0.03],
          [-0.06, -0.072, -0.095, 0.039],
          [-0.01, -0.074, -0.093, 0.041],
          [0.05, -0.074, -0.091, 0.045],
          [0.12, -0.074, -0.091, 0.049],
          [0.17, -0.073, -0.09, 0.045],
          [0.205, -0.07, -0.086, 0.022],
        ],
        5,
        N(16),
        N(10),
      ),
      '#2b2c2f',
    );
    b.add(
      loft(
        [
          [0.13, -0.022, -0.07, 0.047],
          [0.17, -0.031, -0.072, 0.044],
          [0.2, -0.046, -0.073, 0.029],
          [0.207, -0.06, -0.072, 0.01],
        ],
        3,
        N(14),
        N(6),
      ),
      '#33353a',
    );
    me('bt' + k, b);
    // guanto chiuso sulla manopola: asse z = manopola, polso dietro
    b = B();
    b.add(
      loft(
        [
          [-0.088, 0.03, -0.018, 0.03],
          [-0.06, 0.036, -0.012, 0.036],
          [-0.025, 0.043, 0.004, 0.043],
          [0.008, 0.04, 0.014, 0.043],
          [0.02, 0.031, 0.018, 0.038],
        ],
        3,
        N(16),
        N(10),
      ),
      K,
    );

    for (let i = 0; i < 4; i++) {
      const z = -0.033 + i * 0.022;
      const r = 0.0112 - (i === 0 || i === 3 ? 0.0012 : 0);
      const f = (a, q) => [Math.cos(a) * q, Math.sin(a) * q, z, r];
      b.add(
        tubo(
          [
            f(1.75, 0.031),
            f(1.05, 0.0315),
            f(0.35, 0.03),
            f(-0.35, 0.0295),
            f(-1.05, 0.0285),
            [...f(-1.6, 0.0275).slice(0, 3), r * 0.55],
          ],
          N(9),
        ),
        i % 2 ? '#1b1b1e' : K,
      );
    }

    b.add(
      tubo(
        [
          [-0.045, 0.0, -s * 0.034, 0.0125],
          [-0.02, -0.022, -s * 0.044, 0.0118],
          [0.008, -0.027, -s * 0.038, 0.0105],
          [0.022, -0.02, -s * 0.026, 0.006],
        ],
        N(9),
      ),
      K,
    );

    if (!lo) {
      b.add(
        loft(
          [
            [-0.03, 0.05, 0.036, 0.03],
            [-0.012, 0.0535, 0.036, 0.036],
            [0.012, 0.049, 0.034, 0.034],
            [0.02, 0.04, 0.032, 0.026],
          ],
          4,
          14,
          6,
        ),
        '#3a3c40',
      );
    }

    me('gl' + k, b);
  }

  // casco: calotta con mentoniera, visiera, prese d'aria
  const Cs = (th, ph, e = 0) => {
    const c = Math.cos(th);
    const s = Math.sin(th);
    const y = Math.cos(ph);
    const r = Math.sin(ph);
    const fr = liscia(0.15, 0.9, c);
    const dn = liscia(-0.05, -0.55, y);
    const kx = 0.151 + fr * dn * 0.022 - (1 - fr) * 0.002;
    const kz = 0.127 - 0.012 * dn;
    return [
      c * r * (kx + e) * (1 + 0.05 * dn),
      y * (0.138 + e) - fr * dn * 0.012,
      s * r * (kz + e),
    ];
  };

  const cC = () => [0, 0, 0];
  const b = B();
  b.add(
    surf(N(40), N(26), (u, v) => Cs(u * Math.PI * 2, v * Math.PI * 0.79)),
    c2,
  );
  b.add(
    pan(
      (s, t) => {
        const k = Math.abs(s * 2 - 1);
        const h = 0.31 * Math.pow(1 - Math.pow(k, 4), 0.4) * 0.9 + 0.03;
        return Cs(mix(-1.15, 1.15, s), 1.5 + k * k * 0.05 + h * (t * 2 - 1), 0.003);
      },
      { nu: N(26), nv: N(9), g: 0, b: 0.002, sp: 0.005, nofl: 1, c: cC },
    ).g,
    '#090b10',
  );
  b.add(
    pan(
      (s, t) => {
        const q = mix(-0.42, 0.42, t);
        const a = mix(-1.1, 1.25, s);
        const p = Cs(0, Math.abs(a));
        return Cs(a < 0 ? Math.PI - q * 0 : 0, Math.abs(a), 0.0025).map((v, i) =>
          i === 2 ? q * 0.13 * Math.cos(q) : v - (i === 1 ? q * q * 0.02 : 0),
        );
      },
      { nu: N(18), nv: N(6), g: 0, b: 0.0015, sp: 0.004, nofl: 1, c: cC },
    ).g,
    cA,
  );

  for (const s of [1, -1]) {
    b.add(
      pan((u, t) => Cs(s * mix(0.9, 2.9, u), mix(1.78, 2.02, t), 0.0025), {
        nu: N(12),
        nv: N(4),
        g: 0,
        b: 0.0015,
        sp: 0.004,
        nofl: 1,
        c: cC,
      }).g,
      cA,
    );
    b.add(
      tornio(
        [
          [0.019, -0.002],
          [0.019, 0.004],
          [0.015, 0.007],
          [0, 0.007],
        ],
        N(16),
      ),
      '#1a1b1e',
      verso(Cs(s * 1.32, 1.5, 0.002), [0.1, 0, s]),
    );
  }

  b.add(
    loft(
      [
        [-0.185, 0.052, 0.044, 0.05],
        [-0.16, 0.082, 0.05, 0.062],
        [-0.11, 0.106, 0.07, 0.06],
        [-0.06, 0.12, 0.1, 0.04],
      ],
      3.4,
      N(14),
      N(8),
    ),
    cA,
  );
  b.add(
    pan((s, t) => Cs(mix(-0.3, 0.3, s), mix(2.02, 2.2, t), 0.002), {
      nu: 4,
      nv: 3,
      g: 0,
      b: 0.0015,
      sp: 0.004,
      nofl: 1,
      c: cC,
    }).g,
    '#1a1b1e',
  );
  me('testa', b, G.casco);
  sc.head = sc.PF.testa;
  sc.pose(0, 0, 0);
}

const _mb = new THREE.Matrix4();

function posaFine(sc, tuck, lean, steer, peso = 0) {
  const l = clamp(lean / 0.85, -1, 1);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const PI = sc.mx.pil;
  const H = sc.PF;
  const hip = V(PI.h[0] - 0.035 * tuck + (peso > 0 ? 0.05 : 0.07) * peso, PI.h[1], l * 0.09);

  const neck = V(
    hip.x + 0.225 + 0.2 * tuck + 0.13 * peso * (1 - tuck * 0.7),
    hip.y + 0.445 - 0.135 * tuck - 0.05 * Math.max(0, peso) * (1 - tuck),
    l * 0.17 + clamp(steer, -0.5, 0.5) * 0.12,
  );

  const orienta = (m, a, d, fr) => {
    const Y = d.clone().normalize();
    const X = fr.clone().addScaledVector(Y, -fr.dot(Y)).normalize();
    const Zz = X.clone().cross(Y);
    _mb.makeBasis(X, Y, Zz);
    m.quaternion.setFromRotationMatrix(_mb);
    m.position.copy(a);
  };

  const asse = neck.clone().sub(hip);
  const up = asse.clone().normalize();
  orienta(H.torso, hip, asse, V(1, -0.4, -steer * 0.5));
  H.testa.position.copy(neck).add(V(0.062 + 0.02 * tuck, 0.148 - 0.012 * tuck, l * 0.03));
  H.testa.rotation.set(-l * 0.35, -l * 0.3, -0.1 + 0.14 * tuck);

  const ik = (a, b, l1, l2, pole) => {
    const d = b.clone().sub(a);
    const L = clamp(d.length(), 0.06, l1 + l2 - 0.002);
    d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    return [a.clone().addScaledVector(d, x).addScaledVector(p, h), p];
  };

  for (const [s, k] of [
    [-1, 'L'],
    [1, 'R'],
  ]) {
    const g = V(PI.g[0] - sc.wb, PI.g[1], s * PI.g[2])
      .applyAxisAngle(_up, -steer)
      .add(V(sc.wb, 0, 0));

    const po = g.clone().add(V(-0.078, 0.012, -s * 0.004));

    const sh = hip
      .clone()
      .addScaledVector(up, 0.415)
      .add(V(0.0, 0, s * 0.172));

    const rag = po.clone().sub(sh);
    const ecc = rag.length() - 0.53;

    if (ecc > 0) {
      sh.addScaledVector(rag.normalize(), ecc);
    }

    const [el, p1] = ik(sh, po, 0.29, 0.245, V(-0.42, -0.2, s * 0.95));
    orienta(H['ua' + k], sh, el.clone().sub(sh), p1.clone().negate());
    orienta(H['fa' + k], el, po.clone().sub(el), p1.clone().negate());
    H['gl' + k].position.copy(g);
    H['gl' + k].rotation.set(0, -steer, 0);
    const ins = Math.max(0, l * s);
    const ft = V(PI.f[0] - 0.04 * ins, PI.f[1], s * (PI.f[2] + 0.015 * ins));
    const hp = V(hip.x + 0.02, hip.y - 0.045, hip.z + s * 0.088);
    const [kn, p2] = ik(hp, ft, 0.44, 0.43, V(0.9, 0.5, s * (0.1 + 1.5 * ins)));
    orienta(H['th' + k], hp, kn.clone().sub(hp), p2);
    orienta(H['sh' + k], kn, ft.clone().sub(kn), p2);
    H['bt' + k].position.copy(ft);
    H['bt' + k].rotation.set(0, -s * 0.1, 0);
  }
}

// ===================== SH 300 e scooter piccoli, versione rifinita =====================
// Pannelli ritagliati dalle superfici originali con le stesse coordinate di texture: colori, numeri
// e sponsor non cambiano.
// Fari, frecce e griglie sono fori veri: la sagoma in FORI toglie la vernice dalla texture e guida
// l'incavo in 3D.
const PIC = {};

{
  const pil = { h: [0.22, 0.955], g: [PX(812), PY(142), 0.285], f: [0.6, 0.42, 0.135] };
  const b = { wb: WB, pic: 1, disc: 1, dr: 0.1, dz: 0.045, fx: 0, pil };
  PIC.zip = { ...b, R: [0.207, 0.211], w: [0.05, 0.06], rr: 0.127, raz: 5, rz: 1.35, cu: 0.9 };

  const X = {
    sfera: { rz: 2.6, cu: 0 },
    free: { rz: 0.95, cu: 0.1 },
    scarabeo: { rz: 0.95, cu: 0 },
    runner: { rz: 1.7, cu: 0.35 },
  };

  for (const k in X) {
    const F = FORME[k];
    PIC[k] = {
      ...b,
      R: F.R,
      w: F.w,
      fx: F.fx,
      raz: F.raz,
      rr: F.R[0] - (k === 'runner' ? 0.083 : k === 'sfera' ? 0.08 : 0.062),
      ...X[k],
    };
  }
}

Object.assign(MAXI.sh300, { pic: 1, cu: 0.12 });
MAXI.sh300.pil.f = [0.84, 0.405, 0.14];

// sagome [z,quota] nelle stesse unità delle livree (pixel per i piccoli, metri per l'SH). t: tipo,
// l: parabole [z,quota,raggio]
const FORI = {
  1: [
    {
      P: [
        [0.014, 286],
        [0.03, 281],
        [0.07, 281],
        [0.116, 284],
        [0.108, 300],
        [0.06, 342],
        [0.032, 349],
        [0.012, 345],
        [0.02, 315],
      ],
      t: 'rete',
      mir: 1,
    },
    {
      P: [
        [0, 392],
        [0.03, 390],
        [0.075, 374],
        [0.125, 376],
        [0.14, 392],
        [0.132, 418],
        [0.1, 440],
        [0.05, 446],
        [0, 447],
        [-0.05, 446],
        [-0.1, 440],
        [-0.132, 418],
        [-0.14, 392],
        [-0.125, 376],
        [-0.075, 374],
        [-0.03, 390],
      ],
      t: 'faro',
      l: [
        [0.072, 410, 0.023],
        [-0.072, 410, 0.023],
      ],
      scuro: 1,
    },
  ],
  2: [
    {
      P: [
        [0.03, 252],
        [0.07, 238],
        [0.095, 236],
        [0.09, 250],
        [0.06, 262],
        [0.035, 266],
      ],
      t: 'rete',
      mir: 1,
    },
    {
      P: [
        [0, 312],
        [0.03, 308],
        [0.075, 284],
        [0.1, 286],
        [0.105, 310],
        [0.085, 350],
        [0.05, 392],
        [0.02, 412],
        [0, 415],
        [-0.02, 412],
        [-0.05, 392],
        [-0.085, 350],
        [-0.105, 310],
        [-0.1, 286],
        [-0.075, 284],
        [-0.03, 308],
      ],
      t: 'rete',
    },
    {
      P: [
        [0.1, 372],
        [0.14, 336],
        [0.178, 316],
        [0.186, 330],
        [0.172, 362],
        [0.13, 396],
        [0.085, 410],
        [0.078, 398],
      ],
      t: 'faro',
      l: [
        [0.147, 355, 0.019],
        [0.114, 384, 0.0155],
      ],
      fr: [0.168, 338],
      mir: 1,
    },
  ],
  runner: [
    {
      P: [
        [0.012, 392],
        [0.05, 356],
        [0.11, 322],
        [0.165, 318],
        [0.17, 342],
        [0.13, 376],
        [0.07, 404],
        [0.02, 414],
      ],
      t: 'faro',
      l: [
        [0.06, 383, 0.0245],
        [0.11, 353, 0.022],
      ],
      fr: [0.146, 335],
      mir: 1,
    },
    {
      P: [
        [0, 425],
        [0.06, 424],
        [0.1, 436],
        [0.06, 456],
        [0, 462],
        [-0.06, 456],
        [-0.1, 436],
        [-0.06, 424],
      ],
      t: 'rete',
    },
  ],
  scarabeo: [
    {
      P: [
        [0.118, 302],
        [0.145, 288],
        [0.17, 300],
        [0.145, 318],
      ],
      t: 'freccia',
      mir: 1,
    },
  ],
  sfera: [
    {
      P: [
        [0.094, 270],
        [0.148, 256],
        [0.172, 284],
        [0.13, 306],
        [0.092, 294],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      r: 'hb',
      P: [
        [0, 132],
        [0.066, 132],
        [0.078, 136],
        [0.076, 172],
        [0.064, 176],
        [0, 176],
        [-0.064, 176],
        [-0.076, 172],
        [-0.078, 136],
        [-0.066, 132],
      ],
      t: 'faro',
      l: [[0, 154, 0.0295]],
      lar: 1,
    },
  ],
  free: [
    {
      P: [
        [0.108, 296],
        [0.142, 290],
        [0.152, 306],
        [0.118, 316],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      r: 'hb',
      P: [
        [0, 130],
        [0.044, 130],
        [0.055, 134],
        [0.053, 168],
        [0.042, 172],
        [0, 172],
        [-0.042, 172],
        [-0.053, 168],
        [-0.055, 134],
        [-0.044, 130],
      ],
      t: 'faro',
      l: [[0, 151, 0.027]],
    },
  ],
  sh300: [
    {
      P: [
        [0.115, 0.715],
        [0.175, 0.76],
        [0.168, 0.808],
        [0.127, 0.772],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      P: [
        [0, 0.425],
        [0.085, 0.425],
        [0.092, 0.4],
        [0.08, 0.2],
        [0.07, 0.19],
        [0, 0.19],
        [-0.07, 0.19],
        [-0.08, 0.2],
        [-0.092, 0.4],
        [-0.085, 0.425],
      ],
      t: 'rete',
    },
  ],
};

// contorno morbido chiuso, lo stesso usato dalle livree (curve per i punti medi)
function contorno(P, n) {
  const m = P.length;
  const o = [];
  const k = Math.max(1, Math.round(n / m));

  for (let i = 0; i < m; i++) {
    const a = P[(i + m - 1) % m];
    const b = P[i];
    const c = P[(i + 1) % m];
    const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];

    for (let j = 0; j < k; j++) {
      const t = j / k;
      const e = 1 - t;
      o.push([0, 1].map(d => e * e * p[d] + 2 * e * t * b[d] + t * t * q[d]));
    }
  }

  o.push(o[0]);
  return o;
}

const specP = P => P.map(p => [-p[0], p[1]]).reverse();

function atlasPic(look, size) {
  const mo = look.f;
  const sh = mo === 'sh300';
  const t = (sh ? atlasMaxi : drawAtlas)(look, size);
  const x = t.image.getContext('2d');
  const T = sh ? MAXI.sh300.sh : SHIELD[mo];
  const HB = FORME[mo]?.hb;
  x.save();
  x.setTransform(size, 0, 0, size, 0, 0);
  x.globalCompositeOperation = 'destination-out';

  for (const f of FORI[mo] || []) {
    for (const P of f.mir ? [f.P, specP(f.P)] : [f.P]) {
      const a = AT[f.r || 'sh'];
      const y0 = T[0][0];
      const y1 = T.at(-1)[0];
      x.beginPath();

      for (const [z, y] of contorno(P, 40)) {
        const u = f.r
          ? 0.5 - Math.asin(clamp(sp(z / tab(HB, y, 3), 1.25), -1, 1)) / Math.PI
          : 0.5 - Math.asin(clamp(z / tab(T, y, 3), -1, 1)) / Math.PI;

        const v = f.r ? (y - 108) / 128 : sh ? (y1 - y) / (y1 - y0) : (y - 206) / 428;
        x.lineTo(a[0] + a[2] * u, a[1] + a[3] * v);
      }

      x.fill();
    }
  }

  x.restore();
  return t;
}

const DP = { tar: [0, 0, 0.5, 1], cru: [0.5, 0, 0.5, 0.5] };

function atlasTarga(look) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const x = cv.getContext('2d');
  const n = { sh300: '300', runner: look.m === 'runner125' ? '125' : '180' }[look.f] || '050';
  x.fillStyle = '#eceeea';
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#1b2a55';
  x.lineWidth = 5;
  x.strokeRect(8, 8, 240, 240);
  x.fillStyle = '#1f3f9c';
  x.fillRect(8, 8, 26, 240);
  pathText(x, 'MZ', 142, 84, 92, '#15171a', { max: 150 });
  pathText(x, n + String(look.num).padStart(2, '0'), 142, 180, 92, '#15171a', { max: 186 });
  x.fillStyle = '#0d1013';
  x.fillRect(256, 0, 256, 128);
  x.fillStyle = '#eef0ea';
  x.beginPath();
  x.arc(362, 64, 56, 0, 7);
  x.fill();
  x.strokeStyle = '#15171a';
  x.lineWidth = 4;

  for (let i = 0; i < 10; i++) {
    const g = 2.4 + i * 0.5;
    x.beginPath();
    x.moveTo(362 + Math.cos(g) * 51, 64 + Math.sin(g) * 51);
    x.lineTo(362 + Math.cos(g) * 41, 64 + Math.sin(g) * 41);
    x.stroke();
  }

  x.strokeStyle = '#d3151d';
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(362, 64);
  x.lineTo(362 + Math.cos(2.4) * 44, 64 + Math.sin(2.4) * 44);
  x.stroke();
  pathText(x, 'km/h', 362, 96, 18, '#333', {});

  for (const [c, y] of [
    ['#22c04a', 28],
    ['#ff8a1f', 56],
    ['#2a6cff', 84],
  ]) {
    x.fillStyle = c;
    x.fillRect(446, y, 26, 16);
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// molla elicoidale tra due punti
function molla(G, a, b, R, r, giri, col, lo) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const L = d.length();
  d.normalize();
  const X = new THREE.Vector3(0, 0, 1).cross(d).normalize();
  const Y = d.clone().cross(X);
  const n = lo ? Math.ceil(giri * 0.6) : giri;
  G.add(
    surf(lo ? 3 : 5, n * (lo ? 7 : 11), (u, v) => {
      const q = v * n * 6.28319;
      const e = u * 6.28319;
      const ra = R + Math.cos(e) * r;
      const h = v * L + Math.sin(e) * r;
      return [0, 1, 2].map(
        k =>
          A.getComponent(k) +
          d.getComponent(k) * h +
          (X.getComponent(k) * Math.cos(q) + Y.getComponent(k) * Math.sin(q)) * ra,
      );
    }),
    col,
  );
}

function geoPic(look, lo, tb) {
  const mo = look.f;
  const sh = mo === 'sh300';
  const zip = !FORME[mo] && !sh;
  const f = mo;
  const ro = look.r;

  const key =
    'P' + f + '_' + ro + (lo ? 'l' : '') + (sh && tb ? 't' : '') + (look.np && !zip ? 'n' : '');

  if (geoCache[key]) {
    return geoCache[key];
  }

  const O = sh ? MAXI.sh300 : PIC[zip ? 'zip' : mo];
  const MO = FORME[f];
  const A = gruppi();
  const Z = gruppi();
  const q = lo ? 0.42 : 0.86;
  const N = n => Math.max(4, Math.round(n * q));
  const blk = '#17181a';
  const dk = '#232528';
  const W = O.wb;
  const run = mo === 'runner';

  const posa = (G, grp, P, o = {}, col) => {
    const p = pan(P, { ...o, nu: N(o.nu || 16), nv: N(o.nv || 10) });
    G[grp].add(p.g, grp === 'ver' ? null : col || blk);

    for (const e of p.fl) {
      G.plast.add(e, '#060607');
    }

    return p;
  };

  const vite = (G, p, s, t, r = 0.0046) => {
    if (lo) {
      return;
    }

    G.metal.add(
      tornio(
        [
          [r, -0.001],
          [r * 0.86, 0.0026],
          [r * 0.5, 0.0026],
          [0, 0.0002],
        ],
        8,
      ),
      '#a9aeb3',
      verso(p.Q(s, t, 0.0002), p.n(s, t)),
    );
  };

  // ===== superfici di partenza =====
  const T = sh ? O.sh : SHIELD[f];
  const y0 = T[0][0];
  const y1 = T.at(-1)[0];
  const BU = sh ? 0.9 : BULGE[f];
  const yv = v => (sh ? y1 + (y0 - y1) * v : 206 + 428 * v);
  const vy = y => (sh ? (y1 - y) / (y1 - y0) : (y - 206) / 428);
  const rib = t => 0.0048 * (1 - liscia(0.5, 0.6, Math.abs(t)));

  const Sc = (t, v) => {
    const y = yv(v);
    const w = tab(T, y, 3);
    const a = (t * Math.PI) / 2;
    const z = w * Math.sin(a);
    const cx = tab(T, y, 1);
    const ex = tab(T, y, 2);
    const c = Math.pow(Math.max(0, Math.cos(a)), BU);
    const e = rib(t) * liscia(0, 0.12, v) * liscia(0, 0.12, 1 - v);
    return sh
      ? [ex + (cx - ex) * c + e, y, z, (1 - t) / 2, v]
      : [
          PX(ex + (cx - ex) * c - tab(T, y, 5) * Math.exp(-Math.pow(z / 0.095, 4))) + e,
          PY(y),
          z,
          (1 - t) / 2,
          v,
        ];
  };

  const Si = (t, v) => {
    const y = yv(v);
    const w = tab(T, y, 3) * 0.975;
    const a = (t * Math.PI) / 2;
    const ex = tab(T, y, 2);
    return sh
      ? [ex - 0.012 - 0.03 * Math.cos(a), y, w * Math.sin(a)]
      : [
          PX(ex - (ex - tab(T, y, 4)) * Math.pow(Math.max(0, Math.cos(a)), 0.35) - 1),
          PY(y),
          w * Math.sin(a),
        ];
  };

  const FS = (z, y) => Sc((Math.asin(clamp(z / tab(T, y, 3), -0.999, 0.999)) * 2) / Math.PI, vy(y));
  const D = sh ? null : BODY[ro];

  const fl = pxS([
    [612, 574, 614, 0.166],
    [660, 577, 622, 0.172],
    [720, 582, 627, 0.174],
    [790, 590, 631, 0.172],
    [846, 600, 634, 0.165],
  ]).map((s, i) => [i, ...s]);

  const mezzo = (S, n) => {
    const T = S.map((r, i) => [i, ...r]);
    const L = S.length - 1;

    return (k, v, s) => {
      const i = k * L;
      const a = v * Math.PI;
      const x = tab(T, i, 1);
      const t = tab(T, i, 2);
      const b = tab(T, i, 3);
      const w = Math.max(0.002, tab(T, i, 4));
      const y = (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 2 / n);
      const u = clamp((x - LATO[0]) / (LATO[1] - LATO[0]), 0.002, 0.998);
      return [
        x,
        y,
        s * w * sp(Math.sin(a), 2 / n),
        s > 0 ? u : 1 - u,
        clamp(1 - (y - LATO[2]) / (LATO[3] - LATO[2]), 0.002, 0.998),
      ];
    };
  };

  const Bo = sh
    ? mezzo(O.corpi[0], 2.6)
    : (s, v, g) => {
        const tp = tab(D.top, s, 1);
        const bt = tab(D.bot, s, 1);
        const w = tab(D.w, s, 1) * (1 - 0.34 * Math.pow(s, 4) * (1 - v));
        const xr = tab(D.rear, v, 1);
        const xf = tab(D.front, v, 1);
        const a = v * Math.PI;
        const n = 2 / 3.2;
        return [
          PX(xr + (xf - xr) * s),
          PY((tp + bt) / 2 - ((bt - tp) / 2) * sp(Math.cos(a), n)),
          g * w * sp(Math.sin(a), n),
          g > 0 ? s : 1 - s,
          v,
        ];
      };

  const Pe = sh
    ? mezzo(O.corpi[1], 3)
    : (u, v, g) => {
        const i = u * 4;
        const a = v * Math.PI;
        const t = tab(fl, i, 2);
        const b = tab(fl, i, 3);
        const w = tab(fl, i, 4);
        return [
          tab(fl, i, 1),
          (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 0.5),
          g * w * sp(Math.sin(a), 0.5),
          g > 0 ? u : 1 - u,
          v,
        ];
      };

  const lat = g => (g > 0 ? 'br' : 'bl');
  const cS = p => [p[0] - 0.4, p[1], 0];
  const cP = p => [p[0], p[1] - 0.02, 0];

  // ===== incavi: cornice, parete, fondo, parabole, vetro =====
  const incavo = (G, F, f, P, o = {}) => {
    const n = contorno(P, lo ? 16 : f.l ? 36 : 26);
    const c = [0, 1].map(d => n.slice(1).reduce((s, p) => s + p[d], 0) / (n.length - 1));
    const ey = sh ? 0.004 : 2.4;

    const nor = (z, y) => {
      const v = U3.uni(
        U3.cr(
          U3.sub(F(z + 0.004, y), F(z - 0.004, y)).slice(0, 3),
          U3.sub(F(z, y + ey), F(z, y - ey)).slice(0, 3),
        ),
      );

      return v[0] < 0 ? v.map(e => -e) : v;
    };

    const pt = (z, y, d) => U3.mad(F(z, y), nor(z, y), d);

    const an = R =>
      griglia(
        R.map(([k, d]) =>
          n.map(p => {
            const z = c[0] + (p[0] - c[0]) * k;
            const y = c[1] + (p[1] - c[1]) * k;
            return pt(z, y, d);
          }),
        ),
      );

    const H = f.t === 'freccia' ? 0.011 : f.t === 'rete' ? 0.02 : 0.03;
    G.plast.add(
      an([
        [1.07, -0.0015],
        [1.055, 0.0024],
        [1.02, 0.0028],
        [0.985, 0.0012],
        [0.97, -H * 0.5],
        [0.955, -H],
      ]),
      f.t === 'faro' && !f.scuro ? '#2a2d31' : '#101113',
    );
    G.plast.add(
      an([
        [0.96, -H],
        [0.6, -H * 1.04],
        [0.3, -H * 1.06],
        [0.001, -H * 1.06],
      ]),
      f.t === 'rete' ? '#050506' : '#07080a',
    );

    if (f.t === 'rete') {
      const st = sh ? 0.026 : lo ? 13 : 7;
      const ys = n.map(p => p[1]);
      const a = Math.min(...ys);
      const b = Math.max(...ys);

      for (let y = a + st * 0.7; y < b - st * 0.3; y += st) {
        const zs = [];

        for (let i = 0; i < n.length - 1; i++) {
          const [p, q] = [n[i], n[i + 1]];

          if ((p[1] - y) * (q[1] - y) < 0) {
            zs.push(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]));
          }
        }

        if (zs.length < 2) {
          continue;
        }

        const l = Math.min(...zs);
        const m = Math.max(...zs);

        if (m - l < 0.008) {
          continue;
        }

        G.metal.add(
          tubo(
            [0.02, 0.35, 0.65, 0.98].map(e => [
              ...pt(mix(l, m, e), y, -0.006),
              sh ? 0.0032 : 0.0018,
            ]),
            4,
          ),
          sh ? '#3a3e43' : '#4a4f55',
        );
      }

      return;
    }

    if (f.t === 'freccia') {
      G.luce.add(
        tubo(
          [0.25, 0.5, 0.75].map(e => [
            ...pt(
              c[0] + (P[2][0] - c[0]) * (e * 1.6 - 0.8),
              c[1] + (P[2][1] - c[1]) * (e * 1.6 - 0.8),
              -0.006,
            ),
            0.0042,
          ]),
          N(6),
        ),
        '#e07d0c',
      );
      G.lente.add(
        an([
          [1.0, -0.003],
          [0.985, 0.002],
          [0.8, 0.0045],
          [0.4, 0.006],
          [0.001, 0.006],
        ]),
        '#ff8a14',
      );
      return;
    }

    for (const [z0, y, rr] of f.l) {
      const z = z0 * Math.sign(o.s || 1);
      const nn = nor(z, y);
      const ax = U3.uni([nn[0] * 0.5 + 0.5, nn[1] * 0.35, nn[2] * 0.5]);
      const p = pt(z, y, -0.013);
      const M1 = verso(p, ax);

      if (f.lar) {
        G.metal.add(
          an([
            [0.93, -0.004],
            [0.8, -0.017],
            [0.55, -0.024],
            [0.4, -0.026],
          ]),
          '#c3ccd2',
        );
      }

      G.metal.add(
        tornio(
          [
            [rr * 1.1, -0.012],
            [rr * 1.1, 0.001],
            [rr * 1.02, 0.003],
            [rr * 0.96, 0],
          ],
          N(26),
        ),
        f.scuro ? '#3b4046' : '#f4f7f9',
        M1,
      );

      for (const [q0, q1, d0, d1, c] of [
        [0.96, 0.8, 0, -0.4, '#9aa4ac'],
        [0.8, 0.56, -0.4, -0.7, '#4c555c'],
        [0.56, 0.3, -0.7, -0.85, '#c9d2d8'],
      ]) {
        G.metal.add(
          tornio(
            [
              [rr * q0, d0 * rr],
              [(rr * (q0 + q1)) / 2, ((d0 + d1) / 2) * rr - 0.001],
              [rr * q1, d1 * rr],
            ],
            N(26),
          ),
          f.scuro ? '#2c3035' : c,
          M1,
        );
      }

      G.luce.add(
        tornio(
          [
            [rr * 0.3, -rr * 0.86],
            [rr * 0.29, -rr * 0.46],
            [rr * 0.17, -rr * 0.3],
            [0, -rr * 0.27],
          ],
          N(12),
        ),
        f.scuro ? '#8d949a' : '#ffffff',
        M1,
      );
    }

    if (f.fr) {
      const z = f.fr[0] * Math.sign(o.s || 1);
      G.luce.add(
        tornio(
          [
            [0.0095, -0.004],
            [0.0085, 0.003],
            [0.005, 0.007],
            [0, 0.008],
          ],
          N(12),
        ),
        '#ff8a14',
        verso(pt(z, f.fr[1], -0.013), nor(z, f.fr[1])),
      );
    }

    G[f.scuro ? 'vetro' : 'cristallo'].add(
      an([
        [1.0, -0.002],
        [0.985, 0.002],
        [0.8, 0.004],
        [0.4, 0.0055],
        [0.001, 0.0055],
      ]),
      f.scuro ? '#39434b' : null,
    );
  };

  // ===== scudo =====
  const taglio = {
    1: [0, 0.115, 0.6, 1],
    2: [0, 0.158, 0.515, 1],
    runner: [0, 0.215, 0.622, 1],
    scarabeo: [0, 0.64, 1],
    sfera: [0, 0.66, 1],
    free: [0, 0.575, 1],
    sh300: [0, 0.4, 0.625, 1],
  }[mo];

  const cM = p => [p[0] - 0.6, p[1] - 0.05, 0];
  taglio.slice(1).forEach((b, i) => {
    const a = taglio[i];

    const p = posa(A, 'ver', (s, t) => Sc(s * 2 - 1, mix(a, b, t)), {
      nu: 44,
      nv: Math.max(8, 40 * (b - a)),
      reg: 'sh',
      c: cM,
      sp: 0.007,
    });

    for (const s of [0.035, 0.965]) {
      vite(A, p, s, 0.12);

      if (b - a > 0.3) {
        vite(A, p, s, 0.85);
      }
    }
  });

  for (const e of FORI[mo] || []) {
    if (e.r) {
      continue;
    }

    incavo(A, FS, e, e.P, { s: 1 });

    if (e.mir) {
      incavo(A, FS, e, specP(e.P), { s: -1 });
    }
  }

  if (sh) {
    const L = t =>
      lineare(
        [
          [0, 0.712],
          [0.05, 0.737],
          [0.12, 0.792],
          [0.15, 0.858],
        ],
        Math.abs(t),
      );

    const U = t =>
      lineare(
        [
          [0, 0.752],
          [0.03, 0.763],
          [0.09, 0.818],
          [0.138, 0.868],
        ],
        Math.abs(t),
      );

    const Fa = (s, t) => {
      const z = mix(-0.143, 0.143, s);
      return FS(z, mix(L(z), U(z), t));
    };

    A.cristallo.add(
      pan(Fa, { nu: N(36), nv: 3, c: cM, g: 0, b: 0.003, sp: 0.004, nofl: 1, giu: -0.006 }).g,
    );
    A.luce.add(
      tubo(
        [0.04, 0.18, 0.34, 0.5, 0.66, 0.82, 0.96].map(s => [
          ...U3.mad(Fa(s, 0.5), [1, 0.1, 0], 0.0015).slice(0, 3),
          0.0042,
        ]),
        N(6),
      ),
      '#f6fbff',
    );
  }

  // bordo in gomma e retroscudo
  for (const s of [1, -1]) {
    A.gomma.add(
      tubo(
        [0.01, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 0.99].map(v => {
          const a = Sc(s, v);
          const b = Si(s, v);
          return [(a[0] + b[0]) / 2, a[1], a[2] * 0.99, 0.0068];
        }),
        N(8),
      ),
      '#0d0e0f',
    );
    posa(
      A,
      'plast',
      (a, t) => Si(s * mix(0.36, 0.985, a), mix(0.02, 0.55, t)),
      {
        nu: 8,
        nv: 12,
        c: p => [p[0] + 0.5, p[1], 0],
        b: 0.004,
        ht: [
          [0, 0],
          [0.1, 0.004],
          [0.9, 0.004],
          [1, 0],
        ],
      },
      dk,
    );
    posa(A, 'plast', (a, t) => Si(s * mix(0.36, 0.985, a), mix(0.55, 0.985, t)), {
      nu: 8,
      nv: 12,
      c: p => [p[0] + 0.5, p[1], 0],
    });
  }

  const po = posa(
    A,
    'plast',
    (a, t) => Si(mix(-0.36, 0.36, a), mix(0.02, 0.4, t)),
    { nu: 10, nv: 8, c: p => [p[0] + 0.5, p[1], 0], b: 0.004 },
    dk,
  );

  posa(A, 'plast', (a, t) => Si(mix(-0.36, 0.36, a), mix(0.4, 0.985, t)), {
    nu: 10,
    nv: 12,
    c: p => [p[0] + 0.5, p[1], 0],
  });

  if (!lo) {
    const p = po.Q(0.5, 0.3, 0.001);
    A.metal.add(
      tornio(
        [
          [0.011, -0.002],
          [0.011, 0.004],
          [0.009, 0.005],
          [0, 0.005],
        ],
        14,
      ),
      '#8d9297',
      verso(p, po.n(0.5, 0.3)),
    );
    A.metal.add(
      tubo(
        [
          [0, 0],
          [-0.02, -0.004],
          [-0.026, -0.02],
          [-0.012, -0.03],
        ].map(([x, y]) => {
          const p = po.Q(0.5, 0.72);
          return [p[0] + x, p[1] + y, p[2], 0.004];
        }),
        6,
      ),
      '#9aa0a5',
    );
  }

  if (sh) {
    const r = T.at(-1);
    A.plast.add(
      loft(
        [
          [r[2] - 0.05, y1 - 0.05, y1 - 0.09, r[3]],
          [r[2], y1 + 0.012, y1 - 0.06, r[3] * 1.1],
          [r[1] - 0.03, y1 + 0.012, y1 - 0.05, r[3] * 0.75],
          [r[1] + 0.005, y1 - 0.01, y1 - 0.03, 0.02],
        ],
        3,
        N(18),
        N(8),
      ),
      blk,
    );
  } else {
    A.plast.add(
      loft(
        pxS([
          [822, 212, 240, 0.05],
          [850, 204, 232, 0.09],
          [880, 205, 226, 0.1],
          [894, 208, 214, 0.05],
        ]),
        2.8,
        N(18),
        N(10),
      ),
      blk,
    );
  }

  // ===== fiancate =====
  const sm = sh ? 0.56 : 0.6;

  for (const g of [1, -1]) {
    const fa = v => 0.43 - 0.2 * v;
    const R = lat(g);
    const k = sh ? -0.0022 : -0.0009;

    const a1 = posa(
      A,
      'ver',
      (s, t) => {
        const v = mix(k, sm, t);
        return Bo(mix(0, fa(v), s), v, g);
      },
      {
        nu: 18,
        nv: 14,
        reg: R,
        c: cP,
        ht: [
          [0, 0],
          [0.6, 0.0035],
          [0.66, 0],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    const a2 = posa(
      A,
      'ver',
      (s, t) => {
        const v = mix(k, sm, t);
        return Bo(mix(fa(v), 1, s), v, g);
      },
      {
        nu: 20,
        nv: 14,
        reg: R,
        c: cP,
        ht: [
          [0, 0],
          [0.6, 0.0035],
          [0.66, 0],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    const a3 = posa(A, 'ver', (s, t) => Bo(mix(0, 1, s), mix(sm, 1 - k, t), g), {
      nu: 30,
      nv: 9,
      reg: R,
      c: cP,
    });

    vite(A, a1, 0.12, 0.9);
    vite(A, a1, 0.92, 0.9);
    vite(A, a2, 0.95, 0.5);
    vite(A, a2, 0.95, 0.92);
    vite(A, a3, 0.97, 0.3);
    vite(A, a3, 0.3, 0.25);
    posa(A, 'ver', (s, t) => Pe(s, t, g), {
      nu: 20,
      nv: 20,
      reg: sh ? R : 'fl',
      c: cP,
      g: 0.0004,
      b: 0.0015,
      nofl: 1,
    });
  }

  for (const e of [0, 1]) {
    A.ver.add(
      surf(
        N(26),
        4,
        (u, v) => {
          const k = (v * 2 - 1) * (sh ? 0.05 : 0.03);
          const p = Bo(u, e ? 1 - Math.abs(k) : Math.abs(k), k < 0 ? -1 : 1);
          p[1] += e ? -0.0006 : 0.0006;
          const a = AT[k < 0 ? 'bl' : 'br'];
          p[3] = a[0] + a[2] * p[3];
          p[4] = a[1] + a[3] * p[4];
          return p;
        },
        [0, 0, 1, 1],
      ),
    );
  }

  // chiusure: sotto sella con sportellino, coda
  const cap = (s, e, col) => {
    const P = (a, t) => {
      const p = Bo(s, t, 1);
      return [p[0] + e, p[1], p[2] * (a * 2 - 1)];
    };

    A.plast.add(surf(N(8), N(20), P), col);
    return P;
  };

  if (!sh) {
    cap(0, 0.001, blk);
    cap(1, -0.001, blk);

    const sp1 = posa(
      A,
      'plast',
      (a, t) => {
        const p = Bo(1, mix(0.2, 0.72, t), 1);
        return [p[0] + 0.004, p[1], p[2] * mix(-0.72, 0.72, a)];
      },
      { nu: 8, nv: 10, c: p => [p[0] - 0.4, p[1], 0], b: 0.003, nofl: 1 },
      dk,
    );

    if (!lo) {
      const p = sp1.Q(0.5, 0.14, 0.001);
      A.metal.add(
        tornio(
          [
            [0.009, -0.002],
            [0.009, 0.003],
            [0, 0.0035],
          ],
          12,
        ),
        '#8d9297',
        verso(p, [1, 0, 0]),
      );
    }

    for (const [a, t] of [
      [0.08, 0.08],
      [0.92, 0.08],
      [0.08, 0.92],
      [0.92, 0.92],
    ]) {
      vite(A, sp1, a, t);
    }
  }

  // tappeto in gomma della pedana
  {
    const [xa, xb] = sh ? [0.62, 0.99] : [PX(640), PX(816)];

    const top = x => {
      let u = (x - (sh ? 0.44 : fl[0][1])) / (sh ? 0.69 : fl[4][1] - fl[0][1]);

      for (let i = 0; i < 4; i++) {
        u += (x - Pe(clamp(u, 0, 1), 0, 1)[0]) / (sh ? 0.69 : 0.38);
      }

      return Pe(clamp(u, 0, 1), 0, 1)[1];
    };

    const w = 0.134;

    const m = posa(
      A,
      'gomma',
      (a, t) => {
        const x = mix(xa, xb, a);
        return [x, top(x) + 0.005, mix(-w, w, t)];
      },
      { nu: 8, nv: 3, c: p => [p[0], p[1] - 1, 0], g: 0, b: 0.003, sp: 0.006, nofl: 1 },
      '#131415',
    );

    if (!lo) {
      for (let i = 0; i < 10; i++) {
        A.gomma.add(
          pan((a, t) => m.Q(0.07 + i * 0.095 + a * 0.045, mix(0.05, 0.95, t), 0.002), {
            nu: 2,
            nv: 2,
            g: 0,
            b: 0.0012,
            sp: 0.003,
            nofl: 1,
            c: p => [p[0], p[1] - 1, 0],
          }).g,
          '#202224',
        );
      }
    }
  }

  if (run) {
    const TU = [
      [0, 628, 350, 600, 0.095],
      [1, 680, 428, 602, 0.09],
      [2, 745, 452, 604, 0.085],
      [3, 805, 436, 604, 0.09],
      [4, 868, 380, 600, 0.1],
    ];

    const tu = (s, t) => {
      const i = s * 4;
      const a = ((t * 2 - 1) * Math.PI) / 2;
      const tt = tab(TU, i, 2);
      const b = tab(TU, i, 3);
      return [
        PX(tab(TU, i, 1)),
        PY(b) + (PY(tt) - PY(b)) * Math.pow(Math.max(0, Math.cos(a)), 0.45),
        tab(TU, i, 4) * sp(Math.sin(a), 0.7),
        0.04,
        0.08,
      ];
    };

    const p = posa(A, 'ver', tu, {
      nu: 20,
      nv: 22,
      reg: 'fl',
      c: p => [p[0], p[1] - 0.1, 0],
      nofl: 1,
      g: 0,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.004],
        [0.66, 0.004],
        [0.7, 0],
        [1, 0],
      ],
      sfuma: 0.2,
    });

    A.gomma.add(
      pan((a, t) => p.Q(mix(0.22, 0.8, a), mix(0.4, 0.6, t), 0.0012), {
        nu: N(12),
        nv: N(5),
        g: 0,
        b: 0.0015,
        sp: 0.002,
        nofl: 1,
        c: p => [p[0], p[1] - 0.1, 0],
      }).g,
      '#17181a',
    );

    for (const e of [0.08, 0.92]) {
      for (const t of [0.2, 0.8]) {
        vite(A, p, e, t);
      }
    }

    A.vetro.add(
      pan(
        (s, t) => {
          const a = s * 2 - 1;
          const w = 0.088 - 0.026 * t * t;
          return [PX(922 - 62 * t) - 0.05 * a * a, PY(214 - 58 * t) - 0.006 * a * a * t, w * a];
        },
        {
          nu: N(16),
          nv: N(8),
          g: 0,
          b: 0.0012,
          sp: 0.003,
          nofl: 1,
          c: p => [p[0] - 0.3, p[1] - 0.2, 0],
        },
      ).g,
    );
  }

  // ===== sella =====
  {
    const S0 = sh ? O.sella : pxS(SEAT[ro]);
    const a = S0[0];
    const b = S0.at(-1);
    const md = r => (r[1] + r[2]) / 2;

    const S = [
      [a[0] - 0.014, md(a) + 0.004, md(a) - 0.004, a[3] * 0.55],
      ...S0,
      [b[0] + 0.012, md(b) + 0.006, md(b) - 0.006, b[3] * 0.6],
    ];

    const x0 = S[0][0];
    const x1 = S.at(-1)[0];
    const xm = mix(x0, x1, 0.46);

    const SE = (x, v) => {
      const t = tab(S, x, 1);
      const c = tab(S, x, 2);
      const w = tab(S, x, 3);
      const g = v * 1.9;
      return [x, (t + c) / 2 + ((t - c) / 2) * sp(Math.cos(g), 0.74), w * sp(Math.sin(g), 0.74)];
    };

    const cL = p => [p[0], p[1] - 0.08, 0];
    const BR = k => xm - 0.028 * k * k;

    for (const [i, e0, e1] of [
      [0, () => x0, BR],
      [1, BR, () => x1],
    ]) {
      for (const [u, v] of [
        [-1, -0.42],
        [-0.42, 0.42],
        [0.42, 1],
      ]) {
        const m = u === -0.42;

        const p = pan(
          (s, t) => {
            const k = mix(u, v, t);
            return SE(mix(e0(k), e1(k), s), k);
          },
          { nu: N(18), nv: N(m ? 12 : 7), c: cL, g: 0.0006, b: 0.0045, sp: 0.009 },
        );

        A.sella.add(p.g, m ? '#26272b' : '#16171a');

        for (const f of p.fl) {
          A.sella.add(f, '#050506');
        }

        if (m && !lo) {
          for (const t of [0, 1]) {
            const L = p.Ls(t);
            const k = Math.floor(L / 0.0115);
            const d = 0.0065 / p.Lt(0.5);

            for (let j = 1; j < k; j++) {
              const s = j / k;
              const A1 = p.Q(s - 0.0033 / L, t ? 1 - d : d, 0.0006);
              const B1 = p.Q(s + 0.0033 / L, t ? 1 - d : d, 0.0006);
              A.sella.add(
                griglia([
                  [A1, B1],
                  [
                    [A1[0], A1[1], A1[2] + 0.002],
                    [B1[0], B1[1], B1[2] + 0.002],
                  ],
                ]),
                '#a3a8ad',
              );
            }
          }
        }
      }
    }

    A.plast.add(
      loft(
        S.map(r => [r[0], mix(r[2], r[1], 0.5), r[2] - 0.012, r[3] * 0.94]),
        3.6,
        N(20),
        N(18),
      ),
      blk,
    );
  }

  // ===== fanale posteriore =====
  const TL = sh
    ? O.stop
    : pxS(
        MO
          ? MO.tl
          : ro === 1
            ? [
                [217, 352, 396, 0.085],
                [221, 340, 404, 0.112],
                [250, 336, 407, 0.128],
                [292, 350, 407, 0.14],
              ]
            : [
                [226, 306, 350, 0.075],
                [231, 298, 356, 0.1],
                [262, 296, 352, 0.122],
                [288, 308, 346, 0.132],
              ],
      );

  const L0 = TL[0];
  const L1 = TL[1];
  const tc = zip ? '#141518' : '#3d0509';
  const ym = (L0[1] + L0[2]) / 2;
  const hh = (L0[1] - L0[2]) / 2;
  A.plast.add(
    loft(
      TL.map(r => [r[0] + 0.007, r[1] - 0.007, r[2] + 0.007, r[3] * 0.9]),
      3.2,
      N(20),
      N(8),
    ),
    tc,
  );
  tappo(A.plast, L0, 3.2, N(20), tc, 0.007, 0.86);
  A.lente.add(
    loft(
      TL.map(r => [r[0], r[1] + 0.004, r[2] - 0.004, r[3] + 0.0045]),
      3.2,
      N(26),
      N(10),
    ),
    zip ? '#33090c' : '#d4101a',
  );
  tappo(
    A.lente,
    [L0[0], L0[1] + 0.004, L0[2] - 0.004, L0[3] + 0.0045],
    3.2,
    N(26),
    zip ? '#33090c' : '#d4101a',
    0,
    1,
  );

  for (const e of [-0.45, 0.45]) {
    A.luce.add(
      tubo(
        [-0.8, -0.35, 0.35, 0.8].map(k => [
          L0[0] + 0.004 + 0.004 * Math.abs(k),
          ym + hh * e,
          L0[3] * k,
          Math.min(0.0045, hh * 0.2),
        ]),
        N(6),
      ),
      zip ? '#a3202a' : '#ff4030',
    );
  }

  // portapacchi e maniglie
  if (MO?.rack) {
    const [a, b, y, w] = MO.rack;
    const yr = PY(y);

    for (const s of [-1, 1]) {
      A.metal.add(
        tubo(
          [
            [PX(a), yr, s * w, 0.0085],
            [PX((a + b) / 2), yr + 0.003, s * w, 0.0085],
            [PX(b + 12), yr, s * w, 0.0085],
            [PX(b), yr, s * w * 0.7, 0.0085],
            [PX(b), yr, 0, 0.0085],
          ],
          N(10),
        ),
        '#c9cdd1',
      );
    }

    for (const e of [0.3, 0.65]) {
      A.metal.add(
        tubo(
          [
            [PX(a + (b - a) * e), yr, -w, 0.006],
            [PX(a + (b - a) * e), yr, 0, 0.006],
            [PX(a + (b - a) * e), yr, w, 0.006],
          ],
          N(8),
        ),
        '#c9cdd1',
      );
    }

    for (const s of [-1, 1]) {
      rod(
        A.metal,
        [PX(b + 24), yr, s * w],
        [PX(b + 44), PY(y + 46), s * w * 0.7],
        0.008,
        '#c9cdd1',
        N(8),
      );
    }
  } else if (sh) {
    const y = O.sella[1][1];

    for (const s of [-1, 1]) {
      A.metal.add(
        tubo(
          [
            [0.06, y - 0.045, s * 0.13, 0.0105],
            [-0.03, y + 0.002, s * 0.128, 0.0105],
            [-0.1, y + 0.018, s * 0.112, 0.0105],
            [-0.128, y + 0.022, s * 0.07, 0.0105],
            [-0.13, y + 0.022, 0, 0.0105],
          ],
          N(10),
        ),
        '#c9cdd1',
      );
    }
  }

  // portatarga con frecce (lo Zip da pista resta senza; np: aerodinamica senza portatarga)
  if (!zip && !look.np) {
    const x = L1[0] + 0.03;
    const y = L1[2] + 0.02;

    const ds = U3.uni(
      { sh300: [-0.36, -0.93, 0], runner: [-0.35, -0.94, 0], sfera: [-0.55, -0.84, 0] }[mo] || [
        -0.8, -0.6, 0,
      ],
    );

    const l = sh ? 0.33 : 0.2;
    const n = U3.uni([ds[1], -ds[0], 0]);
    const pt = (a, b, z) => [x + ds[0] * a + n[0] * b, y + ds[1] * a + n[1] * b, z];
    const w = sh ? 0.17 : 0.145;
    const c = pt(l - 0.03, 0.012, 0);
    const bk = () => [x + 1, y, 0];
    A.plast.add(
      pan((s, t) => pt(mix(-0.02, l + 0.02, s), 0.004, mix(-1, 1, t) * mix(0.05, 0.032, s)), {
        nu: N(6),
        nv: 3,
        g: 0,
        b: 0.003,
        sp: 0.016,
        nofl: 1,
        c: bk,
      }).g,
      blk,
    );
    A.plast.add(
      piatto(c, [0, 0, 1], ds, w + 0.018, w + 0.018, { c: bk, b: 0.003, sp: 0.006 }).g,
      blk,
    );
    const tg = piatto(U3.mad(c, n, 0.003), [0, 0, 1], ds, w, w, { c: bk, b: 0.0012, sp: 0.002 });
    A.metal.add(tg.g, '#eceeea');
    A.dec.add(
      surf(
        2,
        2,
        (u, v) => {
          const p = U3.mad(
            U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * w * 0.96), ds, (v - 0.5) * w * 0.96),
            n,
            0.0044,
          );

          p[3] = u;
          p[4] = v;
          return p;
        },
        DP.tar,
      ),
    );
    const e = U3.mad(c, ds, -w / 2 - 0.03);

    for (const s of [1, -1]) {
      vite(A, tg, 0.5 + s * 0.36, 0.1, 0.005);
      A.plast.add(
        tubo(
          [
            [...U3.mad(e, [0, 0, s], 0.03), 0.007],
            [...U3.mad(e, [0, 0, s], 0.06), 0.0058],
            [...U3.mad(e, [0, 0, s], 0.085), 0.008],
          ],
          N(8),
        ),
        blk,
      );

      const FR = (u, v) => {
        const a = u * Math.PI * 2;
        const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 2.4)), 0.45);
        return [
          e[0] + Math.cos(a) * 0.014 * k,
          e[1] + Math.sin(a) * 0.0115 * k,
          s * (0.075 + v * 0.055),
        ];
      };

      A.lente.add(surf(N(14), N(8), FR), '#ff8a14');
      A.luce.add(
        tubo(
          [
            [e[0], e[1], s * 0.09, 0.003],
            [e[0], e[1], s * 0.118, 0.003],
          ],
          6,
        ),
        '#c96a08',
      );
    }

    A.lente.add(
      piatto(U3.mad(U3.mad(c, ds, -w / 2 - 0.018), n, 0.006), [0, 0, 1], ds, 0.05, 0.018, { c: bk })
        .g,
      '#c01018',
    );
  }

  // ===== motore, ammortizzatore, scarico =====
  const co = (x, y, z, s, r, col) => {
    A.metal.add(
      tornio(
        [
          [r, -0.02],
          [r, 0.004],
          [r * 0.94, 0.011],
          [r * 0.74, 0.013],
          [r * 0.68, 0.006],
          [r * 0.34, 0.006],
          [r * 0.3, 0.012],
          [0, 0.013],
        ],
        N(28),
      ),
      col,
      verso([x, y, z], [0, 0, s]),
    );

    if (!lo) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3;
        A.metal.add(
          tornio(
            [
              [0.0052, -0.002],
              [0.0052, 0.0035],
              [0.003, 0.0035],
              [0, 0.001],
            ],
            8,
          ),
          '#b4b9bd',
          verso([x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84, z + s * 0.012], [0, 0, s]),
        );
      }
    }
  };

  let giri;

  if (sh) {
    const sc = O.sc;
    A.metal.add(
      loft(
        [
          [-0.07, 0.36, 0.26, 0.03],
          [-0.05, 0.39, 0.235, 0.04],
          [0.02, 0.4, 0.21, 0.045],
          [0.2, 0.4, 0.205, 0.05],
          [0.36, 0.385, 0.215, 0.05],
          [0.5, 0.37, 0.235, 0.035],
        ],
        4,
        N(20),
        N(16),
      ),
      sc,
      M(0, 0, -0.135),
    );
    co(0.42, 0.3, -0.19, -1, 0.07, '#4a4e53');
    co(0.06, 0.3, -0.186, -1, 0.088, '#a4a8ac');
    A.plast.add(
      loft(
        [
          [0.03, 0.53, 0.44, 0.03],
          [0.12, 0.565, 0.42, 0.045],
          [0.28, 0.56, 0.415, 0.045],
          [0.42, 0.51, 0.41, 0.03],
        ],
        4,
        N(16),
        N(10),
      ),
      dk,
      M(0, 0, -0.12),
    );
    co(0.4, 0.3, 0.13, 1, 0.085, '#85898e');
    A.metal.add(
      loft(
        [
          [0.36, 0.39, 0.23, 0.06],
          [0.42, 0.4, 0.22, 0.085],
          [0.58, 0.385, 0.24, 0.085],
          [0.64, 0.37, 0.27, 0.06],
        ],
        5,
        N(16),
        N(8),
      ),
      '#8f9398',
    );
    A.metal.add(
      loft(
        [
          [-0.03, 0.33, 0.27, 0.015],
          [0.04, 0.345, 0.26, 0.018],
          [0.3, 0.37, 0.28, 0.02],
          [0.4, 0.36, 0.29, 0.02],
        ],
        4.5,
        N(14),
        N(8),
      ),
      sc,
      M(0, 0, 0.13),
    );

    for (const s of [-1, 1]) {
      A.metal.add(
        tornio(
          [
            [0.012, 0],
            [0.012, 0.17],
            [0.017, 0.172],
            [0.017, 0.345],
            [0.012, 0.35],
          ],
          N(12),
        ),
        '#4a4e53',
        verso([-0.05, 0.325, s * 0.135], [0.11, 0.35, 0]),
      );
      molla(
        A.metal,
        [-0.036, 0.37, s * 0.135],
        [0.04, 0.61, s * 0.135],
        0.0255,
        0.0052,
        8,
        '#2a2c30',
        lo,
      );
    }

    for (const S of O.scuri) {
      A.plast.add(loft(S, 3.2, N(18), N(14)), blk);
      tappo(A.plast, S[0], 3.2, N(18), blk);
      tappo(A.plast, S.at(-1), 3.2, N(18), blk);
    }

    giri = O.mari;
  } else {
    A.metal.add(
      loft(
        pxS([
          [290, 625, 680, 0.02],
          [305, 608, 683, 0.028],
          [330, 600, 684, 0.032],
          [420, 585, 678, 0.036],
          [520, 592, 662, 0.036],
          [566, 606, 650, 0.02],
        ]),
        4,
        N(20),
        N(16),
      ),
      '#42464b',
      M(0, 0, -0.115),
    );
    co(PX(526), PY(628), -0.152, -1, 0.06, '#5a5e64');
    co(PX(330), PY(645), -0.148, -1, 0.047, '#5a5e64');
    A.plast.add(
      tornio(
        [
          [0.03, -0.05],
          [0.075, -0.045],
          [0.078, 0.03],
          [0.07, 0.042],
          [0.04, 0.044],
          [0, 0.044],
        ],
        N(28),
      ),
      '#1c1e21',
      verso([PX(455), PY(600), 0.09], [0, 0, 1]),
    );

    if (!lo) {
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698;
        A.metal.add(
          box(0.034, 0.004, 0.003),
          '#6b7076',
          M(PX(455) + Math.cos(a) * 0.038, PY(600) + Math.sin(a) * 0.038, 0.135, 0, 0, a + 0.4),
        );
      }
    }

    A.metal.add(
      loft(
        [
          [PX(415), PY(580), PY(640), 0.05],
          [PX(430), PY(576), PY(644), 0.065],
          [PX(505), PY(578), PY(642), 0.065],
          [PX(520), PY(584), PY(636), 0.05],
        ],
        5,
        N(14),
        N(6),
      ),
      '#8d9196',
    );
    A.metal.add(
      tornio(
        [
          [0.05, -0.05],
          [0.052, -0.045],
          [0.052, 0.045],
          [0.046, 0.055],
          [0, 0.055],
        ],
        N(16),
      ),
      '#a3a7ab',
      verso([PX(545), PY(607), 0], [1, -0.15, 0]),
    );

    for (let i = 0; i < (lo ? 2 : 5); i++) {
      A.metal.add(
        box(0.0035, 0.122, 0.122),
        '#b8bcc0',
        M(PX(520 + i * 11), PY(606), 0, 0, 0, 0.15),
      );
    }

    for (const s of [-1, 1]) {
      A.plast.add(
        tubo(
          [
            [PX(330), PY(440), s * 0.05, 0.0155],
            [PX(445), PY(522), s * 0.05, 0.0155],
            [PX(560), PY(600), s * 0.05, 0.0155],
          ],
          N(10),
        ),
        dk,
      );
    }

    A.metal.add(
      tornio(
        [
          [0.03, -0.04],
          [0.032, -0.034],
          [0.032, 0.034],
          [0.026, 0.045],
          [0, 0.045],
        ],
        N(16),
      ),
      '#c4122a',
      verso([PX(385), PY(520), 0.03], [-0.84, 0.54, 0]),
    );
    A.metal.add(
      loft(
        [
          [-0.02, 0.235, 0.185, 0.02],
          [0.06, 0.232, 0.17, 0.026],
          [PX(420), PY(612), PY(650), 0.03],
        ],
        4,
        N(12),
        N(6),
      ),
      '#42464b',
      M(0, 0, -0.02),
    );
    A.metal.add(
      tornio(
        [
          [0.011, 0],
          [0.011, 0.11],
          [0.0165, 0.112],
          [0.0165, 0.3],
          [0.011, 0.302],
        ],
        N(12),
      ),
      '#d5d8db',
      verso([PX(300), PY(600), -0.1], [PX(322) - PX(300), PY(462) - PY(600), 0]),
    );
    molla(
      A.metal,
      [PX(302.5), PY(585), -0.1],
      [PX(320), PY(474), -0.1],
      0.0245,
      0.005,
      8,
      '#f2f2f2',
      lo,
    );
    A.metal.add(
      tornio(
        [
          [0.013, 0],
          [0.015, 0.004],
          [0.015, 0.1],
          [0.013, 0.106],
          [0, 0.106],
        ],
        N(12),
      ),
      '#b48a3c',
      verso([PX(320), PY(545), -0.135], [0.1, 1, 0]),
    );
    giri = [
      [PX(556), PY(630), 0.03, 0.013],
      [PX(557), PY(665), 0.075, 0.013],
      [PX(520), PY(696), 0.115, 0.015],
      [PX(465), PY(690), 0.135, 0.023],
      [PX(405), PY(668), 0.145, 0.039],
      [PX(345), PY(642), 0.15, 0.046],
      [PX(290), PY(618), 0.152, 0.044],
      [PX(240), PY(603), 0.152, 0.026],
      [PX(205), PY(594), 0.152, 0.012],
      [PX(184), PY(568), 0.155, 0.011],
      [PX(192), PY(540), 0.16, 0.011],
      [PX(216), PY(530), 0.165, 0.011],
      [PX(236), PY(540), 0.168, 0.012],
    ];
  }

  {
    A.metal.add(tubo(giri, N(sh ? 22 : 18)), sh ? '#3c3f43' : '#8a8078');

    const canna = (a, b, pr, col, o = {}) => {
      const d = U3.sub(b, a);
      const l = U3.len(d);
      A.metal.add(
        tornio(
          pr.map(([r, h]) => [r, h * l]),
          N(24),
        ),
        col,
        verso(a, d),
      );
    };

    const tubF = (a, b, r) => {
      const d = U3.sub(b, a);
      const l = U3.len(d);
      const V = verso(a, d);
      A.metal.add(
        tornio(
          [
            [r, 0],
            [r, l],
            [r * 0.9, l + 0.002],
            [r * 0.78, l],
            [r * 0.76, l * 0.3],
          ],
          N(16),
        ),
        '#c9cdd1',
        V,
      );
      A.plast.add(
        tornio(
          [
            [r * 0.75, l * 0.8],
            [0, l * 0.8],
          ],
          N(12),
        ),
        '#040404',
        V,
      );
    };

    const fascia = (p, d, r) => {
      A.metal.add(
        tornio(
          [
            [r, -0.007],
            [r + 0.003, -0.007],
            [r + 0.003, 0.007],
            [r, 0.007],
          ],
          N(24),
        ),
        '#c9ced2',
        verso(p, d),
      );

      if (!lo) {
        const w = U3.uni(U3.cr(d, [0, 0, 1]));
        A.metal.add(
          tornio(
            [
              [0.0045, -0.011],
              [0.0045, 0.011],
              [0, 0.011],
            ],
            8,
          ),
          '#d9dcdf',
          verso(U3.mad(p, w, r + 0.006), [0, 0, 1]),
        );
      }
    };

    if (sh) {
      const e = giri.at(-2);
      const l = giri.at(-1);
      const d = U3.uni(U3.sub(l, e).slice(0, 3));
      const m = giri[4];
      const n = giri[3];
      const dm = U3.uni(U3.sub(giri[5], m).slice(0, 3));
      tappo(A.metal, [0, 0, 0, 0], 2, 4, '#111');
      tubF(l.slice(0, 3), U3.mad(l, d, 0.045), 0.02);
      A.metal.add(
        tornio(
          [
            [0.03, -0.001],
            [0.026, 0.006],
            [0.02, 0.007],
          ],
          N(20),
        ),
        '#3c3f43',
        verso(l.slice(0, 3), d),
      );
      fascia(U3.mad(m, dm, 0.06), dm, 0.0605);
      fascia(n.slice(0, 3), U3.uni(U3.sub(m, n).slice(0, 3)), 0.0565);
      const c0 = U3.mad(m, dm, -0.045);
      const c1 = U3.mad(m, dm, 0.045);
      const up = U3.uni(U3.cr([0, 0, 1], dm));

      const pr = pan(
        (s, t) => {
          const a = mix(-0.95, 1.05, t);
          return U3.mad(
            U3.mad(U3.mad(m, dm, mix(-0.12, 0.045, s)), [0, 0, 1], Math.cos(a) * 0.068),
            up,
            Math.sin(a) * 0.068,
          );
        },
        { nu: N(8), nv: N(10), g: 0, b: 0.002, sp: 0.005, nofl: 1, c: () => m },
      );

      A.metal.add(pr.g, '#c9cdd1');

      for (const s of [0.08, 0.92]) {
        for (const t of [0.12, 0.88]) {
          vite(A, pr, s, t);
        }
      }
    } else {
      const a = [PX(232), PY(539.5), 0.168];
      const b = [PX(395), PY(597), 0.168];
      const d = U3.uni(U3.sub(b, a));
      canna(
        a,
        b,
        [
          [0.012, -0.03],
          [0.0225, 0],
          [0.0245, 0.03],
          [0.0245, 0.95],
          [0.021, 1],
          [0.009, 1.01],
        ],
        '#c9cdd1',
      );
      fascia(U3.mad(a, d, 0.03), d, 0.0245);
      fascia(U3.mad(b, d, -0.03), d, 0.0245);
      tubF(b, [PX(424), PY(622), 0.168], 0.0095);
      const g = giri[2];
      const k = giri[3];
      fascia(U3.mad(g, U3.sub(k, g).slice(0, 3), 0.35), U3.uni(U3.sub(k, g).slice(0, 3)), 0.0185);
      A.metal.add(
        tubo(
          [
            [PX(400), PY(560), 0.13, 0.006],
            [PX(385), PY(580), 0.155, 0.006],
            [PX(372), PY(589), 0.166, 0.007],
          ],
          N(8),
        ),
        '#34373b',
      );
      A.metal.add(
        tubo(
          [
            [PX(540), PY(640), 0.03, 0.0025],
            [PX(552), PY(648), 0.05, 0.0025],
            [PX(546), PY(672), 0.085, 0.0025],
          ],
          6,
        ),
        '#d4d8db',
      );
    }
  }

  if (sh && tb) {
    geoTurbo(A.metal, O, 0.62, 0.24, O.mari[0], lo, N);
  }

  // ===== sterzo =====
  const F0 = gruppi();

  if (sh) {
    const R0 = O.R[0];
    const [pr, a0, a1, pw] = O.par;
    const [fx, fy, fz] = O.forc;

    for (const e of [0, 1]) {
      const p = posa(
        Z,
        'ver',
        (s, t0) => {
          const v = (t0 + e) / 2;
          const th = (mix(a0, a1, s) * Math.PI) / 180;
          const a = ((v * 2 - 1) * Math.PI) / 2;
          const k = Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.9));
          const r = pr + 0.028 * k - 0.045 * Math.pow(Math.abs(Math.sin(a)), 3);
          return [
            Math.cos(th) * r,
            R0 + Math.sin(th) * r,
            pw * (0.72 + 0.28 * k) * sp(Math.sin(a), 0.8),
            e ? 1 - s : s,
            v,
          ];
        },
        { nu: 24, nv: 9, reg: 'ff', c: () => [0, R0, 0], sp: 0.004, g: 0.0003, b: 0.0012, nofl: 1 },
      );
    }

    for (const s of [-1, 1]) {
      const P0 = [-0.012, R0, s * fz];
      const P1 = [fx - W, fy, s * fz];
      const d = U3.uni(U3.sub(P1, P0));
      const l = U3.len(U3.sub(P1, P0));
      const V = verso(P0, d);
      Z.metal.add(
        tornio(
          [
            [0.014, -0.015],
            [0.0215, 0.0],
            [0.022, l * 0.3],
            [0.024, l * 0.31],
            [0.024, l * 0.44],
            [0.017, l * 0.455],
          ],
          N(18),
        ),
        '#2c2e32',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.0145, l * 0.44],
            [0.0145, l],
          ],
          N(14),
        ),
        '#c3c7cb',
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0145, l * 0.45],
            [0.0205, l * 0.455],
            [0.018, l * 0.485],
            [0.0147, l * 0.49],
          ],
          N(12),
        ),
        '#0d0e0f',
        V,
      );
      rod(
        Z.plast,
        [-0.02, R0 + 0.06, s * fz],
        [Math.cos(1.6) * pr, R0 + Math.sin(1.6) * (pr - 0.02), s * pw * 0.8],
        0.008,
        blk,
        N(8),
      );
      Z.metal.add(
        tornio(
          [
            [0.012, 0],
            [0.012, 0.008],
            [0.008, 0.01],
            [0, 0.006],
          ],
          N(12),
        ),
        '#c9ced2',
        verso([-0.005, R0, s * (fz + 0.018)], [0, 0, s]),
      );
    }

    pinzaF(N, lo, Z, -0.088, R0 + 0.078, -0.064, 0.98, '#c0a040');
    Z.metal.add(
      tornio(
        [
          [0.0105, -fz - 0.02],
          [0.0105, fz + 0.02],
        ],
        N(12),
      ),
      '#cfd3d6',
      verso([0, R0, 0], [0, 0, 1]),
    );
    Z.gomma.add(
      tubo(
        [
          [-0.105, R0 + 0.105, -0.07, 0.0034],
          [-0.135, R0 + 0.17, -0.078, 0.0034],
          [-0.12, R0 + 0.28, -fz - 0.012, 0.0034],
          [fx - W - 0.03, fy, -fz * 0.8, 0.0034],
        ],
        N(6),
      ),
      '#0b0b0c',
    );
  } else {
    const fT = MO
      ? MO.fen
      : f === 1
        ? [
            [958, 512, 532, 0.06],
            [972, 496, 532, 0.1],
            [1010, 482, 532, 0.115],
            [1050, 470, 531, 0.115],
            [1085, 488, 531, 0.1],
            [1104, 512, 531, 0.07],
            [1115, 528, 532, 0.015],
          ]
        : [
            [925, 500, 548, 0.05],
            [945, 480, 540, 0.1],
            [985, 468, 534, 0.118],
            [1040, 466, 530, 0.12],
            [1080, 482, 530, 0.105],
            [1102, 506, 531, 0.075],
            [1114, 526, 532, 0.015],
          ];

    const FF = pxS(fT).map((s, i) => [i, ...s]);
    const dx = -WB + O.fx;
    const dy = O.R[0] - 0.207;

    const Fe = (u, v) => {
      const i = v * (fT.length - 1);
      const a = (u * 2 - 1) * Math.PI * 0.56;
      const t = tab(FF, i, 2);
      const b = tab(FF, i, 3);
      const w = tab(FF, i, 4);
      return [
        tab(FF, i, 1) + dx,
        b + (t - b) * Math.max(-0.35, sp(Math.cos(a), 0.75)) + dy,
        w * sp(Math.sin(a), 0.75),
        1 - u,
        v,
      ];
    };

    const cF = p => [p[0], O.R[0], 0];

    const pf = posa(Z, 'ver', Fe, {
      nu: 26,
      nv: 24,
      reg: 'ff',
      c: cF,
      sp: 0.004,
      g: 0,
      b: 0.0018,
      nofl: 1,
    });

    Z.plast.add(
      surf(N(18), N(14), (u, v) => pf.Q(mix(0.02, 0.98, u), mix(0.02, 0.98, v), -0.0045)),
      '#0a0b0c',
    );

    for (const e of [0.16, 0.84]) {
      vite(Z, pf, e, 0.5);
    }

    // forcella monobraccio a sinistra: braccio, molla, idraulico, pinza
    const g = F0;
    g.metal.add(
      tubo(
        [
          [PX(940) - WB, PY(470), -0.03, 0.021],
          [-0.068, 0.33, -0.062, 0.021],
          [-0.08, 0.29, -0.077, 0.022],
          [-0.085, 0.25, -0.08, 0.022],
        ],
        N(12),
      ),
      blk,
    );
    g.metal.add(
      loft(
        [
          [-0.105, 0.024, -0.02, 0.013],
          [-0.09, 0.028, -0.024, 0.016],
          [-0.045, 0.02, -0.018, 0.013],
          [0.0, 0.024, -0.024, 0.015],
          [0.018, 0.014, -0.014, 0.012],
        ],
        4,
        N(14),
        N(10),
      ),
      '#aeb3b8',
      M(0, 0.215, -0.095, 0, 0, -0.42),
    );
    g.metal.add(
      tornio(
        [
          [0.022, -0.004],
          [0.022, 0.006],
          [0.017, 0.01],
          [0.01, 0.01],
          [0.008, 0.004],
          [0, 0.004],
        ],
        N(14),
      ),
      '#c9ced2',
      verso([0, 0.207, -0.112], [0, 0, -1]),
    );
    const hi = [-0.045, PY(470) - 0.01, -0.088];
    const lw = [-0.02, 0.22, -0.108];
    const dd = U3.uni(U3.sub(hi, lw));
    const ll = U3.len(U3.sub(hi, lw));
    g.metal.add(
      tornio(
        [
          [0.0095, 0],
          [0.0095, ll * 0.5],
          [0.0145, ll * 0.5],
          [0.0145, ll],
        ],
        N(12),
      ),
      '#c9ccd0',
      verso(lw, dd),
    );
    molla(
      g.metal,
      U3.mad(lw, dd, 0.045),
      U3.mad(lw, dd, ll * 0.86),
      0.0245,
      0.005,
      8,
      '#f4f4f4',
      lo,
    );
    g.metal.add(
      tornio(
        [
          [0.012, 0],
          [0.015, 0.004],
          [0.015, 0.11],
          [0.013, 0.118],
          [0, 0.118],
        ],
        N(14),
      ),
      f === 1 ? '#8a3fb0' : '#b48a3c',
      verso([0.03, 0.2, -0.118], [-0.1, 1, 0]),
    );
    pinzaF(N, lo, g, -0.07, 0.262, -0.047, 0.9, '#caa23a');
    g.metal.add(
      tornio(
        [
          [0.0105, -0.09],
          [0.0105, 0.05],
        ],
        N(10),
      ),
      '#cfd3d6',
      verso([0, 0.207, 0], [0, 0, 1]),
    );
    g.gomma.add(
      tubo(
        [
          [-0.09, 0.285, -0.055, 0.0032],
          [-0.12, 0.34, -0.06, 0.0032],
          [-0.115, 0.42, -0.05, 0.0032],
          [PX(930) - WB, PY(455), -0.03, 0.0032],
        ],
        N(6),
      ),
      '#0b0b0c',
    );

    if (MO) {
      const k = (0.5 - O.R[0]) / 0.293;

      for (const G of Object.values(F0)) {
        for (let i = 0; i < G.p.length; i += 3) {
          const h = G.p[i + 1] - 0.207;
          G.p[i] += O.fx * clamp(1 - h / 0.293, 0, 1);
          G.p[i + 1] = h * (h > 0 ? k : 1) + O.R[0];
        }
      }
    }

    sposta(F0, Z);
  }

  // coprimanubrio
  const HB = MO
    ? MO.hb
    : [
        [108, 815, 850, 0.085],
        [118, 792, 860, 0.112],
        [135, 784, 872, 0.116],
        [160, 798, 884, 0.1],
        [185, 808, 894, 0.078],
        [205, 815, 890, 0.064],
        [236, 824, 868, 0.058],
      ];

  const [gx, gy, gz] = O.pil.g;
  const X = gx - W;

  if (sh) {
    const Ma = mezzo(O.man, 2.4);

    for (const s of [1, -1]) {
      posa(
        Z,
        'ver',
        (u, t) => {
          const p = Ma(u, mix(-0.0018, 1.0018, t), s);
          return [p[0] - W, p[1], p[2], 0.3, 0.3];
        },
        { nu: 16, nv: 16, reg: 'hb', c: () => [1.08 - W, 1.04, 0], g: 0.0006, b: 0.002 },
      );
    }

    const F = (z, y) => [1.203 - W - 0.9 * z * z - 0.6 * (y - 1.04) * (y - 1.04), y, z];
    const e = { t: 'faro', l: [[0, 1.041, 0.027]], lar: 1 };

    const P = [
      [0, 1.082],
      [0.052, 1.082],
      [0.07, 1.07],
      [0.066, 1.012],
      [0.05, 1.0],
      [0, 1.0],
      [-0.05, 1.0],
      [-0.066, 1.012],
      [-0.07, 1.07],
      [-0.052, 1.082],
    ];

    const n = contorno(P, 30);
    Z.plast.add(
      griglia(
        [
          [1.12, -0.05],
          [1.09, -0.008],
          [1.06, 0],
        ].map(([k, d]) =>
          n.map(p => {
            const q = F(p[0] * k, 1.041 + (p[1] - 1.041) * k);
            return [q[0] + d, q[1], q[2]];
          }),
        ),
      ),
      '#1a1b1e',
    );
    incavo(Z, F, e, P);
    Z.plast.add(
      loft(
        [
          [0.96 - W, 1.09, 1.05, 0.07],
          [1.02 - W, 1.138, 1.06, 0.1],
          [1.09 - W, 1.145, 1.085, 0.08],
          [1.11 - W, 1.13, 1.09, 0.05],
        ],
        3.4,
        N(18),
        N(10),
      ),
      blk,
    );
  } else {
    const Ma = (a, py) => {
      const xb = tab(HB, py, 1);
      const xf = tab(HB, py, 2);
      const w = tab(HB, py, 3);
      return [
        PX((xb + xf) / 2 + ((xf - xb) / 2) * sp(Math.cos(a), 0.8)) - W,
        PY(py),
        w * sp(Math.sin(a), 0.8),
        clamp(0.5 - a / Math.PI, 0.02, 0.98),
        (py - 108) / 128,
      ];
    };

    const cH = p => [PX(838) - W, p[1], 0];
    posa(Z, 'ver', (s, t) => Ma((s - 0.5) * Math.PI, 108 + 128 * t), {
      nu: 24,
      nv: 18,
      reg: 'hb',
      c: cH,
      g: 0.0008,
    });
    posa(
      Z,
      'ver',
      (s, t) => {
        const p = Ma((s + 0.5) * Math.PI, 108 + 128 * t);
        p[3] = 0.02;
        return p;
      },
      { nu: 20, nv: 14, reg: 'hb', c: cH, g: 0.0008 },
    );
    const FH = (z, y) => Ma(Math.asin(clamp(sp(z / tab(HB, y, 3), 1.25), -0.999, 0.999)), y);

    for (const e of FORI[mo] || []) {
      if (e.r) {
        incavo(Z, FH, e, e.P);
      }
    }

    Z.plast.add(
      loft(
        [
          [PX(796) - W, PY(110), PY(114), 0.05],
          [PX(806) - W, PY(104), PY(114), 0.075],
          [PX(830) - W, PY(101), PY(114), 0.092],
          [PX(850) - W, PY(106), PY(114), 0.06],
        ],
        3,
        N(18),
        N(8),
      ),
      blk,
    );

    if (f === 2) {
      Z.plast.add(
        surf(N(22), N(8), (u, v) => {
          const a = u * Math.PI * 2;
          const b = (v * Math.PI) / 2;
          const c = Math.cos(0.35);
          const d = Math.sin(-0.35);
          const x = Math.cos(a) * Math.sin(b) * 0.06;
          const y = Math.cos(b) * 0.03;
          return [
            PX(828) - W + x * c - y * d,
            PY(107) + x * d + y * c,
            Math.sin(a) * Math.sin(b) * 0.087,
          ];
        }),
        '#2a2e33',
      );
    }

    for (const s of [-1, 1]) {
      Z.ver.add(
        surf(
          N(18),
          N(10),
          (u, v) => {
            const z = 0.08 + 0.155 * v;
            const r = 0.043 * (1 - 0.25 * v) * (1 - 0.35 * liscia(0.86, 1, v));
            const a = u * Math.PI * 2;
            return [
              PX(824 + v * -10) - W + Math.cos(a) * r * 1.05,
              PY(146) + Math.sin(a) * r + 0.012 * v,
              s * z,
              0.06,
              0.9,
            ];
          },
          AT.hb,
        ),
      );
      Z.plast.add(
        tornio(
          [
            [0.031, -0.006],
            [0.031, 0.004],
            [0.022, 0.009],
            [0.014, 0.01],
          ],
          N(16),
        ),
        blk,
        verso([PX(814) - W, PY(142), s * 0.234], [0, 0, s]),
      );
    }

    if (mo === 'scarabeo') {
      const F = (z, y) => [
        PX(866) - W + 0.056 - 1.2 * z * z - 1.2 * Math.pow(PY(y) - PY(152), 2),
        PY(y),
        z,
      ];

      const c = n =>
        Array.from({ length: n }, (_, i) => [
          Math.sin((i / n) * 6.28319) * 0.064,
          152 + (Math.cos((i / n) * 6.28319) * 0.064) / 0.001644,
        ]);

      Z.metal.add(
        tornio(
          [
            [0, -0.07],
            [0.03, -0.062],
            [0.054, -0.036],
            [0.066, -0.004],
            [0.068, 0.006],
            [0.064, 0.01],
            [0.058, 0.006],
          ],
          N(30),
        ),
        '#c9ced2',
        verso([PX(866) - W + 0.045, PY(152), 0], [1, 0, 0]),
      );
      incavo(Z, F, { t: 'faro', l: [[0, 152, 0.036]] }, c(12));
    }
  }

  {
    const n = U3.uni([-0.55, 0.83, 0]);
    const e = U3.uni([0.83, 0.55, 0]);
    const c = sh ? [0.985 - W, 1.128, 0] : [PX(806) - W, PY(102) + 0.004, 0];
    const w = sh ? 0.15 : 0.105;
    const h = w * 0.5;
    const bk = () => [c[0] + 0.1, c[1] - 0.2, 0];
    Z.plast.add(
      piatto(U3.mad(c, n, 0.006), [0, 0, 1], e, w + 0.014, h + 0.014, {
        c: bk,
        b: 0.003,
        sp: 0.022,
      }).g,
      blk,
    );
    Z.dec.add(
      surf(
        2,
        2,
        (u, v) => {
          const p = U3.mad(
            U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * w), e, (0.5 - v) * h),
            n,
            0.0072,
          );

          p[3] = u;
          p[4] = v;
          return p;
        },
        DP.cru,
      ),
    );
    Z.cristallo.add(piatto(U3.mad(c, n, 0.0088), [0, 0, 1], e, w + 0.004, h + 0.004, { c: bk }).g);
  }

  manubrio(Z, O.pil.g, W, N, lo, sh ? '#2c2e32' : '#6d7277', 1);
  return (geoCache[key] = { corpo: chiudi(A), sterzo: chiudi(Z) });
}

;
// Luce della gara: cielo, mappa dei riflessi, ombre su due livelli, ombra di contatto, foschia,
// risoluzione dinamica.

// --- Modifiche agli shader di three r160.
// Ombre: con due luci che fanno ombra la seconda è solo una mappa in più della prima (il mondo
// fermo), non illumina.
// Foschia: nelle strade con il nuovo cielo (fogNear < 100) cresce in modo esponenziale e si scalda
// verso il sole.
const LUCE2 = (() => {
  const C = window.THREE && THREE.ShaderChunk;

  if (!C?.lights_fragment_begin) {
    return false;
  }

  let s = C.lights_fragment_begin;
  let i = s.indexOf('NUM_DIR_LIGHTS > 0');

  if (i < 0) {
    return false;
  }

  let a = s.slice(0, i);
  let b = s.slice(i);
  const r = /directLight\.color \*= [^;]*getShadow\( directionalShadowMap\[ i \][^;]*;/;
  const m = b.match(r);

  const k =
    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, ' +
    'geometryClearcoatNormal, material, reflectedLight );';

  if (!m || !b.includes(k)) {
    return false;
  }

  // filtri leggeri: 16 letture vicino allo scooter e solo dentro la sua mappa, 4 per il mondo,
  // nessuna sulle facce già in ombra (three ne faceva circa 50 per pixel)
  const P = 'float getShadow( sampler2D shadowMap';

  if (!C.shadowmap_pars_fragment.includes(P)) {
    return false;
  }

  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(
    P,
    `#if NUM_DIR_LIGHT_SHADOWS == 2\n  ` +
      `float ombM( sampler2D m, vec2 sz, float bias, vec4 c ) { vec2 p = c.xy * sz - 0.5, ` +
      `f = fract( p ), e = 1.0 / sz, b = ( floor( p ) + 0.5 ) * e; float z = c.z + bias;` +
      `\n    if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || z > 1.0 ) return 1.0;` +
      `\n    return mix( mix( texture2DCompare( m, b, z ), texture2DCompare( m, b + vec2( ` +
      `e.x, 0.0 ), z ), f.x ), mix( texture2DCompare( m, b + vec2( 0.0, e.y ), z ), ` +
      `texture2DCompare( m, b + e, z ), f.x ), f.y ); }\n  ` +
      `float ombV( sampler2D m, vec2 sz, float bias, vec4 c ) { if ( c.x < 0.005 || c.x > ` +
      `0.995 || c.y < 0.005 || c.y > 0.995 || c.z > 1.0 ) return 1.0;\n    ` +
      `vec2 p = c.xy * sz - 0.5, f = fract( p ), e = 1.0 / sz, b = ( floor( p ) + 0.5 ) * ` +
      `e; float z = c.z + bias, s = 0.0; vec4 wx = vec4( 1.0 - f.x, 1.0, 1.0, f.x ), wy = ` +
      `vec4( 1.0 - f.y, 1.0, 1.0, f.y );\n    ` +
      `for ( int i = 0; i < 4; i ++ ) for ( int j = 0; j < 4; j ++ ) s += wx[ i ] * wy[ j ` +
      `] * texture2DCompare( m, b + e * vec2( float( i ) - 1.0, float( j ) - 1.0 ), z );` +
      `\n    return s / 9.0; }\n` +
      `#endif\n` +
      `${P}`,
  );

  const om = (n, f) =>
    `${f}( directionalShadowMap[ ${n} ], directionalLightShadows[ ${n} ].shadowMapSize, ` +
    `directionalLightShadows[ ${n} ].shadowBias, vDirectionalShadowCoord[ ${n} ] )`;

  b = b
    .replace(
      m[0],
      `\n#if NUM_DIR_LIGHT_SHADOWS == 2\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color ` +
        `*= receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ? ` +
        `smoothstep( 0.04, 0.2, dot( geometryNormal, directLight.direction ) ) ` +
        `* ${om(0, 'ombV')} * mix( ${om(1, 'ombM')}, 1.0, smoothstep( 0.8, 1.0, max( abs( ` +
        `vDirectionalShadowCoord[ 1 ].x * 2.0 - 1.0 ), abs( vDirectionalShadowCoord[ 1 ].y * ` +
        `2.0 - 1.0 ) ) ) ) : 1.0;\n#endif\n#else\n${m[0]}\n#endif\n`,
    )
    .replace(k, `\n#if NUM_DIR_LIGHT_SHADOWS != 2 || UNROLLED_LOOP_INDEX != 1\n${k}\n#endif\n`);
  C.lights_fragment_begin = a + b;
  C.fog_fragment =
    `#ifdef USE_FOG\n    ` +
    `vec3 fogC = fogColor; float fogFactor;\n    ` +
    `if ( fogNear < 100.0 && fogFar > 1000.0 ) {\n      ` +
    `fogFactor = 1.0 - exp( - max( vFogDepth - fogNear, 0.0 ) / fogFar * 2.4 );\n      ` +
    `#if ( defined( LAMBERT ) || defined( STANDARD ) ) && NUM_DIR_LIGHTS > 0\n        ` +
    `float ver = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ` +
    `].direction ), 0.0 );\n        ` +
    `fogC += vec3( 0.20, 0.10, -0.02 ) * pow( ver, 5.0 ); fogFactor = min( 1.0, ` +
    `fogFactor * ( 1.0 + 0.5 * pow( ver, 5.0 ) ) );\n      ` +
    `#endif\n    ` +
    `} else fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n    ` +
    `gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );\n  ` +
    `#endif`;
  return true;
})();

// --- Cielo. Le nuvole si disegnano una volta sola in una texture; il sole e il suo alone restano
// calcolati dal vivo.
const CIELO_GLSL =
  `\n  ` +
  `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return ` +
  `fract(p.x*p.y);}\n  ` +
  `float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return ` +
  `mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n  ` +
  `float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);` +
  `p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}\n  ` +
  `vec3 cielo(vec3 q){float ` +
  `y=max(q.y,0.),t=max(dot(q,s),0.),az=max(dot(normalize(q.xz+1e-4),normalize(s.xz)),0.);` +
  `\n    vec3 k=mix(b,m,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.1,.85,y));\n    ` +
  `k=mix(k,c,(1.-smoothstep(0.,.3,y))*(.12+.55*az*az*az));\n    ` +
  `vec2 u=q.xz/(y+.16)*1.1,w=vec2(fb(u*.6+9.),fb(u*.6+3.));float ` +
  `d=fb(u*vec2(1.,1.5)+w*.9),d2=fb(u*vec2(1.,1.5)+w*.9+normalize(s.xz)*.16);\n    ` +
  `float ` +
  `co=smoothstep(.5,.74,d)*smoothstep(.015,.2,y),lu=clamp(.55+(d-d2)*3.4+t*t*.35,0.,1.);` +
  `\n    vec3 nu=mix(mix(m,vec3(.42,.45,.55),.55),mix(vec3(1.),c,.45)*1.02,lu);return ` +
  `mix(k,nu,co*.82);}`;

const uCielo = D => ({
  a: { value: C3(D.sky[0]) },
  m: { value: C3(D.luce.medio) },
  b: { value: C3(D.sky[1]) },
  s: { value: new THREE.Vector3(...D.sun).normalize() },
  c: { value: C3(D.sunC) },
});

const Luce = {
  // texture del cielo: longitudine in orizzontale, altezza (radice) in verticale, colore in radice
  // per non fare gradini
  bozza(D, r, w) {
    const t = new THREE.WebGLRenderTarget(w, w / 4, {
      depthBuffer: false,
      wrapS: THREE.RepeatWrapping,
    });

    const m = new THREE.ShaderMaterial({
      uniforms: uCielo(D),
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 v;uniform vec3 a,m,b,s,c;' +
        CIELO_GLSL +
        ('void main(){float o=(v.x-.5)*6.2831853,y=v.y*v.y,l=sqrt(max(0.,1.-y*y));' +
          'gl_FragColor=vec4(sqrt(clamp(cielo(vec3(cos(o)*l,y,sin(o)*l)),0.,1.))+(h(gl_FragCoord.xy)-.5)/255.,1.);' +
          '}'),
    });

    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    const sc = new THREE.Scene();
    q.frustumCulled = false;
    sc.add(q);
    const o = r.getRenderTarget();
    r.setRenderTarget(t);
    r.render(sc, new THREE.Camera());
    r.setRenderTarget(o);
    q.geometry.dispose();
    m.dispose();
    return t;
  },

  // cupola. forza: quanto è luminosa (la mappa dei riflessi ne vuole di più dello schermo)
  // hdr: con gli effetti finali il cielo passa dal tone mapping come tutto il resto, quindi qui si
  // applica la formula al contrario e i colori restano quelli
  cupola(D, tex, forza = 1, sole = 1, sat = 1, hdr = 0) {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        t: { value: tex.texture },
        f: { value: forza },
        so: { value: sole },
        sa: { value: sat },
        s: { value: new THREE.Vector3(...D.sun).normalize() },
        c: { value: C3(D.sunC) },
      },
      vertexShader:
        'varying vec3 d;void main(){d=position;' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 d;uniform sampler2D t;uniform vec3 s,c;uniform float f,so,sa;void ' +
        'main(){vec3 q=normalize(d);vec3 ' +
        'k=texture2D(t,vec2(atan(q.z,q.x)/6.2831853+.5,sqrt(max(q.y,0.)))).rgb;k*=k;float ' +
        'e=max(dot(q,s),0.);' +
        'k+=c*(smoothstep(.99965,.9998,e)*4.*so+pow(e,420.)*.8+pow(e,40.)*.22+pow(e,7.)*.12);' +
        'k=mix(vec3(dot(k,vec3(.3,.5,.2))),k,sa);gl_FragColor=vec4(k*f,1.);' +
        (hdr
          ? `k=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*clamp(k,0.,.95);` +
            `vec3 A=.983729*k-1.,B=.432951*k-.0245786,C=.238081*k+.000090537;` +
            `k=(-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A);\n      ` +
            `k=max(mat3(1.764741,-.147028,-.036337,-.675778,1.160252,-.162436,-.088963,-.013224,1.198773)*k,0.)*${(0.6 / D.luce.esp).toFixed(5)};` +
            `float so2=smoothstep(.99965,.9998,e);` +
            `gl_FragColor=vec4(k+c*(so2*20.+pow(e,1400.)*5.+pow(e,160.)*.7),so2+pow(e,700.)*.55);`
          : '') +
        '\n#include <colorspace_fragment>\n}',
    });

    const o = new THREE.Mesh(new THREE.SphereGeometry(880 * (D.big || 1), 48, 24), m);
    o.renderOrder = -5;
    return o;
  },

  // riflessi: cielo vero sopra, asfalto e terra della strada sotto, profilo scuro di alberi
  // all'orizzonte
  riflessi(D, tex, r) {
    const L = D.luce;
    const sc = new THREE.Scene();
    const cu = this.cupola(D, tex, L.env, 0, 0.5);

    const B = (g, c, k) => {
      const o = new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({
          color: C3(c).multiplyScalar(k),
          side: THREE.DoubleSide,
          fog: false,
        }),
      );

      sc.add(o);
      return o;
    };

    sc.add(cu);
    const t = B(new THREE.CircleGeometry(870, 40), L.terra, 1.1);
    t.rotation.x = -Math.PI / 2;
    t.position.y = -1.2;
    const a = B(new THREE.PlaneGeometry(400, 13), '#5b5c60', 1.1);
    a.rotation.x = -Math.PI / 2;
    a.position.y = -1.1;
    const o = B(new THREE.CylinderGeometry(60, 60, 7, 40, 1, true), L.bosco, 1);
    o.position.y = 0.6;
    const pm = new THREE.PMREMGenerator(r);
    const e = pm.fromScene(sc, 0.012, 0.1, 2000);
    pm.dispose();
    sc.traverse(o => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    return e;
  },
};

// --- Ombre. Vicina: solo gli scooter, ogni fotogramma, fitta. Mondo: solo ciò che sta fermo,
// ridisegnata ogni pochi metri
class Ombre {
  constructor(scene, dir, col, forza, q) {
    this.dir = dir.clone().normalize();

    const L = (mis, mz, nb) => {
      const l = new THREE.DirectionalLight(col, 0);
      l.castShadow = true;
      l.shadow.mapSize.set(mis, mis);
      Object.assign(l.shadow.camera, {
        left: -mz,
        right: mz,
        top: mz,
        bottom: -mz,
        near: 1,
        far: 190,
      });
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = nb;
      scene.add(l, l.target);
      return l;
    };

    this.v = L([512, 1024, 2048][q], (this.mv = [4.5, 5.5, 6][q]), 0.012);
    this.v.intensity = forza;
    this.w = L([1024, 2048, 4096][q], (this.mw = [40, 62, 80][q]), 0.05);
    this.w.shadow.autoUpdate = false;
    this.w.shadow.needsUpdate = true;
    this.w.shadow.bias = -0.0006;
    this.o = null;
    const up = Math.abs(this.dir.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : _up;
    this.ax = new THREE.Vector3().crossVectors(up, this.dir).normalize();
    this.ay = new THREE.Vector3().crossVectors(this.dir, this.ax);
  }

  // chi proietta in quale mappa: si decide un attimo prima di disegnarla
  lega(mondo, scooter, T, dist) {
    this.taglia(mondo, T, dist);

    // pezzi minuscoli (viti, molle, leve) non disegnano un'ombra visibile
    for (const r of scooter()) {
      r.traverse(m => {
        if (m.isMesh && m.castShadow) {
          if (!m.geometry.boundingSphere) {
            m.geometry.computeBoundingSphere();
          }

          if (m.geometry.boundingSphere.radius < (GFX.q > 1 ? 0.085 : 0.165)) {
            m.castShadow = false;
          }
        }
      });
    }

    const f = (l, m) => {
      const s = l.shadow;
      const u = s.updateMatrices.bind(s);

      s.updateMatrices = (...a) => {
        mondo.visible = m;

        for (const p of this.pro) {
          p.visible = m;
        }

        scooter().forEach((r, i) => (r.visible = !m && this.vis[i]));
        u(...a);
      };
    };

    f(this.v, false);
    f(this.w, true);
    this.mondo = mondo;
    this.sco = scooter;
    this.vis = [];
  }

  // Il mondo a fette lungo la strada. Oggetti ripetuti: dal più lontano al più vicino, così quelli
  // già alle spalle si tolgono abbassando il conteggio, senza riscrivere niente.
  // Le ombre usano copie a fette da 45 m, quelle fuori dalla mappa non si disegnano
  taglia(mondo, T, dist) {
    const a = T.at(0, 0);
    const b = T.at(dist, 0);
    const L = Math.hypot(b.x - a.x, b.z - a.z);
    const ux = (b.x - a.x) / L;
    const uz = (b.z - a.z) / L;
    const cu = T.def.curve;
    this.st = cu ? (x, z) => T.loc(x, z).s : (x, z) => (x - a.x) * ux + (z - a.z) * uz;

    const la = cu
      ? (x, z) => Math.abs(T.loc(x, z).d)
      : (x, z) => Math.abs((z - a.z) * ux - (x - a.x) * uz);

    this.pro = [];
    this.ord = [];
    const M = [];
    mondo.traverse(m => {
      if (m.isMesh && !m.isSkinnedMesh && !m.userData.fetta) {
        M.push(m);
      }
    });

    for (const m of M) {
      if (m.isInstancedMesh) {
        if (m.count < 60) {
          continue;
        }

        const n = m.count;
        const A = m.instanceMatrix.array;
        const C = m.instanceColor?.array;

        const o = [...Array(n).keys()]
          .map(i => [this.st(A[i * 16 + 12], A[i * 16 + 14]), i])
          .sort((p, q) => q[0] - p[0]);

        const A2 = new Float32Array(n * 16);
        const C2 = C && new Float32Array(n * 3);
        o.forEach(([, i], k) => {
          A2.set(A.subarray(i * 16, i * 16 + 16), k * 16);

          if (C) {
            C2.set(C.subarray(i * 3, i * 3 + 3), k * 3);
          }
        });
        A.set(A2);

        if (C) {
          C.set(C2);
        }

        m.instanceMatrix.needsUpdate = true;
        this.ord.push({ m, st: o.map(p => p[0]), n });

        if (m.castShadow) {
          m.castShadow = false;
          const F = {};

          for (let k = 0; k < n; k++) {
            const x = A[k * 16 + 12];
            const z = A[k * 16 + 14];
            const s = o[k][0];

            if (la(x, z) < this.mw + 30 && s > -120 && s < dist + 260) {
              (F[Math.floor(s / 45)] ||= []).push(k);
            }
          }

          for (const f of Object.values(F)) {
            const p = new THREE.InstancedMesh(m.geometry, m.material, f.length);
            f.forEach((k, i) =>
              p.instanceMatrix.array.set(A.subarray(k * 16, k * 16 + 16), i * 16),
            );
            p.castShadow = true;
            p.visible = false;
            p.computeBoundingSphere();
            m.parent.add(p);
            this.pro.push(p);
          }
        }
      } else if (m.castShadow) {
        const g = m.geometry;
        const P = g.attributes.position;
        const I = g.index;
        const n = I ? I.count : P.count;

        if (n < 9000) {
          continue;
        }

        m.updateMatrix();
        const F = {};
        const v = new THREE.Vector3();
        const w = [];

        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(m.matrix);
          const s = this.st(v.x, v.z);
          w.push(
            la(v.x, v.z) < this.mw + 30 && s > -120 && s < dist + 260 ? Math.floor(s / 60) : null,
          );
        }

        for (let i = 0; i < n; i += 3) {
          const k = [0, 1, 2].map(j => (I ? I.getX(i + j) : i + j));
          const s = w[k[0]];

          if (s != null) {
            (F[s] ||= []).push(...k);
          }
        }

        m.castShadow = false;

        for (const f of Object.values(F)) {
          const G = new THREE.BufferGeometry();
          const B = new THREE.Box3();
          G.setAttribute('position', P);
          G.setIndex(f);

          for (const i of f) {
            B.expandByPoint(v.fromBufferAttribute(P, i));
          }

          G.boundingBox = B;
          G.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
          const p = new THREE.Mesh(G, m.material);
          p.position.copy(m.position);
          p.quaternion.copy(m.quaternion);
          p.scale.copy(m.scale);
          p.castShadow = true;
          p.visible = false;
          m.parent.add(p);
          this.pro.push(p);
        }
      }
    }
  }

  // quanti oggetti ripetuti restano davanti alla visuale (tutti, per le riprese che non guardano
  // avanti)
  davanti(P) {
    const s = this.tutti ? -1e9 : this.st(P.x, P.z) - 40;

    for (const o of this.ord) {
      let n = o.m.count;

      while (n > 0 && o.st[n - 1] < s) {
        n--;
      }

      while (n < o.n && o.st[n] >= s) {
        n++;
      }

      o.m.count = n;
    }
  }

  metti(l, x, y, z) {
    l.target.position.set(x, y, z);
    l.position.set(x, y, z).addScaledVector(this.dir, 90);
  }

  prima(P, riv) {
    this.davanti(P);
    const f = Math.cos(P.h);
    const g = Math.sin(P.h);
    const V = riv.filter(b => Math.abs(b.s - P.s) < 5);
    const me = k => (Math.min(P[k], ...V.map(b => b[k])) + Math.max(P[k], ...V.map(b => b[k]))) / 2;
    const k = V.length ? me('s') - P.s : 0.6;
    const l = V.length ? clamp(P.d - me('d'), -3.3, 3.3) : 0;
    this.metti(this.v, P.x + f * k + g * l, P.y + 0.4, P.z + g * k - f * l);

    if (!this.o || Math.hypot(P.x - this.o[0], P.z - this.o[1]) > 7) {
      this.o = [P.x, P.z];
      const a = this.mw * 0.62;
      const p = new THREE.Vector3(P.x + f * a, P.y, P.z + g * a);
      const t = (this.mw * 2) / this.w.shadow.mapSize.x;
      const u = p.dot(this.ax);
      const v = p.dot(this.ay);
      p.addScaledVector(this.ax, Math.round(u / t) * t - u).addScaledVector(
        this.ay,
        Math.round(v / t) * t - v,
      );
      this.metti(this.w, p.x, p.y, p.z);
      this.w.shadow.needsUpdate = true;
    }

    this.vis = this.sco().map(r => r.visible);
  }

  dopo() {
    this.mondo.visible = true;

    for (const p of this.pro) {
      p.visible = false;
    }

    this.sco().forEach((r, i) => (r.visible = this.vis[i]));
  }

  dispose() {
    for (const p of this.pro) {
      p.dispose?.();
    }

    for (const l of [this.v, this.w]) {
      l.shadow.dispose();
      l.dispose();
    }
  }
}

// --- Ombra di contatto: scura sotto le gomme, larga e leggera sotto il corpo. La parte davanti
// sparisce quando la ruota si alza
let CONT = null;

function contatto(b, hdr) {
  if (!CONT) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.35, 'rgba(0,0,0,.62)');
    g.addColorStop(0.7, 'rgba(0,0,0,.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    CONT = {
      t: new THREE.CanvasTexture(c),
      g: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    };
  }

  const M = o => {
    const m = new THREE.Mesh(
      CONT.g,
      new THREE.MeshBasicMaterial({
        map: CONT.t,
        transparent: true,
        depthWrite: false,
        opacity: o,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      }),
    );

    m.renderOrder = 1;
    m.position.y = 0.02;
    b.sc.root.add(m);
    return m;
  };

  const w = b.sc.wb;
  const f = x => (hdr ? 1 - (1 - x) ** 2 : x);
  const c = M(f(0.5));
  const d = M(f(0.85));
  const a = M(f(0.85)); // in luce lineare la stessa ombra vuole più opacità
  c.scale.set(w * 1.75, 1, 0.8);
  d.scale.set(0.5, 1, 0.24);
  a.scale.set(0.5, 1, 0.24);
  d.position.x = -w / 2;
  a.position.x = w / 2;
  return {
    agg() {
      const k = clamp(1 - Math.max(0, b.pitch) * 5, 0, 1);
      a.material.opacity = f(0.85 * k);
      a.scale.set(0.5 + 0.5 * (1 - k), 1, 0.24 + 0.2 * (1 - k));
      c.material.opacity = f(0.32 + 0.18 * k);
      const v = !(b.down > 0);
      d.visible = a.visible = v;
    },

    dispose() {
      for (const m of [c, d, a]) {
        m.removeFromParent();
        m.material.dispose();
      }
    },
  };
}

;
// Effetti finali della gara: la scena si disegna in luce lineare su una texture a mezza precisione
// con antialiasing,
// poi bagliore, sfocatura radiale ai bordi, tone mapping, colore, vignettatura e sRGB, una volta
// sola, nell'ultimo passaggio.
// Nel canale alfa c'è quanto un pixel può brillare: il cielo vale zero, tranne il sole.

const ridotto = () =>
  salvataggio.opt.mosso != null
    ? !!+salvataggio.opt.mosso
    : matchMedia('(prefers-reduced-motion: reduce)').matches;

class Finale {
  static puo(r) {
    return (
      r.capabilities.isWebGL2 &&
      (r.extensions.has('EXT_color_buffer_float') ||
        r.extensions.has('EXT_color_buffer_half_float'))
    );
  }

  constructor(r, q) {
    this.r = r;
    this.n = q > 1 ? 5 : 4;
    const o = { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false };
    this.t = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: 4 });
    this.b = [...Array(this.n)].map(() => new THREE.WebGLRenderTarget(4, 4, o));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.sc = new THREE.Scene();
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
    );
    this.m = new THREE.Mesh(g);
    this.m.frustumCulled = false;
    this.sc.add(this.m);

    const V =
      'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';

    const M = (u, f, x) =>
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: V,
        fragmentShader: 'varying vec2 v;' + f,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        fog: false,
        ...x,
      });

    // solo ciò che supera il bianco, con soglia morbida; ogni lettura pesa meno se è fortissima,
    // così i riflessi piccoli non sfarfallano
    this.luci = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      `uniform sampler2D t;uniform vec2 p;vec4 k(vec2 o){vec4 c=texture2D(t,v+o*p);` +
        `c.rgb=clamp(c.rgb,0.,30.)*clamp(c.a,0.,1.);float ` +
        `l=max(c.r,max(c.g,c.b)),e=clamp(l-1.35,0.,1.3),w=max(l-2.,e*e/2.6)/max(l,1e-4);` +
        `return vec4(c.rgb*w,1.)/(1.+l*w);}\n      ` +
        `void main(){vec4 s=k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.));` +
        `gl_FragColor=vec4(s.rgb/s.a,1.);}`,
    );
    this.giu = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      'uniform sampler2D t;uniform vec2 p;void main(){vec3 s=texture2D(t,v).rgb*4.;' +
        's+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;' +
        'gl_FragColor=vec4(s/8.,1.);}',
    );
    this.su = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      'uniform sampler2D t;uniform vec2 p;void main(){vec2 x=vec2(p.x,0.),y=vec2(0.,p.y);' +
        'vec3 ' +
        's=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+x-y).rgb+texture2D(t,v-x+y).rgb)*2.+texture2D(t,v+x*2.).rgb+texture2D(t,v-x*2.).rgb+texture2D(t,v+y*2.).rgb+texture2D(t,v-y*2.).rgb;' +
        'gl_FragColor=vec4(s/12.*.8,1.);}',
      {
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        blendEquation: THREE.AddEquation,
        transparent: true,
      },
    );
    const N = q > 1 ? 12 : 7;
    this.fine = M(
      {
        t: { value: null },
        g: { value: null },
        fu: { value: new THREE.Vector2(0.5, 0.5) },
        io: { value: new THREE.Vector3(0.5, 0.4, 0.3) },
        asp: { value: 1 },
        mo: { value: 0 },
        bl: { value: 0.2 },
      },
      `uniform sampler2D t,g;uniform vec2 fu;uniform vec3 io;uniform float asp,mo,bl;` +
        `\n      float h(vec2 p){return ` +
        `fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n      ` +
        `void main(){vec2 d=(v-fu)*vec2(asp,1.);float ` +
        `r=length(d/vec2(asp,1.)*vec2(1.85,1.5)),gr=h(gl_FragCoord.xy);vec3 c;\n        ` +
        `float ` +
        `m=mo*smoothstep(.34,1.05,r)*smoothstep(.85,1.7,length((v-io.xy)*vec2(asp,1.))/io.z);` +
        `\n        if(m>.0015){c=vec3(0.);float w=0.;for(int i=0;i<${N};i++){float ` +
        `a=(float(i)+gr)/${N}.,k=1.-a*.45;c+=min(texture2D(t,v-(v-fu)*m*a).rgb,vec3(12.))*k;` +
        `w+=k;}c/=w;}else c=texture2D(t,v).rgb;\n        ` +
        `c+=texture2D(g,v).rgb*bl;\n        ` +
        `gl_FragColor=vec4(c,1.);\n        ` +
        `#include <tonemapping_fragment>\n        ` +
        `c=sqrt(gl_FragColor.rgb);c=mix(c,c*c*(3.-2.*c),.24);float l=dot(c,vec3(.3,.59,.11));` +
        `c=mix(vec3(l),c,1.1);c+=vec3(-.012,.002,.02)*(1.-l)*(1.-l)*smoothstep(0.,.25,l);` +
        `c*=mix(vec3(1.),vec3(1.018,1.004,.972),smoothstep(.35,.95,l));\n        ` +
        `vec2 e=(v-.5)*vec2(mix(1.,asp,.35),1.);c*=1.-.2*smoothstep(.42,1.05,length(e));` +
        `c=max(c,0.);\n        ` +
        `gl_FragColor.rgb=c*c;\n        ` +
        `#include <colorspace_fragment>\n        ` +
        `gl_FragColor.rgb+=(gr-.5)/255.;}`,
      { toneMapped: true },
    );
  }

  misura(w, h) {
    if (w === this.w && h === this.h) {
      return;
    }

    this.w = w;
    this.h = h;
    this.t.setSize(w, h);
    this.b.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))));
  }

  passa(mat, da, a, k) {
    if (da) {
      mat.uniforms.t.value = da.texture;
      mat.uniforms.p.value.set(k / da.width, k / da.height);
    }

    this.m.material = mat;
    this.r.setRenderTarget(a);
    this.r.render(this.sc, this.cam);
  }

  // v: km/h. fuga: punto lontano sulla strada, io: centro dello scooter; attorno a lui niente
  // sfocatura
  disegna(s, c, { v = 0, fuga, io } = {}) {
    const r = this.r;
    const z = r.getDrawingBufferSize(_v2);
    const f = this.fine.uniforms;
    const ac = r.autoClear;
    this.misura(z.x, z.y);
    r.setRenderTarget(this.t);
    r.render(s, c);
    f.asp.value = z.x / z.y;
    f.mo.value = clamp((v - 80) / 110, 0, 1) ** 0.8 * (ridotto() ? 0.045 : 0.17);

    if (fuga) {
      const p = _v3.copy(fuga).project(c);

      if (p.z < 1) {
        f.fu.value.set(clamp(p.x * 0.5 + 0.5, 0.2, 0.8), clamp(p.y * 0.5 + 0.5, 0.25, 0.8));
      }
    }

    if (io) {
      const y = c.position.distanceTo(io);
      const p = _v3.copy(io).project(c);
      f.io.value.set(
        p.x * 0.5 + 0.5,
        p.y * 0.5 + 0.5,
        (1.05 * c.projectionMatrix.elements[5] * 0.5) / Math.max(0.5, y),
      );
    }

    r.autoClear = false;
    const b = this.b;
    const n = this.n;
    this.passa(this.luci, this.t, b[0], 1);

    for (let i = 1; i < n; i++) {
      this.passa(this.giu, b[i - 1], b[i], 1);
    }

    for (let i = n - 1; i > 0; i--) {
      this.passa(this.su, b[i], b[i - 1], 1);
    }

    f.t.value = this.t.texture;
    f.g.value = b[0].texture;
    this.passa(this.fine, null, null);
    r.autoClear = ac;
  }

  dispose() {
    this.t.dispose();

    for (const b of this.b) {
      b.dispose();
    }

    for (const m of [this.luci, this.giu, this.su, this.fine]) {
      m.dispose();
    }

    this.m.geometry.dispose();
  }
}

const _v2 = new THREE.Vector2();
const _v3 = new THREE.Vector3();

// Fari e stop: la stessa forma e gli stessi colori, ma con luce vera. Lo stop si accende quando si
// frena; le frecce restano spente
function accendi(b) {
  const u = { value: 0.5 };
  const L = [];
  let m = null;
  b.sc.root.traverse(o => {
    if (!o.isMesh || !o.material.isMeshBasicMaterial || !o.material.vertexColors) {
      return;
    }

    if (!m) {
      m = o.material.clone();
      m.onBeforeCompile = s => {
        s.uniforms.fre = u;
        s.fragmentShader =
          'uniform float fre;\n' +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            '#include ' +
              '<color_fragment>\nif(vColor.r>.3&&vColor.g<.09)diffuseColor.rgb=vec3(1.,.035,.02)*fre;' +
              'else if(vColor.b>.5)diffuseColor.rgb*=3.2;',
          );
      };
      m.customProgramCacheKey = () => 'luci46';
    }

    L.push([o, o.material]);
    o.material = m;
  });
  return {
    agg() {
      u.value += ((b.brk > 0.08 ? 60 : 4) - u.value) * 0.4;
    },

    dispose() {
      for (const [o, v] of L) {
        o.material = v;
      }

      m?.dispose();
    },
  };
}

;
// Cielo e pulizia della scena.
class Track {
  sky(g) {
    const D = this.def;

    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        a: { value: C3(D.sky[0]) },
        b: { value: C3(D.sky[1]) },
        s: { value: new THREE.Vector3(...D.sun).normalize() },
        c: { value: C3(D.sunC) },
      },
      vertexShader:
        'varying vec3 d;void main(){d=normalize(position);' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 d;uniform vec3 a,b,s,c;float h(vec2 p){return ' +
        'fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 ' +
        'i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return ' +
        'mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void ' +
        'main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 k=mix(b,a,pow(y,.55));vec2 ' +
        'u=q.xz/(y+.12)*1.4;float w=n(u)*.5+n(u*2.1)*.28+n(u*4.3)*.15;' +
        'k=mix(k,mix(vec3(1.),c,.5),smoothstep(.48,.8,w)*smoothstep(.02,.25,y)*.75);float ' +
        't=max(dot(q,s),0.);k+=c*(pow(t,900.)*3.+pow(t,18.)*.28);gl_FragColor=vec4(k,1.);' +
        '\n#include <colorspace_fragment>\n}',
    });

    const s = new THREE.Mesh(new THREE.SphereGeometry(880 * (D.big || 1), 32, 20), m);
    s.renderOrder = -5;
    g.add(s);
  }

  dispose() {
    this.group.removeFromParent();
    this.group.traverse(o => {
      if (o.geometry) {
        o.geometry.dispose();
      }

      if (o.material) {
        for (const m of [].concat(o.material)) {
          for (const t of [m.map, m.normalMap, m.roughnessMap]) {
            t?.dispose();
          }

          m.dispose();
        }
      }
    });
  }
}

const angD = (a, b) => {
  let d = a - b;

  while (d > Math.PI) {
    d -= 2 * Math.PI;
  }

  while (d < -Math.PI) {
    d += 2 * Math.PI;
  }

  return d;
};

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

;
// Lo scooter in gara. La dinamica è in js/drag.js.
class Bike {
  constructor(info, sc) {
    Object.assign(this, {
      info,
      sc,
      x: 0,
      z: 0,
      h: 0,
      v: 0,
      lean: 0,
      lv: 0,
      s: 0,
      d: 0,
      i: 0,
      lap: 0,
      best: 0,
      last: 0,
      t0: 0,
      total: 0,
      done: false,
      down: 0,
      inv: 0,
      rpm: 1900,
      thr: 0,
      brk: 0,
      tuck: 0,
      pitch: 0,
      slip: 0,
      st: 0,
      half: false,
      temp: 55,
      draft: 0,
      kerb: 0,
      grass: 0,
      shake: 0,
    });
  }

  sync(dt) {
    const c = this.sc;
    const r = c.root;
    r.position.set(this.x, 0, this.z);

    if (this.down > 0) {
      const k = Math.min(1, (this.downT - this.down) * 3.2);
      r.rotation.set(0, -this.h - (this.spinY || 0) * Math.min(1, this.downT - this.down), 0);
      c.body.rotation.set(this.downS * 1.42 * k, 0, 0, 'YZX');
      c.body.position.set(-c.wb / 2, 0.12 * k, 0);

      if (c.rider) {
        const t = this.downT - this.down;
        c.rider.position.set(
          -Math.min(2.4, t * 2.6),
          -0.55 * k + Math.max(0, Math.sin(t * 7)) * 0.25 * Math.max(0, 1 - t),
          this.downS * -0.5 * k,
        );
        c.rider.rotation.set(-this.downS * 0.3 * k, 0, t < 1 ? -t * 5 : -5 + 0);
      }

      return;
    }

    if (c.rider) {
      c.rider.position.set(0, 0, 0);
      c.rider.rotation.set(0, 0, 0);
    }

    r.rotation.set(0, -this.h - this.slip, 0);
    c.body.rotation.order = 'YZX';
    c.body.rotation.set(
      this.lean,
      0,
      this.pitch + (this.mus || 0) + this.shake * (Math.random() - 0.5) * 0.02,
    );
    c.body.position.set(
      -c.wb / 2,
      Math.max(0, -this.pitch - (this.mus || 0)) * c.wb * 0.95 + this.shake * Math.random() * 0.015,
      0,
    );
    c.spin(this.v * dt);
    c.pose(this.tuck, this.lean, this.st, this.peso || 0);
  }

  crash(side) {
    if (this.down > 0 || this.inv > 0) {
      return false;
    }

    this.down = this.downT = 2.6;
    this.downS = side || Math.sign(this.lean) || 1;
    this.spinY = this.downS * 2.2;
    this.crashes = (this.crashes || 0) + 1;
    return true;
  }
}

;
// Suono 2 tempi: campioni sintetizzati a più regimi (scoppio, risonanza dell'espansione,
// aspirazione) e missati in tempo reale.
// In alternativa si può caricare una registrazione vera: il gioco ne ricava un ciclo e lo intona
// sui giri.
// Carattere per cilindrata. l: lunghezza di scarico e cassa (più lunga = più cupa), d: durezza
// dello scoppio,
// b e m: spinta su bassi e medi in dB (i medi si sentono anche dal telefono), g: volume, ir:
// irregolarità tra un ciclo e l'altro.
const VOCE = {
  50: { l: 0.72, d: 0.75, b: -4, m: 0, g: 0.66, ir: 0.6 },
  70: { l: 1, d: 1, b: -1, m: 2, g: 0.8, ir: 1 },
  94: { l: 1.22, d: 1.3, b: 0.5, m: 6, g: 0.95, ir: 1.25 },
  100: { l: 1.34, d: 1.45, b: 1.5, m: 7.5, g: 1.03, ir: 1.4 },
  115: { l: 1.55, d: 1.75, b: 3, m: 9.5, g: 1.15, ir: 1.7 },
  125: { l: 1.65, d: 1.8, b: 3.5, m: 10, g: 1.1, ir: 1.4 },
  180: { l: 2, d: 2.1, b: 5, m: 11.5, g: 1.25, ir: 1.6 },
  // 4 tempi. sc: scoppi per giro. Il mono dell'SH ne fa uno ogni due giri, il bicilindrico del TMAX
  // uno per giro
  300: { l: 2.5, d: 1.7, b: 7, m: 7, g: 1.15, ir: 0.8, sc: 0.5 },
  500: { l: 2.7, d: 1.8, b: 7, m: 8, g: 1.2, ir: 0.7, sc: 1 },
  560: { l: 2.9, d: 2, b: 8, m: 9, g: 1.25, ir: 0.65, sc: 1 },
};

const BANDE = [180, 360, 720, 1440, 2880, 5760]; // centri di ottava per la taratura sul suono vero
const voce = () => (part('cil', salvataggio.mount.cil).id === 'orig' ? 50 : classe());

const Snd = {
  cc: 0,
  banchi: {},
  ctx: null,
  vol: 0.7,
  on: [],
  off: [],
  mode: 'synth',
  user: null,
  RP: [2000, 3400, 5200, 7200, 9200, 11200, 13400],

  init() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }

    const C = window.AudioContext || window.webkitAudioContext;

    if (!C) {
      return;
    }

    const c = (this.ctx = new C());
    this.master = c.createGain();
    this.master.gain.value = this.vol;
    const cp = c.createDynamicsCompressor();
    cp.threshold.value = -14;
    cp.ratio.value = 5;
    this.master.connect(cp).connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = n.getChannelData(0);

    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }

    this.noise = n;

    const nz = (type, f, q) => {
      const s = c.createBufferSource();
      s.buffer = n;
      s.loop = true;
      const b = c.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      const g = c.createGain();
      g.gain.value = 0;
      s.connect(b).connect(g).connect(this.master);
      s.start();
      return { g, b };
    };

    this.wind = nz('lowpass', 500, 0.4);
    this.tyre = nz('bandpass', 1150, 5);
    this.rum = nz('lowpass', 130, 1);
    this.fis = nz('bandpass', 6000, 14);
    this.sfi = nz('highpass', 2600, 0.6);
    this.voices = [];
    this.tipo(voce());
    this.loadSaved();
  },

  setVol(v) {
    this.vol = v;

    if (this.master) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
  },

  tipo(cc) {
    // prepara i campioni della cilindrata e li monta sulle voci
    if (!this.ctx || cc === this.cc) {
      return;
    }

    this.cc = cc;
    const k = VOCE[cc];

    const B =
      this.banchi[cc] ||
      (this.banchi[cc] = {
        on: this.RP.map(r => this.render(r, 1, k)),
        off: this.RP.map(r => this.render(r, 0, k)),
      });

    this.on = B.on;
    this.off = B.off;

    for (const V of this.voices) {
      for (const x of [...V.on, ...V.off, V.u]) {
        if (x) {
          x.s.stop();
        }
      }

      V.g.disconnect();
      V.out.disconnect();
    }

    this.voices = [0, 1, 2, 3].map(i => this.voice(i === 0));
  },

  render(rpm, load, k = VOCE[70]) {
    // un secondo circa di motore a regime costante, chiuso su un numero intero di cicli
    const sr = this.ctx.sampleRate;
    const f = (rpm / 60) * (k.sc || 1);
    const cy = Math.max(24, Math.round(f * 0.85));
    const n = Math.round((cy / f) * sr);
    const b = this.ctx.createBuffer(1, n, sr);
    const o = b.getChannelData(0);
    const per = n / cy;
    const D = Math.round(sr * 0.00205 * k.l);
    const D2 = Math.round(sr * 0.00093 * k.l);
    const dl = new Float32Array(D + 1);
    const d2 = new Float32Array(D2 + 1);
    let p = 0;
    let p2 = 0;
    let lp = 0;
    let lp2 = 0;
    let hp = 0;
    let prev = 0;
    let y1 = 0;
    let y2 = 0;
    const amp = new Float32Array(cy);
    const jit = new Float32Array(cy);

    for (let i = 0; i < cy; i++) {
      amp[i] = load
        ? 0.96 + (Math.random() - 0.5) * 0.2 * k.ir
        : Math.random() < 0.45
          ? 0.18 + Math.random() * 0.2
          : 0.75 + Math.random() * 0.4;
      jit[i] = (Math.random() - 0.5) * (load ? 0.012 : 0.05) * k.ir;
    }

    const fr = (2 * Math.PI * (load ? 2350 : 1500)) / Math.pow(k.l, 0.8) / sr;
    const rr = load ? 0.955 : 0.94;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const c = Math.min(cy - 1, (i / per) | 0);
        const ph = i / per - c - jit[c] - 0.02;
        let e = 0;

        if (ph > 0) {
          const t = (ph * per) / sr;
          e = amp[c] * (Math.exp((-t * 1500) / k.l) * 1.5 - Math.exp((-t * 520) / k.l) * 0.75);

          if (ph < 0.35) {
            e += (Math.random() - 0.5) * (load ? 0.34 : 0.12) * amp[c] * Math.exp(-ph * 9);
          }
        }

        const r = dl[p];
        lp += (r - lp) * 0.55;
        let x = e - lp * 0.56;
        dl[p] = x;
        p = (p + 1) % D;
        const q = d2[p2];
        lp2 += (q - lp2) * 0.6;
        let y = x + lp2 * 0.36;
        d2[p2] = y;
        p2 = (p2 + 1) % D2;
        const w = y * 0.35 + 2 * rr * Math.cos(fr) * y1 - rr * rr * y2;
        y2 = y1;
        y1 = w;
        y = y * 0.9 + w * (load ? 0.17 : 0.07);
        hp = 0.992 * (hp + y - prev);
        prev = y;
        o[i] = Math.tanh(hp * (load ? 2.1 : 1.35) * k.d);
      }
    }

    let m = 0;
    let e = 0;

    for (let i = 0; i < n; i++) {
      m = Math.max(m, Math.abs(o[i]));
      e += o[i] * o[i];
    }

    const v = Math.min(0.95 / m, 0.26 / Math.sqrt(e / n));

    for (let i = 0; i < n; i++) {
      o[i] *= v;
    }

    return b;
  },

  voice(main) {
    const c = this.ctx;
    const g = c.createGain();
    const pan = c.createStereoPanner ? c.createStereoPanner() : null;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = main ? 9000 : 4200;
    g.gain.value = 0;
    const lo = c.createBiquadFilter();
    lo.type = 'lowshelf';
    lo.frequency.value = 330;
    const me = c.createBiquadFilter();
    me.type = 'peaking';
    me.frequency.value = main ? 950 : 800;
    me.Q.value = 0.6;
    g.connect(lo).connect(me);

    const eq = BANDE.map(h => {
      const b = c.createBiquadFilter();
      b.type = 'peaking';
      b.frequency.value = h;
      b.Q.value = 1.1;
      return b;
    });

    eq.reduce((a, b) => a.connect(b), me).connect(f);

    if (pan) {
      f.connect(pan);
    }

    const out = pan || f;
    out.connect(this.master);

    const mk = B =>
      B.map(b => {
        const s = c.createBufferSource();
        const q = c.createGain();
        s.buffer = b;
        s.loop = true;
        q.gain.value = 0;
        s.connect(q).connect(g);
        s.start(0, Math.random() * b.duration);
        return { s, q };
      });

    const V = { g, f, lo, me, eq, out, pan, on: mk(this.on), off: mk(this.off), u: null };
    return V;
  },

  drive(V, rpm, load, vol, pan = 0, dop = 1, cc = this.cc) {
    const t = this.ctx.currentTime;
    const T = 0.03;
    const R = this.RP;
    const K = VOCE[cc] || VOCE[70];
    const vera = this.mode === 'user' && this.user;
    V.lo.gain.setTargetAtTime(vera ? 0 : K.b, t, 0.05);
    V.me.gain.setTargetAtTime(vera ? 0 : K.m, t, 0.05);
    const E = !vera && salvataggio.timbro?.[cc];
    V.eq.forEach((b, i) => b.gain.setTargetAtTime(E ? +E[i] || 0 : 0, t, 0.05));
    vol *= vera ? 1 : K.g;
    V.g.gain.setTargetAtTime(vol, t, 0.04);

    if (V.pan) {
      V.pan.pan.setTargetAtTime(clamp(pan, -1, 1), t, 0.05);
    }

    const us = this.mode === 'user' && this.user;

    if (us && !V.u) {
      const s = this.ctx.createBufferSource();
      const q = this.ctx.createGain();
      s.buffer = this.user.buf;
      s.loop = true;
      q.gain.value = 0;
      s.connect(q).connect(V.g);
      s.start();
      V.u = { s, q };
    }

    if (V.u) {
      V.u.q.gain.setTargetAtTime(us ? 0.55 + 0.45 * load : 0, t, T);

      if (us) {
        V.u.s.playbackRate.setTargetAtTime(clamp((rpm * dop) / this.user.rpm, 0.12, 4), t, T);
      }
    }

    for (let i = 0; i < R.length; i++) {
      const a = i ? R[i - 1] : 0;
      const b = R[i];
      const e = i < R.length - 1 ? R[i + 1] : 1e6;
      let w =
        i === 0 && rpm < b
          ? 1
          : rpm <= a || rpm >= e
            ? 0
            : rpm < b
              ? (rpm - a) / (b - a)
              : i === R.length - 1
                ? 1
                : (e - rpm) / (e - b);
      w = us ? 0 : Math.sqrt(w);
      V.on[i].q.gain.setTargetAtTime(w * load, t, T);
      V.off[i].q.gain.setTargetAtTime(w * (1 - load) * 0.6, t, T);
      const r = clamp((rpm * dop) / b, 0.2, 4);
      V.on[i].s.playbackRate.setTargetAtTime(r, t, T);
      V.off[i].s.playbackRate.setTargetAtTime(r, t, T);
    }
  },

  // turbina: fischio che sale con la pressione, sfiato quando si chiude il gas
  turbo(bar, thr) {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;
    const b = clamp(bar, 0, 2);
    this.fis.b.frequency.setTargetAtTime(2600 + b * 4200, t, 0.05);
    this.fis.g.gain.setTargetAtTime(b > 0.03 ? 0.05 + b * 0.22 : 0, t, 0.06);

    if ((this.tb0 || 0) > 0.3 && thr < 0.3 && (this.gt || 0) > 0.5) {
      const g = this.sfi.g.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0.32, t);
      g.exponentialRampToValueAtTime(0.001, t + 0.38);
      g.setValueAtTime(0, t + 0.39);
    }

    this.tb0 = b;
    this.gt = thr;
  },

  silence() {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;

    for (const V of this.voices) {
      V.g.gain.setTargetAtTime(0, t, 0.05);
    }

    for (const n of [this.wind, this.tyre, this.rum, this.fis]) {
      n.g.gain.setTargetAtTime(0, t, 0.05);
    }
  },

  frame(P, bikes, cam) {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;
    this.drive(
      this.voices[0],
      P.rpm * (1 + Math.sin(t * 37) * 0.004),
      clamp(P.thr * 1.2, 0, 1),
      P.down > 0 ? 0.06 : 0.42 + 0.2 * P.thr,
    );
    this.turbo(P.bo || 0, P.thr);
    this.wind.g.gain.setTargetAtTime(Math.min(0.3, (P.v / 40) ** 2 * 0.3), t, 0.1);
    this.wind.b.frequency.setTargetAtTime(300 + P.v * 22, t, 0.1);

    const sq =
      P.down > 0 && P.v > 2
        ? 0.35
        : clamp(
            (Math.abs(P.lean) - 0.7) * 0.5 + P.slide * 1.2 + (P.brk > 0.7 && P.v > 12 ? 0.05 : 0),
            0,
            0.22,
          );

    this.tyre.g.gain.setTargetAtTime(P.v > 5 ? sq : 0, t, 0.06);
    this.rum.g.gain.setTargetAtTime(P.shake * 0.8, t, 0.03);

    const o = bikes
      .filter(b => b !== P && b.v > 0.0)
      .map(b => [Math.hypot(b.x - P.x, b.z - P.z), b])
      .sort((a, b) => a[0] - b[0]);

    for (let i = 1; i < 4; i++) {
      const e = o[i - 1];
      const V = this.voices[i];

      if (!e || e[0] > 70) {
        this.drive(V, 6000, 0, 0);
        continue;
      }

      const [d, b] = e;
      const a = angD(Math.atan2(b.z - P.z, b.x - P.x), P.h);
      const vr = b.v * Math.cos(angD(b.h, Math.atan2(P.z - b.z, P.x - b.x))) + P.v * Math.cos(a);
      this.drive(
        V,
        b.rpm * (1 + i * 0.013),
        b.thr ? 1 : 0,
        0.3 / (1 + d * 0.22),
        Math.sin(a) * 0.8,
        1 + clamp(vr, -30, 30) / 340,
        b.cc,
      );
    }
  },

  beep(f, d = 0.18) {
    if (!this.ctx) {
      return;
    }

    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'square';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + d);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(c.currentTime + d);
  },

  thud(k = 1) {
    if (!this.ctx) {
      return;
    }

    const c = this.ctx;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    f.type = 'lowpass';
    f.frequency.value = 700;
    g.gain.setValueAtTime(0.7 * k, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
    s.connect(f).connect(g).connect(this.master);
    s.start(0, Math.random());
    s.stop(c.currentTime + 0.45);
  },

  // --- registrazione reale
  async load(file) {
    this.init();
    const B = await this.ctx.decodeAudioData(await file.arrayBuffer());
    const sr = B.sampleRate;
    const x = new Float32Array(B.length);

    for (let c = 0; c < B.numberOfChannels; c++) {
      const d = B.getChannelData(c);

      for (let i = 0; i < x.length; i++) {
        x[i] += d[i] / B.numberOfChannels;
      }
    }

    this.src = { x, sr, name: file.name };
    // cerca il tratto più forte e regolare
    const W = Math.round(sr * 0.9);
    let best = [-1, 0, 0];

    for (let s = 0; s + W < x.length && s < sr * 180; s += Math.round(sr * 0.45)) {
      let e = 0;

      for (let i = 0; i < W; i += 9) {
        e += x[s + i] ** 2;
      }

      const p = this.pitch(x, s, sr);
      const q = p.c * Math.sqrt(e / (W / 9));

      if (q > best[0]) {
        best = [q, s, p.f];
      }
    }

    this.cut(best[1] / sr, best[2] * 60 || 9000);
    return this.user;
  },

  pitch(x, s, sr) {
    const n = 2048;
    const dec = Math.max(1, Math.round(sr / 12000));
    const r = sr / dec;
    const y = [];

    for (let i = 0; i < n; i++) {
      y.push(x[s + i * dec] || 0);
    }

    let m = y.reduce((a, b) => a + b) / n;
    let e = 0;

    for (let i = 0; i < n; i++) {
      y[i] -= m;
      e += y[i] ** 2;
    }

    let b = 0;
    let bl = r / 150;
    const lo = Math.floor(r / 255);
    const hi = Math.ceil(r / 55);
    const C = [];

    for (let l = lo; l <= hi; l++) {
      let a = 0;

      for (let i = 0; i < n - l; i++) {
        a += y[i] * y[i + l];
      }

      C[l] = ((a / (e || 1)) * n) / (n - l);

      if (C[l] > b) {
        b = C[l];
        bl = l;
      }
    }

    for (const k of [3, 2]) {
      const l = Math.round(bl / k);

      if (l >= lo && C[l] > b * 0.88) {
        bl = l;
        break;
      }
    }

    return { f: r / bl, c: b };
  },

  cut(at, rpm) {
    const { x, sr, name } = this.src;
    const per = (sr * 60) / rpm;
    const n = Math.round(per * Math.max(20, Math.round((0.8 * sr) / per)));
    const f = Math.round(sr * 0.06);
    const s = clamp(Math.round(at * sr), 0, Math.max(0, x.length - n - f - 1));
    const b = this.ctx.createBuffer(1, n, sr);
    const o = b.getChannelData(0);
    let m = 0;

    for (let i = 0; i < n; i++) {
      let v = x[s + i] || 0;

      if (i < f) {
        const k = i / f;
        v = v * Math.sqrt(k) + (x[s + n + i] || 0) * Math.sqrt(1 - k);
      }

      o[i] = v;
      m = Math.max(m, Math.abs(v));
    }

    for (let i = 0; i < n; i++) {
      o[i] *= 0.85 / (m || 1);
    }

    this.user = { buf: b, rpm, at: s / sr, name, len: x.length / sr };
    this.mode = 'user';

    for (const V of this.voices) {
      if (V.u) {
        V.u.s.stop();
        V.u = null;
      }
    }

    this.save();
  },

  idb() {
    return new Promise((r, j) => {
      const q = indexedDB.open('zip26', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('a');
      q.onsuccess = () => r(q.result);
      q.onerror = j;
    });
  },

  async save() {
    try {
      const d = await this.idb();
      const u = this.user;
      d.transaction('a', 'readwrite')
        .objectStore('a')
        .put(
          { d: u.buf.getChannelData(0).slice(), sr: u.buf.sampleRate, rpm: u.rpm, name: u.name },
          'eng',
        );
    } catch (e) {}
  },

  async loadSaved() {
    try {
      const d = await this.idb();
      const q = d.transaction('a').objectStore('a').get('eng');

      q.onsuccess = () => {
        const v = q.result;

        if (!v || this.user) {
          return;
        }

        const b = this.ctx.createBuffer(1, v.d.length, v.sr);
        b.copyToChannel(v.d, 0);
        this.user = { buf: b, rpm: v.rpm, name: v.name };

        if (salvataggio.opt.snd === 'user') {
          this.mode = 'user';
        }
      };
    } catch (e) {}
  },
};

// Taratura: ascolta un'altra scheda o il microfono, ne misura il timbro per ottave e corregge la
// voce della cilindrata.
// Resta solo la misura (sei numeri), l'audio non viene conservato.
const Tara = {
  puo: () =>
    !!navigator.mediaDevices?.getDisplayMedia &&
    !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),

  mic: () => !!navigator.mediaDevices?.getUserMedia,

  bande(x, s, sr) {
    // energia per ottava su 4096 campioni
    const N = 4096;
    const re = new Float32Array(N);
    const im = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      re[i] = (x[s + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    }

    for (let i = 1, j = 0; i < N; i++) {
      let b = N >> 1;

      for (; j & b; b >>= 1) {
        j ^= b;
      }

      j ^= b;

      if (i < j) {
        const t = re[i];
        re[i] = re[j];
        re[j] = t;
      }
    }

    for (let l = 2; l <= N; l <<= 1) {
      const h = l >> 1;
      const a = (-2 * Math.PI) / l;

      for (let k = 0; k < h; k++) {
        const c = Math.cos(a * k);
        const d = Math.sin(a * k);

        for (let i = k; i < N; i += l) {
          const q = i + h;
          const u = re[q] * c - im[q] * d;
          const v = re[q] * d + im[q] * c;
          re[q] = re[i] - u;
          im[q] = im[i] - v;
          re[i] += u;
          im[i] += v;
        }
      }
    }

    return BANDE.map(f => {
      let e = 0;
      const a = Math.ceil(((f / Math.SQRT2) * N) / sr);
      const b = Math.floor((f * Math.SQRT2 * N) / sr);

      for (let i = a; i <= b; i++) {
        e += re[i] * re[i] + im[i] * im[i];
      }

      return e;
    });
  },

  gioco() {
    // timbro della voce attuale, regime per regime
    const c = Snd.ctx;
    const K = VOCE[Snd.cc];
    const F = new Float32Array(BANDE);
    const m = new Float32Array(6);
    const p = new Float32Array(6);
    const G = BANDE.map(() => 1);

    for (const [t, h, g, q] of [
      ['lowshelf', 330, K.b, 1],
      ['peaking', 950, K.m, 0.6],
    ]) {
      const b = c.createBiquadFilter();
      b.type = t;
      b.frequency.value = h;
      b.gain.value = g;
      b.Q.value = q;
      b.getFrequencyResponse(F, m, p);
      m.forEach((v, i) => (G[i] *= v * v));
    }

    return Snd.on.map(b => {
      const d = b.getChannelData(0);
      const o = BANDE.map(() => 0);

      for (let k = 0; k < 6; k++) {
        this.bande(d, Math.floor((k * (d.length - 4096)) / 6), b.sampleRate).forEach(
          (v, i) => (o[i] += v * G[i]),
        );
      }

      const s = o.reduce((a, b) => a + b);
      return o.map(v => v / s);
    });
  },

  async ascolta(da, cc, dire, sec = 10) {
    Snd.init();

    const st =
      da === 'mic'
        ? await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          })
        : await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: { suppressLocalAudioPlayback: false },
          });

    try {
      if (!st.getAudioTracks().length) {
        throw Error('muto');
      }

      Snd.silence();
      Snd.tipo(cc);
      const c = Snd.ctx;
      const sr = c.sampleRate;
      const s = c.createMediaStreamSource(new MediaStream(st.getAudioTracks()));
      const an = c.createAnalyser();
      an.fftSize = 8192;
      s.connect(an);
      const pz = [];
      const t0 = performance.now();

      while (performance.now() - t0 < sec * 1000) {
        await new Promise(r => setTimeout(r, 110));
        dire(Math.ceil(sec - (performance.now() - t0) / 1000));
        const x = new Float32Array(8192);
        an.getFloatTimeDomainData(x);
        let e = 0;

        for (const v of x) {
          e += v * v;
        }

        pz.push({ x, e: Math.sqrt(e / 8192) });
      }

      s.disconnect();
      const mx = Math.max(...pz.map(p => p.e));

      if (mx < 0.002) {
        throw Error('silenzio');
      }

      const g = this.gioco();
      const R = BANDE.map(() => 0);
      const A = BANDE.map(() => 0);
      const giri = [];
      let n = 0;

      for (const p of pz.filter(p => p.e > mx * 0.35)) {
        const b = this.bande(p.x, 2048, sr);
        const t = b.reduce((a, b) => a + b) || 1;
        const q = Snd.pitch(p.x, 2048, sr);
        const ok = q.c > 0.45;
        b.forEach((v, i) => (R[i] += v / t));
        n++;
        let k = [3, 4, 5];

        if (ok) {
          const r = q.f * 60;
          giri.push(r);
          k = [Snd.RP.reduce((a, v, i) => (Math.abs(v - r) < Math.abs(Snd.RP[a] - r) ? i : a), 0)];
        }

        for (const j of k) {
          g[j].forEach((v, i) => (A[i] += v / k.length));
        }
      }

      let d = R.map((v, i) => 10 * Math.log10((v / n + 1e-5) / (A[i] / n + 1e-5)));
      const w = A.map((v, i) => v / n + R[i] / n);
      const W = w.reduce((a, b) => a + b);
      const md = d.reduce((a, v, i) => a + v * w[i], 0) / W;
      d = d.map(v => +clamp((v - md) * 0.8, -9, 9).toFixed(1));
      giri.sort((a, b) => a - b);
      salvataggio.timbro = { ...salvataggio.timbro, [cc]: d };
      salva();
      return {
        d,
        sicuro: giri.length > n * 0.4,
        da: giri[(giri.length * 0.1) | 0],
        a: giri[(giri.length * 0.9) | 0],
      };
    } finally {
      st.getTracks().forEach(t => t.stop());
    }
  },

  prova(cc) {
    Snd.init();

    if (!Snd.ctx) {
      return;
    }

    Snd.tipo(cc);
    const t0 = performance.now();
    const k = (this.k = Math.random());
    const top = cc >= 300 ? 8800 : cc === 50 ? 9000 : 13200;

    const f = () => {
      if (k !== this.k || gara) {
        return;
      }

      const t = (performance.now() - t0) / 1000;

      if (t > 4) {
        return Snd.silence();
      }

      Snd.drive(
        Snd.voices[0],
        t < 0.4
          ? 2300
          : t < 3
            ? 3000 + (top - 3000) * Math.pow((t - 0.4) / 2.6, 0.8)
            : top - (top - 2000) * (t - 3),
        t > 0.4 && t < 3 ? 1 : 0,
        0.55,
      );
      requestAnimationFrame(f);
    };

    f();
  },
};

;
// Motore grafico, officina 3D, comandi e strumenti.
const isTouch = matchMedia('(pointer:coarse)').matches;

const GFX = {
  q: 1,
  sc: 1,

  init(cv) {
    this.r = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.06;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam = new THREE.PerspectiveCamera(55, 1, 0.12, 1900);
    this.quality(salvataggio.opt.gfx);
    addEventListener('resize', () => this.size());
  },

  // tre livelli: 0 bassa, 1 media, 2 alta. Automatica parte da media e scende a bassa solo se il
  // dispositivo non ce la fa
  quality(q) {
    this.auto = !['bassa', 'media', 'alta'].includes(q);
    this.q = q === 'bassa' ? 0 : q === 'alta' ? 2 : 1;
    this.riparti();
    this.size();
  },

  size() {
    const w = innerWidth;
    const h = innerHeight;
    this.pr = Math.max(0.7, Math.min(devicePixelRatio || 1, [1.25, 2, 2][this.q]) * this.sc);
    this.r.setPixelRatio(this.pr);
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
  },

  // risoluzione dinamica: scende solo se i fotogrammi calano davvero, e se scendere non serve a
  // niente torna nitida
  riparti() {
    this.sc = 1;
    this.m = { n: -20, d: [], f: 0, ok: 0, vani: 0, att: 4, fermo: false };
  },

  passo(dt) {
    const m = this.m;

    if (dt > 0.12 || this.fisso) {
      return;
    }

    if (++m.n <= 0) {
      return;
    }

    m.d.push(dt);

    if (m.n < 40) {
      return;
    }

    const d = m.d.sort((a, b) => a - b);
    const som = n => d.slice(0, n).reduce((a, b) => a + b, 0);
    const f = 36 / som(36);
    const sc = this.sc;
    this.fps = 40 / som(40);
    this.peg = d[39] * 1000;
    m.n = 0;
    m.d = [];

    if (m.fermo) {
      return;
    } // uno scatto isolato non deve abbassare la risoluzione

    if (f < 56.5) {
      if (m.giu) {
        if (f < m.f * 1.04) {
          m.vani++;
        } else {
          m.vani = 0;
        }
      }

      m.giu = 0;
      m.ok = 0;

      if (m.vani > 2) {
        m.fermo = true;

        if (this.auto && f < 36) {
          this.lento = 1;
        }

        this.sc = 1;
      } else if (sc > 0.5) {
        if (m.su) {
          m.att = Math.min(40, m.att * 2);
        }

        this.sc = Math.max(0.5, sc * clamp(Math.sqrt(f / 60), 0.8, 0.94));
        m.giu = 1;
        m.su = 0;
      } else if (this.auto && f < 36) {
        this.lento = 1;
      }
    } else {
      m.giu = 0;

      if (f > 58.5 && sc < 1 && ++m.ok >= m.att) {
        m.ok = 0;
        m.su = 1;
        this.sc = Math.min(1, sc * 1.07);
      }
    }

    m.f = f;

    if (this.sc !== sc) {
      this.size();
      m.n = -6;
    }
  },

  // si chiama all'inizio di ogni gara: se in automatico era troppo lenta, da qui in poi scene più
  // leggere
  gara() {
    if (this.lento && this.auto && this.q > 0) {
      this.q = 0;
    }

    this.lento = 0;
    this.riparti();
    this.size();
  },

  disegna(s, c, eff, p) {
    this.r.info.autoReset = false;
    this.r.info.reset();

    if (eff) {
      eff.disegna(s, c, p);
    } else {
      this.r.render(s, c);
    }

    if (salvataggio.opt.fps && performance.now() > (this.tf || 0)) {
      this.tf = performance.now() + 500;
      const e = document.getElementById('fps');
      const i = this.r.info.render;
      e.hidden = !gara;
      e.textContent =
        `${this.fps ? Math.round(this.fps) : '–'} fps · max ${Math.round(this.peg || 0)} ms ` +
        `· js ${(this.js || 0).toFixed(1).replace('.', ',')} ` +
        `· ${this.pr.toFixed(2).replace('.', ',')}x · ${i.calls} dr ` +
        `· ${Math.round(i.triangles / 1000)}k · ${['bassa', 'media', 'alta'][this.q]}`;
    }
  },
};

class Garage {
  constructor() {
    const s = (this.scene = new THREE.Scene());
    s.background = C3('#8f9aa0');
    s.fog = new THREE.Fog('#8f9aa0', 9, 20);
    this.a = 0.8;
    this.y = 1.2;
    this.dist = 3.5;
    this.auto = true;
    s.add(new THREE.HemisphereLight('#ffffff', '#55606a', 1.7));
    const d = new THREE.DirectionalLight('#fff6e6', 3.1);
    d.position.set(3, 5, 3.5);
    d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024);
    Object.assign(d.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 });
    d.shadow.bias = -0.0006;
    d.shadow.normalBias = 0.02;
    s.add(d);
    const b = new THREE.DirectionalLight('#cfe3ff', 1.5);
    b.position.set(-3, 2.5, -4);
    s.add(b);

    const W = (c, r = 0.8, m = 0) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

    const add = (g, m, x, y, z, ry = 0) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.castShadow = o.receiveShadow = true;
      s.add(o);
      return o;
    };

    const f = add(new THREE.PlaneGeometry(40, 40), W('#65727d', 0.38, 0.1), 0, 0, 0);
    f.rotation.x = -Math.PI / 2;
    f.castShadow = false;

    for (const z of [-1.5, 1.5]) {
      const l = add(new THREE.PlaneGeometry(40, 0.1), W('#f2c200', 0.6), 0, 0.003, z);
      l.rotation.x = -Math.PI / 2;
      l.castShadow = false;
    }

    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const x = Math.cos(a) * 6.5;
      const z = Math.sin(a) * 6.5;

      const g = (gm, m, dx, y, dz = 0) =>
        add(
          gm,
          m,
          x - Math.sin(a) * dx - Math.cos(a) * dz,
          y,
          z + Math.cos(a) * dx - Math.sin(a) * dz,
          -a + Math.PI / 2,
        );

      g(new THREE.BoxGeometry(13, 4.4, 0.2), W('#c9d0d3'), 0, 2.2);
      g(new THREE.BoxGeometry(13, 0.35, 0.24), W('#d3151d'), 0, 3.1);
      g(new THREE.BoxGeometry(1.1, 1.5, 0.6), W('#1f6b3c', 0.5), -3.2, 0.75, 0.5);
      g(new THREE.BoxGeometry(1.3, 0.95, 0.6), W('#d3151d', 0.45), -1.7, 0.48, 0.5);

      for (let i = 0; i < 4; i++) {
        g(
          new THREE.BoxGeometry(1.2, 0.02, 0.02),
          W('#e8e8e8', 0.3, 0.6),
          -1.7,
          0.22 + i * 0.21,
          0.81,
        );
      }

      g(new THREE.BoxGeometry(2.4, 0.08, 0.75), W('#9b7a50'), 1.6, 0.9, 0.5);

      for (const q of [-1, 1]) {
        g(new THREE.BoxGeometry(0.08, 0.9, 0.6), W('#33373b'), 1.6 + q * 1.1, 0.45, 0.5);
      }

      g(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 20), W('#2a55a8', 0.5), 3.9, 0.4, 0.5);

      for (let i = 0; i < 5; i++) {
        g(new THREE.TorusGeometry(0.17, 0.06, 8, 20), W('#151515'), 0.7 + i * 0.42, 1.95, 0.2);
      }
    }

    // cavalletto rosso da box
    const st = new Geo();
    const R = '#c0121a';

    for (const z of [-0.17, 0.17]) {
      rod(st, [-0.12, 0.1, z], [-0.02, 0.33, z * 0.6], 0.013, R);
      rod(st, [0.16, 0.1, z], [0.05, 0.33, z * 0.6], 0.013, R);
      st.add(cyl(0.045, 0.045, 0.04, 16), '#ecebe6', M(0.17, 0.045, z * 1.15, Math.PI / 2));
    }

    rod(st, [-0.12, 0.1, -0.17], [-0.12, 0.1, 0.17], 0.013, R);
    rod(st, [0.16, 0.1, -0.17], [0.16, 0.1, 0.17], 0.013, R);
    rod(st, [-0.02, 0.33, -0.1], [0.05, 0.33, 0.1], 0.013, R);
    const m = new THREE.Mesh(st.build(), mats().solid);
    m.castShadow = true;
    s.add(m);
    this.sc = new Scooter(aspettoPilota(), { tex: 2048 });
    this.sc.body.position.set(-this.sc.wb / 2, 0.06, 0);
    s.add(this.sc.root);
    const env = new THREE.Scene();
    env.add(new THREE.HemisphereLight('#fff', '#667', 3));

    const bx = (c, x, y, z, sx, sy, sz) => {
      const o = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        new THREE.MeshBasicMaterial({ color: c }),
      );

      o.position.set(x, y, z);
      env.add(o);
    };

    env.background = C3('#8a949b');
    bx('#ffffff', 0, 6, 0, 6, 0.1, 2);
    bx('#ffffff', 6, 3, 0, 0.1, 3, 4);
    bx('#dfe9ff', -6, 3, 2, 0.1, 3, 4);
    bx('#4a5258', 0, -3, 0, 20, 0.1, 20);
    const pm = new THREE.PMREMGenerator(GFX.r);
    s.environment = this.env = pm.fromScene(env, 0.03).texture;
    pm.dispose();
  }

  refresh() {
    this.sc.build(aspettoPilota());
    this.sc.body.position.x = -this.sc.wb / 2;
  }

  frame(dt) {
    if (this.auto && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      this.a += dt * 0.14;
    }

    const c = GFX.cam;
    const w = innerWidth;
    const h = innerHeight;
    const p = document.querySelector('.panel');
    const r = p && p.getBoundingClientRect();
    let ox = 0;
    let oy = 0;
    let k = 1;

    if (r && r.width) {
      if (r.width < w * 0.8) {
        ox = (-r.right / 2) * (r.right < w * 0.75 ? 1 : 0.96);
        k = clamp((w - r.right) / h / 1.05, 0.45, 1);
      } else {
        oy = (h - r.top) / 2;
        k = clamp((r.top / h) * 1.25 * Math.min(1.2, 1), 0.35, 1);
      }
    }

    const z = ox ? 1 / k : Math.max(1 / k, ((0.78 * h) / w) * Math.min(1, 1));
    const D = this.dist;
    c.fov = Math.min(88, (2 * Math.atan(Math.tan(0.28) * z) * 180) / Math.PI);
    c.position.set(Math.cos(this.a) * D, this.y, Math.sin(this.a) * D);
    c.lookAt(0, 0.58, 0);
    c.setViewOffset(w, h, ox, oy, w, h);
    c.updateProjectionMatrix();
    GFX.disegna(this.scene, c);
  }
}

const fmt = t => {
  if (!t || !isFinite(t)) {
    return '–';
  }

  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return (m ? m + ':' : '') + (m && s < 10 ? '0' : '') + s.toFixed(3).replace('.', ',');
};

const Input = {
  k: {},
  t: { s: 0, g: 0, b: 0, p: 0 },
  s: 0,

  init() {
    const map = {
      ArrowLeft: 'l',
      KeyA: 'l',
      ArrowRight: 'r',
      KeyD: 'r',
      ArrowUp: 'g',
      KeyW: 'g',
      ArrowDown: 'b',
      KeyS: 'b',
      Space: 'b',
      KeyQ: 'i',
      KeyE: 'a',
    };

    addEventListener('keydown', e => {
      const tg = e.target.tagName;

      if (/INPUT|SELECT|TEXTAREA/.test(tg)) {
        return;
      }

      if (!gara) {
        return;
      }

      if (map[e.code]) {
        this.k[map[e.code]] = 1;
        e.preventDefault();
      }

      if (e.repeat) {
        return;
      }

      if (e.code === 'KeyC') {
        this.cam();
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        UI.pause();
      }
    });
    addEventListener('keyup', e => {
      if (map[e.code]) {
        this.k[map[e.code]] = 0;
      }
    });
    addEventListener('blur', () => {
      this.k = {};
    });
    const pad = document.getElementById('steer');
    const nub = pad.firstElementChild;

    const mv = e => {
      const r = pad.getBoundingClientRect();
      const x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      this.t.s = Math.sign(x) * Math.pow(Math.abs(x), 1.25);
      const y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      const q = Math.max(0, Math.abs(y) - 0.25) / 0.75;
      this.t.p = -Math.sign(y) * q;
      nub.style.transform = `translate(${x * r.width * 0.36}px,${y * r.height * 0.24}px)`;
    };

    pad.addEventListener('pointerdown', e => {
      pad.setPointerCapture(e.pointerId);
      mv(e);
    });
    pad.addEventListener('pointermove', e => {
      if (e.pressure > 0 || e.buttons) {
        mv(e);
      }
    });

    for (const n of ['pointerup', 'pointercancel']) {
      pad.addEventListener(n, () => {
        this.t.s = this.t.p = 0;
        nub.style.transform = '';
      });
    }

    for (const [id, k] of [
      ['gas', 'g'],
      ['brake', 'b'],
    ]) {
      const b = document.getElementById(id);
      b.addEventListener('pointerdown', e => {
        b.setPointerCapture(e.pointerId);
        this.t[k] = 1;
      });

      for (const n of ['pointerup', 'pointercancel']) {
        b.addEventListener(n, () => (this.t[k] = 0));
      }
    }
  },

  cam() {
    gara.cm = (gara.cm + 1) % 3;
    salvataggio.opt.cam = gara.cm;
    salva();
  },

  read() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    let s = (this.k.r ? 1 : 0) - (this.k.l ? 1 : 0);
    let g = this.k.g ? 1 : 0;
    let b = this.k.b ? 1 : 0;
    const gp = [...(navigator.getGamepads?.() || [])].find(Boolean);
    // rampa della tastiera: tocchi brevi = piccole correzioni
    this.s += clamp(s - this.s, -dt * (s ? 4.2 : 7), dt * (s ? 4.2 : 7));
    let st = this.s;

    if (this.t.s) {
      st = this.t.s;
    }

    let p = this.t.p || (this.k.a ? 1 : 0) - (this.k.i ? 1 : 0);
    g = Math.max(g, this.t.g);
    b = Math.max(b, this.t.b);

    if (gp) {
      const a = gp.axes[0] || 0;
      const y = gp.axes[1] || 0;

      if (Math.abs(y) > 0.2) {
        p = (-Math.sign(y) * (Math.abs(y) - 0.2)) / 0.8;
      }

      if (Math.abs(a) > 0.09) {
        st = Math.sign(a) * Math.pow((Math.abs(a) - 0.09) / 0.91, 1.35);
      }

      g = Math.max(g, gp.buttons[7]?.value || 0, gp.buttons[0]?.pressed ? 1 : 0);
      b = Math.max(b, gp.buttons[6]?.value || 0, gp.buttons[1]?.pressed ? 1 : 0);
      const c = gp.buttons[3]?.pressed;
      const q = gp.buttons[9]?.pressed;

      if (c && !this.gc) {
        this.cam();
      }

      if (q && !this.gp) {
        UI.pause();
      }

      this.gc = c;
      this.gp = q;
    }

    return { steer: st, thr: g, brk: b, peso: clamp(p, -1, 1) };
  },
};

const HUD = {
  el: id => document.getElementById(id),

  start(r) {
    this.r = r;
    document.body.classList.add('racing');
    const T = r.T;
    const c = this.el('map');
    const D = 2;
    let a = 1e9;
    let b = -1e9;
    let e = 1e9;
    let f = -1e9;

    for (let i = 0; i < T.N; i++) {
      a = Math.min(a, T.x[i]);
      b = Math.max(b, T.x[i]);
      e = Math.min(e, T.z[i]);
      f = Math.max(f, T.z[i]);
    }

    const k = Math.min(132 / (b - a), 84 / (f - e));
    c.width = 150 * D;
    c.height = 100 * D;
    this.m = { k: k * D, x: 75 * D - ((a + b) / 2) * k * D, z: 50 * D - ((e + f) / 2) * k * D };
    this.el('msgs').textContent = '';
    this.n = 0;
    this.el('laps').textContent = '';
    this.el('leds').innerHTML = Array.from(
      { length: 28 },
      (_, i) => `<i class="${i > 23 ? 'r' : i > 18 ? 'y' : ''}"></i>`,
    ).join('');
    this.leds = [...this.el('leds').children];
    this.el('peak').style.left =
      clamp(((r.c.shift / 1000 - (r.c.t4 ? 2 : 6)) / 9) * 100, 0, 100) + '%';
    document
      .querySelectorAll('#dash .scale span')
      .forEach((e, i) => (e.textContent = i + (r.c.t4 ? 2 : 6)));
  },

  stop() {
    document.body.classList.remove('racing');
  },

  msg(t, k) {
    const d = document.createElement('p');
    d.textContent = t;
    d.className = k;
    const m = this.el('msgs');
    m.append(d);

    while (m.children.length > 2) {
      m.firstChild.remove();
    }

    setTimeout(() => d.remove(), 2600);
  },
};

const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

;
// Stanze online fuori da Claude: collegamento diretto fra i browser (WebRTC, libreria PeerJS).
// Chi crea la stanza fa da ripetitore. Stesso contratto delle stanze di Claude, usato da net.js.
const WEB = !window.claude && !/claude/.test(location.hostname);

const P2P = {
  opt: null, // solo per le prove: configurazione al posto di quella vera

  // STUN trova l'indirizzo pubblico. TURN è un ripetitore, per le reti che non si parlano
  // direttamente (spesso i dati del telefono).
  // Il ripetitore è ExpressTURN, piano gratuito: nome e chiave sono per forza pubblici, se vengono
  // abusati si cambiano qui. I dati passano cifrati
  async reti() {
    const T = 'turn:free.expressturn.com:3478';
    return {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
          {
            urls: [T + '?transport=udp', T + '?transport=tcp'],
            username: '000000002113592205',
            credential: 'E4qUiKQuGMWSzGN7aRh/b+cMX4c=',
          },
        ],
        sdpSemantics: 'unified-plan',
      },
    };
  },

  // prova su questo telefono: server delle stanze, collegamento diretto, ripetitore
  async prova() {
    const R = { server: false, diretto: false, ponte: false };

    if (!window.RTCPeerConnection) {
      return R;
    }

    const o = this.opt || (await this.reti());

    const s = fetch('https://0.peerjs.com/peerjs/id?ts=' + Date.now(), {
      signal: AbortSignal.timeout?.(8000),
    }).then(
      r => {
        R.server = r.ok;
      },
      () => {},
    );

    const c = new RTCPeerConnection(o.config);
    await Promise.all([
      s,
      new Promise(ok => {
        const t = setTimeout(ok, 9000);

        const fine = () => {
          clearTimeout(t);
          ok();
        };

        c.onicecandidate = e => {
          if (!e.candidate) {
            return fine();
          }

          const k = / typ (\w+)/.exec(e.candidate.candidate)?.[1];

          if (k === 'srflx') {
            R.diretto = true;
          }

          if (k === 'relay') {
            R.ponte = true;
          }

          if (R.diretto && R.ponte) {
            fine();
          }
        };
        c.onicecandidateerror = e => {
          if (/^turn/.test(e.url || '')) {
            R.err = e.errorCode;
          }
        };
        c.createDataChannel('x');
        c.createOffer()
          .then(d => c.setLocalDescription(d))
          .catch(fine);
      }),
    ]);
    c.close();
    return R;
  },

  max: 12,
  attesa: 45000,
  // attesa: per quanto si aspetta chi sparisce (telefono su un'altra app, rete che cambia)
  dice: null,

  lib() {
    return window.Peer
      ? Promise.resolve()
      : this.l ||
          (this.l = new Promise((ok, no) => {
            const s = document.createElement('script');
            s.src = 'lib/peerjs.min.js';
            s.onload = ok;
            s.onerror = () => {
              this.l = null;
              no(Error('rete'));
            };
            document.head.append(s);
          }));
  },

  err(t) {
    const e = Error(t);
    e.msg = t;
    return e;
  },

  // Nella stanza si entra solo con la stessa versione del gioco (VERSIONE_GIOCO la scrive
  // strumenti/pacchetto.js). Senza numero è una versione fino alla 58, che non lo dichiarava
  altraVersione(versione) {
    const obsoleta = versione > VERSIONE_GIOCO;
    const e = this.err(
      obsoleta
        ? 'La tua versione del gioco è obsoleta: riavvialo per aggiornarlo.'
        : 'Chi ha creato la stanza ha una versione obsoleta del gioco: deve riavviarlo e creare ' +
            'un’altra stanza.',
    );
    e.obsoleta = obsoleta;
    return e;
  },

  async join(name, host) {
    this.ferma?.();
    await this.lib();
    const opt = this.opt || (await this.reti());
    const HID = 'trofeozip26-' + name;
    const VIA = this.attesa;
    const dice = t => this.dice?.(t);
    const data = new Map();
    const conns = new Map();
    let peer = null;
    let me = null;
    let cb = null;
    let lost = null;
    let open = true;
    let up = null;
    let timer = 0;
    let mine = false;
    let seen = Date.now();
    let dentro = false;
    let perso = 0;
    let motivo = '';
    let riprova = 0;
    let ok_;
    let no_;

    const small = d =>
      d && typeof d === 'object' && !Array.isArray(d) && JSON.stringify(d).length < 4096;

    const fire = () => {
      if (cb && open) {
        cb({
          peers: [...data].map(([id, d]) => ({
            peer: id,
            isMe: id === me,
            sameTab: id === me,
            kind: 'viewer',
            presence: d,
          })),
        });
      }
    };

    const saluta = () => {
      try {
        if (host) {
          for (const o of conns.values()) {
            o.c?.send({ bye: 1 });
          }
        } else if (up?.open) {
          up.send({ bye: 1 });
        }
      } catch (e) {}
    };

    const close = (k = 0) => {
      if (!open) {
        return;
      }

      open = false;
      clearInterval(timer);
      clearTimeout(riprova);
      removeEventListener('pagehide', via);
      removeEventListener('online', torna);
      document.removeEventListener('visibilitychange', vista);
      const p = peer;

      if (k) {
        setTimeout(() => p?.destroy(), k);
      } else {
        p?.destroy();
      }
    };

    // chi entra: la stanza ha un'altra versione, si esce subito
    const rifiuta = versione => {
      const e = this.altraVersione(versione);
      saluta();
      close(300);

      if (dentro) {
        dice(e.msg);
        lost?.();
      } else {
        no_(e);
      }
    };

    // Chi crea la stanza: fuori chi ha un'altra versione. Dalla 59 basta il numero, il messaggio lo
    // scrive il gioco di chi entra. Fino alla 58 non lo conosce: glielo si fa leggere come messaggio
    // in chat e poi lo si scollega. Non entra mai fra i piloti
    const respingi = c => {
      if (c.metadata?.versione) {
        c.send({ versione: VERSIONE_GIOCO });
        setTimeout(() => c.close(), 800);
        return;
      }

      const { k, lk, ho, vg } = data.get(me) || {};
      const ch = [
        [
          Date.now(),
          'La tua versione del gioco è obsoleta: chiudilo e riaprilo per aggiornarlo, poi rientra.',
        ],
      ];
      c.send({ u: [[me, { k, lk, ho, vg, ch }]], x: [] });
      setTimeout(() => {
        if (c.open) {
          c.send({ bye: 1 });
          setTimeout(() => c.close(), 800);
        }
      }, 6000);
    };

    const via = () => {
      saluta();
      close();
    };

    const fail = () => {
      if (!open) {
        return;
      }

      close();

      if (lost) {
        lost();
      }
    };

    const drop = id => {
      const c = conns.get(id);

      if (!c) {
        return;
      }

      conns.delete(id);
      data.delete(id);

      for (const o of conns.values()) {
        o.dirty.delete(id);
        o.gone.push(id);
      }

      try {
        c.c?.close();
      } catch (e) {}

      fire();
    };

    const mark = id => {
      for (const [k, o] of conns) {
        if (k !== id) {
          o.dirty.add(id);
        }
      }
    };

    // il server di collegamento: se cade ci si ripresenta con lo stesso nome, così la stanza resta
    // raggiungibile
    const server = () => {
      if (!open || !peer || peer.destroyed || !peer.disconnected) {
        return;
      }

      try {
        peer.reconnect();
      } catch (e) {}
    };

    const torna = () => {
      if (!open || !peer || peer.destroyed) {
        return;
      }

      if (!peer.disconnected) {
        peer.disconnect();
      }

      server();
    };

    let nas = 0;

    const vista = () => {
      if (document.hidden) {
        nas = Date.now();
      } else if (nas && Date.now() - nas > 4000) {
        torna();
      }
    }; // al ritorno il vecchio collegamento può essere morto senza dirlo

    addEventListener('pagehide', via);
    addEventListener('online', torna);
    document.addEventListener('visibilitychange', vista);
    const T1 = Date.now() + VIA;

    const poi = (f, ms) => {
      clearTimeout(riprova);
      riprova = setTimeout(() => {
        if (open) {
          f();
        }
      }, ms);
    };

    const arreso = () =>
      this.err(
        motivo === 'rete'
          ? 'La stanza c’è, ma le vostre due reti non si collegano. Premete tutti e due “Prova ' +
              'la connessione” qui sotto. Intanto provate con lo stesso Wi-Fi.'
          : motivo === 'muta'
            ? 'La stanza c’è, ma chi l’ha creata non risponde: deve avere il gioco aperto in primo ' +
              'piano.'
            : motivo === 'server'
              ? 'Il server di collegamento non risponde. Riprova tra poco.'
              : 'Nessuna stanza con questo codice. Controlla il codice: chi l’ha creata deve tenere ' +
                'il gioco aperto.',
      );

    // chi entra: si riprova finché la stanza risponde o scade il tempo. Vale anche per rientrare
    // dopo una caduta
    const collega = () => {
      if (host || !open) {
        return;
      }

      const lim = dentro ? perso + VIA : motivo === 'assente' ? T1 - 15000 : T1;

      if (Date.now() > lim) {
        if (dentro) {
          fail();
        } else {
          no_(arreso());
        }

        return;
      }

      if (peer.destroyed) {
        return dentro ? fail() : nuovo();
      }

      if (peer.disconnected) {
        server();
        return poi(collega, 1500);
      }

      const c = peer.connect(HID, {
        serialization: 'json',
        reliable: true,
        metadata: { versione: VERSIONE_GIOCO },
      });

      if (!c) {
        return poi(collega, 1500);
      }

      const vecchio = up;
      up = c;

      try {
        vecchio?.close();
      } catch (e) {}

      const cade = () => {
        if (up !== c || !open) {
          return;
        }

        up = null;

        if (dentro && !perso) {
          perso = Date.now();
          dice('Collegamento perso, mi ricollego…');
        }

        poi(collega, 1500);
      };

      poi(
        () => {
          if (c.open) {
            return;
          }

          motivo = c.peerConnection?.remoteDescription ? 'rete' : 'muta';
          dice('La stanza non risponde ancora, riprovo…');
          cade();
        },
        dentro ? 9000 : 14000,
      );
      c.on('open', () => {
        if (up !== c) {
          return;
        }

        clearTimeout(riprova);
        seen = Date.now();
        c.send({ d: data.get(me) });
      });
      let verificata = false;
      c.on('data', m => {
        if (up !== c || !open) {
          return;
        }

        seen = Date.now();

        if (!m || typeof m !== 'object') {
          return;
        }

        if (m.full) {
          no_(this.err('La stanza è piena: si corre al massimo in dodici.'));
          return;
        }

        if (m.bye) {
          return fail();
        }

        // la stanza dichiara la versione nel primo messaggio; se manca è fino alla 58
        if (!verificata) {
          if (m.versione !== VERSIONE_GIOCO) {
            return rifiuta(+m.versione || 0);
          }

          verificata = true;
          return;
        }

        for (const x of Array.isArray(m.x) ? m.x : []) {
          if (x !== me) {
            data.delete(x);
          }
        }

        for (const e of Array.isArray(m.u) ? m.u : []) {
          if (
            Array.isArray(e) &&
            typeof e[0] === 'string' &&
            e[0] !== me &&
            small(e[1]) &&
            (data.has(e[0]) || data.size < this.max)
          ) {
            data.set(e[0], e[1]);
          }
        }

        if (perso) {
          perso = 0;
          dice('Di nuovo in stanza');
        }

        dentro = true;
        ok_();
        fire();
      });
      c.on('close', cade);
      c.on('error', cade);
    };

    const nuovo = () => {
      const p = (peer = host ? new Peer(HID, opt) : new Peer(opt));
      p.on('error', e => {
        if (peer !== p || !open) {
          return;
        }

        const t = e.type;

        if (t === 'browser-incompatible') {
          return no_(this.err('Questo browser non permette il gioco online.'));
        }

        if (t === 'peer-unavailable') {
          motivo = 'assente';
          up = null;

          if (!dentro) {
            dice('Cerco la stanza. Chi l’ha creata deve avere il gioco aperto…');
          }

          return poi(collega, 2500);
        }

        if (me) {
          return;
        } // già presentato al server: ci pensa 'disconnected'

        if (t === 'unavailable-id') {
          return no_(this.err('Codice già in uso. Crea un’altra stanza.'));
        }

        motivo = 'server';

        if (Date.now() > T1 - VIA + 15000) {
          no_(arreso());
        } else {
          poi(nuovo, 2000);
        }
      });
      p.on('disconnected', () => {
        if (peer === p && open && !p.destroyed) {
          setTimeout(server, 1500);
        }
      });
      p.on('open', id => {
        if (peer !== p || me === id) {
          return;
        }

        data.delete(me);
        me = id;
        data.set(me, {});

        if (motivo === 'server') {
          motivo = '';
        }

        if (host) {
          dentro = true;
          ok_();
        } else {
          collega();
        }
      });

      if (host) {
        p.on('connection', c => {
          c.on('open', () => {
            if (c.metadata?.versione !== VERSIONE_GIOCO) {
              return respingi(c);
            }

            const v = conns.get(c.peer);

            if (!v && conns.size >= this.max - 1) {
              c.send({ full: 1 });
              setTimeout(() => c.close(), 800);
              return;
            }

            c.send({ versione: VERSIONE_GIOCO });
            conns.set(c.peer, {
              c,
              dirty: new Set(data.keys()),
              gone: v ? v.gone : [],
              seen: Date.now(),
            });

            try {
              if (v?.c) {
                v.c.close();
              }
            } catch (e) {}
          });
          c.on('data', m => {
            const o = conns.get(c.peer);

            if (!o || o.c !== c || !m) {
              return;
            }

            o.seen = Date.now();

            if (m.bye) {
              return drop(c.peer);
            }

            if (small(m.d)) {
              data.set(c.peer, m.d);
              mark(c.peer);
              fire();
            }
          });
          // caduto, non uscito: gli si tiene il posto finché torna
          c.on('close', () => {
            const o = conns.get(c.peer);

            if (o?.c === c) {
              o.c = null;
            }
          });
        });
      }
    };

    try {
      await new Promise((ok, no) => {
        ok_ = ok;
        no_ = no;
        this.ferma = () => no(this.err(''));
        nuovo();
      });
    } catch (e) {
      close();
      throw e;
    }

    let beat = 0;
    let giro = Date.now();
    timer = setInterval(() => {
      const now = Date.now();
      const b = now - beat > 2500;

      if (b) {
        beat = now;
      }

      // pagina rimasta ferma: il silenzio era mio, si riparte a contare da adesso
      if (now - giro > 3000) {
        seen = now;

        for (const o of conns.values()) {
          o.seen = now;
        }

        if (perso) {
          perso = now;
        }

        torna();
      }

      giro = now;

      if (host) {
        for (const [id, o] of conns) {
          if (now - o.seen > VIA) {
            drop(id);
            continue;
          }

          if (!o.c?.open || (o.c.dataChannel?.bufferedAmount || 0) > 60000) {
            continue;
          }

          if (o.dirty.size || o.gone.length || b) {
            const m = {
              u: [...o.dirty].filter(k => data.has(k)).map(k => [k, data.get(k)]),
              x: o.gone,
            };

            o.dirty.clear();
            o.gone = [];

            try {
              o.c.send(m);
            } catch (e) {}
          }
        }
      } else if (!perso) {
        if (now - seen > 12000) {
          perso = now;
          dice('Collegamento perso, mi ricollego…');
          collega();
        } else if ((mine || b) && up?.open) {
          mine = false;
          up.send({ d: data.get(me) });
        }
      }
    }, 60);
    return {
      presence: async d => {
        const n = { ...data.get(me), ...d };

        if (!small(n)) {
          throw Error('grande');
        }

        data.set(me, n);
        mine = true;

        if (host) {
          mark(me);
        }

        setTimeout(fire, 0);
      },

      onPeers: (f, e) => {
        cb = f;
        lost = e;
        setTimeout(fire, 0);

        return () => {
          cb = lost = null;
        };
      },

      leave: async () => {
        saluta();
        close(300);
      },
    };
  },
};

;
// Stanze online: ogni pagina simula il proprio scooter e ne trasmette lo stato assoluto.
// Sfide di un turno: in due l'ultimo rimasto passa da solo, in tre si divide in gruppi da tre e da
// due, così corrono tutti
const dividiInBatterie = (piloti, perGara) => {
  const quanti = piloti.length;
  const gare = Math.ceil(quanti / perGara);
  const gruppi = [];
  let primo = 0;

  for (let numero = 0; numero < gare; numero++) {
    const posti = perGara === 2 ? 2 : Math.floor(quanti / gare) + (numero < quanti % gare ? 1 : 0);
    gruppi.push(piloti.slice(primo, primo + posti));
    primo += posti;
  }

  return gruppi;
};

// Campi trasmessi nella stanza. Restano brevi perché li leggono anche gli altri browser: cambiarli
// rompe l'online con chi ha un'altra versione.
//   k nome, lk aspetto (te team, zv zavorra), ho quando è nata la stanza, vg versione delle regole
//   rid gara in corso, tk tipo, st strada, ds distanza, rd turno, nc piloti per gara, gr iscritti
//   bt posta chiesta, bg posta della gara, pk posta accettata, pr gara a cui vale, fo chiudi il turno
//   bo Boss, bf firma del Boss, tp punti dei team, ch chat, cf scooter dichiarato
//   rr gara a cui si riferisce il risultato, f totale (-1 fuori gara), rt reazione, et tempo, vf uscita
// tabellone usa gli stessi nomi: rid, st, ds, rd, nc, più hs (gare del turno) e gr (piloti)
const Net = {
  room: null,
  collegamento: null,
  idGara: 0,
  host: false,
  piloti: [],

  async disponibile() {
    if (this.room) {
      return true;
    }

    if (WEB) {
      this.room = P2P;
      return true;
    }

    try {
      this.room = await Promise.race([
        window.claude?.use?.('room') ?? null,
        new Promise(risolvi => setTimeout(() => risolvi(null), 9000)),
      ]);
    } catch (e) {}

    return !!this.room;
  },

  aspetto() {
    return { ...aspettoPilota(), name: salvataggio.name, cc: classe() };
  },

  async entra(code, host) {
    if (!(await this.disponibile())) {
      throw Error('no');
    }

    await this.esci();
    this.collegamento = await this.room.join('zip-' + code, host);
    this.code = code;
    this.host = host;
    this.idGara = 0;
    this.tabellone = null;
    this.segnato = 0;
    const aspetto = this.aspetto();
    await this.collegamento.presence({
      k: salvataggio.name.slice(0, 16),
      lk: {
        cc: aspetto.cc,
        m: aspetto.m,
        f: aspetto.f,
        r: aspetto.r,
        c: aspetto.c,
        num: aspetto.num,
        rim: aspetto.rim || null,
        tb: aspetto.tb ? 1 : 0,
        np: aspetto.np ? 1 : 0,
        l: okTeam(aspetto.l),
        te: okTeam(aspetto.te),
        zv: aspetto.zv || 0,
      },
      ho: host ? Date.now() : 0,
      vg: VERSIONE_REGOLE,
      rid: 0,
      f: 0,
    });
    this.smettiAscolto = this.collegamento.onPeers(
      stato => this.aggiorna(stato),
      () => {
        UI.stanzaPersa();
      },
    );
    Chat.apri();
  },

  // direttore è solo chi ha aperto la stanza: lo dice il collegamento, non il messaggio. Boss solo
  // con la firma
  leggiPilota(voce) {
    const dati = voce.presence && typeof voce.presence === 'object' ? voce.presence : {};
    const aspetto = dati.lk || {};
    const colore = (scelto, predefinito) => (/^#[0-9a-f]{6}$/i.test(scelto) ? scelto : predefinito);
    const colori = Array.isArray(aspetto.c) ? aspetto.c : [];
    return {
      id: voce.peer,
      me: voce.sameTab,
      ho: WEB && voce.peer !== 'trofeozip26-zip-' + this.code ? 0 : +dati.ho || 0,
      boss:
        dati.bo === 1 &&
        Boss.firmaValida(voce.peer, dati.bf, () => {
          if (this.ultimoStato) {
            this.aggiorna(this.ultimoStato);
          }
        }),
      look: {
        cc: [94, 100, 115, 125, 180, 300, 500, 560].includes(aspetto.cc) ? aspetto.cc : 70,
        m: Object.keys(MODELLI).includes(aspetto.m) ? aspetto.m : 'zip',
        f: aspetto.f === 2 ? 2 : 1,
        r: aspetto.r === 2 ? 2 : 1,
        c: [
          colore(colori[0], '#e1121b'),
          colore(colori[1], '#ffffff'),
          colore(colori[2], '#111111'),
        ],
        rim: colore(aspetto.rim, undefined),
        tb: aspetto.tb === 1 ? 1 : 0,
        np: aspetto.np === 1 ? 1 : 0,
        l: okTeam(aspetto.l),
        te: okTeam(aspetto.te),
        zv: clamp(Math.round(+aspetto.zv) || 0, 0, 20),
        num: clamp(Math.round(+aspetto.num) || 0, 0, 999),
        name: String(dati.k || 'Pilota').slice(0, 16),
      },
      raw: dati,
    };
  },

  aggiorna(stato) {
    this.ultimoStato = stato;
    this.piloti = stato.peers
      .filter(voce => voce.kind === 'viewer')
      .map(voce => this.leggiPilota(voce));
    const direttore = this.piloti
      .filter(pilota => pilota.ho)
      .sort((primo, secondo) => primo.ho - secondo.ho)[0];
    this.isHost = direttore ? direttore.me : false;
    this.direttore = direttore;
    Chat.leggi(this.piloti);

    {
      const io = this.piloti.find(pilota => pilota.me);

      if (
        io &&
        salvataggio.boss &&
        salvataggio.bossOn !== false &&
        Boss.chiavePrivata &&
        this.firmatoPer !== io.id
      ) {
        this.firmatoPer = io.id;
        Boss.firma(io.id)
          .then(firma => this.collegamento?.presence({ bo: 1, bf: firma }))
          .catch(() => {});
      }
    }

    if (!direttore && this.rimborsaPosta()) {
      UI.toast('Direttore di gara uscito: posta restituita');
    }

    if (direttore && direttore.raw.rid && direttore.raw.rid !== this.idGara) {
      const garaPrima = this.idGara;
      this.idGara = direttore.raw.rid;

      if (direttore.raw.vg !== VERSIONE_REGOLE) {
        UI.toast('Il direttore di gara ha un’altra versione del gioco: ricaricate tutti la pagina');
      }

      const iscritti = Array.isArray(direttore.raw.gr) ? direttore.raw.gr.slice(0, 12) : [];

      if (direttore.raw.vg === VERSIONE_REGOLE && direttore.raw.tk === 'drag' && iscritti.length) {
        const percorso = strada(direttore.raw.st);
        this.tabellone = {
          rid: this.idGara,
          st: percorso.id,
          ds: percorso.dist.includes(+direttore.raw.ds) ? +direttore.raw.ds : percorso.dist.at(-1),
          rd: clamp(Math.round(+direttore.raw.rd) || 1, 1, 9),
          nc: direttore.raw.nc === 3 ? 3 : 2,
        };

        const pilotaDi = id => {
          const pilota = this.piloti.find(pilota => pilota.id === id);
          return pilota
            ? {
                id,
                me: pilota.me,
                boss: pilota.boss,
                name: pilota.look.name,
                cc: pilota.look.cc,
                look: pilota.look,
              }
            : null;
        };

        this.tabellone.hs = dividiInBatterie(iscritti, this.tabellone.nc)
          .map(gruppo => gruppo.map(pilotaDi).filter(Boolean))
          .filter(gruppo => gruppo.length);
        this.tabellone.gr = this.tabellone.hs.flat();
        this.versaPosta(garaPrima, +direttore.raw.bg || 0);
        UI.avviaGaraOnline();
      }
    }

    if (this.tabellone && direttore && direttore.raw.fo === this.tabellone.rid) {
      this.tabellone.force = 1;
    }

    if (gara && gara.net) {
      for (const rivale of gara.riv) {
        const pilota = this.piloti.find(pilota => pilota.id === rivale.peer);

        if (pilota) {
          gara.feed(pilota.raw, rivale);
        } else {
          rivale.gone = true;
        }
      }
    }

    this.punti();
    this.saldaPosta();
    UI.aggiornaStanza();
  },

  // posta: la decide il direttore di gara, corre solo chi l'accetta, e ognuno muove soltanto i
  // propri soldi. pk è la cifra accettata, pr il tabellone precedente
  postaRichiesta() {
    const importo = +this.direttore?.raw.bt || 0;
    return [50, 100, 250, 500, 1000].includes(importo) ? importo : 0;
  },

  accettaPosta(pilota) {
    return pilota.raw.pk === this.postaRichiesta() && pilota.raw.pr === this.idGara;
  },

  offriPosta(importo) {
    if (!this.collegamento) {
      return;
    }

    this.postaAccettata = importo ? { v: importo, r: this.idGara } : null;
    this.collegamento.presence({ pk: importo || 0, pr: this.idGara }).catch(() => {});
  },

  versaPosta(garaPrima, importo) {
    if (this.tabellone.rd > 1) {
      return;
    }

    this.rimborsaPosta();
    const accettata = this.postaAccettata;
    this.postaAccettata = null;

    if (
      !importo ||
      !accettata ||
      accettata.v !== importo ||
      accettata.r !== garaPrima ||
      salvataggio.money < importo ||
      !this.tabellone.gr.some(pilota => pilota.me)
    ) {
      return;
    }

    salvataggio.money -= importo;
    salvataggio.posta = { v: importo, tot: importo * this.tabellone.gr.length };
    salva();
  },

  rimborsaPosta() {
    if (!salvataggio.posta) {
      return 0;
    }

    salvataggio.money += salvataggio.posta.v;
    salvataggio.posta = null;
    salva();
    return 1;
  },

  saldaPosta() {
    const posta = salvataggio.posta;

    if (!posta || !this.tabellone) {
      return;
    }

    const sfida = this.sfide().find(sfida => sfida.piloti.some(pilota => pilota.me));

    if (!sfida || !sfida.conclusa) {
      return;
    }

    if (!sfida.vincitore) {
      this.rimborsaPosta();
      UI.toast('Nessun vincitore: posta restituita');
      return;
    }

    if (!sfida.vincitore.me) {
      salvataggio.posta = null;
      salva();
      UI.toast('Hai perso la posta di ' + euro(posta.v));
    } else if (this.campione()?.me) {
      salvataggio.money += posta.tot;
      salvataggio.posta = null;
      salva();
      UI.toast('Incassi il piatto: ' + euro(posta.tot));
    }
  },

  // drag: esito di ogni sfida, calcolato allo stesso modo da tutti sui dati della stanza
  // chi dichiara tempi impossibili o uno scooter che non esiste vale come uscito
  nonValido(pilota) {
    const dati = this.datiDi(pilota.id);
    return (
      !!dati &&
      !pilota.boss &&
      dati.rr === this.tabellone.rid &&
      dati.f > 0 &&
      !Guardia.risultatoValido(dati, this.tabellone)
    );
  },

  datiDi(id) {
    return this.piloti.find(pilota => pilota.id === id)?.raw;
  },

  punteggio(pilota, force) {
    const dati = this.datiDi(pilota.id);

    if (!dati) {
      return -1;
    }

    if (dati.rr !== this.tabellone.rid) {
      return force ? 0 : null;
    }

    if (this.nonValido(pilota)) {
      return -1;
    }

    const strada = clamp(+dati.s || 0, 0, 4500) / 1e4;
    return dati.f > 0 ? (pilota.boss ? 2000 : 1000) - dati.f : dati.f < 0 || force ? strada : null;
  },

  sfide(forza) {
    const tabellone = this.tabellone;
    const esiti = [];
    forza = forza || tabellone.force;

    for (const piloti of tabellone.hs) {
      const punteggi = piloti
        .map(pilota => [this.punteggio(pilota, forza), pilota])
        .filter(voce => voce[0] !== -1);
      let conclusa = true;
      let vincitore = null;

      if (punteggi.length === 1) {
        vincitore = punteggi[0][1];
      } else if (punteggi.some(voce => voce[0] == null)) {
        conclusa = false;
      } else if (punteggi.length) {
        vincitore = punteggi.reduce((migliore, altro) =>
          altro[0] > migliore[0] ? altro : migliore,
        )[1];
      }

      esiti.push({ piloti, conclusa, vincitore });
    }

    return esiti;
  },

  campione() {
    const tabellone = this.tabellone;

    if (!tabellone) {
      return null;
    }

    const sfide = this.sfide();
    return (sfide.length === 1 && sfide[0].conclusa && sfide[0].vincitore) || null;
  },

  avviaTurno(ids, strada, distanza, turno, posta = 0, perGara = 2) {
    let idGara = (Date.now() % 1e9) | 0 || 1;

    if (idGara === this.idGara) {
      idGara++;
    }

    this.collegamento
      .presence({
        rid: idGara,
        tk: 'drag',
        st: strada,
        ds: distanza,
        rd: turno,
        bg: posta,
        nc: perGara,
        gr: ids,
      })
      .catch(() => {});
  },

  // chi ha un'altra versione non si può controllare: non corre
  versioniVecchie() {
    return this.piloti.filter(pilota => pilota.raw.vg !== VERSIONE_REGOLE);
  },

  nuovoTabellone(strada, distanza) {
    const posta = this.postaRichiesta();

    const iscritti = this.piloti
      .filter(pilota => pilota.raw.vg === VERSIONE_REGOLE && (!posta || this.accettaPosta(pilota)))
      .slice(0, 12)
      .map(pilota => pilota.id);

    if (iscritti.length < 2) {
      UI.toast(
        posta && this.piloti.length > 1
          ? 'Servono almeno due piloti che accettano la posta'
          : 'Serve almeno un altro pilota nella stanza',
      );
      return;
    }

    for (let i = iscritti.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [iscritti[i], iscritti[j]] = [iscritti[j], iscritti[i]];
    }

    this.avviaTurno(
      iscritti,
      strada,
      distanza,
      1,
      posta,
      UI.scelteGara.pilotiInPista === 2 ? 2 : 3,
    );
  },

  prossimoTurno() {
    this.punti(true);
    const sfide = this.sfide(true);

    const vincitori = sfide
      .filter(sfida => sfida.vincitore && sfida.piloti.length < 2)
      .concat(sfide.filter(sfida => sfida.vincitore && sfida.piloti.length > 1))
      .map(sfida => sfida.vincitore.id);

    if (vincitori.length > 1) {
      this.avviaTurno(
        vincitori,
        this.tabellone.st,
        this.tabellone.ds,
        this.tabellone.rd + 1,
        0,
        this.tabellone.nc,
      );
    } else {
      this.tabellone.force = 1;
      this.collegamento.presence({ fo: this.idGara }).catch(() => {});
      UI.aggiornaStanza();
    }
  },

  invia(corsa, adesso) {
    if (!this.collegamento || adesso - (this.ultimoInvio || 0) < 70) {
      return;
    }

    this.ultimoInvio = adesso > 1e11 ? 0 : adesso;
    this.collegamento.presence(corsa.packet()).catch(() => {});
  },

  async esci() {
    this.firmatoPer = this.ultimoStato = null;
    Chat.via();

    if (salvataggio.posta) {
      salvataggio.posta = null;
      salva();
    }

    this.postaAccettata = null;
    this.direttore = null;

    if (this.smettiAscolto) {
      this.smettiAscolto();
    }

    this.smettiAscolto = null;
    const collegamento = this.collegamento;
    this.collegamento = null;
    this.piloti = [];
    this.tabellone = null;

    if (collegamento) {
      try {
        await collegamento.leave();
      } catch (e) {}
    }
  },
};

;
// SS624 Palermo-Sciacca allo svincolo di Pioppo. Quote da AWS Terrain Tiles (Mapzen); asse, case e
// vegetazione ricavati dalle foto aeree Esri.
const PIOPPO = {
  x: [
    354.6, 348.1, 341.6, 335.1, 328.6, 322.1, 315.7, 309.3, 302.9, 296.6, 290.4, 284.2, 278.1,
    272.0, 265.9, 259.8, 253.7, 247.6, 241.5, 235.3, 229.1, 222.9, 216.5, 210.2, 203.8, 197.3,
    190.9, 184.4, 177.9, 171.5, 165.1, 158.8, 152.5, 146.3, 140.2, 134.2, 128.3, 122.6, 117.1,
    111.6, 106.4, 101.3, 96.3, 91.4, 86.5, 81.8, 77.1, 72.4, 67.8, 63.1, 58.5, 53.9, 49.4, 44.8,
    40.2, 35.7, 31.2, 26.7, 22.2, 17.7, 13.3, 8.8, 4.4, -0.0, -4.4, -8.8, -13.2, -17.6, -22.0,
    -26.4, -30.8, -35.2, -39.6, -43.9, -48.2, -52.5, -56.8, -61.0, -65.2, -69.3, -73.5, -77.6,
    -81.7, -85.8, -89.9, -94.0, -98.1, -102.3, -106.4, -110.6, -114.8, -119.0, -123.3, -127.7,
    -132.2, -136.7, -141.4, -146.2, -151.1, -156.2, -161.3, -166.6, -171.9, -177.4, -182.8, -188.4,
    -193.9, -199.5, -205.1, -210.6, -216.2, -221.7, -227.2, -232.8, -238.3, -243.8, -249.4, -255.0,
    -260.7, -266.4, -272.3, -278.2, -284.1, -290.2, -296.4, -302.6, -308.9, -315.3, -321.8, -328.3,
    -334.9, -341.5, -348.2, -354.9, -361.6, -368.4, -375.2, -382.0, -388.8, -395.6, -402.3, -409.1,
    -415.8, -422.5, -429.1, -435.8, -442.4, -449.1, -455.8, -462.6, -469.5, -476.5, -483.6, -490.8,
    -498.2, -505.6, -513.2, -520.8, -528.5, -536.2, -544.0, -551.9, -559.8, -567.6, -575.6, -583.5,
    -591.4, -599.4, -607.3, -615.2, -623.1, -631.0, -638.9, -646.8, -654.7, -662.5, -670.3, -678.2,
    -686.0, -693.8,
  ],
  z: [
    -522.1, -514.5, -506.9, -499.3, -491.7, -484.1, -476.4, -468.7, -461.0, -453.2, -445.4, -437.6,
    -429.7, -421.8, -413.8, -405.9, -398.0, -390.0, -382.1, -374.2, -366.4, -358.6, -350.9, -343.2,
    -335.5, -327.8, -320.2, -312.6, -304.9, -297.3, -289.6, -281.9, -274.1, -266.2, -258.3, -250.3,
    -242.2, -234.0, -225.7, -217.3, -208.8, -200.2, -191.5, -182.8, -174.0, -165.2, -156.4, -147.6,
    -138.7, -129.9, -121.0, -112.1, -103.2, -94.3, -85.4, -76.5, -67.6, -58.6, -49.7, -40.8, -31.8,
    -22.9, -13.9, -4.9, 4.1, 13.0, 22.0, 31.0, 40.0, 49.0, 57.9, 66.9, 75.9, 84.9, 94.0, 103.0,
    112.0, 121.1, 130.2, 139.3, 148.4, 157.5, 166.6, 175.7, 184.8, 194.0, 203.1, 212.2, 221.3,
    230.4, 239.4, 248.5, 257.5, 266.5, 275.5, 284.4, 293.2, 302.0, 310.7, 319.3, 327.9, 336.4,
    344.8, 353.2, 361.6, 369.9, 378.3, 386.6, 394.9, 403.2, 411.5, 419.8, 428.2, 436.5, 444.8,
    453.2, 461.5, 469.7, 478.0, 486.2, 494.3, 502.4, 510.4, 518.3, 526.2, 534.0, 541.8, 549.4,
    557.1, 564.7, 572.2, 579.7, 587.1, 594.5, 601.9, 609.3, 616.6, 624.0, 631.3, 638.7, 646.0,
    653.4, 660.8, 668.3, 675.7, 683.2, 690.6, 698.1, 705.5, 712.8, 720.1, 727.2, 734.3, 741.2,
    748.0, 754.6, 761.2, 767.7, 774.1, 780.4, 786.6, 792.8, 799.0, 805.2, 811.3, 817.4, 823.4,
    829.5, 835.6, 841.7, 847.8, 853.9, 860.1, 866.3, 872.4, 878.6, 884.9, 891.1, 897.3, 903.5,
  ],
  y: [
    -30.78, -30.06, -29.32, -28.59, -27.85, -27.1, -26.34, -25.58, -24.82, -24.06, -23.31, -22.57,
    -21.85, -21.16, -20.49, -19.85, -19.24, -18.66, -18.11, -17.58, -17.05, -16.53, -16.01, -15.47,
    -14.91, -14.34, -13.74, -13.12, -12.49, -11.84, -11.18, -10.53, -9.87, -9.23, -8.61, -8.01,
    -7.44, -6.91, -6.41, -5.95, -5.52, -5.13, -4.78, -4.46, -4.17, -3.91, -3.68, -3.47, -3.28, -3.1,
    -2.93, -2.77, -2.62, -2.47, -2.31, -2.15, -1.97, -1.78, -1.58, -1.36, -1.11, -0.83, -0.53,
    -0.18, 0.19, 0.6, 1.05, 1.52, 2.02, 2.54, 3.08, 3.62, 4.18, 4.73, 5.29, 5.83, 6.37, 6.88, 7.38,
    7.84, 8.28, 8.68, 9.05, 9.38, 9.68, 9.94, 10.18, 10.39, 10.59, 10.78, 10.99, 11.2, 11.45, 11.74,
    12.07, 12.45, 12.89, 13.39, 13.94, 14.53, 15.15, 15.81, 16.49, 17.19, 17.91, 18.64, 19.38,
    20.14, 20.91, 21.7, 22.5, 23.31, 24.12, 24.93, 25.72, 26.49, 27.22, 27.9, 28.53, 29.09, 29.59,
    30.02, 30.38, 30.67, 30.88, 31.03, 31.12, 31.15, 31.13, 31.06, 30.94, 30.79, 30.6, 30.39, 30.15,
    29.9, 29.64, 29.39, 29.15, 28.93, 28.75, 28.6, 28.5, 28.46, 28.47, 28.54, 28.68, 28.89, 29.18,
    29.54, 29.99, 30.53, 31.16, 31.89, 32.69, 33.58, 34.54, 35.56, 36.63, 37.72, 38.84, 39.96,
    41.08, 42.19, 43.28, 44.34, 45.39, 46.41, 47.41, 48.4, 49.38, 50.35, 51.33, 52.3, 53.28, 54.26,
    55.25, 56.24, 57.24, 58.25,
  ],
  a: 635,
  b: 1240,
  quota: 238,
  case: [
    -224, -511, 24, 14, 111, -179, -519, 11, 7, 15, 117, -514, 17, 15, 28, 121, -497, 17, 9, 160,
    122, -481, 18, 8, 133, 133, -513, 17, 14, 79, 133, -498, 18, 13, 234, 129, -483, 14, 7, 187,
    167, -515, 18, 12, 266, 235, -517, 10, 5, 202, -74, -508, 21, 16, 100, -18, -512, 11, 8, 291,
    -119, -499, 18, 12, 147, 356, -502, 10, 6, 24, -151, -496, 14, 13, 7, 193, -489, 17, 14, 50,
    -171, -488, 9, 6, 93, 147, -487, 8, 6, 226, -90, -482, 14, 11, 149, 154, -473, 24, 15, 150, -34,
    -479, 20, 15, 93, -143, -469, 24, 11, 136, -113, -467, 17, 12, 86, -167, -466, 17, 12, 37, 69,
    -461, 16, 12, 216, 66, -450, 15, 11, 19, -77, -455, 20, 15, 189, 217, -451, 21, 15, 182, 120,
    -443, 12, 10, 248, 133, -447, 16, 14, 226, 95, -447, 19, 16, 233, -109, -445, 16, 12, 308, 180,
    -434, 24, 15, 243, -524, -437, 17, 14, 155, 344, -432, 21, 15, 201, -135, -430, 17, 14, 117,
    111, -418, 24, 16, 212, 35, -411, 20, 9, 240, 47, -414, 16, 12, 192, -511, -420, 13, 5, 260,
    -164, -415, 16, 11, 89, 164, -408, 24, 15, 223, -523, -411, 8, 7, 114, -182, -398, 22, 15, 106,
    -156, -392, 18, 13, 151, 22, -391, 18, 13, 22, -517, -395, 8, 7, 200, 36, -361, 11, 10, 181, 50,
    -378, 18, 14, 242, 49, -362, 17, 16, 250, 66, -392, 16, 11, 29, 66, -380, 17, 14, 244, 62, -364,
    12, 8, 180, 138, -381, 12, 10, 135, 148, -392, 13, 10, 93, 149, -381, 15, 12, 260, 313, -390,
    22, 10, 240, 283, -392, 10, 9, 130, -42, -388, 14, 11, 286, -106, -390, 12, 6, 25, -102, -380,
    19, 11, 73, -89, -375, 13, 9, 73, 373, -381, 10, 9, 171, 346, -377, 17, 13, 99, -331, -376, 9,
    6, 104, 2, -372, 15, 12, 161, -120, -363, 23, 11, 75, -191, -359, 24, 12, 169, 106, -344, 13, 6,
    164, 118, -360, 18, 13, 249, 114, -347, 20, 11, 212, -72, -362, 13, 11, 80, -25, -364, 13, 9,
    19, 396, -354, 16, 11, 186, -17, -349, 21, 12, 186, -144, -339, 22, 16, 78, 49, -329, 17, 15,
    244, 372, -334, 12, 9, 66, -84, -326, 18, 11, 231, -72, -327, 16, 12, 110, 96, -332, 10, 7, 202,
    -1, -333, 9, 7, 3, -5, -321, 24, 15, 73, -167, -318, 24, 13, 89, 388, -314, 24, 13, 91, 86,
    -310, 16, 12, 202, 97, -313, 16, 11, 214, 30, -309, 20, 16, 259, -263, -313, 15, 14, 257, -52,
    -300, 17, 5, 8, -35, -310, 20, 11, 66, -34, -299, 15, 7, 1, -120, -305, 23, 15, 299, -656, -294,
    16, 5, 155, -649, -294, 17, 8, 147, -648, -281, 11, 10, 8, -205, -306, 9, 5, 221, -146, -295,
    19, 10, 124, -192, -288, 22, 16, 247, 114, -291, 19, 8, 281, -98, -283, 18, 10, 84, -2, -278,
    23, 6, 124, 81, -285, 10, 8, 126, -27, -272, 24, 16, 216, -81, -278, 13, 8, 148, -73, -275, 15,
    9, 109, -70, -260, 19, 12, 90, -54, -255, 15, 7, 35, -51, -247, 14, 10, 283, -38, -242, 16, 8,
    112, 92, -273, 14, 11, 85, 62, -273, 10, 8, 125, 66, -259, 18, 13, 72, 78, -258, 12, 7, 187,
    -115, -263, 18, 12, 256, -647, -266, 13, 4, 166, 20, -245, 9, 7, 97, 32, -258, 16, 10, 41, 33,
    -243, 16, 15, 125, 34, -225, 19, 14, 208, 46, -227, 13, 9, 220, -145, -251, 24, 13, 83, 10,
    -254, 16, 10, 41, -101, -246, 18, 11, 74, -88, -243, 15, 15, 276, -187, -247, 17, 9, 260, -623,
    -246, 18, 10, 283, 411, -238, 12, 9, 191, -11, -232, 24, 13, 77, -119, -229, 24, 14, 58, 60,
    -237, 10, 5, 250, -61, -225, 18, 11, 13, -666, -222, 7, 7, 109, -582, -220, 9, 7, 91, -101,
    -208, 24, 15, 239, 73, -213, 10, 9, 192, -36, -206, 24, 13, 73, -147, -203, 20, 16, 17, 375,
    -209, 9, 7, 226, 8, -198, 24, 14, 96, -437, -206, 11, 7, 113, -360, -203, 19, 12, 67, -85, -204,
    15, 5, 307, -85, -192, 17, 15, 185, -74, -193, 15, 7, 169, 390, -201, 11, 7, 157, -421, -201, 9,
    5, 188, 208, -195, 23, 13, 276, 247, -197, 12, 5, 172, 139, -177, 16, 7, 138, 151, -175, 19, 11,
    263, 164, -193, 15, 9, 204, -148, -178, 14, 6, 125, -133, -188, 15, 8, 242, -138, -178, 18, 13,
    266, -123, -189, 15, 9, 74, -121, -177, 17, 13, 249, 47, -191, 15, 10, 0, 413, -191, 11, 4, 154,
    355, -187, 15, 12, 138, -17, -187, 14, 10, 252, 375, -185, 17, 12, 33, 317, -174, 19, 12, 99,
    -47, -177, 12, 9, 90, 193, -165, 17, 9, 265, 18, -160, 22, 16, 287, 388, -164, 9, 7, 82, 348,
    -159, 18, 7, 32, 167, -153, 18, 16, 88, -166, -155, 11, 10, 223, -200, -149, 14, 12, 211, 274,
    -143, 24, 14, 180, -96, -149, 13, 9, 101, -72, -150, 16, 9, 12, 140, -139, 17, 16, 153, -86,
    -133, 12, 9, 19, 344, -124, 22, 12, 190, 120, -123, 17, 11, 201, 118, -111, 17, 11, 12, 179,
    -129, 24, 10, 299, -121, -126, 21, 14, 291, 406, -126, 12, 10, 98, -2, -105, 15, 8, 98, 0, -93,
    15, 14, 2, 11, -91, 13, 7, 145, 200, -97, 23, 14, 163, 320, -105, 7, 5, 266, 243, -96, 23, 14,
    189, -397, -100, 13, 8, 195, 140, -100, 13, 8, 313, 324, -85, 11, 6, 285, 321, -74, 20, 10, 214,
    317, -60, 15, 9, 213, 337, -92, 20, 9, 236, 169, -91, 17, 13, 293, 144, -87, 24, 11, 3, 83, -85,
    14, 5, 6, 355, -81, 13, 9, 290, -334, -78, 13, 11, 304, 213, -74, 24, 13, 290, -612, -77, 13, 4,
    258, 1, -68, 17, 6, 253, -218, -68, 9, 5, 281, 136, -63, 14, 10, 198, 182, -59, 24, 14, 264, 56,
    -54, 24, 9, 190, 287, -55, 24, 11, 198, 377, -64, 7, 6, 307, 355, -55, 16, 12, 157, 351, -41,
    19, 9, 208, -252, -61, 8, 6, 120, 213, -49, 24, 13, 249, -483, -48, 11, 5, 82, -129, -43, 21,
    12, 225, 107, -40, 16, 4, 154, 117, -40, 17, 16, 180, 385, -43, 11, 7, 34, -185, -40, 9, 8, 104,
    136, -39, 10, 5, 200, 292, -33, 22, 12, 241, 189, -34, 19, 13, 242, 85, -29, 24, 9, 213, 252,
    -23, 20, 16, 138, -431, -25, 12, 11, 303, 172, -22, 15, 12, 119, -63, -4, 14, 5, 170, -53, -21,
    17, 12, 33, -54, -8, 18, 12, 225, 102, -24, 9, 6, 33, 407, -19, 15, 13, 273, 358, -15, 15, 7,
    206, -598, -8, 21, 12, 66, 156, -13, 7, 6, 305, 225, -4, 20, 14, 221, 384, -10, 9, 6, 77, 56,
    -6, 17, 10, 309, -75, 7, 24, 8, 182, 93, 7, 20, 13, 278, 139, 5, 17, 11, 56, 360, 4, 8, 6, 109,
    -141, 9, 16, 10, 96, 182, 8, 11, 6, 206, -328, 7, 12, 5, 309, -489, 12, 16, 12, 83, -113, 11,
    17, 8, 29, 252, 10, 11, 7, 296, 211, 16, 12, 10, 219, -344, 18, 12, 6, 197, -208, 21, 22, 13,
    279, -628, 16, 8, 7, 231, -96, 16, 10, 5, 13, -617, 20, 10, 5, 47, 287, 27, 24, 7, 214, 132, 26,
    16, 11, 77, 75, 25, 12, 7, 215, 241, 31, 17, 13, 258, 334, 30, 14, 11, 208, 172, 27, 8, 5, 231,
    -102, 31, 8, 7, 117, -64, 32, 11, 10, 286, -206, 43, 11, 5, 225, 205, 45, 17, 13, 74, -381, 49,
    18, 8, 182, -146, 47, 12, 7, 73, -108, 48, 10, 7, 180, 222, 63, 17, 11, 196, 231, 61, 17, 7,
    162, -592, 63, 18, 12, 268, -377, 65, 19, 9, 273, -643, 68, 16, 13, 12, -276, 74, 12, 10, 42,
    -257, 74, 8, 5, 146, -539, 96, 17, 8, 160, -529, 82, 13, 9, 39, -529, 95, 17, 12, 180, 252, 87,
    16, 10, 230, 201, 94, 23, 10, 219, 102, 101, 15, 13, 71, 154, 104, 10, 9, 29, -484, 106, 17, 9,
    286, 179, 115, 15, 13, 127, 307, 118, 10, 5, 42, -299, 120, 9, 6, 82, -284, 121, 10, 6, 66, 149,
    125, 8, 6, 181, -608, 131, 17, 8, 254, 196, 134, 19, 11, 293, -580, 134, 12, 5, 0, -406, 140,
    11, 8, 248, 160, 143, 11, 10, 92, -575, 147, 15, 11, 116, -578, 163, 18, 10, 217, -577, 180, 17,
    14, 149, -393, 144, 9, 6, 97, -380, 147, 9, 5, 55, 266, 152, 11, 5, 269, 392, 156, 17, 5, 222,
    224, 158, 13, 12, 39, -422, 159, 13, 11, 291, -470, 158, 7, 6, 174, 152, 164, 15, 12, 199, -300,
    159, 9, 6, 276, 278, 169, 18, 8, 99, 212, 179, 24, 13, 113, 264, 174, 13, 9, 69, 32, 178, 12, 5,
    259, -285, 178, 9, 6, 253, -205, 177, 9, 5, 286, 242, 186, 21, 14, 230, 11, 187, 17, 11, 146,
    -440, 193, 24, 11, 143, 100, 186, 11, 6, 181, -214, 187, 10, 5, 217, 134, 197, 17, 16, 242, 146,
    196, 14, 8, 173, -492, 197, 18, 13, 92, -477, 213, 19, 10, 90, 32, 196, 19, 12, 132, -541, 193,
    9, 6, 230, -522, 196, 9, 5, 233, -149, 199, 15, 8, 213, 185, 200, 15, 13, 231, 92, 205, 17, 13,
    121, -273, 199, 9, 5, 273, -513, 208, 18, 8, 190, -359, 210, 17, 11, 219, -75, 209, 20, 12, 205,
    -538, 216, 10, 9, 194, 117, 218, 18, 8, 255, -205, 219, 12, 7, 170, -435, 224, 22, 14, 283, 82,
    228, 16, 13, 88, 31, 232, 18, 13, 136, 209, 232, 12, 12, 43, -513, 236, 16, 13, 169, -459, 239,
    17, 14, 98, -136, 235, 12, 10, 67, 186, 241, 15, 11, 156, -428, 241, 16, 10, 240, -554, 241, 24,
    11, 310, 66, 247, 17, 16, 95, -385, 247, 13, 11, 227, -182, 258, 18, 13, 4, -156, 257, 17, 8,
    23, -288, 258, 12, 11, 297, -413, 260, 14, 10, 303, -196, 263, 11, 6, 282, -448, 271, 20, 14,
    79, 83, 273, 13, 9, 145, -193, 275, 14, 10, 212, 165, 277, 19, 13, 233, -323, 285, 20, 16, 61,
    -395, 283, 18, 8, 266, -63, 291, 24, 16, 125, -87, 286, 13, 12, 62, -280, 288, 19, 14, 297,
    -567, 288, 12, 8, 297, 101, 298, 17, 14, 96, 111, 299, 14, 6, 154, -183, 294, 15, 12, 136, -431,
    300, 21, 16, 155, -358, 296, 24, 13, 19, -228, 296, 12, 8, 213, -518, 301, 18, 11, 75, 141, 300,
    16, 11, 277, -465, 307, 16, 14, 184, -77, 310, 19, 16, 216, 60, 307, 12, 9, 134, 24, 313, 22,
    16, 210, -370, 314, 22, 14, 135, -544, 316, 19, 16, 261, -397, 312, 11, 8, 253, 118, 318, 16,
    12, 249, 117, 329, 16, 10, 5, 82, 317, 13, 7, 196, -457, 321, 19, 13, 233, -499, 320, 18, 12,
    42, -296, 323, 20, 9, 158, -115, 327, 19, 10, 240, -348, 325, 12, 5, 217, 42, 330, 16, 9, 219,
    -431, 326, 11, 6, 29, -516, 330, 18, 9, 40, -361, 327, 9, 5, 262, -268, 338, 22, 12, 170, -476,
    336, 15, 10, 302, -475, 348, 18, 13, 72, -471, 366, 15, 9, 171, -464, 364, 11, 6, 152, -288,
    347, 24, 13, 216, 82, 335, 8, 7, 203, -535, 338, 16, 7, 227, -376, 339, 11, 8, 209, -341, 339,
    9, 8, 147, -360, 350, 21, 16, 101, 103, 352, 15, 14, 272, -434, 355, 22, 8, 113, -559, 354, 23,
    10, 256, -440, 362, 19, 5, 110, -658, 357, 19, 8, 19, -417, 358, 10, 8, 192, -494, 360, 12, 8,
    257, -98, 366, 15, 7, 162, -90, 368, 15, 10, 120, -85, 383, 19, 10, 101, -91, 399, 15, 8, 157,
    -586, 367, 14, 8, 224, -257, 367, 6, 6, 157, 99, 369, 10, 6, 203, 51, 371, 15, 8, 292, 51, 379,
    18, 10, 42, 62, 381, 12, 8, 173, -354, 390, 16, 7, 236, -33, 391, 16, 7, 66, -231, 395, 15, 10,
    156, -385, 397, 12, 8, 150, -495, 405, 24, 10, 238, -20, 401, 14, 10, 213, 30, 403, 9, 7, 27,
    -424, 408, 11, 9, 140, -100, 413, 16, 13, 186, -546, 421, 24, 12, 170, -363, 416, 24, 11, 95,
    -29, 412, 12, 5, 221, 7, 411, 7, 6, 268, -520, 417, 14, 6, 172, -466, 420, 16, 6, 279, -58, 432,
    24, 13, 212, -12, 423, 10, 7, 92, -318, 430, 21, 6, 86, 21, 426, 10, 7, 193, -422, 432, 16, 12,
    230, -405, 433, 14, 12, 159, -392, 436, 18, 12, 58, -392, 445, 14, 5, 310, 64, 430, 11, 9, 176,
    -38, 433, 15, 9, 214, 1, 430, 9, 8, 176, 37, 431, 10, 8, 212, -364, 433, 11, 7, 196, -333, 440,
    22, 9, 92, -290, 434, 8, 7, 242, -172, 436, 10, 8, 261, -355, 442, 10, 7, 184, 53, 442, 11, 8,
    161, -43, 451, 24, 14, 37, -280, 448, 7, 6, 36, -74, 463, 24, 14, 213, 48, 457, 15, 6, 191,
    -536, 454, 9, 7, 42, -494, 457, 12, 11, 147, -152, 456, 10, 9, 162, -112, 455, 8, 6, 240, -24,
    462, 11, 9, 99, -48, 463, 14, 8, 54, -175, 469, 20, 13, 263, 29, 469, 14, 8, 150, -351, 471, 13,
    5, 149, -15, 471, 9, 8, 138, -414, 482, 24, 10, 191, -200, 478, 18, 13, 11, -513, 479, 14, 11,
    251, -126, 479, 11, 5, 141, -593, 480, 15, 7, 12, 1, 480, 11, 6, 231, -302, 487, 17, 14, 45,
    -92, 489, 19, 12, 205, 26, 485, 8, 6, 210, -329, 490, 12, 9, 87, -584, 501, 24, 12, 172, -209,
    492, 12, 8, 245, -63, 492, 10, 9, 90, -78, 502, 14, 13, 106, -398, 501, 10, 9, 234, -209, 509,
    24, 11, 250, -110, 513, 23, 11, 216, -411, 524, 11, 9, 185, -252, 532, 19, 14, 301, -270, 528,
    10, 8, 263, -188, 535, 9, 7, 65, -115, 541, 12, 10, 188, -523, 547, 14, 8, 232, -392, 551, 12,
    9, 249, -211, 563, 23, 16, 79, -125, 561, 14, 13, 253, -235, 573, 11, 10, 57, -235, 581, 12, 7,
    42, -220, 585, 19, 11, 45, -208, 588, 13, 10, 107, -252, 577, 8, 6, 34, -177, 590, 10, 5, 243,
    -225, 644, 8, 5, 198, -656, 655, 14, 12, 212, -133, 655, 10, 5, 261, -731, 656, 7, 6, 77, -123,
    665, 16, 14, 13, -757, 672, 16, 4, 164, -747, 660, 16, 5, 12, -746, 671, 17, 16, 311, -745, 682,
    17, 6, 15, -730, 671, 17, 16, 220, -730, 684, 15, 10, 8, -714, 667, 13, 8, 25, -230, 670, 17,
    14, 144, -192, 667, 14, 10, 293, -117, 676, 13, 7, 287, -120, 688, 17, 16, 237, -106, 675, 11,
    7, 289, -106, 690, 18, 11, 98, -185, 675, 7, 6, 148, -293, 679, 14, 5, 99, -182, 691, 13, 9, 48,
    -227, 702, 16, 12, 132, -660, 706, 18, 12, 219, -661, 717, 15, 8, 8, -649, 706, 15, 8, 146,
    -131, 708, 24, 12, 29, -189, 716, 22, 12, 137, -292, 729, 17, 14, 251, -88, 727, 12, 9, 20,
    -157, 742, 24, 13, 97, 140, 734, 16, 11, 272, -81, 736, 10, 8, 209, -309, 735, 8, 6, 273, -110,
    740, 13, 8, 71, -285, 744, 9, 5, 279, -130, 755, 18, 12, 235, -63, 752, 12, 9, 291, -645, 784,
    12, 9, 190, -221, 793, 24, 7, 214, -169, 793, 9, 5, 20, 196, 796, 10, 5, 77, -16, 802, 11, 6,
    240, -347, 828, 23, 12, 39, 90, 855, 15, 11, 25, -538, 863, 12, 9, 214, 78, 868, 13, 8, 1, -504,
    878, 10, 7, 197, -504, 889, 16, 6, 136, -496, 877, 11, 9, 118, -495, 890, 16, 11, 191, 67, 876,
    11, 5, 257, -549, 880, 15, 9, 100, -516, 896, 22, 16, 94, -568, 898, 19, 12, 51, -529, 918, 9,
    8, 85, -381, 918, 15, 5, 42,
  ],
  ramp: [
    [75.3, -160.0],
    [49.0, -141.2],
    [20.7, -134.6],
    [-7.5, -143.1],
    [-35.7, -141.2],
    [-56.4, -122.4],
    [-59.2, -94.2],
    [-40.4, -56.5],
    [-2.8, -9.5],
    [39.5, 42.2],
    [63.1, 79.8],
    [58.4, 112.8],
    [30.1, 134.4],
    [-7.5, 150.4],
    [-31.0, 178.6],
    [-35.7, 216.2],
    [-24.4, 263.2],
    [-9.4, 310.3],
  ],
  strade: [
    [
      [-87.4, -108.3],
      [-115.6, -51.8],
      [-126.9, 4.6],
      [-127.9, 61.0],
      [-125.0, 136.3],
      [-139.1, 173.9],
      [-176.8, 202.1],
      [-203.1, 235.0],
      [-209.7, 286.7],
      [-212.5, 352.6],
      [-228.5, 382.7],
      [-261.4, 387.4],
      [-308.4, 382.7],
      [-355.5, 371.4],
      [-393.1, 347.9],
      [-426.0, 331.9],
      [-447.6, 347.9],
      [-477.7, 382.7],
      [-515.3, 388.3],
      [-590.6, 399.6],
    ],
    [
      [-447.6, 347.9],
      [-426.0, 380.8],
      [-383.7, 418.4],
      [-366.7, 456.0],
      [-369.6, 512.5],
      [-353.6, 568.9],
      [-336.7, 592.4],
      [-280.2, 594.3],
      [-233.2, 606.5],
      [-186.2, 642.3],
      [-172.1, 691.2],
      [-139.1, 742.9],
      [-45.1, 789.9],
      [20.7, 841.6],
      [53.7, 907.5],
    ],
    [
      [-172.1, 644.1],
      [-148.6, 578.3],
      [-139.1, 531.3],
      [-92.1, 465.4],
      [-45.1, 380.8],
      [-12.2, 315.0],
      [39.5, 258.5],
      [96.0, 173.9],
      [152.4, 89.2],
      [199.4, 14.0],
    ],
    [
      [32.0, -18.9],
      [44.3, -70.6],
      [81.9, -155.3],
      [152.4, -277.6],
    ],
    [
      [-109.1, 249.1],
      [-101.5, 296.2],
      [-78.0, 343.2],
      [-73.3, 380.8],
    ],
    [
      [-7.5, 53.5],
      [-35.7, 103.3],
      [-68.6, 173.9],
    ],
    [
      [-68.6, 173.9],
      [-63.9, 169.2],
    ],
  ],
  near: {
    x: -780,
    z: -515,
    d: 25,
    w: 48,
    o: -200,
    k: 50,
    b: 'GyWoJvIn8SjMKbMqfiscLJgs7CzLLDgsTSv+KXAoeCZCJEgiVyCZHnMd1xyTHHYcYBwoHNQbOBumGi4a9BnoGSMafhoXG7EbVBzSHDAdiB33HY4eIB/RH5AgGyGIIeshPCexKPwpAyvZK5ksTi3tLV0ulC5eLtAt3ix6K9Qp2CeDJVcjNiFIH/odUR0IHfUc+By9HDMcmxsXG64ajBqVGtkaTxvwG4UcLh2vHQoeax74HpEfNSDpIHEh9SFGIqUiUym9KgYs8SyzLVsu5y51L8YvzC9vL80u0y1pLLkqwShxJkAkCyL+H5Me0R2BHYEdih1PHa0cBByZG1kbNxtdG6gbKRzOHF8dBB6LHvgeYB/8H5YgNyHrIV8iuiL6IkMjRiuoLOItsi5OL+svWDCpMM0wsDAjMFEvOy7XLCkrNin+JukkuiKaICUfQR7pHewd2h2uHTkdiRwlHPwb7xsrHIccAR2aHTge4x5xHwUgbyAFIaEhOCLMIkYjciOsI9kjGy1RLmYvKTCkMB4xdDF+MXgxMjF2MH4vWC71LEQraClJJ0ElJyMMIZIfnh5DHiweAh7tHacdHR29HJkcqBzrHGId2x1dHhUfvx9cIAwhdyESIq4iNiOkI/wjOCRhJIokqS68L50wITGTMeMxEDLwMcAxUDFlMFYvNC7PLB8rWClkJ20laSN3IfMfBB+UHkseJB4cHvsdrh18HX0dkh3THUgewR5EH/QfhiBBIfQhXyL8Io0j9SNZJKEk8SQKJVYltS+WMDkxpDHmMQUyEzIBMtExLTE+MC4v/i2ALOcqOilZJ3IlgSOnITIgQR+7Hm4eVR5iHmUeQR43Hkkedx68HjMfzB9NIN8ghCEhIsEiOiOSIw8kjyThJDoleiW6JSAmLjDjMEkxmzG5Mcox2THUMaAxBzEZMP4uri0vLJ4q9CgpJ2slhyPFIWQgUR/AHpMehh6qHtEe0x7ZHvweQB+ZHxogvSA/Id4heyICI3kj4yMdJIYk4yQwJZUl0yVMJtgmTDDaMBMxQjFbMXMxiDGFMUkx1TDsL7suZi3bK0UqpSjoJkAlcyO4IWIgRB/EHrMesR7fHiIfTh9sH7IfACB5IP8gnSEyItgiXCPTIzAkdCS3JAUlMyV+JdclMSa9JmonQDCdMMEw2zDxMAgxIDEpMfwwlDCxL30uKy2IK/8pZyimJvwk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',
  },
  far: {
    r: 11400,
    d: 300,
    w: 77,
    o: -50,
    k: 20,
    b: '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',
  },
  cls: {
    x: -788.1,
    z: -522.1,
    d: 12,
    w: 100,
    h: 120,
    b: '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VTMBUMA8PVzAQ/1Z72fZpAE0damqqqqZqqEU8UT8FXf8wGsMxftVDKlWADGqmqqqZaqkVSAUDxUwAAAQEeV2JD2qmjyFqpqqqlaqpaoZAEIBBA8AB8xdXWUwVlr/naqqqqpWqqqqqVYFBU3JDBtQdl9BctZnUJaqqqqqaqZlZmlWBQNTNcA1QFabgX7dOUOppqqqqqqqA0BUFsD38FDAF0XlqaJuH1eUqqqqqqmqmgFUVgHAAxT0z9xM+tpaWj/Px5qlqqqqqpoFQFYUAUASCA8/gHZpWmU/f7SqqaqqqqqqAAVURQEME0XVAAG9ql3X/wGdWqqqqqqqqgAAAJAGACQE1AACnPXF8c1Tpxalqqqqqqoa8A8AE/AW0MGUA6cP2XZWXanWpaqqqqqaFvD/A1xARhRUdwNmR1p9k1qqxaqqqqqqVhrw/88PowAQk1uAVZ8a/4CmqpqqqqqqphU28P8PTFUAFFBZUM6U2idVpqqmqqqqqWpEFsD/DwBFANVJFNQPQDUZqaqqpaqqWqVqQCoA/A8EBQBVBAUEQ1FzG6mqaqWqqgaVamRqAAAARHEGFR/aUEODPpmqqlqWqpYZaCqoRVYVAFuaRlkQ+WXFs9KaqqpWpaaWBqgaqXOqWgerlkVWhb0qP3N+mqqqmqZqVhWoGqqpqapqpFpVQaa/GvRHvaqqqqplqhoZVJmqVZWq6ommqpFlAwBQWaCqqqqmqaWaGkWVqlYFqBpFqmpl6VRlupqvqqqqaZmppWZaoaoVA6AaNKqaqjZpquoaX6qqqmhpqmmqapBWFRVAOgWrVqp+lapa/F+lqmpkqWmlWqampikDFDUVq6qmn5qqSfNdpqpqp5Wqqtpqlanaz/l6paqm5qeqprnF/WmqVlqilmoZWZXW9n9lGlSZqvqpqmU1/cCTqlqpVqpaWaaaJtZPWhaViap+qqpVFjTdk6oZq1qpZlWVwo8alFlXZZCqT6qqVTUwwZ+qqqRqlVp6qvy/BmT2ZGqg6peqWhTwDP1AqmqRWqmaadn8f4Yl8KuqlPqlplpBNnwAEKqqjlqoqlfzl9eppUFoapZ2qZZWnz5QEzCpVXqqnVr+z49zqXWQqaqaX6pqWoFFEB8XqP/rppFaN/AP//n/mqmq6pCqqqpmAFD8VJcCZKRGWhXAXz82kaqopvqlqqpqqmqpRkWpBqRhGlkG3B/XFZVqqKp+qpWqqqlpmqoWpxagkWplys/M1wyYaqmqn6qpqqql2tqpapFZlFqpkQn//BkVwGpp6qeqqqqqqlpqaqo2a5YqqXYWX/d3Fqmnpv6qqqqqqaqZqqqqqqyaqasaWYw/1aZ6n2pPqqqqaq9apqqaqqoCaqquam2XMhyr+pXqp5qqat2gWqaqlqqqGqqntqqlqTbfqaql9qqaWleqn2qmqpGqqqqkn1qplpnaX6mqWr+qr71qqdaqqqqSqapqZQ9pqFpqF1Wpquqr6tGnaqqmr6qqoamqqtUllaveaRpZqZr6qtr0l1WpqqqqqqWaqqoWGZiVXKsKaaplvao+8adVlaqqqqqpmqqqukmqfWWtFpWq2qeqSsyWWZSqqqpdmaqqqnqqqnZYrCl1',
  },
};

;
// Linea: Via Ferrovia Est ad Altofonte. Asse, gallerie, case e strade © OpenStreetMap contributors
// (ODbL), via Overture Maps; quote AWS Terrain Tiles (Mapzen); vegetazione dalle foto aeree Esri.
// La salita (sal) è la tendenza delle quote AWS su 900 m: i valori punto per punto seguono il
// fianco della collina, non la strada.
const LINEA = {
  x: [
    -227.18, -225.9, -224.59, -223.27, -221.93, -220.59, -219.24, -217.89, -216.52, -215.13,
    -213.71, -212.23, -210.7, -209.1, -207.43, -205.67, -203.83, -201.88, -199.81, -197.59, -195.2,
    -192.64, -189.89, -186.95, -183.85, -180.57, -177.14, -173.56, -169.84, -166.0, -162.05,
    -158.02, -153.93, -149.78, -145.57, -141.31, -136.98, -132.58, -128.11, -123.56, -118.92,
    -114.22, -109.45, -104.62, -99.75, -94.83, -89.89, -84.92, -79.94, -74.95, -69.95, -64.95,
    -59.95, -54.95, -49.95, -44.96, -39.96, -34.96, -29.96, -24.96, -19.97, -14.97, -9.98, -4.99,
    0.0, 4.98, 9.95, 14.92, 19.88, 24.84, 29.79, 34.75, 39.71, 44.67, 49.63, 54.6, 59.57, 64.55,
    69.54, 74.54, 79.54, 84.53, 89.52, 94.49, 99.45, 104.38, 109.29, 114.19, 119.06, 123.92, 128.75,
    133.56, 138.35, 143.11, 147.83, 152.51, 157.17, 161.79, 166.39, 170.98, 175.56, 180.14, 184.72,
    189.3, 193.88, 198.48, 203.1, 207.74, 212.43, 217.16, 221.93, 226.74, 231.59, 236.46, 241.35,
    246.27, 251.22, 256.19, 261.18, 266.18, 271.18, 276.17, 281.16, 286.13, 291.08, 296.0, 300.89,
    305.74, 310.54, 315.29, 319.97, 324.59, 329.16, 333.68, 338.16, 342.62, 347.05, 351.47, 355.89,
    360.3, 364.7, 369.1, 373.49, 377.86, 382.24, 386.6, 390.96, 395.32, 399.68, 404.04, 408.4,
    412.75, 417.11, 421.47, 425.83, 430.18, 434.54, 438.9, 443.25, 447.61, 451.97, 456.33, 460.68,
    465.04, 469.4, 473.75, 478.11, 482.47, 486.83, 491.18, 495.54, 499.9, 504.25, 508.61, 512.97,
    517.33, 521.68, 526.04, 530.4, 534.75, 539.11, 543.47, 547.83, 552.18, 556.54, 560.9, 565.25,
    569.61, 573.97, 578.32, 582.67, 587.01, 591.33, 595.61, 599.85, 604.01, 608.08, 612.04, 615.85,
    619.53, 623.06, 626.44, 629.7, 632.81, 635.78, 638.61, 641.28, 643.8, 646.15, 648.31, 650.27,
    652.04, 653.63, 655.06, 656.35, 657.54, 658.64, 659.64, 660.57, 661.42, 662.2, 662.93, 663.62,
    664.3, 664.96, 665.61, 666.27, 666.92, 667.57, 668.23, 668.88, 669.53, 670.19, 670.85, 671.51,
    672.2, 672.9, 673.65, 674.45, 675.32, 676.25,
  ],
  z: [
    163.39, 158.56, 153.73, 148.91, 144.09, 139.27, 134.46, 129.64, 124.84, 120.03, 115.24, 110.46,
    105.7, 100.97, 96.25, 91.57, 86.92, 82.32, 77.77, 73.29, 68.9, 64.61, 60.43, 56.38, 52.46,
    48.68, 45.05, 41.56, 38.22, 35.02, 31.95, 28.99, 26.12, 23.34, 20.63, 18.02, 15.51, 13.13, 10.9,
    8.84, 6.96, 5.27, 3.77, 2.47, 1.35, 0.43, -0.31, -0.88, -1.3, -1.6, -1.8, -1.93, -1.98, -1.98,
    -1.94, -1.85, -1.74, -1.6, -1.46, -1.3, -1.13, -0.92, -0.68, -0.37, 0.0, 0.45, 0.97, 1.55, 2.17,
    2.82, 3.48, 4.14, 4.8, 5.44, 6.05, 6.62, 7.13, 7.56, 7.89, 8.08, 8.12, 7.98, 7.64, 7.12, 6.43,
    5.61, 4.69, 3.66, 2.55, 1.36, 0.09, -1.27, -2.72, -4.26, -5.91, -7.65, -9.48, -11.39, -13.34,
    -15.33, -17.33, -19.34, -21.35, -23.36, -25.35, -27.32, -29.24, -31.08, -32.82, -34.44, -35.93,
    -37.29, -38.54, -39.67, -40.68, -41.56, -42.28, -42.81, -43.14, -43.27, -43.2, -42.96, -42.56,
    -42.0, -41.3, -40.44, -39.41, -38.19, -36.8, -35.22, -33.47, -31.56, -29.53, -27.39, -25.17,
    -22.9, -20.59, -18.26, -15.91, -13.56, -11.19, -8.81, -6.41, -3.99, -1.57, 0.87, 3.31, 5.76,
    8.21, 10.67, 13.12, 15.57, 18.02, 20.48, 22.93, 25.38, 27.83, 30.29, 32.74, 35.19, 37.64, 40.1,
    42.55, 45.0, 47.45, 49.91, 52.36, 54.81, 57.26, 59.72, 62.17, 64.62, 67.07, 69.53, 71.98, 74.43,
    76.88, 79.34, 81.79, 84.24, 86.69, 89.15, 91.6, 94.05, 96.5, 98.96, 101.41, 103.86, 106.32,
    108.78, 111.24, 113.73, 116.25, 118.82, 121.48, 124.25, 127.15, 130.21, 133.44, 136.83, 140.37,
    144.05, 147.85, 151.76, 155.78, 159.9, 164.13, 168.45, 172.86, 177.37, 181.97, 186.64, 191.39,
    196.18, 201.01, 205.86, 210.74, 215.64, 220.55, 225.48, 230.42, 235.37, 240.32, 245.27, 250.23,
    255.18, 260.14, 265.1, 270.06, 275.01, 279.97, 284.93, 289.88, 294.84, 299.8, 304.75, 309.7,
    314.64, 319.58, 324.5, 329.41,
  ],
  a: 320,
  quota: 450.6,
  sal: 0.0284,
  far: [-530.2, 1216.6],
  gal: [-203, 734],
  case: [
    265, 379, 23, 12, -78, 175, 386, 8, 5, -31, 135, 399, 9, 7, -4, 4, 295, 7, 7, 149, 34, 293, 17,
    13, 5, 131, 351, 14, 10, -15, 113, 349, 17, 10, 3, 265, 350, 24, 13, -38, 258, 327, 15, 13, -59,
    236, 346, 19, 14, 101, 313, 315, 14, 11, 120, 312, 296, 29, 10, -10, 233, 296, 15, 14, 102, 242,
    239, 19, 13, 69, 285, 209, 10, 7, 73, 239, 184, 9, 5, -20, 179, 188, 14, 13, -64, 113, 202, 17,
    13, -19, 44, 193, 8, 6, -42, 17, 194, 8, 5, -95, 3, 203, 39, 11, 38, -21, 212, 17, 4, -121, -29,
    223, 43, 13, -125, -234, 147, 14, 10, 27, -307, -19, 13, 6, 95, -314, -17, 7, 6, 98, -310, -12,
    7, 6, -67, -321, -7, 12, 5, 102, -324, -1, 6, 6, -60, -325, 28, 7, 6, -63, -320, 23, 8, 8, 94,
    -325, 12, 7, 6, 98, -306, 14, 8, 6, 93, -315, 5, 8, 7, -60, -320, 9, 7, 6, 100, -329, 2, 7, 5,
    100, -328, -7, 7, 6, 97, -292, -121, 9, 7, 77, -278, -123, 8, 6, 81, -272, -129, 12, 8, -72,
    -277, -175, 8, 6, -75, -230, -174, 14, 10, 82, -221, -181, 12, 11, -75, -209, -189, 16, 7, -75,
    -180, -195, 9, 5, -75, -202, -204, 19, 14, 82, -193, -211, 18, 10, 77, -152, -211, 15, 7, 97,
    -159, -211, 8, 5, 95, -162, -207, 11, 5, 93, -167, -203, 11, 8, 89, -171, -197, 14, 8, 87, -174,
    -188, 13, 8, 86, -193, -181, 14, 8, -73, -180, -186, 18, 4, 82, -200, -172, 10, 9, 82, -206,
    -165, 15, 9, 80, -212, -157, 14, 13, 82, -238, -166, 13, 12, 82, -245, -157, 13, 9, -75, -220,
    -149, 14, 10, 83, -229, -141, 14, 14, 83, -263, -137, 12, 7, -77, -239, -132, 14, 12, 82, -150,
    -140, 9, 4, -39, -156, -130, 18, 10, 113, -165, -127, 15, 11, 104, -173, -120, 18, 11, 88, -179,
    -115, 18, 7, 74, -189, -114, 8, 4, -87, -183, -109, 11, 8, 69, -188, -104, 19, 7, 57, -197, -99,
    12, 5, -108, -156, -97, 18, 11, 120, -170, -84, 15, 8, 121, -176, -77, 14, 9, 121, -206, -81,
    19, 16, -81, -218, -74, 12, 11, 101, -246, -86, 10, 5, -50, -249, -89, 10, 4, -54, -253, -100,
    14, 6, -55, -266, -101, 9, 6, 104, -256, -105, 15, 7, -53, -245, -97, 23, 13, -53, -249, -116,
    10, 9, -56, -260, -111, 15, 6, -53, -287, -115, 8, 6, 84, -294, -108, 13, 8, -73, -272, -99, 13,
    7, 100, -277, -96, 13, 5, 95, -303, -100, 12, 7, -70, -309, -94, 7, 6, 86, -306, -74, 12, 12,
    87, -298, -78, 16, 6, 91, -325, -80, 13, 7, -74, -318, -86, 6, 6, 82, -295, -83, 13, 6, 91,
    -290, -86, 13, 6, 94, -282, -89, 19, 11, 95, -274, -70, 13, 12, 91, -327, -52, 7, 6, 84, -326,
    -60, 7, 7, -71, -320, -65, 7, 7, 86, -301, -23, 13, 9, 95, -279, -40, 13, 7, 99, -273, -44, 12,
    7, 101, -282, -37, 9, 6, 87, -269, -30, 8, 8, 109, -294, -29, 12, 10, 88, -275, -26, 9, 7, 108,
    -262, -31, 7, 5, -45, -245, -44, 8, 5, 111, -249, -41, 8, 4, 104, -268, -47, 13, 7, 108, -262,
    -49, 9, 6, 103, -252, -56, 12, 7, 106, -257, -52, 10, 6, 102, -241, -62, 13, 7, 113, -246, -59,
    13, 6, 106, -236, -65, 13, 5, 112, -231, -67, 12, 6, 115, -225, -69, 12, 7, 111, -189, -63, 17,
    13, -66, -145, -104, 16, 11, 123, -127, -103, 9, 6, -34, -120, -115, 16, 12, 125, -131, -113,
    15, 14, 123, -148, -136, 9, 5, -39, -141, -141, 10, 9, -39, -131, -141, 16, 10, 119, -107, -120,
    17, 15, -34, -95, -124, 15, 9, 121, -86, -126, 13, 11, 123, -68, -131, 14, 11, -32, -71, -137,
    10, 4, -32, -69, -164, 11, 6, -17, -90, -158, 12, 6, 119, -97, -153, 17, 11, 119, -106, -148,
    14, 10, 116, -109, -156, 10, 4, -32, -122, -145, 17, 11, 117, -146, -215, 15, 7, 99, -65, -203,
    14, 12, 148, -66, -186, 8, 8, 141, 17, -216, 13, 8, 130, 133, -198, 17, 7, 24, 190, -211, 17,
    10, 40, 241, -200, 21, 7, 42, -134, 142, 11, 8, 27, 113, 173, 39, 19, -124, 168, 165, 8, 5, 115,
    232, 126, 14, 11, -28, 298, 123, 9, 5, -20, 274, 145, 20, 19, 0, 244, 153, 21, 19, -128, 293,
    168, 20, 19, -23, 778, 68, 43, 13, 68, 796, 33, 16, 13, 119, 784, 16, 13, 12, -22, 730, -7, 16,
    13, 58, 701, -75, 6, 6, 1, 713, -84, 14, 11, -153, 766, -68, 14, 9, -116, 815, -20, 9, 8, 117,
    838, -43, 14, 11, 124, 929, -24, 7, 7, 65, 929, -28, 13, 9, -74, 965, -33, 10, 7, -65, 974, -22,
    9, 7, -67, 954, -47, 10, 8, -58, 950, -86, 6, 5, 88, 866, -93, 7, 6, -52, 863, -83, 11, 4, -87,
    854, -80, 23, 13, -105, 821, -82, 7, 5, 49, 892, -129, 7, 4, 115, 898, -132, 9, 6, 96, 912,
    -139, 9, 5, 119, 884, -148, 17, 7, 82, 862, -170, 10, 9, 110, 850, -185, 28, 15, 96, 877, -171,
    9, 6, -40, 1012, 24, 10, 8, -103, 950, 22, 13, 2, 80, 952, 3, 15, 7, -76, 828, -5, 24, 17, -36,
    914, 25, 12, 11, -103, 928, 75, 14, 10, -3, 974, 49, 12, 11, -27, 1026, 119, 13, 12, -58, 879,
    83, 16, 15, 31, 834, 112, 9, 4, -2, 826, 109, 7, 5, 55, 934, 168, 10, 6, 55, 925, 163, 11, 9,
    -115, 1005, 132, 8, 6, -86, 1032, 131, 10, 9, 87, 1024, 143, 10, 7, 33, 692, 252, 10, 10, -92,
    536, 295, 12, 6, -5, 482, 316, 8, 6, -31, 350, 282, 14, 8, -97, 347, 309, 22, 21, -37, 782, 407,
    15, 5, 59, 703, 430, 26, 10, 58, 657, 458, 16, 10, 21, 356, 423, 19, 12, -40, 559, 510, 17, 16,
    58, 637, 537, 17, 13, 79, 661, 544, 6, 6, -83, 879, 529, 19, 9, 133, 895, 519, 24, 20, 156, 820,
    387, 40, 12, 0, 995, 415, 12, 6, 10, 716, -244, 38, 17, 110, 555, -243, 13, 10, 39, 185, -386,
    24, 17, 15, 29, -316, 15, 8, 114, 20, -310, 14, 14, 110, 9, -305, 11, 9, -52, -6, -294, 13, 8,
    88, 1, -296, 18, 10, 105, 2, -270, 10, 7, -36, 2, -277, 7, 7, 119, 6, -256, 15, 11, 117, -46,
    -261, 10, 5, -35, -81, -242, 15, 14, 128, -69, -247, 11, 11, -26, -55, -249, 18, 14, 125, -43,
    -253, 12, 11, 123, -41, -246, 11, 4, -35, -67, -239, 11, 7, -23, -100, -237, 26, 19, -34, -117,
    -236, 9, 7, 117, -140, -218, 16, 7, 103, -123, -233, 10, 8, 117, -146, -244, 17, 11, 96, -126,
    -251, 8, 8, 112, -133, -245, 11, 7, -55, -94, -244, 10, 5, -27, -117, -256, 13, 10, -38, -92,
    -265, 12, 11, -36, -106, -261, 11, 10, -40, -119, -272, 11, 9, 116, -82, -269, 11, 10, 113, -70,
    -276, 13, 12, 118, -50, -285, 10, 6, 116, -32, -300, 8, 5, -51, -31, -304, 15, 12, -51, -20,
    -318, 15, 9, 96, -12, -324, 15, 10, 96, 9, -330, 10, 6, -72, 2, -327, 12, 8, -71, 34, -320, 19,
    6, 122, 42, -324, 17, 11, 124, 0, -342, 12, 8, -78, -23, -381, 13, 6, 0, -22, -384, 13, 7, -52,
    -11, -390, 7, 6, 121, -154, -386, 18, 14, 37, -179, -381, 14, 11, 19, -153, -240, 17, 9, 106,
    -163, -237, 16, 10, 105, -177, -221, 11, 11, 91, -187, -218, 19, 9, 80, -321, -291, 7, 5, 54,
    -274, -314, 24, 9, 2,
  ],
  strade: [
    [
      [204, -640],
      [175, -596],
      [137, -548],
      [69, -476],
      [31, -441],
      [-10, -409],
      [-114, -334],
      [-209, -274],
      [-262, -245],
      [-307, -225],
      [-402, -191],
      [-529, -161],
      [-640, -149],
    ],
    [
      [292, 341],
      [301, 336],
      [306, 326],
      [305, 316],
      [294, 299],
      [286, 276],
      [274, 250],
      [245, 211],
      [245, 206],
      [250, 205],
      [284, 223],
      [307, 230],
      [323, 227],
      [334, 219],
      [340, 196],
      [339, 192],
      [329, 189],
      [303, 195],
      [291, 191],
    ],
    [
      [310, 392],
      [306, 391],
      [304, 389],
      [292, 341],
      [277, 304],
      [270, 298],
      [187, 269],
    ],
    [
      [187, 269],
      [180, 264],
      [174, 253],
      [168, 222],
      [159, 200],
      [159, 182],
      [170, 171],
      [194, 159],
      [223, 141],
      [275, 130],
      [253, 149],
      [256, 159],
      [262, 161],
      [275, 161],
      [286, 155],
      [284, 161],
      [269, 177],
    ],
    [
      [-3, -177],
      [32, -188],
      [65, -196],
      [86, -208],
      [113, -249],
      [121, -252],
      [201, -218],
      [238, -209],
      [279, -194],
      [332, -188],
      [360, -178],
      [377, -167],
      [412, -138],
      [442, -110],
      [466, -93],
      [588, -33],
      [673, 31],
      [728, 66],
      [781, 95],
    ],
    [
      [479, 268],
      [478, 246],
      [462, 163],
      [457, 152],
      [447, 144],
      [360, 103],
      [317, 73],
      [304, 68],
      [286, 67],
      [250, 73],
      [196, 89],
      [116, 123],
    ],
    [
      [632, 151],
      [640, 151],
      [652, 169],
      [669, 202],
      [667, 207],
      [661, 205],
      [652, 195],
      [645, 191],
      [598, 180],
      [595, 182],
      [595, 186],
      [614, 208],
      [634, 228],
      [677, 247],
    ],
    [
      [509, 288],
      [513, 295],
      [513, 304],
      [509, 317],
      [504, 322],
      [496, 328],
      [425, 365],
      [404, 380],
      [397, 396],
      [397, 416],
      [405, 436],
      [417, 451],
      [481, 513],
      [504, 528],
      [633, 569],
      [765, 606],
      [793, 610],
      [811, 607],
      [828, 598],
      [878, 554],
      [903, 539],
      [969, 509],
    ],
    [
      [969, 509],
      [748, 439],
      [717, 418],
      [704, 405],
      [696, 394],
      [683, 361],
    ],
    [
      [1140, 320],
      [1006, 245],
      [928, 223],
      [898, 217],
      [873, 203],
      [781, 95],
    ],
    [
      [781, 95],
      [708, 19],
      [703, 12],
      [700, -4],
      [707, -24],
      [724, -33],
      [734, -34],
      [744, -32],
      [812, 13],
      [821, 15],
      [832, 13],
      [840, 10],
      [848, -1],
      [888, -88],
      [890, -101],
    ],
    [
      [370, 640],
      [361, 627],
      [325, 564],
      [324, 552],
      [329, 537],
      [337, 527],
      [343, 514],
      [342, 502],
      [316, 437],
      [308, 367],
      [313, 355],
      [323, 346],
      [372, 332],
      [408, 318],
      [452, 299],
      [472, 286],
    ],
    [
      [1140, 75],
      [1121, 65],
      [1099, 66],
      [1085, 61],
      [1058, 64],
      [1017, 39],
      [998, 36],
      [988, 32],
      [981, 26],
      [959, -3],
      [941, -49],
      [922, -77],
      [895, -100],
      [890, -101],
    ],
    [
      [745, -229],
      [730, -257],
      [713, -328],
      [705, -343],
      [670, -387],
      [608, -456],
      [565, -508],
      [556, -528],
      [552, -546],
      [554, -569],
      [574, -612],
      [592, -640],
    ],
    [
      [890, -101],
      [885, -115],
      [822, -180],
      [786, -204],
      [766, -214],
      [745, -229],
    ],
    [
      [447, -497],
      [480, -466],
      [497, -454],
      [542, -431],
      [566, -410],
      [667, -348],
      [690, -329],
      [698, -321],
      [706, -305],
      [710, -281],
      [717, -261],
      [727, -244],
      [737, -232],
      [745, -229],
    ],
    [
      [362, -567],
      [358, -549],
      [359, -534],
      [361, -521],
      [372, -497],
      [409, -472],
      [480, -429],
      [546, -386],
      [575, -346],
      [585, -327],
      [587, -314],
      [586, -307],
      [583, -301],
      [551, -264],
      [538, -259],
      [523, -260],
      [458, -289],
      [429, -295],
      [302, -314],
      [279, -320],
      [256, -328],
      [213, -357],
      [194, -366],
      [171, -370],
      [146, -368],
      [106, -362],
      [55, -349],
      [34, -340],
      [-38, -281],
      [-54, -266],
      [-76, -257],
      [-108, -249],
      [-130, -239],
      [-172, -210],
      [-382, -16],
      [-426, 15],
      [-431, 21],
    ],
    [
      [-3, -177],
      [-6, -168],
      [-15, -163],
      [-142, -120],
      [-158, -113],
      [-171, -101],
      [-188, -76],
      [-201, -64],
    ],
    [
      [3, 155],
      [116, 123],
    ],
    [
      [116, 123],
      [78, 150],
      [57, 180],
      [55, 189],
      [61, 199],
      [113, 231],
    ],
    [
      [3, 155],
      [-2, 171],
      [4, 186],
      [20, 203],
      [40, 216],
      [52, 229],
      [64, 233],
      [67, 241],
      [62, 278],
      [55, 281],
      [32, 281],
      [13, 293],
    ],
    [
      [-412, 95],
      [-405, 62],
      [-397, 46],
      [-373, 19],
      [-286, -48],
      [-253, -67],
      [-221, -82],
      [-215, -88],
      [-192, -121],
      [-174, -136],
      [-132, -154],
      [-92, -166],
      [-3, -177],
    ],
    [
      [-222, 358],
      [-223, 366],
      [-230, 373],
      [-236, 388],
      [-235, 391],
      [-224, 397],
      [-221, 396],
      [-214, 389],
      [-210, 391],
      [-206, 414],
      [-215, 435],
      [-208, 444],
    ],
    [
      [-264, 432],
      [-263, 397],
      [-258, 387],
      [-189, 330],
      [-121, 289],
      [-82, 257],
      [-74, 247],
      [-69, 236],
      [-58, 193],
      [-54, 181],
      [-47, 172],
      [-32, 166],
      [3, 155],
    ],
  ],
  near: {
    x: -650,
    z: -650,
    d: 25,
    w: 73,
    o: -250.6,
    k: 50,
    b: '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nSLAIYwgOR+wHR4csRpxGW8YURdLFkkVYRTRE6ETzBMfFL8UwhXkFi0YYRmOGqUbsxzfHTEfpCCJIqgk1yYuKYQrvC0QMEYyqTSfFDsUzROHE2QTXRNgE4wT0RMZFIEU8xR3FRoWuxZ6F2EYRhl5GsIb+BwEHtoevB+QIDohHiL6Ivwj3iRDJYYlxCXOJbQljSU4JZkknSNQIrwgHx+ZHR4c+xrSGaMYXxcvFmYVDRX1FN8UFBXiFfMWFxgzGVUabhuCHJsdtB7ZH2IhESP7JDsnpikBLHIusDDNMvwUlRQzFPwT9RP3E/4TNBSYFAEVehUYFsEWbRcYGAIZEhotG4cc6x0fHykgACHfIa0iTyMKJLIkayVBJuMmWCeYJ70nzCfZJ8knWSd6JkYlyyMvIrcgOB/0HbocbhsMGrEYnxcHF5gWGBb6FYMWeRdfGGcZaxp7G2scTB1JHiEfTyCjISojNSWeJw0qjizeLtQwTRXYFJkUjRSOFJMUvhQgFYkV9BWVFlcXCxjgGLsZyRrtG1Adzx4xIGYhciJIIxkkxyRrJSYmvCZJJ/QnjygxKbEpEypDKl0qWyr7KTQpKCjBJlkl5CNyIj4h3x9sHgEdhRtDGmQZxxgeGLAX4heMGD4Z+xnXGq8bZhw0HecdgB41Hz8gjyF4I7klFiiFKr8spS6mFT8VGBUdFTcVZhW6FTAWuhZIF/MXvRiOGXMaeBuwHP8djx8KIU8ijyO4JIwlWib/JqAnVij8KIop/imHKkUr9SuCLNMs8yzrLI0swiu+KpApZCgXJ80lpiQ7I4Qh8x9vHgwdHRxgG6waBhq5GfYZYhrrGnYbBhyKHC0dxx0FHmceHx8iIMAhziMOJlUoaypFLCAW3hXbFQAWQhagFgEXbhcIGMMYcRk8GjkbORxOHb0eMSCsIR8jUCSVJc8mpyd9KDsp4ymwKlkr6ytNLLosaC0iLrguOy+SL4kvIi9pLmktYCxjKyQq+ijcJ3AmrCTfIjoh1R/THggeSx16HOAbqRu8GwccWxylHPMcKB2JHcAdsx0oHu8eNyDrIe4jFyYGKNUpuBajFswWGxeIF/0XcBj5GJUZThoRG+Yb+RwpHk0fuyA7Iq4jJiWCJsEn4SipKZEqZisSLO4sji0cLocu8i6MLzwwwjBcMdgx3zGNMe4wFzAnL0suOC0kLBortSnHJ7sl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',
  },
  cls: {
    x: -648,
    z: -648,
    d: 12,
    w: 150,
    h: 108,
    b: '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',
  },
};

;
// Le strade della drag race, tutte da luoghi reali. "drag" è la SS624 allo svincolo di Pioppo,
// "linea" è Via Ferrovia Est.
// sez: sezione della strada se diversa dalla statale (hw mezza larghezza, cor centro corsia, bor
// limite del bordo, riga riga bianca, inv soglia di invasione).
// curve: le curve vere limitano la velocità. frena: frenata automatica dopo il traguardo. fine:
// dove stanno le barriere di fondo
// temp: media in °C (dt: escursione), alt: quota in metri, um: umidità minima e massima, vento:
// [medio, variazione] in m/s, tra: vento di traverso, mu: aderenza del fondo, dist: traguardi
const DRAGDEF = {
  id: 'drag',
  name: 'Ponte a Ponte',
  breve: 'Ponte a Ponte',
  place: 'Altofonte (PA)',
  temp: 24,
  dt: 10,
  alt: 250,
  bump: 0.25,
  um: [35, 85],
  vento: [0, 4.2],
  tra: 1,
  mu: 1,
  dist: [150, 201, 402, 605],
  sky: ['#2a66b4', '#e9d9bf'],
  sunC: '#ffdcae',
  sun: [-0.75, 0.36, 0.45],
  hemi: '#8f8166',
  // luce del nuovo motore grafico: cielo a mezza altezza, forza del sole, del cielo e della mappa
  // dei riflessi, colori di terra e alberi che si riflettono
  luce: {
    medio: '#9dbbd8',
    sole: 3.9,
    cielo: 1.75,
    env: 1.1,
    esp: 1.06,
    terra: '#8d7a52',
    bosco: '#4c5836',
    foschia: [30, 2300],
  },
  d: 'Salita vera, verso il viadotto. Si parte sotto il cavalcavia.',
  f: 'Quote: Mapzen/AWS Terrain Tiles. Case, vegetazione e tracciato ricavati da foto aeree Esri.',
};

const LINEADEF = {
  id: 'linea',
  name: 'Linea',
  breve: 'Linea',
  place: 'Altofonte (PA)',
  temp: 22,
  dt: 9,
  alt: 450,
  bump: 0.4,
  um: [40, 85],
  vento: [0, 2.6],
  tra: 0.5,
  mu: 0.985,
  dist: [150, 201, 402, 497],
  sky: ['#2f74c4', '#dfe3dc'],
  sunC: '#ffe0b4',
  sun: [-0.8, 0.52, -0.24],
  hemi: '#6f7448',
  sez: { hw: 3, cor: 1.4, bor: 2.65, riga: 2.3, inv: 0.1 },
  curve: 1,
  frena: 0.8,
  fine: 716,
  luce: {
    medio: '#a6c3dc',
    sole: 4.3,
    cielo: 1.9,
    env: 1,
    esp: 1.1,
    terra: '#7d6644',
    bosco: '#3c4f2a',
    foschia: [30, 2500],
  },
  d:
    'Via Ferrovia Est, la vecchia ferrovia nella pineta. Stretta, in salita e con due ' +
    'curve vere: con i motori grossi si chiude il gas.',
  f:
    'Strada, gallerie e case: © OpenStreetMap contributors (ODbL) e Overture Maps. ' +
    'Quote: Mapzen/AWS Terrain Tiles, con salita media stimata. Vegetazione ricavata da ' +
    'foto aeree Esri. Larghezza: relazione della Città Metropolitana di Palermo.',
};

const RETTI = [DRAGDEF, LINEADEF];
const DRAGLEN = { 150: '150 m', 201: '1/8 di miglio', 402: '1/4 di miglio' };
const distN = d => DRAGLEN[d] || 'Tutto, ' + String(d).replace(/(\d)(\d{3})$/, '$1.$2') + ' m';
const strada = id => RETTI.find(r => r.id === id) || DRAGDEF;

// Distanza scelta, se quella strada ce l'ha; altrimenti la più vicina
const distPer = (D, d) =>
  D.dist.includes(d) ? d : D.dist.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));

const vie = {};
const via3d = D => vie[D.id] || (vie[D.id] = new DragRoad(D)); // tracciati già calcolati
const pendenza = (D, d) => via3d(D).Y(d) / d;

const u16 = b => {
  const s = atob(b);
  const a = new Uint16Array(s.length / 2);

  for (let i = 0; i < a.length; i++) {
    a[i] = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8);
  }

  return a;
};

// d positivo = lato destro nel senso di marcia (corsia del giocatore). s = 0 alla partenza
class DragRoad {
  constructor(def = DRAGDEF) {
    const D = (this.D = def.id === 'linea' ? LINEA : PIOPPO);
    const [fx, fz] = D.far.length ? D.far : [0, 0];
    this.def = def;
    this.ds = 5;
    Object.assign(this, { hw: 5.6, cor: 2.6, bor: 5.75, riga: 4.9, inv: 0.25 }, def.sez);
    this.x = [];
    this.z = [];
    this.y = [];
    this.h = [];

    if (D.sal) {
      this.A = D.a;
      this.x = D.x;
      this.z = D.z;
      this.y = D.x.map((_, i) => (i * 5 - D.a) * D.sal);
    } else {
      this.punti(D);
    }

    const n = (this.N = this.x.length);

    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 2);
      const b = Math.min(n - 1, i + 2);
      this.h.push(Math.atan2(this.z[b] - this.z[a], this.x[b] - this.x[a]));
    }

    if (!D.sal) {
      this.impalcato();
    }

    const g = (o, cl) => {
      const d = u16(o.b);
      const h = Math.round(d.length / o.w);
      const x0 = o.r ? -o.r : o.x;
      const z0 = o.r ? -o.r : o.z;

      return (x, z) => {
        const u = (x - x0) / o.d;
        const v = (z - z0) / o.d;

        if (cl && (u < 0 || v < 0 || u > o.w - 1 || v > h - 1)) {
          return null;
        }

        const U = clamp(u, 0, o.w - 1.001);
        const V = clamp(v, 0, h - 1.001);
        const i = U | 0;
        const j = V | 0;
        const a = U - i;
        const b = V - j;
        const q = j * o.w + i;
        return (
          ((d[q] * (1 - a) + d[q + 1] * a) * (1 - b) +
            (d[q + o.w] * (1 - a) + d[q + o.w + 1] * a) * b) /
            o.k +
          o.o
        );
      };
    };

    const fa = g(PIOPPO.far);
    this.near = g(D.near, true);
    this.far = (x, z) => fa(x + fx, z + fz);

    if (D.sal) {
      let k = this.x.map((x, i) => this.dem(x, this.z[i]) - this.y[i]);

      for (let r = 0; r < 3; r++) {
        k = k.map((v, i) => (k[Math.max(0, i - 1)] + v + k[Math.min(this.N - 1, i + 1)]) / 3);
      }

      this.sc = k;
    }
  }

  punti(D) {
    const n = (D.x.length - 1) * 2 + 1;
    this.A = D.a;

    for (let i = 0; i < n; i++) {
      const k = i >> 1;
      const f = (i & 1) / 2;
      const g = a => (f ? (a[k] + a[k + 1]) / 2 : a[k]);
      this.x.push(g(D.x));
      this.z.push(g(D.z));
      this.y.push(g(D.y));
    }
  }

  // SS624 oltre l'arrivo: le quote del terreno scendono nel vallone, ma il viadotto vero sale con
  // pendenza costante. Si tocca solo dopo i 620 m
  impalcato() {
    const i0 = (620 + this.A) / 5;
    const i1 = (1105 + this.A) / 5;
    const y0 = this.y[i0];
    const g0 = (this.y[i0] - this.y[i0 - 2]) / 10;
    const g = (this.y[i1] - y0 - g0 * 40) / (1105 - 620 - 40);
    const d = [];
    let y = y0;

    for (let i = i0 + 1; i < this.N0(); i++) {
      const s = (i - i0) * 5;

      if (i <= i1) {
        y += 5 * lerp(g0, g, clamp(s / 80, 0, 1));
        d.push(y);
      } else {
        d.push(this.y[i] + y - this.y[i1]);
      }
    }

    d.forEach((v, k) => (this.y[i0 + 1 + k] = v));
  }

  N0() {
    return this.x.length;
  }

  // trincea prima dell'arrivo: altezza dei muri ai lati (misurata sulle foto aeree)
  taglio(s) {
    const k = (a, b) => {
      const t = clamp((s - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };

    return this.def.id === 'drag'
      ? 5.35 * (0.5 * k(536, 548) + 0.5 * k(548, 574)) * (1 - k(612, 654))
      : 0;
  }

  ix(s) {
    const u = clamp((s + this.A) / this.ds, 0, this.N - 1.001);
    return [u | 0, u % 1];
  }

  Y(s) {
    const [i, t] = this.ix(s);
    return lerp(this.y[i], this.y[i + 1], t);
  }

  grade(s) {
    return (this.Y(s + 6) - this.Y(s - 6)) / 12;
  }

  curv(s) {
    const [i] = this.ix(s);
    const a = Math.max(0, i - 3);
    const b = Math.min(this.N - 1, i + 3);
    return angD(this.h[b], this.h[a]) / ((b - a) * this.ds);
  }

  at(s, d = 0) {
    const [i, t] = this.ix(s);
    const h = this.h[i] + angD(this.h[i + 1], this.h[i]) * t;
    return {
      x: lerp(this.x[i], this.x[i + 1], t) - Math.sin(h) * d,
      z: lerp(this.z[i], this.z[i + 1], t) + Math.cos(h) * d,
      h,
      y: this.Y(s),
    };
  }

  loc(x, z) {
    let b = 0;
    let m = 1e9;

    for (let i = 0; i < this.N; i += 3) {
      const q = (x - this.x[i]) ** 2 + (z - this.z[i]) ** 2;

      if (q < m) {
        m = q;
        b = i;
      }
    }

    const h = this.h[b];
    const dx = x - this.x[b];
    const dz = z - this.z[b];
    return {
      s: b * this.ds - this.A + dx * Math.cos(h) + dz * Math.sin(h),
      d: -dx * Math.sin(h) + dz * Math.cos(h),
    };
  }

  via(s) {
    const k = (a, b, c, d) => clamp((s - a) / b, 0, 1) * clamp((c - s) / d, 0, 1);
    return this.def.id === 'drag' ? k(661, 8, 1190, 20) : 0;
  } // tratto in viadotto

  dem(x, z) {
    const n = this.near(x, z);
    return n == null ? this.far(x, z) - this.D.quota : n;
  }

  // Linea. La strada sta su una mensola tagliata nel fianco: le quote danno la forma del pendio, la
  // salita viene dalla tendenza.
  // Bordo della mensola: più largo allo spiazzo della partenza (sinistra), al casello (destra) e
  // allo sterrato in fondo
  mens(s, d) {
    const k = (a, b, c, e) => {
      const m = x => {
        x = clamp(x, 0, 1);
        return x * x * (3 - 2 * x);
      };

      return m((s - a) / b) * m((c - s) / e);
    };

    return d < 0
      ? 4.5 + 12 * k(-24, 8, 22, 9) + 9 * k(652, 12, 706, 14)
      : 3.75 + (s < 60 ? 21.5 * k(-9, 4, 46, 5) : 0);
  }

  gal(s) {
    const g = this.D.gal;
    return s > g[1] ? s - g[1] : s < g[0] ? g[0] - s : 0;
  } // metri dentro la galleria

  pendio(x, z, q) {
    const s = q.s;
    const y = this.Y(s);
    const a = Math.abs(q.d);
    const sm = k => k * k * (3 - 2 * k);
    const [i, t] = this.ix(s);

    const n =
      this.dem(x, z) - lerp(this.sc[i], this.sc[i + 1], t) * (1 - sm(clamp((a - 70) / 180, 0, 1)));

    if (this.gal(s) > 0) {
      return a < 16 ? Math.max(n, y + 6.7 - Math.max(0, a - 7) * 0.6) : n;
    }

    const k = a - this.mens(s, q.d);
    return k <= 0 ? y - 0.12 : clamp(n, y - 0.12 - k * 1.05, y - 0.12 + k * 1.45);
  }

  // vista dall'alto fino a L metri: partenza a sinistra, arrivo a destra. s -> [metri in avanti,
  // metri a sinistra]
  pianta(L) {
    const a = this.at(0);
    const b = this.at(L);
    const n = Math.hypot(b.x - a.x, b.z - a.z);
    const u = (b.x - a.x) / n;
    const v = (b.z - a.z) / n;
    return Object.assign(
      s => {
        const p = this.at(s);
        const x = p.x - a.x;
        const z = p.z - a.z;
        return [x * u + z * v, x * v - z * u];
      },
      { n },
    );
  }

  // velocità massima (m/s) in ogni punto perché la gomma tenga in curva, frenata compresa. lat,
  // fre: accelerazioni disponibili in m/s²
  lim(lat, fre) {
    const c = (this.lc ||= {});
    const k = Math.round(lat * 20) + '_' + Math.round(fre * 20);
    let v = c[k];

    if (!v) {
      v = c[k] = new Float32Array(this.N);

      for (let i = this.N - 1; i >= 0; i--) {
        const q = lat / Math.max(1e-4, Math.abs(this.curv(i * 5 - this.A)));
        v[i] = i === this.N - 1 ? q : Math.min(q, v[i + 1] + 2 * fre * 5);
      }

      for (let i = 0; i < this.N; i++) {
        v[i] = Math.sqrt(v[i]);
      }
    }

    return s => {
      const [i, t] = this.ix(s);
      return lerp(v[i], v[i + 1], t);
    };
  }

  ground(x, z, q) {
    q = q || this.loc(x, z);

    if (this.D.sal) {
      return this.pendio(x, z, q);
    }

    const y = this.Y(q.s);
    const a = Math.abs(q.d);
    const sm = k => k * k * (3 - 2 * k);
    const e = this.dem(x, z);
    const H = this.taglio(q.s);

    const n =
      H > 0.02 && a > 7.35
        ? lerp(y + H, e, sm(clamp((a - 16) / 34, 0, 1)))
        : lerp(y - 0.12, e, sm(clamp((a - 7.5) / 30, 0, 1)));

    const v = this.via(q.s);
    return v
      ? lerp(
          n,
          Math.min(
            e,
            y -
              9 -
              5 * clamp((q.s - 690) / 70, 0, 1) * clamp((980 - q.s) / 90, 0, 1) +
              Math.min(8, Math.max(0, a - 35) * 0.15),
          ),
          v,
        )
      : n;
  }
}

;
// Stato, salvataggio, menu, garage, officina.
// Si parte da uno Zip SP 50 di serie: il primo kit si compra con i soldi in cassa o vincendo le
// scommesse
const INDICE_ERCOLE = 8; // posizione di Ercole fra gli sfidanti: da lui dipendono i premi

const ETICHETTE_4T = {
  ela: 'Lavorazione della testa',
  rin: 'Bielle e viti',
  carb: 'Alimentazione',
  cil: 'Cilindri e pistoni',
  acc: 'Centralina',
  oil: 'Olio motore',
  forc: 'Forcella',
  amm: 'Ammortizzatori posteriori',
};

const MONTAGGIO_INIZIALE = Object.fromEntries(
  Object.entries(PARTS).map(([tipo, ricambio]) => [tipo, ricambio.items[0].id]),
);

// Nomi dei campi salvati: non si cambiano, o chi gioca già perde i progressi.
//   mount pezzi montati, adj regolazioni per strada, owned ricambi posseduti, look aspetto
//   garage tutti gli scooter, sc quello in uso, sfide sfidanti battuti, re strade vinte con Ercole
//   vinti premi vinti, drag record, tempi classifica, posta soldi in gioco online, at ultimo salvataggio
const nuovoSalvataggio = () => ({
  v: 1,
  at: 0,
  name: 'Pilota',
  num: 26,
  money: 800,
  owned: Object.fromEntries(
    Object.keys(MONTAGGIO_INIZIALE).map(tipo => [
      tipo,
      [...new Set([PARTS[tipo].items[0].id, MONTAGGIO_INIZIALE[tipo]])],
    ]),
  ),
  mount: { ...MONTAGGIO_INIZIALE },
  adj: {},
  look: { f: 1, r: 1, c: ['#ff3b12', '#ff9d1c', '#b9e51e'], rim: '#17181a' },
  titles: 0,
  diff: 'amatore',
  team: 0,
  cheat: false,
  sfide: 0,
  posta: null,
  boss: false,
  bossOn: true,
  garage: null,
  sc: 0,
  vinti: [],
  premiOk: 0,
  re: [],
  luci: {},
  timbro: {},
  opt: { assist: 0, gfx: 'auto', cam: 0, vol: 0.7, snd: 'synth' },
});

// Salvataggio con sigillo: se il testo è stato cambiato a mano il sigillo non torna e si riprende
// l'ultima copia buona. zip26, il formato di prima, non si legge più: non aveva sigillo
const sigillo = testo => {
  const impasto = seme => {
    let a = 0x9e3779b9 ^ seme;
    let b = 0x5bd1e995 ^ seme;

    for (let i = 0; i < testo.length; i++) {
      const codice = testo.charCodeAt(i);
      a = Math.imul(a ^ codice, 2654435761);
      b = Math.imul(b ^ codice, 1597334677);
    }

    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36).padStart(7, '0') + (a >>> 0).toString(36).padStart(7, '0');
  };

  return impasto(testo.length * 31 + 7919) + impasto(0x6d5a56a9);
};

const leggiSalvataggio = chiave => {
  try {
    const contenuto = localStorage.getItem(chiave);

    if (!contenuto || contenuto.slice(0, 28) !== sigillo(contenuto.slice(28))) {
      return null;
    }

    const dati = JSON.parse(contenuto.slice(28));
    return dati && dati.v === 1 ? dati : null;
  } catch (e) {
    return null;
  }
};

let salvataggio = nuovoSalvataggio();
let eraBoss = false;
let ripreso = false;

{
  let dati = leggiSalvataggio('zip27');
  let esisteva = false;

  try {
    esisteva = !!localStorage.getItem('zip27');
  } catch (e) {}

  if (dati) {
    try {
      localStorage.setItem('zip27b', localStorage.getItem('zip27'));
    } catch (e) {}
  } else {
    dati = leggiSalvataggio('zip27b');
    ripreso = esisteva && !!dati;
  }

  if (dati && dati.v === 1) {
    salvataggio = { ...salvataggio, ...dati, opt: { ...salvataggio.opt, ...dati.opt } };
  }

  eraBoss = !!salvataggio.boss;
  salvataggio.boss = false;
}

if (!salvataggio.owned.oil) {
  salvataggio.owned.oil = ['min', 'm71'];

  for (const montaggio of [
    salvataggio.mount,
    ...(salvataggio.garage || []).map(scooter => scooter.mount),
  ]) {
    if (montaggio) {
      montaggio.oil = 'm71';
    }
  }
} // chi giocava già riceve un olio adatto

const posseduto = (tipo, id) => salvataggio.cheat || (salvataggio.owned[tipo] || []).includes(id);

// Carter in garage da usare con un cilindro: prima il suo, poi il migliore che va bene. null se
// manca
const carterPer = cilindro =>
  cilindro.car && posseduto('car', cilindro.car)
    ? cilindro.car
    : PARTS.car.items
        .filter(carter => posseduto('car', carter.id) && adatto('car', carter, cilindro))
        .at(-1)?.id || null;

// Salvataggi precedenti ai carter separati, e pezzi che non vanno con il cilindro montato
function sistemaMontaggio() {
  const montaggio = salvataggio.mount;
  montaggio.m = montaggio.m || 'zip';

  for (const tipo in PARTS) {
    if (montaggio[tipo] && !perMod(tipo, part(tipo, montaggio[tipo]), montaggio.m)) {
      montaggio[tipo] = diSerie(tipo, montaggio.m);
    }
  }

  const cilindro = part('cil', montaggio.cil);

  if (!salvataggio.owned.car) {
    salvataggio.owned.car = ['orig'];

    for (const id of salvataggio.owned.cil) {
      const altroCilindro = part('cil', id);
      const carter = altroCilindro.car;

      if (carter && !altroCilindro.x && !salvataggio.owned.car.includes(carter)) {
        salvataggio.owned.car.push(carter);
      }
    }
  }

  if (
    !is4(montaggio.m) &&
    (!montaggio.car || !adatto('car', part('car', montaggio.car), cilindro))
  ) {
    montaggio.car = carterPer(cilindro) || cilindro.car || 'orig';
  }

  if (!is4(montaggio.m) && !adatto('lam', part('lam', montaggio.lam), cilindro)) {
    montaggio.lam = isRun(montaggio.m)
      ? 'rorig'
      : montaggio.lam === 'k4'
        ? 'k12'
        : montaggio.lam === 'k12'
          ? 'k4'
          : 'orig';
  }

  for (const tipo in PARTS) {
    salvataggio.owned[tipo] = salvataggio.owned[tipo] || [PARTS[tipo].items[0].id];
    montaggio[tipo] = montaggio[tipo] || PARTS[tipo].items[0].id;
  }

  montaggio.pil = { ...PIL0 }; // pezzi aggiunti al catalogo dopo il salvataggio

  // regolazioni salvate prima degli ingranaggi a denti e della testa
  for (const strada in salvataggio.adj) {
    if (!RETTI.some(percorso => percorso.id === strada)) {
      delete salvataggio.adj[strada];
      continue;
    }

    const regolazioni = salvataggio.adj[strada];

    if (regolazioni.zp != null && regolazioni.vc != null) {
      continue;
    }

    if (strada === 'drag') {
      delete salvataggio.adj[strada];
      continue;
    }

    const rapporti = vicina(regolazioni.fin || 9, montaggio.m);
    regolazioni.zp = rapporti.zp;
    regolazioni.zs = rapporti.zs;
    regolazioni.sq = 0.6;
    regolazioni.vc = +clamp(
      camera(cilindro, regolazioni.rc || cilindro.rc, 0.6),
      ADJ.vc.min,
      ADJ.vc.max,
    ).toFixed(2);
    delete regolazioni.fin;
    delete regolazioni.rc;
  }
}

// chi chiude la pagina a tabellone aperto perde la posta. Il garage si sistema in js/guardia.js,
// dopo i controlli
salvataggio.posta = null;

// Garage: salvataggio.mount, salvataggio.adj, salvataggio.luci e salvataggio.look sono sempre quelli dello scooter in uso, gli altri stanno
// in salvataggio.garage. I ricambi sono in comune
function diSerie(tipo, modello) {
  return (
    (modello &&
      modello !== 'zip' &&
      PARTS[tipo].items.find(
        pezzo => (pezzo.f || pezzo.r) && !pezzo.price && perMod(tipo, pezzo, modello),
      )) ||
    PARTS[tipo].items[0]
  ).id;
}

function riponiScooter() {
  if (!salvataggio.garage) {
    salvataggio.garage = [{ n: '' }];
    salvataggio.sc = 0;
  }

  salvataggio.garage[salvataggio.sc] = {
    ...salvataggio.garage[salvataggio.sc],
    mount: salvataggio.mount,
    adj: salvataggio.adj,
    luci: salvataggio.luci,
    look: salvataggio.look,
  };
}

function usaScooter(indice) {
  salvataggio.sc = indice;
  const scooter = salvataggio.garage[indice];
  salvataggio.mount = scooter.mount;
  salvataggio.adj = scooter.adj;
  salvataggio.luci = scooter.luci;
  salvataggio.look = scooter.look;

  if (salvataggio.mount) {
    for (const tipo in PARTS) {
      salvataggio.mount[tipo] = salvataggio.mount[tipo] || diSerie(tipo, salvataggio.mount.m);
    }
  }
}

function coloreCerchi(modello) {
  return modello === 'zip' || isRun(modello) || is4(modello) ? '#17181a' : '#c9ccd0';
}

function nuovoScooter(modello, daUsare) {
  const montaggio = { m: modello, pil: { ...PIL0, ...salvataggio.mount.pil } };

  for (const tipo in PARTS) {
    montaggio[tipo] = diSerie(tipo, modello);

    if (!salvataggio.owned[tipo].includes(montaggio[tipo])) {
      salvataggio.owned[tipo].push(montaggio[tipo]);
    }
  }

  salvataggio.garage.push({
    n: '',
    mount: montaggio,
    adj: {},
    luci: {},
    look: { f: 1, r: 1, c: [...MODELLI[modello].c], rim: coloreCerchi(modello) },
  });

  if (daUsare) {
    riponiScooter();
    usaScooter(salvataggio.garage.length - 1);
  }
}

const nomeScooter = scooter => scooter.n || MODELLI[scooter.mount.m]?.n || 'Zip SP';

// Premi speciali: Sfera a chi batte Ercole, Runner a chi lo batte su tutte le strade. Chi aveva
// vinto dei titoli nel vecchio campionato li tiene
function preparaTrofeo(scooter, modello) {
  const premio = TROFEI[modello];
  const lavorazioni = Object.fromEntries(
    Object.entries(LUCI).map(([voce, luce]) => [voce, luce.best]),
  );
  scooter.tr = modello;
  scooter.n = scooter.n || premio.n;
  scooter.mount = { m: modello, pil: scooter.mount.pil, ...premio.mount, lu: lavorazioni };
  scooter.adj = {};
  scooter.luci = { ...scooter.luci, [premio.mount.cil]: { ...lavorazioni } };

  for (const voce in premio.mount) {
    if (!salvataggio.owned[voce].includes(premio.mount[voce])) {
      salvataggio.owned[voce].push(premio.mount[voce]);
    }
  }
}

function assegnaTrofeo(modello) {
  nuovoScooter(modello);
  const scooter = salvataggio.garage.at(-1);
  preparaTrofeo(scooter, modello);
  scooter.look.c = [...TROFEI[modello].c];

  if (!salvataggio.vinti.includes(modello)) {
    salvataggio.vinti.push(modello);
  }
}

// Rivendita: 60% del prezzo in concessionaria, i premi hanno un valore fisso. I ricambi restano in
// magazzino
const valoreRivendita = scooter =>
  Math.max(
    50,
    (scooter.tr
      ? TROFEI[scooter.tr].vale
      : Math.round((MODELLI[scooter.mount.m].price || 2000) * 0.06) * 10) -
      costoGuasto(scooter.mount),
  );

function vendiScooter() {
  const indice = salvataggio.sc;
  const scooter = salvataggio.garage[indice];

  if (salvataggio.garage.length < 2) {
    return 0;
  }

  const incasso = valoreRivendita(scooter);
  salvataggio.garage.splice(indice, 1);
  salvataggio.money += incasso;
  usaScooter(Math.min(indice, salvataggio.garage.length - 1));
  salva();
  return incasso;
}

function haTrofeo(modello) {
  return salvataggio.garage.some(scooter => scooter.tr === modello);
}

// salvataggio.re: strade su cui Ercole è stato battuto. Restano nel salvataggio anche quelle tolte dal gioco,
// ma per il Runner contano solo le attuali
function stradeVinte() {
  return (salvataggio.re || []).filter(id => RETTI.some(percorso => percorso.id === id)).length;
}

function assegnaPremi() {
  const vinti = [];

  for (const modello in TROFEI) {
    if (
      (salvataggio.titles >= (modello === 'sfera' ? 1 : 2) ||
        (modello === 'sfera' ? (salvataggio.re || []).length : stradeVinte()) >=
          TROFEI[modello].p) &&
      !salvataggio.vinti.includes(modello)
    ) {
      assegnaTrofeo(modello);
      vinti.push(TROFEI[modello].n);
    }
  }

  return vinti;
}

// Migliori tempi: salvataggio.tempi['strada_distanza'], dal più veloce, con i primi 5 di ogni cilindrata
function registraTempo(strada, distanza, nuovoTempo) {
  const tempi = salvataggio.tempi;
  const chiave = strada + '_' + distanza;
  const classifica = [...(tempi[chiave] || []), nuovoTempo].sort((a, b) => a.t - b.t);
  const perCilindrata = {};
  tempi[chiave] = classifica.filter(
    tempoFatto => (perCilindrata[tempoFatto.cc] = (perCilindrata[tempoFatto.cc] || 0) + 1) <= 5,
  );
  return tempi[chiave].includes(nuovoTempo)
    ? 1 + tempi[chiave].filter(tempoFatto => tempoFatto.cc === nuovoTempo.cc).indexOf(nuovoTempo)
    : 0;
}

// I record fatti prima della classifica hanno solo cilindrata e tempo
function sistemaTempi() {
  if (salvataggio.tempi) {
    return;
  }

  salvataggio.tempi = {};

  for (const [chiave, secondi] of Object.entries(salvataggio.drag || {})) {
    const parti = /^(?:([a-z]+)_)?(\d+)_(\d+)$/.exec(chiave);

    if (
      parti &&
      secondi > 0 &&
      RETTI.some(
        percorso => percorso.id === (parti[1] || 'drag') && percorso.dist.includes(+parti[2]),
      )
    ) {
      registraTempo(parti[1] || 'drag', +parti[2], { t: +secondi.toFixed(3), cc: +parti[3] });
    }
  }
}

function sistemaGarage() {
  sistemaTempi();

  if (salvataggio.punta?.st === 'SS624 Palermo–Sciacca') {
    salvataggio.punta.st = 'Ponte a Ponte';
  }

  for (const scooter of salvataggio.garage || []) {
    if (scooter.mount) {
      scooter.mount.pil = { ...PIL0 };
    }
  } // i vecchi salvataggi avevano il pilota regolabile

  if (!Array.isArray(salvataggio.garage) || !salvataggio.garage.length) {
    salvataggio.garage = [{ n: '' }];
    salvataggio.sc = 0;
    riponiScooter();
  }

  salvataggio.sc = clamp(salvataggio.sc | 0, 0, salvataggio.garage.length - 1);
  const inUso = salvataggio.sc;
  salvataggio.vinti = salvataggio.vinti || [];

  // chi aveva vinto i premi quando erano di serie li ritrova preparati
  if (!salvataggio.premiOk) {
    for (const modello in TROFEI) {
      if (salvataggio.vinti.includes(modello) && !haTrofeo(modello)) {
        const scooter = salvataggio.garage.find(scooter => scooter.mount.m === modello);

        if (scooter) {
          preparaTrofeo(scooter, modello);
        }
      }
    }
  }

  salvataggio.premiOk = 1;

  for (let i = 0; i < salvataggio.garage.length; i++) {
    usaScooter(i);
    sistemaMontaggio();
    registraMontati();
    riponiScooter();
  }

  usaScooter(inUso);

  if (salvataggio.sfide === INDICE_ERCOLE && (salvataggio.re || []).length) {
    salvataggio.sfide++;
  }

  assegnaPremi();
}

// Quello che è già montato resta tuo, anche se allora era gratis
function registraMontati() {
  for (const tipo in PARTS) {
    if (
      !salvataggio.owned[tipo].includes(salvataggio.mount[tipo]) &&
      part(tipo, salvataggio.mount[tipo]).id === salvataggio.mount[tipo]
    ) {
      salvataggio.owned[tipo].push(salvataggio.mount[tipo]);
    }
  }
}

let gara = null;
let garage = null;
let cloud = null;
let timerCloud = 0;

function salva() {
  riponiScooter();
  salvataggio.at = Date.now();
  const testo = JSON.stringify(salvataggio);

  try {
    localStorage.setItem('zip27', sigillo(testo) + testo);
  } catch (e) {}

  if (cloud) {
    clearTimeout(timerCloud);
    timerCloud = setTimeout(() => cloud.set({ j: testo }).catch(() => {}), 900);
  }
}

async function avviaCloud() {
  try {
    const [db, utente] = await Promise.all([
      window.claude?.use?.('db'),
      window.claude?.use?.('user'),
    ]);

    if (!db || !utente) {
      return;
    }

    const id = await utente.id();

    if (!id) {
      return;
    }

    const documento = db.doc('data/users/' + id + '/save');
    const istantanea = await documento.get();

    if (istantanea.exists) {
      const dati = JSON.parse(istantanea.data().j);

      if (dati.v === 1 && dati.at > salvataggio.at && !gara) {
        salvataggio = { ...nuovoSalvataggio(), ...dati };
        sistemaGarage();
        salvataggio.posta = null;
        garage.refresh();
        UI.go(UI.pagina);
      }
    } else if (istantanea.metadata?.fromCache) {
      return;
    }

    cloud = documento;
  } catch (e) {}
}

const senzaTarga = montaggio => (montaggio.aer && montaggio.aer !== 'orig' ? 1 : 0); // da "Senza portatarga" in su

const aspettoPilota = () => ({
  ...salvataggio.look,
  m: salvataggio.mount.m,
  tb: salvataggio.mount.tur && salvataggio.mount.tur !== 'no' ? 1 : 0,
  np: senzaTarga(salvataggio.mount),
  zv: part('zav', salvataggio.mount.zav).kg,
  num: salvataggio.num,
  name: salvataggio.name,
  te: okTeam(salvataggio.team),
});

const percorsoDi = strada;
const prossimaStrada = () => strada(UI.scelteGara.strada).id;

function regolazioniDi(strada) {
  if (!salvataggio.adj[strada]) {
    salvataggio.adj[strada] = autoSetup(salvataggio.mount, percorsoDi(strada));
  }

  salvataggio.adj[strada].mix ??= part('oil', salvataggio.mount.oil).mix;
  return salvataggio.adj[strada];
}

// Con la centralina programmabile benzina e anticipo seguono la pressione; sui carburatori segue
// solo l'anticipo
function cambiaRegolazione(voce, nuovoValore) {
  nuovoValore = Guardia.valoreAmmesso(voce, nuovoValore, salvataggio.mount);

  if (nuovoValore == null) {
    return;
  }

  const regolazioni = regolazioniDi(UI.stradaRegolazioni);
  const percorso = percorsoDi(UI.stradaRegolazioni);
  const montaggio = salvataggio.mount;

  if (voce === 'bst' && (part('acc', montaggio.acc).prog || part('tur', montaggio.tur).ecu)) {
    const idealiPrima = ideals4(montaggio, percorso, regolazioni);
    const idealiDopo = ideals4(montaggio, percorso, { ...regolazioni, bst: nuovoValore });

    const sposta = (altraVoce, numero) => {
      const limiti = adjD(altraVoce);
      regolazioni[altraVoce] = +clamp(numero, limiti.min, limiti.max).toFixed(2);
    };

    sposta('adv', regolazioni.adv + idealiDopo.adv - idealiPrima.adv);

    if (montaggio.m !== 'tmax500') {
      sposta('jet', (regolazioni.jet * idealiDopo.jet) / idealiPrima.jet);
    }
  }

  regolazioni[voce] = nuovoValore;
}

function montaPezzo(tipo, id) {
  const prima = { ...salvataggio.mount };
  salvataggio.mount[tipo] = id;

  if (tipo === 'cil') {
    salvataggio.mount.lu = { ...LU0, ...salvataggio.luci[id] };
    const carter = part('cil', id).car;

    if (carter && salvataggio.mount.car === 'orig' && posseduto('car', carter)) {
      salvataggio.mount.car = carter;
    }

    sistemaMontaggio();
  }

  adeguaRegolazioni(prima);
  salva();

  if (garage && (tipo === 'aer' || tipo === 'tur' || tipo === 'zav')) {
    garage.refresh();
  }
}

function impostaLuci(lavorazioni) {
  const prima = { ...salvataggio.mount };
  salvataggio.mount.lu = salvataggio.luci[salvataggio.mount.cil] = lavorazioni;
  adeguaRegolazioni(prima);
  salva();
}

// Le regolazioni seguono lo spostamento dei valori ideali
function adeguaRegolazioni(montaggioPrima) {
  for (const strada in salvataggio.adj) {
    const percorso = percorsoDi(strada);
    const idealiPrima = autoSetup(montaggioPrima, percorso);
    const idealiDopo = autoSetup(salvataggio.mount, percorso);
    salvataggio.adj[strada].mix ??= idealiPrima.mix;

    for (const voce of ['mix', 'jet', 'pil', 'vc', 'rol', 'cl', 'pf', 'pr', 'adv', 'bst']) {
      if (idealiDopo[voce] == null) {
        continue;
      }

      const limiti = adjD(voce);
      salvataggio.adj[strada][voce] ??= idealiPrima[voce] ?? idealiDopo[voce];
      salvataggio.adj[strada][voce] = +clamp(
        montaggioPrima.tur !== salvataggio.mount.tur && ['jet', 'adv', 'bst', 'vc'].includes(voce)
          ? idealiDopo[voce]
          : salvataggio.adj[strada][voce] + idealiDopo[voce] - idealiPrima[voce],
        limiti.min,
        limiti.max,
      ).toFixed(2);
    }

    const regolazioni = salvataggio.adj[strada];
    const modello = salvataggio.mount.m;
    const rapportoPrima = totale(idealiPrima.zp, idealiPrima.zs, modello);
    const rapportoDopo = totale(idealiDopo.zp, idealiDopo.zs, modello);

    if (rapportoPrima !== rapportoDopo) {
      const rapporti = vicina(
        (totale(regolazioni.zp, regolazioni.zs, modello) * rapportoDopo) / rapportoPrima,
        modello,
      );
      regolazioni.zp = rapporti.zp;
      regolazioni.zs = rapporti.zs;
    }
  }
}

const prezzo = importo => (importo ? euro(importo) : 'Di serie');

// Il cilindro da solo può non bastare: quanto costa il carter più economico che lo accetta
const serveCarter = cilindro => {
  if (is4(salvataggio.mount.m) || carterPer(cilindro)) {
    return '';
  }

  const prezzi = PARTS.car.items
    .filter(
      carter => adatto('car', carter, cilindro) && (!carter.x || salvataggio[carter.x] !== false),
    )
    .map(carter => carter.price);

  return prezzi.length
    ? `<small class="manca">Serve anche un carter adatto: da ${euro(Math.min(...prezzi))}</small>`
    : '';
};

const euro = importo => importo.toLocaleString('it-IT') + ' €';
const app = document.getElementById('app');

const AVVISO_SALVATAGGIO =
  'I progressi sono salvati solo in questo browser. Se cancelli la cronologia con i ' +
  'dati dei siti, perdi tutto: soldi, scooter, ricambi e record.';

const pulsante = (azione, testo, classe = '', dato = '') =>
  `<button class="${classe}" data-a="${azione}"${dato !== '' ? ` data-v="${esc(dato)}"` : ''}>${testo}</button>`;

const scelte = (azione, voci, attuale) =>
  `<div class="seg" role="group">` +
  voci
    .map(
      ([dato, testo]) =>
        `<button data-a="${azione}" data-v="${dato}" aria-pressed="${String(dato) === String(attuale)}">` +
        `${testo}</button>`,
    )
    .join('') +
  `</div>`;

const intestazione = (titolo, aggiunta = '') =>
  `<header>${pulsante('go', 'Indietro', 'back', 'home')}<h1>${titolo}</h1>${aggiunta}</header>`;

const UI = {
  pagina: 'home',
  stradaRegolazioni: null,

  go(pagina) {
    if (pagina !== 'garage') {
      this.confermaVendita = 0;
    }

    if (this.pagina === 'garage' && pagina !== 'garage' && garage) {
      garage.refresh();
    }

    this.pagina = pagina;

    if (garage) {
      garage.auto = pagina !== 'officina';
    }

    app.hidden = false;
    app.className = 's-' + pagina;
    app.innerHTML = this[pagina]();

    if (pagina === 'officina') {
      this.dopo();
    }

    const pannello = app.querySelector('.panel');

    if (pannello) {
      pannello.scrollTop = 0;
    }
  },

  ridisegna() {
    const vecchioPannello = app.querySelector('.scroller');
    const scorrimento = vecchioPannello ? vecchioPannello.scrollTop : 0;
    const attivo = document.activeElement?.id;
    app.innerHTML = this[this.pagina]();
    const nuovoPannello = app.querySelector('.scroller');

    if (nuovoPannello) {
      nuovoPannello.scrollTop = scorrimento;
    }

    if (this.pagina === 'officina') {
      this.dopo();
    }

    if (attivo) {
      document.getElementById(attivo)?.focus();
    }
  },

  home() {
    return (
      `<section class="panel home"><h1>Maleossa ZP</h1>` +
      `<p>Drag race tra scooter: strade vere, dodici sfidanti, soldi in palio.</p>\n    ` +
      `<nav>` +
      pulsante(
        'go',
        `Drag race<small>${strada(this.scelteGara.strada).breve}</small>`,
        'main',
        'drag',
      ) +
      pulsante('go', `Officina<small>${euro(salvataggio.money)} in cassa</small>`, '', 'officina') +
      pulsante(
        'go',
        `Garage<small>${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}</small>`,
        '',
        'garage',
      ) +
      pulsante(
        'go',
        `Team corsa<small>` +
          (TEAM[okTeam(salvataggio.team)]?.n || 'Scegli la squadra') +
          `</small>`,
        '',
        'team',
      ) +
      `${pulsante('go', 'Migliori tempi', '', 'tempi')}${pulsante('go', 'Online', '', 'online')}` +
      `${pulsante('go', 'Piloti', '', 'piloti')}${pulsante('go', 'Codici', '', 'codici')}` +
      `${pulsante('go', 'Opzioni', '', 'opzioni')}</nav><footer>` +
      `${WEB ? '' : '<claude-share></claude-share> '}Gioco amatoriale non ufficiale, senza ` +
      `legami con le marche citate.</footer></section>`
    );
  },

  garage() {
    const modelloInUso = salvataggio.mount.m;
    const q = (n, modello, x) => `<li><span>${n}</span>${modello}${x || ''}</li>`;
    return (
      `<section class="panel">` +
      intestazione('Garage', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller"><h3>I tuoi scooter</h3><div class="sfide">` +
      salvataggio.garage
        .map((scooter, indice) => {
          const cilindro = part('cil', scooter.mount.cil);
          const prestazioni = calc(scooter.mount, baseSetup(scooter.mount, DRAGDEF), DRAGDEF);
          const inUso = indice === salvataggio.sc;
          return (
            `<button data-a="usa" data-v="${indice}" aria-pressed="${inUso}"><b>${esc(nomeScooter(scooter))}</b><em>` +
            `${prestazioni.P.toFixed(1).replace('.', ',')} CV</em><small>` +
            `${scooter.n ? MODELLI[scooter.mount.m].n + '. ' : ''}` +
            `${cilindro.name}, ${Math.round(prestazioni.mass - pesoPil(scooter.mount))} kg. ` +
            (scooter.mount.rotto ? '<b>' + GUASTI[scooter.mount.rotto][0] + '.</b> ' : '') +
            `${inUso ? 'In uso' : 'Tocca per usarlo'}</small></button>`
          );
        })
        .join('') +
      `</div>\n      ` +
      `<div class="cols"><label>Soprannome dello scooter in uso` +
      `<input id="scn" data-i="scn" maxlength="18" placeholder="${MODELLI[modelloInUso].n}" ` +
      `value="${esc(salvataggio.garage[salvataggio.sc].n || '')}" autocomplete="off"></label></div>` +
      `<div class="row">` +
      pulsante('go', 'Vai in Officina', 'main', 'officina') +
      (salvataggio.garage.length < 2
        ? ''
        : this.confermaVendita
          ? pulsante(
              'vendi',
              'Conferma: vendi a ' + euro(valoreRivendita(salvataggio.garage[salvataggio.sc])),
              'buy',
              '1',
            ) + pulsante('vendi', 'Annulla', '', '0')
          : pulsante(
              'vendi',
              'Vendi a ' + euro(valoreRivendita(salvataggio.garage[salvataggio.sc])),
            )) +
      `</div><p class="fine">` +
      (salvataggio.garage.length < 2
        ? 'Per venderlo devi averne almeno un altro. '
        : this.confermaVendita
          ? 'I ricambi montati restano tuoi, le regolazioni si perdono. '
          : '') +
      `Ogni scooter ha il suo montaggio, le sue regolazioni e la sua livrea. I ricambi che ` +
      `possiedi si montano su tutti, tranne motore e trasmissione dei Runner e tutti i ` +
      `ricambi di SH e TMAX, che hanno un catalogo loro.</p>\n      ` +
      `<h3>Concessionaria</h3><ul class="parts">` +
      Object.entries(MODELLI)
        .filter(([, modello]) => modello.price)
        .map(
          ([id, modello]) =>
            `<li><span>${modello.n}<small>${modello.d} Di serie, ${modello.cc || 50} cc.</small></span>` +
            `${pulsante('vedi', 'Guarda', '', id)}` +
            pulsante(
              'prendi',
              euro(modello.price),
              salvataggio.money < modello.price ? 'no' : 'buy',
              id,
            ) +
            `</li>`,
        )
        .join('') +
      `</ul>\n      ` +
      `<h3>Premi speciali</h3><ul class="parts">` +
      Object.entries(TROFEI)
        .map(
          ([id, modello]) =>
            `<li><span>${modello.n}<small>${modello.d} <b>` +
            (salvataggio.vinti.includes(id)
              ? 'È tuo.'
              : modello.p === 1
                ? 'Lo vinci battendo ' + SFIDANTI[INDICE_ERCOLE].name + ' in una sfida a soldi.'
                : 'Lo vinci battendo ' +
                  SFIDANTI[INDICE_ERCOLE].name +
                  ' su tutte e ' +
                  modello.p +
                  ' le strade: ' +
                  stradeVinte() +
                  ' fatte.') +
            `</b></small></span>${pulsante('vedi', 'Guarda', '', 't:' + id)}</li>`,
        )
        .join('') +
      `</ul></div></section>`
    );
  },

  piloti() {
    return (
      `<section class="panel">${intestazione('Piloti')}<div class="scroller">` +
      `<p>I campioni di oggi e delle stagioni passate. Li sfidi nel Tabellone a 8 e nel ` +
      `Duello.</p><ul class="riders">` +
      RIDERS.map(
        pilota =>
          `<li><i style="background:linear-gradient(100deg,${pilota.c[0]} 55%,${pilota.c[1]} 55% ` +
          `80%,${pilota.c[2]} 80%);color:${inkOn(pilota.c[0])}">${pilota.num}</i><span><b>${pilota.name}</b>` +
          `${pilota.note}</span></li>`,
      ).join('') +
      `</ul><p class="fine">Titoli e piazzamenti vengono da siti dei Trofei Malossi, ` +
      `Motosprint, SportParma e RollingSteel. Numeri di gara, colori e abilità sono ` +
      `inventati per il gioco, tranne il 46 e la livrea 1997 di ` +
      `Sanchini.</p></div></section>`
    );
  },

  opzioni() {
    const opzioni = salvataggio.opt;
    const suonoUtente = Snd.user;
    return (
      `<section class="panel">${intestazione('Opzioni')}<div class="scroller">` +
      `<h3>Aiuti alla guida</h3>` +
      scelte(
        'assist',
        [
          [0, 'Pieni'],
          [1, 'Medi'],
          [2, 'Nessuno'],
        ],
        opzioni.assist,
      ) +
      `<p class="fine">` +
      [
        'Frenata assistita, controllo della tenuta e impennata limitata.',
        'Correzione leggera: non ti ribalti, ma col gas spalancato la ruota resta su e perdi ' +
          'tempo.',
        'Tutto in mano tua: oltre il punto di equilibrio ti ribalti. Gas, freno e peso del ' +
          'corpo.',
      ][opzioni.assist] +
      `</p>\n      ` +
      `<h3>Grafica</h3>` +
      scelte(
        'gfx',
        [
          ['auto', 'Automatica'],
          ['bassa', 'Bassa'],
          ['media', 'Media'],
          ['alta', 'Alta'],
        ],
        opzioni.gfx,
      ) +
      `<p class="fine">La risoluzione si abbassa da sola se i fotogrammi calano. Vale ` +
      `dalla prossima gara.</p>` +
      scelte(
        'mosso',
        [
          [0, 'Movimento pieno'],
          [1, 'Ridotto'],
        ],
        ridotto() ? 1 : 0,
      ) +
      `<p class="fine">Riguarda la sfocatura ai bordi oltre gli 80 km/h e la vibrazione ` +
      `della camera.</p><h3>Riprese prima del via e all'arrivo</h3>` +
      scelte(
        'cine',
        [
          [1, 'Sì'],
          [0, 'No'],
        ],
        opzioni.cine === 0 ? 0 : 1,
      ) +
      `<p class="fine">Si saltano con un tocco. Per ora solo sulla SS624.</p>` +
      scelte(
        'fps',
        [
          [0, 'Nascondi fps'],
          [1, 'Mostra fps'],
        ],
        opzioni.fps ? 1 : 0,
      ) +
      `\n      ` +
      `<h3><label for="vol">Volume</label></h3>` +
      `<input type="range" id="vol" data-i="vol" min="0" max="1" step=".05" ` +
      `value="${opzioni.vol}">\n      <h3>Suono del motore</h3>` +
      scelte(
        'snd',
        [
          ['synth', 'Quello del gioco'],
          ['user', 'Registrazione vera'],
        ],
        suonoUtente ? Snd.mode : 'synth',
      ) +
      `\n      ` +
      `<p class="fine">Per usare un suono vero, carica un audio o un video che hai ` +
      `registrato in pista (mp3, wav, mp4). Il gioco sceglie il tratto più pulito e lo ` +
      `intona sui giri. Il file resta sul tuo dispositivo.</p>\n      ` +
      `<label class="file">Carica audio o video` +
      `<input type="file" id="sfile" accept="audio/*,video/mp4,video/webm" ` +
      `data-i="sfile"></label><p id="smsg" role="status">` +
      `${suonoUtente ? 'In uso: ' + esc(suonoUtente.name) : ''}</p>\n      ` +
      (suonoUtente
        ? `<label for="srpm">Giri nel tratto registrato: <output id="srpmo">` +
          `${Math.round(suonoUtente.rpm)}</output></label>` +
          `<input type="range" id="srpm" data-i="srpm" min="3000" max="15000" step="50" ` +
          `value="${Math.round(suonoUtente.rpm)}">` +
          (Snd.src
            ? `<label for="sat">Punto del file: <output id="sato">` +
              `${(suonoUtente.at || 0).toFixed(1).replace('.', ',')} s</output></label>` +
              `<input type="range" id="sat" data-i="sat" min="0" ` +
              `max="${Math.max(0.1, (suonoUtente.len || 1) - 1).toFixed(1)}" step=".1" ` +
              `value="${(suonoUtente.at || 0).toFixed(1)}">`
            : '')
        : '') +
      `<div class="row">${pulsante('rev', 'Senti il motore')}</div>${this.taratura()}\n      ` +
      (salvataggio.boss
        ? `<h3>Modalità Boss</h3>` +
          scelte(
            'boss',
            [
              [1, 'Accesa'],
              [0, 'Spenta'],
            ],
            salvataggio.bossOn === false ? 0 : 1,
          ) +
          `<p class="fine">Nella drag vinci sempre. Online gli amici vedono la scritta Boss ` +
          `accanto al tuo nome.</p>`
        : '') +
      `\n      ` +
      `<h3>Comandi</h3><dl><dt>Tastiera</dt>` +
      `<dd>Frecce o WASD, Q peso indietro, E peso avanti, C cambia visuale, P pausa</dd>` +
      `<dt>Gamepad</dt><dd>Levetta sinistra: di lato piega, su e giù sposta il peso. ` +
      `Grilletti per gas e freno, Y visuale, Start pausa</dd><dt>Telefono</dt>` +
      `<dd>Joystick a sinistra: di lato piega, su peso avanti, giù peso indietro. Pulsanti ` +
      `a destra. Meglio in orizzontale</dd></dl>\n      ` +
      `<h3>Salvataggio</h3><p>${AVVISO_SALVATAGGIO} Anche in navigazione privata non resta nulla dopo ` +
      `la chiusura.</p><div class="row">` +
      (this.confermaReset
        ? pulsante('reset', 'Conferma: cancella tutto', 'bad') + pulsante('unsure', 'Annulla')
        : pulsante('sure', 'Ricomincia da zero')) +
      `</div></div></section>`
    );
  },

  taratura() {
    const cilindrata = this.cilindrataTaratura || voce();
    const timbri = salvataggio.timbro || {};
    const tarata = timbri[cilindrata];
    return (
      `<h3>Tara il suono su un video</h3>` +
      `<p class="fine">Il gioco ascolta 10 secondi di uno scooter vero e copia il timbro ` +
      `sulla cilindrata scelta. Serve un’accelerata senza musica né voci. L’audio non ` +
      `viene salvato.</p>` +
      scelte(
        'tcc',
        [50, 70, 94, 100, 115, 125, 180, 300, 500, 560].map(cc => [
          cc,
          cc + ' cc' + (timbri[cc] ? ' ✓' : ''),
        ]),
        cilindrata,
      ) +
      `\n      ` +
      `<div class="row">` +
      (Tara.puo() ? pulsante('tscheda', 'Ascolta una scheda', 'main') : '') +
      (Tara.mic() ? pulsante('tmic', 'Ascolta dal microfono') : '') +
      `${pulsante('tprova', 'Prova il ' + cilindrata + ' cc')}` +
      `${tarata ? pulsante('tvia', 'Togli taratura') : ''}</div>\n      <p class="fine">` +
      (Tara.puo()
        ? 'Apri il video in un’altra scheda e fallo partire. Poi premi il pulsante, scegli ' +
          'quella scheda e attiva la condivisione dell’audio.'
        : 'Fai suonare il video su un altro dispositivo vicino al microfono. Dal computer, con ' +
          'Chrome o Edge, puoi ascoltare direttamente la scheda del video.') +
      `</p><p id="tmsg" role="status">${tarata ? 'Taratura del ' + cilindrata + ' cc attiva.' : ''}</p>` +
      (Object.keys(timbri).length
        ? `<div class="row">` + pulsante('tcopia', 'Copia il codice delle tarature') + `</div>`
        : '')
    );
  },

  async tara(sorgente) {
    if (this.taraturaInCorso) {
      return;
    }

    this.taraturaInCorso = 1;
    const cilindrata = this.cilindrataTaratura || voce();

    const mostra = testo => {
      const elemento = document.getElementById('tmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    mostra('Scegli cosa ascoltare…');
    let esito;

    try {
      const risultato = await Tara.ascolta(sorgente, cilindrata, secondi =>
        mostra('Ascolto il motore… ' + Math.max(0, secondi)),
      );
      esito = risultato.sicuro
        ? `Fatto: ${cilindrata} cc tarato, motore sentito tra ${Math.round(risultato.da / 100) * 100} ` +
          `e ${Math.round(risultato.a / 100) * 100} giri.`
        : `${cilindrata} cc tarato, ma il motore si distingueva poco: se non ti convince, riprova con ` +
          `un tratto più pulito.`;
    } catch (e) {
      esito =
        e.message === 'muto'
          ? 'Manca l’audio: riprova e attiva la condivisione dell’audio della scheda.'
          : e.message === 'silenzio'
            ? 'Non sento niente: controlla che il video stia suonando.'
            : e.name === 'NotAllowedError'
              ? 'Permesso negato o annullato. Dentro Claude può essere bloccato: usa il gioco dal ' +
                'link web.'
              : 'Ascolto non riuscito su questo browser. Prova con Chrome o Edge dal computer.';
    }

    this.taraturaInCorso = 0;

    if (gara) {
      return;
    }

    if (this.pagina === 'opzioni') {
      const pannello = app.querySelector('.scroller');
      const scorrimento = pannello.scrollTop;
      this.ridisegna();
      app.querySelector('.scroller').scrollTop = scorrimento;
      mostra(esito);
    }
  },

  luci() {
    const lavorazioni = salvataggio.mount.lu || LU0;
    return (
      `<p class="fine">Lavori su: <b>` +
      `${part('cil', salvataggio.mount.cil).name}</b>. Ogni cilindro conserva la sua lavorazione.</p>` +
      `<div id="fasi">${this.fasi()}</div>` +
      Object.entries(LUCI)
        .map(
          ([voce, luce]) =>
            `<div class="adj"><label for="l-${voce}">${luce.label}<output id="lo-${voce}">` +
            `${this.testoMillimetri(lavorazioni[voce])}</output></label><div>` +
            `<button data-a="lnud" data-v="${voce},-1" aria-label="${luce.label}: meno">−</button>` +
            `<input type="range" id="l-${voce}" data-i="luce" data-k="${voce}" min="0" max="${luce.max}" ` +
            `step="${luce.step}" value="${lavorazioni[voce]}">` +
            `<button data-a="lnud" data-v="${voce},1" aria-label="${luce.label}: più">+</button></div>` +
            `<small>${luce.tip}</small></div>`,
        )
        .join('')
    );
  },

  pilota() {
    return (
      `<h3>Chi guida</h3><p>Pilota da ${pesoPil(salvataggio.mount)} kg, alto ${PIL0.cm} cm. Misure ` +
      `fisse.</p>`
    );
  },

  dati() {
    const regolazioni = regolazioniDi(this.stradaRegolazioni);
    const cilindro = part('cil', salvataggio.mount.cil);
    const formatta = (numero, decimali = 2) => numero.toFixed(decimali).replace('.', ',');

    if (this.zonaAperta === 'testa') {
      const rapporto = compressione(cilindro, regolazioni, salvataggio.mount.lu || LU0);
      return (
        `<div><b>${formatta(rapporto.rc, 1)}:1</b>compressione geometrica</div>` +
        (cilindro.f
          ? `<div><b>${formatta(ideals4(salvataggio.mount, percorsoDi(this.stradaRegolazioni), regolazioni).rcMax, 1)}:1</b>limite prima che ` +
            `detoni</div>`
          : `<div><b>${formatta(rapporto.eff, 1)}:1</b>effettiva, a scarico chiuso</div>`) +
        `<div><b>${formatta(rapporto.vs, 1)}</b>cc di cilindrata</div><div><b>` +
        `${formatta(rapporto.vt)}</b>cc sopra il pistone</div>`
      );
    }

    if (this.zonaAperta === 'assetto') {
      const prestazioni = calc(salvataggio.mount, regolazioni, percorsoDi(this.stradaRegolazioni));
      const forza = spinta(prestazioni);
      const interasse = 1.2 * (1 + (MODELLI[salvataggio.mount.m].wl - 1) * 0.6);
      return (
        `<div><b>${formatta(forza / G)} g</b>spinta massima in partenza</div><div><b>` +
        `${formatta(prestazioni.wl / G)} g</b>oltre, si impenna</div><div><b>` +
        (forza > prestazioni.wl * 1.35
          ? 'Molto'
          : forza > prestazioni.wl * 1.04
            ? 'Sì'
            : forza > prestazioni.wl * 0.8
              ? 'Appena'
              : 'No') +
        `</b>si impenna?</div><div><b>${Math.round((prestazioni.gx / interasse) * 100)}%</b>del peso ` +
        `davanti</div>`
      );
    }

    if (this.zonaAperta === 'turbo') {
      const prestazioni = calc(salvataggio.mount, regolazioni, percorsoDi(this.stradaRegolazioni));
      const turbo = prestazioni.tur;
      const tenutaBielle = part('rin', salvataggio.mount.rin).bar + (cilindro.bar || 0) * 0.5;
      return turbo
        ? `<div><b>${formatta(prestazioni.b)}</b>bar</div><div>` +
            `<b>+${Math.round(prestazioni.kb * 100)}%</b>di coppia in pressione</div><div><b>` +
            `${turbo.on}–${turbo.pieno}</b>giri: da quando spinge a quando è piena</div><div><b>` +
            `${formatta(tenutaBielle)}</b>bar che reggono le bielle</div>`
        : '<p class="fine">Motore aspirato. Il kit turbo comprende turbina, collettore, ' +
            'intercooler e wastegate: prima di alzare la pressione guarda bielle, alimentazione, ' +
            'centralina e compressione.</p>';
    }

    const prestazioni = calc(salvataggio.mount, regolazioni, percorsoDi(this.stradaRegolazioni));
    const riduzione = ([x, y]) => formatta(y / x);
    const tipoMotore = famiglia(salvataggio.mount.m);
    const velocitaA = riduzioneCambio =>
      Math.round(((prestazioni.shift * CIRC) / 60 / riduzioneCambio) * 3.6);
    return (
      `<div><b>${riduzione(ZPF[tipoMotore][regolazioni.zp])}</b>primari</div><div><b>` +
      `${riduzione(ZSF[tipoMotore][regolazioni.zs])}</b>secondari</div><div><b>${formatta(prestazioni.fin)}:1</b>totale</div><div><b>` +
      `${velocitaA(prestazioni.lo)}–${velocitaA(prestazioni.hi)}</b>km/h, variatore chiuso e tutto aperto</div>`
    );
  },

  testoMillimetri(millimetri) {
    return '+' + millimetri.toFixed(1).replace('.', ',') + ' mm';
  },

  fasi() {
    const lavorazioni = salvataggio.mount.lu || LU0;
    const gradi = fasi(part('cil', salvataggio.mount.cil), lavorazioni);
    const scrivi = numero => Math.round(numero) + '°';

    const rettangolo = (x, y, largo, fondo, raggio) =>
      `<rect x="${x - largo / 2}" y="${y}" width="${largo}" height="${fondo - y}" rx="${raggio}"/>`;

    const disegna = (luci, attributi) =>
      `<g ${attributi}>${rettangolo(160, 34 - luci.sc * 9, 66 + luci.la * 6, 112, 12)}` +
      [-1, 1]
        .map(
          lato =>
            rettangolo(160 + lato * 62, 46 - luci.bo * 9, 22, 86, 7) +
            rettangolo(160 + lato * 102, 66 - luci.tr * 9, 34, 118, 6) +
            rettangolo(160 + lato * 142, 66 - luci.tr * 9, 30, 118, 6),
        )
        .join('') +
      `</g>`;

    return (
      `<svg class="luci" viewBox="0 0 320 130" role="img" aria-label="Luci del cilindro ` +
      `viste in piano: scarico al centro, booster e travasi ai lati">` +
      `${disegna(lavorazioni, 'fill="#ff9d1c"')}` +
      disegna(LU0, 'fill="none" stroke="#171717" stroke-width="1.5" stroke-dasharray="4 3"') +
      `</svg><div class="nums"><div><b>${scrivi(gradi.sc)}</b>fase di scarico</div><div><b>` +
      `${scrivi(gradi.tr)}</b>fase di travaso</div><div><b>${scrivi(gradi.pre)}</b>prescarico</div></div>`
    );
  },

  luce(voce, millimetri) {
    if (!Object.hasOwn(LUCI, voce) || !Number.isFinite(millimetri)) {
      return;
    }

    millimetri = +clamp(millimetri, 0, LUCI[voce].max).toFixed(1);

    if (!document.getElementById('l-' + voce)) {
      return;
    }

    impostaLuci({ ...LU0, ...salvataggio.mount.lu, [voce]: millimetri });
    document.getElementById('l-' + voce).value = millimetri;
    document.getElementById('lo-' + voce).textContent = this.testoMillimetri(millimetri);
    document.getElementById('fasi').innerHTML = this.fasi();
    this.live();
  },

  testoRegolazione(voce, numero) {
    const limiti = adjD(voce);
    return limiti.names ? limiti.names[numero] : String(numero).replace('.', ',') + limiti.u;
  },

  dyno(giriAttuali) {
    const tela = document.getElementById('dyno');

    if (!tela) {
      return;
    }

    const largo = tela.clientWidth;
    const alto = tela.clientHeight;
    const densita = devicePixelRatio || 1;
    tela.width = largo * densita;
    tela.height = alto * densita;
    const ctx = tela.getContext('2d');
    ctx.scale(densita, densita);
    const prestazioni = calc(
      salvataggio.mount,
      regolazioniDi(this.stradaRegolazioni),
      percorsoDi(this.stradaRegolazioni),
    );
    const cavalliMax = Math.max(12, Math.ceil(prestazioni.P / 6) * 6);
    const quattroTempi = prestazioni.t4;
    const giriMin = quattroTempi ? 1500 : 3000;
    const giriMax = quattroTempi ? 11000 : 16000;
    const ascissa = giri => 34 + ((giri - giriMin) / (giriMax - giriMin)) * (largo - 46);
    const ordinata = cavalli => alto - 24 - (cavalli / cavalliMax) * (alto - 40);
    ctx.font = '13px Inter,sans-serif';
    ctx.fillStyle = '#d9d6cf';
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.textAlign = 'right';

    for (
      let cavalli = 0;
      cavalli <= cavalliMax;
      cavalli += cavalliMax > 90 ? 30 : (cavalliMax > 24 && alto < 140) || cavalliMax > 48 ? 12 : 6
    ) {
      ctx.beginPath();
      ctx.moveTo(34, ordinata(cavalli));
      ctx.lineTo(largo - 12, ordinata(cavalli));
      ctx.stroke();
      ctx.fillText(cavalli, 28, ordinata(cavalli) + 4);
    }

    ctx.textAlign = 'center';

    for (
      let giri = quattroTempi ? 2 : 4;
      giri <= giriMax / 1000;
      giri += largo < 430 && !quattroTempi ? 4 : 2
    ) {
      ctx.fillText(giri, ascissa(giri * 1000), alto - 6);
    }

    const linea = (curva, colore, spessore) => {
      ctx.beginPath();

      for (let giri = giriMin; giri <= giriMax; giri += 80) {
        ctx.lineTo(ascissa(giri), ordinata(curva(giri)));
      }

      ctx.strokeStyle = colore;
      ctx.lineWidth = spessore;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    linea(giri => (prestazioni.curve(giri) / giri) * prestazioni.peak * 0.62, '#ff9d1c', 2);
    linea(prestazioni.curve, '#b9e51e', 3.5);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ascissa(prestazioni.shift), 12);
    ctx.lineTo(ascissa(prestazioni.shift), alto - 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    const aDestra = ascissa(prestazioni.shift) > largo * 0.7;
    ctx.textAlign = aDestra ? 'right' : 'left';
    ctx.fillText(
      'cambiata ' + Math.round(prestazioni.shift / 100) * 100,
      ascissa(prestazioni.shift) + (aDestra ? -6 : 6),
      18,
    );
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b9e51e';
    ctx.fillText('Potenza', 40, 18);
    ctx.fillStyle = '#ff9d1c';
    ctx.fillText('Coppia', 96, 18);

    if (giriAttuali) {
      ctx.fillStyle = '#ff3b12';
      ctx.beginPath();
      ctx.arc(ascissa(giriAttuali), ordinata(prestazioni.curve(giriAttuali)), 6, 0, 7);
      ctx.fill();
    }
  },

  estetica() {
    const aspetto = salvataggio.look;

    const serie = [
      [1, 'Prima serie'],
      [2, 'Seconda serie'],
    ];

    return (
      (salvataggio.mount.m !== 'zip'
        ? ''
        : `<h3>Anteriore</h3>${scelte('lf', serie, aspetto.f)}<h3>Posteriore</h3>${scelte('lr', serie, aspetto.r)}` +
          `<p class="fine">` +
          (aspetto.f === aspetto.r
            ? aspetto.f === 1
              ? 'Zip SP prima serie, dal 1996.'
              : 'Zip SP seconda serie, dal 2000.'
            : 'Ibrido: ' +
              (aspetto.f === 1
                ? 'scudo prima serie con coda seconda serie.'
                : 'scudo seconda serie con coda prima serie.')) +
          `</p>`) +
      (`\n      ` +
        `<h3>Livrea</h3><div class="livs">` +
        LIVERIES.map((livrea, indice) =>
          livrea.l &&
          (salvataggio.mount.m !== 'zip' ||
            (livrea.l !== okTeam(salvataggio.team) && livrea.l !== aspetto.l))
            ? ''
            : `<button data-a="liv" data-v="${indice}" ` +
              (`aria-pressed="` +
                (livrea.l
                  ? aspetto.l === livrea.l
                  : !aspetto.l && livrea.c.join() === aspetto.c.join()) +
                `">`) +
              `<i style="background:linear-gradient(100deg,${livrea.c[0]} 45%,${livrea.c[1]} 45% ` +
              `75%,${livrea.c[2]} 75%)"></i>${livrea.name}</button>`,
        ).join('') +
        `</div>` +
        (salvataggio.mount.m === 'zip' && !salvataggio.team
          ? `<p class="fine">Le livree complete dei team si sbloccano entrando in una ` +
            `squadra.</p>`
          : '') +
        `<div class="row">` +
        pulsante('go', salvataggio.team ? 'Il tuo team' : 'Scegli il team', '', 'team') +
        `</div>\n      ` +
        `<h3>Colori</h3><div class="cols">` +
        ['Scudo', 'Fianchi', 'Pedana']
          .map(
            (nome, indice) =>
              `<label>${nome}<input type="color" id="col${indice}" data-i="col" data-k="${indice}" ` +
              `value="${aspetto.c[indice]}"></label>`,
          )
          .join('') +
        `<label>Cerchi<input type="color" id="colr" data-i="rim" ` +
        `value="${aspetto.rim || '#17181a'}"></label></div>\n      <h3>Pilota</h3>` +
        `<div class="cols"><label>Nome<input id="pname" data-i="name" maxlength="16" ` +
        `value="${esc(salvataggio.name)}" autocomplete="off"></label><label>Numero` +
        `<input id="pnum" data-i="num" type="number" min="1" max="999" ` +
        `value="${salvataggio.num}"></label></div>`)
    );
  },

  online() {
    const rete = Net;

    if (!rete.collegamento) {
      return (
        `<section class="panel">${intestazione('Online')}<div class="scroller">` +
        `<p>Crea una stanza e passa il codice agli amici, oppure entra nella loro. Si corre ` +
        `in due o in tre insieme, con tabellone fino a dodici piloti, ognuno con il proprio ` +
        `scooter.</p><div class="cols"><label>Il tuo nome` +
        `<input id="onn" data-i="name" maxlength="16" value="${esc(salvataggio.name)}" ` +
        `autocomplete="off"></label></div><p>` +
        (salvataggio.team
          ? stemmaImg(okTeam(salvataggio.team), 40) +
            ' Corri per <b>' +
            TEAM[okTeam(salvataggio.team)].n +
            '</b>.'
          : 'Corri senza squadra.') +
        ` ` +
        pulsante('go', salvataggio.team ? 'Cambia' : 'Scegli il team', '', 'team') +
        `</p><div class="row">${pulsante('host', 'Crea una stanza', 'main')}</div>` +
        `<h3>Entra con un codice</h3><div class="row">` +
        `<input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" ` +
        `aria-label="Codice stanza" placeholder="ABCD" value="${esc(this.codiceInvito || '')}">` +
        `${pulsante('join', 'Entra')}</div><p id="nmsg" role="status">${this.messaggioRete || ''}</p>` +
        (this.daAggiornare
          ? `<div class="row">${pulsante('aggiorna', 'Aggiorna il gioco', 'main')}</div>`
          : '') +
        (WEB
          ? `<div class="row">${pulsante('prete', 'Prova la connessione')}</div>` +
            ('<p class="fine">Non serve un account. Chi crea la stanza può uscire un attimo per ' +
              'mandare il codice, poi deve tornare qui.</p>')
          : '<p class="fine">Da questa copia non si gioca online con gli amici. Apri il <a ' +
            'href="https://chuck2906.github.io/MaleossaZP/" target="_blank" rel="noopener">gioco ' +
            'pubblico</a>.</p>') +
        `</div></section>`
      );
    }

    const sonoDirettore = rete.isHost;
    const pronti = rete.piloti.length - rete.versioniVecchie().length;
    return (
      `<section class="panel"><header>${pulsante('leave', 'Esci', 'back')}` +
      `<h1>Stanza ${esc(rete.code.toUpperCase())}</h1></header><div class="scroller">` +
      (WEB ? `<div class="row">${pulsante('invite', 'Invita con un link', 'main')}</div>` : '') +
      `<ul class="riders">` +
      rete.piloti
        .map(
          pilota =>
            `<li><i style="background:linear-gradient(100deg,${pilota.look.c[0]} 55%,${pilota.look.c[1]} ` +
            `55% 80%,${pilota.look.c[2]} 80%);color:${inkOn(pilota.look.c[0])}">${pilota.look.num}</i>` +
            `${stemmaImg(pilota.look.te, 48)}<span><b>${esc(pilota.look.name)}, ${pilota.look.cc} cc</b>` +
            `${pilota.look.te ? TEAM[pilota.look.te].n + '. ' : ''}${pilota.me ? 'Tu' : ''}` +
            (pilota === rete.direttore
              ? pilota.me
                ? ', direttore di gara'
                : 'Direttore di gara'
              : '') +
            (rete.postaRichiesta() && rete.accettaPosta(pilota)
              ? pilota.me || pilota === rete.direttore
                ? ', ci sta'
                : 'Ci sta'
              : '') +
            `${pilota.boss ? ', Boss' : ''}</span></li>`,
        )
        .join('') +
      `</ul>\n      ` +
      `${this.squadre()}${this.tabellone()}${this.posta()}` +
      (rete.tabellone && this.comandiDirettore()
        ? `<div class="row">${this.comandiDirettore()}</div>`
        : '') +
      (sonoDirettore
        ? `${this.strade(1)}<h3>Scooter in pista</h3>` +
          scelte(
            'onc',
            [
              [2, 'Due alla volta'],
              [3, 'Tre insieme'],
            ],
            this.scelteGara.pilotiInPista || 3,
          ) +
          (rete.versioniVecchie().length
            ? `<p><b>` +
              esc(
                rete
                  .versioniVecchie()
                  .map(pilota => pilota.look.name)
                  .join(', '),
              ) +
              `</b>: versione vecchia del gioco. Per correre bisogna ricaricare la pagina e ` +
              `rientrare.</p>`
            : '') +
          `<h3>Posta a testa</h3>` +
          scelte(
            'opost',
            [[0, 'Niente'], ...[50, 100, 250, 500, 1000].map(importo => [importo, euro(importo)])],
            rete.postaRichiesta(),
          ) +
          `<p>` +
          (pronti < 2
            ? 'Serve almeno un altro pilota.'
            : this.scelteGara.pilotiInPista === 2
              ? 'Sfide a due, a eliminazione: chi vince passa il turno. ' +
                pronti +
                ' piloti' +
                (pronti % 2 ? ', a ogni turno dispari uno passa senza correre.' : '.')
              : pronti === 3
                ? 'Tre piloti, una gara sola: vince il più veloce.'
                : pronti === 2
                  ? 'Siete in due: duello.'
                  : pronti +
                    ' piloti: gare da ' +
                    [
                      ...new Set(
                        dividiInBatterie(rete.piloti.slice(0, pronti), 3).map(
                          batteria => batteria.length,
                        ),
                      ),
                    ].join(' e da ') +
                    ', chi vince passa il turno.') +
          `</p><div class="row">` +
          pulsante(
            'dnew',
            'Estrai le sfide e parti',
            rete.tabellone && !rete.campione() ? '' : 'main',
          ) +
          `</div>`
        : rete.direttore
          ? '<p>Aspetta che il direttore di gara dia il via.</p>'
          : '<p>In questa stanza non c’è un direttore di gara. Controlla il codice.</p>') +
      `</div></section>`
    );
  },

  aggiornaStanza() {
    if (this.pagina === 'online' && !gara) {
      const html = this.online();

      if (html !== this.ultimaStanza) {
        this.ridisegna();
        this.ultimaStanza = html;
      }
    } else if (gara && gara.net) {
      if (gara.ended) {
        this.risultatoOnline();
      }
    }
  },

  stanzaPersa() {
    if (Net.rimborsaPosta()) {
      this.toast('Stanza persa: posta restituita');
    }

    this.messaggioRete = 'Collegamento perso. Riprova.';
    Net.collegamento = null;
    Chat.via();

    if (!gara) {
      this.go('online');
    } else if (gara.net) {
      gara.riv.forEach(rivale => (rivale.gone = true));

      if (gara.ended) {
        this.risultatoOnline();
      }
    }
  },

  async entraInStanza(code, host) {
    const tentativo = (this.tentativoRete = (this.tentativoRete || 0) + 1);
    this.messaggioRete = 'Collegamento in corso…';
    this.daAggiornare = false;
    this.ridisegna();
    P2P.dice = testo => {
      if (Net.collegamento && Net.piloti.length) {
        return this.toast(testo);
      }

      this.messaggioRete = testo;
      const elemento = document.getElementById('nmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    try {
      await Net.entra(code, host);
      this.messaggioRete = '';
      this.go('online');
    } catch (errore) {
      if (tentativo !== this.tentativoRete) {
        return;
      }

      this.messaggioRete =
        errore.msg ||
        (WEB
          ? 'Il collegamento non riesce. Riprova.'
          : 'Da questa copia non si gioca online. Usa il gioco pubblico.');

      if (errore.obsoleta) {
        this.daAggiornare = true;
        this.codiceInvito = code.toUpperCase();
      }

      Net.collegamento = null;
      this.ridisegna();
    }
  },

  // Motore rotto: si ripara prima di ripartire. Se i soldi non bastano il meccanico si accontenta
  avaria() {
    const guasto = salvataggio.mount.rotto;

    if (!guasto) {
      return '';
    }

    const costo = costoGuasto(salvataggio.mount);
    return (
      `<div class="rotto"><b>${GUASTI[guasto][0]}</b><p>${GUASTI[guasto][1]} Riparazione: ${euro(costo)}` +
      (salvataggio.money < costo
        ? `. Hai solo ${euro(salvataggio.money)}: ${conMecc('', 'il meccanico').trim()} si accontenta`
        : '') +
      `.</p></div>`
    );
  },

  ripara() {
    const guasto = salvataggio.mount.rotto;

    if (!guasto) {
      return 0;
    }

    const costo = Math.min(salvataggio.money, costoGuasto(salvataggio.mount));
    salvataggio.money -= costo;
    delete salvataggio.mount.rotto;
    salva();
    return costo;
  },

  guasto(ripresa, paginaIndietro) {
    if (gara) {
      this.chiudiGara(true);
    }

    this.ripresaDopoGuasto = ripresa;
    this.mostraRisultato(
      'Motore da riparare',
      this.avaria() +
        `<h3>${mecc()} dice</h3><ul>${
          rischi(
            calc(
              salvataggio.mount,
              regolazioniDi(this.stradaRegolazioni || prossimaStrada()),
              percorsoDi(this.stradaRegolazioni || prossimaStrada()),
            ),
            percorsoDi(this.stradaRegolazioni || prossimaStrada()),
          )
            .map(rischio => `<li>${rischio}</li>`)
            .join('') || '<li>Prima di ripartire controlla olio, miscela, carburazione e giri.</li>'
        }</ul>`,
      pulsante('ripara', 'Ripara e parti', 'main') +
        pulsante('endrace', 'Officina', '', 'officina') +
        pulsante('endrace', 'Indietro', '', paginaIndietro || 'home'),
    );
  },

  caricaGara(opzioni) {
    if (salvataggio.mount.rotto) {
      if (opzioni.net) {
        this.toast('Motore riparato: ' + euro(this.ripara()));
      } else {
        this.guasto(() => this.caricaGara(opzioni), opzioni.back || 'drag');
        return;
      }
    }

    Stats.gara(opzioni);
    app.hidden = true;
    document.getElementById('load').hidden = false;
    Snd.init();
    setTimeout(() => {
      try {
        gara = new Drag(opzioni);
      } finally {
        document.getElementById('load').hidden = true;
      }
    }, 40);
  },

  mostraRisultato(titolo, contenuto, pulsanti) {
    app.hidden = false;
    this.pagina = 'res';
    app.className = 's-res';
    app.innerHTML =
      `<section class="panel"><header><h1>${titolo}</h1></header><div class="scroller">` +
      `${/class="rotto"/.test(contenuto) ? '' : this.avaria()}${contenuto}<div class="row">` +
      (pulsanti || pulsante('endrace', 'Continua', 'main', 'drag')) +
      `</div></div></section>`;
  },

  chiudiGara(nascondiMenu) {
    if (gara) {
      gara.dispose();
      gara = null;
    }

    document.getElementById('pause').hidden = true;

    if (!nascondiMenu) {
      app.hidden = false;
    }
  },

  pause() {
    if (!gara || gara.ended) {
      return;
    }

    const riquadro = document.getElementById('pause');
    const inPausa = riquadro.hidden;
    riquadro.hidden = !inPausa;

    if (!gara.net) {
      gara.paused = inPausa;
    }

    if (inPausa) {
      riquadro.querySelector('button').focus();
    }
  },

  sbloccaScooter() {
    let aggiunti = 0;

    for (const modello in MODELLI) {
      if (
        MODELLI[modello].price &&
        !salvataggio.garage.some(scooter => scooter.mount.m === modello && !scooter.tr)
      ) {
        nuovoScooter(modello);
        aggiunti++;
      }
    }

    for (const premio in TROFEI) {
      if (!haTrofeo(premio)) {
        assegnaTrofeo(premio);
        aggiunti++;
      }
    }

    salva();
    Snd.init();
    [440, 554, 659, 880].forEach((frequenza, indice) =>
      setTimeout(() => Snd.beep(frequenza, 0.18), indice * 110),
    );
    this.toast(
      aggiunti ? 'Garage al completo: tutti gli scooter sono tuoi' : 'Hai già tutti gli scooter',
    );

    if (!gara) {
      this.go('garage');
    }
  },

  sbloccaRicambi() {
    salvataggio.cheat = true;
    salvataggio.money = 99999;

    for (const tipo in PARTS) {
      salvataggio.owned[tipo] = PARTS[tipo].items.map(pezzo => pezzo.id);
    }

    salva();
    Snd.init();
    [660, 880, 1320].forEach((frequenza, pezzo) =>
      setTimeout(() => Snd.beep(frequenza, 0.2), pezzo * 110),
    );
    this.toast('Trucco attivo: tutti i ricambi sbloccati');

    if (!gara) {
      this.ridisegna();
    }
  },

  toast(testo) {
    const riquadro = document.getElementById('toast');
    riquadro.textContent = testo;
    riquadro.hidden = false;
    clearTimeout(this.timerToast);
    this.timerToast = setTimeout(() => (riquadro.hidden = true), 2800);
  },

  suonaMotore(mostraGrafico) {
    Snd.init();

    if (!Snd.ctx) {
      return;
    }

    Snd.tipo(voce());
    UI.bo = 0;
    const prestazioni = calc(
      salvataggio.mount,
      regolazioniDi(this.stradaRegolazioni || prossimaStrada()),
      percorsoDi(this.stradaRegolazioni || prossimaStrada()),
    );
    const inizio = performance.now();
    const prova = (this.provaMotore = Math.random());

    const passo = () => {
      const secondi = (performance.now() - inizio) / 1000;

      if (prova !== this.provaMotore || gara) {
        return;
      }

      if (secondi > 4.6) {
        Snd.silence();
        this.dyno();
        return;
      }

      const top = Math.min(prestazioni.lim, prestazioni.peak * 1.12);

      const giri =
        secondi < 0.6
          ? prestazioni.t4
            ? 1500
            : 2200
          : secondi < 3.4
            ? lerp(prestazioni.t4 ? 2000 : 3000, top, Math.pow((secondi - 0.6) / 2.8, 0.8))
            : lerp(top, 2000, Math.min(1, (secondi - 3.4) / 1));

      {
        const gas = secondi > 0.6 && secondi < 3.4 ? 1 : 0;
        Snd.drive(Snd.voices[0], giri, gas, 0.55);
        Snd.turbo?.(prestazioni.tur ? prestazioni.b * sali(giri, prestazioni.tur) * gas : 0, gas);
      }

      if (mostraGrafico && giri > (prestazioni.t4 ? 1600 : 3000)) {
        this.dyno(giri);
      }

      requestAnimationFrame(passo);
    };

    passo();
  },
};

const AZIONI = {
  vendi(conferma) {
    if (!conferma) {
      UI.confermaVendita = 1;
      UI.ridisegna();
      return;
    }

    UI.confermaVendita = 0;

    if (conferma === '1') {
      const nome = nomeScooter(salvataggio.garage[salvataggio.sc]);
      const incasso = vendiScooter();
      garage.refresh();

      if (incasso) {
        UI.toast(nome + ' venduto a ' + euro(incasso));
      }
    }

    UI.ridisegna();
  },

  usa(indice) {
    if (!salvataggio.garage[+indice]) {
      return;
    }

    UI.confermaVendita = 0;
    riponiScooter();
    usaScooter(+indice);
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  vedi(scelta) {
    const premio = scelta.startsWith('t:');
    const modello = premio ? scelta.slice(2) : scelta;
    garage.sc.build({
      ...aspettoPilota(),
      m: modello,
      f: 1,
      r: 1,
      tb: 0,
      np: 0,
      c: (premio ? TROFEI : MODELLI)[modello].c,
      rim: coloreCerchi(modello),
    });
  },

  prendi(id) {
    UI.confermaVendita = 0;
    const modello = Object.hasOwn(MODELLI, id) && MODELLI[id];

    if (!modello?.price) {
      return;
    }

    if (salvataggio.money < modello.price) {
      UI.toast('Ti mancano ' + euro(modello.price - salvataggio.money));
      return;
    }

    if (salvataggio.garage.length >= 12) {
      UI.toast('Il garage è pieno');
      return;
    }

    salvataggio.money -= modello.price;
    nuovoScooter(id, 1);
    salva();
    garage.refresh();
    UI.ridisegna();
    UI.toast(modello.n + ' in garage, pronto da configurare');
  },

  boss(acceso) {
    salvataggio.bossOn = acceso === '1';
    salva();
    UI.ridisegna();
  },

  go(pagina) {
    if (gara) {
      UI.chiudiGara();
    }

    UI.messaggioCodice = '';

    if (pagina === 'officina') {
      UI.zonaAperta = '';
      UI.pezzoAperto = UI.cilindroInAttesa = null;
    }

    UI.ripresaDopoGuasto = null;
    UI.confermaReset = 0;
    UI.go(pagina);
  },

  setupfor(strada) {
    UI.stradaRegolazioni = strada;
    UI.zonaAperta = '';
    UI.pezzoAperto = UI.cilindroInAttesa = null;
    UI.go('officina');
  },

  ripara() {
    const ripresa = UI.ripresaDopoGuasto;
    const costo = UI.ripara();
    UI.ripresaDopoGuasto = null;
    UI.toast('Motore riparato: ' + euro(costo));

    if (ripresa && UI.pagina === 'res') {
      ripresa();
    } else if (UI.pagina === 'res') {
      UI.chiudiGara();
      UI.go('officina');
    } else {
      UI.ridisegna();
    }
  },

  capito() {
    document.getElementById('avviso').hidden = true;
  },

  testrun() {
    const scelteGara = UI.scelteGara;

    if (UI.stradaRegolazioni !== scelteGara.strada) {
      scelteGara.strada = UI.stradaRegolazioni;
      scelteGara.meteo = null;
    }

    scelteGara.modo = 'solo';
    scelteGara.biglietto = UI.biglietto([null]);
    UI.avviaGara();
  },

  endrace(pagina) {
    UI.chiudiGara();
    UI.go(pagina);
  },

  resume() {
    UI.pause();
  },

  exit() {
    const paginaIndietro = gara?.back || 'drag';
    UI.chiudiGara();
    UI.go(paginaIndietro);
  },

  lobby() {
    UI.chiudiGara();
    UI.go('online');
  },

  lnud(comando) {
    const [voce, verso] = comando.split(',');
    const luce = LUCI[voce];
    UI.luce(
      voce,
      +clamp((salvataggio.mount.lu || LU0)[voce] + luce.step * verso, 0, luce.max).toFixed(1),
    );
  },

  lucigara() {
    impostaLuci(Object.fromEntries(Object.entries(LUCI).map(([voce, luce]) => [voce, luce.best])));
    UI.ridisegna();
    UI.toast('Luci lavorate per la gara');
  },

  luciserie() {
    impostaLuci({ ...LU0 });
    UI.ridisegna();
    UI.toast('Luci riportate di serie');
  },

  nud(comando) {
    const [voce, verso] = comando.split(',');
    const limiti = adjD(voce);
    const regolazioni = regolazioniDi(UI.stradaRegolazioni);
    cambiaRegolazione(
      voce,
      +clamp(regolazioni[voce] + limiti.step * verso, limiti.min, limiti.max).toFixed(2),
    );
    salva();
    document.getElementById('a-' + voce).value = regolazioni[voce];
    document.getElementById('o-' + voce).textContent = UI.testoRegolazione(voce, regolazioni[voce]);
    UI.live();
  },

  rev() {
    UI.suonaMotore();
  },

  lf(serie) {
    salvataggio.look.f = +serie;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  lr(serie) {
    salvataggio.look.r = +serie;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  liv(indice) {
    salvataggio.look.c = [...LIVERIES[indice].c];
    salvataggio.look.l = LIVERIES[indice].l || 0;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  tcc(cilindrata) {
    UI.cilindrataTaratura = +cilindrata;
    UI.ridisegna();
  },

  tscheda() {
    UI.tara('scheda');
  },

  tmic() {
    UI.tara('mic');
  },

  tprova() {
    Tara.prova(UI.cilindrataTaratura || voce());
  },

  tvia() {
    const timbri = { ...salvataggio.timbro };
    delete timbri[UI.cilindrataTaratura || voce()];
    salvataggio.timbro = timbri;
    salva();
    UI.ridisegna();
  },

  async tcopia() {
    const testo = 'TIMBRO ' + JSON.stringify(salvataggio.timbro);

    try {
      await navigator.clipboard.writeText(testo);
      UI.toast('Codice copiato');
    } catch (errore) {
      document.getElementById('tmsg').textContent = testo;
    }
  },

  assist(livello) {
    salvataggio.opt.assist = +livello;
    salva();
    UI.ridisegna();
  },

  gfx(qualita) {
    salvataggio.opt.gfx = qualita;
    salva();
    GFX.quality(qualita);
    UI.ridisegna();
  },

  mosso(scelta) {
    salvataggio.opt.mosso = +scelta;
    salva();
    UI.ridisegna();
  },

  cine(scelta) {
    salvataggio.opt.cine = +scelta;
    salva();
    UI.ridisegna();
  },

  fps(scelta) {
    salvataggio.opt.fps = +scelta;
    salva();
    document.getElementById('fps').hidden = !+scelta;
    UI.ridisegna();
  },

  snd(sorgente) {
    if (sorgente === 'user' && !Snd.user) {
      UI.toast('Prima carica un file audio o video');
      return;
    }

    Snd.mode = salvataggio.opt.snd = sorgente;
    salva();
    UI.ridisegna();
  },

  sure() {
    UI.confermaReset = 1;
    UI.ridisegna();
  },

  unsure() {
    UI.confermaReset = 0;
    UI.ridisegna();
  },

  reset() {
    UI.confermaReset = 0;
    const boss = salvataggio.boss;
    const codici = salvataggio.codici;
    salvataggio = nuovoSalvataggio();
    salvataggio.boss = boss;
    salvataggio.codici = codici || {};
    sistemaGarage();
    regalo();
    salva();
    garage.refresh();
    UI.go('home');
  },

  host() {
    const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let codice = '';

    for (let i = 0; i < 4; i++) {
      codice += ALFABETO[(Math.random() * ALFABETO.length) | 0];
    }

    UI.entraInStanza(codice.toLowerCase(), true);
  },

  join() {
    const codice = document.getElementById('code').value.trim().toLowerCase();

    if (!/^[a-z0-9]{4}$/.test(codice)) {
      document.getElementById('nmsg').textContent = 'Il codice ha quattro lettere.';
      return;
    }

    UI.entraInStanza(codice, false);
  },

  leave() {
    Net.esci();
    UI.go('online');
  },

  async prete() {
    const mostra = testo => {
      UI.messaggioRete = testo;
      const elemento = document.getElementById('nmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    mostra('Provo la connessione, ci vogliono pochi secondi…');
    const risultato = await P2P.prova();
    const siNo = riuscito => (riuscito ? 'sì' : 'NO');
    mostra(
      `Server delle stanze: ${siNo(risultato.server)}. Collegamento diretto: ${siNo(risultato.diretto)}. ` +
        `Ripetitore: ${siNo(risultato.ponte)}` +
        (!risultato.ponte && risultato.err ? ' (errore ' + risultato.err + ')' : '') +
        `. ` +
        (!risultato.server
          ? 'Questa rete blocca il server: prova con un’altra.'
          : risultato.ponte
            ? 'Da qui si può giocare con chiunque.'
            : risultato.diretto
              ? 'Si gioca solo se anche l’altra rete lo permette.'
              : 'Questa rete blocca il gioco online: prova con un’altra.'),
    );
  },

  // ricarica la pagina con il codice nell'indirizzo, così la stanza è già scritta
  aggiorna() {
    location.hash = UI.codiceInvito || '';
    location.reload();
  },

  async invite() {
    const link = location.href.split('#')[0] + '#' + Net.code.toUpperCase();

    try {
      if (isTouch && navigator.share) {
        await navigator.share({ title: document.title, url: link });
        return;
      }

      await navigator.clipboard.writeText(link);
      UI.toast('Link copiato: mandalo agli amici');
    } catch (errore) {
      if (errore.name !== 'AbortError') {
        UI.toast(link);
      }
    }
  },

  cam() {
    Input.cam();
  },

  pause() {
    UI.pause();
  },
};

// Chat della stanza: gli ultimi messaggi di ognuno viaggiano per pochi secondi nel suo stato
// condiviso (ch) e non vengono salvati
const Chat = {
  MAX: 120,
  FRASI: ['Pronto!', 'Aspetta', 'Bella gara!', 'Rivincita?'],

  init() {
    const riquadro = (this.d = document.createElement('aside'));
    riquadro.id = 'chat';
    riquadro.hidden = true;
    riquadro.innerHTML =
      `<button id="chtab" aria-expanded="false" aria-controls="chbox">Chat` +
      `<b hidden></b></button><p id="chult" hidden></p>` +
      `<section id="chbox" aria-label="Chat della stanza"><header><h2>Chat</h2>` +
      `<button id="chx">Chiudi</button></header>` +
      `<ol id="chlog" role="log" aria-live="polite"></ol><div id="chfr">` +
      this.FRASI.map(frase => `<button type="button">${frase}</button>`).join('') +
      `</div><form><input id="chin" maxlength="${this.MAX}" autocomplete="off" ` +
      `enterkeyhint="send" aria-label="Messaggio" placeholder="Scrivi alla stanza">` +
      `<button class="main">Invia</button></form></section>`;
    document.body.append(riquadro);
    const cerca = selettore => riquadro.querySelector(selettore);
    this.tab = cerca('#chtab');
    this.n = cerca('#chtab b');
    this.ult = cerca('#chult');
    this.log = cerca('#chlog');
    this.inp = cerca('#chin');
    this.tab.onclick = () => this.mostra(!this.on);
    cerca('#chx').onclick = () => this.mostra(false);
    cerca('form').onsubmit = e => {
      e.preventDefault();

      if (this.invia(this.inp.value)) {
        this.inp.value = '';

        if (gara && !gara.ended) {
          this.mostra(false);
        }
      }
    };
    cerca('#chfr').onclick = e => {
      const bottone = e.target.closest('button');

      if (bottone && this.invia(bottone.textContent) && gara && !gara.ended) {
        this.mostra(false);
      }
    };
    addEventListener('pagehide', () => this.via());
    addEventListener(
      'keydown',
      e => {
        if (riquadro.hidden) {
          return;
        }

        if (e.key === 'Escape' && this.on) {
          e.stopImmediatePropagation();
          this.mostra(false);
        } else if (
          e.code === 'KeyT' &&
          gara &&
          !this.on &&
          !e.repeat &&
          !e.ctrlKey &&
          !e.metaKey &&
          !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
        ) {
          e.preventDefault();
          this.mostra(true);
        }
      },
      true,
    );
  },

  apri() {
    if (!this.d) {
      this.init();
    }

    this.visti = new Set();
    this.ritmo = {};
    this.miei = [];
    this.log.textContent = '';
    this.vuota = true;
    this.riga(null, 'Nessun messaggio. Li leggono solo i piloti in questa stanza.');
    this.nuovi(0);
    this.d.hidden = false;
  },

  via() {
    if (!this.d) {
      return;
    }

    clearTimeout(this.tm);
    this.mostra(false);
    clearTimeout(this.tu);
    this.ult.hidden = true;
    this.ult.textContent = '';
    this.log.textContent = '';
    this.inp.value = '';
    this.miei = [];
    this.visti = new Set();
    this.ritmo = {};
    this.nuovi(0);
    this.d.hidden = true;
  },

  mostra(aperta) {
    this.on = aperta;
    this.d.classList.toggle('on', aperta);
    this.tab.setAttribute('aria-expanded', aperta);

    if (aperta) {
      this.nuovi(0);
      this.ult.hidden = true;
      this.log.scrollTop = 1e6;

      if (!isTouch || !gara) {
        this.inp.focus({ preventScroll: true });
      }
    } else if (this.d.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  },

  nuovi(quanti) {
    this.nu = quanti;
    this.n.textContent = quanti > 9 ? '9+' : quanti;
    this.n.hidden = !quanti;
    this.tab.setAttribute('aria-label', quanti ? `Chat, ${quanti} da leggere` : 'Chat');
  },

  riga(pilota, testo) {
    const voce = document.createElement('li');

    if (pilota) {
      if (this.vuota) {
        this.log.textContent = '';
        this.vuota = false;
      }

      const nome = document.createElement('b');
      const colore = document.createElement('i');
      colore.style.background = pilota.look.c[0];
      nome.append(colore, pilota.me ? 'Tu' : pilota.look.name);
      voce.append(nome);

      if (pilota.me) {
        voce.className = 'me';
      }
    } else {
      voce.className = 'nota';
    }

    voce.append(testo);
    const inFondo = this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight < 60;
    this.log.append(voce);

    while (this.log.children.length > 80) {
      this.log.firstChild.remove();
    }

    if (inFondo || pilota?.me) {
      this.log.scrollTop = 1e6;
    }
  },

  invia(testo) {
    testo = [...String(testo).replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');
    const adesso = performance.now();

    if (!testo || !Net.collegamento) {
      return false;
    }

    if (adesso - (this.lt || -1e4) < 600) {
      return false;
    }

    this.lt = adesso;
    this.miei = [...this.miei, [(Math.random() * 1e9) | 0, testo]].slice(-3);
    Net.collegamento.presence({ ch: this.miei }).catch(() => UI.toast('Messaggio non inviato'));
    this.riga({ me: 1, look: aspettoPilota() }, testo);
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      this.miei = [];
      Net.collegamento?.presence({ ch: [] }).catch(() => {});
    }, 12000);
    return true;
  },

  leggi(peers) {
    if (!this.d || this.d.hidden) {
      return;
    }

    for (const pilota of peers) {
      const messaggi = pilota.raw.ch;

      if (pilota.me || !Array.isArray(messaggi) || !messaggi.length) {
        continue;
      }

      for (const messaggio of messaggi.slice(-3)) {
        if (
          !Array.isArray(messaggio) ||
          typeof messaggio[0] !== 'number' ||
          typeof messaggio[1] !== 'string'
        ) {
          continue;
        }

        const chiave = pilota.id + '|' + messaggio[0];

        if (this.visti.has(chiave)) {
          continue;
        }

        this.visti.add(chiave);
        const adesso = performance.now();
        const recenti = (this.ritmo[pilota.id] = (this.ritmo[pilota.id] || []).filter(
          istante => adesso - istante < 10000,
        ));

        if (recenti.length >= 8) {
          continue;
        }

        recenti.push(adesso);
        const testo = [...messaggio[1].replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');

        if (!testo) {
          continue;
        }

        this.riga(pilota, testo);

        if (!this.on) {
          this.nuovi(this.nu + 1);
          this.ult.textContent = pilota.look.name + ': ' + testo;
          this.ult.hidden = false;
          clearTimeout(this.tu);
          this.tu = setTimeout(() => (this.ult.hidden = true), 5000);

          if (!gara && Snd.ctx) {
            Snd.beep(740, 0.07);
          }
        }
      }
    }
  },
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');

  if (b) {
    AZIONI[b.dataset.a]?.(b.dataset.v);
  }
});

let timerColori;

const CAMPI = {
  scn(campo) {
    salvataggio.garage[salvataggio.sc].n = campo.value.trim();
    salva();
  },

  luce(campo) {
    UI.luce(campo.dataset.k, +campo.value);
  },

  vol(campo) {
    salvataggio.opt.vol = +campo.value;
    Snd.setVol(salvataggio.opt.vol);
    salva();
  },

  adj(campo) {
    const voce = campo.dataset.k;

    if (!Object.hasOwn(ADJ, voce)) {
      return;
    }

    cambiaRegolazione(voce, +campo.value);
    const ammesso = regolazioniDi(UI.stradaRegolazioni)[voce];

    if (ammesso !== +campo.value) {
      campo.value = ammesso;
    }

    document.getElementById('o-' + voce).textContent = UI.testoRegolazione(voce, ammesso);
    salva();
    UI.live();
  },

  trs(campo) {
    UI.stradaRegolazioni = UI.scelteGara.strada = campo.value;
    UI.scelteGara.meteo = null;
    UI.ridisegna();
  },

  col(campo) {
    salvataggio.look.c[campo.dataset.k] = campo.value;
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 120);
  },

  rim(campo) {
    salvataggio.look.rim = campo.value;
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 120);
  },

  name(campo) {
    const codiceSegreto = campo.value.replace(/\s/g, '').toLowerCase() === 'cinquantino';

    if (codiceSegreto) {
      campo.value = salvataggio.name = 'Pilota';
      garage.refresh();
      UI.sbloccaScooter();
      return;
    }

    this.capo(campo.value);
    salvataggio.name = campo.value.trim().slice(0, 16) || 'Pilota';
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 300);
  },

  async capo(testo) {
    testo = testo.trim().toLowerCase();

    if (testo.length !== 11 || !window.crypto?.subtle) {
      return;
    }

    try {
      await Boss.apri(testo);
    } catch (e) {
      return;
    }

    salvataggio.boss = salvataggio.bossOn = true;
    salvataggio.name = 'Boss';
    salva();
    UI.ridisegna();
    UI.toast('Modalità Boss attiva');
    return true;
  },

  num(campo) {
    salvataggio.num = clamp(parseInt(campo.value) || 1, 1, 999);
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 300);
  },

  srpm(campo) {
    Snd.user.rpm = +campo.value;
    document.getElementById('srpmo').textContent = campo.value;

    if (Snd.src) {
      Snd.cut(Snd.user.at, +campo.value);
    } else {
      Snd.save();
    }
  },

  sat(campo) {
    Snd.cut(+campo.value, Snd.user.rpm);
    document.getElementById('sato').textContent =
      (+campo.value).toFixed(1).replace('.', ',') + ' s';
  },
};

document.addEventListener('input', e => {
  const k = e.target.dataset?.i;

  if (k && k !== 'sfile') {
    CAMPI[k]?.(e.target);
  }
});

document.addEventListener('change', async e => {
  if (e.target.dataset?.i !== 'sfile' || !e.target.files[0]) {
    return;
  }

  const montaggio = document.getElementById('smsg');
  montaggio.textContent = 'Analizzo il file…';

  try {
    await Snd.load(e.target.files[0]);
    salvataggio.opt.snd = 'user';
    salva();
    UI.ridisegna();
  } catch (x) {
    montaggio.textContent = 'Non riesco a leggere l’audio di questo file. Prova con mp3 o wav.';
  }
});

;
// Officina: riepilogo con i consigli del meccanico, zone dello scooter, scheda di ogni pezzo con
// l'effetto calcolato.
// UI.tab è la zona ('' = riepilogo), UI.pz il pezzo aperto, UI.vuoi il cilindro comprato che
// aspetta un carter
const ZONE = {
  motore: 'Motore',
  turbo: 'Turbo',
  testa: 'Testa',
  carburazione: 'Carburazione',
  trasmissione: 'Trasmissione',
  assetto: 'Assetto',
  estetica: 'Estetica',
};

const ZONA = { carb: 'carburazione', ela: 'testa' };
const zonaDi = k => ZONA[k] || PARTS[k].tab; // dove li cerca chi gioca
// regolazioni sempre in vista, le altre sono "fini"
const BASE = new Set(['jet', 'mix', 'vc', 'sq', 'rol', 'zp', 'zs', 'bst', 'pf', 'pr']);
const nomePz = k => (is4(salvataggio.mount.m) && ETICHETTE_4T[k]) || PARTS[k].label;
const virg = (v, d = 2) => v.toFixed(d).replace('.', ',');

// Quanto rende un montaggio con le regolazioni del meccanico, sulla strada e sulla distanza scelte
const Stima = {
  mem: new Map(),

  dist(D) {
    return D.curve ? D.dist[0] : distPer(D, UI.scelteGara.distanza);
  }, // dove ci sono curve conta lo scatto

  chiave: (m, D) => D.id + '|' + distPer(D, UI.scelteGara.distanza) + '|' + JSON.stringify(m),

  di(m, D = percorsoDi(UI.stradaRegolazioni)) {
    const k = this.chiave(m, D);
    let r = this.mem.get(k);

    if (r) {
      return r;
    }

    const d = this.dist(D);
    const a = autoSetup(m, D);
    const c = calc(m, a, D);
    r = {
      a,
      c,
      t: tempo(c, d, 0, pendenza(D, d)).t,
      P: c.P,
      T: c.heat,
      r: rischi(c, D).filter(x => x.startsWith('<b>')).length,
    };

    if (this.mem.size > 900) {
      this.mem.clear();
    }

    this.mem.set(k, r);
    return r;
  },

  // Stima svelta per scremare: tre rapporti vicini a quello che ci si aspetta da potenza e giri
  // nuovi
  svelta(m, D, o) {
    const c = calc(m, baseSetup(m, D), D);
    const q = pista(D);
    const L = coppie(m.m);
    const r0 = (o.c.fin * (c.shift / o.c.shift)) / Math.cbrt(c.P / o.c.P);
    const lm = Math.min(c.lim, c.max + 300);
    const cu = c.curve;
    const C = { ...c, curve: r => cu(r) * (r > lm ? Math.max(0, 1 - (r - lm) / 250) : 1) };
    let b = 1e9;

    for (const f of [0.88, 1, 1.13]) {
      const r = L.reduce((x, y) => (Math.abs(y.r - r0 * f) < Math.abs(x.r - r0 * f) ? y : x)).r;
      b = Math.min(b, tempo({ ...C, lo: c.vlo * r, hi: c.vhi * r }, ...q, 1 / 30).t);
    }

    return b;
  },

  // Il montaggio che si otterrebbe con quel pezzo, senza toccare quello vero
  con(k, i) {
    const m = { ...salvataggio.mount, [k]: i.id };
    delete m.rotto;
    let cil = part('cil', m.cil);

    if (k === 'car' && UI.cilindroInAttesa) {
      cil = part('cil', UI.cilindroInAttesa);
      m.cil = cil.id;
      m.lu = { ...LU0, ...salvataggio.luci[cil.id] };
    }

    if (k === 'cil') {
      cil = i;
      m.lu = { ...LU0, ...salvataggio.luci[i.id] };

      if (!is4(m.m) && !adatto('car', part('car', m.car), i)) {
        m.car =
          carterPer(i) || i.car || PARTS.car.items.find(c => adatto('car', c, i))?.id || m.car;
      }
    }

    if ((k === 'cil' || k === 'car') && !is4(m.m) && !adatto('lam', part('lam', m.lam), cil)) {
      m.lam = isRun(m.m) ? 'rorig' : m.lam === 'k4' ? 'k12' : m.lam === 'k12' ? 'k4' : 'orig';
    }

    return m;
  },

  ora() {
    const m = { ...salvataggio.mount };
    delete m.rotto;
    return m;
  },

  // Calcola a pezzetti, così il menu resta fluido. Una nuova coda annulla la precedente
  coda(L, ogni, fine) {
    const n = (this.n = (this.n || 0) + 1);
    let j = 0;

    const f = () => {
      if (n !== this.n || gara || UI.pagina !== 'officina') {
        return;
      }

      const t0 = performance.now();

      while (j < L.length && performance.now() - t0 < 12) {
        ogni(L[j]);
        j++;
      }

      if (j < L.length) {
        setTimeout(f, 4);
      } else {
        fine?.();
      }
    };

    setTimeout(f, 30);
  },
};

Object.assign(UI, {
  zonaAperta: '',
  pezzoAperto: null,
  cilindroInAttesa: null,

  zone() {
    return Object.keys(ZONE).filter(k => k !== 'turbo' || is4(salvataggio.mount.m));
  },

  pezzi(z) {
    return Object.keys(PARTS).filter(k => zonaDi(k) === z && nelCat(PARTS[k], salvataggio.mount.m));
  },

  vaCon(k, i) {
    return (
      adatto(k, i, part('cil', (k === 'car' && this.cilindroInAttesa) || salvataggio.mount.cil)) &&
      !(k === 'alb' && part('cil', salvataggio.mount.cil).alb)
    );
  },

  officina() {
    if (!this.zone().includes(this.zonaAperta)) {
      this.zonaAperta = '';
      this.pezzoAperto = null;
    }

    if (
      this.pezzoAperto &&
      this.pezzoAperto !== 'luci' &&
      !this.pezzi(this.zonaAperta).includes(this.pezzoAperto)
    ) {
      this.pezzoAperto = null;
    }

    const t = this.stradaRegolazioni || (this.stradaRegolazioni = prossimaStrada());
    const D = percorsoDi(t);
    const a = regolazioniDi(t);
    const A = advice(salvataggio.mount, a, D);
    const c = A.c;
    const z = this.zonaAperta;
    const k = this.pezzoAperto;
    const est = z === 'estetica';
    const tit = k ? (k === 'luci' ? 'Luci del cilindro' : nomePz(k)) : z ? ZONE[z] : 'Officina';
    return (
      `<section class="panel wide off"><header>` +
      pulsante(z ? 'su' : 'go', 'Indietro', 'back', z ? '' : 'home') +
      `<h1>${tit}</h1><span class="cash">${euro(salvataggio.money)}</span></header>` +
      `<nav class="tabs" aria-label="Zone dello scooter">` +
      [['', 'Riepilogo'], ...this.zone().map(x => [x, ZONE[x]])]
        .map(
          ([v, n]) => `<button data-a="tab" data-v="${v}" aria-pressed="${v === z}">${n}</button>`,
        )
        .join('') +
      `</nav>\n      ` +
      (est
        ? ''
        : `<div class="bench${this.graf ? ' graf' : ''}">` +
          `<canvas id="dyno" height="150"></canvas><div class="nums"><div><b id="n-p">` +
          `${virg(c.P, 1)}</b>CV alla ruota</div><div><b id="n-a">` +
          `${this.scatto(c)}</b>s sui ${Stima.dist(D)} m</div><div><b id="n-v">` +
          `${Math.round(perf(c).vmax)}</b>km/h max</div><div><b id="n-t">` +
          `${Math.round(c.heat)}</b>°C a regime</div></div></div>`) +
      `\n      ` +
      `<div class="scroller">` +
      (salvataggio.mount.rotto
        ? this.avaria() + `<div class="row">${pulsante('ripara', 'Ripara il motore', 'main')}</div>`
        : '') +
      (k === 'luci'
        ? this.luci()
        : k
          ? this.scheda(k)
          : est
            ? this.estetica()
            : z
              ? this.zona(z, A)
              : this.riepilogo(A, D)) +
      `</div>\n      ` +
      (est
        ? ''
        : `<div class="row foot">` +
          (k === 'luci'
            ? pulsante('lucigara', 'Lavora per la gara') + pulsante('luciserie', 'Luci di serie')
            : pulsante('autoset', 'Regola tu, ' + mecc(1)) + pulsante('bench', 'Prova al banco')) +
          `${pulsante('testrun', 'Prova su strada', 'main')}</div>`) +
      `</section>`
    );
  },

  scegliStrada() {
    return (
      `<div class="tr"><label for="trs">Regolato per</label><select id="trs" data-i="trs">` +
      RETTI.map(
        x =>
          `<option value="${x.id}"${x.id === this.stradaRegolazioni ? ' selected' : ''}>` +
          `${x.name}, ${x.temp} °C</option>`,
      ).join('') +
      `</select></div>`
    );
  },

  riepilogo(A, D) {
    const m = salvataggio.mount;
    const a = regolazioniDi(this.stradaRegolazioni);
    const c = A.c;
    const F = famiglia(m.m);
    const lav = Object.values(m.lu || {}).some(v => v > 0);

    const som = {
      motore: part('cil', m.cil).name,
      turbo: m.tur && m.tur !== 'no' ? part('tur', m.tur).name : 'Motore aspirato',
      testa:
        virg(compressione(part('cil', m.cil), a, m.lu || LU0).rc, 1) +
        ':1' +
        (is4(m.m) ? '' : lav ? ', luci lavorate' : ', luci di serie'),
      carburazione: A.plug[0],
      trasmissione: part('var', m.var).name + ', cambia a ' + Math.round(c.shift / 100) * 100,
      assetto: 'Gomme: ' + part('gom', m.gom).name,
      estetica: 'Livrea e colori',
    };

    return (
      `<p class="fine">Stai lavorando su: <b>${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}</b></p>` +
      `${this.scegliStrada()}<h3>Per andare più forte</h3>` +
      `<div id="cons" aria-live="polite">` +
      (this.htmlCons && this.kCons === this.chCons()
        ? this.htmlCons
        : '<p class="attesa">' +
          mecc() +
          ' sta guardando lo scooter… <span id="perc"></span></p>') +
      `</div>\n      ` +
      (/^Per me è a posto/.test(A.tips[0])
        ? ''
        : `<div class="tips"><h3>${mecc()} dice</h3><ul id="tips">` +
          `${this.righe(A.tips)}</ul></div>`) +
      `\n      ` +
      `<h3>Zone dello scooter</h3><div class="aree">` +
      this.zone()
        .map(z => pulsante('tab', `${ZONE[z]}<small>${som[z]}</small>`, '', z))
        .join('') +
      `</div>`
    );
  },

  zona(z, A) {
    const a = regolazioniDi(this.stradaRegolazioni);

    const adj = Object.keys(ADJ)
      .map(k => [k, adjD(k)])
      .filter(([, d]) => d.tab === z && !d.no);

    const R = L => L.map(([k, d]) => this.regolo(k, d, a[k])).join('');
    const b = adj.filter(([k]) => BASE.has(k));
    const f = adj.filter(([k]) => !BASE.has(k));
    const m = salvataggio.mount;
    return (
      `<ul class="comp">` +
      this.pezzi(z)
        .map(
          k =>
            `<li>` +
            pulsante(
              'pz',
              `<span>${nomePz(k)}<small>` +
                (k === 'alb' && part('cil', m.cil).alb
                  ? part('cil', m.cil).alb.name
                  : part(k, m[k]).name) +
                `</small></span>`,
              '',
              k,
            ) +
            `</li>`,
        )
        .join('') +
      (z === 'testa' && !is4(m.m)
        ? `<li>` +
          pulsante(
            'pz',
            `<span>Luci del cilindro<small>` +
              (Object.values(m.lu || {}).some(v => v > 0) ? 'Lavorate' : 'Di serie') +
              `</small></span>`,
            '',
            'luci',
          ) +
          `</li>`
        : '') +
      `</ul>\n      ` +
      (adj.length
        ? `<h3>Regolazioni</h3>${this.scegliStrada()}` +
          (z === 'carburazione'
            ? `<div class="plug"><svg viewBox="0 0 60 90" aria-hidden="true">` +
              `<path d="M20 0h20v26H20z" fill="#f3f1ea"/>` +
              `<path d="M12 26h36v16H12z" fill="#a9adb1"/>` +
              `<path d="M18 42h24v26H18z" fill="#c9cdd0"/>` +
              `<path d="M25 68h10v9H25z" id="plugc" fill="${A.plug[2]}"/>` +
              `<path d="M42 68v14H28v-3h10V68z" fill="#8b8f93"/></svg><div><b id="plugt">` +
              `${A.plug[0]}</b><span id="plugd">${A.plug[1]}</span></div></div>`
            : '') +
          `${R(b)}` +
          (f.length
            ? `<details data-d="fine"${this.fine ? ' open' : ''}>` +
              `<summary>Regolazioni fini (${f.length})</summary>${R(f)}</details>`
            : '')
        : '') +
      `\n      ` +
      (z === 'motore' || z === 'carburazione'
        ? ''
        : `<details data-d="num"${this.num ? ' open' : ''}>` +
          `<summary>Numeri del preparatore</summary><div class="nums dati" id="dati">` +
          `${this.dati()}</div></details>`) +
      `${z === 'assetto' ? this.pilota() : ''}\n      ` +
      (adj.length
        ? `<div class="tips"><h3>${mecc()} dice</h3><ul id="tips">` +
          `${this.righe(A.tips)}</ul></div>`
        : '')
    );
  },

  righe(T) {
    return T.map(x => `<li>${x}</li>`).join('') || '<li>Tutto a posto.</li>';
  },

  regolo(k, d, v) {
    return (
      `<div class="adj"><label for="a-${k}">${d.label}<output id="o-${k}">` +
      `${this.testoRegolazione(k, v)}</output></label><div>` +
      `<button data-a="nud" data-v="${k},-1" aria-label="${d.label}, meno">−</button>` +
      `<input type="range" id="a-${k}" data-i="adj" data-k="${k}" min="${d.min}" ` +
      `max="${d.max}" step="${d.step}" value="${v}">` +
      `<button data-a="nud" data-v="${k},1" aria-label="${d.label}, più">+</button></div>` +
      `<small><b class="giusto" id="g-${k}"></b>${d.tip}</small></div>`
    );
  },

  // Accanto a ogni regolazione, il valore che userebbe il meccanico
  segna() {
    if (!app.querySelector('.giusto')) {
      return;
    }

    const a = regolazioniDi(this.stradaRegolazioni);
    const b = Stima.di(Stima.ora()).a;
    const m = salvataggio.mount.m;
    const r = Math.abs(totale(a.zp, a.zs, m) / totale(b.zp, b.zs, m) - 1) < 0.04;

    for (const e of app.querySelectorAll('.giusto')) {
      const k = e.id.slice(2);
      const d = adjD(k);
      const z = k === 'zp' || k === 'zs';
      const ok = z ? r : Math.abs(a[k] - b[k]) <= d.step * 1.01;
      e.classList.toggle('no', !ok);
      e.textContent = ok
        ? 'Va bene così. '
        : 'Consigliato: ' + this.testoRegolazione(k, b[k]) + '. ';
    }
  },

  scheda(k) {
    const d = PARTS[k];
    const m = salvataggio.mount;
    const cil = part('cil', m.cil);
    const lungo = k === 'alb' && cil.alb;

    const sig = x =>
      x ? `<i class="${x}">${{ otto: '8.1', lmr: 'LMR', top: 'Top', pol: 'Polini' }[x]}</i>` : '';

    const nome = n => n.replace(/^(8\.1|LMR|Top|Polini) /, '').replace(/^./, c => c.toUpperCase());
    const fl = this.uso || 'tutto';
    const L = d.items.filter(i => perMod(k, i, m.m)).sort((x, y) => x.price - y.price);
    const due = L.some(i => i.price && i.st) && L.some(i => i.price && !i.st);

    const riga = i => {
      const own = posseduto(k, i.id);
      const on = m[k] === i.id && !lungo;
      const va = this.vaCon(k, i);

      const n = [i.price && due ? 'Da ' + (i.st ? 'strada' : 'pista') : '', i.note || '']
        .filter(Boolean)
        .join('. ');

      return (
        `<li class="${on ? 'on' : ''}"><span>${sig(i.x || i.b)}` +
        `${i.x || i.b ? nome(i.name) : i.name}` +
        (n ? `<small>${n}</small>` : '') +
        `${k === 'cil' && !on ? serveCarter(i) : ''}` +
        (va && !on ? `<small class="eff" data-e="${i.id}">Calcolo l’effetto…</small>` : '') +
        (!own && salvataggio.money < i.price
          ? `<small class="manca">Ti mancano ${euro(i.price - salvataggio.money)}</small>`
          : '') +
        `</span><b class="pz">${own && i.price ? 'È tuo' : prezzo(i.price)}</b>` +
        (on
          ? '<em>Montato</em>'
          : own && !va
            ? `<small>` +
              (cil.fl && k === 'car' && i.id === 'orig'
                ? 'Non prende la flangia'
                : 'Non per il ' + classe() + ' cc') +
              `</small>`
            : own
              ? pulsante('mount', 'Monta', '', k + ',' + i.id)
              : pulsante(
                  'buy',
                  'Compra',
                  salvataggio.money < i.price ? 'no' : 'buy',
                  k + ',' + i.id,
                )) +
        `</li>`
      );
    };

    const su = L.filter(i => m[k] === i.id && !lungo);
    const si = L.filter(i => !su.includes(i) && this.vaCon(k, i));
    const tuoi = si.filter(i => posseduto(k, i.id));

    const neg = si.filter(
      i => !posseduto(k, i.id) && (!due || fl === 'tutto' || !!i.st === (fl === 'strada')),
    );

    const no = L.filter(i => !su.includes(i) && !si.includes(i));

    const alb =
      k === 'alb'
        ? PARTS.cil.items.filter(
            c => c.alb && c !== cil && perMod('cil', c, m.m) && (!c.x || salvataggio[c.x]),
          )
        : [];

    const ul = (t, X) =>
      X.length ? `<h3>${t}</h3><ul class="parts">${X.map(riga).join('')}</ul>` : '';

    return (
      `` +
      (k === 'car'
        ? `<p class="fine">` +
          (this.cilindroInAttesa
            ? 'Scegli il carter per il <b>' +
              part('cil', this.cilindroInAttesa).name +
              '</b>: appena è tuo monto tutti e due.'
            : 'Va bene con qualsiasi cilindro della cilindrata giusta, anche di un’altra marca.') +
          `</p>`
        : '') +
      (lungo
        ? `<p>Il ${cil.name} ha già il suo albero: <b>${cil.alb.name}</b>. ${cil.alb.note}</p>`
        : '') +
      `${ul('Montato ora', su)}${ul('Già in garage', tuoi)}` +
      (due && !lungo
        ? `<h3>In negozio</h3>` +
          scelte(
            'uso',
            [
              ['tutto', 'Tutti'],
              ['strada', 'Da strada'],
              ['pista', 'Da pista'],
            ],
            fl,
          ) +
          (neg.length
            ? `<ul class="parts">${neg.map(riga).join('')}</ul>`
            : '<p class="fine">Niente altro da comprare con questo filtro.</p>')
        : ul('In negozio', neg)) +
      `\n      ` +
      (no.length || alb.length
        ? `<details data-d="non"${this.non ? ' open' : ''}>` +
          `<summary>Non vanno su questo motore (${no.length + alb.length})</summary>` +
          `<ul class="parts">${no.map(riga).join('')}` +
          alb
            .map(
              c =>
                `<li><span>${sig(c.x || c.b)}${nome(c.alb.name)}<small>${c.alb.note}</small></span>` +
                `<small>Compreso nel cilindro da ${c.cc} cc</small></li>`,
            )
            .join('') +
          `</ul></details>`
        : '') +
      `<p class="fine">I tempi sono quelli previsti sui ${Stima.dist(percorsoDi(this.stradaRegolazioni))} m ` +
      `di ${percorsoDi(this.stradaRegolazioni).breve}, con le regolazioni ` +
      `rifatte ${conMecc('da', 'dal meccanico')}.</p>`
    );
  },

  // Testo dell'effetto di un pezzo rispetto a quello montato
  effetto(n, o) {
    const dt = o.t - n.t;
    const dP = n.P - o.P;
    const dT = n.T - o.T;
    const p = [];

    if (n.t > 120 && o.t < 120) {
      return ['Da solo non basta: cambia anche il resto del motore.', 'peg'];
    }

    if (o.t <= 120 || n.t <= 120) {
      if (Math.abs(dt) >= 0.015) {
        p.push(virg(Math.abs(dt)) + ' s ' + (dt > 0 ? 'più veloce' : 'più lento'));
      } else {
        p.push('Stesso tempo');
      }
    }

    if (Math.abs(dP) >= 0.1) {
      p.push((dP > 0 ? '+' : '−') + virg(Math.abs(dP), 1) + ' CV');
    }

    if (Math.abs(dT) >= 5) {
      p.push((dT > 0 ? '+' : '−') + Math.abs(Math.round(dT)) + ' °C');
    }

    return [
      p.join(', ') + (n.r > o.r ? '. Rischi di rompere' : ''),
      n.r > o.r || dt <= -0.015 ? 'peg' : dt >= 0.015 ? 'meg' : '',
    ];
  },

  dopo() {
    this.dyno();
    this.segna();
    const z = this.zonaAperta;
    const k = this.pezzoAperto;

    if (k && k !== 'luci') {
      const o = Stima.di(Stima.ora());
      Stima.coda([...app.querySelectorAll('[data-e]')], e => {
        const [t, c] = this.effetto(Stima.di(Stima.con(k, part(k, e.dataset.e))), o);
        e.textContent = t;
        e.className = 'eff ' + c;
      });
    } else if (!z) {
      this.consiglia();
    } else {
      Stima.n = (Stima.n || 0) + 1;
    }
  },

  // I tre ricambi che rendono di più con i soldi in cassa, uno per tipo, e il prossimo obiettivo
  consiglia() {
    const D = percorsoDi(this.stradaRegolazioni);
    const o = Stima.di(Stima.ora());
    const m = salvataggio.mount;
    const L = [];

    if (m.rotto) {
      this.cons('<p>Prima ripara il motore.</p>');
      return;
    }

    for (const k in PARTS) {
      if (nelCat(PARTS[k], m.m)) {
        for (const i of PARTS[k].items) {
          if (
            perMod(k, i, m.m) &&
            i.id !== m[k] &&
            (k === 'cil' ? is4(m.m) || carterPer(i) : this.vaCon(k, i))
          ) {
            L.push([k, i]);
          }
        }
      }
    }

    const R = [];
    const V = [];
    const s0 = Stima.svelta(Stima.ora(), D, o);
    let fa = 0;
    Stima.coda(
      L,
      ([k, i]) => {
        const e = document.getElementById('perc');

        if (e) {
          e.textContent = Math.round((++fa / L.length) * 90) + '%';
        }

        const m = Stima.con(k, i);
        const g = s0 - Stima.svelta(m, D, o);

        if (g > 0) {
          V.push({ k, i, m, g, c: posseduto(k, i.id) ? 0 : i.price });
        }
      },
      () => {
        // conto completo solo per i migliori di ogni tipo, fra quelli alla portata e fra i sogni
        const F = [];

        for (const f of [x => x.c <= salvataggio.money, x => x.c > salvataggio.money]) {
          const B = {};

          for (const x of V.filter(f).sort((a, b) => b.g - a.g)) {
            (B[x.k] = B[x.k] || []).push(x);
          }

          for (const W of Object.values(B)
            .sort((a, b) => b[0].g - a[0].g)
            .slice(0, 5)) {
            F.push(...W.filter(x => x.g >= W[0].g * 0.8).slice(0, 4));
          }
        }

        Stima.coda(
          F,
          x => {
            const n = Stima.di(x.m);

            if (n.t < 120 && o.t - n.t >= 0.04 && n.r <= o.r) {
              R.push({ ...x, n, g: o.t - n.t });
            }
          },
          () => {
            const best = X => {
              const B = {};

              for (const x of X) {
                (B[x.k] = B[x.k] || []).push(x);
              }

              return Object.values(B)
                .map(V => {
                  const g = Math.max(...V.map(x => x.g));
                  return V.filter(x => x.g >= g * 0.9).sort((a, b) => a.c - b.c || b.g - a.g)[0];
                })
                .sort((a, b) => b.g - a.g);
            };

            const T = best(R.filter(x => x.c <= salvataggio.money)).slice(0, 3);
            const top = T[0]?.g || 0;
            const P = best(R.filter(x => x.c > salvataggio.money && x.g > top + 0.04))[0];
            const d = Stima.dist(D);
            const ta =
              tempo(
                calc(Stima.ora(), regolazioniDi(this.stradaRegolazioni), D),
                d,
                0,
                pendenza(D, d),
              ).t - o.t;

            const riga = x =>
              `<li><button class="apri" data-a="pz" data-v="${x.k}"><small>${nomePz(x.k)}</small>` +
              `${x.i.name}<small class="eff meg">${this.effetto(x.n, o)[0]}</small></button>` +
              `<b class="pz">${x.c ? euro(x.c) : 'È tuo'}</b>` +
              (x.c > salvataggio.money
                ? ''
                : x.c
                  ? pulsante('buy', 'Compra', 'buy', x.k + ',' + x.i.id)
                  : pulsante('mount', 'Monta', 'main', x.k + ',' + x.i.id)) +
              `</li>`;

            this.cons(
              `<ul class="parts">` +
                (ta > 0.05
                  ? `<li><span>Fai rifare le regolazioni ${conMecc('a', 'al meccanico')}` +
                    `<small class="eff meg">` +
                    (ta > 60 ? 'Così com’è fatica a partire' : virg(ta) + ' s più veloce') +
                    `</small></span><b class="pz">Gratis</b>${pulsante('autoset', 'Regola', 'main')}</li>`
                  : '') +
                `${T.map(riga).join('')}</ul>` +
                (!T.length && !P
                  ? '<p>Con un solo pezzo non migliora più. Per salire ancora cambia cilindrata: gruppo ' +
                    'termico, carter e marmitta insieme.</p>'
                  : !T.length
                    ? '<p>Con i soldi in cassa non trovo altro che ti faccia guadagnare tempo.</p>'
                    : '') +
                (P
                  ? `<p class="fine">Prossimo obiettivo, ti mancano ${euro(P.c - salvataggio.money)}:</p>` +
                    `<ul class="parts">${riga(P)}</ul>`
                  : ''),
            );
          },
        );
      },
    );
  },

  chCons() {
    return (
      Stima.chiave(salvataggio.mount, percorsoDi(this.stradaRegolazioni)) +
      salvataggio.money +
      JSON.stringify(regolazioniDi(this.stradaRegolazioni))
    );
  },

  cons(h) {
    this.htmlCons = h;
    this.kCons = this.chCons();
    const e = document.getElementById('cons');

    if (e) {
      e.innerHTML = h;
    }
  },

  scatto(c) {
    const D = percorsoDi(this.stradaRegolazioni);
    const d = Stima.dist(D);
    const t = tempo(c, d, 0, pendenza(D, d)).t;
    return t < 100 ? virg(t) : '–';
  },

  live() {
    const t = this.stradaRegolazioni;
    const A = advice(salvataggio.mount, regolazioniDi(t), percorsoDi(t));

    const set = (i, v) => {
      const e = document.getElementById(i);

      if (e) {
        e.textContent = v;
      }
    };

    set('n-p', virg(A.c.P, 1));
    set('n-v', Math.round(perf(A.c).vmax));
    set('n-a', this.scatto(A.c));
    set('n-t', Math.round(A.c.heat));
    set('plugt', A.plug[0]);
    set('plugd', A.plug[1]);
    document.getElementById('plugc')?.setAttribute('fill', A.plug[2]);

    for (const [i, h] of [
      ['dati', () => this.dati()],
      ['tips', () => this.righe(A.tips)],
    ]) {
      const e = document.getElementById(i);

      if (e) {
        e.innerHTML = h();
      }
    }

    this.dyno();
    this.segna();
  },
});

Object.assign(AZIONI, {
  tab(v) {
    UI.zonaAperta = v;
    UI.pezzoAperto = UI.cilindroInAttesa = null;
    UI.go('officina');
  },

  pz(v) {
    UI.zonaAperta = v === 'luci' ? 'testa' : zonaDi(v);

    if (v !== 'car') {
      UI.cilindroInAttesa = null;
    }

    UI.pezzoAperto = v;
    UI.go('officina');
  },

  su() {
    if (UI.pezzoAperto) {
      UI.pezzoAperto = UI.cilindroInAttesa = null;
    } else {
      UI.zonaAperta = '';
    }

    UI.go('officina');
  },

  uso(v) {
    UI.uso = v;
    UI.ridisegna();
  },

  carter(id) {
    if (!posseduto('cil', id)) {
      return;
    }

    UI.cilindroInAttesa = id;
    UI.zonaAperta = 'motore';
    UI.pezzoAperto = 'car';
    UI.go('officina');
    UI.toast('Ora scegli un carter adatto');
  },

  esiste(k, id) {
    return (
      Object.hasOwn(PARTS, k) &&
      PARTS[k].items.some(i => i.id === id && perMod(k, i, salvataggio.mount.m))
    );
  },

  mount(v) {
    const [k, id] = v.split(',');

    if (!AZIONI.esiste(k, id) || !posseduto(k, id) || (k !== 'cil' && !UI.vaCon(k, part(k, id)))) {
      return;
    }

    if (k === 'cil' && !is4(salvataggio.mount.m) && !carterPer(part(k, id))) {
      AZIONI.carter(id);
      return;
    }

    if (k === 'car' && UI.cilindroInAttesa) {
      const c = UI.cilindroInAttesa;
      UI.cilindroInAttesa = null;
      montaPezzo('cil', c);
    }

    montaPezzo(k, id);
    UI.ridisegna();
    UI.toast(part(k, id).name + ' montato');
  },

  buy(v) {
    const [k, id] = v.split(',');

    if (!AZIONI.esiste(k, id)) {
      return;
    }

    const i = part(k, id);

    if (posseduto(k, id)) {
      AZIONI.mount(v);
      return;
    }

    if (salvataggio.money < i.price) {
      UI.toast('Ti mancano ' + euro(i.price - salvataggio.money));
      return;
    }

    salvataggio.money -= i.price;
    salvataggio.owned[k].push(id);

    if (k === 'cil' && !is4(salvataggio.mount.m) && !carterPer(i)) {
      salva();
      AZIONI.carter(id);
      return;
    }

    if (k === 'cil' || UI.vaCon(k, i)) {
      AZIONI.mount(v);
      return;
    }

    salva();
    UI.ridisegna();
    UI.toast(i.name + ' in garage, pronto per il cilindro giusto');
  },

  bench() {
    UI.graf = 1;
    app.querySelector('.bench')?.classList.add('graf');
    UI.dyno();
    UI.suonaMotore(true);
  },

  autoset() {
    salvataggio.adj[UI.stradaRegolazioni] = autoSetup(
      salvataggio.mount,
      percorsoDi(UI.stradaRegolazioni),
    );
    salva();
    UI.ridisegna();
    UI.toast('Regolazioni per ' + percorsoDi(UI.stradaRegolazioni).breve);
  },
});

document.addEventListener(
  'toggle',
  e => {
    const d = e.target.dataset?.d;

    if (d) {
      UI[d] = e.target.open;
    }
  },
  true,
);

;
// Team corsa: stemma, livrea dello Zip, nome in stanza e meccanico. Non cambia le prestazioni.
// salvataggio.team e look.te: 0 nessuno, poi la posizione in TEAM. look.l usa gli stessi numeri per la livrea
// completa dello Zip
const TEAM = [
  null,
  {
    n: 'Team Beep Beep',
    r: ['TEAM', 'BEEP BEEP'],
    m: 'Sfrecci e lasci solo fumo.',
    c: ['#0f5f55', '#fff0d2', '#ff7a1a'],
    mec: 'Peppe il Cinese',
    mb: 'Peppe',
  },
  {
    n: 'Training RR',
    r: ['TRAINING', 'RR'],
    m: 'Ogni giorno in allenamento, ogni sera un tempo nuovo.',
    c: ['#c8141d', '#ffffff', '#16181c'],
    mec: 'Franceschino',
    mb: 'Franceschino',
  },
  {
    n: 'Team Tromba',
    r: ['TEAM', 'TROMBA'],
    m: 'Vi suoniamo dal via al traguardo.',
    c: ['#41178a', '#ffc52b', '#17101f'],
    mec: 'Roberto',
    mb: 'Roberto',
  },
  {
    n: 'Team Lupo',
    r: ['TEAM', 'LUPO'],
    m: 'Si caccia in branco.',
    c: ['#26313e', '#e4ebf1', '#1f9bff'],
    mec: 'Piero',
    mb: 'Piero',
  },
];

const okTeam = v => (Number.isInteger(v) && v > 0 && v < TEAM.length ? v : 0);

const mecc = corto => {
  const t = TEAM[okTeam(salvataggio.team)];
  return t ? (corto ? t.mb : t.mec) : corto ? 'meccanico' : 'Il meccanico';
};

const conMecc = (p, no) => {
  const t = TEAM[okTeam(salvataggio.team)];
  return t ? p + ' ' + t.mec : no;
}; // chi lavora in officina

// Le figure guardano a destra e stanno in circa 150x115, centrate sull'origine
const _O = '#14110f';

const _pel =
  x =>
  (f, col, w = 4) => {
    x.beginPath();
    f();

    if (col) {
      x.fillStyle = col;
      x.fill();
    }

    if (w) {
      x.strokeStyle = _O;
      x.lineWidth = w;
      x.stroke();
    }
  };

const _pol = (x, P) => () => {
  P.forEach((p, i) =>
    i ? (p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p)) : x.moveTo(...p),
  );
  x.closePath();
};

const FIGURE = [
  null,
  (x, c) => saetta(x, c),
  // cronometro da pista con le ali, le due R sul quadrante restano leggibili anche sul lato
  // sinistro
  (x, c, mir) => {
    const p = _pel(x);
    x.save();
    x.lineJoin = x.lineCap = 'round';

    for (const [y, l, k] of [
      [-26, 44, c[1]],
      [-4, 62, c[1]],
      [18, 48, c[1]],
    ]) {
      p(
        _pol(x, [
          [-18, y - 9],
          [-18 - l, y - 12],
          [-34 - l, y - 3, -14 - l, y + 5],
          [-18, y + 10],
        ]),
        k,
        4,
      );
    }

    p(() => x.rect(4, -62, 20, 15), '#9aa1a8');
    p(() => x.rect(-3, -70, 34, 11), c[2]);
    x.save();
    x.translate(14, -2);
    x.rotate(0.72);
    p(() => x.rect(-6, -60, 12, 13), c[2]);
    x.restore();
    p(() => x.arc(14, 2, 47, 0, 7), '#aeb5bc', 5);
    p(() => x.arc(14, 2, 38, 0, 7), '#ffffff', 4);
    x.strokeStyle = _O;

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      x.lineWidth = i % 3 ? 2.5 : 5;
      x.beginPath();
      x.moveTo(14 + Math.cos(a) * 36, 2 + Math.sin(a) * 36);
      x.lineTo(14 + Math.cos(a) * (i % 3 ? 31 : 28), 2 + Math.sin(a) * (i % 3 ? 31 : 28));
      x.stroke();
    }

    x.save();
    x.translate(14, 6);

    if (mir) {
      x.scale(-1, 1);
    }

    pathText(x, 'RR', 0, 3, 40, c[0], { sx: 1.35, st: _O });
    x.restore();
    x.strokeStyle = c[0];
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(14, -14);
    x.lineTo(30, -29);
    x.stroke();
    x.restore();
  },
  // tromba che spara note, con lo sguardo cattivo sulla campana
  (x, c) => {
    const p = _pel(x);
    const G = '#ffc52b';
    const D = '#d98a0c';
    x.save();
    x.rotate(-0.16);
    x.lineJoin = x.lineCap = 'round';

    const tubo = (f, w) => {
      x.beginPath();
      f();
      x.strokeStyle = _O;
      x.lineWidth = w + 8;
      x.stroke();
      x.strokeStyle = G;
      x.lineWidth = w;
      x.stroke();
    };

    tubo(() => {
      x.moveTo(6, 24);
      x.lineTo(-46, 24);
      x.quadraticCurveTo(-62, 24, -62, 10);
      x.quadraticCurveTo(-62, -4, -46, -4);
      x.moveTo(6, 24);
      x.quadraticCurveTo(20, 24, 20, 10);
      x.quadraticCurveTo(20, -4, 6, -4);
    }, 8);
    tubo(() => {
      x.moveTo(-74, -4);
      x.lineTo(20, -4);
    }, 10);
    p(() => x.rect(-84, -12, 10, 16), '#e9e4d8', 4);

    for (const a of [-34, -16, 2]) {
      p(() => x.rect(a - 6, -24, 12, 50), D, 4);
      p(() => x.rect(a - 3, -35, 6, 12), '#e9e4d8', 3);
      p(() => x.ellipse(a, -37, 9, 5, 0, 0, 7), c[0], 3);
    }

    p(
      _pol(x, [
        [14, -11],
        [38, -12, 54, -44],
        [60, -50, 64, -42],
        [70, -4, 64, 34],
        [60, 42, 54, 36],
        [38, 6, 14, 4],
      ]),
      G,
      5,
    );
    x.fillStyle = '#fff3c4';
    x.beginPath();
    x.moveTo(24, -10);
    x.quadraticCurveTo(42, -14, 54, -38);
    x.quadraticCurveTo(48, -14, 28, -6);
    x.fill();
    p(() => x.ellipse(62, -4, 9, 40, 0, 0, 7), '#5a2d08', 4);

    // occhi
    for (const [a, b] of [
      [40, -9],
      [52, -11],
    ]) {
      p(() => x.ellipse(a, b, 6, 8, 0, 0, 7), '#fff', 3);
      x.fillStyle = _O;
      x.beginPath();
      x.ellipse(a + 2, b + 1, 2.6, 4, 0, 0, 7);
      x.fill();
    }

    x.lineWidth = 5;
    x.strokeStyle = _O;
    x.beginPath();
    x.moveTo(31, -23);
    x.lineTo(45, -16);
    x.moveTo(59, -24);
    x.lineTo(48, -17);
    x.stroke();

    for (const [r, w] of [
      [20, 8],
      [34, 6],
    ]) {
      x.beginPath();
      x.arc(62, -4, r + 6, -0.75, 0.75);
      x.strokeStyle = _O;
      x.lineWidth = w + 6;
      x.stroke();
      x.strokeStyle = '#fff';
      x.lineWidth = w;
      x.stroke();
    }

    x.restore();
  },
  // testa di lupo in corsa, criniera all'indietro
  (x, c) => {
    const p = _pel(x);
    x.save();
    x.lineJoin = 'round';
    x.lineCap = 'round';
    p(
      _pol(x, [
        [10, -34],
        [-2, -62],
        [-16, -34],
        [-30, -58],
        [-36, -32],
        [-66, -46],
        [-54, -22],
        [-88, -22],
        [-62, -4],
        [-92, 12],
        [-58, 14],
        [-76, 38],
        [-44, 30],
        [-46, 54],
        [-22, 38],
        [-10, 56],
        [6, 36],
        [30, 10],
      ]),
      '#4a5868',
      5,
    );
    p(
      _pol(x, [
        [4, -34],
        [-14, -24],
        [-24, -4],
        [-48, 4],
        [-24, 14],
        [-34, 32],
        [-8, 26],
        [4, 42],
        [18, 24],
        [24, -10],
      ]),
      '#8b99a8',
      0,
    );
    p(
      _pol(x, [
        [4, -33],
        [4, -66],
        [26, -32],
      ]),
      '#4a5868',
      5,
    );
    p(
      _pol(x, [
        [10, -36],
        [8, -53],
        [20, -34],
      ]),
      '#d9868a',
      0,
    );
    // mandibola, bocca, muso
    p(
      _pol(x, [
        [14, 14],
        [20, 38, 46, 40],
        [60, 38, 62, 28],
        [44, 24, 30, 6],
      ]),
      '#e4ebf1',
      5,
    );
    p(
      _pol(x, [
        [20, 6],
        [30, 26, 56, 29],
        [60, 14, 66, 8],
      ]),
      '#a5131c',
      4,
    );
    p(
      _pol(x, [
        [30, 19],
        [44, 29, 54, 24],
        [46, 17, 34, 13],
      ]),
      '#f06a70',
      0,
    );

    for (const a of [42, 52]) {
      p(
        _pol(x, [
          [a - 5, 29],
          [a, 17],
          [a + 4, 29],
        ]),
        '#fff',
        2.5,
      );
    }

    p(
      _pol(x, [
        [-4, -26],
        [14, -42, 32, -30],
        [58, -20, 80, -12],
        [88, -4, 80, 6],
        [64, 12, 44, 8],
        [30, 12, 20, 16],
        [4, 10, -6, -6],
      ]),
      '#8b99a8',
      5,
    );
    p(
      _pol(x, [
        [34, -6],
        [56, -8, 78, 2],
        [64, 10, 44, 7],
        [32, 10, 22, 14],
        [20, 2, 34, -6],
      ]),
      '#e4ebf1',
      0,
    );

    for (const a of [48, 62]) {
      p(
        _pol(x, [
          [a - 5, 8],
          [a + 1, 22],
          [a + 6, 6],
        ]),
        '#fff',
        2.5,
      );
    }

    p(() => x.ellipse(79, -7, 9, 7, 0.3, 0, 7), _O, 0);
    p(
      _pol(x, [
        [16, -20],
        [28, -24, 42, -13],
        [28, -9, 16, -20],
      ]),
      '#ffd23a',
      4,
    );
    x.fillStyle = _O;
    x.beginPath();
    x.ellipse(31, -16.5, 2.6, 4.6, 0, 0, 7);
    x.fill();
    x.strokeStyle = _O;
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(10, -29);
    x.lineTo(43, -17);
    x.stroke();
    x.restore();
  },
];

// Stemma tondo col nastro, raggio R
function stemma(x, te, X, Y, R) {
  const T = TEAM[te];
  const c = T.c;
  const k = R / 100;
  x.save();
  x.translate(X, Y);
  x.scale(k, k);

  for (const [r, col] of [
    [100, _O],
    [95, c[1]],
    [84, c[0]],
  ]) {
    x.fillStyle = col;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
  }

  x.save();
  x.beginPath();
  x.arc(0, 0, 84, 0, 7);
  x.clip();
  x.globalAlpha = 0.22;
  x.fillStyle = c[1];

  for (let i = 0; i < 9; i++) {
    x.beginPath();
    x.moveTo(0, -8);
    x.arc(0, -8, 130, i * 0.698, i * 0.698 + 0.3);
    x.fill();
  }

  x.restore();
  x.save();
  x.translate(0, -14);
  x.scale(0.93, 0.93);
  FIGURE[te](x, c);
  x.restore();
  x.beginPath();
  x.moveTo(-94, 44);
  x.quadraticCurveTo(0, 66, 94, 44);
  x.lineTo(86, 82);
  x.quadraticCurveTo(0, 104, -86, 82);
  x.closePath();
  x.fillStyle = c[2];
  x.fill();
  x.strokeStyle = _O;
  x.lineWidth = 5;
  x.stroke();
  pathText(x, T.r.join(' '), 0, 76, 33, '#fff', { sx: 1.12, max: 142 });
  x.restore();
}

const _st = {};

const stemmaURL = te =>
  _st[te] ||
  (_st[te] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    stemma(c.getContext('2d'), te, 96, 96, 94);
    return c.toDataURL();
  })());

const stemmaImg = (te, px, alt = '') =>
  okTeam(te)
    ? `<img class="stemma" src="${stemmaURL(te)}" width="${px}" height="${px}" alt="${alt}">`
    : '';

// Toppa sulla schiena del pilota: materiali in comune, uno per team
const _tm = {};

const toppa = te =>
  _tm[te] ||
  (_tm[te] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    stemma(c.getContext('2d'), te, 256, 256, 250);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({
      map: t,
      alphaTest: 0.5,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
  })());

// Cambio squadra: gli scooter con una livrea di team passano a quella nuova, gli altri tengono i
// loro colori
function entra(te) {
  salvataggio.team = okTeam(te);
  riponiScooter();

  for (const g of salvataggio.garage) {
    if (g.look.l) {
      g.look.l = salvataggio.team;

      if (salvataggio.team) {
        g.look.c = [...TEAM[salvataggio.team].c];
      }
    }
  }

  salvataggio.look = salvataggio.garage[salvataggio.sc].look;
  salva();
  garage.refresh();
}

Object.assign(UI, {
  team() {
    const t = okTeam(salvataggio.team);
    const T = TEAM[t];
    const l = salvataggio.look;
    const v = t && l.c.join() === T.c.join() && (salvataggio.mount.m !== 'zip' || l.l === t);
    return (
      `<section class="panel">${intestazione('Team corsa')}<div class="scroller">` +
      `<p>Corri per una squadra: stemma sullo scooter e sulla tuta, nome del team nelle ` +
      `stanze online e il suo meccanico in officina. Le prestazioni non cambiano, e puoi ` +
      `cambiare squadra quando vuoi.</p>\n      ` +
      (t && !v
        ? `<div class="row">` +
          pulsante(
            'tliv',
            salvataggio.mount.m === 'zip' ? 'Metti la livrea del team' : 'Metti i colori del team',
            'main',
          ) +
          `</div><p class="fine">` +
          (salvataggio.mount.m === 'zip'
            ? 'La livrea completa cambia i colori'
            : 'I colori cambiano') +
          ` dello scooter in uso, ${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}. Lo stemma c’è già.</p>`
        : '') +
      `\n      ` +
      `<div class="teams">` +
      TEAM.map((x, i) =>
        x
          ? `<button data-a="team" data-v="${i}" aria-pressed="${i === t}">${stemmaImg(i, 92)}` +
            `<span><b>${x.n}</b><small>${x.m}</small><small>Meccanico: <strong>` +
            `${x.mec}</strong></small>${i === t ? '<em>La tua squadra</em>' : ''}</span></button>`
          : '',
      ).join('') +
      `</div>\n      ` +
      (t ? `<div class="row">${pulsante('team', 'Corri senza squadra', '', '0')}</div>` : '') +
      `</div></section>`
    );
  },

  // Punti delle squadre nella stanza: li tiene il direttore di gara
  squadre() {
    const N = Net;
    const p = N.tp();

    if (
      !N.collegamento ||
      (new Set(N.piloti.map(x => x.look.te).filter(Boolean)).size < 2 && !p.some(Boolean))
    ) {
      return '';
    }

    return (
      `<h3>Punti squadra</h3><ol class="squadre">` +
      TEAM.map((T, i) => i)
        .filter(i => i && (p[i - 1] || N.piloti.some(x => x.look.te === i)))
        .sort((a, b) => p[b - 1] - p[a - 1])
        .map(i => `<li>${stemmaImg(i, 40)}<span>${TEAM[i].n}</span><b>${p[i - 1]}</b></li>`)
        .join('') +
      `</ol><p class="fine">Un punto per ogni sfida vinta contro chi non è della tua ` +
      `squadra. Si azzerano quando la stanza chiude.</p>`
    );
  },
});

Object.assign(AZIONI, {
  team(v) {
    const t = okTeam(+v);
    const n = t !== okTeam(salvataggio.team);

    if (n) {
      entra(t);
    }

    UI.ridisegna();

    if (n) {
      UI.toast(t ? 'Benvenuto! In officina ti aspetta ' + TEAM[t].mec : 'Corri senza squadra');
    }
  },

  tliv() {
    const t = okTeam(salvataggio.team);

    if (!t) {
      return;
    }

    salvataggio.look.c = [...TEAM[t].c];
    salvataggio.look.l = salvataggio.mount.m === 'zip' ? t : 0;
    salva();
    garage.refresh();
    UI.ridisegna();
  },
});

Object.assign(Net, {
  tp() {
    const a = this.direttore?.raw.tp;
    return [0, 1, 2, 3].map(i => clamp(Math.round(+(Array.isArray(a) ? a[i] : 0)) || 0, 0, 999));
  },

  punti(force) {
    const D = this.tabellone;

    if (!this.isHost || !this.collegamento || !D || this.segnato === D.rid) {
      return;
    }

    const L = this.sfide(force);

    if (!L.every(d => d.conclusa)) {
      return;
    }

    this.segnato = D.rid;
    const p = this.tp();
    let n = 0;

    for (const d of L) {
      const w = d.vincitore;

      if (w && w.look.te && d.piloti.some(l => l !== w && l.look.te !== w.look.te)) {
        p[w.look.te - 1]++;
        n++;
      }
    }

    if (n) {
      this.collegamento.presence({ tp: p }).catch(() => {});
    }
  },
});

;
// Codici: trucchi e buoni da riscattare. Qui ci sono solo le impronte SHA-256: per un buono nuovo
// si aggiunge l'impronta del codice
// scritto in maiuscolo, senza spazi né trattini. Ogni buono vale VOLTE volte per giocatore, il
// gioco non ha un server che li conti.
const VOLTE = 10;

// salvataggio.codici: impronta -> [ultima volta, quante volte]. Prima c'era solo la data, cioè una volta
const usato = h => {
  const x = salvataggio.codici?.[h];
  return !x ? [0, 0] : Array.isArray(x) ? [+x[0] || 0, Math.max(1, x[1] | 0)] : [+x || 0, 1];
};

const BONUS = 2000; // regalo a tutti, una volta sola: chi giocava già lo trova alla prima apertura

const BUONI = {
  'a4286ca90171a0d88b000ab862444c624669c22249c5a83369ec1c79b8330337': 20000,
  '6be5019c4f9139810b580f4c73708226fd9f571261b12657efd1bd81ad449439': 500,
  'f7c9ad279e7233465db2e2a2d24713bb7cfe1af0cdfe67d20accc570167d563f': 500,
  '44fd70caddbf80f234f64ccd255aa7ff48aa7c416977da2ed32bc840472f0ca0': 500,
  '63f01d2d2fa29e068263657bf490645f279f785697f9333d1448cce6290a6f94': 500,
  'c2494062dc6d2e3196e8a6101683249f2920f5fd6edfcd5fc76f9fcb3a7d51d6': 1000,
  '7ab4ccd8756a14e630c1e53500e05643137c9729d127e7f4c1edf64126635fa1': 1000,
  '7eced8b646c3b95ff207dfb8429f0d010914edfb538d7b96f078a9c7fab06e26': 1000,
  '32083dadad27f05e9d60a0da395204dbdb803ffe39ed2f1aefe8119774256fc6': 1000,
  'fc22b44152f03e67026880ee88771e1538f179d523a0abf25205b125516b7a57': 2000,
  '61c48fcb8b982086aba113ecbb48efd178fcbb7997ed41c777c91c873257dd5c': 2000,
  '7c0e89fcf831f2beb7190f6dc9305f2887f0db3056c87acfd21de9d6e21720a4': 2000,
  '5dc56b799b9c1e7fefa7fd0adb9442af1fd3a934fe03eca3896ece9ef81457cf': 5000,
};

const TRUCCHI = {
  '9a731d510c2da6a23e0646a5a364b4215e6d7f80d144b0dfdf4d12f4835b5cb2': () => UI.sbloccaRicambi(),
  'df3920d7bd677b638fc54a2c8bb53a26807289068bb72f490d116167be5638a0': () => UI.sbloccaScooter(),
};

const impronta = async t =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

function regalo() {
  if (salvataggio.bonus) {
    return 0;
  }

  salvataggio.bonus = 1;
  salvataggio.money += BONUS;
  salva();
  return BONUS;
}

Object.assign(UI, {
  codici() {
    const L = Object.keys(salvataggio.codici || {})
      .filter(h => BUONI[h])
      .map(h => [h, ...usato(h)])
      .sort((a, b) => b[1] - a[1]);

    return (
      `<section class="panel">` +
      intestazione('Codici', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller"><p>Hai un buono o conosci un trucco? Scrivilo qui.</p>` +
      `<div class="row cod"><input id="cod" maxlength="24" autocapitalize="characters" ` +
      `autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" ` +
      `aria-label="Codice" placeholder="Il tuo codice">` +
      `${pulsante('riscatta', 'Riscatta', 'main')}</div><p id="cmsg" role="status">` +
      `${this.messaggioCodice || ''}</p>\n    ` +
      (L.length
        ? `<h3>Buoni riscattati</h3><ul class="parts">` +
          L.map(
            ([h, d, n]) =>
              `<li><span>Buono da ${euro(BUONI[h])}` +
              `<small>Ultima volta il ${new Date(d).toLocaleDateString('it-IT')}</small></span>` +
              `<small>` +
              (n >= VOLTE ? 'Esaurito' : `Usato ${n} su ${VOLTE}`) +
              `</small></li>`,
          ).join('') +
          `</ul>`
        : '') +
      `<p class="fine">Maiuscole, spazi e trattini non contano. Ogni buono vale ${VOLTE} ` +
      `volte per giocatore.</p></div></section>`
    );
  },
});

Object.assign(AZIONI, {
  async riscatta() {
    const e = document.getElementById('cod');
    const t = e?.value || '';
    const c = t.toUpperCase().replace(/[^A-Z0-9]/g, '');

    const di = m => {
      UI.messaggioCodice = m;
      const p = document.getElementById('cmsg');

      if (p) {
        p.textContent = m;
      }
    };

    if (!c) {
      di('Scrivi un codice.');
      return;
    }

    if (!window.crypto?.subtle) {
      di('Questo browser non può controllare i codici: apri il gioco dal link https.');
      return;
    }

    if (await CAMPI.capo(t)) {
      di('Modalità Boss attiva.');
      return;
    }

    const h = await impronta(c);

    if (TRUCCHI[h]) {
      UI.messaggioCodice = '';
      TRUCCHI[h]();
      return;
    }

    const v = BUONI[h];

    if (!v) {
      di('Codice non valido. Controlla di averlo scritto giusto.');
      return;
    }

    salvataggio.codici = salvataggio.codici || {};
    const n = usato(h)[1] + 1;

    if (n > VOLTE) {
      di(`Hai già usato questo buono ${VOLTE} volte.`);
      return;
    }

    salvataggio.codici[h] = [Date.now(), n];
    salvataggio.money += v;
    salva();
    UI.messaggioCodice =
      'Buono riscattato: +' +
      euro(v) +
      '. ' +
      (n < VOLTE
        ? `Puoi usarlo ancora ${VOLTE - n} ${VOLTE - n === 1 ? 'volta' : 'volte'}.`
        : 'Era l’ultima volta.');
    Snd.init();
    [660, 880, 1320].forEach((f, i) => setTimeout(() => Snd.beep(f, 0.18), i * 110));
    UI.ridisegna();
  },
});

document.addEventListener('keydown', e => {
  if (e.target.id === 'cod' && e.key === 'Enter') {
    e.preventDefault();
    AZIONI.riscatta();
  }
});

;
// Regia della gara: camera di inseguimento, riprese prima del via e all'arrivo,
// fumo di gomma, polvere, scintille e scie degli stop. Guarda la gara e basta: non tocca fisica,
// tempi e rete.
const CINE = { viste: 0 };

const dolce = x => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};

// Particelle: un solo disegno. Si scrive un granello quando nasce, poi lo muove la scheda grafica
class Polveri {
  constructor(g, q, sole) {
    const N = (this.N = [90, 200, 320][q]);
    const G = (this.G = new THREE.InstancedBufferGeometry());
    G.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    );
    G.setIndex([0, 1, 2, 0, 2, 3]);
    G.instanceCount = N;
    this.A = ['aP', 'aV', 'aC'].map(n => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);

      if (n === 'aV') {
        for (let i = 0; i < N; i++) {
          a.array[i * 4 + 3] = 1;
        }
      }

      if (n === 'aP') {
        for (let i = 0; i < N; i++) {
          a.array[i * 4 + 3] = -99;
        }
      }

      G.setAttribute(n, a);
      return a;
    });
    this.i = 0;
    // sbuffo: macchie morbide sovrapposte. r = luce, g = densità
    const n = 64;
    const D = new Uint8Array(n * n * 4);
    const r = mulberry(77);

    const B = [...Array(26)].map(() => {
      const a = r() * 6.28;
      const d = Math.sqrt(r()) * 0.52;
      return [Math.cos(a) * d, Math.sin(a) * d, 0.14 + r() * 0.26, 0.4 + r() * 0.6];
    });

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = ((x + 0.5) / n) * 2 - 1;
        const v = ((y + 0.5) / n) * 2 - 1;
        let d = 0;
        let l = 0;

        for (const [a, b, s, k] of B) {
          const e = ((u - a) ** 2 + (v - b) ** 2) / (s * s);

          if (e < 4) {
            const w = k * Math.exp(-e * 1.6);
            d += w;
            l += w * (((v - b) / s) * 0.5 + 0.55);
          }
        }

        const o = (y * n + x) * 4;
        const f = clamp((1 - Math.hypot(u, v)) * 2.6, 0, 1);
        D[o] = clamp(d ? l / d : 0.5, 0, 1) * 255;
        D[o + 1] = (1 - Math.exp(-d * 0.9)) * f * 255;
        D[o + 3] = 255;
      }
    }

    const t = (this.t = new THREE.DataTexture(D, n, n));
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    // colore premoltiplicato: il fumo copre, le scintille si sommano. L'alfa sotto (quanto brilla)
    // resta com'è
    this.m = new THREE.ShaderMaterial({
      uniforms: { T: { value: 0 }, t: { value: t }, so: { value: new THREE.Color(sole) } },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        `attribute vec4 aP,aV,aC;uniform float T;varying vec2 u;varying vec4 k;void ` +
        `main(){float t=T-aP.w,a=t/aV.w,s=mix(aC.x,aC.y,sqrt(clamp(a,0.,1.)));` +
        `u=position.xy*.5+.5;k=vec4(a,aC.z,aC.w,0.);` +
        `if(a<0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}\n        ` +
        `vec4 q;if(aC.z>1.5){vec3 p=aP.xyz+aV.xyz*t;p.y-=4.9*t*t;p.y=max(p.y,aC.y);vec3 ` +
        `w=(viewMatrix*vec4(aV.x,aV.y-9.8*t,aV.z,0.)).xyz;vec2 ` +
        `d=normalize(w.xy+vec2(1e-4,0.));q=viewMatrix*vec4(p,1.);` +
        `q.xy+=d*position.x*(.02+length(w.xy)*.011)+vec2(-d.y,d.x)*position.y*aC.x;` +
        `}\n        else{vec3 p=aP.xyz+aV.xyz*(1.-exp(-2.2*t))/2.2;` +
        `p.y=max(p.y+s*.35*a,aP.y-.1+s*.72);q=viewMatrix*vec4(p,1.);float ` +
        `r=aC.w*6.283+t*(aC.w-.5)*1.6,c=cos(r),e=sin(r);q.xy+=mat2(c,e,-e,c)*position.xy*s;` +
        `}\n        k.w=smoothstep(.5,1.9,-q.z);gl_Position=projectionMatrix*q;}`,
      fragmentShader:
        `uniform sampler2D t;uniform vec3 so;varying vec2 u;varying vec4 k;void main(){vec4 ` +
        `c;float a=k.x;if(k.y>1.5){vec2 e=u*2.-1.;float f=(1.-e.y*e.y)*(1.-e.x*e.x)*(1.-a);` +
        `c=vec4(mix(vec3(9.,2.1,.25),vec3(14.,8.5,3.4),f)*f,0.);}\n        ` +
        `else{vec4 x=texture2D(t,u);float d=x.g*smoothstep(0.,.07,a)*(1.-a)*(1.-a)*k.w;vec3 ` +
        `h=k.y<.5?vec3(.56,.59,.64):k.y<1.2?vec3(.44,.35,.24):vec3(.4,.45,.56);` +
        `d*=k.y<.5?.56*(1.-2.*k.y):k.y<1.2?.4:.2;` +
        `c=vec4(h*mix(vec3(.5,.56,.68),so*1.25,x.r)*d,d);}\n        ` +
        `gl_FragColor=c;\n        ` +
        `#include <tonemapping_fragment>\n        ` +
        `#include <colorspace_fragment>\n      ` +
        `}`,
    });
    this.o = new THREE.Mesh(G, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 6;
    g.add(this.o);
  }

  // tipo: 0 gomma (verso .5 sfuma), 1 polvere, 1.4 scarico, 2 scintilla (b = quota della strada)
  nasce(x, y, z, vx, vy, vz, vita, a, b, tipo) {
    const i = this.i * 4;
    const [P, V, C] = this.A;
    this.i = (this.i + 1) % this.N;
    P.array.set([x, y, z, this.m.uniforms.T.value], i);
    V.array.set([vx, vy, vz, vita], i);
    C.array.set([a, b, tipo, Math.random()], i);
    P.needsUpdate = V.needsUpdate = C.needsUpdate = true;
  }

  dispose() {
    this.G.dispose();
    this.m.dispose();
    this.t.dispose();
  }
}

// Scia dello stop: una striscia sottile lungo gli ultimi metri percorsi dal fanale
class Scie {
  constructor(g, B) {
    this.K = 15;
    this.b = B.map(b => {
      const p = new THREE.Vector3();
      const v = new THREE.Vector3();
      let n = 0;
      let o = null;
      b.sc.root.updateMatrixWorld(true);
      b.sc.root.traverse(m => {
        if (!m.isMesh || !m.material.isMeshBasicMaterial || !m.material.vertexColors) {
          return;
        }

        const c = m.geometry.attributes.color;
        const a = m.geometry.attributes.position;
        let k = 0;

        for (let i = 0; i < c.count; i++) {
          if (c.getX(i) > 0.3 && c.getY(i) < 0.09) {
            v.fromBufferAttribute(a, i);
            p.add(v);
            k++;
          }
        }

        if (k) {
          n += k;
          o = o || m;
        }
      });
      return o ? { b, o, c: p.multiplyScalar(1 / n), L: [] } : null;
    }).filter(Boolean);
    const n = this.b.length * this.K * 2;
    const G = (this.G = new THREE.BufferGeometry());
    const ix = [];
    this.p = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.c = new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage);
    G.setAttribute('position', this.p);
    G.setAttribute('uv', this.c);

    for (let k = 0; k < this.b.length; k++) {
      for (let i = 0; i < this.K - 1; i++) {
        const a = (k * this.K + i) * 2;
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    G.setIndex(ix);
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        'varying vec2 u;void main(){u=uv;' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 u;void main(){float e=1.-u.x*u.x;' +
        'gl_FragColor=vec4(vec3(1.25,.045,.02)*e*e*u.y,1.);\n#include ' +
        '<tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Mesh(G, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 5;
    g.add(this.o);
  }

  agg(cam, io, ripresa, dt) {
    const K = this.K;
    const a = _r1;
    const s = _r2;
    const t = _r3;
    let j = 0;

    for (const T of this.b) {
      const b = T.b;
      const L = T.L;

      const forte =
        b.down > 0
          ? 0
          : clamp((b.v - 11) / 24, 0, 1) * (b.brk > 0.08 ? 1.9 : b === io && !ripresa ? 0.22 : 1);

      T.o.updateWorldMatrix(true, false);
      const q = T.o.localToWorld(a.copy(T.c));

      if (dt > 0) {
        if (L.length && L[0].distanceToSquared(q) > 400) {
          L.length = 0;
        }

        const passo = 0.25 + b.v * 0.008;

        if (L.length < 2 || L[1].distanceTo(q) > passo) {
          L.unshift(q.clone());
        } else {
          L[0].copy(q);
        }

        if (L.length > K) {
          L.length = K;
        }
      }

      const max = b === io && !ripresa ? 1.5 : 5.5;
      let l = 0;

      for (let i = 0; i < K; i++) {
        const p = L[Math.min(i, L.length - 1)] || q;
        const n = L[Math.min(i + 1, L.length - 1)] || q;
        const m = L[Math.max(0, Math.min(i, L.length - 1) - 1)] || q;

        if (i) {
          l += p.distanceTo(m);
        }

        s.subVectors(m, n);
        t.subVectors(cam.position, p);
        s.cross(t);
        const z = s.length();
        s.multiplyScalar(z > 1e-5 ? 0.03 / z : 0);
        const f = forte * Math.max(0, 1 - l / max) ** 1.6 * (i >= L.length ? 0 : 1);
        this.p.setXYZ(j, p.x + s.x, p.y + s.y, p.z + s.z);
        this.c.setXY(j++, -1, f);
        this.p.setXYZ(j, p.x - s.x, p.y - s.y, p.z - s.z);
        this.c.setXY(j++, 1, f);
      }
    }

    this.p.needsUpdate = this.c.needsUpdate = true;
  }

  dispose() {
    this.G.dispose();
    this.m.dispose();
  }
}

const _r1 = new THREE.Vector3();
const _r2 = new THREE.Vector3();
const _r3 = new THREE.Vector3();

class Regia {
  constructor(r) {
    this.r = r;
    this.kd = r.T.cor / 2.6;
    this.pv = new Polveri(r.g, GFX.q, r.def.sunC);
    this.sc = new Scie(r.g, r.bikes);
    this.d = r.P.d;
    this.ac = 0;
    this.vp = 0;
    this.urto = 0;
    this.tv = 0;
    this.em = new Map(r.bikes.map(b => [b, { f: 0, p: 0, s: 0 }]));
    this.pos = new THREE.Vector3();
    this.occ = new THREE.Vector3();
    this.giu = e => {
      const k = this.c;

      if (
        !k ||
        r.paused ||
        r.ended ||
        (e.type === 'keydown' && (e.repeat || /^(Escape|KeyP|KeyC|Tab|F\d+)$/.test(e.code))) ||
        e.target?.closest?.('#pause,#avviso,#chat')
      ) {
        return;
      }

      this.salta();
    };
    addEventListener('pointerdown', this.giu, true);
    addEventListener('keydown', this.giu, true);

    if (salvataggio.opt.cine !== 0) {
      const n = CINE.viste++;

      const L = r.net
        ? [
            ['basso', Math.max(0.1, -2.6 - r.t - 1.3)],
            ['entra', 1.3],
          ]
        : n
          ? [['entra', 1.9]]
          : [
              ['ponte', 2.6],
              ['basso', 2.1],
              ['entra', 1.5],
            ];

      this.apri('via', L);
    }
  }

  apri(k, L) {
    this.c = { k, L, t: 0 };
    document.body.classList.add('cine');
    document.body.classList.toggle('arrivo', k === 'arrivo');
    const e = document.getElementById('salta');

    if (e) {
      e.textContent = isTouch ? 'Tocca per saltare' : 'Premi un tasto o clicca per saltare';
    }
  }

  chiudi() {
    this.c = null;
    document.body.classList.remove('cine', 'arrivo');
  }

  salta() {
    const c = this.c;
    const r = this.r;

    if (!c) {
      return;
    }

    if (c.k === 'via') {
      if (!r.net) {
        HUD.msg('Tieni freno e gas, lascia il freno al verde', '');
      }

      this.chiudi();
    } else if (c.t > 0.6) {
      this.chiudi();

      if (!r.net && r.endT) {
        r.endT = Math.min(r.endT, r.t);
      }
    }
  }

  // vero finché la ripresa iniziale tiene fermo il conto alla rovescia. Online il tempo non si
  // ferma mai: la ripresa sta nei secondi d'attesa
  intro(dt) {
    const c = this.c;
    const r = this.r;

    if (!c || c.k !== 'via') {
      return false;
    }

    if (r.test) {
      this.chiudi();
      return false;
    }

    const gp = [...(navigator.getGamepads?.() || [])].find(Boolean);

    if (gp?.buttons.some(b => b.pressed)) {
      this.salta();
      return false;
    }

    if (!(r.net && r.wt)) {
      c.t += dt;
    }

    if (c.t >= c.L.reduce((a, x) => a + x[1], 0) || (r.net && r.t > -2.6)) {
      this.salta();
      return false;
    }

    if (!r.net) {
      this.passo(dt);
    }

    return !r.net;
  }

  // un passo della gara: fumo, polvere, scintille
  passo(dt) {
    const r = this.r;
    const T = r.T;
    const pv = this.pv;
    const q = [0.45, 0.75, 1][GFX.q];
    const R = Math.random;
    pv.m.uniforms.T.value += dt;

    for (const b of r.bikes) {
      const e = this.em.get(b);
      const wb = b.sc.wb / 2;
      const c = Math.cos(b.h);
      const s = Math.sin(b.h);
      const px = (f, l) => b.x + c * f - s * l;
      const pz = (f, l) => b.z + s * f + c * l;
      const vx = c * b.v;
      const vz = s * b.v;

      if (b.sc.root.visible === false) {
        continue;
      }

      if (b.down > 0) {
        if (b.v > 1.5) {
          e.s += dt * 70 * q;

          while (e.s > 1) {
            e.s--;
            const f = R() * 1.2 - 0.6;
            const w = (R() - 0.5) * 3;
            pv.nasce(
              px(f, b.downS * 0.4),
              b.y + 0.06,
              pz(f, b.downS * 0.4),
              vx * (0.3 + R() * 0.5) - s * w,
              0.6 + R() * 2.6,
              vz * (0.3 + R() * 0.5) + c * w,
              0.25 + R() * 0.45,
              0.011,
              b.y + 0.015,
              2,
            );
          }

          e.p += dt * 14 * q;

          while (e.p > 1) {
            e.p--;
            pv.nasce(
              px(-0.4, 0),
              b.y + 0.15,
              pz(-0.4, 0),
              vx * 0.25,
              0.5,
              vz * 0.25,
              0.9 + R() * 0.6,
              0.25,
              1.1,
              1,
            );
          }
        }

        continue;
      }

      // gomma: tanta se la ruota pattina davvero, poca nei primi metri
      const via = r.t >= 0 && b.thr > 0.45 && b.v > 0.25 && b.v < 17;

      const n = via
        ? (b.pat && b.v < 14 ? 85 : b.s < 16 ? 48 * (1 - b.s / 22) : 0) * (1 - b.v / 21)
        : 0;

      e.f += dt * n * q;

      while (e.f > 1) {
        e.f--;
        const l = (R() - 0.5) * 0.2;
        const w = (R() - 0.5) * 3.6;
        const k = -(0.3 + R() * 2);
        pv.nasce(
          px(-wb - 0.02, l),
          b.y + 0.1,
          pz(-wb - 0.02, l),
          c * k - s * w + vx * 0.45,
          0.2 + R() * 0.8,
          s * k + c * w + vz * 0.45,
          0.8 + R() * 0.9,
          0.16,
          0.6 + R() * 0.7,
          0.46 * (1 - clamp(n / 40, 0, 1)),
        );
      }

      // miscela bruciata allo scarico, solo due tempi e solo da fermo o quasi
      if (!(b.c?.t4 || b.cc >= 300) && b.v < 5) {
        e.s += dt * (2.5 + 8 * b.thr) * q;

        while (e.s > 1) {
          e.s--;
          pv.nasce(
            px(-wb - 0.3, 0.17),
            b.y + 0.3,
            pz(-wb - 0.3, 0.17),
            -c * (1 + R()),
            0.25 + R() * 0.3,
            -s * (1 + R()),
            0.7 + R() * 0.6,
            0.05,
            0.34,
            1.4,
          );
        }
      }

      // polvere: fitta fuori dalla riga bianca, un velo in scia ad alta velocità
      const fu = Math.abs(b.d) > T.riga;

      if (b.v > 7 && (fu || b.v > 24)) {
        e.p += dt * (fu ? 30 : 7) * q * Math.min(1, b.v / 22);

        while (e.p > 1) {
          e.p--;
          const l = (R() - 0.5) * 0.3;
          const w = (R() - 0.5) * 1.6;
          pv.nasce(
            px(-wb - 0.25, l),
            b.y + 0.08,
            pz(-wb - 0.25, l),
            vx * 0.3 - s * w,
            0.3 + R() * 0.5,
            vz * 0.3 + c * w,
            0.45 + R() * 0.5,
            0.1,
            fu ? 0.85 : 0.5,
            1,
          );
        }
      }
    }

    const f = r.fx;
    const P = r.P;

    if (f.crash) {
      this.urto = 1;
      this.scoppio(P, 26, 0);
    } else if (f.hit) {
      this.urto = Math.max(this.urto, 0.55);

      if (P.d > r.T.bor - 0.25 && P.v > 4 && !(this.ts > pv.m.uniforms.T.value)) {
        this.ts = pv.m.uniforms.T.value + 0.09;
        this.scoppio(P, 15, 0.36);
      }
    }

    if (P.done && !P.lost && !this.fine) {
      this.fine = 1;

      if (salvataggio.opt.cine !== 0 && !r.test) {
        this.t0 = r.t;
        const v = Math.max(9, P.v);
        this.tre = {
          s: P.s + v * 0.8,
          d: r.a3
            ? P.d + (this.kd < 1 ? 1.1 : 1.9)
            : this.kd < 1
              ? P.d + (P.d > 1.7 ? -1.15 : 1.15)
              : P.d > 3.3
                ? P.d - 1.9
                : P.d + 2.1,
        };
        this.apri('arrivo', [
          ['traguardo', 1.55],
          ['fronte', 1e9],
        ]);
      }
    }
  }

  scoppio(b, n, l) {
    const c = Math.cos(b.h);
    const s = Math.sin(b.h);
    const R = Math.random;
    n = Math.round(n * [0.45, 0.75, 1][GFX.q]);

    for (let i = 0; i < n; i++) {
      const f = R() * 0.9 - 0.45;
      const w = -(R() * 3.2);
      const k = b.v * (0.35 + R() * 0.5);
      this.pv.nasce(
        b.x + c * f - s * l,
        b.y + 0.25 + R() * 0.45,
        b.z + s * f + c * l,
        c * k - s * w,
        0.4 + R() * 3,
        s * k + c * w,
        0.2 + R() * 0.45,
        0.009 + R() * 0.006,
        b.y + 0.015,
        2,
      );
    }
  }

  // inquadratura: vero se ha deciso la regia, falso se resta la visuale dal manubrio
  camera(c, dt, fermo) {
    if (this.r.test && this.c) {
      this.chiudi();
    }

    const r = this.r;
    const P = r.P;
    const T = r.T;
    const por = innerWidth < innerHeight;
    const k = this.c;
    const rid = ridotto() ? 0.12 : 1;

    if (fermo) {
      dt = 0;
    }

    const a = dt > 0 ? (P.v - this.vp) / dt : 0;
    this.vp = P.v;
    this.ac += (clamp(a, -9, 11) - this.ac) * Math.min(1, dt * 3.2);
    this.d += (P.d - this.d) * Math.min(1, dt * 5);
    this.urto = Math.max(0, this.urto - dt * 2.6);
    this.tv += dt;

    if (k && k.k === 'arrivo') {
      k.t += dt;
    }

    if (!k && r.cm === 1 && !(P.down > 0)) {
      this.sc.agg(c, P, false, dt);
      return false;
    }

    if (P.sc.rider) {
      P.sc.rider.visible = true;
    }

    const lungo = r.cm === 2;
    const vk = 1 - Math.exp(-P.v / 26);

    const v =
      r.R && por ? (r.a3 ? lerp(this.kd < 1 ? 1.85 : 2.5, r.cor / 2, dolce(P.v / 9)) : 1.85) : 0;

    const D =
      (lungo ? 6.1 : 3.5) +
      v * 2.4 -
      vk * 0.35 +
      (r.a3 ? (por ? 1.2 : 0.9) * (1 - vk) : 0) +
      this.ac * 0.065;

    const H = (lungo ? 2.35 : 1.34) + v * 0.35 - vk * 0.08;
    const o = T.at(P.s - D, this.d - v);
    const l = T.at(P.s + 5 + vk * 5, (this.d + P.d) / 2 - v);
    const x = this.tv;
    const am = (0.0042 * Math.min(1.5, (P.v / 36) ** 1.6) + this.urto * this.urto * 0.05) * rid;
    let fov = 55 + 30 * vk + clamp(this.ac, 0, 8) * 0.45 + (por ? 13 : 0);
    this.pos.set(o.x, o.y + H, o.z);
    this.occ.set(l.x, l.y + 0.42, l.z);
    let rollio = P.down > 0 ? 0 : P.lean * 0.13;

    if (k) {
      const kd = this.kd;

      const f = (p, q, g, k = kd) => {
        const a = T.at(p[0], p[1] * k);
        const b = T.at(q[0], q[1] * k);
        return [
          new THREE.Vector3(a.x, a.y + p[2], a.z),
          new THREE.Vector3(b.x, b.y + q[2], b.z),
          por
            ? Math.min(
                80,
                2 * Math.atan(Math.tan((g * Math.PI) / 360) * Math.max(1, 1.1 / c.aspect)) * 57.3,
              )
            : g,
        ];
      };

      const mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
      let t = k.t;
      let i = 0;

      while (i < k.L.length - 1 && t >= k.L[i][1]) {
        t -= k.L[i++][1];
      }

      const [n, du] = k.L[i];
      const u = clamp(t / du, 0, 1);
      const e = dolce(u);
      let V;
      const due = r.R ? 0 : 1.5;

      if (n === 'ponte') {
        V = f(
          mix([64, -3, 8.5], [31, -0.6, 1.5], e),
          mix([6, 0, 3.6], [4, 0.2, 2.9], e),
          lerp(46, 50, e),
        );
      } else if (n === 'basso') {
        V =
          por || due
            ? f(
                mix([4.6, 0.6, 0.42], [3.6, 1.1, 0.7], u),
                mix([0, 2.1, 0.8], [0, 2.4, 0.85], u),
                44,
              )
            : f(
                mix([6.6, -0.5, 0.38], [4.7, 0.25, 0.62], u),
                mix([0, -0.1, 0.95], [0, 0.35, 0.92], u),
                40,
              );
      } else if (n === 'entra') {
        V = f(mix([1.5, 5.4, 0.7], [-1.2, 5.5, 1], Math.min(1, u * 1.4)), [0.1, 2.4, 0.85], 46);
        const w = dolce((u - 0.3) / 0.7);
        V[0].lerp(this.pos, w);
        V[1].lerp(this.occ, w);
        V[2] = lerp(V[2], fov, w);
      } else if (n === 'traguardo') {
        const z = this.tre;
        V = f([z.s, z.d, 0.5], [P.s + 0.4, P.d, 0.95], 44, 1);
      } else {
        const z = t;
        V =
          P.s > 688 && T.via(P.s) > 0.9
            ? f([P.s + 11 - z * 0.7, P.d + 17, 4.6 + z * 0.12], [P.s - 0.5, P.d - 1, -0.1], 36, 1)
            : f(
                [
                  P.s + 4.6 + z * 0.12,
                  r.a3
                    ? P.d + (kd < 1 ? 1.1 : 1.7)
                    : kd < 1
                      ? P.d + (P.d > 1.2 ? -1.2 : 1.2)
                      : P.d > 2
                        ? P.d - 1.7
                        : P.d + 1.7,
                  0.8,
                ],
                [P.s - 0.3, P.d, 0.98],
                50,
                1,
              );
      }

      this.pos.copy(V[0]);
      this.occ.copy(V[1]);
      fov = V[2];
      rollio = 0;
      c.clearViewOffset();
      r.fov = fov;
    } else {
      r.fov = r.fov ? r.fov + (fov - r.fov) * Math.min(1, dt * 4.5) : fov;
    }

    const s1 = Math.sin(x * 83) + 0.6 * Math.sin(x * 131 + 1);
    const s2 = Math.sin(x * 71 + 2) + 0.6 * Math.sin(x * 117);
    const h = P.h;
    const A = k ? 0 : am;
    c.position.copy(this.pos);
    c.position.y += s1 * A;
    c.position.x -= Math.sin(h) * s2 * A * 0.7;
    c.position.z += Math.cos(h) * s2 * A * 0.7;
    rollio += s2 * A * 0.35;
    c.up.set(-Math.sin(h) * rollio, 1, Math.cos(h) * rollio);
    _r1.copy(this.occ);
    _r1.y -= s1 * A * 1.2;
    c.lookAt(_r1);
    this.sc.agg(c, P, !!k, dt);
    return true;
  }

  dispose() {
    this.chiudi();
    removeEventListener('pointerdown', this.giu, true);
    removeEventListener('keydown', this.giu, true);
    this.pv.dispose();
    this.sc.dispose();
  }
}

;
// Drag race: gara, sfide a soldi e tabellone. Le strade sono in js/strade.js, i paesaggi in
// js/scena.js.
const MOTIVI_STOP = [
  'Fermo',
  'Partenza anticipata',
  'Invasione di corsia',
  'Caduta!',
  'Ribaltato!',
  'Ritirato',
  'Motore rotto',
  'Valori non validi',
];

// Sfidanti a soldi: stesso modello di motore e trasmissione del giocatore, regolati dal meccanico
const cacheScooterSfidanti = {};

function scooterSfidante(sfidante) {
  const percorso = strada(UI.scelteGara.strada);
  const chiave = sfidante.id + percorso.id + distPer(percorso, UI.scelteGara.distanza);

  if (!cacheScooterSfidanti[chiave]) {
    const montaggio = { ...MONTAGGIO_INIZIALE, ...sfidante.m };
    cacheScooterSfidanti[chiave] = calc(montaggio, autoSetup(montaggio, percorso), percorso);
  }

  return cacheScooterSfidanti[chiave];
}

// Un passo di fisica su strada: stessa funzione per giocatore, rivali e quota. o: comandi e pilota;
// g: aderenza del giorno; w: vento
const suStrada = (c, X, o, M, gr, w, h, g = 1) => {
  const v = X.v;
  const a = c.grip * M.grip * g * 0.9;
  return passo(
    c,
    X,
    {
      ter: g,
      ade: F => a * (G * 0.6 + 0.5 * Math.min(F, 11)),
      res:
        aria((0.52 - 0.1 * (X.tuck ?? 1)) * c.cx, v + (v > 1 ? w : 0), M) / c.mass +
        0.18 +
        G * Math.sin(Math.atan(gr)),
      ...o,
    },
    h,
  );
};

// Condizioni del giorno: vento lungo la strada (m/s, positivo se contrario) e di traverso, aria e
// asfalto. La pressione scende con la quota. Densità relativa a 26 °C e 1013 hPa
function giornata(casuale, percorso = strada(UI.scelteGara.strada)) {
  const temp = Math.round(percorso.temp + (casuale() * 2 - 1) * percorso.dt);
  const hpa = Math.round((1000 + casuale() * 25) * Math.pow(1 - 2.25577e-5 * percorso.alt, 5.2559));
  const umidita = Math.round(lerp(percorso.um[0], percorso.um[1], casuale()));
  const asfalto = Math.round(temp + 4 + casuale() * 20);
  const [ventoMedio, ventoVariabile] = percorso.vento;
  const ventoLungo =
    (ventoMedio && casuale() < 0.5 ? -1 : 1) * ventoMedio +
    (casuale() + casuale() - 1) * ventoVariabile +
    (ventoMedio ? 0 : 0.4);
  const ventoTraverso = (casuale() * 2 - 1) * percorso.tra;

  const densita = (gradi, pressione, umiditaAria) => {
    const vapore = (umiditaAria / 100) * 6.112 * Math.exp((17.67 * gradi) / (gradi + 243.5));
    return (pressione - 29 - 0.378 * vapore) / (gradi + 273.15);
  };

  return {
    temp,
    hpa,
    um: umidita,
    asf: asfalto,
    w: ventoLungo,
    tr: ventoTraverso,
    dens: densita(temp, hpa, umidita) / densita(26, 1013, 55),
    grip: clamp(1.015 - 0.00009 * Math.pow(asfalto - 44, 2), 0.93, 1.015) * percorso.mu,
  };
}

const aria = (resistenza, velocita, condizioni) =>
  0.5 * 1.2 * condizioni.dens * resistenza * velocita * Math.abs(velocita);

const meteo = condizioni =>
  `` +
  (Math.abs(condizioni.w) < 0.4
    ? 'Vento quasi assente'
    : `Vento ${Math.round(Math.abs(condizioni.w) * 3.6)} km/h ${condizioni.w > 0 ? 'contro' : 'a favore'}`) +
  `, ${condizioni.temp} °C, ${condizioni.hpa} hPa, umidità ${condizioni.um}%. Asfalto a ${condizioni.asf} °C: ` +
  (condizioni.grip > 1
    ? 'tiene bene'
    : condizioni.grip > 0.97
      ? 'tiene'
      : condizioni.asf > 44
        ? 'è scivoloso, troppo caldo'
        : 'è freddo, tiene poco') +
  `.`;

// Due scooter uguali non rendono mai allo stesso modo: motore, presa della frizione a terra,
// raffiche sulla propria corsia
const variazioneScooter = casuale => ({
  p: 1 + (casuale() + casuale() - 1) * 0.022,
  g: 1 + (casuale() + casuale() - 1) * 0.05,
  f: casuale() * 6.3,
  h: casuale() * 6.3,
});

const vento = (condizioni, variazione, secondi) =>
  condizioni.w +
  (0.5 + Math.abs(condizioni.w) * 0.3) *
    (Math.sin(secondi * 1.1 + variazione.f) * 0.6 + Math.sin(secondi * 0.37 + variazione.h));

// Velocità che uno scooter può tenere in ogni punto di una strada con curve vere; i piloti lasciano
// un piccolo margine
const limiteInCurva = (T, c, M, g = 1) => {
  const m = c.grip * 0.9 * M.grip * g * G * 0.95;
  return T.lim(m * 0.94, Math.min(c.brake * 9.6, m) * 0.65);
};

const cacheTempiSfidanti = new WeakMap();

function tempoSfidante(prestazioni, resa, distanza) {
  const percorso = strada(UI.scelteGara.strada);
  const tracciato = via3d(percorso);
  const condizioni = UI.meteoDelGiorno();
  const salvato = cacheTempiSfidanti.get(prestazioni);

  if (
    salvato &&
    salvato.M === condizioni &&
    salvato.d === distanza &&
    salvato.k === resa &&
    salvato.D === percorso
  ) {
    return salvato.t;
  }

  const stato = inizio(prestazioni);
  const comandi = { thr: 1, aiuto: 0, pow: resa * condizioni.dens };
  const limite = percorso.curve && limiteInCurva(tracciato, prestazioni, condizioni);
  let spazio = 0;
  let secondi = 0;

  while (spazio < distanza && secondi < 600) {
    if (limite) {
      stato.v = Math.min(stato.v, limite(spazio));
    }

    const passo = stato.att && secondi > 0.8 && stato.pitch <= 0 ? 0.05 : 1 / 60;
    stato.tuck = stato.v > 12 ? 1 : 0;
    suStrada(prestazioni, stato, comandi, condizioni, tracciato.grade(spazio), condizioni.w, passo);
    spazio += stato.v * passo;
    secondi += passo;
  }

  cacheTempiSfidanti.set(prestazioni, {
    M: condizioni,
    D: percorso,
    k: resa,
    d: distanza,
    t: secondi,
  });
  return secondi;
}

// Quota: probabilità di vittoria stimata dai due scooter, con una partenza umana normale. Il banco
// tiene il 6%
function quota(sfidante, prestazioniMie) {
  const percorso = strada(UI.scelteGara.strada);
  const distanza = distPer(percorso, UI.scelteGara.distanza);
  const mioScooter =
    prestazioniMie || calc(salvataggio.mount, regolazioniDi(percorso.id), percorso);
  const tempoMio = tempoSfidante(mioScooter, 0.97, distanza) + 0.42 + (mioScooter.tur ? 0.12 : 0);
  const tempoSuo =
    tempoSfidante(scooterSfidante(sfidante), sfidante.k, distanza) + 0.27 + (1 - sfidante.k) * 2;
  const probabilita = 1 / (1 + Math.exp((tempoMio - tempoSuo) / (0.35 + 0.0011 * distanza)));
  return (
    Math.round(
      clamp(
        1 + (0.94 / probabilita - 1) * 1.25,
        sfidante.max <= 3000 ? 1.5 : sfidante.max <= 6000 ? 1.3 : 1.15,
        6,
      ) * 20,
    ) / 20
  );
} // il minimo tiene viva la vincita anche contro chi è più lento

// Pilota del tabellone: motore e trasmissione dello sfidante più vicino per potenza, con i cavalli
// che servono per il tempo previsto dal suo livello.
// cv e lim: potenza e spinta massima in partenza che definiscono il livello
const cacheRivali = {};

function rivale(potenza, spintaMax, percorso) {
  const id = [potenza.toFixed(1), spintaMax.toFixed(1), percorso.id].join();

  if (cacheRivali[id]) {
    return cacheRivali[id];
  }

  let vicino = null;
  let scarto = 1e9;
  let velocita = 0;
  let spazio = 0;
  let tempoPrevisto = 0;

  for (const sfidante of SFIDANTI) {
    if (!is4(sfidante.m.m)) {
      const montaggio = { ...MONTAGGIO_INIZIALE, ...sfidante.m };
      const differenza = Math.abs(
        Math.log(calc(montaggio, baseSetup(montaggio, percorso), percorso).P / potenza),
      );

      if (differenza < scarto) {
        scarto = differenza;
        vicino = sfidante;
      }
    }
  }

  while (spazio < 402 && tempoPrevisto < 60) {
    velocita +=
      (Math.min(spintaMax, (potenza * CV) / Math.max(velocita, 7) / 150) -
        (0.252 * velocita * velocita) / 150 -
        0.18) *
      0.02;
    spazio += velocita * 0.02;
    tempoPrevisto += 0.02;
  }

  const base = scooterSfidante(vicino);
  const rapporto = rapporti(
    { ...base, curve: giri => (base.curve(giri) * potenza) / base.P },
    percorso,
    vicino.m.m || 'zip',
  );

  const conPotenza = cavalli => ({
    ...base,
    P: cavalli,
    curve: giri => (base.curve(giri) * cavalli) / base.P,
    lo: base.vlo * rapporto.r,
    hi: base.vhi * rapporto.r,
  });

  let minimo = potenza * 0.6;
  let massimo = potenza * 1.7;

  for (let i = 0; i < 9; i++) {
    const medio = (minimo + massimo) / 2;
    const prova = conPotenza(medio);

    if (tempo(prova, 402, 0, 0, 1 / 30).t > tempoPrevisto) {
      minimo = medio;
    } else {
      massimo = medio;
    }
  }

  return (cacheRivali[id] = conPotenza((minimo + massimo) / 2));
}

const _fu = new THREE.Vector3();
const _io = new THREE.Vector3();

class Drag {
  constructor(o) {
    GFX.gara();
    Object.assign(
      this,
      {
        mode: 'drag',
        assist: salvataggio.opt.assist,
        ended: false,
        bikes: [],
        fx: {},
        track: 'drag',
      },
      o,
    );

    // con un maxi i piloti corrono con lo stesso modello, preparato secondo il livello
    const foes = []
      .concat(this.foe || [])
      .slice(0, 2)
      .map(f => {
        if (this.net || f.m || !is4(salvataggio.mount.m)) {
          return f;
        }

        const l = this.diff || salvataggio.diff;
        return {
          ...f,
          id: f.id + salvataggio.mount.m + l,
          m: RIV4(salvataggio.mount.m, l),
          k: 0.93 + 0.07 * clamp((f.skill - 0.94) / 0.06, 0, 1),
        };
      });

    const D = (this.def = strada(this.st));
    const T = (this.T = via3d(D));
    const q = GFX.q;
    // in tre: corsie più strette, la mia sempre a destra. cor: centro della mia corsia, inv: dove
    // comincia quella accanto
    this.a3 = foes.length === 2;
    this.cor = this.a3 ? (T.hw < 5 ? 1.75 : 2.7) : T.cor;
    this.inv = this.a3 ? this.cor / 2 : T.inv;
    this.rnd = mulberry((Math.random() * 1e9) | 0);
    const s = (this.scene = new THREE.Scene());
    const L = LUCE2 && D.luce;
    s.fog = new THREE.Fog(D.sky[1], ...(L ? L.foschia : [260, 2300]));
    this.sunV = new THREE.Vector3(...D.sun).normalize();
    s.add(new THREE.HemisphereLight(L ? L.medio : D.sky[1], D.hemi, L ? L.cielo : 1.5));
    GFX.r.toneMappingExposure = L ? L.esp : 1.06;

    if (L && q && Finale.puo(GFX.r)) {
      this.eff = new Finale(GFX.r, q);
      s.fog.far *= 1.75;
      s.fog.color.multiplyScalar(1.12);
    }

    if (L) {
      this.omb = new Ombre(s, this.sunV, D.sunC, L.sole, q);
      this.cieloT = Luce.bozza(D, GFX.r, [1024, 2048, 4096][q]);
      this.envT = Luce.riflessi(D, this.cieloT, GFX.r);
      s.environment = this.envT.texture;
    } else {
      const l = (this.sun = new THREE.DirectionalLight(D.sunC, 3.1));
      const ms = [1024, 2048, 2048][q];
      const e = q ? 34 : 20;
      l.castShadow = true;
      l.shadow.mapSize.set(ms, ms);
      Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 190 });
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.04;
      s.add(l, l.target);
      s.environment = garage.env;
    }

    this.boss = !!salvataggio.boss && salvataggio.bossOn !== false;
    this.mb = 1.2 + Math.random() * 5;
    this.met = this.net ? giornata(mulberry(this.rid), D) : UI.meteoDelGiorno();
    UI.scelteGara.meteo = null;
    this.world(s, q);

    if (!L) {
      for (const m of Object.values(mats())) {
        m.envMapIntensity = 0.55;
      }
    }

    const mk = (look, me) => {
      const c = new Scooter(look, { tex: me ? 2048 : q ? 1024 : 512, lo: !me, rider: 1 });
      c.root.rotation.order = 'YXZ';
      s.add(c.root);
      return c;
    };

    this.setup = regolazioniDi(D.id);
    this.c = calc(salvataggio.mount, this.setup, D);
    this.lm = Guardia.limiteScooter(salvataggio.mount, this.setup, D, this.dist, this.met);
    const P = (this.P = new Bike(
      { id: 'me', name: salvataggio.name, num: salvataggio.num },
      mk(aspettoPilota(), 1),
    ));
    P.reset = () => {};
    P.thrT = 0;
    P.temp = 62;
    P.va = variazioneScooter(this.rnd);
    P.pow = P.va.p * this.met.dens;
    P.psi = 0;
    P.peso = 0;
    inizio(this.c, P);
    P.rpm = 1900;
    P.bo = 0;
    this.bikes = [P];
    this.riv = [];

    for (const foe of foes) {
      if (this.net) {
        const p = foe;
        const b = new Bike({ id: p.id, name: p.look.name, num: p.look.num }, mk(p.look));
        Object.assign(b, { peer: p.id, boss: !!p.boss, cc: p.look.cc, remote: 1, L: [] });
        this.riv.push(b);
      } else if (foe.m) {
        const r = foe;

        const b = new Bike(
          r,
          mk({ f: r.f, r: r.r, c: r.c, num: r.num, name: r.name, m: r.m.m, np: senzaTarga(r.m) }),
        );

        b.c = scooterSfidante(r);
        b.k = r.k * (1 + (this.rnd() - 0.5) * 0.03);
        b.react = 0.2 + (1 - r.k) * 2 + this.rnd() * 0.14;
        const cil = part('cil', r.m.cil || 'orig');
        b.cc = cil.id === 'orig' ? 50 : cil.cc || 70;
        this.riv.push(b);
      } else {
        const r = foe;
        const b = new Bike(r, mk({ f: r.f, r: r.r, c: r.c, num: r.num, name: r.name }));
        const df = rivali(DIFF[this.diff || salvataggio.diff]);
        const k = (r.skill - 0.94) / 0.06;

        const [f0, f1] = { amatore: [0.68, 0.26], esperto: [0.92, 0.16], pro: [0.98, 0.14] }[
          this.diff || salvataggio.diff
        ] || [1, 0.1];

        const pw =
          df.p *
          ({ 94: 1.06, 100: 1.07, 115: 1.16 }[classe()] || 1) *
          (f0 + f1 * k) *
          (1 + (this.rnd() - 0.5) * 0.03);

        b.lim =
          { amatore: 4.2 + 1.5 * k, esperto: 6.2 + 0.8 * k, pro: 7.2 + 0.8 * k }[
            this.diff || salvataggio.diff
          ] || 7;
        b.c = rivale(pw, b.lim, D);

        if (b.lim > 6.9) {
          b.lim = 0;
        }

        b.k = 1;
        b.react =
          0.13 +
          (1 - r.cons) * 1.1 * this.rnd() +
          0.08 * this.rnd() +
          (this.diff === 'amatore' ? 0.12 : 0);
        b.cc = undefined;
        this.riv.push(b);
      }
    }

    this.bikes.push(...this.riv);
    this.R = this.riv[0];
    this.riv.forEach((b, i) => {
      b.cs = i ? 0 : -this.cor;
      b.mb = this.mb + i * 0.9;

      if (!this.net) {
        b.va = variazioneScooter(this.rnd);
      }
    });

    for (const b of this.bikes) {
      b.wa = b.wn = 0;
      b.s = 0;
      b.d = b === P ? this.cor : b.cs;
      b.split = {};
      b.slide = 0;
      b.t0 = null;
      b.total = null;
      this.put(b);
    }

    this.tmax = Math.max(60, 30 + this.dist / 8);
    this.t = this.net ? -(4.6 + (this.rid % 17) / 10) : -(4.4 + this.rnd() * 1.6);
    this.L = 0;
    this.cm = salvataggio.opt.cam === 1 ? 1 : salvataggio.opt.cam;
    this.camH = P.h;
    this.key = UI.chiaveRecord(D, this.dist);
    this.record = salvataggio.drag?.[this.key];
    HUD.start(this);
    this.dt = [...document.querySelectorAll('#times dt')];
    this.dtx = this.dt.map(e => e.textContent);
    ['Tempo', '150 m', 'Record'].forEach((t, i) => (this.dt[i].textContent = t));
    document.body.classList.add('drag');
    Snd.init();
    Snd.tipo(voce());

    if (this.omb) {
      this.omb.lega(this.g, () => this.bikes.map(b => b.sc.root), this.T, this.dist);

      for (const b of this.bikes) {
        b.cont = contatto(b, this.eff);

        if (this.eff) {
          b.fari = accendi(b);
        }
      }

      this.regia = new Regia(this);
    }

    if (!this.regia?.c || this.net) {
      HUD.msg('Tieni freno e gas, lascia il freno al verde', '');
    }
  }

  put(b) {
    const p = this.T.at(b.s, b.d);
    b.x = p.x;
    b.z = p.z;
    b.y = p.y;
    b.h = p.h + (b.psi || 0);
  }

  msg(testo, classe = '') {
    HUD.msg(testo, classe);
  }

  world(s, q) {
    const K = this.attrezzi(s, q);
    this['m_' + this.def.id](K);
    this.allestisci(K);
  }

  attrezzi(s, q) {
    const T = this.T;
    const g = (this.g = new THREE.Group());
    const rnd = mulberry(624);
    const R = (a, b) => a + rnd() * (b - a);
    s.add(g);

    const tex = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };

    const noise = (x, w, h, n, cols, z) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = cols[(rnd() * cols.length) | 0];
        x.globalAlpha = R(0.05, 0.4);
        x.fillRect(rnd() * w, rnd() * h, R(1, z), R(1, z));
      }

      x.globalAlpha = 1;
    };

    const La = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });

    const mesh = (p, u, ix, mat, sh = 1) => {
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));

      if (u) {
        G.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      }

      G.setIndex(ix);
      G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat);
      m.receiveShadow = !!sh;
      g.add(m);
      return m;
    };

    if (this.cieloT) {
      g.add(Luce.cupola(this.def, this.cieloT, 1, 1, 1, this.eff ? 1 : 0));
    } else {
      Track.prototype.sky.call({ def: this.def }, g);
    }

    this.dome = g.children.at(-1);
    this.dome.scale.setScalar(1.9);
    const s0 = -T.A;
    const s1 = (T.N - 1) * 5 - T.A;

    const strip = (a, b, y, mat, uv, s2 = s0, s3 = s1, ya = 0) => {
      const p = [];
      const u = [];
      const ix = [];
      let n = 0;

      for (let v = s2; v <= s3 + 0.01; v += Math.min(5, Math.max(0.5, s3 - v || 5))) {
        const A = T.at(v, a);
        const B = T.at(v, b);
        const h = T.Y(v);
        p.push(A.x, h + y + ya, A.z, B.x, h + y, B.z);
        u.push(0, v / uv, 1, v / uv);

        if (n) {
          const k = n * 2;
          ix.push(k - 2, k, k - 1, k - 1, k, k + 1);
        }

        n++;

        if (v >= s3) {
          break;
        }
      }

      return mesh(p, u, ix, mat);
    };

    const at = tex(512, 1024, (x, w, h) => {
      x.fillStyle = '#55565a';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 26000, ['#303136', '#85868a', '#68696d', '#404146'], 3);

      for (const a of [0.17, 0.33, 0.67, 0.83]) {
        const l = x.createLinearGradient(w * (a - 0.08), 0, w * (a + 0.08), 0);
        l.addColorStop(0, 'rgba(25,25,28,0)');
        l.addColorStop(0.5, 'rgba(25,25,28,.4)');
        l.addColorStop(1, 'rgba(25,25,28,0)');
        x.fillStyle = l;
        x.fillRect(0, 0, w, h);
      }

      x.strokeStyle = 'rgba(22,22,25,.32)';

      for (let i = 0; i < 4; i++) {
        x.lineWidth = R(1, 2.4);
        x.beginPath();
        let a = R(0, w);
        x.moveTo(a, 0);

        for (let y = 0; y < h; y += 60) {
          x.lineTo((a += R(-22, 22)), y);
        }

        x.stroke();
      }
    });

    const con = tex(256, 256, (x, w, h) => {
      x.fillStyle = '#b3aea2';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 4000, ['#8d887b', '#cfcabd', '#77736a'], 6);
    });

    const asf = new THREE.MeshStandardMaterial({
      map: at,
      roughness: 0.95,
      side: THREE.DoubleSide,
    });

    const bi = La('#f1f0ea', { side: THREE.DoubleSide });

    const gm = new THREE.MeshStandardMaterial({
      color: '#a9afb3',
      metalness: 0.55,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });

    const W = (geo, mat, x, y, z, ry = 0, sh = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = !!sh;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };

    const road = (L, wd, Yf, mat) => {
      const p = [];
      const u = [];
      const ix = [];
      const C = [];
      let l = 0;

      for (let i = 0; i < L.length - 1; i++) {
        const a = L[Math.max(0, i - 1)];
        const b = L[i];
        const c = L[i + 1];
        const d = L[Math.min(L.length - 1, i + 2)];
        const n = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / 6) | 0);

        for (let k = 0; k < n + (i === L.length - 2 ? 1 : 0); k++) {
          const t = k / n;

          const f = j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);

          C.push([f(0), f(1)]);
        }
      }

      C.forEach((c, i) => {
        const a = C[Math.max(0, i - 1)];
        const b = C[Math.min(C.length - 1, i + 1)];
        const h = Math.atan2(b[1] - a[1], b[0] - a[0]);

        if (i) {
          l += Math.hypot(c[0] - C[i - 1][0], c[1] - C[i - 1][1]);
        }

        c.push(h, l);
      });
      C.forEach((c, i) => {
        const h = c[2];
        const sn = (Math.sin(h) * wd) / 2;
        const cs = (Math.cos(h) * wd) / 2;
        const y = Yf(c, c[3] / l);
        c.push(y);
        p.push(c[0] + sn, y, c[1] - cs, c[0] - sn, y, c[1] + cs);
        u.push(0, c[3] / 12, 1, c[3] / 12);

        if (i) {
          const k = i * 2;
          ix.push(k - 2, k, k - 1, k - 1, k, k + 1);
        }
      });
      mesh(p, u, ix, mat);
      return C;
    };

    return { T, g, q, rnd, R, tex, noise, La, mesh, strip, asf, con, bi, gm, W, road, s0, s1 };
  }

  // allestimento: linee, semaforo, distanze, pubblico
  allestisci(K) {
    const { T, g, q, rnd, R, tex, noise, La, mesh, strip, asf, con, bi, gm, W, road, s0, s1 } = K;
    const PI = this.def.id === 'drag';
    const st = T.hw < 5;
    const Lr = st ? T.riga + 0.1 : 5;
    const Cs = st ? 4.2 : 7.5;
    const Pa = st ? 3.95 : 7;

    const ck = tex(256, 64, x => {
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 4; j++) {
          x.fillStyle = (i + j) % 2 ? '#111' : '#f6f6f6';
          x.fillRect(i * 16, j * 16, 16, 16);
        }
      }
    });

    strip(
      -Lr,
      Lr,
      0.016,
      La('#fff', { map: ck, side: THREE.DoubleSide }),
      1.2,
      this.dist,
      this.dist + 1.2,
    );
    strip(-Lr, Lr, 0.016, bi, 1, 0.62, 0.8);

    const sign = (v, t, sub) => {
      const S = tex(256, 160, x => {
        x.fillStyle = '#ff3b12';
        x.fillRect(0, 0, 256, 160);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 96px ' + FONT;
        x.fillText(t, 128, sub ? 92 : 114);

        if (sub) {
          x.font = '700 40px ' + FONT;
          x.fillText(sub, 128, 142);
        }
      });

      for (const e of [-1, 1]) {
        const p = T.at(v, e * Cs);

        if (PI && v > 96 && v < 214 && e < 0) {
          continue;
        }

        W(
          new THREE.PlaneGeometry(1.7, 1.05),
          La('#fff', { map: S }),
          p.x,
          p.y + 1.75,
          p.z,
          -p.h - Math.PI / 2,
        );
        W(
          new THREE.PlaneGeometry(1.7, 1.05),
          La('#8d9296'),
          p.x,
          p.y + 1.75,
          p.z,
          -p.h + Math.PI / 2,
        );
        W(box(0.07, 1.3, 0.07), gm, p.x, p.y + 0.6, p.z);
      }
    };

    for (const v of [50, 100, 150, 201, 300, 402, 500]) {
      if (v < this.dist) {
        sign(v, String(v));
      }
    }

    const arch = (v, t, bg) => {
      const p = T.at(v);
      const y = p.y;
      const A = new THREE.Group();

      const b = tex(1024, 96, x => {
        x.fillStyle = bg;
        x.fillRect(0, 0, 1024, 96);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 74px ' + FONT;
        x.fillText(t, 512, 74);
      });

      const pm = La('#1b1b1b');

      for (const e of [-1, 1]) {
        const m = new THREE.Mesh(box(0.35, 5, 0.35), pm);
        m.position.set(0, 2.5, e * Pa);
        m.castShadow = true;
        A.add(m);
      }

      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(Pa * 2 + 0.4, st ? 0.79 : 1.35),
        La('#fff', { map: b, side: THREE.DoubleSide }),
      );

      m.position.y = 4.75;
      m.rotation.y = -Math.PI / 2;
      A.add(m);
      A.position.set(p.x, y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
    };

    if (K.pas && this.dist === 605) {
      const { p, y } = K.pas;

      const b = tex(1024, 112, x => {
        x.fillStyle = '#d3151d';
        x.fillRect(0, 0, 1024, 112);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 84px ' + FONT;
        x.fillText('ARRIVO  605 m', 512, 86);
      });

      const m = W(
        new THREE.PlaneGeometry(9.6, 1.05),
        La('#fff', { map: b, side: THREE.DoubleSide }),
        p.x - Math.cos(p.h) * 1.13,
        y + 0.42,
        p.z - Math.sin(p.h) * 1.13,
        -p.h - Math.PI / 2,
      );

      m.receiveShadow = false;
    } else {
      arch(this.dist, 'ARRIVO  ' + this.dist + ' m', '#d3151d');
    }

    // in tre il semaforo sta su un portale, una fila di luci sopra ogni corsia, e le corsie sono
    // segnate in giallo
    if (this.a3) {
      const p = T.at(9);
      const A = new THREE.Group();
      const bk = La('#17181a');

      const pz = (x, y, z, a, b, c) => {
        const m = new THREE.Mesh(box(a, b, c), bk);
        m.position.set(x, y, z);
        m.castShadow = true;
        A.add(m);
      };

      this.lamps = [];
      const cl = ['#ffb000', '#ffb000', '#ffb000', '#20e060', '#ff2010'];

      for (const e of [-1, 1]) {
        pz(0, 1.8, e * Pa, 0.2, 3.6, 0.2);
      }

      pz(0, 3.55, 0, 0.2, 0.2, Pa * 2 + 0.2);

      for (const l of [-this.cor, 0, this.cor]) {
        pz(-0.02, 3.2, l, 0.16, 0.36, 1.62);

        for (let i = 0; i < 5; i++) {
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.115, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#222' }),
          );

          m.position.set(-0.1, 3.2, l + (i - 2) * 0.31);
          A.add(m);
          this.lamps.push([m, cl[i], i, l > 0 ? 1 : -1]);
        }
      }

      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
      const gi = La('#f2c21a', { side: THREE.DoubleSide });

      for (const l of [-this.inv, this.inv]) {
        strip(l - 0.05, l + 0.05, 0.018, gi, 1, 0, this.dist);
      }
    } else {
      const p = T.at(9);
      const A = new THREE.Group();
      const bk = La('#17181a');
      const po = new THREE.Mesh(box(0.12, 2.5, 0.12), bk);
      po.position.y = 1.25;
      A.add(po);
      const bd = new THREE.Mesh(box(0.16, 1.75, 0.62), bk);
      bd.position.y = 1.65;
      A.add(bd);
      this.lamps = [];
      const cl = ['#ffb000', '#ffb000', '#ffb000', '#20e060', '#ff2010'];

      for (let i = 0; i < 5; i++) {
        for (const e of [-1, 1]) {
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.105, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#222' }),
          );

          m.position.set(-0.09, 2.33 - i * 0.34, e * 0.16);
          A.add(m);
          this.lamps.push([m, cl[i], i, e]);
        }
      }

      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
    }

    this.gente(K, K.posti(q ? 260 : 120));

    for (const v of [-34, Math.min(this.dist + 330, this.def.fine || 1e9)]) {
      for (let d = st ? -1.85 : -4.6; d < (st ? 2 : 5); d += 1.85) {
        const p = T.at(v, d);
        W(
          box(0.3, 0.8, 1.6),
          La(Math.round((d + (st ? 1.85 : 4.6)) / 1.85) % 2 ? '#d3151d' : '#f1f1ee'),
          p.x,
          p.y + 0.4,
          p.z,
          -p.h,
        );
      }
    }
  }

  light() {
    const t = this.t;

    const on = i =>
      i < 3
        ? t >= -1.5 + i * 0.5 && t < 0 && !this.foul
        : i === 3
          ? t >= 0 && t < 4 && !this.foul
          : 0;

    for (const [m, c, i, e] of this.lamps) {
      const o = e > 0 && this.foul ? i === 4 : e < 0 && this.foul ? i === 3 && t > -1.5 : on(i);
      m.material.color.set(o ? c : '#26282b');

      if (o && this.eff) {
        m.material.color.multiplyScalar(5);
      }
    }
  }

  acc(v, s) {
    return -(0.18 + G * this.T.grade(s));
  }

  start(scooter) {
    if (scooter.rt == null && scooter.s > 0.3) {
      scooter.rt = Math.max(0, this.t);
      scooter.t0 = this.t;
    }
  }

  mark(scooter, spazioPrima) {
    for (const distanza of [150, 201, 402, this.dist]) {
      if (
        distanza <= this.dist &&
        spazioPrima < distanza &&
        scooter.s >= distanza &&
        !scooter.split[distanza]
      ) {
        const frazione = (distanza - spazioPrima) / Math.max(1e-6, scooter.s - spazioPrima);
        scooter.split[distanza] = this.t - this.step * (1 - frazione) - (scooter.t0 ?? 0);

        if (distanza === this.dist) {
          scooter.done = true;
          scooter.total = scooter.split[distanza];
          scooter.tot = scooter.total + (scooter.rt || 0);
          scooter.vf = scooter.v * 3.6;
        } else if (scooter === this.P) {
          this.msg(distN(distanza) + ': ' + fmt(scooter.split[distanza]).slice(0, -1) + ' s');
        }
      }
    }
  }

  player(dt, I) {
    const P = this.P;
    const c = this.c;
    const T = this.T;
    const cu = this.def.curve;
    const fr = this.def.frena;
    const as = cu && P.done ? 0 : this.assist;
    let thr = P.rotto ? 0 : I.thr;
    let brk = I.brk;

    if (P.down > 0) {
      P.down -= dt;
      P.v = Math.max(0, P.v - 9 * dt);
      P.s += P.v * dt;
      P.thr = 0;
      P.rpm = 1900;
      P.att = 0;

      if (P.down <= 0 && !P.lost) {
        P.inv = 2;
      }

      this.put(P);
      return;
    }

    P.inv = Math.max(0, P.inv - dt);

    if (P.done || P.s > this.dist + 40) {
      thr = 0;

      if (as < 2 || P.s > this.dist + (fr ? 20 : 230)) {
        brk = Math.max(brk, P.v > 1 ? fr || 0.45 : 0.8);
      }
    }

    // curve vere: con tutti gli aiuti si chiude il gas da solo, altrimenti si avvisa per tempo
    this.cv = 0;

    if (cu && !P.done && !this.boss && P.v > 12) {
      const m = c.grip * 0.9 * this.met.grip * P.va.g * G * 0.95;
      const L = T.lim(m * (as === 0 ? 0.93 : 1), Math.min(c.brake * 9.6, m) * 0.7);
      const v = L(P.s);

      if (as === 0) {
        if (P.v > v) {
          thr = 0;
          brk = Math.max(brk, clamp((P.v - v) * 0.35, 0, 0.8));
        } else if (P.v > v - 1.2) {
          thr = Math.min(thr, 0.35);
        }
      }

      if (as === 0 ? P.v > v - 1.2 : P.v > Math.min(v, L(P.s + P.v * 0.3), L(P.s + P.v * 0.6))) {
        this.cv = 1;
      }
    }

    P.thr += clamp(thr - P.thr, -dt * 9, dt * 7);
    P.brk += clamp(brk - P.brk, -dt * 14, dt * 9);
    thr = P.thr;
    brk = P.brk;
    const held = (brk > 0.45 && P.v < 0.4) || (this.boss && this.t < 0);
    const gr = T.grade(P.s);
    const mu = c.grip * 0.9 * this.met.grip * P.va.g;
    const su = P.pitch > 0.02;
    // peso del pilota: graduale, da tutto indietro (-1) a tutto avanti (+1)
    P.peso += clamp(clamp(I.peso || 0, -1, 1) - P.peso, -dt * 3.5, dt * 3.5);
    const tk = thr > 0.8 && P.v > 12 && brk < 0.1 && !su && P.peso > -0.3 ? 1 : 0;
    P.tuck += (tk - P.tuck) * Math.min(1, dt * 4);
    // con l'anteriore alzato frena solo la ruota dietro
    suStrada(
      c,
      P,
      {
        thr,
        fermo: held,
        fre: su ? brk * 8 : brk * Math.min(c.brake * 9.6, mu * G * 0.95),
        peso: P.peso,
        aiuto: as,
        pow: P.pow * (P.duro ?? 1),
      },
      this.met,
      gr,
      P.v > 1 ? this.soffia(P) : 0,
      dt,
      P.va.g,
    );

    if (P.v > this.lm.v && !P.done && !P.lost && !this.boss) {
      P.lost = 1;
      P.v = 0;
      this.foul = 1;
      this.why = 'Valori non validi';
      this.msg('Valori non validi!', 'bad');
    }

    if (P.bot) {
      this.fx.hit = 1;
      P.bot = 0;
    }

    P.mus = P.pitch > 0 ? 0 : clamp(-brk * 0.06 * Math.min(1, P.v / 4), -0.08, 0);

    if (this.boss && P.pitch > 0.7) {
      P.pitch = 0.7;
      P.wv = Math.min(0, P.wv);
    }

    if (P.pitch > 1.15) {
      if (!P.done) {
        P.lost = 1;
      }

      this.fall('Ribaltato!');
    }

    if (P.cal > 150 && !P.cotta) {
      P.cotta = 1;
      this.msg('Frizione cotta: slitta e perde presa', 'bad');
    }

    // traiettoria: la strada curva appena, senza aiuti va seguita a mano
    // sulle curve vere, oltre il limite la gomma non gira più di così: si allarga e girare il
    // manubrio non serve
    const k = T.curv(P.s);
    const fuo = cu && !this.boss && !P.done && P.v * P.v * Math.abs(k) > mu * G * 0.95;
    const st = fuo && I.steer * k > 0 ? 0 : I.steer;
    P.psi +=
      (st * (su ? 0.16 : 0.55 / (1 + P.v * 0.035) + (cu ? Math.abs(k) * P.v * 1.1 : 0)) -
        k * P.v * (as === 0 || this.boss ? 0 : as === 1 ? 0.35 : 1)) *
      dt;

    {
      const ay = P.v * P.v * k;
      const lim = mu * G * 0.95;

      if (Math.abs(ay) > lim && !this.boss && !(cu && P.done)) {
        P.psi -= ((Math.sign(k) * (Math.abs(ay) - lim)) / P.v) * dt;
        P.slide = 0.12;
      } else {
        P.slide = 0;
      }
    }

    if (as && P.v > 4 && !this.boss) {
      P.psi +=
        this.met.tr *
        (as === 1 ? 0.35 : 0.6) *
        0.0045 *
        (1 + 0.6 * Math.sin(this.t * 0.9 + P.va.h)) *
        Math.min(1, P.v / 25) *
        dt;
    }

    P.psi *= 1 - Math.min(1, dt * (fuo ? 0.3 : st ? 1.2 : as === 0 ? 4 : as === 1 ? 2.2 : 0.5));

    if (as === 0 && !st) {
      P.psi += clamp((this.cor - P.d) * 0.02, -0.03, 0.03) * dt * 4;
    }

    P.psi = clamp(P.psi, -0.3, 0.3);
    P.lean +=
      (clamp(st * (su ? 0.16 : 0.28) * Math.min(1, P.v / 9), -0.4, 0.4) - P.lean) *
      Math.min(1, dt * 7);
    P.st = su ? 0 : st * 0.05;
    const ps = P.s;
    P.s += P.v * Math.cos(P.psi) * dt;
    P.d += P.v * Math.sin(P.psi) * dt;

    if (P.d > T.bor) {
      P.d = T.bor;

      if (P.psi * P.v > 3.2 && !this.boss) {
        this.fall('Caduta!');
      } else {
        P.psi = -Math.abs(P.psi) * 0.35;

        if (!this.boss) {
          P.v *= 0.985;
        }

        this.fx.hit = 1;
      }
    } else if (P.d < this.inv && this.boss && this.R) {
      P.d = this.inv;
      P.psi = Math.abs(P.psi) * 0.3;
    } else if (P.d < this.inv && !P.done && !P.lost && this.R) {
      P.lost = 1;
      this.why = 'Invasione di corsia';
      this.msg('Invasione di corsia!', 'bad');
    }

    if (P.d < -T.bor) {
      P.d = -T.bor;
      P.psi = Math.abs(P.psi) * 0.3;
    }

    if (
      !P.inv &&
      !this.boss &&
      this.riv.some(b => !b.remote && Math.abs(P.s - b.s) < 1.5 && Math.abs(P.d - b.d) < 0.65)
    ) {
      this.fall('Contatto!');
    }

    const tt = 48 + (c.heat + (this.met.temp - this.def.temp) * 0.35 - 48) * (0.45 + 0.6 * thr) + 3;
    P.temp += ((tt - P.temp) * dt) / 16;
    sforzo(P, c, dt, this);

    if (P.rotto && !P.lost) {
      P.lost = 1;
      this.why = 'Motore rotto';
    }

    if (this.t < 0 && P.s > 0.3 && !this.foul) {
      this.foul = 1;
      P.lost = 1;
      this.why = 'Partenza anticipata';
      this.msg('Partenza anticipata!', 'bad');
      Snd.beep(190, 0.7);
    }

    this.vm = Math.max(this.vm || 0, P.v * 3.6);
    this.start(P);
    this.put(P);

    if (!P.done) {
      this.mark(P, ps);

      if (P.done && !this.boss && P.total < this.lm.t) {
        P.lost = 1;
        this.foul = 1;
        this.why = 'Valori non validi';
        this.msg('Valori non validi!', 'bad');
      }
    }
  }

  fall(t) {
    const P = this.P;

    if (P.crash(P.lean < 0 ? -1 : 1)) {
      if (!P.done) {
        P.lost = 1;
        this.why = this.why || t;
      }

      this.fx.crash = 1;
      P.pitch = 0;
      P.wv = 0;
      P.mus = 0;
      this.msg(t, 'bad');
    }
  }

  // online: ognuno si vede nella corsia destra. Conta reazione + tempo misurati sul proprio
  // dispositivo, così il ritardo di rete non toglie nulla
  packet() {
    const pilota = this.P;
    const arrotonda = (x, scala) => Math.round(x * scala) / scala;
    const esito =
      pilota.done && !pilota.lost
        ? arrotonda(pilota.tot, 1e3)
        : pilota.lost || this.ended || this.gone
          ? -1
          : 0;

    const messaggio = {
      rr: this.rid,
      t: arrotonda(this.t, 1e3),
      s: arrotonda(pilota.s, 100),
      v: arrotonda(pilota.v, 100),
      d: arrotonda(pilota.d, 100),
      l: arrotonda(pilota.lean, 100),
      q: arrotonda(pilota.pitch + (pilota.mus || 0), 100),
      g: pilota.thr > 0.1 ? 1 : 0,
      gi: Math.round(pilota.rpm / 10) * 10,
      cp: arrotonda(pilota.peso, 10),
      dn: pilota.down > 0 ? 1 : 0,
      f: esito,
    };

    if (esito > 0) {
      Object.assign(messaggio, {
        rt: arrotonda(pilota.rt || 0, 1e3),
        et: arrotonda(pilota.total, 1e3),
        vf: arrotonda(pilota.vf, 10),
        sp: [150, 201, 402, 1000].map(distanza => arrotonda(pilota.split[distanza] || 0, 1e3)),
      });
    }

    if (esito < 0) {
      messaggio.w = Math.max(0, MOTIVI_STOP.indexOf(this.why));
    }

    return messaggio;
  }

  feed(messaggio, rivale = this.R) {
    const numero = (campo, minimo, massimo) =>
      clamp(Number.isFinite(messaggio[campo]) ? messaggio[campo] : 0, minimo, massimo);

    if (messaggio.rr !== this.rid) {
      return;
    }

    rivale.ready = 1;
    const limite = rivale.boss
      ? null
      : Guardia.limiteAvversario(messaggio, this.rid, this.def, this.dist);

    const stato = {
      t: numero('t', -9, 900),
      s: numero('s', 0, 4500),
      v: numero('v', 0, rivale.boss ? 110 : limite?.v || 0),
      d: numero('d', -6, 6),
      l: numero('l', -1, 1),
      q: numero('q', -0.2, 1.2),
      g: messaggio.g ? 1 : 0,
      gi: Number.isFinite(messaggio.gi) ? clamp(messaggio.gi, 0, 20000) : null,
      cp: numero('cp', -1, 1),
      dn: messaggio.dn ? 1 : 0,
    };

    const storia = rivale.L;

    if (!storia.length || stato.t > storia.at(-1).t) {
      storia.push(stato);

      if (storia.length > 60) {
        storia.shift();
      }
    }

    const esito = numero('f', -1, 900);

    if (
      esito < 0 ||
      (esito > 0 &&
        !rivale.boss &&
        !Guardia.risultatoValido(messaggio, { rid: this.rid, st: this.def.id, ds: this.dist }))
    ) {
      rivale.out = 1;
    } else if (esito > 0 && !rivale.done) {
      const parziali = Array.isArray(messaggio.sp) ? messaggio.sp : [];
      rivale.done = true;
      rivale.tot = esito;
      rivale.rt = numero('rt', 0, 20);
      rivale.total = numero('et', 0, 900);
      rivale.vf = numero('vf', 0, 400);
      [150, 201, 402, 1000].forEach((distanza, indice) => {
        if (parziali[indice] > 0 && parziali[indice] < 900) {
          rivale.split[distanza] = +parziali[indice];
        }
      });
    }
  }

  remote(dt, rivale) {
    const storia = rivale.L;

    if (rivale.gone) {
      rivale.sc.root.visible = false;
      return;
    }

    if (!storia.length) {
      return;
    }

    const ultimo = storia.at(-1);
    const adesso = this.t;
    let stato = ultimo;
    let spazio;

    if (adesso >= ultimo.t) {
      spazio = ultimo.s + ultimo.v * Math.min(adesso - ultimo.t, 0.8);
    } else {
      let i = storia.length - 1;

      while (i > 0 && storia[i - 1].t > adesso) {
        i--;
      }

      const prima = storia[Math.max(0, i - 1)];
      const dopo = storia[i];
      const frazione = dopo.t > prima.t ? clamp((adesso - prima.t) / (dopo.t - prima.t), 0, 1) : 0;
      spazio = lerp(prima.s, dopo.s, frazione);
      stato = dopo;
    }

    const morbido = Math.min(1, dt * 9);
    rivale.v += (stato.v - rivale.v) * morbido;
    rivale.s +=
      (spazio - rivale.s) * Math.min(1, dt * 7) +
      (stato.v > 0.3 && adesso - ultimo.t < 0.8 ? rivale.v * dt * (1 - Math.min(1, dt * 7)) : 0);

    {
      const alCentro = rivale.cs === 0;
      rivale.d += ((alCentro ? clamp(stato.d - this.cor, -1, 1) : -stato.d) - rivale.d) * morbido;
      rivale.lean += ((alCentro ? stato.l : -stato.l) - rivale.lean) * morbido;
    }

    rivale.pitch += (stato.q - rivale.pitch) * morbido;
    rivale.thr = stato.g;
    rivale.peso = (rivale.peso || 0) + (stato.cp - (rivale.peso || 0)) * morbido;
    rivale.tuck += ((stato.g && rivale.v > 12 ? 1 : 0) - rivale.tuck) * Math.min(1, dt * 4);

    if (stato.dn && !(rivale.down > 0) && !rivale.fell) {
      rivale.fell = 1;
      rivale.crash(1);
    }

    if (rivale.down > 0) {
      rivale.down = stato.dn ? Math.max(0.05, rivale.down - dt) : 0;
    }

    if (stato.gi != null) {
      rivale.rpm += (stato.gi - rivale.rpm) * Math.min(1, dt * 16);
    } else {
      rivale.rpm =
        rivale.cc >= 300
          ? adesso < 0.1
            ? stato.g
              ? 4200
              : 1500
            : clamp(5400 + rivale.v * 45, 1800, 9200) * (stato.g ? 1 : 0.6)
          : adesso < 0.1
            ? stato.g
              ? 7200
              : 1900
            : clamp(8200 + rivale.v * 110, 2500, 13800) * (stato.g ? 1 : 0.6);
    }

    this.put(rivale);
  }

  rival(dt, rivale) {
    if (rivale.remote) {
      return this.remote(dt, rivale);
    }

    const pilota = this.P;

    if (rivale.rap == null) {
      rivale.va = rivale.va || { p: 1, g: 1, f: 0, h: 0 };
      inizio(rivale.c, rivale);
      rivale.rpm = 1900;
      rivale.bo = 0;
    }

    const spazioPrima = rivale.s;
    const partito = this.t >= rivale.react;

    if (rivale.s > this.dist + 30) {
      rivale.thr = 0;
    } else {
      rivale.thr = partito ? 1 : this.t > -1.2 ? 1 : 0.35 + 0.3 * Math.sin(this.t * 9);
    }

    const velocitaPrima = rivale.v;
    this.corri(rivale, dt, !partito);

    if (rivale.s > this.dist + 30) {
      rivale.v = Math.max(0, rivale.v - (this.def.frena ? 7 : 3.4) * dt);
    }

    if (this.boss && !pilota.done) {
      const eccesso =
        rivale.s - pilota.s - lerp(3, -rivale.mb, clamp(pilota.s / (this.dist * 0.75), 0, 1));

      if (eccesso > -4) {
        rivale.v = Math.max(
          0,
          Math.min(rivale.v, Math.max(pilota.v - eccesso * 0.6, velocitaPrima - 7 * dt)),
        );
      }
    }

    rivale.s += rivale.v * dt;

    if (this.boss && !pilota.done && rivale.s > this.dist - rivale.mb * 0.7) {
      rivale.s = this.dist - rivale.mb * 0.7;
      rivale.v = Math.min(rivale.v, pilota.v);
    }

    rivale.tuck +=
      ((rivale.thr && rivale.v > 12 && rivale.pitch <= 0 ? 1 : 0) - rivale.tuck) *
      Math.min(1, dt * 4);
    this.start(rivale);
    this.put(rivale);

    if (!rivale.done) {
      this.mark(rivale, spazioPrima);
    }
  }

  corri(b, dt, fermo = false) {
    let thr = b.thr;
    const L =
      this.def.curve && !this.boss && (b.lcu ||= limiteInCurva(this.T, b.c, this.met, b.va.g));
    const vl = L ? L(b.s) : 1e9;

    if (b.v > vl - 0.3) {
      b.thr = thr = 0;
    }

    suStrada(
      b.c,
      b,
      { thr, fermo, aiuto: 0, lim: b.lim, pow: b.k * b.va.p * this.met.dens },
      this.met,
      this.T.grade(b.s),
      b.v > 1 ? this.soffia(b) : 0,
      dt,
      b.va.g,
    );

    if (b.v > vl) {
      b.v = Math.max(vl, b.v - 8 * dt);
    }
  }

  soffia(b) {
    const w = vento(this.met, b.va, this.t);

    if (!b.done) {
      b.wa += w;
      b.wn++;
    }

    return w;
  }

  tick(dt) {
    this.step = dt;

    if (
      this.net &&
      (this.wb = this.riv.find(rivale => !rivale.ready && !rivale.gone)) &&
      (this.w0 = (this.w0 || 0) + dt) < 20
    ) {
      this.wt = 1;
      return;
    }

    this.wt = 0;
    const tempoPrima = this.t;
    this.t += dt;

    for (let i = 0; i < 3; i++) {
      if (tempoPrima < -1.5 + i * 0.5 && this.t >= -1.5 + i * 0.5 && !this.foul) {
        Snd.beep(520, 0.12);
      }
    }

    if (tempoPrima < 0 && this.t >= 0 && !this.foul) {
      Snd.beep(1040, 0.45);
    }

    this.player(dt, this.test ? this.auto() : Input.read());

    for (const rivale of this.riv) {
      this.rival(dt, rivale);
    }

    if (this.fx.crash) {
      Snd.thud(1.3);
    } else if (this.fx.hit && !(this.hT > this.t)) {
      Snd.thud(0.4);
      this.hT = this.t + 0.4;
    }

    this.regia?.passo(dt);
    this.fx = {};
    const pilota = this.P;
    const rivalePrincipale = this.R;
    const atteso = this.t > this.tmax ? null : this.manca()[0];
    const esitoNoto = !atteso;

    if (pilota.done && !pilota.said && !pilota.lost && !esitoNoto && !pilota.att) {
      pilota.att = 1;
      this.msg('Traguardo! Aspetto ' + atteso.info.name, 'good');
    }

    if (pilota.done && !pilota.said && esitoNoto) {
      pilota.said = 1;
      const davanti = this.davanti();
      const vittoria = !pilota.lost && !davanti.length;
      this.msg(
        pilota.lost
          ? this.why
          : rivalePrincipale
            ? vittoria
              ? 'Hai vinto!'
              : this.a3
                ? davanti.length + 1 + '° posto, vince ' + davanti[0].info.name
                : 'Battuto da ' + davanti[0].info.name
            : 'Traguardo!',
        vittoria ? 'good' : 'bad',
      );
    }

    if (
      !this.endT &&
      (pilota.done ||
        (pilota.lost &&
          (pilota.down > 0 || this.foul || pilota.done || pilota.rotto) &&
          this.t > 2) ||
        (pilota.s < 1 && this.t > 70) ||
        this.t > this.tmax + 10)
    ) {
      this.endT = this.t + (pilota.done ? (this.regia?.c && !this.net ? 3.8 : 2.4) : 2.6);
    }

    if (this.endT && this.t > this.endT && !this.ended) {
      this.ended = true;
      document.body.classList.remove('cine', 'arrivo');
      this.finish();
    }
  }

  // rivali online di cui non si sa ancora l'esito; rivali arrivati davanti a me, dal più veloce
  manca() {
    return this.riv.filter(rivale => rivale.remote && !rivale.done && !rivale.out && !rivale.gone);
  }

  davanti() {
    const pilota = this.P;
    return this.riv
      .filter(
        rivale =>
          rivale.done &&
          !(rivale.remote && rivale.boss !== this.boss ? this.boss : pilota.tot < rivale.tot),
      )
      .sort(
        (primo, secondo) =>
          (secondo.boss ? 1 : 0) - (primo.boss ? 1 : 0) || primo.tot - secondo.tot,
      );
  }

  auto() {
    const t = this.t;
    const P = this.P;
    return {
      steer: clamp(
        (this.cor - P.d) * 0.4 -
          P.psi * 6 +
          (this.def.curve
            ? (this.T.curv(P.s) *
                P.v *
                (P.done || !this.assist ? 0 : this.assist === 1 ? 0.35 : 1)) /
              (0.55 / (1 + P.v * 0.035) + Math.abs(this.T.curv(P.s)) * P.v * 1.1)
            : this.T.curv(P.s) * P.v * 2),
        -1,
        1,
      ),
      peso: this.pw || 0,
      thr: clamp(
        1 - (P.pitch - 0.1) * (this.assist ? 4 : 0) - Math.max(0, P.wv) * (this.assist ? 1.2 : 0),
        0,
        1,
      ),
      brk: t < 0.2 && !P.done ? 1 : 0,
    };
  }

  // tempo, record e punta: una volta sola, anche se si esce o parte il turno dopo prima dei
  // risultati
  segna() {
    if (this.sg) {
      return this.rec;
    }

    this.sg = 1;
    const pilota = this.P;

    if (this.why === 'Valori non validi' || (pilota.done && pilota.total < this.lm.t)) {
      return (this.rec = false);
    }

    let nuovoRecord = false;

    if (pilota.done && !pilota.lost && (!this.record || pilota.total < this.record)) {
      salvataggio.drag = { ...salvataggio.drag, [this.key]: pilota.total };
      nuovoRecord = true;
    }

    if (pilota.done && !pilota.lost && pilota.total > 0) {
      this.posto = registraTempo(this.def.id, this.dist, {
        t: +pilota.total.toFixed(3),
        cc: voce(),
        m: salvataggio.mount.m,
        n: salvataggio.garage[salvataggio.sc].n || '',
        cv: +this.c.P.toFixed(1),
        v: Math.round(pilota.vf || 0),
        d: Date.now(),
      });
    }

    if ((this.vm || 0) > (salvataggio.punta?.v || 0)) {
      salvataggio.punta = {
        v: +this.vm.toFixed(1),
        n: nomeScooter(salvataggio.garage[salvataggio.sc]),
        st: this.def.breve,
      };
    }

    salva();
    return (this.rec = nuovoRecord);
  }

  finish() {
    const pilota = this.P;
    const nuovoRecord = this.segna();

    for (const rivale of this.riv) {
      if (!rivale.done && !rivale.remote) {
        let secondi = this.t;
        rivale.thr = 1;

        while (rivale.s < this.dist && secondi < 900) {
          this.corri(rivale, 0.01);
          rivale.s += rivale.v * 0.01;
          secondi += 0.01;
        }

        rivale.total = secondi - (rivale.t0 ?? secondi);
        rivale.vf = rivale.v * 3.6;
        rivale.tot = rivale.total + (rivale.rt || rivale.react);
      }
    }

    const migliore = this.riv
      .slice()
      .sort((primo, secondo) => (primo.tot || 1e9) - (secondo.tot || 1e9))[0];
    const rivali = this.riv;
    const arrivato = !pilota.lost && pilota.done;

    const posizione = arrivato
      ? 1 +
        rivali.filter(rivale => (!rivale.remote || rivale.done) && rivale.tot <= pilota.tot).length
      : rivali.length + 1;

    this.onEnd({
      vittoria: arrivato && posizione === 1,
      posizione,
      rivali,
      motivo: pilota.lost ? this.why : '',
      giocatore: pilota,
      rivale: migliore,
      record: nuovoRecord,
      rt: pilota.rt,
      et: pilota.done && !pilota.lost ? pilota.total : 0,
      vf: pilota.vf,
      split: pilota.split,
    });
  }

  rank() {
    return this.bikes;
  }

  frame(dt) {
    const reg = this.regia;

    if (!this.paused && !reg?.intro(dt)) {
      this.ac = (this.ac || 0) + Math.min(dt, 0.1);

      while (this.ac > 1 / 120) {
        this.tick(1 / 120);
        this.ac -= 1 / 120;
      }
    }

    const P = this.P;
    const T = this.T;
    const c = GFX.cam;
    this.light();

    for (const b of this.bikes) {
      const l = b.lean;

      if (!(b.down > 0)) {
        b.lean += Math.atan((b.v * b.v * T.curv(b.s)) / G) * 0.95;
      }

      b.sync(this.paused ? 0 : dt);
      b.lean = l;
      const r = b.sc.root;
      r.position.y = b.y;
      r.rotation.z = Math.atan(T.grade(b.s));
    }

    c.clearViewOffset();

    if (innerWidth < innerHeight) {
      c.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.13, innerWidth, innerHeight);
    }

    const gr = T.grade(P.s);
    const h = P.h;
    const cs = Math.cos(h);
    const sn = Math.sin(h);

    if (!reg?.camera(c, dt, this.paused)) {
      let fov = 58 + Math.min(24, P.v * 0.6);
      c.up.set(0, 1, 0);

      if (this.cm === 1 && P.down <= 0) {
        if (P.sc.rider) {
          P.sc.rider.visible = false;
        }

        c.position.set(
          P.x - cs * 0.36,
          P.y + 1.43 - P.tuck * 0.05 + P.pitch * 0.4,
          P.z - sn * 0.36,
        );
        c.lookAt(P.x + cs * 10, P.y + gr * 10 - 0.35 + P.pitch * 5, P.z + sn * 10);
        fov += 10;
      } else {
        if (P.sc.rider) {
          P.sc.rider.visible = true;
        }

        this.camH += angD(P.h, this.camH) * Math.min(1, dt * 6);
        const v = this.R && innerWidth < innerHeight ? 2.6 : 0;
        const D = (this.cm === 2 ? 6.4 : 3.9) + v * 1.35;
        const H = (this.cm === 2 ? 2.5 : 1.7) + v * 0.35;
        const a = this.camH;
        const X = P.x + Math.sin(a) * v;
        const Z = P.z - Math.cos(a) * v;
        c.position.set(X - Math.cos(a) * D, P.y - gr * D + H, Z - Math.sin(a) * D);
        c.lookAt(X + Math.cos(a) * 4, P.y + gr * 4 + 0.95, Z + Math.sin(a) * 4);
      }

      if (innerWidth < innerHeight) {
        fov += 14;
      }

      this.fov = this.fov ? this.fov + (fov - this.fov) * Math.min(1, dt * 4) : fov;
    }

    c.fov = this.fov;
    const f0 = c.far;
    c.far = 2600;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    const p = c.position;
    const F = this.farK;
    this.dome.position.copy(p);
    this.farM.position.set(p.x * (1 - F), p.y * (1 - F), p.z * (1 - F));

    if (this.omb) {
      for (const b of this.bikes) {
        b.cont.agg();
        b.fari?.agg();
      }

      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q, this.omb.tutti);
      }

      this.omb.prima(P, this.riv);
    } else {
      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q);
      }

      this.sun.position.set(P.x + this.sunV.x * 90, P.y + this.sunV.y * 90, P.z + this.sunV.z * 90);
      this.sun.target.position.set(P.x + cs * 9, P.y, P.z + sn * 9);
    }

    GFX.disegna(
      this.scene,
      c,
      this.eff,
      this.eff && {
        v: reg?.c ? 0 : P.v * 3.6,
        fuga: _fu.set(P.x + cs * 240, P.y + gr * 240 + 1, P.z + sn * 240),
        io: _io.set(P.x, P.y + 0.85, P.z),
      },
    );

    if (this.omb) {
      this.omb.dopo();
    }

    c.far = f0;

    if (this.paused || this.ended) {
      Snd.silence();
    } else {
      Snd.frame(P, this.bikes, c);
    }

    this.hud();
  }

  hud() {
    if (((this.n = (this.n || 0) + 1), this.n % 3)) {
      return;
    }

    const pilota = this.P;
    const rivale = this.R;
    const elemento = HUD.el;

    const scrivi = (i, testo) => {
      const nodo = elemento(i);

      if (nodo.textContent !== testo) {
        nodo.textContent = testo;
      }
    };

    scrivi('spd', String(Math.round(pilota.v * 3.6)));
    scrivi('rpmn', (Math.round(pilota.rpm / 100) / 10).toFixed(1).replace('.', ','));
    const ledAccesi = clamp((pilota.rpm / 1000 - (this.c.t4 ? 2 : 6)) / 9, 0, 1) * 28;
    HUD.leds.forEach((led, i) => led.classList.toggle('on', i < ledAccesi));
    scrivi(
      'tmp',
      Math.round(pilota.temp) +
        ' °C' +
        (this.c.tur ? ' · ' + (pilota.bo || 0).toFixed(1).replace('.', ',') + ' bar' : ''),
    );
    const pendenza = this.T.grade(pilota.s) * 100;
    scrivi('posn', Math.max(0, Math.ceil(this.dist - pilota.s)) + ' m');
    scrivi('posd', '');
    scrivi(
      'lapn',
      'Pendenza ' + (pendenza > 0 ? '+' : '') + pendenza.toFixed(1).replace('.', ',') + '%',
    );
    scrivi(
      'cur',
      pilota.done
        ? fmt(pilota.total)
        : pilota.t0 != null && this.t > pilota.t0
          ? fmt(this.t - pilota.t0).slice(0, -1)
          : '0,00',
    );
    scrivi('lst', pilota.split[150] ? fmt(pilota.split[150]) : '–');
    scrivi('bst', fmt(salvataggio.drag?.[this.key]));
    scrivi(
      'warn',
      this.wt
        ? 'Aspetto ' + (this.wb || rivale).info.name + '…'
        : this.foul
          ? ''
          : this.t < -1.6
            ? 'Freno e gas insieme'
            : this.t < 0 && !this.foul
              ? 'Aspetta il verde…'
              : pilota.pitch > (this.assist === 2 ? 0.28 : 0.3) && !this.boss
                ? pilota.pitch > equilibrio(this.c, pilota.peso) - 0.09
                  ? 'Chiudi il gas e tocca il freno!'
                  : 'Si impenna: molla il gas!'
                : this.cv
                  ? this.assist === 0
                    ? 'Curva: rallento'
                    : 'Curva: chiudi il gas!'
                  : '',
    );

    const distacchi = rivale
      ? `` +
        this.riv
          .filter(rivale => !rivale.gone || !this.a3)
          .sort((primo, secondo) => secondo.s - primo.s)
          .map(
            rivale =>
              `<li><span>${esc(rivale.info.name.split(' ').pop())}</span><em>` +
              (metri =>
                (metri >= 0 ? '+' : '−') + Math.abs(metri).toFixed(1).replace('.', ',') + ' m')(
                rivale.s - pilota.s,
              ) +
              `</em></li>`,
          )
          .join('') +
        (pilota.rt != null
          ? `<li class="me"><span>Reazione</span><em>` +
            `${pilota.rt.toFixed(3).replace('.', ',')}</em></li>`
          : '')
      : '';

    if (distacchi !== HUD.lh) {
      elemento('rank').innerHTML = distacchi;
      HUD.lh = distacchi;
    }

    // barra dell'impennata: angolo, zona di equilibrio e oltre
    {
      const barra = elemento('imp');
      const impennata = pilota.pitch > 0.03 && !(pilota.down > 0);

      if (impennata !== this.im) {
        this.im = impennata;
        barra.classList.toggle('on', impennata);
      }

      if (impennata) {
        const percento = x => clamp(((x * 57.3) / 60) * 100, 0, 100);
        const puntoEquilibrio = equilibrio(this.c, pilota.peso);
        barra.style.setProperty('--a', percento(puntoEquilibrio - 0.14) + '%');
        barra.style.setProperty('--b', percento(puntoEquilibrio + 0.02) + '%');
        barra.style.setProperty('--p', percento(pilota.pitch) + '%');
        scrivi('impg', Math.round(pilota.pitch * 57.3) + '°');
      }
    }

    // profilo altimetrico al posto della mappa: fermo su una tela a parte, qui si muovono solo i
    // puntini
    if (this.n % 6) {
      return;
    }

    const ctx = elemento('map').getContext('2d');
    const pianta = this.def.curve && (this.pn ||= this.T.pianta(this.dist));
    const ascissa = pianta
      ? spazio => 14 + (pianta(spazio)[0] / pianta.n) * 272
      : spazio => 14 + (spazio / this.dist) * 272;
    const profilo = this.prf || (this.prf = UI.profilo(this.T, this.dist));
    const base = profilo.lo;
    const altezza = profilo.top;
    const ordinata = pianta
      ? spazio => 100 - (pianta(spazio)[1] / pianta.n) * 272
      : spazio => 176 - ((this.T.Y(spazio) - base) / altezza) * 120;

    if (!this.prc) {
      const sfondo = (this.prc = document.createElement('canvas'));
      sfondo.width = 300;
      sfondo.height = 200;
      const pennello = sfondo.getContext('2d');
      pennello.beginPath();
      pennello.moveTo(ascissa(0), 196);

      for (let spazio = 0; spazio <= this.dist; spazio += this.dist / 40) {
        pennello.lineTo(ascissa(spazio), ordinata(spazio));
      }

      pennello.lineTo(ascissa(this.dist), 196);
      pennello.closePath();

      if (pianta) {
        pennello.beginPath();
        pennello.roundRect?.(0, 40, 300, 120, 12);
      }

      pennello.fillStyle = 'rgba(18,18,18,.6)';
      pennello.fill();
      pennello.beginPath();

      for (let spazio = 0; spazio <= this.dist + 0.1; spazio += this.dist / 40) {
        pennello.lineTo(ascissa(spazio), ordinata(spazio));
      }

      pennello.strokeStyle = '#fff';
      pennello.lineWidth = pianta ? 8 : 5;
      pennello.stroke();
    }

    ctx.clearRect(0, 0, 300, 200);
    ctx.drawImage(this.prc, 0, 0);

    for (const scooter of this.bikes.slice().reverse()) {
      const spazio = clamp(scooter.s, 0, this.dist);
      ctx.beginPath();
      ctx.arc(ascissa(spazio), ordinata(spazio), scooter === pilota ? 9 : 7, 0, 7);
      ctx.fillStyle = scooter === pilota ? '#b9e51e' : '#ff3b12';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#111';
      ctx.stroke();
    }
  }

  dispose() {
    this.regia?.dispose();
    HUD.el('imp').classList.remove('on');

    if (this.P.done && !this.P.lost) {
      this.segna();
    }

    if (this.net && !this.ended) {
      this.gone = 1;
      this.why = this.why || 'Ritirato';
      Net.invia(this, 1e12);
    }

    document.body.classList.remove('drag');
    this.dt.forEach((e, i) => (e.textContent = this.dtx[i]));
    HUD.lh = null;
    Track.prototype.dispose.call({ group: this.g });

    for (const b of this.bikes) {
      b.fari?.dispose();
      b.cont?.dispose();
      b.sc.dispose();
    }

    this.eff?.dispose();

    if (this.omb) {
      this.omb.dispose();
      this.cieloT.dispose();
      this.envT.dispose();
    }

    GFX.r.toneMappingExposure = 1.06;
    GFX.cam.up.set(0, 1, 0);

    for (const m of Object.values(mats())) {
      m.envMapIntensity = 1;
    }

    Snd.silence();
    HUD.stop();

    if (this.sun?.shadow.map) {
      this.sun.shadow.map.dispose();
    }
  }
}

// --- menu e tabellone
Object.assign(UI, {
  meteoDelGiorno() {
    return this.scelteGara.meteo || (this.scelteGara.meteo = giornata(Math.random));
  },

  chiaveRecord(percorso, distanza) {
    return (percorso.id === 'drag' ? '' : percorso.id + '_') + distanza + '_' + voce();
  },

  profilo(tracciato, distanza) {
    let minimo = 1e9;
    let massimo = -1e9;

    for (let spazio = 0; spazio <= distanza; spazio += 10) {
      const altezza = tracciato.Y(spazio);
      minimo = Math.min(minimo, altezza);
      massimo = Math.max(massimo, altezza);
    }

    return { lo: minimo, hi: massimo, top: Math.max(8, massimo - minimo) };
  },

  scelteGara: { strada: 'drag', distanza: 605, modo: 'soldi', turno: 0, puntata: 50 },
  NOMI_TURNI: ['Quarti di finale', 'Semifinale', 'Finale'],
  PREMI_TABELLONE: [200, 350, 700],

  // scelta della strada e della distanza, uguale da soli e online
  strade(online) {
    const scelteGara = this.scelteGara;
    const percorso = strada(scelteGara.strada);
    return (
      `<h3>Strada</h3><div class="sfide">` +
      RETTI.map(voce => {
        const pendenzaMedia = pendenza(voce, voce.dist.at(-1)) * 100;
        return (
          `<button data-a="dst" data-v="${voce.id}" aria-pressed="${voce === percorso}"><b>${voce.name}</b><em>` +
          String(voce.dist.at(-1)).replace(/(\d)(\d{3})$/, '$1.$2') +
          ` m</em><small>${voce.place}. ${voce.alt} m di quota, ` +
          (Math.abs(pendenzaMedia) < 0.15
            ? 'in piano'
            : (pendenzaMedia > 0 ? 'in salita' : 'in discesa') +
              ' al ' +
              Math.abs(pendenzaMedia).toFixed(1).replace('.', ',') +
              '%') +
          `</small></button>`
        );
      }).join('') +
      `</div>` +
      (online
        ? ''
        : `<p>${percorso.d}</p>${this.disegnaProfilo(percorso)}<h3>Oggi sulla strada</h3><p>${meteo(this.meteoDelGiorno())}</p>` +
          `<p class="fine">Vento e aria cambiano a ogni gara.</p>`) +
      `\n    ` +
      `<h3>Distanza</h3>` +
      scelte(
        'ddist',
        percorso.dist.map(metri => [metri, distN(metri)]),
        distPer(percorso, scelteGara.distanza),
      )
    );
  },

  drag() {
    const scelteGara = this.scelteGara;
    const percorso = strada(scelteGara.strada);
    const distanza = distPer(percorso, scelteGara.distanza);
    const livello = scelteGara.livello || salvataggio.diff;
    const record = salvataggio.drag?.[this.chiaveRecord(percorso, distanza)];
    return (
      `<section class="panel">` +
      intestazione('Drag race', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller">${this.strade()}<h3>Formula</h3>` +
      scelte(
        'dmode',
        [
          ['soldi', 'Sfida a soldi'],
          ['tab', 'Tabellone a 8'],
          ['duello', 'Duello'],
          ['tre', 'Gara a tre'],
          ['solo', 'Contro il tempo'],
        ],
        scelteGara.modo,
      ) +
      `${scelteGara.modo === 'soldi' ? this.sfide() : ''}` +
      (scelteGara.modo === 'solo' || scelteGara.modo === 'soldi'
        ? ''
        : `<h3>Avversari, classe ${classe()} cc</h3>` +
          scelte(
            'ddiff',
            Object.entries(DIFF).map(([id, voce]) => [id, voce.name]),
            livello,
          )) +
      `\n    ` +
      `<p class="fine">Tieni freno e gas per caricare i giri, molla il freno al verde. Se ` +
      `ti muovi prima, partenza anticipata. Resta nella corsia destra: ` +
      [
        'con gli aiuti pieni lo scooter tiene la linea da solo e, se si impenna, il pilota ' +
          'chiude quanto basta.',
        'con gli aiuti medi correggi tu la direzione. Se si impenna non ti ribalti, ma col ' +
          'gas spalancato resta su e perdi tempo.',
        'senza aiuti, se si impenna, modula il gas o ti ribalti.',
      ][salvataggio.opt.assist] +
      `</p><p>Record ${voce()} cc su ${distanza} m: <b>` +
      `${record ? fmt(record) + ' s' : 'da stabilire'}</b>` +
      (salvataggio.punta
        ? `. Punta più alta: <b>${salvataggio.punta.v.toFixed(1).replace('.', ',')} km/h</b> ` +
          `con ${esc(salvataggio.punta.n)}, ${esc(salvataggio.punta.st)}`
        : '') +
      `</p>\n    ` +
      `<div class="row">` +
      (scelteGara.modo === 'soldi'
        ? this.puntataValida()
          ? pulsante('dgo', 'Punta ' + euro(this.puntataValida()), 'main')
          : ''
        : pulsante(
            'dgo',
            scelteGara.modo === 'tab' ? 'Entra nel tabellone' : 'Alla partenza',
            'main',
          )) +
      pulsante('setupfor', 'Regola lo scooter', '', percorso.id) +
      `${pulsante('tapri', 'Migliori tempi', '', percorso.id)}</div>` +
      `<p class="fine">Strade chiuse al traffico, e solo nel ` +
      `gioco. ${percorso.f || ''}</p></div></section>`
    );
  },

  // --- migliori tempi, strada per strada
  filtroTempi: { st: 'drag', cc: 0 },

  tempi() {
    const percorso = strada(this.filtroTempi.st);
    const classifiche = percorso.dist.map(distanza => [
      distanza,
      salvataggio.tempi[percorso.id + '_' + distanza] || [],
    ]);
    const cilindrate = [
      ...new Set(classifiche.flatMap(([, tempi]) => tempi.map(tempoFatto => tempoFatto.cc))),
    ].sort((prima, dopo) => prima - dopo);
    const filtro = cilindrate.includes(this.filtroTempi.cc) ? this.filtroTempi.cc : 0;
    const formatta = (numero, decimali = 0) => numero.toFixed(decimali).replace('.', ',');

    const riga = (tempoFatto, indice) =>
      `<li><b>${indice + 1}</b><span>` +
      (tempoFatto.m
        ? esc(tempoFatto.n || MODELLI[tempoFatto.m]?.n || 'Scooter')
        : 'Record precedente') +
      `<small>` +
      (tempoFatto.m
        ? `${tempoFatto.n ? (MODELLI[tempoFatto.m]?.n || '') + ', ' : ''}` +
          `${tempoFatto.cc} cc, ${formatta(tempoFatto.cv, 1)} CV, uscita a ${tempoFatto.v} ` +
          `km/h. ${new Date(tempoFatto.d).toLocaleDateString('it-IT')}`
        : tempoFatto.cc + ' cc') +
      `</small></span><em>${fmt(tempoFatto.t)}</em></li>`;

    return (
      `<section class="panel">${intestazione('Migliori tempi')}<div class="scroller">` +
      `<h3>Strada</h3>` +
      scelte(
        'tst',
        RETTI.map(voce => [voce.id, voce.breve]),
        percorso.id,
      ) +
      (cilindrate.length > 1
        ? `<h3>Cilindrata</h3>` +
          scelte(
            'tcc',
            [[0, 'Tutte'], ...cilindrate.map(cilindrata => [cilindrata, cilindrata + ' cc'])],
            filtro,
          )
        : '') +
      `\n      ` +
      classifiche
        .map(([distanza, tempi]) => {
          tempi = tempi.filter(tempoFatto => !filtro || tempoFatto.cc === filtro).slice(0, 10);
          return (
            `<h3>${distN(distanza)}</h3>` +
            (tempi.length
              ? `<ol class="tempi">${tempi.map(riga).join('')}</ol>`
              : '<p class="fine">Ancora nessun tempo.</p>')
          );
        })
        .join('') +
      `\n      ` +
      `<div class="row">` +
      pulsante('tcorri', 'Corri su questa strada', 'main', percorso.id) +
      `</div><p class="fine">Il cronometro parte quando ti muovi, quindi la reazione non ` +
      `conta. Valgono tutte le gare finite, anche online. Restano i 5 tempi migliori per ` +
      `ogni cilindrata, salvati solo in questo browser.</p></div></section>`
    );
  },

  disegnaProfilo(percorso) {
    const tracciato = via3d(percorso);
    const lunghezza = percorso.dist.at(-1);
    const distanza = distPer(percorso, this.scelteGara.distanza);
    const profilo = this.profilo(tracciato, lunghezza);
    const ascissa = spazio => (spazio / lunghezza) * 400;
    const ordinata = spazio =>
      76 -
      ((tracciato.Y(spazio) - profilo.lo) / profilo.top) * (profilo.hi - profilo.lo < 8 ? 20 : 58);
    let linea = '';
    let pendenzaMassima = 0;

    for (let spazio = 0; spazio <= lunghezza + 0.1; spazio += lunghezza / 60) {
      linea += (linea ? 'L' : 'M') + ascissa(spazio).toFixed(1) + ' ' + ordinata(spazio).toFixed(1);
    }

    for (let spazio = 0; spazio < distanza; spazio += 5) {
      if (Math.abs(tracciato.grade(spazio)) > Math.abs(pendenzaMassima)) {
        pendenzaMassima = tracciato.grade(spazio);
      }
    }

    const percento = numero =>
      (numero < 0 ? '−' : '') + Math.abs(numero).toFixed(1).replace('.', ',') + '%';
    let curve = '';
    let notaRaggio = '';

    if (percorso.curve) {
      const pianta = tracciato.pianta(lunghezza);
      const scala = 396 / pianta.n;
      const punti = [];
      let raggioMinimo = 1e9;
      let alto = 0;
      let basso = 0;

      for (let spazio = 0; spazio <= lunghezza; spazio += 5) {
        const [x, y] = pianta(spazio);
        punti.push((2 + x * scala).toFixed(1) + ' ' + (-y * scala).toFixed(1));
        alto = Math.min(alto, -y * scala);
        basso = Math.max(basso, -y * scala);

        if (spazio <= distanza) {
          raggioMinimo = Math.min(
            raggioMinimo,
            1 / Math.max(1e-4, Math.abs(tracciato.curv(spazio))),
          );
        }
      }

      const [x, y] = pianta(distanza);
      curve =
        `<svg class="dprof" viewBox="0 ${(alto - 12).toFixed(1)} ` +
        `400 ${(basso - alto + 24).toFixed(1)}" role="img" aria-label="Strada vista dall'alto">` +
        `<path d="M${punti.join('L')}" fill="none" stroke="#171717" stroke-width="7"/>` +
        `<circle cx="${Math.min(392, 2 + x * scala).toFixed(1)}" cy="${(-y * scala).toFixed(1)}" ` +
        `r="6" fill="#ff3b12"/></svg>`;

      if (raggioMinimo < 400) {
        notaRaggio =
          ` Curva più stretta: raggio ${Math.round(raggioMinimo / 5) * 5} m, con i motori grossi si ` +
          `chiude il gas.`;
      }
    }

    return (
      curve +
      (`<svg class="dprof" viewBox="0 0 400 84" role="img" aria-label="Profilo altimetrico">` +
        `<path d="${linea}L400 84L0 84Z" fill="#e4dfd4"/>` +
        `<path d="${linea}" fill="none" stroke="#171717" stroke-width="2.5"/>` +
        `<path d="M${Math.min(398, ascissa(distanza))} ${ordinata(distanza) - 12}V84" stroke="#ff3b12" ` +
        `stroke-width="3"/></svg><p class="fine">Fino al traguardo: ` +
        `dislivello ${Math.round(tracciato.Y(distanza))} m, pendenza media ${percento((tracciato.Y(distanza) / distanza) * 100)}, ` +
        `massima ${percento(pendenzaMassima * 100)}.${notaRaggio}</p>`)
    );
  },

  indiceSfidante() {
    return clamp(
      this.scelteGara.sfidante ?? salvataggio.sfide,
      0,
      Math.min(salvataggio.sfide, SFIDANTI.length - 1),
    );
  },

  puntate() {
    const massimo = Math.min(salvataggio.money, SFIDANTI[this.indiceSfidante()].max);
    return PUNTATE.filter(puntata => puntata <= massimo);
  },

  puntataValida() {
    return (
      this.puntate()
        .filter(puntata => puntata <= this.scelteGara.puntata)
        .at(-1) ||
      this.puntate()[0] ||
      0
    );
  },

  sfide() {
    const scelto = this.indiceSfidante();
    const puntate = this.puntate();
    const puntata = this.puntataValida();
    const formatta = numero => numero.toFixed(2).replace('.', ',');
    const percorso = strada(this.scelteGara.strada);
    const prestazioni = calc(salvataggio.mount, regolazioniDi(percorso.id), percorso);
    const quotaScelta = quota(SFIDANTI[scelto], prestazioni);
    return (
      `<h3>Con chi</h3><div class="sfide">` +
      SFIDANTI.map((sfidante, indice) =>
        indice > salvataggio.sfide
          ? `<button disabled><b>${sfidante.name}</b>` +
            `<small>Batti prima ${SFIDANTI[indice - 1].name}</small></button>`
          : `<button data-a="dsf" data-v="${indice}" aria-pressed="${indice === scelto}"><b>${sfidante.name}</b><em>` +
            `${formatta(quota(sfidante, prestazioni))}</em><small>${sfidante.d}. Accetta fino a ${euro(sfidante.max)}</small></button>`,
      ).join('') +
      `</div>\n    ` +
      `<h3>Puntata</h3>` +
      (puntata
        ? `` +
          scelte(
            'dbet',
            puntate.map(importo => [importo, euro(importo)]),
            puntata,
          ) +
          `<p>Se vinci incassi <b>${euro(Math.round(puntata * quotaScelta))}</b>, ` +
          `cioè ${euro(Math.round(puntata * quotaScelta) - puntata)} di guadagno. Se perdi, parti in anticipo o ` +
          `abbandoni, la puntata è persa.</p>`
        : '<p>Non hai abbastanza soldi per puntare. Rifatti con i premi del Tabellone a 8, che ' +
          'è gratis.</p>') +
      `<p class="fine">Soldi virtuali, validi solo nel gioco. Più lo scooter avversario è ` +
      `forte rispetto al tuo, più la quota sale.</p>`
    );
  },

  // Biglietto della gara: modo, puntata, quota e avversari si fissano alla partenza e valgono per
  // una corsa sola. Cambiare i pulsanti dopo non conta
  biglietto(avversari, altro) {
    const scelteGara = this.scelteGara;
    return {
      modo: scelteGara.modo,
      strada: scelteGara.strada,
      distanza: distPer(strada(scelteGara.strada), scelteGara.distanza),
      livello: scelteGara.livello || salvataggio.diff,
      turno: 0,
      avversari,
      ...altro,
    };
  },

  preparaGara() {
    const scelteGara = this.scelteGara;
    let avversari;

    if (salvataggio.mount.rotto) {
      this.guasto(() => this.preparaGara(), 'drag');
      return;
    }

    if (scelteGara.modo === 'soldi') {
      const puntata = this.puntataValida();
      const sfidante = SFIDANTI[this.indiceSfidante()];

      if (!puntata) {
        if (gara) {
          this.chiudiGara();
        }

        this.go('drag');
        return;
      }

      scelteGara.sfidante = this.indiceSfidante();
      scelteGara.puntata = puntata;
      scelteGara.biglietto = this.biglietto([sfidante], {
        sfidante: scelteGara.sfidante,
        puntata: puntata,
        quota: quota(sfidante),
      });
      salvataggio.money -= puntata;
      salva();
      this.avviaGara();
      return;
    }

    const piloti = RIDERS.slice().sort((primo, secondo) => primo.skill - secondo.skill);
    const pesca = (da, fino) => piloti[da + Math.floor(Math.random() * (fino - da))];

    if (scelteGara.modo === 'tab') {
      avversari = [pesca(0, 4), pesca(4, 8), pesca(8, 11)];
    } else if (scelteGara.modo === 'tre') {
      const primoAvversario = (Math.random() * piloti.length) | 0;
      avversari = [
        [
          piloti[primoAvversario],
          piloti[
            (primoAvversario + 1 + ((Math.random() * (piloti.length - 1)) | 0)) % piloti.length
          ],
        ],
      ];
    } else {
      avversari = scelteGara.modo === 'solo' ? [null] : [pesca(0, 11)];
    }

    scelteGara.biglietto = this.biglietto(avversari);
    this.avviaGara();
  },

  avviaGara() {
    const biglietto = this.scelteGara.biglietto;

    if (!biglietto) {
      return;
    }

    this.scelteGara.biglietto = null;

    if (gara) {
      this.chiudiGara(true);
    }

    this.caricaGara({
      mode: 'drag',
      track: biglietto.strada === 'drag' ? 'drag' : 'drag-' + biglietto.strada,
      st: biglietto.strada,
      dist: biglietto.distanza,
      diff: biglietto.livello,
      foe: biglietto.avversari[biglietto.turno],
      back: 'drag',
      onEnd: esito => this.fineGara(esito, biglietto),
    });
  },

  fineGara(esito, biglietto) {
    const scelteGara = this.scelteGara;
    const rivale = esito.rivale;
    const formatta = secondi =>
      secondi == null || !isFinite(secondi) ? '–' : secondi.toFixed(3).replace('.', ',');
    const inTabellone = biglietto.modo === 'tab';
    let dettagli = '';
    let pulsanti = '';
    scelteGara.ultimoBiglietto = biglietto;

    if (biglietto.modo === 'soldi') {
      const indice = biglietto.sfidante;
      const vincita = Math.round(biglietto.puntata * biglietto.quota);

      if (esito.vittoria) {
        salvataggio.money += vincita;

        if (indice === salvataggio.sfide && indice < SFIDANTI.length - 1) {
          salvataggio.sfide++;
          scelteGara.sfidante = null;
          dettagli = `<p>Adesso ti sfida <b>${SFIDANTI[indice + 1].name}</b>: ${SFIDANTI[indice + 1].d}.</p>`;
        }

        if (indice === INDICE_ERCOLE && !(salvataggio.re || []).includes(biglietto.strada)) {
          salvataggio.re = [...(salvataggio.re || []), biglietto.strada];
          const nuoviPremi = assegnaPremi();
          dettagli += nuoviPremi.length
            ? `<p class="champ">Premio speciale: ${nuoviPremi.join(' e ')}! Lo trovi in Garage.</p>`
            : `<p>${SFIDANTI[indice].name} battuto su ${stradeVinte()} strade su ${TROFEI.runner.p}.</p>`;
        }

        salva();
      }

      dettagli =
        `<p>` +
        (esito.vittoria
          ? `Incassi <b>${euro(vincita)}</b>`
          : `Hai perso <b>${euro(biglietto.puntata)}</b>`) +
        `. In cassa ${euro(salvataggio.money)}.</p>` +
        dettagli;
      pulsanti =
        pulsante('endrace', 'Prossima sfida', 'main', 'drag') +
        pulsante('endrace', 'Officina', '', 'officina');
    } else if (inTabellone && esito.vittoria) {
      const premio = Math.round(
        this.PREMI_TABELLONE[biglietto.turno] * DIFF[biglietto.livello].pay,
      );
      salvataggio.money += premio;
      salva();
      dettagli = `<p>Premio: <b>${euro(premio)}</b></p>`;

      if (++biglietto.turno < 3) {
        scelteGara.biglietto = biglietto;
      }

      pulsanti =
        biglietto.turno < 3
          ? pulsante(
              'dnext',
              this.NOMI_TURNI[biglietto.turno] +
                ' contro ' +
                esc(biglietto.avversari[biglietto.turno].name),
              'main',
            )
          : pulsante('dgo', 'Nuovo tabellone', 'main');
    } else {
      pulsanti = pulsante(
        inTabellone ? 'dgo' : 'dagain',
        inTabellone ? 'Nuovo tabellone' : 'Riprova',
        'main',
      );
    }

    const titolo = esito.motivo
      ? esito.motivo
      : !rivale
        ? 'Tempo registrato'
        : esito.vittoria
          ? inTabellone && biglietto.turno === 3
            ? 'Hai vinto il tabellone!'
            : 'Hai vinto!'
          : (esito.rivali.length > 1
              ? (esito.posizione === 2 ? 'Secondo' : 'Terzo') + ' posto, vince '
              : 'Ha vinto ') + rivale.info.name;

    this.mostraRisultato(
      rivale
        ? inTabellone
          ? this.NOMI_TURNI[Math.min(2, esito.vittoria ? biglietto.turno - 1 : biglietto.turno)]
          : biglietto.modo === 'soldi'
            ? 'Sfida a soldi'
            : esito.rivali.length > 1
              ? 'Gara a tre'
              : 'Duello'
        : 'Contro il tempo',
      `<div class="band"><h2>${esc(titolo)}</h2>${esito.record ? '<p>Nuovo record personale!</p>' : ''}` +
        (rivale && !esito.motivo && esito.giocatore.done
          ? `<p>Distacco` +
            (esito.rivali.length > 1 ? (esito.vittoria ? ' sul secondo' : ' dal primo') : '') +
            ` ${formatta(Math.abs(esito.giocatore.tot - rivale.tot))} s</p>`
          : '') +
        `</div>${this.tabellaTempi(esito.giocatore, esito.rivali, biglietto.distanza)}${dettagli}`,
      pulsanti + (biglietto.modo === 'soldi' ? '' : pulsante('endrace', 'Fine', '', 'drag')),
    );
  },

  tabellaTempi(giocatore, rivali, distanza) {
    const rivale = rivali[0];
    const inTre = rivali.length > 1;
    const formatta = secondi =>
      secondi == null || !isFinite(secondi) ? '–' : secondi.toFixed(3).replace('.', ',');

    const riga = (titolo, cella) =>
      `<tr><th>${titolo}</th><td>${cella(giocatore)}</td>${rivali.map(scooter => `<td>${cella(scooter)}</td>`).join('')}</tr>`;

    return (
      `<table class="dtab${inTre ? ' d3' : ''}"><tr><td></td><th>${esc(salvataggio.name)}</th>` +
      rivali
        .map(
          scooter =>
            `<th>` +
            esc(inTre && !scooter.remote ? scooter.info.name.split(' ').pop() : scooter.info.name) +
            `</th>`,
        )
        .join('') +
      `</tr>${riga('Reazione', scooter => formatta(scooter.rt))}` +
      [150, 201, 402, 1000]
        .filter(parziale => parziale < distanza)
        .map(parziale => riga(parziale + ' m', scooter => formatta(scooter.split[parziale])))
        .join('') +
      `${riga(distanza + ' m', scooter => formatta(scooter.total || null))}` +
      riga('Uscita', scooter => (scooter.vf ? Math.round(scooter.vf) + ' km/h' : '–')) +
      (rivale && rivale.va
        ? riga(
            'Resa del motore',
            scooter =>
              (scooter.va.p >= 1 ? '+' : '−') +
              Math.abs((scooter.va.p - 1) * 100)
                .toFixed(1)
                .replace('.', ',') +
              '%',
          ) +
          riga('Vento in corsia', scooter =>
            scooter.wn
              ? (ventoMedio =>
                  ventoMedio
                    ? Math.abs(ventoMedio) + (ventoMedio > 0 ? ' km/h contro' : ' km/h a favore')
                    : 'nullo')(Math.round((scooter.wa / scooter.wn) * 3.6))
              : '–',
          )
        : '') +
      `</table>` +
      (gara?.posto
        ? `<p>` +
          (gara.posto === 1 ? 'È il tuo miglior tempo' : 'È il tuo ' + gara.posto + '° tempo') +
          ` con ${voce()} cc su questa distanza.</p>`
        : '') +
      (gara?.met ? `<p class="fine">${meteo(gara.met)}</p>` : '')
    );
  },

  // --- online: tabellone a eliminazione diretta fra i piloti della stanza, tutte le sfide del
  // turno insieme
  avviaGaraOnline() {
    const tabellone = Net.tabellone;
    const avversari = (
      tabellone.hs.find(batteria => batteria.some(pilota => pilota.me)) || []
    ).filter(pilota => !pilota.me);

    if (!avversari.length) {
      if (!gara) {
        this.aggiornaStanza();
      } else if (gara.net && gara.ended) {
        this.risultatoOnline();
      }

      return;
    }

    if (gara) {
      this.chiudiGara(true);
    }

    document.getElementById('pause').hidden = true;
    regolazioniDi(strada(tabellone.st).id);
    Guardia.correggiScooter(salvataggio);
    Net.collegamento
      ?.presence({
        cf: Guardia.codifica(
          salvataggio.mount,
          regolazioniDi(strada(tabellone.st).id),
          tabellone.rid,
        ),
      })
      .catch(() => {});
    this.caricaGara({
      mode: 'drag',
      net: true,
      rid: tabellone.rid,
      track: 'drag',
      st: tabellone.st,
      dist: tabellone.ds,
      foe: avversari,
      back: 'online',
      onEnd: () => this.risultatoOnline(),
    });
  },

  nomeTurno(tabellone) {
    const gare = tabellone.hs.length;
    return gare <= 1
      ? tabellone.rd > 1
        ? 'Finale'
        : tabellone.gr.length > 2
          ? 'Gara a tre'
          : 'Duello'
      : gare <= 2
        ? 'Semifinali'
        : gare <= 4
          ? 'Quarti di finale'
          : 'Ottavi di finale';
  },

  tabellone() {
    const tabellone = Net.tabellone;

    if (!tabellone) {
      return '';
    }

    const sfide = Net.sfide();

    const stato = pilota => {
      const dati = Net.datiDi(pilota.id);
      return !dati
        ? 'uscito'
        : Net.nonValido(pilota)
          ? 'valori non validi'
          : dati.rr !== tabellone.rid
            ? 'in arrivo'
            : dati.f > 0
              ? dati.f.toFixed(3).replace('.', ',') + ' s'
              : dati.f < 0
                ? (MOTIVI_STOP[dati.w] || 'fermo').replace('!', '').toLowerCase()
                : 'in gara';
    };

    const campione = Net.campione();
    return (
      `<h3>${this.nomeTurno(tabellone)}, ${strada(tabellone.st).breve}, ${tabellone.ds} m</h3><ol class="duels">` +
      sfide
        .map(
          sfida =>
            `<li>` +
            sfida.piloti
              .map(
                pilota =>
                  `<div class="${sfida.vincitore === pilota ? 'win' : sfida.conclusa ? 'out' : ''}"><b>${stemmaImg(pilota.look.te, 26)}` +
                  `${esc(pilota.name)}${pilota.me ? ' (tu)' : ''}</b><small>${pilota.boss ? 'Boss, ' : ''}` +
                  `${pilota.cc} cc</small><em>${sfida.piloti.length > 1 ? stato(pilota) : 'passa il turno'}</em></div>`,
              )
              .join('') +
            `</li>`,
        )
        .join('') +
      `</ol>` +
      (campione
        ? `<p class="champ">` +
          (campione.me
            ? tabellone.hs.length > 1 || tabellone.rd > 1
              ? 'Hai vinto il tabellone!'
              : tabellone.gr.length > 2
                ? 'La gara è tua!'
                : 'Il duello è tuo!'
            : 'Vince ' + esc(campione.name) + '!') +
          `</p>`
        : '') +
      `<p class="fine">Conta la somma di reazione e tempo` +
      (tabellone.gr.some(pilota => pilota.boss)
        ? '. Chi è in modalità Boss vince le sue sfide'
        : '') +
      `.</p>`
    );
  },

  posta() {
    const rete = Net;
    const importo = rete.postaRichiesta();
    const io = rete.piloti.find(pilota => pilota.me);

    if (!rete.collegamento || !io) {
      return '';
    }

    if (salvataggio.posta) {
      return (
        `<p>In gioco un piatto da <b>${euro(salvataggio.posta.tot)}</b>. Chi esce dalla stanza perde la ` +
        `posta.</p>`
      );
    }

    if (
      !importo ||
      (rete.tabellone && !rete.campione() && !rete.sfide().every(sfida => sfida.conclusa))
    ) {
      return '';
    }

    const accettano = rete.piloti.filter(pilota => rete.accettaPosta(pilota)).length;
    const accetto = rete.accettaPosta(io);
    return (
      `<h3>Posta: ${euro(importo)} a testa</h3><p>` +
      (accettano
        ? (accettano === 1 ? 'Un pilota ci sta' : accettano + ' piloti ci stanno') +
          ', piatto da ' +
          euro(importo * accettano)
        : 'Il piatto va') +
      ` a chi vince il tabellone. ` +
      (rete.piloti.some(pilota => pilota.boss)
        ? '<b>Attenzione: ' +
          esc(
            rete.piloti
              .filter(pilota => pilota.boss)
              .map(pilota => pilota.look.name)
              .join(', '),
          ) +
          ' in modalità Boss, vince sempre.</b> '
        : '') +
      `Corre solo chi accetta. Hai ${euro(salvataggio.money)}.</p><div class="row">` +
      (accetto
        ? pulsante('ptira', 'Mi ritiro')
        : salvataggio.money < importo
          ? '<p>Non hai abbastanza soldi per questa posta.</p>'
          : pulsante('pacc', 'Ci sto, ' + euro(importo), 'main')) +
      `</div>`
    );
  },

  comandiDirettore() {
    const tabellone = Net.tabellone;

    if (!tabellone || !Net.isHost || !Net.collegamento) {
      return '';
    }

    const sfide = Net.sfide();
    const concluse = sfide.every(sfida => sfida.conclusa);
    const campione = Net.campione();

    if (campione || (concluse && !sfide.some(sfida => sfida.vincitore))) {
      return pulsante(
        'dnew',
        tabellone.hs.length < 2 && tabellone.rd < 2 ? 'Rivincita' : 'Nuovo tabellone',
        'main',
      );
    }

    return concluse
      ? pulsante('dadv', 'Via al prossimo turno', 'main')
      : pulsante('dadv', 'Prosegui senza aspettare');
  },

  risultatoOnline() {
    if (!gara || !gara.net) {
      return;
    }

    const tabellone = Net.tabellone;
    const corsa = gara;
    const giocatore = corsa.P;
    const attesi = corsa.manca();
    const sfida =
      tabellone && tabellone.rid === corsa.rid
        ? Net.sfide().find(sfida => sfida.piloti.some(pilota => pilota.me))
        : 0;
    const ioInGara = tabellone && tabellone.gr.find(pilota => pilota.me);

    const titolo =
      ioInGara && tabellone.rid === corsa.rid && Net.nonValido(ioInGara)
        ? 'Squalificato: valori non validi'
        : sfida && sfida.conclusa && sfida.vincitore
          ? sfida.vincitore.me
            ? 'Hai vinto!'
            : 'Ha vinto ' + sfida.vincitore.name
          : giocatore.lost
            ? corsa.why
            : attesi.length
              ? 'Aspetto ' + attesi.map(rivale => rivale.info.name).join(' e ') + '…'
              : 'Aspetto i risultati…';

    const vittoria = sfida && sfida.vincitore?.me;

    if (sfida) {
      this.ultimoEsito = { rid: corsa.rid, T: titolo, win: vittoria };
    }

    const mostrato = this.ultimoEsito?.rid === corsa.rid ? this.ultimoEsito : { T: titolo };

    const html =
      `<section class="panel"><header><h1>Drag online</h1></header><div class="scroller">` +
      `<div class="band"><h2>${esc(mostrato.T)}</h2>` +
      (giocatore.lost && mostrato.T !== corsa.why ? `<p>${esc(corsa.why)}</p>` : '') +
      `</div>${this.avaria()}${this.tabellaTempi(giocatore, corsa.riv, corsa.dist)}${this.tabellone()}${this.posta()}` +
      (!Net.collegamento
        ? '<p>Collegamento con la stanza perso.</p>'
        : Net.isHost
          ? ''
          : Net.campione()
            ? ''
            : '<p>Il direttore di gara dà il via al prossimo turno.</p>') +
      `<div class="row">${this.comandiDirettore()}` +
      `${pulsante('lobby', 'Torna alla stanza')}</div></div></section>`;

    app.hidden = false;

    if (this.pagina === 'res' && html === this.ultimoRisultato) {
      return;
    }

    const scorrimento = app.querySelector('.s-res .scroller')?.scrollTop || 0;
    this.pagina = 'res';
    this.ultimoRisultato = html;
    app.className = 's-res';
    app.innerHTML = html;
    app.querySelector('.scroller').scrollTop = scorrimento;
  },
});

// Cambiando strada o distanza, le regolazioni mai toccate a mano seguono da sole
UI.cambia = function (modifica) {
  const automatiche = RETTI.filter(
    percorso =>
      salvataggio.adj[percorso.id] &&
      JSON.stringify(salvataggio.adj[percorso.id]) ===
        JSON.stringify(autoSetup(salvataggio.mount, percorso)),
  );

  modifica();

  for (const percorso of automatiche) {
    salvataggio.adj[percorso.id] = autoSetup(salvataggio.mount, percorso);
  }

  if (automatiche.length) {
    salva();
  }

  this.ridisegna();
};

Object.assign(AZIONI, {
  tst(strada) {
    UI.filtroTempi.st = strada;
    UI.ridisegna();
  },

  tcc(cilindrata) {
    UI.filtroTempi.cc = +cilindrata;
    UI.ridisegna();
  },

  tapri(strada) {
    UI.filtroTempi.st = strada;
    UI.go('tempi');
  },

  tcorri(strada) {
    if (UI.scelteGara.strada !== strada) {
      AZIONI.dst(strada);
    }

    UI.go('drag');
  },

  dsf(indice) {
    UI.scelteGara.sfidante = +indice;
    UI.ridisegna();
  },

  dbet(puntata) {
    UI.scelteGara.puntata = +puntata;
    UI.ridisegna();
  },

  opost(importo) {
    Net.collegamento?.presence({ bt: +importo }).catch(() => {});

    if (+importo && salvataggio.money < +importo) {
      Net.offriPosta(0);
      UI.toast('Ti mancano ' + euro(+importo - salvataggio.money) + ' per questa posta');
    } else {
      Net.offriPosta(+importo);
    }
  },

  pacc() {
    Net.offriPosta(Net.postaRichiesta());
  },

  ptira() {
    Net.offriPosta(0);
  },

  dnew() {
    Net.nuovoTabellone(
      UI.scelteGara.strada,
      distPer(strada(UI.scelteGara.strada), UI.scelteGara.distanza),
    );
  },

  onc(quanti) {
    UI.scelteGara.pilotiInPista = +quanti;
    UI.ridisegna();
  },

  dadv() {
    Net.prossimoTurno();
  },

  ddist(distanza) {
    UI.cambia(() => (UI.scelteGara.distanza = +distanza));
  },

  dst(idStrada) {
    UI.cambia(() => {
      UI.scelteGara.strada = UI.stradaRegolazioni = strada(idStrada).id;
      UI.scelteGara.meteo = null;
    });
  },

  dmode(modo) {
    UI.scelteGara.modo = modo;
    UI.ridisegna();
  },

  ddiff(livello) {
    UI.scelteGara.livello = livello;
    UI.ridisegna();
  },

  dgo() {
    UI.preparaGara();
  },

  dnext() {
    UI.avviaGara();
  },

  dagain() {
    const biglietto = UI.scelteGara.ultimoBiglietto;

    if (!biglietto || biglietto.modo === 'soldi' || biglietto.modo === 'tab') {
      return;
    }

    UI.scelteGara.biglietto = biglietto;
    UI.avviaGara();
  },
});

;
// SS624 a Pioppo: scenario della gara. Misure prese sulle foto aeree raddrizzate lungo la strada.
// Partenza sotto il cavalcavia obliquo dello svincolo, arrivo sotto la passerella tra i due muri,
// poi il viadotto a campate da 43,75 m.

// --- Nastri: una sezione [distanza, altezza] tirata lungo una fila di punti {x,z,h,y,l}. Tanti
// pezzi, una sola geometria
class Nastro {
  constructor() {
    this.p = [];
    this.u = [];
    this.ix = [];
  }

  // sez: elenco di punti oppure funzione(punto) che lo restituisce; duro: spigoli vivi fra un
  // tratto e l'altro; k: metri per ripetizione della texture
  add(F, sez, { duro = 1, k = 4, uv } = {}) {
    const f = typeof sez === 'function' ? sez : () => sez;
    const n = f(F[0]).length;
    const S = duro ? (n - 1) * 2 : n;
    let b = this.p.length / 3;
    F.forEach((c, i) => {
      const P = f(c);
      const sn = Math.sin(c.h);
      const cs = Math.cos(c.h);
      let v = 0;

      const L = P.map((q, j) =>
        j ? (v += Math.hypot(q[0] - P[j - 1][0], q[1] - P[j - 1][1])) : 0,
      );

      const o = j => {
        const [d, y] = P[j];
        this.p.push(c.x - sn * d, c.y + y, c.z + cs * d);
        this.u.push(...(uv ? uv(c.l, d, L[j]) : [c.l / k, L[j] / k]));
      };

      if (duro) {
        for (let j = 0; j < n - 1; j++) {
          o(j);
          o(j + 1);
        }
      } else {
        for (let j = 0; j < n; j++) {
          o(j);
        }
      }

      if (i) {
        for (let j = 0; j < (duro ? n - 1 : n - 1); j++) {
          const a = b + (i - 1) * S + (duro ? j * 2 : j);
          const e = a + S;
          this.ix.push(a, e, a + 1, a + 1, e, e + 1);
        }
      }
    });
    return this;
  }

  mesh(mat, g, sh = 1, ca = 0) {
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    G.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    G.setIndex(this.ix);
    G.computeVertexNormals();
    const m = new THREE.Mesh(G, mat);
    m.receiveShadow = !!sh;
    m.castShadow = !!ca;
    g.add(m);
    return m;
  }
}

// scatola con la texture in scala vera (k metri per ripetizione)
const boxT = (x, y, z, k = 4) => {
  const g = box(x, y, z);
  const u = g.attributes.uv;

  const D = [
    [z, y],
    [z, y],
    [x, z],
    [x, z],
    [x, y],
    [x, y],
  ];

  for (let i = 0; i < 24; i++) {
    u.setXY(i, (u.getX(i) * D[i >> 2][0]) / k, (u.getY(i) * D[i >> 2][1]) / k);
  }

  return g;
};

const morbido = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

// --- Verde: un'unica texture con ciuffi di foglie, erba, chiome intere per gli alberi lontani e
// corteccia
const VERDE = {
  // trasparenza pulita: sotto le zone trasparenti resta il colore delle foglie, altrimenti i bordi
  // da lontano diventano neri
  tela(q) {
    const T = q ? 256 : 128;
    const W = T * 4;
    const H = T * 2;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    const r = mulberry(77);
    const R = (a, b) => a + r() * (b - a);
    const k = T / 256;

    const in_ = (i, f) => {
      x.save();
      x.beginPath();
      x.rect((i % 4) * T, (i >> 2) * T, T, T);
      x.clip();
      x.translate((i % 4) * T, (i >> 2) * T);
      x.scale(k, k);
      f();
      x.restore();
    };

    const foglia = (px, py, a, l, w, col) => {
      x.save();
      x.translate(px, py);
      x.rotate(a);
      x.fillStyle = col;
      x.beginPath();
      x.ellipse(l / 2, 0, l / 2, w / 2, 0, 0, 7);
      x.fill();
      x.strokeStyle = 'rgba(255,255,225,.22)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(2, 0);
      x.lineTo(l - 2, 0);
      x.stroke();
      x.restore();
    };

    const verde = (h, l, s = 30) => `hsl(${h + R(-7, 7)},${s + R(-6, 8)}%,${l}%)`;

    // 0 e 1: ciuffi larghi, dal buio dentro al chiaro fuori
    for (const t of [0, 1]) {
      in_(t, () => {
        x.strokeStyle = '#4a3d2b';

        for (let i = 0; i < 9; i++) {
          x.lineWidth = R(1.5, 3.5);
          const a = R(0, 6.3);
          x.beginPath();
          x.moveTo(128, 128);
          x.quadraticCurveTo(
            128 + Math.cos(a) * 50 + R(-15, 15),
            128 + Math.sin(a) * 50 + R(-15, 15),
            128 + Math.cos(a) * 104,
            128 + Math.sin(a) * 104,
          );
          x.stroke();
        }

        for (let i = 0; i < 330; i++) {
          const f = i / 330;
          const a = R(0, 6.3);
          const d = Math.pow(r(), 0.6) * (112 - 14 * Math.sin(a * 3 + t));
          const px = 128 + Math.cos(a) * d * 0.86;
          const py = 128 + Math.sin(a) * d * 0.86;
          foglia(
            px,
            py,
            a + R(-1, 1),
            R(15, 27) * (t ? 0.86 : 1),
            R(6, 10),
            verde(t ? 78 : 70, 23 + f * 27 + R(-5, 8), t ? 21 : 16),
          );
        }
      });
    }

    // 2: aghi di pino
    in_(2, () => {
      for (let i = 0; i < 46; i++) {
        const a = R(0, 6.3);
        const d = Math.sqrt(r()) * 82;
        const px = 128 + Math.cos(a) * d;
        const py = 128 + Math.sin(a) * d;
        const l = 26 + i * 0.7;

        for (let j = 0; j < 24; j++) {
          const b = R(0, 6.3);
          x.strokeStyle = verde(88, l * 0.92 + R(-6, 9), 22);
          x.lineWidth = R(1.4, 2.4);
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(px + Math.cos(b) * R(22, 40), py + Math.sin(b) * R(22, 40));
          x.stroke();
        }
      }
    });
    // 3: ciuffo d'erba, radici in basso
    in_(3, () => {
      for (let i = 0; i < 120; i++) {
        const px = R(60, 196);
        const a = (px - 128) / 150 + R(-0.35, 0.35);
        const h = R(90, 225) * (1 - Math.abs(px - 128) / 150);
        const w = R(3, 6.5);
        x.fillStyle = verde(52, 42 + R(-12, 20), 27);
        x.beginPath();
        x.moveTo(px - w / 2, 256);
        x.quadraticCurveTo(px + a * h * 0.3, 256 - h * 0.6, px + a * h * 0.95, 256 - h);
        x.quadraticCurveTo(px + a * h * 0.3 + w, 256 - h * 0.6, px + w / 2, 256);
        x.fill();
      }

      for (let i = 0; i < 14; i++) {
        const px = R(80, 176);
        const a = (px - 128) / 160;
        const h = R(170, 240);
        x.strokeStyle = '#cdb878';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(px, 256);
        x.lineTo(px + a * h, 256 - h);
        x.stroke();
        x.fillStyle = '#d8c68c';
        x.beginPath();
        x.ellipse(px + a * h, 256 - h, 4, 12, a, 0, 7);
        x.fill();
      }
    });

    // 4: albero intero, 5: pino intero, luce dall'alto
    const chioma = (n, cx, cy, rx, ry, h, sc, pt) => {
      const P = [];

      for (let i = 0; i < n; i++) {
        const a = R(0, 6.3);
        const d = Math.sqrt(r());
        const k = 1 + 0.13 * Math.sin(a * 5 + h);
        P.push([cx + Math.cos(a) * d * rx * k, cy + Math.sin(a) * d * ry * k]);
      }

      P.sort((a, b) => b[1] - a[1]);

      for (const [px, py] of P) {
        const f = clamp((cy + ry - py) / (2 * ry), 0, 1);

        for (let j = 0; j < pt; j++) {
          foglia(
            px + R(-9, 9),
            py + R(-8, 8),
            R(0, 6.3),
            R(8, 14),
            R(4, 7),
            verde(h, 15 + f * 32 + R(-4, 7), sc),
          );
        }
      }
    };

    in_(4, () => {
      x.strokeStyle = '#55452f';
      x.lineCap = 'round';
      x.lineWidth = 13;
      x.beginPath();
      x.moveTo(128, 256);
      x.lineTo(126, 170);
      x.stroke();
      x.lineWidth = 7;

      for (const a of [-46, 40]) {
        x.beginPath();
        x.moveTo(127, 196);
        x.lineTo(127 + a, 140);
        x.stroke();
      }

      chioma(300, 128, 104, 100, 84, 73, 18, 5);
    });
    in_(5, () => {
      x.strokeStyle = '#6b4b35';
      x.lineCap = 'round';
      x.lineWidth = 11;
      x.beginPath();
      x.moveTo(126, 256);
      x.lineTo(130, 90);
      x.stroke();
      chioma(240, 128, 74, 106, 56, 88, 23, 5);
    });
    // 6: cespuglio, 7: rampicante a sinistra e corteccia a destra
    in_(6, () => {
      chioma(200, 128, 170, 112, 78, 60, 22, 5);
    });
    in_(7, () => {
      for (let i = 0; i < 210; i++) {
        const px = R(10, 112);
        const m = 130 + 90 * Math.sin(px * 0.16) + R(0, 24);
        const py = Math.pow(r(), 1.2) * m;
        foglia(px, py + 4, R(0.6, 2.4), R(12, 20), R(9, 14), verde(80, 22 + R(0, 24), 25));
      }

      x.fillStyle = '#6d5a45';
      x.fillRect(130, 0, 126, 256);

      for (let i = 0; i < 420; i++) {
        x.fillStyle = ['#55442f', '#84705a', '#443626', '#96826a'][(r() * 4) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.fillRect(R(130, 252), R(0, 250), R(1.5, 5), R(12, 46));
      }

      x.globalAlpha = 1;
    });
    const d = x.getImageData(0, 0, W, H).data;
    const o = new Uint8Array(W * H * 4);

    const me = [
      [92, 100, 58],
      [84, 98, 52],
      [62, 86, 44],
      [150, 140, 82],
      [74, 86, 46],
      [60, 82, 44],
      [96, 96, 54],
      [80, 94, 50],
    ];

    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        const a = (y * W + i) * 4;
        const b = ((H - 1 - y) * W + i) * 4;
        const t = ((i / T) | 0) + ((y / T) | 0) * 4;
        const A = d[a + 3];
        const w = A < 24 ? 0 : 1;

        for (let c = 0; c < 3; c++) {
          o[b + c] = w ? d[a + c] : me[t][c];
        }

        o[b + 3] = A;
      }
    }

    const t = new THREE.DataTexture(o, W, H, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = q > 1 ? 4 : 1;
    t.needsUpdate = true;
    return t;
  },

  // foglie illuminate come una massa morbida: la normale è quella della chioma, non della singola
  // carta
  materiale(q) {
    const m = new THREE.MeshLambertMaterial({
      map: this.tela(q),
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.36,
      alphaToCoverage: q > 0,
    });

    m.onBeforeCompile = s => {
      let f = s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
      );

      if (q) {
        f = f
          .replace(
            '#include <alphatest_fragment>',
            'float cop=clamp((diffuseColor.a-.36)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);' +
              'if(cop<.03)discard;',
          )
          .replace(
            '#include <dithering_fragment>',
            '#include <dithering_fragment>\ngl_FragColor.a=cop;',
          );
      }

      // un po' di sole attraversa le foglie quando si guarda in controluce
      s.fragmentShader = f.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\n      ` +
          `#if NUM_DIR_LIGHTS > 0\n        ` +
          `reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.),3.)*.16;` +
          `\n      #endif`,
      );
    };

    return m;
  },

  // versione per le chiome da 70 metri in su: stessa luce, calcolata sui vertici invece che su ogni
  // pixel
  leggero(q, map, D, sun) {
    const m = new THREE.MeshBasicMaterial({
      map,
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.36,
      alphaToCoverage: q > 0,
    });

    const L = D.luce;

    const U = {
      sD: { value: sun },
      sC: { value: C3(D.sunC).multiplyScalar(L.sole / Math.PI) },
      cC: { value: C3(L.medio).multiplyScalar(L.cielo / Math.PI) },
      tC: { value: C3(D.hemi).multiplyScalar(L.cielo / Math.PI) },
    };

    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader =
        'uniform vec3 sD,sC,cC,tC;varying float vV;\n' +
        s.vertexShader.replace(
          '#include <fog_vertex>',
          `#include <fog_vertex>\n      ` +
            `{vec3 ` +
            `nw=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal),pw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition;` +
            `float con=max(dot(normalize(pw),sD),0.);\n      ` +
            `vColor.rgb*=mix(tC,cC,nw.y*.5+.5)+sC*(max(dot(nw,sD),0.)*.8+pow(con,3.)*.16*3.14);` +
            `vV=con;}`,
        );
      let f =
        'varying float vV;\n' +
        s.fragmentShader.replace(
          '#include <fog_fragment>',
          '#ifdef USE_FOG\n{float ' +
            'v5=pow(vV,5.),k=1.-exp(-max(vFogDepth-fogNear,0.)/fogFar*2.4);' +
            'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+vec3(.2,.1,-.02)*v5,min(1.,k*(1.+.5*v5)));' +
            '}\n#endif',
        );

      if (q) {
        f = f
          .replace(
            '#include <alphatest_fragment>',
            'float cop=clamp((diffuseColor.a-.36)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);' +
              'if(cop<.03)discard;',
          )
          .replace(
            '#include <dithering_fragment>',
            '#include <dithering_fragment>\ngl_FragColor.a=cop;',
          );
      }

      s.fragmentShader = f;
    };

    return m;
  },

  uv(t) {
    return [(t % 4) / 4 + 0.004, 1 - ((t >> 2) + 1) / 2 + 0.006, 0.242, 0.488];
  },

  // carta quadrata centrata in c, girata a caso
  carta(G, c, dir, s, t, col, cen, r, al = 1) {
    const n = new THREE.Vector3(...dir).normalize();
    const a = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize();
    const b = new THREE.Vector3().crossVectors(n, a);
    const [u, v, w, h] = this.uv(t);

    const P = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ];

    for (const [i, j] of P) {
      const p = [0, 1, 2].map(
        k => c[k] + ((a.getComponent(k) * i + b.getComponent(k) * j * al) * s) / 2,
      );

      const N = new THREE.Vector3(p[0] - cen[0], p[1] - cen[1], p[2] - cen[2]).normalize();
      N.y += 0.35;
      N.normalize();
      G.p.push(...p);
      G.n.push(N.x, N.y, N.z);
      G.u.push(u + ((i + 1) / 2) * w, v + ((j + 1) / 2) * h);
      G.c.push(...col);
    }
  },

  // carta verticale con la base a terra; n: quante, incrociate
  croce(G, t, w, h, n, y0, col, cen) {
    const [u, v, W, H] = this.uv(t);

    for (let k = 0; k < n; k++) {
      const a = (k * Math.PI) / n + 0.4;
      const c = (Math.cos(a) * w) / 2;
      const s = (Math.sin(a) * w) / 2;

      for (const [i, j] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [c * i, y0 + j * h, s * i];
        const N = new THREE.Vector3(p[0], (p[1] - cen) * 1.1 + 0.5, p[2]).normalize();
        G.p.push(...p);
        G.n.push(N.x, N.y, N.z);
        G.u.push(u + ((i + 1) / 2) * W, v + j * H);
        G.c.push(...col.map(x => x * (0.72 + 0.36 * j)));
      }
    }
  },

  solido(G, g, m, col, tronco) {
    const i = G.p.length / 3;
    G.add(g, '#fff', m);
    const [u, v, w, h] = this.uv(7);

    for (let k = i; k < G.p.length / 3; k++) {
      G.u[k * 2] = u + w * (0.56 + 0.4 * (G.u[k * 2] % 1));
      G.u[k * 2 + 1] = v + h * (0.05 + 0.9 * (G.u[k * 2 + 1] % 1));

      for (let c = 0; c < 3; c++) {
        G.c[k * 3 + c] = col[c];
      }
    }
  },

  // chioma: nocciolo scuro + carte sulla superficie. liv 0 vicino, 1 medio, 2 lontano
  albero(tipo, liv, seme) {
    const G = new Geo();
    const r = mulberry(seme);
    const R = (a, b) => a + r() * (b - a);
    const O = tipo === 'ulivo';

    const mas = (cx, cy, cz, rx, ry, n, s, t) => {
      this.solido(
        G,
        new THREE.IcosahedronGeometry(1, 0),
        M(cx, cy, cz, 0, r(), 0, rx * 0.6, ry * 0.55, rx * 0.6),
        [0.4, 0.72, 0.36],
      );

      for (let i = 0; i < n; i++) {
        const y = 1 - (2 * (i + 0.5)) / n;
        const a = i * 2.4 + r();
        const q = Math.sqrt(1 - y * y);
        const d = [Math.cos(a) * q, y, Math.sin(a) * q];
        const k = R(0.8, 1);
        const l = 0.62 + (0.5 * (y + 1)) / 2 + R(-0.08, 0.08);
        this.carta(
          G,
          [cx + d[0] * rx * k, cy + d[1] * ry * k, cz + d[2] * rx * k],
          [d[0] + R(-0.5, 0.5), d[1] + R(-0.3, 0.6), d[2] + R(-0.5, 0.5)],
          s * R(0.85, 1.15),
          t === 2 ? 2 : r() < 0.5 ? 0 : 1,
          [l, l * 1.02, l * 0.94],
          [cx, cy - 0.3 * ry, cz],
          r,
        );
      }
    };

    if (liv === 2) {
      if (O) {
        this.croce(G, 4, 4.4, 4.5, 2, 0, [1, 1, 1], 2.6);
      } else {
        this.croce(G, 5, 5.6, 8.4, 2, 0, [1, 1, 1], 5.6);
      }

      return G.build();
    }

    const br = [1.1, 0.95, 0.8];

    if (O) {
      this.solido(G, cyl(0.13, 0.24, 1.5, 6), M(0, 0.7, 0, 0, 0, 0.08), br);

      if (!liv) {
        this.solido(G, cyl(0.07, 0.12, 1.3, 5), M(0.38, 1.7, 0.1, 0, 0, -0.62), br);
        this.solido(G, cyl(0.07, 0.12, 1.3, 5), M(-0.4, 1.7, -0.1, 0.2, 0, 0.6), br);
      }

      if (liv) {
        mas(0, 2.5, 0, 1.7, 1.35, 15, 2.05);
      } else {
        mas(0, 2.6, 0, 1.4, 1.2, 20, 1.5);
        mas(0.95, 2.2, 0.45, 1, 0.85, 13, 1.25);
        mas(-0.9, 2.3, -0.5, 1.05, 0.9, 13, 1.25);
      }
    } else {
      this.solido(G, cyl(0.13, 0.26, 5.6, 6), M(0, 2.7, 0, 0, 0, 0.03), [1.25, 0.95, 0.8]);

      if (liv) {
        mas(0, 6, 0, 2.4, 1.5, 15, 2.7, 2);
      } else {
        mas(0, 6.2, 0, 2, 1.25, 20, 2, 2);
        mas(1.3, 5.4, 0.6, 1.3, 0.9, 12, 1.7, 2);
        mas(-1.4, 5.6, -0.5, 1.3, 0.9, 12, 1.7, 2);
      }
    }

    return G.build();
  },
};

Object.assign(Drag.prototype, {
  // attrezzi comuni alle scene: punti lungo la strada, materiali, calcestruzzo
  basi(K) {
    const { T, rnd, R, tex, noise } = K;

    K.fr = (a, b, st = 5, ex = []) => {
      const S = new Set([a, b, ...ex]);

      for (let v = Math.ceil(a / st) * st; v < b; v += st) {
        S.add(v);
      }

      return [...S].sort((x, y) => x - y).map(s => ({ ...T.at(s, 0), l: s, s }));
    };
    K.sm = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
    // calcestruzzo: segni delle casseforme, colature, macchie
    K.cls = K.La('#fff', {
      side: THREE.DoubleSide,
      map: tex(512, 512, (x, w, h) => {
        x.fillStyle = '#b4ada0';
        x.fillRect(0, 0, w, h);
        noise(x, w, h, 9000, ['#8f897c', '#cdc7b9', '#7f796d', '#a8a294'], 4);

        for (let i = 0; i < 14; i++) {
          const px = rnd() * w;
          const py = rnd() * h;
          const r = R(30, 110);
          const l = x.createRadialGradient(px, py, 0, px, py, r);
          l.addColorStop(0, 'rgba(88,80,66,.16)');
          l.addColorStop(1, 'rgba(88,80,66,0)');
          x.fillStyle = l;
          x.fillRect(0, 0, w, h);
        }

        x.fillStyle = 'rgba(70,64,54,.32)';

        for (let i = 0; i < 4; i++) {
          x.fillRect(0, i * 128, w, 2);
        }

        for (let i = 0; i < 2; i++) {
          x.fillRect(i * 256, 0, 2, h);
        }

        x.fillStyle = 'rgba(235,230,218,.25)';

        for (let i = 0; i < 4; i++) {
          x.fillRect(0, i * 128 + 2, w, 2);
        }

        x.fillStyle = 'rgba(60,54,46,.5)';

        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            x.beginPath();
            x.arc(64 + i * 128, 64 + j * 128, 2.6, 0, 7);
            x.fill();
          }
        }

        for (let i = 0; i < 46; i++) {
          const px = rnd() * w;
          const py = rnd() * h * 0.6;
          const l = R(40, 230);
          const a = x.createLinearGradient(0, py, 0, py + l);
          a.addColorStop(0, 'rgba(70,62,50,.17)');
          a.addColorStop(1, 'rgba(70,62,50,0)');
          x.fillStyle = a;
          x.fillRect(px, py, R(2, 9), l);
        }
      }),
    });
  },

  m_drag(K) {
    this.basi(K);
    K.posti = n => this.posti624(K, n);
    this.sfondo(K, PIOPPO.quota);
    this.terreno624(K);
    this.asfalto624(K);
    this.guardrail624(K);
    this.cavalcavia624(K);
    this.trincea624(K);
    this.viadotto624(K);
    this.case624(K);
    this.verde624(K);
  },

  // montagne vere attorno alla Conca d'Oro, in scala ridotta dietro a tutto
  // ox, oz: posto della partenza sulla griglia, che è centrata su quella della SS624. giu: quanto
  // abbassarla dove c'è già il terreno dettagliato
  sfondo(K, quota, ox = 0, oz = 0, giu = (x, z, r) => (r < 650 ? 25 : 0)) {
    const { mesh, rnd } = K;
    const o = PIOPPO.far;
    const w = o.w;
    const d = u16(o.b);
    const p = [];
    const c = [];
    const U = [];
    const ix = [];
    const col = new THREE.Color();
    const hz = C3('#b4c3cf');
    const F = 0.14;

    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = -o.r + i * o.d - ox;
        const z = -o.r + j * o.d - oz;
        const h = d[j * w + i] / o.k + o.o;
        const r = Math.hypot(x, z);
        p.push(x * F, (h - quota - giu(x, z, r)) * F, z * F);
        U.push(x / 520, z / 520);
        const gx = (d[j * w + Math.min(w - 1, i + 1)] - d[j * w + Math.max(0, i - 1)]) / o.k / 600;
        const gz = (d[Math.min(w - 1, j + 1) * w + i] - d[Math.max(0, j - 1) * w + i]) / o.k / 600;
        const li = clamp(0.66 - gx * this.sunV.x * 1.7 - gz * this.sunV.z * 1.7, 0.3, 1.3);
        col
          .set(
            h < 3
              ? '#3d83ad'
              : h < 110
                ? '#a9a58c'
                : h < 450
                  ? '#6f7d45'
                  : h < 800
                    ? '#7c7a55'
                    : '#9a917a',
          )
          .multiplyScalar(h < 3 ? 1 : li * (0.9 + rnd() * 0.15))
          .lerp(hz, clamp(0.08 + r / 19000, 0, 0.72));
        c.push(col.r, col.g, col.b);

        if (i < w - 1 && j < w - 1) {
          const a = j * w + i;
          ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
        }
      }
    }

    const mt = K.tex(512, 512, (x, w, h) => {
      x.fillStyle = '#f4f2ec';
      x.fillRect(0, 0, w, h);

      for (let i = 0; i < 5200; i++) {
        const r = K.R(1, 5.5);
        x.fillStyle = ['#a9b494', '#c3c7ac', '#fff', '#d9cfba', '#8f9d7c'][(rnd() * 5) | 0];
        x.globalAlpha = K.R(0.2, 0.65);
        x.beginPath();
        x.ellipse(rnd() * w, rnd() * h, r * 1.4, r, rnd() * 3, 0, 7);
        x.fill();
      }

      x.globalAlpha = 1;
    });

    const m = mesh(
      p,
      U,
      ix,
      new THREE.MeshBasicMaterial({
        map: mt,
        vertexColors: true,
        fog: false,
        side: THREE.DoubleSide,
      }),
      0,
    );

    m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    m.renderOrder = -4;
    m.frustumCulled = false;
    m.onAfterRender = r => r.clearDepth();
    this.farM = m;
    this.farK = F;
  },

  // terreno vicino, a strisce parallele alla strada; fitto vicino ai muri della trincea
  terreno624(K) {
    const { T, g, mesh, tex, noise, La, rnd, R, s0, s1 } = K;
    const D = PIOPPO;
    const cb = atob(D.cls.b);

    const cls = (K.clsAt = (x, z) => {
      const i = Math.floor((x - D.cls.x) / D.cls.d);
      const j = Math.floor((z - D.cls.z) / D.cls.d);

      if (i < 0 || j < 0 || i >= D.cls.w || j >= D.cls.h) {
        return 1;
      }

      const k = j * D.cls.w + i;
      return (cb.charCodeAt(k >> 2) >> ((k & 3) * 2)) & 3;
    });

    const off = [
      6.6, 7.3, 7.45, 8.6, 11, 15, 20, 27, 36, 48, 64, 85, 110, 145, 190, 250, 330, 430, 560,
    ];

    const LN = [...off.map(v => -v).reverse(), ...off];
    const ns = Math.floor((s1 - s0) / 10);

    const gt = tex(512, 512, (x, w, h) => {
      x.fillStyle = '#cfc9b6';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 8000, ['#fff', '#b0a988', '#8f9468', '#e9dfc2', '#77704f'], 5);

      for (let i = 0; i < 5200; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const a = R(-0.9, 0.9);
        x.strokeStyle = ['#8e8a58', '#d9cfa4', '#6f7446', '#b9ac78', '#f0e6c4'][(rnd() * 5) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.lineWidth = R(0.7, 1.8);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.sin(a) * R(5, 13), py - Math.cos(a) * R(5, 13));
        x.stroke();
      }

      x.globalAlpha = 1;
    });

    const p = [];
    const u = [];
    const c = [];
    const ix = [];
    const io = [];
    const w = LN.length;
    const C = ['#94894f', '#66763a', '#42592a', '#a3987e'].map(C3);
    const cc = new THREE.Color();
    const bo = C3('#a59b80');

    for (let j = 0; j <= ns; j++) {
      for (let i = 0; i < w; i++) {
        const S0 = s0 + j * 10;
        const P = T.at(S0, LN[i]);
        p.push(P.x, T.ground(P.x, P.z, { s: S0, d: LN[i] }), P.z);
        u.push(P.x / 6, P.z / 6);
        cc.set(0);

        for (const [a, b] of [
          [0, 0],
          [7, 0],
          [-7, 0],
          [0, 7],
          [0, -7],
        ]) {
          cc.add(C[cls(P.x + a, P.z + b)]);
        }

        cc.multiplyScalar(0.2 * (0.92 + rnd() * 0.16));

        if (Math.abs(LN[i]) < 9) {
          cc.lerp(bo, 0.6);
        }

        c.push(
          cc.r,
          cc.g,
          cc.b,
          clamp((560 - Math.abs(LN[i])) / 200, 0, 1) * clamp(Math.min(j, ns - j) / 22, 0, 1),
        );

        if (j < ns && i < w - 1 && (i !== off.length - 1 || S0 >= 640)) {
          const a = j * w + i;
          (Math.max(Math.abs(LN[i]), Math.abs(LN[i + 1])) < 340 && j >= 22 && j < ns - 22
            ? io
            : ix
          ).push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
      }
    }

    const m = mesh(
      p,
      u,
      ix,
      La('#fff', { map: gt, vertexColors: true, transparent: true, side: THREE.DoubleSide }),
    );

    m.renderOrder = -1;
    m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    // il centro è pieno e si disegna dopo alberi e case: niente lavoro sprecato dove è già coperto.
    // Le normali sono quelle dell'insieme
    const G = m.geometry;
    G.setIndex([...ix, ...io]);
    G.computeVertexNormals();
    const O = G.clone();
    G.setIndex(ix);
    O.setIndex(io);

    const o = new THREE.Mesh(
      O,
      La('#fff', { map: gt, vertexColors: true, side: THREE.DoubleSide }),
    );

    o.receiveShadow = true;
    o.renderOrder = 0.5;
    g.add(o);
  },

  // --- asfalto: disegno grande (scie, crepe, bordi) + grana fine ripetuta che piega la luce
  // hw: mezza larghezza della strada, per tenere la grana della misura giusta
  matAsfalto(K, hw = 6) {
    const { q, tex, noise, rnd, R } = K;
    // grana: sassolini in rilievo, normale in RGB e altezza in A
    const n = q ? 256 : 128;
    const H = new Float32Array(n * n);

    for (let i = 0; i < (n * n) / 22; i++) {
      const cx = rnd() * n;
      const cy = rnd() * n;
      const r = R(1.3, 3.3);
      const h = R(0.45, 1);

      for (let y = -4; y <= 4; y++) {
        for (let x = -4; x <= 4; x++) {
          const e = 1 - (x * x + y * y) / (r * r);

          if (e > 0) {
            const k = (((cy + y + n) | 0) % n) * n + (((cx + x + n) | 0) % n);
            H[k] = Math.max(H[k], h * Math.sqrt(e));
          }
        }
      }
    }

    const da = new Uint8Array(n * n * 4);

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const k = y * n + x;
        const a = H[y * n + ((x + 1) % n)] - H[y * n + ((x + n - 1) % n)];
        const b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x];
        const l = 1 / Math.hypot(a, b, 1.1);
        da.set(
          [127.5 - a * l * 127.5, 127.5 - b * l * 127.5, 127.5 + 1.1 * l * 127.5, H[k] * 255],
          k * 4,
        );
      }
    }

    const gr = new THREE.DataTexture(da, n, n);
    gr.wrapS = gr.wrapT = THREE.RepeatWrapping;
    gr.repeat.set((14 * hw) / 6, 28);
    gr.generateMipmaps = true;
    gr.minFilter = THREE.LinearMipmapLinearFilter;
    gr.magFilter = THREE.LinearFilter;
    gr.anisotropy = [1, 4, 8][q];
    gr.needsUpdate = true;
    let me = 0;

    for (const h of H) {
      me += h;
    }

    me /= H.length;

    const crepe = (x, w, h, n, st) => {
      for (let i = 0; i < n; i++) {
        let a = R(0.08, 0.92) * w;
        let y = R(0, h * 0.8);
        const l = R(120, 420);
        x.beginPath();
        x.moveTo(a, y);

        for (let e = y + l; y < e && y < h - 6;) {
          a += R(-13, 13);
          y += R(9, 30);
          x.lineTo(a, Math.min(y, h - 6));
        }

        x.strokeStyle = st;
        x.lineWidth = R(0.8, 1.7);
        x.stroke();
      }
    };

    const W = 512;
    const h = q > 1 ? 2048 : 1024;

    const base = tex(W, h, x => {
      x.fillStyle = '#64615b';
      x.fillRect(0, 0, W, h);
      noise(x, W, h, 15000, ['#48463f', '#837f78', '#716d66', '#53504a'], 4);
      x.save();

      for (const e of [-h, 0, h]) {
        x.setTransform(1, 0, 0, 1, 0, e);
        const r2 = mulberry(5);

        for (let i = 0; i < 26; i++) {
          const px = r2() * W;
          const py = r2() * h;
          const r = 40 + r2() * 130;
          const l = x.createRadialGradient(px, py, 0, px, py, r);
          const k = r2() < 0.5 ? '30,30,34' : '150,146,138';
          l.addColorStop(0, `rgba(${k},.13)`);
          l.addColorStop(1, `rgba(${k},0)`);
          x.fillStyle = l;
          x.fillRect(px - r, py - r, r * 2, r * 2);
        }
      }

      x.restore();

      for (const [a, k, o] of [
        [0.17, 0.055, 0.34],
        [0.33, 0.055, 0.38],
        [0.67, 0.055, 0.38],
        [0.83, 0.055, 0.34],
        [0.25, 0.035, 0.14],
        [0.75, 0.035, 0.14],
      ]) {
        const l = x.createLinearGradient(W * (a - k), 0, W * (a + k), 0);
        l.addColorStop(0, 'rgba(28,28,32,0)');
        l.addColorStop(0.5, `rgba(28,28,32,${o})`);
        l.addColorStop(1, 'rgba(28,28,32,0)');
        x.fillStyle = l;
        x.fillRect(W * (a - k), 0, W * 2 * k, h);
      }

      for (const e of [0, 1]) {
        const l = x.createLinearGradient(e ? W : 0, 0, e ? W * 0.915 : W * 0.085, 0);
        l.addColorStop(0, 'rgba(168,156,132,.62)');
        l.addColorStop(0.55, 'rgba(150,142,124,.3)');
        l.addColorStop(1, 'rgba(150,142,124,0)');
        x.fillStyle = l;
        x.fillRect(e ? W * 0.9 : 0, 0, W * 0.1, h);
      }

      x.fillStyle = 'rgba(20,20,23,.5)';
      x.fillRect(W * 0.5 - 1, 0, 2, h);
      crepe(x, W, h, h / 200, 'rgba(24,23,22,.45)');
      crepe(x, W, h, h / 500, 'rgba(18,17,16,.7)');
    });

    base.anisotropy = q > 1 ? 16 : 8;

    const ru = q
      ? tex(256, 512, (x, w, h) => {
          x.fillStyle = 'rgb(0,226,0)';
          x.fillRect(0, 0, w, h);

          for (const a of [0.17, 0.33, 0.67, 0.83]) {
            const l = x.createLinearGradient(w * (a - 0.06), 0, w * (a + 0.06), 0);
            l.addColorStop(0, 'rgba(0,150,0,0)');
            l.addColorStop(0.5, 'rgba(0,150,0,.85)');
            l.addColorStop(1, 'rgba(0,150,0,0)');
            x.fillStyle = l;
            x.fillRect(w * (a - 0.06), 0, w * 0.12, h);
          }

          for (let i = 0; i < 900; i++) {
            x.fillStyle = `rgba(0,${R(120, 255) | 0},0,.16)`;
            x.fillRect(rnd() * w, rnd() * h, R(2, 26), R(4, 40));
          }
        })
      : null;

    if (ru) {
      ru.colorSpace = THREE.NoColorSpace;
    }

    const mat = (K.asf6 = K.sm({
      map: base,
      envMapIntensity: 0.62,
      roughness: q ? 1 : 0.86,
      ...(q ? { normalMap: gr, normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: ru } : {}),
    }));

    if (q) {
      mat.onBeforeCompile = s => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>\n      ` +
            `{float a=texture2D(normalMap,vNormalMapUv).a,b=` +
            (q > 1 ? 'texture2D(normalMap,vNormalMapUv*.113+.31).a' : me.toFixed(3)) +
            `;diffuseColor.rgb*=(1.+(a-${me.toFixed(3)})*.75)*(1.+(b-${me.toFixed(3)})*.32);}`,
        );
      };
    }

    return mat;
  },

  // rappezzi e gommate: un solo foglio appoggiato sull'asfalto. stendi = un pezzo, posa = disegna
  // tutto
  gomme(K) {
    const { g, tex, rnd, R } = K;

    const at = tex(512, 512, x => {
      x.clearRect(0, 0, 512, 512);

      for (let i = 0; i < 4; i++) {
        x.save();
        x.translate((i & 1) * 128, (i >> 1) * 256);
        x.fillStyle = [
          'rgba(66,64,60,.5)',
          'rgba(128,124,116,.36)',
          'rgba(74,71,67,.42)',
          'rgba(60,58,55,.46)',
        ][i];
        x.fillRect(8, 8, 112, 240);
        x.strokeStyle = 'rgba(30,28,26,.4)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(8, 8);

        for (const [a, b] of [
          [120, 8],
          [120, 248],
          [8, 248],
          [8, 8],
        ]) {
          x.lineTo(a + R(-2, 2), b + R(-2, 2));
        }

        x.stroke();

        for (let k = 0; k < 700; k++) {
          x.fillStyle = rnd() < 0.5 ? 'rgba(130,128,124,.16)' : 'rgba(28,27,26,.16)';
          x.fillRect(R(10, 118), R(10, 246), R(1, 3), R(1, 3));
        }

        x.restore();
      }

      // gomma: striscia piena, sfumata in fondo
      for (let i = 0; i < 4; i++) {
        const px = 256 + i * 64;
        const l = x.createLinearGradient(0, 0, 0, 512);
        l.addColorStop(0, 'rgba(12,12,14,0)');
        l.addColorStop(0.06, `rgba(12,12,14,${0.85 - i * 0.12})`);
        l.addColorStop(0.45, `rgba(12,12,14,${0.6 - i * 0.1})`);
        l.addColorStop(1, 'rgba(12,12,14,0)');
        x.fillStyle = l;

        for (let k = 0; k < 15; k++) {
          x.globalAlpha = R(0.35, 1);
          x.fillRect(px + 12 + k * 2.7, 0, R(1.6, 2.7), 512);
        }

        x.globalAlpha = 1;

        for (let k = 0; k < 120; k++) {
          x.clearRect(px + R(12, 52), R(0, 512), R(1, 4), R(2, 12));
        }
      }
    });

    at.wrapS = at.wrapT = THREE.ClampToEdgeWrapping;
    const dc = new Nastro();

    const stendi = (a, b, d0, d1, w, t, y = 0.005) => {
      const [u0, u1, v0, v1] = t;
      dc.add(
        K.fr(a, b, 5),
        l => {
          const f = (l.s - a) / (b - a);
          const d = lerp(d0, d1, f);
          return [
            [d - w / 2, y],
            [d + w / 2, y],
          ];
        },
        {
          uv: (l, d) => {
            const f = (l - a) / (b - a);
            const c = lerp(d0, d1, f);
            return [lerp(u0, u1, clamp((d - c) / w + 0.5, 0, 1)), lerp(v0, v1, f)];
          },
        },
      );
    };

    return {
      stendi,

      posa() {
        const dm = new THREE.MeshLambertMaterial({
          map: at,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -2,
        });

        dc.mesh(dm, g).renderOrder = 0;
      },
    };
  },

  // vernice consumata
  vernice(K) {
    const { tex, noise, rnd, R } = K;
    return tex(128, 512, (x, w, h) => {
      x.fillStyle = '#e9e7de';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 900, ['#cfccc0', '#fff', '#bdb9ac'], 6);
      x.globalCompositeOperation = 'destination-out';

      for (let i = 0; i < 620; i++) {
        x.globalAlpha = R(0.15, 0.8);
        x.fillRect(rnd() * w, rnd() * h, R(1, 7), R(2, 16));
      }

      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
    });
  },

  asfalto624(K) {
    const { T, g, q, tex, rnd, R, s0, s1 } = K;
    const uv = (l, d) => [(d + 6) / 12, l / 24];
    const mat = this.matAsfalto(K);
    const N = new Nastro();
    N.add(
      K.fr(s0, s1),
      [
        [-6.05, 0],
        [6.05, 0],
      ],
      { uv },
    );
    N.add(
      K.fr(94, 216),
      l => {
        const e = morbido((l.s - 94) / 14) * morbido((216 - l.s) / 20);
        return [
          [-6 - 3.9 * e, -0.012],
          [-5.95, -0.012],
        ];
      },
      { uv },
    );
    N.mesh(mat, g).renderOrder = 0.4;
    // cordolo di terra e ghiaia ai lati
    const br = new Nastro();
    const bt = K.La('#a39a84', { side: THREE.DoubleSide, map: K.con });

    for (const e of [-1, 1]) {
      for (const [a, b] of [[s0, 662]]) {
        br.add(
          K.fr(a, b),
          [
            [e * 5.95, -0.035],
            [e * 7.4, -0.1],
          ],
          { k: 3 },
        );
      }
    }

    br.mesh(bt, g);
    const { stendi, posa } = this.gomme(K);

    for (let i = 0; i < 17; i++) {
      const a = R(-20, 640);
      const k = (rnd() * 4) | 0;
      const w = R(1.2, 3);
      const d = (rnd() < 0.5 ? -1 : 1) * R(1.2, 4);
      const L = R(3, 11);
      stendi(
        a,
        a + L,
        d,
        d,
        w,
        [
          (k & 1) * 0.25 + 0.012,
          (k & 1) * 0.25 + 0.238,
          1 - (k >> 1) * 0.5 - 0.488,
          1 - (k >> 1) * 0.5 - 0.012,
        ],
        0.004,
      );
    }

    // partenze: le strisce vere di una strada usata per le accelerate, larghe come gomme da scooter
    for (let i = 0; i < 30; i++) {
      const l = rnd() < 0.5 ? -2.6 : 2.6;
      const k = (rnd() * 4) | 0;
      const a = R(-1.4, 2.2);
      const d = l + R(-0.75, 0.75);
      const L = R(6, 34);
      stendi(
        a,
        a + L,
        d,
        d + R(-0.25, 0.25),
        R(0.11, 0.17),
        [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, 1, 0],
        0.007,
      );
    }

    for (let i = 0; i < 9; i++) {
      const a = R(40, 600);
      const d = R(-3.4, 3.4);
      const L = R(10, 32);
      const k = (rnd() * 4) | 0;
      const z = R(-0.5, 0.5);

      for (const e of [-0.72, 0.72]) {
        stendi(
          a,
          a + L,
          d + e,
          d + e + z,
          0.19,
          [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, rnd() < 0.5 ? 1 : 0, 0.02],
          0.006,
        );
      }
    }

    posa();
    const vt = this.vernice(K);
    const ln = new Nastro();

    const riga = (a, b, d) =>
      ln.add(
        K.fr(a, b),
        [
          [d, 0.012],
          [d + 0.13, 0.012],
        ],
        { uv: (l, x) => [(x - d) / 0.13, l / 5] },
      );

    for (const d of [-0.2, 0.07]) {
      riga(s0, s1, d);
    }

    riga(s0, 96, -5.05);
    riga(214, s1, -5.05);
    riga(s0, s1, 4.92);
    ln.mesh(
      new THREE.MeshLambertMaterial({
        map: vt,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    ).renderOrder = 1;

    const zt = tex(128, 128, x => {
      x.fillStyle = '#e9e7de';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(128, 64);
      x.lineTo(128, 108);
      x.lineTo(0, 44);
      x.fill();
    });

    const zn = new Nastro();
    zn.add(
      K.fr(136, 196),
      l => {
        const e = morbido((196 - l.s) / 60);
        return [
          [-6.1 - 3 * e, 0.01],
          [-6.1, 0.01],
        ];
      },
      { uv: (l, d) => [(d + 9.1) / 3, l / 3.2] },
    );
    zn.mesh(
      new THREE.MeshLambertMaterial({
        map: zt,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    );
  },
});

Object.assign(Drag.prototype, {
  // --- guardrail a doppia onda con montanti, distanziatori, bulloni e catarifrangenti
  guardrail624(K) {
    const { T, g, q, tex, noise, rnd, R, s0, s1 } = K;

    const zn = tex(256, 64, (x, w, h) => {
      x.fillStyle = '#c3c8cb';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 900, ['#aab0b4', '#dfe3e5', '#989ea2'], 9);
      x.fillStyle = 'rgba(60,62,64,.55)';
      x.fillRect(0, 0, 2, h);
      x.fillStyle = 'rgba(70,72,74,.8)';

      for (const a of [8, 16]) {
        for (const b of [20, 44]) {
          x.beginPath();
          x.arc(a, b, 2, 0, 7);
          x.fill();
        }
      }

      for (let i = 0; i < 7; i++) {
        x.fillStyle = 'rgba(120,74,44,.2)';
        x.fillRect(rnd() * w, rnd() * h, R(3, 20), R(3, 16));
      }
    });

    K.zinco = K.sm({ map: zn, metalness: 0.62, roughness: 0.44 });

    const onda = e =>
      [
        [0, 0.43],
        [-0.03, 0.45],
        [-0.085, 0.485],
        [-0.085, 0.525],
        [-0.02, 0.57],
        [-0.02, 0.61],
        [-0.085, 0.655],
        [-0.085, 0.695],
        [-0.03, 0.73],
        [0, 0.75],
      ].map(([d, y]) => [e * (6.42 + d), y]);

    const N = new Nastro();
    K.tratti = [
      [1, s0, s1, 0],
      [-1, s0, 112, 0],
      [-1, 204, s1, 0],
    ];
    const uv = (l, d, v) => [l / 4, v / 0.5];

    for (const [e, a, b] of K.tratti) {
      N.add(K.fr(a, b), onda(e), { duro: 0, uv });
    }

    N.add(
      K.fr(112, 204),
      l => {
        const o = 3.75 * morbido((l.s - 104) / 14) * morbido((214 - l.s) / 20);
        return onda(-1).map(([d, y]) => [d - o, y]);
      },
      { duro: 0, uv },
    );
    N.mesh(K.zinco, g, 1, q > 0);
    const G = new Geo();
    G.add(box(0.055, 0.98, 0.1), '#c9ced1', M(0, 0.28, 0));
    G.add(box(0.1, 0.2, 0.1), '#aeb4b8', M(0, 0.6, -0.07));
    const P = [];

    for (let v = s0 + 2; v < s1; v += 4) {
      for (const e of [-1, 1]) {
        const o = e < 0 ? 3.75 * morbido((v - 104) / 14) * morbido((214 - v) / 20) : 0;
        P.push([v, e * (6.5 + o), e]);
      }
    }

    const im = new THREE.InstancedMesh(
      G.build(),
      new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.5 }),
      P.length,
    );

    const m = new THREE.Matrix4();
    const t = new THREE.Matrix4();
    P.forEach(([v, d, e], i) => {
      const p = T.at(v, d);
      m.makeRotationY(-p.h + (e < 0 ? Math.PI : 0)).setPosition(p.x, p.y, p.z);
      im.setMatrixAt(i, m);
    });
    im.frustumCulled = false;
    im.castShadow = q > 0;
    g.add(im);
    const C = P.filter((_, i) => i % 6 < 2);

    const ca = new THREE.InstancedMesh(
      box(0.02, 0.1, 0.09),
      new THREE.MeshBasicMaterial({ color: '#fff' }),
      C.length,
    );

    const cc = new THREE.Color();
    C.forEach(([v, d, e], i) => {
      const p = T.at(v, d - e * 0.17);
      m.makeRotationY(-p.h).setPosition(p.x, p.y + 0.6, p.z);
      ca.setMatrixAt(i, m);
      ca.setColorAt(i, cc.set(e > 0 ? '#ff3a22' : '#fff2c8'));
    });
    ca.frustumCulled = false;
    g.add(ca);
  },

  // ringhiera: montanti ripetuti e tre tubi
  ringhiera(K, F, o, y0, h = 1.05, passo = 2.2) {
    const N = (K.rin ||= new Nastro());
    const P = (K.rinP ||= []);

    for (const y of [h * 0.36, h * 0.68, h]) {
      N.add(
        F,
        [
          [o - 0.02, y0 + y - 0.045],
          [o - 0.02, y0 + y],
          [o + 0.02, y0 + y],
          [o + 0.02, y0 + y - 0.045],
        ],
        { duro: 0 },
      );
    }

    let l = F[0].l;

    for (let i = 1; i < F.length; i++) {
      const a = F[i - 1];
      const b = F[i];

      while (l <= b.l) {
        const t = (l - a.l) / (b.l - a.l || 1);
        P.push([
          lerp(a.x, b.x, t) - Math.sin(a.h) * o,
          lerp(a.y, b.y, t) + y0,
          lerp(a.z, b.z, t) + Math.cos(a.h) * o,
          a.h,
          h,
        ]);
        l += passo;
      }
    }
  },

  // --- PARTENZA: cavalcavia dello svincolo. Obliquo di 23°, largo 10,4 m, giunti e pile dove si
  // vedono dall'alto
  cavalcavia624(K) {
    const { T, g, q, road, cls, La, rnd } = K;
    const D = PIOPPO;
    const p0 = T.at(0);
    const av = 9;
    const L = (K.ramp = D.ramp.map(([x, z]) => [x + Math.cos(p0.h) * av, z + Math.sin(p0.h) * av]));
    let lx = 0;
    let b = 1e9;
    let l = 0;
    const du = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);

    for (let i = 0; i < L.length; i++) {
      if (i) {
        l += du(L[i], L[i - 1]);
      }

      const r = du(L[i], [p0.x, p0.z]);

      if (r < b) {
        b = r;
        lx = l;
      }
    }

    const f0 = lx / l;
    const a0 = T.loc(...L[0]);
    const y0 = T.Y(a0.s);
    const yc = T.Y(0) + 7.05;
    const e = L.at(-1);
    const ye = T.dem(...e);
    const ponte = q => q.s > -75 && q.s < 75 && q.d > -49 && q.d < 88;

    const C = road(
      L,
      8.6,
      (c, f) => {
        const u = T.loc(c[0], c[1]);

        if (ponte(u)) {
          return yc - 0.012 * Math.max(0, u.d - 10);
        }

        const a =
          f < f0
            ? lerp(y0, yc - 0.9, morbido((f / f0) * 1.32))
            : lerp(yc, ye, Math.pow((f - f0) / (1 - f0), 1.5));

        return Math.max(a, T.ground(c[0], c[1]) + 0.25);
      },
      (K.asf2 = K.sm({ map: K.asf.map, roughness: 0.92 })),
    );

    const F = C.map(c => {
      const u = T.loc(c[0], c[1]);
      return { x: c[0], z: c[1], h: c[2], l: c[3], y: c[4], d: u.d, s: u.s, k: ponte(u) };
    });

    const B = F.filter(c => c.k);
    const N = (K.st = new Nastro());
    const Gc = (K.gc = new Geo());
    // soletta con cordoli, cinque travi a doppia T
    N.add(B, [
      [-4.3, 0],
      [-4.3, 0.17],
      [-5.2, 0.17],
      [-5.2, -0.34],
      [5.2, -0.34],
      [5.2, 0.17],
      [4.3, 0.17],
      [4.3, 0],
    ]);

    for (const o of [-4.1, -2.05, 0, 2.05, 4.1]) {
      N.add(B, [
        [o - 0.36, -0.34],
        [o - 0.11, -0.52],
        [o - 0.11, -1.18],
        [o - 0.3, -1.32],
        [o - 0.3, -1.56],
        [o + 0.3, -1.56],
        [o + 0.3, -1.32],
        [o + 0.11, -1.18],
        [o + 0.11, -0.52],
        [o + 0.36, -0.34],
      ]);
    }

    // parapetto pieno con copertina nella parte che scavalca la statale, guardrail e ringhiera sul
    // resto
    const pi = B.filter(c => c.d > -49 && c.d < 12);
    const re = B.filter(c => c.d > 8);

    for (const e of [-1, 1]) {
      N.add(pi, [
        [e * 4.92, 0.17],
        [e * 4.92, 1.02],
        [e * 4.84, 1.02],
        [e * 4.84, 1.14],
        [e * 5.26, 1.14],
        [e * 5.26, 1.02],
        [e * 5.18, 1.02],
        [e * 5.18, -0.2],
      ]);
      this.ringhiera(K, re, e * 5.05, 0.17);
      const gu = new Nastro();
    }

    const ra = new Nastro();

    for (const e of [-1, 1]) {
      for (const X of [
        F.filter(c => c.l < re[0].l && !c.k && c.l < pi[0].l),
        F.filter(c => c.l > pi.at(-1).l),
        re,
      ].filter(x => x.length > 1)) {
        ra.add(
          X,
          [
            [e * 4.2, 0.43],
            [e * 4.13, 0.5],
            [e * 4.18, 0.59],
            [e * 4.13, 0.68],
            [e * 4.2, 0.75],
          ],
          { duro: 0 },
        );
      }
    }

    ra.mesh(K.zinco, g, 1, 0);
    // giunti, pulvini allineati alla statale e tre colonne tonde
    const vic = d => B.reduce((a, c) => (Math.abs(c.d - d) < Math.abs(a.d - d) ? c : a));

    const fra = d => {
      let i = B.findIndex((c, k) => k && (c.d - d) * (B[k - 1].d - d) <= 0);

      if (i < 1) {
        return vic(d);
      }

      const a = B[i - 1];
      const c = B[i];
      const t = (d - a.d) / (c.d - a.d);
      return { x: lerp(a.x, c.x, t), y: lerp(a.y, c.y, t), z: lerp(a.z, c.z, t), h: a.h, d };
    };

    K.giu = new Nastro();

    for (const d of [-15, 8.6, 37, 66]) {
      const c = fra(d);
      const u = T.loc(c.x, c.z);
      const h = T.at(u.s).h;

      const m = (x, y, z) =>
        new THREE.Matrix4()
          .makeRotationY(-h)
          .setPosition(
            c.x + Math.cos(h) * x - Math.sin(h) * z,
            y,
            c.z + Math.sin(h) * x + Math.cos(h) * z,
          );

      const yt = c.y - 1.56;
      const co = 2 * Math.cos(c.h - h);
      Gc.add(boxT(11.8, 0.95, 1.5), '#fff', m(0, yt - 0.475, 0));

      for (const o of [-4.2, 0, 4.2]) {
        const gy = T.ground(c.x + Math.cos(h) * o, c.z + Math.sin(h) * o) - 1.2;
        const H = yt - 0.95 - gy;
        const cg = cyl(0.52, 0.52, H, q ? 18 : 10);

        {
          const v = cg.attributes.uv;

          for (let i = 0; i < v.count; i++) {
            v.setXY(i, v.getX(i) * 0.8, (v.getY(i) * H) / 4);
          }
        }

        Gc.add(cg, '#f2efe8', m(o, gy + H / 2, 0));
        Gc.add(boxT(1.7, 0.7, 1.7), '#ddd8cc', m(o, gy + 1.25, 0));
      }

      const n = C3('#1d1d20');
      K.giu.add(
        [-4.3, 4.3].map((o, i) => ({
          x: c.x - Math.sin(c.h) * o - Math.cos(c.h) * o * Math.tan(c.h - h - Math.PI / 2) * 0,
          z: c.z + Math.cos(c.h) * o,
          h: c.h + Math.PI / 2,
          y: c.y,
          l: i * 8,
        })),
        [
          [-0.16, 0.012],
          [0.16, 0.012],
        ],
      );
    }

    // spalle
    for (const c of [B[0], B.at(-1)]) {
      const gy = T.ground(c.x, c.z) - 2;
      const H = c.y - 0.3 - gy;

      if (H > 0.5) {
        Gc.add(
          boxT(1.6, H, 11.2),
          '#fff',
          new THREE.Matrix4().makeRotationY(-c.h).setPosition(c.x, gy + H / 2, c.z),
        );
      }
    }

    // terrapieni sotto le rampe
    const te = new Nastro();

    for (const s of [-1, 1]) {
      let r = [];

      const ch = () => {
        if (r.length > 1) {
          te.add(
            r,
            c => [
              [s * 4.3, -0.1],
              [
                s * 9.6,
                Math.min(
                  -0.2,
                  T.ground(c.x - Math.sin(c.h) * 9.6 * s, c.z + Math.cos(c.h) * 9.6 * s) -
                    0.5 -
                    c.y,
                ),
              ],
            ],
            { duro: 0 },
          );
        }

        r = [];
      };

      for (const c of F) {
        if (c.k || (Math.abs(c.d) < 13 && Math.abs(c.s) < 200)) {
          ch();
        } else {
          r.push(c);
        }
      }

      ch();
    }

    te.mesh((K.terra = La('#7d7f4c', { side: THREE.DoubleSide, map: K.con })), g);
    // bretella di immissione: scende dal cavalcavia e si affianca alla statale prima della
    // zebratura. Quella dall'altra parte è chiusa coi blocchi bianchi
    K.vie = [];

    const br = (P, Y) => {
      K.vie.push(
        P.map(([s, d]) => {
          const p = T.at(s, d);
          return [p.x, p.z];
        }),
      );

      const c = road(
        P.map(([s, d]) => {
          const p = T.at(s, d);
          return [p.x, p.z];
        }),
        4.6,
        (c, f) => Math.max(Y(f), T.ground(c[0], c[1]) + 0.12),
        K.asf2,
      ).map(c => ({ x: c[0], z: c[1], h: c[2], l: c[3], y: c[4] }));

      for (const e of [-1, 1]) {
        te2.add(c, k => {
          const S = [
            [e * 2.3, 0],
            [e * 2.3, 0.22],
            [e * 2.6, 0.22],
            [
              e * 2.7,
              T.ground(k.x - Math.sin(k.h) * 2.7 * e, k.z + Math.cos(k.h) * 2.7 * e) - 0.4 - k.y,
            ],
          ];

          return e > 0 ? S.reverse() : S;
        });
      }

      return c;
    };

    const te2 = N;
    br(
      [
        [25, -50],
        [36, -40],
        [50, -32],
        [68, -25],
        [100, -15.5],
        [128, -10.4],
        [156, -8.4],
      ],
      f => lerp(yc, T.Y(150) - 0.03, morbido(f * 1.02)),
    );

    const ch = br(
      [
        [-150, -13],
        [-110, -18],
        [-60, -20.5],
        [-20, -27],
        [4, -38],
        [19, -50],
      ],
      f => lerp(T.Y(-140), yc, Math.pow(f, 1.4)),
    );

    {
      const c = ch.at(-9);

      for (let i = 0; i < 5; i++) {
        Gc.add(
          boxT(0.55, 0.85, 1.05),
          i % 2 ? '#ffffff' : '#ff6a55',
          new THREE.Matrix4()
            .makeRotationY(-c.h)
            .setPosition(
              c.x - Math.sin(c.h) * (i - 2) * 1.12,
              c.y + 0.42,
              c.z + Math.cos(c.h) * (i - 2) * 1.12,
            ),
        );
      }
    }

    const vm = new THREE.MeshStandardMaterial({
      color: '#d9d3c6',
      map: K.con,
      roughness: 1,
      side: THREE.DoubleSide,
    });

    D.strade.forEach((S, i) => {
      if (i === 3 || i > 4) {
        return;
      }

      const G = c =>
        Math.max(
          ...[-2.4, 0, 2.4].map(k =>
            T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
          ),
        ) + 0.3;

      road(i === 4 ? [...S.slice(1)] : S, 5, G, i < 2 ? K.asf2 : vm);
    });
  },

  // --- ARRIVO: la trincea con i muri e la passerella esattamente sul traguardo dei 605 m
  trincea624(K) {
    const { T, g, q, cls, rnd, R, La } = K;
    const N = K.st;
    const Gc = K.gc;
    const F = K.fr(534, 652, 4);
    const H = s => T.taglio(s);
    const cr = new Nastro();

    for (const e of [-1, 1]) {
      (e > 0 ? cr : N).add(F, l => {
        const h = H(l.s);
        return [
          [e * 7.2, -0.3],
          [e * 7.28, h],
          [e * 7.2, h],
          [e * 7.2, h + 0.14],
          [e * 7.62, h + 0.14],
          [e * 7.62, h - 0.4],
        ];
      });
      this.ringhiera(
        K,
        F.filter(l => H(l.s) > 1.3),
        e * 7.42,
        0,
        1,
      );

      for (let i = K.rinP.length - 1; i >= 0 && !K.rinP[i].t; i--) {
        const p = K.rinP[i];
        const u = T.loc(p[0], p[2]);

        if (u.s < 530 || u.s > 655) {
          break;
        }

        p.t = 1;
        p[1] += H(u.s) + 0.14;
      }
    }

    // la ringhiera segue la cima del muro: i tubi si rifanno qui con l'altezza giusta
    {
      const n = K.rin;
      const b = n.p.length / 3;

      for (let i = 0; i < b; i++) {
        const x = n.p[i * 3];
        const z = n.p[i * 3 + 2];
        const u = T.loc(x, z);

        if (Math.abs(Math.abs(u.d) - 7.42) < 0.2 && u.s > 533 && u.s < 655) {
          n.p[i * 3 + 1] += H(u.s) + 0.14;
        }
      }
    }

    {
      const c = K.cls.clone();
      c.color.set('#ffeccb');
      cr.mesh(c, g, 1, 1);
    }

    // stradina e piazzale in cima al muro di destra
    const up = new Nastro();
    up.add(K.fr(528, 642, 4), l => [
      [7.62, H(l.s) + 0.06],
      [13.6, H(l.s) + 0.06],
    ]);
    up.add(K.fr(596, 618, 4), l => [
      [-12.5, H(l.s) + 0.06],
      [-7.62, H(l.s) + 0.06],
    ]);
    up.mesh((K.grig = La('#9a968d', { map: K.con, side: THREE.DoubleSide })), g);

    // le due stradine che la passerella mette in comunicazione
    for (const P of [
      [
        [606, -12.4],
        [611, -20],
        [604, -31],
        [597, -46],
        [594, -80],
        [592, -112],
      ],
      [
        [604, 13],
        [627, 15],
        [635, 23],
        [631, 38],
        [613, 62],
        [600, 86],
      ],
    ]) {
      const L = P.map(([s, d]) => {
        const p = T.at(s, d);
        return [p.x, p.z];
      });

      K.vie.push(L);
      K.road(
        L,
        3.6,
        c =>
          Math.max(
            ...[-1.8, 0, 1.8].map(k =>
              T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
            ),
          ) + 0.12,
        K.grig,
      );
    }

    // passerella: soletta sottile, due parapetti pieni con la copertina chiara
    const p = T.at(605.7);
    const y = p.y + H(605.7) + 0.12;

    const m = (x, yy, z) =>
      new THREE.Matrix4()
        .makeRotationY(-p.h)
        .setPosition(
          p.x + Math.cos(p.h) * x - Math.sin(p.h) * z,
          yy,
          p.z + Math.sin(p.h) * x + Math.cos(p.h) * z,
        );

    Gc.add(boxT(2.15, 0.36, 18.4), '#fff', m(0, y - 0.18, 0));

    for (const e of [-1, 1]) {
      Gc.add(boxT(0.3, 0.72, 15.2), '#efeade', m(e * 0.86, y - 0.5, 0));
      Gc.add(boxT(0.16, 0.98, 18.4), '#fbf7ee', m(e * 1, y + 0.49, 0));
      Gc.add(boxT(0.28, 0.09, 18.5), '#fff', m(e * 1, y + 1.02, 0));

      for (const z of [-1, 1]) {
        Gc.add(boxT(2.5, 0.5, 0.8), '#e4decf', m(0, y - 0.95, z * 7.5));
      }
    }

    K.pas = { y, p };
  },

  // --- VIADOTTO: tratti da 43,75 m centrati sulle pile, cassone più alto sulla pila e sottile ai
  // giunti
  viadotto624(K) {
    const { T, g, q, rnd, La } = K;
    const N = K.st;
    const Gc = K.gc;
    const A = 665;
    const P = 43.75;
    const pil = [];
    const giu = [];

    for (let v = A; v < K.s1; v += P) {
      giu.push(v);

      if (v + P / 2 < K.s1) {
        pil.push(v + P / 2);
      }
    }

    const hh = s => {
      const t = ((((s - A) / P) % 1) + 1) % 1;
      const u = 1 - Math.abs(2 * t - 1);
      return 1.35 + 1.75 * Math.pow(u, 1.7);
    };

    const F = K.fr(A - 3, K.s1, 5, [...giu, ...pil]);
    N.add(F, l => {
      const h = hh(l.s);
      return [
        [-6.05, -0.02],
        [-6.05, 0.17],
        [-6.95, 0.17],
        [-6.95, -0.3],
        [-3.9, -0.58],
        [-3.1, -h],
        [3.1, -h],
        [3.9, -0.58],
        [6.95, -0.3],
        [6.95, 0.17],
        [6.05, 0.17],
        [6.05, -0.02],
      ];
    });

    for (const e of [-1, 1]) {
      this.ringhiera(K, F, e * 6.78, 0.17, 1.1, 2.4);
    }

    const at = (v, x, yy, z) => {
      const p = T.at(v);
      return new THREE.Matrix4()
        .makeRotationY(-p.h)
        .setPosition(
          p.x + Math.cos(p.h) * x - Math.sin(p.h) * z,
          yy,
          p.z + Math.sin(p.h) * x + Math.cos(p.h) * z,
        );
    };

    for (const v of pil) {
      const p = T.at(v);

      const gy =
        Math.min(
          ...[-3, 0, 3].map(d => {
            const a = T.at(v, d);
            return T.ground(a.x, a.z);
          }),
        ) - 1.5;

      const yt = p.y - hh(v);
      const H = yt - gy;

      if (H < 1) {
        continue;
      }

      Gc.add(boxT(2.5, H, 5), '#fff', at(v, 0, gy + H / 2, 0));

      for (const e of [-1, 1]) {
        const c = cyl(1.25, 1.25, H, q ? 14 : 8);
        const u = c.attributes.uv;

        for (let i = 0; i < u.count; i++) {
          u.setXY(i, u.getX(i) * 2, (u.getY(i) * H) / 4);
        }

        Gc.add(c, '#fff', at(v, 0, gy + H / 2, e * 2.5));
      }

      Gc.add(boxT(3.1, 0.7, 7.9), '#ece7db', at(v, 0, yt - 0.35, 0));
      Gc.add(boxT(5, 1.4, 9), '#cfc9bb', at(v, 0, gy + 1.2, 0));
    }

    // spalla e muri d'ala, con la stradina che passa sotto la prima campata
    {
      const p = T.at(A - 3);
      const gy = p.y - 10.5;
      const H = p.y - 0.3 - gy;
      Gc.add(boxT(2, H, 14), '#fff', at(A - 4, 0, gy + H / 2, 0));

      for (const e of [-1, 1]) {
        Gc.add(boxT(13, H - 1, 0.8), '#f3efe5', at(A - 10, 0, gy + (H - 1) / 2, e * 7.05));
      }
    }

    // giunti di dilatazione: gomma scura e profili d'acciaio
    for (const v of giu) {
      if (v > A - 1) {
        K.giu.add(K.fr(v - 0.24, v + 0.24, 99), [
          [-6.05, 0.011],
          [6.05, 0.011],
        ]);
      }
    }

    K.giu.mesh(
      La('#232327', {
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    );
    const ac = new Nastro();

    for (const v of giu) {
      for (const e of [-0.28, 0.24]) {
        ac.add(K.fr(v + e, v + e + 0.04, 99), [
          [-6.05, 0.016],
          [6.05, 0.016],
        ]);
      }
    }

    ac.mesh(K.zinco, g);
    // tutto il calcestruzzo in due disegni, le ringhiere in due
    N.mesh(K.cls, g, 1, 1);

    {
      const m = new THREE.Mesh(Gc.build(), K.cls.clone());
      m.material.vertexColors = true;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }

    K.rin.mesh(K.zinco, g, 1, 0);
    const R = K.rinP;
    const im = new THREE.InstancedMesh(box(0.05, 1, 0.05).translate(0, 0.5, 0), K.zinco, R.length);
    const m = new THREE.Matrix4();
    R.forEach((p, i) => {
      m.makeRotationY(-p[3])
        .scale(_v3s.set(1, p[4], 1))
        .setPosition(p[0], p[1], p[2]);
      im.setMatrixAt(i, m);
    });
    im.frustumCulled = false;
    g.add(im);
  },
});

const _v3s = new THREE.Vector3();
Object.assign(Drag.prototype, {
  // --- case: posizione e misura dalle foto. Facciate a moduli con persiane, balconi e portoni;
  // tetti in coppi
  case624(K) {
    const T = K.T;
    const D = PIOPPO;
    // elenco: le case riconosciute, meno i falsi positivi (terra nuda nell'ansa dello svincolo),
    // più quelle vicine all'arrivo che mancavano
    const H = [];

    for (let i = 0; i < D.case.length; i += 5) {
      const [x, z, l, w, a] = D.case.slice(i, i + 5);
      const u = T.loc(x, z);

      if (
        (u.s > -112 && u.s < -48 && u.d > 18 && u.d < 62) ||
        (u.s > 40 && u.s < 64 && u.d > 28 && u.d < 50)
      ) {
        continue;
      }

      H.push([x, z, l, w, -a / 100, u]);
    }

    for (const [s, d, l, w, an, h] of [
      [548, -31, 14, 10, 0.55, 6.4],
      [574, -52, 17, 12, 0.1, 7],
      [586, -48, 12, 12, 0.2, 6.6],
      [624, -23, 9, 6, 0.1, 3.4],
      [590, 22, 7, 5, 0.3, 3],
      [-32, -60, 20, 11, 0.6, 7],
      [-14, -68, 16, 11, 0.6, 7],
      [-48, -52, 18, 12, 0.6, 7],
      [596, 60, 10, 7, 0.1, 5.5],
    ]) {
      const p = T.at(s, d);
      H.push([p.x, p.z, l, w, -(p.h + an), { s, d }, h]);
    }

    this.caseSu(K, H);
  },

  // H: elenco di [x, z, lunghezza, larghezza, angolo, {s,d}, altezza facoltativa, colore del tetto
  // piano facoltativo]
  caseSu(K, H) {
    const { T, g, q, tex, noise, rnd, R, La } = K;
    const PI2 = Math.PI / 2;

    // facciate: intonaco chiaro che prende il colore della casa. 0 liscio, 1 persiane verdi aperte,
    // 2 tapparella, 3 portafinestra, 4 portone, 5 garage, 6 finestrella, 7 persiane chiuse
    const fa = tex(1024, 512, x => {
      x.fillStyle = '#f6f3ec';
      x.fillRect(0, 0, 1024, 512);
      noise(x, 1024, 512, 9000, ['#fff', '#dcd6c8', '#cbc3b2'], 6);

      for (let i = 0; i < 60; i++) {
        const px = R(0, 1024);
        const py = R(0, 400);
        const l = x.createLinearGradient(0, py, 0, py + 110);
        l.addColorStop(0, 'rgba(96,84,66,.2)');
        l.addColorStop(1, 'rgba(96,84,66,0)');
        x.fillStyle = l;
        x.fillRect(px, py, R(3, 12), 110);
      }

      const in_ = (i, f) => {
        x.save();
        x.translate((i % 4) * 256, (i >> 2) * 256);
        f();
        x.restore();
      };

      const vetro = (a, b, w, h) => {
        const l = x.createLinearGradient(a, b, a + w, b + h);
        l.addColorStop(0, '#5d7285');
        l.addColorStop(0.45, '#26313b');
        l.addColorStop(1, '#141b22');
        x.fillStyle = l;
        x.fillRect(a, b, w, h);
        x.strokeStyle = '#ece8de';
        x.lineWidth = 5;
        x.strokeRect(a, b, w, h);
        x.beginPath();
        x.moveTo(a + w / 2, b);
        x.lineTo(a + w / 2, b + h);
        x.stroke();
      };

      const per = (a, b, w, h, c) => {
        x.fillStyle = 'rgba(30,26,20,.35)';
        x.fillRect(a + 5, b + 6, w, h);
        x.fillStyle = c;
        x.fillRect(a, b, w, h);
        x.fillStyle = 'rgba(0,0,0,.28)';

        for (let y = b + 6; y < b + h - 5; y += 7) {
          x.fillRect(a + 4, y, w - 8, 3);
        }
      };

      const corn = (a, b, w, h) => {
        x.fillStyle = '#e3dccb';
        x.fillRect(a - 12, b - 12, w + 24, h + 22);
        x.fillStyle = 'rgba(60,50,38,.32)';
        x.fillRect(a - 16, b + h + 10, w + 34, 8);
        x.fillStyle = '#fbf8f0';
        x.fillRect(a - 18, b + h + 2, w + 36, 9);
      };

      in_(1, () => {
        corn(88, 64, 80, 112);
        vetro(88, 64, 80, 112);
        per(44, 62, 42, 116, '#41634b');
        per(170, 62, 42, 116, '#41634b');
      });
      in_(2, () => {
        corn(80, 66, 96, 108);
        vetro(80, 66, 96, 108);
        x.fillStyle = '#b99e76';
        x.fillRect(80, 66, 96, 54);
        x.fillStyle = 'rgba(0,0,0,.2)';

        for (let y = 70; y < 120; y += 7) {
          x.fillRect(80, y, 96, 2);
        }
      });
      in_(3, () => {
        corn(78, 56, 100, 200);
        vetro(78, 56, 100, 200);
        per(34, 54, 42, 202, '#6d4a30');
        per(180, 54, 42, 202, '#6d4a30');
      });
      in_(4, () => {
        corn(84, 60, 88, 196);
        x.fillStyle = '#5a3a24';
        x.fillRect(84, 60, 88, 196);
        x.fillStyle = '#432a19';

        for (const a of [92, 132]) {
          for (const b of [72, 140, 206]) {
            x.fillRect(a, b, 32, 44);
          }
        }
      });
      in_(5, () => {
        x.fillStyle = '#d8d1c0';
        x.fillRect(26, 62, 204, 194);
        x.fillStyle = '#8d9695';
        x.fillRect(36, 72, 184, 184);
        x.fillStyle = 'rgba(0,0,0,.22)';

        for (let y = 80; y < 256; y += 13) {
          x.fillRect(36, y, 184, 3);
        }
      });
      in_(6, () => {
        corn(104, 84, 48, 60);
        vetro(104, 84, 48, 60);
      });
      in_(7, () => {
        corn(86, 64, 84, 112);
        per(86, 64, 41, 112, '#5b4431');
        per(129, 64, 41, 112, '#5b4431');
      });
    });

    fa.anisotropy = q ? 8 : 2;

    const co = tex(256, 256, x => {
      x.fillStyle = '#e8d9cc';
      x.fillRect(0, 0, 256, 256);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const v = (205 + R(-34, 40)) | 0;
          const X = c * 32;
          const Y = r * 32;
          const l = x.createLinearGradient(X, 0, X + 32, 0);
          l.addColorStop(0, 'rgb(70,56,48)');
          l.addColorStop(0.18, `rgb(${v - 30},${v - 46},${v - 56})`);
          l.addColorStop(0.5, `rgb(${v + 14},${v},${v - 12})`);
          l.addColorStop(0.85, `rgb(${v - 46},${v - 60},${v - 68})`);
          l.addColorStop(1, 'rgb(60,48,42)');
          x.fillStyle = l;
          x.fillRect(X, Y, 32, 32);
          x.fillStyle = 'rgba(40,28,22,.55)';
          x.fillRect(X, Y + 28, 32, 4);
        }
      }

      noise(x, 256, 256, 1400, ['#7b705f', '#fff', '#5e5647'], 5);
    });

    const A = { p: [], n: [], u: [], c: [] };
    const G = new Geo();

    const Q = (G, a, b, c, d, n, uv, col) => {
      for (const [v, i] of [
        [a, 0],
        [b, 1],
        [c, 2],
        [a, 0],
        [c, 2],
        [d, 3],
      ]) {
        G.p.push(...v);
        G.n.push(...n);
        G.u.push(...uv[i]);
        G.c.push(...col);
      }
    };

    const wa = new Geo();
    const ro = new Geo();
    const ex = new Geo();

    const col = [
      '#ecdcbc',
      '#f2ead8',
      '#e6c9a0',
      '#f5f1e6',
      '#dfb993',
      '#e9d3b4',
      '#f0dfb0',
      '#e8b98f',
      '#f7efe0',
    ];

    const ct = ['#c06a45', '#c97a53', '#b3603f', '#c57556', '#b66a4b'];

    for (const [x, z, l, w, a, u, hf, pi] of H) {
      const dd = Math.abs(u.d);

      if (!hf && (dd > 520 || (u.s > -420 && u.s < 1150 && dd < 13 + w * 0.2))) {
        continue;
      }

      const vi = dd < 95 && u.s > -160 && u.s < 1000;
      const H0 = hf || (l * w > 150 && rnd() < 0.6 ? R(6.2, 7.4) : R(3.3, 6.4));

      const gz = [
        [0, 0],
        [l / 2, 0],
        [-l / 2, 0],
        [0, w / 2],
        [0, -w / 2],
      ].map(([p, v]) => T.ground(x + p, z + v));

      const gy = Math.min(...gz);
      const top = Math.max(T.ground(x, z, u), (gy + Math.max(...gz)) / 2) + H0;
      const m = M(x, 0, z, 0, a, 0);

      const tr = (p, y, v) => {
        const e = new THREE.Vector3(p, y, v).applyMatrix4(m);
        return [e.x, e.y, e.z];
      };

      const cl = C3(col[(rnd() * col.length) | 0]);
      const W = l * 0.47;
      const Z = w * 0.47;
      const nf = Math.max(1, Math.round(H0 / 3.1));
      const fh = H0 / nf;

      const lati = [
        [
          [-W, Z],
          [W, Z],
          [0, 1],
        ],
        [
          [W, -Z],
          [-W, -Z],
          [0, -1],
        ],
        [
          [W, Z],
          [W, -Z],
          [1, 0],
        ],
        [
          [-W, -Z],
          [-W, Z],
          [-1, 0],
        ],
      ];

      lati.forEach(([P, E, N], k) => {
        const L = Math.hypot(P[0] - E[0], P[1] - E[1]);
        const n = Math.max(1, Math.round(L / (dd < 230 ? 3.3 : 6.5)));
        const no = tr(N[0], 0, N[1]).map((v, i) => v - tr(0, 0, 0)[i]);
        const por = (rnd() * n) | 0;

        for (let f = -1; f < nf; f++) {
          const b = f < 0 ? gy - 1 : top - (nf - f) * fh;
          const t = f < 0 ? top - nf * fh : b + fh;

          if (t - b < 0.05) {
            continue;
          }

          const ba = f < 0 ? 0.82 : 1;
          const c = [cl.r * ba, cl.g * ba, cl.b * ba];

          if (f < 0) {
            Q(
              wa,
              tr(P[0], b, P[1]),
              tr(E[0], b, E[1]),
              tr(E[0], t, E[1]),
              tr(P[0], t, P[1]),
              no,
              [
                [0.02, 0.52],
                [0.22, 0.52],
                [0.22, 0.98],
                [0.02, 0.98],
              ],
              c,
            );
            continue;
          }

          for (let i = 0; i < n; i++) {
            const A = i / n;
            const B = (i + 1) / n;
            const p = [lerp(P[0], E[0], A), lerp(P[1], E[1], A)];
            const e = [lerp(P[0], E[0], B), lerp(P[1], E[1], B)];
            const r = rnd();

            const ti =
              f === 0 && i === por && k < 2
                ? r < 0.6
                  ? 4
                  : 5
                : r < 0.2
                  ? 0
                  : r < 0.42
                    ? 1
                    : r < 0.6
                      ? 2
                      : r < 0.78
                        ? f
                          ? 3
                          : 7
                        : r < 0.9
                          ? 7
                          : 6;

            const u0 = (ti % 4) / 4 + 0.004;
            const v0 = 1 - ((ti >> 2) + 1) / 2 + 0.006;
            const u1 = u0 + 0.242;
            const v1 = v0 + 0.488;
            Q(
              wa,
              tr(p[0], b, p[1]),
              tr(e[0], b, e[1]),
              tr(e[0], t, e[1]),
              tr(p[0], t, p[1]),
              no,
              [
                [u0, v0],
                [u1, v0],
                [u1, v1],
                [u0, v1],
              ],
              c,
            );

            if (ti === 3 && vi) {
              const mx = (p[0] + e[0]) / 2;
              const mz = (p[1] + e[1]) / 2;
              const lw = Math.min(3, (L / n) * 0.95);

              const bx = (sx, sy, sz, px, py, pz, cc) =>
                ex.add(
                  box(sx, sy, sz),
                  cc,
                  new THREE.Matrix4().multiplyMatrices(
                    M(
                      ...tr(mx + N[0] * 0.55, b + py, mz + N[1] * 0.55),
                      0,
                      a + (N[0] ? PI2 : 0),
                      0,
                    ),
                    M(px, 0, pz),
                  ),
                );

              bx(lw, 0.14, 1.1, 0, 0, 0, '#d9d2c3');

              for (const y of [0.55, 1]) {
                bx(lw, 0.04, 0.04, 0, y, N[1] || -N[0] ? 0.5 * (N[1] || -N[0]) : 0.5, '#3a3f42');
              }

              for (let j = 0; j <= 6; j++) {
                bx(0.03, 0.95, 0.03, -lw / 2 + (j * lw) / 6, 0.5, 0.5 * (N[1] || -N[0]), '#3a3f42');
              }
            }
          }
        }
      });
      // tetto a padiglione con gronda; ogni tanto terrazza piana con parapetto e serbatoio
      const cr = C3(ct[(rnd() * 5) | 0]);
      const kr = [cr.r * 1.12, cr.g * 1.12, cr.b * 1.12];

      if (!pi && (hf || rnd() < 0.82 || !vi)) {
        const rh = Math.min(2.1, w * 0.17);
        const Lx = l / 2 + 0.4;
        const Qz = w / 2 + 0.4;
        const rd = Math.max(0.2, Lx - Qz);

        const V = [
          [-Lx, 0, -Qz],
          [Lx, 0, -Qz],
          [Lx, 0, Qz],
          [-Lx, 0, Qz],
          [-rd, rh, 0],
          [rd, rh, 0],
        ];

        for (const F of [
          [3, 2, 5, 4],
          [1, 0, 4, 5],
          [0, 3, 4],
          [2, 1, 5],
        ]) {
          const P = F.map(i => V[i]);
          const a_ = new THREE.Vector3(...P[0]);
          const b_ = new THREE.Vector3(...P[1]);
          const c_ = new THREE.Vector3(...P[2]);
          const ux = b_.clone().sub(a_).normalize();
          const n_ = ux.clone().cross(c_.clone().sub(a_)).normalize();
          const vx = n_.clone().cross(ux);

          const UV = P.map(p => {
            const d = new THREE.Vector3(...p).sub(a_);
            return [d.dot(ux) / 1.9, d.dot(vx) / 1.9];
          });

          const Nn = n_.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(a));
          const X = P.map(p => tr(p[0], top + p[1], p[2]));

          for (const t of F.length === 4
            ? [
                [0, 1, 2],
                [0, 2, 3],
              ]
            : [[0, 1, 2]]) {
            for (const i of t) {
              ro.p.push(...X[i]);
              ro.n.push(Nn.x, Nn.y, Nn.z);
              ro.u.push(...UV[i]);
              ro.c.push(...kr);
            }
          }
        }

        if (dd < 230) {
          ex.add(box(Lx * 2, 0.2, Qz * 2), '#cdbfa8', M(x, top - 0.08, z, 0, a, 0));

          if (rnd() < 0.5) {
            const cm = new THREE.Matrix4().multiplyMatrices(
              M(x, top + rh * 0.7, z, 0, a, 0),
              M(l * 0.2, 0.4, w * 0.12),
            );

            ex.add(box(0.65, 1.5, 0.65), '#d2c2a6', cm);
            ex.add(
              box(0.85, 0.12, 0.85),
              '#a9684a',
              new THREE.Matrix4().multiplyMatrices(cm, M(0, 0.8, 0)),
            );
          }

          if (rnd() < 0.2) {
            for (let i = 0; i < 3; i++) {
              ex.add(
                box(1, 0.06, 1.7),
                '#1c2a44',
                new THREE.Matrix4().multiplyMatrices(
                  M(x, top + rh * 0.52, z, 0, a, 0),
                  M(-l * 0.12 + i * 1.08, 0.12, w * 0.24, Math.atan2(rh, Qz)),
                ),
              );
            }
          }
        }
      } else {
        ex.add(box(l * 0.96, 0.9, w * 0.96), '#e6dcc6', M(x, top + 0.1, z, 0, a, 0));
        ex.add(box(l * 0.9, 0.1, w * 0.9), pi || '#b9ab94', M(x, top + 0.52, z, 0, a, 0));

        if (!pi) {
          ex.add(cyl(0.6, 0.6, 1.3, 10), '#3f78a8', M(x + 1, top + 1.2, z, 0, 0, 0));
        }
      }
    }

    const ag = (G, m) => {
      const o = new THREE.Mesh(G.build(), m);
      o.castShadow = q > 0;
      o.receiveShadow = true;
      g.add(o);
    };

    ag(wa, La('#fff', { map: fa, vertexColors: true, side: THREE.DoubleSide }));
    ag(ro, La('#fff', { map: co, vertexColors: true, side: THREE.DoubleSide }));
    ag(ex, La('#fff', { vertexColors: true }));
  },

  // --- alberi, cespugli, erba, rampicanti. La camera resta sulla strada: il dettaglio dipende da
  // quanto ogni pianta è lontana dal bordo
  // pianta: un mucchio di piante uguali, senza versioni. fette: il bosco vero e proprio. pino(p)
  // sceglie la specie, mis(ulivo) la misura, tono il colore
  piante(K, mat, mal) {
    const { T, g, q, rnd, R } = K;
    const boschi = this.boschi;
    const m = new THREE.Matrix4();
    const cc = new THREE.Color();
    const Qt = new THREE.Quaternion();
    const Po = new THREE.Vector3();
    const Sc = new THREE.Vector3();

    const pianta = (geo, P, sc, colr, om = 1, ma = mat) => {
      if (!P.length) {
        return geo.dispose();
      }

      const im = new THREE.InstancedMesh(geo, ma, P.length);
      P.forEach((p, i) => {
        const s = sc(p);
        m.compose(
          Po.set(p[0], T.ground(p[0], p[1], p[4]) - 0.12, p[1]),
          Qt.setFromAxisAngle(_up, rnd() * 6.3),
          Sc.set(s, s * R(0.86, 1.16), s),
        );
        im.setMatrixAt(i, m);
        im.setColorAt(i, colr(cc, p));
      });
      im.castShadow = q > 0 && !!om;
      im.receiveShadow = true;
      im.frustumCulled = false;
      g.add(im);
      return im;
    };

    const fette = (F, pino, mis, tono) => {
      // bosco a fette lungo la strada. Accanto alla strada tre versioni, in mezzo due, lontano
      // sempre quella leggera; davanti alla camera si accende una sola versione per fetta
      for (const tipo of ['ulivo', 'pino']) {
        const O = tipo === 'ulivo';
        const ge = [0, 1, 2].map(l => VERDE.albero(tipo, l, O ? 11 + l : 14 + l));
        const us = [0, 0, 0];
        const Z = {};
        const lon = [];

        for (const p of F) {
          if (pino(p) === O) {
            continue;
          }

          const fa = p[5] < 30 ? 0 : p[5] < [60, 85, 120][q] ? 1 : 2;

          if (fa === 2) {
            lon.push(p);
            continue;
          }

          const w = fa ? 120 : 60;
          const k = fa + '_' + Math.floor(p[4].s / w);
          (Z[k] ||= Object.assign([], {
            fa,
            a: Math.floor(p[4].s / w) * w,
            b: (Math.floor(p[4].s / w) + 1) * w,
          })).push(p);
        }

        const sc = mis(O);

        for (const P of Object.values(Z)) {
          const n = P.length;
          const A = new THREE.InstancedMesh(ge[P.fa], P.fa ? mal : mat, n);
          const ms = [P.fa ? null : A];
          P.forEach((p, i) => {
            const s = sc(p);
            m.compose(
              Po.set(p[0], T.ground(p[0], p[1], p[4]) - 0.12, p[1]),
              Qt.setFromAxisAngle(_up, rnd() * 6.3),
              Sc.set(s, s * R(0.86, 1.16), s),
            );
            A.setMatrixAt(i, m);
            A.setColorAt(i, tono(cc, p));
          });

          for (let l = 1; l < 3; l++) {
            if (l === P.fa) {
              ms.push(A);
              continue;
            }

            const B = new THREE.InstancedMesh(ge[l], mal, n);
            B.instanceMatrix = A.instanceMatrix;
            B.instanceColor = A.instanceColor;
            ms.push(B);
          }

          ms.forEach((o, l) => {
            if (!o) {
              return;
            }

            us[l] = 1;
            o.userData.fetta = 1;
            o.visible = false;
            o.castShadow = q > 0 && l < 2;
            o.receiveShadow = l < 2;
            o.computeBoundingSphere();
            g.add(o);
          });
          boschi.push({ a: P.a, b: P.b, ms });
        }

        if (lon.length) {
          us[2] = 1;
          pianta(ge[2], lon, sc, tono, 0, mal).receiveShadow = false;
        }

        us.forEach((u, l) => u || ge[l].dispose());
      }
    };

    return { pianta, fette, m, cc, Qt, Po, Sc };
  },

  verde624(K) {
    const { T, g, q, rnd, R } = K;
    const D = PIOPPO;
    const Cn = D.cls.d;
    const mat = VERDE.materiale(q);
    const mal = LUCE2 ? VERDE.leggero(q, mat.map, this.def, this.sunV) : mat;
    const cls = K.clsAt;
    const cap = [800, 1900, 3200][q];
    const F = [];
    this.boschi = [];

    const str = [K.ramp, ...K.vie, ...D.strade].flatMap(S =>
      S.slice(1).flatMap((b, i) => {
        const a = S[i];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
        return Array.from({ length: n }, (_, k) => [
          lerp(a[0], b[0], k / n),
          lerp(a[1], b[1], k / n),
        ]);
      }),
    );

    const libera = (x, z, l) =>
      !str.some(r => Math.abs(r[0] - x) < 7 && Math.abs(r[1] - z) < 7) &&
      !(l.s > 524 && l.s < 646 && Math.abs(l.d) < 15.5) &&
      !(l.s > 662 && Math.abs(l.d) < 10);

    for (let j = 0; j < D.cls.h; j++) {
      for (let i = 0; i < D.cls.w; i++) {
        const x0 = D.cls.x + i * Cn;
        const z0 = D.cls.z + j * Cn;
        const c = cls(x0 + 6, z0 + 6);

        if (c === 3) {
          continue;
        }

        const w = T.loc(x0 + 6, z0 + 6);
        const vi = Math.abs(w.d) < 95 && w.s > -130 && w.s < 1000;

        const n =
          c === 2
            ? vi
              ? 5
              : Math.abs(w.d) < 120
                ? 3
                : 2
            : c === 1
              ? vi
                ? 2 + (rnd() < 0.7)
                : rnd() < 0.9
                  ? 1
                  : 0
              : vi
                ? (rnd() < 0.8 ? 1 : 0) + (rnd() < 0.4 ? 1 : 0)
                : rnd() < 0.25
                  ? 1
                  : 0;

        for (let k = 0; k < n; k++) {
          const x = x0 + rnd() * Cn;
          const z = z0 + rnd() * Cn;
          const l = T.loc(x, z);
          const d = Math.abs(l.d);

          if (
            d < (T.via(l.s) ? 9.5 : l.s > 90 && l.s < 220 && l.d < 0 ? 13.5 : 9.6) ||
            d > 420 ||
            l.s < -300 ||
            Math.hypot(x, z) < 17 ||
            !libera(x, z, l)
          ) {
            continue;
          }

          F.push([x, z, d + (l.s < -110 ? 120 : 0), c, l, d]);
        }
      }
    }

    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, cap);
    const P_ = this.piante(K, mat, mal);
    const { pianta, m, cc, Qt, Po, Sc } = P_;

    const tono = (c, p) =>
      c.setHSL(
        0.15 + rnd() * 0.1,
        0.06 + rnd() * 0.14,
        p[3] === 2 ? 0.66 + rnd() * 0.2 : 0.76 + rnd() * 0.2,
      );

    P_.fette(
      F,
      p => p[3] === 2 && (p[4].d < -140 || (((p[0] * 7.3) % 1) + 1) % 1 < 0.12),
      O => (O ? p => (p[3] === 2 ? R(1.05, 2) : R(0.7, 1.15)) : () => R(0.8, 1.35)),
      tono,
    );

    // cespugli e macchia lungo la strada
    const lat = (a, b, d0, d1) => {
      let v;
      let e;
      let d;

      for (let i = 0; i < 30; i++) {
        v = R(a, b);
        e = rnd() < 0.5 ? -1 : 1;
        d = e * (d0 + (d1 - d0) * rnd() ** 1.6);

        if (
          T.via(v) > 0 ||
          (e < 0 && v > 92 && v < 222 && d > -11.5) ||
          (v > 528 && v < 650 && Math.abs(d) < 15) ||
          (Math.abs(v) < 9 && Math.abs(d) > 6)
        ) {
          continue;
        }

        break;
      }

      const p = T.at(v, d);
      return [p.x, p.z, 0, 0, { s: v, d }];
    };

    const ce = new Geo();
    VERDE.croce(ce, 6, 1.7, 1.25, 3, -0.08, [1, 1, 1], 0.4);
    pianta(
      ce.build(),
      Array.from({ length: [160, 420, 700][q] }, () => lat(-120, 980, 7.7, 15)),
      () => R(0.45, 1.35),
      c => c.setHSL(R(0.1, 0.2), R(0.08, 0.26), R(0.6, 0.92)),
      0,
    );

    // macchia sulle scarpate, leggera: riempie il sottobosco come nella foto
    {
      const mc = new Geo();
      const v = [];
      VERDE.croce(mc, 6, 3.4, 2.1, 2, -0.2, [1, 1, 1], 0.5);

      for (let i = 0; i < [500, 1500, 2600][q]; i++) {
        const s = R(-140, 1000);
        const d = (rnd() < 0.5 ? -1 : 1) * R(9.5, 85);
        const p = T.at(s, d);
        const u = { s, d };

        if (cls(p.x, p.z) === 3 || (T.via(s) && Math.abs(d) < 10) || !libera(p.x, p.z, u)) {
          continue;
        }

        v.push([p.x, p.z, 0, 0, u]);
      }

      const im = pianta(
        mc.build(),
        v,
        () => R(0.5, 1.25),
        c => c.setHSL(R(0.16, 0.27), R(0.1, 0.28), R(0.42, 0.78)),
        0,
        mal,
      );

      if (im) {
        im.receiveShadow = false;
      }
    }

    // erba a bordo strada, fitta vicino al guardrail
    const er = new Geo();
    VERDE.croce(er, 3, 0.95, 0.62, 2, -0.05, [1, 1, 1], 0);
    pianta(
      er.build(),
      Array.from({ length: [700, 2600, 5200][q] }, () => lat(-70, 760, 6.65, 11)),
      () => R(0.5, 1.35),
      c => c.setHSL(R(0.09, 0.15), R(0.08, 0.3), R(0.62, 0.96)),
      0,
    );
    // rampicanti che scendono dai muri della trincea, di più a sinistra come nella realtà
    const ri = new Geo();
    const [u, v, w, h] = VERDE.uv(7);

    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      ri.p.push(i * 0.9, -1.9 * (1 - j) + 0.22, -0.12 * (1 - j));
      ri.n.push(0, 0.45, -0.9);
      ri.u.push(u + w * (0.02 + (0.45 * (i + 1)) / 2), v + h * j);
      ri.c.push(...[1, 1, 1].map(x => x * (0.72 + 0.3 * j)));
    }

    const S = [];

    for (let s = 538; s < 642; s += R(0.7, 1.7)) {
      for (const e of [-1, 1]) {
        const H = T.taglio(s);

        if (H < 1 || Math.abs(s - 605.7) < 2.2 || rnd() > (e < 0 ? 0.92 : 0.26)) {
          continue;
        }

        S.push([s, e, H]);
      }
    }

    const im = new THREE.InstancedMesh(ri.build(), mat, S.length);
    S.forEach(([s, e, H], i) => {
      const p = T.at(s, e * 7.16);
      const k = R(0.6, 1) * Math.min(1.7, H / 2.1);
      m.compose(
        Po.set(p.x, p.y + H + 0.1, p.z),
        Qt.setFromAxisAngle(_up, -p.h + (e < 0 ? Math.PI : 0)),
        Sc.set(R(0.8, 1.5), k, 1),
      );
      im.setMatrixAt(i, m);
      im.setColorAt(i, cc.setHSL(R(0.16, 0.25), R(0.06, 0.2), R(0.62, 0.95)));
    });
    im.frustumCulled = false;
    im.receiveShadow = true;
    g.add(im);
    const cp = new Geo();
    VERDE.croce(cp, 6, 1.7, 1.25, 3, -0.08, [1, 1, 1], 0.4);
    const Z = [];

    for (let s = 536; s < 648; s += R(1.2, 3)) {
      Z.push([s, -1]);
    }

    for (let s = 610; s < 650; s += R(1.5, 4)) {
      Z.push([s, 1]);
    }

    const ic = new THREE.InstancedMesh(cp.build(), mat, Z.length);
    Z.forEach(([s, e], i) => {
      const p = T.at(s, e * R(8, 10.5));
      const k = Math.abs(s - 605.7) < 3 ? 0.01 : R(0.6, 1.3);
      m.compose(
        Po.set(p.x, p.y + T.taglio(s), p.z),
        Qt.setFromAxisAngle(_up, rnd() * 6),
        Sc.set(k, k, k),
      );
      ic.setMatrixAt(i, m);
      ic.setColorAt(i, cc.setHSL(R(0.14, 0.24), R(0.06, 0.22), R(0.6, 0.9)));
    });
    ic.frustumCulled = false;
    ic.receiveShadow = true;
    g.add(ic);
  },

  // --- pubblico: persone vere e proprie, vestiti colorati a parte dal resto
  posti624(K, n) {
    const { T, q, rnd, R } = K;
    const P = [];
    const pas = K.pas;

    for (const e of [-0.45, 0.45]) {
      for (let z = -5.6; z < 6; z += R(0.75, 1.9)) {
        if (e < 0 || rnd() < 0.4) {
          P.push([
            pas.p.x + Math.cos(pas.p.h) * e - Math.sin(pas.p.h) * z,
            pas.y,
            pas.p.z + Math.sin(pas.p.h) * e + Math.cos(pas.p.h) * z,
            -pas.p.h - Math.PI / 2 + R(-0.4, 0.4),
          ]);
        }
      }
    }

    for (let i = 0; P.length < n && i < n * 6; i++) {
      const v = rnd() < 0.6 ? R(-12, 60) : this.dist + R(-42, 22);
      const e = rnd() < 0.5 ? -1 : 1;
      const H = T.taglio(v);
      let d = e * (H > 0.6 ? R(7.85, 9.6) : R(7.05, 8.9));

      if (e < 0 && v > 94 && v < 216) {
        d -= 3.75;
      }

      if (T.via(v) > 0.01 || (Math.abs(v - 3) < 10 && Math.abs(d) > 7 && Math.abs(d) < 10)) {
        continue;
      }

      const p = T.at(v, d);
      const y = H > 0.6 ? p.y + H + 0.05 : T.ground(p.x, p.z);
      P.push([p.x, y, p.z, -p.h + (e > 0 ? Math.PI : 0) + R(-0.6, 0.6)]);
    }

    return P;
  },

  // P: elenco di [x, y, z, verso]
  gente(K, P) {
    const { T, g, q, rnd, R } = K;
    const ve = new Geo();
    const re = new Geo();
    const B = (G, o, c, ...a) => G.add(o, c, M(...a));
    const cl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n, 1, true);
    B(ve, cl(0.17, 0.145, 0.5, 7), '#fff', 0, 1.17, 0, 0, 0, 0, 1.15, 1, 0.72);
    B(
      ve,
      new THREE.SphereGeometry(0.17, 7, 2, 0, 6.3, 0, 1.57),
      '#fff',
      0,
      1.41,
      0,
      0,
      0,
      0,
      1.2,
      0.5,
      0.75,
    );

    for (const e of [-1, 1]) {
      B(ve, cl(0.052, 0.045, 0.34, 5), '#fff', e * 0.235, 1.27, 0.02, 0.12, 0, e * 0.16);
      B(re, cl(0.036, 0.032, 0.3, 4), '#d9a582', e * 0.27, 0.99, 0.09, -0.5, 0, e * 0.05);
      B(re, cl(0.078, 0.055, 0.82, 5), e < 0 ? '#2c3a52' : '#2a374d', e * 0.09, 0.5, 0);
      B(re, box(0.1, 0.08, 0.26), '#e8e6e0', e * 0.09, 0.05, 0.05);
    }

    B(re, cl(0.045, 0.05, 0.1, 5), '#d9a582', 0, 1.52, 0);
    B(re, new THREE.SphereGeometry(0.105, 7, 5), '#dfac8a', 0, 1.65, 0.01, 0, 0, 0, 0.92, 1.12, 1);
    B(
      re,
      new THREE.SphereGeometry(0.113, 7, 3, 0, 6.3, 0, 1.62),
      '#2b2019',
      0,
      1.685,
      -0.022,
      -0.42,
      0,
      0,
      0.96,
      1.05,
      1,
    );

    const C = [
      '#d3151d',
      '#e9c21a',
      '#f2f0ea',
      '#1d1f24',
      '#1f5fbf',
      '#8fb52a',
      '#e8742a',
      '#6f7f90',
      '#7a2230',
      '#2f6b58',
    ];

    const S = ['#fff', '#fff', '#e9c9a8', '#c9a184'];
    const m = new THREE.Matrix4();
    const q_ = new THREE.Quaternion();
    const a = new THREE.InstancedMesh(ve.build(), K.La('#fff', { vertexColors: true }), P.length);
    const b = new THREE.InstancedMesh(re.build(), K.La('#fff', { vertexColors: true }), P.length);
    const c = new THREE.Color();
    const v3 = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    P.forEach((p, i) => {
      const s = R(0.93, 1.07);
      const w = R(0.92, 1.18);
      m.compose(v3.set(p[0], p[1], p[2]), q_.setFromAxisAngle(_up, p[3]), s3.set(w, s, w));
      a.setMatrixAt(i, m);
      b.setMatrixAt(i, m);
      a.setColorAt(i, c.set(C[(rnd() * C.length) | 0]));
      b.setColorAt(i, c.set(S[(rnd() * 4) | 0]));
    });

    for (const o of [a, b]) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      g.add(o);
    }
  },
});

// versione giusta di ogni fetta di bosco: vicina, media o leggera. Le fette alle spalle si
// spengono, le più vicine si disegnano prima così coprono quelle dietro
const BOSCO = [
  [45, 110],
  [75, 190],
  [130, 340],
];

function bosco(B, s, q, tutti) {
  const [v, m] = BOSCO[q];

  for (const f of B) {
    const d = s < f.a ? f.a - s : s > f.b ? s - f.b : 0;
    const via = !tutti && f.b < s - 14;
    const l = via ? -1 : d < v && f.ms[0] ? 0 : d < m ? 1 : 2;

    if (f.l === l) {
      continue;
    }

    f.l = l;
    f.ms.forEach((o, i) => {
      if (o) {
        o.visible = i === l;
        o.renderOrder = -0.5 + Math.min(0.45, d / 2000);
      }
    });
  }
}

;
// Linea: Via Ferrovia Est, la ferrovia mai finita di Altofonte. Mensola tagliata nel fianco della
// collina: a destra il monte, a sinistra la valle.
// Dal vero: tracciato, gallerie, case, pendio, dove ci sono pini, spiazzo e casello alla partenza.
// Stimati: altezze, facciate, imbocchi, guardrail.
Object.assign(Drag.prototype, {
  m_linea(K) {
    this.basi(K);
    K.posti = n => this.postiL(K, n);
    const [fx, fz] = LINEA.far;
    this.sfondo(K, LINEA.quota, fx, fz, (x, z) => {
      const f = Math.max(-560 - x, x - 1040, -550 - z, z - 545);
      return f < 0 ? 75 : f < 300 ? 25 : 0;
    });
    this.terrenoL(K);
    this.asfaltoL(K);
    this.bordiL(K);
    this.gallerieL(K);
    this.caseL(K);
    this.verdeL(K);
  },

  // --- terreno: strisce parallele alla strada fino a 60 m, poi una griglia (con curve così strette
  // le strisce si accavallerebbero)
  terrenoL(K) {
    const { T, g, mesh, tex, noise, La, rnd, R, s0, s1 } = K;
    const D = LINEA;
    const cb = atob(D.cls.b);

    const cls = (K.clsAt = (x, z) => {
      const i = Math.floor((x - D.cls.x) / D.cls.d);
      const j = Math.floor((z - D.cls.z) / D.cls.d);

      if (i < 0 || j < 0 || i >= D.cls.w || j >= D.cls.h) {
        return 1;
      }

      const k = j * D.cls.w + i;
      return (cb.charCodeAt(k >> 2) >> ((k & 3) * 2)) & 3;
    });

    const gt = tex(512, 512, (x, w, h) => {
      x.fillStyle = '#d8d2c6';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 9000, ['#fff', '#b3a488', '#93845f', '#e9dcc0', '#7c6a4a'], 5);

      // aghi di pino e sassi
      for (let i = 0; i < 7000; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const a = rnd() * 6.3;
        const l = R(4, 12);
        x.strokeStyle = ['#94724c', '#bb9a70', '#7a5f42', '#dcc6a0', '#958b68'][(rnd() * 5) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.lineWidth = R(0.6, 1.4);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
        x.stroke();
      }

      for (let i = 0; i < 160; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const r = R(1.5, 5);
        x.globalAlpha = 0.8;
        x.fillStyle = 'rgba(60,46,32,.6)';
        x.beginPath();
        x.ellipse(px + 1, py + 1.5, r * 1.2, r, 0, 0, 7);
        x.fill();
        x.fillStyle = ['#e4dccb', '#c9bca4', '#b7a58a'][(rnd() * 3) | 0];
        x.beginPath();
        x.ellipse(px, py, r * 1.1, r * 0.85, R(0, 3), 0, 7);
        x.fill();
      }

      x.globalAlpha = 1;
    });

    const C = ['#a29159', '#7b7c43', '#6b5835', '#a3957a'].map(C3);
    const lon = C3('#3f5228');
    const ros = C3('#b48d72');
    const ban = C3('#bcae94');
    const cc = new THREE.Color();
    const c2_ = new THREE.Color();
    const [g0, g1] = D.gal;

    // colore: dalla foto. Sotto i pini gli aghi secchi, da lontano il verde delle chiome; vicino
    // alla strada la terra rossa della scarpata
    const col = (x, z, q, y) => {
      const a = Math.abs(q.d);
      cc.set(0);

      for (const [u, v] of [
        [0, 0],
        [6, 0],
        [-6, 0],
        [0, 6],
        [0, -6],
      ]) {
        const k = cls(x + u, z + v);

        if (k === 2) {
          cc.add(c2_.copy(C[2]).lerp(lon, clamp((a - 40) / 35, 0, 1)));
        } else {
          cc.add(C[k]);
        }
      }

      cc.multiplyScalar(0.2 * (0.9 + rnd() * 0.2));
      const k = a - T.mens(q.s, q.d);

      if (T.gal(q.s) <= 0) {
        if (k < 0) {
          cc.lerp(ban, 0.75);
        } else if (k < (q.d > 0 ? 7 : 3.5)) {
          const n = T.pendio(x, z, q) - T.Y(q.s);
          cc.lerp(
            ros,
            q.d > 0
              ? clamp(0.55 + n / 4, 0.15, 0.85) * (1 - clamp((k - 3) / 4, 0, 1))
              : 0.45 * (1 - k / 3.5),
          );
        }
      }

      return cc;
    };

    const oR = [3.75, 4.05, 4.6, 5.3, 6.2, 7.4, 9, 11.5, 15, 19, 24, 30, 37, 46, 58];
    const oL = [4.5, 4.9, 5.6, 6.6, 8, 10, 13, 16.5, 20, 25, 31, 38, 47, 58];
    const LN = [...oL.map(v => -v).reverse(), -2.9, 2.9, ...oR];
    const w = LN.length;
    const ce = oL.length;
    const S = [];

    for (let v = s0; v <= s1; v += 4) {
      S.push(v);
    }

    for (const v of [g0 - 0.06, g0 + 0.06, g1 - 0.06, g1 + 0.06]) {
      S.push(v);
    }

    S.sort((a, b) => a - b);
    const p = [];
    const u = [];
    const c = [];
    const ix = [];

    const P4 = (x, y, z, k, al) => {
      p.push(x, y, z);
      u.push(x / 5, z / 5);
      c.push(k.r, k.g, k.b, al);
    };

    S.forEach((v, j) => {
      const gg = T.gal(v) > 0;
      LN.forEach((d, i) => {
        const P = T.at(v, d);
        const q = { s: v, d };
        const su = Math.abs(d) < 3.4;

        const y =
          gg && su
            ? P.y + 6.7
            : su
              ? P.y - 0.13
              : T.pendio(P.x, P.z, q) +
                (Math.abs(d) > 6 && Math.abs(d) < 50 ? (rnd() - 0.5) * 0.25 : 0);

        P4(P.x, y, P.z, col(P.x, P.z, q), 1);

        if (j < S.length - 1 && i < w - 1) {
          if (i >= ce - 1 && i <= ce + 1 && (!gg || T.gal(S[j + 1]) <= 0)) {
            return;
          }

          const a = j * w + i;
          ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
      });
    });
    const m1 = mesh(p, u, ix, La('#fff', { map: gt, vertexColors: true, side: THREE.DoubleSide }));
    m1.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    m1.renderOrder = 0.5;
    // griglia
    const X0 = -650;
    const Z0 = -640;
    const E = 15;
    const nx = 119;
    const nz = 86;
    const p2 = [];
    const u2 = [];
    const c2 = [];
    const io = [];
    const ia = [];
    const Q = [];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const x = X0 + i * E;
        const z = Z0 + j * E;
        const q = T.loc(x, z);
        const a = Math.abs(q.d);
        const de = q.s > s0 + 4 && q.s < s1 - 4;
        Q.push(de && a < 44);
        const k = col(x, z, q);
        const bo = Math.min(i, nx - 1 - i, j, nz - 1 - j);
        const al = clamp(bo / 9, 0, 1);
        p2.push(x, T.pendio(x, z, q) - (de && a < 62 ? 1.4 * clamp((62 - a) / 8, 0, 1) : 0), z);
        u2.push(x / 5, z / 5);
        c2.push(k.r, k.g, k.b, al);

        if (i < nx - 1 && j < nz - 1) {
          (bo >= 9 && nx - 2 - i >= 9 && nz - 2 - j >= 9 ? io : ia).push([j * nx + i]);
        }
      }
    }

    const qd = L =>
      L.flatMap(([a]) =>
        Q[a] && Q[a + 1] && Q[a + nx] && Q[a + nx + 1]
          ? []
          : [a, a + nx, a + 1, a + 1, a + nx, a + nx + 1],
      );

    const m2 = mesh(
      p2,
      u2,
      qd(ia),
      La('#fff', { map: gt, vertexColors: true, transparent: true, side: THREE.DoubleSide }),
    );

    m2.renderOrder = -1;
    const G = m2.geometry;
    G.setAttribute('color', new THREE.Float32BufferAttribute(c2, 4));
    const A = G.index;
    G.setIndex([...qd(io), ...qd(ia)]);
    G.computeVertexNormals();
    const O = G.clone();
    G.setIndex(A);
    O.setIndex(qd(io));
    const o = new THREE.Mesh(O, m1.material);
    o.receiveShadow = true;
    o.renderOrder = 0.5;
    g.add(o);
    // le altre strade che si vedono: provinciale sotto, corso sopra
    // gli sterrati che sbucano sulla strada si fermano al bordo della mensola
    const gr = La('#8f8b82', { map: K.con, side: THREE.DoubleSide });
    const vie = [];

    for (const L of D.strade) {
      let k = [];

      for (let i = 0; i < L.length; i++) {
        const l = T.loc(L[i][0], L[i][1]);
        const n = L[i + 1] && T.loc((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2);

        const li = l =>
          Math.abs(l.d) > T.mens(l.s, l.d) + 9 || T.gal(l.s) > 12 || l.s < s0 || l.s > s1;

        if (li(l)) {
          k.push(L[i]);
        }

        if (!li(l) || (n && !li(n))) {
          if (k.length > 1) {
            vie.push(k);
          }

          k = [];
        }
      }

      if (k.length > 1) {
        vie.push(k);
      }
    }

    for (const L of vie) {
      K.road(
        L,
        L.length > 14 ? 6 : 4.2,
        c =>
          Math.max(
            ...[-2.4, 0, 2.4].map(k =>
              T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
            ),
          ) + 0.25,
        gr,
      );
    }
  },

  // --- asfalto vecchio di una strada secondaria: rappezzi, crepe, aghi di pino ai bordi, righe
  // bianche solo ai lati
  asfaltoL(K) {
    const { T, g, q, tex, rnd, R, s0, s1 } = K;
    const hw = T.hw;
    const uv = (l, d) => [(d + hw + 0.1) / (2 * hw + 0.2), l / 24];
    const mat = this.matAsfalto(K, hw);
    const [g0, g1] = LINEA.gal;
    const F = K.fr(s0, s1);
    mat.color.set('#e9e4dc');
    new Nastro()
      .add(
        F,
        [
          [-hw, 0],
          [hw, 0],
        ],
        { uv },
      )
      .mesh(mat, g).renderOrder = 0.4;
    const br = new Nastro();

    for (const e of [-1, 1]) {
      br.add(
        K.fr(g0, g1),
        [
          [e * (hw - 0.05), -0.012],
          [e * (hw + 0.75), -0.07],
        ],
        { k: 3 },
      );
    }

    br.add(
      K.fr(g0, g1),
      [
        [-hw - 0.75, -0.07],
        [-hw - 1.6, -0.12],
      ],
      { k: 3 },
    );
    br.mesh(K.La('#a8906c', { side: THREE.DoubleSide, map: K.con }), g);
    const { stendi, posa } = this.gomme(K);

    for (let i = 0; i < 34; i++) {
      const a = R(-30, 680);
      const k = (rnd() * 4) | 0;
      const w = R(0.8, 2);
      const d = (rnd() < 0.5 ? -1 : 1) * R(0.6, 1.9);
      const L = R(2, 9);
      stendi(
        a,
        a + L,
        d,
        d,
        w,
        [
          (k & 1) * 0.25 + 0.012,
          (k & 1) * 0.25 + 0.238,
          1 - (k >> 1) * 0.5 - 0.488,
          1 - (k >> 1) * 0.5 - 0.012,
        ],
        0.004,
      );
    }

    for (let i = 0; i < 26; i++) {
      const l = rnd() < 0.5 ? -T.cor : T.cor;
      const k = (rnd() * 4) | 0;
      const a = R(-1.4, 2.2);
      const d = l + R(-0.4, 0.4);
      const L = R(6, 30);
      stendi(
        a,
        a + L,
        d,
        d + R(-0.15, 0.15),
        R(0.11, 0.17),
        [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, 1, 0],
        0.007,
      );
    }

    for (let i = 0; i < 7; i++) {
      const a = R(60, 600);
      const d = R(-1, 1);
      const L = R(8, 24);
      const k = (rnd() * 4) | 0;
      const z = R(-0.3, 0.3);

      for (const e of [-0.7, 0.7]) {
        stendi(
          a,
          a + L,
          d + e,
          d + e + z,
          0.17,
          [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, rnd() < 0.5 ? 1 : 0, 0.02],
          0.006,
        );
      }
    }

    posa();

    // aghi secchi ammucchiati dove non passano le ruote
    const at = tex(256, 512, (x, w, h) => {
      x.clearRect(0, 0, w, h);

      for (let i = 0; i < 5200; i++) {
        const f = Math.pow(rnd(), 2.1);
        const px = f * w;
        const py = rnd() * h;
        const a = rnd() * 6.3;
        const l = R(5, 13);
        x.strokeStyle = ['#8c5f34', '#b5834c', '#6d4826', '#c79a63'][(rnd() * 4) | 0];
        x.globalAlpha = R(0.35, 0.85) * (1 - f);
        x.lineWidth = R(0.8, 1.7);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
        x.stroke();
      }

      x.globalAlpha = 1;
    });

    const dc = o =>
      new THREE.MeshLambertMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
        ...o,
      });

    const ag = new Nastro();

    for (const e of [-1, 1]) {
      for (const [a, b] of e < 0
        ? [
            [g0, -24],
            [18, 650],
          ]
        : [
            [g0, -6],
            [16, g1],
          ]) {
        ag.add(
          K.fr(a, b),
          [
            [e * (hw + 0.35), 0.006],
            [e * (hw - 1), 0.006],
          ],
          { uv: (l, d) => [(hw + 0.35 - Math.abs(d)) / 1.35, l / 2.7 + (e > 0 ? 0.4 : 0)] },
        );
      }
    }

    ag.mesh(dc({ map: at }), g).renderOrder = 0.6;
    // righe ai bordi (vere, si vedono nella foto) e tratteggio di vernice in mezzo, dato per la
    // gara
    const vt = this.vernice(K);
    const ln = new Nastro();

    for (const d of [-2.46, 2.34]) {
      ln.add(
        F,
        [
          [d, 0.011],
          [d + 0.12, 0.011],
        ],
        { uv: (l, x) => [(x - d) / 0.12, l / 5] },
      );
    }

    for (let v = 2; v < this.dist; v += 6) {
      ln.add(
        K.fr(v, v + 2),
        [
          [-0.04, 0.011],
          [0.04, 0.011],
        ],
        { uv: (l, x) => [x * 12 + 0.5, l / 5] },
      );
    }

    ln.mesh(dc({ map: vt, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), g).renderOrder = 1;
  },

  // --- cunetta di cemento a monte, guardrail a valle, sassi rotolati dalla scarpata
  bordiL(K) {
    const { T, g, q, rnd, R } = K;
    const [g0, g1] = LINEA.gal;
    const N = new Nastro();

    for (const [a, b] of [
      [g0, -12],
      [17, g1],
    ]) {
      N.add(
        K.fr(a, b),
        [
          [3, -0.004],
          [3.28, -0.08],
          [3.58, -0.01],
          [3.6, 0.1],
          [3.78, 0.1],
          [3.8, -0.1],
        ],
        { k: 3 },
      );
    }

    N.mesh(K.cls, g);

    const zn = new THREE.MeshStandardMaterial({
      color: '#aeb3b2',
      map: K.con,
      metalness: 0.5,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });

    K.zinco = zn;
    const ra = new Nastro();

    const on = [
      [0, 0.43],
      [-0.03, 0.45],
      [-0.085, 0.485],
      [-0.085, 0.525],
      [-0.02, 0.57],
      [-0.02, 0.61],
      [-0.085, 0.655],
      [-0.085, 0.695],
      [-0.03, 0.73],
      [0, 0.75],
    ].map(([d, y]) => [-(3.42 + d), y]);

    const tr = [
      [g0 + 6, -26],
      [21, 650],
    ];

    for (const [a, b] of tr) {
      ra.add(K.fr(a, b), on, { duro: 0, uv: (l, d, v) => [l / 4, v / 0.5] });
    }

    ra.mesh(zn, g, 1, q > 0);
    const G = new Geo();
    G.add(box(0.055, 0.98, 0.1), '#b9bcba', M(0, 0.28, 0));
    G.add(box(0.1, 0.2, 0.1), '#a4a9a9', M(0, 0.6, -0.07));
    const P = [];

    for (const [a, b] of tr) {
      for (let v = a; v < b; v += 4) {
        P.push(v);
      }
    }

    const im = new THREE.InstancedMesh(
      G.build(),
      new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.6 }),
      P.length,
    );

    const m = new THREE.Matrix4();
    P.forEach((v, i) => {
      const p = T.at(v, -3.5);
      m.makeRotationY(-p.h + Math.PI).setPosition(p.x, p.y, p.z);
      im.setMatrixAt(i, m);
    });
    im.frustumCulled = false;
    im.castShadow = q > 0;
    g.add(im);

    const ca = new THREE.InstancedMesh(
      box(0.02, 0.1, 0.09),
      new THREE.MeshBasicMaterial({ color: '#ffe2b0' }),
      Math.ceil(P.length / 3),
    );

    for (let i = 0; i < ca.count; i++) {
      const p = T.at(P[i * 3], -3.33);
      m.makeRotationY(-p.h).setPosition(p.x, p.y + 0.6, p.z);
      ca.setMatrixAt(i, m);
    }

    ca.frustumCulled = false;
    g.add(ca);
    // sassi e roccia affiorante
    const ro = new THREE.IcosahedronGeometry(1, 1);
    const A = ro.attributes.position;
    const rr = mulberry(9);
    const seen = {};

    for (let i = 0; i < A.count; i++) {
      const k = [A.getX(i), A.getY(i), A.getZ(i)].map(v => v.toFixed(2)).join();
      const f = (seen[k] ||= 0.72 + rr() * 0.5);
      A.setXYZ(i, A.getX(i) * f, A.getY(i) * f * 0.75, A.getZ(i) * f);
    }

    ro.computeVertexNormals();
    const n = [90, 220, 380][q];
    const ir = new THREE.InstancedMesh(ro, K.La('#fff', { flatShading: true }), n);
    const Qt = new THREE.Quaternion();
    const V = new THREE.Vector3();
    const Z = new THREE.Vector3();
    const c = new THREE.Color();

    for (let i = 0; i < n; i++) {
      let s;
      let d;

      do {
        s = R(-150, 725);
        d = rnd() < 0.8 ? T.mens(s, 1) + R(0.1, 3.4) : -T.mens(s, -1) - R(-0.4, 2.5);
      } while (s > -14 && s < 48);

      const p = T.at(s, d);
      const k = rnd() < 0.12 ? R(0.4, 0.85) : R(0.07, 0.3);
      m.compose(
        V.set(p.x, T.pendio(p.x, p.z, { s, d }) + k * 0.1, p.z),
        Qt.setFromEuler(new THREE.Euler(R(-0.4, 0.4), rnd() * 6.3, R(-0.4, 0.4))),
        Z.set(k * R(0.8, 1.5), k, k * R(0.8, 1.3)),
      );
      ir.setMatrixAt(i, m);
      ir.setColorAt(i, c.set(['#b9a78c', '#a58f73', '#c9b9a0', '#9c7a5c'][(rnd() * 4) | 0]));
    }

    ir.castShadow = q > 0;
    ir.receiveShadow = true;
    ir.frustumCulled = false;
    g.add(ir);
  },

  // --- gallerie della ferrovia: imbocco in pietra con arco a tutto sesto, dentro è buio
  gallerieL(K) {
    const { T, g, q, tex, noise, rnd, R } = K;
    const Ra = 2.95;
    const y0 = 2.35;

    const pie = tex(512, 512, (x, w, h) => {
      x.fillStyle = '#8f836f';
      x.fillRect(0, 0, w, h);

      for (let r = 0; r < 8; r++) {
        let a = -R(0, 60);

        while (a < w) {
          const l = R(52, 104);
          const v = R(-16, 18);
          x.fillStyle = `rgb(${(176 + v) | 0},${(163 + v) | 0},${(140 + v) | 0})`;
          x.fillRect(a + 2, r * 64 + 2, l - 4, 60);
          x.fillStyle = 'rgba(255,246,224,.2)';
          x.fillRect(a + 2, r * 64 + 2, l - 4, 5);
          x.fillStyle = 'rgba(50,40,28,.25)';
          x.fillRect(a + 2, r * 64 + 56, l - 4, 6);
          a += l;
        }
      }

      noise(x, w, h, 6000, ['#6d614e', '#d9ceb6', '#8a7c66'], 5);

      for (let i = 0; i < 40; i++) {
        const px = rnd() * w;
        const l = x.createLinearGradient(0, 0, 0, h * 0.7);
        l.addColorStop(0, 'rgba(48,46,34,.28)');
        l.addColorStop(1, 'rgba(48,46,34,0)');
        x.fillStyle = l;
        x.fillRect(px, 0, R(3, 16), h * 0.7);
      }
    });

    const ma = K.La('#fff', { map: pie, side: THREE.DoubleSide });
    const ar = K.La('#e2d5bb', { map: K.con, side: THREE.DoubleSide });

    const arco = (o, r) => {
      o.moveTo(-r, -0.6);
      o.lineTo(-r, y0);
      o.absarc(0, y0, r, Math.PI, 0, true);
      o.lineTo(r, -0.6);
    };

    const bu = tex(256, 32, (x, w, h) => {
      const l = x.createLinearGradient(0, 0, w, 0);
      l.addColorStop(0, '#77705f');
      l.addColorStop(0.12, '#4a453b');
      l.addColorStop(0.4, '#17150f');
      l.addColorStop(0.75, '#040403');
      l.addColorStop(1, '#000');
      x.fillStyle = l;
      x.fillRect(0, 0, w, h);
      x.globalAlpha = 0.5;

      for (let i = 0; i < 14; i++) {
        x.fillStyle = 'rgba(0,0,0,.35)';
        x.fillRect(i * 8, 0, 1, h);
      }
    });

    bu.wrapS = THREE.ClampToEdgeWrapping;

    for (const [s, e] of [
      [LINEA.gal[1], 1],
      [LINEA.gal[0], -1],
    ]) {
      const p = T.at(s);
      const A = new THREE.Group();
      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h - (e * Math.PI) / 2;
      g.add(A); // asse x del gruppo = traverso, z = verso chi arriva
      const W = 8.5;
      const H = 7.7;
      const sh = new THREE.Shape();
      sh.moveTo(-W, -0.6);
      sh.lineTo(-Ra, -0.6);
      sh.lineTo(-Ra, y0);
      sh.absarc(0, y0, Ra, Math.PI, 0, true);
      sh.lineTo(Ra, -0.6);
      sh.lineTo(W, -0.6);
      sh.lineTo(W, H - 2);
      sh.lineTo(W - 2.2, H);
      sh.lineTo(-W + 2.2, H);
      sh.lineTo(-W, H - 2);

      const G = new THREE.ExtrudeGeometry(sh, {
        depth: 0.9,
        bevelEnabled: false,
        curveSegments: q ? 20 : 10,
      });

      const U = G.attributes.uv;

      for (let i = 0; i < U.count; i++) {
        U.setXY(i, U.getX(i) / 4, U.getY(i) / 4);
      }

      const mu = new THREE.Mesh(G, ma);
      mu.position.z = -0.3;
      const an = new THREE.Shape();
      arco(an, Ra + 0.62);
      an.lineTo(Ra, -0.6);
      an.lineTo(Ra, y0);
      an.absarc(0, y0, Ra, 0, Math.PI, false);
      an.lineTo(-Ra, -0.6);

      const ri = new THREE.Mesh(
        new THREE.ExtrudeGeometry(an, {
          depth: 0.16,
          bevelEnabled: false,
          curveSegments: q ? 20 : 10,
        }),
        ar,
      );

      ri.position.z = 0.6;
      const cg = new THREE.Mesh(boxT(W * 2 - 4, 0.34, 1.3), ar);
      cg.position.set(0, H + 0.1, 0.15);
      const ch = new THREE.Mesh(boxT(0.62, 1, 0.34), ar);
      ch.position.set(0, y0 + Ra + 0.36, 0.72);

      for (const o of [mu, ri, cg, ch]) {
        o.castShadow = o.receiveShadow = true;
        A.add(o);
      }

      const F = K.fr(...(e > 0 ? [s - 0.2, T.N * 5 - 5 - T.A] : [-T.A, s + 0.2]), 4);
      const pr = [];

      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (1 - i / 12);
        pr.push([Math.cos(a) * Ra, y0 + Math.sin(a) * Ra]);
      }

      const pf = [[-Ra, -0.2], ...pr, [Ra, -0.2]];
      const uvb = l => [clamp(Math.abs(l - s) / 46, 0, 1), 0.5];
      new Nastro()
        .add(F, pf, { duro: 0, uv: uvb })
        .mesh(new THREE.MeshBasicMaterial({ map: bu, side: THREE.DoubleSide, fog: false }), g, 0);

      const bt = tex(128, 8, (x, w, h) => {
        const l = x.createLinearGradient(0, 0, w, 0);
        l.addColorStop(0, 'rgba(0,0,0,.25)');
        l.addColorStop(0.25, 'rgba(0,0,0,.86)');
        l.addColorStop(0.6, 'rgba(0,0,0,1)');
        x.fillStyle = l;
        x.fillRect(0, 0, w, h);
      });

      bt.wrapS = THREE.ClampToEdgeWrapping;
      new Nastro()
        .add(
          F,
          [
            [-Ra, 0.03],
            [Ra, 0.03],
          ],
          { uv: uvb },
        )
        .mesh(
          new THREE.MeshBasicMaterial({
            map: bt,
            transparent: true,
            side: THREE.DoubleSide,
            fog: false,
          }),
          g,
          0,
        ).renderOrder = 2;
    }
  },

  // --- case dalla mappa, il casello accanto alla partenza e le auto parcheggiate nello spiazzo
  caseL(K) {
    const { T, g, q, rnd, R, La } = K;
    const D = LINEA;
    const H = [];

    for (let i = 0; i < D.case.length; i += 5) {
      const [x, z, l, w, a] = D.case.slice(i, i + 5);
      H.push([x, z, l, w, -a / 100, T.loc(x, z)]);
    }

    const pu = (s, d, l, w, h, pi) => {
      const p = T.at(s, d);
      H.push([p.x, p.z, l / 0.96, w / 0.96, -p.h, { s, d }, h, pi]);
    };

    pu(6, 9.4, 13.4, 10.6, 4.3, '#c98468');
    pu(32, 18.6, 15, 8, 3, '#e9e6df');
    this.caseSu(K, H);

    // auto: profilo estruso, vetri scuri, ruote
    const pro = (P, l, c, o) => {
      const s = new THREE.Shape();
      P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));

      const G = new THREE.ExtrudeGeometry(s, {
        depth: l,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.06,
        bevelSegments: q ? 2 : 1,
      });

      G.translate(0, 0, -l / 2);
      return [G, c, o];
    };

    const auto = c => {
      const G = new Geo();

      for (const [o, k] of [
        pro(
          [
            [-1.95, 0.3],
            [-2, 0.62],
            [-1.9, 0.92],
            [-1.75, 0.98],
            [1, 0.9],
            [1.75, 0.74],
            [1.98, 0.55],
            [1.95, 0.3],
          ],
          1.56,
          c,
        ),
        pro(
          [
            [-1.7, 0.95],
            [-1.45, 1.36],
            [-1.1, 1.45],
            [0.1, 1.43],
            [0.5, 1.3],
            [1.08, 0.92],
          ],
          1.3,
          c,
        ),
        pro(
          [
            [-1.55, 0.98],
            [-1.36, 1.3],
            [0.42, 1.27],
            [0.92, 0.96],
          ],
          1.44,
          '#161b20',
        ),
      ]) {
        G.add(o, k);
      }

      G.add(box(0.1, 0.36, 1.18), '#161b20', M(0.83, 1.12, 0, 0, 0, 0.93));
      G.add(box(0.1, 0.3, 1.1), '#161b20', M(-1.6, 1.16, 0, 0, 0, -0.56));

      for (const x of [-1.25, 1.22]) {
        for (const z of [-0.74, 0.74]) {
          G.add(cyl(0.31, 0.31, 0.2, q ? 16 : 10), '#15161a', M(x, 0.31, z, Math.PI / 2));
          G.add(cyl(0.18, 0.18, 0.22, 8), '#a9adb0', M(x, 0.31, z, Math.PI / 2));
        }
      }

      for (const z of [-0.6, 0.6]) {
        G.add(box(0.06, 0.13, 0.32), '#f3f1e6', M(1.96, 0.66, z));
        G.add(box(0.06, 0.14, 0.26), '#a5181a', M(-1.98, 0.7, z));
      }

      G.add(box(0.05, 0.12, 0.42), '#f2f2ee', M(1.99, 0.42, 0));
      return G.build();
    };

    const vm = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.25,
      roughness: 0.38,
    });

    for (const [s, d, c, r] of [
      [-12, -13.6, '#1c1f26', 0.08],
      [-8.4, -13.9, '#2a2f38', -0.05],
      [-1.9, -14, '#e9e9e6', 0.03],
      [1, -13.7, '#dfe0de', -0.04],
    ]) {
      const p = T.at(s, d);
      const m = new THREE.Mesh(auto(c), vm);
      m.position.set(p.x, T.ground(p.x, p.z, { s, d }) + 0.02, p.z);
      m.rotation.y = -p.h - Math.PI / 2 + r;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
  },

  // --- la pineta: file di pini dove stanno nella foto, chiome sopra la strada dal lato del monte
  verdeL(K) {
    const { T, g, q, rnd, R } = K;
    const D = LINEA;
    const Cn = D.cls.d;
    const mat = VERDE.materiale(q);
    const mal = LUCE2 ? VERDE.leggero(q, mat.map, this.def, this.sunV) : mat;
    const cls = K.clsAt;
    const cap = [850, 1900, 3200][q];
    const F = [];
    const [g0, g1] = D.gal;
    this.boschi = [];

    const str = D.strade.flatMap(S =>
      S.slice(1).flatMap((b, i) => {
        const a = S[i];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
        return Array.from({ length: n }, (_, k) => [
          lerp(a[0], b[0], k / n),
          lerp(a[1], b[1], k / n),
        ]);
      }),
    );

    const ca = [];

    for (let i = 0; i < D.case.length; i += 5) {
      ca.push([D.case[i], D.case[i + 1], D.case[i + 2] * 0.6 + 2]);
    }

    // spazi liberi: spiazzo, casello, sterrato in fondo, davanti agli imbocchi
    const libera = (x, z, l, m = 0) => {
      const a = Math.abs(l.d);
      const e = l.d < 0 ? -1 : 1;
      const gg = T.gal(l.s);

      if (gg > 0 ? (gg < 5 && a < 11) || gg < 0 : a < (e > 0 ? 5.4 : 6) - m) {
        return false;
      }

      if (gg <= 0 && a < T.mens(l.s, l.d) + (e > 0 ? 1.4 : 1.2) - m) {
        return false;
      }

      if (l.s > -14 && l.s < 44 && l.d > 0 && l.d < 27) {
        return false;
      }

      if ((l.s > g1 - 9 && l.s <= g1 && a < 9) || (l.s < g0 + 9 && l.s >= g0 && a < 9)) {
        return false;
      }

      return (
        !str.some(r => Math.abs(r[0] - x) < 5 && Math.abs(r[1] - z) < 5) &&
        !ca.some(r => Math.abs(r[0] - x) < r[2] && Math.abs(r[1] - z) < r[2])
      );
    };

    for (let j = 0; j < D.cls.h; j++) {
      for (let i = 0; i < D.cls.w; i++) {
        const x0 = D.cls.x + i * Cn;
        const z0 = D.cls.z + j * Cn;
        const c = cls(x0 + 6, z0 + 6);

        if (c === 3) {
          continue;
        }

        const w = T.loc(x0 + 6, z0 + 6);
        const aw = Math.abs(w.d);

        if (aw > 400 || w.s < -300) {
          continue;
        }

        const vi = aw < 80 && w.s > -140 && w.s < 800;

        const n =
          c === 2
            ? vi
              ? 6
              : aw < 130
                ? 4
                : 2
            : c === 1
              ? vi
                ? 2
                : 1
              : rnd() < (vi ? 0.7 : 0.25)
                ? 1
                : 0;

        for (let k = 0; k < n; k++) {
          // pini della forestale: sesto regolare, appena mosso
          const x = x0 + (c === 2 && vi ? (((k % 2) + 0.5) * Cn) / 2 + R(-1.7, 1.7) : rnd() * Cn);
          const z = z0 + (c === 2 && vi ? (((k >> 1) + 0.5) * Cn) / 3 + R(-1.3, 1.3) : rnd() * Cn);
          const l = T.loc(x, z);
          const d = Math.abs(l.d);

          if (!libera(x, z, l)) {
            continue;
          }

          F.push([x, z, d + (l.s < -90 ? 45 : 0) + (l.s > 900 ? 100 : 0), c, l, d]);
        }
      }
    }

    // la foto mostra le chiome fin sopra la carreggiata: una fila in più lungo i bordi
    for (const [e, a, b, pa] of [
      [1, -190, -14, 5.5],
      [1, 46, 652, 5],
      [-1, 20, 640, 8.5],
    ]) {
      for (let s = a; s < b; s += R(pa * 0.7, pa * 1.4)) {
        const d = e * (e > 0 ? R(5.7, 7.6) : R(6.3, 8.6));
        const p = T.at(s, d);

        if (cls(p.x, p.z) === 2) {
          F.push([p.x, p.z, Math.abs(d) - 3, 2, { s, d }, Math.abs(d)]);
        }
      }
    }

    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, cap);
    const P_ = this.piante(K, mat, mal);
    const { pianta, m, cc, Qt, Po, Sc } = P_;

    const tono = (c, p) =>
      p[3] === 2
        ? c.setHSL(0.22 + rnd() * 0.09, 0.12 + rnd() * 0.16, 0.6 + rnd() * 0.26)
        : c.setHSL(0.15 + rnd() * 0.1, 0.08 + rnd() * 0.14, 0.7 + rnd() * 0.2);

    P_.fette(
      F,
      p => p[3] === 2 && (((p[0] * 7.3) % 1) + 1) % 1 > 0.05,
      O =>
        O
          ? p => (p[3] === 2 ? R(0.9, 1.5) : R(0.45, 1))
          : p => (p[3] === 2 ? R(1.02, 1.62) : R(0.6, 1)),
      tono,
    );

    const lat = (a, b, d0, d1) => {
      let v;
      let d;

      for (let i = 0; i < 30; i++) {
        v = R(a, b);
        const e = rnd() < 0.55 ? 1 : -1;
        d = e * (T.mens(v, e) + d0 + (d1 - d0) * rnd() ** 1.7);

        if (T.gal(v) > 0 || (v > -12 && v < 46 && d > 0) || (v > g1 - 7 && Math.abs(d) < 9)) {
          continue;
        }

        break;
      }

      const p = T.at(v, d);
      return [p.x, p.z, 0, 0, { s: v, d }];
    };

    const ce = new Geo();
    VERDE.croce(ce, 6, 1.7, 1.25, 3, -0.08, [1, 1, 1], 0.4);
    pianta(
      ce.build(),
      Array.from({ length: [170, 430, 720][q] }, () => lat(-160, 725, 0.5, 9)),
      () => R(0.35, 1.15),
      c => c.setHSL(R(0.12, 0.24), R(0.1, 0.28), R(0.58, 0.9)),
      0,
    );

    {
      const mc = new Geo();
      const v = [];
      VERDE.croce(mc, 6, 3.4, 2.1, 2, -0.2, [1, 1, 1], 0.5);

      for (let i = 0; i < [300, 650, 1000][q]; i++) {
        const s = R(-150, 820);
        const d = (rnd() < 0.5 ? -1 : 1) * R(8, 48);
        const p = T.at(s, d);
        const u = { s, d };

        if (cls(p.x, p.z) === 3 || !libera(p.x, p.z, u)) {
          continue;
        }

        v.push([p.x, p.z, 0, 0, u]);
      }

      const im = pianta(
        mc.build(),
        v,
        () => R(0.4, 1.05),
        c => c.setHSL(R(0.14, 0.27), R(0.1, 0.28), R(0.4, 0.78)),
        0,
        mal,
      );

      if (im) {
        im.receiveShadow = false;
      }
    }

    const er = new Geo();
    VERDE.croce(er, 3, 0.95, 0.62, 2, -0.05, [1, 1, 1], 0);
    pianta(
      er.build(),
      Array.from({ length: [700, 2600, 5000][q] }, () => lat(-90, 728, -0.7, 5.5)),
      () => R(0.45, 1.25),
      c => c.setHSL(R(0.09, 0.17), R(0.1, 0.32), R(0.6, 0.96)),
      0,
    );
    // edera sugli imbocchi
    const ri = new Geo();
    const [u, v, w, h] = VERDE.uv(7);

    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      ri.p.push(i * 0.9, -1.9 * (1 - j) + 0.22, 0.12 * (1 - j));
      ri.n.push(0, 0.45, 0.9);
      ri.u.push(u + w * (0.02 + (0.45 * (i + 1)) / 2), v + h * j);
      ri.c.push(...[1, 1, 1].map(x => x * (0.72 + 0.3 * j)));
    }

    const S = [];

    for (const [s, e] of [
      [g1, 1],
      [g0, -1],
    ]) {
      for (let z = -7; z < 7.2; z += R(0.5, 1.1)) {
        if (rnd() < 0.8) {
          S.push([s, e, z]);
        }
      }
    }

    const im = new THREE.InstancedMesh(ri.build(), mat, S.length);
    S.forEach(([s, e, z], i) => {
      const p = T.at(s - e * 0.78, z);
      const k = R(0.55, 1.25);
      m.compose(
        Po.set(p.x, p.y + (Math.abs(z) > 6 ? 6.4 : 7.75), p.z),
        Qt.setFromAxisAngle(_up, -p.h - (e * Math.PI) / 2),
        Sc.set(R(0.8, 1.5), k, 1),
      );
      im.setMatrixAt(i, m);
      im.setColorAt(i, cc.setHSL(R(0.18, 0.27), R(0.08, 0.22), R(0.55, 0.9)));
    });
    im.frustumCulled = false;
    g.add(im);
  },

  // pubblico: fitto nello spiazzo della partenza, sulla scarpata e dietro il guardrail
  postiL(K, n) {
    const { T, rnd, R } = K;
    const P = [];

    for (let i = 0; P.length < n && i < n * 8; i++) {
      const r = rnd();
      let v;
      let d;

      if (r < 0.34) {
        v = R(-15, 13);
        d = -R(5, 11.4);
      } else if (r < 0.6) {
        v = R(20, 62);
        d = rnd() < 0.45 ? -R(3.85, 4.4) : R(4.6, 7.4);
      } else {
        v = Math.min(this.dist + R(-40, 20), 706);
        d = rnd() < 0.4 ? -R(3.85, 4.4) : R(4.5, 7.2);
      }

      if (d > 0 && v > -14 && v < 46) {
        continue;
      }

      const p = T.at(v, d);
      P.push([
        p.x,
        T.ground(p.x, p.z, { s: v, d }) - 0.02,
        p.z,
        -p.h + (d > 0 ? Math.PI : 0) + R(-0.6, 0.6),
      ]);
    }

    return P;
  },
});

;
// Guardia: controlla che pezzi, regolazioni, tempi e velocità siano possibili.
// Il codice gira sul dispositivo di chi gioca, quindi in casa propria nessun controllo è assoluto.
// Online invece conta quello che verificano gli altri:
// ognuno dichiara lo scooter con cui corre (cf) e tutti ricalcolano dal proprio catalogo il tempo
// migliore possibile. Chi sta sotto è squalificato.
// Versione delle regole: va alzata quando cambiano catalogo o fisica. Chi ne ha un'altra deve
// ricaricare la pagina
const VERSIONE_REGOLE = 56;

const Guardia = {
  // limiti di una regolazione per lo scooter dato
  limitiRegolazione(voce, montaggio) {
    if (!Object.hasOwn(ADJ, voce)) {
      return null;
    }

    const limiti = adjD(voce, montaggio.m);

    if (voce === 'bst') {
      limiti.max = part('tur', montaggio.tur).bar || 2.1;
    }

    return limiti;
  },

  // numero ammesso più vicino; null se non è un numero
  valoreAmmesso(voce, numero, montaggio) {
    const limiti = this.limitiRegolazione(voce, montaggio);

    if (!limiti || typeof numero !== 'number' || !Number.isFinite(numero)) {
      return null;
    }

    return +clamp(
      (limiti.step >= 1 && limiti.names) || ['spi', 'mol'].includes(voce)
        ? Math.round(numero)
        : numero,
      limiti.min,
      limiti.max,
    ).toFixed(2);
  },

  luciAmmesse(lavorazioni) {
    const ammesse = { ...LU0 };

    for (const voce in LUCI) {
      const millimetri = lavorazioni?.[voce];

      if (typeof millimetri === 'number' && Number.isFinite(millimetri)) {
        ammesse[voce] = +clamp(millimetri, 0, LUCI[voce].max).toFixed(1);
      }
    }

    return ammesse;
  },

  // rimette a posto montaggio e regolazioni di uno scooter: niente pezzi inventati, niente valori
  // fuori scala
  correggiScooter(scooter) {
    const montaggio = scooter.mount;

    if (!Object.hasOwn(MODELLI, montaggio.m)) {
      montaggio.m = 'zip';
    }

    for (const chiave of Object.keys(montaggio)) {
      if (!['m', 'pil', 'lu', 'rotto'].includes(chiave) && !Object.hasOwn(PARTS, chiave)) {
        delete montaggio[chiave];
      }
    }

    for (const tipo in PARTS) {
      const pezzo = PARTS[tipo].items.find(voce => voce.id === montaggio[tipo]);

      if (!pezzo || !perMod(tipo, pezzo, montaggio.m)) {
        montaggio[tipo] = diSerie(tipo, montaggio.m);
      }
    }

    montaggio.pil = { ...PIL0 };

    if (montaggio.lu) {
      montaggio.lu = this.luciAmmesse(montaggio.lu);
    }

    if (montaggio.rotto && !Object.hasOwn(GUASTI, montaggio.rotto)) {
      delete montaggio.rotto;
    }

    const luciAmmesse = {};

    for (const cilindro in scooter.luci || {}) {
      if (PARTS.cil.items.some(i => i.id === cilindro)) {
        luciAmmesse[cilindro] = this.luciAmmesse(scooter.luci[cilindro]);
      }
    }

    scooter.luci = luciAmmesse;
    const regolazioniAmmesse = {};

    for (const strada in scooter.adj || {}) {
      const percorso = RETTI.find(voce => voce.id === strada);
      const regolazioni = scooter.adj[strada];

      if (!percorso || !regolazioni || typeof regolazioni !== 'object') {
        continue;
      }

      let ideali;
      const ammesse = (regolazioniAmmesse[strada] = {});

      for (const voce in ADJ) {
        if (regolazioni[voce] == null) {
          continue;
        }

        ammesse[voce] =
          this.valoreAmmesso(voce, regolazioni[voce], montaggio) ??
          (ideali ||= baseSetup(montaggio, percorso))[voce];
      }

      for (const voce in (ideali ||= baseSetup(montaggio, percorso))) {
        ammesse[voce] ??= ideali[voce];
      }
    }

    scooter.adj = regolazioniAmmesse;
    return scooter;
  },

  // tutto il salvataggio
  correggiSalvataggio() {
    const intero = (dato, minimo, massimo, predefinito) =>
      typeof dato === 'number' && Number.isFinite(dato)
        ? clamp(Math.round(dato), minimo, massimo)
        : predefinito;

    const colore = (dato, predefinito) => (/^#[0-9a-f]{6}$/i.test(dato) ? dato : predefinito);
    salvataggio.money = intero(salvataggio.money, 0, 1e8, 800);
    salvataggio.name = String(salvataggio.name || 'Pilota').slice(0, 16);
    salvataggio.num = intero(salvataggio.num, 1, 999, 26);
    salvataggio.sfide = intero(salvataggio.sfide, 0, SFIDANTI.length - 1, 0);
    salvataggio.titles = intero(salvataggio.titles, 0, 99, 0);
    salvataggio.team = okTeam(salvataggio.team);

    if (!Object.hasOwn(DIFF, salvataggio.diff)) {
      salvataggio.diff = 'amatore';
    }

    const posseduti = {};

    for (const tipo in PARTS) {
      posseduti[tipo] = [
        ...new Set(
          (Array.isArray(salvataggio.owned?.[tipo]) ? salvataggio.owned[tipo] : []).filter(id =>
            PARTS[tipo].items.some(pezzo => pezzo.id === id),
          ),
        ),
      ];
    }

    if (!salvataggio.owned?.car) {
      delete posseduti.car;
    }

    salvataggio.owned = posseduti;

    for (const campo of ['vinti', 're']) {
      if (salvataggio[campo] && !Array.isArray(salvataggio[campo])) {
        salvataggio[campo] = [];
      }
    }

    salvataggio.vinti = (salvataggio.vinti || []).filter(premio => Object.hasOwn(TROFEI, premio));

    if (Array.isArray(salvataggio.garage)) {
      salvataggio.garage = salvataggio.garage
        .filter(
          scooter => scooter && typeof scooter === 'object' && (scooter.mount || salvataggio.mount),
        )
        .slice(0, 14);
    }

    for (const scooter of [salvataggio, ...(salvataggio.garage || [])]) {
      if (!scooter.mount) {
        continue;
      }

      this.correggiScooter(scooter);

      if (scooter !== salvataggio) {
        scooter.n = String(scooter.n || '').slice(0, 18);

        if (scooter.tr && !Object.hasOwn(TROFEI, scooter.tr)) {
          delete scooter.tr;
        }
      }

      const aspetto = scooter.look;

      if (aspetto) {
        aspetto.c = [0, 1, 2].map(indice =>
          colore(aspetto.c?.[indice], ['#ff3b12', '#ff9d1c', '#b9e51e'][indice]),
        );
        aspetto.rim = colore(aspetto.rim, '#17181a');
      }
    }

    this.correggiRecord();
  },

  // Tempi e punte che nessun motore del catalogo può fare: tutta la potenza in accelerazione, senza
  // aria né attrito
  potenzaMassima(modello) {
    const tipoMotore = famiglia(modello || 'zip');
    return tipoMotore === 'z' || tipoMotore === 'r' ? 75 : tipoMotore === 'sh' ? 135 : 200;
  },

  tempoMinimo(distanza, potenza, modello) {
    return (
      Math.cbrt((9 * (is4(modello) ? 200 : 118) * distanza * distanza) / (8 * potenza * 735.5)) *
      0.97
    );
  },

  correggiRecord() {
    for (const [chiave, classifica] of Object.entries(salvataggio.tempi || {})) {
      const distanza = +chiave.split('_').at(-1);
      salvataggio.tempi[chiave] = (Array.isArray(classifica) ? classifica : [])
        .filter(tempoFatto => {
          if (!tempoFatto || !(tempoFatto.t > 0) || !(distanza > 0)) {
            return false;
          }

          const modello = Object.hasOwn(MODELLI, tempoFatto.m || '')
            ? tempoFatto.m
            : tempoFatto.cc >= 300
              ? 'tmax560'
              : 'zip';
          const potenza = this.potenzaMassima(modello);
          return (
            !(tempoFatto.cv > potenza) &&
            tempoFatto.t >=
              this.tempoMinimo(
                distanza,
                Math.min(potenza, tempoFatto.cv * 1.06 || potenza),
                modello,
              ) &&
            !(tempoFatto.v > this.velocitaMassima(modello))
          );
        })
        .map(tempoFatto => ({ ...tempoFatto, cc: +tempoFatto.cc || 70 }));

      if (!salvataggio.tempi[chiave].length) {
        delete salvataggio.tempi[chiave];
      }
    }

    for (const [chiave, secondi] of Object.entries(salvataggio.drag || {})) {
      const parti = chiave.split('_');
      const cilindrata = +parti.at(-1);
      const distanza = +parti.at(-2);
      const modello = cilindrata >= 300 ? (cilindrata > 300 ? 'tmax560' : 'sh300') : 'zip';

      if (!(secondi >= this.tempoMinimo(distanza, this.potenzaMassima(modello), modello))) {
        delete salvataggio.drag[chiave];
      }
    }

    if (
      salvataggio.punta &&
      !(salvataggio.punta.v > 0 && salvataggio.punta.v <= this.velocitaMassima('tmax560'))
    ) {
      salvataggio.punta = null;
    }
  },

  velocitaMassima(modello) {
    const tipoMotore = famiglia(modello);
    return tipoMotore === 'z' || tipoMotore === 'r' ? 230 : tipoMotore === 'sh' ? 270 : 340;
  },

  // --- online: scooter dichiarato, in numeri. Le posizioni valgono solo a parità di versione
  codifica(montaggio, regolazioni, idGara) {
    return {
      r: idGara,
      m: montaggio.m,
      p: Object.keys(PARTS).map(tipo =>
        PARTS[tipo].items.findIndex(pezzo => pezzo.id === montaggio[tipo]),
      ),
      a: Object.keys(ADJ).map(voce => regolazioni[voce] ?? null),
      l: Object.keys(LUCI).map(luce => montaggio.lu?.[luce] || 0),
    };
  },

  decodifica(dati) {
    if (
      !dati ||
      typeof dati !== 'object' ||
      typeof dati.m !== 'string' ||
      !Object.hasOwn(MODELLI, dati.m)
    ) {
      return null;
    }

    const tipi = Object.keys(PARTS);
    const vociRegolazione = Object.keys(ADJ);
    const vociLuci = Object.keys(LUCI);

    if (
      ![
        [dati.p, tipi],
        [dati.a, vociRegolazione],
        [dati.l, vociLuci],
      ].every(([valori, chiavi]) => Array.isArray(valori) && valori.length === chiavi.length)
    ) {
      return null;
    }

    const montaggio = { m: dati.m, pil: { ...PIL0, kg: PESO }, lu: {} };
    const regolazioni = {};

    for (let i = 0; i < tipi.length; i++) {
      const pezzo = Number.isInteger(dati.p[i]) && PARTS[tipi[i]].items[dati.p[i]];

      if (!pezzo || (!perMod(tipi[i], pezzo, dati.m) && pezzo.id !== diSerie(tipi[i], dati.m))) {
        return null;
      }

      montaggio[tipi[i]] = pezzo.id;
    }

    if (!is4(dati.m)) {
      const cilindro = part('cil', montaggio.cil);

      if (
        !adatto('car', part('car', montaggio.car), cilindro) ||
        !adatto('lam', part('lam', montaggio.lam), cilindro)
      ) {
        return null;
      }
    }

    for (let i = 0; i < vociLuci.length; i++) {
      const millimetri = dati.l[i];

      if (!(
        typeof millimetri === 'number' &&
        millimetri >= 0 &&
        millimetri <= LUCI[vociLuci[i]].max
      )) {
        return null;
      }

      montaggio.lu[vociLuci[i]] = millimetri;
    }

    for (let i = 0; i < vociRegolazione.length; i++) {
      const numero = dati.a[i];

      if (numero == null) {
        continue;
      }

      if (this.valoreAmmesso(vociRegolazione[i], numero, montaggio) !== numero) {
        return null;
      }

      regolazioni[vociRegolazione[i]] = numero;
    }

    for (const voce in baseSetup(montaggio, DRAGDEF)) {
      if (regolazioni[voce] == null && voce !== 'mix' && voce !== 'bst') {
        return null;
      }
    }

    return { m: montaggio, a: regolazioni };
  },

  // Il meglio che quello scooter può fare quel giorno su quella strada: via perfetta, raffiche
  // tutte a favore, motore in giornata sì, curve ignorate.
  // Il passo è lo stesso della gara: più largo, con le frizioni al limite, dà un'altra corsa
  limiteScooter(montaggio, regolazioni, percorso, distanza, condizioni) {
    const prestazioni = calc(montaggio, regolazioni, percorso);
    const tracciato = via3d(percorso);
    const ventoMigliore = condizioni.w - (0.5 + Math.abs(condizioni.w) * 0.3) * 1.65;
    let tempoMigliore = 1e9;
    let velocitaMigliore = 0;

    for (const peso of [0, 1]) {
      const stato = inizio(prestazioni);
      const comandi = { thr: 1, aiuto: 0, peso, pow: 1.024 * condizioni.dens };
      let spazio = 0;
      let orologio = 0;
      let istantePartenza = null;

      while (spazio < distanza && orologio < 240) {
        const passo = 1 / 120;
        stato.tuck = 1;
        suStrada(
          prestazioni,
          stato,
          comandi,
          condizioni,
          tracciato.grade(spazio),
          ventoMigliore,
          passo,
          1.052,
        );
        spazio += stato.v * passo;
        orologio += passo;

        if (istantePartenza == null && spazio > 0.3) {
          istantePartenza = orologio;
        }

        velocitaMigliore = Math.max(velocitaMigliore, stato.v);
      }

      if (spazio >= distanza) {
        tempoMigliore = Math.min(tempoMigliore, orologio - istantePartenza);
      }
    }

    return {
      t: tempoMigliore > 1e8 ? 0 : tempoMigliore * 0.96 - 0.15,
      v: velocitaMigliore * 1.1 + 2.5,
    };
  },

  cacheLimiti: new Map(),

  // limite di un avversario, dai dati che trasmette. null: scooter non dichiarato o impossibile
  limiteAvversario(dati, idGara, percorso, distanza) {
    const dichiarato = dati?.cf;

    if (!dichiarato || dichiarato.r !== idGara) {
      return null;
    }

    const chiave = idGara + JSON.stringify(dichiarato);

    if (!this.cacheLimiti.has(chiave)) {
      if (this.cacheLimiti.size > 40) {
        this.cacheLimiti.clear();
      }

      let limite = null;

      try {
        const scooter = this.decodifica(dichiarato);

        if (
          scooter &&
          dichiarato.m === dati.lk?.m &&
          (part('cil', scooter.m.cil).cc || 70) === (+dati.lk?.cc || 70)
        ) {
          limite = this.limiteScooter(
            scooter.m,
            scooter.a,
            percorso,
            distanza,
            giornata(mulberry(idGara), percorso),
          );
        }
      } catch (e) {}

      this.cacheLimiti.set(chiave, limite);
    }

    return this.cacheLimiti.get(chiave);
  },

  // il risultato sta in piedi?
  risultatoValido(dati, tabellone) {
    const limite = this.limiteAvversario(dati, tabellone.rid, strada(tabellone.st), tabellone.ds);
    const numero = dato => typeof dato === 'number' && Number.isFinite(dato);

    if (!limite || ![dati.f, dati.rt, dati.et, dati.vf].every(numero)) {
      return false;
    }

    return (
      dati.rt >= 0 &&
      dati.rt <= 20 &&
      Math.abs(dati.f - dati.rt - dati.et) < 0.006 &&
      dati.et >= limite.t &&
      dati.vf <= limite.v * 3.6
    );
  },

  // fine del caricamento: catalogo e regole non si toccano più
  bloccaCatalogo() {
    const congela = oggetto => {
      if (oggetto && typeof oggetto === 'object' && !Object.isFrozen(oggetto)) {
        Object.freeze(oggetto);
        Object.values(oggetto).forEach(congela);
      }
    };

    [
      PARTS,
      MODELLI,
      ADJ,
      ADJF,
      LUCI,
      DIFF,
      SFIDANTI,
      RIDERS,
      TROFEI,
      PUNTATE,
      ZPF,
      ZSF,
      RUL,
      RETTI,
      TEAM,
      PIL0,
      LU0,
      MONTAGGIO_INIZIALE,
      BUONI,
      TRUCCHI,
      GUASTI,
    ].forEach(congela);
    Object.freeze(Guardia);
  },
};

// Modalità Boss: una firma al posto di un sì. La chiave che firma è cifrata con il codice, gli
// altri la verificano con quella pubblica: senza codice non si può fingere.
const Boss = {
  CHIAVE_PUBBLICA: {
    kty: 'EC',
    crv: 'P-256',
    x: 'wywxbsYQ-aun7nwIgoek1dV3RS3UeCToMaMmGcflAx4',
    y: 'zUHkuk-y6F7vr5DdUw3G7zRtUs2ci0BhD8EG9Hus2A4',
  },
  CHIAVE_CIFRATA: [
    'Fvn0Z976Vut06MHGULTypA==',
    'nF97KzFOISuDYZSx',
    'ul9s9CkxaivKo0VhgB9VR9cl0zShUEB2jaPkQtqlAbz4/sJmb0NyO6iXDdtCfGzjdGfUNQ1HDrWKHy4=',
  ],
  chiavePrivata: null,
  firmeVerificate: new Map(),
  daBase64: testo => Uint8Array.from(atob(testo), carattere => carattere.charCodeAt(0)),
  inByte: testo => new TextEncoder().encode(testo),
  ALGORITMO_FIRMA: { name: 'ECDSA', hash: 'SHA-256' },

  async usaChiave(segreto) {
    const curva = { name: 'ECDSA', namedCurve: 'P-256' };
    const chiave = await crypto.subtle.importKey(
      'jwk',
      { ...this.CHIAVE_PUBBLICA, d: segreto },
      curva,
      false,
      ['sign'],
    );
    this.chiaveVerifica ||= await crypto.subtle.importKey(
      'jwk',
      this.CHIAVE_PUBBLICA,
      curva,
      false,
      ['verify'],
    );
    const messaggio = this.inByte('prova');

    if (
      !(await crypto.subtle.verify(
        this.ALGORITMO_FIRMA,
        this.chiaveVerifica,
        await crypto.subtle.sign(this.ALGORITMO_FIRMA, chiave, messaggio),
        messaggio,
      ))
    ) {
      throw 0;
    }

    this.chiavePrivata = chiave;
    return true;
  },

  async apri(codice) {
    const [sale, iv, cifrato] = this.CHIAVE_CIFRATA.map(this.daBase64);

    const chiave = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: sale, iterations: 400000, hash: 'SHA-256' },
      await crypto.subtle.importKey('raw', this.inByte(codice), 'PBKDF2', false, ['deriveKey']),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );

    const segreto = new TextDecoder().decode(
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, chiave, cifrato),
    );
    await this.usaChiave(segreto);

    try {
      localStorage.setItem('zip27k', segreto);
    } catch (e) {}
  },

  // all'avvio: vale solo se c'è la chiave, non basta scriverlo nel salvataggio
  async riprendi(eraAttiva) {
    let segreto = null;

    try {
      segreto = localStorage.getItem('zip27k');
    } catch (e) {}

    if (segreto && window.crypto?.subtle) {
      try {
        await this.usaChiave(segreto);
        salvataggio.boss = true;

        if (!gara) {
          UI.ridisegna();
        }

        return;
      } catch (e) {}
    }

    if (eraAttiva) {
      UI.toast('Modalità Boss: riscrivi il codice una volta');
    }
  },

  async firma(id) {
    const minuto = (Date.now() / 6e4) | 0;
    return {
      t: minuto,
      s: btoa(
        String.fromCharCode(
          ...new Uint8Array(
            await crypto.subtle.sign(
              this.ALGORITMO_FIRMA,
              this.chiavePrivata,
              this.inByte(id + '|' + minuto),
            ),
          ),
        ),
      ),
    };
  },

  // vero solo a firma verificata; se è nuova la controlla e richiama fatto()
  firmaValida(id, firma, fatto) {
    if (
      !firma ||
      typeof firma.s !== 'string' ||
      firma.s.length > 120 ||
      !Number.isInteger(firma.t) ||
      Math.abs(Date.now() / 6e4 - firma.t) > 1440
    ) {
      return false;
    }

    const chiave = id + firma.t + firma.s;

    if (this.firmeVerificate.has(chiave)) {
      return this.firmeVerificate.get(chiave);
    }

    if (this.firmeVerificate.size > 200) {
      this.firmeVerificate.clear();
    }

    this.firmeVerificate.set(chiave, false);
    (async () => {
      this.chiaveVerifica ||= await crypto.subtle.importKey(
        'jwk',
        this.CHIAVE_PUBBLICA,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
      );

      if (
        await crypto.subtle.verify(
          this.ALGORITMO_FIRMA,
          this.chiaveVerifica,
          this.daBase64(firma.s),
          this.inByte(id + '|' + firma.t),
        )
      ) {
        this.firmeVerificate.set(chiave, true);
        fatto();
      }
    })().catch(() => {});
    return false;
  },
};

Guardia.correggiSalvataggio();
sistemaGarage();
Guardia.bloccaCatalogo();

;
// Avvio e ciclo principale.
{
  const cv = document.getElementById('view');

  const boot = () => {
    Snd.vol = salvataggio.opt.vol;
    GFX.init(cv);
    garage = new Garage();
    Input.init();
    const dono = regalo();

    {
      const h = WEB && /^#([a-z]{4})$/i.exec(location.hash);

      if (h) {
        UI.codiceInvito = h[1].toUpperCase();
      }

      UI.go(h ? 'online' : 'home');
    }

    document.getElementById('load').hidden = true;

    {
      const a = document.getElementById('avviso');
      document.getElementById('avvisot').textContent = AVVISO_SALVATAGGIO;

      {
        if (dono) {
          const p = document.createElement('p');
          p.className = 'dono';
          p.textContent = 'Regalo per tutti i piloti: +' + euro(dono) + ' in cassa!';
          document.getElementById('avvisot').before(p);
        }
      }

      a.hidden = false;
      a.querySelector('button').focus();
    }

    avviaCloud();
    Boss.riprendi(eraBoss).then(() => {
      if (ripreso) {
        UI.toast('Salvataggio modificato a mano: ho ripreso l’ultima copia buona');
      }
    });
    let last = performance.now();

    const loop = now => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      GFX.passo(dt);
      const j = performance.now();

      if (gara) {
        gara.frame(dt);

        if (gara && gara.net) {
          Net.invia(gara, now);
        }
      } else {
        garage.frame(dt);
      }

      GFX.js = (GFX.js || 0) * 0.95 + (performance.now() - j) * 0.05;
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    let px = null;
    cv.addEventListener('pointerdown', e => {
      if (!gara) {
        px = [e.clientX, e.clientY];
      }
    });
    addEventListener('pointermove', e => {
      if (!px) {
        return;
      }

      garage.a += (e.clientX - px[0]) * 0.008;
      garage.y = clamp(garage.y + (e.clientY - px[1]) * 0.006, 0.25, 2.6);
      px = [e.clientX, e.clientY];
      garage.auto = false;
    });
    addEventListener('pointerup', () => (px = null));
    cv.addEventListener(
      'wheel',
      e => {
        if (!gara) {
          garage.dist = clamp(garage.dist + e.deltaY * 0.002, 2.2, 5);
        }
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && gara && !gara.paused && !gara.net) {
        UI.pause();
      }
    });

    if (isTouch) {
      document.body.classList.add('touch');
    }
  };

  if (!window.THREE) {
    document.getElementById('loadt').textContent =
      'Non riesco a caricare la grafica 3D. Controlla la connessione e ricarica.';
  } else {
    Promise.race([
      document.fonts.load('italic 800 40px "Saira Extra Condensed"'),
      new Promise(r => setTimeout(r, 2500)),
    ])
      .catch(() => {})
      .then(() => {
        try {
          boot();
        } catch (e) {
          console.error(e);
          document.getElementById('load').hidden = false;
          document.getElementById('loadt').textContent =
            'Il 3D non si avvia su questo dispositivo: serve un browser con WebGL attivo.';
        }
      });
  }
}

})();
