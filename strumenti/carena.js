// Attrezzi per stendere pannelli di carrozzeria, usati da tmax500.js e tmax560.js.
const F = require('./forme.js');
const { mix, passi, piu, meno, unita, croce, gira, rete } = F;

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

// Coperchio tondo sul perno del forcellone, a destra: r raggio, da e a le quote in z
const tondo = ([x, y], r, da, a) =>
  F.tornio(
    [
      [da, r],
      [a - 0.004, r],
      [a - 0.001, r - 0.0015],
      [a, r - 0.005],
      [a + 0.002, r * 0.5],
      [a + 0.0025, 0.0001],
    ],
    [x, y, 0],
    [0, 0, 1],
    40,
  );

module.exports = { lungo, normale, pannello, rivolta, telo, logo, tondo };
