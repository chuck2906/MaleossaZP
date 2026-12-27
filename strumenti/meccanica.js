// Pezzi meccanici in comune tra i due scooter a marce: ruote, comandi, viti, feritoie, fanali.
// Le forme sono disegnate qui da zero. Attrezzi: strumenti/forme.js
const F = require('./forme.js');
const {
  passi,
  mix,
  piu,
  meno,
  unita,
  croce,
  percorso,
  unisci,
  sposta,
  specchia,
  ruota,
  rete,
  botte,
  tubo,
  asta,
  tornio,
  rilievo,
  cerchio,
  rettangolo,
  vite,
  molla,
} = F;

const NERO = '#17191c';
const ANTRACITE = '#2b2e33';
const CROMO = '#e4e7ea';
const ALLUMINIO = '#b9bec3';
const FUSIONE = '#8d9298';
const ACCIAIO = '#74797f';

const pezzo = (nome, colore, forma, angolo) => ({ nome, colore, forma, angolo });
const girata = (n, c, f) =>
  passi(0, 360, n)
    .slice(0, -1)
    .map(g => ruota(f, 2, g, c));

// Gomma da 10 pollici. R: raggio a terra, l: larghezza, fascia: riga chiara sul fianco
function gomma(c, R, l, fascia) {
  const w = l / 2;
  const T = 0.127 + 0.004;
  const alta = R - T;
  // mezza sezione, dal centro del battistrada al tallone
  const sezione = [
    [0, R],
    [w * 0.3, R - alta * 0.012],
    [w * 0.55, R - alta * 0.05],
    [w * 0.76, R - alta * 0.13],
    [w * 0.88, R - alta * 0.22],
  ];
  const fianco = [
    [w * 0.88, R - alta * 0.22],
    [w * 0.955, R - alta * 0.31],
    [w, R - alta * 0.47],
    [w * 0.985, R - alta * 0.62],
    [w * 0.92, R - alta * 0.78],
    [w * 0.8, R - alta * 0.92],
    [w * 0.7, T],
    [w * 0.5, T - 0.004],
  ];
  const centro = [
    ...sezione
      .slice(1)
      .map(([z, r]) => [-z, r])
      .reverse(),
    ...sezione,
  ];
  const O = [c[0], c[1], 0];
  const f = tornio(fianco, O, [0, 0, 1], 42);
  const fuori = [
    pezzo('battistrada', '#1d1e20', tornio(centro, O, [0, 0, 1], 42, { mappa: true }), 60),
    pezzo('gomma (nero)', '#1a1b1d', [f, specchia(f)], 50),
  ];

  if (fascia) {
    const b = tornio(
      [0.5, 0.42, 0.62, 0.7, 0.76].map((k, i) => {
        const r = R - alta * k;
        const z = [w, w * 0.995, w * 0.985, w * 0.955, w * 0.93][i];
        return [z + (i % 4 ? 0.0011 : -0.0004), r];
      }),
      O,
      [0, 0, 1],
      42,
    );
    fuori.push(pezzo('gomma (avorio)', '#e9e4d6', [b, specchia(b)], 60));
  }

  return fuori;
}

// razze a stella, fuse in un pezzo solo, con la flangia che le unisce al canale
function stellaCinque(O) {
  const giro = passi(0, 5, 5)
    .slice(0, -1)
    .flatMap(i =>
      [
        [-36, 0.049],
        [-23, 0.058],
        [-11.5, 0.095],
        [-9.5, 0.106],
        [9.5, 0.106],
        [11.5, 0.095],
        [23, 0.058],
      ].map(([g, r]) => {
        const a = (90 + i * 72 + g) * F.GRADI;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
    );
  const dove = (a, b, h) => [O[0] + a, O[1] + b, h];
  const flangia = s =>
    tornio(
      [
        [s * 0.012, 0.115],
        [s * 0.012, 0.107],
        [s * 0.009, 0.101],
        [0, 0.099],
      ],
      O,
      [0, 0, 1],
      42,
    );
  return [
    rilievo(giro, 0, 0.0165, dove, 0.004, false),
    rilievo(giro, 0, -0.0165, dove, 0.004, false),
    flangia(1),
    flangia(-1),
    [1, -1].map(s => girata(5, O, vite([O[0] + 0.1105, O[1], s * 0.012], [0, 0, s], 0.0038, true))),
  ];
}

// Cerchio scomponibile in lamiera: canale, disco bombato con cinque asole, dadi
function cerchione(c, l, stella) {
  const w = l * 0.36;
  const O = [c[0], c[1], 0];
  const canale = tornio(
    [
      [-w, 0.138],
      [-w - 0.003, 0.134],
      [-w + 0.001, 0.127],
      [-w + 0.012, 0.123],
      [-w * 0.3, 0.114],
      [w * 0.3, 0.114],
      [w - 0.012, 0.123],
      [w - 0.001, 0.127],
      [w + 0.003, 0.134],
      [w, 0.138],
    ],
    O,
    [0, 0, 1],
    42,
  );

  if (stella) {
    return [pezzo('cerchio', '#c9ccd0', [canale, stellaCinque(O)], 40)];
  }

  const disco = s =>
    tornio(
      [
        [s * w * 0.3, 0.1145],
        [s * (w * 0.3 + 0.004), 0.108],
        [s * (w * 0.3 + 0.013), 0.1],
        [s * (w * 0.3 + 0.0165), 0.088],
        [s * (w * 0.3 + 0.0165), 0.066],
        [s * (w * 0.3 + 0.011), 0.057],
        [s * (w * 0.3 + 0.004), 0.05],
        [s * (w * 0.3 + 0.004), 0.034],
      ],
      O,
      [0, 0, 1],
      42,
    );
  const asole = [1, -1].flatMap(s =>
    girata(
      10,
      O,
      rilievo(
        rettangolo(0.026, 0.0115, 0.0055, [0, 0], 2),
        s * w * 0.3,
        s * (w * 0.3 + 0.0172),
        (a, b, h) => [c[0] + a, c[1] + 0.0775 + b, h],
        0,
      ),
    ),
  );
  const orli = [1, -1].flatMap(s =>
    girata(
      10,
      O,
      tubo(
        [...rettangolo(0.028, 0.0135, 0.0066, [0, 0], 2), [0.014, 0.0001]]
          .slice(0, -1)
          .concat([rettangolo(0.028, 0.0135, 0.0066, [0, 0], 2)[0]])
          .map(([a, b]) => [c[0] + a, c[1] + 0.0775 + b, s * (w * 0.3 + 0.0166)]),
        0.0012,
        { lati: 3, chiuso: true },
      ),
    ),
  );
  return [
    pezzo('cerchio', '#c9ccd0', [canale, disco(1), disco(-1), orli], 40),
    pezzo('plastica (nero)', '#0c0d0e', asole, 30),
  ];
}

// Tamburo con alette, mozzo e dadi. lato: 1 a destra, -1 a sinistra
function tamburo(c, l, lato) {
  const w = l * 0.36 * 0.3;
  const O = [c[0], c[1], 0];
  const S = [0, 0, lato];
  const alette = passi(0, 1, 4).flatMap(k => [
    [w + 0.006 + k * 0.026, 0.0745],
    [w + 0.0085 + k * 0.026, 0.0745],
    [w + 0.0092 + k * 0.026, 0.069],
    [w + 0.0115 + k * 0.026, 0.069],
  ]);
  return [
    pezzo(
      'metallo (grigio fusione)',
      FUSIONE,
      [
        tornio([[w - 0.004, 0.03], [w - 0.004, 0.07], ...alette, [w + 0.038, 0.03]], O, S, 28),
        tornio(
          [
            [-w - 0.02, 0.0001],
            [-w - 0.02, 0.014],
            [-w - 0.014, 0.019],
            [-w - 0.004, 0.021],
            [-w, 0.034],
          ],
          O,
          S,
          24,
        ),
      ],
      32,
    ),
    pezzo(
      'metallo (acciaio)',
      ACCIAIO,
      [
        girata(5, O, vite([c[0], c[1] + 0.043, -lato * (w + 0.004)], [0, 0, -lato], 0.0062)),
        vite([c[0], c[1], -lato * (w + 0.02)], [0, 0, -lato], 0.0085),
      ],
      28,
    ),
  ];
}

// Piatto portaceppi fermo, sul lato del tamburo
const piattoFreno = (c, l, lato) => {
  const w = l * 0.36 * 0.3;
  return tornio(
    [
      [w + 0.036, 0.0755],
      [w + 0.0375, 0.0765],
      [w + 0.042, 0.075],
      [w + 0.0455, 0.062],
      [w + 0.0465, 0.04],
      [w + 0.053, 0.028],
      [w + 0.053, 0.0001],
    ],
    [c[0], c[1], 0],
    [0, 0, lato],
    28,
  );
};

// Manopola zigrinata, dalla quota z0 alla punta z1 (destra)
function manopola(x, y, z0, z1, r = 0.0165) {
  const n = 9;
  const P = [
    [0, r + 0.0075],
    [0.004, r + 0.0085],
    [0.007, r + 0.007],
    [0.0085, r],
  ];

  for (let i = 0; i < n; i++) {
    const a = 0.0095 + ((z1 - z0 - 0.022) * i) / n;
    const p = (z1 - z0 - 0.022) / n;
    P.push([a, r], [a + p * 0.25, r + 0.0014], [a + p * 0.7, r + 0.0014], [a + p * 0.95, r]);
  }

  P.push(
    [z1 - z0 - 0.011, r],
    [z1 - z0 - 0.0095, r + 0.0032],
    [z1 - z0 - 0.003, r + 0.0032],
    [z1 - z0, r - 0.002],
    [z1 - z0 + 0.0008, 0.0001],
  );
  return tornio(P, [x, y, z0], [0, 0, 1], 14);
}

// Leva di freno o frizione a destra: parte dal nasello e segue la manopola
function leva(x, y, z0, z1) {
  const P = percorso(
    [
      [x + 0.03, y - 0.004, z0 - 0.02],
      [x + 0.052, y - 0.006, z0 + 0.012],
      [x + 0.062, y - 0.007, z0 + 0.05],
      [x + 0.055, y - 0.007, z0 + 0.09],
      [x + 0.05, y - 0.006, z1 - 0.004],
      [x + 0.053, y - 0.006, z1 + 0.012],
    ],
    16,
  );
  return unisci(
    tubo(P, t => mix(0.0078, 0.0052, t), { lati: 7, schiaccia: 0.62 }),
    tornio(
      passi(0, 180, 6).map(g => [
        -Math.cos(g * F.GRADI) * 0.0088,
        Math.max(0.0001, Math.sin(g * F.GRADI) * 0.0088),
      ]),
      P.at(-1),
      [0.1, 0, 1],
      10,
    ),
  );
}

const nasello = (x, y, z0) =>
  unisci(
    rilievo(
      [
        [-0.006, -0.012],
        [0.02, -0.013],
        [0.042, -0.009],
        [0.046, 0],
        [0.042, 0.008],
        [0.02, 0.012],
        [-0.006, 0.012],
      ],
      z0 - 0.03,
      z0 - 0.002,
      (a, b, h) => [x + a, y - 0.003 + b, h],
      0.003,
    ),
    vite([x + 0.032, y + 0.0075, z0 - 0.014], [0, 1, 0], 0.0045, true),
  );

// Feritoia stampata nella lamiera: una palpebra in rilievo con la bocca scura.
// p: centro, n: verso fuori, d: verso della lunghezza
function feritoia(p, n, d, lunga, alta, fuori = 0.0085) {
  n = unita(n);
  d = unita(piu(d, n, -(d[0] * n[0] + d[1] * n[1] + d[2] * n[2])));
  const su = croce(n, d);
  const verso = su[1] < 0 ? -1 : 1;
  const punto = (a, b, h) => piu(piu(piu(p, d, a), su, b * verso), n, h);
  const U = passi(-1, 1, 10);
  const V = passi(0, 1, 4);
  // palpebra: alta sul bordo di sotto, sfuma verso sopra e ai lati
  const lato = u => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.4)), 0.6);
  const palpebra = rete(
    U.map(u =>
      V.map(v =>
        punto(
          (u * lunga) / 2,
          -alta / 2 + v * alta * mix(0.35, 1, lato(u)),
          fuori * lato(u) * Math.cos((v * Math.PI) / 2) - 0.0006,
        ),
      ),
    ),
  );
  const bocca = rete(
    U.map(u => [
      punto((u * lunga) / 2, -alta / 2 + 0.0008, -0.001),
      punto((u * lunga) / 2, -alta / 2 + 0.0008, fuori * lato(u) - 0.0012),
    ]),
  );
  return { palpebra, bocca };
}

// Faro tondo: cornice, parabola e vetro. a: verso in cui guarda
function faro(c, dir, R) {
  const d = unita(dir);
  const righe = passi(-0.82, 0.82, 7).map(k => {
    const m = Math.sqrt(1 - k * k) * R * 0.86;
    const lato = unita(croce(d, [0, 1, 0]));
    const su = croce(lato, d);
    return tubo(
      passi(-1, 1, 6).map(s =>
        piu(
          piu(piu(c, lato, k * R * 0.86), su, s * m),
          d,
          0.012 + 0.011 * Math.sqrt(Math.max(0, 1 - (k * k + s * s * (1 - k * k)))),
        ),
      ),
      0.0009,
      { lati: 4 },
    );
  });
  return [
    pezzo(
      'metallo (cromo)',
      CROMO,
      tornio(
        [
          [-0.02, R * 0.98],
          [-0.004, R * 1.05],
          [0.006, R * 1.09],
          [0.013, R * 1.08],
          [0.0175, R * 1.02],
          [0.0165, R * 0.96],
          [0.01, R * 0.92],
        ],
        c,
        d,
        48,
      ),
      40,
    ),
    pezzo(
      'metallo (parabola)',
      '#f4f6f8',
      tornio(
        [
          [0.01, R * 0.93],
          [-0.006, R * 0.84],
          [-0.02, R * 0.62],
          [-0.03, R * 0.3],
          [-0.032, 0.0001],
        ],
        c,
        d,
        36,
      ),
      60,
    ),
    pezzo(
      'luce (lampada)',
      '#fff3cf',
      tornio(
        [
          [-0.03, 0.009],
          [-0.012, 0.0095],
          [-0.005, 0.007],
          [-0.002, 0.0001],
        ],
        c,
        d,
        14,
      ),
      50,
    ),
    pezzo('metallo (righe del vetro)', '#dfe6ea', righe, 60),
    pezzo(
      'cristallo',
      '#dceaf2',
      tornio(
        [
          [0.0115, R * 0.95],
          [0.0185, R * 0.8],
          [0.0235, R * 0.5],
          [0.0255, R * 0.2],
          [0.0258, 0.0001],
        ],
        c,
        d,
        36,
      ),
      60,
    ),
  ];
}

// Disco piatto con la mappa presa dal disegno del gioco (tachimetro o targa)
function quadrante(c, dir, R, dritto) {
  const d = unita(dir);
  const lato = unita(croce(dritto, d));
  const su = croce(d, lato);
  const n = 32;
  const P = [c];
  const u = [[362 / 512, 64 / 256]];

  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI;
    P.push(piu(piu(c, lato, Math.cos(a) * R), su, Math.sin(a) * R));
    u.push([(362 + Math.cos(a) * 55) / 512, (64 - Math.sin(a) * 55) / 256]);
  }

  return { p: P, u, t: passi(1, n, n - 1).map(i => [0, i, i + 1]) };
}

// Ammortizzatore con molla tra a e b
function ammortizzatore(a, b, R = 0.021, giri = 8, filo = 0.0032) {
  const d = unita(meno(b, a));
  const l = Math.hypot(...meno(b, a));
  const su = k => piu(a, d, l * k);
  return {
    molla: molla(su(0.2), su(0.86), R, filo, giri, 5),
    corpo: unisci(
      asta(su(0.04), su(0.52), R * 0.62, 16),
      tornio(
        [
          [0, R * 0.5],
          [0.002, R * 1.22],
          [0.006, R * 1.22],
          [0.009, R * 0.6],
        ],
        su(0.17),
        d,
        20,
      ),
      tornio(
        [
          [-0.012, R * 0.55],
          [-0.002, R * 1.25],
          [0.004, R * 1.25],
          [0.007, R * 0.4],
        ],
        su(0.88),
        d,
        20,
      ),
    ),
    stelo: asta(su(0.5), su(0.98), R * 0.34, 12),
  };
}

const occhiello = (c, r, l) =>
  tornio(
    [
      [-l / 2, r * 0.5],
      [-l / 2, r],
      [l / 2, r],
      [l / 2, r * 0.5],
    ],
    c,
    [0, 0, 1],
    18,
  );

// Marmitta di serie della Largeframe: padella schiacciata sotto la pedana, davanti alla ruota, con
// il codino che esce a sinistra. r: mezza altezza
function padella({ r = 0.036, dx = 0.018, col = '#1d1e21', r0 = 0.0135, coda = '#1d1e21' }) {
  const [y, z] = [0.192 - r, -0.03];
  const misura = F.curva([
    // x, quanto è alta e larga
    [0.318, 0.25],
    [0.322, 0.62],
    [0.335, 0.86],
    [0.37, 1],
    [0.45, 1],
    [0.52, 0.8],
    [0.565, 0.5],
    [0.578, 0.2],
  ]);
  const anello = (x, k = 1) =>
    passi(0, 360, 24)
      .slice(0, -1)
      .map(g => {
        const [c, s] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
        const m = misura(x) * k;
        return [
          x,
          y + r * (1 - misura(x)) * 0.5 + Math.sign(s) * Math.abs(s) ** 0.8 * r * m,
          z + Math.sign(c) * Math.abs(c) ** 0.7 * r * 1.95 * m,
        ];
      });
  const X = [0.318, 0.322, 0.335, 0.37, 0.41, 0.45, 0.485, 0.52, 0.545, 0.565, 0.578];
  const fascetta = x => tubo([...anello(x), anello(x)[0]], 0.0028, { lati: 4, chiuso: true });
  const codino = F.percorso(
    [
      [0.35, y - 0.002, -0.066],
      [0.31, y - 0.004, -0.082],
      [0.262, y - 0.008, -0.102],
      [0.205, y - 0.012, -0.12],
    ],
    12,
  );
  return [
    pezzo(
      `metallo (padella ${col})`,
      col,
      [
        tubo(
          F.percorso(
            [
              [0.352 + dx, 0.325, 0],
              [0.395 + dx, 0.27, -0.02],
              [0.41 + dx, 0.215, -0.03],
              [0.425 + dx, y, z],
            ],
            16,
          ),
          r0,
          { lati: 12 },
        ),
        F.botte(X.map(x => anello(x))),
        fascetta(0.37),
        fascetta(0.485),
      ],
      46,
    ),
    pezzo(
      `metallo (codino ${coda})`,
      coda,
      [
        tubo(codino, 0.0125, { lati: 12, tappi: false }),
        tubo(codino.slice(-6), 0.0155, { lati: 12, tappi: false }),
      ],
      46,
    ),
    pezzo(
      'plastica (nero)',
      '#08090a',
      tornio(
        [
          [-0.003, 0.0154],
          [-0.003, 0.0001],
        ],
        codino.at(-1),
        [-0.87, -0.05, -0.36],
        12,
      ),
      40,
    ),
    pezzo('metallo (staffa)', FUSIONE, asta([0.4, 0.19, 0.03], [0.36, 0.235, 0.03], 0.0065, 8), 40),
  ];
}

// Scritta cromata in corsivo. dove(a, b): punto sulla superficie; a lungo la riga, b in alto
const corsivo = (dove, r = 0.0019) =>
  [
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
  ].map(L =>
    tubo(
      F.percorso(L, 6 * L.length).map(([a, b]) => dove(a, b)),
      r,
      { lati: 4 },
    ),
  );

module.exports = {
  NERO,
  ANTRACITE,
  CROMO,
  ALLUMINIO,
  FUSIONE,
  ACCIAIO,
  pezzo,
  girata,
  gomma,
  cerchione,
  tamburo,
  piattoFreno,
  manopola,
  leva,
  nasello,
  feritoia,
  faro,
  quadrante,
  ammortizzatore,
  occhiello,
  padella,
  corsivo,
};
