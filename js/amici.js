// Chi può giocare: pannello di chi gestisce il gioco. Richieste, ammessi, esclusi e, a parte, la
// cancellazione di tempi e messaggi degli esclusi, sempre dopo averne scaricato una copia.
// Escludere non elimina: nickname, garage e soldi restano e tornano se lo si riammette.
const Amici = {
  richieste: [], // {u, n, t, quando}
  utenti: null, // {u, n, dal} tutti i registrati
  schede: new Map(), // utente -> {s, n, da}
  attivita: null, // utente -> ultimo tempo arrivato in classifica
  roba: null, // tempi e messaggi degli esclusi, da cancellare
  copiata: false,
  cercato: '',

  async elenco(raccolta, limite, altro) {
    const voci = await Classifica.chiedi(
      `${Classifica.RADICE}:runQuery`,
      { structuredQuery: { from: [{ collectionId: raccolta }], limit: limite, ...altro } },
      await Conto.permesso(),
    );
    return voci.filter(voce => voce.document).map(voce => voce.document);
  },

  async leggiRichieste() {
    const voci = await this.elenco('richieste', 300);
    this.richieste = voci
      .map(({ name, fields }) => ({
        u: name.split('/').pop(),
        n: fields.n.stringValue,
        t: fields.t.stringValue,
        quando: Date.parse(fields.q.timestampValue),
      }))
      .sort((a, b) => a.quando - b.quando);
  },

  // quante richieste aspettano: si vede nel menu
  async conta() {
    if (!Capo.suo() || UI.pagina === 'amici') {
      return;
    }

    try {
      const prima = this.richieste.length;
      await this.leggiRichieste();

      if (this.richieste.length !== prima && UI.pagina === 'home' && !gara) {
        UI.ridisegna();
      }
    } catch (e) {}
  },

  async apri() {
    const [porta, schede, utenti] = await Promise.all([
      Conto.documento('gestione/porta'),
      this.elenco('amici', 1000),
      this.elenco('utenti', 1000),
      this.leggiRichieste(),
    ]);
    Porta.chiusa = porta?.c === 'si';
    this.schede = new Map(
      schede.map(({ name, fields }) => [
        name.split('/').pop(),
        { s: fields.s.stringValue, n: fields.n.stringValue, da: +fields.da?.integerValue || 0 },
      ]),
    );
    this.utenti = utenti
      .map(({ name, fields, createTime }) => ({
        u: name.split('/').pop(),
        n: fields.n.stringValue,
        dal: Date.parse(createTime),
      }))
      .filter(utente => utente.u !== Capo.ACCOUNT);

    // una volta sola per visita: è una lettura per ogni tempo in classifica
    if (!this.attivita) {
      await this.leggiAttivita().catch(() => {});
    }
  },

  // ogni tempo di ogni tabella, a pagine
  async tuttiITempi() {
    const tempi = [];
    let ultimo = '';

    for (;;) {
      const pagina = await this.elenco('tempi', 1000, {
        from: [{ collectionId: 'tempi', allDescendants: true }],
        orderBy: [{ field: { fieldPath: '__name__' } }],
        ...(ultimo && { startAt: { values: [{ referenceValue: ultimo }], before: false } }),
      });
      tempi.push(...pagina);

      if (pagina.length < 1000) {
        return tempi;
      }

      ultimo = pagina.at(-1).name;
    }
  },

  async leggiAttivita() {
    const ultima = new Map();

    for (const { name, fields } of await this.tuttiITempi()) {
      const u = name.split('/').pop();
      ultima.set(u, Math.max(ultima.get(u) || 0, Date.parse(fields.q.timestampValue)));
    }

    this.attivita = ultima;
  },

  // i registrati divisi per scheda, da chi si è visto per ultimo
  gruppi() {
    const chiedono = new Set(this.richieste.map(voce => voce.u));
    const visto = utente => this.attivita?.get(utente.u) || 0;
    const lista = (this.utenti || [])
      .filter(utente => !chiedono.has(utente.u))
      .sort((a, b) => visto(b) - visto(a) || b.dal - a.dal);
    // chi è stato rifiutato prima di avere un nickname non è fra i registrati
    const note = new Set((this.utenti || []).map(utente => utente.u));
    const senza = [...this.schede]
      .filter(([u, scheda]) => !note.has(u) && !chiedono.has(u) && scheda.s !== 'si')
      .map(([u, { n }]) => ({ u, n }));
    const con = si => lista.filter(utente => si(this.schede.get(utente.u)?.s));
    return {
      dentro: con(s => s === 'si'),
      fuori: [...con(s => s === 'no' || s === 'rif'), ...senza],
      nuovi: con(s => !s),
    };
  },

  trova: u =>
    [...Amici.richieste, ...Object.values(Amici.gruppi()).flat()].find(voce => voce.u === u),

  // Ammette. Chi non aveva ancora un nickname lo riceve adesso, insieme all'accesso
  async ammetti({ u, n }) {
    const prima = this.schede.get(u);
    const nuovo = !this.utenti.some(utente => utente.u === u);
    // chi rientra ricomincia da adesso: i tempi di prima sono stati cancellati
    const da = prima && prima.s !== 'si' && !nuovo ? Date.now() : prima?.da || 0;
    const crea = (nome, campi) => ({
      update: { name: `${Classifica.RADICE}/${nome}`, fields: Classifica.inCampi(campi) },
      currentDocument: { exists: false },
    });

    try {
      await Sfide.commit([
        ...(nuovo ? [crea('nick/' + n.toLowerCase(), { u, n }), crea('utenti/' + u, { n })] : []),
        Sfide.conData(Sfide.documento('amici', u), { n, s: 'si', da }),
        { delete: Sfide.documento('richieste', u) },
      ]);
    } catch (e) {
      if (!nuovo || !/ALREADY_EXISTS|FAILED_PRECONDITION/.test(e.message)) {
        throw e;
      }

      await Sfide.commit([{ delete: Sfide.documento('richieste', u) }]);
      this.richieste = this.richieste.filter(voce => voce.u !== u);
      return `Il nickname ${n} è stato preso da un altro: ora può chiedere di nuovo con un altro nome.`;
    }

    if (nuovo) {
      this.utenti.push({ u, n, dal: Date.now() });
    }

    this.schede.set(u, { s: 'si', n, da });
    this.richieste = this.richieste.filter(voce => voce.u !== u);
    this.roba = null;
    return `${n} può giocare.`;
  },

  // s: 'no' escluso, può ancora chiedere una volta; 'rif' richiesta rifiutata
  async escludi(chi, s) {
    chi = chi.filter(({ u }) => u !== Capo.ACCOUNT);

    // un gruppo per volta: il server ne accetta un numero limitato
    for (let i = 0; i < chi.length; i += 100) {
      const gruppo = chi.slice(i, i + 100);
      const da = Date.now();
      await Sfide.commit(
        gruppo.flatMap(({ u, n }) => [
          Sfide.conData(Sfide.documento('amici', u), { n, s, da }),
          ...['richieste', 'online', 'inviti'].map(raccolta => ({
            delete: Sfide.documento(raccolta, u),
          })),
        ]),
      );

      for (const { u, n } of gruppo) {
        this.schede.set(u, { s, n, da });
        this.richieste = this.richieste.filter(voce => voce.u !== u);
      }
    }

    this.roba = null;
    return chi.length === 1
      ? s === 'rif'
        ? `Richiesta di ${chi[0].n} rifiutata.`
        : `${chi[0].n} è fuori. Garage e soldi restano suoi.`
      : `Esclusi ${chi.length} giocatori. Garage e soldi restano loro.`;
  },

  async chiudi(c) {
    await Sfide.commit([Sfide.conData(Sfide.documento('gestione', 'porta'), { c })]);
    Porta.chiusa = c === 'si';
    Porta.conserva();
    return Porta.chiusa
      ? 'Gioco privato: entrano solo gli ammessi. Chi sta giocando finisce la gara ed esce entro 5 minuti.'
      : 'Aperto a tutti: gioca chiunque abbia il link.';
  },

  // --- tempi e messaggi degli esclusi
  async cercaRoba() {
    const fuori = new Set(this.gruppi().fuori.map(utente => utente.u));
    const [tempi, messaggi] = await Promise.all([this.tuttiITempi(), this.elenco('piazza', 50)]);
    const voce = ({ name, fields }, u) => ({
      nome: name.split('/documents/')[1],
      u,
      ...Classifica.daCampi({ ...fields, q: { stringValue: fields.q.timestampValue } }),
    });
    this.copiata = false;
    this.roba = {
      tempi: tempi.map(x => voce(x, x.name.split('/').pop())).filter(x => fuori.has(x.u)),
      messaggi: messaggi.map(x => voce(x, x.fields.u.stringValue)).filter(x => fuori.has(x.u)),
    };
  },

  copia() {
    const quando = new Date();
    const testo = JSON.stringify({ quando: quando.toISOString(), ...this.roba }, null, 1);
    const collegamento = document.createElement('a');
    collegamento.href = URL.createObjectURL(new Blob([testo], { type: 'application/json' }));
    collegamento.download = `maleossa-esclusi-${quando.toISOString().slice(0, 10)}.json`;
    document.body.append(collegamento);
    collegamento.click();
    collegamento.remove();
    setTimeout(() => URL.revokeObjectURL(collegamento.href), 60000);
    this.copiata = true;
  },

  // solo quello che c'è nella copia
  async cancellaRoba() {
    const { tempi, messaggi } = this.roba;
    const nomi = [...tempi, ...messaggi].map(voce => voce.nome);

    for (let i = 0; i < nomi.length; i += 200) {
      await Gestione.cancella(nomi.slice(i, i + 200));
    }

    this.roba = null;
    this.attivita = null;
    return `Cancellati ${tempi.length} tempi e ${messaggi.length} messaggi.`;
  },

  // --- schermata
  data: quando =>
    new Date(quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }),

  quando({ u, dal, t }) {
    const ultimo = this.attivita?.get(u);
    return t != null
      ? esc(t)
      : ultimo
        ? 'Ultimo tempo: ' + this.data(ultimo)
        : dal
          ? 'Nessun tempo in classifica. Registrato: ' + this.data(dal)
          : 'Mai entrato';
  },

  nascosto: n => !n.toLowerCase().includes(Amici.cercato.toLowerCase()),

  lista(voci, ...tasti) {
    return voci.length
      ? `<ul class="parts amici">` +
          voci
            .map(
              voce =>
                `<li data-n="${esc(voce.n)}"${this.nascosto(voce.n) ? ' hidden' : ''}><span>` +
                `<b>${esc(voce.n)}</b><small>${this.quando(voce)}</small></span>` +
                tasti
                  .map(([azione, nome, classe]) =>
                    Gestione.conferma === azione + voce.u
                      ? pulsante(azione, 'Conferma', 'bad', voce.u)
                      : pulsante(azione, nome, classe || '', voce.u),
                  )
                  .join('') +
                `</li>`,
            )
            .join('') +
          `</ul>`
      : '<p>Nessuno.</p>';
  },

  pulizia() {
    if (!this.roba) {
      return (
        `<p>I loro tempi in classifica e i messaggi in Piazza ci sono ancora finché non li ` +
        `cancelli.</p><div class="row">${pulsante('eguarda', 'Guarda cosa hanno lasciato')}</div>`
      );
    }

    const { tempi, messaggi } = this.roba;

    if (!tempi.length && !messaggi.length) {
      return '<p>Non hanno tempi né messaggi.</p>';
    }

    const perNome = new Map();

    for (const { n } of tempi) {
      perNome.set(n, (perNome.get(n) || 0) + 1);
    }

    return (
      `<p>Da cancellare per sempre: <b>${tempi.length} tempi</b> e <b>${messaggi.length} ` +
      `messaggi</b>.</p><p class="fine">` +
      [...perNome].map(([n, quanti]) => `${esc(n)} (${quanti})`).join(', ') +
      `</p><div class="row">${pulsante('ecopia', '1. Scarica la copia', this.copiata ? '' : 'main')}` +
      (this.copiata
        ? pulsante(
            'ecancella',
            Gestione.conferma === 'ecancella' ? 'Conferma: cancella per sempre' : '2. Cancella',
            'bad',
          )
        : '') +
      `</div><p class="fine">Prima di cancellare controlla che il file della copia si sia salvato. ` +
      `Contiene nickname e messaggi: tienilo per te.</p>`
    );
  },
};

Object.assign(UI, {
  amici() {
    const testata =
      `<section class="panel"><header>${pulsante('go', 'Indietro', 'back', 'gestione')}` +
      `<h1>Chi può giocare</h1></header><div class="scroller">`;

    if (!Capo.suo()) {
      return testata + '<p>Solo per chi gestisce il gioco.</p></div></section>';
    }

    const testo = Gestione.messaggio;
    Gestione.messaggio = '';
    const messaggio = `<p id="gmsg" role="status">${esc(testo)}</p>`;

    if (!Amici.utenti) {
      return testata + messaggio + '</div></section>';
    }

    const { dentro, fuori, nuovi } = Amici.gruppi();
    const { richieste } = Amici;
    const { conferma } = Gestione;
    return (
      testata +
      messaggio +
      `<p>${
        Porta.chiusa
          ? '<b>Gioco privato</b>: entrano solo gli ammessi.'
          : '<b>Aperto a tutti</b>: gioca chiunque abbia il link. Ammetti i tuoi amici, poi chiudi.'
      }</p><div class="row">` +
      (Porta.chiusa
        ? pulsante('papri', conferma === 'apri' ? 'Conferma: apri a tutti' : 'Apri a tutti')
        : pulsante(
            'pchiudi',
            conferma === 'chiudi'
              ? `Conferma: entrate solo tu e ${dentro.length} ammessi`
              : 'Chiudi: gioco privato',
            conferma === 'chiudi' ? 'bad' : '',
          )) +
      `</div><div class="cols"><label>Cerca<input id="ecerca" type="text" maxlength="16" ` +
      `autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" ` +
      `value="${esc(Amici.cercato)}"></label></div>` +
      `<h3>Richieste in attesa (${richieste.length})</h3>` +
      Amici.lista(richieste, ['esi', 'Ammetti', 'main'], ['erif', 'Rifiuta']) +
      (nuovi.length
        ? `<h3>Da decidere (${nuovi.length})</h3>` +
          (Porta.chiusa ? '<p class="fine">Finché non li ammetti restano fuori.</p>' : '') +
          Amici.lista(nuovi, ['esi', 'Ammetti', 'main'], ['eno', 'Escludi']) +
          (nuovi.length > 1
            ? `<div class="row">` +
              pulsante(
                'etutti',
                conferma === 'etutti'
                  ? `Conferma: escludi questi ${nuovi.length}`
                  : 'Escludi tutti quelli da decidere',
                conferma === 'etutti' ? 'bad' : '',
              ) +
              `</div>`
            : '')
        : '') +
      `<h3>Ammessi (${dentro.length})</h3>` +
      Amici.lista(dentro, ['eno', 'Togli']) +
      `<h3>Esclusi (${fuori.length})</h3>` +
      Amici.lista(fuori, ['esi', 'Riammetti']) +
      (fuori.length ? Amici.pulizia() : '') +
      `<p class="fine">Il tuo account entra sempre. Chi gioca senza registrarsi qui non compare: a ` +
      `gioco chiuso dovrà registrarsi e chiedere.</p></div></section>`
    );
  },
});

Object.assign(AZIONI, {
  esi: u => Gestione.fai(() => Amici.ammetti(Amici.trova(u))),
  eno: u => Gestione.sicuro('eno' + u) && Gestione.fai(() => Amici.escludi([Amici.trova(u)], 'no')),
  erif: u =>
    Gestione.sicuro('erif' + u) && Gestione.fai(() => Amici.escludi([Amici.trova(u)], 'rif')),
  etutti: () =>
    Gestione.sicuro('etutti') && Gestione.fai(() => Amici.escludi(Amici.gruppi().nuovi, 'no')),
  pchiudi: () => Gestione.sicuro('chiudi') && Gestione.fai(() => Amici.chiudi('si')),
  papri: () => Gestione.sicuro('apri') && Gestione.fai(() => Amici.chiudi('no')),
  eguarda: () => Gestione.fai(() => Amici.cercaRoba()),
  ecopia() {
    Amici.copia();
    UI.ridisegna();
  },
  ecancella: () =>
    Amici.copiata && Gestione.sicuro('ecancella') && Gestione.fai(() => Amici.cancellaRoba()),
});

// la ricerca nasconde le righe senza ridisegnare la pagina
document.addEventListener('input', e => {
  if (e.target.id === 'ecerca') {
    Amici.cercato = e.target.value.trim();

    for (const riga of document.querySelectorAll('.amici li')) {
      riga.hidden = Amici.nascosto(riga.dataset.n);
    }
  }
});
