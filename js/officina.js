// Officina: riepilogo con i consigli del meccanico, zone dello scooter, scheda di ogni pezzo con
// l'effetto calcolato.
// UI.tab è la zona ('' = riepilogo), UI.pz il pezzo aperto, UI.vuoi il cilindro comprato che
// aspetta un carter
const ZONE = {
  motore: 'Motore',
  turbo: 'Turbo',
  testa: 'Testa',
  carburazione: 'Carburazione',
  trasmissione: 'Trasmissione',
  assetto: 'Assetto',
  estetica: 'Estetica',
};

const ZONA = { carb: 'carburazione', ela: 'testa' };
const zonaDi = k => ZONA[k] || PARTS[k].tab; // dove li cerca chi gioca
// regolazioni sempre in vista, le altre sono "fini"
const BASE = new Set(['jet', 'mix', 'vc', 'sq', 'rol', 'zp', 'zs', 'bst', 'pf', 'pr']);
// pagine dell'officina che non sono un pezzo del catalogo
const SCHEDE_SPECIALI = { luci: 'Luci del cilindro', tcr: 'Motori Cristofolini' };
const nomePz = k => (is4(salvataggio.mount.m) && ETICHETTE_4T[k]) || PARTS[k].label;
const costoConfigurazione = x =>
  Object.entries(x.mount).reduce((s, [k, id]) => s + (posseduto(k, id) ? 0 : part(k, id).price), 0);

const virg = (v, d = 2) => v.toFixed(d).replace('.', ',');

// Quanto rende un montaggio con le regolazioni del meccanico, sulla strada e sulla distanza scelte
const Stima = {
  mem: new Map(),

  dist(D) {
    return D.curve ? D.dist[0] : distPer(D, UI.scelteGara.distanza);
  }, // dove ci sono curve conta lo scatto

  chiave: (m, D) => D.id + '|' + distPer(D, UI.scelteGara.distanza) + '|' + JSON.stringify(m),

  di(m, D = percorsoDi(UI.stradaRegolazioni)) {
    const k = this.chiave(m, D);
    let r = this.mem.get(k);

    if (r) {
      return r;
    }

    const d = this.dist(D);
    const a = autoSetup(m, D);
    const c = calc(m, a, D);
    r = {
      a,
      c,
      t: tempo(c, d, 0, pendenza(D, d)).t,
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
    const q = pista(D);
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

      if (!is4(m.m) && !adatto('car', part('car', m.car), i)) {
        m.car =
          carterPer(i) || i.car || PARTS.car.items.find(c => adatto('car', c, i))?.id || m.car;
      }
    }

    if ((k === 'cil' || k === 'car') && !is4(m.m) && !adatto('lam', part('lam', m.lam), cil)) {
      m.lam = isRun(m.m) ? 'rorig' : m.lam === 'k4' ? 'k12' : m.lam === 'k12' ? 'k4' : 'orig';
    }

    return m;
  },

  ora() {
    const m = { ...salvataggio.mount };
    delete m.rotto;
    return m;
  },

  // Calcola a pezzetti, così il menu resta fluido. Una nuova coda annulla la precedente
  coda(L, ogni, fine) {
    const n = (this.n = (this.n || 0) + 1);
    let j = 0;

    const f = () => {
      if (n !== this.n || gara || UI.pagina !== 'officina') {
        return;
      }

      const t0 = performance.now();

      while (j < L.length && performance.now() - t0 < 12) {
        ogni(L[j]);
        j++;
      }

      if (j < L.length) {
        setTimeout(f, 4);
      } else {
        fine?.();
      }
    };

    setTimeout(f, 30);
  },
};

Object.assign(UI, {
  zonaAperta: '',
  pezzoAperto: null,
  cilindroInAttesa: null,

  zone() {
    return Object.keys(ZONE).filter(k => k !== 'turbo' || is4(salvataggio.mount.m));
  },

  pezzi(z) {
    return Object.keys(PARTS).filter(k => zonaDi(k) === z && nelCat(PARTS[k], salvataggio.mount.m));
  },

  vaCon(k, i) {
    return (
      adatto(k, i, part('cil', (k === 'car' && this.cilindroInAttesa) || salvataggio.mount.cil)) &&
      !compreso(part('cil', salvataggio.mount.cil), k)
    );
  },

  officina() {
    if (!this.zone().includes(this.zonaAperta)) {
      this.zonaAperta = '';
      this.pezzoAperto = null;
    }

    if (
      this.pezzoAperto &&
      !SCHEDE_SPECIALI[this.pezzoAperto] &&
      !this.pezzi(this.zonaAperta).includes(this.pezzoAperto)
    ) {
      this.pezzoAperto = null;
    }

    const t = this.stradaRegolazioni || (this.stradaRegolazioni = prossimaStrada());
    const D = percorsoDi(t);
    const a = regolazioniDi(t);
    const A = advice(salvataggio.mount, a, D);
    const c = A.c;
    const z = this.zonaAperta;
    const k = this.pezzoAperto;
    const est = z === 'estetica';
    const tit = k ? SCHEDE_SPECIALI[k] || nomePz(k) : z ? ZONE[z] : 'Officina';
    return (
      `<section class="panel wide off"><header>` +
      pulsante(z ? 'su' : 'go', 'Indietro', 'back', z ? '' : 'home') +
      `<h1>${tit}</h1><span class="cash">${euro(salvataggio.money)}</span></header>` +
      `<nav class="tabs" aria-label="Zone dello scooter">` +
      [['', 'Riepilogo'], ...this.zone().map(x => [x, ZONE[x]])]
        .map(
          ([v, n]) => `<button data-a="tab" data-v="${v}" aria-pressed="${v === z}">${n}</button>`,
        )
        .join('') +
      `</nav>\n      ` +
      (est
        ? ''
        : `<div class="bench${this.graf ? ' graf' : ''}">` +
          `<canvas id="dyno" height="150"></canvas><div class="nums"><div><b id="n-p">` +
          `${virg(c.P, 1)}</b>CV alla ruota</div><div><b id="n-a">` +
          `${this.scatto(c)}</b>s sui ${Stima.dist(D)} m</div><div><b id="n-v">` +
          `${Math.round(perf(c).vmax)}</b>km/h max</div><div><b id="n-t">` +
          `${Math.round(c.heat)}</b>°C a regime</div></div></div>`) +
      `\n      ` +
      `<div class="scroller">` +
      (salvataggio.mount.rotto
        ? this.avaria() + `<div class="row">${pulsante('ripara', 'Ripara il motore', 'main')}</div>`
        : '') +
      (k === 'luci'
        ? this.luci()
        : k === 'tcr'
          ? this.configurazioni()
          : k
            ? this.scheda(k)
            : est
              ? this.estetica()
              : z
                ? this.zona(z, A)
                : this.riepilogo(A, D)) +
      `</div>\n      ` +
      (est
        ? ''
        : `<div class="row foot">` +
          (k === 'luci'
            ? pulsante('lucigara', 'Lavora per la gara') + pulsante('luciserie', 'Luci di serie')
            : pulsante('autoset', 'Regola tu, ' + mecc(1)) + pulsante('bench', 'Prova al banco')) +
          `${pulsante('testrun', 'Prova su strada', 'main')}</div>`) +
      `</section>`
    );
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

  riepilogo(A, D) {
    const m = salvataggio.mount;
    const a = regolazioniDi(this.stradaRegolazioni);
    const c = A.c;
    const F = famiglia(m.m);
    const lav = Object.values(m.lu || {}).some(v => v > 0);

    const som = {
      motore: part('cil', m.cil).name,
      turbo: m.tur && m.tur !== 'no' ? part('tur', m.tur).name : 'Motore aspirato',
      testa:
        virg(compressione(part('cil', m.cil), a, m.lu || LU0).rc, 1) +
        ':1' +
        (is4(m.m) ? '' : lav ? ', luci lavorate' : ', luci di serie'),
      carburazione: A.plug[0],
      trasmissione: part('var', m.var).name + ', cambia a ' + Math.round(c.shift / 100) * 100,
      assetto: 'Gomme: ' + part('gom', m.gom).name,
      estetica: 'Livrea e colori',
    };

    return (
      `<p class="fine">Stai lavorando su: <b>${esc(nomeScooter(salvataggio.garage[salvataggio.sc]))}</b></p>` +
      `${this.scegliStrada()}<h3>Per andare più forte</h3>` +
      `<div id="cons" aria-live="polite">` +
      (this.htmlCons && this.kCons === this.chCons()
        ? this.htmlCons
        : '<p class="attesa">' +
          mecc() +
          ' sta guardando lo scooter… <span id="perc"></span></p>') +
      `</div>\n      ` +
      (/^Per me è a posto/.test(A.tips[0])
        ? ''
        : `<div class="tips"><h3>${mecc()} dice</h3><ul id="tips">` +
          `${this.righe(A.tips)}</ul></div>`) +
      `\n      ` +
      `<h3>Zone dello scooter</h3><div class="aree">` +
      this.zone()
        .map(z => pulsante('tab', `${ZONE[z]}<small>${som[z]}</small>`, '', z))
        .join('') +
      `</div>`
    );
  },

  zona(z, A) {
    const a = regolazioniDi(this.stradaRegolazioni);

    const adj = Object.keys(ADJ)
      .map(k => [k, adjD(k)])
      .filter(([, d]) => d.tab === z && !d.no);

    const R = L => L.map(([k, d]) => this.regolo(k, d, a[k])).join('');
    const b = adj.filter(([k]) => BASE.has(k));
    const f = adj.filter(([k]) => !BASE.has(k));
    const m = salvataggio.mount;
    return (
      `<ul class="comp">` +
      this.pezzi(z)
        .map(
          k =>
            `<li>` +
            pulsante(
              'pz',
              `<span>${nomePz(k)}<small>` + pezzo(m, k).name + `</small></span>`,
              '',
              k,
            ) +
            `</li>`,
        )
        .join('') +
      (z === 'testa' && !is4(m.m)
        ? `<li>` +
          pulsante(
            'pz',
            `<span>Luci del cilindro<small>` +
              (Object.values(m.lu || {}).some(v => v > 0) ? 'Lavorate' : 'Di serie') +
              `</small></span>`,
            '',
            'luci',
          ) +
          `</li>`
        : '') +
      (z === 'motore' && famiglia(m.m) === 'z' && m.m !== 'phantom'
        ? `<li>` +
          pulsante(
            'pz',
            `<span>Motori Cristofolini<small>Configurazioni complete, dal 70 al bicilindrico</small></span>`,
            '',
            'tcr',
          ) +
          `</li>`
        : '') +
      `</ul>\n      ` +
      (adj.length
        ? `<h3>Regolazioni</h3>${this.scegliStrada()}` +
          (z === 'carburazione'
            ? `<div class="plug"><svg viewBox="0 0 60 90" aria-hidden="true">` +
              `<path d="M20 0h20v26H20z" fill="#f3f1ea"/>` +
              `<path d="M12 26h36v16H12z" fill="#a9adb1"/>` +
              `<path d="M18 42h24v26H18z" fill="#c9cdd0"/>` +
              `<path d="M25 68h10v9H25z" id="plugc" fill="${A.plug[2]}"/>` +
              `<path d="M42 68v14H28v-3h10V68z" fill="#8b8f93"/></svg><div><b id="plugt">` +
              `${A.plug[0]}</b><span id="plugd">${A.plug[1]}</span></div></div>`
            : '') +
          `${R(b)}` +
          (f.length
            ? `<details data-d="fine"${this.fine ? ' open' : ''}>` +
              `<summary>Regolazioni fini (${f.length})</summary>${R(f)}</details>`
            : '')
        : '') +
      `\n      ` +
      (z === 'motore' || z === 'carburazione'
        ? ''
        : `<details data-d="num"${this.num ? ' open' : ''}>` +
          `<summary>Numeri del preparatore</summary><div class="nums dati" id="dati">` +
          `${this.dati()}</div></details>`) +
      `${z === 'assetto' ? this.pilota() : ''}\n      ` +
      (adj.length
        ? `<div class="tips"><h3>${mecc()} dice</h3><ul id="tips">` +
          `${this.righe(A.tips)}</ul></div>`
        : '')
    );
  },

  // Le configurazioni complete di Cristofolini, da comprare e montare in un colpo solo
  configurazioni() {
    const m = salvataggio.mount;
    return (
      `<p class="fine">Cilindro, carter, albero, espansione, carburatore e variatore montati ` +
      `insieme e regolati ${conMecc('da', 'dal meccanico')}. Paghi solo i pezzi che non hai.</p>` +
      `<ul class="parts">` +
      CONFIGURAZIONI.filter(x => perMod('cil', part('cil', x.mount.cil), m.m))
        .map(x => {
          const costo = costoConfigurazione(x);
          const su = Object.entries(x.mount).every(([k, id]) => m[k] === id);
          const c = Stima.di({ ...m, ...x.mount, rotto: undefined, lu: { ...LU0 } });
          return (
            `<li class="${su ? 'on' : ''}"><span><i class="tcr">TCR</i>${x.n}<small>${x.d}</small>` +
            `<small class="eff">${virg(c.P, 1)} CV, ${virg(c.t)} s sui ` +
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
      `</ul><p class="fine">Misure, fasature e prezzi dei kit KC sono quelli di listino. Dove ` +
      `Cristofolini non li ha pubblicati trovi scritto “stimato”.</p>`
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

  scheda(k) {
    const d = PARTS[k];
    const m = salvataggio.mount;
    const cil = part('cil', m.cil);
    const lungo = compreso(cil, k);

    const sig = x =>
      x
        ? `<i class="${x}">${{ otto: '8.1', lmr: 'LMR', top: 'Top', pol: 'Polini', tcr: 'TCR' }[x]}</i>`
        : '';

    const nome = n =>
      n.replace(/^(8\.1|LMR|Top|Polini|TCR) /, '').replace(/^./, c => c.toUpperCase());
    const fl = this.uso || 'tutto';
    const L = d.items.filter(i => perMod(k, i, m.m)).sort((x, y) => x.price - y.price);
    const due = L.some(i => i.price && i.st) && L.some(i => i.price && !i.st);

    const riga = i => {
      const own = posseduto(k, i.id);
      const on = m[k] === i.id && !lungo;
      const va = this.vaCon(k, i);

      const n = [i.price && due ? 'Da ' + (i.st ? 'strada' : 'pista') : '', i.note || '']
        .filter(Boolean)
        .join('. ');

      return (
        `<li class="${on ? 'on' : ''}"><span>${sig(i.x || i.b)}` +
        `${i.x || i.b ? nome(i.name) : i.name}` +
        (n ? `<small>${n}</small>` : '') +
        `${k === 'cil' && !on ? serveCarter(i) : ''}` +
        (va && !on ? `<small class="eff" data-e="${i.id}">Calcolo l’effetto…</small>` : '') +
        (!own && salvataggio.money < i.price
          ? `<small class="manca">Ti mancano ${euro(i.price - salvataggio.money)}</small>`
          : '') +
        `</span><b class="pz">${own && i.price ? 'È tuo' : prezzo(i.price)}</b>` +
        (on
          ? '<em>Montato</em>'
          : own && !va
            ? `<small>` +
              (cil.fl && k === 'car' && i.id === 'orig'
                ? 'Non prende la flangia'
                : 'Non per il ' + classe() + ' cc') +
              `</small>`
            : own
              ? pulsante('mount', 'Monta', '', k + ',' + i.id)
              : pulsante(
                  'buy',
                  'Compra',
                  salvataggio.money < i.price ? 'no' : 'buy',
                  k + ',' + i.id,
                )) +
        `</li>`
      );
    };

    const su = L.filter(i => m[k] === i.id && !lungo);
    const si = L.filter(i => !su.includes(i) && this.vaCon(k, i));
    const tuoi = si.filter(i => posseduto(k, i.id));

    const neg = si.filter(
      i => !posseduto(k, i.id) && (!due || fl === 'tutto' || !!i.st === (fl === 'strada')),
    );

    const no = L.filter(i => !su.includes(i) && !si.includes(i));

    const alb =
      k === 'alb'
        ? PARTS.cil.items.filter(
            c => c.alb && c !== cil && perMod('cil', c, m.m) && (!c.x || salvataggio[c.x]),
          )
        : [];

    const ul = (t, X) =>
      X.length ? `<h3>${t}</h3><ul class="parts">${X.map(riga).join('')}</ul>` : '';

    return (
      `` +
      (k === 'car'
        ? `<p class="fine">` +
          (this.cilindroInAttesa
            ? 'Scegli il carter per il <b>' +
              part('cil', this.cilindroInAttesa).name +
              '</b>: appena è tuo monto tutti e due.'
            : 'Va bene con qualsiasi cilindro della cilindrata giusta, anche di un’altra marca.') +
          `</p>`
        : '') +
      (lungo
        ? `<p>Il ${cil.name} ha già il suo pezzo: <b>${lungo.name}</b>. ${lungo.note}</p>`
        : '') +
      `${ul('Montato ora', su)}${ul('Già in garage', tuoi)}` +
      (due && !lungo
        ? `<h3>In negozio</h3>` +
          scelte(
            'uso',
            [
              ['tutto', 'Tutti'],
              ['strada', 'Da strada'],
              ['pista', 'Da pista'],
            ],
            fl,
          ) +
          (neg.length
            ? `<ul class="parts">${neg.map(riga).join('')}</ul>`
            : '<p class="fine">Niente altro da comprare con questo filtro.</p>')
        : ul('In negozio', neg)) +
      `\n      ` +
      (no.length || alb.length
        ? `<details data-d="non"${this.non ? ' open' : ''}>` +
          `<summary>Non vanno su questo motore (${no.length + alb.length})</summary>` +
          `<ul class="parts">${no.map(riga).join('')}` +
          alb
            .map(
              c =>
                `<li><span>${sig(c.x || c.b)}${nome(c.alb.name)}<small>${c.alb.note}</small></span>` +
                `<small>Compreso nel cilindro da ${c.cc} cc</small></li>`,
            )
            .join('') +
          `</ul></details>`
        : '') +
      `<p class="fine">I tempi sono quelli previsti sui ${Stima.dist(percorsoDi(this.stradaRegolazioni))} m ` +
      `di ${percorsoDi(this.stradaRegolazioni).breve}, con le regolazioni ` +
      `rifatte ${conMecc('da', 'dal meccanico')}.</p>`
    );
  },

  // Testo dell'effetto di un pezzo rispetto a quello montato
  effetto(n, o) {
    const dt = o.t - n.t;
    const dP = n.P - o.P;
    const dT = n.T - o.T;
    const p = [];

    if (n.t > 120 && o.t < 120) {
      return ['Da solo non basta: cambia anche il resto del motore.', 'peg'];
    }

    if (o.t <= 120 || n.t <= 120) {
      if (Math.abs(dt) >= 0.015) {
        p.push(virg(Math.abs(dt)) + ' s ' + (dt > 0 ? 'più veloce' : 'più lento'));
      } else {
        p.push('Stesso tempo');
      }
    }

    if (Math.abs(dP) >= 0.1) {
      p.push((dP > 0 ? '+' : '−') + virg(Math.abs(dP), 1) + ' CV');
    }

    if (Math.abs(dT) >= 5) {
      p.push((dT > 0 ? '+' : '−') + Math.abs(Math.round(dT)) + ' °C');
    }

    return [
      p.join(', ') + (n.r > o.r ? '. Rischi di rompere' : ''),
      n.r > o.r || dt <= -0.015 ? 'peg' : dt >= 0.015 ? 'meg' : '',
    ];
  },

  dopo() {
    this.dyno();
    this.segna();
    const z = this.zonaAperta;
    const k = this.pezzoAperto;

    if (k && !SCHEDE_SPECIALI[k]) {
      const o = Stima.di(Stima.ora());
      Stima.coda([...app.querySelectorAll('[data-e]')], e => {
        const [t, c] = this.effetto(Stima.di(Stima.con(k, part(k, e.dataset.e))), o);
        e.textContent = t;
        e.className = 'eff ' + c;
      });
    } else if (!z) {
      this.consiglia();
    } else {
      Stima.n = (Stima.n || 0) + 1;
    }
  },

  // I tre ricambi che rendono di più con i soldi in cassa, uno per tipo, e il prossimo obiettivo
  consiglia() {
    const D = percorsoDi(this.stradaRegolazioni);
    const o = Stima.di(Stima.ora());
    const m = salvataggio.mount;
    const L = [];

    if (m.rotto) {
      this.cons('<p>Prima ripara il motore.</p>');
      return;
    }

    for (const k in PARTS) {
      if (nelCat(PARTS[k], m.m)) {
        for (const i of PARTS[k].items) {
          if (
            perMod(k, i, m.m) &&
            i.id !== m[k] &&
            (k === 'cil' ? is4(m.m) || carterPer(i) : this.vaCon(k, i))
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
          V.push({ k, i, m, g, c: posseduto(k, i.id) ? 0 : i.price });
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

            if (n.t < 120 && o.t - n.t >= 0.04 && n.r <= o.r) {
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
            const d = Stima.dist(D);
            const ta =
              tempo(
                calc(Stima.ora(), regolazioniDi(this.stradaRegolazioni), D),
                d,
                0,
                pendenza(D, d),
              ).t - o.t;

            const riga = x =>
              `<li><button class="apri" data-a="pz" data-v="${x.k}"><small>${nomePz(x.k)}</small>` +
              `${x.i.name}<small class="eff meg">${this.effetto(x.n, o)[0]}</small></button>` +
              `<b class="pz">${x.c ? euro(x.c) : 'È tuo'}</b>` +
              (x.c > salvataggio.money
                ? ''
                : x.c
                  ? pulsante('buy', 'Compra', 'buy', x.k + ',' + x.i.id)
                  : pulsante('mount', 'Monta', 'main', x.k + ',' + x.i.id)) +
              `</li>`;

            this.cons(
              `<ul class="parts">` +
                (ta > 0.05
                  ? `<li><span>Fai rifare le regolazioni ${conMecc('a', 'al meccanico')}` +
                    `<small class="eff meg">` +
                    (ta > 60 ? 'Così com’è fatica a partire' : virg(ta) + ' s più veloce') +
                    `</small></span><b class="pz">Gratis</b>${pulsante('autoset', 'Regola', 'main')}</li>`
                  : '') +
                `${T.map(riga).join('')}</ul>` +
                (!T.length && !P
                  ? '<p>Con un solo pezzo non migliora più. Per salire ancora cambia cilindrata: gruppo ' +
                    'termico, carter e marmitta insieme.</p>'
                  : !T.length
                    ? '<p>Con i soldi in cassa non trovo altro che ti faccia guadagnare tempo.</p>'
                    : '') +
                (P
                  ? `<p class="fine">Prossimo obiettivo, ti mancano ${euro(P.c - salvataggio.money)}:</p>` +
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
    const d = Stima.dist(D);
    const t = tempo(c, d, 0, pendenza(D, d)).t;
    return t < 100 ? virg(t) : '–';
  },

  live() {
    const t = this.stradaRegolazioni;
    const A = advice(salvataggio.mount, regolazioniDi(t), percorsoDi(t));

    const set = (i, v) => {
      const e = document.getElementById(i);

      if (e) {
        e.textContent = v;
      }
    };

    set('n-p', virg(A.c.P, 1));
    set('n-v', Math.round(perf(A.c).vmax));
    set('n-a', this.scatto(A.c));
    set('n-t', Math.round(A.c.heat));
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

    this.dyno();
    this.segna();
  },
});

Object.assign(AZIONI, {
  tab(v) {
    UI.zonaAperta = v;
    UI.pezzoAperto = UI.cilindroInAttesa = null;
    UI.go('officina');
  },

  pz(v) {
    UI.zonaAperta = { luci: 'testa', tcr: 'motore' }[v] || zonaDi(v);

    if (v !== 'car') {
      UI.cilindroInAttesa = null;
    }

    UI.pezzoAperto = v;
    UI.go('officina');
  },

  su() {
    if (UI.pezzoAperto) {
      UI.pezzoAperto = UI.cilindroInAttesa = null;
    } else {
      UI.zonaAperta = '';
    }

    UI.go('officina');
  },

  uso(v) {
    UI.uso = v;
    UI.ridisegna();
  },

  carter(id) {
    if (!posseduto('cil', id)) {
      return;
    }

    UI.cilindroInAttesa = id;
    UI.zonaAperta = 'motore';
    UI.pezzoAperto = 'car';
    UI.go('officina');
    UI.toast('Ora scegli un carter adatto');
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

    if (k === 'cil' && !is4(salvataggio.mount.m) && !carterPer(part(k, id))) {
      AZIONI.carter(id);
      return;
    }

    if (k === 'car' && UI.cilindroInAttesa) {
      const c = UI.cilindroInAttesa;
      UI.cilindroInAttesa = null;
      montaPezzo('cil', c);
    }

    montaPezzo(k, id);
    UI.ridisegna();
    UI.toast(part(k, id).name + ' montato');
  },

  buy(v) {
    const [k, id] = v.split(',');

    if (!AZIONI.esiste(k, id)) {
      return;
    }

    const i = part(k, id);

    if (posseduto(k, id)) {
      AZIONI.mount(v);
      return;
    }

    if (salvataggio.money < i.price) {
      UI.toast('Ti mancano ' + euro(i.price - salvataggio.money));
      return;
    }

    salvataggio.money -= i.price;
    salvataggio.owned[k].push(id);

    if (k === 'cil' && !is4(salvataggio.mount.m) && !carterPer(i)) {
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
    UI.toast(i.name + ' in garage, pronto per il cilindro giusto');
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

    for (const [k, v] of Object.entries(x.mount)) {
      if (!posseduto(k, v)) {
        salvataggio.owned[k].push(v);
      }
    }

    Object.assign(salvataggio.mount, x.mount, {
      lu: { ...LU0, ...salvataggio.luci[x.mount.cil] },
    });
    sistemaMontaggio();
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
