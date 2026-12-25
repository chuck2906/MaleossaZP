// Linea: Via Ferrovia Est, la ferrovia mai finita di Altofonte. Mensola tagliata nel fianco della
// collina: a destra il monte, a sinistra la valle.
// Dal vero: tracciato, gallerie, case, pendio, dove ci sono pini, spiazzo e casello alla partenza.
// Stimati: altezze, facciate, imbocchi, guardrail.
Object.assign(Drag.prototype, {
  m_linea(K) {
    this.basi(K);
    K.posti = n => this.postiL(K, n);
    const [fx, fz] = LINEA.far;
    this.sfondo(K, LINEA.quota, fx, fz, (x, z) => {
      const f = Math.max(-560 - x, x - 1040, -550 - z, z - 545);
      return f < 0 ? 75 : f < 300 ? 25 : 0;
    });
    this.terrenoL(K);
    this.asfaltoL(K);
    this.bordiL(K);
    this.gallerieL(K);
    this.caseL(K);
    this.verdeL(K);
  },

  // --- terreno: strisce parallele alla strada fino a 60 m, poi una griglia (con curve così strette
  // le strisce si accavallerebbero)
  terrenoL(K) {
    const { T, g, mesh, tex, noise, La, rnd, R, s0, s1 } = K;
    const D = LINEA;
    const cb = atob(D.cls.b);

    const cls = (K.clsAt = (x, z) => {
      const i = Math.floor((x - D.cls.x) / D.cls.d);
      const j = Math.floor((z - D.cls.z) / D.cls.d);

      if (i < 0 || j < 0 || i >= D.cls.w || j >= D.cls.h) {
        return 1;
      }

      const k = j * D.cls.w + i;
      return (cb.charCodeAt(k >> 2) >> ((k & 3) * 2)) & 3;
    });

    const gt = tex(512, 512, (x, w, h) => {
      x.fillStyle = '#d8d2c6';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 9000, ['#fff', '#b3a488', '#93845f', '#e9dcc0', '#7c6a4a'], 5);

      // aghi di pino e sassi
      for (let i = 0; i < 7000; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const a = rnd() * 6.3;
        const l = R(4, 12);
        x.strokeStyle = ['#94724c', '#bb9a70', '#7a5f42', '#dcc6a0', '#958b68'][(rnd() * 5) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.lineWidth = R(0.6, 1.4);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
        x.stroke();
      }

      for (let i = 0; i < 160; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const r = R(1.5, 5);
        x.globalAlpha = 0.8;
        x.fillStyle = 'rgba(60,46,32,.6)';
        x.beginPath();
        x.ellipse(px + 1, py + 1.5, r * 1.2, r, 0, 0, 7);
        x.fill();
        x.fillStyle = ['#e4dccb', '#c9bca4', '#b7a58a'][(rnd() * 3) | 0];
        x.beginPath();
        x.ellipse(px, py, r * 1.1, r * 0.85, R(0, 3), 0, 7);
        x.fill();
      }

      x.globalAlpha = 1;
    });

    const C = ['#a29159', '#7b7c43', '#6b5835', '#a3957a'].map(C3);
    const lon = C3('#3f5228');
    const ros = C3('#b48d72');
    const ban = C3('#bcae94');
    const cc = new THREE.Color();
    const c2_ = new THREE.Color();
    const [g0, g1] = D.gal;

    // colore: dalla foto. Sotto i pini gli aghi secchi, da lontano il verde delle chiome; vicino
    // alla strada la terra rossa della scarpata
    const col = (x, z, q, y) => {
      const a = Math.abs(q.d);
      cc.set(0);

      for (const [u, v] of [
        [0, 0],
        [6, 0],
        [-6, 0],
        [0, 6],
        [0, -6],
      ]) {
        const k = cls(x + u, z + v);

        if (k === 2) {
          cc.add(c2_.copy(C[2]).lerp(lon, clamp((a - 40) / 35, 0, 1)));
        } else {
          cc.add(C[k]);
        }
      }

      cc.multiplyScalar(0.2 * (0.9 + rnd() * 0.2));
      const k = a - T.mens(q.s, q.d);

      if (T.gal(q.s) <= 0) {
        if (k < 0) {
          cc.lerp(ban, 0.75);
        } else if (k < (q.d > 0 ? 7 : 3.5)) {
          const n = T.pendio(x, z, q) - T.Y(q.s);
          cc.lerp(
            ros,
            q.d > 0
              ? clamp(0.55 + n / 4, 0.15, 0.85) * (1 - clamp((k - 3) / 4, 0, 1))
              : 0.45 * (1 - k / 3.5),
          );
        }
      }

      return cc;
    };

    const oR = [3.75, 4.05, 4.6, 5.3, 6.2, 7.4, 9, 11.5, 15, 19, 24, 30, 37, 46, 58];
    const oL = [4.5, 4.9, 5.6, 6.6, 8, 10, 13, 16.5, 20, 25, 31, 38, 47, 58];
    const LN = [...oL.map(v => -v).reverse(), -2.9, 2.9, ...oR];
    const w = LN.length;
    const ce = oL.length;
    const S = [];

    for (let v = s0; v <= s1; v += 4) {
      S.push(v);
    }

    for (const v of [g0 - 0.06, g0 + 0.06, g1 - 0.06, g1 + 0.06]) {
      S.push(v);
    }

    S.sort((a, b) => a - b);
    const p = [];
    const u = [];
    const c = [];
    const ix = [];

    const P4 = (x, y, z, k, al) => {
      p.push(x, y, z);
      u.push(x / 5, z / 5);
      c.push(k.r, k.g, k.b, al);
    };

    S.forEach((v, j) => {
      const gg = T.gal(v) > 0;
      LN.forEach((d, i) => {
        const P = T.at(v, d);
        const q = { s: v, d };
        const su = Math.abs(d) < 3.4;

        const y =
          gg && su
            ? P.y + 6.7
            : su
              ? P.y - 0.13
              : T.pendio(P.x, P.z, q) +
                (Math.abs(d) > 6 && Math.abs(d) < 50 ? (rnd() - 0.5) * 0.25 : 0);

        P4(P.x, y, P.z, col(P.x, P.z, q), 1);

        if (j < S.length - 1 && i < w - 1) {
          if (i >= ce - 1 && i <= ce + 1 && (!gg || T.gal(S[j + 1]) <= 0)) {
            return;
          }

          const a = j * w + i;
          ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
      });
    });
    const m1 = mesh(p, u, ix, La('#fff', { map: gt, vertexColors: true, side: THREE.DoubleSide }));
    m1.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    m1.renderOrder = 0.5;
    // griglia
    const X0 = -650;
    const Z0 = -640;
    const E = 15;
    const nx = 119;
    const nz = 86;
    const p2 = [];
    const u2 = [];
    const c2 = [];
    const io = [];
    const ia = [];
    const Q = [];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const x = X0 + i * E;
        const z = Z0 + j * E;
        const q = T.loc(x, z);
        const a = Math.abs(q.d);
        const de = q.s > s0 + 4 && q.s < s1 - 4;
        Q.push(de && a < 44);
        const k = col(x, z, q);
        const bo = Math.min(i, nx - 1 - i, j, nz - 1 - j);
        const al = clamp(bo / 9, 0, 1);
        p2.push(x, T.pendio(x, z, q) - (de && a < 62 ? 1.4 * clamp((62 - a) / 8, 0, 1) : 0), z);
        u2.push(x / 5, z / 5);
        c2.push(k.r, k.g, k.b, al);

        if (i < nx - 1 && j < nz - 1) {
          (bo >= 9 && nx - 2 - i >= 9 && nz - 2 - j >= 9 ? io : ia).push([j * nx + i]);
        }
      }
    }

    const qd = L =>
      L.flatMap(([a]) =>
        Q[a] && Q[a + 1] && Q[a + nx] && Q[a + nx + 1]
          ? []
          : [a, a + nx, a + 1, a + 1, a + nx, a + nx + 1],
      );

    const m2 = mesh(
      p2,
      u2,
      qd(ia),
      La('#fff', { map: gt, vertexColors: true, transparent: true, side: THREE.DoubleSide }),
    );

    m2.renderOrder = -1;
    const G = m2.geometry;
    G.setAttribute('color', new THREE.Float32BufferAttribute(c2, 4));
    const A = G.index;
    G.setIndex([...qd(io), ...qd(ia)]);
    G.computeVertexNormals();
    const O = G.clone();
    G.setIndex(A);
    O.setIndex(qd(io));
    const o = new THREE.Mesh(O, m1.material);
    o.receiveShadow = true;
    o.renderOrder = 0.5;
    g.add(o);
    // le altre strade che si vedono: provinciale sotto, corso sopra
    // gli sterrati che sbucano sulla strada si fermano al bordo della mensola
    const gr = La('#8f8b82', { map: K.con, side: THREE.DoubleSide });
    const vie = [];

    for (const L of D.strade) {
      let k = [];

      for (let i = 0; i < L.length; i++) {
        const l = T.loc(L[i][0], L[i][1]);
        const n = L[i + 1] && T.loc((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2);

        const li = l =>
          Math.abs(l.d) > T.mens(l.s, l.d) + 9 || T.gal(l.s) > 12 || l.s < s0 || l.s > s1;

        if (li(l)) {
          k.push(L[i]);
        }

        if (!li(l) || (n && !li(n))) {
          if (k.length > 1) {
            vie.push(k);
          }

          k = [];
        }
      }

      if (k.length > 1) {
        vie.push(k);
      }
    }

    for (const L of vie) {
      K.road(
        L,
        L.length > 14 ? 6 : 4.2,
        c =>
          Math.max(
            ...[-2.4, 0, 2.4].map(k =>
              T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
            ),
          ) + 0.25,
        gr,
      );
    }
  },

  // --- asfalto vecchio di una strada secondaria: rappezzi, crepe, aghi di pino ai bordi, righe
  // bianche solo ai lati
  asfaltoL(K) {
    const { T, g, q, tex, rnd, R, s0, s1 } = K;
    const hw = T.hw;
    const uv = (l, d) => [(d + hw + 0.1) / (2 * hw + 0.2), l / 24];
    const mat = this.matAsfalto(K, hw);
    const [g0, g1] = LINEA.gal;
    const F = K.fr(s0, s1);
    mat.color.set('#e9e4dc');
    new Nastro()
      .add(
        F,
        [
          [-hw, 0],
          [hw, 0],
        ],
        { uv },
      )
      .mesh(mat, g).renderOrder = 0.4;
    const br = new Nastro();

    for (const e of [-1, 1]) {
      br.add(
        K.fr(g0, g1),
        [
          [e * (hw - 0.05), -0.012],
          [e * (hw + 0.75), -0.07],
        ],
        { k: 3 },
      );
    }

    br.add(
      K.fr(g0, g1),
      [
        [-hw - 0.75, -0.07],
        [-hw - 1.6, -0.12],
      ],
      { k: 3 },
    );
    br.mesh(K.La('#a8906c', { side: THREE.DoubleSide, map: K.con }), g);
    const { stendi, posa } = this.gomme(K);

    for (let i = 0; i < 34; i++) {
      const a = R(-30, 680);
      const k = (rnd() * 4) | 0;
      const w = R(0.8, 2);
      const d = (rnd() < 0.5 ? -1 : 1) * R(0.6, 1.9);
      const L = R(2, 9);
      stendi(
        a,
        a + L,
        d,
        d,
        w,
        [
          (k & 1) * 0.25 + 0.012,
          (k & 1) * 0.25 + 0.238,
          1 - (k >> 1) * 0.5 - 0.488,
          1 - (k >> 1) * 0.5 - 0.012,
        ],
        0.004,
      );
    }

    for (let i = 0; i < 26; i++) {
      const l = rnd() < 0.5 ? -T.cor : T.cor;
      const k = (rnd() * 4) | 0;
      const a = R(-1.4, 2.2);
      const d = l + R(-0.4, 0.4);
      const L = R(6, 30);
      stendi(
        a,
        a + L,
        d,
        d + R(-0.15, 0.15),
        R(0.11, 0.17),
        [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, 1, 0],
        0.007,
      );
    }

    for (let i = 0; i < 7; i++) {
      const a = R(60, 600);
      const d = R(-1, 1);
      const L = R(8, 24);
      const k = (rnd() * 4) | 0;
      const z = R(-0.3, 0.3);

      for (const e of [-0.7, 0.7]) {
        stendi(
          a,
          a + L,
          d + e,
          d + e + z,
          0.17,
          [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, rnd() < 0.5 ? 1 : 0, 0.02],
          0.006,
        );
      }
    }

    posa();

    // aghi secchi ammucchiati dove non passano le ruote
    const at = tex(256, 512, (x, w, h) => {
      x.clearRect(0, 0, w, h);

      for (let i = 0; i < 5200; i++) {
        const f = Math.pow(rnd(), 2.1);
        const px = f * w;
        const py = rnd() * h;
        const a = rnd() * 6.3;
        const l = R(5, 13);
        x.strokeStyle = ['#8c5f34', '#b5834c', '#6d4826', '#c79a63'][(rnd() * 4) | 0];
        x.globalAlpha = R(0.35, 0.85) * (1 - f);
        x.lineWidth = R(0.8, 1.7);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
        x.stroke();
      }

      x.globalAlpha = 1;
    });

    const dc = o =>
      new THREE.MeshLambertMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
        ...o,
      });

    const ag = new Nastro();

    for (const e of [-1, 1]) {
      for (const [a, b] of e < 0
        ? [
            [g0, -24],
            [18, 650],
          ]
        : [
            [g0, -6],
            [16, g1],
          ]) {
        ag.add(
          K.fr(a, b),
          [
            [e * (hw + 0.35), 0.006],
            [e * (hw - 1), 0.006],
          ],
          { uv: (l, d) => [(hw + 0.35 - Math.abs(d)) / 1.35, l / 2.7 + (e > 0 ? 0.4 : 0)] },
        );
      }
    }

    ag.mesh(dc({ map: at }), g).renderOrder = 0.6;
    // righe ai bordi (vere, si vedono nella foto) e tratteggio di vernice in mezzo, dato per la
    // gara
    const vt = this.vernice(K);
    const ln = new Nastro();

    for (const d of [-2.46, 2.34]) {
      ln.add(
        F,
        [
          [d, 0.011],
          [d + 0.12, 0.011],
        ],
        { uv: (l, x) => [(x - d) / 0.12, l / 5] },
      );
    }

    for (let v = 2; v < this.dist; v += 6) {
      ln.add(
        K.fr(v, v + 2),
        [
          [-0.04, 0.011],
          [0.04, 0.011],
        ],
        { uv: (l, x) => [x * 12 + 0.5, l / 5] },
      );
    }

    ln.mesh(dc({ map: vt, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), g).renderOrder = 1;
  },

  // --- cunetta di cemento a monte, guardrail a valle, sassi rotolati dalla scarpata
  bordiL(K) {
    const { T, g, q, rnd, R } = K;
    const [g0, g1] = LINEA.gal;
    const N = new Nastro();

    for (const [a, b] of [
      [g0, -12],
      [17, g1],
    ]) {
      N.add(
        K.fr(a, b),
        [
          [3, -0.004],
          [3.28, -0.08],
          [3.58, -0.01],
          [3.6, 0.1],
          [3.78, 0.1],
          [3.8, -0.1],
        ],
        { k: 3 },
      );
    }

    N.mesh(K.cls, g);

    const zn = new THREE.MeshStandardMaterial({
      color: '#aeb3b2',
      map: K.con,
      metalness: 0.5,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });

    K.zinco = zn;
    const ra = new Nastro();

    const on = [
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
    ].map(([d, y]) => [-(3.42 + d), y]);

    const tr = [
      [g0 + 6, -26],
      [21, 650],
    ];

    for (const [a, b] of tr) {
      ra.add(K.fr(a, b), on, { duro: 0, uv: (l, d, v) => [l / 4, v / 0.5] });
    }

    ra.mesh(zn, g, 1, q > 0);
    const G = new Geo();
    G.add(box(0.055, 0.98, 0.1), '#b9bcba', M(0, 0.28, 0));
    G.add(box(0.1, 0.2, 0.1), '#a4a9a9', M(0, 0.6, -0.07));
    const P = [];

    for (const [a, b] of tr) {
      for (let v = a; v < b; v += 4) {
        P.push(v);
      }
    }

    const im = new THREE.InstancedMesh(
      G.build(),
      new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.6 }),
      P.length,
    );

    const m = new THREE.Matrix4();
    P.forEach((v, i) => {
      const p = T.at(v, -3.5);
      m.makeRotationY(-p.h + Math.PI).setPosition(p.x, p.y, p.z);
      im.setMatrixAt(i, m);
    });
    im.frustumCulled = false;
    im.castShadow = q > 0;
    g.add(im);

    const ca = new THREE.InstancedMesh(
      box(0.02, 0.1, 0.09),
      new THREE.MeshBasicMaterial({ color: '#ffe2b0' }),
      Math.ceil(P.length / 3),
    );

    for (let i = 0; i < ca.count; i++) {
      const p = T.at(P[i * 3], -3.33);
      m.makeRotationY(-p.h).setPosition(p.x, p.y + 0.6, p.z);
      ca.setMatrixAt(i, m);
    }

    ca.frustumCulled = false;
    g.add(ca);
    // sassi e roccia affiorante
    const ro = new THREE.IcosahedronGeometry(1, 1);
    const A = ro.attributes.position;
    const rr = mulberry(9);
    const seen = {};

    for (let i = 0; i < A.count; i++) {
      const k = [A.getX(i), A.getY(i), A.getZ(i)].map(v => v.toFixed(2)).join();
      const f = (seen[k] ||= 0.72 + rr() * 0.5);
      A.setXYZ(i, A.getX(i) * f, A.getY(i) * f * 0.75, A.getZ(i) * f);
    }

    ro.computeVertexNormals();
    const n = [90, 220, 380][q];
    const ir = new THREE.InstancedMesh(ro, K.La('#fff', { flatShading: true }), n);
    const Qt = new THREE.Quaternion();
    const V = new THREE.Vector3();
    const Z = new THREE.Vector3();
    const c = new THREE.Color();

    for (let i = 0; i < n; i++) {
      let s;
      let d;

      do {
        s = R(-150, 725);
        d = rnd() < 0.8 ? T.mens(s, 1) + R(0.1, 3.4) : -T.mens(s, -1) - R(-0.4, 2.5);
      } while (s > -14 && s < 48);

      const p = T.at(s, d);
      const k = rnd() < 0.12 ? R(0.4, 0.85) : R(0.07, 0.3);
      m.compose(
        V.set(p.x, T.pendio(p.x, p.z, { s, d }) + k * 0.1, p.z),
        Qt.setFromEuler(new THREE.Euler(R(-0.4, 0.4), rnd() * 6.3, R(-0.4, 0.4))),
        Z.set(k * R(0.8, 1.5), k, k * R(0.8, 1.3)),
      );
      ir.setMatrixAt(i, m);
      ir.setColorAt(i, c.set(['#b9a78c', '#a58f73', '#c9b9a0', '#9c7a5c'][(rnd() * 4) | 0]));
    }

    ir.castShadow = q > 0;
    ir.receiveShadow = true;
    ir.frustumCulled = false;
    g.add(ir);
  },

  // --- gallerie della ferrovia: imbocco in pietra con arco a tutto sesto, dentro è buio
  gallerieL(K) {
    const { T, g, q, tex, noise, rnd, R } = K;
    const Ra = 2.95;
    const y0 = 2.35;

    const pie = tex(512, 512, (x, w, h) => {
      x.fillStyle = '#8f836f';
      x.fillRect(0, 0, w, h);

      for (let r = 0; r < 8; r++) {
        let a = -R(0, 60);

        while (a < w) {
          const l = R(52, 104);
          const v = R(-16, 18);
          x.fillStyle = `rgb(${(176 + v) | 0},${(163 + v) | 0},${(140 + v) | 0})`;
          x.fillRect(a + 2, r * 64 + 2, l - 4, 60);
          x.fillStyle = 'rgba(255,246,224,.2)';
          x.fillRect(a + 2, r * 64 + 2, l - 4, 5);
          x.fillStyle = 'rgba(50,40,28,.25)';
          x.fillRect(a + 2, r * 64 + 56, l - 4, 6);
          a += l;
        }
      }

      noise(x, w, h, 6000, ['#6d614e', '#d9ceb6', '#8a7c66'], 5);

      for (let i = 0; i < 40; i++) {
        const px = rnd() * w;
        const l = x.createLinearGradient(0, 0, 0, h * 0.7);
        l.addColorStop(0, 'rgba(48,46,34,.28)');
        l.addColorStop(1, 'rgba(48,46,34,0)');
        x.fillStyle = l;
        x.fillRect(px, 0, R(3, 16), h * 0.7);
      }
    });

    const ma = K.La('#fff', { map: pie, side: THREE.DoubleSide });
    const ar = K.La('#e2d5bb', { map: K.con, side: THREE.DoubleSide });

    const arco = (o, r) => {
      o.moveTo(-r, -0.6);
      o.lineTo(-r, y0);
      o.absarc(0, y0, r, Math.PI, 0, true);
      o.lineTo(r, -0.6);
    };

    const bu = tex(256, 32, (x, w, h) => {
      const l = x.createLinearGradient(0, 0, w, 0);
      l.addColorStop(0, '#77705f');
      l.addColorStop(0.12, '#4a453b');
      l.addColorStop(0.4, '#17150f');
      l.addColorStop(0.75, '#040403');
      l.addColorStop(1, '#000');
      x.fillStyle = l;
      x.fillRect(0, 0, w, h);
      x.globalAlpha = 0.5;

      for (let i = 0; i < 14; i++) {
        x.fillStyle = 'rgba(0,0,0,.35)';
        x.fillRect(i * 8, 0, 1, h);
      }
    });

    bu.wrapS = THREE.ClampToEdgeWrapping;

    for (const [s, e] of [
      [LINEA.gal[1], 1],
      [LINEA.gal[0], -1],
    ]) {
      const p = T.at(s);
      const A = new THREE.Group();
      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h - (e * Math.PI) / 2;
      g.add(A); // asse x del gruppo = traverso, z = verso chi arriva
      const W = 8.5;
      const H = 7.7;
      const sh = new THREE.Shape();
      sh.moveTo(-W, -0.6);
      sh.lineTo(-Ra, -0.6);
      sh.lineTo(-Ra, y0);
      sh.absarc(0, y0, Ra, Math.PI, 0, true);
      sh.lineTo(Ra, -0.6);
      sh.lineTo(W, -0.6);
      sh.lineTo(W, H - 2);
      sh.lineTo(W - 2.2, H);
      sh.lineTo(-W + 2.2, H);
      sh.lineTo(-W, H - 2);

      const G = new THREE.ExtrudeGeometry(sh, {
        depth: 0.9,
        bevelEnabled: false,
        curveSegments: q ? 20 : 10,
      });

      const U = G.attributes.uv;

      for (let i = 0; i < U.count; i++) {
        U.setXY(i, U.getX(i) / 4, U.getY(i) / 4);
      }

      const mu = new THREE.Mesh(G, ma);
      mu.position.z = -0.3;
      const an = new THREE.Shape();
      arco(an, Ra + 0.62);
      an.lineTo(Ra, -0.6);
      an.lineTo(Ra, y0);
      an.absarc(0, y0, Ra, 0, Math.PI, false);
      an.lineTo(-Ra, -0.6);

      const ri = new THREE.Mesh(
        new THREE.ExtrudeGeometry(an, {
          depth: 0.16,
          bevelEnabled: false,
          curveSegments: q ? 20 : 10,
        }),
        ar,
      );

      ri.position.z = 0.6;
      const cg = new THREE.Mesh(boxT(W * 2 - 4, 0.34, 1.3), ar);
      cg.position.set(0, H + 0.1, 0.15);
      const ch = new THREE.Mesh(boxT(0.62, 1, 0.34), ar);
      ch.position.set(0, y0 + Ra + 0.36, 0.72);

      for (const o of [mu, ri, cg, ch]) {
        o.castShadow = o.receiveShadow = true;
        A.add(o);
      }

      const F = K.fr(...(e > 0 ? [s - 0.2, T.N * 5 - 5 - T.A] : [-T.A, s + 0.2]), 4);
      const pr = [];

      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (1 - i / 12);
        pr.push([Math.cos(a) * Ra, y0 + Math.sin(a) * Ra]);
      }

      const pf = [[-Ra, -0.2], ...pr, [Ra, -0.2]];
      const uvb = l => [clamp(Math.abs(l - s) / 46, 0, 1), 0.5];
      new Nastro()
        .add(F, pf, { duro: 0, uv: uvb })
        .mesh(new THREE.MeshBasicMaterial({ map: bu, side: THREE.DoubleSide, fog: false }), g, 0);

      const bt = tex(128, 8, (x, w, h) => {
        const l = x.createLinearGradient(0, 0, w, 0);
        l.addColorStop(0, 'rgba(0,0,0,.25)');
        l.addColorStop(0.25, 'rgba(0,0,0,.86)');
        l.addColorStop(0.6, 'rgba(0,0,0,1)');
        x.fillStyle = l;
        x.fillRect(0, 0, w, h);
      });

      bt.wrapS = THREE.ClampToEdgeWrapping;
      new Nastro()
        .add(
          F,
          [
            [-Ra, 0.03],
            [Ra, 0.03],
          ],
          { uv: uvb },
        )
        .mesh(
          new THREE.MeshBasicMaterial({
            map: bt,
            transparent: true,
            side: THREE.DoubleSide,
            fog: false,
          }),
          g,
          0,
        ).renderOrder = 2;
    }
  },

  // --- case dalla mappa, il casello accanto alla partenza e le auto parcheggiate nello spiazzo
  caseL(K) {
    const { T, g, q, rnd, R, La } = K;
    const D = LINEA;
    const H = [];

    for (let i = 0; i < D.case.length; i += 5) {
      const [x, z, l, w, a] = D.case.slice(i, i + 5);
      H.push([x, z, l, w, -a / 100, T.loc(x, z)]);
    }

    const pu = (s, d, l, w, h, pi) => {
      const p = T.at(s, d);
      H.push([p.x, p.z, l / 0.96, w / 0.96, -p.h, { s, d }, h, pi]);
    };

    pu(6, 9.4, 13.4, 10.6, 4.3, '#c98468');
    pu(32, 18.6, 15, 8, 3, '#e9e6df');
    this.caseSu(K, H);

    // auto: profilo estruso, vetri scuri, ruote
    const pro = (P, l, c, o) => {
      const s = new THREE.Shape();
      P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));

      const G = new THREE.ExtrudeGeometry(s, {
        depth: l,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.06,
        bevelSegments: q ? 2 : 1,
      });

      G.translate(0, 0, -l / 2);
      return [G, c, o];
    };

    const auto = c => {
      const G = new Geo();

      for (const [o, k] of [
        pro(
          [
            [-1.95, 0.3],
            [-2, 0.62],
            [-1.9, 0.92],
            [-1.75, 0.98],
            [1, 0.9],
            [1.75, 0.74],
            [1.98, 0.55],
            [1.95, 0.3],
          ],
          1.56,
          c,
        ),
        pro(
          [
            [-1.7, 0.95],
            [-1.45, 1.36],
            [-1.1, 1.45],
            [0.1, 1.43],
            [0.5, 1.3],
            [1.08, 0.92],
          ],
          1.3,
          c,
        ),
        pro(
          [
            [-1.55, 0.98],
            [-1.36, 1.3],
            [0.42, 1.27],
            [0.92, 0.96],
          ],
          1.44,
          '#161b20',
        ),
      ]) {
        G.add(o, k);
      }

      G.add(box(0.1, 0.36, 1.18), '#161b20', M(0.83, 1.12, 0, 0, 0, 0.93));
      G.add(box(0.1, 0.3, 1.1), '#161b20', M(-1.6, 1.16, 0, 0, 0, -0.56));

      for (const x of [-1.25, 1.22]) {
        for (const z of [-0.74, 0.74]) {
          G.add(cyl(0.31, 0.31, 0.2, q ? 16 : 10), '#15161a', M(x, 0.31, z, Math.PI / 2));
          G.add(cyl(0.18, 0.18, 0.22, 8), '#a9adb0', M(x, 0.31, z, Math.PI / 2));
        }
      }

      for (const z of [-0.6, 0.6]) {
        G.add(box(0.06, 0.13, 0.32), '#f3f1e6', M(1.96, 0.66, z));
        G.add(box(0.06, 0.14, 0.26), '#a5181a', M(-1.98, 0.7, z));
      }

      G.add(box(0.05, 0.12, 0.42), '#f2f2ee', M(1.99, 0.42, 0));
      return G.build();
    };

    const vm = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.25,
      roughness: 0.38,
    });

    for (const [s, d, c, r] of [
      [-12, -13.6, '#1c1f26', 0.08],
      [-8.4, -13.9, '#2a2f38', -0.05],
      [-1.9, -14, '#e9e9e6', 0.03],
      [1, -13.7, '#dfe0de', -0.04],
    ]) {
      const p = T.at(s, d);
      const m = new THREE.Mesh(auto(c), vm);
      m.position.set(p.x, T.ground(p.x, p.z, { s, d }) + 0.02, p.z);
      m.rotation.y = -p.h - Math.PI / 2 + r;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
  },

  // --- la pineta: file di pini dove stanno nella foto, chiome sopra la strada dal lato del monte
  verdeL(K) {
    const { T, g, q, rnd, R } = K;
    const D = LINEA;
    const Cn = D.cls.d;
    const mat = VERDE.materiale(q);
    const mal = LUCE2 ? VERDE.leggero(q, mat.map, this.def, this.sunV) : mat;
    const cls = K.clsAt;
    const cap = [850, 1900, 3200][q];
    const F = [];
    const [g0, g1] = D.gal;
    this.boschi = [];

    const str = D.strade.flatMap(S =>
      S.slice(1).flatMap((b, i) => {
        const a = S[i];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
        return Array.from({ length: n }, (_, k) => [
          lerp(a[0], b[0], k / n),
          lerp(a[1], b[1], k / n),
        ]);
      }),
    );

    const ca = [];

    for (let i = 0; i < D.case.length; i += 5) {
      ca.push([D.case[i], D.case[i + 1], D.case[i + 2] * 0.6 + 2]);
    }

    // spazi liberi: spiazzo, casello, sterrato in fondo, davanti agli imbocchi
    const libera = (x, z, l, m = 0) => {
      const a = Math.abs(l.d);
      const e = l.d < 0 ? -1 : 1;
      const gg = T.gal(l.s);

      if (gg > 0 ? (gg < 5 && a < 11) || gg < 0 : a < (e > 0 ? 5.4 : 6) - m) {
        return false;
      }

      if (gg <= 0 && a < T.mens(l.s, l.d) + (e > 0 ? 1.4 : 1.2) - m) {
        return false;
      }

      if (l.s > -14 && l.s < 44 && l.d > 0 && l.d < 27) {
        return false;
      }

      if ((l.s > g1 - 9 && l.s <= g1 && a < 9) || (l.s < g0 + 9 && l.s >= g0 && a < 9)) {
        return false;
      }

      return (
        !str.some(r => Math.abs(r[0] - x) < 5 && Math.abs(r[1] - z) < 5) &&
        !ca.some(r => Math.abs(r[0] - x) < r[2] && Math.abs(r[1] - z) < r[2])
      );
    };

    for (let j = 0; j < D.cls.h; j++) {
      for (let i = 0; i < D.cls.w; i++) {
        const x0 = D.cls.x + i * Cn;
        const z0 = D.cls.z + j * Cn;
        const c = cls(x0 + 6, z0 + 6);

        if (c === 3) {
          continue;
        }

        const w = T.loc(x0 + 6, z0 + 6);
        const aw = Math.abs(w.d);

        if (aw > 400 || w.s < -300) {
          continue;
        }

        const vi = aw < 80 && w.s > -140 && w.s < 800;

        const n =
          c === 2
            ? vi
              ? 6
              : aw < 130
                ? 4
                : 2
            : c === 1
              ? vi
                ? 2
                : 1
              : rnd() < (vi ? 0.7 : 0.25)
                ? 1
                : 0;

        for (let k = 0; k < n; k++) {
          // pini della forestale: sesto regolare, appena mosso
          const x = x0 + (c === 2 && vi ? (((k % 2) + 0.5) * Cn) / 2 + R(-1.7, 1.7) : rnd() * Cn);
          const z = z0 + (c === 2 && vi ? (((k >> 1) + 0.5) * Cn) / 3 + R(-1.3, 1.3) : rnd() * Cn);
          const l = T.loc(x, z);
          const d = Math.abs(l.d);

          if (!libera(x, z, l)) {
            continue;
          }

          F.push([x, z, d + (l.s < -90 ? 45 : 0) + (l.s > 900 ? 100 : 0), c, l, d]);
        }
      }
    }

    // la foto mostra le chiome fin sopra la carreggiata: una fila in più lungo i bordi
    for (const [e, a, b, pa] of [
      [1, -190, -14, 5.5],
      [1, 46, 652, 5],
      [-1, 20, 640, 8.5],
    ]) {
      for (let s = a; s < b; s += R(pa * 0.7, pa * 1.4)) {
        const d = e * (e > 0 ? R(5.7, 7.6) : R(6.3, 8.6));
        const p = T.at(s, d);

        if (cls(p.x, p.z) === 2) {
          F.push([p.x, p.z, Math.abs(d) - 3, 2, { s, d }, Math.abs(d)]);
        }
      }
    }

    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, cap);
    const P_ = this.piante(K, mat, mal);
    const { pianta, m, cc, Qt, Po, Sc } = P_;

    const tono = (c, p) =>
      p[3] === 2
        ? c.setHSL(0.22 + rnd() * 0.09, 0.12 + rnd() * 0.16, 0.6 + rnd() * 0.26)
        : c.setHSL(0.15 + rnd() * 0.1, 0.08 + rnd() * 0.14, 0.7 + rnd() * 0.2);

    P_.fette(
      F,
      p => p[3] === 2 && (((p[0] * 7.3) % 1) + 1) % 1 > 0.05,
      O =>
        O
          ? p => (p[3] === 2 ? R(0.9, 1.5) : R(0.45, 1))
          : p => (p[3] === 2 ? R(1.02, 1.62) : R(0.6, 1)),
      tono,
    );

    const lat = (a, b, d0, d1) => {
      let v;
      let d;

      for (let i = 0; i < 30; i++) {
        v = R(a, b);
        const e = rnd() < 0.55 ? 1 : -1;
        d = e * (T.mens(v, e) + d0 + (d1 - d0) * rnd() ** 1.7);

        if (T.gal(v) > 0 || (v > -12 && v < 46 && d > 0) || (v > g1 - 7 && Math.abs(d) < 9)) {
          continue;
        }

        break;
      }

      const p = T.at(v, d);
      return [p.x, p.z, 0, 0, { s: v, d }];
    };

    const ce = new Geo();
    VERDE.croce(ce, 6, 1.7, 1.25, 3, -0.08, [1, 1, 1], 0.4);
    pianta(
      ce.build(),
      Array.from({ length: [170, 430, 720][q] }, () => lat(-160, 725, 0.5, 9)),
      () => R(0.35, 1.15),
      c => c.setHSL(R(0.12, 0.24), R(0.1, 0.28), R(0.58, 0.9)),
      0,
    );

    {
      const mc = new Geo();
      const v = [];
      VERDE.croce(mc, 6, 3.4, 2.1, 2, -0.2, [1, 1, 1], 0.5);

      for (let i = 0; i < [300, 650, 1000][q]; i++) {
        const s = R(-150, 820);
        const d = (rnd() < 0.5 ? -1 : 1) * R(8, 48);
        const p = T.at(s, d);
        const u = { s, d };

        if (cls(p.x, p.z) === 3 || !libera(p.x, p.z, u)) {
          continue;
        }

        v.push([p.x, p.z, 0, 0, u]);
      }

      const im = pianta(
        mc.build(),
        v,
        () => R(0.4, 1.05),
        c => c.setHSL(R(0.14, 0.27), R(0.1, 0.28), R(0.4, 0.78)),
        0,
        mal,
      );

      if (im) {
        im.receiveShadow = false;
      }
    }

    const er = new Geo();
    VERDE.croce(er, 3, 0.95, 0.62, 2, -0.05, [1, 1, 1], 0);
    pianta(
      er.build(),
      Array.from({ length: [700, 2600, 5000][q] }, () => lat(-90, 728, -0.7, 5.5)),
      () => R(0.45, 1.25),
      c => c.setHSL(R(0.09, 0.17), R(0.1, 0.32), R(0.6, 0.96)),
      0,
    );
    // edera sugli imbocchi
    const ri = new Geo();
    const [u, v, w, h] = VERDE.uv(7);

    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      ri.p.push(i * 0.9, -1.9 * (1 - j) + 0.22, 0.12 * (1 - j));
      ri.n.push(0, 0.45, 0.9);
      ri.u.push(u + w * (0.02 + (0.45 * (i + 1)) / 2), v + h * j);
      ri.c.push(...[1, 1, 1].map(x => x * (0.72 + 0.3 * j)));
    }

    const S = [];

    for (const [s, e] of [
      [g1, 1],
      [g0, -1],
    ]) {
      for (let z = -7; z < 7.2; z += R(0.5, 1.1)) {
        if (rnd() < 0.8) {
          S.push([s, e, z]);
        }
      }
    }

    const im = new THREE.InstancedMesh(ri.build(), mat, S.length);
    S.forEach(([s, e, z], i) => {
      const p = T.at(s - e * 0.78, z);
      const k = R(0.55, 1.25);
      m.compose(
        Po.set(p.x, p.y + (Math.abs(z) > 6 ? 6.4 : 7.75), p.z),
        Qt.setFromAxisAngle(_up, -p.h - (e * Math.PI) / 2),
        Sc.set(R(0.8, 1.5), k, 1),
      );
      im.setMatrixAt(i, m);
      im.setColorAt(i, cc.setHSL(R(0.18, 0.27), R(0.08, 0.22), R(0.55, 0.9)));
    });
    im.frustumCulled = false;
    g.add(im);
  },

  // pubblico: fitto nello spiazzo della partenza, sulla scarpata e dietro il guardrail
  postiL(K, n) {
    const { T, rnd, R } = K;
    const P = [];

    for (let i = 0; P.length < n && i < n * 8; i++) {
      const r = rnd();
      let v;
      let d;

      if (r < 0.34) {
        v = R(-15, 13);
        d = -R(5, 11.4);
      } else if (r < 0.6) {
        v = R(20, 62);
        d = rnd() < 0.45 ? -R(3.85, 4.4) : R(4.6, 7.4);
      } else {
        v = Math.min(this.dist + R(-40, 20), 706);
        d = rnd() < 0.4 ? -R(3.85, 4.4) : R(4.5, 7.2);
      }

      if (d > 0 && v > -14 && v < 46) {
        continue;
      }

      const p = T.at(v, d);
      P.push([
        p.x,
        T.ground(p.x, p.z, { s: v, d }) - 0.02,
        p.z,
        -p.h + (d > 0 ? Math.PI : 0) + R(-0.6, 0.6),
      ]);
    }

    return P;
  },
});
