// Attrezzi per costruire da zero i pezzi degli scooter e salvarli in .glb. Li usano
// strumenti/smallframe.js e strumenti/largeframe.js; il file che esce si modifica poi con Blender
// come tutti gli altri.
// Misure in metri: x in avanti, y in alto, z a destra di chi guida.
const fs = require('fs');
const path = require('path');

const GRADI = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const liscio = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const passi = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));

const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const meno = (a, b) => piu(a, b, -1);
const scalare = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const croce = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unita = a => {
  const l = Math.hypot(...a);
  return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0];
};

// Curva morbida per punti [x, y, ...] senza gobbe in più tra un punto e l'altro
function curva(punti) {
  const P = [...punti].sort((a, b) => a[0] - b[0]);
  const X = P.map(p => p[0]);
  const campi = P[0].length - 1;
  const fatte = [];

  for (let c = 1; c <= campi; c++) {
    const Y = P.map(p => p[c]);
    const d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i]));
    const m = X.map((_, i) =>
      i === 0
        ? d[0]
        : i === X.length - 1
          ? d.at(-1)
          : d[i - 1] * d[i] <= 0
            ? 0
            : (3 * (X[i + 1] - X[i - 1])) /
              ((2 * X[i + 1] - X[i] - X[i - 1]) / d[i - 1] +
                (X[i + 1] + X[i] - 2 * X[i - 1]) / d[i]),
    );
    fatte.push(x => {
      if (x <= X[0]) {
        return Y[0];
      }

      if (x >= X.at(-1)) {
        return Y.at(-1);
      }

      let i = 0;

      while (x > X[i + 1]) {
        i++;
      }

      const h = X[i + 1] - X[i];
      const t = (x - X[i]) / h;
      return (
        Y[i] * (1 + 2 * t) * (1 - t) ** 2 +
        m[i] * h * t * (1 - t) ** 2 +
        Y[i + 1] * t * t * (3 - 2 * t) +
        m[i + 1] * h * t * t * (t - 1)
      );
    });
  }

  return campi === 1 ? fatte[0] : x => fatte.map(f => f(x));
}

// Percorso morbido nello spazio che passa per tutti i punti, diviso in n tratti uguali
function percorso(punti, n = 24, chiuso = false) {
  const N = punti.length;
  const D = punti[0].length;
  const q = i => (chiuso ? punti[(i + N) % N] : punti[clamp(i, 0, N - 1)]);
  const fitti = [];
  const tratti = chiuso ? N : N - 1;

  for (let i = 0; i < tratti; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];

    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      fitti.push(
        Array.from(
          { length: D },
          (_, k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  }

  fitti.push(q(chiuso ? 0 : N - 1));
  const L = [0];

  for (let i = 1; i < fitti.length; i++) {
    L.push(L[i - 1] + Math.hypot(...fitti[i].map((v, k) => v - fitti[i - 1][k])));
  }

  let j = 0;
  return passi(0, L.at(-1), n).map(l => {
    while (j < L.length - 2 && L[j + 1] < l) {
      j++;
    }

    const t = (l - L[j]) / (L[j + 1] - L[j] || 1);
    return fitti[j].map((v, k) => mix(v, fitti[j + 1][k], t));
  });
}

// ---- forme: { p: punti, t: triangoli, u: mappa }

const forma = () => ({ p: [], t: [], u: null });

const unisci = (...F) => {
  const o = forma();

  for (const f of F.flat(9)) {
    const da = o.p.length;
    o.p.push(...f.p);
    f.t.forEach(t => o.t.push(t.map(i => i + da)));

    if (f.u) {
      o.u ||= [];

      while (o.u.length < da) {
        o.u.push([0, 0]);
      }

      o.u.push(...f.u);
    }
  }

  return o;
};

const sposta = (f, fn) => ({ ...f, p: f.p.map(fn) });
const gira = f => ({ ...f, t: f.t.map(([a, b, c]) => [a, c, b]) });
// copia dall'altra parte dello scooter
const specchia = f => gira(sposta(f, ([x, y, z]) => [x, y, -z]));
const coppia = f => unisci(f, specchia(f));
const trasla = (f, d) => sposta(f, p => piu(p, d));

// asse: 0 x, 1 y, 2 z
function ruota(f, asse, gradi, c = [0, 0, 0]) {
  const [s, k] = [Math.sin(gradi * GRADI), Math.cos(gradi * GRADI)];
  const [i, j] = [
    [1, 2],
    [2, 0],
    [0, 1],
  ][asse];
  return sposta(f, p => {
    const q = [...p];
    const [a, b] = [p[i] - c[i], p[j] - c[j]];
    q[i] = c[i] + a * k - b * s;
    q[j] = c[j] + a * s + b * k;
    return q;
  });
}

// Rete di punti G[i][j]. chiusa: l'ultima colonna si salda alla prima
function rete(G, { chiusa = false, mappa = null } = {}) {
  const n = G[0].length;
  const f = { p: G.flat(), t: [], u: mappa };

  for (let i = 0; i < G.length - 1; i++) {
    for (let j = 0; j < (chiusa ? n : n - 1); j++) {
      const k = (j + 1) % n;
      const [a, b, c, d] = [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j];
      f.t.push([a, b, c], [a, c, d]);
    }
  }

  return f;
}

// chiude un anello di punti con un ventaglio
function tappo(anello, alRovescio = false, colmo = [0, 0, 0]) {
  const c = anello.reduce((s, p) => piu(s, p, 1 / anello.length), [0, 0, 0]);
  const f = { p: [piu(c, colmo), ...anello], t: [], u: null };
  const n = anello.length;

  for (let i = 0; i < n; i++) {
    const [a, b] = [1 + i, 1 + ((i + 1) % n)];
    f.t.push(alRovescio ? [0, b, a] : [0, a, b]);
  }

  return f;
}

// Anelli uno dopo l'altro, chiusi in cima e in fondo
const botte = (anelli, { sotto = true, sopra = true, colmo } = {}) =>
  unisci(
    rete(anelli, { chiusa: true }),
    sotto ? tappo(anelli[0], true, colmo && colmo.map(v => -v)) : [],
    sopra ? tappo(anelli.at(-1), false, colmo) : [],
  );

// Terna lungo un percorso, senza torsioni
function terne(P, chiuso) {
  const n = P.length;
  const T = P.map((p, i) =>
    unita(
      meno(
        chiuso ? P[i === n - 1 ? 1 : i + 1] : P[Math.min(n - 1, i + 1)],
        chiuso ? P[i === 0 ? n - 2 : i - 1] : P[Math.max(0, i - 1)],
      ),
    ),
  );
  let u = unita(croce(T[0], Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  return T.map(t => {
    u = unita(piu(u, t, -scalare(u, t)));
    return { t, u, v: croce(t, u) };
  });
}

// Tubo lungo i punti P già fitti. r: raggio, o funzione di quanto si è avanti (0..1)
function tubo(P, r, { lati = 10, chiuso = false, tappi = true, schiaccia = 1 } = {}) {
  const F = terne(P, chiuso);
  const A = P.map((p, i) => {
    const R = typeof r === 'function' ? r(i / (P.length - 1)) : r;
    return passi(0, 2 * Math.PI, lati)
      .slice(0, -1)
      .map(a => piu(piu(p, F[i].u, Math.cos(a) * R), F[i].v, Math.sin(a) * R * schiaccia));
  });

  if (chiuso) {
    // la terna dopo un giro può arrivare ruotata: si chiude sul primo anello
    A[A.length - 1] = A[0];
  }

  return botte(A, { sotto: tappi && !chiuso, sopra: tappi && !chiuso });
}

const asta = (a, b, r, lati = 10, r2 = r) => tubo([a, b], t => mix(r, r2, t), { lati });

// Tornitura intorno a un asse. profilo: [avanzamento, raggio]; dir: verso in cui si avanza
function tornio(profilo, c, dir = [0, 0, 1], lati = 32, { giro = 360, da = 0, mappa } = {}) {
  const t = unita(dir);
  const u = unita(croce(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const v = croce(t, u);
  const intero = giro === 360 && !mappa;
  const A = passi(da, da + giro, lati).slice(0, intero ? -1 : undefined);
  const G = profilo.map(([s, r]) =>
    A.map(a => piu(piu(piu(c, t, s), u, Math.cos(a * GRADI) * r), v, Math.sin(a * GRADI) * r)),
  );
  return rete(G, {
    chiusa: intero,
    mappa:
      mappa && profilo.flatMap((_, i) => A.map((_, j) => [j / lati, i / (profilo.length - 1)])),
  });
}

// Contorno piatto (punti [a, b]) portato in rilievo, con gli spigoli smussati.
// dove: (a, b, h) => [x, y, z]
function rilievo(contorno, da, a, dove, smusso = 0.003, fondo = true) {
  const n = contorno.length;
  let area = 0;
  contorno.forEach((p, i) => {
    const q = contorno[(i + 1) % n];
    area += p[0] * q[1] - q[0] * p[1];
  });
  const C = area > 0 ? contorno : [...contorno].reverse();
  const stringi = k =>
    C.map((p, i) => {
      const [o, q] = [C[(i + n - 1) % n], C[(i + 1) % n]];
      const e = (x, y) => {
        const l = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1;
        return [-(y[1] - x[1]) / l, (y[0] - x[0]) / l];
      };
      const [n1, n2] = [e(o, p), e(p, q)];
      const m = [n1[0] + n2[0], n1[1] + n2[1]];
      const l = Math.hypot(...m) || 1;
      const s = k / Math.max(0.5, l / 2);
      return [p[0] + (m[0] / l) * s, p[1] + (m[1] / l) * s];
    });
  const segno = Math.sign(a - da) || 1;
  const strati = smusso
    ? [
        [da, 0],
        [a - segno * smusso, 0],
        [a - segno * smusso * 0.3, smusso * 0.3],
        [a, smusso],
      ]
    : [
        [da, 0],
        [a, 0],
      ];
  const A = strati.map(([h, k]) => (k ? stringi(k) : C).map(([x, y]) => dove(x, y, h)));
  return unisci(rete(A, { chiusa: true }), piatto(A.at(-1), C), fondo ? gira(piatto(A[0], C)) : []);
}

// Riempie un contorno anche rientrante, tagliando un orecchio alla volta
function piatto(punti3, C) {
  const f = { p: punti3, t: [], u: null };
  const L = C.map((_, i) => i);
  const lato = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let giri = 0;

  while (L.length > 2 && giri++ < 5000) {
    let i = 0;

    for (; i < L.length; i++) {
      const [a, b, c] = [L[(i + L.length - 1) % L.length], L[i], L[(i + 1) % L.length]];

      if (
        lato(C[a], C[b], C[c]) > 1e-12 &&
        !L.some(
          k =>
            k !== a &&
            k !== b &&
            k !== c &&
            lato(C[a], C[b], C[k]) > 0 &&
            lato(C[b], C[c], C[k]) > 0 &&
            lato(C[c], C[a], C[k]) > 0,
        )
      ) {
        f.t.push([a, b, c]);
        break;
      }
    }

    L.splice(i % L.length, 1);
  }

  return f;
}

// contorni pronti
const cerchio = (r, n = 24, c = [0, 0]) =>
  passi(0, 2 * Math.PI, n)
    .slice(0, -1)
    .map(a => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
const rettangolo = (l, h, r = 0.004, c = [0, 0], n = 4) =>
  [
    [1, 1, 0],
    [-1, 1, 90],
    [-1, -1, 180],
    [1, -1, 270],
  ].flatMap(([sx, sy, a]) =>
    passi(a, a + 90, n).map(g => [
      c[0] + sx * (l / 2 - r) + Math.cos(g * GRADI) * r,
      c[1] + sy * (h / 2 - r) + Math.sin(g * GRADI) * r,
    ]),
  );

const scatola = (c, [lx, ly, lz], r = 0.004) =>
  unisci(
    [1, -1].map(s =>
      rilievo(
        rettangolo(lx, ly, r, [0, 0], 2),
        0,
        (s * lz) / 2,
        (a, b, h) => [c[0] + a, c[1] + b, c[2] + h],
        r * 0.7,
        false,
      ),
    ),
  );

// Vite a testa esagonale o tonda, rivolta verso dir
const vite = (c, dir, r = 0.005, tonda = false) =>
  tornio(
    tonda
      ? [
          [0, r],
          [r * 0.35, r * 0.9],
          [r * 0.6, r * 0.55],
          [r * 0.68, 0.0001],
        ]
      : [
          [0, r * 1.35],
          [r * 0.22, r * 1.35],
          [r * 0.22, r],
          [r * 0.95, r],
          [r * 1.1, r * 0.8],
          [r * 1.1, 0.0001],
        ],
    c,
    dir,
    tonda ? 10 : 6,
  );

// Molla a spirale tra a e b
function molla(a, b, R, filo, giri, lati = 6) {
  const [{ t, u, v }] = terne([a, b]);
  const l = Math.hypot(...meno(b, a));
  const P = passi(0, 1, giri * 11).map(k => {
    const g = k * giri * 2 * Math.PI;
    return piu(piu(piu(a, t, k * l), u, Math.cos(g) * R), v, Math.sin(g) * R);
  });
  return tubo(P, filo, { lati });
}

// ---- da qui in poi: normali e file

// Punti e normali definitivi: due facce vicine si fondono solo se l'angolo è sotto il limite
function rifinisci(f, angolo) {
  const chiave = p => p.map(v => Math.round(v * 2e4)).join();
  const saldi = new Map();
  const id = f.p.map(p => {
    const k = chiave(p);
    saldi.has(k) || saldi.set(k, saldi.size);
    return saldi.get(k);
  });
  const facce = [];

  for (const t of f.t) {
    const [a, b, c] = t.map(i => f.p[i]);
    const n = croce(meno(b, a), meno(c, a));

    if (Math.hypot(...n) > 1e-12 && new Set(t.map(i => id[i])).size === 3) {
      facce.push({ t, n, d: unita(n) });
    }
  }

  const vicine = Array.from({ length: saldi.size }, () => []);
  facce.forEach(q => q.t.forEach(i => vicine[id[i]].push(q)));
  const limite = Math.cos(angolo * GRADI);
  const o = { p: [], n: [], u: f.u && [], ix: [] };
  const noti = new Map();

  for (const q of facce) {
    for (const i of q.t) {
      let n = [0, 0, 0];

      for (const v of vicine[id[i]]) {
        if (scalare(v.d, q.d) > limite) {
          n = piu(n, v.n);
        }
      }

      n = unita(n);
      const k = id[i] + '|' + n.map(v => Math.round(v * 200)).join() + '|' + (f.u?.[i] || '');

      if (!noti.has(k)) {
        noti.set(k, o.p.length / 3);
        o.p.push(...f.p[i]);
        o.n.push(...n);
        o.u?.push(...(f.u[i] || [0, 0]));
      }

      o.ix.push(noti.get(k));
    }
  }

  return o;
}

const lineare = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const tinta = h => [1, 3, 5].map(i => +lineare(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4));

// metallo e ruvidità con cui Blender mostra ogni materiale del gioco
const ASPETTO = {
  vernice: [0, 0.3],
  plastica: [0, 0.62],
  gomma: [0, 0.85],
  battistrada: [0, 0.9],
  sella: [0, 0.78],
  metallo: [0.85, 0.35],
  cerchio: [0.45, 0.34],
  luce: [0, 0.3],
  lente: [0, 0.1],
  cristallo: [0.1, 0.03],
  decalcomanie: [0, 0.3],
};

// Un pezzo: [{ nome del materiale, colore, forma, angolo }] in un file .glb. Al posto della forma
// può esserci pronta: { p, n, u, c, ix }, con normali e colori dei punti già decisi. Per i materiali
// che non sono del gioco: aspetto [metallo, ruvidità] e luce, il colore che mandano
function scrivi(file, parti) {
  const blocchi = [];
  let lungo = 0;
  const g = {
    asset: { version: '2.0', generator: 'Maleossa ZP, strumenti/forme.js' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: path.basename(file, '.glb'), mesh: 0 }],
    meshes: [{ name: path.basename(file, '.glb'), primitives: [] }],
    materials: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  };

  const metti = (dati, type, componentType, target, limiti) => {
    const b = Buffer.from(dati.buffer, dati.byteOffset, dati.byteLength);
    const vuoto = (4 - (b.length % 4)) % 4;
    g.bufferViews.push({ buffer: 0, byteOffset: lungo, byteLength: b.length, target });
    blocchi.push(b, Buffer.alloc(vuoto));
    lungo += b.length + vuoto;
    const n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type];
    g.accessors.push({
      bufferView: g.bufferViews.length - 1,
      componentType,
      count: dati.length / n,
      type,
      ...limiti,
    });
    return g.accessors.length - 1;
  };

  let triangoli = 0;

  for (const parte of parti) {
    const { nome, colore = '#ffffff', forma: f, angolo = 34, pronta, aspetto, luce } = parte;
    const q = pronta || rifinisci(unisci(f), angolo);

    if (!q.ix.length) {
      continue;
    }

    triangoli += q.ix.length / 3;
    const min = [0, 1, 2].map(k => q.p.reduce((m, v, i) => (i % 3 === k && v < m ? v : m), 1e9));
    const max = [0, 1, 2].map(k => q.p.reduce((m, v, i) => (i % 3 === k && v > m ? v : m), -1e9));
    const [metallicFactor, roughnessFactor] = aspetto ||
      ASPETTO[/^[a-z]+/.exec(nome)[0]] || [0, 0.5];
    g.materials.push({
      name: nome,
      doubleSided: true,
      ...(luce && { emissiveFactor: tinta(luce) }),
      pbrMetallicRoughness: {
        baseColorFactor: [...tinta(colore), 1],
        metallicFactor,
        roughnessFactor,
      },
    });
    g.meshes[0].primitives.push({
      attributes: {
        POSITION: metti(new Float32Array(q.p), 'VEC3', 5126, 34962, {
          min: min.map(Math.fround),
          max: max.map(Math.fround),
        }),
        NORMAL: metti(new Float32Array(q.n), 'VEC3', 5126, 34962),
        ...(q.u && { TEXCOORD_0: metti(new Float32Array(q.u), 'VEC2', 5126, 34962) }),
        ...(q.c && { COLOR_0: metti(new Float32Array(q.c), 'VEC3', 5126, 34962) }),
      },
      indices: metti(new Uint32Array(q.ix), 'SCALAR', 5125, 34963),
      material: g.materials.length - 1,
    });
  }

  g.buffers.push({ byteLength: lungo });
  let testo = Buffer.from(JSON.stringify(g));
  testo = Buffer.concat([testo, Buffer.alloc((4 - (testo.length % 4)) % 4, 32)]);
  const capo = Buffer.alloc(20);
  capo.write('glTF', 0, 'latin1');
  capo.writeUInt32LE(2, 4);
  capo.writeUInt32LE(28 + testo.length + lungo, 8);
  capo.writeUInt32LE(testo.length, 12);
  capo.write('JSON', 16, 'latin1');
  const mezzo = Buffer.alloc(8);
  mezzo.writeUInt32LE(lungo, 0);
  mezzo.write('BIN\0', 4, 'latin1');
  fs.writeFileSync(file, Buffer.concat([capo, testo, mezzo, ...blocchi]));
  return triangoli;
}

// Tutti i pezzi di una cartella di parts/. Quelli che non ci sono più si tolgono, tranne i nomi in
// tieni, che non nascono da uno script
function salva(cartella, pezzi, tieni = []) {
  const dir = path.join(__dirname, '..', 'parts', cartella);
  fs.mkdirSync(dir, { recursive: true });

  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.glb') && !pezzi[f.slice(0, -4)] && !tieni.includes(f.slice(0, -4))) {
      fs.unlinkSync(path.join(dir, f));
    }
  }

  let totale = 0;

  for (const [nome, parti] of Object.entries(pezzi)) {
    totale += scrivi(path.join(dir, nome + '.glb'), parti);
  }

  console.log(`${cartella}: ${Object.keys(pezzi).length} pezzi, ${totale} triangoli`);
}

module.exports = {
  GRADI,
  clamp,
  mix,
  liscio,
  passi,
  piu,
  meno,
  unita,
  croce,
  curva,
  percorso,
  unisci,
  sposta,
  gira,
  specchia,
  coppia,
  trasla,
  ruota,
  rete,
  tappo,
  botte,
  tubo,
  asta,
  tornio,
  rilievo,
  cerchio,
  rettangolo,
  scatola,
  vite,
  molla,
  scrivi,
  salva,
};
