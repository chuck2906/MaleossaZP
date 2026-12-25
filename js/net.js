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
//   k nome, lk aspetto (te team, zv zavorra), ho quando è nata la stanza, vg versione delle regole
//   rid gara in corso, tk tipo, st strada, ds distanza, rd turno, nc piloti per gara, gr iscritti
//   bt posta chiesta, bg posta della gara, pk posta accettata, pr gara a cui vale, fo chiudi il turno
//   bo Boss, bf firma del Boss, tp punti dei team, ch chat, cf scooter dichiarato
//   rr gara a cui si riferisce il risultato, f totale (-1 fuori gara), rt reazione, et tempo, vf uscita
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

  aspetto() {
    return { ...aspettoPilota(), name: salvataggio.name, cc: classe() };
  },

  async entra(code, host) {
    if (!(await this.disponibile())) {
      throw Error('no');
    }

    await this.esci();
    this.collegamento = await this.room.join('zip-' + code, host);
    this.code = code;
    this.host = host;
    this.idGara = 0;
    this.tabellone = null;
    this.segnato = 0;
    const aspetto = this.aspetto();
    await this.collegamento.presence({
      k: salvataggio.name.slice(0, 16),
      lk: {
        cc: aspetto.cc,
        m: aspetto.m,
        f: aspetto.f,
        r: aspetto.r,
        c: aspetto.c,
        num: aspetto.num,
        rim: aspetto.rim || null,
        tb: aspetto.tb ? 1 : 0,
        np: aspetto.np ? 1 : 0,
        l: okTeam(aspetto.l),
        te: okTeam(aspetto.te),
        zv: aspetto.zv || 0,
      },
      ho: host ? Date.now() : 0,
      vg: VERSIONE_REGOLE,
      rid: 0,
      f: 0,
    });
    this.smettiAscolto = this.collegamento.onPeers(
      stato => this.aggiorna(stato),
      () => {
        UI.stanzaPersa();
      },
    );
    Chat.apri();
  },

  // direttore è solo chi ha aperto la stanza: lo dice il collegamento, non il messaggio. Boss solo
  // con la firma
  leggiPilota(voce) {
    const dati = voce.presence && typeof voce.presence === 'object' ? voce.presence : {};
    const aspetto = dati.lk || {};
    const colore = (scelto, predefinito) => (/^#[0-9a-f]{6}$/i.test(scelto) ? scelto : predefinito);
    const colori = Array.isArray(aspetto.c) ? aspetto.c : [];
    return {
      id: voce.peer,
      me: voce.sameTab,
      ho: WEB && voce.peer !== 'trofeozip26-zip-' + this.code ? 0 : +dati.ho || 0,
      boss:
        dati.bo === 1 &&
        Boss.firmaValida(voce.peer, dati.bf, () => {
          if (this.ultimoStato) {
            this.aggiorna(this.ultimoStato);
          }
        }),
      look: {
        cc: [94, 100, 115, 125, 180, 300, 500, 560].includes(aspetto.cc) ? aspetto.cc : 70,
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
        l: okTeam(aspetto.l),
        te: okTeam(aspetto.te),
        zv: clamp(Math.round(+aspetto.zv) || 0, 0, 20),
        num: clamp(Math.round(+aspetto.num) || 0, 0, 999),
        name: String(dati.k || 'Pilota').slice(0, 16),
      },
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
    this.isHost = direttore ? direttore.me : false;
    this.direttore = direttore;
    Chat.leggi(this.piloti);

    {
      const io = this.piloti.find(pilota => pilota.me);

      if (
        io &&
        salvataggio.boss &&
        salvataggio.bossOn !== false &&
        Boss.chiavePrivata &&
        this.firmatoPer !== io.id
      ) {
        this.firmatoPer = io.id;
        Boss.firma(io.id)
          .then(firma => this.collegamento?.presence({ bo: 1, bf: firma }))
          .catch(() => {});
      }
    }

    if (!direttore && this.rimborsaPosta()) {
      UI.toast('Direttore di gara uscito: posta restituita');
    }

    if (direttore && direttore.raw.rid && direttore.raw.rid !== this.idGara) {
      const garaPrima = this.idGara;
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
        };

        const pilotaDi = id => {
          const pilota = this.piloti.find(pilota => pilota.id === id);
          return pilota
            ? {
                id,
                me: pilota.me,
                boss: pilota.boss,
                name: pilota.look.name,
                cc: pilota.look.cc,
                look: pilota.look,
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

    if (this.tabellone && direttore && direttore.raw.fo === this.tabellone.rid) {
      this.tabellone.force = 1;
    }

    if (gara && gara.net) {
      for (const rivale of gara.riv) {
        const pilota = this.piloti.find(pilota => pilota.id === rivale.peer);

        if (pilota) {
          gara.feed(pilota.raw, rivale);
        } else {
          rivale.gone = true;
        }
      }
    }

    this.punti();
    this.saldaPosta();
    UI.aggiornaStanza();
  },

  // posta: la decide il direttore di gara, corre solo chi l'accetta, e ognuno muove soltanto i
  // propri soldi. pk è la cifra accettata, pr il tabellone precedente
  postaRichiesta() {
    const importo = +this.direttore?.raw.bt || 0;
    return [50, 100, 250, 500, 1000].includes(importo) ? importo : 0;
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

  saldaPosta() {
    const posta = salvataggio.posta;

    if (!posta || !this.tabellone) {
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
      !pilota.boss &&
      dati.rr === this.tabellone.rid &&
      dati.f > 0 &&
      !Guardia.risultatoValido(dati, this.tabellone)
    );
  },

  datiDi(id) {
    return this.piloti.find(pilota => pilota.id === id)?.raw;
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

    const strada = clamp(+dati.s || 0, 0, 4500) / 1e4;
    return dati.f > 0 ? (pilota.boss ? 2000 : 1000) - dati.f : dati.f < 0 || force ? strada : null;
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

  // chi ha un'altra versione non si può controllare: non corre
  versioniVecchie() {
    return this.piloti.filter(pilota => pilota.raw.vg !== VERSIONE_REGOLE);
  },

  nuovoTabellone(strada, distanza) {
    const posta = this.postaRichiesta();

    const iscritti = this.piloti
      .filter(pilota => pilota.raw.vg === VERSIONE_REGOLE && (!posta || this.accettaPosta(pilota)))
      .slice(0, 12)
      .map(pilota => pilota.id);

    if (iscritti.length < 2) {
      UI.toast(
        posta && this.piloti.length > 1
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
    this.punti(true);
    const sfide = this.sfide(true);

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
    } else {
      this.tabellone.force = 1;
      this.collegamento.presence({ fo: this.idGara }).catch(() => {});
      UI.aggiornaStanza();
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
    this.firmatoPer = this.ultimoStato = null;
    Chat.via();

    if (salvataggio.posta) {
      salvataggio.posta = null;
      salva();
    }

    this.postaAccettata = null;
    this.direttore = null;

    if (this.smettiAscolto) {
      this.smettiAscolto();
    }

    this.smettiAscolto = null;
    const collegamento = this.collegamento;
    this.collegamento = null;
    this.piloti = [];
    this.tabellone = null;

    if (collegamento) {
      try {
        await collegamento.leave();
      } catch (e) {}
    }
  },
};
