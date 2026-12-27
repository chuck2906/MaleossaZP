// Il proprietario del gioco è imbattibile: vale solo con il suo account e dopo aver scritto una volta
// il codice. Gli altri non si fidano di un sì: la stanza riceve una firma e la controlla con la
// chiave pubblica. La chiave che firma è qui sotto cifrata con il codice, che non sta nel gioco.
// In stanza si vede accanto al nome, e prima di accettare una posta.
const Capo = {
  ACCOUNT: 'OM25uizBYGO5VNUXAA4f889crez2',
  LUNGO: 14, // lettere del codice
  PUBBLICA: {
    kty: 'EC',
    crv: 'P-256',
    x: 'kmoTStM1c2kQdhdRGIS0Oln3BQW8pTrouxmKZRCRs-k',
    y: 'VP5rqkFcUjXggpygd7mF3UgiTCrg8mP7woaFqHmhL8Q',
  },
  CIFRATA: [
    'XHQlM014YRqs3LGfG5ViXA==',
    'NjsGftG5eVx4oQcI',
    'GWVNWMCh7x2GSILRPPsFpqv5DzpbUXtSIa/1LpbIijXzSgYmrT6wRi4nhSBFXb/u3G1NesAyJ6vxwr0=',
  ],
  FIRMA: { name: 'ECDSA', hash: 'SHA-256' },
  CURVA: { name: 'ECDSA', namedCurve: 'P-256' },

  chiave: null,
  firme: new Map(),
  visti: new Set(),

  daBase64: testo => Uint8Array.from(atob(testo), carattere => carattere.charCodeAt(0)),
  inByte: testo => new TextEncoder().encode(testo),

  suo: () => !!Conto.nick && Conto.dati.u === Capo.ACCOUNT,
  acceso: () => !!Capo.chiave && Capo.suo() && salvataggio.opt.capo !== 0,

  // in questa stanza id è davvero lui: la sua firma è già stata controllata
  // La gara in corso se lo ricorda anche se esce
  riconosciuto: id =>
    Capo.visti.has(id) ||
    !!Net.tabellone?.gr.some(pilota => pilota.id === id && pilota.capo) ||
    (Capo.acceso() && !!Net.piloti.find(pilota => pilota.id === id)?.me),

  async verifica(firma, testo) {
    this.pubblica ||= crypto.subtle.importKey('jwk', this.PUBBLICA, this.CURVA, false, ['verify']);
    return crypto.subtle.verify(this.FIRMA, await this.pubblica, firma, this.inByte(testo));
  },

  async usa(segreto) {
    const chiave = await crypto.subtle.importKey(
      'jwk',
      { ...this.PUBBLICA, d: segreto },
      this.CURVA,
      false,
      ['sign'],
    );

    if (
      !(await this.verifica(
        await crypto.subtle.sign(this.FIRMA, chiave, this.inByte('prova')),
        'prova',
      ))
    ) {
      throw Error('chiave');
    }

    this.chiave = chiave;
  },

  // La chiave resta nei progressi, che su Firestore legge solo il suo account: così vale su tutti
  // i suoi dispositivi
  async apri(codice) {
    const [sale, iv, cifrato] = this.CIFRATA.map(this.daBase64);
    const chiave = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: sale, iterations: 400000, hash: 'SHA-256' },
      await crypto.subtle.importKey('raw', this.inByte(codice), 'PBKDF2', false, ['deriveKey']),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );
    const segreto = new TextDecoder().decode(
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, chiave, cifrato),
    );
    await this.usa(segreto);
    salvataggio.capo = segreto;
    delete salvataggio.opt.capo;
    salva();
  },

  avvia() {
    if (typeof salvataggio.capo === 'string' && window.crypto?.subtle) {
      this.usa(salvataggio.capo).catch(() => {});
    }
  },

  // La firma vale solo in questa stanza e solo per chi c'è: dentro ci sono i numeri a caso (nz) che
  // ognuno ha scelto entrando. Rimandarla altrove o più tardi non serve a niente
  testo: (id, numeri) => ['stanza', Net.code, id, ...numeri].join('|'),
  numero: dato => typeof dato === 'string' && /^[0-9a-f]{16}$/.test(dato),

  nuovaStanza() {
    this.firmato = null;
    this.visti = new Set(); // piloti già riconosciuti in questa stanza
    this.firme.clear();
  },

  // vero solo a firma verificata: una nuova si controlla, poi si richiama fatto()
  valida(id, firma, fatto) {
    if (this.visti.has(id)) {
      return true;
    }

    if (
      !firma ||
      typeof firma.s !== 'string' ||
      firma.s.length > 120 ||
      !Array.isArray(firma.n) ||
      firma.n.length > 12 ||
      !firma.n.every(this.numero) ||
      !firma.n.includes(Net.codiceMio) ||
      !window.crypto?.subtle
    ) {
      return false;
    }

    const { visti } = this;
    const voce = this.testo(id, firma.n);
    const chiave = voce + '|' + firma.s;

    if (!this.firme.has(chiave)) {
      if (this.firme.size > 200) {
        this.firme.clear();
      }

      this.firme.set(chiave, false);
      (async () => {
        if (await this.verifica(this.daBase64(firma.s), voce)) {
          visti.add(id);
          fatto();
        }
      })().catch(() => {});
    }

    return false;
  },

  // in stanza ci si presenta con la firma, rifatta quando entra qualcuno
  presenta(piloti) {
    const io = piloti.find(pilota => pilota.me);

    // se il proprietario esce cambio il mio numero: la sua firma di prima non vale più
    for (const id of this.visti) {
      if (!piloti.some(pilota => pilota.id === id)) {
        this.visti.delete(id);
        Net.codiceMio = casuale16();
        Net.collegamento?.presence({ nz: Net.codiceMio }).catch(() => {});
      }
    }

    if (!io || !this.acceso()) {
      return;
    }

    const numeri = piloti
      .map(pilota => pilota.raw.nz)
      .filter(this.numero)
      .sort();
    const voce = this.testo(io.id, numeri);

    if (!numeri.length || this.firmato === voce) {
      return;
    }

    this.firmato = voce;
    crypto.subtle
      .sign(this.FIRMA, this.chiave, this.inByte(voce))
      .then(firma =>
        Net.collegamento?.presence({
          bf: { n: numeri, s: btoa(String.fromCharCode(...new Uint8Array(firma))) },
        }),
      )
      .catch(() => (this.firmato = null));
  },
};
