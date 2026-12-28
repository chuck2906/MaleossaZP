// Le strade della drag race. Ogni strada è un file in piste/, che strumenti/pacchetto.js unisce al
// gioco nella lista PISTE.
// Le due di Altofonte vengono da luoghi reali e hanno la scena scritta a mano: "drag" è la SS624
// allo svincolo di Pioppo (js/scena.js), "linea" è Via Ferrovia Est (js/pineta.js). Le misure
// stanno in "dati". Le altre si fanno con l'editor: vedi js/libera.js e js/paesaggio.js.
// Campi della scheda:
// sez: sezione della strada se diversa dalla statale (hw mezza larghezza, cor centro corsia, bor
// limite del bordo, riga riga bianca, inv soglia di invasione).
// curve: le curve vere limitano la velocità. frena: frenata automatica dopo il traguardo. fine:
// dove stanno le barriere di fondo
// temp: °C, alt: quota in metri, um: umidità %, vento: m/s lungo la strada (positivo contro, negativo
// a favore), mu: aderenza del fondo, dist: traguardi. Il meteo di una strada non cambia mai
// luce: cielo a mezza altezza (medio), forza del sole, del cielo e della mappa dei riflessi, colori
// di terra e alberi che si riflettono. asfalto: le foto da usare (cartella foto/)
const DATI = {};
const RETTI = PISTE.map(({ ordine, dati, strada, terreno, oggetti, bozza, ...scheda }) => {
  if (dati) {
    DATI[scheda.id] = dati;
    return scheda;
  }

  const tracciato = tracciatoLibero(strada);
  DATI[scheda.id] = { tracciato, strada, terreno, oggetti };
  return schedaPista({ strada, terreno, ...scheda }, tracciato);
});
const DRAGDEF = RETTI.find(r => r.id === 'drag');
const PIOPPO = DATI.drag;
const LINEA = DATI.linea; // sal è la salita media delle quote AWS su 900 m: i valori punto per punto
// seguono il fianco della collina, non la strada
const DRAGLEN = { 150: '150 m', 201: '1/8 di miglio', 402: '1/4 di miglio' };
const distN = d => DRAGLEN[d] || 'Tutto, ' + String(d).replace(/(\d)(\d{3})$/, '$1.$2') + ' m';
const strada = id => RETTI.find(r => r.id === id) || DRAGDEF;

// Distanza scelta, se quella strada ce l'ha; altrimenti la più vicina
const distPer = (D, d) =>
  D.dist.includes(d) ? d : D.dist.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));

const vie = {};
// tracciati già calcolati
const via3d = D =>
  vie[D.id] || (vie[D.id] = new (DATI[D.id].tracciato ? PistaLibera : DragRoad)(D));
const pendenza = (D, d) => via3d(D).Y(d) / d;

const u16 = b => {
  const s = atob(b);
  const a = new Uint16Array(s.length / 2);

  for (let i = 0; i < a.length; i++) {
    a[i] = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8);
  }

  return a;
};

// quote su una griglia, scritte in base64: rende la quota in un punto qualsiasi. cl: fuori dalla
// griglia rende null, altrimenti vale il bordo
const grigliaQuote = (o, cl) => {
  const d = u16(o.b);
  const h = Math.round(d.length / o.w);
  const x0 = o.r ? -o.r : o.x;
  const z0 = o.r ? -o.r : o.z;

  return (x, z) => {
    const u = (x - x0) / o.d;
    const v = (z - z0) / o.d;

    if (cl && (u < 0 || v < 0 || u > o.w - 1 || v > h - 1)) {
      return null;
    }

    const U = clamp(u, 0, o.w - 1.001);
    const V = clamp(v, 0, h - 1.001);
    const i = U | 0;
    const j = V | 0;
    const a = U - i;
    const b = V - j;
    const q = j * o.w + i;
    return (
      ((d[q] * (1 - a) + d[q + 1] * a) * (1 - b) +
        (d[q + o.w] * (1 - a) + d[q + o.w + 1] * a) * b) /
        o.k +
      o.o
    );
  };
};

// d positivo = lato destro nel senso di marcia (corsia del giocatore). s = 0 alla partenza
class DragRoad {
  constructor(def = DRAGDEF) {
    this.D = DATI[def.id];
    this.def = def;
    this.ds = 5;
    Object.assign(this, { hw: 5.6, cor: 2.6, bor: 5.75, riga: 4.9, inv: 0.25 }, def.sez);
    this.x = [];
    this.z = [];
    this.y = [];
    this.h = [];
    this.misura(this.D);
  }

  // posizione, quota e direzione ogni 5 m, più il terreno attorno
  misura(D) {
    const [fx, fz] = D.far.length ? D.far : [0, 0];

    if (D.sal) {
      this.A = D.a;
      this.x = D.x;
      this.z = D.z;
      this.y = D.x.map((_, i) => (i * 5 - D.a) * D.sal);
    } else {
      this.punti(D);
    }

    this.direzioni();

    if (!D.sal) {
      this.impalcato();
    }

    const fa = grigliaQuote(PIOPPO.far);
    this.near = grigliaQuote(D.near, true);
    this.far = (x, z) => fa(x + fx, z + fz);

    if (D.sal) {
      let k = this.x.map((x, i) => this.dem(x, this.z[i]) - this.y[i]);

      for (let r = 0; r < 3; r++) {
        k = k.map((v, i) => (k[Math.max(0, i - 1)] + v + k[Math.min(this.N - 1, i + 1)]) / 3);
      }

      this.sc = k;
    }
  }

  direzioni() {
    const n = (this.N = this.x.length);

    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 2);
      const b = Math.min(n - 1, i + 2);
      this.h.push(Math.atan2(this.z[b] - this.z[a], this.x[b] - this.x[a]));
    }
  }

  punti(D) {
    const n = (D.x.length - 1) * 2 + 1;
    this.A = D.a;

    for (let i = 0; i < n; i++) {
      const k = i >> 1;
      const f = (i & 1) / 2;
      const g = a => (f ? (a[k] + a[k + 1]) / 2 : a[k]);
      this.x.push(g(D.x));
      this.z.push(g(D.z));
      this.y.push(g(D.y));
    }
  }

  // SS624 oltre l'arrivo: le quote del terreno scendono nel vallone, ma il viadotto vero sale con
  // pendenza costante. Si tocca solo dopo i 620 m
  impalcato() {
    const i0 = (620 + this.A) / 5;
    const i1 = (1105 + this.A) / 5;
    const y0 = this.y[i0];
    const g0 = (this.y[i0] - this.y[i0 - 2]) / 10;
    const g = (this.y[i1] - y0 - g0 * 40) / (1105 - 620 - 40);
    const d = [];
    let y = y0;

    for (let i = i0 + 1; i < this.N0(); i++) {
      const s = (i - i0) * 5;

      if (i <= i1) {
        y += 5 * lerp(g0, g, clamp(s / 80, 0, 1));
        d.push(y);
      } else {
        d.push(this.y[i] + y - this.y[i1]);
      }
    }

    d.forEach((v, k) => (this.y[i0 + 1 + k] = v));
  }

  N0() {
    return this.x.length;
  }

  // trincea prima dell'arrivo: altezza dei muri ai lati (misurata sulle foto aeree)
  taglio(s) {
    const k = (a, b) => {
      const t = clamp((s - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };

    return this.def.id === 'drag'
      ? 5.35 * (0.5 * k(536, 548) + 0.5 * k(548, 574)) * (1 - k(612, 654))
      : 0;
  }

  ix(s) {
    const u = clamp((s + this.A) / this.ds, 0, this.N - 1.001);
    return [u | 0, u % 1];
  }

  Y(s) {
    const [i, t] = this.ix(s);
    return lerp(this.y[i], this.y[i + 1], t);
  }

  grade(s) {
    return (this.Y(s + 6) - this.Y(s - 6)) / 12;
  }

  curv(s) {
    const [i] = this.ix(s);
    const a = Math.max(0, i - 3);
    const b = Math.min(this.N - 1, i + 3);
    return angD(this.h[b], this.h[a]) / ((b - a) * this.ds);
  }

  at(s, d = 0) {
    const [i, t] = this.ix(s);
    const h = this.h[i] + angD(this.h[i + 1], this.h[i]) * t;
    return {
      x: lerp(this.x[i], this.x[i + 1], t) - Math.sin(h) * d,
      z: lerp(this.z[i], this.z[i + 1], t) + Math.cos(h) * d,
      h,
      y: this.Y(s),
    };
  }

  loc(x, z) {
    let b = 0;
    let m = 1e9;

    for (let i = 0; i < this.N; i += 3) {
      const q = (x - this.x[i]) ** 2 + (z - this.z[i]) ** 2;

      if (q < m) {
        m = q;
        b = i;
      }
    }

    const h = this.h[b];
    const dx = x - this.x[b];
    const dz = z - this.z[b];
    return {
      s: b * this.ds - this.A + dx * Math.cos(h) + dz * Math.sin(h),
      d: -dx * Math.sin(h) + dz * Math.cos(h),
    };
  }

  via(s) {
    const k = (a, b, c, d) => clamp((s - a) / b, 0, 1) * clamp((c - s) / d, 0, 1);
    return this.def.id === 'drag' ? k(661, 8, 1190, 20) : 0;
  } // tratto in viadotto

  dem(x, z) {
    const n = this.near(x, z);
    return n == null ? this.far(x, z) - this.D.quota : n;
  }

  // Linea. La strada sta su una mensola tagliata nel fianco: le quote danno la forma del pendio, la
  // salita viene dalla tendenza.
  // Bordo della mensola: più largo allo spiazzo della partenza (sinistra), al casello (destra) e
  // allo sterrato in fondo
  mens(s, d) {
    const k = (a, b, c, e) => {
      const m = x => {
        x = clamp(x, 0, 1);
        return x * x * (3 - 2 * x);
      };

      return m((s - a) / b) * m((c - s) / e);
    };

    return d < 0
      ? 4.5 + 12 * k(-24, 8, 22, 9) + 9 * k(652, 12, 706, 14)
      : 3.75 + (s < 60 ? 21.5 * k(-9, 4, 46, 5) : 0);
  }

  gal(s) {
    const g = this.D.gal;
    return s > g[1] ? s - g[1] : s < g[0] ? g[0] - s : 0;
  } // metri dentro la galleria

  pendio(x, z, q) {
    const s = q.s;
    const y = this.Y(s);
    const a = Math.abs(q.d);
    const sm = k => k * k * (3 - 2 * k);
    const [i, t] = this.ix(s);

    const n =
      this.dem(x, z) - lerp(this.sc[i], this.sc[i + 1], t) * (1 - sm(clamp((a - 70) / 180, 0, 1)));

    if (this.gal(s) > 0) {
      return a < 16 ? Math.max(n, y + 6.7 - Math.max(0, a - 7) * 0.6) : n;
    }

    const k = a - this.mens(s, q.d);
    return k <= 0 ? y - 0.12 : clamp(n, y - 0.12 - k * 1.05, y - 0.12 + k * 1.45);
  }

  // vista dall'alto fino a L metri: partenza a sinistra, arrivo a destra. s -> [metri in avanti,
  // metri a sinistra]
  pianta(L) {
    const a = this.at(0);
    const b = this.at(L);
    const n = Math.hypot(b.x - a.x, b.z - a.z);
    const u = (b.x - a.x) / n;
    const v = (b.z - a.z) / n;
    return Object.assign(
      s => {
        const p = this.at(s);
        const x = p.x - a.x;
        const z = p.z - a.z;
        return [x * u + z * v, x * v - z * u];
      },
      { n },
    );
  }

  // velocità massima (m/s) in ogni punto perché la gomma tenga in curva, frenata compresa. lat,
  // fre: accelerazioni disponibili in m/s²
  lim(lat, fre) {
    const c = (this.lc ||= {});
    const k = Math.round(lat * 20) + '_' + Math.round(fre * 20);
    let v = c[k];

    if (!v) {
      v = c[k] = new Float32Array(this.N);

      for (let i = this.N - 1; i >= 0; i--) {
        const q = lat / Math.max(1e-4, Math.abs(this.curv(i * 5 - this.A)));
        v[i] = i === this.N - 1 ? q : Math.min(q, v[i + 1] + 2 * fre * 5);
      }

      for (let i = 0; i < this.N; i++) {
        v[i] = Math.sqrt(v[i]);
      }
    }

    return s => {
      const [i, t] = this.ix(s);
      return lerp(v[i], v[i + 1], t);
    };
  }

  ground(x, z, q) {
    q = q || this.loc(x, z);

    if (this.D.sal) {
      return this.pendio(x, z, q);
    }

    const y = this.Y(q.s);
    const a = Math.abs(q.d);
    const sm = k => k * k * (3 - 2 * k);
    const e = this.dem(x, z);
    const H = this.taglio(q.s);

    const n =
      H > 0.02 && a > 7.35
        ? lerp(y + H, e, sm(clamp((a - 16) / 34, 0, 1)))
        : lerp(y - 0.12, e, sm(clamp((a - 7.5) / 30, 0, 1)));

    const v = this.via(q.s);
    return v
      ? lerp(
          n,
          Math.min(
            e,
            y -
              9 -
              5 * clamp((q.s - 690) / 70, 0, 1) * clamp((980 - q.s) / 90, 0, 1) +
              Math.min(8, Math.max(0, a - 35) * 0.15),
          ),
          v,
        )
      : n;
  }
}

// numero fra 0 e 1 che cambia con dolcezza da un posto all'altro, sempre lo stesso per lo stesso
// posto
const caso2 = (i, j) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const rumore = (x, z) => {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const m = t => t * t * (3 - 2 * t);
  const u = m(x - i);
  const v = m(z - j);
  return lerp(
    lerp(caso2(i, j), caso2(i + 1, j), u),
    lerp(caso2(i, j + 1), caso2(i + 1, j + 1), u),
    v,
  );
};

// Pista fatta con l'editor: il terreno segue la strada, poi scende o sale come dice il file
class PistaLibera extends DragRoad {
  misura(D) {
    const { x, z, y, a, raggio } = D.tracciato;
    this.x = x;
    this.z = z;
    this.y = y;
    this.A = a;
    this.raggio = raggio;
    this.direzioni();
    // lontano dalla strada conta solo la tendenza: così il terreno non fa gradini dove due tratti
    // sono alla stessa distanza
    const n = x.length - 1;
    const L = Math.hypot(x[n] - x[0], z[n] - z[0]) || 1;
    this.u = [(x[n] - x[0]) / L, (z[n] - z[0]) / L];
    this.g = (y[n] - y[0]) / L;
    // strada con i tornanti: passa accanto a se stessa, quindi serve più precisione
    this.torna = raggio < 60;

    if (this.torna) {
      this.passo = 2.5;
      this.h = x.map((_, i) => {
        const p = Math.max(0, i - 1);
        const q = Math.min(n, i + 1);
        return Math.atan2(z[q] - z[p], x[q] - x[p]);
      });
    }

    // carreggiate accanto alla strada: distanza dal centro in ogni punto, negativa a sinistra
    this.accanto = (D.strada.accanto || []).map(c => ({
      ...c,
      da: c.punti[0][0],
      a: c.punti.at(-1)[0],
      dove: quotaPerPunti(c.punti),
    }));
    // fin dove il terreno resta in piano con la strada, a sinistra e a destra. Ai capi di una
    // carreggiata si restringe poco per volta
    this.piani = [-1, 1].map(lato => {
      const largo = x.map((_, i) => {
        const s = i * 5 - a;
        const bordi = this.accanto
          .filter(c => s >= c.da && s <= c.a && Math.sign(c.dove(s)) === lato)
          .map(c => Math.abs(c.dove(s)) + c.w / 2 + 5);
        return Math.max(this.hw + 1.2, ...bordi);
      });

      for (let i = 1; i <= n; i++) {
        largo[i] = Math.max(largo[i], largo[i - 1] - 2);
        largo[n - i] = Math.max(largo[n - i], largo[n - i + 1] - 2);
      }

      return largo;
    });

    // rilievo vero: quote del terreno, e quanto se ne scosta la strada in ogni punto
    if (D.terreno.rilievo) {
      this.ril = grigliaQuote(D.terreno.rilievo);
      this.sc = x.map((v, i) => y[i] - this.ril(v, z[i]));
    }
  }

  // metri in piano dal centro della strada, dal lato di d
  piano(s, d) {
    const [i, t] = this.ix(s);
    const largo = this.piani[d > 0 ? 1 : 0];
    return lerp(largo[i], largo[i + 1], t);
  }

  // vero sull'asfalto di una carreggiata accanto, più il margine
  suAccanto({ s, d }, margine = 0) {
    return this.accanto.some(
      c => s > c.da && s < c.a && Math.abs(c.dove(s) - d) < c.w / 2 + margine,
    );
  }

  curv(s) {
    if (!this.torna) {
      return super.curv(s);
    }

    const [i] = this.ix(s);
    const a = Math.max(0, i - 2);
    const b = Math.min(this.N - 1, i + 2);
    return angD(this.h[b], this.h[a]) / ((b - a) * this.ds);
  }

  // nei tornanti cinque metri di strada non sono un pezzo dritto: si passa da un punto all'altro
  // con una curva
  at(s, d = 0) {
    if (!this.torna) {
      return super.at(s, d);
    }

    const [i, t] = this.ix(s);
    const [h0, h1] = [this.h[i], this.h[i + 1]];
    const h = h0 + angD(h1, h0) * t;
    const u = 1 - t;
    const tra = (p, q, m, n) =>
      p * (1 + 2 * t) * u * u +
      m * this.ds * t * u * u +
      q * t * t * (3 - 2 * t) -
      n * this.ds * t * t * u;
    return {
      x: tra(this.x[i], this.x[i + 1], Math.cos(h0), Math.cos(h1)) - Math.sin(h) * d,
      z: tra(this.z[i], this.z[i + 1], Math.sin(h0), Math.sin(h1)) + Math.cos(h) * d,
      h,
      y: this.Y(s),
    };
  }

  loc(x, z) {
    if (!this.torna) {
      return super.loc(x, z);
    }

    // il punto della strada più vicino si cerca solo fra quelli possibili per quel riquadro di 40 m
    const LATO = 40;
    const [i, j] = [Math.floor(x / LATO), Math.floor(z / LATO)];
    const vicini = ((this.zone ||= {})[i + '_' + j] ||= this.zona(
      (i + 0.5) * LATO,
      (j + 0.5) * LATO,
    ));
    let b = 0;
    let m = 1e18;

    for (const k of vicini) {
      const q = (x - this.x[k]) ** 2 + (z - this.z[k]) ** 2;

      if (q < m) {
        m = q;
        b = k;
      }
    }

    // poi due passi verso il punto più vicino della curva
    let s = b * this.ds - this.A;
    let d = 0;

    for (let k = 0; k < 3; k++) {
      const p = this.at(s);
      const [dx, dz] = [x - p.x, z - p.z];
      const [c, n] = [Math.cos(p.h), Math.sin(p.h)];
      d = dz * c - dx * n;

      if (k < 2) {
        const capo = b === 0 || b === this.N - 1;
        const passo = (dx * c + dz * n) / Math.max(0.5, 1 - this.curv(s) * d);
        s += capo ? passo : clamp(passo, -4, 4);
      }
    }

    // lontano dalla strada conta la distanza vera
    return { s, d: Math.sign(d || 1) * Math.max(Math.abs(d), Math.sqrt(m) - 3) };
  }

  zona(x, z) {
    const D = this.x.map((v, i) => Math.hypot(v - x, this.z[i] - z));
    const limite = Math.min(...D) + 58;
    return D.flatMap((v, i) => (v < limite ? [i] : []));
  }

  taglio() {
    return 0;
  }

  via() {
    return 0;
  }

  dem(x, z) {
    return this.ground(x, z);
  }

  ground(x, z, q) {
    q = q || this.loc(x, z);
    const { sinistra = 0, destra = 0, colline = 0 } = this.D.terreno;
    const sm = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
    const y = this.Y(q.s);
    const k = Math.abs(q.d) - this.piano(q.s, q.d);

    if (k <= 0) {
      return y - 0.12;
    }

    if (this.ril) {
      const [i, t] = this.ix(q.s);
      const n =
        this.ril(x, z) +
        lerp(this.sc[i], this.sc[i + 1], t) * (1 - sm(k / 70)) +
        colline * sm((k - 6) / 50) * (rumore(x / 47 + 9, z / 47) - 0.5);
      // accanto a una strada larga la scarpata è dolce: più alta è, più si allunga
      const scarpata = this.accanto.length ? 9 + Math.abs(n - y) * 1.6 : 9;
      return lerp(y - 0.12, n, sm(k / scarpata));
    }

    const piano = this.y[0] + this.g * ((x - this.x[0]) * this.u[0] + (z - this.z[0]) * this.u[1]);
    const n =
      lerp(y, piano, sm((k - 50) / 220)) +
      (q.d > 0 ? destra : sinistra) * (1 - Math.exp(-k / 40)) +
      colline *
        sm((k - 8) / 90) *
        ((rumore(x / 150, z / 150) - 0.5) * 1.5 + (rumore(x / 47 + 9, z / 47) - 0.5) * 0.5);
    return lerp(y - 0.12, n, sm(k / 12));
  }
}
