// Modelli 3D di scooter, pilota, garage e paesaggio. Nascono dai file .glb di parts/, che si
// modificano con Blender: strumenti/modelli.js li prepara in modelli/<Cartella>.bin e qui si
// leggono, una cartella alla volta e solo quando serve. I nomi dei file e dei materiali sono spiegati in README.md.
const CARTELLA_3D = {
  zip: 'PiaggioZip',
  free: 'PiaggioFree',
  scarabeo: 'ApriliaScarabeo',
  sfera: 'PiaggioSfera',
  runner: 'GileraRunner',
  runner125: 'GileraRunner',
  sh300: 'HondaSH300',
  tmax500: 'YamahaTMAX500',
  tmax560: 'YamahaTMAX560',
  phantom: 'MalagutiPhantom',
  small: 'Smallframe',
  large: 'Largeframe',
};

// parti del corpo che si muovono da sole, con il nome dei loro file in parts/Pilota
const CORPO_3D = {
  torso: 'busto',
  testa: 'casco',
  uaL: 'braccio-sinistro',
  uaR: 'braccio-destro',
  faL: 'avambraccio-sinistro',
  faR: 'avambraccio-destro',
  glL: 'guanto-sinistro',
  glR: 'guanto-destro',
  thL: 'coscia-sinistra',
  thR: 'coscia-destra',
  shL: 'gamba-sinistra',
  shR: 'gamba-destra',
  btL: 'stivale-sinistro',
  btR: 'stivale-destro',
};

// Come si disegna ogni materiale delle strade: ordine, e se ci cadono sopra le ombre. Quelli in
// elenco non ne fanno
const RESA = {
  montagne: { ordine: -4, ombre: false },
  terreno2: { ordine: -1 },
  terreno: { ordine: 0.5 },
  asfalto: { ordine: 0.4 },
  asfalto2: {},
  strada: {},
  rappezzi: {},
  aghi: { ordine: 0.6 },
  righe: { ordine: 1 },
  zebratura: {},
  buio: { ombre: false },
  ombra: { ordine: 2, ombre: false },
  scacchi: {},
  giunto: {},
  zinco: {},
};

const Modelli = {
  pronti: {},
  attese: {},
  fatti: {},

  // quello che serve per una gara: paesaggio, strada, il mio scooter e quelli degli avversari. Chi
  // non ne ha uno suo corre con uno Zip o, contro un maxi, con lo stesso modello
  perGara({ st, foe }) {
    const scooter = [].concat(foe || []).map(f => f.look?.m || f.m?.m || 'zip');
    return Promise.all([
      this.tutti([
        'Pilota',
        'Accessori',
        'Scarichi',
        ...this.dellaStrada(st),
        ...[salvataggio.mount.m, ...scooter].map(m => this.di(m)),
      ]),
      Foto.prepara(FOTO_PISTA),
    ]);
  },

  dellaStrada: st => ['Paesaggio', { drag: 'PonteAPonte', linea: 'Linea' }[st]].filter(Boolean),

  // cartella dello scooter, da un aspetto o dalla sigla del modello
  di: m => CARTELLA_3D[m?.m ?? m] || CARTELLA_3D.zip,

  // rende la stessa promessa a chi la chiede due volte; dopo un errore si può riprovare
  prendi(cartella) {
    return (this.attese[cartella] ||= this.carica(cartella).catch(errore => {
      delete this.attese[cartella];
      throw errore;
    }));
  },

  tutti(cartelle) {
    return Promise.all([...new Set(cartelle)].map(c => this.prendi(c)));
  },

  async carica(cartella) {
    const risposta = await fetch(`modelli/${cartella}.bin?v=${VERSIONE_GIOCO}`);

    if (!risposta.ok) {
      throw Error(`Modelli 3D ${cartella}: errore ${risposta.status}`);
    }

    const dati = await risposta.arrayBuffer();
    const vista = new DataView(dati);

    if (dati.byteLength < 8 || vista.getUint32(0) !== 0x4d5a5031) {
      throw Error(`Modelli 3D ${cartella}: file rovinato`);
    }

    const lungo = vista.getUint32(4, true);
    const testo = new TextDecoder().decode(new Uint8Array(dati, 8, lungo));
    const file = { ...JSON.parse(testo), dati, base: 8 + lungo };
    file.materiali = await Promise.all(file.materiali.map(m => this.libero(file, m)));
    return (this.pronti[cartella] = file);
  },

  // materiale inventato in Blender, con la sua foto se ce l'ha
  async libero(file, m) {
    const [r, g, b] = m.luce;
    const aspetto = new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: m.ruvido,
      metalness: m.metallo,
      opacity: m.opaco,
      transparent: m.opaco < 1,
      depthWrite: m.opaco >= 1,
      alphaTest: m.buchi,
    });
    aspetto.emissive.setRGB(r, g, b);

    if (m.foto) {
      const [type, da, n] = m.foto;
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(file.dati, file.base + da, n)], { type }),
      );
      const t = await new THREE.TextureLoader().loadAsync(url);
      URL.revokeObjectURL(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      aspetto.map = t;
      aspetto.transparent ||= m.opaco < 1;
    }

    return aspetto;
  },

  // Più parti in una sola geometria. lo: versione leggera; sposta: origine da togliere; tinte:
  // colori scelti dal gioco, { materiale: colore }
  unisci(file, parti, { lo = false, sposta = [0, 0, 0], tinte = {} } = {}) {
    const quale = lo ? 'nl' : 'ni';
    const V = parti.reduce((s, q) => s + q.nv, 0);
    const pos = new Float32Array(V * 3);
    const nor = new Float32Array(V * 3);
    const uv = new Float32Array(V * 2);
    // con il quarto numero il colore dice anche quanto è pieno, per i bordi sfumati del terreno
    const nc = Math.max(3, ...parti.map(q => q.nc || 3));
    const col = new Float32Array(V * nc).fill(1);
    const ix = new Uint32Array(parti.reduce((s, q) => s + q[quale], 0));
    let v = 0;
    let x = 0;

    for (const q of parti) {
      const { dati, base } = q.file || file;
      const P = new (q.f ? Float32Array : Uint16Array)(dati, base + q.p, q.nv * 3);
      const N = new Int16Array(dati, base + q.n, q.nv * 2);
      const U = q.us && new (q.f ? Float32Array : Uint16Array)(dati, base + q.u, q.nv * 2);
      const C = q.c !== undefined && new Uint8Array(dati, base + q.c, q.nv * q.nc);
      const tinta = tinte[q.k];
      const I = new Uint16Array(dati, base + (lo ? q.l : q.i), q[quale]);
      const T = new Float32Array(dati, base + q.t[0], q.t[1] * 9);
      let a = 0;
      let i = 0;

      for (let t = 0; t < T.length; t += 9) {
        const [nv, ni, nl, ...suo] = T.subarray(t, t + 6);
        const colore = tinta ? [tinta.r, tinta.g, tinta.b] : suo;

        for (const fine = a + nv, da = v - a; a < fine; a++) {
          const o = da + a;

          for (let k = 0; k < 3; k++) {
            pos[o * 3 + k] = T[t + 6 + k] + P[a * 3 + k] * q.s - sposta[k];
          }

          // normale scritta in due numeri: si riapre l'ottaedro
          let nx = N[a * 2] / 32767;
          let ny = N[a * 2 + 1] / 32767;
          const nz = 1 - Math.abs(nx) - Math.abs(ny);

          if (nz < 0) {
            const d = nx;
            nx = (1 - Math.abs(ny)) * (nx < 0 ? -1 : 1);
            ny = (1 - Math.abs(d)) * (ny < 0 ? -1 : 1);
          }

          const l = Math.hypot(nx, ny, nz) || 1;
          nor[o * 3] = nx / l;
          nor[o * 3 + 1] = ny / l;
          nor[o * 3 + 2] = nz / l;

          if (U) {
            uv[o * 2] = q.us[0] + U[a * 2] * q.us[2];
            uv[o * 2 + 1] = q.us[1] + U[a * 2 + 1] * q.us[3];
          }

          for (let k = 0; k < nc; k++) {
            const v = C && k < q.nc ? C[a * q.nc + k] / 255 : 1;
            // quelli a quattro numeri sono scritti con la radice
            col[o * nc + k] = k === 3 ? v : (q.nc === 4 ? v * v : v) * colore[k];
          }
        }

        for (const fine = i + (lo ? nl : ni); i < fine; i++) {
          ix[x++] = v + I[i];
        }

        v += nv;
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, nc));
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    return g;
  },

  // Uno scooter pronto da montare: { corpo, sterzo, anteriore, posteriore }, ognuno con una
  // geometria per materiale. Sterzo e ruote hanno l'origine sul loro perno
  scooter(look, mx, lo) {
    const cartella = this.di(look);
    const casi = [
      'davanti' + (look.f === 2 ? 2 : 1),
      'dietro' + (look.r === 2 ? 2 : 1),
      look.tb ? 'turbo' : 'senza-turbo',
      look.np ? 'senza-targa' : 'targa',
      look.mc ? 'mychron' : 'senza-mychron',
      // il bicilindrico Cristofolini si riconosce dalla cilindrata
      look.cc === 160 ? 'bicilindrico' : 'monocilindrico',
    ];
    // lo scarico montato prende il posto della marmitta dello scooter. Il Free di serie tiene la sua
    const { Scarichi } = this.pronti;
    const suo = look.m === 'free' && look.s === 'orig';
    const scarico = !suo && look.s && Scarichi?.pezzi.find(p => p.n === look.s);
    const chiave = [cartella, ...casi, scarico ? look.s : '', lo ? 'lo' : ''].join();

    if (this.fatti[chiave]) {
      return this.fatti[chiave];
    }

    const file = this.pronti[cartella];
    const perno = {
      corpo: [0, 0, 0],
      sterzo: [mx.wb, 0, 0],
      anteriore: [mx.wb + (mx.pic ? mx.fx : 0), mx.R[0], 0],
      posteriore: [0, mx.R[1], 0],
    };
    const fuori = { corpo: {}, sterzo: {}, anteriore: {}, posteriore: {} };

    for (const p of file.pezzi) {
      if ((p.se || []).every(c => casi.includes(c)) && !(scarico && p.n.startsWith('marmitt'))) {
        for (const q of p.parti) {
          (fuori[p.g][q.k] ||= []).push(q);
        }
      }
    }

    for (const q of scarico?.parti || []) {
      (fuori.corpo[q.k] ||= []).push({ ...q, file: Scarichi });
    }

    for (const g in fuori) {
      for (const k in fuori[g]) {
        const G = this.unisci(file, fuori[g][k], { lo, sposta: perno[g] });
        // grana di plastica, gomma, sella e metallo: in scala vera, qualunque sia la forma. Gli
        // avversari si vedono da lontano: il loro metallo non ne ha bisogno
        const grana = { plast: 16, gomma: 16, sella: 13, metal: lo ? 0 : 5 }[k];
        fuori[g][k] = grana ? uvCassa(G.toNonIndexed(), grana) : G;
      }
    }

    return (this.fatti[chiave] = fuori);
  },

  // Una parte del corpo del pilota, con quello che le va dietro: { materiale: geometria }. La stoffa
  // è una sola, qualunque sia il colore
  corpo(nome, { lo, casi = [], tinte }) {
    const file = this.pronti.Pilota;
    const fuori = {};

    for (const p of file.pezzi) {
      if (
        (p.n === nome || p.n.startsWith(nome + '-')) &&
        (p.se || []).every(c => casi.includes(c))
      ) {
        for (const q of p.parti) {
          (fuori[/^(tuta|casco)/.test(q.k) ? 'stoffa' : q.k] ||= []).push(q);
        }
      }
    }

    for (const k in fuori) {
      fuori[k] = this.unisci(file, fuori[k], { lo, tinte });
    }

    return fuori;
  },

  nomi: cartella => [...new Set(Modelli.pronti[cartella].pezzi.map(p => p.n))],

  // Un oggetto del paesaggio: { materiale: geometria }. Se il file non c'è più, l'oggetto sparisce
  oggetto(cartella, nome) {
    const file = this.pronti[cartella];
    const fuori = {};

    for (const p of file.pezzi.filter(x => x.n === nome)) {
      for (const q of p.parti) {
        (fuori[q.k] ||= []).push(q);
      }
    }

    for (const k in fuori) {
      fuori[k] = this.unisci(file, fuori[k]);
    }

    return fuori;
  },

  // lo stesso, in una geometria sola con un gruppo per materiale
  insieme(cartella, nome) {
    const file = this.pronti[cartella];
    const parti = file.pezzi.filter(x => x.n === nome).flatMap(p => p.parti);
    const geo = this.unisci(file, parti);
    let da = 0;
    parti.forEach((q, i) => {
      geo.addGroup(da, q.ni, i);
      da += q.ni;
    });
    return { geo, chiavi: parti.map(q => q.k) };
  },

  materiale(cartella, k) {
    return /^x\d+$/.test(k) ? this.pronti[cartella].materiali[+k.slice(1)] : null;
  },
};

// Attrezzi della scena per mettere gli oggetti di parts/: aggiunti a K in Drag.attrezzi
Object.assign(Drag.prototype, {
  pezziK(K) {
    const { g, q, La } = K;
    const noti = {};
    const std = (metalness, roughness) =>
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        metalness,
        roughness,
      });
    // fogli appoggiati sull'asfalto
    const foglio = (map, su) =>
      new THREE.MeshLambertMaterial({
        map,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -su,
        polygonOffsetUnits: -su * 2,
      });
    const buio = o => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, ...o });
    const muro = map => La('#fff', { map, vertexColors: true, side: THREE.DoubleSide });

    // con la foto se c'è, altrimenti con il disegno
    const foto = (nome, metri, disegno, forza) =>
      Foto.vesti(muro(Foto.superfici[nome] ? null : disegno()), nome, metri, { forza });

    const nuovi = {
      tinta: () => muro(null),
      variabile1: () => muro(null),
      variabile2: () => muro(null),
      variabile3: () => muro(null),
      roccia: () => foto('intonaco', 1.6, () => K.con, 2),
      scritta: () => muro(null),
      metal: () => std(0.55, 0.5),
      lucido: () => std(0.25, 0.38),
      lampada: () => new THREE.MeshBasicMaterial({ color: '#26282b' }),
      intonaco: () => Foto.vesti(muro(K.con), 'intonaco', 1.6, { solo: 'rilievo' }),
      zinco: () => K.zinco || K.sm({ map: K.con, metalness: 0.55, roughness: 0.5 }),
      foglie: () => VERDE.materiale(q),
      pietra: () => foto('pietra', 4, () => this.pietraK(K)),
      facciata: () =>
        Foto.vesti(muro(this.facciataK(K)), 'intonaco', [12.8, 6.4], { solo: 'rilievo' }),
      tegole: () => foto('tegole', 1.9, () => this.tegoleK(K), 1.4),
      calcestruzzo: () => {
        const m = K.cls.clone();
        m.vertexColors = true;
        return m;
      },
      // gomma dei giunti, appena sopra l'asfalto
      giunto: () =>
        La('#232327', {
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -4,
        }),
      montagne: () => buio({ map: this.telaMonti(K), vertexColors: true }),
      terreno: () => this.terrenoK(K),
      terreno2: () => this.terrenoK(K, { transparent: true }),
      asfalto: () => {
        const m = this.matAsfalto(K, K.mezza);
        m.vertexColors = true;
        return m;
      },
      asfalto2: () => K.sm({ map: K.asf.map, roughness: 0.92, vertexColors: true }),
      strada: () => foto('terra', 3, () => K.con),
      rappezzi: () => foglio(this.telaRappezzi(K), 1),
      righe: () => foglio(this.vernice(K), 2),
      zebratura: () => foglio(this.telaZebre(K), 2),
      aghi: () => foglio(this.telaAghi(K), 1),
      guardrail: () => K.mat('zinco'),
      buio: () => buio({ map: this.telaBuio(K) }),
      ombra: () => buio({ map: this.telaBuio(K, 1), transparent: true }),
      scacchi: () => muro(this.telaScacchi(K)),
    };

    K.mat = (k, cartella = 'Paesaggio') =>
      Modelli.materiale(cartella, k) || (noti[k] ||= nuovi[k]());

    // un oggetto solo. mat: materiali da usare al posto di quelli soliti
    K.metti = (nome, { cartella, mat = {}, ombra = q > 0 } = {}) => {
      const A = new THREE.Group();

      for (const [k, geo] of Object.entries(Modelli.oggetto(cartella || 'Paesaggio', nome))) {
        const m = new THREE.Mesh(geo, mat[k] || K.mat(k, cartella));
        const resa = RESA[k];
        m.castShadow = !!ombra && !resa;
        m.receiveShadow = resa?.ombre !== false;
        m.renderOrder = resa?.ordine || 0;
        A.add(m);
      }

      g.add(A);
      return A;
    };

    // Tante copie. posti: una matrice per copia; colori: { variabile1: copia => colore }; nascondi:
    // non disegnarle quando sono tutte fuori dallo schermo
    K.fila = (nome, posti, { mat = {}, colori = {}, ombra = q > 0, nascondi = false } = {}) => {
      if (!posti.length) {
        return;
      }

      for (const [k, geo] of Object.entries(Modelli.oggetto('Paesaggio', nome))) {
        const im = new THREE.InstancedMesh(geo, mat[k] || K.mat(k), posti.length);
        posti.forEach((m, i) => im.setMatrixAt(i, m));

        if (colori[k]) {
          posti.forEach((_, i) => im.setColorAt(i, colori[k](i)));
        }

        im.frustumCulled = nascondi;
        im.castShadow = !!ombra;
        im.receiveShadow = true;
        g.add(im);
      }
    };

    // dove sta un oggetto: metri dalla partenza, distanza dal centro, giro, altezza dal suolo
    K.posto = (s, d, giro = 0, y = 0) => {
      const p = K.T.at(s, d);
      return new THREE.Matrix4().makeRotationY(-p.h + giro).setPosition(p.x, p.y + y, p.z);
    };

    // qualcosa di piatto steso sull'asfalto, con la stessa pendenza: da dove comincia, quanto è
    // lungo, distanza dal centro, altezza, larghezza
    K.steso = (s, { lungo = 1, d = 0, y = 0, largo = 1, stira = false } = {}) => {
      const a = K.T.at(s, d);
      const b = K.T.at(s + lungo, d);
      const su = K.T.Y(s + lungo) - K.T.Y(s);
      const l = Math.hypot(b.x - a.x, b.z - a.z);
      return new THREE.Matrix4()
        .makeRotationY(-Math.atan2(b.z - a.z, b.x - a.x))
        .multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(su, l)))
        .scale(new THREE.Vector3(stira ? Math.hypot(l, su) / lungo : 1, 1, largo))
        .setPosition(a.x, K.T.Y(s) + y, a.z);
    };

    // costruzioni fatte su misura per una strada, già al loro posto
    K.strutture = (cartella, tranne = []) => {
      for (const nome of Modelli.nomi(cartella)) {
        if (!tranne.includes(nome)) {
          K.metti(nome, { cartella, ombra: 1 });
        }
      }
    };

    // una pianta: geometria e materiali, con le foglie nella versione chiesta
    K.pianta = (nome, foglie) => {
      const { geo, chiavi } = Modelli.insieme('Paesaggio', nome);
      return { geo, mat: chiavi.map(k => (k === 'foglie' ? foglie : K.mat(k))) };
    };

    // piante messe una per una: una matrice e un colore per copia
    K.copie = (nome, posti, foglie, colore) => {
      if (!posti.length) {
        return;
      }

      const { geo, mat } = K.pianta(nome, foglie);
      const im = new THREE.InstancedMesh(geo, mat, posti.length);
      posti.forEach((m, i) => {
        im.setMatrixAt(i, m);
        im.setColorAt(i, colore());
      });
      im.frustumCulled = false;
      im.receiveShadow = true;
      g.add(im);
    };
  },
});
