// Officina del gioco, costruita da zero: scrive parts/Garage.
// Uso: node strumenti/garage.js. Chi ritocca un pezzo con Blender non deve più lanciarlo.
// Misure in metri, y in alto. Lo scooter sta al centro, le pareti a 6,6 metri.
const F = require('./forme.js');

const { mix, passi, unisci } = F;
const PARETE = 6.6;
const ALTO = 4.2;

// ---- attrezzi del mestiere
// scatola a spigoli vivi: centro e misure
function dado([x, y, z], [lx, ly, lz]) {
  const p = [];
  const t = [];

  for (const [a, b, c] of [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
  ]) {
    for (const s of [-1, 1]) {
      const da = p.length;

      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const q = [0, 0, 0];
        q[a] = u;
        q[b] = v;
        q[c] = s;
        p.push([x + (q[0] * lx) / 2, y + (q[1] * ly) / 2, z + (q[2] * lz) / 2]);
      }

      t.push(
        ...(s > 0
          ? [
              [da, da + 1, da + 2],
              [da, da + 2, da + 3],
            ]
          : [
              [da, da + 2, da + 1],
              [da, da + 3, da + 2],
            ]),
      );
    }
  }

  return { p, t, u: null };
}

// Quello che sta contro una parete si disegna come se fosse quella di fondo, con la stanza verso +z
// e il muro a z = 0; qui va al suo posto
const contro = (f, lato) =>
  F.ruota(
    F.trasla(unisci(f), [0, 0, -PARETE]),
    1,
    { fondo: 0, destra: -90, davanti: 180, sinistra: 90 }[lato],
  );

const LUCIDO = [0.05, 0.32];
const LAMIERA = [0.35, 0.42];
const ACCIAIO = [0.9, 0.3];
const OPACO = [0, 0.8];

const verniciato = (nome, colore, forma, extra) => ({
  nome,
  colore,
  forma,
  aspetto: LUCIDO,
  ...extra,
});
const lamiera = (nome, colore, forma) => ({ nome, colore, forma, aspetto: LAMIERA });
const acciaio = (nome, forma, colore = '#c9cdd1') => ({ nome, colore, forma, aspetto: ACCIAIO });
const opaco = (nome, colore, forma, extra) => ({ nome, colore, forma, aspetto: OPACO, ...extra });

const mettiContro = (lato, parti) =>
  parti.map(p => ({ ...p, forma: contro(unisci(p.forma), lato) }));

// ---- stanza
const lastra = (x0, y0, x1, y1, z = 0) => ({
  p: [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ],
  t: [
    [0, 1, 2],
    [0, 2, 3],
  ],
  u: null,
});

const LATI = ['fondo', 'destra', 'davanti', 'sinistra'];
const PORTA = 1.9; // mezza larghezza della saracinesca
const PORTA_ALTA = 3.05;

// parete a strisce: zoccolo, fascia scura lavabile, riga rossa, intonaco
const strisce = [
  ['muro (scuro)', '#78838b', 0, 1.28],
  ['muro (riga)', '#c8231a', 1.28, 1.37],
  ['muro (chiaro)', '#ffffff', 1.37, ALTO],
];

function pareti() {
  return [
    ...strisce.map(([nome, colore, y0, y1]) => ({
      nome,
      colore,
      forma: LATI.map(l =>
        contro(
          l === 'davanti'
            ? unisci(
                lastra(-PARETE, y0, -PORTA, y1),
                lastra(PORTA, y0, PARETE, y1),
                y1 > PORTA_ALTA ? lastra(-PORTA, PORTA_ALTA, PORTA, y1) : [],
              )
            : lastra(-PARETE, y0, PARETE, y1),
          l,
        ),
      ),
    })),
    opaco(
      'Zoccolo',
      '#3a4046',
      LATI.map(l =>
        contro(
          l === 'davanti'
            ? [-1, 1].map(s =>
                dado([(s * (PARETE + PORTA)) / 2, 0.05, 0.012], [PARETE - PORTA, 0.1, 0.024]),
              )
            : dado([0, 0.05, 0.012], [PARETE * 2, 0.1, 0.024]),
          l,
        ),
      ).map(f => unisci(f)),
    ),
  ];
}

function soffitto() {
  const travi = [-4.4, -1.5, 1.5, 4.4].flatMap(x => [
    dado([x, ALTO - 0.02, 0], [0.2, 0.03, PARETE * 2]),
    dado([x, ALTO - 0.14, 0], [0.03, 0.24, PARETE * 2]),
    dado([x, ALTO - 0.27, 0], [0.2, 0.03, PARETE * 2]),
  ]);
  const plafoni = [];
  const tubi = [];

  for (const x of [-2.9, 0, 2.9]) {
    for (const z of [-2.6, 2.6]) {
      plafoni.push(dado([x, 3.62, z], [0.3, 0.05, 2.5]));
      plafoni.push(...[-0.9, 0.9].map(k => F.asta([x, 3.64, z + k], [x, ALTO, z + k], 0.006, 4)));
      tubi.push(
        ...[-0.075, 0.075].map(k =>
          F.asta([x + k, 3.575, z - 1.2], [x + k, 3.575, z + 1.2], 0.018, 6),
        ),
      );
    }
  }

  return [
    opaco('Soffitto', '#a9adae', {
      p: [
        [-PARETE, ALTO, -PARETE],
        [PARETE, ALTO, -PARETE],
        [PARETE, ALTO, PARETE],
        [-PARETE, ALTO, PARETE],
      ],
      t: [
        [0, 1, 2],
        [0, 2, 3],
      ],
      u: null,
    }),
    lamiera('Travi', '#5b6268', travi),
    lamiera('Plafoniere', '#e9ebec', plafoni),
    { nome: 'Neon', colore: '#ffffff', luce: '#ffffff', forma: tubi, aspetto: [0, 0.4] },
  ];
}

function pavimento() {
  const L = 7;
  return [
    {
      nome: 'pavimento',
      colore: '#c3c6c8',
      forma: {
        p: [
          [-L, 0, -L],
          [-L, 0, L],
          [L, 0, L],
          [L, 0, -L],
        ],
        t: [
          [0, 1, 2],
          [0, 2, 3],
        ],
        u: null,
      },
    },
  ];
}

const steso = (x0, z0, x1, z1, y) => ({
  p: [
    [x0, y, z0],
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
  ],
  t: [
    [0, 1, 2],
    [0, 2, 3],
  ],
  u: null,
});

// righe della piazzola, con i giunti del cemento
function righe() {
  const r = 0.035;
  const [X, Z] = [2.3, 1.75];
  return [
    {
      nome: 'pavimento (giallo)',
      colore: '#ffc21a',
      forma: [
        steso(-X - r, -Z - r, X + r, -Z + r, 0.003),
        steso(-X - r, Z - r, X + r, Z + r, 0.003),
        steso(-X - r, -Z + r, -X + r, Z - r, 0.003),
        steso(X - r, -Z + r, X + r, Z - r, 0.003),
      ],
    },
    {
      nome: 'pavimento (giunti)',
      colore: '#4b4d4f',
      forma: [-3.3, 3.3].flatMap(v => [
        steso(v - 0.006, -7, v + 0.006, 7, 0.002),
        steso(-7, v - 0.006, 7, v + 0.006, 0.002),
      ]),
    },
  ];
}

function tappeto() {
  const piano = (l, h, y0, y1, r) =>
    F.rilievo(F.rettangolo(l, h, r, [0, 0], 5), y0, y1, (a, b, y) => [a, y, -b], 0.003, false);
  return [
    {
      nome: 'Tappeto (bordo)',
      colore: '#c7231b',
      forma: piano(2.5, 1.36, 0, 0.008, 0.09),
      aspetto: [0, 0.75],
    },
    {
      nome: 'Tappeto',
      colore: '#3a3d42',
      forma: piano(2.4, 1.26, 0, 0.011, 0.06),
      aspetto: [0, 0.82],
    },
  ];
}

// ---- banco da lavoro lungo la parete di fondo
const chiave = (x, y, l, k = 1) => {
  const r = 0.017 * k;
  const testa = passi(60, 480, 12).map(a => [
    Math.cos(a * F.GRADI) * r,
    l / 2 + Math.sin(a * F.GRADI) * r,
  ]);
  const w = 0.0065 * k;
  return F.rilievo(
    [
      [-w, -l / 2 + r * 0.8],
      ...passi(200, 340, 6).map(a => [
        Math.cos(a * F.GRADI) * r,
        -l / 2 + Math.sin(a * F.GRADI) * r,
      ]),
      [w, -l / 2 + r * 0.8],
      ...testa.filter(([a, b]) => b > l / 2 - r * 0.75),
      [-w, l / 2 - r * 0.8],
    ],
    0.034,
    0.042,
    (a, b, h) => [x + a, y + b, h],
    0.001,
    false,
  );
};

function banco() {
  const [L, P, H] = [3.2, 0.72, 0.9];
  const gambe = [-1, 0, 1].flatMap(s =>
    [0.08, P - 0.06].map(z =>
      dado([s * (L / 2 - 0.08), (H - 0.06) / 2, z], [0.07, H - 0.06, 0.07]),
    ),
  );
  const cassetti = [0, 1, 2].map(i =>
    F.scatola([1.06, 0.72 - i * 0.2, P - 0.04], [0.78, 0.18, 0.04], 0.008),
  );
  const maniglie = [0, 1, 2].map(i =>
    F.tubo(
      F.percorso(
        [
          [0.93, 0.74 - i * 0.2, P - 0.02],
          [0.95, 0.74 - i * 0.2, P + 0.02],
          [1.17, 0.74 - i * 0.2, P + 0.02],
          [1.19, 0.74 - i * 0.2, P - 0.02],
        ],
        8,
      ),
      0.005,
      { lati: 5 },
    ),
  );
  // morsa
  const morsa = [
    F.tornio(
      [
        [0, 0.075],
        [0.03, 0.07],
        [0.05, 0.045],
      ],
      [-1.1, H, P - 0.2],
      [0, 1, 0],
      18,
    ),
    F.scatola([-1.1, H + 0.1, P - 0.24], [0.13, 0.11, 0.14], 0.012),
    F.scatola([-1.1, H + 0.12, P - 0.07], [0.14, 0.09, 0.05], 0.01),
  ];
  const vitone = [
    F.asta([-1.1, H + 0.09, P - 0.2], [-1.1, H + 0.09, P + 0.06], 0.014, 10),
    F.asta([-1.2, H + 0.09, P + 0.05], [-1.0, H + 0.09, P + 0.05], 0.006, 6),
    F.scatola([-1.1, H + 0.15, P - 0.155], [0.13, 0.035, 0.012], 0.003),
    F.scatola([-1.1, H + 0.15, P - 0.105], [0.13, 0.035, 0.012], 0.003),
  ];
  // pezzi in lavorazione: cilindro, testa, volano
  const alette = passi(0, 1, 7).flatMap((_, i) => [
    [i * 0.011, 0.052],
    [i * 0.011 + 0.004, 0.052],
    [i * 0.011 + 0.0041, 0.036],
    [i * 0.011 + 0.0109, 0.036],
  ]);
  const cilindro = F.tornio(
    [[0, 0.022], [0, 0.036], ...alette, [0.09, 0.036], [0.09, 0.022]],
    [0.05, H, 0.42],
    [0, 1, 0],
    24,
  );
  const volano = F.tornio(
    [
      [0, 0.0001],
      [0, 0.055],
      [0.03, 0.058],
      [0.034, 0.05],
      [0.02, 0.04],
      [0.02, 0.018],
      [0.038, 0.016],
      [0.038, 0.0001],
    ],
    [0.27, H, 0.5],
    [0, 1, 0],
    26,
  );
  const flaconi = (x, z, r, h) =>
    F.tornio(
      [
        [0, r * 0.95],
        [0.01, r],
        [h * 0.72, r],
        [h * 0.86, r * 0.45],
        [h, r * 0.4],
        [h, 0.0001],
      ],
      [x, H, z],
      [0, 1, 0],
      16,
    );

  // pannello degli attrezzi
  const Y = 1.86;
  const fori = [];

  for (let i = -8; i <= 8; i++) {
    for (let j = -2; j <= 2; j++) {
      fori.push(dado([i * 0.17, Y + j * 0.16, 0.0305], [0.012, 0.012, 0.002]));
    }
  }

  const chiavi = passi(0, 9, 9).map(i =>
    chiave(-1.32 + i * 0.075, Y + 0.12 - i * 0.004, 0.29 - i * 0.017, 1.25 - i * 0.05),
  );
  const cacciaviti = passi(0, 5, 5).map(i => -0.42 + i * 0.075);
  const lame = cacciaviti.map((x, i) =>
    F.asta([x, Y + 0.12, 0.05], [x, Y - 0.03 - i * 0.012, 0.05], 0.0042, 6),
  );
  const manici = cacciaviti.map((x, i) =>
    F.tornio(
      [
        [0, 0.008],
        [0.008, 0.015],
        [0.07, 0.016],
        [0.1, 0.012],
        [0.105, 0.0001],
      ],
      [x, Y + 0.11, 0.05],
      [0, 1, 0],
      8,
    ),
  );
  const martelli = [0.18, 0.36].map((x, i) => ({
    testa: F.tubo(
      [
        [x - 0.06, Y + 0.17, 0.055],
        [x + 0.06, Y + 0.17, 0.055],
      ],
      k => (i ? 0.024 : mix(0.018, 0.012, k)),
      { lati: 10 },
    ),
    manico: F.asta([x, Y + 0.17, 0.055], [x, Y - 0.14, 0.055], 0.0115, 8, 0.0145),
  }));
  const pinze = [0.56, 0.7].map(x =>
    [-1, 1].map(s =>
      F.tubo(
        F.percorso(
          [
            [x - s * 0.004, Y + 0.2, 0.05],
            [x, Y + 0.12, 0.05],
            [x + s * 0.026, Y + 0.02, 0.05],
            [x + s * 0.02, Y - 0.08, 0.05],
          ],
          8,
        ),
        0.0085,
        { lati: 6 },
      ),
    ),
  );
  const cinghie = [0.95, 1.12, 1.28].map((x, i) =>
    F.tubo(
      F.percorso(
        passi(0, 330, 11).map(a => [
          x + Math.sin(a * F.GRADI) * 0.055,
          Y - 0.02 + Math.cos(a * F.GRADI) * (0.17 + i * 0.01),
          0.045,
        ]),
        26,
        true,
      ),
      0.009,
      { lati: 5, chiuso: true },
    ),
  );

  return mettiContro('fondo', [
    opaco('Piano di legno', '#9a6a3c', [dado([0, H - 0.03, P / 2], [L, 0.06, P])]),
    lamiera('Struttura del banco', '#2f3a44', [
      gambe,
      dado([0, 0.2, P / 2], [L - 0.1, 0.03, P - 0.08]),
      dado([1.06, 0.52, P / 2 - 0.03], [0.82, 0.64, P - 0.1]),
      dado([0, H - 0.09, P - 0.04], [L - 0.1, 0.06, 0.03]),
    ]),
    verniciato('Cassetti', '#c2241c', cassetti),
    acciaio('Acciaio', [
      maniglie,
      vitone,
      chiavi,
      lame,
      martelli.map(m => m.testa),
      cilindro,
      volano,
    ]),
    lamiera('Morsa', '#24508c', morsa),
    opaco('Pannello', '#39434b', dado([0, Y, 0.015], [3.0, 0.92, 0.03])),
    opaco('Fori', '#14181b', fori),
    verniciato('Manici rossi', '#d02a1c', [manici, pinze]),
    opaco(
      'Manici di legno',
      '#b98750',
      martelli.map(m => m.manico),
    ),
    opaco('Gomma', '#17181a', cinghie),
    verniciato('Flacone rosso', '#d8261b', [
      flaconi(-0.42, 0.24, 0.045, 0.24),
      flaconi(-0.3, 0.2, 0.045, 0.24),
    ]),
    verniciato('Flacone blu', '#1d4fa3', flaconi(-0.18, 0.25, 0.04, 0.2)),
    verniciato('Flacone giallo', '#e6b012', flaconi(0.72, 0.22, 0.05, 0.27)),
    opaco('Straccio', '#a53a2f', [
      F.gira(
        F.rete(
          passi(0, 1, 7).map(a =>
            passi(0, 1, 7).map(b => [
              0.42 + a * 0.24 + 0.012 * Math.sin(b * 9),
              H + 0.006 + 0.012 * Math.abs(Math.sin(a * 8 + b * 5)),
              0.52 + b * 0.17 + 0.014 * Math.sin(a * 7),
            ]),
          ),
        ),
      ),
    ]),
  ]);
}

// ---- gomme
const copertone = (c, asse, R = 0.21, s = 0.045) =>
  F.tornio(
    [
      [-s * 0.55, R * 0.58],
      [-s * 0.82, R * 0.62],
      [-s, R * 0.76],
      [-s * 0.98, R * 0.8],
      [-s * 0.86, R * 0.9],
      [-s * 0.55, R * 0.975],
      [0, R],
      [s * 0.55, R * 0.975],
      [s * 0.86, R * 0.9],
      [s * 0.98, R * 0.8],
      [s, R * 0.76],
      [s * 0.82, R * 0.62],
      [s * 0.55, R * 0.58],
    ],
    c,
    asse,
    26,
  );

function gomme() {
  // una fila appesa, una pila per terra
  const fila = passi(0, 6, 6).map(i =>
    copertone([-3.9 + i * 0.14, 2.35, 0.27], [1, 0.06 * ((i % 3) - 1), 0]),
  );
  const pila = passi(0, 4, 4).map(i =>
    copertone(
      [2.35 + 0.012 * ((i * 7) % 3), 0.047 + i * 0.092, 0.38 + 0.01 * ((i * 5) % 4)],
      [0, 1, 0],
    ),
  );
  return [
    {
      nome: 'Gomma nera',
      colore: '#1a1b1d',
      forma: [contro(fila, 'fondo'), contro(pila, 'fondo')],
      aspetto: [0, 0.86],
      angolo: 50,
    },
    acciaio('Reggigomme', [
      contro(
        [
          F.asta([-4.05, 2.225, 0.27], [-2.9, 2.225, 0.27], 0.014, 8),
          ...[-4.02, -2.93].flatMap(x => [
            F.asta([x, 2.225, 0.27], [x, 2.36, 0], 0.012, 6),
            F.asta([x, 2.225, 0.27], [x, 2.225, 0], 0.012, 6),
          ]),
        ],
        'fondo',
      ),
    ]),
  ];
}

// ---- carrello portattrezzi rosso
function cassettiera() {
  const [x, z] = [-0.2, 0.42];
  const [L, P] = [0.86, 0.5];
  const altezze = [0.09, 0.09, 0.09, 0.13, 0.19];
  let y = 0.9;
  const fronti = [];
  const maniglie = [];

  for (const h of altezze) {
    fronti.push(F.scatola([x, y - h / 2, z + P / 2], [L - 0.07, h - 0.012, 0.03], 0.006));
    maniglie.push(dado([x, y - 0.018, z + P / 2 + 0.021], [L - 0.16, 0.012, 0.014]));
    y -= h;
  }

  const ruote = [-1, 1].flatMap(a =>
    [-1, 1].map(b =>
      F.tornio(
        [
          [-0.018, 0.0001],
          [-0.018, 0.045],
          [-0.012, 0.052],
          [0.012, 0.052],
          [0.018, 0.045],
          [0.018, 0.0001],
        ],
        [x + a * (L / 2 - 0.08), 0.052, z + b * (P / 2 - 0.08)],
        [1, 0, 0],
        16,
      ),
    ),
  );
  return mettiContro('destra', [
    verniciato('Carrello', '#b81d17', [
      F.scatola([x, 0.555, z], [L, 0.79, P], 0.012),
      dado([x, 0.985, z - P / 2 + 0.01], [L, 0.07, 0.015]),
      ...[-1, 1].map(s => dado([x + s * (L / 2 - 0.008), 0.985, z], [0.015, 0.07, P])),
    ]),
    verniciato('Fronti', '#d3241c', fronti),
    acciaio('Cromo', [
      maniglie,
      F.tubo(
        F.percorso(
          [
            [x + L / 2, 0.8, z - 0.17],
            [x + L / 2 + 0.07, 0.83, z - 0.16],
            [x + L / 2 + 0.07, 0.83, z + 0.16],
            [x + L / 2, 0.8, z + 0.17],
          ],
          12,
        ),
        0.011,
        { lati: 8 },
      ),
      // bussole e cricchetto sul piano
      ...passi(0, 6, 6).map(i =>
        F.tornio(
          [
            [0, 0.011 + i * 0.0012],
            [0.028, 0.011 + i * 0.0012],
            [0.028, 0.007],
            [0.014, 0.0001],
          ],
          [x - 0.28 + i * 0.042, 0.955, z + 0.1],
          [0, 1, 0],
          10,
        ),
      ),
      F.asta([x + 0.08, 0.965, z + 0.12], [x + 0.3, 0.965, z + 0.02], 0.008, 8),
      F.tornio(
        [
          [-0.012, 0.0001],
          [-0.012, 0.02],
          [0.012, 0.02],
          [0.012, 0.0001],
        ],
        [x + 0.08, 0.965, z + 0.12],
        [0, 1, 0],
        14,
      ),
    ]),
    opaco('Tappetino', '#22262a', dado([x, 0.952, z], [L - 0.04, 0.004, P - 0.04])),
    { nome: 'Ruote', colore: '#1b1c1e', forma: ruote, aspetto: [0, 0.8] },
  ]);
}

// ---- scaffale con ricambi, a destra
function scaffale() {
  const [x0, L, P, H] = [2.3, 2.3, 0.5, 2.15];
  const ripiani = [0.12, 0.72, 1.32, 1.92];
  const montanti = [-1, 0, 1].flatMap(s =>
    [0.05, P].map(z => dado([x0 + s * (L / 2), H / 2, z], [0.045, H, 0.045])),
  );
  const scatola = (x, r, l, h, p) => dado([x0 + x, ripiani[r] + 0.015 + h / 2, 0.29], [l, h, p]);
  const nastro = (x, r, l, h, p) => [
    dado([x0 + x, ripiani[r] + 0.0155 + h / 2, 0.29], [0.05, h + 0.002, p + 0.003]),
  ];
  const cartoni = [
    [-0.82, 0, 0.5, 0.36, 0.4],
    [-0.25, 0, 0.42, 0.28, 0.38],
    [0.86, 0, 0.46, 0.42, 0.4],
    [-0.86, 1, 0.4, 0.3, 0.36],
    [0.4, 1, 0.5, 0.24, 0.38],
    [0.9, 2, 0.36, 0.34, 0.36],
    [-0.4, 3, 0.55, 0.3, 0.4],
    [0.35, 3, 0.4, 0.22, 0.36],
  ];
  // marmitta a espansione, con la sua pancia
  const pancia = F.curva([
    [0, 0.014],
    [0.2, 0.018],
    [0.42, 0.05],
    [0.6, 0.054],
    [0.8, 0.016],
    [0.84, 0.011],
    [1, 0.011],
  ]);
  const marmitta = (x, r) =>
    F.tubo(
      F.percorso(
        [
          [x0 + x - 0.34, ripiani[r] + 0.1, 0.2],
          [x0 + x - 0.22, ripiani[r] + 0.07, 0.26],
          [x0 + x, ripiani[r] + 0.07, 0.3],
          [x0 + x + 0.2, ripiani[r] + 0.075, 0.33],
          [x0 + x + 0.36, ripiani[r] + 0.09, 0.31],
        ],
        30,
      ),
      pancia,
      { lati: 14 },
    );
  const latte = (x, r, z) =>
    F.tornio(
      [
        [0, 0.05],
        [0.004, 0.054],
        [0.15, 0.054],
        [0.156, 0.05],
        [0.156, 0.0001],
      ],
      [x0 + x, ripiani[r] + 0.015, z],
      [0, 1, 0],
      16,
    );
  return mettiContro('destra', [
    lamiera('Scaffale', '#3b6ea8', montanti),
    lamiera(
      'Ripiani',
      '#aeb4b8',
      ripiani.map(y => dado([x0, y, P / 2 + 0.025], [L + 0.04, 0.03, P])),
    ),
    opaco(
      'Cartone',
      '#b58a58',
      cartoni.map(c => scatola(...c)),
    ),
    opaco(
      'Nastro',
      '#d9c39a',
      cartoni.flatMap(c => nastro(...c)),
    ),
    acciaio('Marmitte', [marmitta(-0.1, 1), marmitta(-0.55, 2)], '#b9b2a8'),
    verniciato('Latte rosse', '#c8261d', [
      latte(0.12, 2, 0.24),
      latte(0.25, 2, 0.24),
      latte(0.18, 2, 0.37),
    ]),
    verniciato('Latte gialle', '#e2b01e', [latte(0.44, 2, 0.24), latte(0.57, 2, 0.24)]),
    {
      nome: 'Gomme sullo scaffale',
      colore: '#1a1b1d',
      angolo: 50,
      aspetto: [0, 0.86],
      forma: [0.32, 0.47, 0.62].map(x => copertone([x0 + x, ripiani[0] + 0.227, 0.29], [1, 0, 0])),
    },
    // ventola e carter di scorta in cima
    acciaio('Ventola', [
      F.tornio(
        [
          [0, 0.0001],
          [0, 0.085],
          [0.012, 0.085],
          [0.012, 0.03],
          [0.045, 0.026],
          [0.045, 0.0001],
        ],
        [x0 + 0.86, ripiani[3] + 0.11, 0.24],
        [0, 0.25, 1],
        24,
      ),
      ...passi(0, 330, 11).map(a =>
        F.ruota(
          F.trasla(dado([0, 0, 0], [0.004, 0.05, 0.03]), [
            x0 + 0.86,
            ripiani[3] + 0.11 + 0.058,
            0.265,
          ]),
          2,
          a,
          [x0 + 0.86, ripiani[3] + 0.11, 0.26],
        ),
      ),
    ]),
  ]);
}

// ---- parete di sinistra: armadio, compressore, bidone, estintore e insegna
function armadio() {
  const x = -2.9;
  return mettiContro('sinistra', [
    lamiera('Armadio', '#4c5a63', [F.scatola([x, 0.98, 0.26], [1.1, 1.92, 0.5], 0.01)]),
    lamiera(
      'Ante',
      '#5d6e78',
      [-1, 1].map(s => F.scatola([x + s * 0.27, 0.98, 0.515], [0.52, 1.82, 0.02], 0.006)),
    ),
    opaco(
      'Feritoie',
      '#2a3238',
      [-1, 1].flatMap(s =>
        passi(0, 4, 4).map(i => dado([x + s * 0.27, 1.62 + i * 0.035, 0.527], [0.26, 0.01, 0.003])),
      ),
    ),
    acciaio(
      'Maniglie',
      [-1, 1].map(s => dado([x + s * 0.045, 1.0, 0.54], [0.016, 0.16, 0.026])),
    ),
    opaco(
      'Casco sull’armadio',
      '#e8e8e4',
      [
        F.gira(
          F.rete(
            passi(-35, 90, 8).map(la =>
              passi(0, 360, 20)
                .slice(0, -1)
                .map(lo => [
                  x + 0.18 + Math.cos(la * F.GRADI) * Math.cos(lo * F.GRADI) * 0.125,
                  2.02 + 0.06 + Math.sin(la * F.GRADI) * 0.13,
                  0.27 + Math.cos(la * F.GRADI) * Math.sin(lo * F.GRADI) * 0.15,
                ]),
            ),
            { chiusa: true },
          ),
        ),
      ],
      { aspetto: [0, 0.2] },
    ),
    opaco(
      'Visiera',
      '#14171a',
      [
        F.gira(
          F.rete(
            passi(-14, 24, 4).map(la =>
              passi(28, 152, 12).map(lo => [
                x + 0.18 + Math.cos(la * F.GRADI) * Math.cos(lo * F.GRADI) * 0.13,
                2.02 + 0.06 + Math.sin(la * F.GRADI) * 0.135,
                0.27 + Math.cos(la * F.GRADI) * Math.sin(lo * F.GRADI) * 0.156,
              ]),
            ),
          ),
        ),
      ],
      { aspetto: [0.2, 0.1] },
    ),
  ]);
}

function compressore() {
  const [x, z] = [2.6, 0.45];
  const ruota = s =>
    F.tornio(
      [
        [-0.025, 0.0001],
        [-0.025, 0.08],
        [-0.015, 0.095],
        [0.015, 0.095],
        [0.025, 0.08],
        [0.025, 0.0001],
      ],
      [x + 0.3, 0.095, z + s * 0.2],
      [0, 0, 1],
      18,
    );
  return mettiContro('sinistra', [
    verniciato('Serbatoio', '#c5281c', [
      F.tornio(
        [
          [-0.52, 0.0001],
          [-0.515, 0.06],
          [-0.49, 0.12],
          [-0.44, 0.158],
          [-0.4, 0.165],
          [0.4, 0.165],
          [0.44, 0.158],
          [0.49, 0.12],
          [0.515, 0.06],
          [0.52, 0.0001],
        ],
        [x, 0.34, z],
        [1, 0, 0],
        26,
      ),
    ]),
    opaco('Motore del compressore', '#25292c', [
      F.tornio(
        [
          [0, 0.0001],
          [0, 0.07],
          [0.01, 0.08],
          [0.22, 0.08],
          [0.23, 0.07],
          [0.23, 0.0001],
        ],
        [x - 0.32, 0.6, z],
        [1, 0, 0],
        20,
      ),
      dado([x, 0.512, z], [0.72, 0.02, 0.24]),
      ruota(-1),
      ruota(1),
      dado([x - 0.34, 0.1, z], [0.04, 0.2, 0.2]),
    ]),
    acciaio('Testa del compressore', [
      F.scatola([x + 0.16, 0.6, z], [0.13, 0.16, 0.13], 0.01),
      ...passi(0, 5, 5).map(i => dado([x + 0.16, 0.7 + i * 0.016, z], [0.15, 0.006, 0.15])),
      F.tubo(
        F.percorso(
          [
            [x + 0.23, 0.7, z],
            [x + 0.33, 0.68, z],
            [x + 0.36, 0.56, z + 0.02],
            [x + 0.33, 0.48, z + 0.03],
          ],
          14,
        ),
        0.009,
        { lati: 8 },
      ),
      F.asta([x - 0.5, 0.52, z - 0.17], [x - 0.5, 0.86, z - 0.17], 0.011, 6),
      F.asta([x - 0.5, 0.52, z + 0.17], [x - 0.5, 0.86, z + 0.17], 0.011, 6),
      F.asta([x - 0.5, 0.86, z - 0.17], [x - 0.5, 0.86, z + 0.17], 0.011, 6),
    ]),
    opaco('Tubo dell’aria', '#d8a31c', [
      ...passi(0, 3, 3).map(i =>
        F.tubo(
          F.percorso(
            passi(0, 330, 11).map(a => [
              x - 0.95 + Math.cos(a * F.GRADI) * (0.17 + i * 0.012),
              1.62 + Math.sin(a * F.GRADI) * (0.17 + i * 0.012),
              0.06 + i * 0.022,
            ]),
            24,
            true,
          ),
          0.009,
          { lati: 5, chiuso: true },
        ),
      ),
    ]),
  ]);
}

function bidoni() {
  const fusto = (x, z) =>
    F.tornio(
      [
        [0, 0.0001],
        [0, 0.27],
        [0.012, 0.288],
        [0.024, 0.28],
        [0.27, 0.28],
        [0.285, 0.29],
        [0.3, 0.28],
        [0.56, 0.28],
        [0.575, 0.29],
        [0.59, 0.28],
        [0.85, 0.28],
        [0.862, 0.288],
        [0.875, 0.285],
        [0.875, 0.27],
        [0.858, 0.268],
        [0.858, 0.0001],
      ],
      [x, 0, z],
      [0, 1, 0],
      32,
    );
  const x = 5.55;
  return [
    ...mettiContro('fondo', [
      lamiera('Fusto blu', '#1c4e96', fusto(x, 0.42)),
      acciaio('Tappi', [
        F.tornio(
          [
            [0, 0.03],
            [0.014, 0.03],
            [0.016, 0.026],
            [0.016, 0.0001],
          ],
          [x + 0.13, 0.858, 0.5],
          [0, 1, 0],
          12,
        ),
        F.asta([x - 0.1, 0.85, 0.36], [x - 0.1, 1.2, 0.36], 0.016, 10),
        F.tubo(
          F.percorso(
            [
              [x - 0.1, 1.2, 0.36],
              [x - 0.06, 1.25, 0.38],
              [x + 0.08, 1.2, 0.46],
              [x + 0.12, 1.08, 0.48],
            ],
            12,
          ),
          0.012,
          { lati: 8 },
        ),
      ]),
    ]),
    ...mettiContro('sinistra', [
      verniciato('Estintore', '#d11f16', [
        F.tornio(
          [
            [0, 0.0001],
            [0, 0.07],
            [0.01, 0.076],
            [0.4, 0.076],
            [0.44, 0.06],
            [0.46, 0.03],
            [0.5, 0.026],
            [0.5, 0.0001],
          ],
          [0.95, 0.78, 0.11],
          [0, 1, 0],
          22,
        ),
      ]),
      opaco('Manichetta', '#17191b', [
        F.scatola([0.95, 1.31, 0.13], [0.03, 0.05, 0.12], 0.006),
        F.tubo(
          F.percorso(
            [
              [0.95, 1.29, 0.16],
              [1.04, 1.24, 0.19],
              [1.06, 1.05, 0.18],
              [1.045, 0.88, 0.17],
            ],
            14,
          ),
          0.011,
          { lati: 7 },
        ),
        dado([0.95, 1.02, 0.02], [0.05, 0.3, 0.03]),
      ]),
      opaco('Cartello', '#f2f2ee', dado([0.95, 1.72, 0.008], [0.24, 0.24, 0.012])),
      verniciato('Cartello (rosso)', '#d11f16', [dado([0.95, 1.72, 0.0145], [0.2, 0.2, 0.004])]),
    ]),
  ];
}

function insegna() {
  const [L, H, Y] = [3.3, 0.66, 2.24];
  const f = lastra(-L / 2, Y - H / 2, L / 2, Y + H / 2, 0.071);
  f.u = [
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
  ];
  return [
    { nome: 'insegna', forma: contro(f, 'sinistra') },
    ...mettiContro('sinistra', [
      lamiera('Cornice', '#25292d', [dado([0, Y, 0.034], [L + 0.08, H + 0.08, 0.066])]),
    ]),
  ];
}

// ---- saracinesca e finestre
function saracinesca() {
  const N = 38;
  const doghe = [];

  for (let i = 0; i < N; i++) {
    const y = (i * PORTA_ALTA) / N;
    const h = PORTA_ALTA / N;
    doghe.push(
      ...[
        [0, 0],
        [0.12, 0.012],
        [0.5, 0.02],
        [0.88, 0.012],
      ].map(([a, z]) => [y + a * h, z]),
    );
  }

  doghe.push([PORTA_ALTA, 0]);
  return mettiContro('davanti', [
    lamiera(
      'Saracinesca',
      '#aab1b5',
      F.gira(F.rete(doghe.map(([y, z]) => [-PORTA, PORTA].map(x => [x, y, z - 0.07])))),
    ),
    lamiera('Guide', '#4a5359', [
      ...[-1, 1].map(s => dado([s * (PORTA + 0.03), PORTA_ALTA / 2, 0], [0.1, PORTA_ALTA, 0.16])),
      dado([0, PORTA_ALTA + 0.12, 0.06], [PORTA * 2 + 0.2, 0.3, 0.3]),
      dado([0, 0.05, -0.04], [PORTA * 2, 0.1, 0.05]),
    ]),
    opaco(
      'Strisce',
      '#e8b51d',
      [-1, 1].flatMap(s =>
        passi(0, 7, 7).map(i =>
          dado([s * (PORTA + 0.03), 0.14 + i * 0.28, 0.0815], [0.101, 0.14, 0.002]),
        ),
      ),
    ),
  ]);
}

function finestre() {
  const vetri = [];
  const telai = [];

  for (const [lato, X] of [
    ['fondo', [-1.6, 1.6, 4.4]],
    ['destra', [-2.6, 1.4]],
  ]) {
    for (const x of X) {
      const [l, h, y] = [1.7, 0.78, 3.2];
      vetri.push(contro(lastra(x - l / 2, y - h / 2, x + l / 2, y + h / 2, 0.012), lato));
      telai.push(
        contro(
          [
            ...[-1, 1].map(s => dado([x, y + (s * h) / 2, 0.025], [l + 0.08, 0.05, 0.05])),
            ...[-1, 0, 1].map(s => dado([x + (s * l) / 2, y, 0.025], [0.05, h, 0.048])),
            dado([x, y - h / 2 - 0.045, 0.06], [l + 0.2, 0.03, 0.12]),
          ],
          lato,
        ),
      );
    }
  }

  return [
    {
      nome: 'Vetro luminoso',
      colore: '#101316',
      luce: '#c3dcf0',
      forma: vetri,
      aspetto: [0, 0.15],
    },
    lamiera('Telai', '#3f474d', telai),
  ];
}

// tubi della corrente, prese e quadro
function impianto() {
  const Y = 1.3;
  return [
    lamiera('Canaline', '#b9bec1', [
      contro(
        [
          F.asta([-6.3, 2.62, 0.03], [6.3, 2.62, 0.03], 0.0125, 6),
          ...[-1.75, 1.75, 4.6].map(x => F.asta([x, 2.62, 0.03], [x, Y, 0.03], 0.0125, 6)),
        ],
        'fondo',
      ),
      contro(
        [
          F.asta([-6.3, 2.62, 0.03], [6.3, 2.62, 0.03], 0.0125, 6),
          F.asta([0.7, 2.62, 0.03], [0.7, Y, 0.03], 0.0125, 6),
        ],
        'destra',
      ),
    ]),
    opaco('Prese', '#e3e5e4', [
      ...[-1.75, 1.75, 4.6].map(x =>
        contro([F.scatola([x, Y - 0.04, 0.03], [0.11, 0.11, 0.05], 0.01)], 'fondo'),
      ),
      contro([F.scatola([0.7, Y - 0.05, 0.05], [0.34, 0.46, 0.09], 0.012)], 'destra'),
    ]),
    opaco('Interruttori', '#23282c', [
      contro([dado([0.7, Y + 0.02, 0.097], [0.26, 0.07, 0.006])], 'destra'),
    ]),
  ];
}

// sgabello da meccanico, basso, su ruote
function sgabello() {
  const [x, z] = [-2.75, -2.35];
  return [
    {
      nome: 'Seduta',
      colore: '#1c1d20',
      aspetto: [0, 0.55],
      angolo: 50,
      forma: F.tornio(
        [
          [0, 0.0001],
          [0, 0.15],
          [0.012, 0.172],
          [0.045, 0.178],
          [0.066, 0.165],
          [0.074, 0.12],
          [0.07, 0.0001],
        ],
        [x, 0.4, z],
        [0, 1, 0],
        26,
      ),
    },
    acciaio('Gambo', [
      F.asta([x, 0.1, z], [x, 0.4, z], 0.02, 12),
      ...passi(0, 288, 4).map(a =>
        F.asta(
          [x, 0.12, z],
          [x + Math.cos(a * F.GRADI) * 0.24, 0.07, z + Math.sin(a * F.GRADI) * 0.24],
          0.013,
          8,
        ),
      ),
    ]),
    opaco(
      'Rotelle',
      '#17181a',
      passi(0, 288, 4).map(a =>
        F.tornio(
          [
            [-0.012, 0.0001],
            [-0.012, 0.027],
            [0.012, 0.027],
            [0.012, 0.0001],
          ],
          [x + Math.cos(a * F.GRADI) * 0.24, 0.028, z + Math.sin(a * F.GRADI) * 0.24],
          [-Math.sin(a * F.GRADI), 0, Math.cos(a * F.GRADI)],
          12,
        ),
      ),
    ),
  ];
}

const PEZZI = {
  'pavimento': pavimento(),
  'righe-gialle': righe(),
  'tappeto': tappeto(),
  'pareti': pareti(),
  'soffitto': soffitto(),
  'finestre': finestre(),
  'impianto': impianto(),
  'saracinesca': saracinesca(),
  'insegna': insegna(),
  'banco': banco(),
  'gomme': gomme(),
  'cassettiera': cassettiera(),
  'scaffale': scaffale(),
  'armadio': armadio(),
  'compressore': compressore(),
  'bidoni': bidoni(),
  'sgabello': sgabello(),
};

module.exports = { PEZZI };

if (require.main === module) {
  F.salva('Garage', PEZZI, ['cavalletto']);
}
