// Scooter a marce: Smallframe 50 e Largeframe 125. Modelli, ricambi di serie e cambio.
// Il motore è un due tempi come gli altri (calc2 in js/engine.js); qui c'è quello che sta fra
// albero motore e ruota: primaria, rapporti, frizione e la mano di chi cambia.
// Rapporti di serie veri, primarie da listini di ricambi; potenze alla ruota, masse volaniche e
// tenuta della frizione sono stime.
Object.assign(MODELLI, {
  small: {
    marce: 's',
    n: 'Smallframe 50',
    price: 1400,
    cc: 50,
    dk: -13,
    cx: 0.98,
    wl: 0.99,
    gr: 0.96,
    ag: 1.05,
    st: 0.96,
    br: 0.8,
    ci: 1.3,
    d: 'Lamiera, motore laterale e quattro marce al manubrio. Compatto, stretto e leggero.',
    c: ['#8fc7c0', '#f2ecdc', '#d9552b'],
    rim: '#c9ccd0',
  },
  large: {
    marce: 'l',
    n: 'Largeframe 125',
    price: 2600,
    cc: 125,
    dk: 12,
    cx: 1.06,
    wl: 1.03,
    gr: 0.98,
    ag: 0.95,
    st: 1.03,
    br: 0.85,
    ci: 1.35,
    d: 'Lamiera, quattro marce al manubrio, passo di 1,26 m e 97 kg a secco. Più lungo e più largo.',
    c: ['#2d4c68', '#dcdcd2', '#e0a526'],
    rim: '#c9ccd0',
  },
});

const FAM_MARCE = ['s', 'l'];
const conMarce = m => !!MODELLI[m]?.marce;
// ricambi senza una famiglia che vanno bene anche qui
const COMUNI_MARCE = ['aer', 'ben', 'zav', 'cro', 'ela', 'rin', 'oil', 'gom', 'peso'];

{
  const aggiungi = (tipo, famiglia, voce) => PARTS[tipo].items.push({ f: [famiglia], ...voce });

  aggiungi('car', 's', { id: 'scar', name: 'Carter di serie', m: 1, max: 102, price: 0 });
  aggiungi('car', 'l', { id: 'lcar', name: 'Carter di serie', m: 1, max: 187, price: 0 });
  // ms: alesaggio, corsa, biella
  aggiungi('cil', 's', {
    id: 's50',
    name: 'Di serie 50 cc, 38,4 × 43',
    cc: 50,
    ms: [38.4, 43, 97],
    fase: [146, 108],
    p: 2.4,
    rpm: 5200,
    rc: 7.4,
    price: 0,
  });
  aggiungi('cil', 'l', {
    id: 'l125',
    name: 'Di serie 125 cc, 52,5 × 57',
    cc: 125,
    ms: [52.5, 57, 105],
    fase: [148, 110],
    p: 6.6,
    rpm: 5700,
    rc: 8.2,
    price: 0,
  });
  aggiungi('alb', 's', { id: 'salb', name: 'Di serie, corsa 43', m: 1, max: 6700, price: 0 });
  aggiungi('alb', 'l', { id: 'lalb', name: 'Di serie, corsa 57', m: 1, max: 7000, price: 0 });
  aggiungi('carb', 's', {
    id: 'sc16',
    name: 'Di serie da 16 mm',
    cap: 5,
    jet: 66,
    min: 38,
    price: 0,
  });
  aggiungi('carb', 'l', {
    id: 'lc20',
    name: 'Di serie da 20 mm',
    cap: 12,
    jet: 100,
    min: 45,
    price: 0,
  });

  for (const f of FAM_MARCE) {
    aggiungi('lam', f, { id: f + 'lam', name: 'Valvola rotante sull’albero', m: 1, price: 0 });
    aggiungi('raf', f, { id: f + 'raf', name: 'Ad aria, ventola di serie', cool: 0, price: 0 });
    aggiungi('fre', f, { id: f + 'fre', name: 'Tamburi di serie', br: 0.84, price: 0 });
    aggiungi('forc', f, { id: f + 'forc', name: 'Molla e idraulico di serie', g: 1, price: 0 });
    aggiungi('amm', f, { id: f + 'amm', name: 'Di serie', g: 1, price: 0 });
  }

  aggiungi('mar', 's', { id: 'smar', name: 'Padellino di serie', m: 1, rpm: 5200, price: 0 });
  aggiungi('mar', 'l', { id: 'lmar', name: 'Padellone di serie', m: 1, rpm: 5700, price: 0 });
  // vol: inerzia di volano e albero, in kg m². Più è leggero più i giri salgono e scendono in fretta
  aggiungi('acc', 's', { id: 'sacc', name: 'Di serie', m: 1, lim: 7600, vol: 0.004, price: 0 });
  aggiungi('acc', 'l', { id: 'lacc', name: 'Di serie', m: 1, lim: 8000, vol: 0.0065, price: 0 });
  // rap: rapporti delle marce. inn: secondi che la crociera impiega a innestare una marcia
  aggiungi('var', 's', {
    id: 'scam',
    name: 'Quattro marce di serie',
    rap: [5.8, 3.857, 2.778, 2.238],
    inn: 0.075,
    eff: 0.9,
    price: 0,
  });
  aggiungi('var', 'l', {
    id: 'lcam',
    name: 'Quattro marce di serie',
    rap: [4.75, 3.231, 2.235, 1.714],
    inn: 0.08,
    eff: 0.9,
    price: 0,
  });
  // cv: potenza che i dischi trasmettono senza slittare
  aggiungi('fri', 's', { id: 'sfri', name: 'Tre dischi di serie', bite: 1, cv: 6, price: 0 });
  aggiungi('fri', 'l', { id: 'lfri', name: 'Dischi di serie', bite: 1, cv: 12, price: 0 });

  // al calcolo del motore servono la marcia più corta e la più lunga
  for (const cambio of PARTS.var.items) {
    if (cambio.rap) {
      cambio.lo = cambio.rap[0];
      cambio.hi = cambio.rap.at(-1);
    }
  }
}

// Primarie, dalla corta alla lunga. Dopo la primaria ci sono solo le marce
ZPF.s = [
  [15, 69],
  [16, 68],
  [18, 67],
  [22, 72],
  [24, 72],
  [27, 69],
  [29, 68],
];
ZPF.l = [
  [20, 68],
  [21, 68],
  [22, 68],
  [23, 65],
  [23, 64],
  [24, 63],
  [25, 62],
];
ZSF.s = ZSF.l = [[1, 1]];

ADJF.s = ADJF.l = {
  zp: { label: 'Primaria', tip: 'Pignone/corona. Verso destra si allungano tutte le marce.' },
  zs: { no: 1 },
  rol: { no: 1 },
  mol: { no: 1 },
  cl: {
    label: 'Giri di stacco',
    min: 2500,
    tip:
      'Quando il cambio aiuta alla partenza, la frizione chiude a questi giri. Con la frizione ' +
      'manuale decidi tu.',
  },
};

const ETICHETTE_MARCE = {
  var: 'Cambio',
  lam: 'Ammissione',
  raf: 'Raffreddamento',
  forc: 'Sospensione anteriore',
  fre: 'Freni',
};

// Avversari: stesso modello e stesso motore di chi gioca. Il livello decide potenza e mano
const RIVALE_MARCE = { amatore: [0.86, 0], esperto: [0.95, 0.5], pro: [1.01, 0.9] };

// giudizi su una cambiata, e come si scrivono in gara
const CAMBIATE = {
  perfetta: ['Cambiata perfetta', 'good'],
  buona: ['Buona', ''],
  presto: ['Troppo presto', 'bad'],
  tardi: ['Fuori giri', 'bad'],
  lenta: ['Frizione lenta', 'bad'],
  sfollata: ['Marcia non entrata: ripremi', 'bad'],
  spento: ['Motore spento! Aspetta e ripremi', 'bad'],
};

const Marce = {
  memoria: new WeakMap(),

  // Quello che del cambio non varia durante la corsa: rapporti totali, giri a cui conviene passare
  // alla marcia dopo, coppia che la frizione regge
  dati(c) {
    let d = this.memoria.get(c);

    if (d) {
      return d;
    }

    const scala = c.lo / c.vlo;
    const rap = c.marce.map(r => r * scala);
    const f = costanti(c);
    const tetto = Math.min(c.lim - 100, c.max + 150);
    // si cambia quando, alla stessa velocità, la marcia dopo dà la stessa potenza
    const cambi = rap.map((r, i) => {
      if (i === rap.length - 1) {
        return Infinity;
      }

      let giri = Math.min(tetto, c.I.use * 0.85);

      while (giri < tetto && c.curve(giri) > c.curve((giri * rap[i + 1]) / r)) {
        giri += 20;
      }

      return giri;
    });
    const regge = (c.dischi * CV) / 0.88 / (f.rs * GIRO);
    d = { rap, cambi, tieni: 1.5 * c.mor * regge, ultima: rap.length - 1 };
    this.memoria.set(c, d);
    return d;
  },

  // giri a cui lasciare la frizione al via: più su si scalda e la ruota scappa, più giù si siede
  giriPartenza: c => Math.min(c.I.use * 0.95, c.lim - 300),

  // cambio in prima, frizione chiusa
  riparti(X) {
    return Object.assign(X, {
      marcia: 0,
      folle: 0,
      prossima: 0, // marcia che entra ripremendo, se si è in folle
      leva: 0, // 1: frizione tirata
      fri: 1, // quanto i dischi sono chiusi, da 0 a 1
      innesto: -1, // marcia che sta entrando
      tInn: 0,
      tLeva: 0,
      tMolla: 9, // secondi da quando si è lasciata la leva
      daGiri: 0,
      giriVia: 0, // giri a cui si è lasciata la frizione al via
      tasto: 0,
      spento: 0,
    });
  },

  chiedi(X, marcia) {
    X.leva = 1;
    X.tLeva = 0;
    X.innesto = marcia;
    X.tInn = 0;
    X.da = X.folle ? -1 : X.marcia;
    X.daGiri = X.rpm;
    X.gRit = X.gSal;
  },

  segnala(X, giudizio) {
    X.esito = giudizio;

    if (giudizio !== 'spento') {
      (X.cambiate ||= []).push(giudizio);
    }
  },

  // Secondi che mancano al giro giusto per cambiare (negativi: è passato), e la finestra in cui la
  // cambiata è perfetta. In prima i giri salgono in fretta e la finestra è un attimo
  scarto(d, marcia, giri, sale) {
    const punto = d.cambi[marcia];
    const s = Math.max(400, sale || 0);
    const manca = (punto - giri) / s;
    const largo = (punto * 0.022) / s;
    return {
      manca,
      perfetta:
        manca < Math.max(0.09, largo) && manca > -Math.max(0.07, largo) && giri < punto * 1.035,
      buona:
        manca < Math.max(0.24, largo * 3) &&
        manca > -Math.max(0.17, largo * 2.4) &&
        giri < punto * 1.065,
    };
  },

  valuta(c, d, X) {
    if (X.da < 0 || X.marcia <= X.da) {
      return;
    }

    const s = this.scarto(d, X.da, X.daGiri, X.gRit);
    const pausa = X.tLeva - c.inn;
    this.segnala(
      X,
      !s.buona
        ? s.manca > 0
          ? 'presto'
          : 'tardi'
        : pausa > 0.2
          ? 'lenta'
          : s.perfetta && pausa < 0.12
            ? 'perfetta'
            : 'buona',
    );
  },

  // La mano sinistra. k: cambio.tipo 0 automatico, 1 marce a mano e frizione da sola, 2 tutto a
  // mano; su, giu, fri: comandi tenuti premuti
  mano(c, d, X, u, h) {
    const k = u.cambio;
    const tipo = k?.tipo || 0;
    const premuto = tipo ? (k.su ? 1 : k.giu ? -1 : k.fri ? 2 : 0) : 0;
    const nuovo = premuto && !X.tasto;

    if (X.leva) {
      X.tLeva += h;
      X.tMolla = 0;
    } else {
      X.tMolla += h;
    }

    if (nuovo && !X.spento && !X.leva && !u.fermo) {
      const ferma = X.v < 1 && !X.marcia;
      const verso = X.folle
        ? X.prossima
        : ferma || premuto === 2
          ? X.marcia
          : clamp(X.marcia + premuto, 0, d.ultima);

      if (verso !== X.marcia || X.folle) {
        this.chiedi(X, verso);
      } else if (tipo === 2 && (ferma || premuto !== 1)) {
        X.leva = 1;
        X.tLeva = 0;
        X.da = -1;
      }
    }

    if (tipo === 2) {
      // il tasto è la leva: la frizione si chiude quando si lascia, e la marcia deve essere entrata
      if (X.tasto && !premuto && X.leva) {
        X.leva = 0;
        X.giriVia = X.rpm;

        if (X.innesto >= 0) {
          X.folle = 1;
          X.prossima = X.innesto;
          X.innesto = -1;
          this.segnala(X, 'sfollata');
        } else {
          this.valuta(c, d, X);
        }
      }
    } else {
      if (!tipo && !X.leva && !u.fermo && X.fri > 0.9 && !X.spento) {
        const giri = (X.v / CIRC) * 60 * d.rap[X.marcia];

        if (X.folle) {
          this.chiedi(X, X.prossima);
        } else if (giri >= d.cambi[X.marcia] * (u.svelto ? 1 : 0.985)) {
          this.chiedi(X, X.marcia + 1);
        } else if (
          X.marcia &&
          (giri * d.rap[X.marcia - 1]) / d.rap[X.marcia] < d.cambi[X.marcia - 1] * 0.84
        ) {
          this.chiedi(X, X.marcia - 1);
        }
      }

      // quanto ci mette chi lascia la leva al posto del pilota
      const pausa = u.svelto ? 0 : tipo ? 0.07 : (u.pausa ?? 0.19);

      if (X.leva && X.innesto < 0 && X.tLeva > c.inn + 0.03 + pausa) {
        X.leva = 0;

        if (tipo) {
          this.valuta(c, d, X);
        }
      }
    }

    X.tasto = premuto;
    // dischi: si aprono subito, si chiudono con più dolcezza
    const chiude = u.svelto ? 0.06 : tipo === 2 ? 0.07 : X.v < 3 && !X.marcia ? 0.26 : 0.13;
    X.fri = clamp(X.fri + (X.leva ? -h / 0.035 : h / chiude), 0, 1);

    if (X.innesto >= 0 && X.fri < 0.3) {
      X.tInn += h;

      if (X.tInn >= c.inn) {
        X.marcia = X.innesto;
        X.folle = 0;
        X.innesto = -1;
      }
    }

    // senza frizione manuale il gas si chiude da solo mentre la leva è tirata
    return u.thr * (X.leva && tipo < 2 ? (u.svelto ? 0.6 : 0.2) : 1);
  },

  // Dalla coppia del motore alla spinta sulla ruota, in N. Aggiorna giri, marcia e frizione
  spinta(c, X, u, h, f, fade) {
    const d = this.dati(c);

    if (X.fri == null) {
      this.riparti(X);
    }

    const thr = this.mano(c, d, X, u, h);
    const rap = d.rap[X.marcia];
    const w = (X.v / CIRC) * 60;
    X.rap = rap;

    if (X.spento) {
      // il pedale d'avviamento
      X.spento = Math.max(0, X.spento - h);
      X.att = 0;
      X.rpm = X.spento ? Math.max(0, X.rpm - 9000 * h) : 1600;
      X.gi = 0;
      return 0;
    }

    const libera = X.folle || (X.innesto >= 0 && X.tInn > 0) || X.fri <= 0;
    const r = X.att && !libera ? w * rap : X.rpm;
    const Tm = leggi(f.C, r) * (u.pow ?? 1);
    const Tf = 0.16 * f.T * Math.min(1.3, r / f.rs);
    const Te = thr * Tm - (1 - thr) * (r > 1600 ? Tf : -0.3 * f.T * Math.min(1, (1600 - r) / 400));
    X.sfr = 0;
    X.gi = 0;

    if (u.fermo && !(u.cambio?.tipo === 2)) {
      // ruota ferma: giri appena sotto lo stacco, come sugli altri scooter
      const want = lerp(1700, Math.min(c.clutch * 0.985, c.lim), u.thr);
      X.att = 0;
      X.sfr = 1;
      X.rpm =
        r +
        (clamp((want - r) * GIRO * 9, -Tf / f.Ie, (Tm * Math.max(thr, 0.15)) / f.Ie) / GIRO) * h;
      return 0;
    }

    if (libera) {
      // da fermo il pilota dosa il gas: i giri salgono e scendono con calma
      const calma = X.v < 1 ? 0.4 : 1;
      X.att = 0;
      X.rpm = Math.max(0, r + ((Te / f.Ie) * calma * h) / GIRO);
      return 0;
    }

    let cap = d.tieni * X.fri ** 1.6 * fade;

    if ((u.cambio?.tipo || 0) < 2) {
      // da sola la frizione morde in base ai giri, e in partenza non spegne il motore
      const cl = c.clutch * (X.marcia ? 0.5 : 1);
      cap = Math.min(cap, 1.05 * f.T * Math.max(0, (r - cl * 0.8) / (cl * 0.2)));
    } else if (!X.marcia && !X.att && X.v < 12) {
      // al via la mano accompagna i dischi: tiene il motore ai giri a cui si è lasciata la leva e lo
      // porta piano a quelli giusti. Lasciata con pochi giri il motore si siede, con troppi i
      // dischi slittano: in tutti e due i casi per un po' spinge meno. Troppo pochi: si spegne
      const giusti = this.giriPartenza(c);
      const via = X.giriVia / giusti;
      const tenuti = lerp(X.giriVia, giusti, Math.min(1, X.tMolla / (via > 1 ? 0.6 : 1.1)));
      const errore = Math.max(0, 0.88 - via, via - 1.12);
      const presa = 1 - Math.min(0.75, errore * 3) * clamp(2 - X.tMolla / 0.7, 0, 1);
      cap =
        via < 0.4
          ? f.T * 0.6
          : Math.min(
              cap,
              presa *
                Math.max(r > giusti * 0.9 ? 0.6 * f.T : 0, Te + (r - tenuti) * GIRO * f.Ie * 14),
            );
    }

    // k: radianti di albero per metro di strada
    const k = (rap * 2 * Math.PI) / CIRC;

    if (X.att) {
      // motore e ruota girano insieme: anche il volano va accelerato
      const m = c.mass + INE;
      const cede = ((u.res || 0) + (u.fre || 0)) * c.mass;
      const a = (Te * k * c.eff - cede) / (m + f.Ie * k * k * c.eff);
      const Tc = Te - f.Ie * k * a;

      if (Math.abs(Tc) <= cap) {
        X.rpm = r;
        return Tc * k * c.eff;
      }

      X.att = 0;
    }

    const rb = w * rap;
    const sg = r >= rb ? 1 : -1;
    const al = (Te - sg * cap) / f.Ie;
    X.cal += (Math.abs(cap * (r - rb)) * GIRO * h) / f.Cf;
    X.rpm = Math.max(0, r + (al * h) / GIRO);
    X.sfr = X.rpm > 500 ? clamp(1 - rb / X.rpm, 0, 1) : 0;
    X.gi = sg;

    if (X.rpm < 850 && u.cambio?.tipo === 2) {
      X.spento = 0.9;
      X.folle = 1;
      X.prossima = 0;
      X.leva = 0;
      this.segnala(X, 'spento');
    }

    return sg * cap * k * c.eff;
  },

  // fine del passo: i dischi si fermano uno sull'altro quando motore e ruota vanno pari
  aggancia(X, h) {
    const rb = (X.v / CIRC) * 60 * X.rap;

    if (X.att) {
      // quanto in fretta salgono i giri, in giri al secondo: serve a sapere quando cambiare
      const s = clamp((rb - X.rpm) / h, 0, 9000);
      X.gSal = X.gSal ? X.gSal + (s - X.gSal) * Math.min(1, h * 12) : s;
      X.rpm = rb;
    } else if (X.gi && (X.rpm - rb) * X.gi <= 0) {
      X.att = 1;
      X.rpm = rb;
      X.sfr = 0;
      X.gSal = 0;
    }

    return X;
  },
};
