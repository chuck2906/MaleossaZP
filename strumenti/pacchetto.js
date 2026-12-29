// Unisce i file di js/ e le piste di piste/ in gioco.js, chiusi in una sola funzione: dalla console
// del browser non si raggiungono più soldi, catalogo e gara.
// Uso: node strumenti/pacchetto.js [versione]. Va lanciato prima di ogni pubblicazione, il sito
// carica solo gioco.js.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const Piste = require('./piste.js');
const Modelli = require('./modelli.js');
const R = path.join(__dirname, '..');

const FILE = [
  'blinda',
  'stats',
  'data',
  'maxi',
  'marce',
  'mychron',
  'engine',
  'usura',
  'scooter',
  'ottica',
  'saetta',
  'maxi3d',
  'phantom',
  'luce',
  'effetti',
  'track',
  'physics',
  'audio',
  'game',
  'p2p',
  'capo',
  'arrivo',
  'net',
  'libera',
  'strade',
  'ui',
  'ricambi',
  'officina',
  'team',
  'squadra',
  'codici',
  'regia',
  'scia',
  'previsione',
  'drag',
  'foto',
  'modelli',
  'scena',
  'pineta',
  'paesaggio',
  'guardia',
  'recupero',
  'email',
  'conto',
  'gestione',
  'porta',
  'amici',
  'stanze',
  'classifica',
  'nuvola',
  'sfide',
  'piazza',
  'privacy',
  'aggiorna',
  'main',
];

const versione = () => /\?v=(\d+)/.exec(fs.readFileSync(path.join(R, 'index.html'), 'utf8'))[1];

// Il testo di gioco.js. file: percorsi dei sorgenti da R, piste: contenuto dei file di piste/.
// L'editor lo usa per provare le piste senza toccare gioco.js
function componi(v, piste, file = FILE.map(f => 'js/' + f + '.js')) {
  const mancano = fs
    .readdirSync(path.join(R, 'js'))
    .map(f => f.replace('.js', ''))
    .filter(f => !FILE.includes(f));

  if (mancano.length) {
    throw Error('File non elencati: ' + mancano);
  }

  return (
    '// Generato da strumenti/pacchetto.js: non modificare qui, i sorgenti sono in js/ e piste/\n' +
    '(()=>{\n' +
    `const VERSIONE_GIOCO = ${v};\n` +
    `const PISTE = ${JSON.stringify(piste)};\n` +
    file.map(f => fs.readFileSync(path.join(R, f), 'utf8')).join('\n;\n') +
    '\n})();\n'
  );
}

// Versione per "auto": sale di uno rispetto all'ultimo commit, e resta quella finché non se ne fa un
// altro. Senza git sale ogni volta
function prossima() {
  const git = spawnSync('git', ['show', 'HEAD:index.html'], { cwd: R, encoding: 'utf8' });
  const inviata = git.status === 0 && /\?v=(\d+)/.exec(git.stdout)?.[1];
  return inviata && +versione() > +inviata ? versione() : String(+versione() + 1);
}

// a capo di Windows o di Linux: per git è lo stesso file
const uguali = (a, b) => a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n');

module.exports = { FILE, componi, versione };

if (require.main === module) {
  const auto = process.argv[2] === 'auto';
  const v = auto ? prossima() : process.argv[2] || versione();

  if (!/^\d+$/.test(v)) {
    throw Error('La versione deve essere un numero: ' + v);
  }

  const { pubblicate, bozze, errori } = Piste.leggi();

  if (errori.length) {
    console.error('Piste da correggere, gioco.js non è stato toccato:\n- ' + errori.join('\n- '));
    process.exit(1);
  }

  const modelli = Object.fromEntries(Modelli.cartelle().map(c => [c, Modelli.prepara(c)]));
  const rotti = [
    ...Modelli.mancanti().map(c => `manca la cartella parts/${c}`),
    ...Object.values(modelli).flatMap(m => m.errori),
  ];

  if (rotti.length) {
    console.error('Modelli 3D da correggere, niente è stato toccato:\n- ' + rotti.join('\n- '));
    process.exit(1);
  }

  for (const [nome, { triangoli }] of Object.entries(modelli)) {
    if (triangoli > Modelli.TROPPI) {
      console.warn(`Attenzione: ${nome} ha ${triangoli} triangoli, sui telefoni può andare piano`);
    }
  }

  const cambiate = Modelli.cambiate(modelli);
  const gioco = path.join(R, 'gioco.js');

  if (
    auto &&
    !cambiate.length &&
    uguali(fs.readFileSync(gioco, 'utf8'), componi(versione(), pubblicate))
  ) {
    console.log(`Niente di nuovo: la versione ${versione()} è già aggiornata`);
    process.exit(0);
  }

  Modelli.scrivi(modelli);

  const f = path.join(R, 'index.html');
  fs.writeFileSync(gioco, componi(v, pubblicate));
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\?v=\d+/g, '?v=' + v));
  console.log(
    `Versione ${v}, piste: ${pubblicate.map(p => p.name).join(', ')}` +
      (bozze.length ? `. Bozze lasciate fuori: ${bozze.map(p => p.name).join(', ')}` : ''),
  );
  console.log('Modelli 3D cambiati: ' + (cambiate.join(', ') || 'nessuno'));
}
