// Editor delle piste. La mappa si guarda dall'alto: x a destra, z in basso, in metri. Le quote e le
// cose lungo la strada si misurano in metri dalla partenza (s).
// La geometria è quella di js/libera.js, i controlli li fa il server (strumenti/piste.js),
// l'anteprima 3D è il gioco vero (editor/vista.js).
const $ = id => document.getElementById(id);
const limita = (v, a, b) => Math.min(b, Math.max(a, v));
const tondo = (v, n = 1) => +v.toFixed(n);
const scappa = t =>
  String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const virgola = v => String(v).replace('.', ',');

const TRATTI = {
  guardrail: { n: 'Guardrail', c: '#6d7c86' },
  muretto: { n: 'Muretto', c: '#8a7f6c' },
  balle: { n: 'Balle di paglia', c: '#c08c1e' },
  lampioni: { n: 'Lampioni', c: '#4a4a8a' },
  binari: { n: 'Binari', c: '#5a5048' },
};
const POSTI = {
  pino: { n: 'Pino', c: '#2d5a27', r: 3 },
  ulivo: { n: 'Ulivo', c: '#7a8b52', r: 2.4 },
  cespuglio: { n: 'Cespuglio', c: '#93a05a', r: 1.2 },
  bosco: { n: 'Bosco', c: '#2d5a27', r: 25 },
  casa: { n: 'Casa', c: '#b3603f', r: 6 },
  capannone: { n: 'Capannone', c: '#8d949a', r: 10 },
  cartellone: { n: 'Cartellone', c: '#d3151d', r: 3 },
};
const NOMI_CIELI = Object.entries(CIELI).map(([id, c]) => [id, c.n]);
const NOMI_FONDI = Object.entries(FONDI).map(([id, f]) => [id, f.n]);

const NUOVA = () => ({
  id: '',
  ordine: 50,
  bozza: true,
  name: 'Pista nuova',
  breve: '',
  place: 'Pista inventata',
  d: '',
  temp: 24,
  alt: 100,
  mu: 1,
  vento: 0,
  dist: [150, 201, 402],
  cielo: 'sereno',
  sole: 150,
  pubblico: 1,
  strada: {
    punti: [
      [0, 0],
      [260, 0],
      [560, 30],
    ],
    partenza: 60,
    larghezza: 8,
    quote: [
      [0, 0],
      [400, 6],
    ],
    asfalto: 'vecchio',
    centro: 'tratteggiata',
    bordo: true,
  },
  terreno: {
    tipo: 'prato',
    orizzonte: 'montagne',
    colline: 14,
    sinistra: 0,
    destra: 0,
    erba: 1,
  },
  oggetti: [],
});

const stato = {
  piste: [],
  aMano: [],
  versione: 0,
  pista: null,
  nuova: false, // mai salvata
  salvata: '', // com'è nel file, per sapere se ci sono modifiche
  attrezzo: 'sposta',
  scelto: null, // { che: 'punto' | 'oggetto' | 'quota', i }
  inizio: null, // primo clic di un tratto
  indietro: [],
  avanti: [],
  zoom: 1.2, // pixel per metro
  cx: 0,
  cz: 0,
  occhio: 0,
};
let T = null; // tracciato della pista aperta

const aMano = () => stato.aMano.includes(stato.pista?.id);

async function chiedi(che, dati = {}) {
  const risposta = await fetch('/api/' + che, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati),
  });
  return risposta.json();
}

function esito(testo, errori = []) {
  $('esito').className = errori.length ? 'male' : '';
  $('esito').innerHTML =
    scappa(testo) +
    (errori.length ? `<ul>${errori.map(e => `<li>${scappa(e)}</li>`).join('')}</ul>` : '');
}

// --- geometria della strada, ricavata dal tracciato a passi di 5 m
const indice = s => {
  const u = limita((s + T.a) / 5, 0, T.x.length - 1.001);
  return [u | 0, u % 1];
};

const direzione = s => {
  const [i] = indice(s);
  const a = Math.max(0, i - 1);
  const b = Math.min(T.x.length - 1, i + 2);
  return Math.atan2(T.z[b] - T.z[a], T.x[b] - T.x[a]);
};

// punto a s metri dalla partenza e d metri dal centro (positivo a destra)
const posto = (s, d = 0) => {
  const [i, t] = indice(s);
  const h = direzione(s);
  return [
    T.x[i] + (T.x[i + 1] - T.x[i]) * t - Math.sin(h) * d,
    T.z[i] + (T.z[i + 1] - T.z[i]) * t + Math.cos(h) * d,
  ];
};

const altezza = s => {
  const [i, t] = indice(s);
  return T.y[i] + (T.y[i + 1] - T.y[i]) * t;
};

// l'inverso: da un punto della mappa a s e d
const vicino = (x, z) => {
  let m = 1e12;
  let k = 0;

  for (let i = 0; i < T.x.length - 1; i++) {
    const vx = T.x[i + 1] - T.x[i];
    const vz = T.z[i + 1] - T.z[i];
    const t = limita(((x - T.x[i]) * vx + (z - T.z[i]) * vz) / 25, 0, 1);
    const q = (x - T.x[i] - vx * t) ** 2 + (z - T.z[i] - vz * t) ** 2;

    if (q < m) {
      m = q;
      k = i + t;
    }
  }

  const s = k * 5 - T.a;
  const h = direzione(s);
  const [px, pz] = posto(s);
  return { s, d: -(x - px) * Math.sin(h) + (z - pz) * Math.cos(h) };
};

// --- modifiche, annulla e ripeti
const fotografa = () => {
  stato.indietro.push(JSON.stringify(stato.pista));
  stato.indietro.splice(0, stato.indietro.length - 100);
  stato.avanti = [];
};

function modifica(azione, foto = true) {
  if (foto) {
    fotografa();
  }

  azione(stato.pista);
  aggiorna();
}

function ripristina(da, verso) {
  if (!stato[da].length) {
    return;
  }

  stato[verso].push(JSON.stringify(stato.pista));
  stato.pista = JSON.parse(stato[da].pop());
  stato.scelto = null;
  aggiorna(true);
}

const cambiata = () => !!stato.pista && JSON.stringify(stato.pista) !== stato.salvata;

let timerControllo = 0;
let giroControllo = 0;
let inVista = '';

// dopo ogni modifica: ricalcola, ridisegna, e appena ci si ferma controlla e aggiorna il 3D
function aggiorna(campi = false) {
  if (!aMano()) {
    T = tracciatoLibero(stato.pista.strada);
  }

  if (campi) {
    disegnaCampi();
  }

  testata();
  disegnaMappa();
  disegnaProfilo();
  const corri = $('corri');
  const fine = Math.max(...stato.pista.dist);
  corri.min = -40;
  corri.max = fine + 120;
  clearTimeout(timerControllo);
  timerControllo = setTimeout(controlla, 450);
}

async function controlla() {
  const giro = ++giroControllo;
  const pista = JSON.stringify(stato.pista);
  // una pista mai salvata non ha ancora l'id: per il controllo e il 3D ne basta uno provvisorio
  const prova = { ...stato.pista, id: stato.pista.id || 'nuovapista' };
  const { errori } = await chiedi('controlla', { pista: prova });

  if (giro !== giroControllo) {
    return;
  }

  if (errori.length) {
    esito('Da sistemare prima di salvare', errori);
  } else {
    esito(cambiata() ? 'Tutto a posto. Modifiche da salvare.' : 'Tutto a posto.');

    if (inVista !== pista) {
      inVista = pista;
      $('vista').contentWindow.postMessage({ tipo: 'pista', pista: prova }, location.origin);
    }
  }
}

function testata() {
  const p = stato.pista;
  const s = $('scelta');
  s.innerHTML =
    (stato.nuova ? `<option value="">${scappa(p.name)} (da salvare)</option>` : '') +
    stato.piste
      .map(q => `<option value="${q.id}">${scappa(q.name)}${q.bozza ? ' (bozza)' : ''}</option>`)
      .join('');
  s.value = stato.nuova ? '' : p.id;
  const spegni = (a, v) => (document.querySelector(`header [data-a=${a}]`).disabled = v);
  spegni('annulla', !stato.indietro.length);
  spegni('ripeti', !stato.avanti.length);
  spegni('salva', !cambiata() && !stato.nuova);
  spegni('elimina', aMano());
  document.title = (cambiata() ? '• ' : '') + p.name + ', editor piste';
}

// --- pannello dei campi. Ogni campo ha un percorso dentro la pista, per esempio strada.larghezza
const leggi = via => via.split('.').reduce((o, k) => o?.[k], stato.pista);

const scriviIn = (pista, via, v) => {
  const k = via.split('.');
  const ultimo = k.pop();
  k.reduce((o, a) => o[a], pista)[ultimo] = v;
};

const testoCampo = (via, nome, max, righe) =>
  `<label><span>${nome}</span>` +
  (righe
    ? `<textarea data-c="${via}" maxlength="${max}">${scappa(leggi(via) ?? '')}</textarea>`
    : `<input data-c="${via}" maxlength="${max}" value="${scappa(leggi(via) ?? '')}">`) +
  '</label>';

const cursore = (via, nome, a, b, passo, unita, base = 0) => {
  const v = leggi(via) ?? base;
  return (
    `<label><span>${nome}<b data-n="${via}" data-u="${unita}">${virgola(v)} ${unita}</b></span>` +
    `<input type="range" data-c="${via}" data-t="n" min="${a}" max="${b}" step="${passo}" value="${v}"></label>`
  );
};

const scelta = (via, nome, voci) =>
  `<label><span>${nome}</span><select data-c="${via}">` +
  voci
    .map(([v, t]) => `<option value="${v}"${v === leggi(via) ? ' selected' : ''}>${t}</option>`)
    .join('') +
  '</select></label>';

const spunta = (via, nome, base = true) =>
  `<label class="riga"><input type="checkbox" data-c="${via}" data-t="b"${(leggi(via) ?? base) ? ' checked' : ''}>${nome}</label>`;

function campiScelto() {
  const { scelto, pista } = stato;

  if (!scelto) {
    return '<p class="aiuto">Clicca un oggetto o un punto della mappa per cambiarlo.</p>';
  }

  const togli = '<button data-a="togli">Togli (Canc)</button>';

  if (scelto.che === 'punto') {
    return `<p>Punto ${scelto.i + 1} di ${pista.strada.punti.length} della strada</p>${togli}`;
  }

  if (scelto.che === 'quota') {
    const [s, y] = pista.strada.quote[scelto.i];
    return `<p>Quota ${virgola(y)} m, a ${s} m dalla partenza</p>${togli}`;
  }

  const o = pista.oggetti[scelto.i];
  const via = `oggetti.${scelto.i}.`;
  let html = `<p><b>${(TRATTI[o.t] || POSTI[o.t]).n}</b></p>`;

  if (TRATTI[o.t]) {
    const fine = Math.max(...pista.dist);
    html +=
      cursore(via + 'da', 'Da', -200, fine + 300, 5, 'm') +
      cursore(via + 'a', 'A', -200, fine + 300, 5, 'm') +
      scelta(via + 'lato', 'Lato', [
        ['sx', 'Sinistra'],
        ['dx', 'Destra'],
      ]);

    if (o.t === 'binari') {
      html +=
        cursore(via + 'n', 'Quanti', 1, 16, 1, '') +
        cursore(via + 'd0', 'Distanza all’inizio', 14, 150, 1, 'm') +
        cursore(via + 'd1', 'Distanza alla fine', 14, 150, 1, 'm');
    }
  } else if (o.t === 'casa') {
    html +=
      cursore(via + 'l', 'Lunghezza', 4, 40, 0.5, 'm') +
      cursore(via + 'w', 'Larghezza', 4, 25, 0.5, 'm') +
      cursore(via + 'h', 'Altezza', 2.5, 45, 0.1, 'm') +
      cursore(via + 'a', 'Rotazione', -180, 180, 1, '°') +
      spunta(via + 'piatto', 'Tetto piatto', false);
  } else if (o.t === 'capannone') {
    const colore = (k, nome, base) =>
      `<label class="riga"><input type="color" data-c="${via + k}" value="${o[k] || base}">${nome}</label>`;
    html +=
      cursore(via + 'l', 'Lunghezza', 4, 150, 1, 'm') +
      cursore(via + 'w', 'Larghezza', 4, 90, 1, 'm') +
      cursore(via + 'h', 'Altezza', 2.5, 20, 0.1, 'm') +
      cursore(via + 'a', 'Rotazione', -180, 180, 1, '°') +
      colore('muro', 'Pareti', '#d9d2c2') +
      colore('tetto', 'Tetto', '#a9aba8');
  } else if (o.t === 'cartellone') {
    html +=
      testoCampo(via + 'testo', 'Scritta', 24) +
      `<label class="riga"><input type="color" data-c="${via}colore" value="${o.colore}">Colore</label>` +
      cursore(via + 'a', 'Rotazione', -180, 180, 1, '°') +
      cursore(via + 'g', 'Grandezza', 0.5, 2, 0.05, '×', 1);
  } else {
    if (o.t === 'bosco') {
      html +=
        cursore(via + 'r', 'Raggio', 5, 150, 1, 'm') +
        scelta(via + 'specie', 'Alberi', [
          ['pino', 'Pini'],
          ['ulivo', 'Ulivi'],
        ]);
    }

    html += cursore(via + 'g', 'Grandezza', 0.4, 2.5, 0.05, '×', 1);
  }

  return html + togli;
}

function disegnaCampi() {
  const p = stato.pista;
  const mano = aMano();
  const fissa = mano
    ? '<p class="aiuto">Questa strada è ricostruita dal luogo vero: tracciato e paesaggio stanno ' +
      'nel codice. Qui puoi cambiare testi, clima e asfalto. Con <b>Copia</b> ne fai una pista ' +
      'nuova con lo stesso percorso.</p>'
    : '';
  const lunga = Math.floor(T?.lunga || 0);
  $('campi').innerHTML =
    fissa +
    (mano ? '' : `<h2>Selezione</h2><div id="scelto">${campiScelto()}</div>`) +
    `<h2>Scheda</h2>` +
    testoCampo('name', 'Nome', 28) +
    testoCampo('place', 'Luogo', 40) +
    (mano ? '' : testoCampo('d', 'Descrizione', 300, true)) +
    `<label><span>Traguardi, in metri</span><input data-c="dist" data-t="d" value="${p.dist.join(', ')}"></label>` +
    (mano
      ? ''
      : `<p class="aiuto">Dopo la partenza la strada disegnata è lunga <b id="lunga">${lunga}</b> m.</p>` +
        `<label class="riga"><input type="checkbox" data-c="bozza" data-t="x"${p.bozza ? '' : ' checked'}>` +
        'Mettila nel gioco</label>' +
        '<p class="aiuto">Se è spento resta una bozza: la vedi solo qui e in “Prova in gara”.</p>') +
    '<h2>Strada</h2>' +
    scelta(mano ? 'asfalto' : 'strada.asfalto', 'Asfalto', NOMI_FONDI) +
    cursore('mu', 'Aderenza', 0.9, 1.02, 0.005, '', 1) +
    (mano
      ? ''
      : cursore('strada.larghezza', 'Larghezza', 6, 12, 0.5, 'm') +
        cursore('strada.partenza', 'Partenza dal primo punto', 0, 400, 5, 'm') +
        scelta('strada.centro', 'Riga in mezzo', [
          ['nessuna', 'Nessuna'],
          ['tratteggiata', 'Tratteggiata'],
          ['continua', 'Continua'],
          ['doppia', 'Doppia'],
        ]) +
        spunta('strada.bordo', 'Righe ai bordi') +
        '<h2>Paesaggio</h2>' +
        scelta('terreno.tipo', 'Terreno', [
          ['prato', 'Prato'],
          ['secco', 'Erba secca'],
          ['terra', 'Terra'],
        ]) +
        scelta('terreno.orizzonte', 'Orizzonte', [
          ['montagne', 'Montagne'],
          ['pianura', 'Pianura'],
        ]) +
        cursore('terreno.colline', 'Colline', 0, 60, 1, 'm') +
        cursore('terreno.sinistra', 'Fianco sinistro', -40, 40, 1, 'm') +
        cursore('terreno.destra', 'Fianco destro', -40, 40, 1, 'm') +
        cursore('terreno.erba', 'Erba e cespugli', 0, 2, 0.1, '×', 1) +
        cursore('pubblico', 'Pubblico', 0, 1, 0.1, '×', 1)) +
    '<h2>Cielo e clima</h2>' +
    (mano
      ? ''
      : scelta('cielo', 'Cielo', NOMI_CIELI) +
        cursore('sole', 'Direzione del sole', 0, 360, 5, '°', 150)) +
    cursore('temp', 'Temperatura', -5, 42, 1, '°C', 24) +
    cursore('alt', 'Quota sul mare', 0, 2500, 10, 'm') +
    cursore('um', 'Umidità', 5, 100, 5, '%', 60) +
    cursore('vento', 'Vento, contro o a favore (−)', -6, 6, 0.1, 'm/s', 0);
}

let fotoCampo = null;
$('campi').addEventListener('focusin', () => (fotoCampo = null));

$('campi').addEventListener('input', ({ target: c }) => {
  const via = c.dataset.c;

  if (!via) {
    return;
  }

  let v = c.value;

  if (c.dataset.t === 'n') {
    v = +v;
    const n = document.querySelector(`[data-n="${via}"]`);
    n.textContent = `${virgola(v)} ${n.dataset.u}`;
  } else if (c.dataset.t === 'b') {
    v = c.checked;
  } else if (c.dataset.t === 'x') {
    v = !c.checked;
  } else if (c.dataset.t === 'd') {
    v = (v.match(/\d+/g) || []).map(Number);

    if (!v.length) {
      return;
    }
  }

  // un trascinamento o una parola scritta contano come una modifica sola
  const foto = fotoCampo !== via;
  fotoCampo = via;
  modifica(p => scriviIn(p, via, v), foto);

  if ($('lunga')) {
    $('lunga').textContent = Math.floor(T.lunga);
  }
});
$('campi').addEventListener('change', () => (fotoCampo = null));

function seleziona(scelto) {
  stato.scelto = scelto;

  if ($('scelto')) {
    $('scelto').innerHTML = campiScelto();
  }

  disegnaMappa();
  disegnaProfilo();
}

function togli() {
  const { scelto, pista } = stato;

  if (!scelto || aMano()) {
    return;
  }

  const lista = {
    punto: pista.strada.punti,
    quota: pista.strada.quote,
    oggetto: pista.oggetti,
  }[scelto.che];

  if (scelto.che === 'punto' && lista.length <= 2) {
    esito('Alla strada servono almeno due punti.');
    return;
  }

  stato.scelto = null;
  modifica(() => lista.splice(scelto.i, 1));
  seleziona(null);
}

// --- mappa
const mappa = $('mappa');
const profilo = $('profilo');

const prepara = tela => {
  const k = devicePixelRatio || 1;
  const { clientWidth: w, clientHeight: h } = tela;

  if (tela.width !== Math.round(w * k) || tela.height !== Math.round(h * k)) {
    tela.width = Math.round(w * k);
    tela.height = Math.round(h * k);
  }

  const x = tela.getContext('2d');
  x.setTransform(k, 0, 0, k, 0, 0);
  x.clearRect(0, 0, w, h);
  return [x, w, h];
};

const suSchermo = (x, z) => [
  mappa.clientWidth / 2 + (x - stato.cx) * stato.zoom,
  mappa.clientHeight / 2 + (z - stato.cz) * stato.zoom,
];
const suMappa = (px, py) => [
  stato.cx + (px - mappa.clientWidth / 2) / stato.zoom,
  stato.cz + (py - mappa.clientHeight / 2) / stato.zoom,
];

const linea = (x, da, a, d) => {
  x.beginPath();

  for (let s = da; ; s = Math.min(a, s + 5)) {
    const p = suSchermo(...posto(s, d));
    x[s === da ? 'moveTo' : 'lineTo'](...p);

    if (s >= a) {
      break;
    }
  }
};

function disegnaMappa() {
  const [x, w, h] = prepara(mappa);
  const p = stato.pista;

  if (!p || !T) {
    return;
  }

  const Z = stato.zoom;
  const hw = (p.strada?.larghezza ?? (p.sez?.hw || 5.6) * 2) / 2;
  const scelto = (che, i) => stato.scelto?.che === che && stato.scelto.i === i;

  // griglia: una riga ogni 10, 50, 100, 200 o 500 metri, secondo lo zoom
  const passo = [10, 50, 100, 200, 500].find(v => v * Z > 45) || 1000;
  const [x0, z0] = suMappa(0, 0);
  const [x1, z1] = suMappa(w, h);
  x.strokeStyle = 'rgba(60,70,40,.16)';
  x.fillStyle = '#5b5f4c';
  x.font = '12px system-ui';
  x.lineWidth = 1;
  x.beginPath();

  for (let v = Math.ceil(x0 / passo) * passo; v < x1; v += passo) {
    x.moveTo(suSchermo(v, 0)[0], 0);
    x.lineTo(suSchermo(v, 0)[0], h);
  }

  for (let v = Math.ceil(z0 / passo) * passo; v < z1; v += passo) {
    x.moveTo(0, suSchermo(0, v)[1]);
    x.lineTo(w, suSchermo(0, v)[1]);
  }

  x.stroke();
  x.fillText(`Un quadretto: ${passo} m`, 10, h - 10);

  const O = p.oggetti || [];
  O.forEach((o, i) => {
    if (o.t !== 'bosco') {
      return;
    }

    x.beginPath();
    x.arc(...suSchermo(o.x, o.z), o.r * Z, 0, 7);
    x.fillStyle = o.specie === 'pino' ? 'rgba(45,90,39,.35)' : 'rgba(122,139,82,.4)';
    x.fill();
    x.strokeStyle = scelto('oggetto', i) ? '#ff3b12' : 'rgba(45,90,39,.8)';
    x.lineWidth = scelto('oggetto', i) ? 3 : 1;
    x.stroke();
  });

  // strada: chiara la coda aggiunta da sola, scura quella disegnata
  const inizio = -(p.strada?.partenza ?? T.a);
  const fine = Math.max(...p.dist);
  x.lineCap = 'butt';
  x.lineJoin = 'round';
  x.lineWidth = Math.max(2, hw * 2 * Z);
  x.strokeStyle = 'rgba(90,90,95,.35)';
  linea(x, -T.a, T.x.length * 5 - T.a - 10, 0);
  x.stroke();
  x.strokeStyle = '#55565a';
  linea(x, inizio, T.lunga, 0);
  x.stroke();

  for (const [s, c] of [[0, '#fff'], ...p.dist.map(v => [v, v === fine ? '#ff3b12' : '#ffb000'])]) {
    x.beginPath();
    x.moveTo(...suSchermo(...posto(s, -hw - 3)));
    x.lineTo(...suSchermo(...posto(s, hw + 3)));
    x.lineWidth = 3;
    x.strokeStyle = c;
    x.stroke();
    const [a, b] = suSchermo(...posto(s, hw + 5 + 12 / Z));
    const nome = s ? s + ' m' : 'Partenza';
    x.lineWidth = 4;
    x.strokeStyle = '#eef0e4';
    x.strokeText(nome, a, b);
    x.fillStyle = '#121212';
    x.fillText(nome, a, b);
  }

  O.forEach((o, i) => {
    const acceso = scelto('oggetto', i);
    const tratto = TRATTI[o.t];

    if (tratto) {
      x.lineWidth = acceso ? 6 : 4;
      x.strokeStyle = acceso ? '#ff3b12' : tratto.c;
      x.setLineDash({ lampioni: [3, 9], balle: [6, 3] }[o.t] || []);
      linea(x, o.da, o.a, (o.lato === 'dx' ? 1 : -1) * distacco(o, hw));
      x.stroke();
      x.setLineDash([]);
      return;
    }

    if (o.t === 'bosco') {
      return;
    }

    const [a, b] = suSchermo(o.x, o.z);
    x.save();
    x.translate(a, b);
    x.fillStyle = o.t === 'cartellone' ? o.colore : POSTI[o.t].c;
    x.strokeStyle = acceso ? '#ff3b12' : 'rgba(20,20,20,.55)';
    x.lineWidth = acceso ? 3 : 1;
    x.beginPath();

    if (o.l || o.t === 'cartellone') {
      x.rotate(((o.a || 0) * Math.PI) / 180);
      const l = (o.l || 6 * (o.g || 1)) * Z;
      const k = Math.max(3, (o.w || 0.6) * Z);
      x.rect(-l / 2, -k / 2, l, k);
      x.fill();
      x.stroke();

      if (o.t === 'cartellone') {
        x.fillText('▾', -4, 14); // lato con la scritta
      }
    } else {
      x.arc(0, 0, Math.max(3, POSTI[o.t].r * (o.g || 1) * Z), 0, 7);
      x.fill();
      x.stroke();
    }

    x.restore();
  });

  // dove sta guardando l'anteprima
  {
    const [a, b] = suSchermo(...posto(stato.occhio));
    x.beginPath();
    x.arc(a, b, 5, 0, 7);
    x.fillStyle = '#1f5fbf';
    x.fill();
  }

  if (!aMano()) {
    p.strada.punti.forEach(([a, b], i) => {
      x.beginPath();
      x.arc(...suSchermo(a, b), scelto('punto', i) ? 9 : 7, 0, 7);
      x.fillStyle = scelto('punto', i) ? '#ff3b12' : '#b9e51e';
      x.fill();
      x.lineWidth = 2;
      x.strokeStyle = '#121212';
      x.stroke();
    });
  }

  if (stato.inizio) {
    const q = stato.inizio;
    x.beginPath();
    x.arc(...suSchermo(...posto(q.s, Math.sign(q.d) * (hw + 1))), 6, 0, 7);
    x.fillStyle = '#ff3b12';
    x.fill();
  }
}

const DISTACCO = { guardrail: 0.7, muretto: 1.1, balle: 0.85, lampioni: 1.7 };
const distacco = (o, hw) => (o.t === 'binari' ? (o.d0 + o.d1) / 2 : hw + DISTACCO[o.t]);

function inquadra() {
  const X = T.x;
  const Z = T.z;
  const i0 = Math.max(0, Math.floor((T.a - (stato.pista.strada?.partenza ?? 80)) / 5));
  const i1 = Math.min(X.length - 1, Math.ceil((T.a + T.lunga) / 5));
  const x = X.slice(i0, i1 + 1);
  const z = Z.slice(i0, i1 + 1);
  const [a, b, c, d] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
  stato.cx = (a + b) / 2;
  stato.cz = (c + d) / 2;
  stato.zoom = limita(
    Math.min(mappa.clientWidth / (b - a + 90), mappa.clientHeight / (d - c + 90)),
    0.05,
    12,
  );
}

// che cosa c'è sotto il puntatore: prima i punti, poi gli oggetti piccoli, infine i boschi
function sotto(px, py) {
  const p = stato.pista;
  const [x, z] = suMappa(px, py);
  const Z = stato.zoom;
  const i = p.strada.punti.findIndex(q => {
    const [a, b] = suSchermo(...q);
    return Math.hypot(a - px, b - py) < 11;
  });

  if (i >= 0) {
    return { che: 'punto', i };
  }

  let meglio = null;
  let m = 1e9;
  const l = vicino(x, z);
  const hw = p.strada.larghezza / 2;
  p.oggetti.forEach((o, k) => {
    let d;

    if (TRATTI[o.t]) {
      const lato = o.lato === 'dx' ? 1 : -1;
      d = l.s > o.da - 3 && l.s < o.a + 3 ? Math.abs(l.d - lato * distacco(o, hw)) * Z - 4 : 1e9;
    } else {
      const r = o.l ? Math.min(o.l, o.w) / 2 : o.t === 'bosco' ? o.r : POSTI[o.t].r;
      d = Math.hypot(o.x - x, o.z - z) * Z - Math.max(4, r * Z) + (o.t === 'bosco' ? 5 : 0);
    }

    if (d < 5.1 && (d < m || (meglio && p.oggetti[meglio.i].t === 'bosco' && o.t !== 'bosco'))) {
      m = d;
      meglio = { che: 'oggetto', i: k };
    }
  });
  return meglio;
}

// verso della strada nel punto più vicino, in gradi: case e cartelloni nascono già allineati
const angoloStrada = (x, z) => tondo((direzione(vicino(x, z).s) * 180) / Math.PI, 0);

const nuovoOggetto = (t, x, z) => {
  const base = { t, x: tondo(x), z: tondo(z) };
  const h = angoloStrada(x, z);
  // rotazione fra -180 e 180
  const giro = a => ((((a + 180) % 360) + 360) % 360) - 180;

  return {
    pino: { ...base, g: 1 },
    ulivo: { ...base, g: 1 },
    cespuglio: { ...base, g: 1 },
    bosco: { ...base, r: 25, specie: 'pino', g: 1 },
    casa: { ...base, l: 12, w: 9, h: 6.4, a: giro(h) },
    capannone: { ...base, l: 40, w: 22, h: 7, a: giro(h), muro: '#d9d2c2', tetto: '#a9aba8' },
    // la scritta guarda chi arriva
    cartellone: { ...base, testo: 'MALEOSSA', colore: '#d3151d', a: giro(h + 90), g: 1 },
  }[t];
};

function clicMappa(px, py) {
  const { attrezzo } = stato;
  const [x, z] = suMappa(px, py);

  if (attrezzo === 'strada') {
    const l = vicino(x, z);
    const punti = stato.pista.strada.punti;
    const u = l.s + stato.pista.strada.partenza;

    // sulla strada: un punto in mezzo. Fuori: la strada si allunga fin lì
    if (Math.abs(l.d) < Math.max(4, 8 / stato.zoom) && u > 2 && l.s < T.lunga - 2) {
      const dopo = punti.findIndex(q => vicino(...q).s > l.s);
      const i = dopo < 0 ? punti.length - 1 : dopo;
      modifica(p => p.strada.punti.splice(i, 0, [tondo(x), tondo(z)]));
      seleziona({ che: 'punto', i });
    } else {
      modifica(p => p.strada.punti.push([tondo(x), tondo(z)]));
      seleziona({ che: 'punto', i: punti.length - 1 });
    }
  } else if (TRATTI[attrezzo]) {
    const l = vicino(x, z);

    if (!stato.inizio) {
      stato.inizio = l;
      esito('Ora clicca dove finisce.');
      disegnaMappa();
      return;
    }

    const [da, a] = [stato.inizio.s, l.s].sort((p, q) => p - q).map(s => Math.round(s));
    const lato = stato.inizio.d > 0 ? 'dx' : 'sx';
    stato.inizio = null;

    if (a - da < 2) {
      esito('Troppo corto: clicca due punti distanti lungo la strada.');
      disegnaMappa();
      return;
    }

    const binari = attrezzo === 'binari' ? { d0: 25, d1: 25, n: 2 } : {};
    modifica(p => p.oggetti.push({ t: attrezzo, lato, da, a, ...binari }));
    seleziona({ che: 'oggetto', i: stato.pista.oggetti.length - 1 });
  } else if (POSTI[attrezzo]) {
    modifica(p => p.oggetti.push(nuovoOggetto(attrezzo, x, z)));
    seleziona({ che: 'oggetto', i: stato.pista.oggetti.length - 1 });
  }
}

const locale = e => {
  const r = e.currentTarget.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};

let presa = null;

mappa.addEventListener('pointerdown', e => {
  if (!stato.pista) {
    return;
  }

  const [px, py] = locale(e);
  mappa.setPointerCapture(e.pointerId);
  presa = { px, py, cx: stato.cx, cz: stato.cz, mosso: false, che: null };

  if (stato.attrezzo === 'sposta' && !aMano() && e.button === 0) {
    presa.che = sotto(px, py);
    seleziona(presa.che);
  }
});

mappa.addEventListener('pointermove', e => {
  if (!presa) {
    return;
  }

  const [px, py] = locale(e);

  if (!presa.mosso && Math.hypot(px - presa.px, py - presa.py) < 4) {
    return;
  }

  const prima = !presa.mosso;
  presa.mosso = true;
  const o = presa.che?.che === 'oggetto' && stato.pista.oggetti[presa.che.i];

  if (!presa.che || (o && TRATTI[o.t])) {
    stato.cx = presa.cx - (px - presa.px) / stato.zoom;
    stato.cz = presa.cz - (py - presa.py) / stato.zoom;
    disegnaMappa();
    return;
  }

  const [x, z] = suMappa(px, py).map(v => tondo(v));
  modifica(p => {
    if (o) {
      Object.assign(p.oggetti[presa.che.i], { x, z });
    } else {
      p.strada.punti[presa.che.i] = [x, z];
    }
  }, prima);
});

mappa.addEventListener('pointerup', e => {
  if (presa && !presa.mosso && e.button === 0 && !aMano() && stato.attrezzo !== 'sposta') {
    clicMappa(presa.px, presa.py);
  }

  if (presa?.mosso && $('lunga')) {
    $('lunga').textContent = Math.floor(T.lunga);
  }

  presa = null;
});

mappa.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    const [px, py] = locale(e);
    const [x, z] = suMappa(px, py);
    stato.zoom = limita(stato.zoom * Math.exp(-e.deltaY * 0.0012), 0.05, 20);
    const [a, b] = suMappa(px, py);
    stato.cx += x - a;
    stato.cz += z - b;
    disegnaMappa();
  },
  { passive: false },
);

// --- profilo delle quote
const scalaProfilo = () => {
  const w = profilo.clientWidth;
  const h = profilo.clientHeight;
  const a = -(stato.pista.strada?.partenza ?? 60);
  const b = Math.max(T.lunga, Math.max(...stato.pista.dist) + 60);
  let lo = 1e9;
  let hi = -1e9;

  for (let s = a; s <= b; s += 5) {
    lo = Math.min(lo, altezza(s));
    hi = Math.max(hi, altezza(s));
  }

  const giu = altezzaZero();
  stato.pista.strada?.quote?.forEach(([, y]) => {
    lo = Math.min(lo, y - giu);
    hi = Math.max(hi, y - giu);
  });
  const alto = Math.max(12, (hi - lo) * 1.35);
  const met = presaQuota?.met ?? (hi + lo) / 2;
  const alt = presaQuota?.alt ?? alto;
  return {
    X: s => 14 + ((s - a) / (b - a)) * (w - 28),
    Y: y => h / 2 + 6 - ((y - met) / alt) * (h - 44),
    S: px => a + ((px - 14) / (w - 28)) * (b - a),
    Q: py => met + ((h / 2 + 6 - py) / (h - 44)) * alt,
    a,
    b,
    met,
    alt,
    w,
    h,
  };
};

// il gioco mette sempre la partenza a quota zero: qui si vede quanto si è spostato tutto
const altezzaZero = () => (stato.pista.strada ? quotaPerPunti(stato.pista.strada.quote)(0) : 0);
let presaQuota = null;

function disegnaProfilo() {
  const [x] = prepara(profilo);

  if (!stato.pista || !T) {
    return;
  }

  const k = scalaProfilo();
  x.font = '12px system-ui';
  x.fillStyle = '#5b574e';
  let ripida = 0;

  for (let s = 0; s < Math.max(...stato.pista.dist); s += 5) {
    const g = (altezza(s + 5) - altezza(s)) * 20;
    ripida = Math.abs(g) > Math.abs(ripida) ? g : ripida;
  }

  x.fillText(
    `Quote. Tratto più ripido ${virgola(tondo(ripida))}%` +
      (aMano() ? '' : '. Doppio clic: nuovo punto.'),
    12,
    17,
  );

  for (const s of [0, ...stato.pista.dist]) {
    x.beginPath();
    x.moveTo(k.X(s), 26);
    x.lineTo(k.X(s), k.h - 18);
    x.strokeStyle = '#d8d4ca';
    x.lineWidth = 1;
    x.stroke();
    x.textAlign = 'center';
    x.fillText(s, k.X(s), k.h - 5);
  }

  x.textAlign = 'left';
  x.beginPath();

  for (let s = k.a; s <= k.b; s += 5) {
    x[s === k.a ? 'moveTo' : 'lineTo'](k.X(s), k.Y(altezza(s)));
  }

  x.strokeStyle = '#ff3b12';
  x.lineWidth = 3;
  x.stroke();

  if (aMano()) {
    return;
  }

  const giu = altezzaZero();
  stato.pista.strada.quote.forEach(([s, y], i) => {
    const acceso = stato.scelto?.che === 'quota' && stato.scelto.i === i;
    x.beginPath();
    x.arc(k.X(s), k.Y(y - giu), acceso ? 9 : 7, 0, 7);
    x.fillStyle = acceso ? '#ff3b12' : '#b9e51e';
    x.fill();
    x.strokeStyle = '#121212';
    x.lineWidth = 2;
    x.stroke();
  });
}

profilo.addEventListener('pointerdown', e => {
  if (!stato.pista || aMano()) {
    return;
  }

  const [px, py] = locale(e);
  const k = scalaProfilo();
  const giu = altezzaZero();
  const i = stato.pista.strada.quote.findIndex(
    ([s, y]) => Math.hypot(k.X(s) - px, k.Y(y - giu) - py) < 12,
  );
  seleziona(i < 0 ? null : { che: 'quota', i });

  if (i >= 0) {
    profilo.setPointerCapture(e.pointerId);
    // la scala resta ferma mentre si trascina
    presaQuota = { i, met: k.met, alt: k.alt, giu, mosso: false };
  }
});

profilo.addEventListener('pointermove', e => {
  if (!presaQuota) {
    return;
  }

  const [px, py] = locale(e);
  const k = scalaProfilo();
  const quote = stato.pista.strada.quote;
  const { i, giu } = presaQuota;
  // un punto non scavalca i vicini
  const s = limita(k.S(px), (quote[i - 1]?.[0] ?? -1e4) + 5, (quote[i + 1]?.[0] ?? 1e4) - 5);
  const prima = !presaQuota.mosso;
  presaQuota.mosso = true;
  modifica(p => (p.strada.quote[i] = [Math.round(s), tondo(k.Q(py) + giu)]), prima);
});

profilo.addEventListener('pointerup', () => {
  if (presaQuota) {
    presaQuota = null;
    seleziona(stato.scelto);
  }
});

profilo.addEventListener('dblclick', e => {
  if (!stato.pista || aMano()) {
    return;
  }

  const [px, py] = locale(e);
  const k = scalaProfilo();
  const s = Math.round(k.S(px));
  const quote = stato.pista.strada.quote;

  if (quote.some(q => Math.abs(q[0] - s) < 5)) {
    return;
  }

  const nuova = [s, tondo(k.Q(py) + altezzaZero())];
  modifica(p => {
    p.strada.quote.push(nuova);
    p.strada.quote.sort((a, b) => a[0] - b[0]);
  });
  seleziona({ che: 'quota', i: stato.pista.strada.quote.indexOf(nuova) });
});

// --- apertura e comandi
function apri(pista, nuova = false) {
  stato.pista = JSON.parse(JSON.stringify(pista));
  stato.nuova = nuova;
  stato.salvata = nuova ? '' : JSON.stringify(stato.pista);
  stato.scelto = stato.inizio = null;
  stato.indietro = [];
  stato.avanti = [];
  inVista = '';

  if (aMano()) {
    T = tracciatoAMano(stato.pista);
  } else {
    T = tracciatoLibero(stato.pista.strada);
  }

  attrezzi();
  inquadra();
  aggiorna(true);
  guarda('partenza');
}

// le strade di Altofonte hanno già i punti misurati: ogni 10 m la prima, ogni 5 la seconda
function tracciatoAMano({ dati: D, dist }) {
  const fitto = a =>
    D.sal ? a : a.flatMap((v, i) => (i < a.length - 1 ? [v, (v + a[i + 1]) / 2] : [v]));
  const x = fitto(D.x);
  return {
    x,
    z: fitto(D.z),
    y: D.sal ? x.map((_, i) => (i * 5 - D.a) * D.sal) : fitto(D.y),
    a: D.a,
    lunga: Math.max(...dist) + 150,
    raggio: 1e5,
  };
}

const puoLasciare = () =>
  !cambiata() || confirm('Ci sono modifiche non salvate. Le lascio perdere?');

// nome in lettere semplici: diventa l'id del file, che poi non cambia più
const idDaNome = nome => {
  const base = nome
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 18);
  const pieno = base.length < 3 ? base + 'pista' : base;
  let id = pieno;

  for (let i = 0; stato.piste.some(p => p.id === id); i++) {
    id = pieno + 'abcdefghijklmnopqrstuvwxyz'[i % 26];
  }

  return id;
};

async function salva() {
  const pista = JSON.parse(JSON.stringify(stato.pista));
  pista.id ||= idDaNome(pista.name);
  pista.breve = pista.name.slice(0, 22);
  pista.dist.sort((a, b) => a - b);
  const { errori } = await chiedi('salva', { pista, nuova: stato.nuova });

  if (errori.length) {
    esito('Non salvata', errori);
    return false;
  }

  stato.pista = pista;
  stato.salvata = JSON.stringify(pista);
  stato.nuova = false;
  await elenco();
  disegnaCampi();
  testata();
  esito(`Salvata in piste/${pista.id}.json` + (pista.bozza ? ', come bozza.' : '.'));
  return true;
}

async function elenco() {
  const dati = await chiedi('piste');
  Object.assign(stato, { piste: dati.piste, aMano: dati.aMano, versione: dati.versione });
  return dati;
}

function guarda(dove) {
  const fine = Math.max(...stato.pista.dist);
  const occhio = {
    partenza: { s: -14, d: 0, h: 2.2, giro: 0, su: -0.04 },
    arrivo: { s: fine - 35, d: 0, h: 2.2, giro: 0, su: -0.02 },
    alto: { s: Math.max(-60, stato.occhio - 40), d: 0, h: 70, giro: 0, su: -0.45 },
  }[dove];
  stato.occhio = occhio.s;
  $('corri').value = occhio.s;
  $('vista').contentWindow.postMessage({ tipo: 'vai', occhio }, location.origin);
  disegnaMappa();
}

const NOMI_ATTREZZI = () => [
  ['sposta', 'Seleziona'],
  ['strada', 'Punti strada'],
  ...Object.entries({ ...TRATTI, ...POSTI }).map(([id, v]) => [id, v.n]),
];
const AIUTI = {
  sposta: 'Trascina punti e oggetti. Trascina il vuoto per spostare la mappa, rotella per lo zoom.',
  strada: 'Clicca oltre la fine per allungare la strada, o sopra la strada per un punto in mezzo.',
};

function attrezzi() {
  $('attrezzi').innerHTML = aMano()
    ? '<button data-a="inquadra">Tutta la strada</button>'
    : NOMI_ATTREZZI()
        .map(
          ([id, n]) =>
            `<button data-a="attrezzo" data-v="${id}" aria-pressed="${id === stato.attrezzo}">${n}</button>`,
        )
        .join('') + '<button data-a="inquadra">Tutta la pista</button>';
}

const AZIONI = {
  nuova() {
    if (puoLasciare()) {
      apri(NUOVA(), true);
    }
  },

  copia() {
    if (!puoLasciare()) {
      return;
    }

    const p = JSON.parse(JSON.stringify(stato.pista));
    let copia = p;

    if (aMano()) {
      // dal percorso misurato si tengono pochi punti, comodi da spostare
      const pulita = NUOVA();
      const fine = Math.max(...p.dist);
      const passi = Array.from({ length: Math.ceil((fine + 100) / 40) + 1 }, (_, i) => i * 40 - 60);
      copia = {
        ...pulita,
        place: p.place,
        temp: p.temp,
        alt: p.alt,
        mu: p.mu,
        um: p.um,
        vento: p.vento,
        dist: p.dist,
        strada: {
          ...pulita.strada,
          partenza: 60,
          larghezza: (p.sez?.hw || 5.6) >= 5 ? 11 : 6,
          asfalto: p.asfalto,
          punti: passi.map(s => posto(s).map(v => tondo(v))),
          quote: passi.filter((s, i) => i % 2 === 0).map(s => [s, tondo(altezza(s))]),
        },
      };
    }

    apri({ ...copia, id: '', ordine: 50, bozza: true, name: (p.name + ' bis').slice(0, 28) }, true);
  },

  async elimina() {
    if (stato.nuova) {
      if (confirm('Butto via questa pista mai salvata?')) {
        apri(stato.piste[0]);
      }

      return;
    }

    const { id, name } = stato.pista;

    if (!confirm(`Elimino "${name}" e il file piste/${id}.json? Non si può annullare.`)) {
      return;
    }

    const { errori } = await chiedi('elimina', { id });

    if (errori.length) {
      esito('Non eliminata', errori);
      return;
    }

    await elenco();
    apri(stato.piste[0]);
  },

  annulla: () => ripristina('indietro', 'avanti'),
  ripeti: () => ripristina('avanti', 'indietro'),
  salva,
  togli,

  async prova() {
    // la scheda si apre subito: dopo un'attesa il browser la bloccherebbe
    const scheda = open('about:blank', 'provapista');

    if ((stato.nuova || cambiata()) && !(await salva())) {
      scheda?.close();
      return;
    }

    if (scheda) {
      scheda.location = `/prova.html?pista=${stato.pista.id}`;
    }
  },

  async pubblica() {
    if ((stato.nuova || cambiata()) && !(await salva())) {
      return;
    }

    const v = stato.versione + 1;

    if (
      !confirm(
        `Preparo la versione ${v} del gioco con tutte le piste che non sono bozze. ` +
          'Sul sito arriva solo dopo il tuo commit e push. Continuo?',
      )
    ) {
      return;
    }

    const { errori, testo, versione } = await chiedi('pubblica', { versione: v });

    if (errori.length) {
      esito('gioco.js non aggiornato', errori);
    } else {
      stato.versione = versione;
      esito(`${testo}. Ora fai commit e push.`);
    }
  },

  attrezzo(v) {
    stato.attrezzo = v;
    stato.inizio = null;
    attrezzi();
    esito(
      AIUTI[v] ||
        (TRATTI[v]
          ? 'Clicca vicino alla strada dove comincia, dal lato giusto, poi dove finisce.'
          : 'Clicca sulla mappa per metterne uno.'),
    );
    disegnaMappa();
  },

  inquadra() {
    inquadra();
    disegnaMappa();
  },

  occhio: guarda,
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');

  if (b && stato.pista) {
    AZIONI[b.dataset.a](b.dataset.v);
  }
});

$('scelta').addEventListener('change', ({ target }) => {
  const p = stato.piste.find(q => q.id === target.value);

  if (p && puoLasciare()) {
    apri(p);
  } else {
    testata();
  }
});

$('corri').addEventListener('input', ({ target }) => {
  stato.occhio = +target.value;
  $('vista').contentWindow.postMessage(
    { tipo: 'vai', occhio: { s: stato.occhio } },
    location.origin,
  );
  disegnaMappa();
});

document.addEventListener('keydown', e => {
  const scrive = e.target.closest?.('input:not([type=range]):not([type=checkbox]), textarea');
  const ctrl = e.ctrlKey || e.metaKey;

  if (ctrl && e.code === 'KeyS') {
    e.preventDefault();
    salva();
  } else if (ctrl && e.code === 'KeyZ' && !scrive) {
    e.preventDefault();
    AZIONI[e.shiftKey ? 'ripeti' : 'annulla']();
  } else if (ctrl && e.code === 'KeyY' && !scrive) {
    e.preventDefault();
    AZIONI.ripeti();
  } else if (e.key === 'Delete' && !scrive) {
    togli();
  } else if (e.key === 'Escape') {
    stato.inizio = null;
    AZIONI.attrezzo('sposta');
  }
});

addEventListener('message', ({ origin, source, data }) => {
  if (origin !== location.origin || source !== $('vista').contentWindow) {
    return;
  }

  if (data.tipo === 'pronta') {
    inVista = '';

    if (stato.pista) {
      controlla();
    }
  } else if (data.tipo === 'occhio') {
    stato.occhio = data.s;
    $('corri').value = data.s;
    disegnaMappa();
  } else if (data.tipo === 'errore') {
    esito('Anteprima 3D non riuscita', [data.testo]);
  }
});

addEventListener('beforeunload', e => {
  if (cambiata()) {
    e.preventDefault();
  }
});
new ResizeObserver(() => {
  disegnaMappa();
  disegnaProfilo();
}).observe($('centro'));

elenco().then(
  ({ errori }) => {
    document.body.classList.add('acceso');
    const chiesta = new URLSearchParams(location.search).get('pista');
    const prima =
      stato.piste.find(p => p.id === chiesta) ||
      stato.piste.find(p => !stato.aMano.includes(p.id)) ||
      stato.piste[0];
    apri(prima);

    if (errori.length) {
      esito('Alcuni file hanno errori', errori);
    }
  },
  () => {}, // senza il server resta il messaggio che spiega come aprirlo
);
