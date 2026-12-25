// Foto vere dell'asfalto (cartella foto/): colore e rilievo, da Poly Haven, licenza CC0.
// Si caricano solo quelle della strada scelta. Finché non arrivano, o se mancano, resta la grana
// disegnata dal codice: la gara parte lo stesso.
const LATO_FOTO = 2.1; // metri veri inquadrati da ogni foto

const Foto = {
  pronte: {},

  // tipo: nuovo, vecchio o rovinato. Rende la stessa promessa a chi la chiede due volte
  prendi(tipo) {
    const carica = (nome, colore) =>
      new Promise((ok, no) =>
        new THREE.TextureLoader().load(
          `foto/asfalto-${nome}.jpg`,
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

    return (this.pronte[tipo] ||= Promise.all([carica(tipo, 1), carica(tipo + '-rilievo')]).catch(
      () => {
        delete this.pronte[tipo];
        return null;
      },
    ));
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
