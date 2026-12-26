// Motore grafico, officina 3D, comandi e strumenti.
const isTouch = matchMedia('(pointer:coarse)').matches;

const GFX = {
  q: 1,
  sc: 1,

  init(cv) {
    this.r = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.06;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam = new THREE.PerspectiveCamera(55, 1, 0.12, 1900);
    this.quality(salvataggio.opt.gfx);
    addEventListener('resize', () => this.size());
  },

  // tre livelli: 0 bassa, 1 media, 2 alta. Automatica parte da media e scende a bassa solo se il
  // dispositivo non ce la fa
  quality(q) {
    this.auto = !['bassa', 'media', 'alta'].includes(q);
    this.q = q === 'bassa' ? 0 : q === 'alta' ? 2 : 1;
    this.riparti();
    this.size();
  },

  size() {
    const w = innerWidth;
    const h = innerHeight;
    this.pr = Math.max(0.7, Math.min(devicePixelRatio || 1, [1.25, 2, 2][this.q]) * this.sc);
    this.r.setPixelRatio(this.pr);
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
  },

  // risoluzione dinamica: scende solo se i fotogrammi calano davvero, e se scendere non serve a
  // niente torna nitida
  riparti() {
    this.sc = 1;
    this.m = { n: -20, d: [], f: 0, ok: 0, vani: 0, att: 4, fermo: false };
  },

  passo(dt) {
    const m = this.m;

    if (dt > 0.12 || this.fisso) {
      return;
    }

    if (++m.n <= 0) {
      return;
    }

    m.d.push(dt);

    if (m.n < 40) {
      return;
    }

    const d = m.d.sort((a, b) => a - b);
    const som = n => d.slice(0, n).reduce((a, b) => a + b, 0);
    const f = 36 / som(36);
    const sc = this.sc;
    this.fps = 40 / som(40);
    this.peg = d[39] * 1000;
    m.n = 0;
    m.d = [];

    if (m.fermo) {
      return;
    } // uno scatto isolato non deve abbassare la risoluzione

    if (f < 56.5) {
      if (m.giu) {
        if (f < m.f * 1.04) {
          m.vani++;
        } else {
          m.vani = 0;
        }
      }

      m.giu = 0;
      m.ok = 0;

      if (m.vani > 2) {
        m.fermo = true;

        if (this.auto && f < 36) {
          this.lento = 1;
        }

        this.sc = 1;
      } else if (sc > 0.5) {
        if (m.su) {
          m.att = Math.min(40, m.att * 2);
        }

        this.sc = Math.max(0.5, sc * clamp(Math.sqrt(f / 60), 0.8, 0.94));
        m.giu = 1;
        m.su = 0;
      } else if (this.auto && f < 36) {
        this.lento = 1;
      }
    } else {
      m.giu = 0;

      if (f > 58.5 && sc < 1 && ++m.ok >= m.att) {
        m.ok = 0;
        m.su = 1;
        this.sc = Math.min(1, sc * 1.07);
      }
    }

    m.f = f;

    if (this.sc !== sc) {
      this.size();
      m.n = -6;
    }
  },

  // si chiama all'inizio di ogni gara: se in automatico era troppo lenta, da qui in poi scene più
  // leggere
  gara() {
    if (this.lento && this.auto && this.q > 0) {
      this.q = 0;
    }

    this.lento = 0;
    this.riparti();
    this.size();
  },

  disegna(s, c, eff, p) {
    this.r.info.autoReset = false;
    this.r.info.reset();

    if (eff) {
      eff.disegna(s, c, p);
    } else {
      this.r.render(s, c);
    }

    if (salvataggio.opt.fps && performance.now() > (this.tf || 0)) {
      this.tf = performance.now() + 500;
      const e = document.getElementById('fps');
      const i = this.r.info.render;
      e.hidden = !gara;
      e.textContent =
        `${this.fps ? Math.round(this.fps) : '–'} fps · max ${Math.round(this.peg || 0)} ms ` +
        `· js ${(this.js || 0).toFixed(1).replace('.', ',')} ` +
        `· ${this.pr.toFixed(2).replace('.', ',')}x · ${i.calls} dr ` +
        `· ${Math.round(i.triangles / 1000)}k · ${['bassa', 'media', 'alta'][this.q]}`;
    }
  },
};

class Garage {
  constructor() {
    const s = (this.scene = new THREE.Scene());
    s.background = C3('#8f9aa0');
    s.fog = new THREE.Fog('#8f9aa0', 9, 20);
    this.a = 0.8;
    this.y = 1.2;
    this.dist = 3.5;
    this.auto = true;
    s.add(new THREE.HemisphereLight('#ffffff', '#55606a', 1.7));
    const d = new THREE.DirectionalLight('#fff6e6', 3.1);
    d.position.set(3, 5, 3.5);
    d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024);
    Object.assign(d.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 });
    d.shadow.bias = -0.0006;
    d.shadow.normalBias = 0.02;
    s.add(d);
    const b = new THREE.DirectionalLight('#cfe3ff', 1.5);
    b.position.set(-3, 2.5, -4);
    s.add(b);

    const W = (c, r = 0.8, m = 0) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

    const add = (g, m, x, y, z, ry = 0) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.castShadow = o.receiveShadow = true;
      s.add(o);
      return o;
    };

    const f = add(new THREE.PlaneGeometry(40, 40), W('#65727d', 0.38, 0.1), 0, 0, 0);
    f.rotation.x = -Math.PI / 2;
    f.castShadow = false;

    for (const z of [-1.5, 1.5]) {
      const l = add(new THREE.PlaneGeometry(40, 0.1), W('#f2c200', 0.6), 0, 0.003, z);
      l.rotation.x = -Math.PI / 2;
      l.castShadow = false;
    }

    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const x = Math.cos(a) * 6.5;
      const z = Math.sin(a) * 6.5;

      const g = (gm, m, dx, y, dz = 0) =>
        add(
          gm,
          m,
          x - Math.sin(a) * dx - Math.cos(a) * dz,
          y,
          z + Math.cos(a) * dx - Math.sin(a) * dz,
          -a + Math.PI / 2,
        );

      g(new THREE.BoxGeometry(13, 4.4, 0.2), W('#c9d0d3'), 0, 2.2);
      g(new THREE.BoxGeometry(13, 0.35, 0.24), W('#d3151d'), 0, 3.1);
      g(new THREE.BoxGeometry(1.1, 1.5, 0.6), W('#1f6b3c', 0.5), -3.2, 0.75, 0.5);
      g(new THREE.BoxGeometry(1.3, 0.95, 0.6), W('#d3151d', 0.45), -1.7, 0.48, 0.5);

      for (let i = 0; i < 4; i++) {
        g(
          new THREE.BoxGeometry(1.2, 0.02, 0.02),
          W('#e8e8e8', 0.3, 0.6),
          -1.7,
          0.22 + i * 0.21,
          0.81,
        );
      }

      g(new THREE.BoxGeometry(2.4, 0.08, 0.75), W('#9b7a50'), 1.6, 0.9, 0.5);

      for (const q of [-1, 1]) {
        g(new THREE.BoxGeometry(0.08, 0.9, 0.6), W('#33373b'), 1.6 + q * 1.1, 0.45, 0.5);
      }

      g(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 20), W('#2a55a8', 0.5), 3.9, 0.4, 0.5);

      for (let i = 0; i < 5; i++) {
        g(new THREE.TorusGeometry(0.17, 0.06, 8, 20), W('#151515'), 0.7 + i * 0.42, 1.95, 0.2);
      }
    }

    // cavalletto rosso da box
    const st = new Geo();
    const R = '#c0121a';

    for (const z of [-0.17, 0.17]) {
      rod(st, [-0.12, 0.1, z], [-0.02, 0.33, z * 0.6], 0.013, R);
      rod(st, [0.16, 0.1, z], [0.05, 0.33, z * 0.6], 0.013, R);
      st.add(cyl(0.045, 0.045, 0.04, 16), '#ecebe6', M(0.17, 0.045, z * 1.15, Math.PI / 2));
    }

    rod(st, [-0.12, 0.1, -0.17], [-0.12, 0.1, 0.17], 0.013, R);
    rod(st, [0.16, 0.1, -0.17], [0.16, 0.1, 0.17], 0.013, R);
    rod(st, [-0.02, 0.33, -0.1], [0.05, 0.33, 0.1], 0.013, R);
    const m = new THREE.Mesh(st.build(), mats().solid);
    m.castShadow = true;
    s.add(m);
    this.sc = new Scooter(aspettoPilota(), { tex: 2048 });
    this.sc.body.position.set(-this.sc.wb / 2, 0.06, 0);
    s.add(this.sc.root);
    const env = new THREE.Scene();
    env.add(new THREE.HemisphereLight('#fff', '#667', 3));

    const bx = (c, x, y, z, sx, sy, sz) => {
      const o = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        new THREE.MeshBasicMaterial({ color: c }),
      );

      o.position.set(x, y, z);
      env.add(o);
    };

    env.background = C3('#8a949b');
    bx('#ffffff', 0, 6, 0, 6, 0.1, 2);
    bx('#ffffff', 6, 3, 0, 0.1, 3, 4);
    bx('#dfe9ff', -6, 3, 2, 0.1, 3, 4);
    bx('#4a5258', 0, -3, 0, 20, 0.1, 20);
    const pm = new THREE.PMREMGenerator(GFX.r);
    s.environment = this.env = pm.fromScene(env, 0.03).texture;
    pm.dispose();
  }

  refresh() {
    this.sc.build(aspettoPilota());
    this.sc.body.position.x = -this.sc.wb / 2;
  }

  frame(dt) {
    if (this.auto && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      this.a += dt * 0.14;
    }

    const c = GFX.cam;
    const w = innerWidth;
    const h = innerHeight;
    const finestra = document.querySelector('.finestra');

    if (finestra) {
      this.vetrina(finestra, dt, c, w, h);
      return;
    }

    const p = document.querySelector('.panel');
    const r = p && p.getBoundingClientRect();
    let ox = 0;
    let oy = 0;
    let k = 1;

    if (r && r.width) {
      if (r.width < w * 0.8) {
        ox = (-r.right / 2) * (r.right < w * 0.75 ? 1 : 0.96);
        k = clamp((w - r.right) / h / 1.05, 0.45, 1);
      } else {
        oy = (h - r.top) / 2;
        k = clamp((r.top / h) * 1.25 * Math.min(1.2, 1), 0.35, 1);
      }
    }

    const z = ox ? 1 / k : Math.max(1 / k, ((0.78 * h) / w) * Math.min(1, 1));
    const D = this.dist;
    c.fov = Math.min(88, (2 * Math.atan(Math.tan(0.28) * z) * 180) / Math.PI);
    c.position.set(Math.cos(this.a) * D, this.y, Math.sin(this.a) * D);
    c.lookAt(0, 0.58, 0);
    c.setViewOffset(w, h, ox, oy, w, h);
    c.updateProjectionMatrix();
    GFX.disegna(this.scene, c);
  }

  // Ispezione in officina: scooter di fianco dentro il riquadro dato, con i punti da toccare
  // agganciati ai pezzi veri
  vetrina(finestra, dt, c, w, h) {
    const r = finestra.getBoundingClientRect();
    const { wb } = this.sc;
    const verso = this.lato === 'sx' ? -Math.PI / 2 : Math.PI / 2;
    const manca = Math.atan2(Math.sin(verso - this.a), Math.cos(verso - this.a));
    this.a += matchMedia('(prefers-reduced-motion:reduce)').matches
      ? manca
      : manca * Math.min(1, dt * 7);
    const D = 6;
    // maxi e Phantom hanno il cupolino più alto
    const altezza = this.sc.mx === PHANTOM || !this.sc.mx.pic ? 1.62 : 1.4;
    const centro = altezza / 2 - 0.1;
    // sotto lo scooter ci sono le etichette e i due bottoni dei lati
    const riga = finestra.querySelector('.etichette');
    const alto = riga.offsetTop - 10;
    const metriPerPunto = Math.max((wb + 0.8) / r.width, altezza / alto);
    c.fov = (2 * Math.atan((h * metriPerPunto) / 2 / D) * 180) / Math.PI;
    c.position.set(Math.cos(this.a) * D, centro + 0.35, Math.sin(this.a) * D);
    c.lookAt(0, centro, 0);
    c.setViewOffset(w, h, w / 2 - r.left - r.width / 2, h / 2 - r.top - alto / 2, w, h);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();

    const fili = finestra.querySelectorAll('line');
    finestra.querySelectorAll('[data-x]').forEach((punto, i) => {
      const v = (this.vp ||= new THREE.Vector3())
        .set(punto.dataset.x - wb / 2, punto.dataset.y, 0)
        .project(c);
      const x = ((v.x + 1) / 2) * w - r.left;
      const y = ((1 - v.y) / 2) * h - r.top;
      punto.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const e = riga.children[i];
      fili[i].setAttribute('x1', riga.offsetLeft + e.offsetLeft + e.offsetWidth / 2);
      fili[i].setAttribute('y1', riga.offsetTop);
      fili[i].setAttribute('x2', x.toFixed(1));
      fili[i].setAttribute('y2', y.toFixed(1));
    });

    GFX.disegna(this.scene, c);
  }
}

const fmt = t => {
  if (!t || !isFinite(t)) {
    return '–';
  }

  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return (m ? m + ':' : '') + (m && s < 10 ? '0' : '') + s.toFixed(3).replace('.', ',');
};

const Input = {
  k: {},
  t: { s: 0, g: 0, b: 0, p: 0 },
  s: 0,

  init() {
    const map = {
      ArrowLeft: 'l',
      KeyA: 'l',
      ArrowRight: 'r',
      KeyD: 'r',
      ArrowUp: 'g',
      KeyW: 'g',
      ArrowDown: 'b',
      KeyS: 'b',
      Space: 'b',
      KeyQ: 'i',
      KeyE: 'a',
    };

    addEventListener('keydown', e => {
      const tg = e.target.tagName;

      if (/INPUT|SELECT|TEXTAREA/.test(tg)) {
        return;
      }

      if (!gara) {
        return;
      }

      if (map[e.code]) {
        this.k[map[e.code]] = 1;
        e.preventDefault();
      }

      if (e.repeat) {
        return;
      }

      if (e.code === 'KeyC') {
        this.cam();
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        UI.pause();
      }
    });
    addEventListener('keyup', e => {
      if (map[e.code]) {
        this.k[map[e.code]] = 0;
      }
    });
    addEventListener('blur', () => {
      this.k = {};
    });
    const pad = document.getElementById('steer');
    const nub = pad.firstElementChild;

    const mv = e => {
      const r = pad.getBoundingClientRect();
      const x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      this.t.s = Math.sign(x) * Math.pow(Math.abs(x), 1.25);
      const y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      const q = Math.max(0, Math.abs(y) - 0.25) / 0.75;
      this.t.p = -Math.sign(y) * q;
      nub.style.transform = `translate(${x * r.width * 0.36}px,${y * r.height * 0.24}px)`;
    };

    pad.addEventListener('pointerdown', e => {
      pad.setPointerCapture(e.pointerId);
      mv(e);
    });
    pad.addEventListener('pointermove', e => {
      if (e.pressure > 0 || e.buttons) {
        mv(e);
      }
    });

    for (const n of ['pointerup', 'pointercancel']) {
      pad.addEventListener(n, () => {
        this.t.s = this.t.p = 0;
        nub.style.transform = '';
      });
    }

    for (const [id, k] of [
      ['gas', 'g'],
      ['brake', 'b'],
    ]) {
      const b = document.getElementById(id);
      b.addEventListener('pointerdown', e => {
        b.setPointerCapture(e.pointerId);
        this.t[k] = 1;
      });

      for (const n of ['pointerup', 'pointercancel']) {
        b.addEventListener(n, () => (this.t[k] = 0));
      }
    }
  },

  cam() {
    gara.cm = (gara.cm + 1) % 3;
    salvataggio.opt.cam = gara.cm;
    salva();
  },

  read() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    let s = (this.k.r ? 1 : 0) - (this.k.l ? 1 : 0);
    let g = this.k.g ? 1 : 0;
    let b = this.k.b ? 1 : 0;
    const gp = [...(navigator.getGamepads?.() || [])].find(Boolean);
    // rampa della tastiera: tocchi brevi = piccole correzioni
    this.s += clamp(s - this.s, -dt * (s ? 4.2 : 7), dt * (s ? 4.2 : 7));
    let st = this.s;

    if (this.t.s) {
      st = this.t.s;
    }

    let p = this.t.p || (this.k.a ? 1 : 0) - (this.k.i ? 1 : 0);
    g = Math.max(g, this.t.g);
    b = Math.max(b, this.t.b);

    if (gp) {
      const a = gp.axes[0] || 0;
      const y = gp.axes[1] || 0;

      if (Math.abs(y) > 0.2) {
        p = (-Math.sign(y) * (Math.abs(y) - 0.2)) / 0.8;
      }

      if (Math.abs(a) > 0.09) {
        st = Math.sign(a) * Math.pow((Math.abs(a) - 0.09) / 0.91, 1.35);
      }

      g = Math.max(g, gp.buttons[7]?.value || 0, gp.buttons[0]?.pressed ? 1 : 0);
      b = Math.max(b, gp.buttons[6]?.value || 0, gp.buttons[1]?.pressed ? 1 : 0);
      const c = gp.buttons[3]?.pressed;
      const q = gp.buttons[9]?.pressed;

      if (c && !this.gc) {
        this.cam();
      }

      if (q && !this.gp) {
        UI.pause();
      }

      this.gc = c;
      this.gp = q;
    }

    return { steer: st, thr: g, brk: b, peso: clamp(p, -1, 1) };
  },
};

const HUD = {
  el: id => document.getElementById(id),

  start(r) {
    this.r = r;
    document.body.classList.add('racing');
    const T = r.T;
    const c = this.el('map');
    const D = 2;
    let a = 1e9;
    let b = -1e9;
    let e = 1e9;
    let f = -1e9;

    for (let i = 0; i < T.N; i++) {
      a = Math.min(a, T.x[i]);
      b = Math.max(b, T.x[i]);
      e = Math.min(e, T.z[i]);
      f = Math.max(f, T.z[i]);
    }

    const k = Math.min(132 / (b - a), 84 / (f - e));
    c.width = 150 * D;
    c.height = 100 * D;
    this.m = { k: k * D, x: 75 * D - ((a + b) / 2) * k * D, z: 50 * D - ((e + f) / 2) * k * D };
    this.el('msgs').textContent = '';
    this.n = 0;
    this.el('laps').textContent = '';
    this.el('leds').innerHTML = Array.from(
      { length: 28 },
      (_, i) => `<i class="${i > 23 ? 'r' : i > 18 ? 'y' : ''}"></i>`,
    ).join('');
    this.leds = [...this.el('leds').children];
    this.el('peak').style.left =
      clamp(((r.c.shift / 1000 - (r.c.t4 ? 2 : 6)) / 9) * 100, 0, 100) + '%';
    document
      .querySelectorAll('#dash .scale span')
      .forEach((e, i) => (e.textContent = i + (r.c.t4 ? 2 : 6)));
  },

  stop() {
    document.body.classList.remove('racing');
  },

  msg(t, k) {
    const d = document.createElement('p');
    d.textContent = t;
    d.className = k;
    const m = this.el('msgs');
    m.append(d);

    // una scritta per volta: due insieme coprono la strada
    while (m.children.length > 1) {
      m.firstChild.remove();
    }

    setTimeout(() => d.remove(), 2200);
  },
};

const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
