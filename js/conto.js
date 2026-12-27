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
      this.dati = { primo: this.dati.primo, imp: this.dati.imp };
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

  emailValida: email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),

  // Registrazione (nuovo) o accesso da un altro dispositivo. Dà il messaggio d'errore, o niente
  async accedi(nuovo, { nick, email, password }) {
    if (nuovo && !this.valido(nick)) {
      return this.COME;
    }

    if (!this.emailValida(email)) {
      return this.ERRORI.INVALID_EMAIL;
    }

    if (password.length < 6) {
      return this.ERRORI.WEAK_PASSWORD;
    }

    try {
      // prima di creare l'utente, così chi trova il nickname preso ne prova subito un altro
      if (nuovo && !(await this.libero(nick))) {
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
        return await this.prendiNick(nick);
      }

      const suo = await this.documento('utenti/' + dati.localId, dati.idToken);

      if (!suo) {
        return 'Manca solo il nickname: sceglilo qui.';
      }

      this.entra(suo.n);
      return '';
    } catch (e) {
      return this.spiega(e);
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
        this.gettone,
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
    this.sospeso = null;
    this.conserva();
    this.fissaNome();
  },

  // Email con il collegamento per scegliere un'altra password. Firebase non dice se l'indirizzo è
  // registrato, e non lo diciamo nemmeno noi
  async recupera(email) {
    if (!this.emailValida(email)) {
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
          UI.emailScritta = this.dati.e;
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

    if (Conto.nick) {
      return (
        testata +
        `<h2 class="nome">${esc(Conto.nick)}</h2>` +
        messaggio +
        (Nuvola.scelta
          ? Nuvola.bivio()
          : `<h3>I tuoi progressi</h3><p>${this.riassuntoNick()}</p>` +
            `<p id="nvstato" role="status">${Nuvola.stato()}</p>` +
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
        `</div></div></section>`
      );
    }

    const casella = (id, etichetta, tipo, altro) =>
      `<label>${etichetta}<input id="${id}" type="${tipo}" autocapitalize="off" ` +
      `autocorrect="off" spellcheck="false" ${altro}></label>`;
    const casellaNick = casella(
      'nknome',
      'Nickname',
      'text',
      `maxlength="16" autocomplete="nickname" value="${esc(this.nickScritto || '')}"`,
    );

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
      (nuovo ? `<p>Non perdi niente. Si salvano subito: ${this.riassuntoNick()}</p>` : '') +
      messaggio +
      `<div class="row">${pulsante('nkvai', nuovo ? 'Registrati' : 'Entra', 'main')}` +
      (nuovo ? '' : pulsante('nkpersa', 'Password dimenticata')) +
      `</div>` +
      (nuovo
        ? `<p class="fine"><b>Scegli bene il nickname: non si può cambiare.</b> Da 3 a 16 ` +
          `caratteri, lettere, numeri e _. Lo vedono tutti.</p>` +
          `<p class="fine">L’email serve solo per entrare e per recuperare la password. Gli ` +
          `altri giocatori non la vedono; può vederla chi gestisce il gioco. Usa una password ` +
          `che non usi altrove.</p>`
        : '') +
      `</div></section>`
    );
  },

  // quello che è scritto nelle caselle, da ritrovare quando la pagina si ridisegna
  leggiCaselle() {
    const testo = id => (document.getElementById(id)?.value || '').trim();
    this.nickScritto = testo('nknome') || this.nickScritto;
    this.emailScritta = testo('nkmail') || this.emailScritta;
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

    UI.nickScritto = '';
    await Nuvola.allinea();
    Classifica.aggiornaMia();

    if (UI.pagina === 'nick' && !gara && !fermaSalva) {
      document.activeElement?.blur();
      UI.messaggioNick = Nuvola.scelta || Nuvola.errore ? '' : 'Fatto, benvenuto a bordo.';
      UI.ridisegna();
    }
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

  async nkesci() {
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
    UI.ridisegna();
  },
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
