// Linea: Via Ferrovia Est, la ferrovia mai finita di Altofonte. Mensola tagliata nel fianco della
// collina: a destra il monte, a sinistra la valle.
// Dal vero: tracciato, gallerie, case, pendio, dove ci sono pini, spiazzo e casello alla partenza.
// Stimati: altezze, facciate, imbocchi, guardrail.
Object.assign(Drag.prototype, {
  m_linea(K) {
    this.basi(K);
    K.posti = n => this.postiL(K, n);
    K.clsAt = this.classi(LINEA);
    K.tela = () => this.telaPineta(K);
    K.zinco = K.sm({ color: '#aeb3b2', map: K.con, metalness: 0.5, roughness: 0.55 });
    K.mezza = K.T.hw;
    this.montagne(K, 'Linea');
    K.strutture('Linea', ['montagne', 'imbocco-galleria', 'cunetta']);
    // è bassa e quasi piatta: la sua ombra le farebbe delle righe addosso
    K.metti('cunetta', { cartella: 'Linea', ombra: 0 });
    this.imbocchiL(K);
    this.bordiL(K);
    this.autoL(K);
    this.verdeL(K);
  },

  // terra con aghi di pino e sassi: il colore lo dà ogni vertice
  telaPineta({ tex, noise, rnd, R }) {
    return tex(512, 512, (x, w, h) => {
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
  },

  // aghi secchi ammucchiati dove non passano le ruote
  telaAghi({ tex, rnd, R }) {
    return tex(256, 512, (x, w, h) => {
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
  },

  // --- montanti del guardrail, sassi rotolati dalla scarpata
  bordiL(K) {
    const { T, q, rnd, R } = K;
    const g0 = LINEA.gal[0];
    const tr = [
      [g0 + 6, -26],
      [21, 650],
    ];

    const P = tr.flatMap(([a, b]) =>
      Array.from({ length: Math.ceil((b - a) / 4) }, (_, i) => a + i * 4),
    );
    K.fila(
      'guardrail-montante',
      P.map(v => K.posto(v, -3.5, Math.PI)),
    );
    K.fila(
      'catarifrangente',
      P.filter((_, i) => i % 3 === 0).map(v => K.posto(v, -3.33, 0, 0.6)),
      { mat: { variabile1: new THREE.MeshBasicMaterial({ color: '#ffe2b0' }) }, ombra: 0 },
    );
    // sassi e roccia affiorante
    const Qt = new THREE.Quaternion();
    const V = new THREE.Vector3();
    const Z = new THREE.Vector3();
    K.fila(
      'sasso',
      Array.from({ length: [90, 220, 380][q] }, () => {
        let s;
        let d;

        do {
          s = R(-150, 725);
          d = rnd() < 0.8 ? T.mens(s, 1) + R(0.1, 3.4) : -T.mens(s, -1) - R(-0.4, 2.5);
        } while (s > -14 && s < 48);

        const p = T.at(s, d);
        const k = rnd() < 0.12 ? R(0.4, 0.85) : R(0.07, 0.3);
        return new THREE.Matrix4().compose(
          V.set(p.x, T.pendio(p.x, p.z, { s, d }) + k * 0.1, p.z),
          Qt.setFromEuler(new THREE.Euler(R(-0.4, 0.4), rnd() * 6.3, R(-0.4, 0.4))),
          Z.set(k * R(0.8, 1.5), k, k * R(0.8, 1.3)),
        );
      }),
      {
        colori: {
          roccia: () => C3(['#e8d6b8', '#cdb595', '#f5e6cc', '#c49c78'][(rnd() * 4) | 0]),
        },
      },
    );
  },

  // conci di pietra
  pietraK({ tex, noise, rnd, R }) {
    return tex(512, 512, (x, w, h) => {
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
  },

  // --- gallerie della ferrovia: dentro è buio. ombra: il velo scuro sulla strada, che si infittisce
  telaBuio({ tex }, ombra) {
    const t = ombra
      ? tex(128, 8, (x, w, h) => {
          const l = x.createLinearGradient(0, 0, w, 0);
          l.addColorStop(0, 'rgba(0,0,0,.25)');
          l.addColorStop(0.25, 'rgba(0,0,0,.86)');
          l.addColorStop(0.6, 'rgba(0,0,0,1)');
          x.fillStyle = l;
          x.fillRect(0, 0, w, h);
        })
      : tex(256, 32, (x, w, h) => {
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
    t.wrapS = THREE.ClampToEdgeWrapping;
    return t;
  },

  imbocchiL(K) {
    for (const [s, e] of [
      [LINEA.gal[1], 1],
      [LINEA.gal[0], -1],
    ]) {
      const p = K.T.at(s);
      const A = K.metti('imbocco-galleria', { cartella: 'Linea', ombra: 1 });
      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h - (e * Math.PI) / 2; // asse x del gruppo = traverso, z = verso chi arriva
    }
  },

  // --- le auto parcheggiate nello spiazzo della partenza
  autoL(K) {
    const { T } = K;

    for (const [s, d, colore, giro] of [
      [-12, -13.6, '#1c1f26', 0.08],
      [-8.4, -13.9, '#2a2f38', -0.05],
      [-1.9, -14, '#e9e9e6', 0.03],
      [1, -13.7, '#dfe0de', -0.04],
    ]) {
      const p = T.at(s, d);
      const vernice = new THREE.MeshStandardMaterial({
        color: colore,
        vertexColors: true,
        side: THREE.DoubleSide,
        metalness: 0.25,
        roughness: 0.38,
      });
      const m = K.metti('auto', { mat: { variabile1: vernice }, ombra: 1 });
      m.position.set(p.x, T.ground(p.x, p.z, { s, d }) + 0.02, p.z);
      m.rotation.y = -p.h - Math.PI / 2 + giro;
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

    pianta(
      'cespuglio',
      Array.from({ length: [170, 430, 720][q] }, () => lat(-160, 725, 0.5, 9)),
      () => R(0.35, 1.15),
      c => c.setHSL(R(0.12, 0.24), R(0.1, 0.28), R(0.58, 0.9)),
      0,
    );

    {
      const v = [];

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
        'macchia',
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

    pianta(
      'erba',
      Array.from({ length: [700, 2600, 5000][q] }, () => lat(-90, 728, -0.7, 5.5)),
      () => R(0.45, 1.25),
      c => c.setHSL(R(0.09, 0.17), R(0.1, 0.32), R(0.6, 0.96)),
      0,
    );
    // edera sugli imbocchi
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

    K.copie(
      'rampicante',
      S.map(([s, e, z]) => {
        const p = T.at(s - e * 0.78, z);
        const k = R(0.55, 1.25);
        return new THREE.Matrix4().compose(
          Po.set(p.x, p.y + (Math.abs(z) > 6 ? 6.4 : 7.75), p.z),
          Qt.setFromAxisAngle(_up, -p.h + (e * Math.PI) / 2),
          Sc.set(R(0.8, 1.5), k, 1),
        );
      }),
      mat,
      () => cc.setHSL(R(0.18, 0.27), R(0.08, 0.22), R(0.55, 0.9)),
    );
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
