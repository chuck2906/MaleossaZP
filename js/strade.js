// Le strade della drag race, tutte da luoghi reali. "drag" è la SS624 allo svincolo di Pioppo,
// "linea" è Via Ferrovia Est.
// sez: sezione della strada se diversa dalla statale (hw mezza larghezza, cor centro corsia, bor
// limite del bordo, riga riga bianca, inv soglia di invasione).
// curve: le curve vere limitano la velocità. frena: frenata automatica dopo il traguardo. fine:
// dove stanno le barriere di fondo
// temp: media in °C (dt: escursione), alt: quota in metri, um: umidità minima e massima, vento:
// [medio, variazione] in m/s, tra: vento di traverso, mu: aderenza del fondo, dist: traguardi
const DRAGDEF = {
  id: 'drag',
  name: 'Ponte a Ponte',
  breve: 'Ponte a Ponte',
  place: 'Altofonte (PA)',
  temp: 24,
  dt: 10,
  alt: 250,
  bump: 0.25,
  um: [35, 85],
  vento: [0, 4.2],
  tra: 1,
  mu: 1,
  dist: [150, 201, 402, 605],
  sky: ['#2a66b4', '#e9d9bf'],
  sunC: '#ffdcae',
  sun: [-0.75, 0.36, 0.45],
  hemi: '#8f8166',
  // luce del nuovo motore grafico: cielo a mezza altezza, forza del sole, del cielo e della mappa
  // dei riflessi, colori di terra e alberi che si riflettono
  luce: {
    medio: '#9dbbd8',
    sole: 3.9,
    cielo: 1.75,
    env: 1.1,
    esp: 1.06,
    terra: '#8d7a52',
    bosco: '#4c5836',
    foschia: [30, 2300],
  },
  d: 'Salita vera, verso il viadotto. Si parte sotto il cavalcavia.',
  f: 'Quote: Mapzen/AWS Terrain Tiles. Case, vegetazione e tracciato ricavati da foto aeree Esri.',
};

const LINEADEF = {
  id: 'linea',
  name: 'Linea',
  breve: 'Linea',
  place: 'Altofonte (PA)',
  temp: 22,
  dt: 9,
  alt: 450,
  bump: 0.4,
  um: [40, 85],
  vento: [0, 2.6],
  tra: 0.5,
  mu: 0.985,
  dist: [150, 201, 402, 497],
  sky: ['#2f74c4', '#dfe3dc'],
  sunC: '#ffe0b4',
  sun: [-0.8, 0.52, -0.24],
  hemi: '#6f7448',
  sez: { hw: 3, cor: 1.4, bor: 2.65, riga: 2.3, inv: 0.1 },
  curve: 1,
  frena: 0.8,
  fine: 716,
  luce: {
    medio: '#a6c3dc',
    sole: 4.3,
    cielo: 1.9,
    env: 1,
    esp: 1.1,
    terra: '#7d6644',
    bosco: '#3c4f2a',
    foschia: [30, 2500],
  },
  d:
    'Via Ferrovia Est, la vecchia ferrovia nella pineta. Stretta, in salita e con due ' +
    'curve vere: con i motori grossi si chiude il gas.',
  f:
    'Strada, gallerie e case: © OpenStreetMap contributors (ODbL) e Overture Maps. ' +
    'Quote: Mapzen/AWS Terrain Tiles, con salita media stimata. Vegetazione ricavata da ' +
    'foto aeree Esri. Larghezza: relazione della Città Metropolitana di Palermo.',
};

const RETTI = [DRAGDEF, LINEADEF];
const DRAGLEN = { 150: '150 m', 201: '1/8 di miglio', 402: '1/4 di miglio' };
const distN = d => DRAGLEN[d] || 'Tutto, ' + String(d).replace(/(\d)(\d{3})$/, '$1.$2') + ' m';
const strada = id => RETTI.find(r => r.id === id) || DRAGDEF;

// Distanza scelta, se quella strada ce l'ha; altrimenti la più vicina
const distPer = (D, d) =>
  D.dist.includes(d) ? d : D.dist.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));

const vie = {};
const via3d = D => vie[D.id] || (vie[D.id] = new DragRoad(D)); // tracciati già calcolati
const pendenza = (D, d) => via3d(D).Y(d) / d;

const u16 = b => {
  const s = atob(b);
  const a = new Uint16Array(s.length / 2);

  for (let i = 0; i < a.length; i++) {
    a[i] = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8);
  }

  return a;
};

// d positivo = lato destro nel senso di marcia (corsia del giocatore). s = 0 alla partenza
class DragRoad {
  constructor(def = DRAGDEF) {
    const D = (this.D = def.id === 'linea' ? LINEA : PIOPPO);
    const [fx, fz] = D.far.length ? D.far : [0, 0];
    this.def = def;
    this.ds = 5;
    Object.assign(this, { hw: 5.6, cor: 2.6, bor: 5.75, riga: 4.9, inv: 0.25 }, def.sez);
    this.x = [];
    this.z = [];
    this.y = [];
    this.h = [];

    if (D.sal) {
      this.A = D.a;
      this.x = D.x;
      this.z = D.z;
      this.y = D.x.map((_, i) => (i * 5 - D.a) * D.sal);
    } else {
      this.punti(D);
    }

    const n = (this.N = this.x.length);

    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 2);
      const b = Math.min(n - 1, i + 2);
      this.h.push(Math.atan2(this.z[b] - this.z[a], this.x[b] - this.x[a]));
    }

    if (!D.sal) {
      this.impalcato();
    }

    const g = (o, cl) => {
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

    const fa = g(PIOPPO.far);
    this.near = g(D.near, true);
    this.far = (x, z) => fa(x + fx, z + fz);

    if (D.sal) {
      let k = this.x.map((x, i) => this.dem(x, this.z[i]) - this.y[i]);

      for (let r = 0; r < 3; r++) {
        k = k.map((v, i) => (k[Math.max(0, i - 1)] + v + k[Math.min(this.N - 1, i + 1)]) / 3);
      }

      this.sc = k;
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
