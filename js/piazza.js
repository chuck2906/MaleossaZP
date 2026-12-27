// Piazza: la chat di tutti i giocatori registrati, su Firestore. I messaggi durano 15 minuti e non
// c'è un archivio: ognuno ha 5 posti che riusa a turno, e chi apre la Piazza cancella quelli
// scaduti. Si legge solo con la pagina aperta, per restare nei limiti gratuiti.
const Piazza = {
  DURA: 15 * 60000,
  MAX: 160,
  POSTI: 5,

  messaggi: [], // {id, u, n, t, q, quando}
  letta: 0,
  inviato: 0,
  posto: (Math.random() * 5) | 0,
  scelto: '',
  caricata: false,
  segnalati: new Set(),

  avvia() {
    if (Conto.attivo) {
      setInterval(() => this.passo(), 1000);
    }
  },

  aperta: () =>
    UI.pagina === 'piazza' && !gara && !UI.inArrivo && !!Conto.nick && !Conto.daSistemare,
  ferma: () => Date.now() - Sfide.mossa > Sfide.FERMO,
  muti: () => salvataggio.opt.muti || [],

  apri() {
    this.letta = 0;
    Classifica.leggiBloccati().catch(() => {});

    if (!this.pulita) {
      this.pulita = 1;
      this.pulisci();
    }
  },

  chiudi() {
    this.messaggi = [];
    this.caricata = false;
    this.scelto = '';
  },

  passo() {
    if (!this.aperta() || document.hidden || fermaSalva) {
      return;
    }

    const ora = Date.now();
    const ferma = this.ferma();

    if (ferma !== this.eraFerma) {
      this.eraFerma = ferma;
      this.mostra();
    }

    if (ferma || this.occupata || ora < (Sfide.pausa || 0)) {
      return;
    }

    const ultimo = Math.max(this.inviato, this.messaggi.at(-1)?.quando || 0);

    // più spesso mentre si parla
    if (ora - this.letta > (ora - ultimo < 120000 ? 5000 : 12000)) {
      this.leggi();
    }
  },

  async interroga(filtro, verso, quanti) {
    return (
      await Classifica.chiedi(
        `${Classifica.RADICE}:runQuery`,
        {
          structuredQuery: {
            from: [{ collectionId: 'piazza' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'q' },
                op: filtro[0],
                value: { timestampValue: new Date(filtro[1]).toISOString() },
              },
            },
            orderBy: [{ field: { fieldPath: 'q' }, direction: verso }],
            limit: quanti,
          },
        },
        await Conto.permesso(),
      )
    )
      .filter(voce => voce.document)
      .map(voce => voce.document);
  },

  async leggi() {
    this.occupata = true;
    const chi = Conto.nick;

    await Sfide.prova(async () => {
      // qualche secondo indietro: due messaggi quasi insieme possono arrivare in ordine diverso
      const da = Math.max(
        Sfide.ora() - this.DURA,
        this.caricata ? (this.messaggi.at(-1)?.q || 0) - 3000 : 0,
      );
      const nuovi = await this.interroga(['GREATER_THAN', da], 'DESCENDING', 50);

      if (Conto.nick !== chi) {
        return;
      }

      const prima = this.messaggi.length;
      let cambiati = !this.caricata;
      this.caricata = true;

      for (const { name, fields } of nuovi) {
        const { u, n, t } = Classifica.daCampi({ u: fields.u, n: fields.n, t: fields.t });
        const id = name.split('/').pop() + fields.q.timestampValue;

        if (Conto.valido(n || '') && !this.messaggi.some(voce => voce.id === id)) {
          this.messaggi.push({
            id,
            posto: name.split('/').pop(),
            u,
            n,
            t: String(t).slice(0, this.MAX),
            q: Date.parse(fields.q.timestampValue),
            quando: Date.now(),
          });
          cambiati = true;
        }
      }

      const scade = Sfide.ora() - this.DURA;
      this.messaggi = this.messaggi
        .filter(voce => voce.q > scade)
        .sort((a, b) => a.q - b.q)
        .slice(-100);

      if (cambiati || this.messaggi.length !== prima) {
        this.mostra();
      }
    });

    this.occupata = false;
    this.letta = Date.now();
    this.stato(Sfide.errore ? 'Collegamento alla Piazza non riuscito, riprovo.' : '');
  },

  pulisci() {
    Sfide.prova(async () => {
      const vecchi = await this.interroga(
        ['LESS_THAN', Sfide.ora() - this.DURA - 60000],
        'ASCENDING',
        20,
      );

      if (vecchi.length) {
        await Sfide.commit(vecchi.map(({ name }) => ({ delete: name })));
      }
    });
  },

  async invia(testo) {
    testo = [...String(testo).replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');

    if (!testo || this.manda || !Conto.nick) {
      return false;
    }

    if (Date.now() - this.inviato < 2000) {
      this.stato('Un messaggio alla volta: aspetta un secondo.');
      return false;
    }

    this.manda = true;
    const { u } = Conto.dati;
    const esito = await Sfide.prova(() =>
      Sfide.commit([
        Sfide.conData(Sfide.documento('piazza', `${u}_${this.posto}`), {
          u,
          n: Conto.nick,
          t: testo,
        }),
      ]),
    );
    this.manda = false;

    if (!esito) {
      this.stato(
        Sfide.errore === 'PERMISSION_DENIED'
          ? 'Messaggio non accettato: aspetta qualche secondo e riprova.'
          : 'Messaggio non inviato: controlla internet e riprova.',
      );
      return false;
    }

    this.posto = (this.posto + 1) % this.POSTI;
    this.inviato = Date.now();
    this.letta = 0;
    return true;
  },

  // Resta a chi gestisce il gioco anche dopo i 15 minuti: le regole di Firestore controllano che il
  // testo sia proprio quello del messaggio. 5 posti a testa, come per i messaggi
  async segnala(id) {
    const voce = this.messaggi.find(altra => altra.id === id);

    if (!voce || this.manda) {
      return;
    }

    this.manda = true;
    const { u } = Conto.dati;
    const posto = `${u}_${(this.turno = ((this.turno ?? this.posto) + 1) % this.POSTI)}`;
    const esito = await Sfide.prova(() =>
      Sfide.commit([
        Sfide.conData(Sfide.documento('segnalazioni', posto), {
          da: u,
          p: voce.posto,
          u: voce.u,
          n: voce.n,
          t: voce.t,
        }),
      ]),
    );
    this.manda = false;

    if (esito) {
      this.segnalati.add(id);
      this.scelto = '';
      this.mostra();
    }

    this.stato('');
    UI.toast(
      esito
        ? 'Segnalato a chi gestisce il gioco. Grazie.'
        : 'Segnalazione non riuscita: il messaggio potrebbe essere già sparito.',
    );
  },

  // --- schermata
  stato(testo) {
    const e = document.getElementById('pzmsg');

    if (e && e.textContent !== testo) {
      e.textContent = testo;
    }
  },

  // solo i messaggi: quello che si sta scrivendo resta
  mostra() {
    const e = document.getElementById('pzlog');

    if (!e || !this.aperta()) {
      return;
    }

    const s = e.closest('.scroller');
    const inFondo = s.scrollHeight - s.scrollTop - s.clientHeight < 90;
    e.innerHTML = this.righe();

    if (inFondo) {
      s.scrollTop = 1e6;
    }
  },

  righe() {
    if (!this.caricata) {
      return '<li class="nota">Arrivo in Piazza…</li>';
    }

    const muti = this.muti();
    const voci = this.messaggi.filter(
      ({ u, n }) => !muti.includes(u) && !Classifica.bloccati.has(n.toLowerCase()),
    );
    return (
      (voci.length
        ? voci
            .map(({ id, posto, u, n, t, q }) => {
              const mio = u === Conto.dati.u;
              const ore = new Date(q - Sfide.scarto).toLocaleTimeString('it-IT', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                `<li${mio ? ' class="me"' : ''}>` +
                (mio
                  ? '<b>Tu</b>'
                  : `<button data-a="pznome" data-v="${esc(id)}">${esc(n)}</button>`) +
                `<time>${ore}</time><p>${esc(t)}</p>` +
                (this.scelto === id
                  ? `<div class="row">${pulsante('pzmuto', 'Nascondi i messaggi di ' + esc(n), '', u)}` +
                    (this.segnalati.has(id) || Capo.suo()
                      ? ''
                      : pulsante('pzsegnala', 'Segnala il messaggio', '', id)) +
                    (Capo.suo()
                      ? pulsante('gmessaggio', 'Cancella il messaggio', '', posto) +
                        pulsante('gzittisci', 'Blocca ' + esc(n), '', n)
                      : '') +
                    `</div>`
                  : '') +
                `</li>`
              );
            })
            .join('')
        : '<li class="nota">In Piazza non parla nessuno da un po’. Comincia tu!</li>') +
      (this.ferma() ? '<li class="nota">In pausa: tocca lo schermo per riprendere.</li>' : '')
    );
  },
};

Object.assign(UI, {
  piazza() {
    const testata = `<section class="panel piazza">${intestazione('Piazza')}`;

    if (Conto.daSistemare) {
      return (
        testata +
        `<div class="scroller"><p>Per leggere e scrivere in Piazza sistema la tua email.</p>` +
        `<div class="row">${pulsante('go', 'Sistema l’email', 'main', 'nick')}</div></div></section>`
      );
    }

    if (!Conto.attivo || !Conto.nick) {
      return (
        testata +
        `<div class="scroller"><p>La Piazza è la chat di tutti i giocatori. Per leggere e scrivere ` +
        `serve un nickname.</p>` +
        (Conto.attivo
          ? `<div class="row">${pulsante('go', 'Registra il nickname', 'main', 'nick')}</div>`
          : '') +
        `</div></section>`
      );
    }

    const muti = Piazza.muti().length;
    return (
      testata +
      `<div class="scroller"><p class="fine">I messaggi li leggono tutti i registrati e spariscono ` +
      `dopo 15 minuti. Non scrivere numeri di telefono o altri dati personali. Per segnalare un ` +
      `messaggio tocca il nome di chi l’ha scritto.` +
      (muti
        ? ` <button class="link" data-a="pztutti">Mostra di nuovo chi hai nascosto (${muti})</button>`
        : '') +
      `</p><ol id="pzlog" role="log" aria-live="polite">${Piazza.righe()}</ol></div>` +
      `<p id="pzmsg" role="status"></p><form id="pzform"><input id="pzin" type="text" ` +
      `maxlength="${Piazza.MAX}" autocomplete="off" enterkeyhint="send" aria-label="Messaggio" ` +
      `placeholder="Scrivi a tutti"><button class="main">Invia</button></form></section>`
    );
  },
});

Object.assign(AZIONI, {
  // toccare un nome mostra cosa si può fare
  pznome(id) {
    Piazza.scelto = Piazza.scelto === id ? '' : id;
    Piazza.mostra();
  },

  pzsegnala: id => Piazza.segnala(id),

  pzmuto(u) {
    salvataggio.opt.muti = [...Piazza.muti().filter(altro => altro !== u), u].slice(-50);
    salva();
    Piazza.scelto = '';
    UI.ridisegna();
  },

  pztutti() {
    delete salvataggio.opt.muti;
    salva();
    UI.ridisegna();
  },
});

document.addEventListener('submit', async e => {
  if (e.target.id !== 'pzform') {
    return;
  }

  e.preventDefault();
  const casella = document.getElementById('pzin');
  const testo = casella.value;

  if ((await Piazza.invia(testo)) && casella.value === testo) {
    casella.value = '';
    casella.closest('.panel').querySelector('.scroller').scrollTop = 1e6;
  }
});
