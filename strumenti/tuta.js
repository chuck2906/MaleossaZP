// Tuta del pilota, costruita da zero in parts/Pilota: busto, braccia e gambe. Casco, guanti e
// stivali restano quelli che ci sono.
// Uso: node strumenti/tuta.js. Chi ritocca un pezzo con Blender non deve più lanciarlo.
// Ogni pezzo nasce già seduto nella posa di riposo: le giunture vengono dagli stessi conti di
// posaFine (js/maxi3d.js), quindi il pezzo si piega nel punto giusto.
const path = require('path');
const F = require('./forme.js');

const { mix, clamp, passi, piu, meno, unita, croce, curva } = F;
const FUORI = path.join(__dirname, '..', 'parts', 'Pilota');
const TELA = 0.62; // metri coperti dal disegno della pelle

const prodotto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const liscio = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// campana larga l attorno a c
const gobba = (v, c, l) => Math.exp(-(((v - c) / l) ** 2));
// distanza tra due angoli in gradi
const giro = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// ---- giunture nella posa di riposo, come RIPOSO e posaFine
const ANCA = [0.22, 0.955, 0];
const COLLO = piu(ANCA, [0.225, 0.445, 0]);
const SU = unita(meno(COLLO, ANCA));

function piega(a, b, l1, l2, verso) {
  const d = meno(b, a);
  const L = clamp(Math.hypot(...d), 0.06, l1 + l2 - 0.002);
  const u = unita(d);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = unita(piu(verso, u, -prodotto(verso, u)));
  return [piu(piu(a, u, x), p, h), p];
}

function arti(s) {
  const mano = [0.864744, 1.042152, s * 0.285];
  const polso = piu(mano, [-0.078, 0.012, -s * 0.004]);
  let spalla = piu(piu(ANCA, SU, 0.415), [0, 0, s * 0.172]);
  const r = meno(polso, spalla);
  const manca = Math.hypot(...r) - 0.53;

  if (manca > 0) {
    spalla = piu(spalla, unita(r), manca);
  }

  const [gomito, p1] = piega(spalla, polso, 0.29, 0.245, [-0.42, -0.2, s * 0.95]);
  const piede = [0.6, 0.42, s * 0.135];
  const coscia = [ANCA[0] + 0.02, ANCA[1] - 0.045, s * 0.088];
  const [ginocchio, p2] = piega(coscia, piede, 0.44, 0.43, [0.9, 0.5, s * 0.1]);
  return { spalla, gomito, polso, coscia, ginocchio, piede, dietro: p1.map(v => -v), avanti: p2 };
}

// Rivestimento attorno a un osso: anelli lungo l'asse, colonne attorno. L'angolo parte da davanti e
// a 90 gradi è verso l'esterno.
// raggio(l, a): metri dall'asse; zona(l, a): nome del materiale; i confini in l e a hanno un solco
// di cucitura
function guaina(
  { da, verso, davanti, fuori },
  { lunghi, angoli, raggio, zona, centro, tagli = [] },
) {
  const Y = unita(verso);
  const X = unita(piu(davanti, Y, -prodotto(davanti, Y)));
  let Z = croce(X, Y);

  if (prodotto(Z, fuori) < 0) {
    Z = Z.map(v => -v);
  }

  const punto = (l, a) => {
    const g = a * F.GRADI;
    const r = raggio(l, a);
    const c = centro ? centro(l) : 0;
    return piu(piu(piu(da, Y, l), X, Math.cos(g) * r + c), Z, Math.sin(g) * r);
  };
  const solco = (l, a) =>
    tagli.reduce((s, [k, v, dove]) => {
      if (dove && !dove(l, a)) {
        return s;
      }

      return Math.max(s, k === 'a' ? (giro(a, v) < 0.1 ? 1 : 0) : Math.abs(l - v) < 1e-6 ? 1 : 0);
    }, 0);
  const G = lunghi.map(l => angoli.map(a => punto(l, a)));
  const n = angoli.length;
  const N = G.map((riga, i) =>
    riga.map((_, j) => {
      const [i0, i1] = [Math.max(0, i - 1), Math.min(G.length - 1, i + 1)];
      const [j0, j1] = [j === 0 ? n - 2 : j - 1, j === n - 1 ? 1 : j + 1];
      const v = unita(croce(meno(G[i1][j], G[i0][j]), meno(G[i][j1], G[i][j0])));
      const fuori_ = piu(
        G[i][j],
        piu(piu(da, Y, lunghi[i]), X, centro ? centro(lunghi[i]) : 0),
        -1,
      );
      return prodotto(v, fuori_) < 0 ? v.map(x => -x) : v;
    }),
  );
  lunghi.forEach((l, i) =>
    angoli.forEach((a, j) => {
      const s = solco(l, a);
      s && (G[i][j] = piu(G[i][j], N[i][j], -0.0032));
    }),
  );
  const parti = {};
  const medio = lunghi.reduce((s, l) => s + raggio(l, 0), 0) / lunghi.length;

  for (let i = 0; i < G.length - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const nome = zona((lunghi[i] + lunghi[i + 1]) / 2, (angoli[j] + angoli[j + 1]) / 2);
      const o = (parti[nome] ||= { p: [], n: [], u: [], ix: [], noti: new Map() });
      const id = (r, c) => {
        const k = r * n + c;

        if (!o.noti.has(k)) {
          o.noti.set(k, o.p.length / 3);
          o.p.push(...G[r][c]);
          o.n.push(...N[r][c]);
          // le pieghe vanno attorno al braccio, la mappa è in metri
          o.u.push((angoli[c] * F.GRADI * medio) / TELA, -lunghi[r] / TELA);
        }

        return o.noti.get(k);
      };
      const [a, b, c, d] = [id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i + 1, j)];
      const dritto =
        prodotto(croce(meno(G[i][j + 1], G[i][j]), meno(G[i + 1][j + 1], G[i][j])), N[i][j]) > 0;
      o.ix.push(...(dritto ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
    }
  }

  return { parti, punto, N, G };
}

// i nomi dei materiali con il loro colore
const NOMI = {
  tuta1: ['tuta1', '#ffffff'],
  tuta2: ['tuta2', '#ffffff'],
  nero: ['tuta (nero)', '#141518'],
  antracite: ['tuta (antracite)', '#2b2d31'],
  grigio: ['tuta (grigio)', '#8f9296'],
};

const file = (nome, ...gruppi) => {
  const parti = gruppi.flatMap(g =>
    Object.entries(g).map(([z, pronta]) => ({ nome: NOMI[z][0], colore: NOMI[z][1], pronta })),
  );
  return [nome, F.scrivi(path.join(FUORI, nome + '.glb'), parti)];
};

// colonne attorno, con quelle dei confini al loro posto
const colonne = (n, ...fissi) => {
  const A = new Set(passi(0, 360, n).map(a => +a.toFixed(3)));

  for (const f of fissi) {
    // via la colonna più vicina, che farebbe un triangolo sottile
    const v = [...A].filter(a => a % 360 !== 0).sort((a, b) => giro(a, f) - giro(b, f))[0];
    giro(v, f) < 180 / n && A.delete(v);
    A.add(f);
  }

  return [...A].sort((a, b) => a - b);
};

const righe = (...L) => [...new Set(L.flat().map(l => +l.toFixed(5)))].sort((a, b) => a - b);

// ---- busto
function busto() {
  const misure = curva([
    [-0.105, 0.03, 0.03, 0.03],
    [-0.095, 0.095, 0.07, 0.08],
    [-0.065, 0.145, 0.105, 0.12],
    [0, 0.164, 0.118, 0.136],
    [0.1, 0.153, 0.116, 0.118],
    [0.2, 0.149, 0.114, 0.106],
    [0.3, 0.167, 0.121, 0.113],
    [0.37, 0.181, 0.118, 0.115],
    [0.42, 0.172, 0.105, 0.104],
    [0.455, 0.13, 0.085, 0.086],
    [0.485, 0.082, 0.066, 0.068],
    [0.505, 0.066, 0.059, 0.062],
    [0.55, 0.064, 0.057, 0.06],
  ]);
  const raggio = (l, a) => {
    const [w, df, db] = misure(l);
    const g = a * F.GRADI;
    const d = Math.cos(g) > 0 ? df : db;
    // un po' più squadrato di un'ellisse
    const e = 2.35;
    const r = (Math.abs(Math.cos(g) / d) ** e + Math.abs(Math.sin(g) / w) ** e) ** (-1 / e);
    const petto =
      0.009 * gobba(l, 0.32, 0.07) * (gobba(giro(a, 28), 0, 24) + gobba(giro(a, 332), 0, 24));
    // schiena: solco della spina, gobba aerodinamica, soffietto elastico in vita
    const spina =
      -0.008 * gobba(giro(a, 180), 0, 12) * liscio(0.02, 0.12, l) * liscio(0.32, 0.25, l);
    const aria = 0.05 * liscio(0.27, 0.4, l) * liscio(0.55, 0.46, l) * gobba(giro(a, 180), 0, 27);
    const soffietto =
      0.0024 *
      Math.sin((l - 0.03) * 2 * Math.PI * 62) *
      (l > 0.03 && l < 0.11 && giro(a, 180) < 62 ? 1 : 0);
    return r + petto + spina + aria + soffietto;
  };
  const lato = a => Math.min(giro(a, 90), giro(a, 270)); // 0 di fianco
  const zona = (l, a) => {
    if (l > 0.487) {
      return 'nero';
    }

    if (l > 0.03 && l < 0.11 && giro(a, 180) < 62) {
      return 'nero';
    }

    if (l > 0.33 && l < 0.365 && giro(a, 0) < 62) {
      return 'tuta2';
    }

    return l < 0.33 && lato(a) < 28 ? 'tuta2' : 'tuta1';
  };
  const o = { da: ANCA, verso: SU, davanti: [1, -0.4, 0], fuori: [0, 0, 1] };
  const angoli = colonne(26, 62, 118, 242, 298);
  const G = guaina(o, {
    lunghi: righe(
      [-0.105, -0.095, -0.08, -0.06, -0.03, 0],
      passi(0.03, 0.11, 10),
      [
        0.14, 0.18, 0.22, 0.26, 0.3, 0.33, 0.365, 0.39, 0.415, 0.44, 0.46, 0.475, 0.487, 0.505,
        0.53, 0.55,
      ],
    ),
    angoli,
    raggio,
    zona,
    tagli: [
      ['a', 62, l => l < 0.36],
      ['a', 298, l => l < 0.36],
      ['a', 118, l => l < 0.33],
      ['a', 242, l => l < 0.33],
      ['l', 0.33],
      ['l', 0.365, (_, a) => giro(a, 0) < 63],
      ['l', 0.487],
    ],
  });
  // cerniera davanti
  const zip = guaina(o, {
    lunghi: righe(passi(0.02, 0.5, 14)),
    angoli: [-2.6, -1.2, 0, 1.2, 2.6],
    raggio: (l, a) => raggio(l, 0) + (Math.abs(a) < 2 ? 0.0035 : -0.001),
    zona: (_, a) => (Math.abs(a) < 1.2 ? 'grigio' : 'nero'),
  });

  // toppa della squadra sulla schiena, sotto la gobba: segue la stessa superficie
  const T = guaina(o, {
    lunghi: passi(0.115, 0.3, 10),
    angoli: passi(136, 224, 12),
    raggio: (l, a) => raggio(l, a) + 0.0028,
    zona: () => 'tuta1',
  }).parti.tuta1;
  return { corpo: [G.parti, zip.parti], toppa: T };
}

// ---- braccia e gambe
const fetta = (a, da, al) => a > da && a < al;

function braccio(s) {
  const { spalla, gomito, dietro } = arti(s);
  const r = curva([
    [-0.062, 0.018],
    [-0.055, 0.04],
    [-0.035, 0.062],
    [0, 0.0715],
    [0.06, 0.068],
    [0.15, 0.057],
    [0.24, 0.05],
    [0.3, 0.05],
    [0.325, 0.046],
  ]);
  // esterno: da 120 a 240 gradi, protezione dura sulla spalla
  return guaina(
    { da: spalla, verso: meno(gomito, spalla), davanti: dietro, fuori: [0, 0, s] },
    {
      lunghi: righe([
        -0.062, -0.055, -0.04, -0.02, 0, 0.025, 0.05, 0.075, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24,
        0.27, 0.3, 0.325,
      ]),
      angoli: colonne(18, 125, 235, 40, 320),
      raggio: (l, a) =>
        r(l) +
        0.006 * gobba(giro(a, 180), 0, 42) * liscio(-0.03, 0, l) * liscio(0.095, 0.075, l) +
        0.002 * Math.sin(l * 330) * (l > 0.09 && giro(a, 0) < 40 ? 1 : 0),
      zona: (l, a) =>
        l > -0.02 && l < 0.09 && fetta(a, 125, 235)
          ? 'tuta2'
          : l > 0.09 && giro(a, 0) < 40
            ? 'nero'
            : 'tuta1',
      tagli: [
        ['a', 125, l => l > -0.02],
        ['a', 235, l => l > -0.02],
        ['l', 0.09],
      ],
    },
  ).parti;
}

function avambraccio(s) {
  const { gomito, polso, dietro } = arti(s);
  const r = curva([
    [-0.045, 0.028],
    [-0.03, 0.044],
    [0, 0.05],
    [0.05, 0.05],
    [0.12, 0.045],
    [0.2, 0.037],
    [0.235, 0.036],
    [0.25, 0.036],
  ]);
  return guaina(
    { da: gomito, verso: meno(polso, gomito), davanti: dietro, fuori: [0, 0, s] },
    {
      lunghi: righe([
        -0.045, -0.03, -0.012, 0, 0.02, 0.045, 0.07, 0.1, 0.13, 0.16, 0.19, 0.215, 0.235, 0.25,
      ]),
      angoli: colonne(18, 125, 235, 90, 270),
      raggio: (l, a) =>
        r(l) +
        0.009 * gobba(giro(a, 180), 0, 38) * liscio(-0.045, -0.015, l) * liscio(0.09, 0.05, l),
      zona: (l, a) =>
        l < 0.07 && fetta(a, 125, 235)
          ? 'antracite'
          : l > 0.215
            ? 'nero'
            : l > 0.07 && fetta(a, 90, 270)
              ? 'tuta2'
              : 'tuta1',
      tagli: [
        ['a', 90, l => l > 0.07],
        ['a', 270, l => l > 0.07],
        ['l', 0.07, (_, a) => fetta(a, 89, 271)],
        ['l', 0.215],
      ],
    },
  ).parti;
}

function coscia(s) {
  const { coscia: c, ginocchio, avanti } = arti(s);
  const r = curva([
    [-0.075, 0.03],
    [-0.06, 0.062],
    [-0.03, 0.087],
    [0.03, 0.098],
    [0.12, 0.094],
    [0.24, 0.082],
    [0.36, 0.068],
    [0.43, 0.063],
    [0.46, 0.058],
  ]);
  return guaina(
    { da: c, verso: meno(ginocchio, c), davanti: avanti, fuori: [0, 0, s] },
    {
      lunghi: righe(
        [-0.075, -0.06, -0.04, -0.015, 0.02, 0.06, 0.1, 0.15, 0.2, 0.25, 0.3],
        passi(0.325, 0.385, 8),
        [0.41, 0.435, 0.46],
      ),
      angoli: colonne(20, 62, 112, 215, 315),
      raggio: (l, a) =>
        r(l) +
        0.0028 *
          Math.sin((l - 0.325) * 2 * Math.PI * 66) *
          (l > 0.325 && l < 0.385 && giro(a, 0) < 62 ? 1 : 0) -
        // seduto: sotto si appiattisce
        0.012 * gobba(giro(a, 180), 0, 45) * liscio(0.3, 0.12, l),
      zona: (l, a) =>
        l > 0.325 && l < 0.385 && giro(a, 0) < 62
          ? 'nero'
          : fetta(a, 215, 315)
            ? 'nero'
            : fetta(a, 62, 112)
              ? 'tuta2'
              : 'tuta1',
      tagli: [
        ['a', 62],
        ['a', 112],
        ['a', 215],
        ['a', 315],
      ],
    },
  ).parti;
}

function gamba(s) {
  const { ginocchio, piede, avanti } = arti(s);
  const r = curva([
    [-0.06, 0.03],
    [-0.045, 0.05],
    [-0.02, 0.062],
    [0.02, 0.064],
    [0.08, 0.059],
    [0.16, 0.057],
    [0.21, 0.054],
    [0.2101, 0.059],
    [0.225, 0.062],
    [0.24, 0.0585],
    [0.3, 0.052],
    [0.38, 0.046],
    [0.45, 0.045],
  ]);
  const o = { da: ginocchio, verso: meno(piede, ginocchio), davanti: avanti, fuori: [0, 0, s] };
  const raggio = (l, a) =>
    r(l) +
    0.008 * gobba(giro(a, 0), 0, 45) * liscio(-0.05, -0.02, l) * liscio(0.09, 0.05, l) +
    // polpaccio, e parastinco dello stivale
    0.012 * gobba(giro(a, 180), 0, 50) * gobba(l, 0.15, 0.09) +
    (l > 0.215 ? 0.005 * gobba(giro(a, 0), 0, 34) : 0);
  const G = guaina(o, {
    lunghi: righe([
      -0.06, -0.045, -0.025, -0.01, 0.01, 0.035, 0.06, 0.085, 0.115, 0.145, 0.18, 0.21, 0.2101,
      0.225, 0.24, 0.28, 0.32, 0.36, 0.4, 0.45,
    ]),
    angoli: colonne(20, 45, 315, 118),
    raggio,
    zona: (l, a) =>
      l > 0.21
        ? giro(a, 0) < 45 && l > 0.24
          ? 'antracite'
          : 'nero'
        : l < 0.085 && giro(a, 0) < 45
          ? 'antracite'
          : fetta(a, 45, 118)
            ? 'tuta2'
            : fetta(a, 118, 315)
              ? 'tuta1'
              : 'tuta1',
    tagli: [
      ['a', 45, l => l < 0.21],
      ['a', 118, l => l < 0.21],
      ['l', 0.085, (_, a) => giro(a, 0) < 46],
    ],
  });
  // saponetta da ginocchio, di fianco
  const lunghi = passi(-0.028, 0.062, 8);
  const angoli = passi(46, 104, 8);
  const saponetta = guaina(o, {
    lunghi,
    angoli,
    raggio: (l, a) => {
      const q = Math.max(Math.abs((l - 0.017) / 0.045), Math.abs((a - 75) / 29));
      return raggio(l, a) - 0.004 + 0.021 * liscio(1.02, 0.62, q);
    },
    zona: () => 'grigio',
  });
  return [G.parti, saponetta.parti];
}

const B = busto();
const fatti = [
  file('busto', ...B.corpo),
  [
    'busto-toppa__squadra',
    F.scrivi(path.join(FUORI, 'busto-toppa__squadra.glb'), [
      { nome: 'toppa', colore: '#ffffff', pronta: toppa(B.toppa) },
    ]),
  ],
  ...[
    [-1, 'sinistro', 'sinistra'],
    [1, 'destro', 'destra'],
  ].flatMap(([s, o, a]) => [
    file('braccio-' + o, braccio(s)),
    file('avambraccio-' + o, avambraccio(s)),
    file('coscia-' + a, coscia(s)),
    file('gamba-' + a, ...gamba(s)),
  ]),
];

// la mappa della toppa copre tutto il quadrato, dritta per chi guarda la schiena
function toppa(q) {
  const [u, v] = [0, 1].map(k => q.u.filter((_, i) => i % 2 === k));
  const [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
  return {
    ...q,
    u: q.u.map((x, i) => (i % 2 ? (x - v0) / (v1 - v0) : (u1 - x) / (u1 - u0))),
  };
}

for (const [nome, t] of fatti) {
  console.log(nome, t, 'triangoli');
}
