// Alberi, sassi e pubblico delle piste, costruiti da zero in parts/Paesaggio.
// Uso: node strumenti/scenario.js [nome del pezzo...]. Riscrive solo i file che nascono qui: chi
// ne ritocca uno con Blender non lo deve più rifare con questo script.
// Misure in metri: y in alto, origine a terra.
const path = require('path');
const F = require('./forme.js');

const { mix, clamp, passi, piu, unita, croce } = F;
const FUORI = path.join(__dirname, '..', 'parts', 'Paesaggio');

const caso = seme => () => {
  seme = (seme + 0x6d2b79f5) | 0;
  let t = Math.imul(seme ^ (seme >>> 15), 1 | seme);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---- alberi. Foglie e corteccia stanno nella stessa immagine, divisa in 4 x 2 riquadri (VERDE in
// js/scena.js): 0 e 1 ciuffi larghi, 2 aghi di pino, 7 a destra la corteccia
const riquadro = (i, a, b) => [
  ((i % 4) + 0.012 + a * 0.976) / 4,
  // nel formato .glb l'immagine parte dall'alto
  ((i >> 2) + 0.012 + b * 0.976) / 2,
];

const vuota = () => ({ p: [], n: [], u: [], c: [], ix: [] });

// Tronco o ramo lungo i punti P: la corteccia va avanti e indietro, così non si vede la cucitura.
// raggio: funzione di quanto si è avanti (0..1)
function legno(o, P, raggio, lati, luce) {
  const da = o.p.length / 3;
  let u = [1, 0, 0];

  P.forEach((c, i) => {
    const t = unita(F.meno(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]));
    u = unita(piu(u, t, -(u[0] * t[0] + u[1] * t[1] + u[2] * t[2])));
    const v = croce(t, u);
    const k = i / (P.length - 1);

    for (let j = 0; j <= lati; j++) {
      const a = (j / lati) * 2 * Math.PI;
      const n = piu(
        u.map(x => x * Math.cos(a)),
        v,
        Math.sin(a),
      );
      const r = raggio(k, a);
      o.p.push(...piu(c, n, r));
      o.n.push(...n);
      const giro = (j / lati) * (lati > 5 ? 2 : 1);
      o.u.push(...riquadro(7, 0.53 + 0.45 * Math.abs(((giro + 1) % 2) - 1), i % 2 ? 0 : 1));
      const l = luce * (0.8 + 0.2 * k);
      o.c.push(l, l * 0.97, l * 0.92);
    }
  });

  for (let i = 0; i < P.length - 1; i++) {
    for (let j = 0; j < lati; j++) {
      const a = da + i * (lati + 1) + j;
      const b = a + lati + 1;
      o.ix.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
}

// Ciuffo di foglie: carte incrociate attorno a c. centro: quello della chioma, per la luce
function ciuffo(o, R, { c, lato, carte, tipo, centro, alto, basso }) {
  const giro = R() * 6.3;

  for (let k = 0; k < carte; k++) {
    const a = giro + (k * Math.PI) / carte + (R() - 0.5) * 0.5;
    const piega = k === carte - 1 ? 1.15 + R() * 0.3 : (R() - 0.5) * 0.9;
    const X = unita([Math.cos(a), (R() - 0.5) * 0.4, Math.sin(a)]);
    const n = unita(croce(X, [0, 1, 0]));
    const Y = unita(piu([0, Math.cos(piega), 0], n, Math.sin(piega)));
    const da = o.p.length / 3;
    const l = lato * (0.85 + R() * 0.3);
    const storto = R() < 0.5;

    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const p = piu(piu(c, X, (x * l) / 2), Y, (y * l) / 2);
      o.p.push(...p);
      const fuori = unita([
        (p[0] - centro[0]) / 1.2,
        (p[1] - centro[1]) * 1.3 + 0.35,
        (p[2] - centro[2]) / 1.2,
      ]);
      o.n.push(...fuori);
      o.u.push(...riquadro(tipo, storto ? (1 - x) / 2 : (1 + x) / 2, (1 - y) / 2));
      // buio dentro e sotto, chiaro in cima
      const h = clamp((p[1] - basso) / (alto - basso), 0, 1);
      const d = Math.hypot(p[0] - centro[0], p[2] - centro[2]) / 2.6;
      const luce = clamp(0.4 + 0.36 * h + 0.16 * Math.min(1, d) + (R() - 0.5) * 0.08, 0.36, 0.92);
      o.c.push(luce * 0.98, luce, luce * 0.93);
    }

    o.ix.push(da, da + 1, da + 2, da, da + 2, da + 3);
  }
}

// Pino domestico e d'Aleppo: fusto lungo e un po' storto, chioma larga in cima
function pino(ciuffi, carte, lati, rami) {
  const R = caso(41);
  const o = vuota();
  const tronco = [
    [0, -0.35, 0],
    [0.02, 0.35, 0.01],
    [0.09, 1.9, 0.05],
    [0.05, 3.6, 0.16],
    [-0.12, 5.3, 0.2],
    [-0.08, 6.9, 0.1],
  ];
  legno(
    o,
    lati > 6 ? tronco : tronco.filter((_, i) => i !== 1 && i !== 3),
    (k, a) => mix(0.25, 0.075, k) + (k === 0 ? 0.13 + 0.05 * Math.sin(a * 3) : 0),
    lati,
    0.86,
  );
  const centro = [-0.05, 5.9, 0.12];
  const punte = [];

  for (let i = 0; i < ciuffi; i++) {
    const a = i * 2.39996 + R() * 0.5;
    const f = (i + 0.5) / ciuffi;
    const r = 2.25 * Math.sqrt(f) * (0.86 + R() * 0.28);
    const cupola = Math.sqrt(Math.max(0, 1 - (r / 2.75) ** 2));
    // qualcuno sotto, a palchi, gli altri sulla cupola
    const y = i % 4 === 3 ? 4.6 + R() * 0.9 : 5.35 + cupola * 1.85 + (R() - 0.5) * 0.4;
    punte.push([centro[0] + Math.cos(a) * r, y, centro[2] + Math.sin(a) * r]);
  }

  for (let i = 0; i < rami; i++) {
    const p = punte[Math.floor(((i + 0.6) / rami) * punte.length)];
    const y = 3.9 + (i / rami) * 2.4;
    const da = [mix(0.05, -0.1, (y - 3.6) / 3), y, 0.17];
    const mezzo = [mix(da[0], p[0], 0.55), mix(y, p[1], 0.38), mix(da[2], p[2], 0.55)];
    legno(o, [da, mezzo, piu(p, [0, -0.15, 0])], k => mix(0.075, 0.022, k), 4, 0.72);
  }

  for (const c of punte) {
    ciuffo(o, R, { c, lato: 1.95, carte, tipo: 2, centro, alto: 7.9, basso: 4.2 });
  }

  return o;
}

// Ulivo, carrubo o leccio: tronco corto che si apre, chioma tonda fatta a cuscini
function ulivo(ciuffi, carte, lati, rami) {
  const R = caso(97);
  const o = vuota();
  legno(
    o,
    [
      [0, -0.3, 0],
      [0.03, 0.3, 0.02],
      [0.1, 1.05, 0.06],
      [0.05, 1.75, 0.02],
    ].filter((_, i) => lati > 6 || i !== 1),
    (k, a) =>
      mix(0.21, 0.12, k) * (1 + 0.16 * Math.sin(a * 3 + k * 4)) +
      (k === 0 ? 0.14 + 0.05 * Math.sin(a * 5) : 0),
    lati,
    0.78,
  );
  const cuscini = [
    [0.75, 2.5, 0.35, 1.02],
    [-0.8, 2.6, 0.2, 1.0],
    [0.1, 2.45, -0.85, 0.98],
    [-0.15, 3.2, 0.1, 1.08],
    [0.35, 2.05, 1.0, 0.72],
  ];

  for (let i = 0; i < rami; i++) {
    const [x, y, z] = cuscini[i % cuscini.length];
    legno(
      o,
      [
        [0.06, 1.35 + 0.1 * (i % 3), 0.03],
        [x * 0.4, 1.95, z * 0.4],
        [x * 0.85, y, z * 0.85],
      ],
      k => mix(0.095, 0.03, k),
      4,
      0.66,
    );
  }

  const centro = [0, 2.45, 0.1];

  for (let i = 0; i < ciuffi; i++) {
    const [x, y, z, r] = cuscini[i % cuscini.length];
    const a = i * 2.39996;
    const e =
      1 - ((Math.floor(i / cuscini.length) + 0.5) / Math.ceil(ciuffi / cuscini.length)) * 1.55;
    const s = Math.sqrt(Math.max(0, 1 - e * e));
    const k = r * (0.78 + R() * 0.24);
    ciuffo(o, R, {
      c: [x + Math.cos(a) * s * k, y + e * k * 0.82, z + Math.sin(a) * s * k],
      lato: 1.2,
      carte,
      tipo: i % 2,
      centro,
      alto: 4.2,
      basso: 1.2,
    });
  }

  return o;
}

// ---- sasso: palla schiacciata e scheggiata
function sasso() {
  const R = caso(12);
  const tagli = Array.from({ length: 11 }, () => {
    const a = R() * 6.3;
    const y = R() * 1.7 - 0.7;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    return [unita([Math.cos(a) * s, y, Math.sin(a) * s]), 0.62 + R() * 0.24];
  });
  const G = passi(-90, 90, 7).map(la =>
    passi(0, 360, 11)
      .slice(0, -1)
      .map(lo => {
        const [c, s] = [Math.cos(la * F.GRADI), Math.sin(la * F.GRADI)];
        const d = [c * Math.cos(lo * F.GRADI), s, c * Math.sin(lo * F.GRADI)];
        let r = 1;

        for (const [n, h] of tagli) {
          const k = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
          r = k > 0.05 ? Math.min(r, h / k) : r;
        }

        r += 0.03 * Math.sin(d[0] * 9 + d[1] * 5) + 0.025 * Math.sin(d[2] * 13 - d[0] * 4);
        return [d[0] * r * 1.2, d[1] * r * 0.82, d[2] * r * 1.08];
      }),
  );
  return [{ nome: 'roccia', forma: F.gira(F.rete(G, { chiusa: true })), angolo: 38 }];
}

// ---- pubblico: persone in piedi, girate verso z. Le braccia cambiano da una posa all'altra
const anello = (y, l, s, z = 0, n = 8, x = 0) =>
  passi(0, 2 * Math.PI, n)
    .slice(0, -1)
    .map(a => [x - Math.cos(a) * l, y, z + Math.sin(a) * s]);

function persona({ gomiti, mani, telefono, gonfio = 1, capelli }) {
  const lato = f => [-1, 1].map(f);
  const busto = F.botte(
    [
      anello(0.83, 0.182 * gonfio, 0.12 * gonfio, 0.002),
      anello(1.0, 0.168 * gonfio, 0.12 * gonfio, 0.006),
      anello(1.2, 0.175, 0.12, 0.008),
      anello(1.36, 0.196, 0.112, 0),
      anello(1.45, 0.15, 0.085, -0.008),
      anello(1.5, 0.064, 0.062, -0.006),
    ],
    { sopra: false },
  );
  const braccia = lato(e => {
    const [g, m] = [gomiti(e), mani(e)];
    const spalla = [e * 0.182, 1.395, -0.004];
    const mezzo = spalla.map((v, i) => mix(v, g[i], 0.72));
    return {
      manica: F.tubo([spalla, mezzo], k => mix(0.062, 0.057, k), { lati: 6, tappi: false }),
      nudo: F.tubo([mezzo, g, m.map((v, i) => mix(g[i], v, 0.86)), m], k => mix(0.042, 0.03, k), {
        lati: 5,
        tappi: false,
      }),
      mano: F.botte(
        [0, 1].map(k =>
          anello(0, 0.034 - k * 0.01, 0.026, 0, 5).map(([x, , z]) => [
            m[0] + x,
            m[1] + (k ? 0.045 : -0.045) * (m[1] > g[1] ? 1 : -1) * (m[1] > g[1] ? 1 : -1),
            m[2] + z,
          ]),
        ),
      ),
    };
  });
  const testa = (y0, r, k, fette, da = -90) =>
    F.gira(
      F.rete(
        passi(da, 90, fette).map(la => {
          const c = Math.cos(la * F.GRADI);
          const s = Math.sin(la * F.GRADI);
          // mento più stretto e un po' avanti
          const giu = Math.max(0, -s);
          return anello(
            y0 + s * r[1],
            c * r[0] * (1 - 0.22 * giu),
            c * r[2] * (1 - 0.1 * giu),
            k + giu * 0.012,
            7,
          );
        }),
        { chiusa: true },
      ),
    );
  const gambe = lato(e =>
    F.tubo(
      [
        [e * 0.085, 0.93, 0],
        [e * 0.1, 0.52, 0.018],
        [e * 0.115, 0.07, -0.012],
      ],
      k => mix(0.083, 0.055, k),
      { lati: 6, tappi: false },
    ),
  );
  const scarpe = lato(e =>
    F.botte(
      [
        anello(0, 0.05, 0.13, 0.05, 7, e * 0.12),
        anello(0.05, 0.05, 0.13, 0.05, 7, e * 0.12),
      ].concat([anello(0.1, 0.036, 0.055, 0.005, 7, e * 0.118)]),
      { sotto: false },
    ),
  );
  const colloTesta = [
    F.tubo(
      [
        [0, 1.44, -0.006],
        [0, 1.57, 0.004],
      ],
      0.052,
      { lati: 6, tappi: false },
    ),
    testa(1.655, [0.076, 0.118, 0.094], 0.012, 5),
  ];

  return [
    { nome: 'variabile1 (maglia)', forma: [busto, braccia.map(b => b.manica)], angolo: 88 },
    {
      nome: 'variabile2 (pelle)',
      colore: '#e2a988',
      forma: [colloTesta, braccia.map(b => [b.nudo, b.mano])],
      angolo: 88,
    },
    { nome: 'variabile3 (pantaloni)', colore: '#5c6f94', forma: gambe, angolo: 88 },
    { nome: 'tinta (scarpe)', colore: '#d9d9d6', forma: scarpe, angolo: 40 },
    {
      nome: 'tinta (capelli)',
      colore: capelli,
      forma: [
        F.sposta(testa(1.672, [0.085, 0.113, 0.1], -0.004, 3, -8), ([x, y, z]) => [
          x,
          // la fronte resta scoperta
          z > 0.05 ? Math.max(y, 1.715) : y - (z < -0.03 ? 0.035 : 0),
          z > 0.05 && y < 1.715 ? z * 0.96 : z,
        ]),
        telefono ? F.scatola([0, 1.6, 0.4], [0.15, 0.075, 0.012], 0.006) : [],
      ],
      angolo: 88,
    },
  ];
}

const PEZZI = {
  'pino-vicino': () => [{ nome: 'foglie', pronta: pino(40, 3, 8, 8) }],
  'pino-medio': () => [{ nome: 'foglie', pronta: pino(22, 2, 5, 0) }],
  'ulivo-vicino': () => [{ nome: 'foglie', pronta: ulivo(50, 3, 8, 5) }],
  'ulivo-medio': () => [{ nome: 'foglie', pronta: ulivo(25, 2, 5, 0) }],
  sasso,
  'spettatore': () =>
    persona({
      capelli: '#2a1d14',
      gomiti: e => [e * 0.262, 1.14, -0.03],
      mani: e => [e * 0.262, 0.86, 0.06],
    }),
  'spettatore-esulta': () =>
    persona({
      capelli: '#17120f',
      gomiti: e => [e * 0.33, 1.6, 0.05],
      mani: e => [e * (e < 0 ? 0.24 : 0.3), 1.9, 0.08],
    }),
  'spettatore-telefono': () =>
    persona({
      capelli: '#5a3d24',
      gonfio: 1.12,
      telefono: true,
      gomiti: e => [e * 0.225, 1.25, 0.19],
      mani: e => [e * 0.062, 1.56, 0.385],
    }),
};

const chiesti = process.argv.slice(2);

for (const nome of chiesti.length ? chiesti : Object.keys(PEZZI)) {
  console.log(nome, F.scrivi(path.join(FUORI, nome + '.glb'), PEZZI[nome]()), 'triangoli');
}
