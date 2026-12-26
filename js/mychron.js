// AiM MyChron6 2T: cronometro digitale da montare sul manubrio. Misure, tasti, LED e pagina del
// display dalla scheda tecnica ufficiale (152 × 81 × 37 mm, display 320 × 136, 5 + 2 LED).
// Non cambia le prestazioni, quindi non fa parte dei dati dichiarati nelle gare online.
Object.assign(PARTS, {
  cro: {
    label: 'Strumentazione',
    tab: 'strumenti',
    items: [
      { id: 'orig', name: 'Strumenti di serie', price: 0 },
      {
        id: 'mc6',
        st: 1,
        name: 'AiM MyChron6 2T',
        note:
          'Cronometro GPS da competizione con display retroilluminato, cinque LED di cambiata e due ' +
          'di allarme. Si legge in gara con la visuale dal manubrio, al posto del cruscotto.',
        price: 560,
      },
    ],
  },
});

const MyChron = {
  // gli otto colori della retroilluminazione
  COLORI: [
    ['Ciano', '#35d3ff'],
    ['Verde', '#5bff4d'],
    ['Bianco', '#f4f8f5'],
    ['Giallo', '#ffe63d'],
    ['Arancio', '#ff9d2b'],
    ['Rosso', '#ff5a48'],
    ['Viola', '#d57bff'],
    ['Blu', '#6f9bff'],
  ],

  SCHEDA: [
    ['Dimensioni', '152 × 81 × 37 mm'],
    ['Peso', '370 g'],
    ['Display', 'Grafico, 320 × 136 pixel'],
    ['Retroilluminazione', '8 colori'],
    ['LED', '5 di cambiata e 2 di allarme'],
    ['GPS', '25 Hz, quattro costellazioni'],
    ['Piattaforma inerziale', '6 assi'],
    ['Ingressi temperatura', '2'],
    ['Memoria', '4 GB'],
    ['Autonomia', 'circa 20 ore'],
    ['Protezione', 'IP67'],
  ],

  // dove sta sul manubrio: metri dal perno anteriore e da terra, poi inclinazione
  POSTI: {
    phantom: [-0.4425, 1.197, 0.6],
    sh300: [-0.38, 1.2],
    tmax500: [-0.44, 1.285],
    tmax560: [-0.44, 1.305],
    z: [-0.32, 1.132, 0.75],
  },
  TILT: 0.4, // inclinazione verso gli occhi del pilota, se il posto non ne ha una sua
  // Sugli scooter 50 sostituisce lo strumento originale: la base della sede entra nel coprimanubrio.
  // Centro, quota, semilunghezza, semilarghezza e dislivello in metri
  SEDI: {
    phantom: [-0.394, 1.164, 0.027, 0.082, 0.039],
    z: [-0.306, 1.078, 0.034, 0.068, 0],
  },
  PUNTI: 40, // rilievi di una gara, per il distacco dal record

  montato: () => salvataggio.mount.cro === 'mc6',
  colore: () => (MyChron.COLORI[salvataggio.opt.mc] || MyChron.COLORI[0])[1],

  // 0:12:345, come sul display vero
  tempo(t) {
    const ms = Math.max(0, Math.round(t * 1000));
    const due = n => String(n).padStart(2, '0');
    return `${Math.floor(ms / 60000)}:${due(Math.floor(ms / 1000) % 60)}:${String(ms % 1000).padStart(3, '0')}`;
  },

  // Il display, 640 × 272. d: v km/h, giri, temp, t secondi, delta secondi sul record (o null)
  schermo(x, d) {
    x.fillStyle = this.colore();
    x.fillRect(0, 0, 640, 272);
    const nero = '#050b0e';
    x.fillStyle = nero;

    const scrivi = (testo, px, py, h, al = 'left', sx = 1.5) => {
      x.save();
      x.translate(px, py);
      x.scale(sx, 1);
      x.font = `800 ${h}px ${FONT}`;
      x.textAlign = al;
      x.textBaseline = 'alphabetic';
      x.fillText(testo, 0, 0);
      x.restore();
    };

    scrivi(String(Math.round(d.v)), 16, 72, 82);
    scrivi('KM/H', 20, 102, 28);
    scrivi(String(Math.round(d.giri / 10) * 10), 522, 72, 82, 'right');
    scrivi('RPM', 522, 102, 28, 'right');
    scrivi(String(Math.round(d.temp)), 16, 200, 64);
    scrivi('°C', 16 + String(Math.round(d.temp)).length * 40, 172, 28);
    scrivi('WAT', 20, 232, 28);
    scrivi(this.tempo(d.t), 522, 200, 92, 'right');
    scrivi('TIME', 522, 232, 28, 'right');

    x.fillRect(534, 8, 3, 228);
    x.fillRect(8, 240, 624, 3);
    scrivi('GPS GOOD', 12, 265, 23);
    scrivi('AIM-MC6-ZP26', 330, 265, 23, 'center');
    scrivi('99%', 588, 265, 23, 'right');
    x.fillRect(596, 247, 34, 19);

    // distacco dal record: il cursore sale se si va meglio
    const cx = 588;
    scrivi(
      d.delta == null ? '---' : (d.delta > 0 ? '+' : '-') + Math.abs(d.delta).toFixed(2),
      cx,
      42,
      38,
      'center',
      1.25,
    );
    scrivi('-', cx, 72, 34, 'center', 2);
    scrivi('+', cx, 234, 34, 'center');

    for (let i = -5; i <= 5; i++) {
      const l = i % 5 ? 40 : 74;
      x.fillRect(cx - l / 2, 142 + i * 13, l, i % 5 ? 2 : 4);
    }

    if (d.delta != null) {
      x.fillRect(cx - 13, 142 + clamp(d.delta / 0.5, -1, 1) * 65 - 12, 26, 26);
    }
  },

  // I LED accesi: cinque di cambiata, poi 1 (temperatura) e 2 (davanti al record)
  led(d) {
    const s = [0.72, 0.82, 0.9, 0.97].map(q => d.giri >= d.cambiata * q);
    return [
      ...['#2cff3a', '#ffe52e', '#ffe52e', '#ffb02e'].map((c, i) => (s[i] ? c : '')),
      d.giri >= d.limite ? '#ff2a1c' : '',
      d.temp > d.tmax ? '#ff2a1c' : '#5bff4d',
      d.delta != null && d.delta < 0 ? '#35d3ff' : '',
    ];
  },

  PROVA: { v: 0, giri: 0, temp: 24, t: 0, delta: null, cambiata: 1e5, limite: 1e5, tmax: 100 },

  // Scritte del frontale, 1216 × 648 (8 pixel per millimetro)
  frontale(x) {
    const X = mm => 608 + mm * 8;
    const Y = mm => 324 - mm * 8;
    x.fillStyle = '#ffffff';

    const scrivi = (testo, px, py, h, sx, stile = '', al = 'left') => {
      x.save();
      x.translate(X(px), Y(py));
      x.scale(sx, 1);
      x.font = `${stile} 800 ${h}px ${FONT}`;
      x.textAlign = al;
      x.textBaseline = 'middle';
      x.fillText(testo, 0, 0);
      const l = x.measureText(testo).width * sx;
      x.restore();
      return l / 8;
    };

    const l = scrivi('MYCHRON', -36, -30.5, 78, 1.75);
    // il taglio orizzontale del marchio
    x.clearRect(X(-37), Y(-30.6), l * 8 + 8, 5);
    const n = scrivi('6', -35 + l, -30.5, 78, 1.75);
    scrivi('2T', -33 + l + n, -31.6, 48, 1.6);
    scrivi('1', -42, 30.8, 34, 1.4, 'italic', 'right');
    scrivi('2', 42, 30.8, 34, 1.4, 'italic');
  },

  // Il frontale intero in un canvas, per l'officina
  figura(tela, d = { v: 112, giri: 12500, temp: 62, t: 7.647, delta: -0.12 }) {
    const L = (tela.width = 1216);
    const A = (tela.height = 648);
    const x = tela.getContext('2d');
    x.clearRect(0, 0, L, A);
    x.fillStyle = '#26282a';
    x.beginPath();
    x.roundRect(0, 0, L, A, 170);
    x.fill();
    x.fillStyle = '#08090a';
    x.beginPath();
    x.roundRect(10, 10, L - 20, A - 20, 160);
    x.fill();
    const marchio = document.createElement('canvas');
    marchio.width = L;
    marchio.height = A;
    this.frontale(marchio.getContext('2d'));
    x.drawImage(marchio, 0, 0);

    for (const [a, b] of this.TASTI) {
      x.fillStyle = '#3c3f42';
      x.beginPath();
      x.roundRect(608 + a * 8 - 26, 324 - b * 8 - 34, 52, 68, 12);
      x.fill();
    }

    const luci = this.led({ ...this.PROVA, cambiata: 12600, limite: 1e5, ...d });
    this.LED.forEach(([a, w], i) => {
      x.fillStyle = luci[i] || '#2a2c2e';
      x.fillRect(608 + (a - w / 2) * 8, 324 - 32.6 * 8, w * 8, 3.6 * 8);
    });
    const s = document.createElement('canvas');
    s.width = 640;
    s.height = 272;
    this.schermo(s.getContext('2d'), d);
    x.drawImage(s, 608 - 52.7 * 8, 324 - 23.5 * 8, 105.4 * 8, 45 * 8);
  },

  TASTI: [
    [-67, 15.7],
    [-67, -13],
    [67, 15.7],
    [67, -13],
  ],
  // centro e larghezza, in millimetri
  LED: [
    [-17.2, 8.2],
    [-8.6, 8.2],
    [0, 8.2],
    [8.6, 8.2],
    [17.2, 8.2],
    [-35, 5.4],
    [35, 5.4],
  ],

  // incassato al posto dello strumento originale (sui maxi resta su staffa, il loro serve)
  incassato: modello => !MAXI[modello],

  // sede raccordata: dal bordo attorno al corpo fino al coprimanubrio
  sede(modello, N) {
    const [cx, cy, T] = this.POSTI[modello] || this.POSTI.z;
    const [bx, by, bl, bw, bh] = this.SEDI[modello] || this.SEDI.z;
    // semilarghezza, semialtezza e profondità di ogni anello, in millimetri
    const anelli = [
      [75.5, 40, -12],
      [77, 41.5, -5.5],
      [80, 44.5, -4],
      [83, 47.5, -6.5],
      [84.5, 49, -12],
      [85, 49.5, -20],
    ];
    const n = anelli.length - 1;
    const giri = n + 6;
    return surf(N(44), giri, (u, v) => {
      const a = u * Math.PI * 2;
      const sx = sp(Math.cos(a), 0.55);
      const sy = sp(Math.sin(a), 0.55);
      const i = Math.round(v * giri);
      const [l, h, p] = anelli[Math.min(i, n)];
      const su = [
        cx + (Math.sin(T) * h * sy - Math.cos(T) * p) * 0.001,
        cy + (Math.cos(T) * h * sy + Math.sin(T) * p) * 0.001,
        l * sx * 0.001,
      ];
      const q = Math.max(0, i - n) / 6;
      const k = q * q * (3 - 2 * q);
      return [lerp(su[0], bx + bl * sy, k), lerp(su[1], by + bh * sy, q), lerp(su[2], bw * sx, k)];
    });
  },

  // geometrie e materiali, uno solo per tutti
  pronto() {
    if (this.pezzi) {
      return;
    }

    const mm = 0.001;
    const tela = document.createElement('canvas');
    tela.width = 640;
    tela.height = 272;
    this.x = tela.getContext('2d');
    this.tex = new THREE.CanvasTexture(tela);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = THREE.LinearFilter;
    const scritte = document.createElement('canvas');
    scritte.width = 1216;
    scritte.height = 648;
    this.frontale(scritte.getContext('2d'));
    const marchio = new THREE.CanvasTexture(scritte);
    marchio.colorSpace = THREE.SRGBColorSpace;
    marchio.anisotropy = 8;

    const sagoma = (l, a, r) => {
      const s = new THREE.Shape();
      s.moveTo(-l + r, -a);
      s.lineTo(l - r, -a);
      s.absarc(l - r, -a + r, r, -Math.PI / 2, 0);
      s.lineTo(l, a - r);
      s.absarc(l - r, a - r, r, 0, Math.PI / 2);
      s.lineTo(-l + r, a);
      s.absarc(-l + r, a - r, r, Math.PI / 2, Math.PI);
      s.lineTo(-l, -a + r);
      s.absarc(-l + r, -a + r, r, Math.PI, Math.PI * 1.5);
      return s;
    };

    const solido = (l, a, r, p, b, fini = 6) =>
      new THREE.ExtrudeGeometry(sagoma((l / 2 - b) * mm, (a / 2 - b) * mm, (r - b) * mm), {
        depth: (p - 2 * b) * mm,
        bevelThickness: b * mm,
        bevelSize: b * mm,
        bevelSegments: fini > 3 ? 2 : 1,
        curveSegments: fini,
      });

    const std = (color, roughness, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    this.mat = {
      // opaco: con i riflessi del sole la cornice diventerebbe marrone
      nero: new THREE.MeshLambertMaterial({ color: '#08090a' }),
      gomma: new THREE.MeshLambertMaterial({ color: '#2c2f32' }),
      staffa: std('#3d4145', 0.55, 0.5),
      marchio: new THREE.MeshBasicMaterial({ map: marchio, transparent: true, depthWrite: false }),
      schermo: new THREE.MeshBasicMaterial({ map: this.tex, color: '#b4b4b4' }),
      led: this.LED.map(() => new THREE.MeshBasicMaterial({ color: '#2a2c2e' })),
    };
    // ogni pezzo: geometria, materiale, posizione in millimetri. Il frontale guarda verso +z
    const cilindro = new THREE.CylinderGeometry(4 * mm, 4 * mm, 34 * mm, 10);
    cilindro.rotateX(Math.PI / 2);
    const tasto = solido(6.5, 9, 2, 3, 0.8, 2);
    this.pezzi = [
      [solido(152, 81, 22, 18.4, 1.6), 'nero', 0, 0, -16.8],
      [solido(118, 68, 12, 14, 1.5, 3), 'nero', 0, 0, -31],
      [cilindro, 'staffa', 0, -8, -44],
      [new THREE.BoxGeometry(44 * mm, 96 * mm, 4 * mm), 'staffa', 0, -46, -54],
      ...this.TASTI.map(([a, b]) => [tasto, 'gomma', a, b, 1]),
      [new THREE.PlaneGeometry(105.4 * mm, 45 * mm), 'schermo', 0, 1, 1.9],
      [new THREE.PlaneGeometry(152 * mm, 81 * mm), 'marchio', 0, 0, 1.95],
      ...this.LED.map(([a, w], i) => [new THREE.PlaneGeometry(w * mm, 3.6 * mm), i, a, 30.8, 1.9]),
    ];
    this.aggiorna(this.PROVA);
  },

  // lo aggancia al manubrio di uno scooter appena costruito
  monta(sc, modello) {
    this.pronto();
    const g = new THREE.Group();

    const [x0, y0, tilt = this.TILT] = this.POSTI[modello] || this.POSTI.z;

    for (const [geo, mat, x, y, z] of this.pezzi) {
      if (mat === 'staffa' && this.incassato(modello)) {
        continue;
      }

      // agli avversari bastano corpo, staffa e display
      if (sc.o.lo && !['nero', 'staffa', 'schermo'].includes(mat)) {
        continue;
      }

      const m = new THREE.Mesh(geo, typeof mat === 'number' ? this.mat.led[mat] : this.mat[mat]);
      m.position.set(x * 0.001, y * 0.001, z * 0.001);
      m.castShadow = mat === 'nero';
      m.renderOrder = mat === 'marchio' ? 2 : 0;
      g.add(m);
    }

    g.rotation.set(0, -Math.PI / 2, -tilt, 'ZYX');
    g.position.set(x0, y0, 0);
    sc.steer.add(g);
    sc.mychron = g;
    // punto fermo per la visuale: non gira con il manubrio
    sc.occhio = new THREE.Object3D();
    sc.occhio.position.set(sc.wb + x0, y0, 0);
    sc.body.add(sc.occhio);
  },

  aggiorna(d) {
    this.pronto();
    const chiave = [
      Math.round(d.v),
      Math.round(d.giri / 10),
      Math.round(d.temp),
      Math.round(d.t * 1000),
      d.delta == null ? '' : d.delta.toFixed(2),
      this.colore(),
    ].join();

    if (chiave !== this.chiave) {
      this.chiave = chiave;
      this.schermo(this.x, d);
      this.tex.needsUpdate = true;
    }

    this.led(d).forEach((c, i) => this.mat.led[i].color.set(c || '#2a2c2e'));
  },

  // quanto si è avanti (meno) o indietro (più) sul proprio record, nello stesso punto
  distacco(r) {
    const T = salvataggio.tracce?.[r.key];
    const P = r.P;

    if (!T || P.t0 == null || P.s <= 0) {
      return null;
    }

    if (P.done) {
      return P.total - T.at(-1);
    }

    const q = (P.s / r.dist) * T.length;
    const i = Math.min(T.length - 1, Math.floor(q));
    return r.t - P.t0 - lerp(i ? T[i - 1] : 0, T[i], q - i);
  },

  // rilievi a distanze fisse durante la gara
  rileva(r) {
    const P = r.P;
    const T = (r.traccia ||= []);

    while (T.length < this.PUNTI && P.t0 != null && P.s >= ((T.length + 1) * r.dist) / this.PUNTI) {
      T.push(+(r.t - P.t0).toFixed(3));
    }
  },

  gara(r) {
    const P = r.P;
    this.aggiorna({
      v: P.v * 3.6,
      giri: P.rpm,
      temp: P.temp,
      t: P.done ? P.total : P.t0 != null ? Math.max(0, r.t - P.t0) : 0,
      delta: this.distacco(r),
      cambiata: Math.min(r.c.shift, r.c.lim),
      limite: Math.min(r.c.max + 100, r.c.lim - 50),
      tmax: r.c.tmax,
    });
  },

  // Visuale dal manubrio: occhi dietro lo strumento, con la strada sopra. Dà il campo visivo
  visuale(c, P, pendenza, h) {
    const verticale = innerWidth < innerHeight;
    const fov = (verticale ? 70 : 60) + Math.min(10, P.v * 0.2);
    const t = Math.tan((fov * Math.PI) / 360);
    const largo = verticale ? 0.6 : 0.27; // parte dello schermo occupata in larghezza
    const orizzonte = verticale ? 0.3 : 0.34;
    const altezza = verticale ? 0.5 : 0.73;
    const d = Math.max(0.2, 0.152 / (2 * t * (innerWidth / innerHeight) * largo));
    const giu = Math.atan(t * (1 - 2 * orizzonte));
    const alto = d * Math.tan(giu + Math.atan(t * (2 * altezza - 1)));
    const p = (this.v3 ||= new THREE.Vector3());
    P.sc.occhio.updateWorldMatrix(true, false);
    p.setFromMatrixPosition(P.sc.occhio.matrixWorld);
    const cs = Math.cos(h);
    const sn = Math.sin(h);
    // sulla strada in salita anche lo sguardo sale; in impennata solo in parte
    const su = Math.atan(pendenza) + clamp(P.pitch, 0, 1.2) * 0.4;
    const a = Math.cos(su);
    const b = Math.sin(su);
    c.position.set(
      p.x - cs * (d * a + alto * b),
      p.y + alto * a - d * b,
      p.z - sn * (d * a + alto * b),
    );
    const g = su - giu;
    c.clearViewOffset();
    c.lookAt(
      c.position.x + cs * Math.cos(g) * 10,
      c.position.y + Math.sin(g) * 10,
      c.position.z + sn * Math.cos(g) * 10,
    );
    return fov;
  },

  // dal salvataggio: 40 tempi crescenti per strada e distanza
  correggiTracce(dati) {
    const buone = {};

    for (const [k, T] of Object.entries(dati && typeof dati === 'object' ? dati : {})) {
      if (
        /^[\w-]{1,40}$/.test(k) &&
        Array.isArray(T) &&
        T.length === this.PUNTI &&
        T.every((t, i) => typeof t === 'number' && t > (i ? T[i - 1] : 0) - 1e-9 && t < 900)
      ) {
        buone[k] = T;
      }
    }

    return buone;
  },
};
