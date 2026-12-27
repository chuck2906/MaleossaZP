// Codici: buoni da riscattare. Qui ci sono solo le impronte SHA-256: per un buono nuovo
// si aggiunge l'impronta del codice
// scritto in maiuscolo, senza spazi né trattini. Le impronte sono pubbliche: servono codici lunghi e
// a caso, una data o una parola si trovano in un attimo. Ogni buono vale VOLTE volte per giocatore, il
// gioco non ha un server che li conti.
const VOLTE = 10;

// salvataggio.codici: impronta -> [ultima volta, quante volte]. Prima c'era solo la data, cioè una volta
const usato = h => {
  const x = salvataggio.codici?.[h];
  return !x ? [0, 0] : Array.isArray(x) ? [+x[0] || 0, Math.max(1, x[1] | 0)] : [+x || 0, 1];
};

const BONUS = 2000; // regalo a tutti, una volta sola: chi giocava già lo trova alla prima apertura

const BUONI = {
  '2d63db035bde168f43359028bf184c1a87a30c88eb65740a31599dfcd4306846': 20000,
  '6be5019c4f9139810b580f4c73708226fd9f571261b12657efd1bd81ad449439': 500,
  'f7c9ad279e7233465db2e2a2d24713bb7cfe1af0cdfe67d20accc570167d563f': 500,
  '44fd70caddbf80f234f64ccd255aa7ff48aa7c416977da2ed32bc840472f0ca0': 500,
  '63f01d2d2fa29e068263657bf490645f279f785697f9333d1448cce6290a6f94': 500,
  'c2494062dc6d2e3196e8a6101683249f2920f5fd6edfcd5fc76f9fcb3a7d51d6': 1000,
  '7ab4ccd8756a14e630c1e53500e05643137c9729d127e7f4c1edf64126635fa1': 1000,
  '7eced8b646c3b95ff207dfb8429f0d010914edfb538d7b96f078a9c7fab06e26': 1000,
  '32083dadad27f05e9d60a0da395204dbdb803ffe39ed2f1aefe8119774256fc6': 1000,
  'fc22b44152f03e67026880ee88771e1538f179d523a0abf25205b125516b7a57': 2000,
  '61c48fcb8b982086aba113ecbb48efd178fcbb7997ed41c777c91c873257dd5c': 2000,
  '7c0e89fcf831f2beb7190f6dc9305f2887f0db3056c87acfd21de9d6e21720a4': 2000,
  '5dc56b799b9c1e7fefa7fd0adb9442af1fd3a934fe03eca3896ece9ef81457cf': 5000,
};

// codice personale del proprietario: porta i suoi scooter
const PROPRIETARIO = '5e0939ca79222d595f80811a9dfa639cfc23125a872376c5d880da451dbf2d22';

// codice personale dello scooter Ottica Vaccaro
const CODICE_OTTICA = 'ec37517e223ba732a9e9e1b73d66d1d232ccb401639c130a23c5d57a00c55d96';

// codice personale del TMAX da record
const CODICE_TMAX = '55b2ce74d2bc4292b315a9a86c46fa2eba027347208598dd7ae219b738cf2486';

// codice personale del secondo TMAX, senza un nome suo
const CODICE_TMAX2 = '8ce04c63321928a3393c2c4234ab75093c939fe5b612712b8a0d424b0a4a7778';

// codice del TMAX fuori regolamento: vale solo con l'account di chi gestisce il gioco
const CODICE_TMAX3 = '1ee813a9d705ceeda27c0a1cafc2e8f65da425ebbb674529a693ab0d100188b0';

const impronta = async t =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

function regalo() {
  if (salvataggio.bonus) {
    return 0;
  }

  salvataggio.bonus = 1;
  salvataggio.money += BONUS;
  salva();
  return BONUS;
}

Object.assign(UI, {
  codici() {
    const L = Object.keys(salvataggio.codici || {})
      .filter(h => BUONI[h])
      .map(h => [h, ...usato(h)])
      .sort((a, b) => b[1] - a[1]);

    return (
      `<section class="panel">` +
      intestazione('Codici', `<span class="cash">${euro(salvataggio.money)}</span>`) +
      `<div class="scroller"><p>Hai un buono? Scrivi qui il codice.</p>` +
      `<div class="row cod"><input id="cod" maxlength="24" autocapitalize="characters" ` +
      `autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" ` +
      `aria-label="Codice" placeholder="Il tuo codice">` +
      `${pulsante('riscatta', 'Riscatta', 'main')}</div><p id="cmsg" role="status">` +
      `${this.messaggioCodice || ''}</p>\n    ` +
      (L.length
        ? `<h3>Buoni riscattati</h3><ul class="parts">` +
          L.map(
            ([h, d, n]) =>
              `<li><span>Buono da ${euro(BUONI[h])}` +
              `<small>Ultima volta il ${new Date(d).toLocaleDateString('it-IT')}</small></span>` +
              `<small>` +
              (n >= VOLTE ? 'Esaurito' : `Usato ${n} su ${VOLTE}`) +
              `</small></li>`,
          ).join('') +
          `</ul>`
        : '') +
      `<p class="fine">Maiuscole, spazi e trattini non contano. Ogni buono vale ${VOLTE} ` +
      `volte per giocatore.</p></div></section>`
    );
  },
});

Object.assign(AZIONI, {
  async riscatta() {
    const e = document.getElementById('cod');
    const t = e?.value || '';
    const c = t.toUpperCase().replace(/[^A-Z0-9]/g, '');

    const di = m => {
      UI.messaggioCodice = m;
      const p = document.getElementById('cmsg');

      if (p) {
        p.textContent = m;
      }
    };

    if (!c) {
      di('Scrivi un codice.');
      return;
    }

    if (!window.crypto?.subtle) {
      di('Questo browser non può controllare i codici: apri il gioco dal link https.');
      return;
    }

    const h = await impronta(c);

    if (h === PROPRIETARIO) {
      UI.messaggioCodice = scooterMiei()
        ? 'I tuoi tre scooter sono in Garage, messi a punto.'
        : 'Garage pieno: vendi qualche scooter e riscrivi il codice.';
      garage.refresh();
      UI.ridisegna();
      return;
    }

    if (h === CODICE_OTTICA) {
      UI.messaggioCodice = scooterMiei(['ottica'])
        ? 'Il tuo scooter Ottica Vaccaro è in Garage, messo a punto e pronto a correre.'
        : 'Garage pieno: vendi uno scooter e riscrivi il codice.';
      garage.refresh();
      UI.ridisegna();
      return;
    }

    if (h === CODICE_TMAX) {
      UI.messaggioCodice = scooterMiei(['tmax'])
        ? 'Il TMAX da record è in Garage, messo a punto e pronto a correre.'
        : 'Garage pieno: vendi uno scooter e riscrivi il codice.';
      garage.refresh();
      UI.ridisegna();
      return;
    }

    if (h === CODICE_TMAX2) {
      UI.messaggioCodice = scooterMiei(['tmax2'])
        ? 'Lo Yamaha TMAX 560 è in Garage, messo a punto e pronto a correre.'
        : 'Garage pieno: vendi uno scooter e riscrivi il codice.';
      garage.refresh();
      UI.ridisegna();
      return;
    }

    if (h === CODICE_TMAX3) {
      UI.messaggioCodice = !Capo.suo()
        ? 'Questo codice vale solo per chi gestisce il gioco: entra con il tuo nickname.'
        : scooterMiei(['tmax3'])
          ? 'Lo Yamaha TMAX 560 è in Garage, messo a punto e pronto a correre.'
          : 'Garage pieno: vendi uno scooter e riscrivi il codice.';
      garage.refresh();
      UI.ridisegna();
      return;
    }

    const v = BUONI[h];

    if (!v && c.length === Capo.LUNGO) {
      di('Controllo il codice…');

      if (
        await Capo.apri(c).then(
          () => true,
          () => false,
        )
      ) {
        UI.messaggioCodice = Capo.suo()
          ? 'Fatto: adesso sei imbattibile. Si spegne da Gestione.'
          : 'Codice giusto, ma vale solo dentro il tuo account: entra con il tuo nickname.';
        UI.ridisegna();
        return;
      }
    }

    if (!v) {
      di('Codice non valido. Controlla di averlo scritto giusto.');
      return;
    }

    salvataggio.codici = salvataggio.codici || {};
    const n = usato(h)[1] + 1;

    if (n > VOLTE) {
      di(`Hai già usato questo buono ${VOLTE} volte.`);
      return;
    }

    salvataggio.codici[h] = [Date.now(), n];
    salvataggio.money += v;
    salva();
    UI.messaggioCodice =
      'Buono riscattato: +' +
      euro(v) +
      '. ' +
      (n < VOLTE
        ? `Puoi usarlo ancora ${VOLTE - n} ${VOLTE - n === 1 ? 'volta' : 'volte'}.`
        : 'Era l’ultima volta.');
    Snd.init();
    [660, 880, 1320].forEach((f, i) => setTimeout(() => Snd.beep(f, 0.18), i * 110));
    UI.ridisegna();
  },
});

document.addEventListener('keydown', e => {
  if (e.target.id === 'cod' && e.key === 'Enter') {
    e.preventDefault();
    AZIONI.riscatta();
  }
});
