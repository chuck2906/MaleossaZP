// Avvio e ciclo principale.
{
  const cv = document.getElementById('view');

  const boot = () => {
    Snd.vol = salvataggio.opt.vol;
    GFX.init(cv);
    garage = new Garage();
    // la foto dell'asfalto e i modelli della strada arrivano mentre si guarda il menu
    Foto.prendi(strada(UI.scelteGara.strada).asfalto);
    Modelli.tutti(['Pilota', ...Modelli.dellaStrada(UI.scelteGara.strada)]).catch(() => {});
    Input.init();
    const dono = regalo();

    // chi non ha mai corso comincia dalla gara più corta
    if (!salvataggio.sfide && !Object.keys(salvataggio.tempi || {}).length) {
      UI.scelteGara.distanza = 150;
    }

    {
      const h = WEB && /^#([a-z]{4})$/i.exec(location.hash);

      if (h) {
        UI.codiceInvito = h[1].toUpperCase();
      }

      Porta.entra();
    }

    document.getElementById('load').hidden = true;

    {
      const a = document.getElementById('avviso');
      document.getElementById('avvisot').textContent = avvisoSalvataggio();

      {
        if (dono) {
          const p = document.createElement('p');
          p.className = 'dono';
          p.textContent = 'Regalo per tutti i piloti: +' + euro(dono) + ' in cassa!';
          document.getElementById('avvisot').before(p);
        }
      }

      const registra = a.querySelector('[data-a=registra]');

      if (Conto.nick) {
        document.getElementById('avvisoh').textContent = 'Ciao ' + Conto.nick;
      } else if (Conto.attivo) {
        registra.hidden = false;
        a.querySelector('[data-a=capito]').className = '';
        a.querySelector('[data-a=capito]').textContent = 'Dopo';
      }

      // non si ripete quando la pagina si riapre con i progressi salvati online
      a.hidden = (!!Conto.dati.preso && !dono) || !Porta.aperta();

      if (!a.hidden) {
        a.querySelector('button:not([hidden])').focus();
      }
    }

    Nuvola.avvia();
    Capo.avvia();
    Aggiorna.avvia();
    Porta.avviaDopo();

    if (ripreso) {
      UI.toast('Salvataggio modificato a mano: ho ripreso l’ultima copia buona');
    }

    let last = performance.now();

    const loop = now => {
      // prima di tutto il resto: un errore in un fotogramma non deve fermare il gioco
      requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      GFX.passo(dt);
      const j = performance.now();

      if (gara) {
        gara.frame(dt);

        if (gara && gara.net) {
          Net.invia(gara, now);
        }
      } else {
        // chi è fermo all'ingresso non vede il garage
        if (Porta.aperta()) {
          garage.frame(dt);
        }
      }

      GFX.js = (GFX.js || 0) * 0.95 + (performance.now() - j) * 0.05;
    };

    requestAnimationFrame(loop);
    let px = null;
    cv.addEventListener('pointerdown', e => {
      if (!gara) {
        px = [e.clientX, e.clientY];
      }
    });
    addEventListener('pointermove', e => {
      if (!px) {
        return;
      }

      garage.a += (e.clientX - px[0]) * 0.008;
      garage.y = clamp(garage.y + (e.clientY - px[1]) * 0.006, 0.25, 2.6);
      px = [e.clientX, e.clientY];
      garage.auto = false;
    });
    addEventListener('pointerup', () => (px = null));
    cv.addEventListener(
      'wheel',
      e => {
        if (!gara) {
          garage.dist = clamp(garage.dist + e.deltaY * 0.002, 2.2, 5);
        }
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && gara && !gara.paused && !gara.net) {
        UI.pause();
      }
    });

    if (isTouch) {
      document.body.classList.add('touch');
    }
  };

  if (!window.THREE) {
    document.getElementById('loadt').textContent =
      'Non riesco a caricare la grafica 3D. Controlla la connessione e ricarica.';
  } else {
    const caratteri = Promise.race([
      document.fonts.load('italic 800 40px "Saira Extra Condensed"'),
      new Promise(r => setTimeout(r, 2500)),
    ]).catch(() => {});

    const modelli = Modelli.tutti([
      Modelli.di(salvataggio.mount.m),
      'Accessori',
      'Scarichi',
      'Garage',
    ]);

    Conto.avvia();
    Promise.all([modelli, caratteri, Porta.avvia()]).then(
      () => {
        try {
          boot();
        } catch (e) {
          console.error(e);
          document.getElementById('load').hidden = false;
          document.getElementById('loadt').textContent =
            'Il 3D non si avvia su questo dispositivo: serve un browser con WebGL attivo.';
        }
      },
      e => {
        console.error(e);
        document.getElementById('loadt').textContent =
          'Non riesco a caricare lo scooter. Controlla la connessione e ricarica.';
      },
    );
  }
}
