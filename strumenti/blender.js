// Apre in Blender una cartella di parts/, con un pezzo per raccolta e il pulsante per risalvarli.
// Uso: node strumenti/blender.js PiaggioFree      (senza nome chiede quale)
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { DIR, cartelle } = require('./modelli.js');

const c = f => fs.existsSync(f);
const elenco = d => {
  try {
    return fs.readdirSync(d);
  } catch {
    return [];
  }
};

// dentro "Blender Foundation" c'è una cartella per versione: si prende la più recente
function daCartella(radice) {
  const base = path.join(radice, 'Blender Foundation');
  return elenco(base)
    .sort((a, b) => b.localeCompare(a, 'it', { numeric: true }))
    .map(v => path.join(base, v, 'blender.exe'))
    .find(c);
}

function trovaBlender() {
  const scelto = process.env.BLENDER;

  if (scelto) {
    return c(scelto) ? scelto : null;
  }

  if (process.platform === 'win32') {
    const dischi = [...'CDEFGH'].map(l => l + ':\\').filter(c);

    for (const d of dischi) {
      for (const r of ['Program Files', 'Programmi', 'Programs', 'Program Files (x86)', '']) {
        const trovato = daCartella(path.join(d, r));

        if (trovato) {
          return trovato;
        }
      }
    }
  }

  for (const f of ['/Applications/Blender.app/Contents/MacOS/Blender']) {
    if (c(f)) {
      return f;
    }
  }

  try {
    const cerca = process.platform === 'win32' ? 'where' : 'which';
    return execFileSync(cerca, ['blender'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split(/\r?\n/)[0]
      .trim();
  } catch {
    return null;
  }
}

// si accetta il nome, il numero dell'elenco o la cartella trascinata sul comando
function scegli(testo) {
  const nomi = cartelle();
  const t = path.basename(testo.trim().replace(/^"|"$/g, '')).toLowerCase();
  return nomi.find(n => n.toLowerCase() === t) || nomi[+t - 1];
}

function apri(nome) {
  const blender = trovaBlender();

  if (!blender) {
    console.error(
      'Non trovo Blender. Si scarica da https://www.blender.org; se è già installato, scrivi il ' +
        'percorso di blender.exe nella variabile BLENDER.',
    );
    process.exitCode = 1;
    return;
  }

  console.log(`Apro ${nome} con ${blender}`);
  spawn(blender, ['--python', path.join(__dirname, 'blender.py'), '--', path.join(DIR, nome)], {
    detached: true,
    stdio: 'ignore',
  }).unref();
}

if (process.argv[2]) {
  const nome = scegli(process.argv[2]);

  if (nome) {
    apri(nome);
  } else {
    console.error(`Non c'è la cartella "${process.argv[2]}" in parts/: ` + cartelle().join(', '));
    process.exitCode = 1;
  }
} else {
  cartelle().forEach((n, i) => console.log(`${i + 1}. ${n}`));
  const domande = readline.createInterface({ input: process.stdin, output: process.stdout });
  domande.question('Quale apro? (nome o numero) ', testo => {
    domande.close();
    const nome = scegli(testo);

    if (nome) {
      apri(nome);
    } else {
      console.error('Non è nell’elenco.');
      process.exitCode = 1;
    }
  });
}
