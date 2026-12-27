// Tempi dei giocatori: la classifica di tutti, senza server. I giochi aperti nello stesso momento
// si passano i tempi da soli: il primo tiene la bacheca (un nome fisso su PeerJS, come le stanze
// online), gli altri la consultano ogni tanto. Ognuno conserva una copia di tutto, così i tempi
// arrivano anche a chi non si incontra mai.
// Ogni giocatore firma i propri tempi con una chiave che resta sul suo dispositivo: chi passa i
// dati non può cambiare quelli di un altro. Non viaggiano mai montaggio e regolazioni.
const Classifica = {
  BACHECA: 'maleossazp-tempi-1',
  FILE: 'zip27t',
  // si parte dalla versione 62: prima motori e regole erano diversi, i tempi non si confrontano
  DAL: Date.UTC(2026, 11, 26, 0, 26),
  OGNI: 180000,
  MASSIMO: 150, // giocatori
  RIGHE: 120, // tempi per giocatore
  attiva: WEB && !!globalThis.crypto?.subtle && !!window.RTCPeerConnection,

  tabella: new Map(), // chiave pubblica -> scheda firmata {k, n, q, r, s}
  io: null, // la mia chiave
  bacheca: null, // Peer, se la tengo io
  ultima: 0,
  occupata: false,
  stato: '',

  partecipo: () => salvataggio.opt.pub !== 0,

  // --- chiavi e firme
  testo: scheda =>
    new TextEncoder().encode(JSON.stringify([scheda.k, scheda.n, scheda.q, scheda.r])),
  inBase64: dati => btoa(String.fromCharCode(...new Uint8Array(dati))),
  daBase64: testo => Uint8Array.from(atob(testo), lettera => lettera.charCodeAt(0)),
  CHIAVE: { name: 'ECDSA', namedCurve: 'P-256' },
  FIRMA: { name: 'ECDSA', hash: 'SHA-256' },

  async avvia() {
    if (!this.attiva) {
      return;
    }

    let dati = null;

    try {
      dati = JSON.parse(localStorage.getItem(this.FILE));
    } catch (e) {}

    try {
      this.io = {
        k: dati.io.k,
        jwk: dati.io.jwk,
        chiave: await crypto.subtle.importKey('jwk', dati.io.jwk, this.CHIAVE, false, ['sign']),
      };
    } catch (e) {
      const coppia = await crypto.subtle.generateKey(this.CHIAVE, true, ['sign', 'verify']);
      this.io = {
        k: this.inBase64(await crypto.subtle.exportKey('raw', coppia.publicKey)),
        jwk: await crypto.subtle.exportKey('jwk', coppia.privateKey),
        chiave: coppia.privateKey,
      };
    }

    for (const scheda of Array.isArray(dati?.schede) ? dati.schede : []) {
      await this.accogli(scheda, true);
    }

    await this.aggiornaMia();
    setInterval(() => this.giro(), 5000);
    // telefono su un'altra app: la bacheca passa a qualcun altro
    addEventListener('pagehide', () => this.lascia());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.lascia();
      }
    });
    setTimeout(() => this.giro(), 1500);
  },

  conserva() {
    try {
      localStorage.setItem(
        this.FILE,
        JSON.stringify({
          io: { k: this.io.k, jwk: this.io.jwk },
          schede: [...this.tabella.values()],
        }),
      );
    } catch (e) {}
  },

  // --- la mia scheda: il tempo migliore per strada, distanza, modello e cilindrata
  aggiornaMia() {
    return (this.coda = (this.coda || Promise.resolve())
      .then(() => this.scriviMia())
      .catch(() => {}));
  },

  async scriviMia() {
    if (!this.io) {
      return;
    }

    const { k } = this.io;
    const vecchia = this.tabella.get(k);
    const migliori = new Map();

    const prova = riga => {
      const chiave = riga.slice(0, 4).join('_');

      if (!migliori.has(chiave) || riga[6] < migliori.get(chiave)[6]) {
        migliori.set(chiave, riga);
      }
    };

    if (this.partecipo()) {
      vecchia?.r.forEach(prova);

      for (const percorso of RETTI) {
        for (const distanza of percorso.dist) {
          for (const o of salvataggio.tempi[percorso.id + '_' + distanza] || []) {
            if (o.m && o.d >= this.DAL) {
              prova([percorso.id, distanza, o.m, o.cc, o.cv || 0, o.v || 0, o.t, o.d]);
            }
          }
        }
      }
    }

    const r = [...migliori.values()].filter(riga => this.credibile(riga)).slice(0, this.RIGHE);
    const n = r.length ? salvataggio.name : '';

    if (vecchia ? vecchia.n === n && JSON.stringify(vecchia.r) === JSON.stringify(r) : !r.length) {
      return;
    }

    const scheda = { k, n, q: Math.max(Date.now(), (vecchia?.q || 0) + 1), r };
    scheda.s = this.inBase64(
      await crypto.subtle.sign(this.FIRMA, this.io.chiave, this.testo(scheda)),
    );
    this.tabella.set(k, scheda);
    this.conserva();
    this.ultima = 0;
    this.mostra();
  },

  // --- schede degli altri
  // Un tempo che nessun motore del gioco può fare non si mostra. Strade e modelli di versioni più
  // nuove si conservano e si passano, ma qui non si vedono
  credibile([st, distanza, modello, cc, cv, v, t]) {
    if (
      !Object.hasOwn(MODELLI, modello) ||
      !RETTI.some(percorso => percorso.id === st && percorso.dist.includes(distanza))
    ) {
      return false;
    }

    const potenza = Guardia.potenzaMassima(modello);
    return (
      cc > 0 &&
      cc < 1000 &&
      cv > 0 &&
      cv <= potenza &&
      v >= 0 &&
      v <= Guardia.velocitaMassima(modello) &&
      t >= Guardia.tempoMinimo(distanza, Math.min(potenza, cv * 1.06), modello)
    );
  },

  benFatta(scheda) {
    const numero = x => typeof x === 'number' && Number.isFinite(x);
    return (
      !!scheda &&
      typeof scheda === 'object' &&
      typeof scheda.k === 'string' &&
      scheda.k.length === 88 &&
      typeof scheda.s === 'string' &&
      scheda.s.length === 88 &&
      typeof scheda.n === 'string' &&
      scheda.n.length <= 16 &&
      numero(scheda.q) &&
      scheda.q < Date.now() + 864e5 &&
      Array.isArray(scheda.r) &&
      scheda.r.length <= this.RIGHE &&
      scheda.r.every(
        riga =>
          Array.isArray(riga) &&
          riga.length === 8 &&
          [riga[0], riga[2]].every(x => typeof x === 'string' && x.length <= 12) &&
          [1, 3, 4, 5, 6, 7].every(i => numero(riga[i])),
      )
    );
  },

  // Tiene la scheda se è firmata bene e più nuova di quella che ho. mia: letta dal mio salvataggio
  async accogli(scheda, mia) {
    if (!this.benFatta(scheda) || (scheda.k === this.io.k && !mia)) {
      return false;
    }

    const { k, n, q, r, s } = scheda;
    const vecchia = this.tabella.get(k);

    if (vecchia ? vecchia.q >= q : this.tabella.size >= this.MASSIMO) {
      return false;
    }

    try {
      const chiave = await crypto.subtle.importKey('raw', this.daBase64(k), this.CHIAVE, false, [
        'verify',
      ]);

      if (!(await crypto.subtle.verify(this.FIRMA, chiave, this.daBase64(s), this.testo(scheda)))) {
        return false;
      }
    } catch (e) {
      return false;
    }

    if ((this.tabella.get(k)?.q || 0) >= q) {
      return false;
    }

    this.tabella.set(k, { k, n, q, r, s });
    return true;
  },

  date() {
    return Object.fromEntries([...this.tabella].map(([k, scheda]) => [k, scheda.q]));
  },

  // --- scambio
  giro() {
    if (
      !document.hidden &&
      !gara &&
      !Net.collegamento &&
      !this.bacheca &&
      !this.occupata &&
      Date.now() - this.ultima > this.OGNI
    ) {
      this.scambia();
    }
  },

  async scambia() {
    if (!this.attiva || !this.io || this.bacheca || this.occupata) {
      return;
    }

    this.occupata = true;
    this.ultima = Date.now();
    this.stato = this.stato || 'cerco';
    let esito = 'errore';

    try {
      await P2P.lib();
      const reti = P2P.opt || (await P2P.reti());
      esito = await this.consulta(reti);

      if (esito === 'assente') {
        esito = await this.apri(reti);
      }
    } catch (e) {}

    this.occupata = false;

    // un altro l'ha presa nello stesso momento: si riprova tra poco
    if (esito === 'presa') {
      this.ultima = Date.now() - this.OGNI + 8000;
    } else {
      this.stato = esito;
    }

    this.mostra();
  },

  // Scambio con chi tiene la bacheca: gli dico cosa ho, mi manda quello che mi manca e gli mando
  // quello che manca a lui
  consulta(reti) {
    return new Promise(ok => {
      const peer = new Peer(reti);
      let nuove = 0;
      let chiuso = false;

      const fine = esito => {
        if (chiuso) {
          return;
        }

        chiuso = true; // prima di destroy, che fa scattare 'close'
        clearTimeout(scadenza);
        peer.destroy();

        if (nuove) {
          this.conserva();
        }

        ok(esito);
      };

      const scadenza = setTimeout(() => fine('errore'), 25000);
      peer.on('error', e => fine(e.type === 'peer-unavailable' ? 'assente' : 'errore'));
      peer.on('open', () => {
        const filo = peer.connect(this.BACHECA, { serialization: 'json', reliable: true });
        filo.on('open', () => filo.send({ ho: this.date() }));
        filo.on('close', () => fine('errore'));
        let coda = Promise.resolve();
        filo.on('data', m => {
          coda = coda.then(async () => {
            if (m?.scheda) {
              nuove += await this.accogli(m.scheda);
            } else if (Array.isArray(m?.vuole)) {
              for (const k of m.vuole.slice(0, this.MASSIMO)) {
                if (this.tabella.has(k)) {
                  filo.send({ scheda: this.tabella.get(k) });
                }
              }

              filo.send({ fine: 1 });
            } else if (m?.ok) {
              fine('ok');
            }
          });
        });
      });
    });
  },

  // Tengo io la bacheca, finché il gioco resta aperto in primo piano
  apri(reti) {
    return new Promise(ok => {
      const peer = new Peer(this.BACHECA, reti);
      const fili = new Set();
      peer.on('open', () => {
        if (document.hidden) {
          peer.destroy();
          return ok('errore');
        }

        this.bacheca = peer;
        ok('ok');
      });
      peer.on('error', e => {
        if (this.bacheca !== peer) {
          peer.destroy();
          ok(e.type === 'unavailable-id' ? 'presa' : 'errore');
        }
      });
      peer.on('disconnected', () =>
        setTimeout(() => {
          if (this.bacheca === peer && !peer.destroyed) {
            try {
              peer.reconnect();
            } catch (e) {}
          }
        }, 2000),
      );
      peer.on('close', () => {
        if (this.bacheca === peer) {
          this.bacheca = null;
        }

        ok('errore');
      });
      peer.on('connection', filo => {
        if (fili.size >= 20) {
          filo.on('open', () => filo.close());
          return;
        }

        fili.add(filo);
        let messaggi = 0;
        let nuove = 0;
        let coda = Promise.resolve();
        const chiudi = () => {
          clearTimeout(scadenza);
          fili.delete(filo);
          filo.close();
        };
        const scadenza = setTimeout(chiudi, 30000);
        filo.on('close', chiudi);
        filo.on('error', chiudi);
        filo.on('data', m => {
          if (++messaggi > this.MASSIMO + 5) {
            return chiudi();
          }

          coda = coda.then(async () => {
            if (m?.ho && typeof m.ho === 'object') {
              for (const [k, scheda] of this.tabella) {
                if (!(m.ho[k] >= scheda.q)) {
                  filo.send({ scheda });
                }
              }

              filo.send({
                vuole: Object.keys(m.ho)
                  .filter(k => m.ho[k] > (this.tabella.get(k)?.q || 0))
                  .slice(0, this.MASSIMO),
              });
            } else if (m?.scheda) {
              nuove += await this.accogli(m.scheda);
            } else if (m?.fine) {
              filo.send({ ok: 1 });

              if (nuove) {
                nuove = 0;
                this.conserva();
                this.mostra();
              }
            }
          });
        });
      });
    });
  },

  lascia() {
    const peer = this.bacheca;
    this.bacheca = null;
    peer?.destroy();
    this.ultima = 0;
  },

  // --- schermata
  mostra() {
    if (UI.pagina === 'tempi' && !gara && document.activeElement?.tagName !== 'INPUT') {
      UI.ridisegna();
    }
  },

  // I più veloci: per ogni giocatore il tempo migliore. Con il filtro, solo quel modello
  primi(st, distanza, modello) {
    const righe = [];

    for (const scheda of this.tabella.values()) {
      const migliore = scheda.r
        .filter(
          riga =>
            riga[0] === st &&
            riga[1] === distanza &&
            (!modello || riga[2] === modello) &&
            this.credibile(riga),
        )
        .sort((a, b) => a[6] - b[6])[0];

      if (migliore) {
        righe.push({ nome: scheda.n || 'Pilota', io: scheda.k === this.io.k, riga: migliore });
      }
    }

    return righe.sort((a, b) => a.riga[6] - b.riga[6]).slice(0, 10);
  },

  sezione(percorso, modello) {
    const testata = '<h2 class="tutti">Tempi dei giocatori</h2>';

    if (!this.attiva) {
      return testata + '<p class="fine">Questo browser non permette lo scambio dei tempi.</p>';
    }

    if (Date.now() - this.ultima > 20000) {
      this.scambia();
    }

    const modelli = Object.keys(MODELLI).filter(m =>
      [...this.tabella.values()].some(scheda =>
        scheda.r.some(riga => riga[0] === percorso.id && riga[2] === m && this.credibile(riga)),
      ),
    );
    const scelto = modelli.includes(modello) ? modello : '';
    const decimale = numero => numero.toFixed(1).replace('.', ',');

    const voce = ({ nome, io, riga: [, , m, cc, cv, v, t, d] }, indice) =>
      `<li><b>${indice + 1}</b><span>${esc(nome)}${io ? ' (tu)' : ''}<small>` +
      `${MODELLI[m].n}, ${Math.round(cc)} cc, ${decimale(alMotore(cv))} CV, uscita a ${Math.round(v)} ` +
      `km/h. ${new Date(d).toLocaleDateString('it-IT')}</small></span><em>${fmt(t)}</em></li>`;

    return (
      testata +
      (modelli.length > 1
        ? '<h3>Scooter</h3>' +
          scelte('tmod', [['', 'Tutti'], ...modelli.map(m => [m, MODELLI[m].n])], scelto)
        : '') +
      percorso.dist
        .map(distanza => {
          const righe = this.primi(percorso.id, distanza, scelto);
          return (
            `<h3>${distN(distanza)}</h3>` +
            (righe.length
              ? `<ol class="tempi">${righe.map(voce).join('')}</ol>`
              : '<p class="fine">Ancora nessun tempo: il primo può essere il tuo.</p>')
          );
        })
        .join('') +
      (this.partecipo()
        ? `<div class="cols"><label>Il tuo nome in classifica<input id="tnome" data-i="name" ` +
          `maxlength="16" value="${esc(salvataggio.name)}" autocomplete="off"></label></div>`
        : '<p>I tuoi tempi non sono in questa classifica.</p>') +
      scelte(
        'pub',
        [
          [1, 'Partecipo'],
          [0, 'Non partecipo'],
        ],
        this.partecipo() ? 1 : 0,
      ) +
      `<p class="fine">${
        this.stato === 'errore'
          ? 'Collegamento non riuscito, riprovo tra poco. '
          : this.occupata
            ? 'Cerco i tempi degli altri… '
            : ''
      }I tempi passano da un gioco all’altro quando almeno due persone lo hanno aperto insieme: ` +
      `quelli di chi non incontri arrivano tramite gli altri. Contano le gare finite dalla ` +
      `versione 62. Gli altri vedono nome, modello, cilindrata, cavalli, tempo e data, mai le tue ` +
      `regolazioni.</p>`
    );
  },
};

Object.assign(AZIONI, {
  tmod(modello) {
    UI.filtroTempi.m = modello;
    UI.ridisegna();
  },

  pub(scelta) {
    salvataggio.opt.pub = +scelta;
    salva();
    UI.ridisegna();
    Classifica.aggiornaMia();
  },
});
