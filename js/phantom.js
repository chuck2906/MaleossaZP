// Malaguti Phantom F12 "4 cilindri" del Team Cristofolini Racing, esemplare unico del 2006.
// Ricalcato dalla foto della fiancata sinistra (Scooter Magazine): i punti sono in pixel di quella
// foto, anche per la livrea, che è dipinta sulla stessa proiezione.
// La forma è in parts/MalagutiPhantom, qui restano le misure e la livrea.
const PHANTOM = {
  wb: 1.27,
  R: [0.238, 0.24],
  fx: 0,
  pic: 1,
  pil: { h: [0.27, 0.905], g: [0.835, 1.075, 0.3], f: [0.72, 0.425, 0.13] },
};

// da pixel della foto a metri: 457 pixel per metro, il terreno sale di 30 pixel tra le due ruote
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
