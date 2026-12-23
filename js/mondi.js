// Paesaggi della drag race: SS624 e viale Regione dai luoghi reali, gli altri tre inventati.
Object.assign(Drag.prototype,{
  // --- SS624, svincolo di Pioppo
  m_drag(K){const{T,g,q,rnd,R,tex,noise,La,mesh,strip,asf,con,cem,bi,gm,rail,W,road,s0,s1}=K,D=PIOPPO;
    // --- montagne vere attorno alla Conca d'Oro, in scala ridotta dietro a tutto
    {const o=D.far,w=o.w,d=u16(o.b),p=[],c=[],ix=[],col=new THREE.Color(),hz=C3(DRAGDEF.sky[1]),F=.14;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=-o.r+i*o.d,z=-o.r+j*o.d,h=d[j*w+i]/o.k+o.o,r=Math.hypot(x,z);p.push(x*F,(h-D.quota-(r<650?25:0))*F,z*F);const gx=(d[j*w+Math.min(w-1,i+1)]-d[j*w+Math.max(0,i-1)])/o.k/600,gz=(d[Math.min(w-1,j+1)*w+i]-d[Math.max(0,j-1)*w+i])/o.k/600,li=clamp(.72-gx*this.sunV.x*.9-gz*this.sunV.z*.9,.35,1.15);
        col.set(h<3?'#3d83ad':h<110?'#a9a58c':h<450?'#6f7d45':h<800?'#7c7a55':'#9a917a').multiplyScalar(h<3?1:li*(.9+rnd()*.15)).lerp(hz,clamp(.12+r/17000,0,.8));c.push(col.r,col.g,col.b);if(i<w-1&&j<w-1){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}}
      const m=mesh(p,null,ix,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}),0);m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));m.renderOrder=-4;m.frustumCulled=false;m.onAfterRender=r=>r.clearDepth();this.farM=m;this.farK=F}
    // --- terreno vicino, a strisce parallele alla strada
    const cb=atob(D.cls.b),cls=(x,z)=>{const i=Math.floor((x-D.cls.x)/D.cls.d),j=Math.floor((z-D.cls.z)/D.cls.d);if(i<0||j<0||i>=D.cls.w||j>=D.cls.h)return 1;const k=j*D.cls.w+i;return cb.charCodeAt(k>>2)>>(k&3)*2&3};
    const off=[6.6,8.5,11,15,20,27,36,48,64,85,110,145,190,250,330,430,560],LN=[...off.map(v=>-v).reverse(),...off],ns=Math.floor((s1-s0)/10);
    const gt=tex(512,512,(x,w,h)=>{x.fillStyle='#d9d4c4';x.fillRect(0,0,w,h);noise(x,w,h,11000,['#fff','#b0a988','#8f9468','#e9dfc2','#77704f'],5)});
    {const p=[],u=[],c=[],ix=[],w=LN.length,C=['#a8935f','#7f8648','#4d6330','#a79c84'].map(C3),cc=new THREE.Color();for(let j=0;j<=ns;j++)for(let i=0;i<w;i++){const S0=s0+j*10,P=T.at(S0,LN[i]);p.push(P.x,T.ground(P.x,P.z,{s:S0,d:LN[i]}),P.z);u.push(P.x/9,P.z/9);cc.set(0);for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])cc.add(C[cls(P.x+a,P.z+b)]);cc.multiplyScalar(.2*(.92+rnd()*.16));if(Math.abs(LN[i])<9)cc.lerp(C3('#a59b80'),.6);c.push(cc.r,cc.g,cc.b,clamp((560-Math.abs(LN[i]))/200,0,1)*clamp(Math.min(j,ns-j)/22,0,1));if(j<ns&&i<w-1&&i!==off.length-1){const a=j*w+i;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}
        }
      const m=mesh(p,u,ix,La('#fff',{map:gt,vertexColors:true,transparent:true,side:THREE.DoubleSide}));m.renderOrder=-1;m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,4))}
    // --- nastri lungo la strada
    strip(-6.7,6.7,-.03,La('#8e8878',{side:THREE.DoubleSide}),4);strip(-6,6,0,asf,16);
    for(const d of[-.17,.07])strip(d,d+.1,.012,bi,4);for(const d of[-5.05,4.9])strip(d,d+.15,.012,bi,4);
    // corsia di immissione a sinistra con zebratura
    strip(-9.8,-5.9,-.012,asf,16,96,214);const zt=tex(128,128,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,0);x.lineTo(128,64);x.lineTo(128,116);x.lineTo(0,52);x.fill()});strip(-9.5,-6.1,.014,new THREE.MeshLambertMaterial({map:zt,transparent:true,depthWrite:false,side:THREE.DoubleSide}),4,124,186);
    strip(5.9,10.5,-.012,asf,16,470,520); // piazzola a destra
    strip(6.9,7.3,0,cem,3,520,612,1.25);strip(7.3,7.3,0,cem,3,520,612,1.25);{const a=strip(6.9,6.9,0,cem,3,520,612,1.25);a.material=La('#d8c7a0',{side:THREE.DoubleSide})}
    // guardrail e parapetti
    rail(-6.35,s0,96);rail(-10,96,214);rail(-6.35,214,s1);rail(6.35,s0,470);rail(10.8,470,520);rail(6.35,520,s1);
    {const n=Math.floor((s1-s0)/4),im=new THREE.InstancedMesh(box(.1,.8,.14),gm,n*2),m=new THREE.Matrix4();let k=0;for(let i=0;i<n;i++)for(const e of[-1,1]){const v=s0+i*4,d=e<0?(v>96&&v<214?-10.05:-6.4):(v>470&&v<520?10.85:6.4),p=T.at(v,d);m.makeRotationY(-p.h).setPosition(p.x,p.y+.36,p.z);im.setMatrixAt(k++,m)}im.frustumCulled=false;g.add(im)}
    // --- viadotto: soletta, cordoli e pile
    for(const e of[-1,1]){strip(e*6.75,e*6.75,-1.5,cem,3,606,s1,1.75);strip(e*6.45,e*6.75,.25,cem,3,606,s1)}strip(-6.75,6.75,-1.5,cem,4,606,s1);
    for(let v=640;v<1110;v+=32){const p=T.at(v),y=T.ground(p.x,p.z,{s:v,d:0}),h=p.y-1.5-y;if(h>1.5){W(box(1.6,h,8.4),cem,p.x,y+h/2,p.z,-p.h);W(box(2.2,1,12.4),cem,p.x,p.y-1.95,p.z,-p.h)}strip(-6,6,.008,La('#26272a',{side:THREE.DoubleSide}),1,v,v+.35)}
    // --- cavalcavia dello svincolo: parte dalla strada, la scavalca alla partenza e scende tra le case
    const wall=(C,wd,e,y0,y1,mat)=>{const p=[],u=[],ix=[];C.forEach((c,i)=>{const x=c[0]-Math.sin(c[2])*wd/2*e,z=c[1]+Math.cos(c[2])*wd/2*e;p.push(x,c[4]+y0,z,x,c[4]+y1,z);u.push(c[3]/3,0,c[3]/3,1);if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}});mesh(p,u,ix,mat).castShadow=true};
    {let lx=0,b=1e9,l=0;const L=D.ramp;for(let i=0;i<L.length;i++){if(i)l+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const r=Math.hypot(...L[i]);if(r<b){b=r;lx=l}}const f0=lx/l,p0=T.loc(...L[0]),y0=T.Y(p0.s),yc=T.Y(0)+6.6,e=L.at(-1),ye=T.dem(...e);
      const C=road(L,8.4,(c,f)=>{const a=f<f0?lerp(y0,yc,Math.pow(f/f0,1.1)):lerp(yc,ye,Math.pow((f-f0)/(1-f0),1.5));return Math.hypot(c[0],c[1])<34?Math.max(a,yc-.2):Math.max(a,T.ground(c[0],c[1])+.25)},asf);
      for(const s of[-1,1]){wall(C,8.4,s,-1.1,.75,cem);wall(C,7.7,s,.012,.03,bi)}const B=C.filter(c=>Math.hypot(c[0],c[1])<34);const fl=[],fi=[];B.forEach((c,i)=>{for(const s of[-1,1])fl.push(c[0]-Math.sin(c[2])*4.2*s,c[4]-1.1,c[1]+Math.cos(c[2])*4.2*s);if(i){const k=i*2;fi.push(k-2,k-1,k,k-1,k+1,k)}});mesh(fl,null,fi,La('#8f8b80',{side:THREE.DoubleSide})).castShadow=true;
      for(const c of C){const q=T.loc(c[0],c[1]),h=c[4]-1.1-T.ground(c[0],c[1],q);if(Math.abs(Math.abs(q.d)-10.5)<2.6&&Math.abs(q.s)<40&&h>3&&!(c.k=this['pl'+Math.sign(q.d)])){this['pl'+Math.sign(q.d)]=1;W(box(1.1,h,7.6),cem,c[0],c[4]-1.1-h/2,c[1],-c[2])}}
      // terrapieno sotto le rampe
      for(const s of[-1,1]){const p=[],ix=[];let n=0,pr=0;C.forEach((c,i)=>{const q=T.loc(c[0],c[1]);if(Math.abs(q.d)<13&&Math.abs(q.s)<60){pr=0;return}const x=c[0]-Math.sin(c[2])*4.2*s,z=c[1]+Math.cos(c[2])*4.2*s,X=c[0]-Math.sin(c[2])*9*s,Z=c[1]+Math.cos(c[2])*9*s;p.push(x,c[4]-.3,z,X,T.ground(X,Z)-.6,Z);if(pr){const k=n*2;ix.push(k-2,k,k-1,k-1,k,k+1)}n++;pr=1});mesh(p,null,ix,La('#7d7f4c',{side:THREE.DoubleSide}))}}
    const vm=new THREE.MeshStandardMaterial({color:'#e6e0d2',map:con,roughness:1,side:THREE.DoubleSide});for(const L of D.strade)road(L,5,c=>{const e=[-2.4,0,2.4].map(k=>T.ground(c[0]-Math.sin(c[2])*k,c[1]+Math.cos(c[2])*k));return Math.max(...e)+.3},vm);
    // --- case: pareti intonacate e tetti in cotto, posizione e misura dalle foto
    {const wg=new Geo(),rg=new Geo(),K=['#ecdcbc','#f2ead8','#e6c9a0','#f5f1e6','#dfb993','#e9d3b4','#f0dfb0'],C=['#b9613a','#c4714a','#a9573a','#bd6b4c','#ad5f42'],h=D.case;
      for(let i=0;i<h.length;i+=5){const[x,z,l,w,a100]=h.slice(i,i+5),a=-a100/100,q=T.loc(x,z),dd=Math.abs(q.d);if(dd>520||(q0(q)&&dd<11))continue;const H=l*w>150&&rnd()<.6?R(6.2,7.6):R(3.4,6.4),gy=Math.min(...[[0,0],[l/2,0],[-l/2,0],[0,w/2],[0,-w/2]].map(([u,v])=>T.ground(x+u,z+v))),top=T.ground(x,z,q)+H,hh=top-gy+1;
        const col=K[rnd()*7|0];wg.add(box(l*.94,hh,w*.94),col,M(x,top-hh/2,z,0,a,0));
        const rh=Math.min(2.2,w*.19),L=l/2+.35,Q=w/2+.35,rd=Math.max(.2,L-Q),v=[[-L,0,-Q],[L,0,-Q],[L,0,Q],[-L,0,Q],[-rd,rh,0],[rd,rh,0]],F=[[0,4,1],[1,4,5],[1,5,2],[2,5,4],[2,4,3],[3,4,0]],G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(F.flat().flatMap(k=>v[k]),3));G.computeVertexNormals();rg.add(G,C[rnd()*5|0],M(x,top,z,0,a,0));
        if(dd<230){for(const e of[-1,1]){const n=Math.max(1,Math.round(l/3.6));for(let f=0;f<(H>6?2:1);f++)for(let k=0;k<n;k++){const u=(k+.5)/n*l*.9-l*.45,vz=e*(w*.47+.02),y=top-1.6-f*3;wg.add(box(1.05,1.25,.06),rnd()<.5?'#4c5a4a':'#5d4a38',new THREE.Matrix4().multiplyMatrices(M(x,y,z,0,a,0),M(u,0,vz)))}}if(rnd()<.35)rg.add(box(.7,1.3,.7),'#c9b79a',new THREE.Matrix4().multiplyMatrices(M(x,top+.7,z,0,a,0),M(l*.2,0,w*.12)))}}
      function q0(q){return q.s>-420&&q.s<1150}
      for(const G of[wg,rg]){const m=new THREE.Mesh(G.build(),La('#fff',{vertexColors:true,side:THREE.DoubleSide}));m.castShadow=q>0;m.receiveShadow=true;g.add(m)}}
    // --- vegetazione: macchia e ulivi, pineta sul versante est
    {const pine=new Geo(),oli=new Geo(),t=(G,gm,c,...a)=>G.add(gm,c,M(...a)),sp=(a,b)=>new THREE.IcosahedronGeometry(1,q>1?1:0);
      t(pine,cyl(.14,.24,4,5),'#6b4f3a',0,2,0);t(pine,sp(),'#3a5a2c',0,5.2,0,0,0,0,2.3,2.4,2.3);t(pine,sp(),'#4a6d36',.5,6.7,.3,0,1,0,1.5,1.5,1.5);
      t(oli,cyl(.12,.2,1.5,5),'#6a5a44',0,.7,0);t(oli,sp(),'#6d7d4a',0,2.3,0,0,0,0,1.8,1.45,1.8);t(oli,sp(),'#80905c',.7,2.9,.4,0,1,0,1.1,.95,1.1);
      const A=[],B=[],cap=[600,1300,2400][q],Cn=D.cls.d;for(let j=0;j<D.cls.h;j++)for(let i=0;i<D.cls.w;i++){const x0=D.cls.x+i*Cn,z0=D.cls.z+j*Cn,c=cls(x0+6,z0+6);if(c===3)continue;const w=T.loc(x0+6,z0+6),n=c===2?(Math.abs(w.d)<120?3:2):c===1?(rnd()<.75?1:0):(rnd()<.18?1:0);for(let k=0;k<n;k++){const x=x0+rnd()*Cn,z=z0+rnd()*Cn,l=T.loc(x,z),d=Math.abs(l.d);if(d<(T.via(l.s)?9:l.s>90&&l.s<220&&l.d<0?13:10.5)||d>420||l.s<-300)continue;if(Math.hypot(x,z)<24)continue;(c===2&&l.d<-140?A:B).push([x,z,d+(l.s<0?120:0),c,l])}}
      const clearR=[D.ramp,...D.strade].flatMap(L=>L.slice(1).flatMap((b,i)=>{const a=L[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6);return Array.from({length:n},(_,k)=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}));
      for(const[L,G]of[[A,pine],[B,oli]]){const F=L.sort((a,b)=>a[2]-b[2]).filter(p=>!clearR.some(r=>Math.abs(r[0]-p[0])<6&&Math.abs(r[1]-p[1])<6)).slice(0,cap),im=new THREE.InstancedMesh(G.build(),La('#fff',{vertexColors:true}),F.length),m=new THREE.Matrix4(),cc=new THREE.Color();F.forEach((p,i)=>{const s=p[3]===2?R(.85,1.5):R(.6,1.05);m.compose(new THREE.Vector3(p[0],T.ground(p[0],p[1],p[4])-.15,p[1]),new THREE.Quaternion().setFromAxisAngle(_up,rnd()*6.3),new THREE.Vector3(s,s*R(.85,1.15),s));im.setMatrixAt(i,m);im.setColorAt(i,cc.setHSL(.22+rnd()*.05,.15,.78+rnd()*.2))});im.castShadow=q>0;im.frustumCulled=false;g.add(im)}
      // erba secca e cespugli a bordo strada
      const bu=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,0),La('#fff'),q?900:350),m=new THREE.Matrix4(),cc=new THREE.Color();for(let i=0;i<bu.count;i++){let v,e;do{v=R(-150,1000);e=rnd()<.5?-1:1}while(T.via(v)>0||e<0&&v>90&&v<220||e>0&&v>462&&v<618);const p=T.at(v,e*R(7,10)),s=R(.35,1.2);m.compose(new THREE.Vector3(p.x,T.ground(p.x,p.z)+.05,p.z),new THREE.Quaternion().setFromAxisAngle(_up,rnd()*6),new THREE.Vector3(s,s*R(.6,1.1),s));bu.setMatrixAt(i,m);bu.setColorAt(i,cc.set(['#b5a262','#8b8a4c','#66753d','#c4b272'][rnd()*4|0]))}bu.frustumCulled=false;g.add(bu)}
  },
  // --- pezzi in comune fra le strade
  // manto, righe e guardrail
  manto(K,o={}){const{strip,asf,bi,La,rail,s0,s1}=K,w=o.w||6;strip(-w-.7,w+.7,-.03,La(o.bordo||'#8e8878',{side:THREE.DoubleSide}),4);strip(-w,w,0,o.mat||asf,o.uv||16);if(o.gialla)strip(-.09,.09,.012,La('#e8b820',{side:THREE.DoubleSide}),4);else for(const d of[-.17,.07])strip(d,d+.1,.012,bi,4);for(const d of[-5.05,4.9])strip(d,d+.15,.012,bi,4);if(o.rail!==0)for(const e of[-1,1])rail(6.35*e,s0,s1);if(o.rail!==0)this.paletti(K,6.4,4)},
  paletti(K,d,passo,geo=box(.1,.8,.14),mat=K.gm,y=.36,lati=[-1,1]){const{T,g,s0,s1}=K,n=Math.floor((s1-s0)/passo),im=new THREE.InstancedMesh(geo,mat,n*lati.length),m=new THREE.Matrix4();let k=0;for(let i=0;i<n;i++)for(const e of lati){const p=T.at(s0+i*passo,d*e);m.makeRotationY(-p.h).setPosition(p.x,p.y+y,p.z);im.setMatrixAt(k++,m)}im.frustumCulled=false;g.add(im);return im},
  // terreno a strisce parallele alla strada; col(P,d,s) restituisce un colore
  terra(K,off,col,passo=10,tinta='#d9d4c4'){const{T,q,rnd,tex,noise,La,mesh,s0,s1}=K,LN=[...off.map(v=>-v).reverse(),...off],w=LN.length,ns=Math.floor((s1-s0)/passo),fin=off.at(-1),p=[],u=[],c=[],ix=[],cc=new THREE.Color();
    const gt=tex(512,512,(x,W,h)=>{x.fillStyle=tinta;x.fillRect(0,0,W,h);noise(x,W,h,11000,['#fff','#b0a988','#a3a07c','#e9dfc2','#8f8a6a'],5)});
    for(let j=0;j<=ns;j++)for(let i=0;i<w;i++){const S0=s0+j*passo,P=T.at(S0,LN[i]);p.push(P.x,T.ground(P.x,P.z,{s:S0,d:LN[i]}),P.z);u.push(P.x/9,P.z/9);cc.set(col(P,LN[i],S0)).multiplyScalar(.93+rnd()*.14);c.push(cc.r,cc.g,cc.b,clamp((fin-Math.abs(LN[i]))/(fin*.3),0,1)*clamp(Math.min(j,ns-j)*passo/220,0,1));if(j<ns&&i<w-1&&i!==off.length-1){const a=j*w+i;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}}
    const m=mesh(p,u,ix,La('#fff',{map:gt,vertexColors:true,transparent:true,side:THREE.DoubleSide}));m.renderOrder=-1;m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,4))},
  // orizzonte in scala ridotta attorno a chi guarda: H(x,z) quota rispetto alla partenza, C(h,x,z) colore
  lontano(K,H,C,foschia=17000,R0=500,R1=15000){const{mesh,rnd}=K,F=.14,A=120,N=34,p=[],c=[],ix=[],hz=C3(this.def.sky[1]),k=new THREE.Color(),X=[],hh=(r,a)=>H(Math.cos(a)*r,Math.sin(a)*r);
    for(let j=0;j<=N;j++){const r=R0*Math.pow(R1/R0,j/N);for(let i=0;i<=A;i++){const a=i/A*6.28319,x=Math.cos(a)*r,z=Math.sin(a)*r,h=H(x,z),e=r*.05,gx=(H(x+e,z)-h)/e,gz=(H(x,z+e)-h)/e,li=clamp(.8-gx*this.sunV.x*1.1-gz*this.sunV.z*1.1,.4,1.2);p.push(x*F,h*F,z*F);k.set(C(h,x,z,r)).multiplyScalar(li*(.94+rnd()*.12)).lerp(hz,clamp(.1+r/foschia,0,.82));c.push(k.r,k.g,k.b);if(i<A&&j<N){const q=j*(A+1)+i;ix.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}}}
    this.sfondo(mesh(p,null,ix,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}),0),c,F);this.farS=1},
  sfondo(m,c,F){m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));m.renderOrder=-4;m.frustumCulled=false;m.onAfterRender=r=>r.clearDepth();this.farM=m;this.farK=F},
  // semina oggetti uguali: L = [x,y,z,scala,rotazione]
  semina(K,geo,L,tinta){const{g,q,rnd}=K,im=new THREE.InstancedMesh(geo.build?geo.build():geo,K.La('#fff',{vertexColors:!!geo.build}),L.length),m=new THREE.Matrix4(),c=new THREE.Color();L.forEach((o,i)=>{m.compose(new THREE.Vector3(o[0],o[1],o[2]),new THREE.Quaternion().setFromAxisAngle(_up,o[4]??rnd()*6.3),new THREE.Vector3(o[3],o[3]*(.88+rnd()*.24),o[3]));im.setMatrixAt(i,m);im.setColorAt(i,tinta?tinta(c,o):c.setScalar(.82+rnd()*.2))});im.castShadow=q>0;im.frustumCulled=false;g.add(im);return im},
  cartello(K,x,y,z,ry,t,w,h,bg,fg,alt){const{tex,La,W}=K,H=128,Wd=Math.round(H*w/h),S=tex(Wd,H,c=>{c.fillStyle=bg;c.fillRect(0,0,Wd,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let f=96;do{c.font='italic 800 '+f+'px '+FONT;f-=4}while(c.measureText(t).width>Wd*.92&&f>20);c.fillText(t,Wd/2,H*.54)}),m=W(new THREE.PlaneGeometry(w,h),La('#fff',{map:S,side:THREE.DoubleSide}),x,y,z,ry);if(alt)for(const e of[-1,1])W(box(.12,alt,.12),K.gm,x+Math.cos(ry)*e*w*.4,y-h/2-alt/2,z-Math.sin(ry)*e*w*.4);return m},
  // --- Viale Regione Siciliana, dal ponte Corleone a La Coccinella
  m_regione(K){const{T,g,q,rnd,R,tex,noise,La,mesh,strip,asf,con,cem,bi,gm,W,road,s0,s1}=K,D=REGIONE,V=D.verde,vb=atob(V.b),verde=(s,d)=>{const i=Math.floor((s+D.a)/V.ds),j=Math.round((d-V.d0)/V.dd);if(i<0||j<0||j>=V.n)return 0;const k=i*V.n+j;return vb.charCodeAt(k>>3)>>(k&7)&1};
    // le montagne vere della Conca d'Oro, viste da qui
    {const o=PIOPPO.far,w=o.w,d=u16(o.b),OX=2877,OZ=-3789,F=.14,p=[],c=[],ix=[],col=new THREE.Color(),hz=C3(this.def.sky[1]);for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=-o.r+i*o.d-OX,z=-o.r+j*o.d-OZ,h=d[j*w+i]/o.k+o.o,l=T.loc(x,z),r=Math.hypot(l.d,Math.max(0,-l.s,l.s-4300));p.push(x*F,(h-D.quota-(r<900?45:r<1500?20:0))*F,z*F);
        const gx=(d[j*w+Math.min(w-1,i+1)]-d[j*w+Math.max(0,i-1)])/o.k/600,gz=(d[Math.min(w-1,j+1)*w+i]-d[Math.max(0,j-1)*w+i])/o.k/600,li=clamp(.72-gx*this.sunV.x*.9-gz*this.sunV.z*.9,.35,1.15);col.set(h<3?'#3d83ad':h<110?'#b5ab98':h<450?'#6f7d45':h<800?'#7c7a55':'#9a917a').multiplyScalar(h<3?1:li*(.9+rnd()*.15)).lerp(hz,clamp(.12+r/17000,0,.8));c.push(col.r,col.g,col.b);if(i<w-1&&j<w-1){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}}
      this.sfondo(mesh(p,null,ix,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}),0),c,F)}
    this.terra(K,[6.6,10,14,19,24,30,40,52,68,90,120,160,210,280,380,520],(P,d,s)=>Math.abs(d)<110&&verde(s,d)?'#5f7440':Math.abs(d)<34?'#a19a8b':T.via(s)>.3?'#7d8a4c':Math.abs(d)>150?'#a89c7c':'#aa9f8a');
    this.manto(K);
    // ponte Corleone sull'Oreto
    for(const e of[-1,1]){strip(e*6.75,e*6.75,-1.7,cem,3,20,192,1.95);strip(e*6.45,e*6.75,.25,cem,3,20,192)}strip(-6.75,6.75,-1.7,cem,4,20,192);
    for(let v=44;v<190;v+=29){const p=T.at(v),y=T.ground(p.x,p.z,{s:v,d:0}),h=p.y-1.7-y;if(h>1){W(box(1.6,h,8.6),cem,p.x,y+h/2,p.z,-p.h);W(box(2.4,1,12.4),cem,p.x,p.y-2.1,p.z,-p.h)}}
    // carreggiata opposta, complanari e strade vicine; i cavalcavia passano sopra
    const vm=La('#fff',{map:asf.map,side:THREE.DoubleSide}),occ=new Set(),segna=(x,z,r)=>{for(let a=-r;a<=r;a+=4)for(let b=-r;b<=r;b+=4)occ.add(((x+a)>>2)+'_'+((z+b)>>2))};
    const sq=(P)=>{const o=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let k=1;k<=n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}return o};
    const nastro=(P,w,yf)=>{const p=[],u=[],ix=[],C=[];let l=0;P.forEach((c,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],h=Math.atan2(b[1]-a[1],b[0]-a[0]),y=yf(c);if(i)l+=Math.hypot(c[0]-P[i-1][0],c[1]-P[i-1][1]);C.push([c[0],c[1],h,y]);for(const e of[-1,1])p.push(c[0]-Math.sin(h)*w/2*e,y,c[1]+Math.cos(h)*w/2*e);u.push(0,l/16,1,l/16);if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}});mesh(p,u,ix,vm);return C};
    let nr=0;for(const r of D.strade){const[w,cr]=r,P=[];for(let i=2;i<r.length;i+=2)P.push([r[i],r[i+1]]);nr++;
      if(cr){const L=sq(P),Q=L.map(c=>T.loc(c[0],c[1])),k0=Q.reduce((a,b)=>Math.abs(b.d)<Math.abs(a.d)?b:a),yc=T.Y(k0.s)+6.4;const C=nastro(L,w+1,c=>{const l=T.loc(c[0],c[1]),a=Math.abs(l.d),t=clamp((a-27)/85,0,1);return Math.max(lerp(yc,T.ground(c[0],c[1],l)+.2,t*t*(3-2*t)),T.ground(c[0],c[1],l)+.15)});
        for(const e of[-1,1]){const p=[],ix=[];C.forEach((c,i)=>{const x=c[0]-Math.sin(c[2])*(w+1)/2*e,z=c[1]+Math.cos(c[2])*(w+1)/2*e,l=T.loc(x,z),fl=Math.abs(l.d)<24?c[3]-1.2:Math.min(c[3]-1.2,T.ground(x,z,l)-.5);p.push(x,fl,z,x,c[3]+.8,z);if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}});mesh(p,null,ix,cem).castShadow=true}
        {const p=[],ix=[];C.filter(c=>Math.abs(T.loc(c[0],c[1]).d)<26).forEach((c,i)=>{for(const e of[-1,1])p.push(c[0]-Math.sin(c[2])*(w+1)/2*e,c[3]-1.2,c[1]+Math.cos(c[2])*(w+1)/2*e);if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}});mesh(p,null,ix,cem).castShadow=true}
        for(const d of[-8.6,8.6,-23,23]){const c=C.reduce((a,b)=>Math.abs(T.loc(b[0],b[1]).d-d)<Math.abs(T.loc(a[0],a[1]).d-d)?b:a),y=T.Y(k0.s);W(box(1.1,c[3]-1.2-y,w*.9),cem,c[0],(c[3]-1.2+y)/2,c[1],-c[2])}
        continue}
      const L=sq(P),k=(nr%7)*.004;for(const c of L)segna(c[0],c[1],w/2+3);nastro(L,w,c=>{const l=T.loc(c[0],c[1]),a=Math.abs(l.d),h=Math.atan2(1,0);if(l.s>8&&l.s<204&&a<45)return T.Y(l.s)-.045-k;return Math.max(...[-w/2,0,w/2].map(e=>T.ground(c[0]+e*.7,c[1]+e*.7)))+(a<30?.07:.28)-k})}
    // le carreggiate accanto passano anche loro sull'Oreto
    for(const d of[-15,-22])for(let v=36;v<190;v+=38){const p=T.at(v,d),y=T.ground(p.x,p.z,{s:v,d}),h=p.y-.8-y;if(h>1)W(box(1.3,h,5),cem,p.x,y+h/2,p.z,-p.h)}
    // edifici: pianta e posizione reali, altezza vera dove c'è, altrimenti stimata
    {const wg=new Geo(),cg=new Geo(),fg=new Geo(),h=D.case,Kc=['#d9c9a8','#e6dcc6','#c9b48e','#efe9dc','#cfa988','#d8d3c8','#b9a58a'],Tt=['#a9a39a','#b5afa5','#a65f42','#9a948a'];
      for(let i=0;i<h.length;i+=6){const[x,z,l,w,a100,h0]=h.slice(i,i+6),a=-a100/100,Q=T.loc(x,z),dd=Math.abs(Q.d);if(dd<9+Math.min(l,w)/2)continue;const A=l*w,cap=A>700,H=h0||(cap?R(6,9):A>220?R(8,17):R(3.4,8)),y0=T.ground(x,z,Q),b=y0-2.5,co=Kc[rnd()*7|0],mm=M(x,b+(H+2.5)/2,z,0,a,0);wg.add(box(l,H+2.5,w),cap?'#cfcac0':co,mm);cg.add(box(l+.3,.35,w+.3),cap&&rnd()<.4?'#a4483a':Tt[rnd()*4|0],M(x,y0+H,z,0,a,0));segna(x,z,Math.max(l,w)/2+1);
        if(dd<(q?95:55)&&!cap){const B=M(x,y0,z,0,a,0),pi=Math.max(1,Math.floor(H/3.15));for(const[L,P,ax]of[[l,w,0],[w,l,1]])for(const e of[-1,1]){const n=Math.min(9,Math.max(1,Math.round(L/3.6)));for(let f=0;f<Math.min(pi,6);f++)for(let k=0;k<n;k++){if(q<2&&(k+f)%2&&n>3)continue;const o=(k+.5)/n*L-L/2,y=1.5+f*3.1,gio=f===0&&rnd()<.4;fg.add(ax?box(.08,gio?2.3:1.35,1.15):box(gio?2:1.15,gio?2.3:1.35,.08),gio?'#6c6f73':rnd()<.6?'#3f4a52':'#6f5a42',new THREE.Matrix4().multiplyMatrices(B,M(ax?e*P/2:o,y,ax?o:e*P/2)))}}}}
      for(const G of[wg,cg,fg]){const m=new THREE.Mesh(G.build(),La('#fff',{vertexColors:true,side:THREE.DoubleSide}));m.castShadow=G===wg&&q>0;m.receiveShadow=true;g.add(m)}}
    // alberi: grandi chiome ai lati della carreggiata centrale, macchia e giardini più lontano
    {const pin=new Geo(),mac=new Geo(),cip=new Geo(),t=(G,gm,c,...a)=>G.add(gm,c,M(...a)),sf=(a=1)=>new THREE.IcosahedronGeometry(1,q>1?a+1:a);
      t(pin,cyl(.17,.27,4.2,6),'#6d5540',0,2.1,0);t(pin,sf(),'#35542b',0,5.9,0,0,0,0,3.3,1.9,3.3);t(pin,sf(),'#466a35',.9,6.9,.5,0,1,0,2.1,1.3,2.1);t(pin,sf(),'#3c5e2f',-1.1,6.4,-.7,0,2,0,1.9,1.3,1.9);
      t(cip,cyl(.12,.17,1.2,5),'#5b4a36',0,.6,0);t(cip,sf(),'#2f4f2e',0,4.4,0,0,0,0,1.25,4.3,1.25);t(mac,cyl(.1,.18,1.4,5),'#6a5a44',0,.7,0);t(mac,sf(0),'#5d7440',0,2.4,0,0,0,0,2,1.6,2);t(mac,sf(0),'#728852',.8,3,.5,0,1,0,1.2,1,1.2);
      const A=[],B=[],C=[],lim=[380,800,1500][q];for(let i=0;i<vb.length*8/V.n;i++)for(let j=0;j<V.n;j++){const s0_=i*V.ds-D.a,d0=V.d0+j*V.dd;if(!verde(s0_+1,d0))continue;const s=s0_+rnd()*V.ds,d=d0+(rnd()-.5)*V.dd,a=Math.abs(d);if(a<9.4)continue;const p=T.at(s,d);if(occ.has((p.x>>2)+'_'+(p.z>>2)))continue;const y=T.ground(p.x,p.z,{s,d})-.1;if(s<340&&T.via(s)===0&&d<-9&&a<40)C.push([p.x,y,p.z,R(.8,1.15),undefined,a]);else if(a<48&&s>560)A.push([p.x,y,p.z,R(.72,1.2),undefined,a]);else B.push([p.x,y,p.z,R(.75,1.5),undefined,a])}
      // filari fra la carreggiata centrale e quella opposta, dove il piano dei tetti li copriva
      for(let s=1180;s<2960;s+=11){if(Math.abs(s-1727)<26||Math.abs(s-2142)<30)continue;const d=-8.8,p=T.at(s,d);A.push([p.x,p.y-.1,p.z,R(.62,.82),undefined,0])}
      for(const[L,G]of[[A,pin],[B,mac],[C,cip]])this.semina(K,G,L.sort((a,b)=>a[5]-b[5]).slice(0,lim));
      const ol=new Geo();ol.add(new THREE.IcosahedronGeometry(.6,0),'#4e6b3a',M(0,.75,0));ol.add(new THREE.IcosahedronGeometry(.32,0),'#c25a86',M(.3,1.15,.2));const O=[];for(let s=230;s<4100;s+=q?7:14){if(s>1180&&s<2960)continue;const p=T.at(s,-8);O.push([p.x,p.y-.1,p.z,R(.8,1.25)])}this.semina(K,ol,O)}
    // lampioni nello spartitraffico
    {const L=new Geo();L.add(cyl(.07,.11,9,6),'#8f9599',M(0,4.5,0));L.add(box(.1,.08,2.4),'#8f9599',M(0,8.9,1.1));L.add(box(.22,.1,.7),'#3a3d40',M(0,8.85,2.2));const P=[];for(let s=-90;s<4200;s+=38){const p=T.at(s,-7.4);P.push([p.x,p.y,p.z,1,-p.h])}this.semina(K,L,P,c=>c.set('#fff'))}
    // insegne: il bar all'inizio, il ristorante all'arrivo
    {const p=T.at(6,24),y=T.ground(p.x,p.z);W(box(16,4.2,9),La('#e9e2d2'),p.x,y+2.1,p.z,-p.h);W(box(17,.35,11),La('#8a3b2c'),p.x,y+4.35,p.z,-p.h);const f=T.at(6,19.3);this.cartello(K,f.x,y+3.4,f.z,-f.h+Math.PI,'BABY LUNA',7,1.15,'#1b2a5c','#ffe9a8');const e=T.at(26,11.5);this.cartello(K,e.x,e.y+3.6,e.z,-e.h-Math.PI/2,'BABY LUNA',4.4,1.1,'#1b2a5c','#ffe9a8',3)}
    {const p=T.at(3652,27),y=T.ground(p.x,p.z);W(box(20,5,11),La('#f0e4c8'),p.x,y+2.5,p.z,-p.h);W(box(21,.5,12.4),La('#a5342a'),p.x,y+5.2,p.z,-p.h);const f=T.at(3652,21.3);this.cartello(K,f.x,y+3.9,f.z,-f.h+Math.PI,'LA COCCINELLA',9,1.3,'#c3161c','#fff');const e=T.at(3628,10.5);this.cartello(K,e.x,e.y+3.8,e.z,-e.h-Math.PI/2,'LA COCCINELLA',5,1.2,'#c3161c','#fff',3.2)}
  },
  // --- Litoranea delle Saline: vasche, cumuli di sale e mulini
  m_saline(K){const{T,g,q,rnd,R,La,mesh,strip,W,gm,cem,s0,s1}=K;
    const gob=(x,z,X,Z,r,h)=>h*Math.exp(-((x-X)**2+(z-Z)**2)/(r*r)),H=(x,z)=>-3+gob(x,z,9200,3000,1900,820)+gob(x,z,7200,4600,1500,380)+gob(x,z,-3000,-9800,1500,330)+gob(x,z,-700,-11200,900,250)+gob(x,z,3800,-12500,1300,420)+(z>1500?clamp((z-1500)/9000,0,1)*55*(1+.5*Math.sin(x/700)+.4*Math.sin(z/500+x/900)):0);
    this.lontano(K,H,(h,x,z)=>z<-420&&h<6?'#2f86ae':h<4?'#c9b99c':h<120?'#9aa066':'#8d8a72',21000);
    this.terra(K,[6.6,8,10.5,14,18,30,50,80,120,180,260,380,540],(P,d)=>Math.abs(d)<11?'#d8cdb4':d<0?'#cdbfa2':'#c8b999');
    this.manto(K,{rail:0,bordo:'#cfc4aa'});
    // muretti bassi di tufo
    for(const e of[-1,1]){strip(e*7.2,e*7.6,.5,cem,3,s0,s1);strip(e*7.2,e*7.2,-.3,cem,3,s0,s1,.8);strip(e*7.6,e*7.6,-.9,cem,3,s0,s1,1.4)}
    // vasche: il colore cambia con la concentrazione di sale
    const col=['#5fa3b5','#8fb9bd','#d99a9c','#c86f7d','#e6c2b4','#74aebb'],acqua=col.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.16,metalness:.25,side:THREE.DoubleSide,envMapIntensity:1.3})),q4=(a,b,c,d,y,m)=>{const P=[[a,c],[b,c],[a,d],[b,d]].flatMap(([s,e])=>{const p=T.at(s,e);return[p.x,p.y+y,p.z]});mesh(P,null,[0,1,2,1,3,2],m).castShadow=false};
    for(const e of[-1,1])for(let r=0;r<4;r++)for(let s=s0+10;s<s1-60;){const l=R(55,120),a=14+r*62+(r?4:0),b=a+R(46,56);q4(s,Math.min(s+l,s1),e*a,e*b,-.42,acqua[(rnd()*6)|0]);s+=l+5}
    const mare=new THREE.MeshStandardMaterial({color:'#2f86ae',roughness:.25,metalness:.2,side:THREE.DoubleSide});q4(s0,s1,-268,-560,-.38,mare);
    // cumuli di sale coperti a metà dalle tegole
    {const c=new Geo();c.add(new THREE.ConeGeometry(2.4,2.5,10),'#f7f5f0',M(0,1.1,0));c.add(new THREE.ConeGeometry(2.5,2.55,10,1,true,0,2.4),'#b9694a',M(0,1.17,0));const L=[];for(let s=-60;s<s1-80;s+=R(9,34)){const e=rnd()<.5?-1:1,n=1+rnd()*4|0;for(let i=0;i<n;i++){const p=T.at(s+i*5.4,e*11.4);L.push([p.x,p.y-.6,p.z,R(.7,1.05)])}s+=n*5}this.semina(K,c,L,k=>k.set('#fff'))}
    // mulini a sei pale
    {const mu=new Geo(),pa=new Geo();mu.add(cyl(2.1,3,8.4,14),'#efe6d3',M(0,4.2,0));mu.add(new THREE.ConeGeometry(2.6,2.6,14),'#a6452f',M(0,9.7,0));mu.add(box(1.2,2.2,.3),'#5b3a26',M(0,1.1,2.95));pa.add(cyl(.18,.18,1.5,8),'#4a3a2c',M(0,0,-.5,Math.PI/2));for(let i=0;i<6;i++){const a=i*Math.PI/3;pa.add(box(.14,5.2,.12),'#5a4432',M(-Math.sin(a)*2.6,Math.cos(a)*2.6,0,0,0,a));pa.add(box(1.05,3.4,.05),'#f3ead8',M(-Math.sin(a)*3.3+Math.cos(a)*.5,Math.cos(a)*3.3+Math.sin(a)*.5,.05,0,0,a))}
      const mm=La('#fff',{vertexColors:true,side:THREE.DoubleSide}),mg=mu.build(),pg=pa.build();this.pale=[];let i=0;for(let s=70;s<s1-100;s+=R(190,330)){const e=i++%2?1:-1,p=T.at(s,e*R(16,30)),y=T.ground(p.x,p.z),a=-p.h+(e>0?Math.PI:0);W(mg,mm,p.x,y,p.z,a);const b=W(pg,mm,p.x+Math.sin(a)*3.3,y+8.6,p.z+Math.cos(a)*3.3,a);b.rotation.order='YXZ';this.pale.push(b)}
      W(box(26,4.6,8),La('#ece2cc'),...(p=>[p.x,p.y+1.8,p.z])(T.at(this.dist+30,24)),0);}
    {const w=new Geo();w.add(cyl(.06,.09,6.5,6),'#a89a80',M(0,3.2,0));w.add(box(1.4,.1,.1),'#a89a80',M(0,6,0));const L=[];for(let s=s0;s<s1;s+=42){const p=T.at(s,8.6);L.push([p.x,p.y-.3,p.z,1,-p.h+Math.PI/2])}this.semina(K,w,L)}
  },
  // --- Piano delle Aquile: strada d'altura, faggi, rocce e neve residua
  m_aquile(K){const{T,g,q,rnd,R,La,strip,W}=K;
    const n=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9)*1.7)*.5+Math.sin(z*1.9+x*.7)*.3+Math.sin(x*3.7-z*2.9)*.13+Math.sin(x*7.1+z*6.3)*.06,H=(x,z)=>{const r=Math.hypot(x,z),k=clamp((r-700)/3800,0,1),a=Math.abs(n(x/2300+1.2,z/2300));return-25+k*(120+620*(1-a)*(1-a)*1.5)-(z>0?clamp(z/6000,0,1)*520*k:0)};
    this.lontano(K,H,(h,x,z)=>h>470?(n(x/310,z/270)>-.25?'#eef3f8':'#8f8c86'):h>330?(n(x/250,z/290)>.25?'#e6ecf2':'#8b8778'):h>120?'#5f6f45':'#7f8a56',19000);
    this.terra(K,[6.6,8.5,11,15,20,27,36,48,64,85,115,155,210,290,400,560],(P,d,s)=>{const k=n(P.x/26,P.z/24);return Math.abs(d)<9?'#8f8a74':k>.56?'#e9eef2':k>-.1?'#8a9455':'#747f48'},10,'#d5d3c2');
    this.manto(K,{gialla:1,rail:0,bordo:'#807b6c'});K.rail(6.35,K.s0,K.s1);this.paletti(K,6.4,4,undefined,undefined,undefined,[1]);
    {const p=new Geo();p.add(cyl(.05,.05,2.6,6),'#ffcc00',M(0,1.3,0));for(const y of[.9,1.7,2.4])p.add(cyl(.055,.055,.3,6),'#d3151d',M(0,y,0));const L=[];for(let s=K.s0;s<K.s1;s+=22){const o=T.at(s,-6.9);L.push([o.x,o.y-.1,o.z,1])}this.semina(K,p,L,c=>c.set('#fff'))}
    const fa=new Geo(),pi=new Geo(),ro=new Geo(),ne=new Geo(),I=(a=1)=>new THREE.IcosahedronGeometry(1,q>1?a+1:a);
    fa.add(cyl(.14,.24,3.2,6),'#9a948a',M(0,1.6,0));fa.add(I(),'#6f8a3c',M(0,4.8,0,0,0,0,2.2,2.6,2.2));fa.add(I(),'#8aa04a',M(.7,6,.4,0,1,0,1.5,1.7,1.5));
    pi.add(cyl(.12,.2,1.6,6),'#5d4a38',M(0,.8,0));for(const[y,r,h]of[[2.4,1.9,2.9],[4.2,1.45,2.6],[5.9,.95,2.3]])pi.add(new THREE.ConeGeometry(r,h,8),y>5?'#3f6340':'#2f5236',M(0,y,0));
    ro.add(new THREE.DodecahedronGeometry(1,0),'#a5a197',M(0,.3,0,.4,0,.2,1.3,.8,1));ro.add(new THREE.DodecahedronGeometry(.6,0),'#8d897f',M(1.1,.15,.5));ne.add(I(),'#f4f7fb',M(0,0,0,0,0,0,2.6,.16,1.7));
    const A=[],B=[],C=[],N=[],m=[260,620,1200][q];for(let i=0;i<m;i++){const s=R(K.s0+20,K.s1-20),e=rnd()<.6?-1:1,d=e*(10.5+Math.pow(rnd(),1.7)*230),p=T.at(s,d),k=n(p.x/90,p.z/70),y=T.ground(p.x,p.z,{s,d})-.1,o=[p.x,y,p.z,R(.75,1.35)];(k>.05?A:k>-.35?B:C).push(o);if(rnd()<.2)N.push([p.x+3,y+.08,p.z+2,R(.7,1.8)])}
    this.semina(K,fa,A);this.semina(K,pi,B);this.semina(K,ro,C.concat(A.filter((_,i)=>i%5===0).map(o=>[o[0]+4,o[1],o[2]+3,o[3]*.8])));this.semina(K,ne,N,c=>c.set('#fff'));
    // rifugio in pietra all'arrivo
    {const p=T.at(this.dist+16,-21),y=T.ground(p.x,p.z);W(box(13,6.6,8.5),La('#9d968a'),p.x,y+2.4,p.z,-p.h);for(const e of[-1,1]){const r=new THREE.Mesh(box(14.4,.35,6),La('#6b3b2c'));r.position.set(p.x-Math.sin(p.h)*e*2.3,y+7.1,p.z+Math.cos(p.h)*e*2.3);r.rotation.set(0,-p.h,0);r.rotateX(e*.62);r.castShadow=true;g.add(r)}const f=T.at(this.dist+16,-16.6);this.cartello(K,f.x,y+4.4,f.z,-f.h,'RIFUGIO 1480 m',6.4,1,'#3c2a1e','#f3e6c8')}
  },
  // --- Aviosuperficie: pista di volo in cemento in mezzo al grano
  m_volo(K){const{T,g,q,rnd,R,tex,noise,La,strip,W,bi,gm,s0,s1}=K;
    const H=(x,z)=>{const r=Math.hypot(x,z),k=clamp((r-600)/5000,0,1);return-8+k*(90+110*Math.sin(x/1500+1)+90*Math.sin(z/1250)+45*Math.sin((x+z)/620))+260*k*Math.exp(-((x-7000)**2+(z+5200)**2)/9e6)};
    this.lontano(K,H,(h,x,z)=>{const k=Math.sin(Math.floor(x/420)*12.9+Math.floor(z/380)*78.2)*43758.5,f=k-Math.floor(k);return h>210?'#8f8f5c':f<.45?'#cdb063':f<.7?'#b99a55':f<.88?'#8c8f4f':'#9b7d55'},16000);
    this.terra(K,[15,17,20,26,36,50,70,95,130,180,250,350,480,620],(P,d)=>{const a=Math.abs(d);return a<24?'#a8a262':Math.sin(P.x/120)*Math.sin(P.z/95+.6)>.2?'#b0964e':'#d1b35f'},14,'#e0d6b0');
    const ce=tex(512,512,(x,w,h)=>{x.fillStyle='#b4b0a5';x.fillRect(0,0,w,h);noise(x,w,h,16000,['#8d897e','#cac6bb','#9d998e','#77746b'],4);x.fillStyle='rgba(60,58,52,.75)';for(const a of[0,w/2]){x.fillRect(a,0,4,h);x.fillRect(0,a,w,4)}x.strokeStyle='rgba(50,48,44,.45)';for(let i=0;i<6;i++){x.lineWidth=1.6;x.beginPath();let a=R(0,w),b=R(0,h);x.moveTo(a,b);for(let k=0;k<9;k++)x.lineTo(a+=R(-34,34),b+=R(-6,34));x.stroke()}x.fillStyle='rgba(35,34,32,.14)';x.fillRect(w*.3,0,w*.12,h);x.fillRect(w*.58,0,w*.12,h)}),cm=new THREE.MeshStandardMaterial({map:ce,roughness:.95,side:THREE.DoubleSide});
    strip(-15.6,15.6,-.05,La('#a39a78',{side:THREE.DoubleSide}),8);for(let i=-3;i<3;i++)strip(i*5,i*5+5,0,cm,5);
    for(const d of[-.17,.07])strip(d,d+.1,.012,bi,4);for(const d of[-5.05,4.9])strip(d,d+.15,.012,bi,4);for(const d of[-14.6,14.1])strip(d,d+.5,.012,bi,4);
    for(let i=0;i<4;i++)for(const e of[-1,1])strip(e*(7+i*1.8),e*(8+i*1.8),.012,bi,4,-115,-88);
    // barriere mobili bianche e rosse ai lati delle due corsie
    {const j=new Geo();j.add(box(1.9,.55,.34),'#fff',M(0,.28,0));const L=[],m=[];for(let s=-30;s<Math.min(s1-40,this.dist+320);s+=2.1)for(const e of[-1,1]){const p=T.at(s,e*6.35);L.push([p.x,p.y,p.z,1,-p.h,((s/2.1)|0)%2])}this.semina(K,j,L,(c,o)=>c.set(o[5]?'#d3151d':'#f1f1ee'))}
    // hangar, torretta, manica a vento, aerei fermi
    const hang=(s,d,t)=>{const p=T.at(s,d),y=T.ground(p.x,p.z)-.1,m=new THREE.Mesh(new THREE.CylinderGeometry(11,11,30,20,1,false,0,Math.PI),La('#9aa4a8',{side:THREE.DoubleSide}));m.rotation.order='YXZ';m.rotation.set(0,-p.h,Math.PI/2);m.position.set(p.x,y,p.z);m.castShadow=true;g.add(m);W(box(24,.2,16),La('#b4b0a5'),p.x,y+.12,p.z,-p.h);if(t){const f=T.at(s,d-Math.sign(d)*11.5);this.cartello(K,f.x,y+4,f.z,-f.h+(d>0?Math.PI:0),t,12,1.9,'#d3151d','#fff')}};
    hang(60,48,'CONTRADA GRANO');hang(104,48);hang(this.dist-20,-52,'MALEOSSA ZP');
    {const p=T.at(140,40),y=T.ground(p.x,p.z);W(box(5,9,5),La('#ddd6c6'),p.x,y+4.5,p.z,-p.h);W(box(6.4,2.4,6.4),La('#3f5661'),p.x,y+10,p.z,-p.h);W(box(7,.4,7),La('#c3161c'),p.x,y+11.4,p.z,-p.h)}
    {const w=this.met.w,p=T.at(28,21),y=T.ground(p.x,p.z);W(cyl(.07,.1,6,8),gm,p.x,y+3,p.z);const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.48,2.8,10,3,true),La('#ff6a13',{side:THREE.DoubleSide}));c.rotation.order='YXZ';const a=-p.h+(w>0?Math.PI:0);c.rotation.set(0,a,-Math.PI/2+clamp(1-Math.abs(w)/6,0,1)*-.9);c.position.set(p.x+Math.cos(a)*1.4,y+5.8-clamp(1-Math.abs(w)/6,0,1)*.9,p.z-Math.sin(a)*1.4);g.add(c)}
    const ae=(s,d,r,c)=>{const G=new Geo();G.add(cyl(.55,.75,3.4,10),c,M(.6,1.35,0,0,0,Math.PI/2));G.add(cyl(.16,.5,3.4,10),c,M(-2.7,1.45,0,0,0,Math.PI/2));G.add(box(1.5,.14,10),'#f4f4f0',M(.5,2.15,0));G.add(box(.9,.1,3.2),'#f4f4f0',M(-4.1,1.6,0));G.add(box(1,1.3,.1),c,M(-4.2,2.2,0));G.add(box(1.4,.6,1.1),'#2a3a44',M(.3,1.95,0));G.add(box(.06,1.9,.16),'#222',M(2.4,1.35,0));for(const[x,z]of[[1.7,0],[-.1,.95],[-.1,-.95]])G.add(cyl(.28,.28,.16,10),'#1a1a1a',M(x,.28,z,Math.PI/2));const p=T.at(s,d),m=new THREE.Mesh(G.build(),La('#fff',{vertexColors:true}));m.position.set(p.x,T.ground(p.x,p.z),p.z);m.rotation.y=r;m.castShadow=true;g.add(m)};ae(82,27,2.2,'#c3161c');ae(98,29,2.5,'#1f5fbf');ae(this.dist-55,-32,-.7,'#e0a800');
    {const b=new Geo();b.add(cyl(.8,.8,1.3,14),'#d9b75c',M(0,.8,0,Math.PI/2));b.add(cyl(.5,.5,1.32,12),'#c49f47',M(0,.8,0,Math.PI/2));const L=[];for(let i=0;i<(q?240:110);i++){const s=R(s0,s1),d=(rnd()<.5?-1:1)*R(34,330),p=T.at(s,d);L.push([p.x,T.ground(p.x,p.z,{s,d})-.1,p.z,R(.9,1.1)])}this.semina(K,b,L)}
    {const e=new Geo(),I=()=>new THREE.IcosahedronGeometry(1,1);e.add(cyl(.16,.28,4,6),'#8a7a66',M(0,2,0));e.add(I(),'#5f7a4a',M(0,6,0,0,0,0,2.2,3.2,2.2));e.add(I(),'#728c58',M(.8,8,.3,0,1,0,1.5,2.1,1.5));const L=[];for(let s=s0+30;s<s1-30;s+=R(10,22)){const d=R(66,74)*(Math.sin(s/260)>0?-1:1),p=T.at(s,d);L.push([p.x,T.ground(p.x,p.z)-.1,p.z,R(.8,1.3)])}this.semina(K,e,L)}
  }
});
