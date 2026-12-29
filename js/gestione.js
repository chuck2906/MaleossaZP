// Pannello di chi gestisce il gioco: blocca giocatori, toglie tempi e messaggi, regala soldi, scrive
// un avviso a tutti. La pagina la vede solo il suo account, ma la protezione vera è in
// strumenti/firestore.rules: gestore() lascia scrivere solo a lui.
//
// Controllo account: trova gli account con un'email che non esiste e ne toglie i dati.
// Le email si vedono solo nella console di Firebase: da lì si copia l'elenco e lo si incolla qui.
// Resta su questo dispositivo; al servizio DNS va solo il dominio, mai l'indirizzo intero.
// L'account in sé si elimina dalla console: dal gioco non è possibile.
const Gestione = {
  DNS: 'https://dns.google/resolve',
  testo: '',
  voci: null,
  conferma: '',
  occupato: false,
  scelto: null, // giocatore cercato: {n, u}
  segnalazioni: [],
  messaggio: '',
  REGALO: 50000, // il più che si può regalare in una volta, come nelle regole
  AVVISO: 240,

  // una cosa alla volta; dice com'è andata
  async fai(lavoro) {
    if (this.occupato || !Capo.suo()) {
      return;
    }

    this.occupato = true;
    this.conferma = '';
    this.dici('Un attimo…');

    try {
      this.messaggio = (await lavoro()) || '';
    } catch (e) {
      this.messaggio =
        e.message === 'PERMISSION_DENIED'
          ? 'Firebase ha rifiutato: controlla che le regole siano aggiornate.'
          : Conto.spiega(e);
    }

    this.occupato = false;

    if (['gestione', 'amici'].includes(UI.pagina)) {
      UI.ridisegna();
    } else if (this.messaggio) {
      UI.toast(this.messaggio);
    }
  },

  // bloccati e giocatori online arrivano poco dopo la pagina
  async apri() {
    if (Capo.suo()) {
      await Promise.all([
        Classifica.leggiBloccati().catch(() => {}),
        Sfide.leggiElenco(),
        this.leggiSegnalazioni().catch(() => {}),
      ]);

      if (UI.pagina === 'gestione' && !gara && !this.occupato && !Aggiorna.scrive()) {
        UI.ridisegna();
      }
    }
  },

  // messaggi della Piazza segnalati dai giocatori, dal più recente
  async leggiSegnalazioni() {
    const voci = await Classifica.chiedi(
      `${Classifica.RADICE}:runQuery`,
      {
        structuredQuery: {
          from: [{ collectionId: 'segnalazioni' }],
          orderBy: [{ field: { fieldPath: 'q' }, direction: 'DESCENDING' }],
          limit: 50,
        },
      },
      await Conto.permesso(),
    );
    this.segnalazioni = voci
      .filter(voce => voce.document)
      .map(({ document: { name, fields } }) => ({
        id: name.split('/').pop(),
        n: fields.n.stringValue,
        t: fields.t.stringValue,
        q: Date.parse(fields.q.timestampValue),
      }));
  },

  // più persone possono segnalare lo stesso messaggio: si mostra una volta sola
  elencoSegnalazioni() {
    const uniche = new Map();

    for (const voce of this.segnalazioni) {
      const chiave = voce.n + '|' + voce.t;
      const gruppo = uniche.get(chiave) || { ...voce, ids: [] };
      gruppo.ids.push(voce.id);
      uniche.set(chiave, gruppo);
    }

    return [...uniche.values()];
  },

  dici(testo) {
    const p = document.getElementById('gmsg');

    if (p) {
      p.textContent = testo;
    }
  },

  // la prima volta chiede conferma, la seconda è vero
  sicuro(cosa) {
    if (this.conferma === cosa) {
      return true;
    }

    this.conferma = cosa;
    UI.ridisegna();
    return false;
  },

  async cerca(nick) {
    this.scelto = null;

    if (!Conto.valido(nick)) {
      return 'Scrivi un nickname intero.';
    }

    const voce = await Conto.documento('nick/' + nick.toLowerCase());

    if (!voce) {
      return 'Nessun giocatore si chiama così.';
    }

    this.scelto = { n: voce.n, u: voce.u };
    return '';
  },

  // l'elenco si rilegge sempre prima di cambiarlo: così non si perde chi è stato aggiunto altrove
  async blocca(n, si) {
    await Classifica.leggiBloccati().catch(e => {
      if (e.message !== 'NOT_FOUND') {
        throw e;
      }
    });
    const nomi = new Set(Classifica.bloccati);
    nomi[si ? 'add' : 'delete'](n.toLowerCase());
    await Sfide.commit([
      {
        update: {
          name: Sfide.documento('gestione', 'bloccati'),
          fields: {
            nomi: { arrayValue: { values: [...nomi].map(stringValue => ({ stringValue })) } },
          },
        },
      },
    ]);
    Classifica.bloccati = nomi;
    return si
      ? `${n} è bloccato: niente classifica, Piazza e sfide.`
      : `${n} è di nuovo libero di giocare con tutti.`;
  },

  async regala(u, n, soldi) {
    if (!(soldi >= 1 && soldi <= this.REGALO)) {
      return `Scrivi una cifra da 1 a ${this.REGALO} euro.`;
    }

    // se non ha ancora ritirato il regalo di prima, si sommano
    const prima = await Conto.documento('doni/' + u, await Conto.permesso());
    const tutto = Math.min(this.REGALO, soldi + (prima?.e || 0));
    await Sfide.commit([
      {
        update: {
          name: Sfide.documento('doni', u),
          fields: { e: { integerValue: String(tutto) }, k: { stringValue: casuale16() } },
        },
        updateTransforms: [{ fieldPath: 'q', setToServerValue: 'REQUEST_TIME' }],
      },
    ]);
    return `${n} troverà ${euro(tutto)} in cassa la prossima volta che apre il gioco.`;
  },

  async avvisa(testo) {
    testo = testo.replace(/\s+/g, ' ').trim().slice(0, this.AVVISO);
    const nome = Sfide.documento('gestione', 'avviso');
    await Sfide.commit([testo ? Sfide.conData(nome, { t: testo }) : { delete: nome }]);
    Avviso.voce = testo ? { t: testo, q: String(Date.now()) } : null;
    return testo
      ? 'Avviso messo: lo vede chi apre il gioco da adesso.'
      : 'Avviso tolto: non lo vede più nessuno.';
  },

  async cancella(nomi) {
    await Sfide.commit(nomi.map(nome => ({ delete: `${Classifica.RADICE}/${nome}` })));
    Classifica.tabelle.clear();
  },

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
    const suo = await Conto.documento('utenti/' + u, await Conto.permesso());
    await Classifica.cancellaTempi(u, await Conto.permesso());
    await this.cancella([
      ...['utenti', 'salvataggi', 'online', 'inviti', 'doni'].map(raccolta => raccolta + '/' + u),
      ...(suo ? ['nick/' + suo.n.toLowerCase()] : []),
    ]);
    await this.cancella(['richieste/' + u, 'amici/' + u]).catch(() => {});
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

// Avviso di chi gestisce il gioco, nella pagina iniziale finché non si tocca "Ho letto". E i soldi che
// ha regalato: si ritirano una volta sola, anche se la cancellazione non riesce subito (doni)
const Avviso = {
  voce: null,

  async avvia() {
    if (!WEB) {
      return;
    }

    const { fields } = await Classifica.chiedi(`${Classifica.RADICE}/gestione/avviso`);
    this.voce = { t: fields.t.stringValue, q: fields.q.timestampValue };

    if (UI.pagina === 'home' && !gara) {
      UI.ridisegna();
    }
  },

  daLeggere: () => !!Avviso.voce && salvataggio.opt.avv !== Avviso.voce.q,

  riquadro: () =>
    Avviso.daLeggere()
      ? `<div class="dono"><p>${esc(String(Avviso.voce.t).slice(0, Gestione.AVVISO))}</p>` +
        `${pulsante('avvletto', 'Ho letto')}</div>`
      : '',

  // solo a progressi allineati: altrimenti quelli online li sostituirebbero e il regalo si perde
  async ritira() {
    if (!Conto.nick || fermaSalva || Nuvola.scelta || Nuvola.errore) {
      return;
    }

    const chi = Conto.nick;
    const { name, fields, updateTime } = await Classifica.chiedi(
      `${Classifica.RADICE}/doni/${Conto.dati.u}`,
      null,
      await Conto.permesso(),
    );
    const { e, k } = Classifica.daCampi({ e: fields.e, k: fields.k });

    if (Conto.nick !== chi || fermaSalva) {
      return;
    }

    if (!(salvataggio.doni || []).includes(k) && e > 0) {
      const soldi = Math.min(Gestione.REGALO, Math.round(e));
      salvataggio.doni = [...(salvataggio.doni || []), k].slice(-20);
      salvataggio.money += soldi;
      salva();
      UI.toast(`Regalo di chi gestisce il gioco: +${euro(soldi)} in cassa!`);

      if (UI.pagina === 'home' && !gara) {
        UI.ridisegna();
      }
    }

    // se intanto ne è arrivato un altro resta lì per la prossima volta
    await Sfide.commit([{ delete: name, currentDocument: { updateTime } }]);
  },
};

Object.assign(UI, {
  gestione() {
    const testata = `<section class="panel">${intestazione('Gestione')}<div class="scroller">`;

    if (!Capo.suo()) {
      return testata + '<p>Solo per chi gestisce il gioco.</p></div></section>';
    }

    const { scelto, conferma } = Gestione;
    const messaggio = `<p id="gmsg" role="status">${esc(Gestione.messaggio)}</p>`;
    Gestione.messaggio = '';
    const bloccati = [...Classifica.bloccati].sort();
    const fermo = scelto && Classifica.bloccati.has(scelto.n.toLowerCase());
    const presenti = (Sfide.presenti || []).filter(voce => voce.n !== scelto?.n);
    const io = scelto?.u === Conto.dati.u;
    return (
      testata +
      messaggio +
      `<div class="row">` +
      pulsante(
        'go',
        Amici.richieste.length
          ? `Chi può giocare: ${Amici.richieste.length} in attesa`
          : 'Chi può giocare',
        'main',
        'amici',
      ) +
      `</div><h3>Segnalazioni</h3>` +
      (Gestione.segnalazioni.length
        ? `<ul class="parts">` +
          Gestione.elencoSegnalazioni()
            .map(
              ({ n, t, q, ids }) =>
                `<li><span><b>${esc(n)}</b>: ${esc(t)}<small>` +
                `${new Date(q).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}` +
                `${ids.length > 1 ? `, segnalato da ${ids.length}` : ''}</small></span>` +
                (Classifica.bloccati.has(n.toLowerCase())
                  ? ''
                  : pulsante('gblocca', 'Blocca', '', n)) +
                pulsante('gfatta', 'Archivia', '', ids.join(' ')) +
                `</li>`,
            )
            .join('') +
          `</ul>`
        : '<p>Nessuna.</p>') +
      `<h3>Giocatore</h3><div class="cols"><label>Nickname<input id="gnick" type="text" ` +
      `maxlength="16" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" ` +
      `value="${esc(scelto?.n || Gestione.cercato || '')}"></label></div>` +
      `<div class="row">${pulsante('gcerca', 'Cerca', 'main')}</div>` +
      (presenti.length
        ? `<p class="fine">Online adesso: ` +
          presenti
            .map(
              ({ n }) =>
                `<button class="link" data-a="gcerca" data-v="${esc(n)}">${esc(n)}</button>`,
            )
            .join(' ') +
          `</p>`
        : '') +
      (scelto
        ? `<h2 class="nome">${esc(scelto.n)}</h2><p>${fermo ? 'Bloccato.' : 'In regola.'}` +
          `${io ? ' Sei tu.' : ''}</p><div class="cols"><label>Soldi da regalare<input ` +
          `id="gsoldi" type="number" inputmode="numeric" min="1" max="${Gestione.REGALO}" value="1000">` +
          `</label></div><div class="row">${pulsante('gregala', 'Regala')}` +
          (io
            ? ''
            : (fermo
                ? pulsante('gsblocca', 'Sblocca', '', scelto.n)
                : pulsante('gblocca', 'Blocca', '', scelto.n)) +
              pulsante(
                'gtempi',
                conferma === 'tempi' ? 'Conferma: togli i suoi tempi' : 'Togli i suoi tempi',
              ) +
              pulsante(
                'gvia',
                conferma === 'via' ? 'Conferma: cancella tutto' : 'Cancella i suoi dati',
              )) +
          `</div><p class="fine">Chi è bloccato non compare più in classifica, in Piazza e fra i ` +
          `giocatori online. “Cancella i suoi dati” toglie nickname, progressi online e tempi: non ` +
          `si torna indietro.</p>`
        : '') +
      `<h3>Bloccati</h3>` +
      (bloccati.length
        ? `<ul class="parts">${bloccati
            .map(n => `<li><span>${esc(n)}</span>${pulsante('gsblocca', 'Sblocca', '', n)}</li>`)
            .join('')}</ul>`
        : '<p>Nessuno.</p>') +
      `<h3>Avviso a tutti</h3><textarea id="gavviso" rows="3" maxlength="${Gestione.AVVISO}" ` +
      `aria-label="Avviso a tutti">${esc(Avviso.voce?.t || '')}</textarea><div class="row">` +
      `${pulsante('gavvisa', 'Metti l’avviso', 'main')}` +
      `${Avviso.voce ? pulsante('gavvisavia', 'Togli l’avviso') : ''}</div>` +
      `<p class="fine">Compare nella pagina iniziale, finché ognuno non tocca “Ho letto”.</p>` +
      (Capo.chiave
        ? `<h3>Imbattibile</h3>` +
          scelte(
            'capo',
            [
              [1, 'Acceso'],
              [0, 'Spento'],
            ],
            salvataggio.opt.capo === 0 ? 0 : 1,
          ) +
          `<p class="fine">Vinci tutte le gare contro qualcuno. In stanza gli altri lo leggono ` +
          `accanto al tuo nome. Contro il tempo non cambia niente. Vale dalla prossima stanza.</p>`
        : '') +
      `<h3>Email inesistenti</h3><div class="row">` +
      `${pulsante('go', 'Controllo account', '', 'controllo')}</div>` +
      `<p class="fine">I tempi si tolgono uno alla volta da Migliori tempi; i messaggi si ` +
      `cancellano in Piazza, toccando il nome.</p></div></section>`
    );
  },

  controllo() {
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
  gcerca(nick) {
    Gestione.cercato = nick || document.getElementById('gnick').value.trim();
    return Gestione.fai(() => Gestione.cerca(Gestione.cercato));
  },

  gregala() {
    const { u, n } = Gestione.scelto;
    const soldi = Math.round(+document.getElementById('gsoldi').value);
    return Gestione.fai(() => Gestione.regala(u, n, soldi));
  },

  gblocca: n => Gestione.fai(() => Gestione.blocca(n, true)),
  gsblocca: n => Gestione.fai(() => Gestione.blocca(n, false)),

  gfatta: ids =>
    Gestione.fai(async () => {
      const via = ids.split(' ');
      await Gestione.cancella(via.map(id => 'segnalazioni/' + id));
      Gestione.segnalazioni = Gestione.segnalazioni.filter(voce => !via.includes(voce.id));
      return 'Segnalazione archiviata.';
    }),

  gtempi() {
    const { u, n } = Gestione.scelto;

    if (Gestione.sicuro('tempi')) {
      return Gestione.fai(async () => {
        await Classifica.cancellaTempi(u, await Conto.permesso());
        Classifica.tabelle.clear();
        return `Tolti dalla classifica i tempi di ${n}.`;
      });
    }
  },

  gvia() {
    const { u, n } = Gestione.scelto;

    if (u !== Capo.ACCOUNT && Gestione.sicuro('via')) {
      return Gestione.fai(async () => {
        await Gestione.elimina(u);
        Gestione.scelto = null;
        return `Cancellati i dati di ${n}. L’account si elimina dalla console di Firebase.`;
      });
    }
  },

  gavvisa: () => {
    const testo = document.getElementById('gavviso').value;
    return testo.trim() && Gestione.fai(() => Gestione.avvisa(testo));
  },
  gavvisavia: () => Gestione.fai(() => Gestione.avvisa('')),

  // in Piazza
  gmessaggio: posto =>
    Gestione.fai(async () => {
      await Gestione.cancella(['piazza/' + posto]);
      Piazza.messaggi = Piazza.messaggi.filter(voce => voce.posto !== posto);
      Piazza.mostra();
      return 'Messaggio cancellato.';
    }),
  gzittisci: n =>
    Gestione.fai(async () => {
      const esito = await Gestione.blocca(n, true);
      Piazza.mostra();
      return esito;
    }),

  avvletto() {
    salvataggio.opt.avv = Avviso.voce.q;
    salva();
    UI.ridisegna();
  },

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

    if (UI.pagina === 'controllo') {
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
