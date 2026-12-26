// Versione leggera di un pezzo, per gli scooter degli avversari: meno triangoli, stessa forma.
// Accorcia uno alla volta gli spigoli che spostano meno la superficie (metodo di Garland e
// Heckbert). I punti restano quelli di partenza, quindi colori, normali e mappe UV non cambiano.
const QUANTI = 0.36; // triangoli da tenere, se la forma lo permette
const SCARTO = 0.006; // metri: oltre questo errore ci si ferma

function alleggerisci({ p, n, ix }) {
  const NV = p.length / 3;
  const meta = Math.floor((ix.length / 3) * QUANTI);

  if (ix.length < 36) {
    return ix;
  }

  // punti nello stesso posto ma con normale o mappa diverse: sono uno spigolo vivo o una cucitura
  const posto = new Int32Array(NV);
  const quanti = new Int32Array(NV);
  const noti = new Map();

  for (let i = 0; i < NV; i++) {
    const k = [0, 1, 2].map(c => Math.round(p[i * 3 + c] * 1e5)).join();
    noti.has(k) || noti.set(k, i);
    posto[i] = noti.get(k);
    quanti[posto[i]]++;
  }

  let tri = ix.slice();
  // errore di ogni punto: somma dei piani dei triangoli attorno, come matrice simmetrica 4x4
  const Q = new Float64Array(NV * 10);

  const piano = (v, a, b, c, d, peso) => {
    const o = v * 10;
    [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d].forEach(
      (x, i) => (Q[o + i] += x * peso),
    );
  };

  const punto = i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const croce = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];

  const orli = () => {
    const E = new Map();

    for (let i = 0; i < tri.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const a = posto[tri[i + k]];
        const b = posto[tri[i + ((k + 1) % 3)]];
        const e = a < b ? a * NV + b : b * NV + a;
        E.set(e, (E.get(e) || 0) + 1);
      }
    }

    return E;
  };

  const E0 = orli();

  for (let i = 0; i < tri.length; i += 3) {
    const [a, b, c] = [punto(tri[i]), punto(tri[i + 1]), punto(tri[i + 2])];
    const N = croce(meno(b, a), meno(c, a));
    const l = Math.hypot(...N);

    if (l < 1e-14) {
      continue;
    }

    const [x, y, z] = N.map(v => v / l);

    for (let k = 0; k < 3; k++) {
      piano(posto[tri[i + k]], x, y, z, -(x * a[0] + y * a[1] + z * a[2]), l);
    }

    // il bordo di un pannello deve restare dov'è: piano dritto sul bordo
    for (let k = 0; k < 3; k++) {
      const s = posto[tri[i + k]];
      const e = posto[tri[i + ((k + 1) % 3)]];

      if (E0.get(s < e ? s * NV + e : e * NV + s) !== 1) {
        continue;
      }

      const A = punto(s);
      const d = meno(punto(e), A);
      const w = croce(d, [x, y, z]);
      const lw = Math.hypot(...w) || 1;
      const [u, v, t] = w.map(q => q / lw);

      for (const j of [s, e]) {
        piano(j, u, v, t, -(u * A[0] + v * A[1] + t * A[2]), l * 4);
      }
    }
  }

  const errore = (da, a) => {
    const [x, y, z] = punto(a);
    const o = posto[da] * 10;
    const q = i => Q[o + i];
    const e =
      q(0) * x * x +
      2 * q(1) * x * y +
      2 * q(2) * x * z +
      2 * q(3) * x +
      q(4) * y * y +
      2 * q(5) * y * z +
      2 * q(6) * y +
      q(7) * z * z +
      2 * q(8) * z +
      q(9);
    return Math.max(0, e);
  };

  // area attorno a un punto, per avere l'errore in metri
  const area = new Float64Array(NV);

  for (let i = 0; i < tri.length; i += 3) {
    const [a, b, c] = [punto(tri[i]), punto(tri[i + 1]), punto(tri[i + 2])];
    const l = Math.hypot(...croce(meno(b, a), meno(c, a)));

    for (let k = 0; k < 3; k++) {
      area[posto[tri[i + k]]] += l;
    }
  }

  for (let giro = 0; giro < 40 && tri.length / 3 > meta; giro++) {
    const E = orli();
    const orlo = new Uint8Array(NV);

    for (const [e, k] of E) {
      if (k !== 2) {
        orlo[Math.floor(e / NV)] = orlo[e % NV] = 1;
      }
    }

    const vicini = Array.from({ length: NV }, () => []);

    for (let i = 0; i < tri.length; i++) {
      vicini[tri[i]].push(i - (i % 3));
    }

    const mosse = [];

    for (let i = 0; i < tri.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        for (const [da, a] of [
          [tri[i + k], tri[i + ((k + 1) % 3)]],
          [tri[i + ((k + 1) % 3)], tri[i + k]],
        ]) {
          const s = posto[da];
          const e = posto[a];

          // gli spigoli vivi restano fermi; sul bordo si scorre solo lungo il bordo
          if (
            s === e ||
            quanti[s] > 1 ||
            (orlo[s] && E.get(s < e ? s * NV + e : e * NV + s) !== 1)
          ) {
            continue;
          }

          const gira =
            1 -
            (n[da * 3] * n[a * 3] + n[da * 3 + 1] * n[a * 3 + 1] + n[da * 3 + 2] * n[a * 3 + 2]);
          const scarto = Math.sqrt(errore(da, a) / (area[s] || 1e-12));

          if (scarto < SCARTO && gira < 0.35) {
            mosse.push([scarto + gira * 0.004, da, a]);
          }
        }
      }
    }

    mosse.sort((x, y) => x[0] - y[0]);
    const fermo = new Uint8Array(NV);
    const verso = Int32Array.from({ length: NV }, (_, i) => i);
    let via = 0;

    for (const [, da, a] of mosse) {
      if (tri.length / 3 - via <= meta) {
        break;
      }

      if (fermo[posto[da]] || fermo[posto[a]]) {
        continue;
      }

      // nessun triangolo si deve ribaltare
      const A = punto(a);
      let tolti = 0;
      const bene = vicini[da].every(i => {
        const v = [tri[i], tri[i + 1], tri[i + 2]];

        if (v.some(j => posto[j] === posto[a])) {
          tolti++;
          return true;
        }

        const P = v.map(punto);
        const prima = croce(meno(P[1], P[0]), meno(P[2], P[0]));
        const D = v.map((j, k) => (j === da ? A : P[k]));
        const dopo = croce(meno(D[1], D[0]), meno(D[2], D[0]));
        const s = prima[0] * dopo[0] + prima[1] * dopo[1] + prima[2] * dopo[2];
        return s > 0.25 * Math.hypot(...prima) * Math.hypot(...dopo);
      });

      if (!bene || !tolti) {
        continue;
      }

      verso[da] = a;
      via += tolti;

      for (let k = 0; k < 10; k++) {
        Q[posto[a] * 10 + k] += Q[posto[da] * 10 + k];
      }

      area[posto[a]] += area[posto[da]];

      for (const i of vicini[da]) {
        for (let k = 0; k < 3; k++) {
          fermo[posto[tri[i + k]]] = 1;
        }
      }
    }

    if (!via) {
      break;
    }

    const dopo = [];

    for (let i = 0; i < tri.length; i += 3) {
      const [a, b, c] = [verso[tri[i]], verso[tri[i + 1]], verso[tri[i + 2]]];

      if (posto[a] !== posto[b] && posto[b] !== posto[c] && posto[a] !== posto[c]) {
        dopo.push(a, b, c);
      }
    }

    tri = dopo;
  }

  return tri;
}

module.exports = { alleggerisci };
