// Legge, controlla e scrive i file di piste/. Lo usano il pacchetto e l'editor: una pista con un
// errore non arriva mai nel gioco.
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'piste');

// la stessa geometria del gioco
const { CIELI, FONDI, tracciatoLibero } = new Function(
  fs.readFileSync(path.join(__dirname, '..', 'js', 'libera.js'), 'utf8') +
    '\nreturn { CIELI, FONDI, tracciatoLibero };',
)();

// strade con la scena scritta nel codice: dall'editor si cambiano solo testi, clima e fondo
const A_MANO = ['drag', 'linea'];
const LINEE = ['nessuna', 'tratteggiata', 'continua', 'doppia'];
const TERRENI = ['prato', 'secco', 'terra'];
const ORIZZONTI = ['montagne', 'pianura'];
const TRATTI = ['guardrail', 'muretto', 'balle', 'lampioni', 'binari'];
const POSTI = ['pino', 'ulivo', 'cespuglio', 'casa', 'capannone', 'cartellone', 'bosco'];

const numero = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;

// nei messaggi i campi si chiamano come nell'editor
const NOMI = {
  name: 'nome',
  breve: 'nome breve',
  place: 'luogo',
  d: 'descrizione',
  f: 'fonti',
  dist: 'traguardi',
  alt: 'quota sul mare',
  mu: 'aderenza',
};

// elenco degli errori, in parole; vuoto se la pista va bene
function controlla(p) {
  const e = [];
  const vuole = (ok, testo) => {
    if (!ok) {
      e.push(testo.replace(/^\w+(?=:)/, k => NOMI[k] || k));
    }

    return ok;
  };
  const testo = (k, max, serve) =>
    vuole(
      p[k] == null
        ? !serve
        : typeof p[k] === 'string' && p[k].length <= max && (!serve || p[k].trim()),
      `${k}: serve un testo fino a ${max} caratteri`,
    );
  // il gioco scrive questi testi nella pagina così come sono
  const pulito = v => typeof v !== 'string' || !/[<>"&]/.test(v);

  if (!vuole(p && typeof p === 'object' && !Array.isArray(p), 'il file non contiene una pista')) {
    return e;
  }

  // l'id finisce nei salvataggi (tempi, regolazioni, strade vinte): solo lettere minuscole
  vuole(/^[a-z]{3,20}$/.test(p.id), 'id: da 3 a 20 lettere minuscole, senza spazi né accenti');
  testo('name', 28, true);
  testo('breve', 22);
  testo('place', 40);
  testo('d', 300);
  testo('f', 600);

  for (const k of ['name', 'breve', 'place', ...(p.dati ? [] : ['d', 'f'])]) {
    vuole(pulito(p[k]), `${k}: togli i caratteri < > " &`);
  }

  vuole(p.temp == null || numero(p.temp, -5, 42), 'temperatura fra -5 e 42 °C');
  vuole(p.alt == null || numero(p.alt, 0, 2500), 'alt: quota fra 0 e 2500 m');
  vuole(p.mu == null || numero(p.mu, 0.85, 1.03), 'mu: aderenza fra 0,85 e 1,03');
  vuole(p.um == null || numero(p.um, 5, 100), 'um: umidità, un numero fra 5 e 100');
  vuole(
    p.vento == null || numero(p.vento, -6, 6),
    'vento: un numero fra −6 (a favore) e 6 m/s (contro)',
  );
  const distanze = vuole(
    Array.isArray(p.dist) &&
      p.dist.length > 0 &&
      p.dist.length <= 5 &&
      p.dist.every(v => Number.isInteger(v) && v >= 100 && v <= 6500) &&
      new Set(p.dist).size === p.dist.length,
    'dist: da 1 a 5 traguardi diversi, fra 100 e 6500 m',
  );

  if (p.dati) {
    vuole(A_MANO.includes(p.id), 'dati: solo le strade fatte a mano hanno questo campo');
    vuole(!p.asfalto || Object.hasOwn(FONDI, p.asfalto), 'asfalto: ' + Object.keys(FONDI));
    return e;
  }

  vuole(!A_MANO.includes(p.id), `id: "${p.id}" è una strada fatta a mano, scegline un altro`);
  vuole(p.cielo == null || Object.hasOwn(CIELI, p.cielo), 'cielo: ' + Object.keys(CIELI));
  vuole(p.sole == null || numero(p.sole, 0, 360), 'sole: direzione fra 0 e 360 gradi');
  vuole(p.pubblico == null || numero(p.pubblico, 0, 1), 'pubblico: fra 0 e 1');

  const s = p.strada || {};
  const t = p.terreno || {};
  const punto = v => Array.isArray(v) && v.length === 2 && v.every(n => numero(n, -4000, 4000));
  const forma = [
    vuole(
      Array.isArray(s.punti) &&
        s.punti.length >= 2 &&
        s.punti.length <= 300 &&
        s.punti.every(punto),
      'strada: servono da 2 a 300 punti',
    ),
    vuole(numero(s.partenza, 0, 2000), 'strada: la partenza deve stare fra 0 e 2000 m'),
    vuole(
      s.quote == null ||
        (Array.isArray(s.quote) &&
          s.quote.length <= 200 &&
          s.quote.every(
            q =>
              Array.isArray(q) &&
              q.length === 2 &&
              numero(q[0], -2000, 8000) &&
              numero(q[1], -700, 700),
          )),
      'strada: quote non valide',
    ),
  ].every(Boolean);
  // [metri dalla partenza, metri dal centro], in ordine lungo la strada
  const profilo = v =>
    Array.isArray(v) &&
    v.length >= 2 &&
    v.length <= 200 &&
    v.every(
      (q, i) =>
        Array.isArray(q) &&
        numero(q[0], -2000, 8000) &&
        numero(q[1], -150, 150) &&
        (!i || q[0] > v[i - 1][0]),
    );
  vuole(
    s.accanto == null ||
      (Array.isArray(s.accanto) &&
        s.accanto.length <= 20 &&
        s.accanto.every(c => profilo(c?.punti) && numero(c.w, 3, 14))),
    'strada: carreggiate accanto non valide',
  );
  vuole(
    s.cavalcavia == null ||
      (Array.isArray(s.cavalcavia) &&
        s.cavalcavia.length <= 10 &&
        s.cavalcavia.every(
          c =>
            numero(c?.s, -200, 8000) &&
            numero(c.giro, -60, 60) &&
            numero(c.w, 4, 20) &&
            numero(c.da, -150, -8) &&
            numero(c.a, 8, 150) &&
            numero(c.h, 4, 12) &&
            (c.piloni || []).every(v => numero(v, -150, 150)),
        )),
    'strada: cavalcavia non valido',
  );
  vuole(
    t.filari == null ||
      (Array.isArray(t.filari) &&
        t.filari.length <= 60 &&
        t.filari.every(
          f =>
            profilo(f?.punti) &&
            numero(f.passo, 3, 60) &&
            ['pino', 'ulivo'].includes(f.specie) &&
            numero(f.g ?? 1, 0.3, 3),
        )),
    'terreno: filari di alberi non validi',
  );
  vuole(numero(s.larghezza, 6, 12), 'strada: larghezza fra 6 e 12 m');
  vuole(Object.hasOwn(FONDI, s.asfalto), 'asfalto: ' + Object.keys(FONDI).join(', '));
  vuole(LINEE.includes(s.centro), 'riga in mezzo: ' + LINEE.join(', '));
  vuole(TERRENI.includes(t.tipo), 'terreno: ' + TERRENI.join(', '));
  vuole(ORIZZONTI.includes(t.orizzonte), 'orizzonte: ' + ORIZZONTI.join(', '));
  vuole(numero(t.colline ?? 0, 0, 60), 'colline: fra 0 e 60 m');
  vuole(numero(t.erba ?? 1, 0, 2), 'erba: fra 0 e 2');
  vuole(
    numero(t.sinistra ?? 0, -40, 40) && numero(t.destra ?? 0, -40, 40),
    'fianchi: fra -40 e 40 m',
  );
  vuole(
    t.monti == null ||
      (Array.isArray(t.monti) &&
        t.monti.length === 3 &&
        numero(t.monti[0], -11000, 11000) &&
        numero(t.monti[1], -11000, 11000) &&
        numero(t.monti[2], 0, 1500)),
    'monti: servono tre numeri, metri a est, metri a sud e quota',
  );

  // griglie di quote in base64: rilievo attorno alla strada, panorama lontano
  const quote = (g, k, w, h) =>
    typeof g.b === 'string' &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(g.b) &&
    Buffer.from(g.b, 'base64').length === w * h * 2 &&
    k.every(v => numero(g[v], -20000, 20000)) &&
    g.d > 0 &&
    g.k > 0;
  const { rilievo: r, panorama: l, alberi: b } = t;
  vuole(
    r == null ||
      (numero(r.w, 2, 400) && numero(r.h, 2, 400) && quote(r, ['x', 'z', 'o'], r.w, r.h)),
    'rilievo: griglia di quote non valida',
  );
  vuole(
    l == null || (numero(l.w, 2, 100) && quote(l, ['r', 'o'], l.w, l.w)),
    'panorama: griglia di quote non valida',
  );
  vuole(
    b == null ||
      (numero(b.da, -300, 8000) &&
        numero(b.passo, 5, 50) &&
        Number.isInteger(b.n) &&
        numero(b.n, 1, 60) &&
        /^[0-9]*$/.test(b.righe) &&
        b.righe.length <= 40000),
    'alberi: griglia non valida',
  );

  const O = p.oggetti || [];

  if (vuole(Array.isArray(O) && O.length <= 800, 'oggetti: al massimo 800')) {
    O.forEach((o, i) => {
      const dove = `oggetto ${i + 1} (${o?.t})`;

      if (TRATTI.includes(o?.t)) {
        vuole(['sx', 'dx'].includes(o.lato), dove + ': lato sx o dx');
        vuole(
          numero(o.da, -300, 8000) && numero(o.a, -300, 8000) && o.a > o.da,
          dove + ': inizio e fine non validi',
        );

        if (o.t === 'binari') {
          vuole(
            numero(o.d0, 14, 150) && numero(o.d1, 14, 150),
            dove + ': distanza dalla strada fra 14 e 150 m',
          );
          vuole(Number.isInteger(o.n) && numero(o.n, 1, 16), dove + ': da 1 a 16 binari');
        }
      } else if (vuole(POSTI.includes(o?.t), dove + ': tipo sconosciuto')) {
        vuole(punto([o.x, o.z]), dove + ': posizione non valida');
        vuole(o.g == null || numero(o.g, 0.3, 3), dove + ': grandezza fra 0,3 e 3');
        vuole(o.a == null || numero(o.a, -360, 360), dove + ': rotazione non valida');

        if (o.t === 'bosco') {
          vuole(numero(o.r, 5, 150), dove + ': raggio fra 5 e 150 m');
          vuole(['pino', 'ulivo'].includes(o.specie), dove + ': specie pino o ulivo');
        }

        if (o.t === 'casa') {
          vuole(
            numero(o.l, 4, 90) && numero(o.w, 4, 60) && numero(o.h, 2.5, 45),
            dove + ': misure non valide',
          );
        }

        if (o.t === 'capannone') {
          vuole(
            numero(o.l, 4, 150) && numero(o.w, 4, 90) && numero(o.h, 2.5, 20),
            dove + ': misure non valide',
          );
          vuole(
            [o.muro, o.tetto].every(c => c == null || /^#[0-9a-f]{6}$/i.test(c)),
            dove + ': colore non valido',
          );
        }

        if (o.t === 'cartellone') {
          vuole(
            typeof o.testo === 'string' && o.testo.length <= 24,
            dove + ': testo fino a 24 caratteri',
          );
          vuole(/^#[0-9a-f]{6}$/i.test(o.colore), dove + ': colore non valido');
        }
      }
    });
  }

  if (forma && distanze) {
    const T = tracciatoLibero(s);
    const max = Math.max(...p.dist);
    vuole(
      T.lunga >= max,
      `il traguardo a ${max} m è oltre la strada disegnata, che dopo la partenza è lunga ` +
        `${Math.floor(T.lunga)} m`,
    );
    vuole(
      T.raggio >= 12,
      `c'è una curva troppo stretta: raggio ${Math.round(T.raggio)} m, minimo 12`,
    );
    let ripida = 0;

    for (let i = 1; i < T.y.length; i++) {
      ripida = Math.max(ripida, Math.abs(T.y[i] - T.y[i - 1]) / 5);
    }

    vuole(ripida <= 0.18, `salita o discesa al ${Math.round(ripida * 100)}%, massimo 18%`);
  }

  return e;
}

// tutte le piste, in ordine. errori: testi pronti da mostrare
function leggi() {
  const errori = [];
  const piste = [];

  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json'))) {
    try {
      const p = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
      const e = controlla(p);

      if (p.id + '.json' !== f) {
        e.push(`il file si deve chiamare ${p.id}.json`);
      }

      errori.push(...e.map(t => `${f}: ${t}`));
      piste.push(p);
    } catch (x) {
      errori.push(`${f}: ${x.message}`);
    }
  }

  for (const id of A_MANO) {
    if (!piste.some(p => p.id === id && !p.bozza)) {
      errori.push(`manca la strada ${id}.json, che il gioco usa come riferimento`);
    }
  }

  piste.sort((a, b) => (a.ordine ?? 99) - (b.ordine ?? 99) || a.name.localeCompare(b.name));
  return {
    piste,
    pubblicate: piste.filter(p => !p.bozza),
    bozze: piste.filter(p => p.bozza),
    errori,
  };
}

// una riga per campo e per oggetto: i file restano leggibili e le modifiche si vedono in git
function testo(p) {
  const lista = v =>
    v.length ? `[\n${v.map(o => '    ' + JSON.stringify(o)).join(',\n')}\n  ]` : '[]';
  const corpo = Object.entries(p).map(([k, v]) => {
    let t = JSON.stringify(v);

    if (k === 'oggetti') {
      t = lista(v);
    } else if (['dati', 'strada', 'terreno'].includes(k)) {
      t = `{\n${Object.entries(v)
        .map(([a, b]) => `    ${JSON.stringify(a)}: ${JSON.stringify(b)}`)
        .join(',\n')}\n  }`;
    }

    return `  ${JSON.stringify(k)}: ${t}`;
  });
  return `{\n${corpo.join(',\n')}\n}\n`;
}

function scrivi(p) {
  const e = controlla(p);

  if (!e.length) {
    fs.writeFileSync(path.join(DIR, p.id + '.json'), testo(p));
  }

  return e;
}

module.exports = { DIR, A_MANO, controlla, leggi, scrivi, testo };
