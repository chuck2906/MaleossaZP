// Usura: ogni pezzo in garage ha una condizione da 1 (nuovo) a 0. Cala solo nelle gare con un
// avversario, le prove su strada non consumano nulla.
// La condizione è del pezzo, non dello scooter: smontarlo non lo ringiovanisce. Cinghia e rulli dei
// due tempi seguono il variatore con cui sono stati comprati.
const USURA = {
  // gara: quanto si consuma in 402 m. via: parte che dipende dalla sola partenza.
  // cv, resa, presa, tenuta: quota persa a pezzo finito. guasto: cosa si rompe sotto SOGLIA_GUASTO.
  // base: prezzo del ricambio di serie. sf: sollecitazioni che lo consumano prima
  cil: {
    n: 'Cilindro',
    gara: 0.0235,
    via: 0,
    cv: 0.16,
    guasto: 'grip',
    base: 120,
    peso: 3,
    sf: ['cal', 'bat'],
  },
  alb: {
    n: 'Albero motore',
    gara: 0.012,
    via: 0,
    cv: 0.04,
    guasto: 'alb',
    base: 110,
    peso: 1.5,
    sf: ['gir', 'tor'],
  },
  lam: { n: 'Lamelle', gara: 0.018, via: 0, cv: 0.05, base: 30, peso: 0.5 },
  mar: { n: 'Scarico', gara: 0.004, via: 0, cv: 0.04, base: 90, peso: 0.5 },
  cin: {
    n: 'Cinghia',
    gara: 0.026,
    via: 0.5,
    resa: 0.05,
    guasto: 'cin',
    base: 35,
    base4: 90,
    peso: 1.5,
    sf: ['cin'],
  },
  rul: { n: 'Rulli', gara: 0.016, via: 0.3, resa: 0.02, base: 25, base4: 30, peso: 0.5 },
  fri: { n: 'Frizione', gara: 0.013, via: 0.8, presa: 0.22, base: 60, peso: 1, sf: ['fri'] },
  gom: { n: 'Gomme', gara: 0.02, via: 0.6, tenuta: 0.12, base: 80, peso: 1 },
  // la crociera, solo per chi ha le marce
  var: { n: 'Crociera', gara: 0.012, via: 0.4, guasto: 'cro', base: 45, peso: 1, sf: ['cro'] },
  amm: { n: 'Ammortizzatore', gara: 0.006, via: 0, tenuta: 0.05, base: 90, peso: 0.5 },
};
const SOGLIA_TAGLIANDO = 0.75; // sotto, il pezzo entra nel tagliando
const SOGLIA_GUASTO = 0.2; // sotto, può cedere in gara
const LUCIDATO = 0.9; // condizione di un cilindro dopo la lucidatura
const QUOTA_LUCIDATURA = 0.3; // costo della lucidatura, sul prezzo del cilindro

const Usura = {
  // chi ha le marce non ha cinghia e rulli, gli altri non hanno la crociera
  tipi: m =>
    Object.keys(USURA).filter(k =>
      is4(m.m)
        ? k !== 'alb' && k !== 'lam' && k !== 'var'
        : conMarce(m.m)
          ? k !== 'cin' && k !== 'rul' && k !== 'lam'
          : k !== 'var',
    ),

  // consumabili dei due tempi senza un catalogo loro
  colVariatore: (m, k) => (k === 'cin' || k === 'rul') && !is4(m.m),

  chiave(m, k) {
    return this.colVariatore(m, k)
      ? 'v-' + m.var
      : compreso(part('cil', m.cil), k)
        ? 'c-' + m.cil
        : m[k];
  },

  di(m, k) {
    return salvataggio.usura?.[k]?.[this.chiave(m, k)] ?? 1;
  },

  imposta(m, k, valore) {
    const tutte = (salvataggio.usura ||= {});
    const v = +clamp(valore, 0, 1).toFixed(3);

    if (v >= 1) {
      delete tutte[k]?.[this.chiave(m, k)];
    } else {
      (tutte[k] ||= {})[this.chiave(m, k)] = v;
    }
  },

  // Il montaggio con le condizioni vere dei pezzi (campo us), da dare a calc
  monta(m) {
    const us = {};

    for (const k of this.tipi(m)) {
      const v = this.di(m, k);

      if (v < 1) {
        us[k] = v;
      }
    }

    return Object.keys(us).length ? { ...m, us } : m;
  },

  // prestazioni di uno scooter con pezzi consumati
  applica(c, us) {
    const perso = (campo, k) => (USURA[k][campo] || 0) * (1 - us[k]);
    const resta = campo => Object.keys(us).reduce((q, k) => q * (1 - perso(campo, k)), 1);
    const cv = resta('cv');
    const { curve } = c;
    return {
      ...c,
      P: c.P * cv,
      curve: giri => curve(giri) * cv,
      eff: c.eff * resta('resa'),
      mor: c.mor * resta('presa'),
      regge: c.regge * resta('presa'),
      grip: c.grip * resta('tenuta'),
    };
  },

  nome(m, k) {
    return this.colVariatore(m, k)
      ? k === 'cin'
        ? 'Cinghia del variatore'
        : 'Serie rulli'
      : pezzo(m, k).name;
  },

  // prezzo del ricambio nuovo
  prezzo(m, k) {
    const { base, base4 } = USURA[k];

    if (this.colVariatore(m, k)) {
      return base;
    }

    const cil = part('cil', m.cil);
    const cilindri = cil.ric ? cil.ric * (cil.n || 1) : cil.price || base;

    if (k === 'cil') {
      return cilindri;
    }

    // pezzi compresi in un motore completo
    if (compreso(cil, k)) {
      return Math.round((cilindri * (k === 'alb' ? 0.45 : 0.2)) / 5) * 5;
    }

    return pezzo(m, k).price || (is4(m.m) && base4) || base;
  },

  lucidatura(m) {
    return Math.round(this.prezzo(m, 'cil') * QUOTA_LUCIDATURA);
  },

  // gare da 402 m, senza maltrattarlo, prima di scendere alla soglia del tagliando
  durata(k, i) {
    return Math.round((1 - SOGLIA_TAGLIANDO) / (USURA[k].gara * this.tempra(i)));
  },

  // i pezzi da strada durano di più di quelli da gara
  tempra: i => (i?.st || i?.price === 0 ? 0.7 : 1),

  // Le voci del tagliando, dalla più urgente: il cilindro si lucida, il resto si sostituisce
  tagliando(m) {
    return this.tipi(m)
      .map(k => ({ k, v: this.di(m, k) }))
      .filter(x => x.v < SOGLIA_TAGLIANDO)
      .sort((a, b) => a.v - b.v)
      .map(x => ({
        ...x,
        costo: x.k === 'cil' ? this.lucidatura(m) : this.prezzo(m, x.k),
        dopo: x.k === 'cil' ? LUCIDATO : 1,
      }));
  },

  // Dopo una gara gratis persa: pezzi consumati rimessi a posto senza pagare, dal più urgente, fino al
  // valore indicato. Senza, chi è a zero con lo scooter consumato non vincerebbe più
  regala(m, valore) {
    let fatti = 0;

    for (const k of this.tipi(m).sort((a, b) => this.di(m, a) - this.di(m, b))) {
      const costo = k === 'cil' ? this.lucidatura(m) : this.prezzo(m, k);
      const dopo = k === 'cil' ? LUCIDATO : 1;

      if (this.di(m, k) < LUCIDATO && costo <= valore) {
        valore -= costo;
        this.imposta(m, k, dopo);
        fatti++;
      }
    }

    return fatti;
  },

  // condizione di tutto lo scooter: conta di più quello che può fermarlo
  generale(m) {
    let somma = 0;
    let pesi = 0;

    for (const k of this.tipi(m)) {
      somma += this.di(m, k) * USURA[k].peso;
      pesi += USURA[k].peso;
    }

    return somma / pesi;
  },

  // Un pezzo sotto soglia può cedere in un punto a caso della gara
  cedimento(m, distanza, caso = Math.random) {
    for (const k of this.tipi(m)) {
      const v = this.di(m, k);

      if (USURA[k].guasto && v < SOGLIA_GUASTO && caso() < 0.35 * (1 - v / SOGLIA_GUASTO) + 0.05) {
        return { t: USURA[k].guasto, s: distanza * (0.15 + 0.8 * caso()) };
      }
    }

    return null;
  },

  // Fine gara. usa: sollecitazioni raccolte da sforzo
  consuma(m, metri, usa) {
    const strada = clamp(metri, 0, 5000) / 402;

    if (strada < 0.01) {
      return;
    }

    for (const k of this.tipi(m)) {
      const d = USURA[k];
      const sforzo = Math.max(0, ...(d.sf || []).map(s => usa?.max?.[s] || 0));
      const i = this.colVariatore(m, k) ? part('var', m.var) : pezzo(m, k);
      const quanto =
        d.gara * this.tempra(i) * (d.via + (1 - d.via) * strada) * (1 + 1.2 * Math.min(1, sforzo));
      this.imposta(m, k, this.di(m, k) - quanto);
    }
  },

  // la riparazione di un guasto rimette in sesto anche il pezzo che ha ceduto
  dopoGuasto(m, guasto) {
    if (guasto === 'grip' || guasto === 'pist') {
      this.imposta(m, 'cil', Math.max(LUCIDATO, this.di(m, 'cil')));
    } else {
      const k = { cin: 'cin', cro: 'var', fri: 'fri' }[guasto] || 'alb';

      if (this.tipi(m).includes(k)) {
        this.imposta(m, k, 1);
      }
    }
  },

  // dal salvataggio: solo pezzi che esistono e numeri fra 0 e 1
  correggi(dati) {
    const buone = {};
    const esiste = (tipo, id) => PARTS[tipo].items.some(i => i.id === id);

    for (const k in USURA) {
      for (const [id, v] of Object.entries(dati?.[k] || {})) {
        if (
          typeof v === 'number' &&
          v >= 0 &&
          v < 1 &&
          (id.startsWith('v-')
            ? esiste('var', id.slice(2))
            : id.startsWith('c-')
              ? esiste('cil', id.slice(2))
              : esiste(k, id))
        ) {
          (buone[k] ||= {})[id] = v;
        }
      }
    }

    return buone;
  },
};
