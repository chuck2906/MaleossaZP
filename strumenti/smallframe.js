// Smallframe 50: telaietto con lo scudo largo, i fianchi bombati, la sella con la gobba e la ruota
// di scorta dietro lo scudo. Scrive parts/Smallframe. Uso: node strumenti/smallframe.js
const F = require('./forme.js');
const M = require('./meccanica.js');
const lamiera = require('./lamiera.js');
const {
  passi,
  mix,
  liscio,
  piu,
  meno,
  unita,
  croce,
  curva,
  percorso,
  specchia,
  coppia,
  rete,
  botte,
  tubo,
  asta,
  tornio,
  rilievo,
  rettangolo,
  scatola,
} = F;
const { pezzo, NERO, CROMO, ALLUMINIO, ACCIAIO } = M;

const V1 = '#84a9f0';
const V2 = '#eef3f8';
const V3 = '#22356f';
const WB = 1.18;
const R = 0.207;
const LARGA = 0.082;

// scudo e pedana, dall'alto al piede della sella: x, y, mezza larghezza, curva dei bordi
const VIA = [
  [0.874, 0.918, 0.108, 0.002],
  [0.879, 0.91, 0.142, 0.006],
  [0.887, 0.892, 0.166, 0.012],
  [0.899, 0.862, 0.182, 0.018],
  [0.92, 0.81, 0.193, 0.024],
  [0.95, 0.73, 0.203, 0.031],
  [0.977, 0.635, 0.209, 0.037],
  [0.992, 0.54, 0.208, 0.038],
  [0.99, 0.45, 0.202, 0.034],
  [0.967, 0.37, 0.192, 0.026],
  [0.924, 0.306, 0.183, 0.014],
  [0.866, 0.268, 0.177, 0.004],
  [0.79, 0.255, 0.174, 0],
  [0.7, 0.253, 0.171, 0],
  [0.6, 0.254, 0.164, 0],
  [0.5, 0.257, 0.15, 0],
  [0.42, 0.262, 0.13, 0],
];

// sezioni fitte sull'arco in alto, più rade dove la lamiera è dritta
const LAMIERA = percorso(VIA, 200).filter(
  (_, i) => i % (i < 24 ? 2 : i < 134 ? 5 : 6) === 0 || i === 200,
);

const base = lamiera({
  passo: WB,
  R,
  LARGA,
  V1,
  V2,
  V3,
  pelle: '#1b1c1f',
  lamieraPronta: LAMIERA,
  nervatura: 0.004,
  // listelli della pedana, che risalgono lo scudo
  listelli: 0.52,
  listelliSu: 0.375,
  righe: [0.095, 0.135],
  bordoChiaro: true,
  forcellaDestra: true,

  // testa dello sterzo, dal centro alla manopola: z, x, y, semiassi, forma
  nasello: [
    [0, 0.888, 0.984, 0.066, 0.064, 2.3],
    [0.03, 0.887, 0.986, 0.063, 0.06, 2.3],
    [0.055, 0.883, 0.993, 0.053, 0.049, 2.2],
    [0.085, 0.877, 1.002, 0.041, 0.037, 2.1],
    [0.12, 0.872, 1.01, 0.031, 0.029, 2],
    [0.16, 0.869, 1.016, 0.026, 0.025, 2],
    [0.198, 0.868, 1.02, 0.023, 0.022, 2],
  ],
  // collo sotto la testa: quota, x, raggio
  collo: [
    [0.945, 0.891, 0.049],
    [0.93, 0.89, 0.043],
    [0.912, 0.89, 0.039],
    [0.9, 0.892, 0.037],
  ],
  manubrio: 0,
  faro: 0.058,
  quadro: [0.862, 1.0425],
  motore: 1,
  pedivella: 0,
  // trave sotto la pedana: x, y, mezza altezza, mezza larghezza
  trave: [
    [0.97, 0.322, 0.018, 0.05],
    [0.92, 0.258, 0.022, 0.066],
    [0.84, 0.226, 0.022, 0.074],
    [0.65, 0.222, 0.026, 0.076],
    [0.5, 0.23, 0.028, 0.072],
    [0.42, 0.262, 0.026, 0.056],
  ],
});

// ---------- corpo sotto la sella: per ogni quota y il profilo davanti, quello dietro e la
// mezza larghezza del collo e dei fianchi
const ORLO = 0.384; // quota del bordo basso dei fianchi
const TETTO = 0.737;
const PROFILO = curva([
  // y, davanti, dietro, collo, fianchi
  [0.258, 0.56, 0.2, 0.158, 0.158],
  [0.275, 0.512, 0.2, 0.14, 0.15],
  [0.31, 0.462, 0.2, 0.112, 0.142],
  [0.36, 0.427, 0.2, 0.093, 0.15],
  [ORLO, 0.418, -0.4, 0.088, 0.164],
  [0.42, 0.409, -0.392, 0.08, 0.18],
  [0.48, 0.405, -0.373, 0.075, 0.187],
  [0.54, 0.41, -0.347, 0.075, 0.184],
  [0.6, 0.424, -0.311, 0.078, 0.172],
  [0.65, 0.442, -0.272, 0.086, 0.15],
  [0.69, 0.459, -0.232, 0.088, 0.127],
  [0.715, 0.468, -0.2, 0.088, 0.117],
  [TETTO, 0.474, -0.168, 0.086, 0.108],
]);

// Mezza larghezza in un punto del fianco
function largo(x, y) {
  const [davanti, dietro, collo, fianchi] = PROFILO(y);
  // il fianco è una guancia bombata a D, con uno scalino netto davanti e in alto
  const d = Math.pow(Math.abs((x + 0.02) / 0.3), 2.3) * (x > -0.02);
  const e = Math.pow(Math.abs((y - 0.4) / 0.262), 2.3) * (y > 0.4);
  const bordo = Math.pow(d + e, 1 / 2.3);
  const gonfio = 0.62 * liscio(1.03, 0.87, bordo) + 0.38 * liscio(1, 0.35, bordo);
  const dorso = mix(collo, Math.min(fianchi, 0.112), liscio(0.44, 0.05, x));
  let w = mix(dorso, Math.max(dorso, fianchi), gonfio);
  // naso tondo davanti, coda affusolata dietro
  const n = F.clamp((davanti - x) / 0.082, 0, 1);
  w *= Math.pow(Math.max(0, 1 - (1 - n) ** 2), 0.5);
  const c = F.clamp((x - dietro) / 0.33, 0, 1);
  return y < ORLO - 0.0005 ? w : w * Math.pow(Math.max(0, 1 - (1 - c) ** 2.3), 0.52);
}

// punto della fiancata destra e verso in cui guarda
function fianco(x, y) {
  const q = (a, b) => [a, b, largo(a, b)];
  const n = unita(
    croce(meno(q(x + 0.004, y), q(x - 0.004, y)), meno(q(x, y + 0.004), q(x, y - 0.004))),
  );
  return { p: q(x, y), n: n[2] < 0 ? n.map(v => -v) : n };
}

const sopraFianco = (P, h) =>
  P.map(([x, y]) => {
    const q = fianco(x, y);
    return piu(q.p, q.n, h);
  });

// da davanti a dietro, più fitto alle due estremità
const riga = (y, n = 46) => {
  const [davanti, dietro] = PROFILO(y);
  return passi(0, 1, n).map(k => {
    const x = mix(davanti, dietro, mix(k, (1 - Math.cos(Math.PI * k)) / 2, 0.75));
    return [x, y, k === 0 || (k === 1 && y >= ORLO) ? 0 : largo(x, y)];
  });
};

function scocca() {
  const Y = passi(ORLO, TETTO, 24);
  const G = Y.map(y => riga(y));
  // spigolo tondo sotto la sella e coperchio
  const cima = [0.35, 0.7, 1].map(k => {
    const a = (k * Math.PI) / 2;
    return G.at(-1).map(([x, y, z]) => [
      mix(x, 0.15, 0.03 * (1 - Math.cos(a))),
      y + 0.008 * Math.sin(a),
      Math.max(0, z - 0.012 * (1 - Math.cos(a))),
    ]);
  });
  const tetto = cima.at(-1).map(([x, y, z]) => passi(0, 1, 3).map(k => [x, y, z * (1 - k)]));
  // collo che scende nella pedana
  const collo = passi(0.257, ORLO, 9).map(y => {
    const [davanti] = PROFILO(y);
    return passi(0, 1, 20).map(k => {
      // in basso il collo finisce prima, con un taglio curvo
      const fine = mix(0.43, 0.24, Math.pow(liscio(0.257, ORLO, y), 0.7));
      const x = mix(davanti, fine, k * k * 0.75 + k * 0.25);
      return [x, y, k === 0 ? 0 : largo(x, y)];
    });
  });
  // orlo ripiegato lungo il bordo basso, che sfuma verso il collo
  const orlo = G[0].filter(([x], i) => x < 0.31 && (i % 2 === 0 || i > 40));
  const orloDestro = tubo(orlo, t => 0.0052 * Math.min(1, 0.1 + 7 * t), { lati: 6 });

  // sportello del motore con cinque feritoie passanti, solo a destra
  const sportello = percorso(
    [
      [0.232, 0.392],
      [0.243, 0.45],
      [0.232, 0.52],
      [0.19, 0.575],
      [0.12, 0.598],
      [0.02, 0.598],
      [-0.07, 0.585],
      [-0.118, 0.55],
      [-0.138, 0.48],
      [-0.146, 0.392],
    ],
    38,
  );
  // a sinistra lo stesso rilievo, senza aperture
  const pannello = percorso(
    [
      [0.2, 0.392],
      [0.212, 0.45],
      [0.2, 0.51],
      [0.155, 0.55],
      [0.06, 0.562],
      [-0.06, 0.556],
      [-0.12, 0.53],
      [-0.145, 0.47],
      [-0.152, 0.392],
    ],
    34,
  );
  const fessure = passi(0.432, 0.536, 4).map((y, i) => {
    const [a, b] = [-0.098 + i * 0.006, 0.178 - i * 0.007];
    const P = passi(a, b, 12).map(x => [x, y]);
    return {
      buia: tubo(sopraFianco(P, 0.0006), t => 0.0066 * Math.min(1, 7 * Math.min(t, 1 - t) + 0.45), {
        lati: 6,
      }),
      labbro: tubo(
        sopraFianco(
          P.map(([x, q]) => [x, q - 0.0078]),
          0.0014,
        ),
        0.0024,
        { lati: 6 },
      ),
    };
  });
  const chiusura = fianco(0.04, 0.578);
  // aria e rubinetto della benzina sul davanti del corpo
  const pomello = (x, y, z, r) =>
    tornio(
      [
        [-0.02, 0.004],
        [0.012, 0.004],
        [0.013, r],
        [0.02, r * 1.1],
        [0.026, r * 0.8],
        [0.027, 0.0001],
      ],
      [x, y, z],
      [1, 0.05, 0.25],
      16,
    );
  return [
    pezzo(
      'vernice1',
      V1,
      [
        coppia(rete(G)),
        coppia(rete([G.at(-1), ...cima])),
        coppia(rete(tetto)),
        coppia(rete(collo)),
        coppia(orloDestro),
        tubo(sopraFianco(sportello, 0.0008), 0.0042, { lati: 6 }),
        specchia(tubo(sopraFianco(pannello, 0.0006), 0.0038, { lati: 6 })),
        fessure.map(f => f.labbro),
      ],
      46,
    ),
    pezzo(
      'plastica (nero)',
      '#0c0d0f',
      [
        fessure.map(f => f.buia),
        // un'ombra sottile stacca lo sportello dalla lamiera
        tubo(
          sopraFianco(
            sportello.map(([x, y]) => [
              0.045 + (x - 0.045) * 1.028,
              Math.max(0.392, 0.45 + (y - 0.45) * 1.034),
            ]),
            0.0002,
          ),
          0.0013,
          { lati: 5 },
        ),
        pomello(0.396, 0.52, 0.03, 0.013),
      ],
      40,
    ),
    pezzo(
      'metallo (cromo)',
      CROMO,
      [
        rilievo(
          rettangolo(0.034, 0.0085, 0.004),
          0.001,
          0.007,
          (a, b, h) => piu(piu(chiusura.p, chiusura.n, h), [a, b, 0]),
          0.002,
        ),
        asta([0.4, 0.472, 0.034], [0.424, 0.474, 0.04], 0.0045, 10),
        asta([0.421, 0.482, 0.05], [0.426, 0.464, 0.018], 0.0038, 8),
      ],
      36,
    ),
  ];
}

// interno scuro: chiude la vista da sotto
function sottoscocca() {
  const G = passi(0.38, -0.33, 18).map(x => {
    const w = Math.max(0.004, largo(x, ORLO + 0.012) - 0.007);
    return passi(-1, 1, 8).map(k => [x, ORLO + 0.012 + 0.055 * (1 - k * k), k * w]);
  });
  return [pezzo('plastica (nero)', '#0e0f11', rete(G), 50)];
}

// ---------- davanti: nervatura dello sterzo, clacson tondo, stemma e scritta
const scudoX = curva(VIA.slice(0, 10).map(([x, y, w, s]) => [-y, x, w, s]));
const davanti = (y, z) => {
  const [x, w, s] = scudoX(-y);
  return x - s * Math.pow(Math.min(1, Math.abs(z) / w), 2.3);
};
const DORSO = curva([
  // -y, sporgenza, mezza larghezza
  [-0.9, 0.002, 0.036],
  [-0.86, 0.013, 0.038],
  [-0.78, 0.019, 0.043],
  [-0.68, 0.025, 0.052],
  [-0.6, 0.031, 0.06],
  [-0.52, 0.035, 0.066],
  [-0.45, 0.034, 0.07],
]);
const nervo = (y, u, su = 0) => {
  const [h, w] = DORSO(-y);
  const z = u * w;
  const sale = Math.pow(Math.cos((Math.min(1, Math.abs(u)) * Math.PI) / 2), 0.9);
  return [davanti(y, z) + 0.0015 + h * sale + su, y, z];
};

function calandra() {
  const G = passi(0.9, 0.45, 18).map(y => passi(-1, 1, 16).map(u => nervo(y, u)));
  const c = nervo(0.612, 0);
  const d = unita([1, 0.2, 0]);
  const disco = [
    [-0.012, 0.031],
    [0.003, 0.0325],
    [0.0065, 0.031],
    [0.0075, 0.0275],
    [0.0052, 0.0255],
  ];
  const su = unita(croce(d, [0, 0, 1])).map(v => -v);
  const raggi = passi(0, 360, 8)
    .slice(0, -1)
    .map(g => {
      const a = g * F.GRADI;
      const p = r => piu(piu(piu(c, d, 0.0068), su, Math.sin(a) * r), [0, 0, 1], Math.cos(a) * r);
      return tubo([p(0.006), p(0.016), p(0.0265)], t => 0.0016 + 0.0026 * t, { lati: 6 });
    });
  // stemma: targhetta smaltata senza loghi
  const e = nervo(0.842, 0);
  const targhetta = (l, h, da, a) =>
    rilievo(
      rettangolo(l, h, 0.003),
      da,
      a,
      (z, y, k) => [nervo(e[1] + y, z / 0.038)[0] + k, e[1] + y, -z],
      0.0008,
    );
  // scritta cromata in corsivo sulla destra dello scudo, un po' in salita
  const lettere = [
    [
      [-0.1, 0.95],
      [0.05, 1],
      [0.24, 0],
      [0.62, 1.2],
    ],
    [
      [0.7, 0.3],
      [0.93, 0.48],
      [0.88, 0.7],
      [0.73, 0.55],
      [0.73, 0.14],
      [0.95, 0.02],
      [1.32, 0.72],
      [1.3, 0.42],
      [1.44, 0.16],
      [1.24, 0],
    ],
    [
      [1.44, 0.14],
      [1.74, 0.68],
      [1.5, -0.55],
    ],
    [
      [1.64, 0.42],
      [1.86, 0.68],
      [2.02, 0.42],
      [1.86, 0.05],
      [1.64, 0.1],
    ],
    [
      [2.54, 0.58],
      [2.3, 0.66],
      [2.15, 0.3],
      [2.28, 0.03],
      [2.48, 0.25],
      [2.58, 0.64],
      [2.54, 0.12],
      [2.8, 0.1],
    ],
  ].map(L => {
    const P = percorso(L, 6 * L.length).map(([a, b]) => {
      const y = 0.768 + b * 0.026 + a * 0.0085;
      const z = 0.152 - a * 0.031;
      return [davanti(y, z) + 0.0035, y, z];
    });
    return tubo(P, 0.0019, { lati: 4 });
  });
  return [
    pezzo('vernice1', V1, rete(G), 60),
    pezzo(
      'metallo (cromo)',
      CROMO,
      [tornio(disco, c, d, 32), raggi, targhetta(0.027, 0.034, 0, 0.0022), lettere],
      40,
    ),
    pezzo(
      'plastica (nero)',
      '#121316',
      tornio(
        [
          [0.0052, 0.0258],
          [0.0042, 0.0001],
        ],
        c,
        d,
        28,
      ),
      40,
    ),
    pezzo('vernice3', V3, targhetta(0.022, 0.029, 0.0018, 0.0032), 30),
    pezzo(
      'metallo (ottone)',
      '#c9a24a',
      rilievo(
        [
          [-0.007, -0.009],
          [-0.002, -0.009],
          [0.008, 0.009],
          [0.003, 0.009],
        ],
        0.003,
        0.0042,
        (z, y, k) => [nervo(e[1] + y, z / 0.038)[0] + k, e[1] + y, -z],
        0.0004,
      ),
      30,
    ),
  ];
}

// piantone dietro lo scudo, bloccasterzo e gancio
function piantone() {
  return [
    pezzo(
      'vernice1',
      V1,
      tubo(
        percorso(
          [
            [0.88, 0.93, 0],
            [0.881, 0.885, 0],
            [0.9, 0.79, 0],
            [0.933, 0.68, 0],
            [0.956, 0.55, 0],
            [0.962, 0.44, 0],
          ],
          14,
        ),
        t => mix(0.027, 0.026, t),
        { lati: 14 },
      ),
      50,
    ),
    pezzo(
      'metallo (cromo)',
      CROMO,
      [
        asta([0.872, 0.872, 0.026], [0.848, 0.872, 0.044], 0.008, 14),
        asta([0.848, 0.872, 0.044], [0.842, 0.872, 0.048], 0.0105, 14),
      ],
      40,
    ),
  ];
}

// ---------- coppa in lamiera sulle ruote: calotta con otto nervature. lato: 1 destra, -1 sinistra
function coppa(c, lato) {
  const O = [c[0], c[1], c[2] || 0];
  const profilo = [
    [0.014, 0.0805],
    [0.0215, 0.08],
    [0.0295, 0.07],
    [0.0365, 0.052],
    [0.0405, 0.032],
    [0.0415, 0.022],
    [0.05, 0.0195],
    [0.053, 0.014],
    [0.0535, 0.0001],
  ];
  const quota = curva(profilo.slice(1, 6).map(([s, r]) => [-r, s]));
  const raggi = M.girata(
    8,
    O,
    tubo(
      passi(0.026, 0.077, 4).map(r => [O[0] + r, O[1], O[2] + lato * (quota(-r) + 0.0004)]),
      t => 0.0052 * Math.pow(Math.sin(Math.PI * mix(0.08, 0.92, t)), 0.5),
      { lati: 4 },
    ),
  );
  return pezzo('metallo (alluminio)', '#c4c8cc', [tornio(profilo, O, [0, 0, lato], 30), raggi], 34);
}

// ruota di scorta in mezzo, dietro lo scudo, con la sua staffa
const SCORTA = [0.752, 0.628];

function scorta() {
  const [x, y] = SCORTA;
  return {
    'scorta-gomma': M.gomma(SCORTA, 0.202, 0.078),
    'scorta-cerchio': [M.cerchione(SCORTA, 0.078)[0], coppa(SCORTA, 1), coppa(SCORTA, -1)],
    'scorta-staffa': [
      pezzo(
        'metallo (acciaio)',
        ACCIAIO,
        [
          asta([x, y - 0.02, 0], [0.86, 0.3, 0], 0.009, 12),
          scatola([0.866, 0.283, 0], [0.05, 0.014, 0.07], 0.004),
          asta([x, y + 0.02, 0], [0.952, 0.67, 0], 0.009, 12),
        ],
        36,
      ),
    ],
  };
}

// ---------- sella sportiva: davanti stretta, seduta scavata, gobba dietro
function sella() {
  const P = curva([
    // x, base, altezza, mezza larghezza
    [-0.252, 0.733, 0.012, 0.052],
    [-0.245, 0.733, 0.052, 0.076],
    [-0.228, 0.734, 0.094, 0.092],
    [-0.195, 0.736, 0.137, 0.103],
    [-0.15, 0.738, 0.167, 0.109],
    [-0.112, 0.739, 0.172, 0.112],
    [-0.075, 0.74, 0.153, 0.115],
    [-0.02, 0.741, 0.113, 0.12],
    [0.05, 0.742, 0.082, 0.124],
    [0.14, 0.743, 0.068, 0.122],
    [0.26, 0.743, 0.066, 0.104],
    [0.38, 0.741, 0.065, 0.081],
    [0.445, 0.738, 0.058, 0.066],
    [0.476, 0.735, 0.04, 0.05],
    [0.486, 0.734, 0.014, 0.034],
  ]);
  const [da, a] = [-0.252, 0.486];
  const X = passi(0, 1, 42).map(k => mix(da, a, mix(k, (1 - Math.cos(Math.PI * k)) / 2, 0.45)));
  // la gobba si restringe in alto, la seduta è quasi piatta
  const punto = (x, g) => {
    const [b, h, w] = P(x);
    const t = g * F.GRADI;
    const alta = liscio(0.0, -0.1, x);
    const c = Math.cos(t);
    const s = Math.max(0, Math.sin(t));
    const z = w * Math.sign(c) * Math.pow(Math.abs(c), mix(0.5, 0.86, alta));
    const y = h * Math.pow(s, mix(0.5, 0.74, alta));
    const seduta = 0.008 * (1 - alta) * Math.exp(-((z / (w * 0.6)) ** 2)) * liscio(0.4, 0.2, x);
    return [x, b + y - seduta * s, z];
  };
  const G = X.map(x => passi(0, 180, 22).map(g => punto(x, g)));
  const filo = lato =>
    X.slice(2, -2).map(x => {
      const q = punto(
        x,
        lato > 0 ? mix(28, 47, liscio(0, -0.1, x)) : 180 - mix(28, 47, liscio(0, -0.1, x)),
      );
      return [q[0], q[1] + 0.0008, q[2] * 1.004];
    });
  const [fx, fy] = [0.489, 0.738];
  const anello = tubo(
    passi(0, 360, 22)
      .slice(0, -1)
      .map(g => [
        fx + 0.012 + Math.cos(g * F.GRADI) * 0.006,
        fy - 0.02 + Math.sin(g * F.GRADI) * 0.024,
        Math.cos(g * F.GRADI) * 0.017,
      ]),
    0.0036,
    { lati: 8, chiuso: true },
  );
  const orlo = X.filter((_, i) => i % 2 === 0).map(x => [x, P(x)[0] + 0.002, P(x)[2] + 0.001]);
  const giro = [...orlo, ...[...orlo].reverse().map(([x, y, z]) => [x, y, -z])];
  return [
    pezzo('plastica (sella)', '#1a1918', [rete(G), F.tappo(G[0]), F.tappo(G.at(-1))], 60),
    pezzo(
      'sella (profilo)',
      '#77736b',
      [tubo(filo(1), 0.0019, { lati: 5 }), tubo(filo(-1), 0.0019, { lati: 5 })],
      60,
    ),
    pezzo('plastica (nero)', NERO, tubo(giro, 0.0042, { lati: 6, chiuso: true }), 50),
    pezzo('metallo (cromo)', CROMO, anello, 50),
  ];
}

// ---------- fanale posteriore a trapezio, che sporge dalla coda
function fanale() {
  const [cx, cy] = [PROFILO(0.555)[1], 0.555];
  const d = unita([-1, 0.12, 0]);
  const su = unita([0.12, 1, 0]);
  const dove = (z, b, h) => piu(piu(piu([cx, cy, 0], su, b), [0, 0, 1], z), d, h);
  const trapezio = k => {
    const P = [
      [0.039 * k, 0.031 * k],
      [-0.039 * k, 0.031 * k],
      [-0.027 * k, -0.034 * k],
      [0.027 * k, -0.034 * k],
    ];
    return P.flatMap((p, i) => {
      const [o, q] = [P[(i + 3) % 4], P[(i + 1) % 4]];
      const verso = t => {
        const l = Math.hypot(t[0] - p[0], t[1] - p[1]);
        return [p[0] + ((t[0] - p[0]) / l) * 0.007, p[1] + ((t[1] - p[1]) / l) * 0.007];
      };
      const [m, n] = [verso(o), verso(q)];
      return [m, [(m[0] + n[0] + p[0]) / 3, (m[1] + n[1] + p[1]) / 3], n];
    });
  };
  return [
    pezzo('metallo (cromo)', '#b9bec3', rilievo(trapezio(1.06), -0.05, 0.004, dove, 0.002), 34),
    pezzo('luce (rosso)', '#c01016', rilievo(trapezio(0.94), 0.003, 0.012, dove, 0.002), 34),
    pezzo('lente (rosso scuro)', '#b3141a', rilievo(trapezio(1), 0.004, 0.032, dove, 0.005), 40),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [-0.022, 0.022].map(z => F.vite(dove(z, 0.004, 0.0318), d, 0.003, true)),
      40,
    ),
  ];
}

// ---------- parafango a campana: largo, tondo sopra, tagliato quasi in piano
function parafango() {
  const S = curva([
    // x, bordo basso, cima, mezza larghezza
    [1.0, 0.3, 0.47, 0.098],
    [1.06, 0.337, 0.525, 0.112],
    [1.12, 0.372, 0.551, 0.119],
    [1.19, 0.394, 0.559, 0.12],
    [1.26, 0.404, 0.55, 0.116],
    [1.33, 0.407, 0.526, 0.106],
    [1.39, 0.406, 0.491, 0.088],
    [1.435, 0.404, 0.457, 0.064],
    [1.462, 0.403, 0.431, 0.04],
    [1.474, 0.403, 0.414, 0.017],
  ]);
  const punto = (x, u, su = 0) => {
    const [b, t, w] = S(x);
    const a = Math.min(1, Math.abs(u)) * (Math.PI / 2);
    // spalla piena, orlo che si allarga appena
    const z = w * Math.pow(Math.sin(a), 0.86) + 0.004 * Math.pow(Math.abs(u), 9);
    const y = b + (t - b) * Math.pow(Math.max(0, Math.cos(a)), 0.74);
    return [x, y + su, z * Math.sign(u)];
  };
  const X = passi(0, 1, 24).map(k => mix(1.0, 1.474, Math.sin((k * Math.PI) / 2) ** 0.92));
  const U = passi(-1, 1, 26);
  const G = X.map(x => U.map(u => punto(x, u)));
  const orlo = [...X.map(x => punto(x, 1)), ...[...X].reverse().map(x => punto(x, -1))];
  // fregio chiaro sulla cresta, davanti
  const fregio = rete(
    passi(0, 1, 14).map(k => {
      const x = mix(1.285, 1.44, k);
      const w = 0.21 * Math.pow(Math.sin(Math.PI * mix(0.04, 0.96, k)), 0.5);
      return passi(-1, 1, 10).map(v => {
        const p = punto(x, v * w);
        const s =
          0.0055 * Math.sqrt(Math.max(0, 1 - v * v)) * Math.sin(Math.PI * mix(0.05, 0.95, k));
        return [p[0] + s * 0.5, p[1] + s + 0.0004, p[2]];
      });
    }),
  );
  const bullone = s => F.vite([1.122, 0.445, s * 0.1185], [0, 0.15, s], 0.0062, true);
  return [
    pezzo('vernice1', V1, [rete(G), tubo(orlo, 0.0042, { lati: 7, chiuso: true })], 60),
    pezzo('vernice2', V2, fregio, 50),
    pezzo('metallo (viti)', ACCIAIO, [bullone(1), bullone(-1)], 40),
  ];
}

const pezzi = {
  ...base,
  'scocca': scocca(),
  'sottoscocca': sottoscocca(),
  'calandra': calandra(),
  'piantone': piantone(),
  'sella': sella(),
  'fanale-posteriore': fanale(),
  'sterzo-parafango': parafango(),
  ...scorta(),
};
pezzi['ruota-anteriore-cerchio'].push(coppa([WB, R], -1));
pezzi['ruota-posteriore-cerchio'].push(coppa([0, R], -1));
// ventola con la calotta in lamiera chiara
pezzi.volano = pezzi.volano.map(q =>
  q.nome.startsWith('plastica') ? { ...q, nome: 'metallo (alluminio)', colore: ALLUMINIO } : q,
);

// cuffia del cilindro in lamiera grigia, come il resto del motore
// le alette restano nascoste sotto
pezzi.cilindro = pezzi.cilindro.slice(1, 2).map(q => ({
  ...q,
  nome: 'metallo (grigio scuro)',
  colore: '#5a5f65',
  // resta dentro la larghezza del corpo
  forma: F.sposta(F.unisci(q.forma), ([x, y, z]) => [x, y, z * 0.6]),
}));

// i cavi del cambio finiscono dentro il corpo
pezzi.carter = pezzi.carter.map(q =>
  q.nome.startsWith('gomma')
    ? {
        ...q,
        forma: F.sposta(F.unisci(q.forma), ([x, y, z]) => [
          Math.min(x, 0.3 + (x - 0.3) * 0.3),
          y,
          z,
        ]),
      }
    : q,
);

F.salva('Smallframe', pezzi);
