// Stanze online: ogni pagina simula il proprio scooter e ne trasmette lo stato assoluto.
// Sfide di un turno: in due l'ultimo rimasto passa da solo, in tre si divide in gruppi da tre e da
// due, così corrono tutti
const batterie = (L, k) => {
  const n = L.length;
  const h = Math.ceil(n / k);
  const o = [];
  let i = 0;

  for (let j = 0; j < h; j++) {
    const m = k === 2 ? 2 : Math.floor(n / h) + (j < n % h ? 1 : 0);
    o.push(L.slice(i, i + m));
    i += m;
  }

  return o;
};

const Net = {
  room: null,
  r: null,
  rid: 0,
  host: false,
  peers: [],

  async avail() {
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
        new Promise(r => setTimeout(() => r(null), 9000)),
      ]);
    } catch (e) {}

    return !!this.room;
  },

  look() {
    return { ...playerLook(), name: S.name, cc: classe() };
  },

  async join(code, host) {
    if (!(await this.avail())) {
      throw Error('no');
    }

    await this.leave();
    this.r = await this.room.join('zip-' + code, host);
    this.code = code;
    this.host = host;
    this.rid = 0;
    this.db = null;
    this.segnato = 0;
    const L = this.look();
    await this.r.presence({
      k: S.name.slice(0, 16),
      lk: {
        cc: L.cc,
        m: L.m,
        f: L.f,
        r: L.r,
        c: L.c,
        num: L.num,
        rim: L.rim || null,
        tb: L.tb ? 1 : 0,
        np: L.np ? 1 : 0,
        l: okTeam(L.l),
        te: okTeam(L.te),
        zv: L.zv || 0,
      },
      ho: host ? Date.now() : 0,
      vg: VERS,
      rid: 0,
      f: 0,
    });
    this.off = this.r.onPeers(
      c => this.change(c),
      () => {
        UI.netLost();
      },
    );
    Chat.apri();
  },

  // direttore è solo chi ha aperto la stanza: lo dice il collegamento, non il messaggio. Boss solo
  // con la firma
  clean(p) {
    const q = p.presence && typeof p.presence === 'object' ? p.presence : {};
    const l = q.lk || {};
    const col = (x, d) => (/^#[0-9a-f]{6}$/i.test(x) ? x : d);
    const c = Array.isArray(l.c) ? l.c : [];
    return {
      id: p.peer,
      me: p.sameTab,
      ho: WEB && p.peer !== 'trofeozip26-zip-' + this.code ? 0 : +q.ho || 0,
      boss:
        q.bo === 1 &&
        Boss.vero(p.peer, q.bf, () => {
          if (this.ult) {
            this.change(this.ult);
          }
        }),
      look: {
        cc: [94, 100, 115, 125, 180, 300, 500, 560].includes(l.cc) ? l.cc : 70,
        m: Object.keys(MODELLI).includes(l.m) ? l.m : 'zip',
        f: l.f === 2 ? 2 : 1,
        r: l.r === 2 ? 2 : 1,
        c: [col(c[0], '#e1121b'), col(c[1], '#ffffff'), col(c[2], '#111111')],
        rim: col(l.rim, undefined),
        tb: l.tb === 1 ? 1 : 0,
        np: l.np === 1 ? 1 : 0,
        l: okTeam(l.l),
        te: okTeam(l.te),
        zv: clamp(Math.round(+l.zv) || 0, 0, 20),
        num: clamp(Math.round(+l.num) || 0, 0, 999),
        name: String(q.k || 'Pilota').slice(0, 16),
      },
      raw: q,
    };
  },

  change(c) {
    this.ult = c;
    this.peers = c.peers.filter(p => p.kind === 'viewer').map(p => this.clean(p));
    const h = this.peers.filter(p => p.ho).sort((a, b) => a.ho - b.ho)[0];
    this.isHost = h ? h.me : false;
    this.hostP = h;
    Chat.leggi(this.peers);

    {
      const io = this.peers.find(p => p.me);

      if (io && S.boss && S.bossOn !== false && Boss.k && this.fir !== io.id) {
        this.fir = io.id;
        Boss.firma(io.id)
          .then(bf => this.r?.presence({ bo: 1, bf }))
          .catch(() => {});
      }
    }

    if (!h && this.rimborsa()) {
      UI.toast('Direttore di gara uscito: posta restituita');
    }

    if (h && h.raw.rid && h.raw.rid !== this.rid) {
      const prima = this.rid;
      this.rid = h.raw.rid;

      if (h.raw.vg !== VERS) {
        UI.toast('Il direttore di gara ha un’altra versione del gioco: ricaricate tutti la pagina');
      }

      const g = Array.isArray(h.raw.gr) ? h.raw.gr.slice(0, 12) : [];

      if (h.raw.vg === VERS && h.raw.tk === 'drag' && g.length) {
        const D = strada(h.raw.st);
        this.db = {
          rid: this.rid,
          st: D.id,
          ds: D.dist.includes(+h.raw.ds) ? +h.raw.ds : D.dist.at(-1),
          rd: clamp(Math.round(+h.raw.rd) || 1, 1, 9),
          nc: h.raw.nc === 3 ? 3 : 2,
        };

        const v = id => {
          const p = this.peers.find(p => p.id === id);
          return p
            ? { id, me: p.me, boss: p.boss, name: p.look.name, cc: p.look.cc, look: p.look }
            : null;
        };

        this.db.hs = batterie(g, this.db.nc)
          .map(x => x.map(v).filter(Boolean))
          .filter(x => x.length);
        this.db.gr = this.db.hs.flat();
        this.versa(prima, +h.raw.bg || 0);
        UI.startDrag();
      }
    }

    if (this.db && h && h.raw.fo === this.db.rid) {
      this.db.force = 1;
    }

    if (race && race.net) {
      for (const b of race.riv) {
        const p = this.peers.find(p => p.id === b.peer);

        if (p) {
          race.feed(p.raw, b);
        } else {
          b.gone = true;
        }
      }
    }

    this.punti();
    this.salda();
    UI.netChange();
  },

  // posta: la decide il direttore di gara, corre solo chi l'accetta, e ognuno muove soltanto i
  // propri soldi. pk è la cifra accettata, pr il tabellone precedente
  bt() {
    const v = +this.hostP?.raw.bt || 0;
    return [50, 100, 250, 500, 1000].includes(v) ? v : 0;
  },

  accetta(p) {
    return p.raw.pk === this.bt() && p.raw.pr === this.rid;
  },

  punta(v) {
    if (!this.r) {
      return;
    }

    this.ac = v ? { v, r: this.rid } : null;
    this.r.presence({ pk: v || 0, pr: this.rid }).catch(() => {});
  },

  versa(prima, v) {
    if (this.db.rd > 1) {
      return;
    }

    this.rimborsa();
    const a = this.ac;
    this.ac = null;

    if (!v || !a || a.v !== v || a.r !== prima || S.money < v || !this.db.gr.some(p => p.me)) {
      return;
    }

    S.money -= v;
    S.posta = { v, tot: v * this.db.gr.length };
    save();
  },

  rimborsa() {
    if (!S.posta) {
      return 0;
    }

    S.money += S.posta.v;
    S.posta = null;
    save();
    return 1;
  },

  salda() {
    const P = S.posta;

    if (!P || !this.db) {
      return;
    }

    const d = this.duels().find(d => d.L.some(p => p.me));

    if (!d || !d.ok) {
      return;
    }

    if (!d.w) {
      this.rimborsa();
      UI.toast('Nessun vincitore: posta restituita');
      return;
    }

    if (!d.w.me) {
      S.posta = null;
      save();
      UI.toast('Hai perso la posta di ' + eur(P.v));
    } else if (this.champ()?.me) {
      S.money += P.tot;
      S.posta = null;
      save();
      UI.toast('Incassi il piatto: ' + eur(P.tot));
    }
  },

  // drag: esito di ogni sfida, calcolato allo stesso modo da tutti sui dati della stanza
  // chi dichiara tempi impossibili o uno scooter che non esiste vale come uscito
  falso(p) {
    const r = this.raw(p.id);
    return !!r && !p.boss && r.rr === this.db.rid && r.f > 0 && !Guardia.valido(r, this.db);
  },

  raw(id) {
    return this.peers.find(p => p.id === id)?.raw;
  },

  score(p, force) {
    const r = this.raw(p.id);

    if (!r) {
      return -1;
    }

    if (r.rr !== this.db.rid) {
      return force ? 0 : null;
    }

    if (this.falso(p)) {
      return -1;
    }

    const s = clamp(+r.s || 0, 0, 4500) / 1e4;
    return r.f > 0 ? (p.boss ? 2000 : 1000) - r.f : r.f < 0 || force ? s : null;
  },

  duels(force) {
    const D = this.db;
    const o = [];
    force = force || D.force;

    for (const L of D.hs) {
      const V = L.map(p => [this.score(p, force), p]).filter(v => v[0] !== -1);
      let ok = true;
      let w = null;

      if (V.length === 1) {
        w = V[0][1];
      } else if (V.some(v => v[0] == null)) {
        ok = false;
      } else if (V.length) {
        w = V.reduce((a, b) => (b[0] > a[0] ? b : a))[1];
      }

      o.push({ L, ok, w });
    }

    return o;
  },

  champ() {
    const D = this.db;

    if (!D) {
      return null;
    }

    const L = this.duels();
    return (L.length === 1 && L[0].ok && L[0].w) || null;
  },

  dragGo(ids, st, ds, rd, bg = 0, nc = 2) {
    let r = (Date.now() % 1e9) | 0 || 1;

    if (r === this.rid) {
      r++;
    }

    this.r.presence({ rid: r, tk: 'drag', st, ds, rd, bg, nc, gr: ids }).catch(() => {});
  },

  // chi ha un'altra versione non si può controllare: non corre
  vecchi() {
    return this.peers.filter(p => p.raw.vg !== VERS);
  },

  dragNew(st, ds) {
    const v = this.bt();

    const a = this.peers
      .filter(p => p.raw.vg === VERS && (!v || this.accetta(p)))
      .slice(0, 12)
      .map(p => p.id);

    if (a.length < 2) {
      UI.toast(
        v && this.peers.length > 1
          ? 'Servono almeno due piloti che accettano la posta'
          : 'Serve almeno un altro pilota nella stanza',
      );
      return;
    }

    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }

    this.dragGo(a, st, ds, 1, v, UI.dr.nc === 2 ? 2 : 3);
  },

  dragNext() {
    this.punti(true);
    const L = this.duels(true);

    const w = L.filter(d => d.w && d.L.length < 2)
      .concat(L.filter(d => d.w && d.L.length > 1))
      .map(d => d.w.id);

    if (w.length > 1) {
      this.dragGo(w, this.db.st, this.db.ds, this.db.rd + 1, 0, this.db.nc);
    } else {
      this.db.force = 1;
      this.r.presence({ fo: this.rid }).catch(() => {});
      UI.netChange();
    }
  },

  send(P, now) {
    if (!this.r || now - (this.ls || 0) < 70) {
      return;
    }

    this.ls = now > 1e11 ? 0 : now;
    this.r.presence(P.packet()).catch(() => {});
  },

  async leave() {
    this.fir = this.ult = null;
    Chat.via();

    if (S.posta) {
      S.posta = null;
      save();
    }

    this.ac = null;
    this.hostP = null;

    if (this.off) {
      this.off();
    }

    this.off = null;
    const r = this.r;
    this.r = null;
    this.peers = [];
    this.db = null;

    if (r) {
      try {
        await r.leave();
      } catch (e) {}
    }
  },
};
