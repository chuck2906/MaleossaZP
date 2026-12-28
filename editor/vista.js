// Anteprima 3D dell'editor: costruisce la pista con lo stesso codice della gara e la guarda con una
// telecamera libera. Gira in un riquadro della pagina e parla con editor/editor.js a messaggi.
{
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>#hud,#app,#avviso,#fps,#toast{display:none!important}#view{cursor:grab}</style>',
  );
  const cv = document.getElementById('view');
  const attesa = document.getElementById('load');
  const dici = dati => parent.postMessage(dati, location.origin);
  // occhio: metri dalla partenza, distanza dal centro, altezza, verso (0 = avanti) e inclinazione
  const occhio = { s: -14, d: 0, h: 2.2, giro: 0, su: -0.04 };
  const tasti = new Set();
  const fuga = new THREE.Vector3();
  const io = new THREE.Vector3();
  let vista = null;
  let richiesta = null;
  const modelli = Modelli.tutti([
    'Accessori',
    'Scarichi',
    'Pilota',
    'Paesaggio',
    'PonteAPonte',
    'Linea',
    Modelli.di(salvataggio.mount.m),
  ]);
  let scooter = null;

  sistemaGarage();
  GFX.init(cv);
  GFX.quality('media');

  if (!LUCE2) {
    garage = new Garage();
  }

  // la scheda e il tracciato della pista che si sta disegnando prendono il posto di quelli salvati
  const registra = ({ ordine, dati, strada, terreno, oggetti, bozza, ...scheda }) => {
    let def = scheda;

    if (dati) {
      DATI[scheda.id] = dati;
    } else {
      const tracciato = tracciatoLibero(strada);
      DATI[scheda.id] = { tracciato, strada, terreno, oggetti };
      def = schedaPista({ strada, terreno, ...scheda }, tracciato);
    }

    const i = RETTI.findIndex(r => r.id === def.id);
    RETTI[i < 0 ? RETTI.length : i] = def;
    delete vie[def.id];
    return def;
  };

  const chiudi = () => {
    if (!vista) {
      return;
    }

    Track.prototype.dispose.call({ group: vista.g });
    vista.eff?.dispose();
    vista.omb?.dispose();
    vista.cieloT?.dispose();
    vista.envT?.dispose();
    scooter?.dispose();
    vista = scooter = null;
  };

  const apri = pista => {
    const def = registra(pista);
    const T = via3d(def);
    chiudi();
    const v = Object.assign(Object.create(Drag.prototype), {
      def,
      T,
      dist: def.dist.at(-1),
      st: def.id,
      a3: false,
      cor: T.cor,
      mio: T.cor,
      rnd: mulberry(1),
      bikes: [],
      riv: [],
    });
    v.apriScena(def, GFX.q);
    v.world(v.scene, GFX.q);
    scooter = new Scooter(aspettoPilota(), { tex: 1024, rider: 1 });
    scooter.root.rotation.order = 'YXZ';
    const p = T.at(0, T.cor);
    scooter.root.position.set(p.x, p.y, p.z);
    scooter.root.rotation.y = -p.h;
    v.scene.add(scooter.root);

    if (v.omb) {
      v.omb.lega(v.g, () => [scooter.root], T, v.dist);
      v.omb.tutti = true;
    }

    vista = v;
  };

  const muovi = dt => {
    const v = (tasti.has('ShiftLeft') ? 70 : 22) * dt;
    const va = (a, b) => (tasti.has(a) ? 1 : 0) - (tasti.has(b) ? 1 : 0);
    const avanti = va('KeyW', 'KeyS') || va('ArrowUp', 'ArrowDown');
    const lato = va('KeyD', 'KeyA') || va('ArrowRight', 'ArrowLeft');
    const su = va('KeyE', 'KeyQ');

    if (avanti || lato || su) {
      occhio.s += (Math.cos(occhio.giro) * avanti - Math.sin(occhio.giro) * lato) * v;
      occhio.d += (Math.sin(occhio.giro) * avanti + Math.cos(occhio.giro) * lato) * v;
      occhio.h += su * v * 0.6;
      limita();
      dici({ tipo: 'occhio', s: occhio.s });
    }
  };

  const limita = () => {
    if (vista) {
      occhio.s = clamp(occhio.s, -vista.T.A + 20, vista.T.N * 5 - vista.T.A - 40);
    }

    occhio.d = clamp(occhio.d, -200, 200);
    occhio.h = clamp(occhio.h, 0.4, 220);
    occhio.su = clamp(occhio.su, -1.4, 1);
  };

  const disegna = () => {
    const { T } = vista;
    const c = GFX.cam;
    const p = T.at(occhio.s, occhio.d);
    const verso = p.h + occhio.giro;
    const y = Math.max(p.y, T.ground(p.x, p.z)) + occhio.h;
    const k = Math.cos(occhio.su);
    c.clearViewOffset();
    c.fov = 62;
    c.up.set(0, 1, 0);
    c.position.set(p.x, y, p.z);
    c.lookAt(p.x + Math.cos(verso) * k, y + Math.sin(occhio.su), p.z + Math.sin(verso) * k);
    c.far = 2600;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    vista.dome.position.copy(c.position);
    vista.farM.position.copy(c.position).multiplyScalar(1 - vista.farK);
    const P = { x: p.x, y: p.y, z: p.z, h: verso, s: occhio.s, d: occhio.d };

    if (vista.boschi) {
      bosco(vista.boschi, occhio.s, GFX.q, true, c.position);
    }

    vista.omb?.prima(P, []);
    const eff = vista.eff && {
      v: 0,
      fuga: fuga.set(p.x + Math.cos(verso) * 240, y, p.z + Math.sin(verso) * 240),
      io: io.copy(scooter.root.position),
    };
    GFX.disegna(vista.scene, c, vista.eff, eff);
    vista.omb?.dopo();
  };

  addEventListener('message', ({ origin, source, data }) => {
    if (origin !== location.origin || source !== parent) {
      return;
    }

    if (data.tipo === 'pista') {
      // si disegna solo l'ultima richiesta, se ne arriva un'altra mentre si caricano i modelli
      const questa = (richiesta = data.pista);
      modelli
        .then(() => {
          if (questa === richiesta) {
            apri(questa);
            limita();
            dici({ tipo: 'fatta' });
          }
        })
        .catch(errore => {
          console.error(errore);
          dici({ tipo: 'errore', testo: errore.message });
        });
    } else if (data.tipo === 'vai') {
      Object.assign(occhio, data.occhio);
      limita();
    }
  });

  let presa = null;
  cv.addEventListener('pointerdown', e => {
    presa = [e.clientX, e.clientY];
    cv.setPointerCapture(e.pointerId);
    focus();
  });
  cv.addEventListener('pointermove', e => {
    if (presa) {
      occhio.giro -= (e.clientX - presa[0]) * 0.004;
      occhio.su += (e.clientY - presa[1]) * 0.004;
      presa = [e.clientX, e.clientY];
      limita();
    }
  });
  addEventListener('pointerup', () => (presa = null));
  cv.addEventListener(
    'wheel',
    e => {
      occhio.s -= e.deltaY * 0.06;
      limita();
      dici({ tipo: 'occhio', s: occhio.s });
    },
    { passive: true },
  );
  addEventListener('keydown', e => tasti.add(e.code));
  addEventListener('keyup', e => tasti.delete(e.code));
  addEventListener('blur', () => tasti.clear());

  let prima = performance.now();
  const ciclo = ora => {
    const dt = Math.min(0.1, (ora - prima) / 1000);
    prima = ora;

    if (vista) {
      muovi(dt);
      disegna();
    }

    requestAnimationFrame(ciclo);
  };
  requestAnimationFrame(ciclo);
  attesa.hidden = true;
  dici({ tipo: 'pronta' });
}
