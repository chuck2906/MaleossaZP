// Officina: ispezione dello scooter con l'usura di ogni pezzo e il tagliando, componenti con il
// confronto fra quello montato e i ricambi, regolazioni, estetica.
const ZONE = {
  motore: 'Motore',
  turbo: 'Turbo',
  testa: 'Testa',
  carburazione: 'Carburazione',
  trasmissione: 'Trasmissione',
  assetto: 'Assetto',
  strumenti: 'Strumentazione',
  estetica: 'Estetica',
};

const ZONA = { carb: 'carburazione', ela: 'testa' };
const zonaDi = k => ZONA[k] || PARTS[k].tab; // dove li cerca chi gioca
// ogni strada ha le sue regolazioni, quindi i suoi cavalli: lo stesso numero che va in classifica
const CV_SU = {
  drag: 'CV sul Ponte',
  linea: 'CV sulla Linea',
  corleone: 'CV in Via Corleone',
  montagna: 'CV in Montagna',
  bellolampo: 'CV a Bellolampo',
  regione: 'CV in Viale Regione',
};

// Dove si lavora su ciò che porta la potenza a terra il banco mostra quanta ne arriva
const conResa = zona => zona === 'trasmissione';
const resaVista = c => virg(resaTrasmissione(c) * 100, 1) + '%';
// regolazioni sempre in vista, le altre sono "fini"
const BASE = new Set(['jet', 'mix', 'vc', 'sq', 'rol', 'zp', 'zs', 'bst', 'pf', 'pr']);
// pagine dell'officina che non sono un pezzo del catalogo
const SCHEDE_SPECIALI = {
  luci: 'Luci del cilindro',
  tcr: 'Motori Cristofolini',
  tagliando: 'Tagliando',
};
const PAGINE = {
  '': 'Ispezione',
  'componenti': 'Componenti',
  'regolazioni': 'Regolazioni',
  'estetica': 'Estetica',
};
const nomePz = k =>
  (is4(salvataggio.mount.m)
    ? ETICHETTE_4T[k]
    : conMarce(salvataggio.mount.m) && ETICHETTE_MARCE[k]) || PARTS[k].label;

// i pezzi di un motore completo. Chi ha già montato una frizione altrettanto forte tiene la sua
function pezziConfigurazione(x) {
  const { m, fri } = salvataggio.mount;
  const mia = part('fri', fri);
  const basta = x.mount.fri && perMod('fri', mia, m) && mia.cv >= part('fri', x.mount.fri).cv;
  return basta ? { ...x.mount, fri } : x.mount;
}

const costoConfigurazione = x =>
  Object.entries(pezziConfigurazione(x)).reduce(
    (s, [k, id]) => s + (posseduto(k, id) ? 0 : part(k, id).price),
    0,
  );

const virg = (v, d = 2) => v.toFixed(d).replace('.', ',');
const percento = v => Math.round(v * 100) + '%';
const maiuscola = t => t.replace(/^./, c => c.toUpperCase());

// condizione di un pezzo: colore e parole
const tono = v => (v >= SOGLIA_TAGLIANDO ? 'ok' : v >= 0.45 ? 'medio' : 'male');
const giudizio = v =>
  v >= 0.9
    ? 'ottimo stato'
    : v >= SOGLIA_TAGLIANDO
      ? 'buono stato'
      : v >= 0.45
        ? 'usurato'
        : v >= SOGLIA_GUASTO
          ? 'da ripristinare'
          : 'a rischio di rottura';
const giudizioGenerale = v =>
  v >= 0.9 ? 'ottimo' : v >= 0.75 ? 'buono' : v >= 0.5 ? 'discreto' : 'da ripristinare';

// scooter di profilo, per il confronto
const SAGOMA =
  '<circle cx="13" cy="35" r="9"/><circle cx="60" cy="35" r="9"/>' +
  '<path d="M2 15 L26 14 L31 19 L30 28 L43 28 L47 8 L45 3 L51 2 L53 8 L64 24 L56 26 L49 34 L22 34 L15 24 L4 22 Z"/>' +
  '<g class="mozzi"><circle cx="13" cy="35" r="3.5"/><circle cx="60" cy="35" r="3.5"/></g>';

// Quanto rende un montaggio con le regolazioni del meccanico, sulla strada e sulla distanza scelte.
// Dove le curve fanno frenare conta il tratto più lungo a gas pieno dello scooter di oggi, uguale
// per tutti i ricambi messi a confronto
const Stima = {
  mem: new Map(),

  tratto: D => trattoPieno(salvataggio.mount, D),

  dist(D) {
    return this.tratto(D).m;
  },

  // la distanza, con il motivo quando non è tutta la gara
  descrivi(D) {
    const d = this.dist(D);
    return d < distPer(D, UI.scelteGara.distanza)
      ? `${d} m a gas pieno, il tratto più lungo senza frenare`
      : `${d} m`;
  },

  chiave(m, D) {
    const { da, m: metri } = this.tratto(D);
    return [D.id, distPer(D, UI.scelteGara.distanza), da, metri, JSON.stringify(m)].join('|');
  },

  // false se lo scooter non ce la fa: tempi da passeggio, o fermo per strada
  arriva: (t, d) => t < Math.max(120, d / 5),

  di(m, D = percorsoDi(UI.stradaRegolazioni)) {
    const k = this.chiave(m, D);
    let r = this.mem.get(k);

    if (r) {
      return r;
    }

    const tratto = this.tratto(D);
    // le regolazioni non dipendono dall'usura
    const { us, ...nuovo } = m;
    const a = autoSetup(nuovo, D, tratto);
    const c = calc(m, a, D);
    const { t, v } = tempo(c, tratto.m, 0, tratto.gr);
    r = {
      a,
      c,
      t,
      v,
      va: this.arriva(t, tratto.m),
      P: c.P,
      T: c.heat,
      r: rischi(c, D).filter(x => x.startsWith('<b>')).length,
    };

    if (this.mem.size > 900) {
      this.mem.clear();
    }

    this.mem.set(k, r);
    return r;
  },

  // Stima svelta per scremare: tre rapporti vicini a quello che ci si aspetta da potenza e giri
  // nuovi
  svelta(m, D, o) {
    const c = calc(m, baseSetup(m, D), D);
    const q = pista(D, this.tratto(D));
    const L = coppie(m.m);
    const r0 = (o.c.fin * (c.shift / o.c.shift)) / Math.cbrt(c.P / o.c.P);
    const lm = Math.min(c.lim, c.max + 300);
    const cu = c.curve;
    const C = { ...c, curve: r => cu(r) * (r > lm ? Math.max(0, 1 - (r - lm) / 250) : 1) };
    let b = 1e9;

    for (const f of [0.88, 1, 1.13]) {
      const r = L.reduce((x, y) => (Math.abs(y.r - r0 * f) < Math.abs(x.r - r0 * f) ? y : x)).r;
      b = Math.min(b, tempo({ ...C, lo: c.vlo * r, hi: c.vhi * r }, ...q, 1 / 30).t);
    }

    return b;
  },

  // Il montaggio che si otterrebbe con quel pezzo, senza toccare quello vero
  con(k, i) {
    const m = { ...salvataggio.mount, [k]: i.id };
    delete m.rotto;
    let cil = part('cil', m.cil);

    if (k === 'car' && UI.cilindroInAttesa) {
      cil = part('cil', UI.cilindroInAttesa);
      m.cil = cil.id;
      m.lu = { ...LU0, ...salvataggio.luci[cil.id] };
    }

    if (k === 'cil') {
      cil = i;
      m.lu = { ...LU0, ...salvataggio.luci[i.id] };

      if (conMarce(m.m)) {
        completaMarce(m, i);
      } else if (!is4(m.m) && !adatto('car', part('car', m.car), i)) {
        m.car =
          carterPer(i) || i.car || PARTS.car.items.find(c => adatto('car', c, i))?.id || m.car;
      }
    }

    if ((k === 'cil' || k === 'car') && !is4(m.m) && !adatto('lam', part('lam', m.lam), cil)) {
      m.lam = isRun(m.m) ? 'rorig' : m.lam === 'k4' ? 'k12' : m.lam === 'k12' ? 'k4' : 'orig';
    }

    return Usura.monta(m);
  },

  ora() {
    const m = { ...salvataggio.mount };
    delete m.rotto;
    return Usura.monta(m);
  },

  // Calcola a pezzetti, così il menu resta fluido: fra uno e l'altro lascia libero il browser
  // almeno per lo stesso tempo, anche sui telefoni lenti. Una nuova coda annulla la precedente
  coda(L, ogni, fine) {
    const n = (this.n = (this.n || 0) + 1);
    let j = 0;

    const f = () => {
      if (n !== this.n || gara || UI.pagina !== 'officina') {
        return;
      }

      const t0 = performance.now();

      while (j < L.length && performance.now() - t0 < 24) {
        ogni(L[j]);
        j++;
      }

      if (j < L.length) {
        setTimeout(f, Math.max(4, performance.now() - t0));
      } else {
        fine?.();
      }
    };

    setTimeout(f, 30);
  },
};

Object.assign(UI, {
  // pagina dell'officina: '' ispezione, poi 'componenti', 'regolazioni', 'estetica'
  zonaAperta: '',
  // gruppo di regolazioni in vista
  reparto: 'trasmissione',
  pezzoAperto: null,
  // ricambio messo a confronto con quello montato, e ricambio di cui si legge la scheda tecnica
  scelto: null,
  schedaTecnica: null,
  cilindroInAttesa: null,
  // ispezione: componente toccato, e interventi esclusi dal tagliando
  puntoAperto: null,
  escluse: new Set(),

  zone() {
    return Object.keys(ZONE).filter(k => k !== 'turbo' || is4(salvataggio.mount.m));
  },

  pezzi(z) {
    return Object.keys(PARTS).filter(k => zonaDi(k) === z && nelCat(PARTS[k], salvataggio.mount.m));
  },

  // gruppi con almeno una regolazione
  reparti() {
    return this.zone().filter(z =>
      Object.keys(ADJ).some(k => {
        const d = adjD(k);
        return d.tab === z && !d.no;
      }),
    );
  },

  vaCon(k, i) {
    return (
      adatto(k, i, part('cil', (k === 'car' && this.cilindroInAttesa) || salvataggio.mount.cil)) &&
      !compreso(part('cil', salvataggio.mount.cil), k)
    );
  },

  officina() {
    const m = salvataggio.mount;
    let k = this.pezzoAperto;

    if (!Object.hasOwn(PAGINE, this.zonaAperta)) {
      this.zonaAperta = '';
    }

    if (k && !SCHEDE_SPECIALI[k] && !(Object.hasOwn(PARTS, k) && nelCat(PARTS[k], m.m))) {
      k = this.pezzoAperto = null;
    }

    if (!this.reparti().includes(this.reparto)) {
      this.reparto = this.reparti()[0];
    }

    const t = this.stradaRegolazioni || (this.stradaRegolazioni = prossimaStrada());
    const D = percorsoDi(t);
    const z = this.zonaAperta;

    if (!z && !k) {
      return this.ispezione();
    }

    const A = advice(Usura.monta(m), regolazioniDi(t), D);
    const c = A.c;
    const tecnica = k && this.schedaTecnica && !SCHEDE_SPECIALI[k];
    const banco = k ? k === 'luci' : z !== 'estetica';
    const zona = this.zonaBanco();

    return (
      `<section class="panel wide off">` +
      this.testata(
        k
          ? (k === 'tcr' && conMarce(m.m) && 'Motori completi') || SCHEDE_SPECIALI[k] || nomePz(k)
          : PAGINE[z],
        k ? 'su' : '',
      ) +
      (k ? '' : this.schede()) +
      (banco
        ? `<div class="bench${this.graf ? ' graf' : ''}">` +
          `<canvas id="dyno" height="150"></canvas><div class="nums"><div><b id="n-p">` +
          `${virg(picco(c), 1)}</b>${CV_SU[D.id] || 'CV alla ruota'}</div>` +
          `<div><b id="n-a">` +
          `${this.scatto(c)}</b>s sui ${Stima.dist(D)} m</div><div><b id="n-v">` +
          `${Math.round(perf(c).vmax)}</b>km/h max</div>` +
          (conResa(zona)
            ? `<div><b id="n-r">${resaVista(c)}</b>resa a terra</div>`
            : `<div><b id="n-t">${Math.round(c.heat)}</b>°C a regime</div>`) +
          `</div></div>`
        : '') +
      `<div class="scroller">` +
      this.guastoOfficina() +
      (k === 'luci'
        ? this.luci()
        : k === 'tcr'
          ? this.configurazioni()
          : k === 'tagliando'
            ? this.tagliando()
            : tecnica
              ? this.tecnica(k)
              : k
                ? this.scheda(k)
                : z === 'estetica'
                  ? this.estetica()
                  : z === 'regolazioni'
                    ? this.regolazioni(A)
                    : this.componenti()) +
      `</div>` +
      (k === 'luci'
        ? this.piede(
            pulsante('lucigara', 'Lavora per la gara') + pulsante('luciserie', 'Luci di serie'),
          )
        : k === 'tagliando'
          ? this.piedeTagliando()
          : tecnica
            ? this.piedeTecnica(k)
            : banco
              ? this.piede(
                  pulsante('autoset', 'Messa a punto') + pulsante('bench', 'Prova al banco'),
                )
              : '') +
      `</section>`
    );
  },

  // gruppo di regolazioni aperto: decide se il banco mostra la resa della trasmissione
  zonaBanco() {
    return !this.pezzoAperto && this.zonaAperta === 'regolazioni' ? this.reparto : 'motore';
  },

  testata(titolo, indietro) {
    return (
      `<header>${pulsante(indietro || 'go', 'Indietro', 'back', indietro ? '' : 'home')}` +
      `<h1>${titolo}</h1><span class="cash">${euro(salvataggio.money)}</span></header>`
    );
  },

  schede() {
    return (
      `<nav class="tabs" aria-label="Pagine dell’officina">` +
      Object.entries(PAGINE)
        .map(
          ([v, n]) =>
            `<button data-a="tab" data-v="${v}" aria-pressed="${v === this.zonaAperta}">${n}</button>`,
        )
        .join('') +
      `</nav>`
    );
  },

  piede(altri) {
    return `<div class="row foot">${altri}${pulsante('testrun', 'Prova su strada', 'main')}</div>`;
  },

  guastoOfficina() {
    return salvataggio.mount.rotto
      ? this.avaria() + `<div class="row">${pulsante('ripara', 'Ripara', 'main')}</div>`
      : '';
  },

  scegliStrada() {
    return (
      `<div class="tr"><label for="trs">Regolato per</label><select id="trs" data-i="trs">` +
      RETTI.map(
        x =>
          `<option value="${x.id}"${x.id === this.stradaRegolazioni ? ' selected' : ''}>` +
          `${x.name}, ${x.temp} °C</option>`,
      ).join('') +
      `</select></div>`
    );
  },

  // --- Ispezione: lo scooter con i punti da toccare, lo stato del componente scelto, il tagliando
  punti() {
    const m = salvataggio.mount;
    const P = PUNTI[is4(m.m) ? 't4' : conMarce(m.m) ? 'marce' : 'z'];
    return Usura.tipi(m)
      .filter(k => P[k])
      .map(k => ({ k, lato: P[k][0], x: P[k][1], y: P[k][2], v: Usura.di(m, k) }));
  },

  // Etichette sotto lo scooter nell'ordine in cui le linee verso i componenti non si incrociano
  // e sono più corte
  etichette(punti, lato, wb) {
    const n = punti.length;
    const P = punti.map(p => {
      const x = (p.x === 1 ? wb : p.x) - wb / 2;
      return { p, x: lato === 'sx' ? -x : x, y: p.y };
    });
    const sotto = i => ((i + 0.5) / n - 0.5) * 2.4;
    // la linea parte da (a, -0.2) e arriva al componente b
    const oltre = (a, b, c) => (c.x - a) * (b.y + 0.2) - (b.x - a) * (c.y + 0.2);
    let migliore = null;
    let costo = Infinity;

    const prova = (fatti, resto, k) => {
      if (k >= costo) {
        return;
      }

      if (!resto.length) {
        costo = k;
        migliore = fatti;
        return;
      }

      const i = fatti.length;

      for (const b of resto) {
        let c = k + Math.abs(b.x - sotto(i));
        fatti.forEach((a, j) => {
          const alto = a.y < b.y ? oltre(sotto(i), b, a) < 0 : oltre(sotto(j), a, b) > 0;
          c += alto ? 0 : 100;
        });
        prova(
          [...fatti, b],
          resto.filter(q => q !== b),
          c,
        );
      }
    };

    prova([], P, 0);
    return migliore.map(q => q.p);
  },

  ispezione() {
    const m = salvataggio.mount;
    const punti = this.punti();

    if (!punti.some(p => p.k === this.puntoAperto)) {
      this.puntoAperto = punti.slice().sort((a, b) => a.v - b.v)[0].k;
    }

    const p = punti.find(p => p.k === this.puntoAperto);
    const generale = Usura.generale(m);
    const wb = garage ? garage.sc.wb : 1.2;

    const vista = this.etichette(
      punti.filter(x => x.lato === p.lato),
      p.lato,
      wb,
    );

    if (garage) {
      garage.lato = p.lato;
    }

    return (
      `<section class="panel wide off isp">${this.testata('Officina')}${this.schede()}` +
      `<div class="stato"><strong>${percento(generale)}</strong><div>` +
      `<b>Stato generale: ${m.rotto ? 'guasto' : giudizioGenerale(generale)}</b>` +
      `<span>${this.perdita()}</span></div></div>` +
      `<div class="finestra">` +
      `<svg class="fili" aria-hidden="true">${vista.map(x => `<line class="${x.k === p.k ? 'su' : ''}"/>`).join('')}</svg>` +
      vista
        .map(
          x =>
            `<i class="perno ${tono(x.v)}${x.k === p.k ? ' su' : ''}" ` +
            `data-x="${x.x === 1 ? wb : x.x}" data-y="${x.y}"></i>`,
        )
        .join('') +
      `<div class="etichette">` +
      vista
        .map(
          x =>
            `<button class="${tono(x.v)}" data-a="punto" data-v="${x.k}" ` +
            `aria-pressed="${x.k === p.k}"><span>${x.k === 'alb' ? 'Albero' : USURA[x.k].n}</span>` +
            `<b>${percento(x.v)}</b></button>`,
        )
        .join('') +
      `</div>` +
      `<div class="lati">` +
      [
        ['dx', (part('cil', m.cil).n || 1) > 1 && !is4(m.m) ? 'Lato destro' : 'Lato scarico'],
        ['sx', 'Lato trasmissione'],
      ]
        .map(
          ([l, n]) =>
            `<button data-a="lato" data-v="${l}" aria-pressed="${l === p.lato}">${n}` +
            `${punti.some(x => x.lato === l && x.v < SOGLIA_TAGLIANDO) ? '<i aria-label=", interventi consigliati"></i>' : ''}</button>`,
        )
        .join('') +
      `</div></div><div class="scroller">${this.guastoOfficina()}${this.componente(p.k)}</div>` +
      `${this.piedeIspezione()}</section>`
    );
  },

  // quanto tempo costa l'usura rispetto allo stesso scooter tutto nuovo
  perdita() {
    const m = { ...salvataggio.mount };
    delete m.rotto;
    const D = percorsoDi(this.stradaRegolazioni);
    const dt = Stima.di(Stima.ora()).t - Stima.di(m).t;
    return dt >= 0.01
      ? `L’usura costa ${virg(dt)} s sui ${Stima.dist(D)} m`
      : 'Nessuna perdita dovuta all’usura';
  },

  barra: (v, tacca) =>
    `<div class="barra"><i class="${tono(v)}" style="width:${percento(v)}"></i>` +
    `${tacca ? `<b style="left:${tacca * 100}%"></b>` : ''}</div>`,

  componente(k) {
    const m = salvataggio.mount;
    const v = Usura.di(m, k);
    const nuovo = Usura.prezzo(m, k);
    const catalogo = Usura.colVariatore(m, k) ? 'var' : k;
    return (
      `<div class="testa"><h2>${USURA[k].n}</h2><b>${percento(v)}, ${giudizio(v)}</b></div>` +
      this.barra(v) +
      `<p><b>${Usura.nome(m, k)}</b><br>${this.dettaglioUsura(k, v)}</p>` +
      `<div class="row">` +
      (k === 'cil' && v < LUCIDATO
        ? pulsante('lucida', `Lucidatura ${euro(Usura.lucidatura(m))}`, 'org')
        : '') +
      (v < 0.995
        ? pulsante('rinnova', `Sostituisci ${euro(nuovo)}`, k === 'cil' ? '' : 'org', k)
        : '') +
      pulsante('pz', 'Vedi alternative', 'main', catalogo) +
      `</div>`
    );
  },

  dettaglioUsura(k, v) {
    const m = salvataggio.mount;

    if (v >= 0.995) {
      return 'Componente nuovo, nessun intervento necessario.';
    }

    const us = Usura.monta(m).us || {};
    const senza = { ...m, us: { ...us } };
    delete senza.us[k];
    delete senza.rotto;
    const o = Stima.di(Stima.ora());
    const n = Stima.di(senza);
    const perso = [];

    const cv = picco(n.c) - picco(o.c);
    // cinghia, rulli e frizione consumati non tolgono cavalli: ne arrivano meno a terra
    const resa = (resaTrasmissione(n.c) - resaTrasmissione(o.c)) * 100;

    if (cv >= 0.05) {
      perso.push(virg(cv, 1) + ' CV');
    }

    if ((USURA[k].resa || USURA[k].presa) && resa >= 0.05) {
      perso.push(`${virg(resa, 1)}% di resa`);
    }

    if (o.va && o.t - n.t >= 0.01) {
      perso.push(virg(o.t - n.t) + ' s');
    }

    const pesa = perso.length
      ? `L’usura costa ${perso.join(' e ')}. `
      : k === 'gom' || k === 'amm'
        ? 'Tenuta leggermente ridotta. '
        : '';
    const cede =
      v < SOGLIA_GUASTO
        ? 'Può cedere in gara: intervento urgente.'
        : v < SOGLIA_TAGLIANDO
          ? k === 'cil'
            ? 'Lucidatura consigliata: ripristino al 90%.'
            : 'Sostituzione consigliata.'
          : 'Nessun intervento necessario.';
    return pesa + cede;
  },

  piedeIspezione() {
    const L = Usura.tagliando(salvataggio.mount);

    if (!L.length) {
      return (
        `<div class="taglia"><p>Nessun intervento in scadenza.</p>` +
        `${pulsante('testrun', 'Prova su strada', 'main')}</div>`
      );
    }

    const costo = L.reduce((s, x) => s + x.costo, 0);
    const manca = costo - salvataggio.money;
    return (
      `<div class="taglia">` +
      (manca > 0
        ? pulsante('pz', `Tagliando ${euro(costo)}, scegli gli interventi`, 'main', 'tagliando') +
          `<p>Ti mancano ${euro(manca)}: puoi eseguirne solo una parte.</p>`
        : pulsante('tagliando', `Esegui il tagliando, ${euro(costo)}`, 'main') +
          `<p>${maiuscola(L.map(x => `${x.k === 'cil' ? 'lucidatura' : USURA[x.k].n.toLowerCase()} ${euro(x.costo)}`).join(', '))}. ` +
          `<button class="link" data-a="pz" data-v="tagliando">Scegli gli interventi</button></p>`) +
      `</div>`
    );
  },

  // --- Tagliando con gli interventi da scegliere uno per uno
  vociTagliando() {
    return Usura.tagliando(salvataggio.mount).filter(x => !this.escluse.has(x.k));
  },

  tagliando() {
    const L = Usura.tagliando(salvataggio.mount);
    return (
      `<p class="fine">Interventi in ordine di urgenza. Seleziona quelli da eseguire.</p>` +
      `<div class="voci">` +
      L.map(
        x =>
          `<button data-a="voce" data-v="${x.k}" role="checkbox" ` +
          `aria-checked="${!this.escluse.has(x.k)}"><i></i><span><b>${USURA[x.k].n}, ` +
          `${percento(x.v)}</b><small>${x.k === 'cil' ? 'Lucidatura, ripristino al 90%' : x.v < SOGLIA_GUASTO ? 'Sostituzione urgente' : 'Sostituzione'}</small></span>` +
          `<b>${euro(x.costo)}</b></button>`,
      ).join('') +
      `</div>` +
      (L.length ? '' : '<p>Nessun intervento in scadenza.</p>')
    );
  },

  piedeTagliando() {
    const L = this.vociTagliando();
    const costo = L.reduce((s, x) => s + x.costo, 0);
    const manca = costo - salvataggio.money;
    return (
      `<div class="taglia"><p>` +
      (manca > 0
        ? `Ti mancano ${euro(manca)}: escludi qualche intervento.`
        : `Saldo dopo il tagliando: ${euro(salvataggio.money - costo)}`) +
      `</p>` +
      (L.length
        ? pulsante('tagliando', `Esegui il tagliando, ${euro(costo)}`, manca > 0 ? 'no' : 'main')
        : '<button disabled>Nessun intervento selezionato</button>') +
      `</div>`
    );
  },

  // --- Componenti: interventi consigliati e tutti i pezzi montati, per zona
  componenti() {
    const m = salvataggio.mount;
    const voce = (azione, k, nome, sotto, stato = '') =>
      `<li>${pulsante(azione, `<span>${nome}<small>${sotto}</small></span>${stato}`, '', k)}</li>`;
    return (
      `<p class="fine">Scooter in lavorazione: <b>${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}</b></p>` +
      `${this.scegliStrada()}<h3>Miglioramenti consigliati</h3>` +
      `<div id="cons" aria-live="polite">` +
      (this.htmlCons && this.kCons === this.chCons()
        ? this.htmlCons
        : '<p class="attesa">Analisi dello scooter in corso… <span id="perc"></span></p>') +
      `</div>` +
      this.zone()
        .filter(z => z !== 'estetica' && this.pezzi(z).length)
        .map(
          z =>
            `<h3>${ZONE[z]}</h3><ul class="comp">` +
            this.pezzi(z)
              .map(k => {
                const v = Usura.tipi(m).includes(k) ? Usura.di(m, k) : null;
                return voce(
                  'pz',
                  k,
                  nomePz(k),
                  pezzo(m, k).name,
                  v == null ? '' : `<em class="${tono(v)}">${percento(v)}</em>`,
                );
              })
              .join('') +
            (z === 'testa' && !is4(m.m)
              ? voce(
                  'pz',
                  'luci',
                  'Luci del cilindro',
                  Object.values(m.lu || {}).some(v => v > 0) ? 'Lavorate' : 'Di serie',
                )
              : '') +
            (z === 'motore' && famiglia(m.m) === 'z' && m.m !== 'phantom'
              ? voce(
                  'pz',
                  'tcr',
                  'Motori Cristofolini',
                  'Configurazioni complete, dal 70 al bicilindrico',
                )
              : '') +
            (z === 'motore' && conMarce(m.m) && this.completi().length
              ? voce('pz', 'tcr', 'Motori completi', 'Cilindro e tutto quello che gli serve')
              : '') +
            `</ul>`,
        )
        .join('')
    );
  },

  // --- Regolazioni, un gruppo per volta
  regolazioni(A) {
    const a = regolazioniDi(this.stradaRegolazioni);
    const z = this.reparto;

    const adj = Object.keys(ADJ)
      .map(k => [k, adjD(k)])
      .filter(([, d]) => d.tab === z && !d.no);

    const R = L => L.map(([k, d]) => this.regolo(k, d, a[k])).join('');
    const b = adj.filter(([k]) => BASE.has(k));
    const f = adj.filter(([k]) => !BASE.has(k));
    return (
      scelte(
        'reparto',
        this.reparti().map(x => [x, ZONE[x]]),
        z,
      ) +
      this.scegliStrada() +
      (z === 'carburazione'
        ? `<div class="plug"><svg viewBox="0 0 60 90" aria-hidden="true">` +
          `<path d="M20 0h20v26H20z" fill="#f3f1ea"/>` +
          `<path d="M12 26h36v16H12z" fill="#a9adb1"/>` +
          `<path d="M18 42h24v26H18z" fill="#c9cdd0"/>` +
          `<path d="M25 68h10v9H25z" id="plugc" fill="${A.plug[2]}"/>` +
          `<path d="M42 68v14H28v-3h10V68z" fill="#8b8f93"/></svg><div><b id="plugt">` +
          `${A.plug[0]}</b><span id="plugd">${A.plug[1]}</span></div></div>`
        : '') +
      R(b) +
      (f.length
        ? `<details data-d="fine"${this.fine ? ' open' : ''}>` +
          `<summary>Regolazioni fini (${f.length})</summary>${R(f)}</details>`
        : '') +
      (z === 'carburazione'
        ? ''
        : `<details data-d="num"${this.num ? ' open' : ''}>` +
          `<summary>Dati tecnici</summary><div class="nums dati" id="dati">` +
          `${this.dati()}</div></details>`) +
      (z === 'assetto' ? this.pilota() : '') +
      `<div class="tips"><h3>Indicazioni ${conMecc('di', 'del meccanico')}</h3><ul id="tips">` +
      `${this.righe(A.tips)}</ul></div>`
    );
  },

  completi: () =>
    CONFIGURAZIONI.filter(x => perMod('cil', part('cil', x.mount.cil), salvataggio.mount.m)),

  // Le configurazioni complete, da comprare e montare in un colpo solo: quelle di Cristofolini, o
  // tutti i motori degli scooter a marce
  configurazioni() {
    const m = salvataggio.mount;
    const marce = conMarce(m.m);
    return (
      `<p class="fine">Cilindro, carter, albero, espansione, carburatore` +
      (marce ? `, accensione, frizione e cambio` : ` e variatore`) +
      ` montati ` +
      `insieme e regolati ${conMecc('da', 'dal meccanico')}. Paghi solo i pezzi che non hai.</p>` +
      `<ul class="parts">` +
      this.completi()
        .map(x => {
          const costo = costoConfigurazione(x);
          const pezzi = pezziConfigurazione(x);
          const su = Object.entries(pezzi).every(([k, id]) => m[k] === id);
          const c = Stima.di(Usura.monta({ ...m, ...pezzi, rotto: undefined, lu: { ...LU0 } }));
          return (
            `<li class="${su ? 'on' : ''}"><span>${marce ? '' : '<i class="tcr">TCR</i>'}${x.n}<small>${x.d}</small>` +
            `<small class="eff">${virg(picco(c.c), 1)} CV, ${virg(c.t)} s sui ` +
            `${Stima.dist(percorsoDi(this.stradaRegolazioni))} m</small>` +
            (salvataggio.money < costo
              ? `<small class="manca">Ti mancano ${euro(costo - salvataggio.money)}</small>`
              : '') +
            `</span><b class="pz">${costo ? euro(costo) : 'È tuo'}</b>` +
            (su
              ? '<em>Montato</em>'
              : pulsante(
                  'conf',
                  costo ? 'Compra' : 'Monta',
                  !costo ? '' : salvataggio.money < costo ? 'no' : 'buy',
                  x.id,
                )) +
            `</li>`
          );
        })
        .join('') +
      `</ul><p class="fine">` +
      (marce
        ? `Dove non abbiamo trovato una fonte trovi scritto “stimato”.`
        : `Misure, fasature e prezzi dei kit KC sono quelli di listino. Dove Cristofolini non li ` +
          `ha pubblicati trovi scritto “stimato”.`) +
      `</p>`
    );
  },

  righe(T) {
    return T.map(x => `<li>${x}</li>`).join('') || '<li>Tutto a posto.</li>';
  },

  regolo(k, d, v) {
    return (
      `<div class="adj"><label for="a-${k}">${d.label}<output id="o-${k}">` +
      `${this.testoRegolazione(k, v)}</output></label><div>` +
      `<button data-a="nud" data-v="${k},-1" aria-label="${d.label}, meno">−</button>` +
      `<input type="range" id="a-${k}" data-i="adj" data-k="${k}" min="${d.min}" ` +
      `max="${d.max}" step="${d.step}" value="${v}">` +
      `<button data-a="nud" data-v="${k},1" aria-label="${d.label}, più">+</button></div>` +
      `<small><b class="giusto" id="g-${k}"></b>` +
      // il consiglio generico darebbe una misura sbagliata per questi cilindri
      (['sq', 'adv'].includes(k) && taratura(part('cil', salvataggio.mount.cil))
        ? 'Guarda come cambiano i cavalli.'
        : d.tip) +
      `</small></div>`
    );
  },

  // Accanto a ogni regolazione, il valore che userebbe il meccanico
  segna() {
    if (!app.querySelector('.giusto')) {
      return;
    }

    const a = regolazioniDi(this.stradaRegolazioni);
    const b = Stima.di(Stima.ora()).a;
    const m = salvataggio.mount.m;
    const r = Math.abs(totale(a.zp, a.zs, m) / totale(b.zp, b.zs, m) - 1) < 0.04;
    const T = taratura(part('cil', salvataggio.mount.cil));

    for (const e of app.querySelectorAll('.giusto')) {
      const k = e.id.slice(2);

      if (T && SEGRETE.includes(k)) {
        e.classList.remove('no');
        e.textContent = 'Da trovare provando. ';
        continue;
      }

      const d = adjD(k);
      const z = k === 'zp' || k === 'zs';
      const ok = z ? r : Math.abs(a[k] - b[k]) <= d.step * 1.01;
      e.classList.toggle('no', !ok);
      e.textContent = ok
        ? 'Va bene così. '
        : 'Consigliato: ' + this.testoRegolazione(k, b[k]) + '. ';
    }
  },

  // --- Un componente: quello montato, il confronto con un ricambio, e tutte le alternative
  scheda(k) {
    const d = PARTS[k];
    const m = salvataggio.mount;
    const cil = part('cil', m.cil);
    const lungo = compreso(cil, k);
    const fl = this.uso || 'tutto';
    const L = d.items.filter(i => perMod(k, i, m.m)).sort((x, y) => x.price - y.price);
    const due = L.some(i => i.price && i.st) && L.some(i => i.price && !i.st);
    const su = L.filter(i => m[k] === i.id && !lungo);
    const si = L.filter(i => !su.includes(i) && this.vaCon(k, i));
    const perUso = si.filter(
      i => posseduto(k, i.id) || !due || fl === 'tutto' || !i.price || !!i.st === (fl === 'strada'),
    );
    // scooter a marce: anche per marca, se fra i pezzi che vanno bene ce n'è più di una
    const marche =
      conMarce(m.m) && si.length > 3
        ? [...new Set(si.map(marcaDi))].filter(Boolean).sort((a, b) => a.localeCompare(b))
        : [];
    const marca = marche.length > 1 && marche.includes(this.marca) ? this.marca : '';
    const alternative = perUso.filter(i => !marca || marcaDi(i) === marca);
    const no = L.filter(i => !su.includes(i) && !si.includes(i));
    this.alternative = alternative.map(i => i.id);

    if (!this.alternative.includes(this.scelto)) {
      this.scelto = this.alternative[0] || null;
      this.sceltaMia = 0;
    }

    const alb =
      k === 'alb'
        ? PARTS.cil.items.filter(
            c => c.alb && c !== cil && perMod('cil', c, m.m) && (!c.x || salvataggio[c.x]),
          )
        : [];

    return (
      (k === 'car' && this.cilindroInAttesa
        ? `<p class="fine">Scegli il carter per il <b>${part('cil', this.cilindroInAttesa).name}</b>: ` +
          `i due componenti vengono montati insieme.</p>`
        : '') +
      this.montato(k, lungo) +
      (this.scelto ? `<div id="conf">${this.confronto(k)}</div>` : '') +
      (due && !lungo
        ? `<h3>Alternative</h3>` +
          scelte(
            'uso',
            [
              ['tutto', 'Tutte'],
              ['strada', 'Da strada'],
              ['pista', 'Da pista'],
            ],
            fl,
          )
        : alternative.length
          ? '<h3>Alternative</h3>'
          : '') +
      (marche.length > 1 && !lungo
        ? scelte('marca', [['', 'Tutte le marche'], ...marche.map(x => [x, x])], marca)
        : '') +
      (alternative.length
        ? `<ul class="scelte">` +
          alternative
            .map(
              i =>
                `<li><button data-a="scegli" data-v="${i.id}" aria-pressed="${i.id === this.scelto}">` +
                `<span>${i.name}<small data-e="${i.id}">Calcolo in corso…</small></span>` +
                `<b>${posseduto(k, i.id) ? (i.price ? 'Tuo' : 'Di serie') : euro(costoTotale(k, i))}</b></button></li>`,
            )
            .join('') +
          `</ul>`
        : lungo
          ? ''
          : '<p>Nessun’altra alternativa con questo filtro.</p>') +
      (no.length || alb.length
        ? `<details data-d="non"${this.non ? ' open' : ''}>` +
          `<summary>Non compatibili con questo motore (${no.length + alb.length})</summary>` +
          `<ul class="parts">` +
          no
            .map(
              i =>
                `<li><span>${i.name}${i.note ? `<small>${i.note}</small>` : ''}</span>` +
                `<b class="pz">${posseduto(k, i.id) && i.price ? 'Tuo' : prezzo(i.price)}</b>` +
                // un ricambio per un altro motore si può comprare lo stesso
                (posseduto(k, i.id) || lungo
                  ? ''
                  : pulsante(
                      'buy',
                      'Compra',
                      salvataggio.money < i.price ? 'no' : 'buy',
                      k + ',' + i.id,
                    )) +
                `</li>`,
            )
            .join('') +
          alb
            .map(
              c =>
                `<li><span>${c.alb.name}<small>${c.alb.note}</small></span>` +
                `<small>Compreso nel cilindro da ${c.cc} cc</small></li>`,
            )
            .join('') +
          `</ul></details>`
        : '') +
      (k === 'cro'
        ? ''
        : `<p class="fine">Tempi previsti a ${percorsoDi(this.stradaRegolazioni).breve}, sui ` +
          `${Stima.descrivi(percorsoDi(this.stradaRegolazioni))}, con le regolazioni rifatte ` +
          `${conMecc('da', 'dal meccanico')} per ogni componente.</p>`)
    );
  },

  // il pezzo montato con la sua condizione. Il variatore ha cinghia e rulli suoi
  montato(k, lungo) {
    const m = salvataggio.mount;
    const consumabili =
      k === 'var' && !is4(m.m) && !conMarce(m.m)
        ? ['cin', 'rul']
        : USURA[k] && Usura.tipi(m).includes(k)
          ? [k]
          : [];
    return (
      `<div class="mont"><div class="capo"><span><small>Componente montato</small>` +
      `<b>${lungo ? lungo.name : part(k, m[k]).name}</b></span>` +
      (lungo ? '' : pulsante('tecnica', 'Scheda tecnica', '', part(k, m[k]).id)) +
      `</div>` +
      (k === 'cro' && m.cro === 'mc6' ? this.retroilluminazione() : '') +
      (lungo ? `<p>Fa parte del motore ${part('cil', m.cil).name}. ${lungo.note || ''}</p>` : '') +
      consumabili
        .map(c => {
          const v = Usura.di(m, c);
          const lucida = c === 'cil' && v < LUCIDATO;
          const nuovo =
            v < 0.995 ? pulsante('rinnova', `Sostituisci, ${euro(Usura.prezzo(m, c))}`, '', c) : '';
          return (
            `<div class="cons${lucida ? '' : ' fianco'}"><div><span>${c === k ? 'Condizione' : USURA[c].n}</span>` +
            `<b>${percento(v)}</b>${this.barra(v, c === 'cil' ? LUCIDATO : 0)}</div>` +
            (lucida
              ? `<div class="row">` +
                pulsante('lucida', `Lucidatura al 90%, ${euro(Usura.lucidatura(m))}`, 'org') +
                `${nuovo}</div>`
              : nuovo) +
            `</div>`
          );
        })
        .join('') +
      `</div>`
    );
  },

  retroilluminazione() {
    return (
      `<canvas class="strumento" aria-label="AiM MyChron6 2T"></canvas>` +
      `<p>Retroilluminazione</p><div class="retro">` +
      MyChron.COLORI.map(
        ([n, c], i) =>
          `<button data-a="retro" data-v="${i}" style="--c:${c}" aria-label="${n}" ` +
          `aria-pressed="${i === (salvataggio.opt.mc || 0)}"></button>`,
      ).join('') +
      `</div><p class="fine">In gara premi “Visuale” fino alla vista dal manubrio.</p>`
    );
  },

  // Scooter di oggi contro lo stesso scooter con il ricambio scelto
  confronto(k) {
    const i = part(k, this.scelto);
    const D = percorsoDi(this.stradaRegolazioni);
    const m = Stima.con(k, i);
    const o = Stima.di(Stima.ora());
    const n = Stima.di(m);
    const g = this.verdetto(k, n, o);
    const L = this.alternative;
    const posto = L.indexOf(i.id);

    if (k === 'cro') {
      return (
        (i.id === 'mc6' ? '<canvas class="strumento" aria-label="AiM MyChron6 2T"></canvas>' : '') +
        `<h3>${i.name}</h3><p>${i.note || 'Il contachilometri originale dello scooter.'}</p>` +
        `<div class="row">${pulsante('tecnica', 'Scheda tecnica', '', i.id)}${this.compra(k, i)}</div>`
      );
    }

    const dove = perso => `left:max(84px, calc(${(1 - Math.min(0.7, perso / 60)) * 100}% - 74px))`;
    const corsia = (nome, perso, classe) =>
      `<div class="corsia ${classe}"><span>${nome}</span>` +
      `<svg viewBox="0 0 74 46" style="${dove(perso)}" aria-hidden="true">${SAGOMA}</svg></div>`;
    const riga = (nome, a, b) => `<dt>${nome}</dt><dd>${a}</dd><dd><b>${b}</b></dd>`;
    const vmax = c => Math.round(perf(c).vmax) + ' km/h';
    const tempoDi = r => (r.va ? virg(r.t) + ' s' : '–');
    return (
      `<div class="pista"><b>All’arrivo dei ${Stima.dist(D)} m</b>` +
      corsia('Attuale', Math.max(0, g.metri), '') +
      corsia('Nuovo', Math.max(0, -g.metri), 'nuovo') +
      `</div><div class="verdetto ${g.tono}"><strong>${g.titolo}</strong><b>${g.frase}</b></div>` +
      `<div class="cambia">${pulsante('scorri', '<span aria-hidden="true">‹</span>', '" aria-label="Alternativa precedente', '-1')}` +
      `<div><b>${i.name}</b><small>${posto + 1} di ${L.length}</small></div>` +
      `${pulsante('scorri', '<span aria-hidden="true">›</span>', '" aria-label="Alternativa successiva', '1')}</div>` +
      `<dl class="tab"><dt></dt><dd><b>Attuale</b></dd><dd><b>Nuovo</b></dd>` +
      riga('Tempo', tempoDi(o), tempoDi(n)) +
      riga('Potenza', virg(picco(o.c), 1) + ' CV', virg(picco(n.c), 1) + ' CV') +
      (conResa(zonaDi(k)) ? riga('Resa trasmissione', resaVista(o.c), resaVista(n.c)) : '') +
      riga('Velocità massima', vmax(o.c), vmax(n.c)) +
      riga('Temperatura', Math.round(o.T) + ' °C', Math.round(n.T) + ' °C') +
      (Usura.tipi(m).includes(k)
        ? riga('Condizione', percento(Usura.di(salvataggio.mount, k)), percento(Usura.di(m, k)))
        : '') +
      `</dl>` +
      (n.r > o.r ? '<p class="allarme">Aumenta il rischio di rottura del motore.</p>' : '') +
      (k === 'cil' ? serveCarter(i) + this.versoCompleto(i) : '') +
      `<div class="row">${pulsante('tecnica', 'Scheda tecnica', '', i.id)}${this.compra(k, i)}</div>`
    );
  },

  compra(k, i) {
    // con il cilindro si comprano insieme i pezzi obbligatori che mancano
    const altri = k === 'cil' && mancanti(i).length;
    const costo = costoTotale(k, i);
    const manca = costo - salvataggio.money;
    return posseduto(k, i.id) && !altri
      ? pulsante('mount', 'Monta', 'main', k + ',' + i.id)
      : manca > 0
        ? pulsante('buy', `Ti mancano ${euro(manca)}`, 'no', k + ',' + i.id)
        : pulsante('buy', `Compra ${altri ? 'tutto, ' : ''}${euro(costo)}`, 'main', k + ',' + i.id);
  },

  // scooter a marce: il cilindro da solo rende poco, il motore completo ha tutto il resto a misura
  versoCompleto(cilindro) {
    const completo =
      conMarce(salvataggio.mount.m) && this.completi().find(x => x.mount.cil === cilindro.id);
    const costo = completo && costoConfigurazione(completo);

    if (!costo || costo <= costoTotale('cil', cilindro)) {
      return '';
    }

    return (
      `<p>Per dare tutta la potenza gli servono anche carburatore, frizione e altri pezzi a ` +
      `misura.</p><div class="row">` +
      pulsante('pz', `Motore completo, ${euro(costo)}`, '', 'tcr') +
      `</div>`
    );
  },

  // Migliora davvero? Conta il tempo sulla strada scelta
  verdetto(k, n, o) {
    if (k === 'cro') {
      return {
        titolo: 'Strumento di lettura',
        frase: 'Non modifica le prestazioni.',
        tono: '',
        metri: 0,
        breve: 'Non modifica le prestazioni',
      };
    }

    if (picco(n.c) > n.c.regge * BRUCIA) {
      return {
        titolo: 'La frizione si brucia',
        frase: `Regge ${virg(n.c.regge, 0)} CV, il motore ne dà ${virg(picco(n.c), 0)}.`,
        tono: 'peg',
        metri: -60,
        breve: 'La frizione si brucia: troppi cavalli',
      };
    }

    if (picco(o.c) > o.c.regge * BRUCIA && n.va) {
      return {
        titolo: 'Miglioramento elevato',
        frase: `La frizione non si brucia più: regge ${virg(n.c.regge, 0)} CV, il motore ne dà ${virg(picco(n.c), 0)}.`,
        tono: 'meg',
        metri: 60,
        breve: `La frizione non si brucia più, ${virg(n.t)} s`,
      };
    }

    if (!n.va && o.va) {
      return {
        titolo: 'Non utilizzabile da solo',
        frase: 'Richiede anche altri componenti del motore.',
        tono: 'peg',
        metri: -60,
        breve: 'Richiede altri componenti',
      };
    }

    const dt = !o.va && !n.va ? 0 : o.t - n.t;
    const q = dt / Math.min(o.t, n.t);
    const metri = Math.round(dt * (dt > 0 ? o.v : n.v));
    const s = virg(Math.abs(dt)) + ' s';

    if (Math.abs(q) < 0.001) {
      const dT = Math.round(n.T - o.T);
      const extra = [
        Math.abs(dT) >= 3 ? `Temperatura ${dT > 0 ? '+' : '−'}${Math.abs(dT)} °C` : '',
        FUNZIONE[k].extra || '',
      ].filter(Boolean)[0];
      return {
        titolo: 'Stesso tempo',
        frase: (extra || 'Nessuna differenza sul tempo') + '.',
        tono: '',
        metri: 0,
        breve: 'Stesso tempo',
      };
    }

    const titolo =
      q > 0.026
        ? 'Miglioramento elevato'
        : q > 0.01
          ? 'Miglioramento'
          : q > 0
            ? 'Miglioramento lieve'
            : 'Prestazioni inferiori';
    return {
      titolo,
      frase:
        `${dt > 0 ? 'Vantaggio' : 'Svantaggio'} di ` +
        `${Math.max(1, Math.abs(metri))} ${Math.abs(metri) > 1 ? 'metri' : 'metro'}, ` +
        `${s} ${dt > 0 ? 'in meno' : 'in più'}.`,
      tono: q > 0.01 ? 'meg' : q > 0 ? 'poco' : 'peg',
      metri,
      breve: `${titolo}, ${s} ${dt > 0 ? 'in meno' : 'in più'}`,
    };
  },

  // --- Scheda tecnica di un ricambio
  tecnica(k) {
    const m = salvataggio.mount;
    const i = part(k, this.schedaTecnica);
    const su = m[k] === i.id;
    const va = su || this.vaCon(k, i);
    const riga = (nome, valore) => `<dt>${nome}</dt><dd>${valore}</dd>`;
    const g = !su && va ? this.verdetto(k, Stima.di(Stima.con(k, i)), Stima.di(Stima.ora())) : null;
    const carter = k === 'cil' && !su ? serveCarter(i).replace(/<[^>]+>/g, '') : '';
    const dati = Object.entries({ ...DATI_TECNICI, ...DATI_DIVERSI[k] })
      .filter(([campo, voce]) => voce && i[campo] != null && i[campo] !== 0)
      .map(([campo, [nome, scrivi]]) => riga(nome, scrivi(i[campo])));

    if (i.id === 'mc6') {
      dati.push(...MyChron.SCHEDA.map(([nome, valore]) => riga(nome, valore)));
    }
    const u = USURA[k];
    const consumabili = k === 'var' && !is4(m.m) && !conMarce(m.m);
    return (
      `<h2 class="nome">${i.name}</h2>` +
      (i.id === 'mc6' ? '<canvas class="strumento" aria-label="AiM MyChron6 2T"></canvas>' : '') +
      (g
        ? `<div class="verdetto ${g.tono}"><strong>${g.titolo}</strong><b>${g.frase}</b></div>`
        : su
          ? '<div class="verdetto"><strong>Montato</strong><b>È il componente attuale.</b></div>'
          : '') +
      `<h3>Funzione</h3><p>${FUNZIONE[k].fa}</p>` +
      (i.note ? `<h3>Caratteristiche</h3><p>${i.note}</p>` : '') +
      `<h3>Compatibilità</h3><dl class="dati2">` +
      riga(
        nomeScooter(salvataggio.garage[salvataggio.sc]).slice(0, 24),
        va ? 'Montaggio diretto' : 'Non compatibile con il motore attuale',
      ) +
      riga('Altri componenti richiesti', carter || 'Nessuno') +
      (i.price ? riga('Impiego', i.st ? 'Strada' : 'Pista') : '') +
      `</dl><h3>Durata e manutenzione</h3><dl class="dati2">` +
      (u && Usura.tipi(m).includes(k)
        ? riga('Primo intervento dopo', `circa ${Usura.durata(k, i)} gare da 402 m`) +
          (k === 'cil'
            ? riga('Lucidatura, ripristino al 90%', euro(Usura.lucidatura({ ...m, cil: i.id })))
            : '') +
          riga('Sostituzione', euro(Usura.prezzo({ ...m, [k]: i.id }, k)))
        : consumabili
          ? riga('Cinghia', `${euro(USURA.cin.base)}, circa ${Usura.durata('cin', i)} gare`) +
            riga('Rulli', `${euro(USURA.rul.base)}, circa ${Usura.durata('rul', i)} gare`)
          : riga('Usura', 'Non soggetto a usura')) +
      riga('Dopo lo smontaggio', 'Resta in magazzino') +
      `</dl>` +
      (dati.length ? `<h3>Dati tecnici</h3><dl class="dati2">${dati.join('')}</dl>` : '')
    );
  },

  piedeTecnica(k) {
    const m = salvataggio.mount;
    const i = part(k, this.schedaTecnica);

    if (m[k] === i.id || !this.vaCon(k, i)) {
      return '';
    }

    return (
      `<div class="taglia"><p>` +
      (posseduto(k, i.id)
        ? 'Disponibile in magazzino'
        : salvataggio.money < costoTotale(k, i)
          ? `Prezzo ${euro(costoTotale(k, i))}`
          : `Saldo dopo l’acquisto: ${euro(salvataggio.money - costoTotale(k, i))}`) +
      `</p>${this.compra(k, i)}</div>`
    );
  },

  // disegni degli strumenti nella pagina
  figure() {
    for (const tela of app.querySelectorAll('canvas.strumento')) {
      MyChron.figura(tela);
    }
  },

  dopo() {
    this.figure();
    this.dyno();
    this.segna();
    const z = this.zonaAperta;
    const k = this.pezzoAperto;

    if (k && !SCHEDE_SPECIALI[k] && !this.schedaTecnica) {
      const o = Stima.di(Stima.ora());
      let migliore = null;
      Stima.coda(
        [...app.querySelectorAll('[data-e]')],
        e => {
          const i = part(k, e.dataset.e);
          const n = Stima.di(Stima.con(k, i));
          const g = this.verdetto(k, n, o);
          e.textContent = g.breve;
          e.className = g.tono;

          if (
            (posseduto(k, i.id) || i.price <= salvataggio.money) &&
            n.r <= o.r &&
            !(k === 'cil' && serveCarter(i)) &&
            (!migliore || n.t < migliore.t)
          ) {
            migliore = { t: n.t, id: i.id };
          }
        },
        () => {
          // si apre sul ricambio migliore alla portata, se nessuno è stato scelto a mano
          if (!this.sceltaMia && migliore && migliore.id !== this.scelto) {
            this.mostraScelto(migliore.id);
          }
        },
      );
    } else if (z === 'componenti' && !k) {
      this.consiglia();
    } else {
      Stima.n = (Stima.n || 0) + 1;
    }
  },

  mostraScelto(id) {
    if (!this.alternative?.includes(id)) {
      return;
    }

    this.scelto = id;
    const e = document.getElementById('conf');

    if (e) {
      e.innerHTML = this.confronto(this.pezzoAperto);
      this.figure();
    }

    for (const b of app.querySelectorAll('.scelte button')) {
      b.setAttribute('aria-pressed', b.dataset.v === id);
    }
  },

  // I tre ricambi che rendono di più con i soldi in cassa, uno per tipo, e il prossimo obiettivo
  consiglia() {
    const D = percorsoDi(this.stradaRegolazioni);
    const o = Stima.di(Stima.ora());
    const m = salvataggio.mount;
    const L = [];

    if (m.rotto) {
      this.cons('<p>Prima ripara il guasto.</p>');
      return;
    }

    for (const k in PARTS) {
      if (k !== 'cro' && nelCat(PARTS[k], m.m)) {
        for (const i of PARTS[k].items) {
          if (
            perMod(k, i, m.m) &&
            i.id !== m[k] &&
            (k === 'cil' ? is4(m.m) || conMarce(m.m) || carterPer(i) : this.vaCon(k, i))
          ) {
            L.push([k, i]);
          }
        }
      }
    }

    const R = [];
    const V = [];
    const s0 = Stima.svelta(Stima.ora(), D, o);
    let fa = 0;
    Stima.coda(
      L,
      ([k, i]) => {
        const e = document.getElementById('perc');

        if (e) {
          e.textContent = Math.round((++fa / L.length) * 90) + '%';
        }

        const m = Stima.con(k, i);
        const g = s0 - Stima.svelta(m, D, o);

        if (g > 0) {
          V.push({ k, i, m, g, c: costoTotale(k, i) });
        }
      },
      () => {
        // conto completo solo per i migliori di ogni tipo, fra quelli alla portata e fra i sogni
        const F = [];

        for (const f of [x => x.c <= salvataggio.money, x => x.c > salvataggio.money]) {
          const B = {};

          for (const x of V.filter(f).sort((a, b) => b.g - a.g)) {
            (B[x.k] = B[x.k] || []).push(x);
          }

          for (const W of Object.values(B)
            .sort((a, b) => b[0].g - a[0].g)
            .slice(0, 5)) {
            F.push(...W.filter(x => x.g >= W[0].g * 0.8).slice(0, 4));
          }
        }

        Stima.coda(
          F,
          x => {
            const n = Stima.di(x.m);

            if (n.va && o.t - n.t >= 0.04 && n.r <= o.r) {
              R.push({ ...x, n, g: o.t - n.t });
            }
          },
          () => {
            const best = X => {
              const B = {};

              for (const x of X) {
                (B[x.k] = B[x.k] || []).push(x);
              }

              return Object.values(B)
                .map(V => {
                  const g = Math.max(...V.map(x => x.g));
                  return V.filter(x => x.g >= g * 0.9).sort((a, b) => a.c - b.c || b.g - a.g)[0];
                })
                .sort((a, b) => b.g - a.g);
            };

            const T = best(R.filter(x => x.c <= salvataggio.money)).slice(0, 3);
            const top = T[0]?.g || 0;
            const P = best(R.filter(x => x.c > salvataggio.money && x.g > top + 0.04))[0];
            const { m: d, gr } = Stima.tratto(D);
            const scooter = calc(Stima.ora(), regolazioniDi(this.stradaRegolazioni), D);
            const ta = tempo(scooter, d, 0, gr).t - o.t;

            const riga = x =>
              `<li><button class="apri" data-a="confronta" data-v="${x.k},${x.i.id}"><small>${nomePz(x.k)}</small>` +
              `${x.i.name}<small class="eff meg">${this.verdetto(x.k, x.n, o).breve}</small></button>` +
              `<b class="pz">${x.c ? euro(x.c) : 'Tuo'}</b>` +
              (x.c > salvataggio.money
                ? ''
                : x.c
                  ? pulsante('buy', 'Compra', 'buy', x.k + ',' + x.i.id)
                  : pulsante('mount', 'Monta', 'main', x.k + ',' + x.i.id)) +
              `</li>`;

            const alTetto = scooter.taglio < 1;

            this.cons(
              `<ul class="parts">` +
                (ta > 0.05
                  ? `<li><span>Messa a punto eseguita ${conMecc('da', 'dal meccanico')}` +
                    `<small class="eff meg">` +
                    (ta > 60 ? 'Regolazione attuale non adatta' : virg(ta) + ' s in meno') +
                    `</small></span><b class="pz">Gratis</b>${pulsante('autoset', 'Esegui', 'main')}</li>`
                  : '') +
                `${T.map(riga).join('')}</ul>` +
                (!T.length && !P
                  ? '<p>Nessun singolo componente migliora le prestazioni. ' +
                    (alTetto
                      ? `Sei al limite di ${TETTO_CV} CV dei TMAX: contano regolazioni e guida.</p>`
                      : 'Il passo successivo è una cilindrata maggiore: gruppo termico, carter e ' +
                        'scarico insieme.</p>')
                  : !T.length
                    ? '<p>Con il saldo attuale nessun componente migliora il tempo.</p>'
                    : '') +
                (P
                  ? `<p class="fine">Prossimo acquisto consigliato, ti mancano ${euro(P.c - salvataggio.money)}:</p>` +
                    `<ul class="parts">${riga(P)}</ul>`
                  : ''),
            );
          },
        );
      },
    );
  },

  chCons() {
    return (
      Stima.chiave(salvataggio.mount, percorsoDi(this.stradaRegolazioni)) +
      salvataggio.money +
      JSON.stringify(regolazioniDi(this.stradaRegolazioni))
    );
  },

  cons(h) {
    this.htmlCons = h;
    this.kCons = this.chCons();
    const e = document.getElementById('cons');

    if (e) {
      e.innerHTML = h;
    }
  },

  scatto(c) {
    const D = percorsoDi(this.stradaRegolazioni);
    const { m, gr } = Stima.tratto(D);
    const { t } = tempo(c, m, 0, gr);
    return Stima.arriva(t, m) ? virg(t) : '–';
  },

  // Mentre si sposta una regolazione i numeri seguono subito. I consigli del meccanico vogliono molte
  // prove: si rifanno quando ci si ferma
  live() {
    const t = this.stradaRegolazioni;
    const c = calc(Usura.monta(salvataggio.mount), regolazioniDi(t), percorsoDi(t));

    const set = (i, v) => {
      const e = document.getElementById(i);

      if (e) {
        e.textContent = v;
      }
    };

    set('n-p', virg(picco(c), 1));
    set('n-r', resaVista(c));
    set('n-v', Math.round(perf(c).vmax));
    set('n-a', this.scatto(c));
    set('n-t', Math.round(c.heat));
    this.dyno();
    clearTimeout(this.attesaConsigli);
    this.attesaConsigli = setTimeout(() => {
      if (this.pagina === 'officina' && !gara) {
        this.consigliDalVivo();
      }
    }, 150);
  },

  consigliDalVivo() {
    const t = this.stradaRegolazioni;
    const A = advice(Usura.monta(salvataggio.mount), regolazioniDi(t), percorsoDi(t));

    const set = (i, v) => {
      const e = document.getElementById(i);

      if (e) {
        e.textContent = v;
      }
    };

    set('plugt', A.plug[0]);
    set('plugd', A.plug[1]);
    document.getElementById('plugc')?.setAttribute('fill', A.plug[2]);

    for (const [i, h] of [
      ['dati', () => this.dati()],
      ['tips', () => this.righe(A.tips)],
    ]) {
      const e = document.getElementById(i);

      if (e) {
        e.innerHTML = h();
      }
    }

    this.segna();
  },
});

// apre una pagina dell'officina da capo
UI.apriOfficina = function (zona = '', k = null) {
  this.zonaAperta = zona;
  this.pezzoAperto = k;
  this.scelto = this.schedaTecnica = null;
  this.sceltaMia = 0;
  this.go('officina');
};

// Paga un intervento di manutenzione. false se i soldi non bastano
const paga = costo => {
  if (salvataggio.money < costo) {
    UI.toast('Ti mancano ' + euro(costo - salvataggio.money));
    return false;
  }

  salvataggio.money -= costo;
  return true;
};

Object.assign(AZIONI, {
  tab(v) {
    UI.cilindroInAttesa = null;
    UI.apriOfficina(v);
  },

  reparto(v) {
    UI.reparto = v;
    UI.ridisegna();
  },

  pz(v) {
    if (v !== 'car') {
      UI.cilindroInAttesa = null;
    }

    if (v === 'tagliando') {
      UI.escluse.clear();
    }

    UI.apriOfficina(UI.zonaAperta, v);
  },

  // dal consiglio alla pagina del componente, già a confronto con quel ricambio
  confronta(v) {
    const [k, id] = v.split(',');
    UI.zonaAperta = 'componenti';
    UI.pezzoAperto = k;
    UI.schedaTecnica = null;
    UI.scelto = id;
    UI.sceltaMia = 1;
    UI.uso = 'tutto';
    UI.go('officina');
  },

  scegli(id) {
    UI.sceltaMia = 1;
    UI.mostraScelto(id);
    document.getElementById('conf')?.scrollIntoView({ block: 'nearest' });
  },

  scorri(passo) {
    const L = UI.alternative;
    UI.sceltaMia = 1;
    UI.mostraScelto(L[(L.indexOf(UI.scelto) + +passo + L.length) % L.length]);
    app.querySelector(`[data-a=scorri][data-v="${passo}"]`)?.focus();
  },

  tecnica(id) {
    UI.schedaTecnica = id;
    UI.go('officina');
  },

  su() {
    if (UI.schedaTecnica) {
      UI.schedaTecnica = null;
      UI.go('officina');
      return;
    }

    UI.cilindroInAttesa = null;
    UI.apriOfficina(UI.zonaAperta);
  },

  retro(i) {
    salvataggio.opt.mc = clamp(Math.round(+i) || 0, 0, MyChron.COLORI.length - 1);
    MyChron.aggiorna(MyChron.PROVA);
    salva();
    UI.ridisegna();
  },

  // --- ispezione e manutenzione
  punto(k) {
    UI.puntoAperto = k;
    UI.ridisegna();
  },

  lato(lato) {
    const L = UI.punti().filter(p => p.lato === lato);
    UI.puntoAperto = L.sort((a, b) => a.v - b.v)[0].k;
    UI.ridisegna();
  },

  voce(k) {
    if (!UI.escluse.delete(k)) {
      UI.escluse.add(k);
    }

    UI.ridisegna();
  },

  lucida() {
    const m = salvataggio.mount;

    if (Usura.di(m, 'cil') < LUCIDATO && paga(Usura.lucidatura(m))) {
      Usura.imposta(m, 'cil', LUCIDATO);
      salva();
      UI.ridisegna();
      UI.toast('Cilindro lucidato: condizione al 90%');
    }
  },

  rinnova(k) {
    const m = salvataggio.mount;

    if (Usura.tipi(m).includes(k) && Usura.di(m, k) < 1 && paga(Usura.prezzo(m, k))) {
      Usura.imposta(m, k, 1);
      salva();
      UI.ridisegna();
      UI.toast('Sostituzione eseguita: ' + USURA[k].n.toLowerCase());
    }
  },

  // dall'ispezione tutte le voci, dalla sua pagina quelle selezionate
  tagliando() {
    const m = salvataggio.mount;
    const L = UI.pezzoAperto === 'tagliando' ? UI.vociTagliando() : Usura.tagliando(m);

    if (L.length && paga(L.reduce((s, x) => s + x.costo, 0))) {
      for (const x of L) {
        Usura.imposta(m, x.k, x.dopo);
      }

      salva();
      UI.apriOfficina();
      UI.toast('Tagliando eseguito');
    }
  },

  uso(v) {
    UI.uso = v;
    UI.ridisegna();
  },

  marca(v) {
    UI.marca = v;
    UI.ridisegna();
  },

  carter(id) {
    if (!posseduto('cil', id)) {
      return;
    }

    UI.cilindroInAttesa = id;
    UI.apriOfficina('componenti', 'car');
    UI.toast('Ora scegli un carter compatibile');
  },

  esiste(k, id) {
    return (
      Object.hasOwn(PARTS, k) &&
      PARTS[k].items.some(i => i.id === id && perMod(k, i, salvataggio.mount.m))
    );
  },

  mount(v) {
    const [k, id] = v.split(',');

    if (!AZIONI.esiste(k, id) || !posseduto(k, id) || (k !== 'cil' && !UI.vaCon(k, part(k, id)))) {
      return;
    }

    if (k === 'cil' && mancanti(part(k, id)).length) {
      AZIONI.buy(v);
      return;
    }

    if (
      k === 'cil' &&
      !is4(salvataggio.mount.m) &&
      !conMarce(salvataggio.mount.m) &&
      !carterPer(part(k, id))
    ) {
      AZIONI.carter(id);
      return;
    }

    if (k === 'car' && UI.cilindroInAttesa) {
      const c = UI.cilindroInAttesa;
      UI.cilindroInAttesa = null;
      montaPezzo('cil', c);
    }

    montaPezzo(k, id);
    UI.schedaTecnica = UI.scelto = null;
    UI.sceltaMia = 0;
    UI.ridisegna();
    UI.toast('Montaggio eseguito: ' + part(k, id).name);
  },

  buy(v) {
    const [k, id] = v.split(',');

    if (!AZIONI.esiste(k, id)) {
      return;
    }

    const i = part(k, id);
    const altri = k === 'cil' ? mancanti(i) : [];

    if (posseduto(k, id) && !altri.length) {
      AZIONI.mount(v);
      return;
    }

    const costo = costoTotale(k, i);

    if (salvataggio.money < costo) {
      UI.toast('Ti mancano ' + euro(costo - salvataggio.money));
      return;
    }

    salvataggio.money -= costo;

    for (const [tipo, pezzo] of [[k, i], ...altri]) {
      if (!posseduto(tipo, pezzo.id)) {
        salvataggio.owned[tipo].push(pezzo.id);
      }
    }

    if (
      k === 'cil' &&
      !is4(salvataggio.mount.m) &&
      !conMarce(salvataggio.mount.m) &&
      !carterPer(i)
    ) {
      salva();
      AZIONI.carter(id);
      return;
    }

    if (k === 'cil' || UI.vaCon(k, i)) {
      AZIONI.mount(v);
      return;
    }

    salva();
    UI.ridisegna();
    UI.toast(i.name + ' in magazzino: non compatibile con il cilindro attuale');
  },

  conf(id) {
    const x = CONFIGURAZIONI.find(x => x.id === id);

    if (!x || !perMod('cil', part('cil', x.mount.cil), salvataggio.mount.m)) {
      return;
    }

    const costo = costoConfigurazione(x);

    if (salvataggio.money < costo) {
      UI.toast('Ti mancano ' + euro(costo - salvataggio.money));
      return;
    }

    salvataggio.money -= costo;

    const pezzi = pezziConfigurazione(x);

    for (const [k, v] of Object.entries(pezzi)) {
      if (!posseduto(k, v)) {
        salvataggio.owned[k].push(v);
      }
    }

    Object.assign(salvataggio.mount, pezzi, {
      lu: { ...LU0, ...salvataggio.luci[x.mount.cil] },
    });
    sistemaMontaggio();

    if (salvataggio.mount.rotto === 'fri' && pezzi.fri) {
      delete salvataggio.mount.rotto;
    }

    // motore nuovo, regolazioni nuove: le rifà il meccanico
    salvataggio.adj = {};
    salva();
    garage?.refresh();
    UI.ridisegna();
    UI.toast(x.n + ' montato');
  },

  bench() {
    UI.graf = 1;
    app.querySelector('.bench')?.classList.add('graf');
    UI.dyno();
    UI.suonaMotore(true);
  },

  autoset() {
    salvataggio.adj[UI.stradaRegolazioni] = autoSetup(
      salvataggio.mount,
      percorsoDi(UI.stradaRegolazioni),
    );
    salva();
    UI.ridisegna();
    UI.toast('Regolazioni per ' + percorsoDi(UI.stradaRegolazioni).breve);
  },
});

document.addEventListener(
  'toggle',
  e => {
    const d = e.target.dataset?.d;

    if (d) {
      UI[d] = e.target.open;
    }
  },
  true,
);
