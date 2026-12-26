// Livree degli scooter e pilota. Le forme degli scooter stanno nei file 3D di parts/: qui restano le
// misure che servono a disegnare le texture e a mettere in sella il pilota.
// Misure in metri: x dal perno posteriore in avanti, y da terra. R: raggio delle ruote.
// Scudi: [y, x al centro, x al bordo, mezza larghezza].
// pil: spostamento del pilota (anca x e y), manopola [x,y,z], piede [x,y,z]
const MAXI = {
  sh300: {
    wb: 1.438,
    R: [0.28, 0.294],
    fx: 0,
    marca: 'HONDA',
    pil: { h: [0.4, 0.9], g: [0.94, 1.045, 0.3], f: [0.86, 0.36, 0.15] },
    sh: [
      [0.15, 1.14, 1.02, 0.1],
      [0.2, 1.165, 1.02, 0.135],
      [0.3, 1.18, 1.03, 0.17],
      [0.4, 1.2, 1.035, 0.19],
      [0.5, 1.235, 1.045, 0.2],
      [0.6, 1.3, 1.055, 0.206],
      [0.68, 1.365, 1.06, 0.21],
      [0.74, 1.385, 1.065, 0.2],
      [0.8, 1.335, 1.06, 0.18],
      [0.88, 1.25, 1.06, 0.14],
      [0.95, 1.15, 1.07, 0.085],
    ],
  },
  tmax500: {
    wb: 1.575,
    R: [0.262, 0.283],
    fx: 0,
    marca: 'YAMAHA',
    pil: { h: [0.45, 0.92], g: [1.02, 1.07, 0.33], f: [0.98, 0.42, 0.2] },
    sh: [
      [0.2, 1.24, 1.12, 0.1],
      [0.3, 1.29, 1.14, 0.18],
      [0.42, 1.33, 1.16, 0.215],
      [0.54, 1.42, 1.18, 0.235],
      [0.64, 1.52, 1.2, 0.245],
      [0.72, 1.585, 1.21, 0.248],
      [0.8, 1.585, 1.2, 0.245],
      [0.88, 1.53, 1.17, 0.235],
      [0.95, 1.46, 1.14, 0.215],
      [1.01, 1.37, 1.13, 0.18],
      [1.06, 1.27, 1.14, 0.12],
    ],
  },
  tmax560: {
    wb: 1.575,
    R: [0.274, 0.286],
    fx: 0,
    marca: 'YAMAHA',
    pil: { h: [0.47, 0.93], g: [1.02, 1.06, 0.34], f: [0.93, 0.494, 0.198] },
    sh: [
      [0.21, 1.25, 1.14, 0.1],
      [0.3, 1.285, 1.15, 0.17],
      [0.42, 1.31, 1.17, 0.205],
      [0.52, 1.36, 1.19, 0.22],
      [0.61, 1.45, 1.2, 0.225],
      [0.69, 1.555, 1.21, 0.228],
      [0.75, 1.605, 1.2, 0.23],
      [0.8, 1.615, 1.18, 0.232],
      [0.88, 1.57, 1.15, 0.228],
      [0.95, 1.5, 1.12, 0.215],
      [1, 1.43, 1.11, 0.195],
      [1.05, 1.33, 1.12, 0.155],
      [1.085, 1.23, 1.14, 0.09],
    ],
  },
};

const LATO = [-0.3, 1.75, 0, 1.12]; // porzione di fiancata coperta dalla texture: x0, x1, y0, y1

// Livrea dei maxi: fiancate disegnate in metri sulla vista laterale, muso in piano
function atlasMaxi(look, size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const [c1, c2, c3] = look.c;
  const K = size / 1024;
  const mo = look.f;
  const O = MAXI[mo];
  const sh = mo === 'sh300';
  const m5 = mo === 'tmax560';
  const ner = '#1c1e21';
  x.scale(K, K);

  const reg = (k, fn) => {
    const r = AT[k];
    x.save();
    x.beginPath();
    x.rect(r[0] * 1024, r[1] * 1024, r[2] * 1024, r[3] * 1024);
    x.clip();
    x.translate(r[0] * 1024, r[1] * 1024);
    fn(r[2] * 1024, r[3] * 1024);
    x.restore();
  };

  const plate = lum(c1) > 0.7 && lum(c2) > 0.7 ? '#ffd400' : '#ffffff';

  const lato = (k, mir) =>
    reg(k, (W, H) => {
      const m = (a, b) => {
        const u = (a - LATO[0]) / (LATO[1] - LATO[0]);
        return [W * (mir ? 1 - u : u), H * (1 - (b - LATO[2]) / (LATO[3] - LATO[2]))];
      };

      const pol = (P, c, lw) => {
        x.beginPath();
        P.forEach((p, i) => {
          const q = m(...p);

          if (i) {
            x.lineTo(...q);
          } else {
            x.moveTo(...q);
          }
        });

        if (lw) {
          x.strokeStyle = c;
          x.lineWidth = lw;
          x.stroke();
        } else {
          x.closePath();
          x.fillStyle = c;
          x.fill();
        }
      };

      const tx = (t, a, b, h, c, o) => pathText(x, t, ...m(a, b), h, c, o);

      const num = (a, b, w) => {
        const q = m(a, b);
        x.fillStyle = plate;
        x.beginPath();
        x.ellipse(q[0], q[1], w, w * 0.82, 0, 0, 7);
        x.fill();
        pathText(x, String(look.num), q[0], q[1] + 2, w * 1.25, '#111', { max: w * 1.7 });
      };

      if (sh) {
        x.fillStyle = c1;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [0.4, 0],
            [1.3, 0],
            [1.3, 0.31],
            [0.8, 0.31],
            [0.62, 0.34],
            [0.44, 0.37],
          ],
          c3,
        );
        pol(
          [
            [-0.02, 0.82],
            [0.3, 0.79],
            [0.5, 0.745],
            [0.62, 0.67],
            [0.7, 0.57],
            [0.7, 0.52],
            [0.72, 0.6],
            [0.64, 0.7],
            [0.5, 0.775],
            [0.3, 0.81],
          ],
          c2,
        );
        pol(
          [
            [-0.05, 0.775],
            [0.2, 0.7],
            [0.4, 0.6],
            [0.52, 0.5],
          ],
          'rgba(0,0,0,.4)',
          2,
        );
        num(0.27, 0.705, 27);
        tx('SH', 0.48, 0.655, 34, '#d3151d', { st: '#fff', max: 60 });
        tx('300i', 0.57, 0.585, 17, inkOn(c1), { max: 40 });
        tx('MALOSSI', 0.85, 0.22, 20, inkOn(c3), { sx: 1.3, max: 110 });

        if (okTeam(look.te)) {
          const q = m(0.145, 0.742);
          stemma(x, look.te, q[0], q[1], 19);
        }
      } else if (m5) {
        x.fillStyle = c3;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [-0.3, 1.1],
            [0.5, 1.1],
            [0.5, 0.755],
            [0.4, 0.735],
            [0.25, 0.65],
            [0.18, 0.71],
            [-0.08, 0.83],
            [-0.3, 0.95],
          ],
          c1,
        );
        pol(
          [
            [-0.1, 0.9],
            [0.12, 0.835],
            [0.18, 0.72],
            [0.05, 0.74],
            [-0.09, 0.83],
          ],
          ner,
        );
        pol(
          [
            [0.24, 0.645],
            [0.5, 0.735],
            [0.62, 0.73],
            [0.9, 0.655],
            [1.2, 0.7],
            [1.2, 0.6],
            [1.05, 0.51],
            [0.8, 0.53],
            [0.6, 0.52],
          ],
          c2,
        );
        pol(
          [
            [0.24, 0.645],
            [0.5, 0.735],
            [0.62, 0.73],
            [0.9, 0.655],
            [1.2, 0.7],
          ],
          'rgba(0,0,0,.55)',
          2.4,
        );
        pol(
          [
            [0.65, 0.4],
            [0.95, 0.355],
            [1.3, 0.215],
            [1.05, 0.225],
            [0.8, 0.32],
          ],
          c1,
        );
        pol(
          [
            [0.5, 0.25],
            [1.3, 0.2],
            [1.05, 0.225],
            [0.8, 0.32],
            [0.65, 0.4],
            [0.5, 0.4],
          ],
          ner,
        );
        num(0.44, 0.668, 25);
        tx('TMAX', 0.13, 0.87, 25, inkOn(c1), { sx: 1.2, max: 70 });
        tx('560', 0.92, 0.585, 30, inkOn(c2), { max: 60 });
        tx('MALOSSI', 0.98, 0.29, 17, inkOn(c1), { sx: 1.2, max: 84 });
      } else {
        x.fillStyle = c1;
        x.fillRect(0, 0, W, H);
        pol(
          [
            [0.3, 0],
            [1.4, 0],
            [1.4, 0.41],
            [0.9, 0.42],
            [0.6, 0.45],
            [0.3, 0.58],
          ],
          c3,
        );
        pol(
          [
            [-0.3, 0.83],
            [0.1, 0.745],
            [0.45, 0.62],
            [0.8, 0.56],
            [1.2, 0.58],
            [1.2, 0.5],
            [0.8, 0.49],
            [0.45, 0.545],
            [0.1, 0.68],
            [-0.3, 0.79],
          ],
          c2,
        );
        pol(
          [
            [-0.1, 0.88],
            [0.3, 0.8],
            [0.55, 0.74],
          ],
          'rgba(0,0,0,.35)',
          2,
        );
        pol(
          [
            [0.62, 0.4],
            [1.05, 0.38],
            [1.28, 0.24],
            [1.0, 0.24],
            [0.72, 0.3],
          ],
          c1,
        );
        num(0.33, 0.735, 27);
        tx('TMAX', 0.64, 0.63, 42, inkOn(c1), { sx: 1.25, max: 120 });
        tx('500', 0.9, 0.61, 22, '#d3151d', { st: '#fff', max: 50 });
        tx('MALOSSI', 0.97, 0.315, 17, inkOn(c1), { sx: 1.2, max: 84 });
      }
    });

  lato('br', false);
  lato('bl', true);
  reg('sh', (W, H) => {
    const T = O.sh;
    const y0 = T[0][0];
    const y1 = T.at(-1)[0];

    const m = (z, y) => [
      W * (0.5 - Math.asin(clamp(z / tab(T, y, 3), -1, 1)) / Math.PI),
      ((y1 - y) / (y1 - y0)) * H,
    ];

    const cur = (P, c, mir, lw) => {
      for (const s of mir ? [1, -1] : [1]) {
        x.beginPath();
        P.forEach((p, i) => {
          const q = m(p[0] * s, p[1]);

          if (i) {
            x.lineTo(...q);
          } else {
            x.moveTo(...q);
          }
        });

        if (lw) {
          x.lineWidth = lw;
          x.strokeStyle = c;
          x.lineJoin = 'round';
          x.stroke();
        } else {
          x.closePath();
          x.fillStyle = c;
          x.fill();
        }
      }
    };

    const tav = (y, w, h) => {
      const q = m(0, y);
      x.fillStyle = plate;
      x.beginPath();
      x.ellipse(q[0], q[1], w, h, 0, 0, 7);
      x.fill();
      pathText(x, String(look.num), q[0], q[1] + 2, h * 1.35, '#111', { max: w * 1.6 });
    };

    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);

    if (sh) {
      cur(
        [
          [0, 0.71],
          [0.05, 0.735],
          [0.12, 0.79],
          [0.15, 0.86],
          [0.135, 0.87],
          [0.09, 0.82],
          [0.03, 0.765],
          [0, 0.755],
        ],
        '#dfe5e8',
        1,
      );
      cur(
        [
          [0.045, 0.745],
          [0.1, 0.8],
          [0.125, 0.85],
          [0.1, 0.83],
          [0.05, 0.775],
        ],
        '#ffffff',
        1,
      );
      cur(
        [
          [0.12, 0.72],
          [0.17, 0.76],
          [0.165, 0.8],
          [0.13, 0.77],
        ],
        '#ff8a1f',
        1,
      );
      cur(
        [
          [0, 0.7],
          [0.06, 0.725],
          [0.16, 0.75],
          [0.2, 0.72],
        ],
        c2,
        1,
        7,
      );
      cur(
        [
          [-0.09, 0.42],
          [0.09, 0.42],
          [0.075, 0.2],
          [-0.075, 0.2],
        ],
        ner,
      );
      x.strokeStyle = '#44484d';
      x.lineWidth = 3;

      for (let i = 0; i < 8; i++) {
        const a = m(-0.075, 0.235 + i * 0.024);
        const b = m(0.075, 0.235 + i * 0.024);
        x.beginPath();
        x.moveTo(...a);
        x.lineTo(...b);
        x.stroke();
      }

      tav(0.565, 42, 40);
      pathText(x, 'HONDA', ...m(0, 0.665), 24, '#d3151d', { sx: 1.2 });
    } else if (m5) {
      cur(
        [
          [-0.3, 0.7],
          [-0.13, 0.66],
          [0, 0.7],
          [0.13, 0.66],
          [0.3, 0.7],
          [0.3, 0.1],
          [-0.3, 0.1],
        ],
        c3,
      );
      cur(
        [
          [0, 0.75],
          [0.05, 0.735],
          [0.1, 0.69],
          [0.08, 0.62],
          [0, 0.6],
          [-0.08, 0.62],
          [-0.1, 0.69],
          [-0.05, 0.735],
        ],
        '#0b0c0e',
      );
      cur(
        [
          [0.035, 0.765],
          [0.09, 0.74],
          [0.16, 0.79],
          [0.2, 0.86],
          [0.205, 0.905],
          [0.13, 0.885],
          [0.06, 0.835],
        ],
        '#0d1013',
        1,
      );
      cur(
        [
          [0.05, 0.775],
          [0.09, 0.755],
          [0.15, 0.8],
          [0.182, 0.86],
          [0.13, 0.845],
          [0.08, 0.81],
        ],
        '#9db7c6',
        1,
      );
      cur(
        [
          [0.06, 0.778],
          [0.1, 0.785],
          [0.15, 0.825],
          [0.1, 0.812],
        ],
        '#f4fbff',
        1,
      );
      cur(
        [
          [0.17, 0.905],
          [0.12, 0.89],
          [0.06, 0.84],
        ],
        '#ffffff',
        1,
        5,
      );
      cur(
        [
          [0, 0.86],
          [0.05, 0.9],
          [0.14, 0.98],
        ],
        c2,
        1,
        5,
      );
      cur(
        [
          [-0.1, 0.46],
          [0.1, 0.46],
          [0.075, 0.24],
          [-0.075, 0.24],
        ],
        '#0b0c0e',
      );
      tav(0.945, 38, 27);
      pathText(x, 'YAMAHA', ...m(0, 0.54), 24, inkOn(c3), { sx: 1.3 });
    } else {
      cur(
        [
          [-0.3, 0.62],
          [0, 0.58],
          [0.3, 0.62],
          [0.3, 0.1],
          [-0.3, 0.1],
        ],
        c3,
      );
      cur(
        [
          [0.02, 0.72],
          [0.07, 0.7],
          [0.15, 0.715],
          [0.205, 0.76],
          [0.2, 0.82],
          [0.14, 0.84],
          [0.06, 0.81],
          [0.02, 0.77],
        ],
        '#15171a',
        1,
      );

      for (const s of [1, -1]) {
        for (const [z, y, r] of [
          [0.075, 0.765, 20],
          [0.145, 0.778, 19],
        ]) {
          const q = m(z * s, y);
          x.fillStyle = '#cfd8dd';
          x.beginPath();
          x.arc(q[0], q[1], r, 0, 7);
          x.fill();
          x.fillStyle = '#fff';
          x.beginPath();
          x.arc(q[0], q[1], r * 0.55, 0, 7);
          x.fill();
        }
      }

      cur(
        [
          [0.21, 0.75],
          [0.232, 0.77],
          [0.228, 0.82],
          [0.21, 0.81],
        ],
        '#ff8a1f',
        1,
      );
      cur(
        [
          [-0.09, 0.5],
          [0.09, 0.5],
          [0.07, 0.26],
          [-0.07, 0.26],
        ],
        '#0b0c0e',
      );
      cur(
        [
          [0, 0.66],
          [0.1, 0.665],
          [0.24, 0.7],
        ],
        c2,
        1,
        7,
      );
      tav(0.925, 42, 30);
      pathText(x, 'YAMAHA', ...m(0, 0.62), 24, inkOn(c1), { sx: 1.3 });
    }

    for (const u of [0.09, 0.91]) {
      pathText(x, 'MALOSSI', W * u, H * 0.72, 18, inkOn(sh ? c1 : c3), { max: 80 });
    }
  });
  reg('hb', (W, H) => {
    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);
  });
  reg('ff', (W, H) => {
    x.fillStyle = c1;
    x.fillRect(0, 0, W, H);

    for (const v of [0.2, 0.8]) {
      pathText(x, O.marca, W * 0.5, H * v, 26, inkOn(c1), { sx: 1.2 });
    }
  });
  reg('fl', (W, H) => {
    x.fillStyle = c3;
    x.fillRect(0, 0, W, H);
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

MAXI.tmax560.sh = [
  [0.21, 1.26, 1.13, 0.15],
  [0.3, 1.29, 1.145, 0.19],
  [0.42, 1.315, 1.165, 0.212],
  ...MAXI.tmax560.sh.slice(3),
];

const mix = (a, b, t) => a + (b - a) * t;

const liscia = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const U3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cr: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),

  uni: a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },

  mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
};

function griglia(R) {
  // R[j][i] punti -> geometria con normali morbide pesate sull'area
  const nj = R.length;
  const ni = R[0].length;
  const pos = [];
  const uv = [];
  const ix = [];
  R.forEach((r, j) =>
    r.forEach((p, i) => {
      pos.push(p[0], p[1], p[2]);

      if (p[3] === undefined) {
        uv.push(i / (ni - 1), j / (nj - 1));
      } else {
        uv.push(p[3], p[4]);
      }
    }),
  );

  for (let j = 0; j < nj - 1; j++) {
    for (let i = 0; i < ni - 1; i++) {
      const a = j * ni + i;
      const b = a + 1;
      const c = a + ni;
      const d = c + 1;
      ix.push(a, b, c, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

function lineare(T, x) {
  let i = 0;

  while (i < T.length - 2 && x > T[i + 1][0]) {
    i++;
  }

  return mix(T[i][1], T[i + 1][1], clamp((x - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1));
}

// tubo a raggio variabile, con meno anelli di tube
function tubo(pts, seg = 8) {
  const T = pts.map((p, i) => [i, ...p]);
  const L = pts.length - 1;
  const V = (i, k) => tab(T, i, k);
  return surf(seg, L * 2 + (L < 3 ? 1 : 0), (u, v) => {
    const i = v * L;
    const e = 0.02;

    const d = new THREE.Vector3(
      V(i + e, 1) - V(i - e, 1),
      V(i + e, 2) - V(i - e, 2),
      V(i + e, 3) - V(i - e, 3),
    ).normalize();

    const h = Math.abs(d.z) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    const a = h.cross(d).normalize();
    const b = d.clone().cross(a);
    const r = V(i, 4);
    const q = u * Math.PI * 2;
    return [0, 1, 2].map(
      k => V(i, k + 1) + (a.getComponent(k) * Math.cos(q) + b.getComponent(k) * Math.sin(q)) * r,
    );
  });
}

// P(s,t): superficie base. o: nu,nv suddivisioni; ht/hs nervature [[param,rilievo]]; g mezza fuga,
// b smusso, sp spessore,
// fondo: profondità se è un incavo; c: punto interno per orientare le normali; giu: abbassa tutto
// il pannello
function pan(P, o = {}) {
  const nu = o.nu || 16;
  const nv = o.nv || 10;
  const sp = o.sp ?? 0.006;
  const g = o.g ?? 0.00175;
  const b = o.b ?? 0.0026;
  const giu = o.giu || 0;
  const rif = o.c || (p => [p[0], p[1] - 0.05, 0]);

  const N0 = (s, t) => {
    s = clamp(s, 0.012, 0.988);
    t = clamp(t, 0.012, 0.988);
    const e = 0.006;
    return U3.uni(U3.cr(U3.sub(P(s + e, t), P(s - e, t)), U3.sub(P(s, t + e), P(s, t - e))));
  };

  const m = P(0.5, 0.5);
  const sg = Math.sign(U3.dot(N0(0.5, 0.5), U3.sub(m, rif(m)))) || 1;
  const sfu = o.sfuma ?? 0.12;

  const ril = (s, t) => {
    let h = -giu;

    if (o.ht) {
      h += lineare(o.ht, t) * liscia(0, sfu, s) * liscia(0, sfu, 1 - s);
    }

    if (o.hs) {
      h += lineare(o.hs, s) * liscia(0, sfu, t) * liscia(0, sfu, 1 - t);
    }

    return h;
  };

  const n = (s, t) => {
    const v = N0(s, t);
    return [v[0] * sg, v[1] * sg, v[2] * sg];
  };

  const Q = (s, t, d = 0) => U3.mad(P(s, t), n(s, t), ril(s, t) + d);

  const L = f => {
    let l = 0;
    let p = f(0);

    for (let i = 1; i <= 8; i++) {
      const q = f(i / 8);
      l += U3.len(U3.sub(q, p));
      p = q;
    }

    return Math.max(l, 0.004);
  };

  const Ls = t => L(x => P(x, t));
  const Lt = s => L(x => P(s, x));

  const bordo = o.fondo
    ? [
        [g, 0.0015],
        [g + 0.0006, 0.3 * o.fondo],
        [g + 0.002, o.fondo],
      ]
    : [
        [g, sp],
        [g, b * 0.8],
        [g + b, 0],
      ];

  const camp = (k, brk, len) => {
    const r = bordo.map(([m, d]) => [0, m, d]);
    const lim = (g + b + 0.004) / len;
    const cen = [];

    for (let i = 1; i < k; i++) {
      const f = i / k;

      if (f > lim && f < 1 - lim && !(brk || []).some(q => Math.abs(q[0] - f) < 0.014)) {
        cen.push([f, 0, o.fondo || 0]);
      }
    }

    for (const q of brk || []) {
      if (q[0] > lim && q[0] < 1 - lim) {
        cen.push([q[0], -0.0011, o.fondo || 0], [q[0], 0.0011, o.fondo || 0]);
      }
    }

    cen.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return [...r, ...cen, ...bordo.map(([m, d]) => [1, -m, d]).reverse()];
  };

  const ms = camp(nu, o.hs, Ls(0.5));
  const mt = camp(nv, o.ht, Lt(0.5));
  const cs = mt.map(a => Ls(a[0]));
  const ct = ms.map(a => Lt(a[0]));

  const at = (i, j) => {
    const s = ms[i][0] + clamp(ms[i][1] / cs[j], -0.3, 0.3);
    const t = mt[j][0] + clamp(mt[j][1] / ct[i], -0.3, 0.3);
    const q = Q(s, t, -(o.fondo ? Math.min(ms[i][2], mt[j][2]) : Math.max(ms[i][2], mt[j][2])));

    if (o.reg) {
      const w = P(clamp(s, 0, 1), clamp(t, 0, 1));
      const a = AT[o.reg];
      q[3] = a[0] + a[2] * w[3];
      q[4] = 1 - (a[1] + a[3] * w[4]);
    }

    return q;
  };

  const R = mt.map((_, j) => ms.map((_, i) => at(i, j)));
  // flangia sotto la fuga
  const fl = [];

  if (!o.fondo && !o.nofl) {
    const w = 0.0045;
    const k = Math.max(4, Math.round(Math.max(nu, nv) * 0.5));
    const d = -sp * 0.96;

    for (const e of [0, 1]) {
      const q = e ? -1 : 1;
      fl.push(
        griglia(
          [-w, g + 0.002].map(m =>
            Array.from({ length: k + 1 }, (_, i) => {
              const s = i / k;
              const l = Lt(s);
              return Q(s, e + (q * m) / l, d);
            }),
          ),
        ),
      );
      fl.push(
        griglia(
          [-w, g + 0.002].map(m =>
            Array.from({ length: k + 1 }, (_, i) => {
              const t = i / k;
              const l = Ls(t);
              return Q(e + (q * m) / l, t, d);
            }),
          ),
        ),
      );
    }
  }

  return { g: griglia(R), fl, Q, n, Ls, Lt };
}

function uvCassa(g, k) {
  // coordinate in metri per la grana dei materiali
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const u = g.attributes.uv;

  for (let i = 0; i < p.count; i += 3) {
    const a = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2));
    const b = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2));
    const c = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));

    for (let j = i; j < i + 3; j++) {
      const x = p.getX(j);
      const y = p.getY(j);
      const z = p.getZ(j);
      u.setXY(j, (a > b && a > c ? z : x) * k, (b >= a && b > c ? z : y) * k);
    }
  }

  return g;
}

const _su = new THREE.Vector3(0, 1, 0);

const verso = (p, d) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromUnitVectors(_su, new THREE.Vector3(...d).normalize()),
    new THREE.Vector3(1, 1, 1),
  );

const tornio = (pr, s = 20) =>
  new THREE.LatheGeometry(
    pr.map(p => new THREE.Vector2(...p)),
    s,
  );

const AD = {
  num: [0, 0, 0.25, 0.25],
  tmax: [0.25, 0, 0.5, 0.125],
  cc: [0.75, 0, 0.25, 0.125],
  mal: [0.25, 0.125, 0.5, 0.125],
  yam: [0.25, 0.25, 0.5, 0.125],
  yaf: [0.25, 0.375, 0.5, 0.125],
  mas: [0.25, 0.5, 0.5, 0.125],
  cru: [0, 0.25, 0.25, 0.125],
  tar: [0, 0.375, 0.25, 0.25],
  nuf: [0.75, 0.125, 0.25, 0.25],
};

let GF;

function matF() {
  if (GF) {
    return GF;
  }

  const cv = (n, f) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    f(c.getContext('2d'), n);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };

  let sd = 7;
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  const punti = (x, n, k, r0, r1, a) => {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);

    for (let i = 0; i < k; i++) {
      const px = R() * n;
      const py = R() * n;
      const r = r0 + R() * (r1 - r0);
      const c = R() < 0.5 ? 0 : 255;

      for (const dx of [-n, 0, n]) {
        for (const dy of [-n, 0, n]) {
          x.fillStyle = `rgba(${c},${c},${c},${a})`;
          x.beginPath();
          x.arc(px + dx, py + dy, r, 0, 7);
          x.fill();
        }
      }
    }
  };

  const grana = cv(128, (x, n) => punti(x, n, 1500, 0.7, 1.8, 0.3));

  const pelle = cv(128, (x, n) => {
    x.fillStyle = '#b8b8b8';
    x.fillRect(0, 0, n, n);
    x.lineWidth = 1.3;
    x.strokeStyle = 'rgba(30,30,30,.65)';

    for (let i = 0; i < 230; i++) {
      const a = R() * n;
      const b = R() * n;
      const r = 2.5 + R() * 4;

      for (const dx of [-n, 0, n]) {
        for (const dy of [-n, 0, n]) {
          x.beginPath();

          for (let k = 0; k < 6; k++) {
            const q = k * 1.047 + a;
            const e = r * (0.75 + 0.4 * Math.sin(k * 2.1 + b));
            x.lineTo(a + dx + Math.cos(q) * e, b + dy + Math.sin(q) * e);
          }

          x.closePath();
          x.stroke();
        }
      }
    }
  });

  const pieghe = cv(256, (x, n) => {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    x.filter = 'blur(3px)';

    for (let i = 0; i < 46; i++) {
      const y = R() * n;
      const a = R() * n;
      const l = 40 + R() * 90;
      const c = R() < 0.5 ? 20 : 235;

      for (const dy of [-n, 0, n]) {
        for (const dx of [-n, 0, n]) {
          x.strokeStyle = `rgba(${c},${c},${c},.35)`;
          x.lineWidth = 2 + R() * 4;
          x.beginPath();
          x.moveTo(a + dx, y + dy);
          x.quadraticCurveTo(
            a + dx + l / 2,
            y + dy + 14 * (R() - 0.5),
            a + dx + l,
            y + dy + 22 * (R() - 0.5),
          );
          x.stroke();
        }
      }
    }
  });

  const disegno = (x, n, f, s) => {
    x.fillStyle = f;
    x.fillRect(0, 0, n, n);
    x.strokeStyle = s;
    x.lineCap = 'round';
    x.lineWidth = n * 0.055;

    for (const q of [-1, 0, 1]) {
      for (const e of [0, 1]) {
        const m = v => (e ? n - v : v);
        const o = (q + (e ? 0.5 : 0)) * n;
        x.beginPath();
        x.moveTo(o + n * 0.1, m(n * 0.47));
        x.quadraticCurveTo(o + n * 0.5, m(n * 0.4), o + n * 0.86, m(n * 0.24));
        x.stroke();
        x.lineWidth = n * 0.04;
        x.beginPath();
        x.moveTo(o + n * 0.62, m(n * 0.27));
        x.lineTo(o + n * 1.02, m(n * 0.18));
        x.stroke();
        x.lineWidth = n * 0.055;
      }
    }
  };

  const tb = cv(256, (x, n) => disegno(x, n, '#ffffff', '#000000'));
  const tc = cv(256, (x, n) => disegno(x, n, '#ffffff', '#4a4a4a'));

  for (const t of [tb, tc]) {
    t.repeat.set(20, 1);
  }

  const S = o =>
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });

  return (GF = {
    plast: S({ roughness: 0.62, metalness: 0, bumpMap: grana, bumpScale: 0.5 }),
    gomma: S({ roughness: 0.94, metalness: 0, bumpMap: grana, bumpScale: 0.8 }),
    sella: S({ roughness: 0.78, metalness: 0, bumpMap: pelle, bumpScale: 0.9 }),
    metal: S({ roughness: 0.34, metalness: 0.82 }),
    gommaT: S({ roughness: 0.93, metalness: 0, map: tc, bumpMap: tb, bumpScale: 3 }),
    luce: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    lente: S({
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    }),
    cristallo: new THREE.MeshStandardMaterial({
      color: '#cfe2ee',
      roughness: 0.03,
      metalness: 0.1,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    vetro: mats().vetro,
    tuta: S({ roughness: 0.66, metalness: 0, bumpMap: pieghe, bumpScale: 2.2 }),
    casco: S({ roughness: 0.2, metalness: 0.05 }),
  });
}

function atlasFine(look, size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d');
  const K = size / 1024;
  const [c1, c2, c3] = look.c;
  x.scale(K, K);

  const r = (k, f) => {
    const a = AD[k].map(v => v * 1024);
    x.save();
    x.beginPath();
    x.rect(...a);
    x.clip();
    x.translate(a[0] + a[2] / 2, a[1] + a[3] / 2);
    f(a[2], a[3]);
    x.restore();
  };

  const pl = lum(c1) > 0.7 && lum(c2) > 0.7 ? '#ffd400' : '#ffffff';
  const tx = (k, t, h, c, o) => r(k, W => pathText(x, t, 0, 3, h, c, { max: W * 0.9, ...o }));

  const num = k =>
    r(k, (W, H) => {
      x.fillStyle = pl;
      x.beginPath();
      x.ellipse(0, 0, W * 0.46, H * 0.46, 0, 0, 7);
      x.fill();
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(20,22,25,.8)';
      x.stroke();
      pathText(x, String(look.num), 0, 5, 150, '#111', { max: W * 0.72 });
    });

  num('num');
  num('nuf');
  const m5 = look.f === 'tmax500';
  tx('tmax', 'TMAX', 112, inkOn(c1), { sx: 1.7 });

  if (m5) {
    tx('cc', '500', 112, '#d3151d', { sx: 1.25, st: '#fff' });
  } else {
    tx('cc', '560', 112, inkOn(c2), { sx: 1.25 });
  }

  if (okTeam(look.te)) {
    const T = look.te;
    r('cc', (W, H) => {
      x.clearRect(-W / 2, -H / 2, W, H);
      stemma(x, T, -W * 0.25, 0, 62);
      pathText(x, m5 ? '500' : '560', W * 0.24, 3, 84, m5 ? '#d3151d' : inkOn(c2), {
        max: W * 0.46,
        ...(m5 ? { st: '#fff' } : {}),
      });
    });
  }

  tx('mal', 'MALOSSI', 104, inkOn(c1), { sx: 1.5 });
  tx('yam', 'YAMAHA', 104, inkOn(m5 ? c1 : c3), { sx: 1.6 });
  tx('mas', 'MALOSSI', 104, inkOn(c3), { sx: 1.5 });
  tx('yaf', 'YAMAHA', 104, inkOn(c1), { sx: 1.6 });
  r('cru', (W, H) => {
    x.fillStyle = '#0a0f14';
    x.fillRect(-W / 2, -H / 2, W, H);

    if (m5) {
      for (const [a, q, t] of [
        [-78, 50, 'km/h'],
        [30, 44, 'giri'],
      ]) {
        x.fillStyle = '#eef0ea';
        x.beginPath();
        x.arc(a, 0, q, 0, 7);
        x.fill();
        x.strokeStyle = '#15171a';
        x.lineWidth = 4;

        for (let i = 0; i < 9; i++) {
          const g = 2.4 + i * 0.56;
          x.beginPath();
          x.moveTo(a + Math.cos(g) * q * 0.92, Math.sin(g) * q * 0.92);
          x.lineTo(a + Math.cos(g) * q * 0.74, Math.sin(g) * q * 0.74);
          x.stroke();
        }

        x.strokeStyle = '#d3151d';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(a, 0);
        x.lineTo(a + Math.cos(2.4) * q * 0.8, Math.sin(2.4) * q * 0.8);
        x.stroke();
        pathText(x, t, a, q * 0.5, 17, '#333', {});
      }

      x.fillStyle = '#22c04a';
      x.fillRect(90, -34, 16, 12);
      x.fillStyle = '#ff8a1f';
      x.fillRect(90, -8, 16, 12);
      x.fillStyle = '#2a6cff';
      x.fillRect(90, 18, 16, 12);
      return;
    }

    x.strokeStyle = '#ff5a2a';
    x.lineWidth = 7;
    x.beginPath();
    x.arc(-62, 18, 48, Math.PI, Math.PI * 1.75);
    x.stroke();
    x.strokeStyle = '#3a4650';
    x.beginPath();
    x.arc(-62, 18, 48, Math.PI * 1.75, Math.PI * 2);
    x.stroke();
    pathText(x, '0', -62, 20, 52, '#eef4f8', {});
    pathText(x, 'km/h', -62, 48, 18, '#8fa0ac', {});
    pathText(x, 'N', 42, -18, 54, '#8df06a', {});
    pathText(x, '25°  12:46', 46, 34, 26, '#cfdbe3', { max: 110 });
  });
  r('tar', (W, H) => {
    x.strokeStyle = '#1b2a55';
    x.lineWidth = 4;
    x.strokeRect(-W * 0.46, -H * 0.46, W * 0.92, H * 0.92);
    x.fillStyle = '#1f3f9c';
    x.fillRect(-W * 0.46, -H * 0.46, 26, H * 0.92);
    pathText(x, 'MZ', 14, -42, 88, '#15171a', { max: W * 0.6 });
    pathText(x, (m5 ? '500' : '560') + String(look.num).padStart(2, '0'), 14, 50, 88, '#15171a', {
      max: W * 0.72,
    });
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ===================== Pilota rifinito =====================
// Arti in metri con pieghe della tuta vicino a gomiti, ginocchia e vita. Asse y lungo l'arto, x
// verso il fronte.
function pilotaFine(sc, look) {
  const lo = sc.o.lo;
  const N = n => Math.max(4, Math.round(n * (lo ? 0.42 : 0.74)));
  const [c1, c2, c3] = look.c;
  const cA = c1;
  const cB = lum(c2) > 0.9 && lum(c1) > 0.9 ? '#222222' : c2;
  const K = '#141416';
  const G = matF();
  const g = (sc.rider = new THREE.Group());
  sc.body.add(g);
  sc.PF = {};

  const arto = (T, L, o = {}) =>
    surf(N(o.nu || 18), N(o.nv || 22), (u, v) => {
      const V = mix(T[0][0], T.at(-1)[0], v);
      const a = u * Math.PI * 2;

      const f = (o.pie || []).reduce(
        (s, [c, w, k]) =>
          s +
          k *
            Math.exp(-Math.pow((V - c) / w, 2)) *
            Math.sin((V - c) * 62 + 1.6 * Math.cos(a)) *
            0.55,
        0,
      );

      const r = 1 + (o.r || 0) * 0 + f;
      const e = o.e || 0;
      return [
        tab(T, V, 3) + Math.cos(a) * (tab(T, V, 1) * r + e),
        V * L,
        Math.sin(a) * (tab(T, V, 2) * r + e),
      ];
    });

  // pezza applicata: settore a0..a1 davanti, da v0 a v1
  const pezza = (T, L, v0, v1, a0, a1, e) =>
    pan(
      (s, t) => {
        const V = mix(v0, v1, s);
        const k = Math.pow(1 - Math.pow(Math.abs(s * 2 - 1), 3.2), 0.45) * 0.94 + 0.06;
        const a = (a0 + a1) / 2 + (a1 - a0) * (t - 0.5) * k;
        return [
          tab(T, V, 3) + Math.cos(a) * (tab(T, V, 1) + e),
          V * L,
          Math.sin(a) * (tab(T, V, 2) + e),
        ];
      },
      { nu: N(8), nv: N(8), g: 0, b: 0.003, sp: 0.006, nofl: 1, c: p => [0, p[1], 0] },
    ).g;

  const me = (n, b, mt = G.tuta) => {
    const q = b.build();

    if (mt === G.tuta) {
      uvCassa(q, 3.2);
    }

    const m = new THREE.Mesh(q, mt);
    m.castShadow = true;
    g.add(m);
    (sc.geoP = sc.geoP || []).push(q);
    return (sc.PF[n] = m);
  };

  const B = () => new Geo();

  const TT = [
    [-0.24, 0.02, 0.03, -0.01],
    [-0.2, 0.075, 0.105, -0.012],
    [-0.08, 0.112, 0.152, -0.012],
    [0.08, 0.112, 0.152, -0.01],
    [0.3, 0.1, 0.134, 0.004],
    [0.55, 0.112, 0.15, 0.0],
    [0.76, 0.112, 0.178, -0.012],
    [0.9, 0.088, 0.165, -0.016],
    [0.97, 0.066, 0.105, -0.01],
    [1.03, 0.05, 0.058, -0.002],
    [1.06, 0.03, 0.032, 0.0],
  ];

  const Lt = 0.5;

  {
    const b = B();
    b.add(
      arto(TT, Lt, {
        nu: 26,
        nv: 34,
        pie: [
          [0.24, 0.09, 0.03],
          [0.02, 0.06, 0.02],
        ],
      }),
      cA,
    );

    for (const s of [1, -1]) {
      b.add(
        pan(
          (u, v) => {
            const V = mix(0.1, 0.84, u);
            const a = s * mix(1.05, 2.0, v);
            return [
              tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.004),
              V * Lt,
              Math.sin(a) * (tab(TT, V, 2) + 0.004),
            ];
          },
          { nu: N(14), nv: N(6), g: 0, b: 0.003, sp: 0.006, nofl: 1, c: p => [0, p[1], 0] },
        ).g,
        cB,
      );
    }

    b.add(
      arto(
        [
          [0.98, 0.05, 0.06, -0.004],
          [1.01, 0.064, 0.071, -0.002],
          [1.1, 0.06, 0.064, 0.006],
          [1.13, 0.054, 0.058, 0.01],
          [1.26, 0.05, 0.052, 0.02],
        ],
        Lt,
        { nv: 7 },
      ),
      K,
    );
    b.add(
      surf(N(14), N(14), (u, v) => {
        const a = (u - 0.5) * 2.2 + Math.PI;
        const k = Math.sin(Math.PI * v);
        const V = mix(0.62, 1.12, v);
        return [
          tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.034 * k),
          V * Lt,
          Math.sin(a) * (tab(TT, V, 2) * 0.55 + 0.006),
        ];
      }),
      cA,
    );
    me('torso', b);

    const ottica = look.l === LIVREA_OTTICA;

    if (ottica || okTeam(look.te)) {
      const q = B();
      q.add(
        surf(
          N(16),
          N(16),
          (u, v) => {
            const V = mix(0.6, 0.1, v);
            const a = Math.PI - (u - 0.5) * 1.75;
            return [
              tab(TT, V, 3) + Math.cos(a) * (tab(TT, V, 1) + 0.007),
              V * Lt,
              Math.sin(a) * (tab(TT, V, 2) + 0.007),
            ];
          },
          [0, 0, 1, 1],
        ),
      );
      const t = new THREE.Mesh(q.build(), ottica ? toppaOttica() : toppa(look.te));
      sc.PF.torso.add(t);
      sc.geoP.push(t.geometry);
    }
  }

  const UA = [
    [-0.2, 0.012, 0.012, 0],
    [-0.15, 0.05, 0.05, 0],
    [0, 0.068, 0.066, 0],
    [0.2, 0.06, 0.058, 0.002],
    [0.5, 0.052, 0.05, 0.004],
    [0.85, 0.048, 0.046, 0],
    [1, 0.047, 0.045, -0.002],
    [1.1, 0.038, 0.036, -0.002],
    [1.16, 0.01, 0.01, 0],
  ];

  const FA = [
    [-0.14, 0.01, 0.01, 0],
    [-0.08, 0.036, 0.036, 0],
    [0, 0.047, 0.046, 0],
    [0.25, 0.049, 0.046, 0],
    [0.6, 0.041, 0.038, 0],
    [0.88, 0.034, 0.032, 0],
    [1, 0.032, 0.03, 0],
  ];

  const TH = [
    [-0.16, 0.02, 0.02, 0],
    [-0.1, 0.07, 0.075, 0],
    [0, 0.092, 0.092, -0.005],
    [0.25, 0.092, 0.088, 0.004],
    [0.6, 0.077, 0.072, 0.005],
    [0.88, 0.064, 0.06, 0.002],
    [1, 0.057, 0.053, -0.004],
    [1.07, 0.046, 0.043, -0.006],
    [1.12, 0.012, 0.012, 0],
  ];

  const SH = [
    [-0.1, 0.012, 0.012, 0],
    [-0.06, 0.046, 0.046, 0],
    [0, 0.061, 0.057, 0.002],
    [0.2, 0.061, 0.059, -0.01],
    [0.42, 0.057, 0.055, -0.014],
    [0.7, 0.046, 0.045, -0.006],
    [1, 0.041, 0.04, 0],
  ];

  for (const k of 'LR') {
    const s = k === 'R' ? 1 : -1;
    let b = B();
    b.add(
      arto(UA, 0.29, {
        pie: [
          [0.9, 0.13, 0.05],
          [0.12, 0.1, 0.03],
        ],
      }),
      cA,
    );
    b.add(pezza(UA, 0.29, -0.08, 0.3, s * 0.4, s * 2.7, 0.005), cB);
    me('ua' + k, b);
    b = B();
    b.add(arto(FA, 0.245, { pie: [[0.1, 0.12, 0.05]] }), cB);
    b.add(pezza(FA, 0.245, -0.03, 0.3, 2.2, 4.1, 0.006), K);
    b.add(
      arto(
        [
          [0.66, 0.044, 0.042, 0],
          [0.7, 0.049, 0.047, 0],
          [0.96, 0.041, 0.039, 0],
          [1, 0.034, 0.032, 0],
        ],
        0.245,
        { nv: 6 },
      ),
      K,
    );
    me('fa' + k, b);
    b = B();
    b.add(
      arto(TH, 0.44, {
        pie: [
          [0.8, 0.09, 0.03],
          [0.1, 0.1, 0.03],
        ],
      }),
      cA,
    );
    b.add(pezza(TH, 0.44, 0.15, 0.8, s * 0.95, s * 2.1, 0.004), cB);
    me('th' + k, b);
    b = B();
    b.add(arto(SH, 0.43, { pie: [[0.12, 0.1, 0.035]] }), cB);
    b.add(pezza(SH, 0.43, -0.03, 0.24, -0.95, 0.95, 0.009), K);
    b.add(
      arto(
        [
          [0.5, 0.056, 0.055, -0.012],
          [0.53, 0.064, 0.062, -0.012],
          [0.75, 0.055, 0.054, -0.006],
          [1, 0.05, 0.049, 0],
          [1.08, 0.046, 0.045, 0.004],
        ],
        0.43,
        { nv: 10 },
      ),
      K,
    );

    if (!lo) {
      b.add(
        pezza(
          [
            [0.5, 0.064, 0.062, -0.012],
            [0.75, 0.055, 0.054, -0.006],
            [1, 0.05, 0.049, 0],
          ],
          0.43,
          0.56,
          0.96,
          -0.35,
          0.35,
          0.004,
        ),
        '#3a3c40',
      );
    }

    me('sh' + k, b);
    // stivale: tomaia, suola, puntale. Origine alla caviglia, suola a -.09
    b = B();
    b.add(
      loft(
        [
          [-0.07, 0.0, -0.07, 0.022],
          [-0.055, 0.03, -0.082, 0.035],
          [-0.01, 0.045, -0.082, 0.041],
          [0.05, 0.02, -0.082, 0.043],
          [0.11, -0.018, -0.082, 0.045],
          [0.165, -0.034, -0.082, 0.042],
          [0.195, -0.05, -0.08, 0.03],
          [0.203, -0.062, -0.076, 0.012],
        ],
        3,
        N(18),
        N(16),
      ),
      K,
    );
    b.add(
      loft(
        [
          [-0.076, -0.066, -0.092, 0.03],
          [-0.06, -0.072, -0.095, 0.039],
          [-0.01, -0.074, -0.093, 0.041],
          [0.05, -0.074, -0.091, 0.045],
          [0.12, -0.074, -0.091, 0.049],
          [0.17, -0.073, -0.09, 0.045],
          [0.205, -0.07, -0.086, 0.022],
        ],
        5,
        N(16),
        N(10),
      ),
      '#2b2c2f',
    );
    b.add(
      loft(
        [
          [0.13, -0.022, -0.07, 0.047],
          [0.17, -0.031, -0.072, 0.044],
          [0.2, -0.046, -0.073, 0.029],
          [0.207, -0.06, -0.072, 0.01],
        ],
        3,
        N(14),
        N(6),
      ),
      '#33353a',
    );
    me('bt' + k, b);
    // guanto chiuso sulla manopola: asse z = manopola, polso dietro
    b = B();
    b.add(
      loft(
        [
          [-0.088, 0.03, -0.018, 0.03],
          [-0.06, 0.036, -0.012, 0.036],
          [-0.025, 0.043, 0.004, 0.043],
          [0.008, 0.04, 0.014, 0.043],
          [0.02, 0.031, 0.018, 0.038],
        ],
        3,
        N(16),
        N(10),
      ),
      K,
    );

    for (let i = 0; i < 4; i++) {
      const z = -0.033 + i * 0.022;
      const r = 0.0112 - (i === 0 || i === 3 ? 0.0012 : 0);
      const f = (a, q) => [Math.cos(a) * q, Math.sin(a) * q, z, r];
      b.add(
        tubo(
          [
            f(1.75, 0.031),
            f(1.05, 0.0315),
            f(0.35, 0.03),
            f(-0.35, 0.0295),
            f(-1.05, 0.0285),
            [...f(-1.6, 0.0275).slice(0, 3), r * 0.55],
          ],
          N(9),
        ),
        i % 2 ? '#1b1b1e' : K,
      );
    }

    b.add(
      tubo(
        [
          [-0.045, 0.0, -s * 0.034, 0.0125],
          [-0.02, -0.022, -s * 0.044, 0.0118],
          [0.008, -0.027, -s * 0.038, 0.0105],
          [0.022, -0.02, -s * 0.026, 0.006],
        ],
        N(9),
      ),
      K,
    );

    if (!lo) {
      b.add(
        loft(
          [
            [-0.03, 0.05, 0.036, 0.03],
            [-0.012, 0.0535, 0.036, 0.036],
            [0.012, 0.049, 0.034, 0.034],
            [0.02, 0.04, 0.032, 0.026],
          ],
          4,
          14,
          6,
        ),
        '#3a3c40',
      );
    }

    me('gl' + k, b);
  }

  // casco: calotta con mentoniera, visiera, prese d'aria
  const Cs = (th, ph, e = 0) => {
    const c = Math.cos(th);
    const s = Math.sin(th);
    const y = Math.cos(ph);
    const r = Math.sin(ph);
    const fr = liscia(0.15, 0.9, c);
    const dn = liscia(-0.05, -0.55, y);
    const kx = 0.151 + fr * dn * 0.022 - (1 - fr) * 0.002;
    const kz = 0.127 - 0.012 * dn;
    return [
      c * r * (kx + e) * (1 + 0.05 * dn),
      y * (0.138 + e) - fr * dn * 0.012,
      s * r * (kz + e),
    ];
  };

  const cC = () => [0, 0, 0];
  const b = B();
  b.add(
    surf(N(40), N(26), (u, v) => Cs(u * Math.PI * 2, v * Math.PI * 0.79)),
    c2,
  );
  b.add(
    pan(
      (s, t) => {
        const k = Math.abs(s * 2 - 1);
        const h = 0.31 * Math.pow(1 - Math.pow(k, 4), 0.4) * 0.9 + 0.03;
        return Cs(mix(-1.15, 1.15, s), 1.5 + k * k * 0.05 + h * (t * 2 - 1), 0.003);
      },
      { nu: N(26), nv: N(9), g: 0, b: 0.002, sp: 0.005, nofl: 1, c: cC },
    ).g,
    '#090b10',
  );
  b.add(
    pan(
      (s, t) => {
        const q = mix(-0.42, 0.42, t);
        const a = mix(-1.1, 1.25, s);
        const p = Cs(0, Math.abs(a));
        return Cs(a < 0 ? Math.PI - q * 0 : 0, Math.abs(a), 0.0025).map((v, i) =>
          i === 2 ? q * 0.13 * Math.cos(q) : v - (i === 1 ? q * q * 0.02 : 0),
        );
      },
      { nu: N(18), nv: N(6), g: 0, b: 0.0015, sp: 0.004, nofl: 1, c: cC },
    ).g,
    cA,
  );

  for (const s of [1, -1]) {
    b.add(
      pan((u, t) => Cs(s * mix(0.9, 2.9, u), mix(1.78, 2.02, t), 0.0025), {
        nu: N(12),
        nv: N(4),
        g: 0,
        b: 0.0015,
        sp: 0.004,
        nofl: 1,
        c: cC,
      }).g,
      cA,
    );
    b.add(
      tornio(
        [
          [0.019, -0.002],
          [0.019, 0.004],
          [0.015, 0.007],
          [0, 0.007],
        ],
        N(16),
      ),
      '#1a1b1e',
      verso(Cs(s * 1.32, 1.5, 0.002), [0.1, 0, s]),
    );
  }

  b.add(
    loft(
      [
        [-0.185, 0.052, 0.044, 0.05],
        [-0.16, 0.082, 0.05, 0.062],
        [-0.11, 0.106, 0.07, 0.06],
        [-0.06, 0.12, 0.1, 0.04],
      ],
      3.4,
      N(14),
      N(8),
    ),
    cA,
  );
  b.add(
    pan((s, t) => Cs(mix(-0.3, 0.3, s), mix(2.02, 2.2, t), 0.002), {
      nu: 4,
      nv: 3,
      g: 0,
      b: 0.0015,
      sp: 0.004,
      nofl: 1,
      c: cC,
    }).g,
    '#1a1b1e',
  );
  me('testa', b, G.casco);
  sc.head = sc.PF.testa;
  sc.pose(0, 0, 0);
}

const _mb = new THREE.Matrix4();

function posaFine(sc, tuck, lean, steer, peso = 0) {
  const l = clamp(lean / 0.85, -1, 1);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const PI = sc.mx.pil;
  const H = sc.PF;
  const hip = V(PI.h[0] - 0.035 * tuck + (peso > 0 ? 0.05 : 0.07) * peso, PI.h[1], l * 0.09);

  const neck = V(
    hip.x + 0.225 + 0.2 * tuck + 0.13 * peso * (1 - tuck * 0.7),
    hip.y + 0.445 - 0.135 * tuck - 0.05 * Math.max(0, peso) * (1 - tuck),
    l * 0.17 + clamp(steer, -0.5, 0.5) * 0.12,
  );

  const orienta = (m, a, d, fr) => {
    const Y = d.clone().normalize();
    const X = fr.clone().addScaledVector(Y, -fr.dot(Y)).normalize();
    const Zz = X.clone().cross(Y);
    _mb.makeBasis(X, Y, Zz);
    m.quaternion.setFromRotationMatrix(_mb);
    m.position.copy(a);
  };

  const asse = neck.clone().sub(hip);
  const up = asse.clone().normalize();
  orienta(H.torso, hip, asse, V(1, -0.4, -steer * 0.5));
  H.testa.position.copy(neck).add(V(0.062 + 0.02 * tuck, 0.148 - 0.012 * tuck, l * 0.03));
  H.testa.rotation.set(-l * 0.35, -l * 0.3, -0.1 + 0.14 * tuck);

  const ik = (a, b, l1, l2, pole) => {
    const d = b.clone().sub(a);
    const L = clamp(d.length(), 0.06, l1 + l2 - 0.002);
    d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    return [a.clone().addScaledVector(d, x).addScaledVector(p, h), p];
  };

  for (const [s, k] of [
    [-1, 'L'],
    [1, 'R'],
  ]) {
    const g = V(PI.g[0] - sc.wb, PI.g[1], s * PI.g[2])
      .applyAxisAngle(_up, -steer)
      .add(V(sc.wb, 0, 0));

    const po = g.clone().add(V(-0.078, 0.012, -s * 0.004));

    const sh = hip
      .clone()
      .addScaledVector(up, 0.415)
      .add(V(0.0, 0, s * 0.172));

    const rag = po.clone().sub(sh);
    const ecc = rag.length() - 0.53;

    if (ecc > 0) {
      sh.addScaledVector(rag.normalize(), ecc);
    }

    const [el, p1] = ik(sh, po, 0.29, 0.245, V(-0.42, -0.2, s * 0.95));
    orienta(H['ua' + k], sh, el.clone().sub(sh), p1.clone().negate());
    orienta(H['fa' + k], el, po.clone().sub(el), p1.clone().negate());
    H['gl' + k].position.copy(g);
    H['gl' + k].rotation.set(0, -steer, 0);
    const ins = Math.max(0, l * s);
    const ft = V(PI.f[0] - 0.04 * ins, PI.f[1], s * (PI.f[2] + 0.015 * ins));
    const hp = V(hip.x + 0.02, hip.y - 0.045, hip.z + s * 0.088);
    const [kn, p2] = ik(hp, ft, 0.44, 0.43, V(0.9, 0.5, s * (0.1 + 1.5 * ins)));
    orienta(H['th' + k], hp, kn.clone().sub(hp), p2);
    orienta(H['sh' + k], kn, ft.clone().sub(kn), p2);
    H['bt' + k].position.copy(ft);
    H['bt' + k].rotation.set(0, -s * 0.1, 0);
  }
}

// ===================== SH 300 e scooter piccoli, versione rifinita =====================
// Fari, frecce e griglie sono fori veri nei file 3D: la sagoma in FORI toglie la vernice dalla
// texture nello stesso punto.
const PIC = {};

{
  const pil = { h: [0.22, 0.955], g: [PX(812), PY(142), 0.285], f: [0.6, 0.42, 0.135] };
  PIC.zip = { wb: WB, pic: 1, fx: 0, pil, R: [0.207, 0.211] };

  for (const k in FORME) {
    PIC[k] = { ...PIC.zip, R: FORME[k].R, fx: FORME[k].fx };
  }
}

MAXI.sh300.pic = 1;
MAXI.sh300.pil.f = [0.84, 0.405, 0.14];

// sagome [z,quota] nelle stesse unità delle livree (pixel per i piccoli, metri per l'SH). t: tipo,
// l: parabole [z,quota,raggio]
const FORI = {
  1: [
    {
      P: [
        [0.014, 286],
        [0.03, 281],
        [0.07, 281],
        [0.116, 284],
        [0.108, 300],
        [0.06, 342],
        [0.032, 349],
        [0.012, 345],
        [0.02, 315],
      ],
      t: 'rete',
      mir: 1,
    },
    {
      P: [
        [0, 392],
        [0.03, 390],
        [0.075, 374],
        [0.125, 376],
        [0.14, 392],
        [0.132, 418],
        [0.1, 440],
        [0.05, 446],
        [0, 447],
        [-0.05, 446],
        [-0.1, 440],
        [-0.132, 418],
        [-0.14, 392],
        [-0.125, 376],
        [-0.075, 374],
        [-0.03, 390],
      ],
      t: 'faro',
      l: [
        [0.072, 410, 0.023],
        [-0.072, 410, 0.023],
      ],
      scuro: 1,
    },
  ],
  2: [
    {
      P: [
        [0.03, 252],
        [0.07, 238],
        [0.095, 236],
        [0.09, 250],
        [0.06, 262],
        [0.035, 266],
      ],
      t: 'rete',
      mir: 1,
    },
    {
      P: [
        [0, 312],
        [0.03, 308],
        [0.075, 284],
        [0.1, 286],
        [0.105, 310],
        [0.085, 350],
        [0.05, 392],
        [0.02, 412],
        [0, 415],
        [-0.02, 412],
        [-0.05, 392],
        [-0.085, 350],
        [-0.105, 310],
        [-0.1, 286],
        [-0.075, 284],
        [-0.03, 308],
      ],
      t: 'rete',
    },
    {
      P: [
        [0.1, 372],
        [0.14, 336],
        [0.178, 316],
        [0.186, 330],
        [0.172, 362],
        [0.13, 396],
        [0.085, 410],
        [0.078, 398],
      ],
      t: 'faro',
      l: [
        [0.147, 355, 0.019],
        [0.114, 384, 0.0155],
      ],
      fr: [0.168, 338],
      mir: 1,
    },
  ],
  runner: [
    {
      P: [
        [0.012, 392],
        [0.05, 356],
        [0.11, 322],
        [0.165, 318],
        [0.17, 342],
        [0.13, 376],
        [0.07, 404],
        [0.02, 414],
      ],
      t: 'faro',
      l: [
        [0.06, 383, 0.0245],
        [0.11, 353, 0.022],
      ],
      fr: [0.146, 335],
      mir: 1,
    },
    {
      P: [
        [0, 425],
        [0.06, 424],
        [0.1, 436],
        [0.06, 456],
        [0, 462],
        [-0.06, 456],
        [-0.1, 436],
        [-0.06, 424],
      ],
      t: 'rete',
    },
  ],
  scarabeo: [
    {
      P: [
        [0.118, 302],
        [0.145, 288],
        [0.17, 300],
        [0.145, 318],
      ],
      t: 'freccia',
      mir: 1,
    },
  ],
  sfera: [
    {
      P: [
        [0.094, 270],
        [0.148, 256],
        [0.172, 284],
        [0.13, 306],
        [0.092, 294],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      r: 'hb',
      P: [
        [0, 132],
        [0.066, 132],
        [0.078, 136],
        [0.076, 172],
        [0.064, 176],
        [0, 176],
        [-0.064, 176],
        [-0.076, 172],
        [-0.078, 136],
        [-0.066, 132],
      ],
      t: 'faro',
      l: [[0, 154, 0.0295]],
      lar: 1,
    },
  ],
  free: [
    {
      P: [
        [0.108, 296],
        [0.142, 290],
        [0.152, 306],
        [0.118, 316],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      r: 'hb',
      P: [
        [0, 130],
        [0.044, 130],
        [0.055, 134],
        [0.053, 168],
        [0.042, 172],
        [0, 172],
        [-0.042, 172],
        [-0.053, 168],
        [-0.055, 134],
        [-0.044, 130],
      ],
      t: 'faro',
      l: [[0, 151, 0.027]],
    },
  ],
  sh300: [
    {
      P: [
        [0.115, 0.715],
        [0.175, 0.76],
        [0.168, 0.808],
        [0.127, 0.772],
      ],
      t: 'freccia',
      mir: 1,
    },
    {
      P: [
        [0, 0.425],
        [0.085, 0.425],
        [0.092, 0.4],
        [0.08, 0.2],
        [0.07, 0.19],
        [0, 0.19],
        [-0.07, 0.19],
        [-0.08, 0.2],
        [-0.092, 0.4],
        [-0.085, 0.425],
      ],
      t: 'rete',
    },
  ],
};

// contorno morbido chiuso, lo stesso usato dalle livree (curve per i punti medi)
function contorno(P, n) {
  const m = P.length;
  const o = [];
  const k = Math.max(1, Math.round(n / m));

  for (let i = 0; i < m; i++) {
    const a = P[(i + m - 1) % m];
    const b = P[i];
    const c = P[(i + 1) % m];
    const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];

    for (let j = 0; j < k; j++) {
      const t = j / k;
      const e = 1 - t;
      o.push([0, 1].map(d => e * e * p[d] + 2 * e * t * b[d] + t * t * q[d]));
    }
  }

  o.push(o[0]);
  return o;
}

const specP = P => P.map(p => [-p[0], p[1]]).reverse();

function atlasPic(look, size) {
  const mo = look.f;
  const sh = mo === 'sh300';
  const t = (sh ? atlasMaxi : drawAtlas)(look, size);
  const x = t.image.getContext('2d');
  const T = sh ? MAXI.sh300.sh : SHIELD[mo];
  const HB = FORME[mo]?.hb;
  x.save();
  x.setTransform(size, 0, 0, size, 0, 0);
  x.globalCompositeOperation = 'destination-out';

  for (const f of FORI[mo] || []) {
    for (const P of f.mir ? [f.P, specP(f.P)] : [f.P]) {
      const a = AT[f.r || 'sh'];
      const y0 = T[0][0];
      const y1 = T.at(-1)[0];
      x.beginPath();

      for (const [z, y] of contorno(P, 40)) {
        const u = f.r
          ? 0.5 - Math.asin(clamp(sp(z / tab(HB, y, 3), 1.25), -1, 1)) / Math.PI
          : 0.5 - Math.asin(clamp(z / tab(T, y, 3), -1, 1)) / Math.PI;

        const v = f.r ? (y - 108) / 128 : sh ? (y1 - y) / (y1 - y0) : (y - 206) / 428;
        x.lineTo(a[0] + a[2] * u, a[1] + a[3] * v);
      }

      x.fill();
    }
  }

  x.restore();
  return t;
}

function atlasTarga(look) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const x = cv.getContext('2d');
  const n = { sh300: '300', runner: look.m === 'runner125' ? '125' : '180' }[look.f] || '050';
  x.fillStyle = '#eceeea';
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#1b2a55';
  x.lineWidth = 5;
  x.strokeRect(8, 8, 240, 240);
  x.fillStyle = '#1f3f9c';
  x.fillRect(8, 8, 26, 240);
  pathText(x, 'MZ', 142, 84, 92, '#15171a', { max: 150 });
  pathText(x, n + String(look.num).padStart(2, '0'), 142, 180, 92, '#15171a', { max: 186 });
  x.fillStyle = '#0d1013';
  x.fillRect(256, 0, 256, 128);
  x.fillStyle = '#eef0ea';
  x.beginPath();
  x.arc(362, 64, 56, 0, 7);
  x.fill();
  x.strokeStyle = '#15171a';
  x.lineWidth = 4;

  for (let i = 0; i < 10; i++) {
    const g = 2.4 + i * 0.5;
    x.beginPath();
    x.moveTo(362 + Math.cos(g) * 51, 64 + Math.sin(g) * 51);
    x.lineTo(362 + Math.cos(g) * 41, 64 + Math.sin(g) * 41);
    x.stroke();
  }

  x.strokeStyle = '#d3151d';
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(362, 64);
  x.lineTo(362 + Math.cos(2.4) * 44, 64 + Math.sin(2.4) * 44);
  x.stroke();
  pathText(x, 'km/h', 362, 96, 18, '#333', {});

  for (const [c, y] of [
    ['#22c04a', 28],
    ['#ff8a1f', 56],
    ['#2a6cff', 84],
  ]) {
    x.fillStyle = c;
    x.fillRect(446, y, 26, 16);
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
