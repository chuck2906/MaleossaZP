// Avversari online fra un pacchetto e l'altro. Ogni pacchetto porta comandi e stato del motore: da
// lì si continua a simulare qui lo scooter dichiarato, con la stessa fisica e lo stesso vento,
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
  ['pw', 0, 1.05, 3], // motore in giornata, surriscaldamento compreso
  ['g', 0.9, 1.1, 3],
  ['f', 0, 6.3, 2], // fasi delle raffiche
  ['h', 0, 6.3, 2],
  ['aiuti', 0, 2, 0],
  // cambio a marce: marcia, folle, leva tirata, dischi, marcia che sta entrando
  ['marcia', 0, 5, 0],
  ['folle', 0, 1, 0],
  ['prossima', 0, 5, 0],
  ['leva', 0, 1, 0],
  ['fri', 0, 1, 2],
  ['innesto', -1, 5, 0],
  ['tInn', 0, 1, 3],
];

const Previsione = {
  scrivi({ P, assist }) {
    const stato = {
      ...P,
      ...P.va,
      gas: P.gas || 0,
      freno: P.freno || 0,
      pw: P.rotto ? 0 : P.va.p * (P.duro ?? 1),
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
    } else if (gara.def.curve && X.v > 12) {
      const curva = (rivale.curva ||= limiteAlGas(gara, c, X.g, aiuti));
      [thr, brk] = gasInCurva(curva(X.s), X.v, thr, brk);
    }

    muoviComandi(X, thr, brk, dt);
    guida(gara, c, X, aiuti, X.pw * gara.met.dens, X.g, vento(gara.met, X, X.t), dt);
    X.v = Math.min(X.v, rivale.vMassima);
    X.s += X.v * dt;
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
