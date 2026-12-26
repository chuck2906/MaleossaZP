// Editor delle piste: node strumenti/editor.js, poi si apre http://localhost:8770
// Funziona solo su questo computer: legge e scrive i file di piste/ e prepara gioco.js. Sul sito
// pubblico non c'è niente che risponda, quindi i giocatori non possono usarlo.
const fs = require('fs');
const http = require('http');
const path = require('path');
const { exec, spawnSync } = require('child_process');
const { FILE, componi, versione } = require('./pacchetto.js');
const Modelli = require('./modelli.js');
const Piste = require('./piste.js');
const R = path.join(__dirname, '..');
const PORTA = +process.env.PORTA || 8770;

const TIPI = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
};
// le sole cartelle e i soli file che si possono chiedere
const LIBERI =
  /^\/(editor\/[\w-]+\.(js|css)|lib\/[\w.-]+\.js|foto\/[\w-]+\.jpg|js\/libera\.js|style\.css)$/;

const sorgenti = FILE.map(f => 'js/' + f + '.js');
const senzaErrori = () => Piste.leggi().piste.filter(p => !Piste.controlla(p).length);

// la pagina del gioco con un altro programma al posto di gioco.js
const pagina = programma =>
  fs
    .readFileSync(path.join(R, 'index.html'), 'utf8')
    .replace(/<script src="gioco\.js[^"]*">/, `<script src="${programma}">`);

const GET = {
  '/': () => [fs.readFileSync(path.join(R, 'editor', 'index.html')), '.html'],
  // anteprima 3D: il gioco senza menu, con la telecamera libera. Senza guardia.js, che blocca le
  // schede delle piste: qui cambiano a ogni ritocco
  '/vista.html': () => [pagina('vista.js'), '.html'],
  '/vista.js': () => [
    componi(versione(), senzaErrori(), [
      ...sorgenti.filter(f => f !== 'js/main.js' && f !== 'js/guardia.js'),
      'editor/vista.js',
    ]),
    '.js',
  ],
  // il gioco intero, bozze comprese
  '/prova.html': () => [pagina('prova.js'), '.html'],
  '/prova.js': () => [componi(versione(), senzaErrori(), [...sorgenti, 'editor/prova.js']), '.js'],
};

const POST = {
  '/api/piste': () => {
    const { piste, errori } = Piste.leggi();
    return { piste, errori, aMano: Piste.A_MANO, versione: +versione() };
  },

  '/api/controlla': ({ pista }) => ({ errori: Piste.controlla(pista) }),

  // nuova: il file non deve esistere già, altrimenti si perderebbe un'altra pista
  '/api/salva': ({ pista, nuova }) => {
    if (nuova && Piste.leggi().piste.some(p => p.id === pista.id)) {
      return { errori: [`esiste già una pista con id "${pista.id}": cambia nome`] };
    }

    return { errori: Piste.scrivi(pista) };
  },

  '/api/elimina': ({ id }) => {
    if (Piste.A_MANO.includes(id) || !/^[a-z]{3,20}$/.test(id)) {
      return { errori: ['questa strada non si può eliminare'] };
    }

    fs.unlinkSync(path.join(Piste.DIR, id + '.json'));
    return { errori: [] };
  },

  // come lanciare a mano strumenti/pacchetto.js
  '/api/pubblica': ({ versione: v }) => {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'pacchetto.js'), String(+v)], {
      encoding: 'utf8',
    });
    return r.status
      ? { errori: [r.stderr.trim()] }
      : { errori: [], testo: r.stdout.trim(), versione: +versione() };
  },
};

const corpo = richiesta =>
  new Promise((ok, no) => {
    let testo = '';
    richiesta.on('data', pezzo => {
      testo += pezzo;

      if (testo.length > 2e6) {
        no(Error('Richiesta troppo grande'));
        richiesta.destroy();
      }
    });
    richiesta.on('end', () => ok(testo));
    richiesta.on('error', no);
  });

const server = http.createServer(async (richiesta, risposta) => {
  const manda = (stato, dati, tipo) => {
    risposta.writeHead(stato, { 'Content-Type': tipo, 'Cache-Control': 'no-store' });
    risposta.end(dati);
  };

  try {
    const { pathname } = new URL(richiesta.url, 'http://localhost');
    const casa = [`localhost:${PORTA}`, `127.0.0.1:${PORTA}`];
    const { host, origin } = richiesta.headers;

    // un altro sito aperto nel browser non deve poter scrivere file qui
    if (!casa.includes(host) || (origin && !casa.includes(origin.replace('http://', '')))) {
      return manda(403, 'Solo da questo computer', 'text/plain');
    }

    if (richiesta.method === 'POST' && Object.hasOwn(POST, pathname)) {
      if (!/^application\/json/.test(richiesta.headers['content-type'] || '')) {
        return manda(415, 'Serve JSON', 'text/plain');
      }

      const esito = POST[pathname](JSON.parse(await corpo(richiesta)));
      return manda(200, JSON.stringify(esito), 'application/json');
    }

    if (richiesta.method === 'GET' && Object.hasOwn(GET, pathname)) {
      const [dati, est] = GET[pathname]();
      return manda(200, dati, TIPI[est]);
    }

    // modelli 3D preparati al momento da parts/: basta ricaricare per vedere una modifica
    const modello = /^\/modelli\/(\w+)\.bin$/.exec(pathname)?.[1];

    if (richiesta.method === 'GET' && Modelli.cartelle().includes(modello)) {
      const { dati, errori } = Modelli.pronto(modello);
      errori.forEach(e => console.error('Modello 3D da correggere: ' + e));
      return manda(200, dati, 'application/octet-stream');
    }

    if (richiesta.method === 'GET' && LIBERI.test(pathname)) {
      const f = path.join(R, pathname);

      if (fs.existsSync(f)) {
        return manda(200, fs.readFileSync(f), TIPI[path.extname(f)]);
      }
    }

    manda(404, 'Non trovato', 'text/plain');
  } catch (errore) {
    console.error(errore);
    manda(500, JSON.stringify({ errori: [errore.message] }), 'application/json');
  }
});

server.on('error', errore => {
  console.error(
    errore.code === 'EADDRINUSE'
      ? `La porta ${PORTA} è occupata: forse l'editor è già aperto su http://localhost:${PORTA}`
      : errore.message,
  );
  process.exit(1);
});

server.listen(PORTA, '127.0.0.1', () => {
  const indirizzo = `http://localhost:${PORTA}`;
  console.log(`Editor delle piste: ${indirizzo}\nPer chiuderlo: Ctrl+C`);

  if (!process.argv.includes('--senza-browser')) {
    exec(
      { win32: `start "" ${indirizzo}`, darwin: `open ${indirizzo}` }[process.platform] ||
        `xdg-open ${indirizzo}`,
    );
  }
});
