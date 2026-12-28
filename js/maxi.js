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
    c: ['#f0cd00', '#a0a4a9', '#1b1c1f'],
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
    c: ['#76736a', '#5b5c5e', '#17181b'],
  },
});

const F4 = ['sh', 't1', 't5'];
const TM = ['t1', 't5'];
const famiglia = m =>
  m === 'runner' || m === 'runner125' ? 'r' : MODELLI[m]?.fam || MODELLI[m]?.marce || 'z';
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
      note: 'Fino a circa 2,4 bar.',
      giri: 1200,
      bar: 2.4,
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
        cv: 138,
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
      cv: 200,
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
        bar: 2.5,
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
  max: 2.5,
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
    max: 300,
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

const adjD = (k, m = salvataggio.mount.m, acc) => {
  const f = famiglia(m);
  const d = { ...ADJ[k], ...(ADJF[f]?.[k] || {}) };

  if (k === 'zp') {
    d.names = ZPF[f].map(z => z.join('/'));
  }

  if (k === 'zs') {
    d.names = ZSF[f].map(z => z.join('/'));
    d.max = d.names.length - 1;
  }

  if (k === 'bst') {
    const b = part('tur', salvataggio.mount.tur).bar;
    d.no = !b;
    d.max = b || ADJ.bst.max;
  }

  // le molle nuove sono per i 2 tempi
  if (k === 'mol' && f !== 'z' && f !== 'r') {
    d.max = 2;
  }

  // l'anticipo fisso si misura fino a valori che una centralina non usa
  if (k === 'adv' && part('acc', acc || salvataggio.mount.acc).pvl) {
    d.max = 36;
    d.step = 0.1;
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

// Potenza massima dei TMAX. Oltre, la centralina taglia tutta la curva in proporzione: vale per chi
// guida, per i rivali e per gli avversari online, che ricalcolano lo scooter dai pezzi dichiarati
const TETTO_CV = 150;
const colTetto = modello => modello === 'tmax500' || modello === 'tmax560';

// Il TMAX fuori regolamento di chi gestisce il gioco (fr nel montaggio): arriva a TETTO_FUORI. Tutti
// ne leggono i CV veri e i suoi tempi non fanno né record né classifica. fr 1 vale solo con il suo
// account; 2 è l'avversario online che si è fatto riconoscere con la firma di js/capo.js
const TETTO_FUORI = 160;
const fuoriRegola = m =>
  m.m === 'tmax560' &&
  (m.fr === 2 || (m.fr === 1 && Capo.suo() && (!Net.collegamento || Capo.acceso())));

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
    Math.max(0.05, 1 - 0.0014 * dA * dA) * // mai negativa, nemmeno con un anticipo assurdo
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

  const libera = r => {
    const x = r / peak;
    const e = x < 0.5 ? ePil * 0.6 + eMid * 0.4 : x < 0.8 ? eMid : 0;
    return (
      tetto(P * forma(r) * (1 + kb * (b ? sali(r, tur) : 0))) *
      mx *
      (x < 0.8 ? mix(e) : 1) *
      (r > lim ? Math.max(0, 1 - (r - lim) / 250) : 1)
    );
  };

  let massima = libera(peak);

  for (let r = 1500; colTetto(m.m) && r <= lim + 250; r += 50) {
    massima = Math.max(massima, libera(r));
  }

  const fuori = fuoriRegola(m);
  const limite = fuori ? TETTO_FUORI : TETTO_CV;
  const taglio = colTetto(m.m) && massima > limite ? limite / massima : 1;
  const curve = r => libera(r) * taglio;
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
    slC,
    cinCv,
    cap,
    taglio,
    fuori,
    clutch: a.cl,
    mor: fri.bite * cpa.pr,
    regge: tieni,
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

  if (c.fuori) {
    o.push(
      `Fuori regolamento: arriva a ${TETTO_FUORI} CV, gli altri lo leggono e i tempi non valgono ` +
        'per record e classifica.',
    );
  } else if (c.taglio < 1) {
    o.push(
      `Sei al limite di ${TETTO_CV} CV dei TMAX: altri cavalli non si aggiungono. Da qui contano ` +
        'trasmissione, peso e regolazioni.',
    );
  }

  o.push(...rischiFrizione(c));

  if (c.slC > 0.02) {
    o.push(`La cinghia slitta: regge ${c.cinCv} CV, il motore ne dà ` + `${Math.round(c.P)}.`);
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

  const k = autoSetup(m, trk);
  const giusto = totale(k.zp, k.zs, z);
  const nm = ZPF[famiglia(z)][k.zp].join('/') + ' e ' + ZSF[famiglia(z)][k.zs].join('/');

  if (c.fin > giusto * 1.1) {
    o.push('Rapporti troppo corti: finisci i giri presto. Prova ' + nm + '.');
  }

  if (c.fin < giusto * 0.9) {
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
      fri: 60 + Usura.prezzo(m, 'fri'),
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

// Il TMAX 560 più veloce trovato finora sui 150, 402 e 605 m entro il tetto di potenza, provato con il peso in avanti: lo usano
// Il Notaio e lo scooter del codice personale (js/codici.js)
const TMAX_RECORD = {
  mount: {
    car: 'c4',
    cil: 't595',
    carb: 'j2',
    mar: 'x2',
    acc: 'e2',
    ela: 'g4',
    rin: 'b3',
    oil: 'y2',
    ben: 'race',
    raf: 'w3',
    var: 'q3',
    fri: 'g2',
    gom: 'm3',
    fre: 'd0',
    forc: 'h0',
    amm: 'o0',
    aer: 'record',
    peso: 'n2',
    zav: 'z20',
    cam: 'gara',
    tur: 'fx3',
    ic: 'z2',
    rul: 'r3',
    cin: 'k2',
    cor: 'o3',
    cpa: 'w2',
    rid: 'd3',
  },
  adj: {
    drag: {
      mix: 3,
      sq: 0.6,
      bst: 1.75,
      jet: 198,
      pil: 100,
      spi: 5,
      adv: 10,
      vc: 31.75,
      zp: 2,
      zs: 1,
      rol: 13.5,
      mol: 0,
      cl: 5700,
      fp: 0,
      fd: 3,
      rp: 3,
      rd: 7,
      alt: 20,
      pf: 2.2,
      pr: 2.2,
      bb: 70,
    },
    linea: {
      mix: 3,
      sq: 0.6,
      bst: 1.65,
      jet: 188,
      pil: 98,
      spi: 2,
      adv: 16,
      vc: 30.75,
      zp: 4,
      zs: 0,
      rol: 13.5,
      mol: 0,
      cl: 5700,
      fp: 5,
      fd: 5,
      rp: 5,
      rd: 5,
      alt: 20,
      pf: 2.2,
      pr: 2.2,
      bb: 70,
    },
  },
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
    // quasi imbattibile: lo scooter da record, guidato bene e con i riflessi pronti
    riflessi: 0.14,
    adj: TMAX_RECORD.adj,
    m: { m: 'tmax560', pil: { kg: 75, cm: 175 }, ...TMAX_RECORD.mount },
    d: 'TMAX 560 con turbina grande, quasi imbattibile',
    f: 1,
    r: 1,
    c: ['#101114', '#d9a520', '#101114'],
  },
);

PUNTATE.push(12000, 20000, 30000);
