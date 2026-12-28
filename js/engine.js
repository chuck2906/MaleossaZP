// Modello del motore 2 tempi (i 4 tempi sono in js/maxi.js), della trasmissione CVT e dell'assetto.
const G = 9.81;
const CV = 735.5;
// il catalogo e c.P sono in CV dopo una perdita fissa fra albero motore e ruota: diviso questo
// numero si ha la potenza al motore. È la potenza scritta ovunque nel gioco. La perdita vera
// dipende dalla trasmissione montata: resaTrasmissione()
const PERDITA = 0.88;
const CIRC = 1.31;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const part = (k, id) => PARTS[k].items.find(i => i.id === id) || PARTS[k].items[0];
// Un pezzo si monta solo sulle cilindrate che accetta; il carter originale non prende i cilindri a
// flangia
// I Runner hanno motore e trasmissione loro
const MOTO = ['car', 'cil', 'alb', 'carb', 'lam', 'mar', 'acc', 'raf', 'var', 'fri'];
const isRun = m => m === 'runner' || m === 'runner125';

// I maxi 4 tempi hanno un catalogo loro: in comune restano aerodinamica e benzina
const inFam = (k, i, F) =>
  i.f
    ? i.f.includes(F)
    : F === 'z' || F === 'r'
      ? !MOTO.includes(k) || !!i.u || !!i.r === (F === 'r')
      : (FAM_MARCE.includes(F) ? COMUNI_MARCE : ['aer', 'ben', 'zav', 'cro']).includes(k);

// i cilindri dei 4 tempi: niente squish né luci
const cil4 = cil => F4.includes(cil.f?.[0]);
const famCil = c => (c.f ? c.f[0] : c.r ? 'r' : 'z');
// per: pezzo di un modello solo. Il Phantom prende soltanto il suo motore
const perMod = (k, i, m) =>
  inFam(k, i, famiglia(m)) && (i.per ? i.per === m : k !== 'cil' || m !== 'phantom');

// SH e TMAX, dalla cilindrata: il 4 cilindri a due tempi da 344 cc non è uno di loro
const cilindrataMaxi = cc => cc === 300 || cc >= 500;

const adatto = (k, i, cil) => {
  if (!inFam(k, i, famCil(cil))) {
    return false;
  }

  // i motori completi hanno già carter e lamelle
  if (compreso(cil, k)) {
    return true;
  }

  // scooter a marce. gr: gruppi di cilindri che il pezzo accetta; corsa: l'albero deve avere quella
  // del cilindro
  if (k !== 'cil' && ((i.gr && !i.gr.includes(cil.gr)) || (i.corsa && i.corsa !== cil.ms[1]))) {
    return false;
  }

  // come: cilindrata di cui usa carter e lamelle, se non è la sua
  const c = cil.come || cil.cc || 70;
  return (
    c >= (i.min || 0) &&
    c <= (i.max && (k === 'car' || k === 'lam') ? i.max : 999) &&
    !(k === 'car' && i.id === 'orig' && cil.fl)
  );
};

// Il pezzo compreso nel cilindro montato, se c'è, e quello che lavora davvero
const compreso = (cil, k) => (k === 'alb' ? cil.alb : cil.suo?.[k]);
const pezzo = (m, k) => compreso(part('cil', m.cil), k) || part(k, m[k]);
// Scarico da disegnare: nome del file in parts/Scarichi. Chi non ne ha uno tiene la sua marmitta
const scaricoDi = m => (compreso(part('cil', m.cil), 'mar') ? 'kit-' + m.cil : m.mar);
const okScarico = (s, m) =>
  PARTS.mar.items.some(i => i.id === s && perMod('mar', i, m)) ||
  PARTS.cil.items.some(i => i.suo?.mar && 'kit-' + i.id === s && perMod('cil', i, m))
    ? s
    : undefined;

// Pilota: peso e altezza cambiano massa e resistenza all'aria
const PIL0 = { cm: 175 };
const PESO = 75;
// peso del pilota fisso, altezza fissa di 175 cm per tutti
const pesoPil = m => m.pil?.kg || PESO;
const LU0 = { sc: 0, la: 0, tr: 0, bo: 0 };

// Cilindri con misure migliori tutte loro (campo tar). Il meccanico non le conosce e l'officina non
// le suggerisce: si trovano provando. Sono in base64 per non rovinare la ricerca a chi legge qui.
const tarC = {};
const taratura = cil => (cil.tar ? (tarC[cil.id] ||= JSON.parse(atob(cil.tar))) : null);
// 1 sulla misura giusta, poi cala dolcemente: chi si avvicina lo vede subito
const vicino = (x, giusto, w) => (w * w) / ((x - giusto) * (x - giusto) + w * w);
// giri di cambiata con rulli da 1 g e molla media, e quanto pesano i rulli rispetto agli altri motori
const DUREZZA = [0.95, 1, 1.06, 1.03, 1];
const cambiata = T => (T.giri * Math.sqrt(T.rol)) / DUREZZA[T.mol[0]];
const rulliNuovi = cil => (cambiata(taratura(cil)) / 9000) ** 2 / 6;
const SEGRETE = ['vc', 'sq', 'adv', 'rol', 'mol', 'zp', 'zs'];

const corsaBiella = cil =>
  cil.ms
    ? [cil.ms[1], cil.ms[2] || cil.ms[1] * 2.1]
    : { 94: [44, 95], 100: [47, 100], 115: [50, 105] }[cil.cc] || [39.3, cil.x ? 90 : 85];

// Quanto manca al pistone per arrivare in cima, in mm, a tanti gradi dal punto morto
const primaDelPunto = (cil, gradi) => {
  const [s, l] = corsaBiella(cil);
  const t = (gradi * Math.PI) / 180;
  return (s / 2) * (1 - Math.cos(t)) + l - Math.sqrt(l * l - Math.pow((s / 2) * Math.sin(t), 2));
};

// Fasi in gradi: di serie stimate dal regime del cilindro, poi calcolate con corsa e biella
function fasi(cil, lu) {
  const n = (cil.rpm - 7600) / 6100;

  const big = corsaBiella(cil);
  const r = big[0] / 2;
  const l = big[1];
  const y = t => r * (1 - Math.cos(t)) + l - Math.sqrt(l * l - Math.pow(r * Math.sin(t), 2));

  const alza = (d, mm) => {
    const h = y(((180 - d / 2) * Math.PI) / 180) - mm;
    let a = 0;
    let b = Math.PI;

    for (let i = 0; i < 30; i++) {
      const m = (a + b) / 2;

      if (y(m) < h) {
        a = m;
      } else {
        b = m;
      }
    }

    return 360 - (2 * a * 180) / Math.PI;
  };

  const [sc0, tr0, bo0] = cil.fase || [172 + 26 * n, 112 + 20 * n];
  const sc = alza(sc0, lu.sc);
  const tr = alza(tr0, lu.tr);
  return {
    sc,
    tr,
    bo: bo0 && alza(bo0, lu.bo),
    pre: (sc - tr) / 2,
    hs: y(((180 - sc / 2) * Math.PI) / 180),
  };
}

// Alesaggio e corsa in mm, cilindrata e rapporto di compressione (geometrico, ed effettivo da
// quando lo scarico si chiude)
const misure = cil =>
  cil.ms
    ? cil.ms
    : cil.id === 'orig'
      ? [40, 39.3]
      : { 94: [52, 44], 100: [52, 47], 115: [54, 50] }[cil.cc] || [47.6, 39.3];

function compressione(cil, a, lu = LU0) {
  const [b, s] = misure(cil);
  const A = (Math.PI * b * b) / 4e3;

  if (cil4(cil)) {
    const V = A * s;
    const rc = 1 + V / a.vc;
    return { vs: V * cil.n, vt: a.vc, rc, eff: rc };
  }

  const vt = a.vc + A * a.sq;
  const f = fasi(cil, lu);
  return { vs: A * s, vt, rc: 1 + (A * s) / vt, eff: 1 + (A * f.hs) / vt };
}

const camera = (cil, rc, sq) => {
  const [b, s] = misure(cil);
  const A = (Math.PI * b * b) / 4e3;
  return (A * s) / (rc - 1) - (cil4(cil) ? 0 : A * sq);
};

// Rapporto totale degli ingranaggi e coppia più vicina a un rapporto dato
const totale = (p, s, m = 'zip') => {
  const P = ZPF[famiglia(m)][p];
  const Q = ZSF[famiglia(m)][s];
  return ((P[1] / P[0]) * Q[1]) / Q[0];
};

const copC = {};

const coppie = (m = 'zip') =>
  copC[famiglia(m)] ||
  (copC[famiglia(m)] = ZPF[famiglia(m)].flatMap((_, p) =>
    ZSF[famiglia(m)].map((_, s) => ({ zp: p, zs: s, r: totale(p, s, m) })),
  ));

const vicina = (r, m) =>
  coppie(m).reduce((a, b) => (Math.abs(b.r - r) < Math.abs(a.r - r) ? b : a));

// travasi alti senza scarico: manca il prescarico
const rientro = lu => Math.max(0, lu.tr * 1.6 - lu.sc - 0.3);

// pronto: luci già a misura di gara, allargarle ancora toglie soltanto
const resa = (lu, cil) =>
  Object.entries(LUCI).reduce(
    (p, [k, d]) =>
      cil.pronto
        ? p + d.gain * (1 - Math.pow(lu[k] / d.best, 2))
        : cil.tar && k !== 'la'
          ? p
          : p + d.gain * (1 - Math.pow(lu[k] / d.best - 1, 2)),
    1,
  ) -
  0.05 * Math.pow(rientro(lu), 2);

// Classe di cilindrata: i rivali corrono con la stessa del giocatore
const classe = () => part('cil', salvataggio.mount.cil).cc || 70;
const rivali = d => ({ ...d, p: d.p * (part('cil', salvataggio.mount.cil).k || 1) });

function ideals(mount, trk) {
  if (is4(mount.m)) {
    return ideals4(mount, trk);
  }

  const cil = part('cil', mount.cil);
  const mar = pezzo(mount, 'mar');
  const carb = pezzo(mount, 'carb');
  const v = part('var', mount.var);
  const lu = mount.lu || LU0;
  const T = taratura(cil);

  const peak =
    (cil.rpm + mar.rpm) / 2 + lu.sc * 230 + lu.tr * 180 + (part('ela', mount.ela).rpm || 0);

  const lim = Math.min(
    pezzo(mount, 'acc').lim,
    pezzo(mount, 'alb').max + part('rin', mount.rin).giri + 300,
  );

  const use = Math.min(peak, lim - 250); // giri sfruttabili prima del limitatore
  const air = (1 - 0.0026 * (trk.temp - 20)) * (1 - 0.00009 * trk.alt);
  return {
    peak,
    use,
    jet: carb.jet * air * (1 + (mar.m - 1) * 0.2),
    pil: carb.min * (0.5 + 0.5 * air),
    rc: cil.rc,
    adv: pezzo(mount, 'acc').pvl && !T ? 20 : 17,
    mix: part('oil', mount.oil).mix,
    fp: 5 + trk.bump * 1,
    fd: 7 - trk.bump * 4,
    rp: 6 - trk.bump * 2,
    rd: 6.5 - trk.bump * 3.5,
    press: 1.42 - (trk.temp - 15) * 0.011 + (part('gom', mount.gom).press || 0),
    // sui cilindri con misure loro il meccanico va a occhio e sta un po' pesante
    rol: 6 * Math.pow(9000 / use, 2) * (T ? rulliNuovi(cil) * 1.16 : 1),
    cl: use * 0.8,
  };
}

// Baricentro con il pilota: distanza dal perno posteriore e altezza, in metri, con la zavorra z
// (kg) sull'anteriore. Da qui l'accelerazione oltre la quale la ruota si alza
function leva(wl, alt, M, z) {
  const X = 1.2 * (1 + (wl - 1) * 0.6);
  const x = (M * (0.45 + alt * 0.0012) * wl + z * X) / (M + z);
  const h = (M * 0.65 + z * 0.33) / (M + z);
  return { gx: x, gh: h, wl: (G * x) / h };
}

// Se si impenna, il meccanico prova le zavorre e propone la più veloce sulla distanza scelta
function consigliaZav(m, a, trk, c) {
  const F = spinta(c);

  if (F < c.wl * 1.04) {
    return '';
  }

  const q = pista(trk, trattoPieno(m, trk));
  const t0 = tempo(c, ...q).t;
  let b = null;

  for (const i of PARTS.zav.items) {
    if (i.id === part('zav', m.zav).id) {
      continue;
    }

    const t = tempo(calc({ ...m, zav: i.id }, a, trk), ...q).t;

    if (t < t0 - 0.02 && (!b || t < b.t - 0.01)) {
      b = { i, t };
    }
  }

  return (
    '<b>Si impenna:</b> spinge ' +
    (F / G).toFixed(2).replace('.', ',') +
    ' g e l’anteriore si alza oltre ' +
    (c.wl / G).toFixed(2).replace('.', ',') +
    ' g. ' +
    (b
      ? (b.i.kg ? 'Prova ' + b.i.kg + ' kg di zavorra davanti' : 'Togli la zavorra') +
        ': circa ' +
        (t0 - b.t).toFixed(2).replace('.', ',') +
        ' s in meno.'
      : 'La zavorra è quella giusta: il resto lo fai con il gas.')
  );
}

// Le prestazioni di uno scooter. Con il campo us (js/usura.js) conta anche il consumo dei pezzi
function calc(mount, a, trk) {
  const c = is4(mount.m) ? calc4(mount, a, trk) : calc2(mount, a, trk);
  return mount.us ? Usura.applica(c, mount.us) : c;
}

function calc2(mount, a, trk) {
  const MD = MODELLI[mount.m] || MODELLI.zip;
  const kc = CIRC / MD.ci;
  const lu = mount.lu || LU0;
  const q = k => pezzo(mount, k);
  const I = ideals(mount, trk);
  const cil = q('cil');
  const mar = q('mar');
  const carb = q('carb');
  const acc = q('acc');
  const alb = q('alb');
  const va = q('var');
  const fri = q('fri');
  const ela = q('ela');
  const ben = q('ben');
  const oil = q('oil');
  // dO: olio in più o in meno della dose giusta, in punti percentuali
  const dO = (a.mix ?? oil.mix) - oil.mix;
  const eMax = a.jet / I.jet - 1;
  const ePil = a.pil / I.pil - 1;
  const eMid = eMax * 0.45 + (a.spi - 3) * 0.055;
  const mix = e => clamp(e > 0 ? 1 - 7 * e * e : 1 - 0.12 * e - 15 * e * e, 0.35, 1.01);
  const T = taratura(cil);
  const dA = T && acc.pvl ? clamp(a.adv - T.adv, -3, 3) : a.adv - I.adv;
  const rc = compressione(cil, a, LU0).rc;
  const dR = rc - (T ? T.rc : cil.rc);
  // compressione in più rispetto a quella che la testa regge
  const dC = T ? rc - Math.max(T.rc, cil.rc) : dR;
  const fin = totale(a.zp, a.zs, mount.m);

  const det =
    Math.max(0, dC - 1 - (ela.ott || 0) - (ben.ott || 0)) +
    Math.max(0, a.sq - (T ? Math.max(0.9, T.sq + 0.1) : 0.9)) * 4 +
    Math.max(0, dA - 1) * 0.4;

  const tocca = Math.max(0, (T ? Math.min(0.45, T.sq - 0.04) : 0.45) - a.sq) / 0.1; // detonazione, pistone contro la testa
  let P =
    cil.p *
    resa(lu, cil) *
    q('car').m *
    mar.m *
    (1 - Math.pow((cil.rpm - mar.rpm) / 6500, 2)) *
    q('lam').m *
    alb.m *
    acc.m;
  P += acc.cv || 0;
  // un anticipo assurdo lascia un filo di potenza, mai negativa: i calcoli dopo non lo reggono
  P *= Math.max(0.05, 1 - 0.005 * dA * dA) * (dR > 0 ? 1 + (T ? 0 : 0.018 * dR) : 1 + 0.045 * dR);
  P *=
    (T ? 1 : 1 - 0.12 * Math.pow(a.sq - 0.6, 2)) *
    (1 - 0.02 * Math.min(25, det * det)) *
    (1 - 0.05 * tocca);

  if (T) {
    const f = fasi(cil, lu);
    P *=
      1 +
      0.04 * vicino(f.sc, T.sc, 2.5) +
      0.03 * vicino(f.tr, T.tr, 2) +
      0.03 * vicino(f.bo, T.bo, 2) +
      0.04 * vicino(rc, T.rc, 0.5) +
      0.04 * vicino(a.sq, T.sq, 0.08) +
      (acc.pvl ? 0.06 * vicino(a.adv, T.adv, 2.5) : 0);
  }

  P *= ela.m * ben.m * oil.m * (1 - 0.006 * Math.max(0, dO));
  P = P / Math.pow(1 + Math.pow(P / carb.cap, 6), 1 / 6);

  if (carb.big && (cil.cc || 70) < 100) {
    P *= 0.9;
  }

  P *= mix(eMax);
  const peak = I.peak - dA * 70 - dC * 60;
  const lim = acc.lim;
  // max: giri che l'albero regge, oltre c'è una tolleranza di 300
  const max = alb.max + q('rin').giri + Math.min(0, dO) * 250;

  const wl = Math.max(
    0.15,
    0.34 -
      0.012 * (peak / 1000 - 7) -
      0.016 * lu.sc -
      0.008 * lu.tr -
      0.006 * lu.la +
      0.018 * lu.bo,
  );

  const wr = 0.13;

  const curve = r => {
    // potenza (CV) al regime r, a gas aperto
    const x = r / peak;

    const s =
      x < 1
        ? Math.exp(-Math.pow((1 - x) / wl, 2)) * 0.72 + 0.28 * x
        : Math.exp(-Math.pow((x - 1) / wr, 2));

    const e = x < 0.55 ? ePil * 0.6 + eMid * 0.4 : x < 0.85 ? eMid : 0;
    return P * s * (x < 0.85 ? mix(e) : 1) * (r > lim ? Math.max(0, 1 - (r - lim) / 250) : 1);
  };

  const shift = ((T ? cambiata(T) : 9000 * Math.sqrt(6)) * DUREZZA[a.mol]) / Math.sqrt(a.rol);
  const eff =
    va.eff *
    [1.005, 1, 0.985, 1, 1][a.mol] *
    (T
      ? (T.mol.includes(a.mol) ? 1.012 : 1) *
        (1 + 0.015 * vicino(Math.log(fin / totale(T.zp, T.zs)), 0, 0.03))
      : 1);

  const sus =
    1 -
    0.0011 *
      (Math.pow(a.fp - I.fp, 2) +
        Math.pow(a.fd - I.fd, 2) +
        Math.pow(a.rp - I.rp, 2) +
        Math.pow(a.rd - I.rd, 2)) *
      1.1;

  const pr = 1 - 0.32 * (Math.pow(a.pf - I.press, 2) + Math.pow(a.pr - I.press, 2));

  const grip =
    MD.gr * q('gom').mu * q('forc').g * q('amm').g * clamp(sus, 0.86, 1) * clamp(pr, 0.85, 1);

  const heat =
    66 +
    trk.temp * 0.35 +
    P * 0.75 -
    q('raf').cool -
    (cil.cool || 0) -
    (q('car').cool || 0) +
    Math.max(0, lu.la - 2.4) * 5 +
    Math.max(0, -eMax) * 250 -
    Math.max(0, eMax) * 40 +
    Math.max(0, dA) * 2.4 +
    Math.max(0, dC) * 3 +
    det * 4 +
    tocca * 10 +
    (ela.heat || 0) +
    (ben.heat || 0) +
    Math.max(0, -dO) * 2;

  const tmax =
    93 +
    oil.film +
    Math.min(0, dO) * 8 +
    Math.min(0.8, Math.max(0, dO)) +
    // temperatura oltre la quale il velo d'olio cede e il pistone grippa
    Math.min(0, eMax + 0.03) * 50;

  const M0 = MD.dk + q('peso').kg + (q('aer').kg || 0) + (cil.kg || 0) + pesoPil(mount);
  const zv = q('zav').kg;

  const c = {
    P,
    peak,
    lim,
    max,
    tmax,
    cin: cil.cin,
    oil,
    dO,
    curve,
    shift,
    eff,
    grip,
    heat,
    eMax,
    eMid,
    ePil,
    I,
    clutch: a.cl,
    mor: fri.bite,
    regge: fri.cv,
    cc: cil.cc || (cil.id === 'orig' ? 50 : 70),
    lo: va.lo * fin * kc,
    hi: va.hi * fin * kc,
    vlo: va.lo * kc,
    vhi: va.hi * kc,
    fin,
    det,
    tocca,
    ...leva(MD.wl, a.alt, M0, zv),
    mass: M0 + zv,
    cx: MD.cx * q('aer').cx * (1 + (PIL0.cm - 172) * 0.004) * (1 + (pesoPil(mount) - 68) * 0.002),
    brake: MD.br * q('fre').br * (1 - Math.pow((a.bb - 70) / 60, 2)),
    agile: MD.ag * (q('aer').ag || 1) * (1 + a.alt * 0.008),
    stab: MD.st * (1 - a.alt * 0.006),
    bb: a.bb,
  };

  // cambio a marce: js/marce.js
  return va.rap
    ? Object.assign(c, {
        marce: va.rap.map(r => r * kc),
        inn: va.inn,
        vol: acc.vol,
        dischi: fri.cv,
        // CV oltre i quali crociera e albero soffrono
        crociera: va.cv || Infinity,
        imbiellaggio: alb.cv || Infinity,
        // freni e sospensioni rimasti di serie: in velocità lo scooter sbanda
        molle: ['fre', 'forc', 'amm'].filter(k => !q(k).price),
        shift: I.use,
      })
    : c;
}

// --- Fisica di motore, frizione, variatore e impennata: un solo modello per giocatore, rivali,
// prove e assetto automatico.
// Tutto è riportato all'albero motore con il rapporto più corto: la campana gira a (giri ruota ×
// rapporto), le masse a (giri motore × corto / rapporto)
const INE = 9;
// kg equivalenti di ruote e pulegge condotte; da giri al minuto a radianti al secondo
const GIRO = Math.PI / 30;
// metri di cui il pilota sposta il baricentro andando tutto avanti o tutto indietro
const CORPO = 0.08;
const fisC = new WeakMap();
// Quanto la frizione morde al via, uguale per tutte: molle più dure vogliono solo uno stacco più
// alto, e ci pensa il meccanico. Una frizione più forte non aggancia prima: regge più cavalli
const MORSO = 0.95;
// oltre la potenza che regge (regge) una frizione slitta, oltre BRUCIA volte tanto si brucia
const BRUCIA = 1.4;
// per chi non deve pagarne le conseguenze: rivali, quote e limiti dell'antitrucco
const frizioneSana = c => ({ ...c, regge: Infinity });
const slittaFrizione = (c, pow = 1) => picco(c) * pow > c.regge;

// Coppia massima che passa quando i cavalli sono troppi: quella dei cavalli che regge, al regime di
// potenza. Slittando il motore sale oltre quel regime finché la sua coppia cala abbastanza
const tettoFrizione = (c, f, pow) =>
  slittaFrizione(c, pow) ? (c.regge * CV) / PERDITA / (f.rs * GIRO) : Infinity;

// conta la potenza del motore per il gas aperto, a qualunque giro: è quella scritta in Officina
const siBrucia = (c, X, gas, pow = 1) => X.brucia || picco(c) * gas * pow > c.regge * BRUCIA;

// detto prima della gara. Il margine copre le giornate fredde, quando il motore rende di più
function rischiFrizione(c) {
  const quanti = v => virg(v, 1) + ' CV';
  const troppo = picco(c) / c.regge;
  const dati = `il motore dà ${quanti(picco(c))}, regge fino a ${quanti(c.regge)}`;
  return troppo > BRUCIA * 0.95
    ? [
        `<b>Così la frizione si brucia:</b> ${dati} e oltre ${quanti(c.regge * BRUCIA)} cede ` +
          `appena apri il gas. Montane una più forte.`,
      ]
    : troppo > 1
      ? [`La frizione slitta: ${dati}. Con una più forte non perdi velocità.`]
      : troppo > 0.95
        ? [`Frizione al limite: ${dati}.`]
        : [];
}

// Nm a gas aperto, riferiti alla ruota
const coppia = (c, r) => (c.curve(r) * CV) / PERDITA / (Math.max(r, 900) * GIRO);

function costanti(c) {
  let f = fisC.get(c.curve);

  if (f) {
    return f;
  }

  // la frizione è dimensionata sul motore: con masse giuste e stacco ideale regge la coppia al
  // regime di potenza. Molle e stacco diversi spostano il punto in cui morde
  const rs = c.I.use * 0.985;
  const T = coppia(c, rs);
  const r0 = Math.min(c.I.cl, rs * 0.85);
  f = {
    T,
    rs,
    K: (MORSO * T) / (rs * rs - r0 * r0),
    Ie: c.vol || (c.t4 ? 0.0065 + 0.000022 * c.cc : 0.0012 + 0.00001 * c.cc),
    // calore che la frizione assorbe: sopra i 20 CV è quella maggiorata, in proporzione alla potenza
    Cf: c.t4 ? 1500 : (c.marce ? 230 : 420) * Math.max(1, c.P / 20),
  };
  f.C = Array.from({ length: 401 }, (_, i) => coppia(c, i * 50));
  fisC.set(c.curve, f);
  return f;
}

const leggi = (C, r) => {
  const x = clamp(r / 50, 0, 399.99);
  const i = x | 0;
  return C[i] + (C[i + 1] - C[i]) * (x - i);
}; // tabella della coppia, ogni 50 giri

// Stato iniziale allo stacco, con freno e gas tenuti
const inizio = (c, o = {}) =>
  Object.assign(c.marce ? Marce.riparti(o) : o, {
    v: o.v || 0,
    rpm: Math.min(c.clutch * 0.985, c.lim),
    rap: c.lo,
    att: 0,
    pitch: 0,
    wv: 0,
    su: 0,
    cal: 0,
    brucia: 0,
    sfr: 1,
    Fr: 0,
    a: 0,
    bo: c.tur ? c.b * sali(c.clutch, c.tur) : 0,
  });

// Accelerazione che alza l'anteriore, all'angolo q: cala salendo e oltre il punto di equilibrio
// diventa negativa, cioè lo scooter cade all'indietro da solo
const equilibrio = (c, peso = 0) => Math.PI / 2 - Math.atan2(c.gh, c.gx + CORPO * peso);

const soglia = (c, q, peso = 0) =>
  G / Math.tan(Math.atan2(c.gh, c.gx + CORPO * peso) + Math.max(0, q));

// Quanta potenza del motore arriva a terra con cinghia e variatore. w: giri della ruota
const rendimento = (c, w, rap) =>
  c.eff *
  // una frizione migliore trascina meno a vuoto
  (1 - 0.02 * clamp(1.06 - c.mor, 0, 1)) *
  (1 -
    0.05 * Math.pow(clamp((w * c.hi) / c.shift, 0, 1), 6) -
    // la cinghia piegata stretta sulla puleggia motrice, a rapporto corto, perde di più: con
    // ingranaggi troppo lunghi ci resta a lungo
    ((c.t4 ? 0.08 : 0.16) * (rap - c.hi)) / (c.lo - c.hi));

// Potenza di picco nella scala di c.P. È più bassa di c.P se il limitatore taglia prima del picco
function picco(c) {
  const f = costanti(c);

  if (f.picco == null) {
    f.picco = c.curve(c.peak);

    for (let r = 1500; r <= c.lim + 250; r += 50) {
      f.picco = Math.max(f.picco, c.curve(r));
    }
  }

  return f.picco;
}

// Quanta della potenza di picco del motore arriva a terra con la trasmissione montata, da 0 a 1
const resaTrasmissione = c => (potenzaRuota(c).P * PERDITA) / picco(c);

// Potenza di picco alla ruota, in CV, come su un banco a rulli: gas aperto e velocità che sale,
// con il variatore che lavora o in una marcia sola. giri: a quale regime si misura
function potenzaRuota(c) {
  const f = costanti(c);
  const tetto = tettoFrizione(c, f, 1);
  const massimo = c.lim + 250;
  let P = 0;
  let giri = c.peak;

  const prova = (r, resa) => {
    const p = ((Math.min(coppia(c, r), tetto) * r * GIRO) / CV) * resa;

    if (p > P) {
      P = p;
      giri = r;
    }
  };

  if (c.marce) {
    for (let r = 1500; r <= massimo; r += 25) {
      prova(r, c.eff);
    }

    return { P, giri };
  }

  for (let r = 1500; r <= massimo; r += 25) {
    // sotto il regime di cambiata il rapporto è il più corto, sopra il più lungo
    const rap = r < c.shift ? c.lo : c.hi;
    prova(r, rendimento(c, r / rap, rap));
  }

  if (c.shift <= massimo) {
    for (let i = 0; i <= 40; i++) {
      const rap = lerp(c.hi, c.lo, i / 40);
      prova(c.shift, rendimento(c, c.shift / rap, rap));
    }
  }

  return { P, giri };
}

// Un passo di h secondi. X: stato. u: thr gas, fermo ruota bloccata dal freno, fre frenata (m/s²),
// peso -1..1, aiuto 0 pieni 1 medi 2 nessuno,
// pow potenza relativa, ter variazione dell'aderenza, res resistenze (m/s²), ade(F) spinta massima
// della gomma, lim spinta che il pilota si concede
function passo(c, X, u, h) {
  const f = costanti(c);
  const thr = u.thr;
  const m = c.mass;
  const w = (X.v / CIRC) * 60;
  const sh = c.shift * (0.72 + 0.28 * thr);
  const A = (2 * Math.PI) / CIRC;

  const ew = rendimento(c, w, X.rap);

  let r = X.att ? w * X.rap : X.rpm;
  let tb = 1;

  if (c.tur) {
    const s = sali(r, c.tur);
    const o = c.b * s * clamp(thr * 1.1, 0, 1);
    X.bo += (o - X.bo) * Math.min(1, h / (o > X.bo ? 0.22 + 0.2 * c.b : 0.1));
    tb = (1 + (c.kb * X.bo) / c.b) / (1 + c.kb * s);
  }

  const Tf = 0.16 * f.T * Math.min(1.3, r / f.rs);
  const Tm = leggi(f.C, r) * tb * (u.pow ?? 1);
  const Te = thr * Tm - (1 - thr) * (r > 1900 ? Tf : Math.min(0, Tf - (1900 - r) * 0.02));
  const fade = 1 - 0.5 * clamp((X.cal - 150) / 150, 0, 1);
  let F = 0;

  if (c.marce) {
    F = Marce.spinta(c, X, u, h, f, fade);
  } else if (u.fermo) {
    // ruota ferma: il pilota tiene i giri appena sotto l'attacco delle masse
    const want = lerp(1900, Math.min(c.clutch * 0.985, c.lim), thr);
    X.att = 0;
    X.rap = c.lo;
    X.rpm =
      r + (clamp((want - r) * GIRO * 9, -Tf / f.Ie, (Tm * Math.max(thr, 0.15)) / f.Ie) / GIRO) * h;
    X.sfr = 1;
  } else {
    // la coppia trasmessa cresce col quadrato dei giri delle masse, oltre lo stacco
    const rd = (r * c.lo) / X.rap;
    const molle =
      rd > c.clutch ? ((f.K * (rd * rd - c.clutch * c.clutch) * X.rap) / c.lo) * fade : 0;

    if (molle && !X.salva && siBrucia(c, X, thr, u.pow)) {
      X.brucia = 1;
    }

    const cap = X.brucia ? 0 : Math.min(molle, tettoFrizione(c, f, u.pow));

    // variatore: il rapporto si allunga quanto basta per tenere il motore al regime di cambiata
    const wp = Math.max(1, ((X.v + X.a * h) / CIRC) * 60);
    let k1 =
      X.rap +
      clamp(
        clamp(sh / wp, c.hi, c.lo) - X.rap,
        -X.rap * Math.max(2.5 * h, 0.02),
        X.rap * Math.max(1.5 * h, 0.01),
      );

    if (X.att) {
      const kp = (k1 - X.rap) / h;
      const al = A * (kp * X.v + X.rap * X.a);
      const senzaCambio = Te - f.Ie * A * X.rap * X.a;
      let Tc = Te - f.Ie * al;

      // allungando in fretta il rapporto il volano spinge più di quanto la frizione tenga: il
      // variatore si muove solo fin dove la frizione regge
      if (Tc > cap && senzaCambio <= cap) {
        Tc = cap;
        k1 = X.rap + (((senzaCambio - cap) / (f.Ie * A)) * h) / Math.max(1, X.v);
      }

      if (Math.abs(Tc) > cap && !(Tc < 0 && cap > 0 && -Tc < cap * 1.2)) {
        X.att = 0;
        X.rpm = r;
      } else {
        F = Tc * X.rap * A * ew;
        X.rap = k1;
        X.sfr = 0;
      }
    }

    if (!X.att) {
      const rb = w * X.rap;
      const sg = r >= rb ? 1 : -1;
      const d = cap && cap === molle ? (((2 * f.K * rd * c.lo) / X.rap / GIRO) * X.rap) / c.lo : 0;
      const al = (Te - sg * cap) / (f.Ie + h * d);
      const Tc = cap ? Te - f.Ie * al : 0;
      F = Tc * X.rap * A * ew;
      X.cal += (Math.abs(Tc * (r - rb)) * GIRO * h) / f.Cf;
      X.rpm = Math.max(0, r + (al * h) / GIRO);
      X.sfr = X.rpm > 500 ? clamp(1 - rb / X.rpm, 0, 1) : 0;

      if (cap && cap < molle) {
        X.rap = k1;
      } else if (thr > 0.05) {
        X.rap = clamp(X.rap * (1 - clamp((9 * (X.rpm - sh)) / sh, -3, 3) * h), c.hi, c.lo);
      }

      X.gi = sg;
    }
  }

  X.cal = Math.max(0, X.cal - (X.cal * h) / 45);
  // impennata: conta solo la spinta che arriva davvero a terra
  const p = u.peso || 0;
  const kg = 1 + ((u.ter ?? 1) - 1) * 1.3;
  const sq = q => soglia(c, q, p) * kg;
  const Fm = F / m;
  const tr = u.ade ? u.ade(Fm) : 1e9;
  let a = Math.min(Fm, tr);
  let fp = X.pitch > 0 ? u.fre || 0 : 0;
  X.pat = Fm > tr * 1.02;
  X.Fr = a;
  // il pilota esperto dosa con il freno posteriore: aiuti pieni la ruota si stacca appena, medi non
  // si ribalta, nessuno tutto a mano. Più l'anteriore sale, meno si può spingere
  X.su = X.pitch > 0.02 ? X.su + h : Math.max(0, X.su - h * 2);
  let ai = 0;

  if (u.aiuto === 0) {
    ai =
      a -
      (sq(X.pitch) +
        50 * (lerp(0.03, 0.02, clamp((X.su - 0.3) / 0.8, 0, 1)) - X.pitch) -
        11 * X.wv);
  } else if (u.aiuto === 1) {
    ai = a - (sq(X.pitch) + 18 * (0.1 - X.pitch) - 5 * X.wv);
  }

  if (u.lim) {
    ai = Math.max(ai, a - u.lim);
  }

  ai = Math.max(0, Math.min(ai, a));
  a -= ai;
  X.ai = ai;

  if (X.pitch > 0 || a > sq(0)) {
    const r1 = Math.hypot(c.gx + CORPO * p, c.gh);
    const f0 = Math.atan2(c.gh, c.gx + CORPO * p);
    const hq = r1 * Math.sin(f0 + Math.max(0, X.pitch));
    X.wv += (((a - fp - sq(X.pitch)) * hq) / 1.7 - (X.pitch > 0 ? X.wv * 4 : 0)) * h;
    X.pitch += X.wv * h;

    if (X.pitch <= 0) {
      X.bot = X.wv < -0.9 && X.v > 1;
      X.pitch = 0;
      X.wv = 0;
    }
  } else {
    X.wv = 0;
  }

  const v0 = X.v;
  a = ((a - (u.fre || 0) - (u.res || 0)) * m) / (m + INE);
  X.v = u.fermo || (v0 < 0.05 && a < 0) ? 0 : Math.max(0, v0 + a * h);
  X.a = u.fermo ? 0 : (X.v - v0) / h;

  if (c.marce) {
    return Marce.aggancia(X, h);
  }

  if (X.att) {
    X.rpm = (X.v / CIRC) * 60 * X.rap;
  } else if (!u.fermo) {
    const rb = (X.v / CIRC) * 60 * X.rap;

    if ((rb * c.lo) / X.rap > c.clutch && (X.rpm - rb) * X.gi <= 0) {
      X.att = 1;
      X.rpm = rb;
      X.sfr = 0;
    }
  }

  if (X.att && (X.rpm * c.lo) / X.rap < c.clutch * 0.97) {
    X.att = 0;
  }

  return X;
}

// Prova strumentale senza vento: tempo e velocità sulla distanza m, con pendenza media gr. Passo
// fine in partenza, poi più largo
function lancio(c, fine, gr = 0, o = {}, h0 = 1 / 60, massimo = 150) {
  const X = inizio(c);
  const g = 0.18 + G * gr;
  const u = { thr: 1, aiuto: 0, ...o };
  let t = 0;
  let s = 0;

  while (t < massimo) {
    const h = X.att && t > 0.8 && X.pitch <= 0 ? 0.05 : h0;
    u.res = (0.5 * 1.2 * (X.v > 12 ? 0.42 : 0.5) * c.cx * X.v * X.v) / c.mass + g;
    passo(c, X, u, h);
    s += X.v * h;
    t += h;

    if (fine(X, t, s)) {
      break;
    }
  }

  return { X, t, s };
}

function perf(c) {
  // prova strumentale simulata: 0-60, 0-100, velocità massima
  let t60 = null;
  let t100 = null;
  let spinge = 0; // ultimo istante in cui accelerava

  const R = lancio(c, (X, t) => {
    if (!t60 && X.v > 16.67) {
      t60 = t;
    }

    if (!t100 && X.v > 27.78) {
      t100 = t;
    }

    // con le marce la spinta manca anche a ogni cambiata e quando si impenna: deve mancare a lungo
    if (c.marce) {
      spinge = X.a < 0.02 ? spinge : t;
      return t > 3 && t - spinge > 1.2;
    }

    return t > 3 && X.a < 0.02;
  });

  return { t60, t100, vmax: R.X.v * 3.6 };
}

function tempo(c, m, v = 0, gr = 0, h0) {
  const tx = 60 + m / 5;
  // sulle strade lunghissime basta vedere chi arriva più avanti
  const massimo = m > 2000 ? 150 : 360;
  const fine = (X, t, s) => s >= m || t > tx || (t > 3 && X.v < 0.5);
  const { X, t, s } = lancio(c, fine, gr, {}, h0, massimo);
  return { t: s < m ? 999 + m - s : t - (s - m) / X.v, v: X.v };
}

// Spinta massima in partenza alla ruota, m/s², se l'anteriore restasse a terra
const spinta = c => {
  let F = 0;
  const X = inizio(c);
  const u = { thr: 1, aiuto: 0, lim: 0 };

  for (let i = 0; i < 260; i++) {
    u.res = 0.18 + (0.3 * c.cx * X.v * X.v) / c.mass;
    X.pitch = X.wv = 0;
    passo(c, X, u, 1 / 120);

    if (!X.att || c.marce) {
      F = Math.max(F, X.Fr);
    }
  }

  return F;
};

// Tutta la strada fino al traguardo scelto, o a quello indicato
const trattoIntero = (trk, d = distPer(trk, UI.scelteGara?.distanza || 402)) => ({
  da: 0,
  m: d,
  gr: pendenza(trk, d),
});

const trattiPieni = new Map();

// Il tratto più lungo che questo scooter fa a gas pieno, senza dover frenare per una curva, fino al
// traguardo scelto: da dove comincia, quanti metri e con che pendenza media. Senza curve è tutta la
// strada. Non dipende dall'usura né dalle regolazioni, così le prove restano confrontabili
function trattoPieno(mount, trk) {
  const intero = trattoIntero(trk);

  if (!trk.curve) {
    return intero;
  }

  const { us, rotto, ...nuovo } = mount;
  const chiave = trk.id + '|' + intero.m + '|' + JSON.stringify(nuovo);
  let tratto = trattiPieni.get(chiave);

  if (tratto) {
    return tratto;
  }

  const c = frizioneSana(calc(nuovo, autoSetup(nuovo, trk, intero), trk));
  const T = via3d(trk);
  const met = meteoDi(trk);
  const limite = limiteAlGas({ T, met }, c, 1);
  const X = inizio(c);
  const comandi = { thr: 1, aiuto: 0, peso: c.avanti || 0, pow: met.dens };
  let t = 0;
  let s = 0;
  let da = 0; // dove ha riaperto il gas; null mentre frena
  let lungo = 0;
  let inizioLungo = 0;

  const chiudi = () => {
    if (da !== null && s - da > lungo) {
      lungo = s - da;
      inizioLungo = da;
    }

    da = null;
  };

  while (s < intero.m && t < 900) {
    const h = X.att && t > 0.8 && X.pitch <= 0 ? 0.05 : 1 / 60;
    X.tuck = X.v > 12 ? 1 : 0;
    suStrada(c, X, comandi, met, T.grade(s), met.w, h);

    if (X.v > limite(s)) {
      X.v = limite(s);
      chiudi();
    } else {
      da ??= s;
    }

    s += X.v * h;
    t += h;
  }

  chiudi();

  if (lungo < intero.m - 10) {
    const m = Math.max(50, Math.floor(lungo / 10) * 10);
    tratto = { da: inizioLungo, m, gr: (T.Y(inizioLungo + m) - T.Y(inizioLungo)) / m };
  } else {
    tratto = intero;
  }

  if (trattiPieni.size > 300) {
    trattiPieni.clear();
  }

  trattiPieni.set(chiave, tratto);
  return tratto;
}

const pista = (trk, { m, gr } = trattoIntero(trk)) => [m, 0, gr];

// Rapporti migliori da fermi su quel tratto, con la sua pendenza media
function rapporti(c, trk, mod, tratto) {
  const q = pista(trk, tratto);
  const lm = Math.min(c.lim, c.max + 300);
  const cu = c.curve;
  // i rapporti giusti sono quelli di una frizione che tiene
  c = {
    ...frizioneSana(c),
    mor: 1,
    curve: r => cu(r) * (r > lm ? Math.max(0, 1 - (r - lm) / 250) : 1),
  };

  const L = coppie(mod)
    .slice()
    .sort((a, b) => a.r - b.r);

  const T = [];
  const p = i => (T[i] ??= tempo({ ...c, lo: c.vlo * L[i].r, hi: c.vhi * L[i].r }, ...q, 1 / 30).t);
  let b = 0;

  // prima una coppia ogni quattro, poi le vicine della migliore
  for (let i = 0; i < L.length; i += 4) {
    if (p(i) < p(b)) {
      b = i;
    }
  }

  for (let i = Math.max(0, b - 3), e = Math.min(L.length - 1, b + 3); i <= e; i++) {
    if (p(i) < p(b)) {
      b = i;
    }
  }

  return { ...L[b], t: p(b) };
}

const messeAPunto = new Map();

// Le regolazioni del meccanico. Non dipendono dall'usura. Provare i rapporti costa: ogni risultato
// si tiene da parte
function autoSetup(mount, trk, tratto = trattoPieno(mount, trk)) {
  const { us, rotto, ...nuovo } = mount;
  const chiave = [trk.id, tratto.da, tratto.m, JSON.stringify(nuovo)].join('|');
  let a = messeAPunto.get(chiave);

  if (!a) {
    a = baseSetup(nuovo, trk);
    const k = rapporti(calc(nuovo, a, trk), trk, nuovo.m, tratto);
    a.zp = k.zp;
    a.zs = k.zs;

    if (messeAPunto.size > 600) {
      messeAPunto.clear();
    }

    messeAPunto.set(chiave, a);
  }

  return { ...a };
}

function baseSetup(mount, trk) {
  if (is4(mount.m)) {
    return baseSetup4(mount, trk);
  }

  const I = ideals(mount, trk);
  const cil = part('cil', mount.cil);

  const fit = (k, x) => {
    const d = ADJ[k];
    return +clamp(Math.round(x / d.step) * d.step, d.min, d.max).toFixed(2);
  };

  return {
    mix: fit('mix', I.mix),
    jet: fit('jet', I.jet),
    pil: fit('pil', I.pil),
    spi: 3,
    adv: I.adv,
    sq: 0.6,
    vc: fit('vc', camera(cil, I.rc + 0.9, 0.6)),
    zp: 3,
    zs: conMarce(mount.m) ? 0 : 3,
    rol: fit('rol', I.rol),
    mol: 1,
    cl: fit('cl', I.cl),
    fp: fit('fp', I.fp),
    fd: fit('fd', I.fd),
    rp: fit('rp', I.rp),
    rd: fit('rd', I.rd),
    alt: 20,
    pf: fit('pf', I.press),
    pr: fit('pr', I.press),
    bb: 70,
  };
}

// Temperatura che il motore raggiunge tirando: nelle prove corte si ferma prima, sui rettilinei
// lunghi arriva a regime
const tiro = (c, trk) => {
  const T = 51 + (c.heat - 48) * 1.05;
  const d = distPer(trk, UI.scelteGara?.distanza || 402);
  return 62 + (T - 62) * Math.max(0.66, 1 - Math.exp(-(8 + d / 38) / 16));
};

function rischi(c, trk) {
  const o = [];
  const n = x => Math.round(x);
  const T = tiro(c, trk);
  const m = c.tmax - T;
  const g = (perf(c).vmax / 3.6 / CIRC) * 60 * c.hi;
  const r = Math.max(Math.min(c.shift, c.lim + 250), Math.min(g, c.lim + 250)) - c.max;

  if (m < 0) {
    o.push(
      '<b>Così grippa:</b> arriva a ' +
        n(T) +
        ' °C e questo olio, con questa miscela, regge fino a ' +
        n(c.tmax) +
        ' °C. Più raffreddamento, olio migliore o getto più grande.',
    );
  } else if (m < 4) {
    o.push(
      'Margine stretto sulla temperatura: ' +
        n(T) +
        ' °C previsti, il velo d’olio cede a ' +
        n(c.tmax) +
        ' °C.',
    );
  }

  if (r > 300) {
    o.push(
      '<b>Così spacchi l’albero:</b> gira a ' +
        n((c.max + r) / 50) * 50 +
        ' giri e regge fino a ' +
        n(c.max + 300) +
        '. Rulli più pesanti, rapporti più lunghi o imbiellaggio rinforzato.',
    );
  } else if (r > 0) {
    o.push('Albero al limite: qualche centinaio di giri in più e si rompe.');
  }

  o.push(...rischiFrizione(c));

  if (c.marce) {
    o.push(...Marce.rischi(c, trk));
  }

  if (c.det > 0.6 || c.tocca) {
    o.push(
      '<b>' +
        (c.tocca ? 'Il pistone tocca la testa' : 'Detona') +
        ':</b> insistendo ' +
        (c.tocca ? 'rovini tutto.' : 'buchi il pistone.'),
    );
  }

  return o;
}

// Usura durante la corsa. cal: grippaggio, bat: detonazione e pistone, gir: fuori giri dell'albero.
// A 1 il motore si rompe
const GUASTI = {
  grip: [
    'Motore grippato',
    'Il pistone si è fuso contro la canna: troppo caldo per l’olio che avevi.',
  ],
  pist: ['Pistone bucato', 'Detonazione o contatto con la testa: il cielo del pistone ha ceduto.'],
  alb: ['Albero motore spezzato', 'Troppi giri per l’imbiellaggio: la biella ha ceduto.'],
  bie: ['Biella piegata', 'Troppa pressione per le bielle montate: una ha ceduto.'],
  cin: ['Cinghia spezzata', 'Troppi cavalli per troppo tempo: la cinghia del variatore ha ceduto.'],
  // scooter a marce
  cro: ['Crociera rotta', 'Troppi cavalli per la crociera montata: le marce non tengono più.'],
  tor: ['Albero motore spezzato', 'Troppi cavalli per l’albero montato: ha ceduto.'],
  fri: ['Frizione bruciata', 'Troppi cavalli per la frizione montata: ne serve una più forte.'],
};

function sforzo(P, c, dt, race) {
  if (P.rotto || P.done) {
    return;
  }

  P.usa = P.usa || { cal: 0, bat: 0, gir: 0, cin: 0, k: 0.85 + Math.random() * 0.3 };
  const u = P.usa;
  const o = P.temp - c.tmax;
  const g = P.rpm - c.max - 300;
  u.cal = Math.max(0, u.cal + (o > 0 ? (o * dt) / 22 : -dt * 0.04));

  if (P.thr > 0.2 && P.rpm > (c.t4 ? 2800 : 5000)) {
    u.bat +=
      ((Math.max(0, c.det - 0.6) / 18) * P.thr +
        c.tocca * Math.max(0, P.rpm / c.peak - 0.8) * 0.5) *
      dt;
  }

  if (g > 0) {
    u.gir += (Math.pow((g + 150) / 500, 1.5) * dt) / 3;
  }

  if (c.car > 0.03 && P.bo > 0) {
    u.gir += (clamp((P.bo - (c.b - c.car)) / 0.3, 0, 3) * dt) / 5;
  }

  // la cinghia si scalda a pieni cavalli e si riprende appena si chiude il gas
  if (c.cin) {
    const cv = c.curve(P.rpm) * P.thr;
    u.cin = Math.max(0, u.cin + (cv > c.cin ? (cv / c.cin - 1) / 9 : -0.16) * dt);
  }

  if (c.marce) {
    Marce.sforzo(P, c, u, dt);
  }

  if (P.v > 12 && P.sfr > 0.03 && slittaFrizione(c, P.pow)) {
    u.fri = Math.min(1, (u.fri || 0) + dt);
  }

  for (const [k, w, m] of [
    ['cro', 'r', 'La crociera gratta: tocca il freno!'],
    ['tor', 't', 'L’albero flette: tocca il freno!'],
    ['fri', 'f', 'La frizione slitta: troppi cavalli!'],
    ['cin', 'n', 'Puzza di cinghia: tocca un attimo il freno!'],
    ['cal', 'c', 'Il motore si indurisce: tocca il freno!'],
    ['bat', 'b', 'Batte in testa: tocca il freno!'],
    [
      'gir',
      'g',
      c.car > 0.03 ? 'Le bielle soffrono: tocca il freno!' : 'Fuori giri: l’albero vibra!',
    ],
  ]) {
    if (u[k] > 0.45 && !u[w]) {
      u[w] = 1;
      race.msg(m, 'bad');
    }
  }

  // i picchi della gara, per l'usura
  u.max ||= {};

  for (const k of ['cal', 'bat', 'gir', 'cin', 'cro', 'tor', 'fri']) {
    u.max[k] = Math.max(u.max[k] || 0, u[k] || 0);
  }

  P.duro = clamp(1 - Math.max(0, u.cal - 0.4) * 0.35, 0.7, 1);

  const t = P.brucia
    ? 'fri'
    : u.gir > u.k
      ? c.car > 0.03 && g <= 0
        ? 'bie'
        : 'alb'
      : u.cal > u.k
        ? 'grip'
        : u.bat > u.k
          ? 'pist'
          : u.cin > u.k
            ? 'cin'
            : u.cro > u.k
              ? 'cro'
              : u.tor > u.k
                ? 'tor'
                : P.cede && P.s > P.cede.s
                  ? P.cede.t
                  : 0;

  // il proprietario non resta a piedi (capo.js)
  if (t && race.capo) {
    P.usa = P.cede = null;
    P.duro = 1;
    race.protetto = 1;
    return;
  }

  if (t) {
    P.rotto = t;
    P.duro = 0;
    salvataggio.mount.rotto = t;
    salva();
    race.msg(GUASTI[t][0] + '!', 'bad');
    race.fx.crash = 1;
  }
}

const costoGuasto = m => {
  if (is4(m.m)) {
    return guasto4(m);
  }

  const cil = part('cil', m.cil);
  const alb = part('alb', m.alb);
  // nei motori a più cilindri se ne rovina uno solo
  const costo = cil.ric || cil.price;

  const x =
    {
      grip: Math.max(60, costo * 0.35),
      pist: Math.max(80, costo * 0.45),
      alb: Math.max(130, (cil.alb ? costo * 0.45 : alb.price * 0.9) + costo * 0.15),
      cin: 95,
      cro: 90 + Usura.prezzo(m, 'var'),
      tor: 60 + Usura.prezzo(m, 'alb'),
      fri: 30 + Usura.prezzo(m, 'fri'),
    }[m.rotto] || 0;

  return Math.round(x / 5) * 5;
};

function advice(mount, a, trk) {
  // lettura della candela e consigli del meccanico
  if (is4(mount.m)) {
    return advice4(mount, a, trk);
  }

  const c = calc(mount, a, trk);
  const I = c.I;
  const o = [];

  const plug =
    c.eMax < -0.06
      ? ['Candela bianca', 'Magra: rischi il grippaggio. Aumenta il getto del massimo.', '#f3f0e6']
      : c.eMax < -0.025
        ? ['Candela chiara', 'Un filo magra: spinge, ma scalda.', '#d9c9a4']
        : c.eMax < 0.035
          ? ['Candela nocciola', 'Carburazione giusta al massimo.', '#a8713a']
          : c.eMax < 0.09
            ? ['Candela scura', 'Un po’ grassa: riduci il getto del massimo.', '#5a3a22']
            : [
                'Candela nera e bagnata',
                'Molto grassa: il motore mura e quattro-tempeggia.',
                '#1b1512',
              ];

  const d = c.shift - I.use;
  const T = taratura(part('cil', mount.cil));

  if (T) {
    o.push(
      'Di questo motore non conosco le misure migliori: fasi, squish, compressione, anticipo, ' +
        'rulli, molla e rapporti trovali tu, guardando i cavalli e il tempo.',
    );
  }

  if (d > 450 && !T) {
    o.push(
      'La trasmissione cambia ' +
        Math.round(d / 50) * 50 +
        ' giri sopra il regime ideale: rulli più pesanti.',
    );
  }

  if (d < -450 && !T) {
    o.push(
      'La trasmissione cambia ' +
        Math.round(-d / 50) * 50 +
        ' giri sotto il regime ideale: rulli più leggeri.',
    );
  }

  if (a.cl < I.use * 0.68) {
    o.push('La frizione attacca troppo presto: alza lo stacco.');
  }

  if (a.cl > I.use * 0.93) {
    o.push('La frizione slitta troppo a lungo: abbassa lo stacco.');
  }

  if (c.eMid < -0.05) {
    o.push('Vuoto ai medi: alza lo spillo.');
  }

  if (c.eMid > 0.06) {
    o.push('Borbotta ai medi: abbassa lo spillo.');
  }

  if (Math.abs(c.ePil) > 0.12) {
    o.push(
      c.ePil < 0
        ? 'Riapre magro: getto del minimo più grande.'
        : 'Riapre grasso: getto del minimo più piccolo.',
    );
  }

  const m = T ? { zp: a.zp, zs: a.zs } : autoSetup(mount, trk);
  const giusto = totale(m.zp, m.zs, mount.m);
  const F = famiglia(mount.m);
  const nm = ZPF[F][m.zp].join('/') + (c.marce ? '' : ' e ' + ZSF[F][m.zs].join('/'));

  if (c.fin > giusto * 1.1 && !T) {
    o.push('Rapporti troppo corti: finisci i giri presto. Prova ' + nm + '.');
  }

  if (c.fin < giusto * 0.9 && !T) {
    o.push('Rapporti troppo lunghi: perdi spunto. Prova ' + nm + '.');
  }

  if (c.tocca) {
    o.push(
      'Squish troppo stretto: agli alti il pistone tocca la testa. Aggiungi spessore alla base.',
    );
  } else if (c.det > 0.6) {
    o.push('Detona: troppa compressione, squish largo o troppo anticipo.');
  }

  {
    const rc = compressione(part('cil', mount.cil), a).rc;
    const i = part('cil', mount.cil).rc;

    if (rc < i - 1 && !T) {
      o.push('Compressione bassa per questo cilindro: riduci il volume della camera.');
    }
  }

  {
    const z = consigliaZav(mount, a, trk, c);

    if (z) {
      o.push(z);
    }
  }

  if (c.shift > c.lim) {
    o.push('Superi il limitatore: ' + Math.round(c.lim) + ' giri.');
  }

  o.unshift(...rischi(c, trk));

  if (c.dO < -0.25) {
    o.push(
      'Poco olio nella miscela: per questo olio ci vuole il ' +
        String(c.oil.mix).replace('.', ',') +
        '%.',
    );
  }

  if (c.dO > 1) {
    o.push('Troppo olio: fuma, sporca la candela e perdi cavalli.');
  }

  if (I.use < I.peak - 300) {
    o.push(
      'Il motore darebbe il meglio a ' +
        Math.round(I.peak / 100) * 100 +
        ' giri, ma accensione o albero si fermano a ' +
        Math.round(Math.min(c.lim, c.max + 300)) +
        '.',
    );
  }

  if (a.fd > I.fd + 2) {
    o.push('Davanti saltella: togli idraulica.');
  }

  if (a.fd < I.fd - 2) {
    o.push('Davanti pompa: aggiungi idraulica.');
  }

  if (a.rd > I.rd + 2) {
    o.push('Dietro saltella: togli idraulica.');
  }

  if (a.rd < I.rd - 2) {
    o.push('Dietro pompa: aggiungi idraulica.');
  }

  if (Math.max(a.pf, a.pr) > I.press + 0.2) {
    o.push('Gomme troppo gonfie per questa strada.');
  }

  if (Math.min(a.pf, a.pr) < I.press - 0.2) {
    o.push('Gomme troppo sgonfie per questa strada.');
  }

  if (part('cil', mount.cil).cc && part('cil', mount.cil).p > 22 && pezzo(mount, 'carb').cap < 31) {
    o.push('Il carburatore strozza questo cilindro: monta almeno il 28.');
  }

  if (pezzo(mount, 'carb').big && (part('cil', mount.cil).cc || 70) < 100) {
    o.push('Questo carburatore è troppo grande per il cilindro: tienilo per i 100 cc e oltre.');
  }

  const lu = mount.lu || LU0;

  if (rientro(lu) > 0.1) {
    o.push('Travasi troppo alti rispetto allo scarico: alza lo scarico o abbassa i travasi.');
  }

  if (lu.la > 2.4) {
    o.push('Scarico troppo largo: la fascia lavora male e il motore scalda.');
  }

  if (lu.sc > 1.8 && !T) {
    o.push('Scarico troppo alto: perdi compressione e coppia.');
  }

  if (!o.length) {
    o.push('Per me è a posto. Si va a correre.');
  }

  return { plug, tips: o, c };
}
