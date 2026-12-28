// Drag race: gara, sfide a soldi e tabellone. Le strade sono in js/strade.js, i paesaggi in
// js/scena.js.
const MOTIVI_STOP = [
  'Fermo',
  'Partenza anticipata',
  'Caduta!',
  'Ribaltato!',
  'Ritirato',
  'Motore rotto',
  'Valori non validi',
  'Frizione bruciata',
];

// Sfidanti a soldi: stesso modello di motore e trasmissione del giocatore, regolati dal meccanico
const cacheScooterSfidanti = {};

// Premio della gara gratis contro il primo sfidante, per chi non ha più soldi da puntare
const PREMIO_RIENTRO = 50;
const REVISIONE_RIENTRO = 600; // valore massimo dei ricambi regalati a chi perde la gara gratis
// secondi da fermo dopo il verde prima di chiudere la gara
const ATTESA_FERMO = 15;

// i comandi con il nome di quello che si ha in mano: pulsanti sullo schermo, gamepad o tastiera
const tasti = () =>
  [...(navigator.getGamepads?.() || [])].some(Boolean)
    ? { gas: 'RT', freno: 'LT' }
    : isTouch
      ? { gas: 'Gas', freno: 'Freno' }
      : { gas: '↑ (gas)', freno: '↓ (freno)' };

const invitoPartenza = () => {
  const { gas, freno } = tasti();
  return `Tieni ${freno} e ${gas}, al verde lascia ${freno.split(' ')[0]}`;
};

function scooterSfidante(sfidante) {
  const percorso = strada(UI.scelteGara.strada);
  const chiave = sfidante.id + percorso.id + distPer(percorso, UI.scelteGara.distanza);

  if (!cacheScooterSfidanti[chiave]) {
    const montaggio = { ...MONTAGGIO_INIZIALE, ...sfidante.m };
    // con le misure sue tiene anche il peso in avanti, come i giocatori più bravi
    const suo = sfidante.adj?.[percorso.id];
    cacheScooterSfidanti[chiave] = {
      ...frizioneSana(calc(montaggio, suo || autoSetup(montaggio, percorso), percorso)),
      avanti: suo ? 1 : 0,
    };
  }

  return cacheScooterSfidanti[chiave];
}

// Un passo di fisica su strada: stessa funzione per giocatore, rivali e quota. o: comandi e pilota;
// g: aderenza del giorno; w: vento. X.scia: parte dell'aria tolta da chi sta davanti (js/scia.js)
const suStrada = (c, X, o, M, gr, w, h, g = 1) => {
  const v = X.v;
  const a = c.grip * M.grip * g * 0.9;
  return passo(
    c,
    X,
    {
      ter: g,
      ade: F => a * (G * 0.6 + 0.5 * Math.min(F, 11)),
      res:
        aria((0.52 - 0.1 * (X.tuck ?? 1)) * c.cx * (1 - (X.scia || 0)), v + (v > 1 ? w : 0), M) /
          c.mass +
        0.18 +
        G * Math.sin(Math.atan(gr)),
      ...o,
    },
    h,
  );
};

const densitaAria = (gradi, pressione, umidita) => {
  const vapore = (umidita / 100) * 6.112 * Math.exp((17.67 * gradi) / (gradi + 243.5));
  return (pressione - 29 - 0.378 * vapore) / (gradi + 273.15);
};

// Le condizioni di una strada: sempre le stesse, per tutti e in ogni gara, così i tempi si possono
// confrontare. w: vento lungo la strada (m/s, positivo se contrario). La pressione scende con la
// quota, l'asfalto è più caldo dell'aria. Densità relativa a 26 °C e 1013 hPa
function meteoDi({ temp, alt, um, vento, mu }) {
  const hpa = Math.round(1013 * Math.pow(1 - 2.25577e-5 * alt, 5.2559));
  const asf = temp + 14;
  return {
    temp,
    hpa,
    um,
    asf,
    w: vento,
    dens: densitaAria(temp, hpa, um) / densitaAria(26, 1013, 55),
    grip: clamp(1.015 - 0.00009 * Math.pow(asf - 44, 2), 0.93, 1.015) * mu,
  };
}

const aria = (resistenza, velocita, condizioni) =>
  0.5 * 1.2 * condizioni.dens * resistenza * velocita * Math.abs(velocita);

const descriviVento = condizioni =>
  Math.abs(condizioni.w) < 0.4
    ? 'Vento assente'
    : `Vento ${Math.round(Math.abs(condizioni.w) * 3.6)} km/h ${condizioni.w > 0 ? 'contro' : 'a favore'}`;

const meteo = condizioni =>
  descriviVento(condizioni) +
  `, ${condizioni.temp} °C, ${condizioni.hpa} hPa, umidità ${condizioni.um}%. Asfalto a ${condizioni.asf} °C: ` +
  (condizioni.grip > 1
    ? 'tiene bene'
    : condizioni.grip > 0.97
      ? 'tiene'
      : condizioni.asf > 44
        ? 'è scivoloso, troppo caldo'
        : 'è freddo, tiene poco') +
  `.`;

// Gli avversari del computer non rendono mai allo stesso modo: motore e presa a terra. Chi gioca
// sì, da solo e online, così i suoi tempi dipendono solo da lui e dallo scooter
const variazioneRivale = casuale => ({
  p: 1 + (casuale() + casuale() - 1) * 0.022,
  g: 1 + (casuale() + casuale() - 1) * 0.05,
});

// Velocità che uno scooter può tenere in ogni punto di una strada con curve vere; i piloti lasciano
// un piccolo margine
const limiteInCurva = (T, c, M, g = 1) => {
  const m = c.grip * 0.9 * M.grip * g * G * 0.95;
  return T.lim(m * 0.94, Math.min(c.brake * 9.6, m) * 0.65);
};

// sotto questa velocità (m/s) nessuna curva è un problema
const AIUTO_CURVE = 6;

// --- guida del pilota: la usano chi gioca e, in js/previsione.js, gli avversari online
// velocità a cui gli aiuti pieni chiudono il gas prima di una curva
const limiteAlGas = ({ T, met }, c, aiuti) => {
  const m = c.grip * 0.9 * met.grip * G * 0.95;
  return T.lim(m * (aiuti === 0 ? 0.93 : 1), Math.min(c.brake * 9.6, m) * 0.7);
};

const gasInCurva = (limite, v, thr, brk) =>
  v > limite
    ? [0, Math.max(brk, clamp((v - limite) * 0.35, 0, 0.8))]
    : [v > limite - 1.2 ? Math.min(thr, 0.35) : thr, brk];

// freno dopo il traguardo
const frenaArrivo = ({ dist, def }, X, aiuti) =>
  aiuti < 2 || X.s > dist + (def.frena ? 20 : 230) ? (X.v > 1 ? def.frena || 0.45 : 0.8) : 0;

const muoviComandi = (X, thr, brk, dt) => {
  X.thr += clamp(thr - X.thr, -dt * 9, dt * 7);
  X.brk += clamp(brk - X.brk, -dt * 14, dt * 9);
};

const guida = ({ T, met }, c, X, aiuto, pow, dt, cambio) => {
  const { thr, brk } = X;
  const su = X.pitch > 0.02;
  const mu = c.grip * 0.9 * met.grip;
  const giu = thr > 0.8 && X.v > 12 && brk < 0.1 && !su && X.peso > -0.3 ? 1 : 0;
  X.tuck += (giu - X.tuck) * Math.min(1, dt * 4);
  // con l'anteriore alzato frena solo la ruota dietro
  suStrada(
    c,
    X,
    {
      thr,
      fermo: brk > 0.45 && X.v < 0.4,
      fre: su ? brk * 8 : brk * Math.min(c.brake * 9.6, mu * G * 0.95),
      peso: X.peso,
      aiuto,
      pow,
      cambio,
    },
    met,
    T.grade(X.s),
    X.v > 1 ? met.w : 0,
    dt,
  );
};

const cacheTempiSfidanti = new WeakMap();

function tempoSfidante(prestazioni, resa, distanza) {
  const percorso = strada(UI.scelteGara.strada);
  const tracciato = via3d(percorso);
  const condizioni = meteoDi(percorso);
  const salvato = cacheTempiSfidanti.get(prestazioni);

  if (salvato && salvato.d === distanza && salvato.k === resa && salvato.D === percorso) {
    return salvato.t;
  }

  const stato = inizio(prestazioni);
  const comandi = {
    thr: 1,
    aiuto: 0,
    peso: prestazioni.avanti || 0,
    pow: resa * condizioni.dens,
  };
  const limite = percorso.curve && limiteInCurva(tracciato, prestazioni, condizioni);
  let spazio = 0;
  let secondi = 0;

  while (spazio < distanza && secondi < 600) {
    if (limite) {
      stato.v = Math.min(stato.v, limite(spazio));
    }

    const passo = stato.att && secondi > 0.8 && stato.pitch <= 0 ? 0.05 : 1 / 60;
    stato.tuck = stato.v > 12 ? 1 : 0;
    suStrada(prestazioni, stato, comandi, condizioni, tracciato.grade(spazio), condizioni.w, passo);
    spazio += stato.v * passo;
    secondi += passo;
  }

  cacheTempiSfidanti.set(prestazioni, {
    D: percorso,
    k: resa,
    d: distanza,
    t: secondi,
  });
  return secondi;
}

// Quota: probabilità di vittoria stimata dai due scooter, con una partenza umana normale. Il banco
// tiene il 6%
function quota(sfidante, prestazioniMie) {
  const percorso = strada(UI.scelteGara.strada);
  const distanza = distPer(percorso, UI.scelteGara.distanza);
  let mioScooter =
    prestazioniMie || calc(Usura.monta(salvataggio.mount), regolazioniDi(percorso.id), percorso);

  // una frizione che si brucia non deve far salire la quota
  if (picco(mioScooter) > mioScooter.regge * BRUCIA) {
    mioScooter = frizioneSana(mioScooter);
  }

  if (sfidante.adj) {
    mioScooter = { ...mioScooter, avanti: 1 };
  }

  const tempoMio = tempoSfidante(mioScooter, 0.97, distanza) + 0.42 + (mioScooter.tur ? 0.12 : 0);
  const tempoSuo =
    tempoSfidante(scooterSfidante(sfidante), sfidante.k, distanza) +
    (sfidante.riflessi ? sfidante.riflessi + 0.03 : 0.27) +
    (1 - sfidante.k) * 2;
  const distacco = Scia.accorcia(tempoMio - tempoSuo, distanza, Scia.arte(sfidante));
  const probabilita = 1 / (1 + Math.exp(distacco / (0.35 + 0.0011 * distanza)));
  return (
    Math.round(
      clamp(
        1 + (0.94 / probabilita - 1) * 1.25,
        sfidante.max <= 3000 ? 1.5 : sfidante.max <= 6000 ? 1.3 : 1.15,
        6,
      ) * 20,
    ) / 20
  );
} // il minimo tiene viva la vincita anche contro chi è più lento

// Pilota del tabellone: motore e trasmissione dello sfidante più vicino per potenza, con i cavalli
// che servono per il tempo previsto dal suo livello.
// cv e lim: potenza e spinta massima in partenza che definiscono il livello
const cacheRivali = {};

function rivale(potenza, spintaMax, percorso) {
  const id = [potenza.toFixed(1), spintaMax.toFixed(1), percorso.id].join();

  if (cacheRivali[id]) {
    return cacheRivali[id];
  }

  let vicino = null;
  let scarto = 1e9;
  let velocita = 0;
  let spazio = 0;
  let tempoPrevisto = 0;

  for (const sfidante of SFIDANTI) {
    if (!is4(sfidante.m.m)) {
      const montaggio = { ...MONTAGGIO_INIZIALE, ...sfidante.m };
      const differenza = Math.abs(
        Math.log(calc(montaggio, baseSetup(montaggio, percorso), percorso).P / potenza),
      );

      if (differenza < scarto) {
        scarto = differenza;
        vicino = sfidante;
      }
    }
  }

  while (spazio < 402 && tempoPrevisto < 60) {
    velocita +=
      (Math.min(spintaMax, (potenza * CV) / Math.max(velocita, 7) / 150) -
        (0.252 * velocita * velocita) / 150 -
        0.18) *
      0.02;
    spazio += velocita * 0.02;
    tempoPrevisto += 0.02;
  }

  const base = scooterSfidante(vicino);
  const rapporto = rapporti(
    { ...base, curve: giri => (base.curve(giri) * potenza) / base.P },
    percorso,
    vicino.m.m || 'zip',
    trattoPieno({ ...MONTAGGIO_INIZIALE, ...vicino.m }, percorso),
  );

  const conPotenza = cavalli => ({
    ...base,
    P: cavalli,
    curve: giri => (base.curve(giri) * cavalli) / base.P,
    lo: base.vlo * rapporto.r,
    hi: base.vhi * rapporto.r,
  });

  let minimo = potenza * 0.6;
  let massimo = potenza * 1.7;

  for (let i = 0; i < 9; i++) {
    const medio = (minimo + massimo) / 2;
    const prova = conPotenza(medio);

    if (tempo(prova, 402, 0, 0, 1 / 30).t > tempoPrevisto) {
      minimo = medio;
    } else {
      massimo = medio;
    }
  }

  return (cacheRivali[id] = conPotenza((minimo + massimo) / 2));
}

const _fu = new THREE.Vector3();
const _io = new THREE.Vector3();

class Drag {
  constructor(o) {
    GFX.gara();
    Object.assign(
      this,
      {
        mode: 'drag',
        assist: salvataggio.opt.assist,
        ended: false,
        bikes: [],
        fx: {},
        track: 'drag',
      },
      o,
    );

    // con un maxi i piloti corrono con lo stesso modello, preparato secondo il livello
    const foes = []
      .concat(this.foe || [])
      .slice(0, 2)
      .map(f => {
        const { m } = salvataggio.mount;

        if (this.net || f.m || !(is4(m) || conMarce(m))) {
          return f;
        }

        const l = this.diff || salvataggio.diff;

        // a marce contro marce: stesso motore, conta la mano
        if (conMarce(m)) {
          const [forza, mano] = RIVALE_MARCE[l] || RIVALE_MARCE.esperto;
          const bravura = clamp((f.skill - 0.94) / 0.06, 0, 1);
          const { rotto, lu, ...montaggio } = salvataggio.mount;
          return {
            ...f,
            id: f.id + l + JSON.stringify(montaggio),
            m: montaggio,
            k: forza + 0.04 * bravura,
            pausa: 0.24 - 0.14 * mano - 0.05 * bravura,
          };
        }

        return {
          ...f,
          id: f.id + m + l,
          m: RIV4(m, l),
          k: 0.93 + 0.07 * clamp((f.skill - 0.94) / 0.06, 0, 1),
        };
      });

    const D = (this.def = strada(this.st));
    const T = (this.T = via3d(D));
    const q = GFX.q;
    // si parte affiancati, in tre più stretti. cor: quanto è di lato il posto più esterno, mio: il mio
    // posto. Contro il computer il mio è a destra, online è uguale per tutti: l'ordine del tabellone
    this.a3 = foes.length === 2;
    this.cor = this.a3 ? (T.hw < 5 ? Math.max(1.75, T.hw * 0.54) : 2.7) : T.cor;
    const posto = i => (this.a3 ? [-this.cor, 0, this.cor] : [-this.cor, this.cor])[i];
    this.mio = this.net ? posto(this.posti.indexOf(this.io)) : this.cor;
    this.rnd = mulberry((Math.random() * 1e9) | 0);
    const L = this.apriScena(D, q);
    const s = this.scene;
    // il proprietario contro qualcuno (capo.js)
    this.capo = Capo.acceso() && (!this.net || !!Net.piloti.find(pilota => pilota.me)?.capo);
    this.margine = 1.2 + Math.random() * 5;
    this.met = meteoDi(D);
    this.world(s, q);

    if (!L) {
      for (const m of Object.values(mats())) {
        m.envMapIntensity = 0.55;
      }
    }

    const mk = (look, me) => {
      const c = new Scooter(look, { tex: me ? 2048 : q ? 1024 : 512, lo: !me, rider: 1 });
      c.root.rotation.order = 'YXZ';
      s.add(c.root);
      return c;
    };

    this.setup ||= regolazioniDi(D.id);
    this.c = calc(Usura.monta(salvataggio.mount), this.setup, D);
    this.lm = Guardia.limiteScooter(
      salvataggio.mount,
      this.setup,
      D,
      this.dist,
      foes.length ? SCIA.max : 0,
    );
    const P = (this.P = new Bike(
      { id: 'me', name: salvataggio.name, num: salvataggio.num },
      mk(aspettoPilota(), 1),
    ));
    P.reset = () => {};
    P.thrT = 0;
    P.temp = 62;
    P.pow = this.met.dens;
    P.psi = 0;
    P.linea = this.mio;
    P.peso = 0;
    inizio(this.c, P);
    P.rpm = 1900;
    P.bo = 0;
    P.cambiate = [];
    // con la frizione manuale si parte in folle: la prima si mette tirando la leva
    P.folle = this.c.marce && this.assist === 2 ? 1 : 0;
    this.bikes = [P];
    this.riv = [];

    for (const foe of foes) {
      if (this.net) {
        const p = foe;
        const b = new Bike({ id: p.id, name: p.look.name, num: p.look.num }, mk(p.look));
        Object.assign(b, { peer: p.id, capo: !!p.capo, cc: p.look.cc, remote: 1, L: [] });
        this.riv.push(b);
      } else if (foe.m) {
        const r = foe;

        const b = new Bike(
          r,
          mk({
            f: r.f,
            r: r.r,
            c: r.c,
            num: r.num,
            name: r.name,
            m: r.m.m,
            np: senzaTarga(r.m),
            s: scaricoDi(r.m),
          }),
        );

        b.c = scooterSfidante(r);
        b.k = r.k * (1 + (this.rnd() - 0.5) * 0.03);
        b.react =
          (r.riflessi || 0.2) +
          (r.pausa || (1 - r.k) * 2) +
          this.rnd() * (r.riflessi ? 0.06 : 0.14);
        const cil = part('cil', r.m.cil || 'orig');
        b.cc = cil.id === 'orig' ? 50 : cil.cc || 70;
        b.pausa = r.pausa;
        this.riv.push(b);
      } else {
        const r = foe;
        const b = new Bike(r, mk({ f: r.f, r: r.r, c: r.c, num: r.num, name: r.name }));
        const df = rivali(DIFF[this.diff || salvataggio.diff]);
        const k = (r.skill - 0.94) / 0.06;

        const [f0, f1] = { amatore: [0.68, 0.26], esperto: [0.92, 0.16], pro: [0.98, 0.14] }[
          this.diff || salvataggio.diff
        ] || [1, 0.1];

        const pw =
          df.p *
          ({ 94: 1.06, 95: 1.06, 100: 1.07, 115: 1.16, 125: 1.16 }[classe()] || 1) *
          (f0 + f1 * k) *
          (1 + (this.rnd() - 0.5) * 0.03);

        b.lim =
          { amatore: 4.2 + 1.5 * k, esperto: 6.2 + 0.8 * k, pro: 7.2 + 0.8 * k }[
            this.diff || salvataggio.diff
          ] || 7;
        b.c = rivale(pw, b.lim, D);

        if (b.lim > 6.9) {
          b.lim = 0;
        }

        b.k = 1;
        b.react =
          0.13 +
          (1 - r.cons) * 1.1 * this.rnd() +
          0.08 * this.rnd() +
          (this.diff === 'amatore' ? 0.12 : 0);
        b.cc = undefined;
        this.riv.push(b);
      }
    }

    this.bikes.push(...this.riv);
    this.R = this.riv[0];
    this.capo &&= !!this.R;
    this.P.salva = this.capo;
    this.riv.forEach((b, i) => {
      b.cs = this.net ? posto(this.posti.indexOf(b.peer)) : i ? 0 : -this.cor;
      b.linea = b.cs;
      b.arte = Scia.arte(foes[i], this.diff || salvataggio.diff);
      b.margine = this.margine + i * 0.9;

      if (!this.net) {
        b.va = variazioneRivale(this.rnd);
      }
    });

    for (const b of this.bikes) {
      b.s = 0;
      b.d = b === P ? this.mio : b.cs;
      b.split = {};
      b.slide = 0;
      b.t0 = null;
      b.total = null;
      this.put(b);
    }

    // le prove da soli non consumano i pezzi e non li rompono
    if (this.riv.length) {
      P.cede = Usura.cedimento(salvataggio.mount, this.dist);
    }

    this.tmax = Math.max(60, 30 + this.dist / 8);
    this.t = this.net ? -(4.6 + (this.rid % 17) / 10) : -(4.4 + this.rnd() * 1.6);

    // alla prima gara con qualcuno una riga spiega la strada libera e la scia, prima di come si parte
    if (this.riv.length && !salvataggio.opt.scia) {
      salvataggio.opt.scia = 1;
      salva();
      this.spiega = -4;
      this.t -= this.net ? 0 : 3;
    }

    this.L = 0;
    this.cm = salvataggio.opt.cam === 1 ? 1 : salvataggio.opt.cam;
    this.camH = P.h;
    this.key = UI.chiaveRecord(D, this.dist);
    this.record = salvataggio.drag?.[this.key];
    HUD.start(this);
    this.dt = [...document.querySelectorAll('#times dt')];
    this.dtx = this.dt.map(e => e.textContent);
    ['Tempo', '150 m', 'Record'].forEach((t, i) => (this.dt[i].textContent = t));
    document.body.classList.add('drag');
    Snd.init();
    Snd.tipo(
      voce(),
      this.riv.map(b => b.cc),
    );

    if (this.omb) {
      this.omb.lega(this.g, () => this.bikes.map(b => b.sc.root), this.T, this.dist);

      for (const b of this.bikes) {
        b.cont = contatto(b, this.eff);

        if (this.eff) {
          b.fari = accendi(b);
        }
      }

      this.regia = new Regia(this);
    }
  }

  // cielo, sole, ombre e riflessi della strada. Rende la luce della scheda, se si può usare
  apriScena(D, q) {
    const s = (this.scene = new THREE.Scene());
    const L = LUCE2 && D.luce;
    s.fog = new THREE.Fog(D.sky[1], ...(L ? L.foschia : [260, 2300]));
    this.sunV = new THREE.Vector3(...D.sun).normalize();
    s.add(new THREE.HemisphereLight(L ? L.medio : D.sky[1], D.hemi, L ? L.cielo : 1.5));
    GFX.r.toneMappingExposure = L ? L.esp : 1.06;

    if (L && q && Finale.puo(GFX.r)) {
      this.eff = new Finale(GFX.r, q);
      s.fog.far *= 1.75;
      s.fog.color.multiplyScalar(1.12);
    }

    if (L) {
      this.omb = new Ombre(s, this.sunV, D.sunC, L.sole, q);
      this.cieloT = Luce.bozza(D, GFX.r, [1024, 2048, 4096][q]);
      this.envT = Luce.riflessi(D, this.cieloT, GFX.r);
      s.environment = this.envT.texture;
    } else {
      const l = (this.sun = new THREE.DirectionalLight(D.sunC, 3.1));
      const ms = [1024, 2048, 2048][q];
      const e = q ? 34 : 20;
      l.castShadow = true;
      l.shadow.mapSize.set(ms, ms);
      Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 190 });
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.04;
      s.add(l, l.target);
      s.environment = garage.env;
    }

    return L;
  }

  put(b) {
    const p = this.T.at(b.s, b.d);
    b.x = p.x;
    b.z = p.z;
    b.y = p.y;
    b.h = p.h + (b.psi || 0);
  }

  msg(testo, classe = '') {
    HUD.msg(testo, classe);
  }

  world(s, q) {
    const K = this.attrezzi(s, q);
    // le strade di Altofonte hanno la loro scena, le piste dell'editor una sola per tutte
    this[this.T instanceof PistaLibera ? 'm_libera' : 'm_' + this.def.id](K);
    this.allestisci(K);
  }

  attrezzi(s, q) {
    const T = this.T;
    const g = (this.g = new THREE.Group());
    const rnd = mulberry(624);
    const R = (a, b) => a + rnd() * (b - a);
    s.add(g);

    const tex = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };

    const noise = (x, w, h, n, cols, z) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = cols[(rnd() * cols.length) | 0];
        x.globalAlpha = R(0.05, 0.4);
        x.fillRect(rnd() * w, rnd() * h, R(1, z), R(1, z));
      }

      x.globalAlpha = 1;
    };

    const La = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });

    const mesh = (p, u, ix, mat, sh = 1) => {
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));

      if (u) {
        G.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      }

      G.setIndex(ix);
      G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat);
      m.receiveShadow = !!sh;
      g.add(m);
      return m;
    };

    if (this.cieloT) {
      g.add(Luce.cupola(this.def, this.cieloT, 1, 1, 1, this.eff ? 1 : 0));
    } else {
      Track.prototype.sky.call({ def: this.def }, g);
    }

    this.dome = g.children.at(-1);
    this.dome.scale.multiplyScalar(1.9);
    const s0 = -T.A;
    const s1 = (T.N - 1) * 5 - T.A;

    const at = tex(512, 1024, (x, w, h) => {
      x.fillStyle = '#55565a';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 26000, ['#303136', '#85868a', '#68696d', '#404146'], 3);

      for (const a of [0.17, 0.33, 0.67, 0.83]) {
        const l = x.createLinearGradient(w * (a - 0.08), 0, w * (a + 0.08), 0);
        l.addColorStop(0, 'rgba(25,25,28,0)');
        l.addColorStop(0.5, 'rgba(25,25,28,.4)');
        l.addColorStop(1, 'rgba(25,25,28,0)');
        x.fillStyle = l;
        x.fillRect(0, 0, w, h);
      }

      x.strokeStyle = 'rgba(22,22,25,.32)';

      for (let i = 0; i < 4; i++) {
        x.lineWidth = R(1, 2.4);
        x.beginPath();
        let a = R(0, w);
        x.moveTo(a, 0);

        for (let y = 0; y < h; y += 60) {
          x.lineTo((a += R(-22, 22)), y);
        }

        x.stroke();
      }
    });

    const con = tex(512, 512, (x, w, h) => {
      if (Foto.fondo(x, 'intonaco', w, h, 1)) {
        return;
      }

      x.scale(2, 2);
      w = h = 256;
      x.fillStyle = '#b3aea2';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 4000, ['#8d887b', '#cfcabd', '#77736a'], 6);
    });

    const asf = new THREE.MeshStandardMaterial({
      map: at,
      roughness: 0.95,
      side: THREE.DoubleSide,
    });

    const K = { T, g, q, rnd, R, tex, noise, La, mesh, asf, con, s0, s1 };
    this.pezziK(K);
    return K;
  }

  // allestimento: linee, semaforo, distanze, pubblico
  allestisci(K) {
    const { T, g, q, tex, La } = K;
    const PI = this.def.id === 'drag';
    const st = T.hw < 5;
    const Lr = st ? T.riga + 0.1 : 5;
    const Cs = st ? T.hw + 1.2 : Math.max(7.5, T.hw + 1.5);
    const Pa = st ? T.hw + 0.95 : Math.max(7, T.hw + 1);
    const Ba = st ? Math.floor((T.hw - 0.8) / 1.85) * 1.85 : 4.6; // barriere di fondo

    K.fila('riga-traguardo', [K.steso(this.dist, { lungo: 1.2, y: 0.016, largo: Lr * 2 })], {
      ombra: 0,
    });
    K.fila('riga-partenza', [K.steso(0, { y: 0.016, largo: Lr * 2 })], { ombra: 0 });

    const sign = (v, t, sub) => {
      const S = tex(256, 160, x => {
        x.fillStyle = '#ff3b12';
        x.fillRect(0, 0, 256, 160);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 96px ' + FONT;
        x.fillText(t, 128, sub ? 92 : 114);

        if (sub) {
          x.font = '700 40px ' + FONT;
          x.fillText(sub, 128, 142);
        }
      });

      const scritta = La('#fff', { map: S });

      for (const e of [-1, 1]) {
        if (PI && v > 96 && v < 214 && e < 0) {
          continue;
        }

        const p = T.at(v, e * Cs);
        const A = K.metti('cartello-distanza', { mat: { scritta } });
        A.position.set(p.x, p.y, p.z);
        A.rotation.y = -p.h - Math.PI / 2;
      }
    };

    for (const v of [50, 100, 150, 201, 300, 402, 500]) {
      if (v < this.dist) {
        sign(v, String(v));
      }
    }

    for (let km = 1; km * 1000 < this.dist - 200; km++) {
      sign(km * 1000, String(km), 'km');
    }

    const arch = (v, t, bg) => {
      const p = T.at(v);
      const y = p.y;
      const A = new THREE.Group();
      A.position.set(p.x, y, p.z);
      A.rotation.y = -p.h;
      g.add(A);

      const b = tex(1024, 96, x => {
        x.fillStyle = bg;
        x.fillRect(0, 0, 1024, 96);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 74px ' + FONT;
        x.fillText(t, 512, 74);
      });

      for (const e of [-1, 1]) {
        const palo = K.metti('traguardo-palo');
        palo.position.z = e * Pa;
        A.add(palo);
      }

      const m = K.metti('striscione', {
        mat: { scritta: La('#fff', { map: b, side: THREE.DoubleSide }) },
        ombra: 0,
      });
      m.position.y = 4.75;
      m.scale.set(1, st ? 0.79 : 1.35, Pa * 2 + 0.4);
      A.add(m);
    };

    if (K.pas && this.dist === 605) {
      const { p, y } = K.pas;

      const b = tex(1024, 112, x => {
        x.fillStyle = '#d3151d';
        x.fillRect(0, 0, 1024, 112);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 84px ' + FONT;
        x.fillText('ARRIVO  605 m', 512, 86);
      });

      const m = K.metti('striscione', {
        mat: { scritta: La('#fff', { map: b, side: THREE.DoubleSide }) },
        ombra: 1,
      });
      m.position.set(p.x - Math.cos(p.h) * 1.13, y + 0.42, p.z - Math.sin(p.h) * 1.13);
      m.rotation.y = -p.h;
      m.scale.set(1, 1.05, 9.6);
      m.children.forEach(o => (o.receiveShadow = false));
    } else {
      arch(this.dist, 'ARRIVO  ' + this.dist + ' m', '#d3151d');
    }

    // in tre il semaforo sta su un portale, una fila di luci sopra ogni corsia, e le corsie sono
    // segnate in giallo
    const A = new THREE.Group();
    const sem = T.at(9);
    A.position.set(sem.x, sem.y, sem.z);
    A.rotation.y = -sem.h;
    g.add(A);
    const pezzo = (nome, z = 0) => {
      const o = K.metti(nome, { ombra: 1 });
      o.position.z = z;
      A.add(o);
      return o;
    };
    // i: quale luce (gialla, gialla, gialla, verde, rossa), e: lato che comanda
    this.lamps = [];
    const luce = (i, e, x, y, z, k = 1) => {
      const m = new THREE.MeshBasicMaterial({ color: '#222' });
      const o = K.metti('semaforo-lampada', { mat: { lampada: m }, ombra: 0 });
      o.position.set(x, y, z);
      o.scale.setScalar(k);
      A.add(o);
      this.lamps.push([m, i < 3 ? '#ffb000' : i === 3 ? '#20e060' : '#ff2010', i, e]);
    };

    if (this.a3) {
      pezzo('portale-palo', -Pa);
      pezzo('portale-palo', Pa);
      pezzo('portale-traversa').scale.z = Pa * 2 + 0.2;

      for (const l of [-this.cor, 0, this.cor]) {
        pezzo('portale-pannello', l);

        for (let i = 0; i < 5; i++) {
          luce(i, l === this.mio ? 1 : -1, -0.1, 3.2, l + (i - 2) * 0.31, 1.1);
        }
      }

      const corsie = [];

      for (const d of [-this.cor / 2, this.cor / 2]) {
        for (let v = 0; v < this.dist; v += 5) {
          corsie.push(K.steso(v, { lungo: 5, d, y: 0.018, stira: true }));
        }
      }

      K.fila('riga-corsia', corsie, { ombra: 0 });
    } else {
      pezzo('semaforo');

      for (let i = 0; i < 5; i++) {
        for (const e of [-1, 1]) {
          luce(i, this.mio > 0 ? e : -e, -0.09, 2.33 - i * 0.34, e * 0.16);
        }
      }
    }

    this.gente(K, K.posti(q ? 260 : 120));

    const fondo = [];

    for (const v of [-34, Math.min(this.dist + 330, this.def.fine || 1e9)]) {
      for (let d = -Ba; d < Ba + 0.4; d += 1.85) {
        fondo.push([v, d, Math.round((d + Ba) / 1.85) % 2 ? '#d3151d' : '#f1f1ee']);
      }
    }

    K.fila(
      'barriera',
      fondo.map(([v, d]) => K.posto(v, d)),
      { colori: { variabile1: i => C3(fondo[i][2]) }, ombra: 1 },
    );
  }

  light() {
    const t = this.t;

    const on = i =>
      i < 3
        ? t >= -1.5 + i * 0.5 && t < 0 && !this.foul
        : i === 3
          ? t >= 0 && t < 4 && !this.foul
          : 0;

    for (const [m, c, i, e] of this.lamps) {
      const o = e > 0 && this.foul ? i === 4 : e < 0 && this.foul ? i === 3 && t > -1.5 : on(i);
      m.color.set(o ? c : '#26282b');

      if (o && this.eff) {
        m.color.multiplyScalar(5);
      }
    }
  }

  acc(v, s) {
    return -(0.18 + G * this.T.grade(s));
  }

  start(scooter) {
    if (scooter.rt == null && scooter.s > 0.3) {
      scooter.rt = Math.max(0, this.t);
      scooter.t0 = this.t;
    }
  }

  mark(scooter, spazioPrima) {
    for (const distanza of [150, 201, 402, this.dist]) {
      if (
        distanza <= this.dist &&
        spazioPrima < distanza &&
        scooter.s >= distanza &&
        !scooter.split[distanza]
      ) {
        const frazione = (distanza - spazioPrima) / Math.max(1e-6, scooter.s - spazioPrima);
        scooter.split[distanza] = this.t - this.step * (1 - frazione) - (scooter.t0 ?? 0);

        if (distanza === this.dist) {
          scooter.done = true;
          scooter.total = scooter.split[distanza];
          scooter.tot = scooter.total + (scooter.rt || 0);
          scooter.vf = scooter.v * 3.6;
        } else if (scooter === this.P) {
          this.msg(distN(distanza) + ': ' + fmt(scooter.split[distanza]).slice(0, -1) + ' s');
        }
      }
    }
  }

  // Partito lo scooter, il gas resta dov'è anche se si lascia: lo chiude solo il freno, e per
  // riaprirlo bisogna premerlo di nuovo. Prima della partenza, da fermi e dopo una caduta segue la
  // mano, così si possono dosare i giri. Con il grilletto vale il punto più alto raggiunto
  tieniGas(I) {
    const P = this.P;
    const partito = P.rt != null && P.v > 1 && !(P.down > 0) && !P.rotto && !P.done;

    if (partito && I.brk > 0.05) {
      P.tiene = 0;
      I.thr = 0;
    } else if (partito) {
      P.tiene = Math.max(P.tiene || 0, I.thr > 0.05 ? I.thr : 0);
      I.thr = P.tiene;
    } else {
      P.tiene = 0;
    }

    HUD.gasTenuto(P.tiene > 0);
    return I;
  }

  player(dt, I) {
    const P = this.P;
    const c = this.c;
    const T = this.T;
    const cu = this.def.curve;
    const as = cu && P.done ? 0 : this.assist;
    let thr = P.rotto ? 0 : I.thr;
    let brk = I.brk;
    P.gas = thr;
    P.freno = brk;

    if (P.down > 0) {
      P.down -= dt;
      P.v = Math.max(0, P.v - 9 * dt);
      P.s += P.v * dt;
      P.thr = 0;
      P.rpm = 1900;
      P.att = 0;

      if (c.marce) {
        Marce.riparti(P);
      }

      if (P.down <= 0 && !P.lost) {
        P.inv = 2;
      }

      this.put(P);
      return;
    }

    P.inv = Math.max(0, P.inv - dt);

    if (P.done || P.s > this.dist + 40) {
      thr = 0;
      brk = Math.max(brk, frenaArrivo(this, P, as));
    }

    // curve vere: con tutti gli aiuti si chiude il gas da solo, altrimenti si avvisa per tempo
    this.cv = 0;

    if (cu && !P.done && P.v > AIUTO_CURVE) {
      const L = limiteAlGas(this, c, as);
      const v = L(P.s);

      if (as === 0) {
        [thr, brk] = gasInCurva(v, P.v, thr, brk);
      }

      if (as === 0 ? P.v > v - 1.2 : P.v > Math.min(v, L(P.s + P.v * 0.3), L(P.s + P.v * 0.6))) {
        this.cv = 1;
      }
    }

    [thr, brk] = Scia.comandi(this, thr, brk);
    muoviComandi(P, thr, brk, dt);
    thr = P.thr;
    brk = P.brk;
    const mu = c.grip * 0.9 * this.met.grip;
    const su = P.pitch > 0.02;
    // peso del pilota: graduale, da tutto indietro (-1) a tutto avanti (+1)
    P.peso += clamp(clamp(I.peso || 0, -1, 1) - P.peso, -dt * 3.5, dt * 3.5);
    // dopo il traguardo cambia da solo
    const cambio = c.marce && as && !P.done ? { tipo: as, su: I.su, giu: I.giu, fri: I.fri } : null;
    guida(this, c, P, as, P.pow * (P.duro ?? 1), dt, cambio);

    if (P.esito) {
      this.fx.cambio = P.esito;
      P.esito = null;
    }

    if (P.v > this.lm.v && !P.done && !P.lost) {
      P.lost = 1;
      P.v = 0;
      this.foul = 1;
      this.why = 'Valori non validi';
      this.msg('Valori non validi!', 'bad');
    }

    if (P.bot) {
      this.fx.hit = 1;
      P.bot = 0;
    }

    P.mus = P.pitch > 0 ? 0 : clamp(-brk * 0.06 * Math.min(1, P.v / 4), -0.08, 0);

    if (this.capo && P.pitch > 0.7) {
      P.pitch = 0.7;
      P.wv = Math.min(0, P.wv);
    }

    if (P.pitch > 1.15) {
      if (!P.done) {
        P.lost = 1;
      }

      this.fall('Ribaltato!');
    }

    if (P.cal > 150 && !P.cotta) {
      P.cotta = 1;
      this.msg('Frizione cotta: slitta e perde presa', 'bad');
    }

    // traiettoria: la strada curva appena, senza aiuti va seguita a mano
    // sulle curve vere, oltre il limite la gomma non gira più di così: si allarga e girare il
    // manubrio non serve
    const k = T.curv(P.s);
    const fuo = cu && !P.done && P.v * P.v * Math.abs(k) > mu * G * 0.95;
    const st = fuo && I.steer * k > 0 ? 0 : I.steer;
    P.psi +=
      (st * (su ? 0.16 : 0.55 / (1 + P.v * 0.035) + (cu ? Math.abs(k) * P.v * 1.1 : 0)) -
        k * P.v * (as === 0 ? 0 : as === 1 ? 0.35 : 1)) *
      dt;

    {
      const ay = P.v * P.v * k;
      const lim = mu * G * 0.95;

      if (Math.abs(ay) > lim && !(cu && P.done)) {
        P.psi -= ((Math.sign(k) * (Math.abs(ay) - lim)) / P.v) * dt;
        P.slide = 0.12;
      } else {
        P.slide = 0;
      }
    }

    if (c.marce && !P.done && Marce.serpeggia(P, c, this.t, dt, as) > 0.1 && !P.balla) {
      P.balla = 1;
      this.msg('Instabile: tienilo dritto!', 'bad');
    }

    P.psi *= 1 - Math.min(1, dt * (fuo ? 0.3 : st ? 1.2 : as === 0 ? 4 : as === 1 ? 2.2 : 0.5));

    P.psi += Scia.aiuta(this, st, dt, as);
    P.psi = clamp(P.psi, -0.3, 0.3);

    if (this.assist === 0) {
      P.psi = Scia.lontanoDagliAltri(this, Scia.lontanoDalBordo(this, P.psi));
    }

    if (P.v > 3) {
      const laterale = P.v * Math.sin(P.psi);
      const ammessa = Scia.chiusura(this, P, laterale);

      if (ammessa !== laterale) {
        P.psi = Math.asin(ammessa / P.v);
      }
    }

    P.lean +=
      (clamp(st * (su ? 0.16 : 0.28) * Math.min(1, P.v / 9), -0.4, 0.4) - P.lean) *
      Math.min(1, dt * 7);
    P.st = su ? 0 : st * 0.05;
    const ps = P.s;
    P.s += P.v * Math.cos(P.psi) * dt;
    P.d += P.v * Math.sin(P.psi) * dt;

    // il bordo è uguale dalle due parti. Da soli quello a sinistra resta com'è sempre stato: si rimbalza
    // senza perdere niente, e i tempi di prima si possono confrontare
    if (Math.abs(P.d) > T.bor) {
      const lato = Math.sign(P.d);
      const duro = lato > 0 || !!this.R;
      P.d = lato * T.bor;

      if (duro && P.psi * lato * P.v > 3.2 && !this.capo) {
        this.fall('Caduta!');
      } else if (duro) {
        P.psi = -lato * Math.abs(P.psi) * 0.35;

        P.v *= 0.985;
        this.fx.hit = 1;
      } else {
        P.psi = Math.abs(P.psi) * 0.3;
      }

      P.linea = P.d;
    }

    // in scia arriva meno aria anche al motore
    const tt = 48 + (c.heat - 48) * (0.45 + 0.6 * thr) * (1 + SCIA.caldo * (P.scia || 0)) + 3;
    P.temp += ((tt - P.temp) * dt) / 16;
    sforzo(P, c, dt, this);

    if (P.rotto && !P.lost) {
      P.lost = 1;
      this.why = P.rotto === 'fri' ? 'Frizione bruciata' : 'Motore rotto';
    }

    if (this.capo && this.t < 0) {
      P.s = ps;
      P.v = 0;
    }

    if (this.t < 0 && P.s > 0.3 && !this.foul) {
      this.foul = 1;
      P.lost = 1;
      this.why = 'Partenza anticipata';
      this.msg('Partenza anticipata!', 'bad');
      Snd.beep(190, 0.7);
    }

    this.vm = Math.max(this.vm || 0, P.v * 3.6);
    this.start(P);
    this.put(P);

    if (!P.done) {
      this.mark(P, ps);
      MyChron.rileva(this);

      if (P.done && P.total < this.lm.t) {
        P.lost = 1;
        this.foul = 1;
        this.why = 'Valori non validi';
        this.msg('Valori non validi!', 'bad');
      }
    }
  }

  fall(t) {
    const P = this.P;

    if (P.crash(P.lean < 0 ? -1 : 1)) {
      if (!P.done) {
        P.lost = 1;
        this.why = this.why || t;
      }

      this.fx.crash = 1;
      P.pitch = 0;
      P.wv = 0;
      P.mus = 0;
      this.msg(t, 'bad');
    }
  }

  // Online i posti sulla strada sono uguali per tutti e il verde scatta insieme (Semaforo in
  // js/previsione.js), quindi reazione + tempo dice chi taglia prima il traguardo. Ognuno misura il
  // proprio sul suo dispositivo: il ritardo di rete non toglie nulla
  packet() {
    const pilota = this.P;
    const arrotonda = (x, scala) => Math.round(x * scala) / scala;
    const esito =
      pilota.done && !pilota.lost
        ? arrotonda(pilota.tot, 1e3)
        : pilota.lost || this.ended || this.gone
          ? -1
          : 0;

    const messaggio = {
      rr: this.rid,
      t: arrotonda(this.t, 1e3),
      s: arrotonda(pilota.s, 100),
      v: arrotonda(pilota.v, 100),
      d: arrotonda(pilota.d, 100),
      l: arrotonda(pilota.lean, 100),
      q: arrotonda(pilota.pitch + (pilota.mus || 0), 100),
      g: pilota.thr > 0.1 ? 1 : 0,
      gi: Math.round(pilota.rpm / 10) * 10,
      cp: arrotonda(pilota.peso, 10),
      dn: pilota.down > 0 ? 1 : 0,
      mo: Previsione.scrivi(this),
      ...Semaforo.scrivi(this),
      f: esito,
      hi: null,
      hk: null,
    };

    // una volta fermo resta fermo, anche se poi lo scooter rotola oltre il traguardo
    if (esito < 0 || this.ritirato) {
      this.ritirato = 1;
      messaggio.f = -1;
    } else if (esito > 0) {
      const risultato = {
        f: esito,
        rt: arrotonda(pilota.rt || 0, 1e3),
        et: arrotonda(pilota.total, 1e3),
        vf: arrotonda(pilota.vf, 10),
        sp: [150, 201, 402, 1000].map(distanza => arrotonda(pilota.split[distanza] || 0, 1e3)),
      };
      Object.assign(messaggio, Arrivo.manda(this.rid, risultato));
    }

    if (messaggio.f < 0) {
      messaggio.w = Math.max(0, MOTIVI_STOP.indexOf(this.why));
    }

    return messaggio;
  }

  feed(messaggio, rivale = this.R) {
    const numero = (campo, minimo, massimo) =>
      clamp(Number.isFinite(messaggio[campo]) ? messaggio[campo] : 0, minimo, massimo);

    if (messaggio.rr !== this.rid) {
      return;
    }

    rivale.ready = 1;
    Semaforo.leggi(this, rivale, messaggio);
    const capo = Capo.riconosciuto(rivale.peer);
    const limite = Guardia.limiteAvversario(messaggio, this.rid, this.def, this.dist, capo);
    rivale.vMassima = limite?.v || 0;

    if (limite) {
      rivale.c ||= Previsione.scooter(messaggio, this.def, capo);
    }

    const stato = {
      t: numero('t', -9, 900),
      s: numero('s', 0, 4500),
      v: numero('v', 0, limite?.v || 0),
      d: numero('d', -this.T.bor, this.T.bor),
      l: numero('l', -1, 1),
      q: numero('q', -0.2, 1.2),
      g: messaggio.g ? 1 : 0,
      gi: Number.isFinite(messaggio.gi) ? clamp(messaggio.gi, 0, 20000) : null,
      cp: numero('cp', -1, 1),
      dn: messaggio.dn ? 1 : 0,
      mo: Previsione.leggi(messaggio.mo),
    };

    const storia = rivale.L;

    if (!storia.length || stato.t > storia.at(-1).t) {
      storia.push(stato);

      if (storia.length > 60) {
        storia.shift();
      }
    }

    const esito = numero('f', -1, 900);

    if (
      esito < 0 ||
      (esito > 0 &&
        !Guardia.risultatoValido(
          messaggio,
          { rid: this.rid, st: this.def.id, ds: this.dist },
          Capo.riconosciuto(rivale.peer),
        ))
    ) {
      rivale.out = 1;
    } else if (esito > 0 && !rivale.done) {
      const parziali = Array.isArray(messaggio.sp) ? messaggio.sp : [];
      rivale.done = true;
      rivale.tot = esito;
      rivale.rt = numero('rt', 0, 20);
      rivale.total = numero('et', 0, 900);
      rivale.vf = numero('vf', 0, 400);
      [150, 201, 402, 1000].forEach((distanza, indice) => {
        if (parziali[indice] > 0 && parziali[indice] < 900) {
          rivale.split[distanza] = +parziali[indice];
        }
      });
    }
  }

  remote(dt, rivale) {
    const storia = rivale.L;

    if (rivale.gone) {
      rivale.sc.root.visible = false;
      return;
    }

    if (!storia.length) {
      return;
    }

    const ultimo = storia.at(-1);
    const adesso = this.t;
    let stato = ultimo;
    let stima;

    if (adesso < ultimo.t) {
      // il suo orologio è avanti: basta quello che ha già mandato
      let i = storia.length - 1;

      while (i > 0 && storia[i - 1].t > adesso) {
        i--;
      }

      const prima = storia[Math.max(0, i - 1)];
      const dopo = storia[i];
      const frazione = dopo.t > prima.t ? clamp((adesso - prima.t) / (dopo.t - prima.t), 0, 1) : 0;
      stato = dopo;
      stima = {
        ...dopo,
        s: lerp(prima.s, dopo.s, frazione),
        v: lerp(prima.v, dopo.v, frazione),
        d: lerp(prima.d, dopo.d, frazione),
      };
    } else if (rivale.c && ultimo.mo) {
      stima = Previsione.stima(rivale, this, ultimo, adesso);
    } else {
      stima = { ...ultimo, s: ultimo.s + ultimo.v * (adesso - ultimo.t) };
    }

    const morbido = Math.min(1, dt * 9);
    rivale.v += (stima.v - rivale.v) * Math.min(1, dt * 14);
    Previsione.avvicina(rivale, stima, dt);

    // di lato non salta mai: dopo un vuoto di rete ci torna in fretta, ma si vede arrivare
    rivale.d += clamp((stima.d - rivale.d) * morbido, -dt * 8, dt * 8);
    rivale.lean += (stato.l - rivale.lean) * morbido;
    rivale.psi = (rivale.psi || 0) + ((stima.psi ?? 0) - (rivale.psi || 0)) * morbido;
    rivale.pitch += (stima.q - rivale.pitch) * morbido;
    rivale.thr = stima.g;
    rivale.peso = (rivale.peso || 0) + (stato.cp - (rivale.peso || 0)) * morbido;
    rivale.tuck +=
      ((stima.tuck ?? (stima.g && rivale.v > 12 ? 1 : 0)) - rivale.tuck) * Math.min(1, dt * 4);

    if (stato.dn && !(rivale.down > 0) && !rivale.fell) {
      rivale.fell = 1;
      rivale.crash(1);
    }

    if (rivale.down > 0) {
      rivale.down = stato.dn ? Math.max(0.05, rivale.down - dt) : 0;
    }

    if (stima.gi != null) {
      rivale.rpm += (stima.gi - rivale.rpm) * Math.min(1, dt * 16);
    } else {
      rivale.rpm = cilindrataMaxi(rivale.cc)
        ? adesso < 0.1
          ? stato.g
            ? 4200
            : 1500
          : clamp(5400 + rivale.v * 45, 1800, 9200) * (stato.g ? 1 : 0.6)
        : adesso < 0.1
          ? stato.g
            ? 7200
            : 1900
          : clamp(8200 + rivale.v * 110, 2500, 13800) * (stato.g ? 1 : 0.6);
    }

    this.put(rivale);
  }

  rival(dt, rivale) {
    if (rivale.remote) {
      return this.remote(dt, rivale);
    }

    const pilota = this.P;

    if (rivale.rap == null) {
      rivale.va = rivale.va || { p: 1, g: 1 };
      inizio(rivale.c, rivale);
      rivale.rpm = 1900;
      rivale.bo = 0;
    }

    const spazioPrima = rivale.s;
    const partito = this.t >= rivale.react;

    if (rivale.s > this.dist + 30) {
      rivale.thr = 0;
    } else {
      rivale.thr = partito ? 1 : this.t > -1.2 ? 1 : 0.35 + 0.3 * Math.sin(this.t * 9);
      rivale.thr = Scia.gasRivale(this, rivale, rivale.thr);
    }

    const velocitaPrima = rivale.v;
    this.corri(rivale, dt, !partito);

    if (rivale.s > this.dist + 30) {
      rivale.v = Math.max(0, rivale.v - (this.def.frena ? 7 : 3.4) * dt);
    }

    // davanti al proprietario non arriva nessuno: si chiude il distacco poco a poco
    if (this.capo && !pilota.done) {
      const eccesso =
        rivale.s - pilota.s - lerp(3, -rivale.margine, clamp(pilota.s / (this.dist * 0.75), 0, 1));

      if (eccesso > -4) {
        rivale.v = Math.max(
          0,
          Math.min(rivale.v, Math.max(pilota.v - eccesso * 0.6, velocitaPrima - 7 * dt)),
        );
      }
    }

    rivale.s += rivale.v * dt;

    if (this.capo && !pilota.done && rivale.s > this.dist - rivale.margine * 0.7) {
      rivale.s = this.dist - rivale.margine * 0.7;
      rivale.v = Math.min(rivale.v, pilota.v);
    }

    rivale.tuck +=
      ((rivale.thr && rivale.v > 12 && rivale.pitch <= 0 ? 1 : 0) - rivale.tuck) *
      Math.min(1, dt * 4);
    Scia.guidaRivale(this, rivale, dt);
    this.start(rivale);
    this.put(rivale);

    if (!rivale.done) {
      this.mark(rivale, spazioPrima);
    }
  }

  corri(b, dt, fermo = false) {
    let thr = b.thr;
    const L = this.def.curve && (b.lcu ||= limiteInCurva(this.T, b.c, this.met, b.va.g));
    const vl = L ? L(b.s) : 1e9;

    if (b.v > vl - 0.3) {
      b.thr = thr = 0;
    }

    suStrada(
      b.c,
      b,
      {
        thr,
        fermo,
        aiuto: 0,
        peso: b.c.avanti || 0,
        lim: b.lim,
        pow: b.k * b.va.p * this.met.dens,
        pausa: b.pausa,
      },
      this.met,
      this.T.grade(b.s),
      b.v > 1 ? this.met.w : 0,
      dt,
      b.va.g,
    );

    if (b.v > vl) {
      b.v = Math.max(vl, b.v - 8 * dt);
    }
  }

  tick(dt) {
    this.step = dt;

    if (this.net && (this.wb = Semaforo.manca(this)) && (this.w0 = (this.w0 || 0) + dt) < 20) {
      this.wt = 1;
      return;
    }

    this.wt = 0;

    if (this.net) {
      Semaforo.allinea(this);
    }

    // online strada e distanza non si vedono prima: si dicono al semaforo
    if (this.net && !this.presentata) {
      this.presentata = 1;
      this.msg(`${this.dist} m. ${descriviVento(this.met)}`);
    }

    const tempoPrima = this.t;
    this.t += dt;

    for (let i = 0; i < 3; i++) {
      if (tempoPrima < -1.5 + i * 0.5 && this.t >= -1.5 + i * 0.5 && !this.foul) {
        Snd.beep(520, 0.12);
      }
    }

    if (tempoPrima < 0 && this.t >= 0 && !this.foul) {
      Snd.beep(1040, 0.45);
    }

    Scia.aggiorna(this, dt);
    this.player(dt, this.test ? this.auto() : this.tieniGas(Input.read()));

    // da qui la gara è partita davvero: si paga la puntata
    if (this.alVia && (this.t >= 0 || this.foul)) {
      const alVia = this.alVia;
      this.alVia = null;
      alVia();
    }

    this.controllaFermo(dt);

    for (const rivale of this.riv) {
      this.rival(dt, rivale);
    }

    Scia.contatti(this);

    if (this.fx.crash) {
      Snd.thud(1.3);
    } else if (this.fx.hit && !(this.hT > this.t)) {
      Snd.thud(0.4);
      this.hT = this.t + 0.4;
    }

    if (this.fx.cambio) {
      Snd.cambio(this.fx.cambio);
      HUD.cambiata(this.fx.cambio);
    }

    this.regia?.passo(dt);
    this.fx = {};
    const pilota = this.P;
    const rivalePrincipale = this.R;
    const atteso = this.t > this.tmax ? null : this.manca()[0];
    const esitoNoto = !atteso;

    // i risultati online si svelano un attimo dopo l'arrivo
    if (
      pilota.done &&
      !pilota.said &&
      !pilota.lost &&
      !esitoNoto &&
      !pilota.att &&
      this.t - pilota.t0 - pilota.total > 0.8
    ) {
      pilota.att = 1;
      this.msg('Traguardo! Aspetto ' + atteso.info.name, 'good');
    }

    if (pilota.done && !pilota.said && esitoNoto) {
      pilota.said = 1;
      const davanti = this.davanti();
      const vittoria = !pilota.lost && !davanti.length;
      this.msg(
        pilota.lost
          ? this.why
          : rivalePrincipale
            ? vittoria
              ? 'Hai vinto!'
              : this.a3
                ? davanti.length + 1 + '° posto, vince ' + davanti[0].info.name
                : 'Battuto da ' + davanti[0].info.name
            : 'Traguardo!',
        vittoria ? 'good' : 'bad',
      );
    }

    if (
      !this.endT &&
      (pilota.done ||
        (pilota.lost &&
          (pilota.down > 0 || this.foul || pilota.done || pilota.rotto) &&
          this.t > 2) ||
        this.fermo > ATTESA_FERMO ||
        (pilota.s < 1 && this.t > 70) ||
        this.t > this.tmax + 10)
    ) {
      this.endT = this.t + (pilota.done ? (this.regia?.c && !this.net ? 3.8 : 2.4) : 2.6);
    }

    if (this.endT && this.t > this.endT && !this.ended) {
      this.ended = true;
      document.body.classList.remove('cine', 'arrivo');
      this.finish();
    }
  }

  // Chi non dà gas dopo il verde aspettava più di un minuto senza sapere perché
  controllaFermo(dt) {
    const pilota = this.P;

    if (this.net || this.endT || this.t < 0 || pilota.done || pilota.lost || pilota.down > 0) {
      return;
    }

    this.fermo = pilota.v < 0.3 ? (this.fermo || 0) + dt : 0;

    if (this.fermo > ATTESA_FERMO) {
      pilota.lost = 1;
      this.why = 'Rimasto fermo';
      this.msg('Rimasto fermo!', 'bad');
    }
  }

  // rivali online di cui non si sa ancora l'esito; rivali arrivati davanti a me, dal più veloce
  manca() {
    return this.riv.filter(rivale => rivale.remote && !rivale.done && !rivale.out && !rivale.gone);
  }

  davanti() {
    const pilota = this.P;
    return this.riv
      .filter(
        rivale =>
          rivale.done &&
          !(rivale.remote && rivale.capo !== this.capo ? this.capo : pilota.tot < rivale.tot),
      )
      .sort(
        (primo, secondo) =>
          (secondo.capo ? 1 : 0) - (primo.capo ? 1 : 0) || primo.tot - secondo.tot,
      );
  }

  auto() {
    const t = this.t;
    const P = this.P;
    return {
      steer: clamp(
        (this.mio - P.d) * 0.4 -
          P.psi * 6 +
          (this.def.curve
            ? (this.T.curv(P.s) *
                P.v *
                (P.done || !this.assist ? 0 : this.assist === 1 ? 0.35 : 1)) /
              (0.55 / (1 + P.v * 0.035) + Math.abs(this.T.curv(P.s)) * P.v * 1.1)
            : this.T.curv(P.s) * P.v * 2),
        -1,
        1,
      ),
      peso: this.pw || 0,
      thr: clamp(
        1 - (P.pitch - 0.1) * (this.assist ? 4 : 0) - Math.max(0, P.wv) * (this.assist ? 1.2 : 0),
        0,
        1,
      ),
      brk: t < 0.2 && !P.done ? 1 : 0,
    };
  }

  // consumo dei pezzi: una volta sola, anche se si abbandona a metà
  consuma() {
    if (this.consumato || !this.riv.length) {
      return;
    }

    this.consumato = 1;
    Usura.consuma(salvataggio.mount, Math.min(this.P.s, this.dist), this.P.usa);
    salva();
  }

  // tempo, record e punta: una volta sola, anche se si esce o parte il turno dopo prima dei
  // risultati
  segna() {
    if (this.sg) {
      return this.rec;
    }

    this.sg = 1;
    const pilota = this.P;

    if (
      this.protetto ||
      this.why === 'Valori non validi' ||
      (pilota.done && pilota.total < this.lm.t)
    ) {
      return (this.rec = false);
    }

    // il TMAX fuori regolamento non fa record, né qui né nella classifica di tutti
    if (this.c.fuori) {
      this.fuoriRegola = pilota.done && !pilota.lost;
      return (this.rec = false);
    }

    let nuovoRecord = false;

    if (
      pilota.done &&
      !pilota.lost &&
      !this.lenta() &&
      (!this.record || pilota.total < this.record)
    ) {
      salvataggio.drag = { ...salvataggio.drag, [this.key]: pilota.total };
      nuovoRecord = true;
    }

    if (
      pilota.done &&
      !pilota.lost &&
      this.traccia?.length === MyChron.PUNTI &&
      (nuovoRecord || !salvataggio.tracce?.[this.key])
    ) {
      this.traccia[MyChron.PUNTI - 1] = +pilota.total.toFixed(3);
      salvataggio.tracce = { ...salvataggio.tracce, [this.key]: this.traccia };
    }

    if (pilota.done && !pilota.lost && this.lenta()) {
      this.rallentata = 1;
    } else if (pilota.done && !pilota.lost && pilota.total > 0) {
      this.posto = registraTempo(this.def.id, this.dist, {
        t: +pilota.total.toFixed(3),
        cc: voce(),
        m: salvataggio.mount.m,
        n: salvataggio.garage[salvataggio.sc].n || '',
        cv: +picco(this.c).toFixed(1),
        v: Math.round(pilota.vf || 0),
        d: Date.now(),
        ...(Scia.aiutato(pilota) ? { sc: 1 } : {}),
      });
    }

    if ((this.vm || 0) > (salvataggio.punta?.v || 0)) {
      salvataggio.punta = {
        v: +this.vm.toFixed(1),
        n: nomeScooter(salvataggio.garage[salvataggio.sc]),
        st: this.def.breve,
      };
    }

    salva();
    Classifica.aggiornaMia();
    return (this.rec = nuovoRecord);
  }

  finish() {
    const pilota = this.P;
    const nuovoRecord = this.segna();
    this.consuma();

    for (const rivale of this.riv) {
      if (!rivale.done && !rivale.remote) {
        let secondi = this.t;
        rivale.scia = 0;

        while (rivale.s < this.dist && secondi < 900) {
          rivale.thr = 1; // le curve glielo tolgono
          this.corri(rivale, 0.01);
          rivale.s += rivale.v * 0.01;
          secondi += 0.01;
        }

        rivale.total = secondi - (rivale.t0 ?? secondi);
        rivale.vf = rivale.v * 3.6;
        rivale.tot = rivale.total + (rivale.rt || rivale.react);
      }
    }

    const migliore = this.riv
      .slice()
      .sort((primo, secondo) => (primo.tot || 1e9) - (secondo.tot || 1e9))[0];
    const rivali = this.riv;
    const arrivato = !pilota.lost && pilota.done;

    const posizione = arrivato
      ? 1 +
        rivali.filter(rivale => (!rivale.remote || rivale.done) && rivale.tot <= pilota.tot).length
      : rivali.length + 1;

    this.onEnd({
      vittoria: arrivato && posizione === 1,
      posizione,
      rivali,
      motivo: pilota.lost ? this.why : '',
      giocatore: pilota,
      rivale: migliore,
      record: nuovoRecord,
      rt: pilota.rt,
      et: pilota.done && !pilota.lost ? pilota.total : 0,
      vf: pilota.vf,
      split: pilota.split,
    });
  }

  rank() {
    return this.bikes;
  }

  // Sotto le 10 immagini al secondo il gioco va al rallentatore: più tempo per guidare con lo stesso
  // cronometro. Un singolo scatto non conta
  misura() {
    const ora = performance.now();
    const passati = (ora - (this.ultimaImmagine || ora)) / 1000;
    this.ultimaImmagine = ora;
    const pilota = this.P;

    if (!this.paused && pilota.t0 != null && !pilota.done) {
      const persi = Math.max(0, passati - 0.1);
      this.scatto = Math.max(this.scatto || 0, persi);
      this.persi = (this.persi || 0) + persi;
    }
  }

  lenta() {
    return (this.persi || 0) - (this.scatto || 0) > (this.P.total || 0) * 0.15;
  }

  frame(dt) {
    const reg = this.regia;
    this.misura();

    if (!this.paused && !reg?.intro(dt)) {
      this.ac = (this.ac || 0) + Math.min(dt, 0.1);

      while (this.ac > 1 / 120) {
        this.tick(1 / 120);
        this.ac -= 1 / 120;
      }
    }

    const P = this.P;
    const T = this.T;
    const c = GFX.cam;
    this.light();

    for (const b of this.bikes) {
      const l = b.lean;

      if (!(b.down > 0)) {
        b.lean += Math.atan((b.v * b.v * T.curv(b.s)) / G) * 0.95;
      }

      b.sync(this.paused ? 0 : dt);
      b.lean = l;
      const r = b.sc.root;
      r.position.y = b.y;
      r.rotation.z = Math.atan(T.grade(b.s));
    }

    c.clearViewOffset();

    if (innerWidth < innerHeight) {
      c.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.13, innerWidth, innerHeight);
    }

    const gr = T.grade(P.s);
    const h = P.h;
    const cs = Math.cos(h);
    const sn = Math.sin(h);

    let colMyChron = false;

    if (!reg?.camera(c, dt, this.paused)) {
      let fov = 58 + Math.min(24, P.v * 0.6);
      c.up.set(0, 1, 0);

      if (this.cm === 1 && P.down <= 0 && P.sc.mychron) {
        if (P.sc.rider) {
          P.sc.rider.visible = false;
        }

        colMyChron = true;
        this.fov = fov = MyChron.visuale(c, P, gr, h);
      } else if (this.cm === 1 && P.down <= 0) {
        if (P.sc.rider) {
          P.sc.rider.visible = false;
        }

        c.position.set(
          P.x - cs * 0.36,
          P.y + 1.43 - P.tuck * 0.05 + P.pitch * 0.4,
          P.z - sn * 0.36,
        );
        c.lookAt(P.x + cs * 10, P.y + gr * 10 - 0.35 + P.pitch * 5, P.z + sn * 10);
        fov += 10;
      } else {
        if (P.sc.rider) {
          P.sc.rider.visible = true;
        }

        this.camH += angD(P.h, this.camH) * Math.min(1, dt * 6);
        const largo = this.R && innerWidth < innerHeight ? 2.6 : 0;
        const v = largo * this.versoRivali(dt);
        const D = (this.cm === 2 ? 6.4 : 3.9) + largo * 1.35;
        const H = (this.cm === 2 ? 2.5 : 1.7) + largo * 0.35;
        const a = this.camH;
        const X = P.x + Math.sin(a) * v;
        const Z = P.z - Math.cos(a) * v;
        c.position.set(X - Math.cos(a) * D, P.y - gr * D + H, Z - Math.sin(a) * D);
        c.lookAt(X + Math.cos(a) * 4, P.y + gr * 4 + 0.95, Z + Math.sin(a) * 4);
      }

      if (innerWidth < innerHeight && !colMyChron) {
        fov += 14;
      }

      this.fov = this.fov ? this.fov + (fov - this.fov) * Math.min(1, dt * 4) : fov;
    }

    // con lo strumento montato il cruscotto disegnato gli lascia posto
    document.body.classList.toggle('mychron', colMyChron);
    c.fov = this.fov;
    const f0 = c.far;
    c.far = 2600;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    const p = c.position;
    const F = this.farK;
    this.dome.position.copy(p);
    this.farM.position.set(p.x * (1 - F), p.y * (1 - F), p.z * (1 - F));

    if (this.omb) {
      for (const b of this.bikes) {
        b.cont.agg();
        b.fari?.agg();
      }

      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q, this.omb.tutti, c.position);
      }

      this.omb.prima(P, this.riv);
    } else {
      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q, false, c.position);
      }

      this.sun.position.set(P.x + this.sunV.x * 90, P.y + this.sunV.y * 90, P.z + this.sunV.z * 90);
      this.sun.target.position.set(P.x + cs * 9, P.y, P.z + sn * 9);
    }

    GFX.disegna(
      this.scene,
      c,
      this.eff,
      this.eff && {
        v: reg?.c ? 0 : P.v * 3.6,
        fuga: _fu.set(P.x + cs * 240, P.y + gr * 240 + 1, P.z + sn * 240),
        raggio: colMyChron ? 0.17 : undefined,
        io: colMyChron ? MyChron.v3 : _io.set(P.x, P.y + 0.85, P.z),
      },
    );

    if (this.omb) {
      this.omb.dopo();
    }

    c.far = f0;

    if (this.paused || this.ended) {
      Snd.silence();
    } else {
      Snd.frame(P, this.bikes, c);
    }

    this.hud();
  }

  // Da che parte sono gli altri: 1 a sinistra, -1 a destra, 0 davanti o da tutti e due i lati
  versoRivali(dt) {
    const altri = this.riv.filter(b => !b.gone);

    if (!altri.length) {
      return 1;
    }

    const media = altri.reduce((somma, b) => somma + b.d, 0) / altri.length;
    const verso = clamp((this.P.d - media) / Math.min(2, this.cor), -1, 1);
    this.verso = lerp(this.verso ?? verso, verso, Math.min(1, dt * 1.6));
    return this.verso;
  }

  hud() {
    if (((this.n = (this.n || 0) + 1), this.n % 3)) {
      return;
    }

    const pilota = this.P;
    const rivale = this.R;
    const elemento = HUD.el;

    const scrivi = (i, testo) => {
      const nodo = elemento(i);

      if (nodo.textContent !== testo) {
        nodo.textContent = testo;
      }
    };

    if (pilota.sc.mychron) {
      MyChron.gara(this);
    }

    scrivi('spd', String(Math.round(pilota.v * 3.6)));
    HUD.scia(pilota);
    scrivi('rpmn', (Math.round(pilota.rpm / 100) / 10).toFixed(1).replace('.', ','));
    const ledAccesi = clamp((pilota.rpm / 1000 - HUD.zero(this.c)) / 9, 0, 1) * 28;

    if (this.c.marce) {
      HUD.marcia(this);
    }

    HUD.leds.forEach((led, i) => led.classList.toggle('on', i < ledAccesi));
    scrivi(
      'tmp',
      Math.round(pilota.temp) +
        ' °C' +
        (this.c.tur ? ' · ' + (pilota.bo || 0).toFixed(1).replace('.', ',') + ' bar' : ''),
    );
    const pendenza = this.T.grade(pilota.s) * 100;
    scrivi('posn', Math.max(0, Math.ceil(this.dist - pilota.s)) + ' m');
    scrivi('posd', '');
    scrivi(
      'lapn',
      'Pendenza ' + (pendenza > 0 ? '+' : '') + pendenza.toFixed(1).replace('.', ',') + '%',
    );
    scrivi(
      'cur',
      pilota.done
        ? fmt(pilota.total)
        : pilota.t0 != null && this.t > pilota.t0
          ? fmt(this.t - pilota.t0).slice(0, -1)
          : '0,00',
    );
    scrivi('lst', pilota.split[150] ? fmt(pilota.split[150]) : '–');
    scrivi('bst', fmt(salvataggio.drag?.[this.key]));
    // negli ultimi metri tempi e distacchi sfumano: si deve vedere solo il traguardo
    document.body.classList.toggle(
      'finale',
      !pilota.done && this.dist - pilota.s < Math.max(60, pilota.v * 2.5),
    );
    HUD.el('warn').classList.toggle(
      'riga',
      !!this.spiega && this.t < -1.6 && (!!this.regia?.c || this.t < this.spiega),
    );
    scrivi(
      'warn',
      this.wt
        ? 'Aspetto ' + (this.wb || rivale).info.name + '…'
        : this.foul
          ? ''
          : this.t < -1.6
            ? this.spiega && (this.regia?.c || this.t < this.spiega)
              ? 'Corsia libera: stai in scia, poi esci e passa'
              : this.c.marce && this.assist === 2
                ? HUD.invitoFrizione(pilota)
                : invitoPartenza()
            : this.t < 0 && !this.foul
              ? pilota.folle && this.assist === 2
                ? HUD.invitoFrizione(pilota)
                : 'Aspetta il verde…'
              : pilota.pitch > (this.assist === 2 ? 0.28 : 0.3)
                ? pilota.pitch > equilibrio(this.c, pilota.peso) - 0.09
                  ? 'Frena o ti ribalti!'
                  : 'Si impenna: tocca il freno!'
                : this.cv
                  ? this.assist === 0
                    ? 'Curva: rallento'
                    : 'Curva: tocca il freno!'
                  : this.fermo > 1.5
                    ? `Dai gas: tieni ${tasti().gas}!`
                    : '',
    );

    const distacchi = rivale
      ? `` +
        this.riv
          .filter(rivale => !rivale.gone || !this.a3)
          .sort((primo, secondo) => secondo.s - primo.s)
          .map(
            rivale =>
              `<li><span>${esc(rivale.info.name.split(' ').pop())}</span><em>` +
              (metri =>
                (metri >= 0 ? '+' : '−') + Math.abs(metri).toFixed(1).replace('.', ',') + ' m')(
                rivale.s - pilota.s,
              ) +
              `</em></li>`,
          )
          .join('') +
        (pilota.rt != null
          ? `<li class="me"><span>Reazione</span><em>` +
            `${pilota.rt.toFixed(3).replace('.', ',')}</em></li>`
          : '')
      : '';

    if (distacchi !== HUD.lh) {
      elemento('rank').innerHTML = distacchi;
      HUD.lh = distacchi;
    }

    // barra dell'impennata: angolo, zona di equilibrio e oltre
    {
      const barra = elemento('imp');
      const impennata = pilota.pitch > 0.03 && !(pilota.down > 0);

      if (impennata !== this.im) {
        this.im = impennata;
        barra.classList.toggle('on', impennata);
      }

      if (impennata) {
        const percento = x => clamp(((x * 57.3) / 60) * 100, 0, 100);
        const puntoEquilibrio = equilibrio(this.c, pilota.peso);
        barra.style.setProperty('--a', percento(puntoEquilibrio - 0.14) + '%');
        barra.style.setProperty('--b', percento(puntoEquilibrio + 0.02) + '%');
        barra.style.setProperty('--p', percento(pilota.pitch) + '%');
        scrivi('impg', Math.round(pilota.pitch * 57.3) + '°');
      }
    }

    // profilo altimetrico al posto della mappa: fermo su una tela a parte, qui si muovono solo i
    // puntini
    if (this.n % 6) {
      return;
    }

    const ctx = elemento('map').getContext('2d');
    const pianta = this.def.curve && (this.pn ||= this.piantaHUD());
    const ascissa = pianta
      ? spazio => pianta(spazio)[0]
      : spazio => 14 + (spazio / this.dist) * 272;
    const profilo = this.prf || (this.prf = UI.profilo(this.T, this.dist));
    const base = profilo.lo;
    const altezza = profilo.top;
    const ordinata = pianta
      ? spazio => pianta(spazio)[1]
      : spazio => 176 - ((this.T.Y(spazio) - base) / altezza) * 120;

    if (!this.prc) {
      const sfondo = (this.prc = document.createElement('canvas'));
      sfondo.width = 300;
      sfondo.height = 200;
      const pennello = sfondo.getContext('2d');
      pennello.beginPath();
      pennello.moveTo(ascissa(0), 196);

      for (let spazio = 0; spazio <= this.dist; spazio += this.dist / 40) {
        pennello.lineTo(ascissa(spazio), ordinata(spazio));
      }

      pennello.lineTo(ascissa(this.dist), 196);
      pennello.closePath();

      if (pianta) {
        pennello.beginPath();
        pennello.roundRect?.(0, pianta.alto, 300, 200 - pianta.alto * 2, 12);
      }

      pennello.fillStyle = 'rgba(18,18,18,.6)';
      pennello.fill();
      pennello.beginPath();

      const tratti = Math.max(40, Math.round(this.dist / 15));

      for (let i = 0; i <= tratti; i++) {
        const spazio = (i / tratti) * this.dist;
        pennello.lineTo(ascissa(spazio), ordinata(spazio));
      }

      pennello.strokeStyle = '#fff';
      pennello.lineWidth = pianta ? pianta.riga : 5;
      pennello.stroke();
    }

    ctx.clearRect(0, 0, 300, 200);
    ctx.drawImage(this.prc, 0, 0);

    for (const scooter of this.bikes.slice().reverse()) {
      const spazio = clamp(scooter.s, 0, this.dist);
      ctx.beginPath();
      ctx.arc(ascissa(spazio), ordinata(spazio), scooter === pilota ? 9 : 7, 0, 7);
      ctx.fillStyle = scooter === pilota ? '#b9e51e' : '#ff3b12';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#111';
      ctx.stroke();
    }
  }

  // strada vista dall'alto, rimpicciolita finché sta nella mappa anche con i tornanti
  piantaHUD() {
    const pianta = this.T.pianta(this.dist);
    const [X, Y] = [[], []];

    for (let s = 0; s <= this.dist; s += 5) {
      const [x, y] = pianta(s);
      X.push(x);
      Y.push(y);
    }

    const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
    const k = Math.min(272 / (x1 - x0), 164 / Math.max(1, y1 - y0));
    const tornanti = this.T.torna;
    const [cx, cy] = tornanti ? [(x0 + x1) / 2, (y0 + y1) / 2] : [pianta.n / 2, 0];
    return Object.assign(
      s => {
        const [x, y] = pianta(s);
        return [150 + (x - cx) * k, 100 - (y - cy) * k];
      },
      { alto: tornanti ? 0 : 40, riga: tornanti ? 5 : 8 },
    );
  }

  dispose() {
    this.regia?.dispose();
    HUD.el('imp').classList.remove('on');
    document.body.classList.remove('marce', 'marce-mano');

    if (this.P.done && !this.P.lost) {
      this.segna();
    }

    this.consuma();

    if (this.net && !this.ended) {
      this.gone = 1;
      this.why = this.why || 'Ritirato';
      Net.invia(this, 1e12);
    }

    document.body.classList.remove('drag', 'finale', 'mychron');
    this.dt.forEach((e, i) => (e.textContent = this.dtx[i]));
    HUD.lh = null;
    Track.prototype.dispose.call({ group: this.g });

    for (const b of this.bikes) {
      b.fari?.dispose();
      b.cont?.dispose();
      b.sc.dispose();
    }

    this.eff?.dispose();

    if (this.omb) {
      this.omb.dispose();
      this.cieloT.dispose();
      this.envT.dispose();
    }

    GFX.r.toneMappingExposure = 1.06;
    GFX.cam.up.set(0, 1, 0);

    for (const m of Object.values(mats())) {
      m.envMapIntensity = 1;
    }

    Snd.silence();
    HUD.stop();

    if (this.sun?.shadow.map) {
      this.sun.shadow.map.dispose();
    }
  }
}

// --- menu e tabellone
Object.assign(UI, {
  chiaveRecord(percorso, distanza) {
    const { m } = salvataggio.mount;
    return (
      (percorso.id === 'drag' ? '' : percorso.id + '_') +
      distanza +
      '_' +
      voce() +
      (conMarce(m) ? '_' + m : '')
    );
  },

  profilo(tracciato, distanza) {
    let minimo = 1e9;
    let massimo = -1e9;

    for (let spazio = 0; spazio <= distanza; spazio += 10) {
      const altezza = tracciato.Y(spazio);
      minimo = Math.min(minimo, altezza);
      massimo = Math.max(massimo, altezza);
    }

    return { lo: minimo, hi: massimo, top: Math.max(8, massimo - minimo) };
  },

  scelteGara: { strada: 'drag', distanza: 605, modo: 'soldi', turno: 0, puntata: 50 },
  NOMI_TURNI: ['Quarti di finale', 'Semifinale', 'Finale'],
  PREMI_TABELLONE: [200, 350, 700],

  // scelta della strada e della distanza, uguale da soli e online
  strade(online) {
    const scelteGara = this.scelteGara;
    const percorso = strada(scelteGara.strada);
    return (
      `<h3>Strada</h3><div class="sfide">` +
      RETTI.map(voce => {
        const pendenzaMedia = pendenza(voce, voce.dist.at(-1)) * 100;
        return (
          `<button data-a="dst" data-v="${voce.id}" aria-pressed="${voce === percorso}"><b>${voce.name}</b><em>` +
          String(voce.dist.at(-1)).replace(/(\d)(\d{3})$/, '$1.$2') +
          ` m</em><small>${voce.place}. ${voce.alt} m di quota, ` +
          (Math.abs(pendenzaMedia) < 0.15
            ? 'in piano'
            : (pendenzaMedia > 0 ? 'in salita' : 'in discesa') +
              ' al ' +
              Math.abs(pendenzaMedia).toFixed(1).replace('.', ',') +
              '%') +
          `</small></button>`
        );
      }).join('') +
      `</div>` +
      (online
        ? ''
        : `<p>${percorso.d}</p>${this.disegnaProfilo(percorso)}<h3>Condizioni della strada</h3><p>${meteo(meteoDi(percorso))}</p>` +
          `<p class="fine">Sono sempre le stesse, in ogni gara e per tutti.</p>`) +
      `\n    ` +
      `<h3>Distanza</h3>` +
      scelte(
        'ddist',
        percorso.dist.map(metri => [metri, distN(metri)]),
        distPer(percorso, scelteGara.distanza),
      )
    );
  },

  drag() {
    const scelteGara = this.scelteGara;
    const percorso = strada(scelteGara.strada);
    const distanza = distPer(percorso, scelteGara.distanza);
    const livello = scelteGara.livello || salvataggio.diff;
    const record = salvataggio.drag?.[this.chiaveRecord(percorso, distanza)];
    return (
      `<section class="panel">` +
      intestazione('Drag race', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller">${this.strade()}<h3>Formula</h3>` +
      scelte(
        'dmode',
        [
          ['soldi', 'Sfida a soldi'],
          ['tab', 'Tabellone a 8'],
          ['duello', 'Duello'],
          ['tre', 'Gara a tre'],
          ['solo', 'Contro il tempo'],
        ],
        scelteGara.modo,
      ) +
      `${scelteGara.modo === 'soldi' ? this.sfide() : ''}` +
      (scelteGara.modo === 'solo' || scelteGara.modo === 'soldi'
        ? ''
        : `<h3>Avversari, classe ${voce()} cc</h3>` +
          scelte(
            'ddiff',
            Object.entries(DIFF).map(([id, voce]) => [id, voce.name]),
            livello,
          )) +
      `\n    ` +
      `<p class="fine">${invitoPartenza()}. Più tieni il gas, più i giri salgono. Se ` +
      `ti muovi prima, partenza anticipata. Dopo il verde la strada è tutta libera: dietro a ` +
      `un altro scooter trovi meno aria e vai più forte, poi esci di lato e lo superi. Se lo ` +
      `tocchi rallenti, e se arrivi molto più veloce cadi. ` +
      [
        'Con gli aiuti pieni lo scooter tiene la linea da solo, si allinea alla scia e, se si ' +
          'impenna, il pilota chiude quanto basta.',
        'Con gli aiuti medi correggi tu la direzione. Se si impenna non ti ribalti, ma col ' +
          'gas spalancato resta su e perdi tempo.',
        'Senza aiuti fai tutto tu: se si impenna, modula il gas o ti ribalti.',
      ][salvataggio.opt.assist] +
      `</p><p>Record ${voce()} cc su ${distanza} m: <b>` +
      `${record ? fmt(record) + ' s' : 'da stabilire'}</b>` +
      (salvataggio.punta
        ? `. Punta più alta: <b>${salvataggio.punta.v.toFixed(1).replace('.', ',')} km/h</b> ` +
          `con ${esc(salvataggio.punta.n)}, ${esc(salvataggio.punta.st)}`
        : '') +
      `</p>\n    ${this.avvisoRotture(percorso)}` +
      `<div class="row">` +
      pulsante('setupfor', 'Regola lo scooter', '', percorso.id) +
      `${pulsante('tapri', 'Migliori tempi', '', percorso.id)}</div>` +
      `<p class="fine">Strade chiuse al traffico, e solo nel ` +
      `gioco. ${percorso.f || ''}</p></div>${this.barraVia(percorso, distanza)}</section>`
    );
  },

  // il pulsante per correre resta sempre in vista, sotto le scelte
  barraVia(percorso, distanza) {
    const { modo } = this.scelteGara;
    const offerta = modo === 'soldi' && !this.puntataValida();
    const contro =
      modo === 'soldi' ? `, contro ${SFIDANTI[offerta ? 0 : this.indiceSfidante()].name}` : '';
    const testo =
      modo === 'soldi'
        ? offerta
          ? 'Corri gratis'
          : 'Corri e punta ' + euro(this.puntataValida())
        : modo === 'tab'
          ? 'Entra nel tabellone'
          : 'Corri';
    return (
      `<div class="row foot via"><p>${percorso.breve}, ${distanza} m${contro}</p>` +
      `${pulsante('dgo', testo, 'main')}</div>`
    );
  },

  // prima della gara si dice se i cavalli sono troppi per i pezzi montati
  avvisoRotture(percorso) {
    const { mount } = salvataggio;
    const c = calc(Usura.monta(mount), regolazioniDi(percorso.id), percorso);
    const rotture = [...rischiFrizione(c), ...(c.marce ? Marce.rischi(c, percorso) : [])];
    return rotture.length
      ? `<ul class="avviso">${rotture.map(r => `<li>${r}</li>`).join('')}</ul>`
      : '';
  },

  // --- migliori tempi, strada per strada
  filtroTempi: { st: 'drag', cc: 0, m: '' },

  tempi() {
    const percorso = strada(this.filtroTempi.st);
    const classifiche = percorso.dist.map(distanza => [
      distanza,
      salvataggio.tempi[percorso.id + '_' + distanza] || [],
    ]);
    const cilindrate = [
      ...new Set(classifiche.flatMap(([, tempi]) => tempi.map(tempoFatto => tempoFatto.cc))),
    ].sort((prima, dopo) => prima - dopo);
    const filtro = cilindrate.includes(this.filtroTempi.cc) ? this.filtroTempi.cc : 0;
    const formatta = (numero, decimali = 0) => numero.toFixed(decimali).replace('.', ',');

    const riga = (tempoFatto, indice) =>
      `<li><b>${indice + 1}</b><span>` +
      (tempoFatto.m
        ? esc(tempoFatto.n || MODELLI[tempoFatto.m]?.n || 'Scooter')
        : 'Record precedente') +
      `<small>` +
      (tempoFatto.m
        ? `${tempoFatto.n ? (MODELLI[tempoFatto.m]?.n || '') + ', ' : ''}` +
          `${tempoFatto.cc} cc, ${formatta(tempoFatto.cv, 1)} CV, uscita a ${tempoFatto.v} ` +
          `km/h. ${new Date(tempoFatto.d).toLocaleDateString('it-IT')}`
        : tempoFatto.cc + ' cc') +
      `</small></span><em>${fmt(tempoFatto.t)}${tempoFatto.sc ? Scia.icona : ''}</em></li>`;

    return (
      `<section class="panel">${intestazione('Migliori tempi')}<div class="scroller">` +
      `<h3>Strada</h3>` +
      scelte(
        'tst',
        RETTI.map(voce => [voce.id, voce.breve]),
        percorso.id,
      ) +
      (cilindrate.length > 1
        ? `<h3>Cilindrata</h3>` +
          scelte(
            'tcc',
            [[0, 'Tutte'], ...cilindrate.map(cilindrata => [cilindrata, cilindrata + ' cc'])],
            filtro,
          )
        : '') +
      `\n      ` +
      classifiche
        .map(([distanza, tempi]) => {
          tempi = tempi.filter(tempoFatto => !filtro || tempoFatto.cc === filtro).slice(0, 10);
          return (
            `<h3>${distN(distanza)}</h3>` +
            (tempi.length
              ? `<ol class="tempi">${tempi.map(riga).join('')}</ol>`
              : '<p class="fine">Ancora nessun tempo.</p>')
          );
        })
        .join('') +
      this.oltreTetto(percorso, filtro, riga) +
      `\n      ` +
      `<div class="row">` +
      pulsante('tcorri', 'Corri su questa strada', 'main', percorso.id) +
      `</div><p class="fine">Il cronometro parte quando ti muovi, quindi la reazione non ` +
      `conta. Valgono tutte le gare finite, anche online. Restano i tuoi 5 tempi migliori per ` +
      `ogni cilindrata, salvati in questo browser.</p>` +
      `${Classifica.sezione(percorso, this.filtroTempi.m)}</div></section>`
    );
  },

  // i tempi dei TMAX di prima del tetto di potenza: non si perdono, ma non fanno più record
  oltreTetto(percorso, filtro, riga) {
    const elenchi = percorso.dist
      .map(distanza => [
        distanza,
        (salvataggio.oltre?.[percorso.id + '_' + distanza] || []).filter(
          tempoFatto => !filtro || tempoFatto.cc === filtro,
        ),
      ])
      .filter(([, tempi]) => tempi.length);
    return elenchi.length
      ? `<h3>TMAX oltre ${TETTO_CV} CV</h3><p class="fine">Fatti prima del limite di potenza: restano ` +
          `qui e non valgono come record.</p>` +
          elenchi
            .map(
              ([distanza, tempi]) =>
                `<p><b>${distN(distanza)}</b></p><ol class="tempi">${tempi.map(riga).join('')}</ol>`,
            )
            .join('')
      : '';
  },

  disegnaProfilo(percorso) {
    const tracciato = via3d(percorso);
    const lunghezza = percorso.dist.at(-1);
    const distanza = distPer(percorso, this.scelteGara.distanza);
    const profilo = this.profilo(tracciato, lunghezza);
    const ascissa = spazio => (spazio / lunghezza) * 400;
    const ordinata = spazio =>
      76 -
      ((tracciato.Y(spazio) - profilo.lo) / profilo.top) * (profilo.hi - profilo.lo < 8 ? 20 : 58);
    let linea = '';
    let pendenzaMassima = 0;

    for (let spazio = 0; spazio <= lunghezza + 0.1; spazio += lunghezza / 60) {
      linea += (linea ? 'L' : 'M') + ascissa(spazio).toFixed(1) + ' ' + ordinata(spazio).toFixed(1);
    }

    for (let spazio = 0; spazio < distanza; spazio += 5) {
      if (Math.abs(tracciato.grade(spazio)) > Math.abs(pendenzaMassima)) {
        pendenzaMassima = tracciato.grade(spazio);
      }
    }

    const percento = numero =>
      (numero < 0 ? '−' : '') + Math.abs(numero).toFixed(1).replace('.', ',') + '%';
    let curve = '';
    let notaRaggio = '';

    if (percorso.curve) {
      const pianta = tracciato.pianta(lunghezza);
      const lati = [];

      for (let spazio = 0; spazio <= lunghezza; spazio += 5) {
        lati.push(pianta(spazio)[0]);
      }

      const sinistra = Math.min(...lati);
      const scala = 396 / (Math.max(...lati) - sinistra);
      const punti = [];
      let raggioMinimo = 1e9;
      let alto = 0;
      let basso = 0;

      for (let spazio = 0; spazio <= lunghezza; spazio += 5) {
        const [x, y] = pianta(spazio);
        punti.push((2 + (x - sinistra) * scala).toFixed(1) + ' ' + (-y * scala).toFixed(1));
        alto = Math.min(alto, -y * scala);
        basso = Math.max(basso, -y * scala);

        if (spazio <= distanza) {
          raggioMinimo = Math.min(
            raggioMinimo,
            1 / Math.max(1e-4, Math.abs(tracciato.curv(spazio))),
          );
        }
      }

      const [x, y] = pianta(distanza);
      curve =
        `<svg class="dprof" viewBox="0 ${(alto - 12).toFixed(1)} ` +
        `400 ${(basso - alto + 24).toFixed(1)}" role="img" aria-label="Strada vista dall'alto">` +
        `<path d="M${punti.join('L')}" fill="none" stroke="#171717" stroke-width="${tracciato.torna ? 4 : 7}"/>` +
        `<circle cx="${Math.min(392, 2 + (x - sinistra) * scala).toFixed(1)}" cy="${(-y * scala).toFixed(1)}" ` +
        `r="6" fill="#ff3b12"/></svg>`;

      if (raggioMinimo < 400) {
        notaRaggio =
          ` Curva più stretta: raggio ${Math.round(raggioMinimo / 5) * 5} m, con i motori grossi si ` +
          `chiude il gas.`;
      }
    }

    return (
      curve +
      (`<svg class="dprof" viewBox="0 0 400 84" role="img" aria-label="Profilo altimetrico">` +
        `<path d="${linea}L400 84L0 84Z" fill="#e4dfd4"/>` +
        `<path d="${linea}" fill="none" stroke="#171717" stroke-width="2.5"/>` +
        `<path d="M${Math.min(398, ascissa(distanza))} ${ordinata(distanza) - 12}V84" stroke="#ff3b12" ` +
        `stroke-width="3"/></svg><p class="fine">Fino al traguardo: ` +
        `dislivello ${Math.round(tracciato.Y(distanza))} m, pendenza media ${percento((tracciato.Y(distanza) / distanza) * 100)}, ` +
        `massima ${percento(pendenzaMassima * 100)}.${notaRaggio}</p>`)
    );
  },

  indiceSfidante() {
    return clamp(
      this.scelteGara.sfidante ?? salvataggio.sfide,
      0,
      Math.min(salvataggio.sfide, SFIDANTI.length - 1),
    );
  },

  puntate() {
    const massimo = Math.min(salvataggio.money, SFIDANTI[this.indiceSfidante()].max);
    return PUNTATE.filter(puntata => puntata <= massimo);
  },

  puntataValida() {
    return (
      this.puntate()
        .filter(puntata => puntata <= this.scelteGara.puntata)
        .at(-1) ||
      this.puntate()[0] ||
      0
    );
  },

  sfide() {
    const scelto = this.indiceSfidante();
    const puntate = this.puntate();
    const puntata = this.puntataValida();
    const formatta = numero => numero.toFixed(2).replace('.', ',');
    const percorso = strada(this.scelteGara.strada);
    const prestazioni = calc(Usura.monta(salvataggio.mount), regolazioniDi(percorso.id), percorso);
    const quotaScelta = quota(SFIDANTI[scelto], prestazioni);
    return (
      `<h3>Con chi</h3><div class="sfide">` +
      SFIDANTI.map((sfidante, indice) =>
        indice > salvataggio.sfide
          ? `<button disabled><b>${sfidante.name}</b>` +
            `<small>Batti prima ${SFIDANTI[indice - 1].name}</small></button>`
          : `<button data-a="dsf" data-v="${indice}" aria-pressed="${indice === scelto}"><b>${sfidante.name}</b><em>` +
            `${formatta(quota(sfidante, prestazioni))}</em><small>${sfidante.d}. Accetta fino a ${euro(sfidante.max)}</small></button>`,
      ).join('') +
      `</div>\n    ` +
      `<h3>Puntata</h3>` +
      (puntata
        ? `` +
          scelte(
            'dbet',
            puntate.map(importo => [importo, euro(importo)]),
            puntata,
          ) +
          `<p>Se vinci incassi <b>${euro(Math.round(puntata * quotaScelta))}</b>, ` +
          `cioè ${euro(Math.round(puntata * quotaScelta) - puntata)} di guadagno. Se perdi, parti in anticipo o ` +
          `abbandoni, la puntata è persa. Si paga al verde.</p>`
        : `<p>Non hai abbastanza soldi per puntare: ${SFIDANTI[0].name} corre lo stesso. Se lo batti ` +
          `incassi <b>${euro(PREMIO_RIENTRO)}</b>, se perdi non paghi niente.</p>`) +
      `<p class="fine">Soldi virtuali, validi solo nel gioco. Più lo scooter avversario è ` +
      `forte rispetto al tuo, più la quota sale.</p>`
    );
  },

  // Biglietto della gara: modo, puntata, quota e avversari si fissano alla partenza e valgono per
  // una corsa sola. Cambiare i pulsanti dopo non conta
  biglietto(avversari, altro) {
    const scelteGara = this.scelteGara;
    return {
      modo: scelteGara.modo,
      strada: scelteGara.strada,
      distanza: distPer(strada(scelteGara.strada), scelteGara.distanza),
      livello: scelteGara.livello || salvataggio.diff,
      turno: 0,
      avversari,
      ...altro,
    };
  },

  preparaGara() {
    const scelteGara = this.scelteGara;
    let avversari;

    if (salvataggio.mount.rotto) {
      this.guasto(() => this.preparaGara(), 'drag');
      return;
    }

    if (scelteGara.modo === 'soldi') {
      const puntata = this.puntataValida();

      // chi è rimasto senza soldi ha sempre una gara gratis per ricominciare
      if (!puntata) {
        scelteGara.biglietto = this.biglietto([SFIDANTI[0]], {
          sfidante: 0,
          puntata: 0,
          offerta: PREMIO_RIENTRO,
        });
        this.avviaGara();
        return;
      }

      const sfidante = SFIDANTI[this.indiceSfidante()];
      scelteGara.sfidante = this.indiceSfidante();
      scelteGara.puntata = puntata;
      scelteGara.biglietto = this.biglietto([sfidante], {
        sfidante: scelteGara.sfidante,
        puntata: puntata,
        quota: quota(sfidante),
      });
      this.avviaGara();
      return;
    }

    const piloti = RIDERS.slice().sort((primo, secondo) => primo.skill - secondo.skill);
    const pesca = (da, fino) => piloti[da + Math.floor(Math.random() * (fino - da))];

    if (scelteGara.modo === 'tab') {
      avversari = [pesca(0, 4), pesca(4, 8), pesca(8, 11)];
    } else if (scelteGara.modo === 'tre') {
      const primoAvversario = (Math.random() * piloti.length) | 0;
      avversari = [
        [
          piloti[primoAvversario],
          piloti[
            (primoAvversario + 1 + ((Math.random() * (piloti.length - 1)) | 0)) % piloti.length
          ],
        ],
      ];
    } else {
      avversari = scelteGara.modo === 'solo' ? [null] : [pesca(0, 11)];
    }

    scelteGara.biglietto = this.biglietto(avversari);
    this.avviaGara();
  },

  avviaGara() {
    const biglietto = this.scelteGara.biglietto;

    if (!biglietto) {
      return;
    }

    this.scelteGara.biglietto = null;

    if (gara) {
      this.chiudiGara(true);
    }

    this.caricaGara({
      mode: 'drag',
      track: biglietto.strada === 'drag' ? 'drag' : 'drag-' + biglietto.strada,
      st: biglietto.strada,
      dist: biglietto.distanza,
      diff: biglietto.livello,
      foe: biglietto.avversari[biglietto.turno],
      back: 'drag',
      puntata: biglietto.puntata,
      alVia: () => this.pagaPuntata(biglietto.puntata),
      onEnd: esito => this.fineGara(esito, biglietto),
    });
  },

  // Si paga al verde, non quando la pista si carica. persa resta scritta finché la gara è aperta: se
  // la pagina si chiude a metà, alla riapertura si dice dove sono finiti i soldi
  pagaPuntata(puntata) {
    if (puntata) {
      salvataggio.money = Math.max(0, salvataggio.money - puntata);
      salvataggio.persa = puntata;
      salva();
    }
  },

  // perché si è perso, e cosa fare la prossima volta
  spiegaSconfitta({ motivo, giocatore, rivale }) {
    if (motivo) {
      return (
        {
          'Partenza anticipata': 'Hai lasciato il freno prima del verde.',
          'Rimasto fermo': `Dopo il verde devi dare gas: tieni ${tasti().gas}.`,
        }[motivo] || ''
      );
    }

    const distacco = giocatore.tot - rivale.tot;
    const ritardo = giocatore.rt - (rivale.rt || rivale.react);

    if (!(distacco > 0)) {
      return '';
    }

    return ritardo >= distacco
      ? 'Hai perso alla partenza: lascia il freno appena vedi il verde.'
      : `Lo scooter di ${esc(rivale.info.name)} è più veloce: guarda in Officina i miglioramenti ` +
          `consigliati.`;
  },

  fineGara(esito, biglietto) {
    const scelteGara = this.scelteGara;
    const rivale = esito.rivale;
    const formatta = secondi =>
      secondi == null || !isFinite(secondi) ? '–' : secondi.toFixed(3).replace('.', ',');
    const inTabellone = biglietto.modo === 'tab';
    let dettagli = '';
    let pulsanti = '';
    scelteGara.ultimoBiglietto = biglietto;

    if (biglietto.modo === 'soldi') {
      const indice = biglietto.sfidante;
      const vincita = biglietto.offerta || Math.round(biglietto.puntata * biglietto.quota);
      delete salvataggio.persa;

      if (biglietto.offerta && !esito.vittoria && !esito.motivo && esito.giocatore.done) {
        if (Usura.regala(salvataggio.mount, REVISIONE_RIENTRO)) {
          dettagli =
            '<p>Il meccanico ha rimesso a posto i pezzi consumati, senza farti pagare.</p>';
        }
      }

      if (esito.vittoria) {
        salvataggio.money += vincita;

        if (indice === salvataggio.sfide && indice < SFIDANTI.length - 1) {
          salvataggio.sfide++;
          scelteGara.sfidante = null;
          dettagli = `<p>Adesso ti sfida <b>${SFIDANTI[indice + 1].name}</b>: ${SFIDANTI[indice + 1].d}.</p>`;
        }

        if (indice === INDICE_ERCOLE && !(salvataggio.re || []).includes(biglietto.strada)) {
          salvataggio.re = [...(salvataggio.re || []), biglietto.strada];
          const nuoviPremi = assegnaPremi();
          dettagli += nuoviPremi.length
            ? `<p class="champ">Premio speciale: ${nuoviPremi.join(' e ')}! Lo trovi in Garage.</p>`
            : `<p>${SFIDANTI[indice].name} battuto su ${stradeVinte()} strade su ${TROFEI.runner.p}.</p>`;
        }
      }

      salva();

      dettagli =
        `<p>` +
        (esito.vittoria
          ? `Incassi <b>${euro(vincita)}</b>`
          : biglietto.offerta
            ? 'Non hai perso niente'
            : `Hai perso <b>${euro(biglietto.puntata)}</b>`) +
        `. In cassa ${euro(salvataggio.money)}.</p>` +
        dettagli;
      pulsanti =
        pulsante('endrace', 'Prossima sfida', 'main', 'drag') +
        pulsante('endrace', 'Officina', '', 'officina');
    } else if (inTabellone && esito.vittoria) {
      const premio = Math.round(
        this.PREMI_TABELLONE[biglietto.turno] * DIFF[biglietto.livello].pay,
      );
      salvataggio.money += premio;
      salva();
      dettagli = `<p>Premio: <b>${euro(premio)}</b></p>`;

      if (++biglietto.turno < 3) {
        scelteGara.biglietto = biglietto;
      }

      pulsanti =
        biglietto.turno < 3
          ? pulsante(
              'dnext',
              this.NOMI_TURNI[biglietto.turno] +
                ' contro ' +
                esc(biglietto.avversari[biglietto.turno].name),
              'main',
            )
          : pulsante('dgo', 'Nuovo tabellone', 'main');
    } else {
      pulsanti = pulsante(
        inTabellone ? 'dgo' : 'dagain',
        inTabellone ? 'Nuovo tabellone' : 'Riprova',
        'main',
      );
    }

    const titolo = esito.motivo
      ? esito.motivo
      : !rivale
        ? gara?.rallentata
          ? 'Tempo non valido'
          : gara?.fuoriRegola
            ? 'Fuori regolamento'
            : 'Tempo registrato'
        : esito.vittoria
          ? inTabellone && biglietto.turno === 3
            ? 'Hai vinto il tabellone!'
            : 'Hai vinto!'
          : (esito.rivali.length > 1
              ? (esito.posizione === 2 ? 'Secondo' : 'Terzo') + ' posto, vince '
              : 'Ha vinto ') + rivale.info.name;

    this.mostraRisultato(
      rivale
        ? inTabellone
          ? this.NOMI_TURNI[Math.min(2, esito.vittoria ? biglietto.turno - 1 : biglietto.turno)]
          : biglietto.modo === 'soldi'
            ? 'Sfida a soldi'
            : esito.rivali.length > 1
              ? 'Gara a tre'
              : 'Duello'
        : 'Contro il tempo',
      `<div class="band"><h2>${esc(titolo)}</h2>${esito.record ? '<p>Nuovo record personale!</p>' : ''}` +
        (rivale && !esito.motivo && esito.giocatore.done
          ? `<p>Distacco` +
            (esito.rivali.length > 1 ? (esito.vittoria ? ' sul secondo' : ' dal primo') : '') +
            ` ${formatta(Math.abs(esito.giocatore.tot - rivale.tot))} s</p>`
          : '') +
        `</div>` +
        (rivale && !esito.vittoria && this.spiegaSconfitta(esito)
          ? `<p>${this.spiegaSconfitta(esito)}</p>`
          : '') +
        `${this.tabellaTempi(esito.giocatore, esito.rivali, biglietto.distanza)}${dettagli}`,
      pulsanti + (biglietto.modo === 'soldi' ? '' : pulsante('endrace', 'Fine', '', 'drag')),
    );
  },

  // condizione dello scooter dopo la gara, con il costo del tagliando se serve
  usuraGara() {
    const L = Usura.tagliando(salvataggio.mount);
    return (
      `<p>Stato dello scooter: <b>${percento(Usura.generale(salvataggio.mount))}</b>. ` +
      (L.length
        ? `${L[0].v < SOGLIA_GUASTO ? USURA[L[0].k].n + ' a rischio di rottura: t' : 'T'}agliando ` +
          `consigliato in Officina, <b>${euro(L.reduce((s, x) => s + x.costo, 0))}</b>.`
        : 'Nessun intervento in scadenza.') +
      `</p>`
    );
  },

  tabellaTempi(giocatore, rivali, distanza) {
    const rivale = rivali[0];
    const inTre = rivali.length > 1;
    const formatta = secondi =>
      secondi == null || !isFinite(secondi) ? '–' : secondi.toFixed(3).replace('.', ',');

    const riga = (titolo, cella) =>
      `<tr><th>${titolo}</th><td>${cella(giocatore)}</td>${rivali.map(scooter => `<td>${cella(scooter)}</td>`).join('')}</tr>`;

    return (
      `<table class="dtab${inTre ? ' d3' : ''}"><tr><td></td><th>${esc(salvataggio.name)}</th>` +
      rivali
        .map(
          scooter =>
            `<th>` +
            esc(inTre && !scooter.remote ? scooter.info.name.split(' ').pop() : scooter.info.name) +
            `</th>`,
        )
        .join('') +
      `</tr>${riga('Reazione', scooter => formatta(scooter.rt))}` +
      [150, 201, 402, 1000]
        .filter(parziale => parziale < distanza)
        .map(parziale => riga(parziale + ' m', scooter => formatta(scooter.split[parziale])))
        .join('') +
      `${riga(distanza + ' m', scooter => formatta(scooter.total || null))}` +
      riga('Uscita', scooter => (scooter.vf ? Math.round(scooter.vf) + ' km/h' : '–')) +
      (giocatore.cambiate?.length
        ? riga('Cambiate perfette', ({ cambiate }) =>
            cambiate
              ? `${cambiate.filter(giudizio => giudizio === 'perfetta').length} su ${cambiate.length}`
              : '–',
          )
        : '') +
      `</table>${inTre || rivale ? this.usuraGara() : ''}` +
      (gara?.rallentata
        ? '<p>Il dispositivo andava troppo piano: questo tempo non entra in classifica. Prova la ' +
          'grafica bassa dalle Opzioni.</p>'
        : '') +
      (gara?.fuoriRegola
        ? `<p>Scooter da ${TETTO_FUORI} CV, fuori regolamento: il tempo non vale per record e ` +
          `classifica.</p>`
        : '') +
      (gara?.posto
        ? `<p>` +
          (gara.posto === 1 ? 'È il tuo miglior tempo' : 'È il tuo ' + gara.posto + '° tempo') +
          ` con ${voce()} cc su questa distanza.` +
          (gara.posto === 1 && Conto.attivo && !Conto.nick
            ? ' Per metterlo nella classifica di tutti, registra il tuo nickname dal menu.'
            : '') +
          `</p>`
        : '') +
      (gara?.met ? `<p class="fine">${meteo(gara.met)}</p>` : '')
    );
  },

  // --- online: tabellone a eliminazione diretta fra i piloti della stanza, tutte le sfide del
  // turno insieme
  avviaGaraOnline() {
    const tabellone = Net.tabellone;
    const batteria = tabellone.hs.find(piloti => piloti.some(pilota => pilota.me)) || [];
    const avversari = batteria.filter(pilota => !pilota.me);

    if (!avversari.length) {
      if (!gara) {
        this.aggiornaStanza();
      } else if (gara.net && gara.ended) {
        this.risultatoOnline();
      }

      return;
    }

    if (gara) {
      this.chiudiGara(true);
    }

    document.getElementById('pause').hidden = true;
    const percorso = strada(tabellone.st);
    regolazioniDi(percorso.id);
    Guardia.correggiScooter(salvataggio);
    const setup = regolazioniOnline(percorso, tabellone.ds);
    Net.collegamento
      ?.presence({
        og: tabellone.rid,
        cf: Guardia.codifica(salvataggio.mount, setup, tabellone.rid),
        uz: Previsione.scriviUsura(salvataggio.mount),
      })
      .catch(() => {});
    this.caricaGara({
      mode: 'drag',
      net: true,
      rid: tabellone.rid,
      posti: batteria.map(pilota => pilota.id),
      io: batteria.find(pilota => pilota.me).id,
      track: 'drag',
      st: tabellone.st,
      dist: tabellone.ds,
      setup,
      foe: avversari,
      back: 'online',
      onEnd: () => this.risultatoOnline(),
    });
  },

  nomeTurno(tabellone) {
    const gare = tabellone.hs.length;
    return gare <= 1
      ? tabellone.rd > 1
        ? 'Finale'
        : tabellone.gr.length > 2
          ? 'Gara a tre'
          : 'Duello'
      : gare <= 2
        ? 'Semifinali'
        : gare <= 4
          ? 'Quarti di finale'
          : 'Ottavi di finale';
  },

  tabellone() {
    const tabellone = Net.tabellone;

    if (!tabellone) {
      return '';
    }

    const sfide = Net.sfide();

    const stato = pilota => {
      const dati = Net.datiDi(pilota.id);
      return !dati
        ? 'uscito'
        : Net.nonValido(pilota)
          ? 'valori non validi'
          : dati.rr !== tabellone.rid
            ? 'in arrivo'
            : dati.f > 0
              ? dati.f.toFixed(3).replace('.', ',') + ' s'
              : dati.f < 0
                ? (MOTIVI_STOP[dati.w] || 'fermo').replace('!', '').toLowerCase()
                : dati.arrivato
                  ? 'arrivato'
                  : 'in gara';
    };

    const cavalli = pilota => {
      const dati = Net.datiDi(pilota.id);
      const cv = Previsione.cavalli(
        dati,
        tabellone.rid,
        percorsoDi(tabellone.st),
        Capo.riconosciuto(pilota.id),
      );
      return cv > 0
        ? `, ${cv.toFixed(1).replace('.', ',')} CV${dati.cf.fr ? ', fuori regolamento' : ''}`
        : '';
    };

    const campione = Net.campione();
    return (
      `<h3>${this.nomeTurno(tabellone)}, ${strada(tabellone.st).breve}, ${tabellone.ds} m</h3><ol class="duels">` +
      sfide
        .map(
          sfida =>
            `<li>` +
            sfida.piloti
              .map(
                pilota =>
                  `<div class="${sfida.vincitore === pilota ? 'win' : sfida.conclusa ? 'out' : ''}"><b>${stemmaImg(pilota.look.te, 26)}` +
                  `${esc(pilota.name)}${pilota.me ? ' (tu)' : ''}</b><small>${pilota.capo ? 'Imbattibile, ' : ''}${pilota.cc} cc${cavalli(pilota)}</small><em>${sfida.piloti.length > 1 ? stato(pilota) : 'passa il turno'}</em></div>`,
              )
              .join('') +
            `</li>`,
        )
        .join('') +
      `</ol>` +
      (campione
        ? `<p class="champ">` +
          (campione.me
            ? tabellone.hs.length > 1 || tabellone.rd > 1
              ? 'Hai vinto il tabellone!'
              : tabellone.gr.length > 2
                ? 'La gara è tua!'
                : 'Il duello è tuo!'
            : 'Vince ' + esc(campione.name) + '!') +
          `</p>`
        : '') +
      `<p class="fine">Conta la somma di reazione e tempo` +
      (tabellone.gr.some(pilota => pilota.capo) ? '. Chi è imbattibile vince le sue sfide' : '') +
      `.</p>`
    );
  },

  posta() {
    const rete = Net;
    const importo = rete.postaRichiesta();
    const io = rete.piloti.find(pilota => pilota.me);

    if (!rete.collegamento || !io) {
      return '';
    }

    if (salvataggio.posta) {
      return (
        `<p>In gioco un piatto da <b>${euro(salvataggio.posta.tot)}</b>. Chi esce dalla stanza, o resta ` +
        `senza rete per più di 45 secondi, perde la posta.</p>`
      );
    }

    if (
      !importo ||
      (rete.tabellone && !rete.campione() && !rete.sfide().every(sfida => sfida.conclusa))
    ) {
      return '';
    }

    if (rete.daRicaricare()) {
      return (
        `<h3>Posta: ${euro(importo)} a testa</h3><p>Prima di accettare ricaricate la pagina: ` +
        `versioni diverse del gioco (${esc(rete.daRicaricare())}).</p>`
      );
    }

    const accettano = rete.piloti.filter(pilota => rete.accettaPosta(pilota)).length;
    const accetto = rete.accettaPosta(io);
    return (
      `<h3>Posta: ${euro(importo)} a testa</h3><p>` +
      (accettano
        ? (accettano === 1 ? 'Un pilota ci sta' : accettano + ' piloti ci stanno') +
          ', piatto da ' +
          euro(importo * accettano)
        : 'Il piatto va') +
      ` a chi vince il tabellone. ` +
      rete.piloti
        .filter(pilota => pilota.capo && !pilota.me)
        .map(pilota => `<b>Attenzione: ${esc(pilota.look.name)} è imbattibile.</b> `)
        .join('') +
      `Corre solo chi accetta. Hai ${euro(salvataggio.money)}.</p><div class="row">` +
      (accetto
        ? pulsante('ptira', 'Mi ritiro')
        : salvataggio.money < importo
          ? '<p>Non hai abbastanza soldi per questa posta.</p>'
          : pulsante('pacc', 'Ci sto, ' + euro(importo), 'main')) +
      `</div>`
    );
  },

  comandiDirettore() {
    const tabellone = Net.tabellone;

    if (!tabellone || !Net.isHost || !Net.collegamento) {
      return '';
    }

    const sfide = Net.sfide();
    const concluse = sfide.every(sfida => sfida.conclusa);
    const campione = Net.campione();

    // finito: si riparte con la rivincita di tutti, oppure dalla stanza
    if (campione || (concluse && !sfide.some(sfida => sfida.vincitore))) {
      return '';
    }

    return concluse
      ? pulsante('dadv', 'Via al prossimo turno', 'main')
      : Arrivo.puoForzare()
        ? pulsante('dadv', 'Prosegui senza aspettare')
        : '';
  },

  // Si corre di nuovo solo se la vogliono tutti: nessuno viene portato via dai risultati
  rivincita() {
    const rete = Net;

    if (!rete.collegamento || !rete.finita()) {
      return '';
    }

    const { io, altri, usciti } = rete.rivincita();
    const nomi = piloti => esc(piloti.map(pilota => pilota.look.name).join(' e '));
    const mancano = altri.filter(pilota => pilota.raw.rv !== rete.idGara);
    const vogliono = altri.filter(pilota => pilota.raw.rv === rete.idGara);
    const senzaPosta =
      rete.postaRichiesta() && vogliono.concat(io).some(pilota => !rete.accettaPosta(pilota));
    return (
      `<p role="status">` +
      (!altri.length
        ? usciti.length
          ? nomi(usciti) + (usciti.length > 1 ? ' sono tornati' : ' è tornato') + ' alla stanza.'
          : 'Non c’è più nessuno con cui rifarla.'
        : io.raw.rv === rete.idGara
          ? mancano.length
            ? 'Rivincita chiesta. Aspetto ' + nomi(mancano) + '…'
            : senzaPosta
              ? 'Per ripartire dovete accettare tutti la posta.'
              : 'Si riparte…'
          : vogliono.length
            ? `<b>${nomi(vogliono)}</b> ${vogliono.length > 1 ? 'vogliono' : 'vuole'} la rivincita.`
            : '') +
      `</p>` +
      (altri.length && io.raw.rv !== rete.idGara
        ? pulsante('rivincita', vogliono.length ? 'Accetta la rivincita' : 'Rivincita', 'main')
        : '')
    );
  },

  risultatoOnline() {
    if (!gara || !gara.net) {
      return;
    }

    const tabellone = Net.tabellone;
    const corsa = gara;
    const giocatore = corsa.P;
    const attesi = corsa.manca();
    const sfida =
      tabellone && tabellone.rid === corsa.rid
        ? Net.sfide().find(sfida => sfida.piloti.some(pilota => pilota.me))
        : 0;
    const ioInGara = tabellone && tabellone.gr.find(pilota => pilota.me);

    const titolo =
      ioInGara && tabellone.rid === corsa.rid && Net.nonValido(ioInGara)
        ? 'Squalificato: valori non validi'
        : sfida && sfida.conclusa && sfida.vincitore
          ? sfida.vincitore.me
            ? 'Hai vinto!'
            : 'Ha vinto ' + sfida.vincitore.name
          : giocatore.lost
            ? corsa.why
            : attesi.length
              ? 'Aspetto ' + attesi.map(rivale => rivale.info.name).join(' e ') + '…'
              : 'Aspetto i risultati…';

    const vittoria = sfida && sfida.vincitore?.me;

    if (sfida) {
      this.ultimoEsito = { rid: corsa.rid, T: titolo, win: vittoria };
    }

    const mostrato = this.ultimoEsito?.rid === corsa.rid ? this.ultimoEsito : { T: titolo };

    const html =
      `<section class="panel"><header><h1>Drag online</h1></header><div class="scroller">` +
      `<div class="band"><h2>${esc(mostrato.T)}</h2>` +
      (giocatore.lost && mostrato.T !== corsa.why ? `<p>${esc(corsa.why)}</p>` : '') +
      `</div>${this.avaria()}${this.tabellaTempi(giocatore, corsa.riv, corsa.dist)}${this.tabellone()}${this.posta()}` +
      (!Net.collegamento
        ? '<p>Collegamento con la stanza perso.</p>'
        : Net.isHost
          ? ''
          : Net.campione()
            ? ''
            : '<p>Il direttore di gara dà il via al prossimo turno.</p>') +
      `${this.rivincita()}<div class="row">${this.comandiDirettore()}` +
      `${pulsante('lobby', 'Torna alla stanza')}</div></div></section>`;

    app.hidden = false;

    if (this.pagina === 'res' && html === this.ultimoRisultato) {
      return;
    }

    if (corsa.mostrato == null) {
      corsa.mostrato = Date.now();
    }

    const scorrimento = app.querySelector('.s-res .scroller')?.scrollTop || 0;
    this.pagina = 'res';
    this.ultimoRisultato = html;
    app.className = 's-res';
    app.innerHTML = html;
    app.querySelector('.scroller').scrollTop = scorrimento;
  },
});

// Cambiando strada o distanza, le regolazioni mai toccate a mano seguono da sole
UI.cambia = function (modifica) {
  const daRifare = RETTI.filter(percorso => salvataggio.adj[percorso.id] && automatiche(percorso));

  modifica();

  for (const percorso of daRifare) {
    salvataggio.adj[percorso.id] = autoSetup(salvataggio.mount, percorso);
  }

  if (daRifare.length) {
    salva();
  }

  if (Net.isHost) {
    Net.collegamento?.presence(Net.sceltaPista()).catch(() => {});
  }

  this.ridisegna();
};

Object.assign(AZIONI, {
  tst(strada) {
    UI.filtroTempi.st = strada;
    UI.ridisegna();
  },

  tcc(cilindrata) {
    UI.filtroTempi.cc = +cilindrata;
    UI.ridisegna();
  },

  tapri(strada) {
    UI.filtroTempi.st = strada;
    UI.go('tempi');
  },

  tcorri(strada) {
    if (UI.scelteGara.strada !== strada) {
      AZIONI.dst(strada);
    }

    UI.go('drag');
  },

  dsf(indice) {
    UI.scelteGara.sfidante = +indice;
    UI.ridisegna();
  },

  dbet(puntata) {
    UI.scelteGara.puntata = +puntata;
    UI.ridisegna();
  },

  opost(importo) {
    Net.collegamento?.presence({ bt: +importo }).catch(() => {});

    if (+importo && salvataggio.money < +importo) {
      Net.offriPosta(0);
      UI.toast('Ti mancano ' + euro(+importo - salvataggio.money) + ' per questa posta');
    } else {
      Net.offriPosta(+importo);
    }
  },

  pacc() {
    Net.offriPosta(Net.postaRichiesta());
  },

  ptira() {
    Net.offriPosta(0);
  },

  dnew() {
    Net.nuovoTabellone(
      UI.scelteGara.strada,
      distPer(strada(UI.scelteGara.strada), UI.scelteGara.distanza),
    );
  },

  // un tocco dato mentre compaiono i risultati era per il gas
  rivincita() {
    if (gara?.net && Date.now() - gara.mostrato > 800) {
      Net.collegamento?.presence({ rv: Net.idGara }).catch(() => {});
    }
  },

  onc(quanti) {
    UI.scelteGara.pilotiInPista = +quanti;
    UI.ridisegna();
  },

  dadv() {
    Net.prossimoTurno();
  },

  ddist(distanza) {
    UI.cambia(() => (UI.scelteGara.distanza = +distanza));
  },

  dst(idStrada) {
    Foto.prendi(strada(idStrada).asfalto);
    Modelli.tutti(Modelli.dellaStrada(idStrada)).catch(() => {});
    UI.cambia(() => {
      UI.scelteGara.strada = UI.stradaRegolazioni = strada(idStrada).id;
    });
  },

  dmode(modo) {
    UI.scelteGara.modo = modo;
    UI.ridisegna();
  },

  ddiff(livello) {
    UI.scelteGara.livello = livello;
    UI.ridisegna();
  },

  dgo() {
    UI.preparaGara();
  },

  dnext() {
    UI.avviaGara();
  },

  dagain() {
    const biglietto = UI.scelteGara.ultimoBiglietto;

    if (!biglietto || biglietto.modo === 'soldi' || biglietto.modo === 'tab') {
      return;
    }

    UI.scelteGara.biglietto = biglietto;
    UI.avviaGara();
  },
});
