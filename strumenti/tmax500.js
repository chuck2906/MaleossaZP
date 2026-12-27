// Disegna la carrozzeria del TMAX 500 del 2001 e la scrive in parts/YamahaTMAX500.
//   node strumenti/tmax500.js
// Le linee sono lette dalla vista laterale e riportate in metri sul passo di 1,575: x in avanti
// dal perno della ruota dietro, y da terra, z a destra. Ruote, freni, manubrio, forcella e turbo
// restano i file che ci sono già.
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
  unisci,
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
  cerchio,
  vite,
} = F;
const { pezzo, NERO, ANTRACITE, ACCIAIO } = M;

const V1 = '#f0cd00';
const V2 = '#a0a4a9';
const V3 = '#1b1c1f';
const GRIGIO = '#444342'; // plastica grezza di tunnel e retroscudo
const ARGENTO = '#c4c8cc';
const WB = 1.575;
const PERNO = [0.512, 0.343]; // perno del forcellone, sotto il coperchio tondo

// ---------- strumenti di questo file

// Curva morbida che passa per tutti i punti, con n passi per ogni tratto
function lungo(P, n) {
  const G = [];

  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];

    for (let k = 0; k < n; k++) {
      const t = k / n;
      G.push(
        b.map((_, j) => {
          const [m0, m1] = [(c[j] - a[j]) * 0.42, (d[j] - b[j]) * 0.42];
          return (
            b[j] * (1 + 2 * t) * (1 - t) ** 2 +
            m0 * t * (1 - t) ** 2 +
            c[j] * t * t * (3 - 2 * t) +
            m1 * t * t * (t - 1)
          );
        }),
      );
    }
  }

  return [...G, P.at(-1)];
}

const normale = (dove, a, b) => {
  const e = 0.002;
  const n = croce(meno(dove(a + e, b), dove(a - e, b)), meno(dove(a, b + e), dove(a, b - e)));
  return unita(n);
};

// Pannello di carrozzeria steso su una superficie. righe: [a, b, c, d] = dal punto (a, b) del
// bordo basso al punto (c, d) di quello alto. dove(a, b) dà il punto nello spazio, segno il verso
// della normale. Il bordo gira verso l'interno di `orlo` metri, con lo spigolo smussato
function pannello(
  righe,
  dove,
  { n = 5, m = 8, segno = 1, alza = 0, orlo = 0.012, chiudi = 3 } = {},
) {
  const R = lungo(righe, n);
  const l = R.length - 1;
  const fine = 0.0035;
  const su = (i, t, h) => {
    const [a, b, c, d] = R[i];
    const [x, y] = [mix(a, c, t), mix(b, d, t)];
    return piu(dove(x, y), normale(dove, x, y), segno * h);
  };
  const T = i => {
    const [a, b, c, d] = R[i];
    const k = Math.min(0.2, fine / Math.max(0.004, Math.hypot(c - a, d - b)));
    return [
      [0, alza - orlo],
      [0, alza - 0.0022],
      [k, alza],
      ...passi(k, 1 - k, m)
        .slice(1, -1)
        .map(t => [t, alza]),
      [1 - k, alza],
      [1, alza - 0.0022],
      [1, alza - orlo],
    ];
  };
  const G = R.map((_, i) => T(i).map(([t, h]) => su(i, t, h)));
  // chiudi: 1 l'inizio, 2 la fine, 3 tutti e due
  const testa = i => T(i).map(([t, h]) => su(i, t, Math.min(h, alza - orlo)));
  const f = rete([...(chiudi & 1 ? [testa(0)] : []), ...G, ...(chiudi & 2 ? [testa(l)] : [])]);
  return segno > 0 ? f : gira(f);
}

// rovescia le facce che guardano dalla parte sbagliata rispetto a `verso`
function rivolta(f, verso) {
  let s = 0;

  for (const [a, b, c] of f.t) {
    const n = croce(meno(f.p[b], f.p[a]), meno(f.p[c], f.p[a]));
    s += n[0] * verso[0] + n[1] * verso[1] + n[2] * verso[2];
  }

  return s < 0 ? gira(f) : f;
}

// telo teso dal bordo L (a destra) fino al centro, con un po' di pancia
const telo = (L, verso, { m = 6, pancia = [0, 0, 0] } = {}) =>
  rivolta(
    rete(
      L.map(([x, y, z]) =>
        passi(1, -1, m * 2).map(k => {
          const p = 1 - k * k;
          return [x + pancia[0] * p, y + pancia[1] * p, z * k];
        }),
      ),
    ),
    verso,
  );

// Disegno del gioco (logo, numero) steso su una superficie. r: riquadro nella tavola 2048x2048
const TAVOLA = {
  num: [0, 0, 0.25, 0.25],
  tmax: [0.25, 0, 0.5, 0.125],
  cc: [0.75, 0, 0.25, 0.125],
  mal: [0.25, 0.125, 0.5, 0.125],
  yam: [0.25, 0.25, 0.5, 0.125],
};

// c: centro, l e h: misure, gradi: inclinazione, lato: 1 a destra, -1 a sinistra
function logo(nome, dove, c, l, h, gradi, { alza = 0.0012, segno = 1, n = 10 } = {}) {
  const [u, v, w, k] = TAVOLA[nome];
  const [s, q] = [Math.sin(gradi * F.GRADI), Math.cos(gradi * F.GRADI)];
  const uno = lato => {
    const p = [];
    const mappa = [];

    for (const j of passi(0, 1, 4)) {
      for (const i of passi(0, 1, n)) {
        // sul lato destro x cresce verso destra di chi guarda, a sinistra al contrario
        const [a, b] = [(i - 0.5) * l * lato, (0.5 - j) * h];
        const [x, y] = [c[0] + a * q - b * s * lato * lato, c[1] + a * s + b * q];
        const P = piu(dove(x, y), normale(dove, x, y), segno * alza);
        p.push([P[0], P[1], P[2] * lato]);
        mappa.push([u + i * w, v + j * k]);
      }
    }

    const t = [];

    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        t.push([a, a + n + 1, a + n + 2], [a, a + n + 2, a + 1]);
      }
    }

    return rivolta({ p, t, u: mappa }, [0, 0, lato]);
  };
  return [uno(1), uno(-1)];
}

// ---------- muso: una sola superficie, dal centro (a = 0) al fianco (a = 1) e poi dritto indietro

const PROFILO = curva([
  // y, x al centro, x dove la larghezza è massima, mezza larghezza
  [0.55, 1.56, 1.36, 0.19],
  [0.6, 1.625, 1.36, 0.222],
  [0.64, 1.664, 1.35, 0.238],
  [0.68, 1.672, 1.34, 0.244],
  [0.73, 1.652, 1.33, 0.246],
  [0.8, 1.604, 1.31, 0.247],
  [0.88, 1.538, 1.28, 0.246],
  [0.96, 1.462, 1.24, 0.243],
  [1.04, 1.38, 1.2, 0.238],
  [1.12, 1.302, 1.16, 0.232],
  [1.22, 1.212, 1.105, 0.224],
  [1.345, 1.108, 1.04, 0.212],
]);
const PUNTA = 1.22; // quanto è a punta la pianta del muso: 1 è un'ellisse

// spigolo che corre lungo la carena, dal manubrio al faro
const spigolo = x => mix(0.885, 0.672, liscio(1.04, 1.56, x) * 0.55 + ((x - 1.04) / 0.52) * 0.45);

function muso(a, y) {
  const [centro, x0, w] = PROFILO(y);
  const g = Math.min(1, Math.max(0, a)) * (Math.PI / 2);
  const x = a <= 1 ? x0 + (centro - x0) * Math.pow(Math.cos(g), 1 / PUNTA) : x0 - (a - 1) * 0.4;
  let z = a <= 1 ? w * Math.pow(Math.max(0, Math.sin(g)), PUNTA) : w - 0.06 * (a - 1) ** 1.5;
  const d = y - spigolo(x);
  const r = Math.hypot(d, 0.012) - 0.012;
  z -= r * (d > 0 ? 0.24 : 0.42) * Math.sin(g);
  return [x, y, a < 0 ? -z : z];
}

// dalla vista laterale (x, y) al punto (a, y) della superficie del muso
function lato(x, y) {
  const [centro, x0] = PROFILO(y);

  if (x <= x0) {
    return [1 + (x0 - x) / 0.4, y];
  }

  const c = Math.min(1, (x - x0) / (centro - x0));
  return [Math.acos(Math.pow(c, PUNTA)) / (Math.PI / 2), y];
}

const sulMuso = righe => righe.map(([a, b, c, d]) => [...lato(a, b), ...lato(c, d)]);

// carena gialla: [bordo basso, bordo alto] dal manubrio alla punta
const CARENA = [
  ...sulMuso([
    [1.064, 0.888, 1.058, 0.915],
    [1.092, 0.846, 1.1, 0.944],
    [1.2, 0.772, 1.2, 0.976],
    [1.32, 0.692, 1.3, 0.992],
    [1.42, 0.628, 1.385, 0.948],
    [1.49, 0.585, 1.46, 0.876],
  ]),
  [0.52, 0.575, 0.585, 0.812],
  [0.44, 0.584, 0.562, 0.753],
  [0.34, 0.597, 0.465, 0.711],
  [0.22, 0.61, 0.33, 0.691],
  [0.1, 0.62, 0.18, 0.682],
  [0, 0.624, 0, 0.678],
];
// faro: dal vertice in alto dietro alla punta vicino al centro
const FARO = [
  [0.578, 0.8, 0.56, 0.826],
  [0.555, 0.756, 0.485, 0.813],
  [0.46, 0.715, 0.39, 0.779],
  [0.33, 0.695, 0.285, 0.735],
  [0.19, 0.686, 0.18, 0.7],
];
const FRECCIA = sulMuso([
  [1.487, 0.676, 1.49, 0.682],
  [1.53, 0.622, 1.545, 0.683],
  [1.58, 0.612, 1.595, 0.672],
  [1.622, 0.634, 1.626, 0.65],
]);

function musoPezzi() {
  const mezza = pannello(CARENA, muso, { n: 6, m: 12, segno: -1, chiudi: 1 });
  // cupolino nero lucido: scende tra i due fari fino allo stemma
  const cupolino = pannello(
    [
      [0, 0.684, 0, 1.105],
      [0.1, 0.691, 0.1, 1.104],
      [0.18, 0.704, 0.2, 1.102],
      [0.285, 0.74, 0.3, 1.098],
      [0.39, 0.784, 0.4, 1.092],
      [0.485, 0.818, 0.48, 1.084],
      [0.56, 0.831, 0.55, 1.072],
      ...sulMuso([
        [1.46, 0.884, 1.262, 1.045],
        [1.385, 0.956, 1.255, 1.028],
        [1.308, 0.998, 1.25, 1.008],
      ]),
    ],
    muso,
    { n: 4, m: 12, segno: -1, chiudi: 2, alza: -0.002 },
  );
  // sotto la carena e dietro il cupolino: chiusure scure
  const basso = lungo(CARENA, 4).map(([a, b]) => piu(muso(a, b), [0, 0.006, -0.006 * (a > 0.1)]));
  const alto = lungo(CARENA.slice(0, 4), 5).map(([, , a, b]) =>
    piu(muso(a, b), [0, -0.004, -0.004]),
  );
  const c = muso(0, 0.722);
  return [
    pezzo('vernice1', V1, coppia(rivolta(mezza, [1, 0, 1])), 32),
    pezzo('vernice3', V3, coppia(rivolta(cupolino, [1, 0.5, 0.3])), 40),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        telo(basso, [0, -1, 0], { pancia: [-0.02, 0.05, 0] }),
        telo(alto, [0, 1, 0], { pancia: [0, 0.012, 0] }),
      ],
      50,
    ),
    pezzo(
      'metallo (stemma)',
      '#d9dcdf',
      tornio(
        [
          [-0.004, 0.0115],
          [0.002, 0.0115],
          [0.0035, 0.0095],
          [0.004, 0.0001],
        ],
        c,
        [1, 0.62, 0],
        20,
      ),
      40,
    ),
    pezzo(
      'decalcomanie',
      '#ffffff',
      (() => {
        // numero di gara al centro del cupolino
        const p = [];
        const u = [];
        const t = [];

        for (const j of passi(-1, 1, 6)) {
          for (const i of passi(-1, 1, 6)) {
            const [a, y] = [i * 0.17, 0.868 + j * 0.035];
            const q = muso(Math.abs(a), y);
            p.push([q[0] + 0.0035, q[1] + 0.002, q[2] * Math.sign(a || 1)]);
            u.push([((1 - i) / 2) * 0.25, ((1 - j) / 2) * 0.25]);
          }
        }

        for (let j = 0; j < 6; j++) {
          for (let i = 0; i < 6; i++) {
            const a = j * 7 + i;
            t.push([a, a + 1, a + 8], [a, a + 8, a + 7]);
          }
        }

        return rivolta({ p, t, u }, [1, 0, 0]);
      })(),
      60,
    ),
  ];
}

function parabrezza() {
  // lastra trasparente, più stretta in alto con gli angoli tondi
  const G = passi(0, 1, 14).map(k => {
    const y = mix(1.085, 1.338, k);
    const w = mix(0.74, 0.6, k);
    return passi(-1, 1, 16).map(u => {
      const p = muso(Math.abs(u * w), y - 0.085 * k ** 2.5 * Math.abs(u) ** 3.2);
      return [p[0] + 0.004, p[1], p[2] * Math.sign(u || 1)];
    });
  });
  const bordo = [
    ...G.map(r => r[0]),
    ...G.at(-1).slice(1, -1),
    ...[...G].reverse().map(r => r.at(-1)),
  ];
  return [
    pezzo('vetro', '#9aa3ab', rivolta(rete(G), [1, 0.5, 0]), 60),
    pezzo('gomma (nero)', NERO, tubo(bordo, 0.0024, { lati: 5 }), 50),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      [0.2, 0.52].flatMap(a =>
        [1, -1].map(s => {
          const p = muso(a, 1.094);
          return vite([p[0] + 0.004, p[1], p[2] * s], [1, 0.8, s * a], 0.0052, true);
        }),
      ),
      40,
    ),
  ];
}

function fari() {
  const vetro = pannello(FARO, muso, { n: 5, m: 6, segno: -1, alza: 0.002, orlo: 0.008 });
  const fondo = pannello(FARO, muso, { n: 5, m: 5, segno: -1, alza: -0.013, orlo: 0.012 });
  const freccia = pannello(FRECCIA, muso, { n: 5, m: 5, segno: -1, alza: 0.004, orlo: 0.008 });
  // due parabole per lato: anabbagliante fuori, abbagliante dentro
  const parabole = [
    [0.468, 0.766, 0.026],
    [0.325, 0.72, 0.018],
  ].map(([a, y, r]) => {
    const n = normale(muso, a, y);
    const c = piu(muso(a, y), n, 0.015);
    const d = unita([1, 0.04, 0.32 * a]);
    return { c, d, r };
  });
  const coppa = parabole.map(({ c, d, r }) =>
    tornio(
      [
        [0.007, r * 1.08],
        [0.009, r],
        [0, r * 0.93],
        [-0.009, r * 0.66],
        [-0.013, r * 0.3],
        [-0.0135, 0.0001],
      ],
      c,
      d,
      24,
    ),
  );
  const lampada = parabole.map(({ c, d, r }) =>
    tornio(
      [
        [-0.013, r * 0.36],
        [0, r * 0.36],
        [0.004, r * 0.24],
        [0.005, 0.0001],
      ],
      c,
      d,
      14,
    ),
  );
  const luceFreccia = lungo(FRECCIA, 3)
    .slice(3, -2)
    .map(([a, b, c, d]) => piu(muso(mix(a, c, 0.5), mix(b, d, 0.5)), [0.001, 0, 0.001]));
  return [
    pezzo('metallo (fondo del faro)', '#8f959b', coppia(rivolta(fondo, [1, 0, 1])), 40),
    pezzo('metallo (parabola)', '#eef1f3', coppa.map(coppia), 60),
    pezzo('luce (bianco)', '#fff6dc', lampada.map(coppia), 60),
    pezzo('luce (arancio chiaro)', '#ff9a3c', coppia(tubo(luceFreccia, 0.006, { lati: 6 })), 60),
    pezzo('lente (arancio)', '#e8622a', coppia(rivolta(freccia, [1, 0, 1])), 50),
    pezzo('cristallo', '#e6eef3', coppia(rivolta(vetro, [1, 0, 1])), 50),
  ];
}

// ---------- corpo centrale: tunnel, retroscudo, colonna davanti

// mezza larghezza di tunnel e scudo in un punto della vista laterale
function corpo(x, y) {
  const tunnel =
    curva([
      [0.2, 0.146],
      [0.4, 0.162],
      [0.6, 0.168],
      [0.85, 0.162],
      [1.05, 0.16],
      [1.3, 0.17],
    ])(x) -
    0.6 * Math.pow(Math.max(0, y - 0.46), 1.35) * liscio(1.25, 1.0, x) -
    0.12 * Math.max(0, 0.36 - y);
  const scudo = curva([
    [0.18, 0.2],
    [0.33, 0.212],
    [0.5, 0.216],
    [0.65, 0.226],
    [0.8, 0.226],
    [0.92, 0.222],
  ])(y);
  // il ginocchio: dove il tunnel si apre e diventa scudo
  const da = mix(1.1, 1.0, liscio(0.55, 0.82, y));
  return Math.max(
    0.03,
    mix(tunnel, scudo, liscio(da, da + mix(0.2, 0.09, liscio(0.6, 0.85, y)), x)),
  );
}

const diLato = (x, y) => [x, y, corpo(x, y)];
const pelle = (righe, o) => rivolta(pannello(righe, diLato, o), [0, 0, 1]);

// arco argento, dal codone alla pedana: scavalca il perno del forcellone
const ARCO = [
  [0.226, 0.468, 0.236, 0.476],
  [0.312, 0.412, 0.345, 0.512],
  [0.396, 0.372, 0.44, 0.549],
  [0.44, 0.43, 0.52, 0.58],
  [0.52, 0.452, 0.61, 0.6],
  [0.645, 0.452, 0.7, 0.604],
  [0.767, 0.474, 0.835, 0.578],
  [0.93, 0.462, 0.985, 0.516],
  [1.05, 0.42, 1.085, 0.466],
  [1.13, 0.396, 1.16, 0.43],
];
// bordo del retroscudo verso il pilota, e linea in cui la plastica incontra carena e colonna
const GINOCCHIO = [
  [1.09, 0.85, 1.1, 0.842],
  [1.118, 0.81, 1.175, 0.8],
  [1.132, 0.735, 1.3, 0.716],
  [1.118, 0.668, 1.408, 0.632],
  [1.07, 0.606, 1.33, 0.54],
  [1.0, 0.566, 1.235, 0.462],
  [0.968, 0.538, 1.2, 0.41],
  [1.0, 0.51, 1.187, 0.36],
];
const COLONNA = [
  [1.187, 0.338, 1.305, 0.322],
  [1.205, 0.43, 1.35, 0.4],
  [1.3, 0.518, 1.432, 0.49],
  [1.412, 0.628, 1.51, 0.584],
];
// superficie della colonna: segue il corpo in basso e rientra sotto la carena
const colonna = (x, y) => [x, y, corpo(x, y) - 0.1 * Math.max(0, x - 1.28) ** 1.2];

function retroscudo() {
  // parte da sotto la carena, così non resta una fessura
  const dietro = [
    piu(muso(...lato(1.066, 0.908)), [0, 0, -0.006]),
    piu(muso(...lato(1.074, 0.88)), [0, 0, -0.006]),
    ...lungo(GINOCCHIO.slice(0, 7), 5).map(([a, b]) => diLato(a, b)),
  ];
  const cassetto = [
    [1.14, 0.6],
    [1.2, 0.65],
    [1.29, 0.672],
    [1.352, 0.622],
    [1.33, 0.585],
    [1.225, 0.49],
    [1.185, 0.49],
    [1.13, 0.545],
  ];
  const riga = lungo([...cassetto, cassetto[0]], 4).map(([x, y]) =>
    piu(diLato(x, y), normale(diLato, x, y), 0.0004),
  );
  return [
    pezzo('plastica (tunnel)', GRIGIO, coppia(pelle(GINOCCHIO, { n: 5, m: 12, orlo: 0.01 })), 40),
    pezzo(
      'plastica (retroscudo)',
      '#2f2e2d',
      telo(dietro, [-1, 0.3, 0], { m: 8, pancia: [0.012, 0, 0] }),
      50,
    ),
    // linea del vano portaoggetti e serratura
    pezzo('plastica (nero)', '#101113', coppia(tubo(riga, 0.0016, { lati: 5 })), 50),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(vite(piu(diLato(1.33, 0.632), [0, 0, 0.0004]), [-0.1, 0, 1], 0.0055, true)),
      40,
    ),
  ];
}

function scudo() {
  const f = rivolta(pannello(COLONNA, colonna, { n: 6, m: 8, orlo: 0.02 }), [0, 0, 1]);
  // parete verso la ruota
  const davanti = lungo(COLONNA, 5).map(([, , a, b]) => piu(colonna(a, b), [-0.012, 0, -0.012]));
  return [
    pezzo('vernice3', V3, coppia(f), 40),
    pezzo(
      'plastica (nero)',
      '#121315',
      telo(davanti, [1, 0, 0], { m: 6, pancia: [-0.1, 0, 0] }),
      50,
    ),
    pezzo('decalcomanie', '#ffffff', logo('yam', colonna, [1.428, 0.578], 0.08, 0.02, -33), 60),
  ];
}

function fiancate() {
  const arco = pelle(ARCO, { n: 5, m: 8, alza: 0.011, orlo: 0.022 });
  const fianco = pelle(
    [
      [0.585, 0.285, 0.55, 0.45],
      [0.66, 0.288, 0.66, 0.46],
      [0.8, 0.298, 0.79, 0.486],
      [0.95, 0.31, 0.94, 0.47],
      [1.08, 0.322, 1.07, 0.424],
      [1.186, 0.336, 1.18, 0.4],
    ],
    { n: 5, m: 7, orlo: 0.008 },
  );
  // gobba morbida accanto al perno, come lo stampo della plastica
  const gobba = F.sposta(fianco, ([x, y, z]) => [
    x,
    y,
    z + 0.016 * Math.exp(-(((x - 0.68) / 0.09) ** 2) - ((y - 0.36) / 0.06) ** 2),
  ]);
  const su = h => (x, y) => piu(diLato(x, y), normale(diLato, x, y), h);
  // presa d'aria allungata sull'arco
  const presa = lungo(
    [
      [0.768, 0.522, 0.77, 0.53],
      [0.8, 0.508, 0.808, 0.534],
      [0.845, 0.502, 0.85, 0.522],
      [0.884, 0.5, 0.886, 0.505],
    ],
    4,
  );
  const bocca = rivolta(
    rete(
      presa.map(([a, b, c, d]) => passi(0, 1, 4).map(t => su(0.0117)(mix(a, c, t), mix(b, d, t)))),
    ),
    [0, 0, 1],
  );
  const orlo = tubo(
    [...presa.map(([a, b]) => [a, b]), ...[...presa].reverse().map(([, , c, d]) => [c, d])].map(
      ([x, y]) => su(0.0115)(x, y),
    ),
    0.0022,
    { lati: 5, chiuso: true },
  );
  // due feritoie davanti
  const feritoie = [
    [1.062, 0.45, 1.118, 0.429],
    [1.05, 0.433, 1.104, 0.413],
  ].map(([a, b, c, d]) =>
    tubo(
      passi(0, 1, 5).map(t => su(0.0105)(mix(a, c, t), mix(b, d, t))),
      t => 0.0062 * Math.min(1, 0.6 + 6 * Math.min(t, 1 - t)),
      { lati: 6 },
    ),
  );
  // asola dell'ammortizzatore dietro il perno
  const asola = tubo(
    passi(0, 1, 6).map(t => su(0.0105)(mix(0.285, 0.375, t), mix(0.462, 0.402, t))),
    t => 0.0125 * Math.min(1, 0.55 + 5 * Math.min(t, 1 - t)),
    { lati: 8, schiaccia: 0.4 },
  );
  // coperchi tondi sul perno del forcellone
  const [px, py] = PERNO;
  const tondo = (r, da, a) =>
    tornio(
      [
        [da, r],
        [a - 0.004, r],
        [a - 0.001, r - 0.0015],
        [a, r - 0.005],
        [a + 0.002, r * 0.5],
        [a + 0.0025, 0.0001],
      ],
      [px, py, 0],
      [0, 0, 1],
      40,
    );
  const numero = (x, y) => piu(diLato(x, y), [0, 0, 0.0035]);
  return [
    pezzo('vernice2', V2, coppia(arco), 34),
    pezzo('plastica (tunnel)', GRIGIO, coppia(gobba), 40),
    pezzo(
      'plastica (nero)',
      '#0e0f10',
      [bocca, feritoie, asola, tondo(0.103, 0.12, 0.196)].flat().map(coppia),
      40,
    ),
    pezzo('vernice2', V2, coppia(orlo), 60),
    pezzo('metallo (coperchio)', ARGENTO, coppia(tondo(0.087, 0.15, 0.206)), 40),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(unisci([-0.032, 0.032].map(d => vite([px + d, py, 0.208], [0, 0, 1], 0.0082, true)))),
      40,
    ),
    pezzo('decalcomanie', '#ffffff', logo('num', numero, [0.86, 0.39], 0.105, 0.105, 0), 60),
  ];
}

// ---------- pedana: longherone argento, tappeto in gomma, fondo

const LONGHERONE = [
  [0.61, 0.272, 0.61, 0.296],
  [0.74, 0.252, 0.74, 0.303],
  [0.9, 0.222, 0.9, 0.315],
  [1.03, 0.186, 1.04, 0.326],
  [1.15, 0.174, 1.16, 0.34],
  [1.286, 0.192, 1.304, 0.332],
];

function longherone(x, y) {
  const w = curva([
    [0.6, 0.184],
    [0.72, 0.205],
    [0.88, 0.226],
    [1.05, 0.235],
    [1.2, 0.232],
    [1.31, 0.214],
  ])(x);
  // spigolo a due terzi: sopra quasi dritto, sotto rientra
  const k =
    y -
    curva([
      [0.6, 0.285],
      [0.9, 0.275],
      [1.15, 0.27],
      [1.31, 0.275],
    ])(x);
  const r = Math.hypot(k, 0.006) - 0.006;
  return [x, y, w - r * (k > 0 ? 0.12 : 0.42)];
}

function pedana() {
  const f = rivolta(pannello(LONGHERONE, longherone, { n: 5, m: 8, orlo: 0.012 }), [0, 0, 1]);
  const alto = lungo(LONGHERONE, 5).map(([, , a, b]) => [a, b]);
  // piano d'appoggio, dal longherone al tunnel
  const piano = rivolta(
    rete(
      alto.map(([x, y]) => {
        const [fuori, dentro] = [longherone(x, y)[2] - 0.004, corpo(x, y) - 0.012];
        return passi(0, 1, 4).map(t => [x, y - 0.003 - 0.004 * t, mix(fuori, dentro, t)]);
      }),
    ),
    [0, 1, 0],
  );
  // righe antiscivolo
  const righe = passi(0.92, 1.17, 12).map(x => {
    const y = curva(alto.filter((_, i) => i % 5 === 0))(x);
    return F.scatola([x, y - 0.003, mix(0.176, 0.224, 0.5)], [0.0085, 0.006, 0.04], 0.002);
  });
  const basso = lungo(LONGHERONE, 5).map(([a, b]) => piu(longherone(a, b), [0, 0.004, -0.006]));
  return [
    pezzo('vernice2', V2, coppia(f), 32),
    pezzo('plastica (nero)', '#1b1c1e', [coppia(piano), telo(basso, [0, -1, 0])], 50),
    pezzo('gomma (nero 2)', '#202124', righe.map(coppia), 40),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(vite(longherone(0.635, 0.284), [0, 0, 1], 0.0055, true)),
      40,
    ),
    pezzo('decalcomanie', '#ffffff', logo('mal', longherone, [1.13, 0.246], 0.14, 0.035, -2), 60),
  ];
}

// interno scuro che chiude la vista tra un pannello e l'altro
function sottoscocca() {
  const S = [
    // x, fondo, cima, mezza larghezza
    [-0.15, 0.76, 0.8, 0.055],
    [0.0, 0.68, 0.76, 0.08],
    [0.15, 0.6, 0.69, 0.095],
    [0.27, 0.53, 0.64, 0.105],
    [0.42, 0.42, 0.59, 0.115],
    [0.55, 0.3, 0.585, 0.128],
    [0.75, 0.26, 0.58, 0.128],
    [0.92, 0.24, 0.54, 0.128],
    [1.02, 0.22, 0.48, 0.132],
    [1.16, 0.2, 0.43, 0.142],
    [1.2, 0.22, 0.4, 0.142],
  ];
  const A = S.map(([x, a, b, w]) =>
    rettangolo(2 * w, b - a, 0.03, [0, (a + b) / 2], 3).map(([z, y]) => [x, y, z]),
  );
  return [pezzo('plastica (nero 2)', '#141517', botte(A), 50)];
}

// ---------- sella, codone, fanale, maniglie

const SELLA = curva([
  // x, bordo, cima, mezza larghezza
  [-0.045, 0.842, 0.852, 0.05],
  [-0.03, 0.838, 0.866, 0.068],
  [0.03, 0.812, 0.868, 0.092],
  [0.12, 0.774, 0.858, 0.116],
  [0.22, 0.73, 0.845, 0.136],
  [0.27, 0.706, 0.852, 0.143],
  [0.305, 0.69, 0.872, 0.147],
  [0.335, 0.676, 0.862, 0.15],
  [0.362, 0.664, 0.812, 0.154],
  [0.4, 0.645, 0.786, 0.159],
  [0.48, 0.596, 0.778, 0.167],
  [0.58, 0.592, 0.782, 0.168],
  [0.68, 0.604, 0.784, 0.156],
  [0.76, 0.6, 0.758, 0.135],
  [0.83, 0.588, 0.714, 0.114],
  [0.88, 0.58, 0.668, 0.095],
  [0.908, 0.584, 0.632, 0.077],
  [0.918, 0.592, 0.61, 0.055],
]);

function sella() {
  const X = [
    ...passi(-0.045, 0.24, 11),
    ...passi(0.262, 0.42, 11),
    ...passi(0.46, 0.82, 11),
    ...passi(0.842, 0.918, 6),
  ];
  const punto = (x, g, k = 0) => {
    const [b, t, w] = SELLA(x);
    const a = g * F.GRADI;
    const [c, s] = [Math.cos(a), Math.max(0, Math.sin(a))];
    // fianchi pieni, seduta larga e quasi piana
    const z = (w + k) * Math.sign(c) * Math.pow(Math.abs(c), 0.62);
    const y = b + (t - b + k) * Math.pow(s, 0.5);
    // il bordo si stringe sotto, dove entra nella carrozzeria
    return [x, y, z * (1 - 0.06 * (1 - s) ** 3)];
  };
  const G = X.map(x => passi(0, 180, 20).map(g => punto(x, g)));
  const cucitura = g =>
    tubo(
      X.filter(x => x > 0.38 && x < 0.9).map(x => punto(x, g(x), 0.0006)),
      0.0016,
      { lati: 4 },
    );
  const arcate = x0 =>
    tubo(
      passi(8, 172, 18).map(g => punto(x0 + 0.05 * Math.sin(g * F.GRADI), g, 0.0004)),
      0.0017,
      { lati: 4 },
    );
  const bordo = X.map(x => punto(x, 0));
  return [
    pezzo(
      'plastica (sella)',
      '#3f3d3b',
      [
        rivolta(rete(G), [0, 1, 0]),
        rivolta(F.tappo(G[0]), [-1, 0, 0]),
        rivolta(F.tappo(G.at(-1)), [1, 0, 0]),
      ],
      60,
    ),
    pezzo(
      'plastica (cuciture)',
      '#26231f',
      [
        coppia(cucitura(x => mix(52, 34, liscio(0.4, 0.85, x)))),
        arcate(0.1),
        arcate(0.4),
        arcate(0.7),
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

const CODONE = [
  [-0.124, 0.736, -0.12, 0.843],
  [-0.05, 0.638, 0.01, 0.812],
  [0.05, 0.582, 0.12, 0.772],
  [0.145, 0.528, 0.225, 0.726],
  [0.214, 0.484, 0.325, 0.68],
  [0.262, 0.482, 0.4, 0.64],
  [0.36, 0.52, 0.458, 0.602],
  [0.474, 0.565, 0.487, 0.574],
];

function coda(x, y) {
  const w = curva([
    [-0.2, 0.088],
    [-0.1, 0.108],
    [0.05, 0.136],
    [0.2, 0.156],
    [0.35, 0.168],
    [0.49, 0.172],
  ])(x);
  // piega che va dal fanale alla punta davanti
  const d = y - mix(0.812, 0.585, liscio(-0.2, 0.46, x) * 0.3 + ((x + 0.2) / 0.66) * 0.7);
  const r = Math.hypot(d, 0.008) - 0.008;
  return [x, y, w - r * (d > 0 ? 0.38 : 0.34)];
}

// profilo della coda visto dall'alto: u va da un fianco all'altro
const poppa = (u, y, k = 0) => {
  const g = (Math.abs(u) * Math.PI) / 2;
  const w = coda(-0.12, y)[2] + 0.003 + k;
  const t = (y - 0.748) / 0.078;
  // a sbalzo in alto, rientra in basso
  const punta = -0.176 - 0.026 * t - k;
  const fine = mix(-0.128, -0.118, t);
  return [
    fine + (punta - fine) * Math.pow(Math.cos(g), 0.3),
    y,
    Math.sign(u) * w * Math.pow(Math.sin(g), 0.42),
  ];
};

function codone() {
  const f = rivolta(pannello(CODONE, coda, { n: 6, m: 10, orlo: 0.014 }), [0, 0, 1]);
  // striscia che passa sopra il fanale e fa da punta
  const punta = [
    [-0.202, 0.83, -0.2, 0.855],
    [-0.16, 0.83, -0.16, 0.849],
    [-0.121, 0.83, -0.12, 0.843],
  ];
  const f2 = rivolta(pannello(punta, coda, { n: 4, m: 3, orlo: 0.03 }), [0, 0, 1]);
  const R = [...lungo(punta, 3).slice(0, -1), ...lungo(CODONE, 5)];
  const alto = R.filter(r => r[2] < 0.02).map(r => piu(coda(r[2], r[3]), [0, -0.004, -0.004]));
  const basso = R.filter(r => r[0] < 0.22 && r[1] < 0.75).map(r =>
    piu(coda(r[0], r[1]), [0, 0.006, -0.004]),
  );
  return [
    pezzo(
      'vernice1',
      V1,
      [
        coppia(f),
        coppia(f2),
        // labbro sopra il fanale e dorso della punta
        rivolta(
          rete(passi(0.829, 0.856, 3).map(y => passi(-1, 1, 24).map(u => poppa(u, y, 0.001)))),
          [-1, 0, 0],
        ),
        telo(
          passi(-0.206, -0.105, 5).map(x => {
            const y = mix(0.856, 0.8415, (x + 0.206) / 0.101);
            return piu(coda(x, y), [0, 0, -0.002]);
          }),
          [0, 1, 0],
          { m: 3, pancia: [0, 0.004, 0] },
        ),
      ],
      32,
    ),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        telo(alto, [0, 1, 0], { m: 3, pancia: [0, 0.006, 0] }),
        telo(basso, [0, -1, 0], { m: 3, pancia: [0, 0.03, 0] }),
      ],
      50,
    ),
    pezzo(
      'decalcomanie',
      '#ffffff',
      [
        ...logo('tmax', coda, [0.045, 0.735], 0.16, 0.04, -23),
        ...logo('cc', coda, [0.168, 0.668], 0.076, 0.038, -23),
      ],
      60,
    ),
  ];
}

// fanale a tutta larghezza, che gira sui fianchi
function fanale() {
  const fascia = (y0, y1, u0, u1, k, m = 4) =>
    rivolta(
      rete(passi(y0, y1, m).map(y => passi(u0, u1, 24).map(u => poppa(u, y, k)))),
      [-1, 0, 0],
    );
  return [
    pezzo('plastica (rosso scuro)', '#3a0a0c', fascia(0.746, 0.828, -1, 1, -0.01), 60),
    pezzo('luce (rosso)', '#d5141c', fascia(0.79, 0.812, -0.6, 0.6, -0.006, 2), 60),
    pezzo('luce (rosso 2)', '#a00f15', fascia(0.76, 0.78, -0.6, 0.6, -0.006, 2), 60),
    pezzo('lente (rosso 2)', '#c2222a', fascia(0.746, 0.828, -1, 1, 0.001, 6), 60),
  ];
}

function maniglie() {
  const via = (x, y) => piu(coda(x, y), [0, 0, 0.012]);
  const lama = rivolta(
    pannello(
      [
        [-0.105, 0.876, -0.112, 0.884],
        [-0.05, 0.853, -0.045, 0.872],
        [0.03, 0.818, 0.045, 0.846],
        [0.1, 0.778, 0.12, 0.806],
        [0.155, 0.74, 0.176, 0.754],
        [0.168, 0.722, 0.184, 0.728],
      ],
      via,
      { n: 5, m: 4, orlo: 0.016 },
    ),
    [0, 0, 1],
  );
  return [
    pezzo('metallo (maniglia)', '#d2d5d8', coppia(lama), 36),
    pezzo(
      'plastica (nero 2)',
      NERO,
      coppia(asta([-0.06, 0.848, 0.085], [-0.06, 0.862, 0.108], 0.008, 8)),
      40,
    ),
  ];
}

// ---------- meccanica: forcellone, carter, marmitta

function carter() {
  // braccio sinistro: la scatola della trasmissione, scura con il guscio argento sopra
  const scatola = [
    [0.44, 0.41],
    [0.3, 0.408],
    [0.12, 0.378],
    [-0.02, 0.35],
    [-0.072, 0.318],
    [-0.08, 0.276],
    [-0.045, 0.234],
    [0.06, 0.216],
    [0.2, 0.222],
    [0.34, 0.24],
    [0.44, 0.272],
  ];
  const morbida = lungo([...scatola, scatola[0]], 3).slice(0, -1);
  const sx = (a, b, h) => [a, b, -h];
  const guscio = [
    [0.43, 0.352, 0.43, 0.416],
    [0.3, 0.36, 0.3, 0.413],
    [0.14, 0.338, 0.12, 0.383],
    [0.02, 0.314, -0.022, 0.355],
    [-0.045, 0.292, -0.074, 0.324],
    [-0.06, 0.272, -0.086, 0.28],
  ];
  const destra = [
    [0.46, 0.4],
    [0.25, 0.352],
    [0.03, 0.318],
    [-0.035, 0.306],
    [-0.045, 0.27],
    [-0.02, 0.248],
    [0.06, 0.25],
    [0.28, 0.268],
    [0.46, 0.29],
  ];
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
  return [
    pezzo(
      'metallo (grigio 6)',
      '#7d8186',
      rilievo(blocco, -0.125, 0.125, (a, b, h) => [a, b, h], 0.012),
      34,
    ),
    pezzo('plastica (cinghia)', GRIGIO, gira(rilievo(morbida, 0.112, 0.166, sx, 0.008)), 34),
    pezzo(
      'metallo (guscio)',
      ARGENTO,
      specchia(
        rivolta(
          pannello(guscio, (x, y) => [x, y, 0.17 + 0.006 * liscio(0.1, 0.4, x)], {
            n: 5,
            m: 5,
            orlo: 0.03,
          }),
          [0, 0, 1],
        ),
      ),
      34,
    ),
    pezzo(
      'metallo (antracite)',
      ANTRACITE,
      rilievo(destra, 0.088, 0.126, (a, b, h) => [a, b, h], 0.008),
      34,
    ),
    pezzo(
      'metallo (perni)',
      '#aeb3b8',
      [
        tornio(
          [
            [0.12, 0.026],
            [0.132, 0.026],
            [0.135, 0.022],
            [0.135, 0.012],
            [0.141, 0.011],
            [0.142, 0.0001],
          ],
          [0, 0.283, 0],
          [0, 0, 1],
          20,
        ),
        tornio(
          [
            [0.16, 0.02],
            [0.17, 0.02],
            [0.173, 0.016],
            [0.1735, 0.0001],
          ],
          [-0.002, 0.283, 0],
          [0, 0, -1],
          20,
        ),
        [
          [0.36, 0.262],
          [0.1, 0.24],
          [0.22, 0.29],
        ].map(([x, y]) => vite([x, y, -0.166], [0, 0, -1], 0.006, true)),
      ],
      40,
    ),
  ];
}

function marmitta() {
  const [a, b] = [
    [0.4, 0.228, 0.196],
    [-0.236, 0.492, 0.226],
  ];
  const d = unita(meno(b, a));
  const l = Math.hypot(...meno(b, a));
  const R = 0.061;
  const canna = (P, n = 32) => tornio(P, a, d, n);
  const fascia = k =>
    canna([
      [l * k - 0.013, R + 0.0002],
      [l * k - 0.012, R + 0.003],
      [l * k + 0.012, R + 0.003],
      [l * k + 0.013, R + 0.0002],
    ]);
  const lungoCanna = (k, g, h = 0) => {
    const u = unita(croce(d, [0, 0, 1]));
    const v = croce(d, u);
    const n = piu(
      u.map(q => q * Math.cos(g * F.GRADI)),
      v,
      Math.sin(g * F.GRADI),
    );
    return { p: piu(piu(a, d, l * k), n, R + h), n };
  };
  const collettore = lungo(
    [
      [0.405, 0.227, 0.196],
      [0.5, 0.203, 0.186],
      [0.64, 0.2, 0.15],
      [0.82, 0.208, 0.09],
      [0.95, 0.235, 0.045],
    ],
    5,
  );
  // lato verso l'esterno: la direzione della canna vista da destra
  const fuori = [0, 1].map(i => {
    const g = [270, 90].find(q => lungoCanna(0.5, q).n[2] > 0.5) ?? 90;
    return lungoCanna([0.42, 0.72][i], g);
  });
  return [
    pezzo(
      'metallo (grigio chiaro 3)',
      '#d3d6d9',
      canna([
        [0, 0.024],
        [0.02, 0.029],
        [0.07, 0.044],
        [0.13, 0.056],
        [0.17, R],
        [l * 0.6, R],
        [l - 0.075, R],
        [l - 0.05, R - 0.001],
        [l - 0.018, R - 0.007],
        [l - 0.004, R - 0.016],
        [l, R - 0.026],
        [l - 0.004, 0.027],
        [l - 0.03, 0.026],
      ]),
      40,
    ),
    pezzo('plastica (nero 4)', '#26272a', [fascia(0.27), fascia(0.885)], 40),
    pezzo(
      'plastica (nero 5)',
      '#08090a',
      canna(
        [
          [l - 0.03, 0.027],
          [l - 0.032, 0.0001],
        ],
        20,
      ),
      40,
    ),
    pezzo('metallo (collettore)', '#8a8378', tubo(collettore, 0.021, { lati: 12 }), 50),
    pezzo(
      'metallo (grigio 2)',
      '#6d7277',
      [
        fuori.map(({ p, n }) => vite(p, n, 0.0062, true)),
        asta([0.2, 0.4, 0.2], [0.24, 0.47, 0.14], 0.009, 8),
      ],
      40,
    ),
  ];
}

// ---------- davanti: parafango largo, che copre i foderi, e paraspruzzi dietro la ruota

function parafango() {
  const S = curva([
    // x, bordo basso, cima, mezza larghezza
    [1.452, 0.506, 0.53, 0.088],
    [1.49, 0.474, 0.56, 0.118],
    [1.54, 0.438, 0.578, 0.128],
    [1.61, 0.403, 0.57, 0.125],
    [1.68, 0.394, 0.548, 0.11],
    [1.74, 0.402, 0.513, 0.086],
    [1.785, 0.413, 0.472, 0.056],
    [1.81, 0.428, 0.434, 0.012],
  ]);
  const punto = (x, u) => {
    const [b, t, w] = S(x);
    const a = Math.min(1, Math.abs(u)) * (Math.PI / 2);
    // dorso spigoloso: la cresta è segnata, i fianchi scendono dritti
    const z = w * Math.pow(Math.sin(a), 0.94);
    const y = b + (t - b) * Math.pow(Math.max(0, Math.cos(a)), 0.86);
    return [x, y, z * Math.sign(u)];
  };
  const X = passi(0, 1, 24).map(k => mix(1.452, 1.808, Math.sin((k * Math.PI) / 2) ** 0.95));
  const G = X.map(x => passi(-1, 1, 24).map(u => punto(x, u)));
  const orlo = [...X.map(x => punto(x, 1)), ...[...X].reverse().map(x => punto(x, -1))];
  const arco = (r, w) =>
    passi(78, 158, 12).map(g => {
      const [c, s] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
      return passi(-1, 1, 6).map(u => {
        const q = r - 0.02 * u ** 4;
        return [WB + c * q, 0.262 + s * q, u * w];
      });
    });
  return [
    pezzo(
      'vernice1',
      V1,
      [rivolta(rete(G), [0, 1, 0]), tubo(orlo, 0.0028, { lati: 6, chiuso: true })],
      50,
    ),
    pezzo('plastica (nero 8)', '#131416', rivolta(rete(arco(0.284, 0.078)), [-1, 1, 0]), 60),
    pezzo(
      'metallo (viti)',
      ACCIAIO,
      coppia(vite([1.507, 0.482, 0.121], [-0.2, 0, 1], 0.006, true)),
      40,
    ),
  ];
}

const pezzi = {
  'muso': musoPezzi(),
  'parabrezza': parabrezza(),
  'fari': fari(),
  'scudo': scudo(),
  'retroscudo': retroscudo(),
  'fiancate': fiancate(),
  'pedana': pedana(),
  'sottoscocca': sottoscocca(),
  'sella': sella(),
  'codone': codone(),
  'fanale-posteriore': fanale(),
  'maniglie': maniglie(),
  'carter': carter(),
  'marmitta': marmitta(),
  'sterzo-parafango': parafango(),
};

F.salva('YamahaTMAX500', pezzi, [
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
