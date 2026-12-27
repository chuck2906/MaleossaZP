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

  daBase64: testo => Uint8Array.from(atob(testo), carattere => carattere.charCodeAt(0)),
  inByte: testo => new TextEncoder().encode(testo),

  suo: () => !!Conto.nick && Conto.dati.u === Capo.ACCOUNT,
  acceso: () => !!Capo.chiave && Capo.suo() && salvataggio.opt.capo !== 0,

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

  async firma(id) {
    const minuto = (Date.now() / 6e4) | 0;
    const firma = await crypto.subtle.sign(this.FIRMA, this.chiave, this.inByte(id + '|' + minuto));
    return { t: minuto, s: btoa(String.fromCharCode(...new Uint8Array(firma))) };
  },

  // vero solo a firma verificata: una nuova si controlla, poi si richiama fatto()
  valida(id, firma, fatto) {
    if (
      !firma ||
      typeof firma.s !== 'string' ||
      firma.s.length > 120 ||
      !Number.isInteger(firma.t) ||
      Math.abs(Date.now() / 6e4 - firma.t) > 1440 ||
      !window.crypto?.subtle
    ) {
      return false;
    }

    const voce = id + '|' + firma.t;
    const chiave = voce + '|' + firma.s;

    if (!this.firme.has(chiave)) {
      if (this.firme.size > 200) {
        this.firme.clear();
      }

      this.firme.set(chiave, false);
      (async () => {
        if (await this.verifica(this.daBase64(firma.s), voce)) {
          this.firme.set(chiave, true);
          fatto();
        }
      })().catch(() => {});
    }

    return this.firme.get(chiave);
  },

  // in stanza ci si presenta con la firma, legata al proprio collegamento
  presenta(io) {
    if (!io || !this.acceso() || this.firmato === io.id) {
      return;
    }

    this.firmato = io.id;
    this.firma(io.id)
      .then(firma => Net.collegamento?.presence({ bf: firma }))
      .catch(() => (this.firmato = null));
  },
};
