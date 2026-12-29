// Classifica di tutti, su Firestore: una tabella per strada, distanza e modello, più una con tutti i
// modelli insieme. Dentro c'è un tempo solo per nickname, il migliore. La leggono tutti; ci scrive
// solo chi ha registrato un nickname (js/conto.js), e solo il suo tempo, se è più basso di prima.
// I controlli veri li fa Firestore con strumenti/firestore.rules: modelli e potenze massime sono
// anche lì, vanno tenuti uguali a Guardia. Non viaggiano mai montaggio e regolazioni.
const Classifica = {
  // si parte dalla versione 62: prima motori e regole erano diversi, i tempi non si confrontano
  DAL: Date.UTC(2026, 11, 26, 0, 26),
  PRIMI: 10,
  VALE: 60000, // millisecondi prima di rileggere una tabella: le letture gratuite hanno un limite
  RADICE: `projects/${FIREBASE.progetto}/databases/(default)/documents`,
  attiva: WEB,

  // Le strade che strumenti/firestore.rules conosce: i tempi delle altre il server li rifiuta, quindi
  // non si mandano e restano fra i record sul dispositivo. Per aggiungerne una servono le due cose:
  // i tempi minimi nelle regole pubblicate su Firestore e l'id qui
  SUL_SERVER: ['drag', 'linea', 'corleone', 'montagna', 'bellolampo', 'regione'],
  // Queste si accendono da sole quando su Firestore ci sono le regole che le accettano: a ogni strada
  // il documento di "regole" che lo dice (controllaRegole). Chi aggiunge una strada dopo aver dato le
  // regole a qualcuno usa un documento nuovo, altrimenti si accenderebbe anche con quelle vecchie
  DA_PUBBLICARE: { corleone: 'piste', montagna: 'piste', bellolampo: 'piste', regione: 'regione' },
  pubblicate: {}, // documento -> vero o falso; se manca ancora non si sa

  conosciute: () => RETTI.filter(percorso => Classifica.SUL_SERVER.includes(percorso.id)),
  strade: () =>
    Classifica.conosciute().filter(({ id }) => {
      const documento = Classifica.DA_PUBBLICARE[id];
      return !documento || Classifica.pubblicate[documento];
    }),

  tabelle: new Map(), // nome -> {quando, righe, errore, carica}
  bloccati: new Set(),

  partecipo: () => salvataggio.opt.pub !== 0,
  nome: (st, distanza, modello) => `${st}_${distanza}_${modello || 'tutti'}`,

  avvia() {
    if (this.attiva) {
      this.leggiBloccati().catch(() => {});
      this.controllaRegole().then(() => this.mostra());
      this.aggiornaMia();
    }
  },

  // Le regole nuove lasciano leggere documenti come regole/piste, che non esistono: "non trovato"
  // vuol dire che sono pubblicate, "negato" che ci sono ancora quelle vecchie. Senza rete si riprova
  // più avanti
  controllaRegole() {
    const incerti = [...new Set(Object.values(this.DA_PUBBLICARE))].filter(
      documento => this.pubblicate[documento] == null,
    );

    if (!incerti.length) {
      return Promise.resolve();
    }

    const domanda = documento =>
      this.chiedi(`${this.RADICE}/regole/${documento}`)
        .then(() => (this.pubblicate[documento] = true))
        .catch(e => {
          if (e.message === 'NOT_FOUND' || e.message === 'PERMISSION_DENIED') {
            this.pubblicate[documento] = e.message === 'NOT_FOUND';
          }
        });
    return (this.controllo ||= Promise.all(incerti.map(domanda)).finally(
      () => (this.controllo = null),
    ));
  },

  // --- Firestore senza librerie
  async chiedi(percorso, corpo, permesso, { keepalive } = {}) {
    let risposta;

    // a gioco chiuso anche classifica e avvisi li legge solo chi è ammesso
    if (!permesso && Porta.chiusa && Conto.nick) {
      permesso = await Conto.permesso().catch(() => '');
    }

    try {
      risposta = await fetch(`${FIREBASE.dati}${percorso}?key=${FIREBASE.chiave}`, {
        method: corpo ? 'POST' : 'GET',
        headers: {
          ...(corpo && { 'content-type': 'application/json' }),
          ...(permesso && { authorization: 'Bearer ' + permesso }),
        },
        body: corpo && JSON.stringify(corpo),
        keepalive,
        signal: AbortSignal.timeout?.(15000),
      });
    } catch (e) {
      throw new Error('RETE');
    }

    const dati = await risposta.json().catch(() => null);

    if (!risposta.ok) {
      const errore = (Array.isArray(dati) ? dati[0] : dati)?.error;
      throw new Error(errore?.status || 'RETE');
    }

    return dati;
  },

  daCampi(campi = {}) {
    return Object.fromEntries(
      Object.entries(campi).map(([k, v]) => [
        k,
        'stringValue' in v ? v.stringValue : Number(v.integerValue ?? v.doubleValue),
      ]),
    );
  },

  inCampi: riga =>
    Object.fromEntries(
      Object.entries(riga).map(([k, v]) => [
        k,
        typeof v === 'string'
          ? { stringValue: v }
          : ['x', 'cc', 'd', 'g', 'sc', 'da'].includes(k)
            ? { integerValue: String(Math.round(v)) }
            : { doubleValue: v },
      ]),
    ),

  // --- i miei tempi
  aggiornaMia() {
    return (this.coda = (this.coda || Promise.resolve()).then(() => this.invia()).catch(() => {}));
  },

  // il tempo migliore per ogni tabella
  miei() {
    const migliori = new Map();

    const prova = riga => {
      if (riga.d < Math.max(this.DAL, Conto.dati.dal || 0, Porta.da) || !this.credibile(riga)) {
        return;
      }

      for (const nome of [this.nome(riga.s, riga.x, riga.m), this.nome(riga.s, riga.x)]) {
        if (!(migliori.get(nome)?.t <= riga.t)) {
          migliori.set(nome, riga);
        }
      }
    };

    for (const percorso of this.strade()) {
      for (const distanza of percorso.dist) {
        for (const o of salvataggio.tempi[percorso.id + '_' + distanza] || []) {
          if (o.m) {
            const { m, cc, cv, v, t, d, sc } = o;
            const riga = { s: percorso.id, x: distanza, m, cc, cv: cv || 0, v: v || 0, t, d };
            prova(sc ? { ...riga, sc: 1 } : riga);
          }
        }
      }
    }

    // quelli che le versioni fino alla 85 tenevano a parte per lo scambio fra giocatori
    try {
      const { io, schede } = JSON.parse(localStorage.getItem('zip27t'));

      for (const [s, x, m, cc, cv, v, t, d] of schede.find(scheda => scheda.k === io.k).r) {
        prova({ s, x, m, cc, cv, v, t, d });
      }
    } catch (e) {}

    return migliori;
  },

  async invia() {
    // chi aspetta di entrare li manda dopo: rifiutati una volta, non si riprovano
    if (!this.attiva || !Conto.nick || Conto.daSistemare || !this.partecipo() || !Porta.aperta()) {
      return;
    }

    const chi = Conto.nick;
    let nuovi = 0;

    await this.controllaRegole();

    // cambiato il tetto dei TMAX: i tempi mandati prima non contano più, si rimanda il migliore valido
    if (Conto.dati.tetto !== TETTO_CV) {
      for (const nome of Object.keys(Conto.dati.inviati || {})) {
        if (/_(tmax500|tmax560|tutti)$/.test(nome)) {
          delete Conto.dati.inviati[nome];
        }
      }

      Conto.dati.tetto = TETTO_CV;
      Conto.conserva();
    }

    // riammesso: i tempi mandati prima dell'esclusione non ci sono più
    if (Porta.da > (Conto.dati.da || 0)) {
      Conto.dati.da = Porta.da;
      Conto.dati.inviati = {};
      Conto.conserva();
    }

    for (const [nome, riga] of this.miei()) {
      const inviati = (Conto.dati.inviati ||= {});

      if (inviati[nome] <= riga.t) {
        continue;
      }

      const esito = await this.scrivi(nome, riga);

      // nel frattempo è uscito, o è entrato un altro
      if (Conto.nick !== chi) {
        return;
      }

      inviati[nome] = Math.min(esito, inviati[nome] ?? Infinity);
      Conto.conserva();
      this.tabelle.delete(nome);
      nuovi++;
    }

    if (nuovi) {
      this.mostra();
    }
  },

  // Manda un tempo. Dà quello che vale adesso in classifica: il mio, o uno migliore fatto altrove
  async scrivi(nome, riga) {
    const documento = `${this.RADICE}/classifica/${nome}/tempi/${Conto.dati.u}`;

    try {
      await this.chiedi(
        `${this.RADICE}:commit`,
        {
          writes: [
            {
              update: { name: documento, fields: this.inCampi({ n: Conto.nick, ...riga }) },
              updateTransforms: [{ fieldPath: 'q', setToServerValue: 'REQUEST_TIME' }],
            },
          ],
        },
        await Conto.permesso(),
      );
      return riga.t;
    } catch (e) {
      if (e.message !== 'PERMISSION_DENIED') {
        throw e;
      }

      // regole di Firestore non ancora aggiornate: il tempo vale lo stesso, senza l'icona
      if (riga.sc) {
        const { sc, ...senza } = riga;
        return this.scrivi(nome, senza);
      }

      // rifiutato: ce n'è già uno più veloce, o non è credibile. In ogni caso non si insiste
      const { fields } = await this.chiedi(documento).catch(errore => {
        if (errore.message === 'NOT_FOUND') {
          return {};
        }

        throw errore;
      });
      return Math.min(this.daCampi(fields).t || Infinity, riga.t);
    }
  },

  // Non partecipo: via da tutte le tabelle, anche i tempi mandati da un altro dispositivo
  async togli() {
    await this.cancellaTempi(Conto.dati.u, await Conto.permesso());
    Conto.dati.inviati = {};
    Conto.conserva();
    this.tabelle.clear();
    this.mostra();
  },

  // Tutti i tempi di un giocatore, anche quelli che non ci sono. A blocchi: il server fa un numero
  // limitato di controlli per ogni richiesta
  async cancellaTempi(u, permesso) {
    const nomi = this.conosciute().flatMap(percorso =>
      percorso.dist.flatMap(distanza =>
        ['', ...Object.keys(MODELLI)].map(m => this.nome(percorso.id, distanza, m)),
      ),
    );

    for (let i = 0; i < nomi.length; i += 100) {
      await this.chiedi(
        `${this.RADICE}:commit`,
        {
          writes: nomi.slice(i, i + 100).map(nome => ({
            delete: `${this.RADICE}/classifica/${nome}/tempi/${u}`,
          })),
        },
        permesso,
      );
    }
  },

  // --- i tempi degli altri
  // Un tempo che nessun motore del gioco può fare non si manda e non si mostra
  credibile({ s, x, m, cc, cv, v, t }) {
    if (
      !Object.hasOwn(MODELLI, m) ||
      !this.strade().some(percorso => percorso.id === s && percorso.dist.includes(x))
    ) {
      return false;
    }

    const potenza = Guardia.potenzaMassima(m);
    return (
      cc > 0 &&
      cc < 1000 &&
      cv > 0 &&
      cv <= potenza &&
      v >= 0 &&
      v <= Guardia.velocitaMassima(m) &&
      t >= Guardia.tempoMinimo(x, Math.min(potenza, cv * 1.06), m)
    );
  },

  // nickname nascosti da chi gestisce il gioco: documento gestione/bloccati, campo nomi
  async leggiBloccati() {
    const { fields } = await this.chiedi(`${this.RADICE}/gestione/bloccati`);
    this.bloccati = new Set(
      (fields?.nomi?.arrayValue?.values || []).map(v => String(v.stringValue).toLowerCase()),
    );
  },

  // Una tabella: quella che c'è subito, e se è vecchia si rilegge
  prendi(nome) {
    const tabella = this.tabelle.get(nome) || { quando: 0, righe: null };
    this.tabelle.set(nome, tabella);

    if (!tabella.carica && Date.now() - tabella.quando > this.VALE) {
      tabella.carica = 1;
      this.chiedi(`${this.RADICE}/classifica/${nome}:runQuery`, {
        structuredQuery: {
          from: [{ collectionId: 'tempi' }],
          orderBy: [{ field: { fieldPath: 't' }, direction: 'ASCENDING' }],
          limit: tabella.tanti || this.PRIMI,
        },
      })
        .then(voci => {
          tabella.righe = voci
            .filter(voce => voce.document)
            .map(({ document: { fields, name } }) => ({
              ...this.daCampi(fields),
              id: name.split('/').pop(),
            }));
          tabella.errore = '';

          // qualche riga nascosta: se ne leggono altre, così i primi dieci ci sono sempre
          if (
            !tabella.tanti &&
            tabella.righe.length >= this.PRIMI &&
            this.buone(tabella.righe, nome).length < this.PRIMI
          ) {
            tabella.tanti = 20;
            tabella.errore = 'ANCORA';
          }
        })
        .catch(e => (tabella.errore = e.message))
        .finally(() => {
          tabella.carica = 0;
          // dopo un errore si riprova prima
          tabella.quando = Date.now() - (tabella.errore ? this.VALE - 10000 : 0);

          if (tabella.errore === 'ANCORA') {
            tabella.errore = '';
            tabella.quando = 0;
            this.prendi(nome);
          }

          this.mostra();
        });
    }

    return tabella;
  },

  // --- schermata
  mostra() {
    if (
      UI.pagina === 'tempi' &&
      !gara &&
      !/INPUT|SELECT/.test(document.activeElement?.tagName || '')
    ) {
      UI.ridisegna();
    }
  },

  // Righe da mostrare. Chi gestisce il gioco vede anche i nickname bloccati, per toglierli
  buone(righe, nome) {
    return righe.filter(
      riga =>
        nome.startsWith(`${riga.s}_${riga.x}_`) &&
        Conto.valido(riga.n || '') &&
        (Capo.suo() || !this.bloccati.has(riga.n.toLowerCase())) &&
        this.credibile(riga),
    );
  },

  elenco(st, distanza, modello) {
    const nome = this.nome(st, distanza, modello);
    const { righe, errore } = this.prendi(nome);
    const decimale = numero => numero.toFixed(1).replace('.', ',');

    if (!righe) {
      return `<p class="fine">${errore ? this.spiega(errore) : 'Carico i tempi…'}</p>`;
    }

    const buone = this.buone(righe, nome).slice(0, this.PRIMI);

    return buone.length
      ? `<ol class="tempi">` +
          buone
            .map(
              ({ n, id, m, cc, cv, v, t, d, sc }, indice) =>
                `<li><b>${indice + 1}</b><span>${esc(n)}` +
                `${id === Conto.dati.u ? ' (tu)' : ''}<small>` +
                `${MODELLI[m].n}, ${Math.round(cc)} cc, ${decimale(cv)} CV, uscita a ` +
                `${Math.round(v)} km/h. ${new Date(d).toLocaleDateString('it-IT')}</small></span>` +
                (Capo.suo() && id !== Conto.dati.u ? this.togliRiga(nome, id, n) : '') +
                `<em>${fmt(t)}${sc === 1 ? Scia.icona : ''}</em></li>`,
            )
            .join('') +
          `</ol>`
      : '<p class="fine">Ancora nessun tempo: il primo può essere il tuo.</p>';
  },

  togliRiga(nome, id, n) {
    const chiave = `${nome}/${id}`;
    return (
      `<button class="link" data-a="ctogli" data-v="${esc(chiave)}">` +
      `${this.conferma === chiave ? 'Conferma: togli ' + esc(n) : 'Togli'}</button>`
    );
  },

  spiega: errore =>
    errore === 'RESOURCE_EXHAUSTED'
      ? 'Troppe visite per oggi: la classifica torna domani.'
      : 'Collegamento alla classifica non riuscito, riprovo fra poco.',

  sezione(percorso, modello) {
    const testata = '<h2 class="tutti">Classifica di tutti</h2>';

    if (!this.attiva) {
      return testata + '<p class="fine">Da questa copia la classifica non si vede.</p>';
    }

    if (!this.strade().includes(percorso)) {
      return (
        testata +
        '<p class="fine">Su questa strada la classifica di tutti non c’è ancora: valgono i record ' +
        'sul tuo dispositivo e le gare online.</p>'
      );
    }

    const scelto = Object.hasOwn(MODELLI, modello || '') ? modello : '';
    return (
      testata +
      (!Conto.nick
        ? `<p>Registra il tuo nickname: i tuoi tempi entrano in classifica e li vedono tutti.</p>` +
          `<div class="row">${pulsante('go', 'Registra il nickname', 'main', 'nick')}</div>`
        : `<p>Corri come <b>${esc(Conto.nick)}</b>. ` +
          (Conto.daSistemare
            ? 'I tuoi tempi non entrano finché non sistemi la tua email.'
            : this.partecipo()
              ? 'I tuoi tempi entrano da soli.'
              : 'Hai scelto di non partecipare: i tuoi tempi non si vedono.') +
          ` <button class="link" data-a="go" data-v="nick">Il tuo nickname</button></p>`) +
      `<div class="tr"><label for="tmod">Scooter</label><select id="tmod" data-i="tmod">` +
      [['', 'Tutti'], ...Object.entries(MODELLI).map(([m, { n }]) => [m, n])]
        .map(([m, n]) => `<option value="${m}"${m === scelto ? ' selected' : ''}>${n}</option>`)
        .join('') +
      `</select></div>` +
      percorso.dist
        .map(distanza => `<h3>${distN(distanza)}</h3>${this.elenco(percorso.id, distanza, scelto)}`)
        .join('') +
      `<p class="fine">I dieci più veloci, con il tempo migliore di ognuno. Contano le gare ` +
      `finite dalla versione 62. Gli altri vedono nickname, modello, cilindrata, cavalli, tempo, ` +
      `velocità e data, mai le tue regolazioni.</p>`
    );
  },
};

Object.assign(CAMPI, {
  tmod(campo) {
    UI.filtroTempi.m = campo.value;
    campo.blur();
    UI.ridisegna();
  },
});

Object.assign(AZIONI, {
  // solo per chi gestisce il gioco: lo permettono le regole di Firestore al suo account
  async ctogli(chiave) {
    if (Classifica.conferma !== chiave) {
      Classifica.conferma = chiave;
      UI.ridisegna();
      return;
    }

    Classifica.conferma = '';
    const [nome, id] = chiave.split('/');

    try {
      await Classifica.chiedi(
        `${Classifica.RADICE}:commit`,
        { writes: [{ delete: `${Classifica.RADICE}/classifica/${nome}/tempi/${id}` }] },
        await Conto.permesso(),
      );
      Classifica.tabelle.delete(nome);
    } catch (e) {
      UI.toast('Non riesco a togliere questo tempo: riprova fra poco');
    }

    UI.ridisegna();
  },

  pub(scelta) {
    salvataggio.opt.pub = +scelta;
    salva();
    UI.ridisegna();
    // in coda, così non si incrocia con un invio in corso
    Classifica.coda = (Classifica.coda || Promise.resolve())
      .then(() => (Classifica.partecipo() ? Classifica.invia() : Classifica.togli()))
      .catch(() => UI.toast('Collegamento non riuscito: riprova fra poco'));
  },
});
