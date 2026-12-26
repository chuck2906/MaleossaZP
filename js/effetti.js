// Effetti finali della gara: la scena si disegna in luce lineare su una texture a mezza precisione
// con antialiasing,
// poi bagliore, sfocatura radiale ai bordi, tone mapping, colore, vignettatura e sRGB, una volta
// sola, nell'ultimo passaggio.
// Nel canale alfa c'è quanto un pixel può brillare: il cielo vale zero, tranne il sole.

const ridotto = () =>
  salvataggio.opt.mosso != null
    ? !!+salvataggio.opt.mosso
    : matchMedia('(prefers-reduced-motion: reduce)').matches;

class Finale {
  static puo(r) {
    return (
      r.capabilities.isWebGL2 &&
      (r.extensions.has('EXT_color_buffer_float') ||
        r.extensions.has('EXT_color_buffer_half_float'))
    );
  }

  constructor(r, q) {
    this.r = r;
    this.n = q > 1 ? 5 : 4;
    const o = { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false };
    this.t = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: 4 });
    this.b = [...Array(this.n)].map(() => new THREE.WebGLRenderTarget(4, 4, o));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.sc = new THREE.Scene();
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
    );
    this.m = new THREE.Mesh(g);
    this.m.frustumCulled = false;
    this.sc.add(this.m);

    const V =
      'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';

    const M = (u, f, x) =>
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: V,
        fragmentShader: 'varying vec2 v;' + f,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        fog: false,
        ...x,
      });

    // solo ciò che supera il bianco, con soglia morbida; ogni lettura pesa meno se è fortissima,
    // così i riflessi piccoli non sfarfallano
    this.luci = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      `uniform sampler2D t;uniform vec2 p;vec4 k(vec2 o){vec4 c=texture2D(t,v+o*p);` +
        `c.rgb=clamp(c.rgb,0.,30.)*clamp(c.a,0.,1.);float ` +
        `l=max(c.r,max(c.g,c.b)),e=clamp(l-1.35,0.,1.3),w=max(l-2.,e*e/2.6)/max(l,1e-4);` +
        `return vec4(c.rgb*w,1.)/(1.+l*w);}\n      ` +
        `void main(){vec4 s=k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.));` +
        `gl_FragColor=vec4(s.rgb/s.a,1.);}`,
    );
    this.giu = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      'uniform sampler2D t;uniform vec2 p;void main(){vec3 s=texture2D(t,v).rgb*4.;' +
        's+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;' +
        'gl_FragColor=vec4(s/8.,1.);}',
    );
    this.su = M(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      'uniform sampler2D t;uniform vec2 p;void main(){vec2 x=vec2(p.x,0.),y=vec2(0.,p.y);' +
        'vec3 ' +
        's=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+x-y).rgb+texture2D(t,v-x+y).rgb)*2.+texture2D(t,v+x*2.).rgb+texture2D(t,v-x*2.).rgb+texture2D(t,v+y*2.).rgb+texture2D(t,v-y*2.).rgb;' +
        'gl_FragColor=vec4(s/12.*.8,1.);}',
      {
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        blendEquation: THREE.AddEquation,
        transparent: true,
      },
    );
    const N = q > 1 ? 12 : 7;
    this.fine = M(
      {
        t: { value: null },
        g: { value: null },
        fu: { value: new THREE.Vector2(0.5, 0.5) },
        io: { value: new THREE.Vector3(0.5, 0.4, 0.3) },
        asp: { value: 1 },
        mo: { value: 0 },
        bl: { value: 0.2 },
      },
      `uniform sampler2D t,g;uniform vec2 fu;uniform vec3 io;uniform float asp,mo,bl;` +
        `\n      float h(vec2 p){return ` +
        `fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n      ` +
        `void main(){vec2 d=(v-fu)*vec2(asp,1.);float ` +
        `r=length(d/vec2(asp,1.)*vec2(1.85,1.5)),gr=h(gl_FragCoord.xy);vec3 c;\n        ` +
        `float ` +
        `m=mo*smoothstep(.34,1.05,r)*smoothstep(.85,1.7,length((v-io.xy)*vec2(asp,1.))/io.z);` +
        `\n        if(m>.0015){c=vec3(0.);float w=0.;for(int i=0;i<${N};i++){float ` +
        `a=(float(i)+gr)/${N}.,k=1.-a*.45;c+=min(texture2D(t,v-(v-fu)*m*a).rgb,vec3(12.))*k;` +
        `w+=k;}c/=w;}else c=texture2D(t,v).rgb;\n        ` +
        `c+=texture2D(g,v).rgb*bl;\n        ` +
        `gl_FragColor=vec4(c,1.);\n        ` +
        `#include <tonemapping_fragment>\n        ` +
        `c=sqrt(gl_FragColor.rgb);c=mix(c,c*c*(3.-2.*c),.24);float l=dot(c,vec3(.3,.59,.11));` +
        `c=mix(vec3(l),c,1.1);c+=vec3(-.012,.002,.02)*(1.-l)*(1.-l)*smoothstep(0.,.25,l);` +
        `c*=mix(vec3(1.),vec3(1.018,1.004,.972),smoothstep(.35,.95,l));\n        ` +
        `vec2 e=(v-.5)*vec2(mix(1.,asp,.35),1.);c*=1.-.2*smoothstep(.42,1.05,length(e));` +
        `c=max(c,0.);\n        ` +
        `gl_FragColor.rgb=c*c;\n        ` +
        `#include <colorspace_fragment>\n        ` +
        `gl_FragColor.rgb+=(gr-.5)/255.;}`,
      { toneMapped: true },
    );
  }

  misura(w, h) {
    if (w === this.w && h === this.h) {
      return;
    }

    this.w = w;
    this.h = h;
    this.t.setSize(w, h);
    this.b.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))));
  }

  passa(mat, da, a, k) {
    if (da) {
      mat.uniforms.t.value = da.texture;
      mat.uniforms.p.value.set(k / da.width, k / da.height);
    }

    this.m.material = mat;
    this.r.setRenderTarget(a);
    this.r.render(this.sc, this.cam);
  }

  // v: km/h. fuga: punto lontano sulla strada, io: centro dello scooter; attorno a lui, entro
  // raggio metri, niente sfocatura
  disegna(s, c, { v = 0, fuga, io, raggio = 1.05 } = {}) {
    const r = this.r;
    const z = r.getDrawingBufferSize(_v2);
    const f = this.fine.uniforms;
    const ac = r.autoClear;
    this.misura(z.x, z.y);
    r.setRenderTarget(this.t);
    r.render(s, c);
    f.asp.value = z.x / z.y;
    f.mo.value = clamp((v - 80) / 110, 0, 1) ** 0.8 * (ridotto() ? 0.045 : 0.17);

    if (fuga) {
      const p = _v3.copy(fuga).project(c);

      if (p.z < 1) {
        f.fu.value.set(clamp(p.x * 0.5 + 0.5, 0.2, 0.8), clamp(p.y * 0.5 + 0.5, 0.25, 0.8));
      }
    }

    if (io) {
      const y = c.position.distanceTo(io);
      const p = _v3.copy(io).project(c);
      f.io.value.set(
        p.x * 0.5 + 0.5,
        p.y * 0.5 + 0.5,
        (raggio * c.projectionMatrix.elements[5] * 0.5) / Math.max(raggio > 0.5 ? 0.5 : 0.1, y),
      );
    }

    r.autoClear = false;
    const b = this.b;
    const n = this.n;
    this.passa(this.luci, this.t, b[0], 1);

    for (let i = 1; i < n; i++) {
      this.passa(this.giu, b[i - 1], b[i], 1);
    }

    for (let i = n - 1; i > 0; i--) {
      this.passa(this.su, b[i], b[i - 1], 1);
    }

    f.t.value = this.t.texture;
    f.g.value = b[0].texture;
    this.passa(this.fine, null, null);
    r.autoClear = ac;
  }

  dispose() {
    this.t.dispose();

    for (const b of this.b) {
      b.dispose();
    }

    for (const m of [this.luci, this.giu, this.su, this.fine]) {
      m.dispose();
    }

    this.m.geometry.dispose();
  }
}

const _v2 = new THREE.Vector2();
const _v3 = new THREE.Vector3();

// Fari e stop: la stessa forma e gli stessi colori, ma con luce vera. Lo stop si accende quando si
// frena; le frecce restano spente
function accendi(b) {
  const u = { value: 0.5 };
  const L = [];
  let m = null;
  b.sc.root.traverse(o => {
    if (!o.isMesh || !o.material.isMeshBasicMaterial || !o.material.vertexColors) {
      return;
    }

    if (!m) {
      m = o.material.clone();
      m.onBeforeCompile = s => {
        s.uniforms.fre = u;
        s.fragmentShader =
          'uniform float fre;\n' +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            '#include ' +
              '<color_fragment>\nif(vColor.r>.3&&vColor.g<.09)diffuseColor.rgb=vec3(1.,.035,.02)*fre;' +
              'else if(vColor.b>.5)diffuseColor.rgb*=3.2;',
          );
      };
      m.customProgramCacheKey = () => 'luci46';
    }

    L.push([o, o.material]);
    o.material = m;
  });
  return {
    agg() {
      u.value += ((b.brk > 0.08 ? 60 : 4) - u.value) * 0.4;
    },

    dispose() {
      for (const [o, v] of L) {
        o.material = v;
      }

      m?.dispose();
    },
  };
}
