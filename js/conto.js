// Registrazione dei giocatori, su Firebase Authentication: nickname, email e password. L'email serve
// per entrare e per recuperare la password, non finisce mai nei dati che gli altri possono leggere.
// Il nickname è unico e non cambia più: Firestore lo prenota in nick/, e utenti/ dice di chi è. La chiave qui sotto è pubblica per natura: chi può scrivere cosa lo decidono le regole in
// strumenti/firestore.rules.
const FIREBASE = {
  progetto: 'maleossazp',
  chiave: 'AIzaSyBoueDXE41IdUCYTtqfLwCDtbh-w7kQhrg',
  accesso: 'https://identitytoolkit.googleapis.com/v1/accounts:',
  rinnovo: 'https://securetoken.googleapis.com/v1/token',
  dati: 'https://firestore.googleapis.com/v1/',
};

const Conto = {
  FILE: 'zip27c',
  attivo: WEB,

  // n: nickname, u: codice dell'utente, e: email, r: gettone per rinnovare l'accesso, dal: da quando valgono i tempi di questo
  // dispositivo, inviati: tempi già in classifica. primo: chi si è registrato qui per primo. ver e
  // imp: progressi online di js/nuvola.js, versione e impronta dell'ultima volta che erano uguali
  dati: {},
  // entrato con l'email ma ancora senza nickname
  sospeso: null,
  gettone: null,
  scade: 0,

  get nick() {
    return this.dati.n || '';
  },

  avvia() {
    try {
      this.dati = JSON.parse(localStorage.getItem(this.FILE)) || {};
    } catch (e) {}

    if (!this.valido(this.dati.n || '') || !this.dati.r || !this.dati.u) {
      this.dati = { primo: this.dati.primo, imp: this.dati.imp, att: this.dati.att };

      // stava aspettando di confermare l'email, e intanto la pagina si è chiusa
      if (this.dati.att?.r && this.dati.att.u) {
        // o l'ha già confermata e aspetta di essere ammesso (js/porta.js)
        const { ok, ...att } = this.dati.att;
        this.sospeso = ok ? att : { ...att, conferma: 1 };
      }
    }

    this.fissaNome();
  },

  conserva() {
    try {
      localStorage.setItem(this.FILE, JSON.stringify(this.dati));
    } catch (e) {}
  },

  // il nome in gara e online è il nickname
  fissaNome() {
    if (this.nick && salvataggio.name !== this.nick) {
      salvataggio.name = this.nick;
      salva();
      garage?.refresh();
    }
  },

  valido: nick => /^[a-z0-9][a-z0-9_]{1,14}[a-z0-9]$/i.test(nick),

  async chiedi(indirizzo, corpo, intestazioni) {
    let risposta;

    try {
      risposta = await fetch(indirizzo + '?key=' + FIREBASE.chiave, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...intestazioni },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout?.(15000),
      });
    } catch (e) {
      throw new Error('RETE');
    }

    const dati = await risposta.json().catch(() => ({}));

    if (!risposta.ok) {
      throw new Error(String(dati.error?.message || 'RETE').split(' ')[0]);
    }

    return dati;
  },

  ERRORI: {
    PRESO: 'Questo nickname è già preso: scegline un altro.',
    EMAIL_EXISTS: 'Questa email è già registrata: premi “Sono già registrato”.',
    INVALID_EMAIL: 'Controlla l’email: non sembra scritta bene.',
    PERMISSION_DENIED: 'Registrazione rifiutata: controlla di aver confermato l’email e riprova.',
    INVALID_LOGIN_CREDENTIALS: 'Email o password sbagliate.',
    INVALID_PASSWORD: 'Email o password sbagliate.',
    EMAIL_NOT_FOUND: 'Email o password sbagliate.',
    WEAK_PASSWORD: 'La password deve avere almeno 6 caratteri.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Troppi tentativi: riprova fra qualche minuto.',
    USER_DISABLED: 'Questo giocatore è stato bloccato.',
    RETE: 'Collegamento non riuscito: controlla internet e riprova.',
  },

  spiega(e) {
    return this.ERRORI[e.message] || 'Non riuscito (' + e.message + '). Riprova più tardi.';
  },

  // Registrazione (nuovo) o accesso da un altro dispositivo. Dà il messaggio d'errore, o niente
  async accedi(nuovo, { nick, email, password }) {
    if (nuovo && !this.valido(nick)) {
      return this.COME;
    }

    if (nuovo ? Email.problema(email) : !Email.scritta(email)) {
      return nuovo ? Email.problema(email) : this.ERRORI.INVALID_EMAIL;
    }

    if (password.length < 6) {
      return this.ERRORI.WEAK_PASSWORD;
    }

    try {
      // prima di creare l'utente, così chi trova il nickname preso ne prova subito un altro
      // a gioco chiuso si sa solo mandando la richiesta
      if (nuovo && !Porta.chiusa && !(await this.libero(nick))) {
        return this.ERRORI.PRESO;
      }

      const dati = await this.chiedi(FIREBASE.accesso + (nuovo ? 'signUp' : 'signInWithPassword'), {
        email,
        password,
        returnSecureToken: true,
      });
      this.ricorda(dati.idToken, dati.expiresIn);
      this.sospeso = { u: dati.localId, e: email, r: dati.refreshToken };

      if (nuovo) {
        this.sospeso.nick = nick;
        return await this.chiediConferma();
      }

      const suo = await this.documento('utenti/' + dati.localId, dati.idToken);

      if (!suo) {
        const problema = Email.problema(email);

        if (problema) {
          this.sospeso = null;
          return problema;
        }

        if (this.confermata && Porta.chiusa) {
          this.aspetta();
          return '';
        }

        return this.confermata
          ? 'Manca solo il nickname: sceglilo qui.'
          : await this.chiediConferma();
      }

      this.entra(suo.n);
      return '';
    } catch (e) {
      return this.spiega(e);
    }
  },

  // L'indirizzo deve esistere davvero: arriva un collegamento da toccare, e solo dopo le regole di
  // Firestore lasciano prendere il nickname. L'attesa si ritrova anche riaprendo il gioco
  async chiediConferma() {
    this.sospeso.conferma = 1;
    const { u, e, r, nick } = this.sospeso;
    this.dati.att = { u, e, r, nick };
    this.conserva();
    return this.mandaConferma();
  },

  async mandaConferma() {
    try {
      await this.chiedi(
        FIREBASE.accesso + 'sendOobCode',
        { requestType: 'VERIFY_EMAIL', idToken: await this.permessoSospeso() },
        { 'x-firebase-locale': 'it' },
      );
      return 'Email mandata. Se non la vedi, guarda nello spam.';
    } catch (e) {
      return this.scaduto(e) || this.spiega(e);
    }
  },

  async permessoSospeso(nuovo) {
    if (nuovo || !this.gettone || Date.now() > this.scade) {
      const { sospeso } = this;
      const dati = await this.chiedi(FIREBASE.rinnovo, {
        grant_type: 'refresh_token',
        refresh_token: sospeso.r,
      });
      sospeso.r = dati.refresh_token;

      if (this.dati.att) {
        this.dati.att.r = sospeso.r;
        this.conserva();
      }

      this.ricorda(dati.id_token, dati.expires_in);
    }

    return this.gettone;
  },

  scaduto(e) {
    if (!/TOKEN_EXPIRED|USER_|INVALID_REFRESH|INVALID_ID_TOKEN/.test(e.message)) {
      return '';
    }

    this.lascia();
    return 'Accesso scaduto: entra di nuovo con email e password.';
  },

  // si ricomincia da capo, con un'altra email
  lascia() {
    this.sospeso = null;
    this.gettone = null;
    delete this.dati.att;
    this.conserva();
  },

  // ha toccato il collegamento? Se sì prende subito il nickname scelto
  async accerta() {
    try {
      await this.permessoSospeso(true);
    } catch (e) {
      return this.scaduto(e) || this.spiega(e);
    }

    if (!this.confermata) {
      return 'Non risulta ancora confermata: apri l’email e tocca il collegamento.';
    }

    const { nick } = this.sospeso;
    delete this.sospeso.conferma;

    if (Porta.chiusa) {
      this.aspetta();
      return '';
    }

    delete this.sospeso.nick;
    return nick ? this.prendiNick(nick) : 'Email confermata. Manca solo il nickname: sceglilo qui.';
  },

  // email confermata, ma il gioco è chiuso: il nickname lo riceve insieme all'accesso
  aspetta() {
    const { u, e, r, nick } = this.sospeso;
    this.dati.att = { u, e, r, nick, ok: 1 };
    this.conserva();
  },

  // Chi si era registrato prima con un indirizzo non accettato: resta fuori da classifica, Piazza e
  // giocatori online finché non lo cambia. I progressi restano suoi
  get daSistemare() {
    return !!this.nick && !!this.dati.e && !Email.accettata(this.dati.e);
  },

  // Firebase cambia l'indirizzo solo quando si tocca il collegamento mandato a quello nuovo. Vuole un
  // accesso recente, per questo serve la password
  async cambiaEmail(email, password) {
    const problema = Email.problema(email);

    if (problema) {
      return problema;
    }

    try {
      const dati = await this.chiedi(FIREBASE.accesso + 'signInWithPassword', {
        email: this.dati.e,
        password,
        returnSecureToken: true,
      });
      await this.chiedi(
        FIREBASE.accesso + 'sendOobCode',
        { requestType: 'VERIFY_AND_CHANGE_EMAIL', idToken: dati.idToken, newEmail: email },
        { 'x-firebase-locale': 'it' },
      );
      this.dati.nuova = email;
      this.conserva();
      return (
        `Ti abbiamo scritto a ${email}. Tocca il collegamento nell’email, poi torna qui ed entra ` +
        `con il nuovo indirizzo e la stessa password.`
      );
    } catch (e) {
      return /LOGIN|PASSWORD/.test(e.message) ? 'Password sbagliata.' : this.spiega(e);
    }
  },

  COME:
    'Il nickname va da 3 a 16 caratteri: lettere senza accento, numeri e _ in mezzo. ' +
    'Niente spazi.',

  // un documento di Firestore, o null se non c'è
  async documento(nome, permesso) {
    try {
      const { fields } = await Classifica.chiedi(`${Classifica.RADICE}/${nome}`, null, permesso);
      return Classifica.daCampi(fields);
    } catch (e) {
      if (e.message === 'NOT_FOUND') {
        return null;
      }

      throw e;
    }
  },

  async libero(nick) {
    return !(await this.documento('nick/' + nick.toLowerCase()));
  },

  // Prenota il nickname per chi è appena entrato. Le due scritture riescono o falliscono insieme
  async prendiNick(nick) {
    if (!this.valido(nick)) {
      return this.COME;
    }

    const scrivi = (nome, campi) => ({
      update: {
        name: `${Classifica.RADICE}/${nome}`,
        fields: Object.fromEntries(Object.entries(campi).map(([k, v]) => [k, { stringValue: v }])),
      },
      currentDocument: { exists: false },
    });

    try {
      if (!(await this.libero(nick))) {
        return this.ERRORI.PRESO;
      }

      const { u } = this.sospeso;
      await Classifica.chiedi(
        `${Classifica.RADICE}:commit`,
        {
          writes: [
            scrivi('nick/' + nick.toLowerCase(), { u, n: nick }),
            scrivi('utenti/' + u, { n: nick }),
          ],
        },
        await this.permessoSospeso(),
      );
      this.entra(nick);
      return '';
    } catch (e) {
      if (e.message === 'UNAUTHENTICATED') {
        this.sospeso = null;
        return 'È passato troppo tempo: entra di nuovo con email e password.';
      }

      return e.message === 'ALREADY_EXISTS' ? this.ERRORI.PRESO : this.spiega(e);
    }
  },

  entra(n) {
    const { u } = this.sospeso;
    const primo = this.dati.primo || u;
    this.dati = {
      n,
      ...this.sospeso,
      primo,
      // chi entra con il telefono di un altro non si prende i suoi tempi
      dal: primo === u ? 0 : Date.now(),
      inviati: {},
      azz: 0,
      // progressi uguali a quelli già salvati online: si possono cambiare senza perdere niente
      imp: this.dati.imp,
    };
    delete this.dati.nick;
    delete this.dati.conferma;
    this.sospeso = null;
    this.leggiEmail();
    this.conserva();
    this.fissaNome();
  },

  // Email con il collegamento per scegliere un'altra password. Firebase non dice se l'indirizzo è
  // registrato, e non lo diciamo nemmeno noi
  async recupera(email) {
    if (!Email.scritta(email)) {
      return 'Scrivi qui sopra la tua email, poi premi di nuovo “Password dimenticata”.';
    }

    try {
      await this.chiedi(
        FIREBASE.accesso + 'sendOobCode',
        { requestType: 'PASSWORD_RESET', email },
        { 'x-firebase-locale': 'it' },
      );
    } catch (e) {
      if (e.message !== 'EMAIL_NOT_FOUND') {
        return this.spiega(e);
      }
    }

    return (
      'Se l’email è registrata, fra poco arriva un messaggio per scegliere un’altra password. ' +
      'Guarda anche nello spam.'
    );
  },

  ricorda(gettone, secondi) {
    this.gettone = gettone;
    this.scade = Date.now() + (+secondi - 120) * 1000;
    this.leggiEmail();
  },

  // email e conferma sono scritte nel permesso stesso
  leggiEmail() {
    let voce = {};

    try {
      const testo = this.gettone.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      voce = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(testo), c => c.charCodeAt(0))),
      );
    } catch (e) {}

    this.confermata = voce.email_verified === true;

    if (this.nick && voce.email && (voce.user_id || voce.sub) === this.dati.u) {
      const prima = this.daSistemare;
      this.dati.e = voce.email;

      // ora i tempi fatti nel frattempo possono entrare in classifica
      if (prima && !this.daSistemare) {
        this.dati.inviati = {};
      }
    }
  },

  // Il permesso di scrivere, rinnovato quando scade
  async permesso() {
    if (!this.nick) {
      throw new Error('FUORI');
    }

    if (!this.gettone || Date.now() > this.scade) {
      const { r } = this.dati;

      try {
        const dati = await this.chiedi(FIREBASE.rinnovo, {
          grant_type: 'refresh_token',
          refresh_token: r,
        });

        if (this.dati.r !== r) {
          throw new Error('FUORI');
        }

        this.dati.r = dati.refresh_token;
        this.ricorda(dati.id_token, dati.expires_in);
        this.conserva();
      } catch (e) {
        // nickname cancellato o password cambiata: bisogna rientrare
        if (/TOKEN_EXPIRED|USER_|INVALID_REFRESH/.test(e.message) && this.dati.r === r) {
          UI.emailScritta = this.dati.nuova || this.dati.e;
          UI.nickNuovo = false;
          this.esci();
          UI.messaggioNick = 'Accesso scaduto: entra di nuovo con email e password.';
        }

        throw e;
      }
    }

    return this.gettone;
  },

  esci() {
    Sfide.sparisci();
    Sfide.presenti = null;
    Piazza.chiudi();
    this.dati = { primo: this.dati.primo, imp: this.dati.imp };
    Nuvola.scelta = null;
    this.sospeso = null;
    this.gettone = null;
    this.conserva();
  },

  // Tutto quello che il giocatore ha online: nickname, progressi, tempi, messaggi, segnalazioni e
  // l'account con l'email. Firebase vuole un accesso appena fatto, per questo serve la password.
  // Quello che c'è su questo dispositivo resta
  async elimina(password) {
    if (Capo.suo()) {
      return 'L’account che gestisce il gioco non si elimina da qui.';
    }

    try {
      const { u, n, e } = this.dati;
      const { idToken, localId } = await this.chiedi(FIREBASE.accesso + 'signInWithPassword', {
        email: e,
        password,
        returnSecureToken: true,
      });

      if (localId !== u) {
        return 'Esci, entra di nuovo e riprova.';
      }

      Sfide.sparisci();
      const via = nomi =>
        Sfide.commit(
          nomi.map(nome => ({ delete: `${Classifica.RADICE}/${nome}` })),
          { permesso: idToken },
        );
      const posti = [0, 1, 2, 3, 4];

      // un messaggio appena scritto si può cancellare solo dopo 8 secondi
      await via(posti.map(i => `piazza/${u}_${i}`)).catch(async errore => {
        if (errore.message !== 'PERMISSION_DENIED') {
          throw errore;
        }

        await new Promise(fatto => setTimeout(fatto, 9000));
        await via(posti.map(i => `piazza/${u}_${i}`));
      });
      await Classifica.cancellaTempi(u, idToken);
      await via([
        ...['utenti', 'salvataggi', 'online', 'inviti', 'doni'].map(r => `${r}/${u}`),
        `nick/${n.toLowerCase()}`,
        ...posti.map(i => `segnalazioni/${u}_${i}`),
      ]);
      // con le regole vecchie queste schede non si possono toccare, ma nemmeno esistono
      await via([`richieste/${u}`, `amici/${u}`]).catch(() => {});
      await this.chiedi(FIREBASE.accesso + 'delete', { idToken });
      Classifica.tabelle.clear();
      this.esci();
      return '';
    } catch (e) {
      return /LOGIN|PASSWORD/.test(e.message)
        ? 'Password sbagliata.'
        : e.message === 'PERMISSION_DENIED'
          ? 'Eliminazione non riuscita: riprova fra qualche minuto.'
          : this.spiega(e);
    }
  },

  // casella del nome, o il nickname che non si cambia più
  campo(id, etichetta) {
    return this.nick
      ? `<div class="fisso">${etichetta}<b>${esc(this.nick)}</b></div>`
      : `<label>${etichetta}<input id="${id}" data-i="name" maxlength="16" ` +
          `value="${esc(salvataggio.name)}" autocomplete="off"></label>`;
  },
};

Object.assign(UI, {
  riassuntoNick() {
    riponiScooter();
    return Nuvola.riassunto({ ...salvataggio, at: 0 });
  },

  nickNuovo: true,
  messaggioNick: '',

  nick() {
    const testata = `<section class="panel">${intestazione('Nickname')}<div class="scroller">`;
    const messaggio = `<p id="nkmsg" role="status">${esc(this.messaggioNick)}</p>`;
    this.messaggioNick = '';

    if (!Conto.attivo) {
      return (
        testata +
        '<p>Da questa copia non ci si registra. Apri il <a ' +
        'href="https://chuck2906.github.io/MaleossaZP/" target="_blank" rel="noopener">gioco ' +
        'pubblico</a>.</p></div></section>'
      );
    }

    const casella = (id, etichetta, tipo, altro) =>
      `<label>${etichetta}<input id="${id}" type="${tipo}" autocapitalize="off" ` +
      `autocorrect="off" spellcheck="false" ${altro}></label>`;

    if (Conto.nick) {
      return (
        testata +
        `<h2 class="nome">${esc(Conto.nick)}</h2>` +
        messaggio +
        (Classifica.bloccati.has(Conto.nick.toLowerCase())
          ? '<p><b>Sei stato bloccato da chi gestisce il gioco</b>: non compari in classifica, in ' +
            'Piazza e fra i giocatori online. Puoi continuare a giocare da solo.</p>'
          : '') +
        (Conto.daSistemare && !Nuvola.scelta
          ? `<h3>Email da sistemare</h3><p><b>${esc(Conto.dati.e)}</b> non è un indirizzo ` +
            `accettato. Finché non lo cambi resti fuori da classifica, Piazza e giocatori online. ` +
            `Garage, soldi e tempi restano tuoi.</p><div class="cols accesso">` +
            casella(
              'nknuova',
              'Email nuova',
              'email',
              `maxlength="120" autocomplete="email" value="${esc(this.emailNuova || '')}"`,
            ) +
            casella(
              'nkpass',
              'La tua password',
              'password',
              'maxlength="64" autocomplete="current-password"',
            ) +
            `</div><div class="row">${pulsante('nkcambia', 'Cambia email', 'main')}</div>`
          : '') +
        (Nuvola.scelta
          ? Nuvola.bivio()
          : `<h3>I tuoi progressi</h3><p>${this.riassuntoNick()}</p>` +
            (Porta.aperta()
              ? `<p id="nvstato" role="status">${Nuvola.stato()}</p>`
              : '<p>Restano tuoi: si aggiornano online quando vieni ammesso.</p>') +
            `<p class="fine">Si salvano da soli. Su un altro telefono scegli “Sono già ` +
            `registrato” ed entra con email e password: ritrovi tutto.</p>`) +
        `<h3>Il tuo nome</h3><p>È il nome che si vede in gara, online e nella classifica di tutti. Non si può cambiare.</p>` +
        `<p class="fine">Per entrare usi ${esc(Conto.dati.e || '')}. Gli altri giocatori non la vedono.</p>` +
        `<h3>Classifica di tutti</h3>` +
        scelte(
          'pub',
          [
            [1, 'Partecipo'],
            [0, 'Non partecipo'],
          ],
          Classifica.partecipo() ? 1 : 0,
        ) +
        `<p class="fine">Se scegli “Non partecipo” i tuoi tempi vengono tolti dalla classifica. ` +
        `Garage e record restano tuoi.</p><div class="row">` +
        pulsante('go', 'Migliori tempi', 'main', 'tempi') +
        pulsante('nkesci', 'Esci da questo dispositivo') +
        `</div><h3>Elimina account</h3>` +
        (this.eliminaConto
          ? `<p>Spariscono per sempre nickname, email, progressi salvati online, tempi in ` +
            `classifica e messaggi. Il nickname torna libero. Garage e soldi restano solo su ` +
            `questo dispositivo.</p><div class="cols accesso">` +
            casella(
              'nkaddio',
              'La tua password',
              'password',
              'maxlength="64" autocomplete="current-password"',
            ) +
            `</div><p id="nkaddiomsg" role="status"></p><div class="row">` +
            pulsante('nkelimina', 'Elimina per sempre', 'bad') +
            pulsante('nkresta', 'Annulla') +
            `</div>`
          : `<p class="fine">Cancella dal gioco tutti i tuoi dati online.</p><div class="row">` +
            pulsante('nkpensaci', 'Elimina account') +
            pulsante('go', 'Privacy e regole', '', 'privacy') +
            `</div>`) +
        `</div></section>`
      );
    }

    const casellaNick = casella(
      'nknome',
      'Nickname',
      'text',
      `maxlength="16" autocomplete="nickname" value="${esc(this.nickScritto || '')}"`,
    );

    if (Conto.sospeso?.conferma) {
      return (
        testata +
        `<h3>Conferma l’email</h3><p>Abbiamo scritto a <b>${esc(Conto.sospeso.e)}</b>. Apri ` +
        `l’email, tocca il collegamento e torna qui: la registrazione si completa da sola.</p>` +
        messaggio +
        `<div class="row">${pulsante('nkfatto', 'Ho confermato', 'main')}` +
        `${pulsante('nkancora', 'Manda di nuovo')}${pulsante('nkaltra', 'Usa un’altra email')}` +
        `</div><p class="fine">Se non arriva entro qualche minuto guarda nello spam. ` +
        (Porta.aperta()
          ? 'Intanto puoi giocare: i progressi restano su questo dispositivo.'
          : 'I progressi che hai già restano su questo dispositivo.') +
        `</p></div></section>`
      );
    }

    if (Conto.sospeso) {
      return (
        testata +
        `<p>Scegli il nickname: è il nome che vedono tutti.</p>` +
        `<div class="cols accesso">${casellaNick}</div>${messaggio}` +
        `<div class="row">${pulsante('nkvai', 'Conferma', 'main')}</div>` +
        `<p class="fine"><b>Sceglilo bene: non si può cambiare.</b> Da 3 a 16 caratteri, ` +
        `lettere, numeri e _.</p></div></section>`
      );
    }

    const nuovo = this.nickNuovo;
    return (
      testata +
      `<p>Registrati per salvare online garage, motori, ricambi, soldi e tempi: li ritrovi su ` +
      `qualsiasi telefono ed entri nella classifica di tutti.</p>` +
      scelte(
        'nkmodo',
        [
          [1, 'Mi registro'],
          [0, 'Sono già registrato'],
        ],
        nuovo ? 1 : 0,
      ) +
      `<div class="cols accesso">` +
      (nuovo ? casellaNick : '') +
      casella(
        'nkmail',
        'Email',
        'email',
        `maxlength="120" autocomplete="username" value="${esc(this.emailScritta || '')}"`,
      ) +
      casella(
        'nkpass',
        'Password',
        'password',
        `maxlength="64" autocomplete="${nuovo ? 'new-password' : 'current-password'}"`,
      ) +
      `</div>` +
      (nuovo
        ? `<p>Non perdi niente. Si salvano subito: ${this.riassuntoNick()}</p>` +
          `<label class="spunta"><input id="nketa" type="checkbox"${this.etaDetta ? ' checked' : ''}>` +
          `<span>Ho almeno 14 anni, oppure un genitore è d’accordo, e ho letto ` +
          `<button type="button" class="link" data-a="go" data-v="privacy">Privacy e regole</button>` +
          `</span></label>`
        : '') +
      messaggio +
      `<div class="row">${pulsante('nkvai', nuovo ? 'Registrati' : 'Entra', 'main')}` +
      (nuovo ? '' : pulsante('nkpersa', 'Password dimenticata')) +
      `</div>` +
      (nuovo
        ? `<p class="fine"><b>Scegli bene il nickname: non si può cambiare.</b> Da 3 a 16 ` +
          `caratteri, lettere, numeri e _. Lo vedono tutti.</p>` +
          `<p class="fine"><b>Serve un’email vera</b>: ti mandiamo un collegamento per ` +
          `confermarla. Le caselle temporanee non valgono. L’email serve solo per entrare e per recuperare la password. Gli ` +
          `altri giocatori non la vedono; può vederla chi gestisce il gioco. Usa una password ` +
          `che non usi altrove.</p>`
        : '') +
      `</div></section>`
    );
  },

  // registrato o rientrato: si allineano progressi e tempi
  async dentro() {
    this.nickScritto = '';
    await Porta.controlla();

    if (!Porta.aperta()) {
      document.activeElement?.blur();
      this.go('porta');
      return;
    }

    await Nuvola.allinea();
    Classifica.aggiornaMia();

    if (this.pagina === 'nick' && !gara && !fermaSalva) {
      document.activeElement?.blur();
      this.messaggioNick = Nuvola.scelta || Nuvola.errore ? '' : 'Fatto, benvenuto a bordo.';
      this.ridisegna();
    }
  },

  // quello che è scritto nelle caselle, da ritrovare quando la pagina si ridisegna
  leggiCaselle() {
    const testo = id => (document.getElementById(id)?.value || '').trim();
    this.nickScritto = testo('nknome') || this.nickScritto;
    this.emailScritta = testo('nkmail') || this.emailScritta;
    this.etaDetta = document.getElementById('nketa')?.checked ?? this.etaDetta;
    return {
      nick: testo('nknome'),
      email: testo('nkmail'),
      password: document.getElementById('nkpass')?.value || '',
    };
  },

  diNick(testo) {
    const p = document.getElementById('nkmsg');

    if (p) {
      p.textContent = testo;
    }
  },
});

Object.assign(AZIONI, {
  nkmodo(nuovo) {
    UI.leggiCaselle();
    UI.nickNuovo = !!+nuovo;
    UI.ridisegna();
  },

  async nkvai() {
    if (Conto.occupato) {
      return;
    }

    const scritto = UI.leggiCaselle();
    const prima = Conto.sospeso;

    if (!prima && UI.nickNuovo && !UI.etaDetta) {
      UI.diNick('Per registrarti metti la spunta su età e regole.');
      return;
    }

    Conto.occupato = true;
    UI.diNick('Un attimo…');
    const errore = await (prima
      ? Conto.prendiNick(scritto.nick)
      : Conto.accedi(UI.nickNuovo, scritto));
    Conto.occupato = false;

    if (errore) {
      // ora la pagina chiede solo il nickname, o di nuovo l'email
      if (Conto.sospeso !== prima && UI.pagina === 'nick' && !gara) {
        document.activeElement?.blur();
        UI.messaggioNick = errore;
        UI.ridisegna();
      } else {
        UI.diNick(errore);
      }

      return;
    }

    await UI.dentro();
  },

  // controlla se ha toccato il collegamento. da solo: tornando sul gioco, senza dire che manca
  async nkfatto(v, daSolo) {
    if (Conto.occupato || !Conto.sospeso?.conferma) {
      return;
    }

    Conto.occupato = true;

    if (!daSolo) {
      UI.diNick('Un attimo…');
    }

    const errore = await Conto.accerta();
    Conto.occupato = false;

    if (!errore) {
      await UI.dentro();
    } else if (UI.pagina === 'nick' && !gara && (!daSolo || !Conto.sospeso?.conferma)) {
      UI.messaggioNick = errore;
      UI.ridisegna();
    }
  },

  async nkancora() {
    if (Conto.occupato || !Conto.sospeso) {
      return;
    }

    Conto.occupato = true;
    UI.diNick('Un attimo…');
    UI.messaggioNick = await Conto.mandaConferma();
    Conto.occupato = false;
    UI.ridisegna();
  },

  nkaltra() {
    if (!Conto.occupato) {
      UI.nickScritto = Conto.sospeso?.nick || UI.nickScritto;
      UI.emailScritta = '';
      UI.nickNuovo = true;
      Conto.lascia();
      UI.ridisegna();
    }
  },

  async nkcambia() {
    if (Conto.occupato) {
      return;
    }

    UI.emailNuova = (document.getElementById('nknuova')?.value || '').trim();
    const password = document.getElementById('nkpass')?.value || '';
    Conto.occupato = true;
    UI.diNick('Un attimo…');
    UI.diNick(await Conto.cambiaEmail(UI.emailNuova, password));
    document.getElementById('nkmsg')?.scrollIntoView({ block: 'center' });
    Conto.occupato = false;
  },

  async nkpersa() {
    if (Conto.occupato) {
      return;
    }

    const { email } = UI.leggiCaselle();
    Conto.occupato = true;
    UI.diNick('Un attimo…');
    UI.diNick(await Conto.recupera(email));
    Conto.occupato = false;
  },

  nkpensaci() {
    UI.eliminaConto = true;
    UI.ridisegna();
    document.getElementById('nkaddio')?.scrollIntoView({ block: 'center' });
  },

  nkresta() {
    UI.eliminaConto = false;
    UI.ridisegna();
  },

  async nkelimina() {
    if (Conto.occupato) {
      return;
    }

    const dici = testo => {
      const p = document.getElementById('nkaddiomsg');

      if (p) {
        p.textContent = testo;
      }
    };
    Conto.occupato = true;
    dici('Un attimo…');
    const errore = await Conto.elimina(document.getElementById('nkaddio').value);
    Conto.occupato = false;

    if (errore) {
      dici(errore);
      return;
    }

    UI.eliminaConto = false;
    UI.nickNuovo = true;
    UI.nickScritto = UI.emailScritta = '';
    UI.etaDetta = false;
    UI.messaggioNick = 'Account eliminato. I progressi restano solo su questo dispositivo.';

    if (UI.pagina === 'nick' && !gara) {
      UI.ridisegna();
    }
  },

  async nkesci() {
    // chi non è ammesso non ha niente da salvare online
    if (!Porta.aperta()) {
      AZIONI.pesci();
      UI.go('porta');
      return;
    }

    // prima si mette al sicuro quello che c'è
    if (!Nuvola.scelta) {
      await Nuvola.manda();

      if (Nuvola.scelta || fermaSalva) {
        return;
      }

      if (!Nuvola.pulito()) {
        UI.toast('Non riesco a salvare online: controlla internet e riprova');
        return;
      }
    }

    Conto.esci();
    UI.nickNuovo = false;

    if (Porta.chiusa) {
      Porta.stato = 'fuori';
      UI.go('nick');
    } else {
      UI.ridisegna();
    }
  },
});

// di ritorno dall'email: si guarda subito se è confermata
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    return;
  }

  if (Conto.sospeso?.conferma) {
    AZIONI.nkfatto(null, true);
  } else if (Conto.daSistemare && !Conto.occupato) {
    Conto.scade = 0;
    await Conto.permesso().catch(() => {});

    if (UI.pagina === 'nick' && !gara && !Aggiorna.scrive()) {
      UI.ridisegna();
    }

    if (!Conto.daSistemare) {
      Classifica.aggiornaMia();
    }
  }
});

document.addEventListener('keydown', e => {
  const caselle = ['nknome', 'nkmail', 'nkpass'].filter(id => document.getElementById(id));
  const i = caselle.indexOf(e.target.id);

  if (e.key === 'Enter' && i >= 0) {
    e.preventDefault();

    if (i < caselle.length - 1) {
      document.getElementById(caselle[i + 1]).focus();
    } else {
      AZIONI.nkvai();
    }
  }
});
