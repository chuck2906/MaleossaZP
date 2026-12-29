// Stato, salvataggio, menu, garage, officina.
// Si parte da uno Zip SP 50 di serie: il primo kit si compra con i soldi in cassa o vincendo le
// scommesse
const INDICE_ERCOLE = 8; // posizione di Ercole fra gli sfidanti: da lui dipendono i premi

const ETICHETTE_4T = {
  ela: 'Lavorazione della testa',
  rin: 'Bielle e viti',
  carb: 'Alimentazione',
  cil: 'Cilindri e pistoni',
  acc: 'Centralina',
  oil: 'Olio motore',
  forc: 'Forcella',
  amm: 'Ammortizzatori posteriori',
};

const MONTAGGIO_INIZIALE = Object.fromEntries(
  Object.entries(PARTS).map(([tipo, ricambio]) => [tipo, ricambio.items[0].id]),
);

// Nomi dei campi salvati: non si cambiano, o chi gioca già perde i progressi.
//   mount pezzi montati, adj regolazioni per strada, owned ricambi posseduti, look aspetto
//   garage tutti gli scooter, sc quello in uso, sfide sfidanti battuti, re strade vinte con Ercole
//   vinti premi vinti, drag record, tempi classifica, posta soldi in gioco online, at ultimo salvataggio
const nuovoSalvataggio = () => ({
  v: 1,
  at: 0,
  name: 'Pilota',
  num: 26,
  money: 800,
  owned: Object.fromEntries(
    Object.keys(MONTAGGIO_INIZIALE).map(tipo => [
      tipo,
      [...new Set([PARTS[tipo].items[0].id, MONTAGGIO_INIZIALE[tipo]])],
    ]),
  ),
  mount: { ...MONTAGGIO_INIZIALE },
  adj: {},
  look: { f: 1, r: 1, c: ['#ff3b12', '#ff9d1c', '#b9e51e'], rim: '#17181a' },
  titles: 0,
  diff: 'amatore',
  team: 0,
  sfide: 0,
  zs7: 1,
  posta: null,
  garage: null,
  sc: 0,
  vinti: [],
  premiOk: 0,
  re: [],
  luci: {},
  timbro: {},
  opt: { assist: 0, gfx: 'auto', cam: 0, vol: 0.7, snd: 'synth' },
});

// Salvataggio con sigillo: se il testo è stato cambiato a mano il sigillo non torna e si riprende
// l'ultima copia buona. zip26, il formato di prima, non ha sigillo: si legge una volta sola
const sigillo = testo => {
  const impasto = seme => {
    let a = 0x9e3779b9 ^ seme;
    let b = 0x5bd1e995 ^ seme;

    for (let i = 0; i < testo.length; i++) {
      const codice = testo.charCodeAt(i);
      a = Math.imul(a ^ codice, 2654435761);
      b = Math.imul(b ^ codice, 1597334677);
    }

    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36).padStart(7, '0') + (a >>> 0).toString(36).padStart(7, '0');
  };

  return impasto(testo.length * 31 + 7919) + impasto(0x6d5a56a9);
};

const apriSigillo = contenuto => {
  try {
    if (!contenuto || contenuto.slice(0, 28) !== sigillo(contenuto.slice(28))) {
      return null;
    }

    const dati = JSON.parse(contenuto.slice(28));
    return dati && dati.v === 1 ? dati : null;
  } catch (e) {
    return null;
  }
};

const leggiSalvataggio = chiave => {
  try {
    return apriSigillo(localStorage.getItem(chiave));
  } catch (e) {
    return null;
  }
};

// Il vecchio formato si può scrivere a mano: i soldi recuperati hanno un tetto
const TETTO_RECUPERO = 100000;

const leggiVecchio = () => {
  try {
    const dati = JSON.parse(localStorage.getItem('zip26') || 'null');

    if (!dati || dati.v !== 1) {
      return null;
    }

    dati.money = clamp(Math.round(+dati.money) || 0, 0, TETTO_RECUPERO);
    aggiornaIngranaggi(dati);
    return dati;
  } catch (e) {
    return null;
  }
};

// Dalla 62 ci sono due coppie di secondari in più e il 115 pesa i rulli in modo diverso: le
// regolazioni vecchie si convertono una volta sola, così lo scooter resta com'era
function aggiornaIngranaggi(dati) {
  if (dati.zs7) {
    return;
  }

  dati.zs7 = 1;

  for (const scooter of [dati, ...(Array.isArray(dati.garage) ? dati.garage : [])]) {
    if (!scooter?.mount || is4(scooter.mount.m)) {
      continue;
    }

    for (const regolazioni of Object.values(scooter.adj || {})) {
      if (regolazioni?.zs != null) {
        regolazioni.zs = [0, 2, 3, 5, 6][regolazioni.zs] ?? 3;
      }

      if (regolazioni?.rol && scooter.mount.cil === 'l115') {
        regolazioni.rol = +(regolazioni.rol * rulliNuovi(part('cil', 'l115'))).toFixed(1);
      }
    }
  }
}

let salvataggio = nuovoSalvataggio();
let ripreso = false;

{
  let dati = leggiSalvataggio('zip27');
  let esisteva = false;

  try {
    esisteva = !!localStorage.getItem('zip27');
  } catch (e) {}

  if (dati) {
    try {
      localStorage.setItem('zip27b', localStorage.getItem('zip27'));
    } catch (e) {}
  } else {
    dati = leggiSalvataggio('zip27b');
    ripreso = esisteva && !!dati;

    // mai passato al formato nuovo: si converte adesso
    if (!dati && !esisteva) {
      dati = leggiVecchio();

      if (dati) {
        dati.da26 = 1;
      }
    }
  }

  if (dati && dati.v === 1) {
    aggiornaIngranaggi(dati);
    salvataggio = { ...salvataggio, ...dati, opt: { ...salvataggio.opt, ...dati.opt } };
  }

  // fino alla 61 c'erano la modalità Boss e i trucchi: se ne cancellano i segni, i ricambi e gli
  // scooter restano
  if (salvataggio.boss && salvataggio.name === 'Boss') {
    salvataggio.name = 'Pilota';
  }

  if (salvataggio.cheat) {
    for (const tipo in PARTS) {
      salvataggio.owned[tipo] = PARTS[tipo].items.map(pezzo => pezzo.id);
    }
  }

  delete salvataggio.boss;
  delete salvataggio.bossOn;
  delete salvataggio.cheat;

  try {
    localStorage.removeItem('zip27k');
  } catch (e) {}
}

// Dal nuovo Free: chi ha ancora i colori di serie di prima prende quelli nuovi, una volta sola
if (!salvataggio.freeNuovo) {
  for (const { mount, look } of [salvataggio, ...(salvataggio.garage || [])]) {
    if (
      mount?.m === 'free' &&
      look?.c?.join() === '#f4f4f0,#1fa84a,#22252a' &&
      (!look.rim || look.rim === '#c9ccd0')
    ) {
      look.c = [...MODELLI.free.c];
      look.rim = MODELLI.free.rim;
    }
  }

  salvataggio.freeNuovo = 1;
}

if (!salvataggio.owned.oil) {
  salvataggio.owned.oil = ['min', 'm71'];

  for (const montaggio of [
    salvataggio.mount,
    ...(salvataggio.garage || []).map(scooter => scooter.mount),
  ]) {
    if (montaggio) {
      montaggio.oil = 'm71';
    }
  }
} // chi giocava già riceve un olio adatto

const posseduto = (tipo, id) => (salvataggio.owned[tipo] || []).includes(id);

// Carter in garage da usare con un cilindro: prima il suo, poi il migliore che va bene. null se
// manca
const carterPer = cilindro =>
  cilindro.car && posseduto('car', cilindro.car)
    ? cilindro.car
    : PARTS.car.items
        .filter(carter => posseduto('car', carter.id) && adatto('car', carter, cilindro))
        .at(-1)?.id || null;

// Scooter a marce: dopo un cambio di cilindro, i pezzi che non vanno più lasciano il posto a quelli
// adatti. Prima il migliore in garage, poi il più economico
function completaMarce(montaggio, cilindro) {
  for (const tipo of [...OBBLIGATORI, 'lam']) {
    if (!adatto(tipo, part(tipo, montaggio[tipo]), cilindro)) {
      const adatti = PARTS[tipo].items.filter(pezzo => adatto(tipo, pezzo, cilindro));
      montaggio[tipo] = (
        adatti.filter(pezzo => posseduto(tipo, pezzo.id)).at(-1) ||
        adatti.sort((a, b) => a.price - b.price)[0]
      ).id;
    }
  }
}

// Pezzi obbligatori che mancano per montare un cilindro su uno scooter a marce, i più economici
const mancanti = cilindro =>
  conMarce(salvataggio.mount.m)
    ? OBBLIGATORI.filter(tipo => !compreso(cilindro, tipo)).flatMap(tipo => {
        const adatti = PARTS[tipo].items.filter(pezzo => adatto(tipo, pezzo, cilindro));
        return adatti.some(pezzo => posseduto(tipo, pezzo.id))
          ? []
          : [[tipo, adatti.sort((a, b) => a.price - b.price)[0]]];
      })
    : [];

// quanto costa un pezzo, compresi quelli obbligatori che mancano
const costoTotale = (tipo, voce) =>
  (posseduto(tipo, voce.id) ? 0 : voce.price) +
  (tipo === 'cil' ? mancanti(voce) : []).reduce((somma, [, pezzo]) => somma + pezzo.price, 0);

// Salvataggi precedenti ai carter separati, e pezzi che non vanno con il cilindro montato
function sistemaMontaggio() {
  const montaggio = salvataggio.mount;
  montaggio.m = montaggio.m || 'zip';

  for (const tipo in PARTS) {
    if (montaggio[tipo] && !perMod(tipo, part(tipo, montaggio[tipo]), montaggio.m)) {
      montaggio[tipo] = diSerie(tipo, montaggio.m);
    }
  }

  const cilindro = part('cil', montaggio.cil);

  if (!salvataggio.owned.car) {
    salvataggio.owned.car = ['orig'];

    for (const id of salvataggio.owned.cil) {
      const altroCilindro = part('cil', id);
      const carter = altroCilindro.car;

      if (carter && !altroCilindro.x && !salvataggio.owned.car.includes(carter)) {
        salvataggio.owned.car.push(carter);
      }
    }
  }

  if (conMarce(montaggio.m)) {
    completaMarce(montaggio, cilindro);
  }

  if (
    !is4(montaggio.m) &&
    (!montaggio.car || !adatto('car', part('car', montaggio.car), cilindro))
  ) {
    montaggio.car = carterPer(cilindro) || cilindro.car || 'orig';
  }

  if (!is4(montaggio.m) && !adatto('lam', part('lam', montaggio.lam), cilindro)) {
    montaggio.lam = isRun(montaggio.m)
      ? 'rorig'
      : montaggio.lam === 'k4'
        ? 'k12'
        : montaggio.lam === 'k12'
          ? 'k4'
          : 'orig';
  }

  for (const tipo in PARTS) {
    salvataggio.owned[tipo] = salvataggio.owned[tipo] || [PARTS[tipo].items[0].id];
    montaggio[tipo] = montaggio[tipo] || PARTS[tipo].items[0].id;
  }

  montaggio.pil = { ...PIL0 }; // pezzi aggiunti al catalogo dopo il salvataggio

  // regolazioni salvate prima degli ingranaggi a denti e della testa
  for (const strada in salvataggio.adj) {
    if (!RETTI.some(percorso => percorso.id === strada)) {
      delete salvataggio.adj[strada];
      continue;
    }

    const regolazioni = salvataggio.adj[strada];

    if (regolazioni.zp != null && regolazioni.vc != null) {
      continue;
    }

    if (strada === 'drag') {
      delete salvataggio.adj[strada];
      continue;
    }

    const rapporti = vicina(regolazioni.fin || 9, montaggio.m);
    regolazioni.zp = rapporti.zp;
    regolazioni.zs = rapporti.zs;
    regolazioni.sq = 0.6;
    regolazioni.vc = +clamp(
      camera(cilindro, regolazioni.rc || cilindro.rc, 0.6),
      ADJ.vc.min,
      ADJ.vc.max,
    ).toFixed(2);
    delete regolazioni.fin;
    delete regolazioni.rc;
  }
}

// chi chiude la pagina a tabellone aperto perde la posta. Il garage si sistema in js/guardia.js,
// dopo i controlli
salvataggio.posta = null;

// Garage: salvataggio.mount, salvataggio.adj, salvataggio.luci e salvataggio.look sono sempre quelli dello scooter in uso, gli altri stanno
// in salvataggio.garage. I ricambi sono in comune
function diSerie(tipo, modello) {
  return (
    (modello &&
      modello !== 'zip' &&
      PARTS[tipo].items.find(
        pezzo => (pezzo.f || pezzo.r || pezzo.per) && !pezzo.price && perMod(tipo, pezzo, modello),
      )) ||
    PARTS[tipo].items[0]
  ).id;
}

function riponiScooter() {
  if (!salvataggio.garage) {
    salvataggio.garage = [{ n: '' }];
    salvataggio.sc = 0;
  }

  salvataggio.garage[salvataggio.sc] = {
    ...salvataggio.garage[salvataggio.sc],
    mount: salvataggio.mount,
    adj: salvataggio.adj,
    luci: salvataggio.luci,
    look: salvataggio.look,
  };
}

function usaScooter(indice) {
  salvataggio.sc = indice;
  const scooter = salvataggio.garage[indice];
  salvataggio.mount = scooter.mount;
  salvataggio.adj = scooter.adj;
  salvataggio.luci = scooter.luci;
  salvataggio.look = scooter.look;

  if (salvataggio.mount) {
    for (const tipo in PARTS) {
      salvataggio.mount[tipo] = salvataggio.mount[tipo] || diSerie(tipo, salvataggio.mount.m);
    }
  }
}

function coloreCerchi(modello) {
  return (
    MODELLI[modello].rim ||
    (modello === 'zip' || isRun(modello) || is4(modello) ? '#17181a' : '#c9ccd0')
  );
}

function nuovoScooter(modello, daUsare) {
  const montaggio = { m: modello, pil: { ...PIL0, ...salvataggio.mount.pil } };

  for (const tipo in PARTS) {
    montaggio[tipo] = MODELLI[modello].mount?.[tipo] || diSerie(tipo, modello);

    if (!salvataggio.owned[tipo].includes(montaggio[tipo])) {
      salvataggio.owned[tipo].push(montaggio[tipo]);
    }
  }

  // lo scooter appena consegnato ha i pezzi nuovi
  for (const tipo of Usura.tipi(montaggio)) {
    Usura.imposta(montaggio, tipo, 1);
  }

  salvataggio.garage.push({
    n: '',
    mount: montaggio,
    adj: {},
    luci: {},
    look: { f: 1, r: 1, c: [...MODELLI[modello].c], rim: coloreCerchi(modello) },
  });

  if (daUsare) {
    riponiScooter();
    usaScooter(salvataggio.garage.length - 1);
  }
}

const nomeScooter = scooter => scooter.n || MODELLI[scooter.mount.m]?.n || 'Zip SP';

// Premi speciali: Sfera a chi batte Ercole, Runner a chi lo batte su due strade diverse. Chi aveva
// vinto dei titoli nel vecchio campionato li tiene
function preparaTrofeo(scooter, modello) {
  const premio = TROFEI[modello];
  const lavorazioni = Object.fromEntries(
    Object.entries(LUCI).map(([voce, luce]) => [voce, luce.best]),
  );
  scooter.tr = modello;
  scooter.n = scooter.n || premio.n;
  scooter.mount = { m: modello, pil: scooter.mount.pil, ...premio.mount, lu: lavorazioni };
  scooter.adj = {};
  scooter.luci = { ...scooter.luci, [premio.mount.cil]: { ...lavorazioni } };

  for (const voce in premio.mount) {
    if (!salvataggio.owned[voce].includes(premio.mount[voce])) {
      salvataggio.owned[voce].push(premio.mount[voce]);
    }
  }
}

function assegnaTrofeo(modello) {
  nuovoScooter(modello);
  const scooter = salvataggio.garage.at(-1);
  preparaTrofeo(scooter, modello);
  scooter.look.c = [...TROFEI[modello].c];

  if (!salvataggio.vinti.includes(modello)) {
    salvataggio.vinti.push(modello);
  }
}

// Gli scooter del proprietario, con le misure migliori (js/engine.js, taratura). Arrivano con il
// suo codice e non si vendono: se ci sono già non si aggiungono
const MIEI = {
  l115: {
    n: 'LMR 115',
    c: ['#101820', '#ff3b12', '#f4f4f0'],
    cl: 8600,
    mount: { car: 'rclmr', carb: 'v39' },
  },
  s6rt: {
    n: 'Stage6 R/T 70',
    c: ['#141414', '#b9e51e', '#f4f4f0'],
    cl: 9600,
    mount: { car: 'fire', carb: 'c30' },
  },
  ottica: {
    n: 'Ottica Vaccaro',
    l: LIVREA_OTTICA,
    c: LIVERIES.find(livrea => livrea.l === LIVREA_OTTICA).c,
    cil: 'l115',
    cl: 8600,
    mount: { car: 'rclmr', carb: 'v39' },
  },
  tcr4: {
    m: 'phantom',
    n: 'Phantom 4 cilindri',
    c: MODELLI.phantom.c,
    mount: { car: 'fire' },
  },
  tmax: {
    m: 'tmax560',
    n: 'TMAX da record',
    c: ['#101114', '#ff3b12', '#d9a520'],
    pronto: TMAX_RECORD,
  },
  // stessi pezzi, sulla Linea regolato per tenere il motore più fresco
  tmax2: {
    m: 'tmax560',
    n: '',
    c: ['#7a1fd1', '#1b1b1e', '#ff5a36'],
    pronto: {
      mount: TMAX_RECORD.mount,
      adj: {
        drag: TMAX_RECORD.adj.drag,
        linea: {
          mix: 3,
          sq: 0.6,
          bst: 1.5,
          jet: 178,
          pil: 98,
          spi: 4,
          adv: 17,
          vc: 33.75,
          zp: 3,
          zs: 2,
          rol: 19,
          mol: 0,
          cl: 5900,
          fp: 5,
          fd: 5,
          rp: 5,
          rd: 5,
          alt: 20,
          pf: 2.2,
          pr: 2.2,
          bb: 70,
        },
      },
    },
  },
  // oltre il tetto di potenza, solo per chi gestisce il gioco: vedi fuoriRegola in js/maxi.js
  tmax3: {
    m: 'tmax560',
    n: '',
    c: ['#e8eaec', '#17181a', '#1f6fd6'],
    fr: 1,
    pronto: {
      mount: TMAX_RECORD.mount,
      adj: {
        drag: {
          mix: 4,
          sq: 0.5,
          bst: 1.9,
          jet: 200,
          pil: 100,
          spi: 3,
          adv: 10,
          vc: 33,
          zp: 1,
          zs: 4,
          rol: 13.5,
          mol: 0,
          cl: 5700,
          fp: 0,
          fd: 3,
          rp: 3,
          rd: 7,
          alt: 20,
          pf: 2.2,
          pr: 2.2,
          bb: 70,
        },
        linea: {
          mix: 4,
          sq: 0.6,
          bst: 1.9,
          jet: 192,
          pil: 99,
          spi: 5,
          adv: 13,
          vc: 30.75,
          zp: 3,
          zs: 0,
          rol: 13.5,
          mol: 0,
          cl: 6900,
          fp: 10,
          fd: 3,
          rp: 5,
          rd: 6,
          alt: 20,
          pf: 2.2,
          pr: 2.2,
          bb: 70,
        },
      },
    },
  },
};

// il codice di sempre porta questi, gli altri codici uno scooter solo
const MIEI_BASE = ['l115', 's6rt', 'tcr4'];
const cilindroMio = id => MIEI[id].cil || id;

const MONTAGGIO_MIO = {
  ...CORSA,
  lam: 'vf3',
  mar: 'lsc',
  acc: 'pvl',
  ela: 'rec',
  rin: 'bie',
  oil: 'm800',
  ben: 'race',
  raf: 'max',
  alb: 'l39',
  var: 'lcvt',
  fri: 'stc',
  gom: 'pmt',
  aer: 'record',
  zav: 'z20',
};

function regolaMio(scooter) {
  const { pronto } = MIEI[scooter.mio];

  if (pronto) {
    scooter.adj = structuredClone(pronto.adj);
    return;
  }

  const cilindro = part('cil', cilindroMio(scooter.mio));
  const T = taratura(cilindro);
  scooter.adj = {};

  for (const percorso of RETTI) {
    // il 4 cilindri non ha misure segrete: lo regola il meccanico
    if (!T) {
      scooter.adj[percorso.id] = autoSetup(scooter.mount, percorso);
      continue;
    }

    scooter.adj[percorso.id] = {
      ...baseSetup(scooter.mount, percorso),
      vc: +(Math.round(camera(cilindro, T.rc, T.sq) / 0.05) * 0.05).toFixed(2),
      sq: T.sq,
      adv: T.adv,
      rol: T.rol,
      mol: T.mol[0],
      zp: T.zp,
      zs: T.zs,
      cl: MIEI[scooter.mio].cl,
    };
  }
}

// Li aggiunge se mancano e li rimette a punto se erano stati cambiati. false: garage pieno
function scooterMiei(quali = MIEI_BASE) {
  riponiScooter();
  const trova = id => salvataggio.garage.find(scooter => scooter.mio === id);
  const mancano = quali.filter(id => !trova(id));

  if (salvataggio.garage.length + mancano.length > 14) {
    return false;
  }

  for (const id of mancano) {
    nuovoScooter(MIEI[id].m || 'zip');
    const scooter = salvataggio.garage.at(-1);
    Object.assign(scooter, { mio: id, n: MIEI[id].n });
    scooter.look.c = [...MIEI[id].c];
    scooter.look.l = MIEI[id].l || 0;
  }

  for (const id of quali) {
    const scooter = trova(id);
    const { pronto } = MIEI[id];
    const cil = pronto ? pronto.mount.cil : cilindroMio(id);
    const [sc, la, tr, bo] = taratura(part('cil', cil))?.mm || [0, 0, 0, 0];
    const pezzi = pronto ? pronto.mount : { ...MONTAGGIO_MIO, ...MIEI[id].mount, cil };
    Object.assign(scooter.mount, pezzi, { lu: { sc, la, tr, bo } });

    if (MIEI[id].fr) {
      scooter.mount.fr = 1;
    }

    delete scooter.mount.rotto;
    scooter.luci = { ...scooter.luci, [cil]: { sc, la, tr, bo } };

    for (const tipo in pezzi) {
      if (!salvataggio.owned[tipo]?.includes(pezzi[tipo])) {
        (salvataggio.owned[tipo] ||= []).push(pezzi[tipo]);
      }
    }

    regolaMio(scooter);

    // appena consegnato ha i pezzi nuovi
    if (mancano.includes(id)) {
      for (const tipo of Usura.tipi(scooter.mount)) {
        Usura.imposta(scooter.mount, tipo, 1);
      }
    }
  }

  usaScooter(quali.length === 1 ? salvataggio.garage.indexOf(trova(quali[0])) : salvataggio.sc);
  salva();
  return true;
}

// Rivendita: 60% del prezzo in concessionaria, i premi hanno un valore fisso. I ricambi restano in
// magazzino
const valoreRivendita = scooter =>
  Math.max(
    50,
    (scooter.tr
      ? TROFEI[scooter.tr].vale
      : Math.round((MODELLI[scooter.mount.m].price || 2000) * 0.06) * 10) -
      costoGuasto(scooter.mount),
  );

function vendiScooter() {
  const indice = salvataggio.sc;
  const scooter = salvataggio.garage[indice];

  if (salvataggio.garage.length < 2 || scooter.mio) {
    return 0;
  }

  const incasso = valoreRivendita(scooter);
  salvataggio.garage.splice(indice, 1);
  salvataggio.money += incasso;
  usaScooter(Math.min(indice, salvataggio.garage.length - 1));
  salva();
  return incasso;
}

function haTrofeo(modello) {
  return salvataggio.garage.some(scooter => scooter.tr === modello);
}

// salvataggio.re: strade su cui Ercole è stato battuto. Restano nel salvataggio anche quelle tolte dal gioco,
// ma per il Runner contano solo le attuali
function stradeVinte() {
  return (salvataggio.re || []).filter(id => RETTI.some(percorso => percorso.id === id)).length;
}

function assegnaPremi() {
  const vinti = [];

  for (const modello in TROFEI) {
    if (
      (salvataggio.titles >= (modello === 'sfera' ? 1 : 2) ||
        (modello === 'sfera' ? (salvataggio.re || []).length : stradeVinte()) >=
          TROFEI[modello].p) &&
      !salvataggio.vinti.includes(modello)
    ) {
      assegnaTrofeo(modello);
      vinti.push(TROFEI[modello].n);
    }
  }

  return vinti;
}

// Migliori tempi: salvataggio.tempi['strada_distanza'], dal più veloce, con i primi 5 di ogni cilindrata
function registraTempo(strada, distanza, nuovoTempo) {
  const tempi = salvataggio.tempi;
  const chiave = strada + '_' + distanza;
  const classifica = [...(tempi[chiave] || []), nuovoTempo].sort((a, b) => a.t - b.t);
  const perCilindrata = {};
  tempi[chiave] = classifica.filter(
    tempoFatto => (perCilindrata[tempoFatto.cc] = (perCilindrata[tempoFatto.cc] || 0) + 1) <= 5,
  );
  return tempi[chiave].includes(nuovoTempo)
    ? 1 + tempi[chiave].filter(tempoFatto => tempoFatto.cc === nuovoTempo.cc).indexOf(nuovoTempo)
    : 0;
}

// I record fatti prima della classifica hanno solo cilindrata e tempo
function sistemaTempi() {
  if (salvataggio.tempi) {
    return;
  }

  salvataggio.tempi = {};

  for (const [chiave, secondi] of Object.entries(salvataggio.drag || {})) {
    const parti = /^(?:([a-z]+)_)?(\d+)_(\d+)$/.exec(chiave);

    if (
      parti &&
      secondi > 0 &&
      RETTI.some(
        percorso => percorso.id === (parti[1] || 'drag') && percorso.dist.includes(+parti[2]),
      )
    ) {
      registraTempo(parti[1] || 'drag', +parti[2], { t: +secondi.toFixed(3), cc: +parti[3] });
    }
  }
}

function sistemaGarage() {
  sistemaTempi();

  if (salvataggio.punta?.st === 'SS624 Palermo–Sciacca') {
    salvataggio.punta.st = 'Ponte a Ponte';
  }

  for (const scooter of salvataggio.garage || []) {
    if (scooter.mount) {
      scooter.mount.pil = { ...PIL0 };
    }
  } // i vecchi salvataggi avevano il pilota regolabile

  if (!Array.isArray(salvataggio.garage) || !salvataggio.garage.length) {
    salvataggio.garage = [{ n: '' }];
    salvataggio.sc = 0;
    riponiScooter();
  }

  salvataggio.sc = clamp(salvataggio.sc | 0, 0, salvataggio.garage.length - 1);
  const inUso = salvataggio.sc;
  salvataggio.vinti = salvataggio.vinti || [];

  // chi aveva vinto i premi quando erano di serie li ritrova preparati
  if (!salvataggio.premiOk) {
    for (const modello in TROFEI) {
      if (salvataggio.vinti.includes(modello) && !haTrofeo(modello)) {
        const scooter = salvataggio.garage.find(scooter => scooter.mount.m === modello);

        if (scooter) {
          preparaTrofeo(scooter, modello);
        }
      }
    }
  }

  salvataggio.premiOk = 1;

  for (let i = 0; i < salvataggio.garage.length; i++) {
    usaScooter(i);
    sistemaMontaggio();
    registraMontati();
    riponiScooter();
  }

  usaScooter(inUso);

  if (salvataggio.sfide === INDICE_ERCOLE && (salvataggio.re || []).length) {
    salvataggio.sfide++;
  }

  assegnaPremi();
}

// Quello che è già montato resta tuo, anche se allora era gratis
function registraMontati() {
  for (const tipo in PARTS) {
    if (
      !salvataggio.owned[tipo].includes(salvataggio.mount[tipo]) &&
      part(tipo, salvataggio.mount[tipo]).id === salvataggio.mount[tipo]
    ) {
      salvataggio.owned[tipo].push(salvataggio.mount[tipo]);
    }
  }
}

let gara = null;
let garage = null;
let cloud = null;
let timerCloud = 0;

let dopoSalva = null; // js/nuvola.js: copia online
let fermaSalva = false; // la pagina si sta riaprendo con altri progressi

// Il gioco aperto in due schede: salva solo l'ultima aperta, altrimenti ognuna cancellerebbe quello
// che è successo nell'altra
const Scheda = {
  io: String(Math.random()).slice(2),
  FILE: 'zip27s',

  avvia() {
    try {
      localStorage.setItem(this.FILE, this.io);
    } catch (e) {}

    addEventListener('storage', evento => {
      if (evento.key === this.FILE) {
        this.mia();
      }
    });
  },

  mia() {
    try {
      const attiva = localStorage.getItem(this.FILE);

      if (!attiva || attiva === this.io) {
        return true;
      }
    } catch (e) {
      return true;
    }

    this.cedi();
    return false;
  },

  cedi() {
    if (fermaSalva) {
      return;
    }

    fermaSalva = true;

    if (gara && !gara.net) {
      gara.paused = true;
    }

    document.getElementById('altra').hidden = false;
    document.querySelector('#altra button').focus();
  },
};

Scheda.avvia();

function salva() {
  if (fermaSalva || !Scheda.mia()) {
    return;
  }

  riponiScooter();
  salvataggio.at = Date.now();
  const testo = JSON.stringify(salvataggio);

  try {
    localStorage.setItem('zip27', sigillo(testo) + testo);
  } catch (e) {}

  dopoSalva?.();

  if (cloud) {
    clearTimeout(timerCloud);
    timerCloud = setTimeout(() => cloud.set({ j: testo }).catch(() => {}), 900);
  }
}

async function avviaCloud() {
  try {
    const [db, utente] = await Promise.all([
      window.claude?.use?.('db'),
      window.claude?.use?.('user'),
    ]);

    if (!db || !utente) {
      return;
    }

    const id = await utente.id();

    if (!id) {
      return;
    }

    const documento = db.doc('data/users/' + id + '/save');
    const istantanea = await documento.get();

    if (istantanea.exists) {
      const dati = JSON.parse(istantanea.data().j);

      if (dati.v === 1 && dati.at > salvataggio.at && !gara) {
        salvataggio = { ...nuovoSalvataggio(), ...dati };
        sistemaGarage();
        salvataggio.posta = null;
        garage.refresh();
        UI.go(UI.pagina);
      }
    } else if (istantanea.metadata?.fromCache) {
      return;
    }

    cloud = documento;
  } catch (e) {}
}

const senzaTarga = montaggio => (montaggio.aer && montaggio.aer !== 'orig' ? 1 : 0); // da "Senza portatarga" in su

const aspettoPilota = () => ({
  ...salvataggio.look,
  m: salvataggio.mount.m,
  cc: classe(),
  tb: salvataggio.mount.tur && salvataggio.mount.tur !== 'no' ? 1 : 0,
  np: senzaTarga(salvataggio.mount),
  zv: part('zav', salvataggio.mount.zav).kg,
  mc: MyChron.montato() ? 1 : 0,
  s: scaricoDi(salvataggio.mount),
  num: salvataggio.num,
  name: salvataggio.name,
  te: okTeam(salvataggio.team),
  ...Squadre.aspettoProva(),
});

const percorsoDi = strada;
const prossimaStrada = () => strada(UI.scelteGara.strada).id;

function regolazioniDi(strada) {
  if (!salvataggio.adj[strada]) {
    salvataggio.adj[strada] = autoSetup(salvataggio.mount, percorsoDi(strada));
  }

  salvataggio.adj[strada].mix ??= part('oil', salvataggio.mount.oil).mix;
  return salvataggio.adj[strada];
}

// Regolazioni del meccanico per una distanza che può non essere quella scelta nel menu
function autoSetupPer(percorso, distanza) {
  const distanzaScelta = UI.scelteGara.distanza;

  try {
    UI.scelteGara.distanza = distanza;
    return autoSetup(salvataggio.mount, percorso);
  } finally {
    UI.scelteGara.distanza = distanzaScelta;
  }
}

// Regolazioni mai toccate a mano: sono ancora quelle del meccanico, per una qualunque delle
// distanze. L'ordine dei campi non conta, il controllo del salvataggio lo cambia
function automatiche(percorso) {
  const regolazioni = salvataggio.adj[percorso.id];

  if (!regolazioni) {
    return true;
  }

  const uguale = ([voce, valore]) => regolazioni[voce] === valore;
  // la distanza cambia solo i rapporti: se è diverso altro non serve provarle tutte
  const { zp, zs, ...resto } = baseSetup(salvataggio.mount, percorso);

  if (!Object.entries(resto).every(uguale)) {
    return false;
  }

  const scelta = distPer(percorso, UI.scelteGara.distanza);
  return [scelta, ...percorso.dist.filter(d => d !== scelta)].some(distanza =>
    Object.entries(autoSetupPer(percorso, distanza)).every(uguale),
  );
}

// Online distanza e strada le sceglie il direttore di gara: le regolazioni mai toccate si rifanno
// per quella distanza, senza cambiare quelle salvate
function regolazioniOnline(percorso, distanza) {
  const regolazioni = regolazioniDi(percorso.id);

  return automatiche(percorso)
    ? { ...regolazioni, ...autoSetupPer(percorso, distanza) }
    : regolazioni;
}

// Con la centralina programmabile benzina e anticipo seguono la pressione; sui carburatori segue
// solo l'anticipo
function cambiaRegolazione(voce, nuovoValore) {
  nuovoValore = Guardia.valoreAmmesso(voce, nuovoValore, salvataggio.mount);

  if (nuovoValore == null) {
    return;
  }

  const regolazioni = regolazioniDi(UI.stradaRegolazioni);
  const percorso = percorsoDi(UI.stradaRegolazioni);
  const montaggio = salvataggio.mount;

  if (voce === 'bst' && (part('acc', montaggio.acc).prog || part('tur', montaggio.tur).ecu)) {
    const idealiPrima = ideals4(montaggio, percorso, regolazioni);
    const idealiDopo = ideals4(montaggio, percorso, { ...regolazioni, bst: nuovoValore });

    const sposta = (altraVoce, numero) => {
      const limiti = adjD(altraVoce);
      regolazioni[altraVoce] = +clamp(numero, limiti.min, limiti.max).toFixed(2);
    };

    sposta('adv', regolazioni.adv + idealiDopo.adv - idealiPrima.adv);

    if (montaggio.m !== 'tmax500') {
      sposta('jet', (regolazioni.jet * idealiDopo.jet) / idealiPrima.jet);
    }
  }

  regolazioni[voce] = nuovoValore;
}

function montaPezzo(tipo, id) {
  const prima = { ...salvataggio.mount };

  // frizione bruciata: montarne un'altra risolve il guasto
  if (tipo === 'fri' && id !== prima.fri && prima.rotto === 'fri') {
    delete salvataggio.mount.rotto;
  }

  salvataggio.mount[tipo] = id;

  if (tipo === 'cil') {
    salvataggio.mount.lu = { ...LU0, ...salvataggio.luci[id] };
    const carter = part('cil', id).car;

    if (carter && salvataggio.mount.car === 'orig' && posseduto('car', carter)) {
      salvataggio.mount.car = carter;
    }

    sistemaMontaggio();
  }

  adeguaRegolazioni(prima);
  salva();

  // sul modello si vede lo scarico montato, e alcuni cilindri hanno il loro
  if (garage && ['aer', 'tur', 'zav', 'cro', 'cil', 'mar'].includes(tipo)) {
    garage.refresh();
  }
}

function impostaLuci(lavorazioni) {
  const prima = { ...salvataggio.mount };
  salvataggio.mount.lu = salvataggio.luci[salvataggio.mount.cil] = lavorazioni;
  adeguaRegolazioni(prima);
  salva();
}

// Le regolazioni seguono lo spostamento dei valori ideali
function adeguaRegolazioni(montaggioPrima) {
  for (const strada in salvataggio.adj) {
    const percorso = percorsoDi(strada);
    const idealiPrima = autoSetup(montaggioPrima, percorso);
    const idealiDopo = autoSetup(salvataggio.mount, percorso);
    salvataggio.adj[strada].mix ??= idealiPrima.mix;

    for (const voce of ['mix', 'jet', 'pil', 'vc', 'rol', 'cl', 'pf', 'pr', 'adv', 'bst']) {
      if (idealiDopo[voce] == null) {
        continue;
      }

      const limiti = adjD(voce);
      salvataggio.adj[strada][voce] ??= idealiPrima[voce] ?? idealiDopo[voce];
      salvataggio.adj[strada][voce] = +clamp(
        montaggioPrima.tur !== salvataggio.mount.tur && ['jet', 'adv', 'bst', 'vc'].includes(voce)
          ? idealiDopo[voce]
          : salvataggio.adj[strada][voce] + idealiDopo[voce] - idealiPrima[voce],
        limiti.min,
        limiti.max,
      ).toFixed(2);
    }

    const regolazioni = salvataggio.adj[strada];
    const modello = salvataggio.mount.m;
    const rapportoPrima = totale(idealiPrima.zp, idealiPrima.zs, modello);
    const rapportoDopo = totale(idealiDopo.zp, idealiDopo.zs, modello);

    if (rapportoPrima !== rapportoDopo) {
      const rapporti = vicina(
        (totale(regolazioni.zp, regolazioni.zs, modello) * rapportoDopo) / rapportoPrima,
        modello,
      );
      regolazioni.zp = rapporti.zp;
      regolazioni.zs = rapporti.zs;
    }
  }
}

const prezzo = importo => (importo ? euro(importo) : 'Di serie');

// Il cilindro da solo può non bastare: quanto costa il carter più economico che lo accetta
const serveCarter = cilindro => {
  const altri = mancanti(cilindro);

  if (altri.length) {
    return (
      `<small class="manca">Servono anche: ` +
      altri.map(([, pezzo]) => `${pezzo.name}, ${euro(pezzo.price)}`).join('; ') +
      `. Totale ${euro(costoTotale('cil', cilindro))}</small>`
    );
  }

  if (is4(salvataggio.mount.m) || conMarce(salvataggio.mount.m) || carterPer(cilindro)) {
    return '';
  }

  const prezzi = PARTS.car.items
    .filter(
      carter => adatto('car', carter, cilindro) && (!carter.x || salvataggio[carter.x] !== false),
    )
    .map(carter => carter.price);

  return prezzi.length
    ? `<small class="manca">Serve anche un carter adatto: da ${euro(Math.min(...prezzi))}</small>`
    : '';
};

const euro = importo => importo.toLocaleString('it-IT') + ' €';
const app = document.getElementById('app');

const avvisoSalvataggio = () =>
  Conto.nick
    ? `Garage, motori, ricambi, soldi e tempi sono salvati anche online con il nickname ` +
      `${Conto.nick}. Li ritrovi su qualsiasi dispositivo con email e password.`
    : 'I progressi sono salvati solo in questo browser. Se cancelli la cronologia con i ' +
      'dati dei siti, perdi tutto: soldi, scooter, ricambi e record.' +
      (Conto.attivo
        ? ' Registra un nickname: quello che hai già resta com’è e viene salvato anche online.'
        : '');

// canale con gli annunci delle uscite; lo stesso indirizzo è nell'avviso iniziale di index.html
const CANALE = 'https://t.me/maleossazp';

const pulsante = (azione, testo, classe = '', dato = '') =>
  `<button class="${classe}" data-a="${azione}"${dato !== '' ? ` data-v="${esc(dato)}"` : ''}>${testo}</button>`;

const scelte = (azione, voci, attuale) =>
  `<div class="seg" role="group">` +
  voci
    .map(
      ([dato, testo]) =>
        `<button data-a="${azione}" data-v="${dato}" aria-pressed="${String(dato) === String(attuale)}">` +
        `${testo}</button>`,
    )
    .join('') +
  `</div>`;

const intestazione = (titolo, aggiunta = '') =>
  `<header>${pulsante('go', 'Indietro', 'back', 'home')}<h1>${titolo}</h1>${aggiunta}</header>`;

const UI = {
  pagina: 'home',
  stradaRegolazioni: null,

  go(pagina) {
    // chi non può ancora giocare trova solo l'ingresso (js/porta.js)
    if (Porta.ferma(pagina)) {
      pagina = 'porta';
    }

    if (pagina !== 'squadra') {
      Squadre.chiudiProva();
    }

    if (pagina !== 'garage') {
      this.confermaVendita = 0;
    }

    if (this.pagina === 'garage' && pagina !== 'garage' && garage) {
      garage.refresh();
    }

    this.pagina = pagina;

    if (garage) {
      garage.auto = pagina !== 'officina';
    }

    app.hidden = false;
    app.className = 's-' + pagina;
    app.innerHTML = this[pagina]();

    if (pagina === 'officina') {
      this.dopo();
    }

    if (pagina === 'piazza') {
      Piazza.apri();
    }

    if (pagina === 'gestione') {
      Gestione.apri();
    }

    if (pagina === 'amici') {
      Amici.cercato = '';
      Gestione.fai(() => Amici.apri());
    }

    const pannello = app.querySelector('.panel');

    if (pannello) {
      pannello.scrollTop = 0;
    }
  },

  ridisegna() {
    const vecchioPannello = app.querySelector('.scroller');
    const scorrimento = vecchioPannello ? vecchioPannello.scrollTop : 0;
    const attivo = document.activeElement?.id;
    app.innerHTML = this[this.pagina]();
    const nuovoPannello = app.querySelector('.scroller');

    if (nuovoPannello) {
      nuovoPannello.scrollTop = scorrimento;
    }

    if (this.pagina === 'officina') {
      this.dopo();
    }

    if (attivo) {
      document.getElementById(attivo)?.focus();
    }
  },

  home() {
    return (
      `<section class="panel home"><h1>Maleossa ZP <small>Versione ${VERSIONE_GIOCO}</small></h1>` +
      `<p>Drag race tra scooter: strade vere, dodici sfidanti, soldi in palio.</p>\n    ` +
      Avviso.riquadro() +
      (salvataggio.persa && !gara
        ? `<div class="dono"><p>L’ultima gara si è interrotta dopo il verde: la puntata di ` +
          `${euro(salvataggio.persa)} è persa.</p>${pulsante('persaletta', 'Ho capito')}</div>`
        : '') +
      `<nav>` +
      (Recupero.vecchio && !salvataggio.da26
        ? pulsante(
            'recupera',
            `Recupera i progressi di prima<small>${euro(Recupero.vecchio.money)} e ` +
              `${Recupero.scooter(Recupero.vecchio).length} scooter</small>`,
            'main',
          )
        : '') +
      pulsante(
        'go',
        `Drag race<small>${strada(this.scelteGara.strada).breve}</small>`,
        'main',
        'drag',
      ) +
      pulsante('go', `Officina<small>${euro(salvataggio.money)} in cassa</small>`, '', 'officina') +
      pulsante(
        'go',
        `Garage<small>${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}</small>`,
        '',
        'garage',
      ) +
      pulsante(
        'go',
        `Team corsa<small>` + esc(ilMioTeam()?.n || 'Scegli la squadra o crea la tua') + `</small>`,
        '',
        'team',
      ) +
      pulsante(
        'go',
        `Nickname<small>` +
          (Nuvola.scelta
            ? 'Scegli quali progressi tenere'
            : Conto.daSistemare
              ? 'Email da sistemare'
              : Conto.nick
                ? esc(Conto.nick)
                : Conto.sospeso?.conferma
                  ? 'Conferma l’email'
                  : 'Salva garage e tempi') +
          `</small>`,
        '',
        'nick',
      ) +
      `${pulsante('go', 'Migliori tempi', '', 'tempi')}${pulsante('go', 'Online', '', 'online')}` +
      pulsante('go', 'Piazza<small>Chatta con tutti</small>', '', 'piazza') +
      `${pulsante('go', 'Piloti', '', 'piloti')}${pulsante('go', 'Codici', '', 'codici')}` +
      `${pulsante('go', 'Opzioni', '', 'opzioni')}` +
      (Capo.suo()
        ? pulsante(
            'go',
            `Gestione<small>${
              Amici.richieste.length ? Amici.richieste.length + ' in attesa' : 'Solo per te'
            }</small>`,
            Amici.richieste.length ? 'main' : '',
            'gestione',
          )
        : '') +
      `<a class="tg" href="${CANALE}" target="_blank" rel="noopener">Seguici su Telegram` +
      `<small>Nuovi veicoli, ricambi e tracciati</small></a></nav><footer>` +
      `${WEB ? '' : '<claude-share></claude-share> '}Gioco amatoriale non ufficiale, senza ` +
      `legami con le marche citate. ` +
      `<button class="link" data-a="go" data-v="privacy">Privacy e regole</button></footer></section>`
    );
  },

  garage() {
    const modelloInUso = salvataggio.mount.m;
    const percorso = percorsoDi(this.stradaRegolazioni || prossimaStrada());
    const q = (n, modello, x) => `<li><span>${n}</span>${modello}${x || ''}</li>`;
    return (
      `<section class="panel">` +
      intestazione('Garage', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller"><h3>I tuoi scooter</h3><div class="sfide">` +
      salvataggio.garage
        .map((scooter, indice) => {
          const cilindro = part('cil', scooter.mount.cil);
          const inUso = indice === salvataggio.sc;
          // con le regolazioni di quello scooter, come in Officina e in gara
          const { adj } = inUso ? salvataggio : scooter;
          const prestazioni = calc(
            Usura.monta(scooter.mount),
            adj?.[percorso.id] || autoSetup(scooter.mount, percorso),
            percorso,
          );
          return (
            `<button data-a="usa" data-v="${indice}" aria-pressed="${inUso}"><b>${esc(nomeScooter(scooter))}</b><em>` +
            `${picco(prestazioni).toFixed(1).replace('.', ',')} CV</em><small>` +
            `${scooter.n ? MODELLI[scooter.mount.m].n + '. ' : ''}` +
            (prestazioni.fuori ? 'Fuori regolamento. ' : '') +
            `${cilindro.name}, ${Math.round(prestazioni.mass - pesoPil(scooter.mount))} kg. ` +
            (scooter.mount.rotto ? '<b>' + GUASTI[scooter.mount.rotto][0] + '.</b> ' : '') +
            `${inUso ? 'In uso' : 'Tocca per usarlo'}</small></button>`
          );
        })
        .join('') +
      `</div>\n      ` +
      `<div class="cols"><label>Soprannome dello scooter in uso` +
      `<input id="scn" data-i="scn" maxlength="18" placeholder="${MODELLI[modelloInUso].n}" ` +
      `value="${esc(salvataggio.garage[salvataggio.sc].n || '')}" autocomplete="off"></label></div>` +
      `<div class="row">` +
      pulsante('go', 'Vai in Officina', 'main', 'officina') +
      (salvataggio.garage.length < 2 || salvataggio.garage[salvataggio.sc].mio
        ? ''
        : this.confermaVendita
          ? pulsante(
              'vendi',
              'Conferma: vendi a ' + euro(valoreRivendita(salvataggio.garage[salvataggio.sc])),
              'buy',
              '1',
            ) + pulsante('vendi', 'Annulla', '', '0')
          : pulsante(
              'vendi',
              'Vendi a ' + euro(valoreRivendita(salvataggio.garage[salvataggio.sc])),
            )) +
      `</div><p class="fine">` +
      (salvataggio.garage.length < 2
        ? 'Per venderlo devi averne almeno un altro. '
        : this.confermaVendita
          ? 'I ricambi montati restano tuoi, le regolazioni si perdono. '
          : '') +
      `Ogni scooter ha il suo montaggio, le sue regolazioni e la sua livrea. I ricambi che ` +
      `possiedi si montano su tutti, tranne motore e trasmissione dei Runner e tutti i ` +
      `ricambi di SH, TMAX, Smallframe e Largeframe, che hanno un catalogo loro.</p>\n      ` +
      `<h3>Concessionaria</h3><ul class="parts">` +
      Object.entries(MODELLI)
        .filter(([, modello]) => modello.price)
        .map(
          ([id, modello]) =>
            `<li><span>${modello.n}<small>${modello.d} ${modello.mount ? 'Pronto gara' : 'Di serie'}, ${modello.cc || 50} cc.</small></span>` +
            `${pulsante('vedi', 'Guarda', '', id)}` +
            pulsante(
              'prendi',
              euro(modello.price),
              salvataggio.money < modello.price ? 'no' : 'buy',
              id,
            ) +
            `</li>`,
        )
        .join('') +
      `</ul>\n      ` +
      `<h3>Premi speciali</h3><ul class="parts">` +
      Object.entries(TROFEI)
        .map(
          ([id, modello]) =>
            `<li><span>${modello.n}<small>${modello.d} <b>` +
            (salvataggio.vinti.includes(id)
              ? 'È tuo.'
              : modello.p === 1
                ? 'Lo vinci battendo ' + SFIDANTI[INDICE_ERCOLE].name + ' in una sfida a soldi.'
                : 'Lo vinci battendo ' +
                  SFIDANTI[INDICE_ERCOLE].name +
                  ' su ' +
                  modello.p +
                  ' strade diverse: ' +
                  stradeVinte() +
                  ' fatte.') +
            `</b></small></span>${pulsante('vedi', 'Guarda', '', 't:' + id)}</li>`,
        )
        .join('') +
      `</ul></div></section>`
    );
  },

  piloti() {
    return (
      `<section class="panel">${intestazione('Piloti')}<div class="scroller">` +
      `<p>I campioni di oggi e delle stagioni passate. Li sfidi nel Tabellone a 8 e nel ` +
      `Duello.</p><ul class="riders">` +
      RIDERS.map(
        pilota =>
          `<li><i style="background:linear-gradient(100deg,${pilota.c[0]} 55%,${pilota.c[1]} 55% ` +
          `80%,${pilota.c[2]} 80%);color:${inkOn(pilota.c[0])}">${pilota.num}</i><span><b>${pilota.name}</b>` +
          `${pilota.note}</span></li>`,
      ).join('') +
      `</ul><p class="fine">Titoli e piazzamenti vengono da siti dei Trofei Malossi, ` +
      `Motosprint, SportParma e RollingSteel. Numeri di gara, colori e abilità sono ` +
      `inventati per il gioco, tranne il 46 e la livrea 1997 di ` +
      `Sanchini.</p></div></section>`
    );
  },

  opzioni() {
    const opzioni = salvataggio.opt;
    const suonoUtente = Snd.user;
    return (
      `<section class="panel">${intestazione('Opzioni')}<div class="scroller">` +
      `<h3>Aiuti alla guida</h3>` +
      scelte(
        'assist',
        [
          [0, 'Pieni'],
          [1, 'Medi'],
          [2, 'Nessuno'],
        ],
        opzioni.assist,
      ) +
      `<p class="fine">` +
      [
        'Frenata assistita, controllo della tenuta e impennata limitata.',
        'Correzione leggera: non ti ribalti, ma col gas spalancato la ruota resta su e perdi ' +
          'tempo.',
        'Tutto in mano tua: oltre il punto di equilibrio ti ribalti. Gas, freno e peso del ' +
          'corpo.',
      ][opzioni.assist] +
      ' ' +
      [
        'Sugli scooter a marce il cambio è automatico.',
        'Sugli scooter a marce cambi tu; la frizione lavora da sola.',
        'Sugli scooter a marce usi anche la frizione: tieni premuto per cambiare, lascia per ' +
          'ripartire.',
      ][opzioni.assist] +
      `</p>\n      ` +
      `<h3>Grafica</h3>` +
      scelte(
        'gfx',
        [
          ['auto', 'Automatica'],
          ['bassa', 'Bassa'],
          ['media', 'Media'],
          ['alta', 'Alta'],
        ],
        opzioni.gfx,
      ) +
      `<p class="fine">La risoluzione si abbassa da sola se i fotogrammi calano. Vale ` +
      `dalla prossima gara.</p>` +
      scelte(
        'mosso',
        [
          [0, 'Movimento pieno'],
          [1, 'Ridotto'],
        ],
        ridotto() ? 1 : 0,
      ) +
      `<p class="fine">Riguarda la sfocatura ai bordi oltre gli 80 km/h e la vibrazione ` +
      `della camera.</p><h3>Riprese prima del via e all'arrivo</h3>` +
      scelte(
        'cine',
        [
          [1, 'Sì'],
          [0, 'No'],
        ],
        opzioni.cine === 0 ? 0 : 1,
      ) +
      `<p class="fine">Si saltano con un tocco. Per ora solo su Ponte a Ponte.</p>` +
      scelte(
        'fps',
        [
          [0, 'Nascondi fps'],
          [1, 'Mostra fps'],
        ],
        opzioni.fps ? 1 : 0,
      ) +
      `<h3>Loghi dei team degli altri</h3>` +
      scelte(
        'loghi',
        [
          [1, 'Mostra'],
          [0, 'Nascondi'],
        ],
        opzioni.loghi === 0 ? 0 : 1,
      ) +
      `\n      ` +
      `<h3><label for="vol">Volume</label></h3>` +
      `<input type="range" id="vol" data-i="vol" min="0" max="1" step=".05" ` +
      `value="${opzioni.vol}">\n      <h3>Suono del motore</h3>` +
      scelte(
        'snd',
        [
          ['synth', 'Quello del gioco'],
          ['user', 'Registrazione vera'],
        ],
        suonoUtente ? Snd.mode : 'synth',
      ) +
      `\n      ` +
      `<p class="fine">Per usare un suono vero, carica un audio o un video che hai ` +
      `registrato in pista (mp3, wav, mp4). Il gioco sceglie il tratto più pulito e lo ` +
      `intona sui giri. Il file resta sul tuo dispositivo.</p>\n      ` +
      `<label class="file">Carica audio o video` +
      `<input type="file" id="sfile" accept="audio/*,video/mp4,video/webm" ` +
      `data-i="sfile"></label><p id="smsg" role="status">` +
      `${suonoUtente ? 'In uso: ' + esc(suonoUtente.name) : ''}</p>\n      ` +
      (suonoUtente
        ? `<label for="srpm">Giri nel tratto registrato: <output id="srpmo">` +
          `${Math.round(suonoUtente.rpm)}</output></label>` +
          `<input type="range" id="srpm" data-i="srpm" min="3000" max="15000" step="50" ` +
          `value="${Math.round(suonoUtente.rpm)}">` +
          (Snd.src
            ? `<label for="sat">Punto del file: <output id="sato">` +
              `${(suonoUtente.at || 0).toFixed(1).replace('.', ',')} s</output></label>` +
              `<input type="range" id="sat" data-i="sat" min="0" ` +
              `max="${Math.max(0.1, (suonoUtente.len || 1) - 1).toFixed(1)}" step=".1" ` +
              `value="${(suonoUtente.at || 0).toFixed(1)}">`
            : '')
        : '') +
      `<div class="row">${pulsante('rev', 'Senti il motore')}</div>${this.taratura()}\n      ` +
      `\n      ` +
      `<h3>Comandi</h3><p class="fine">Dopo la partenza il gas resta aperto anche se lo lasci. ` +
      `Il freno lo chiude: per riaprirlo premi di nuovo il gas.</p><dl><dt>Tastiera</dt>` +
      `<dd>Frecce o WASD, Q peso indietro, E peso avanti, C cambia visuale, P pausa. Scooter a marce: X o K marcia più, Z o J marcia ` +
      `meno, F o L frizione</dd>` +
      `<dt>Gamepad</dt><dd>Levetta sinistra: di lato piega, su e giù sposta il peso. ` +
      `Grilletti per gas e freno, Y visuale, Start pausa. Scooter a marce: RB marcia più, LB ` +
      `marcia meno, X frizione</dd><dt>Telefono</dt>` +
      `<dd>Joystick a sinistra: di lato piega, su peso avanti, giù peso indietro. Pulsanti ` +
      `a destra; le marce a sinistra, sopra il joystick. Meglio in orizzontale</dd></dl>\n      ` +
      `<h3>Salvataggio</h3><p>${esc(avvisoSalvataggio())}` +
      (Conto.nick ? '' : ' Anche in navigazione privata non resta nulla dopo la chiusura.') +
      `</p><div class="row">` +
      (this.confermaReset
        ? pulsante(
            'reset',
            Conto.nick ? 'Conferma: azzera i progressi, anche online' : 'Conferma: cancella tutto',
            'bad',
          ) + pulsante('unsure', 'Annulla')
        : pulsante('sure', 'Ricomincia da zero')) +
      `</div>` +
      (Conto.nick
        ? `<p class="fine">Azzera soldi, garage e record. Nickname, email e tempi in classifica ` +
          `restano: per eliminare anche quelli vai in Nickname.</p>`
        : '') +
      `<div class="row">${pulsante('go', 'Privacy e regole', '', 'privacy')}</div></div></section>`
    );
  },

  taratura() {
    const cilindrata = this.cilindrataTaratura || voce();
    const timbri = salvataggio.timbro || {};
    const tarata = timbri[cilindrata];
    return (
      `<h3>Tara il suono su un video</h3>` +
      `<p class="fine">Il gioco ascolta 10 secondi di uno scooter vero e copia il timbro ` +
      `sulla cilindrata scelta. Serve un’accelerata senza musica né voci. L’audio non ` +
      `viene salvato.</p>` +
      scelte(
        'tcc',
        [50, 70, 80, 94, 95, 100, 115, 125, 160, 180, 300, 344, 500, 560].map(cc => [
          cc,
          cc + ' cc' + (timbri[cc] ? ' ✓' : ''),
        ]),
        cilindrata,
      ) +
      `\n      ` +
      `<div class="row">` +
      (Tara.puo() ? pulsante('tscheda', 'Ascolta una scheda', 'main') : '') +
      (Tara.mic() ? pulsante('tmic', 'Ascolta dal microfono') : '') +
      `${pulsante('tprova', 'Prova il ' + cilindrata + ' cc')}` +
      `${tarata ? pulsante('tvia', 'Togli taratura') : ''}</div>\n      <p class="fine">` +
      (Tara.puo()
        ? 'Apri il video in un’altra scheda e fallo partire. Poi premi il pulsante, scegli ' +
          'quella scheda e attiva la condivisione dell’audio.'
        : 'Fai suonare il video su un altro dispositivo vicino al microfono. Dal computer, con ' +
          'Chrome o Edge, puoi ascoltare direttamente la scheda del video.') +
      `</p><p id="tmsg" role="status">${tarata ? 'Taratura del ' + cilindrata + ' cc attiva.' : ''}</p>` +
      (Object.keys(timbri).length
        ? `<div class="row">` + pulsante('tcopia', 'Copia il codice delle tarature') + `</div>`
        : '')
    );
  },

  async tara(sorgente) {
    if (this.taraturaInCorso) {
      return;
    }

    this.taraturaInCorso = 1;
    const cilindrata = this.cilindrataTaratura || voce();

    const mostra = testo => {
      const elemento = document.getElementById('tmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    mostra('Scegli cosa ascoltare…');
    let esito;

    try {
      const risultato = await Tara.ascolta(sorgente, cilindrata, secondi =>
        mostra('Ascolto il motore… ' + Math.max(0, secondi)),
      );
      esito = risultato.sicuro
        ? `Fatto: ${cilindrata} cc tarato, motore sentito tra ${Math.round(risultato.da / 100) * 100} ` +
          `e ${Math.round(risultato.a / 100) * 100} giri.`
        : `${cilindrata} cc tarato, ma il motore si distingueva poco: se non ti convince, riprova con ` +
          `un tratto più pulito.`;
    } catch (e) {
      esito =
        e.message === 'muto'
          ? 'Manca l’audio: riprova e attiva la condivisione dell’audio della scheda.'
          : e.message === 'silenzio'
            ? 'Non sento niente: controlla che il video stia suonando.'
            : e.name === 'NotAllowedError'
              ? 'Permesso negato o annullato. Dentro Claude può essere bloccato: usa il gioco dal ' +
                'link web.'
              : 'Ascolto non riuscito su questo browser. Prova con Chrome o Edge dal computer.';
    }

    this.taraturaInCorso = 0;

    if (gara) {
      return;
    }

    if (this.pagina === 'opzioni') {
      const pannello = app.querySelector('.scroller');
      const scorrimento = pannello.scrollTop;
      this.ridisegna();
      app.querySelector('.scroller').scrollTop = scorrimento;
      mostra(esito);
    }
  },

  luci() {
    const lavorazioni = salvataggio.mount.lu || LU0;
    return (
      `<p class="fine">Lavori su: <b>` +
      `${part('cil', salvataggio.mount.cil).name}</b>. Ogni cilindro conserva la sua lavorazione.` +
      (part('cil', salvataggio.mount.cil).pronto
        ? ' Questo esce già con le luci a misura di gara: allargarle ancora toglie cavalli.'
        : '') +
      `</p>` +
      `<div id="fasi">${this.fasi()}</div>` +
      Object.entries(LUCI)
        .map(
          ([voce, luce]) =>
            `<div class="adj"><label for="l-${voce}">${this.nomeLuce(voce)}<output id="lo-${voce}">` +
            `${this.testoMillimetri(lavorazioni[voce])}</output></label><div>` +
            `<button data-a="lnud" data-v="${voce},-1" aria-label="${this.nomeLuce(voce)}: meno">−</button>` +
            `<input type="range" id="l-${voce}" data-i="luce" data-k="${voce}" min="0" max="${luce.max}" ` +
            `step="${luce.step}" value="${lavorazioni[voce]}">` +
            `<button data-a="lnud" data-v="${voce},1" aria-label="${this.nomeLuce(voce)}: più">+</button></div>` +
            `<small>${luce.tip}</small></div>`,
        )
        .join('')
    );
  },

  pilota() {
    return (
      `<h3>Chi guida</h3><p>Pilota da ${pesoPil(salvataggio.mount)} kg, alto ${PIL0.cm} cm. Misure ` +
      `fisse.</p>`
    );
  },

  dati() {
    const regolazioni = regolazioniDi(this.stradaRegolazioni);
    const cilindro = part('cil', salvataggio.mount.cil);
    const formatta = (numero, decimali = 2) => numero.toFixed(decimali).replace('.', ',');

    if (this.reparto === 'testa') {
      const rapporto = compressione(cilindro, regolazioni, salvataggio.mount.lu || LU0);
      return (
        `<div><b>${formatta(rapporto.rc, 1)}:1</b>compressione geometrica</div>` +
        (cil4(cilindro)
          ? `<div><b>${formatta(ideals4(salvataggio.mount, percorsoDi(this.stradaRegolazioni), regolazioni).rcMax, 1)}:1</b>limite prima che ` +
            `detoni</div>`
          : `<div><b>${formatta(rapporto.eff, 1)}:1</b>effettiva, a scarico chiuso</div>`) +
        `<div><b>${formatta(rapporto.vs * (cil4(cilindro) ? 1 : cilindro.n || 1), 1)}</b>cc di cilindrata</div><div><b>` +
        `${formatta(rapporto.vt)}</b>cc sopra il pistone</div>`
      );
    }

    if (this.reparto === 'assetto') {
      const prestazioni = calc(
        Usura.monta(salvataggio.mount),
        regolazioni,
        percorsoDi(this.stradaRegolazioni),
      );
      const forza = spinta(prestazioni);
      const interasse = 1.2 * (1 + (MODELLI[salvataggio.mount.m].wl - 1) * 0.6);
      return (
        `<div><b>${formatta(forza / G)} g</b>spinta massima in partenza</div><div><b>` +
        `${formatta(prestazioni.wl / G)} g</b>oltre, si impenna</div><div><b>` +
        (forza > prestazioni.wl * 1.35
          ? 'Molto'
          : forza > prestazioni.wl * 1.04
            ? 'Sì'
            : forza > prestazioni.wl * 0.8
              ? 'Appena'
              : 'No') +
        `</b>si impenna?</div><div><b>${Math.round((prestazioni.gx / interasse) * 100)}%</b>del peso ` +
        `davanti</div>`
      );
    }

    if (this.reparto === 'turbo') {
      const prestazioni = calc(
        Usura.monta(salvataggio.mount),
        regolazioni,
        percorsoDi(this.stradaRegolazioni),
      );
      const turbo = prestazioni.tur;
      const tenutaBielle = part('rin', salvataggio.mount.rin).bar + (cilindro.bar || 0) * 0.5;
      return turbo
        ? `<div><b>${formatta(prestazioni.b)}</b>bar</div><div>` +
            `<b>+${Math.round(prestazioni.kb * 100)}%</b>di coppia in pressione</div><div><b>` +
            `${turbo.on}–${turbo.pieno}</b>giri: da quando spinge a quando è piena</div><div><b>` +
            `${formatta(tenutaBielle)}</b>bar che reggono le bielle</div>`
        : '<p class="fine">Motore aspirato. Il kit turbo comprende turbina, collettore, ' +
            'intercooler e wastegate: prima di alzare la pressione guarda bielle, alimentazione, ' +
            'centralina e compressione.</p>';
    }

    const prestazioni = calc(
      Usura.monta(salvataggio.mount),
      regolazioni,
      percorsoDi(this.stradaRegolazioni),
    );
    const riduzione = ([x, y]) => formatta(y / x);
    const tipoMotore = famiglia(salvataggio.mount.m);
    const velocitaA = riduzioneCambio =>
      Math.round(((prestazioni.shift * CIRC) / 60 / riduzioneCambio) * 3.6);

    if (prestazioni.marce) {
      const { rap, cambi } = Marce.dati(prestazioni);
      return (
        `<div><b>${riduzione(ZPF[tipoMotore][regolazioni.zp])}</b>primaria</div>` +
        rap
          .map((totale, i) => {
            const giri = Math.min(cambi[i], prestazioni.shift);
            const velocita = Math.round(((giri * CIRC) / 60 / totale) * 3.6);
            return `<div><b>${velocita}</b>km/h in ${i + 1}ª, ${formatta(totale, 1)}:1</div>`;
          })
          .join('')
      );
    }

    return (
      `<div><b>${riduzione(ZPF[tipoMotore][regolazioni.zp])}</b>primari</div><div><b>` +
      `${riduzione(ZSF[tipoMotore][regolazioni.zs])}</b>secondari</div><div><b>${formatta(prestazioni.fin)}:1</b>totale</div><div><b>` +
      `${velocitaA(prestazioni.lo)}–${velocitaA(prestazioni.hi)}</b>km/h, variatore chiuso e tutto aperto</div>`
    );
  },

  // alcuni cilindri non hanno i booster ma un travaso di fronte allo scarico
  nomeLuce(voce) {
    return voce === 'bo' && part('cil', salvataggio.mount.cil).fronte
      ? 'Travaso di fronte allo scarico'
      : LUCI[voce].label;
  },

  testoMillimetri(millimetri) {
    return '+' + millimetri.toFixed(1).replace('.', ',') + ' mm';
  },

  fasi() {
    const lavorazioni = salvataggio.mount.lu || LU0;
    const gradi = fasi(part('cil', salvataggio.mount.cil), lavorazioni);
    const scrivi = numero => Math.round(numero) + '°';

    const rettangolo = (x, y, largo, fondo, raggio) =>
      `<rect x="${x - largo / 2}" y="${y}" width="${largo}" height="${fondo - y}" rx="${raggio}"/>`;

    const disegna = (luci, attributi) =>
      `<g ${attributi}>${rettangolo(160, 34 - luci.sc * 9, 66 + luci.la * 6, 112, 12)}` +
      [-1, 1]
        .map(
          lato =>
            rettangolo(160 + lato * 62, 46 - luci.bo * 9, 22, 86, 7) +
            rettangolo(160 + lato * 102, 66 - luci.tr * 9, 34, 118, 6) +
            rettangolo(160 + lato * 142, 66 - luci.tr * 9, 30, 118, 6),
        )
        .join('') +
      `</g>`;

    return (
      `<svg class="luci" viewBox="0 0 320 130" role="img" aria-label="Luci del cilindro ` +
      `viste in piano: scarico al centro, booster e travasi ai lati">` +
      `${disegna(lavorazioni, 'fill="#ff9d1c"')}` +
      disegna(LU0, 'fill="none" stroke="#171717" stroke-width="1.5" stroke-dasharray="4 3"') +
      `</svg><div class="nums"><div><b>${scrivi(gradi.sc)}</b>fase di scarico</div><div><b>` +
      `${scrivi(gradi.tr)}</b>fase di travaso</div><div><b>${scrivi(gradi.pre)}</b>prescarico</div>` +
      (gradi.bo
        ? `<div><b>${scrivi(gradi.bo)}</b>` +
          `${part('cil', salvataggio.mount.cil).fronte ? 'fronte scarico' : 'booster'}</div>`
        : '') +
      `</div>`
    );
  },

  luce(voce, millimetri) {
    if (!Object.hasOwn(LUCI, voce) || !Number.isFinite(millimetri)) {
      return;
    }

    millimetri = +clamp(millimetri, 0, LUCI[voce].max).toFixed(1);

    if (!document.getElementById('l-' + voce)) {
      return;
    }

    impostaLuci({ ...LU0, ...salvataggio.mount.lu, [voce]: millimetri });
    document.getElementById('l-' + voce).value = millimetri;
    document.getElementById('lo-' + voce).textContent = this.testoMillimetri(millimetri);
    document.getElementById('fasi').innerHTML = this.fasi();
    this.live();
  },

  testoRegolazione(voce, numero) {
    const limiti = adjD(voce);

    if (voce === 'adv' && !is4(salvataggio.mount.m)) {
      const cilindro = part('cil', salvataggio.mount.cil);
      return (
        `${String(numero).replace('.', ',')}° (` +
        `${primaDelPunto(cilindro, numero).toFixed(2).replace('.', ',')} mm)`
      );
    }

    return limiti.names ? limiti.names[numero] : String(numero).replace('.', ',') + limiti.u;
  },

  dyno(giriAttuali) {
    const tela = document.getElementById('dyno');

    if (!tela) {
      return;
    }

    const largo = tela.clientWidth;
    const alto = tela.clientHeight;
    const densita = devicePixelRatio || 1;
    tela.width = largo * densita;
    tela.height = alto * densita;
    const ctx = tela.getContext('2d');
    ctx.scale(densita, densita);
    const prestazioni = calc(
      Usura.monta(salvataggio.mount),
      regolazioniDi(this.stradaRegolazioni),
      percorsoDi(this.stradaRegolazioni),
    );
    const potenza = prestazioni.curve;
    // con un tetto: le righe del grafico si disegnano una per una
    const cavalliMax = clamp(Math.ceil(prestazioni.P / 6) * 6 || 0, 12, 600);
    const quattroTempi = prestazioni.t4;
    const giriMin = quattroTempi || prestazioni.marce ? 1500 : 3000;
    const giriMax = quattroTempi ? 11000 : prestazioni.marce ? 13000 : 16000;
    const ascissa = giri => 34 + ((giri - giriMin) / (giriMax - giriMin)) * (largo - 46);
    const ordinata = cavalli => alto - 24 - (cavalli / cavalliMax) * (alto - 40);
    ctx.font = '13px Inter,sans-serif';
    ctx.fillStyle = '#d9d6cf';
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.textAlign = 'right';

    for (
      let cavalli = 0;
      cavalli <= cavalliMax;
      cavalli += cavalliMax > 90 ? 30 : (cavalliMax > 24 && alto < 140) || cavalliMax > 48 ? 12 : 6
    ) {
      ctx.beginPath();
      ctx.moveTo(34, ordinata(cavalli));
      ctx.lineTo(largo - 12, ordinata(cavalli));
      ctx.stroke();
      ctx.fillText(cavalli, 28, ordinata(cavalli) + 4);
    }

    ctx.textAlign = 'center';

    for (
      let giri = giriMin < 3000 ? 2 : 4;
      giri <= giriMax / 1000;
      giri += largo < 430 && !quattroTempi ? 4 : 2
    ) {
      ctx.fillText(giri, ascissa(giri * 1000), alto - 6);
    }

    const linea = (curva, colore, spessore) => {
      ctx.beginPath();

      for (let giri = giriMin; giri <= giriMax; giri += 80) {
        ctx.lineTo(ascissa(giri), ordinata(curva(giri)));
      }

      ctx.strokeStyle = colore;
      ctx.lineWidth = spessore;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    linea(giri => (potenza(giri) / giri) * prestazioni.peak * 0.62, '#ff9d1c', 2);
    linea(potenza, '#b9e51e', 3.5);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ascissa(prestazioni.shift), 12);
    ctx.lineTo(ascissa(prestazioni.shift), alto - 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    const aDestra = ascissa(prestazioni.shift) > largo * 0.7;
    ctx.textAlign = aDestra ? 'right' : 'left';
    ctx.fillText(
      'cambiata ' + Math.round(prestazioni.shift / 100) * 100,
      ascissa(prestazioni.shift) + (aDestra ? -6 : 6),
      18,
    );
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b9e51e';
    ctx.fillText('Potenza', 40, 18);
    ctx.fillStyle = '#ff9d1c';
    ctx.fillText('Coppia', 96, 18);

    if (giriAttuali) {
      ctx.fillStyle = '#ff3b12';
      ctx.beginPath();
      ctx.arc(ascissa(giriAttuali), ordinata(potenza(giriAttuali)), 6, 0, 7);
      ctx.fill();
    }
  },

  estetica() {
    const aspetto = salvataggio.look;

    const serie = [
      [1, 'Prima serie'],
      [2, 'Seconda serie'],
    ];

    return (
      (salvataggio.mount.m !== 'zip'
        ? ''
        : `<h3>Anteriore</h3>${scelte('lf', serie, aspetto.f)}<h3>Posteriore</h3>${scelte('lr', serie, aspetto.r)}` +
          `<p class="fine">` +
          (aspetto.f === aspetto.r
            ? aspetto.f === 1
              ? 'Zip SP prima serie, dal 1996.'
              : 'Zip SP seconda serie, dal 2000.'
            : 'Ibrido: ' +
              (aspetto.f === 1
                ? 'scudo prima serie con coda seconda serie.'
                : 'scudo seconda serie con coda prima serie.')) +
          `</p>`) +
      (`\n      ` +
        `<h3>Livrea</h3><div class="livs">` +
        livree()
          .map((livrea, indice) =>
            livrea.l &&
            (salvataggio.mount.m !== 'zip' ||
              (livrea.l !== okTeam(salvataggio.team) &&
                livrea.l !== aspetto.l &&
                livrea.l !== MIEI[salvataggio.garage[salvataggio.sc].mio]?.l))
              ? ''
              : `<button data-a="liv" data-v="${indice}" ` +
                (`aria-pressed="` +
                  (livrea.l
                    ? aspetto.l === livrea.l
                    : !aspetto.l && livrea.c.join() === aspetto.c.join()) +
                  `">`) +
                `<i style="background:linear-gradient(100deg,${livrea.c[0]} 45%,${livrea.c[1]} 45% ` +
                `75%,${livrea.c[2]} 75%)"></i>${esc(livrea.name)}</button>`,
          )
          .join('') +
        `</div>` +
        (salvataggio.mount.m === 'zip' && !salvataggio.team
          ? `<p class="fine">Le livree complete dei team si sbloccano entrando in una ` +
            `squadra.</p>`
          : '') +
        `<div class="row">` +
        pulsante('go', salvataggio.team ? 'Il tuo team' : 'Scegli il team', '', 'team') +
        `</div>\n      ` +
        `<h3>Colori</h3><div class="cols">` +
        (salvataggio.mount.m === 'phantom'
          ? ['Fondo', 'Fiammate', 'Fascia']
          : ['Scudo', 'Fianchi', 'Pedana']
        )
          .map(
            (nome, indice) =>
              `<label>${nome}<input type="color" id="col${indice}" data-i="col" data-k="${indice}" ` +
              `value="${aspetto.c[indice]}"></label>`,
          )
          .join('') +
        `<label>Cerchi<input type="color" id="colr" data-i="rim" ` +
        `value="${aspetto.rim || '#17181a'}"></label></div>\n      <h3>Pilota</h3>` +
        `<div class="cols">${Conto.campo('pname', 'Nome')}<label>Numero` +
        `<input id="pnum" data-i="num" type="number" min="1" max="999" ` +
        `value="${salvataggio.num}"></label></div>`)
    );
  },

  // strada e distanza scelte dal direttore, per chi è entrato nella sua stanza
  stradaStanza() {
    const { sc, sm } = Net.direttore.raw;
    const percorso = RETTI.find(voce => voce.id === sc);
    return percorso && percorso.dist.includes(sm)
      ? `Strada scelta: <b>${percorso.name}</b>, ${sm} m. `
      : '';
  },

  online() {
    const rete = Net;

    if (!rete.collegamento) {
      return (
        `<section class="panel">${intestazione('Online')}<div class="scroller">` +
        `${Sfide.sezione()}<h3>Stanza con gli amici</h3>` +
        `<p>Crea una stanza e passa il codice agli amici, oppure entra nella loro. Si corre ` +
        `in due o in tre insieme, con tabellone fino a dodici piloti, ognuno con il proprio ` +
        `scooter.</p><div class="cols">${Conto.campo('onn', 'Il tuo nome')}</div><p>` +
        (ilMioTeam()
          ? stemmaImg(okTeam(salvataggio.team), 40) +
            ' Corri per <b>' +
            esc(ilMioTeam().n) +
            '</b>.'
          : 'Corri senza squadra.') +
        ` ` +
        pulsante('go', salvataggio.team ? 'Cambia' : 'Scegli il team', '', 'team') +
        `</p><div class="row">${pulsante('host', 'Crea una stanza', 'main')}</div>` +
        `<h3>Entra con un codice</h3><div class="row">` +
        `<input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" ` +
        `aria-label="Codice stanza" placeholder="ABCD" value="${esc(this.codiceInvito || '')}">` +
        `${pulsante('join', 'Entra')}</div><p id="nmsg" role="status">${this.messaggioRete || ''}</p>` +
        (this.daAggiornare
          ? `<div class="row">${pulsante('aggiorna', 'Aggiorna il gioco', 'main')}</div>`
          : '') +
        (WEB
          ? `<div class="row">${pulsante('prete', 'Prova la connessione')}</div>` +
            ('<p class="fine">Per le stanze non serve registrarsi. Chi crea la stanza può uscire un attimo per ' +
              'mandare il codice, poi deve tornare qui.</p>')
          : '<p class="fine">Da questa copia non si gioca online con gli amici. Apri il <a ' +
            'href="https://chuck2906.github.io/MaleossaZP/" target="_blank" rel="noopener">gioco ' +
            'pubblico</a>.</p>') +
        `</div></section>`
      );
    }

    const sonoDirettore = rete.isHost;
    const pronti = rete.piloti.filter(pilota => pilota.raw.vg === VERSIONE_REGOLE).length;
    return (
      `<section class="panel"><header>${pulsante('leave', 'Esci', 'back')}` +
      `<h1>Stanza ${esc(rete.code.toUpperCase())}</h1></header><div class="scroller">` +
      (WEB ? `<div class="row">${pulsante('invite', 'Invita con un link', 'main')}</div>` : '') +
      `<ul class="riders">` +
      rete.piloti
        .map(
          pilota =>
            `<li><i style="background:linear-gradient(100deg,${pilota.look.c[0]} 55%,${pilota.look.c[1]} ` +
            `55% 80%,${pilota.look.c[2]} 80%);color:${inkOn(pilota.look.c[0])}">${pilota.look.num}</i>` +
            `${stemmaImg(pilota.look.te, 48)}<span><b>${esc(pilota.look.name)}, ${pilota.look.cc} cc</b>` +
            `${okTeam(pilota.look.te) ? esc(squadraDi(pilota.look.te).n) + '. ' : ''}${pilota.me ? 'Tu' : ''}` +
            (pilota === rete.direttore
              ? pilota.me
                ? ', direttore di gara'
                : 'Direttore di gara'
              : '') +
            (pilota.capo ? `<small><b>Imbattibile</b></small>` : '') +
            (pilota.look.fr
              ? `<small><b>TMAX da ${TETTO_FUORI} CV, fuori regolamento</b></small>`
              : '') +
            (rete.postaRichiesta() && rete.accettaPosta(pilota)
              ? pilota.me || pilota === rete.direttore
                ? ', ci sta'
                : 'Ci sta'
              : '') +
            `</span></li>`,
        )
        .join('') +
      `</ul>\n      ` +
      (rete.versioniVecchie().length
        ? `<p role="status"><b>Versioni diverse del gioco.</b> Prima del via e della posta deve ` +
          `ricaricare la pagina: ${esc(rete.daRicaricare())}.</p>`
        : '') +
      `${Sfide.nellaStanza()}${this.squadre()}${this.tabellone()}${this.posta()}` +
      (rete.tabellone && this.comandiDirettore()
        ? `<div class="row">${this.comandiDirettore()}</div>`
        : '') +
      (sonoDirettore
        ? `${this.strade(1)}<h3>Scooter in pista</h3>` +
          scelte(
            'onc',
            [
              [2, 'Due alla volta'],
              [3, 'Tre insieme'],
            ],
            this.scelteGara.pilotiInPista || 3,
          ) +
          `<h3>Posta a testa</h3>` +
          scelte(
            'opost',
            [[0, 'Niente'], ...[50, 100, 250, 500, 1000].map(importo => [importo, euro(importo)])],
            rete.postaRichiesta(),
          ) +
          `<p>` +
          (pronti < 2
            ? 'Serve almeno un altro pilota.'
            : this.scelteGara.pilotiInPista === 2
              ? 'Sfide a due, a eliminazione: chi vince passa il turno. ' +
                pronti +
                ' piloti' +
                (pronti % 2 ? ', a ogni turno dispari uno passa senza correre.' : '.')
              : pronti === 3
                ? 'Tre piloti, una gara sola: vince il più veloce.'
                : pronti === 2
                  ? 'Siete in due: duello.'
                  : pronti +
                    ' piloti: gare da ' +
                    [
                      ...new Set(
                        dividiInBatterie(rete.piloti.slice(0, pronti), 3).map(
                          batteria => batteria.length,
                        ),
                      ),
                    ].join(' e da ') +
                    ', chi vince passa il turno.') +
          `</p><div class="row">` +
          pulsante(
            'dnew',
            'Estrai le sfide e parti',
            rete.tabellone && !rete.campione() ? '' : 'main',
          ) +
          `</div>`
        : rete.direttore
          ? `<p>${this.stradaStanza()}Aspetta che il direttore di gara dia il via.</p>`
          : '<p>In questa stanza non c’è un direttore di gara. Controlla il codice.</p>') +
      `</div></section>`
    );
  },

  aggiornaStanza() {
    if (this.pagina === 'online' && !gara) {
      const html = this.online();

      if (html !== this.ultimaStanza) {
        this.ridisegna();
        this.ultimaStanza = html;
      }
    } else if (gara && gara.net) {
      if (gara.ended) {
        this.risultatoOnline();
      }
    }
  },

  stanzaPersa(colpa) {
    this.messaggioRete =
      colpa === 'loro' ? 'Chi dirige la gara è uscito.' : 'Collegamento perso. Riprova.';
    Net.stanzaFinita(colpa);
    Net.collegamento = null;
    Chat.via();

    if (!gara) {
      // la gara che si stava caricando non parte più
      this.inArrivo = null;
      document.getElementById('load').hidden = true;
      app.hidden = false;
      this.go('online');
    } else if (gara.net) {
      gara.riv.forEach(rivale => (rivale.gone = true));

      if (gara.ended) {
        this.risultatoOnline();
      }
    }
  },

  async entraInStanza(code, host) {
    const tentativo = (this.tentativoRete = (this.tentativoRete || 0) + 1);
    this.messaggioRete = 'Collegamento in corso…';
    this.daAggiornare = false;
    this.ridisegna();

    // con una versione vecchia non si entra: ci si aggiorna e si ritrova il codice già scritto
    if (
      (await Aggiorna.controlla(host ? '' : '#' + code.toUpperCase())) ||
      tentativo !== this.tentativoRete
    ) {
      return;
    }

    P2P.dice = testo => {
      if (Net.collegamento && Net.piloti.length) {
        return this.toast(testo);
      }

      this.messaggioRete = testo;
      const elemento = document.getElementById('nmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    try {
      await Net.entra(code, host);
      this.messaggioRete = '';
      this.go('online');
    } catch (errore) {
      if (tentativo !== this.tentativoRete) {
        return;
      }

      this.messaggioRete =
        errore.msg ||
        (WEB
          ? 'Il collegamento non riesce. Riprova.'
          : 'Da questa copia non si gioca online. Usa il gioco pubblico.');

      if (errore.obsoleta) {
        this.daAggiornare = true;
        this.codiceInvito = code.toUpperCase();
      }

      Net.collegamento = null;
      this.ridisegna();
    }
  },

  // Motore rotto: si ripara prima di ripartire. Se i soldi non bastano il meccanico si accontenta
  avaria() {
    const guasto = salvataggio.mount.rotto;

    if (!guasto) {
      return '';
    }

    const costo = costoGuasto(salvataggio.mount);
    return (
      `<div class="rotto"><b>${GUASTI[guasto][0]}</b><p>${GUASTI[guasto][1]} Riparazione: ${euro(costo)}` +
      (salvataggio.money < costo
        ? `. Hai solo ${euro(salvataggio.money)}: ${conMecc('', 'il meccanico').trim()} si accontenta`
        : '') +
      `.</p></div>`
    );
  },

  ripara() {
    const guasto = salvataggio.mount.rotto;

    if (!guasto) {
      return 0;
    }

    const costo = Math.min(salvataggio.money, costoGuasto(salvataggio.mount));
    salvataggio.money -= costo;
    delete salvataggio.mount.rotto;
    Usura.dopoGuasto(salvataggio.mount, guasto);
    salva();
    return costo;
  },

  guasto(ripresa, paginaIndietro) {
    if (gara) {
      this.chiudiGara(true);
    }

    this.ripresaDopoGuasto = ripresa;
    this.mostraRisultato(
      salvataggio.mount.rotto === 'fri' ? 'Frizione da cambiare' : 'Motore da riparare',
      this.avaria() +
        `<h3>${mecc()} dice</h3><ul>${
          rischi(
            calc(
              Usura.monta(salvataggio.mount),
              regolazioniDi(this.stradaRegolazioni || prossimaStrada()),
              percorsoDi(this.stradaRegolazioni || prossimaStrada()),
            ),
            percorsoDi(this.stradaRegolazioni || prossimaStrada()),
          )
            .map(rischio => `<li>${rischio}</li>`)
            .join('') || '<li>Prima di ripartire controlla olio, miscela, carburazione e giri.</li>'
        }</ul>`,
      pulsante('ripara', 'Ripara e parti', 'main') +
        pulsante('endrace', 'Officina', '', 'officina') +
        pulsante('endrace', 'Indietro', '', paginaIndietro || 'home'),
    );
  },

  caricaGara(opzioni) {
    if (salvataggio.mount.rotto) {
      if (opzioni.net) {
        this.toast('Motore riparato: ' + euro(this.ripara()));
      } else {
        this.guasto(() => this.caricaGara(opzioni), opzioni.back || 'drag');
        return;
      }
    }

    Stats.gara(opzioni);
    app.hidden = true;
    const attesa = document.getElementById('load');
    const testo = document.getElementById('loadt');
    testo.textContent = 'Scaldo il motore…';
    attesa.hidden = false;
    this.inArrivo = opzioni;
    Snd.init();

    // la gara è già cominciata per le puntate e per la stanza: se manca la rete si riprova
    const carica = () =>
      Modelli.perGara(opzioni).then(
        () => {
          if (this.inArrivo !== opzioni) {
            return;
          }

          this.inArrivo = null;

          try {
            gara = new Drag(opzioni);
          } finally {
            attesa.hidden = true;
          }
        },
        errore => {
          if (this.inArrivo === opzioni) {
            console.warn(errore);
            testo.textContent =
              'Non riesco a caricare la pista. Controlla la connessione: riprovo…';
            setTimeout(carica, 3000);
          }
        },
      );

    setTimeout(carica, 40);
  },

  mostraRisultato(titolo, contenuto, pulsanti) {
    app.hidden = false;
    this.pagina = 'res';
    app.className = 's-res';
    app.innerHTML =
      `<section class="panel"><header><h1>${titolo}</h1></header><div class="scroller">` +
      `${/class="rotto"/.test(contenuto) ? '' : this.avaria()}${contenuto}<div class="row">` +
      (pulsanti || pulsante('endrace', 'Continua', 'main', 'drag')) +
      `</div></div></section>`;
  },

  chiudiGara(nascondiMenu) {
    if (gara) {
      // chi lascia i risultati è di nuovo pronto a correre
      if (gara.net && !nascondiMenu) {
        Net.collegamento?.presence({ og: 0 }).catch(() => {});
      }

      // uscito a metà di sua volontà: lo sa già
      if (gara.puntata && salvataggio.persa) {
        delete salvataggio.persa;
        salva();
      }

      gara.dispose();
      gara = null;
    }

    document.getElementById('pause').hidden = true;

    if (!nascondiMenu) {
      app.hidden = false;
    }
  },

  pause() {
    if (!gara || gara.ended) {
      return;
    }

    const riquadro = document.getElementById('pause');
    const inPausa = riquadro.hidden;
    riquadro.hidden = !inPausa;

    if (!gara.net) {
      gara.paused = inPausa;
    }

    if (inPausa) {
      riquadro.querySelector('[data-a=exit]').textContent =
        gara.puntata && !gara.alVia ? `Abbandona e perdi ${euro(gara.puntata)}` : 'Abbandona';
      document.getElementById('volp').value = salvataggio.opt.vol;
      riquadro.querySelector('button').focus();
    }
  },

  toast(testo) {
    const riquadro = document.getElementById('toast');
    riquadro.textContent = testo;
    riquadro.hidden = false;
    clearTimeout(this.timerToast);
    this.timerToast = setTimeout(() => (riquadro.hidden = true), 2800);
  },

  suonaMotore(mostraGrafico) {
    Snd.init();

    if (!Snd.ctx) {
      return;
    }

    Snd.tipo(voce());
    UI.bo = 0;
    const prestazioni = calc(
      Usura.monta(salvataggio.mount),
      regolazioniDi(this.stradaRegolazioni || prossimaStrada()),
      percorsoDi(this.stradaRegolazioni || prossimaStrada()),
    );
    const inizio = performance.now();
    const prova = (this.provaMotore = Math.random());

    const passo = () => {
      const secondi = (performance.now() - inizio) / 1000;

      if (prova !== this.provaMotore || gara) {
        return;
      }

      if (secondi > 4.6) {
        Snd.silence();
        this.dyno();
        return;
      }

      const top = Math.min(prestazioni.lim, prestazioni.peak * 1.12);

      const giri =
        secondi < 0.6
          ? prestazioni.t4
            ? 1500
            : 2200
          : secondi < 3.4
            ? lerp(
                prestazioni.t4 || prestazioni.marce ? 2000 : 3000,
                top,
                Math.pow((secondi - 0.6) / 2.8, 0.8),
              )
            : lerp(top, 2000, Math.min(1, (secondi - 3.4) / 1));

      {
        const gas = secondi > 0.6 && secondi < 3.4 ? 1 : 0;
        Snd.drive(Snd.voices[0], giri, gas, 0.55);
        Snd.turbo?.(prestazioni.tur ? prestazioni.b * sali(giri, prestazioni.tur) * gas : 0, gas);
      }

      if (mostraGrafico && giri > (prestazioni.t4 || prestazioni.marce ? 1600 : 3000)) {
        this.dyno(giri);
      }

      requestAnimationFrame(passo);
    };

    passo();
  },
};

const codiceStanza = () => {
  const ALFABETO = 'abcdefghjklmnpqrstuvwxyz';
  return Array.from({ length: 4 }, () => ALFABETO[(Math.random() * ALFABETO.length) | 0]).join('');
};

const AZIONI = {
  vendi(conferma) {
    if (!conferma) {
      UI.confermaVendita = 1;
      UI.ridisegna();
      return;
    }

    UI.confermaVendita = 0;

    if (conferma === '1') {
      const nome = nomeScooter(salvataggio.garage[salvataggio.sc]);
      const incasso = vendiScooter();
      garage.refresh();

      if (incasso) {
        UI.toast(nome + ' venduto a ' + euro(incasso));
      }
    }

    UI.ridisegna();
  },

  usa(indice) {
    if (!salvataggio.garage[+indice]) {
      return;
    }

    UI.confermaVendita = 0;
    riponiScooter();
    usaScooter(+indice);
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  vedi(scelta) {
    const premio = scelta.startsWith('t:');
    const modello = premio ? scelta.slice(2) : scelta;
    const suoi = (premio ? TROFEI : MODELLI)[modello].mount || {};
    const [cil, mar] = ['cil', 'mar'].map(tipo => suoi[tipo] || diSerie(tipo, modello));
    garage.sc.build({
      ...aspettoPilota(),
      s: scaricoDi({ cil, mar }),
      m: modello,
      f: 1,
      r: 1,
      tb: 0,
      np: 0,
      mc: 0,
      c: (premio ? TROFEI : MODELLI)[modello].c,
      rim: coloreCerchi(modello),
    });
  },

  prendi(id) {
    UI.confermaVendita = 0;
    const modello = Object.hasOwn(MODELLI, id) && MODELLI[id];

    if (!modello?.price) {
      return;
    }

    if (salvataggio.money < modello.price) {
      UI.toast('Ti mancano ' + euro(modello.price - salvataggio.money));
      return;
    }

    if (salvataggio.garage.length >= 12) {
      UI.toast('Il garage è pieno');
      return;
    }

    salvataggio.money -= modello.price;
    nuovoScooter(id, 1);
    salva();
    garage.refresh();
    UI.ridisegna();
    UI.toast(modello.n + ' in garage, pronto ' + (modello.mount ? 'gara' : 'da configurare'));
  },

  go(pagina) {
    if (gara) {
      UI.chiudiGara();
    }

    // chi apre le regole a metà registrazione ritrova quello che ha scritto
    if (UI.pagina === 'nick') {
      UI.leggiCaselle();
      UI.eliminaConto = false;
    }

    UI.messaggioCodice = '';

    if (pagina === 'officina') {
      UI.zonaAperta = '';
      UI.pezzoAperto = UI.cilindroInAttesa = UI.schedaTecnica = null;
    }

    UI.ripresaDopoGuasto = null;
    UI.confermaReset = 0;
    UI.go(pagina);
  },

  setupfor(strada) {
    UI.stradaRegolazioni = strada;
    UI.zonaAperta = 'regolazioni';
    UI.pezzoAperto = UI.cilindroInAttesa = UI.schedaTecnica = null;
    UI.go('officina');
  },

  ripara() {
    const ripresa = UI.ripresaDopoGuasto;
    const costo = UI.ripara();
    UI.ripresaDopoGuasto = null;
    UI.toast('Motore riparato: ' + euro(costo));

    if (ripresa && UI.pagina === 'res') {
      ripresa();
    } else if (UI.pagina === 'res') {
      UI.chiudiGara();
      UI.go('officina');
    } else {
      UI.ridisegna();
    }
  },

  persaletta() {
    delete salvataggio.persa;
    salva();
    UI.ridisegna();
  },

  capito() {
    document.getElementById('avviso').hidden = true;
  },

  registra() {
    AZIONI.capito();
    UI.go('nick');
  },

  testrun() {
    const scelteGara = UI.scelteGara;

    if (UI.stradaRegolazioni !== scelteGara.strada) {
      scelteGara.strada = UI.stradaRegolazioni;
    }

    scelteGara.modo = 'solo';
    scelteGara.biglietto = UI.biglietto([null]);
    UI.avviaGara();
  },

  endrace(pagina) {
    UI.chiudiGara();
    UI.go(pagina);
  },

  resume() {
    UI.pause();
  },

  exit() {
    const paginaIndietro = gara?.back || 'drag';
    UI.chiudiGara();
    UI.go(paginaIndietro);
  },

  // l'ultima scheda che si riapre diventa quella buona
  quiscrivi() {
    location.reload();
  },

  lobby() {
    UI.chiudiGara();
    UI.go('online');
  },

  lnud(comando) {
    const [voce, verso] = comando.split(',');
    const luce = LUCI[voce];
    UI.luce(
      voce,
      +clamp((salvataggio.mount.lu || LU0)[voce] + luce.step * verso, 0, luce.max).toFixed(1),
    );
  },

  lucigara() {
    const pronto = part('cil', salvataggio.mount.cil).pronto;
    impostaLuci(
      pronto
        ? { ...LU0 }
        : Object.fromEntries(Object.entries(LUCI).map(([voce, luce]) => [voce, luce.best])),
    );
    UI.ridisegna();
    UI.toast(pronto ? 'Le luci sono già a misura di gara' : 'Luci lavorate per la gara');
  },

  luciserie() {
    impostaLuci({ ...LU0 });
    UI.ridisegna();
    UI.toast('Luci riportate di serie');
  },

  nud(comando) {
    const [voce, verso] = comando.split(',');
    const limiti = adjD(voce);
    const regolazioni = regolazioniDi(UI.stradaRegolazioni);
    cambiaRegolazione(
      voce,
      +clamp(regolazioni[voce] + limiti.step * verso, limiti.min, limiti.max).toFixed(2),
    );
    salva();
    document.getElementById('a-' + voce).value = regolazioni[voce];
    document.getElementById('o-' + voce).textContent = UI.testoRegolazione(voce, regolazioni[voce]);
    UI.live();
  },

  rev() {
    UI.suonaMotore();
  },

  lf(serie) {
    salvataggio.look.f = +serie;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  lr(serie) {
    salvataggio.look.r = +serie;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  liv(indice) {
    const livrea = livree()[indice];
    salvataggio.look.c = [...livrea.c];
    salvataggio.look.l = livrea.l || 0;
    salva();
    garage.refresh();
    UI.ridisegna();
  },

  tcc(cilindrata) {
    UI.cilindrataTaratura = +cilindrata;
    UI.ridisegna();
  },

  tscheda() {
    UI.tara('scheda');
  },

  tmic() {
    UI.tara('mic');
  },

  tprova() {
    Tara.prova(UI.cilindrataTaratura || voce());
  },

  tvia() {
    const timbri = { ...salvataggio.timbro };
    delete timbri[UI.cilindrataTaratura || voce()];
    salvataggio.timbro = timbri;
    salva();
    UI.ridisegna();
  },

  async tcopia() {
    const testo = 'TIMBRO ' + JSON.stringify(salvataggio.timbro);

    try {
      await navigator.clipboard.writeText(testo);
      UI.toast('Codice copiato');
    } catch (errore) {
      document.getElementById('tmsg').textContent = testo;
    }
  },

  assist(livello) {
    salvataggio.opt.assist = +livello;
    salva();
    UI.ridisegna();
  },

  gfx(qualita) {
    salvataggio.opt.gfx = qualita;
    salva();
    GFX.quality(qualita);
    UI.ridisegna();
  },

  mosso(scelta) {
    salvataggio.opt.mosso = +scelta;
    salva();
    UI.ridisegna();
  },

  cine(scelta) {
    salvataggio.opt.cine = +scelta;
    salva();
    UI.ridisegna();
  },

  fps(scelta) {
    salvataggio.opt.fps = +scelta;
    salva();
    document.getElementById('fps').hidden = !+scelta;
    UI.ridisegna();
  },

  loghi(scelta) {
    salvataggio.opt.loghi = +scelta;
    salva();
    UI.ridisegna();
  },

  snd(sorgente) {
    if (sorgente === 'user' && !Snd.user) {
      UI.toast('Prima carica un file audio o video');
      return;
    }

    Snd.mode = salvataggio.opt.snd = sorgente;
    salva();
    UI.ridisegna();
  },

  sure() {
    UI.confermaReset = 1;
    UI.ridisegna();
  },

  unsure() {
    UI.confermaReset = 0;
    UI.ridisegna();
  },

  reset() {
    UI.confermaReset = 0;
    const { codici, capo } = salvataggio;
    salvataggio = nuovoSalvataggio();
    salvataggio.codici = codici || {};

    if (capo) {
      salvataggio.capo = capo;
    }

    salvataggio.da26 = 1;
    Conto.dati.azz = 1;
    Conto.conserva();
    sistemaGarage();
    regalo();
    salva();
    garage.refresh();
    UI.go('home');
  },

  host() {
    UI.entraInStanza(codiceStanza(), true);
  },

  join() {
    const codice = document.getElementById('code').value.trim().toLowerCase();

    if (!/^[a-z0-9]{4}$/.test(codice)) {
      document.getElementById('nmsg').textContent = 'Il codice ha quattro lettere.';
      return;
    }

    UI.entraInStanza(codice, false);
  },

  capo(acceso) {
    salvataggio.opt.capo = +acceso;
    salva();
    UI.ridisegna();
  },

  leave() {
    Sfide.ritira();
    Net.esci();
    UI.go('online');
  },

  async prete() {
    const mostra = testo => {
      UI.messaggioRete = testo;
      const elemento = document.getElementById('nmsg');

      if (elemento) {
        elemento.textContent = testo;
      }
    };

    mostra('Provo la connessione, ci vogliono pochi secondi…');
    const risultato = await P2P.prova();
    const siNo = riuscito => (riuscito ? 'sì' : 'NO');
    mostra(
      `Server delle stanze: ${siNo(risultato.server)}. Collegamento diretto: ${siNo(risultato.diretto)}. ` +
        `Ripetitore: ${siNo(risultato.ponte)}` +
        (!risultato.ponte && risultato.err ? ' (errore ' + risultato.err + ')' : '') +
        `. ` +
        (!risultato.server
          ? 'Questa rete blocca il server: prova con un’altra.'
          : risultato.ponte
            ? 'Da qui si può giocare con chiunque.'
            : risultato.diretto
              ? 'Si gioca solo se anche l’altra rete lo permette.'
              : 'Questa rete blocca il gioco online: prova con un’altra.'),
    );
  },

  // ricarica la pagina con il codice nell'indirizzo, così la stanza è già scritta
  aggiorna() {
    location.hash = UI.codiceInvito || '';
    location.reload();
  },

  async invite() {
    const link = location.href.split('#')[0] + '#' + Net.code.toUpperCase();

    try {
      if (isTouch && navigator.share) {
        await navigator.share({ title: document.title, url: link });
        return;
      }

      await navigator.clipboard.writeText(link);
      UI.toast('Link copiato: mandalo agli amici');
    } catch (errore) {
      if (errore.name !== 'AbortError') {
        UI.toast(link);
      }
    }
  },

  cam() {
    Input.cam();
  },

  pause() {
    UI.pause();
  },
};

// Chat della stanza: gli ultimi messaggi di ognuno viaggiano per pochi secondi nel suo stato
// condiviso (ch) e non vengono salvati
const Chat = {
  MAX: 120,
  FRASI: ['Pronto!', 'Aspetta', 'Bella gara!', 'Rivincita?'],

  init() {
    const riquadro = (this.d = document.createElement('aside'));
    riquadro.id = 'chat';
    riquadro.hidden = true;
    riquadro.innerHTML =
      `<button id="chtab" aria-expanded="false" aria-controls="chbox">Chat` +
      `<b hidden></b></button><p id="chult" hidden></p>` +
      `<section id="chbox" aria-label="Chat della stanza"><header><h2>Chat</h2>` +
      `<button id="chx">Chiudi</button></header>` +
      `<ol id="chlog" role="log" aria-live="polite"></ol><div id="chfr">` +
      this.FRASI.map(frase => `<button type="button">${frase}</button>`).join('') +
      `</div><form><input id="chin" maxlength="${this.MAX}" autocomplete="off" ` +
      `enterkeyhint="send" aria-label="Messaggio" placeholder="Scrivi alla stanza">` +
      `<button class="main">Invia</button></form></section>`;
    document.body.append(riquadro);
    const cerca = selettore => riquadro.querySelector(selettore);
    this.tab = cerca('#chtab');
    this.n = cerca('#chtab b');
    this.ult = cerca('#chult');
    this.log = cerca('#chlog');
    this.inp = cerca('#chin');
    this.tab.onclick = () => this.mostra(!this.on);
    cerca('#chx').onclick = () => this.mostra(false);
    cerca('form').onsubmit = e => {
      e.preventDefault();

      if (this.invia(this.inp.value)) {
        this.inp.value = '';

        if (gara && !gara.ended) {
          this.mostra(false);
        }
      }
    };
    cerca('#chfr').onclick = e => {
      const bottone = e.target.closest('button');

      if (bottone && this.invia(bottone.textContent) && gara && !gara.ended) {
        this.mostra(false);
      }
    };
    addEventListener('pagehide', () => this.via());
    addEventListener(
      'keydown',
      e => {
        if (riquadro.hidden) {
          return;
        }

        if (e.key === 'Escape' && this.on) {
          e.stopImmediatePropagation();
          this.mostra(false);
        } else if (
          e.code === 'KeyT' &&
          gara &&
          !this.on &&
          !e.repeat &&
          !e.ctrlKey &&
          !e.metaKey &&
          !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
        ) {
          e.preventDefault();
          this.mostra(true);
        }
      },
      true,
    );
  },

  apri() {
    if (!this.d) {
      this.init();
    }

    this.visti = new Set();
    this.ritmo = {};
    this.miei = [];
    this.log.textContent = '';
    this.vuota = true;
    this.riga(null, 'Nessun messaggio. Li leggono solo i piloti in questa stanza.');
    this.nuovi(0);
    this.d.hidden = false;
  },

  via() {
    if (!this.d) {
      return;
    }

    clearTimeout(this.tm);
    this.mostra(false);
    clearTimeout(this.tu);
    this.ult.hidden = true;
    this.ult.textContent = '';
    this.log.textContent = '';
    this.inp.value = '';
    this.miei = [];
    this.visti = new Set();
    this.ritmo = {};
    this.nuovi(0);
    this.d.hidden = true;
  },

  mostra(aperta) {
    this.on = aperta;
    this.d.classList.toggle('on', aperta);
    this.tab.setAttribute('aria-expanded', aperta);

    if (aperta) {
      this.nuovi(0);
      this.ult.hidden = true;
      this.log.scrollTop = 1e6;

      if (!isTouch || !gara) {
        this.inp.focus({ preventScroll: true });
      }
    } else if (this.d.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  },

  nuovi(quanti) {
    this.nu = quanti;
    this.n.textContent = quanti > 9 ? '9+' : quanti;
    this.n.hidden = !quanti;
    this.tab.setAttribute('aria-label', quanti ? `Chat, ${quanti} da leggere` : 'Chat');
  },

  riga(pilota, testo) {
    const voce = document.createElement('li');

    if (pilota) {
      if (this.vuota) {
        this.log.textContent = '';
        this.vuota = false;
      }

      const nome = document.createElement('b');
      const colore = document.createElement('i');
      colore.style.background = pilota.look.c[0];
      nome.append(colore, pilota.me ? 'Tu' : pilota.look.name);
      voce.append(nome);

      if (pilota.me) {
        voce.className = 'me';
      }
    } else {
      voce.className = 'nota';
    }

    voce.append(testo);
    const inFondo = this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight < 60;
    this.log.append(voce);

    while (this.log.children.length > 80) {
      this.log.firstChild.remove();
    }

    if (inFondo || pilota?.me) {
      this.log.scrollTop = 1e6;
    }
  },

  invia(testo) {
    testo = [...String(testo).replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');
    const adesso = performance.now();

    if (!testo || !Net.collegamento) {
      return false;
    }

    if (adesso - (this.lt || -1e4) < 600) {
      return false;
    }

    this.lt = adesso;
    this.miei = [...this.miei, [(Math.random() * 1e9) | 0, testo]].slice(-3);
    Net.collegamento.presence({ ch: this.miei }).catch(() => UI.toast('Messaggio non inviato'));
    this.riga({ me: 1, look: aspettoPilota() }, testo);
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      this.miei = [];
      Net.collegamento?.presence({ ch: [] }).catch(() => {});
    }, 12000);
    return true;
  },

  leggi(peers) {
    if (!this.d || this.d.hidden) {
      return;
    }

    for (const pilota of peers) {
      const messaggi = pilota.raw.ch;

      if (pilota.me || !Array.isArray(messaggi) || !messaggi.length) {
        continue;
      }

      for (const messaggio of messaggi.slice(-3)) {
        if (
          !Array.isArray(messaggio) ||
          typeof messaggio[0] !== 'number' ||
          typeof messaggio[1] !== 'string'
        ) {
          continue;
        }

        const chiave = pilota.id + '|' + messaggio[0];

        if (this.visti.has(chiave)) {
          continue;
        }

        this.visti.add(chiave);
        const adesso = performance.now();
        const recenti = (this.ritmo[pilota.id] = (this.ritmo[pilota.id] || []).filter(
          istante => adesso - istante < 10000,
        ));

        if (recenti.length >= 8) {
          continue;
        }

        recenti.push(adesso);
        const testo = [...messaggio[1].replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');

        if (!testo) {
          continue;
        }

        this.riga(pilota, testo);

        if (!this.on) {
          this.nuovi(this.nu + 1);
          this.ult.textContent = pilota.look.name + ': ' + testo;
          this.ult.hidden = false;
          clearTimeout(this.tu);
          this.tu = setTimeout(() => (this.ult.hidden = true), 5000);

          if (!gara && Snd.ctx) {
            Snd.beep(740, 0.07);
          }
        }
      }
    }
  },
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');

  if (b) {
    AZIONI[b.dataset.a]?.(b.dataset.v);
  }
});

let timerColori;

const CAMPI = {
  scn(campo) {
    salvataggio.garage[salvataggio.sc].n = campo.value.trim();
    salva();
  },

  luce(campo) {
    UI.luce(campo.dataset.k, +campo.value);
  },

  vol(campo) {
    salvataggio.opt.vol = +campo.value;
    Snd.setVol(salvataggio.opt.vol);
    salva();
  },

  adj(campo) {
    const voce = campo.dataset.k;

    if (!Object.hasOwn(ADJ, voce)) {
      return;
    }

    cambiaRegolazione(voce, +campo.value);
    const ammesso = regolazioniDi(UI.stradaRegolazioni)[voce];

    if (ammesso !== +campo.value) {
      campo.value = ammesso;
    }

    document.getElementById('o-' + voce).textContent = UI.testoRegolazione(voce, ammesso);
    salva();
    UI.live();
  },

  trs(campo) {
    UI.stradaRegolazioni = UI.scelteGara.strada = campo.value;
    UI.ridisegna();
  },

  col(campo) {
    salvataggio.look.c[campo.dataset.k] = campo.value;
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 120);
  },

  rim(campo) {
    salvataggio.look.rim = campo.value;
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 120);
  },

  name(campo) {
    if (Conto.nick) {
      return;
    }

    salvataggio.name = campo.value.trim().slice(0, 16) || 'Pilota';
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 300);
  },

  num(campo) {
    salvataggio.num = clamp(parseInt(campo.value) || 1, 1, 999);
    clearTimeout(timerColori);
    timerColori = setTimeout(() => {
      garage.refresh();
      salva();
    }, 300);
  },

  srpm(campo) {
    Snd.user.rpm = +campo.value;
    document.getElementById('srpmo').textContent = campo.value;

    if (Snd.src) {
      Snd.cut(Snd.user.at, +campo.value);
    } else {
      Snd.save();
    }
  },

  sat(campo) {
    Snd.cut(+campo.value, Snd.user.rpm);
    document.getElementById('sato').textContent =
      (+campo.value).toFixed(1).replace('.', ',') + ' s';
  },
};

document.addEventListener('input', e => {
  const k = e.target.dataset?.i;

  if (k && k !== 'sfile') {
    CAMPI[k]?.(e.target);
  }
});

document.addEventListener('change', async e => {
  if (e.target.dataset?.i !== 'sfile' || !e.target.files[0]) {
    return;
  }

  const montaggio = document.getElementById('smsg');
  montaggio.textContent = 'Analizzo il file…';

  try {
    await Snd.load(e.target.files[0]);
    salvataggio.opt.snd = 'user';
    salva();
    UI.ridisegna();
  } catch (x) {
    montaggio.textContent = 'Non riesco a leggere l’audio di questo file. Prova con mp3 o wav.';
  }
});
