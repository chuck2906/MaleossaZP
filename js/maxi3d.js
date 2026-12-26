// SH 300, TMAX 500 e TMAX 560 in 3D. Misure in metri: x dal perno posteriore in avanti, y da terra.
// SH e TMAX 560 ricalcati da foto laterali (Motorionline), il TMAX del 2001 ridisegnato a memoria
// sulle stesse proporzioni.
// Corpi: [x, sopra, sotto, mezza larghezza]. Scudi: [y, x al centro, x al bordo, mezza larghezza].
// pil: spostamento del pilota (anca x e y), manopola [x,y,z], piede [x,y,z]
const MAXI = {
  sh300: {
    wb: 1.438,
    R: [0.28, 0.294],
    w: [0.052, 0.064],
    rr: 0.203,
    raz: 6,
    fx: 0,
    sc: '#8d9196',
    nome: 'SH',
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
    corpi: [
      // vernice
      [
        [-0.2, 0.865, 0.835, 0.04],
        [-0.1, 0.855, 0.745, 0.085],
        [0.05, 0.825, 0.7, 0.115],
        [0.2, 0.8, 0.64, 0.138],
        [0.35, 0.78, 0.57, 0.152],
        [0.5, 0.745, 0.46, 0.158],
        [0.6, 0.695, 0.38, 0.158],
        [0.7, 0.63, 0.33, 0.15],
        [0.79, 0.55, 0.31, 0.13],
      ],
      [
        [0.44, 0.36, 0.25, 0.1],
        [0.6, 0.33, 0.17, 0.15],
        [0.8, 0.305, 0.14, 0.17],
        [1, 0.3, 0.14, 0.165],
        [1.13, 0.27, 0.155, 0.12],
      ],
    ],
    scuri: [
      [
        [0.6, 0.69, 0.3, 0.1],
        [0.7, 0.64, 0.3, 0.1],
        [0.8, 0.56, 0.3, 0.09],
        [0.84, 0.45, 0.3, 0.07],
      ],
      [
        [-0.02, 0.72, 0.6, 0.06],
        [0.12, 0.66, 0.5, 0.09],
        [0.3, 0.6, 0.42, 0.1],
        [0.5, 0.5, 0.3, 0.11],
      ],
    ],
    sella: [
      [-0.02, 0.9, 0.86, 0.06],
      [0.08, 0.905, 0.83, 0.115],
      [0.22, 0.88, 0.8, 0.138],
      [0.34, 0.835, 0.78, 0.146],
      [0.48, 0.79, 0.735, 0.146],
      [0.6, 0.76, 0.7, 0.132],
      [0.7, 0.71, 0.62, 0.11],
      [0.79, 0.62, 0.52, 0.075],
    ],
    stop: [
      [-0.215, 0.862, 0.838, 0.035],
      [-0.17, 0.862, 0.8, 0.08],
      [-0.09, 0.855, 0.742, 0.1],
      [-0.04, 0.83, 0.725, 0.1],
    ],
    man: [
      [0.97, 1.06, 1, 0.09],
      [1.03, 1.12, 0.96, 0.13],
      [1.1, 1.13, 0.955, 0.12],
      [1.16, 1.1, 0.97, 0.095],
      [1.2, 1.05, 0.995, 0.05],
    ],
    scr: null,
    par: [0.32, 46, 128, 0.068],
    mari: [
      [0.46, 0.2, 0.05, 0.022],
      [0.34, 0.18, 0.11, 0.024],
      [0.24, 0.24, 0.155, 0.034],
      [0.16, 0.3, 0.17, 0.056],
      [0.02, 0.37, 0.178, 0.062],
      [-0.12, 0.435, 0.18, 0.054],
      [-0.145, 0.45, 0.18, 0.03],
    ],
    forc: [1.27, 0.66, 0.078, 0.019, '#3a3d42'],
    disc: 1,
  },
  tmax500: {
    wb: 1.575,
    R: [0.262, 0.283],
    w: [0.058, 0.075],
    rr: 0.178,
    raz: 5,
    fx: 0,
    sc: '#c4c8cc',
    nome: 'TMAX',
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
    corpi: [
      [
        [-0.24, 0.9, 0.86, 0.05],
        [-0.14, 0.92, 0.78, 0.1],
        [0.02, 0.915, 0.71, 0.135],
        [0.18, 0.885, 0.64, 0.16],
        [0.34, 0.82, 0.56, 0.175],
        [0.5, 0.76, 0.48, 0.185],
        [0.64, 0.73, 0.42, 0.188],
        [0.78, 0.7, 0.4, 0.18],
        [0.92, 0.67, 0.41, 0.165],
        [1.04, 0.68, 0.42, 0.16],
        [1.16, 0.76, 0.44, 0.17],
      ],
      [
        [0.52, 0.42, 0.3, 0.12],
        [0.7, 0.42, 0.23, 0.21],
        [0.9, 0.41, 0.2, 0.235],
        [1.1, 0.41, 0.19, 0.225],
        [1.26, 0.4, 0.2, 0.14],
      ],
    ],
    scuri: [
      [
        [0.05, 0.66, 0.52, 0.09],
        [0.25, 0.58, 0.4, 0.12],
        [0.45, 0.5, 0.3, 0.14],
        [0.6, 0.45, 0.24, 0.15],
      ],
    ],
    sella: [
      [-0.02, 0.935, 0.9, 0.06],
      [0.08, 0.945, 0.88, 0.12],
      [0.24, 0.925, 0.84, 0.15],
      [0.34, 0.88, 0.8, 0.158],
      [0.42, 0.825, 0.765, 0.165],
      [0.56, 0.8, 0.74, 0.168],
      [0.7, 0.79, 0.72, 0.155],
      [0.82, 0.76, 0.69, 0.13],
      [0.92, 0.71, 0.66, 0.09],
    ],
    stop: [
      [-0.255, 0.9, 0.86, 0.045],
      [-0.21, 0.905, 0.815, 0.09],
      [-0.14, 0.905, 0.785, 0.115],
    ],
    man: null,
    scr: [1.4, 1.02, 1.16, 1.27, 0.18, 0.13],
    par: [0.3, 38, 125, 0.075],
    mari: [
      [0.52, 0.24, 0.05, 0.024],
      [0.42, 0.24, 0.13, 0.026],
      [0.32, 0.28, 0.18, 0.045],
      [0.2, 0.335, 0.2, 0.064],
      [0.04, 0.4, 0.21, 0.068],
      [-0.13, 0.465, 0.215, 0.064],
      [-0.17, 0.48, 0.215, 0.034],
    ],
    forc: [1.41, 0.66, 0.09, 0.022, '#b9bdc1'],
    disc: 1,
  },
  tmax560: {
    wb: 1.575,
    R: [0.274, 0.286],
    w: [0.058, 0.08],
    rr: 0.19,
    raz: 7,
    fx: 0,
    sc: '#2b2d30',
    nome: 'TMAX',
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
    corpi: [
      [
        [-0.19, 0.93, 0.905, 0.03],
        [-0.1, 0.945, 0.84, 0.07],
        [0.04, 0.945, 0.775, 0.105],
        [0.18, 0.935, 0.7, 0.128],
        [0.3, 0.89, 0.655, 0.146],
        [0.42, 0.81, 0.6, 0.158],
        [0.54, 0.76, 0.55, 0.166],
        [0.66, 0.745, 0.46, 0.165],
        [0.78, 0.715, 0.42, 0.155],
        [0.9, 0.68, 0.41, 0.145],
        [1, 0.68, 0.41, 0.145],
        [1.12, 0.76, 0.42, 0.155],
        [1.2, 0.82, 0.44, 0.165],
      ],
      [
        [0.54, 0.4, 0.3, 0.14],
        [0.7, 0.41, 0.27, 0.225],
        [0.88, 0.405, 0.235, 0.24],
        [1.06, 0.4, 0.21, 0.225],
        [1.24, 0.36, 0.205, 0.16],
        [1.3, 0.32, 0.22, 0.1],
      ],
    ],
    scuri: [
      [
        [0.2, 0.62, 0.5, 0.08],
        [0.34, 0.6, 0.38, 0.12],
        [0.5, 0.55, 0.3, 0.14],
        [0.62, 0.46, 0.26, 0.13],
      ],
    ],
    sella: [
      [0.03, 0.962, 0.935, 0.05],
      [0.12, 0.968, 0.92, 0.105],
      [0.26, 0.945, 0.87, 0.135],
      [0.35, 0.895, 0.83, 0.15],
      [0.41, 0.838, 0.79, 0.158],
      [0.52, 0.818, 0.755, 0.164],
      [0.66, 0.822, 0.75, 0.155],
      [0.76, 0.808, 0.73, 0.13],
      [0.86, 0.76, 0.69, 0.105],
      [0.95, 0.7, 0.665, 0.065],
    ],
    stop: [
      [-0.195, 0.925, 0.905, 0.04],
      [-0.15, 0.918, 0.86, 0.078],
      [-0.1, 0.905, 0.832, 0.085],
      [-0.07, 0.89, 0.835, 0.08],
    ],
    man: null,
    scr: [1.4, 1.03, 1.17, 1.29, 0.17, 0.12],
    par: [0.3, 46, 118, 0.07],
    mari: [
      [0.5, 0.33, 0.08, 0.024],
      [0.38, 0.38, 0.14, 0.026],
      [0.27, 0.45, 0.175, 0.042],
      [0.17, 0.55, 0.19, 0.062],
      [0.03, 0.67, 0.2, 0.066],
      [-0.07, 0.755, 0.205, 0.05],
      [-0.09, 0.77, 0.205, 0.03],
    ],
    forc: [1.4, 0.66, 0.088, 0.026, '#c9962c'],
    disc: 2,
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

// ===================== Versione rifinita, a pannelli =====================
// Ogni pannello è una pezza di superficie con bordo smussato,
// spessore e fuga vera: sotto la fuga c'è una flangia scura, così non si vede mai attraverso.
// misure della versione rifinita: coda (becco, fine becco, coperchio), linee del muso YL/YH/YS,
// cima dello scudo, bocche, spostamenti dei gruppi, scarico
MAXI.tmax560.f = {
  cx: [-0.188, -0.064, 0.055],
  se: [0.032, 0.385, 0.948],
  YL: [
    [0, 0.752],
    [0.1, 0.752],
    [0.256, 0.742],
    [0.488, 0.79],
    [0.7, 0.862],
    [1, 0.9],
  ],
  YH: [
    [0, 0.786],
    [0.1, 0.794],
    [0.17, 0.832],
    [0.37, 0.886],
    [0.7, 0.914],
    [1, 0.93],
  ],
  YS: [
    [0, 0.69],
    [0.32, 0.668],
    [0.7, 0.682],
    [1, 0.705],
  ],
  y1: 1.07,
  ba: 0.66,
  bo: [0.2, 0.24, 0.492, 0.598],
  ny: 0.9675,
  drl: 1,
  fi: 'v2',
  su: 'v3',
  sotto: 'v3',
  ma: [0, 0],
  pl: [0, 0],
  lu: [0, 0, 1],
  tg: [0, 0],
  sc: '#2f3236',
  cop: '#5d6267',
  pz: '#b98a22',
  st: [0.2, 0.73, 0.105],
  col: ['#8f8a84', '#33363a'],
  TB: [
    [0.6, 0.33, 0.05, 0.021],
    [0.5, 0.325, 0.115, 0.022],
    [0.41, 0.35, 0.15, 0.024],
    [0.325, 0.41, 0.166, 0.028],
    [0.28, 0.455, 0.177, 0.036],
  ],
  SI: [
    [0.292, 0.442, 0.174, 0.034],
    [0.272, 0.462, 0.178, 0.05],
    [0.245, 0.487, 0.182, 0.062],
    [0.2, 0.527, 0.188, 0.066],
    [0.11, 0.607, 0.197, 0.067],
    [0.03, 0.677, 0.203, 0.066],
    [-0.03, 0.727, 0.205, 0.062],
    [-0.06, 0.751, 0.205, 0.052],
  ],
};

MAXI.tmax500.f = {
  cx: [-0.238, -0.137, -0.012],
  se: [-0.012, 0.41, 0.912],
  YL: [
    [0, 0.69],
    [0.08, 0.69],
    [0.2, 0.692],
    [0.45, 0.7],
    [0.7, 0.752],
    [1, 0.79],
  ],
  YH: [
    [0, 0.735],
    [0.08, 0.745],
    [0.2, 0.805],
    [0.4, 0.842],
    [0.7, 0.838],
    [1, 0.84],
  ],
  YS: [
    [0, 0.605],
    [0.32, 0.592],
    [0.7, 0.602],
    [1, 0.62],
  ],
  y1: 1.045,
  ba: 0.63,
  bo: [0.206, 0.235, 0.44, 0.525],
  ny: 0.93,
  fi: 'v1',
  su: 'v1',
  sotto: 'v1',
  ma: [-0.03, -0.02],
  pl: [-0.012, -0.022],
  lu: [-0.056, -0.014, 1.15],
  tg: [-0.075, -0.03],
  sc: '#a3a7ab',
  cop: '#8d9195',
  pz: '#c0a040',
  st: [0.16, 0.37, 0.145],
  col: ['#9a958e', '#b4b8bc'],
  TB: [
    [0.6, 0.3, 0.05, 0.021],
    [0.51, 0.262, 0.1, 0.022],
    [0.43, 0.255, 0.14, 0.024],
    [0.365, 0.268, 0.168, 0.028],
    [0.325, 0.281, 0.178, 0.036],
  ],
  SI: [
    [0.335, 0.278, 0.176, 0.034],
    [0.312, 0.286, 0.184, 0.05],
    [0.28, 0.298, 0.192, 0.062],
    [0.21, 0.328, 0.204, 0.067],
    [0.09, 0.38, 0.211, 0.068],
    [-0.03, 0.428, 0.215, 0.067],
    [-0.115, 0.462, 0.216, 0.061],
    [-0.15, 0.476, 0.216, 0.051],
  ],
};

function sposta(B, A, dx = 0, dy = 0, sz = 1) {
  for (const k in B) {
    const b = B[k];
    const a = A[k];

    for (let i = 0; i < b.p.length; i += 3) {
      a.p.push(b.p[i] + dx, b.p[i + 1] + dy, b.p[i + 2] * sz);
      a.n.push(b.n[i], b.n[i + 1], b.n[i + 2]);
    }

    for (const v of b.u) {
      a.u.push(v);
    }

    for (const v of b.c) {
      a.c.push(v);
    }
  }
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

const _qa = new THREE.Quaternion();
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

const netta = g => {
  g = g.index ? g.toNonIndexed() : g;
  g.computeVertexNormals();
  return g;
}; // spigoli vivi

const piatto = (o, a, b, w, h, x = {}) =>
  pan((s, t) => U3.mad(U3.mad(o, a, (s - 0.5) * w), b, (t - 0.5) * h), {
    nu: 2,
    nv: 2,
    g: 0,
    b: 0.0015,
    sp: 0.004,
    nofl: 1,
    ...x,
  });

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

// scritta appoggiata su un pannello, w e h in metri; su/sv: verso di lettura
function scritta(G, Q, s, t, w, h, reg, su, sv, lo) {
  const ls = w / Q.Ls(t);
  const lt = h / Q.Lt(s);
  const r = AD[reg];
  G.add(
    surf(
      lo ? 6 : 14,
      lo ? 3 : 6,
      (u, v) => {
        const p = Q.Q(s + (u - 0.5) * ls, t + (v - 0.5) * lt, 0.0009);
        p[3] = su > 0 ? u : 1 - u;
        p[4] = sv > 0 ? v : 1 - v;
        return p;
      },
      r,
    ),
  );
}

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

function gruppi() {
  const G = {};

  for (const k of [
    'ver',
    'v1',
    'v2',
    'v3',
    'dec',
    'plast',
    'gomma',
    'sella',
    'metal',
    'luce',
    'lente',
    'cristallo',
    'vetro',
  ]) {
    G[k] = new Geo();
  }

  return G;
}

function chiudi(G) {
  const o = {};

  for (const k in G) {
    if (G[k].p.length) {
      const g = (o[k] = G[k].build());

      if (k === 'plast' || k === 'gomma') {
        uvCassa(g, 16);
      }

      if (k === 'sella') {
        uvCassa(g, 13);
      }
    }
  }

  return o;
}

function pinzaF(N, lo, G, x, y, z, rot, col) {
  G.metal.add(
    loft(
      [
        [-0.044, 0.012, -0.012, 0.02],
        [-0.036, 0.021, -0.021, 0.026],
        [0.036, 0.023, -0.021, 0.026],
        [0.046, 0.012, -0.012, 0.019],
      ],
      4.5,
      N(16),
      N(8),
    ),
    col,
    M(x, y, z, 0, 0, rot),
  );

  if (!lo) {
    for (const e of [-1, 1]) {
      for (const w of [-1, 1]) {
        G.metal.add(
          tornio(
            [
              [0.013, 0],
              [0.013, 0.003],
              [0.0105, 0.004],
              [0.009, 0.002],
              [0, 0.002],
            ],
            14,
          ),
          '#2a2c2f',
          M(x, y, z, 0, 0, rot).multiply(verso([e * 0.019, 0.001, w * 0.025], [0, 0, w])),
        );
        G.metal.add(
          tornio(
            [
              [0.005, 0],
              [0.005, 0.005],
              [0, 0.005],
            ],
            8,
          ),
          '#c9ced2',
          M(x, y, z, 0, 0, rot).multiply(verso([e * 0.038, 0.009, w * 0.02], [0, 0, w])),
        );
      }
    }
  }
}

function manubrio(Z, g, W, N, lo, sc, cop, blk = '#17181a', dk = '#232528') {
  const [gx, gy, gz] = g;
  const X = gx - W;
  const k = gz / 0.34;
  Z.metal.add(
    tubo(
      [
        [X + (cop ? 0.045 : 0.095), gy + 0.012, -0.05, 0.0125],
        [X + (cop ? 0.045 : 0.095), gy + 0.012, 0, 0.0125],
        [X + (cop ? 0.045 : 0.095), gy + 0.012, 0.05, 0.0125],
      ].map(p => p),
      N(10),
    ),
    dk,
  );

  for (const s of [-1, 1]) {
    Z.metal.add(
      tubo(
        [
          [X + (cop ? 0.045 : 0.095), gy + 0.012, s * 0.04 * k, 0.0115],
          [X + (cop ? 0.044 : 0.085), gy + 0.014, s * 0.1 * k, 0.0112],
          [X + 0.04, gy + 0.008, s * 0.18 * k, 0.0112],
          [X + 0.006, gy, s * (gz - 0.095), 0.0112],
          [X, gy, s * (gz + 0.07), 0.0112],
        ],
        N(10),
      ),
      '#1d1f21',
    );
    Z.gomma.add(
      tornio(
        [
          [0.0115, -0.066],
          [0.0215, -0.064],
          [0.0215, -0.058],
          ...Array.from({ length: lo ? 2 : 8 }, (_, i) => [
            [0.0165, -0.055 + i * (lo ? 0.05 : 0.0143)],
            [0.0182, -0.0525 + i * (lo ? 0.05 : 0.0143)],
            [0.0182, -0.049 + i * (lo ? 0.05 : 0.0143)],
            [0.0165, -0.0465 + i * (lo ? 0.05 : 0.0143)],
          ]).flat(),
          [0.0172, 0.066],
          [0.0115, 0.067],
        ],
        N(16),
      ),
      '#0f1011',
      verso([X, gy, s * gz], [0, 0, s]),
    );
    Z.metal.add(
      tornio(
        [
          [0.012, 0],
          [0.0165, 0.003],
          [0.0165, 0.018],
          [0.013, 0.024],
          [0, 0.024],
        ],
        N(14),
      ),
      '#7e8489',
      verso([X, gy, s * (gz + 0.068)], [0, 0, s]),
    );
    Z.plast.add(
      loft(
        [
          [-0.028, 0.017, -0.017, 0.022],
          [-0.018, 0.021, -0.022, 0.027],
          [0.022, 0.02, -0.022, 0.027],
          [0.036, 0.012, -0.014, 0.02],
        ],
        4,
        N(14),
        N(8),
      ),
      blk,
      M(X + 0.004, gy + 0.001, s * (gz - 0.092)),
    );

    if (!lo) {
      for (const [dy, c] of [
        [0.008, '#c8202a'],
        [-0.006, '#d9dcde'],
      ]) {
        Z.plast.add(box(0.004, 0.007, 0.012), c, M(X - 0.026, gy + dy, s * (gz - 0.092)));
      }
    }

    Z.metal.add(
      loft(
        [
          [-0.012, 0.012, -0.012, 0.03],
          [0, 0.016, -0.015, 0.034],
          [0.022, 0.012, -0.012, 0.028],
        ],
        4,
        N(12),
        N(6),
      ),
      sc,
      M(X + 0.035, gy + 0.004, s * (gz - 0.115)),
    );
    Z.plast.add(
      tornio(
        [
          [0.0175, 0],
          [0.0185, 0.018],
          [0.0205, 0.02],
          [0.0205, 0.026],
          [0.017, 0.028],
          [0, 0.028],
        ],
        N(16),
      ),
      '#1e2022',
      verso([X + 0.04, gy + 0.014, s * (gz - 0.125)], [0.1, 1, 0]),
    );
    Z.metal.add(
      tubo(
        [
          [X + 0.045, gy + 0.002, s * (gz - 0.1), 0.0068],
          [X + 0.066, gy + 0.004, s * (gz - 0.07), 0.0056],
          [X + 0.068, gy, s * (gz - 0.01), 0.005],
          [X + 0.062, gy - 0.004, s * (gz + 0.045), 0.0046],
          [X + 0.054, gy - 0.004, s * (gz + 0.068), 0.0052],
          [X + 0.053, gy - 0.004, s * (gz + 0.074), 0.006],
          [X + 0.053, gy - 0.004, s * (gz + 0.079), 0.002],
        ],
        N(8),
      ),
      '#9ba1a6',
    );

    if (!cop) {
      Z.gomma.add(
        tubo(
          [
            [X + 0.05, gy + 0.004, s * (gz - 0.14), 0.0036],
            [X + 0.095, gy + 0.03, s * 0.15 * k, 0.0036],
            [X + 0.13, gy + 0.02, s * 0.09, 0.0036],
            [X + 0.17, gy - 0.03, s * 0.06, 0.0036],
          ],
          N(6),
        ),
        '#0b0b0c',
      );
    }
  }
}

// chiusura piatta di un loft nella sua prima sezione
function tappo(G, S, n, seg, col, dx = 0, k = 1) {
  const [x, t, b, w] = S;
  G.add(
    surf(seg, 1, (u, v) => {
      const a = u * Math.PI * 2;
      return [
        x + dx,
        (t + b) / 2 + ((t - b) / 2) * k * sp(Math.cos(a), 2 / n) * v,
        w * k * sp(Math.sin(a), 2 / n) * v,
      ];
    }),
    col,
  );
}

function geoFine(mo, lo, tb, np) {
  const key = 'F' + mo + (lo ? 'l' : '') + (tb ? 't' : '') + (np ? 'n' : '');

  if (geoCache[key]) {
    return geoCache[key];
  }

  const O = MAXI[mo];
  const A = gruppi();
  const Z = gruppi();
  const q = lo ? 0.36 : 0.68;
  const N = n => Math.max(4, Math.round(n * q));
  const blk = '#17181a';
  const dk = '#232528';
  const K = O.f;
  const sc = K.sc;
  const m5 = mo === 'tmax500';
  const yb = O.sh[0][0] + 0.004;
  const met = (P, o) => ({ ...o, nu: N(o.nu || 16), nv: N(o.nv || 10) });

  const posa = (G, grp, P, o, col) => {
    const p = pan(P, met(P, o));
    G[grp].add(p.g, /^v[123]$/.test(grp) ? null : col || blk);

    for (const f of p.fl) {
      G.plast.add(f, '#060607');
    }

    return p;
  };

  const vite = (G, p, s, t, r = 0.0048) => {
    if (lo) {
      return;
    }

    const a = p.Q(s, t, 0.0002);
    const n = p.n(s, t);
    G.metal.add(
      tornio(
        [
          [r, -0.001],
          [r * 0.86, 0.0026],
          [r * 0.5, 0.0026],
          [0, 0.0002],
        ],
        8,
      ),
      '#a9aeb3',
      verso(a, n),
    );
  };

  // --- sezioni: spigoli arrotondati al posto delle curve gonfie
  const sez = T => {
    const f = v => {
      let z = 0;
      let y = 0;

      for (let k = -2; k <= 2; k++) {
        const w = clamp(v + k * 0.013, 0, 1);
        z += lineare(
          T.map(r => [r[0], r[1]]),
          w,
        );
        y += lineare(
          T.map(r => [r[0], r[2]]),
          w,
        );
      }

      return [z / 5, y / 5];
    };

    const n = 400;
    const t = Array.from({ length: n + 2 }, (_, i) => f(Math.min(1, i / n)));

    return v => {
      const k = clamp(v, 0, 1) * n;
      const i = k | 0;
      const e = k - i;
      const a = t[i];
      const b = t[i + 1];
      return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    };
  };

  const corpo = (S, sz) => (x, v, s) => {
    const t = tab(S, x, 1);
    const b = tab(S, x, 2);
    const w = tab(S, x, 3);
    const [a, c] = sz(v);
    return [x, (t + b) / 2 + ((t - b) / 2) * c, s * w * a];
  };

  const s0 = sez([
    [0, 0, 1],
    [0.2, 0.5, 0.985],
    [0.36, 0.86, 0.8],
    [0.52, 1, 0.34],
    [0.7, 0.94, -0.2],
    [0.86, 0.78, -0.72],
    [1, 0.6, -1],
  ]);

  const s1 = sez([
    [0, 0, 1],
    [0.24, 0.86, 1],
    [0.36, 0.985, 0.8],
    [0.52, 1, 0.28],
    [0.7, 0.9, -0.32],
    [0.86, 0.62, -0.88],
    [1, 0.3, -1],
  ]);

  const C0 = corpo(O.corpi[0], s0);
  const C1 = corpo(O.corpi[1], s1);
  const T = O.sh;

  const vz = k => {
    let a = 0;
    let b = 0.5;

    for (let i = 0; i < 18; i++) {
      const m = (a + b) / 2;

      if (s0(m)[0] < k) {
        a = m;
      } else {
        b = m;
      }
    }

    return (a + b) / 2;
  };

  // --- muso: x lungo il lato con piani inclinati
  const FQ = [
    [0, 1],
    [0.2, 0.985],
    [0.6, 0.77],
    [0.9, 0.4],
    [1, 0],
  ];

  const Fq = x => {
    let r = 0;

    for (let k = -2; k <= 2; k++) {
      r += lineare(FQ, Math.min(1, Math.abs(x + k * 0.017)));
    }

    return r / 5;
  };

  const Mu = (t, y) => {
    const k = Math.sin((clamp(t, -1, 1) * Math.PI) / 2);
    const cx = tab(T, y, 1);
    const ex = tab(T, y, 2);
    return [ex + (cx - ex) * Fq(k), y, tab(T, y, 3) * k];
  };

  const cM = p => [1.12, p[1] - 0.02, 0];

  const xi = (y, z) => {
    const w = tab(T, y, 3);
    const k = Math.min(1, Math.abs(z) / w);
    return tab(T, y, 2) - 0.012 - 0.034 * Math.sqrt(1 - k * k);
  };

  const fine = (x, v, s, C) => {
    for (let i = 0; i < 3; i++) {
      const p = C(x, v, s);
      x = xi(p[1], p[2]) - 0.002;
    }

    return x;
  }; // dove il corpo incontra il retroscudo

  // ===== coda, fianchi, tunnel =====
  const memo = f => {
    const m = new Map();

    return x => {
      let y = m.get(x);

      if (y === undefined) {
        m.set(x, (y = f(x)));
      }

      return y;
    };
  };

  const tabella = (f, a, b, n) => {
    const t = Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

    return x => {
      const k = clamp(((x - a) / (b - a)) * n, 0, n - 1e-6);
      const i = k | 0;
      return t[i] + (t[i + 1] - t[i]) * (k - i);
    };
  };

  const sw = x => tab(O.sella, x, 3);

  const v0 = tabella(
    x =>
      x < O.sella[0][0]
        ? 0.25
        : Math.max(0.25, vz(Math.min(0.9, (sw(x) + 0.004) / tab(O.corpi[0], x, 3)))),
    -0.3,
    0.7,
    240,
  );

  const fA = v => 0.5 - 0.36 * v;

  const VT = x =>
    lineare(
      [
        [0.2, 0.24],
        [0.6, 0.27],
        [0.9, 0.37],
        [1.2, 0.5],
      ],
      x,
    );

  const VB = x =>
    lineare(
      [
        [0.2, 0.84],
        [0.6, 0.8],
        [0.8, 0.73],
        [1.05, 0.74],
        [1.2, 0.7],
      ],
      x,
    );

  const VL = 0.68;

  for (const s of [1, -1]) {
    // la giunzione codone-fianco è una curva sola, trovata per approssimazioni
    const cuce = (va, vb, t) => {
      let x = 0.34;
      let v = 0.4;

      for (let i = 0; i < 9; i++) {
        v = mix(va(x), vb(x), t);
        x = mix(x, fA(v), 0.7);
      }

      return x;
    };

    const cu1 = memo(t => cuce(v0, () => VL, t));
    const cu2 = memo(t => cuce(VT, VB, t));
    const fi1 = memo(v => fine(1.16, v, s, C0));

    const cod = posa(
      A,
      'v1',
      (a, t) => {
        const x = mix(K.cx[1], cu1(t), a);
        return C0(x, mix(v0(x), VL, t), s);
      },
      {
        nu: 26,
        nv: 14,
        ht: [
          [0, 0],
          [0.2, 0.0055],
          [0.27, -0.0005],
          [1, 0],
        ],
        sfuma: 0.25,
      },
    );

    posa(
      A,
      'plast',
      (a, t) => {
        const x = mix(K.cx[1], fA(mix(VL, 1, t)), a);
        return C0(x, mix(VL, 1, t), s);
      },
      { nu: 20, nv: 6, giu: 0.002 },
      dk,
    );

    const fi = posa(
      A,
      K.fi,
      (a, t) => {
        const vv = mix(0.3, 0.82, t);
        const x0 = cu2(t);
        const x = mix(x0, fi1(vv), a);
        return C0(x, mix(VT(x), VB(x), t), s);
      },
      {
        nu: 34,
        nv: 16,
        ht: [
          [0, 0],
          [0.4, 0.0085],
          [0.45, 0.0005],
          [0.78, 0.001],
          [0.82, 0.005],
          [1, 0.002],
        ],
        sfuma: 0.2,
      },
    );

    posa(
      A,
      K.su,
      (a, t) => {
        const x0 = 0.36;
        const x = mix(x0, fi1(mix(0, 0.45, t)), a);
        return C0(x, mix(0.0, VT(x), t), s);
      },
      {
        nu: 26,
        nv: 8,
        ht: [
          [0, 0],
          [0.6, 0.003],
          [0.66, 0],
          [1, 0],
        ],
        nofl: 0,
      },
    );
    posa(
      A,
      K.sotto,
      (a, t) => {
        const x = mix(fA(mix(0.82, 1, t)), fi1(mix(0.72, 1, t)), a);
        return C0(x, mix(VB(x), 1, t), s);
      },
      { nu: 28, nv: 6 },
    );

    if (m5) {
      for (const [q, t0, t1] of [
        [fi, 0.66, 0.84],
        [cod, 0.8, 0.97],
      ]) {
        A.v2.add(
          pan((u, w) => q.Q(mix(0.008, 0.992, u), mix(t0, t1, w), 0.0014), {
            nu: N(34),
            nv: 2,
            g: 0,
            b: 0.0008,
            sp: 0.0008,
            nofl: 1,
          }).g,
        );
      }

      scritta(A.dec, cod, 0.72, 0.42, 0.118, 0.098, 'num', s, 1, lo);
      scritta(A.dec, fi, 0.42, 0.31, 0.33, 0.0825, 'tmax', s, 1, lo);
      scritta(A.dec, fi, 0.72, 0.36, 0.12, 0.06, 'cc', s, 1, lo);
    } else {
      scritta(A.dec, cod, 0.46, 0.64, 0.21, 0.0525, 'tmax', s, 1, lo);
      scritta(A.dec, fi, 0.24, 0.6, 0.128, 0.106, 'num', s, 1, lo);
      scritta(A.dec, fi, 0.68, 0.62, 0.15, 0.075, 'cc', s, 1, lo);
    }

    vite(A, cod, 0.12, 0.86);
    vite(A, cod, 0.9, 0.86);
    vite(A, fi, 0.06, 0.86);
    vite(A, fi, 0.965, 0.12);
    vite(A, fi, 0.965, 0.86);
    // ===== carena bassa: pedana, lama chiara, sottopancia =====
    const xb = memo(v => Math.min(1.16, fine(1.14, v, s, C1)));

    const LA = x =>
      lineare(
        [
          [0.56, 0.3],
          [0.7, 0.31],
          [0.95, 0.44],
          [1.16, 0.64],
        ],
        x,
      );

    const LB = x =>
      lineare(
        [
          [0.56, 0.34],
          [0.8, 0.62],
          [1.05, 0.83],
          [1.16, 0.88],
        ],
        x,
      );

    const pe = posa(
      A,
      'plast',
      (a, t) => {
        const v = mix(0.1, 0.3, t);
        const x = mix(0.56, xb(v), a);
        return C1(x, v, s);
      },
      { nu: 22, nv: 6 },
      dk,
    );

    if (!lo) {
      for (let i = 0; i < 9; i++) {
        const a = 0.34 + i * 0.066;
        A.gomma.add(
          pan((u, w) => pe.Q(a + u * 0.045 + (w - 0.5) * 0.03, mix(0.3, 0.86, w), 0.0016), {
            nu: 2,
            nv: 4,
            g: 0,
            b: 0.0012,
            sp: 0.002,
            nofl: 1,
          }).g,
          '#0e0f10',
        );
      }
    }

    const la = posa(
      A,
      'v1',
      (a, t) => {
        const x = mix(0.6, xb(0.7), a);
        return C1(x, mix(LA(x), LB(x), t), s);
      },
      {
        nu: 28,
        nv: 8,
        ht: [
          [0, 0],
          [0.17, 0.004],
          [0.23, -0.0005],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    posa(
      A,
      'v3',
      (a, t) => {
        const x = mix(0.76, xb(0.45), a);
        return C1(x, mix(0.3, LA(x), t), s);
      },
      { nu: 18, nv: 5 },
    );
    posa(
      A,
      'v3',
      (a, t) => {
        const x = mix(0.58, xb(0.9), a);
        return C1(x, mix(LB(x), 1, t), s);
      },
      { nu: 24, nv: 8 },
    );
    scritta(A.dec, la, 0.56, 0.62, 0.17, 0.0425, 'mal', s, 1, lo);
    vite(A, la, 0.05, 0.5, 0.004);
    vite(A, la, 0.96, 0.5);
  }

  A.plast.add(
    surf(N(24), 2, (u, v) => {
      const x = mix(K.cx[1], 1.14, u);
      const p = C0(x, 1, 1);
      return [x, p[1] + 0.004, p[2] * (v * 2 - 1)];
    }),
    blk,
  );
  A.plast.add(
    surf(N(14), 2, (u, v) => {
      const x = mix(0.57, 1.15, u);
      const p = C1(x, 1, 1);
      return [x, p[1] + 0.004, p[2] * (v * 2 - 1)];
    }),
    blk,
  );

  for (const S of O.scuri) {
    A.plast.add(loft(S, 3.4, N(18), N(14)), blk);
    tappo(A.plast, S[0], 3.4, N(18), blk);
  }

  A.plast.add(
    loft(
      [
        [0.55, 0.5, 0.27, 0.1],
        [0.75, 0.47, 0.26, 0.13],
        [1, 0.46, 0.25, 0.13],
        [1.12, 0.5, 0.24, 0.12],
      ],
      4,
      N(14),
      N(10),
    ),
    blk,
  );
  // becco della coda e coperchio dietro la sella
  posa(
    A,
    'v1',
    (a, t) => {
      const k = t * 2 - 1;
      const x = mix(K.cx[0], K.cx[1], a);
      return C0(x, Math.abs(k) * 0.66, Math.sign(k) || 1);
    },
    { nu: 8, nv: 20 },
  );

  const cop = posa(
    A,
    'plast',
    (a, t) => {
      const k = t * 2 - 1;
      const x = mix(K.cx[1], K.cx[2], a);
      return C0(x, Math.abs(k) * 0.25, Math.sign(k) || 1);
    },
    { nu: 6, nv: 8, giu: 0.002 },
    dk,
  );

  A.plast.add(
    surf(N(8), 2, (u, v) => {
      const p = C0(mix(K.cx[0] + 0.002, K.cx[1] - 0.002, u), 0.66, 1);
      return [p[0], p[1] - 0.001, p[2] * (v * 2 - 1)];
    }),
    blk,
  );

  // maniglie passeggero
  {
    const A0 = A;

    {
      const A = gruppi();

      for (const s of [1, -1]) {
        A.plast.add(
          tubo(
            [
              [0.2, 0.93, s * 0.142, 0.009],
              [0.12, 0.968, s * 0.15, 0.0105],
              [0.02, 0.985, s * 0.138, 0.0105],
              [-0.07, 0.985, s * 0.1, 0.01],
              [-0.1, 0.965, s * 0.06, 0.009],
              [-0.09, 0.944, s * 0.045, 0.008],
            ],
            N(12),
          ),
          blk,
        );
        A.plast.add(
          tornio(
            [
              [0.016, -0.006],
              [0.016, 0.004],
              [0.012, 0.007],
              [0, 0.007],
            ],
            N(12),
          ),
          dk,
          verso([0.2, 0.925, s * 0.142], [0, 0.8, s * 0.6]),
        );
      }

      sposta(A, A0, ...K.ma);
    }
  }

  // ===== muso e scudo =====
  const YL = t => lineare(K.YL, Math.abs(t));
  const YH = t => lineare(K.YH, Math.abs(t));
  const YS = t => lineare(K.YS, Math.abs(t));
  const y1 = K.y1;

  const cup = posa(
    A,
    'v1',
    (s, t) => {
      const k = s * 2 - 1;
      return Mu(k, mix(YH(k), y1, t));
    },
    {
      nu: 44,
      nv: 18,
      c: cM,
      hs: [
        [0, 0],
        [0.12, 0],
        [0.3, 0.001],
        [0.335, 0.0065],
        [0.5, 0.009],
        [0.665, 0.0065],
        [0.7, 0.001],
        [0.88, 0],
        [1, 0],
      ],
      sfuma: 0.34,
    },
  );

  posa(
    A,
    'v1',
    (s, t) => {
      const k = mix(-0.1, 0.1, s);
      return Mu(k, mix(YL(k), YH(k), t));
    },
    { nu: 6, nv: 4, c: cM },
  );

  const men = posa(
    A,
    'v1',
    (s, t) => {
      const k = s * 2 - 1;
      return Mu(k, mix(YS(k), YL(k), t));
    },
    {
      nu: 44,
      nv: 9,
      c: cM,
      ht: [
        [0, 0],
        [0.4, 0.006],
        [0.48, 0],
        [1, 0],
      ],
      sfuma: 0.1,
    },
  );

  A.dec.add(
    surf(
      lo ? 6 : 14,
      lo ? 4 : 8,
      (u, v) => {
        const k = mix(-0.2, 0.2, u);
        const y = mix(K.ny - 0.0425, K.ny + 0.0425, v);
        const p = Mu(k, y);
        const n = U3.uni([1, 0.75, p[2] * 1.2]);
        const q = U3.mad(p, n, 0.0105);
        q[3] = 1 - u;
        q[4] = 1 - v;
        return q;
      },
      AD.nuf,
    ),
  );

  // filetto del colore 2 sopra i fari
  for (const s of [1, -1]) {
    A.v2.add(
      surf(N(24), 1, (u, v) => {
        const k = s * mix(0.13, 0.82, u);
        const w = 0.0035 + 0.004 * Math.sin(u * Math.PI);
        const p = Mu(k, YH(k) + 0.013 + v * w);
        const n = U3.uni([p[0] - 1.12, 0.05, p[2]]);
        return U3.mad(p, n, 0.0012);
      }),
    );
  }

  for (const s of [1, -1]) {
    const F = (a, t) => {
      const k = s * mix(0.1, 0.7, a);
      return Mu(k, mix(YL(k), YH(k), t));
    };

    // faro: incavo, parabole, lampade, luce diurna, vetro
    const va = pan(F, { nu: N(22), nv: N(8), c: cM, fondo: 0.044 });
    A.plast.add(va.g, '#040506');

    for (const [a, t, r] of [
      [0.36, 0.53, 0.031],
      [0.71, 0.5, 0.028],
    ]) {
      const n = va.n(a, t);
      const ax = U3.uni([n[0] * 0.55 + 0.45, n[1] * 0.4, n[2] * 0.55]);
      const p = va.Q(a, t, -0.0175);
      A.metal.add(
        tornio(
          [
            [r * 1.1, -0.012],
            [r * 1.1, 0.001],
            [r * 1.02, 0.003],
            [r * 0.96, 0],
          ],
          N(30),
        ),
        '#f4f7f9',
        verso(p, ax),
      );

      for (const [q0, q1, d0, d1, c] of [
        [0.96, 0.8, 0, -0.012, '#9aa4ac'],
        [0.8, 0.56, -0.012, -0.021, '#4c555c'],
        [0.56, 0.3, -0.021, -0.0255, '#c9d2d8'],
      ]) {
        A.metal.add(
          tornio(
            [
              [r * q0, d0],
              [(r * (q0 + q1)) / 2, (d0 + d1) / 2 - 0.001],
              [r * q1, d1],
            ],
            N(30),
          ),
          c,
          verso(p, ax),
        );
      }

      A.luce.add(
        tornio(
          [
            [r * 0.3, -0.026],
            [r * 0.29, -0.014],
            [r * 0.17, -0.009],
            [0, -0.008],
          ],
          N(16),
        ),
        '#ffffff',
        verso(p, ax),
      );
    }

    if (K.drl) {
      A.luce.add(
        tubo(
          [0.05, 0.2, 0.4, 0.6, 0.8, 0.95].map(a => [...va.Q(a, 0.15, -0.006), 0.0036]),
          N(6),
        ),
        '#f2f8ff',
      );
      A.luce.add(
        tubo(
          [0.9, 0.95, 0.965].map((a, i) => [...va.Q(a, 0.17 + i * 0.3, -0.006), 0.0034]),
          N(6),
        ),
        '#f2f8ff',
      );
    } else {
      A.luce.add(
        tubo(
          [0.1, 0.16, 0.22].map(a => [...va.Q(a, 0.45, -0.012), 0.006]),
          N(6),
        ),
        '#fff3d8',
      );
    }

    A.cristallo.add(
      pan(F, { nu: N(18), nv: N(6), c: cM, g: 0.0012, b: 0.002, sp: 0.004, nofl: 1 }).g,
    );

    // freccia incassata nella guancia
    const G = (a, t) => {
      const k = s * mix(0.7, 0.8, a);
      return Mu(k, mix(YL(k), YH(k), t));
    };

    const vf = pan(G, { nu: 4, nv: 4, c: cM, fondo: 0.012 });
    A.plast.add(vf.g, '#0c0d0f');
    A.luce.add(
      tubo(
        [0.15, 0.5, 0.85].map(t => [...vf.Q(0.5, t, -0.007), 0.004]),
        N(6),
      ),
      '#d9780c',
    );
    A.lente.add(
      pan(G, { nu: 4, nv: 4, c: cM, g: 0.0012, b: 0.002, sp: 0.004, nofl: 1 }).g,
      '#ff8a14',
    );

    const gu = posa(
      A,
      'v1',
      (a, t) => {
        const k = s * mix(0.8, 1, a);
        return Mu(k, mix(YL(k), YH(k), t));
      },
      { nu: 6, nv: 4, c: cM },
    );

    // ali dello scudo
    const al = posa(
      A,
      'v3',
      (a, t) => {
        const k = s * mix(0.3, 1, a);
        return Mu(k, mix(yb, YS(k), t));
      },
      {
        nu: 18,
        nv: 26,
        c: cM,
        hs: [
          [0, 0],
          [0.3, 0.001],
          [0.36, 0.007],
          [1, 0],
        ],
        sfuma: 0.16,
      },
    );

    scritta(A.dec, al, 0.5, 0.42, 0.12, 0.03, 'mas', -s, -1, lo);
    vite(A, al, 0.9, 0.06);
    vite(A, al, 0.9, 0.55);
    vite(A, men, 0.5 + s * 0.47, 0.5);
    vite(A, cup, 0.5 + s * 0.44, 0.5);
    // bordo in gomma che chiude scudo e retroscudo
    A.gomma.add(
      tubo(
        [yb, ...T.map(r => r[0]).filter(y => y > yb + 0.02 && y < y1 - 0.01), y1].map(y => [
          tab(T, y, 2) - 0.005,
          y,
          s * tab(T, y, 3) * 0.982,
          0.0085,
        ]),
        N(8),
      ),
      '#0d0e0f',
    );

    // retroscudo: bauletti e parte bassa
    const In = (k, y) => {
      const z = tab(T, y, 3) * 0.975 * Math.sin((k * Math.PI) / 2);
      return [xi(y, z), y, z];
    };

    const cI = p => [1.35, p[1], 0];

    const bau = posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(K.ba, y1 - 0.085, t)),
      {
        nu: 8,
        nv: 12,
        c: cI,
        b: 0.004,
        ht: [
          [0, 0],
          [0.1, 0.006],
          [0.9, 0.006],
          [1, 0],
        ],
      },
      dk,
    );

    posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(yb, K.ba, t)),
      { nu: 8, nv: 14, c: cI },
      blk,
    );
    posa(
      A,
      'plast',
      (a, t) => In(s * mix(0.32, 0.98, a), mix(y1 - 0.085, y1 - 0.004, t)),
      { nu: 8, nv: 3, c: cI },
      blk,
    );

    if (!lo) {
      const p = bau.Q(0.5, 0.86, 0.001);
      A.metal.add(
        tornio(
          [
            [0.011, -0.002],
            [0.011, 0.003],
            [0.009, 0.004],
            [0, 0.004],
          ],
          14,
        ),
        '#8d9297',
        verso(p, bau.n(0.5, 0.86)),
      );
    }
  }

  {
    const cI = p => [1.35, p[1], 0];

    const In = (k, y) => {
      const z = tab(T, y, 3) * 0.975 * Math.sin((k * Math.PI) / 2);
      return [xi(y, z), y, z];
    };

    posa(
      A,
      'plast',
      (a, t) => In(mix(-0.32, 0.32, a), mix(yb, y1 - 0.004, t)),
      { nu: 8, nv: 20, c: cI },
      blk,
    );

    // bocca sotto il becco, fascia col nome, radiatore
    const cen = (y0, y1f) => (a, t) => {
      const k = mix(-0.3, 0.3, a);
      return Mu(k, mix(y0, y1f(k), t));
    };

    const bo = pan(cen(K.bo[3], YS), { nu: N(10), nv: N(5), c: cM, fondo: 0.035 });
    A.plast.add(bo.g, '#08090a');

    for (const t of [0.3, 0.55, 0.8]) {
      A.plast.add(
        tubo(
          [0.03, 0.25, 0.5, 0.75, 0.97].map(a => [...bo.Q(a, t, -0.012), 0.0042]),
          N(6),
        ),
        dk,
      );
    }

    const fa = posa(
      A,
      'v3',
      cen(K.bo[2], () => K.bo[3]),
      {
        nu: 14,
        nv: 7,
        c: cM,
        ht: [
          [0, 0],
          [0.5, 0.005],
          [1, 0],
        ],
      },
    );

    if (m5) {
      scritta(A.dec, men, 0.5, 0.32, 0.15, 0.0375, 'yam', -1, -1, lo);
      A.v2.add(
        pan((u, w) => men.Q(mix(0.006, 0.994, u), mix(0.76, 0.86, w), 0.0016), {
          nu: N(60),
          nv: 2,
          g: 0,
          b: 0.0008,
          sp: 0.0008,
          nofl: 1,
          c: cM,
        }).g,
      );
    } else {
      scritta(A.dec, fa, 0.5, 0.5, 0.15, 0.0375, 'yam', -1, -1, lo);
    }

    const ra = pan(
      cen(K.bo[1], () => K.bo[2]),
      { nu: N(10), nv: N(10), c: cM, fondo: 0.03 },
    );

    A.plast.add(ra.g, '#0a0b0c');
    A.metal.add(
      pan((a, t) => ra.Q(mix(0.06, 0.94, a), mix(0.05, 0.95, t), -0.026), {
        nu: 4,
        nv: 4,
        g: 0,
        b: 0.001,
        sp: 0.002,
        nofl: 1,
        c: cM,
      }).g,
      '#4a4f54',
    );

    if (!lo) {
      for (let i = 0; i < 13; i++) {
        A.metal.add(
          tubo(
            [0.06, 0.5, 0.94].map(a => [...ra.Q(a, 0.08 + i * 0.07, -0.0235), 0.0016]),
            4,
          ),
          '#7d8388',
        );
      }

      for (const a of [0.27, 0.5, 0.73]) {
        A.plast.add(
          tubo(
            [0.03, 0.5, 0.97].map(t => [...ra.Q(a, t, -0.008), 0.0035]),
            6,
          ),
          dk,
        );
      }
    }

    posa(
      A,
      'v3',
      cen(K.bo[0], () => K.bo[1]),
      { nu: 12, nv: 3, c: cM },
    );
  }

  // ===== plancia, strumenti, parabrezza =====
  {
    const r = T.at(-1);

    {
      const A0 = A;

      {
        const A = gruppi();
        A.plast.add(
          loft(
            [
              [1.075, 1.045, 1.02, 0.085],
              [1.09, 1.076, 1.03, 0.118],
              [1.16, 1.088, 1.03, 0.125],
              [1.24, 1.086, 1.03, 0.085],
              [1.292, 1.066, 1.035, 0.03],
            ],
            3.4,
            N(18),
            N(10),
          ),
          blk,
        );
        A.plast.add(
          loft(
            [
              [1.1, 1.098, 1.07, 0.088],
              [1.115, 1.13, 1.07, 0.098],
              [1.165, 1.158, 1.07, 0.1],
              [1.2, 1.15, 1.07, 0.09],
              [1.23, 1.1, 1.07, 0.07],
            ],
            4,
            N(20),
            N(10),
          ),
          dk,
        );
        const n = U3.uni([-0.62, 0.78, 0]);
        const e = U3.uni([0.78, 0.62, 0]);
        const cp = [1.1175, 1.139, 0];
        const sc1 = piatto(cp, [0, 0, 1], e, 0.168, 0.064, { c: () => [1.2, 1.05, 0] });
        A.plast.add(sc1.g, '#08090a');
        const rr = AD.cru;
        A.dec.add(
          surf(
            2,
            2,
            (u, v) => {
              const p = U3.mad(
                U3.mad(U3.mad(cp, [0, 0, 1], (u - 0.5) * 0.158), e, (0.5 - v) * 0.056),
                n,
                0.0012,
              );

              p[3] = u;
              p[4] = v;
              return p;
            },
            rr,
          ),
        );
        A.cristallo.add(
          piatto(U3.mad(cp, n, 0.002), [0, 0, 1], e, 0.164, 0.06, { c: () => [1.2, 1.05, 0] }).g,
        );
        sposta(A, A0, ...K.pl);
      }
    }

    const [xb, yb, xt, yt, wb, wt] = O.scr;

    const W = (s, t) => {
      const a = s * 2 - 1;
      const w = wb + (wt - wb) * t * t;
      const k = Math.abs(a);
      return [
        xb + (xt - xb) * t - 0.1 * a * a * (1 - 0.3 * t),
        yb +
          (yt - yb) * Math.pow(t, 0.9) -
          0.05 * a * a * t +
          0.012 * Math.max(0, 0.35 - k) * t * -1,
        w * a,
      ];
    };

    const cW = p => [p[0] - 0.3, p[1] - 0.3, 0];

    const ws = pan(W, {
      nu: N(24),
      nv: N(12),
      c: cW,
      g: 0,
      b: 0.0012,
      sp: 0.0032,
      nofl: 1,
      hs: [
        [0, 0],
        [0.22, 0],
        [0.26, 0.004],
        [0.5, 0.005],
        [0.74, 0.004],
        [0.78, 0],
        [1, 0],
      ],
      sfuma: 0.3,
    });

    A.vetro.add(ws.g);
    A.gomma.add(
      tubo(
        [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1].map(a => [...ws.Q(a, 0.012, -0.001), 0.0045]),
        N(8),
      ),
      blk,
    );
    A.plast.add(
      surf(N(20), 2, (u, v) => {
        const p = W(u, 0);
        const m = Mu((u * 2 - 1) * 0.86, y1 - 0.025);
        return [mix(p[0], m[0], v), mix(p[1] + 0.004, m[1] + 0.002, v), mix(p[2], m[2], v)];
      }),
      blk,
    );

    for (const a of [0.12, 0.36, 0.64, 0.88]) {
      vite(A, ws, a, 0.07, 0.0065);
    }
  }

  // ===== sella a sei pezze con cuciture =====
  const SE = (x, v) => {
    const t = tab(O.sella, x, 1);
    const b = tab(O.sella, x, 2);
    const w = tab(O.sella, x, 3);
    const a = v * 1.85;
    return [x, (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 0.72), w * sp(Math.sin(a), 0.72)];
  };

  const cS = p => [p[0], p[1] - 0.08, 0];
  const BR = k => K.se[1] - 0.03 * k * k;

  for (const [i, x0, x1] of [
    [0, () => K.se[0], BR],
    [1, BR, () => K.se[2]],
  ]) {
    for (const [a, b] of [
      [-1, -0.42],
      [-0.42, 0.42],
      [0.42, 1],
    ]) {
      const m = a === -0.42;

      const P = (s, t) => {
        const k = mix(a, b, t);
        return SE(mix(x0(k), x1(k), s), k);
      };

      const p = pan(P, {
        nu: N(i ? 24 : 18),
        nv: N(m ? 12 : 7),
        c: cS,
        g: 0.0006,
        b: 0.0045,
        sp: 0.009,
      });

      A.sella.add(p.g, m ? '#26272b' : '#16171a');

      for (const f of p.fl) {
        A.sella.add(f, '#050506');
      }

      if (m && !lo) {
        for (const t of [0, 1]) {
          const L = p.Ls(t);
          const k = Math.floor(L / 0.0115);
          const d = 0.0065 / p.Lt(0.5);

          for (let j = 1; j < k; j++) {
            const s = j / k;
            const A1 = p.Q(s - 0.0033 / L, t ? 1 - d : d, 0.0006);
            const B1 = p.Q(s + 0.0033 / L, t ? 1 - d : d, 0.0006);
            A.sella.add(
              griglia([
                [A1, B1],
                [
                  [A1[0], A1[1], A1[2] + 0.002],
                  [B1[0], B1[1], B1[2] + 0.002],
                ],
              ]),
              '#a3a8ad',
            );
          }
        }
      }
    }
  }

  A.plast.add(
    loft(
      O.sella.map(r => [
        r[0],
        mix(r[2], r[1], 0.55),
        Math.min(r[2] - 0.012, tab(O.corpi[0], r[0], 1) - 0.035),
        r[3] * 0.93,
      ]),
      4.5,
      N(22),
      N(20),
    ),
    blk,
  );
  // ===== fanale posteriore, portatarga =====
  A.plast.add(
    loft(
      O.stop.map(r => [r[0] + 0.006, r[1] - 0.008, r[2] + 0.008, r[3] * 0.84]),
      3.4,
      N(18),
      N(6),
    ),
    '#4d060b',
  );
  A.lente.add(loft(O.stop, 3.4, N(26), N(10)), '#d4101a');
  tappo(A.plast, O.stop[0], 3.4, N(18), '#4d060b', 0.012, 0.84);

  {
    const A0 = A;

    {
      const A = gruppi();

      for (const s of [1, -1]) {
        A.luce.add(
          tubo(
            [
              [-0.186, 0.915, s * 0.018, 0.003],
              [-0.166, 0.912, s * 0.05, 0.0042],
              [-0.13, 0.902, s * 0.074, 0.0045],
              [-0.088, 0.888, s * 0.079, 0.004],
            ],
            N(6),
          ),
          '#ff4534',
        );
        A.luce.add(
          tubo(
            [
              [-0.165, 0.884, s * 0.012, 0.003],
              [-0.152, 0.876, s * 0.048, 0.004],
              [-0.115, 0.862, s * 0.074, 0.004],
            ],
            N(6),
          ),
          '#ff3323',
        );
      }

      sposta(A, A0, ...K.lu);
    }
  }

  if (!np) {
    const A0 = A;

    {
      const A = gruppi();
      const ang = Math.atan2(-0.27, -0.2);
      const pt = [-0.075, 0.805];
      A.plast.add(
        loft(
          [
            [-0.02, 0.02, -0.02, 0.05],
            [0.1, 0.016, -0.012, 0.034],
            [0.22, 0.013, -0.01, 0.03],
            [0.33, 0.014, -0.008, 0.062],
            [0.36, 0.004, -0.006, 0.055],
          ],
          4,
          N(16),
          N(8),
        ),
        blk,
        M(pt[0], pt[1], 0, 0, 0, ang),
      );
      const e = U3.uni([-0.34, -0.9, 0]);
      const n = U3.uni([-0.9, 0.34, 0]);
      const c = [-0.292, 0.55, 0];
      const bk = () => [0, 0.6, 0];
      A.plast.add(piatto(c, [0, 0, 1], e, 0.19, 0.19, { c: bk, b: 0.003, sp: 0.006 }).g, blk);

      const tg = piatto(U3.mad(c, n, 0.003), [0, 0, 1], e, 0.172, 0.172, {
        c: bk,
        b: 0.0012,
        sp: 0.002,
      });

      A.metal.add(tg.g, '#eceeea');
      A.dec.add(
        surf(
          2,
          2,
          (u, v) => {
            const p = U3.mad(
              U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * 0.164), e, (v - 0.5) * 0.164),
              n,
              0.0042,
            );

            p[3] = u;
            p[4] = v;
            return p;
          },
          AD.tar,
        ),
      );

      for (const s of [1, -1]) {
        vite(A, tg, 0.5 + s * 0.36, 0.1, 0.005);
        const ax = [-0.245, 0.64, s * 0.035];
        A.plast.add(
          tubo(
            [
              [...ax, 0.008],
              [-0.25, 0.645, s * 0.075, 0.006],
              [-0.255, 0.648, s * 0.1, 0.009],
            ],
            N(8),
          ),
          blk,
        );

        const FR = (u, v) => {
          const a = u * Math.PI * 2;
          const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 2.4)), 0.45);
          return [
            -0.26 + Math.cos(a) * 0.015 * k,
            0.648 + Math.sin(a) * 0.0115 * k,
            s * (0.09 + v * 0.066),
          ];
        };

        A.lente.add(surf(N(14), N(10), FR), '#ff8a14');
        A.luce.add(
          tubo(
            [
              [-0.26, 0.648, s * 0.105, 0.003],
              [-0.26, 0.648, s * 0.142, 0.003],
            ],
            6,
          ),
          '#c96a08',
        );
      }

      A.lente.add(piatto([-0.262, 0.655, 0], [0, 0, 1], e, 0.05, 0.02, { c: bk }).g, '#c01018');
      sposta(A, A0, ...K.tg);
    }
  }

  // ===== meccanica =====
  for (const s of [-1, 1]) {
    A.metal.add(
      loft(
        [
          [-0.05, 0.31, 0.255, 0.016],
          [-0.02, 0.33, 0.24, 0.021],
          [0.06, 0.345, 0.262, 0.019],
          [0.26, 0.4, 0.318, 0.02],
          [0.42, 0.43, 0.335, 0.024],
          [0.5, 0.425, 0.34, 0.022],
        ],
        4.5,
        N(16),
        N(12),
      ),
      sc,
      M(0, 0, s * 0.125),
    );
    A.metal.add(
      tornio(
        [
          [0.026, -0.004],
          [0.026, 0.006],
          [0.022, 0.01],
          [0.014, 0.01],
          [0.012, 0.004],
          [0, 0.004],
        ],
        N(18),
      ),
      '#b9bec2',
      verso([0, O.R[1], s * 0.146], [0, 0, s]),
    );
    A.metal.add(
      tornio(
        [
          [0.092, -0.03],
          [0.092, 0.004],
          [0.086, 0.012],
          [0.07, 0.014],
          [0.064, 0.006],
          [0.034, 0.006],
          [0.03, 0.013],
          [0, 0.014],
        ],
        N(34),
      ),
      K.cop,
      verso([0.545, 0.425, s * 0.176], [0, 0, s]),
    );

    if (!lo) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3;
        A.metal.add(
          tornio(
            [
              [0.006, -0.002],
              [0.006, 0.004],
              [0.0035, 0.004],
              [0.0035, 0.001],
              [0, 0.001],
            ],
            8,
          ),
          '#b4b9bd',
          verso([0.545 + Math.cos(a) * 0.078, 0.425 + Math.sin(a) * 0.078, s * 0.19], [0, 0, s]),
        );
      }

      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.5;
        A.metal.add(
          pan(
            (u, v) => [
              0.545 +
                Math.cos(a) * mix(0.02, 0.07, u) -
                Math.sin(a) * (v - 0.5) * mix(0.017, 0.024, u),
              0.425 +
                Math.sin(a) * mix(0.02, 0.07, u) +
                Math.cos(a) * (v - 0.5) * mix(0.017, 0.024, u),
              s * 0.193,
            ],
            { nu: 2, nv: 2, g: 0, b: 0.002, sp: 0.012, nofl: 1, c: () => [0.545, 0.425, 0] },
          ).g,
          '#8d9297',
        );
      }
    }
  }

  A.metal.add(
    loft(
      [
        [0.38, 0.4, 0.27, 0.1],
        [0.42, 0.42, 0.24, 0.125],
        [0.6, 0.42, 0.235, 0.13],
        [0.74, 0.4, 0.25, 0.12],
        [0.78, 0.37, 0.28, 0.09],
      ],
      5,
      N(18),
      N(12),
    ),
    '#7a7f84',
  );
  A.metal.add(
    tornio(
      [
        [0.05, -0.1],
        [0.058, -0.09],
        [0.058, 0.09],
        [0.05, 0.1],
        [0, 0.1],
      ],
      N(18),
    ),
    '#8d9296',
    verso([0.78, 0.32, 0], [0.99, 0.12, 0]),
  );
  A.metal.add(
    tornio(
      [
        [0.075, -0.012],
        [0.1, -0.012],
        [0.104, 0],
        [0.1, 0.012],
        [0.075, 0.012],
      ],
      N(36),
    ),
    '#3a3d41',
    verso([0, O.R[1], -0.096], [0, 0, 1]),
  ); // corona della cinghia
  A.gomma.add(
    surf(N(40), 3, (u, v) => {
      const a = -1.66 + u * 3.32 + Math.PI;
      const cx = 0.0;
      return [Math.cos(a) * 0.108, O.R[1] + Math.sin(a) * 0.108, -0.096 + (v - 0.5) * 0.022];
    }),
    '#101112',
  );

  for (const y of [1, -1]) {
    A.gomma.add(
      surf(6, 2, (u, v) => [
        mix(-0.01, 0.5, u),
        mix(O.R[1] + y * 0.108, 0.4 + y * 0.045, u),
        -0.096 + (v - 0.5) * 0.022,
      ]),
      '#101112',
    );
  }

  A.metal.add(
    tubo(
      [
        [0.5, 0.27, -0.08, 0.011],
        [0.47, 0.16, -0.13, 0.0105],
        [0.44, 0.05, -0.19, 0.011],
      ],
      N(10),
    ),
    dk,
  );
  A.metal.add(
    tornio(
      [
        [0.018, -0.004],
        [0.02, 0],
        [0.018, 0.004],
        [0, 0.004],
      ],
      N(12),
    ),
    dk,
    verso([0.44, 0.047, -0.19], [0, 1, -0.15]),
  );
  // pinza posteriore
  const pinza = (...a) => pinzaF(N, lo, ...a);
  pinza(A, 0.1, O.R[1] + 0.045, 0.064, -1.1, K.pz);

  // ===== scarico: collettore, fascette, corpo, paracalore, staffa, uscita cava =====
  const canna = P => {
    const L = P.length - 1;
    const tt = P.map((p, i) => [i, ...p]);
    const V = (v, k) => tab(tt, v * L, k);

    return (v, a, dr = 0) => {
      const e = 0.004;

      const d = new THREE.Vector3(
        V(v + e, 1) - V(v - e, 1),
        V(v + e, 2) - V(v - e, 2),
        V(v + e, 3) - V(v - e, 3),
      ).normalize();

      const A1 = new THREE.Vector3(0, 0, 1).cross(d).normalize();
      const B1 = d.clone().cross(A1);
      const r = V(v, 4) + dr;
      return [
        V(v, 1) + (A1.x * Math.cos(a) + B1.x * Math.sin(a)) * r,
        V(v, 2) + (A1.y * Math.cos(a) + B1.y * Math.sin(a)) * r,
        V(v, 3) + (A1.z * Math.cos(a) + B1.z * Math.sin(a)) * r,
      ];
    };
  };

  {
    const TB = K.TB;
    const SI = K.SI;
    const F1 = canna(TB);
    const F2 = canna(SI);

    const giro = (F, n, v0, v1, m, dr = 0) =>
      surf(N(n), N(m), (u, v) => F(mix(v0, v1, v), u * Math.PI * 2, dr));

    A.metal.add(giro(F1, 18, 0, 1, 22), K.col[0]);
    A.metal.add(giro(F2, 28, 0, 1, 26), K.col[1]);

    const fasc = (F, v, w, col = '#b7bcc0') => {
      A.metal.add(
        griglia(
          [
            [-w, 0.0002],
            [-w, 0.0028],
            [w, 0.0028],
            [w, 0.0002],
          ].map(([d, r]) =>
            Array.from({ length: N(28) + 1 }, (_, i) => F(v + d, (i / N(28)) * Math.PI * 2, r)),
          ),
        ),
        col,
      );

      if (!lo) {
        const p = F(v, 2.2, 0.008);
        const q1 = F(v, 2.2, 0.02);
        A.metal.add(
          tornio(
            [
              [0.005, -0.012],
              [0.005, 0.012],
              [0.0032, 0.012],
              [0.003, 0.009],
              [0, 0.009],
            ],
            8,
          ),
          '#d4d8db',
          verso(
            p,
            U3.cr(U3.uni(U3.sub(q1, p)), U3.uni(U3.sub(F(v + 0.02, 2.2), F(v - 0.02, 2.2)))),
          ),
        );
      }
    };

    fasc(F1, 0.9, 0.022);
    fasc(F2, 0.3, 0.011);
    fasc(F2, 0.86, 0.011);

    const par = pan((s, t) => F2(mix(0.36, 0.8, s), mix(0.95, 2.95, t), 0.007), {
      nu: N(16),
      nv: N(10),
      c: p => [p[0], p[1], 0.12],
      b: 0.002,
      g: 0,
      sp: 0.005,
      nofl: 1,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.003],
        [0.66, 0.003],
        [0.7, 0],
        [1, 0],
      ],
    });

    A.plast.add(par.g, '#101113');

    if (!lo) {
      for (let i = 0; i < 4; i++) {
        A.metal.add(
          pan(
            (s, t) =>
              par.Q(0.2 + i * 0.17 + s * 0.05 + (t - 0.5) * 0.06, mix(0.42, 0.58, t), 0.0008),
            { nu: 2, nv: 3, g: 0, b: 0.0008, sp: 0.001, nofl: 1 },
          ).g,
          '#8b9095',
        );
      }
    }

    for (const a of [0.05, 0.95]) {
      for (const t of [0.12, 0.88]) {
        vite(A, par, a, t, 0.0045);
      }
    }

    scritta(A.dec, par, 0.52, 0.2, 0.0, 0.0, 'mal', 1, 1, 1);
    // uscita cava
    const a = SI.at(-2);
    const b = SI.at(-1);
    const d = U3.uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    A.metal.add(
      tornio(
        [
          [0.052, 0],
          [0.05, 0.008],
          [0.04, 0.013],
          [0.034, 0.013],
          [0.034, 0.038],
          [0.0325, 0.041],
          [0.0295, 0.041],
          [0.0285, 0.037],
          [0.0285, -0.018],
        ],
        lo ? 12 : 26,
      ),
      '#c3c8cc',
      verso(b.slice(0, 3), d),
    );
    A.plast.add(
      tornio(
        [
          [0.0272, 0.034],
          [0.026, -0.02],
          [0, -0.02],
        ],
        lo ? 12 : 26,
      ),
      '#040404',
      verso(b.slice(0, 3), d),
    );
    // staffa verso il telaio
    const p0 = F2(0.55, -0.9, 0);

    const st = pan(
      (s, t) => [
        mix(p0[0] - 0.005, K.st[0], s) + (t - 0.5) * mix(0.03, 0.05, s),
        mix(p0[1] + 0.0, K.st[1], s) + (t - 0.5) * 0.012,
        mix(p0[2], K.st[2], s),
      ],
      { nu: 4, nv: 2, g: 0, b: 0.0015, sp: 0.006, nofl: 1, c: () => [0.2, 0.3, 0.2] },
    );

    A.metal.add(st.g, '#2a2d30');
    vite(A, st, 0.12, 0.5, 0.006);
  }

  if (tb) {
    geoTurbo(A.metal, O, 0.72, 0.27, O.mari[0], lo, N);
  }

  // ===== sterzo: origine a terra sotto il perno anteriore =====
  const W = O.wb;
  const R0 = O.R[0];
  const [pr, a0, a1, pw] = O.par;
  const cR = p => [0, R0, 0];

  const pf = posa(
    Z,
    'v1',
    (s, t) => {
      const th = (mix(a0, a1, s) * Math.PI) / 180;
      const a = ((t * 2 - 1) * Math.PI) / 2;
      const k = Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.9));
      const r = pr + 0.02 * k - 0.045 * Math.pow(Math.abs(Math.sin(a)), 3);
      return [
        Math.cos(th) * r,
        R0 + Math.sin(th) * r,
        pw * (0.72 + 0.28 * k) * sp(Math.sin(a), 0.8),
      ];
    },
    {
      nu: 26,
      nv: 18,
      c: cR,
      sp: 0.004,
      g: 0,
      b: 0.0018,
      nofl: 1,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.0045],
        [0.66, 0.0045],
        [0.7, 0],
        [1, 0],
      ],
      sfuma: 0.3,
    },
  );

  Z.plast.add(
    surf(N(20), N(10), (u, v) => pf.Q(mix(0.03, 0.97, u), mix(0.03, 0.97, v), -0.0045)),
    '#0a0b0c',
  );

  for (const s of [1, -1]) {
    scritta(Z.dec, pf, 0.5, 0.5 + s * 0.3, 0.15, 0.0375, 'yaf', -s, s, lo);
  }

  const [fx, fy, fz] = O.forc;

  for (const s of [-1, 1]) {
    const P0 = [-0.012, R0, s * fz];
    const P1 = [fx - W, fy, s * fz];
    const d = U3.uni(U3.sub(P1, P0));
    const l = U3.len(U3.sub(P1, P0));
    const V = verso(P0, d);

    if (m5) {
      Z.metal.add(
        tornio(
          [
            [0.019, 0.0],
            [0.0265, 0.02],
            [0.0265, l * 0.3],
            [0.0285, l * 0.31],
            [0.0285, l * 0.43],
            [0.025, l * 0.44],
            [0.018, l * 0.445],
          ],
          N(20),
        ),
        '#a4a8ac',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.0185, l * 0.43],
            [0.0185, l * 0.98],
          ],
          N(16),
        ),
        '#d9dcdf',
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0185, l * 0.437],
            [0.024, l * 0.44],
            [0.0225, l * 0.465],
            [0.0187, l * 0.47],
          ],
          N(14),
        ),
        '#0d0e0f',
        V,
      );
    } else {
      Z.metal.add(
        tornio(
          [
            [0.0165, 0.02],
            [0.0165, l * 0.5],
          ],
          N(16),
        ),
        '#d9dcdf',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.018, l * 0.44],
            [0.0265, l * 0.445],
            [0.0275, l * 0.46],
            [0.0275, l * 0.485],
            [0.025, l * 0.49],
            [0.0255, l * 0.62],
            [0.0265, l * 0.63],
            [0.0265, l * 0.97],
            [0.022, l],
          ],
          N(20),
        ),
        O.forc[4],
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0168, l * 0.425],
            [0.021, l * 0.428],
            [0.022, l * 0.442],
            [0.018, l * 0.445],
          ],
          N(14),
        ),
        '#0d0e0f',
        V,
      );
    }

    Z.metal.add(
      loft(
        [
          [-0.03, 0.02, -0.02, 0.018],
          [-0.01, 0.03, -0.026, 0.023],
          [0.05, 0.026, -0.024, 0.022],
          [0.075, 0.017, -0.017, 0.018],
        ],
        3.5,
        N(14),
        N(8),
      ),
      '#34373b',
      V.clone().multiply(M(0, 0, 0, 0, 0, Math.PI / 2)),
    );
    Z.metal.add(
      tornio(
        [
          [0.013, 0],
          [0.013, 0.008],
          [0.01, 0.01],
          [0.007, 0.01],
          [0.006, 0.005],
          [0, 0.005],
        ],
        N(12),
      ),
      '#c9ced2',
      verso([-0.005, R0, s * (fz + 0.02)], [0, 0, s]),
    );

    if (O.disc < 2 && s > 0) {
      Z.metal.add(
        tubo(
          [
            [-0.03, R0 + 0.045, s * (fz - 0.002), 0.009],
            [-0.05, R0 + 0.052, s * 0.08, 0.008],
          ],
          6,
        ),
        sc,
      );
    } else {
      pinza(Z, -0.088, R0 + 0.078, s * 0.064, 0.98, K.pz);
      Z.metal.add(
        tubo(
          [
            [-0.03, R0 + 0.045, s * (fz - 0.002), 0.009],
            [-0.06, R0 + 0.06, s * 0.078, 0.008],
          ],
          N(8),
        ),
        '#34373b',
      );
    }

    const q0 = pf.Q(0.62, 0.5 + s * 0.36, -0.004);
    const q1 = [P0[0] + d[0] * l * 0.47 + 0.02, P0[1] + d[1] * l * 0.47, s * fz];
    Z.plast.add(
      pan(
        (a, t) => [
          mix(q0[0], q1[0], a) + (t - 0.5) * d[0] * mix(0.016, 0.034, a),
          mix(q0[1], q1[1], a) + (t - 0.5) * d[1] * mix(0.016, 0.034, a),
          mix(q0[2], q1[2], a),
        ],
        { nu: 3, nv: 2, g: 0, b: 0.0015, sp: 0.005, nofl: 1, c: () => [0, 0.6, 0] },
      ).g,
      blk,
    );

    if (O.disc < 2 && s > 0) {
      continue;
    }

    // tubo freno: dalla pinza alla forcella, poi dentro il muso
    Z.gomma.add(
      tubo(
        [
          [-0.105, R0 + 0.105, s * 0.07, 0.0036],
          [-0.135, R0 + 0.17, s * 0.078, 0.0036],
          [P0[0] + d[0] * l * 0.55 - 0.026, P0[1] + d[1] * l * 0.55, s * (fz + 0.012), 0.0036],
          [P0[0] + d[0] * l * 0.95 - 0.03, P0[1] + d[1] * l * 0.95, s * fz * 0.9, 0.0036],
        ],
        N(6),
      ),
      '#0b0b0c',
    );

    if (!lo) {
      Z.metal.add(
        tornio(
          [
            [0.0065, -0.004],
            [0.0065, 0.004],
            [0, 0.004],
          ],
          8,
        ),
        '#c9a23a',
        verso([-0.105, R0 + 0.108, s * 0.07], [0, 1, 0]),
      );
    }
  }

  Z.metal.add(
    tornio(
      [
        [0.0105, -fz - 0.02],
        [0.0105, fz + 0.02],
      ],
      N(12),
    ),
    '#cfd3d6',
    verso([0, R0, 0], [0, 0, 1]),
  );
  Z.metal.add(
    loft(
      [
        [-0.035, 0.018, -0.018, fz + 0.03],
        [0, 0.024, -0.024, fz + 0.034],
        [0.03, 0.016, -0.016, fz + 0.028],
      ],
      5,
      N(16),
      N(6),
    ),
    sc,
    M(fx - W, fy - 0.01, 0),
  );
  // manubrio, manopole, leve, pompe
  manubrio(Z, O.pil.g, W, N, lo, sc);
  return (geoCache[key] = { corpo: chiudi(A), sterzo: chiudi(Z) });
}

function geoTurbo(G, O, X, Y, S0, lo, N) {
  const Z = 0.25;
  G.add(
    tornio(
      [
        [0.026, -0.03],
        [0.034, -0.026],
        [0.034, 0.0],
        [0.03, 0.012],
        [0.034, 0.028],
        [0.031, 0.034],
        [0.025, 0.028],
        [0.02, -0.01],
        [0, -0.012],
      ],
      N(24),
    ),
    '#d9dde0',
    verso([X, Y, Z + 0.012], [0, 0, 1]),
  );

  const chi = (z, r, c) =>
    G.add(
      surf(N(30), N(12), (u, v) => {
        const a = u * Math.PI * 2;
        const b = v * Math.PI * 2;
        const k = 0.62 + 0.38 * u;
        const q = r * k;
        return [
          X + Math.cos(a) * (0.05 + Math.cos(b) * q),
          Y + Math.sin(a) * (0.05 + Math.cos(b) * q),
          z + Math.sin(b) * q,
        ];
      }),
      c,
    );

  chi(Z, 0.03, '#c4c8cc');
  chi(Z - 0.075, 0.028, '#7a5a42');
  G.add(
    tornio(
      [
        [0.03, -0.03],
        [0.026, 0],
        [0.03, 0.03],
      ],
      N(16),
    ),
    '#6d7276',
    verso([X, Y, Z - 0.037], [0, 0, 1]),
  );
  const fx = O.sh[1][1];
  G.add(
    tubo(
      [
        [X, Y + 0.055, Z - 0.01, 0.021],
        [X + 0.14, Y + 0.05, Z + 0.005, 0.021],
        [X + 0.32, Y + 0.02, 0.21, 0.021],
        [fx - 0.02, 0.3, 0.1, 0.021],
      ],
      N(12),
    ),
    '#b9bec3',
  );
  G.add(
    tubo(
      [
        [S0[0], S0[1] - 0.03, S0[2], 0.022],
        [X - 0.08, Y - 0.02, 0.16, 0.022],
        [X, Y - 0.03, Z - 0.08, 0.024],
      ],
      N(12),
    ),
    '#8a6a50',
  );

  if (!lo) {
    for (const [x, y, z] of [
      [X + 0.03, Y + 0.056, Z - 0.008],
      [X + 0.27, Y + 0.029, 0.222],
    ]) {
      G.add(
        tornio(
          [
            [0.0212, -0.006],
            [0.0235, -0.006],
            [0.0235, 0.006],
            [0.0212, 0.006],
          ],
          18,
        ),
        '#e2e5e7',
        verso([x, y, z], [1, -0.15, -0.1]),
      );
    }
  }

  const c = [fx + 0.03, 0.355, 0];
  G.add(
    piatto(c, [0, 0, 1], [-0.08, 1, 0], 0.24, 0.17, { c: () => [1, 0.35, 0], b: 0.003, sp: 0.03 })
      .g,
    '#aeb4b9',
  );

  if (!lo) {
    for (let i = 0; i < 10; i++) {
      G.add(box(0.004, 0.003, 0.225), '#6d7378', M(c[0] + 0.002, 0.283 + i * 0.016, 0));
    }
  }

  for (const s of [1, -1]) {
    G.add(
      tornio(
        [
          [0.018, -0.075],
          [0.022, -0.07],
          [0.022, 0.07],
          [0.018, 0.075],
          [0, 0.075],
        ],
        N(12),
      ),
      '#9aa0a5',
      verso([c[0] - 0.015, 0.355, s * 0.122], [-0.08, 1, 0]),
    );
  }
}

// ruote rifinite: gomma con battistrada, canale, razze smussate, dischi forati
function ruotaFine(fr, lo, mo) {
  const key = 'F' + fr + lo + mo;

  if (wheelG[key]) {
    return wheelG[key];
  }

  const MO = mo === 'phantom' ? PHANTOM : MAXI[mo] || PIC[mo];
  const R = MO.R[fr ? 0 : 1];
  const w = MO.w[fr ? 0 : 1];
  const rr = MO.rr;
  const n = lo ? 24 : 44;
  const T = new Geo();
  const C = new Geo();
  const B = new Geo();
  const asse = M(0, 0, 0, Math.PI / 2);
  const lat = (pr, s = n) => tornio(pr, s);
  const pt = [];

  for (let i = 0; i <= 10; i++) {
    const a = ((i / 10) * 2 - 1) * 1.18;
    pt.push([
      R - 0.052 + 0.052 * Math.pow(Math.cos(a * 0.98), 0.62),
      ((w * Math.sin(a)) / Math.sin(1.18)) * 0.985,
    ]);
  }

  T.add(lat(pt), '#1b1c1d', asse);

  for (const s of [1, -1]) {
    const a = pt.at(s > 0 ? -1 : 0);
    B.add(
      lat([
        [a[0], s * w * 0.985],
        [a[0] - 0.008, s * w * 1.0],
        [mix(rr, a[0], 0.62), s * w * 0.985],
        [mix(rr, a[0], 0.55), s * w * 0.998],
        [mix(rr, a[0], 0.3), s * w * 0.93],
        [rr + 0.004, s * w * 0.8],
        [rr - 0.004, s * w * 0.76],
      ]),
      '#17181a',
      asse,
    );
  }

  C.add(
    lat([
      [rr + 0.003, -w * 0.8],
      [rr + 0.004, -w * 0.74],
      [rr - 0.006, -w * 0.7],
      [rr - 0.012, -w * 0.5],
      [rr - 0.02, -w * 0.3],
      [rr - 0.022, 0],
      [rr - 0.02, w * 0.3],
      [rr - 0.012, w * 0.5],
      [rr - 0.006, w * 0.7],
      [rr + 0.004, w * 0.74],
      [rr + 0.003, w * 0.8],
    ]),
    null,
    asse,
  );
  const rz = MO.rz || 1;
  const cu = MO.cu ?? 0.35;

  const sez =
    rr > 0.17
      ? [
          [0.024, 0.026, 0.031],
          [0.055, 0.0175, 0.024],
          [0.11, 0.0125, 0.0165],
          [rr - 0.045, 0.014, 0.0165],
          [rr - 0.017, 0.023, 0.024],
        ]
      : [
          [0.024, 0.024, 0.028],
          [rr * 0.36, 0.017 * rz, 0.022],
          [rr * 0.6, 0.0135 * rz, 0.0165],
          [rr * 0.8, 0.0145 * rz, 0.0165],
          [rr - 0.014, 0.022 * rz, 0.024],
        ];

  for (let i = 0; i < MO.raz; i++) {
    const a0 = (i * Math.PI * 2) / MO.raz;

    const R1 = sez.map(([r, h, t]) => {
      const a = a0 + cu * (r / rr) * (r / rr);
      const c = Math.cos(a);
      const d = Math.sin(a);
      return [
        [h, t * 0.4],
        [h * 0.5, t],
        [-h * 0.5, t],
        [-h, t * 0.4],
        [-h, -t * 0.4],
        [-h * 0.5, -t],
        [h * 0.5, -t],
        [h, -t * 0.4],
        [h, t * 0.4],
      ].map(([y, z]) => [c * r - d * y, d * r + c * y, z]);
    });

    C.add(netta(griglia(R1)));
  }

  C.add(
    lat(
      [
        [0.0, 0.036],
        [0.026, 0.036],
        [0.031, 0.032],
        [0.034, 0.02],
        [0.034, -0.02],
        [0.031, -0.032],
        [0.026, -0.036],
        [0, -0.036],
      ],
      lo ? 16 : 28,
    ),
    null,
    asse,
  );

  if (!lo) {
    C.add(
      tornio(
        [
          [0.0035, 0],
          [0.0045, 0.012],
          [0.003, 0.022],
          [0, 0.022],
        ],
        8,
      ),
      null,
      verso(
        [(rr - 0.02) * Math.cos(0.42), (rr - 0.02) * Math.sin(0.42), 0.012],
        [-Math.cos(0.42), -Math.sin(0.42), 0.5],
      ),
    );
  }

  const met = new Geo();
  const ro = MO.dr || (fr ? MO.df || 0.134 : 0.12);
  const ri = ro - 0.044;
  const dz = MO.dz || 0.064;
  const lati = fr ? (MO.disc < 2 ? [-1] : [-1, 1]) : MO.dr ? [] : [1];

  if (!fr && MO.dr) {
    met.add(
      tornio(
        [
          [0.03, -0.034],
          [0.078, -0.034],
          [0.084, -0.028],
          [0.084, -0.012],
          [0.05, -0.004],
          [0.03, -0.004],
        ],
        lo ? 16 : 30,
      ),
      '#8b9095',
      asse,
    );
  }

  for (const s of lati) {
    const z = s * dz - 0.002;

    if (lo) {
      met.add(new THREE.RingGeometry(ri, ro, 36, 1), '#c3c8cc', M(0, 0, z + 0.002));
    } else {
      const sh = new THREE.Shape();

      const giro = (p, q, n) =>
        p.setFromPoints(
          Array.from(
            { length: n },
            (_, i) =>
              new THREE.Vector2(Math.cos((i / n) * 6.28319) * q, Math.sin((i / n) * 6.28319) * q),
          ),
        );

      giro(sh, ro, 44);
      const h0 = new THREE.Path();
      giro(h0, ri, 30);
      sh.holes.push(h0);

      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 13; i++) {
          const a = (i / 13) * Math.PI * 2 + r * 0.16;
          const h = new THREE.Path();
          h.absarc(
            Math.cos(a) * (ri + 0.011 + r * 0.011),
            Math.sin(a) * (ri + 0.011 + r * 0.011),
            0.0031,
            0,
            Math.PI * 2,
            true,
          );
          sh.holes.push(h);
        }
      }

      met.add(
        new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false, curveSegments: 3 }),
        '#c3c8cc',
        M(0, 0, z),
      );
    }

    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4 + 0.2;
      const c = Math.cos(a);
      const d = Math.sin(a);
      met.add(
        netta(
          griglia(
            [
              [0.03, 0.013, 0.006],
              [ri * 0.6, 0.007, 0.004],
              [ri + 0.006, 0.011, 0.0045],
            ].map(([r, h, t]) =>
              [
                [h, t],
                [-h, t],
                [-h, -t],
                [h, -t],
                [h, t],
              ].map(([y, k]) => [c * r - d * y, d * r + c * y, z + 0.002 + k]),
            ),
          ),
        ),
        '#2c2f33',
      );
      met.add(
        tornio(
          [
            [0.0065, -0.007],
            [0.0065, 0.007],
            [0.004, 0.0085],
            [0, 0.0085],
          ],
          lo ? 6 : 10,
        ),
        '#b98a22',
        verso([c * (ri + 0.003), d * (ri + 0.003), z + 0.002], [0, 0, s]),
      );
    }
  }

  // gomme da pista: niente disegno
  if (MO.liscia) {
    T.u.fill(0);
  }

  const bd = B.build();
  uvCassa(bd, 16);
  return (wheelG[key] = { tyre: T.build(), fianco: bd, rim: C.build(), met: met.build() });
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

    if (okTeam(look.te)) {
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
      const t = new THREE.Mesh(q.build(), toppa(look.te));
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
// Pannelli ritagliati dalle superfici originali con le stesse coordinate di texture: colori, numeri
// e sponsor non cambiano.
// Fari, frecce e griglie sono fori veri: la sagoma in FORI toglie la vernice dalla texture e guida
// l'incavo in 3D.
const PIC = {};

{
  const pil = { h: [0.22, 0.955], g: [PX(812), PY(142), 0.285], f: [0.6, 0.42, 0.135] };
  const b = { wb: WB, pic: 1, disc: 1, dr: 0.1, dz: 0.045, fx: 0, pil };
  PIC.zip = { ...b, R: [0.207, 0.211], w: [0.05, 0.06], rr: 0.127, raz: 5, rz: 1.35, cu: 0.9 };

  const X = {
    sfera: { rz: 2.6, cu: 0 },
    free: { rz: 0.95, cu: 0.1 },
    scarabeo: { rz: 0.95, cu: 0 },
    runner: { rz: 1.7, cu: 0.35 },
  };

  for (const k in X) {
    const F = FORME[k];
    PIC[k] = {
      ...b,
      R: F.R,
      w: F.w,
      fx: F.fx,
      raz: F.raz,
      rr: F.R[0] - (k === 'runner' ? 0.083 : k === 'sfera' ? 0.08 : 0.062),
      ...X[k],
    };
  }
}

Object.assign(MAXI.sh300, { pic: 1, cu: 0.12 });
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

const DP = { tar: [0, 0, 0.5, 1], cru: [0.5, 0, 0.5, 0.5] };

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

// molla elicoidale tra due punti
function molla(G, a, b, R, r, giri, col, lo) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const L = d.length();
  d.normalize();
  const X = new THREE.Vector3(0, 0, 1).cross(d).normalize();
  const Y = d.clone().cross(X);
  const n = lo ? Math.ceil(giri * 0.6) : giri;
  G.add(
    surf(lo ? 3 : 5, n * (lo ? 7 : 11), (u, v) => {
      const q = v * n * 6.28319;
      const e = u * 6.28319;
      const ra = R + Math.cos(e) * r;
      const h = v * L + Math.sin(e) * r;
      return [0, 1, 2].map(
        k =>
          A.getComponent(k) +
          d.getComponent(k) * h +
          (X.getComponent(k) * Math.cos(q) + Y.getComponent(k) * Math.sin(q)) * ra,
      );
    }),
    col,
  );
}

function geoPic(look, lo, tb) {
  const mo = look.f;
  const sh = mo === 'sh300';
  const zip = !FORME[mo] && !sh;
  // il bicilindrico Cristofolini si riconosce dalla cilindrata
  const cil = zip && look.cc === 160 ? 2 : 1;
  // con il MyChron lo strumento di serie non c'è: al suo posto la sede
  const mc = look.mc && !sh;
  const f = mo;
  const ro = look.r;

  const key =
    'P' +
    f +
    '_' +
    ro +
    (lo ? 'l' : '') +
    (sh && tb ? 't' : '') +
    (look.np && !zip ? 'n' : '') +
    (cil > 1 ? 'c' + cil : '') +
    (mc ? 'm' : '');

  if (geoCache[key]) {
    return geoCache[key];
  }

  const O = sh ? MAXI.sh300 : PIC[zip ? 'zip' : mo];
  const MO = FORME[f];
  const A = gruppi();
  const Z = gruppi();
  const q = lo ? 0.42 : 0.86;
  const N = n => Math.max(4, Math.round(n * q));
  const blk = '#17181a';
  const dk = '#232528';
  const W = O.wb;
  const run = mo === 'runner';

  const posa = (G, grp, P, o = {}, col) => {
    const p = pan(P, { ...o, nu: N(o.nu || 16), nv: N(o.nv || 10) });
    G[grp].add(p.g, grp === 'ver' ? null : col || blk);

    for (const e of p.fl) {
      G.plast.add(e, '#060607');
    }

    return p;
  };

  const vite = (G, p, s, t, r = 0.0046) => {
    if (lo) {
      return;
    }

    G.metal.add(
      tornio(
        [
          [r, -0.001],
          [r * 0.86, 0.0026],
          [r * 0.5, 0.0026],
          [0, 0.0002],
        ],
        8,
      ),
      '#a9aeb3',
      verso(p.Q(s, t, 0.0002), p.n(s, t)),
    );
  };

  // ===== superfici di partenza =====
  const T = sh ? O.sh : SHIELD[f];
  const y0 = T[0][0];
  const y1 = T.at(-1)[0];
  const BU = sh ? 0.9 : BULGE[f];
  const yv = v => (sh ? y1 + (y0 - y1) * v : 206 + 428 * v);
  const vy = y => (sh ? (y1 - y) / (y1 - y0) : (y - 206) / 428);
  const rib = t => 0.0048 * (1 - liscia(0.5, 0.6, Math.abs(t)));

  const Sc = (t, v) => {
    const y = yv(v);
    const w = tab(T, y, 3);
    const a = (t * Math.PI) / 2;
    const z = w * Math.sin(a);
    const cx = tab(T, y, 1);
    const ex = tab(T, y, 2);
    const c = Math.pow(Math.max(0, Math.cos(a)), BU);
    const e = rib(t) * liscia(0, 0.12, v) * liscia(0, 0.12, 1 - v);
    return sh
      ? [ex + (cx - ex) * c + e, y, z, (1 - t) / 2, v]
      : [
          PX(ex + (cx - ex) * c - tab(T, y, 5) * Math.exp(-Math.pow(z / 0.095, 4))) + e,
          PY(y),
          z,
          (1 - t) / 2,
          v,
        ];
  };

  const Si = (t, v) => {
    const y = yv(v);
    const w = tab(T, y, 3) * 0.975;
    const a = (t * Math.PI) / 2;
    const ex = tab(T, y, 2);
    return sh
      ? [ex - 0.012 - 0.03 * Math.cos(a), y, w * Math.sin(a)]
      : [
          PX(ex - (ex - tab(T, y, 4)) * Math.pow(Math.max(0, Math.cos(a)), 0.35) - 1),
          PY(y),
          w * Math.sin(a),
        ];
  };

  const FS = (z, y) => Sc((Math.asin(clamp(z / tab(T, y, 3), -0.999, 0.999)) * 2) / Math.PI, vy(y));
  const D = sh ? null : BODY[ro];

  const fl = pxS([
    [612, 574, 614, 0.166],
    [660, 577, 622, 0.172],
    [720, 582, 627, 0.174],
    [790, 590, 631, 0.172],
    [846, 600, 634, 0.165],
  ]).map((s, i) => [i, ...s]);

  const mezzo = (S, n) => {
    const T = S.map((r, i) => [i, ...r]);
    const L = S.length - 1;

    return (k, v, s) => {
      const i = k * L;
      const a = v * Math.PI;
      const x = tab(T, i, 1);
      const t = tab(T, i, 2);
      const b = tab(T, i, 3);
      const w = Math.max(0.002, tab(T, i, 4));
      const y = (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 2 / n);
      const u = clamp((x - LATO[0]) / (LATO[1] - LATO[0]), 0.002, 0.998);
      return [
        x,
        y,
        s * w * sp(Math.sin(a), 2 / n),
        s > 0 ? u : 1 - u,
        clamp(1 - (y - LATO[2]) / (LATO[3] - LATO[2]), 0.002, 0.998),
      ];
    };
  };

  const Bo = sh
    ? mezzo(O.corpi[0], 2.6)
    : (s, v, g) => {
        const tp = tab(D.top, s, 1);
        const bt = tab(D.bot, s, 1);
        const w = tab(D.w, s, 1) * (1 - 0.34 * Math.pow(s, 4) * (1 - v));
        const xr = tab(D.rear, v, 1);
        const xf = tab(D.front, v, 1);
        const a = v * Math.PI;
        const n = 2 / 3.2;
        return [
          PX(xr + (xf - xr) * s),
          PY((tp + bt) / 2 - ((bt - tp) / 2) * sp(Math.cos(a), n)),
          g * w * sp(Math.sin(a), n),
          g > 0 ? s : 1 - s,
          v,
        ];
      };

  const Pe = sh
    ? mezzo(O.corpi[1], 3)
    : (u, v, g) => {
        const i = u * 4;
        const a = v * Math.PI;
        const t = tab(fl, i, 2);
        const b = tab(fl, i, 3);
        const w = tab(fl, i, 4);
        return [
          tab(fl, i, 1),
          (t + b) / 2 + ((t - b) / 2) * sp(Math.cos(a), 0.5),
          g * w * sp(Math.sin(a), 0.5),
          g > 0 ? u : 1 - u,
          v,
        ];
      };

  const lat = g => (g > 0 ? 'br' : 'bl');
  const cS = p => [p[0] - 0.4, p[1], 0];
  const cP = p => [p[0], p[1] - 0.02, 0];

  // ===== incavi: cornice, parete, fondo, parabole, vetro =====
  const incavo = (G, F, f, P, o = {}) => {
    const n = contorno(P, lo ? 16 : f.l ? 36 : 26);
    const c = [0, 1].map(d => n.slice(1).reduce((s, p) => s + p[d], 0) / (n.length - 1));
    const ey = sh ? 0.004 : 2.4;

    const nor = (z, y) => {
      const v = U3.uni(
        U3.cr(
          U3.sub(F(z + 0.004, y), F(z - 0.004, y)).slice(0, 3),
          U3.sub(F(z, y + ey), F(z, y - ey)).slice(0, 3),
        ),
      );

      return v[0] < 0 ? v.map(e => -e) : v;
    };

    const pt = (z, y, d) => U3.mad(F(z, y), nor(z, y), d);

    const an = R =>
      griglia(
        R.map(([k, d]) =>
          n.map(p => {
            const z = c[0] + (p[0] - c[0]) * k;
            const y = c[1] + (p[1] - c[1]) * k;
            return pt(z, y, d);
          }),
        ),
      );

    const H = f.t === 'freccia' ? 0.011 : f.t === 'rete' ? 0.02 : 0.03;
    G.plast.add(
      an([
        [1.07, -0.0015],
        [1.055, 0.0024],
        [1.02, 0.0028],
        [0.985, 0.0012],
        [0.97, -H * 0.5],
        [0.955, -H],
      ]),
      f.t === 'faro' && !f.scuro ? '#2a2d31' : '#101113',
    );
    G.plast.add(
      an([
        [0.96, -H],
        [0.6, -H * 1.04],
        [0.3, -H * 1.06],
        [0.001, -H * 1.06],
      ]),
      f.t === 'rete' ? '#050506' : '#07080a',
    );

    if (f.t === 'rete') {
      const st = sh ? 0.026 : lo ? 13 : 7;
      const ys = n.map(p => p[1]);
      const a = Math.min(...ys);
      const b = Math.max(...ys);

      for (let y = a + st * 0.7; y < b - st * 0.3; y += st) {
        const zs = [];

        for (let i = 0; i < n.length - 1; i++) {
          const [p, q] = [n[i], n[i + 1]];

          if ((p[1] - y) * (q[1] - y) < 0) {
            zs.push(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]));
          }
        }

        if (zs.length < 2) {
          continue;
        }

        const l = Math.min(...zs);
        const m = Math.max(...zs);

        if (m - l < 0.008) {
          continue;
        }

        G.metal.add(
          tubo(
            [0.02, 0.35, 0.65, 0.98].map(e => [
              ...pt(mix(l, m, e), y, -0.006),
              sh ? 0.0032 : 0.0018,
            ]),
            4,
          ),
          sh ? '#3a3e43' : '#4a4f55',
        );
      }

      return;
    }

    if (f.t === 'freccia') {
      G.luce.add(
        tubo(
          [0.25, 0.5, 0.75].map(e => [
            ...pt(
              c[0] + (P[2][0] - c[0]) * (e * 1.6 - 0.8),
              c[1] + (P[2][1] - c[1]) * (e * 1.6 - 0.8),
              -0.006,
            ),
            0.0042,
          ]),
          N(6),
        ),
        '#e07d0c',
      );
      G.lente.add(
        an([
          [1.0, -0.003],
          [0.985, 0.002],
          [0.8, 0.0045],
          [0.4, 0.006],
          [0.001, 0.006],
        ]),
        '#ff8a14',
      );
      return;
    }

    for (const [z0, y, rr] of f.l) {
      const z = z0 * Math.sign(o.s || 1);
      const nn = nor(z, y);
      const ax = U3.uni([nn[0] * 0.5 + 0.5, nn[1] * 0.35, nn[2] * 0.5]);
      const p = pt(z, y, -0.013);
      const M1 = verso(p, ax);

      if (f.lar) {
        G.metal.add(
          an([
            [0.93, -0.004],
            [0.8, -0.017],
            [0.55, -0.024],
            [0.4, -0.026],
          ]),
          '#c3ccd2',
        );
      }

      G.metal.add(
        tornio(
          [
            [rr * 1.1, -0.012],
            [rr * 1.1, 0.001],
            [rr * 1.02, 0.003],
            [rr * 0.96, 0],
          ],
          N(26),
        ),
        f.scuro ? '#3b4046' : '#f4f7f9',
        M1,
      );

      for (const [q0, q1, d0, d1, c] of [
        [0.96, 0.8, 0, -0.4, '#9aa4ac'],
        [0.8, 0.56, -0.4, -0.7, '#4c555c'],
        [0.56, 0.3, -0.7, -0.85, '#c9d2d8'],
      ]) {
        G.metal.add(
          tornio(
            [
              [rr * q0, d0 * rr],
              [(rr * (q0 + q1)) / 2, ((d0 + d1) / 2) * rr - 0.001],
              [rr * q1, d1 * rr],
            ],
            N(26),
          ),
          f.scuro ? '#2c3035' : c,
          M1,
        );
      }

      G.luce.add(
        tornio(
          [
            [rr * 0.3, -rr * 0.86],
            [rr * 0.29, -rr * 0.46],
            [rr * 0.17, -rr * 0.3],
            [0, -rr * 0.27],
          ],
          N(12),
        ),
        f.scuro ? '#8d949a' : '#ffffff',
        M1,
      );
    }

    if (f.fr) {
      const z = f.fr[0] * Math.sign(o.s || 1);
      G.luce.add(
        tornio(
          [
            [0.0095, -0.004],
            [0.0085, 0.003],
            [0.005, 0.007],
            [0, 0.008],
          ],
          N(12),
        ),
        '#ff8a14',
        verso(pt(z, f.fr[1], -0.013), nor(z, f.fr[1])),
      );
    }

    G[f.scuro ? 'vetro' : 'cristallo'].add(
      an([
        [1.0, -0.002],
        [0.985, 0.002],
        [0.8, 0.004],
        [0.4, 0.0055],
        [0.001, 0.0055],
      ]),
      f.scuro ? '#39434b' : null,
    );
  };

  // ===== scudo =====
  const taglio = {
    1: [0, 0.115, 0.6, 1],
    2: [0, 0.158, 0.515, 1],
    runner: [0, 0.215, 0.622, 1],
    scarabeo: [0, 0.64, 1],
    sfera: [0, 0.66, 1],
    free: [0, 0.575, 1],
    sh300: [0, 0.4, 0.625, 1],
  }[mo];

  const cM = p => [p[0] - 0.6, p[1] - 0.05, 0];
  taglio.slice(1).forEach((b, i) => {
    const a = taglio[i];

    const p = posa(A, 'ver', (s, t) => Sc(s * 2 - 1, mix(a, b, t)), {
      nu: 44,
      nv: Math.max(8, 40 * (b - a)),
      reg: 'sh',
      c: cM,
      sp: 0.007,
    });

    for (const s of [0.035, 0.965]) {
      vite(A, p, s, 0.12);

      if (b - a > 0.3) {
        vite(A, p, s, 0.85);
      }
    }
  });

  for (const e of FORI[mo] || []) {
    if (e.r) {
      continue;
    }

    incavo(A, FS, e, e.P, { s: 1 });

    if (e.mir) {
      incavo(A, FS, e, specP(e.P), { s: -1 });
    }
  }

  if (sh) {
    const L = t =>
      lineare(
        [
          [0, 0.712],
          [0.05, 0.737],
          [0.12, 0.792],
          [0.15, 0.858],
        ],
        Math.abs(t),
      );

    const U = t =>
      lineare(
        [
          [0, 0.752],
          [0.03, 0.763],
          [0.09, 0.818],
          [0.138, 0.868],
        ],
        Math.abs(t),
      );

    const Fa = (s, t) => {
      const z = mix(-0.143, 0.143, s);
      return FS(z, mix(L(z), U(z), t));
    };

    A.cristallo.add(
      pan(Fa, { nu: N(36), nv: 3, c: cM, g: 0, b: 0.003, sp: 0.004, nofl: 1, giu: -0.006 }).g,
    );
    A.luce.add(
      tubo(
        [0.04, 0.18, 0.34, 0.5, 0.66, 0.82, 0.96].map(s => [
          ...U3.mad(Fa(s, 0.5), [1, 0.1, 0], 0.0015).slice(0, 3),
          0.0042,
        ]),
        N(6),
      ),
      '#f6fbff',
    );
  }

  // bordo in gomma e retroscudo
  for (const s of [1, -1]) {
    A.gomma.add(
      tubo(
        [0.01, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 0.99].map(v => {
          const a = Sc(s, v);
          const b = Si(s, v);
          return [(a[0] + b[0]) / 2, a[1], a[2] * 0.99, 0.0068];
        }),
        N(8),
      ),
      '#0d0e0f',
    );
    posa(
      A,
      'plast',
      (a, t) => Si(s * mix(0.36, 0.985, a), mix(0.02, 0.55, t)),
      {
        nu: 8,
        nv: 12,
        c: p => [p[0] + 0.5, p[1], 0],
        b: 0.004,
        ht: [
          [0, 0],
          [0.1, 0.004],
          [0.9, 0.004],
          [1, 0],
        ],
      },
      dk,
    );
    posa(A, 'plast', (a, t) => Si(s * mix(0.36, 0.985, a), mix(0.55, 0.985, t)), {
      nu: 8,
      nv: 12,
      c: p => [p[0] + 0.5, p[1], 0],
    });
  }

  const po = posa(
    A,
    'plast',
    (a, t) => Si(mix(-0.36, 0.36, a), mix(0.02, 0.4, t)),
    { nu: 10, nv: 8, c: p => [p[0] + 0.5, p[1], 0], b: 0.004 },
    dk,
  );

  posa(A, 'plast', (a, t) => Si(mix(-0.36, 0.36, a), mix(0.4, 0.985, t)), {
    nu: 10,
    nv: 12,
    c: p => [p[0] + 0.5, p[1], 0],
  });

  if (!lo) {
    const p = po.Q(0.5, 0.3, 0.001);
    A.metal.add(
      tornio(
        [
          [0.011, -0.002],
          [0.011, 0.004],
          [0.009, 0.005],
          [0, 0.005],
        ],
        14,
      ),
      '#8d9297',
      verso(p, po.n(0.5, 0.3)),
    );
    A.metal.add(
      tubo(
        [
          [0, 0],
          [-0.02, -0.004],
          [-0.026, -0.02],
          [-0.012, -0.03],
        ].map(([x, y]) => {
          const p = po.Q(0.5, 0.72);
          return [p[0] + x, p[1] + y, p[2], 0.004];
        }),
        6,
      ),
      '#9aa0a5',
    );
  }

  if (sh) {
    const r = T.at(-1);
    A.plast.add(
      loft(
        [
          [r[2] - 0.05, y1 - 0.05, y1 - 0.09, r[3]],
          [r[2], y1 + 0.012, y1 - 0.06, r[3] * 1.1],
          [r[1] - 0.03, y1 + 0.012, y1 - 0.05, r[3] * 0.75],
          [r[1] + 0.005, y1 - 0.01, y1 - 0.03, 0.02],
        ],
        3,
        N(18),
        N(8),
      ),
      blk,
    );
  } else {
    A.plast.add(
      loft(
        pxS([
          [822, 212, 240, 0.05],
          [850, 204, 232, 0.09],
          [880, 205, 226, 0.1],
          [894, 208, 214, 0.05],
        ]),
        2.8,
        N(18),
        N(10),
      ),
      blk,
    );
  }

  // ===== fiancate =====
  const sm = sh ? 0.56 : 0.6;

  for (const g of [1, -1]) {
    const fa = v => 0.43 - 0.2 * v;
    const R = lat(g);
    const k = sh ? -0.0022 : -0.0009;

    const a1 = posa(
      A,
      'ver',
      (s, t) => {
        const v = mix(k, sm, t);
        return Bo(mix(0, fa(v), s), v, g);
      },
      {
        nu: 18,
        nv: 14,
        reg: R,
        c: cP,
        ht: [
          [0, 0],
          [0.6, 0.0035],
          [0.66, 0],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    const a2 = posa(
      A,
      'ver',
      (s, t) => {
        const v = mix(k, sm, t);
        return Bo(mix(fa(v), 1, s), v, g);
      },
      {
        nu: 20,
        nv: 14,
        reg: R,
        c: cP,
        ht: [
          [0, 0],
          [0.6, 0.0035],
          [0.66, 0],
          [1, 0],
        ],
        sfuma: 0.3,
      },
    );

    const a3 = posa(A, 'ver', (s, t) => Bo(mix(0, 1, s), mix(sm, 1 - k, t), g), {
      nu: 30,
      nv: 9,
      reg: R,
      c: cP,
    });

    vite(A, a1, 0.12, 0.9);
    vite(A, a1, 0.92, 0.9);
    vite(A, a2, 0.95, 0.5);
    vite(A, a2, 0.95, 0.92);
    vite(A, a3, 0.97, 0.3);
    vite(A, a3, 0.3, 0.25);
    posa(A, 'ver', (s, t) => Pe(s, t, g), {
      nu: 20,
      nv: 20,
      reg: sh ? R : 'fl',
      c: cP,
      g: 0.0004,
      b: 0.0015,
      nofl: 1,
    });
  }

  for (const e of [0, 1]) {
    A.ver.add(
      surf(
        N(26),
        4,
        (u, v) => {
          const k = (v * 2 - 1) * (sh ? 0.05 : 0.03);
          const p = Bo(u, e ? 1 - Math.abs(k) : Math.abs(k), k < 0 ? -1 : 1);
          p[1] += e ? -0.0006 : 0.0006;
          const a = AT[k < 0 ? 'bl' : 'br'];
          p[3] = a[0] + a[2] * p[3];
          p[4] = a[1] + a[3] * p[4];
          return p;
        },
        [0, 0, 1, 1],
      ),
    );
  }

  // chiusure: sotto sella con sportellino, coda
  const cap = (s, e, col) => {
    const P = (a, t) => {
      const p = Bo(s, t, 1);
      return [p[0] + e, p[1], p[2] * (a * 2 - 1)];
    };

    A.plast.add(surf(N(8), N(20), P), col);
    return P;
  };

  if (!sh) {
    cap(0, 0.001, blk);
    cap(1, -0.001, blk);

    const sp1 = posa(
      A,
      'plast',
      (a, t) => {
        const p = Bo(1, mix(0.2, 0.72, t), 1);
        return [p[0] + 0.004, p[1], p[2] * mix(-0.72, 0.72, a)];
      },
      { nu: 8, nv: 10, c: p => [p[0] - 0.4, p[1], 0], b: 0.003, nofl: 1 },
      dk,
    );

    if (!lo) {
      const p = sp1.Q(0.5, 0.14, 0.001);
      A.metal.add(
        tornio(
          [
            [0.009, -0.002],
            [0.009, 0.003],
            [0, 0.0035],
          ],
          12,
        ),
        '#8d9297',
        verso(p, [1, 0, 0]),
      );
    }

    for (const [a, t] of [
      [0.08, 0.08],
      [0.92, 0.08],
      [0.08, 0.92],
      [0.92, 0.92],
    ]) {
      vite(A, sp1, a, t);
    }
  }

  // tappeto in gomma della pedana
  {
    const [xa, xb] = sh ? [0.62, 0.99] : [PX(640), PX(816)];

    const top = x => {
      let u = (x - (sh ? 0.44 : fl[0][1])) / (sh ? 0.69 : fl[4][1] - fl[0][1]);

      for (let i = 0; i < 4; i++) {
        u += (x - Pe(clamp(u, 0, 1), 0, 1)[0]) / (sh ? 0.69 : 0.38);
      }

      return Pe(clamp(u, 0, 1), 0, 1)[1];
    };

    const w = 0.134;

    const m = posa(
      A,
      'gomma',
      (a, t) => {
        const x = mix(xa, xb, a);
        return [x, top(x) + 0.005, mix(-w, w, t)];
      },
      { nu: 8, nv: 3, c: p => [p[0], p[1] - 1, 0], g: 0, b: 0.003, sp: 0.006, nofl: 1 },
      '#131415',
    );

    if (!lo) {
      for (let i = 0; i < 10; i++) {
        A.gomma.add(
          pan((a, t) => m.Q(0.07 + i * 0.095 + a * 0.045, mix(0.05, 0.95, t), 0.002), {
            nu: 2,
            nv: 2,
            g: 0,
            b: 0.0012,
            sp: 0.003,
            nofl: 1,
            c: p => [p[0], p[1] - 1, 0],
          }).g,
          '#202224',
        );
      }
    }
  }

  if (run) {
    const TU = [
      [0, 628, 350, 600, 0.095],
      [1, 680, 428, 602, 0.09],
      [2, 745, 452, 604, 0.085],
      [3, 805, 436, 604, 0.09],
      [4, 868, 380, 600, 0.1],
    ];

    const tu = (s, t) => {
      const i = s * 4;
      const a = ((t * 2 - 1) * Math.PI) / 2;
      const tt = tab(TU, i, 2);
      const b = tab(TU, i, 3);
      return [
        PX(tab(TU, i, 1)),
        PY(b) + (PY(tt) - PY(b)) * Math.pow(Math.max(0, Math.cos(a)), 0.45),
        tab(TU, i, 4) * sp(Math.sin(a), 0.7),
        0.04,
        0.08,
      ];
    };

    const p = posa(A, 'ver', tu, {
      nu: 20,
      nv: 22,
      reg: 'fl',
      c: p => [p[0], p[1] - 0.1, 0],
      nofl: 1,
      g: 0,
      ht: [
        [0, 0],
        [0.3, 0],
        [0.34, 0.004],
        [0.66, 0.004],
        [0.7, 0],
        [1, 0],
      ],
      sfuma: 0.2,
    });

    A.gomma.add(
      pan((a, t) => p.Q(mix(0.22, 0.8, a), mix(0.4, 0.6, t), 0.0012), {
        nu: N(12),
        nv: N(5),
        g: 0,
        b: 0.0015,
        sp: 0.002,
        nofl: 1,
        c: p => [p[0], p[1] - 0.1, 0],
      }).g,
      '#17181a',
    );

    for (const e of [0.08, 0.92]) {
      for (const t of [0.2, 0.8]) {
        vite(A, p, e, t);
      }
    }

    A.vetro.add(
      pan(
        (s, t) => {
          const a = s * 2 - 1;
          const w = 0.088 - 0.026 * t * t;
          return [PX(922 - 62 * t) - 0.05 * a * a, PY(214 - 58 * t) - 0.006 * a * a * t, w * a];
        },
        {
          nu: N(16),
          nv: N(8),
          g: 0,
          b: 0.0012,
          sp: 0.003,
          nofl: 1,
          c: p => [p[0] - 0.3, p[1] - 0.2, 0],
        },
      ).g,
    );
  }

  // ===== sella =====
  {
    const S0 = sh ? O.sella : pxS(SEAT[ro]);
    const a = S0[0];
    const b = S0.at(-1);
    const md = r => (r[1] + r[2]) / 2;

    const S = [
      [a[0] - 0.014, md(a) + 0.004, md(a) - 0.004, a[3] * 0.55],
      ...S0,
      [b[0] + 0.012, md(b) + 0.006, md(b) - 0.006, b[3] * 0.6],
    ];

    const x0 = S[0][0];
    const x1 = S.at(-1)[0];
    const xm = mix(x0, x1, 0.46);

    const SE = (x, v) => {
      const t = tab(S, x, 1);
      const c = tab(S, x, 2);
      const w = tab(S, x, 3);
      const g = v * 1.9;
      return [x, (t + c) / 2 + ((t - c) / 2) * sp(Math.cos(g), 0.74), w * sp(Math.sin(g), 0.74)];
    };

    const cL = p => [p[0], p[1] - 0.08, 0];
    const BR = k => xm - 0.028 * k * k;

    for (const [i, e0, e1] of [
      [0, () => x0, BR],
      [1, BR, () => x1],
    ]) {
      for (const [u, v] of [
        [-1, -0.42],
        [-0.42, 0.42],
        [0.42, 1],
      ]) {
        const m = u === -0.42;

        const p = pan(
          (s, t) => {
            const k = mix(u, v, t);
            return SE(mix(e0(k), e1(k), s), k);
          },
          { nu: N(18), nv: N(m ? 12 : 7), c: cL, g: 0.0006, b: 0.0045, sp: 0.009 },
        );

        A.sella.add(p.g, m ? '#26272b' : '#16171a');

        for (const f of p.fl) {
          A.sella.add(f, '#050506');
        }

        if (m && !lo) {
          for (const t of [0, 1]) {
            const L = p.Ls(t);
            const k = Math.floor(L / 0.0115);
            const d = 0.0065 / p.Lt(0.5);

            for (let j = 1; j < k; j++) {
              const s = j / k;
              const A1 = p.Q(s - 0.0033 / L, t ? 1 - d : d, 0.0006);
              const B1 = p.Q(s + 0.0033 / L, t ? 1 - d : d, 0.0006);
              A.sella.add(
                griglia([
                  [A1, B1],
                  [
                    [A1[0], A1[1], A1[2] + 0.002],
                    [B1[0], B1[1], B1[2] + 0.002],
                  ],
                ]),
                '#a3a8ad',
              );
            }
          }
        }
      }
    }

    A.plast.add(
      loft(
        S.map(r => [r[0], mix(r[2], r[1], 0.5), r[2] - 0.012, r[3] * 0.94]),
        3.6,
        N(20),
        N(18),
      ),
      blk,
    );
  }

  // ===== fanale posteriore =====
  const TL = sh
    ? O.stop
    : pxS(
        MO
          ? MO.tl
          : ro === 1
            ? [
                [217, 352, 396, 0.085],
                [221, 340, 404, 0.112],
                [250, 336, 407, 0.128],
                [292, 350, 407, 0.14],
              ]
            : [
                [226, 306, 350, 0.075],
                [231, 298, 356, 0.1],
                [262, 296, 352, 0.122],
                [288, 308, 346, 0.132],
              ],
      );

  const L0 = TL[0];
  const L1 = TL[1];
  const tc = zip ? '#141518' : '#3d0509';
  const ym = (L0[1] + L0[2]) / 2;
  const hh = (L0[1] - L0[2]) / 2;
  A.plast.add(
    loft(
      TL.map(r => [r[0] + 0.007, r[1] - 0.007, r[2] + 0.007, r[3] * 0.9]),
      3.2,
      N(20),
      N(8),
    ),
    tc,
  );
  tappo(A.plast, L0, 3.2, N(20), tc, 0.007, 0.86);
  A.lente.add(
    loft(
      TL.map(r => [r[0], r[1] + 0.004, r[2] - 0.004, r[3] + 0.0045]),
      3.2,
      N(26),
      N(10),
    ),
    zip ? '#33090c' : '#d4101a',
  );
  tappo(
    A.lente,
    [L0[0], L0[1] + 0.004, L0[2] - 0.004, L0[3] + 0.0045],
    3.2,
    N(26),
    zip ? '#33090c' : '#d4101a',
    0,
    1,
  );

  for (const e of [-0.45, 0.45]) {
    A.luce.add(
      tubo(
        [-0.8, -0.35, 0.35, 0.8].map(k => [
          L0[0] + 0.004 + 0.004 * Math.abs(k),
          ym + hh * e,
          L0[3] * k,
          Math.min(0.0045, hh * 0.2),
        ]),
        N(6),
      ),
      zip ? '#a3202a' : '#ff4030',
    );
  }

  // portapacchi e maniglie
  if (MO?.rack) {
    const [a, b, y, w] = MO.rack;
    const yr = PY(y);

    for (const s of [-1, 1]) {
      A.metal.add(
        tubo(
          [
            [PX(a), yr, s * w, 0.0085],
            [PX((a + b) / 2), yr + 0.003, s * w, 0.0085],
            [PX(b + 12), yr, s * w, 0.0085],
            [PX(b), yr, s * w * 0.7, 0.0085],
            [PX(b), yr, 0, 0.0085],
          ],
          N(10),
        ),
        '#c9cdd1',
      );
    }

    for (const e of [0.3, 0.65]) {
      A.metal.add(
        tubo(
          [
            [PX(a + (b - a) * e), yr, -w, 0.006],
            [PX(a + (b - a) * e), yr, 0, 0.006],
            [PX(a + (b - a) * e), yr, w, 0.006],
          ],
          N(8),
        ),
        '#c9cdd1',
      );
    }

    for (const s of [-1, 1]) {
      rod(
        A.metal,
        [PX(b + 24), yr, s * w],
        [PX(b + 44), PY(y + 46), s * w * 0.7],
        0.008,
        '#c9cdd1',
        N(8),
      );
    }
  } else if (sh) {
    const y = O.sella[1][1];

    for (const s of [-1, 1]) {
      A.metal.add(
        tubo(
          [
            [0.06, y - 0.045, s * 0.13, 0.0105],
            [-0.03, y + 0.002, s * 0.128, 0.0105],
            [-0.1, y + 0.018, s * 0.112, 0.0105],
            [-0.128, y + 0.022, s * 0.07, 0.0105],
            [-0.13, y + 0.022, 0, 0.0105],
          ],
          N(10),
        ),
        '#c9cdd1',
      );
    }
  }

  // portatarga con frecce (lo Zip da pista resta senza; np: aerodinamica senza portatarga)
  if (!zip && !look.np) {
    const x = L1[0] + 0.03;
    const y = L1[2] + 0.02;

    const ds = U3.uni(
      { sh300: [-0.36, -0.93, 0], runner: [-0.35, -0.94, 0], sfera: [-0.55, -0.84, 0] }[mo] || [
        -0.8, -0.6, 0,
      ],
    );

    const l = sh ? 0.33 : 0.2;
    const n = U3.uni([ds[1], -ds[0], 0]);
    const pt = (a, b, z) => [x + ds[0] * a + n[0] * b, y + ds[1] * a + n[1] * b, z];
    const w = sh ? 0.17 : 0.145;
    const c = pt(l - 0.03, 0.012, 0);
    const bk = () => [x + 1, y, 0];
    A.plast.add(
      pan((s, t) => pt(mix(-0.02, l + 0.02, s), 0.004, mix(-1, 1, t) * mix(0.05, 0.032, s)), {
        nu: N(6),
        nv: 3,
        g: 0,
        b: 0.003,
        sp: 0.016,
        nofl: 1,
        c: bk,
      }).g,
      blk,
    );
    A.plast.add(
      piatto(c, [0, 0, 1], ds, w + 0.018, w + 0.018, { c: bk, b: 0.003, sp: 0.006 }).g,
      blk,
    );
    const tg = piatto(U3.mad(c, n, 0.003), [0, 0, 1], ds, w, w, { c: bk, b: 0.0012, sp: 0.002 });
    A.metal.add(tg.g, '#eceeea');
    A.dec.add(
      surf(
        2,
        2,
        (u, v) => {
          const p = U3.mad(
            U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * w * 0.96), ds, (v - 0.5) * w * 0.96),
            n,
            0.0044,
          );

          p[3] = u;
          p[4] = v;
          return p;
        },
        DP.tar,
      ),
    );
    const e = U3.mad(c, ds, -w / 2 - 0.03);

    for (const s of [1, -1]) {
      vite(A, tg, 0.5 + s * 0.36, 0.1, 0.005);
      A.plast.add(
        tubo(
          [
            [...U3.mad(e, [0, 0, s], 0.03), 0.007],
            [...U3.mad(e, [0, 0, s], 0.06), 0.0058],
            [...U3.mad(e, [0, 0, s], 0.085), 0.008],
          ],
          N(8),
        ),
        blk,
      );

      const FR = (u, v) => {
        const a = u * Math.PI * 2;
        const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 2.4)), 0.45);
        return [
          e[0] + Math.cos(a) * 0.014 * k,
          e[1] + Math.sin(a) * 0.0115 * k,
          s * (0.075 + v * 0.055),
        ];
      };

      A.lente.add(surf(N(14), N(8), FR), '#ff8a14');
      A.luce.add(
        tubo(
          [
            [e[0], e[1], s * 0.09, 0.003],
            [e[0], e[1], s * 0.118, 0.003],
          ],
          6,
        ),
        '#c96a08',
      );
    }

    A.lente.add(
      piatto(U3.mad(U3.mad(c, ds, -w / 2 - 0.018), n, 0.006), [0, 0, 1], ds, 0.05, 0.018, { c: bk })
        .g,
      '#c01018',
    );
  }

  // ===== motore, ammortizzatore, scarico =====
  const co = (x, y, z, s, r, col) => {
    A.metal.add(
      tornio(
        [
          [r, -0.02],
          [r, 0.004],
          [r * 0.94, 0.011],
          [r * 0.74, 0.013],
          [r * 0.68, 0.006],
          [r * 0.34, 0.006],
          [r * 0.3, 0.012],
          [0, 0.013],
        ],
        N(28),
      ),
      col,
      verso([x, y, z], [0, 0, s]),
    );

    if (!lo) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3;
        A.metal.add(
          tornio(
            [
              [0.0052, -0.002],
              [0.0052, 0.0035],
              [0.003, 0.0035],
              [0, 0.001],
            ],
            8,
          ),
          '#b4b9bd',
          verso([x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84, z + s * 0.012], [0, 0, s]),
        );
      }
    }
  };

  let giri;

  if (sh) {
    const sc = O.sc;
    A.metal.add(
      loft(
        [
          [-0.07, 0.36, 0.26, 0.03],
          [-0.05, 0.39, 0.235, 0.04],
          [0.02, 0.4, 0.21, 0.045],
          [0.2, 0.4, 0.205, 0.05],
          [0.36, 0.385, 0.215, 0.05],
          [0.5, 0.37, 0.235, 0.035],
        ],
        4,
        N(20),
        N(16),
      ),
      sc,
      M(0, 0, -0.135),
    );
    co(0.42, 0.3, -0.19, -1, 0.07, '#4a4e53');
    co(0.06, 0.3, -0.186, -1, 0.088, '#a4a8ac');
    A.plast.add(
      loft(
        [
          [0.03, 0.53, 0.44, 0.03],
          [0.12, 0.565, 0.42, 0.045],
          [0.28, 0.56, 0.415, 0.045],
          [0.42, 0.51, 0.41, 0.03],
        ],
        4,
        N(16),
        N(10),
      ),
      dk,
      M(0, 0, -0.12),
    );
    co(0.4, 0.3, 0.13, 1, 0.085, '#85898e');
    A.metal.add(
      loft(
        [
          [0.36, 0.39, 0.23, 0.06],
          [0.42, 0.4, 0.22, 0.085],
          [0.58, 0.385, 0.24, 0.085],
          [0.64, 0.37, 0.27, 0.06],
        ],
        5,
        N(16),
        N(8),
      ),
      '#8f9398',
    );
    A.metal.add(
      loft(
        [
          [-0.03, 0.33, 0.27, 0.015],
          [0.04, 0.345, 0.26, 0.018],
          [0.3, 0.37, 0.28, 0.02],
          [0.4, 0.36, 0.29, 0.02],
        ],
        4.5,
        N(14),
        N(8),
      ),
      sc,
      M(0, 0, 0.13),
    );

    for (const s of [-1, 1]) {
      A.metal.add(
        tornio(
          [
            [0.012, 0],
            [0.012, 0.17],
            [0.017, 0.172],
            [0.017, 0.345],
            [0.012, 0.35],
          ],
          N(12),
        ),
        '#4a4e53',
        verso([-0.05, 0.325, s * 0.135], [0.11, 0.35, 0]),
      );
      molla(
        A.metal,
        [-0.036, 0.37, s * 0.135],
        [0.04, 0.61, s * 0.135],
        0.0255,
        0.0052,
        8,
        '#2a2c30',
        lo,
      );
    }

    for (const S of O.scuri) {
      A.plast.add(loft(S, 3.2, N(18), N(14)), blk);
      tappo(A.plast, S[0], 3.2, N(18), blk);
      tappo(A.plast, S.at(-1), 3.2, N(18), blk);
    }

    giri = O.mari;
  } else {
    A.metal.add(
      loft(
        pxS([
          [290, 625, 680, 0.02],
          [305, 608, 683, 0.028],
          [330, 600, 684, 0.032],
          [420, 585, 678, 0.036],
          [520, 592, 662, 0.036],
          [566, 606, 650, 0.02],
        ]),
        4,
        N(20),
        N(16),
      ),
      '#42464b',
      M(0, 0, -0.115),
    );
    co(PX(526), PY(628), -0.152, -1, 0.06, '#5a5e64');
    co(PX(330), PY(645), -0.148, -1, 0.047, '#5a5e64');
    A.plast.add(
      tornio(
        [
          [0.03, -0.05],
          [0.075, -0.045],
          [0.078, 0.03],
          [0.07, 0.042],
          [0.04, 0.044],
          [0, 0.044],
        ],
        N(28),
      ),
      '#1c1e21',
      verso([PX(455), PY(600), 0.09], [0, 0, 1]),
    );

    if (!lo) {
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698;
        A.metal.add(
          box(0.034, 0.004, 0.003),
          '#6b7076',
          M(PX(455) + Math.cos(a) * 0.038, PY(600) + Math.sin(a) * 0.038, 0.135, 0, 0, a + 0.4),
        );
      }
    }

    A.metal.add(
      loft(
        [
          [PX(415), PY(580), PY(640), 0.05],
          [PX(430), PY(576), PY(644), 0.065],
          [PX(505), PY(578), PY(642), 0.065],
          [PX(520), PY(584), PY(636), 0.05],
        ],
        5,
        N(14),
        N(6),
      ),
      '#8d9196',
    );
    A.metal.add(
      tornio(
        [
          [0.05, -0.05],
          [0.052, -0.045],
          [0.052, 0.045],
          [0.046, 0.055],
          [0, 0.055],
        ],
        N(16),
      ),
      '#a3a7ab',
      verso([PX(545), PY(607), 0], [1, -0.15, 0]),
    );

    for (let i = 0; i < (lo ? 2 : 5); i++) {
      A.metal.add(
        box(0.0035, 0.122, 0.122),
        '#b8bcc0',
        M(PX(520 + i * 11), PY(606), 0, 0, 0, 0.15),
      );
    }

    for (const s of [-1, 1]) {
      A.plast.add(
        tubo(
          [
            [PX(330), PY(440), s * 0.05, 0.0155],
            [PX(445), PY(522), s * 0.05, 0.0155],
            [PX(560), PY(600), s * 0.05, 0.0155],
          ],
          N(10),
        ),
        dk,
      );
    }

    A.metal.add(
      tornio(
        [
          [0.03, -0.04],
          [0.032, -0.034],
          [0.032, 0.034],
          [0.026, 0.045],
          [0, 0.045],
        ],
        N(16),
      ),
      '#c4122a',
      verso([PX(385), PY(520), 0.03], [-0.84, 0.54, 0]),
    );
    A.metal.add(
      loft(
        [
          [-0.02, 0.235, 0.185, 0.02],
          [0.06, 0.232, 0.17, 0.026],
          [PX(420), PY(612), PY(650), 0.03],
        ],
        4,
        N(12),
        N(6),
      ),
      '#42464b',
      M(0, 0, -0.02),
    );
    A.metal.add(
      tornio(
        [
          [0.011, 0],
          [0.011, 0.11],
          [0.0165, 0.112],
          [0.0165, 0.3],
          [0.011, 0.302],
        ],
        N(12),
      ),
      '#d5d8db',
      verso([PX(300), PY(600), -0.1], [PX(322) - PX(300), PY(462) - PY(600), 0]),
    );
    molla(
      A.metal,
      [PX(302.5), PY(585), -0.1],
      [PX(320), PY(474), -0.1],
      0.0245,
      0.005,
      8,
      '#f2f2f2',
      lo,
    );
    A.metal.add(
      tornio(
        [
          [0.013, 0],
          [0.015, 0.004],
          [0.015, 0.1],
          [0.013, 0.106],
          [0, 0.106],
        ],
        N(12),
      ),
      '#b48a3c',
      verso([PX(320), PY(545), -0.135], [0.1, 1, 0]),
    );
    giri = [
      [PX(556), PY(630), 0.03, 0.013],
      [PX(557), PY(665), 0.075, 0.013],
      [PX(520), PY(696), 0.115, 0.015],
      [PX(465), PY(690), 0.135, 0.023],
      [PX(405), PY(668), 0.145, 0.039],
      [PX(345), PY(642), 0.15, 0.046],
      [PX(290), PY(618), 0.152, 0.044],
      [PX(240), PY(603), 0.152, 0.026],
      [PX(205), PY(594), 0.152, 0.012],
      [PX(184), PY(568), 0.155, 0.011],
      [PX(192), PY(540), 0.16, 0.011],
      [PX(216), PY(530), 0.165, 0.011],
      [PX(236), PY(540), 0.168, 0.012],
    ];
  }

  {
    const canna = (a, b, pr, col, o = {}) => {
      const d = U3.sub(b, a);
      const l = U3.len(d);
      A.metal.add(
        tornio(
          pr.map(([r, h]) => [r, h * l]),
          N(24),
        ),
        col,
        verso(a, d),
      );
    };

    const tubF = (a, b, r) => {
      const d = U3.sub(b, a);
      const l = U3.len(d);
      const V = verso(a, d);
      A.metal.add(
        tornio(
          [
            [r, 0],
            [r, l],
            [r * 0.9, l + 0.002],
            [r * 0.78, l],
            [r * 0.76, l * 0.3],
          ],
          N(16),
        ),
        '#c9cdd1',
        V,
      );
      A.plast.add(
        tornio(
          [
            [r * 0.75, l * 0.8],
            [0, l * 0.8],
          ],
          N(12),
        ),
        '#040404',
        V,
      );
    };

    const fascia = (p, d, r) => {
      A.metal.add(
        tornio(
          [
            [r, -0.007],
            [r + 0.003, -0.007],
            [r + 0.003, 0.007],
            [r, 0.007],
          ],
          N(24),
        ),
        '#c9ced2',
        verso(p, d),
      );

      if (!lo) {
        const w = U3.uni(U3.cr(d, [0, 0, 1]));
        A.metal.add(
          tornio(
            [
              [0.0045, -0.011],
              [0.0045, 0.011],
              [0, 0.011],
            ],
            8,
          ),
          '#d9dcdf',
          verso(U3.mad(p, w, r + 0.006), [0, 0, 1]),
        );
      }
    };

    if (sh) {
      A.metal.add(tubo(giri, N(22)), '#3c3f43');
      const e = giri.at(-2);
      const l = giri.at(-1);
      const d = U3.uni(U3.sub(l, e).slice(0, 3));
      const m = giri[4];
      const n = giri[3];
      const dm = U3.uni(U3.sub(giri[5], m).slice(0, 3));
      tappo(A.metal, [0, 0, 0, 0], 2, 4, '#111');
      tubF(l.slice(0, 3), U3.mad(l, d, 0.045), 0.02);
      A.metal.add(
        tornio(
          [
            [0.03, -0.001],
            [0.026, 0.006],
            [0.02, 0.007],
          ],
          N(20),
        ),
        '#3c3f43',
        verso(l.slice(0, 3), d),
      );
      fascia(U3.mad(m, dm, 0.06), dm, 0.0605);
      fascia(n.slice(0, 3), U3.uni(U3.sub(m, n).slice(0, 3)), 0.0565);
      const c0 = U3.mad(m, dm, -0.045);
      const c1 = U3.mad(m, dm, 0.045);
      const up = U3.uni(U3.cr([0, 0, 1], dm));

      const pr = pan(
        (s, t) => {
          const a = mix(-0.95, 1.05, t);
          return U3.mad(
            U3.mad(U3.mad(m, dm, mix(-0.12, 0.045, s)), [0, 0, 1], Math.cos(a) * 0.068),
            up,
            Math.sin(a) * 0.068,
          );
        },
        { nu: N(8), nv: N(10), g: 0, b: 0.002, sp: 0.005, nofl: 1, c: () => m },
      );

      A.metal.add(pr.g, '#c9cdd1');

      for (const s of [0.08, 0.92]) {
        for (const t of [0.12, 0.88]) {
          vite(A, pr, s, t);
        }
      }
    } else {
      // espansioni: una di serie, una per lato con il bicilindrico Cristofolini
      const tinta = cil > 1 ? '#a9a39a' : '#8a8078';

      for (const s of [1, -1].slice(0, cil)) {
        // sul lato sinistro sta più in fuori: dentro c'è la trasmissione
        const largo = s < 0 ? 0.052 : 0;
        const Q = ([x, y, z, ...resto]) => [
          x,
          y,
          s * (z + largo * clamp((z - 0.03) / 0.09, 0, 1)),
          ...resto,
        ];
        const G = giri.map(Q);
        A.metal.add(tubo(G, N(18)), tinta);
        const a = Q([PX(232), PY(539.5), 0.168]);
        const b = Q([PX(395), PY(597), 0.168]);
        const d = U3.uni(U3.sub(b, a));
        canna(
          a,
          b,
          [
            [0.012, -0.03],
            [0.0225, 0],
            [0.0245, 0.03],
            [0.0245, 0.95],
            [0.021, 1],
            [0.009, 1.01],
          ],
          '#c9cdd1',
        );
        fascia(U3.mad(a, d, 0.03), d, 0.0245);
        fascia(U3.mad(b, d, -0.03), d, 0.0245);
        tubF(b, Q([PX(424), PY(622), 0.168]), 0.0095);
        const g = G[2];
        const k = G[3];
        const v = U3.sub(k, g).slice(0, 3);
        fascia(U3.mad(g, v, 0.35), U3.uni(v), 0.0185);
        A.metal.add(
          tubo(
            [
              [PX(400), PY(560), 0.13, 0.006],
              [PX(385), PY(580), 0.155, 0.006],
              [PX(372), PY(589), 0.166, 0.007],
            ].map(Q),
            N(8),
          ),
          '#34373b',
        );
        A.metal.add(
          tubo(
            [
              [PX(540), PY(640), 0.03, 0.0025],
              [PX(552), PY(648), 0.05, 0.0025],
              [PX(546), PY(672), 0.085, 0.0025],
            ].map(Q),
            6,
          ),
          '#d4d8db',
        );
      }

      // più cilindri: canne con testa in ergal e candela, e i carburatori con il loro cornetto
      for (let i = 0; cil > 1 && i < cil; i++) {
        const s = i % 2 ? -1 : 1;
        const o = [PX(500), PY(615), s * 0.075];
        const d = U3.uni([1, 0.12, s * 0.1]);
        A.metal.add(
          tornio(
            [
              [0.036, 0],
              [0.038, 0.006],
              [0.038, 0.062],
              [0.034, 0.066],
              [0.034, 0.07],
              [0.04, 0.072],
              [0.04, 0.09],
              [0.03, 0.098],
              [0.009, 0.1],
              [0.007, 0.122],
              [0, 0.123],
            ],
            N(20),
          ),
          '#b9bec2',
          verso(o, d),
        );
        const c = [PX(405), PY(585), s * 0.085];
        const e = U3.uni([-0.55, 0.75, s * 0.35]);
        A.metal.add(
          tornio(
            [
              [0.015, -0.03],
              [0.017, 0],
              [0.022, 0.004],
              [0.022, 0.036],
              [0.017, 0.04],
              [0.018, 0.052],
              [0.026, 0.064],
              [0.024, 0.064],
              [0.014, 0.05],
              [0, 0.05],
            ],
            N(16),
          ),
          i % 2 ? '#c8a24a' : '#cfd3d6',
          verso(c, e),
        );
      }
    }
  }

  if (sh && tb) {
    geoTurbo(A.metal, O, 0.62, 0.24, O.mari[0], lo, N);
  }

  // ===== sterzo =====
  const F0 = gruppi();

  if (sh) {
    const R0 = O.R[0];
    const [pr, a0, a1, pw] = O.par;
    const [fx, fy, fz] = O.forc;

    for (const e of [0, 1]) {
      const p = posa(
        Z,
        'ver',
        (s, t0) => {
          const v = (t0 + e) / 2;
          const th = (mix(a0, a1, s) * Math.PI) / 180;
          const a = ((v * 2 - 1) * Math.PI) / 2;
          const k = Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.9));
          const r = pr + 0.028 * k - 0.045 * Math.pow(Math.abs(Math.sin(a)), 3);
          return [
            Math.cos(th) * r,
            R0 + Math.sin(th) * r,
            pw * (0.72 + 0.28 * k) * sp(Math.sin(a), 0.8),
            e ? 1 - s : s,
            v,
          ];
        },
        { nu: 24, nv: 9, reg: 'ff', c: () => [0, R0, 0], sp: 0.004, g: 0.0003, b: 0.0012, nofl: 1 },
      );
    }

    for (const s of [-1, 1]) {
      const P0 = [-0.012, R0, s * fz];
      const P1 = [fx - W, fy, s * fz];
      const d = U3.uni(U3.sub(P1, P0));
      const l = U3.len(U3.sub(P1, P0));
      const V = verso(P0, d);
      Z.metal.add(
        tornio(
          [
            [0.014, -0.015],
            [0.0215, 0.0],
            [0.022, l * 0.3],
            [0.024, l * 0.31],
            [0.024, l * 0.44],
            [0.017, l * 0.455],
          ],
          N(18),
        ),
        '#2c2e32',
        V,
      );
      Z.metal.add(
        tornio(
          [
            [0.0145, l * 0.44],
            [0.0145, l],
          ],
          N(14),
        ),
        '#c3c7cb',
        V,
      );
      Z.gomma.add(
        tornio(
          [
            [0.0145, l * 0.45],
            [0.0205, l * 0.455],
            [0.018, l * 0.485],
            [0.0147, l * 0.49],
          ],
          N(12),
        ),
        '#0d0e0f',
        V,
      );
      rod(
        Z.plast,
        [-0.02, R0 + 0.06, s * fz],
        [Math.cos(1.6) * pr, R0 + Math.sin(1.6) * (pr - 0.02), s * pw * 0.8],
        0.008,
        blk,
        N(8),
      );
      Z.metal.add(
        tornio(
          [
            [0.012, 0],
            [0.012, 0.008],
            [0.008, 0.01],
            [0, 0.006],
          ],
          N(12),
        ),
        '#c9ced2',
        verso([-0.005, R0, s * (fz + 0.018)], [0, 0, s]),
      );
    }

    pinzaF(N, lo, Z, -0.088, R0 + 0.078, -0.064, 0.98, '#c0a040');
    Z.metal.add(
      tornio(
        [
          [0.0105, -fz - 0.02],
          [0.0105, fz + 0.02],
        ],
        N(12),
      ),
      '#cfd3d6',
      verso([0, R0, 0], [0, 0, 1]),
    );
    Z.gomma.add(
      tubo(
        [
          [-0.105, R0 + 0.105, -0.07, 0.0034],
          [-0.135, R0 + 0.17, -0.078, 0.0034],
          [-0.12, R0 + 0.28, -fz - 0.012, 0.0034],
          [fx - W - 0.03, fy, -fz * 0.8, 0.0034],
        ],
        N(6),
      ),
      '#0b0b0c',
    );
  } else {
    const fT = MO
      ? MO.fen
      : f === 1
        ? [
            [958, 512, 532, 0.06],
            [972, 496, 532, 0.1],
            [1010, 482, 532, 0.115],
            [1050, 470, 531, 0.115],
            [1085, 488, 531, 0.1],
            [1104, 512, 531, 0.07],
            [1115, 528, 532, 0.015],
          ]
        : [
            [925, 500, 548, 0.05],
            [945, 480, 540, 0.1],
            [985, 468, 534, 0.118],
            [1040, 466, 530, 0.12],
            [1080, 482, 530, 0.105],
            [1102, 506, 531, 0.075],
            [1114, 526, 532, 0.015],
          ];

    const FF = pxS(fT).map((s, i) => [i, ...s]);
    const dx = -WB + O.fx;
    const dy = O.R[0] - 0.207;

    const Fe = (u, v) => {
      const i = v * (fT.length - 1);
      const a = (u * 2 - 1) * Math.PI * 0.56;
      const t = tab(FF, i, 2);
      const b = tab(FF, i, 3);
      const w = tab(FF, i, 4);
      return [
        tab(FF, i, 1) + dx,
        b + (t - b) * Math.max(-0.35, sp(Math.cos(a), 0.75)) + dy,
        w * sp(Math.sin(a), 0.75),
        1 - u,
        v,
      ];
    };

    const cF = p => [p[0], O.R[0], 0];

    const pf = posa(Z, 'ver', Fe, {
      nu: 26,
      nv: 24,
      reg: 'ff',
      c: cF,
      sp: 0.004,
      g: 0,
      b: 0.0018,
      nofl: 1,
    });

    Z.plast.add(
      surf(N(18), N(14), (u, v) => pf.Q(mix(0.02, 0.98, u), mix(0.02, 0.98, v), -0.0045)),
      '#0a0b0c',
    );

    for (const e of [0.16, 0.84]) {
      vite(Z, pf, e, 0.5);
    }

    // forcella monobraccio a sinistra: braccio, molla, idraulico, pinza
    const g = F0;
    g.metal.add(
      tubo(
        [
          [PX(940) - WB, PY(470), -0.03, 0.021],
          [-0.068, 0.33, -0.062, 0.021],
          [-0.08, 0.29, -0.077, 0.022],
          [-0.085, 0.25, -0.08, 0.022],
        ],
        N(12),
      ),
      blk,
    );
    g.metal.add(
      loft(
        [
          [-0.105, 0.024, -0.02, 0.013],
          [-0.09, 0.028, -0.024, 0.016],
          [-0.045, 0.02, -0.018, 0.013],
          [0.0, 0.024, -0.024, 0.015],
          [0.018, 0.014, -0.014, 0.012],
        ],
        4,
        N(14),
        N(10),
      ),
      '#aeb3b8',
      M(0, 0.215, -0.095, 0, 0, -0.42),
    );
    g.metal.add(
      tornio(
        [
          [0.022, -0.004],
          [0.022, 0.006],
          [0.017, 0.01],
          [0.01, 0.01],
          [0.008, 0.004],
          [0, 0.004],
        ],
        N(14),
      ),
      '#c9ced2',
      verso([0, 0.207, -0.112], [0, 0, -1]),
    );
    const hi = [-0.045, PY(470) - 0.01, -0.088];
    const lw = [-0.02, 0.22, -0.108];
    const dd = U3.uni(U3.sub(hi, lw));
    const ll = U3.len(U3.sub(hi, lw));
    g.metal.add(
      tornio(
        [
          [0.0095, 0],
          [0.0095, ll * 0.5],
          [0.0145, ll * 0.5],
          [0.0145, ll],
        ],
        N(12),
      ),
      '#c9ccd0',
      verso(lw, dd),
    );
    molla(
      g.metal,
      U3.mad(lw, dd, 0.045),
      U3.mad(lw, dd, ll * 0.86),
      0.0245,
      0.005,
      8,
      '#f4f4f4',
      lo,
    );
    g.metal.add(
      tornio(
        [
          [0.012, 0],
          [0.015, 0.004],
          [0.015, 0.11],
          [0.013, 0.118],
          [0, 0.118],
        ],
        N(14),
      ),
      f === 1 ? '#8a3fb0' : '#b48a3c',
      verso([0.03, 0.2, -0.118], [-0.1, 1, 0]),
    );
    pinzaF(N, lo, g, -0.07, 0.262, -0.047, 0.9, '#caa23a');
    g.metal.add(
      tornio(
        [
          [0.0105, -0.09],
          [0.0105, 0.05],
        ],
        N(10),
      ),
      '#cfd3d6',
      verso([0, 0.207, 0], [0, 0, 1]),
    );
    g.gomma.add(
      tubo(
        [
          [-0.09, 0.285, -0.055, 0.0032],
          [-0.12, 0.34, -0.06, 0.0032],
          [-0.115, 0.42, -0.05, 0.0032],
          [PX(930) - WB, PY(455), -0.03, 0.0032],
        ],
        N(6),
      ),
      '#0b0b0c',
    );

    if (MO) {
      const k = (0.5 - O.R[0]) / 0.293;

      for (const G of Object.values(F0)) {
        for (let i = 0; i < G.p.length; i += 3) {
          const h = G.p[i + 1] - 0.207;
          G.p[i] += O.fx * clamp(1 - h / 0.293, 0, 1);
          G.p[i + 1] = h * (h > 0 ? k : 1) + O.R[0];
        }
      }
    }

    sposta(F0, Z);
  }

  // coprimanubrio
  const HB = MO
    ? MO.hb
    : [
        [108, 815, 850, 0.085],
        [118, 792, 860, 0.112],
        [135, 784, 872, 0.116],
        [160, 798, 884, 0.1],
        [185, 808, 894, 0.078],
        [205, 815, 890, 0.064],
        [236, 824, 868, 0.058],
      ];

  const [gx, gy, gz] = O.pil.g;
  const X = gx - W;

  if (sh) {
    const Ma = mezzo(O.man, 2.4);

    for (const s of [1, -1]) {
      posa(
        Z,
        'ver',
        (u, t) => {
          const p = Ma(u, mix(-0.0018, 1.0018, t), s);
          return [p[0] - W, p[1], p[2], 0.3, 0.3];
        },
        { nu: 16, nv: 16, reg: 'hb', c: () => [1.08 - W, 1.04, 0], g: 0.0006, b: 0.002 },
      );
    }

    const F = (z, y) => [1.203 - W - 0.9 * z * z - 0.6 * (y - 1.04) * (y - 1.04), y, z];
    const e = { t: 'faro', l: [[0, 1.041, 0.027]], lar: 1 };

    const P = [
      [0, 1.082],
      [0.052, 1.082],
      [0.07, 1.07],
      [0.066, 1.012],
      [0.05, 1.0],
      [0, 1.0],
      [-0.05, 1.0],
      [-0.066, 1.012],
      [-0.07, 1.07],
      [-0.052, 1.082],
    ];

    const n = contorno(P, 30);
    Z.plast.add(
      griglia(
        [
          [1.12, -0.05],
          [1.09, -0.008],
          [1.06, 0],
        ].map(([k, d]) =>
          n.map(p => {
            const q = F(p[0] * k, 1.041 + (p[1] - 1.041) * k);
            return [q[0] + d, q[1], q[2]];
          }),
        ),
      ),
      '#1a1b1e',
    );
    incavo(Z, F, e, P);
    Z.plast.add(
      loft(
        [
          [0.96 - W, 1.09, 1.05, 0.07],
          [1.02 - W, 1.138, 1.06, 0.1],
          [1.09 - W, 1.145, 1.085, 0.08],
          [1.11 - W, 1.13, 1.09, 0.05],
        ],
        3.4,
        N(18),
        N(10),
      ),
      blk,
    );
  } else {
    const Ma = (a, py) => {
      const xb = tab(HB, py, 1);
      const xf = tab(HB, py, 2);
      const w = tab(HB, py, 3);
      return [
        PX((xb + xf) / 2 + ((xf - xb) / 2) * sp(Math.cos(a), 0.8)) - W,
        PY(py),
        w * sp(Math.sin(a), 0.8),
        clamp(0.5 - a / Math.PI, 0.02, 0.98),
        (py - 108) / 128,
      ];
    };

    const cH = p => [PX(838) - W, p[1], 0];
    posa(Z, 'ver', (s, t) => Ma((s - 0.5) * Math.PI, 108 + 128 * t), {
      nu: 24,
      nv: 18,
      reg: 'hb',
      c: cH,
      g: 0.0008,
    });
    posa(
      Z,
      'ver',
      (s, t) => {
        const p = Ma((s + 0.5) * Math.PI, 108 + 128 * t);
        p[3] = 0.02;
        return p;
      },
      { nu: 20, nv: 14, reg: 'hb', c: cH, g: 0.0008 },
    );
    const FH = (z, y) => Ma(Math.asin(clamp(sp(z / tab(HB, y, 3), 1.25), -0.999, 0.999)), y);

    for (const e of FORI[mo] || []) {
      if (e.r) {
        incavo(Z, FH, e, e.P);
      }
    }

    if (mc) {
      Z.plast.add(MyChron.sede(mo, N), blk);
    } else {
      Z.plast.add(
        loft(
          [
            [PX(796) - W, PY(110), PY(114), 0.05],
            [PX(806) - W, PY(104), PY(114), 0.075],
            [PX(830) - W, PY(101), PY(114), 0.092],
            [PX(850) - W, PY(106), PY(114), 0.06],
          ],
          3,
          N(18),
          N(8),
        ),
        blk,
      );

      if (f === 2) {
        Z.plast.add(
          surf(N(22), N(8), (u, v) => {
            const a = u * Math.PI * 2;
            const b = (v * Math.PI) / 2;
            const c = Math.cos(0.35);
            const d = Math.sin(-0.35);
            const x = Math.cos(a) * Math.sin(b) * 0.06;
            const y = Math.cos(b) * 0.03;
            return [
              PX(828) - W + x * c - y * d,
              PY(107) + x * d + y * c,
              Math.sin(a) * Math.sin(b) * 0.087,
            ];
          }),
          '#2a2e33',
        );
      }
    }

    for (const s of [-1, 1]) {
      Z.ver.add(
        surf(
          N(18),
          N(10),
          (u, v) => {
            const z = 0.08 + 0.155 * v;
            const r = 0.043 * (1 - 0.25 * v) * (1 - 0.35 * liscia(0.86, 1, v));
            const a = u * Math.PI * 2;
            return [
              PX(824 + v * -10) - W + Math.cos(a) * r * 1.05,
              PY(146) + Math.sin(a) * r + 0.012 * v,
              s * z,
              0.06,
              0.9,
            ];
          },
          AT.hb,
        ),
      );
      Z.plast.add(
        tornio(
          [
            [0.031, -0.006],
            [0.031, 0.004],
            [0.022, 0.009],
            [0.014, 0.01],
          ],
          N(16),
        ),
        blk,
        verso([PX(814) - W, PY(142), s * 0.234], [0, 0, s]),
      );
    }

    if (mo === 'scarabeo') {
      const F = (z, y) => [
        PX(866) - W + 0.056 - 1.2 * z * z - 1.2 * Math.pow(PY(y) - PY(152), 2),
        PY(y),
        z,
      ];

      const c = n =>
        Array.from({ length: n }, (_, i) => [
          Math.sin((i / n) * 6.28319) * 0.064,
          152 + (Math.cos((i / n) * 6.28319) * 0.064) / 0.001644,
        ]);

      Z.metal.add(
        tornio(
          [
            [0, -0.07],
            [0.03, -0.062],
            [0.054, -0.036],
            [0.066, -0.004],
            [0.068, 0.006],
            [0.064, 0.01],
            [0.058, 0.006],
          ],
          N(30),
        ),
        '#c9ced2',
        verso([PX(866) - W + 0.045, PY(152), 0], [1, 0, 0]),
      );
      incavo(Z, F, { t: 'faro', l: [[0, 152, 0.036]] }, c(12));
    }
  }

  if (!mc) {
    const n = U3.uni([-0.55, 0.83, 0]);
    const e = U3.uni([0.83, 0.55, 0]);
    const c = sh ? [0.985 - W, 1.128, 0] : [PX(806) - W, PY(102) + 0.004, 0];
    const w = sh ? 0.15 : 0.105;
    const h = w * 0.5;
    const bk = () => [c[0] + 0.1, c[1] - 0.2, 0];
    Z.plast.add(
      piatto(U3.mad(c, n, 0.006), [0, 0, 1], e, w + 0.014, h + 0.014, {
        c: bk,
        b: 0.003,
        sp: 0.022,
      }).g,
      blk,
    );
    Z.dec.add(
      surf(
        2,
        2,
        (u, v) => {
          const p = U3.mad(
            U3.mad(U3.mad(c, [0, 0, 1], (u - 0.5) * w), e, (0.5 - v) * h),
            n,
            0.0072,
          );

          p[3] = u;
          p[4] = v;
          return p;
        },
        DP.cru,
      ),
    );
    Z.cristallo.add(piatto(U3.mad(c, n, 0.0088), [0, 0, 1], e, w + 0.004, h + 0.004, { c: bk }).g);
  }

  manubrio(Z, O.pil.g, W, N, lo, sh ? '#2c2e32' : '#6d7277', 1);
  return (geoCache[key] = { corpo: chiudi(A), sterzo: chiudi(Z) });
}
