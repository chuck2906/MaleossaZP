// Stato, salvataggio, menu, garage, officina.
// Si parte da uno Zip SP 50 di serie: il primo kit si compra con i soldi in cassa o vincendo le
// scommesse
const ERC = 8; // posizione di Ercole fra gli sfidanti: da lui dipendono i premi

const ET4 = {
  ela: 'Lavorazione della testa',
  rin: 'Bielle e viti',
  carb: 'Alimentazione',
  cil: 'Cilindri e pistoni',
  acc: 'Centralina',
  oil: 'Olio motore',
  forc: 'Forcella',
  amm: 'Ammortizzatori posteriori',
};

const START = Object.fromEntries(Object.entries(PARTS).map(([k, d]) => [k, d.items[0].id]));

const fresh = () => ({
  v: 1,
  at: 0,
  name: 'Pilota',
  num: 26,
  money: 800,
  owned: Object.fromEntries(
    Object.keys(START).map(k => [k, [...new Set([PARTS[k].items[0].id, START[k]])]]),
  ),
  mount: { ...START },
  adj: {},
  look: { f: 1, r: 1, c: ['#ff3b12', '#ff9d1c', '#b9e51e'], rim: '#17181a' },
  titles: 0,
  diff: 'amatore',
  team: 0,
  cheat: false,
  sfide: 0,
  posta: null,
  boss: false,
  bossOn: true,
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
// l'ultima copia buona. zip26, il formato di prima, non si legge più: non aveva sigillo
const sigillo = j => {
  const f = s => {
    let a = 0x9e3779b9 ^ s;
    let b = 0x5bd1e995 ^ s;

    for (let i = 0; i < j.length; i++) {
      const c = j.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }

    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36).padStart(7, '0') + (a >>> 0).toString(36).padStart(7, '0');
  };

  return f(j.length * 31 + 7919) + f(0x6d5a56a9);
};

const leggi27 = k => {
  try {
    const x = localStorage.getItem(k);

    if (!x || x.slice(0, 28) !== sigillo(x.slice(28))) {
      return null;
    }

    const j = JSON.parse(x.slice(28));
    return j && j.v === 1 ? j : null;
  } catch (e) {
    return null;
  }
};

let S = fresh();
let eraBoss = false;
let ripreso = false;

{
  let j = leggi27('zip27');
  let c = false;

  try {
    c = !!localStorage.getItem('zip27');
  } catch (e) {}

  if (j) {
    try {
      localStorage.setItem('zip27b', localStorage.getItem('zip27'));
    } catch (e) {}
  } else {
    j = leggi27('zip27b');
    ripreso = c && !!j;
  }

  if (j && j.v === 1) {
    S = { ...S, ...j, opt: { ...S.opt, ...j.opt } };
  }

  eraBoss = !!S.boss;
  S.boss = false;
}

if (!S.owned.oil) {
  S.owned.oil = ['min', 'm71'];

  for (const m of [S.mount, ...(S.garage || []).map(g => g.mount)]) {
    if (m) {
      m.oil = 'm71';
    }
  }
} // chi giocava già riceve un olio adatto

const mio = (k, id) => S.cheat || (S.owned[k] || []).includes(id);

// Carter in garage da usare con un cilindro: prima il suo, poi il migliore che va bene. null se
// manca
const carterPer = cil =>
  cil.car && mio('car', cil.car)
    ? cil.car
    : PARTS.car.items.filter(i => mio('car', i.id) && adatto('car', i, cil)).at(-1)?.id || null;

// Salvataggi precedenti ai carter separati, e pezzi che non vanno con il cilindro montato
function sistema() {
  const m = S.mount;
  m.m = m.m || 'zip';

  for (const k in PARTS) {
    if (m[k] && !perMod(k, part(k, m[k]), m.m)) {
      m[k] = diSerie(k, m.m);
    }
  }

  const cil = part('cil', m.cil);

  if (!S.owned.car) {
    S.owned.car = ['orig'];

    for (const id of S.owned.cil) {
      const q = part('cil', id);
      const c = q.car;

      if (c && !q.x && !S.owned.car.includes(c)) {
        S.owned.car.push(c);
      }
    }
  }

  if (!is4(m.m) && (!m.car || !adatto('car', part('car', m.car), cil))) {
    m.car = carterPer(cil) || cil.car || 'orig';
  }

  if (!is4(m.m) && !adatto('lam', part('lam', m.lam), cil)) {
    m.lam = isRun(m.m) ? 'rorig' : m.lam === 'k4' ? 'k12' : m.lam === 'k12' ? 'k4' : 'orig';
  }

  for (const k in PARTS) {
    S.owned[k] = S.owned[k] || [PARTS[k].items[0].id];
    m[k] = m[k] || PARTS[k].items[0].id;
  }

  m.pil = { ...PIL0 }; // pezzi aggiunti al catalogo dopo il salvataggio

  // regolazioni salvate prima degli ingranaggi a denti e della testa
  for (const t in S.adj) {
    if (!RETTI.some(r => r.id === t)) {
      delete S.adj[t];
      continue;
    }

    const a = S.adj[t];

    if (a.zp != null && a.vc != null) {
      continue;
    }

    if (t === 'drag') {
      delete S.adj[t];
      continue;
    }

    const k = vicina(a.fin || 9, m.m);
    a.zp = k.zp;
    a.zs = k.zs;
    a.sq = 0.6;
    a.vc = +clamp(camera(cil, a.rc || cil.rc, 0.6), ADJ.vc.min, ADJ.vc.max).toFixed(2);
    delete a.fin;
    delete a.rc;
  }
}

// chi chiude la pagina a tabellone aperto perde la posta. Il garage si sistema in js/guardia.js,
// dopo i controlli
S.posta = null;

// Garage: S.mount, S.adj, S.luci e S.look sono sempre quelli dello scooter in uso, gli altri stanno
// in S.garage. I ricambi sono in comune
function diSerie(k, m) {
  return (
    (m && m !== 'zip' && PARTS[k].items.find(i => (i.f || i.r) && !i.price && perMod(k, i, m))) ||
    PARTS[k].items[0]
  ).id;
}

function posa() {
  if (!S.garage) {
    S.garage = [{ n: '' }];
    S.sc = 0;
  }

  S.garage[S.sc] = { ...S.garage[S.sc], mount: S.mount, adj: S.adj, luci: S.luci, look: S.look };
}

function prendi(i) {
  S.sc = i;
  const g = S.garage[i];
  S.mount = g.mount;
  S.adj = g.adj;
  S.luci = g.luci;
  S.look = g.look;

  if (S.mount) {
    for (const k in PARTS) {
      S.mount[k] = S.mount[k] || diSerie(k, S.mount.m);
    }
  }
}

function cerchi(m) {
  return m === 'zip' || isRun(m) || is4(m) ? '#17181a' : '#c9ccd0';
}

function nuovoScooter(m, usa) {
  const mount = { m, pil: { ...PIL0, ...S.mount.pil } };

  for (const k in PARTS) {
    mount[k] = diSerie(k, m);

    if (!S.owned[k].includes(mount[k])) {
      S.owned[k].push(mount[k]);
    }
  }

  S.garage.push({
    n: '',
    mount,
    adj: {},
    luci: {},
    look: { f: 1, r: 1, c: [...MODELLI[m].c], rim: cerchi(m) },
  });

  if (usa) {
    posa();
    prendi(S.garage.length - 1);
  }
}

const nomeSc = g => g.n || MODELLI[g.mount.m]?.n || 'Zip SP';

// Premi speciali: Sfera a chi batte Ercole, Runner a chi lo batte su tutte le strade. Chi aveva
// vinto dei titoli nel vecchio campionato li tiene
function prepara(g, k) {
  const t = TROFEI[k];
  const lu = Object.fromEntries(Object.entries(LUCI).map(([q, d]) => [q, d.best]));
  g.tr = k;
  g.n = g.n || t.n;
  g.mount = { m: k, pil: g.mount.pil, ...t.mount, lu };
  g.adj = {};
  g.luci = { ...g.luci, [t.mount.cil]: { ...lu } };

  for (const q in t.mount) {
    if (!S.owned[q].includes(t.mount[q])) {
      S.owned[q].push(t.mount[q]);
    }
  }
}

function trofeo(k) {
  nuovoScooter(k);
  const g = S.garage.at(-1);
  prepara(g, k);
  g.look.c = [...TROFEI[k].c];

  if (!S.vinti.includes(k)) {
    S.vinti.push(k);
  }
}

// Rivendita: 60% del prezzo in concessionaria, i premi hanno un valore fisso. I ricambi restano in
// magazzino
const valore = g =>
  Math.max(
    50,
    (g.tr ? TROFEI[g.tr].vale : Math.round((MODELLI[g.mount.m].price || 2000) * 0.06) * 10) -
      costoGuasto(g.mount),
  );

function vendi() {
  const i = S.sc;
  const g = S.garage[i];

  if (S.garage.length < 2) {
    return 0;
  }

  const v = valore(g);
  S.garage.splice(i, 1);
  S.money += v;
  prendi(Math.min(i, S.garage.length - 1));
  save();
  return v;
}

function haTrofeo(k) {
  return S.garage.some(g => g.tr === k);
}

// S.re: strade su cui Ercole è stato battuto. Restano nel salvataggio anche quelle tolte dal gioco,
// ma per il Runner contano solo le attuali
function vinte() {
  return (S.re || []).filter(id => RETTI.some(r => r.id === id)).length;
}

function premi() {
  const o = [];

  for (const k in TROFEI) {
    if (
      (S.titles >= (k === 'sfera' ? 1 : 2) ||
        (k === 'sfera' ? (S.re || []).length : vinte()) >= TROFEI[k].p) &&
      !S.vinti.includes(k)
    ) {
      trofeo(k);
      o.push(TROFEI[k].n);
    }
  }

  return o;
}

// Migliori tempi: S.tempi['strada_distanza'], dal più veloce, con i primi 5 di ogni cilindrata
function registra(st, d, o) {
  const T = S.tempi;
  const k = st + '_' + d;
  const L = [...(T[k] || []), o].sort((a, b) => a.t - b.t);
  const n = {};
  T[k] = L.filter(x => (n[x.cc] = (n[x.cc] || 0) + 1) <= 5);
  return T[k].includes(o) ? 1 + T[k].filter(x => x.cc === o.cc).indexOf(o) : 0;
}

// I record fatti prima della classifica hanno solo cilindrata e tempo
function tempiOk() {
  if (S.tempi) {
    return;
  }

  S.tempi = {};

  for (const [k, t] of Object.entries(S.drag || {})) {
    const m = /^(?:([a-z]+)_)?(\d+)_(\d+)$/.exec(k);

    if (m && t > 0 && RETTI.some(r => r.id === (m[1] || 'drag') && r.dist.includes(+m[2]))) {
      registra(m[1] || 'drag', +m[2], { t: +t.toFixed(3), cc: +m[3] });
    }
  }
}

function garageOk() {
  tempiOk();

  if (S.punta?.st === 'SS624 Palermo–Sciacca') {
    S.punta.st = 'Ponte a Ponte';
  }

  for (const g of S.garage || []) {
    if (g.mount) {
      g.mount.pil = { ...PIL0 };
    }
  } // i vecchi salvataggi avevano il pilota regolabile

  if (!Array.isArray(S.garage) || !S.garage.length) {
    S.garage = [{ n: '' }];
    S.sc = 0;
    posa();
  }

  S.sc = clamp(S.sc | 0, 0, S.garage.length - 1);
  const u = S.sc;
  S.vinti = S.vinti || [];

  // chi aveva vinto i premi quando erano di serie li ritrova preparati
  if (!S.premiOk) {
    for (const k in TROFEI) {
      if (S.vinti.includes(k) && !haTrofeo(k)) {
        const g = S.garage.find(g => g.mount.m === k);

        if (g) {
          prepara(g, k);
        }
      }
    }
  }

  S.premiOk = 1;

  for (let i = 0; i < S.garage.length; i++) {
    prendi(i);
    sistema();
    montati();
    posa();
  }

  prendi(u);

  if (S.sfide === ERC && (S.re || []).length) {
    S.sfide++;
  }

  premi();
}

// Quello che è già montato resta tuo, anche se allora era gratis
function montati() {
  for (const k in PARTS) {
    if (!S.owned[k].includes(S.mount[k]) && part(k, S.mount[k]).id === S.mount[k]) {
      S.owned[k].push(S.mount[k]);
    }
  }
}

let race = null;
let garage = null;
let cloud = null;
let cloudT = 0;

function save() {
  posa();
  S.at = Date.now();
  const j = JSON.stringify(S);

  try {
    localStorage.setItem('zip27', sigillo(j) + j);
  } catch (e) {}

  if (cloud) {
    clearTimeout(cloudT);
    cloudT = setTimeout(() => cloud.set({ j }).catch(() => {}), 900);
  }
}

async function initCloud() {
  try {
    const [db, u] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);

    if (!db || !u) {
      return;
    }

    const id = await u.id();

    if (!id) {
      return;
    }

    const d = db.doc('data/users/' + id + '/save');
    const n = await d.get();

    if (n.exists) {
      const o = JSON.parse(n.data().j);

      if (o.v === 1 && o.at > S.at && !race) {
        S = { ...fresh(), ...o };
        garageOk();
        S.posta = null;
        garage.refresh();
        UI.go(UI.cur);
      }
    } else if (n.metadata?.fromCache) {
      return;
    }

    cloud = d;
  } catch (e) {}
}

const senzaTarga = m => (m.aer && m.aer !== 'orig' ? 1 : 0); // da "Senza portatarga" in su

const playerLook = () => ({
  ...S.look,
  m: S.mount.m,
  tb: S.mount.tur && S.mount.tur !== 'no' ? 1 : 0,
  np: senzaTarga(S.mount),
  zv: part('zav', S.mount.zav).kg,
  num: S.num,
  name: S.name,
  te: okTeam(S.team),
});

const trk = strada;
const nextTrack = () => strada(UI.dr.st).id;

function getAdj(t) {
  if (!S.adj[t]) {
    S.adj[t] = autoSetup(S.mount, trk(t));
  }

  S.adj[t].mix ??= part('oil', S.mount.oil).mix;
  return S.adj[t];
}

// Con la centralina programmabile benzina e anticipo seguono la pressione; sui carburatori segue
// solo l'anticipo
function regola(k, v) {
  v = Guardia.num(k, v, S.mount);

  if (v == null) {
    return;
  }

  const a = getAdj(UI.tr);
  const D = trk(UI.tr);
  const m = S.mount;

  if (k === 'bst' && (part('acc', m.acc).prog || part('tur', m.tur).ecu)) {
    const o = ideals4(m, D, a);
    const n = ideals4(m, D, { ...a, bst: v });

    const f = (j, x) => {
      const d = adjD(j);
      a[j] = +clamp(x, d.min, d.max).toFixed(2);
    };

    f('adv', a.adv + n.adv - o.adv);

    if (m.m !== 'tmax500') {
      f('jet', (a.jet * n.jet) / o.jet);
    }
  }

  a[k] = v;
}

function mountPart(k, id) {
  const old = { ...S.mount };
  S.mount[k] = id;

  if (k === 'cil') {
    S.mount.lu = { ...LU0, ...S.luci[id] };
    const c = part('cil', id).car;

    if (c && S.mount.car === 'orig' && mio('car', c)) {
      S.mount.car = c;
    }

    sistema();
  }

  riporta(old);
  save();

  if (garage && (k === 'aer' || k === 'tur' || k === 'zav')) {
    garage.refresh();
  }
}

function setLuci(lu) {
  const old = { ...S.mount };
  S.mount.lu = S.luci[S.mount.cil] = lu;
  riporta(old);
  save();
}

// Le regolazioni seguono lo spostamento dei valori ideali
function riporta(old) {
  for (const t in S.adj) {
    const D = trk(t);
    const a = autoSetup(old, D);
    const b = autoSetup(S.mount, D);
    S.adj[t].mix ??= a.mix;

    for (const j of ['mix', 'jet', 'pil', 'vc', 'rol', 'cl', 'pf', 'pr', 'adv', 'bst']) {
      if (b[j] == null) {
        continue;
      }

      const d = adjD(j);
      S.adj[t][j] ??= a[j] ?? b[j];
      S.adj[t][j] = +clamp(
        old.tur !== S.mount.tur && ['jet', 'adv', 'bst', 'vc'].includes(j)
          ? b[j]
          : S.adj[t][j] + b[j] - a[j],
        d.min,
        d.max,
      ).toFixed(2);
    }

    const x = S.adj[t];
    const mo = S.mount.m;
    const A = totale(a.zp, a.zs, mo);
    const B = totale(b.zp, b.zs, mo);

    if (A !== B) {
      const k = vicina((totale(x.zp, x.zs, mo) * B) / A, mo);
      x.zp = k.zp;
      x.zs = k.zs;
    }
  }
}

const prezzo = n => (n ? eur(n) : 'Di serie');

// Il cilindro da solo può non bastare: quanto costa il carter più economico che lo accetta
const serveCarter = i => {
  if (is4(S.mount.m) || carterPer(i)) {
    return '';
  }

  const p = PARTS.car.items
    .filter(c => adatto('car', c, i) && (!c.x || S[c.x] !== false))
    .map(c => c.price);

  return p.length
    ? `<small class="manca">Serve anche un carter adatto: da ${eur(Math.min(...p))}</small>`
    : '';
};

const eur = n => n.toLocaleString('it-IT') + ' €';
const app = document.getElementById('app');

const PERSO =
  'I progressi sono salvati solo in questo browser. Se cancelli la cronologia con i ' +
  'dati dei siti, perdi tutto: soldi, scooter, ricambi e record.';

const btn = (a, t, c = '', v = '') =>
  `<button class="${c}" data-a="${a}"${v !== '' ? ` data-v="${esc(v)}"` : ''}>${t}</button>`;

const opts = (a, L, cur) =>
  `<div class="seg" role="group">` +
  L.map(
    ([v, t]) =>
      `<button data-a="${a}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">` +
      `${t}</button>`,
  ).join('') +
  `</div>`;

const head = (t, s = '') =>
  `<header>${btn('go', 'Indietro', 'back', 'home')}<h1>${t}</h1>${s}</header>`;

const UI = {
  cur: 'home',
  tr: null,

  go(s) {
    if (s !== 'garage') {
      this.vs = 0;
    }

    if (this.cur === 'garage' && s !== 'garage' && garage) {
      garage.refresh();
    }

    this.cur = s;

    if (garage) {
      garage.auto = s !== 'officina';
    }

    app.hidden = false;
    app.className = 's-' + s;
    app.innerHTML = this[s]();

    if (s === 'officina') {
      this.dopo();
    }

    const p = app.querySelector('.panel');

    if (p) {
      p.scrollTop = 0;
    }
  },

  re() {
    const p = app.querySelector('.scroller');
    const y = p ? p.scrollTop : 0;
    const f = document.activeElement?.id;
    app.innerHTML = this[this.cur]();
    const n = app.querySelector('.scroller');

    if (n) {
      n.scrollTop = y;
    }

    if (this.cur === 'officina') {
      this.dopo();
    }

    if (f) {
      document.getElementById(f)?.focus();
    }
  },

  home() {
    return (
      `<section class="panel home"><h1>Maleossa ZP</h1>` +
      `<p>Drag race tra scooter: strade vere, dodici sfidanti, soldi in palio.</p>\n    ` +
      `<nav>` +
      btn('go', `Drag race<small>${strada(this.dr.st).breve}</small>`, 'main', 'drag') +
      btn('go', `Officina<small>${eur(S.money)} in cassa</small>`, '', 'officina') +
      btn('go', `Garage<small>${esc(nomeSc(S.garage[S.sc]))}</small>`, '', 'garage') +
      btn(
        'go',
        `Team corsa<small>` + (TEAM[okTeam(S.team)]?.n || 'Scegli la squadra') + `</small>`,
        '',
        'team',
      ) +
      `${btn('go', 'Migliori tempi', '', 'tempi')}${btn('go', 'Online', '', 'online')}` +
      `${btn('go', 'Piloti', '', 'piloti')}${btn('go', 'Codici', '', 'codici')}` +
      `${btn('go', 'Opzioni', '', 'opzioni')}</nav><footer>` +
      `${WEB ? '' : '<claude-share></claude-share> '}Gioco amatoriale non ufficiale, senza ` +
      `legami con le marche citate.</footer></section>`
    );
  },

  garage() {
    const v = S.mount.m;
    const q = (n, m, x) => `<li><span>${n}</span>${m}${x || ''}</li>`;
    return (
      `<section class="panel">` +
      head('Garage', `<span class="cash">${eur(S.money)}</span>`) +
      `<div class="scroller"><h3>I tuoi scooter</h3><div class="sfide">` +
      S.garage
        .map((g, i) => {
          const c = part('cil', g.mount.cil);
          const a = calc(g.mount, baseSetup(g.mount, DRAGDEF), DRAGDEF);
          const on = i === S.sc;
          return (
            `<button data-a="usa" data-v="${i}" aria-pressed="${on}"><b>${esc(nomeSc(g))}</b><em>` +
            `${a.P.toFixed(1).replace('.', ',')} CV</em><small>` +
            `${g.n ? MODELLI[g.mount.m].n + '. ' : ''}` +
            `${c.name}, ${Math.round(a.mass - pesoPil(g.mount))} kg. ` +
            (g.mount.rotto ? '<b>' + GUASTI[g.mount.rotto][0] + '.</b> ' : '') +
            `${on ? 'In uso' : 'Tocca per usarlo'}</small></button>`
          );
        })
        .join('') +
      `</div>\n      ` +
      `<div class="cols"><label>Soprannome dello scooter in uso` +
      `<input id="scn" data-i="scn" maxlength="18" placeholder="${MODELLI[v].n}" ` +
      `value="${esc(S.garage[S.sc].n || '')}" autocomplete="off"></label></div>` +
      `<div class="row">` +
      btn('go', 'Vai in Officina', 'main', 'officina') +
      (S.garage.length < 2
        ? ''
        : this.vs
          ? btn('vendi', 'Conferma: vendi a ' + eur(valore(S.garage[S.sc])), 'buy', '1') +
            btn('vendi', 'Annulla', '', '0')
          : btn('vendi', 'Vendi a ' + eur(valore(S.garage[S.sc])))) +
      `</div><p class="fine">` +
      (S.garage.length < 2
        ? 'Per venderlo devi averne almeno un altro. '
        : this.vs
          ? 'I ricambi montati restano tuoi, le regolazioni si perdono. '
          : '') +
      `Ogni scooter ha il suo montaggio, le sue regolazioni e la sua livrea. I ricambi che ` +
      `possiedi si montano su tutti, tranne motore e trasmissione dei Runner e tutti i ` +
      `ricambi di SH e TMAX, che hanno un catalogo loro.</p>\n      ` +
      `<h3>Concessionaria</h3><ul class="parts">` +
      Object.entries(MODELLI)
        .filter(([, m]) => m.price)
        .map(
          ([k, m]) =>
            `<li><span>${m.n}<small>${m.d} Di serie, ${m.cc || 50} cc.</small></span>` +
            `${btn('vedi', 'Guarda', '', k)}` +
            btn('prendi', eur(m.price), S.money < m.price ? 'no' : 'buy', k) +
            `</li>`,
        )
        .join('') +
      `</ul>\n      ` +
      `<h3>Premi speciali</h3><ul class="parts">` +
      Object.entries(TROFEI)
        .map(
          ([k, m]) =>
            `<li><span>${m.n}<small>${m.d} <b>` +
            (S.vinti.includes(k)
              ? 'È tuo.'
              : m.p === 1
                ? 'Lo vinci battendo ' + SFIDANTI[ERC].name + ' in una sfida a soldi.'
                : 'Lo vinci battendo ' +
                  SFIDANTI[ERC].name +
                  ' su tutte e ' +
                  m.p +
                  ' le strade: ' +
                  vinte() +
                  ' fatte.') +
            `</b></small></span>${btn('vedi', 'Guarda', '', 't:' + k)}</li>`,
        )
        .join('') +
      `</ul></div></section>`
    );
  },

  piloti() {
    return (
      `<section class="panel">${head('Piloti')}<div class="scroller">` +
      `<p>I campioni di oggi e delle stagioni passate. Li sfidi nel Tabellone a 8 e nel ` +
      `Duello.</p><ul class="riders">` +
      RIDERS.map(
        r =>
          `<li><i style="background:linear-gradient(100deg,${r.c[0]} 55%,${r.c[1]} 55% ` +
          `80%,${r.c[2]} 80%);color:${inkOn(r.c[0])}">${r.num}</i><span><b>${r.name}</b>` +
          `${r.note}</span></li>`,
      ).join('') +
      `</ul><p class="fine">Titoli e piazzamenti vengono da siti dei Trofei Malossi, ` +
      `Motosprint, SportParma e RollingSteel. Numeri di gara, colori e abilità sono ` +
      `inventati per il gioco, tranne il 46 e la livrea 1997 di ` +
      `Sanchini.</p></div></section>`
    );
  },

  opzioni() {
    const o = S.opt;
    const u = Snd.user;
    return (
      `<section class="panel">${head('Opzioni')}<div class="scroller">` +
      `<h3>Aiuti alla guida</h3>` +
      opts(
        'assist',
        [
          [0, 'Pieni'],
          [1, 'Medi'],
          [2, 'Nessuno'],
        ],
        o.assist,
      ) +
      `<p class="fine">` +
      [
        'Frenata assistita, controllo della tenuta e impennata limitata.',
        'Correzione leggera: non ti ribalti, ma col gas spalancato la ruota resta su e perdi ' +
          'tempo.',
        'Tutto in mano tua: oltre il punto di equilibrio ti ribalti. Gas, freno e peso del ' +
          'corpo.',
      ][o.assist] +
      `</p>\n      ` +
      `<h3>Grafica</h3>` +
      opts(
        'gfx',
        [
          ['auto', 'Automatica'],
          ['bassa', 'Bassa'],
          ['media', 'Media'],
          ['alta', 'Alta'],
        ],
        o.gfx,
      ) +
      `<p class="fine">La risoluzione si abbassa da sola se i fotogrammi calano. Vale ` +
      `dalla prossima gara.</p>` +
      opts(
        'mosso',
        [
          [0, 'Movimento pieno'],
          [1, 'Ridotto'],
        ],
        ridotto() ? 1 : 0,
      ) +
      `<p class="fine">Riguarda la sfocatura ai bordi oltre gli 80 km/h e la vibrazione ` +
      `della camera.</p><h3>Riprese prima del via e all'arrivo</h3>` +
      opts(
        'cine',
        [
          [1, 'Sì'],
          [0, 'No'],
        ],
        o.cine === 0 ? 0 : 1,
      ) +
      `<p class="fine">Si saltano con un tocco. Per ora solo sulla SS624.</p>` +
      opts(
        'fps',
        [
          [0, 'Nascondi fps'],
          [1, 'Mostra fps'],
        ],
        o.fps ? 1 : 0,
      ) +
      `\n      ` +
      `<h3><label for="vol">Volume</label></h3>` +
      `<input type="range" id="vol" data-i="vol" min="0" max="1" step=".05" ` +
      `value="${o.vol}">\n      <h3>Suono del motore</h3>` +
      opts(
        'snd',
        [
          ['synth', 'Quello del gioco'],
          ['user', 'Registrazione vera'],
        ],
        u ? Snd.mode : 'synth',
      ) +
      `\n      ` +
      `<p class="fine">Per usare un suono vero, carica un audio o un video che hai ` +
      `registrato in pista (mp3, wav, mp4). Il gioco sceglie il tratto più pulito e lo ` +
      `intona sui giri. Il file resta sul tuo dispositivo.</p>\n      ` +
      `<label class="file">Carica audio o video` +
      `<input type="file" id="sfile" accept="audio/*,video/mp4,video/webm" ` +
      `data-i="sfile"></label><p id="smsg" role="status">` +
      `${u ? 'In uso: ' + esc(u.name) : ''}</p>\n      ` +
      (u
        ? `<label for="srpm">Giri nel tratto registrato: <output id="srpmo">` +
          `${Math.round(u.rpm)}</output></label>` +
          `<input type="range" id="srpm" data-i="srpm" min="3000" max="15000" step="50" ` +
          `value="${Math.round(u.rpm)}">` +
          (Snd.src
            ? `<label for="sat">Punto del file: <output id="sato">` +
              `${(u.at || 0).toFixed(1).replace('.', ',')} s</output></label>` +
              `<input type="range" id="sat" data-i="sat" min="0" ` +
              `max="${Math.max(0.1, (u.len || 1) - 1).toFixed(1)}" step=".1" ` +
              `value="${(u.at || 0).toFixed(1)}">`
            : '')
        : '') +
      `<div class="row">${btn('rev', 'Senti il motore')}</div>${this.taratura()}\n      ` +
      (S.boss
        ? `<h3>Modalità Boss</h3>` +
          opts(
            'boss',
            [
              [1, 'Accesa'],
              [0, 'Spenta'],
            ],
            S.bossOn === false ? 0 : 1,
          ) +
          `<p class="fine">Nella drag vinci sempre. Online gli amici vedono la scritta Boss ` +
          `accanto al tuo nome.</p>`
        : '') +
      `\n      ` +
      `<h3>Comandi</h3><dl><dt>Tastiera</dt>` +
      `<dd>Frecce o WASD, Q peso indietro, E peso avanti, C cambia visuale, P pausa</dd>` +
      `<dt>Gamepad</dt><dd>Levetta sinistra: di lato piega, su e giù sposta il peso. ` +
      `Grilletti per gas e freno, Y visuale, Start pausa</dd><dt>Telefono</dt>` +
      `<dd>Joystick a sinistra: di lato piega, su peso avanti, giù peso indietro. Pulsanti ` +
      `a destra. Meglio in orizzontale</dd></dl>\n      ` +
      `<h3>Salvataggio</h3><p>${PERSO} Anche in navigazione privata non resta nulla dopo ` +
      `la chiusura.</p><div class="row">` +
      (this.sure
        ? btn('reset', 'Conferma: cancella tutto', 'bad') + btn('unsure', 'Annulla')
        : btn('sure', 'Ricomincia da zero')) +
      `</div></div></section>`
    );
  },

  taratura() {
    const c = this.tcc || voce();
    const T = S.timbro || {};
    const ok = T[c];
    return (
      `<h3>Tara il suono su un video</h3>` +
      `<p class="fine">Il gioco ascolta 10 secondi di uno scooter vero e copia il timbro ` +
      `sulla cilindrata scelta. Serve un’accelerata senza musica né voci. L’audio non ` +
      `viene salvato.</p>` +
      opts(
        'tcc',
        [50, 70, 94, 100, 115, 125, 180, 300, 500, 560].map(n => [
          n,
          n + ' cc' + (T[n] ? ' ✓' : ''),
        ]),
        c,
      ) +
      `\n      ` +
      `<div class="row">` +
      (Tara.puo() ? btn('tscheda', 'Ascolta una scheda', 'main') : '') +
      (Tara.mic() ? btn('tmic', 'Ascolta dal microfono') : '') +
      `${btn('tprova', 'Prova il ' + c + ' cc')}` +
      `${ok ? btn('tvia', 'Togli taratura') : ''}</div>\n      <p class="fine">` +
      (Tara.puo()
        ? 'Apri il video in un’altra scheda e fallo partire. Poi premi il pulsante, scegli ' +
          'quella scheda e attiva la condivisione dell’audio.'
        : 'Fai suonare il video su un altro dispositivo vicino al microfono. Dal computer, con ' +
          'Chrome o Edge, puoi ascoltare direttamente la scheda del video.') +
      `</p><p id="tmsg" role="status">${ok ? 'Taratura del ' + c + ' cc attiva.' : ''}</p>` +
      (Object.keys(T).length
        ? `<div class="row">` + btn('tcopia', 'Copia il codice delle tarature') + `</div>`
        : '')
    );
  },

  async tara(da) {
    if (this.tz) {
      return;
    }

    this.tz = 1;
    const c = this.tcc || voce();

    const m = t => {
      const e = document.getElementById('tmsg');

      if (e) {
        e.textContent = t;
      }
    };

    m('Scegli cosa ascoltare…');
    let t;

    try {
      const r = await Tara.ascolta(da, c, n => m('Ascolto il motore… ' + Math.max(0, n)));
      t = r.sicuro
        ? `Fatto: ${c} cc tarato, motore sentito tra ${Math.round(r.da / 100) * 100} ` +
          `e ${Math.round(r.a / 100) * 100} giri.`
        : `${c} cc tarato, ma il motore si distingueva poco: se non ti convince, riprova con ` +
          `un tratto più pulito.`;
    } catch (e) {
      t =
        e.message === 'muto'
          ? 'Manca l’audio: riprova e attiva la condivisione dell’audio della scheda.'
          : e.message === 'silenzio'
            ? 'Non sento niente: controlla che il video stia suonando.'
            : e.name === 'NotAllowedError'
              ? 'Permesso negato o annullato. Dentro Claude può essere bloccato: usa il gioco dal ' +
                'link web.'
              : 'Ascolto non riuscito su questo browser. Prova con Chrome o Edge dal computer.';
    }

    this.tz = 0;

    if (race) {
      return;
    }

    if (this.cur === 'opzioni') {
      const s = app.querySelector('.scroller');
      const y = s.scrollTop;
      this.re();
      app.querySelector('.scroller').scrollTop = y;
      m(t);
    }
  },

  luci() {
    const lu = S.mount.lu || LU0;
    return (
      `<p class="fine">Lavori su: <b>` +
      `${part('cil', S.mount.cil).name}</b>. Ogni cilindro conserva la sua lavorazione.</p>` +
      `<div id="fasi">${this.fasi()}</div>` +
      Object.entries(LUCI)
        .map(
          ([k, d]) =>
            `<div class="adj"><label for="l-${k}">${d.label}<output id="lo-${k}">` +
            `${this.mm(lu[k])}</output></label><div>` +
            `<button data-a="lnud" data-v="${k},-1" aria-label="${d.label}: meno">−</button>` +
            `<input type="range" id="l-${k}" data-i="luce" data-k="${k}" min="0" max="${d.max}" ` +
            `step="${d.step}" value="${lu[k]}">` +
            `<button data-a="lnud" data-v="${k},1" aria-label="${d.label}: più">+</button></div>` +
            `<small>${d.tip}</small></div>`,
        )
        .join('')
    );
  },

  pilota() {
    return (
      `<h3>Chi guida</h3><p>Pilota da ${pesoPil(S.mount)} kg, alto ${PIL0.cm} cm. Misure ` +
      `fisse.</p>`
    );
  },

  dati() {
    const a = getAdj(this.tr);
    const cil = part('cil', S.mount.cil);
    const n = (v, d = 2) => v.toFixed(d).replace('.', ',');

    if (this.tab === 'testa') {
      const k = compressione(cil, a, S.mount.lu || LU0);
      return (
        `<div><b>${n(k.rc, 1)}:1</b>compressione geometrica</div>` +
        (cil.f
          ? `<div><b>${n(ideals4(S.mount, trk(this.tr), a).rcMax, 1)}:1</b>limite prima che ` +
            `detoni</div>`
          : `<div><b>${n(k.eff, 1)}:1</b>effettiva, a scarico chiuso</div>`) +
        `<div><b>${n(k.vs, 1)}</b>cc di cilindrata</div><div><b>` +
        `${n(k.vt)}</b>cc sopra il pistone</div>`
      );
    }

    if (this.tab === 'assetto') {
      const c = calc(S.mount, a, trk(this.tr));
      const F = spinta(c);
      const X = 1.2 * (1 + (MODELLI[S.mount.m].wl - 1) * 0.6);
      return (
        `<div><b>${n(F / G)} g</b>spinta massima in partenza</div><div><b>` +
        `${n(c.wl / G)} g</b>oltre, si impenna</div><div><b>` +
        (F > c.wl * 1.35 ? 'Molto' : F > c.wl * 1.04 ? 'Sì' : F > c.wl * 0.8 ? 'Appena' : 'No') +
        `</b>si impenna?</div><div><b>${Math.round((c.gx / X) * 100)}%</b>del peso ` +
        `davanti</div>`
      );
    }

    if (this.tab === 'turbo') {
      const c = calc(S.mount, a, trk(this.tr));
      const T = c.tur;
      const ri = part('rin', S.mount.rin).bar + (cil.bar || 0) * 0.5;
      return T
        ? `<div><b>${n(c.b)}</b>bar</div><div>` +
            `<b>+${Math.round(c.kb * 100)}%</b>di coppia in pressione</div><div><b>` +
            `${T.on}–${T.pieno}</b>giri: da quando spinge a quando è piena</div><div><b>` +
            `${n(ri)}</b>bar che reggono le bielle</div>`
        : '<p class="fine">Motore aspirato. Il kit turbo comprende turbina, collettore, ' +
            'intercooler e wastegate: prima di alzare la pressione guarda bielle, alimentazione, ' +
            'centralina e compressione.</p>';
    }

    const c = calc(S.mount, a, trk(this.tr));
    const z = ([x, y]) => n(y / x);
    const F = famiglia(S.mount.m);
    const v = r => Math.round(((c.shift * CIRC) / 60 / r) * 3.6);
    return (
      `<div><b>${z(ZPF[F][a.zp])}</b>primari</div><div><b>` +
      `${z(ZSF[F][a.zs])}</b>secondari</div><div><b>${n(c.fin)}:1</b>totale</div><div><b>` +
      `${v(c.lo)}–${v(c.hi)}</b>km/h, variatore chiuso e tutto aperto</div>`
    );
  },

  mm(v) {
    return '+' + v.toFixed(1).replace('.', ',') + ' mm';
  },

  fasi() {
    const lu = S.mount.lu || LU0;
    const f = fasi(part('cil', S.mount.cil), lu);
    const g = v => Math.round(v) + '°';

    const R = (x, y, w, b, r) =>
      `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${b - y}" rx="${r}"/>`;

    const D = (l, c) =>
      `<g ${c}>${R(160, 34 - l.sc * 9, 66 + l.la * 6, 112, 12)}` +
      [-1, 1]
        .map(
          s =>
            R(160 + s * 62, 46 - l.bo * 9, 22, 86, 7) +
            R(160 + s * 102, 66 - l.tr * 9, 34, 118, 6) +
            R(160 + s * 142, 66 - l.tr * 9, 30, 118, 6),
        )
        .join('') +
      `</g>`;

    return (
      `<svg class="luci" viewBox="0 0 320 130" role="img" aria-label="Luci del cilindro ` +
      `viste in piano: scarico al centro, booster e travasi ai lati">` +
      `${D(lu, 'fill="#ff9d1c"')}` +
      D(LU0, 'fill="none" stroke="#171717" stroke-width="1.5" stroke-dasharray="4 3"') +
      `</svg><div class="nums"><div><b>${g(f.sc)}</b>fase di scarico</div><div><b>` +
      `${g(f.tr)}</b>fase di travaso</div><div><b>${g(f.pre)}</b>prescarico</div></div>`
    );
  },

  luce(k, v) {
    if (!Object.hasOwn(LUCI, k) || !Number.isFinite(v)) {
      return;
    }

    v = +clamp(v, 0, LUCI[k].max).toFixed(1);

    if (!document.getElementById('l-' + k)) {
      return;
    }

    setLuci({ ...LU0, ...S.mount.lu, [k]: v });
    document.getElementById('l-' + k).value = v;
    document.getElementById('lo-' + k).textContent = this.mm(v);
    document.getElementById('fasi').innerHTML = this.fasi();
    this.live();
  },

  av(k, v) {
    const d = adjD(k);
    return d.names ? d.names[v] : String(v).replace('.', ',') + d.u;
  },

  dyno(cur) {
    const cv = document.getElementById('dyno');

    if (!cv) {
      return;
    }

    const w = cv.clientWidth;
    const h = cv.clientHeight;
    const k = devicePixelRatio || 1;
    cv.width = w * k;
    cv.height = h * k;
    const x = cv.getContext('2d');
    x.scale(k, k);
    const c = calc(S.mount, getAdj(this.tr), trk(this.tr));
    const mx = Math.max(12, Math.ceil(c.P / 6) * 6);
    const q4 = c.t4;
    const r0 = q4 ? 1500 : 3000;
    const r1 = q4 ? 11000 : 16000;
    const X = r => 34 + ((r - r0) / (r1 - r0)) * (w - 46);
    const Y = p => h - 24 - (p / mx) * (h - 40);
    x.font = '13px Inter,sans-serif';
    x.fillStyle = '#d9d6cf';
    x.strokeStyle = 'rgba(255,255,255,.14)';
    x.textAlign = 'right';

    for (let p = 0; p <= mx; p += mx > 90 ? 30 : (mx > 24 && h < 140) || mx > 48 ? 12 : 6) {
      x.beginPath();
      x.moveTo(34, Y(p));
      x.lineTo(w - 12, Y(p));
      x.stroke();
      x.fillText(p, 28, Y(p) + 4);
    }

    x.textAlign = 'center';

    for (let r = q4 ? 2 : 4; r <= r1 / 1000; r += w < 430 && !q4 ? 4 : 2) {
      x.fillText(r, X(r * 1000), h - 6);
    }

    const ln = (f, col, wd) => {
      x.beginPath();

      for (let r = r0; r <= r1; r += 80) {
        x.lineTo(X(r), Y(f(r)));
      }

      x.strokeStyle = col;
      x.lineWidth = wd;
      x.lineJoin = 'round';
      x.stroke();
    };

    ln(r => (c.curve(r) / r) * c.peak * 0.62, '#ff9d1c', 2);
    ln(c.curve, '#b9e51e', 3.5);
    x.setLineDash([5, 4]);
    x.strokeStyle = '#fff';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(X(c.shift), 12);
    x.lineTo(X(c.shift), h - 24);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = '#fff';
    const rt = X(c.shift) > w * 0.7;
    x.textAlign = rt ? 'right' : 'left';
    x.fillText('cambiata ' + Math.round(c.shift / 100) * 100, X(c.shift) + (rt ? -6 : 6), 18);
    x.textAlign = 'left';
    x.fillStyle = '#b9e51e';
    x.fillText('Potenza', 40, 18);
    x.fillStyle = '#ff9d1c';
    x.fillText('Coppia', 96, 18);

    if (cur) {
      x.fillStyle = '#ff3b12';
      x.beginPath();
      x.arc(X(cur), Y(c.curve(cur)), 6, 0, 7);
      x.fill();
    }
  },

  estetica() {
    const l = S.look;

    const fr = [
      [1, 'Prima serie'],
      [2, 'Seconda serie'],
    ];

    return (
      (S.mount.m !== 'zip'
        ? ''
        : `<h3>Anteriore</h3>${opts('lf', fr, l.f)}<h3>Posteriore</h3>${opts('lr', fr, l.r)}` +
          `<p class="fine">` +
          (l.f === l.r
            ? l.f === 1
              ? 'Zip SP prima serie, dal 1996.'
              : 'Zip SP seconda serie, dal 2000.'
            : 'Ibrido: ' +
              (l.f === 1
                ? 'scudo prima serie con coda seconda serie.'
                : 'scudo seconda serie con coda prima serie.')) +
          `</p>`) +
      (`\n      ` +
        `<h3>Livrea</h3><div class="livs">` +
        LIVERIES.map((v, i) =>
          v.l && (S.mount.m !== 'zip' || (v.l !== okTeam(S.team) && v.l !== l.l))
            ? ''
            : `<button data-a="liv" data-v="${i}" ` +
              (`aria-pressed="` + (v.l ? l.l === v.l : !l.l && v.c.join() === l.c.join()) + `">`) +
              `<i style="background:linear-gradient(100deg,${v.c[0]} 45%,${v.c[1]} 45% ` +
              `75%,${v.c[2]} 75%)"></i>${v.name}</button>`,
        ).join('') +
        `</div>` +
        (S.mount.m === 'zip' && !S.team
          ? `<p class="fine">Le livree complete dei team si sbloccano entrando in una ` +
            `squadra.</p>`
          : '') +
        `<div class="row">` +
        btn('go', S.team ? 'Il tuo team' : 'Scegli il team', '', 'team') +
        `</div>\n      ` +
        `<h3>Colori</h3><div class="cols">` +
        ['Scudo', 'Fianchi', 'Pedana']
          .map(
            (n, i) =>
              `<label>${n}<input type="color" id="col${i}" data-i="col" data-k="${i}" ` +
              `value="${l.c[i]}"></label>`,
          )
          .join('') +
        `<label>Cerchi<input type="color" id="colr" data-i="rim" ` +
        `value="${l.rim || '#17181a'}"></label></div>\n      <h3>Pilota</h3>` +
        `<div class="cols"><label>Nome<input id="pname" data-i="name" maxlength="16" ` +
        `value="${esc(S.name)}" autocomplete="off"></label><label>Numero` +
        `<input id="pnum" data-i="num" type="number" min="1" max="999" ` +
        `value="${S.num}"></label></div>`)
    );
  },

  online() {
    const N = Net;

    if (!N.r) {
      return (
        `<section class="panel">${head('Online')}<div class="scroller">` +
        `<p>Crea una stanza e passa il codice agli amici, oppure entra nella loro. Si corre ` +
        `in due o in tre insieme, con tabellone fino a dodici piloti, ognuno con il proprio ` +
        `scooter.</p><div class="cols"><label>Il tuo nome` +
        `<input id="onn" data-i="name" maxlength="16" value="${esc(S.name)}" ` +
        `autocomplete="off"></label></div><p>` +
        (S.team
          ? stemmaImg(okTeam(S.team), 40) + ' Corri per <b>' + TEAM[okTeam(S.team)].n + '</b>.'
          : 'Corri senza squadra.') +
        ` ` +
        btn('go', S.team ? 'Cambia' : 'Scegli il team', '', 'team') +
        `</p><div class="row">${btn('host', 'Crea una stanza', 'main')}</div>` +
        `<h3>Entra con un codice</h3><div class="row">` +
        `<input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" ` +
        `aria-label="Codice stanza" placeholder="ABCD" value="${esc(this.inv || '')}">` +
        `${btn('join', 'Entra')}</div><p id="nmsg" role="status">${this.nm || ''}</p>` +
        (WEB
          ? `<div class="row">${btn('prete', 'Prova la connessione')}</div>` +
            ('<p class="fine">Non serve un account. Chi crea la stanza può uscire un attimo per ' +
              'mandare il codice, poi deve tornare qui.</p>')
          : '<p class="fine">Da questa copia non si gioca online con gli amici. Apri il <a ' +
            'href="https://chuck2906.github.io/MaleossaZP/" target="_blank" rel="noopener">gioco ' +
            'pubblico</a>.</p>') +
        `</div></section>`
      );
    }

    const h = N.isHost;
    const np = N.peers.length - N.vecchi().length;
    return (
      `<section class="panel"><header>${btn('leave', 'Esci', 'back')}` +
      `<h1>Stanza ${esc(N.code.toUpperCase())}</h1></header><div class="scroller">` +
      (WEB ? `<div class="row">${btn('invite', 'Invita con un link', 'main')}</div>` : '') +
      `<ul class="riders">` +
      N.peers
        .map(
          p =>
            `<li><i style="background:linear-gradient(100deg,${p.look.c[0]} 55%,${p.look.c[1]} ` +
            `55% 80%,${p.look.c[2]} 80%);color:${inkOn(p.look.c[0])}">${p.look.num}</i>` +
            `${stemmaImg(p.look.te, 48)}<span><b>${esc(p.look.name)}, ${p.look.cc} cc</b>` +
            `${p.look.te ? TEAM[p.look.te].n + '. ' : ''}${p.me ? 'Tu' : ''}` +
            (p === N.hostP ? (p.me ? ', direttore di gara' : 'Direttore di gara') : '') +
            (N.bt() && N.accetta(p) ? (p.me || p === N.hostP ? ', ci sta' : 'Ci sta') : '') +
            `${p.boss ? ', Boss' : ''}</span></li>`,
        )
        .join('') +
      `</ul>\n      ` +
      `${this.squadre()}${this.board()}${this.posta()}` +
      (N.db && this.bctl() ? `<div class="row">${this.bctl()}</div>` : '') +
      (h
        ? `${this.strade(1)}<h3>Scooter in pista</h3>` +
          opts(
            'onc',
            [
              [2, 'Due alla volta'],
              [3, 'Tre insieme'],
            ],
            this.dr.nc || 3,
          ) +
          (N.vecchi().length
            ? `<p><b>` +
              esc(
                N.vecchi()
                  .map(p => p.look.name)
                  .join(', '),
              ) +
              `</b>: versione vecchia del gioco. Per correre bisogna ricaricare la pagina e ` +
              `rientrare.</p>`
            : '') +
          `<h3>Posta a testa</h3>` +
          opts(
            'opost',
            [[0, 'Niente'], ...[50, 100, 250, 500, 1000].map(n => [n, eur(n)])],
            N.bt(),
          ) +
          `<p>` +
          (np < 2
            ? 'Serve almeno un altro pilota.'
            : this.dr.nc === 2
              ? 'Sfide a due, a eliminazione: chi vince passa il turno. ' +
                np +
                ' piloti' +
                (np % 2 ? ', a ogni turno dispari uno passa senza correre.' : '.')
              : np === 3
                ? 'Tre piloti, una gara sola: vince il più veloce.'
                : np === 2
                  ? 'Siete in due: duello.'
                  : np +
                    ' piloti: gare da ' +
                    [...new Set(batterie(N.peers.slice(0, np), 3).map(g => g.length))].join(
                      ' e da ',
                    ) +
                    ', chi vince passa il turno.') +
          `</p><div class="row">` +
          btn('dnew', 'Estrai le sfide e parti', N.db && !N.champ() ? '' : 'main') +
          `</div>`
        : N.hostP
          ? '<p>Aspetta che il direttore di gara dia il via.</p>'
          : '<p>In questa stanza non c’è un direttore di gara. Controlla il codice.</p>') +
      `</div></section>`
    );
  },

  netChange() {
    if (this.cur === 'online' && !race) {
      const h = this.online();

      if (h !== this.lo) {
        this.re();
        this.lo = h;
      }
    } else if (race && race.net) {
      if (race.ended) {
        this.dnet();
      }
    }
  },

  netLost() {
    if (Net.rimborsa()) {
      this.toast('Stanza persa: posta restituita');
    }

    this.nm = 'Collegamento perso. Riprova.';
    Net.r = null;
    Chat.via();

    if (!race) {
      this.go('online');
    } else if (race.net) {
      race.riv.forEach(b => (b.gone = true));

      if (race.ended) {
        this.dnet();
      }
    }
  },

  async net(code, host) {
    const k = (this.nk = (this.nk || 0) + 1);
    this.nm = 'Collegamento in corso…';
    this.re();
    P2P.dice = t => {
      if (Net.r && Net.peers.length) {
        return this.toast(t);
      }

      this.nm = t;
      const e = document.getElementById('nmsg');

      if (e) {
        e.textContent = t;
      }
    };

    try {
      await Net.join(code, host);
      this.nm = '';
      this.go('online');
    } catch (e) {
      if (k !== this.nk) {
        return;
      }

      this.nm =
        e.msg ||
        (WEB
          ? 'Il collegamento non riesce. Riprova.'
          : 'Da questa copia non si gioca online. Usa il gioco pubblico.');
      Net.r = null;
      this.re();
    }
  },

  // Motore rotto: si ripara prima di ripartire. Se i soldi non bastano il meccanico si accontenta
  avaria() {
    const t = S.mount.rotto;

    if (!t) {
      return '';
    }

    const c = costoGuasto(S.mount);
    return (
      `<div class="rotto"><b>${GUASTI[t][0]}</b><p>${GUASTI[t][1]} Riparazione: ${eur(c)}` +
      (S.money < c
        ? `. Hai solo ${eur(S.money)}: ${conMecc('', 'il meccanico').trim()} si accontenta`
        : '') +
      `.</p></div>`
    );
  },

  ripara() {
    const t = S.mount.rotto;

    if (!t) {
      return 0;
    }

    const c = Math.min(S.money, costoGuasto(S.mount));
    S.money -= c;
    delete S.mount.rotto;
    save();
    return c;
  },

  guasto(f, b) {
    if (race) {
      this.quit(true);
    }

    this.pend = f;
    this.result(
      'Motore da riparare',
      this.avaria() +
        `<h3>${mecc()} dice</h3><ul>${
          rischi(
            calc(S.mount, getAdj(this.tr || nextTrack()), trk(this.tr || nextTrack())),
            trk(this.tr || nextTrack()),
          )
            .map(x => `<li>${x}</li>`)
            .join('') || '<li>Prima di ripartire controlla olio, miscela, carburazione e giri.</li>'
        }</ul>`,
      btn('ripara', 'Ripara e parti', 'main') +
        btn('endrace', 'Officina', '', 'officina') +
        btn('endrace', 'Indietro', '', b || 'home'),
    );
  },

  run(o) {
    if (S.mount.rotto) {
      if (o.net) {
        this.toast('Motore riparato: ' + eur(this.ripara()));
      } else {
        this.guasto(() => this.run(o), o.back || 'drag');
        return;
      }
    }

    Stats.gara(o);
    app.hidden = true;
    document.getElementById('load').hidden = false;
    Snd.init();
    setTimeout(() => {
      try {
        race = new Drag(o);
      } finally {
        document.getElementById('load').hidden = true;
      }
    }, 40);
  },

  result(t, h, b) {
    app.hidden = false;
    this.cur = 'res';
    app.className = 's-res';
    app.innerHTML =
      `<section class="panel"><header><h1>${t}</h1></header><div class="scroller">` +
      `${/class="rotto"/.test(h) ? '' : this.avaria()}${h}<div class="row">` +
      (b || btn('endrace', 'Continua', 'main', 'drag')) +
      `</div></div></section>`;
  },

  quit(k) {
    if (race) {
      race.dispose();
      race = null;
    }

    document.getElementById('pause').hidden = true;

    if (!k) {
      app.hidden = false;
    }
  },

  pause() {
    if (!race || race.ended) {
      return;
    }

    const p = document.getElementById('pause');
    const on = p.hidden;
    p.hidden = !on;

    if (!race.net) {
      race.paused = on;
    }

    if (on) {
      p.querySelector('button').focus();
    }
  },

  tutti() {
    let n = 0;

    for (const m in MODELLI) {
      if (MODELLI[m].price && !S.garage.some(g => g.mount.m === m && !g.tr)) {
        nuovoScooter(m);
        n++;
      }
    }

    for (const k in TROFEI) {
      if (!haTrofeo(k)) {
        trofeo(k);
        n++;
      }
    }

    save();
    Snd.init();
    [440, 554, 659, 880].forEach((f, i) => setTimeout(() => Snd.beep(f, 0.18), i * 110));
    this.toast(n ? 'Garage al completo: tutti gli scooter sono tuoi' : 'Hai già tutti gli scooter');

    if (!race) {
      this.go('garage');
    }
  },

  cheat() {
    S.cheat = true;
    S.money = 99999;

    for (const k in PARTS) {
      S.owned[k] = PARTS[k].items.map(i => i.id);
    }

    save();
    Snd.init();
    [660, 880, 1320].forEach((f, i) => setTimeout(() => Snd.beep(f, 0.2), i * 110));
    this.toast('Trucco attivo: tutti i ricambi sbloccati');

    if (!race) {
      this.re();
    }
  },

  toast(t) {
    const e = document.getElementById('toast');
    e.textContent = t;
    e.hidden = false;
    clearTimeout(this.tt);
    this.tt = setTimeout(() => (e.hidden = true), 2800);
  },

  rev(cb) {
    Snd.init();

    if (!Snd.ctx) {
      return;
    }

    Snd.tipo(voce());
    UI.bo = 0;
    const c = calc(S.mount, getAdj(this.tr || nextTrack()), trk(this.tr || nextTrack()));
    const t0 = performance.now();
    const tk = (this.rk = Math.random());

    const f = () => {
      const t = (performance.now() - t0) / 1000;

      if (tk !== this.rk || race) {
        return;
      }

      if (t > 4.6) {
        Snd.silence();
        this.dyno();
        return;
      }

      const top = Math.min(c.lim, c.peak * 1.12);

      const r =
        t < 0.6
          ? c.t4
            ? 1500
            : 2200
          : t < 3.4
            ? lerp(c.t4 ? 2000 : 3000, top, Math.pow((t - 0.6) / 2.8, 0.8))
            : lerp(top, 2000, Math.min(1, (t - 3.4) / 1));

      {
        const g = t > 0.6 && t < 3.4 ? 1 : 0;
        Snd.drive(Snd.voices[0], r, g, 0.55);
        Snd.turbo?.(c.tur ? c.b * sali(r, c.tur) * g : 0, g);
      }

      if (cb && r > (c.t4 ? 1600 : 3000)) {
        this.dyno(r);
      }

      requestAnimationFrame(f);
    };

    f();
  },
};

const ACT = {
  vendi(v) {
    if (!v) {
      UI.vs = 1;
      UI.re();
      return;
    }

    UI.vs = 0;

    if (v === '1') {
      const n = nomeSc(S.garage[S.sc]);
      const e = vendi();
      garage.refresh();

      if (e) {
        UI.toast(n + ' venduto a ' + eur(e));
      }
    }

    UI.re();
  },

  usa(v) {
    if (!S.garage[+v]) {
      return;
    }

    UI.vs = 0;
    posa();
    prendi(+v);
    save();
    garage.refresh();
    UI.re();
  },

  vedi(v) {
    const t = v.startsWith('t:');
    const k = t ? v.slice(2) : v;
    garage.sc.build({
      ...playerLook(),
      m: k,
      f: 1,
      r: 1,
      tb: 0,
      np: 0,
      c: (t ? TROFEI : MODELLI)[k].c,
      rim: cerchi(k),
    });
  },

  prendi(k) {
    UI.vs = 0;
    const m = Object.hasOwn(MODELLI, k) && MODELLI[k];

    if (!m?.price) {
      return;
    }

    if (S.money < m.price) {
      UI.toast('Ti mancano ' + eur(m.price - S.money));
      return;
    }

    if (S.garage.length >= 12) {
      UI.toast('Il garage è pieno');
      return;
    }

    S.money -= m.price;
    nuovoScooter(k, 1);
    save();
    garage.refresh();
    UI.re();
    UI.toast(m.n + ' in garage, pronto da configurare');
  },

  boss(v) {
    S.bossOn = v === '1';
    save();
    UI.re();
  },

  go(v) {
    if (race) {
      UI.quit();
    }

    UI.cm = '';

    if (v === 'officina') {
      UI.tab = '';
      UI.pz = UI.vuoi = null;
    }

    UI.pend = null;
    UI.sure = 0;
    UI.go(v);
  },

  setupfor(v) {
    UI.tr = v;
    UI.tab = '';
    UI.pz = UI.vuoi = null;
    UI.go('officina');
  },

  ripara() {
    const f = UI.pend;
    const c = UI.ripara();
    UI.pend = null;
    UI.toast('Motore riparato: ' + eur(c));

    if (f && UI.cur === 'res') {
      f();
    } else if (UI.cur === 'res') {
      UI.quit();
      UI.go('officina');
    } else {
      UI.re();
    }
  },

  capito() {
    document.getElementById('avviso').hidden = true;
  },

  testrun() {
    const q = UI.dr;

    if (UI.tr !== q.st) {
      q.st = UI.tr;
      q.met = null;
    }

    q.mode = 'solo';
    q.via = UI.biglietto([null]);
    UI.drun();
  },

  endrace(v) {
    UI.quit();
    UI.go(v);
  },

  resume() {
    UI.pause();
  },

  exit() {
    const b = race?.back || 'drag';
    UI.quit();
    UI.go(b);
  },

  lobby() {
    UI.quit();
    UI.go('online');
  },

  lnud(v) {
    const [k, s] = v.split(',');
    const d = LUCI[k];
    UI.luce(k, +clamp((S.mount.lu || LU0)[k] + d.step * s, 0, d.max).toFixed(1));
  },

  lucigara() {
    setLuci(Object.fromEntries(Object.entries(LUCI).map(([k, d]) => [k, d.best])));
    UI.re();
    UI.toast('Luci lavorate per la gara');
  },

  luciserie() {
    setLuci({ ...LU0 });
    UI.re();
    UI.toast('Luci riportate di serie');
  },

  nud(v) {
    const [k, s] = v.split(',');
    const d = adjD(k);
    const a = getAdj(UI.tr);
    regola(k, +clamp(a[k] + d.step * s, d.min, d.max).toFixed(2));
    save();
    document.getElementById('a-' + k).value = a[k];
    document.getElementById('o-' + k).textContent = UI.av(k, a[k]);
    UI.live();
  },

  rev() {
    UI.rev();
  },

  lf(v) {
    S.look.f = +v;
    save();
    garage.refresh();
    UI.re();
  },

  lr(v) {
    S.look.r = +v;
    save();
    garage.refresh();
    UI.re();
  },

  liv(v) {
    S.look.c = [...LIVERIES[v].c];
    S.look.l = LIVERIES[v].l || 0;
    save();
    garage.refresh();
    UI.re();
  },

  tcc(v) {
    UI.tcc = +v;
    UI.re();
  },

  tscheda() {
    UI.tara('scheda');
  },

  tmic() {
    UI.tara('mic');
  },

  tprova() {
    Tara.prova(UI.tcc || voce());
  },

  tvia() {
    const t = { ...S.timbro };
    delete t[UI.tcc || voce()];
    S.timbro = t;
    save();
    UI.re();
  },

  async tcopia() {
    const t = 'TIMBRO ' + JSON.stringify(S.timbro);

    try {
      await navigator.clipboard.writeText(t);
      UI.toast('Codice copiato');
    } catch (e) {
      document.getElementById('tmsg').textContent = t;
    }
  },

  assist(v) {
    S.opt.assist = +v;
    save();
    UI.re();
  },

  gfx(v) {
    S.opt.gfx = v;
    save();
    GFX.quality(v);
    UI.re();
  },

  mosso(v) {
    S.opt.mosso = +v;
    save();
    UI.re();
  },

  cine(v) {
    S.opt.cine = +v;
    save();
    UI.re();
  },

  fps(v) {
    S.opt.fps = +v;
    save();
    document.getElementById('fps').hidden = !+v;
    UI.re();
  },

  snd(v) {
    if (v === 'user' && !Snd.user) {
      UI.toast('Prima carica un file audio o video');
      return;
    }

    Snd.mode = S.opt.snd = v;
    save();
    UI.re();
  },

  sure() {
    UI.sure = 1;
    UI.re();
  },

  unsure() {
    UI.sure = 0;
    UI.re();
  },

  reset() {
    UI.sure = 0;
    const b = S.boss;
    const c = S.codici;
    S = fresh();
    S.boss = b;
    S.codici = c || {};
    garageOk();
    regalo();
    save();
    garage.refresh();
    UI.go('home');
  },

  host() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let c = '';

    for (let i = 0; i < 4; i++) {
      c += A[(Math.random() * A.length) | 0];
    }

    UI.net(c.toLowerCase(), true);
  },

  join() {
    const c = document.getElementById('code').value.trim().toLowerCase();

    if (!/^[a-z0-9]{4}$/.test(c)) {
      document.getElementById('nmsg').textContent = 'Il codice ha quattro lettere.';
      return;
    }

    UI.net(c, false);
  },

  leave() {
    Net.leave();
    UI.go('online');
  },

  async prete() {
    const di = t => {
      UI.nm = t;
      const e = document.getElementById('nmsg');

      if (e) {
        e.textContent = t;
      }
    };

    di('Provo la connessione, ci vogliono pochi secondi…');
    const r = await P2P.prova();
    const v = x => (x ? 'sì' : 'NO');
    di(
      `Server delle stanze: ${v(r.server)}. Collegamento diretto: ${v(r.diretto)}. ` +
        `Ripetitore: ${v(r.ponte)}` +
        (!r.ponte && r.err ? ' (errore ' + r.err + ')' : '') +
        `. ` +
        (!r.server
          ? 'Questa rete blocca il server: prova con un’altra.'
          : r.ponte
            ? 'Da qui si può giocare con chiunque.'
            : r.diretto
              ? 'Si gioca solo se anche l’altra rete lo permette.'
              : 'Questa rete blocca il gioco online: prova con un’altra.'),
    );
  },

  async invite() {
    const u = location.href.split('#')[0] + '#' + Net.code.toUpperCase();

    try {
      if (isTouch && navigator.share) {
        await navigator.share({ title: document.title, url: u });
        return;
      }

      await navigator.clipboard.writeText(u);
      UI.toast('Link copiato: mandalo agli amici');
    } catch (e) {
      if (e.name !== 'AbortError') {
        UI.toast(u);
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
    const d = (this.d = document.createElement('aside'));
    d.id = 'chat';
    d.hidden = true;
    d.innerHTML =
      `<button id="chtab" aria-expanded="false" aria-controls="chbox">Chat` +
      `<b hidden></b></button><p id="chult" hidden></p>` +
      `<section id="chbox" aria-label="Chat della stanza"><header><h2>Chat</h2>` +
      `<button id="chx">Chiudi</button></header>` +
      `<ol id="chlog" role="log" aria-live="polite"></ol><div id="chfr">` +
      this.FRASI.map(f => `<button type="button">${f}</button>`).join('') +
      `</div><form><input id="chin" maxlength="${this.MAX}" autocomplete="off" ` +
      `enterkeyhint="send" aria-label="Messaggio" placeholder="Scrivi alla stanza">` +
      `<button class="main">Invia</button></form></section>`;
    document.body.append(d);
    const q = s => d.querySelector(s);
    this.tab = q('#chtab');
    this.n = q('#chtab b');
    this.ult = q('#chult');
    this.log = q('#chlog');
    this.inp = q('#chin');
    this.tab.onclick = () => this.mostra(!this.on);
    q('#chx').onclick = () => this.mostra(false);
    q('form').onsubmit = e => {
      e.preventDefault();

      if (this.invia(this.inp.value)) {
        this.inp.value = '';

        if (race && !race.ended) {
          this.mostra(false);
        }
      }
    };
    q('#chfr').onclick = e => {
      const b = e.target.closest('button');

      if (b && this.invia(b.textContent) && race && !race.ended) {
        this.mostra(false);
      }
    };
    addEventListener('pagehide', () => this.via());
    addEventListener(
      'keydown',
      e => {
        if (d.hidden) {
          return;
        }

        if (e.key === 'Escape' && this.on) {
          e.stopImmediatePropagation();
          this.mostra(false);
        } else if (
          e.code === 'KeyT' &&
          race &&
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

  mostra(v) {
    this.on = v;
    this.d.classList.toggle('on', v);
    this.tab.setAttribute('aria-expanded', v);

    if (v) {
      this.nuovi(0);
      this.ult.hidden = true;
      this.log.scrollTop = 1e6;

      if (!isTouch || !race) {
        this.inp.focus({ preventScroll: true });
      }
    } else if (this.d.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  },

  nuovi(n) {
    this.nu = n;
    this.n.textContent = n > 9 ? '9+' : n;
    this.n.hidden = !n;
    this.tab.setAttribute('aria-label', n ? `Chat, ${n} da leggere` : 'Chat');
  },

  riga(p, t) {
    const l = document.createElement('li');

    if (p) {
      if (this.vuota) {
        this.log.textContent = '';
        this.vuota = false;
      }

      const b = document.createElement('b');
      const i = document.createElement('i');
      i.style.background = p.look.c[0];
      b.append(i, p.me ? 'Tu' : p.look.name);
      l.append(b);

      if (p.me) {
        l.className = 'me';
      }
    } else {
      l.className = 'nota';
    }

    l.append(t);
    const giu = this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight < 60;
    this.log.append(l);

    while (this.log.children.length > 80) {
      this.log.firstChild.remove();
    }

    if (giu || p?.me) {
      this.log.scrollTop = 1e6;
    }
  },

  invia(t) {
    t = [...String(t).replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');
    const now = performance.now();

    if (!t || !Net.r) {
      return false;
    }

    if (now - (this.lt || -1e4) < 600) {
      return false;
    }

    this.lt = now;
    this.miei = [...this.miei, [(Math.random() * 1e9) | 0, t]].slice(-3);
    Net.r.presence({ ch: this.miei }).catch(() => UI.toast('Messaggio non inviato'));
    this.riga({ me: 1, look: playerLook() }, t);
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      this.miei = [];
      Net.r?.presence({ ch: [] }).catch(() => {});
    }, 12000);
    return true;
  },

  leggi(peers) {
    if (!this.d || this.d.hidden) {
      return;
    }

    for (const p of peers) {
      const c = p.raw.ch;

      if (p.me || !Array.isArray(c) || !c.length) {
        continue;
      }

      for (const m of c.slice(-3)) {
        if (!Array.isArray(m) || typeof m[0] !== 'number' || typeof m[1] !== 'string') {
          continue;
        }

        const k = p.id + '|' + m[0];

        if (this.visti.has(k)) {
          continue;
        }

        this.visti.add(k);
        const now = performance.now();
        const r = (this.ritmo[p.id] = (this.ritmo[p.id] || []).filter(t => now - t < 10000));

        if (r.length >= 8) {
          continue;
        }

        r.push(now);
        const t = [...m[1].replace(/\s+/g, ' ').trim()].slice(0, this.MAX).join('');

        if (!t) {
          continue;
        }

        this.riga(p, t);

        if (!this.on) {
          this.nuovi(this.nu + 1);
          this.ult.textContent = p.look.name + ': ' + t;
          this.ult.hidden = false;
          clearTimeout(this.tu);
          this.tu = setTimeout(() => (this.ult.hidden = true), 5000);

          if (!race && Snd.ctx) {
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
    ACT[b.dataset.a]?.(b.dataset.v);
  }
});

let colT;

const INP = {
  scn(e) {
    S.garage[S.sc].n = e.value.trim();
    save();
  },

  luce(e) {
    UI.luce(e.dataset.k, +e.value);
  },

  vol(e) {
    S.opt.vol = +e.value;
    Snd.setVol(S.opt.vol);
    save();
  },

  adj(e) {
    const k = e.dataset.k;

    if (!Object.hasOwn(ADJ, k)) {
      return;
    }

    regola(k, +e.value);
    const v = getAdj(UI.tr)[k];

    if (v !== +e.value) {
      e.value = v;
    }

    document.getElementById('o-' + k).textContent = UI.av(k, v);
    save();
    UI.live();
  },

  trs(e) {
    UI.tr = UI.dr.st = e.value;
    UI.dr.met = null;
    UI.re();
  },

  col(e) {
    S.look.c[e.dataset.k] = e.value;
    clearTimeout(colT);
    colT = setTimeout(() => {
      garage.refresh();
      save();
    }, 120);
  },

  rim(e) {
    S.look.rim = e.value;
    clearTimeout(colT);
    colT = setTimeout(() => {
      garage.refresh();
      save();
    }, 120);
  },

  name(e) {
    const cod = e.value.replace(/\s/g, '').toLowerCase() === 'cinquantino';

    if (cod) {
      e.value = S.name = 'Pilota';
      garage.refresh();
      UI.tutti();
      return;
    }

    this.capo(e.value);
    S.name = e.value.trim().slice(0, 16) || 'Pilota';
    clearTimeout(colT);
    colT = setTimeout(() => {
      garage.refresh();
      save();
    }, 300);
  },

  async capo(t) {
    t = t.trim().toLowerCase();

    if (t.length !== 11 || !window.crypto?.subtle) {
      return;
    }

    try {
      await Boss.apri(t);
    } catch (e) {
      return;
    }

    S.boss = S.bossOn = true;
    S.name = 'Boss';
    save();
    UI.re();
    UI.toast('Modalità Boss attiva');
    return true;
  },

  num(e) {
    S.num = clamp(parseInt(e.value) || 1, 1, 999);
    clearTimeout(colT);
    colT = setTimeout(() => {
      garage.refresh();
      save();
    }, 300);
  },

  srpm(e) {
    Snd.user.rpm = +e.value;
    document.getElementById('srpmo').textContent = e.value;

    if (Snd.src) {
      Snd.cut(Snd.user.at, +e.value);
    } else {
      Snd.save();
    }
  },

  sat(e) {
    Snd.cut(+e.value, Snd.user.rpm);
    document.getElementById('sato').textContent = (+e.value).toFixed(1).replace('.', ',') + ' s';
  },
};

document.addEventListener('input', e => {
  const k = e.target.dataset?.i;

  if (k && k !== 'sfile') {
    INP[k]?.(e.target);
  }
});

document.addEventListener('change', async e => {
  if (e.target.dataset?.i !== 'sfile' || !e.target.files[0]) {
    return;
  }

  const m = document.getElementById('smsg');
  m.textContent = 'Analizzo il file…';

  try {
    await Snd.load(e.target.files[0]);
    S.opt.snd = 'user';
    save();
    UI.re();
  } catch (x) {
    m.textContent = 'Non riesco a leggere l’audio di questo file. Prova con mp3 o wav.';
  }
});
