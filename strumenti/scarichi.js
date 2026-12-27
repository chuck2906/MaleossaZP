// Disegna gli scarichi dell'Officina e li scrive in parts/Scarichi: un file per ogni scarico del
// catalogo, con il suo id come nome, e kit-<id del cilindro> per quelli compresi in un motore.
//   node strumenti/scarichi.js
// Il gioco li monta al posto della marmitta dello scooter. Chi non ha un file qui tiene la sua: è
// il caso degli scarichi di serie. x in avanti dal perno della ruota dietro, y da terra, z a destra.
const F = require('./forme.js');
const M = require('./meccanica.js');
const { passi, piu, meno, unita, croce, curva, percorso, tubo, asta, tornio, botte } = F;
const { pezzo } = M;

const NERA = '#1b1c1f';
const GREZZO = '#99938a'; // lamiera cruda con il trasparente
const BRUNITO = '#7d6a58'; // collettore cotto dal calore
const ALLU = '#cdd1d5';
const TITANIO = '#a69e95';
const CARBONIO = '#1d1f22';
const ROSSO = '#c3161c';
const VUOTO = '#08090a';

// tubo a raggio variabile. via: punti, raggi: [quanto si è avanti da 0 a 1, raggio]
function corpo(via, raggi, { n = 38, lati = 14 } = {}) {
  const P = percorso(via, n);
  const r = curva(raggi);
  return { P, r, forma: tubo(P, r, { lati }), n };
}

// cordone di saldatura intorno al tubo
function cordoni(c, dove, h = 0.0016) {
  return dove.map(t => {
    const i = Math.min(c.n - 1, Math.max(1, Math.round(t * c.n)));
    const r = c.r(i / c.n);
    return tornio(
      [
        [-0.003, r - 0.001],
        [0, r + h],
        [0.003, r - 0.001],
      ],
      c.P[i],
      meno(c.P[i + 1], c.P[i - 1]),
      14,
    );
  });
}

// Silenziatore da a a b. r: raggio, alto: quanto è più alto che largo, punta: quanto si stringe in
// fondo, lati: 6 per quelli esagonali
function silenziatore(a, b, r, o = {}) {
  const { col = ALLU, capo = NERA, alto = 1, punta = 0.86, lati = 22, fascia, bocca = 0.45 } = o;
  const d = unita(meno(b, a));
  const l = Math.hypot(...meno(b, a));
  const v = unita(croce(d, [0, 1, 0]));
  const u = croce(v, d);
  const giro = lati < 10 ? Math.PI / lati : 0;
  const anello = (s, q) =>
    passi(0, 2 * Math.PI, lati)
      .slice(0, -1)
      .map(g =>
        piu(piu(piu(a, d, s), u, Math.cos(g + giro) * q * alto), v, Math.sin(g + giro) * q),
      );
  const capi = Math.min(0.022, l * 0.12);
  const f = r * bocca;
  const pezzi = [
    pezzo(
      `metallo (canna ${col})`,
      col,
      botte([anello(capi, r), anello(l - capi, r)], { sotto: false, sopra: false }),
      lati < 10 ? 20 : 40,
    ),
    pezzo(
      `metallo (fondelli ${capo})`,
      capo,
      [
        botte([anello(-0.004, r * 0.5), anello(0.004, r * 0.92), anello(capi, r * 1.03)]),
        botte(
          [
            anello(l - capi, r * 1.03),
            anello(l - 0.003, r * (punta + 0.06)),
            anello(l, r * punta),
            anello(l + 0.001, f),
            anello(l - 0.02, f * 0.96),
          ],
          { sopra: false },
        ),
      ],
      32,
    ),
    pezzo('plastica (vuoto)', VUOTO, F.tappo(anello(l - 0.02, f * 0.97)), 40),
  ];

  if (fascia) {
    const m = l * 0.5;
    pezzi.push(
      pezzo(
        `metallo (fascia ${fascia})`,
        fascia,
        botte([anello(m - 0.011, r * 1.035), anello(m + 0.011, r * 1.035)]),
        40,
      ),
    );
  }

  return pezzi;
}

// Marmitta a cassetta: un guscio ovale da a a b, più alto che largo
function cassetta(a, b, r, { alto = 1.25, col = NERA, tozzo = 0.16 } = {}) {
  const d = unita(meno(b, a));
  const l = Math.hypot(...meno(b, a));
  const v = unita(croce(d, [0, 1, 0]));
  const u = croce(v, d);
  const anello = (s, q) =>
    passi(0, 2 * Math.PI, 24)
      .slice(0, -1)
      .map(g => {
        const p = k => Math.sign(k) * Math.pow(Math.abs(k), 0.8);
        return piu(piu(piu(a, d, s), u, p(Math.cos(g)) * q * alto), v, p(Math.sin(g)) * q);
      });
  const t = l * tozzo;
  return pezzo(
    `metallo (guscio ${col})`,
    col,
    [
      botte([
        anello(0, r * 0.45),
        anello(t * 0.35, r * 0.8),
        anello(t, r),
        anello(l - t, r),
        anello(l - t * 0.3, r * 0.8),
        anello(l, r * 0.42),
      ]),
      // giunzione dei due gusci
      botte([anello(t - 0.004, r * 1.035), anello(t + 0.004, r * 1.035)]),
      botte([anello(l - t - 0.004, r * 1.035), anello(l - t + 0.004, r * 1.035)]),
    ],
    36,
  );
}

const tubetto = (via, r, col, n = 16) =>
  pezzo(`metallo (tubo ${col})`, col, tubo(percorso(via, n), r, { lati: 12 }), 46);
const staffe = L =>
  pezzo(
    'metallo (staffa)',
    '#8a8f94',
    L.map(([a, b]) => asta(a, b, 0.0055, 8)),
    36,
  );
const flangia = (c, dir, r) =>
  pezzo(
    'metallo (flangia)',
    '#b9bec3',
    tornio(
      [
        [-0.004, 0.0001],
        [-0.004, r],
        [0.004, r],
        [0.004, 0.0001],
      ],
      c,
      dir,
      14,
    ),
    30,
  );
// foro in fondo a un tubo
const foro = (p, dir, r) =>
  pezzo(
    'plastica (vuoto)',
    VUOTO,
    tornio(
      [
        [0.0008, r],
        [0.0008, 0.0001],
      ],
      p,
      dir,
      14,
    ),
    40,
  );

// ---------- scooter a variatore: il cilindro è sdraiato, il collettore esce da sotto e va a destra

const BOCCA_Z = [
  [0.4, 0.232, 0.044],
  [0.443, 0.21, 0.055],
  [0.452, 0.168, 0.072],
  [0.425, 0.138, 0.094],
];

// espansione da pista: pancia bassa, si ripiega in avanti e finisce in un silenziatore verso dietro
function pista({ R = 0.046, col = GREZZO, coll = BRUNITO, sil = {}, salda, giu = 0, corta = 0 }) {
  const c = corpo(
    [
      ...BOCCA_Z,
      [0.35, 0.136 - giu, 0.114],
      [0.24, 0.146 - giu, 0.132],
      [0.12, 0.17 - giu, 0.146],
      [0.01, 0.213, 0.152],
      [-0.08, 0.268, 0.153],
      [-0.14 + corta, 0.33, 0.151],
      [-0.135 + corta, 0.383, 0.15],
      [-0.07, 0.392, 0.15],
      [0.05, 0.352, 0.152],
      [0.13, 0.32, 0.165],
      [0.158, 0.308, 0.186],
      [0.125, 0.318, 0.203],
    ],
    [
      [0, 0.0135],
      [0.14, 0.0145],
      [0.22, 0.021],
      [0.34, R * 0.93],
      [0.41, R],
      [0.47, R * 0.98],
      [0.6, 0.02],
      [0.66, 0.0118],
      [1, 0.0118],
    ],
    { n: 58 },
  );
  const a = [0.125, 0.318, 0.203];
  const b = [-0.17 + corta, 0.42, 0.208];
  return [
    pezzo(`metallo (cono ${col})`, col, [c.forma, ...cordoni(c, salda || [0.22, 0.4, 0.6])], 44),
    tubetto(BOCCA_Z, 0.0143, coll, 14),
    ...silenziatore(a, b, 0.027, sil),
    flangia([0.4, 0.233, 0.044], [1, -0.4, 0.2], 0.024),
    staffe([
      [
        [0.02, 0.355, 0.182],
        [0.03, 0.3, 0.1],
      ],
      [
        [0.15, 0.2, 0.135],
        [0.17, 0.24, 0.09],
      ],
    ]),
  ];
}

// espansione da strada: pancia più piccola e silenziatore dritto verso dietro
function strada({ R = 0.041, col = NERA, coll = NERA, sil = {}, salda, r = 0.027, lungo = 1 }) {
  const c = corpo(
    [
      ...BOCCA_Z,
      [0.35, 0.137, 0.112],
      [0.25, 0.15, 0.13],
      [0.14, 0.182, 0.144],
      [0.05, 0.225, 0.15],
      [-0.02, 0.262, 0.152],
      [-0.06, 0.281, 0.153],
    ],
    [
      [0, 0.0128],
      [0.24, 0.0138],
      [0.36, 0.024],
      [0.54, R],
      [0.7, R],
      [0.88, 0.02],
      [1, 0.0125],
    ],
    { n: 42, lati: 16 },
  );
  const a = [-0.055, 0.278, 0.153];
  const b = piu(a, [-0.215, 0.105, 0.008], lungo);
  return [
    pezzo(`metallo (cono ${col})`, col, [c.forma, ...cordoni(c, salda || [0.36, 0.86])], 44),
    tubetto(BOCCA_Z, 0.0136, coll, 14),
    ...silenziatore(a, b, r, sil),
    flangia([0.4, 0.233, 0.044], [1, -0.4, 0.2], 0.024),
    staffe([
      [
        [0.1, 0.235, 0.146],
        [0.11, 0.27, 0.09],
      ],
    ]),
  ];
}

// catalizzata di serie: tubo sottile e barilotto nero con il riparo
function serie({ r = 0.05, l = 1 } = {}) {
  const a = [0.2, 0.19, 0.15];
  const b = piu(a, [-0.33, 0.12, 0.008], l);
  const d = unita(meno(b, a));
  const m = piu(a, meno(b, a), 0.5);
  const spina = [piu(b, d, -0.03), piu(b, d, 0.03), piu(b, [-0.055, -0.004, 0.004])];
  return [
    tubetto(
      [...BOCCA_Z, [0.36, 0.137, 0.112], [0.27, 0.16, 0.135], [0.2, 0.19, 0.15]],
      0.0125,
      '#5a5550',
      20,
    ),
    cassetta(a, b, r),
    tubetto(spina, 0.011, '#3a3b3e', 8),
    foro(spina[2], meno(spina[2], spina[1]), 0.009),
    // riparo di lamiera con le feritoie
    pezzo(
      'plastica (riparo)',
      '#2c2d30',
      F.rilievo(
        F.rettangolo(0.19 * l, r * 1.35, 0.014),
        0,
        0.006,
        (x, y, h) => piu(piu(piu(m, d, -x), [d[1], -d[0], 0], -y), [0, 0, 1], r * 0.98 + h),
        0.002,
      ),
      34,
    ),
    pezzo(
      'plastica (feritoie)',
      VUOTO,
      [-0.055, -0.028, 0, 0.028, 0.055].map(x =>
        F.rilievo(
          F.rettangolo(0.01, r * 0.85, 0.004),
          0,
          0.0008,
          (s, y, h) =>
            piu(
              piu(piu(m, d, -(x * l + s)), [d[1], -d[0], 0], -y),
              [0, 0, 1],
              r * 0.98 + 0.006 + h,
            ),
          0.0002,
        ),
      ),
      34,
    ),
    flangia([0.4, 0.233, 0.044], [1, -0.4, 0.2], 0.022),
  ];
}

// ---------- scooter a marce: il cilindro è a destra, lo scarico guarda in basso

// y0: quanto sale la bocca del cilindro, dx: quanto è più avanti
const bocca = (dx = 0, s = -1) => [
  [0.352 + dx, 0.32, 0],
  [0.392 + dx, 0.272, 0.022 * s],
  [0.4 + dx, 0.205, 0.055 * s],
];

// a sinistra sotto la scocca. R: pancia, su: quanto passa in alto
function sinistra({ R, col, coll = col, sil, dx = 0, su = 0, r0 = 0.0135, salda = [0.3, 0.78] }) {
  const B = bocca(dx);
  const fine = [-0.055, 0.152 + su * 1.5, -0.118];
  const c = corpo(
    [
      ...B,
      [0.365 + dx, 0.155 + su * 0.3, -0.083],
      [0.28, 0.13 + su * 0.6, -0.1],
      [0.17, 0.125 + su * 0.85, -0.112],
      [0.05, 0.135 + su * 1.15, -0.118],
      fine,
    ],
    [
      [0, r0],
      [0.3, r0 * 1.12],
      [0.5, R * 0.9],
      [0.6, R],
      [0.74, R],
      [0.93, 0.019],
      [1, 0.0125],
    ],
    { n: 40 },
  );
  return [
    pezzo(`metallo (cono ${col})`, col, [c.forma, ...cordoni(c, salda)], 44),
    ...(coll === col ? [] : [tubetto(B, r0 * 1.06, coll, 10)]),
    ...sil(fine),
    staffe([
      [
        [0.2, 0.14 + su + R * 0.8, -0.105],
        [0.23, 0.235 + su * 0.4, -0.05],
      ],
    ]),
  ];
}

// a destra: passa sotto il carter e risale dietro, con il silenziatore a fianco della ruota
function destra({
  R,
  col,
  coll = col,
  dx = 0,
  sil,
  r0 = 0.0145,
  salda = [0.32, 0.5, 0.74],
  z = 0,
}) {
  const B = bocca(dx, 0.35);
  const y = 0.062 + R * 0.62;
  const fine = [-0.115, 0.17, 0.128 + z];
  const c = corpo(
    [
      ...B.slice(0, 2),
      [0.425 + dx, 0.2, 0.012],
      [0.41 + dx, 0.135, 0.03],
      [0.345 + dx, y + 0.008, 0.058],
      [0.24, y, 0.082],
      [0.12, y + 0.002, 0.1 + z * 0.6],
      [0.01, y + 0.018, 0.116 + z],
      [-0.065, 0.128, 0.125 + z],
      fine,
    ],
    [
      [0, r0],
      [0.26, r0 * 1.12],
      [0.42, R * 0.86],
      [0.52, R],
      [0.68, R],
      [0.86, 0.022],
      [0.93, 0.0135],
      [1, 0.0135],
    ],
    { n: 44, lati: 13 },
  );
  return [
    pezzo(`metallo (cono ${col})`, col, [c.forma, ...cordoni(c, salda)], 44),
    ...(coll === col
      ? []
      : [tubetto([...B.slice(0, 2), [0.425 + dx, 0.2, 0.012]], r0 * 1.06, coll, 10)]),
    ...sil(fine),
    staffe([
      [
        [-0.03, 0.15, 0.122 + z],
        [0.0, 0.2, 0.09],
      ],
    ]),
  ];
}

// silenziatore che parte dalla fine del tubo
const dritto = (v, r, o) => p => silenziatore(piu(p, unita(v), -0.006), piu(p, v), r, o);
// senza silenziatore: solo un codino
const codino =
  (v, col, r = 0.0115) =>
  p => {
    const q = piu(p, v);
    return [tubetto([p, piu(p, v, 0.5), q], r, col, 6), foro(q, v, r * 0.85)];
  };

// ---------- maxi: collettore sotto e canna alta a destra

function maxi({ via, a, b, r, coll, r0 = 0.02, sil, raccordo }) {
  const d = unita(meno(b, a));
  const inizio = piu(a, d, 0.004);
  return [
    ...via.map(v => tubetto([inizio, ...v], r0, coll, 26)),
    pezzo(
      'metallo (raccordo)',
      raccordo || coll,
      tornio(
        [
          [-0.012, r0 * 1.02],
          [0.02, r0 * 1.12],
          [0.05, r * 0.72],
          [0.075, r * 0.9],
        ],
        inizio,
        d,
        20,
      ),
      40,
    ),
    ...silenziatore(piu(a, d, 0.055), b, r, sil),
    staffe([
      [
        piu(piu(a, meno(b, a), 0.5), [0, 0, -r * 0.8]),
        piu(piu(a, meno(b, a), 0.5), [0.04, 0.0, -r - 0.05]),
      ],
    ]),
  ];
}

const VIA_SH = [
  [
    [0.13, 0.225, 0.19],
    [0.24, 0.172, 0.16],
    [0.36, 0.165, 0.11],
    [0.44, 0.2, 0.05],
    [0.46, 0.25, 0.03],
  ],
];
const VIA_T1 = [
  [
    [0.5, 0.203, 0.186],
    [0.64, 0.2, 0.15],
    [0.82, 0.208, 0.09],
    [0.95, 0.235, 0.045],
  ],
];
const VIA_T5 = [
  [
    [0.37, 0.215, 0.196],
    [0.47, 0.172, 0.18],
    [0.62, 0.156, 0.14],
    [0.8, 0.165, 0.085],
    [0.95, 0.2, 0.04],
  ],
];

const pezzi = {
  // Zip, Free, Scarabeo, Sfera
  orig: serie(),
  nardo: strada({ R: 0.043, sil: { col: ALLU, capo: '#8f959b' }, lungo: 0.9 }),
  team4: strada({ R: 0.045, sil: { col: NERA, capo: NERA, fascia: ROSSO }, r: 0.03, lungo: 0.95 }),
  fr4: strada({ R: 0.047, col: GREZZO, coll: BRUNITO, sil: { col: ALLU }, r: 0.027, lungo: 1.08 }),
  fr5: pista({ R: 0.047, sil: { col: ALLU, fascia: NERA } }),
  sport: strada({ R: 0.039, sil: { col: NERA, capo: ALLU }, r: 0.032, lungo: 0.72 }),
  replica: strada({ R: 0.044, sil: { col: ROSSO, capo: NERA }, r: 0.027, lungo: 1.05 }),
  team: pista({ R: 0.049, sil: { col: '#26282c', capo: ROSSO } }),
  r18: pista({
    R: 0.051,
    col: '#aaa59d',
    sil: { col: ALLU, capo: ALLU },
    salda: [0.18, 0.22, 0.26, 0.3, 0.35, 0.4, 0.45, 0.5, 0.54, 0.59],
  }),
  lsc: pista({
    R: 0.05,
    col: '#b3b0aa',
    coll: '#6d7487',
    sil: { col: '#2456a8', capo: ALLU },
    salda: [0.2, 0.28, 0.36, 0.46, 0.53, 0.6],
  }),
  tcrex: pista({
    R: 0.052,
    col: '#8f8578',
    sil: { col: ALLU, capo: NERA, fascia: '#d8a319' },
    salda: [0.2, 0.25, 0.31, 0.38, 0.46, 0.52, 0.58],
    giu: 0.004,
  }),
  // Runner
  rorig: serie({ r: 0.056, l: 1.06 }),
  rtec: strada({
    R: 0.048,
    col: '#c4c8cb',
    coll: '#c4c8cb',
    sil: { col: ALLU, capo: '#b4b9be' },
    r: 0.031,
    lungo: 1.15,
  }),
  rmhr: pista({ R: 0.054, sil: { col: '#26282c', capo: ROSSO }, giu: 0.006 }),
  // Smallframe
  sm1: sinistra({ R: 0.034, col: NERA, sil: codino([-0.1, 0.004, -0.004], NERA) }),
  sm2: sinistra({
    R: 0.043,
    col: NERA,
    su: 0.004,
    sil: dritto([-0.18, 0.05, -0.008], 0.026, { col: ALLU, capo: NERA }),
  }),
  sm3: destra({
    R: 0.045,
    col: GREZZO,
    coll: BRUNITO,
    sil: dritto([-0.2, 0.1, 0.006], 0.027, { col: ALLU, capo: ALLU }),
    salda: [0.26, 0.34, 0.42, 0.52, 0.68, 0.78, 0.86],
  }),
  // la stampata VMC: guscio verniciato con la giunta, silenziatore corto e chiaro
  svmc: sinistra({
    R: 0.046,
    col: '#2a2c30',
    coll: '#2a2c30',
    su: 0.01,
    sil: dritto([-0.16, 0.055, -0.006], 0.028, { col: '#dfe2e4', capo: ALLU, bocca: 0.5 }),
    salda: [0.36, 0.72],
  }),
  sfalc: destra({
    R: 0.049,
    col: '#b0aca4',
    coll: BRUNITO,
    r0: 0.016,
    sil: dritto([-0.22, 0.11, 0.006], 0.028, { col: CARBONIO, capo: ALLU }),
    salda: [0.26, 0.33, 0.4, 0.47, 0.54, 0.68, 0.76, 0.84],
  }),
  sm3rr: destra({
    R: 0.052,
    col: '#a39d94',
    coll: '#6d7487',
    r0: 0.0165,
    z: 0.005,
    sil: dritto([-0.21, 0.105, 0.005], 0.031, { col: ALLU, capo: NERA, fascia: ROSSO }),
    salda: [0.28, 0.36, 0.45, 0.55, 0.7, 0.84],
  }),
  sm4: sinistra({
    R: 0.053,
    col: '#a39d94',
    coll: BRUNITO,
    su: 0.026,
    r0: 0.0165,
    sil: dritto([-0.2, 0.075, -0.004], 0.029, { col: ALLU, capo: NERA }),
    salda: [0.3, 0.38, 0.47, 0.6, 0.74, 0.86],
  }),
  sm5: destra({
    R: 0.054,
    col: '#8b8175',
    coll: BRUNITO,
    r0: 0.019,
    z: 0.008,
    sil: dritto([-0.23, 0.11, 0.004], 0.033, { col: ALLU, capo: '#33363b' }),
    salda: [0.28, 0.4, 0.52, 0.68, 0.82],
  }),
  // Largeframe
  lm1: M.padella({ r: 0.038, r0: 0.016, coda: '#d9dcdf' }),
  lm2: destra({
    R: 0.047,
    col: NERA,
    dx: 0.018,
    sil: dritto([-0.19, 0.06, 0.006], 0.028, { col: NERA, capo: NERA, fascia: ROSSO }),
    salda: [0.32, 0.8],
  }),
  lm3: M.padella({ r: 0.041, r0: 0.0185, col: '#34363a', coda: '#d9dcdf' }),
  lm4: destra({
    R: 0.052,
    col: NERA,
    dx: 0.018,
    r0: 0.017,
    sil: dritto([-0.17, 0.06, 0.006], 0.032, { col: ALLU, capo: ALLU }),
    salda: [0.32, 0.8],
  }),
  lm5: destra({
    R: 0.054,
    col: '#aaa59d',
    coll: BRUNITO,
    dx: 0.018,
    r0: 0.0175,
    z: 0.004,
    sil: dritto([-0.21, 0.07, 0.006], 0.03, { col: '#2b2d31', capo: ALLU }),
    salda: [0.27, 0.34, 0.43, 0.52, 0.68, 0.77, 0.86],
  }),
  lm6: destra({
    R: 0.057,
    col: '#8b8175',
    coll: BRUNITO,
    dx: 0.018,
    r0: 0.021,
    z: 0.008,
    sil: dritto([-0.23, 0.075, 0.004], 0.035, { col: ALLU, capo: '#33363b' }),
    salda: [0.28, 0.4, 0.52, 0.68, 0.82],
  }),
  // a cassetta: la BigBox è la più grossa, la Road ha il guscio più basso e il codino in basso
  lbb1: M.padella({ r: 0.043, r0: 0.0175, col: '#232528', coda: '#1b1c1f' }),
  lsip1: M.padella({ r: 0.04, r0: 0.0185, col: '#17181a', coda: '#c9ccd0' }),
  lbb2: M.padella({ r: 0.046, r0: 0.019, col: '#232528', coda: '#1b1c1f' }),
  lmpc: M.padella({ r: 0.042, r0: 0.0185, col: '#8d9196', coda: ROSSO }),
  lsip2: M.padella({ r: 0.043, r0: 0.0195, col: '#17181a', coda: '#c9ccd0' }),
  lsns: destra({
    R: 0.053,
    col: GREZZO,
    coll: '#a58a6c',
    dx: 0.018,
    r0: 0.018,
    z: 0.004,
    sil: dritto([-0.22, 0.065, 0.006], 0.033, { col: ALLU, capo: NERA, bocca: 0.5 }),
    salda: [0.3, 0.42, 0.55, 0.7, 0.84],
  }),
  lnes: destra({
    R: 0.056,
    col: '#77736e',
    coll: BRUNITO,
    dx: 0.018,
    r0: 0.018,
    z: 0.006,
    sil: dritto([-0.19, 0.08, 0.006], 0.032, { col: TITANIO, capo: CARBONIO }),
    salda: [0.27, 0.33, 0.39, 0.46, 0.53, 0.68, 0.77, 0.86],
  }),
  // SH 300
  s1: maxi({
    via: VIA_SH,
    coll: '#8d9298',
    a: [0.1, 0.262, 0.2],
    b: [-0.19, 0.445, 0.214],
    r: 0.05,
    r0: 0.0165,
    sil: { col: CARBONIO, capo: ALLU, bocca: 0.5 },
  }),
  s2: maxi({
    via: VIA_SH,
    coll: '#a58a6c',
    a: [0.1, 0.262, 0.2],
    b: [-0.27, 0.495, 0.218],
    r: 0.052,
    r0: 0.019,
    sil: { col: ALLU, capo: CARBONIO, lati: 6, punta: 0.8, bocca: 0.5 },
  }),
  // TMAX 500
  u1: maxi({
    via: VIA_T1,
    coll: '#8a8378',
    a: [0.4, 0.228, 0.196],
    b: [-0.09, 0.43, 0.222],
    r: 0.058,
    sil: { col: CARBONIO, capo: ALLU, bocca: 0.52 },
  }),
  u2: maxi({
    via: [
      VIA_T1[0],
      [
        [0.5, 0.216, 0.158],
        [0.64, 0.198, 0.112],
        [0.82, 0.204, 0.05],
        [0.95, 0.235, 0.0],
      ],
    ],
    coll: '#a58a6c',
    a: [0.4, 0.228, 0.196],
    b: [-0.27, 0.505, 0.228],
    r: 0.06,
    sil: { col: TITANIO, capo: CARBONIO, alto: 1.18, punta: 0.78, bocca: 0.55 },
  }),
  // TMAX 560
  x1: maxi({
    via: VIA_T5,
    coll: '#a08a78',
    a: [0.3, 0.262, 0.2],
    b: [-0.24, 0.558, 0.222],
    r: 0.054,
    r0: 0.0225,
    sil: { col: TITANIO, capo: CARBONIO, alto: 1.2, punta: 0.72, bocca: 0.55, fascia: ROSSO },
  }),
  x2: maxi({
    via: VIA_T5,
    coll: '#7f7a86',
    a: [0.3, 0.262, 0.2],
    b: [-0.2, 0.536, 0.22],
    r: 0.06,
    r0: 0.0235,
    sil: { col: '#8f8a86', capo: CARBONIO, lati: 6, punta: 0.82, bocca: 0.5 },
  }),
};

// ---------- compresi nei motori completi

const kit = {
  // TCR 125: la stessa espansione artigianale con la pancia più grossa
  tcr125: pista({
    R: 0.056,
    col: '#8f8578',
    sil: { col: ALLU, capo: NERA, fascia: '#d8a319' },
    salda: [0.18, 0.22, 0.27, 0.33, 0.4, 0.46, 0.52, 0.58],
    giu: 0.008,
  }),
  sf175: destra({
    R: 0.05,
    col: '#b0aca4',
    coll: BRUNITO,
    r0: 0.0165,
    sil: dritto([-0.24, 0.12, 0.006], 0.028, { col: CARBONIO, capo: ALLU }),
    salda: [0.26, 0.33, 0.4, 0.47, 0.54, 0.68, 0.76, 0.84],
  }),
  // TM: scarico da kart, collettore con le molle, pancia enorme e silenziatore grosso e corto
  stm: [
    ...destra({
      R: 0.061,
      col: '#5d5a57',
      coll: '#a58a6c',
      r0: 0.0185,
      z: 0.012,
      sil: dritto([-0.21, 0.09, 0.004], 0.043, {
        col: ALLU,
        capo: NERA,
        fascia: ROSSO,
        bocca: 0.34,
      }),
      salda: [0.24, 0.42, 0.68],
    }),
    pezzo(
      'metallo (molle)',
      '#d8dbde',
      [
        [0.436, 0.196, 0.034],
        [0.436, 0.196, -0.012],
      ].map(p => F.molla(p, piu(p, [-0.012, -0.055, 0.014]), 0.0055, 0.0015, 5, 3)),
      40,
    ),
  ],
};

for (const id in kit) {
  pezzi['kit-' + id] = kit[id];
}

F.salva('Scarichi', pezzi);
