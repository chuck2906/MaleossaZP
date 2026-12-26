// SS624 a Pioppo: scenario della gara. Misure prese sulle foto aeree raddrizzate lungo la strada.
// Partenza sotto il cavalcavia obliquo dello svincolo, arrivo sotto la passerella tra i due muri,
// poi il viadotto a campate da 43,75 m.

// --- Nastri: una sezione [distanza, altezza] tirata lungo una fila di punti {x,z,h,y,l}. Tanti
// pezzi, una sola geometria
class Nastro {
  constructor() {
    this.p = [];
    this.u = [];
    this.ix = [];
  }

  // sez: elenco di punti oppure funzione(punto) che lo restituisce; duro: spigoli vivi fra un
  // tratto e l'altro; k: metri per ripetizione della texture
  add(F, sez, { duro = 1, k = 4, uv } = {}) {
    const f = typeof sez === 'function' ? sez : () => sez;
    const n = f(F[0]).length;
    const S = duro ? (n - 1) * 2 : n;
    let b = this.p.length / 3;
    F.forEach((c, i) => {
      const P = f(c);
      const sn = Math.sin(c.h);
      const cs = Math.cos(c.h);
      let v = 0;

      const L = P.map((q, j) =>
        j ? (v += Math.hypot(q[0] - P[j - 1][0], q[1] - P[j - 1][1])) : 0,
      );

      const o = j => {
        const [d, y] = P[j];
        this.p.push(c.x - sn * d, c.y + y, c.z + cs * d);
        this.u.push(...(uv ? uv(c.l, d, L[j]) : [c.l / k, L[j] / k]));
      };

      if (duro) {
        for (let j = 0; j < n - 1; j++) {
          o(j);
          o(j + 1);
        }
      } else {
        for (let j = 0; j < n; j++) {
          o(j);
        }
      }

      if (i) {
        for (let j = 0; j < (duro ? n - 1 : n - 1); j++) {
          const a = b + (i - 1) * S + (duro ? j * 2 : j);
          const e = a + S;
          this.ix.push(a, e, a + 1, a + 1, e, e + 1);
        }
      }
    });
    return this;
  }

  mesh(mat, g, sh = 1, ca = 0) {
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    G.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    G.setIndex(this.ix);
    G.computeVertexNormals();
    const m = new THREE.Mesh(G, mat);
    m.receiveShadow = !!sh;
    m.castShadow = !!ca;
    g.add(m);
    return m;
  }
}

const morbido = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

// --- Verde: un'unica texture con ciuffi di foglie, erba, chiome intere per gli alberi lontani e
// corteccia
// le ombreggiature delle foglie nei file 3D sono scurite di 1,3 volte, perché lì non si va oltre il
// bianco: qui tornano alla luce giusta
const FOGLIE = C3('#fff').multiplyScalar(1.3);

const VERDE = {
  // trasparenza pulita: sotto le zone trasparenti resta il colore delle foglie, altrimenti i bordi
  // da lontano diventano neri
  tela(q) {
    const T = q ? 256 : 128;
    const W = T * 4;
    const H = T * 2;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    const r = mulberry(77);
    const R = (a, b) => a + r() * (b - a);
    const k = T / 256;

    const in_ = (i, f) => {
      x.save();
      x.beginPath();
      x.rect((i % 4) * T, (i >> 2) * T, T, T);
      x.clip();
      x.translate((i % 4) * T, (i >> 2) * T);
      x.scale(k, k);
      f();
      x.restore();
    };

    const foglia = (px, py, a, l, w, col) => {
      x.save();
      x.translate(px, py);
      x.rotate(a);
      x.fillStyle = col;
      x.beginPath();
      x.ellipse(l / 2, 0, l / 2, w / 2, 0, 0, 7);
      x.fill();
      x.strokeStyle = 'rgba(255,255,225,.22)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(2, 0);
      x.lineTo(l - 2, 0);
      x.stroke();
      x.restore();
    };

    const verde = (h, l, s = 30) => `hsl(${h + R(-7, 7)},${s + R(-6, 8)}%,${l}%)`;

    // 0 e 1: ciuffi larghi, dal buio dentro al chiaro fuori
    for (const t of [0, 1]) {
      in_(t, () => {
        x.strokeStyle = '#4a3d2b';

        for (let i = 0; i < 9; i++) {
          x.lineWidth = R(1.5, 3.5);
          const a = R(0, 6.3);
          x.beginPath();
          x.moveTo(128, 128);
          x.quadraticCurveTo(
            128 + Math.cos(a) * 50 + R(-15, 15),
            128 + Math.sin(a) * 50 + R(-15, 15),
            128 + Math.cos(a) * 104,
            128 + Math.sin(a) * 104,
          );
          x.stroke();
        }

        for (let i = 0; i < 330; i++) {
          const f = i / 330;
          const a = R(0, 6.3);
          const d = Math.pow(r(), 0.6) * (112 - 14 * Math.sin(a * 3 + t));
          const px = 128 + Math.cos(a) * d * 0.86;
          const py = 128 + Math.sin(a) * d * 0.86;
          foglia(
            px,
            py,
            a + R(-1, 1),
            R(15, 27) * (t ? 0.86 : 1),
            R(6, 10),
            verde(t ? 78 : 70, 23 + f * 27 + R(-5, 8), t ? 21 : 16),
          );
        }
      });
    }

    // 2: aghi di pino
    in_(2, () => {
      for (let i = 0; i < 46; i++) {
        const a = R(0, 6.3);
        const d = Math.sqrt(r()) * 82;
        const px = 128 + Math.cos(a) * d;
        const py = 128 + Math.sin(a) * d;
        const l = 26 + i * 0.7;

        for (let j = 0; j < 24; j++) {
          const b = R(0, 6.3);
          x.strokeStyle = verde(88, l * 0.92 + R(-6, 9), 22);
          x.lineWidth = R(1.4, 2.4);
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(px + Math.cos(b) * R(22, 40), py + Math.sin(b) * R(22, 40));
          x.stroke();
        }
      }
    });
    // 3: ciuffo d'erba, radici in basso
    in_(3, () => {
      for (let i = 0; i < 120; i++) {
        const px = R(60, 196);
        const a = (px - 128) / 150 + R(-0.35, 0.35);
        const h = R(90, 225) * (1 - Math.abs(px - 128) / 150);
        const w = R(3, 6.5);
        x.fillStyle = verde(52, 42 + R(-12, 20), 27);
        x.beginPath();
        x.moveTo(px - w / 2, 256);
        x.quadraticCurveTo(px + a * h * 0.3, 256 - h * 0.6, px + a * h * 0.95, 256 - h);
        x.quadraticCurveTo(px + a * h * 0.3 + w, 256 - h * 0.6, px + w / 2, 256);
        x.fill();
      }

      for (let i = 0; i < 14; i++) {
        const px = R(80, 176);
        const a = (px - 128) / 160;
        const h = R(170, 240);
        x.strokeStyle = '#cdb878';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(px, 256);
        x.lineTo(px + a * h, 256 - h);
        x.stroke();
        x.fillStyle = '#d8c68c';
        x.beginPath();
        x.ellipse(px + a * h, 256 - h, 4, 12, a, 0, 7);
        x.fill();
      }
    });

    // 4: albero intero, 5: pino intero, luce dall'alto
    const chioma = (n, cx, cy, rx, ry, h, sc, pt) => {
      const P = [];

      for (let i = 0; i < n; i++) {
        const a = R(0, 6.3);
        const d = Math.sqrt(r());
        const k = 1 + 0.13 * Math.sin(a * 5 + h);
        P.push([cx + Math.cos(a) * d * rx * k, cy + Math.sin(a) * d * ry * k]);
      }

      P.sort((a, b) => b[1] - a[1]);

      for (const [px, py] of P) {
        const f = clamp((cy + ry - py) / (2 * ry), 0, 1);

        for (let j = 0; j < pt; j++) {
          foglia(
            px + R(-9, 9),
            py + R(-8, 8),
            R(0, 6.3),
            R(8, 14),
            R(4, 7),
            verde(h, 15 + f * 32 + R(-4, 7), sc),
          );
        }
      }
    };

    in_(4, () => {
      x.strokeStyle = '#55452f';
      x.lineCap = 'round';
      x.lineWidth = 13;
      x.beginPath();
      x.moveTo(128, 256);
      x.lineTo(126, 170);
      x.stroke();
      x.lineWidth = 7;

      for (const a of [-46, 40]) {
        x.beginPath();
        x.moveTo(127, 196);
        x.lineTo(127 + a, 140);
        x.stroke();
      }

      chioma(300, 128, 104, 100, 84, 73, 18, 5);
    });
    in_(5, () => {
      x.strokeStyle = '#6b4b35';
      x.lineCap = 'round';
      x.lineWidth = 11;
      x.beginPath();
      x.moveTo(126, 256);
      x.lineTo(130, 90);
      x.stroke();
      chioma(240, 128, 74, 106, 56, 88, 23, 5);
    });
    // 6: cespuglio, 7: rampicante a sinistra e corteccia a destra
    in_(6, () => {
      chioma(200, 128, 170, 112, 78, 60, 22, 5);
    });
    in_(7, () => {
      for (let i = 0; i < 210; i++) {
        const px = R(10, 112);
        const m = 130 + 90 * Math.sin(px * 0.16) + R(0, 24);
        const py = Math.pow(r(), 1.2) * m;
        foglia(px, py + 4, R(0.6, 2.4), R(12, 20), R(9, 14), verde(80, 22 + R(0, 24), 25));
      }

      x.fillStyle = '#6d5a45';
      x.fillRect(130, 0, 126, 256);

      for (let i = 0; i < 420; i++) {
        x.fillStyle = ['#55442f', '#84705a', '#443626', '#96826a'][(r() * 4) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.fillRect(R(130, 252), R(0, 250), R(1.5, 5), R(12, 46));
      }

      x.globalAlpha = 1;
    });
    const d = x.getImageData(0, 0, W, H).data;
    const o = new Uint8Array(W * H * 4);

    const me = [
      [92, 100, 58],
      [84, 98, 52],
      [62, 86, 44],
      [150, 140, 82],
      [74, 86, 46],
      [60, 82, 44],
      [96, 96, 54],
      [80, 94, 50],
    ];

    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        const a = (y * W + i) * 4;
        const b = ((H - 1 - y) * W + i) * 4;
        const t = ((i / T) | 0) + ((y / T) | 0) * 4;
        const A = d[a + 3];
        const w = A < 24 ? 0 : 1;

        for (let c = 0; c < 3; c++) {
          o[b + c] = w ? d[a + c] : me[t][c];
        }

        o[b + 3] = A;
      }
    }

    const t = new THREE.DataTexture(o, W, H, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = q > 1 ? 4 : 1;
    t.needsUpdate = true;
    return t;
  },

  // foglie illuminate come una massa morbida: la normale è quella della chioma, non della singola
  // carta
  materiale(q) {
    const m = new THREE.MeshLambertMaterial({
      color: FOGLIE,
      map: this.tela(q),
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.36,
      alphaToCoverage: q > 0,
    });

    m.onBeforeCompile = s => {
      let f = s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
      );

      if (q) {
        f = f
          .replace(
            '#include <alphatest_fragment>',
            'float cop=clamp((diffuseColor.a-.36)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);' +
              'if(cop<.03)discard;',
          )
          .replace(
            '#include <dithering_fragment>',
            '#include <dithering_fragment>\ngl_FragColor.a=cop;',
          );
      }

      // un po' di sole attraversa le foglie quando si guarda in controluce
      s.fragmentShader = f.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\n      ` +
          `#if NUM_DIR_LIGHTS > 0\n        ` +
          `reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.),3.)*.16;` +
          `\n      #endif`,
      );
    };

    return m;
  },

  // versione per le chiome da 70 metri in su: stessa luce, calcolata sui vertici invece che su ogni
  // pixel
  leggero(q, map, D, sun) {
    const m = new THREE.MeshBasicMaterial({
      color: FOGLIE,
      map,
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.36,
      alphaToCoverage: q > 0,
    });

    const L = D.luce;

    const U = {
      sD: { value: sun },
      sC: { value: C3(D.sunC).multiplyScalar(L.sole / Math.PI) },
      cC: { value: C3(L.medio).multiplyScalar(L.cielo / Math.PI) },
      tC: { value: C3(D.hemi).multiplyScalar(L.cielo / Math.PI) },
    };

    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader =
        'uniform vec3 sD,sC,cC,tC;varying float vV;\n' +
        s.vertexShader.replace(
          '#include <fog_vertex>',
          `#include <fog_vertex>\n      ` +
            `{vec3 ` +
            `nw=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal),pw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition;` +
            `float con=max(dot(normalize(pw),sD),0.);\n      ` +
            `vColor.rgb*=mix(tC,cC,nw.y*.5+.5)+sC*(max(dot(nw,sD),0.)*.8+pow(con,3.)*.16*3.14);` +
            `vV=con;}`,
        );
      let f =
        'varying float vV;\n' +
        s.fragmentShader.replace(
          '#include <fog_fragment>',
          '#ifdef USE_FOG\n{float ' +
            'v5=pow(vV,5.),k=1.-exp(-max(vFogDepth-fogNear,0.)/fogFar*2.4);' +
            'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+vec3(.2,.1,-.02)*v5,min(1.,k*(1.+.5*v5)));' +
            '}\n#endif',
        );

      if (q) {
        f = f
          .replace(
            '#include <alphatest_fragment>',
            'float cop=clamp((diffuseColor.a-.36)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);' +
              'if(cop<.03)discard;',
          )
          .replace(
            '#include <dithering_fragment>',
            '#include <dithering_fragment>\ngl_FragColor.a=cop;',
          );
      }

      s.fragmentShader = f;
    };

    return m;
  },
};

Object.assign(Drag.prototype, {
  // attrezzi comuni alle scene: punti lungo la strada, materiali, calcestruzzo
  basi(K) {
    const { T, rnd, R, tex, noise } = K;

    K.fr = (a, b, st = 5, ex = []) => {
      const S = new Set([a, b, ...ex]);

      for (let v = Math.ceil(a / st) * st; v < b; v += st) {
        S.add(v);
      }

      return [...S].sort((x, y) => x - y).map(s => ({ ...T.at(s, 0), l: s, s }));
    };
    K.sm = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
    // calcestruzzo: segni delle casseforme, colature, macchie
    K.cls = K.La('#fff', {
      side: THREE.DoubleSide,
      map: tex(512, 512, (x, w, h) => {
        x.fillStyle = '#b4ada0';
        x.fillRect(0, 0, w, h);
        noise(x, w, h, 9000, ['#8f897c', '#cdc7b9', '#7f796d', '#a8a294'], 4);

        for (let i = 0; i < 14; i++) {
          const px = rnd() * w;
          const py = rnd() * h;
          const r = R(30, 110);
          const l = x.createRadialGradient(px, py, 0, px, py, r);
          l.addColorStop(0, 'rgba(88,80,66,.16)');
          l.addColorStop(1, 'rgba(88,80,66,0)');
          x.fillStyle = l;
          x.fillRect(0, 0, w, h);
        }

        x.fillStyle = 'rgba(70,64,54,.32)';

        for (let i = 0; i < 4; i++) {
          x.fillRect(0, i * 128, w, 2);
        }

        for (let i = 0; i < 2; i++) {
          x.fillRect(i * 256, 0, 2, h);
        }

        x.fillStyle = 'rgba(235,230,218,.25)';

        for (let i = 0; i < 4; i++) {
          x.fillRect(0, i * 128 + 2, w, 2);
        }

        x.fillStyle = 'rgba(60,54,46,.5)';

        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            x.beginPath();
            x.arc(64 + i * 128, 64 + j * 128, 2.6, 0, 7);
            x.fill();
          }
        }

        for (let i = 0; i < 46; i++) {
          const px = rnd() * w;
          const py = rnd() * h * 0.6;
          const l = R(40, 230);
          const a = x.createLinearGradient(0, py, 0, py + l);
          a.addColorStop(0, 'rgba(70,62,50,.17)');
          a.addColorStop(1, 'rgba(70,62,50,0)');
          x.fillStyle = a;
          x.fillRect(px, py, R(2, 9), l);
        }
      }),
    });
  },

  m_drag(K) {
    this.basi(K);
    K.posti = n => this.posti624(K, n);
    this.sfondo(K, PIOPPO.quota);
    this.terreno624(K);
    this.asfalto624(K);
    this.guardrail624(K);
    this.cavalcavia624(K);
    this.trincea624(K);
    K.strutture('PonteAPonte');
    this.verde624(K);
  },

  // montagne vere attorno alla Conca d'Oro, in scala ridotta dietro a tutto
  // ox, oz: posto della partenza sulla griglia, che è centrata su quella della SS624. giu: quanto
  // abbassarla dove c'è già il terreno dettagliato
  // alto: 1 le montagne vere, meno di 1 le schiaccia (pianura)
  sfondo(K, quota, ox = 0, oz = 0, giu = (x, z, r) => (r < 650 ? 25 : 0), alto = 1) {
    const { mesh, rnd } = K;
    const o = PIOPPO.far;
    const w = o.w;
    const d = u16(o.b);
    const p = [];
    const c = [];
    const U = [];
    const ix = [];
    const col = new THREE.Color();
    const hz = C3('#b4c3cf');
    const F = 0.14;

    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = -o.r + i * o.d - ox;
        const z = -o.r + j * o.d - oz;
        const h = d[j * w + i] / o.k + o.o;
        const r = Math.hypot(x, z);
        p.push(x * F, ((h - quota) * alto - giu(x, z, r)) * F, z * F);
        U.push(x / 520, z / 520);
        const gx = (d[j * w + Math.min(w - 1, i + 1)] - d[j * w + Math.max(0, i - 1)]) / o.k / 600;
        const gz = (d[Math.min(w - 1, j + 1) * w + i] - d[Math.max(0, j - 1) * w + i]) / o.k / 600;
        const li = clamp(0.66 - gx * this.sunV.x * 1.7 - gz * this.sunV.z * 1.7, 0.3, 1.3);
        col
          .set(
            h < 3
              ? '#3d83ad'
              : h < 110
                ? '#a9a58c'
                : h < 450
                  ? '#6f7d45'
                  : h < 800
                    ? '#7c7a55'
                    : '#9a917a',
          )
          .multiplyScalar(h < 3 ? 1 : li * (0.9 + rnd() * 0.15))
          .lerp(hz, clamp(0.08 + r / 19000, 0, 0.72));
        c.push(col.r, col.g, col.b);

        if (i < w - 1 && j < w - 1) {
          const a = j * w + i;
          ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
        }
      }
    }

    const mt = K.tex(512, 512, (x, w, h) => {
      x.fillStyle = '#f4f2ec';
      x.fillRect(0, 0, w, h);

      for (let i = 0; i < 5200; i++) {
        const r = K.R(1, 5.5);
        x.fillStyle = ['#a9b494', '#c3c7ac', '#fff', '#d9cfba', '#8f9d7c'][(rnd() * 5) | 0];
        x.globalAlpha = K.R(0.2, 0.65);
        x.beginPath();
        x.ellipse(rnd() * w, rnd() * h, r * 1.4, r, rnd() * 3, 0, 7);
        x.fill();
      }

      x.globalAlpha = 1;
    });

    const m = mesh(
      p,
      U,
      ix,
      new THREE.MeshBasicMaterial({
        map: mt,
        vertexColors: true,
        fog: false,
        side: THREE.DoubleSide,
      }),
      0,
    );

    m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    m.renderOrder = -4;
    m.frustumCulled = false;
    m.onAfterRender = r => r.clearDepth();
    this.farM = m;
    this.farK = F;
  },

  // terra con erba corta, chiara: il colore lo dà ogni vertice
  telaPrato(K) {
    const { tex, noise, rnd, R } = K;
    return tex(512, 512, (x, w, h) => {
      x.fillStyle = '#cfc9b6';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 8000, ['#fff', '#b0a988', '#8f9468', '#e9dfc2', '#77704f'], 5);

      for (let i = 0; i < 5200; i++) {
        const px = rnd() * w;
        const py = rnd() * h;
        const a = R(-0.9, 0.9);
        x.strokeStyle = ['#8e8a58', '#d9cfa4', '#6f7446', '#b9ac78', '#f0e6c4'][(rnd() * 5) | 0];
        x.globalAlpha = R(0.25, 0.7);
        x.lineWidth = R(0.7, 1.8);
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.sin(a) * R(5, 13), py - Math.cos(a) * R(5, 13));
        x.stroke();
      }

      x.globalAlpha = 1;
    });
  },

  // terreno vicino, a strisce parallele alla strada; fitto vicino ai muri della trincea
  terreno624(K) {
    const { T, g, mesh, La, rnd, s0, s1 } = K;
    const D = PIOPPO;
    const cb = atob(D.cls.b);

    const cls = (K.clsAt = (x, z) => {
      const i = Math.floor((x - D.cls.x) / D.cls.d);
      const j = Math.floor((z - D.cls.z) / D.cls.d);

      if (i < 0 || j < 0 || i >= D.cls.w || j >= D.cls.h) {
        return 1;
      }

      const k = j * D.cls.w + i;
      return (cb.charCodeAt(k >> 2) >> ((k & 3) * 2)) & 3;
    });

    const off = [
      6.6, 7.3, 7.45, 8.6, 11, 15, 20, 27, 36, 48, 64, 85, 110, 145, 190, 250, 330, 430, 560,
    ];

    const LN = [...off.map(v => -v).reverse(), ...off];
    const ns = Math.floor((s1 - s0) / 10);

    const gt = this.telaPrato(K);
    const p = [];
    const u = [];
    const c = [];
    const ix = [];
    const io = [];
    const w = LN.length;
    const C = ['#94894f', '#66763a', '#42592a', '#a3987e'].map(C3);
    const cc = new THREE.Color();
    const bo = C3('#a59b80');

    for (let j = 0; j <= ns; j++) {
      for (let i = 0; i < w; i++) {
        const S0 = s0 + j * 10;
        const P = T.at(S0, LN[i]);
        p.push(P.x, T.ground(P.x, P.z, { s: S0, d: LN[i] }), P.z);
        u.push(P.x / 6, P.z / 6);
        cc.set(0);

        for (const [a, b] of [
          [0, 0],
          [7, 0],
          [-7, 0],
          [0, 7],
          [0, -7],
        ]) {
          cc.add(C[cls(P.x + a, P.z + b)]);
        }

        cc.multiplyScalar(0.2 * (0.92 + rnd() * 0.16));

        if (Math.abs(LN[i]) < 9) {
          cc.lerp(bo, 0.6);
        }

        c.push(
          cc.r,
          cc.g,
          cc.b,
          clamp((560 - Math.abs(LN[i])) / 200, 0, 1) * clamp(Math.min(j, ns - j) / 22, 0, 1),
        );

        if (j < ns && i < w - 1 && (i !== off.length - 1 || S0 >= 640)) {
          const a = j * w + i;
          (Math.max(Math.abs(LN[i]), Math.abs(LN[i + 1])) < 340 && j >= 22 && j < ns - 22
            ? io
            : ix
          ).push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
      }
    }

    const m = mesh(
      p,
      u,
      ix,
      La('#fff', { map: gt, vertexColors: true, transparent: true, side: THREE.DoubleSide }),
    );

    m.renderOrder = -1;
    m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    // il centro è pieno e si disegna dopo alberi e case: niente lavoro sprecato dove è già coperto.
    // Le normali sono quelle dell'insieme
    const G = m.geometry;
    G.setIndex([...ix, ...io]);
    G.computeVertexNormals();
    const O = G.clone();
    G.setIndex(ix);
    O.setIndex(io);

    const o = new THREE.Mesh(
      O,
      La('#fff', { map: gt, vertexColors: true, side: THREE.DoubleSide }),
    );

    o.receiveShadow = true;
    o.renderOrder = 0.5;
    g.add(o);
  },

  // --- asfalto: disegno grande (scie, crepe, bordi) + grana fine ripetuta che piega la luce
  // hw: mezza larghezza della strada, per tenere la grana della misura giusta. Sopra ci va la foto
  // del fondo scelto per la strada (js/foto.js)
  matAsfalto(K, hw = 6) {
    const { q, tex, noise, rnd, R } = K;
    const tipo = FONDI[this.def.asfalto] ? this.def.asfalto : 'vecchio';
    const { tono, crepe: rotto } = FONDI[tipo];
    // grana: sassolini in rilievo, normale in RGB e altezza in A
    const n = q ? 256 : 128;
    const H = new Float32Array(n * n);

    for (let i = 0; i < (n * n) / 22; i++) {
      const cx = rnd() * n;
      const cy = rnd() * n;
      const r = R(1.3, 3.3);
      const h = R(0.45, 1);

      for (let y = -4; y <= 4; y++) {
        for (let x = -4; x <= 4; x++) {
          const e = 1 - (x * x + y * y) / (r * r);

          if (e > 0) {
            const k = (((cy + y + n) | 0) % n) * n + (((cx + x + n) | 0) % n);
            H[k] = Math.max(H[k], h * Math.sqrt(e));
          }
        }
      }
    }

    const da = new Uint8Array(n * n * 4);

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const k = y * n + x;
        const a = H[y * n + ((x + 1) % n)] - H[y * n + ((x + n - 1) % n)];
        const b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x];
        const l = 1 / Math.hypot(a, b, 1.1);
        da.set(
          [127.5 - a * l * 127.5, 127.5 - b * l * 127.5, 127.5 + 1.1 * l * 127.5, H[k] * 255],
          k * 4,
        );
      }
    }

    const gr = new THREE.DataTexture(da, n, n);
    gr.wrapS = gr.wrapT = THREE.RepeatWrapping;
    gr.repeat.set((14 * hw) / 6, 28);
    gr.generateMipmaps = true;
    gr.minFilter = THREE.LinearMipmapLinearFilter;
    gr.magFilter = THREE.LinearFilter;
    gr.anisotropy = [1, 4, 8][q];
    gr.needsUpdate = true;
    let me = 0;

    for (const h of H) {
      me += h;
    }

    me /= H.length;

    const crepe = (x, w, h, n, st) => {
      for (let i = 0; i < n; i++) {
        let a = R(0.08, 0.92) * w;
        let y = R(0, h * 0.8);
        const l = R(120, 420);
        x.beginPath();
        x.moveTo(a, y);

        for (let e = y + l; y < e && y < h - 6;) {
          a += R(-13, 13);
          y += R(9, 30);
          x.lineTo(a, Math.min(y, h - 6));
        }

        x.strokeStyle = st;
        x.lineWidth = R(0.8, 1.7);
        x.stroke();
      }
    };

    const W = 512;
    const h = q > 1 ? 2048 : 1024;

    const base = tex(W, h, x => {
      x.fillStyle = tono;
      x.fillRect(0, 0, W, h);
      noise(x, W, h, rotto ? 15000 : 4000, ['#48463f', '#837f78', '#716d66', '#53504a'], 4);
      x.save();

      for (const e of [-h, 0, h]) {
        x.setTransform(1, 0, 0, 1, 0, e);
        const r2 = mulberry(5);

        for (let i = 0; i < 26; i++) {
          const px = r2() * W;
          const py = r2() * h;
          const r = 40 + r2() * 130;
          const l = x.createRadialGradient(px, py, 0, px, py, r);
          const k = r2() < 0.5 ? '30,30,34' : '150,146,138';
          l.addColorStop(0, `rgba(${k},.13)`);
          l.addColorStop(1, `rgba(${k},0)`);
          x.fillStyle = l;
          x.fillRect(px - r, py - r, r * 2, r * 2);
        }
      }

      x.restore();

      for (const [a, k, o] of [
        [0.17, 0.055, 0.34],
        [0.33, 0.055, 0.38],
        [0.67, 0.055, 0.38],
        [0.83, 0.055, 0.34],
        [0.25, 0.035, 0.14],
        [0.75, 0.035, 0.14],
      ]) {
        const l = x.createLinearGradient(W * (a - k), 0, W * (a + k), 0);
        l.addColorStop(0, 'rgba(28,28,32,0)');
        l.addColorStop(0.5, `rgba(28,28,32,${o})`);
        l.addColorStop(1, 'rgba(28,28,32,0)');
        x.fillStyle = l;
        x.fillRect(W * (a - k), 0, W * 2 * k, h);
      }

      for (const e of [0, 1]) {
        const l = x.createLinearGradient(e ? W : 0, 0, e ? W * 0.915 : W * 0.085, 0);
        l.addColorStop(0, 'rgba(168,156,132,.62)');
        l.addColorStop(0.55, 'rgba(150,142,124,.3)');
        l.addColorStop(1, 'rgba(150,142,124,0)');
        x.fillStyle = l;
        x.fillRect(e ? W * 0.9 : 0, 0, W * 0.1, h);
      }

      x.fillStyle = 'rgba(20,20,23,.5)';
      x.fillRect(W * 0.5 - 1, 0, 2, h);
      crepe(x, W, h, (h / 200) * rotto, 'rgba(24,23,22,.45)');
      crepe(x, W, h, (h / 500) * rotto, 'rgba(18,17,16,.7)');
    });

    base.anisotropy = q > 1 ? 16 : 8;

    const ru = q
      ? tex(256, 512, (x, w, h) => {
          x.fillStyle = 'rgb(0,226,0)';
          x.fillRect(0, 0, w, h);

          for (const a of [0.17, 0.33, 0.67, 0.83]) {
            const l = x.createLinearGradient(w * (a - 0.06), 0, w * (a + 0.06), 0);
            l.addColorStop(0, 'rgba(0,150,0,0)');
            l.addColorStop(0.5, 'rgba(0,150,0,.85)');
            l.addColorStop(1, 'rgba(0,150,0,0)');
            x.fillStyle = l;
            x.fillRect(w * (a - 0.06), 0, w * 0.12, h);
          }

          for (let i = 0; i < 900; i++) {
            x.fillStyle = `rgba(0,${R(120, 255) | 0},0,.16)`;
            x.fillRect(rnd() * w, rnd() * h, R(2, 26), R(4, 40));
          }
        })
      : null;

    if (ru) {
      ru.colorSpace = THREE.NoColorSpace;
    }

    const mat = (K.asf6 = K.sm({
      map: base,
      envMapIntensity: 0.62,
      roughness: q ? 1 : 0.86,
      ...(q ? { normalMap: gr, normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: ru } : {}),
    }));

    const foto = Foto.stendi(mat, tipo, hw * 2, 24);

    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, foto);
      s.fragmentShader =
        'uniform sampler2D foto;uniform float quanta;uniform vec2 scala;uniform vec3 medio;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>\n      ` +
            // la grana disegnata lascia il posto alla foto appena arriva
            (q
              ? `{float a=texture2D(normalMap,vNormalMapUv).a,b=` +
                (q > 1 ? 'texture2D(normalMap,vNormalMapUv*.113+.31).a' : me.toFixed(3)) +
                `;diffuseColor.rgb*=mix((1.+(a-${me.toFixed(3)})*.75)*(1.+(b-${me.toFixed(3)})*.32),1.,quanta);}`
              : '') +
            `{vec2 p=vMapUv*scala;vec3 u=texture2D(foto,p).rgb/medio,` +
            `v=texture2D(foto,mat2(.8,.6,-.6,.8)*p*.29+.37).rgb/medio;` +
            `diffuseColor.rgb*=mix(vec3(1.),pow(u,vec3(1.5))*pow(v,vec3(1.3)),quanta);}`,
        );
    };

    return mat;
  },

  // rappezzi e gommate: un solo foglio appoggiato sull'asfalto. stendi = un pezzo, posa = disegna
  // tutto
  gomme(K) {
    const { g, tex, rnd, R } = K;

    const at = tex(512, 512, x => {
      x.clearRect(0, 0, 512, 512);

      for (let i = 0; i < 4; i++) {
        x.save();
        x.translate((i & 1) * 128, (i >> 1) * 256);
        x.fillStyle = [
          'rgba(66,64,60,.5)',
          'rgba(128,124,116,.36)',
          'rgba(74,71,67,.42)',
          'rgba(60,58,55,.46)',
        ][i];
        x.fillRect(8, 8, 112, 240);
        x.strokeStyle = 'rgba(30,28,26,.4)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(8, 8);

        for (const [a, b] of [
          [120, 8],
          [120, 248],
          [8, 248],
          [8, 8],
        ]) {
          x.lineTo(a + R(-2, 2), b + R(-2, 2));
        }

        x.stroke();

        for (let k = 0; k < 700; k++) {
          x.fillStyle = rnd() < 0.5 ? 'rgba(130,128,124,.16)' : 'rgba(28,27,26,.16)';
          x.fillRect(R(10, 118), R(10, 246), R(1, 3), R(1, 3));
        }

        x.restore();
      }

      // gomma: striscia piena, sfumata in fondo
      for (let i = 0; i < 4; i++) {
        const px = 256 + i * 64;
        const l = x.createLinearGradient(0, 0, 0, 512);
        l.addColorStop(0, 'rgba(12,12,14,0)');
        l.addColorStop(0.06, `rgba(12,12,14,${0.85 - i * 0.12})`);
        l.addColorStop(0.45, `rgba(12,12,14,${0.6 - i * 0.1})`);
        l.addColorStop(1, 'rgba(12,12,14,0)');
        x.fillStyle = l;

        for (let k = 0; k < 15; k++) {
          x.globalAlpha = R(0.35, 1);
          x.fillRect(px + 12 + k * 2.7, 0, R(1.6, 2.7), 512);
        }

        x.globalAlpha = 1;

        for (let k = 0; k < 120; k++) {
          x.clearRect(px + R(12, 52), R(0, 512), R(1, 4), R(2, 12));
        }
      }
    });

    at.wrapS = at.wrapT = THREE.ClampToEdgeWrapping;
    const dc = new Nastro();

    const stendi = (a, b, d0, d1, w, t, y = 0.005) => {
      const [u0, u1, v0, v1] = t;
      dc.add(
        K.fr(a, b, 5),
        l => {
          const f = (l.s - a) / (b - a);
          const d = lerp(d0, d1, f);
          return [
            [d - w / 2, y],
            [d + w / 2, y],
          ];
        },
        {
          uv: (l, d) => {
            const f = (l - a) / (b - a);
            const c = lerp(d0, d1, f);
            return [lerp(u0, u1, clamp((d - c) / w + 0.5, 0, 1)), lerp(v0, v1, f)];
          },
        },
      );
    };

    return {
      stendi,

      posa() {
        const dm = new THREE.MeshLambertMaterial({
          map: at,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -2,
        });

        dc.mesh(dm, g).renderOrder = 0;
      },
    };
  },

  // vernice consumata
  vernice(K) {
    const { tex, noise, rnd, R } = K;
    return tex(128, 512, (x, w, h) => {
      x.fillStyle = '#e9e7de';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 900, ['#cfccc0', '#fff', '#bdb9ac'], 6);
      x.globalCompositeOperation = 'destination-out';

      for (let i = 0; i < 620; i++) {
        x.globalAlpha = R(0.15, 0.8);
        x.fillRect(rnd() * w, rnd() * h, R(1, 7), R(2, 16));
      }

      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
    });
  },

  asfalto624(K) {
    const { T, g, q, tex, rnd, R, s0, s1 } = K;
    const uv = (l, d) => [(d + 6) / 12, l / 24];
    const mat = this.matAsfalto(K);
    const N = new Nastro();
    N.add(
      K.fr(s0, s1),
      [
        [-6.05, 0],
        [6.05, 0],
      ],
      { uv },
    );
    N.add(
      K.fr(94, 216),
      l => {
        const e = morbido((l.s - 94) / 14) * morbido((216 - l.s) / 20);
        return [
          [-6 - 3.9 * e, -0.012],
          [-5.95, -0.012],
        ];
      },
      { uv },
    );
    N.mesh(mat, g).renderOrder = 0.4;
    // cordolo di terra e ghiaia ai lati
    const br = new Nastro();
    const bt = K.La('#a39a84', { side: THREE.DoubleSide, map: K.con });

    for (const e of [-1, 1]) {
      for (const [a, b] of [[s0, 662]]) {
        br.add(
          K.fr(a, b),
          [
            [e * 5.95, -0.035],
            [e * 7.4, -0.1],
          ],
          { k: 3 },
        );
      }
    }

    br.mesh(bt, g);
    const { stendi, posa } = this.gomme(K);

    for (let i = 0; i < 17; i++) {
      const a = R(-20, 640);
      const k = (rnd() * 4) | 0;
      const w = R(1.2, 3);
      const d = (rnd() < 0.5 ? -1 : 1) * R(1.2, 4);
      const L = R(3, 11);
      stendi(
        a,
        a + L,
        d,
        d,
        w,
        [
          (k & 1) * 0.25 + 0.012,
          (k & 1) * 0.25 + 0.238,
          1 - (k >> 1) * 0.5 - 0.488,
          1 - (k >> 1) * 0.5 - 0.012,
        ],
        0.004,
      );
    }

    // partenze: le strisce vere di una strada usata per le accelerate, larghe come gomme da scooter
    for (let i = 0; i < 30; i++) {
      const l = rnd() < 0.5 ? -2.6 : 2.6;
      const k = (rnd() * 4) | 0;
      const a = R(-1.4, 2.2);
      const d = l + R(-0.75, 0.75);
      const L = R(6, 34);
      stendi(
        a,
        a + L,
        d,
        d + R(-0.25, 0.25),
        R(0.11, 0.17),
        [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, 1, 0],
        0.007,
      );
    }

    for (let i = 0; i < 9; i++) {
      const a = R(40, 600);
      const d = R(-3.4, 3.4);
      const L = R(10, 32);
      const k = (rnd() * 4) | 0;
      const z = R(-0.5, 0.5);

      for (const e of [-0.72, 0.72]) {
        stendi(
          a,
          a + L,
          d + e,
          d + e + z,
          0.19,
          [0.5 + k * 0.125 + 0.02, 0.5 + k * 0.125 + 0.105, rnd() < 0.5 ? 1 : 0, 0.02],
          0.006,
        );
      }
    }

    posa();
    const vt = this.vernice(K);
    const ln = new Nastro();

    const riga = (a, b, d) =>
      ln.add(
        K.fr(a, b),
        [
          [d, 0.012],
          [d + 0.13, 0.012],
        ],
        { uv: (l, x) => [(x - d) / 0.13, l / 5] },
      );

    for (const d of [-0.2, 0.07]) {
      riga(s0, s1, d);
    }

    riga(s0, 96, -5.05);
    riga(214, s1, -5.05);
    riga(s0, s1, 4.92);
    ln.mesh(
      new THREE.MeshLambertMaterial({
        map: vt,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    ).renderOrder = 1;

    const zt = tex(128, 128, x => {
      x.fillStyle = '#e9e7de';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(128, 64);
      x.lineTo(128, 108);
      x.lineTo(0, 44);
      x.fill();
    });

    const zn = new Nastro();
    zn.add(
      K.fr(136, 196),
      l => {
        const e = morbido((196 - l.s) / 60);
        return [
          [-6.1 - 3 * e, 0.01],
          [-6.1, 0.01],
        ];
      },
      { uv: (l, d) => [(d + 9.1) / 3, l / 3.2] },
    );
    zn.mesh(
      new THREE.MeshLambertMaterial({
        map: zt,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      g,
    );
  },
});

Object.assign(Drag.prototype, {
  // --- guardrail a doppia onda con montanti, distanziatori, bulloni e catarifrangenti
  guardrail624(K) {
    const { T, g, q, tex, noise, rnd, R, s0, s1 } = K;

    const zn = tex(256, 64, (x, w, h) => {
      x.fillStyle = '#c3c8cb';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 900, ['#aab0b4', '#dfe3e5', '#989ea2'], 9);
      x.fillStyle = 'rgba(60,62,64,.55)';
      x.fillRect(0, 0, 2, h);
      x.fillStyle = 'rgba(70,72,74,.8)';

      for (const a of [8, 16]) {
        for (const b of [20, 44]) {
          x.beginPath();
          x.arc(a, b, 2, 0, 7);
          x.fill();
        }
      }

      for (let i = 0; i < 7; i++) {
        x.fillStyle = 'rgba(120,74,44,.2)';
        x.fillRect(rnd() * w, rnd() * h, R(3, 20), R(3, 16));
      }
    });

    K.zinco = K.sm({ map: zn, metalness: 0.62, roughness: 0.44 });

    const onda = e =>
      [
        [0, 0.43],
        [-0.03, 0.45],
        [-0.085, 0.485],
        [-0.085, 0.525],
        [-0.02, 0.57],
        [-0.02, 0.61],
        [-0.085, 0.655],
        [-0.085, 0.695],
        [-0.03, 0.73],
        [0, 0.75],
      ].map(([d, y]) => [e * (6.42 + d), y]);

    const N = new Nastro();
    K.tratti = [
      [1, s0, s1, 0],
      [-1, s0, 112, 0],
      [-1, 204, s1, 0],
    ];
    const uv = (l, d, v) => [l / 4, v / 0.5];

    for (const [e, a, b] of K.tratti) {
      N.add(K.fr(a, b), onda(e), { duro: 0, uv });
    }

    N.add(
      K.fr(112, 204),
      l => {
        const o = 3.75 * morbido((l.s - 104) / 14) * morbido((214 - l.s) / 20);
        return onda(-1).map(([d, y]) => [d - o, y]);
      },
      { duro: 0, uv },
    );
    N.mesh(K.zinco, g, 1, q > 0);
    const P = [];

    for (let v = s0 + 2; v < s1; v += 4) {
      for (const e of [-1, 1]) {
        const o = e < 0 ? 3.75 * morbido((v - 104) / 14) * morbido((214 - v) / 20) : 0;
        P.push([v, e * (6.5 + o), e]);
      }
    }

    K.fila(
      'guardrail-montante',
      P.map(([v, d, e]) => K.posto(v, d, e < 0 ? Math.PI : 0)),
    );
    const C = P.filter((_, i) => i % 6 < 2);
    K.fila(
      'catarifrangente',
      C.map(([v, d, e]) => K.posto(v, d - e * 0.17, 0, 0.6)),
      {
        mat: { variabile1: new THREE.MeshBasicMaterial({ color: '#fff' }) },
        colori: { variabile1: i => C3(C[i][2] > 0 ? '#ff3a22' : '#fff2c8') },
        ombra: 0,
      },
    );
  },

  // --- PARTENZA: cavalcavia dello svincolo. Obliquo di 23°, largo 10,4 m, giunti e pile dove si
  // vedono dall'alto
  cavalcavia624(K) {
    const { T, g, road, La } = K;
    const D = PIOPPO;
    const p0 = T.at(0);
    const av = 9;
    const L = (K.ramp = D.ramp.map(([x, z]) => [x + Math.cos(p0.h) * av, z + Math.sin(p0.h) * av]));
    let lx = 0;
    let b = 1e9;
    let l = 0;
    const du = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);

    for (let i = 0; i < L.length; i++) {
      if (i) {
        l += du(L[i], L[i - 1]);
      }

      const r = du(L[i], [p0.x, p0.z]);

      if (r < b) {
        b = r;
        lx = l;
      }
    }

    const f0 = lx / l;
    const a0 = T.loc(...L[0]);
    const y0 = T.Y(a0.s);
    const yc = T.Y(0) + 7.05;
    const e = L.at(-1);
    const ye = T.dem(...e);
    const ponte = q => q.s > -75 && q.s < 75 && q.d > -49 && q.d < 88;

    const C = road(
      L,
      8.6,
      (c, f) => {
        const u = T.loc(c[0], c[1]);

        if (ponte(u)) {
          return yc - 0.012 * Math.max(0, u.d - 10);
        }

        const a =
          f < f0
            ? lerp(y0, yc - 0.9, morbido((f / f0) * 1.32))
            : lerp(yc, ye, Math.pow((f - f0) / (1 - f0), 1.5));

        return Math.max(a, T.ground(c[0], c[1]) + 0.25);
      },
      (K.asf2 = K.sm({ map: K.asf.map, roughness: 0.92 })),
    );

    const F = C.map(c => {
      const u = T.loc(c[0], c[1]);
      return { x: c[0], z: c[1], h: c[2], l: c[3], y: c[4], d: u.d, s: u.s, k: ponte(u) };
    });

    // terrapieni sotto le rampe
    const te = new Nastro();

    for (const s of [-1, 1]) {
      let r = [];

      const ch = () => {
        if (r.length > 1) {
          te.add(
            r,
            c => [
              [s * 4.3, -0.1],
              [
                s * 9.6,
                Math.min(
                  -0.2,
                  T.ground(c.x - Math.sin(c.h) * 9.6 * s, c.z + Math.cos(c.h) * 9.6 * s) -
                    0.5 -
                    c.y,
                ),
              ],
            ],
            { duro: 0 },
          );
        }

        r = [];
      };

      for (const c of F) {
        if (c.k || (Math.abs(c.d) < 13 && Math.abs(c.s) < 200)) {
          ch();
        } else {
          r.push(c);
        }
      }

      ch();
    }

    te.mesh((K.terra = La('#7d7f4c', { side: THREE.DoubleSide, map: K.con })), g);
    // bretella di immissione: scende dal cavalcavia e si affianca alla statale prima della
    // zebratura. Quella dall'altra parte è chiusa coi blocchi bianchi
    K.vie = [];

    const br = (P, Y) => {
      const L = P.map(([s, d]) => {
        const p = T.at(s, d);
        return [p.x, p.z];
      });
      K.vie.push(L);
      road(L, 4.6, (c, f) => Math.max(Y(f), T.ground(c[0], c[1]) + 0.12), K.asf2);
    };

    br(
      [
        [25, -50],
        [36, -40],
        [50, -32],
        [68, -25],
        [100, -15.5],
        [128, -10.4],
        [156, -8.4],
      ],
      f => lerp(yc, T.Y(150) - 0.03, morbido(f * 1.02)),
    );

    br(
      [
        [-150, -13],
        [-110, -18],
        [-60, -20.5],
        [-20, -27],
        [4, -38],
        [19, -50],
      ],
      f => lerp(T.Y(-140), yc, Math.pow(f, 1.4)),
    );

    const vm = new THREE.MeshStandardMaterial({
      color: '#d9d3c6',
      map: K.con,
      roughness: 1,
      side: THREE.DoubleSide,
    });

    D.strade.forEach((S, i) => {
      if (i === 3 || i > 4) {
        return;
      }

      const G = c =>
        Math.max(
          ...[-2.4, 0, 2.4].map(k =>
            T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
          ),
        ) + 0.3;

      road(i === 4 ? [...S.slice(1)] : S, 5, G, i < 2 ? K.asf2 : vm);
    });
  },

  // --- ARRIVO: la trincea con i muri e la passerella esattamente sul traguardo dei 605 m
  trincea624(K) {
    const { T, g, La } = K;
    const H = s => T.taglio(s);
    // stradina e piazzale in cima al muro di destra
    const up = new Nastro();
    up.add(K.fr(528, 642, 4), l => [
      [7.62, H(l.s) + 0.06],
      [13.6, H(l.s) + 0.06],
    ]);
    up.add(K.fr(596, 618, 4), l => [
      [-12.5, H(l.s) + 0.06],
      [-7.62, H(l.s) + 0.06],
    ]);
    up.mesh((K.grig = La('#9a968d', { map: K.con, side: THREE.DoubleSide })), g);

    // le due stradine che la passerella mette in comunicazione
    for (const P of [
      [
        [606, -12.4],
        [611, -20],
        [604, -31],
        [597, -46],
        [594, -80],
        [592, -112],
      ],
      [
        [604, 13],
        [627, 15],
        [635, 23],
        [631, 38],
        [613, 62],
        [600, 86],
      ],
    ]) {
      const L = P.map(([s, d]) => {
        const p = T.at(s, d);
        return [p.x, p.z];
      });

      K.vie.push(L);
      K.road(
        L,
        3.6,
        c =>
          Math.max(
            ...[-1.8, 0, 1.8].map(k =>
              T.ground(c[0] - Math.sin(c[2]) * k, c[1] + Math.cos(c[2]) * k),
            ),
          ) + 0.12,
        K.grig,
      );
    }

    // centro della passerella: ci salgono gli spettatori e porta lo striscione d'arrivo
    const p = T.at(605.7);
    const y = p.y + H(605.7) + 0.12;
    K.pas = { y, p };
  },
});

Object.assign(Drag.prototype, {
  // --- case: posizione e misura dalle foto. Facciate a moduli con persiane, balconi e portoni;
  // tetti in coppi
  facciataK({ q, tex, noise, R }) {
    // facciate: intonaco chiaro che prende il colore della casa. 0 liscio, 1 persiane verdi aperte,
    // 2 tapparella, 3 portafinestra, 4 portone, 5 garage, 6 finestrella, 7 persiane chiuse
    const fa = tex(1024, 512, x => {
      x.fillStyle = '#f6f3ec';
      x.fillRect(0, 0, 1024, 512);
      noise(x, 1024, 512, 9000, ['#fff', '#dcd6c8', '#cbc3b2'], 6);

      for (let i = 0; i < 60; i++) {
        const px = R(0, 1024);
        const py = R(0, 400);
        const l = x.createLinearGradient(0, py, 0, py + 110);
        l.addColorStop(0, 'rgba(96,84,66,.2)');
        l.addColorStop(1, 'rgba(96,84,66,0)');
        x.fillStyle = l;
        x.fillRect(px, py, R(3, 12), 110);
      }

      const in_ = (i, f) => {
        x.save();
        x.translate((i % 4) * 256, (i >> 2) * 256);
        f();
        x.restore();
      };

      const vetro = (a, b, w, h) => {
        const l = x.createLinearGradient(a, b, a + w, b + h);
        l.addColorStop(0, '#5d7285');
        l.addColorStop(0.45, '#26313b');
        l.addColorStop(1, '#141b22');
        x.fillStyle = l;
        x.fillRect(a, b, w, h);
        x.strokeStyle = '#ece8de';
        x.lineWidth = 5;
        x.strokeRect(a, b, w, h);
        x.beginPath();
        x.moveTo(a + w / 2, b);
        x.lineTo(a + w / 2, b + h);
        x.stroke();
      };

      const per = (a, b, w, h, c) => {
        x.fillStyle = 'rgba(30,26,20,.35)';
        x.fillRect(a + 5, b + 6, w, h);
        x.fillStyle = c;
        x.fillRect(a, b, w, h);
        x.fillStyle = 'rgba(0,0,0,.28)';

        for (let y = b + 6; y < b + h - 5; y += 7) {
          x.fillRect(a + 4, y, w - 8, 3);
        }
      };

      const corn = (a, b, w, h) => {
        x.fillStyle = '#e3dccb';
        x.fillRect(a - 12, b - 12, w + 24, h + 22);
        x.fillStyle = 'rgba(60,50,38,.32)';
        x.fillRect(a - 16, b + h + 10, w + 34, 8);
        x.fillStyle = '#fbf8f0';
        x.fillRect(a - 18, b + h + 2, w + 36, 9);
      };

      in_(1, () => {
        corn(88, 64, 80, 112);
        vetro(88, 64, 80, 112);
        per(44, 62, 42, 116, '#41634b');
        per(170, 62, 42, 116, '#41634b');
      });
      in_(2, () => {
        corn(80, 66, 96, 108);
        vetro(80, 66, 96, 108);
        x.fillStyle = '#b99e76';
        x.fillRect(80, 66, 96, 54);
        x.fillStyle = 'rgba(0,0,0,.2)';

        for (let y = 70; y < 120; y += 7) {
          x.fillRect(80, y, 96, 2);
        }
      });
      in_(3, () => {
        corn(78, 56, 100, 200);
        vetro(78, 56, 100, 200);
        per(34, 54, 42, 202, '#6d4a30');
        per(180, 54, 42, 202, '#6d4a30');
      });
      in_(4, () => {
        corn(84, 60, 88, 196);
        x.fillStyle = '#5a3a24';
        x.fillRect(84, 60, 88, 196);
        x.fillStyle = '#432a19';

        for (const a of [92, 132]) {
          for (const b of [72, 140, 206]) {
            x.fillRect(a, b, 32, 44);
          }
        }
      });
      in_(5, () => {
        x.fillStyle = '#d8d1c0';
        x.fillRect(26, 62, 204, 194);
        x.fillStyle = '#8d9695';
        x.fillRect(36, 72, 184, 184);
        x.fillStyle = 'rgba(0,0,0,.22)';

        for (let y = 80; y < 256; y += 13) {
          x.fillRect(36, y, 184, 3);
        }
      });
      in_(6, () => {
        corn(104, 84, 48, 60);
        vetro(104, 84, 48, 60);
      });
      in_(7, () => {
        corn(86, 64, 84, 112);
        per(86, 64, 41, 112, '#5b4431');
        per(129, 64, 41, 112, '#5b4431');
      });
    });

    fa.anisotropy = q ? 8 : 2;
    return fa;
  },

  // tetti in coppi
  tegoleK({ tex, noise, R }) {
    return tex(256, 256, x => {
      x.fillStyle = '#e8d9cc';
      x.fillRect(0, 0, 256, 256);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const v = (205 + R(-34, 40)) | 0;
          const X = c * 32;
          const Y = r * 32;
          const l = x.createLinearGradient(X, 0, X + 32, 0);
          l.addColorStop(0, 'rgb(70,56,48)');
          l.addColorStop(0.18, `rgb(${v - 30},${v - 46},${v - 56})`);
          l.addColorStop(0.5, `rgb(${v + 14},${v},${v - 12})`);
          l.addColorStop(0.85, `rgb(${v - 46},${v - 60},${v - 68})`);
          l.addColorStop(1, 'rgb(60,48,42)');
          x.fillStyle = l;
          x.fillRect(X, Y, 32, 32);
          x.fillStyle = 'rgba(40,28,22,.55)';
          x.fillRect(X, Y + 28, 32, 4);
        }
      }

      noise(x, 256, 256, 1400, ['#7b705f', '#fff', '#5e5647'], 5);
    });
  },

  // H: elenco di [x, z, lunghezza, larghezza, angolo, {s,d}, altezza facoltativa, colore del tetto
  // piano facoltativo]
  caseSu(K, H) {
    const { T, g, q, rnd } = K;
    const PI2 = Math.PI / 2;

    const A = { p: [], n: [], u: [], c: [] };
    const G = new Geo();

    const Q = (G, a, b, c, d, n, uv, col) => {
      for (const [v, i] of [
        [a, 0],
        [b, 1],
        [c, 2],
        [a, 0],
        [c, 2],
        [d, 3],
      ]) {
        G.p.push(...v);
        G.n.push(...n);
        G.u.push(...uv[i]);
        G.c.push(...col);
      }
    };

    const wa = new Geo();
    const ro = new Geo();
    const ex = new Geo();

    const col = [
      '#ecdcbc',
      '#f2ead8',
      '#e6c9a0',
      '#f5f1e6',
      '#dfb993',
      '#e9d3b4',
      '#f0dfb0',
      '#e8b98f',
      '#f7efe0',
    ];

    const ct = ['#c06a45', '#c97a53', '#b3603f', '#c57556', '#b66a4b'];

    for (const [x, z, l, w, a, u, hf, pi] of H) {
      const dd = Math.abs(u.d);

      if (!hf && (dd > 520 || (u.s > -420 && u.s < 1150 && dd < 13 + w * 0.2))) {
        continue;
      }

      const vi = dd < 95 && u.s > -160 && u.s < 1000;
      const H0 = hf || (l * w > 150 && rnd() < 0.6 ? R(6.2, 7.4) : R(3.3, 6.4));

      const gz = [
        [0, 0],
        [l / 2, 0],
        [-l / 2, 0],
        [0, w / 2],
        [0, -w / 2],
      ].map(([p, v]) => T.ground(x + p, z + v));

      const gy = Math.min(...gz);
      const top = Math.max(T.ground(x, z, u), (gy + Math.max(...gz)) / 2) + H0;
      const m = M(x, 0, z, 0, a, 0);

      const tr = (p, y, v) => {
        const e = new THREE.Vector3(p, y, v).applyMatrix4(m);
        return [e.x, e.y, e.z];
      };

      const cl = C3(col[(rnd() * col.length) | 0]);
      const W = l * 0.47;
      const Z = w * 0.47;
      const nf = Math.max(1, Math.round(H0 / 3.1));
      const fh = H0 / nf;

      const lati = [
        [
          [-W, Z],
          [W, Z],
          [0, 1],
        ],
        [
          [W, -Z],
          [-W, -Z],
          [0, -1],
        ],
        [
          [W, Z],
          [W, -Z],
          [1, 0],
        ],
        [
          [-W, -Z],
          [-W, Z],
          [-1, 0],
        ],
      ];

      lati.forEach(([P, E, N], k) => {
        const L = Math.hypot(P[0] - E[0], P[1] - E[1]);
        const n = Math.max(1, Math.round(L / (dd < 230 ? 3.3 : 6.5)));
        const no = tr(N[0], 0, N[1]).map((v, i) => v - tr(0, 0, 0)[i]);
        const por = (rnd() * n) | 0;

        for (let f = -1; f < nf; f++) {
          const b = f < 0 ? gy - 1 : top - (nf - f) * fh;
          const t = f < 0 ? top - nf * fh : b + fh;

          if (t - b < 0.05) {
            continue;
          }

          const ba = f < 0 ? 0.82 : 1;
          const c = [cl.r * ba, cl.g * ba, cl.b * ba];

          if (f < 0) {
            Q(
              wa,
              tr(P[0], b, P[1]),
              tr(E[0], b, E[1]),
              tr(E[0], t, E[1]),
              tr(P[0], t, P[1]),
              no,
              [
                [0.02, 0.52],
                [0.22, 0.52],
                [0.22, 0.98],
                [0.02, 0.98],
              ],
              c,
            );
            continue;
          }

          for (let i = 0; i < n; i++) {
            const A = i / n;
            const B = (i + 1) / n;
            const p = [lerp(P[0], E[0], A), lerp(P[1], E[1], A)];
            const e = [lerp(P[0], E[0], B), lerp(P[1], E[1], B)];
            const r = rnd();

            const ti =
              f === 0 && i === por && k < 2
                ? r < 0.6
                  ? 4
                  : 5
                : r < 0.2
                  ? 0
                  : r < 0.42
                    ? 1
                    : r < 0.6
                      ? 2
                      : r < 0.78
                        ? f
                          ? 3
                          : 7
                        : r < 0.9
                          ? 7
                          : 6;

            const u0 = (ti % 4) / 4 + 0.004;
            const v0 = 1 - ((ti >> 2) + 1) / 2 + 0.006;
            const u1 = u0 + 0.242;
            const v1 = v0 + 0.488;
            Q(
              wa,
              tr(p[0], b, p[1]),
              tr(e[0], b, e[1]),
              tr(e[0], t, e[1]),
              tr(p[0], t, p[1]),
              no,
              [
                [u0, v0],
                [u1, v0],
                [u1, v1],
                [u0, v1],
              ],
              c,
            );

            if (ti === 3 && vi) {
              const mx = (p[0] + e[0]) / 2;
              const mz = (p[1] + e[1]) / 2;
              const lw = Math.min(3, (L / n) * 0.95);

              const bx = (sx, sy, sz, px, py, pz, cc) =>
                ex.add(
                  box(sx, sy, sz),
                  cc,
                  new THREE.Matrix4().multiplyMatrices(
                    M(
                      ...tr(mx + N[0] * 0.55, b + py, mz + N[1] * 0.55),
                      0,
                      a + (N[0] ? PI2 : 0),
                      0,
                    ),
                    M(px, 0, pz),
                  ),
                );

              bx(lw, 0.14, 1.1, 0, 0, 0, '#d9d2c3');

              for (const y of [0.55, 1]) {
                bx(lw, 0.04, 0.04, 0, y, N[1] || -N[0] ? 0.5 * (N[1] || -N[0]) : 0.5, '#3a3f42');
              }

              for (let j = 0; j <= 6; j++) {
                bx(0.03, 0.95, 0.03, -lw / 2 + (j * lw) / 6, 0.5, 0.5 * (N[1] || -N[0]), '#3a3f42');
              }
            }
          }
        }
      });
      // tetto a padiglione con gronda; ogni tanto terrazza piana con parapetto e serbatoio
      const cr = C3(ct[(rnd() * 5) | 0]);
      const kr = [cr.r * 1.12, cr.g * 1.12, cr.b * 1.12];

      if (!pi && (hf || rnd() < 0.82 || !vi)) {
        const rh = Math.min(2.1, w * 0.17);
        const Lx = l / 2 + 0.4;
        const Qz = w / 2 + 0.4;
        const rd = Math.max(0.2, Lx - Qz);

        const V = [
          [-Lx, 0, -Qz],
          [Lx, 0, -Qz],
          [Lx, 0, Qz],
          [-Lx, 0, Qz],
          [-rd, rh, 0],
          [rd, rh, 0],
        ];

        for (const F of [
          [3, 2, 5, 4],
          [1, 0, 4, 5],
          [0, 3, 4],
          [2, 1, 5],
        ]) {
          const P = F.map(i => V[i]);
          const a_ = new THREE.Vector3(...P[0]);
          const b_ = new THREE.Vector3(...P[1]);
          const c_ = new THREE.Vector3(...P[2]);
          const ux = b_.clone().sub(a_).normalize();
          const n_ = ux.clone().cross(c_.clone().sub(a_)).normalize();
          const vx = n_.clone().cross(ux);

          const UV = P.map(p => {
            const d = new THREE.Vector3(...p).sub(a_);
            return [d.dot(ux) / 1.9, d.dot(vx) / 1.9];
          });

          const Nn = n_.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(a));
          const X = P.map(p => tr(p[0], top + p[1], p[2]));

          for (const t of F.length === 4
            ? [
                [0, 1, 2],
                [0, 2, 3],
              ]
            : [[0, 1, 2]]) {
            for (const i of t) {
              ro.p.push(...X[i]);
              ro.n.push(Nn.x, Nn.y, Nn.z);
              ro.u.push(...UV[i]);
              ro.c.push(...kr);
            }
          }
        }

        if (dd < 230) {
          ex.add(box(Lx * 2, 0.2, Qz * 2), '#cdbfa8', M(x, top - 0.08, z, 0, a, 0));

          if (rnd() < 0.5) {
            const cm = new THREE.Matrix4().multiplyMatrices(
              M(x, top + rh * 0.7, z, 0, a, 0),
              M(l * 0.2, 0.4, w * 0.12),
            );

            ex.add(box(0.65, 1.5, 0.65), '#d2c2a6', cm);
            ex.add(
              box(0.85, 0.12, 0.85),
              '#a9684a',
              new THREE.Matrix4().multiplyMatrices(cm, M(0, 0.8, 0)),
            );
          }

          if (rnd() < 0.2) {
            for (let i = 0; i < 3; i++) {
              ex.add(
                box(1, 0.06, 1.7),
                '#1c2a44',
                new THREE.Matrix4().multiplyMatrices(
                  M(x, top + rh * 0.52, z, 0, a, 0),
                  M(-l * 0.12 + i * 1.08, 0.12, w * 0.24, Math.atan2(rh, Qz)),
                ),
              );
            }
          }
        }
      } else {
        ex.add(box(l * 0.96, 0.9, w * 0.96), '#e6dcc6', M(x, top + 0.1, z, 0, a, 0));
        ex.add(box(l * 0.9, 0.1, w * 0.9), pi || '#b9ab94', M(x, top + 0.52, z, 0, a, 0));

        if (!pi) {
          ex.add(cyl(0.6, 0.6, 1.3, 10), '#3f78a8', M(x + 1, top + 1.2, z, 0, 0, 0));
        }
      }
    }

    const ag = (G, m) => {
      const o = new THREE.Mesh(G.build(), m);
      o.castShadow = q > 0;
      o.receiveShadow = true;
      g.add(o);
    };

    ag(wa, K.mat('facciata'));
    ag(ro, K.mat('tegole'));
    ag(ex, K.mat('tinta'));
  },

  // --- alberi, cespugli, erba, rampicanti. La camera resta sulla strada: il dettaglio dipende da
  // quanto ogni pianta è lontana dal bordo
  // pianta: un mucchio di piante uguali, senza versioni. fette: il bosco vero e proprio. pino(p)
  // sceglie la specie, mis(ulivo) la misura, tono il colore
  piante(K, mat, mal) {
    const { T, g, q, rnd, R } = K;
    const boschi = this.boschi;
    const m = new THREE.Matrix4();
    const cc = new THREE.Color();
    const Qt = new THREE.Quaternion();
    const Po = new THREE.Vector3();
    const Sc = new THREE.Vector3();

    // tante copie di una pianta di parts/Paesaggio
    const pianta = (nome, P, sc, colr, om = 1, foglie = mat) => {
      if (!P.length) {
        return;
      }

      const { geo, mat: ma } = K.pianta(nome, foglie);
      const im = new THREE.InstancedMesh(geo, ma, P.length);
      P.forEach((p, i) => {
        const s = sc(p);
        m.compose(
          Po.set(p[0], T.ground(p[0], p[1], p[4]) - 0.12, p[1]),
          Qt.setFromAxisAngle(_up, rnd() * 6.3),
          Sc.set(s, s * R(0.86, 1.16), s),
        );
        im.setMatrixAt(i, m);
        im.setColorAt(i, colr(cc, p));
      });
      im.castShadow = q > 0 && !!om;
      im.receiveShadow = true;
      im.frustumCulled = false;
      g.add(im);
      return im;
    };

    const fette = (F, pino, mis, tono) => {
      // bosco a fette lungo la strada. Accanto alla strada tre versioni, in mezzo due, lontano
      // sempre quella leggera; davanti alla camera si accende una sola versione per fetta
      for (const tipo of ['ulivo', 'pino']) {
        const O = tipo === 'ulivo';
        const nomi = ['vicino', 'medio', 'lontano'].map(l => tipo + '-' + l);
        const ge = nomi.map((n, l) => K.pianta(n, l ? mal : mat));
        const Z = {};
        const lon = [];

        for (const p of F) {
          if (pino(p) === O) {
            continue;
          }

          const fa = p[5] < 30 ? 0 : p[5] < [60, 85, 120][q] ? 1 : 2;

          if (fa === 2) {
            lon.push(p);
            continue;
          }

          const w = fa ? 120 : 60;
          const k = fa + '_' + Math.floor(p[4].s / w);
          (Z[k] ||= Object.assign([], {
            fa,
            a: Math.floor(p[4].s / w) * w,
            b: (Math.floor(p[4].s / w) + 1) * w,
          })).push(p);
        }

        const sc = mis(O);

        for (const P of Object.values(Z)) {
          const n = P.length;
          const A = new THREE.InstancedMesh(ge[P.fa].geo, ge[P.fa].mat, n);
          const ms = [P.fa ? null : A];
          P.forEach((p, i) => {
            const s = sc(p);
            m.compose(
              Po.set(p[0], T.ground(p[0], p[1], p[4]) - 0.12, p[1]),
              Qt.setFromAxisAngle(_up, rnd() * 6.3),
              Sc.set(s, s * R(0.86, 1.16), s),
            );
            A.setMatrixAt(i, m);
            A.setColorAt(i, tono(cc, p));
          });

          for (let l = 1; l < 3; l++) {
            if (l === P.fa) {
              ms.push(A);
              continue;
            }

            const B = new THREE.InstancedMesh(ge[l].geo, ge[l].mat, n);
            B.instanceMatrix = A.instanceMatrix;
            B.instanceColor = A.instanceColor;
            ms.push(B);
          }

          ms.forEach((o, l) => {
            if (!o) {
              return;
            }

            o.userData.fetta = 1;
            o.visible = false;
            o.castShadow = q > 0 && l < 2;
            o.receiveShadow = l < 2;
            o.computeBoundingSphere();
            g.add(o);
          });
          boschi.push({ a: P.a, b: P.b, ms });
        }

        if (lon.length) {
          pianta(nomi[2], lon, sc, tono, 0, mal).receiveShadow = false;
        }
      }
    };

    return { pianta, fette, m, cc, Qt, Po, Sc };
  },

  verde624(K) {
    const { T, g, q, rnd, R } = K;
    const D = PIOPPO;
    const Cn = D.cls.d;
    const mat = VERDE.materiale(q);
    const mal = LUCE2 ? VERDE.leggero(q, mat.map, this.def, this.sunV) : mat;
    const cls = K.clsAt;
    const cap = [800, 1900, 3200][q];
    const F = [];
    this.boschi = [];

    const str = [K.ramp, ...K.vie, ...D.strade].flatMap(S =>
      S.slice(1).flatMap((b, i) => {
        const a = S[i];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
        return Array.from({ length: n }, (_, k) => [
          lerp(a[0], b[0], k / n),
          lerp(a[1], b[1], k / n),
        ]);
      }),
    );

    const libera = (x, z, l) =>
      !str.some(r => Math.abs(r[0] - x) < 7 && Math.abs(r[1] - z) < 7) &&
      !(l.s > 524 && l.s < 646 && Math.abs(l.d) < 15.5) &&
      !(l.s > 662 && Math.abs(l.d) < 10);

    for (let j = 0; j < D.cls.h; j++) {
      for (let i = 0; i < D.cls.w; i++) {
        const x0 = D.cls.x + i * Cn;
        const z0 = D.cls.z + j * Cn;
        const c = cls(x0 + 6, z0 + 6);

        if (c === 3) {
          continue;
        }

        const w = T.loc(x0 + 6, z0 + 6);
        const vi = Math.abs(w.d) < 95 && w.s > -130 && w.s < 1000;

        const n =
          c === 2
            ? vi
              ? 5
              : Math.abs(w.d) < 120
                ? 3
                : 2
            : c === 1
              ? vi
                ? 2 + (rnd() < 0.7)
                : rnd() < 0.9
                  ? 1
                  : 0
              : vi
                ? (rnd() < 0.8 ? 1 : 0) + (rnd() < 0.4 ? 1 : 0)
                : rnd() < 0.25
                  ? 1
                  : 0;

        for (let k = 0; k < n; k++) {
          const x = x0 + rnd() * Cn;
          const z = z0 + rnd() * Cn;
          const l = T.loc(x, z);
          const d = Math.abs(l.d);

          if (
            d < (T.via(l.s) ? 9.5 : l.s > 90 && l.s < 220 && l.d < 0 ? 13.5 : 9.6) ||
            d > 420 ||
            l.s < -300 ||
            Math.hypot(x, z) < 17 ||
            !libera(x, z, l)
          ) {
            continue;
          }

          F.push([x, z, d + (l.s < -110 ? 120 : 0), c, l, d]);
        }
      }
    }

    F.sort((a, b) => a[2] - b[2]);
    F.length = Math.min(F.length, cap);
    const P_ = this.piante(K, mat, mal);
    const { pianta, m, cc, Qt, Po, Sc } = P_;

    const tono = (c, p) =>
      c.setHSL(
        0.15 + rnd() * 0.1,
        0.06 + rnd() * 0.14,
        p[3] === 2 ? 0.66 + rnd() * 0.2 : 0.76 + rnd() * 0.2,
      );

    P_.fette(
      F,
      p => p[3] === 2 && (p[4].d < -140 || (((p[0] * 7.3) % 1) + 1) % 1 < 0.12),
      O => (O ? p => (p[3] === 2 ? R(1.05, 2) : R(0.7, 1.15)) : () => R(0.8, 1.35)),
      tono,
    );

    // cespugli e macchia lungo la strada
    const lat = (a, b, d0, d1) => {
      let v;
      let e;
      let d;

      for (let i = 0; i < 30; i++) {
        v = R(a, b);
        e = rnd() < 0.5 ? -1 : 1;
        d = e * (d0 + (d1 - d0) * rnd() ** 1.6);

        if (
          T.via(v) > 0 ||
          (e < 0 && v > 92 && v < 222 && d > -11.5) ||
          (v > 528 && v < 650 && Math.abs(d) < 15) ||
          (Math.abs(v) < 9 && Math.abs(d) > 6)
        ) {
          continue;
        }

        break;
      }

      const p = T.at(v, d);
      return [p.x, p.z, 0, 0, { s: v, d }];
    };

    pianta(
      'cespuglio',
      Array.from({ length: [160, 420, 700][q] }, () => lat(-120, 980, 7.7, 15)),
      () => R(0.45, 1.35),
      c => c.setHSL(R(0.1, 0.2), R(0.08, 0.26), R(0.6, 0.92)),
      0,
    );

    // macchia sulle scarpate, leggera: riempie il sottobosco come nella foto
    {
      const v = [];

      for (let i = 0; i < [500, 1500, 2600][q]; i++) {
        const s = R(-140, 1000);
        const d = (rnd() < 0.5 ? -1 : 1) * R(9.5, 85);
        const p = T.at(s, d);
        const u = { s, d };

        if (cls(p.x, p.z) === 3 || (T.via(s) && Math.abs(d) < 10) || !libera(p.x, p.z, u)) {
          continue;
        }

        v.push([p.x, p.z, 0, 0, u]);
      }

      const im = pianta(
        'macchia',
        v,
        () => R(0.5, 1.25),
        c => c.setHSL(R(0.16, 0.27), R(0.1, 0.28), R(0.42, 0.78)),
        0,
        mal,
      );

      if (im) {
        im.receiveShadow = false;
      }
    }

    // erba a bordo strada, fitta vicino al guardrail
    pianta(
      'erba',
      Array.from({ length: [700, 2600, 5200][q] }, () => lat(-70, 760, 6.65, 11)),
      () => R(0.5, 1.35),
      c => c.setHSL(R(0.09, 0.15), R(0.08, 0.3), R(0.62, 0.96)),
      0,
    );
    // rampicanti che scendono dai muri della trincea, di più a sinistra come nella realtà
    const S = [];

    for (let s = 538; s < 642; s += R(0.7, 1.7)) {
      for (const e of [-1, 1]) {
        const H = T.taglio(s);

        if (H < 1 || Math.abs(s - 605.7) < 2.2 || rnd() > (e < 0 ? 0.92 : 0.26)) {
          continue;
        }

        S.push([s, e, H]);
      }
    }

    K.copie(
      'rampicante',
      S.map(([s, e, H]) => {
        const p = T.at(s, e * 7.16);
        const k = R(0.6, 1) * Math.min(1.7, H / 2.1);
        return new THREE.Matrix4().compose(
          Po.set(p.x, p.y + H + 0.1, p.z),
          Qt.setFromAxisAngle(_up, -p.h + (e < 0 ? Math.PI : 0)),
          Sc.set(R(0.8, 1.5), k, 1),
        );
      }),
      mat,
      () => cc.setHSL(R(0.16, 0.25), R(0.06, 0.2), R(0.62, 0.95)),
    );
    const Z = [];

    for (let s = 536; s < 648; s += R(1.2, 3)) {
      Z.push([s, -1]);
    }

    for (let s = 610; s < 650; s += R(1.5, 4)) {
      Z.push([s, 1]);
    }

    K.copie(
      'cespuglio',
      Z.map(([s, e]) => {
        const p = T.at(s, e * R(8, 10.5));
        const k = Math.abs(s - 605.7) < 3 ? 0.01 : R(0.6, 1.3);
        return new THREE.Matrix4().compose(
          Po.set(p.x, p.y + T.taglio(s), p.z),
          Qt.setFromAxisAngle(_up, rnd() * 6),
          Sc.set(k, k, k),
        );
      }),
      mat,
      () => cc.setHSL(R(0.14, 0.24), R(0.06, 0.22), R(0.6, 0.9)),
    );
  },

  // --- pubblico: persone vere e proprie, vestiti colorati a parte dal resto
  posti624(K, n) {
    const { T, q, rnd, R } = K;
    const P = [];
    const pas = K.pas;

    for (const e of [-0.45, 0.45]) {
      for (let z = -5.6; z < 6; z += R(0.75, 1.9)) {
        if (e < 0 || rnd() < 0.4) {
          P.push([
            pas.p.x + Math.cos(pas.p.h) * e - Math.sin(pas.p.h) * z,
            pas.y,
            pas.p.z + Math.sin(pas.p.h) * e + Math.cos(pas.p.h) * z,
            -pas.p.h - Math.PI / 2 + R(-0.4, 0.4),
          ]);
        }
      }
    }

    for (let i = 0; P.length < n && i < n * 6; i++) {
      const v = rnd() < 0.6 ? R(-12, 60) : this.dist + R(-42, 22);
      const e = rnd() < 0.5 ? -1 : 1;
      const H = T.taglio(v);
      let d = e * (H > 0.6 ? R(7.85, 9.6) : R(7.05, 8.9));

      if (e < 0 && v > 94 && v < 216) {
        d -= 3.75;
      }

      if (T.via(v) > 0.01 || (Math.abs(v - 3) < 10 && Math.abs(d) > 7 && Math.abs(d) < 10)) {
        continue;
      }

      const p = T.at(v, d);
      const y = H > 0.6 ? p.y + H + 0.05 : T.ground(p.x, p.z);
      P.push([p.x, y, p.z, -p.h + (e > 0 ? Math.PI : 0) + R(-0.6, 0.6)]);
    }

    return P;
  },

  // P: elenco di [x, y, z, verso]
  gente(K, P) {
    if (!P.length) {
      return;
    }

    const { rnd, R } = K;
    const C = [
      '#d3151d',
      '#e9c21a',
      '#f2f0ea',
      '#1d1f24',
      '#1f5fbf',
      '#8fb52a',
      '#e8742a',
      '#6f7f90',
      '#7a2230',
      '#2f6b58',
    ];

    const S = ['#fff', '#fff', '#e9c9a8', '#c9a184'];
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const s = new THREE.Vector3();
    K.fila(
      'spettatore',
      P.map(([x, y, z, verso]) => {
        const alto = R(0.93, 1.07);
        const largo = R(0.92, 1.18);
        return new THREE.Matrix4().compose(
          v.set(x, y, z),
          q.setFromAxisAngle(_up, verso),
          s.set(largo, alto, largo),
        );
      }),
      {
        // vestiti e pelle
        colori: {
          variabile1: () => C3(C[(rnd() * C.length) | 0]),
          variabile2: () => C3(S[(rnd() * 4) | 0]),
        },
        ombra: 1,
      },
    );
  },
});

// versione giusta di ogni fetta di bosco: vicina, media o leggera. Le fette alle spalle si
// spengono, le più vicine si disegnano prima così coprono quelle dietro
const BOSCO = [
  [45, 110],
  [75, 190],
  [130, 340],
];

function bosco(B, s, q, tutti) {
  const [v, m] = BOSCO[q];

  for (const f of B) {
    const d = s < f.a ? f.a - s : s > f.b ? s - f.b : 0;
    const via = !tutti && f.b < s - 14;
    const l = via ? -1 : d < v && f.ms[0] ? 0 : d < m ? 1 : 2;

    if (f.l === l) {
      continue;
    }

    f.l = l;
    f.ms.forEach((o, i) => {
      if (o) {
        o.visible = i === l;
        o.renderOrder = -0.5 + Math.min(0.45, d / 2000);
      }
    });
  }
}
