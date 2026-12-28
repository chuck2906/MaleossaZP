// Regia della gara: camera di inseguimento, riprese prima del via e all'arrivo,
// fumo di gomma, polvere, scintille e scie degli stop. Guarda la gara e basta: non tocca fisica,
// tempi e rete.
const CINE = { viste: 0 };

const dolce = x => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};

// Particelle: un solo disegno. Si scrive un granello quando nasce, poi lo muove la scheda grafica
class Polveri {
  constructor(g, q, sole) {
    const N = (this.N = [90, 200, 320][q]);
    const G = (this.G = new THREE.InstancedBufferGeometry());
    G.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    );
    G.setIndex([0, 1, 2, 0, 2, 3]);
    G.instanceCount = N;
    this.A = ['aP', 'aV', 'aC'].map(n => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);

      if (n === 'aV') {
        for (let i = 0; i < N; i++) {
          a.array[i * 4 + 3] = 1;
        }
      }

      if (n === 'aP') {
        for (let i = 0; i < N; i++) {
          a.array[i * 4 + 3] = -99;
        }
      }

      G.setAttribute(n, a);
      return a;
    });
    this.i = 0;
    // sbuffo: macchie morbide sovrapposte. r = luce, g = densità
    const n = 64;
    const D = new Uint8Array(n * n * 4);
    const r = mulberry(77);

    const B = [...Array(26)].map(() => {
      const a = r() * 6.28;
      const d = Math.sqrt(r()) * 0.52;
      return [Math.cos(a) * d, Math.sin(a) * d, 0.14 + r() * 0.26, 0.4 + r() * 0.6];
    });

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = ((x + 0.5) / n) * 2 - 1;
        const v = ((y + 0.5) / n) * 2 - 1;
        let d = 0;
        let l = 0;

        for (const [a, b, s, k] of B) {
          const e = ((u - a) ** 2 + (v - b) ** 2) / (s * s);

          if (e < 4) {
            const w = k * Math.exp(-e * 1.6);
            d += w;
            l += w * (((v - b) / s) * 0.5 + 0.55);
          }
        }

        const o = (y * n + x) * 4;
        const f = clamp((1 - Math.hypot(u, v)) * 2.6, 0, 1);
        D[o] = clamp(d ? l / d : 0.5, 0, 1) * 255;
        D[o + 1] = (1 - Math.exp(-d * 0.9)) * f * 255;
        D[o + 3] = 255;
      }
    }

    const t = (this.t = new THREE.DataTexture(D, n, n));
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    // colore premoltiplicato: il fumo copre, le scintille si sommano. L'alfa sotto (quanto brilla)
    // resta com'è
    this.m = new THREE.ShaderMaterial({
      uniforms: { T: { value: 0 }, t: { value: t }, so: { value: new THREE.Color(sole) } },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        `attribute vec4 aP,aV,aC;uniform float T;varying vec2 u;varying vec4 k;void ` +
        `main(){float t=T-aP.w,a=t/aV.w,s=mix(aC.x,aC.y,sqrt(clamp(a,0.,1.)));` +
        `u=position.xy*.5+.5;k=vec4(a,aC.z,aC.w,0.);` +
        `if(a<0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}\n        ` +
        `vec4 q;if(aC.z>1.5){vec3 p=aP.xyz+aV.xyz*t;p.y-=4.9*t*t;p.y=max(p.y,aC.y);vec3 ` +
        `w=(viewMatrix*vec4(aV.x,aV.y-9.8*t,aV.z,0.)).xyz;vec2 ` +
        `d=normalize(w.xy+vec2(1e-4,0.));q=viewMatrix*vec4(p,1.);` +
        `q.xy+=d*position.x*(.02+length(w.xy)*.011)+vec2(-d.y,d.x)*position.y*aC.x;` +
        `}\n        else{vec3 p=aP.xyz+aV.xyz*(1.-exp(-2.2*t))/2.2;` +
        `p.y=max(p.y+s*.35*a,aP.y-.1+s*.72);q=viewMatrix*vec4(p,1.);float ` +
        `r=aC.w*6.283+t*(aC.w-.5)*1.6,c=cos(r),e=sin(r);q.xy+=mat2(c,e,-e,c)*position.xy*s;` +
        `}\n        k.w=smoothstep(.5,1.9,-q.z);gl_Position=projectionMatrix*q;}`,
      fragmentShader:
        `uniform sampler2D t;uniform vec3 so;varying vec2 u;varying vec4 k;void main(){vec4 ` +
        `c;float a=k.x;if(k.y>1.5){vec2 e=u*2.-1.;float f=(1.-e.y*e.y)*(1.-e.x*e.x)*(1.-a);` +
        `c=vec4(mix(vec3(9.,2.1,.25),vec3(14.,8.5,3.4),f)*f,0.);}\n        ` +
        `else{vec4 x=texture2D(t,u);float d=x.g*smoothstep(0.,.07,a)*(1.-a)*(1.-a)*k.w;vec3 ` +
        `h=k.y<.5?vec3(.56,.59,.64):k.y<1.2?vec3(.44,.35,.24):vec3(.4,.45,.56);` +
        `d*=k.y<.5?.56*(1.-2.*k.y):k.y<1.2?.4:.2;` +
        `c=vec4(h*mix(vec3(.5,.56,.68),so*1.25,x.r)*d,d);}\n        ` +
        `gl_FragColor=c;\n        ` +
        `#include <tonemapping_fragment>\n        ` +
        `#include <colorspace_fragment>\n      ` +
        `}`,
    });
    this.o = new THREE.Mesh(G, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 6;
    g.add(this.o);
  }

  // tipo: 0 gomma (verso .5 sfuma), 1 polvere, 1.4 scarico, 2 scintilla (b = quota della strada)
  nasce(x, y, z, vx, vy, vz, vita, a, b, tipo) {
    const i = this.i * 4;
    const [P, V, C] = this.A;
    this.i = (this.i + 1) % this.N;
    P.array.set([x, y, z, this.m.uniforms.T.value], i);
    V.array.set([vx, vy, vz, vita], i);
    C.array.set([a, b, tipo, Math.random()], i);
    P.needsUpdate = V.needsUpdate = C.needsUpdate = true;
  }

  dispose() {
    this.G.dispose();
    this.m.dispose();
    this.t.dispose();
  }
}

// Scia dello stop: una striscia sottile lungo gli ultimi metri percorsi dal fanale
class Scie {
  constructor(g, B) {
    this.K = 15;
    this.b = B.map(b => {
      const p = new THREE.Vector3();
      const v = new THREE.Vector3();
      let n = 0;
      let o = null;
      b.sc.root.updateMatrixWorld(true);
      b.sc.root.traverse(m => {
        if (!m.isMesh || !m.material.isMeshBasicMaterial || !m.material.vertexColors) {
          return;
        }

        const c = m.geometry.attributes.color;
        const a = m.geometry.attributes.position;
        let k = 0;

        for (let i = 0; i < c.count; i++) {
          if (c.getX(i) > 0.3 && c.getY(i) < 0.09) {
            v.fromBufferAttribute(a, i);
            p.add(v);
            k++;
          }
        }

        if (k) {
          n += k;
          o = o || m;
        }
      });
      return o ? { b, o, c: p.multiplyScalar(1 / n), L: [] } : null;
    }).filter(Boolean);
    const n = this.b.length * this.K * 2;
    const G = (this.G = new THREE.BufferGeometry());
    const ix = [];
    this.p = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.c = new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage);
    G.setAttribute('position', this.p);
    G.setAttribute('uv', this.c);

    for (let k = 0; k < this.b.length; k++) {
      for (let i = 0; i < this.K - 1; i++) {
        const a = (k * this.K + i) * 2;
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    G.setIndex(ix);
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        'varying vec2 u;void main(){u=uv;' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 u;void main(){float e=1.-u.x*u.x;' +
        'gl_FragColor=vec4(vec3(1.25,.045,.02)*e*e*u.y,1.);\n#include ' +
        '<tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Mesh(G, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 5;
    g.add(this.o);
  }

  agg(cam, io, ripresa, dt) {
    const K = this.K;
    const a = _r1;
    const s = _r2;
    const t = _r3;
    let j = 0;

    for (const T of this.b) {
      const b = T.b;
      const L = T.L;

      const forte =
        b.down > 0
          ? 0
          : clamp((b.v - 11) / 24, 0, 1) * (b.brk > 0.08 ? 1.9 : b === io && !ripresa ? 0.22 : 1);

      T.o.updateWorldMatrix(true, false);
      const q = T.o.localToWorld(a.copy(T.c));

      if (dt > 0) {
        if (L.length && L[0].distanceToSquared(q) > 400) {
          L.length = 0;
        }

        const passo = 0.25 + b.v * 0.008;

        if (L.length < 2 || L[1].distanceTo(q) > passo) {
          L.unshift(q.clone());
        } else {
          L[0].copy(q);
        }

        if (L.length > K) {
          L.length = K;
        }
      }

      const max = b === io && !ripresa ? 1.5 : 5.5;
      let l = 0;

      for (let i = 0; i < K; i++) {
        const p = L[Math.min(i, L.length - 1)] || q;
        const n = L[Math.min(i + 1, L.length - 1)] || q;
        const m = L[Math.max(0, Math.min(i, L.length - 1) - 1)] || q;

        if (i) {
          l += p.distanceTo(m);
        }

        s.subVectors(m, n);
        t.subVectors(cam.position, p);
        s.cross(t);
        const z = s.length();
        s.multiplyScalar(z > 1e-5 ? 0.03 / z : 0);
        const f = forte * Math.max(0, 1 - l / max) ** 1.6 * (i >= L.length ? 0 : 1);
        this.p.setXYZ(j, p.x + s.x, p.y + s.y, p.z + s.z);
        this.c.setXY(j++, -1, f);
        this.p.setXYZ(j, p.x - s.x, p.y - s.y, p.z - s.z);
        this.c.setXY(j++, 1, f);
      }
    }

    this.p.needsUpdate = this.c.needsUpdate = true;
  }

  dispose() {
    this.G.dispose();
    this.m.dispose();
  }
}

// Fili d'aria ai due lati di chi è in scia: trattini sottili che scorrono indietro, più visibili
// quando la scia è forte. Un solo disegno, niente quando non serve
class Fili {
  constructor(g) {
    const N = (this.N = 7);
    const r = mulberry(31);
    // lato, distanza dallo scooter, altezza, lunghezza, punto di partenza
    this.L = [...Array(N * 2)].map((_, i) => [
      i % 2 ? 1 : -1,
      0.62 + r() * 0.4,
      0.35 + ((i >> 1) / N) * 1.25 + r() * 0.1,
      0.7 + r() * 0.8,
      r(),
    ]);
    const G = (this.G = new THREE.BufferGeometry());
    this.p = new THREE.BufferAttribute(new Float32Array(N * 24), 3).setUsage(
      THREE.DynamicDrawUsage,
    );
    this.c = new THREE.BufferAttribute(new Float32Array(N * 16), 2).setUsage(
      THREE.DynamicDrawUsage,
    );
    G.setAttribute('position', this.p);
    G.setAttribute('uv', this.c);
    G.setIndex([...Array(N * 2)].flatMap((_, i) => [0, 1, 2, 1, 3, 2].map(k => i * 4 + k)));
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        'varying vec2 u;void main(){u=uv;' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 u;void main(){float e=1.-u.x*u.x;' +
        'gl_FragColor=vec4(vec3(.9,.95,1.),e*u.y);\n#include ' +
        '<tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Mesh(G, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 6;
    this.o.visible = false;
    this.t = 0;
    g.add(this.o);
  }

  agg(cam, P, dt) {
    const forza =
      P.down > 0 ? 0 : clamp((P.scia || 0) / SCIA.max, 0, 1) * clamp((P.v - 8) / 14, 0, 1);
    this.o.visible = forza > 0.08;

    if (!this.o.visible) {
      return;
    }

    // con meno movimento restano, più tenui e quasi fermi
    const calmo = ridotto();
    this.t += dt * (calmo ? 0.25 : 0.9 + P.v * 0.035);
    const c = Math.cos(P.h);
    const s = Math.sin(P.h);
    let j = 0;

    for (const [lato, largo, alto, lungo, da] of this.L) {
      const k = (this.t + da) % 1;
      const f = 1.9 - k * 3.6; // dal muso a dietro la coda
      const vede = forza * Math.sin(k * Math.PI) * (calmo ? 0.16 : 0.34);
      const l = lato * (largo + k * k * 0.25);

      for (const [avanti, luce] of [
        [f, vede],
        [f - lungo, 0],
      ]) {
        _r1.set(P.x + c * avanti - s * l, P.y + alto, P.z + s * avanti + c * l);
        _r2.set(c, 0, s).cross(_r3.subVectors(cam.position, _r1)).normalize().multiplyScalar(0.009);
        this.p.setXYZ(j, _r1.x + _r2.x, _r1.y + _r2.y, _r1.z + _r2.z);
        this.c.setXY(j++, -1, luce);
        this.p.setXYZ(j, _r1.x - _r2.x, _r1.y - _r2.y, _r1.z - _r2.z);
        this.c.setXY(j++, 1, luce);
      }
    }

    this.p.needsUpdate = this.c.needsUpdate = true;
  }

  dispose() {
    this.G.dispose();
    this.m.dispose();
  }
}

const _r1 = new THREE.Vector3();
const _r2 = new THREE.Vector3();
const _r3 = new THREE.Vector3();

class Regia {
  constructor(r) {
    this.r = r;
    // le riprese prima del via sono disegnate per chi parte a destra: a sinistra si specchiano
    this.kd = r.T.cor / 2.6;
    this.lato = r.mio < 0 ? -1 : 1;
    this.pv = new Polveri(r.g, GFX.q, r.def.sunC);
    this.sc = new Scie(r.g, r.bikes);
    this.fili = new Fili(r.g);
    this.d = r.P.d;
    this.ac = 0;
    this.vp = 0;
    this.urto = 0;
    this.tv = 0;
    this.em = new Map(r.bikes.map(b => [b, { f: 0, p: 0, s: 0 }]));
    this.pos = new THREE.Vector3();
    this.occ = new THREE.Vector3();
    this.giu = e => {
      const k = this.c;

      if (
        !k ||
        r.paused ||
        r.ended ||
        (e.type === 'keydown' && (e.repeat || /^(Escape|KeyP|KeyC|Tab|F\d+)$/.test(e.code))) ||
        e.target?.closest?.('#pause,#avviso,#chat')
      ) {
        return;
      }

      this.salta();
    };
    addEventListener('pointerdown', this.giu, true);
    addEventListener('keydown', this.giu, true);

    if (salvataggio.opt.cine !== 0) {
      const n = CINE.viste++;

      const L = r.net
        ? [
            ['basso', Math.max(0.1, -2.6 - r.t - 1.3)],
            ['entra', 1.3],
          ]
        : n
          ? [['entra', 1.9]]
          : [
              ['ponte', 2.6],
              ['basso', 2.1],
              ['entra', 1.5],
            ];

      this.apri('via', L);
    }
  }

  apri(k, L) {
    this.c = { k, L, t: 0 };
    document.body.classList.add('cine');
    document.body.classList.toggle('arrivo', k === 'arrivo');
    const e = document.getElementById('salta');

    if (e) {
      e.textContent = isTouch ? 'Tocca per saltare' : 'Premi un tasto o clicca per saltare';
    }
  }

  chiudi() {
    this.c = null;
    document.body.classList.remove('cine', 'arrivo');
  }

  salta() {
    const c = this.c;
    const r = this.r;

    if (!c) {
      return;
    }

    if (c.k === 'via') {
      this.chiudi();
    } else if (c.t > 0.6) {
      this.chiudi();

      if (!r.net && r.endT) {
        r.endT = Math.min(r.endT, r.t);
      }
    }
  }

  // vero finché la ripresa iniziale tiene fermo il conto alla rovescia. Online il tempo non si
  // ferma mai: la ripresa sta nei secondi d'attesa
  intro(dt) {
    const c = this.c;
    const r = this.r;

    if (!c || c.k !== 'via') {
      return false;
    }

    if (r.test) {
      this.chiudi();
      return false;
    }

    const gp = [...(navigator.getGamepads?.() || [])].find(Boolean);

    if (gp?.buttons.some(b => b.pressed)) {
      this.salta();
      return false;
    }

    if (!(r.net && r.wt)) {
      c.t += dt;
    }

    if (c.t >= c.L.reduce((a, x) => a + x[1], 0) || (r.net && r.t > -2.6)) {
      this.salta();
      return false;
    }

    if (!r.net) {
      this.passo(dt);
    }

    return !r.net;
  }

  // un passo della gara: fumo, polvere, scintille
  passo(dt) {
    const r = this.r;
    const T = r.T;
    const pv = this.pv;
    const q = [0.45, 0.75, 1][GFX.q];
    const R = Math.random;
    pv.m.uniforms.T.value += dt;

    for (const b of r.bikes) {
      const e = this.em.get(b);
      const wb = b.sc.wb / 2;
      const c = Math.cos(b.h);
      const s = Math.sin(b.h);
      const px = (f, l) => b.x + c * f - s * l;
      const pz = (f, l) => b.z + s * f + c * l;
      const vx = c * b.v;
      const vz = s * b.v;

      if (b.sc.root.visible === false) {
        continue;
      }

      if (b.down > 0) {
        if (b.v > 1.5) {
          e.s += dt * 70 * q;

          while (e.s > 1) {
            e.s--;
            const f = R() * 1.2 - 0.6;
            const w = (R() - 0.5) * 3;
            pv.nasce(
              px(f, b.downS * 0.4),
              b.y + 0.06,
              pz(f, b.downS * 0.4),
              vx * (0.3 + R() * 0.5) - s * w,
              0.6 + R() * 2.6,
              vz * (0.3 + R() * 0.5) + c * w,
              0.25 + R() * 0.45,
              0.011,
              b.y + 0.015,
              2,
            );
          }

          e.p += dt * 14 * q;

          while (e.p > 1) {
            e.p--;
            pv.nasce(
              px(-0.4, 0),
              b.y + 0.15,
              pz(-0.4, 0),
              vx * 0.25,
              0.5,
              vz * 0.25,
              0.9 + R() * 0.6,
              0.25,
              1.1,
              1,
            );
          }
        }

        continue;
      }

      // gomma: tanta se la ruota pattina davvero, poca nei primi metri
      const via = r.t >= 0 && b.thr > 0.45 && b.v > 0.25 && b.v < 17;

      const n = via
        ? (b.pat && b.v < 14 ? 85 : b.s < 16 ? 48 * (1 - b.s / 22) : 0) * (1 - b.v / 21)
        : 0;

      e.f += dt * n * q;

      while (e.f > 1) {
        e.f--;
        const l = (R() - 0.5) * 0.2;
        const w = (R() - 0.5) * 3.6;
        const k = -(0.3 + R() * 2);
        pv.nasce(
          px(-wb - 0.02, l),
          b.y + 0.1,
          pz(-wb - 0.02, l),
          c * k - s * w + vx * 0.45,
          0.2 + R() * 0.8,
          s * k + c * w + vz * 0.45,
          0.8 + R() * 0.9,
          0.16,
          0.6 + R() * 0.7,
          0.46 * (1 - clamp(n / 40, 0, 1)),
        );
      }

      // miscela bruciata allo scarico, solo due tempi e solo da fermo o quasi
      if (!(b.c?.t4 || cilindrataMaxi(b.cc)) && b.v < 5) {
        e.s += dt * (2.5 + 8 * b.thr) * q;

        while (e.s > 1) {
          e.s--;
          // con più cilindri fumano gli scarichi di tutti e due i lati
          const lato = [160, 344].includes(b.sc.look.cc) && R() < 0.5 ? -0.21 : 0.17;
          pv.nasce(
            px(-wb - 0.3, lato),
            b.y + 0.3,
            pz(-wb - 0.3, lato),
            -c * (1 + R()),
            0.25 + R() * 0.3,
            -s * (1 + R()),
            0.7 + R() * 0.6,
            0.05,
            0.34,
            1.4,
          );
        }
      }

      // polvere: fitta fuori dalla riga bianca, un velo in scia ad alta velocità
      const fu = Math.abs(b.d) > T.riga;

      if (b.v > 7 && (fu || b.v > 24)) {
        e.p += dt * (fu ? 30 : 7) * q * Math.min(1, b.v / 22);

        while (e.p > 1) {
          e.p--;
          const l = (R() - 0.5) * 0.3;
          const w = (R() - 0.5) * 1.6;
          pv.nasce(
            px(-wb - 0.25, l),
            b.y + 0.08,
            pz(-wb - 0.25, l),
            vx * 0.3 - s * w,
            0.3 + R() * 0.5,
            vz * 0.3 + c * w,
            0.45 + R() * 0.5,
            0.1,
            fu ? 0.85 : 0.5,
            1,
          );
        }
      }
    }

    const f = r.fx;
    const P = r.P;

    if (f.crash) {
      this.urto = 1;
      this.scoppio(P, 26, 0);
    } else if (f.hit) {
      this.urto = Math.max(this.urto, 0.55);

      if (P.d > r.T.bor - 0.25 && P.v > 4 && !(this.ts > pv.m.uniforms.T.value)) {
        this.ts = pv.m.uniforms.T.value + 0.09;
        this.scoppio(P, 15, 0.36);
      }
    }

    if (P.done && !P.lost && !this.fine) {
      this.fine = 1;

      if (salvataggio.opt.cine !== 0 && !r.test) {
        this.t0 = r.t;
        const v = Math.max(9, P.v);
        this.tre = {
          s: P.s + v * 0.8,
          d: r.a3
            ? P.d + (this.kd < 1 ? 1.1 : 1.9)
            : this.kd < 1
              ? P.d + (P.d > 1.7 ? -1.15 : 1.15)
              : P.d > 3.3
                ? P.d - 1.9
                : P.d + 2.1,
        };
        this.apri('arrivo', [
          ['traguardo', 1.55],
          ['fronte', 1e9],
        ]);
      }
    }
  }

  scoppio(b, n, l) {
    const c = Math.cos(b.h);
    const s = Math.sin(b.h);
    const R = Math.random;
    n = Math.round(n * [0.45, 0.75, 1][GFX.q]);

    for (let i = 0; i < n; i++) {
      const f = R() * 0.9 - 0.45;
      const w = -(R() * 3.2);
      const k = b.v * (0.35 + R() * 0.5);
      this.pv.nasce(
        b.x + c * f - s * l,
        b.y + 0.25 + R() * 0.45,
        b.z + s * f + c * l,
        c * k - s * w,
        0.4 + R() * 3,
        s * k + c * w,
        0.2 + R() * 0.45,
        0.009 + R() * 0.006,
        b.y + 0.015,
        2,
      );
    }
  }

  // inquadratura: vero se ha deciso la regia, falso se resta la visuale dal manubrio
  camera(c, dt, fermo) {
    if (this.r.test && this.c) {
      this.chiudi();
    }

    const r = this.r;
    const P = r.P;
    const T = r.T;
    const por = innerWidth < innerHeight;
    const k = this.c;
    const rid = ridotto() ? 0.12 : 1;

    if (fermo) {
      dt = 0;
    }

    const a = dt > 0 ? (P.v - this.vp) / dt : 0;
    this.vp = P.v;
    this.ac += (clamp(a, -9, 11) - this.ac) * Math.min(1, dt * 3.2);
    this.d += (P.d - this.d) * Math.min(1, dt * 5);
    this.urto = Math.max(0, this.urto - dt * 2.6);
    this.tv += dt;

    if (k && k.k === 'arrivo') {
      k.t += dt;
    }

    if (!k && r.cm === 1 && !(P.down > 0)) {
      this.sc.agg(c, P, false, dt);
      this.fili.agg(c, P, dt);
      return false;
    }

    if (P.sc.rider) {
      P.sc.rider.visible = true;
    }

    const lungo = r.cm === 2;
    const vk = 1 - Math.exp(-P.v / 26);

    // sul telefono la visuale si sposta verso gli avversari: da che parte sono lo dice r.versoRivali
    const largo =
      r.R && por ? (r.a3 ? lerp(this.kd < 1 ? 1.85 : 2.5, r.cor / 2, dolce(P.v / 9)) : 1.85) : 0;
    const v = largo * r.versoRivali(dt);

    const D =
      (lungo ? 6.1 : 3.5) +
      largo * 2.4 -
      vk * 0.35 +
      (r.a3 ? (por ? 1.2 : 0.9) * (1 - vk) : 0) +
      this.ac * 0.065;

    const H = (lungo ? 2.35 : 1.34) + largo * 0.35 - vk * 0.08;
    const o = T.at(P.s - D, this.d - v);
    const l = T.at(P.s + 5 + vk * 5, (this.d + P.d) / 2 - v);
    const x = this.tv;
    // vicino alla coda di chi sta davanti l'aria è mossa e la visuale trema appena
    const mossa = clamp((P.scia || 0) / SCIA.max - 0.55, 0, 0.45) * Math.min(1, P.v / 25);
    const am =
      (0.0042 * Math.min(1.5, (P.v / 36) ** 1.6) + this.urto * this.urto * 0.05 + mossa * 0.012) *
      rid;
    let fov = 55 + 30 * vk + clamp(this.ac, 0, 8) * 0.45 + (por ? 13 : 0);
    this.pos.set(o.x, o.y + H, o.z);
    this.occ.set(l.x, l.y + 0.42, l.z);
    let rollio = P.down > 0 ? 0 : P.lean * 0.13;

    if (k) {
      const kd = this.kd;

      const f = (p, q, g, k = kd * this.lato) => {
        const a = T.at(p[0], p[1] * k);
        const b = T.at(q[0], q[1] * k);
        return [
          new THREE.Vector3(a.x, a.y + p[2], a.z),
          new THREE.Vector3(b.x, b.y + q[2], b.z),
          por
            ? Math.min(
                80,
                2 * Math.atan(Math.tan((g * Math.PI) / 360) * Math.max(1, 1.1 / c.aspect)) * 57.3,
              )
            : g,
        ];
      };

      const mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
      let t = k.t;
      let i = 0;

      while (i < k.L.length - 1 && t >= k.L[i][1]) {
        t -= k.L[i++][1];
      }

      const [n, du] = k.L[i];
      const u = clamp(t / du, 0, 1);
      const e = dolce(u);
      let V;
      const due = r.R ? 0 : 1.5;

      if (n === 'ponte') {
        V = f(
          mix([64, -3, 8.5], [31, -0.6, 1.5], e),
          mix([6, 0, 3.6], [4, 0.2, 2.9], e),
          lerp(46, 50, e),
        );
      } else if (n === 'basso') {
        V =
          por || due
            ? f(
                mix([4.6, 0.6, 0.42], [3.6, 1.1, 0.7], u),
                mix([0, 2.1, 0.8], [0, 2.4, 0.85], u),
                44,
              )
            : f(
                mix([6.6, -0.5, 0.38], [4.7, 0.25, 0.62], u),
                mix([0, -0.1, 0.95], [0, 0.35, 0.92], u),
                40,
              );
      } else if (n === 'entra') {
        V = f(mix([1.5, 5.4, 0.7], [-1.2, 5.5, 1], Math.min(1, u * 1.4)), [0.1, 2.4, 0.85], 46);
        const w = dolce((u - 0.3) / 0.7);
        V[0].lerp(this.pos, w);
        V[1].lerp(this.occ, w);
        V[2] = lerp(V[2], fov, w);
      } else if (n === 'traguardo') {
        const z = this.tre;
        V = f([z.s, z.d, 0.5], [P.s + 0.4, P.d, 0.95], 44, 1);
      } else {
        const z = t;
        V =
          P.s > 688 && T.via(P.s) > 0.9
            ? f([P.s + 11 - z * 0.7, P.d + 17, 4.6 + z * 0.12], [P.s - 0.5, P.d - 1, -0.1], 36, 1)
            : f(
                [
                  P.s + 4.6 + z * 0.12,
                  r.a3
                    ? P.d + (kd < 1 ? 1.1 : 1.7)
                    : kd < 1
                      ? P.d + (P.d > 1.2 ? -1.2 : 1.2)
                      : P.d > 2
                        ? P.d - 1.7
                        : P.d + 1.7,
                  0.8,
                ],
                [P.s - 0.3, P.d, 0.98],
                50,
                1,
              );
      }

      this.pos.copy(V[0]);
      this.occ.copy(V[1]);
      fov = V[2];
      rollio = 0;
      c.clearViewOffset();
      r.fov = fov;
    } else {
      r.fov = r.fov ? r.fov + (fov - r.fov) * Math.min(1, dt * 4.5) : fov;
    }

    const s1 = Math.sin(x * 83) + 0.6 * Math.sin(x * 131 + 1);
    const s2 = Math.sin(x * 71 + 2) + 0.6 * Math.sin(x * 117);
    const h = P.h;
    const A = k ? 0 : am;
    c.position.copy(this.pos);
    c.position.y += s1 * A;
    c.position.x -= Math.sin(h) * s2 * A * 0.7;
    c.position.z += Math.cos(h) * s2 * A * 0.7;
    rollio += s2 * A * 0.35;
    c.up.set(-Math.sin(h) * rollio, 1, Math.cos(h) * rollio);
    _r1.copy(this.occ);
    _r1.y -= s1 * A * 1.2;
    c.lookAt(_r1);
    this.sc.agg(c, P, !!k, dt);
    this.fili.agg(c, P, dt);
    return true;
  }

  dispose() {
    this.chiudi();
    removeEventListener('pointerdown', this.giu, true);
    removeEventListener('keydown', this.giu, true);
    this.pv.dispose();
    this.sc.dispose();
    this.fili.dispose();
  }
}
