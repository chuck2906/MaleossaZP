// Risultati online in due tempi. Chi arriva manda subito solo l'impronta del suo risultato (hi) e lo
// svela (hk e i tempi) quando tutti quelli della sua sfida sono arrivati, usciti o fermi: così
// nessuno sceglie il proprio tempo dopo aver letto quello degli altri. Il primo risultato svelato
// non si cambia più.
const sha256 = testo => {
  const primi = [];

  for (let n = 2; primi.length < 64; n++) {
    if (primi.every(primo => n % primo)) {
      primi.push(n);
    }
  }

  const frazione = x => ((x - Math.floor(x)) * 4294967296) | 0;
  const K = primi.map(primo => frazione(Math.cbrt(primo)));
  const H = primi.slice(0, 8).map(primo => frazione(Math.sqrt(primo)));
  const byte = [...new TextEncoder().encode(testo)];
  const lunghezza = byte.length * 8;
  byte.push(128);

  while (byte.length % 64 !== 56) {
    byte.push(0);
  }

  byte.push(0, 0, 0, 0, lunghezza >>> 24, lunghezza >>> 16, lunghezza >>> 8, lunghezza);
  const gira = (x, n) => (x >>> n) | (x << (32 - n));

  for (let inizio = 0; inizio < byte.length; inizio += 64) {
    const w = [];

    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        const j = inizio + i * 4;
        w[i] =
          ((byte[j] & 255) << 24) |
          ((byte[j + 1] & 255) << 16) |
          ((byte[j + 2] & 255) << 8) |
          (byte[j + 3] & 255);
      } else {
        const a = w[i - 15];
        const b = w[i - 2];
        w[i] =
          (w[i - 16] +
            (gira(a, 7) ^ gira(a, 18) ^ (a >>> 3)) +
            w[i - 7] +
            (gira(b, 17) ^ gira(b, 19) ^ (b >>> 10))) |
          0;
      }
    }

    let [a, b, c, d, e, f, g, h] = H;

    for (let i = 0; i < 64; i++) {
      const uno =
        (h + (gira(e, 6) ^ gira(e, 11) ^ gira(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const due = ((gira(a, 2) ^ gira(a, 13) ^ gira(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [a, b, c, d, e, f, g, h] = [(uno + due) | 0, a, b, c, (d + uno) | 0, e, f, g];
    }

    [a, b, c, d, e, f, g, h].forEach((x, i) => (H[i] = (H[i] + x) | 0));
  }

  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
};

const casuale16 = () =>
  [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');

const Arrivo = {
  FORZA: 20000, // millisecondi dal primo arrivo dopo i quali chi dirige può chiudere il turno
  CAMPI: ['f', 'rt', 'et', 'vf', 'sp'],

  rid: 0,
  tutti: new Map(), // sfida -> da quando sono arrivati tutti
  voci: new Map(), // pilota -> {prima, hi, ora, dati, fuori, chiuso, falso, s, f, mia}
  mio: null, // {rid, testo, dati} risultato da svelare
  primo: 0, // quando si è saputo del primo arrivo
  SVELA: 60000, // chi dopo questo tempo non ha ancora svelato il risultato è squalificato

  impronta(rid, id, dati, sale) {
    return sha256(JSON.stringify([rid, id, this.CAMPI.map(campo => dati[campo] ?? null), sale]));
  },

  // --- il mio
  // Quello che va nel pacchetto: solo l'impronta, oppure tutto se si può già svelare
  manda(rid, dati) {
    const io = Net.piloti.find(pilota => pilota.me);

    if (this.mio?.rid !== rid) {
      const sale = casuale16();
      this.mio = { rid, dati, sale, hi: this.impronta(rid, io?.id, dati, sale) };
    }

    return this.pacchetto();
  },

  pacchetto() {
    const { dati, sale, hi, svelato } = this.mio;
    return svelato ? { ...dati, hi, hk: sale } : { hi, f: 0 };
  },

  // tutti gli altri della mia sfida hanno mandato l'impronta, o non possono più arrivare
  svela() {
    const { mio } = this;

    if (!mio || mio.svelato || mio.rid !== this.rid || !Net.tabellone) {
      return;
    }

    const sfida = Net.tabellone.hs.find(piloti => piloti.some(pilota => pilota.me)) || [];

    if (
      Net.tabellone.force ||
      sfida.every(pilota => {
        const voce = this.voci.get(pilota.id);
        return pilota.me || !!(voce && (voce.hi || voce.fuori || voce.falso));
      })
    ) {
      mio.svelato = 1;
      Net.collegamento?.presence({ rr: mio.rid, ...this.pacchetto() }).catch(() => {});
    }
  },

  // --- quelli di tutti
  leggi() {
    const { tabellone } = Net;

    if (!tabellone) {
      return;
    }

    if (this.rid !== tabellone.rid) {
      this.rid = tabellone.rid;
      this.voci = new Map();
      this.primo = 0;
      this.tutti = new Map();
    }

    // Date e non performance: quella può fermarsi quando il telefono dorme
    const ora = Date.now();
    const mio = Net.piloti.find(pilota => pilota.me)?.raw;

    for (const { id, me } of tabellone.gr) {
      const dati = Net.piloti.find(pilota => pilota.id === id)?.raw;
      const voce = this.voci.get(id) || {};
      this.voci.set(id, voce);

      // dove ero io quando l'altro si è fatto sentire l'ultima volta
      if (dati && mio?.rr === dati.rr && (dati.s !== voce.s || dati.f !== voce.f)) {
        Object.assign(voce, { s: dati.s, f: dati.f, mia: +mio.s });
      }

      if (voce.dati || voce.falso) {
        continue;
      }

      if (!dati) {
        voce.fuori = 1;
      } else if (dati.rr === tabellone.rid) {
        voce.prima ||= { ora, t: Number.isFinite(dati.t) ? dati.t : 0 };

        if (!(voce.fuori || voce.chiuso)) {
          this.registra(voce, dati, id, me, ora);
        }
      }

      if (voce.hi || voce.fuori || voce.falso) {
        this.primo ||= ora;
      }
    }

    // turno chiuso: chi non è arrivato adesso non arriva più
    if (tabellone.force) {
      for (const voce of this.voci.values()) {
        voce.chiuso = !voce.hi;
      }
    }

    // tutti arrivati, ma qualcuno non svela il suo tempo dopo aver visto gli altri
    for (const sfida of tabellone.hs) {
      const voci = sfida.map(({ id }) => this.voci.get(id));

      if (tabellone.force || voci.every(voce => voce.hi || voce.fuori || voce.falso)) {
        const da = this.tutti.get(sfida) || ora;
        this.tutti.set(sfida, da);

        for (const voce of voci) {
          if (ora - da > this.SVELA && voce.hi && !voce.dati) {
            voce.falso = 1;
          }
        }
      }
    }

    this.svela();
  },

  registra(voce, dati, id, me, ora) {
    if (dati.f < 0) {
      voce.fuori = 1;
      return;
    }

    if (!voce.hi && typeof dati.hi === 'string' && /^[0-9a-f]{64}$/.test(dati.hi)) {
      voce.hi = dati.hi;
      voce.ora = ora;
    }

    if (dati.f > 0) {
      if (
        voce.hi &&
        dati.hi === voce.hi &&
        this.impronta(this.rid, id, dati, dati.hk) === voce.hi &&
        dati.s >= Net.tabellone.ds - 1 &&
        (me || !this.troppoPresto(voce, dati.f, id))
      ) {
        voce.dati = Object.fromEntries(this.CAMPI.map(campo => [campo, dati[campo]]));
      } else {
        voce.falso = 1;
      }
    }
  },

  // Un tempo non può arrivare prima di quando è passato davvero. Si guarda solo nella propria sfida:
  // lì il semaforo aspetta che tutti siano pronti. Il margine è largo, la rete può tardare
  troppoPresto(voce, totale, id) {
    const sfida = Net.tabellone.hs.find(piloti => piloti.some(pilota => pilota.me));

    if (!sfida?.some(pilota => pilota.id === id)) {
      return false;
    }

    const passati = ((voce.ora - voce.prima.ora) / 1000) * 1.05;
    return voce.prima.t <= 1
      ? totale - Math.max(-9, voce.prima.t) > passati + 2.5
      : totale - 1 > passati + 8;
  },

  // i dati di un pilota con il risultato già controllato: f resta 0 finché non è svelato
  controllati(id, dati) {
    if (!dati || dati.rr !== this.rid) {
      return dati;
    }

    const voce = this.voci.get(id);
    return voce?.falso || voce?.fuori
      ? { ...dati, f: -1 }
      : { ...dati, f: 0, ...voce?.dati, arrivato: !!voce?.hi && !voce.dati };
  },

  // --- chiusura del turno senza aspettare chi manca
  puoForzare: (margine = 0) =>
    !!Arrivo.primo && Date.now() - Arrivo.primo >= Arrivo.FORZA - margine,

  // sto ancora correndo: il turno non si chiude sotto le mie ruote
  inCorsa(rid) {
    return (
      !!UI.inArrivo?.net ||
      (!!gara?.net && gara.rid === rid && !gara.P.done && !gara.P.lost && gara.t < gara.tmax)
    );
  },
};
