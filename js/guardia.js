// Guardia: controlla che pezzi, regolazioni, tempi e velocità siano possibili.
// Il codice gira sul dispositivo di chi gioca, quindi in casa propria nessun controllo è assoluto.
// Online invece conta quello che verificano gli altri:
// ognuno dichiara lo scooter con cui corre (cf) e tutti ricalcolano dal proprio catalogo il tempo
// migliore possibile. Chi sta sotto è squalificato.
// Versione delle regole: va alzata quando cambiano catalogo o fisica. Chi ne ha un'altra deve
// ricaricare la pagina
const VERS = 56;

const Guardia = {
  // limiti di una regolazione per lo scooter dato
  campo(k, m) {
    if (!Object.hasOwn(ADJ, k)) {
      return null;
    }

    const d = adjD(k, m.m);

    if (k === 'bst') {
      d.max = part('tur', m.tur).bar || 2.1;
    }

    return d;
  },

  // numero ammesso più vicino; null se non è un numero
  num(k, v, m) {
    const d = this.campo(k, m);

    if (!d || typeof v !== 'number' || !Number.isFinite(v)) {
      return null;
    }

    return +clamp(
      (d.step >= 1 && d.names) || ['spi', 'mol'].includes(k) ? Math.round(v) : v,
      d.min,
      d.max,
    ).toFixed(2);
  },

  luci(l) {
    const o = { ...LU0 };

    for (const k in LUCI) {
      const v = l?.[k];

      if (typeof v === 'number' && Number.isFinite(v)) {
        o[k] = +clamp(v, 0, LUCI[k].max).toFixed(1);
      }
    }

    return o;
  },

  // rimette a posto montaggio e regolazioni di uno scooter: niente pezzi inventati, niente valori
  // fuori scala
  scooter(g) {
    const m = g.mount;

    if (!Object.hasOwn(MODELLI, m.m)) {
      m.m = 'zip';
    }

    for (const k of Object.keys(m)) {
      if (!['m', 'pil', 'lu', 'rotto'].includes(k) && !Object.hasOwn(PARTS, k)) {
        delete m[k];
      }
    }

    for (const k in PARTS) {
      const i = PARTS[k].items.find(i => i.id === m[k]);

      if (!i || !perMod(k, i, m.m)) {
        m[k] = diSerie(k, m.m);
      }
    }

    m.pil = { ...PIL0 };

    if (m.lu) {
      m.lu = this.luci(m.lu);
    }

    if (m.rotto && !Object.hasOwn(GUASTI, m.rotto)) {
      delete m.rotto;
    }

    const L = {};

    for (const k in g.luci || {}) {
      if (PARTS.cil.items.some(i => i.id === k)) {
        L[k] = this.luci(g.luci[k]);
      }
    }

    g.luci = L;
    const A = {};

    for (const t in g.adj || {}) {
      const D = RETTI.find(r => r.id === t);
      const a = g.adj[t];

      if (!D || !a || typeof a !== 'object') {
        continue;
      }

      let base;
      const o = (A[t] = {});

      for (const k in ADJ) {
        if (a[k] == null) {
          continue;
        }

        o[k] = this.num(k, a[k], m) ?? (base ||= baseSetup(m, D))[k];
      }

      for (const k in (base ||= baseSetup(m, D))) {
        o[k] ??= base[k];
      }
    }

    g.adj = A;
    return g;
  },

  // tutto il salvataggio
  salvataggio() {
    const n = (v, a, z, d) =>
      typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), a, z) : d;

    const c = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
    S.money = n(S.money, 0, 1e8, 800);
    S.name = String(S.name || 'Pilota').slice(0, 16);
    S.num = n(S.num, 1, 999, 26);
    S.sfide = n(S.sfide, 0, SFIDANTI.length - 1, 0);
    S.titles = n(S.titles, 0, 99, 0);
    S.team = okTeam(S.team);

    if (!Object.hasOwn(DIFF, S.diff)) {
      S.diff = 'amatore';
    }

    const O = {};

    for (const k in PARTS) {
      O[k] = [
        ...new Set(
          (Array.isArray(S.owned?.[k]) ? S.owned[k] : []).filter(id =>
            PARTS[k].items.some(i => i.id === id),
          ),
        ),
      ];
    }

    if (!S.owned?.car) {
      delete O.car;
    }

    S.owned = O;

    for (const k of ['vinti', 're']) {
      if (S[k] && !Array.isArray(S[k])) {
        S[k] = [];
      }
    }

    S.vinti = (S.vinti || []).filter(k => Object.hasOwn(TROFEI, k));

    if (Array.isArray(S.garage)) {
      S.garage = S.garage
        .filter(g => g && typeof g === 'object' && (g.mount || S.mount))
        .slice(0, 14);
    }

    for (const g of [S, ...(S.garage || [])]) {
      if (!g.mount) {
        continue;
      }

      this.scooter(g);

      if (g !== S) {
        g.n = String(g.n || '').slice(0, 18);

        if (g.tr && !Object.hasOwn(TROFEI, g.tr)) {
          delete g.tr;
        }
      }

      const l = g.look;

      if (l) {
        l.c = [0, 1, 2].map(i => c(l.c?.[i], ['#ff3b12', '#ff9d1c', '#b9e51e'][i]));
        l.rim = c(l.rim, '#17181a');
      }
    }

    this.record();
  },

  // Tempi e punte che nessun motore del catalogo può fare: tutta la potenza in accelerazione, senza
  // aria né attrito
  cv(m) {
    const f = famiglia(m || 'zip');
    return f === 'z' || f === 'r' ? 75 : f === 'sh' ? 135 : 200;
  },

  minimo(d, cv, m) {
    return Math.cbrt((9 * (is4(m) ? 200 : 118) * d * d) / (8 * cv * 735.5)) * 0.97;
  },

  record() {
    for (const [k, L] of Object.entries(S.tempi || {})) {
      const d = +k.split('_').at(-1);
      S.tempi[k] = (Array.isArray(L) ? L : [])
        .filter(x => {
          if (!x || !(x.t > 0) || !(d > 0)) {
            return false;
          }

          const m = Object.hasOwn(MODELLI, x.m || '') ? x.m : x.cc >= 300 ? 'tmax560' : 'zip';
          const cv = this.cv(m);
          return (
            !(x.cv > cv) &&
            x.t >= this.minimo(d, Math.min(cv, x.cv * 1.06 || cv), m) &&
            !(x.v > this.punta(m))
          );
        })
        .map(x => ({ ...x, cc: +x.cc || 70 }));

      if (!S.tempi[k].length) {
        delete S.tempi[k];
      }
    }

    for (const [k, t] of Object.entries(S.drag || {})) {
      const q = k.split('_');
      const cc = +q.at(-1);
      const d = +q.at(-2);
      const m = cc >= 300 ? (cc > 300 ? 'tmax560' : 'sh300') : 'zip';

      if (!(t >= this.minimo(d, this.cv(m), m))) {
        delete S.drag[k];
      }
    }

    if (S.punta && !(S.punta.v > 0 && S.punta.v <= this.punta('tmax560'))) {
      S.punta = null;
    }
  },

  punta(m) {
    const f = famiglia(m);
    return f === 'z' || f === 'r' ? 230 : f === 'sh' ? 270 : 340;
  },

  // --- online: scooter dichiarato, in numeri. Le posizioni valgono solo a parità di versione
  codifica(m, a, r) {
    return {
      r,
      m: m.m,
      p: Object.keys(PARTS).map(k => PARTS[k].items.findIndex(i => i.id === m[k])),
      a: Object.keys(ADJ).map(k => a[k] ?? null),
      l: Object.keys(LUCI).map(k => m.lu?.[k] || 0),
    };
  },

  decodifica(x) {
    if (!x || typeof x !== 'object' || typeof x.m !== 'string' || !Object.hasOwn(MODELLI, x.m)) {
      return null;
    }

    const K = Object.keys(PARTS);
    const A = Object.keys(ADJ);
    const L = Object.keys(LUCI);

    if (
      ![
        [x.p, K],
        [x.a, A],
        [x.l, L],
      ].every(([v, k]) => Array.isArray(v) && v.length === k.length)
    ) {
      return null;
    }

    const m = { m: x.m, pil: { ...PIL0, kg: PESO }, lu: {} };
    const a = {};

    for (let i = 0; i < K.length; i++) {
      const p = Number.isInteger(x.p[i]) && PARTS[K[i]].items[x.p[i]];

      if (!p || (!perMod(K[i], p, x.m) && p.id !== diSerie(K[i], x.m))) {
        return null;
      }

      m[K[i]] = p.id;
    }

    if (!is4(x.m)) {
      const c = part('cil', m.cil);

      if (!adatto('car', part('car', m.car), c) || !adatto('lam', part('lam', m.lam), c)) {
        return null;
      }
    }

    for (let i = 0; i < L.length; i++) {
      const v = x.l[i];

      if (!(typeof v === 'number' && v >= 0 && v <= LUCI[L[i]].max)) {
        return null;
      }

      m.lu[L[i]] = v;
    }

    for (let i = 0; i < A.length; i++) {
      const v = x.a[i];

      if (v == null) {
        continue;
      }

      if (this.num(A[i], v, m) !== v) {
        return null;
      }

      a[A[i]] = v;
    }

    for (const k in baseSetup(m, DRAGDEF)) {
      if (a[k] == null && k !== 'mix' && k !== 'bst') {
        return null;
      }
    }

    return { m, a };
  },

  // Il meglio che quello scooter può fare quel giorno su quella strada: via perfetta, raffiche
  // tutte a favore, motore in giornata sì, curve ignorate.
  // Il passo è lo stesso della gara: più largo, con le frizioni al limite, dà un'altra corsa
  limite(m, a, D, dist, M) {
    const c = calc(m, a, D);
    const T = via3d(D);
    const w = M.w - (0.5 + Math.abs(M.w) * 0.3) * 1.65;
    let t = 1e9;
    let v = 0;

    for (const peso of [0, 1]) {
      const X = inizio(c);
      const u = { thr: 1, aiuto: 0, peso, pow: 1.024 * M.dens };
      let s = 0;
      let q = 0;
      let t0 = null;

      while (s < dist && q < 240) {
        const h = 1 / 120;
        X.tuck = 1;
        suStrada(c, X, u, M, T.grade(s), w, h, 1.052);
        s += X.v * h;
        q += h;

        if (t0 == null && s > 0.3) {
          t0 = q;
        }

        v = Math.max(v, X.v);
      }

      if (s >= dist) {
        t = Math.min(t, q - t0);
      }
    }

    return { t: t > 1e8 ? 0 : t * 0.96 - 0.15, v: v * 1.1 + 2.5 };
  },

  memo: new Map(),

  // limite di un avversario, dai dati che trasmette. null: scooter non dichiarato o impossibile
  suo(r, rid, D, dist) {
    const x = r?.cf;

    if (!x || x.r !== rid) {
      return null;
    }

    const k = rid + JSON.stringify(x);

    if (!this.memo.has(k)) {
      if (this.memo.size > 40) {
        this.memo.clear();
      }

      let o = null;

      try {
        const g = this.decodifica(x);

        if (g && x.m === r.lk?.m && (part('cil', g.m.cil).cc || 70) === (+r.lk?.cc || 70)) {
          o = this.limite(g.m, g.a, D, dist, giornata(mulberry(rid), D));
        }
      } catch (e) {}

      this.memo.set(k, o);
    }

    return this.memo.get(k);
  },

  // il risultato sta in piedi?
  valido(r, db) {
    const o = this.suo(r, db.rid, strada(db.st), db.ds);
    const n = v => typeof v === 'number' && Number.isFinite(v);

    if (!o || ![r.f, r.rt, r.et, r.vf].every(n)) {
      return false;
    }

    return (
      r.rt >= 0 &&
      r.rt <= 20 &&
      Math.abs(r.f - r.rt - r.et) < 0.006 &&
      r.et >= o.t &&
      r.vf <= o.v * 3.6
    );
  },

  // fine del caricamento: catalogo e regole non si toccano più
  chiudi() {
    const g = o => {
      if (o && typeof o === 'object' && !Object.isFrozen(o)) {
        Object.freeze(o);
        Object.values(o).forEach(g);
      }
    };

    [
      PARTS,
      MODELLI,
      ADJ,
      ADJF,
      LUCI,
      DIFF,
      SFIDANTI,
      RIDERS,
      TROFEI,
      PUNTATE,
      ZPF,
      ZSF,
      RUL,
      RETTI,
      TEAM,
      PIL0,
      LU0,
      START,
      BUONI,
      TRUCCHI,
      GUASTI,
    ].forEach(g);
    Object.freeze(Guardia);
  },
};

// Modalità Boss: una firma al posto di un sì. La chiave che firma è cifrata con il codice, gli
// altri la verificano con quella pubblica: senza codice non si può fingere.
const Boss = {
  P: {
    kty: 'EC',
    crv: 'P-256',
    x: 'wywxbsYQ-aun7nwIgoek1dV3RS3UeCToMaMmGcflAx4',
    y: 'zUHkuk-y6F7vr5DdUw3G7zRtUs2ci0BhD8EG9Hus2A4',
  },
  C: [
    'Fvn0Z976Vut06MHGULTypA==',
    'nF97KzFOISuDYZSx',
    'ul9s9CkxaivKo0VhgB9VR9cl0zShUEB2jaPkQtqlAbz4/sJmb0NyO6iXDdtCfGzjdGfUNQ1HDrWKHy4=',
  ],
  k: null,
  ok: new Map(),
  b: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  t: s => new TextEncoder().encode(s),
  A: { name: 'ECDSA', hash: 'SHA-256' },

  async chiave(d) {
    const C = { name: 'ECDSA', namedCurve: 'P-256' };
    const k = await crypto.subtle.importKey('jwk', { ...this.P, d }, C, false, ['sign']);
    this.pub ||= await crypto.subtle.importKey('jwk', this.P, C, false, ['verify']);
    const m = this.t('prova');

    if (
      !(await crypto.subtle.verify(this.A, this.pub, await crypto.subtle.sign(this.A, k, m), m))
    ) {
      throw 0;
    }

    this.k = k;
    return true;
  },

  async apri(cod) {
    const [s, iv, c] = this.C.map(this.b);

    const K = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: s, iterations: 400000, hash: 'SHA-256' },
      await crypto.subtle.importKey('raw', this.t(cod), 'PBKDF2', false, ['deriveKey']),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );

    const d = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, K, c));
    await this.chiave(d);

    try {
      localStorage.setItem('zip27k', d);
    } catch (e) {}
  },

  // all'avvio: vale solo se c'è la chiave, non basta scriverlo nel salvataggio
  async riprendi(era) {
    let d = null;

    try {
      d = localStorage.getItem('zip27k');
    } catch (e) {}

    if (d && window.crypto?.subtle) {
      try {
        await this.chiave(d);
        S.boss = true;

        if (!race) {
          UI.re();
        }

        return;
      } catch (e) {}
    }

    if (era) {
      UI.toast('Modalità Boss: riscrivi il codice una volta');
    }
  },

  async firma(id) {
    const t = (Date.now() / 6e4) | 0;
    return {
      t,
      s: btoa(
        String.fromCharCode(
          ...new Uint8Array(await crypto.subtle.sign(this.A, this.k, this.t(id + '|' + t))),
        ),
      ),
    };
  },

  // vero solo a firma verificata; se è nuova la controlla e richiama fatto()
  vero(id, f, fatto) {
    if (
      !f ||
      typeof f.s !== 'string' ||
      f.s.length > 120 ||
      !Number.isInteger(f.t) ||
      Math.abs(Date.now() / 6e4 - f.t) > 1440
    ) {
      return false;
    }

    const k = id + f.t + f.s;

    if (this.ok.has(k)) {
      return this.ok.get(k);
    }

    if (this.ok.size > 200) {
      this.ok.clear();
    }

    this.ok.set(k, false);
    (async () => {
      this.pub ||= await crypto.subtle.importKey(
        'jwk',
        this.P,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
      );

      if (await crypto.subtle.verify(this.A, this.pub, this.b(f.s), this.t(id + '|' + f.t))) {
        this.ok.set(k, true);
        fatto();
      }
    })().catch(() => {});
    return false;
  },
};

Guardia.salvataggio();
garageOk();
Guardia.chiudi();
