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
    this.sfondo(
      K,
      PIOPPO.quota,
      0,
      0,
      (x, z) => {
        const f = Math.max(X[0] - x, x - X[1], Z[0] - z, z - Z[1]);
        return f < 0 ? 75 : f < 300 ? 30 : 0;
      },
      D.terreno.orizzonte === 'pianura' ? 0.1 : 1,
    );
    this.terrenoP(K, D.terreno);
    this.asfaltoP(K, D.strada);
    this.trattiP(K);
    this.oggettiP(K);
    this.verdeP(K, D.terreno);
  },

  // terreno: strisce parallele alla strada, poi una griglia. Con le curve strette le strisce si
  // accorciano, altrimenti all'interno si accavallano
  terrenoP(K, terreno) {
    const { T, g, mesh, La, rnd, s0, s1 } = K;
    const { base, chiaro, scuro, bordo } = Object.fromEntries(
      Object.entries(TERRE[terreno.tipo]).map(([k, v]) => [k, C3(v)]),
    );
    const boschi = K.di('bosco');
    const gt = this.telaPrato(K);
    const cc = new THREE.Color();

    const col = (x, z, a) => {
      const n = rumore(x / 38, z / 38);
      cc.copy(base).lerp(n > 0.5 ? chiaro : scuro, Math.abs(n - 0.5) * 1.5);

      if (boschi.some(b => (b.x - x) ** 2 + (b.z - z) ** 2 < b.r * b.r)) {
        cc.lerp(scuro, 0.6);
      }

      return cc
        .lerp(bordo, 0.7 * clamp(1 - (a - T.hw) / 4, 0, 1))
        .multiplyScalar(0.92 + rnd() * 0.16);
    };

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

    const pieno = La('#fff', { map: gt, vertexColors: true, side: THREE.DoubleSide });
    const vicino = mesh(p, u, ix, pieno);
    vicino.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    vicino.renderOrder = 0.5;

    // griglia: il centro è pieno, il bordo sfuma nelle montagne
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

    const lontano = mesh(
      p2,
      u2,
      [...dentro, ...fuori],
      La('#fff', { map: gt, vertexColors: true, transparent: true, side: THREE.DoubleSide }),
    );
    lontano.renderOrder = -1;
    const G = lontano.geometry;
    G.setAttribute('color', new THREE.Float32BufferAttribute(c2, 4));
    const O = G.clone();
    G.setIndex(fuori);
    O.setIndex(dentro);
    const m = new THREE.Mesh(O, pieno);
    m.receiveShadow = true;
    m.renderOrder = 0.5;
    g.add(m);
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

    ciglio.mesh(K.La('#a39a84', { side: THREE.DoubleSide, map: K.con }), g);

    const { stendi, posa } = this.gomme(K);
    const fine = this.def.dist.at(-1);

    for (let i = 0; i < rappezzi; i++) {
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

    // copie di un pezzo lungo i tratti. posa(s, e) rende [distanza dal centro, rotazione, altezza]
    const fila = (tipo, passo, geo, mat, posa) => {
      const P = tratti(tipo).flatMap(({ e, a, b }) => {
        const out = [];

        for (let s = a; s <= b; s += passo) {
          out.push([s, e]);
        }

        return out;
      });

      if (!P.length) {
        geo.dispose();
        return;
      }

      const im = new THREE.InstancedMesh(geo, mat, P.length);
      P.forEach(([s, e], i) => {
        const [d, giro, y] = posa(s, e);
        const p = T.at(s, e * d);
        m.makeRotationY(-p.h + giro).setPosition(p.x, p.y + y, p.z);
        im.setMatrixAt(i, m);
      });
      im.frustumCulled = false;
      im.castShadow = q > 0;
      im.receiveShadow = true;
      g.add(im);
    };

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
      const G = new Geo();
      G.add(box(0.055, 0.98, 0.1), '#c9ced1', M(0, 0.28, 0));
      G.add(box(0.1, 0.2, 0.1), '#aeb4b8', M(0, 0.6, -0.07));
      const montante = new THREE.MeshStandardMaterial({
        vertexColors: true,
        metalness: 0.5,
        roughness: 0.55,
      });
      fila('guardrail', 4, G.build(), montante, (s, e) => [T.hw + 0.78, e < 0 ? Math.PI : 0, 0]);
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

    {
      const G = new Geo();
      G.add(cyl(0.42, 0.42, 1.15, 14), '#c9a24e', M(0, 0.4, 0, Math.PI / 2));

      for (const z of [-0.3, 0.3]) {
        G.add(cyl(0.428, 0.428, 0.05, 14), '#8f6d2c', M(0, 0.4, z, Math.PI / 2));
      }

      const paglia = K.La('#fff', { vertexColors: true, map: K.con });
      fila('balle', 1.3, G.build(), paglia, () => [
        T.hw + R(0.75, 0.95),
        Math.PI / 2 + R(-0.12, 0.12),
        0,
      ]);
    }

    {
      const G = new Geo();
      G.add(cyl(0.06, 0.1, 7.6, 8), '#8e9498', M(0, 3.8, 0));
      G.add(cyl(0.045, 0.045, 1.9, 6), '#8e9498', M(0, 7.5, -0.85, Math.PI / 2));
      G.add(box(0.28, 0.12, 0.7), '#5d6265', M(0, 7.5, -1.9));
      G.add(box(0.2, 0.03, 0.55), '#fff3cf', M(0, 7.43, -1.9));
      const palo = K.La('#fff', { vertexColors: true });
      fila('lampioni', 28, G.build(), palo, (s, e) => [T.hw + 1.7, e < 0 ? Math.PI : 0, 0]);
    }
  },

  // case e cartelloni, messi uno per uno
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

    const ferro = K.La('#4b4f52');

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
      const y = T.ground(o.x, o.z);
      const k = o.g || 1;
      const A = new THREE.Group();
      const pezzo = (geo, mat, px, py, pz) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(px, py, pz);
        m.castShadow = q > 0;
        m.receiveShadow = true;
        A.add(m);
        return m;
      };

      for (const e of [-1, 1]) {
        pezzo(box(0.16, 4.4, 0.16), ferro, e * 2, 2, -0.12);
      }

      pezzo(box(6.1, 3.1, 0.12), ferro, 0, 3.4, -0.06);
      pezzo(new THREE.PlaneGeometry(6, 3), K.La('#fff', { map: scritta }), 0, 3.4, 0.01);
      A.position.set(o.x, y, o.z);
      A.rotation.y = (-(o.a || 0) * Math.PI) / 180;
      A.scale.setScalar(k);
      g.add(A);
    }

    // posti occupati: qui non nascono piante e non si mette il pubblico
    K.occupato = (x, z, m = 0) =>
      K.di('casa', 'cartellone').some(
        o => Math.hypot(o.x - x, o.z - z) < (o.l ? Math.hypot(o.l, o.w) / 2 : 2.5) + m,
      );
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

    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, [900, 2000, 3400][q]);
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
    const cespuglio = () => {
      const G = new Geo();
      VERDE.croce(G, 6, 1.7, 1.25, 3, -0.08, [1, 1, 1], 0.4);
      return G.build();
    };
    const tinta = c => c.setHSL(R(0.12, 0.24), R(0.1, 0.28), R(0.55, 0.9));

    pianta(cespuglio(), tanti([130, 340, 560][q] * erba, 2.2, 24), () => R(0.4, 1.3), tinta, 0);
    pianta(
      cespuglio(),
      K.di('cespuglio').map(o => [o.x, o.z, 0, 0, T.loc(o.x, o.z), 0, o.g || 1]),
      p => p[6] * 1.3,
      tinta,
    );

    const ciuffo = new Geo();
    VERDE.croce(ciuffo, 3, 0.95, 0.62, 2, -0.05, [1, 1, 1], 0);
    pianta(
      ciuffo.build(),
      tanti([700, 2400, 4600][q] * erba, 0.7, 7),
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
