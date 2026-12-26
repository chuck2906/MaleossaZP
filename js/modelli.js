// Modelli 3D di scooter e paesaggio. Nascono dai file .glb di parts/, che si modificano con Blender:
// strumenti/modelli.js li prepara in modelli/<Cartella>.bin e qui si leggono, una cartella alla volta
// e solo quando serve. I nomi dei file e dei materiali sono spiegati in README.md.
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
};

const Modelli = {
  pronti: {},
  attese: {},
  fatti: {},

  // quello che serve per una gara: paesaggio, strada, il mio scooter e quelli degli avversari. Chi
  // non ne ha uno suo corre con uno Zip o, contro un maxi, con lo stesso modello
  perGara({ st, foe }) {
    const scooter = [].concat(foe || []).map(f => f.look?.m || f.m?.m || 'zip');
    return this.tutti([
      ...this.dellaStrada(st),
      ...[salvataggio.mount.m, ...scooter].map(m => this.di(m)),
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

  // Più parti in una sola geometria. lo: versione leggera; sposta: origine da togliere
  unisci(file, parti, { lo = false, sposta = [0, 0, 0] } = {}) {
    const { dati, base } = file;
    const quale = lo ? 'nl' : 'ni';
    const V = parti.reduce((s, q) => s + q.nv, 0);
    const pos = new Float32Array(V * 3);
    const nor = new Float32Array(V * 3);
    const uv = new Float32Array(V * 2);
    const col = new Float32Array(V * 3);
    const ix = new Uint32Array(parti.reduce((s, q) => s + q[quale], 0));
    let v = 0;
    let x = 0;

    for (const q of parti) {
      const P = new Uint16Array(dati, base + q.p, q.nv * 3);
      const N = new Int16Array(dati, base + q.n, q.nv * 2);
      const U = q.us && new Uint16Array(dati, base + q.u, q.nv * 2);
      const C = q.c !== undefined && new Uint8Array(dati, base + q.c, q.nv * 3);
      const I = new Uint16Array(dati, base + (lo ? q.l : q.i), q[quale]);
      const T = new Float32Array(dati, base + q.t[0], q.t[1] * 9);
      let a = 0;
      let i = 0;

      for (let t = 0; t < T.length; t += 9) {
        const [nv, ni, nl, cr, cg, cb] = T.subarray(t, t + 6);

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

          col[o * 3] = cr * (C ? C[a * 3] / 255 : 1);
          col[o * 3 + 1] = cg * (C ? C[a * 3 + 1] / 255 : 1);
          col[o * 3 + 2] = cb * (C ? C[a * 3 + 2] / 255 : 1);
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
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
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
    const chiave = [cartella, ...casi, lo ? 'lo' : ''].join();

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
      if ((p.se || []).every(c => casi.includes(c))) {
        for (const q of p.parti) {
          (fuori[p.g][q.k] ||= []).push(q);
        }
      }
    }

    for (const g in fuori) {
      for (const k in fuori[g]) {
        const G = this.unisci(file, fuori[g][k], { lo, sposta: perno[g] });
        // grana di plastica, gomma e sella: in scala vera, qualunque sia la forma
        const grana = { plast: 16, gomma: 16, sella: 13 }[k];
        fuori[g][k] = grana ? uvCassa(G.toNonIndexed(), grana) : G;
      }
    }

    return (this.fatti[chiave] = fuori);
  },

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
    const muro = map => La('#fff', { map, vertexColors: true, side: THREE.DoubleSide });

    const nuovi = {
      tinta: () => muro(null),
      variabile1: () => muro(null),
      variabile2: () => muro(null),
      scritta: () => muro(null),
      metal: () => std(0.55, 0.5),
      lucido: () => std(0.25, 0.38),
      lampada: () => new THREE.MeshBasicMaterial({ color: '#26282b' }),
      intonaco: () => muro(K.con),
      zinco: () => K.zinco || K.sm({ map: K.con, metalness: 0.55, roughness: 0.5 }),
      foglie: () => VERDE.materiale(q),
      pietra: () => muro(this.pietraK(K)),
      facciata: () => muro(this.facciataK(K)),
      tegole: () => muro(this.tegoleK(K)),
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
    };

    K.mat = (k, cartella = 'Paesaggio') =>
      Modelli.materiale(cartella, k) || (noti[k] ||= nuovi[k]());

    // un oggetto solo. mat: materiali da usare al posto di quelli soliti
    K.metti = (nome, { cartella, mat = {}, ombra = q > 0 } = {}) => {
      const A = new THREE.Group();

      for (const [k, geo] of Object.entries(Modelli.oggetto(cartella || 'Paesaggio', nome))) {
        const m = new THREE.Mesh(geo, mat[k] || K.mat(k, cartella));
        m.castShadow = !!ombra && !/giunto|zinco/.test(k);
        m.receiveShadow = true;
        A.add(m);
      }

      g.add(A);
      return A;
    };

    // Tante copie. posti: una matrice per copia; colori: { variabile1: copia => colore }
    K.fila = (nome, posti, { mat = {}, colori = {}, ombra = q > 0 } = {}) => {
      if (!posti.length) {
        return;
      }

      for (const [k, geo] of Object.entries(Modelli.oggetto('Paesaggio', nome))) {
        const im = new THREE.InstancedMesh(geo, mat[k] || K.mat(k), posti.length);
        posti.forEach((m, i) => im.setMatrixAt(i, m));

        if (colori[k]) {
          posti.forEach((_, i) => im.setColorAt(i, colori[k](i)));
        }

        im.frustumCulled = false;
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

    // costruzioni fatte su misura per una strada, già al loro posto
    K.strutture = (cartella, tranne = []) => {
      for (const nome of new Set(Modelli.pronti[cartella].pezzi.map(p => p.n))) {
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
