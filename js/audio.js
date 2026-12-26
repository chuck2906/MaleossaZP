// Suono 2 tempi: campioni sintetizzati a più regimi (scoppio, risonanza dell'espansione,
// aspirazione) e missati in tempo reale.
// In alternativa si può caricare una registrazione vera: il gioco ne ricava un ciclo e lo intona
// sui giri.
// Carattere per cilindrata. l: lunghezza di scarico e cassa (più lunga = più cupa), d: durezza
// dello scoppio,
// b e m: spinta su bassi e medi in dB (i medi si sentono anche dal telefono), g: volume, ir:
// irregolarità tra un ciclo e l'altro.
const VOCE = {
  50: { l: 0.72, d: 0.75, b: -4, m: 0, g: 0.66, ir: 0.6 },
  70: { l: 1, d: 1, b: -1, m: 2, g: 0.8, ir: 1 },
  80: { l: 1.1, d: 1.15, b: 0, m: 4, g: 0.88, ir: 1.1 },
  94: { l: 1.22, d: 1.3, b: 0.5, m: 6, g: 0.95, ir: 1.25 },
  95: { l: 1.24, d: 1.35, b: 0.5, m: 6.5, g: 0.97, ir: 1.25 },
  100: { l: 1.34, d: 1.45, b: 1.5, m: 7.5, g: 1.03, ir: 1.4 },
  115: { l: 1.55, d: 1.75, b: 3, m: 9.5, g: 1.15, ir: 1.7 },
  125: { l: 1.65, d: 1.8, b: 3.5, m: 10, g: 1.1, ir: 1.4 },
  180: { l: 2, d: 2.1, b: 5, m: 11.5, g: 1.25, ir: 1.6 },
  // Cristofolini a più cilindri. cil: un elemento per cilindro, con la sua espansione.
  // f: a che punto del giro scoppia, a: forza, l: lunghezza della sua espansione.
  // Le piccole differenze fra i cilindri danno il ringhio: se fossero uguali resterebbe un fischio
  160: {
    l: 1.35,
    d: 1.35,
    b: 4,
    m: 6,
    g: 1.12,
    ir: 1.2,
    seme: 1,
    cil: [
      { f: 0, a: 1, l: 1 },
      { f: 0.47, a: 0.74, l: 1.13 },
    ],
  },
  344: {
    l: 1.7,
    d: 1.3,
    b: 5,
    m: 6,
    g: 1.1,
    ir: 1.4,
    seme: 1,
    cil: [
      { f: 0, a: 1, l: 1 },
      { f: 0.2, a: 0.75, l: 1.2 },
      { f: 0.5, a: 0.45, l: 0.88 },
      { f: 0.71, a: 0.6, l: 1.35 },
    ],
  },
  // 4 tempi. Il mono dell'SH ne fa uno ogni due giri, il bicilindrico del TMAX
  // uno per giro
  300: { l: 2.5, d: 1.7, b: 7, m: 7, g: 1.15, ir: 0.8, sc: 0.5 },
  500: { l: 2.7, d: 1.8, b: 7, m: 8, g: 1.2, ir: 0.7, sc: 1 },
  560: { l: 2.9, d: 2, b: 8, m: 9, g: 1.25, ir: 0.65, sc: 1 },
};

const BANDE = [180, 360, 720, 1440, 2880, 5760]; // centri di ottava per la taratura sul suono vero
const voce = () => (part('cil', salvataggio.mount.cil).id === 'orig' ? 50 : classe());

const Snd = {
  cc: 0,
  banchi: {},
  ctx: null,
  vol: 0.7,
  on: [],
  off: [],
  mode: 'synth',
  user: null,
  RP: [2000, 3400, 5200, 7200, 9200, 11200, 13400],

  init() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }

    const C = window.AudioContext || window.webkitAudioContext;

    if (!C) {
      return;
    }

    const c = (this.ctx = new C());
    this.master = c.createGain();
    this.master.gain.value = this.vol;
    const cp = c.createDynamicsCompressor();
    cp.threshold.value = -14;
    cp.ratio.value = 5;
    this.master.connect(cp).connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = n.getChannelData(0);

    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }

    this.noise = n;

    const nz = (type, f, q) => {
      const s = c.createBufferSource();
      s.buffer = n;
      s.loop = true;
      const b = c.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      const g = c.createGain();
      g.gain.value = 0;
      s.connect(b).connect(g).connect(this.master);
      s.start();
      return { g, b };
    };

    this.wind = nz('lowpass', 500, 0.4);
    this.tyre = nz('bandpass', 1150, 5);
    this.rum = nz('lowpass', 130, 1);
    this.fis = nz('bandpass', 6000, 14);
    this.sfi = nz('highpass', 2600, 0.6);
    this.voices = [];
    this.tipo(voce());
    this.loadSaved();
  },

  setVol(v) {
    this.vol = v;

    if (this.master) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
  },

  tipo(cc) {
    // prepara i campioni della cilindrata e li monta sulle voci
    if (!this.ctx || cc === this.cc) {
      return;
    }

    this.cc = cc;
    const k = VOCE[cc];

    const B =
      this.banchi[cc] ||
      (this.banchi[cc] = {
        on: this.RP.map(r => this.render(r, 1, k)),
        off: this.RP.map(r => this.render(r, 0, k)),
      });

    this.on = B.on;
    this.off = B.off;

    for (const V of this.voices) {
      for (const x of [...V.on, ...V.off, V.u]) {
        if (x) {
          x.s.stop();
        }
      }

      V.g.disconnect();
      V.out.disconnect();
    }

    this.voices = [0, 1, 2, 3].map(i => this.voice(i === 0));
  },

  // Motore a più cilindri: ogni cilindro suona nella sua espansione, poi le voci si sommano
  // insieme al soffio dei carburatori
  renderPiuCilindri(rpm, load, k) {
    // sempre le stesse irregolarità: il timbro è uguale a ogni avvio e per tutti
    const casuale = mulberry(k.seme + rpm + load);
    const sr = this.ctx.sampleRate;
    const giri = Math.max(16, Math.round((rpm / 60) * 0.7));
    const n = Math.round((giri / (rpm / 60)) * sr);
    const b = this.ctx.createBuffer(1, n, sr);
    const o = b.getChannelData(0);
    const per = n / giri;

    for (const cil of k.cil) {
      const l = k.l * cil.l;
      const D = Math.round(sr * 0.00205 * l);
      const D2 = Math.round(sr * 0.00093 * l);
      const dl = new Float32Array(D);
      const d2 = new Float32Array(D2);
      const fr = (2 * Math.PI * (load ? 2100 : 1400)) / Math.pow(l, 0.8) / sr;
      const rr = load ? 0.95 : 0.94;
      const c1 = 2 * rr * Math.cos(fr);
      const salita = Math.exp(-1500 / l / sr);
      const coda = Math.exp(-480 / l / sr);
      // istante e forza di ogni scoppio
      const via = new Int32Array(giri);
      const amp = new Float32Array(giri);

      for (let i = 0; i < giri; i++) {
        const scarto = (casuale() - 0.5) * (load ? 0.022 : 0.05) * k.ir;
        via[i] = Math.max(0, Math.round((i + 0.03 + cil.f + scarto) * per)) % n;
        amp[i] =
          cil.a *
          (load
            ? 1 + (casuale() - 0.5) * 0.36 * k.ir
            : casuale() < 0.45
              ? 0.15 + casuale() * 0.2
              : 0.7 + casuale() * 0.4);
      }

      let p = 0;
      let p2 = 0;
      let lp = 0;
      let lp2 = 0;
      let y1 = 0;
      let y2 = 0;
      let e1 = 0;
      let e2 = 0;
      let soffio = 0;
      let sf = 0;

      for (let pass = 0; pass < 2; pass++) {
        let q = 0;

        for (let i = 0; i < n; i++) {
          while (q < giri && via[q] <= i) {
            e1 += amp[q] * 1.5;
            e2 += amp[q] * 0.8;
            soffio = amp[q];
            q++;
          }

          const caso = casuale() - 0.5;
          sf += (caso - sf) * 0.5;
          const e = e1 - e2 + sf * soffio * (load ? 0.75 : 0.25);
          e1 *= salita;
          e2 *= coda;
          soffio *= 0.9965;
          lp += (dl[p] - lp) * 0.5;
          const x = e - lp * 0.58;
          dl[p] = x;
          p = p + 1 === D ? 0 : p + 1;
          lp2 += (d2[p2] - lp2) * 0.55;
          let y = x + lp2 * 0.36;
          d2[p2] = y;
          p2 = p2 + 1 === D2 ? 0 : p2 + 1;
          const w = y * 0.35 + c1 * y1 - rr * rr * y2;
          y2 = y1;
          y1 = w;
          y = y * 0.9 + w * (load ? 0.15 : 0.07);

          if (pass) {
            o[i] += Math.tanh(y * 1.4);
          }
        }
      }
    }

    // la somma satura: le voci si mescolano e nascono i toni bassi del ringhio
    let hp = 0;
    let prev = 0;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        hp = 0.992 * (hp + o[i] - prev);
        prev = o[i];

        if (pass) {
          o[i] = Math.tanh((hp + 0.25) * (load ? 1.5 : 1.1) * k.d);
        }
      }
    }

    // toglie la componente continua, che farebbe scattare l'altoparlante
    const media = o.reduce((x, y) => x + y, 0) / n;

    for (let i = 0; i < n; i++) {
      o[i] -= media;
    }

    return this.pareggia(b);
  },

  render(rpm, load, k = VOCE[70]) {
    if (k.cil) {
      return this.renderPiuCilindri(rpm, load, k);
    }

    // un secondo circa di motore a regime costante, chiuso su un numero intero di cicli
    const sr = this.ctx.sampleRate;
    const f = (rpm / 60) * (k.sc || 1);
    const cy = Math.max(24, Math.round(f * 0.85));
    const n = Math.round((cy / f) * sr);
    const b = this.ctx.createBuffer(1, n, sr);
    const o = b.getChannelData(0);
    const per = n / cy;
    const D = Math.round(sr * 0.00205 * k.l);
    const D2 = Math.round(sr * 0.00093 * k.l);
    const dl = new Float32Array(D + 1);
    const d2 = new Float32Array(D2 + 1);
    let p = 0;
    let p2 = 0;
    let lp = 0;
    let lp2 = 0;
    let hp = 0;
    let prev = 0;
    let y1 = 0;
    let y2 = 0;
    const amp = new Float32Array(cy);
    const jit = new Float32Array(cy);

    for (let i = 0; i < cy; i++) {
      amp[i] = load
        ? 0.96 + (Math.random() - 0.5) * 0.2 * k.ir
        : Math.random() < 0.45
          ? 0.18 + Math.random() * 0.2
          : 0.75 + Math.random() * 0.4;
      jit[i] = (Math.random() - 0.5) * (load ? 0.012 : 0.05) * k.ir;
    }

    const fr = (2 * Math.PI * (load ? 2350 : 1500)) / Math.pow(k.l, 0.8) / sr;
    const rr = load ? 0.955 : 0.94;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const c = Math.min(cy - 1, (i / per) | 0);
        const ph = i / per - c - jit[c] - 0.02;
        let e = 0;

        if (ph > 0) {
          const t = (ph * per) / sr;
          e = amp[c] * (Math.exp((-t * 1500) / k.l) * 1.5 - Math.exp((-t * 520) / k.l) * 0.75);

          if (ph < 0.35) {
            e += (Math.random() - 0.5) * (load ? 0.34 : 0.12) * amp[c] * Math.exp(-ph * 9);
          }
        }

        const r = dl[p];
        lp += (r - lp) * 0.55;
        let x = e - lp * 0.56;
        dl[p] = x;
        p = (p + 1) % D;
        const q = d2[p2];
        lp2 += (q - lp2) * 0.6;
        let y = x + lp2 * 0.36;
        d2[p2] = y;
        p2 = (p2 + 1) % D2;
        const w = y * 0.35 + 2 * rr * Math.cos(fr) * y1 - rr * rr * y2;
        y2 = y1;
        y1 = w;
        y = y * 0.9 + w * (load ? 0.17 : 0.07);
        hp = 0.992 * (hp + y - prev);
        prev = y;
        o[i] = Math.tanh(hp * (load ? 2.1 : 1.35) * k.d);
      }
    }

    return this.pareggia(b);
  },

  // porta ogni campione allo stesso volume
  pareggia(b) {
    const o = b.getChannelData(0);
    const n = o.length;
    let m = 0;
    let e = 0;

    for (let i = 0; i < n; i++) {
      m = Math.max(m, Math.abs(o[i]));
      e += o[i] * o[i];
    }

    const v = Math.min(0.95 / m, 0.26 / Math.sqrt(e / n));

    for (let i = 0; i < n; i++) {
      o[i] *= v;
    }

    return b;
  },

  voice(main) {
    const c = this.ctx;
    const g = c.createGain();
    const pan = c.createStereoPanner ? c.createStereoPanner() : null;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = main ? 9000 : 4200;
    g.gain.value = 0;
    const lo = c.createBiquadFilter();
    lo.type = 'lowshelf';
    lo.frequency.value = 330;
    const me = c.createBiquadFilter();
    me.type = 'peaking';
    me.frequency.value = main ? 950 : 800;
    me.Q.value = 0.6;
    g.connect(lo).connect(me);

    const eq = BANDE.map(h => {
      const b = c.createBiquadFilter();
      b.type = 'peaking';
      b.frequency.value = h;
      b.Q.value = 1.1;
      return b;
    });

    eq.reduce((a, b) => a.connect(b), me).connect(f);

    if (pan) {
      f.connect(pan);
    }

    const out = pan || f;
    out.connect(this.master);

    // a più cilindri i campioni partono allineati e restano in passo: sfasati si cancellerebbero a
    // vicenda, ogni volta in modo diverso
    const inPasso = !!VOCE[this.cc]?.cil;

    const mk = B =>
      B.map((b, i) => {
        const s = c.createBufferSource();
        const q = c.createGain();
        s.buffer = b;
        s.loop = true;
        q.gain.value = 0;
        s.connect(q).connect(g);
        s.playbackRate.value = 6000 / this.RP[i];
        s.start(0, inPasso ? 0 : Math.random() * b.duration);
        return { s, q };
      });

    const V = { g, f, lo, me, eq, out, pan, on: mk(this.on), off: mk(this.off), u: null };
    return V;
  },

  drive(V, rpm, load, vol, pan = 0, dop = 1, cc = this.cc) {
    const t = this.ctx.currentTime;
    const T = 0.03;
    const R = this.RP;
    const K = VOCE[cc] || VOCE[70];
    const vera = this.mode === 'user' && this.user;
    V.lo.gain.setTargetAtTime(vera ? 0 : K.b, t, 0.05);
    V.me.gain.setTargetAtTime(vera ? 0 : K.m, t, 0.05);
    const E = !vera && salvataggio.timbro?.[cc];
    V.eq.forEach((b, i) => b.gain.setTargetAtTime(E ? +E[i] || 0 : 0, t, 0.05));
    vol *= vera ? 1 : K.g;
    V.g.gain.setTargetAtTime(vol, t, 0.04);

    if (V.pan) {
      V.pan.pan.setTargetAtTime(clamp(pan, -1, 1), t, 0.05);
    }

    const us = this.mode === 'user' && this.user;

    if (us && !V.u) {
      const s = this.ctx.createBufferSource();
      const q = this.ctx.createGain();
      s.buffer = this.user.buf;
      s.loop = true;
      q.gain.value = 0;
      s.connect(q).connect(V.g);
      s.start();
      V.u = { s, q };
    }

    if (V.u) {
      V.u.q.gain.setTargetAtTime(us ? 0.55 + 0.45 * load : 0, t, T);

      if (us) {
        V.u.s.playbackRate.setTargetAtTime(clamp((rpm * dop) / this.user.rpm, 0.12, 4), t, T);
      }
    }

    for (let i = 0; i < R.length; i++) {
      const a = i ? R[i - 1] : 0;
      const b = R[i];
      const e = i < R.length - 1 ? R[i + 1] : 1e6;
      let w =
        i === 0 && rpm < b
          ? 1
          : rpm <= a || rpm >= e
            ? 0
            : rpm < b
              ? (rpm - a) / (b - a)
              : i === R.length - 1
                ? 1
                : (e - rpm) / (e - b);
      w = us ? 0 : Math.sqrt(w);
      V.on[i].q.gain.setTargetAtTime(w * load, t, T);
      V.off[i].q.gain.setTargetAtTime(w * (1 - load) * 0.6, t, T);
      const r = clamp((rpm * dop) / b, 0.05, 10);
      V.on[i].s.playbackRate.setTargetAtTime(r, t, T);
      V.off[i].s.playbackRate.setTargetAtTime(r, t, T);
    }
  },

  // turbina: fischio che sale con la pressione, sfiato quando si chiude il gas
  turbo(bar, thr) {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;
    const b = clamp(bar, 0, 2);
    this.fis.b.frequency.setTargetAtTime(2600 + b * 4200, t, 0.05);
    this.fis.g.gain.setTargetAtTime(b > 0.03 ? 0.05 + b * 0.22 : 0, t, 0.06);

    if ((this.tb0 || 0) > 0.3 && thr < 0.3 && (this.gt || 0) > 0.5) {
      const g = this.sfi.g.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0.32, t);
      g.exponentialRampToValueAtTime(0.001, t + 0.38);
      g.setValueAtTime(0, t + 0.39);
    }

    this.tb0 = b;
    this.gt = thr;
  },

  silence() {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;

    for (const V of this.voices) {
      V.g.gain.setTargetAtTime(0, t, 0.05);
    }

    for (const n of [this.wind, this.tyre, this.rum, this.fis]) {
      n.g.gain.setTargetAtTime(0, t, 0.05);
    }
  },

  frame(P, bikes, cam) {
    if (!this.ctx) {
      return;
    }

    const t = this.ctx.currentTime;
    this.drive(
      this.voices[0],
      P.rpm * (1 + Math.sin(t * 37) * 0.004),
      clamp(P.thr * 1.2, 0, 1),
      P.down > 0 ? 0.06 : 0.42 + 0.2 * P.thr,
    );
    this.turbo(P.bo || 0, P.thr);
    this.wind.g.gain.setTargetAtTime(Math.min(0.3, (P.v / 40) ** 2 * 0.3), t, 0.1);
    this.wind.b.frequency.setTargetAtTime(300 + P.v * 22, t, 0.1);

    const sq =
      P.down > 0 && P.v > 2
        ? 0.35
        : clamp(
            (Math.abs(P.lean) - 0.7) * 0.5 + P.slide * 1.2 + (P.brk > 0.7 && P.v > 12 ? 0.05 : 0),
            0,
            0.22,
          );

    this.tyre.g.gain.setTargetAtTime(P.v > 5 ? sq : 0, t, 0.06);
    this.rum.g.gain.setTargetAtTime(P.shake * 0.8, t, 0.03);

    const o = bikes
      .filter(b => b !== P && b.v > 0.0)
      .map(b => [Math.hypot(b.x - P.x, b.z - P.z), b])
      .sort((a, b) => a[0] - b[0]);

    for (let i = 1; i < 4; i++) {
      const e = o[i - 1];
      const V = this.voices[i];

      if (!e || e[0] > 70) {
        this.drive(V, 6000, 0, 0);
        continue;
      }

      const [d, b] = e;
      const a = angD(Math.atan2(b.z - P.z, b.x - P.x), P.h);
      const vr = b.v * Math.cos(angD(b.h, Math.atan2(P.z - b.z, P.x - b.x))) + P.v * Math.cos(a);
      this.drive(
        V,
        b.rpm * (1 + i * 0.013),
        b.thr ? 1 : 0,
        0.3 / (1 + d * 0.22),
        Math.sin(a) * 0.8,
        1 + clamp(vr, -30, 30) / 340,
        b.cc,
      );
    }
  },

  beep(f, d = 0.18) {
    if (!this.ctx) {
      return;
    }

    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'square';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + d);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(c.currentTime + d);
  },

  thud(k = 1) {
    if (!this.ctx) {
      return;
    }

    const c = this.ctx;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    f.type = 'lowpass';
    f.frequency.value = 700;
    g.gain.setValueAtTime(0.7 * k, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
    s.connect(f).connect(g).connect(this.master);
    s.start(0, Math.random());
    s.stop(c.currentTime + 0.45);
  },

  // --- registrazione reale
  async load(file) {
    this.init();
    const B = await this.ctx.decodeAudioData(await file.arrayBuffer());
    const sr = B.sampleRate;
    const x = new Float32Array(B.length);

    for (let c = 0; c < B.numberOfChannels; c++) {
      const d = B.getChannelData(c);

      for (let i = 0; i < x.length; i++) {
        x[i] += d[i] / B.numberOfChannels;
      }
    }

    this.src = { x, sr, name: file.name };
    // cerca il tratto più forte e regolare
    const W = Math.round(sr * 0.9);
    let best = [-1, 0, 0];

    for (let s = 0; s + W < x.length && s < sr * 180; s += Math.round(sr * 0.45)) {
      let e = 0;

      for (let i = 0; i < W; i += 9) {
        e += x[s + i] ** 2;
      }

      const p = this.pitch(x, s, sr);
      const q = p.c * Math.sqrt(e / (W / 9));

      if (q > best[0]) {
        best = [q, s, p.f];
      }
    }

    this.cut(best[1] / sr, best[2] * 60 || 9000);
    return this.user;
  },

  pitch(x, s, sr) {
    const n = 2048;
    const dec = Math.max(1, Math.round(sr / 12000));
    const r = sr / dec;
    const y = [];

    for (let i = 0; i < n; i++) {
      y.push(x[s + i * dec] || 0);
    }

    let m = y.reduce((a, b) => a + b) / n;
    let e = 0;

    for (let i = 0; i < n; i++) {
      y[i] -= m;
      e += y[i] ** 2;
    }

    let b = 0;
    let bl = r / 150;
    const lo = Math.floor(r / 255);
    const hi = Math.ceil(r / 55);
    const C = [];

    for (let l = lo; l <= hi; l++) {
      let a = 0;

      for (let i = 0; i < n - l; i++) {
        a += y[i] * y[i + l];
      }

      C[l] = ((a / (e || 1)) * n) / (n - l);

      if (C[l] > b) {
        b = C[l];
        bl = l;
      }
    }

    for (const k of [3, 2]) {
      const l = Math.round(bl / k);

      if (l >= lo && C[l] > b * 0.88) {
        bl = l;
        break;
      }
    }

    return { f: r / bl, c: b };
  },

  cut(at, rpm) {
    const { x, sr, name } = this.src;
    const per = (sr * 60) / rpm;
    const n = Math.round(per * Math.max(20, Math.round((0.8 * sr) / per)));
    const f = Math.round(sr * 0.06);
    const s = clamp(Math.round(at * sr), 0, Math.max(0, x.length - n - f - 1));
    const b = this.ctx.createBuffer(1, n, sr);
    const o = b.getChannelData(0);
    let m = 0;

    for (let i = 0; i < n; i++) {
      let v = x[s + i] || 0;

      if (i < f) {
        const k = i / f;
        v = v * Math.sqrt(k) + (x[s + n + i] || 0) * Math.sqrt(1 - k);
      }

      o[i] = v;
      m = Math.max(m, Math.abs(v));
    }

    for (let i = 0; i < n; i++) {
      o[i] *= 0.85 / (m || 1);
    }

    this.user = { buf: b, rpm, at: s / sr, name, len: x.length / sr };
    this.mode = 'user';

    for (const V of this.voices) {
      if (V.u) {
        V.u.s.stop();
        V.u = null;
      }
    }

    this.save();
  },

  idb() {
    return new Promise((r, j) => {
      const q = indexedDB.open('zip26', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('a');
      q.onsuccess = () => r(q.result);
      q.onerror = j;
    });
  },

  async save() {
    try {
      const d = await this.idb();
      const u = this.user;
      d.transaction('a', 'readwrite')
        .objectStore('a')
        .put(
          { d: u.buf.getChannelData(0).slice(), sr: u.buf.sampleRate, rpm: u.rpm, name: u.name },
          'eng',
        );
    } catch (e) {}
  },

  async loadSaved() {
    try {
      const d = await this.idb();
      const q = d.transaction('a').objectStore('a').get('eng');

      q.onsuccess = () => {
        const v = q.result;

        if (!v || this.user) {
          return;
        }

        const b = this.ctx.createBuffer(1, v.d.length, v.sr);
        b.copyToChannel(v.d, 0);
        this.user = { buf: b, rpm: v.rpm, name: v.name };

        if (salvataggio.opt.snd === 'user') {
          this.mode = 'user';
        }
      };
    } catch (e) {}
  },
};

// Taratura: ascolta un'altra scheda o il microfono, ne misura il timbro per ottave e corregge la
// voce della cilindrata.
// Resta solo la misura (sei numeri), l'audio non viene conservato.
const Tara = {
  puo: () =>
    !!navigator.mediaDevices?.getDisplayMedia &&
    !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),

  mic: () => !!navigator.mediaDevices?.getUserMedia,

  bande(x, s, sr) {
    // energia per ottava su 4096 campioni
    const N = 4096;
    const re = new Float32Array(N);
    const im = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      re[i] = (x[s + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    }

    for (let i = 1, j = 0; i < N; i++) {
      let b = N >> 1;

      for (; j & b; b >>= 1) {
        j ^= b;
      }

      j ^= b;

      if (i < j) {
        const t = re[i];
        re[i] = re[j];
        re[j] = t;
      }
    }

    for (let l = 2; l <= N; l <<= 1) {
      const h = l >> 1;
      const a = (-2 * Math.PI) / l;

      for (let k = 0; k < h; k++) {
        const c = Math.cos(a * k);
        const d = Math.sin(a * k);

        for (let i = k; i < N; i += l) {
          const q = i + h;
          const u = re[q] * c - im[q] * d;
          const v = re[q] * d + im[q] * c;
          re[q] = re[i] - u;
          im[q] = im[i] - v;
          re[i] += u;
          im[i] += v;
        }
      }
    }

    return BANDE.map(f => {
      let e = 0;
      const a = Math.ceil(((f / Math.SQRT2) * N) / sr);
      const b = Math.floor((f * Math.SQRT2 * N) / sr);

      for (let i = a; i <= b; i++) {
        e += re[i] * re[i] + im[i] * im[i];
      }

      return e;
    });
  },

  gioco() {
    // timbro della voce attuale, regime per regime
    const c = Snd.ctx;
    const K = VOCE[Snd.cc];
    const F = new Float32Array(BANDE);
    const m = new Float32Array(6);
    const p = new Float32Array(6);
    const G = BANDE.map(() => 1);

    for (const [t, h, g, q] of [
      ['lowshelf', 330, K.b, 1],
      ['peaking', 950, K.m, 0.6],
    ]) {
      const b = c.createBiquadFilter();
      b.type = t;
      b.frequency.value = h;
      b.gain.value = g;
      b.Q.value = q;
      b.getFrequencyResponse(F, m, p);
      m.forEach((v, i) => (G[i] *= v * v));
    }

    return Snd.on.map(b => {
      const d = b.getChannelData(0);
      const o = BANDE.map(() => 0);

      for (let k = 0; k < 6; k++) {
        this.bande(d, Math.floor((k * (d.length - 4096)) / 6), b.sampleRate).forEach(
          (v, i) => (o[i] += v * G[i]),
        );
      }

      const s = o.reduce((a, b) => a + b);
      return o.map(v => v / s);
    });
  },

  async ascolta(da, cc, dire, sec = 10) {
    Snd.init();

    const st =
      da === 'mic'
        ? await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          })
        : await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: { suppressLocalAudioPlayback: false },
          });

    try {
      if (!st.getAudioTracks().length) {
        throw Error('muto');
      }

      Snd.silence();
      Snd.tipo(cc);
      const c = Snd.ctx;
      const sr = c.sampleRate;
      const s = c.createMediaStreamSource(new MediaStream(st.getAudioTracks()));
      const an = c.createAnalyser();
      an.fftSize = 8192;
      s.connect(an);
      const pz = [];
      const t0 = performance.now();

      while (performance.now() - t0 < sec * 1000) {
        await new Promise(r => setTimeout(r, 110));
        dire(Math.ceil(sec - (performance.now() - t0) / 1000));
        const x = new Float32Array(8192);
        an.getFloatTimeDomainData(x);
        let e = 0;

        for (const v of x) {
          e += v * v;
        }

        pz.push({ x, e: Math.sqrt(e / 8192) });
      }

      s.disconnect();
      const mx = Math.max(...pz.map(p => p.e));

      if (mx < 0.002) {
        throw Error('silenzio');
      }

      const g = this.gioco();
      const R = BANDE.map(() => 0);
      const A = BANDE.map(() => 0);
      const giri = [];
      let n = 0;

      for (const p of pz.filter(p => p.e > mx * 0.35)) {
        const b = this.bande(p.x, 2048, sr);
        const t = b.reduce((a, b) => a + b) || 1;
        const q = Snd.pitch(p.x, 2048, sr);
        const ok = q.c > 0.45;
        b.forEach((v, i) => (R[i] += v / t));
        n++;
        let k = [3, 4, 5];

        if (ok) {
          const r = q.f * 60;
          giri.push(r);
          k = [Snd.RP.reduce((a, v, i) => (Math.abs(v - r) < Math.abs(Snd.RP[a] - r) ? i : a), 0)];
        }

        for (const j of k) {
          g[j].forEach((v, i) => (A[i] += v / k.length));
        }
      }

      let d = R.map((v, i) => 10 * Math.log10((v / n + 1e-5) / (A[i] / n + 1e-5)));
      const w = A.map((v, i) => v / n + R[i] / n);
      const W = w.reduce((a, b) => a + b);
      const md = d.reduce((a, v, i) => a + v * w[i], 0) / W;
      d = d.map(v => +clamp((v - md) * 0.8, -9, 9).toFixed(1));
      giri.sort((a, b) => a - b);
      salvataggio.timbro = { ...salvataggio.timbro, [cc]: d };
      salva();
      return {
        d,
        sicuro: giri.length > n * 0.4,
        da: giri[(giri.length * 0.1) | 0],
        a: giri[(giri.length * 0.9) | 0],
      };
    } finally {
      st.getTracks().forEach(t => t.stop());
    }
  },

  prova(cc) {
    Snd.init();

    if (!Snd.ctx) {
      return;
    }

    Snd.tipo(cc);
    const t0 = performance.now();
    const k = (this.k = Math.random());
    const top = cilindrataMaxi(cc) ? 8800 : cc === 50 ? 9000 : 13200;

    const f = () => {
      if (k !== this.k || gara) {
        return;
      }

      const t = (performance.now() - t0) / 1000;

      if (t > 4) {
        return Snd.silence();
      }

      Snd.drive(
        Snd.voices[0],
        t < 0.4
          ? 2300
          : t < 3
            ? 3000 + (top - 3000) * Math.pow((t - 0.4) / 2.6, 0.8)
            : top - (top - 2000) * (t - 3),
        t > 0.4 && t < 3 ? 1 : 0,
        0.55,
      );
      requestAnimationFrame(f);
    };

    f();
  },
};
