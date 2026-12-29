// Stanze online: ogni pagina simula il proprio scooter e ne trasmette lo stato assoluto.
// Sfide di un turno: in due l'ultimo rimasto passa da solo, in tre si divide in gruppi da tre e da
// due, così corrono tutti
const dividiInBatterie = (piloti, perGara) => {
  const quanti = piloti.length;
  const gare = Math.ceil(quanti / perGara);
  const gruppi = [];
  let primo = 0;

  for (let numero = 0; numero < gare; numero++) {
    const posti = perGara === 2 ? 2 : Math.floor(quanti / gare) + (numero < quanti % gare ? 1 : 0);
    gruppi.push(piloti.slice(primo, primo + posti));
    primo += posti;
  }

  return gruppi;
};

// Campi trasmessi nella stanza. Restano brevi perché li leggono anche gli altri browser: cambiarli
// rompe l'online con chi ha un'altra versione.
//   k nome, lk aspetto (te team, sq quello creato dal giocatore, zv zavorra), ho quando è nata la stanza, vg versione delle regole
//   rid gara in corso, tk tipo, st strada, ds distanza, rd turno, nc piloti per gara, gr iscritti
//   bt posta chiesta, bg posta della gara, pk posta accettata, pr gara a cui vale, fo chiudi il turno
//   tp punti dei team (nome: punti), ch chat, cf scooter dichiarato, uz condizione dei suoi pezzi
//   sc e sm strada e distanza scelte dal direttore, mo comandi e stato del motore (previsione.js)
//   bf firma del proprietario (capo.js), og gara di cui sta ancora guardando pista o risultati,
//   rv gara di cui vuole la rivincita
//   rr gara a cui si riferisce il risultato, f totale (-1 fuori gara), rt reazione, et tempo, vf uscita
//   hi impronta del risultato e hk il suo sale (arrivo.js), nz numero a caso di chi è in stanza (capo.js)
// tabellone usa gli stessi nomi: rid, st, ds, rd, nc, più hs (gare del turno) e gr (piloti)
const Net = {
  room: null,
  collegamento: null,
  idGara: 0,
  host: false,
  piloti: [],

  async disponibile() {
    if (this.room) {
      return true;
    }

    if (WEB) {
      this.room = P2P;
      return true;
    }

    try {
      this.room = await Promise.race([
        window.claude?.use?.('room') ?? null,
        new Promise(risolvi => setTimeout(() => risolvi(null), 9000)),
      ]);
    } catch (e) {}

    return !!this.room;
  },

  sceltaPista() {
    const percorso = strada(UI.scelteGara.strada);
    return { sc: percorso.id, sm: distPer(percorso, UI.scelteGara.distanza) };
  },

  aspetto() {
    // cc serve ai controlli di Guardia, che chiamano 70 il cilindro di serie; cs è quella da mostrare
    return { ...aspettoPilota(), name: salvataggio.name, cc: classe(), cs: voce() };
  },

  async entra(code, host) {
    if (!(await this.disponibile())) {
      throw Error('no');
    }

    await this.esci();
    const indirizzo = await Stanze.indirizzo(code, host);
    this.collegamento = await this.room.join(indirizzo, host);
    this.sala = indirizzo;
    this.code = code;
    this.host = host;
    this.idGara = 0;
    this.tabellone = null;
    this.segnato = 0;
    this.rifatta = 0;
    this.codiceMio = casuale16();
    Capo.nuovaStanza();
    const aspetto = this.aspetto();
    await this.collegamento.presence({
      k: salvataggio.name.slice(0, 16),
      lk: {
        cc: aspetto.cc,
        cs: aspetto.cs,
        m: aspetto.m,
        f: aspetto.f,
        r: aspetto.r,
        c: aspetto.c,
        num: aspetto.num,
        rim: aspetto.rim || null,
        tb: aspetto.tb ? 1 : 0,
        np: aspetto.np ? 1 : 0,
        l: okLivrea(aspetto.l),
        te: okTeam(aspetto.te),
        sq: this.squadraMia(),
        zv: aspetto.zv || 0,
        mc: aspetto.mc ? 1 : 0,
        fr: fuoriRegola(salvataggio.mount) ? 1 : 0,
        s: aspetto.s || null,
      },
      ho: host ? Date.now() : 0,
      ...(host ? this.sceltaPista() : {}),
      vg: VERSIONE_REGOLE,
      nz: this.codiceMio,
      rid: 0,
      f: 0,
    });
    this.smettiAscolto = this.collegamento.onPeers(
      stato => this.aggiorna(stato),
      colpa => {
        UI.stanzaPersa(colpa);
      },
    );
    Chat.apri();
  },

  // il team creato da me, senza logo: quello parte una volta sola (p2p.js)
  squadraMia() {
    const T = okTeam(salvataggio.team) === TEAM_MIO && Squadre.mia();
    return T ? { n: T.n, c: T.c, g: T.g } : null;
  },

  // direttore è solo chi ha aperto la stanza: lo dice il collegamento, non il messaggio
  leggiPilota(voce) {
    const dati = voce.presence && typeof voce.presence === 'object' ? voce.presence : {};
    const aspetto = dati.lk || {};
    const colore = (scelto, predefinito) => (/^#[0-9a-f]{6}$/i.test(scelto) ? scelto : predefinito);
    const colori = Array.isArray(aspetto.c) ? aspetto.c : [];
    return {
      id: voce.peer,
      me: voce.sameTab,
      ho: WEB && voce.peer !== 'trofeozip26-' + this.sala ? 0 : +dati.ho || 0,
      look: {
        cc:
          aspetto.cs === 50
            ? 50
            : PARTS.cil.items.some(cilindro => cilindro.cc && cilindro.cc === aspetto.cc)
              ? aspetto.cc
              : 70,
        m: Object.keys(MODELLI).includes(aspetto.m) ? aspetto.m : 'zip',
        f: aspetto.f === 2 ? 2 : 1,
        r: aspetto.r === 2 ? 2 : 1,
        c: [
          colore(colori[0], '#e1121b'),
          colore(colori[1], '#ffffff'),
          colore(colori[2], '#111111'),
        ],
        rim: colore(aspetto.rim, undefined),
        tb: aspetto.tb === 1 ? 1 : 0,
        np: aspetto.np === 1 ? 1 : 0,
        l: okLivrea(aspetto.l),
        te:
          aspetto.te === TEAM_MIO
            ? Squadre.registra(aspetto.sq, voce.logo)
            : aspetto.te === 1
              ? 1
              : 0,
        zv: clamp(Math.round(+aspetto.zv) || 0, 0, 20),
        mc: aspetto.mc === 1 ? 1 : 0,
        fr: aspetto.fr === 1 ? 1 : 0,
        s: okScarico(aspetto.s, Object.keys(MODELLI).includes(aspetto.m) ? aspetto.m : 'zip'),
        num: clamp(Math.round(+aspetto.num) || 0, 0, 999),
        name: String(dati.k || 'Pilota').slice(0, 16),
      },
      capo: Capo.valida(
        voce.peer,
        dati.bf,
        () => this.ultimoStato && this.aggiorna(this.ultimoStato),
      ),
      raw: dati,
    };
  },

  aggiorna(stato) {
    this.ultimoStato = stato;
    this.piloti = stato.peers
      .filter(voce => voce.kind === 'viewer')
      .map(voce => this.leggiPilota(voce));
    const direttore = this.piloti
      .filter(pilota => pilota.ho)
      .sort((primo, secondo) => primo.ho - secondo.ho)[0];
    // gli scooter degli altri arrivano mentre si aspetta la partenza
    Modelli.tutti(this.piloti.map(pilota => Modelli.di(pilota.look))).catch(() => {});
    this.isHost = direttore ? direttore.me : false;
    this.direttore = direttore;
    Capo.presenta(this.piloti);
    Chat.leggi(this.piloti);

    if (!direttore && this.rimborsaPosta()) {
      UI.toast('Direttore di gara uscito: posta restituita');
    }

    if (direttore && direttore.raw.rid && direttore.raw.rid !== this.idGara) {
      const garaPrima = this.idGara;
      this.postaInSospeso(direttore);
      this.idGara = direttore.raw.rid;

      if (direttore.raw.vg !== VERSIONE_REGOLE) {
        UI.toast('Il direttore di gara ha un’altra versione del gioco: ricaricate tutti la pagina');
      }

      const iscritti = Array.isArray(direttore.raw.gr) ? direttore.raw.gr.slice(0, 12) : [];

      if (direttore.raw.vg === VERSIONE_REGOLE && direttore.raw.tk === 'drag' && iscritti.length) {
        const percorso = strada(direttore.raw.st);
        this.tabellone = {
          rid: this.idGara,
          st: percorso.id,
          ds: percorso.dist.includes(+direttore.raw.ds) ? +direttore.raw.ds : percorso.dist.at(-1),
          rd: clamp(Math.round(+direttore.raw.rd) || 1, 1, 9),
          nc: direttore.raw.nc === 3 ? 3 : 2,
          dal: Date.now(),
        };

        const pilotaDi = id => {
          const pilota = this.piloti.find(pilota => pilota.id === id);
          return pilota
            ? {
                id,
                me: pilota.me,
                name: pilota.look.name,
                cc: pilota.look.cc,
                look: pilota.look,
                capo: pilota.capo,
              }
            : null;
        };

        this.tabellone.hs = dividiInBatterie(iscritti, this.tabellone.nc)
          .map(gruppo => gruppo.map(pilotaDi).filter(Boolean))
          .filter(gruppo => gruppo.length);
        this.tabellone.gr = this.tabellone.hs.flat();
        this.versaPosta(garaPrima, +direttore.raw.bg || 0);
        UI.avviaGaraOnline();
      }
    }

    Arrivo.leggi();

    // il direttore chiude il turno solo dopo un po' che qualcuno è arrivato, e mai a chi sta correndo
    if (
      this.tabellone &&
      !this.tabellone.force &&
      direttore?.raw.fo === this.tabellone.rid &&
      Arrivo.puoForzare(3000) &&
      !Arrivo.inCorsa(this.tabellone.rid)
    ) {
      this.tabellone.force = 1;
      Arrivo.leggi();
    }

    if (gara && gara.net) {
      for (const rivale of gara.riv) {
        const pilota = this.piloti.find(pilota => pilota.id === rivale.peer);

        if (pilota) {
          gara.feed(Arrivo.controllati(pilota.id, pilota.raw), rivale);
        } else {
          rivale.gone = true;
        }
      }
    }

    this.punti();
    this.saldaPosta();
    this.provaRivincita();
    UI.aggiornaStanza();
  },

  // posta: la decide il direttore di gara, corre solo chi l'accetta, e ognuno muove soltanto i
  // propri soldi. pk è la cifra accettata, pr il tabellone precedente
  postaRichiesta() {
    const importo = +this.direttore?.raw.bt || 0;
    return [50, 100, 250, 500, 1000].includes(importo) ? importo : 0;
  },

  // con chi ha un'altra versione non si parte e non si mette posta: prima si ricarica
  // Rende i nomi di chi ha la più vecchia
  daRicaricare() {
    if (!this.versioniVecchie().length) {
      return '';
    }

    const versione = pilota => +pilota.raw.vg || 0;
    const ultima = Math.max(...this.piloti.map(versione));
    return this.piloti
      .filter(pilota => pilota.raw.k && versione(pilota) < ultima)
      .map(pilota => (pilota.me ? 'tu' : pilota.look.name))
      .join(', ');
  },

  accettaPosta(pilota) {
    return pilota.raw.pk === this.postaRichiesta() && pilota.raw.pr === this.idGara;
  },

  offriPosta(importo) {
    if (!this.collegamento) {
      return;
    }

    this.postaAccettata = importo ? { v: importo, r: this.idGara } : null;
    this.collegamento.presence({ pk: importo || 0, pr: this.idGara }).catch(() => {});
  },

  versaPosta(garaPrima, importo) {
    if (this.tabellone.rd > 1) {
      return;
    }

    this.rimborsaPosta();
    const accettata = this.postaAccettata;
    this.postaAccettata = null;

    if (
      !importo ||
      !accettata ||
      accettata.v !== importo ||
      accettata.r !== garaPrima ||
      salvataggio.money < importo ||
      !this.tabellone.gr.some(pilota => pilota.me)
    ) {
      return;
    }

    salvataggio.money -= importo;
    salvataggio.posta = { v: importo, tot: importo * this.tabellone.gr.length };
    salva();
  },

  rimborsaPosta() {
    if (!salvataggio.posta) {
      return 0;
    }

    salvataggio.money += salvataggio.posta.v;
    salvataggio.posta = null;
    salva();
    return 1;
  },

  perdiPosta(testo) {
    const { v } = salvataggio.posta;
    salvataggio.posta = null;
    salva();
    UI.toast(testo + ': hai perso la posta di ' + euro(v));
  },

  // all'ultimo aggiornamento un avversario della mia sfida era davanti o già arrivato
  eroDietro() {
    const sfida = this.sfide().find(({ piloti }) => piloti.some(pilota => pilota.me));
    const mio = this.datiDi(this.piloti.find(pilota => pilota.me)?.id);

    if (!sfida || !mio || mio.f > 0 || mio.arrivato) {
      return false;
    }

    return sfida.piloti.some(pilota => {
      const suo = !pilota.me && this.datiDi(pilota.id);
      const voce = Arrivo.voci.get(pilota.id);
      return (
        !!suo && suo.rr === mio.rr && (suo.f > 0 || !!suo.arrivato || +suo.s > (voce?.mia ?? 0))
      );
    });
  },

  // Stanza finita con la posta in gioco. Chi esce o resta senza rete la perde, e chi rimane la vince.
  // colpa: 'mia', 'loro' (il direttore è uscito o ha cambiato gara), altrimenti non si sa.
  // Con più di due piloti chi resta non può sapere chi avrebbe vinto
  stanzaFinita(colpa) {
    if (!salvataggio.posta) {
      return;
    }

    if (colpa === 'mia') {
      this.perdiPosta('Sei rimasto senza rete');
      return;
    }

    // non si sa chi è sparito: riprende la posta solo chi non stava perdendo
    if (!colpa && this.tabellone && this.eroDietro()) {
      this.perdiPosta('Collegamento perso mentre eri dietro');
      return;
    }

    if (
      colpa === 'loro' &&
      this.tabellone?.gr.length === 2 &&
      this.tabellone.gr.some(({ id }) => id === this.direttore?.id)
    ) {
      this.piloti = this.piloti.filter(pilota => pilota.me);
      this.saldaPosta();
    }

    if (this.rimborsaPosta()) {
      UI.toast('Stanza chiusa: posta restituita');
    }
  },

  // un tabellone nuovo mentre la mia posta non è ancora decisa: in due, chi dirige ha lasciato
  // la gara a metà
  postaInSospeso(direttore) {
    if (salvataggio.posta && !direttore.me && !(+direttore.raw.rd > 1)) {
      this.stanzaFinita('loro');
    }
  },

  saldaPosta() {
    const posta = salvataggio.posta;

    if (!posta || !this.tabellone) {
      return;
    }

    // sparito per troppo tempo: gli altri hanno già chiuso senza di me
    if (this.collegamento?.senzaRete?.(0.9, this.tabellone.dal)) {
      this.perdiPosta('Sei rimasto senza rete');
      return;
    }

    const sfida = this.sfide().find(sfida => sfida.piloti.some(pilota => pilota.me));

    if (!sfida || !sfida.conclusa) {
      return;
    }

    if (!sfida.vincitore) {
      this.rimborsaPosta();
      UI.toast('Nessun vincitore: posta restituita');
      return;
    }

    if (!sfida.vincitore.me) {
      salvataggio.posta = null;
      salva();
      UI.toast('Hai perso la posta di ' + euro(posta.v));
    } else if (
      this.collegamento?.senzaRete?.(0.4, this.tabellone.dal) &&
      sfida.piloti.every(pilota => pilota.me || !this.datiDi(pilota.id))
    ) {
      // spariti tutti insieme mentre ero io senza rete
      this.perdiPosta('Sei rimasto senza rete');
    } else if (this.campione()?.me) {
      salvataggio.money += posta.tot;
      salvataggio.posta = null;
      salva();
      UI.toast('Incassi il piatto: ' + euro(posta.tot));
    }
  },

  // drag: esito di ogni sfida, calcolato allo stesso modo da tutti sui dati della stanza
  // chi dichiara tempi impossibili o uno scooter che non esiste vale come uscito
  nonValido(pilota) {
    const dati = this.datiDi(pilota.id);
    return (
      !!dati &&
      dati.rr === this.tabellone.rid &&
      (!!Arrivo.voci.get(pilota.id)?.falso ||
        (dati.f > 0 &&
          !Guardia.risultatoValido(dati, this.tabellone, Capo.riconosciuto(pilota.id))))
    );
  },

  datiDi(id) {
    return Arrivo.controllati(id, this.piloti.find(pilota => pilota.id === id)?.raw);
  },

  punteggio(pilota, force) {
    const dati = this.datiDi(pilota.id);

    if (!dati) {
      return -1;
    }

    if (dati.rr !== this.tabellone.rid) {
      return force ? 0 : null;
    }

    if (this.nonValido(pilota)) {
      return -1;
    }

    // arrivato: il suo tempo si sa fra un attimo, anche a turno chiuso
    if (dati.arrivato) {
      return null;
    }

    const strada = clamp(+dati.s || 0, 0, 4500) / 1e4;
    return dati.f > 0 ? (pilota.capo ? 2000 : 1000) - dati.f : dati.f < 0 || force ? strada : null;
  },

  sfide(forza) {
    const tabellone = this.tabellone;
    const esiti = [];
    forza = forza || tabellone.force;

    for (const piloti of tabellone.hs) {
      const punteggi = piloti
        .map(pilota => [this.punteggio(pilota, forza), pilota])
        .filter(voce => voce[0] !== -1);
      let conclusa = true;
      let vincitore = null;

      if (punteggi.length === 1) {
        vincitore = punteggi[0][1];
      } else if (punteggi.some(voce => voce[0] == null)) {
        conclusa = false;
      } else if (punteggi.length) {
        vincitore = punteggi.reduce((migliore, altro) =>
          altro[0] > migliore[0] ? altro : migliore,
        )[1];
      }

      esiti.push({ piloti, conclusa, vincitore });
    }

    return esiti;
  },

  campione() {
    const tabellone = this.tabellone;

    if (!tabellone) {
      return null;
    }

    const sfide = this.sfide();
    return (sfide.length === 1 && sfide[0].conclusa && sfide[0].vincitore) || null;
  },

  avviaTurno(ids, strada, distanza, turno, posta = 0, perGara = 2) {
    let idGara = (Date.now() % 1e9) | 0 || 1;

    if (idGara === this.idGara) {
      idGara++;
    }

    this.collegamento
      .presence({
        rid: idGara,
        tk: 'drag',
        st: strada,
        ds: distanza,
        rd: turno,
        bg: posta,
        nc: perGara,
        gr: ids,
      })
      .catch(() => {});
  },

  // gara secca conclusa: quella di cui si può chiedere la rivincita
  finita() {
    return (
      !!this.tabellone &&
      this.tabellone.hs.length < 2 &&
      this.tabellone.rd < 2 &&
      this.sfide().every(sfida => sfida.conclusa)
    );
  },

  // usciti: chi è già tornato alla stanza, quindi non la vuole
  rivincita() {
    const inGara = this.piloti.filter(pilota =>
      this.tabellone.gr.some(iscritto => iscritto.id === pilota.id),
    );
    const altri = inGara.filter(pilota => !pilota.me);
    return {
      io: this.piloti.find(pilota => pilota.me),
      inGara,
      altri: altri.filter(pilota => pilota.raw.og === this.idGara),
      usciti: altri.filter(pilota => pilota.raw.og !== this.idGara),
    };
  },

  // la fa partire il direttore, quando la vogliono tutti quelli rimasti ai risultati
  provaRivincita() {
    if (!this.isHost || !gara?.net || !gara.ended || !this.finita()) {
      return;
    }

    const { io, altri } = this.rivincita();
    const pronti = [io, ...altri];

    if (
      this.rifatta !== this.idGara &&
      altri.length &&
      pronti.every(
        pilota =>
          pilota?.raw.rv === this.idGara && (!this.postaRichiesta() || this.accettaPosta(pilota)),
      )
    ) {
      this.rifatta = this.idGara;
      this.nuovoTabellone(
        this.tabellone.st,
        this.tabellone.ds,
        pronti.map(pilota => pilota.id),
      );
    }
  },

  // chi ha un'altra versione non si può controllare: non corre
  versioniVecchie() {
    return this.piloti.filter(pilota => pilota.raw.k && pilota.raw.vg !== VERSIONE_REGOLE);
  },

  // solo: chi corre la rivincita. Altrimenti tutta la stanza, tranne chi è ancora ai risultati
  nuovoTabellone(strada, distanza, solo, attesa = 0) {
    clearTimeout(this.attesaVia);
    if (salvataggio.posta) {
      UI.toast('C’è ancora una posta in gioco: aspetta la fine della gara');
      return;
    }

    if (this.daRicaricare()) {
      UI.toast('Versioni diverse del gioco. Deve ricaricare la pagina: ' + this.daRicaricare());
      return;
    }

    // chi è appena entrato non ha ancora detto chi è: lo si aspetta un attimo
    if (attesa < 10 && this.piloti.some(pilota => !pilota.raw.k)) {
      const { collegamento } = this;
      this.attesaVia = setTimeout(() => {
        if (collegamento && this.collegamento === collegamento && this.isHost) {
          this.nuovoTabellone(strada, distanza, solo, attesa + 1);
        }
      }, 300);
      return;
    }

    const posta = this.postaRichiesta();
    const occupati = solo
      ? []
      : this.piloti.filter(pilota => !pilota.me && this.idGara && pilota.raw.og === this.idGara);

    const iscritti = this.piloti
      .filter(
        pilota =>
          pilota.raw.vg === VERSIONE_REGOLE &&
          (!posta || this.accettaPosta(pilota)) &&
          (solo ? solo.includes(pilota.id) : !occupati.includes(pilota)),
      )
      .slice(0, 12)
      .map(pilota => pilota.id);

    if (iscritti.length < 2) {
      UI.toast(
        occupati.length
          ? occupati.map(pilota => pilota.look.name).join(' e ') +
              (occupati.length > 1 ? ' guardano' : ' guarda') +
              ' ancora i risultati'
          : posta && this.piloti.length > 1
            ? 'Servono almeno due piloti che accettano la posta'
            : 'Serve almeno un altro pilota nella stanza',
      );
      return;
    }

    for (let i = iscritti.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [iscritti[i], iscritti[j]] = [iscritti[j], iscritti[i]];
    }

    this.avviaTurno(
      iscritti,
      strada,
      distanza,
      1,
      posta,
      UI.scelteGara.pilotiInPista === 2 ? 2 : 3,
    );
  },

  prossimoTurno() {
    // qualcuno manca: si chiude il turno, e appena ci sono tutti i tempi si può andare avanti
    if (!this.sfide().every(sfida => sfida.conclusa)) {
      if (Arrivo.puoForzare()) {
        this.tabellone.force = 1;
        this.collegamento.presence({ fo: this.idGara }).catch(() => {});
        Arrivo.leggi();
        UI.aggiornaStanza();
      }

      return;
    }

    const sfide = this.sfide();

    const vincitori = sfide
      .filter(sfida => sfida.vincitore && sfida.piloti.length < 2)
      .concat(sfide.filter(sfida => sfida.vincitore && sfida.piloti.length > 1))
      .map(sfida => sfida.vincitore.id);

    if (vincitori.length > 1) {
      this.avviaTurno(
        vincitori,
        this.tabellone.st,
        this.tabellone.ds,
        this.tabellone.rd + 1,
        0,
        this.tabellone.nc,
      );
    }
  },

  invia(corsa, adesso) {
    if (!this.collegamento || adesso - (this.ultimoInvio || 0) < 70) {
      return;
    }

    this.ultimoInvio = adesso > 1e11 ? 0 : adesso;
    this.collegamento.presence(corsa.packet()).catch(() => {});
  },

  async esci() {
    Chat.via();

    if (salvataggio.posta) {
      salvataggio.posta = null;
      salva();
    }

    this.postaAccettata = null;
    this.direttore = null;
    this.ultimoStato = Arrivo.mio = null;

    if (this.smettiAscolto) {
      this.smettiAscolto();
    }

    this.smettiAscolto = null;
    const collegamento = this.collegamento;
    this.collegamento = null;
    Stanze.lascia();
    this.piloti = [];
    this.tabellone = null;

    if (collegamento) {
      try {
        await collegamento.leave();
      } catch (e) {}
    }
  },
};
