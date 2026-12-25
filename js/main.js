// Avvio e ciclo principale.
{
  const cv = document.getElementById('view');

  const boot = () => {
    Snd.vol = S.opt.vol;
    GFX.init(cv);
    garage = new Garage();
    Input.init();
    const dono = regalo();

    {
      const h = WEB && /^#([a-z]{4})$/i.exec(location.hash);

      if (h) {
        UI.inv = h[1].toUpperCase();
      }

      UI.go(h ? 'online' : 'home');
    }

    document.getElementById('load').hidden = true;

    {
      const a = document.getElementById('avviso');
      document.getElementById('avvisot').textContent = PERSO;

      {
        if (dono) {
          const p = document.createElement('p');
          p.className = 'dono';
          p.textContent = 'Regalo per tutti i piloti: +' + eur(dono) + ' in cassa!';
          document.getElementById('avvisot').before(p);
        }
      }

      a.hidden = false;
      a.querySelector('button').focus();
    }

    initCloud();
    Boss.riprendi(eraBoss).then(() => {
      if (ripreso) {
        UI.toast('Salvataggio modificato a mano: ho ripreso l’ultima copia buona');
      }
    });
    let last = performance.now();

    const loop = now => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      GFX.passo(dt);
      const j = performance.now();

      if (race) {
        race.frame(dt);

        if (race && race.net) {
          Net.send(race, now);
        }
      } else {
        garage.frame(dt);
      }

      GFX.js = (GFX.js || 0) * 0.95 + (performance.now() - j) * 0.05;
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    let px = null;
    cv.addEventListener('pointerdown', e => {
      if (!race) {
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
        if (!race) {
          garage.dist = clamp(garage.dist + e.deltaY * 0.002, 2.2, 5);
        }
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && race && !race.paused && !race.net) {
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
    Promise.race([
      document.fonts.load('italic 800 40px "Saira Extra Condensed"'),
      new Promise(r => setTimeout(r, 2500)),
    ])
      .catch(() => {})
      .then(() => {
        try {
          boot();
        } catch (e) {
          console.error(e);
          document.getElementById('load').hidden = false;
          document.getElementById('loadt').textContent =
            'Il 3D non si avvia su questo dispositivo: serve un browser con WebGL attivo.';
        }
      });
  }
}
