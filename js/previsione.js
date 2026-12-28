// Avversari online fra un pacchetto e l'altro. Ogni pacchetto porta comandi e stato del motore: da
// lì si continua a simulare qui lo scooter dichiarato, con la stessa fisica,
// tenendo gas e freno dov'erano. Se la rete rallenta l'avversario non si ferma, e quando arriva il
// pacchetto nuovo resta da correggere solo quello che il pilota ha cambiato nel frattempo.
const PASSO_PREVISIONE = 1 / 120;
const PASSI_MASSIMI = 1200; // dieci secondi da recuperare in una volta sola
const VIA_PRESUNTO = 0.4; // secondi dal verde: reazione di chi non si è più sentito dal semaforo

// campo mo del pacchetto, nell'ordine: nome, minimo, massimo, decimali
const STATO_MOTORE = [
  ['gas', 0, 1, 2], // comandi del pilota
  ['freno', 0, 1, 2],
  ['thr', 0, 1, 2], // comandi già arrivati alle ruote
  ['brk', 0, 1, 2],
  ['att', 0, 1, 0],
  ['rap', 0, 99, 3],
  ['bo', 0, 5, 2],
  ['wv', -9, 9, 2],
  ['tuck', 0, 1, 2],
  ['pw', 0, 1, 3], // quanto rende il motore: meno se si surriscalda
  ['aiuti', 0, 2, 0],
  // cambio a marce: marcia, folle, leva tirata, dischi, marcia che sta entrando
  ['marcia', 0, 5, 0],
  ['folle', 0, 1, 0],
  ['prossima', 0, 5, 0],
  ['leva', 0, 1, 0],
  ['fri', 0, 1, 2],
  ['innesto', -1, 5, 0],
  ['tInn', 0, 1, 3],
  ['psi', -0.3, 0.3, 3], // di quanto è girato rispetto alla strada
  ['scia', 0, SCIA.max, 3], // parte d'aria che gli toglie chi ha davanti (js/scia.js)
];

const Previsione = {
  scrivi({ P, assist }) {
    const stato = {
      ...P,
      gas: P.gas || 0,
      freno: P.freno || 0,
      pw: P.rotto ? 0 : (P.duro ?? 1),
      aiuti: assist,
    };
    return STATO_MOTORE.map(([nome, , , decimali]) => +(+stato[nome] || 0).toFixed(decimali));
  },

  leggi(numeri) {
    if (!Array.isArray(numeri) || numeri.length !== STATO_MOTORE.length) {
      return null;
    }

    const stato = {};

    for (const [i, [nome, minimo, massimo]] of STATO_MOTORE.entries()) {
      if (!Number.isFinite(numeri[i])) {
        return null;
      }

      stato[nome] = clamp(numeri[i], minimo, massimo);
    }

    return stato;
  },

  // condizione dei pezzi, per dare all'avversario la potenza che ha davvero
  scriviUsura: montaggio => {
    const { us = {} } = Usura.monta(montaggio);
    return Object.keys(USURA).map(tipo => us[tipo] ?? 1);
  },

  // le prestazioni dello scooter dichiarato, una volta per gara. null: dichiarazione non valida
  scooter(messaggio, percorso, capo) {
    const scooter = Guardia.decodifica(messaggio.cf, capo);

    if (!scooter) {
      return null;
    }

    const usati = Usura.tipi(scooter.m);
    const us = {};

    Object.keys(USURA).forEach((tipo, i) => {
      const condizione = messaggio.uz?.[i];

      if (usati.includes(tipo) && Number.isFinite(condizione) && condizione < 1) {
        us[tipo] = Math.max(0, condizione);
      }
    });

    const montaggio = Object.keys(us).length ? { ...scooter.m, us } : scooter.m;
    return calc(montaggio, scooter.a, percorso);
  },

  // CV di chi corre, ricalcolati dai pezzi dichiarati: è lo stesso numero sullo schermo di tutti,
  // qualunque cosa scriva il gioco dell'altro. 0: non ancora dichiarati, o impossibili
  cavalli(messaggio, idGara, percorso, capo) {
    if (messaggio?.cf?.r !== idGara) {
      return 0;
    }

    const chiave = JSON.stringify([messaggio.cf, messaggio.uz, percorso.id, !!capo]);

    if (!this.potenze.has(chiave)) {
      if (this.potenze.size > 40) {
        this.potenze.clear();
      }

      let cv = 0;

      try {
        cv = picco(this.scooter(messaggio, percorso, capo));
      } catch (e) {}

      this.potenze.set(chiave, cv);
    }

    return this.potenze.get(chiave);
  },

  potenze: new Map(),

  // riparte dallo stato di un pacchetto
  riparti(rivale, stato) {
    const { c } = rivale;
    const X = (rivale.sim ||= inizio(c));
    Object.assign(X, stato.mo, {
      brucia: 0,
      t: stato.t,
      s: stato.s,
      d: stato.d,
      v: stato.v,
      peso: stato.cp,
      pitch: Math.max(0, stato.q),
      rpm: stato.gi ?? X.rpm,
      rap: clamp(stato.mo.rap, c.hi, c.lo),
      caduto: stato.dn,
    });

    if (c.marce) {
      const ultima = c.marce.length - 1;
      X.marcia = Math.min(X.marcia, ultima);
      X.prossima = Math.min(X.prossima, ultima);
      X.innesto = Math.min(X.innesto, ultima);
    }

    rivale.base = stato;
  },

  passo(rivale, gara, dt) {
    const { c, sim: X } = rivale;
    const arrivato = X.s > gara.dist;
    const aiuti = gara.def.curve && arrivato ? 0 : X.aiuti;
    X.t += dt;

    if (X.caduto) {
      X.v = Math.max(0, X.v - 9 * dt);
      X.s += X.v * dt;
      return;
    }

    let { gas: thr, freno: brk } = X;

    // la rete è mancata sul verde: era pronto col gas aperto, si presume che sia partito. Chi a
    // verde già acceso tiene ancora il freno, invece, sta dormendo davvero
    if (thr > 0.5 && rivale.base.t < VIA_PRESUNTO - 0.1 && X.t > VIA_PRESUNTO) {
      brk = 0;
    }

    // frizione tirata o ancora in folle: parte quando si presume che abbia visto il verde
    if (c.marce && X.v < 0.3 && X.t < VIA_PRESUNTO && (rivale.base.mo.leva || X.folle)) {
      brk = 1;
    }

    // fuori gara e in silenzio: non si sa più cosa fa, si ferma da solo
    if (rivale.out && X.t - rivale.base.t > 1) {
      thr = 0;
      brk = Math.max(brk, 0.45);
    }

    if (arrivato) {
      thr = 0;
      brk = Math.max(brk, frenaArrivo(gara, X, aiuti));
    } else if (gara.def.curve && X.v > AIUTO_CURVE) {
      const curva = (rivale.curva ||= limiteAlGas(gara, c, aiuti));
      [thr, brk] = gasInCurva(curva(X.s), X.v, thr, brk);
    }

    muoviComandi(X, thr, brk, dt);
    guida(gara, c, X, aiuti, X.pw * gara.met.dens, dt);
    X.v = Math.min(X.v, rivale.vMassima);
    X.s += X.v * dt;
    // di lato va avanti così ancora un attimo, poi si raddrizza
    X.d = clamp(X.d + X.v * Math.sin(X.psi) * dt, -gara.T.bor, gara.T.bor);
    X.psi *= 1 - Math.min(1, dt * 2.5);

    // passato un po' dal suo ultimo pacchetto, la scia si ricava da dove si vede lui adesso
    if (X.t - rivale.base.t > 0.3) {
      Scia.segui(X, rivale.scia || 0, dt);
    }
  },

  // stato dell'avversario all'istante adesso, dal suo ultimo pacchetto
  stima(rivale, gara, ultimo, adesso) {
    if (rivale.base !== ultimo) {
      this.riparti(rivale, ultimo);
    }

    const X = rivale.sim;

    for (let i = 0; i < PASSI_MASSIMI && X.t + PASSO_PREVISIONE <= adesso + 1e-6; i++) {
      this.passo(rivale, gara, PASSO_PREVISIONE);
    }

    return {
      s: X.s + X.v * clamp(adesso - X.t, 0, PASSO_PREVISIONE),
      v: X.v,
      q: X.pitch - (X.pitch > 0 ? 0 : X.brk * 0.06 * Math.min(1, X.v / 4)),
      gi: X.rpm,
      g: X.thr,
      tuck: X.tuck,
      d: X.d,
      psi: X.psi,
    };
  },

  // Porta la posizione mostrata su quella stimata senza strappi: si muove alla velocità stimata e
  // recupera l'errore un po' per volta. In marcia non torna mai indietro
  avvicina(rivale, stima, dt) {
    const errore = rivale.s + stima.v * dt - stima.s;
    const distanza = Math.abs(errore);
    const massimo = distanza > 12 ? distanza / 0.6 : Math.max(2, stima.v * 0.35);
    let recupero = clamp(errore / 0.35, -massimo, massimo);

    if (stima.v > 1) {
      recupero = Math.min(recupero, stima.v);
    }

    rivale.s = stima.s + errore - recupero * dt;
  },
};

// Il verde online scatta insieme per tutti. Il primo della sfida fa partire il conto alla rovescia
// quando si sono fatti sentire tutti, gli altri regolano il proprio orologio sul suo. Quanto ci mette
// un pacchetto si misura con l'eco: ognuno rimanda agli altri l'ultima ora ricevuta e da quanto ce l'ha.
//   ot ora di chi scrive (ms), ec eco per ognuno della sfida, cn sta contando
const Semaforo = {
  FERMO: -1.6, // da qui in poi le luci si accendono e l'orologio non si tocca più

  primo: gara => {
    const id = gara.posti.find(
      posto => posto === gara.io || gara.riv.some(b => b.peer === posto && !b.gone),
    );
    return gara.riv.find(b => b.peer === id) || null; // null: sono io
  },

  scrivi(gara) {
    const ora = Math.round(performance.now());
    return {
      ot: ora,
      cn: gara.wt === 0 ? 1 : 0,
      ec: gara.posti.map(id => {
        const b = gara.riv.find(x => x.peer === id);
        return b?.ot != null ? [b.ot, ora - b.sentito] : 0;
      }),
    };
  },

  leggi(gara, rivale, messaggio) {
    const { ot, ec, t, cn } = messaggio;

    // la stanza ripete anche i pacchetti già visti
    if (!Number.isFinite(ot) || ot === rivale.ot) {
      return;
    }

    const ora = performance.now();
    rivale.ot = ot;
    rivale.sentito = Math.round(ora);
    const eco = Array.isArray(ec) && ec[gara.posti.indexOf(gara.io)];

    if (!Array.isArray(eco) || !eco.every(Number.isFinite)) {
      return;
    }

    const giro = (ora - eco[0] - eco[1]) / 1000;

    if (!(giro >= 0 && giro < 10)) {
      return;
    }

    // per la rete lenta conta com'è adesso, per l'orologio la misura migliore
    rivale.rtt = rivale.rtt == null ? giro : rivale.rtt + (giro - rivale.rtt) * 0.2;

    if (cn === 1 && Number.isFinite(t) && t < 0 && !(giro > rivale.orologio?.giro)) {
      rivale.orologio = { giro, scarto: clamp(t, -9, 0) + giro / 2 - ora / 1000 };
    }
  },

  // chi si sta aspettando: tutti, e poi il conto di chi dà il via
  manca(gara) {
    const muto = gara.riv.find(b => !b.ready && !b.gone);

    if (muto || gara.wt === 0) {
      return muto;
    }

    const primo = this.primo(gara);
    return primo && !primo.orologio ? primo : null;
  },

  allinea(gara) {
    const orologio = this.primo(gara)?.orologio;

    if (gara.t < this.FERMO && orologio) {
      const suo = orologio.scarto + performance.now() / 1000;

      // arrivato quando le luci erano già accese: conta da solo, come chi corre senza rete
      if (suo < this.FERMO) {
        gara.t = suo;
        gara.pari = 1;
      }
    }

    if (!gara.verde && gara.t >= this.FERMO) {
      gara.verde = 1;

      for (const b of gara.riv) {
        b.pari = gara.pari || !this.primo(gara);
      }
    }
  },
};
