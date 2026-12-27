// Disegna la carrozzeria del TMAX 560 e la scrive in parts/YamahaTMAX560.
//   node strumenti/tmax560.js
// Le linee sono lette dalla vista laterale e da quella frontale. x in avanti dal perno della ruota
// dietro, y da terra, z a destra. Ruote, freni, manubrio, forcella e turbo restano com'erano.
const F = require('./forme.js');
const M = require('./meccanica.js');
const {
  mix,
  liscio,
  passi,
  piu,
  meno,
  unita,
  croce,
  curva,
  coppia,
  specchia,
  gira,
  rete,
  botte,
  tubo,
  asta,
  tornio,
  rilievo,
  rettangolo,
  vite,
} = F;
const { pezzo, NERO, ANTRACITE, ACCIAIO } = M;
const { lungo, normale, pannello, rivolta, telo, logo, tondo } = require('./carena.js');

const V1 = '#76736a';
const V2 = '#5b5c5e';
const V3 = '#17181b';
const GRIGIO = '#2f3032'; // plastica grezza del tunnel
const PERNO = [0.487, 0.268]; // perno del forcellone, sotto il coperchio tondo
const SU = 0.02; // la carrozzeria è disegnata a scooter carico: si alza di tanto

// dalla vista laterale di riferimento (382 punti per metro) ai metri
const S = (a, b) => [(a - 146) / 382, (562 - b) / 382];
const coppie = L => L.map(([a, b, c, d]) => [...S(a, b), ...S(c, d)]);

// ---------- muso: una sola superficie, dal centro (a = 0) al fianco (a = 1) e poi dritto indietro

const PROFILO = curva([
  // y, x al centro, x dove la larghezza è massima, mezza larghezza
  [0.42, 1.6, 1.34, 0.19],
  [0.5, 1.682, 1.36, 0.208],
  [0.58, 1.718, 1.36, 0.224],
  [0.645, 1.745, 1.36, 0.228],
  [0.7, 1.735, 1.35, 0.228],
  [0.78, 1.714, 1.34, 0.226],
  [0.85, 1.682, 1.32, 0.224],
  [0.935, 1.63, 1.29, 0.221],
  [1.005, 1.566, 1.26, 0.219],
  [1.105, 1.472, 1.2, 0.221],
  [1.21, 1.398, 1.16, 0.226],
  [1.34, 1.31, 1.12, 0.232],
  [1.46, 1.232, 1.09, 0.226],
]);
const TONDO = 0.64; // esponente della pianta: 1 è un'ellisse, più piccolo è un muso squadrato

// piega viva che corre dal manubrio al mento
const piega = x =>
  curva([
    [1.1, 0.85],
    [1.24, 0.822],
    [1.45, 0.728],
    [1.64, 0.64],
    [1.76, 0.63],
  ])(x);

function muso(a, y) {
  const [centro, x0, w] = PROFILO(y);
  const g = Math.min(1, Math.max(0, a)) * (Math.PI / 2);
  const x = a <= 1 ? x0 + (centro - x0) * Math.pow(Math.cos(g), TONDO) : x0 - (a - 1) * 0.4;
  let z = a <= 1 ? w * Math.pow(Math.max(0, Math.sin(g)), TONDO) : w - 0.05 * (a - 1) ** 1.5;
  const d = y - piega(x);
  // sopra la piega il fianco si chiude verso l'alto
  z -= 0.31 * Math.min(Math.max(0, d), 0.29) * Math.pow(Math.max(0, Math.sin(g)), 0.8);
  return [x, y, z];
}

// dalla vista laterale e da quella frontale al punto (a, y) della superficie
function lato(x, y) {
  const [centro, x0] = PROFILO(y);

  if (x <= x0) {
    return [1 + (x0 - x) / 0.4, y];
  }

  const c = Math.min(1, (x - x0) / (centro - x0));
  return [Math.acos(Math.pow(c, 1 / TONDO)) / (Math.PI / 2), y];
}

function fronte(z, y) {
  let [a, b] = [0, 1];

  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    muso(m, y)[2] < z ? (a = m) : (b = m);
  }

  return [z ? a : 0, y];
}

const sulMuso = L => L.map(([a, b, c, d]) => [...lato(...S(a, b)), ...lato(...S(c, d))]);
const daDavanti = L => L.map(([a, b, c, d]) => [...fronte(a, b), ...fronte(c, d)]);

// fianchetto sotto la piega: rientra di uno scalino e in punta gira verso il centro
const PIANTA = curva([
  // x, mezza larghezza
  [1.08, 0.212],
  [1.3, 0.214],
  [1.45, 0.211],
  [1.545, 0.205],
  [1.61, 0.187],
  [1.66, 0.162],
  [1.71, 0.122],
]);
const fianchetto = (x, y) => [x, y, PIANTA(x) + 0.05 * (y - 0.6)];

// carena alta: [bordo basso sulla piega, bordo alto] dal manubrio al centro del muso
const ALTA = [
  ...sulMuso([
    [583, 236, 583, 222],
    [612, 244, 622, 203],
    [660, 262, 676, 189],
    [705, 285, 692, 172],
  ]),
  ...daDavanti([
    [0.2, 0.668, 0.134, 1.012],
    [0.15, 0.652, 0.1, 0.972],
    [0.08, 0.647, 0.045, 0.908],
    [0, 0.645, 0, 0.884],
  ]),
];
// fianchetto sotto la piega, fino alla freccia
const FIANCHETTO = coppie([
  [591, 246, 588, 240],
  [618, 270, 640, 257],
  [660, 309, 690, 280.5],
  [705, 352, 735, 303],
  [736, 379, 768, 321],
  [757, 371, 783, 329],
  [778, 361, 795, 339],
]);
const FRECCIA = coppie([
  [736, 382, 737, 380.5],
  [750, 395, 757, 372.5],
  [768, 383, 778, 362.5],
  [783, 370, 795, 340.5],
]);
const FARO = daDavanti([
  [0.186, 0.716, 0.171, 0.838],
  [0.12, 0.692, 0.124, 0.828],
  [0.06, 0.672, 0.074, 0.814],
  [0.02, 0.66, 0.036, 0.8],
]);

function musoPezzi() {
  const alta = pannello(ALTA, muso, { n: 6, m: 12, segno: -1, chiudi: 1 });
  const bassa = pannello(FIANCHETTO, fianchetto, { n: 5, m: 6, orlo: 0.03 });
  // becco nero sotto il parabrezza, con il bordo alto a punte
  const becco = pannello(
    [
      ...daDavanti([
        [0, 0.888, 0, 1.12],
        [0.044, 0.912, 0.03, 1.135],
        [0.098, 0.976, 0.075, 1.118],
        [0.132, 1.016, 0.112, 1.135],
      ]),
      ...sulMuso([
        [692, 170, 668, 122],
        [682, 184, 655, 128],
      ]),
    ],
    muso,
    { n: 4, m: 8, segno: -1, chiudi: 2, alza: -0.002 },
  );
  const alto = lungo(ALTA.slice(0, 4), 5).map(([, , a, b]) => piu(muso(a, b), [0, -0.004, -0.004]));
  // chiude la mezzaluna tra il dorso bombato e il retroscudo
  const labbro = rivolta(
    rete(
      [0.05, 0.02, -0.03].map((su, i) => {
        const [x, y, z] = piu(muso(...lato(...S(585, 224))), [0, 0, -0.006]);
        return passi(1, -1, 12).map(k => [
          x - [0.001, 0.004, 0][i] * (1 - k * k),
          y + (i === 2 ? su : su * (1 - k * k)),
          z * k * (i === 2 ? 0.985 : 1),
        ]);
      }),
    ),
    [-1, 0.3, 0],
  );
  const mento = lungo(ALTA, 4)
    .slice(12)
    .map(([a, b]) => piu(muso(a, b), [-0.004, 0.008, -0.006 * (a > 0.06)]));
  const sotto = lungo(FIANCHETTO, 4)
    .slice(8)
    .map(([, , a, b]) => piu(fianchetto(a, b), [-0.02, 0, -0.03]));
  const stemma = S(742, 357);
  const n = normale(fianchetto, ...stemma);
  const stella = (g, r) =>
    piu(fianchetto(stemma[0] + Math.cos(g) * r, stemma[1] + Math.sin(g) * r), n, 0.0028);
  return [
    pezzo(
      'vernice1',
      V1,
      [coppia(rivolta(alta, [1, 0, 1])), coppia(rivolta(bassa, [0.4, 0, 1]))],
      26,
    ),
    pezzo('vernice3', V3, coppia(rivolta(becco, [1, 0.5, 0.3])), 30),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        telo(alto, [0, 1, 0], { pancia: [0, 0.05, 0] }),
        labbro,
        telo(mento, [0, -1, 0], { pancia: [-0.03, 0.04, 0] }),
        telo(sotto, [1, 0, 0], { pancia: [-0.14, 0, 0] }),
      ],
      50,
    ),
    pezzo(
      'metallo (stemma chiaro)',
      '#a4aaaf',
      [
        tubo(
          passi(0, 2 * Math.PI, 28)
            .slice(0, -1)
            .map(g => stella(g, 0.0195)),
          0.0013,
          { lati: 5, chiuso: true },
        ),
        ...[30, 90, 150, 210, 270, 330].map(g =>
          asta(stella(0, 0), stella(g * F.GRADI, 0.0185), 0.0018, 5),
        ),
      ].map(coppia),
      40,
    ),
    pezzo(
      'metallo (stemma)',
      '#2a2b2e',
      coppia(
        tornio(
          [
            [-0.002, 0.0225],
            [0.002, 0.0225],
            [0.003, 0.0205],
            [0.0018, 0.019],
            [0.0018, 0.0001],
          ],
          fianchetto(...stemma),
          n,
          24,
        ),
      ),
      40,
    ),
  ];
}

function parabrezza() {
  // lastra trasparente larga, con gli angoli in alto smussati
  const G = passi(0, 1, 16).map(k => {
    const y = mix(1.03, 1.452, k);
    const w = mix(0.62, 0.8, liscio(0, 0.45, k)) * (1 - 0.3 * Math.max(0, (k - 0.7) / 0.3) ** 2);
    return passi(-1, 1, 16).map(u => {
      const p = muso(Math.abs(u * w), y - 0.09 * k ** 2 * Math.abs(u) ** 3);
      return [p[0] + 0.007, p[1], p[2] * Math.sign(u || 1)];
    });
  });
  const bordo = [
    ...G.map(r => r[0]),
    ...G.at(-1).slice(1, -1),
    ...[...G].reverse().map(r => r.at(-1)),
  ];
  return [
    pezzo('vetro', '#cfe0e8', rivolta(rete(G), [1, 0.5, 0]), 60),
    pezzo('plastica (bordo del vetro)', '#6f7a80', tubo(bordo, 0.0018, { lati: 5 }), 50),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [0.2, 0.45].flatMap(a =>
        [1, -1].map(s => {
          const p = muso(a, 1.075);
          return vite([p[0] + 0.007, p[1], p[2] * s], [1, 0.8, s * a], 0.0055, true);
        }),
      ),
      40,
    ),
  ];
}

const mix2 = ([a, b, c, d], t) => [mix(a, c, t), mix(b, d, t)];

function fari() {
  const fondo = pannello(FARO, muso, { n: 5, m: 6, segno: -1, alza: 0.0025, orlo: 0.008 });
  const vetro = pannello(FARO, muso, { n: 5, m: 6, segno: -1, alza: 0.012, orlo: 0.012 });
  const freccia = pannello(FRECCIA, fianchetto, { n: 5, m: 4, alza: 0.001, orlo: 0.014 });
  // proiettore grande e, sopra all'esterno, la luce di posizione
  const luci = [
    [0.108, 0.746, 0.033],
    [0.146, 0.806, 0.016],
  ].map(([z, y, r]) => {
    const p = fronte(z, y);
    const n = normale(muso, ...p).map(q => -q);
    return { c: piu(muso(...p), n, 0.003), d: unita(piu(n, [0.5, 0, 0])), r };
  });
  const ghiera = luci.map(({ c, d, r }) =>
    tornio(
      [
        [-0.006, r * 1.28],
        [0.006, r * 1.28],
        [0.0095, r * 1.2],
        [0.004, r],
      ],
      c,
      d,
      28,
    ),
  );
  const lampada = luci.map(({ c, d, r }) =>
    tornio(
      [
        [0.003, r * 1.02],
        [0.0055, r * 0.7],
        [0.007, r * 0.35],
        [0.0075, 0.0001],
      ],
      c,
      d,
      24,
    ),
  );
  // parabola cromata in alto all'esterno e baffo lungo il bordo basso
  const T = (i, t) => mix2(FARO[i], t);
  const parabola = pannello(
    [
      [...T(0, 0.42), ...T(0, 0.93)],
      [...T(1, 0.6), ...T(1, 0.93)],
      [...T(2, 0.78), ...T(2, 0.93)],
    ],
    muso,
    { n: 5, m: 4, segno: -1, alza: 0.0045, orlo: 0.006 },
  );
  const baffo = tubo(
    lungo(FARO, 4).map(r => {
      const q = mix2(r, 0.08);
      return piu(muso(...q), normale(muso, ...q), -0.004);
    }),
    0.0022,
    { lati: 5 },
  );
  const filo = lungo(FRECCIA, 3)
    .slice(3, -1)
    .map(([a, b, c, d]) => piu(fianchetto(mix(a, c, 0.5), mix(b, d, 0.5)), [-0.003, 0, -0.004]));
  return [
    pezzo('metallo (parabola)', '#6d777f', coppia(rivolta(parabola, [1, 0, 1])), 40),
    pezzo('metallo (baffo)', '#aab2b8', coppia(baffo), 50),
    pezzo('metallo (fondo del faro)', '#121417', coppia(rivolta(fondo, [1, 0, 1])), 40),
    pezzo('metallo (ghiera)', '#8d949a', ghiera.map(coppia), 40),
    pezzo('luce (bianco)', '#ffffff', lampada.map(coppia), 60),
    pezzo('luce (arancio chiaro)', '#ff8f4a', coppia(tubo(filo, 0.004, { lati: 6 })), 60),
    pezzo('lente (arancio)', '#e8532a', coppia(rivolta(freccia, [1, 0, 1])), 40),
    pezzo('cristallo', '#dfe9ef', coppia(rivolta(vetro, [1, 0, 1])), 40),
  ];
}

// ---------- corpo centrale

// mezza larghezza di tunnel e scudo in un punto della vista laterale
function corpo(x, y) {
  const tunnel =
    curva([
      [0.18, 0.138],
      [0.4, 0.158],
      [0.6, 0.166],
      [0.85, 0.162],
      [1.05, 0.158],
      [1.3, 0.168],
    ])(x) -
    0.62 * Math.pow(Math.max(0, y - 0.4), 1.35) * liscio(1.2, 0.95, x) -
    0.1 * Math.max(0, 0.32 - y);
  const scudo = curva([
    [0.1, 0.19],
    [0.3, 0.2],
    [0.45, 0.205],
    [0.6, 0.212],
    [0.75, 0.216],
    [0.9, 0.21],
  ])(y);
  const da = mix(1.06, 0.99, liscio(0.45, 0.72, y));
  return Math.max(
    0.03,
    mix(tunnel, scudo, liscio(da, da + mix(0.24, 0.12, liscio(0.5, 0.8, y)), x)),
  );
}

const diLato = (x, y) => [x, y, corpo(x, y)];
const pelle = (L, o) => rivolta(pannello(coppie(L), diLato, o), [0, 0, 1]);

const GINOCCHIO = [
  [586, 246, 594, 250],
  [580, 264, 622, 275],
  [582, 290, 662, 313],
  [560, 314, 706, 356],
  [530, 334, 731, 384],
  [506, 341, 690, 395],
  [507, 354, 650, 424],
  [535, 386, 617, 436],
  [562, 442, 594, 461],
];
const COLONNA = [
  [643, 500, 620, 437],
  [642, 470, 632, 431],
  [662, 446, 654, 421],
  [702, 420, 694, 393],
  [750, 397, 736, 382],
];
const colonna = (x, y) => [x, y, corpo(x, y) + 0.004 - 0.12 * Math.max(0, x - 1.36) ** 1.2];

function retroscudo() {
  const dietro = [
    piu(muso(...lato(...S(585, 224))), [0, 0, -0.006]),
    piu(muso(...lato(...S(586, 236))), [0, 0, -0.006]),
    ...lungo(coppie(GINOCCHIO.slice(0, 7)), 5).map(([a, b]) => diLato(a, b)),
  ];
  // linea stampata che scende dal retroscudo
  const riga = lungo(
    [
      [592, 306],
      [625, 336],
      [660, 366],
      [690, 387],
    ],
    5,
  ).map(([a, b]) => piu(diLato(...S(a, b)), normale(diLato, ...S(a, b)), 0.0003));
  // aletta triangolare davanti all'arco
  const aletta = pelle(
    [
      [553, 394, 552, 391],
      [577, 416, 590, 385],
      [606, 402, 620, 381],
      [633, 391, 634, 389],
    ],
    { n: 5, m: 4, alza: 0.006, orlo: 0.014 },
  );
  const [vx, vy] = S(619, 390);
  return [
    pezzo('plastica (tunnel)', GRIGIO, coppia(pelle(GINOCCHIO, { n: 5, m: 12, orlo: 0.01 })), 36),
    pezzo('plastica (aletta)', '#47484a', coppia(aletta), 34),
    pezzo(
      'plastica (retroscudo)',
      '#232426',
      telo(dietro, [-1, 0.3, 0], { m: 8, pancia: [0.012, 0, 0] }),
      50,
    ),
    pezzo('plastica (nero)', '#0c0d0e', coppia(tubo(riga, 0.0014, { lati: 5 })), 50),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(vite(piu(diLato(vx, vy), [0, 0, 0.006]), [0, 0, 1], 0.005, true)),
      40,
    ),
  ];
}

function scudo() {
  const L = coppie(COLONNA);
  const f = rivolta(pannello(L, colonna, { n: 6, m: 6, orlo: 0.02 }), [0, 0, 1]);
  const davanti = lungo(L, 5).map(([a, b]) => piu(colonna(a, b), [-0.01, 0, -0.012]));
  return [
    pezzo('vernice2', V2, coppia(f), 34),
    pezzo('plastica (nero)', '#101113', telo(davanti, [1, 0, 0], { pancia: [-0.1, 0, 0] }), 50),
  ];
}

// arco grigio, dal codone alla pedana: scavalca il perno del forcellone
const ARCO = [
  [222, 402, 230, 397],
  [246, 430, 278, 381],
  [272, 446, 316, 369],
  [318, 430, 356, 360],
  [366, 425, 402, 355],
  [406, 409, 444, 353],
  [452, 401, 482, 361],
  [500, 408, 520, 378],
  [546, 424, 547, 391],
  [566, 442, 574, 420],
];

function fiancate() {
  // piega che attraversa l'arco in salita
  const dorso = (x, y) => {
    const d = y - (0.415 + (x - 0.62) * 0.42);
    const k = liscio(0.52, 0.66, x) * liscio(0.92, 0.78, x);
    return [x, y, corpo(x, y) + 0.009 * Math.exp(-((d / 0.03) ** 2)) * k];
  };
  const arco = rivolta(
    pannello(coppie(ARCO), dorso, { n: 5, m: 9, alza: 0.01, orlo: 0.022 }),
    [0, 0, 1],
  );
  const fianco = pelle(
    [
      [370, 470, 364, 428],
      [430, 466, 406, 411],
      [500, 468, 455, 403],
      [555, 469, 505, 410],
      [582, 467, 545, 427],
      [596, 459, 562, 443],
    ],
    { n: 5, m: 7, orlo: 0.008 },
  );
  // fianchetto sotto la sella
  const sella = pelle(
    [
      [297, 358, 284, 337],
      [314, 369, 322, 325],
      [360, 359, 362, 323],
      [420, 354, 412, 331],
      [464, 351, 470, 345],
    ],
    { n: 5, m: 6, alza: 0.012, orlo: 0.03 },
  );
  const numero = (x, y) => piu(diLato(x, y), [0, 0, 0.0035]);
  const suArco = (x, y) => piu(dorso(x, y), normale(dorso, x, y), 0.0125);
  const [px, py] = PERNO;
  return [
    pezzo('vernice2', V2, coppia(arco), 34),
    pezzo('plastica (tunnel)', GRIGIO, [coppia(fianco)], 40),
    pezzo('plastica (sottosella)', '#3a3b3d', coppia(sella), 36),
    pezzo('plastica (nero)', '#0d0e0f', coppia(tondo(PERNO, 0.108, 0.1, 0.192)), 40),
    pezzo('plastica (coperchio)', '#2c2d2f', coppia(tondo(PERNO, 0.088, 0.15, 0.198)), 40),
    pezzo('metallo (coperchio)', '#3d3f42', coppia(tondo(PERNO, 0.07, 0.15, 0.203)), 40),
    pezzo(
      'metallo (viti)',
      '#b4b8bc',
      [-0.046, 0.046].map(d => coppia(vite([px + d, py, 0.204], [0, 0, 1], 0.0066, true))),
      40,
    ),
    pezzo(
      'decalcomanie',
      '#ffffff',
      [
        ...logo('num', numero, [0.845, 0.335], 0.1, 0.1, 0),
        ...logo('cc', suArco, [0.755, 0.476], 0.09, 0.045, -8),
      ],
      60,
    ),
  ];
}

// ---------- pedana: longherone in tinta che sale verso lo scudo, sottopancia, tappeto

const LONGHERONE = [
  [369, 480, 372, 474],
  [430, 488, 432, 467],
  [500, 497, 500, 468],
  [560, 505, 560, 468],
  [605, 517, 594, 461],
  [642, 523, 619, 436],
];
const PANCIA = [
  [376, 484, 371, 481.5],
  [440, 505, 430, 489.5],
  [495, 520, 500, 498.5],
  [560, 526, 560, 506.5],
  [603, 529, 606, 518.5],
  [641, 526, 641, 524],
];

function longherone(x, y) {
  const w = curva([
    [0.57, 0.18],
    [0.72, 0.205],
    [0.9, 0.224],
    [1.05, 0.23],
    [1.2, 0.225],
    [1.31, 0.206],
  ])(x);
  // gradino lungo il fianco e pancia che rientra
  const k =
    y -
    curva([
      [0.58, 0.226],
      [0.9, 0.206],
      [1.1, 0.205],
      [1.2, 0.25],
      [1.28, 0.33],
    ])(x);
  const sotto = Math.max(0, 0.15 - y);
  return [x, y, w - 0.007 * liscio(0.004, 0.012, k) - 0.1 * Math.max(0, k) - 0.75 * sotto];
}

function pedana() {
  const f = rivolta(
    pannello(coppie(LONGHERONE), longherone, { n: 5, m: 10, orlo: 0.012 }),
    [0, 0, 1],
  );
  const pancia = rivolta(
    pannello(coppie(PANCIA), longherone, { n: 5, m: 4, orlo: 0.02, alza: -0.004 }),
    [0, 0, 1],
  );
  const alto = lungo(coppie(LONGHERONE), 5).map(([, , a, b]) => [a, b]);
  const piano = rivolta(
    rete(
      alto.map(([x, y]) => {
        const [fuori, dentro] = [longherone(x, y)[2] - 0.004, corpo(x, y) - 0.014];
        return passi(0, 1, 4).map(t => [x, y - 0.003 - 0.004 * t, mix(fuori, dentro, t)]);
      }),
    ),
    [0, 1, 0],
  );
  const quota = curva(alto.filter((_, i) => i % 5 === 0));
  const righe = passi(0.82, 1.1, 14).map(x =>
    F.scatola([x, quota(x) - 0.003, 0.195], [0.0085, 0.006, 0.042], 0.002),
  );
  const basso = lungo(coppie(PANCIA), 5).map(([a, b]) => piu(longherone(a, b), [0, 0.004, -0.01]));
  return [
    pezzo('vernice1', V1, coppia(f), 28),
    pezzo('plastica (sottopancia)', '#3b3c3e', coppia(pancia), 36),
    pezzo('plastica (nero)', '#17181a', [coppia(piano), telo(basso, [0, -1, 0])], 50),
    pezzo('gomma (nero 2)', '#202124', righe.map(coppia), 40),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [S(401, 479), S(613, 512)].map(p => coppia(vite(longherone(...p), [0, 0, 1], 0.005, true))),
      40,
    ),
    pezzo('decalcomanie', '#ffffff', logo('mal', longherone, S(545, 487), 0.13, 0.0325, -5), 60),
  ];
}

// interno scuro che chiude la vista tra un pannello e l'altro
function sottoscocca() {
  const A = [
    // x, fondo, cima, mezza larghezza
    [-0.2, 0.8, 0.86, 0.045],
    [-0.05, 0.7, 0.82, 0.07],
    [0.1, 0.52, 0.72, 0.085],
    [0.25, 0.42, 0.64, 0.1],
    [0.4, 0.3, 0.6, 0.112],
    [0.55, 0.2, 0.59, 0.12],
    [0.75, 0.17, 0.58, 0.12],
    [0.92, 0.15, 0.55, 0.122],
    [1.05, 0.14, 0.47, 0.126],
    [1.18, 0.13, 0.36, 0.13],
    [1.22, 0.15, 0.32, 0.13],
  ].map(([x, a, b, w]) =>
    rettangolo(2 * w, b - a, 0.03, [0, (a + b) / 2], 3).map(([z, y]) => [x, y, z]),
  );
  return [pezzo('plastica (nero 2)', '#111214', botte(A), 50)];
}

// ---------- sella, codone, fanale, maniglie

const SELLA = curva(
  [
    // bordo e cima dalla vista laterale, poi mezza larghezza
    [98, 243, 222, 0.045],
    [112, 247, 226, 0.066],
    [142, 262, 219, 0.082],
    [180, 283, 226, 0.104],
    [212, 301, 231, 0.122],
    [224, 307, 228, 0.128],
    [248, 317, 217, 0.137],
    [259, 321, 222, 0.141],
    [277, 327, 251, 0.147],
    [330, 325, 256, 0.162],
    [400, 330, 260, 0.156],
    [420, 334, 270, 0.146],
    [450, 341, 285, 0.124],
    [480, 344, 310, 0.095],
    [494, 342, 330, 0.07],
    [499, 341, 337, 0.045],
  ].map(([x, a, b, w]) => [S(x, 0)[0], S(0, a)[1], S(0, b)[1], w]),
);

function sella() {
  const da = S(98, 0)[0];
  const X = [
    ...passi(da, 0.17, 10),
    ...passi(0.19, 0.36, 12),
    ...passi(0.41, 0.8, 11),
    ...passi(0.825, S(499, 0)[0], 6),
  ];
  const punto = (x, g, k = 0) => {
    const [b, t, w] = SELLA(x);
    const a = g * F.GRADI;
    const [c, s] = [Math.cos(a), Math.max(0, Math.sin(a))];
    // spigolo segnato tra seduta e fianco
    const z = (w + k) * Math.sign(c) * Math.pow(Math.abs(c), 0.72);
    const y = b + (t - b + k) * Math.pow(s, 0.52);
    return [x, y, z * (1 - 0.05 * (1 - s) ** 3)];
  };
  const G = X.map(x => passi(0, 180, 20).map(g => punto(x, g)));
  const cucitura = (g, a, b) =>
    tubo(
      X.filter(x => x > a && x < b).map(x => punto(x, g(x), 0.0006)),
      0.0016,
      { lati: 4 },
    );
  const bordo = X.map(x => punto(x, 0));
  return [
    pezzo(
      'plastica (sella)',
      '#1d1e20',
      [
        rivolta(rete(G), [0, 1, 0]),
        rivolta(F.tappo(G[0]), [-1, 0, 0]),
        rivolta(F.tappo(G.at(-1)), [1, 0, 0]),
      ],
      46,
    ),
    pezzo(
      'plastica (cuciture)',
      '#4b4d50',
      [
        coppia(cucitura(() => 40, 0.36, 0.8)),
        coppia(cucitura(() => 44, -0.05, 0.2)),
        tubo(
          passi(8, 172, 18).map(g => punto(0.72 + 0.03 * Math.sin(g * F.GRADI), g, 0.0004)),
          0.0016,
          { lati: 4 },
        ),
      ],
      60,
    ),
    pezzo(
      'plastica (nero 2)',
      NERO,
      telo(
        bordo.map(p => piu(p, [0, 0.002, 0])),
        [0, -1, 0],
        { m: 2 },
      ),
      50,
    ),
  ];
}

const CODONE = coppie([
  [80, 282, 60, 243],
  [101, 306, 108, 266],
  [128, 336, 145, 284],
  [158, 368, 188, 303],
  [193, 393, 236, 325],
  [226, 398, 262, 337],
  [262, 389, 278, 357],
  [291, 379, 292, 376],
]);

function coda(x, y) {
  const w = curva([
    [-0.29, 0.07],
    [-0.15, 0.098],
    [0, 0.128],
    [0.15, 0.15],
    [0.3, 0.162],
    [0.4, 0.165],
  ])(x);
  // fianco teso con una piega, e una conca in basso davanti
  const d = y - (0.665 - (x + 0.02) * 0.95);
  const r = Math.hypot(d, 0.022) - 0.022;
  const conca = Math.exp(-(((x - 0.17) / 0.07) ** 2) - ((y - 0.525) / 0.03) ** 2);
  return [x, y, w - r * (d > 0 ? 0.3 : 0.24) - 0.011 * conca];
}

// profilo della coda visto dall'alto: u va da un fianco all'altro
const poppa = (u, y, k = 0) => {
  const g = (Math.abs(u) * Math.PI) / 2;
  const t = (y - 0.84) / 0.07;
  const punta = -0.262 - 0.014 * t - k;
  const fine = -0.2;
  return [
    fine + (punta - fine) * Math.pow(Math.cos(g), 0.35),
    y,
    Math.sign(u) * (mix(0.062, 0.074, t) + k) * Math.pow(Math.sin(g), 0.5),
  ];
};

function codone() {
  const f = rivolta(pannello(CODONE, coda, { n: 6, m: 14, orlo: 0.014 }), [0, 0, 1]);
  const R = lungo(CODONE, 5);
  const basso = R.filter(r => r[0] < 0.2).map(r => piu(coda(r[0], r[1]), [0, 0.006, -0.004]));
  // coperchio nero tra i fianchi e dietro la sella
  const alto = lungo(
    [
      [...S(48, 236), 0.07],
      [...S(80, 249), 0.088],
      [...S(110, 262), 0.1],
      [...S(150, 283), 0.112],
    ],
    4,
  );
  const cima = passi(-0.268, -0.09, 6).map(x => [x, 0.912 - (x + 0.268) * 0.12, 0.052]);
  // dove finisce in alto il fianco, da lì salgono le sponde nere
  const orlo = curva(
    lungo(CODONE, 5)
      .map(r => [r[2], r[3]])
      .filter((_, i) => i % 5 === 0),
  );
  const sponda = cima.map(([x, y, z]) => {
    const p = coda(x, orlo(x) - 0.004);
    return [[x, y, z], [x, y - 0.006, z + 0.006], piu(p, [0, 0, -0.003])];
  });
  return [
    pezzo('vernice1', V1, coppia(f), 28),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        telo(alto, [0, 1, 0], { m: 3, pancia: [0, 0.02, 0] }),
        telo(basso, [0, -1, 0], { m: 3, pancia: [0, 0.03, 0] }),
        telo(cima, [0, 1, 0], { m: 3, pancia: [0, 0.008, 0] }),
        // sponde tra coperchio e fianchi
        coppia(rivolta(rete(sponda), [0, 0, 1])),
      ],
      50,
    ),
    pezzo('decalcomanie', '#ffffff', logo('tmax', coda, S(117, 306), 0.145, 0.036, -46), 60),
  ];
}

// fanale: due luci rosse a V dietro e le frecce arancio sui fianchi
function fanale() {
  const fascia = (y0, y1, u0, u1, k, m = 4) =>
    rivolta(
      rete(passi(y0, y1, m).map(y => passi(u0, u1, 24).map(u => poppa(u, y, k)))),
      [-1, 0, 0],
    );
  const freccia = rivolta(
    pannello(
      coppie([
        [47, 245, 44, 239],
        [62, 263, 62, 246],
        [79, 281, 82, 256],
      ]),
      coda,
      { n: 5, m: 4, alza: 0.003, orlo: 0.02 },
    ),
    [0, 0, 1],
  );
  const linea = [1, -1].map(s =>
    tubo(
      passi(0.12, 0.8, 8).map(u => {
        const p = poppa(u * s, mix(0.855, 0.9, u), -0.002);
        return p;
      }),
      0.0055,
      { lati: 6 },
    ),
  );
  return [
    pezzo('plastica (rosso scuro)', '#2c0808', fascia(0.835, 0.908, -1, 1, -0.01), 60),
    pezzo('luce (rosso)', '#e0151d', linea, 60),
    pezzo('luce (rosso 2)', '#a00f15', fascia(0.842, 0.852, -0.7, 0.7, -0.006, 2), 60),
    pezzo('lente (rosso 2)', '#c8222a', fascia(0.835, 0.908, -1, 1, 0.001, 6), 60),
    pezzo('lente (arancio)', '#e0562a', coppia(freccia), 40),
  ];
}

function maniglie() {
  const via = (x, y) => {
    const p = coda(Math.max(x, -0.24), Math.min(y, 0.84));
    return [x, y, p[2] + 0.02 + 0.03 * liscio(0.84, 0.92, y)];
  };
  const lama = rivolta(
    pannello(
      coppie([
        [56, 205, 66, 204],
        [66, 226, 74, 217],
        [80, 243, 92, 235],
        [120, 266, 128, 252],
        [160, 291, 168, 277],
        [178, 303, 194, 302],
      ]),
      via,
      { n: 5, m: 3, orlo: 0.014 },
    ),
    [0, 0, 1],
  );
  return [
    pezzo('vernice1', V1, coppia(lama), 32),
    pezzo(
      'plastica (nero 2)',
      NERO,
      coppia(asta([-0.12, 0.8, 0.085], [-0.12, 0.812, 0.122], 0.008, 8)),
      40,
    ),
  ];
}

// ---------- meccanica: forcellone, carter, marmitta

function carter() {
  const blocco = [
    [0.6, 0.42],
    [0.3, 0.42],
    [0.26, 0.38],
    [0.28, 0.28],
    [0.42, 0.205],
    [0.72, 0.19],
    [0.8, 0.22],
    [0.8, 0.36],
  ];
  const braccio = [
    [0.48, 0.36],
    [0.3, 0.352],
    [0.16, 0.33],
    [0.05, 0.338],
    [-0.03, 0.332],
    [-0.062, 0.3],
    [-0.05, 0.262],
    [0, 0.236],
    [0.12, 0.244],
    [0.3, 0.24],
    [0.48, 0.25],
  ];
  // riparo della cinghia: una pinna tesa sopra il braccio
  const pinna = [
    [0.42, 0.43],
    [0.24, 0.424],
    [0.06, 0.416],
    [-0.09, 0.372],
    [-0.06, 0.366],
    [0.08, 0.378],
    [0.22, 0.372],
    [0.42, 0.374],
  ];
  const lama = (P, da, a, s = 0.008) => rilievo(P, da, a, (x, y, h) => [x, y, h], s);
  const sinistra = (P, da, a, s) => specchia(lama(P, da, a, s));
  return [
    pezzo('metallo (antracite 3)', '#4b4e52', lama(blocco, -0.115, 0.115, 0.012), 34),
    pezzo(
      'metallo (braccio)',
      ANTRACITE,
      [
        // il lato basso a destra sfiora la marmitta
        lama(braccio, 0.088, 0.122),
        sinistra(braccio, 0.112, 0.15, 0.012),
        sinistra(pinna, 0.108, 0.15, 0.01),
      ],
      30,
    ),
    pezzo(
      'metallo (puleggia)',
      '#1d1f22',
      tornio(
        [
          [0.13, 0.062],
          [0.156, 0.062],
          [0.16, 0.057],
          [0.16, 0.04],
          [0.155, 0.036],
          [0.155, 0.0001],
        ],
        [0, 0.286, 0],
        [0, 0, -1],
        32,
      ),
      34,
    ),
    pezzo(
      'metallo (perni)',
      '#b4b8bc',
      [
        vite([0, 0.286, -0.155], [0, 0, -1], 0.017),
        vite([0, 0.286, 0.121], [0, 0, 1], 0.017),
        [
          [0.36, 0.3],
          [0.2, 0.396],
          [0.36, 0.402],
        ].map(([x, y]) => vite([x, y, -0.15], [0, 0, -1], 0.006, true)),
      ],
      34,
    ),
  ];
}

function marmitta() {
  const a = [0.3, 0.262, 0.2];
  const b = [-0.335, 0.61, 0.226];
  const d = unita(meno(b, a));
  const l = Math.hypot(...meno(b, a));
  const u = unita(croce(d, [0, 0, 1]));
  const v = croce(d, u);
  const alto = u[1] > 0 ? u : u.map(q => -q);
  const fuori = v[2] > 0 ? v : v.map(q => -q);
  // sezione alta e stretta, a ottagono smussato
  const sez = (k, h, w, n = 28) =>
    passi(0, 2 * Math.PI, n)
      .slice(0, -1)
      .map(g => {
        const p = q => Math.sign(q) * Math.pow(Math.abs(q), 0.72);
        return piu(piu(piu(a, d, l * k), alto, p(Math.sin(g)) * h), fuori, p(Math.cos(g)) * w);
      });
  const corpoCanna = botte([
    sez(0, 0.022, 0.022),
    sez(0.05, 0.03, 0.03),
    sez(0.17, 0.05, 0.044),
    sez(0.24, 0.062, 0.052),
    sez(0.86, 0.066, 0.055),
    sez(0.862, 0.06, 0.05),
    sez(0.875, 0.06, 0.05),
    sez(0.878, 0.066, 0.055),
    sez(0.96, 0.06, 0.05),
    sez(1, 0.042, 0.036),
  ]);
  // paracalore: lamiera chiara sul lato esterno
  const L = [
    [0.1, 0.62, -0.9],
    [0.2, 1.02, -1.02],
    [0.3, 1.04, -1.04],
    [0.7, 1.04, -1.04],
    [0.8, 1.02, -0.86],
    [0.855, 0.7, -0.3],
  ];
  const scudoCanna = rivolta(
    rete(
      lungo(L, 4).map(([k, su, giu]) => {
        const [h, w] = [
          curva([
            [0, 0.022],
            [0.17, 0.05],
            [0.24, 0.062],
            [0.86, 0.066],
          ])(k),
          curva([
            [0, 0.022],
            [0.17, 0.044],
            [0.24, 0.052],
            [0.86, 0.055],
          ])(k),
        ];
        return passi(su, giu, 10).map(t => {
          const g = Math.asin(Math.max(-1, Math.min(1, t / 1.05)));
          const p = q => Math.sign(q) * Math.pow(Math.abs(q), 0.72);
          return piu(
            piu(piu(a, d, l * k), alto, p(Math.sin(g)) * (h + 0.004)),
            fuori,
            p(Math.cos(g)) * (w + 0.004) + 0.001,
          );
        });
      }),
    ),
    [0, 0, 1],
  );
  const vitina = k => {
    const w = 0.052 + 0.0055;
    return vite(piu(piu(a, d, l * k), fuori, w), fuori, 0.006, true);
  };
  const collettore = lungo(
    [
      [0.31, 0.257, 0.2],
      [0.37, 0.215, 0.196],
      [0.47, 0.172, 0.18],
      [0.62, 0.156, 0.14],
      [0.8, 0.165, 0.085],
      [0.95, 0.2, 0.04],
    ],
    5,
  );
  const bocca = piu(a, d, l * 1.001);
  return [
    pezzo('plastica (nero 4)', '#1b1c1f', corpoCanna, 30),
    pezzo('metallo (grigio chiaro 3)', '#dfe2e5', scudoCanna, 40),
    pezzo(
      'metallo (bocca)',
      '#0a0b0c',
      tornio(
        [
          [0, 0.022],
          [0.004, 0.022],
          [0.004, 0.017],
          [-0.012, 0.016],
          [-0.013, 0.0001],
        ],
        bocca,
        d,
        20,
      ),
      40,
    ),
    pezzo('metallo (collettore)', '#2b2c2f', tubo(collettore, 0.022, { lati: 12 }), 50),
    pezzo(
      'metallo (grigio 2)',
      '#777c81',
      [
        [0.3, 0.75].map(vitina),
        asta([0.14, 0.42, 0.185], [0.17, 0.5, 0.12], 0.009, 8),
        asta([0.2, 0.33, 0.2], [0.24, 0.34, 0.11], 0.009, 8),
      ],
      40,
    ),
  ];
}

// ---------- davanti: parafango a becco, con i copriforcella in tinta

function parafango() {
  const P = curva([
    // x, bordo basso, cima, mezza larghezza
    [1.44, 0.525, 0.55, 0.066],
    [1.5, 0.505, 0.588, 0.09],
    [1.57, 0.472, 0.602, 0.098],
    [1.64, 0.456, 0.594, 0.094],
    [1.71, 0.456, 0.566, 0.082],
    [1.77, 0.462, 0.532, 0.064],
    [1.82, 0.468, 0.5, 0.04],
    [1.85, 0.474, 0.48, 0.012],
  ]);
  // sezione a facce: dorso piatto, spigolo, fianco inclinato
  const FACCE = [
    [0, 1],
    [0.3, 0.985],
    [0.56, 0.93],
    [0.62, 0.9],
    [0.8, 0.62],
    [0.93, 0.3],
    [1, 0],
  ];
  const riga = x => {
    const [b, t, w] = P(x);
    const mezza = FACCE.map(([z, y]) => [x, mix(b, t, y), z * w]);
    return [...mezza.map(([q, y, z]) => [q, y, -z]).reverse(), ...mezza.slice(1)];
  };
  const X = passi(1.44, 1.85, 18);
  const G = X.map(riga);
  const orlo = [...G.map(r => r[0]), ...[...G].reverse().map(r => r.at(-1))];
  // copriforcella
  const guancia = [
    [1.5, 0.5],
    [1.55, 0.545],
    [1.6, 0.53],
    [1.612, 0.45],
    [1.632, 0.325],
    [1.61, 0.316],
    [1.572, 0.345],
    [1.545, 0.43],
  ];
  const lamina = rilievo(guancia, 0.121, 0.131, (x, y, h) => [x, y, h], 0.003);
  const ponte = rivolta(
    rete(
      passi(0, 1, 4).map(t => [
        [mix(1.51, 1.6, t), mix(0.545, 0.56, t) - 0.012, 0.074],
        [mix(1.505, 1.602, t), mix(0.505, 0.53, t), 0.128],
      ]),
    ),
    [0, 1, 0],
  );
  const arco = passi(82, 158, 12).map(g => {
    const [c, s] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
    return passi(-1, 1, 6).map(u => {
      const q = 0.294 - 0.02 * u ** 4;
      return [1.575 + c * q, 0.274 + s * q, u * 0.072];
    });
  });
  return [
    pezzo(
      'vernice1',
      V1,
      [
        rivolta(rete(G), [0, 1, 0]),
        rivolta(F.tappo(G.at(-1)), [1, 0, 0]),
        tubo(orlo, 0.0024, { lati: 5, chiuso: true }),
        coppia(lamina),
        coppia(ponte),
      ],
      24,
    ),
    pezzo('plastica (nero 8)', '#111214', rivolta(rete(arco), [-1, 1, 0]), 60),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [
        [1.578, 0.478],
        [1.596, 0.39],
      ].map(([x, y]) => coppia(vite([x, y, 0.131], [0, 0, 1], 0.0055, true))),
      40,
    ),
  ];
}

const alza = L =>
  L.map(q => ({ ...q, forma: F.sposta(F.unisci(q.forma), ([x, y, z]) => [x, y + SU, z]) }));

const pezzi = {
  'muso': alza(musoPezzi()),
  'parabrezza': alza(parabrezza()),
  'fari': alza(fari()),
  'scudo': alza(scudo()),
  'retroscudo': alza(retroscudo()),
  'fiancate': alza(fiancate()),
  'pedana': alza(pedana()),
  'sottoscocca': alza(sottoscocca()),
  'sella': alza(sella()),
  'codone': alza(codone()),
  'fanale-posteriore': alza(fanale()),
  'maniglie': alza(maniglie()),
  'carter': carter(),
  'marmitta': marmitta(),
  'sterzo-parafango': parafango(),
};

F.salva('YamahaTMAX560', pezzi, [
  'cavalletto',
  'cilindri',
  'cinghia',
  'pinza-freno-posteriore',
  'portatarga__targa',
  'radiatore',
  'ruota-anteriore-cerchio',
  'ruota-anteriore-disco',
  'ruota-anteriore-gomma',
  'ruota-posteriore-cerchio',
  'ruota-posteriore-disco',
  'ruota-posteriore-gomma',
  'sterzo-forcella',
  'sterzo-manubrio',
  'sterzo-pinza-freno',
  'strumenti',
  'turbina__turbo',
]);
