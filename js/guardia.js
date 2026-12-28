// Guardia: controlla che pezzi, regolazioni, tempi e velocità siano possibili.
// Il codice gira sul dispositivo di chi gioca, quindi in casa propria nessun controllo è assoluto.
// Online invece conta quello che verificano gli altri:
// ognuno dichiara lo scooter con cui corre (cf) e tutti ricalcolano dal proprio catalogo il tempo
// migliore possibile. Chi sta sotto è squalificato.
// Versione delle regole: va alzata quando cambiano catalogo o fisica. Chi ne ha un'altra deve
// ricaricare la pagina
const VERSIONE_REGOLE = 74;

const Guardia = {
  // limiti di una regolazione per lo scooter dato
  limitiRegolazione(voce, montaggio) {
    if (!Object.hasOwn(ADJ, voce)) {
      return null;
    }

    const limiti = adjD(voce, montaggio.m, montaggio.acc);

    if (voce === 'bst') {
      limiti.max = part('tur', montaggio.tur).bar || ADJ.bst.max;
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
      if (!['m', 'pil', 'lu', 'rotto', 'fr'].includes(chiave) && !Object.hasOwn(PARTS, chiave)) {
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

    if (montaggio.fr !== 1 || montaggio.m !== 'tmax560') {
      delete montaggio.fr;
    }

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

    if (salvataggio.persa) {
      salvataggio.persa = intero(salvataggio.persa, 0, PUNTATE.at(-1), 0);
    }

    salvataggio.sfide = intero(salvataggio.sfide, 0, SFIDANTI.length - 1, 0);
    salvataggio.titles = intero(salvataggio.titles, 0, 99, 0);
    salvataggio.sq = Squadre.leggi(salvataggio.sq) || undefined;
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

        if (scooter.mio && !Object.hasOwn(MIEI, scooter.mio)) {
          delete scooter.mio;
        }
      }

      const aspetto = scooter.look;

      if (aspetto) {
        aspetto.l = okLivrea(aspetto.l);
        aspetto.c = [0, 1, 2].map(indice =>
          colore(aspetto.c?.[indice], ['#ff3b12', '#ff9d1c', '#b9e51e'][indice]),
        );
        aspetto.rim = colore(aspetto.rim, '#17181a');

        if (aspetto.l === LIVREA_OTTICA && scooter.mio !== 'ottica') {
          aspetto.l = 0;
        }
      }
    }

    salvataggio.usura = Usura.correggi(salvataggio.usura);
    salvataggio.tracce = MyChron.correggiTracce(salvataggio.tracce);
    this.tempiOltreTetto();
    this.correggiRecord();
  },

  // Tempi e punte che nessun motore del catalogo può fare: tutta la potenza in accelerazione, senza
  // aria né attrito
  potenzaMassima(modello) {
    const tipoMotore = famiglia(modello || 'zip');

    if (conMarce(modello)) {
      return tipoMotore === 's' ? 75 : 100;
    }

    // il 4 cilindri Cristofolini
    if (modello === 'phantom') {
      return 105;
    }

    return tipoMotore === 'z' || tipoMotore === 'r' ? 75 : tipoMotore === 'sh' ? 135 : TETTO_CV;
  },

  tempoMinimo(distanza, potenza, modello) {
    return (
      Math.cbrt((9 * (is4(modello) ? 200 : 118) * distanza * distanza) / (8 * potenza * 735.5)) *
      0.97
    );
  },

  // I tempi fatti con i TMAX prima del tetto non si possono più ripetere: restano in salvataggio.oltre
  // e il record riparte dal migliore fatto entro il tetto
  tempiOltreTetto() {
    for (const [chiave, tempi] of Object.entries(salvataggio.tempi || {})) {
      if (!Array.isArray(tempi)) {
        continue;
      }

      const oltre = tempi.filter(
        voce => voce?.t > 0 && colTetto(this.modelloDi(voce)) && voce.cv > TETTO_CV,
      );

      if (!oltre.length) {
        continue;
      }

      salvataggio.tempi[chiave] = tempi.filter(voce => !oltre.includes(voce));
      salvataggio.oltre = {
        ...salvataggio.oltre,
        [chiave]: this.uniciOltre([...(salvataggio.oltre?.[chiave] || []), ...oltre]),
      };

      for (const cc of new Set(oltre.map(voce => voce.cc))) {
        const record = `${chiave.replace(/^drag_/, '')}_${cc}`;
        const migliore = Math.min(...oltre.filter(voce => voce.cc === cc).map(voce => voce.t));

        if (salvataggio.drag?.[record] >= migliore - 0.002) {
          const resta = Math.min(
            ...salvataggio.tempi[chiave].filter(voce => voce?.cc === cc).map(voce => voce.t),
          );

          if (resta < Infinity) {
            salvataggio.drag[record] = resta;
          } else {
            delete salvataggio.drag[record];
          }

          delete salvataggio.tracce?.[record];
        }
      }
    }
  },

  // i tempi più vecchi non hanno il modello: si capisce dalla cilindrata
  modelloDi: ({ m, cc }) =>
    Object.hasOwn(MODELLI, m || '') ? m : cilindrataMaxi(cc) ? 'tmax560' : 'zip',

  uniciOltre: tempi =>
    [...new Map(tempi.map(voce => [voce.t + '|' + voce.d, voce])).values()]
      .sort((a, b) => a.t - b.t)
      .slice(0, 10),

  correggiRecord() {
    for (const [chiave, classifica] of Object.entries(salvataggio.tempi || {})) {
      const distanza = +chiave.split('_').at(-1);
      salvataggio.tempi[chiave] = (Array.isArray(classifica) ? classifica : [])
        .filter(tempoFatto => {
          if (!tempoFatto || !(tempoFatto.t > 0) || !(distanza > 0)) {
            return false;
          }

          const modello = this.modelloDi(tempoFatto);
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
      // gli scooter a marce hanno record loro, con il modello in fondo
      const suo = conMarce(parti.at(-1)) && parti.pop();
      const cilindrata = +parti.at(-1);
      const distanza = +parti.at(-2);
      const modello =
        suo || (cilindrataMaxi(cilindrata) ? (cilindrata > 300 ? 'tmax560' : 'sh300') : 'zip');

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

    if (conMarce(modello)) {
      return 230;
    }

    if (modello === 'phantom') {
      return 270;
    }

    return tipoMotore === 'z' || tipoMotore === 'r' ? 230 : tipoMotore === 'sh' ? 270 : 340;
  },

  // la strumentazione non conta: dichiararla cambierebbe il formato per chi ha versioni precedenti
  tipiGara: () => Object.keys(PARTS).filter(tipo => tipo !== 'cro'),

  // --- online: scooter dichiarato, in numeri. Le posizioni valgono solo a parità di versione
  codifica(montaggio, regolazioni, idGara) {
    return {
      r: idGara,
      m: montaggio.m,
      p: this.tipiGara().map(tipo =>
        PARTS[tipo].items.findIndex(pezzo => pezzo.id === montaggio[tipo]),
      ),
      a: Object.keys(ADJ).map(voce => regolazioni[voce] ?? null),
      l: Object.keys(LUCI).map(luce => montaggio.lu?.[luce] || 0),
      ...(fuoriRegola(montaggio) ? { fr: 1 } : {}),
    };
  },

  // capo: chi lo dichiara è riconosciuto come chi gestisce il gioco. Solo lui può avere fr
  decodifica(dati, capo = false) {
    if (
      !dati ||
      typeof dati !== 'object' ||
      typeof dati.m !== 'string' ||
      !Object.hasOwn(MODELLI, dati.m) ||
      (dati.fr != null && !(capo && dati.fr === 1 && dati.m === 'tmax560'))
    ) {
      return null;
    }

    const tipi = this.tipiGara();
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

    if (dati.fr) {
      montaggio.fr = 2;
    }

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
        !adatto('lam', part('lam', montaggio.lam), cilindro) ||
        (conMarce(dati.m) &&
          OBBLIGATORI.some(tipo => !adatto(tipo, part(tipo, montaggio[tipo]), cilindro)))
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

  // Il meglio che quello scooter può fare su quella strada: via perfetta, curve ignorate.
  // Il passo è lo stesso della gara: più largo, con le frizioni al limite, dà un'altra corsa.
  // scia: la massima che può aver trovato, zero per chi corre da solo
  limiteScooter(montaggio, regolazioni, percorso, distanza, scia = 0) {
    // chi apre meno il gas può non far slittare la frizione: il limite non ne tiene conto
    const prestazioni = frizioneSana(calc(montaggio, regolazioni, percorso));
    const tracciato = via3d(percorso);
    const condizioni = meteoDi(percorso);
    let tempoMigliore = 1e9;
    let velocitaMigliore = 0;

    for (const peso of [0, 1]) {
      const stato = inizio(prestazioni);
      const comandi = { thr: 1, aiuto: 0, peso, pow: condizioni.dens, svelto: 1 };
      let spazio = 0;
      let orologio = 0;
      let istantePartenza = null;

      while (spazio < distanza && orologio < 240) {
        const passo = 1 / 120;
        stato.tuck = 1;
        stato.scia = scia;
        suStrada(
          prestazioni,
          stato,
          comandi,
          condizioni,
          tracciato.grade(spazio),
          condizioni.w,
          passo,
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
  limiteAvversario(dati, idGara, percorso, distanza, capo) {
    const dichiarato = dati?.cf;

    if (!dichiarato || dichiarato.r !== idGara) {
      return null;
    }

    const chiave = idGara + JSON.stringify(dichiarato) + !!capo;

    if (!this.cacheLimiti.has(chiave)) {
      if (this.cacheLimiti.size > 40) {
        this.cacheLimiti.clear();
      }

      let limite = null;

      try {
        const scooter = this.decodifica(dichiarato, capo);

        if (
          scooter &&
          dichiarato.m === dati.lk?.m &&
          (part('cil', scooter.m.cil).cc || 70) === (+dati.lk?.cc || 70)
        ) {
          limite = this.limiteScooter(scooter.m, scooter.a, percorso, distanza, SCIA.max);
        }
      } catch (e) {}

      this.cacheLimiti.set(chiave, limite);
    }

    return this.cacheLimiti.get(chiave);
  },

  // il risultato sta in piedi?
  risultatoValido(dati, tabellone, capo) {
    const limite = this.limiteAvversario(
      dati,
      tabellone.rid,
      strada(tabellone.st),
      tabellone.ds,
      capo,
    );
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
      GUASTI,
      USURA,
    ].forEach(congela);
    Object.freeze(Guardia);
  },
};

Guardia.correggiSalvataggio();
sistemaGarage();
Guardia.bloccaCatalogo();
