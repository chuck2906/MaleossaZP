// Team corsa: stemma, livrea dello Zip, nome in stanza e meccanico. Non cambia le prestazioni.
// salvataggio.team e look.te: 0 nessuno, poi la posizione in TEAM. look.l usa gli stessi numeri per la livrea
// completa dello Zip
const TEAM = [
  null,
  {
    n: 'Team Beep Beep',
    r: ['TEAM', 'BEEP BEEP'],
    m: 'Sfrecci e lasci solo fumo.',
    c: ['#0f5f55', '#fff0d2', '#ff7a1a'],
    mec: 'Peppe il Cinese',
    mb: 'Peppe',
  },
  {
    n: 'Training RR',
    r: ['TRAINING', 'RR'],
    m: 'Ogni giorno in allenamento, ogni sera un tempo nuovo.',
    c: ['#c8141d', '#ffffff', '#16181c'],
    mec: 'Franceschino',
    mb: 'Franceschino',
  },
  {
    n: 'Team Tromba',
    r: ['TEAM', 'TROMBA'],
    m: 'Vi suoniamo dal via al traguardo.',
    c: ['#41178a', '#ffc52b', '#17101f'],
    mec: 'Roberto',
    mb: 'Roberto',
  },
  {
    n: 'Team Lupo',
    r: ['TEAM', 'LUPO'],
    m: 'Si caccia in branco.',
    c: ['#26313e', '#e4ebf1', '#1f9bff'],
    mec: 'Piero',
    mb: 'Piero',
  },
];

const okTeam = v => (Number.isInteger(v) && v > 0 && v < TEAM.length ? v : 0);

const mecc = corto => {
  const t = TEAM[okTeam(salvataggio.team)];
  return t ? (corto ? t.mb : t.mec) : corto ? 'meccanico' : 'Il meccanico';
};

const conMecc = (p, no) => {
  const t = TEAM[okTeam(salvataggio.team)];
  return t ? p + ' ' + t.mec : no;
}; // chi lavora in officina

// Le figure guardano a destra e stanno in circa 150x115, centrate sull'origine
const _O = '#14110f';

const _pel =
  x =>
  (f, col, w = 4) => {
    x.beginPath();
    f();

    if (col) {
      x.fillStyle = col;
      x.fill();
    }

    if (w) {
      x.strokeStyle = _O;
      x.lineWidth = w;
      x.stroke();
    }
  };

const _pol = (x, P) => () => {
  P.forEach((p, i) =>
    i ? (p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p)) : x.moveTo(...p),
  );
  x.closePath();
};

const FIGURE = [
  null,
  (x, c) => saetta(x, c),
  // cronometro da pista con le ali, le due R sul quadrante restano leggibili anche sul lato
  // sinistro
  (x, c, mir) => {
    const p = _pel(x);
    x.save();
    x.lineJoin = x.lineCap = 'round';

    for (const [y, l, k] of [
      [-26, 44, c[1]],
      [-4, 62, c[1]],
      [18, 48, c[1]],
    ]) {
      p(
        _pol(x, [
          [-18, y - 9],
          [-18 - l, y - 12],
          [-34 - l, y - 3, -14 - l, y + 5],
          [-18, y + 10],
        ]),
        k,
        4,
      );
    }

    p(() => x.rect(4, -62, 20, 15), '#9aa1a8');
    p(() => x.rect(-3, -70, 34, 11), c[2]);
    x.save();
    x.translate(14, -2);
    x.rotate(0.72);
    p(() => x.rect(-6, -60, 12, 13), c[2]);
    x.restore();
    p(() => x.arc(14, 2, 47, 0, 7), '#aeb5bc', 5);
    p(() => x.arc(14, 2, 38, 0, 7), '#ffffff', 4);
    x.strokeStyle = _O;

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      x.lineWidth = i % 3 ? 2.5 : 5;
      x.beginPath();
      x.moveTo(14 + Math.cos(a) * 36, 2 + Math.sin(a) * 36);
      x.lineTo(14 + Math.cos(a) * (i % 3 ? 31 : 28), 2 + Math.sin(a) * (i % 3 ? 31 : 28));
      x.stroke();
    }

    x.save();
    x.translate(14, 6);

    if (mir) {
      x.scale(-1, 1);
    }

    pathText(x, 'RR', 0, 3, 40, c[0], { sx: 1.35, st: _O });
    x.restore();
    x.strokeStyle = c[0];
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(14, -14);
    x.lineTo(30, -29);
    x.stroke();
    x.restore();
  },
  // tromba che spara note, con lo sguardo cattivo sulla campana
  (x, c) => {
    const p = _pel(x);
    const G = '#ffc52b';
    const D = '#d98a0c';
    x.save();
    x.rotate(-0.16);
    x.lineJoin = x.lineCap = 'round';

    const tubo = (f, w) => {
      x.beginPath();
      f();
      x.strokeStyle = _O;
      x.lineWidth = w + 8;
      x.stroke();
      x.strokeStyle = G;
      x.lineWidth = w;
      x.stroke();
    };

    tubo(() => {
      x.moveTo(6, 24);
      x.lineTo(-46, 24);
      x.quadraticCurveTo(-62, 24, -62, 10);
      x.quadraticCurveTo(-62, -4, -46, -4);
      x.moveTo(6, 24);
      x.quadraticCurveTo(20, 24, 20, 10);
      x.quadraticCurveTo(20, -4, 6, -4);
    }, 8);
    tubo(() => {
      x.moveTo(-74, -4);
      x.lineTo(20, -4);
    }, 10);
    p(() => x.rect(-84, -12, 10, 16), '#e9e4d8', 4);

    for (const a of [-34, -16, 2]) {
      p(() => x.rect(a - 6, -24, 12, 50), D, 4);
      p(() => x.rect(a - 3, -35, 6, 12), '#e9e4d8', 3);
      p(() => x.ellipse(a, -37, 9, 5, 0, 0, 7), c[0], 3);
    }

    p(
      _pol(x, [
        [14, -11],
        [38, -12, 54, -44],
        [60, -50, 64, -42],
        [70, -4, 64, 34],
        [60, 42, 54, 36],
        [38, 6, 14, 4],
      ]),
      G,
      5,
    );
    x.fillStyle = '#fff3c4';
    x.beginPath();
    x.moveTo(24, -10);
    x.quadraticCurveTo(42, -14, 54, -38);
    x.quadraticCurveTo(48, -14, 28, -6);
    x.fill();
    p(() => x.ellipse(62, -4, 9, 40, 0, 0, 7), '#5a2d08', 4);

    // occhi
    for (const [a, b] of [
      [40, -9],
      [52, -11],
    ]) {
      p(() => x.ellipse(a, b, 6, 8, 0, 0, 7), '#fff', 3);
      x.fillStyle = _O;
      x.beginPath();
      x.ellipse(a + 2, b + 1, 2.6, 4, 0, 0, 7);
      x.fill();
    }

    x.lineWidth = 5;
    x.strokeStyle = _O;
    x.beginPath();
    x.moveTo(31, -23);
    x.lineTo(45, -16);
    x.moveTo(59, -24);
    x.lineTo(48, -17);
    x.stroke();

    for (const [r, w] of [
      [20, 8],
      [34, 6],
    ]) {
      x.beginPath();
      x.arc(62, -4, r + 6, -0.75, 0.75);
      x.strokeStyle = _O;
      x.lineWidth = w + 6;
      x.stroke();
      x.strokeStyle = '#fff';
      x.lineWidth = w;
      x.stroke();
    }

    x.restore();
  },
  // testa di lupo in corsa, criniera all'indietro
  (x, c) => {
    const p = _pel(x);
    x.save();
    x.lineJoin = 'round';
    x.lineCap = 'round';
    p(
      _pol(x, [
        [10, -34],
        [-2, -62],
        [-16, -34],
        [-30, -58],
        [-36, -32],
        [-66, -46],
        [-54, -22],
        [-88, -22],
        [-62, -4],
        [-92, 12],
        [-58, 14],
        [-76, 38],
        [-44, 30],
        [-46, 54],
        [-22, 38],
        [-10, 56],
        [6, 36],
        [30, 10],
      ]),
      '#4a5868',
      5,
    );
    p(
      _pol(x, [
        [4, -34],
        [-14, -24],
        [-24, -4],
        [-48, 4],
        [-24, 14],
        [-34, 32],
        [-8, 26],
        [4, 42],
        [18, 24],
        [24, -10],
      ]),
      '#8b99a8',
      0,
    );
    p(
      _pol(x, [
        [4, -33],
        [4, -66],
        [26, -32],
      ]),
      '#4a5868',
      5,
    );
    p(
      _pol(x, [
        [10, -36],
        [8, -53],
        [20, -34],
      ]),
      '#d9868a',
      0,
    );
    // mandibola, bocca, muso
    p(
      _pol(x, [
        [14, 14],
        [20, 38, 46, 40],
        [60, 38, 62, 28],
        [44, 24, 30, 6],
      ]),
      '#e4ebf1',
      5,
    );
    p(
      _pol(x, [
        [20, 6],
        [30, 26, 56, 29],
        [60, 14, 66, 8],
      ]),
      '#a5131c',
      4,
    );
    p(
      _pol(x, [
        [30, 19],
        [44, 29, 54, 24],
        [46, 17, 34, 13],
      ]),
      '#f06a70',
      0,
    );

    for (const a of [42, 52]) {
      p(
        _pol(x, [
          [a - 5, 29],
          [a, 17],
          [a + 4, 29],
        ]),
        '#fff',
        2.5,
      );
    }

    p(
      _pol(x, [
        [-4, -26],
        [14, -42, 32, -30],
        [58, -20, 80, -12],
        [88, -4, 80, 6],
        [64, 12, 44, 8],
        [30, 12, 20, 16],
        [4, 10, -6, -6],
      ]),
      '#8b99a8',
      5,
    );
    p(
      _pol(x, [
        [34, -6],
        [56, -8, 78, 2],
        [64, 10, 44, 7],
        [32, 10, 22, 14],
        [20, 2, 34, -6],
      ]),
      '#e4ebf1',
      0,
    );

    for (const a of [48, 62]) {
      p(
        _pol(x, [
          [a - 5, 8],
          [a + 1, 22],
          [a + 6, 6],
        ]),
        '#fff',
        2.5,
      );
    }

    p(() => x.ellipse(79, -7, 9, 7, 0.3, 0, 7), _O, 0);
    p(
      _pol(x, [
        [16, -20],
        [28, -24, 42, -13],
        [28, -9, 16, -20],
      ]),
      '#ffd23a',
      4,
    );
    x.fillStyle = _O;
    x.beginPath();
    x.ellipse(31, -16.5, 2.6, 4.6, 0, 0, 7);
    x.fill();
    x.strokeStyle = _O;
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(10, -29);
    x.lineTo(43, -17);
    x.stroke();
    x.restore();
  },
];

// Stemma tondo col nastro, raggio R
function stemma(x, te, X, Y, R) {
  const T = TEAM[te];
  const c = T.c;
  const k = R / 100;
  x.save();
  x.translate(X, Y);
  x.scale(k, k);

  for (const [r, col] of [
    [100, _O],
    [95, c[1]],
    [84, c[0]],
  ]) {
    x.fillStyle = col;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
  }

  x.save();
  x.beginPath();
  x.arc(0, 0, 84, 0, 7);
  x.clip();
  x.globalAlpha = 0.22;
  x.fillStyle = c[1];

  for (let i = 0; i < 9; i++) {
    x.beginPath();
    x.moveTo(0, -8);
    x.arc(0, -8, 130, i * 0.698, i * 0.698 + 0.3);
    x.fill();
  }

  x.restore();
  x.save();
  x.translate(0, -14);
  x.scale(0.93, 0.93);
  FIGURE[te](x, c);
  x.restore();
  x.beginPath();
  x.moveTo(-94, 44);
  x.quadraticCurveTo(0, 66, 94, 44);
  x.lineTo(86, 82);
  x.quadraticCurveTo(0, 104, -86, 82);
  x.closePath();
  x.fillStyle = c[2];
  x.fill();
  x.strokeStyle = _O;
  x.lineWidth = 5;
  x.stroke();
  pathText(x, T.r.join(' '), 0, 76, 33, '#fff', { sx: 1.12, max: 142 });
  x.restore();
}

const _st = {};

const stemmaURL = te =>
  _st[te] ||
  (_st[te] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    stemma(c.getContext('2d'), te, 96, 96, 94);
    return c.toDataURL();
  })());

const stemmaImg = (te, px, alt = '') =>
  okTeam(te)
    ? `<img class="stemma" src="${stemmaURL(te)}" width="${px}" height="${px}" alt="${alt}">`
    : '';

// Toppa sulla schiena del pilota: materiali in comune, uno per team
const _tm = {};

const toppa = te =>
  _tm[te] ||
  (_tm[te] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    stemma(c.getContext('2d'), te, 256, 256, 250);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({
      map: t,
      alphaTest: 0.5,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
  })());

// Cambio squadra: gli scooter con una livrea di team passano a quella nuova, gli altri tengono i
// loro colori
function entra(te) {
  salvataggio.team = okTeam(te);
  riponiScooter();

  for (const g of salvataggio.garage) {
    if (g.look.l && g.look.l !== LIVREA_OTTICA) {
      g.look.l = salvataggio.team;

      if (salvataggio.team) {
        g.look.c = [...TEAM[salvataggio.team].c];
      }
    }
  }

  salvataggio.look = salvataggio.garage[salvataggio.sc].look;
  salva();
  garage.refresh();
}

Object.assign(UI, {
  team() {
    const t = okTeam(salvataggio.team);
    const T = TEAM[t];
    const l = salvataggio.look;
    const v = t && l.c.join() === T.c.join() && (salvataggio.mount.m !== 'zip' || l.l === t);
    return (
      `<section class="panel">${intestazione('Team corsa')}<div class="scroller">` +
      `<p>Corri per una squadra: stemma sullo scooter e sulla tuta, nome del team nelle ` +
      `stanze online e il suo meccanico in officina. Le prestazioni non cambiano, e puoi ` +
      `cambiare squadra quando vuoi.</p>\n      ` +
      (t && !v
        ? `<div class="row">` +
          pulsante(
            'tliv',
            salvataggio.mount.m === 'zip' ? 'Metti la livrea del team' : 'Metti i colori del team',
            'main',
          ) +
          `</div><p class="fine">` +
          (salvataggio.mount.m === 'zip'
            ? 'La livrea completa cambia i colori'
            : 'I colori cambiano') +
          ` dello scooter in uso, ${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}. Lo stemma c’è già.</p>`
        : '') +
      `\n      ` +
      `<div class="teams">` +
      TEAM.map((x, i) =>
        x
          ? `<button data-a="team" data-v="${i}" aria-pressed="${i === t}">${stemmaImg(i, 92)}` +
            `<span><b>${x.n}</b><small>${x.m}</small><small>Meccanico: <strong>` +
            `${x.mec}</strong></small>${i === t ? '<em>La tua squadra</em>' : ''}</span></button>`
          : '',
      ).join('') +
      `</div>\n      ` +
      (t ? `<div class="row">${pulsante('team', 'Corri senza squadra', '', '0')}</div>` : '') +
      `</div></section>`
    );
  },

  // Punti delle squadre nella stanza: li tiene il direttore di gara
  squadre() {
    const N = Net;
    const p = N.tp();

    if (
      !N.collegamento ||
      (new Set(N.piloti.map(x => x.look.te).filter(Boolean)).size < 2 && !p.some(Boolean))
    ) {
      return '';
    }

    return (
      `<h3>Punti squadra</h3><ol class="squadre">` +
      TEAM.map((T, i) => i)
        .filter(i => i && (p[i - 1] || N.piloti.some(x => x.look.te === i)))
        .sort((a, b) => p[b - 1] - p[a - 1])
        .map(i => `<li>${stemmaImg(i, 40)}<span>${TEAM[i].n}</span><b>${p[i - 1]}</b></li>`)
        .join('') +
      `</ol><p class="fine">Un punto per ogni sfida vinta contro chi non è della tua ` +
      `squadra. Si azzerano quando la stanza chiude.</p>`
    );
  },
});

Object.assign(AZIONI, {
  team(v) {
    const t = okTeam(+v);
    const n = t !== okTeam(salvataggio.team);

    if (n) {
      entra(t);
    }

    UI.ridisegna();

    if (n) {
      UI.toast(t ? 'Benvenuto! In officina ti aspetta ' + TEAM[t].mec : 'Corri senza squadra');
    }
  },

  tliv() {
    const t = okTeam(salvataggio.team);

    if (!t) {
      return;
    }

    salvataggio.look.c = [...TEAM[t].c];
    salvataggio.look.l = salvataggio.mount.m === 'zip' ? t : 0;
    salva();
    garage.refresh();
    UI.ridisegna();
  },
});

Object.assign(Net, {
  tp() {
    const a = this.direttore?.raw.tp;
    return [0, 1, 2, 3].map(i => clamp(Math.round(+(Array.isArray(a) ? a[i] : 0)) || 0, 0, 999));
  },

  punti(force) {
    const D = this.tabellone;

    if (!this.isHost || !this.collegamento || !D || this.segnato === D.rid) {
      return;
    }

    const L = this.sfide(force);

    if (!L.every(d => d.conclusa)) {
      return;
    }

    this.segnato = D.rid;
    const p = this.tp();
    let n = 0;

    for (const d of L) {
      const w = d.vincitore;

      if (w && w.look.te && d.piloti.some(l => l !== w && l.look.te !== w.look.te)) {
        p[w.look.te - 1]++;
        n++;
      }
    }

    if (n) {
      this.collegamento.presence({ tp: p }).catch(() => {});
    }
  },
});
