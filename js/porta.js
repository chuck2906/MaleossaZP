// Gioco privato: quando è chiuso gioca solo chi è stato ammesso da chi gestisce il gioco, riconosciuto
// dal codice utente. Gli altri trovano la pagina "porta": accesso, richiesta e risposta. Finché non
// sono ammessi UI.go non fa aprire altro e non parte niente di quello che legge o scrive online.
// Il controllo vero lo fanno le regole di Firestore (strumenti/firestore.rules), con le stesse schede:
//   gestione/porta {c}: 'si' chiuso, 'no' aperto a tutti
//   amici/{utente} {n, s, da}: 'si' ammesso, 'no' escluso, 'rif' richiesta rifiutata
//   richieste/{utente} {n, t}: chi chiede di entrare
// Il pannello è in js/amici.js.
const Porta = {
  FILE: 'zip27d',
  VALE: 7 * 864e5, // senza rete chi era già dentro su questo dispositivo gioca ancora sette giorni
  OGNI: 3e5, // ogni quanto si ricontrolla
  OGNI_ATTESA: 6e4, // e per chi aspetta una risposta

  // esito dell'ultimo controllo: dentro, fuori (senza accesso), chiedi, attesa, rif, rete
  stato: 'rete',
  chi: '', // l'utente a cui si riferisce
  chiusa: false,
  da: 0, // da quando valgono i suoi tempi, se è stato riammesso
  sicuro: 0, // ultimo sì arrivato dal server
  visto: 0,
  pronto: false,

  LIBERE: ['porta', 'nick', 'privacy'],
  aperta: () =>
    !Conto.attivo || (Porta.stato === 'dentro' && (!Porta.chiusa || Porta.chi === Conto.dati.u)),
  ferma: pagina => !Porta.aperta() && !Porta.LIBERE.includes(pagina),

  // chi ha fatto l'accesso, anche se il nickname non ce l'ha ancora
  io() {
    if (Conto.nick) {
      return { u: Conto.dati.u, n: Conto.nick, permesso: () => Conto.permesso() };
    }

    const { sospeso } = Conto;
    return sospeso && !sospeso.conferma
      ? { u: sospeso.u, n: sospeso.nick || '', permesso: () => Conto.permessoSospeso() }
      : null;
  },

  async guarda() {
    let porta;

    try {
      porta = await Conto.documento('gestione/porta');
    } catch (e) {
      // le regole che la conoscono non sono ancora pubblicate: è aperto a tutti
      if (e.message !== 'PERMISSION_DENIED') {
        return 'rete';
      }
    }

    this.chiusa = porta?.c === 'si';

    if (!this.chiusa) {
      this.da = 0;
      return 'dentro';
    }

    const io = this.io();

    if (!io) {
      return 'fuori';
    }

    try {
      // la scheda la legge solo il suo utente: se il server risponde è davvero lui
      const permesso = await io.permesso();
      const scheda = await Conto.documento('amici/' + io.u, permesso);

      if (scheda?.s === 'si' || io.u === Capo.ACCOUNT) {
        if (!Conto.nick) {
          const suo = await Conto.documento('utenti/' + io.u, permesso);

          if (!suo || Conto.sospeso?.u !== io.u) {
            return 'rete';
          }

          Conto.entra(suo.n);
        }

        this.da = scheda?.da || 0;
        return 'dentro';
      }

      if (scheda?.s === 'rif') {
        return 'rif';
      }

      return (await Conto.documento('richieste/' + io.u, permesso)) ? 'attesa' : 'chiedi';
    } catch (e) {
      if (!Conto.nick) {
        Conto.scaduto(e);
      }

      return this.io() ? 'rete' : 'fuori';
    }
  },

  // Un controllo alla volta. Se manca il collegamento resta quello di prima, finché vale
  controlla() {
    return (this.lavoro ||= (async () => {
      const chi = this.io()?.u;
      const stato = await this.guarda();
      this.visto = Date.now();
      this.lavoro = null;

      // intanto è entrato o uscito: vale per un altro
      if (this.io()?.u !== chi) {
        return this.controlla();
      }

      if (stato === 'rete' && this.aperta() && Date.now() - this.sicuro < this.VALE) {
        return;
      }

      this.stato = stato;
      this.chi = chi || '';

      if (stato === 'dentro') {
        this.sicuro = Date.now();
      }

      this.conserva();
      this.applica();
    })());
  },

  conserva() {
    try {
      if (this.stato === 'dentro') {
        const { chi: u, chiusa: c, sicuro: q, da } = this;
        const testo = JSON.stringify({ u, c, q, da });
        localStorage.setItem(this.FILE, sigillo(testo) + testo);
      } else if (this.stato !== 'rete') {
        localStorage.removeItem(this.FILE);
      }
    } catch (e) {}
  },

  ricorda() {
    try {
      const testo = localStorage.getItem(this.FILE);
      const dati = testo.slice(testo.indexOf('{'));
      const { u, c, q, da } = JSON.parse(dati);

      if (testo === sigillo(dati) + dati && Date.now() - q < this.VALE && q <= Date.now()) {
        Object.assign(this, { stato: 'dentro', chi: u, chiusa: c, sicuro: q, da: da || 0 });
      }
    } catch (e) {}
  },

  // Prima del gioco. Chi è entrato da poco non aspetta: il controllo si fa mentre gioca
  async avvia() {
    if (!Conto.attivo) {
      return;
    }

    this.ricorda();
    const controllo = this.controlla();

    if (!this.aperta()) {
      await controllo;
    }
  },

  avviaDopo() {
    this.pronto = true;

    if (Conto.attivo) {
      setInterval(() => this.passo(), 2000);
    }

    this.applica();
  },

  // mai a metà di una gara o dentro una stanza: si aspetta che finisca
  occupato: () => !!(gara || UI.inArrivo || Net.collegamento),

  entra: () => UI.go(UI.codiceInvito ? 'online' : 'home'),

  // apre o chiude il gioco quando cambia qualcosa
  applica() {
    if (!this.pronto) {
      return;
    }

    if (this.aperta()) {
      document.body.classList.remove('chiuso');
      this.servizi();

      if (UI.pagina === 'porta') {
        this.entra();
        Nuvola.allinea().then(() => Classifica.aggiornaMia());

        if (this.chiusa) {
          UI.toast('Sei dentro: buona gara!');
        }
      }

      return;
    }

    if (this.occupato()) {
      return;
    }

    // dietro l'ingresso non si vede nemmeno lo scooter
    document.body.classList.add('chiuso');

    if (!this.LIBERE.includes(UI.pagina)) {
      Sfide.sparisci();
      Sfide.presenti = null;
      Piazza.chiudi();
      Classifica.tabelle.clear();
      document.getElementById('avviso').hidden = true;
      UI.go('porta');
    } else if (UI.pagina === 'porta' && !Aggiorna.scrive()) {
      UI.ridisegna();
    }
  },

  // quello che serve solo a chi gioca
  servizi() {
    if (this.avviati) {
      return;
    }

    this.avviati = true;
    avviaCloud();
    Classifica.avvia();
    Avviso.avvia().catch(() => {});
    Sfide.avvia();
    Piazza.avvia();
    Amici.conta();
  },

  passo() {
    if (document.hidden || this.occupato() || fermaSalva) {
      return;
    }

    if (!this.aperta() && !this.LIBERE.includes(UI.pagina)) {
      this.applica();
    }

    // uscito dall'account, o entrato con un altro
    const altro = this.stato === 'dentro' && !this.aperta();
    const ogni = ['attesa', 'rete'].includes(this.stato) ? this.OGNI_ATTESA : this.OGNI;

    if (altro || Date.now() - this.visto > ogni) {
      this.controlla();
      Amici.conta();
    }
  },

  // Dà il messaggio d'errore, o niente
  async chiedi(nick, testo) {
    const io = this.io();
    const n = Conto.nick || nick;
    const t = testo.replace(/\s+/g, ' ').trim().slice(0, 60);

    if (!io) {
      return Conto.ERRORI.RETE;
    }

    if (!Conto.valido(n)) {
      return Conto.COME;
    }

    if (t.length < 2) {
      return 'Scrivi chi sei: serve a farti riconoscere.';
    }

    if (Conto.daSistemare) {
      return 'Prima cambia l’email: tocca “Il tuo account”.';
    }

    try {
      let permesso = await io.permesso();

      // chi si era registrato nei primi giorni non l'aveva confermata
      if (!Conto.confermata) {
        Conto.scade = 0;
        permesso = await io.permesso();
      }

      if (!Conto.confermata) {
        await Conto.chiedi(
          FIREBASE.accesso + 'sendOobCode',
          { requestType: 'VERIFY_EMAIL', idToken: permesso },
          { 'x-firebase-locale': 'it' },
        );
        return 'Prima conferma l’email: tocca il collegamento che ti abbiamo mandato, poi riprova.';
      }

      await Sfide.commit([Sfide.conData(Sfide.documento('richieste', io.u), { n, t })], {
        permesso,
      });

      if (!Conto.nick && Conto.sospeso) {
        Conto.sospeso.nick = n;
      }

      this.stato = 'attesa';
      return '';
    } catch (e) {
      if (e.message === 'PERMISSION_DENIED') {
        return Conto.nick
          ? 'Richiesta non riuscita: riprova fra un minuto.'
          : 'Questo nickname è già preso, o la richiesta è già partita: provane un altro.';
      }

      return Conto.spiega(e);
    }
  },
};

Object.assign(UI, {
  porta() {
    const messaggio = `<p id="pmsg" role="status">${esc(this.messaggioPorta || '')}</p>`;
    this.messaggioPorta = '';
    const io = Porta.io();
    const nome = Conto.nick || io?.n || '';
    const testo = {
      fuori:
        `<p>Entra solo chi è stato ammesso da <b>chuck2906</b>. Accedi o registrati per ` +
        `chiedere l’accesso.</p><p class="fine">Se giocavi già non perdi niente: garage, soldi e ` +
        `tempi li ritrovi quando entri.</p>${messaggio}<div class="row">` +
        pulsante('pregistra', 'Accedi', 'main', '0') +
        pulsante('pregistra', 'Registrati', '', '1') +
        `</div>`,
      chiedi:
        `<p>${Conto.nick ? `Ciao <b>${esc(Conto.nick)}</b>. ` : ''}Per giocare serve il via libera ` +
        `di <b>chuck2906</b>.</p><div class="cols accesso">` +
        (Conto.nick
          ? ''
          : `<label>Nickname<input id="pnome" type="text" maxlength="16" autocapitalize="off" ` +
            `autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(nome)}"></label>`) +
        `<label>Chi sei?<input id="pchi" type="text" maxlength="60" autocomplete="off" ` +
        `placeholder="Peppe, amico di Altofonte"></label></div>${messaggio}<div class="row">` +
        `${pulsante('pmanda', 'Chiedi l’accesso', 'main')}</div>` +
        `<p class="fine">Lo legge solo chi gestisce il gioco e si cancella quando ti risponde.` +
        `${Conto.nick ? '' : ' Il nickname non si può cambiare.'}</p>`,
      attesa:
        `<p class="esito">Richiesta in attesa</p><p>${esc(nome)}, <b>chuck2906</b> non ha ancora ` +
        `risposto. Appena ti ammette il gioco si apre da solo.</p>${messaggio}` +
        `<div class="row">${pulsante('pprova', 'Controlla adesso', 'main')}</div>`,
      rif:
        `<p class="esito">Richiesta rifiutata</p><p>${esc(nome)}, chi gestisce il gioco non ti ha ` +
        `ammesso.</p>${messaggio}`,
      rete:
        `<p class="esito">Non riesco a controllare l’accesso</p><p>Guarda se internet funziona e ` +
        `riprova.</p>${messaggio}<div class="row">${pulsante('pprova', 'Riprova', 'main')}</div>`,
    }[Porta.stato === 'dentro' ? 'rete' : Porta.stato];
    return (
      `<section class="panel"><header><h1>Gioco privato</h1></header><div class="scroller">` +
      `${testo}<div class="row">` +
      (Conto.nick ? pulsante('go', 'Il tuo account', '', 'nick') : '') +
      (io ? pulsante('pesci', 'Esci') : '') +
      `${pulsante('go', 'Privacy e regole', '', 'privacy')}</div></div></section>`
    );
  },
});

Object.assign(AZIONI, {
  pregistra(nuovo) {
    UI.nickNuovo = !!+nuovo;
    UI.go('nick');
  },

  async pmanda() {
    const riga = document.getElementById('pmsg');

    if (Conto.occupato) {
      return;
    }

    Conto.occupato = true;
    riga.textContent = 'Un attimo…';
    const errore = await Porta.chiedi(
      document.getElementById('pnome')?.value.trim(),
      document.getElementById('pchi').value,
    );
    Conto.occupato = false;

    if (errore) {
      riga.textContent = errore;
    } else if (UI.pagina === 'porta') {
      document.activeElement?.blur();
      UI.ridisegna();
    }
  },

  async pprova() {
    document.getElementById('pmsg').textContent = 'Un attimo…';
    await Porta.controlla();

    if (UI.pagina === 'porta') {
      UI.messaggioPorta = Porta.stato === 'attesa' ? 'Ancora nessuna risposta.' : '';
      UI.ridisegna();
    }
  },

  // chi non è dentro non ha niente da salvare online: i progressi restano su questo dispositivo
  pesci() {
    if (Conto.nick) {
      Conto.esci();
    } else {
      Conto.lascia();
    }

    Porta.stato = 'fuori';
    UI.ridisegna();
  },
});
