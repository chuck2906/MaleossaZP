// Foto vere delle superfici (cartella foto/): colore e rilievo, da Poly Haven, licenza CC0.
// L'asfalto si carica solo per la strada scelta, le altre foto prima della gara. Se una manca
// resta il disegno fatto dal codice: la gara parte lo stesso.
const LATO_FOTO = 2.1; // metri veri inquadrati da ogni foto dell'asfalto

// le altre superfici: metri coperti da ogni foto. Le tinte vengono dai modelli, quindi le foto hanno
// già un colore neutro e la luminosità del disegno che sostituiscono
const LATI_FOTO = {
  intonaco: 1.6,
  calcestruzzo: 2,
  terra: 4,
  erba: 2.4,
  corteccia: 2,
  pietra: 2,
  tegole: 3.5,
  pavimento: 2.4,
};
const FOTO_PISTA = ['intonaco', 'calcestruzzo', 'terra', 'erba', 'corteccia', 'pietra', 'tegole'];
const ATTESA_FOTO = 8000; // millisecondi, poi si parte con quelle arrivate

const Foto = {
  pronte: {},
  superfici: {}, // { nome: { colore, rilievo } }, solo quelle già arrivate

  una(file, colore) {
    return new Promise((ok, no) =>
      new THREE.TextureLoader().load(
        `foto/${file}.jpg`,
        t => {
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.anisotropy = 8;

          if (colore) {
            t.colorSpace = THREE.SRGBColorSpace;
          }

          ok(t);
        },
        undefined,
        no,
      ),
    );
  },

  // Aspetta le foto chieste, ma non per sempre. Non dà mai errore
  prepara(nomi) {
    const arrivo = nomi.map(n => {
      return (this.pronte['di ' + n] ||= Promise.all([
        this.una(n, 1),
        this.una(n + '-rilievo'),
      ]).then(
        ([colore, rilievo]) => (this.superfici[n] = { colore, rilievo }),
        () => delete this.pronte['di ' + n],
      ));
    });
    return Promise.race([Promise.all(arrivo), new Promise(ok => setTimeout(ok, ATTESA_FOTO))]);
  },

  // una copia con la sua misura: l'immagine nella scheda grafica resta una sola
  copia(t, su, giu) {
    const c = t.clone();
    c.version = t.version;
    c.repeat.set(su, giu);
    return c;
  },

  // Stende una foto su un materiale che ha già la mappa UV. metri: quanto è lunga una ripetizione
  // della mappa. solo: 'rilievo' per tenere il disegno e aggiungere la grana. Senza la foto il
  // materiale resta com'è
  vesti(mat, nome, metri, { forza = 1, solo = '' } = {}) {
    const f = this.superfici[nome];

    if (!f) {
      return mat;
    }

    const [su, giu] = [].concat(metri, metri).map(m => m / LATI_FOTO[nome]);

    if (!solo) {
      mat.map = this.copia(f.colore, su, giu);
    }

    if (GFX.q) {
      mat.normalMap = this.copia(f.rilievo, su, giu);
      mat.normalScale.setScalar(forza);
    }

    return mat;
  },

  // Disegna la foto come fondo di una texture, ripetuta tante volte. chiaro: di quanto schiarirla.
  // Rende falso se non c'è
  fondo(x, nome, w, h, volte, righe = volte, chiaro = 1) {
    const f = this.superfici[nome];

    if (!f) {
      return false;
    }

    for (let i = 0; i < volte; i++) {
      for (let j = 0; j < righe; j++) {
        x.drawImage(
          f.colore.image,
          (i * w) / volte,
          (j * h) / righe,
          w / volte + 0.5,
          h / righe + 0.5,
        );
      }
    }

    if (chiaro > 1) {
      const g = Math.round(255 * (1 - 1 / chiaro));
      x.save();
      x.globalCompositeOperation = 'color-dodge';
      x.fillStyle = `rgb(${g},${g},${g})`;
      x.fillRect(0, 0, w, h);
      x.restore();
    }

    return true;
  },

  // Terreno: terra dove il colore dipinto tende al marrone, erba dove tende al verde. Un'altra
  // lettura della foto, larga e sfocata, rompe la ripetizione e il confine
  terreno(mat, metri) {
    const { terra, erba } = this.superfici;

    if (!terra || !erba) {
      return mat;
    }

    this.vesti(mat, 'terra', metri, { forza: 1.3 });
    const passo = LATI_FOTO.terra / LATI_FOTO.erba;
    const U = {
      erba: { value: erba.colore },
      erbaR: { value: erba.rilievo },
      passo: { value: passo },
    };
    const vicine =
      'mix(texture2D(normalMap,vNormalMapUv),texture2D(erbaR,vNormalMapUv*passo),verde)';

    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.fragmentShader =
        'uniform sampler2D erba,erbaR;uniform float passo;float verde;\n' +
        s.fragmentShader
          .replace(
            '#include <map_fragment>',
            'vec3 terra=texture2D(map,vMapUv).rgb,' +
              'largo=texture2D(map,mat2(.8,.6,-.6,.8)*vMapUv*.21+.37,2.5).rgb/.57;' +
              'verde=smoothstep(-.16,.12,(vColor.g-vColor.r)/max(vColor.g,.01)+(largo.g-1.)*.55);' +
              'diffuseColor.rgb*=mix(terra,texture2D(erba,vMapUv*passo).rgb,verde)' +
              '*mix(vec3(1.),largo,.6);',
          )
          .replace(
            '#include <normal_fragment_maps>',
            THREE.ShaderChunk.normal_fragment_maps.replace(
              /texture2D\(\s*normalMap,\s*vNormalMapUv\s*\)/g,
              vicine,
            ),
          );
    };

    return mat;
  },

  // tipo: nuovo, vecchio o rovinato. Rende la stessa promessa a chi la chiede due volte
  prendi(tipo) {
    return (this.pronte[tipo] ||= Promise.all([
      this.una('asfalto-' + tipo, 1),
      this.una(`asfalto-${tipo}-rilievo`),
    ]).catch(() => {
      delete this.pronte[tipo];
      return null;
    }));
  },

  // Aggiunge la foto a un materiale: il disegno grande (scie, crepe, bordi) resta quello della
  // strada, la foto dà colore, sassi e rilievo. Si legge a due scale, così non si vede la ripetizione.
  // larga, lunga: metri coperti da una ripetizione della texture grande
  stendi(mat, tipo, larga, lunga) {
    const [r, g, b] = FONDI[tipo].medio;
    const U = {
      foto: { value: null },
      quanta: { value: 0 },
      scala: { value: new THREE.Vector2(larga / LATO_FOTO, lunga / LATO_FOTO) },
      medio: { value: new THREE.Color(r / 255, g / 255, b / 255).convertSRGBToLinear() },
    };

    this.prendi(tipo).then(f => {
      if (!f) {
        return;
      }

      const [colore, rilievo] = f;
      U.foto.value = colore;
      U.quanta.value = 1;

      if (mat.normalMap) {
        rilievo.repeat.copy(U.scala.value);
        mat.normalMap = rilievo;
        mat.normalScale.setScalar({ nuovo: 1.5, vecchio: 0.8, rovinato: 1.4 }[tipo]);
      }
    });

    return U;
  },
};
