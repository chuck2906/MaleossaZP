// Costruzione della pista: nastro, cordoli, traiettoria ideale, scenografia.
class Track{
  constructor(def){this.def=def;this.hw=def.w/2;this.sample();this.line();}
  sample(){
    const P=this.def.pts,n=P.length,raw=[];
    const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    for(let i=0;i<n;i++)for(let k=0;k<40;k++){const t=k/40,q=j=>P[(i+j+n)%n];raw.push([cr(q(-1)[0],q(0)[0],q(1)[0],q(2)[0],t),cr(q(-1)[1],q(0)[1],q(1)[1],q(2)[1],t)]);}
    const cum=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
    this.len=cum[raw.length];this.N=Math.round(this.len/2);this.ds=this.len/this.N;const N=this.N;this.x=new Float32Array(N);this.z=new Float32Array(N);let j=0;
    for(let i=0;i<N;i++){const s=(i*this.ds+100)%this.len;if(s<100)j=0;while(cum[j+1]<s)j++;const t=(s-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%raw.length];this.x[i]=lerp(a[0],b[0],t);this.z[i]=lerp(a[1],b[1],t);}
    for(let it=0;it<10;it++){const X=this.x.slice(),Z=this.z.slice();for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;this.x[i]=(X[a]+2*X[i]+X[b])/4;this.z[i]=(Z[a]+2*Z[i]+Z[b])/4;}}
    this.h=new Float32Array(N);this.k=new Float32Array(N);
    for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;this.h[i]=Math.atan2(this.z[b]-this.z[a],this.x[b]-this.x[a]);}
    for(let i=0;i<N;i++){const d=angD(this.h[(i+2)%N],this.h[(i-2+N)%N]);this.k[i]=d/(4*this.ds);}
    let A=0;for(let i=0;i<N;i++){const b=(i+1)%N;A+=this.x[i]*this.z[b]-this.x[b]*this.z[i];}this.out=A>0?-1:1; // lato esterno (segno di d)
  }
  at(s,d=0){const N=this.N;let f=((s/this.ds)%N+N)%N;const i=f|0,j=(i+1)%N,t=f-i;const h=this.h[i]+angD(this.h[j],this.h[i])*t;return{x:lerp(this.x[i],this.x[j],t)-Math.sin(h)*d,z:lerp(this.z[i],this.z[j],t)+Math.cos(h)*d,h,i};}
  locate(x,z,hint){ // progressione e scostamento laterale (d>0 a destra)
    const N=this.N;let b=-1,bd=1e9;const go=(i)=>{i=(i+N)%N;const q=(x-this.x[i])**2+(z-this.z[i])**2;if(q<bd){bd=q;b=i}};
    if(hint==null)for(let i=0;i<N;i++)go(i);else for(let k=-14;k<=14;k++)go(hint+k);
    const h=this.h[b],dx=x-this.x[b],dz=z-this.z[b];return{i:b,s:b*this.ds+dx*Math.cos(h)+dz*Math.sin(h),d:-dx*Math.sin(h)+dz*Math.cos(h),h,dist:Math.sqrt(bd)};
  }
  line(){ // traiettoria: minimizza la curvatura entro i limiti della pista
    const N=this.N,o=new Float32Array(N),lim=this.hw-.9,X=i=>this.x[i]-Math.sin(this.h[i])*o[i],Z=i=>this.z[i]+Math.cos(this.h[i])*o[i];
    // prima avvicinamento elastico, poi minima curvatura (esterno, corda, esterno)
    if(!this.def.prova)for(const st of[12,8,5,3])for(let it=0;it<500;it++)for(let i=0;i<N;i++){const a=(i-st+N)%N,b=(i+st)%N,a2=(i-2*st+N)%N,b2=(i+2*st)%N;
      const mx=(4*(X(a)+X(b))-X(a2)-X(b2))/6-this.x[i],mz=(4*(Z(a)+Z(b))-Z(a2)-Z(b2))/6-this.z[i];const t=-mx*Math.sin(this.h[i])+mz*Math.cos(this.h[i]);o[i]=clamp(o[i]+(t-o[i])*.6,-lim,lim);}
    for(let r=0;r<4;r++){const c=o.slice();for(let i=0;i<N;i++)o[i]=(c[(i-1+N)%N]+2*c[i]+c[(i+1)%N])/4;}
    this.o=o;this.lk=new Float32Array(N);this.lh=new Float32Array(N);
    for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;this.lh[i]=Math.atan2(Z(b)-Z(a),X(b)-X(a));}
    for(let i=0;i<N;i++)this.lk[i]=angD(this.lh[(i+3)%N],this.lh[(i-3+N)%N])/(6*this.ds);
  }
  profile(mu,brk,accel,win=0){ // velocità ideale lungo la traiettoria
    const N=this.N,v=new Float32Array(N);for(let i=0;i<N;i++){let k=Math.abs(this.lk[i]),dk=0;for(let j=-win;j<=win;j++){const q=this.lk[(i+j+N)%N];k=Math.max(k,Math.abs(q)*(1-Math.abs(j)*.035));dk=Math.max(dk,Math.abs(q-this.lk[i]))}if(win)k=Math.max(k,dk*.8);v[i]=Math.min(110,Math.sqrt(mu*G/Math.max(k,.0012)))}
    for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=v[(i+1)%N],lat=Math.min(1,v[i]*v[i]*Math.abs(this.lk[i])/(mu*G));v[i]=Math.min(v[i],Math.sqrt(n*n+2*brk*Math.sqrt(1-lat*lat*.8)*this.ds));}
    if(accel)for(let r=0;r<2;r++)for(let i=0;i<N;i++){const j=(i+1)%N;v[j]=Math.min(v[j],Math.sqrt(v[i]*v[i]+2*Math.max(0,accel(v[i]))*this.ds));}
    return v;}
  lapTime(v){let t=0;for(let i=0;i<this.N;i++)t+=this.ds/Math.max(4,v[i]);return t;}
  build(scene,q){
    const N=this.N,hw=this.hw,D=this.def,big=D.big||1,rnd=mulberry(D.id.length*977+N),R=(a,b)=>a+rnd()*(b-a);
    const g=new THREE.Group();this.group=g;scene.add(g);
    const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=8;return t;};
    const noise=(x,w,h,n,cols,s)=>{for(let i=0;i<n;i++){x.fillStyle=cols[rnd()*cols.length|0];x.globalAlpha=R(.05,.4);x.fillRect(rnd()*w,rnd()*h,R(1,s),R(1,s))}x.globalAlpha=1};
    // prato
    const gt=tex(512,512,(x,w,h)=>{x.fillStyle=D.grass[0];x.fillRect(0,0,w,h);noise(x,w,h,9000,[D.grass[1],D.grass[1],'#c9c07a','#2c3818',D.grass[0]],4)},[150*big,150*big]);
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(1800*big,1800*big,60,60),new THREE.MeshLambertMaterial({map:gt}));gr.rotation.x=-Math.PI/2;gr.position.y=-.07;gr.receiveShadow=true;g.add(gr);
    const ribbon=(a,b,y,mat,uvL,ok,rs=1)=>{const p=[],u=[],ix=[];for(let i=0;i<=N;i++){const k=i%N,h=this.h[k],sn=Math.sin(h),cs=Math.cos(h);const d0=typeof a==='function'?a(k):a,d1=typeof b==='function'?b(k):b;
        p.push(this.x[k]-sn*d0,y,this.z[k]+cs*d0,this.x[k]-sn*d1,y,this.z[k]+cs*d1);u.push(0,i*this.ds/uvL,1,i*this.ds/uvL);if(i<N&&(!ok||ok(k))){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix);G.computeVertexNormals();
      if(G.attributes.normal.getY(0)<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}G.setIndex(ix);G.computeVertexNormals()}
      const m=new THREE.Mesh(G,mat);m.receiveShadow=true;g.add(m);return m};
    // asfalto con gommatura
    const at=tex(512,1024,(x,w,h)=>{x.fillStyle='#4c4d50';x.fillRect(0,0,w,h);noise(x,w,h,26000,['#2c2d30','#77787b','#5f6063','#38393c'],3);const l=x.createLinearGradient(0,0,w,0);l.addColorStop(0,'rgba(20,20,22,0)');l.addColorStop(.3,'rgba(20,20,22,.28)');l.addColorStop(.5,'rgba(20,20,22,.36)');l.addColorStop(.7,'rgba(20,20,22,.28)');l.addColorStop(1,'rgba(20,20,22,0)');x.fillStyle=l;x.fillRect(0,0,w,h);
      x.strokeStyle='rgba(15,15,16,.25)';for(let i=0;i<14;i++){x.lineWidth=R(2,5);x.beginPath();const a=R(w*.2,w*.8);x.moveTo(a,0);x.bezierCurveTo(a+R(-30,30),h*.3,a+R(-30,30),h*.6,a,h);x.stroke()}});
    const am=new THREE.MeshStandardMaterial({map:at,roughness:.93});
    ribbon(-hw-1.6,hw+1.6,.012,new THREE.MeshLambertMaterial({color:'#8c8574'}),4);
    ribbon(-hw,hw,.03,am,18);
    ribbon(k=>this.o[k]-.75,k=>this.o[k]+.75,.036,new THREE.MeshBasicMaterial({color:'#0c0c0e',transparent:true,opacity:.2,depthWrite:false}),4);
    const wm=new THREE.MeshLambertMaterial({color:'#f2f2ee'});ribbon(-hw,-hw+.16,.04,wm,4);ribbon(hw-.16,hw,.04,wm,4);
    // cordoli dove la traiettoria tocca il bordo
    const kt=tex(8,64,(x)=>{x.fillStyle='#e8e8e4';x.fillRect(0,0,8,64);x.fillStyle='#d3151d';x.fillRect(0,0,8,32)});const km=new THREE.MeshStandardMaterial({map:kt,roughness:.8});
    this.kerb=new Int8Array(N);for(let i=0;i<N;i++){let m=0;for(let k=-7;k<=7;k++){const j=(i+k+N)%N;if(Math.abs(this.lk[j])>.008||Math.abs(this.k[j])>.012){if(this.o[j]>hw-1.5)m|=1;if(this.o[j]<-hw+1.5)m|=2}}this.kerb[i]=m}
    ribbon(hw,hw+.95,.045,km,3,k=>this.kerb[k]&1);ribbon(-hw-.95,-hw,.045,km,3,k=>this.kerb[k]&2);
    // traguardo e griglia
    const ck=tex(256,32,(x,w,h)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#111':'#f4f4f4';x.fillRect(i*8,j*8,8,8)}});
    const placed=(geo,mat,s,d,y,ry=0)=>{const p=this.at(s,d),m=new THREE.Mesh(geo,mat);m.position.set(p.x,y,p.z);m.rotation.y=-p.h+ry;m.castShadow=true;g.add(m);return m};
    const flat=(w,l,mat,s,d,y)=>{const m=placed(new THREE.PlaneGeometry(l,w).rotateX(-Math.PI/2),mat,s,d,y);m.castShadow=false;return m};
    {const m=flat(hw*2,1.2,new THREE.MeshLambertMaterial({map:ck}),0,0,.042);ck.rotation=Math.PI/2;}
    for(let i=0;i<12;i++){const s=-9-i*4.5,d=i%2?2:-2;flat(1.3,.12,wm,s+1.3,d,.042);flat(.1,.9,wm,s+.9,d-.65,.042);flat(.1,.9,wm,s+.9,d+.65,.042);}
    // barriere di gomme e striscioni
    const clear=(x,z,m)=>{for(let i=0;i<N;i+=3)if((this.x[i]-x)**2+(this.z[i]-z)**2<m*m)return false;return true};
    const off=hw+8,tyres=[],ban=[[],[],[]];this.off=off;let run=0;
    for(const sd of[1,-1])for(let i=0;i<N;i+=1){const p=this.at(i*this.ds,sd*off);if(clear(p.x,p.z,off-1.2)){run++;if((i/9|0)%4===1&&run>9)ban[(i/36|0)%3].push([p,sd]);else tyres.push([p,i])}else run=0;}
    const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.42,.42,.95,8),new THREE.MeshLambertMaterial(),tyres.length*2),m4=new THREE.Matrix4(),co=new THREE.Color();let c=0;
    for(const [p,i] of tyres)for(const e of[-.5,.5]){m4.makeTranslation(p.x+Math.cos(p.h)*e,.47,p.z+Math.sin(p.h)*e);im.setMatrixAt(c,m4);im.setColorAt(c++,co.set((i/6|0)%2?'#1b1b1d':(i/12|0)%2?'#d3151d':'#e8e8e6'))}im.castShadow=true;g.add(im);
    const bt=(t,bg,fg)=>tex(1024,64,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);for(let i=0;i<3;i++)pathText(x,t,w*(i+.5)/3,h*.54,52,fg,{sx:1.2,max:215})});
    [['MALOSSI','#d3151d','#fff'],['ZIP SP','#ffd400','#111'],['MHR TEAM','#111','#fff']].forEach((b,k)=>{const L=ban[k],G=new THREE.BoxGeometry(this.ds*1.03,1,.12);if(!L.length)return;const uv=G.attributes.uv; // ogni pannello mostra 1/9 dello striscione
      const T=bt(...b),mt=new THREE.MeshLambertMaterial({map:T});const off9=new Float32Array(L.length);const I=new THREE.InstancedMesh(G,mt,L.length);L.forEach(([p,sd],i)=>{const q=new THREE.Quaternion().setFromAxisAngle(_up,-p.h+(sd>0?Math.PI:0));m4.compose(new THREE.Vector3(p.x,.55,p.z),q,new THREE.Vector3(Math.max(1,1-sd*this.off*this.k[p.i])*1.02,1,1));I.setMatrixAt(i,m4);const f=p.i%9;off9[i]=sd>0?8-f:f});
      G.setAttribute('off',new THREE.InstancedBufferAttribute(off9,1));mt.onBeforeCompile=s=>{s.vertexShader='attribute float off;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.x=(vMapUv.x+off)/9.;')};I.castShadow=true;g.add(I)});
    this.paddock(g,placed,tex,rnd,clear,q);this.nature(g,rnd,clear,q);this.sky(g);
  }
  paddock(g,placed,tex,rnd,clear,q){
    const o=this.out,hw=this.hw,W=c=>new THREE.MeshLambertMaterial({color:c});
    // portale di partenza
    const red=W('#d3151d'),wh=W('#eeeeea'),dk=W('#26282c');
    for(const s of[-1,1])placed(new THREE.BoxGeometry(.5,6.4,.5),dk,3,s*(hw+2.6),3.2);
    const gt=tex(1024,128,(x,w,h)=>{x.fillStyle='#d3151d';x.fillRect(0,0,w,h);pathText(x,'TROFEO MALOSSI 2026',w/2,h*.53,104,'#fff',{sx:1.25,max:760})});
    const bm=[red,red,red,red,red,red];bm[0]=new THREE.MeshLambertMaterial({map:gt});bm[1]=bm[0];
    placed(new THREE.BoxGeometry(.6,1.7,hw*2+5.6),bm,3,0,6);
    this.lights=[];for(let i=0;i<5;i++){const m=placed(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:'#2a0808'}),2.6,(i-2)*.75,4.85);this.lights.push(m)}placed(new THREE.BoxGeometry(.2,.7,4),dk,2.85,0,4.85);
    // box
    const side=o,L=74,x0=-L/2-2,d=side*(hw+17);
    placed(new THREE.BoxGeometry(L,4.2,8),wh,x0,d,2.1);placed(new THREE.BoxGeometry(L+2,.35,10.5),red,x0,d-side*.8,4.35);
    const door=tex(512,64,(x,w,h)=>{x.fillStyle='#e9e9e5';x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle='#1d1f23';x.fillRect(i*57+5,14,46,50);x.fillStyle='#d3151d';x.fillRect(i*57+5,8,46,5)}});
    placed(new THREE.BoxGeometry(L-.5,4,.1),new THREE.MeshLambertMaterial({map:door}),x0,d-side*4.06,2);
    // tende e furgoni
    for(let i=0;i<9;i++){const c=['#d3151d','#111214','#ffd400','#eeeeea','#0b57d0'][i%5];const s=x0-L/2+8+i*8;placed(new THREE.ConeGeometry(3.6,1.6,4,1),W(c),s,d+side*14,3.4,Math.PI/4);for(const a of[-2.2,2.2])placed(new THREE.BoxGeometry(.12,2.7,.12),dk,s+a,d+side*(14+2.2),1.35);
      if(i%2)placed(new THREE.BoxGeometry(5.4,2.3,2.1),wh,s,d+side*22,1.4)}
    // tribuna con pubblico
    const T=44,ts=34+T/2,td=side*(hw+15),n=q>0?520:220;const seats=new THREE.Group();
    for(let r=0;r<6;r++)placed(new THREE.BoxGeometry(T,.6+r*.7,1.2),W(r%2?'#a9acb0':'#8e9296'),ts,td+side*r*1.2,.3+r*.35);
    placed(new THREE.BoxGeometry(T+1,.25,8.6),red,ts,td+side*3.4,7.4);for(let i=0;i<5;i++)placed(new THREE.BoxGeometry(.25,7.4,.25),dk,ts-T/2+i*T/4,td+side*7,3.7);
    const im=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.2,.45,2,6),W('#fff'),n),h=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,6,5),W('#e3b08c'),n),m=new THREE.Matrix4(),c=new THREE.Color(),P=['#d3151d','#ffd400','#fff','#111','#0b57d0','#b9e51e','#ff7a1a'];
    for(let i=0;i<n;i++){const r=rnd()*6|0,p=this.at(ts-T/2+1+rnd()*(T-2),td+side*r*1.2),y=1+r*.7;m.makeTranslation(p.x,y,p.z);im.setMatrixAt(i,m);im.setColorAt(i,c.set(P[rnd()*7|0]));m.makeTranslation(p.x,y+.52,p.z);h.setMatrixAt(i,m)}g.add(im,h);
    this.noTree=[[this.at(x0,d+side*8),62],[this.at(ts,td),34]];
  }
  nature(g,rnd,clear,q){
    const th=this.def.theme,big=this.def.big||1,W=c=>new THREE.MeshLambertMaterial({color:c}),geo=new Geo();
    const t=(gm,c,...a)=>geo.add(gm,c,M(...a));
    if(th==='poplar'){t(cyl(.15,.22,3,6),'#6b5540',0,1.5,0);t(new THREE.SphereGeometry(1,8,8),'#4f7d35',0,7,0,0,0,0,1.5,5.4,1.5);t(new THREE.SphereGeometry(1,7,7),'#6b9a45',.4,8,.3,0,0,0,1.1,3.8,1.1)}
    if(th==='pine'){t(cyl(.16,.28,6,6),'#7a5540',0,3,0);t(new THREE.SphereGeometry(1,9,6),'#3c6b34',0,7,0,0,0,0,3.4,1.25,3.4);t(new THREE.SphereGeometry(1,8,6),'#54853f',.8,7.6,.4,0,0,0,2.2,.9,2.2)}
    if(th==='cypress'){t(cyl(.14,.18,1.4,6),'#5b4a36',0,.7,0);t(new THREE.ConeGeometry(1.05,9.5,8),'#2f5530',0,5.7,0);t(new THREE.SphereGeometry(1,8,6),'#38623a',0,2.6,0,0,0,0,1.1,2,1.1)}
    if(th==='etna'){for(const[a,b,c,s]of[[0,.7,0,1],[.5,1.7,.1,.8],[-.5,1.6,-.1,.85],[.15,2.5,.1,.6],[.9,2.3,.2,.5]])t(new THREE.SphereGeometry(.62,8,6),'#5f8a48',a,b,c,0,a,-a*.6,s,1.2*s,.35*s);for(const[a,b]of[[.5,2.4],[-.6,2.3],[.95,2.8]])t(new THREE.SphereGeometry(.13,6,5),'#e8542c',a,b,0)}
    const n=(q>0?330:150)*(big>1?2:1),im=new THREE.InstancedMesh(geo.build(),new THREE.MeshLambertMaterial({vertexColors:true}),n),m=new THREE.Matrix4();let k=0;
    for(let tr=0;tr<9000&&k<n;tr++){const far=rnd()<.6,x=(rnd()-.5)*(big>1?2700:far?760:480),z=(rnd()-.5)*(far?620:big>1?460:300);if(!clear(x,z,this.off+5))continue;if(this.noTree.some(([p,r])=>Math.hypot(p.x-x,p.z-z)<r))continue;const s=.7+rnd()*.6;m.compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromAxisAngle(_up,rnd()*6.3),new THREE.Vector3(s,s,s));im.setMatrixAt(k++,m)}im.count=k;im.castShadow=q>0;im.frustumCulled=false;g.add(im);
    // orizzonte
    const ring=(r,h,base,col,seed,rough)=>{r*=big;h*=big;const p=[],ix=[],S=128;for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,y=base+h*(.5+.28*Math.sin(a*3+seed)+.17*Math.sin(a*7+seed*2)+rough*Math.sin(a*23+seed));p.push(Math.cos(a)*r,-4,Math.sin(a)*r,Math.cos(a)*r,Math.max(0,y),Math.sin(a)*r);if(i<S){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);g.add(new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,fog:false})))};
    const sky=C3(this.def.sky[1]),mix=(c,t)=>C3(c).lerp(sky,t);
    if(th==='pine'){ring(760,3,4,mix('#3fa7c9',.12),1,0);ring(700,8,0,mix('#7d8f55',.25),3,.05)}
    else{ring(820,th==='poplar'?26:95,0,mix(this.def.hill,.55),1,.02);ring(740,th==='poplar'?12:52,0,mix(this.def.hill,.28),4,.04)}
    if(th==='etna'){const G=new THREE.ConeGeometry(420,250,40,8);const P=G.attributes.position;for(let i=0;i<P.count;i++){const y=(P.getY(i)+125)/250;const f=1-.38*Math.sin(y*Math.PI);P.setX(i,P.getX(i)*f+Math.sin(P.getZ(i)*.05)*6);P.setZ(i,P.getZ(i)*f);if(y>.9)P.setY(i,125-250*.1)}G.computeVertexNormals();const e=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:mix('#3b2f45',.3),fog:false}));e.position.set(-520,115,-560);g.add(e);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(84,52,30,1,true),new THREE.MeshBasicMaterial({color:mix('#f3e9ea',.25),fog:false}));cap.position.set(-520,214,-560);cap.scale.set(.62,1,.62);g.add(cap);
      for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(16+i*6,10,8),new THREE.MeshBasicMaterial({color:mix('#d9c7c4',.35),transparent:true,opacity:.42-.035*i,fog:false,depthWrite:false}));s.position.set(-520+i*26,252+i*13,-560+i*5);s.scale.y=.6;g.add(s)}}
  }
  sky(g){const D=this.def,m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:C3(D.sky[0])},b:{value:C3(D.sky[1])},s:{value:new THREE.Vector3(...D.sun).normalize()},c:{value:C3(D.sunC)}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 d;uniform vec3 a,b,s,c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 k=mix(b,a,pow(y,.55));vec2 u=q.xz/(y+.12)*1.4;float w=n(u)*.5+n(u*2.1)*.28+n(u*4.3)*.15;k=mix(k,mix(vec3(1.),c,.5),smoothstep(.48,.8,w)*smoothstep(.02,.25,y)*.75);float t=max(dot(q,s),0.);k+=c*(pow(t,900.)*3.+pow(t,18.)*.28);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
    const s=new THREE.Mesh(new THREE.SphereGeometry(880*(D.big||1),32,20),m);s.renderOrder=-5;g.add(s);}
  setLights(n,go){this.lights.forEach((m,i)=>m.material.color.set(go?'#20e060':i<n?'#ff2010':'#2a0808'))}
  dispose(){this.group.removeFromParent();this.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)for(const m of[].concat(o.material)){if(m.map)m.map.dispose();m.dispose()}});}
}
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
