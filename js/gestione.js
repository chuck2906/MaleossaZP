// Solo per chi gestisce il gioco: trova gli account con un'email che non esiste e ne toglie i dati.
// Le email si vedono solo nella console di Firebase: da lì si copia l'elenco e lo si incolla qui.
// Resta su questo dispositivo; al servizio DNS va solo il dominio, mai l'indirizzo intero.
// L'account in sé si elimina dalla console: dal gioco non è possibile.
const Gestione = {
  DNS: 'https://dns.google/resolve',
  testo: '',
  voci: null,
  conferma: '',
  occupato: false,

  // email e codice utente, dall'elenco copiato dalla console
  leggi(testo) {
    const voci = [];

    for (const [pezzo] of testo.matchAll(/[^\s@,;<>"]+@[^\s@,;<>"]+|\b[A-Za-z0-9]{28}\b/g)) {
      if (pezzo.includes('@')) {
        voci.push({ email: pezzo.toLowerCase(), u: '' });
      } else if (voci.length && !voci.at(-1).u) {
        voci.at(-1).u = pezzo;
      }
    }

    return voci;
  },

  async dns(dominio, tipo) {
    const risposta = await fetch(`${this.DNS}?name=${encodeURIComponent(dominio)}&type=${tipo}`, {
      signal: AbortSignal.timeout?.(8000),
    });

    if (!risposta.ok) {
      throw new Error('DNS');
    }

    return risposta.json();
  },

  // no: il dominio non esiste o non riceve posta. si: esiste. boh: non si è potuto controllare
  async esiste(dominio) {
    try {
      const posta = await this.dns(dominio, 'MX');

      if (posta.Status === 3) {
        return 'no';
      }

      // MX "0 ." vuol dire che non riceve posta
      if ((posta.Answer || []).some(voce => voce.type === 15 && !/^\d+ \.?$/.test(voce.data))) {
        return 'si';
      }

      return posta.Status === 0 ? 'no' : 'boh';
    } catch (e) {
      return 'boh';
    }
  },

  async controlla(testo) {
    const tutte = this.leggi(testo);
    const sospette = tutte.filter(voce => !Email.accettata(voce.email));
    const domini = [...new Set(sospette.map(voce => Email.dominio(voce.email)))];
    const esiti = new Map();

    while (domini.length) {
      await Promise.all(domini.splice(0, 6).map(async d => esiti.set(d, await this.esiste(d))));
    }

    const ordine = { no: 0, boh: 1, si: 2 };
    this.quante = tutte.length;
    this.voci = sospette
      .map(voce => ({
        ...voce,
        esito: esiti.get(Email.dominio(voce.email)),
        simile: Email.simile(Email.dominio(voce.email)),
      }))
      .sort((a, b) => ordine[a.esito] - ordine[b.esito]);
  },

  // nickname, progressi, presenza e tempi di quel giocatore
  async elimina(u) {
    const permesso = await Conto.permesso();
    const { RADICE } = Classifica;
    const suo = await Conto.documento('utenti/' + u, permesso);
    const nomi = ['utenti/' + u, 'salvataggi/' + u, 'online/' + u, 'inviti/' + u];

    if (suo) {
      nomi.push('nick/' + suo.n.toLowerCase());
    }

    for (const percorso of RETTI) {
      for (const distanza of percorso.dist) {
        for (const modello of ['', ...Object.keys(MODELLI)]) {
          nomi.push(`classifica/${Classifica.nome(percorso.id, distanza, modello)}/tempi/${u}`);
        }
      }
    }

    await Classifica.chiedi(
      `${RADICE}:commit`,
      { writes: nomi.map(nome => ({ delete: `${RADICE}/${nome}` })) },
      permesso,
    );
    Classifica.tabelle.clear();
    return suo?.n || '';
  },

  riga(voce, i) {
    const perche = {
      no: 'Il dominio non esiste o non riceve posta',
      boh: 'Non sono riuscito a controllare il dominio',
      si: 'Il dominio esiste, ma non è fra quelli accettati',
    }[voce.esito];
    const fatto = voce.fatto != null;
    return (
      `<li><span>${esc(voce.email)}<small>${perche}` +
      (voce.simile ? `. Forse è un errore: @${esc(voce.simile)}` : '') +
      (fatto
        ? `. <b>Dati cancellati${voce.fatto ? ' (' + esc(voce.fatto) + ')' : ''}: ora eliminalo ` +
          `dalla console</b>`
        : '') +
      `</small></span>` +
      (fatto || !voce.u || voce.u === Capo.ACCOUNT
        ? ''
        : pulsante(
            'gelimina',
            this.conferma === voce.u ? 'Conferma: cancella tutto' : 'Cancella i dati',
            '',
            i,
          )) +
      `</li>`
    );
  },
};

Object.assign(UI, {
  gestione() {
    const testata = `<section class="panel">${intestazione('Controllo account')}<div class="scroller">`;

    if (!Capo.suo()) {
      return testata + '<p>Solo per chi gestisce il gioco.</p></div></section>';
    }

    const { voci } = Gestione;
    return (
      testata +
      `<p>Nella console di Firebase apri Authentication, Utenti. Seleziona tutta la tabella, copia ` +
      `e incolla qui.</p><textarea id="gtesto" rows="5" aria-label="Elenco copiato dalla console" ` +
      `spellcheck="false">${esc(Gestione.testo)}</textarea>` +
      `<div class="row">${pulsante('gcontrolla', Gestione.occupato ? 'Un attimo…' : 'Controlla', 'main')}</div>` +
      (voci
        ? `<h3>${voci.length} da guardare su ${Gestione.quante}</h3>` +
          (voci.length
            ? `<ul class="parts">${voci.map((voce, i) => Gestione.riga(voce, i)).join('')}</ul>` +
              `<p>“Cancella i dati” toglie nickname, progressi online e tempi in classifica: non si ` +
              `torna indietro. Fallo prima di eliminare l’account dalla console.</p>`
            : '<p>Tutte le email sono di fornitori accettati.</p>')
        : '') +
      `<p class="fine">L’elenco resta su questo dispositivo e sparisce chiudendo il gioco. Per ` +
      `sapere se un dominio esiste si chiede al DNS di Google solo il dominio, mai l’indirizzo.` +
      `</p></div></section>`
    );
  },
});

Object.assign(AZIONI, {
  async gcontrolla() {
    if (Gestione.occupato || !Capo.suo()) {
      return;
    }

    Gestione.testo = document.getElementById('gtesto').value;
    Gestione.occupato = true;
    Gestione.conferma = '';
    UI.ridisegna();
    await Gestione.controlla(Gestione.testo);
    Gestione.occupato = false;

    if (UI.pagina === 'gestione') {
      UI.ridisegna();
    }
  },

  async gelimina(i) {
    const voce = Gestione.voci[+i];

    if (Gestione.occupato || !voce?.u || !Capo.suo() || voce.u === Capo.ACCOUNT) {
      return;
    }

    if (Gestione.conferma !== voce.u) {
      Gestione.conferma = voce.u;
      UI.ridisegna();
      return;
    }

    Gestione.conferma = '';
    Gestione.occupato = true;

    try {
      voce.fatto = await Gestione.elimina(voce.u);
    } catch (e) {
      UI.toast('Non riesco a cancellare: controlla che le regole di Firebase siano aggiornate');
    }

    Gestione.occupato = false;
    UI.ridisegna();
  },
});
