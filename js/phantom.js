// Malaguti Phantom F12 "4 cilindri" del Team Cristofolini Racing, esemplare unico del 2006.
// Ricalcato dalla foto della fiancata sinistra (Scooter Magazine): i punti sono in pixel di quella
// foto, anche per la livrea, che è dipinta sulla stessa proiezione.
const PHANTOM = {
  wb: 1.27,
  R: [0.238, 0.24],
  w: [0.056, 0.072],
  rr: 0.165,
  raz: 5,
  rz: 1.75,
  cu: 0.35,
  disc: 1,
  df: 0.15,
  fx: 0,
  pic: 1,
  liscia: 1,
  pil: { h: [0.27, 0.905], g: [0.835, 1.075, 0.3], f: [0.72, 0.425, 0.13] },
};

// da pixel della foto a metri: 457 pixel per metro, il terreno sale di 30 pixel tra le due ruote
const FX = px => (775 - px) / 457;
const FY = (px, py) => (636 - (px - 195) * 0.0517 - py) / 457;

// dalla foto alla texture: metà alta fianco sinistro, metà bassa fianco destro, specchiato
const tinta = (px, py, s) => {
  const u = (px - 120) / 760;
  const v = clamp((1 - (FY(px, py) - 0.1) / 1.15) * 0.5, 0.002, 0.498);
  return s < 0 ? [u, v] : [1 - u, 0.5 + v];
};

const RETRO = [0.42, 0.003, 0.33, 0.095]; // interno dello scudo, sdraiato
const CARTER = [0.42, 0.105, 0.33, 0.055]; // scritta sul carter, a fondo trasparente

function atlasPhantom(look, size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const [blu, bianco, rosso] = look.c;

  for (const s of [-1, 1]) {
    const C = ([px, py]) => tinta(px, py, s).map(k => k * size);
    x.save();
    x.beginPath();
    x.rect(0, s < 0 ? 0 : size / 2, size, size / 2);
    x.clip();
    x.fillStyle = blu;
    x.fillRect(0, 0, size, size);

    const macchia = (col, ...P) => {
      x.fillStyle = col;
      x.beginPath();
      P.forEach(p => x.lineTo(...C(p)));
      x.fill();
    };

    // testo dritto su tutti e due i lati: solo la posizione e l'angolo si specchiano
    const testo = (
      t,
      px,
      py,
      gradi,
      h,
      col,
      font = "italic 800 1px 'Saira Extra Condensed'",
      l,
    ) => {
      x.save();
      x.translate(...C([px, py]));
      x.scale(size / 760, size / 1051);
      x.rotate((gradi * Math.PI * (s < 0 ? 1 : -1)) / 180);
      x.scale(h, h);
      x.font = font;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = col;
      x.scale(l || 1, 1);
      x.fillText(t, 0, 0);
      x.restore();
    };

    const NERO = "800 1px 'Inter', sans-serif";
    const GRAZIE = "italic 700 1px 'Times New Roman', 'Liberation Serif', serif";

    // manubrio
    macchia(
      bianco,
      [285, 60],
      [420, 60],
      [420, 118],
      [352, 104],
      [318, 146],
      [330, 190],
      [285, 190],
    );
    macchia(blu, [326, 96], [356, 76], [340, 104], [352, 104], [324, 134], [328, 116]);

    // scudo: bianco dietro con le fiammate che entrano nel blu
    macchia(
      bianco,
      [306, 160],
      [370, 160],
      [350, 236],
      [322, 262],
      [250, 304],
      [276, 274],
      [246, 276],
      [292, 236],
      [268, 236],
      [306, 206],
      [288, 206],
    );
    macchia(bianco, [178, 322], [236, 278], [216, 284], [246, 262], [204, 280], [188, 298]);
    // faro, prese d'aria
    macchia('#20242a', [252, 262], [262, 238], [296, 219], [290, 236], [268, 254]);
    macchia('#aeb9c2', [260, 256], [268, 240], [290, 226], [286, 235], [270, 250]);
    macchia('#101214', [192, 282], [206, 262], [232, 256], [226, 272]);
    // fascia rossa e filo bianco
    macchia(bianco, [146, 380], [200, 349], [312, 299], [268, 345], [222, 394], [190, 380]);
    macchia(rosso, [152, 377], [202, 353], [306, 304], [266, 341], [224, 387], [192, 376]);
    testo('CRISTOFOLINI', 217, 324, -36, 18, bianco, NERO, 0.6);
    testo('TEAM', 206, 312, -36, 10, bianco, NERO, 0.8);
    testo('Winston', 243, 243, -14, 15, bianco, GRAZIE);
    testo('CRISTOFOLINI RACING', 306, 268, -27, 6, blu, NERO, 0.75);

    // fianco basso
    macchia('#8d949b', [312, 352], [328, 366], [352, 424], [340, 432], [318, 388]);

    for (let i = 0; i < 6; i++) {
      macchia(
        '#15181c',
        [315 + i * 5, 360 + i * 11],
        [324 + i * 5, 366 + i * 11],
        [326 + i * 5, 370 + i * 11],
        [317 + i * 5, 366 + i * 11],
      );
    }

    testo('Winston', 294, 434, 53, 47, bianco, GRAZIE, 0.95);
    // aquila stilizzata
    macchia(
      bianco,
      [337, 484],
      [350, 494],
      [368, 495],
      [390, 500],
      [372, 501],
      [380, 505],
      [360, 503],
      [346, 500],
    );
    macchia(
      bianco,
      [300, 590],
      [306, 548],
      [402, 540],
      [388, 532],
      [470, 527],
      [452, 518],
      [520, 508],
      [502, 498],
      [556, 484],
      [540, 474],
      [592, 456],
      [622, 428],
      [664, 404],
      [664, 440],
      [570, 550],
      [440, 575],
    );
    testo('TEAM', 440, 490, -3, 13, bianco, NERO, 0.9);
    testo('CRISTOFOLINI', 444, 504, -3, 17, bianco, NERO, 0.8);
    testo('Racing', 466, 515, -3, 12, bianco, GRAZIE);
    testo('T.C.R.', 508, 526, -5, 17, blu, NERO, 0.9);

    // tunnel della pedana
    macchia(
      bianco,
      [404, 462],
      [440, 432],
      [428, 432],
      [476, 408],
      [462, 408],
      [505, 392],
      [548, 392],
      [548, 408],
      [500, 424],
      [512, 428],
      [462, 442],
      [470, 446],
    );

    // coda: bianca sopra, blu davanti, rossa sotto
    macchia(bianco, [600, 288], [648, 258], [704, 226], [690, 140], [885, 140], [885, 300]);
    macchia(rosso, [676, 285], [744, 242], [872, 182], [872, 300]);
    macchia(blu, [700, 176], [712, 146], [746, 150], [738, 190], [726, 172]);
    testo('TEAM CRISTOFOLINI', 790, 191, -13, 11.5, '#15171a', NERO, 0.9);
    x.restore();
  }

  // interno dello scudo: l'altezza corre lungo u
  const R = RETRO.map(k => k * size);
  x.save();
  x.translate(R[0], R[1]);
  x.beginPath();
  x.rect(0, 0, R[2], R[3]);
  x.clip();
  x.scale(R[2], R[3]);
  x.fillStyle = blu;
  x.fillRect(0, 0, 1, 1);
  x.fillStyle = bianco;

  for (const m of [0, 1]) {
    x.save();

    if (m) {
      x.translate(0, 1);
      x.scale(1, -1);
    }

    x.beginPath();
    [
      [0.5, 0.36],
      [0.72, 0.42],
      [1, 0.3],
      [1, 0.4],
      [0.76, 0.5],
      [0.5, 0.44],
    ].forEach(p => x.lineTo(...p));
    x.fill();
    x.restore();
  }

  x.restore();
  x.save();
  x.translate(R[0], R[1] + R[3] / 2);
  x.fillStyle = bianco;
  x.textAlign = 'center';
  x.textBaseline = 'middle';

  for (const [t, u, h] of [
    ['WWW.TEAMCRISTOFOLINI.COM', 0.07, 0.075],
    ['T.C.R.', 0.21, 0.2],
    ['RACING KIT 80cc', 0.3, 0.07],
  ]) {
    x.save();
    x.translate(u * R[2], 0);
    // il testo si legge da dietro: destra e altezza scambiate
    x.transform(0, 1, 1, 0, 0, 0);
    x.font = `800 ${h * R[3]}px 'Inter', sans-serif`;
    x.fillText(t, 0, 0);
    x.restore();
  }

  x.restore();
  // scritta sul carter della trasmissione
  const K = CARTER.map(k => k * size);
  x.clearRect(...K);
  x.fillStyle = '#15171a';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `800 ${K[3] * 0.5}px 'Inter', sans-serif`;
  x.fillText('CRISTOFOLINI', K[0] + K[2] / 2, K[1] + K[3] * 0.3, K[2] * 0.96);
  x.font = `800 ${K[3] * 0.36}px 'Inter', sans-serif`;
  x.fillText('TEAM', K[0] + K[2] / 2, K[1] + K[3] * 0.76);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function geoPhantom(lo, mc) {
  const key = 'phantom' + (lo ? 'l' : '') + (mc ? 'm' : '');

  if (geoCache[key]) {
    return geoCache[key];
  }

  const A = gruppi();
  const Z = gruppi();
  const W = PHANTOM.wb;
  const N = n => Math.max(4, Math.round(n * (lo ? 0.45 : 1)));
  const INTERO = [0, 0, 1, 1];
  const nero = '#17181a';
  const scuro = '#232528';
  const grezzo = '#a7acb1';
  // punto della foto, a distanza z dal centro, sul lato s
  const F = (px, py, z = 0) => [FX(px), FY(px, py), z];
  const V = (px, py, z, s) => [FX(px), FY(px, py), z * s, ...tinta(px, py, s)];
  const D = new THREE.Matrix4().makeTranslation(-W, 0, 0);

  const vernice = (G, nu, nv, f, m) => {
    for (const s of [-1, 1]) {
      G.ver.add(
        surf(N(nu), N(nv), (u, v) => f(u, v, s), INTERO),
        null,
        m,
      );
    }
  };

  // cilindro tornito tra due punti: pr in [raggio, quota da 0 a 1]
  const canna = (G, a, b, pr, col, n = 18, m) => {
    const d = U3.sub(b, a);
    const l = U3.len(d);
    const V4 = verso(a, d);
    G.add(
      tornio(
        pr.map(([r, h]) => [r, h * l]),
        N(n),
      ),
      col,
      m ? m.clone().multiply(V4) : V4,
    );
  };

  const asta = (G, a, b, r, col, m) =>
    canna(
      G,
      a,
      b,
      [
        [0, 0],
        [r, 0],
        [r, 1],
        [0, 1],
      ],
      col,
      12,
      m,
    );

  // ===== scudo =====
  // [pixel in alto, bordo davanti al centro, bordo dietro, mezza larghezza]
  const maschera = [
    [168, 292, 322, 0.07],
    [186, 262, 350, 0.135],
    [212, 236, 349, 0.165],
    [240, 219, 344, 0.18],
    [270, 203, 333, 0.188],
    [305, 188, 322, 0.19],
    [330, 176, 290, 0.186],
    [352, 162, 263, 0.176],
    [368, 152, 243, 0.162],
    [378, 156, 230, 0.15],
  ];
  const T = maschera.map((r, i) => [i, ...r]);

  vernice(A, 18, 26, (u, v, s) => {
    const i = v * (T.length - 1);
    const a = (u * Math.PI) / 2;
    const px = mix(tab(T, i, 2), tab(T, i, 3), Math.pow(1 - Math.cos(a), 0.85));
    return V(px, tab(T, i, 1), tab(T, i, 4) * Math.pow(Math.sin(a), 0.8), s);
  });
  // sotto il becco
  A.plast.add(
    surf(N(14), 3, (u, v) => {
      const a = (u - 0.5) * Math.PI;
      const px = mix(156, 230, 1 - Math.cos(a));
      return F(mix(px, 262, v), mix(377, 352, v), Math.sin(a) * mix(0.148, 0.1, v));
    }),
    nero,
  );

  // interno dello scudo, dalla parte del pilota
  const interno = [
    [168, 322, 0.07],
    [186, 350, 0.135],
    [212, 349, 0.165],
    [240, 344, 0.18],
    [270, 333, 0.188],
    [305, 324, 0.19],
    [350, 336, 0.186],
    [400, 354, 0.18],
    [440, 380, 0.176],
    [462, 402, 0.17],
  ].map((r, i) => [i, ...r]);

  A.ver.add(
    surf(
      N(16),
      N(22),
      (u, v) => {
        const i = v * (interno.length - 1);
        const z = u * 2 - 1;
        const px = tab(interno, i, 2) - 26 * (1 - Math.pow(Math.abs(z), 3)) * Math.min(1, i);
        return [...F(px, tab(interno, i, 1), z * tab(interno, i, 3)), v, u];
      },
      RETRO,
    ),
    null,
  );

  // ===== fianchi, dal becco alla coda del puntale =====
  // [px, py del bordo basso, px, py del bordo alto, z basso, z alto]
  const fianco = [
    [222, 387, 322, 303, 0.158, 0.19],
    [230, 415, 326, 340, 0.164, 0.19],
    [250, 447, 336, 384, 0.168, 0.187],
    [284, 482, 352, 424, 0.168, 0.184],
    [310, 528, 384, 456, 0.158, 0.181],
    [318, 577, 424, 462, 0.13, 0.18],
    [440, 557, 484, 455, 0.128, 0.178],
    [558, 535, 548, 437, 0.122, 0.17],
    [600, 474, 602, 426, 0.128, 0.158],
    [650, 420, 654, 412, 0.128, 0.138],
  ].map((r, i) => [i, ...r]);

  const pelle = (i, v, dentro = 0) => {
    const k = n => tab(fianco, i, n);
    return [
      mix(k(1), k(3), v),
      mix(k(2), k(4), v),
      mix(k(5), k(6), v) + 0.012 * Math.sin(Math.PI * v) - dentro,
    ];
  };

  vernice(A, 9, 44, (u, v, s) => V(...pelle(v * 9, u), s));

  for (const s of [-1, 1]) {
    A.plast.add(
      surf(3, N(24), (u, v) => {
        const [px, py, z] = pelle(v * 9, u, 0.007);
        return F(px, py, z * s);
      }),
      nero,
    );
  }

  // fondo del puntale
  A.plast.add(
    surf(2, N(8), (u, v) => {
      const [px, py, z] = pelle(mix(5, 8, v), 0);
      return F(px, py, (u * 2 - 1) * z);
    }),
    nero,
  );

  // pedana e tunnel
  A.v1.add(
    surf(2, N(6), (u, v) => {
      const px = mix(384, 566, v);
      return F(px, mix(462, 438, v * v), (u * 2 - 1) * 0.178);
    }),
    '#ffffff',
  );

  for (const s of [-1, 1]) {
    for (let i = 0; i < (lo ? 2 : 4); i++) {
      A.plast.add(
        box(0.2, 0.004, 0.009),
        nero,
        M(FX(452), FY(452, 456) + 0.004, s * (0.098 + i * (lo ? 0.04 : 0.018)), 0, 0, -0.04),
      );
    }
  }

  const tunnel = [
    [366, 452, 470, 0.06],
    [400, 436, 470, 0.07],
    [450, 414, 470, 0.072],
    [505, 398, 468, 0.075],
    [545, 396, 462, 0.072],
    [560, 412, 455, 0.05],
  ].map((r, i) => [i, ...r]);

  vernice(A, 9, 16, (u, v, s) => {
    const i = v * 5;
    const a = u * Math.PI * 0.62;
    const t = tab(tunnel, i, 2);
    const b = tab(tunnel, i, 3);
    return V(
      tab(tunnel, i, 1),
      mix(t, b, (1 - sp(Math.cos(a), 0.7)) / 1.35),
      tab(tunnel, i, 4) * sp(Math.sin(a), 0.7),
      s,
    );
  });

  // ===== coda da Honda GP 125 =====
  const coda = [
    [512, 258, 314, 0.075],
    [530, 249, 314, 0.1],
    [570, 243, 296, 0.122],
    [625, 238, 280, 0.13],
    [680, 230, 268, 0.126],
    [696, 196, 264, 0.12],
    [708, 160, 260, 0.114],
    [740, 153, 250, 0.1],
    [790, 160, 230, 0.076],
    [835, 169, 206, 0.046],
    [864, 177, 186, 0.016],
    [868, 180, 183, 0.004],
  ].map((r, i) => [i, ...r]);

  vernice(A, 14, 46, (u, v, s) => {
    const i = v * (coda.length - 1);
    const a = u * Math.PI;
    const t = tab(coda, i, 2);
    const b = tab(coda, i, 3);
    return V(
      tab(coda, i, 1),
      (t + b) / 2 - ((b - t) / 2) * sp(Math.cos(a), 0.75),
      tab(coda, i, 4) * sp(Math.sin(a), 0.75),
      s,
    );
  });

  // cuscino piatto e imbottitura contro il codone
  const morbido = [
    [548, 246, 0.02],
    [556, 239, 0.085],
    [600, 235, 0.102],
    [650, 231, 0.104],
    [678, 225, 0.1],
    [688, 200, 0.092],
    [698, 168, 0.078],
    [708, 152, 0.05],
    [712, 151, 0.004],
  ].map((r, i) => [i, ...r]);

  A.sella.add(
    surf(N(14), N(30), (u, v) => {
      const i = v * 8;
      const z = u * 2 - 1;
      const px = tab(morbido, i, 1);
      const py = tab(morbido, i, 2) + 9 * Math.pow(Math.abs(z), 5);
      return F(px - (i > 4 ? 4 : 0), py - 3, z * tab(morbido, i, 3));
    }),
    '#1b1c1f',
  );
  asta(A.metal, F(737, 152), F(737, 136), 0.008, '#1f7fb8');
  // batteria davanti alla sella
  A.plast.add(box(0.07, 0.125, 0.12), '#101113', M(FX(521), FY(521, 281), 0, 0, 0, -0.2));

  for (const h of lo ? [] : [-0.03, 0.005, 0.04]) {
    A.plast.add(
      box(0.074, 0.004, 0.124),
      '#2e3136',
      M(FX(521) - h * 0.2, FY(521, 281) + h, 0, 0, 0, -0.2),
    );
  }

  // ===== telaio =====
  for (const s of [-1, 1]) {
    asta(A.metal, F(553, 306, s * 0.075), F(538, 405, s * 0.085), 0.012, '#c5cacf');
    asta(A.metal, F(560, 330, s * 0.08), F(574, 432, s * 0.09), 0.01, '#c5cacf');
    asta(A.metal, F(538, 405, s * 0.085), F(470, 462, s * 0.09), 0.012, '#c5cacf');
    asta(A.metal, F(553, 306, s * 0.075), F(640, 268, s * 0.07), 0.01, '#c5cacf');
    asta(A.metal, F(640, 268, s * 0.07), F(752, 262, s * 0.03), 0.01, '#c5cacf');
    asta(A.metal, F(600, 300, s * 0.07), F(752, 266, s * 0.03), 0.009, '#c5cacf');
  }

  // ===== motore: blocco dal pieno, due cilindri in alto e due in basso davanti =====
  A.metal.add(
    netta(
      griglia(
        [
          [604, 372, 452],
          [626, 362, 474],
          [664, 360, 480],
          [706, 366, 470],
          [716, 384, 448],
        ].map(([px, a, b], i) => {
          const z = i % 4 ? 0.112 : 0.098;
          return [
            [a, z],
            [a, -z],
            [b, -z],
            [b, z],
            [a, z],
          ].map(([py, q]) => F(px, py, q));
        }),
      ),
    ),
    '#9ba1a6',
  );
  for (const s of [-1, 1]) {
    A.metal.add(
      box(0.24, 0.018, 0.006),
      '#868c92',
      M(FX(660), FY(660, 418), s * 0.114, 0, 0, 0.02),
    );
  }

  const gruppo = (a, b, s) => {
    const o = [...a.slice(0, 2), s * 0.056];
    const e = [...b.slice(0, 2), s * 0.056];
    canna(
      A.metal,
      o,
      e,
      [
        [0.047, 0],
        [0.047, 0.1],
        [0.041, 0.12],
        [0.041, 0.2],
        [0.046, 0.24],
        [0.046, 0.74],
        [0.05, 0.76],
      ],
      '#8f959a',
      26,
    );
    // testa color oro, alettata sul bordo
    canna(
      A.metal,
      o,
      e,
      [
        [0.05, 0.76],
        [0.052, 0.79],
        [0.047, 0.81],
        [0.052, 0.83],
        [0.047, 0.85],
        [0.052, 0.87],
        [0.05, 0.93],
        [0.034, 1],
        [0.01, 1],
      ],
      '#c79a2e',
      26,
    );
    const d = U3.uni(U3.sub(e, o));
    asta(A.metal, e, U3.mad(e, d, 0.026), 0.006, '#e6e4de');
    canna(
      A.gomma,
      U3.mad(e, d, 0.02),
      U3.mad(e, d, 0.058),
      [
        [0, 0],
        [0.009, 0],
        [0.01, 0.8],
        [0, 1],
      ],
      nero,
      10,
    );
  };

  for (const s of [-1, 1]) {
    gruppo(F(670, 366), F(666, 318), s);
    gruppo(F(626, 446), F(584, 488), s);
  }

  // carburatori: due dietro con il cornetto blu, due davanti nascosti sotto il telaio
  const carburatore = (a, d, blu) => {
    const b = U3.mad(a, d, 0.075);
    canna(
      A.metal,
      a,
      b,
      [
        [0.016, 0],
        [0.018, 0.2],
        [0.024, 0.22],
        [0.024, 0.75],
        [0.018, 0.78],
        [0.018, 1],
      ],
      '#c3c7ca',
    );
    asta(
      A.metal,
      U3.mad(a, d, 0.036),
      U3.mad(U3.mad(a, d, 0.036), [0, 1, 0], 0.052),
      0.013,
      grezzo,
    );
    asta(
      A.metal,
      U3.mad(a, d, 0.036),
      U3.mad(U3.mad(a, d, 0.036), [0, 1, 0], -0.04),
      0.018,
      grezzo,
    );
    canna(
      A.metal,
      b,
      U3.mad(b, d, 0.03),
      [
        [0.016, 0],
        [0.017, 0.4],
        [0.022, 0.75],
        [0.03, 1],
        [0.028, 1],
        [0.015, 0.4],
        [0, 0.35],
      ],
      blu ? '#1d62b4' : '#8d949b',
      22,
    );
  };

  for (const s of [-1, 1]) {
    carburatore(F(706, 382, s * 0.056), U3.uni([-0.93, 0.3, s * 0.22]), 1);
    carburatore(F(616, 398, s * 0.056), U3.uni([0.8, 0.45, s * 0.2]), 0);
    // cavi delle candele e tubi dell'acqua
    A.gomma.add(
      tubo(
        [
          [...F(668, 306, s * 0.056), 0.0035],
          [...F(690, 300, s * 0.085), 0.0035],
          [...F(706, 340, s * 0.1), 0.0035],
          [...F(690, 384, s * 0.1), 0.0035],
        ],
        6,
      ),
      '#d0368c',
    );
    A.gomma.add(
      tubo(
        [
          [...F(640, 330, s * 0.1), 0.011],
          [...F(612, 345, s * 0.11), 0.011],
          [...F(600, 385, s * 0.11), 0.011],
          [...F(620, 420, s * 0.1), 0.011],
          [...F(596, 462, s * 0.09), 0.011],
        ],
        N(8),
      ),
      nero,
    );
  }

  A.plast.add(box(0.07, 0.07, 0.13), '#131416', M(FX(526), FY(526, 366), 0));

  // lato destro: le due pulegge dentate, il tenditore e la cinghia che unisce gli alberi
  const puleggia = (px, py, r, z = 0.122) => {
    const c = F(px, py, z);
    A.metal.add(
      tornio(
        [
          [r, 0],
          [r, 0.022],
          [r * 0.86, 0.024],
          [r * 0.8, 0.014],
          [r * 0.36, 0.014],
          [r * 0.32, 0.026],
          [0, 0.026],
        ],
        N(30),
      ),
      '#b9bec3',
      verso(c, [0, 0, 1]),
    );

    for (let i = 0; i < (lo ? 0 : 5); i++) {
      const a = i * 1.2566;
      A.metal.add(
        cyl(r * 0.1, r * 0.1, 0.004, 8),
        '#33373b',
        M(c[0] + Math.cos(a) * r * 0.58, c[1] + Math.sin(a) * r * 0.58, z + 0.015, Math.PI / 2),
      );
    }

    return c;
  };

  const p1 = puleggia(662, 398, 0.05);
  const p2 = puleggia(634, 446, 0.05);
  puleggia(680, 438, 0.021);
  {
    const d = U3.uni(U3.sub(p2, p1));
    const n = [-d[1], d[0], 0];
    const giro = [];

    for (const [c, a0] of [
      [p1, 0],
      [p2, Math.PI],
    ]) {
      for (let i = 0; i <= 6; i++) {
        const a = a0 + (i / 6) * Math.PI;
        giro.push([...U3.mad(U3.mad(c, n, Math.cos(a) * 0.052), d, -Math.sin(a) * 0.052), 0]);
      }
    }

    giro.push(giro[0]);
    A.gomma.add(
      surf(1, giro.length - 1, (u, v) => {
        const [x, y] = giro[Math.round(v * (giro.length - 1))];
        return [x, y, 0.123 + u * 0.02];
      }),
      '#121315',
    );
  }

  // lato sinistro: carter della trasmissione con la scritta
  const lunga = [
    [612, 424, 474, 0.02],
    [622, 416, 482, 0.034],
    [660, 416, 486, 0.038],
    [700, 442, 508, 0.034],
    [752, 468, 540, 0.034],
    [796, 478, 552, 0.034],
    [818, 492, 540, 0.022],
  ];
  A.metal.add(
    loft(
      lunga.map(([px, a, b, w]) => [FX(px), FY(px, a), FY(px, b), w]),
      5,
      N(22),
      N(22),
    ),
    '#c4c8cb',
    M(0, 0, -0.142),
  );

  const coperchio = (px, py, r, col, z = -0.176) =>
    A.metal.add(
      tornio(
        [
          [r, -0.006],
          [r, 0.006],
          [r * 0.94, 0.01],
          [r * 0.8, 0.011],
          [r * 0.76, 0.007],
          [r * 0.3, 0.008],
          [0, 0.009],
        ],
        N(30),
      ),
      col,
      verso(F(px, py, z), [0, 0, -1]),
    );

  coperchio(655, 448, 0.046, '#d2d6d9');
  coperchio(782, 515, 0.062, '#d2d6d9');
  coperchio(624, 461, 0.02, '#26292d');
  coperchio(690, 465, 0.016, '#2a2d31');

  for (const [px, py] of [
    [640, 424],
    [684, 440],
    [660, 484],
    [636, 478],
  ]) {
    coperchio(px, py, 0.006, '#1f8fc4', -0.18);
  }

  {
    const c = F(727, 469, -0.1815);
    // verso la ruota la scritta scende con il carter
    const lungo = [-Math.cos(0.42), -Math.sin(0.42), 0];
    const alto = [-Math.sin(0.42), Math.cos(0.42), 0];
    A.ver.add(
      surf(
        1,
        1,
        (u, v) => [...U3.mad(U3.mad(c, lungo, (u - 0.5) * 0.2), alto, (0.5 - v) * 0.05), u, v],
        CARTER,
      ),
      null,
    );
  }

  // forcellone, puntoni e braccetto dietro la gomma
  asta(A.metal, F(640, 492, -0.09), F(786, 560, -0.09), 0.011, nero);
  asta(A.metal, F(640, 480, 0.095), F(775, 500, 0.1), 0.014, '#8b9197');
  A.metal.add(
    tubo(
      [
        [...F(798, 472, -0.1), 0.012],
        [...F(799, 400, -0.1), 0.012],
        [...F(792, 374, -0.07), 0.012],
        [...F(790, 370, 0), 0.012],
        [...F(792, 374, 0.07), 0.012],
        [...F(799, 400, 0.1), 0.012],
        [...F(790, 490, 0.1), 0.012],
      ],
      N(9),
    ),
    '#1d1f22',
  );

  // ammortizzatore con molla bianca e serbatoio
  asta(A.metal, F(752, 280), F(792, 372), 0.011, '#c9ced2');
  asta(A.metal, F(776, 335), F(792, 372), 0.021, '#5b3c94');
  molla(A.metal, F(754, 290), F(777, 340), 0.027, 0.0058, 5, '#f0f0ee', lo);
  asta(A.metal, F(787, 300, 0.03), F(804, 344, 0.03), 0.019, '#c4c8cb');
  A.metal.add(box(0.05, 0.026, 0.045), '#5b3c94', M(FX(794), FY(794, 348), 0.015, 0, 0, -0.5));

  // ===== quattro espansioni a spicchi saldati =====
  const TINTE = ['#8f8272', '#a59784', '#7f7468', '#99907f', '#74695e'];

  const espansione = (P, sil) => {
    const Tp = P.map((p, i) => [i, ...p]);
    const L = P.length - 1;
    const n = lo ? 10 : 20;
    const a = i => [1, 2, 3, 4].map(k => tab(Tp, i, k));

    for (let i = 0; i < n; i++) {
      const q = [0, 0.5, 1].map(k => a(((i + k) / n) * L));
      A.metal.add(tubo(q, N(16)), TINTE[(i * 2) % 5]);

      if (!lo && i) {
        const d = U3.uni(U3.sub(q[1].slice(0, 3), q[0].slice(0, 3)));
        const r = q[0][3];
        A.metal.add(
          tornio(
            [
              [r, -0.0022],
              [r + 0.0016, 0],
              [r, 0.0022],
            ],
            N(16),
          ),
          '#5d554d',
          verso(q[0].slice(0, 3), d),
        );
      }
    }

    const [e, f] = sil;
    canna(
      A.metal,
      e,
      f,
      [
        [0.011, -0.06],
        [0.017, -0.05],
        [0.034, 0],
        [0.036, 0.02],
        [0.036, 0.94],
        [0.033, 0.98],
        [0.014, 1],
        [0.013, 1.12],
        [0.0155, 1.13],
        [0.0155, 1.16],
        [0.011, 1.16],
        [0.01, 1],
        [0, 1],
      ],
      '#b4b8bb',
      24,
    );
  };

  // le due alte, una per lato, sotto la coda
  for (const s of [-1, 1]) {
    espansione(
      [
        [...F(646, 346, s * 0.056), 0.018],
        [...F(618, 362, s * 0.06), 0.019],
        [...F(590, 372, s * 0.076), 0.024],
        [...F(574, 352, s * 0.088), 0.032],
        [...F(580, 322, s * 0.094), 0.038],
        [...F(608, 306, s * 0.096), 0.043],
        [...F(650, 305, s * 0.094), 0.048],
        [...F(694, 302, s * 0.088), 0.047],
        [...F(728, 290, s * 0.076), 0.03],
        [...F(756, 274, s * 0.064), 0.015],
        [...F(776, 263, s * 0.058), 0.011],
      ],
      [F(782, 260, s * 0.056), F(864, 219, s * 0.05)],
    );
  }

  // le due basse, sovrapposte sul lato destro
  espansione(
    [
      [0.42, 0.29, 0.056, 0.018],
      [0.44, 0.22, 0.09, 0.019],
      [0.41, 0.18, 0.13, 0.024],
      [0.36, 0.19, 0.162, 0.031],
      [0.32, 0.25, 0.172, 0.037],
      [0.28, 0.305, 0.176, 0.043],
      [0.2, 0.352, 0.178, 0.049],
      [0.12, 0.392, 0.176, 0.047],
      [0.05, 0.428, 0.172, 0.029],
      [-0.01, 0.456, 0.168, 0.014],
      [-0.05, 0.474, 0.166, 0.011],
    ],
    [
      [-0.06, 0.478, 0.166],
      [-0.245, 0.556, 0.16],
    ],
  );
  espansione(
    [
      [0.4, 0.27, -0.056, 0.018],
      [0.43, 0.17, -0.03, 0.019],
      [0.42, 0.115, 0.04, 0.022],
      [0.39, 0.1, 0.11, 0.027],
      [0.345, 0.115, 0.16, 0.034],
      [0.29, 0.155, 0.184, 0.042],
      [0.21, 0.212, 0.192, 0.048],
      [0.13, 0.263, 0.194, 0.047],
      [0.055, 0.31, 0.19, 0.03],
      [-0.01, 0.346, 0.186, 0.014],
      [-0.05, 0.366, 0.184, 0.011],
    ],
    [
      [-0.06, 0.371, 0.184],
      [-0.245, 0.45, 0.178],
    ],
  );

  // ===== avantreno, tutto nel gruppo dello sterzo =====
  const SF = (px, py, z) => {
    const p = F(px, py, z);
    return [p[0] - W, p[1], p[2]];
  };

  for (const s of [-1, 1]) {
    asta(Z.metal, SF(262, 330, s * 0.086), SF(222, 440, s * 0.086), 0.021, '#c9ced2');
    asta(Z.metal, SF(230, 420, s * 0.086), SF(207, 490, s * 0.086), 0.0235, '#1f6fa8');
    asta(Z.metal, SF(209, 484, s * 0.086), SF(196, 530, s * 0.086), 0.026, '#c9ced2');
    asta(Z.metal, SF(196, 530, s * 0.06), SF(196, 530, s * 0.116), 0.014, '#dfe3e6');
    // fiancata bianca del parafango, con i fori
    Z.v2.add(
      surf(2, N(6), (u, v) => {
        const px = mix(mix(170, 234, u), mix(180, 192, u), v);
        return SF(px, mix(mix(426, 406, u), 500, v), s * mix(0.07, 0.116, Math.min(1, v * 1.6)));
      }),
      '#ffffff',
    );

    for (const [px, py] of lo
      ? []
      : [
          [206, 424],
          [219, 421],
          [211, 438],
          [201, 440],
          [204, 454],
          [195, 455],
          [196, 470],
        ]) {
      const z = 0.0705 + 0.046 * Math.min(1, ((py - 414) / 90) * 1.6);
      Z.plast.add(cyl(0.0085, 0.0085, 0.003, 12), '#23303c', M(...SF(px, py, s * z), Math.PI / 2));
    }
  }

  asta(Z.metal, SF(270, 300, -0.1), SF(270, 300, 0.1), 0.022, scuro);
  pinzaF(N, lo, Z, ...SF(248, 484, -0.062), 1.2, '#c4121f');

  // parafango
  const inv = (x, y) => {
    const px = 775 - x * 457;
    return [px, 636 - (px - 195) * 0.0517 - y * 457];
  };
  vernice(
    Z,
    8,
    18,
    (u, v, s) => {
      const a = mix(0.82, 2.12, v);
      const w = 0.07 * Math.min(1, 0.35 + v * 4);
      const r = 0.264 - 0.024 * Math.pow(u, 4);
      const p = inv(W + Math.cos(a) * r, PHANTOM.R[0] + Math.sin(a) * r);
      return V(p[0], p[1], w * Math.sin((u * Math.PI) / 2), s);
    },
    D,
  );

  // coprimanubrio con i tre strumenti
  const testa = [
    [186, 318, 346, 0.035],
    [174, 303, 354, 0.072],
    [158, 297, 368, 0.108],
    [136, 306, 386, 0.138],
    [116, 321, 396, 0.14],
    [96, 337, 400, 0.128],
    [80, 351, 397, 0.108],
    [73, 360, 388, 0.08],
    [71, 366, 380, 0.01],
  ].map((r, i) => [i, ...r]);
  vernice(
    Z,
    14,
    20,
    (u, v, s) => {
      const i = v * 8;
      const a = u * Math.PI;
      const f = tab(testa, i, 2);
      const r = tab(testa, i, 3);
      return V(
        (f + r) / 2 - ((r - f) / 2) * sp(Math.cos(a), 1.15),
        tab(testa, i, 1),
        tab(testa, i, 4) * sp(Math.sin(a), 0.62),
        s,
      );
    },
    D,
  );

  // con il MyChron i tre strumenti lasciano il posto alla sua sede
  const strumenti = [
    [0, 0.042, 398, 92],
    [-0.066, 0.027, 396, 108],
    [0.066, 0.027, 396, 108],
  ];

  if (mc) {
    Z.plast.add(MyChron.sede('phantom', N), nero);
  }

  for (const [z, r, px, py] of mc ? [] : strumenti) {
    const o = SF(px, py, z);
    const d = U3.uni([-0.72, 0.7, 0]);
    Z.plast.add(
      tornio(
        [
          [r, -0.02],
          [r, 0.012],
          [r * 0.88, 0.014],
          [r * 0.85, 0.009],
          [0, 0.009],
        ],
        N(22),
      ),
      '#0f1012',
      verso(o, d),
    );
    Z.luce.add(
      box(r * 1.1, 0.0015, 0.003),
      '#e8482a',
      verso(U3.mad(o, d, 0.0105), d).multiply(M(0, 0, 0, 0, 0.7, 0)),
    );
  }

  const [gx, gy, gz] = PHANTOM.pil.g;

  for (const s of [-1, 1]) {
    asta(Z.metal, [gx - W + 0.03, gy, s * 0.06], [gx - W, gy, s * (gz + 0.06)], 0.011, '#3b3f44');
    canna(
      Z.gomma,
      [gx - W, gy, s * (gz - 0.055)],
      [gx - W, gy, s * (gz + 0.065)],
      [
        [0.021, 0],
        [0.021, 0.05],
        [0.0165, 0.08],
        [0.0165, 0.95],
        [0.02, 1],
        [0, 1],
      ],
      nero,
      14,
    );
    asta(Z.metal, [gx - W, gy, s * (gz + 0.065)], [gx - W, gy, s * (gz + 0.085)], 0.013, '#1f8fc4');
    // leve
    Z.metal.add(
      tubo(
        [
          [gx - W + 0.035, gy - 0.004, s * (gz - 0.07), 0.007],
          [gx - W + 0.062, gy - 0.014, s * (gz - 0.01), 0.0055],
          [gx - W + 0.052, gy - 0.02, s * (gz + 0.055), 0.0055],
        ],
        N(8),
      ),
      '#c9ced2',
    );
  }

  return (geoCache[key] = { corpo: chiudi(A), sterzo: chiudi(Z) });
}
