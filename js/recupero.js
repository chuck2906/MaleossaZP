// Recupero del salvataggio di prima (zip26). Chi non ce l'ha ancora nel formato nuovo lo ritrova da
// solo all'avvio, in js/ui.js. Chi invece ha già riaperto il gioco con le versioni 56-59, che non lo
// leggevano, ha ricominciato da zero: qui può riunire i due, una volta sola (da26).
const Recupero = {
  vecchio: null,

  // Le versioni 54 e 55 lo avevano già convertito: se un tempo o uno scooter preparato c'è in tutti
  // e due i salvataggi, è già dentro
  giaDentro(vecchio) {
    const tempi = dati =>
      new Set(
        Object.entries(dati.tempi || {}).flatMap(([chiave, L]) =>
          (Array.isArray(L) ? L : []).map(x => `${chiave} ${x?.t} ${x?.cc}`),
        ),
      );

    const scooter = dati =>
      new Set(
        this.scooter(dati)
          .filter(x => x.mount && !this.diSerie(x))
          .map(x => ['m', 'cil', 'mar', 'carb', 'var', 'fri'].map(k => x.mount[k]).join()),
      );

    const comune = (a, b) => [...a].some(x => b.has(x));
    return (
      comune(tempi(vecchio), tempi(salvataggio)) || comune(scooter(vecchio), scooter(salvataggio))
    );
  },

  scooter(dati) {
    const L = Array.isArray(dati.garage) ? dati.garage.filter(x => x?.mount) : [];
    return L.length || !dati.mount
      ? L
      : [{ n: '', mount: dati.mount, adj: dati.adj, luci: dati.luci, look: dati.look }];
  },

  diSerie: scooter =>
    ['cil', 'mar', 'carb', 'var'].every(
      tipo => !scooter.mount[tipo] || scooter.mount[tipo] === PARTS[tipo].items[0].id,
    ) && (scooter.mount.m || 'zip') === 'zip',

  cerca() {
    // appena convertito all'avvio: si scrive subito nel formato nuovo
    if (salvataggio.da26 && !leggiSalvataggio('zip27')) {
      salva();
    }

    const vecchio = salvataggio.da26 ? null : leggiVecchio();

    if (!vecchio) {
      return;
    }

    try {
      const soloInizio =
        vecchio.money <= 2800 &&
        this.scooter(vecchio).every(x => this.diSerie(x)) &&
        !vecchio.sfide;

      if (soloInizio || this.giaDentro(vecchio)) {
        salvataggio.da26 = 1;
        return;
      }

      this.vecchio = vecchio;
    } catch (e) {}
  },

  // Non si perde niente: soldi sommati, garage, ricambi e record messi insieme. I controlli su pezzi
  // e tempi li rifà Guardia alla ricarica della pagina
  // Serve anche a js/nuvola.js. somma: falso se sono due copie degli stessi progressi, e allora soldi
  // e buoni usati non si contano due volte. fuori: scooter che non entrano in garage
  unisci(vecchio = this.vecchio, ora = salvataggio, somma = true) {
    const lista = x => (Array.isArray(x) ? x : []);
    const unione = (a, b) => [...new Set([...lista(a), ...lista(b)])];
    const posseduti = { ...vecchio.owned };

    // i salvataggi più vecchi non avevano carter e olio fra i ricambi
    posseduti.car ||= lista(posseduti.cil).map(id => part('cil', id).car || 'orig');
    posseduti.oil ||= ['m71'];
    const uguali = (a, b) =>
      a.mio || b.mio ? a.mio === b.mio : JSON.stringify(a.mount) === JSON.stringify(b.mount);
    const vecchi = this.scooter(vecchio);
    const nuovi = ora.garage.filter(x => !this.diSerie(x) && !vecchi.some(y => uguali(x, y)));
    const garage = [...vecchi, ...nuovi].slice(0, 14);
    const tempi = {};
    const oltre = {};
    const codici = {};
    // soldi che risulterebbero presi due volte: bonus e cassa iniziale, buoni oltre VOLTE
    let doppi = vecchio.bonus && ora.bonus ? BONUS + nuovoSalvataggio().money : 0;

    for (const dati of [vecchio, ora]) {
      for (const [chiave, L] of Object.entries(dati.tempi || {})) {
        tempi[chiave] = [...(tempi[chiave] || []), ...lista(L)].sort((a, b) => a.t - b.t);
      }

      for (const [chiave, L] of Object.entries(dati.oltre || {})) {
        oltre[chiave] = Guardia.uniciOltre([...(oltre[chiave] || []), ...lista(L)]);
      }

      for (const [h, x] of Object.entries(dati.codici || {})) {
        const [quando, volte] = Array.isArray(x) ? x : [x, 1];
        const prima = codici[h]?.[1] || 0;
        const qui = volte | 0 || 1;
        doppi += Math.max(0, prima + qui - VOLTE) * (BUONI[h] || 0);
        codici[h] = [+quando || 0, Math.min(VOLTE, somma ? prima + qui : Math.max(prima, qui))];
      }
    }

    const drag = { ...vecchio.drag };

    for (const [chiave, t] of Object.entries(ora.drag || {})) {
      drag[chiave] = Math.min(t, drag[chiave] > 0 ? drag[chiave] : t);
    }

    const inUso = garage[clamp(vecchio.sc | 0, 0, garage.length - 1)];
    return {
      ...vecchio,
      ...ora,
      money: Math.max(ora.money, vecchio.money, somma ? ora.money + vecchio.money - doppi : 0),
      name: ora.name === 'Pilota' ? vecchio.name : ora.name,
      num: ora.name === 'Pilota' ? vecchio.num : ora.num,
      team: ora.team || vecchio.team,
      sq: ora.sq || vecchio.sq,
      sfide: Math.max(ora.sfide | 0, vecchio.sfide | 0),
      titles: Math.max(ora.titles | 0, vecchio.titles | 0),
      vinti: unione(vecchio.vinti, ora.vinti),
      re: unione(vecchio.re, ora.re),
      premiOk: vecchio.premiOk,
      owned: Object.fromEntries(
        Object.keys(PARTS).map(tipo => [tipo, unione(posseduti[tipo], ora.owned[tipo])]),
      ),
      punta: (ora.punta?.v || 0) >= (vecchio.punta?.v || 0) ? ora.punta : vecchio.punta,
      timbro: { ...vecchio.timbro, ...ora.timbro },
      bonus: 1,
      posta: null,
      garage,
      sc: Math.max(0, garage.indexOf(inUso)),
      mount: inUso.mount,
      adj: inUso.adj || {},
      luci: inUso.luci || {},
      look: inUso.look || ora.look,
      tempi,
      oltre,
      drag,
      codici,
      da26: 1,
      fuori: Math.max(0, vecchi.length + nuovi.length - garage.length),
    };
  },
};

Object.assign(AZIONI, {
  recupera() {
    if (!Recupero.vecchio || salvataggio.da26) {
      return;
    }

    try {
      const testo = JSON.stringify({ ...Recupero.unisci(), fuori: undefined });
      localStorage.setItem('zip27', sigillo(testo) + testo);
      location.reload();
    } catch (e) {
      UI.toast('Non riesco a leggere il vecchio salvataggio');
    }
  },
});

Recupero.cerca();
