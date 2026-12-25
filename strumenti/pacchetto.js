// Unisce i file di js/ in gioco.js, chiusi in una sola funzione: dalla console del browser non si
// raggiungono più soldi, catalogo e gara.
// Uso: node strumenti/pacchetto.js [versione]. Va lanciato prima di ogni pubblicazione, il sito
// carica solo gioco.js.
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');

const FILE = [
  'blinda',
  'stats',
  'data',
  'maxi',
  'engine',
  'scooter',
  'saetta',
  'maxi3d',
  'luce',
  'effetti',
  'track',
  'physics',
  'audio',
  'game',
  'p2p',
  'net',
  'pioppo',
  'linea',
  'strade',
  'ui',
  'officina',
  'team',
  'codici',
  'regia',
  'drag',
  'scena',
  'pineta',
  'guardia',
  'main',
];

module.exports = FILE;

if (require.main === module) {
  const mancano = fs
    .readdirSync(R + '/js')
    .map(f => f.replace('.js', ''))
    .filter(f => !FILE.includes(f));

  if (mancano.length) {
    throw Error('File non elencati: ' + mancano);
  }

  const f = R + '/index.html';
  const pagina = fs.readFileSync(f, 'utf8');
  const v = process.argv[2] || /\?v=(\d+)/.exec(pagina)[1];

  if (!/^\d+$/.test(v)) {
    throw Error('La versione deve essere un numero: ' + v);
  }

  fs.writeFileSync(
    R + '/gioco.js',
    '// Generato da strumenti/pacchetto.js: non modificare qui, i sorgenti sono in js/\n(()=>{\n' +
      `const VERSIONE_GIOCO = ${v};\n` +
      FILE.map(f => fs.readFileSync(R + '/js/' + f + '.js', 'utf8')).join('\n;\n') +
      '\n})();\n',
  );
  fs.writeFileSync(f, pagina.replace(/\?v=\d+/g, '?v=' + v));
}
