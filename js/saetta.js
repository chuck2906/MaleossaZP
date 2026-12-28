// Livrea "Team Beep Beep" per lo Zip. Saetta è una mascotte originale: una coturnice siciliana col
// casco, che corre lasciando una scia di fumo.
// Si disegna in piano, nelle misure della fiancata, e poi si adatta alla forma della prima o della
// seconda serie.
function saetta(x, c) {
  // rivolta a destra, larga circa 150, centrata sul corpo
  const O = '#1a1210';

  const pel = (f, col, w = 4) => {
    x.beginPath();
    f();

    if (col) {
      x.fillStyle = col;
      x.fill();
    }

    if (w) {
      x.strokeStyle = O;
      x.lineWidth = w;
      x.stroke();
    }
  };

  x.save();
  x.lineJoin = x.lineCap = 'round';

  // zampe da velocista: coscia piumata e muscolosa, stinco sottile, stivaletto
  const gamba = (A, G, E, rot, a, b) => {
    x.strokeStyle = O;
    x.lineWidth = 12;
    x.beginPath();
    x.moveTo(...G);
    x.lineTo(...E);
    x.stroke();
    x.strokeStyle = a;
    x.lineWidth = 6;
    x.stroke();
    const d = Math.atan2(G[1] - A[1], G[0] - A[0]);
    const l = Math.hypot(G[0] - A[0], G[1] - A[1]);
    x.save();
    x.translate(...A);
    x.rotate(d);
    pel(
      () => {
        x.moveTo(-9, -3);
        x.bezierCurveTo(-7, -17, l * 0.45, -15, l + 4, -5);
        x.quadraticCurveTo(l + 7, 3, l - 1, 5);
        x.bezierCurveTo(l * 0.5, 9, -10, 14, -9, -3);
        x.closePath();
      },
      b,
      3.5,
    );
    x.restore();
    x.save();
    x.translate(...E);
    x.rotate(rot);
    pel(
      () => {
        x.moveTo(-8, -11);
        x.lineTo(7, -11);
        x.lineTo(8, -3);
        x.quadraticCurveTo(25, -3, 25, 7);
        x.lineTo(-9, 7);
        x.closePath();
      },
      '#f4f4f0',
      3.5,
    );
    x.fillStyle = c[2];
    x.fillRect(-7, -9, 13, 4);
    x.restore();
  };

  gamba([-20, 10], [-48, 30], [-76, 26], 1.3, '#c94a35', '#7d4a30');

  // coda corta e affusolata
  for (const [a, k] of [
    [-0.2, '#6b4a36'],
    [0.06, '#8a6045'],
  ]) {
    x.save();
    x.translate(-44, 2);
    x.rotate(a);
    pel(
      () => {
        x.moveTo(8, -7);
        x.quadraticCurveTo(-22, -10, -36, -1);
        x.quadraticCurveTo(-22, 6, 8, 7);
        x.closePath();
      },
      k,
      3.5,
    );
    x.restore();
  }

  // busto a V: petto in fuori, vita stretta
  const busto = () => {
    x.moveTo(-50, -2);
    x.quadraticCurveTo(-20, -22, 20, -34);
    x.quadraticCurveTo(54, -40, 58, -12);
    x.quadraticCurveTo(58, 10, 30, 17);
    x.quadraticCurveTo(2, 17, -20, 15);
    x.quadraticCurveTo(-42, 12, -50, -2);
    x.closePath();
  };

  pel(busto, '#a8643f');
  x.save();
  x.beginPath();
  busto();
  x.clip();
  x.fillStyle = '#ffe3b5';
  x.beginPath();
  x.moveTo(62, -24);
  x.quadraticCurveTo(34, -12, 20, 2);
  x.quadraticCurveTo(-8, 9, -34, 10);
  x.lineTo(-30, 40);
  x.lineTo(64, 40);
  x.fill();

  // fianchi a barre bianche e nere
  for (let i = 0; i < 4; i++) {
    x.save();
    x.translate(-24 + i * 10, 9);
    x.rotate(0.45);
    x.fillStyle = '#fff';
    x.fillRect(-4, -8, 8, 22);
    x.fillStyle = '#1a1210';
    x.fillRect(-1, -8, 4, 22);
    x.restore();
  }

  // taglio del pettorale
  x.strokeStyle = '#c98f5a';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(53, -1);
  x.quadraticCurveTo(42, 8, 30, 3);
  x.stroke();
  x.restore();
  gamba([10, 11], [42, 20], [55, 48], -0.2, '#e2583f', '#a8643f');
  // ala raccolta come il braccio di chi scatta
  pel(
    () => {
      x.moveTo(30, -22);
      x.quadraticCurveTo(4, -30, -24, -25);
      x.quadraticCurveTo(-46, -24, -62, -32);
      x.quadraticCurveTo(-54, -18, -44, -14);
      x.quadraticCurveTo(-48, -10, -54, -10);
      x.quadraticCurveTo(-38, 0, -20, -1);
      x.quadraticCurveTo(18, 4, 30, -22);
    },
    '#7d4a30',
    3.5,
  );
  x.strokeStyle = '#5c3522';
  x.lineWidth = 3;

  for (const [a, b] of [
    [-6, -12],
    [-14, -6],
  ]) {
    x.beginPath();
    x.moveTo(a + 14, b);
    x.quadraticCurveTo(a - 8, b, a - 26, b - 5);
    x.stroke();
  }

  // testa più piccola, col collo corto e proteso
  x.translate(17, -9);
  x.scale(0.78, 0.78);
  x.rotate(0.06);
  // gola bianca col collare nero, testa grande e casco
  pel(() => x.ellipse(44, -26, 24, 22, 0.3, 0, 7), '#fff', 4);
  x.strokeStyle = O;
  x.lineWidth = 7;
  x.beginPath();
  x.arc(42, -28, 23, 0.35, 2.2);
  x.stroke();
  pel(
    () => {
      x.moveTo(70, -44);
      x.quadraticCurveTo(92, -42, 96, -31);
      x.quadraticCurveTo(82, -25, 68, -28);
      x.closePath();
    },
    '#e2402c',
    3.5,
  );
  pel(
    () => {
      x.moveTo(70, -28);
      x.quadraticCurveTo(82, -25, 86, -24);
      x.quadraticCurveTo(78, -16, 66, -20);
      x.closePath();
    },
    '#b52a1c',
    3,
  );
  pel(
    () => {
      x.moveTo(18, -30);
      x.quadraticCurveTo(12, -72, 48, -74);
      x.quadraticCurveTo(76, -74, 78, -48);
      x.lineTo(44, -46);
      x.quadraticCurveTo(40, -30, 18, -30);
    },
    c[2],
    4,
  );
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(30, -70);
  x.quadraticCurveTo(20, -55, 21, -34);
  x.lineTo(29, -34);
  x.quadraticCurveTo(28, -56, 40, -73);
  x.fill();
  // occhialoni e occhio deciso
  x.strokeStyle = O;
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(22, -46);
  x.lineTo(54, -44);
  x.stroke();
  pel(() => x.ellipse(63, -44, 15, 13, 0.05, 0, 7), '#fff', 5);
  x.fillStyle = O;
  x.beginPath();
  x.ellipse(68, -42, 5, 7, 0, 0, 7);
  x.fill();
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(51, -56);
  x.lineTo(75, -49);
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(70, -45, 1.8, 0, 7);
  x.fill();
  x.restore();
}

// La scia: nuvole che si gonfiano verso la coda dello scooter
function scia(x, x0, y0, x1, y1, r0, r1, n = 9) {
  const P = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return [lerp(x0, x1, t), lerp(y0, y1, t), lerp(r0, r1, t)];
  });

  const B = P.flatMap(([a, b, r], i) => [
    [a, b - r * 0.5, r * (i % 2 ? 0.62 : 0.74)],
    [a + r * 0.2, b + r * 0.5, r * (i % 2 ? 0.76 : 0.6)],
    [a, b, r * 0.8],
  ]);

  for (const [g, col] of [
    [5, '#1a1210'],
    [0, '#c9c4ba'],
  ]) {
    x.fillStyle = col;
    x.beginPath();

    for (const [a, b, r] of B) {
      x.moveTo(a + r + g, b);
      x.arc(a, b, r + g, 0, 7);
    }

    x.fill();
  }

  x.fillStyle = '#fffdf6';
  x.beginPath();

  for (const [a, b, r] of B) {
    x.moveTo(a + r * 0.92, b - r * 0.12);
    x.arc(a, b - r * 0.12, r * 0.9, 0, 7);
  }

  x.fill();
}

// Altezza lungo la fiancata: la curva vera del pannello, spezzata negli stessi punti in cui geoPic
// la divide in facce
const alt = (() => {
  const f = v => {
    const e = Math.cos(clamp(v, 0, 1) * Math.PI);
    return 0.5 - 0.5 * Math.sign(e) * Math.pow(Math.abs(e), 2 / 3.2);
  };

  const T = [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 7.2, 7.92, 9, 10, 11, 12].map(j => (j / 12) * 0.6),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map(j => 0.6 + (j / 8) * 0.4),
  ].map(v => [v, f(v)]);

  return v => lineare(T, v);
})();

// Sfondo della fiancata per il team del giocatore. g: 0 solo linee, 1 bandiera a scacchi, 2 onde, 3 graffi
function sfondoTeam(x, g, c) {
  x.save();
  x.lineCap = 'round';
  x.lineJoin = 'round';

  if (g === 1) {
    x.transform(1, 0.24, -0.35, 1, 452, 300);

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 13; j++) {
        x.globalAlpha = 0.95 - i * 0.12;
        x.fillStyle = (i + j) % 2 ? c[1] : c[2];
        x.fillRect(-i * 17, j * 15, 17, 15);
      }
    }
  } else if (g === 2) {
    x.strokeStyle = c[1];

    for (let i = 0; i < 5; i++) {
      x.globalAlpha = 0.85 - i * 0.13;
      x.lineWidth = 11 - i * 1.4;
      x.beginPath();
      x.arc(560, 476, 96 + i * 30, 2.55, 4.1);
      x.stroke();
    }
  } else if (g === 3) {
    x.fillStyle = c[2];

    for (let i = 0; i < 4; i++) {
      const a = 470 + i * 17;
      const b = 318 + i * 10;
      x.beginPath();
      x.moveTo(a + 34, b);
      x.quadraticCurveTo(a - 2, b + 66, a - 34, b + 146 - i * 14);
      x.quadraticCurveTo(a - 16, b + 66, a + 22, b - 2);
      x.fill();
    }
  }

  x.restore();
}

function fiancoTeam(X, reg, look) {
  const mir = reg === 'bl';
  const B = BODY[look.r];
  const S = X.canvas.width;
  const k = S / 512;
  const ox = 215;
  const oy = 292;
  const w = 445;
  const h = 332;
  const c = look.c;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  const x = cv.getContext('2d', { willReadFrequently: true });

  const flip = f => {
    x.save();
    x.scale(k, k);

    if (mir) {
      x.translate(w, 0);
      x.scale(-1, 1);
    }

    x.translate(-ox, -oy);
    f();
    x.restore();
  };

  const te = livreaDi(look) || 1;
  const T = squadraDi(te); // null per Ottica Vaccaro

  const testo = (t, a, b, H, col, o) => {
    x.save();
    x.scale(k, k);
    pathText(x, t, mir ? w - (a - ox) : a - ox, b - oy, H, col, {
      ...o,
      rot: mir ? -o.rot : o.rot,
    });
    x.restore();
  };

  flip(() => {
    x.fillStyle = c[0];
    x.fillRect(ox, oy, w, h);
    // fascia bassa e linee di velocità
    x.fillStyle = c[2];
    x.beginPath();
    x.moveTo(ox, 410);
    x.quadraticCurveTo(400, 528, 670, 556);
    x.lineTo(670, 640);
    x.lineTo(ox, 640);
    x.fill();
    x.strokeStyle = c[1];
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(ox, 404);
    x.quadraticCurveTo(400, 522, 670, 550);
    x.stroke();
    x.lineCap = 'round';
    x.lineWidth = 4;

    for (const [a, b, l] of te === LIVREA_OTTICA
      ? []
      : [
          [455, 372, 60],
          [588, 388, 50],
          [596, 470, 40],
        ]) {
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + l, b + 5);
      x.stroke();
    }

    if (te === LIVREA_OTTICA) {
      sfondoOttica(x);
      return;
    }

    if (te === 1) {
      scia(x, 470, 486, 250, 340, 30, 74);
      x.translate(519, 470);
      x.rotate(0.06);
      x.scale(0.86, 0.86);
      saetta(x, c);
    } else {
      sfondoTeam(x, T.g, c);
    }
  });

  if (te === LIVREA_OTTICA) {
    // il logo si legge dritto su tutti e due i lati
    x.save();
    x.scale(k, k);
    logoOttica(x, mir ? w - (458 - ox) : 458 - ox, 430 - oy, 258, mir ? -0.2 : 0.2);
    x.restore();
  } else if (te === 1) {
    const [a, b] = T.r;
    testo(a, 366, 386, 36, c[0], { rot: 0.24, sx: 1.2, max: 140 });
    testo(b, 378, 425, 48, '#d3151d', { rot: 0.24, sx: 1.05, max: 140, st: '#fff' });
  } else {
    // anche il logo del team, sopra al disegno
    x.save();
    x.scale(k, k);
    x.translate(mir ? w - (532 - ox) : 532 - ox, 466 - oy);
    x.rotate(mir ? -0.1 : 0.1);
    Squadre.figura(x, T, 182);
    x.restore();
    const [a, b] = T.r;
    testo(a, 366, 382, 36, '#fff', { rot: 0.24, sx: 1.2, max: 140, st: _O });
    testo(b, 376, 430, 60, '#fff', { rot: 0.24, sx: 1.05, max: 128, st: _O });
  }

  if (te !== LIVREA_OTTICA) {
    testo('MALOSSI', 560, 580, 24, inkOn(c[2]), { rot: 0.06, sx: 1.3 });
  }

  // dal piano alla texture: per ogni punto (s, q) della carrozzeria si legge il disegno dove quel
  // punto sta davvero
  const s = x.getImageData(0, 0, cv.width, cv.height).data;
  const W = cv.width;
  const H = cv.height;
  const a = AT[reg];
  const n = Math.round(a[2] * S);
  const D = new ImageData(n, n);
  const d = D.data;
  const top = [];
  const bot = [];

  for (let i = 0; i < n; i++) {
    const u = mir ? 1 - (i + 0.5) / n : (i + 0.5) / n;
    top[i] = tab(B.top, u, 1);
    bot[i] = tab(B.bot, u, 1);
  }

  for (let j = 0; j < n; j++) {
    const v = (j + 0.5) / n;
    const r = tab(B.rear, v, 1);
    const f = tab(B.front, v, 1);
    const q = alt(v);

    for (let i = 0; i < n; i++) {
      const u = mir ? 1 - (i + 0.5) / n : (i + 0.5) / n;
      const px = lerp(r, f, u) - ox;
      const X1 = clamp((mir ? w - px : px) * k - 0.5, 0, W - 1.01);
      const Y1 = clamp((lerp(top[i], bot[i], q) - oy) * k - 0.5, 0, H - 1.01);
      const xi = X1 | 0;
      const yi = Y1 | 0;
      const e = X1 - xi;
      const g = Y1 - yi;
      const p = (yi * W + xi) * 4;
      const o = (j * n + i) * 4;

      for (let m = 0; m < 3; m++) {
        d[o + m] =
          (s[p + m] * (1 - e) + s[p + 4 + m] * e) * (1 - g) +
          (s[p + W * 4 + m] * (1 - e) + s[p + W * 4 + 4 + m] * e) * g;
      }

      d[o + 3] = 255;
    }
  }

  X.putImageData(D, Math.round(a[0] * S), Math.round(a[1] * S));
}
