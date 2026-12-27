// Forme in comune ai due scooter a marce in lamiera: da una scheda di misure escono tutti i pezzi.
// Le schede sono in strumenti/smallframe.js e strumenti/largeframe.js.
const F = require('./forme.js');
const M = require('./meccanica.js');
const {
  passi,
  mix,
  liscio,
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
  ruota,
  rete,
  botte,
  tubo,
  asta,
  tornio,
  rilievo,
  cerchio,
  rettangolo,
  scatola,
  vite,
} = F;
const { pezzo, NERO, ANTRACITE, CROMO, ALLUMINIO, FUSIONE, ACCIAIO } = M;

// L'avantreno è disegnato con l'asse della ruota qui; con un passo diverso si sposta tutto intero
const PASSO = 1.18;

module.exports = S => {
  const { R, LARGA, V1, V2, V3 } = S;
  const ASSE = [PASSO, R];
  const DIETRO = [0, R];
  const WB = PASSO;

  // ---------- scocca posteriore: sezioni a ventaglio, dalla parete davanti alla coda
  // k: avanti -> dietro; punto basso, punto alto, mezza larghezza, quota della larghezza massima,
  // larghezza al bordo basso (frazione), quota della linea tra i due colori
  const profilo = (h, w, hm, zb) => {
    if (h <= hm) {
      return w * mix(zb, 1, Math.sin((Math.PI / 2) * Math.pow(h / hm, 0.75)));
    }

    const s = (h - hm) / (1 - hm);
    return w * Math.pow(Math.max(0, 1 - Math.pow(s, 2.5)), 1 / 2.15);
  };

  // mezza sezione destra divisa in due: sotto e sopra la linea
  const SCOCCA = S.scocca && curva(S.scocca);

  function sezione(k, stretta = 0, avanti = 0) {
    const [bx, by, tx, ty, w0, hm, zb, hs] = SCOCCA(k);
    const w = w0 - stretta;
    const l = Math.hypot(tx - bx, ty - by);
    const m = stretta / l;
    const [nx, ny] = [(ty - by) / l, -(tx - bx) / l];
    const punto = h => {
      const a = mix(m * 0.4, 1 - m, h);
      return [mix(bx, tx, a) + nx * avanti, mix(by, ty, a) + ny * avanti, profilo(h, w, hm, zb)];
    };
    const fitti = [
      ...passi(0, 0.86, 60).map(punto),
      ...passi(0, Math.PI / 2, 40)
        .slice(1)
        .map(a => punto(1 - 0.14 * (1 - Math.sin(a)) ** 1.6)),
    ];
    const ys = punto(hs);
    const quota = p => (p[0] - bx) * (tx - bx) + (p[1] - by) * (ty - by);
    const i = fitti.findIndex(p => quota(p) >= quota(ys));
    const taglia = (P, n) => percorso(P, n);
    return {
      sotto: taglia([...fitti.slice(0, i), ys], 7),
      sopra: taglia([ys, ...fitti.slice(i)], 16),
    };
  }

  const K = [...passi(0, 0.1, 3), ...passi(0.1, 0.92, 25).slice(1), ...passi(0.92, 1, 4).slice(1)];
  const sezioni = S.scocca && [
    ...passi(90, 15, 4).map(g => {
      const a = g * F.GRADI;
      return sezione(0, 0.026 * (1 - Math.cos(a)), 0.026 * Math.sin(a));
    }),
    ...K.map(k => sezione(k)),
    ...passi(15, 90, 4).map(g => {
      const a = g * F.GRADI;
      return sezione(1, 0.02 * (1 - Math.cos(a)), -0.02 * Math.sin(a));
    }),
  ];

  // punto della fiancata destra e verso in cui guarda. h: 0 bordo basso, 1 sopra
  function lato(k, h) {
    const q = (kk, hh) => {
      const [bx, by, tx, ty, w, hm, zb] = SCOCCA(kk);
      return [mix(bx, tx, hh), mix(by, ty, hh), profilo(hh, w, hm, zb)];
    };
    const [a, b] = [meno(q(k + 0.01, h), q(k - 0.01, h)), meno(q(k, h + 0.01), q(k, h - 0.01))];
    let n = unita(croce(a, b));
    n = n[2] < 0 ? n.map(v => -v) : n;
    return { p: q(k, h), n, d: unita(a) };
  }

  function scocca() {
    const sopra = rete(sezioni.map(s => s.sopra));
    const sotto = rete(sezioni.map(s => s.sotto));
    // le due pareti in testa e in coda, da un fianco all'altro
    const parete = s => {
      const riga = p => passi(-1, 1, 8).map(k => [p[0], p[1], p[2] * k]);
      return [rete(s.sotto.map(riga)), rete(s.sopra.map(riga))];
    };
    const [davSotto, davSopra] = parete(sezioni[0]);
    const [codSotto, codSopra] = parete(sezioni.at(-1));
    const fianco = sezioni.map(s => s.sopra[0]);
    const linea = [...fianco, ...[...fianco].reverse().map(([x, y, z]) => [x, y, -z]), fianco[0]];
    const bordo = sezioni.map(s => s.sotto[0]);
    const giro = [...bordo, ...[...bordo].reverse().map(([x, y, z]) => [x, y, -z])];

    if (!S.fascia) {
      // con i cofani staccabili la scocca resta liscia
      return [
        pezzo(
          'vernice1',
          V1,
          [
            coppia(sopra),
            davSopra,
            codSopra,
            coppia(sotto),
            davSotto,
            codSotto,
            tubo(giro, 0.0046, { lati: 6 }),
          ],
          40,
        ),
      ];
    }

    // sportello del motore, solo a destra
    const P = percorso(
      [
        [0.2, 0.1],
        [0.27, 0.075],
        [0.42, 0.07],
        [0.57, 0.08],
        [0.63, 0.13],
        [0.63, 0.27],
        [0.58, 0.345],
        [0.42, 0.355],
        [0.27, 0.34],
        [0.2, 0.28],
      ],
      72,
      true,
    ).map(([k, h]) => {
      const q = lato(k, h);
      return piu(q.p, q.n, 0.0002);
    });
    const maniglia = lato(0.42, 0.318);
    const feritoie = [0.31, 0.365, 0.42, 0.475, 0.53].map(k => {
      const q = lato(k, 0.195);
      return M.feritoia(q.p, q.n, [0.28, 1, 0], 0.074, 0.021, 0.0095);
    });
    // sul lato sinistro feritoie più corte, senza sportello
    const altre = [0.365, 0.42, 0.475].map(k => {
      const q = lato(k, 0.195);
      return M.feritoia(q.p, q.n, [0.28, 1, 0], 0.056, 0.019, 0.008);
    });

    return [
      pezzo('vernice1', V1, [coppia(sopra), davSopra, codSopra], 40),
      pezzo(
        'vernice2',
        V2,
        [
          coppia(sotto),
          davSotto,
          codSotto,
          feritoie.map(f => f.palpebra),
          altre.map(f => specchia(f.palpebra)),
          tubo(giro, 0.0042, { lati: 6 }),
        ],
        40,
      ),
      pezzo(
        'plastica (nero)',
        NERO,
        [
          feritoie.map(f => f.bocca),
          altre.map(f => specchia(f.bocca)),
          tubo(P, 0.0014, { lati: 5, chiuso: true }),
        ],
        40,
      ),
      pezzo(
        'metallo (cromo)',
        CROMO,
        [
          tubo(linea, 0.0038, { lati: 6, chiuso: true }),
          tornio(
            [
              [0, 0.0125],
              [0.003, 0.0125],
              [0.005, 0.0105],
              [0.0045, 0.0001],
            ],
            maniglia.p,
            maniglia.n,
            20,
          ),
          rilievo(
            rettangolo(0.0035, 0.02, 0.0016),
            0.004,
            0.009,
            (a, b, h) => piu(piu(maniglia.p, maniglia.n, h), [a * 0.9 + b * 0.4, b, 0]),
            0.001,
          ),
        ],
        36,
      ),
    ];
  }

  // ---------- cofani laterali staccabili, bombati (solo sul telaio grande)
  // u: -1 dietro, 1 davanti; t: gradi dall'orlo di sopra (0) a quello di sotto (180)
  const cofano = (u, t) => {
    const [y, su, giu, fuori] = COFANO(u);
    const e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.7)), 1 / 2.1);
    const a = t * F.GRADI;
    const c = Math.cos(a);
    const s = Math.max(0, Math.sin(a));
    // la costola a metà altezza sporge appena, come una piega nella lamiera
    const piega = 0.004 * Math.exp(-(((t - S.piega) / 7) ** 2)) * e;
    return [
      mix(...S.cofani.x, (u + 1) / 2),
      y + Math.sign(c) * Math.pow(Math.abs(c), 0.86) * (c > 0 ? su : giu) * e,
      S.cofani.z + fuori * Math.pow(s, 0.7) * Math.pow(e, 0.8) + piega,
    ];
  };
  const COFANO = S.cofani && curva(S.cofani.forma);

  function cofani() {
    // più punti verso le estremità, dove la curva si chiude
    const U = passi(-90, 90, 24).map(g => Math.sin(g * F.GRADI));
    const pelle = (da, a, n) => rete(passi(da, a, n).map(t => U.map(u => cofano(u, t))));
    const su = pelle(0, S.piega, 7);
    const giu = pelle(S.piega, 180, 7);
    const giro = [
      ...U.map(u => cofano(u, 0)),
      ...[...U]
        .reverse()
        .slice(1)
        .map(u => cofano(u, 180)),
    ];
    const orlo = tubo(giro, 0.0042, { lati: 5, chiuso: true });
    const freccia = tubo(
      passi(-0.9, 0.93, 30).map(u => piu(cofano(u, S.piega), [0, 0, 0.0005])),
      t => 0.0005 + 0.0052 * Math.pow(Math.sin(Math.PI * mix(0.02, 0.86, t)), 0.7),
      { lati: 7 },
    );
    // prese d'aria lunghe e sfalsate, nella parte bassa
    const presa = (u, t, lunga) => {
      const p = cofano(u, t);
      const du = meno(cofano(u + 0.02, t), cofano(u - 0.02, t));
      const dt = meno(cofano(u, t + 2), cofano(u, t - 2));
      let n = unita(croce(du, dt));
      n = n[2] < 0 ? n.map(v => -v) : n;
      return M.feritoia(p, n, du, lunga, 0.017, 0.0085);
    };
    const destre = [presa(-0.36, 112, 0.17), presa(-0.3, 124, 0.15), presa(-0.24, 136, 0.12)];
    const sinistre = [presa(-0.36, 112, 0.1), presa(-0.32, 124, 0.08)];
    // chiavistello
    const k = cofano(0.42, 117);
    const bottone = [
      tornio(
        [
          [-0.004, 0.014],
          [0.004, 0.014],
          [0.0065, 0.0115],
          [0.006, 0.0001],
        ],
        k,
        [0, -0.35, 1],
        18,
      ),
      rilievo(
        rettangolo(0.022, 0.004, 0.0018, [0, 0], 2),
        0.004,
        0.0105,
        (a, b, h) => piu(k, [a, b - h * 0.35, h]),
        0.001,
      ),
    ];
    return [
      pezzo('vernice1', V1, coppia(su), 50),
      pezzo(
        'vernice2',
        V2,
        [
          coppia(giu),
          coppia(orlo),
          destre.map(f => f.palpebra),
          sinistre.map(f => specchia(f.palpebra)),
        ],
        50,
      ),
      pezzo(
        'plastica (nero)',
        NERO,
        [destre.map(f => f.bocca), sinistre.map(f => specchia(f.bocca))],
        40,
      ),
      pezzo('metallo (cromo)', CROMO, [coppia(freccia), coppia(unisci(bottone))], 40),
    ];
  }

  // interno scuro: chiude la vista da sotto
  function sottoscocca() {
    const A = sezioni.slice(6, -5).map(s => {
      const [x, y, z] = s.sotto[0];
      return passi(-1, 1, 8).map(k => [x, y + 0.03 + 0.05 * (1 - k * k), z * k * 0.93]);
    });
    return [pezzo('plastica (nero)', '#0e0f11', rete(A), 50)];
  }

  // ---------- scudo e pedana: una sola lamiera piegata, dall'alto al piede della sella
  // percorso di mezzeria: x, y, mezza larghezza, quanto i bordi scappano indietro
  const VIA = S.lamieraPronta || percorso(S.lamiera, 52);

  const lamiera = (v, u, su = 0) => {
    const i = Math.min(VIA.length - 2, Math.max(1, v));
    const [x, y, w, s] = VIA[v];
    const t = unita([VIA[i + 1][0] - VIA[i - 1][0], VIA[i + 1][1] - VIA[i - 1][1], 0]);
    // verso l'esterno: avanti sullo scudo, in basso sotto la pedana
    const n = [-t[1], t[0], 0];
    const z = w * u;
    const scudo = liscio(0.29, 0.42, y);
    const spina =
      (S.nervatura ?? 0.02) * scudo * Math.exp(-((z / 0.05) ** 2)) * liscio(0.93, 0.8, y);
    const labbro = 0.006 * scudo * Math.pow(Math.abs(u), 14);
    const tunnel = 0.014 * (1 - scudo) * Math.exp(-((z / 0.04) ** 4));
    const cade = 0.012 * (1 - scudo) * Math.pow(Math.abs(u), 9);
    const fuori = -s * Math.pow(Math.abs(u), 2.3) + spina + labbro - tunnel + cade + su;
    return [x + n[0] * fuori, y + n[1] * fuori, z];
  };

  const COLONNE = [
    ...passi(-1, -0.8, 4),
    ...passi(-0.8, 0.8, 20).slice(1, -1),
    ...passi(0.8, 1, 4),
  ];
  const fineScudo = VIA.findIndex(p => p[1] < 0.3);

  // quanto è avanti la lamiera dello scudo in un punto
  function dietroScudo(y, z) {
    const v = VIA.findIndex(p => p[1] <= y);
    const [a, b] = [v - 1, v].map(i => lamiera(i, z / VIA[i][2]));
    return mix(a[0], b[0], F.clamp((y - a[1]) / (b[1] - a[1]), 0, 1));
  }

  function scudo() {
    const G = VIA.slice(0, fineScudo + 1).map((_, v) => COLONNE.map(u => lamiera(v, u)));
    if (!S.cassetto) {
      return [pezzo('vernice1', V1, rete(G), 38)];
    }

    // cassettino dietro lo scudo, con lo sportello
    const cassetto = (() => {
      const A = passi(0, 1, 14).map(k => {
        const y = mix(0.8, 0.5, k);
        const w = mix(...S.cassetto, k);
        const fondo = 0.062 * Math.pow(Math.sin(Math.PI * mix(0.12, 0.93, k)), 0.45);
        const dietro = dietroScudo(y, w);
        return passi(-1, 1, 22).map(u => [
          Math.min(
            dietroScudo(y, u * w) - 0.006,
            dietro - fondo * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 7)), 0.5) - 0.002,
          ),
          y,
          u * w,
        ]);
      });
      return unisci(
        rete(A),
        // fondo e tetto, fino alla lamiera
        [A[0], A.at(-1)].map(r =>
          rete([r, r.map(([, y, z]) => [dietroScudo(y, z) - 0.001, y, z])]),
        ),
      );
    })();
    return [
      pezzo('vernice1', V1, [rete(G), cassetto], 38),
      pezzo(
        'metallo (cromo)',
        CROMO,
        [
          tornio(
            [
              [0, 0.011],
              [0.004, 0.011],
              [0.006, 0.009],
              [0.006, 0.0001],
            ],
            [0.888, 0.72, 0],
            [-1, 0.12, 0],
            18,
          ),
          // gancio per la borsa
          tubo(
            percorso(
              [
                [0.868, 0.79, 0],
                [0.842, 0.786, 0],
                [0.828, 0.772, 0],
                [0.832, 0.755, 0],
                [0.845, 0.752, 0],
              ],
              16,
            ),
            0.0035,
            { lati: 8 },
          ),
        ],
        40,
      ),
    ];
  }

  function bordoscudo() {
    const lato = u => VIA.slice(0, fineScudo + 1).map((_, v) => lamiera(v, u));
    const giro = [
      ...lato(1).reverse(),
      ...[...COLONNE]
        .reverse()
        .slice(1, -1)
        .map(u => lamiera(0, u)),
      ...lato(-1),
    ];
    return [pezzo('metallo (alluminio)', '#d5d9dc', tubo(giro, 0.0062, { lati: 8 }), 50)];
  }

  function pedana() {
    const righe = VIA.slice(fineScudo);
    const G = righe.map((_, i) => COLONNE.map(u => lamiera(fineScudo + i, u)));
    const listello = z => {
      const V = VIA.map((_, i) => i).filter(
        i =>
          VIA[i][0] > S.listelli &&
          (S.listelliSu ? VIA[i][1] < S.listelliSu : VIA[i][0] < 0.862 && VIA[i][1] < 0.3),
      );
      // un filo sotto la superficie: dove la lamiera risale non deve spuntare davanti
      const P = V.map(v => lamiera(v, z / VIA[v][2], S.listelliSu ? -0.0018 : 0));
      const alza = (p, h, dz = 0) => [p[0], p[1] + h, p[2] + dz];
      const sez = [
        [-0.0105, 0],
        [-0.0095, 0.0042],
        [-0.006, 0.0062],
        [0.006, 0.0062],
        [0.0095, 0.0042],
        [0.0105, 0],
      ];
      const gommino = [
        [-0.0055, 0.0055],
        [-0.0048, 0.0098],
        [-0.0022, 0.0098],
        [-0.0018, 0.0076],
        [0.0018, 0.0076],
        [0.0022, 0.0098],
        [0.0048, 0.0098],
        [0.0055, 0.0055],
      ];
      return [
        botte(P.map(p => sez.map(([dz, h]) => alza(p, h, dz)))),
        botte(P.slice(1, -1).map(p => gommino.map(([dz, h]) => alza(p, h, dz)))),
        [P[1], P.at(-2)].map(p => vite(alza(p, 0.0062), [0, 1, 0], 0.0042, true)),
      ];
    };
    const L = S.righe.flatMap(z => [listello(z), listello(-z)]);
    const bordo = u => righe.map((_, i) => lamiera(fineScudo + i, u, 0.001));
    // pedale del freno
    const pedale = percorso(
      [
        [0.846, 0.27, 0.112],
        [0.835, 0.3, 0.112],
        [0.812, 0.322, 0.11],
        [0.79, 0.327, 0.108],
      ],
      14,
    );
    return [
      ...(S.bordoChiaro
        ? [
            pezzo('vernice1', V1, rete(G), 40),
            pezzo('metallo (bordo)', '#d5d9dc', coppia(tubo(bordo(1), 0.0062, { lati: 8 })), 40),
          ]
        : [pezzo('vernice1', V1, [rete(G), coppia(tubo(bordo(1), 0.0055, { lati: 8 }))], 40)]),
      pezzo(
        'metallo (alluminio)',
        ALLUMINIO,
        L.map(l => l[0]),
        30,
      ),
      pezzo(
        'metallo (viti)',
        ACCIAIO,
        L.map(l => l[2]),
        40,
      ),
      // con i listelli che risalgono lo scudo il centro è cromato, altrimenti è in gomma
      pezzo(
        S.listelliSu ? 'metallo (cromo)' : 'gomma (nero)',
        S.listelliSu ? CROMO : NERO,
        L.map(l => l[1]),
        30,
      ),
      pezzo('metallo (acciaio)', ACCIAIO, tubo(pedale, 0.006, { lati: 10 }), 40),
      pezzo(
        'gomma (pedale)',
        NERO,
        [
          ruota(
            scatola([0.794, 0.334, 0.108], [0.062, 0.013, 0.05], 0.006),
            2,
            -14,
            [0.794, 0.334, 0],
          ),
          passi(-0.022, 0.022, 5).map(d =>
            ruota(
              scatola([0.794 + d, 0.3415, 0.108], [0.004, 0.004, 0.046], 0.0015),
              2,
              -14,
              [0.794, 0.334, 0],
            ),
          ),
        ],
        36,
      ),
    ];
  }

  // ---------- calandra: la lama che copre lo sterzo davanti allo scudo, con le prese d'aria
  const SPINA = S.calandra && curva(S.calandra);
  const spina = (y, u) => {
    const [x, w] = SPINA(y);
    // i bordi poggiano sulla lamiera dello scudo
    const s = x - dietroScudo(Math.min(y, 0.872), w) - 0.0075;
    // sezione a prua: dorso con lo spigolo, fianchi appena concavi
    const a = Math.abs(u);
    return [x - s * (0.62 * a + 0.38 * a ** 3), y, u * w];
  };

  function calandra() {
    const Y = passi(0.44, 0.905, 26);
    const U = passi(-1, 1, 16);
    const G = Y.map(y => U.map(u => spina(y, u)));
    const griglia = passi(...S.griglia).map(y => {
      const P = passi(-0.8, 0.8, 8).map(u => piu(spina(y, u), [0.0022, 0, 0]));
      return tubo(P, t => 0.0042 * Math.pow(Math.sin(Math.PI * mix(0.06, 0.94, t)), 0.4), {
        lati: 6,
      });
    });
    const buia = rete(
      passi(S.griglia[0] - 0.013, S.griglia[1] + 0.013, 8).map(y =>
        passi(-0.84, 0.84, 12).map(u => piu(spina(y, u), [0.0008, 0, 0])),
      ),
    );
    const giro = [
      ...Y.map(y => spina(y, 1)),
      ...[...U]
        .reverse()
        .slice(1, -1)
        .map(u => spina(0.905, u)),
      ...[...Y].reverse().map(y => spina(y, -1)),
    ];
    // fregio: rombo smaltato, senza scritte
    const c = spina(S.fregio, 0);
    const rombo = (r, da, a, s) =>
      rilievo(
        [
          [r, 0],
          [0, r * 1.5],
          [-r, 0],
          [0, -r * 1.5],
        ],
        da,
        a,
        (z, y, h) => [c[0] + 0.001 + h - Math.abs(z) * 0.55 - y * 0.36, c[1] + y, z],
        s,
      );
    return [
      pezzo('vernice2', V2, rete(G), 30),
      pezzo('plastica (nero)', '#0f1012', buia, 40),
      pezzo(
        'metallo (cromo)',
        CROMO,
        [griglia, tubo(giro, 0.0034, { lati: 6 }), rombo(0.0135 * S.rombo, -0.004, 0.0045, 0.0015)],
        36,
      ),
      pezzo('vernice3', V3, rombo(0.0098 * S.rombo, 0.003, 0.0062, 0.001), 30),
    ];
  }

  // ---------- sella corta, cuscino a cannelli
  function sella() {
    const P = curva(S.sella);
    const [da, fin] = [S.sella[0][0], S.sella.at(-1)[0]];
    const X = [da, da + 0.003, ...passi(da + 0.008, fin, 62)];
    const giro = passi(0, 180, 20);
    const anello = (x, cannelli) => {
      const [b, h, w] = P(x);
      return giro.map(g => {
        const a = g * F.GRADI;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const z = w * Math.sign(c) * Math.pow(Math.abs(c), 0.55);
        let y = h * Math.pow(s, 0.52);
        // cannelli trasversali solo nella parte centrale
        const dentro =
          liscio(0.86, 0.7, Math.abs(z / w)) *
          liscio(da + 0.064, da + 0.094, x) *
          liscio(fin - 0.062, fin - 0.102, x);
        const onda = Math.abs(Math.sin(((x - da - 0.064) / S.cannello) * Math.PI));
        y -= cannelli * dentro * 0.0065 * Math.pow(1 - onda, 2.2);
        return [x, b + y, z];
      });
    };
    const G = X.map(x => anello(x, 1));
    const orlo = [
      ...X.filter((_, i) => i % 3 === 0).map(x => [x, P(x)[0] + 0.004, P(x)[2] + 0.0015]),
      ...[...X]
        .filter((_, i) => i % 3 === 0)
        .reverse()
        .map(x => [x, P(x)[0] + 0.004, -P(x)[2] - 0.0015]),
    ];
    orlo.push(orlo[0]);
    // profilino chiaro che separa seduta e fascia
    const filo = s =>
      X.slice(3, -3)
        .filter((_, i) => i % 2 === 0)
        .map(x => {
          const [b, h, w] = P(x);
          const c = 0.8;
          return [
            x,
            b + h * Math.pow(Math.sqrt(1 - Math.pow(c, 2 / 0.55)), 0.52) + 0.0006,
            s * w * c,
          ];
        });
    return [
      pezzo('sella (nero)', S.pelle, [rete(G), F.tappo(G[0]), F.tappo(G.at(-1))], 55),
      pezzo(
        'sella (profilo)',
        '#e8e2d2',
        [tubo(filo(1), 0.0021, { lati: 4 }), tubo(filo(-1), 0.0021, { lati: 4 })],
        60,
      ),
      pezzo('metallo (cromo)', CROMO, tubo(orlo, 0.0046, { lati: 6, chiuso: true }), 50),
    ];
  }

  function sottosella() {
    const P = curva(S.sella);
    const G = passi(S.sella[0][0] + 0.084, S.sella.at(-1)[0] - 0.032, 18).map(x => {
      const [y, , w] = P(x);
      return [
        [x, y - S.zoccolo, w * 0.82],
        [x, y + 0.002, w * 0.86],
        [x, y + 0.002, -w * 0.86],
        [x, y - S.zoccolo, -w * 0.82],
      ];
    });
    return [pezzo('plastica (nero)', NERO, botte(G), 30)];
  }

  // ---------- gruppo ottico posteriore
  function fanale() {
    const O = [...S.fanale.c, 0];
    const [fz, fy] = S.fanale.forma;
    const d = unita([-1, 0.1, 0]);
    const ovale = (r, h) =>
      passi(0, 360, 36)
        .slice(0, -1)
        .map(g => {
          const a = g * F.GRADI;
          const [z, y] = [Math.cos(a) * r * fz, Math.sin(a) * r * fy];
          return piu(piu(O, d, h), [y * 0.1, y, z]);
        });
    const base = botte([
      ovale(0.04, -0.03),
      ovale(0.046, 0.002),
      ovale(0.0465, 0.009),
      ovale(0.043, 0.014),
      ovale(0.04, 0.0145),
    ]);
    const lente = botte(
      [
        ovale(0.0395, 0.012),
        ovale(0.0392, 0.021),
        ovale(0.035, 0.0275),
        ovale(0.024, 0.0315),
        ovale(0.01, 0.033),
      ],
      { sotto: false },
    );
    const luce = botte([ovale(0.034, 0.0135), ovale(0.03, 0.0165)], { sotto: false });
    // visiera che continua la linea della coda
    const visiera = rete(
      passi(-0.034, 0.024, 10).map(h =>
        passi(-1, 1, 16).map(u => {
          const w = 0.056 * fz * (1 - 0.25 * liscio(0, 0.024, h));
          return piu(piu(O, d, h), [
            0.0052,
            0.0465 * fy + 0.007 * Math.sqrt(1 - 0.96 * u * u) - h * 0.1,
            u * w,
          ]);
        }),
      ),
    );
    return [
      pezzo('metallo (cromo)', CROMO, [base, visiera], 40),
      pezzo('luce (rosso)', '#c01016', luce, 50),
      pezzo('lente (rosso scuro)', '#b30d14', lente, 60),
    ];
  }

  function targa() {
    const c = [...S.targa, 0];
    const d = unita([-1, 0.32, 0]);
    const su = unita([0.32, 1, 0]);
    const p = (z, y, h) => piu(piu(piu(c, su, y), [0, 0, 1], z), d, h);
    const l = 0.068;
    const Q = {
      p: [p(-l, -l, 0.0035), p(l, -l, 0.0035), p(l, l, 0.0035), p(-l, l, 0.0035)],
      t: [
        [0, 1, 2],
        [0, 2, 3],
      ],
      u: [
        [0, 1],
        [0.5, 1],
        [0.5, 0],
        [0, 0],
      ],
    };
    return [
      pezzo('decalcomanie', '#ffffff', Q, 30),
      pezzo(
        'plastica (nero)',
        NERO,
        [
          rilievo(rettangolo(0.144, 0.144, 0.006), 0, 0.003, (a, b, h) => p(a, b, h), 0.001),
          tubo(
            percorso(
              [
                [c[0] + 0.046, c[1] + 0.085, 0],
                [c[0] + 0.024, c[1] + 0.075, 0],
                [c[0] + 0.016, c[1] + 0.053, 0],
              ],
              10,
            ),
            0.013,
            { lati: 10, schiaccia: 2.2 },
          ),
        ],
        32,
      ),
      pezzo(
        'metallo (viti)',
        ACCIAIO,
        [-0.05, 0.05].map(z => vite(p(z, 0.055, 0.0036), d, 0.004, true)),
        40,
      ),
    ];
  }

  // ---------- sterzo
  const GX = 0.868;
  const GY = 1.02;

  function nasello() {
    // dal centro alla manopola: centro x e y, semiassi, forma
    const Q = curva(S.nasello);
    const G = passi(0, 0.198, 22).map(z => {
      const [cx, cy, ax, ay, n] = Q(z);
      return passi(0, 360, 30)
        .slice(0, -1)
        .map(g => {
          const a = g * F.GRADI;
          const c = Math.cos(a);
          const s = Math.sin(a);
          // più stretto in basso, dove entra nella calandra
          const rastrema = 1 - 0.2 * liscio(0.2, 1, -s) * liscio(0.1, 0.04, z);
          const y = cy + ay * Math.sign(s) * Math.abs(s) ** (2 / n);
          const x = cx + ax * Math.sign(c) * Math.abs(c) ** (2 / n) * rastrema - s * ay * 0.18;
          // il davanti si spiana dolcemente: lì si appoggia il guscio del faro
          const oltre = Math.max(0, x - 0.912);
          return [x - oltre + 0.017 * (1 - Math.exp(-oltre / 0.017)), y, z];
        });
    });
    const mezzo = rete(G, { chiusa: true });
    const collo = botte(
      (
        S.collo || [
          [0.93, 0.9, 0.046],
          [0.912, 0.898, 0.044],
          [0.89, 0.904, 0.041],
          [0.868, 0.915, 0.036],
        ]
      ).map(([y, x, r]) =>
        passi(0, 360, 30)
          .slice(0, -1)
          .map(g => [
            Math.min(0.93, x + Math.cos(g * F.GRADI) * r),
            y,
            Math.sin(g * F.GRADI) * r * 0.86,
          ]),
      ),
    );
    // guscio del faro, che in alto si allunga a palpebra
    const palpebra = rete(
      passi(0, 1, 6).map(k =>
        passi(-180, 180, 40).map(g => {
          const a = g * F.GRADI;
          const r = S.faro * 1.09 + 0.004;
          const lungo = mix(
            0.905,
            0.962 + 0.046 * Math.max(0, Math.cos(a * 1.45)) * (Math.abs(g) < 63 ? 1 : 0),
            k,
          );
          return [
            lungo,
            0.968 + Math.cos(a) * r - Math.max(0, lungo - 0.93) * 0.06,
            Math.sin(a) * r,
          ];
        }),
      ),
    );
    return [
      pezzo('vernice1', V1, [coppia(mezzo), collo, palpebra], 42),
      pezzo(
        'metallo (cromo)',
        CROMO,
        [
          coppia(
            tornio(
              [
                [-0.004, 0.0235],
                [0, 0.0245],
                [0.004, 0.0235],
                [0.005, 0.017],
              ],
              [GX, GY, 0.197],
              [0, 0, 1],
              28,
            ),
          ),
        ],
        40,
      ),
    ];
  }

  function manubrio() {
    // a sinistra la manopola gira con il cambio: ghiera con le tacche delle marce
    const ghiera = tornio(
      [
        [0, 0.0195],
        [0.001, 0.0225],
        [0.016, 0.0225],
        [0.017, 0.0195],
      ],
      [GX, GY, -0.2],
      [0, 0, -1],
      28,
    );
    const tacche = [-58, -34, -10, 14, 38].map((g, i) =>
      ruota(
        scatola([GX, GY + 0.0228, -0.209], [i === 1 ? 0.002 : 0.0035, 0.0012, 0.009], 0.0005),
        2,
        -g,
        [GX, GY, 0],
      ),
    );
    const indice = ruota(
      rilievo(
        [
          [-0.005, 0],
          [0.005, 0],
          [0, 0.008],
        ],
        0,
        0.0022,
        (a, b, h) => [GX + a, GY + 0.0225 + h, -0.1965 - b],
        0.0004,
      ),
      2,
      34,
      [GX, GY, 0],
    );
    const cavo = (z, giu) =>
      tubo(
        percorso(
          [
            [GX + 0.04, GY - 0.012, z],
            [GX + 0.045, GY - 0.03, z * 0.86],
            [GX + 0.035, GY - 0.05, z * 0.62],
            [GX + 0.02, giu, z * 0.42],
          ],
          18,
        ),
        0.0032,
        { lati: 6 },
      );
    const D = M.manopola(GX, GY, 0.203, 0.332);
    const S = specchia(M.manopola(GX, GY, 0.219, 0.332));
    // blocchetto luci
    const luci = scatola([GX - 0.004, GY + 0.019, 0.182], [0.03, 0.017, 0.026], 0.004);
    return [
      pezzo('gomma (nero)', NERO, [D, S, coppia(cavo(0.18, 0.955))], 32),
      pezzo('metallo (alluminio)', ALLUMINIO, [ghiera, coppia(M.nasello(GX, GY, 0.2))], 34),
      pezzo('plastica (nero)', NERO, [tacche, luci], 34),
      pezzo(
        'plastica (rosso)',
        '#c3221c',
        [indice, scatola([GX - 0.002, GY + 0.029, 0.176], [0.009, 0.004, 0.008], 0.0015)],
        34,
      ),
      pezzo(
        'plastica (grigio chiaro)',
        '#c9ccd0',
        scatola([GX - 0.002, GY + 0.029, 0.188], [0.012, 0.004, 0.007], 0.0015),
        34,
      ),
      pezzo('metallo (cromo)', CROMO, coppia(M.leva(GX, GY, 0.2, 0.326)), 40),
    ];
  }

  const faroAvanti = () => M.faro([0.968, 0.966, 0], [1, -0.06, 0], S.faro);

  function strumenti() {
    const c = [...S.quadro, 0];
    const d = unita([-0.26, 1, 0]);
    return [
      pezzo('decalcomanie', '#ffffff', M.quadrante(piu(c, d, 0.0065), d, 0.0315, [1, 0.42, 0]), 30),
      pezzo(
        'metallo (cromo)',
        CROMO,
        tornio(
          [
            [-0.02, 0.034],
            [0.004, 0.0355],
            [0.009, 0.0365],
            [0.0118, 0.035],
            [0.0118, 0.0325],
            [0.0062, 0.0315],
          ],
          c,
          d,
          40,
        ),
        40,
      ),
      pezzo(
        'cristallo',
        '#dceaf2',
        tornio(
          [
            [0.0105, 0.0322],
            [0.0125, 0.02],
            [0.0132, 0.0001],
          ],
          c,
          d,
          28,
        ),
        60,
      ),
    ];
  }

  const sedeMychron = () => [
    pezzo(
      'plastica (nero)',
      NERO,
      ruota(scatola([0.862, 1.05, 0], [0.05, 0.026, 0.12], 0.008), 2, 24, [0.862, 1.05, 0]),
      34,
    ),
  ];

  // ---------- parafango: dorso con la cresta, orlo sul bordo
  const parafangoPunto = (g, u) => {
    // g: gradi dal davanti basso a dietro; u: -1..1 da un orlo all'altro
    const k = (g + 14) / 212;
    const punta = Math.sin(Math.PI * F.clamp(mix(0.13, 0.9, k), 0, 1));
    const w = S.parafango * Math.pow(punta, 0.42);
    const fondo = 0.088 * Math.pow(punta, 0.8) + 0.012;
    const r = R + 0.036 + 0.014 * liscio(60, -14, g);
    const t = Math.abs(u);
    // spalla tonda, fianco quasi dritto
    const a = t * 1.62;
    const z = w * Math.sin(Math.min(a, 1.5708)) ** 0.82 * Math.sign(u);
    const giu =
      fondo * (1 - Math.cos(Math.min(a, 1.5708))) ** 1.25 + Math.max(0, a - 1.5708) * 0.12;
    const cresta = 0.0075 * Math.exp(-((z / S.cresta) ** 2)) * Math.pow(punta, 0.5);
    const q = g * F.GRADI;
    const rr = r - giu + cresta;
    return [WB + Math.cos(q) * rr, R + Math.sin(q) * rr, z];
  };

  function parafango() {
    const Q = passi(-14, 196, 40);
    const U = [
      ...passi(-1, -0.18, 9),
      ...passi(-0.18, 0.18, 10).slice(1, -1),
      ...passi(0.18, 1, 9),
    ];
    const G = Q.map(g => U.map(u => parafangoPunto(g, u)));
    const orlo = [
      ...Q.map(g => parafangoPunto(g, 1)),
      ...[...U]
        .reverse()
        .slice(1, -1)
        .map(u => parafangoPunto(196, u)),
      ...[...Q].reverse().map(g => parafangoPunto(g, -1)),
      ...U.slice(1, -1).map(u => parafangoPunto(-14, u)),
    ];
    orlo.push(orlo[0]);
    // lancia cromata sulla cresta
    const lancia = tubo(
      passi(...S.lancia, 24).map(g => {
        const p = parafangoPunto(g, 0);
        const d = unita([p[0] - WB, p[1] - R, 0]);
        return piu(p, d, 0.001);
      }),
      t => 0.0046 * Math.pow(Math.sin(Math.PI * mix(0.03, 0.97, t)), 0.6) + 0.0004,
      { lati: 10 },
    );
    return [
      pezzo('vernice1', V1, [rete(G), tubo(orlo, 0.0036, { lati: 5, chiuso: true })], 48),
      pezzo('metallo (cromo)', CROMO, lancia, 50),
    ];
  }

  // ---------- forcella a un solo braccio, a sinistra, con biscottino tirato in avanti
  const PERNO = [WB - 0.076, R + 0.032, -0.088];

  function forcella() {
    const via = percorso(
      [
        // il piantone resta nascosto: qui comincia la parte che gira e si vede
        [1.05, 0.476, 0],
        [1.06, 0.424, -0.022],
        [1.08, 0.385, -0.064],
        [1.094, 0.34, -0.088],
        [1.101, 0.285, -0.091],
        PERNO,
      ],
      46,
    );
    const z = -0.1;
    const biscottino = rilievo(
      [
        [-0.018, 0],
        [-0.012, 0.014],
        [0.002, 0.019],
        [0.045, 0.012],
        [0.085, 0.004],
        [0.118, 0.006],
        [0.128, -0.004],
        [0.122, -0.016],
        [0.098, -0.024],
        [0.076, -0.052],
        [0.058, -0.05],
        [0.044, -0.026],
        [0.004, -0.018],
        [-0.013, -0.012],
      ],
      z,
      z - 0.014,
      (a, b, h) => [PERNO[0] + a, PERNO[1] + b, h],
      0.003,
    );
    const attacco = rilievo(
      [
        [1.076, 0.39],
        [1.084, 0.43],
        [1.12, 0.452],
        [1.158, 0.452],
        [1.17, 0.44],
        [1.162, 0.427],
        [1.128, 0.42],
        [1.106, 0.385],
        [1.1, 0.345],
        [1.084, 0.345],
      ],
      -0.092,
      -0.103,
      (a, b, h) => [a, b, h],
      0.0025,
    );
    const m = M.ammortizzatore(
      [PERNO[0] + 0.117, PERNO[1] - 0.004, -0.124],
      [1.158, 0.44, -0.122],
      0.0205,
      7,
    );
    return [
      pezzo(
        'metallo (grigio scuro)',
        '#4a4e54',
        [tubo(via, t => mix(0.0225, 0.0165, liscio(0.45, 0.75, t)), { lati: 18 }), attacco],
        36,
      ),
      pezzo('metallo (alluminio)', ALLUMINIO, [biscottino, M.piattoFreno(ASSE, LARGA, -1)], 32),
      pezzo('metallo (molla)', '#d8dbde', m.molla, 60),
      pezzo('metallo (grigio fusione)', FUSIONE, m.corpo, 40),
      pezzo('metallo (cromo)', CROMO, m.stelo, 50),
      pezzo(
        'metallo (acciaio)',
        ACCIAIO,
        [
          vite([PERNO[0], PERNO[1], z - 0.014], [0, 0, -1], 0.0078),
          vite([WB, R, z - 0.012], [0, 0, -1], 0.0088),
          vite([PERNO[0] + 0.117, PERNO[1] - 0.004, -0.137], [0, 0, -1], 0.006),
          vite([1.158, 0.44, -0.135], [0, 0, -1], 0.006),
          asta([PERNO[0], PERNO[1], -0.07], [PERNO[0], PERNO[1], -0.108], 0.0145, 20),
          asta(
            [PERNO[0] + 0.117, PERNO[1] - 0.004, -0.108],
            [PERNO[0] + 0.117, PERNO[1] - 0.004, -0.137],
            0.0065,
            12,
          ),
          asta([1.158, 0.44, -0.1], [1.158, 0.44, -0.135], 0.0065, 12),
        ],
        36,
      ),
      pezzo(
        'gomma (nero)',
        NERO,
        tubo(
          percorso(
            [
              [1.036, 0.47, -0.03],
              [1.034, 0.43, -0.062],
              [1.058, 0.37, -0.112],
              [1.082, 0.27, -0.118],
              [1.1, 0.205, -0.112],
              [1.14, 0.182, -0.104],
            ],
            30,
          ),
          0.0034,
          { lati: 7 },
        ),
        50,
      ),
    ];
  }

  // ---------- motore: blocco con braccio, tutto a destra della ruota
  function carter() {
    const lineaCarter = percorso(
      [
        [-0.078, 0.212],
        [-0.066, 0.262],
        [-0.02, 0.29],
        [0.05, 0.296],
        [0.12, 0.312],
        [0.19, 0.345],
        [0.27, 0.352],
        [0.335, 0.326],
        [0.392, 0.314],
        [0.41, 0.292],
        [0.396, 0.268],
        [0.35, 0.246],
        [0.345, 0.2],
        [0.31, 0.16],
        [0.235, 0.138],
        [0.15, 0.137],
        [0.06, 0.13],
        [-0.02, 0.134],
        [-0.066, 0.164],
      ],
      84,
      true,
    );
    lineaCarter.pop();
    const guscio = rilievo(lineaCarter, 0.052, 0.112, (a, b, h) => [a, b, h], 0.008);
    // costola che unisce le due metà e corpo davanti alla ruota
    const giunto = rilievo(
      lineaCarter.map(([a, b]) => [0.165 + (a - 0.165) * 1.018, 0.235 + (b - 0.235) * 1.03]),
      0.079,
      0.084,
      (a, b, h) => [a, b, h],
      0.0008,
    );
    const mezzo = rilievo(
      [
        [0.232, 0.17],
        [0.225, 0.24],
        [0.232, 0.32],
        [0.262, 0.345],
        [0.33, 0.325],
        [0.385, 0.312],
        [0.4, 0.292],
        [0.385, 0.272],
        [0.345, 0.246],
        [0.34, 0.2],
        [0.31, 0.165],
        [0.27, 0.15],
      ],
      0.06,
      -0.058,
      (a, b, h) => [a, b, h],
      0.007,
    );
    // coperchio frizione e nervature di rinforzo verso la ruota
    const coperchio = tornio(
      [
        [0.1, 0.062],
        [0.118, 0.062],
        [0.121, 0.059],
        [0.121, 0.045],
        [0.127, 0.04],
        [0.129, 0.026],
        [0.129, 0.0001],
      ],
      [0.062, 0.213, 0],
      [0, 0, 1],
      40,
    );
    const viti = passi(20, 380, 6)
      .slice(0, -1)
      .map(g =>
        vite(
          [0.062 + Math.cos(g * F.GRADI) * 0.053, 0.213 + Math.sin(g * F.GRADI) * 0.053, 0.1205],
          [0, 0, 1],
          0.0038,
        ),
      );
    const nervi = [
      [
        [-0.05, 0.275, 0.108],
        [0.09, 0.292, 0.11],
      ],
      [
        [0.1, 0.152, 0.11],
        [0.18, 0.158, 0.11],
      ],
    ].map(([a, b]) => asta(a, b, 0.005, 8));
    // selettore delle marce, con i due cavi
    const selettore = [
      scatola([0.115, 0.312, 0.07], [0.052, 0.036, 0.034], 0.006),
      asta([0.115, 0.322, 0.086], [0.115, 0.322, 0.1], 0.016, 20),
    ];
    const cavi = [0.303, 0.337].map((y, i) =>
      tubo(
        percorso(
          [
            [0.13, y, 0.097],
            [0.2, y + 0.018, 0.092],
            [0.29, 0.372 + i * 0.012, 0.07],
            [0.4, 0.385 + i * 0.01, 0.05],
          ],
          22,
        ),
        0.0034,
        { lati: 7 },
      ),
    );
    // pedivella
    const leva = percorso(
      [
        [0.175, 0.182, 0.118],
        [0.172, 0.19, 0.142],
        [0.142, 0.226, 0.153],
        [0.082, 0.292, 0.158],
        [0.044, 0.335, 0.16],
      ],
      26,
    );
    const abbassa = f => ruota(f, 2, S.pedivella, [0.175, 0.182, 0]);
    return [
      pezzo('metallo (grigio fusione)', '#a2a7ac', [guscio, giunto, mezzo, selettore, nervi], 30),
      pezzo('metallo (alluminio)', ALLUMINIO, coperchio, 30),
      pezzo(
        'metallo (acciaio)',
        ACCIAIO,
        [
          viti,
          vite([0.392, 0.292, 0.1], [0, 0, 1], 0.009),
          vite([0.392, 0.292, -0.058], [0, 0, -1], 0.009),
          asta([0.175, 0.182, 0.108], [0.175, 0.182, 0.13], 0.012, 18),
        ],
        32,
      ),
      pezzo(
        'metallo (cromo)',
        CROMO,
        abbassa(tubo(leva, t => mix(0.0088, 0.0066, t), { lati: 12 })),
        46,
      ),
      pezzo(
        'gomma (nero)',
        NERO,
        [
          cavi,
          abbassa(
            tornio(
              [
                [0, 0.0085],
                [0.003, 0.0125],
                [0.05, 0.0125],
                [0.054, 0.009],
                [0.054, 0.0001],
              ],
              [0.044, 0.335, 0.152],
              [0, 0, 1],
              18,
            ),
          ),
          asta([0.392, 0.292, 0.06], [0.392, 0.292, -0.06], 0.0165, 20),
        ],
        36,
      ),
    ];
  }

  // ventola con la calotta a feritoie
  function volano() {
    const c = [0.243, 0.243, 0];
    const calotta = tornio(
      [
        [0.108, 0.094],
        [0.112, 0.1],
        [0.142, 0.1],
        [0.152, 0.0955],
        [0.158, 0.086],
        [0.1585, 0.0835],
        [0.155, 0.0815],
      ],
      c,
      [0, 0, 1],
      40,
    );
    const mozzo = tornio(
      [
        [0.15, 0.036],
        [0.16, 0.036],
        [0.1645, 0.031],
        [0.166, 0.02],
        [0.166, 0.0001],
      ],
      c,
      [0, 0, 1],
      36,
    );
    // raggi curvi tra mozzo e bordo
    const raggi = M.girata(
      18,
      c,
      tubo(
        percorso(
          [
            [c[0] + 0.034, c[1], 0.157],
            [c[0] + 0.058, c[1] + 0.009, 0.1595],
            [c[0] + 0.083, c[1] + 0.028, 0.1565],
          ],
          5,
        ),
        0.0026,
        { lati: 5, schiaccia: 1.4 },
      ),
    );
    const anelli = [0.05, 0.066].map(r =>
      tubo(
        passi(0, 360, 32).map(g => [
          c[0] + Math.cos(g * F.GRADI) * r,
          c[1] + Math.sin(g * F.GRADI) * r,
          0.1585,
        ]),
        0.0021,
        { lati: 4, chiuso: true },
      ),
    );
    const pale = M.girata(
      14,
      c,
      rilievo(
        [
          [0.036, -0.002],
          [0.078, 0.012],
          [0.077, 0.017],
          [0.036, 0.003],
        ],
        0.122,
        0.146,
        (a, b, h) => [c[0] + a, c[1] + b, h],
        0,
      ),
    );
    return [
      pezzo('plastica (antracite)', ANTRACITE, [calotta, mozzo, raggi, anelli], 34),
      pezzo(
        'metallo (grigio fusione)',
        FUSIONE,
        [
          pale,
          tornio(
            [
              [0.12, 0.0001],
              [0.12, 0.08],
            ],
            c,
            [0, 0, 1],
            36,
          ),
        ],
        30,
      ),
      pezzo(
        'metallo (acciaio)',
        ACCIAIO,
        [45, 135, 225, 315].map(g =>
          vite(
            [c[0] + Math.cos(g * F.GRADI) * 0.0935, c[1] + Math.sin(g * F.GRADI) * 0.0935, 0.1535],
            [0, 0, 1],
            0.0042,
          ),
        ),
        32,
      ),
    ];
  }

  // cilindro inclinato in avanti sotto la scocca, con la cuffia che ci porta l'aria
  function cilindro() {
    const a = [0.285, 0.29, 0.02];
    const d = unita([0.62, 0.78, 0]);
    const alette = passi(0.02, 0.092, 9).map(h =>
      tornio(
        [
          [h, 0.03],
          [h, 0.056],
          [h + 0.0024, 0.056],
          [h + 0.0024, 0.03],
        ],
        a,
        d,
        24,
      ),
    );
    const cuffia = botte(
      [
        [-0.004, 0.05, 0.075],
        [0.02, 0.066, 0.083],
        [0.07, 0.067, 0.076],
        [0.102, 0.058, 0.066],
        [0.112, 0.04, 0.048],
      ].map(([h, rx, rz]) =>
        passi(0, 360, 32)
          .slice(0, -1)
          .map(g => {
            const c = Math.cos(g * F.GRADI);
            const s = Math.sin(g * F.GRADI);
            const e = v => Math.sign(v) * Math.sqrt(Math.abs(v));
            const p = piu(a, d, h);
            const l = [d[1], -d[0], 0];
            return piu(piu(p, l, e(c) * rx), [0, 0, 1], e(s) * rz + 0.032);
          }),
      ),
    );
    return [
      pezzo('metallo (alluminio)', ALLUMINIO, alette, 30),
      pezzo('plastica (nero)', NERO, cuffia, 36),
      pezzo(
        'gomma (nero)',
        NERO,
        tubo(
          percorso(
            [
              [0.36, 0.392, 0.05],
              [0.385, 0.375, 0.1],
              [0.37, 0.33, 0.115],
              [0.3, 0.33, 0.112],
            ],
            16,
          ),
          0.0038,
          { lati: 7 },
        ),
        50,
      ),
    ];
  }

  function filtro() {
    return [
      pezzo(
        'plastica (antracite)',
        ANTRACITE,
        scatola([0.13, 0.43, 0.02], [0.13, 0.075, 0.1], 0.012),
        32,
      ),
      pezzo('gomma (nero)', NERO, asta([0.19, 0.42, 0.02], [0.25, 0.36, 0.02], 0.017, 16), 40),
    ];
  }

  // marmitta di serie: barilotto di traverso sotto il motore, terminale a sinistra
  function marmitta() {
    const collettore = percorso(
      [
        [0.352, 0.325, 0.0],
        [0.392, 0.27, -0.03],
        [0.392, 0.2, -0.062],
        [0.35, 0.155, -0.08],
        [0.3, 0.148, -0.084],
      ],
      26,
    );
    const asse = [
      [0.318, 0.148, -0.086],
      [0.02, 0.128, -0.104],
    ];
    const d = unita(meno(asse[1], asse[0]));
    const barile = tornio(
      [
        [0, 0.013],
        [0.004, 0.02],
        [0.022, 0.036],
        [0.032, 0.0425],
        [0.036, 0.0445],
        [0.04, 0.0425],
        [0.262, 0.0425],
        [0.266, 0.0445],
        [0.27, 0.0425],
        [0.284, 0.036],
        [0.294, 0.018],
        [0.296, 0.0001],
      ],
      asse[0],
      d,
      32,
    );
    const coda = percorso(
      [
        [0.03, 0.126, -0.104],
        [-0.03, 0.126, -0.108],
        [-0.085, 0.13, -0.112],
        [-0.14, 0.126, -0.116],
      ],
      16,
    );
    const fine = coda.at(-1);
    return [
      pezzo(
        'metallo (acciaio brunito)',
        '#6a6763',
        [tubo(collettore, 0.0125, { lati: 14 }), barile],
        34,
      ),
      pezzo('metallo (cromo)', CROMO, tubo(coda, 0.0112, { lati: 16, tappi: false }), 40),
      pezzo(
        'plastica (nero)',
        '#0b0b0c',
        tornio(
          [
            [-0.004, 0.0105],
            [-0.004, 0.0001],
          ],
          fine,
          [-1, 0, 0],
          16,
        ),
        30,
      ),
      pezzo(
        'metallo (staffa)',
        FUSIONE,
        [
          tornio(
            [
              [0.1, 0.0432],
              [0.1, 0.0446],
              [0.118, 0.0446],
              [0.118, 0.0432],
            ],
            asse[0],
            d,
            32,
          ),
          asta([0.215, 0.18, -0.09], [0.25, 0.2, -0.05], 0.007, 10),
          vite([0.216, 0.186, -0.09], [0, 1, 0], 0.005),
        ],
        32,
      ),
    ];
  }

  function ammortizzatore() {
    const m = M.ammortizzatore([-0.052, 0.27, 0.076], [-0.03, 0.51, 0.066], 0.024, 8, 0.0036);
    return [
      pezzo('metallo (molla)', '#d8dbde', m.molla, 60),
      pezzo(
        'metallo (grigio fusione)',
        FUSIONE,
        [m.corpo, M.occhiello([-0.052, 0.27, 0.076], 0.012, 0.03)],
        40,
      ),
      pezzo('metallo (cromo)', CROMO, m.stelo, 50),
    ];
  }

  // trave sotto la pedana e cavalletto ripiegato
  function telaio() {
    const trave = botte(
      S.trave.map(([x, y, h, w], i) =>
        rettangolo(2 * w, 2 * h, 0.016).map(([z, b]) => [x + b * (i < 2 ? -0.7 : 0), y + b, z]),
      ),
    );
    const gamba = s =>
      tubo(
        percorso(
          [
            [0.44, 0.222, s * 0.04],
            [0.43, 0.205, s * 0.08],
            [0.36, 0.178, s * 0.128],
            [0.3, 0.166, s * 0.146],
            [0.265, 0.162, s * 0.166],
          ],
          20,
        ),
        0.0095,
        { lati: 12 },
      );
    return [
      pezzo('vernice1', V1, trave, 36),
      pezzo(
        'metallo (acciaio)',
        '#8c9196',
        [gamba(-1), asta([0.44, 0.222, -0.045], [0.44, 0.222, 0.045], 0.0095, 12)],
        44,
      ),
      pezzo(
        'gomma (nero)',
        NERO,
        tornio(
          [
            [-0.004, 0.012],
            [0.02, 0.0135],
            [0.024, 0.0001],
          ],
          [0.275, 0.163, -0.162],
          [-0.5, -0.05, -0.8],
          14,
        ),
        40,
      ),
    ];
  }

  const pezzi = {
    ...(S.scocca && { scocca: scocca(), sottoscocca: sottoscocca() }),
    ...(S.cofani && { cofani: cofani() }),
    'scudo': scudo(),
    'scudo-bordo': bordoscudo(),
    'pedana': pedana(),
    ...(S.calandra && { calandra: calandra() }),
    ...(S.sella && { sella: sella(), sottosella: sottosella() }),
    ...(S.fanale && { 'fanale-posteriore': fanale(), 'portatarga__targa': targa() }),
    'telaio': telaio(),
    'carter': carter(),
    'volano': volano(),
    'cilindro': cilindro(),
    'filtro-aria': filtro(),
    'marmitta': marmitta(),
    'ammortizzatore': ammortizzatore(),
    'sterzo-coprimanubrio': nasello(),
    'sterzo-manubrio': manubrio(),
    'sterzo-fari': faroAvanti(),
    'sterzo-strumenti__senza-mychron': strumenti(),
    'sterzo-sede-mychron__mychron': sedeMychron(),
    ...(S.parafango && { 'sterzo-parafango': parafango() }),
    'sterzo-forcella': forcella(),
    'ruota-anteriore-gomma': M.gomma(ASSE, R, LARGA, S.fiancoChiaro),
    'ruota-anteriore-cerchio': M.cerchione(ASSE, LARGA),
    'ruota-anteriore-disco': M.tamburo(ASSE, LARGA, S.forcellaDestra ? 1 : -1),
    'ruota-posteriore-gomma': M.gomma(DIETRO, R, LARGA, S.fiancoChiaro),
    'ruota-posteriore-cerchio': M.cerchione(DIETRO, LARGA),
    'ruota-posteriore-disco': M.tamburo(DIETRO, LARGA, 1),
  };

  if (S.forcellaDestra) {
    pezzi['sterzo-forcella'] = pezzi['sterzo-forcella'].map(q => ({
      ...q,
      forma: specchia(unisci(q.forma)),
    }));
  }

  // misure proprie di ogni telaio: passo, manubrio, motore
  const muovi = (nome, fn) => {
    pezzi[nome] = pezzi[nome].map(q => ({ ...q, forma: sposta(unisci(q.forma), fn) }));
  };
  const dx = S.passo - PASSO;

  for (const nome in pezzi) {
    if (/^(sterzo|ruota-anteriore|scudo|pedana|calandra)/.test(nome)) {
      muovi(nome, p => [p[0] + dx, p[1], p[2]]);
    }
  }

  for (const nome of ['sterzo-coprimanubrio', 'sterzo-manubrio']) {
    muovi(nome, ([x, y, z]) => [
      x,
      y,
      z + Math.sign(z) * S.manubrio * liscio(0.07, 0.17, Math.abs(z)),
    ]);
  }

  for (const nome of ['carter', 'volano', 'cilindro']) {
    muovi(nome, ([x, y, z]) => [x * S.motore, R + (y - R) * S.motore, z * S.motore]);
  }

  return pezzi;
};
