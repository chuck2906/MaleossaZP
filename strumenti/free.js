// Rifà da zero tutti i pezzi del Free: node strumenti/free.js
// Proporzioni, assetto e pezzi montati vengono dalle foto di uno scooter vero, misurate con le ruote
// come scala; le linee delle carene sono nostre. La copia di prima sta in copie/PiaggioFree-originale.
// Assi: x avanti, y su, z a destra; origine a terra sotto il perno posteriore.
const F = require('./forme.js');
const M = require('./meccanica.js');
const { rivolta } = require('./carena.js');
const { mix, liscio, passi, piu, meno, unita, croce, curva, percorso } = F;
const { unisci, sposta, specchia, coppia, rete, botte, tubo, asta, tornio, rilievo, vite } = F;
const { pezzo } = M;

// le stesse di FORME.free in js/scooter.js: raggio delle ruote e perno anteriore
const R = 0.25;
const ANT = 1.255;
const LARGA = [0.04, 0.0425]; // mezza larghezza delle gomme

const PLASTICA = '#24272c';
const NERO = '#121315';
const GOMMA = '#17181a';
const ALLU = '#b4b9be';
const GRIGIO = '#9aa4b0';
const sgn = v => (v < 0 ? -1 : 1);
const elevato = (v, e) => sgn(v) * Math.abs(v) ** e;

// ---- attrezzi

// Lamina con spessore: G griglia di punti della faccia in vista, dentro: verso cui guarda
// l'interno (punto o funzione). salda: lati senza bordo, dove continua un'altra lamina.
// tinta: punto senza disegni da cui prende il colore la faccia nascosta
function guscio(G, sp, { mappa, salda = '', fuori, tinta } = {}) {
  const [n, m] = [G.length, G[0].length];
  const N = G.map((r, i) =>
    r.map((_, j) =>
      unita(
        croce(
          meno(G[Math.min(n - 1, i + 1)][j], G[Math.max(0, i - 1)][j]),
          meno(G[i][Math.min(m - 1, j + 1)], G[i][Math.max(0, j - 1)]),
        ),
      ),
    ),
  );
  // la normale deve guardare fuori: si decide con la somma su tutta la lamina
  let s = 0;
  G.forEach((r, i) =>
    r.forEach((p, j) => {
      const v = fuori(p);
      s += N[i][j][0] * v[0] + N[i][j][1] * v[1] + N[i][j][2] * v[2];
    }),
  );
  const k = s < 0 ? 1 : -1;
  const D = G.map((r, i) =>
    r.map((p, j) => {
      const q = piu(p, N[i][j], k * sp);
      // sul piano di mezzo le due metà devono toccarsi anche dentro
      return salda.includes('0') && j === 0 ? [q[0], q[1], p[2]] : q;
    }),
  );
  const uv = P => mappa && P.flat().map(mappa);
  const orlo = (A, B) => rete([A, B], { mappa: uv([A, B]) });
  const col = (Q, j) => Q.map(r => r[j]);
  const parti = [
    rete(G, { mappa: uv(G) }),
    F.gira(rete(D, { mappa: tinta ? mappa && D.flat().map(() => mappa(tinta)) : uv(D) })),
    salda.includes('a') ? [] : F.gira(orlo(G[0], D[0])),
    salda.includes('b') ? [] : orlo(G[n - 1], D[n - 1]),
    salda.includes('0') ? [] : orlo(col(G, 0), col(D, 0)),
    salda.includes('1') ? [] : F.gira(orlo(col(G, m - 1), col(D, m - 1))),
  ];
  const f = unisci(parti);
  return s < 0 ? F.gira(f) : f;
}

const daCentro = c => p => meno(p, c);

// ---- mappe UV: riquadri di AT in js/scooter.js, con v verso il basso come nel disegno
const MAPPA = {
  scudo: ([, y, z]) => [0.5 * (0.5 - z / 0.38), 0.5 * ((0.86 - y) / 0.67)],
  destra: ([x, y]) => [0.5 * ((x + 0.06) / 0.66), 0.5 + 0.5 * ((0.715 - y) / 0.425)],
  sinistra: ([x, y]) => [0.5 + 0.5 * (1 - (x + 0.06) / 0.66), 0.5 + 0.5 * ((0.715 - y) / 0.425)],
  manubrio: ([, y, z]) => [0.5 + 0.25 * (0.5 - z / 0.54), 0.25 * ((1.05 - y) / 0.23)],
  parafango: ([x, , z]) => [0.75 + 0.25 * (0.5 - z / 0.2), 0.25 * ((1.39 - x) / 0.37)],
  pedana: ([x, y]) => [0.5 + 0.5 * ((x - 0.44) / 0.42), 0.25 + 0.25 * ((0.27 - y) / 0.08)],
};
const dentro = f => p => f(p).map(v => F.clamp(v, 0, 1));

// ---- scudo

const petto = curva([
  [0.2, 0.872],
  [0.25, 0.953],
  [0.315, 0.985],
  [0.402, 1.028],
  [0.476, 1.072],
  [0.536, 1.1],
  [0.6, 1.13],
  [0.636, 1.146],
  [0.656, 1.138],
  [0.718, 1.098],
  [0.785, 1.044],
  [0.833, 0.994],
  [0.853, 0.952],
]);
const bordo = curva([
  [0.2, 0.822],
  [0.265, 0.836],
  [0.352, 0.876],
  [0.46, 0.914],
  [0.576, 0.946],
  [0.678, 0.964],
  [0.733, 0.967],
  [0.787, 0.955],
  [0.83, 0.925],
  [0.853, 0.9],
]);
const largo = curva([
  [0.2, 0.134],
  [0.25, 0.144],
  [0.4, 0.163],
  [0.55, 0.176],
  [0.66, 0.179],
  [0.72, 0.174],
  [0.77, 0.16],
  [0.81, 0.134],
  [0.838, 0.094],
  [0.853, 0.052],
]);
// fondo della nicchia dove stanno parafango e forcella
const nicchia = curva([
  [0.2, 0.862],
  [0.3, 0.91],
  [0.4, 0.932],
  [0.5, 0.946],
  [0.64, 0.972],
]);

function puntoScudo(y, z) {
  const w = largo(y);
  const q = Math.min(1, Math.abs(z) / w);
  const pieno = (1 - q ** 2.5) ** (1 / 2.2);
  // spigolo nostro: una piega che scende dalle spalle verso i gambali
  const piega =
    0.007 * Math.exp(-(((q - 0.62 - 0.5 * (0.7 - y)) / 0.1) ** 2)) * liscio(0.34, 0.5, y);
  const x = bordo(y) + (petto(y) - bordo(y)) * pieno + piega * (1 - q);
  const v = liscio(0.121, 0.104, Math.abs(z)) * liscio(0.63, 0.602, y);
  return [mix(x, Math.min(x, nicchia(y)), v), y, z];
}

const RIGHE_SCUDO = [
  ...passi(0.205, 0.588, 13),
  0.601,
  0.606,
  0.611,
  0.616,
  0.621,
  0.626,
  0.632,
  0.638,
  0.645,
  ...passi(0.657, 0.806, 9),
  0.822,
  0.832,
  0.841,
  0.848,
  0.853,
];
const COL_SCUDO = [
  ...passi(0, 0.52, 8),
  0.565,
  0.6,
  0.63,
  0.655,
  0.68,
  0.71,
  0.75,
  0.8,
  0.85,
  0.9,
  0.94,
  0.97,
  0.99,
  1,
];

function scudo() {
  const G = RIGHE_SCUDO.map(y => {
    const w = largo(y);
    // sotto la bocca le colonne si addensano sui fianchi della nicchia, che stanno a z fissa
    const dritto = liscio(0.66, 0.6, y);
    const zeta = k => k * mix(w, k < 0.75 ? 0.17 : mix(0.17, w, (k - 0.75) / 0.25), dritto);
    return COL_SCUDO.map(k => puntoScudo(y, Math.min(zeta(k), w)));
  });
  const mezzo = guscio(G, 0.0035, {
    mappa: MAPPA.scudo,
    tinta: [0, 0.25, 0],
    salda: '0',
    fuori: p => [p[0] - 0.8, 0, p[2] * 2],
  });
  const altro = guscio(
    G.map(r => r.map(([x, y, z]) => [x, y, -z])),
    0.0035,
    { mappa: MAPPA.scudo, tinta: [0, 0.25, 0], salda: '0', fuori: p => [p[0] - 0.8, 0, p[2] * 2] },
  );
  return [mezzo, altro];
}

// ---- retroscudo: plastica dietro lo scudo, con la pancia del serbatoio e il bauletto

const schiena = curva([
  [0.262, 0.775],
  [0.3, 0.806],
  [0.36, 0.836],
  [0.44, 0.85],
  [0.55, 0.862],
  [0.66, 0.888],
  [0.75, 0.9],
  [0.82, 0.893],
  [0.851, 0.888],
]);
const puntoRetro = (y, k) => {
  const w = largo(Math.min(0.853, y + 0.01 * liscio(0.76, 0.81, y))) - 0.0045;
  const q = Math.abs(k);
  return [mix(schiena(y), bordo(y) - 0.0015, q ** 4.2), y, k * w];
};

// contorno dello sportello, più stretto in basso; u, v nel quadrato, angoli tondi
const sportello = (u, v, k = 1) => {
  const m = Math.max(Math.abs(u), Math.abs(v));
  const g = m ? m / (Math.abs(u) ** 4.5 + Math.abs(v) ** 4.5) ** (1 / 4.5) : 0;
  const y = 0.5875 + v * g * (0.1395 + k * 0.008);
  return [y, u * g * (mix(0.07, 0.098, F.clamp((y - 0.44) / 0.295, 0, 1)) + (k - 1) * 0.008)];
};

function retroscudo() {
  const Q = passi(-1, 1, 26).map(k => elevato(k, 0.72));
  const righe = [...passi(0.264, 0.82, 18), 0.832, 0.842, 0.85];
  const fuori = () => [-1, 0.15, 0];
  const pelle = guscio(
    righe.map(y => Q.map(k => puntoRetro(y, k))),
    0.003,
    { fuori },
  );
  // bauletto: sportello in rilievo, più stretto in basso
  const sport = passi(-1, 1, 14).map(v =>
    passi(-1, 1, 14).map(u => {
      const m = Math.max(Math.abs(u), Math.abs(v));
      const [y, z] = sportello(u, v);
      const x = puntoRetro(y, z / (largo(y) - 0.0045))[0];
      return [x - 0.0005 - 0.011 * (1 - m ** 8) ** 0.5, y, z];
    }),
  );
  const tetto = curva([
    [-1, 0.846],
    [0, 0.853],
    [1, 0.846],
  ]);
  const cima = guscio(
    passi(0, 1, 4).map(t =>
      Q.map(k => {
        const a = puntoRetro(0.85, k);
        return [mix(a[0], 0.938, t), mix(0.85, tetto(k), t), mix(a[2], k * 0.049, t)];
      }),
    ),
    0.003,
    { fuori: () => [0, 1, 0] },
  );
  return [
    pezzo('plastica (antracite)', PLASTICA, [pelle, cima], 40),
    pezzo('plastica (sportello)', '#1b1d21', guscio(sport, 0.002, { fuori }), 40),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        F.scatola([0.881, 0.795, 0.012], [0.022, 0.05, 0.022], 0.005),
        tornio(
          [
            [0, 0.0001],
            [0.002, 0.015],
            [0.007, 0.0155],
            [0.009, 0.012],
            [0.009, 0.0001],
          ].reverse(),
          [0.9, 0.79, 0.055],
          [-1, 0.1, 0],
          20,
        ),
      ],
      35,
    ),
  ];
}

// ---- pedana e fascia bassa

const PED = { da: 0.424, a: 0.838, alta: 0.2635, larga: 0.146 };

function fascia() {
  // sezione a U sotto la pedana: fianco verticale che gira sul fondo
  const sez = [
    [1, 0.258],
    [1.008, 0.246],
    [1.006, 0.232],
    [0.985, 0.217],
    [0.93, 0.208],
    [0.8, 0.205],
    [0.6, 0.204],
    [0, 0.204],
  ];
  const X = passi(PED.da, PED.a - 0.0025, 14);
  const larga = x => mix(PED.larga, largo(0.215), liscio(0.7, 0.84, x));
  // davanti la fuga segue il bordo dello scudo
  const G = X.map(x =>
    sez.map(([k, y]) => [
      x + (bordo(y) - 0.003 - X.at(-1)) * liscio(0.7, X.at(-1), x),
      y,
      k * larga(x),
    ]),
  );
  const o = { mappa: dentro(MAPPA.pedana), salda: '1', fuori: p => [0, p[1] - 0.25, p[2]] };
  // il fondo dietro sale verso la fiancata
  G.forEach((r, i) =>
    r.forEach(p => (p[0] += 0.05 * liscio(3, 0, i) * F.clamp((0.258 - p[1]) / 0.054, 0, 1))),
  );
  const mezza = guscio(G, 0.003, o);
  return [
    mezza,
    guscio(
      G.map(r => r.map(([x, y, z]) => [x, y, -z])),
      0.003,
      o,
    ),
  ];
}

// rincalzo nero dietro la fuga tra fascia e scudo, chiuso sopra: di lì non si vede attraverso
function rincalzo() {
  const sez = [
    [0, 0.2575],
    [0.6, 0.2575],
    [1, 0.2575],
    [1.004, 0.246],
    [1.002, 0.233],
    [0.982, 0.2205],
    [0.92, 0.2125],
    [0.8, 0.2095],
    [0, 0.2085],
  ];
  const w = largo(0.215) - 0.0055;
  const giro = [
    ...sez.map(([k, y]) => [y, k * w]),
    ...sez
      .slice(1, -1)
      .reverse()
      .map(([k, y]) => [y, -k * w]),
  ];
  return botte([0.766, 0.8, bordo(0.23) + 0.012].map(x => giro.map(([y, z]) => [x, y, z])));
}

function pedana() {
  const n = 7;
  const larga = x => mix(PED.larga, 0.14, liscio(0.7, 0.84, x)) - 0.0005;
  const fondo = guscio(
    passi(PED.da, 0.773, 10).map(x =>
      passi(-1, 1, n * 2).map(k => [
        x,
        PED.alta + 0.004 * (1 - k ** 8) + 0.012 * liscio(0.735, 0.773, x) * (1 - k * k),
        k * larga(x),
      ]),
    ),
    0.0045,
    { fuori: () => [0, 1, 0] },
  );
  const righe = passi(0.622, 0.745, 8).map(x =>
    F.scatola([x, PED.alta + 0.0048, 0], [0.0045, 0.0024, 0.226], 0.001),
  );
  const viti = [0.61, 0.752].flatMap(x =>
    [1, -1].map(s => vite([x + 0.004, PED.alta + 0.004, s * 0.126], [0, 1, 0], 0.005, true)),
  );
  return [
    pezzo('gomma (pedana)', '#1c1e22', fondo, 40),
    pezzo('gomma (righe)', '#101113', righe, 30),
    pezzo('plastica (rincalzo)', NERO, rincalzo(), 40),
    pezzo('metallo (viti)', '#8b9097', viti, 40),
  ];
}

// ---- fiancate: una fascia sola che sale dalla pedana alla coda

// mezza pianta, dal centro davanti alla coda. Per ogni colonna: punto in alto e in basso
const ARCO = [
  // x alto, y alto, x basso, y basso, mezza larghezza
  [0.5, 0.501, 0.53, 0.3, 0.137],
  [0.46, 0.515, 0.475, 0.3, 0.14],
  [0.42, 0.532, 0.425, 0.303, 0.1415],
  [0.378, 0.551, 0.392, 0.338, 0.1415],
  [0.337, 0.571, 0.355, 0.383, 0.14],
  [0.296, 0.594, 0.31, 0.428, 0.138],
  [0.254, 0.617, 0.262, 0.471, 0.135],
  [0.207, 0.64, 0.214, 0.508, 0.131],
  [0.16, 0.66, 0.165, 0.543, 0.127],
  [0.089, 0.685, 0.09, 0.588, 0.119],
  [0.02, 0.698, 0.022, 0.621, 0.109],
  [-0.047, 0.704, -0.047, 0.641, 0.098],
];
const lungoArco = percorso(ARCO, 28);
const NASO = 9;

// t: 0 in basso, 1 in alto; j: colonna, prima il naso e poi il fianco
function puntoFianco(j, t) {
  const pancia = t < 0.62 ? 0.965 + 0.035 * Math.sin((t / 0.62) * 1.5708) : 1;
  // sopra la piega la fascia rientra: è la linea che corre fino alla coda
  const rientra = 0.02 * (Math.max(0, t - 0.62) / 0.38) ** 1.35;
  const [xa, ya, xb, yb, w] = lungoArco[Math.max(0, j - NASO)];
  const z = w * pancia - rientra;

  if (j >= NASO) {
    return [mix(xb, xa, t), mix(yb, ya, t), z];
  }

  const g = ((j / NASO) * Math.PI) / 2;
  const x0 = mix(xb, xa, t);
  const naso = mix(0.592, 0.545, t);
  return [
    x0 + (naso - x0) * Math.cos(g) ** 0.75,
    mix(yb, mix(ya - 0.016, ya, j / NASO), t),
    z * Math.sin(g) ** 0.72,
  ];
}

const COLONNE = Array.from({ length: NASO + lungoArco.length }, (_, i) => i);
const QUOTE = [...passi(0, 0.55, 7), 0.6, 0.64, 0.7, 0.8, 0.9, 1];

function fiancate() {
  const G = QUOTE.map(t => COLONNE.map(j => puntoFianco(j, t)));
  const fuori = p => [p[0] > 0.52 ? p[0] - 0.4 : 0, 0, p[2]];
  return [
    guscio(G, 0.0035, { mappa: MAPPA.destra, tinta: [0.56, 0.31, 0], salda: '0', fuori }),
    guscio(
      G.map(r => r.map(([x, y, z]) => [x, y, -z])),
      0.0035,
      { mappa: MAPPA.sinistra, tinta: [0.56, 0.31, 0], salda: '0', fuori },
    ),
  ];
}

// ---- sella

const sottoSella = curva([
  [-0.03, 0.772],
  [0.035, 0.748],
  [0.087, 0.717],
  [0.15, 0.694],
  [0.217, 0.673],
  [0.288, 0.655],
  [0.336, 0.65],
  [0.395, 0.655],
  [0.455, 0.673],
  [0.525, 0.694],
  [0.572, 0.704],
]);
const sopraSella = curva([
  [-0.03, 0.815],
  [0.0, 0.834],
  [0.03, 0.8385],
  [0.095, 0.825],
  [0.184, 0.798],
  [0.273, 0.773],
  [0.362, 0.764],
  [0.439, 0.7655],
  [0.515, 0.771],
  [0.55, 0.766],
  [0.572, 0.748],
]);
const largaSella = curva([
  [-0.03, 0.088],
  [0.0, 0.108],
  [0.06, 0.122],
  [0.2, 0.129],
  [0.33, 0.132],
  [0.46, 0.121],
  [0.54, 0.104],
  [0.572, 0.088],
]);

// a filo del fianco, dove la sella è più larga
const SERRATURA = [
  0.118,
  mix(sottoSella(0.118), sopraSella(0.118), 0.46),
  largaSella(0.118) - 0.003,
];

function sella() {
  const X = [
    -0.03,
    -0.0285,
    -0.024,
    -0.015,
    0,
    ...passi(0.02, 0.53, 24),
    0.545,
    0.557,
    0.565,
    0.57,
    0.572,
  ];
  const anelli = X.map(x => {
    // le teste si chiudono tonde
    const c = Math.min((x + 0.03) / 0.03, (0.572 - x) / 0.03, 1);
    const k = 0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - (1 - c) ** 2));
    const [a, b] = [sottoSella(x), sopraSella(x)];
    const m = mix(a, b, 0.42);
    const w = largaSella(x) * mix(0.8, 1, (k - 0.62) / 0.38);
    return passi(0, 360, 36)
      .slice(0, -1)
      .map(g => {
        const [co, se] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
        const su = se > 0;
        const y = m + (su ? (b - m) * elevato(se, 0.78) : (m - a) * elevato(se, 0.35)) * k;
        return [x, y, elevato(co, su ? 0.62 : 0.3) * w];
      });
  });
  return [
    pezzo('sella (nero)', '#1a1a1c', botte(anelli), 46),
    pezzo(
      'metallo (serratura)',
      '#b9bec3',
      tornio(
        [
          [0, 0.0095],
          [0.004, 0.0095],
          [0.005, 0.0075],
          [0.005, 0.0001],
        ],
        SERRATURA,
        [0, 0.1, 1],
        18,
      ),
      35,
    ),
  ];
}

// ---- sottosella: la plastica scura tra la fascia e la sella

function sottosella() {
  const col = COLONNE.map(j => {
    const p = puntoFianco(j, 0.93);
    const naso = j < NASO;
    const giu = [p[0] - (naso ? 0.0095 * Math.cos((j / NASO) * 1.57) : 0), p[1], p[2]];
    giu[2] = p[2] - 0.0095 * Math.min(1, j / 3);
    const x = naso ? mix(0.505, 0.527, Math.cos((j / NASO) * 1.57)) : Math.min(0.5, p[0] - 0.004);
    const y =
      p[0] > 0.03 || naso ? sottoSella(x) + 0.014 : mix(0.716, 0.752, liscio(-0.045, 0.03, p[0]));
    const w = naso
      ? 0.098 * Math.sin(((j / NASO) * Math.PI) / 2) ** 0.72
      : Math.min(giu[2] - 0.002, mix(0.098, 0.112, liscio(0.5, 0.3, x)));
    return [giu, [x, y, w]];
  });
  const G = passi(0, 1, 8).map(t =>
    col.map(([a, b]) => {
      const e = liscio(0, 1, t) * 0.5 + t * 0.5;
      return [mix(a[0], b[0], e), mix(a[1], b[1], t), mix(a[2], b[2], e)];
    }),
  );
  const o = { salda: '0', fuori: p => [p[0] > 0.48 ? 1 : 0, 0, p[2] * 6] };
  const mezza = guscio(G, 0.003, o);
  // zoccolo scuro tra la fascia rossa e la pedana
  const piede = [0, 0.35, 0.7, 1].map(t =>
    COLONNE.slice(0, NASO + 5).map(j => {
      const p = puntoFianco(j, 0.02);
      const f = 1.012 - 0.012 * t;
      const x = j < NASO ? p[0] + (1 - t) * 0.012 * Math.cos((j / NASO) * 1.57) : p[0];
      return [x, mix(0.2705, 0.2985, t), Math.min(0.1455, p[2] * f + 0.001)];
    }),
  );
  return [
    pezzo('plastica (antracite)', PLASTICA, [mezza, specchia(mezza)], 40),
    pezzo(
      'plastica (zoccolo)',
      '#1d2024',
      coppia(guscio(piede, 0.004, { ...o, fuori: p => [p[0] > 0.52 ? 1 : 0, 0, p[2] * 6] })),
      40,
    ),
  ];
}

// ---- coda

function portapacchi() {
  const alto = curva([
    [-0.262, 0.757],
    [-0.15, 0.751],
    [-0.04, 0.742],
    [0.03, 0.728],
    [0.086, 0.704],
  ]);
  const larga = curva([
    [-0.262, 0.066],
    [-0.235, 0.086],
    [-0.16, 0.112],
    [-0.05, 0.128],
    [0.086, 0.137],
  ]);
  // piastra piena dietro, due braccia lungo la sella davanti
  const piastra = passi(-0.262, -0.034, 14).map(x => {
    const w = larga(x);
    const h = 0.02;
    return [
      [x, alto(x) - h, w * 0.97],
      [x, alto(x) - 0.004, w],
      [x, alto(x), w - 0.005],
      [x, alto(x), -w + 0.005],
      [x, alto(x) - 0.004, -w],
      [x, alto(x) - h, -w * 0.97],
    ];
  });
  const braccio = passi(-0.034, 0.086, 9).map((x, i) => {
    const w = larga(x);
    const s = mix(0.02, 0.013, i / 9);
    const [a, b] = [alto(x), alto(x) - mix(0.02, 0.03, liscio(0, 6, i))];
    return [
      [x, b, w * 0.985],
      [x, a - 0.004, w],
      [x, a, w - 0.004],
      [x, a, w - s + 0.002],
      [x, b, w - s],
    ];
  });
  const righe = passi(-0.215, -0.06, 7).map(x =>
    F.scatola([x, alto(x) + 0.001, 0], [0.008, 0.003, larga(x) * 1.45], 0.001),
  );
  return [
    pezzo('plastica (antracite)', PLASTICA, [botte(piastra), coppia(botte(braccio)), righe], 32),
  ];
}

const pillola = (l, h, n = 12) => F.rettangolo(l, h, Math.min(l, h) / 2 - 0.0005, [0, 0], n);

function fanale() {
  const dove = x0 => (a, b, h) => [x0 - h + (b - 0) * 0.06, 0.678 + b, a];
  return [
    pezzo(
      'plastica (nero)',
      NERO,
      [
        rilievo(pillola(0.186, 0.07), 0.003, 0.014, dove(-0.05), 0.003),
        coppia(asta([-0.07, 0.676, 0.08], [-0.07, 0.675, 0.112], 0.0075, 10)),
      ],
      40,
    ),
    pezzo(
      'luce (rosso)',
      '#ff3a30',
      rilievo(pillola(0.15, 0.036), 0.012, 0.017, dove(-0.05), 0.001),
      40,
    ),
    pezzo(
      'lente (rosso)',
      '#b3101a',
      rilievo(pillola(0.176, 0.06), 0.013, 0.038, dove(-0.05), 0.011),
      50,
    ),
  ];
}

// frecce dietro: corpo scuro e lente arancione, tonde agli angoli
function frecceDietro() {
  const c = [-0.06, 0.675, 0.132];
  const dove = (a, b, h) => [c[0] - h, c[1] + b, c[2] + a];
  const giro = F.rettangolo(0.05, 0.046, 0.014, [0, 0], 5);
  const corpo = [
    [-0.012, 0.3],
    [-0.006, 0.6],
    [0.014, 0.88],
    [0.05, 1],
  ].map(([h, k]) => giro.map(([a, b]) => dove(a * k, b * k, h)));
  return [
    pezzo('plastica (grigio)', '#3a3f46', coppia(botte(corpo)), 45),
    pezzo(
      'luce (arancio)',
      '#ff8a1f',
      coppia(rilievo(F.rettangolo(0.03, 0.026, 0.008), 0.05, 0.054, dove, 0.001)),
      40,
    ),
    pezzo('lente (arancio)', '#ff8a1f', coppia(rilievo(giro, 0.0505, 0.077, dove, 0.009)), 50),
  ];
}

function portatarga() {
  // dorso e bordo del fianco, dal telaio alla punta
  const P = percorso(
    [
      [0.075, 0.606, 0.075, 0.598],
      [0.01, 0.63, 0.01, 0.583],
      [-0.055, 0.64, -0.045, 0.56],
      [-0.105, 0.617, -0.092, 0.543],
      [-0.138, 0.567, -0.133, 0.516],
      [-0.182, 0.516, -0.18, 0.463],
      [-0.235, 0.449, -0.232, 0.403],
      [-0.27, 0.41, -0.263, 0.382],
      [-0.299, 0.381, -0.293, 0.367],
    ],
    24,
  );
  const G = P.map(([x, y, a, b], i) => {
    const w = mix(0.088, 0.05, liscio(0.25, 0.9, i / (P.length - 1)));
    return passi(-1, 1, 16).map(k => {
      const q = Math.abs(k);
      const giu = q < 0.6 ? 0.07 * (q / 0.6) ** 2.5 : mix(0.07, 1, ((q - 0.6) / 0.4) ** 1.1);
      return [
        mix(x, a, giu),
        mix(y, b, giu),
        sgn(k) * w * Math.sin(Math.min(1, q / 0.72) * 1.5708) ** 0.8,
      ];
    });
  });
  const pelle = guscio(G, 0.003, { fuori: p => [-0.6, 0.5, 0] });
  // targa: cornice, foglio del gioco, viti e catarifrangente
  const c = [-0.2385, 0.476, 0];
  const su = unita([0.52, 0.86, 0]);
  const n = unita([-0.86, 0.52, 0]);
  const dove = (a, b, h) => [c[0] + su[0] * b + n[0] * h, c[1] + su[1] * b + n[1] * h, a];
  const [l, h] = [0.14, 0.122];
  const foglio = {
    p: [
      [-l / 2, h / 2],
      [l / 2, h / 2],
      [l / 2, -h / 2],
      [-l / 2, -h / 2],
    ].map(([a, b]) => dove(a, b, 0.0185)),
    t: [
      [0, 2, 1],
      [0, 3, 2],
    ],
    u: [
      [0, 0],
      [0.5, 0],
      [0.5, 1],
      [0, 1],
    ],
  };
  const catarifrangente = { x: -0.284, y: 0.4 };
  const giu = (a, b, k) => [
    catarifrangente.x + 0.72 * b - 0.69 * k,
    catarifrangente.y + 0.69 * b + 0.72 * k,
    a,
  ];
  return [
    pezzo(
      'plastica (antracite)',
      PLASTICA,
      [pelle, rilievo(F.rettangolo(l + 0.008, h + 0.008, 0.008), 0.004, 0.0175, dove, 0.002)],
      42,
    ),
    pezzo('decalcomanie', '#ffffff', rivolta(foglio, n), 30),
    pezzo(
      'luce (arancio)',
      '#e0541c',
      rilievo(F.rettangolo(0.076, 0.02, 0.002), 0.002, 0.009, giu, 0.001),
      30,
    ),
  ];
}

// ---- parafango a becco

function parafango() {
  const cima = curva([
    [1.02, 0.572],
    [1.08, 0.603],
    [1.139, 0.618],
    [1.196, 0.62],
    [1.259, 0.61],
    [1.323, 0.586],
    [1.386, 0.552],
  ]);
  const orlo = curva([
    [1.02, 0.45],
    [1.068, 0.479],
    [1.103, 0.507],
    [1.162, 0.532],
    [1.221, 0.549],
    [1.292, 0.558],
    [1.358, 0.555],
    [1.386, 0.548],
  ]);
  const larga = curva([
    [1.02, 0.097],
    [1.08, 0.099],
    [1.15, 0.097],
    [1.25, 0.081],
    [1.32, 0.057],
    [1.366, 0.031],
    [1.386, 0.014],
  ]);
  const X = [...passi(1.02, 1.35, 22), 1.36, 1.369, 1.377, 1.383, 1.3857];
  const G = X.map(x =>
    passi(-1, 1, 24).map(k => {
      const q = Math.abs(k);
      const tondo = Math.sqrt(1 - Math.max(0, (x - 1.35) / 0.036) ** 2);
      const cresta =
        0.004 * Math.exp(-((q / 0.16) ** 2)) * liscio(1.1, 1.22, x) * liscio(1.375, 1.31, x);
      return [
        x,
        mix(cima(x), orlo(x), q ** 2.3 * tondo) + cresta,
        sgn(k) * larga(x) * tondo * Math.sin(q * 1.5708) ** 0.95,
      ];
    }),
  );
  return [
    pezzo(
      'livrea',
      '#ffffff',
      guscio(G, 0.003, { mappa: dentro(MAPPA.parafango), fuori: () => [0, 1, 0] }),
      40,
    ),
  ];
}

// ---- manubrio

const manAvanti = curva([
  [0.83, 0.928],
  [0.866, 0.947],
  [0.888, 0.958],
  [0.906, 0.988],
  [0.93, 0.999],
  [0.955, 0.993],
  [0.985, 0.974],
  [1.005, 0.948],
  [1.018, 0.926],
]);
const manDietro = curva([
  [0.83, 0.884],
  [0.871, 0.864],
  [0.93, 0.842],
  [0.98, 0.822],
  [1.018, 0.812],
]);
const manSotto = curva([
  [0, 0.8585],
  [0.043, 0.859],
  [0.058, 0.869],
  [0.078, 0.89],
  [0.1, 0.92],
  [0.13, 0.95],
  [0.165, 0.97],
  [0.21, 0.979],
  [0.25, 0.98],
]);
const manSopra = curva([
  [0, 1.012],
  [0.07, 1.013],
  [0.12, 1.022],
  [0.17, 1.034],
  [0.21, 1.037],
  [0.25, 1.032],
]);

// sezione del coprimanubrio alla distanza z dal centro: [x, y] tutto intorno
function sezioneManubrio(z, k = 1) {
  const a = Math.abs(z);
  const [lo, hi] = [manSotto(a), manSopra(a)];
  const b = liscio(0.075, 0.17, a);
  const asse = mix(0.853, 0.812, liscio(0.14, 0.25, a));
  const mezzo = mix(0.052, 0.04, liscio(0.17, 0.25, a));
  const giro = passi(0, 1, 17).slice(1, -1);
  const lato = (v, s) => {
    const y = mix(lo, hi, v);
    const tondo = (1 - Math.abs(2 * v - 1) ** mix(5, 2.4, b)) ** (1 / 2.2);
    const pieno = s > 0 ? manAvanti(y) : manDietro(y);
    const cx = mix((manAvanti(y) + manDietro(y)) / 2, asse, b);
    const h = mix(Math.abs(pieno - (manAvanti(y) + manDietro(y)) / 2), mezzo, b);
    return [cx + s * h * tondo * k, mix((lo + hi) / 2, y, k)];
  };
  return [...giro.map(v => lato(v, 1)), ...[...giro].reverse().map(v => lato(v, -1))];
}

function coprimanubrio() {
  const Z = [
    ...passi(0, 0.043, 4),
    0.05,
    0.058,
    0.066,
    0.075,
    0.085,
    0.096,
    0.108,
    0.121,
    0.135,
    0.15,
    0.167,
    0.185,
    0.205,
    0.225,
    0.24,
    0.246,
  ];
  const tutti = [
    ...Z.slice(1)
      .map(z => -z)
      .reverse(),
    ...Z,
  ];
  const A = tutti.map(z =>
    sezioneManubrio(z, Math.abs(z) > 0.245 ? 0.9 : 1).map(([x, y]) => [x, y, z]),
  );
  const f = botte(A);
  f.u = f.p.map(dentro(MAPPA.manubrio));
  return [
    pezzo('livrea', '#ffffff', f, 40),
    pezzo(
      'plastica (nero)',
      NERO,
      [
        tornio(
          [
            [0, 0.0001],
            [0, 0.026],
            [0.045, 0.026],
            [0.045, 0.0001],
          ],
          [0.905, 0.83, 0],
          [0.02, 1, 0],
          24,
        ),
      ],
      35,
    ),
  ];
}

// faro a trapezio appoggiato sul muso: dove lo segue a distanza h
const sulMuso = (a, b, h) => {
  const y = 0.951 + b;
  const x = Math.min(
    ...[a].map(z => {
      const S = sezioneManubrio(z);
      const n = S.length / 2;
      let i = 0;

      while (i < n - 2 && S[i + 1][1] < y) {
        i++;
      }

      const t = F.clamp((y - S[i][1]) / (S[i + 1][1] - S[i][1]), 0, 1);
      return mix(S[i][0], S[i + 1][0], t);
    }),
  );
  // il vetro è quasi piano: segue il muso solo in parte
  return [mix(x, 0.993 - 1.3 * a * a - b * 0.3, 0.55) + h, y, a];
};
const trapezio = (l1, l2, h) =>
  percorso(
    [
      [-l2, -h],
      [0, -h * 1.02],
      [l2, -h],
      [l2 + (l1 - l2) * 0.55, 0],
      [l1, h * 0.94],
      [l1 * 0.9, h],
      [0, h * 1.03],
      [-l1 * 0.9, h],
      [-l1, h * 0.94],
      [-l2 - (l1 - l2) * 0.55, 0],
    ],
    40,
    true,
  ).slice(0, -1);

// superficie del trapezio, a righe: h altezza sul muso, giù ai bordi di `orlo`
const vetroFaro = (l1, l2, alto, h, orlo) =>
  rete(
    passi(-1, 1, 10).map(v =>
      passi(-1, 1, 18).map(u => {
        const w = mix(l2, l1, (v + 1) / 2) * (1 - 0.14 * Math.abs(v) ** 8);
        const k = (1 - Math.abs(u) ** 8) * (1 - Math.abs(v) ** 8);
        return sulMuso(u * w, v * alto, h - orlo * (1 - k));
      }),
    ),
  );

function faroDavanti() {
  return [
    pezzo('plastica (nero)', NERO, vetroFaro(0.081, 0.059, 0.0365, 0.0042, 0.012), 40),
    pezzo('metallo (parabola)', '#e8edf0', vetroFaro(0.075, 0.054, 0.032, 0.006, 0.003), 45),
    pezzo(
      'luce (bianco)',
      '#ffffff',
      rilievo(F.cerchio(0.014, 18), 0.005, 0.0085, sulMuso, 0.001),
      40,
    ),
    pezzo('cristallo', '#dceaf2', vetroFaro(0.077, 0.056, 0.034, 0.0135, 0.0105), 45),
    ...frecceDavanti(),
  ];
}

// frecce sotto le manopole: guscio scuro a goccia, lente davanti
function frecceDavanti() {
  const giro = percorso(
    [
      [-0.036, 0.024],
      [0, 0.0285],
      [0.036, 0.03],
      [0.04, 0.012],
      [0.026, -0.021],
      [0.006, -0.033],
      [-0.016, -0.02],
    ],
    26,
    true,
  ).slice(0, -1);
  const c = [0.878, 0.952, 0.178];
  const dove = (a, b, h) => [c[0] + h, c[1] + b, c[2] + a];
  const corpo = [
    [-0.052, 0.35],
    [-0.046, 0.62],
    [-0.028, 0.88],
    [0, 1],
  ].map(([h, k]) => giro.map(([a, b]) => dove(a * k, 0.012 + (b - 0.012) * k, h)));
  return [
    pezzo('plastica (frecce)', '#1c1e21', coppia(botte(corpo)), 45),
    pezzo(
      'luce (arancio)',
      '#ff8a1f',
      coppia(
        rilievo(
          giro.map(p => p.map(v => v * 0.55)),
          0,
          0.004,
          dove,
          0.001,
        ),
      ),
      40,
    ),
    pezzo('lente (arancio)', '#ff8a1f', coppia(rilievo(giro, 0.0005, 0.02, dove, 0.007)), 50),
  ];
}

function manubrio() {
  const [a, b] = [
    [0.806, 1.006, 0.236],
    [0.768, 1.001, 0.372],
  ];
  const d = unita(meno(b, a));
  const lungo = Math.hypot(...meno(b, a));
  const M1 = (() => {
    const P = [
      [0, 0.026],
      [0.005, 0.027],
      [0.009, 0.024],
      [0.011, 0.0165],
    ];

    for (let i = 0; i < 9; i++) {
      const s = 0.015 + i * 0.0122;
      P.push([s, 0.0165], [s + 0.002, 0.018], [s + 0.0085, 0.018], [s + 0.0105, 0.0165]);
    }

    P.push([lungo - 0.007, 0.0205], [lungo - 0.001, 0.0195], [lungo, 0.0001]);
    return tornio(P, a, d, 16);
  })();
  const leva = tubo(
    percorso(
      [
        [0.845, 1.008, 0.222],
        [0.868, 1.006, 0.25],
        [0.868, 1.003, 0.29],
        [0.856, 1.001, 0.33],
        [0.85, 1.0, 0.368],
      ],
      16,
    ),
    t => mix(0.0085, 0.0062, t),
    { lati: 8, schiaccia: 0.7 },
  );
  const tasto = (z, y) => F.scatola([0.806, y, z], [0.02, 0.012, 0.024], 0.003);
  return [
    pezzo('gomma (manopole)', GOMMA, coppia(M1), 40),
    pezzo('metallo (leve)', '#1a1b1d', coppia(leva), 45),
    pezzo('plastica (nero)', NERO, [tasto(0.2, 1.036), tasto(-0.2, 1.036)], 35),
  ];
}

function strumenti() {
  const dove = (a, b, h) => {
    const [s, c] = [Math.sin(0.55), Math.cos(0.55)];
    return [0.868 + b * c - h * s, 1.024 + b * s + h * c, a];
  };
  const vetro = {
    p: [
      [-0.05, 0.025],
      [0.05, 0.025],
      [0.05, -0.025],
      [-0.05, -0.025],
    ].map(([a, b]) => dove(a, b, 0.0125)),
    t: [
      [0, 1, 2],
      [0, 2, 3],
    ],
    u: [
      [0.5, 0],
      [1, 0],
      [1, 0.5],
      [0.5, 0.5],
    ],
  };
  return [
    pezzo(
      'plastica (nero)',
      NERO,
      rilievo(F.rettangolo(0.13, 0.064, 0.02, [0, 0], 6), -0.03, 0.012, dove, 0.004),
      40,
    ),
    pezzo('decalcomanie', '#ffffff', rivolta(vetro, [-0.5, 0.8, 0]), 30),
    pezzo(
      'cristallo',
      '#dceaf2',
      rilievo(F.rettangolo(0.108, 0.054, 0.012, [0, 0], 5), 0.013, 0.0155, dove, 0.001, false),
      40,
    ),
  ];
}

function sedeMychron() {
  const dove = (a, b, h) => {
    const [s, c] = [Math.sin(0.6), Math.cos(0.6)];
    return [0.872 + b * c - h * s, 1.022 + b * s + h * c, a];
  };
  return [
    pezzo(
      'plastica (nero)',
      NERO,
      rilievo(F.rettangolo(0.15, 0.07, 0.016, [0, 0], 6), -0.03, 0.014, dove, 0.004),
      40,
    ),
  ];
}

// ---- forcella: due steli con i foderi neri

const STELO = 0.072;
const inclina = (0.543 * 0.304) / 0.304; // x che si perde salendo di un metro
const lungoStelo = (y, dietro = 0.038) => ANT - dietro - (y - R) * inclina;

function forcella() {
  const p = y => [lungoStelo(y), y, STELO];
  const gamba = tubo([p(0.222), p(0.3), p(0.43)], 0.0165, { lati: 18 });
  const piede = [
    rilievo(
      [
        [-0.05, -0.02],
        [-0.02, -0.026],
        [0.012, -0.021],
        [0.022, 0],
        [0.012, 0.021],
        [-0.02, 0.034],
        [-0.055, 0.05],
      ],
      STELO - 0.012,
      STELO + 0.012,
      (a, b, h) => [ANT + a, R + b, h],
      0.004,
    ),
  ];
  const fodero = tornio(
    [
      [0, 0.0195],
      [0.004, 0.0222],
      [0.02, 0.0225],
      [0.082, 0.0218],
      [0.09, 0.018],
      [0.09, 0.0001],
    ],
    p(0.418),
    unita([-inclina, 1, 0]),
    22,
  );
  const tappo = tornio(
    [
      [-0.004, 0.0145],
      [0.014, 0.0145],
      [0.0165, 0.012],
      [0.0165, 0.0001],
    ],
    [ANT, R, STELO],
    [0, 0, 1],
    22,
  );
  const sopra = y => [lungoStelo(y), y, 0];
  return [
    pezzo('metallo (stelo destro)', GRIGIO, [gamba, piede], 38),
    pezzo('metallo (stelo sinistro)', '#8d9196', specchia(unisci(gamba, piede)), 38),
    pezzo('gomma (foderi)', '#202226', coppia(fodero), 40),
    pezzo('plastica (tappi)', NERO, coppia(tappo), 35),
    pezzo(
      'metallo (perno)',
      '#6d7278',
      [
        asta([ANT, R, -0.066], [ANT, R, 0.066], 0.0075, 12),
        asta([sopra(0.528)[0], 0.528, -0.076], [sopra(0.528)[0], 0.528, 0.076], 0.014, 12),
      ],
      35,
    ),
  ];
}

function pinza() {
  const c = [ANT - 0.108, R + 0.008];
  const giro = percorso(
    [
      [-0.03, 0.022],
      [-0.012, 0.04],
      [0.02, 0.032],
      [0.03, 0.004],
      [0.024, -0.03],
      [-0.008, -0.036],
      [-0.032, -0.016],
    ],
    22,
    true,
  ).slice(0, -1);
  const dove = (a, b, h) => [c[0] + a, c[1] + b, h];
  const cavo = percorso(
    [
      [c[0] - 0.02, c[1] + 0.034, 0.07],
      [c[0] - 0.045, c[1] + 0.06, 0.082],
      [c[0] - 0.075, c[1] + 0.12, 0.088],
      [c[0] - 0.105, c[1] + 0.2, 0.08],
      [c[0] - 0.132, c[1] + 0.29, 0.05],
    ],
    24,
  );
  return [
    pezzo(
      'metallo (pinza)',
      '#4c4a48',
      [
        rilievo(giro, 0.056, 0.082, dove, 0.005),
        rilievo(giro, 0.0425, 0.0465, dove, 0.002),
        F.scatola([c[0] - 0.02, c[1], 0.057], [0.02, 0.05, 0.014], 0.003),
      ],
      38,
    ),
    pezzo('gomma (tubo freno)', GOMMA, tubo(cavo, 0.0042, { lati: 8 }), 50),
  ];
}

// ---- ruote: tre razze sdoppiate

function gomma(c, i) {
  const w = LARGA[i];
  const T = 0.1905;
  const h = R - T;
  const O = [c, R, 0];
  const mezza = [
    [0, R],
    [w * 0.35, R - h * 0.025],
    [w * 0.6, R - h * 0.09],
    [w * 0.8, R - h * 0.2],
    [w * 0.92, R - h * 0.33],
  ];
  const centro = [
    ...mezza
      .slice(1)
      .map(([z, r]) => [-z, r])
      .reverse(),
    ...mezza,
  ];
  const fianco = tornio(
    [
      [w * 0.92, R - h * 0.33],
      [w * 0.985, R - h * 0.46],
      [w, R - h * 0.6],
      [w * 0.96, R - h * 0.78],
      [w * 0.86, R - h * 0.95],
      [w * 0.74, T - 0.002],
      [w * 0.6, T - 0.006],
    ],
    O,
    [0, 0, 1],
    56,
  );
  return [
    pezzo('battistrada', '#1b1c1e', tornio(centro, O, [0, 0, 1], 56, { mappa: true }), 60),
    pezzo('gomma (nero)', GOMMA, coppia(fianco), 50),
  ];
}

function cerchioRuota(c, i, gira) {
  const w = LARGA[i] * 0.76;
  const O = [c, R, 0];
  const canale = tornio(
    [
      [-w, 0.1915],
      [-w - 0.002, 0.187],
      [-w + 0.002, 0.18],
      [-w + 0.012, 0.171],
      [-0.008, 0.164],
      [0.008, 0.164],
      [w - 0.012, 0.171],
      [w - 0.002, 0.18],
      [w + 0.002, 0.187],
      [w, 0.1915],
      [w - 0.008, 0.184],
      [0, 0.17],
      [-w + 0.008, 0.184],
      [-w, 0.1915],
    ],
    O,
    [0, 0, 1],
    56,
  );
  // una razza: due bracci che si aprono verso il canale
  const razza = percorso(
    [
      [0.03, -0.02],
      [0.08, -0.021],
      [0.13, -0.0235],
      [0.156, -0.029],
      [0.1665, -0.039],
    ],
    10,
  );
  const contorno = [
    ...razza,
    [0.1705, -0.022],
    [0.166, -0.0135],
    [0.14, -0.0095],
    [0.1, -0.0045],
    [0.088, 0],
    [0.1, 0.0045],
    [0.14, 0.0095],
    [0.166, 0.0135],
    [0.1705, 0.022],
    ...[...razza].reverse().map(([a, b]) => [a, -b]),
  ];
  const dove = (a, b, h) => [c + a, R + b, h * mix(1, 0.62, liscio(0.05, 0.16, Math.hypot(a, b)))];
  const piena = [
    ...razza,
    [0.1705, -0.02],
    [0.1715, 0],
    [0.1705, 0.02],
    ...[...razza].reverse().map(([a, b]) => [a, -b]),
  ];
  const una = [
    rilievo(piena, 0, 0.011, dove, 0.002, false),
    rilievo(piena, 0, -0.011, dove, 0.002, false),
    rilievo(contorno, 0, 0.019, dove, 0.004, false),
    rilievo(contorno, 0, -0.019, dove, 0.004, false),
  ];
  const razze = gira.map(g => F.ruota(unisci(una), 2, g, O));
  const mozzo = tornio(
    [
      [-0.03, 0.0001],
      [-0.03, 0.03],
      [-0.026, 0.036],
      [0.026, 0.036],
      [0.03, 0.03],
      [0.03, 0.0001],
    ],
    O,
    [0, 0, 1],
    30,
  );
  return [pezzo('cerchio', '#aab4bf', [canale, razze, mozzo], 40)];
}

function discoDavanti() {
  const O = [ANT, R, 0];
  const anello = tornio(
    [
      [0.049, 0.058],
      [0.049, 0.1],
      [0.0535, 0.1],
      [0.0535, 0.058],
      [0.049, 0.058],
    ],
    O,
    [0, 0, 1],
    56,
  );
  const fori = passi(0, 360, 20)
    .slice(0, -1)
    .map((g, i) => {
      const a = g * F.GRADI;
      const r = [0.092, 0.079, 0.068][i % 3];
      return tornio(
        [
          [0, 0.0034],
          [0.0006, 0.0034],
          [0.0006, 0.0001],
        ],
        [ANT + Math.cos(a) * r, R + Math.sin(a) * r, 0.0533],
        [0, 0, 1],
        8,
      );
    });
  const campana = [
    tornio(
      [
        [0.028, 0.034],
        [0.047, 0.036],
        [0.05, 0.04],
        [0.05, 0.044],
      ],
      O,
      [0, 0, 1],
      30,
    ),
    M.girata(5, O, F.scatola([ANT + 0.052, R, 0.0515], [0.022, 0.013, 0.003], 0.001)),
  ];
  return [
    pezzo('metallo (disco)', '#8c8783', anello, 35),
    pezzo('metallo (fori)', '#191a1b', fori, 35),
    pezzo('metallo (campana)', '#77716a', campana, 35),
  ];
}

// dietro c'è un tamburo: il mozzo chiuso e la sua levetta
function tamburo() {
  const O = [0, R, 0];
  return [
    pezzo(
      'metallo (tamburo)',
      '#a5abb1',
      [
        tornio(
          [
            [0.03, 0.05],
            [0.034, 0.046],
            [0.037, 0.024],
            [0.042, 0.02],
            [0.042, 0.0001],
          ],
          O,
          [0, 0, 1],
          30,
        ),
        tornio(
          [
            [-0.028, 0.062],
            [-0.044, 0.064],
            [-0.046, 0.05],
          ],
          O,
          [0, 0, 1],
          30,
        ),
      ],
      35,
    ),
  ];
}

// ---- motore

const MOT = 0.01; // il motore sta attaccato alla ruota, più in alto delle quote delle foto
const morbido = (L, n = 48) => percorso(L, n, true).slice(0, -1);

function carter() {
  const giro = morbido([
    [0.41, 0.28],
    [0.4, 0.33],
    [0.362, 0.367],
    [0.3, 0.366],
    [0.2, 0.354],
    [0.1, 0.346],
    [0.03, 0.329],
    [-0.03, 0.29],
    [-0.053, 0.243],
    [-0.035, 0.198],
    [0.01, 0.175],
    [0.07, 0.176],
    [0.17, 0.192],
    [0.27, 0.2],
    [0.35, 0.203],
    [0.395, 0.225],
  ]);
  const dove = (a, b, h) => [a, b + MOT, h];
  const tondo = (x, y, z, r, alto) =>
    tornio(
      [
        [0, r + 0.006],
        [alto * 0.6, r],
        [alto, r - 0.006],
        [alto + 0.003, r * 0.5],
        [alto + 0.0035, 0.0001],
      ],
      [x, y + MOT, z],
      [0, 0, -1],
      34,
    );
  const stretto = morbido([
    [0.372, 0.29],
    [0.35, 0.336],
    [0.29, 0.342],
    [0.15, 0.322],
    [0.04, 0.3],
    [-0.022, 0.25],
    [0.0, 0.205],
    [0.07, 0.198],
    [0.2, 0.217],
    [0.32, 0.235],
  ]);
  const bulloni = giro
    .filter((_, i) => i % 5 === 0)
    .map(([x, y]) => vite([x, y + MOT, -0.128], [0, 0, -1], 0.0042));
  const pedale = tubo(
    percorso(
      [
        [0.266, 0.305, -0.158],
        [0.262, 0.303, -0.17],
        [0.23, 0.279, -0.176],
        [0.199, 0.257, -0.177],
        [0.16, 0.255, -0.177],
        [0.128, 0.26, -0.177],
      ],
      18,
    ),
    0.0075,
    { lati: 10, schiaccia: 0.8 },
  );
  const gommino = tornio(
    [
      [0, 0.0001],
      [0, 0.009],
      ...passi(0, 5, 5).flatMap(i => [
        [0.004 + i * 0.009, 0.0105],
        [0.009 + i * 0.009, 0.0105],
        [0.0115 + i * 0.009, 0.0085],
      ]),
      [0.062, 0.0001],
    ],
    [0.128, 0.274, -0.177],
    [1, 0.06, 0],
    12,
  );
  return [
    pezzo(
      'metallo (carter)',
      ALLU,
      [
        rilievo(giro, -0.056, -0.128, dove, 0.008),
        rilievo(stretto, -0.12, -0.148, dove, 0.012),
        tondo(0.062, 0.25, -0.145, 0.047, 0.012),
        tondo(0.32, 0.292, -0.145, 0.036, 0.008),
        // blocco davanti alla ruota
        rilievo(
          morbido([
            [0.392, 0.25],
            [0.386, 0.33],
            [0.345, 0.362],
            [0.3, 0.352],
            [0.272, 0.31],
            [0.272, 0.25],
            [0.3, 0.212],
            [0.36, 0.206],
          ]),
          -0.058,
          0.048,
          dove,
          0.004,
        ),
      ],
      38,
    ),
    pezzo('metallo (viti)', '#8a7a68', bulloni, 30),
    pezzo(
      'metallo (pedalina)',
      '#17181a',
      [
        pedale,
        asta([0.266, 0.305, -0.145], [0.266, 0.305, -0.178], 0.011, 16),
        asta([0.128, 0.258, -0.177], [0.128, 0.288, -0.177], 0.0085, 12),
      ],
      40,
    ),
    pezzo(
      'gomma (nero)',
      GOMMA,
      [
        gommino,
        tornio(
          [
            [0, 0.021],
            [0.004, 0.0205],
            [0.005, 0.0001],
          ],
          [0.36, 0.243, -0.128],
          [0, 0, -1],
          24,
        ),
      ],
      40,
    ),
  ];
}

function filtro() {
  const giro = morbido(
    [
      [0.3, 0.384],
      [0.262, 0.418],
      [0.205, 0.458],
      [0.145, 0.488],
      [0.08, 0.496],
      [0.028, 0.474],
      [0.006, 0.42],
      [-0.004, 0.375],
      [0.03, 0.361],
      [0.12, 0.366],
      [0.22, 0.373],
    ],
    44,
  );
  const dove = (a, b, h) => [a, b + MOT, h];
  return [
    pezzo(
      'plastica (nero)',
      '#1a1c1f',
      [
        rilievo(giro, -0.105, -0.15, dove, 0.012),
        tubo(
          percorso(
            [
              [0.24, 0.42, -0.108],
              [0.285, 0.418, -0.07],
              [0.32, 0.41, -0.02],
              [0.336, 0.395, 0],
            ],
            14,
          ),
          0.0205,
          { lati: 14 },
        ),
      ],
      42,
    ),
    pezzo(
      'metallo (viti)',
      '#3a3c40',
      [
        [0.268, 0.4],
        [0.148, 0.468],
        [0.045, 0.466],
        [0.02, 0.39],
        [0.14, 0.384],
      ].map(([x, y]) => vite([x, y + MOT, -0.1495], [0, 0, -1], 0.004, true)),
      30,
    ),
  ];
}

function cilindro() {
  // coricato in avanti, sotto la fiancata
  const dove = x => (a, b, h) => [x + h, 0.283 + b, a];
  const alette = passi(0, 7, 7).map(i =>
    rilievo(F.rettangolo(0.096, 0.092, 0.012, [0, 0], 3), 0, 0.0026, dove(0.4 + i * 0.0072), 0),
  );
  return [
    pezzo('metallo (alette)', '#5d6268', alette, 30),
    pezzo(
      'metallo (cilindro)',
      '#74797f',
      tornio(
        [
          [0.006, 0.0001],
          [0.006, 0.034],
          [0.056, 0.034],
          [0.06, 0.0001],
        ],
        [0.39, 0.283, 0],
        [1, 0, 0],
        24,
      ),
      35,
    ),
  ];
}

function volano() {
  const O = [0.322, 0.314 + MOT, 0];
  const lame = passi(-0.028, 0.028, 5).map(b => {
    const l = Math.sqrt(0.036 ** 2 - b * b);
    return F.scatola([O[0], O[1] + b, 0.118], [l * 2, 0.0042, 0.008], 0.001);
  });
  return [
    pezzo(
      'plastica (nero)',
      '#1a1b1e',
      [
        tornio(
          [
            [0.05, 0.078],
            [0.092, 0.078],
            [0.106, 0.07],
            [0.116, 0.048],
            [0.119, 0.038],
            [0.11, 0.036],
            [0.106, 0.0001],
          ],
          O,
          [0, 0, 1],
          44,
        ),
        lame,
      ],
      40,
    ),
  ];
}

function marmitta() {
  const giro = morbido([
    [0.234, 0.374],
    [0.19, 0.384],
    [0.1, 0.401],
    [-0.02, 0.42],
    [-0.058, 0.408],
    [-0.074, 0.37],
    [-0.068, 0.335],
    [-0.03, 0.312],
    [0.06, 0.278],
    [0.15, 0.246],
    [0.205, 0.232],
    [0.222, 0.254],
    [0.237, 0.31],
  ]);
  const dove = (a, b, h) => [a, b + MOT, h];
  const c = [0.093, 0.334];
  const [s, k] = [Math.sin(-0.16), Math.cos(-0.16)];
  const scudetto = (a, b, h) => [c[0] + a * k - b * s, c[1] + a * s + b * k + MOT, h];
  const paracalore = [
    [-0.13, 0.046],
    [0.118, 0.044],
    [0.128, 0.03],
    [0.12, -0.05],
    [0.105, -0.058],
    [-0.115, -0.018],
    [-0.13, -0.004],
  ];
  const curva1 = percorso(
    [
      [0.442, 0.25, 0.012],
      [0.45, 0.222, 0.035],
      [0.436, 0.208, 0.062],
      [0.405, 0.206, 0.08],
      [0.33, 0.21, 0.088],
      [0.25, 0.218, 0.09],
      [0.21, 0.24, 0.09],
      [0.19, 0.265, 0.09],
    ],
    34,
  );
  return [
    pezzo(
      'metallo (marmitta)',
      '#1b1b1d',
      [rilievo(giro, 0.052, 0.128, dove, 0.014), tubo(curva1, 0.0125, { lati: 14 })],
      42,
    ),
    pezzo(
      'metallo (paracalore)',
      '#2c2d30',
      [
        rilievo(morbido(paracalore, 40), 0.129, 0.1345, scudetto, 0.002),
        tubo(
          [
            [0.225, 0.212, 0.089],
            [0.415, 0.2055, 0.08],
          ],
          0.0195,
          { lati: 18 },
        ),
      ],
      40,
    ),
    pezzo(
      'plastica (feritoie)',
      '#050506',
      passi(-0.095, 0.092, 6).map(a =>
        rilievo(
          F.rettangolo(0.0085, 0.038, 0.004, [0, 0], 3).map(([x, y]) => [
            a + x + y * 0.25,
            y + 0.012 - a * 0.06,
          ]),
          0.134,
          0.1348,
          scudetto,
          0,
        ),
      ),
      30,
    ),
  ];
}

function ammortizzatore() {
  const A = M.ammortizzatore([-0.004, 0.348, -0.079], [0.082, 0.598, -0.079], 0.0205, 8, 0.0036);
  const b = [0.082, 0.598, -0.079];
  return [
    pezzo('metallo (molla)', '#141517', A.molla, 50),
    pezzo(
      'metallo (corpo)',
      '#1f2124',
      [A.corpo, M.occhiello([-0.004, 0.348, -0.079], 0.011, 0.02)],
      40,
    ),
    pezzo('metallo (stelo)', '#c7ccd1', A.stelo, 40),
    pezzo(
      'plastica (fodero)',
      PLASTICA,
      tornio(
        [
          [0, 0.0235],
          [0.004, 0.0255],
          [0.1, 0.0255],
          [0.106, 0.018],
          [0.106, 0.0001],
        ],
        b,
        unita(meno([-0.004, 0.348, -0.079], b)),
        22,
      ),
      40,
    ),
  ];
}

function telaio() {
  const O = [0, R];
  // parafanghino sulla ruota, fissato al motore
  const P = passi(128, 22, 22).map(g => [
    O[0] + Math.cos(g * F.GRADI) * 0.268,
    O[1] + Math.sin(g * F.GRADI) * 0.268,
  ]);
  const G = P.map(([x, y], i) =>
    passi(-1, 1, 10).map(k => {
      const f = 1 - 0.03 * k ** 4;
      return [O[0] + (x - O[0]) * f, O[1] + (y - O[1]) * f, k * mix(0.034, 0.05, liscio(0, 5, i))];
    }),
  );
  const tubi = [1, -1].map(s =>
    tubo(
      percorso(
        [
          [-0.05, 0.655, s * 0.07],
          [0.12, 0.628, s * 0.075],
          [0.27, 0.56, s * 0.078],
          [0.38, 0.46, s * 0.078],
          [0.44, 0.35, s * 0.075],
          [0.52, 0.236, s * 0.07],
          [0.7, 0.224, s * 0.06],
        ],
        30,
      ),
      0.0125,
      { lati: 10 },
    ),
  );
  // cavalletto chiuso: in gara non si vede aperto
  const cav = [1, -1].map(s =>
    tubo(
      percorso(
        [
          [0.385, 0.184, s * 0.045],
          [0.33, 0.166, s * 0.06],
          [0.23, 0.15, s * 0.066],
          [0.185, 0.146, s * 0.076],
        ],
        16,
      ),
      0.0078,
      { lati: 9 },
    ),
  );
  return [
    pezzo(
      'plastica (parafanghino)',
      '#1c1e21',
      guscio(G, 0.003, { fuori: p => [p[0], p[1] - R, 0] }),
      40,
    ),
    pezzo(
      'metallo (telaio)',
      '#1b1c1f',
      [tubi, asta([0.385, 0.184, -0.06], [0.385, 0.184, 0.06], 0.009, 12)],
      40,
    ),
    pezzo('metallo (cavalletto)', '#3b3836', cav, 40),
  ];
}

// ---- dettagli: si aggiungono ai pezzi già fatti qui sopra

const FUGA = '#08090a';
const specchio = L => L.map(([x, y, z]) => [x, y, -z]);
const filo = (P, r, lati = 4) => tubo(P, r, { lati });
const due = L => [L, specchio(L)];
const vitina = (c, dir, r = 0.0038) =>
  tornio(
    [
      [-0.001, r],
      [r * 0.4, r * 0.85],
      [r * 0.45, r * 0.4],
      [r * 0.2, 0.0001],
    ],
    c,
    dir,
    8,
  );

// punto dello scudo alzato di h
const suScudo = (y, z, h) => {
  const e = 0.002;
  const n = unita(
    croce(
      meno(puntoScudo(y + e, z), puntoScudo(y - e, z)),
      meno(puntoScudo(y, z + e), puntoScudo(y, z - e)),
    ),
  );
  return piu(puntoScudo(y, z), n, n[0] < 0 ? -h : h);
};

// presa d'aria nostra: due tagli che scendono verso il centro, con il labbro in tinta
function presa() {
  const labbri = [];
  const fondi = [];

  for (const l of [1, -1]) {
    const dove = (u, v, h) =>
      suScudo(0.722 + 0.024 * u + 0.0075 * v * (0.55 + 0.45 * u), l * mix(0.012, 0.082, u), h);
    const giro = percorso(
      [
        [0, 0],
        [0.06, 0.9],
        [0.5, 1],
        [0.95, 1],
        [1, 0],
        [0.95, -1],
        [0.5, -1],
        [0.06, -0.9],
      ],
      24,
      true,
    );
    labbri.push(
      tubo(
        giro.map(([u, v]) => dove(u, v, 0.0008)),
        0.0021,
        { lati: 5, chiuso: true },
      ),
    );
    fondi.push(
      rete(
        passi(0.02, 0.98, 10).map(u =>
          [-0.94, 0, 0.94].map(v => dove(u, v * Math.min(1, 6 * u, 8 * (1 - u) + 0.3), 0.0006)),
        ),
      ),
    );
  }

  const f = unisci(labbri);
  f.u = f.p.map(dentro(MAPPA.scudo));
  return [pezzo('livrea', '#ffffff', f, 60), pezzo('plastica (fondo)', FUGA, fondi, 40)];
}

// fughe tra i pannelli della fascia: davanti sugli spigoli e prima della coda
function fughe() {
  const linea = (j, da, a) =>
    passi(da, a, 10).map(t => {
      const q = puntoFianco(j, t);
      return j < NASO ? [q[0] + 0.0002, q[1], q[2] + 0.0002] : [q[0], q[1], q[2] + 0.0002];
    });
  const coda = NASO + 22;
  const perno = puntoFianco(NASO + 1, 0.09);
  return [
    pezzo(
      'plastica (fuga)',
      FUGA,
      [...due(linea(4, 0.01, 0.99)), ...due(linea(coda, 0.02, 0.98))].map(L => filo(L, 0.0009)),
      60,
    ),
    pezzo(
      'metallo (viti)',
      '#8b9097',
      coppia(vitina([perno[0], perno[1], perno[2]], [0, 0, 1])),
      40,
    ),
  ];
}

// cuciture della sella, bordino in basso, gancio di chiusura davanti
function cuciture() {
  const taglio = (x, dx) =>
    passi(4, 176, 22).map(g => {
      const [co, se] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
      const X = x + dx * se;
      const [a, b] = [sottoSella(X), sopraSella(X)];
      const m = mix(a, b, 0.42);
      return [
        X,
        m + (b - m) * elevato(se, 0.78) + 0.0004,
        elevato(co, 0.62) * (largaSella(X) + 0.0004),
      ];
    });
  const bordino = passi(0.03, 0.536, 26).map(x => {
    const [a, b] = [sottoSella(x), sopraSella(x)];
    return [x, mix(a, b, 0.1), largaSella(x) + 0.0002];
  });
  return [
    pezzo(
      'sella (cuciture)',
      '#4a4a4c',
      [filo(taglio(0.018, -0.012), 0.0011), filo(taglio(0.536, 0.012), 0.0011)],
      60,
    ),
    pezzo(
      'sella (bordino)',
      '#0e0e10',
      due(bordino).map(L => filo(L, 0.0022, 5)),
      60,
    ),
    pezzo(
      'plastica (ghiera)',
      NERO,
      tornio(
        [
          [-0.004, 0.0165],
          [0.002, 0.0165],
          [0.0035, 0.0145],
          [0.0035, 0.009],
        ],
        SERRATURA,
        [0, 0.1, 1],
        20,
      ),
      40,
    ),
  ];
}

function gancio() {
  const tappi = [
    [0.3, 0.626],
    [0.335, 0.618],
  ];
  return [
    pezzo(
      'plastica (gancio)',
      NERO,
      [
        F.scatola([0.533, 0.655, 0], [0.012, 0.052, 0.024], 0.004),
        filo(
          percorso(
            [
              [0.537, 0.64, 0],
              [0.551, 0.632, 0],
              [0.553, 0.648, 0],
            ],
            6,
          ),
          0.0035,
          6,
        ),
      ],
      40,
    ),
    pezzo(
      'plastica (tappini)',
      '#15171a',
      coppia(unisci(tappi.map(([x, y]) => vitina([x, y, zetaSotto(x, y)], [0, 0.1, 1], 0.0068)))),
      40,
    ),
  ];
}

// larghezza del sottosella nel punto x, y: la stessa interpolazione di sottosella()
function zetaSotto(x, y) {
  let meglio = [1, 0];

  for (let j = NASO; j < COLONNE.length; j++) {
    const p = puntoFianco(j, 0.93);
    const X = Math.min(0.5, p[0] - 0.004);
    const alto = sottoSella(X) + 0.014;
    const t = F.clamp((y - p[1]) / (alto - p[1]), 0, 1);
    const e = liscio(0, 1, t) * 0.5 + t * 0.5;
    const giu = p[2] - 0.0095;
    const d = Math.abs(mix(p[0], X, e) - x);

    if (d < meglio[0]) {
      meglio = [d, mix(giu, Math.min(giu - 0.002, mix(0.098, 0.112, liscio(0.5, 0.3, X))), e)];
    }
  }

  return meglio[1];
}

// retroscudo: fuga e serratura dello sportello, tappo del serbatoio, chiavi
function chiavi() {
  const k = (y, z) => puntoRetro(y, z / (largo(y) - 0.0045))[0];
  const giro = passi(0, 360, 44).map(g => {
    const [a, b] = [Math.cos(g * F.GRADI), Math.sin(g * F.GRADI)];
    const m = Math.max(Math.abs(a), Math.abs(b));
    return sportello(a / m, b / m, 2);
  });
  const anello = passi(0, 360, 14).map(g => [
    0.874,
    0.762 + Math.sin(g * F.GRADI) * 0.013,
    0.055 + Math.cos(g * F.GRADI) * 0.013,
  ]);
  return [
    pezzo(
      'plastica (fuga)',
      FUGA,
      tubo(
        giro.map(([y, z]) => [k(y, z) - 0.0006, y, z]),
        0.0016,
        { lati: 4, chiuso: true },
      ),
      60,
    ),
    pezzo(
      'metallo (chiavi)',
      '#c9cdd1',
      [
        F.scatola([0.878, 0.787, 0.055], [0.022, 0.012, 0.0022], 0.001),
        tubo(anello, 0.0011, { lati: 4, chiuso: true }),
        F.scatola([0.872, 0.731, 0.057], [0.0022, 0.038, 0.009], 0.001),
        vitina([k(0.715, 0) - 0.0115, 0.715, 0], [-1, 0, 0], 0.007),
      ],
      35,
    ),
    pezzo(
      'plastica (tappo)',
      NERO,
      tornio(
        [
          [-0.012, 0.021],
          [0.004, 0.0215],
          [0.009, 0.0195],
          [0.01, 0.0001],
        ],
        [0.888, 0.822, -0.066],
        [-0.8, 0.5, -0.1],
        20,
      ),
      40,
    ),
  ];
}

// manubrio: fuga tra i due gusci, viti incassate, interruttori
function comandi() {
  const fuga = l =>
    passi(0.085, 0.244, 12).map(z => {
      const S = sezioneManubrio(z);
      return [S[8][0] + 0.0002, S[8][1], l * z];
    });
  const dietro = (y, z) => {
    const S = sezioneManubrio(z).slice(16);
    const q = S.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a));
    return [q[0], q[1], z];
  };
  const viti = [
    [0.9, 0.05],
    [0.945, 0.085],
    [0.985, 0.13],
  ].flatMap(([y, z]) => [1, -1].map(l => vitina(dietro(y, l * z), [-1, 0, 0], 0.0045)));
  return [
    pezzo(
      'plastica (fuga)',
      FUGA,
      [fuga(1), fuga(-1)].map(L => filo(L, 0.0009)),
      60,
    ),
    pezzo('plastica (viti)', '#1a1b1d', viti, 40),
  ];
}

const tasti = () => [
  pezzo(
    'plastica (giallo)',
    '#f2c414',
    F.scatola([0.772, 1.006, -0.205], [0.012, 0.011, 0.024], 0.003),
    40,
  ),
  pezzo(
    'plastica (rosso)',
    '#b3121b',
    F.scatola([0.772, 1.006, 0.205], [0.012, 0.011, 0.02], 0.003),
    40,
  ),
];

// righe del vetro del faro
const righeFaro = () => [
  pezzo(
    'metallo (righe del vetro)',
    '#cfd8de',
    passi(-0.06, 0.06, 8).map(a =>
      filo(
        passi(-0.021, 0.021, 4).map(b => sulMuso(a * (0.9 + b * 4), b, 0.0118)),
        0.0006,
        3,
      ),
    ),
    60,
  ),
];

// coda: viti del fanale, della targa, nervatura del portapacchi
const vitiFanale = () => [
  pezzo(
    'metallo (viti)',
    '#6d7278',
    [0.055, -0.055].map(z => vitina([-0.0878, 0.678, z], [-1, 0, 0], 0.0042)),
    40,
  ),
];
const vitiTarga = () => {
  const su = unita([0.52, 0.86, 0]);
  const n = unita([-0.86, 0.52, 0]);
  return [
    pezzo(
      'metallo (viti)',
      '#a9aeb3',
      [
        [0.058, 0.049],
        [-0.058, 0.049],
        [0.058, -0.049],
        [-0.058, -0.049],
      ].map(([z, b]) =>
        vitina(
          [-0.2385 + su[0] * b + n[0] * 0.019, 0.476 + su[1] * b + n[1] * 0.019, z],
          n,
          0.0034,
        ),
      ),
      40,
    ),
  ];
};

// valvole con i tappini rossi
function valvola(c, g, i) {
  const a = g * F.GRADI;
  const d = [Math.cos(a), Math.sin(a), 0];
  const p = r => [c + d[0] * r, R + d[1] * r, 0.0];
  const fuori = i ? -0.55 : 0.45;
  const v = unita([-d[0], -d[1], fuori]);
  const base = p(0.165);
  return [
    pezzo('gomma (valvola)', GOMMA, asta(base, piu(base, v, 0.017), 0.0038, 8), 40),
    pezzo(
      'metallo (tappino)',
      '#c0141c',
      asta(piu(base, v, 0.016), piu(base, v, 0.029), 0.0042, 8),
      40,
    ),
  ];
}

// staffe e viti della pinza sullo stelo destro
function staffe() {
  const c = [ANT - 0.108, R + 0.008];
  const orecchie = [0.034, -0.03].map(b => {
    const a = [c[0] + 0.012, c[1] + b, 0.0775];
    return asta(a, [lungoStelo(a[1]) - 0.0145, a[1] + 0.004, 0.0775], 0.0072, 10);
  });
  return [
    pezzo('metallo (staffe)', GRIGIO, orecchie, 40),
    pezzo(
      'metallo (viti)',
      '#8b9097',
      [
        [0.034, 0.012],
        [-0.03, 0.012],
      ].map(([b, a]) => vite([c[0] + a, c[1] + b, 0.0835], [0, 0, 1], 0.0052)),
      35,
    ),
  ];
}

// marmitta: giunta saldata dei gusci, viti, staffa e codino
function finiMarmitta() {
  const bordo = morbido([
    [0.236, 0.374],
    [0.19, 0.3865],
    [0.1, 0.4035],
    [-0.02, 0.4225],
    [-0.0605, 0.41],
    [-0.0765, 0.37],
    [-0.0705, 0.334],
    [-0.031, 0.3095],
    [0.06, 0.2755],
    [0.15, 0.2435],
    [0.206, 0.2295],
    [0.2245, 0.2535],
    [0.2395, 0.31],
  ]).map(([x, y]) => [x, y + MOT, 0.088]);
  return [
    pezzo(
      'metallo (giunta)',
      '#111113',
      tubo([...bordo, bordo[0]], 0.0028, { lati: 5, chiuso: true }),
      50,
    ),
    pezzo(
      'metallo (viti)',
      '#6b6f74',
      [
        [-0.022, 0.382, 0.1345],
        [0.075, 0.322, 0.1345],
        [0.195, 0.345, 0.1345],
      ]
        .map(p => vite([p[0], p[1] + MOT, p[2]], [0, 0, 1], 0.0042))
        .concat([
          vite([0.25, 0.212, 0.107], [0, 0, 1], 0.004),
          vite([0.39, 0.2065, 0.1], [0, 0, 1], 0.004),
        ]),
      35,
    ),
    pezzo(
      'metallo (codino)',
      '#141416',
      tubo(
        [
          [-0.05, 0.36, 0.07],
          [-0.088, 0.352, 0.07],
        ],
        0.0085,
        { lati: 12, tappi: false },
      ),
      40,
    ),
  ];
}

// motore: alette sul basamento, tappo dell'olio, tirante del freno dietro, tubo benzina
function finiMotore() {
  const dove = (a, b, h) => [a, b + MOT, h];
  const nervo = (a, b) =>
    rilievo([a, b, [b[0], b[1] - 0.004], [a[0], a[1] - 0.004]], -0.146, -0.1505, dove, 0.001);
  return [
    pezzo(
      'metallo (nervature)',
      '#a4aab0',
      [nervo([0.115, 0.318], [0.265, 0.336]), nervo([0.115, 0.309], [0.25, 0.3255])],
      35,
    ),
    pezzo(
      'metallo (tirante)',
      '#23262a',
      filo(
        [
          [-0.03, 0.166, -0.062],
          [0.12, 0.17, -0.062],
          [0.4, 0.194, -0.066],
        ],
        0.0028,
        6,
      ),
      50,
    ),
    pezzo(
      'metallo (registro)',
      '#b9bec3',
      asta([-0.045, 0.1655, -0.062], [-0.018, 0.1665, -0.062], 0.0045, 6),
      35,
    ),
  ];
}
const tuboBenzina = () => [
  pezzo(
    'gomma (tubo benzina)',
    '#8d8a72',
    filo(
      percorso(
        [
          [0.12, 0.585, 0.05],
          [0.155, 0.53, 0.066],
          [0.2, 0.478, 0.07],
          [0.262, 0.44, 0.052],
          [0.315, 0.425, 0.02],
        ],
        18,
      ),
      0.0036,
      6,
    ),
    50,
  ),
];
const vitiVolano = () => [
  pezzo(
    'metallo (viti)',
    '#6b6f74',
    [40, 160, 280].map(g =>
      vite(
        [0.322 + Math.cos(g * F.GRADI) * 0.069, 0.324 + Math.sin(g * F.GRADI) * 0.069, 0.1045],
        [0, 0, 1],
        0.004,
      ),
    ),
    35,
  ),
];

// ---- file

const verniciato = f => pezzo('livrea', '#ffffff', f, 40);

const pezzi = {
  'scudo': [verniciato(scudo()), ...presa()],
  'retroscudo': [...retroscudo(), ...chiavi()],
  'pedana': pedana(),
  'fiancate': [verniciato([fiancate(), fascia()]), ...fughe()],
  'sottosella': [...sottosella(), ...gancio()],
  'sella': [...sella(), ...cuciture()],
  'portapacchi': portapacchi(),
  'fanale-posteriore': [...fanale(), ...vitiFanale()],
  'fari': frecceDietro(),
  'portatarga__targa': [...portatarga(), ...vitiTarga()],
  'telaio': [...telaio(), ...tuboBenzina()],
  'carter': [...carter(), ...finiMotore()],
  'cilindro': cilindro(),
  'filtro-aria': filtro(),
  'volano': [...volano(), ...vitiVolano()],
  'marmitta': [...marmitta(), ...finiMarmitta()],
  'ammortizzatore': ammortizzatore(),
  'sterzo-parafango': parafango(),
  'sterzo-coprimanubrio': [...coprimanubrio(), ...comandi()],
  'sterzo-manubrio': [...manubrio(), ...tasti()],
  'sterzo-fari': [...faroDavanti(), ...righeFaro()],
  'sterzo-strumenti__senza-mychron': strumenti(),
  'sterzo-sede-mychron__mychron': sedeMychron(),
  'sterzo-forcella': forcella(),
  'sterzo-pinza-freno': [...pinza(), ...staffe()],
  'ruota-anteriore-gomma': gomma(ANT, 0),
  'ruota-anteriore-cerchio': [...cerchioRuota(ANT, 0, [60, 180, 300]), ...valvola(ANT, 122, 0)],
  'ruota-anteriore-disco': discoDavanti(),
  'ruota-posteriore-gomma': gomma(0, 1),
  'ruota-posteriore-cerchio': [...cerchioRuota(0, 1, [50, 170, 290]), ...valvola(0, 232, 1)],
  'ruota-posteriore-disco': tamburo(),
};

F.salva('PiaggioFree', pezzi);
