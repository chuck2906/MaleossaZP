// Dai file 3D di parts/ ai modelli che carica il gioco, uno per cartella: modelli/<Cartella>.bin.
// Lo chiamano strumenti/pacchetto.js, che li scrive, e strumenti/editor.js, che li prepara al volo.
//
// Il nome del file dice tutto il resto:
//   sterzo-...           gira con il manubrio
//   ruota-anteriore-...  gira con la ruota davanti (ruota-posteriore-... con quella dietro)
//   ...__condizione      si vede solo in quel caso: turbo, targa, davanti1, dietro2 (vedi CASI)
// In Pilota invece la prima parte del nome è la parte del corpo a cui il pezzo va dietro.
const fs = require('fs');
const path = require('path');
const Glb = require('./glb.js');
const { alleggerisci } = require('./alleggerisci.js');

const DIR = path.join(__dirname, '..', 'parts');
const FUORI = path.join(__dirname, '..', 'modelli');
const PAESAGGIO = ['Paesaggio', 'PonteAPonte', 'Linea'];
const SCOOTER_3D = [
  'PiaggioZip',
  'PiaggioFree',
  'ApriliaScarabeo',
  'PiaggioSfera',
  'GileraRunner',
  'HondaSH300',
  'YamahaTMAX500',
  'YamahaTMAX560',
  'MalagutiPhantom',
  'Smallframe',
  'Largeframe',
  'Scarichi',
];
const CORPO = [
  'busto',
  'casco',
  ...['braccio', 'avambraccio', 'guanto', 'stivale'].flatMap(p => [p + '-destro', p + '-sinistro']),
  ...['coscia', 'gamba'].flatMap(p => [p + '-destra', p + '-sinistra']),
];
const TROPPI = 150000; // triangoli di una cartella oltre i quali si avvisa
const CASI = [
  'turbo',
  'senza-turbo',
  'targa',
  'senza-targa',
  'davanti1',
  'davanti2',
  'dietro1',
  'dietro2',
  'mychron',
  'senza-mychron',
  'monocilindrico',
  'bicilindrico',
  'squadra',
];

// prima parola del nome del materiale -> materiale del gioco. Con uv: 1 la mappa UV è obbligatoria,
// con un numero più grande, se manca, si fa da sola: metri coperti da una ripetizione
const SCOOTER = {
  livrea: { k: 'ver', uv: 1 },
  decalcomanie: { k: 'dec', uv: 1 },
  vernice1: { k: 'v1' },
  vernice2: { k: 'v2' },
  vernice3: { k: 'v3' },
  plastica: { k: 'plast' },
  gomma: { k: 'gomma' },
  sella: { k: 'sella' },
  metallo: { k: 'metal' },
  luce: { k: 'luce' },
  lente: { k: 'lente' },
  cristallo: { k: 'cristallo' },
  vetro: { k: 'vetro' },
  cerchio: { k: 'rim' },
  battistrada: { k: 'gommaT', uv: 1 },
};

const SCENA = {
  foglie: { k: 'foglie', uv: 1 },
  tinta: { k: 'tinta' },
  lucido: { k: 'lucido' },
  metallo: { k: 'metal' },
  calcestruzzo: { k: 'calcestruzzo', uv: 4 },
  facciata: { k: 'facciata', uv: 1 },
  tegole: { k: 'tegole', uv: 1.9 },
  pietra: { k: 'pietra', uv: 4 },
  intonaco: { k: 'intonaco', uv: 1.5 },
  zinco: { k: 'zinco', uv: 4 },
  giunto: { k: 'giunto' },
  scritta: { k: 'scritta', uv: 1 },
  lampada: { k: 'lampada' },
  variabile1: { k: 'variabile1' },
  variabile2: { k: 'variabile2' },
  variabile3: { k: 'variabile3' },
  roccia: { k: 'roccia', uv: 1.6 },
  montagne: { k: 'montagne', uv: 520 },
  terreno: { k: 'terreno', uv: 6 },
  terreno2: { k: 'terreno2', uv: 6 },
  asfalto: { k: 'asfalto', uv: 1 },
  asfalto2: { k: 'asfalto2', uv: 12 },
  strada: { k: 'strada', uv: 3 },
  rappezzi: { k: 'rappezzi', uv: 1 },
  righe: { k: 'righe', uv: 1 },
  zebratura: { k: 'zebratura', uv: 1 },
  aghi: { k: 'aghi', uv: 1 },
  guardrail: { k: 'guardrail', uv: 4 },
  buio: { k: 'buio', uv: 1 },
  ombra: { k: 'ombra', uv: 1 },
  cielo: { k: 'cielo' },
  scacchi: { k: 'scacchi', uv: 1 },
};

const PILOTA = {
  // grana e pieghe della pelle: una ripetizione ogni 62 centimetri
  tuta1: { k: 'tuta1', uv: 0.62 },
  tuta2: { k: 'tuta2', uv: 0.62 },
  tuta: { k: 'tuta', uv: 0.62 },
  casco1: { k: 'casco1' },
  casco2: { k: 'casco2' },
  casco: { k: 'casco' },
  toppa: { k: 'toppa', uv: 1 },
};

const ACCESSORI = {
  corpo: { k: 'corpo' },
  tasti: { k: 'tasti' },
  staffa: { k: 'staffa' },
  schermo: { k: 'schermo', uv: 1 },
  marchio: { k: 'marchio', uv: 1 },
  led: { k: 'led' },
  zavorra: { k: 'zavorra' },
};

// nel garage muri e pavimento prendono le foto del gioco, il resto rimane come in Blender
const GARAGE = {
  muro: { k: 'muro', uv: 1.6 },
  pavimento: { k: 'pavimento', uv: 2.4 },
  insegna: { k: 'insegna', uv: 1 },
};
const NOMI_DI = { Pilota: PILOTA, Accessori: ACCESSORI, Garage: GARAGE };

// materiali con i colori dipinti sui vertici, e quanti numeri ne servono
const DIPINTI = { foglie: 3, terreno: 4, terreno2: 4, montagne: 4 };

// oltre questa misura in metri le posizioni si scrivono per intero: le righe stanno a pochi
// millimetri dall'asfalto e l'arrotondamento le farebbe sparire
const GRANDE = 60;

const FOTO = ['image/png', 'image/jpeg', 'image/webp'];
const cartelle = () =>
  fs.existsSync(DIR)
    ? fs
        .readdirSync(DIR, { withFileTypes: true })
        .filter(d => d.isDirectory() && /^\w+$/.test(d.name))
        .map(d => d.name)
    : [];
const pezziDi = nome =>
  fs
    .readdirSync(path.join(DIR, nome))
    .filter(f => /\.glb$/i.test(f))
    .sort();

// "Metallo (grigio 2).001" -> metallo
const parola = nome =>
  (/^\s*([a-zà-ù]+ ?[123]?)/i.exec(nome.replace(/\.\d{3}$/, '')) || ['', ''])[1]
    .replace(' ', '')
    .toLowerCase();

const gruppo = nome =>
  nome.startsWith('sterzo-')
    ? 'sterzo'
    : nome.startsWith('ruota-anteriore')
      ? 'anteriore'
      : nome.startsWith('ruota-posteriore')
        ? 'posteriore'
        : 'corpo';

// uv dalla posizione, vista dal lato verso cui guarda ogni triangolo
function mappaDaSola({ p, n, c, ix }, metri) {
  const fuori = { p: [], n: [], u: [], c: c && [], ix: [] };

  for (let i = 0; i < ix.length; i += 3) {
    const v = [ix[i], ix[i + 1], ix[i + 2]];
    const [a, b, d] = [0, 1, 2].map(k => Math.abs(v.reduce((s, j) => s + n[j * 3 + k], 0)));

    for (const j of v) {
      const [x, y, z] = p.slice(j * 3, j * 3 + 3);
      fuori.ix.push(fuori.p.length / 3);
      fuori.p.push(x, y, z);
      fuori.n.push(...n.slice(j * 3, j * 3 + 3));
      fuori.u.push((a > b && a > d ? z : x) / metri, (b >= a && b > d ? z : y) / metri);
      c && fuori.c.push(...c.slice(j * 4, j * 4 + 4));
    }
  }

  return fuori;
}

// Gli indici stanno in 16 bit: un pezzo con più punti si divide
function dividi(q) {
  const MAX = 65000;

  if (q.p.length / 3 <= MAX) {
    return [q];
  }

  const fuori = [];
  let nuovi;
  let o;

  for (let i = 0; i < q.ix.length; i += 3) {
    if (!o || o.p.length / 3 > MAX - 3) {
      nuovi = new Map();
      o = { ...q, p: [], n: [], u: q.u && [], c: q.c && [], ix: [] };
      fuori.push(o);
    }

    for (const j of [q.ix[i], q.ix[i + 1], q.ix[i + 2]]) {
      if (!nuovi.has(j)) {
        nuovi.set(j, o.p.length / 3);
        o.p.push(...q.p.slice(j * 3, j * 3 + 3));
        o.n.push(...q.n.slice(j * 3, j * 3 + 3));
        o.u?.push(...q.u.slice(j * 2, j * 2 + 2));
        o.c?.push(...q.c.slice(j * 4, j * 4 + 4));
      }

      o.ix.push(nuovi.get(j));
    }
  }

  return fuori;
}

const clamp01 = v => Math.min(1, Math.max(0, v));

// normale in due numeri invece di tre (proiezione su un ottaedro)
function ottaedro(x, y, z) {
  const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let a = x / l;
  let b = y / l;

  if (z < 0) {
    [a, b] = [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), (1 - Math.abs(a)) * (b < 0 ? -1 : 1)];
  }

  return [Math.round(a * 32767), Math.round(b * 32767)];
}

// Una cartella di parts/ in un solo blocco di dati. Rende { dati, triangoli, leggeri, errori }
function prepara(nome) {
  const NOMI = NOMI_DI[nome] || (PAESAGGIO.includes(nome) ? SCENA : SCOOTER);
  // la versione leggera serve solo per gli avversari
  const leggera = NOMI === SCOOTER || NOMI === PILOTA;
  const errori = [];
  const blocchi = [];
  const materiali = [];
  const conosciuti = new Map();
  const pezzi = [];
  let lungo = 0;
  let triangoli = 0;
  let leggeri = 0;

  const metti = v => {
    const b = Buffer.from(v.buffer, v.byteOffset, v.byteLength);
    const da = lungo;
    blocchi.push(b, Buffer.alloc((4 - (b.length % 4)) % 4));
    lungo += b.length + ((4 - (b.length % 4)) % 4);
    return da;
  };

  // materiale inventato in Blender: si porta dietro il suo aspetto
  const libero = m => {
    // il colore va sui pezzi: due materiali che cambiano solo in quello sono lo stesso
    const { foto, fuori, nome: _nome, colore: _colore, ...resto } = m;
    const id = JSON.stringify(resto) + (foto ? foto.dati.toString('base64') : '');

    if (!conosciuti.has(id)) {
      conosciuti.set(id, 'x' + materiali.length);

      if (fuori) {
        throw Error(`il materiale "${m.nome}" ha l'immagine fuori dal file: includila nel GLB`);
      }

      if (foto && !FOTO.includes(foto.tipo)) {
        throw Error(`l'immagine del materiale "${m.nome}" deve essere PNG, JPEG o WebP`);
      }

      materiali.push({
        ...resto,
        ...(foto && { foto: [foto.tipo, metti(foto.dati), foto.dati.length] }),
      });
    }

    return conosciuti.get(id);
  };

  for (const file of pezziDi(nome)) {
    const [base, condizioni] = file.replace(/\.glb$/i, '').split('__');
    const se = condizioni ? condizioni.split('_') : [];

    try {
      const strana = se.find(c => !CASI.includes(c));

      if (strana) {
        throw Error(`non conosco la condizione "${strana}": ci sono ${CASI.join(', ')}`);
      }

      if (NOMI === PILOTA && !CORPO.some(c => base === c || base.startsWith(c + '-'))) {
        throw Error(`il nome deve cominciare con una parte del corpo: ${CORPO.join(', ')}`);
      }

      const chiavi = {};

      for (let q of Glb.leggi(fs.readFileSync(path.join(DIR, nome, file)))) {
        const m = q.materiale;
        const p = parola(m.nome);
        const noto = NOMI[p] || NOMI[p + '1'];
        let k = noto?.k;

        if (noto?.uv && !q.u) {
          if (noto.uv === 1) {
            throw Error(`il materiale "${m.nome}" vuole la mappa UV, e l'oggetto non ce l'ha`);
          }

          q = { ...q, ...mappaDaSola(q, noto.uv) };
        }

        if (!noto) {
          if (!q.u) {
            delete m.foto;
            delete m.fuori;
          }

          k = libero(m);
        }

        if (!noto?.uv && !(m.foto && !noto)) {
          q.u = null;
        }

        // i colori sui vertici si tengono solo dove servono: altrove Blender ne aggiunge di suoi
        if (!DIPINTI[k]) {
          q.c = null;
        }

        const C = (chiavi[k] ||= []);
        C.push(...dividi(q).map(x => ({ ...x, colore: m.colore })));
      }

      const parti = [];

      for (const [k, L] of Object.entries(chiavi)) {
        const lati = L.map(q => {
          const min = [Infinity, Infinity, Infinity];
          const max = [-Infinity, -Infinity, -Infinity];
          q.p.forEach((v, i) => {
            min[i % 3] = Math.min(min[i % 3], v);
            max[i % 3] = Math.max(max[i % 3], v);
          });
          return { min, lato: Math.max(...max.map((v, i) => v - min[i])) };
        });
        // ogni tratto ha la sua origine, tutti la stessa scala
        const intero = Math.max(...lati.map(l => l.lato)) > GRANDE;
        const scala = Math.max(1e-4, ...lati.map(l => l.lato)) / 65535;
        const tinte = DIPINTI[k];
        const uv = L.some(q => q.u);
        const us = [Infinity, Infinity, -Infinity, -Infinity];
        uv &&
          L.forEach(q =>
            q.u.forEach((v, i) => {
              us[i % 2] = Math.min(us[i % 2], v);
              us[2 + (i % 2)] = Math.max(us[2 + (i % 2)], v);
            }),
          );
        const ampia = [0, 1].map(i => (us[2 + i] - us[i] || 1) / 65535);
        const colori = L.some(q => q.c);
        const tratti = [];
        const P = [];
        const N = [];
        const U = [];
        const C = [];
        const I = [];
        const G = [];

        L.forEach((q, i) => {
          const { min, lato } = lati[i];
          // lontano dal giocatore le viti non si vedono
          const poco = !leggera || lato < 0.02 ? [] : alleggerisci(q);
          const da = intero ? [0, 0, 0] : min;
          tratti.push(q.p.length / 3, q.ix.length, poco.length, ...q.colore, ...da);
          q.p.forEach((v, j) => P.push(intero ? v : Math.round((v - min[j % 3]) / scala)));

          for (let j = 0; j < q.n.length; j += 3) {
            N.push(...ottaedro(q.n[j], q.n[j + 1], q.n[j + 2]));
          }

          uv &&
            q.u.forEach((v, j) => U.push(intero ? v : Math.round((v - us[j % 2]) / ampia[j % 2])));

          // i colori scuri del terreno hanno bisogno di più gradini: si scrive la radice
          for (let j = 0; colori && j < (q.p.length / 3) * 4; j++) {
            const v = clamp01(q.c ? q.c[j] : 1);

            if (j % 4 < tinte) {
              C.push(Math.round((tinte === 4 && j % 4 < 3 ? Math.sqrt(v) : v) * 255));
            }
          }

          q.ix.forEach(j => I.push(j));
          poco.forEach(j => G.push(j));
        });
        triangoli += I.length / 3;
        leggeri += G.length / 3;
        parti.push({
          k,
          nv: P.length / 3,
          ni: I.length,
          nl: G.length,
          t: [metti(new Float32Array(tratti)), L.length],
          p: metti(intero ? new Float32Array(P) : new Uint16Array(P)),
          n: metti(new Int16Array(N)),
          i: metti(new Uint16Array(I)),
          l: metti(new Uint16Array(G)),
          s: intero ? 1 : scala,
          ...(intero && { f: 1 }),
          ...(uv &&
            (intero
              ? { u: metti(new Float32Array(U)), us: [0, 0, 1, 1] }
              : { u: metti(new Uint16Array(U)), us: [us[0], us[1], ...ampia] })),
          ...(colori && { c: metti(new Uint8Array(C)), nc: tinte }),
        });
      }

      pezzi.push({ n: base, g: gruppo(base), ...(se.length && { se }), parti });
    } catch (errore) {
      errori.push(`${nome}/${file}: ${errore.message}`);
    }
  }

  let testo = JSON.stringify({ pezzi, materiali });
  testo += ' '.repeat((4 - (Buffer.byteLength(testo) % 4)) % 4);
  const capo = Buffer.alloc(8);
  capo.write('MZP1', 0, 'latin1');
  capo.writeUInt32LE(Buffer.byteLength(testo), 4);
  return {
    dati: Buffer.concat([capo, Buffer.from(testo), ...blocchi]),
    triangoli,
    leggeri,
    errori,
  };
}

// come sopra, ma rifà il lavoro solo se un file della cartella è cambiato
const fatti = {};

function pronto(nome) {
  const firma = pezziDi(nome)
    .map(f => {
      const s = fs.statSync(path.join(DIR, nome, f));
      return f + s.mtimeMs + s.size;
    })
    .join();

  if (fatti[nome]?.firma !== firma) {
    fatti[nome] = { firma, ...prepara(nome) };
  }

  return fatti[nome];
}

// scrive modelli/ e toglie i file di cartelle che non ci sono più
function scrivi(pronti) {
  fs.mkdirSync(FUORI, { recursive: true });

  for (const f of fs.readdirSync(FUORI)) {
    if (/\.bin$/.test(f) && !pronti[f.slice(0, -4)]) {
      fs.unlinkSync(path.join(FUORI, f));
    }
  }

  for (const [nome, { dati }] of Object.entries(pronti)) {
    fs.writeFileSync(path.join(FUORI, nome + '.bin'), dati);
  }
}

// cartelle che il gioco cerca per nome e non trova
const mancanti = () => {
  const presenti = cartelle();
  return [...SCOOTER_3D, ...PAESAGGIO, ...Object.keys(NOMI_DI)].filter(c => !presenti.includes(c));
};

// cartelle con il file di modelli/ diverso da quello appena preparato, o ancora da scrivere
const cambiate = pronti =>
  Object.keys(pronti).filter(nome => {
    const f = path.join(FUORI, nome + '.bin');
    return !fs.existsSync(f) || !fs.readFileSync(f).equals(pronti[nome].dati);
  });

module.exports = { cambiate, DIR, TROPPI, cartelle, mancanti, prepara, pronto, scrivi };
