// Luce della gara: cielo, mappa dei riflessi, ombre su due livelli, ombra di contatto, foschia, risoluzione dinamica.

// --- Modifiche agli shader di three r160.
// Ombre: con due luci che fanno ombra la seconda è solo una mappa in più della prima (il mondo fermo), non illumina.
// Foschia: nelle strade con il nuovo cielo (fogNear < 100) cresce in modo esponenziale e si scalda verso il sole.
const LUCE2=(()=>{const C=window.THREE&&THREE.ShaderChunk;if(!C?.lights_fragment_begin)return false;let s=C.lights_fragment_begin,i=s.indexOf('NUM_DIR_LIGHTS > 0');if(i<0)return false;
  let a=s.slice(0,i),b=s.slice(i);const r=/directLight\.color \*= [^;]*getShadow\( directionalShadowMap\[ i \][^;]*;/,m=b.match(r),k='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';if(!m||!b.includes(k))return false;
  // filtri leggeri: 16 letture vicino allo scooter e solo dentro la sua mappa, 4 per il mondo, nessuna sulle facce già in ombra (three ne faceva circa 50 per pixel)
  const P='float getShadow( sampler2D shadowMap';if(!C.shadowmap_pars_fragment.includes(P))return false;C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(P,`#if NUM_DIR_LIGHT_SHADOWS == 2
  float ombM( sampler2D m, vec2 sz, float bias, vec4 c ) { vec2 p = c.xy * sz - 0.5, f = fract( p ), e = 1.0 / sz, b = ( floor( p ) + 0.5 ) * e; float z = c.z + bias;
    if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || z > 1.0 ) return 1.0;
    return mix( mix( texture2DCompare( m, b, z ), texture2DCompare( m, b + vec2( e.x, 0.0 ), z ), f.x ), mix( texture2DCompare( m, b + vec2( 0.0, e.y ), z ), texture2DCompare( m, b + e, z ), f.x ), f.y ); }
  float ombV( sampler2D m, vec2 sz, float bias, vec4 c ) { if ( c.x < 0.005 || c.x > 0.995 || c.y < 0.005 || c.y > 0.995 || c.z > 1.0 ) return 1.0;
    vec2 p = c.xy * sz - 0.5, f = fract( p ), e = 1.0 / sz, b = ( floor( p ) + 0.5 ) * e; float z = c.z + bias, s = 0.0; vec4 wx = vec4( 1.0 - f.x, 1.0, 1.0, f.x ), wy = vec4( 1.0 - f.y, 1.0, 1.0, f.y );
    for ( int i = 0; i < 4; i ++ ) for ( int j = 0; j < 4; j ++ ) s += wx[ i ] * wy[ j ] * texture2DCompare( m, b + e * vec2( float( i ) - 1.0, float( j ) - 1.0 ), z );
    return s / 9.0; }
#endif
${P}`);
  const om=(n,f)=>`${f}( directionalShadowMap[ ${n} ], directionalLightShadows[ ${n} ].shadowMapSize, directionalLightShadows[ ${n} ].shadowBias, vDirectionalShadowCoord[ ${n} ] )`;
  b=b.replace(m[0],`\n#if NUM_DIR_LIGHT_SHADOWS == 2\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color *= receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ? smoothstep( 0.04, 0.2, dot( geometryNormal, directLight.direction ) ) * ${om(0,'ombV')} * mix( ${om(1,'ombM')}, 1.0, smoothstep( 0.8, 1.0, max( abs( vDirectionalShadowCoord[ 1 ].x * 2.0 - 1.0 ), abs( vDirectionalShadowCoord[ 1 ].y * 2.0 - 1.0 ) ) ) ) : 1.0;\n#endif\n#else\n${m[0]}\n#endif\n`)
     .replace(k,`\n#if NUM_DIR_LIGHT_SHADOWS != 2 || UNROLLED_LOOP_INDEX != 1\n${k}\n#endif\n`);
  C.lights_fragment_begin=a+b;
  C.fog_fragment=`#ifdef USE_FOG
    vec3 fogC = fogColor; float fogFactor;
    if ( fogNear < 100.0 && fogFar > 1000.0 ) {
      fogFactor = 1.0 - exp( - max( vFogDepth - fogNear, 0.0 ) / fogFar * 2.4 );
      #if ( defined( LAMBERT ) || defined( STANDARD ) ) && NUM_DIR_LIGHTS > 0
        float ver = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0.0 );
        fogC += vec3( 0.20, 0.10, -0.02 ) * pow( ver, 5.0 ); fogFactor = min( 1.0, fogFactor * ( 1.0 + 0.5 * pow( ver, 5.0 ) ) );
      #endif
    } else fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );
  #endif`;
  return true})();

// --- Cielo. Le nuvole si disegnano una volta sola in una texture; il sole e il suo alone restano calcolati dal vivo.
const CIELO_GLSL=`
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
  vec3 cielo(vec3 q){float y=max(q.y,0.),t=max(dot(q,s),0.),az=max(dot(normalize(q.xz+1e-4),normalize(s.xz)),0.);
    vec3 k=mix(b,m,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.1,.85,y));
    k=mix(k,c,(1.-smoothstep(0.,.3,y))*(.12+.55*az*az*az));
    vec2 u=q.xz/(y+.16)*1.1,w=vec2(fb(u*.6+9.),fb(u*.6+3.));float d=fb(u*vec2(1.,1.5)+w*.9),d2=fb(u*vec2(1.,1.5)+w*.9+normalize(s.xz)*.16);
    float co=smoothstep(.5,.74,d)*smoothstep(.015,.2,y),lu=clamp(.55+(d-d2)*3.4+t*t*.35,0.,1.);
    vec3 nu=mix(mix(m,vec3(.42,.45,.55),.55),mix(vec3(1.),c,.45)*1.02,lu);return mix(k,nu,co*.82);}`;
const uCielo=D=>({a:{value:C3(D.sky[0])},m:{value:C3(D.luce.medio)},b:{value:C3(D.sky[1])},s:{value:new THREE.Vector3(...D.sun).normalize()},c:{value:C3(D.sunC)}});
const Luce={
  // texture del cielo: longitudine in orizzontale, altezza (radice) in verticale, colore in radice per non fare gradini
  bozza(D,r,w){const t=new THREE.WebGLRenderTarget(w,w/4,{depthBuffer:false,wrapS:THREE.RepeatWrapping}),m=new THREE.ShaderMaterial({uniforms:uCielo(D),depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 v;uniform vec3 a,m,b,s,c;'+CIELO_GLSL+'void main(){float o=(v.x-.5)*6.2831853,y=v.y*v.y,l=sqrt(max(0.,1.-y*y));gl_FragColor=vec4(sqrt(clamp(cielo(vec3(cos(o)*l,y,sin(o)*l)),0.,1.))+(h(gl_FragCoord.xy)-.5)/255.,1.);}'}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),sc=new THREE.Scene();q.frustumCulled=false;sc.add(q);
    const o=r.getRenderTarget();r.setRenderTarget(t);r.render(sc,new THREE.Camera());r.setRenderTarget(o);q.geometry.dispose();m.dispose();return t},
  // cupola. forza: quanto è luminosa (la mappa dei riflessi ne vuole di più dello schermo)
  // hdr: con gli effetti finali il cielo passa dal tone mapping come tutto il resto, quindi qui si applica la formula al contrario e i colori restano quelli
  cupola(D,tex,forza=1,sole=1,sat=1,hdr=0){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:{value:tex.texture},f:{value:forza},so:{value:sole},sa:{value:sat},s:{value:new THREE.Vector3(...D.sun).normalize()},c:{value:C3(D.sunC)}},
      vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 d;uniform sampler2D t;uniform vec3 s,c;uniform float f,so,sa;void main(){vec3 q=normalize(d);vec3 k=texture2D(t,vec2(atan(q.z,q.x)/6.2831853+.5,sqrt(max(q.y,0.)))).rgb;k*=k;float e=max(dot(q,s),0.);k+=c*(smoothstep(.99965,.9998,e)*4.*so+pow(e,420.)*.8+pow(e,40.)*.22+pow(e,7.)*.12);k=mix(vec3(dot(k,vec3(.3,.5,.2))),k,sa);gl_FragColor=vec4(k*f,1.);'+(hdr?`k=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*clamp(k,0.,.95);vec3 A=.983729*k-1.,B=.432951*k-.0245786,C=.238081*k+.000090537;k=(-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A);
      k=max(mat3(1.764741,-.147028,-.036337,-.675778,1.160252,-.162436,-.088963,-.013224,1.198773)*k,0.)*${(.6/D.luce.esp).toFixed(5)};float so2=smoothstep(.99965,.9998,e);gl_FragColor=vec4(k+c*(so2*20.+pow(e,1400.)*5.+pow(e,160.)*.7),so2+pow(e,700.)*.55);`:'')+'\n#include <colorspace_fragment>\n}'});
    const o=new THREE.Mesh(new THREE.SphereGeometry(880*(D.big||1),48,24),m);o.renderOrder=-5;return o},
  // riflessi: cielo vero sopra, asfalto e terra della strada sotto, profilo scuro di alberi all'orizzonte
  riflessi(D,tex,r){const L=D.luce,sc=new THREE.Scene(),cu=this.cupola(D,tex,L.env,0,.5),B=(g,c,k)=>{const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:C3(c).multiplyScalar(k),side:THREE.DoubleSide,fog:false}));sc.add(o);return o};sc.add(cu);
    const t=B(new THREE.CircleGeometry(870,40),L.terra,1.1);t.rotation.x=-Math.PI/2;t.position.y=-1.2;const a=B(new THREE.PlaneGeometry(400,13),'#5b5c60',1.1);a.rotation.x=-Math.PI/2;a.position.y=-1.1;const o=B(new THREE.CylinderGeometry(60,60,7,40,1,true),L.bosco,1);o.position.y=.6;
    const pm=new THREE.PMREMGenerator(r),e=pm.fromScene(sc,.012,.1,2000);pm.dispose();sc.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return e}};

// --- Ombre. Vicina: solo gli scooter, ogni fotogramma, fitta. Mondo: solo ciò che sta fermo, ridisegnata ogni pochi metri
class Ombre{
  constructor(scene,dir,col,forza,q){this.dir=dir.clone().normalize();const L=(mis,mz,nb)=>{const l=new THREE.DirectionalLight(col,0);l.castShadow=true;l.shadow.mapSize.set(mis,mis);Object.assign(l.shadow.camera,{left:-mz,right:mz,top:mz,bottom:-mz,near:1,far:190});l.shadow.bias=-.0004;l.shadow.normalBias=nb;scene.add(l,l.target);return l};
    this.v=L([512,1024,2048][q],this.mv=[4.5,5.5,6][q],.012);this.v.intensity=forza;this.w=L([1024,2048,4096][q],this.mw=[40,62,80][q],.05);this.w.shadow.autoUpdate=false;this.w.shadow.needsUpdate=true;this.w.shadow.bias=-.0006;this.o=null;
    const up=Math.abs(this.dir.y)>.99?new THREE.Vector3(1,0,0):_up;this.ax=new THREE.Vector3().crossVectors(up,this.dir).normalize();this.ay=new THREE.Vector3().crossVectors(this.dir,this.ax)}
  // chi proietta in quale mappa: si decide un attimo prima di disegnarla
  lega(mondo,scooter,T,dist){this.taglia(mondo,T,dist);
    // pezzi minuscoli (viti, molle, leve) non disegnano un'ombra visibile
    for(const r of scooter())r.traverse(m=>{if(m.isMesh&&m.castShadow){m.geometry.boundingSphere||m.geometry.computeBoundingSphere();if(m.geometry.boundingSphere.radius<(GFX.q>1?.085:.165))m.castShadow=false}});
    const f=(l,m)=>{const s=l.shadow,u=s.updateMatrices.bind(s);s.updateMatrices=(...a)=>{mondo.visible=m;for(const p of this.pro)p.visible=m;scooter().forEach((r,i)=>r.visible=!m&&this.vis[i]);u(...a)}};f(this.v,false);f(this.w,true);this.mondo=mondo;this.sco=scooter;this.vis=[]}
  // Il mondo a fette lungo la strada. Oggetti ripetuti: dal più lontano al più vicino, così quelli già alle spalle si tolgono abbassando il conteggio, senza riscrivere niente.
  // Le ombre usano copie a fette da 45 m, quelle fuori dalla mappa non si disegnano
  taglia(mondo,T,dist){const a=T.at(0,0),b=T.at(dist,0),L=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/L,uz=(b.z-a.z)/L;const cu=T.def.curve;this.st=cu?(x,z)=>T.loc(x,z).s:(x,z)=>(x-a.x)*ux+(z-a.z)*uz;const la=cu?(x,z)=>Math.abs(T.loc(x,z).d):(x,z)=>Math.abs((z-a.z)*ux-(x-a.x)*uz);this.pro=[];this.ord=[];const M=[];mondo.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&!m.userData.fetta)M.push(m)});
    for(const m of M){if(m.isInstancedMesh){if(m.count<60)continue;const n=m.count,A=m.instanceMatrix.array,C=m.instanceColor?.array,o=[...Array(n).keys()].map(i=>[this.st(A[i*16+12],A[i*16+14]),i]).sort((p,q)=>q[0]-p[0]),A2=new Float32Array(n*16),C2=C&&new Float32Array(n*3);o.forEach(([,i],k)=>{A2.set(A.subarray(i*16,i*16+16),k*16);if(C)C2.set(C.subarray(i*3,i*3+3),k*3)});A.set(A2);if(C)C.set(C2);m.instanceMatrix.needsUpdate=true;this.ord.push({m,st:o.map(p=>p[0]),n});
        if(m.castShadow){m.castShadow=false;const F={};for(let k=0;k<n;k++){const x=A[k*16+12],z=A[k*16+14],s=o[k][0];if(la(x,z)<this.mw+30&&s>-120&&s<dist+260)(F[Math.floor(s/45)]||=[]).push(k)}for(const f of Object.values(F)){const p=new THREE.InstancedMesh(m.geometry,m.material,f.length);f.forEach((k,i)=>p.instanceMatrix.array.set(A.subarray(k*16,k*16+16),i*16));p.castShadow=true;p.visible=false;p.computeBoundingSphere();m.parent.add(p);this.pro.push(p)}}}
      else if(m.castShadow){const g=m.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count;if(n<9000)continue;m.updateMatrix();const F={},v=new THREE.Vector3(),w=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrix);const s=this.st(v.x,v.z);w.push(la(v.x,v.z)<this.mw+30&&s>-120&&s<dist+260?Math.floor(s/60):null)}for(let i=0;i<n;i+=3){const k=[0,1,2].map(j=>I?I.getX(i+j):i+j),s=w[k[0]];if(s!=null)(F[s]||=[]).push(...k)}m.castShadow=false;
        for(const f of Object.values(F)){const G=new THREE.BufferGeometry(),B=new THREE.Box3();G.setAttribute('position',P);G.setIndex(f);for(const i of f)B.expandByPoint(v.fromBufferAttribute(P,i));G.boundingBox=B;G.boundingSphere=B.getBoundingSphere(new THREE.Sphere());const p=new THREE.Mesh(G,m.material);p.position.copy(m.position);p.quaternion.copy(m.quaternion);p.scale.copy(m.scale);p.castShadow=true;p.visible=false;m.parent.add(p);this.pro.push(p)}}}}
  // quanti oggetti ripetuti restano davanti alla visuale (tutti, per le riprese che non guardano avanti)
  davanti(P){const s=this.tutti?-1e9:this.st(P.x,P.z)-40;for(const o of this.ord){let n=o.m.count;while(n>0&&o.st[n-1]<s)n--;while(n<o.n&&o.st[n]>=s)n++;o.m.count=n}}
  metti(l,x,y,z){l.target.position.set(x,y,z);l.position.set(x,y,z).addScaledVector(this.dir,90)}
  prima(P,riv){this.davanti(P);const f=Math.cos(P.h),g=Math.sin(P.h),V=riv.filter(b=>Math.abs(b.s-P.s)<5),me=k=>(Math.min(P[k],...V.map(b=>b[k]))+Math.max(P[k],...V.map(b=>b[k])))/2,k=V.length?me('s')-P.s:.6,l=V.length?clamp(P.d-me('d'),-3.3,3.3):0;this.metti(this.v,P.x+f*k+g*l,P.y+.4,P.z+g*k-f*l);
    if(!this.o||Math.hypot(P.x-this.o[0],P.z-this.o[1])>7){this.o=[P.x,P.z];const a=this.mw*.62,p=new THREE.Vector3(P.x+f*a,P.y,P.z+g*a),t=this.mw*2/this.w.shadow.mapSize.x,u=p.dot(this.ax),v=p.dot(this.ay);p.addScaledVector(this.ax,Math.round(u/t)*t-u).addScaledVector(this.ay,Math.round(v/t)*t-v);this.metti(this.w,p.x,p.y,p.z);this.w.shadow.needsUpdate=true}
    this.vis=this.sco().map(r=>r.visible)}
  dopo(){this.mondo.visible=true;for(const p of this.pro)p.visible=false;this.sco().forEach((r,i)=>r.visible=this.vis[i])}
  dispose(){for(const p of this.pro)p.dispose?.();for(const l of[this.v,this.w]){l.shadow.dispose();l.dispose()}}}

// --- Ombra di contatto: scura sotto le gomme, larga e leggera sotto il corpo. La parte davanti sparisce quando la ruota si alza
let CONT=null;
function contatto(b,hdr){if(!CONT){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.62)');g.addColorStop(.7,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);CONT={t:new THREE.CanvasTexture(c),g:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)}}
  const M=o=>{const m=new THREE.Mesh(CONT.g,new THREE.MeshBasicMaterial({map:CONT.t,transparent:true,depthWrite:false,opacity:o,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.renderOrder=1;m.position.y=.02;b.sc.root.add(m);return m},w=b.sc.wb;
  const f=x=>hdr?1-(1-x)**2:x,c=M(f(.5)),d=M(f(.85)),a=M(f(.85)); // in luce lineare la stessa ombra vuole più opacità
  c.scale.set(w*1.75,1,.8);d.scale.set(.5,1,.24);a.scale.set(.5,1,.24);d.position.x=-w/2;a.position.x=w/2;
  return{agg(){const k=clamp(1-Math.max(0,b.pitch)*5,0,1);a.material.opacity=f(.85*k);a.scale.set(.5+.5*(1-k),1,.24+.2*(1-k));c.material.opacity=f(.32+.18*k);const v=!(b.down>0);d.visible=a.visible=v},dispose(){for(const m of[c,d,a]){m.removeFromParent();m.material.dispose()}}}}
