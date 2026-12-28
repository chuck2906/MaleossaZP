// Piste create con l'editor. Il file (piste/<id>.json) dice solo da dove passa la strada, le quote,
// il fondo, il paesaggio e gli oggetti: qui diventa un tracciato a passi di 5 metri e una scheda
// uguale a quella delle strade fatte a mano.
// Lo usano anche l'editor e strumenti/piste.js, quindi niente three.js e niente pagina.

// cieli pronti: colori e luce, misurati sulle due strade di Altofonte più due varianti
const CIELI = {
  sereno: {
    n: 'Sereno',
    sky: ['#2a66b4', '#e9d9bf'],
    sunC: '#ffdcae',
    alt: 0.36,
    hemi: '#8f8166',
    luce: {
      medio: '#9dbbd8',
      sole: 3.9,
      cielo: 1.75,
      env: 1.1,
      esp: 1.06,
      terra: '#8d7a52',
      bosco: '#4c5836',
      foschia: [30, 2300],
    },
  },
  mezzogiorno: {
    n: 'Mezzogiorno',
    sky: ['#2f74c4', '#dfe3dc'],
    sunC: '#fff0d2',
    alt: 1.1,
    hemi: '#7a7a58',
    luce: {
      medio: '#a6c3dc',
      sole: 4.3,
      cielo: 1.9,
      env: 1,
      esp: 1.02,
      terra: '#7d6e4c',
      bosco: '#3f5230',
      foschia: [30, 2500],
    },
  },
  tramonto: {
    n: 'Tramonto',
    sky: ['#3a5a9a', '#f0b98a'],
    sunC: '#ffb070',
    alt: 0.2,
    hemi: '#7d6450',
    luce: {
      medio: '#c9a99c',
      sole: 3.6,
      cielo: 1.5,
      env: 1,
      esp: 1.12,
      terra: '#7d6243',
      bosco: '#47482c',
      foschia: [30, 2000],
    },
  },
  coperto: {
    n: 'Coperto',
    sky: ['#7f8e9d', '#cdd2d4'],
    sunC: '#fff3e2',
    alt: 0.8,
    hemi: '#74746a',
    luce: {
      medio: '#b2bcc4',
      sole: 1.9,
      cielo: 2.6,
      env: 1.15,
      esp: 1.06,
      terra: '#6f6a55',
      bosco: '#3f4a33',
      foschia: [30, 1500],
    },
  },
};

const FONDI = {
  nuovo: { n: 'Nuovo', tono: '#4b4c4d', medio: [69, 70, 70], rappezzi: 0, crepe: 0 },
  vecchio: { n: 'Vecchio', tono: '#64615b', medio: [89, 80, 70], rappezzi: 18, crepe: 1 },
  rovinato: { n: 'Rovinato', tono: '#6a645a', medio: [74, 58, 44], rappezzi: 42, crepe: 2.4 },
};

// metri di strada diritta aggiunti prima e dopo il disegno: la strada non finisce mai nel vuoto
const CODA = 250;

// Curva che passa da tutti i punti (Catmull-Rom centripeta: niente cappi dove i punti sono vicini)
function curvaPerPunti(punti) {
  const P = punti.map(([x, z]) => [x, z]);
  const n = P.length;
  const oltre = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  const Q = [oltre(P[0], P[1]), ...P, oltre(P[n - 1], P[n - 2])];
  const out = [P[0]];

  for (let i = 1; i < n; i++) {
    const [a, b, c, d] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]];
    const passo = (u, v) => Math.max(1e-3, Math.sqrt(Math.hypot(u[0] - v[0], u[1] - v[1])));
    const t1 = passo(a, b);
    const t2 = t1 + passo(b, c);
    const t3 = t2 + passo(c, d);
    const pezzi = Math.max(4, Math.ceil(Math.hypot(b[0] - c[0], b[1] - c[1])));

    for (let k = 1; k <= pezzi; k++) {
      const t = t1 + ((t2 - t1) * k) / pezzi;
      out.push(
        [0, 1].map(j => {
          const A1 = (a[j] * (t1 - t) + b[j] * t) / t1;
          const A2 = (b[j] * (t2 - t) + c[j] * (t - t1)) / (t2 - t1);
          const A3 = (c[j] * (t3 - t) + d[j] * (t - t2)) / (t3 - t2);
          const B1 = (A1 * (t2 - t) + A2 * t) / t2;
          const B2 = (A2 * (t3 - t) + A3 * (t - t1)) / (t3 - t1);
          return (B1 * (t2 - t) + B2 * (t - t1)) / (t2 - t1);
        }),
      );
    }
  }

  return out;
}

// Quote lungo la strada: passa da ogni punto senza creare gobbe che non ci sono (cubica monotona)
function quotaPerPunti(quote) {
  const Q = (quote?.length ? quote : [[0, 0]]).map(q => [...q]).sort((a, b) => a[0] - b[0]);
  const n = Q.length;

  if (n < 2) {
    return () => Q[0][1];
  }

  const m = Q.slice(1).map((q, i) => (q[1] - Q[i][1]) / Math.max(1e-6, q[0] - Q[i][0]));
  const g = Q.map((_, i) => {
    if (!i || i === n - 1) {
      return 0;
    }

    return m[i - 1] * m[i] <= 0 ? 0 : (2 * m[i - 1] * m[i]) / (m[i - 1] + m[i]);
  });
  // agli estremi la pendenza continua com'è: in fondo la strada torna in piano da sola
  g[0] = m[0];
  g[n - 1] = m[n - 2];

  return s => {
    if (s <= Q[0][0]) {
      const k = Q[0][0] - s;
      return Q[0][1] - g[0] * 60 * (1 - Math.exp(-k / 60));
    }

    if (s >= Q[n - 1][0]) {
      const k = s - Q[n - 1][0];
      return Q[n - 1][1] + g[n - 1] * 60 * (1 - Math.exp(-k / 60));
    }

    let i = 0;

    while (s > Q[i + 1][0]) {
      i++;
    }

    const h = Q[i + 1][0] - Q[i][0];
    const t = (s - Q[i][0]) / h;
    const u = 1 - t;
    return (
      Q[i][1] * (1 + 2 * t) * u * u +
      g[i] * h * t * u * u +
      Q[i + 1][1] * t * t * (3 - 2 * t) -
      g[i + 1] * h * t * t * u
    );
  };
}

// strada: { punti, partenza, quote }. Rende x, z, y ogni 5 m, A (metri prima della partenza),
// lunga (metri disegnati dopo la partenza) e raggio (curva più stretta, in metri)
function tracciatoLibero(strada) {
  const C = curvaPerPunti(strada.punti);
  const L = [0];

  for (let i = 1; i < C.length; i++) {
    L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  }

  const tot = L.at(-1);
  const prima = Math.ceil((strada.partenza + CODA) / 5) * 5;
  const dopo = Math.ceil((tot - strada.partenza + CODA + 150) / 5) * 5;
  const verso = (a, b) => {
    const h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / h, (b[1] - a[1]) / h];
  };
  const v0 = verso(C[0], C[Math.min(3, C.length - 1)]);
  const v1 = verso(C[Math.max(0, C.length - 4)], C.at(-1));
  const Y = quotaPerPunti(strada.quote);
  const y0 = Y(0);
  const x = [];
  const z = [];
  const y = [];
  let i = 0;

  for (let s = -prima; s <= dopo; s += 5) {
    const u = s + strada.partenza;
    y.push(Y(s) - y0);

    if (u <= 0) {
      x.push(C[0][0] + v0[0] * u);
      z.push(C[0][1] + v0[1] * u);
    } else if (u >= tot) {
      x.push(C.at(-1)[0] + v1[0] * (u - tot));
      z.push(C.at(-1)[1] + v1[1] * (u - tot));
    } else {
      while (L[i + 1] < u) {
        i++;
      }

      const t = (u - L[i]) / (L[i + 1] - L[i]);
      x.push(C[i][0] + (C[i + 1][0] - C[i][0]) * t);
      z.push(C[i][1] + (C[i + 1][1] - C[i][1]) * t);
    }
  }

  // raggio minimo su 30 m, come lo misura DragRoad.curv
  let raggio = 1e5;
  const h = x.map((_, k) => {
    const a = Math.max(0, k - 2);
    const b = Math.min(x.length - 1, k + 2);
    return Math.atan2(z[b] - z[a], x[b] - x[a]);
  });

  for (let k = 3; k < x.length - 3; k++) {
    const d = h[k + 3] - h[k - 3];
    raggio = Math.min(raggio, 30 / Math.max(3e-4, Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))));
  }

  return { x, z, y, a: prima, lunga: tot - strada.partenza, raggio };
}

// La scheda che il resto del gioco si aspetta, a partire dal file dell'editor
function schedaPista(pista, tracciato) {
  const { strada } = pista;
  const { n, alt: altezza, ...cielo } = CIELI[pista.cielo] || CIELI.sereno;
  const giro = ((pista.sole ?? 150) * Math.PI) / 180;
  const hw = strada.larghezza / 2;
  const dist = [...pista.dist].sort((a, b) => a - b);
  return {
    id: pista.id,
    name: pista.name,
    breve: pista.breve || pista.name,
    place: pista.place || 'Pista inventata',
    temp: pista.temp ?? 24,
    alt: pista.alt ?? 100,
    bump: { nuovo: 0.1, vecchio: 0.3, rovinato: 0.55 }[strada.asfalto] ?? 0.3,
    um: pista.um ?? 60,
    vento: pista.vento ?? 0,
    mu: pista.mu ?? 1,
    dist,
    ...cielo,
    sun: [Math.cos(giro) * 0.87, altezza, Math.sin(giro) * 0.87],
    sez: {
      hw,
      cor: Math.min(2.6, Math.max(1.4, hw * 0.465)),
      bor: hw - 0.35,
      riga: hw - 0.7,
      inv: hw < 5 ? 0.1 : 0.25,
    },
    // sotto i 700 m di raggio le curve contano: limitano la velocità
    ...(tracciato.raggio < 700 ? { curve: 1 } : {}),
    // dalle strade di montagna si vede lontano: meno foschia
    ...(pista.terreno?.rilievo ? { luce: { ...cielo.luce, foschia: [80, 9000] } } : {}),
    frena: 0.8,
    // sulle strade lunghe un TMAX arriva a 280 km/h: gli servono più di 270 m per fermarsi
    fine: dist.at(-1) + (dist.at(-1) > 700 ? 340 : 230),
    asfalto: strada.asfalto,
    d: pista.d || '',
    f: pista.f || '',
  };
}
