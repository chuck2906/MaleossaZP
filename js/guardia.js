// Guardia: controlla che pezzi, regolazioni, tempi e velocità siano possibili.
// Il codice gira sul dispositivo di chi gioca, quindi in casa propria nessun controllo è assoluto.
// Online invece conta quello che verificano gli altri:
// ognuno dichiara lo scooter con cui corre (cf) e tutti ricalcolano dal proprio catalogo il tempo
// migliore possibile. Chi sta sotto è squalificato.
// Versione delle regole: va alzata quando cambiano catalogo o fisica. Chi ne ha un'altra deve
// ricaricare la pagina
const VERSIONE_REGOLE = 56;

const Guardia = {
  // limiti di una regolazione per lo scooter dato
  limitiRegolazione(voce, montaggio) {
    if (!Object.hasOwn(ADJ, voce)) {
      return null;
    }

    const limiti = adjD(voce, montaggio.m);

    if (voce === 'bst') {
      limiti.max = part('tur', montaggio.tur).bar || 2.1;
    }

    return limiti;
  },

  // numero ammesso più vicino; null se non è un numero
  valoreAmmesso(voce, numero, montaggio) {
    const limiti = this.limitiRegolazione(voce, montaggio);

    if (!limiti || typeof numero !== 'number' || !Number.isFinite(numero)) {
      return null;
    }

    return +clamp(
      (limiti.step >= 1 && limiti.names) || ['spi', 'mol'].includes(voce)
        ? Math.round(numero)
        : numero,
      limiti.min,
      limiti.max,
    ).toFixed(2);
  },

  luciAmmesse(lavorazioni) {
    const ammesse = { ...LU0 };

    for (const voce in LUCI) {
      const millimetri = lavorazioni?.[voce];

      if (typeof millimetri === 'number' && Number.isFinite(millimetri)) {
        ammesse[voce] = +clamp(millimetri, 0, LUCI[voce].max).toFixed(1);
      }
    }

    return ammesse;
  },

  // rimette a posto montaggio e regolazioni di uno scooter: niente pezzi inventati, niente valori
  // fuori scala
  correggiScooter(scooter) {
    const montaggio = scooter.mount;

    if (!Object.hasOwn(MODELLI, montaggio.m)) {
      montaggio.m = 'zip';
    }

    for (const chiave of Object.keys(montaggio)) {
      if (!['m', 'pil', 'lu', 'rotto'].includes(chiave) && !Object.hasOwn(PARTS, chiave)) {
        delete montaggio[chiave];
      }
    }

    for (const tipo in PARTS) {
      const pezzo = PARTS[tipo].items.find(voce => voce.id === montaggio[tipo]);

      if (!pezzo || !perMod(tipo, pezzo, montaggio.m)) {
        montaggio[tipo] = diSerie(tipo, montaggio.m);
      }
    }

    montaggio.pil = { ...PIL0 };

    if (montaggio.lu) {
      montaggio.lu = this.luciAmmesse(montaggio.lu);
    }

    if (montaggio.rotto && !Object.hasOwn(GUASTI, montaggio.rotto)) {
      delete montaggio.rotto;
    }

    const luciAmmesse = {};

    for (const cilindro in scooter.luci || {}) {
      if (PARTS.cil.items.some(i => i.id === cilindro)) {
        luciAmmesse[cilindro] = this.luciAmmesse(scooter.luci[cilindro]);
      }
    }

    scooter.luci = luciAmmesse;
    const regolazioniAmmesse = {};

    for (const strada in scooter.adj || {}) {
      const percorso = RETTI.find(voce => voce.id === strada);
      const regolazioni = scooter.adj[strada];

      if (!percorso || !regolazioni || typeof regolazioni !== 'object') {
        continue;
      }

      let ideali;
      const ammesse = (regolazioniAmmesse[strada] = {});

      for (const voce in ADJ) {
        if (regolazioni[voce] == null) {
          continue;
        }

        ammesse[voce] =
          this.valoreAmmesso(voce, regolazioni[voce], montaggio) ??
          (ideali ||= baseSetup(montaggio, percorso))[voce];
      }

      for (const voce in (ideali ||= baseSetup(montaggio, percorso))) {
        ammesse[voce] ??= ideali[voce];
      }
    }

    scooter.adj = regolazioniAmmesse;
    return scooter;
  },

  // tutto il salvataggio
  correggiSalvataggio() {
    const intero = (dato, minimo, massimo, predefinito) =>
      typeof dato === 'number' && Number.isFinite(dato)
        ? clamp(Math.round(dato), minimo, massimo)
        : predefinito;

    const colore = (dato, predefinito) => (/^#[0-9a-f]{6}$/i.test(dato) ? dato : predefinito);
    salvataggio.money = intero(salvataggio.money, 0, 1e8, 800);
    salvataggio.name = String(salvataggio.name || 'Pilota').slice(0, 16);
    salvataggio.num = intero(salvataggio.num, 1, 999, 26);
    salvataggio.sfide = intero(salvataggio.sfide, 0, SFIDANTI.length - 1, 0);
    salvataggio.titles = intero(salvataggio.titles, 0, 99, 0);
    salvataggio.team = okTeam(salvataggio.team);

    if (!Object.hasOwn(DIFF, salvataggio.diff)) {
      salvataggio.diff = 'amatore';
    }

    const posseduti = {};

    for (const tipo in PARTS) {
      posseduti[tipo] = [
        ...new Set(
          (Array.isArray(salvataggio.owned?.[tipo]) ? salvataggio.owned[tipo] : []).filter(id =>
            PARTS[tipo].items.some(pezzo => pezzo.id === id),
          ),
        ),
      ];
    }

    if (!salvataggio.owned?.car) {
      delete posseduti.car;
    }

    salvataggio.owned = posseduti;

    for (const campo of ['vinti', 're']) {
      if (salvataggio[campo] && !Array.isArray(salvataggio[campo])) {
        salvataggio[campo] = [];
      }
    }

    salvataggio.vinti = (salvataggio.vinti || []).filter(premio => Object.hasOwn(TROFEI, premio));

    if (Array.isArray(salvataggio.garage)) {
      salvataggio.garage = salvataggio.garage
        .filter(
          scooter => scooter && typeof scooter === 'object' && (scooter.mount || salvataggio.mount),
        )
        .slice(0, 14);
    }

    for (const scooter of [salvataggio, ...(salvataggio.garage || [])]) {
      if (!scooter.mount) {
        continue;
      }

      this.correggiScooter(scooter);

      if (scooter !== salvataggio) {
        scooter.n = String(scooter.n || '').slice(0, 18);

        if (scooter.tr && !Object.hasOwn(TROFEI, scooter.tr)) {
          delete scooter.tr;
        }
      }

      const aspetto = scooter.look;

      if (aspetto) {
        aspetto.c = [0, 1, 2].map(indice =>
          colore(aspetto.c?.[indice], ['#ff3b12', '#ff9d1c', '#b9e51e'][indice]),
        );
        aspetto.rim = colore(aspetto.rim, '#17181a');
      }
    }

    this.correggiRecord();
  },

  // Tempi e punte che nessun motore del catalogo può fare: tutta la potenza in accelerazione, senza
  // aria né attrito
  potenzaMassima(modello) {
    const tipoMotore = famiglia(modello || 'zip');
    return tipoMotore === 'z' || tipoMotore === 'r' ? 75 : tipoMotore === 'sh' ? 135 : 200;
  },

  tempoMinimo(distanza, potenza, modello) {
    return (
      Math.cbrt((9 * (is4(modello) ? 200 : 118) * distanza * distanza) / (8 * potenza * 735.5)) *
      0.97
    );
  },

  correggiRecord() {
    for (const [chiave, classifica] of Object.entries(salvataggio.tempi || {})) {
      const distanza = +chiave.split('_').at(-1);
      salvataggio.tempi[chiave] = (Array.isArray(classifica) ? classifica : [])
        .filter(tempoFatto => {
          if (!tempoFatto || !(tempoFatto.t > 0) || !(distanza > 0)) {
            return false;
          }

          const modello = Object.hasOwn(MODELLI, tempoFatto.m || '')
            ? tempoFatto.m
            : tempoFatto.cc >= 300
              ? 'tmax560'
              : 'zip';
          const potenza = this.potenzaMassima(modello);
          return (
            !(tempoFatto.cv > potenza) &&
            tempoFatto.t >=
              this.tempoMinimo(
                distanza,
                Math.min(potenza, tempoFatto.cv * 1.06 || potenza),
                modello,
              ) &&
            !(tempoFatto.v > this.velocitaMassima(modello))
          );
        })
        .map(tempoFatto => ({ ...tempoFatto, cc: +tempoFatto.cc || 70 }));

      if (!salvataggio.tempi[chiave].length) {
        delete salvataggio.tempi[chiave];
      }
    }

    for (const [chiave, secondi] of Object.entries(salvataggio.drag || {})) {
      const parti = chiave.split('_');
      const cilindrata = +parti.at(-1);
      const distanza = +parti.at(-2);
      const modello = cilindrata >= 300 ? (cilindrata > 300 ? 'tmax560' : 'sh300') : 'zip';

      if (!(secondi >= this.tempoMinimo(distanza, this.potenzaMassima(modello), modello))) {
        delete salvataggio.drag[chiave];
      }
    }

    if (
      salvataggio.punta &&
      !(salvataggio.punta.v > 0 && salvataggio.punta.v <= this.velocitaMassima('tmax560'))
    ) {
      salvataggio.punta = null;
    }
  },

  velocitaMassima(modello) {
    const tipoMotore = famiglia(modello);
    return tipoMotore === 'z' || tipoMotore === 'r' ? 230 : tipoMotore === 'sh' ? 270 : 340;
  },

  // --- online: scooter dichiarato, in numeri. Le posizioni valgono solo a parità di versione
  codifica(montaggio, regolazioni, idGara) {
    return {
      r: idGara,
      m: montaggio.m,
      p: Object.keys(PARTS).map(tipo =>
        PARTS[tipo].items.findIndex(pezzo => pezzo.id === montaggio[tipo]),
      ),
      a: Object.keys(ADJ).map(voce => regolazioni[voce] ?? null),
      l: Object.keys(LUCI).map(luce => montaggio.lu?.[luce] || 0),
    };
  },

  decodifica(dati) {
    if (
      !dati ||
      typeof dati !== 'object' ||
      typeof dati.m !== 'string' ||
      !Object.hasOwn(MODELLI, dati.m)
    ) {
      return null;
    }

    const tipi = Object.keys(PARTS);
    const vociRegolazione = Object.keys(ADJ);
    const vociLuci = Object.keys(LUCI);

    if (
      ![
        [dati.p, tipi],
        [dati.a, vociRegolazione],
        [dati.l, vociLuci],
      ].every(([valori, chiavi]) => Array.isArray(valori) && valori.length === chiavi.length)
    ) {
      return null;
    }

    const montaggio = { m: dati.m, pil: { ...PIL0, kg: PESO }, lu: {} };
    const regolazioni = {};

    for (let i = 0; i < tipi.length; i++) {
      const pezzo = Number.isInteger(dati.p[i]) && PARTS[tipi[i]].items[dati.p[i]];

      if (!pezzo || (!perMod(tipi[i], pezzo, dati.m) && pezzo.id !== diSerie(tipi[i], dati.m))) {
        return null;
      }

      montaggio[tipi[i]] = pezzo.id;
    }

    if (!is4(dati.m)) {
      const cilindro = part('cil', montaggio.cil);

      if (
        !adatto('car', part('car', montaggio.car), cilindro) ||
        !adatto('lam', part('lam', montaggio.lam), cilindro)
      ) {
        return null;
      }
    }

    for (let i = 0; i < vociLuci.length; i++) {
      const millimetri = dati.l[i];

      if (!(
        typeof millimetri === 'number' &&
        millimetri >= 0 &&
        millimetri <= LUCI[vociLuci[i]].max
      )) {
        return null;
      }

      montaggio.lu[vociLuci[i]] = millimetri;
    }

    for (let i = 0; i < vociRegolazione.length; i++) {
      const numero = dati.a[i];

      if (numero == null) {
        continue;
      }

      if (this.valoreAmmesso(vociRegolazione[i], numero, montaggio) !== numero) {
        return null;
      }

      regolazioni[vociRegolazione[i]] = numero;
    }

    for (const voce in baseSetup(montaggio, DRAGDEF)) {
      if (regolazioni[voce] == null && voce !== 'mix' && voce !== 'bst') {
        return null;
      }
    }

    return { m: montaggio, a: regolazioni };
  },

  // Il meglio che quello scooter può fare quel giorno su quella strada: via perfetta, raffiche
  // tutte a favore, motore in giornata sì, curve ignorate.
  // Il passo è lo stesso della gara: più largo, con le frizioni al limite, dà un'altra corsa
  limiteScooter(montaggio, regolazioni, percorso, distanza, condizioni) {
    const prestazioni = calc(montaggio, regolazioni, percorso);
    const tracciato = via3d(percorso);
    const ventoMigliore = condizioni.w - (0.5 + Math.abs(condizioni.w) * 0.3) * 1.65;
    let tempoMigliore = 1e9;
    let velocitaMigliore = 0;

    for (const peso of [0, 1]) {
      const stato = inizio(prestazioni);
      const comandi = { thr: 1, aiuto: 0, peso, pow: 1.024 * condizioni.dens };
      let spazio = 0;
      let orologio = 0;
      let istantePartenza = null;

      while (spazio < distanza && orologio < 240) {
        const passo = 1 / 120;
        stato.tuck = 1;
        suStrada(
          prestazioni,
          stato,
          comandi,
          condizioni,
          tracciato.grade(spazio),
          ventoMigliore,
          passo,
          1.052,
        );
        spazio += stato.v * passo;
        orologio += passo;

        if (istantePartenza == null && spazio > 0.3) {
          istantePartenza = orologio;
        }

        velocitaMigliore = Math.max(velocitaMigliore, stato.v);
      }

      if (spazio >= distanza) {
        tempoMigliore = Math.min(tempoMigliore, orologio - istantePartenza);
      }
    }

    return {
      t: tempoMigliore > 1e8 ? 0 : tempoMigliore * 0.96 - 0.15,
      v: velocitaMigliore * 1.1 + 2.5,
    };
  },

  cacheLimiti: new Map(),

  // limite di un avversario, dai dati che trasmette. null: scooter non dichiarato o impossibile
  limiteAvversario(dati, idGara, percorso, distanza) {
    const dichiarato = dati?.cf;

    if (!dichiarato || dichiarato.r !== idGara) {
      return null;
    }

    const chiave = idGara + JSON.stringify(dichiarato);

    if (!this.cacheLimiti.has(chiave)) {
      if (this.cacheLimiti.size > 40) {
        this.cacheLimiti.clear();
      }

      let limite = null;

      try {
        const scooter = this.decodifica(dichiarato);

        if (
          scooter &&
          dichiarato.m === dati.lk?.m &&
          (part('cil', scooter.m.cil).cc || 70) === (+dati.lk?.cc || 70)
        ) {
          limite = this.limiteScooter(
            scooter.m,
            scooter.a,
            percorso,
            distanza,
            giornata(mulberry(idGara), percorso),
          );
        }
      } catch (e) {}

      this.cacheLimiti.set(chiave, limite);
    }

    return this.cacheLimiti.get(chiave);
  },

  // il risultato sta in piedi?
  risultatoValido(dati, tabellone) {
    const limite = this.limiteAvversario(dati, tabellone.rid, strada(tabellone.st), tabellone.ds);
    const numero = dato => typeof dato === 'number' && Number.isFinite(dato);

    if (!limite || ![dati.f, dati.rt, dati.et, dati.vf].every(numero)) {
      return false;
    }

    return (
      dati.rt >= 0 &&
      dati.rt <= 20 &&
      Math.abs(dati.f - dati.rt - dati.et) < 0.006 &&
      dati.et >= limite.t &&
      dati.vf <= limite.v * 3.6
    );
  },

  // fine del caricamento: catalogo e regole non si toccano più
  bloccaCatalogo() {
    const congela = oggetto => {
      if (oggetto && typeof oggetto === 'object' && !Object.isFrozen(oggetto)) {
        Object.freeze(oggetto);
        Object.values(oggetto).forEach(congela);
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
      DATI,
      TEAM,
      PIL0,
      LU0,
      MONTAGGIO_INIZIALE,
      BUONI,
      TRUCCHI,
      GUASTI,
    ].forEach(congela);
    Object.freeze(Guardia);
  },
};

// Modalità Boss: una firma al posto di un sì. La chiave che firma è cifrata con il codice, gli
// altri la verificano con quella pubblica: senza codice non si può fingere.
const Boss = {
  CHIAVE_PUBBLICA: {
    kty: 'EC',
    crv: 'P-256',
    x: 'wywxbsYQ-aun7nwIgoek1dV3RS3UeCToMaMmGcflAx4',
    y: 'zUHkuk-y6F7vr5DdUw3G7zRtUs2ci0BhD8EG9Hus2A4',
  },
  CHIAVE_CIFRATA: [
    'Fvn0Z976Vut06MHGULTypA==',
    'nF97KzFOISuDYZSx',
    'ul9s9CkxaivKo0VhgB9VR9cl0zShUEB2jaPkQtqlAbz4/sJmb0NyO6iXDdtCfGzjdGfUNQ1HDrWKHy4=',
  ],
  chiavePrivata: null,
  firmeVerificate: new Map(),
  daBase64: testo => Uint8Array.from(atob(testo), carattere => carattere.charCodeAt(0)),
  inByte: testo => new TextEncoder().encode(testo),
  ALGORITMO_FIRMA: { name: 'ECDSA', hash: 'SHA-256' },

  async usaChiave(segreto) {
    const curva = { name: 'ECDSA', namedCurve: 'P-256' };
    const chiave = await crypto.subtle.importKey(
      'jwk',
      { ...this.CHIAVE_PUBBLICA, d: segreto },
      curva,
      false,
      ['sign'],
    );
    this.chiaveVerifica ||= await crypto.subtle.importKey(
      'jwk',
      this.CHIAVE_PUBBLICA,
      curva,
      false,
      ['verify'],
    );
    const messaggio = this.inByte('prova');

    if (
      !(await crypto.subtle.verify(
        this.ALGORITMO_FIRMA,
        this.chiaveVerifica,
        await crypto.subtle.sign(this.ALGORITMO_FIRMA, chiave, messaggio),
        messaggio,
      ))
    ) {
      throw 0;
    }

    this.chiavePrivata = chiave;
    return true;
  },

  async apri(codice) {
    const [sale, iv, cifrato] = this.CHIAVE_CIFRATA.map(this.daBase64);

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
    await this.usaChiave(segreto);

    try {
      localStorage.setItem('zip27k', segreto);
    } catch (e) {}
  },

  // all'avvio: vale solo se c'è la chiave, non basta scriverlo nel salvataggio
  async riprendi(eraAttiva) {
    let segreto = null;

    try {
      segreto = localStorage.getItem('zip27k');
    } catch (e) {}

    if (segreto && window.crypto?.subtle) {
      try {
        await this.usaChiave(segreto);
        salvataggio.boss = true;

        if (!gara) {
          UI.ridisegna();
        }

        return;
      } catch (e) {}
    }

    if (eraAttiva) {
      UI.toast('Modalità Boss: riscrivi il codice una volta');
    }
  },

  async firma(id) {
    const minuto = (Date.now() / 6e4) | 0;
    return {
      t: minuto,
      s: btoa(
        String.fromCharCode(
          ...new Uint8Array(
            await crypto.subtle.sign(
              this.ALGORITMO_FIRMA,
              this.chiavePrivata,
              this.inByte(id + '|' + minuto),
            ),
          ),
        ),
      ),
    };
  },

  // vero solo a firma verificata; se è nuova la controlla e richiama fatto()
  firmaValida(id, firma, fatto) {
    if (
      !firma ||
      typeof firma.s !== 'string' ||
      firma.s.length > 120 ||
      !Number.isInteger(firma.t) ||
      Math.abs(Date.now() / 6e4 - firma.t) > 1440
    ) {
      return false;
    }

    const chiave = id + firma.t + firma.s;

    if (this.firmeVerificate.has(chiave)) {
      return this.firmeVerificate.get(chiave);
    }

    if (this.firmeVerificate.size > 200) {
      this.firmeVerificate.clear();
    }

    this.firmeVerificate.set(chiave, false);
    (async () => {
      this.chiaveVerifica ||= await crypto.subtle.importKey(
        'jwk',
        this.CHIAVE_PUBBLICA,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
      );

      if (
        await crypto.subtle.verify(
          this.ALGORITMO_FIRMA,
          this.chiaveVerifica,
          this.daBase64(firma.s),
          this.inByte(id + '|' + firma.t),
        )
      ) {
        this.firmeVerificate.set(chiave, true);
        fatto();
      }
    })().catch(() => {});
    return false;
  },
};

Guardia.correggiSalvataggio();
sistemaGarage();
Guardia.bloccaCatalogo();
