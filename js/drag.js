// Drag race: gara, sfide a soldi e tabellone. Le strade sono in js/strade.js, i paesaggi in
// js/scena.js.
const DWHY = [
  'Fermo',
  'Partenza anticipata',
  'Invasione di corsia',
  'Caduta!',
  'Ribaltato!',
  'Ritirato',
  'Motore rotto',
  'Valori non validi',
];

// Sfidanti a soldi: stesso modello di motore e trasmissione del giocatore, regolati dal meccanico
const sfC = {};

function sfScooter(r) {
  const D = strada(UI.dr.st);
  const k = r.id + D.id + distPer(D, UI.dr.dist);

  if (!sfC[k]) {
    const m = { ...START, ...r.m };
    sfC[k] = calc(m, autoSetup(m, D), D);
  }

  return sfC[k];
}

// Un passo di fisica su strada: stessa funzione per giocatore, rivali e quota. o: comandi e pilota;
// g: aderenza del giorno; w: vento
const suStrada = (c, X, o, M, gr, w, h, g = 1) => {
  const v = X.v;
  const a = c.grip * M.grip * g * 0.9;
  return passo(
    c,
    X,
    {
      ter: g,
      ade: F => a * (G * 0.6 + 0.5 * Math.min(F, 11)),
      res:
        aria((0.52 - 0.1 * (X.tuck ?? 1)) * c.cx, v + (v > 1 ? w : 0), M) / c.mass +
        0.18 +
        G * Math.sin(Math.atan(gr)),
      ...o,
    },
    h,
  );
};

// Condizioni del giorno: vento lungo la strada (m/s, positivo se contrario) e di traverso, aria e
// asfalto. La pressione scende con la quota. Densità relativa a 26 °C e 1013 hPa
function giornata(r, D = strada(UI.dr.st)) {
  const temp = Math.round(D.temp + (r() * 2 - 1) * D.dt);
  const hpa = Math.round((1000 + r() * 25) * Math.pow(1 - 2.25577e-5 * D.alt, 5.2559));
  const um = Math.round(lerp(D.um[0], D.um[1], r()));
  const asf = Math.round(temp + 4 + r() * 20);
  const [m, x] = D.vento;
  const w = (m && r() < 0.5 ? -1 : 1) * m + (r() + r() - 1) * x + (m ? 0 : 0.4);
  const tr = (r() * 2 - 1) * D.tra;

  const ro = (t, p, u) => {
    const e = (u / 100) * 6.112 * Math.exp((17.67 * t) / (t + 243.5));
    return (p - 29 - 0.378 * e) / (t + 273.15);
  };

  return {
    temp,
    hpa,
    um,
    asf,
    w,
    tr,
    dens: ro(temp, hpa, um) / ro(26, 1013, 55),
    grip: clamp(1.015 - 0.00009 * Math.pow(asf - 44, 2), 0.93, 1.015) * D.mu,
  };
}

const aria = (cda, v, M) => 0.5 * 1.2 * M.dens * cda * v * Math.abs(v);

const meteo = M =>
  `` +
  (Math.abs(M.w) < 0.4
    ? 'Vento quasi assente'
    : `Vento ${Math.round(Math.abs(M.w) * 3.6)} km/h ${M.w > 0 ? 'contro' : 'a favore'}`) +
  `, ${M.temp} °C, ${M.hpa} hPa, umidità ${M.um}%. Asfalto a ${M.asf} °C: ` +
  (M.grip > 1
    ? 'tiene bene'
    : M.grip > 0.97
      ? 'tiene'
      : M.asf > 44
        ? 'è scivoloso, troppo caldo'
        : 'è freddo, tiene poco') +
  `.`;

// Due scooter uguali non rendono mai allo stesso modo: motore, presa della frizione a terra,
// raffiche sulla propria corsia
const varia = r => ({
  p: 1 + (r() + r() - 1) * 0.022,
  g: 1 + (r() + r() - 1) * 0.05,
  f: r() * 6.3,
  h: r() * 6.3,
});

const vento = (M, a, t) =>
  M.w + (0.5 + Math.abs(M.w) * 0.3) * (Math.sin(t * 1.1 + a.f) * 0.6 + Math.sin(t * 0.37 + a.h));

// Velocità che uno scooter può tenere in ogni punto di una strada con curve vere; i piloti lasciano
// un piccolo margine
const curvaLim = (T, c, M, g = 1) => {
  const m = c.grip * 0.9 * M.grip * g * G * 0.95;
  return T.lim(m * 0.94, Math.min(c.brake * 9.6, m) * 0.65);
};

const sfT = new WeakMap();

function sfTempo(c, k, dist) {
  const D = strada(UI.dr.st);
  const T = via3d(D);
  const M = UI.met();
  const o = sfT.get(c);

  if (o && o.M === M && o.d === dist && o.k === k && o.D === D) {
    return o.t;
  }

  const X = inizio(c);
  const u = { thr: 1, aiuto: 0, pow: k * M.dens };
  const L = D.curve && curvaLim(T, c, M);
  let s = 0;
  let t = 0;

  while (s < dist && t < 600) {
    if (L) {
      X.v = Math.min(X.v, L(s));
    }

    const h = X.att && t > 0.8 && X.pitch <= 0 ? 0.05 : 1 / 60;
    X.tuck = X.v > 12 ? 1 : 0;
    suStrada(c, X, u, M, T.grade(s), M.w, h);
    s += X.v * h;
    t += h;
  }

  sfT.set(c, { M, D, k, d: dist, t });
  return t;
}

// Quota: probabilità di vittoria stimata dai due scooter, con una partenza umana normale. Il banco
// tiene il 6%
function quota(r, mio) {
  const D = strada(UI.dr.st);
  const d = distPer(D, UI.dr.dist);
  const io = mio || calc(S.mount, getAdj(D.id), D);
  const me = sfTempo(io, 0.97, d) + 0.42 + (io.tur ? 0.12 : 0);
  const lui = sfTempo(sfScooter(r), r.k, d) + 0.27 + (1 - r.k) * 2;
  const p = 1 / (1 + Math.exp((me - lui) / (0.35 + 0.0011 * d)));
  return (
    Math.round(
      clamp(1 + (0.94 / p - 1) * 1.25, r.max <= 3000 ? 1.5 : r.max <= 6000 ? 1.3 : 1.15, 6) * 20,
    ) / 20
  );
} // il minimo tiene viva la vincita anche contro chi è più lento

// Pilota del tabellone: motore e trasmissione dello sfidante più vicino per potenza, con i cavalli
// che servono per il tempo previsto dal suo livello.
// cv e lim: potenza e spinta massima in partenza che definiscono il livello
const rivC = {};

function rivale(cv, lim, D) {
  const id = [cv.toFixed(1), lim.toFixed(1), D.id].join();

  if (rivC[id]) {
    return rivC[id];
  }

  let b = null;
  let d = 1e9;
  let v = 0;
  let s = 0;
  let t = 0;

  for (const r of SFIDANTI) {
    if (!is4(r.m.m)) {
      const m = { ...START, ...r.m };
      const x = Math.abs(Math.log(calc(m, baseSetup(m, D), D).P / cv));

      if (x < d) {
        d = x;
        b = r;
      }
    }
  }

  while (s < 402 && t < 60) {
    v += (Math.min(lim, (cv * CV) / Math.max(v, 7) / 150) - (0.252 * v * v) / 150 - 0.18) * 0.02;
    s += v * 0.02;
    t += 0.02;
  }

  const o = sfScooter(b);
  const g = rapporti({ ...o, curve: r => (o.curve(r) * cv) / o.P }, D, b.m.m || 'zip');

  const fa = p => ({
    ...o,
    P: p,
    curve: r => (o.curve(r) * p) / o.P,
    lo: o.vlo * g.r,
    hi: o.vhi * g.r,
  });

  let a = cv * 0.6;
  let z = cv * 1.7;

  for (let i = 0; i < 9; i++) {
    const m = (a + z) / 2;
    const c = fa(m);

    if (tempo(c, 402, 0, 0, 1 / 30).t > t) {
      a = m;
    } else {
      z = m;
    }
  }

  return (rivC[id] = fa((a + z) / 2));
}

const _fu = new THREE.Vector3();
const _io = new THREE.Vector3();

class Drag {
  constructor(o) {
    GFX.gara();
    Object.assign(
      this,
      { mode: 'drag', assist: S.opt.assist, ended: false, bikes: [], fx: {}, track: 'drag' },
      o,
    );

    // con un maxi i piloti corrono con lo stesso modello, preparato secondo il livello
    const foes = []
      .concat(this.foe || [])
      .slice(0, 2)
      .map(f => {
        if (this.net || f.m || !is4(S.mount.m)) {
          return f;
        }

        const l = this.diff || S.diff;
        return {
          ...f,
          id: f.id + S.mount.m + l,
          m: RIV4(S.mount.m, l),
          k: 0.93 + 0.07 * clamp((f.skill - 0.94) / 0.06, 0, 1),
        };
      });

    const D = (this.def = strada(this.st));
    const T = (this.T = via3d(D));
    const q = GFX.q;
    // in tre: corsie più strette, la mia sempre a destra. cor: centro della mia corsia, inv: dove
    // comincia quella accanto
    this.a3 = foes.length === 2;
    this.cor = this.a3 ? (T.hw < 5 ? 1.75 : 2.7) : T.cor;
    this.inv = this.a3 ? this.cor / 2 : T.inv;
    this.rnd = mulberry((Math.random() * 1e9) | 0);
    const s = (this.scene = new THREE.Scene());
    const L = LUCE2 && D.luce;
    s.fog = new THREE.Fog(D.sky[1], ...(L ? L.foschia : [260, 2300]));
    this.sunV = new THREE.Vector3(...D.sun).normalize();
    s.add(new THREE.HemisphereLight(L ? L.medio : D.sky[1], D.hemi, L ? L.cielo : 1.5));
    GFX.r.toneMappingExposure = L ? L.esp : 1.06;

    if (L && q && Finale.puo(GFX.r)) {
      this.eff = new Finale(GFX.r, q);
      s.fog.far *= 1.75;
      s.fog.color.multiplyScalar(1.12);
    }

    if (L) {
      this.omb = new Ombre(s, this.sunV, D.sunC, L.sole, q);
      this.cieloT = Luce.bozza(D, GFX.r, [1024, 2048, 4096][q]);
      this.envT = Luce.riflessi(D, this.cieloT, GFX.r);
      s.environment = this.envT.texture;
    } else {
      const l = (this.sun = new THREE.DirectionalLight(D.sunC, 3.1));
      const ms = [1024, 2048, 2048][q];
      const e = q ? 34 : 20;
      l.castShadow = true;
      l.shadow.mapSize.set(ms, ms);
      Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 190 });
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.04;
      s.add(l, l.target);
      s.environment = garage.env;
    }

    this.boss = !!S.boss && S.bossOn !== false;
    this.mb = 1.2 + Math.random() * 5;
    this.met = this.net ? giornata(mulberry(this.rid), D) : UI.met();
    UI.dr.met = null;
    this.world(s, q);

    if (!L) {
      for (const m of Object.values(mats())) {
        m.envMapIntensity = 0.55;
      }
    }

    const mk = (look, me) => {
      const c = new Scooter(look, { tex: me ? 2048 : q ? 1024 : 512, lo: !me, rider: 1 });
      c.root.rotation.order = 'YXZ';
      s.add(c.root);
      return c;
    };

    this.setup = getAdj(D.id);
    this.c = calc(S.mount, this.setup, D);
    this.lm = Guardia.limite(S.mount, this.setup, D, this.dist, this.met);
    const P = (this.P = new Bike({ id: 'me', name: S.name, num: S.num }, mk(playerLook(), 1)));
    P.reset = () => {};
    P.thrT = 0;
    P.temp = 62;
    P.va = varia(this.rnd);
    P.pow = P.va.p * this.met.dens;
    P.psi = 0;
    P.peso = 0;
    inizio(this.c, P);
    P.rpm = 1900;
    P.bo = 0;
    this.bikes = [P];
    this.riv = [];

    for (const foe of foes) {
      if (this.net) {
        const p = foe;
        const b = new Bike({ id: p.id, name: p.look.name, num: p.look.num }, mk(p.look));
        Object.assign(b, { peer: p.id, boss: !!p.boss, cc: p.look.cc, remote: 1, L: [] });
        this.riv.push(b);
      } else if (foe.m) {
        const r = foe;

        const b = new Bike(
          r,
          mk({ f: r.f, r: r.r, c: r.c, num: r.num, name: r.name, m: r.m.m, np: senzaTarga(r.m) }),
        );

        b.c = sfScooter(r);
        b.k = r.k * (1 + (this.rnd() - 0.5) * 0.03);
        b.react = 0.2 + (1 - r.k) * 2 + this.rnd() * 0.14;
        const cil = part('cil', r.m.cil || 'orig');
        b.cc = cil.id === 'orig' ? 50 : cil.cc || 70;
        this.riv.push(b);
      } else {
        const r = foe;
        const b = new Bike(r, mk({ f: r.f, r: r.r, c: r.c, num: r.num, name: r.name }));
        const df = rivali(DIFF[this.diff || S.diff]);
        const k = (r.skill - 0.94) / 0.06;

        const [f0, f1] = { amatore: [0.68, 0.26], esperto: [0.92, 0.16], pro: [0.98, 0.14] }[
          this.diff || S.diff
        ] || [1, 0.1];

        const pw =
          df.p *
          ({ 94: 1.06, 100: 1.07, 115: 1.16 }[classe()] || 1) *
          (f0 + f1 * k) *
          (1 + (this.rnd() - 0.5) * 0.03);

        b.lim =
          { amatore: 4.2 + 1.5 * k, esperto: 6.2 + 0.8 * k, pro: 7.2 + 0.8 * k }[
            this.diff || S.diff
          ] || 7;
        b.c = rivale(pw, b.lim, D);

        if (b.lim > 6.9) {
          b.lim = 0;
        }

        b.k = 1;
        b.react =
          0.13 +
          (1 - r.cons) * 1.1 * this.rnd() +
          0.08 * this.rnd() +
          (this.diff === 'amatore' ? 0.12 : 0);
        b.cc = undefined;
        this.riv.push(b);
      }
    }

    this.bikes.push(...this.riv);
    this.R = this.riv[0];
    this.riv.forEach((b, i) => {
      b.cs = i ? 0 : -this.cor;
      b.mb = this.mb + i * 0.9;

      if (!this.net) {
        b.va = varia(this.rnd);
      }
    });

    for (const b of this.bikes) {
      b.wa = b.wn = 0;
      b.s = 0;
      b.d = b === P ? this.cor : b.cs;
      b.split = {};
      b.slide = 0;
      b.t0 = null;
      b.total = null;
      this.put(b);
    }

    this.tmax = Math.max(60, 30 + this.dist / 8);
    this.t = this.net ? -(4.6 + (this.rid % 17) / 10) : -(4.4 + this.rnd() * 1.6);
    this.L = 0;
    this.cm = S.opt.cam === 1 ? 1 : S.opt.cam;
    this.camH = P.h;
    this.key = UI.rkey(D, this.dist);
    this.record = S.drag?.[this.key];
    HUD.start(this);
    this.dt = [...document.querySelectorAll('#times dt')];
    this.dtx = this.dt.map(e => e.textContent);
    ['Tempo', '150 m', 'Record'].forEach((t, i) => (this.dt[i].textContent = t));
    document.body.classList.add('drag');
    Snd.init();
    Snd.tipo(voce());

    if (this.omb) {
      this.omb.lega(this.g, () => this.bikes.map(b => b.sc.root), this.T, this.dist);

      for (const b of this.bikes) {
        b.cont = contatto(b, this.eff);

        if (this.eff) {
          b.fari = accendi(b);
        }
      }

      this.regia = new Regia(this);
    }

    if (!this.regia?.c || this.net) {
      HUD.msg('Tieni freno e gas, lascia il freno al verde', '');
    }
  }

  put(b) {
    const p = this.T.at(b.s, b.d);
    b.x = p.x;
    b.z = p.z;
    b.y = p.y;
    b.h = p.h + (b.psi || 0);
  }

  msg(t, k = '') {
    HUD.msg(t, k);
  }

  world(s, q) {
    const K = this.attrezzi(s, q);
    this['m_' + this.def.id](K);
    this.allestisci(K);
  }

  attrezzi(s, q) {
    const T = this.T;
    const g = (this.g = new THREE.Group());
    const rnd = mulberry(624);
    const R = (a, b) => a + rnd() * (b - a);
    s.add(g);

    const tex = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };

    const noise = (x, w, h, n, cols, z) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = cols[(rnd() * cols.length) | 0];
        x.globalAlpha = R(0.05, 0.4);
        x.fillRect(rnd() * w, rnd() * h, R(1, z), R(1, z));
      }

      x.globalAlpha = 1;
    };

    const La = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });

    const mesh = (p, u, ix, mat, sh = 1) => {
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));

      if (u) {
        G.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      }

      G.setIndex(ix);
      G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat);
      m.receiveShadow = !!sh;
      g.add(m);
      return m;
    };

    if (this.cieloT) {
      g.add(Luce.cupola(this.def, this.cieloT, 1, 1, 1, this.eff ? 1 : 0));
    } else {
      Track.prototype.sky.call({ def: this.def }, g);
    }

    this.dome = g.children.at(-1);
    this.dome.scale.setScalar(1.9);
    const s0 = -T.A;
    const s1 = (T.N - 1) * 5 - T.A;

    const strip = (a, b, y, mat, uv, s2 = s0, s3 = s1, ya = 0) => {
      const p = [];
      const u = [];
      const ix = [];
      let n = 0;

      for (let v = s2; v <= s3 + 0.01; v += Math.min(5, Math.max(0.5, s3 - v || 5))) {
        const A = T.at(v, a);
        const B = T.at(v, b);
        const h = T.Y(v);
        p.push(A.x, h + y + ya, A.z, B.x, h + y, B.z);
        u.push(0, v / uv, 1, v / uv);

        if (n) {
          const k = n * 2;
          ix.push(k - 2, k, k - 1, k - 1, k, k + 1);
        }

        n++;

        if (v >= s3) {
          break;
        }
      }

      return mesh(p, u, ix, mat);
    };

    const at = tex(512, 1024, (x, w, h) => {
      x.fillStyle = '#55565a';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 26000, ['#303136', '#85868a', '#68696d', '#404146'], 3);

      for (const a of [0.17, 0.33, 0.67, 0.83]) {
        const l = x.createLinearGradient(w * (a - 0.08), 0, w * (a + 0.08), 0);
        l.addColorStop(0, 'rgba(25,25,28,0)');
        l.addColorStop(0.5, 'rgba(25,25,28,.4)');
        l.addColorStop(1, 'rgba(25,25,28,0)');
        x.fillStyle = l;
        x.fillRect(0, 0, w, h);
      }

      x.strokeStyle = 'rgba(22,22,25,.32)';

      for (let i = 0; i < 4; i++) {
        x.lineWidth = R(1, 2.4);
        x.beginPath();
        let a = R(0, w);
        x.moveTo(a, 0);

        for (let y = 0; y < h; y += 60) {
          x.lineTo((a += R(-22, 22)), y);
        }

        x.stroke();
      }
    });

    const con = tex(256, 256, (x, w, h) => {
      x.fillStyle = '#b3aea2';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 4000, ['#8d887b', '#cfcabd', '#77736a'], 6);
    });

    const asf = new THREE.MeshStandardMaterial({
      map: at,
      roughness: 0.95,
      side: THREE.DoubleSide,
    });

    const bi = La('#f1f0ea', { side: THREE.DoubleSide });

    const gm = new THREE.MeshStandardMaterial({
      color: '#a9afb3',
      metalness: 0.55,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });

    const W = (geo, mat, x, y, z, ry = 0, sh = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = !!sh;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };

    const road = (L, wd, Yf, mat) => {
      const p = [];
      const u = [];
      const ix = [];
      const C = [];
      let l = 0;

      for (let i = 0; i < L.length - 1; i++) {
        const a = L[Math.max(0, i - 1)];
        const b = L[i];
        const c = L[i + 1];
        const d = L[Math.min(L.length - 1, i + 2)];
        const n = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / 6) | 0);

        for (let k = 0; k < n + (i === L.length - 2 ? 1 : 0); k++) {
          const t = k / n;

          const f = j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);

          C.push([f(0), f(1)]);
        }
      }

      C.forEach((c, i) => {
        const a = C[Math.max(0, i - 1)];
        const b = C[Math.min(C.length - 1, i + 1)];
        const h = Math.atan2(b[1] - a[1], b[0] - a[0]);

        if (i) {
          l += Math.hypot(c[0] - C[i - 1][0], c[1] - C[i - 1][1]);
        }

        c.push(h, l);
      });
      C.forEach((c, i) => {
        const h = c[2];
        const sn = (Math.sin(h) * wd) / 2;
        const cs = (Math.cos(h) * wd) / 2;
        const y = Yf(c, c[3] / l);
        c.push(y);
        p.push(c[0] + sn, y, c[1] - cs, c[0] - sn, y, c[1] + cs);
        u.push(0, c[3] / 12, 1, c[3] / 12);

        if (i) {
          const k = i * 2;
          ix.push(k - 2, k, k - 1, k - 1, k, k + 1);
        }
      });
      mesh(p, u, ix, mat);
      return C;
    };

    return { T, g, q, rnd, R, tex, noise, La, mesh, strip, asf, con, bi, gm, W, road, s0, s1 };
  }

  // allestimento: linee, semaforo, distanze, pubblico
  allestisci(K) {
    const { T, g, q, rnd, R, tex, noise, La, mesh, strip, asf, con, bi, gm, W, road, s0, s1 } = K;
    const PI = this.def.id === 'drag';
    const st = T.hw < 5;
    const Lr = st ? T.riga + 0.1 : 5;
    const Cs = st ? 4.2 : 7.5;
    const Pa = st ? 3.95 : 7;

    const ck = tex(256, 64, x => {
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 4; j++) {
          x.fillStyle = (i + j) % 2 ? '#111' : '#f6f6f6';
          x.fillRect(i * 16, j * 16, 16, 16);
        }
      }
    });

    strip(
      -Lr,
      Lr,
      0.016,
      La('#fff', { map: ck, side: THREE.DoubleSide }),
      1.2,
      this.dist,
      this.dist + 1.2,
    );
    strip(-Lr, Lr, 0.016, bi, 1, 0.62, 0.8);

    const sign = (v, t, sub) => {
      const S = tex(256, 160, x => {
        x.fillStyle = '#ff3b12';
        x.fillRect(0, 0, 256, 160);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 96px ' + FONT;
        x.fillText(t, 128, sub ? 92 : 114);

        if (sub) {
          x.font = '700 40px ' + FONT;
          x.fillText(sub, 128, 142);
        }
      });

      for (const e of [-1, 1]) {
        const p = T.at(v, e * Cs);

        if (PI && v > 96 && v < 214 && e < 0) {
          continue;
        }

        W(
          new THREE.PlaneGeometry(1.7, 1.05),
          La('#fff', { map: S }),
          p.x,
          p.y + 1.75,
          p.z,
          -p.h - Math.PI / 2,
        );
        W(
          new THREE.PlaneGeometry(1.7, 1.05),
          La('#8d9296'),
          p.x,
          p.y + 1.75,
          p.z,
          -p.h + Math.PI / 2,
        );
        W(box(0.07, 1.3, 0.07), gm, p.x, p.y + 0.6, p.z);
      }
    };

    for (const v of [50, 100, 150, 201, 300, 402, 500]) {
      if (v < this.dist) {
        sign(v, String(v));
      }
    }

    const arch = (v, t, bg) => {
      const p = T.at(v);
      const y = p.y;
      const A = new THREE.Group();

      const b = tex(1024, 96, x => {
        x.fillStyle = bg;
        x.fillRect(0, 0, 1024, 96);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 74px ' + FONT;
        x.fillText(t, 512, 74);
      });

      const pm = La('#1b1b1b');

      for (const e of [-1, 1]) {
        const m = new THREE.Mesh(box(0.35, 5, 0.35), pm);
        m.position.set(0, 2.5, e * Pa);
        m.castShadow = true;
        A.add(m);
      }

      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(Pa * 2 + 0.4, st ? 0.79 : 1.35),
        La('#fff', { map: b, side: THREE.DoubleSide }),
      );

      m.position.y = 4.75;
      m.rotation.y = -Math.PI / 2;
      A.add(m);
      A.position.set(p.x, y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
    };

    if (K.pas && this.dist === 605) {
      const { p, y } = K.pas;

      const b = tex(1024, 112, x => {
        x.fillStyle = '#d3151d';
        x.fillRect(0, 0, 1024, 112);
        x.fillStyle = '#fff';
        x.textAlign = 'center';
        x.font = 'italic 800 84px ' + FONT;
        x.fillText('ARRIVO  605 m', 512, 86);
      });

      const m = W(
        new THREE.PlaneGeometry(9.6, 1.05),
        La('#fff', { map: b, side: THREE.DoubleSide }),
        p.x - Math.cos(p.h) * 1.13,
        y + 0.42,
        p.z - Math.sin(p.h) * 1.13,
        -p.h - Math.PI / 2,
      );

      m.receiveShadow = false;
    } else {
      arch(this.dist, 'ARRIVO  ' + this.dist + ' m', '#d3151d');
    }

    // in tre il semaforo sta su un portale, una fila di luci sopra ogni corsia, e le corsie sono
    // segnate in giallo
    if (this.a3) {
      const p = T.at(9);
      const A = new THREE.Group();
      const bk = La('#17181a');

      const pz = (x, y, z, a, b, c) => {
        const m = new THREE.Mesh(box(a, b, c), bk);
        m.position.set(x, y, z);
        m.castShadow = true;
        A.add(m);
      };

      this.lamps = [];
      const cl = ['#ffb000', '#ffb000', '#ffb000', '#20e060', '#ff2010'];

      for (const e of [-1, 1]) {
        pz(0, 1.8, e * Pa, 0.2, 3.6, 0.2);
      }

      pz(0, 3.55, 0, 0.2, 0.2, Pa * 2 + 0.2);

      for (const l of [-this.cor, 0, this.cor]) {
        pz(-0.02, 3.2, l, 0.16, 0.36, 1.62);

        for (let i = 0; i < 5; i++) {
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.115, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#222' }),
          );

          m.position.set(-0.1, 3.2, l + (i - 2) * 0.31);
          A.add(m);
          this.lamps.push([m, cl[i], i, l > 0 ? 1 : -1]);
        }
      }

      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
      const gi = La('#f2c21a', { side: THREE.DoubleSide });

      for (const l of [-this.inv, this.inv]) {
        strip(l - 0.05, l + 0.05, 0.018, gi, 1, 0, this.dist);
      }
    } else {
      const p = T.at(9);
      const A = new THREE.Group();
      const bk = La('#17181a');
      const po = new THREE.Mesh(box(0.12, 2.5, 0.12), bk);
      po.position.y = 1.25;
      A.add(po);
      const bd = new THREE.Mesh(box(0.16, 1.75, 0.62), bk);
      bd.position.y = 1.65;
      A.add(bd);
      this.lamps = [];
      const cl = ['#ffb000', '#ffb000', '#ffb000', '#20e060', '#ff2010'];

      for (let i = 0; i < 5; i++) {
        for (const e of [-1, 1]) {
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.105, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#222' }),
          );

          m.position.set(-0.09, 2.33 - i * 0.34, e * 0.16);
          A.add(m);
          this.lamps.push([m, cl[i], i, e]);
        }
      }

      A.position.set(p.x, p.y, p.z);
      A.rotation.y = -p.h;
      g.add(A);
    }

    this.gente(K, K.posti(q ? 260 : 120));

    for (const v of [-34, Math.min(this.dist + 330, this.def.fine || 1e9)]) {
      for (let d = st ? -1.85 : -4.6; d < (st ? 2 : 5); d += 1.85) {
        const p = T.at(v, d);
        W(
          box(0.3, 0.8, 1.6),
          La(Math.round((d + (st ? 1.85 : 4.6)) / 1.85) % 2 ? '#d3151d' : '#f1f1ee'),
          p.x,
          p.y + 0.4,
          p.z,
          -p.h,
        );
      }
    }
  }

  light() {
    const t = this.t;

    const on = i =>
      i < 3
        ? t >= -1.5 + i * 0.5 && t < 0 && !this.foul
        : i === 3
          ? t >= 0 && t < 4 && !this.foul
          : 0;

    for (const [m, c, i, e] of this.lamps) {
      const o = e > 0 && this.foul ? i === 4 : e < 0 && this.foul ? i === 3 && t > -1.5 : on(i);
      m.material.color.set(o ? c : '#26282b');

      if (o && this.eff) {
        m.material.color.multiplyScalar(5);
      }
    }
  }

  acc(v, s) {
    return -(0.18 + G * this.T.grade(s));
  }

  start(b) {
    if (b.rt == null && b.s > 0.3) {
      b.rt = Math.max(0, this.t);
      b.t0 = this.t;
    }
  }

  mark(b, ps) {
    for (const d of [150, 201, 402, this.dist]) {
      if (d <= this.dist && ps < d && b.s >= d && !b.split[d]) {
        const f = (d - ps) / Math.max(1e-6, b.s - ps);
        b.split[d] = this.t - this.step * (1 - f) - (b.t0 ?? 0);

        if (d === this.dist) {
          b.done = true;
          b.total = b.split[d];
          b.tot = b.total + (b.rt || 0);
          b.vf = b.v * 3.6;
        } else if (b === this.P) {
          this.msg(distN(d) + ': ' + fmt(b.split[d]).slice(0, -1) + ' s');
        }
      }
    }
  }

  player(dt, I) {
    const P = this.P;
    const c = this.c;
    const T = this.T;
    const cu = this.def.curve;
    const fr = this.def.frena;
    const as = cu && P.done ? 0 : this.assist;
    let thr = P.rotto ? 0 : I.thr;
    let brk = I.brk;

    if (P.down > 0) {
      P.down -= dt;
      P.v = Math.max(0, P.v - 9 * dt);
      P.s += P.v * dt;
      P.thr = 0;
      P.rpm = 1900;
      P.att = 0;

      if (P.down <= 0 && !P.lost) {
        P.inv = 2;
      }

      this.put(P);
      return;
    }

    P.inv = Math.max(0, P.inv - dt);

    if (P.done || P.s > this.dist + 40) {
      thr = 0;

      if (as < 2 || P.s > this.dist + (fr ? 20 : 230)) {
        brk = Math.max(brk, P.v > 1 ? fr || 0.45 : 0.8);
      }
    }

    // curve vere: con tutti gli aiuti si chiude il gas da solo, altrimenti si avvisa per tempo
    this.cv = 0;

    if (cu && !P.done && !this.boss && P.v > 12) {
      const m = c.grip * 0.9 * this.met.grip * P.va.g * G * 0.95;
      const L = T.lim(m * (as === 0 ? 0.93 : 1), Math.min(c.brake * 9.6, m) * 0.7);
      const v = L(P.s);

      if (as === 0) {
        if (P.v > v) {
          thr = 0;
          brk = Math.max(brk, clamp((P.v - v) * 0.35, 0, 0.8));
        } else if (P.v > v - 1.2) {
          thr = Math.min(thr, 0.35);
        }
      }

      if (as === 0 ? P.v > v - 1.2 : P.v > Math.min(v, L(P.s + P.v * 0.3), L(P.s + P.v * 0.6))) {
        this.cv = 1;
      }
    }

    P.thr += clamp(thr - P.thr, -dt * 9, dt * 7);
    P.brk += clamp(brk - P.brk, -dt * 14, dt * 9);
    thr = P.thr;
    brk = P.brk;
    const held = (brk > 0.45 && P.v < 0.4) || (this.boss && this.t < 0);
    const gr = T.grade(P.s);
    const mu = c.grip * 0.9 * this.met.grip * P.va.g;
    const su = P.pitch > 0.02;
    // peso del pilota: graduale, da tutto indietro (-1) a tutto avanti (+1)
    P.peso += clamp(clamp(I.peso || 0, -1, 1) - P.peso, -dt * 3.5, dt * 3.5);
    const tk = thr > 0.8 && P.v > 12 && brk < 0.1 && !su && P.peso > -0.3 ? 1 : 0;
    P.tuck += (tk - P.tuck) * Math.min(1, dt * 4);
    // con l'anteriore alzato frena solo la ruota dietro
    suStrada(
      c,
      P,
      {
        thr,
        fermo: held,
        fre: su ? brk * 8 : brk * Math.min(c.brake * 9.6, mu * G * 0.95),
        peso: P.peso,
        aiuto: as,
        pow: P.pow * (P.duro ?? 1),
      },
      this.met,
      gr,
      P.v > 1 ? this.soffia(P) : 0,
      dt,
      P.va.g,
    );

    if (P.v > this.lm.v && !P.done && !P.lost && !this.boss) {
      P.lost = 1;
      P.v = 0;
      this.foul = 1;
      this.why = 'Valori non validi';
      this.msg('Valori non validi!', 'bad');
    }

    if (P.bot) {
      this.fx.hit = 1;
      P.bot = 0;
    }

    P.mus = P.pitch > 0 ? 0 : clamp(-brk * 0.06 * Math.min(1, P.v / 4), -0.08, 0);

    if (this.boss && P.pitch > 0.7) {
      P.pitch = 0.7;
      P.wv = Math.min(0, P.wv);
    }

    if (P.pitch > 1.15) {
      if (!P.done) {
        P.lost = 1;
      }

      this.fall('Ribaltato!');
    }

    if (P.cal > 150 && !P.cotta) {
      P.cotta = 1;
      this.msg('Frizione cotta: slitta e perde presa', 'bad');
    }

    // traiettoria: la strada curva appena, senza aiuti va seguita a mano
    // sulle curve vere, oltre il limite la gomma non gira più di così: si allarga e girare il
    // manubrio non serve
    const k = T.curv(P.s);
    const fuo = cu && !this.boss && !P.done && P.v * P.v * Math.abs(k) > mu * G * 0.95;
    const st = fuo && I.steer * k > 0 ? 0 : I.steer;
    P.psi +=
      (st * (su ? 0.16 : 0.55 / (1 + P.v * 0.035) + (cu ? Math.abs(k) * P.v * 1.1 : 0)) -
        k * P.v * (as === 0 || this.boss ? 0 : as === 1 ? 0.35 : 1)) *
      dt;

    {
      const ay = P.v * P.v * k;
      const lim = mu * G * 0.95;

      if (Math.abs(ay) > lim && !this.boss && !(cu && P.done)) {
        P.psi -= ((Math.sign(k) * (Math.abs(ay) - lim)) / P.v) * dt;
        P.slide = 0.12;
      } else {
        P.slide = 0;
      }
    }

    if (as && P.v > 4 && !this.boss) {
      P.psi +=
        this.met.tr *
        (as === 1 ? 0.35 : 0.6) *
        0.0045 *
        (1 + 0.6 * Math.sin(this.t * 0.9 + P.va.h)) *
        Math.min(1, P.v / 25) *
        dt;
    }

    P.psi *= 1 - Math.min(1, dt * (fuo ? 0.3 : st ? 1.2 : as === 0 ? 4 : as === 1 ? 2.2 : 0.5));

    if (as === 0 && !st) {
      P.psi += clamp((this.cor - P.d) * 0.02, -0.03, 0.03) * dt * 4;
    }

    P.psi = clamp(P.psi, -0.3, 0.3);
    P.lean +=
      (clamp(st * (su ? 0.16 : 0.28) * Math.min(1, P.v / 9), -0.4, 0.4) - P.lean) *
      Math.min(1, dt * 7);
    P.st = su ? 0 : st * 0.05;
    const ps = P.s;
    P.s += P.v * Math.cos(P.psi) * dt;
    P.d += P.v * Math.sin(P.psi) * dt;

    if (P.d > T.bor) {
      P.d = T.bor;

      if (P.psi * P.v > 3.2 && !this.boss) {
        this.fall('Caduta!');
      } else {
        P.psi = -Math.abs(P.psi) * 0.35;

        if (!this.boss) {
          P.v *= 0.985;
        }

        this.fx.hit = 1;
      }
    } else if (P.d < this.inv && this.boss && this.R) {
      P.d = this.inv;
      P.psi = Math.abs(P.psi) * 0.3;
    } else if (P.d < this.inv && !P.done && !P.lost && this.R) {
      P.lost = 1;
      this.why = 'Invasione di corsia';
      this.msg('Invasione di corsia!', 'bad');
    }

    if (P.d < -T.bor) {
      P.d = -T.bor;
      P.psi = Math.abs(P.psi) * 0.3;
    }

    if (
      !P.inv &&
      !this.boss &&
      this.riv.some(b => !b.remote && Math.abs(P.s - b.s) < 1.5 && Math.abs(P.d - b.d) < 0.65)
    ) {
      this.fall('Contatto!');
    }

    const tt = 48 + (c.heat + (this.met.temp - this.def.temp) * 0.35 - 48) * (0.45 + 0.6 * thr) + 3;
    P.temp += ((tt - P.temp) * dt) / 16;
    sforzo(P, c, dt, this);

    if (P.rotto && !P.lost) {
      P.lost = 1;
      this.why = 'Motore rotto';
    }

    if (this.t < 0 && P.s > 0.3 && !this.foul) {
      this.foul = 1;
      P.lost = 1;
      this.why = 'Partenza anticipata';
      this.msg('Partenza anticipata!', 'bad');
      Snd.beep(190, 0.7);
    }

    this.vm = Math.max(this.vm || 0, P.v * 3.6);
    this.start(P);
    this.put(P);

    if (!P.done) {
      this.mark(P, ps);

      if (P.done && !this.boss && P.total < this.lm.t) {
        P.lost = 1;
        this.foul = 1;
        this.why = 'Valori non validi';
        this.msg('Valori non validi!', 'bad');
      }
    }
  }

  fall(t) {
    const P = this.P;

    if (P.crash(P.lean < 0 ? -1 : 1)) {
      if (!P.done) {
        P.lost = 1;
        this.why = this.why || t;
      }

      this.fx.crash = 1;
      P.pitch = 0;
      P.wv = 0;
      P.mus = 0;
      this.msg(t, 'bad');
    }
  }

  // online: ognuno si vede nella corsia destra. Conta reazione + tempo misurati sul proprio
  // dispositivo, così il ritardo di rete non toglie nulla
  packet() {
    const P = this.P;
    const r = (x, k) => Math.round(x * k) / k;
    const f = P.done && !P.lost ? r(P.tot, 1e3) : P.lost || this.ended || this.gone ? -1 : 0;

    const o = {
      rr: this.rid,
      t: r(this.t, 1e3),
      s: r(P.s, 100),
      v: r(P.v, 100),
      d: r(P.d, 100),
      l: r(P.lean, 100),
      q: r(P.pitch + (P.mus || 0), 100),
      g: P.thr > 0.1 ? 1 : 0,
      gi: Math.round(P.rpm / 10) * 10,
      cp: r(P.peso, 10),
      dn: P.down > 0 ? 1 : 0,
      f,
    };

    if (f > 0) {
      Object.assign(o, {
        rt: r(P.rt || 0, 1e3),
        et: r(P.total, 1e3),
        vf: r(P.vf, 10),
        sp: [150, 201, 402, 1000].map(k => r(P.split[k] || 0, 1e3)),
      });
    }

    if (f < 0) {
      o.w = Math.max(0, DWHY.indexOf(this.why));
    }

    return o;
  }

  feed(p, b = this.R) {
    const n = (k, a, z) => clamp(Number.isFinite(p[k]) ? p[k] : 0, a, z);

    if (p.rr !== this.rid) {
      return;
    }

    b.ready = 1;
    const lm = b.boss ? null : Guardia.suo(p, this.rid, this.def, this.dist);

    const k = {
      t: n('t', -9, 900),
      s: n('s', 0, 4500),
      v: n('v', 0, b.boss ? 110 : lm?.v || 0),
      d: n('d', -6, 6),
      l: n('l', -1, 1),
      q: n('q', -0.2, 1.2),
      g: p.g ? 1 : 0,
      gi: Number.isFinite(p.gi) ? clamp(p.gi, 0, 20000) : null,
      cp: n('cp', -1, 1),
      dn: p.dn ? 1 : 0,
    };

    const L = b.L;

    if (!L.length || k.t > L.at(-1).t) {
      L.push(k);

      if (L.length > 60) {
        L.shift();
      }
    }

    const f = n('f', -1, 900);

    if (
      f < 0 ||
      (f > 0 && !b.boss && !Guardia.valido(p, { rid: this.rid, st: this.def.id, ds: this.dist }))
    ) {
      b.out = 1;
    } else if (f > 0 && !b.done) {
      const sp = Array.isArray(p.sp) ? p.sp : [];
      b.done = true;
      b.tot = f;
      b.rt = n('rt', 0, 20);
      b.total = n('et', 0, 900);
      b.vf = n('vf', 0, 400);
      [150, 201, 402, 1000].forEach((d, i) => {
        if (sp[i] > 0 && sp[i] < 900) {
          b.split[d] = +sp[i];
        }
      });
    }
  }

  remote(dt, b) {
    const L = b.L;

    if (b.gone) {
      b.sc.root.visible = false;
      return;
    }

    if (!L.length) {
      return;
    }

    const e = L.at(-1);
    const t = this.t;
    let k = e;
    let s;

    if (t >= e.t) {
      s = e.s + e.v * Math.min(t - e.t, 0.8);
    } else {
      let i = L.length - 1;

      while (i > 0 && L[i - 1].t > t) {
        i--;
      }

      const a = L[Math.max(0, i - 1)];
      const c = L[i];
      const u = c.t > a.t ? clamp((t - a.t) / (c.t - a.t), 0, 1) : 0;
      s = lerp(a.s, c.s, u);
      k = c;
    }

    const m = Math.min(1, dt * 9);
    b.v += (k.v - b.v) * m;
    b.s +=
      (s - b.s) * Math.min(1, dt * 7) +
      (k.v > 0.3 && t - e.t < 0.8 ? b.v * dt * (1 - Math.min(1, dt * 7)) : 0);

    {
      const ce = b.cs === 0;
      b.d += ((ce ? clamp(k.d - this.cor, -1, 1) : -k.d) - b.d) * m;
      b.lean += ((ce ? k.l : -k.l) - b.lean) * m;
    }

    b.pitch += (k.q - b.pitch) * m;
    b.thr = k.g;
    b.peso = (b.peso || 0) + (k.cp - (b.peso || 0)) * m;
    b.tuck += ((k.g && b.v > 12 ? 1 : 0) - b.tuck) * Math.min(1, dt * 4);

    if (k.dn && !(b.down > 0) && !b.fell) {
      b.fell = 1;
      b.crash(1);
    }

    if (b.down > 0) {
      b.down = k.dn ? Math.max(0.05, b.down - dt) : 0;
    }

    if (k.gi != null) {
      b.rpm += (k.gi - b.rpm) * Math.min(1, dt * 16);
    } else {
      b.rpm =
        b.cc >= 300
          ? t < 0.1
            ? k.g
              ? 4200
              : 1500
            : clamp(5400 + b.v * 45, 1800, 9200) * (k.g ? 1 : 0.6)
          : t < 0.1
            ? k.g
              ? 7200
              : 1900
            : clamp(8200 + b.v * 110, 2500, 13800) * (k.g ? 1 : 0.6);
    }

    this.put(b);
  }

  rival(dt, b) {
    if (b.remote) {
      return this.remote(dt, b);
    }

    const P = this.P;

    if (b.rap == null) {
      b.va = b.va || { p: 1, g: 1, f: 0, h: 0 };
      inizio(b.c, b);
      b.rpm = 1900;
      b.bo = 0;
    }

    const ps = b.s;
    const via = this.t >= b.react;

    if (b.s > this.dist + 30) {
      b.thr = 0;
    } else {
      b.thr = via ? 1 : this.t > -1.2 ? 1 : 0.35 + 0.3 * Math.sin(this.t * 9);
    }

    const v0 = b.v;
    this.corri(b, dt, !via);

    if (b.s > this.dist + 30) {
      b.v = Math.max(0, b.v - (this.def.frena ? 7 : 3.4) * dt);
    }

    if (this.boss && !P.done) {
      const e = b.s - P.s - lerp(3, -b.mb, clamp(P.s / (this.dist * 0.75), 0, 1));

      if (e > -4) {
        b.v = Math.max(0, Math.min(b.v, Math.max(P.v - e * 0.6, v0 - 7 * dt)));
      }
    }

    b.s += b.v * dt;

    if (this.boss && !P.done && b.s > this.dist - b.mb * 0.7) {
      b.s = this.dist - b.mb * 0.7;
      b.v = Math.min(b.v, P.v);
    }

    b.tuck += ((b.thr && b.v > 12 && b.pitch <= 0 ? 1 : 0) - b.tuck) * Math.min(1, dt * 4);
    this.start(b);
    this.put(b);

    if (!b.done) {
      this.mark(b, ps);
    }
  }

  corri(b, dt, fermo = false) {
    let thr = b.thr;
    const L = this.def.curve && !this.boss && (b.lcu ||= curvaLim(this.T, b.c, this.met, b.va.g));
    const vl = L ? L(b.s) : 1e9;

    if (b.v > vl - 0.3) {
      b.thr = thr = 0;
    }

    suStrada(
      b.c,
      b,
      { thr, fermo, aiuto: 0, lim: b.lim, pow: b.k * b.va.p * this.met.dens },
      this.met,
      this.T.grade(b.s),
      b.v > 1 ? this.soffia(b) : 0,
      dt,
      b.va.g,
    );

    if (b.v > vl) {
      b.v = Math.max(vl, b.v - 8 * dt);
    }
  }

  soffia(b) {
    const w = vento(this.met, b.va, this.t);

    if (!b.done) {
      b.wa += w;
      b.wn++;
    }

    return w;
  }

  tick(dt) {
    this.step = dt;

    if (
      this.net &&
      (this.wb = this.riv.find(b => !b.ready && !b.gone)) &&
      (this.w0 = (this.w0 || 0) + dt) < 20
    ) {
      this.wt = 1;
      return;
    }

    this.wt = 0;
    const w = this.t;
    this.t += dt;

    for (let i = 0; i < 3; i++) {
      if (w < -1.5 + i * 0.5 && this.t >= -1.5 + i * 0.5 && !this.foul) {
        Snd.beep(520, 0.12);
      }
    }

    if (w < 0 && this.t >= 0 && !this.foul) {
      Snd.beep(1040, 0.45);
    }

    this.player(dt, this.test ? this.auto() : Input.read());

    for (const b of this.riv) {
      this.rival(dt, b);
    }

    if (this.fx.crash) {
      Snd.thud(1.3);
    } else if (this.fx.hit && !(this.hT > this.t)) {
      Snd.thud(0.4);
      this.hT = this.t + 0.4;
    }

    this.regia?.passo(dt);
    this.fx = {};
    const P = this.P;
    const R = this.R;
    const manca = this.t > this.tmax ? null : this.manca()[0];
    const mia = !manca;

    if (P.done && !P.said && !P.lost && !mia && !P.att) {
      P.att = 1;
      this.msg('Traguardo! Aspetto ' + manca.info.name, 'good');
    }

    if (P.done && !P.said && mia) {
      P.said = 1;
      const da = this.davanti();
      const v = !P.lost && !da.length;
      this.msg(
        P.lost
          ? this.why
          : R
            ? v
              ? 'Hai vinto!'
              : this.a3
                ? da.length + 1 + '° posto, vince ' + da[0].info.name
                : 'Battuto da ' + da[0].info.name
            : 'Traguardo!',
        v ? 'good' : 'bad',
      );
    }

    if (
      !this.endT &&
      (P.done ||
        (P.lost && (P.down > 0 || this.foul || P.done || P.rotto) && this.t > 2) ||
        (P.s < 1 && this.t > 70) ||
        this.t > this.tmax + 10)
    ) {
      this.endT = this.t + (P.done ? (this.regia?.c && !this.net ? 3.8 : 2.4) : 2.6);
    }

    if (this.endT && this.t > this.endT && !this.ended) {
      this.ended = true;
      document.body.classList.remove('cine', 'arrivo');
      this.finish();
    }
  }

  // rivali online di cui non si sa ancora l'esito; rivali arrivati davanti a me, dal più veloce
  manca() {
    return this.riv.filter(b => b.remote && !b.done && !b.out && !b.gone);
  }

  davanti() {
    const P = this.P;
    return this.riv
      .filter(b => b.done && !(b.remote && b.boss !== this.boss ? this.boss : P.tot < b.tot))
      .sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || a.tot - b.tot);
  }

  auto() {
    const t = this.t;
    const P = this.P;
    return {
      steer: clamp(
        (this.cor - P.d) * 0.4 -
          P.psi * 6 +
          (this.def.curve
            ? (this.T.curv(P.s) *
                P.v *
                (P.done || !this.assist ? 0 : this.assist === 1 ? 0.35 : 1)) /
              (0.55 / (1 + P.v * 0.035) + Math.abs(this.T.curv(P.s)) * P.v * 1.1)
            : this.T.curv(P.s) * P.v * 2),
        -1,
        1,
      ),
      peso: this.pw || 0,
      thr: clamp(
        1 - (P.pitch - 0.1) * (this.assist ? 4 : 0) - Math.max(0, P.wv) * (this.assist ? 1.2 : 0),
        0,
        1,
      ),
      brk: t < 0.2 && !P.done ? 1 : 0,
    };
  }

  // tempo, record e punta: una volta sola, anche se si esce o parte il turno dopo prima dei
  // risultati
  segna() {
    if (this.sg) {
      return this.rec;
    }

    this.sg = 1;
    const P = this.P;

    if (this.why === 'Valori non validi' || (P.done && P.total < this.lm.t)) {
      return (this.rec = false);
    }

    let rec = false;

    if (P.done && !P.lost && (!this.record || P.total < this.record)) {
      S.drag = { ...S.drag, [this.key]: P.total };
      rec = true;
    }

    if (P.done && !P.lost && P.total > 0) {
      this.posto = registra(this.def.id, this.dist, {
        t: +P.total.toFixed(3),
        cc: voce(),
        m: S.mount.m,
        n: S.garage[S.sc].n || '',
        cv: +this.c.P.toFixed(1),
        v: Math.round(P.vf || 0),
        d: Date.now(),
      });
    }

    if ((this.vm || 0) > (S.punta?.v || 0)) {
      S.punta = { v: +this.vm.toFixed(1), n: nomeSc(S.garage[S.sc]), st: this.def.breve };
    }

    save();
    return (this.rec = rec);
  }

  finish() {
    const P = this.P;
    const rec = this.segna();

    for (const R of this.riv) {
      if (!R.done && !R.remote) {
        let t = this.t;
        R.thr = 1;

        while (R.s < this.dist && t < 900) {
          this.corri(R, 0.01);
          R.s += R.v * 0.01;
          t += 0.01;
        }

        R.total = t - (R.t0 ?? t);
        R.vf = R.v * 3.6;
        R.tot = R.total + (R.rt || R.react);
      }
    }

    const R = this.riv.slice().sort((a, b) => (a.tot || 1e9) - (b.tot || 1e9))[0];
    const riv = this.riv;
    const ok = !P.lost && P.done;

    const pos = ok
      ? 1 + riv.filter(b => (!b.remote || b.done) && b.tot <= P.tot).length
      : riv.length + 1;

    this.onEnd({
      win: ok && pos === 1,
      pos,
      riv,
      why: P.lost ? this.why : '',
      P,
      R,
      rec,
      rt: P.rt,
      et: P.done && !P.lost ? P.total : 0,
      vf: P.vf,
      split: P.split,
    });
  }

  rank() {
    return this.bikes;
  }

  frame(dt) {
    const reg = this.regia;

    if (!this.paused && !reg?.intro(dt)) {
      this.ac = (this.ac || 0) + Math.min(dt, 0.1);

      while (this.ac > 1 / 120) {
        this.tick(1 / 120);
        this.ac -= 1 / 120;
      }
    }

    const P = this.P;
    const T = this.T;
    const c = GFX.cam;
    this.light();

    for (const b of this.bikes) {
      const l = b.lean;

      if (!(b.down > 0)) {
        b.lean += Math.atan((b.v * b.v * T.curv(b.s)) / G) * 0.95;
      }

      b.sync(this.paused ? 0 : dt);
      b.lean = l;
      const r = b.sc.root;
      r.position.y = b.y;
      r.rotation.z = Math.atan(T.grade(b.s));
    }

    c.clearViewOffset();

    if (innerWidth < innerHeight) {
      c.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.13, innerWidth, innerHeight);
    }

    const gr = T.grade(P.s);
    const h = P.h;
    const cs = Math.cos(h);
    const sn = Math.sin(h);

    if (!reg?.camera(c, dt, this.paused)) {
      let fov = 58 + Math.min(24, P.v * 0.6);
      c.up.set(0, 1, 0);

      if (this.cm === 1 && P.down <= 0) {
        if (P.sc.rider) {
          P.sc.rider.visible = false;
        }

        c.position.set(
          P.x - cs * 0.36,
          P.y + 1.43 - P.tuck * 0.05 + P.pitch * 0.4,
          P.z - sn * 0.36,
        );
        c.lookAt(P.x + cs * 10, P.y + gr * 10 - 0.35 + P.pitch * 5, P.z + sn * 10);
        fov += 10;
      } else {
        if (P.sc.rider) {
          P.sc.rider.visible = true;
        }

        this.camH += angD(P.h, this.camH) * Math.min(1, dt * 6);
        const v = this.R && innerWidth < innerHeight ? 2.6 : 0;
        const D = (this.cm === 2 ? 6.4 : 3.9) + v * 1.35;
        const H = (this.cm === 2 ? 2.5 : 1.7) + v * 0.35;
        const a = this.camH;
        const X = P.x + Math.sin(a) * v;
        const Z = P.z - Math.cos(a) * v;
        c.position.set(X - Math.cos(a) * D, P.y - gr * D + H, Z - Math.sin(a) * D);
        c.lookAt(X + Math.cos(a) * 4, P.y + gr * 4 + 0.95, Z + Math.sin(a) * 4);
      }

      if (innerWidth < innerHeight) {
        fov += 14;
      }

      this.fov = this.fov ? this.fov + (fov - this.fov) * Math.min(1, dt * 4) : fov;
    }

    c.fov = this.fov;
    const f0 = c.far;
    c.far = 2600;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    const p = c.position;
    const F = this.farK;
    this.dome.position.copy(p);
    this.farM.position.set(p.x * (1 - F), p.y * (1 - F), p.z * (1 - F));

    if (this.omb) {
      for (const b of this.bikes) {
        b.cont.agg();
        b.fari?.agg();
      }

      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q, this.omb.tutti);
      }

      this.omb.prima(P, this.riv);
    } else {
      if (this.boschi) {
        bosco(this.boschi, P.s, GFX.q);
      }

      this.sun.position.set(P.x + this.sunV.x * 90, P.y + this.sunV.y * 90, P.z + this.sunV.z * 90);
      this.sun.target.position.set(P.x + cs * 9, P.y, P.z + sn * 9);
    }

    GFX.disegna(
      this.scene,
      c,
      this.eff,
      this.eff && {
        v: reg?.c ? 0 : P.v * 3.6,
        fuga: _fu.set(P.x + cs * 240, P.y + gr * 240 + 1, P.z + sn * 240),
        io: _io.set(P.x, P.y + 0.85, P.z),
      },
    );

    if (this.omb) {
      this.omb.dopo();
    }

    c.far = f0;

    if (this.paused || this.ended) {
      Snd.silence();
    } else {
      Snd.frame(P, this.bikes, c);
    }

    this.hud();
  }

  hud() {
    if (((this.n = (this.n || 0) + 1), this.n % 3)) {
      return;
    }

    const P = this.P;
    const R = this.R;
    const el = HUD.el;

    const set = (i, t) => {
      const e = el(i);

      if (e.textContent !== t) {
        e.textContent = t;
      }
    };

    set('spd', String(Math.round(P.v * 3.6)));
    set('rpmn', (Math.round(P.rpm / 100) / 10).toFixed(1).replace('.', ','));
    const on = clamp((P.rpm / 1000 - (this.c.t4 ? 2 : 6)) / 9, 0, 1) * 28;
    HUD.leds.forEach((l, i) => l.classList.toggle('on', i < on));
    set(
      'tmp',
      Math.round(P.temp) +
        ' °C' +
        (this.c.tur ? ' · ' + (P.bo || 0).toFixed(1).replace('.', ',') + ' bar' : ''),
    );
    const g = this.T.grade(P.s) * 100;
    set('posn', Math.max(0, Math.ceil(this.dist - P.s)) + ' m');
    set('posd', '');
    set('lapn', 'Pendenza ' + (g > 0 ? '+' : '') + g.toFixed(1).replace('.', ',') + '%');
    set(
      'cur',
      P.done
        ? fmt(P.total)
        : P.t0 != null && this.t > P.t0
          ? fmt(this.t - P.t0).slice(0, -1)
          : '0,00',
    );
    set('lst', P.split[150] ? fmt(P.split[150]) : '–');
    set('bst', fmt(S.drag?.[this.key]));
    set(
      'warn',
      this.wt
        ? 'Aspetto ' + (this.wb || R).info.name + '…'
        : this.foul
          ? ''
          : this.t < -1.6
            ? 'Freno e gas insieme'
            : this.t < 0 && !this.foul
              ? 'Aspetta il verde…'
              : P.pitch > (this.assist === 2 ? 0.28 : 0.3) && !this.boss
                ? P.pitch > equilibrio(this.c, P.peso) - 0.09
                  ? 'Chiudi il gas e tocca il freno!'
                  : 'Si impenna: molla il gas!'
                : this.cv
                  ? this.assist === 0
                    ? 'Curva: rallento'
                    : 'Curva: chiudi il gas!'
                  : '',
    );

    const H = R
      ? `` +
        this.riv
          .filter(b => !b.gone || !this.a3)
          .sort((a, b) => b.s - a.s)
          .map(
            b =>
              `<li><span>${esc(b.info.name.split(' ').pop())}</span><em>` +
              (m => (m >= 0 ? '+' : '−') + Math.abs(m).toFixed(1).replace('.', ',') + ' m')(
                b.s - P.s,
              ) +
              `</em></li>`,
          )
          .join('') +
        (P.rt != null
          ? `<li class="me"><span>Reazione</span><em>` +
            `${P.rt.toFixed(3).replace('.', ',')}</em></li>`
          : '')
      : '';

    if (H !== HUD.lh) {
      el('rank').innerHTML = H;
      HUD.lh = H;
    }

    // barra dell'impennata: angolo, zona di equilibrio e oltre
    {
      const e = el('imp');
      const on = P.pitch > 0.03 && !(P.down > 0);

      if (on !== this.im) {
        this.im = on;
        e.classList.toggle('on', on);
      }

      if (on) {
        const q = x => clamp(((x * 57.3) / 60) * 100, 0, 100);
        const b = equilibrio(this.c, P.peso);
        e.style.setProperty('--a', q(b - 0.14) + '%');
        e.style.setProperty('--b', q(b + 0.02) + '%');
        e.style.setProperty('--p', q(P.pitch) + '%');
        set('impg', Math.round(P.pitch * 57.3) + '°');
      }
    }

    // profilo altimetrico al posto della mappa: fermo su una tela a parte, qui si muovono solo i
    // puntini
    if (this.n % 6) {
      return;
    }

    const c = el('map').getContext('2d');
    const pn = this.def.curve && (this.pn ||= this.T.pianta(this.dist));
    const X = pn ? s => 14 + (pn(s)[0] / pn.n) * 272 : s => 14 + (s / this.dist) * 272;
    const P0 = this.prf || (this.prf = UI.prof(this.T, this.dist));
    const y0 = P0.lo;
    const top = P0.top;
    const Y = pn ? s => 100 - (pn(s)[1] / pn.n) * 272 : s => 176 - ((this.T.Y(s) - y0) / top) * 120;

    if (!this.prc) {
      const v = (this.prc = document.createElement('canvas'));
      v.width = 300;
      v.height = 200;
      const c = v.getContext('2d');
      c.beginPath();
      c.moveTo(X(0), 196);

      for (let s = 0; s <= this.dist; s += this.dist / 40) {
        c.lineTo(X(s), Y(s));
      }

      c.lineTo(X(this.dist), 196);
      c.closePath();

      if (pn) {
        c.beginPath();
        c.roundRect?.(0, 40, 300, 120, 12);
      }

      c.fillStyle = 'rgba(18,18,18,.6)';
      c.fill();
      c.beginPath();

      for (let s = 0; s <= this.dist + 0.1; s += this.dist / 40) {
        c.lineTo(X(s), Y(s));
      }

      c.strokeStyle = '#fff';
      c.lineWidth = pn ? 8 : 5;
      c.stroke();
    }

    c.clearRect(0, 0, 300, 200);
    c.drawImage(this.prc, 0, 0);

    for (const b of this.bikes.slice().reverse()) {
      const s = clamp(b.s, 0, this.dist);
      c.beginPath();
      c.arc(X(s), Y(s), b === P ? 9 : 7, 0, 7);
      c.fillStyle = b === P ? '#b9e51e' : '#ff3b12';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#111';
      c.stroke();
    }
  }

  dispose() {
    this.regia?.dispose();
    HUD.el('imp').classList.remove('on');

    if (this.P.done && !this.P.lost) {
      this.segna();
    }

    if (this.net && !this.ended) {
      this.gone = 1;
      this.why = this.why || 'Ritirato';
      Net.send(this, 1e12);
    }

    document.body.classList.remove('drag');
    this.dt.forEach((e, i) => (e.textContent = this.dtx[i]));
    HUD.lh = null;
    Track.prototype.dispose.call({ group: this.g });

    for (const b of this.bikes) {
      b.fari?.dispose();
      b.cont?.dispose();
      b.sc.dispose();
    }

    this.eff?.dispose();

    if (this.omb) {
      this.omb.dispose();
      this.cieloT.dispose();
      this.envT.dispose();
    }

    GFX.r.toneMappingExposure = 1.06;
    GFX.cam.up.set(0, 1, 0);

    for (const m of Object.values(mats())) {
      m.envMapIntensity = 1;
    }

    Snd.silence();
    HUD.stop();

    if (this.sun?.shadow.map) {
      this.sun.shadow.map.dispose();
    }
  }
}

// --- menu e tabellone
Object.assign(UI, {
  met() {
    return this.dr.met || (this.dr.met = giornata(Math.random));
  },

  rkey(D, d) {
    return (D.id === 'drag' ? '' : D.id + '_') + d + '_' + voce();
  },

  prof(T, d) {
    let lo = 1e9;
    let hi = -1e9;

    for (let s = 0; s <= d; s += 10) {
      const y = T.Y(s);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }

    return { lo, hi, top: Math.max(8, hi - lo) };
  },

  dr: { st: 'drag', dist: 605, mode: 'soldi', r: 0, bet: 50 },
  DR: ['Quarti di finale', 'Semifinale', 'Finale'],
  PZ: [200, 350, 700],

  // scelta della strada e della distanza, uguale da soli e online
  strade(net) {
    const q = this.dr;
    const D = strada(q.st);
    return (
      `<h3>Strada</h3><div class="sfide">` +
      RETTI.map(r => {
        const p = pendenza(r, r.dist.at(-1)) * 100;
        return (
          `<button data-a="dst" data-v="${r.id}" aria-pressed="${r === D}"><b>${r.name}</b><em>` +
          String(r.dist.at(-1)).replace(/(\d)(\d{3})$/, '$1.$2') +
          ` m</em><small>${r.place}. ${r.alt} m di quota, ` +
          (Math.abs(p) < 0.15
            ? 'in piano'
            : (p > 0 ? 'in salita' : 'in discesa') +
              ' al ' +
              Math.abs(p).toFixed(1).replace('.', ',') +
              '%') +
          `</small></button>`
        );
      }).join('') +
      `</div>` +
      (net
        ? ''
        : `<p>${D.d}</p>${this.dprof(D)}<h3>Oggi sulla strada</h3><p>${meteo(this.met())}</p>` +
          `<p class="fine">Vento e aria cambiano a ogni gara.</p>`) +
      `\n    ` +
      `<h3>Distanza</h3>` +
      opts(
        'ddist',
        D.dist.map(k => [k, distN(k)]),
        distPer(D, q.dist),
      )
    );
  },

  drag() {
    const q = this.dr;
    const D = strada(q.st);
    const dd = distPer(D, q.dist);
    const d = q.diff || S.diff;
    const rec = S.drag?.[this.rkey(D, dd)];
    return (
      `<section class="panel">` +
      head('Drag race', `<span class="cash">${eur(S.money)}</span>`) +
      `<div class="scroller">${this.strade()}<h3>Formula</h3>` +
      opts(
        'dmode',
        [
          ['soldi', 'Sfida a soldi'],
          ['tab', 'Tabellone a 8'],
          ['duello', 'Duello'],
          ['tre', 'Gara a tre'],
          ['solo', 'Contro il tempo'],
        ],
        q.mode,
      ) +
      `${q.mode === 'soldi' ? this.sfide() : ''}` +
      (q.mode === 'solo' || q.mode === 'soldi'
        ? ''
        : `<h3>Avversari, classe ${classe()} cc</h3>` +
          opts(
            'ddiff',
            Object.entries(DIFF).map(([k, x]) => [k, x.name]),
            d,
          )) +
      `\n    ` +
      `<p class="fine">Tieni freno e gas per caricare i giri, molla il freno al verde. Se ` +
      `ti muovi prima, partenza anticipata. Resta nella corsia destra: ` +
      [
        'con gli aiuti pieni lo scooter tiene la linea da solo e, se si impenna, il pilota ' +
          'chiude quanto basta.',
        'con gli aiuti medi correggi tu la direzione. Se si impenna non ti ribalti, ma col ' +
          'gas spalancato resta su e perdi tempo.',
        'senza aiuti, se si impenna, modula il gas o ti ribalti.',
      ][S.opt.assist] +
      `</p><p>Record ${voce()} cc su ${dd} m: <b>` +
      `${rec ? fmt(rec) + ' s' : 'da stabilire'}</b>` +
      (S.punta
        ? `. Punta più alta: <b>${S.punta.v.toFixed(1).replace('.', ',')} km/h</b> ` +
          `con ${esc(S.punta.n)}, ${esc(S.punta.st)}`
        : '') +
      `</p>\n    ` +
      `<div class="row">` +
      (q.mode === 'soldi'
        ? this.dbet()
          ? btn('dgo', 'Punta ' + eur(this.dbet()), 'main')
          : ''
        : btn('dgo', q.mode === 'tab' ? 'Entra nel tabellone' : 'Alla partenza', 'main')) +
      btn('setupfor', 'Regola lo scooter', '', D.id) +
      `${btn('tapri', 'Migliori tempi', '', D.id)}</div>` +
      `<p class="fine">Strade chiuse al traffico, e solo nel ` +
      `gioco. ${D.f || ''}</p></div></section>`
    );
  },

  // --- migliori tempi, strada per strada
  tm: { st: 'drag', cc: 0 },

  tempi() {
    const D = strada(this.tm.st);
    const K = D.dist.map(d => [d, S.tempi[D.id + '_' + d] || []]);
    const C = [...new Set(K.flatMap(([, L]) => L.map(x => x.cc)))].sort((a, b) => a - b);
    const cc = C.includes(this.tm.cc) ? this.tm.cc : 0;
    const n = (v, k = 0) => v.toFixed(k).replace('.', ',');

    const riga = (x, i) =>
      `<li><b>${i + 1}</b><span>` +
      (x.m ? esc(x.n || MODELLI[x.m]?.n || 'Scooter') : 'Record precedente') +
      `<small>` +
      (x.m
        ? `${x.n ? (MODELLI[x.m]?.n || '') + ', ' : ''}` +
          `${x.cc} cc, ${n(x.cv, 1)} CV, uscita a ${x.v} ` +
          `km/h. ${new Date(x.d).toLocaleDateString('it-IT')}`
        : x.cc + ' cc') +
      `</small></span><em>${fmt(x.t)}</em></li>`;

    return (
      `<section class="panel">${head('Migliori tempi')}<div class="scroller">` +
      `<h3>Strada</h3>` +
      opts(
        'tst',
        RETTI.map(r => [r.id, r.breve]),
        D.id,
      ) +
      (C.length > 1
        ? `<h3>Cilindrata</h3>` + opts('tcc', [[0, 'Tutte'], ...C.map(c => [c, c + ' cc'])], cc)
        : '') +
      `\n      ` +
      K.map(([d, L]) => {
        L = L.filter(x => !cc || x.cc === cc).slice(0, 10);
        return (
          `<h3>${distN(d)}</h3>` +
          (L.length
            ? `<ol class="tempi">${L.map(riga).join('')}</ol>`
            : '<p class="fine">Ancora nessun tempo.</p>')
        );
      }).join('') +
      `\n      ` +
      `<div class="row">` +
      btn('tcorri', 'Corri su questa strada', 'main', D.id) +
      `</div><p class="fine">Il cronometro parte quando ti muovi, quindi la reazione non ` +
      `conta. Valgono tutte le gare finite, anche online. Restano i 5 tempi migliori per ` +
      `ogni cilindrata, salvati solo in questo browser.</p></div></section>`
    );
  },

  dprof(R) {
    const T = via3d(R);
    const L = R.dist.at(-1);
    const D = distPer(R, this.dr.dist);
    const P = this.prof(T, L);
    const X = s => (s / L) * 400;
    const Y = s => 76 - ((T.Y(s) - P.lo) / P.top) * (P.hi - P.lo < 8 ? 20 : 58);
    let p = '';
    let mx = 0;

    for (let s = 0; s <= L + 0.1; s += L / 60) {
      p += (p ? 'L' : 'M') + X(s).toFixed(1) + ' ' + Y(s).toFixed(1);
    }

    for (let s = 0; s < D; s += 5) {
      if (Math.abs(T.grade(s)) > Math.abs(mx)) {
        mx = T.grade(s);
      }
    }

    const n = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',') + '%';
    let cu = '';
    let rg = '';

    if (R.curve) {
      const q = T.pianta(L);
      const k = 396 / q.n;
      const m = [];
      let r = 1e9;
      let a = 0;
      let b = 0;

      for (let s = 0; s <= L; s += 5) {
        const [x, y] = q(s);
        m.push((2 + x * k).toFixed(1) + ' ' + (-y * k).toFixed(1));
        a = Math.min(a, -y * k);
        b = Math.max(b, -y * k);

        if (s <= D) {
          r = Math.min(r, 1 / Math.max(1e-4, Math.abs(T.curv(s))));
        }
      }

      const [x, y] = q(D);
      cu =
        `<svg class="dprof" viewBox="0 ${(a - 12).toFixed(1)} ` +
        `400 ${(b - a + 24).toFixed(1)}" role="img" aria-label="Strada vista dall'alto">` +
        `<path d="M${m.join('L')}" fill="none" stroke="#171717" stroke-width="7"/>` +
        `<circle cx="${Math.min(392, 2 + x * k).toFixed(1)}" cy="${(-y * k).toFixed(1)}" ` +
        `r="6" fill="#ff3b12"/></svg>`;

      if (r < 400) {
        rg =
          ` Curva più stretta: raggio ${Math.round(r / 5) * 5} m, con i motori grossi si ` +
          `chiude il gas.`;
      }
    }

    return (
      cu +
      (`<svg class="dprof" viewBox="0 0 400 84" role="img" aria-label="Profilo altimetrico">` +
        `<path d="${p}L400 84L0 84Z" fill="#e4dfd4"/>` +
        `<path d="${p}" fill="none" stroke="#171717" stroke-width="2.5"/>` +
        `<path d="M${Math.min(398, X(D))} ${Y(D) - 12}V84" stroke="#ff3b12" ` +
        `stroke-width="3"/></svg><p class="fine">Fino al traguardo: ` +
        `dislivello ${Math.round(T.Y(D))} m, pendenza media ${n((T.Y(D) / D) * 100)}, ` +
        `massima ${n(mx * 100)}.${rg}</p>`)
    );
  },

  sfi() {
    return clamp(this.dr.sf ?? S.sfide, 0, Math.min(S.sfide, SFIDANTI.length - 1));
  },

  puntate() {
    const m = Math.min(S.money, SFIDANTI[this.sfi()].max);
    return PUNTATE.filter(p => p <= m);
  },

  dbet() {
    return (
      this.puntate()
        .filter(p => p <= this.dr.bet)
        .at(-1) ||
      this.puntate()[0] ||
      0
    );
  },

  sfide() {
    const i = this.sfi();
    const L = this.puntate();
    const b = this.dbet();
    const n = v => v.toFixed(2).replace('.', ',');
    const D = strada(this.dr.st);
    const c = calc(S.mount, getAdj(D.id), D);
    const x = quota(SFIDANTI[i], c);
    return (
      `<h3>Con chi</h3><div class="sfide">` +
      SFIDANTI.map((r, j) =>
        j > S.sfide
          ? `<button disabled><b>${r.name}</b>` +
            `<small>Batti prima ${SFIDANTI[j - 1].name}</small></button>`
          : `<button data-a="dsf" data-v="${j}" aria-pressed="${j === i}"><b>${r.name}</b><em>` +
            `${n(quota(r, c))}</em><small>${r.d}. Accetta fino a ${eur(r.max)}</small></button>`,
      ).join('') +
      `</div>\n    ` +
      `<h3>Puntata</h3>` +
      (b
        ? `` +
          opts(
            'dbet',
            L.map(p => [p, eur(p)]),
            b,
          ) +
          `<p>Se vinci incassi <b>${eur(Math.round(b * x))}</b>, ` +
          `cioè ${eur(Math.round(b * x) - b)} di guadagno. Se perdi, parti in anticipo o ` +
          `abbandoni, la puntata è persa.</p>`
        : '<p>Non hai abbastanza soldi per puntare. Rifatti con i premi del Tabellone a 8, che ' +
          'è gratis.</p>') +
      `<p class="fine">Soldi virtuali, validi solo nel gioco. Più lo scooter avversario è ` +
      `forte rispetto al tuo, più la quota sale.</p>`
    );
  },

  // Biglietto della gara: modo, puntata, quota e avversari si fissano alla partenza e valgono per
  // una corsa sola. Cambiare i pulsanti dopo non conta
  biglietto(foes, o) {
    const q = this.dr;
    return {
      mode: q.mode,
      st: q.st,
      dist: distPer(strada(q.st), q.dist),
      diff: q.diff || S.diff,
      r: 0,
      foes,
      ...o,
    };
  },

  dgo() {
    const q = this.dr;
    let foes;

    if (S.mount.rotto) {
      this.guasto(() => this.dgo(), 'drag');
      return;
    }

    if (q.mode === 'soldi') {
      const b = this.dbet();
      const r = SFIDANTI[this.sfi()];

      if (!b) {
        if (race) {
          this.quit();
        }

        this.go('drag');
        return;
      }

      q.sf = this.sfi();
      q.bet = b;
      q.via = this.biglietto([r], { sf: q.sf, bet: b, x: quota(r) });
      S.money -= b;
      save();
      this.drun();
      return;
    }

    const L = RIDERS.slice().sort((a, b) => a.skill - b.skill);
    const pick = (a, b) => L[a + Math.floor(Math.random() * (b - a))];

    if (q.mode === 'tab') {
      foes = [pick(0, 4), pick(4, 8), pick(8, 11)];
    } else if (q.mode === 'tre') {
      const a = (Math.random() * L.length) | 0;
      foes = [[L[a], L[(a + 1 + ((Math.random() * (L.length - 1)) | 0)) % L.length]]];
    } else {
      foes = q.mode === 'solo' ? [null] : [pick(0, 11)];
    }

    q.via = this.biglietto(foes);
    this.drun();
  },

  drun() {
    const g = this.dr.via;

    if (!g) {
      return;
    }

    this.dr.via = null;

    if (race) {
      this.quit(true);
    }

    this.run({
      mode: 'drag',
      track: g.st === 'drag' ? 'drag' : 'drag-' + g.st,
      st: g.st,
      dist: g.dist,
      diff: g.diff,
      foe: g.foes[g.r],
      back: 'drag',
      onEnd: r => this.dend(r, g),
    });
  },

  dend(r, g) {
    const q = this.dr;
    const R = r.R;
    const n = v => (v == null || !isFinite(v) ? '–' : v.toFixed(3).replace('.', ','));
    const tab = g.mode === 'tab';
    let extra = '';
    let b = '';
    q.ult = g;

    if (g.mode === 'soldi') {
      const i = g.sf;
      const w = Math.round(g.bet * g.x);

      if (r.win) {
        S.money += w;

        if (i === S.sfide && i < SFIDANTI.length - 1) {
          S.sfide++;
          q.sf = null;
          extra = `<p>Adesso ti sfida <b>${SFIDANTI[i + 1].name}</b>: ${SFIDANTI[i + 1].d}.</p>`;
        }

        if (i === ERC && !(S.re || []).includes(g.st)) {
          S.re = [...(S.re || []), g.st];
          const p = premi();
          extra += p.length
            ? `<p class="champ">Premio speciale: ${p.join(' e ')}! Lo trovi in Garage.</p>`
            : `<p>${SFIDANTI[i].name} battuto su ${vinte()} strade su ${TROFEI.runner.p}.</p>`;
        }

        save();
      }

      extra =
        `<p>` +
        (r.win ? `Incassi <b>${eur(w)}</b>` : `Hai perso <b>${eur(g.bet)}</b>`) +
        `. In cassa ${eur(S.money)}.</p>` +
        extra;
      b =
        btn('endrace', 'Prossima sfida', 'main', 'drag') +
        btn('endrace', 'Officina', '', 'officina');
    } else if (tab && r.win) {
      const pay = Math.round(this.PZ[g.r] * DIFF[g.diff].pay);
      S.money += pay;
      save();
      extra = `<p>Premio: <b>${eur(pay)}</b></p>`;

      if (++g.r < 3) {
        q.via = g;
      }

      b =
        g.r < 3
          ? btn('dnext', this.DR[g.r] + ' contro ' + esc(g.foes[g.r].name), 'main')
          : btn('dgo', 'Nuovo tabellone', 'main');
    } else {
      b = btn(tab ? 'dgo' : 'dagain', tab ? 'Nuovo tabellone' : 'Riprova', 'main');
    }

    const T = r.why
      ? r.why
      : !R
        ? 'Tempo registrato'
        : r.win
          ? tab && g.r === 3
            ? 'Hai vinto il tabellone!'
            : 'Hai vinto!'
          : (r.riv.length > 1
              ? (r.pos === 2 ? 'Secondo' : 'Terzo') + ' posto, vince '
              : 'Ha vinto ') + R.info.name;

    this.result(
      R
        ? tab
          ? this.DR[Math.min(2, r.win ? g.r - 1 : g.r)]
          : g.mode === 'soldi'
            ? 'Sfida a soldi'
            : r.riv.length > 1
              ? 'Gara a tre'
              : 'Duello'
        : 'Contro il tempo',
      `<div class="band"><h2>${esc(T)}</h2>${r.rec ? '<p>Nuovo record personale!</p>' : ''}` +
        (R && !r.why && r.P.done
          ? `<p>Distacco` +
            (r.riv.length > 1 ? (r.win ? ' sul secondo' : ' dal primo') : '') +
            ` ${n(Math.abs(r.P.tot - R.tot))} s</p>`
          : '') +
        `</div>${this.dtab(r.P, r.riv, g.dist)}${extra}`,
      b + (g.mode === 'soldi' ? '' : btn('endrace', 'Fine', '', 'drag')),
    );
  },

  dtab(P, L, dist) {
    const R = L[0];
    const t3 = L.length > 1;
    const n = v => (v == null || !isFinite(v) ? '–' : v.toFixed(3).replace('.', ','));

    const row = (t, f) =>
      `<tr><th>${t}</th><td>${f(P)}</td>${L.map(b => `<td>${f(b)}</td>`).join('')}</tr>`;

    return (
      `<table class="dtab${t3 ? ' d3' : ''}"><tr><td></td><th>${esc(S.name)}</th>` +
      L.map(
        b => `<th>` + esc(t3 && !b.remote ? b.info.name.split(' ').pop() : b.info.name) + `</th>`,
      ).join('') +
      `</tr>${row('Reazione', b => n(b.rt))}` +
      [150, 201, 402, 1000]
        .filter(d => d < dist)
        .map(d => row(d + ' m', b => n(b.split[d])))
        .join('') +
      `${row(dist + ' m', b => n(b.total || null))}` +
      row('Uscita', b => (b.vf ? Math.round(b.vf) + ' km/h' : '–')) +
      (R && R.va
        ? row(
            'Resa del motore',
            b =>
              (b.va.p >= 1 ? '+' : '−') +
              Math.abs((b.va.p - 1) * 100)
                .toFixed(1)
                .replace('.', ',') +
              '%',
          ) +
          row('Vento in corsia', b =>
            b.wn
              ? (w => (w ? Math.abs(w) + (w > 0 ? ' km/h contro' : ' km/h a favore') : 'nullo'))(
                  Math.round((b.wa / b.wn) * 3.6),
                )
              : '–',
          )
        : '') +
      `</table>` +
      (race?.posto
        ? `<p>` +
          (race.posto === 1 ? 'È il tuo miglior tempo' : 'È il tuo ' + race.posto + '° tempo') +
          ` con ${voce()} cc su questa distanza.</p>`
        : '') +
      (race?.met ? `<p class="fine">${meteo(race.met)}</p>` : '')
    );
  },

  // --- online: tabellone a eliminazione diretta fra i piloti della stanza, tutte le sfide del
  // turno insieme
  startDrag() {
    const D = Net.db;
    const foe = (D.hs.find(h => h.some(p => p.me)) || []).filter(p => !p.me);

    if (!foe.length) {
      if (!race) {
        this.netChange();
      } else if (race.net && race.ended) {
        this.dnet();
      }

      return;
    }

    if (race) {
      this.quit(true);
    }

    document.getElementById('pause').hidden = true;
    getAdj(strada(D.st).id);
    Guardia.scooter(S);
    Net.r
      ?.presence({ cf: Guardia.codifica(S.mount, getAdj(strada(D.st).id), D.rid) })
      .catch(() => {});
    this.run({
      mode: 'drag',
      net: true,
      rid: D.rid,
      track: 'drag',
      st: D.st,
      dist: D.ds,
      foe,
      back: 'online',
      onEnd: () => this.dnet(),
    });
  },

  dround(D) {
    const n = D.hs.length;
    return n <= 1
      ? D.rd > 1
        ? 'Finale'
        : D.gr.length > 2
          ? 'Gara a tre'
          : 'Duello'
      : n <= 2
        ? 'Semifinali'
        : n <= 4
          ? 'Quarti di finale'
          : 'Ottavi di finale';
  },

  board() {
    const D = Net.db;

    if (!D) {
      return '';
    }

    const L = Net.duels();

    const st = p => {
      const r = Net.raw(p.id);
      return !r
        ? 'uscito'
        : Net.falso(p)
          ? 'valori non validi'
          : r.rr !== D.rid
            ? 'in arrivo'
            : r.f > 0
              ? r.f.toFixed(3).replace('.', ',') + ' s'
              : r.f < 0
                ? (DWHY[r.w] || 'fermo').replace('!', '').toLowerCase()
                : 'in gara';
    };

    const ch = Net.champ();
    return (
      `<h3>${this.dround(D)}, ${strada(D.st).breve}, ${D.ds} m</h3><ol class="duels">` +
      L.map(
        d =>
          `<li>` +
          d.L.map(
            p =>
              `<div class="${d.w === p ? 'win' : d.ok ? 'out' : ''}"><b>${stemmaImg(p.look.te, 26)}` +
              `${esc(p.name)}${p.me ? ' (tu)' : ''}</b><small>${p.boss ? 'Boss, ' : ''}` +
              `${p.cc} cc</small><em>${d.L.length > 1 ? st(p) : 'passa il turno'}</em></div>`,
          ).join('') +
          `</li>`,
      ).join('') +
      `</ol>` +
      (ch
        ? `<p class="champ">` +
          (ch.me
            ? D.hs.length > 1 || D.rd > 1
              ? 'Hai vinto il tabellone!'
              : D.gr.length > 2
                ? 'La gara è tua!'
                : 'Il duello è tuo!'
            : 'Vince ' + esc(ch.name) + '!') +
          `</p>`
        : '') +
      `<p class="fine">Conta la somma di reazione e tempo` +
      (D.gr.some(p => p.boss) ? '. Chi è in modalità Boss vince le sue sfide' : '') +
      `.</p>`
    );
  },

  posta() {
    const N = Net;
    const v = N.bt();
    const me = N.peers.find(p => p.me);

    if (!N.r || !me) {
      return '';
    }

    if (S.posta) {
      return (
        `<p>In gioco un piatto da <b>${eur(S.posta.tot)}</b>. Chi esce dalla stanza perde la ` +
        `posta.</p>`
      );
    }

    if (!v || (N.db && !N.champ() && !N.duels().every(d => d.ok))) {
      return '';
    }

    const n = N.peers.filter(p => N.accetta(p)).length;
    const si = N.accetta(me);
    return (
      `<h3>Posta: ${eur(v)} a testa</h3><p>` +
      (n
        ? (n === 1 ? 'Un pilota ci sta' : n + ' piloti ci stanno') + ', piatto da ' + eur(v * n)
        : 'Il piatto va') +
      ` a chi vince il tabellone. ` +
      (N.peers.some(p => p.boss)
        ? '<b>Attenzione: ' +
          esc(
            N.peers
              .filter(p => p.boss)
              .map(p => p.look.name)
              .join(', '),
          ) +
          ' in modalità Boss, vince sempre.</b> '
        : '') +
      `Corre solo chi accetta. Hai ${eur(S.money)}.</p><div class="row">` +
      (si
        ? btn('ptira', 'Mi ritiro')
        : S.money < v
          ? '<p>Non hai abbastanza soldi per questa posta.</p>'
          : btn('pacc', 'Ci sto, ' + eur(v), 'main')) +
      `</div>`
    );
  },

  bctl() {
    const D = Net.db;

    if (!D || !Net.isHost || !Net.r) {
      return '';
    }

    const L = Net.duels();
    const ok = L.every(d => d.ok);
    const ch = Net.champ();

    if (ch || (ok && !L.some(d => d.w))) {
      return btn('dnew', D.hs.length < 2 && D.rd < 2 ? 'Rivincita' : 'Nuovo tabellone', 'main');
    }

    return ok
      ? btn('dadv', 'Via al prossimo turno', 'main')
      : btn('dadv', 'Prosegui senza aspettare');
  },

  dnet() {
    if (!race || !race.net) {
      return;
    }

    const D = Net.db;
    const r = race;
    const P = r.P;
    const asp = r.manca();
    const d = D && D.rid === r.rid ? Net.duels().find(d => d.L.some(p => p.me)) : 0;
    const mio = D && D.gr.find(p => p.me);

    const T =
      mio && D.rid === r.rid && Net.falso(mio)
        ? 'Squalificato: valori non validi'
        : d && d.ok && d.w
          ? d.w.me
            ? 'Hai vinto!'
            : 'Ha vinto ' + d.w.name
          : P.lost
            ? r.why
            : asp.length
              ? 'Aspetto ' + asp.map(b => b.info.name).join(' e ') + '…'
              : 'Aspetto i risultati…';

    const win = d && d.w?.me;

    if (d) {
      this.dT1 = { rid: r.rid, T, win };
    }

    const X = this.dT1?.rid === r.rid ? this.dT1 : { T };

    const h =
      `<section class="panel"><header><h1>Drag online</h1></header><div class="scroller">` +
      `<div class="band"><h2>${esc(X.T)}</h2>` +
      (P.lost && X.T !== r.why ? `<p>${esc(r.why)}</p>` : '') +
      `</div>${this.avaria()}${this.dtab(P, r.riv, r.dist)}${this.board()}${this.posta()}` +
      (!Net.r
        ? '<p>Collegamento con la stanza perso.</p>'
        : Net.isHost
          ? ''
          : Net.champ()
            ? ''
            : '<p>Il direttore di gara dà il via al prossimo turno.</p>') +
      `<div class="row">${this.bctl()}` +
      `${btn('lobby', 'Torna alla stanza')}</div></div></section>`;

    app.hidden = false;

    if (this.cur === 'res' && h === this.lh) {
      return;
    }

    const y = app.querySelector('.s-res .scroller')?.scrollTop || 0;
    this.cur = 'res';
    this.lh = h;
    app.className = 's-res';
    app.innerHTML = h;
    app.querySelector('.scroller').scrollTop = y;
  },
});

// Cambiando strada o distanza, le regolazioni mai toccate a mano seguono da sole
UI.cambia = function (f) {
  const L = RETTI.filter(
    D => S.adj[D.id] && JSON.stringify(S.adj[D.id]) === JSON.stringify(autoSetup(S.mount, D)),
  );

  f();

  for (const D of L) {
    S.adj[D.id] = autoSetup(S.mount, D);
  }

  if (L.length) {
    save();
  }

  this.re();
};

Object.assign(ACT, {
  tst(v) {
    UI.tm.st = v;
    UI.re();
  },

  tcc(v) {
    UI.tm.cc = +v;
    UI.re();
  },

  tapri(v) {
    UI.tm.st = v;
    UI.go('tempi');
  },

  tcorri(v) {
    if (UI.dr.st !== v) {
      ACT.dst(v);
    }

    UI.go('drag');
  },

  dsf(v) {
    UI.dr.sf = +v;
    UI.re();
  },

  dbet(v) {
    UI.dr.bet = +v;
    UI.re();
  },

  opost(v) {
    Net.r?.presence({ bt: +v }).catch(() => {});

    if (+v && S.money < +v) {
      Net.punta(0);
      UI.toast('Ti mancano ' + eur(+v - S.money) + ' per questa posta');
    } else {
      Net.punta(+v);
    }
  },

  pacc() {
    Net.punta(Net.bt());
  },

  ptira() {
    Net.punta(0);
  },

  dnew() {
    Net.dragNew(UI.dr.st, distPer(strada(UI.dr.st), UI.dr.dist));
  },

  onc(v) {
    UI.dr.nc = +v;
    UI.re();
  },

  dadv() {
    Net.dragNext();
  },

  ddist(v) {
    UI.cambia(() => (UI.dr.dist = +v));
  },

  dst(v) {
    UI.cambia(() => {
      UI.dr.st = UI.tr = strada(v).id;
      UI.dr.met = null;
    });
  },

  dmode(v) {
    UI.dr.mode = v;
    UI.re();
  },

  ddiff(v) {
    UI.dr.diff = v;
    UI.re();
  },

  dgo() {
    UI.dgo();
  },

  dnext() {
    UI.drun();
  },

  dagain() {
    const g = UI.dr.ult;

    if (!g || g.mode === 'soldi' || g.mode === 'tab') {
      return;
    }

    UI.dr.via = g;
    UI.drun();
  },
});
