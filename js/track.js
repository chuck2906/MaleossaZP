// Cielo e pulizia della scena.
class Track {
  sky(g) {
    const D = this.def;

    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        a: { value: C3(D.sky[0]) },
        b: { value: C3(D.sky[1]) },
        s: { value: new THREE.Vector3(...D.sun).normalize() },
        c: { value: C3(D.sunC) },
      },
      vertexShader:
        'varying vec3 d;void main(){d=normalize(position);' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 d;uniform vec3 a,b,s,c;float h(vec2 p){return ' +
        'fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 ' +
        'i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return ' +
        'mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void ' +
        'main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 k=mix(b,a,pow(y,.55));vec2 ' +
        'u=q.xz/(y+.12)*1.4;float w=n(u)*.5+n(u*2.1)*.28+n(u*4.3)*.15;' +
        'k=mix(k,mix(vec3(1.),c,.5),smoothstep(.48,.8,w)*smoothstep(.02,.25,y)*.75);float ' +
        't=max(dot(q,s),0.);k+=c*(pow(t,900.)*3.+pow(t,18.)*.28);gl_FragColor=vec4(k,1.);' +
        '\n#include <colorspace_fragment>\n}',
    });

    const s = new THREE.Mesh(Modelli.insieme('Paesaggio', 'cielo').geo, m);
    s.scale.setScalar(D.big || 1);
    s.renderOrder = -5;
    g.add(s);
  }

  dispose() {
    this.group.removeFromParent();
    this.group.traverse(o => {
      if (o.geometry) {
        o.geometry.dispose();
      }

      if (o.material) {
        for (const m of [].concat(o.material)) {
          for (const t of [m.map, m.normalMap, m.roughnessMap]) {
            t?.dispose();
          }

          m.dispose();
        }
      }
    });
  }
}

const angD = (a, b) => {
  let d = a - b;

  while (d > Math.PI) {
    d -= 2 * Math.PI;
  }

  while (d < -Math.PI) {
    d += 2 * Math.PI;
  }

  return d;
};

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
