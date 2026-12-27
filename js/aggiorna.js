// Online corre solo chi ha la stessa versione: una pagina rimasta aperta da giorni si ricarica da
// sola quando ne è uscita una nuova, senza toccare il salvataggio.
// Succede all'apertura, tornando sul gioco e, per chi ci resta, con un controllo ogni 5 minuti: basta
// pubblicare con un numero di versione più alto
// L'indirizzo con ?v= evita la copia vecchia tenuta dal browser, poi viene ripulito
const Aggiorna = {
  // versione che ha chiesto l'ultima ricarica: se la pagina è ancora vecchia non si insiste
  chiesta: 0,
  uscita: 0,
  // chi resta sul gioco: ogni quanto si guarda se è uscita una versione, e quella trovata. Finché è
  // occupato aspetta, poi si aggiorna appena si libera
  OGNI: 3e5,
  ATTESA: 3000,
  guardato: 0,
  pronta: 0,
  dal: 0,

  pulisci() {
    const v = /^\?v=(\d+)$/.exec(location.search);

    if (v) {
      this.chiesta = +v[1];
      history.replaceState(null, '', location.pathname + location.hash);
    }
  },

  // mai durante una gara, mentre se ne carica una o dentro una stanza
  occupato: () => !!(gara || UI.inArrivo || Net.collegamento),

  // chi sta scrivendo (nickname, chat, codice) non perde il testo
  scrive: () =>
    [...document.querySelectorAll('input, textarea')].some(
      campo =>
        !/^(range|checkbox|radio|file|button)$/.test(campo.type) &&
        campo.offsetParent &&
        (campo === document.activeElement || campo.value !== campo.defaultValue),
    ),

  vai(versione, dove = location.hash) {
    location.replace(location.pathname + '?v=' + versione + dove);
  },

  // l'ultima versione pubblicata, 0 se non si sa
  async leggi() {
    this.guardato = Date.now();
    const risposta = await fetch('index.html?t=' + Date.now(), {
      cache: 'no-store',
      signal: AbortSignal.timeout?.(5000),
    });
    return +(/gioco\.js\?v=(\d+)/.exec(await risposta.text()) || [])[1] || 0;
  },

  async passo() {
    if (document.hidden) {
      return;
    }

    if (!this.pronta && Date.now() - this.guardato > this.OGNI) {
      const online = await this.leggi().catch(() => 0);

      // la ricarica può aver ridato la copia vecchia: si riprova quando è scaduta
      if (online > VERSIONE_GIOCO && (this.chiesta !== online || performance.now() > 9e5)) {
        this.pronta = online;
      }
    }

    if (!this.pronta || this.occupato() || this.scrive()) {
      this.dal = 0;
    } else if (!this.dal) {
      this.dal = Date.now();
      UI.toast('È uscita una nuova versione: il gioco si riavvia');
    } else if (Date.now() - this.dal >= this.ATTESA) {
      salva();
      this.vai(this.pronta);
    }
  },

  // vero se sta ricaricando
  async controlla(dove = location.hash) {
    if (!WEB || this.occupato()) {
      return false;
    }

    try {
      const online = await this.leggi();

      if (!(online > VERSIONE_GIOCO) || this.chiesta === online || this.occupato()) {
        return false;
      }

      this.vai(online, dove);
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

    if (WEB) {
      setInterval(() => this.passo(), 1000);
    }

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
