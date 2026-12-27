// Largeframe 125: scudo largo con il bauletto, cofani laterali bombati, cerchi a stella e disco
// davanti. Scrive parts/Largeframe. Uso: node strumenti/largeframe.js
const F = require('./forme.js');
const M = require('./meccanica.js');
const lamiera = require('./lamiera.js');
const {
  passi,
  clamp,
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
  vite,
} = F;
const { pezzo, NERO, CROMO, ALLUMINIO, ACCIAIO } = M;

const V1 = '#1b4f2a';
const V2 = '#1b4f2a';
const V3 = '#2a6fb5';
const PELLE = '#8a7650';
const WB = 1.26;
const R = 0.214; // 3.50-10
const LARGA = 0.093;
const DX = WB - 1.18; // strumenti/lamiera.js disegna l'avantreno su un passo di 1,18

// scudo e pedana, dall'alto al fondo: x, y, mezza larghezza, quanto i bordi scappano indietro
const VIA = [
  [0.927, 0.93, 0.07, 0.002],
  [0.931, 0.921, 0.115, 0.005],
  [0.94, 0.902, 0.152, 0.01],
  [0.956, 0.862, 0.184, 0.015],
  [0.986, 0.8, 0.207, 0.021],
  [1.022, 0.72, 0.223, 0.026],
  [1.047, 0.63, 0.232, 0.031],
  [1.058, 0.54, 0.235, 0.032],
  [1.047, 0.45, 0.231, 0.03],
  [1.013, 0.365, 0.223, 0.022],
  [0.967, 0.304, 0.214, 0.012],
  [0.918, 0.266, 0.208, 0.004],
  [0.86, 0.248, 0.206, 0],
  [0.76, 0.243, 0.205, 0],
  [0.6, 0.243, 0.202, 0],
  [0.45, 0.243, 0.196, 0],
  [0.31, 0.243, 0.18, 0],
];
const LAMIERA = percorso(VIA, 200)
  .filter((_, i) => i % (i < 24 ? 2 : i < 130 ? 5 : 7) === 0 || i === 200)
  .map(([x, y, w, s]) => [x - DX, y, w, s]);

// quanto è avanti la lamiera dello scudo a una certa quota
const scudoX = curva(VIA.slice(0, 11).map(([x, y, w, s]) => [-y, x, w, s]));
const davanti = (y, z) => {
  const [x, w, s] = scudoX(-y);
  return x - s * Math.pow(Math.min(1, Math.abs(z) / w), 2.3);
};

const base = lamiera({
  passo: WB,
  R,
  LARGA,
  V1,
  V2,
  V3,
  lamieraPronta: LAMIERA,
  nervatura: 0.004,
  // dorso al centro della pedana: altezza e mezza larghezza
  tunnel: [0.1, 0.075],
  strisce: true,
  listelli: 0.28,
  listelliSu: 0.4,
  righe: [0.128, 0.155, 0.182],
  forcellaDestra: true,
  disco: true,

  // testa dello sterzo: solo i bracci, il resto è qui sotto. z, x, y, semiassi, forma
  nasello: [
    [0, 0.866, 1.018, 0.05, 0.038, 3.6],
    [0.06, 0.864, 1.019, 0.047, 0.036, 3.6],
    [0.1, 0.866, 1.02, 0.036, 0.03, 3.2],
    [0.106, 0.866, 1.02, 0.031, 0.027, 3],
    [0.15, 0.867, 1.02, 0.026, 0.0245, 2.4],
    [0.198, 0.868, 1.02, 0.0225, 0.022, 2],
  ],
  manubrio: 0.022,
  faro: 0.066,
  quadro: [0.754, 1.052],
  motore: 1.06,
  pedivella: 27,
  // trave sotto la pedana: x, y, mezza altezza, mezza larghezza
  trave: [
    [1.0, 0.322, 0.018, 0.05],
    [0.95, 0.262, 0.022, 0.07],
    [0.86, 0.23, 0.02, 0.085],
    [0.72, 0.22, 0.018, 0.1],
    [0.5, 0.22, 0.018, 0.1],
    [0.36, 0.228, 0.02, 0.085],
  ],
});

// ---------- corpo sotto la sella: per ogni quota il profilo davanti, quello dietro e la mezza
// larghezza
const TETTO = 0.68;
const FONDO = 0.285;
const PROFILO = curva([
  // y, davanti, dietro, davanti in basso si allarga, fianchi
  [0.245, 0.62, 0.3, 0.176, 0.16],
  [0.262, 0.575, 0.3, 0.15, 0.15],
  [FONDO, 0.53, -0.317, 0.128, 0.134],
  [0.32, 0.49, -0.314, 0.112, 0.13],
  [0.36, 0.45, -0.303, 0.102, 0.129],
  [0.409, 0.416, -0.283, 0.095, 0.128],
  [0.45, 0.395, -0.262, 0.092, 0.127],
  [0.49, 0.385, -0.239, 0.091, 0.126],
  [0.53, 0.387, -0.214, 0.091, 0.125],
  [0.574, 0.406, -0.178, 0.091, 0.121],
  [0.619, 0.445, -0.139, 0.092, 0.115],
  [0.652, 0.487, -0.102, 0.093, 0.109],
  [TETTO, 0.528, -0.04, 0.093, 0.104],
]);

function largo(x, y) {
  const [avanti, dietro, collo, fianchi] = PROFILO(y);
  // collo stretto davanti, pieno in mezzo, coda un po' rastremata
  let w = mix(collo, fianchi, liscio(0.44, 0.26, x));
  w = mix(w, 0.098, liscio(0.04, -0.3, x) * liscio(0.67, 0.5, y));
  const n = clamp((avanti - x) / 0.07, 0, 1);
  const c = clamp((x - dietro) / 0.05, 0, 1);
  w *= Math.pow(Math.max(0, 1 - (1 - n) ** 2.2), 0.45);
  return y < FONDO - 0.0005 ? w : w * Math.pow(Math.max(0, 1 - (1 - c) ** 3), 0.36);
}

function riga(y) {
  const [avanti, dietro] = PROFILO(y);
  // punti fitti dove le due estremità girano
  const X = [
    ...[0, 0.0015, 0.005, 0.011, 0.021, 0.034, 0.05, 0.07].map(d => avanti - d),
    ...passi(avanti - 0.07, dietro + 0.05, 13).slice(1, -1),
    ...[0.05, 0.032, 0.019, 0.01, 0.004, 0.001, 0].map(d => dietro + d),
  ];
  return X.map((x, i) => [x, y, i === 0 || i === X.length - 1 ? 0 : largo(x, y)]);
}

function scocca() {
  const G = passi(FONDO, TETTO, 20).map(riga);
  const cima = [0.4, 0.75, 1].map(k => {
    const a = (k * Math.PI) / 2;
    return G.at(-1).map(([x, y, z]) => [
      mix(x, 0.24, 0.025 * (1 - Math.cos(a))),
      y + 0.009 * Math.sin(a),
      Math.max(0, z - 0.014 * (1 - Math.cos(a))),
    ]);
  });
  const tetto = cima.at(-1).map(([x, y, z]) => [1, 0.5, 0].map(k => [x, y, z * k]));
  // il collo scende e si apre sulla pedana
  const collo = passi(0.245, FONDO, 6).map(y => {
    const [avanti] = PROFILO(y);
    return [0, 0.0015, 0.005, 0.011, 0.021, 0.034, 0.05, 0.07, 0.11, 0.16, 0.21, 0.26].map(
      (d, i) => [avanti - d, y, i === 0 ? 0 : largo(avanti - d, y)],
    );
  });
  const pomello = (x, y, z, r) =>
    tornio(
      [
        [-0.025, r * 0.5],
        [0.012, r * 0.5],
        [0.013, r],
        [0.022, r * 1.08],
        [0.028, r * 0.8],
        [0.029, 0.0001],
      ],
      [x, y, z],
      [1, 0.05, 0.1],
      14,
    );
  const gancio = percorso(
    [
      [0.51, 0.674, 0],
      [0.532, 0.664, 0.005],
      [0.543, 0.632, 0.009],
      [0.527, 0.608, 0.005],
      [0.505, 0.62, 0],
      [0.498, 0.645, 0],
    ],
    16,
  );
  return [
    pezzo(
      'vernice1',
      V1,
      [G, [G.at(-1), ...cima], tetto, collo].map(g => coppia(rete(g))),
      46,
    ),
    pezzo(
      'plastica (nero)',
      '#0c0d0f',
      [
        tubo(gancio, 0.0032, { lati: 6 }),
        pomello(0.388, 0.516, 0.03, 0.011),
        pomello(0.392, 0.44, -0.025, 0.014),
      ],
      40,
    ),
    pezzo('metallo (cromo)', CROMO, asta([0.38, 0.44, 0.04], [0.408, 0.442, 0.043], 0.007, 10), 36),
  ];
}

// interno scuro: chiude la vista da sotto
function sottoscocca() {
  const G = passi(0.4, -0.3, 16).map(x => {
    const w = Math.max(0.004, largo(x, FONDO + 0.02) - 0.007);
    return passi(-1, 1, 6).map(k => [x, FONDO + 0.02 + 0.06 * (1 - k * k), k * w]);
  });
  return [pezzo('plastica (nero)', '#0e0f11', rete(G), 50)];
}

// ---------- cofani laterali: guscio bombato, con la spalla tonda e il bordo basso ripiegato
const CENTRO = [0.045, 0.435];
const CONTORNO = percorso(
  [
    [0.318, 0.292],
    [0.342, 0.35],
    [0.349, 0.427],
    [0.337, 0.503],
    [0.3, 0.566],
    [0.228, 0.612],
    [0.138, 0.63],
    [0.048, 0.625],
    [-0.041, 0.597],
    [-0.131, 0.544],
    [-0.205, 0.472],
    [-0.256, 0.4],
    [-0.284, 0.34],
    [-0.27, 0.296],
    [-0.215, 0.274],
    [0.0, 0.272],
    [0.22, 0.272],
    [0.285, 0.276],
  ],
  56,
  true,
);
CONTORNO.pop();

// k: 0 al centro, 1 sull'orlo
const cofano = ([ox, oy], k, su = 0) => {
  const [x, y] = [mix(CENTRO[0], ox, k), mix(CENTRO[1], oy, k)];
  // più largo in basso e davanti; la piega corre lungo il fianco
  const alto = 0.122 * (1 - 0.32 * liscio(0.34, 0.62, y)) * (1 - 0.2 * liscio(0, -0.27, x));
  const piega = 0.0035 * liscio(0.311, 0.317, y) * liscio(0.345, 0.317, y);
  const appoggio = largo(clamp(x, -0.24, 0.32), clamp(y, FONDO + 0.01, 0.62)) - 0.004;
  const bomba = Math.pow(Math.max(0, 1 - Math.pow(k, 3.4)), 1 / 2.2);
  return [x, y, appoggio + (alto + piega) * bomba + su];
};

function cofani() {
  const K = [0.12, 0.32, 0.5, 0.64, 0.75, 0.835, 0.9, 0.945, 0.974, 0.991, 0.998, 1];
  const chiuso = k => CONTORNO.map(p => cofano(p, k));
  const guscio = botte(K.map(chiuso).reverse(), { sotto: false });
  // guarnizione nera, solo nella parte alta
  const guarnizione = tubo(
    [...CONTORNO.slice(-1), ...CONTORNO.slice(0, 40)]
      .filter(([, y]) => y > 0.3)
      .map(p => {
        const q = cofano(p, 1);
        const d = unita([p[0] - CENTRO[0], p[1] - CENTRO[1], 0]);
        return [q[0] + d[0] * 0.002, q[1] + d[1] * 0.002, q[2] + 0.006];
      }),
    0.0062,
    { lati: 6 },
  );
  // punto del fianco cercato per x e y
  const fianco = (x, y, su) => {
    const [a, b] = [x - CENTRO[0], y - CENTRO[1]];
    let k = 0;

    for (let i = 0; i < CONTORNO.length; i++) {
      const [p, q] = [CONTORNO[i], CONTORNO[(i + 1) % CONTORNO.length]].map(v => [
        v[0] - CENTRO[0],
        v[1] - CENTRO[1],
      ]);
      const det = p[0] * q[1] - p[1] * q[0];
      const [s, t] = [(a * q[1] - b * q[0]) / det, (p[0] * b - p[1] * a) / det];
      k = s >= 0 && t >= 0 ? s + t : k;
    }

    k = Math.max(k, 0.01);
    return cofano([CENTRO[0] + a / k, CENTRO[1] + b / k], k, su);
  };
  // a destra il nome in corsivo, a sinistra la sigla
  const nome = M.corsivo((a, b) => fianco(-0.166 + a * 0.037, 0.336 + b * 0.03, 0.0012), 0.002);
  const cifre = {
    P: [
      [
        [0, 0],
        [0, 1],
        [0.55, 1],
        [0.62, 0.75],
        [0.55, 0.5],
        [0, 0.5],
      ],
    ],
    1: [
      [
        [0.1, 0.8],
        [0.32, 1],
        [0.32, 0],
      ],
    ],
    2: [
      [
        [0, 0.8],
        [0.15, 1],
        [0.5, 1],
        [0.6, 0.72],
        [0, 0],
        [0.62, 0],
      ],
    ],
    5: [
      [
        [0.58, 1],
        [0.06, 1],
        [0.04, 0.55],
        [0.45, 0.6],
        [0.6, 0.32],
        [0.45, 0],
        [0, 0.04],
      ],
    ],
    X: [
      [
        [0, 1],
        [0.62, 0],
      ],
      [
        [0.62, 1],
        [0, 0],
      ],
    ],
  };
  const sigla = [...'P125X'].flatMap((c, i) =>
    cifre[c].map(L =>
      specchia(
        tubo(
          L.map(([a, b]) => fianco(-0.012 - (i + a) * 0.025, 0.334 + b * 0.022, 0.0012)),
          0.0019,
          { lati: 4 },
        ),
      ),
    ),
  );
  return [
    pezzo('vernice1', V1, coppia(guscio), 55),
    pezzo('gomma (guarnizione)', '#0f1012', coppia(guarnizione), 60),
    pezzo('metallo (cromo)', CROMO, [nome, sigla], 40),
  ];
}

// ---------- frecce: dietro sull'angolo dei cofani, davanti sullo scudo
function freccia(l, h, alta, dove) {
  const [a, b] = [l * 0.42, h * 0.42];
  const anello = (k, da) =>
    rettangolo(l * k, h * k, 0.0035, [0, 0], 2).map(([x, y]) => dove(x, y, da));
  // cornice, poi la parabola a quattro spicchi che scende verso la lampadina
  const cornice = rete(
    [
      [1, -0.02],
      [1, alta - 0.0015],
      [0.97, alta],
      [0.86, alta],
      [0.84, alta - 0.0025],
    ].map(q => anello(...q)),
    { chiusa: true },
  );
  const angoli = [
    [a, b],
    [-a, b],
    [-a, -b],
    [a, -b],
  ];
  const bordo = angoli.map(p => dove(...p, alta - 0.002));
  const fondo = angoli.map(([x, y]) => dove(x * 0.24, y * 0.24, alta - 0.0085));
  const spicchi = angoli.map((_, i) => {
    const k = (i + 1) % 4;
    return rete([
      [bordo[i], bordo[k]],
      [fondo[i], fondo[k]],
    ]);
  });
  return [
    pezzo('metallo (cromo)', CROMO, cornice, 34),
    pezzo('metallo (parabola)', '#f4f6f8', [spicchi, F.tappo(fondo)], 10),
    pezzo(
      'cristallo',
      '#dceaf2',
      rete([anello(0.85, alta - 0.002), anello(0.82, alta + 0.001), anello(0.05, alta + 0.002)], {
        chiusa: true,
      }),
      34,
    ),
    pezzo(
      'luce (freccia)',
      '#f0901e',
      rilievo(F.cerchio(0.0065, 10), alta - 0.0085, alta - 0.002, dove, 0.002),
      40,
    ),
  ];
}

const dueLati = Q => Q.map(q => ({ ...q, forma: coppia(F.unisci(q.forma)) }));

function frecceDietro() {
  const d = unita([-0.78, 0.05, 0.62]);
  const lato = unita(croce([0, 1, 0], d));
  const su = croce(d, lato);
  const c = [-0.243, 0.366, 0.163];
  return dueLati(freccia(0.118, 0.077, 0.019, (a, b, h) => piu(piu(piu(c, lato, a), su, b), d, h)));
}

const frecceDavanti = () =>
  dueLati(
    freccia(0.05, 0.1, 0.0115, (a, b, h) => [
      davanti(0.592 + b, 0.168 + a) + h,
      0.592 + b,
      0.168 + a,
    ]),
  );

// ---------- bauletto dietro lo scudo, con lo sportello, e piantone fino al manubrio
const FACCIA = curva([
  // -y, x della faccia, mezza larghezza della faccia, mezza larghezza sullo scudo
  [-0.79, 0.9, 0.1, 0.142],
  [-0.772, 0.874, 0.114, 0.152],
  [-0.748, 0.848, 0.12, 0.16],
  [-0.646, 0.821, 0.134, 0.182],
  [-0.556, 0.807, 0.143, 0.192],
  [-0.503, 0.811, 0.146, 0.194],
  [-0.449, 0.842, 0.142, 0.19],
  [-0.415, 0.888, 0.132, 0.182],
  [-0.386, 0.95, 0.12, 0.17],
]);

function bauletto() {
  const G = [0.79, 0.782, 0.77, 0.755, 0.73, 0.68, 0.62, 0.56, 0.51, 0.475, 0.448, 0.42, 0.386].map(
    y => {
      const [x, f, b] = FACCIA(-y);
      const mezza = [
        [x, 0],
        [x, f * 0.5],
        [x + 0.0005, f * 0.955],
        [x + 0.004, f * 0.995],
        [x + 0.012, mix(f, b, 0.1)],
        [mix(x, davanti(y, b), 0.6), mix(f, b, 0.68)],
        [davanti(y, b) - 0.001, b],
      ];
      return [
        ...mezza
          .slice(1)
          .reverse()
          .map(([p, z]) => [p, y, -z]),
        ...mezza.map(([p, z]) => [p, y, z]),
      ];
    },
  );
  const [cy, l, h] = [0.614, 0.222, 0.21];
  const faccia = (z, b, k) => [FACCIA(-(cy + b))[0] - k, cy + b, z];
  // sportello un po' più stretto in alto
  const forma = (l1, h1, r, n) =>
    rettangolo(l1, h1, r, [0, 0], n).map(([a, b]) => [a * (1 - (b / h1) * 0.1), b]);
  const linea = forma(l + 0.006, h + 0.006, 0.013, 3);
  // lo sportello segue la curva della faccia
  const pannello = passi(-0.5, 0.5, 6).map(b =>
    [-0.5, -0.485, 0, 0.485, 0.5].map(a =>
      faccia(
        a * l * (1 - b * 0.1),
        b * h,
        Math.abs(a) > 0.49 || Math.abs(b) > 0.49 ? 0.001 : 0.0045,
      ),
    ),
  );
  return [
    pezzo('vernice1', V1, [rete(G), rete(pannello)], 42),
    pezzo(
      'plastica (nero)',
      '#0d0e10',
      tubo(
        [...linea, linea[0]].map(([a, b]) => faccia(a, b, 0.0008)),
        0.0022,
        {
          lati: 4,
          chiuso: true,
        },
      ),
      40,
    ),
    pezzo(
      'metallo (cromo)',
      CROMO,
      rilievo(
        rettangolo(0.028, 0.028, 0.003),
        0.001,
        0.0075,
        (a, b, k) => faccia(a, 0.078 + b, k),
        0.0015,
      ),
      40,
    ),
    pezzo(
      'plastica (serratura)',
      NERO,
      tornio(
        [
          [0, 0.0055],
          [0.002, 0.005],
          [0.002, 0.0001],
        ],
        faccia(0, 0.078, 0.0074),
        [-1, 0, 0],
        12,
      ),
      40,
    ),
  ];
}

const ovale = ([x, y, rx, rz], n = 3) =>
  passi(0, 360, 28)
    .slice(0, -1)
    .map(g => {
      const [c, s] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
      return [
        x + Math.sign(c) * Math.abs(c) ** (2 / n) * rx,
        y - c * rx * 0.28,
        Math.sign(s) * Math.abs(s) ** (2 / n) * rz,
      ];
    });

function piantone() {
  const G = [
    [0.925, 0.77, 0.036, 0.05],
    [0.917, 0.8, 0.034, 0.047],
    [0.903, 0.85, 0.034, 0.045],
    [0.892, 0.893, 0.036, 0.045],
    [0.89, 0.902, 0.034, 0.043],
  ].map(p => ovale(p));
  return [
    pezzo('vernice1', V1, botte(G), 42),
    // bloccasterzo sulla destra del piantone
    pezzo(
      'metallo (cromo)',
      CROMO,
      tornio(
        [
          [-0.03, 0.013],
          [0, 0.013],
          [0.003, 0.011],
          [0.003, 0.0001],
        ],
        [0.905, 0.842, 0.07],
        [-1, 0.2, 0.1],
        18,
      ),
      40,
    ),
    pezzo(
      'plastica (nero)',
      NERO,
      tornio(
        [
          [-0.028, 0.0165],
          [-0.004, 0.0165],
          [-0.002, 0.013],
        ],
        [0.905, 0.842, 0.07],
        [-1, 0.2, 0.1],
        18,
      ),
      40,
    ),
  ];
}

// ---------- calandra: dorso con gli spigoli che scende dallo stemma alla griglia del clacson
const DORSO = percorso(
  [
    // x, y, mezza larghezza davanti, mezza larghezza sullo scudo
    [0.956, 0.91, 0.042, 0.046],
    [0.972, 0.88, 0.045, 0.049],
    [0.996, 0.83, 0.047, 0.053],
    [1.02, 0.78, 0.049, 0.058],
    [1.039, 0.738, 0.052, 0.064],
    [1.054, 0.712, 0.054, 0.069],
    [1.082, 0.69, 0.056, 0.076],
    [1.115, 0.675, 0.059, 0.083],
    [1.141, 0.666, 0.061, 0.087],
  ],
  20,
);

function calandra() {
  const spigolo = [
    [1.1465, 0.661, 0.0615, 0.088],
    [1.1475, 0.64, 0.0625, 0.092],
    [1.149, 0.6, 0.064, 0.099],
    [1.1465, 0.59, 0.064, 0.101],
    [1.11, 0.575, 0.064, 0.104],
    [1.05, 0.558, 0.064, 0.106],
  ];
  const punto = ([x, y, w, b], t, s) => {
    // t: 0..1 sul dorso, 1..2 sul fianco che scende incavato sullo scudo
    if (t <= 1) {
      return [x - 0.0035 * t * t, y, s * w * t];
    }

    const k = t - 1;
    const dietro = davanti(Math.min(y, 0.91), b) - 0.002;
    return [mix(x - 0.0035, dietro, k), y, s * mix(w, b, k * k * 0.75 + k * 0.25)];
  };
  const T = [0, 0.5, 0.94, 1, 1.08, 1.35, 1.65, 1.85, 2];
  const G = [...DORSO, ...spigolo].map(p => [
    ...[...T.slice(1)].reverse().map(t => punto(p, t, -1)),
    ...T.map(t => punto(p, t, 1)),
  ]);
  // clacson dietro la griglia
  const [y0, y1, w] = [0.6005, 0.656, 0.054];
  const avanti = 1.151;
  const buio = rilievo(
    rettangolo(w * 2, y1 - y0, 0.004),
    -0.01,
    0.0012,
    (z, b, h) => [avanti - 0.0022 + h, (y0 + y1) / 2 + b, z],
    0.0008,
  );
  const griglia = [
    passi(-w + 0.006, w - 0.006, 7).map(z =>
      asta([avanti, y0 + 0.001, z], [avanti - 0.001, y1 - 0.001, z], 0.0024, 4),
    ),
    passi(y0 + 0.011, y1 - 0.011, 2).map(y => asta([avanti, y, -w], [avanti, y, w], 0.0024, 4)),
  ];
  // stemma smaltato senza loghi e nome sulla destra dello scudo
  const sulDorso = curva(DORSO.map(([x, y]) => [-y, x]));
  const targhetta = (l, h, da, a) =>
    rilievo(
      rettangolo(l, h, 0.002, [0, 0], 1).map(([a1, b]) => [a1 - b * 0.12, b]),
      da,
      a,
      (z, b, k) => [sulDorso(-(0.862 + b)) + k, 0.862 + b, z],
      0.0008,
    );
  const nome = M.corsivo((a, b) => {
    const y = 0.79 + b * 0.026 + a * 0.006;
    const z = 0.158 - a * 0.03;
    return [davanti(y, z) + 0.003, y, z];
  });
  return [
    pezzo('vernice2', V2, rete(G), 34),
    pezzo('plastica (nero)', '#0b0c0d', buio, 40),
    pezzo('plastica (griglia)', '#24272b', griglia, 40),
    pezzo('metallo (cromo)', CROMO, [targhetta(0.03, 0.042, -0.001, 0.0022), nome], 40),
    pezzo('vernice3', V3, targhetta(0.0255, 0.037, 0.0018, 0.0032), 30),
  ];
}

// ---------- testa dello sterzo: tamburo del faro, corpo che si allunga fino allo strumento, bracci
function testa() {
  const O = [1.0, 1.045, 0];
  const tamburo = tornio(
    [
      [0.002, 0.0705],
      [-0.006, 0.0725],
      [-0.075, 0.0715],
      [-0.09, 0.068],
      [-0.1, 0.06],
      [-0.108, 0.04],
      [-0.11, 0.0001],
    ],
    O,
    [1, -0.03, 0],
    34,
  );
  // x, sotto, sopra, mezza larghezza
  const corpo = curva([
    [0.789, 1.002, 1.026, 0.024],
    [0.792, 0.992, 1.036, 0.036],
    [0.8, 0.988, 1.043, 0.0425],
    [0.83, 0.988, 1.055, 0.0465],
    [0.86, 0.99, 1.066, 0.0475],
    [0.885, 0.991, 1.08, 0.05],
    [0.92, 0.985, 1.1, 0.058],
    [0.945, 0.985, 1.106, 0.062],
  ]);
  const dorso = botte(
    [0.945, 0.92, 0.9, 0.885, 0.86, 0.83, 0.812, 0.8, 0.795, 0.792, 0.789].map(x => {
      const [a, b, w] = corpo(x);
      return passi(0, 360, 28)
        .slice(0, -1)
        .map(g => {
          const [c, s] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
          return [
            x,
            (a + b) / 2 + (Math.sign(s) * Math.abs(s) ** 0.55 * (b - a)) / 2,
            Math.sign(c) * Math.abs(c) ** 0.6 * w,
          ];
        });
    }),
  );
  const collo = botte(
    [
      [0.878, 0.903, 0.0335, 0.043],
      [0.872, 0.925, 0.034, 0.044],
      [0.856, 0.965, 0.04, 0.047],
      [0.848, 1.0, 0.044, 0.048],
    ].map(p => ovale(p)),
  );
  // dalla scheda restano i bracci e le ghiere delle manopole
  return [
    ...base['sterzo-coprimanubrio'].map(q =>
      q.nome === 'vernice1' ? { ...q, forma: soloBracci(q.forma) } : q,
    ),
    pezzo('vernice1', V1, [tamburo, dorso, collo], 42),
    // vaschetta dell'olio del freno
    pezzo(
      'plastica (nero)',
      NERO,
      [
        scatola([0.93, 1.066, 0.158], [0.042, 0.03, 0.056], 0.005),
        scatola([0.93, 1.083, 0.158], [0.046, 0.006, 0.06], 0.002),
      ],
      34,
    ),
  ];
}

// i triangoli oltre il corpo centrale: collo e guscio del faro della scheda non servono
const soloBracci = f => {
  const q = F.unisci(f);
  return {
    ...q,
    t: q.t.filter(t => t.every(i => Math.abs(q.p[i][2]) > 0.035 && q.p[i][1] > 0.99)),
  };
};

// ---------- sella lunga in due tinte di cuscino, con la cinghia del passeggero
function sella() {
  const P = curva([
    // x, base, altezza, mezza larghezza
    [-0.1, 0.684, 0.03, 0.074],
    [-0.096, 0.683, 0.075, 0.09],
    [-0.085, 0.683, 0.11, 0.102],
    [-0.06, 0.683, 0.13, 0.114],
    [-0.02, 0.683, 0.141, 0.122],
    [0.06, 0.683, 0.147, 0.129],
    [0.134, 0.683, 0.148, 0.132],
    [0.14, 0.683, 0.146, 0.132],
    [0.18, 0.684, 0.14, 0.132],
    [0.26, 0.686, 0.126, 0.128],
    [0.36, 0.687, 0.12, 0.112],
    [0.46, 0.688, 0.124, 0.095],
    [0.53, 0.689, 0.126, 0.083],
    [0.556, 0.689, 0.12, 0.076],
    [0.572, 0.689, 0.105, 0.068],
    [0.582, 0.689, 0.075, 0.058],
    [0.585, 0.689, 0.03, 0.046],
  ]);
  const punto = (x, g, fuori = 0) => {
    const [b, h, w] = P(x);
    const c = Math.cos(g * F.GRADI);
    const s = Math.max(0, Math.sin(g * F.GRADI));
    const z = (w + fuori) * Math.sign(c) * Math.pow(Math.abs(c), 0.5);
    const y = (h + fuori) * Math.pow(s, 0.46);
    // il fianco rientra appena verso il basso, la coda è inclinata indietro
    const rientra = 1 - 0.07 * (1 - clamp(y / 0.09, 0, 1));
    return [x - 0.038 * (y / 0.14) * liscio(0.06, -0.09, x), b + y, z * rientra];
  };
  const X = [
    -0.1, -0.099, -0.096, -0.091, -0.085, -0.075, -0.06, -0.04, -0.01, 0.03, 0.08, 0.12, 0.134,
    0.14, 0.16, 0.19, 0.23, 0.28, 0.33, 0.38, 0.43, 0.48, 0.52, 0.545, 0.56, 0.57, 0.577, 0.582,
    0.584, 0.585,
  ];
  const G = X.map(x => passi(0, 180, 24).map(g => punto(x, g)));
  const cinghia = rete(
    [
      [0.092, -0.002],
      [0.0925, 0.0028],
      [0.135, 0.0028],
      [0.1355, -0.002],
    ].map(([x, f]) => passi(4, 176, 24).map(g => punto(x, g, f))),
  );
  const cucitura = tubo(
    passi(2, 178, 24).map(g => punto(0.137, g, 0.0002)),
    0.0016,
    { lati: 4 },
  );
  const fibbia = s => (a, b, h) => [0.114 + a, 0.712 + b, s * (P(0.114)[2] * 0.955 + h)];
  const orlo = X.filter((_, i) => i % 2 === 0).map(x => punto(x, 0, 0.0006));
  const bottone = [1, -1].map(s => vite(fibbia(s)(0, 0.024, 0.0045), [0, 0, s], 0.0055, true));
  return [
    pezzo('plastica (sella)', PELLE, [rete(G), F.tappo(G[0]), F.tappo(G.at(-1)), cinghia], 55),
    pezzo('plastica (cucitura)', '#5e5138', cucitura, 60),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        tubo([...orlo, ...[...orlo].reverse().map(([x, y, z]) => [x, y, -z])], 0.0034, {
          lati: 5,
          chiuso: true,
        }),
        [1, -1].map(s =>
          rilievo(rettangolo(0.036, 0.036, 0.009, [0, 0], 2), 0.002, 0.0065, fibbia(s), 0.001),
        ),
      ],
      50,
    ),
    // serratura dietro
    pezzo(
      'metallo (cromo)',
      CROMO,
      [
        bottone,
        rilievo(
          rettangolo(0.036, 0.03, 0.003),
          0,
          0.012,
          (z, b, h) => [-0.111 - h - b * 0.27, 0.722 + b, z],
          0.002,
        ),
      ],
      40,
    ),
  ];
}

const sottosella = () => [
  pezzo(
    'plastica (nero)',
    NERO,
    botte(
      [-0.075, 0.1, 0.3, 0.5].map((x, i) => {
        const w = [0.08, 0.1, 0.1, 0.07][i];
        return [
          [x, 0.67, w],
          [x, 0.692, w],
          [x, 0.692, -w],
          [x, 0.67, -w],
        ];
      }),
    ),
    30,
  ),
];

// ---------- coda: fanale a cuneo, targa e paraurti di gomma
function fanale() {
  const dove = (a, b, h) => [a, b, h];
  const cuneo = (P, w, s) => [1, -1].map(v => rilievo(P, 0, v * w, dove, s, false));
  const cornice = [
    [-0.082, 0.672],
    [-0.106, 0.67],
    [-0.236, 0.518],
    [-0.222, 0.504],
  ];
  const fondo = [
    [-0.104, 0.662],
    [-0.118, 0.664],
    [-0.24, 0.524],
    [-0.23, 0.516],
  ];
  const lente = [
    [-0.1, 0.668],
    [-0.19, 0.6635],
    [-0.222, 0.631],
    [-0.262, 0.588],
    [-0.261, 0.541],
    [-0.232, 0.518],
  ];
  // dentro la lente: fondo scuro e quattro spicchi che partono dalla lampada
  const spicchio = (dy, w) =>
    asta([-0.196, 0.596, w * 0.12], [dy > 0 ? -0.17 : -0.215, 0.596 + dy, w], 0.0125, 4, 0.004);
  const spicchi = [0.046, -0.05].flatMap(dy => [1, -1].map(s => spicchio(dy, s * 0.056)));
  return [
    pezzo('metallo (cromo)', '#c3c8cc', cuneo(cornice, 0.077, 0.004), 34),
    pezzo('lente (rosso scuro)', '#b3141a', cuneo(lente, 0.071, 0.006), 34),
    pezzo('plastica (fondo)', '#5d0a0e', cuneo(fondo, 0.068, 0.002), 34),
    pezzo('luce (rosso)', '#d01a20', spicchi, 40),
  ];
}

function targa() {
  const c = [-0.283, 0.438, 0];
  const su = unita([0.56, 0.83, 0]);
  const d = unita([-0.83, 0.56, 0]);
  const p = (z, y, h) => piu(piu(piu(c, su, y), [0, 0, 1], z), d, h);
  const l = 0.068;
  const Q = {
    p: [p(-l, -l, 0.0035), p(l, -l, 0.0035), p(l, l, 0.0035), p(-l, l, 0.0035)],
    t: [
      [0, 1, 2],
      [0, 2, 3],
    ],
    u: [
      [0, 1],
      [0.5, 1],
      [0.5, 0],
      [0, 0],
    ],
  };
  return [
    pezzo('decalcomanie', '#ffffff', Q, 30),
    pezzo(
      'plastica (nero)',
      NERO,
      rilievo(rettangolo(0.144, 0.144, 0.006), -0.012, 0.003, p, 0.001),
      32,
    ),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [-0.05, 0.05].map(z => vite(p(z, 0.055, 0.0036), d, 0.004, true)),
      40,
    ),
  ];
}

function paraurti() {
  const G = passi(-1, 1, 16).map(u => {
    const giro = Math.pow(Math.abs(u), 5);
    const [x, z] = [-0.319 + 0.05 * giro, 0.116 * u];
    // agli estremi gira verso i cofani
    const dx = 0.9 - 0.75 * giro;
    return rettangolo(0.036, 0.058, 0.012, [0, 0], 2).map(([a, b]) => [
      x + a * dx,
      0.322 + b,
      z + a * (1 - dx) * -Math.sign(u) * 0.9,
    ]);
  });
  return [
    pezzo(
      'gomma (paraurti)',
      '#17181a',
      [botte(G), scatola([-0.296, 0.274, 0], [0.026, 0.056, 0.176], 0.006)],
      40,
    ),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(vite([-0.309, 0.262, 0.07], [-1, 0, 0], 0.006, true)),
      40,
    ),
  ];
}

// ---------- parafango: muso largo e tagliato, dorso rialzato, fianco che scende dietro la ruota
function parafango() {
  const S = curva([
    // x, bordo basso, cima, mezza larghezza
    [0.955, 0.275, 0.287, 0.098],
    [0.98, 0.275, 0.327, 0.105],
    [1.01, 0.275, 0.384, 0.11],
    [1.04, 0.275, 0.462, 0.114],
    [1.084, 0.277, 0.53, 0.116],
    [1.108, 0.304, 0.55, 0.116],
    [1.143, 0.349, 0.57, 0.116],
    [1.188, 0.385, 0.583, 0.115],
    [1.25, 0.408, 0.586, 0.114],
    [1.305, 0.416, 0.577, 0.111],
    [1.35, 0.421, 0.559, 0.105],
    [1.395, 0.427, 0.531, 0.095],
    [1.434, 0.43, 0.499, 0.08],
    [1.458, 0.444, 0.478, 0.066],
    [1.472, 0.459, 0.465, 0.056],
  ]);
  const punto = (x, u, su = 0) => {
    const [b, t, w] = S(x);
    const a = Math.min(1, Math.abs(u)) * (Math.PI / 2);
    const z = w * Math.pow(Math.sin(a), 0.84) + 0.003 * Math.pow(Math.abs(u), 9);
    // al centro corre un dorso piatto rialzato, con i bordi netti
    const dorso = 0.009 * liscio(0.034, 0.029, z) * liscio(1.47, 1.42, x);
    const y = b + (t - b) * Math.pow(Math.max(0, Math.cos(a)), 0.72);
    return [x, y + dorso + su, z * Math.sign(u)];
  };
  // colonne in più sui due spigoli del dorso
  const mezzo = [0, 0.09, 0.16, 0.192, 0.215, 0.27, 0.35, 0.45, 0.56, 0.67, 0.78, 0.87, 0.94, 1];
  const U = [...[...mezzo.slice(1)].reverse().map(u => -u), ...mezzo];
  const X = [
    0.955, 0.98, 1.01, 1.035, 1.06, 1.084, 1.096, 1.108, 1.125, 1.143, 1.165, 1.19, 1.22, 1.255,
    1.29, 1.325, 1.36, 1.392, 1.418, 1.434, 1.446, 1.458, 1.466, 1.472,
  ];
  const G = X.map(x => U.map(u => punto(x, u)));
  const orlo = [...X.map(x => punto(x, 1)), ...[...X].reverse().map(x => punto(x, -1))];
  // cresta cromata sul dorso: alta davanti, sfuma verso lo scudo
  const cresta = passi(0, 1, 12).map(k => {
    const x = mix(1.404, 1.212, k);
    const w = mix(0.015, 0.024, k);
    const h = mix(0.019, 0.007, Math.pow(k, 0.7));
    const y = punto(x, 0)[1];
    return [
      [x, y - 0.004, w],
      [x, y + h * 0.75, w * 0.94],
      [x, y + h, w * 0.7],
      [x, y + h, -w * 0.7],
      [x, y + h * 0.75, -w * 0.94],
      [x, y - 0.004, -w],
    ];
  });
  return [
    pezzo('vernice1', V1, [rete(G), tubo(orlo, 0.0036, { lati: 6, chiuso: true })], 40),
    pezzo('metallo (cromo)', CROMO, botte(cresta), 34),
    pezzo(
      'plastica (nero)',
      NERO,
      botte([1.4035, 1.4055].map(x => cresta[0].map(([, y, z]) => [x, y, z * 0.86]))),
      30,
    ),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [1, -1].map(s => vite([1.25, 0.432, s * 0.1155], [0, 0.1, s], 0.0058, true)),
      40,
    ),
  ];
}

// ---------- freno a disco davanti, a destra, con i fori passanti disegnati scuri
function disco() {
  const O = [WB, R, 0];
  const [a, b] = [0.0275, 0.0315];
  return [
    pezzo(
      'metallo (disco)',
      '#c5c9cd',
      tornio(
        [
          [a, 0.05],
          [a, 0.091],
          [a + 0.0006, 0.092],
          [b - 0.0006, 0.092],
          [b, 0.091],
          [b, 0.05],
          [a, 0.05],
        ],
        O,
        [0, 0, 1],
        36,
      ),
      30,
    ),
    pezzo(
      'plastica (nero)',
      '#0c0d0e',
      [
        M.girata(5, O, asta([WB, R + 0.062, a - 0.0004], [WB, R + 0.062, b + 0.0004], 0.0042, 7)),
        M.girata(
          5,
          O,
          F.ruota(
            asta([WB, R + 0.08, a - 0.0004], [WB, R + 0.08, b + 0.0004], 0.0042, 7),
            2,
            30,
            O,
          ),
        ),
      ],
      30,
    ),
    pezzo(
      'metallo (acciaio)',
      ACCIAIO,
      [
        tornio(
          [
            [0.016, 0.022],
            [0.022, 0.05],
            [0.034, 0.052],
            [0.036, 0.024],
            [0.044, 0.0001],
          ],
          O,
          [0, 0, 1],
          24,
        ),
        tornio(
          [
            [-0.016, 0.021],
            [-0.024, 0.0195],
            [-0.026, 0.0001],
          ],
          O,
          [0, 0, 1],
          20,
        ),
      ],
      36,
    ),
  ];
}

// pinza dietro il disco, ferma con la forcella
const pinza = () => [
  pezzo(
    'metallo (grigio fusione)',
    '#6f757b',
    [
      F.ruota(scatola([WB - 0.083, R + 0.03, 0.036], [0.04, 0.07, 0.034], 0.008), 2, 20, [
        WB - 0.083,
        R + 0.03,
        0,
      ]),
      asta([WB - 0.09, R + 0.045, 0.05], [WB - 0.09, R + 0.045, 0.06], 0.013, 14),
    ],
    34,
  ),
];

// ruota di scorta sotto il cofano sinistro: si vede il coperchio nero
function scorta() {
  const O = [0.022, 0.302, 0];
  const S = [0, 0, -1];
  return [
    pezzo(
      'plastica (scorta)',
      '#1b1c1f',
      [
        tornio(
          [
            [0.108, 0.17],
            [0.112, 0.188],
            [0.15, 0.19],
            [0.172, 0.182],
            [0.181, 0.168],
            [0.183, 0.15],
            [0.187, 0.14],
            [0.188, 0.0001],
          ],
          O,
          S,
          40,
        ),
        rilievo(
          rettangolo(0.13, 0.034, 0.004),
          -0.184,
          -0.1915,
          (a, b, h) => [O[0] + 0.02 + a, 0.235 + b, h],
          0.002,
        ),
      ],
      34,
    ),
    pezzo('metallo (viti)', ACCIAIO, vite([O[0] + 0.018, 0.194, -0.1878], S, 0.0062, true), 40),
  ];
}

// tappeto di gomma sul dorso della pedana
function tappeto() {
  const G = passi(0.835, 0.475, 10).map(x => {
    const w = mix(0.04, 0.07, liscio(0.84, 0.6, x));
    const y = 0.352 + 0.02 * liscio(0.6, 0.47, x);
    return [
      [x, y - 0.03, w + 0.012],
      [x, y, w],
      [x, y + 0.006, w - 0.012],
      [x, y + 0.006, 0],
      [x, y + 0.006, -w + 0.012],
      [x, y, -w],
      [x, y - 0.03, -w - 0.012],
    ];
  });
  return [
    pezzo('gomma (tappeto)', '#1a1b1d', botte(G), 34),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [0.78, 0.53].flatMap(x =>
        [1, -1].map(s =>
          vite([x, 0.358 + 0.02 * liscio(0.6, 0.47, x), s * 0.034], [0, 1, 0], 0.0042, true),
        ),
      ),
      40,
    ),
  ];
}

// pezzi della scheda spostati fin dove la testa dello sterzo li vuole
const spostati = (Q, d) => Q.map(q => ({ ...q, forma: F.trasla(F.unisci(q.forma), d) }));
const MANI = [-0.042, 0.012, 0];

const pezzi = {
  ...base,
  'scocca': scocca(),
  'sottoscocca': sottoscocca(),
  'cofani': [...cofani(), ...frecceDietro()],
  'scorta': scorta(),
  'bauletto': bauletto(),
  'piantone': piantone(),
  'calandra': [...calandra(), ...frecceDavanti()],
  'tappeto': tappeto(),
  'sella': sella(),
  'sottosella': sottosella(),
  'fanale-posteriore': fanale(),
  'portatarga__targa': targa(),
  'paraurti': paraurti(),
  'marmitta': M.padella({}),
  'sterzo-coprimanubrio': testa(),
  'sterzo-manubrio': spostati(base['sterzo-manubrio'], MANI),
  'sterzo-fari': M.faro([1.0, 1.045, 0], [1, -0.03, 0], 0.066),
  'sterzo-sede-mychron__mychron': spostati(base['sterzo-sede-mychron__mychron'], [-0.1, 0.004, 0]),
  'sterzo-parafango': parafango(),
  'ruota-anteriore-cerchio': M.cerchione([WB, R], LARGA, true),
  'ruota-anteriore-disco': disco(),
  'ruota-posteriore-cerchio': M.cerchione([0, R], LARGA, true),
};
pezzi['sterzo-forcella'] = [...pezzi['sterzo-forcella'], ...pinza()];
// i bracci e le ghiere arrivano dalla scheda e vanno con le manopole
pezzi['sterzo-coprimanubrio'] = pezzi['sterzo-coprimanubrio'].map((q, i) =>
  i < base['sterzo-coprimanubrio'].length ? spostati([q], MANI)[0] : q,
);

F.salva('Largeframe', pezzi);
