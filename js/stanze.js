// Indirizzo delle stanze. A gioco aperto basta il codice di quattro lettere, come sempre. A gioco
// chiuso l'indirizzo vero è lungo e a caso, e sta in stanze/{codice} su Firestore: lo legge solo chi è
// ammesso, quindi provare i codici a caso, o entrare senza account, non porta da nessuna parte.
const Stanze = {
  mia: '', // codice della stanza aperta da questo dispositivo

  async indirizzo(codice, apre) {
    if (!WEB) {
      return 'zip-' + codice;
    }

    // potrebbe essere stato chiuso, o lui escluso, dall'ultimo controllo
    await Porta.controlla();

    if (!Porta.aperta()) {
      throw P2P.err('Gioco privato: non hai più l’accesso.');
    }

    if (!Porta.chiusa) {
      return 'zip-' + codice;
    }

    const nome = Sfide.documento('stanze', codice);

    if (apre) {
      const i = casuale16() + casuale16();

      try {
        await Sfide.commit([Sfide.conData(nome, { i, u: Conto.dati.u })]);
      } catch (e) {
        throw P2P.err(
          e.message === 'PERMISSION_DENIED'
            ? 'Codice già usato: crea un’altra stanza.'
            : 'Non riesco a creare la stanza. Controlla internet e riprova.',
        );
      }

      this.mia = codice;
      return 'zip-' + i;
    }

    const stanza = await Conto.documento('stanze/' + codice, await Conto.permesso()).catch(() => {
      throw P2P.err('Non riesco a cercare la stanza. Controlla internet e riprova.');
    });

    if (!stanza) {
      throw P2P.err('Nessuna stanza con questo codice. Controlla il codice con chi l’ha creata.');
    }

    return 'zip-' + stanza.i;
  },

  lascia() {
    if (this.mia) {
      const nome = Sfide.documento('stanze', this.mia);
      this.mia = '';
      Sfide.commit([{ delete: nome }], { keepalive: true }).catch(() => {});
    }
  },
};
