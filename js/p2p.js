// Stanze online fuori da Claude: collegamento diretto fra i browser (WebRTC, libreria PeerJS).
// Chi crea la stanza fa da ripetitore. Stesso contratto delle stanze di Claude, usato da net.js.
const WEB = !window.claude && !/claude/.test(location.hostname);

// byte ancora da spedire oltre i quali si salta un giro: ogni messaggio porta lo stato intero, e
// con la rete lenta è meglio mandare quello fresco che allungare la fila di quelli vecchi
const CODA_MASSIMA = 6000;

const P2P = {
  opt: null, // solo per le prove: configurazione al posto di quella vera

  // STUN trova l'indirizzo pubblico. TURN è un ripetitore, per le reti che non si parlano
  // direttamente (spesso i dati del telefono).
  // Il ripetitore è ExpressTURN, piano gratuito: nome e chiave sono per forza pubblici, se vengono
  // abusati si cambiano qui. I dati passano cifrati
  async reti() {
    const T = 'turn:free.expressturn.com:3478';
    return {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
          {
            urls: [T + '?transport=udp', T + '?transport=tcp'],
            username: '000000002113592205',
            credential: 'E4qUiKQuGMWSzGN7aRh/b+cMX4c=',
          },
        ],
        sdpSemantics: 'unified-plan',
      },
    };
  },

  // prova su questo telefono: server delle stanze, collegamento diretto, ripetitore
  async prova() {
    const R = { server: false, diretto: false, ponte: false };

    if (!window.RTCPeerConnection) {
      return R;
    }

    const o = this.opt || (await this.reti());

    const s = fetch('https://0.peerjs.com/peerjs/id?ts=' + Date.now(), {
      signal: AbortSignal.timeout?.(8000),
    }).then(
      r => {
        R.server = r.ok;
      },
      () => {},
    );

    const c = new RTCPeerConnection(o.config);
    await Promise.all([
      s,
      new Promise(ok => {
        const t = setTimeout(ok, 9000);

        const fine = () => {
          clearTimeout(t);
          ok();
        };

        c.onicecandidate = e => {
          if (!e.candidate) {
            return fine();
          }

          const k = / typ (\w+)/.exec(e.candidate.candidate)?.[1];

          if (k === 'srflx') {
            R.diretto = true;
          }

          if (k === 'relay') {
            R.ponte = true;
          }

          if (R.diretto && R.ponte) {
            fine();
          }
        };
        c.onicecandidateerror = e => {
          if (/^turn/.test(e.url || '')) {
            R.err = e.errorCode;
          }
        };
        c.createDataChannel('x');
        c.createOffer()
          .then(d => c.setLocalDescription(d))
          .catch(fine);
      }),
    ]);
    c.close();
    return R;
  },

  max: 12,
  attesa: 45000,
  // attesa: per quanto si aspetta chi sparisce (telefono su un'altra app, rete che cambia)
  dice: null,

  lib() {
    return window.Peer
      ? Promise.resolve()
      : this.l ||
          (this.l = new Promise((ok, no) => {
            const s = document.createElement('script');
            s.src = 'lib/peerjs.min.js';
            s.onload = ok;
            s.onerror = () => {
              this.l = null;
              no(Error('rete'));
            };
            document.head.append(s);
          }));
  },

  err(t) {
    const e = Error(t);
    e.msg = t;
    return e;
  },

  // Nella stanza si entra solo con la stessa versione del gioco (VERSIONE_GIOCO la scrive
  // strumenti/pacchetto.js). Senza numero è una versione fino alla 58, che non lo dichiarava
  altraVersione(versione) {
    const obsoleta = versione > VERSIONE_GIOCO;
    const e = this.err(
      obsoleta
        ? 'La tua versione del gioco è obsoleta: riavvialo per aggiornarlo.'
        : 'Chi ha creato la stanza ha una versione obsoleta del gioco: deve riavviarlo e creare ' +
            'un’altra stanza.',
    );
    e.obsoleta = obsoleta;
    return e;
  },

  async join(name, host) {
    this.ferma?.();
    await this.lib();
    const opt = this.opt || (await this.reti());
    const HID = 'trofeozip26-' + name;
    const VIA = this.attesa;
    const dice = t => this.dice?.(t);
    const data = new Map();
    const conns = new Map();
    // Loghi dei team, uno per pilota: pesano, quindi passano una volta sola e mai durante una gara. In
    // stanza l'aspetto non cambia: è quello con cui si entra
    const loghi = new Map();
    const mioLogo = () => (Net.squadraMia() && Squadre.mia().logo) || '';
    let peer = null;
    let me = null;
    let cb = null;
    let lost = null;
    let open = true;
    let up = null;
    let timer = 0;
    let mine = false;
    let seen = Date.now();
    let dentro = false;
    let perso = 0;
    // ultima volta che questo dispositivo è rimasto senza rete o con la pagina ferma
    let assenza = { da: 0, fine: 0 }; // fine 0: manca ancora
    let motivo = '';
    let riprova = 0;
    let ok_;
    let no_;

    const small = d =>
      d && typeof d === 'object' && !Array.isArray(d) && JSON.stringify(d).length < 4096;

    const fire = () => {
      if (cb && open) {
        cb({
          peers: [...data].map(([id, d]) => ({
            peer: id,
            isMe: id === me,
            sameTab: id === me,
            kind: 'viewer',
            presence: d,
            logo: id === me ? mioLogo() : loghi.get(id),
          })),
        });
      }
    };

    const saluta = () => {
      try {
        if (host) {
          for (const o of conns.values()) {
            o.c?.send({ bye: 1 });
          }
        } else if (up?.open) {
          up.send({ bye: 1 });
        }
      } catch (e) {}
    };

    const close = (k = 0) => {
      if (!open) {
        return;
      }

      open = false;
      clearInterval(timer);
      clearTimeout(riprova);
      removeEventListener('pagehide', via);
      removeEventListener('online', torna);
      document.removeEventListener('visibilitychange', vista);
      const p = peer;

      if (k) {
        setTimeout(() => p?.destroy(), k);
      } else {
        p?.destroy();
      }
    };

    // chi entra: la stanza ha un'altra versione, si esce subito
    const rifiuta = versione => {
      const e = this.altraVersione(versione);
      saluta();
      close(300);

      if (dentro) {
        dice(e.msg);
        lost?.();
      } else {
        no_(e);
      }
    };

    // Chi crea la stanza: fuori chi ha un'altra versione. Dalla 59 basta il numero, il messaggio lo
    // scrive il gioco di chi entra. Fino alla 58 non lo conosce: glielo si fa leggere come messaggio
    // in chat e poi lo si scollega. Non entra mai fra i piloti
    const respingi = c => {
      if (c.metadata?.versione) {
        c.send({ versione: VERSIONE_GIOCO });
        setTimeout(() => c.close(), 800);
        return;
      }

      const { k, lk, ho, vg } = data.get(me) || {};
      const ch = [
        [
          Date.now(),
          'La tua versione del gioco è obsoleta: chiudilo e riaprilo per aggiornarlo, poi rientra.',
        ],
      ];
      c.send({ u: [[me, { k, lk, ho, vg, ch }]], x: [] });
      setTimeout(() => {
        if (c.open) {
          c.send({ bye: 1 });
          setTimeout(() => c.close(), 800);
        }
      }, 6000);
    };

    const via = () => {
      saluta();
      close();
    };

    // quota: parte dell'attesa. Vero se dal momento dal in poi ero io a mancare
    const senzaRete = (quota, dal = 0) => {
      const inizio = Math.max(assenza.da, dal);
      return (assenza.da && (assenza.fine || Date.now())) - inizio >= VIA * quota;
    };

    // colpa: 'mia' se manca la rete a me, 'loro' se chi ha creato la stanza non c'è più
    const fail = uscito => {
      if (!open) {
        return;
      }

      const colpa =
        uscito === 1
          ? 'loro'
          : senzaRete(0.4, (perso || Date.now()) - 15000)
            ? 'mia'
            : motivo === 'assente'
              ? 'loro'
              : '';
      close();

      if (lost) {
        lost(colpa);
      }
    };

    const drop = id => {
      const c = conns.get(id);

      if (!c) {
        return;
      }

      conns.delete(id);
      data.delete(id);
      loghi.delete(id);

      for (const o of conns.values()) {
        o.loghi.delete(id);
        o.dirty.delete(id);
        o.gone.push(id);
      }

      try {
        c.c?.close();
      } catch (e) {}

      fire();
    };

    const mark = id => {
      for (const [k, o] of conns) {
        if (k !== id) {
          o.dirty.add(id);
        }
      }
    };

    // il server di collegamento: se cade ci si ripresenta con lo stesso nome, così la stanza resta
    // raggiungibile
    const server = () => {
      if (!open || !peer || peer.destroyed || !peer.disconnected) {
        return;
      }

      try {
        peer.reconnect();
      } catch (e) {}
    };

    const torna = () => {
      if (!open || !peer || peer.destroyed) {
        return;
      }

      if (!peer.disconnected) {
        peer.disconnect();
      }

      server();
    };

    let nas = 0;

    const vista = () => {
      if (document.hidden) {
        nas = Date.now();
      } else if (nas && Date.now() - nas > 4000) {
        torna();
      }
    }; // al ritorno il vecchio collegamento può essere morto senza dirlo

    addEventListener('pagehide', via);
    addEventListener('online', torna);
    document.addEventListener('visibilitychange', vista);
    const T1 = Date.now() + VIA;

    const poi = (f, ms) => {
      clearTimeout(riprova);
      riprova = setTimeout(() => {
        if (open) {
          f();
        }
      }, ms);
    };

    const arreso = () =>
      this.err(
        motivo === 'rete'
          ? 'La stanza c’è, ma le vostre due reti non si collegano. Premete tutti e due “Prova ' +
              'la connessione” qui sotto. Intanto provate con lo stesso Wi-Fi.'
          : motivo === 'muta'
            ? 'La stanza c’è, ma chi l’ha creata non risponde: deve avere il gioco aperto in primo ' +
              'piano.'
            : motivo === 'server'
              ? 'Il server di collegamento non risponde. Riprova tra poco.'
              : 'Nessuna stanza con questo codice. Controlla il codice: chi l’ha creata deve tenere ' +
                'il gioco aperto.',
      );

    // chi entra: si riprova finché la stanza risponde o scade il tempo. Vale anche per rientrare
    // dopo una caduta
    const collega = () => {
      if (host || !open) {
        return;
      }

      const lim = dentro ? perso + VIA : motivo === 'assente' ? T1 - 15000 : T1;

      if (Date.now() > lim) {
        if (dentro) {
          fail();
        } else {
          no_(arreso());
        }

        return;
      }

      if (peer.destroyed) {
        return dentro ? fail() : nuovo();
      }

      if (peer.disconnected) {
        server();
        return poi(collega, 1500);
      }

      const c = peer.connect(HID, {
        serialization: 'json',
        reliable: true,
        metadata: { versione: VERSIONE_GIOCO },
      });

      if (!c) {
        return poi(collega, 1500);
      }

      const vecchio = up;
      up = c;

      try {
        vecchio?.close();
      } catch (e) {}

      const cade = () => {
        if (up !== c || !open) {
          return;
        }

        up = null;

        if (dentro && !perso) {
          perso = Date.now();
          dice('Collegamento perso, mi ricollego…');
        }

        poi(collega, 1500);
      };

      poi(
        () => {
          if (c.open) {
            return;
          }

          motivo = c.peerConnection?.remoteDescription ? 'rete' : 'muta';
          dice('La stanza non risponde ancora, riprovo…');
          cade();
        },
        dentro ? 9000 : 14000,
      );
      c.on('open', () => {
        if (up !== c) {
          return;
        }

        clearTimeout(riprova);
        seen = Date.now();
        c.send({ d: data.get(me) });
      });
      let verificata = false;
      c.on('data', m => {
        if (up !== c || !open) {
          return;
        }

        seen = Date.now();

        if (!m || typeof m !== 'object') {
          return;
        }

        if (m.full) {
          no_(this.err('La stanza è piena: si corre al massimo in dodici.'));
          return;
        }

        if (m.bye) {
          return fail(1);
        }

        // la stanza dichiara la versione nel primo messaggio; se manca è fino alla 58
        if (!verificata) {
          if (m.versione !== VERSIONE_GIOCO) {
            return rifiuta(+m.versione || 0);
          }

          verificata = true;

          if (mioLogo()) {
            c.send({ g: mioLogo() });
          }

          return;
        }

        if (m.g) {
          const [chi, logo] = Array.isArray(m.g) ? m.g : [];

          if (data.has(chi) && chi !== me && Squadre.logoValido(logo)) {
            loghi.set(chi, logo);
            fire();
          }

          return;
        }

        for (const x of Array.isArray(m.x) ? m.x : []) {
          if (x !== me) {
            data.delete(x);
            loghi.delete(x);
          }
        }

        for (const e of Array.isArray(m.u) ? m.u : []) {
          if (
            Array.isArray(e) &&
            typeof e[0] === 'string' &&
            e[0] !== me &&
            small(e[1]) &&
            (data.has(e[0]) || data.size < this.max)
          ) {
            data.set(e[0], e[1]);
          }
        }

        if (perso) {
          perso = 0;
          dice('Di nuovo in stanza');
        }

        dentro = true;
        ok_();
        fire();
      });
      c.on('close', cade);
      c.on('error', cade);
    };

    const nuovo = () => {
      const p = (peer = host ? new Peer(HID, opt) : new Peer(opt));
      p.on('error', e => {
        if (peer !== p || !open) {
          return;
        }

        const t = e.type;

        if (t === 'browser-incompatible') {
          return no_(this.err('Questo browser non permette il gioco online.'));
        }

        if (t === 'peer-unavailable') {
          motivo = 'assente';
          up = null;

          if (!dentro) {
            dice('Cerco la stanza. Chi l’ha creata deve avere il gioco aperto…');
          }

          return poi(collega, 2500);
        }

        if (me) {
          return;
        } // già presentato al server: ci pensa 'disconnected'

        if (t === 'unavailable-id') {
          return no_(this.err('Codice già in uso. Crea un’altra stanza.'));
        }

        motivo = 'server';

        if (Date.now() > T1 - VIA + 15000) {
          no_(arreso());
        } else {
          poi(nuovo, 2000);
        }
      });
      p.on('disconnected', () => {
        if (peer === p && open && !p.destroyed) {
          setTimeout(server, 1500);
        }
      });
      p.on('open', id => {
        if (peer !== p || me === id) {
          return;
        }

        data.delete(me);
        me = id;
        data.set(me, {});

        if (motivo === 'server') {
          motivo = '';
        }

        if (host) {
          dentro = true;
          ok_();
        } else {
          collega();
        }
      });

      if (host) {
        p.on('connection', c => {
          c.on('open', () => {
            if (c.metadata?.versione !== VERSIONE_GIOCO) {
              return respingi(c);
            }

            const v = conns.get(c.peer);

            if (!v && conns.size >= this.max - 1) {
              c.send({ full: 1 });
              setTimeout(() => c.close(), 800);
              return;
            }

            c.send({ versione: VERSIONE_GIOCO });
            conns.set(c.peer, {
              c,
              dirty: new Set(data.keys()),
              loghi: new Set([me, ...loghi.keys()].filter(id => id !== c.peer)),
              gone: v ? v.gone : [],
              seen: Date.now(),
            });

            try {
              if (v?.c) {
                v.c.close();
              }
            } catch (e) {}
          });
          c.on('data', m => {
            const o = conns.get(c.peer);

            if (!o || o.c !== c || !m) {
              return;
            }

            o.seen = Date.now();

            if (m.bye) {
              return drop(c.peer);
            }

            // il suo logo: vale il primo
            if (m.g && !o.logo && Squadre.logoValido(m.g)) {
              o.logo = true;
              loghi.set(c.peer, m.g);

              for (const [k, altro] of conns) {
                if (k !== c.peer) {
                  altro.loghi.add(c.peer);
                }
              }

              fire();
            }

            if (small(m.d)) {
              data.set(c.peer, m.d);
              mark(c.peer);
              fire();
            }
          });
          // caduto, non uscito: gli si tiene il posto finché torna
          c.on('close', () => {
            const o = conns.get(c.peer);

            if (o?.c === c) {
              o.c = null;
            }
          });
        });
      }
    };

    try {
      await new Promise((ok, no) => {
        ok_ = ok;
        no_ = no;
        this.ferma = () => no(this.err(''));
        nuovo();
      });
    } catch (e) {
      close();
      throw e;
    }

    // Senza rete: non rispondono né il server né gli altri. Se cade solo il server si continua a
    // correre, quindi non conta
    const segnaAssenza = now => {
      const sentito = host ? Math.max(0, ...[...conns.values()].map(o => o.seen)) : seen;
      const fuori =
        (navigator.onLine === false || peer.disconnected) && sentito > 0 && now - sentito > 6000;

      if (fuori && (!assenza.da || assenza.fine)) {
        assenza = { da: sentito, fine: 0 };
      } else if (!fuori && assenza.da && !assenza.fine) {
        assenza.fine = now;
      }
    };

    let beat = 0;
    let giro = Date.now();
    timer = setInterval(() => {
      const now = Date.now();
      const b = now - beat > 2500;

      if (b) {
        beat = now;
      }

      // pagina rimasta ferma: il silenzio era mio, si riparte a contare da adesso
      if (now - giro > 3000) {
        assenza = { da: giro, fine: now };
        seen = now;

        for (const o of conns.values()) {
          o.seen = now;
        }

        if (perso) {
          perso = now;
        }

        torna();
      }

      giro = now;
      segnaAssenza(now);

      if (host) {
        for (const [id, o] of conns) {
          if (now - o.seen > VIA) {
            drop(id);
            continue;
          }

          if (!o.c?.open || (o.c.dataChannel?.bufferedAmount || 0) > CODA_MASSIMA) {
            continue;
          }

          // un logo per volta, a fila vuota e dopo che chi lo riceve conosce già quel pilota
          if (o.loghi.size && !gara && !o.dirty.size && !o.c.dataChannel?.bufferedAmount) {
            const [id] = o.loghi;
            const logo = id === me ? mioLogo() : loghi.get(id);
            o.loghi.delete(id);

            if (logo) {
              try {
                o.c.send({ g: [id, logo] });
              } catch (e) {}
            }

            continue;
          }

          if (o.dirty.size || o.gone.length || b) {
            const m = {
              u: [...o.dirty].filter(k => data.has(k)).map(k => [k, data.get(k)]),
              x: o.gone,
            };

            o.dirty.clear();
            o.gone = [];

            try {
              o.c.send(m);
            } catch (e) {}
          }
        }
      } else if (!perso) {
        if (now - seen > 12000) {
          perso = now;
          dice('Collegamento perso, mi ricollego…');
          collega();
        } else if (
          (mine || b) &&
          up?.open &&
          (up.dataChannel?.bufferedAmount || 0) <= CODA_MASSIMA
        ) {
          mine = false;
          up.send({ d: data.get(me) });
        }
      }
    }, 60);
    return {
      senzaRete,

      presence: async d => {
        const n = { ...data.get(me), ...d };

        if (!small(n)) {
          throw Error('grande');
        }

        data.set(me, n);
        mine = true;

        if (host) {
          mark(me);
        }

        setTimeout(fire, 0);
      },

      onPeers: (f, e) => {
        cb = f;
        lost = e;
        setTimeout(fire, 0);

        return () => {
          cb = lost = null;
        };
      },

      leave: async () => {
        saluta();
        close(300);
      },
    };
  },
};
