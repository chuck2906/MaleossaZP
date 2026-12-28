// Team corsa: stemma, livrea dello Zip, nome in stanza e meccanico. Non cambia le prestazioni.
// salvataggio.team, look.te e look.l (la livrea completa dello Zip) usano gli stessi numeri: 0 nessuno,
// 1 Team Beep Beep, TEAM_MIO quello creato dal giocatore (js/squadra.js). Dal 2 al 4 erano squadre
// tolte: chi le aveva resta senza squadra, con i colori che aveva. Il team degli altri giocatori in
// stanza è un testo che comincia per "s:", e lo conosce Squadre
const TEAM = [
  null,
  {
    n: 'Team Beep Beep',
    r: ['TEAM', 'BEEP BEEP'],
    m: 'Sfrecci e lasci solo fumo.',
    c: ['#0f5f55', '#fff0d2', '#ff7a1a'],
    mec: 'Peppe il Cinese',
    mb: 'Peppe',
    k: 'beepbeep',
  },
];

const TEAM_MIO = 9;

// il team con quel numero, o null
const squadraDi = te =>
  te === TEAM_MIO ? Squadre.mia() : TEAM[te] || Squadre.note.get(te) || null;
const okTeam = te => (squadraDi(te) ? te : 0);
const ilMioTeam = () => squadraDi(salvataggio.team);

const mecc = corto => {
  const t = ilMioTeam();
  return t?.mec ? esc(corto ? t.mb : t.mec) : corto ? 'meccanico' : 'Il meccanico';
};

const conMecc = (p, no) => {
  const t = ilMioTeam();
  return t?.mec ? p + ' ' + esc(t.mec) : no;
}; // chi lavora in officina

const _O = '#14110f';

// Stemma tondo col nastro, raggio R
function stemma(x, te, X, Y, R) {
  const T = squadraDi(te);
  const c = T.c;
  const k = R / 100;
  x.save();
  x.translate(X, Y);
  x.scale(k, k);

  for (const [r, col] of [
    [100, _O],
    [95, c[1]],
    [84, c[0]],
  ]) {
    x.fillStyle = col;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
  }

  x.save();
  x.beginPath();
  x.arc(0, 0, 84, 0, 7);
  x.clip();
  x.globalAlpha = 0.22;
  x.fillStyle = c[1];

  for (let i = 0; i < 9; i++) {
    x.beginPath();
    x.moveTo(0, -8);
    x.arc(0, -8, 130, i * 0.698, i * 0.698 + 0.3);
    x.fill();
  }

  x.restore();
  x.save();
  x.translate(0, -14);
  x.scale(0.93, 0.93);

  if (te === 1) {
    saetta(x, c);
  } else {
    Squadre.figura(x, T, 150);
  }

  x.restore();
  x.beginPath();
  x.moveTo(-94, 44);
  x.quadraticCurveTo(0, 66, 94, 44);
  x.lineTo(86, 82);
  x.quadraticCurveTo(0, 104, -86, 82);
  x.closePath();
  x.fillStyle = c[2];
  x.fill();
  x.strokeStyle = _O;
  x.lineWidth = 5;
  x.stroke();
  pathText(x, T.r.join(' ').trim(), 0, 76, 33, te === 1 ? '#fff' : inkOn(c[2]), {
    sx: 1.12,
    max: 142,
  });
  x.restore();
}

// stemmi già disegnati, per contenuto: cambiando nome, colori o logo se ne fa uno nuovo
const _st = new Map();

const stemmaURL = te => {
  const k = Squadre.chiave(te);

  if (!_st.has(k)) {
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    stemma(c.getContext('2d'), te, 96, 96, 94);
    _st.set(k, c.toDataURL());
    dimentica(_st);
  }

  return _st.get(k);
};

const stemmaImg = (te, px, alt = '') =>
  okTeam(te)
    ? `<img class="stemma" src="${stemmaURL(te)}" width="${px}" height="${px}" alt="${alt}">`
    : '';

// tiene i più recenti
function dimentica(mappa, quanti = 40, via) {
  while (mappa.size > quanti) {
    const [k, v] = mappa.entries().next().value;
    mappa.delete(k);
    via?.(v);
  }
}

// Toppa sulla schiena del pilota: materiali in comune, uno per team
const _tm = new Map();

const toppa = te => {
  const k = Squadre.chiave(te);

  if (!_tm.has(k)) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    stemma(c.getContext('2d'), te, 256, 256, 250);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    _tm.set(
      k,
      new THREE.MeshStandardMaterial({
        map: t,
        alphaTest: 0.5,
        roughness: 0.7,
        side: THREE.DoubleSide,
      }),
    );
    dimentica(_tm, 40, m => {
      m.map.dispose();
      m.dispose();
    });
  }

  return _tm.get(k);
};

// Cambio squadra: gli scooter con una livrea di team passano a quella nuova, gli altri tengono i
// loro colori
function entra(te) {
  salvataggio.team = okTeam(te);
  riponiScooter();

  for (const g of salvataggio.garage) {
    if (g.look.l && g.look.l !== LIVREA_OTTICA) {
      g.look.l = salvataggio.team;

      if (salvataggio.team) {
        g.look.c = [...ilMioTeam().c];
      }
    }
  }

  salvataggio.look = salvataggio.garage[salvataggio.sc].look;
  salva();
  garage.refresh();
}

Object.assign(UI, {
  team() {
    const t = okTeam(salvataggio.team);
    const T = squadraDi(t);
    const mio = Squadre.mia();
    const l = salvataggio.look;
    const zip = salvataggio.mount.m === 'zip';
    const v = t && l.c.join() === T.c.join() && (!zip || l.l === t);
    const carta = (i, x) =>
      `<button data-a="team" data-v="${i}" aria-pressed="${i === t}">${stemmaImg(i, 92)}` +
      `<span><b>${esc(x.n)}</b>${x.m ? `<small>${esc(x.m)}</small>` : ''}` +
      (x.mec ? `<small>Meccanico: <strong>${esc(x.mec)}</strong></small>` : '') +
      `${i === t ? '<em>La tua squadra</em>' : ''}</span></button>`;
    return (
      `<section class="panel">${intestazione('Team corsa')}<div class="scroller">` +
      `<p>Corri per una squadra: stemma sullo scooter e sulla tuta, nome del team nelle ` +
      `stanze online e il suo meccanico in officina. Le prestazioni non cambiano, e puoi ` +
      `cambiare squadra quando vuoi.</p>` +
      (t && !v
        ? `<div class="row">` +
          pulsante('tliv', zip ? 'Metti la livrea del team' : 'Metti i colori del team', 'main') +
          `</div><p class="fine">` +
          (zip ? 'La livrea completa cambia i colori' : 'I colori cambiano') +
          ` dello scooter in uso, ${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}. ` +
          `Lo stemma c’è già.</p>`
        : '') +
      `<div class="teams">${carta(1, TEAM[1])}${mio ? carta(TEAM_MIO, mio) : ''}</div>` +
      `<div class="row">` +
      pulsante('sqapri', mio ? 'Modifica il tuo team' : 'Crea il tuo team', mio ? '' : 'main') +
      (t ? pulsante('team', 'Corri senza squadra', '', '0') : '') +
      `</div>` +
      (mio
        ? ''
        : `<p class="fine">Scegli nome, colori e meccanico, e carica il tuo logo: va sulla livrea, ` +
          `sullo stemma e sulla tuta.</p>`) +
      `</div></section>`
    );
  },

  // Punti delle squadre nella stanza: li tiene il direttore di gara
  squadre() {
    const N = Net;
    const p = N.tp();
    // i team in stanza, per nome: chi usa lo stesso nome corre per la stessa squadra
    const presenti = new Map();

    for (const { look } of N.piloti) {
      const T = squadraDi(look.te);

      if (T && !presenti.has(T.k)) {
        presenti.set(T.k, { te: look.te, n: T.n });
      }
    }

    if (!N.collegamento || (presenti.size < 2 && !Object.keys(p).length)) {
      return '';
    }

    return (
      `<h3>Punti squadra</h3><ol class="squadre">` +
      [...new Set([...presenti.keys(), ...Object.keys(p)])]
        .sort((a, b) => (p[b] || 0) - (p[a] || 0))
        .map(k => {
          const T = presenti.get(k);
          const nome = T?.n || (k === TEAM[1].k ? TEAM[1].n : k.toUpperCase());
          return `<li>${T ? stemmaImg(T.te, 40) : ''}<span>${esc(nome)}</span><b>${p[k] || 0}</b></li>`;
        })
        .join('') +
      `</ol><p class="fine">Un punto per ogni sfida vinta contro chi non è della tua ` +
      `squadra. Si azzerano quando la stanza chiude. Con lo stesso nome del team si corre per la ` +
      `stessa squadra.</p>`
    );
  },
});

Object.assign(AZIONI, {
  team(v) {
    const t = okTeam(+v);
    const n = t !== okTeam(salvataggio.team);

    if (n) {
      entra(t);
    }

    UI.ridisegna();

    if (n) {
      UI.toast(
        t
          ? 'Benvenuto! ' + (ilMioTeam().mec ? 'In officina ti aspetta ' + ilMioTeam().mec : '')
          : 'Corri senza squadra',
      );
    }
  },

  tliv() {
    const t = okTeam(salvataggio.team);

    if (!t) {
      return;
    }

    salvataggio.look.c = [...ilMioTeam().c];
    salvataggio.look.l = salvataggio.mount.m === 'zip' ? t : 0;
    salva();
    garage.refresh();
    UI.ridisegna();
  },
});

Object.assign(Net, {
  // punti di ogni squadra, per nome (Squadre.nome). Li manda il direttore di gara
  tp() {
    const a = this.direttore?.raw.tp;
    // senza prototipo: un team può chiamarsi anche "constructor"
    return Object.assign(
      Object.create(null),
      Object.fromEntries(
        Object.entries(a && typeof a === 'object' && !Array.isArray(a) ? a : {})
          .filter(([k, n]) => k && k === Squadre.nome(k) && Number.isFinite(n) && n > 0)
          .slice(0, 12)
          .map(([k, n]) => [k, clamp(Math.round(n), 0, 999)]),
      ),
    );
  },

  punti(force) {
    const D = this.tabellone;

    if (!this.isHost || !this.collegamento || !D || this.segnato === D.rid) {
      return;
    }

    const L = this.sfide(force);

    if (!L.every(d => d.conclusa)) {
      return;
    }

    this.segnato = D.rid;
    const p = this.tp();
    let n = 0;

    for (const d of L) {
      const w = d.vincitore;

      const k = w && squadraDi(w.look.te)?.k;

      if (k && d.piloti.some(l => l !== w && squadraDi(l.look.te)?.k !== k)) {
        p[k] = (p[k] || 0) + 1;
        n++;
      }
    }

    if (n) {
      this.collegamento.presence({ tp: p }).catch(() => {});
    }
  },
});
