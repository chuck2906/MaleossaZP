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
  // Cristofolini a più cilindri: suono ricostruito dalle misure (vedi MISURE)
  160: { b: 0, m: 0, g: 1.75, ordini: 'due' },
  344: { b: 0, m: 0, g: 1.75, ordini: 'quattro' },
  // 4 tempi. Il mono dell'SH ne fa uno ogni due giri, il bicilindrico del TMAX
  // uno per giro
  300: { l: 2.5, d: 1.7, b: 7, m: 7, g: 1.15, ir: 0.8, sc: 0.5 },
  500: { l: 2.7, d: 1.8, b: 7, m: 8, g: 1.2, ir: 0.7, sc: 1 },
  560: { l: 2.9, d: 2, b: 8, m: 9, g: 1.25, ir: 0.65, sc: 1 },
};

// Le cilindrate senza una voce loro stanno a metà fra le due monocilindriche più vicine
{
  const mono = [50, 70, 80, 94, 95, 100, 115, 125, 180];

  for (const { cc } of PARTS.cil.items) {
    if (cc && !VOCE[cc]) {
      const i = mono.findIndex(x => x > cc);
      const [a, b] = i < 0 ? mono.slice(-2) : [mono[i - 1], mono[i]];
      // oltre il più grande si prosegue, ma poco: oltre i 260 cc il suono non cambia più
      const t = (Math.min(cc, 260) - a) / (b - a);
      VOCE[cc] = Object.fromEntries(
        Object.keys(VOCE[a]).map(k => [k, lerp(VOCE[a][k], VOCE[b][k], t)]),
      );
    }
  }
}

// Phantom TCR a quattro cilindri, misurato giro per giro su una ripresa ai box: 22 sgasate da 7.000 a
// 15.000 giri. Nel gioco ci sono solo le misure. Livelli in dB sotto il fondo scala, due cifre per
// voce, a cinque regimi con il gas aperto e chiuso. righe: armoniche del giro, dalla prima. alone:
// quanto ognuna trema da un giro all'altro, misurato a un sesto di giro da lei. fondo: rumore per
// hertz, a terzi d'ottava da 100 Hz a 12,8 kHz
const MISURE = {
  gas: [
    {
      giri: 7600,
      righe:
        '463934315838334338404444434852454150434448464653485150554940435051394552515555596154625747475148',
      alone: '4165504144504955505559565549465248505147565048525453566053534946',
      fondo: '67676970696561575758596061616163646463616059',
    },
    {
      giri: 9300,
      righe:
        '392737273927364040414234364141373843424443415350545053514862574544443941403943434342454440464344',
      alone: '3434373544354338433842434047444141384343464850515053545153586052',
      fondo: '45465052514950525151535658585859606059585654',
    },
    {
      giri: 10900,
      righe:
        '402137223427353340383435363333343547525149464645424651534841453536373541424141413944454243404444',
      alone: '3932373242354436413742364437404343504947464948485253515051474743',
      fondo: '43434344454647515454555555555657585959595654',
    },
    {
      giri: 12400,
      righe:
        '321726213124292431323034293639374239413846524448484145424545464444393637383938364443464544434543',
      alone: '4133353540343436353538323535454648444947494950504545514449454846',
      fondo: '45454545464748484848495152525355565656565554',
    },
    {
      giri: 14100,
      righe:
        '391323242540314034403343435243454452465155514550464648484746433835373634363639454344424544434041',
      alone: '5531393837424038393638384747434046474747524947454645505050434143',
      fondo: '57606364625957555453535353535557575755535251',
    },
  ],
  rilascio: [
    {
      giri: 7600,
      righe:
        '383334384134404444444360595052496060645961595464616259596158485848515560555663575654575158576159',
      alone: '6251515459444648454652485249474750535049556059616163625962595853',
      fondo: '88889091888276716866666666656464636465646362',
    },
    {
      giri: 9000,
      righe:
        '363729303535355139445040416046464746575058545854585557584752576053515150484649504850535456585154',
      alone: '6043434245424352444552474551464949504854595558605557585556565557',
      fondo: '96959185776864626161616162626262626262615856',
    },
    {
      giri: 10500,
      righe:
        '352735373536363437443740454546495051575356565755616063686661555639484549435153556158635754555354',
      alone: '6649505453454746454743444339434349495250515255575355566064555345',
      fondo: '85858687888580746967676666676766646261615958',
    },
    {
      giri: 12000,
      righe:
        '324239353932353938374041384845495655515451515658615753495151474539414144444849464848464548514650',
      alone: '5651515650464647474244474144474848534852535354565855535149474939',
      fondo: '86868889888377716766666667676665646259585756',
    },
    {
      giri: 13700,
      righe:
        '293328423034393738424343414642515247495253555552514454485448444540384237404038424347474543434344',
      alone: '5449485145464647464847454851525152514849565855525050524849454441',
      fondo: '71716966646467686664615959585860616057555454',
    },
  ],
  // fasi delle armoniche a gas aperto, in gradi: danno la forma del colpo
  fasi: [-9, -17, -71, -100, 15, 44, 123, -62, -13, -121, -54, -151, -159, 114, 134, 91],
};

// Il quattro cilindri dà due colpi a giro: con il gas aperto comandano le armoniche pari. Nel
// bicilindrico, due scoppi uguali a mezzo giro, le dispari quasi spariscono
const ORDINI = { quattro: () => 0, due: n => (n % 2 ? -6 : 1) };

// livello numero i di una riga di misure
const letto = (t, i) => -Number(t.slice(i * 2, i * 2 + 2));

// trasformata di Fourier sul posto, la lunghezza è una potenza di due
function trasformata(re, im) {
  const N = re.length;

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
      const z = im[i];
      im[i] = im[j];
      im[j] = z;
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
}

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

  // i campioni di una cilindrata, preparati la prima volta che servono
  banco(cc) {
    const k = VOCE[cc];

    if (k.ordini) {
      return (this.banchi[cc] ||= {
        on: MISURE.gas.map(m => this.renderMisurato(m, 1, k)),
        off: MISURE.rilascio.map(m => this.renderMisurato(m, 0, k)),
      });
    }

    return (this.banchi[cc] ||= {
      on: this.RP.map(r => this.render(r, 1, k)),
      off: this.RP.map(r => this.render(r, 0, k)),
    });
  },

  // monta sulla prima voce il motore del giocatore, sulle altre quello di ogni avversario
  tipo(cc, avversari = []) {
    if (!this.ctx) {
      return;
    }

    const motori = [cc, 0, 1, 2].map((x, i) => {
      const suo = i ? avversari[x] : cc;
      return VOCE[suo] ? suo : cc;
    });

    if (motori.join() === this.motori) {
      return;
    }

    this.motori = motori.join();
    this.cc = cc;
    this.on = this.banco(cc).on;
    this.off = this.banco(cc).off;

    for (const V of this.voices) {
      for (const x of [...V.on, ...V.off, V.u]) {
        if (x) {
          x.s.stop();
        }
      }

      V.g.disconnect();
      V.out.disconnect();
    }

    this.voices = motori.map((x, i) => this.voice(i === 0, x));
  },

  // Motore a più cilindri: costruisce lo spettro misurato a quel regime, armoniche da una parte e
  // tremolio e rumore dall'altra, e con una sola trasformata ne ricava le due onde
  renderMisurato(M, load, k) {
    const N = load ? 65536 : 32768;
    const sr = this.ctx.sampleRate;
    const giri = Math.round(((M.giri / 60) * N) / sr);
    const f1 = (giri * sr) / N;
    const ordine = ORDINI[k.ordini];
    const righe = M.righe.length / 2;
    const aloni = M.alone.length / 2;
    const fondi = M.fondo.length / 2;
    // sempre le stesse irregolarità: il timbro è uguale a ogni avvio e per tutti
    const casuale = mulberry(344 + M.giri + load);
    const fasi = mulberry(9);
    const re = new Float32Array(N);
    const im = new Float32Array(N);
    const alto = Math.min(15000, sr * 0.45);

    // fuori dai terzi d'ottava misurati si scende di 4 dB per volta
    const fondo = f => {
      const u = Math.log2(f / 100) * 3;

      if (u <= 0 || u >= fondi - 1) {
        return letto(M.fondo, u <= 0 ? 0 : fondi - 1) - 4 * (u <= 0 ? -u : u - fondi + 1);
      }

      return lerp(letto(M.fondo, u | 0), letto(M.fondo, (u | 0) + 1), u % 1);
    };

    // armoniche nella parte reale dell'onda. Stesse fasi a ogni regime, così i campioni si
    // mescolano senza cancellarsi
    for (let n = 1; n <= righe && n * f1 < alto; n++) {
      const a = 10 ** ((letto(M.righe, n - 1) + ordine(n)) / 20) * Math.SQRT1_2;
      const caso = fasi() * 2 * Math.PI;
      const fase = MISURE.fasi[n - 1] == null ? caso : (MISURE.fasi[n - 1] * Math.PI) / 180;
      const j = n * giri;
      re[j] += a * Math.cos(fase);
      im[j] += a * Math.sin(fase);
      re[N - j] += a * Math.cos(fase);
      im[N - j] -= a * Math.sin(fase);
    }

    // tremolio e rumore nella parte immaginaria
    for (let j = Math.ceil((60 * N) / sr); (j * sr) / N < alto; j++) {
      const f = (j * sr) / N;
      const n = Math.round(f / f1);
      let forza = 10 ** (fondo(f) / 10);

      if (n > 0 && n <= aloni) {
        const via = (Math.abs(f / f1 - n) / 0.07) ** 2;
        forza += (10 ** ((letto(M.alone, n - 1) + ordine(n)) / 10) * 60) / f1 / (1 + via);
      }

      const a = Math.sqrt(forza * (sr / N) * -Math.log(1 - casuale() * 0.999)) * Math.SQRT1_2;
      const fase = casuale() * 2 * Math.PI;
      const c = a * Math.cos(fase);
      const d = a * Math.sin(fase);
      re[j] -= d;
      im[j] += c;
      re[N - j] += d;
      im[N - j] += c;
    }

    trasformata(re, im);

    const b = this.ctx.createBuffer(1, N, sr);
    const o = b.getChannelData(0);
    let forza = 0;

    for (let i = 0; i < N; i++) {
      forza += re[i] * re[i];
    }

    forza = Math.sqrt(forza / N) || 1;

    // il rumore pulsa insieme agli scoppi
    let segue = 1;

    for (let i = -2000; i < N; i++) {
      const q = (i + N) % N;
      segue += ((re[q] / forza) ** 2 - segue) * 0.03;

      if (i >= 0) {
        // il livello resta quello misurato: a gas chiuso il suono crolla
        o[i] = clamp(re[i] + im[i] * (0.7 + 0.3 * segue), -1, 1);
      }
    }

    b.giri = f1 * 60;
    return b;
  },

  render(rpm, load, k = VOCE[70]) {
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

  voice(main, cc) {
    const B = this.banco(cc);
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
    const inPasso = !!VOCE[cc].ordini;

    const mk = B =>
      B.map((b, i) => {
        const s = c.createBufferSource();
        const q = c.createGain();
        s.buffer = b;
        s.loop = true;
        q.gain.value = 0;
        s.connect(q).connect(g);
        const giri = b.giri || this.RP[i];
        s.playbackRate.value = 6000 / giri;
        s.start(0, inPasso ? 0 : Math.random() * b.duration);
        return { s, q, giri, regime: b.giri || this.RP[i] };
      });

    const V = { cc, g, f, lo, me, eq, out, pan, inPasso, on: mk(B.on), off: mk(B.off), u: null };
    return V;
  },

  drive(V, rpm, load, vol, pan = 0, dop = 1) {
    const t = this.ctx.currentTime;
    const T = 0.03;
    const { cc } = V;
    const K = VOCE[cc];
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

    for (const [L, forza] of [
      [V.on, load],
      // nei motori misurati quanto cala il volume a gas chiuso è già nei campioni
      [V.off, (1 - load) * (V.inPasso ? 1 : 0.6)],
    ]) {
      const ultimo = L.length - 1;

      L.forEach((x, i) => {
        const b = L[i].regime;
        const a = i ? L[i - 1].regime : 0;
        const e = i < ultimo ? L[i + 1].regime : 1e6;
        let w =
          i === 0 && rpm < b
            ? 1
            : rpm <= a || rpm >= e
              ? 0
              : rpm < b
                ? (rpm - a) / (b - a)
                : i === ultimo
                  ? 1
                  : (e - rpm) / (e - b);
        w = us ? 0 : V.inPasso ? w ** 0.7 : Math.sqrt(w);
        x.q.gain.setTargetAtTime(w * forza, t, T);
        x.s.playbackRate.setTargetAtTime(clamp((rpm * dop) / x.giri, 0.05, 10), t, T);
      });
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
    // in scia il vento cala: più piano e più cupo
    const scia = (P.scia || 0) / SCIA.max;
    this.wind.g.gain.setTargetAtTime(
      Math.min(0.3, (P.v / 40) ** 2 * 0.3) * (1 - 0.55 * scia),
      t,
      0.1,
    );
    this.wind.b.frequency.setTargetAtTime((300 + P.v * 22) * (1 - 0.3 * scia), t, 0.1);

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

    // stesso ordine con cui la gara ha montato le voci
    const altri = bikes.filter(b => b !== P);

    for (let i = 1; i < 4; i++) {
      const b = altri[i - 1];
      const V = this.voices[i];
      const d = b ? Math.hypot(b.x - P.x, b.z - P.z) : 1e3;

      if (d > 70 || !(b.v > 0)) {
        this.drive(V, 6000, 0, 0);
        continue;
      }

      const a = angD(Math.atan2(b.z - P.z, b.x - P.x), P.h);
      const vr = b.v * Math.cos(angD(b.h, Math.atan2(P.z - b.z, P.x - b.x))) + P.v * Math.cos(a);
      this.drive(
        V,
        b.rpm * (1 + i * 0.013),
        b.thr ? 1 : 0,
        0.3 / (1 + d * 0.22),
        Math.sin(a) * 0.8,
        1 + clamp(vr, -30, 30) / 340,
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

  // cambio: scatto metallico quando la marcia entra, ingranaggi che grattano quando non entra
  cambio(giudizio) {
    if (!this.ctx) {
      return;
    }

    const c = this.ctx;
    const t = c.currentTime;
    const gratta = giudizio === 'sfollata';
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    s.playbackRate.value = gratta ? 0.5 : 1;
    f.type = 'bandpass';
    f.frequency.value = gratta ? 1900 : 1250;
    f.Q.value = gratta ? 2.5 : 4;

    if (gratta) {
      // un colpo per dente
      for (let i = 0; i < 14; i++) {
        g.gain.setValueAtTime(0.55, t + i * 0.021);
        g.gain.exponentialRampToValueAtTime(0.03, t + i * 0.021 + 0.018);
      }
    } else {
      g.gain.setValueAtTime(giudizio === 'spento' ? 0.2 : 0.6, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    }

    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random());
    s.stop(t + (gratta ? 0.32 : 0.09));

    if (giudizio === 'perfetta') {
      this.beep(1320, 0.09);
    }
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

    trasformata(re, im);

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
      const R0 = Snd.on.map((b, i) => b.giri || Snd.RP[i]);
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
        let k = R0.length > 5 ? [3, 4, 5] : [2, 3, 4];

        if (ok) {
          const r = q.f * 60;
          giri.push(r);
          k = [R0.reduce((a, v, i) => (Math.abs(v - r) < Math.abs(R0[a] - r) ? i : a), 0)];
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
