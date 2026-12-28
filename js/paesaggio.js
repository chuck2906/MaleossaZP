// Scena delle piste fatte con l'editor: terreno, asfalto, righe e tutti gli oggetti del file.
// Usa gli stessi pezzi delle strade di Altofonte (nastri, case, piante, pubblico).
const TERRE = {
  prato: { base: '#5f7a35', chiaro: '#8a9549', scuro: '#46602a', bordo: '#94885f' },
  secco: { base: '#a2935a', chiaro: '#bfae74', scuro: '#7d7c44', bordo: '#ad9e7c' },
  terra: { base: '#9a7d5a', chiaro: '#b89a74', scuro: '#77613f', bordo: '#a68c6c' },
};

Object.assign(Drag.prototype, {
  m_libera(K) {
    const D = this.T.D;
    const T = this.T;
    this.basi(K);
    K.oggetti = D.oggetti || [];
    K.di = (...tipi) => K.oggetti.filter(o => tipi.includes(o.t));
    K.posti = n => this.postiP(K, Math.round(n * (this.def.pubblico ?? 1)));
    // riquadro del terreno disegnato: fuori ci sono solo le montagne
    const X = [Math.min(...T.x) - 380, Math.max(...T.x) + 380];
    const Z = [Math.min(...T.z) - 380, Math.max(...T.z) + 380];
    K.riquadro = [X[0], Z[0], X[1], Z[1]];
    // da dove si guardano le montagne vere attorno a Palermo: metri a est e a sud della partenza di
    // Ponte a Ponte, e quota sul mare
    const [est, sud, quota] = D.terreno.monti || [0, 0, PIOPPO.quota];
    this.sfondo(
      K,
      quota,
      est,
      sud,
      (x, z) => {
        const f = Math.max(X[0] - x, x - X[1], Z[0] - z, z - Z[1]);
        return f < 0 ? 75 : f < 300 ? 30 : 0;
      },
      D.terreno.orizzonte === 'pianura' ? 0.1 : 1,
    );
    this.terrenoP(K, D.terreno);
    this.asfaltoP(K, D.strada);
    this.accantoP(K);
    this.cavalcaviaP(K, D.strada.cavalcavia || []);
    this.trattiP(K);
    this.binariP(K);
    this.oggettiP(K);
    this.verdeP(K, D.terreno);
  },

  // colore del terreno in un punto, a metri dall'asse della strada
  tintaP(K, terreno) {
    const { T, rnd } = K;
    const { base, chiaro, scuro, bordo } = Object.fromEntries(
      Object.entries(TERRE[terreno.tipo]).map(([k, v]) => [k, C3(v)]),
    );
    const boschi = K.di('bosco');
    const roccia = C3('#aaa394');
    K.tela = () => this.telaPrato(K);
    const cc = new THREE.Color();

    return (x, z, a) => {
      const n = rumore(x / 38, z / 38);
      cc.copy(base).lerp(n > 0.5 ? chiaro : scuro, Math.abs(n - 0.5) * 1.5);

      if (boschi.some(b => (b.x - x) ** 2 + (b.z - z) ** 2 < b.r * b.r)) {
        cc.lerp(scuro, 0.6);
      }

      // dove il fianco è ripido affiora la roccia
      if (T.ril) {
        const ripido = Math.hypot(
          T.ril(x + 12, z) - T.ril(x - 12, z),
          T.ril(x, z + 12) - T.ril(x, z - 12),
        );
        const macchia = rumore(x / 17 + 40, z / 17) + rumore(x / 61, z / 61 + 40) - 1;
        cc.lerp(roccia, clamp(ripido / 24 - 0.35 + macchia * 1.1, 0, 0.75));
      }

      return cc
        .lerp(bordo, 0.7 * clamp(1 - (a - T.hw) / 4, 0, 1))
        .multiplyScalar(0.92 + rnd() * 0.16);
    };
  },

  // Terreno con il rilievo vero. Accanto alla strada strisce larghe quanto lo spazio che c'è: nei
  // tornanti si fermano prima del tratto accanto. Il resto è una griglia, quattro volte più fitta
  // vicino alla strada
  terrenoR(K, col) {
    const { T, g, mesh, rnd, s0, s1 } = K;
    const passo = T.passo || 5;
    const nS = Math.floor((s1 - s0) / passo);
    const MINIMO = T.hw + 1.7;

    const largo = [-1, 1].map(e => {
      const W = Array.from({ length: nS + 1 }, (_, j) => {
        let w = MINIMO;

        for (const prova of [6.5, 8, 10, 12, 14]) {
          const p = T.at(s0 + j * passo, e * prova);

          if (Math.abs(T.loc(p.x, p.z).d) < prova - 0.5) {
            break;
          }

          w = prova;
        }

        return w;
      });
      const tra = (r, f) => (_, j) => f(W2.slice(Math.max(0, j - r), j + r + 1));
      let W2 = W;
      W2 = W2.map(tra(5, v => Math.min(...v)));
      return W2.map(tra(4, v => v.reduce((a, b) => a + b) / v.length));
    });

    const p = [];
    const u = [];
    const c = [];
    const ix = [];
    const punto = (s, d, giu = 0) => {
      const P = T.at(s, d);
      const k = col(P.x, P.z, Math.abs(d));
      p.push(P.x, T.ground(P.x, P.z, { s, d }) - giu, P.z);
      u.push(P.x / 6, P.z / 6);
      c.push(k.r, k.g, k.b, 1);
    };

    [-1, 1].forEach((e, l) => {
      const frazioni = [0, 0.12, 0.28, 0.46, 0.64, 0.82, 1];
      const da = T.hw + 1.2;
      const w = frazioni.length + 1;
      const q0 = p.length / 3;

      for (let j = 0; j <= nS; j++) {
        punto(s0 + j * passo, e * (T.hw - 0.3));
        frazioni.forEach(f => punto(s0 + j * passo, e * lerp(da, largo[l][j], f)));
      }

      // orlo che scende sotto la griglia, così non restano fessure
      const q1 = p.length / 3;

      for (let j = 0; j <= nS; j++) {
        punto(s0 + j * passo, e * largo[l][j]);
        punto(s0 + j * passo, e * (largo[l][j] + 0.5), 2);
      }

      const quadro = (a, b, c2, d) =>
        e > 0 ? ix.push(a, b, c2, b, d, c2) : ix.push(b, a, c2, b, c2, d);

      for (let j = 0; j < nS; j++) {
        for (let i = 0; i < w - 1; i++) {
          const q = q0 + j * w + i;
          quadro(q, q + 1, q + w, q + w + 1);
        }

        const q = q1 + j * 2;
        quadro(q, q + 1, q + 2, q + 3);
      }
    });

    const pieno = this.terrenoK(K);
    const vicino = mesh(p, u, ix, pieno);
    vicino.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    vicino.renderOrder = 0.5;

    const sotto = T.accanto.length ? 0.7 : 2.6;
    const GRANDE = 24;
    const N = 4; // celle piccole per lato in una grande
    const [x0, z0, x1, z1] = K.riquadro;
    const nx = Math.ceil((x1 - x0) / GRANDE);
    const nz = Math.ceil((z1 - z0) / GRANDE);
    const fitte = new Uint8Array(nx * nz);

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const q = T.loc(x0 + (i + 0.5) * GRANDE, z0 + (j + 0.5) * GRANDE);
        fitte[j * nx + i] = Math.abs(q.d) < Math.max(50, T.piano(q.s, q.d) + 25) ? 1 : 0;
      }
    }

    const fitta = (i, j) => i < 0 || j < 0 || i >= nx || j >= nz || fitte[j * nx + i];
    const quote = new Map();
    const quota = (I, J) => {
      const k = J * (nx * N + 1) + I;
      let y = quote.get(k);

      if (y == null) {
        const x = x0 + (I * GRANDE) / N;
        const z = z0 + (J * GRANDE) / N;
        const q = T.loc(x, z);
        const j = clamp(Math.round((q.s - s0) / passo), 0, nS);
        const w = largo[q.d > 0 ? 1 : 0][j];
        // sotto le strisce la griglia si abbassa, così non le buca
        const giu =
          q.s > s0 + 5 && q.s < s1 - 5 ? sotto * clamp((w + 1 - Math.abs(q.d)) / 3, 0, 1) : 0;
        y = T.ground(x, z, q) - giu;
        quote.set(k, y);
      }

      return y;
    };

    const p2 = [];
    const u2 = [];
    const c2 = [];
    const messi = new Map();
    const vertice = (I, J) => {
      const k = J * (nx * N + 1) + I;
      let n = messi.get(k);

      if (n == null) {
        n = p2.length / 3;
        messi.set(k, n);
        const x = x0 + (I * GRANDE) / N;
        const z = z0 + (J * GRANDE) / N;
        const [i, j, a, b] = [Math.floor(I / N), Math.floor(J / N), I % N, J % N];
        let y;

        // sul confine con una cella grande il lato resta dritto, altrimenti si apre una fessura
        if (!a && b && !(fitta(i - 1, j) && fitta(i, j))) {
          y = lerp(quota(I, j * N), quota(I, (j + 1) * N), b / N);
        } else if (!b && a && !(fitta(i, j - 1) && fitta(i, j))) {
          y = lerp(quota(i * N, J), quota((i + 1) * N, J), a / N);
        } else {
          y = quota(I, J);
        }

        const t = col(x, z, 99);
        p2.push(x, y, z);
        u2.push(x / 6, z / 6);
        c2.push(t.r, t.g, t.b, clamp(Math.min(I, nx * N - I, J, nz * N - J) / (4 * N), 0, 1));
      }

      return n;
    };

    const dentro = [];
    const fuori = [];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const lista = Math.min(i, nx - 1 - i, j, nz - 1 - j) < 4 ? fuori : dentro;
        const salto = fitte[j * nx + i] ? 1 : N;

        for (let J = j * N; J < (j + 1) * N; J += salto) {
          for (let I = i * N; I < (i + 1) * N; I += salto) {
            const [a, b, c3, d] = [
              vertice(I, J),
              vertice(I + salto, J),
              vertice(I, J + salto),
              vertice(I + salto, J + salto),
            ];
            lista.push(a, c3, b, b, c3, d);
          }
        }
      }
    }

    this.grigliaP(K, mesh, p2, u2, c2, dentro, fuori, pieno);
  },

  // griglia del terreno: il centro è pieno, il bordo sfuma nelle montagne
  grigliaP(K, mesh, p, u, c, dentro, fuori, pieno) {
    const lontano = mesh(p, u, [...dentro, ...fuori], this.terrenoK(K, { transparent: true }));
    lontano.renderOrder = -1;
    const G = lontano.geometry;
    G.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    const O = G.clone();
    G.setIndex(fuori);
    O.setIndex(dentro);
    const m = new THREE.Mesh(O, pieno);
    m.receiveShadow = true;
    m.renderOrder = 0.5;
    K.g.add(m);
  },

  // terreno: strisce parallele alla strada, poi una griglia. Con le curve strette le strisce si
  // accorciano, altrimenti all'interno si accavallano
  terrenoP(K, terreno) {
    const { T, g, mesh, rnd, s0, s1 } = K;
    const col = this.tintaP(K, terreno);

    if (T.ril) {
      return this.terrenoR(K, col);
    }

    const W = clamp(T.raggio * 0.75, 18, 58);
    const mezzi = [0.6, 1.2, 2.2, 3.6, 5.5, 8, 11, 15, 20, 26, 33, 41, 50]
      .map(v => T.hw + v)
      .filter(v => v < W - 2);
    const lati = [T.hw - 0.3, ...mezzi, W];
    const LN = [...lati.map(v => -v).reverse(), ...lati];
    const w = LN.length;
    const p = [];
    const u = [];
    const c = [];
    const ix = [];
    const nS = Math.floor((s1 - s0) / 5);

    for (let j = 0; j <= nS; j++) {
      LN.forEach((d, i) => {
        const s = s0 + j * 5;
        const P = T.at(s, d);
        const a = Math.abs(d);
        const k = col(P.x, P.z, a);
        p.push(P.x, T.ground(P.x, P.z, { s, d }) + (a > T.hw + 5 ? (rnd() - 0.5) * 0.2 : 0), P.z);
        u.push(P.x / 6, P.z / 6);
        c.push(k.r, k.g, k.b, 1);

        if (j < nS && i < w - 1 && i !== lati.length - 1) {
          const q = j * w + i;
          ix.push(q, q + 1, q + w, q + 1, q + w + 1, q + w);
        }
      });
    }

    const pieno = this.terrenoK(K);
    const vicino = mesh(p, u, ix, pieno);
    vicino.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    vicino.renderOrder = 0.5;

    const [x0, z0, x1, z1] = K.riquadro;
    const E = Math.max(14, Math.sqrt(((x1 - x0) * (z1 - z0)) / 13000));
    const nx = Math.ceil((x1 - x0) / E) + 1;
    const nz = Math.ceil((z1 - z0) / E) + 1;
    const p2 = [];
    const u2 = [];
    const c2 = [];
    const sotto = [];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const x = x0 + i * E;
        const z = z0 + j * E;
        const q = T.loc(x, z);
        const a = Math.abs(q.d);
        const lungo = q.s > s0 + 5 && q.s < s1 - 5;
        const k = col(x, z, 99);
        sotto.push(lungo && a < W - E * 0.9);
        // sotto le strisce la griglia si abbassa, così non le buca
        const giu = lungo ? 1.8 * clamp((W + 3 - a) / 8, 0, 1) : 0;
        p2.push(x, T.ground(x, z, q) - giu, z);
        u2.push(x / 6, z / 6);
        c2.push(k.r, k.g, k.b, clamp(Math.min(i, nx - 1 - i, j, nz - 1 - j) / 8, 0, 1));
      }
    }

    const dentro = [];
    const fuori = [];

    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;

        if (sotto[a] && sotto[a + 1] && sotto[a + nx] && sotto[a + nx + 1]) {
          continue;
        }

        const orlo = Math.min(i, nx - 2 - i, j, nz - 2 - j) < 8;
        (orlo ? fuori : dentro).push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1);
      }
    }

    this.grigliaP(K, mesh, p2, u2, c2, dentro, fuori, pieno);
  },

  asfaltoP(K, strada) {
    const { T, g, rnd, R, s0, s1 } = K;
    const hw = T.hw;
    const F = K.fr(s0, s1);
    const uv = (l, d) => [(d + hw) / (2 * hw), l / 24];
    const { rappezzi } = FONDI[strada.asfalto];

    new Nastro()
      .add(
        F,
        [
          [-hw, 0],
          [hw, 0],
        ],
        { uv },
      )
      .mesh(this.matAsfalto(K, hw), g).renderOrder = 0.4;

    // ciglio di ghiaia
    const ciglio = new Nastro();

    for (const e of [-1, 1]) {
      ciglio.add(
        F,
        [
          [e * (hw - 0.05), -0.02],
          [e * (hw + 1.1), -0.09],
        ],
        { k: 3 },
      );
    }

    const ghiaia = K.La('#a39a84', { side: THREE.DoubleSide, map: K.con });
    ciglio.mesh(Foto.vesti(ghiaia, 'terra', 3), g);

    const { stendi, posa } = this.gomme(K);
    const fine = this.def.dist.at(-1);

    for (let i = 0; i < rappezzi * clamp(fine / 1500, 1, 4); i++) {
      const a = R(-30, fine + 120);
      const k = (rnd() * 4) | 0;
      const d = (rnd() < 0.5 ? -1 : 1) * R(0.6, hw - 1.4);
      const u = (k & 1) * 0.25;
      const v = 1 - (k >> 1) * 0.5;
      stendi(
        a,
        a + R(2, 10),
        d,
        d,
        R(0.8, 2.4),
        [u + 0.012, u + 0.238, v - 0.488, v - 0.012],
        0.004,
      );
    }

    // gomma lasciata dalle partenze
    for (let i = 0; i < 28; i++) {
      const u = 0.5 + ((rnd() * 4) | 0) * 0.125;
      const a = R(-1.4, 2.2);
      const d = (rnd() < 0.5 ? -T.cor : T.cor) + R(-0.5, 0.5);
      stendi(
        a,
        a + R(6, 32),
        d,
        d + R(-0.2, 0.2),
        R(0.11, 0.17),
        [u + 0.02, u + 0.105, 1, 0],
        0.007,
      );
    }

    posa();

    // righe: una per bordo, più quella in mezzo scelta nell'editor
    const righe = new Nastro();
    const riga = (a, b, d, w) =>
      righe.add(
        K.fr(a, b),
        [
          [d - w / 2, 0.011],
          [d + w / 2, 0.011],
        ],
        { uv: (l, x) => [(x - d) / w + 0.5, l / 5] },
      );

    if (strada.bordo !== false) {
      riga(s0, s1, -T.riga, 0.12);
      riga(s0, s1, T.riga, 0.12);
    }

    if (strada.centro === 'continua') {
      riga(s0, s1, 0, 0.12);
    } else if (strada.centro === 'doppia') {
      riga(s0, s1, -0.13, 0.11);
      riga(s0, s1, 0.13, 0.11);
    } else if (strada.centro === 'tratteggiata') {
      for (let v = s0; v < s1 - 4; v += 7.5) {
        riga(v, v + 3, 0, 0.12);
      }
    }

    if (righe.p.length) {
      righe.mesh(
        new THREE.MeshLambertMaterial({
          map: this.vernice(K),
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -4,
        }),
        g,
      ).renderOrder = 1;
    }
  },

  // Carreggiate accanto: quella opposta e quelle laterali, con le loro righe. Nessuno ci corre
  accantoP(K) {
    const { T, g, s0, s1 } = K;

    if (!T.accanto.length) {
      return;
    }

    const fondo = new Nastro();
    const righe = new Nastro();
    const ciglio = new Nastro();

    for (const [i, c] of T.accanto.entries()) {
      const giu = i * 0.008; // dove due carreggiate si toccano una sta sopra l'altra
      const [a, b] = [Math.max(s0, c.da), Math.min(s1, c.a)];

      if (b - a < 5) {
        continue;
      }

      const F = K.fr(a, b);
      const meta = c.w / 2;
      const fascia = (d0, d1, y) => p => [
        [c.dove(p.s) + d0, y - giu],
        [c.dove(p.s) + d1, y - giu],
      ];
      fondo.add(F, fascia(-meta, meta, -0.03), {
        uv: (l, d) => [(d - c.dove(l)) / c.w + 0.5, l / 24],
      });

      for (const e of [-1, 1]) {
        ciglio.add(F, fascia(e * meta, e * (meta + 0.7), -0.06), { k: 3 });
      }

      // dove una carreggiata entra in un'altra la riga si interrompe
      const libera = (s, d) =>
        Math.abs(d) > T.hw + 0.2 &&
        !T.accanto.some(
          (v, k) => k < i && s >= v.da && s <= v.a && Math.abs(v.dove(s) - d) < v.w / 2 + 0.2,
        );
      const riga = (da, fino, d) => {
        let pezzo = [];
        const chiudi = () => {
          if (pezzo.length > 1) {
            righe.add(pezzo, fascia(d - 0.06, d + 0.06, 0.012), {
              uv: (l, x) => [(x - c.dove(l) - d) / 0.12 + 0.5, l / 5],
            });
          }

          pezzo = [];
        };

        for (const p of K.fr(da, fino)) {
          if (libera(p.s, c.dove(p.s) + d)) {
            pezzo.push(p);
          } else {
            chiudi();
          }
        }

        chiudi();
      };
      riga(a, b, 0.4 - meta);
      riga(a, b, meta - 0.4);

      for (let v = a; c.corsie > 1 && v < b - 4; v += 12) {
        riga(v, v + 4.5, 0);
      }
    }

    fondo.mesh(K.asf6, g).renderOrder = 0.4;
    ciglio.mesh(K.La('#a39a84', { side: THREE.DoubleSide, map: K.con }), g);
    righe.mesh(
      new THREE.MeshLambertMaterial({
        map: this.vernice(K),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    ).renderOrder = 1;
  },

  // Cavalcavia sopra la strada: impalcato, parapetti, piloni e una rampa per parte. s: dove passa,
  // giro: gradi rispetto alla perpendicolare, da e a: metri a sinistra e a destra dove l'impalcato
  // finisce sulle rampe, h: altezza libera
  cavalcaviaP(K, elenco) {
    const { T, g, q } = K;
    const N = new Nastro();
    const asfalto = new Nastro();
    const pali = new Geo();
    const SPESSO = 1.3;

    for (const o of elenco) {
      const centro = T.at(o.s);
      const h = centro.h + Math.PI / 2 + (o.giro * Math.PI) / 180;
      const meta = o.w / 2;
      const alto = centro.y + o.h + SPESSO;
      const rampa = o.h * 11;
      const punto = v => [centro.x + Math.cos(h) * v, centro.z + Math.sin(h) * v];
      const sm = t => t * t * (3 - 2 * t);
      // quota della carreggiata a v metri dalla strada sotto
      const quota = v => {
        const oltre = Math.max(o.da - v, v - o.a, 0);
        const [x, z] = punto(v);
        const terra = T.ground(x, z) + 0.15;
        return oltre ? lerp(alto, terra, sm(clamp(oltre / rampa, 0, 1))) : alto;
      };
      const tratto = (a, b) => {
        const n = Math.max(1, Math.ceil((b - a) / 5));
        return Array.from({ length: n + 1 }, (_, i) => {
          const v = lerp(a, b, i / n);
          const [x, z] = punto(v);
          return { x, z, y: quota(v), h, l: v, s: v };
        });
      };
      const tutto = tratto(o.da - rampa, o.a + rampa);
      asfalto.add(
        tutto,
        [
          [-meta, 0],
          [meta, 0],
        ],
        { uv: (l, d) => [d / o.w + 0.5, l / 24] },
      );
      const fianco = (F, giu) => {
        for (const e of [-1, 1]) {
          N.add(F, [
            [e * meta, 0],
            [e * meta, 0.95],
            [e * (meta + 0.35), 0.95],
            [e * (meta + 0.35), -giu],
          ]);
        }
      };
      fianco(tratto(o.da, o.a), SPESSO);
      N.add(tratto(o.da, o.a), [
        [-meta - 0.35, -SPESSO],
        [meta + 0.35, -SPESSO],
      ]);
      // rampe chiuse da muri fino a terra
      fianco(tratto(o.da - rampa, o.da), o.h + 5);
      fianco(tratto(o.a, o.a + rampa), o.h + 5);

      for (const v of [o.da, o.a]) {
        const [x, z] = punto(v);
        pali.add(
          box(0.6, o.h + 5, o.w + 0.7),
          '#bdb7aa',
          M(x, alto - (o.h + 5) / 2 - 0.2, z, 0, -h, 0),
        );
      }

      for (const v of o.piloni || []) {
        const [x, z] = punto(v);
        const terra = T.ground(x, z) - 0.5;
        const cima = alto - SPESSO;
        pali.add(box(1.5, 0.8, o.w * 0.9), '#b5afa2', M(x, cima - 0.4, z, 0, -h, 0));

        for (const e of [-1, 1]) {
          const [a, b] = [x - Math.sin(h) * e * o.w * 0.28, z + Math.cos(h) * e * o.w * 0.28];
          pali.add(
            cyl(0.55, 0.55, cima - terra, 14),
            '#b5afa2',
            M(a, (cima + terra) / 2, b, 0, 0, 0),
          );
        }
      }
    }

    if (elenco.length) {
      asfalto.mesh(K.asf6, g);
      N.mesh(K.cls, g, 1, q > 0);
      const m = new THREE.Mesh(pali.build(), K.mat('tinta'));
      m.castShadow = q > 0;
      m.receiveShadow = true;
      g.add(m);
    }
  },

  // Ferrovia accanto alla strada: massicciata con binari e traverse disegnati, e i pali della linea
  // aerea. d0 e d1 sono i metri fra l'asse della strada e il primo binario, all'inizio e alla fine
  binariP(K) {
    const elenco = K.di('binari');

    if (!elenco.length) {
      return;
    }

    const { T, g, q, tex, noise, s0, s1 } = K;
    const LARGO = 4.6; // un binario
    const mappa = tex(256, 256, (x, w, h) => {
      x.fillStyle = '#8b8073';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 5200, ['#a89c8c', '#6d6256', '#7d5f4a', '#b8ae9f', '#5c5249'], 4);

      // otto traverse ogni 4,8 metri, poi le due rotaie arrugginite con il filo lucido
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 3 ? '#a8a197' : '#8f877b';
        x.fillRect(w * 0.23, i * 32 + 9, w * 0.54, 14);
        x.fillStyle = 'rgba(30,24,18,.35)';
        x.fillRect(w * 0.23, i * 32 + 23, w * 0.54, 3);
      }

      for (const c of [0.344, 0.656]) {
        x.fillStyle = '#3d291d';
        x.fillRect(w * c - 9, 0, 18, h);
        x.fillStyle = '#d3d6d8';
        x.fillRect(w * c - 3, 0, 6, h);
      }
    });
    mappa.wrapS = mappa.wrapT = THREE.RepeatWrapping;

    const letto = new Nastro();
    const pali = new Geo();

    for (const o of elenco) {
      const e = o.lato === 'dx' ? 1 : -1;
      const [a, b] = [Math.max(s0, o.da), Math.min(s1, o.a)];

      if (b - a < 1) {
        continue;
      }

      const largo = o.n * LARGO;
      const dista = s => lerp(o.d0, o.d1, morbido((s - o.da) / (o.a - o.da)));
      const alto = (s, d) => {
        const p = T.at(s, d);
        return T.ground(p.x, p.z, { s, d }) - p.y;
      };

      letto.add(
        K.fr(a, b, 10),
        c => {
          const d = dista(c.s) - LARGO / 2;
          const y = [alto(c.s, e * d), alto(c.s, e * (d + largo))];
          return [
            [e * (d - 1.2), y[0] - 0.4],
            [e * d, y[0] + 0.35],
            [e * (d + largo), y[1] + 0.35],
            [e * (d + largo + 1.2), y[1] - 0.4],
          ];
        },
        { uv: (l, d) => [(Math.abs(d) - dista(l)) / LARGO + 0.5, l / 4.8] },
      );

      // un portale ogni 55 metri, largo al massimo quattro binari
      for (let s = a + 20; s < b; s += 55) {
        const n = Math.min(4, o.n);
        const d = dista(s) - LARGO / 2;
        const y = alto(s, e * d);
        const pezzo = (dove, su, ...lati) => {
          const p = T.at(s, e * (d + dove));
          pali.add(box(...lati), '#7f8789', M(p.x, p.y + y + su, p.z, 0, -p.h, 0));
        };
        pezzo(0, 3.6, 0.24, 7.6, 0.24);
        pezzo(n * LARGO, 3.6, 0.24, 7.6, 0.24);
        pezzo((n * LARGO) / 2, 7, 0.2, 0.34, n * LARGO);
      }
    }

    const sede = letto.mesh(K.La('#fff', { map: mappa, side: THREE.DoubleSide }), g);
    sede.renderOrder = 0.6;
    const linea = new THREE.Mesh(pali.build(), K.mat('tinta'));
    linea.castShadow = q > 0;
    g.add(linea);
  },

  // cose che seguono la strada da un metro all'altro: guardrail, muretti, balle di paglia, lampioni
  trattiP(K) {
    const { T, g, q, rnd, R, s0, s1 } = K;
    const m = new THREE.Matrix4();
    const lato = o => (o.lato === 'dx' ? 1 : -1);

    // o.da e o.a tagliati alla strada che esiste davvero
    const tratti = tipo =>
      K.di(tipo)
        .map(o => ({ e: lato(o), a: Math.max(s0, o.da), b: Math.min(s1, o.a) }))
        .filter(o => o.b - o.a > 1);

    // copie di un oggetto lungo i tratti. posa(e) rende [distanza dal centro, rotazione]
    const fila = (tipo, nome, passo, posa) =>
      K.fila(
        nome,
        tratti(tipo).flatMap(({ e, a, b }) => {
          const P = [];

          for (let s = a; s <= b; s += passo) {
            const [d, giro] = posa(e);
            P.push(K.posto(s, e * d, giro));
          }

          return P;
        }),
      );

    const rail = tratti('guardrail');

    if (rail.length) {
      const N = new Nastro();
      const onda = [
        [0, 0.43],
        [-0.03, 0.45],
        [-0.085, 0.485],
        [-0.085, 0.525],
        [-0.02, 0.57],
        [-0.02, 0.61],
        [-0.085, 0.655],
        [-0.085, 0.695],
        [-0.03, 0.73],
        [0, 0.75],
      ];

      for (const { e, a, b } of rail) {
        N.add(
          K.fr(a, b),
          onda.map(([d, y]) => [e * (T.hw + 0.7 + d), y]),
          { duro: 0, uv: (l, d, v) => [l / 4, v / 0.5] },
        );
      }

      N.mesh(K.sm({ color: '#b9bec0', map: K.con, metalness: 0.55, roughness: 0.5 }), g, 1, q > 0);
      fila('guardrail', 'guardrail-montante', 4, e => [T.hw + 0.78, e < 0 ? Math.PI : 0]);
    }

    const muri = tratti('muretto');

    if (muri.length) {
      const N = new Nastro();

      for (const { e, a, b } of muri) {
        const d = T.hw + 0.9;
        N.add(
          K.fr(a, b),
          [
            [e * d, -0.2],
            [e * d, 0.78],
            [e * (d - 0.04), 0.78],
            [e * (d - 0.04), 0.88],
            [e * (d + 0.44), 0.88],
            [e * (d + 0.44), 0.78],
            [e * (d + 0.4), 0.78],
            [e * (d + 0.4), -1.2],
          ],
          { k: 2 },
        );
      }

      N.mesh(K.cls, g, 1, q > 0);
    }

    fila('balle', 'balla-di-paglia', 1.3, () => [
      T.hw + R(0.75, 0.95),
      Math.PI / 2 + R(-0.12, 0.12),
    ]);
    fila('lampioni', 'lampione', 28, e => [T.hw + 1.7, e < 0 ? Math.PI : 0]);
  },

  // case, capannoni e cartelloni, messi uno per uno
  oggettiP(K) {
    const { T, g, q, tex, rnd } = K;
    const case_ = K.di('casa').map(o => [
      o.x,
      o.z,
      o.l,
      o.w,
      (-(o.a || 0) * Math.PI) / 180,
      T.loc(o.x, o.z),
      o.h,
      o.piatto ? '#b9ab94' : undefined,
    ]);

    if (case_.length) {
      this.caseSu(K, case_);
    }

    this.capannoniP(K, K.di('capannone'));

    for (const o of K.di('cartellone')) {
      const scritta = tex(1024, 512, (x, w, h) => {
        x.fillStyle = o.colore;
        x.fillRect(0, 0, w, h);
        x.fillStyle = inkOn(o.colore);
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        // il testo si stringe finché ci sta, su una o due righe
        const parole = o.testo.trim().split(/\s+/);
        const meta = Math.ceil(parole.length / 2);
        const righe =
          parole.length > 1
            ? [parole.slice(0, meta).join(' '), parole.slice(meta).join(' ')]
            : parole;
        let c = righe.length > 1 ? 210 : 300;

        do {
          x.font = `italic 800 ${c}px ${FONT}`;
          c -= 10;
        } while (c > 40 && righe.some(t => x.measureText(t).width > w * 0.9));

        righe.forEach((t, i) => x.fillText(t, w / 2, (h * (i + 0.5)) / righe.length, w * 0.92));
      });
      const A = K.metti('cartellone', { mat: { scritta: K.La('#fff', { map: scritta }) } });
      A.position.set(o.x, T.ground(o.x, o.z), o.z);
      A.rotation.y = (-(o.a || 0) * Math.PI) / 180;
      A.scale.setScalar(o.g || 1);
    }

    // posti occupati: qui non nascono piante e non si mette il pubblico
    const binari = K.di('binari');
    const suiBinari = (x, z) => {
      const { s, d } = T.loc(x, z);
      return binari.some(
        o =>
          s > o.da &&
          s < o.a &&
          d > 0 === (o.lato === 'dx') &&
          Math.abs(d) > Math.min(o.d0, o.d1) - 4 &&
          Math.abs(d) < Math.max(o.d0, o.d1) + o.n * 4.6,
      );
    };
    K.occupato = (x, z, m = 0) =>
      (binari.length && suiBinari(x, z)) ||
      (T.accanto.length > 0 && T.suAccanto(T.loc(x, z), m + 0.5)) ||
      K.di('casa', 'capannone', 'cartellone').some(
        o => Math.hypot(o.x - x, o.z - z) < (o.l ? Math.hypot(o.l, o.w) / 2 : 2.5) + m,
      );
  },

  // Capannoni: pareti di pannelli prefabbricati, portoni, tetto di lamiera a due falde basse. Tutti
  // insieme fanno due mesh, una per le pareti e una per i tetti
  capannoniP(K, elenco) {
    if (!elenco.length) {
      return;
    }

    const { T, g, q, tex, noise, rnd, R } = K;
    const MODULO = 6; // metri di parete disegnati in ogni quarto dell'immagine

    const pareti = tex(1024, 512, (x, w, h) => {
      x.fillStyle = '#e9e7e1';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 7000, ['#fff', '#d3d0c7', '#c4c0b5', '#f3f1ea'], 3);

      // colature di pioggia dal bordo del tetto
      for (let i = 0; i < 90; i++) {
        const lungo = R(40, 300);
        const sfuma = x.createLinearGradient(0, 0, 0, lungo);
        sfuma.addColorStop(0, 'rgba(84,76,64,.2)');
        sfuma.addColorStop(1, 'rgba(84,76,64,0)');
        x.fillStyle = sfuma;
        x.fillRect(rnd() * w, 0, R(2, 12), lungo);
      }

      // zoccolo sporco e giunti fra i pannelli
      x.fillStyle = 'rgba(92,84,72,.32)';
      x.fillRect(0, h - 46, w, 46);
      x.fillStyle = 'rgba(60,56,50,.55)';

      for (let i = 0; i < 8; i++) {
        x.fillRect(i * 128, 0, 3, h);
      }

      const finestre = (da, alto) => {
        for (let i = 0; i < 4; i++) {
          x.fillStyle = '#4a4f52';
          x.fillRect(da + 14 + i * 58, 70, 54, alto);
          x.fillStyle = ['#7f929b', '#5d6d75', '#94a5ab', '#6c7c84'][i];
          x.fillRect(da + 18 + i * 58, 74, 46, alto - 8);
        }
      };

      finestre(256, 84);
      finestre(768, 60);
      // portone a serranda
      x.fillStyle = '#4c5a66';
      x.fillRect(512 + 28, 170, 200, h - 170);

      for (let y = 176; y < h; y += 11) {
        x.fillStyle = 'rgba(255,255,255,.13)';
        x.fillRect(512 + 28, y, 200, 3);
        x.fillStyle = 'rgba(0,0,0,.2)';
        x.fillRect(512 + 28, y + 5, 200, 3);
      }

      // porta
      x.fillStyle = '#5f655f';
      x.fillRect(768 + 92, h - 190, 76, 190);
      x.fillStyle = '#d8d5cc';
      x.fillRect(768 + 154, h - 100, 6, 14);
    });

    const lamiera = tex(256, 256, (x, w, h) => {
      x.fillStyle = '#e6e6e3';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 1600, ['#fff', '#c9c8c2', '#b9b0a2'], 4);

      for (let i = 0; i < 16; i++) {
        x.fillStyle = 'rgba(0,0,0,.2)';
        x.fillRect(i * 16, 0, 5, h);
        x.fillStyle = 'rgba(255,255,255,.35)';
        x.fillRect(i * 16 + 8, 0, 4, h);
      }
    });
    lamiera.wrapS = lamiera.wrapT = THREE.RepeatWrapping;

    const muri = new Geo();
    const tetti = new Geo();

    // faccia piana di tre o quattro vertici, in senso antiorario vista da fuori
    const faccia = (G, V, UV, colore) => {
      const [a, b, c] = V.map(v => new THREE.Vector3(...v));
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();

      for (const i of V.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
        G.p.push(...V[i]);
        G.n.push(n.x, n.y, n.z);
        G.u.push(...UV[i]);
        G.c.push(colore.r, colore.g, colore.b);
      }
    };

    for (const o of elenco) {
      const giro = ((o.a || 0) * Math.PI) / 180;
      const [cs, sn] = [Math.cos(giro), Math.sin(giro)];
      const qui = (a, y, b) => [o.x + cs * a - sn * b, y, o.z + sn * a + cs * b];
      const [L, W] = [o.l / 2, o.w / 2];
      const angoli = [
        [L, W],
        [L, -W],
        [-L, W],
        [-L, -W],
        [0, 0],
      ].map(([a, b]) => {
        const [x, , z] = qui(a, 0, b);
        return T.ground(x, z);
      });
      const terra = Math.max(...angoli);
      const fondo = Math.min(...angoli) - 0.6;
      const alto = terra + o.h;
      const colmo = Math.min(2.4, o.w * 0.09);
      const muro = C3(o.muro || '#d9d2c2');
      const tetto = C3(o.tetto || '#a9aba8');

      for (const [[a0, b0], [a1, b1]] of [
        [
          [-L, W],
          [L, W],
        ],
        [
          [L, -W],
          [-L, -W],
        ],
        [
          [L, W],
          [L, -W],
        ],
        [
          [-L, -W],
          [-L, W],
        ],
      ]) {
        const n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / MODULO));

        for (let i = 0; i < n; i++) {
          const caso = rnd();
          const quale = n > 1 && caso < 0.2 ? 2 : caso < 0.55 ? 1 : caso < 0.63 ? 3 : 0;
          const [u0, u1] = [quale / 4 + 0.003, (quale + 1) / 4 - 0.003];
          const [f0, f1] = [i / n, (i + 1) / n];
          const P = [lerp(a0, a1, f0), lerp(b0, b1, f0)];
          const E = [lerp(a0, a1, f1), lerp(b0, b1, f1)];
          faccia(
            muri,
            [
              qui(P[0], fondo, P[1]),
              qui(E[0], fondo, E[1]),
              qui(E[0], alto, E[1]),
              qui(P[0], alto, P[1]),
            ],
            [
              [u0, 0],
              [u1, 0],
              [u1, 1],
              [u0, 1],
            ],
            muro,
          );
        }
      }

      // timpani e falde, con mezzo metro di gronda
      for (const e of [1, -1]) {
        faccia(
          muri,
          [qui(e * L, alto, e * W), qui(e * L, alto, -e * W), qui(e * L, alto + colmo, 0)],
          [
            [0.01, 0.6],
            [0.11, 0.6],
            [0.06, 0.7],
          ],
          muro,
        );
        const [A, B] = [L + 0.4, W + 0.4];
        const giu = alto - (colmo / W) * 0.4 + 0.06;
        faccia(
          tetti,
          [
            qui(-e * A, giu, e * B),
            qui(e * A, giu, e * B),
            qui(e * A, alto + colmo + 0.06, 0),
            qui(-e * A, alto + colmo + 0.06, 0),
          ],
          [
            [0, 0],
            [o.l / 4, 0],
            [o.l / 4, o.w / 8],
            [0, o.w / 8],
          ],
          tetto,
        );
      }
    }

    for (const [G, map] of [
      [muri, pareti],
      [tetti, lamiera],
    ]) {
      const m = new THREE.Mesh(
        G.build(),
        K.La('#fff', { map, vertexColors: true, side: THREE.DoubleSide }),
      );
      m.castShadow = q > 0;
      m.receiveShadow = true;
      g.add(m);
    }
  },

  verdeP(K, terreno) {
    const { T, q, rnd, R } = K;
    const mat = VERDE.materiale(q);
    const mal = LUCE2 ? VERDE.leggero(q, mat.map, this.def, this.sunV) : mat;
    const F = [];
    this.boschi = [];

    const metti = (x, z, pino, g, margine) => {
      const l = T.loc(x, z);
      const d = Math.abs(l.d);

      if (d > T.hw + margine) {
        F.push([x, z, d + (l.s < -90 ? 60 : 0), pino ? 2 : 1, l, d, g]);
      }
    };

    for (const o of K.di('pino', 'ulivo')) {
      metti(o.x, o.z, o.t === 'pino', o.g || 1, 0.8);
    }

    for (const o of K.di('bosco')) {
      const pino = o.specie === 'pino';
      const passo = (pino ? 5.4 : 7) * (o.g || 1);

      for (let x = -o.r; x <= o.r; x += passo) {
        for (let z = -o.r; z <= o.r; z += passo) {
          const px = o.x + x + R(-0.32, 0.32) * passo;
          const pz = o.z + z + R(-0.32, 0.32) * passo;

          if (Math.hypot(px - o.x, pz - o.z) < o.r && !K.occupato(px, pz, 1.5)) {
            metti(px, pz, pino, (o.g || 1) * R(0.8, 1.35), 2.4);
          }
        }
      }
    }

    // alberi in fila, negli spartitraffico: distanza dal centro in ogni punto, negativa a sinistra
    for (const { punti, passo, specie, g = 1 } of terreno.filari || []) {
      const dove = quotaPerPunti(punti);

      for (let s = punti[0][0]; s <= punti.at(-1)[0]; s += passo * R(0.8, 1.25)) {
        const p = T.at(s, dove(s) + R(-0.5, 0.5));
        metti(p.x, p.z, specie === 'pino', g * R(0.8, 1.2), 0.8);
      }
    }

    // alberi contati sulle foto aeree: una cifra per ogni quadrato, riga dopo riga lungo la strada
    if (terreno.alberi) {
      const { da, passo, n, righe, specie } = terreno.alberi;

      for (let i = 0; i < righe.length; i++) {
        for (let k = +righe[i]; k > 0; k--) {
          const s = da + (Math.floor(i / n) + rnd()) * passo;
          const p = T.at(s, ((i % n) - n / 2 + rnd()) * passo);

          if (!K.occupato(p.x, p.z, 1.5)) {
            metti(p.x, p.z, specie !== 'ulivo', R(0.55, 1.1), 2.4);
          }
        }
      }
    }

    // le strade lunghe hanno più piante, in proporzione
    const lunga = clamp(this.def.dist.at(-1) / 1500, 1, 4);
    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, Math.round([900, 2000, 3400][q] * Math.min(lunga, 3)));
    const { pianta, fette } = this.piante(K, mat, mal);
    fette(
      F,
      p => p[3] === 2,
      () => p => p[6],
      (c, p) =>
        p[3] === 2
          ? c.setHSL(R(0.2, 0.3), R(0.1, 0.26), R(0.62, 0.86))
          : c.setHSL(R(0.15, 0.25), R(0.08, 0.2), R(0.72, 0.94)),
    );

    const secco = terreno.tipo !== 'prato';
    const erba = terreno.erba ?? 1;
    const fine = this.def.dist.at(-1) + 260;

    // punto a caso di fianco alla strada, libero
    const lato = (d0, d1) => {
      for (let i = 0; i < 12; i++) {
        const s = R(-130, fine);
        const d = (rnd() < 0.5 ? -1 : 1) * (T.hw + d0 + (d1 - d0) * rnd() ** 1.7);
        const p = T.at(s, d);
        const l = T.loc(p.x, p.z); // in curva un punto a lato può finire su un altro tratto

        if (Math.abs(l.d) > T.hw + d0 * 0.8 && !K.occupato(p.x, p.z)) {
          return [p.x, p.z, 0, 0, { s, d }];
        }
      }

      return null;
    };

    const tanti = (n, ...d) =>
      Array.from({ length: Math.round(n) }, () => lato(...d)).filter(Boolean);
    const tinta = c => c.setHSL(R(0.12, 0.24), R(0.1, 0.28), R(0.55, 0.9));

    pianta(
      'cespuglio',
      tanti([130, 340, 560][q] * erba * lunga, 2.2, 24),
      () => R(0.4, 1.3),
      tinta,
      0,
    );
    pianta(
      'cespuglio',
      K.di('cespuglio').map(o => [o.x, o.z, 0, 0, T.loc(o.x, o.z), 0, o.g || 1]),
      p => p[6] * 1.3,
      tinta,
    );

    pianta(
      'erba',
      tanti([700, 2400, 4600][q] * erba * lunga, 0.7, 7),
      () => R(0.45, 1.3),
      c =>
        secco
          ? c.setHSL(R(0.09, 0.15), R(0.08, 0.3), R(0.62, 0.96))
          : c.setHSL(R(0.18, 0.27), R(0.14, 0.34), R(0.5, 0.82)),
      0,
    );
  },

  // pubblico: metà alla partenza, metà all'arrivo, dietro a quello che c'è sul bordo
  postiP(K, n) {
    const { T, rnd, R } = K;
    const P = [];

    for (let i = 0; P.length < n && i < n * 6; i++) {
      const s = rnd() < 0.55 ? R(-14, 58) : this.dist + R(-42, 22);
      const d = (rnd() < 0.5 ? -1 : 1) * (T.hw + R(1.9, 4.4));

      if (Math.abs(s - 9) < 1.2) {
        continue; // semaforo
      }

      const p = T.at(s, d);

      if (K.occupato(p.x, p.z, 0.4)) {
        continue;
      }

      P.push([p.x, T.ground(p.x, p.z, { s, d }), p.z, -p.h + (d > 0 ? Math.PI : 0) + R(-0.6, 0.6)]);
    }

    return P;
  },
});
