// Il team creato dal giocatore: nome, colori, disegno, meccanico e logo caricato da un file.
// salvataggio.sq = { n nome, m motto, mec meccanico, c tre colori, g disegno della fiancata, logo }.
// Il logo è un'immagine piccola scritta come testo (data:), preparata sul dispositivo: del file
// scelto non resta altro. In stanza il resto viaggia nell'aspetto (sq) e il logo a parte, una volta
// sola (js/p2p.js). Tutto quello che arriva dagli altri passa da leggi() e logoValido()
const LOGO = {
  lato: 256, // pixel al massimo
  peso: 30000, // caratteri al massimo
  file: 20e6, // byte del file da caricare
};

const DISEGNI = [
  [0, 'Linee'],
  [1, 'Scacchi'],
  [2, 'Onde'],
  [3, 'Graffi'],
];

// livree tra cui scegliere in Estetica
const livree = () => {
  const mio = Squadre.mia();
  return mio ? [...LIVERIES, { name: mio.n, c: mio.c, l: TEAM_MIO }] : LIVERIES;
};

const Squadre = {
  note: new Map(), // "s:…" -> team degli altri giocatori
  immagini: new Map(), // logo -> Image
  prova: null, // il team che si sta modificando
  bozza: null,

  // --- dati
  testo: (v, max) =>
    String(typeof v === 'string' ? v : '')
      .replace(/[^\p{L}\p{N} .'’!&-]/gu, '')
      .replace(/\s+/g, ' ')
      .trimStart()
      .slice(0, max),

  // il nome senza spazi e maiuscole: chi ha lo stesso è della stessa squadra
  nome: n =>
    String(n)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, '')
      .replace(/^team(?=.)/u, ''),

  // un team scritto da un giocatore, riportato nei limiti. null se non vale
  leggi(o) {
    if (!o || typeof o !== 'object') {
      return null;
    }

    const n = this.testo(o.n, 18).trim();
    const k = this.nome(n);

    if (!k || k === TEAM[1].k) {
      return null;
    }

    return {
      n,
      m: this.testo(o.m, 40).trim(),
      mec: this.testo(o.mec, 20).trim(),
      c: [0, 1, 2].map(i =>
        /^#[0-9a-f]{6}$/i.test(o.c?.[i]) ? o.c[i] : ['#16181c', '#ffffff', '#e1121b'][i],
      ),
      g: DISEGNI.some(([g]) => g === o.g) ? o.g : 0,
      logo: this.logoValido(o.logo) ? o.logo : '',
    };
  },

  // come lo usano stemma e livrea: n nome, r le due righe della fiancata, k il nome per i punti
  fai(o) {
    const parole = o.n.toUpperCase().split(' ');
    const team = parole.length > 1 && parole[0] === 'TEAM';
    const meta = team ? 1 : Math.ceil((parole.length - 1) / 2);
    return {
      ...o,
      r: [parole.slice(0, meta).join(' ') || 'TEAM', parole.slice(meta).join(' ')],
      mb: o.mec.split(' ')[0],
      k: this.nome(o.n),
    };
  },

  mia() {
    const o = this.prova || salvataggio.sq;

    if (this.miaDa !== o) {
      this.miaDa = o;
      this.miaFatta = o ? this.fai(o) : null;
    }

    return this.miaFatta;
  },

  // il team di un altro in stanza: rende il testo con cui lo si ritrova, o 0
  registra(o, logo) {
    const T = this.leggi({ ...o, logo: '' });

    if (!T) {
      return 0;
    }

    T.logo = salvataggio.opt.loghi !== 0 && typeof logo === 'string' ? logo : '';
    const te = 's:' + JSON.stringify([T.n, T.c, T.g, T.logo.length, T.logo.slice(-40)]);

    if (!this.note.has(te)) {
      this.note.set(te, this.fai({ ...T, mec: '', m: '' }));
      dimentica(this.note, 60);
      this.immagine(T.logo);
    }

    return te;
  },

  // cambia ogni volta che cambia il disegno dello stemma
  chiave(te) {
    const T = squadraDi(te);
    return te === 1 ? 'beep' : JSON.stringify([T.n, T.c, this.pronto(T) ? T.logo : '']);
  },

  // --- logo
  // Tipo e misure stanno nei primi byte: si leggono prima di aprire l'immagine, perché poche migliaia
  // di byte possono diventarne miliardi
  misure(logo) {
    const [, tipo, dati] =
      /^data:image\/(png|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(logo) || [];

    if (!dati) {
      return null;
    }

    let b;

    try {
      b = Uint8Array.from(atob(dati), x => x.charCodeAt(0));
    } catch (e) {
      return null;
    }

    const testo = (da, n) => String.fromCharCode(...b.subarray(da, da + n));
    const due = i => (b[i] << 8) | b[i + 1];

    if (tipo === 'png') {
      return testo(1, 3) === 'PNG' && testo(12, 4) === 'IHDR' && !due(16) && !due(20)
        ? [due(18), due(22)]
        : null;
    }

    if (tipo === 'webp') {
      const forma = testo(0, 4) === 'RIFF' && testo(8, 4) === 'WEBP' && testo(12, 4);

      if (forma === 'VP8 ') {
        return [(b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff];
      }

      if (forma === 'VP8L') {
        const v = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
        return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1];
      }

      return forma === 'VP8X'
        ? [(b[24] | (b[25] << 8) | (b[26] << 16)) + 1, (b[27] | (b[28] << 8) | (b[29] << 16)) + 1]
        : null;
    }

    for (let i = 2; i < b.length - 9 && b[i] === 0xff; i += 2 + due(i + 2)) {
      if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) {
        return [due(i + 7), due(i + 5)];
      }
    }

    return null;
  },

  logoValido(logo) {
    if (typeof logo !== 'string' || !logo || logo.length > LOGO.peso) {
      return false;
    }

    const m = this.misure(logo);
    return !!m && m.every(v => v > 0 && v <= LOGO.lato);
  },

  // l'immagine del logo. Appena è leggibile si ridisegna quello che la mostra
  immagine(logo) {
    if (!logo) {
      return null;
    }

    let img = this.immagini.get(logo);

    if (!img) {
      img = new Image();
      img.onload = () => this.arrivata(logo);
      img.src = logo;
      this.immagini.set(logo, img);
      dimentica(this.immagini, 40);
    }

    return img;
  },

  pronto(T) {
    const img = this.immagine(T?.logo);
    return !!img && img.complete && img.naturalWidth > 0;
  },

  arrivata(logo) {
    if (gara) {
      return;
    }

    if (this.mia()?.logo === logo && garage) {
      garage.refresh();
    }

    if (UI.pagina === 'squadra') {
      this.anteprima();
    } else if (Net.collegamento) {
      UI.aggiornaStanza();
    } else if (UI.pagina === 'team') {
      UI.ridisegna();
    }
  },

  // Logo al centro, grande al massimo quanto un cerchio di quel diametro o poco più. Senza logo le
  // iniziali del nome
  figura(x, T, d) {
    if (this.pronto(T)) {
      const img = this.immagine(T.logo);
      const [w, h] = [img.naturalWidth, img.naturalHeight];
      const s = Math.min((d * 1.08) / Math.hypot(w, h), d / w, d / h);
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
      return;
    }

    const parole = T.n
      .toUpperCase()
      .replace(/^TEAM (?=.)/, '')
      .split(' ')
      .filter(Boolean);
    const sigla =
      parole.length > 1
        ? parole
            .map(p => p[0])
            .join('')
            .slice(0, 3)
        : parole[0]?.[0];
    pathText(x, sigla || '', 0, d * 0.03, d * 0.62, T.c[1], { sx: 1.15, max: d * 0.8, st: _O });
  },

  // Dal file scelto a un'immagine piccola: si toglie il vuoto attorno e si cerca la versione più
  // grande che sta nel peso
  async carica(file) {
    if (file.size > LOGO.file) {
      throw Error('Il file è troppo grande: al massimo 20 MB.');
    }

    const indirizzo = URL.createObjectURL(file);

    try {
      const img = new Image();
      img.src = indirizzo;
      await img.decode();
      // un SVG senza misure vale 0
      const w = img.naturalWidth || 512;
      const h = img.naturalHeight || 512;
      // un disegno SVG si ingrandisce senza perdere niente
      const s = Math.min(/svg/.test(file.type) ? 99 : 1, 1024 / Math.max(w, h));
      return this.riduci(this.tela(img, Math.max(1, w * s), Math.max(1, h * s)));
    } catch (e) {
      throw Error('Non riesco a leggere questa immagine. Prova con PNG, JPG o SVG.');
    } finally {
      URL.revokeObjectURL(indirizzo);
    }
  },

  tela(img, w, h, [sx, sy, sw, sh] = [0, 0, 0, 0]) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';

    if (sw) {
      x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    } else {
      x.drawImage(img, 0, 0, c.width, c.height);
    }

    return c;
  },

  // rettangolo che contiene il disegno, e se c'è del trasparente
  contorno(c) {
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let [a, b, d, e, vuoto] = [c.width, c.height, -1, -1, false];

    for (let y = 0, i = 3; y < c.height; y++) {
      for (let x = 0; x < c.width; x++, i += 4) {
        if (data[i] > 12) {
          a = Math.min(a, x);
          b = Math.min(b, y);
          d = Math.max(d, x);
          e = Math.max(e, y);
        }

        vuoto ||= data[i] < 250;
      }
    }

    return d < 0 ? null : { r: [a, b, d - a + 1, e - b + 1], vuoto };
  },

  riduci(c) {
    const trovato = this.contorno(c);

    if (!trovato) {
      throw Error('vuota');
    }

    const { r, vuoto } = trovato;

    for (const lato of [LOGO.lato, 224, 192, 160, 128, 96, 64]) {
      const s = Math.min(1, lato / Math.max(r[2], r[3]));
      let da = c;
      let taglio = r;

      // a passi della metà, così non si perdono le linee sottili
      while (taglio[2] * 0.5 > r[2] * s) {
        da = this.tela(da, taglio[2] / 2, taglio[3] / 2, taglio);
        taglio = [0, 0, da.width, da.height];
      }

      const p = this.tela(da, r[2] * s, r[3] * s, taglio);
      const prove = [['image/webp', 0.9]];

      if (vuoto) {
        prove.push(['image/png'], ['image/webp', 0.75]);
      } else {
        prove.push(['image/jpeg', 0.88], ['image/jpeg', 0.75]);
      }

      // chi non sa scrivere un formato (Safari con WebP) rende un PNG: va bene lo stesso
      const buona = prove.map(([tipo, q]) => p.toDataURL(tipo, q)).find(t => this.logoValido(t));

      if (buona) {
        return buona;
      }
    }

    throw Error('pesante');
  },

  // Toglie lo sfondo di un solo colore, partendo dai bordi: quello dentro al disegno resta
  async senzaSfondo(logo) {
    const img = new Image();
    img.src = logo;
    await img.decode();
    const c = this.tela(img, img.naturalWidth, img.naturalHeight);
    const { width: w, height: h } = c;
    const x = c.getContext('2d');
    const D = x.getImageData(0, 0, w, h);
    const d = D.data;
    const angoli = [0, w - 1, (h - 1) * w, h * w - 1].map(i => [...d.subarray(i * 4, i * 4 + 4)]);
    const sfondo = angoli
      .map(a => ({
        a,
        simili: angoli.filter(b => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 40).length,
      }))
      .sort((p, q) => q.simili - p.simili)[0].a;
    const lontano = i =>
      Math.hypot(d[i * 4] - sfondo[0], d[i * 4 + 1] - sfondo[1], d[i * 4 + 2] - sfondo[2]);
    const visti = new Uint8Array(w * h);
    const fila = [];
    const vedi = i => {
      if (!visti[i]) {
        visti[i] = 1;

        if (d[i * 4 + 3] < 12 || lontano(i) < 48) {
          fila.push(i);
        } else {
          // il contorno sfuma, altrimenti resta un filo del vecchio sfondo
          d[i * 4 + 3] = Math.min(d[i * 4 + 3], clamp((lontano(i) - 30) * 2.6, 0, 255));
        }
      }
    };

    for (let i = 0; i < w; i++) {
      vedi(i);
      vedi((h - 1) * w + i);
    }

    for (let j = 0; j < h; j++) {
      vedi(j * w);
      vedi(j * w + w - 1);
    }

    while (fila.length) {
      const i = fila.pop();
      const px = i % w;
      d[i * 4 + 3] = 0;

      if (px) {
        vedi(i - 1);
      }

      if (px < w - 1) {
        vedi(i + 1);
      }

      if (i >= w) {
        vedi(i - w);
      }

      if (i < w * (h - 1)) {
        vedi(i + w);
      }
    }

    x.putImageData(D, 0, 0);
    return this.riduci(c);
  },

  // --- modifica: lo scooter dietro alla pagina mostra subito il team
  aspettoProva() {
    return this.prova
      ? { te: TEAM_MIO, l: salvataggio.mount.m === 'zip' ? TEAM_MIO : 0, c: [...this.prova.c] }
      : {};
  },

  chiudiProva() {
    if (this.bozza) {
      this.bozza = this.prova = null;
      clearTimeout(this.attesa);
      garage?.refresh();
    }
  },

  // la bozza può avere ancora il nome vuoto
  anteprima(subito) {
    if (!this.bozza) {
      return;
    }

    this.prova = this.leggi({
      ...this.bozza,
      n: this.nome(this.bozza.n) ? this.bozza.n : 'Il tuo team',
    });

    if (!this.prova) {
      return;
    }

    const disegno = document.getElementById('sqst');

    if (disegno) {
      disegno.src = stemmaURL(TEAM_MIO);
    }

    clearTimeout(this.attesa);
    this.attesa = setTimeout(() => this.prova && garage?.refresh(), subito ? 0 : 250);
  },

  messaggio(testo) {
    const riga = document.getElementById('sqmsg');

    if (riga) {
      riga.textContent = testo;
    }
  },

  async conLogo(lavoro) {
    const { bozza } = this;
    this.messaggio('Preparo il logo…');

    try {
      const logo = await lavoro();

      if (this.bozza !== bozza) {
        return;
      }

      bozza.logo = logo;
      const img = this.immagine(logo);
      await img.decode?.().catch(() => {});

      if (this.bozza === bozza) {
        UI.ridisegna();
        this.anteprima(1);
      }
    } catch (e) {
      this.messaggio(e.message || 'Non riesco a leggere questa immagine.');
    }
  },
};

// Il logo sugli scooter diversi dallo Zip: un adesivo per lato, piegato sulla forma della carrozzeria.
// La Phantom non lo porta: la sua è la livrea della squadra che la correva.
// La forma si calcola una volta sola per modello
const Adesivo = {
  // dove va: centro (x, y), larghezza e altezza, in metri
  POSTI: {
    free: [0.385, 0.6, 0.2, 0.13],
    scarabeo: [0.38, 0.5, 0.24, 0.16],
    sfera: [0.35, 0.5, 0.26, 0.17],
    runner: [0.72, 0.43, 0.24, 0.16],
    sh300: [1.16, 0.7, 0.2, 0.14],
    tmax500: [1.2, 0.59, 0.24, 0.16],
    tmax560: [1.26, 0.49, 0.3, 0.2],
    small: [-0.02, 0.48, 0.28, 0.19],
    large: [0.1, 0.43, 0.3, 0.2],
  },

  forme: new Map(),
  tinte: new Map(),

  serve: look => look.te !== 1 && Squadre.pronto(squadraDi(look.te)),

  // punto più esterno della carrozzeria per ogni nodo di una griglia n x m, o null dove manca
  profilo(meshes, lato, [cx, cy, w, h], n, m) {
    const alto = new Float32Array((n + 1) * (m + 1)).fill(-1);
    const [x0, y0] = [cx - w / 2, cy - h / 2];
    const p = [0, 1, 2].map(() => new THREE.Vector3());

    for (const { geometry, matrix } of meshes) {
      const pos = geometry.attributes.position;
      const ind = geometry.index;
      const tot = ind ? ind.count : pos.count;

      for (let i = 0; i < tot; i += 3) {
        for (let k = 0; k < 3; k++) {
          p[k].fromBufferAttribute(pos, ind ? ind.getX(i + k) : i + k).applyMatrix4(matrix);
        }

        const [a, b, c] = p;
        const i0 = Math.max(0, Math.ceil(((Math.min(a.x, b.x, c.x) - x0) / w) * n));
        const i1 = Math.min(n, Math.floor(((Math.max(a.x, b.x, c.x) - x0) / w) * n));
        const j0 = Math.max(0, Math.ceil(((Math.min(a.y, b.y, c.y) - y0) / h) * m));
        const j1 = Math.min(m, Math.floor(((Math.max(a.y, b.y, c.y) - y0) / h) * m));
        const D = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);

        if (i0 > i1 || j0 > j1 || Math.abs(D) < 1e-12) {
          continue;
        }

        for (let j = j0; j <= j1; j++) {
          for (let q = i0; q <= i1; q++) {
            const x = x0 + (w * q) / n - c.x;
            const y = y0 + (h * j) / m - c.y;
            const u = ((b.y - c.y) * x + (c.x - b.x) * y) / D;
            const v = ((c.y - a.y) * x + (a.x - c.x) * y) / D;

            if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) {
              const z = lato * (a.z * u + b.z * v + c.z * (1 - u - v));
              const t = j * (n + 1) + q;
              alto[t] = Math.max(alto[t], z);
            }
          }
        }
      }
    }

    return alto;
  },

  carrozzeria: sc =>
    sc.body.children.filter(
      o =>
        o.isMesh &&
        !o.userData.adesivo &&
        !o.material.transparent &&
        o.geometry.attributes.position,
    ),

  forma(sc, posto) {
    const [n, m] = [28, 18];
    const [cx, cy, w, h] = posto;
    const pos = [];
    const uv = [];
    const ind = [];
    const meshes = this.carrozzeria(sc);
    meshes.forEach(o => o.updateMatrix());

    for (const lato of [1, -1]) {
      const alto = this.profilo(meshes, lato, posto, n, m);
      const da = pos.length / 3;

      for (let j = 0; j <= m; j++) {
        for (let q = 0; q <= n; q++) {
          const u = q / n;
          pos.push(
            cx + w * (u - 0.5),
            cy + h * (j / m - 0.5),
            lato * (alto[j * (n + 1) + q] + 0.0025),
          );
          uv.push(lato > 0 ? u : 1 - u, j / m);
        }
      }

      for (let j = 0; j < m; j++) {
        for (let q = 0; q < n; q++) {
          const v = [0, 1, n + 1, n + 2].map(k => j * (n + 1) + q + k);
          const z = v.map(k => alto[k]);

          // niente adesivo sui vuoti e sugli spigoli netti
          if (Math.min(...z) > 0 && Math.max(...z) - Math.min(...z) < 0.03) {
            const [a, b, c, d] = v.map(k => k + da);
            ind.push(...(lato > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d]));
          }
        }
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ind);
    g.computeVertexNormals();
    return g;
  },

  tinta(T, [, , w, h]) {
    const k = [T.logo, w, h].join();

    if (!this.tinte.has(k)) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = Math.round((256 * h) / w);
      const img = Squadre.immagine(T.logo);
      const s = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight) * 0.97;
      const [W, H] = [img.naturalWidth * s, img.naturalHeight * s];
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, (c.width - W) / 2, (c.height - H) / 2, W, H);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      this.tinte.set(
        k,
        new THREE.MeshPhysicalMaterial({
          map,
          transparent: true,
          depthWrite: false,
          roughness: 0.36,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      );
      dimentica(this.tinte, 24, v => {
        v.map.dispose();
        v.dispose();
      });
    }

    return this.tinte.get(k);
  },

  metti(sc, modello) {
    const posto = this.POSTI[modello];

    if (!posto || !this.serve(sc.look)) {
      return;
    }

    const k = modello + !!sc.o.lo;

    if (!this.forme.has(k)) {
      this.forme.set(k, this.forma(sc, posto));
    }

    const o = new THREE.Mesh(this.forme.get(k), this.tinta(squadraDi(sc.look.te), posto));
    o.userData.adesivo = true;
    o.renderOrder = 1;
    sc.body.add(o);
  },
};

Object.assign(UI, {
  squadra() {
    const B = Squadre.bozza;
    const casella = (campo, nome, max, segno = '') =>
      `<label>${nome}<input id="sq-${campo}" data-i="sq" data-k="${campo}" maxlength="${max}" ` +
      `value="${esc(B[campo])}" placeholder="${segno}" autocomplete="off"></label>`;
    return (
      `<section class="panel"><header>${pulsante('go', 'Indietro', 'back', 'team')}` +
      `<h1>${salvataggio.sq ? 'Modifica il team' : 'Crea il tuo team'}</h1></header>` +
      `<div class="scroller"><div class="sqtesta">` +
      `<img id="sqst" class="stemma" src="${stemmaURL(TEAM_MIO)}" width="112" height="112" ` +
      `alt="Stemma del team"><div>` +
      `<label class="file">${B.logo ? 'Cambia il logo' : 'Carica il tuo logo'}` +
      `<input type="file" id="sqfile" data-f="logo" ` +
      `accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>` +
      (B.logo
        ? `<div class="row">${pulsante('sqsfondo', 'Togli lo sfondo')}${pulsante('sqvia', 'Togli il logo')}</div>`
        : '') +
      `<p class="fine" id="sqmsg" role="status">PNG, JPG o SVG. Meglio con lo sfondo trasparente.</p>` +
      `</div></div>` +
      `<div class="cols">${casella('n', 'Nome del team', 18, 'Team…')}` +
      `${casella('mec', 'Meccanico', 20, 'Facoltativo')}</div>` +
      `<div class="cols">${casella('m', 'Motto', 40, 'Facoltativo')}</div>` +
      `<h3>Colori</h3><div class="cols">` +
      ['Fondo', 'Linee', 'Fascia']
        .map(
          (nome, i) =>
            `<label>${nome}<input type="color" id="sqc${i}" data-i="sqc" data-k="${i}" ` +
            `value="${B.c[i]}"></label>`,
        )
        .join('') +
      `</div><h3>Disegno della fiancata</h3>${scelte('sqg', DISEGNI, B.g)}` +
      (salvataggio.mount.m === 'zip'
        ? ''
        : `<p class="fine">La fiancata completa è solo per lo Zip. Sugli altri scooter vanno colori ` +
          `e stemma, e il logo sta anche sulla tuta.</p>`) +
      `<p class="fine">In stanza nome e logo li vedono gli altri piloti: usa un’immagine tua, senza ` +
      `offese o contenuti per adulti.</p>` +
      `<div class="row">${pulsante('sqsalva', 'Salva e metti la livrea', 'main')}` +
      (salvataggio.sq
        ? Squadre.conferma
          ? pulsante('sqelimina', 'Conferma: elimina il team', 'bad')
          : pulsante('sqelimina', 'Elimina il team')
        : '') +
      `</div></div></section>`
    );
  },
});

Object.assign(CAMPI, {
  sq(campo) {
    Squadre.bozza[campo.dataset.k] = campo.value;
    Squadre.anteprima();
  },

  sqc(campo) {
    Squadre.bozza.c[campo.dataset.k] = campo.value;
    Squadre.anteprima();
  },
});

document.addEventListener('change', e => {
  const file = e.target.dataset?.f === 'logo' && e.target.files[0];

  if (file && Squadre.bozza) {
    Squadre.conLogo(() => Squadre.carica(file));
  }
});

Object.assign(AZIONI, {
  sqapri() {
    const o = salvataggio.sq;
    Squadre.conferma = false;
    Squadre.bozza = o
      ? { ...o, c: [...o.c] }
      : { n: '', m: '', mec: '', c: ['#16181c', '#ffffff', '#e1121b'], g: 1, logo: '' };
    Squadre.anteprima(1);
    UI.go('squadra');
  },

  sqg(g) {
    Squadre.bozza.g = +g;
    UI.ridisegna();
    Squadre.anteprima(1);
  },

  sqsfondo() {
    Squadre.conLogo(() => Squadre.senzaSfondo(Squadre.bozza.logo));
  },

  sqvia() {
    Squadre.bozza.logo = '';
    UI.ridisegna();
    Squadre.anteprima(1);
  },

  sqsalva() {
    const T = Squadre.leggi(Squadre.bozza);

    if (!T) {
      UI.toast(
        Squadre.nome(Squadre.bozza.n) === TEAM[1].k
          ? 'Questo nome è già del Team Beep Beep'
          : 'Scrivi il nome del team',
      );
      document.getElementById('sq-n')?.focus();
      return;
    }

    Squadre.bozza = Squadre.prova = null;
    salvataggio.sq = T;
    entra(TEAM_MIO);
    UI.go('team');
    AZIONI.tliv();
    UI.toast('Team salvato: ' + T.n);
  },

  sqelimina() {
    if (!Squadre.conferma) {
      Squadre.conferma = true;
      UI.ridisegna();
      return;
    }

    Squadre.bozza = Squadre.prova = null;
    entra(0);
    delete salvataggio.sq;
    salva();
    garage.refresh();
    UI.go('team');
  },
});
