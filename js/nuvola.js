// Progressi salvati online insieme al nickname: garage, motori, ricambi, soldi, tempi e record.
// Restano sempre anche nel browser. Ogni scrittura dice da quale versione è partita: se intanto un
// altro dispositivo ne ha salvata una diversa non si sovrascrive niente, sceglie il giocatore.
const Nuvola = {
  OGNI: 60000, // millisecondi fra due salvataggi: le scritture gratuite hanno un limite
  scelta: null, // progressi online diversi da quelli di qui, in attesa della scelta
  conferma: '',
  errore: '',
  quando: 0,
  letto: 0,
  timer: 0,

  documento: () => `${Classifica.RADICE}/salvataggi/${Conto.dati.u}`,

  // Cosa conta come progresso. Volume, grafica e aiuti sono di ogni dispositivo
  impronta: dati =>
    sigillo(JSON.stringify({ ...dati, at: 0, cz: undefined, opt: { pub: dati.opt?.pub } })),

  adesso() {
    riponiScooter();
    return this.impronta(salvataggio);
  },

  avvia() {
    if (!Conto.attivo) {
      return;
    }

    // All'apertura i controlli possono sistemare qualcosa: non è una modifica del giocatore
    const comEra = leggiSalvataggio('zip27b');
    this.avvio = comEra ? this.impronta(comEra) : '';
    this.sistemato = this.adesso();
    dopoSalva = () => this.prenota();

    if (Conto.dati.preso) {
      delete Conto.dati.preso;
      Conto.conserva();
      UI.toast('Ecco i tuoi progressi salvati online');
    }

    this.allinea();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.manda();
      } else if (Date.now() - this.letto > this.OGNI) {
        this.allinea();
      }
    });
  },

  // niente è cambiato qui dall'ultima volta che era uguale a quello online
  pulito() {
    const ora = this.adesso();
    return (
      ora === Conto.dati.imp || (ora === this.sistemato && this.avvio === Conto.dati.imp && !!ora)
    );
  },

  agliInizi: dati =>
    dati.money <= 2800 &&
    !dati.sfide &&
    !dati.vinti?.length &&
    !Object.keys(dati.tempi || {}).length &&
    Recupero.scooter(dati).every(scooter => Recupero.diSerie(scooter)),

  // Un garage appena iniziato non sostituisce mai da solo quello online, a meno che il giocatore
  // abbia scelto “Ricomincia da zero” (azz)
  sospetto() {
    return this.agliInizi(salvataggio) && !Conto.dati.azz;
  },

  // una richiesta alla volta
  inCoda(lavoro) {
    return (this.coda = (this.coda || Promise.resolve()).then(async () => {
      // Mentre la pagina si riapre in memoria ci sono ancora i progressi di prima: scriverli
      // cancellerebbe quelli appena presi
      if (!Conto.nick || fermaSalva || !Porta.aperta()) {
        return;
      }

      try {
        await lavoro();
        this.errore = '';
      } catch (e) {
        this.errore = e.message;
      }

      this.mostra();
    }));
  },

  prenota() {
    if (!Conto.nick || this.timer) {
      return;
    }

    this.timer = setTimeout(
      () => {
        this.timer = 0;

        if (gara) {
          this.prenota();
        } else {
          this.manda();
        }
      },
      Math.max(4000, this.quando + this.OGNI - Date.now()),
    );
  },

  manda() {
    return this.inCoda(async () => {
      if (gara || this.scelta || this.pulito()) {
        return;
      }

      if (Conto.dati.ver && !this.sospetto()) {
        await this.scrivi();
      } else {
        await this.confronta();
      }
    });
  },

  allinea() {
    return this.inCoda(() => this.confronta()).then(() => Avviso.ritira().catch(() => {}));
  },

  async leggi() {
    this.letto = Date.now();
    let documento;

    try {
      documento = await Classifica.chiedi(this.documento(), null, await Conto.permesso());
    } catch (e) {
      if (e.message === 'NOT_FOUND') {
        return null;
      }

      throw e;
    }

    const { j, g } = Classifica.daCampi({ j: documento.fields.j, g: documento.fields.g });
    return { ver: documento.updateTime, g, dati: apriSigillo(j) };
  },

  async confronta(riprova) {
    if (this.scelta || Aggiorna.occupato()) {
      return;
    }

    const chi = Conto.nick;
    const online = await this.leggi();

    if (Conto.nick !== chi || fermaSalva || Aggiorna.occupato()) {
      return;
    }

    if (!online) {
      delete Conto.dati.ver;
      await this.scrivi(riprova);
      return;
    }

    // salvati da una versione più nuova del gioco: questa non conosce tutti i ricambi
    if (online.g > VERSIONE_GIOCO) {
      Aggiorna.controlla();
      throw new Error('VERSIONE');
    }

    if (online.ver === Conto.dati.ver || !online.dati) {
      Conto.dati.ver = online.ver;

      if (online.dati && !this.pulito() && this.sospetto() && !this.agliInizi(online.dati)) {
        this.prendi(online);
      } else if (!this.pulito()) {
        await this.scrivi(riprova);
      }

      return;
    }

    if (this.impronta(online.dati) === this.adesso()) {
      this.pari(online.ver);
    } else if (this.pulito() || this.sospetto()) {
      this.prendi(online);
    } else {
      this.scelta = online;
      this.conferma = '';
      UI.go('nick');
    }
  },

  pari(ver, imp = this.adesso()) {
    Conto.dati.ver = ver;
    Conto.dati.imp = imp;
    delete Conto.dati.azz;
    Conto.conserva();
  },

  async scrivi(riprova) {
    if (fermaSalva) {
      return;
    }

    const chi = Conto.nick;
    const { ver } = Conto.dati;
    // cz: progressi già salvati online almeno una volta
    salvataggio.cz = 1;
    salva();
    const imp = this.impronta(salvataggio);
    const testo = JSON.stringify(salvataggio);

    try {
      const { writeResults } = await Classifica.chiedi(
        `${Classifica.RADICE}:commit`,
        {
          writes: [
            {
              update: {
                name: this.documento(),
                fields: {
                  j: { stringValue: sigillo(testo) + testo },
                  g: { integerValue: String(VERSIONE_GIOCO) },
                },
              },
              updateTransforms: [{ fieldPath: 'q', setToServerValue: 'REQUEST_TIME' }],
              currentDocument: ver ? { updateTime: ver } : { exists: false },
            },
          ],
        },
        await Conto.permesso(),
      );

      if (Conto.nick === chi) {
        this.quando = Date.now();
        this.pari(writeResults[0].updateTime, imp);
      }
    } catch (e) {
      if (riprova || !/FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED/.test(e.message)) {
        throw e;
      }

      // un altro dispositivo ha salvato nel frattempo
      delete Conto.dati.ver;
      await this.confronta(true);
    }
  },

  // Mette i progressi scelti al posto di quelli di qui e riapre il gioco, così li ricontrolla Guardia
  riapri(dati, ver, imp) {
    const testo = JSON.stringify(dati);

    // i progressi di prima restano da parte in zip27p, nel caso servisse recuperarli
    try {
      localStorage.setItem('zip27p', localStorage.getItem('zip27') || '');
    } catch (e) {}

    try {
      localStorage.setItem('zip27', sigillo(testo) + testo);
    } catch (e) {
      UI.toast('Il browser non ha spazio per salvare');
      return;
    }

    fermaSalva = true;
    Conto.dati.preso = 1;
    this.pari(ver, imp);
    location.reload();
  },

  prendi({ dati, ver }) {
    const nuovo = {
      ...dati,
      cz: 1,
      posta: null,
      opt: {
        ...dati.opt,
        ...(!this.agliInizi(salvataggio) && salvataggio.opt),
        pub: dati.opt?.pub,
      },
    };
    Conto.dati.dal = 0;
    this.riapri(nuovo, ver, this.impronta(nuovo));
  },

  // I soldi si sommano solo la prima volta. Due copie degli stessi progressi andate avanti ognuna per
  // conto suo hanno in comune quasi tutto: lì vale la cassa più ricca
  insieme() {
    return Recupero.unisci(this.scelta.dati, salvataggio, !salvataggio.cz);
  },

  mostra() {
    if (
      ['nick', 'home'].includes(UI.pagina) &&
      !gara &&
      !fermaSalva &&
      !/INPUT|SELECT/.test(document.activeElement?.tagName || '')
    ) {
      UI.ridisegna();
    }
  },

  // --- schermata
  riassunto(dati) {
    const tempi = Object.values(dati.tempi || {}).flat().length;
    const ricambi = Object.values(dati.owned || {}).flat().length;
    return (
      `<b>${Recupero.scooter(dati).length} scooter</b>, ${euro(dati.money)} in cassa, ` +
      `${ricambi} ricambi, ${tempi} ${tempi === 1 ? 'tempo' : 'tempi'}` +
      (dati.at
        ? `<small>Ultima modifica: ${new Date(dati.at).toLocaleString('it-IT', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}</small>`
        : '')
    );
  },

  stato() {
    if (this.errore) {
      return this.errore === 'VERSIONE'
        ? 'Hai salvato con una versione più nuova del gioco: ricarica la pagina.'
        : 'Non riesco a salvare online: riprovo da solo. Intanto è tutto su questo dispositivo.';
    }

    return this.pulito() ? 'Tutto salvato online.' : 'Salvataggio in corso…';
  },

  bivio() {
    const { dati } = this.scelta;
    const troppi = this.insieme().fuori;
    const doppia = (azione, testo, avviso) =>
      this.conferma === azione
        ? `<p>${avviso}</p><div class="row">${pulsante(azione, 'Conferma', 'bad')}` +
          `${pulsante('nvconf', 'Annulla')}</div>`
        : `<div class="row">${pulsante('nvconf', testo, '', azione)}</div>`;
    return (
      `<p>Hai progressi diversi su questo dispositivo e online. Quali tieni?</p>` +
      `<ul class="bivio"><li><h3>Qui</h3>${this.riassunto(salvataggio)}</li>` +
      `<li><h3>Online</h3>${this.riassunto(dati)}</li></ul>` +
      (troppi
        ? `<p>Per unirli servono ${troppi} posti in più in garage: ce ne sono 14. Vendi qualche ` +
          `scooter qui e torna in questa pagina.</p>`
        : `<div class="row">${pulsante('nvunisci', 'Unisci tutto', 'main')}</div>` +
          `<p class="fine">Scooter, ricambi e tempi dei due insieme. ` +
          (salvataggio.cz
            ? 'Per i soldi vale la cassa più ricca.'
            : 'I soldi si sommano, tranne bonus e buoni già presi.') +
          `</p>`) +
      doppia(
        'nvonline',
        'Tieni solo quelli online',
        'I progressi di questo dispositivo vengono cancellati.',
      ) +
      doppia('nvqui', 'Tieni solo quelli di qui', 'I progressi salvati online vengono cancellati.')
    );
  },
};

Object.assign(AZIONI, {
  nvconf(azione) {
    Nuvola.conferma = azione || '';
    UI.ridisegna();
  },

  nvunisci() {
    if (Nuvola.scelta) {
      const { fuori, ...dati } = Nuvola.insieme();

      if (!fuori) {
        Nuvola.riapri({ ...dati, cz: 1 }, Nuvola.scelta.ver, '');
      }
    }
  },

  nvonline() {
    if (Nuvola.scelta) {
      Nuvola.prendi(Nuvola.scelta);
    }
  },

  nvqui() {
    if (Nuvola.scelta) {
      Conto.dati.ver = Nuvola.scelta.ver;
      Nuvola.scelta = null;
      Nuvola.manda();
      UI.ridisegna();
    }
  },
});
