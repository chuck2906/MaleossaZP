// Chi è online e sfide con un tocco, su Firestore. Ogni giocatore registrato che ha il gioco aperto
// tiene in online/ una scheda che scade da sola; un invito è un documento in inviti/, uno per
// giocatore, con dentro il codice della stanza. La gara poi passa dalla stanza come sempre.
// Le letture e le scritture gratuite hanno un limite, lo stesso di progressi e classifica: per
// questo ci si ferma quando il gioco è nascosto o nessuno lo tocca da qualche minuto.
const Sfide = {
  BATTITO: 60000, // ogni quanto si dice di essere online
  SCADE: 140000, // dopo quanto una scheda non rinnovata non vale più
  LEGGE: 15000, // ogni quanto si guardano inviti ed elenco
  INVITO: 60000, // quanto dura un invito
  FERMO: 5 * 60000, // senza toccare niente

  scarto: 0, // orologio di Firestore meno quello di qui
  mossa: Date.now(),
  scheda: null, // {s, quando} l'ultima scritta
  presenti: null,
  invito: null, // ricevuto: {id, n, m, cc, c, ver, fine}
  attesa: null, // mandato: {id, n, fine, nuova}
  visto: '',
  errore: '',

  attivo: () =>
    Conto.attivo &&
    Porta.aperta() &&
    !!Conto.nick &&
    !Conto.daSistemare &&
    salvataggio.opt.on !== 0,
  ora: () => Date.now() + Sfide.scarto,
  documento: (raccolta, id) => `${Classifica.RADICE}/${raccolta}/${id}`,

  avvia() {
    if (!Conto.attivo) {
      return;
    }

    for (const evento of ['pointerdown', 'keydown']) {
      addEventListener(evento, () => (this.mossa = Date.now()), { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.sparisci();
      } else {
        this.mossa = Date.now();
        this.lettoInvito = 0;
        this.passo();
      }
    });
    addEventListener('pagehide', () => this.sparisci());
    setInterval(() => this.passo(), 2000);
    this.passo();
  },

  stato: () => (gara || UI.inArrivo ? 'gara' : Net.collegamento ? 'stanza' : 'libero'),

  passo() {
    const ora = Date.now();

    if (this.attesa && !Net.collegamento) {
      this.ritira();
    }

    if (this.invito && (ora > this.invito.fine || this.stato() !== 'libero')) {
      this.chiudiInvito();
    }

    if (ora < (this.pausa || 0) || document.hidden || fermaSalva) {
      return;
    }

    const stato = this.stato();

    if (!this.attivo() || (stato === 'libero' && ora - this.mossa > this.FERMO)) {
      this.sparisci();
      return;
    }

    const passato = ora - (this.scheda?.quando || 0);

    if (passato > this.BATTITO || (this.scheda?.s !== stato && passato > 6000)) {
      this.presentati(stato);
    }

    if (stato === 'libero' && !this.invito && ora - (this.lettoInvito || 0) > this.LEGGE) {
      this.leggiInvito();
    }

    if (this.siVede() && ora - (this.lettoElenco || 0) > this.LEGGE) {
      this.leggiElenco();
    }

    if (this.attesa && stato === 'stanza' && ora - (this.lettaRisposta || 0) > 4000) {
      this.leggiRisposta();
    }
  },

  // l'elenco serve nella pagina Online, e nella stanza a chi la dirige
  siVede() {
    return (
      this.attivo() &&
      UI.pagina === 'online' &&
      !gara &&
      !UI.inArrivo &&
      (!Net.collegamento || Net.isHost)
    );
  },

  async prova(lavoro) {
    try {
      const esito = await lavoro();
      this.errore = '';
      return esito;
    } catch (e) {
      this.errore = e.message;

      // finite le operazioni gratuite di oggi: si lasciano a progressi e classifica
      if (e.message === 'RESOURCE_EXHAUSTED') {
        this.pausa = Date.now() + 15 * 60000;
      }

      return null;
    }
  },

  async commit(scritture, opzioni) {
    const esito = await Classifica.chiedi(
      `${Classifica.RADICE}:commit`,
      { writes: scritture },
      opzioni?.permesso || (await Conto.permesso()),
      opzioni,
    );
    this.scarto = Date.parse(esito.commitTime) - Date.now() || 0;
    return esito;
  },

  conData: (nome, campi) => ({
    update: { name: nome, fields: Classifica.inCampi(campi) },
    updateTransforms: [{ fieldPath: 'q', setToServerValue: 'REQUEST_TIME' }],
  }),

  // --- presenza
  io: () => ({ n: Conto.nick, m: salvataggio.mount.m, cc: voce() }),

  presentati(stato) {
    const prima = this.scheda;
    this.scheda = { s: stato, quando: Date.now() };
    return this.prova(async () => {
      try {
        await this.commit([
          this.conData(this.documento('online', Conto.dati.u), {
            ...this.io(),
            s: stato,
            g: VERSIONE_GIOCO,
          }),
        ]);
      } catch (e) {
        // si riprova al prossimo battito, non ogni due secondi
        this.scheda = { s: stato, quando: Date.now(), prima };
        throw e;
      }
    });
  },

  // Via dall'elenco subito, anche mentre la pagina si chiude
  sparisci() {
    if (!this.scheda) {
      return;
    }

    this.scheda = null;

    if (Conto.nick && Conto.gettone) {
      this.commit([{ delete: this.documento('online', Conto.dati.u) }], {
        permesso: Conto.gettone,
        keepalive: true,
      }).catch(() => {});
    }
  },

  leggiElenco() {
    this.lettoElenco = Date.now();
    return this.prova(async () => {
      const voci = await Classifica.chiedi(
        `${Classifica.RADICE}:runQuery`,
        {
          structuredQuery: {
            from: [{ collectionId: 'online' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'q' },
                op: 'GREATER_THAN',
                value: { timestampValue: new Date(this.ora() - this.SCADE).toISOString() },
              },
            },
            orderBy: [{ field: { fieldPath: 'q' }, direction: 'DESCENDING' }],
            limit: 30,
          },
        },
        await Conto.permesso(),
      );
      this.presenti = voci
        .filter(voce => voce.document)
        .map(({ document: { fields, name } }) => ({
          ...Classifica.daCampi(fields),
          id: name.split('/').pop(),
        }))
        .filter(
          voce =>
            voce.id !== Conto.dati.u &&
            Conto.valido(voce.n || '') &&
            Object.hasOwn(MODELLI, voce.m) &&
            !Classifica.bloccati.has(voce.n.toLowerCase()),
        )
        .sort((a, b) => (b.s === 'libero') - (a.s === 'libero') || a.n.localeCompare(b.n));
    }).then(() => this.mostra());
  },

  // --- sfida mandata
  async sfida(id) {
    const chi = this.presenti?.find(voce => voce.id === id);

    if (!chi || this.attesa || this.occupato) {
      return;
    }

    this.occupato = true;

    try {
      const nuova = !Net.collegamento;

      if (nuova) {
        // si sono sfidati a vicenda: si entra nella stanza dell'altro
        await this.leggiInvito();

        if (this.invito?.id === id) {
          this.rispondi('si');
          return;
        }

        await UI.entraInStanza(codiceStanza(), true);
      }

      if (!Net.collegamento) {
        return;
      }

      const mandato = await this.prova(() =>
        this.commit([
          this.conData(this.documento('inviti', id), {
            ...this.io(),
            da: Conto.dati.u,
            c: Net.code,
          }),
        ]),
      );

      if (!mandato) {
        UI.toast(
          this.errore === 'PERMISSION_DENIED'
            ? `${chi.n} ha già un invito o è appena uscito: riprova fra un minuto`
            : 'Invito non partito: controlla internet e riprova',
        );
        this.chiudiStanza(nuova);
        return;
      }

      this.attesa = { id, n: chi.n, fine: Date.now() + this.INVITO + 4000, nuova };
      this.lettaRisposta = Date.now();
      this.mostra();
    } finally {
      this.occupato = false;
    }
  },

  // la stanza aperta apposta per una sfida andata a vuoto si chiude
  chiudiStanza(nuova) {
    if (nuova && Net.collegamento && Net.piloti.length < 2 && !gara) {
      Net.esci();
      UI.go('online');
    }
  },

  leggiRisposta() {
    this.lettaRisposta = Date.now();
    const { attesa } = this;

    const finita = testo => {
      if (this.attesa === attesa) {
        this.attesa = null;
        testo && UI.toast(testo);
        this.mostra();
      }
    };

    return this.prova(async () => {
      let risposta = '';

      try {
        const { fields } = await Classifica.chiedi(
          this.documento('inviti', attesa.id),
          null,
          await Conto.permesso(),
        );
        risposta = fields.r?.stringValue;
      } catch (e) {
        if (e.message !== 'NOT_FOUND' && e.message !== 'PERMISSION_DENIED') {
          throw e;
        }

        risposta = 'no';
      }

      if (this.attesa !== attesa) {
        return;
      }

      if (risposta === 'si') {
        finita(`${attesa.n} ha accettato: sta entrando`);
      } else if (risposta === 'no') {
        finita(`${attesa.n} non può correre adesso`);
        this.chiudiStanza(attesa.nuova);
      } else if (Date.now() > attesa.fine) {
        this.ritira();
        UI.toast(`${attesa.n} non ha risposto`);
        this.chiudiStanza(attesa.nuova);
        this.mostra();
      }
    });
  },

  // toglie l'invito mandato, se nessuno ha ancora risposto
  ritira() {
    const { attesa } = this;
    this.attesa = null;

    if (attesa) {
      // Ritirato e non cancellato: per un minuto quel posto non si può rioccupare
      this.prova(() =>
        this.commit([
          {
            update: {
              name: this.documento('inviti', attesa.id),
              fields: { r: { stringValue: 'via' } },
            },
            updateMask: { fieldPaths: ['r'] },
            currentDocument: { exists: true },
          },
        ]),
      );
    }
  },

  // --- sfida ricevuta
  leggiInvito() {
    this.lettoInvito = Date.now();
    return this.prova(async () => {
      let documento;

      try {
        documento = await Classifica.chiedi(
          this.documento('inviti', Conto.dati.u),
          null,
          await Conto.permesso(),
        );
      } catch (e) {
        if (e.message === 'NOT_FOUND') {
          return;
        }

        throw e;
      }

      const { q, ...campi } = documento.fields;
      const { da, n, m, cc, c, r } = Classifica.daCampi(campi);
      const manca = Date.parse(q.timestampValue) + this.INVITO - this.ora();

      if (
        r ||
        manca < 3000 ||
        this.visto === documento.updateTime ||
        this.stato() !== 'libero' ||
        !this.attivo() ||
        !Conto.valido(n || '') ||
        !Object.hasOwn(MODELLI, m) ||
        !/^[a-z]{4}$/.test(c) ||
        Classifica.bloccati.has(n.toLowerCase())
      ) {
        return;
      }

      this.visto = documento.updateTime;
      this.invito = {
        id: da,
        n,
        m,
        cc,
        c,
        ver: documento.updateTime,
        fine: Date.now() + Math.min(manca, this.INVITO),
      };
      const e = document.getElementById('sfida');
      e.querySelector('p').innerHTML =
        `<b>${esc(n)}</b> ti sfida!<small>${MODELLI[m].n}, ${Math.round(cc)} cc</small>`;
      e.hidden = false;
      Snd.ctx && [660, 880].forEach((f, i) => setTimeout(() => Snd.beep(f, 0.15), i * 160));
      navigator.vibrate?.(200);
    });
  },

  chiudiInvito() {
    this.invito = null;
    document.getElementById('sfida').hidden = true;
  },

  async rispondi(r) {
    const { invito } = this;

    if (!invito) {
      return;
    }

    this.chiudiInvito();
    // vale solo per l'invito visto, non per uno arrivato nel frattempo
    const mandata = this.prova(() =>
      this.commit([
        {
          update: {
            name: this.documento('inviti', Conto.dati.u),
            fields: { r: { stringValue: r } },
          },
          updateMask: { fieldPaths: ['r'] },
          currentDocument: { updateTime: invito.ver },
        },
      ]),
    );

    if (r === 'si') {
      if (!(await mandata)) {
        UI.toast(`${invito.n} ha ritirato la sfida`);
        return;
      }

      if (this.stato() === 'libero') {
        UI.go('online');
        UI.entraInStanza(invito.c, false);
      }
    }
  },

  // --- schermata
  mostra() {
    if (UI.pagina !== 'online' || gara) {
      return;
    }

    if (Net.collegamento) {
      UI.aggiornaStanza();
      return;
    }

    // solo l'elenco: chi sta scrivendo un codice non lo perde
    const e = document.getElementById('presenti');

    if (e) {
      e.innerHTML = this.elenco();
    }
  },

  elenco() {
    if (!this.presenti) {
      return (
        `<p class="fine">` +
        (this.errore ? 'Non riesco a vedere chi è online, riprovo fra poco.' : 'Guardo chi c’è…') +
        `</p>`
      );
    }

    const dentro = new Set(Net.piloti.map(pilota => pilota.look.name));
    const altri = this.presenti.filter(voce => !dentro.has(voce.n));

    if (!altri.length) {
      return Net.collegamento
        ? '<p class="fine">Non c’è nessun altro online.</p>'
        : `<p class="fine">Non c’è nessun altro online. Crea una stanza e manda il codice a un ` +
            `amico.</p>`;
    }

    const nomi = { gara: 'In gara', stanza: 'In una stanza', libero: 'Libero' };
    return (
      `<ul class="presenti">` +
      altri
        .map(
          ({ id, n, m, cc, s, g }) =>
            `<li><span><b>${esc(n)}</b><small>${MODELLI[m].n}, ${Math.round(cc)} cc. ` +
            (g === VERSIONE_GIOCO ? nomi[s] || '' : 'Deve aggiornare il gioco') +
            `</small></span>` +
            (this.attesa?.id === id
              ? '<em>Invitato…</em>'
              : s === 'libero' && g === VERSIONE_GIOCO && !this.attesa
                ? pulsante('sfida', Net.collegamento ? 'Invita' : 'Sfida', 'main', id)
                : '') +
            `</li>`,
        )
        .join('') +
      `</ul>`
    );
  },

  // fuori dalla stanza
  sezione() {
    if (!Conto.attivo) {
      return '';
    }

    if (!Conto.nick) {
      return (
        `<h3>Giocatori online</h3><p>Registrati per vedere chi è online e sfidarlo con un tocco.` +
        `</p><div class="row">${pulsante('go', 'Registra il nickname', 'main', 'nick')}</div>`
      );
    }

    if (Conto.daSistemare) {
      return (
        `<h3>Giocatori online</h3><p>Per vedere chi è online e sfidarlo sistema la tua email.</p>` +
        `<div class="row">${pulsante('go', 'Sistema l’email', 'main', 'nick')}</div>`
      );
    }

    const visibile = salvataggio.opt.on !== 0;
    return (
      `<h3>Giocatori online</h3>` +
      (visibile
        ? `<div id="presenti">${this.elenco()}</div>`
        : `<p>Sei nascosto: non ricevi sfide e non vedi chi è online.</p>`) +
      scelte(
        'visibile',
        [
          [1, 'Visibile'],
          [0, 'Non disturbare'],
        ],
        visibile ? 1 : 0,
      )
    );
  },

  // dentro la stanza
  nellaStanza() {
    if (!this.attivo()) {
      return '';
    }

    return (
      (this.attesa
        ? `<p role="status">Aspetto la risposta di <b>${esc(this.attesa.n)}</b>, al massimo un ` +
          `minuto…</p>`
        : '') + (Net.isHost ? `<h3>Invita chi è online</h3>${this.elenco()}` : '')
    );
  },
};

Object.assign(AZIONI, {
  sfida(id) {
    Sfide.sfida(id);
  },

  sfidasi() {
    Sfide.rispondi('si');
  },

  sfidano() {
    Sfide.rispondi('no');
  },

  visibile(scelta) {
    salvataggio.opt.on = +scelta;
    salva();
    Sfide.presenti = null;
    Sfide.lettoElenco = 0;

    if (!+scelta && Sfide.invito) {
      Sfide.rispondi('no');
    }

    Sfide.passo();
    UI.ridisegna();
  },
});
