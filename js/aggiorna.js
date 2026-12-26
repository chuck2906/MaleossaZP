// Online corre solo chi ha la stessa versione: una pagina rimasta aperta da giorni si ricarica da
// sola quando ne è uscita una nuova, senza toccare il salvataggio.
// L'indirizzo con ?v= evita la copia vecchia tenuta dal browser, poi viene ripulito
const Aggiorna = {
  // versione che ha chiesto l'ultima ricarica: se la pagina è ancora vecchia non si insiste
  chiesta: 0,
  uscita: 0,

  pulisci() {
    const v = /^\?v=(\d+)$/.exec(location.search);

    if (v) {
      this.chiesta = +v[1];
      history.replaceState(null, '', location.pathname + location.hash);
    }
  },

  // mai durante una gara, mentre se ne carica una o dentro una stanza
  occupato: () => !!(gara || UI.inArrivo || Net.collegamento),

  // vero se sta ricaricando
  async controlla(dove = location.hash) {
    if (!WEB || this.occupato()) {
      return false;
    }

    try {
      const risposta = await fetch('index.html?t=' + Date.now(), {
        cache: 'no-store',
        signal: AbortSignal.timeout?.(5000),
      });
      const online = +(/gioco\.js\?v=(\d+)/.exec(await risposta.text()) || [])[1] || 0;

      if (!(online > VERSIONE_GIOCO) || this.chiesta === online || this.occupato()) {
        return false;
      }

      location.replace(location.pathname + '?v=' + online + dove);
      return true;
    } catch (e) {
      return false;
    }
  },

  avvia() {
    if (this.chiesta === VERSIONE_GIOCO) {
      UI.toast('Gioco aggiornato');
    }

    this.controlla();

    // chi torna sul gioco dopo almeno mezzo minuto
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.uscita = Date.now();
      } else if (this.uscita && Date.now() - this.uscita > 3e4) {
        this.controlla();
      }
    });
  },
};

Aggiorna.pulisci();
