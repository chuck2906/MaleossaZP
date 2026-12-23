// SH 300, TMAX 500 e TMAX 560 in 3D. Misure in metri: x dal perno posteriore in avanti, y da terra.
// SH e TMAX 560 ricalcati da foto laterali (Motorionline), il TMAX del 2001 ridisegnato a memoria sulle stesse proporzioni.
// Corpi: [x, sopra, sotto, mezza larghezza]. Scudi: [y, x al centro, x al bordo, mezza larghezza].
// pil: spostamento del pilota (anca x e y), manopola [x,y,z], piede [x,y,z]
const MAXI={
 sh300:{wb:1.438,R:[.28,.294],w:[.052,.064],rr:.203,raz:6,fx:0,sc:'#8d9196',nome:'SH',marca:'HONDA',
  pil:{h:[.40,.9],g:[.94,1.045,.3],f:[.86,.36,.15]},
  sh:[[.15,1.14,1.02,.1],[.2,1.165,1.02,.135],[.3,1.18,1.03,.17],[.4,1.2,1.035,.19],[.5,1.235,1.045,.2],[.6,1.3,1.055,.206],[.68,1.365,1.06,.21],[.74,1.385,1.065,.2],[.8,1.335,1.06,.18],[.88,1.25,1.06,.14],[.95,1.15,1.07,.085]],
  corpi:[ // vernice
   [[-.2,.865,.835,.04],[-.1,.855,.745,.085],[.05,.825,.7,.115],[.2,.8,.64,.138],[.35,.78,.57,.152],[.5,.745,.46,.158],[.6,.695,.38,.158],[.7,.63,.33,.15],[.79,.55,.31,.13]],
   [[.44,.36,.25,.1],[.6,.33,.17,.15],[.8,.305,.14,.17],[1,.3,.14,.165],[1.13,.27,.155,.12]]],
  scuri:[[[.6,.69,.3,.1],[.7,.64,.3,.1],[.8,.56,.3,.09],[.84,.45,.3,.07]],[[-.02,.72,.6,.06],[.12,.66,.5,.09],[.3,.6,.42,.1],[.5,.5,.3,.11]]],
  sella:[[-.02,.9,.86,.06],[.08,.905,.83,.115],[.22,.88,.8,.138],[.34,.835,.78,.146],[.48,.79,.735,.146],[.6,.76,.7,.132],[.7,.71,.62,.11],[.79,.62,.52,.075]],
  stop:[[-.215,.862,.838,.035],[-.17,.862,.8,.08],[-.09,.855,.742,.1],[-.04,.83,.725,.1]],
  man:[[.97,1.06,1,.09],[1.03,1.12,.96,.13],[1.1,1.13,.955,.12],[1.16,1.1,.97,.095],[1.2,1.05,.995,.05]],
  scr:null,par:[.32,46,128,.068],mari:[[.46,.2,.05,.022],[.34,.18,.11,.024],[.24,.24,.155,.034],[.16,.3,.17,.056],[.02,.37,.178,.062],[-.12,.435,.18,.054],[-.145,.45,.18,.03]],
  forc:[1.27,.66,.078,.019,'#3a3d42'],disc:1},
 tmax500:{wb:1.575,R:[.262,.283],w:[.058,.075],rr:.178,raz:5,fx:0,sc:'#c4c8cc',nome:'TMAX',marca:'YAMAHA',
  pil:{h:[.45,.92],g:[1.02,1.07,.33],f:[.98,.42,.2]},
  sh:[[.2,1.24,1.12,.1],[.3,1.29,1.14,.18],[.42,1.33,1.16,.215],[.54,1.42,1.18,.235],[.64,1.52,1.2,.245],[.72,1.585,1.21,.248],[.8,1.585,1.2,.245],[.88,1.53,1.17,.235],[.95,1.46,1.14,.215],[1.01,1.37,1.13,.18],[1.06,1.27,1.14,.12]],
  corpi:[[[-.24,.9,.86,.05],[-.14,.92,.78,.1],[.02,.915,.71,.135],[.18,.885,.64,.16],[.34,.82,.56,.175],[.5,.76,.48,.185],[.64,.73,.42,.188],[.78,.7,.4,.18],[.92,.67,.41,.165],[1.04,.68,.42,.16],[1.16,.76,.44,.17]],
   [[.52,.42,.3,.12],[.7,.42,.23,.21],[.9,.41,.2,.235],[1.1,.41,.19,.225],[1.26,.4,.2,.14]]],
  scuri:[[[.05,.66,.52,.09],[.25,.58,.4,.12],[.45,.5,.3,.14],[.6,.45,.24,.15]]],
  sella:[[-.02,.935,.9,.06],[.08,.945,.88,.12],[.24,.925,.84,.15],[.34,.88,.8,.158],[.42,.825,.765,.165],[.56,.8,.74,.168],[.7,.79,.72,.155],[.82,.76,.69,.13],[.92,.71,.66,.09]],
  stop:[[-.255,.9,.86,.045],[-.21,.905,.815,.09],[-.14,.905,.785,.115]],
  man:null,scr:[1.4,1.02,1.16,1.27,.18,.13],par:[.3,38,125,.075],mari:[[.52,.24,.05,.024],[.42,.24,.13,.026],[.32,.28,.18,.045],[.2,.335,.2,.064],[.04,.4,.21,.068],[-.13,.465,.215,.064],[-.17,.48,.215,.034]],
  forc:[1.41,.66,.09,.022,'#b9bdc1'],disc:1},
 tmax560:{wb:1.575,R:[.274,.286],w:[.058,.08],rr:.19,raz:7,fx:0,sc:'#2b2d30',nome:'TMAX',marca:'YAMAHA',
  pil:{h:[.47,.93],g:[1.02,1.06,.34],f:[.93,.494,.198]},
  sh:[[.21,1.25,1.14,.1],[.3,1.285,1.15,.17],[.42,1.31,1.17,.205],[.52,1.36,1.19,.22],[.61,1.45,1.2,.225],[.69,1.555,1.21,.228],[.75,1.605,1.2,.23],[.8,1.615,1.18,.232],[.88,1.57,1.15,.228],[.95,1.5,1.12,.215],[1,1.43,1.11,.195],[1.05,1.33,1.12,.155],[1.085,1.23,1.14,.09]],
  corpi:[[[-.19,.93,.905,.03],[-.1,.945,.84,.07],[.04,.945,.775,.105],[.18,.935,.7,.128],[.3,.89,.655,.146],[.42,.81,.6,.158],[.54,.76,.55,.166],[.66,.745,.46,.165],[.78,.715,.42,.155],[.9,.68,.41,.145],[1,.68,.41,.145],[1.12,.76,.42,.155],[1.2,.82,.44,.165]],
   [[.54,.4,.3,.14],[.7,.41,.27,.225],[.88,.405,.235,.24],[1.06,.4,.21,.225],[1.24,.36,.205,.16],[1.3,.32,.22,.1]]],
  scuri:[[[.2,.62,.5,.08],[.34,.6,.38,.12],[.5,.55,.3,.14],[.62,.46,.26,.13]]],
  sella:[[.03,.962,.935,.05],[.12,.968,.92,.105],[.26,.945,.87,.135],[.35,.895,.83,.15],[.41,.838,.79,.158],[.52,.818,.755,.164],[.66,.822,.75,.155],[.76,.808,.73,.13],[.86,.76,.69,.105],[.95,.7,.665,.065]],
  stop:[[-.195,.925,.905,.04],[-.15,.918,.86,.078],[-.1,.905,.832,.085],[-.07,.89,.835,.08]],
  man:null,scr:[1.4,1.03,1.17,1.29,.17,.12],par:[.3,46,118,.07],mari:[[.5,.33,.08,.024],[.38,.38,.14,.026],[.27,.45,.175,.042],[.17,.55,.19,.062],[.03,.67,.2,.066],[-.07,.755,.205,.05],[-.09,.77,.205,.03]],
  forc:[1.4,.66,.088,.026,'#c9962c'],disc:2}};
const LATO=[-.3,1.75,0,1.12]; // porzione di fiancata coperta dalla texture: x0, x1, y0, y1
// Livrea dei maxi: fiancate disegnate in metri sulla vista laterale, muso in piano
function atlasMaxi(look,size){
  const cv=document.createElement('canvas');cv.width=cv.height=size;const x=cv.getContext('2d'),[c1,c2,c3]=look.c,K=size/1024,mo=look.f,O=MAXI[mo],sh=mo==='sh300',m5=mo==='tmax560',ner='#1c1e21';x.scale(K,K);
  const reg=(k,fn)=>{const r=AT[k];x.save();x.beginPath();x.rect(r[0]*1024,r[1]*1024,r[2]*1024,r[3]*1024);x.clip();x.translate(r[0]*1024,r[1]*1024);fn(r[2]*1024,r[3]*1024);x.restore()};
  const plate=lum(c1)>.7&&lum(c2)>.7?'#ffd400':'#ffffff';
  const lato=(k,mir)=>reg(k,(W,H)=>{const m=(a,b)=>{const u=(a-LATO[0])/(LATO[1]-LATO[0]);return[W*(mir?1-u:u),H*(1-(b-LATO[2])/(LATO[3]-LATO[2]))]};
    const pol=(P,c,lw)=>{x.beginPath();P.forEach((p,i)=>{const q=m(...p);i?x.lineTo(...q):x.moveTo(...q)});if(lw){x.strokeStyle=c;x.lineWidth=lw;x.stroke()}else{x.closePath();x.fillStyle=c;x.fill()}};
    const tx=(t,a,b,h,c,o)=>pathText(x,t,...m(a,b),h,c,o),num=(a,b,w)=>{const q=m(a,b);x.fillStyle=plate;x.beginPath();x.ellipse(q[0],q[1],w,w*.82,0,0,7);x.fill();pathText(x,String(look.num),q[0],q[1]+2,w*1.25,'#111',{max:w*1.7})};
    if(sh){x.fillStyle=c1;x.fillRect(0,0,W,H);pol([[.4,0],[1.3,0],[1.3,.31],[.8,.31],[.62,.34],[.44,.37]],c3);
      pol([[-.02,.82],[.3,.79],[.5,.745],[.62,.67],[.7,.57],[.7,.52],[.72,.6],[.64,.7],[.5,.775],[.3,.81]],c2);pol([[-.05,.775],[.2,.7],[.4,.6],[.52,.5]],'rgba(0,0,0,.4)',2);
      num(.27,.705,27);tx('SH',.48,.655,34,'#d3151d',{st:'#fff',max:60});tx('300i',.57,.585,17,inkOn(c1),{max:40});tx('MALOSSI',.85,.22,20,inkOn(c3),{sx:1.3,max:110})}
    else if(m5){x.fillStyle=c3;x.fillRect(0,0,W,H);
      pol([[-.3,1.1],[.5,1.1],[.5,.755],[.4,.735],[.25,.65],[.18,.71],[-.08,.83],[-.3,.95]],c1);pol([[-.1,.9],[.12,.835],[.18,.72],[.05,.74],[-.09,.83]],ner);
      pol([[.24,.645],[.5,.735],[.62,.73],[.9,.655],[1.2,.7],[1.2,.6],[1.05,.51],[.8,.53],[.6,.52]],c2);pol([[.24,.645],[.5,.735],[.62,.73],[.9,.655],[1.2,.7]],'rgba(0,0,0,.55)',2.4);
      pol([[.65,.4],[.95,.355],[1.3,.215],[1.05,.225],[.8,.32]],c1);pol([[.5,.25],[1.3,.2],[1.05,.225],[.8,.32],[.65,.4],[.5,.4]],ner);
      num(.44,.668,25);tx('TMAX',.13,.87,25,inkOn(c1),{sx:1.2,max:70});tx('560',.92,.585,30,inkOn(c2),{max:60});tx('MALOSSI',.98,.29,17,inkOn(c1),{sx:1.2,max:84})}
    else{x.fillStyle=c1;x.fillRect(0,0,W,H);pol([[.3,0],[1.4,0],[1.4,.41],[.9,.42],[.6,.45],[.3,.58]],c3);
      pol([[-.3,.83],[.1,.745],[.45,.62],[.8,.56],[1.2,.58],[1.2,.5],[.8,.49],[.45,.545],[.1,.68],[-.3,.79]],c2);pol([[-.1,.88],[.3,.8],[.55,.74]],'rgba(0,0,0,.35)',2);
      pol([[.62,.4],[1.05,.38],[1.28,.24],[1.0,.24],[.72,.3]],c1);
      num(.33,.735,27);tx('TMAX',.64,.63,42,inkOn(c1),{sx:1.25,max:120});tx('500',.9,.61,22,'#d3151d',{st:'#fff',max:50});tx('MALOSSI',.97,.315,17,inkOn(c1),{sx:1.2,max:84})}});
  lato('br',false);lato('bl',true);
  reg('sh',(W,H)=>{const T=O.sh,y0=T[0][0],y1=T.at(-1)[0],m=(z,y)=>[W*(.5-Math.asin(clamp(z/tab(T,y,3),-1,1))/Math.PI),(y1-y)/(y1-y0)*H];
    const cur=(P,c,mir,lw)=>{for(const s of mir?[1,-1]:[1]){x.beginPath();P.forEach((p,i)=>{const q=m(p[0]*s,p[1]);i?x.lineTo(...q):x.moveTo(...q)});if(lw){x.lineWidth=lw;x.strokeStyle=c;x.lineJoin='round';x.stroke()}else{x.closePath();x.fillStyle=c;x.fill()}}};
    const tav=(y,w,h)=>{const q=m(0,y);x.fillStyle=plate;x.beginPath();x.ellipse(q[0],q[1],w,h,0,0,7);x.fill();pathText(x,String(look.num),q[0],q[1]+2,h*1.35,'#111',{max:w*1.6})};
    x.fillStyle=c1;x.fillRect(0,0,W,H);
    if(sh){cur([[0,.71],[.05,.735],[.12,.79],[.15,.86],[.135,.87],[.09,.82],[.03,.765],[0,.755]],'#dfe5e8',1);cur([[.045,.745],[.1,.8],[.125,.85],[.1,.83],[.05,.775]],'#ffffff',1);cur([[.12,.72],[.17,.76],[.165,.8],[.13,.77]],'#ff8a1f',1);
      cur([[0,.7],[.06,.725],[.16,.75],[.2,.72]],c2,1,7);cur([[-.09,.42],[.09,.42],[.075,.2],[-.075,.2]],ner);x.strokeStyle='#44484d';x.lineWidth=3;for(let i=0;i<8;i++){const a=m(-.075,.235+i*.024),b=m(.075,.235+i*.024);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()}
      tav(.565,42,40);pathText(x,'HONDA',...m(0,.665),24,'#d3151d',{sx:1.2});}
    else if(m5){cur([[-.3,.7],[-.13,.66],[0,.7],[.13,.66],[.3,.7],[.3,.1],[-.3,.1]],c3);cur([[0,.75],[.05,.735],[.1,.69],[.08,.62],[0,.6],[-.08,.62],[-.1,.69],[-.05,.735]],'#0b0c0e');
      cur([[.035,.765],[.09,.74],[.16,.79],[.2,.86],[.205,.905],[.13,.885],[.06,.835]],'#0d1013',1);cur([[.05,.775],[.09,.755],[.15,.8],[.182,.86],[.13,.845],[.08,.81]],'#9db7c6',1);cur([[.06,.778],[.1,.785],[.15,.825],[.1,.812]],'#f4fbff',1);cur([[.17,.905],[.12,.89],[.06,.84]],'#ffffff',1,5);
      cur([[0,.86],[.05,.9],[.14,.98]],c2,1,5);cur([[-.1,.46],[.1,.46],[.075,.24],[-.075,.24]],'#0b0c0e');tav(.945,38,27);pathText(x,'YAMAHA',...m(0,.54),24,inkOn(c3),{sx:1.3})}
    else{cur([[-.3,.62],[0,.58],[.3,.62],[.3,.1],[-.3,.1]],c3);cur([[.02,.72],[.07,.7],[.15,.715],[.205,.76],[.2,.82],[.14,.84],[.06,.81],[.02,.77]],'#15171a',1);for(const s of[1,-1])for(const[z,y,r]of[[.075,.765,20],[.145,.778,19]]){const q=m(z*s,y);x.fillStyle='#cfd8dd';x.beginPath();x.arc(q[0],q[1],r,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(q[0],q[1],r*.55,0,7);x.fill()}
      cur([[.21,.75],[.232,.77],[.228,.82],[.21,.81]],'#ff8a1f',1);cur([[-.09,.5],[.09,.5],[.07,.26],[-.07,.26]],'#0b0c0e');cur([[0,.66],[.1,.665],[.24,.7]],c2,1,7);tav(.925,42,30);pathText(x,'YAMAHA',...m(0,.62),24,inkOn(c1),{sx:1.3})}
    for(const u of[.09,.91])pathText(x,'MALOSSI',W*u,H*.72,18,inkOn(sh?c1:c3),{max:80})});
  reg('hb',(W,H)=>{x.fillStyle=c1;x.fillRect(0,0,W,H)});reg('ff',(W,H)=>{x.fillStyle=c1;x.fillRect(0,0,W,H);for(const v of[.2,.8])pathText(x,O.marca,W*.5,H*v,26,inkOn(c1),{sx:1.2})});reg('fl',(W,H)=>{x.fillStyle=c3;x.fillRect(0,0,W,H)});
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

// ===================== Versione rifinita, a pannelli =====================
// Ogni pannello è una pezza di superficie con bordo smussato,
// spessore e fuga vera: sotto la fuga c'è una flangia scura, così non si vede mai attraverso.
// misure della versione rifinita: coda (becco, fine becco, coperchio), linee del muso YL/YH/YS, cima dello scudo, bocche, spostamenti dei gruppi, scarico
MAXI.tmax560.f={cx:[-.188,-.064,.055],se:[.032,.385,.948],YL:[[0,.752],[.1,.752],[.256,.742],[.488,.79],[.7,.862],[1,.9]],YH:[[0,.786],[.1,.794],[.17,.832],[.37,.886],[.7,.914],[1,.93]],YS:[[0,.69],[.32,.668],[.7,.682],[1,.705]],y1:1.07,ba:.66,bo:[.2,.24,.492,.598],ny:.9675,
  drl:1,fi:'v2',su:'v3',sotto:'v3',ma:[0,0],pl:[0,0],lu:[0,0,1],tg:[0,0],sc:'#2f3236',cop:'#5d6267',pz:'#b98a22',st:[.2,.73,.105],col:['#8f8a84','#33363a'],
  TB:[[.6,.33,.05,.021],[.5,.325,.115,.022],[.41,.35,.15,.024],[.325,.41,.166,.028],[.28,.455,.177,.036]],SI:[[.292,.442,.174,.034],[.272,.462,.178,.05],[.245,.487,.182,.062],[.2,.527,.188,.066],[.11,.607,.197,.067],[.03,.677,.203,.066],[-.03,.727,.205,.062],[-.06,.751,.205,.052]]};
MAXI.tmax500.f={cx:[-.238,-.137,-.012],se:[-.012,.41,.912],YL:[[0,.69],[.08,.69],[.2,.692],[.45,.7],[.7,.752],[1,.79]],YH:[[0,.735],[.08,.745],[.2,.805],[.4,.842],[.7,.838],[1,.84]],YS:[[0,.605],[.32,.592],[.7,.602],[1,.62]],y1:1.045,ba:.63,bo:[.206,.235,.44,.525],ny:.93,
  fi:'v1',su:'v1',sotto:'v1',ma:[-.03,-.02],pl:[-.012,-.022],lu:[-.056,-.014,1.15],tg:[-.075,-.03],sc:'#a3a7ab',cop:'#8d9195',pz:'#c0a040',st:[.16,.37,.145],col:['#9a958e','#b4b8bc'],
  TB:[[.6,.3,.05,.021],[.51,.262,.1,.022],[.43,.255,.14,.024],[.365,.268,.168,.028],[.325,.281,.178,.036]],SI:[[.335,.278,.176,.034],[.312,.286,.184,.05],[.28,.298,.192,.062],[.21,.328,.204,.067],[.09,.38,.211,.068],[-.03,.428,.215,.067],[-.115,.462,.216,.061],[-.15,.476,.216,.051]]};
function sposta(B,A,dx=0,dy=0,sz=1){for(const k in B){const b=B[k],a=A[k];for(let i=0;i<b.p.length;i+=3){a.p.push(b.p[i]+dx,b.p[i+1]+dy,b.p[i+2]*sz);a.n.push(b.n[i],b.n[i+1],b.n[i+2])}for(const v of b.u)a.u.push(v);for(const v of b.c)a.c.push(v)}}
MAXI.tmax560.sh=[[.21,1.26,1.13,.15],[.3,1.29,1.145,.19],[.42,1.315,1.165,.212],...MAXI.tmax560.sh.slice(3)];
const mix=(a,b,t)=>a+(b-a)*t,liscia=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const U3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),uni:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mad:(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]};
function griglia(R){ // R[j][i] punti -> geometria con normali morbide pesate sull'area
  const nj=R.length,ni=R[0].length,pos=[],uv=[],ix=[];R.forEach((r,j)=>r.forEach((p,i)=>{pos.push(p[0],p[1],p[2]);p[3]===undefined?uv.push(i/(ni-1),j/(nj-1)):uv.push(p[3],p[4])}));
  for(let j=0;j<nj-1;j++)for(let i=0;i<ni-1;i++){const a=j*ni+i,b=a+1,c=a+ni,d=c+1;ix.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function lineare(T,x){let i=0;while(i<T.length-2&&x>T[i+1][0])i++;return mix(T[i][1],T[i+1][1],clamp((x-T[i][0])/(T[i+1][0]-T[i][0]),0,1))}
// tubo a raggio variabile, con meno anelli di tube
function tubo(pts,seg=8){const T=pts.map((p,i)=>[i,...p]),L=pts.length-1,V=(i,k)=>tab(T,i,k);return surf(seg,L*2+(L<3?1:0),(u,v)=>{const i=v*L,e=.02,d=new THREE.Vector3(V(i+e,1)-V(i-e,1),V(i+e,2)-V(i-e,2),V(i+e,3)-V(i-e,3)).normalize(),h=Math.abs(d.z)>.92?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1),a=h.cross(d).normalize(),b=d.clone().cross(a),r=V(i,4),q=u*Math.PI*2;return[0,1,2].map(k=>V(i,k+1)+(a.getComponent(k)*Math.cos(q)+b.getComponent(k)*Math.sin(q))*r)})}
// P(s,t): superficie base. o: nu,nv suddivisioni; ht/hs nervature [[param,rilievo]]; g mezza fuga, b smusso, sp spessore,
// fondo: profondità se è un incavo; c: punto interno per orientare le normali; giu: abbassa tutto il pannello
function pan(P,o={}){
  const nu=o.nu||16,nv=o.nv||10,sp=o.sp??.006,g=o.g??.00175,b=o.b??.0026,giu=o.giu||0,rif=o.c||(p=>[p[0],p[1]-.05,0]);
  const N0=(s,t)=>{s=clamp(s,.012,.988);t=clamp(t,.012,.988);const e=.006;return U3.uni(U3.cr(U3.sub(P(s+e,t),P(s-e,t)),U3.sub(P(s,t+e),P(s,t-e))))};
  const m=P(.5,.5),sg=Math.sign(U3.dot(N0(.5,.5),U3.sub(m,rif(m))))||1,sfu=o.sfuma??.12;
  const ril=(s,t)=>{let h=-giu;if(o.ht)h+=lineare(o.ht,t)*liscia(0,sfu,s)*liscia(0,sfu,1-s);if(o.hs)h+=lineare(o.hs,s)*liscia(0,sfu,t)*liscia(0,sfu,1-t);return h};
  const n=(s,t)=>{const v=N0(s,t);return[v[0]*sg,v[1]*sg,v[2]*sg]};
  const Q=(s,t,d=0)=>U3.mad(P(s,t),n(s,t),ril(s,t)+d);
  const L=(f)=>{let l=0,p=f(0);for(let i=1;i<=8;i++){const q=f(i/8);l+=U3.len(U3.sub(q,p));p=q}return Math.max(l,.004)};
  const Ls=t=>L(x=>P(x,t)),Lt=s=>L(x=>P(s,x));
  const bordo=o.fondo?[[g,.0015],[g+.0006,.3*o.fondo],[g+.002,o.fondo]]:[[g,sp],[g,b*.8],[g+b,0]];
  const camp=(k,brk,len)=>{const r=bordo.map(([m,d])=>[0,m,d]),lim=(g+b+.004)/len,cen=[];for(let i=1;i<k;i++){const f=i/k;if(f>lim&&f<1-lim&&!(brk||[]).some(q=>Math.abs(q[0]-f)<.014))cen.push([f,0,o.fondo||0])}
    for(const q of brk||[])if(q[0]>lim&&q[0]<1-lim)cen.push([q[0],-.0011,o.fondo||0],[q[0],.0011,o.fondo||0]);cen.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return[...r,...cen,...bordo.map(([m,d])=>[1,-m,d]).reverse()]};
  const ms=camp(nu,o.hs,Ls(.5)),mt=camp(nv,o.ht,Lt(.5)),cs=mt.map(a=>Ls(a[0])),ct=ms.map(a=>Lt(a[0]));
  const at=(i,j)=>{const s=ms[i][0]+clamp(ms[i][1]/cs[j],-.3,.3),t=mt[j][0]+clamp(mt[j][1]/ct[i],-.3,.3);const q=Q(s,t,-(o.fondo?Math.min(ms[i][2],mt[j][2]):Math.max(ms[i][2],mt[j][2])));if(o.reg){const w=P(clamp(s,0,1),clamp(t,0,1)),a=AT[o.reg];q[3]=a[0]+a[2]*w[3];q[4]=1-(a[1]+a[3]*w[4])}return q};
  const R=mt.map((_,j)=>ms.map((_,i)=>at(i,j)));
  // flangia sotto la fuga
  const fl=[];if(!o.fondo&&!o.nofl){const w=.0045,k=Math.max(4,Math.round(Math.max(nu,nv)*.5)),d=-sp*.96;
    for(const e of[0,1]){const q=e?-1:1;fl.push(griglia([-w,g+.002].map(m=>Array.from({length:k+1},(_,i)=>{const s=i/k,l=Lt(s);return Q(s,e+q*m/l,d)}))));fl.push(griglia([-w,g+.002].map(m=>Array.from({length:k+1},(_,i)=>{const t=i/k,l=Ls(t);return Q(e+q*m/l,t,d)}))))}}
  return{g:griglia(R),fl,Q,n,Ls,Lt}}
function uvCassa(g,k){ // coordinate in metri per la grana dei materiali
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i+=3){const a=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),b=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),c=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2));for(let j=i;j<i+3;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);u.setXY(j,(a>b&&a>c?z:x)*k,(b>=a&&b>c?z:y)*k)}}return g}
const _qa=new THREE.Quaternion(),_su=new THREE.Vector3(0,1,0);
const verso=(p,d)=>new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromUnitVectors(_su,new THREE.Vector3(...d).normalize()),new THREE.Vector3(1,1,1));
const tornio=(pr,s=20)=>new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(...p)),s);
const netta=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g}; // spigoli vivi
const piatto=(o,a,b,w,h,x={})=>pan((s,t)=>U3.mad(U3.mad(o,a,(s-.5)*w),b,(t-.5)*h),{nu:2,nv:2,g:0,b:.0015,sp:.004,nofl:1,...x});
const AD={num:[0,0,.25,.25],tmax:[.25,0,.5,.125],cc:[.75,0,.25,.125],mal:[.25,.125,.5,.125],yam:[.25,.25,.5,.125],yaf:[.25,.375,.5,.125],mas:[.25,.5,.5,.125],cru:[0,.25,.25,.125],tar:[0,.375,.25,.25],nuf:[.75,.125,.25,.25]};
// scritta appoggiata su un pannello, w e h in metri; su/sv: verso di lettura
function scritta(G,Q,s,t,w,h,reg,su,sv,lo){const ls=w/Q.Ls(t),lt=h/Q.Lt(s),r=AD[reg];G.add(surf(lo?6:14,lo?3:6,(u,v)=>{const p=Q.Q(s+(u-.5)*ls,t+(v-.5)*lt,.0009);p[3]=su>0?u:1-u;p[4]=sv>0?v:1-v;return p},r))}
let GF;
function matF(){if(GF)return GF;const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
  let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const punti=(x,n,k,r0,r1,a)=>{x.fillStyle='#808080';x.fillRect(0,0,n,n);for(let i=0;i<k;i++){const px=R()*n,py=R()*n,r=r0+R()*(r1-r0),c=R()<.5?0:255;for(const dx of[-n,0,n])for(const dy of[-n,0,n]){x.fillStyle=`rgba(${c},${c},${c},${a})`;x.beginPath();x.arc(px+dx,py+dy,r,0,7);x.fill()}}};
  const grana=cv(128,(x,n)=>punti(x,n,1500,.7,1.8,.3)),pelle=cv(128,(x,n)=>{x.fillStyle='#b8b8b8';x.fillRect(0,0,n,n);x.lineWidth=1.3;x.strokeStyle='rgba(30,30,30,.65)';for(let i=0;i<230;i++){const a=R()*n,b=R()*n,r=2.5+R()*4;for(const dx of[-n,0,n])for(const dy of[-n,0,n]){x.beginPath();for(let k=0;k<6;k++){const q=k*1.047+a,e=r*(.75+.4*Math.sin(k*2.1+b));x.lineTo(a+dx+Math.cos(q)*e,b+dy+Math.sin(q)*e)}x.closePath();x.stroke()}}});
  const pieghe=cv(256,(x,n)=>{x.fillStyle='#808080';x.fillRect(0,0,n,n);x.filter='blur(3px)';for(let i=0;i<46;i++){const y=R()*n,a=R()*n,l=40+R()*90,c=R()<.5?20:235;for(const dy of[-n,0,n])for(const dx of[-n,0,n]){x.strokeStyle=`rgba(${c},${c},${c},.35)`;x.lineWidth=2+R()*4;x.beginPath();x.moveTo(a+dx,y+dy);x.quadraticCurveTo(a+dx+l/2,y+dy+14*(R()-.5),a+dx+l,y+dy+22*(R()-.5));x.stroke()}}});
  const disegno=(x,n,f,s)=>{x.fillStyle=f;x.fillRect(0,0,n,n);x.strokeStyle=s;x.lineCap='round';x.lineWidth=n*.055;for(const q of[-1,0,1])for(const e of[0,1]){const m=v=>e?n-v:v,o=(q+(e?.5:0))*n;x.beginPath();x.moveTo(o+n*.1,m(n*.47));x.quadraticCurveTo(o+n*.5,m(n*.4),o+n*.86,m(n*.24));x.stroke();x.lineWidth=n*.04;x.beginPath();x.moveTo(o+n*.62,m(n*.27));x.lineTo(o+n*1.02,m(n*.18));x.stroke();x.lineWidth=n*.055}};
  const tb=cv(256,(x,n)=>disegno(x,n,'#ffffff','#000000')),tc=cv(256,(x,n)=>disegno(x,n,'#ffffff','#4a4a4a'));for(const t of[tb,tc])t.repeat.set(20,1);
  const S=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,...o});
  return GF={plast:S({roughness:.62,metalness:0,bumpMap:grana,bumpScale:.5}),gomma:S({roughness:.94,metalness:0,bumpMap:grana,bumpScale:.8}),sella:S({roughness:.78,metalness:0,bumpMap:pelle,bumpScale:.9}),metal:S({roughness:.34,metalness:.82}),
    gommaT:S({roughness:.93,metalness:0,map:tc,bumpMap:tb,bumpScale:3}),luce:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),lente:S({roughness:.12,metalness:.05,transparent:true,opacity:.68,depthWrite:false}),
    cristallo:new THREE.MeshStandardMaterial({color:'#cfe2ee',roughness:.03,metalness:.1,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false}),vetro:mats().vetro,tuta:S({roughness:.66,metalness:0,bumpMap:pieghe,bumpScale:2.2}),casco:S({roughness:.2,metalness:.05})}}
function gruppi(){const G={};for(const k of['ver','v1','v2','v3','dec','plast','gomma','sella','metal','luce','lente','cristallo','vetro'])G[k]=new Geo();return G}
function chiudi(G){const o={};for(const k in G)if(G[k].p.length){const g=o[k]=G[k].build();if(k==='plast'||k==='gomma')uvCassa(g,16);if(k==='sella')uvCassa(g,13)}return o}

function pinzaF(N,lo,G,x,y,z,rot,col){G.metal.add(loft([[-.044,.012,-.012,.02],[-.036,.021,-.021,.026],[.036,.023,-.021,.026],[.046,.012,-.012,.019]],4.5,N(16),N(8)),col,M(x,y,z,0,0,rot));if(!lo)for(const e of[-1,1])for(const w of[-1,1]){G.metal.add(tornio([[.013,0],[.013,.003],[.0105,.004],[.009,.002],[0,.002]],14),'#2a2c2f',M(x,y,z,0,0,rot).multiply(verso([e*.019,.001,w*.025],[0,0,w])));G.metal.add(tornio([[.005,0],[.005,.005],[0,.005]],8),'#c9ced2',M(x,y,z,0,0,rot).multiply(verso([e*.038,.009,w*.02],[0,0,w])))}}
function manubrio(Z,g,W,N,lo,sc,cop,blk='#17181a',dk='#232528'){const[gx,gy,gz]=g,X=gx-W,k=gz/.34;Z.metal.add(tubo([[X+(cop?.045:.095),gy+.012,-.05,.0125],[X+(cop?.045:.095),gy+.012,0,.0125],[X+(cop?.045:.095),gy+.012,.05,.0125]].map(p=>p),N(10)),dk);
  for(const s of[-1,1]){Z.metal.add(tubo([[X+(cop?.045:.095),gy+.012,s*.04*k,.0115],[X+(cop?.044:.085),gy+.014,s*.1*k,.0112],[X+.04,gy+.008,s*.18*k,.0112],[X+.006,gy,s*(gz-.095),.0112],[X,gy,s*(gz+.07),.0112]],N(10)),'#1d1f21');
    Z.gomma.add(tornio([[.0115,-.066],[.0215,-.064],[.0215,-.058],...Array.from({length:lo?2:8},(_,i)=>[[.0165,-.055+i*(lo?.05:.0143)],[.0182,-.0525+i*(lo?.05:.0143)],[.0182,-.049+i*(lo?.05:.0143)],[.0165,-.0465+i*(lo?.05:.0143)]]).flat(),[.0172,.066],[.0115,.067]],N(16)),'#0f1011',verso([X,gy,s*gz],[0,0,s]));
    Z.metal.add(tornio([[.012,0],[.0165,.003],[.0165,.018],[.013,.024],[0,.024]],N(14)),'#7e8489',verso([X,gy,s*(gz+.068)],[0,0,s]));
    Z.plast.add(loft([[-.028,.017,-.017,.022],[-.018,.021,-.022,.027],[.022,.02,-.022,.027],[.036,.012,-.014,.02]],4,N(14),N(8)),blk,M(X+.004,gy+.001,s*(gz-.092)));if(!lo)for(const[dy,c]of[[.008,'#c8202a'],[-.006,'#d9dcde']])Z.plast.add(box(.004,.007,.012),c,M(X-.026,gy+dy,s*(gz-.092)));
    Z.metal.add(loft([[-.012,.012,-.012,.03],[0,.016,-.015,.034],[.022,.012,-.012,.028]],4,N(12),N(6)),sc,M(X+.035,gy+.004,s*(gz-.115)));
    Z.plast.add(tornio([[.0175,0],[.0185,.018],[.0205,.02],[.0205,.026],[.017,.028],[0,.028]],N(16)),'#1e2022',verso([X+.04,gy+.014,s*(gz-.125)],[.1,1,0]));
    Z.metal.add(tubo([[X+.045,gy+.002,s*(gz-.1),.0068],[X+.066,gy+.004,s*(gz-.07),.0056],[X+.068,gy,s*(gz-.01),.005],[X+.062,gy-.004,s*(gz+.045),.0046],[X+.054,gy-.004,s*(gz+.068),.0052],[X+.053,gy-.004,s*(gz+.074),.006],[X+.053,gy-.004,s*(gz+.079),.002]],N(8)),'#9ba1a6');
    if(!cop)Z.gomma.add(tubo([[X+.05,gy+.004,s*(gz-.14),.0036],[X+.095,gy+.03,s*.15*k,.0036],[X+.13,gy+.02,s*.09,.0036],[X+.17,gy-.03,s*.06,.0036]],N(6)),'#0b0b0c')}}
function specchio(A,s,N,dk='#232528'){const pr=v=>Math.pow(Math.max(0,1-Math.pow(Math.abs(v*2-1),2.6)),.42),SP=(u,v)=>{const a=u*Math.PI*2,k=pr(v),c=Math.cos(a),h=.043-.012*v;return[1.32+(c>0?c*.034:c*.006)*k-v*.018,1.205+.012*v+Math.sin(a)*h*k,s*(.272+v*.165)]};
    A.plast.add(surf(N(24),N(16),SP),dk);A.metal.add(surf(N(20),N(10),(u,v)=>{const a=u*Math.PI*2,k=v*.9,vv=.5;const z=.5+Math.cos(a)*.44*k,h=(.043-.012*z)*Math.pow(1-Math.pow(Math.abs(Math.cos(a)*.88*k),2.6),.42)*Math.sin(a)*k;return[1.3118-z*.018,1.205+.012*z+h,s*(.272+z*.165)]}),'#dfe8ee')}
// chiusura piatta di un loft nella sua prima sezione
function tappo(G,S,n,seg,col,dx=0,k=1){const[x,t,b,w]=S;G.add(surf(seg,1,(u,v)=>{const a=u*Math.PI*2;return[x+dx,(t+b)/2+(t-b)/2*k*sp(Math.cos(a),2/n)*v,w*k*sp(Math.sin(a),2/n)*v]}),col)}
function geoFine(mo,lo,tb){
  const key='F'+mo+(lo?'l':'')+(tb?'t':'');if(geoCache[key])return geoCache[key];
  const O=MAXI[mo],A=gruppi(),Z=gruppi(),q=lo?.36:.68,N=n=>Math.max(4,Math.round(n*q)),blk='#17181a',dk='#232528',K=O.f,sc=K.sc,m5=mo==='tmax500',yb=O.sh[0][0]+.004;
  const met=(P,o)=>({...o,nu:N(o.nu||16),nv:N(o.nv||10)});
  const posa=(G,grp,P,o,col)=>{const p=pan(P,met(P,o));G[grp].add(p.g,/^v[123]$/.test(grp)?null:col||blk);for(const f of p.fl)G.plast.add(f,'#060607');return p};
  const vite=(G,p,s,t,r=.0048)=>{if(lo)return;const a=p.Q(s,t,.0002),n=p.n(s,t);G.metal.add(tornio([[r,-.001],[r*.86,.0026],[r*.5,.0026],[0,.0002]],8),'#a9aeb3',verso(a,n))};
  // --- sezioni: spigoli arrotondati al posto delle curve gonfie
  const sez=T=>{const f=v=>{let z=0,y=0;for(let k=-2;k<=2;k++){const w=clamp(v+k*.013,0,1);z+=lineare(T.map(r=>[r[0],r[1]]),w);y+=lineare(T.map(r=>[r[0],r[2]]),w)}return[z/5,y/5]},n=400,t=Array.from({length:n+2},(_,i)=>f(Math.min(1,i/n)));return v=>{const k=clamp(v,0,1)*n,i=k|0,e=k-i,a=t[i],b=t[i+1];return[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]}};
  const corpo=(S,sz)=>(x,v,s)=>{const t=tab(S,x,1),b=tab(S,x,2),w=tab(S,x,3),[a,c]=sz(v);return[x,(t+b)/2+(t-b)/2*c,s*w*a]};
  const s0=sez([[0,0,1],[.2,.5,.985],[.36,.86,.8],[.52,1,.34],[.7,.94,-.2],[.86,.78,-.72],[1,.6,-1]]),s1=sez([[0,0,1],[.24,.86,1],[.36,.985,.8],[.52,1,.28],[.7,.9,-.32],[.86,.62,-.88],[1,.3,-1]]);
  const C0=corpo(O.corpi[0],s0),C1=corpo(O.corpi[1],s1),T=O.sh;
  const vz=k=>{let a=0,b=.5;for(let i=0;i<18;i++){const m=(a+b)/2;s0(m)[0]<k?a=m:b=m}return(a+b)/2};
  // --- muso: x lungo il lato con piani inclinati
  const FQ=[[0,1],[.2,.985],[.6,.77],[.9,.4],[1,0]],Fq=x=>{let r=0;for(let k=-2;k<=2;k++)r+=lineare(FQ,Math.min(1,Math.abs(x+k*.017)));return r/5};
  const Mu=(t,y)=>{const k=Math.sin(clamp(t,-1,1)*Math.PI/2),cx=tab(T,y,1),ex=tab(T,y,2);return[ex+(cx-ex)*Fq(k),y,tab(T,y,3)*k]};
  const cM=p=>[1.12,p[1]-.02,0];
  const xi=(y,z)=>{const w=tab(T,y,3),k=Math.min(1,Math.abs(z)/w);return tab(T,y,2)-.012-.034*Math.sqrt(1-k*k)};
  const fine=(x,v,s,C)=>{for(let i=0;i<3;i++){const p=C(x,v,s);x=xi(p[1],p[2])-.002}return x}; // dove il corpo incontra il retroscudo
  // ===== coda, fianchi, tunnel =====
  const memo=f=>{const m=new Map();return x=>{let y=m.get(x);if(y===undefined)m.set(x,y=f(x));return y}},tabella=(f,a,b,n)=>{const t=Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));return x=>{const k=clamp((x-a)/(b-a)*n,0,n-1e-6),i=k|0;return t[i]+(t[i+1]-t[i])*(k-i)}};
  const sw=x=>tab(O.sella,x,3),v0=tabella(x=>x<O.sella[0][0]?.25:Math.max(.25,vz(Math.min(.9,(sw(x)+.004)/tab(O.corpi[0],x,3)))),-.3,.7,240),fA=v=>.5-.36*v;
  const VT=x=>lineare([[.2,.24],[.6,.27],[.9,.37],[1.2,.5]],x),VB=x=>lineare([[.2,.84],[.6,.8],[.8,.73],[1.05,.74],[1.2,.7]],x),VL=.68;
  for(const s of[1,-1]){
    // la giunzione codone-fianco è una curva sola, trovata per approssimazioni
    const cuce=(va,vb,t)=>{let x=.34,v=.4;for(let i=0;i<9;i++){v=mix(va(x),vb(x),t);x=mix(x,fA(v),.7)}return x};
    const cu1=memo(t=>cuce(v0,()=>VL,t)),cu2=memo(t=>cuce(VT,VB,t)),fi1=memo(v=>fine(1.16,v,s,C0));
    const cod=posa(A,'v1',(a,t)=>{const x=mix(K.cx[1],cu1(t),a);return C0(x,mix(v0(x),VL,t),s)},{nu:26,nv:14,ht:[[0,0],[.2,.0055],[.27,-.0005],[1,0]],sfuma:.25});
    posa(A,'plast',(a,t)=>{const x=mix(K.cx[1],fA(mix(VL,1,t)),a);return C0(x,mix(VL,1,t),s)},{nu:20,nv:6,giu:.002},dk);
    const fi=posa(A,K.fi,(a,t)=>{const vv=mix(.3,.82,t),x0=cu2(t),x=mix(x0,fi1(vv),a);return C0(x,mix(VT(x),VB(x),t),s)},{nu:34,nv:16,ht:[[0,0],[.4,.0085],[.45,.0005],[.78,.001],[.82,.005],[1,.002]],sfuma:.2});
    posa(A,K.su,(a,t)=>{const x0=.36,x=mix(x0,fi1(mix(0,.45,t)),a);return C0(x,mix(.0,VT(x),t),s)},{nu:26,nv:8,ht:[[0,0],[.6,.003],[.66,0],[1,0]],nofl:0});
    posa(A,K.sotto,(a,t)=>{const x=mix(fA(mix(.82,1,t)),fi1(mix(.72,1,t)),a);return C0(x,mix(VB(x),1,t),s)},{nu:28,nv:6});
    if(m5){for(const[q,t0,t1]of[[fi,.66,.84],[cod,.8,.97]])A.v2.add(pan((u,w)=>q.Q(mix(.008,.992,u),mix(t0,t1,w),.0014),{nu:N(34),nv:2,g:0,b:.0008,sp:.0008,nofl:1}).g);
      scritta(A.dec,cod,.72,.42,.118,.098,'num',s,1,lo);scritta(A.dec,fi,.42,.31,.33,.0825,'tmax',s,1,lo);scritta(A.dec,fi,.72,.36,.12,.06,'cc',s,1,lo)}
    else{scritta(A.dec,cod,.46,.64,.21,.0525,'tmax',s,1,lo);scritta(A.dec,fi,.24,.6,.128,.106,'num',s,1,lo);scritta(A.dec,fi,.68,.62,.15,.075,'cc',s,1,lo)}
    vite(A,cod,.12,.86);vite(A,cod,.9,.86);vite(A,fi,.06,.86);vite(A,fi,.965,.12);vite(A,fi,.965,.86);
    // ===== carena bassa: pedana, lama chiara, sottopancia =====
    const xb=memo(v=>Math.min(1.16,fine(1.14,v,s,C1))),LA=x=>lineare([[.56,.3],[.7,.31],[.95,.44],[1.16,.64]],x),LB=x=>lineare([[.56,.34],[.8,.62],[1.05,.83],[1.16,.88]],x);
    const pe=posa(A,'plast',(a,t)=>{const v=mix(.1,.3,t),x=mix(.56,xb(v),a);return C1(x,v,s)},{nu:22,nv:6},dk);
    if(!lo)for(let i=0;i<9;i++){const a=.34+i*.066;A.gomma.add(pan((u,w)=>pe.Q(a+u*.045+(w-.5)*.03,mix(.3,.86,w),.0016),{nu:2,nv:4,g:0,b:.0012,sp:.002,nofl:1}).g,'#0e0f10')}
    const la=posa(A,'v1',(a,t)=>{const x=mix(.6,xb(.7),a);return C1(x,mix(LA(x),LB(x),t),s)},{nu:28,nv:8,ht:[[0,0],[.17,.004],[.23,-.0005],[1,0]],sfuma:.3});
    posa(A,'v3',(a,t)=>{const x=mix(.76,xb(.45),a);return C1(x,mix(.3,LA(x),t),s)},{nu:18,nv:5});
    posa(A,'v3',(a,t)=>{const x=mix(.58,xb(.9),a);return C1(x,mix(LB(x),1,t),s)},{nu:24,nv:8});
    scritta(A.dec,la,.56,.62,.17,.0425,'mal',s,1,lo);vite(A,la,.05,.5,.004);vite(A,la,.96,.5);
  }
  A.plast.add(surf(N(24),2,(u,v)=>{const x=mix(K.cx[1],1.14,u),p=C0(x,1,1);return[x,p[1]+.004,p[2]*(v*2-1)]}),blk);A.plast.add(surf(N(14),2,(u,v)=>{const x=mix(.57,1.15,u),p=C1(x,1,1);return[x,p[1]+.004,p[2]*(v*2-1)]}),blk);
  for(const S of O.scuri){A.plast.add(loft(S,3.4,N(18),N(14)),blk);tappo(A.plast,S[0],3.4,N(18),blk)}A.plast.add(loft([[.55,.5,.27,.1],[.75,.47,.26,.13],[1,.46,.25,.13],[1.12,.5,.24,.12]],4,N(14),N(10)),blk);
  // becco della coda e coperchio dietro la sella
  posa(A,'v1',(a,t)=>{const k=t*2-1,x=mix(K.cx[0],K.cx[1],a);return C0(x,Math.abs(k)*.66,Math.sign(k)||1)},{nu:8,nv:20});
  const cop=posa(A,'plast',(a,t)=>{const k=t*2-1,x=mix(K.cx[1],K.cx[2],a);return C0(x,Math.abs(k)*.25,Math.sign(k)||1)},{nu:6,nv:8,giu:.002},dk);
  A.plast.add(surf(N(8),2,(u,v)=>{const p=C0(mix(K.cx[0]+.002,K.cx[1]-.002,u),.66,1);return[p[0],p[1]-.001,p[2]*(v*2-1)]}),blk);
  // maniglie passeggero
  {const A0=A;{const A=gruppi();for(const s of[1,-1]){A.plast.add(tubo([[.2,.93,s*.142,.009],[.12,.968,s*.15,.0105],[.02,.985,s*.138,.0105],[-.07,.985,s*.1,.01],[-.1,.965,s*.06,.009],[-.09,.944,s*.045,.008]],N(12)),blk);A.plast.add(tornio([[.016,-.006],[.016,.004],[.012,.007],[0,.007]],N(12)),dk,verso([.2,.925,s*.142],[0,.8,s*.6]))}sposta(A,A0,...K.ma)}}
  // ===== muso e scudo =====
  const YL=t=>lineare(K.YL,Math.abs(t)),YH=t=>lineare(K.YH,Math.abs(t)),YS=t=>lineare(K.YS,Math.abs(t)),y1=K.y1;
  const cup=posa(A,'v1',(s,t)=>{const k=s*2-1;return Mu(k,mix(YH(k),y1,t))},{nu:44,nv:18,c:cM,hs:[[0,0],[.12,0],[.3,.001],[.335,.0065],[.5,.009],[.665,.0065],[.7,.001],[.88,0],[1,0]],sfuma:.34});
  posa(A,'v1',(s,t)=>{const k=mix(-.1,.1,s);return Mu(k,mix(YL(k),YH(k),t))},{nu:6,nv:4,c:cM});
  const men=posa(A,'v1',(s,t)=>{const k=s*2-1;return Mu(k,mix(YS(k),YL(k),t))},{nu:44,nv:9,c:cM,ht:[[0,0],[.4,.006],[.48,0],[1,0]],sfuma:.1});
  A.dec.add(surf(lo?6:14,lo?4:8,(u,v)=>{const k=mix(-.2,.2,u),y=mix(K.ny-.0425,K.ny+.0425,v),p=Mu(k,y),n=U3.uni([1,.75,p[2]*1.2]),q=U3.mad(p,n,.0105);q[3]=1-u;q[4]=1-v;return q},AD.nuf));
  // filetto del colore 2 sopra i fari
  for(const s of[1,-1])A.v2.add(surf(N(24),1,(u,v)=>{const k=s*mix(.13,.82,u),w=.0035+.004*Math.sin(u*Math.PI);const p=Mu(k,YH(k)+.013+v*w),n=U3.uni([p[0]-1.12,.05,p[2]]);return U3.mad(p,n,.0012)}));
  for(const s of[1,-1]){
    const F=(a,t)=>{const k=s*mix(.1,.7,a);return Mu(k,mix(YL(k),YH(k),t))};
    // faro: incavo, parabole, lampade, luce diurna, vetro
    const va=pan(F,{nu:N(22),nv:N(8),c:cM,fondo:.044});A.plast.add(va.g,'#040506');
    for(const[a,t,r]of[[.36,.53,.031],[.71,.5,.028]]){const n=va.n(a,t),ax=U3.uni([n[0]*.55+.45,n[1]*.4,n[2]*.55]),p=va.Q(a,t,-.0175);
      A.metal.add(tornio([[r*1.1,-.012],[r*1.1,.001],[r*1.02,.003],[r*.96,0]],N(30)),'#f4f7f9',verso(p,ax));for(const[q0,q1,d0,d1,c]of[[.96,.8,0,-.012,'#9aa4ac'],[.8,.56,-.012,-.021,'#4c555c'],[.56,.3,-.021,-.0255,'#c9d2d8']])A.metal.add(tornio([[r*q0,d0],[r*(q0+q1)/2,(d0+d1)/2-.001],[r*q1,d1]],N(30)),c,verso(p,ax));
      A.luce.add(tornio([[r*.3,-.026],[r*.29,-.014],[r*.17,-.009],[0,-.008]],N(16)),'#ffffff',verso(p,ax));}
    if(K.drl){A.luce.add(tubo([.05,.2,.4,.6,.8,.95].map(a=>[...va.Q(a,.15,-.006),.0036]),N(6)),'#f2f8ff');A.luce.add(tubo([.9,.95,.965].map((a,i)=>[...va.Q(a,.17+i*.3,-.006),.0034]),N(6)),'#f2f8ff')}else A.luce.add(tubo([.1,.16,.22].map(a=>[...va.Q(a,.45,-.012),.006]),N(6)),'#fff3d8');
    A.cristallo.add(pan(F,{nu:N(18),nv:N(6),c:cM,g:.0012,b:.002,sp:.004,nofl:1}).g);
    // freccia incassata nella guancia
    const G=(a,t)=>{const k=s*mix(.7,.8,a);return Mu(k,mix(YL(k),YH(k),t))},vf=pan(G,{nu:4,nv:4,c:cM,fondo:.012});A.plast.add(vf.g,'#0c0d0f');A.luce.add(tubo([.15,.5,.85].map(t=>[...vf.Q(.5,t,-.007),.004]),N(6)),'#d9780c');A.lente.add(pan(G,{nu:4,nv:4,c:cM,g:.0012,b:.002,sp:.004,nofl:1}).g,'#ff8a14');
    const gu=posa(A,'v1',(a,t)=>{const k=s*mix(.8,1,a);return Mu(k,mix(YL(k),YH(k),t))},{nu:6,nv:4,c:cM});
    // ali dello scudo
    const al=posa(A,'v3',(a,t)=>{const k=s*mix(.3,1,a);return Mu(k,mix(yb,YS(k),t))},{nu:18,nv:26,c:cM,hs:[[0,0],[.3,.001],[.36,.007],[1,0]],sfuma:.16});
    scritta(A.dec,al,.5,.42,.12,.03,'mas',-s,-1,lo);vite(A,al,.9,.06);vite(A,al,.9,.55);vite(A,men,.5+s*.47,.5);vite(A,cup,.5+s*.44,.5);
    // bordo in gomma che chiude scudo e retroscudo
    A.gomma.add(tubo([yb,...T.map(r=>r[0]).filter(y=>y>yb+.02&&y<y1-.01),y1].map(y=>[tab(T,y,2)-.005,y,s*tab(T,y,3)*.982,.0085]),N(8)),'#0d0e0f');
    // retroscudo: bauletti e parte bassa
    const In=(k,y)=>{const z=tab(T,y,3)*.975*Math.sin(k*Math.PI/2);return[xi(y,z),y,z]},cI=p=>[1.35,p[1],0];
    const bau=posa(A,'plast',(a,t)=>In(s*mix(.32,.98,a),mix(K.ba,y1-.085,t)),{nu:8,nv:12,c:cI,b:.004,ht:[[0,0],[.1,.006],[.9,.006],[1,0]]},dk);posa(A,'plast',(a,t)=>In(s*mix(.32,.98,a),mix(yb,K.ba,t)),{nu:8,nv:14,c:cI},blk);posa(A,'plast',(a,t)=>In(s*mix(.32,.98,a),mix(y1-.085,y1-.004,t)),{nu:8,nv:3,c:cI},blk);
    if(!lo){const p=bau.Q(.5,.86,.001);A.metal.add(tornio([[.011,-.002],[.011,.003],[.009,.004],[0,.004]],14),'#8d9297',verso(p,bau.n(.5,.86)))}
  }
  {const cI=p=>[1.35,p[1],0],In=(k,y)=>{const z=tab(T,y,3)*.975*Math.sin(k*Math.PI/2);return[xi(y,z),y,z]};posa(A,'plast',(a,t)=>In(mix(-.32,.32,a),mix(yb,y1-.004,t)),{nu:8,nv:20,c:cI},blk);
    // bocca sotto il becco, fascia col nome, radiatore
    const cen=(y0,y1f)=>(a,t)=>{const k=mix(-.3,.3,a);return Mu(k,mix(y0,y1f(k),t))};
    const bo=pan(cen(K.bo[3],YS),{nu:N(10),nv:N(5),c:cM,fondo:.035});A.plast.add(bo.g,'#08090a');for(const t of[.3,.55,.8])A.plast.add(tubo([.03,.25,.5,.75,.97].map(a=>[...bo.Q(a,t,-.012),.0042]),N(6)),dk);
    const fa=posa(A,'v3',cen(K.bo[2],()=>K.bo[3]),{nu:14,nv:7,c:cM,ht:[[0,0],[.5,.005],[1,0]]});if(m5){scritta(A.dec,men,.5,.32,.15,.0375,'yam',-1,-1,lo);A.v2.add(pan((u,w)=>men.Q(mix(.006,.994,u),mix(.76,.86,w),.0016),{nu:N(60),nv:2,g:0,b:.0008,sp:.0008,nofl:1,c:cM}).g)}else scritta(A.dec,fa,.5,.5,.15,.0375,'yam',-1,-1,lo);
    const ra=pan(cen(K.bo[1],()=>K.bo[2]),{nu:N(10),nv:N(10),c:cM,fondo:.03});A.plast.add(ra.g,'#0a0b0c');A.metal.add(pan((a,t)=>ra.Q(mix(.06,.94,a),mix(.05,.95,t),-.026),{nu:4,nv:4,g:0,b:.001,sp:.002,nofl:1,c:cM}).g,'#4a4f54');
    if(!lo){for(let i=0;i<13;i++)A.metal.add(tubo([.06,.5,.94].map(a=>[...ra.Q(a,.08+i*.07,-.0235),.0016]),4),'#7d8388');for(const a of[.27,.5,.73])A.plast.add(tubo([.03,.5,.97].map(t=>[...ra.Q(a,t,-.008),.0035]),6),dk)}
    posa(A,'v3',cen(K.bo[0],()=>K.bo[1]),{nu:12,nv:3,c:cM})}
  // ===== plancia, strumenti, parabrezza =====
  {const r=T.at(-1);{const A0=A;{const A=gruppi();A.plast.add(loft([[1.075,1.045,1.02,.085],[1.09,1.076,1.03,.118],[1.16,1.088,1.03,.125],[1.24,1.086,1.03,.085],[1.292,1.066,1.035,.03]],3.4,N(18),N(10)),blk);
    A.plast.add(loft([[1.1,1.098,1.07,.088],[1.115,1.13,1.07,.098],[1.165,1.158,1.07,.1],[1.2,1.15,1.07,.09],[1.23,1.1,1.07,.07]],4,N(20),N(10)),dk);
    const n=U3.uni([-.62,.78,0]),e=U3.uni([.78,.62,0]),cp=[1.1175,1.139,0],sc1=piatto(cp,[0,0,1],e,.168,.064,{c:()=>[1.2,1.05,0]});A.plast.add(sc1.g,'#08090a');const rr=AD.cru;A.dec.add(surf(2,2,(u,v)=>{const p=U3.mad(U3.mad(U3.mad(cp,[0,0,1],(u-.5)*.158),e,(.5-v)*.056),n,.0012);p[3]=u;p[4]=v;return p},rr));A.cristallo.add(piatto(U3.mad(cp,n,.002),[0,0,1],e,.164,.06,{c:()=>[1.2,1.05,0]}).g);sposta(A,A0,...K.pl)}}
    const[xb,yb,xt,yt,wb,wt]=O.scr,W=(s,t)=>{const a=s*2-1,w=wb+(wt-wb)*t*t,k=Math.abs(a);return[xb+(xt-xb)*t-.1*a*a*(1-.3*t),yb+(yt-yb)*Math.pow(t,.9)-.05*a*a*t+.012*Math.max(0,.35-k)*t*-1,w*a]};
    const cW=p=>[p[0]-.3,p[1]-.3,0],ws=pan(W,{nu:N(24),nv:N(12),c:cW,g:0,b:.0012,sp:.0032,nofl:1,hs:[[0,0],[.22,0],[.26,.004],[.5,.005],[.74,.004],[.78,0],[1,0]],sfuma:.3});A.vetro.add(ws.g);
    A.gomma.add(tubo([0,.15,.3,.5,.7,.85,1].map(a=>[...ws.Q(a,.012,-.001),.0045]),N(8)),blk);A.plast.add(surf(N(20),2,(u,v)=>{const p=W(u,0),m=Mu((u*2-1)*.86,y1-.025);return[mix(p[0],m[0],v),mix(p[1]+.004,m[1]+.002,v),mix(p[2],m[2],v)]}),blk);
    for(const a of[.12,.36,.64,.88]){vite(A,ws,a,.07,.0065)}}
  // ===== specchi =====
  {const A0=A;{const A=gruppi();for(const s of[1,-1]){A.plast.add(tubo([[1.34,1.045,s*.15,.011],[1.345,1.09,s*.185,.0085],[1.34,1.15,s*.245,.0075],[1.325,1.19,s*.3,.009]],N(10)),blk);A.gomma.add(tornio([[.02,-.004],[.018,.006],[.012,.014]],N(12)),'#0d0e0f',verso([1.34,1.042,s*.148],[0,.8,s*.5]));
    specchio(A,s,N)}sposta(A,A0,m5?-.052:0,m5?-.034:0)}}
  // ===== sella a sei pezze con cuciture =====
  const SE=(x,v)=>{const t=tab(O.sella,x,1),b=tab(O.sella,x,2),w=tab(O.sella,x,3),a=v*1.85;return[x,(t+b)/2+(t-b)/2*sp(Math.cos(a),.72),w*sp(Math.sin(a),.72)]},cS=p=>[p[0],p[1]-.08,0],BR=k=>K.se[1]-.03*k*k;
  for(const[i,x0,x1]of[[0,()=>K.se[0],BR],[1,BR,()=>K.se[2]]])for(const[a,b]of[[-1,-.42],[-.42,.42],[.42,1]]){const m=a===-.42,P=(s,t)=>{const k=mix(a,b,t);return SE(mix(x0(k),x1(k),s),k)},p=pan(P,{nu:N(i?24:18),nv:N(m?12:7),c:cS,g:.0006,b:.0045,sp:.009});A.sella.add(p.g,m?'#26272b':'#16171a');for(const f of p.fl)A.sella.add(f,'#050506');
    if(m&&!lo)for(const t of[0,1]){const L=p.Ls(t),k=Math.floor(L/.0115),d=.0065/p.Lt(.5);for(let j=1;j<k;j++){const s=j/k,A1=p.Q(s-.0033/L,t?1-d:d,.0006),B1=p.Q(s+.0033/L,t?1-d:d,.0006);A.sella.add(griglia([[A1,B1],[[A1[0],A1[1],A1[2]+.002],[B1[0],B1[1],B1[2]+.002]]]),'#a3a8ad')}}}
  A.plast.add(loft(O.sella.map(r=>[r[0],mix(r[2],r[1],.55),Math.min(r[2]-.012,tab(O.corpi[0],r[0],1)-.035),r[3]*.93]),4.5,N(22),N(20)),blk);
  // ===== fanale posteriore, portatarga =====
  A.plast.add(loft(O.stop.map(r=>[r[0]+.006,r[1]-.008,r[2]+.008,r[3]*.84]),3.4,N(18),N(6)),'#4d060b');A.lente.add(loft(O.stop,3.4,N(26),N(10)),'#d4101a');tappo(A.plast,O.stop[0],3.4,N(18),'#4d060b',.012,.84);
  {const A0=A;{const A=gruppi();for(const s of[1,-1]){A.luce.add(tubo([[-.186,.915,s*.018,.003],[-.166,.912,s*.05,.0042],[-.13,.902,s*.074,.0045],[-.088,.888,s*.079,.004]],N(6)),'#ff4534');A.luce.add(tubo([[-.165,.884,s*.012,.003],[-.152,.876,s*.048,.004],[-.115,.862,s*.074,.004]],N(6)),'#ff3323')}sposta(A,A0,...K.lu)}}
  {const A0=A;{const A=gruppi();const ang=Math.atan2(-.27,-.2),pt=[-.075,.805];A.plast.add(loft([[-.02,.02,-.02,.05],[.1,.016,-.012,.034],[.22,.013,-.01,.03],[.33,.014,-.008,.062],[.36,.004,-.006,.055]],4,N(16),N(8)),blk,M(pt[0],pt[1],0,0,0,ang));
    const e=U3.uni([-.34,-.9,0]),n=U3.uni([-.9,.34,0]),c=[-.292,.55,0],bk=()=>[0,.6,0];A.plast.add(piatto(c,[0,0,1],e,.19,.19,{c:bk,b:.003,sp:.006}).g,blk);const tg=piatto(U3.mad(c,n,.003),[0,0,1],e,.172,.172,{c:bk,b:.0012,sp:.002});A.metal.add(tg.g,'#eceeea');A.dec.add(surf(2,2,(u,v)=>{const p=U3.mad(U3.mad(U3.mad(c,[0,0,1],(u-.5)*.164),e,(v-.5)*.164),n,.0042);p[3]=u;p[4]=v;return p},AD.tar));
    for(const s of[1,-1]){vite(A,tg,.5+s*.36,.1,.005);const ax=[-.245,.64,s*.035];A.plast.add(tubo([[...ax,.008],[-.25,.645,s*.075,.006],[-.255,.648,s*.1,.009]],N(8)),blk);const FR=(u,v)=>{const a=u*Math.PI*2,k=Math.pow(Math.max(0,1-Math.pow(Math.abs(v*2-1),2.4)),.45);return[-.26+Math.cos(a)*.015*k,.648+Math.sin(a)*.0115*k,s*(.09+v*.066)]};A.lente.add(surf(N(14),N(10),FR),'#ff8a14');A.luce.add(tubo([[-.26,.648,s*.105,.003],[-.26,.648,s*.142,.003]],6),'#c96a08')}
    A.lente.add(piatto([-.262,.655,0],[0,0,1],e,.05,.02,{c:bk}).g,'#c01018');sposta(A,A0,...K.tg)}}
  // ===== meccanica =====
  for(const s of[-1,1]){A.metal.add(loft([[-.05,.31,.255,.016],[-.02,.33,.24,.021],[.06,.345,.262,.019],[.26,.4,.318,.02],[.42,.43,.335,.024],[.5,.425,.34,.022]],4.5,N(16),N(12)),sc,M(0,0,s*.125));
    A.metal.add(tornio([[.026,-.004],[.026,.006],[.022,.01],[.014,.01],[.012,.004],[0,.004]],N(18)),'#b9bec2',verso([0,O.R[1],s*.146],[0,0,s]));
    A.metal.add(tornio([[.092,-.03],[.092,.004],[.086,.012],[.07,.014],[.064,.006],[.034,.006],[.03,.013],[0,.014]],N(34)),K.cop,verso([.545,.425,s*.176],[0,0,s]));
    if(!lo){for(let i=0;i<6;i++){const a=i*1.047+.3;A.metal.add(tornio([[.006,-.002],[.006,.004],[.0035,.004],[.0035,.001],[0,.001]],8),'#b4b9bd',verso([.545+Math.cos(a)*.078,.425+Math.sin(a)*.078,s*.19],[0,0,s]))}for(let i=0;i<3;i++){const a=i*2.094+.5;A.metal.add(pan((u,v)=>[.545+Math.cos(a)*mix(.02,.07,u)-Math.sin(a)*(v-.5)*mix(.017,.024,u),.425+Math.sin(a)*mix(.02,.07,u)+Math.cos(a)*(v-.5)*mix(.017,.024,u),s*.193],{nu:2,nv:2,g:0,b:.002,sp:.012,nofl:1,c:()=>[.545,.425,0]}).g,'#8d9297')}}}
  A.metal.add(loft([[.38,.4,.27,.1],[.42,.42,.24,.125],[.6,.42,.235,.13],[.74,.4,.25,.12],[.78,.37,.28,.09]],5,N(18),N(12)),'#7a7f84');A.metal.add(tornio([[.05,-.1],[.058,-.09],[.058,.09],[.05,.1],[0,.1]],N(18)),'#8d9296',verso([.78,.32,0],[.99,.12,0]));
  A.metal.add(tornio([[.075,-.012],[.1,-.012],[.104,0],[.1,.012],[.075,.012]],N(36)),'#3a3d41',verso([0,O.R[1],-.096],[0,0,1])); // corona della cinghia
  A.gomma.add(surf(N(40),3,(u,v)=>{const a=-1.66+u*3.32+Math.PI,cx=.0;return[Math.cos(a)*.108,O.R[1]+Math.sin(a)*.108,-.096+(v-.5)*.022]}),'#101112');for(const y of[1,-1])A.gomma.add(surf(6,2,(u,v)=>[mix(-.01,.5,u),mix(O.R[1]+y*.108,.4+y*.045,u),-.096+(v-.5)*.022]),'#101112');
  A.metal.add(tubo([[.5,.27,-.08,.011],[.47,.16,-.13,.0105],[.44,.05,-.19,.011]],N(10)),dk);A.metal.add(tornio([[.018,-.004],[.02,0],[.018,.004],[0,.004]],N(12)),dk,verso([.44,.047,-.19],[0,1,-.15]));
  // pinza posteriore
  const pinza=(...a)=>pinzaF(N,lo,...a);
  pinza(A,.1,O.R[1]+.045,.064,-1.1,K.pz);
  // ===== scarico: collettore, fascette, corpo, paracalore, staffa, uscita cava =====
  const canna=P=>{const L=P.length-1,tt=P.map((p,i)=>[i,...p]),V=(v,k)=>tab(tt,v*L,k);return(v,a,dr=0)=>{const e=.004,d=new THREE.Vector3(V(v+e,1)-V(v-e,1),V(v+e,2)-V(v-e,2),V(v+e,3)-V(v-e,3)).normalize(),A1=new THREE.Vector3(0,0,1).cross(d).normalize(),B1=d.clone().cross(A1),r=V(v,4)+dr;return[V(v,1)+(A1.x*Math.cos(a)+B1.x*Math.sin(a))*r,V(v,2)+(A1.y*Math.cos(a)+B1.y*Math.sin(a))*r,V(v,3)+(A1.z*Math.cos(a)+B1.z*Math.sin(a))*r]}};
  {const TB=K.TB,SI=K.SI,F1=canna(TB),F2=canna(SI),giro=(F,n,v0,v1,m,dr=0)=>surf(N(n),N(m),(u,v)=>F(mix(v0,v1,v),u*Math.PI*2,dr));
    A.metal.add(giro(F1,18,0,1,22),K.col[0]);A.metal.add(giro(F2,28,0,1,26),K.col[1]);
    const fasc=(F,v,w,col='#b7bcc0')=>{A.metal.add(griglia([[-w,.0002],[-w,.0028],[w,.0028],[w,.0002]].map(([d,r])=>Array.from({length:N(28)+1},(_,i)=>F(v+d,i/N(28)*Math.PI*2,r)))),col);if(!lo){const p=F(v,2.2,.008),q1=F(v,2.2,.02);A.metal.add(tornio([[.005,-.012],[.005,.012],[.0032,.012],[.003,.009],[0,.009]],8),'#d4d8db',verso(p,U3.cr(U3.uni(U3.sub(q1,p)),U3.uni(U3.sub(F(v+.02,2.2),F(v-.02,2.2))))))}};
    fasc(F1,.9,.022);fasc(F2,.3,.011);fasc(F2,.86,.011);
    const par=pan((s,t)=>F2(mix(.36,.8,s),mix(.95,2.95,t),.007),{nu:N(16),nv:N(10),c:p=>[p[0],p[1],.12],b:.002,g:0,sp:.005,nofl:1,ht:[[0,0],[.3,0],[.34,.003],[.66,.003],[.7,0],[1,0]]});A.plast.add(par.g,'#101113');if(!lo)for(let i=0;i<4;i++)A.metal.add(pan((s,t)=>par.Q(.2+i*.17+s*.05+(t-.5)*.06,mix(.42,.58,t),.0008),{nu:2,nv:3,g:0,b:.0008,sp:.001,nofl:1}).g,'#8b9095');for(const a of[.05,.95])for(const t of[.12,.88])vite(A,par,a,t,.0045);
    scritta(A.dec,par,.52,.2,.0,.0,'mal',1,1,1);
    // uscita cava
    const a=SI.at(-2),b=SI.at(-1),d=U3.uni([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);A.metal.add(tornio([[.052,0],[.05,.008],[.04,.013],[.034,.013],[.034,.038],[.0325,.041],[.0295,.041],[.0285,.037],[.0285,-.018]],lo?12:26),'#c3c8cc',verso(b.slice(0,3),d));A.plast.add(tornio([[.0272,.034],[.026,-.02],[0,-.02]],lo?12:26),'#040404',verso(b.slice(0,3),d));
    // staffa verso il telaio
    const p0=F2(.55,-.9,0),st=pan((s,t)=>[mix(p0[0]-.005,K.st[0],s)+(t-.5)*mix(.03,.05,s),mix(p0[1]+.0,K.st[1],s)+(t-.5)*.012,mix(p0[2],K.st[2],s)],{nu:4,nv:2,g:0,b:.0015,sp:.006,nofl:1,c:()=>[.2,.3,.2]});A.metal.add(st.g,'#2a2d30');vite(A,st,.12,.5,.006)}
  if(tb)geoTurbo(A.metal,O,.72,.27,O.mari[0],lo,N);
  // ===== sterzo: origine a terra sotto il perno anteriore =====
  const W=O.wb,R0=O.R[0],[pr,a0,a1,pw]=O.par,cR=p=>[0,R0,0];
  const pf=posa(Z,'v1',(s,t)=>{const th=mix(a0,a1,s)*Math.PI/180,a=(t*2-1)*Math.PI/2,k=Math.sin(Math.PI*Math.min(1,.18+s*.9)),r=pr+.02*k-.045*Math.pow(Math.abs(Math.sin(a)),3);return[Math.cos(th)*r,R0+Math.sin(th)*r,pw*(.72+.28*k)*sp(Math.sin(a),.8)]},{nu:26,nv:18,c:cR,sp:.004,g:0,b:.0018,nofl:1,ht:[[0,0],[.3,0],[.34,.0045],[.66,.0045],[.7,0],[1,0]],sfuma:.3});
  Z.plast.add(surf(N(20),N(10),(u,v)=>pf.Q(mix(.03,.97,u),mix(.03,.97,v),-.0045)),'#0a0b0c');for(const s of[1,-1])scritta(Z.dec,pf,.5,.5+s*.3,.15,.0375,'yaf',-s,s,lo);
  const[fx,fy,fz]=O.forc;
  for(const s of[-1,1]){const P0=[-.012,R0,s*fz],P1=[fx-W,fy,s*fz],d=U3.uni(U3.sub(P1,P0)),l=U3.len(U3.sub(P1,P0)),V=verso(P0,d);
    if(m5){Z.metal.add(tornio([[.019,.0],[.0265,.02],[.0265,l*.3],[.0285,l*.31],[.0285,l*.43],[.025,l*.44],[.018,l*.445]],N(20)),'#a4a8ac',V);Z.metal.add(tornio([[.0185,l*.43],[.0185,l*.98]],N(16)),'#d9dcdf',V);Z.gomma.add(tornio([[.0185,l*.437],[.024,l*.44],[.0225,l*.465],[.0187,l*.47]],N(14)),'#0d0e0f',V)}else{Z.metal.add(tornio([[.0165,.02],[.0165,l*.5]],N(16)),'#d9dcdf',V);Z.metal.add(tornio([[.018,l*.44],[.0265,l*.445],[.0275,l*.46],[.0275,l*.485],[.025,l*.49],[.0255,l*.62],[.0265,l*.63],[.0265,l*.97],[.022,l]],N(20)),O.forc[4],V);Z.gomma.add(tornio([[.0168,l*.425],[.021,l*.428],[.022,l*.442],[.018,l*.445]],N(14)),'#0d0e0f',V)}
    Z.metal.add(loft([[-.03,.02,-.02,.018],[-.01,.03,-.026,.023],[.05,.026,-.024,.022],[.075,.017,-.017,.018]],3.5,N(14),N(8)),'#34373b',V.clone().multiply(M(0,0,0,0,0,Math.PI/2)));
    Z.metal.add(tornio([[.013,0],[.013,.008],[.01,.01],[.007,.01],[.006,.005],[0,.005]],N(12)),'#c9ced2',verso([-.005,R0,s*(fz+.02)],[0,0,s]));
    if(O.disc<2&&s>0)Z.metal.add(tubo([[-.03,R0+.045,s*(fz-.002),.009],[-.05,R0+.052,s*.08,.008]],6),sc);else{pinza(Z,-.088,R0+.078,s*.064,.98,K.pz);Z.metal.add(tubo([[-.03,R0+.045,s*(fz-.002),.009],[-.06,R0+.06,s*.078,.008]],N(8)),'#34373b')}
    const q0=pf.Q(.62,.5+s*.36,-.004);const q1=[P0[0]+d[0]*l*.47+.02,P0[1]+d[1]*l*.47,s*fz];Z.plast.add(pan((a,t)=>[mix(q0[0],q1[0],a)+(t-.5)*d[0]*mix(.016,.034,a),mix(q0[1],q1[1],a)+(t-.5)*d[1]*mix(.016,.034,a),mix(q0[2],q1[2],a)],{nu:3,nv:2,g:0,b:.0015,sp:.005,nofl:1,c:()=>[0,.6,0]}).g,blk);
    if(O.disc<2&&s>0)continue;
    // tubo freno: dalla pinza alla forcella, poi dentro il muso
    Z.gomma.add(tubo([[-.105,R0+.105,s*.07,.0036],[-.135,R0+.17,s*.078,.0036],[P0[0]+d[0]*l*.55-.026,P0[1]+d[1]*l*.55,s*(fz+.012),.0036],[P0[0]+d[0]*l*.95-.03,P0[1]+d[1]*l*.95,s*fz*.9,.0036]],N(6)),'#0b0b0c');
    if(!lo)Z.metal.add(tornio([[.0065,-.004],[.0065,.004],[0,.004]],8),'#c9a23a',verso([-.105,R0+.108,s*.07],[0,1,0]))}
  Z.metal.add(tornio([[.0105,-fz-.02],[.0105,fz+.02]],N(12)),'#cfd3d6',verso([0,R0,0],[0,0,1]));Z.metal.add(loft([[-.035,.018,-.018,fz+.03],[0,.024,-.024,fz+.034],[.03,.016,-.016,fz+.028]],5,N(16),N(6)),sc,M(fx-W,fy-.01,0));
  // manubrio, manopole, leve, pompe
  manubrio(Z,O.pil.g,W,N,lo,sc);
  return geoCache[key]={corpo:chiudi(A),sterzo:chiudi(Z)}}
function geoTurbo(G,O,X,Y,S0,lo,N){const Z=.25;
  G.add(tornio([[.026,-.03],[.034,-.026],[.034,.0],[.03,.012],[.034,.028],[.031,.034],[.025,.028],[.02,-.01],[0,-.012]],N(24)),'#d9dde0',verso([X,Y,Z+.012],[0,0,1]));
  const chi=(z,r,c)=>G.add(surf(N(30),N(12),(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI*2,k=.62+.38*u,q=r*k;return[X+Math.cos(a)*(.05+Math.cos(b)*q),Y+Math.sin(a)*(.05+Math.cos(b)*q),z+Math.sin(b)*q]}),c);chi(Z,.03,'#c4c8cc');chi(Z-.075,.028,'#7a5a42');G.add(tornio([[.03,-.03],[.026,0],[.03,.03]],N(16)),'#6d7276',verso([X,Y,Z-.037],[0,0,1]));
  const fx=O.sh[1][1];G.add(tubo([[X,Y+.055,Z-.01,.021],[X+.14,Y+.05,Z+.005,.021],[X+.32,Y+.02,.21,.021],[fx-.02,.3,.1,.021]],N(12)),'#b9bec3');G.add(tubo([[S0[0],S0[1]-.03,S0[2],.022],[X-.08,Y-.02,.16,.022],[X,Y-.03,Z-.08,.024]],N(12)),'#8a6a50');
  if(!lo)for(const[x,y,z]of[[X+.03,Y+.056,Z-.008],[X+.27,Y+.029,.222]])G.add(tornio([[.0212,-.006],[.0235,-.006],[.0235,.006],[.0212,.006]],18),'#e2e5e7',verso([x,y,z],[1,-.15,-.1]));
  const c=[fx+.03,.355,0];G.add(piatto(c,[0,0,1],[-.08,1,0],.24,.17,{c:()=>[1,.35,0],b:.003,sp:.03}).g,'#aeb4b9');if(!lo)for(let i=0;i<10;i++)G.add(box(.004,.003,.225),'#6d7378',M(c[0]+.002,.283+i*.016,0));for(const s of[1,-1])G.add(tornio([[.018,-.075],[.022,-.07],[.022,.07],[.018,.075],[0,.075]],N(12)),'#9aa0a5',verso([c[0]-.015,.355,s*.122],[-.08,1,0]))}
// ruote rifinite: gomma con battistrada, canale, razze smussate, dischi forati
function ruotaFine(fr,lo,mo){const key='F'+fr+lo+mo;if(wheelG[key])return wheelG[key];const MO=MAXI[mo]||PIC[mo],R=MO.R[fr?0:1],w=MO.w[fr?0:1],rr=MO.rr,n=lo?24:44,T=new Geo(),C=new Geo(),B=new Geo(),asse=M(0,0,0,Math.PI/2);
  const lat=(pr,s=n)=>tornio(pr,s),pt=[];for(let i=0;i<=10;i++){const a=(i/10*2-1)*1.18;pt.push([R-.052+.052*Math.pow(Math.cos(a*.98),.62),w*Math.sin(a)/Math.sin(1.18)*.985])}T.add(lat(pt),'#1b1c1d',asse);
  for(const s of[1,-1]){const a=pt.at(s>0?-1:0);B.add(lat([[a[0],s*w*.985],[a[0]-.008,s*w*1.0],[mix(rr,a[0],.62),s*w*.985],[mix(rr,a[0],.55),s*w*.998],[mix(rr,a[0],.3),s*w*.93],[rr+.004,s*w*.8],[rr-.004,s*w*.76]]),'#17181a',asse)}
  C.add(lat([[rr+.003,-w*.8],[rr+.004,-w*.74],[rr-.006,-w*.7],[rr-.012,-w*.5],[rr-.02,-w*.3],[rr-.022,0],[rr-.02,w*.3],[rr-.012,w*.5],[rr-.006,w*.7],[rr+.004,w*.74],[rr+.003,w*.8]]),null,asse);
  const rz=MO.rz||1,cu=MO.cu??.35,sez=rr>.17?[[.024,.026,.031],[.055,.0175,.024],[.11,.0125,.0165],[rr-.045,.014,.0165],[rr-.017,.023,.024]]:[[.024,.024,.028],[rr*.36,.017*rz,.022],[rr*.6,.0135*rz,.0165],[rr*.8,.0145*rz,.0165],[rr-.014,.022*rz,.024]];
  for(let i=0;i<MO.raz;i++){const a0=i*Math.PI*2/MO.raz,R1=sez.map(([r,h,t])=>{const a=a0+cu*(r/rr)*(r/rr),c=Math.cos(a),d=Math.sin(a);return[[h,t*.4],[h*.5,t],[-h*.5,t],[-h,t*.4],[-h,-t*.4],[-h*.5,-t],[h*.5,-t],[h,-t*.4],[h,t*.4]].map(([y,z])=>[c*r-d*y,d*r+c*y,z])});C.add(netta(griglia(R1)))}
  C.add(lat([[.0,.036],[.026,.036],[.031,.032],[.034,.02],[.034,-.02],[.031,-.032],[.026,-.036],[0,-.036]],lo?16:28),null,asse);
  if(!lo)C.add(tornio([[.0035,0],[.0045,.012],[.003,.022],[0,.022]],8),null,verso([(rr-.02)*Math.cos(.42),(rr-.02)*Math.sin(.42),.012],[-Math.cos(.42),-Math.sin(.42),.5]));
  const met=new Geo(),ro=MO.dr||(fr?.134:.12),ri=ro-.044,dz=MO.dz||.064,lati=fr?(MO.disc<2?[-1]:[-1,1]):MO.dr?[]:[1];if(!fr&&MO.dr)met.add(tornio([[.03,-.034],[.078,-.034],[.084,-.028],[.084,-.012],[.05,-.004],[.03,-.004]],lo?16:30),'#8b9095',asse);
  for(const s of lati){const z=s*dz-.002;if(lo)met.add(new THREE.RingGeometry(ri,ro,36,1),'#c3c8cc',M(0,0,z+.002));else{const sh=new THREE.Shape();const giro=(p,q,n)=>p.setFromPoints(Array.from({length:n},(_,i)=>new THREE.Vector2(Math.cos(i/n*6.28319)*q,Math.sin(i/n*6.28319)*q)));giro(sh,ro,44);const h0=new THREE.Path();giro(h0,ri,30);sh.holes.push(h0);for(let r=0;r<3;r++)for(let i=0;i<13;i++){const a=i/13*Math.PI*2+r*.16,h=new THREE.Path();h.absarc(Math.cos(a)*(ri+.011+r*.011),Math.sin(a)*(ri+.011+r*.011),.0031,0,Math.PI*2,true);sh.holes.push(h)}met.add(new THREE.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false,curveSegments:3}),'#c3c8cc',M(0,0,z))}
    for(let i=0;i<5;i++){const a=i*Math.PI*.4+.2,c=Math.cos(a),d=Math.sin(a);met.add(netta(griglia([[.03,.013,.006],[ri*.6,.007,.004],[ri+.006,.011,.0045]].map(([r,h,t])=>[[h,t],[-h,t],[-h,-t],[h,-t],[h,t]].map(([y,k])=>[c*r-d*y,d*r+c*y,z+.002+k])))),'#2c2f33');met.add(tornio([[.0065,-.007],[.0065,.007],[.004,.0085],[0,.0085]],lo?6:10),'#b98a22',verso([c*(ri+.003),d*(ri+.003),z+.002],[0,0,s]))}}
  const bd=B.build();uvCassa(bd,16);return wheelG[key]={tyre:T.build(),fianco:bd,rim:C.build(),met:met.build()}}
function atlasFine(look,size){const cv=document.createElement('canvas');cv.width=cv.height=size;const x=cv.getContext('2d'),K=size/1024,[c1,c2,c3]=look.c;x.scale(K,K);
  const r=(k,f)=>{const a=AD[k].map(v=>v*1024);x.save();x.beginPath();x.rect(...a);x.clip();x.translate(a[0]+a[2]/2,a[1]+a[3]/2);f(a[2],a[3]);x.restore()},pl=lum(c1)>.7&&lum(c2)>.7?'#ffd400':'#ffffff',tx=(k,t,h,c,o)=>r(k,(W)=>pathText(x,t,0,3,h,c,{max:W*.9,...o}));
  const num=k=>r(k,(W,H)=>{x.fillStyle=pl;x.beginPath();x.ellipse(0,0,W*.46,H*.46,0,0,7);x.fill();x.lineWidth=5;x.strokeStyle='rgba(20,22,25,.8)';x.stroke();pathText(x,String(look.num),0,5,150,'#111',{max:W*.72})});num('num');num('nuf');
  const m5=look.f==='tmax500';tx('tmax','TMAX',112,inkOn(c1),{sx:1.7});if(m5)tx('cc','500',112,'#d3151d',{sx:1.25,st:'#fff'});else tx('cc','560',112,inkOn(c2),{sx:1.25});tx('mal','MALOSSI',104,inkOn(c1),{sx:1.5});tx('yam','YAMAHA',104,inkOn(m5?c1:c3),{sx:1.6});tx('mas','MALOSSI',104,inkOn(c3),{sx:1.5});tx('yaf','YAMAHA',104,inkOn(c1),{sx:1.6});
  r('cru',(W,H)=>{x.fillStyle='#0a0f14';x.fillRect(-W/2,-H/2,W,H);if(m5){for(const[a,q,t]of[[-78,50,'km/h'],[30,44,'giri']]){x.fillStyle='#eef0ea';x.beginPath();x.arc(a,0,q,0,7);x.fill();x.strokeStyle='#15171a';x.lineWidth=4;for(let i=0;i<9;i++){const g=2.4+i*.56;x.beginPath();x.moveTo(a+Math.cos(g)*q*.92,Math.sin(g)*q*.92);x.lineTo(a+Math.cos(g)*q*.74,Math.sin(g)*q*.74);x.stroke()}x.strokeStyle='#d3151d';x.lineWidth=5;x.beginPath();x.moveTo(a,0);x.lineTo(a+Math.cos(2.4)*q*.8,Math.sin(2.4)*q*.8);x.stroke();pathText(x,t,a,q*.5,17,'#333',{})}x.fillStyle='#22c04a';x.fillRect(90,-34,16,12);x.fillStyle='#ff8a1f';x.fillRect(90,-8,16,12);x.fillStyle='#2a6cff';x.fillRect(90,18,16,12);return}x.strokeStyle='#ff5a2a';x.lineWidth=7;x.beginPath();x.arc(-62,18,48,Math.PI,Math.PI*1.75);x.stroke();x.strokeStyle='#3a4650';x.beginPath();x.arc(-62,18,48,Math.PI*1.75,Math.PI*2);x.stroke();pathText(x,'0',-62,20,52,'#eef4f8',{});pathText(x,'km/h',-62,48,18,'#8fa0ac',{});pathText(x,'N',42,-18,54,'#8df06a',{});pathText(x,'25°  12:46',46,34,26,'#cfdbe3',{max:110})});
  r('tar',(W,H)=>{x.strokeStyle='#1b2a55';x.lineWidth=4;x.strokeRect(-W*.46,-H*.46,W*.92,H*.92);x.fillStyle='#1f3f9c';x.fillRect(-W*.46,-H*.46,26,H*.92);pathText(x,'MZ',14,-42,88,'#15171a',{max:W*.6});pathText(x,(m5?'500':'560')+String(look.num).padStart(2,'0'),14,50,88,'#15171a',{max:W*.72})});
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

// ===================== Pilota rifinito =====================
// Arti in metri con pieghe della tuta vicino a gomiti, ginocchia e vita. Asse y lungo l'arto, x verso il fronte.
function pilotaFine(sc,look){const lo=sc.o.lo,N=n=>Math.max(4,Math.round(n*(lo?.42:.74))),[c1,c2,c3]=look.c,cA=c1,cB=lum(c2)>.9&&lum(c1)>.9?'#222222':c2,K='#141416',G=matF(),g=sc.rider=new THREE.Group();sc.body.add(g);sc.PF={};
  const arto=(T,L,o={})=>surf(N(o.nu||18),N(o.nv||22),(u,v)=>{const V=mix(T[0][0],T.at(-1)[0],v),a=u*Math.PI*2,f=(o.pie||[]).reduce((s,[c,w,k])=>s+k*Math.exp(-Math.pow((V-c)/w,2))*Math.sin((V-c)*62+1.6*Math.cos(a))*.55,0),r=1+(o.r||0)*0+f,e=o.e||0;return[tab(T,V,3)+Math.cos(a)*(tab(T,V,1)*r+e),V*L,Math.sin(a)*(tab(T,V,2)*r+e)]});
  // pezza applicata: settore a0..a1 davanti, da v0 a v1
  const pezza=(T,L,v0,v1,a0,a1,e)=>pan((s,t)=>{const V=mix(v0,v1,s),k=Math.pow(1-Math.pow(Math.abs(s*2-1),3.2),.45)*.94+.06,a=(a0+a1)/2+(a1-a0)*(t-.5)*k;return[tab(T,V,3)+Math.cos(a)*(tab(T,V,1)+e),V*L,Math.sin(a)*(tab(T,V,2)+e)]},{nu:N(8),nv:N(8),g:0,b:.003,sp:.006,nofl:1,c:p=>[0,p[1],0]}).g;
  const me=(n,b,mt=G.tuta)=>{const q=b.build();if(mt===G.tuta)uvCassa(q,3.2);const m=new THREE.Mesh(q,mt);m.castShadow=true;g.add(m);(sc.geoP=sc.geoP||[]).push(q);return sc.PF[n]=m},B=()=>new Geo();
  const TT=[[-.24,.02,.03,-.01],[-.2,.075,.105,-.012],[-.08,.112,.152,-.012],[.08,.112,.152,-.01],[.3,.1,.134,.004],[.55,.112,.15,.0],[.76,.112,.178,-.012],[.9,.088,.165,-.016],[.97,.066,.105,-.01],[1.03,.05,.058,-.002],[1.06,.03,.032,.0]],Lt=.5;
  {const b=B();b.add(arto(TT,Lt,{nu:26,nv:34,pie:[[.24,.09,.03],[.02,.06,.02]]}),cA);for(const s of[1,-1])b.add(pan((u,v)=>{const V=mix(.1,.84,u),a=s*mix(1.05,2.0,v);return[tab(TT,V,3)+Math.cos(a)*(tab(TT,V,1)+.004),V*Lt,Math.sin(a)*(tab(TT,V,2)+.004)]},{nu:N(14),nv:N(6),g:0,b:.003,sp:.006,nofl:1,c:p=>[0,p[1],0]}).g,cB);
    b.add(arto([[.98,.05,.06,-.004],[1.01,.064,.071,-.002],[1.1,.06,.064,.006],[1.13,.054,.058,.01],[1.26,.05,.052,.02]],Lt,{nv:7}),K);b.add(surf(N(14),N(14),(u,v)=>{const a=(u-.5)*2.2+Math.PI,k=Math.sin(Math.PI*v),V=mix(.62,1.12,v);return[tab(TT,V,3)+Math.cos(a)*(tab(TT,V,1)+.034*k),V*Lt,Math.sin(a)*(tab(TT,V,2)*.55+.006)]}),cA);me('torso',b)}
  const UA=[[-.2,.012,.012,0],[-.15,.05,.05,0],[0,.068,.066,0],[.2,.06,.058,.002],[.5,.052,.05,.004],[.85,.048,.046,0],[1,.047,.045,-.002],[1.1,.038,.036,-.002],[1.16,.01,.01,0]],FA=[[-.14,.01,.01,0],[-.08,.036,.036,0],[0,.047,.046,0],[.25,.049,.046,0],[.6,.041,.038,0],[.88,.034,.032,0],[1,.032,.03,0]];
  const TH=[[-.16,.02,.02,0],[-.1,.07,.075,0],[0,.092,.092,-.005],[.25,.092,.088,.004],[.6,.077,.072,.005],[.88,.064,.06,.002],[1,.057,.053,-.004],[1.07,.046,.043,-.006],[1.12,.012,.012,0]],SH=[[-.1,.012,.012,0],[-.06,.046,.046,0],[0,.061,.057,.002],[.2,.061,.059,-.01],[.42,.057,.055,-.014],[.7,.046,.045,-.006],[1,.041,.04,0]];
  for(const k of'LR'){const s=k==='R'?1:-1;let b=B();b.add(arto(UA,.29,{pie:[[.9,.13,.05],[.12,.1,.03]]}),cA);b.add(pezza(UA,.29,-.08,.3,s*.4,s*2.7,.005),cB);me('ua'+k,b);
    b=B();b.add(arto(FA,.245,{pie:[[.1,.12,.05]]}),cB);b.add(pezza(FA,.245,-.03,.3,2.2,4.1,.006),K);b.add(arto([[.66,.044,.042,0],[.7,.049,.047,0],[.96,.041,.039,0],[1,.034,.032,0]],.245,{nv:6}),K);me('fa'+k,b);
    b=B();b.add(arto(TH,.44,{pie:[[.8,.09,.03],[.1,.1,.03]]}),cA);b.add(pezza(TH,.44,.15,.8,s*.95,s*2.1,.004),cB);me('th'+k,b);
    b=B();b.add(arto(SH,.43,{pie:[[.12,.1,.035]]}),cB);b.add(pezza(SH,.43,-.03,.24,-.95,.95,.009),K);b.add(arto([[.5,.056,.055,-.012],[.53,.064,.062,-.012],[.75,.055,.054,-.006],[1,.05,.049,0],[1.08,.046,.045,.004]],.43,{nv:10}),K);if(!lo)b.add(pezza([[.5,.064,.062,-.012],[.75,.055,.054,-.006],[1,.05,.049,0]],.43,.56,.96,-.35,.35,.004),'#3a3c40');me('sh'+k,b);
    // stivale: tomaia, suola, puntale. Origine alla caviglia, suola a -.09
    b=B();b.add(loft([[-.07,.0,-.07,.022],[-.055,.03,-.082,.035],[-.01,.045,-.082,.041],[.05,.02,-.082,.043],[.11,-.018,-.082,.045],[.165,-.034,-.082,.042],[.195,-.05,-.08,.03],[.203,-.062,-.076,.012]],3,N(18),N(16)),K);b.add(loft([[-.076,-.066,-.092,.03],[-.06,-.072,-.095,.039],[-.01,-.074,-.093,.041],[.05,-.074,-.091,.045],[.12,-.074,-.091,.049],[.17,-.073,-.09,.045],[.205,-.07,-.086,.022]],5,N(16),N(10)),'#2b2c2f');b.add(loft([[.13,-.022,-.07,.047],[.17,-.031,-.072,.044],[.2,-.046,-.073,.029],[.207,-.06,-.072,.01]],3,N(14),N(6)),'#33353a');me('bt'+k,b);
    // guanto chiuso sulla manopola: asse z = manopola, polso dietro
    b=B();b.add(loft([[-.088,.03,-.018,.03],[-.06,.036,-.012,.036],[-.025,.043,.004,.043],[.008,.04,.014,.043],[.02,.031,.018,.038]],3,N(16),N(10)),K);for(let i=0;i<4;i++){const z=-.033+i*.022,r=.0112-(i===0||i===3?.0012:0),f=(a,q)=>[Math.cos(a)*q,Math.sin(a)*q,z,r];b.add(tubo([f(1.75,.031),f(1.05,.0315),f(.35,.03),f(-.35,.0295),f(-1.05,.0285),[...f(-1.6,.0275).slice(0,3),r*.55]],N(9)),i%2?'#1b1b1e':K)}
    b.add(tubo([[-.045,.0,-s*.034,.0125],[-.02,-.022,-s*.044,.0118],[.008,-.027,-s*.038,.0105],[.022,-.02,-s*.026,.006]],N(9)),K);if(!lo)b.add(loft([[-.03,.05,.036,.03],[-.012,.0535,.036,.036],[.012,.049,.034,.034],[.02,.04,.032,.026]],4,14,6),'#3a3c40');me('gl'+k,b)}
  // casco: calotta con mentoniera, visiera, prese d'aria
  const Cs=(th,ph,e=0)=>{const c=Math.cos(th),s=Math.sin(th),y=Math.cos(ph),r=Math.sin(ph),fr=liscia(.15,.9,c),dn=liscia(-.05,-.55,y),kx=.151+(fr*dn*.022)-(1-fr)*.002,kz=.127-.012*dn;return[c*r*(kx+e)*(1+.05*dn),y*(.138+e)-(fr*dn*.012),s*r*(kz+e)]},cC=()=>[0,0,0],b=B();
  b.add(surf(N(40),N(26),(u,v)=>Cs(u*Math.PI*2,v*Math.PI*.79)),c2);
  b.add(pan((s,t)=>{const k=Math.abs(s*2-1),h=.31*Math.pow(1-Math.pow(k,4),.4)*.9+.03;return Cs(mix(-1.15,1.15,s),1.5+k*k*.05+h*(t*2-1),.003)},{nu:N(26),nv:N(9),g:0,b:.002,sp:.005,nofl:1,c:cC}).g,'#090b10');b.add(pan((s,t)=>{const q=mix(-.42,.42,t),a=mix(-1.1,1.25,s),p=Cs(0,Math.abs(a));return Cs(a<0?Math.PI-q*0:0,Math.abs(a),.0025).map((v,i)=>i===2?q*.13*Math.cos(q):v-(i===1?q*q*.02:0))},{nu:N(18),nv:N(6),g:0,b:.0015,sp:.004,nofl:1,c:cC}).g,cA);
  for(const s of[1,-1]){b.add(pan((u,t)=>Cs(s*mix(.9,2.9,u),mix(1.78,2.02,t),.0025),{nu:N(12),nv:N(4),g:0,b:.0015,sp:.004,nofl:1,c:cC}).g,cA);b.add(tornio([[.019,-.002],[.019,.004],[.015,.007],[0,.007]],N(16)),'#1a1b1e',verso(Cs(s*1.32,1.5,.002),[.1,0,s]))}
  b.add(loft([[-.185,.052,.044,.05],[-.16,.082,.05,.062],[-.11,.106,.07,.06],[-.06,.12,.1,.04]],3.4,N(14),N(8)),cA);b.add(pan((s,t)=>Cs(mix(-.3,.3,s),mix(2.02,2.2,t),.002),{nu:4,nv:3,g:0,b:.0015,sp:.004,nofl:1,c:cC}).g,'#1a1b1e');me('testa',b,G.casco);sc.head=sc.PF.testa;sc.pose(0,0,0)}
const _mb=new THREE.Matrix4();
function posaFine(sc,tuck,lean,steer){const l=clamp(lean/.85,-1,1),V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=sc.mx.pil,H=sc.PF,hip=V(PI.h[0]-.035*tuck,PI.h[1],l*.09),neck=V(hip.x+.225+.2*tuck,hip.y+.445-.135*tuck,l*.17+clamp(steer,-.5,.5)*.12);
  const orienta=(m,a,d,fr)=>{const Y=d.clone().normalize(),X=fr.clone().addScaledVector(Y,-fr.dot(Y)).normalize(),Zz=X.clone().cross(Y);_mb.makeBasis(X,Y,Zz);m.quaternion.setFromRotationMatrix(_mb);m.position.copy(a)};
  const asse=neck.clone().sub(hip),up=asse.clone().normalize();orienta(H.torso,hip,asse,V(1,-.4,-steer*.5));
  H.testa.position.copy(neck).add(V(.062+.02*tuck,.148-.012*tuck,l*.03));H.testa.rotation.set(-l*.35,-l*.3,-.1+.14*tuck);
  const ik=(a,b,l1,l2,pole)=>{const d=b.clone().sub(a),L=clamp(d.length(),.06,l1+l2-.002);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[a.clone().addScaledVector(d,x).addScaledVector(p,h),p]};
  for(const[s,k]of[[-1,'L'],[1,'R']]){
    const g=V(PI.g[0]-sc.wb,PI.g[1],s*PI.g[2]).applyAxisAngle(_up,-steer).add(V(sc.wb,0,0)),po=g.clone().add(V(-.078,.012,-s*.004)),sh=hip.clone().addScaledVector(up,.415).add(V(.0,0,s*.172)),rag=po.clone().sub(sh),ecc=rag.length()-.53;if(ecc>0)sh.addScaledVector(rag.normalize(),ecc);const [el,p1]=ik(sh,po,.29,.245,V(-.42,-.2,s*.95));
    orienta(H['ua'+k],sh,el.clone().sub(sh),p1.clone().negate());orienta(H['fa'+k],el,po.clone().sub(el),p1.clone().negate());
    H['gl'+k].position.copy(g);H['gl'+k].rotation.set(0,-steer,0);
    const ins=Math.max(0,l*s),ft=V(PI.f[0]-.04*ins,PI.f[1],s*(PI.f[2]+.015*ins)),hp=V(hip.x+.02,hip.y-.045,hip.z+s*.088),[kn,p2]=ik(hp,ft,.44,.43,V(.9,.5,s*(.1+1.5*ins)));
    orienta(H['th'+k],hp,kn.clone().sub(hp),p2);orienta(H['sh'+k],kn,ft.clone().sub(kn),p2);H['bt'+k].position.copy(ft);H['bt'+k].rotation.set(0,-s*.1,0)}}

// ===================== SH 300 e scooter piccoli, versione rifinita =====================
// Pannelli ritagliati dalle superfici originali con le stesse coordinate di texture: colori, numeri e sponsor non cambiano.
// Fari, frecce e griglie sono fori veri: la sagoma in FORI toglie la vernice dalla texture e guida l'incavo in 3D.
const PIC={};
{const pil={h:[.22,.955],g:[PX(812),PY(142),.285],f:[.6,.42,.135]},b={wb:WB,pic:1,disc:1,dr:.1,dz:.045,fx:0,pil};
 PIC.zip={...b,R:[.207,.211],w:[.05,.06],rr:.127,raz:5,rz:1.35,cu:.9};
 const X={sfera:{rz:2.6,cu:0},free:{rz:.95,cu:.1},scarabeo:{rz:.95,cu:0},runner:{rz:1.7,cu:.35}};
 for(const k in X){const F=FORME[k];PIC[k]={...b,R:F.R,w:F.w,fx:F.fx,raz:F.raz,rr:F.R[0]-(k==='runner'?.083:k==='sfera'?.08:.062),...X[k]}}}
Object.assign(MAXI.sh300,{pic:1,cu:.12});MAXI.sh300.pil.f=[.84,.405,.14];
// sagome [z,quota] nelle stesse unità delle livree (pixel per i piccoli, metri per l'SH). t: tipo, l: parabole [z,quota,raggio]
const FORI={
 1:[{P:[[.014,286],[.03,281],[.07,281],[.116,284],[.108,300],[.06,342],[.032,349],[.012,345],[.02,315]],t:'rete',mir:1},
  {P:[[0,392],[.03,390],[.075,374],[.125,376],[.14,392],[.132,418],[.1,440],[.05,446],[0,447],[-.05,446],[-.1,440],[-.132,418],[-.14,392],[-.125,376],[-.075,374],[-.03,390]],t:'faro',l:[[.072,410,.023],[-.072,410,.023]],scuro:1}],
 2:[{P:[[.03,252],[.07,238],[.095,236],[.09,250],[.06,262],[.035,266]],t:'rete',mir:1},{P:[[0,312],[.03,308],[.075,284],[.1,286],[.105,310],[.085,350],[.05,392],[.02,412],[0,415],[-.02,412],[-.05,392],[-.085,350],[-.105,310],[-.1,286],[-.075,284],[-.03,308]],t:'rete'},
  {P:[[.1,372],[.14,336],[.178,316],[.186,330],[.172,362],[.13,396],[.085,410],[.078,398]],t:'faro',l:[[.147,355,.019],[.114,384,.0155]],fr:[.168,338],mir:1}],
 runner:[{P:[[.012,392],[.05,356],[.11,322],[.165,318],[.17,342],[.13,376],[.07,404],[.02,414]],t:'faro',l:[[.06,383,.0245],[.11,353,.022]],fr:[.146,335],mir:1},{P:[[0,425],[.06,424],[.1,436],[.06,456],[0,462],[-.06,456],[-.1,436],[-.06,424]],t:'rete'}],
 scarabeo:[{P:[[.118,302],[.145,288],[.17,300],[.145,318]],t:'freccia',mir:1}],
 sfera:[{P:[[.094,270],[.148,256],[.172,284],[.13,306],[.092,294]],t:'freccia',mir:1},{r:'hb',P:[[0,132],[.066,132],[.078,136],[.076,172],[.064,176],[0,176],[-.064,176],[-.076,172],[-.078,136],[-.066,132]],t:'faro',l:[[0,154,.0295]],lar:1}],
 free:[{P:[[.108,296],[.142,290],[.152,306],[.118,316]],t:'freccia',mir:1},{r:'hb',P:[[0,130],[.044,130],[.055,134],[.053,168],[.042,172],[0,172],[-.042,172],[-.053,168],[-.055,134],[-.044,130]],t:'faro',l:[[0,151,.027]]}],
 sh300:[{P:[[.115,.715],[.175,.76],[.168,.808],[.127,.772]],t:'freccia',mir:1},{P:[[0,.425],[.085,.425],[.092,.4],[.08,.2],[.07,.19],[0,.19],[-.07,.19],[-.08,.2],[-.092,.4],[-.085,.425]],t:'rete'}]};
// contorno morbido chiuso, lo stesso usato dalle livree (curve per i punti medi)
function contorno(P,n){const m=P.length,o=[],k=Math.max(1,Math.round(n/m));for(let i=0;i<m;i++){const a=P[(i+m-1)%m],b=P[i],c=P[(i+1)%m],p=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=[(b[0]+c[0])/2,(b[1]+c[1])/2];for(let j=0;j<k;j++){const t=j/k,e=1-t;o.push([0,1].map(d=>e*e*p[d]+2*e*t*b[d]+t*t*q[d]))}}o.push(o[0]);return o}
const specP=P=>P.map(p=>[-p[0],p[1]]).reverse();
function atlasPic(look,size){const mo=look.f,sh=mo==='sh300',t=(sh?atlasMaxi:drawAtlas)(look,size),x=t.image.getContext('2d'),T=sh?MAXI.sh300.sh:SHIELD[mo],HB=FORME[mo]?.hb;x.save();x.setTransform(size,0,0,size,0,0);x.globalCompositeOperation='destination-out';
  for(const f of FORI[mo]||[])for(const P of f.mir?[f.P,specP(f.P)]:[f.P]){const a=AT[f.r||'sh'],y0=T[0][0],y1=T.at(-1)[0];x.beginPath();for(const[z,y]of contorno(P,40)){const u=f.r?.5-Math.asin(clamp(sp(z/tab(HB,y,3),1.25),-1,1))/Math.PI:.5-Math.asin(clamp(z/tab(T,y,3),-1,1))/Math.PI,v=f.r?(y-108)/128:sh?(y1-y)/(y1-y0):(y-206)/428;x.lineTo(a[0]+a[2]*u,a[1]+a[3]*v)}x.fill()}
  x.restore();return t}
const DP={tar:[0,0,.5,1],cru:[.5,0,.5,.5]};
function atlasTarga(look){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const x=cv.getContext('2d'),n={sh300:'300',runner:look.m==='runner125'?'125':'180'}[look.f]||'050';x.fillStyle='#eceeea';x.fillRect(0,0,256,256);x.strokeStyle='#1b2a55';x.lineWidth=5;x.strokeRect(8,8,240,240);x.fillStyle='#1f3f9c';x.fillRect(8,8,26,240);pathText(x,'MZ',142,84,92,'#15171a',{max:150});pathText(x,n+String(look.num).padStart(2,'0'),142,180,92,'#15171a',{max:186});
  x.fillStyle='#0d1013';x.fillRect(256,0,256,128);x.fillStyle='#eef0ea';x.beginPath();x.arc(362,64,56,0,7);x.fill();x.strokeStyle='#15171a';x.lineWidth=4;for(let i=0;i<10;i++){const g=2.4+i*.5;x.beginPath();x.moveTo(362+Math.cos(g)*51,64+Math.sin(g)*51);x.lineTo(362+Math.cos(g)*41,64+Math.sin(g)*41);x.stroke()}x.strokeStyle='#d3151d';x.lineWidth=6;x.beginPath();x.moveTo(362,64);x.lineTo(362+Math.cos(2.4)*44,64+Math.sin(2.4)*44);x.stroke();pathText(x,'km/h',362,96,18,'#333',{});for(const[c,y]of[['#22c04a',28],['#ff8a1f',56],['#2a6cff',84]]){x.fillStyle=c;x.fillRect(446,y,26,16)}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// molla elicoidale tra due punti
function molla(G,a,b,R,r,giri,col,lo){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();d.normalize();const X=new THREE.Vector3(0,0,1).cross(d).normalize(),Y=d.clone().cross(X),n=lo?Math.ceil(giri*.6):giri;G.add(surf(lo?3:5,n*(lo?7:11),(u,v)=>{const q=v*n*6.28319,e=u*6.28319,ra=R+Math.cos(e)*r,h=v*L+Math.sin(e)*r;return[0,1,2].map(k=>A.getComponent(k)+d.getComponent(k)*h+(X.getComponent(k)*Math.cos(q)+Y.getComponent(k)*Math.sin(q))*ra)}),col)}
function geoPic(look,lo,tb){const mo=look.f,sh=mo==='sh300',zip=!FORME[mo]&&!sh,f=mo,ro=look.r,key='P'+f+'_'+ro+(lo?'l':'')+(sh&&tb?'t':'');if(geoCache[key])return geoCache[key];
  const O=sh?MAXI.sh300:PIC[zip?'zip':mo],MO=FORME[f],A=gruppi(),Z=gruppi(),q=lo?.42:.86,N=n=>Math.max(4,Math.round(n*q)),blk='#17181a',dk='#232528',W=O.wb,run=mo==='runner';
  const posa=(G,grp,P,o={},col)=>{const p=pan(P,{...o,nu:N(o.nu||16),nv:N(o.nv||10)});G[grp].add(p.g,grp==='ver'?null:col||blk);for(const e of p.fl)G.plast.add(e,'#060607');return p};
  const vite=(G,p,s,t,r=.0046)=>{if(lo)return;G.metal.add(tornio([[r,-.001],[r*.86,.0026],[r*.5,.0026],[0,.0002]],8),'#a9aeb3',verso(p.Q(s,t,.0002),p.n(s,t)))};
  // ===== superfici di partenza =====
  const T=sh?O.sh:SHIELD[f],y0=T[0][0],y1=T.at(-1)[0],BU=sh?.9:BULGE[f],yv=v=>sh?y1+(y0-y1)*v:206+428*v,vy=y=>sh?(y1-y)/(y1-y0):(y-206)/428,rib=t=>.0048*(1-liscia(.5,.6,Math.abs(t)));
  const Sc=(t,v)=>{const y=yv(v),w=tab(T,y,3),a=t*Math.PI/2,z=w*Math.sin(a),cx=tab(T,y,1),ex=tab(T,y,2),c=Math.pow(Math.max(0,Math.cos(a)),BU),e=rib(t)*liscia(0,.12,v)*liscia(0,.12,1-v);return sh?[ex+(cx-ex)*c+e,y,z,(1-t)/2,v]:[PX(ex+(cx-ex)*c-tab(T,y,5)*Math.exp(-Math.pow(z/.095,4)))+e,PY(y),z,(1-t)/2,v]};
  const Si=(t,v)=>{const y=yv(v),w=tab(T,y,3)*.975,a=t*Math.PI/2,ex=tab(T,y,2);return sh?[ex-.012-.03*Math.cos(a),y,w*Math.sin(a)]:[PX(ex-(ex-tab(T,y,4))*Math.pow(Math.max(0,Math.cos(a)),.35)-1),PY(y),w*Math.sin(a)]};
  const FS=(z,y)=>Sc(Math.asin(clamp(z/tab(T,y,3),-.999,.999))*2/Math.PI,vy(y));
  const D=sh?null:BODY[ro],fl=pxS([[612,574,614,.166],[660,577,622,.172],[720,582,627,.174],[790,590,631,.172],[846,600,634,.165]]).map((s,i)=>[i,...s]);
  const mezzo=(S,n)=>{const T=S.map((r,i)=>[i,...r]),L=S.length-1;return(k,v,s)=>{const i=k*L,a=v*Math.PI,x=tab(T,i,1),t=tab(T,i,2),b=tab(T,i,3),w=Math.max(.002,tab(T,i,4)),y=(t+b)/2+(t-b)/2*sp(Math.cos(a),2/n),u=clamp((x-LATO[0])/(LATO[1]-LATO[0]),.002,.998);return[x,y,s*w*sp(Math.sin(a),2/n),s>0?u:1-u,clamp(1-(y-LATO[2])/(LATO[3]-LATO[2]),.002,.998)]}};
  const Bo=sh?mezzo(O.corpi[0],2.6):(s,v,g)=>{const tp=tab(D.top,s,1),bt=tab(D.bot,s,1),w=tab(D.w,s,1)*(1-.34*Math.pow(s,4)*(1-v)),xr=tab(D.rear,v,1),xf=tab(D.front,v,1),a=v*Math.PI,n=2/3.2;return[PX(xr+(xf-xr)*s),PY((tp+bt)/2-(bt-tp)/2*sp(Math.cos(a),n)),g*w*sp(Math.sin(a),n),g>0?s:1-s,v]};
  const Pe=sh?mezzo(O.corpi[1],3):(u,v,g)=>{const i=u*4,a=v*Math.PI,t=tab(fl,i,2),b=tab(fl,i,3),w=tab(fl,i,4);return[tab(fl,i,1),(t+b)/2+(t-b)/2*sp(Math.cos(a),.5),g*w*sp(Math.sin(a),.5),g>0?u:1-u,v]};
  const lat=g=>g>0?'br':'bl',cS=p=>[p[0]-.4,p[1],0],cP=p=>[p[0],p[1]-.02,0];
  // ===== incavi: cornice, parete, fondo, parabole, vetro =====
  const incavo=(G,F,f,P,o={})=>{const n=contorno(P,lo?16:f.l?36:26),c=[0,1].map(d=>n.slice(1).reduce((s,p)=>s+p[d],0)/(n.length-1)),ey=sh?.004:2.4,
      nor=(z,y)=>{const v=U3.uni(U3.cr(U3.sub(F(z+.004,y),F(z-.004,y)).slice(0,3),U3.sub(F(z,y+ey),F(z,y-ey)).slice(0,3)));return v[0]<0?v.map(e=>-e):v},pt=(z,y,d)=>U3.mad(F(z,y),nor(z,y),d),
      an=R=>griglia(R.map(([k,d])=>n.map(p=>{const z=c[0]+(p[0]-c[0])*k,y=c[1]+(p[1]-c[1])*k;return pt(z,y,d)}))),H=f.t==='freccia'?.011:f.t==='rete'?.02:.03;
    G.plast.add(an([[1.07,-.0015],[1.055,.0024],[1.02,.0028],[.985,.0012],[.97,-H*.5],[.955,-H]]),f.t==='faro'&&!f.scuro?'#2a2d31':'#101113');G.plast.add(an([[.96,-H],[.6,-H*1.04],[.3,-H*1.06],[.001,-H*1.06]]),f.t==='rete'?'#050506':'#07080a');
    if(f.t==='rete'){const st=sh?.026:lo?13:7,ys=n.map(p=>p[1]),a=Math.min(...ys),b=Math.max(...ys);for(let y=a+st*.7;y<b-st*.3;y+=st){const zs=[];for(let i=0;i<n.length-1;i++){const[p,q]=[n[i],n[i+1]];if((p[1]-y)*(q[1]-y)<0)zs.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]))}if(zs.length<2)continue;const l=Math.min(...zs),m=Math.max(...zs);if(m-l<.008)continue;G.metal.add(tubo([.02,.35,.65,.98].map(e=>[...pt(mix(l,m,e),y,-.006),sh?.0032:.0018]),4),sh?'#3a3e43':'#4a4f55')}return}
    if(f.t==='freccia'){G.luce.add(tubo([.25,.5,.75].map(e=>[...pt(c[0]+(P[2][0]-c[0])*(e*1.6-.8),c[1]+(P[2][1]-c[1])*(e*1.6-.8),-.006),.0042]),N(6)),'#e07d0c');G.lente.add(an([[1.0,-.003],[.985,.002],[.8,.0045],[.4,.006],[.001,.006]]),'#ff8a14');return}
    for(const[z0,y,rr]of f.l){const z=z0*Math.sign(o.s||1),nn=nor(z,y),ax=U3.uni([nn[0]*.5+.5,nn[1]*.35,nn[2]*.5]),p=pt(z,y,-.013),M1=verso(p,ax);if(f.lar)G.metal.add(an([[.93,-.004],[.8,-.017],[.55,-.024],[.4,-.026]]),'#c3ccd2');
      G.metal.add(tornio([[rr*1.1,-.012],[rr*1.1,.001],[rr*1.02,.003],[rr*.96,0]],N(26)),f.scuro?'#3b4046':'#f4f7f9',M1);for(const[q0,q1,d0,d1,c]of[[.96,.8,0,-.4,'#9aa4ac'],[.8,.56,-.4,-.7,'#4c555c'],[.56,.3,-.7,-.85,'#c9d2d8']])G.metal.add(tornio([[rr*q0,d0*rr],[rr*(q0+q1)/2,(d0+d1)/2*rr-.001],[rr*q1,d1*rr]],N(26)),f.scuro?'#2c3035':c,M1);
      G.luce.add(tornio([[rr*.3,-rr*.86],[rr*.29,-rr*.46],[rr*.17,-rr*.3],[0,-rr*.27]],N(12)),f.scuro?'#8d949a':'#ffffff',M1)}
    if(f.fr){const z=f.fr[0]*Math.sign(o.s||1);G.luce.add(tornio([[.0095,-.004],[.0085,.003],[.005,.007],[0,.008]],N(12)),'#ff8a14',verso(pt(z,f.fr[1],-.013),nor(z,f.fr[1])))}
    G[f.scuro?'vetro':'cristallo'].add(an([[1.0,-.002],[.985,.002],[.8,.004],[.4,.0055],[.001,.0055]]),f.scuro?'#39434b':null)};
  // ===== scudo =====
  const taglio={1:[0,.115,.6,1],2:[0,.158,.515,1],runner:[0,.215,.622,1],scarabeo:[0,.64,1],sfera:[0,.66,1],free:[0,.575,1],sh300:[0,.4,.625,1]}[mo],cM=p=>[p[0]-.6,p[1]-.05,0];
  taglio.slice(1).forEach((b,i)=>{const a=taglio[i],p=posa(A,'ver',(s,t)=>Sc(s*2-1,mix(a,b,t)),{nu:44,nv:Math.max(8,40*(b-a)),reg:'sh',c:cM,sp:.007});for(const s of[.035,.965]){vite(A,p,s,.12);if(b-a>.3)vite(A,p,s,.85)}});
  for(const e of FORI[mo]||[]){if(e.r)continue;incavo(A,FS,e,e.P,{s:1});if(e.mir)incavo(A,FS,e,specP(e.P),{s:-1})}
  if(sh){const L=t=>lineare([[0,.712],[.05,.737],[.12,.792],[.15,.858]],Math.abs(t)),U=t=>lineare([[0,.752],[.03,.763],[.09,.818],[.138,.868]],Math.abs(t)),Fa=(s,t)=>{const z=mix(-.143,.143,s);return FS(z,mix(L(z),U(z),t))};A.cristallo.add(pan(Fa,{nu:N(36),nv:3,c:cM,g:0,b:.003,sp:.004,nofl:1,giu:-.006}).g);A.luce.add(tubo([.04,.18,.34,.5,.66,.82,.96].map(s=>[...U3.mad(Fa(s,.5),[1,.1,0],.0015).slice(0,3),.0042]),N(6)),'#f6fbff')}
  // bordo in gomma e retroscudo
  for(const s of[1,-1]){A.gomma.add(tubo([.01,.12,.25,.38,.5,.62,.75,.88,.99].map(v=>{const a=Sc(s,v),b=Si(s,v);return[(a[0]+b[0])/2,a[1],a[2]*.99,.0068]}),N(8)),'#0d0e0f');
    posa(A,'plast',(a,t)=>Si(s*mix(.36,.985,a),mix(.02,.55,t)),{nu:8,nv:12,c:p=>[p[0]+.5,p[1],0],b:.004,ht:[[0,0],[.1,.004],[.9,.004],[1,0]]},dk);posa(A,'plast',(a,t)=>Si(s*mix(.36,.985,a),mix(.55,.985,t)),{nu:8,nv:12,c:p=>[p[0]+.5,p[1],0]})}
  const po=posa(A,'plast',(a,t)=>Si(mix(-.36,.36,a),mix(.02,.4,t)),{nu:10,nv:8,c:p=>[p[0]+.5,p[1],0],b:.004},dk);posa(A,'plast',(a,t)=>Si(mix(-.36,.36,a),mix(.4,.985,t)),{nu:10,nv:12,c:p=>[p[0]+.5,p[1],0]});
  if(!lo){const p=po.Q(.5,.3,.001);A.metal.add(tornio([[.011,-.002],[.011,.004],[.009,.005],[0,.005]],14),'#8d9297',verso(p,po.n(.5,.3)));A.metal.add(tubo([[0,0],[-.02,-.004],[-.026,-.02],[-.012,-.03]].map(([x,y])=>{const p=po.Q(.5,.72);return[p[0]+x,p[1]+y,p[2],.004]}),6),'#9aa0a5')}
  if(sh){const r=T.at(-1);A.plast.add(loft([[r[2]-.05,y1-.05,y1-.09,r[3]],[r[2],y1+.012,y1-.06,r[3]*1.1],[r[1]-.03,y1+.012,y1-.05,r[3]*.75],[r[1]+.005,y1-.01,y1-.03,.02]],3,N(18),N(8)),blk)}else A.plast.add(loft(pxS([[822,212,240,.05],[850,204,232,.09],[880,205,226,.1],[894,208,214,.05]]),2.8,N(18),N(10)),blk);
  // ===== fiancate =====
  const sm=sh?.56:.6;
  for(const g of[1,-1]){const fa=v=>.43-.2*v,R=lat(g),k=sh?-.0022:-.0009;
    const a1=posa(A,'ver',(s,t)=>{const v=mix(k,sm,t);return Bo(mix(0,fa(v),s),v,g)},{nu:18,nv:14,reg:R,c:cP,ht:[[0,0],[.6,.0035],[.66,0],[1,0]],sfuma:.3}),a2=posa(A,'ver',(s,t)=>{const v=mix(k,sm,t);return Bo(mix(fa(v),1,s),v,g)},{nu:20,nv:14,reg:R,c:cP,ht:[[0,0],[.6,.0035],[.66,0],[1,0]],sfuma:.3}),a3=posa(A,'ver',(s,t)=>Bo(mix(0,1,s),mix(sm,1-k,t),g),{nu:30,nv:9,reg:R,c:cP});
    vite(A,a1,.12,.9);vite(A,a1,.92,.9);vite(A,a2,.95,.5);vite(A,a2,.95,.92);vite(A,a3,.97,.3);vite(A,a3,.3,.25);
    posa(A,'ver',(s,t)=>Pe(s,t,g),{nu:20,nv:20,reg:sh?R:'fl',c:cP,g:.0004,b:.0015,nofl:1})}
  for(const e of[0,1])A.ver.add(surf(N(26),4,(u,v)=>{const k=(v*2-1)*(sh?.05:.03),p=Bo(u,e?1-Math.abs(k):Math.abs(k),k<0?-1:1);p[1]+=e?-.0006:.0006;const a=AT[k<0?'bl':'br'];p[3]=a[0]+a[2]*p[3];p[4]=a[1]+a[3]*p[4];return p},[0,0,1,1]));
  // chiusure: sotto sella con sportellino, coda
  const cap=(s,e,col)=>{const P=(a,t)=>{const p=Bo(s,t,1);return[p[0]+e,p[1],p[2]*(a*2-1)]};A.plast.add(surf(N(8),N(20),P),col);return P};if(!sh){cap(0,.001,blk);cap(1,-.001,blk);const sp1=posa(A,'plast',(a,t)=>{const p=Bo(1,mix(.2,.72,t),1);return[p[0]+.004,p[1],p[2]*mix(-.72,.72,a)]},{nu:8,nv:10,c:p=>[p[0]-.4,p[1],0],b:.003,nofl:1},dk);if(!lo){const p=sp1.Q(.5,.14,.001);A.metal.add(tornio([[.009,-.002],[.009,.003],[0,.0035]],12),'#8d9297',verso(p,[1,0,0]))}for(const[a,t]of[[.08,.08],[.92,.08],[.08,.92],[.92,.92]])vite(A,sp1,a,t)}
  // tappeto in gomma della pedana
  {const[xa,xb]=sh?[.62,.99]:[PX(640),PX(816)],top=x=>{let u=(x-(sh?.44:fl[0][1]))/(sh?.69:fl[4][1]-fl[0][1]);for(let i=0;i<4;i++)u+=(x-Pe(clamp(u,0,1),0,1)[0])/(sh?.69:.38);return Pe(clamp(u,0,1),0,1)[1]},w=.134,m=posa(A,'gomma',(a,t)=>{const x=mix(xa,xb,a);return[x,top(x)+.005,mix(-w,w,t)]},{nu:8,nv:3,c:p=>[p[0],p[1]-1,0],g:0,b:.003,sp:.006,nofl:1},'#131415');if(!lo)for(let i=0;i<10;i++)A.gomma.add(pan((a,t)=>m.Q(.07+i*.095+a*.045,mix(.05,.95,t),.002),{nu:2,nv:2,g:0,b:.0012,sp:.003,nofl:1,c:p=>[p[0],p[1]-1,0]}).g,'#202224')}
  if(run){const TU=[[0,628,350,600,.095],[1,680,428,602,.09],[2,745,452,604,.085],[3,805,436,604,.09],[4,868,380,600,.1]],tu=(s,t)=>{const i=s*4,a=(t*2-1)*Math.PI/2,tt=tab(TU,i,2),b=tab(TU,i,3);return[PX(tab(TU,i,1)),PY(b)+(PY(tt)-PY(b))*Math.pow(Math.max(0,Math.cos(a)),.45),tab(TU,i,4)*sp(Math.sin(a),.7),.04,.08]};const p=posa(A,'ver',tu,{nu:20,nv:22,reg:'fl',c:p=>[p[0],p[1]-.1,0],nofl:1,g:0,ht:[[0,0],[.3,0],[.34,.004],[.66,.004],[.7,0],[1,0]],sfuma:.2});A.gomma.add(pan((a,t)=>p.Q(mix(.22,.8,a),mix(.4,.6,t),.0012),{nu:N(12),nv:N(5),g:0,b:.0015,sp:.002,nofl:1,c:p=>[p[0],p[1]-.1,0]}).g,'#17181a');for(const e of[.08,.92])for(const t of[.2,.8])vite(A,p,e,t);
    A.vetro.add(pan((s,t)=>{const a=s*2-1,w=.088-.026*t*t;return[PX(922-62*t)-.05*a*a,PY(214-58*t)-.006*a*a*t,w*a]},{nu:N(16),nv:N(8),g:0,b:.0012,sp:.003,nofl:1,c:p=>[p[0]-.3,p[1]-.2,0]}).g)}
  // ===== sella =====
  {const S0=sh?O.sella:pxS(SEAT[ro]),a=S0[0],b=S0.at(-1),md=r=>(r[1]+r[2])/2,S=[[a[0]-.014,md(a)+.004,md(a)-.004,a[3]*.55],...S0,[b[0]+.012,md(b)+.006,md(b)-.006,b[3]*.6]],x0=S[0][0],x1=S.at(-1)[0],xm=mix(x0,x1,.46),SE=(x,v)=>{const t=tab(S,x,1),c=tab(S,x,2),w=tab(S,x,3),g=v*1.9;return[x,(t+c)/2+(t-c)/2*sp(Math.cos(g),.74),w*sp(Math.sin(g),.74)]},cL=p=>[p[0],p[1]-.08,0],BR=k=>xm-.028*k*k;
    for(const[i,e0,e1]of[[0,()=>x0,BR],[1,BR,()=>x1]])for(const[u,v]of[[-1,-.42],[-.42,.42],[.42,1]]){const m=u===-.42,p=pan((s,t)=>{const k=mix(u,v,t);return SE(mix(e0(k),e1(k),s),k)},{nu:N(18),nv:N(m?12:7),c:cL,g:.0006,b:.0045,sp:.009});A.sella.add(p.g,m?'#26272b':'#16171a');for(const f of p.fl)A.sella.add(f,'#050506');
      if(m&&!lo)for(const t of[0,1]){const L=p.Ls(t),k=Math.floor(L/.0115),d=.0065/p.Lt(.5);for(let j=1;j<k;j++){const s=j/k,A1=p.Q(s-.0033/L,t?1-d:d,.0006),B1=p.Q(s+.0033/L,t?1-d:d,.0006);A.sella.add(griglia([[A1,B1],[[A1[0],A1[1],A1[2]+.002],[B1[0],B1[1],B1[2]+.002]]]),'#a3a8ad')}}}
    A.plast.add(loft(S.map(r=>[r[0],mix(r[2],r[1],.5),r[2]-.012,r[3]*.94]),3.6,N(20),N(18)),blk)}
  // ===== fanale posteriore =====
  const TL=sh?O.stop:pxS(MO?MO.tl:ro===1?[[217,352,396,.085],[221,340,404,.112],[250,336,407,.128],[292,350,407,.14]]:[[226,306,350,.075],[231,298,356,.1],[262,296,352,.122],[288,308,346,.132]]),L0=TL[0],L1=TL[1],tc=zip?'#141518':'#3d0509',ym=(L0[1]+L0[2])/2,hh=(L0[1]-L0[2])/2;
  A.plast.add(loft(TL.map(r=>[r[0]+.007,r[1]-.007,r[2]+.007,r[3]*.9]),3.2,N(20),N(8)),tc);tappo(A.plast,L0,3.2,N(20),tc,.007,.86);A.lente.add(loft(TL.map(r=>[r[0],r[1]+.004,r[2]-.004,r[3]+.0045]),3.2,N(26),N(10)),zip?'#33090c':'#d4101a');tappo(A.lente,[L0[0],L0[1]+.004,L0[2]-.004,L0[3]+.0045],3.2,N(26),zip?'#33090c':'#d4101a',0,1);
  for(const e of[-.45,.45])A.luce.add(tubo([-.8,-.35,.35,.8].map(k=>[L0[0]+.004+.004*Math.abs(k),ym+hh*e,L0[3]*k,Math.min(.0045,hh*.2)]),N(6)),zip?'#a3202a':'#ff4030');
  // portapacchi e maniglie
  if(MO?.rack){const[a,b,y,w]=MO.rack,yr=PY(y);for(const s of[-1,1])A.metal.add(tubo([[PX(a),yr,s*w,.0085],[PX((a+b)/2),yr+.003,s*w,.0085],[PX(b+12),yr,s*w,.0085],[PX(b),yr,s*w*.7,.0085],[PX(b),yr,0,.0085]],N(10)),'#c9cdd1');for(const e of[.3,.65])A.metal.add(tubo([[PX(a+(b-a)*e),yr,-w,.006],[PX(a+(b-a)*e),yr,0,.006],[PX(a+(b-a)*e),yr,w,.006]],N(8)),'#c9cdd1');for(const s of[-1,1])rod(A.metal,[PX(b+24),yr,s*w],[PX(b+44),PY(y+46),s*w*.7],.008,'#c9cdd1',N(8))}
  else if(sh){const y=O.sella[1][1];for(const s of[-1,1])A.metal.add(tubo([[.06,y-.045,s*.13,.0105],[-.03,y+.002,s*.128,.0105],[-.1,y+.018,s*.112,.0105],[-.128,y+.022,s*.07,.0105],[-.13,y+.022,0,.0105]],N(10)),'#c9cdd1')}
  // portatarga con frecce (gli scooter stradali; lo Zip da pista resta senza)
  if(!zip){const x=L1[0]+.03,y=L1[2]+.02,ds=U3.uni({sh300:[-.36,-.93,0],runner:[-.35,-.94,0],sfera:[-.55,-.84,0]}[mo]||[-.8,-.6,0]),l=sh?.33:.2,n=U3.uni([ds[1],-ds[0],0]),pt=(a,b,z)=>[x+ds[0]*a+n[0]*b,y+ds[1]*a+n[1]*b,z],w=sh?.17:.145,c=pt(l-.03,.012,0),bk=()=>[x+1,y,0];
    A.plast.add(pan((s,t)=>pt(mix(-.02,l+.02,s),.004,mix(-1,1,t)*mix(.05,.032,s)),{nu:N(6),nv:3,g:0,b:.003,sp:.016,nofl:1,c:bk}).g,blk);A.plast.add(piatto(c,[0,0,1],ds,w+.018,w+.018,{c:bk,b:.003,sp:.006}).g,blk);const tg=piatto(U3.mad(c,n,.003),[0,0,1],ds,w,w,{c:bk,b:.0012,sp:.002});A.metal.add(tg.g,'#eceeea');A.dec.add(surf(2,2,(u,v)=>{const p=U3.mad(U3.mad(U3.mad(c,[0,0,1],(u-.5)*w*.96),ds,(v-.5)*w*.96),n,.0044);p[3]=u;p[4]=v;return p},DP.tar));
    const e=U3.mad(c,ds,-w/2-.03);for(const s of[1,-1]){vite(A,tg,.5+s*.36,.1,.005);A.plast.add(tubo([[...U3.mad(e,[0,0,s],.03),.007],[...U3.mad(e,[0,0,s],.06),.0058],[...U3.mad(e,[0,0,s],.085),.008]],N(8)),blk);const FR=(u,v)=>{const a=u*Math.PI*2,k=Math.pow(Math.max(0,1-Math.pow(Math.abs(v*2-1),2.4)),.45);return[e[0]+Math.cos(a)*.014*k,e[1]+Math.sin(a)*.0115*k,s*(.075+v*.055)]};A.lente.add(surf(N(14),N(8),FR),'#ff8a14');A.luce.add(tubo([[e[0],e[1],s*.09,.003],[e[0],e[1],s*.118,.003]],6),'#c96a08')}A.lente.add(piatto(U3.mad(U3.mad(c,ds,-w/2-.018),n,.006),[0,0,1],ds,.05,.018,{c:bk}).g,'#c01018')}
  // ===== motore, ammortizzatore, scarico =====
  const co=(x,y,z,s,r,col)=>{A.metal.add(tornio([[r,-.02],[r,.004],[r*.94,.011],[r*.74,.013],[r*.68,.006],[r*.34,.006],[r*.3,.012],[0,.013]],N(28)),col,verso([x,y,z],[0,0,s]));if(!lo)for(let i=0;i<6;i++){const a=i*1.047+.3;A.metal.add(tornio([[.0052,-.002],[.0052,.0035],[.003,.0035],[0,.001]],8),'#b4b9bd',verso([x+Math.cos(a)*r*.84,y+Math.sin(a)*r*.84,z+s*.012],[0,0,s]))}};
  let giri;
  if(sh){const sc=O.sc;A.metal.add(loft([[-.07,.36,.26,.03],[-.05,.39,.235,.04],[.02,.4,.21,.045],[.2,.4,.205,.05],[.36,.385,.215,.05],[.5,.37,.235,.035]],4,N(20),N(16)),sc,M(0,0,-.135));co(.42,.3,-.19,-1,.07,'#4a4e53');co(.06,.3,-.186,-1,.088,'#a4a8ac');A.plast.add(loft([[.03,.53,.44,.03],[.12,.565,.42,.045],[.28,.56,.415,.045],[.42,.51,.41,.03]],4,N(16),N(10)),dk,M(0,0,-.12));co(.4,.3,.13,1,.085,'#85898e');A.metal.add(loft([[.36,.39,.23,.06],[.42,.4,.22,.085],[.58,.385,.24,.085],[.64,.37,.27,.06]],5,N(16),N(8)),'#8f9398');A.metal.add(loft([[-.03,.33,.27,.015],[.04,.345,.26,.018],[.3,.37,.28,.02],[.4,.36,.29,.02]],4.5,N(14),N(8)),sc,M(0,0,.13));
    for(const s of[-1,1]){A.metal.add(tornio([[.012,0],[.012,.17],[.017,.172],[.017,.345],[.012,.35]],N(12)),'#4a4e53',verso([-.05,.325,s*.135],[.11,.35,0]));molla(A.metal,[-.036,.37,s*.135],[.04,.61,s*.135],.0255,.0052,8,'#2a2c30',lo)}
    for(const S of O.scuri){A.plast.add(loft(S,3.2,N(18),N(14)),blk);tappo(A.plast,S[0],3.2,N(18),blk);tappo(A.plast,S.at(-1),3.2,N(18),blk)}giri=O.mari}
  else{A.metal.add(loft(pxS([[290,625,680,.02],[305,608,683,.028],[330,600,684,.032],[420,585,678,.036],[520,592,662,.036],[566,606,650,.02]]),4,N(20),N(16)),'#42464b',M(0,0,-.115));co(PX(526),PY(628),-.152,-1,.06,'#5a5e64');co(PX(330),PY(645),-.148,-1,.047,'#5a5e64');
    A.plast.add(tornio([[.03,-.05],[.075,-.045],[.078,.03],[.07,.042],[.04,.044],[0,.044]],N(28)),'#1c1e21',verso([PX(455),PY(600),.09],[0,0,1]));if(!lo)for(let i=0;i<9;i++){const a=i*.698;A.metal.add(box(.034,.004,.003),'#6b7076',M(PX(455)+Math.cos(a)*.038,PY(600)+Math.sin(a)*.038,.135,0,0,a+.4))}
    A.metal.add(loft([[PX(415),PY(580),PY(640),.05],[PX(430),PY(576),PY(644),.065],[PX(505),PY(578),PY(642),.065],[PX(520),PY(584),PY(636),.05]],5,N(14),N(6)),'#8d9196');A.metal.add(tornio([[.05,-.05],[.052,-.045],[.052,.045],[.046,.055],[0,.055]],N(16)),'#a3a7ab',verso([PX(545),PY(607),0],[1,-.15,0]));for(let i=0;i<(lo?2:5);i++)A.metal.add(box(.0035,.122,.122),'#b8bcc0',M(PX(520+i*11),PY(606),0,0,0,.15));
    for(const s of[-1,1])A.plast.add(tubo([[PX(330),PY(440),s*.05,.0155],[PX(445),PY(522),s*.05,.0155],[PX(560),PY(600),s*.05,.0155]],N(10)),dk);A.metal.add(tornio([[.03,-.04],[.032,-.034],[.032,.034],[.026,.045],[0,.045]],N(16)),'#c4122a',verso([PX(385),PY(520),.03],[-.84,.54,0]));A.metal.add(loft([[-.02,.235,.185,.02],[.06,.232,.17,.026],[PX(420),PY(612),PY(650),.03]],4,N(12),N(6)),'#42464b',M(0,0,-.02));
    A.metal.add(tornio([[.011,0],[.011,.11],[.0165,.112],[.0165,.3],[.011,.302]],N(12)),'#d5d8db',verso([PX(300),PY(600),-.1],[PX(322)-PX(300),PY(462)-PY(600),0]));molla(A.metal,[PX(302.5),PY(585),-.1],[PX(320),PY(474),-.1],.0245,.005,8,'#f2f2f2',lo);A.metal.add(tornio([[.013,0],[.015,.004],[.015,.1],[.013,.106],[0,.106]],N(12)),'#b48a3c',verso([PX(320),PY(545),-.135],[.1,1,0]));
    giri=[[PX(556),PY(630),.03,.013],[PX(557),PY(665),.075,.013],[PX(520),PY(696),.115,.015],[PX(465),PY(690),.135,.023],[PX(405),PY(668),.145,.039],[PX(345),PY(642),.15,.046],[PX(290),PY(618),.152,.044],[PX(240),PY(603),.152,.026],[PX(205),PY(594),.152,.012],[PX(184),PY(568),.155,.011],[PX(192),PY(540),.16,.011],[PX(216),PY(530),.165,.011],[PX(236),PY(540),.168,.012]]}
  {A.metal.add(tubo(giri,N(sh?22:18)),sh?'#3c3f43':'#8a8078');const canna=(a,b,pr,col,o={})=>{const d=U3.sub(b,a),l=U3.len(d);A.metal.add(tornio(pr.map(([r,h])=>[r,h*l]),N(24)),col,verso(a,d))},tubF=(a,b,r)=>{const d=U3.sub(b,a),l=U3.len(d),V=verso(a,d);A.metal.add(tornio([[r,0],[r,l],[r*.9,l+.002],[r*.78,l],[r*.76,l*.3]],N(16)),'#c9cdd1',V);A.plast.add(tornio([[r*.75,l*.8],[0,l*.8]],N(12)),'#040404',V)},fascia=(p,d,r)=>{A.metal.add(tornio([[r,-.007],[r+.003,-.007],[r+.003,.007],[r,.007]],N(24)),'#c9ced2',verso(p,d));if(!lo){const w=U3.uni(U3.cr(d,[0,0,1]));A.metal.add(tornio([[.0045,-.011],[.0045,.011],[0,.011]],8),'#d9dcdf',verso(U3.mad(p,w,r+.006),[0,0,1]))}};
    if(sh){const e=giri.at(-2),l=giri.at(-1),d=U3.uni(U3.sub(l,e).slice(0,3)),m=giri[4],n=giri[3],dm=U3.uni(U3.sub(giri[5],m).slice(0,3));tappo(A.metal,[0,0,0,0],2,4,'#111');tubF(l.slice(0,3),U3.mad(l,d,.045),.02);A.metal.add(tornio([[.03,-.001],[.026,.006],[.02,.007]],N(20)),'#3c3f43',verso(l.slice(0,3),d));fascia(U3.mad(m,dm,.06),dm,.0605);fascia(n.slice(0,3),U3.uni(U3.sub(m,n).slice(0,3)),.0565);
      const c0=U3.mad(m,dm,-.045),c1=U3.mad(m,dm,.045),up=U3.uni(U3.cr([0,0,1],dm)),pr=pan((s,t)=>{const a=mix(-.95,1.05,t);return U3.mad(U3.mad(U3.mad(m,dm,mix(-.12,.045,s)),[0,0,1],Math.cos(a)*.068),up,Math.sin(a)*.068)},{nu:N(8),nv:N(10),g:0,b:.002,sp:.005,nofl:1,c:()=>m});A.metal.add(pr.g,'#c9cdd1');for(const s of[.08,.92])for(const t of[.12,.88])vite(A,pr,s,t)}
    else{const a=[PX(232),PY(539.5),.168],b=[PX(395),PY(597),.168],d=U3.uni(U3.sub(b,a));canna(a,b,[[.012,-.03],[.0225,0],[.0245,.03],[.0245,.95],[.021,1],[.009,1.01]],'#c9cdd1');fascia(U3.mad(a,d,.03),d,.0245);fascia(U3.mad(b,d,-.03),d,.0245);tubF(b,[PX(424),PY(622),.168],.0095);const g=giri[2],k=giri[3];fascia(U3.mad(g,U3.sub(k,g).slice(0,3),.35),U3.uni(U3.sub(k,g).slice(0,3)),.0185);A.metal.add(tubo([[PX(400),PY(560),.13,.006],[PX(385),PY(580),.155,.006],[PX(372),PY(589),.166,.007]],N(8)),'#34373b');A.metal.add(tubo([[PX(540),PY(640),.03,.0025],[PX(552),PY(648),.05,.0025],[PX(546),PY(672),.085,.0025]],6),'#d4d8db')}}
  if(sh&&tb)geoTurbo(A.metal,O,.62,.24,O.mari[0],lo,N);
  // ===== sterzo =====
  const F0=gruppi();
  if(sh){const R0=O.R[0],[pr,a0,a1,pw]=O.par,[fx,fy,fz]=O.forc;for(const e of[0,1]){const p=posa(Z,'ver',(s,t0)=>{const v=(t0+e)/2,th=mix(a0,a1,s)*Math.PI/180,a=(v*2-1)*Math.PI/2,k=Math.sin(Math.PI*Math.min(1,.18+s*.9)),r=pr+.028*k-.045*Math.pow(Math.abs(Math.sin(a)),3);return[Math.cos(th)*r,R0+Math.sin(th)*r,pw*(.72+.28*k)*sp(Math.sin(a),.8),e?1-s:s,v]},{nu:24,nv:9,reg:'ff',c:()=>[0,R0,0],sp:.004,g:.0003,b:.0012,nofl:1})}
    for(const s of[-1,1]){const P0=[-.012,R0,s*fz],P1=[fx-W,fy,s*fz],d=U3.uni(U3.sub(P1,P0)),l=U3.len(U3.sub(P1,P0)),V=verso(P0,d);Z.metal.add(tornio([[.014,-.015],[.0215,.0],[.022,l*.3],[.024,l*.31],[.024,l*.44],[.017,l*.455]],N(18)),'#2c2e32',V);Z.metal.add(tornio([[.0145,l*.44],[.0145,l]],N(14)),'#c3c7cb',V);Z.gomma.add(tornio([[.0145,l*.45],[.0205,l*.455],[.018,l*.485],[.0147,l*.49]],N(12)),'#0d0e0f',V);rod(Z.plast,[-.02,R0+.06,s*fz],[Math.cos(1.6)*pr,R0+Math.sin(1.6)*(pr-.02),s*pw*.8],.008,blk,N(8));Z.metal.add(tornio([[.012,0],[.012,.008],[.008,.01],[0,.006]],N(12)),'#c9ced2',verso([-.005,R0,s*(fz+.018)],[0,0,s]))}
    pinzaF(N,lo,Z,-.088,R0+.078,-.064,.98,'#c0a040');Z.metal.add(tornio([[.0105,-fz-.02],[.0105,fz+.02]],N(12)),'#cfd3d6',verso([0,R0,0],[0,0,1]));Z.gomma.add(tubo([[-.105,R0+.105,-.07,.0034],[-.135,R0+.17,-.078,.0034],[-.12,R0+.28,-fz-.012,.0034],[fx-W-.03,fy,-fz*.8,.0034]],N(6)),'#0b0b0c')}
  else{const fT=(MO?MO.fen:f===1?[[958,512,532,.06],[972,496,532,.1],[1010,482,532,.115],[1050,470,531,.115],[1085,488,531,.1],[1104,512,531,.07],[1115,528,532,.015]]:[[925,500,548,.05],[945,480,540,.1],[985,468,534,.118],[1040,466,530,.12],[1080,482,530,.105],[1102,506,531,.075],[1114,526,532,.015]]),FF=pxS(fT).map((s,i)=>[i,...s]),dx=-WB+O.fx,dy=O.R[0]-.207,Fe=(u,v)=>{const i=v*(fT.length-1),a=(u*2-1)*Math.PI*.56,t=tab(FF,i,2),b=tab(FF,i,3),w=tab(FF,i,4);return[tab(FF,i,1)+dx,b+(t-b)*Math.max(-.35,sp(Math.cos(a),.75))+dy,w*sp(Math.sin(a),.75),1-u,v]};
    const cF=p=>[p[0],O.R[0],0],pf=posa(Z,'ver',Fe,{nu:26,nv:24,reg:'ff',c:cF,sp:.004,g:0,b:.0018,nofl:1});Z.plast.add(surf(N(18),N(14),(u,v)=>pf.Q(mix(.02,.98,u),mix(.02,.98,v),-.0045)),'#0a0b0c');for(const e of[.16,.84])vite(Z,pf,e,.5);
    // forcella monobraccio a sinistra: braccio, molla, idraulico, pinza
    const g=F0;g.metal.add(tubo([[PX(940)-WB,PY(470),-.03,.021],[-.068,.33,-.062,.021],[-.08,.29,-.077,.022],[-.085,.25,-.08,.022]],N(12)),blk);g.metal.add(loft([[-.105,.024,-.02,.013],[-.09,.028,-.024,.016],[-.045,.02,-.018,.013],[.0,.024,-.024,.015],[.018,.014,-.014,.012]],4,N(14),N(10)),'#aeb3b8',M(0,.215,-.095,0,0,-.42));g.metal.add(tornio([[.022,-.004],[.022,.006],[.017,.01],[.01,.01],[.008,.004],[0,.004]],N(14)),'#c9ced2',verso([0,.207,-.112],[0,0,-1]));
    const hi=[-.045,PY(470)-.01,-.088],lw=[-.02,.22,-.108],dd=U3.uni(U3.sub(hi,lw)),ll=U3.len(U3.sub(hi,lw));g.metal.add(tornio([[.0095,0],[.0095,ll*.5],[.0145,ll*.5],[.0145,ll]],N(12)),'#c9ccd0',verso(lw,dd));molla(g.metal,U3.mad(lw,dd,.045),U3.mad(lw,dd,ll*.86),.0245,.005,8,'#f4f4f4',lo);g.metal.add(tornio([[.012,0],[.015,.004],[.015,.11],[.013,.118],[0,.118]],N(14)),f===1?'#8a3fb0':'#b48a3c',verso([.03,.2,-.118],[-.1,1,0]));
    pinzaF(N,lo,g,-.07,.262,-.047,.9,'#caa23a');g.metal.add(tornio([[.0105,-.09],[.0105,.05]],N(10)),'#cfd3d6',verso([0,.207,0],[0,0,1]));g.gomma.add(tubo([[-.09,.285,-.055,.0032],[-.12,.34,-.06,.0032],[-.115,.42,-.05,.0032],[PX(930)-WB,PY(455),-.03,.0032]],N(6)),'#0b0b0c');
    if(MO){const k=(.5-O.R[0])/.293;for(const G of Object.values(F0))for(let i=0;i<G.p.length;i+=3){const h=G.p[i+1]-.207;G.p[i]+=O.fx*clamp(1-h/.293,0,1);G.p[i+1]=h*(h>0?k:1)+O.R[0]}}sposta(F0,Z)}
  // coprimanubrio
  const HB=MO?MO.hb:[[108,815,850,.085],[118,792,860,.112],[135,784,872,.116],[160,798,884,.1],[185,808,894,.078],[205,815,890,.064],[236,824,868,.058]],[gx,gy,gz]=O.pil.g,X=gx-W;
  if(sh){const Ma=mezzo(O.man,2.4);for(const s of[1,-1])posa(Z,'ver',(u,t)=>{const p=Ma(u,mix(-.0018,1.0018,t),s);return[p[0]-W,p[1],p[2],.3,.3]},{nu:16,nv:16,reg:'hb',c:()=>[1.08-W,1.04,0],g:.0006,b:.002});
    const F=(z,y)=>[1.203-W-.9*z*z-.6*(y-1.04)*(y-1.04),y,z],e={t:'faro',l:[[0,1.041,.027]],lar:1},P=[[0,1.082],[.052,1.082],[.07,1.07],[.066,1.012],[.05,1.0],[0,1.0],[-.05,1.0],[-.066,1.012],[-.07,1.07],[-.052,1.082]],n=contorno(P,30);Z.plast.add(griglia([[1.12,-.05],[1.09,-.008],[1.06,0]].map(([k,d])=>n.map(p=>{const q=F(p[0]*k,1.041+(p[1]-1.041)*k);return[q[0]+d,q[1],q[2]]}))),'#1a1b1e');incavo(Z,F,e,P);
    Z.plast.add(loft([[.96-W,1.09,1.05,.07],[1.02-W,1.138,1.06,.1],[1.09-W,1.145,1.085,.08],[1.11-W,1.13,1.09,.05]],3.4,N(18),N(10)),blk)}
  else{const Ma=(a,py)=>{const xb=tab(HB,py,1),xf=tab(HB,py,2),w=tab(HB,py,3);return[PX((xb+xf)/2+(xf-xb)/2*sp(Math.cos(a),.8))-W,PY(py),w*sp(Math.sin(a),.8),clamp(.5-a/Math.PI,.02,.98),(py-108)/128]},cH=p=>[PX(838)-W,p[1],0];posa(Z,'ver',(s,t)=>Ma((s-.5)*Math.PI,108+128*t),{nu:24,nv:18,reg:'hb',c:cH,g:.0008});
    posa(Z,'ver',(s,t)=>{const p=Ma((s+.5)*Math.PI,108+128*t);p[3]=.02;return p},{nu:20,nv:14,reg:'hb',c:cH,g:.0008});const FH=(z,y)=>Ma(Math.asin(clamp(sp(z/tab(HB,y,3),1.25),-.999,.999)),y);for(const e of FORI[mo]||[])if(e.r)incavo(Z,FH,e,e.P);
    Z.plast.add(loft([[PX(796)-W,PY(110),PY(114),.05],[PX(806)-W,PY(104),PY(114),.075],[PX(830)-W,PY(101),PY(114),.092],[PX(850)-W,PY(106),PY(114),.06]],3,N(18),N(8)),blk);
    if(f===2)Z.plast.add(surf(N(22),N(8),(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI/2,c=Math.cos(.35),d=Math.sin(-.35),x=Math.cos(a)*Math.sin(b)*.06,y=Math.cos(b)*.03;return[PX(828)-W+x*c-y*d,PY(107)+x*d+y*c,Math.sin(a)*Math.sin(b)*.087]}),'#2a2e33');
    for(const s of[-1,1]){Z.ver.add(surf(N(18),N(10),(u,v)=>{const z=.08+.155*v,r=.043*(1-.25*v)*(1-.35*liscia(.86,1,v)),a=u*Math.PI*2;return[PX(824+v*-10)-W+Math.cos(a)*r*1.05,PY(146)+Math.sin(a)*r+.012*v,s*z,.06,.9]},AT.hb));Z.plast.add(tornio([[.031,-.006],[.031,.004],[.022,.009],[.014,.01]],N(16)),blk,verso([PX(814)-W,PY(142),s*.234],[0,0,s]))}
    if(mo==='scarabeo'){const F=(z,y)=>[PX(866)-W+.056-1.2*z*z-1.2*Math.pow(PY(y)-PY(152),2),PY(y),z],c=n=>Array.from({length:n},(_,i)=>[Math.sin(i/n*6.28319)*.064,152+Math.cos(i/n*6.28319)*.064/.001644]);Z.metal.add(tornio([[0,-.07],[.03,-.062],[.054,-.036],[.066,-.004],[.068,.006],[.064,.01],[.058,.006]],N(30)),'#c9ced2',verso([PX(866)-W+.045,PY(152),0],[1,0,0]));incavo(Z,F,{t:'faro',l:[[0,152,.036]]},c(12))}}
  {const n=U3.uni([-.55,.83,0]),e=U3.uni([.83,.55,0]),c=sh?[.985-W,1.128,0]:[PX(806)-W,PY(102)+.004,0],w=sh?.15:.105,h=w*.5,bk=()=>[c[0]+.1,c[1]-.2,0];Z.plast.add(piatto(U3.mad(c,n,.006),[0,0,1],e,w+.014,h+.014,{c:bk,b:.003,sp:.022}).g,blk);Z.dec.add(surf(2,2,(u,v)=>{const p=U3.mad(U3.mad(U3.mad(c,[0,0,1],(u-.5)*w),e,(.5-v)*h),n,.0072);p[3]=u;p[4]=v;return p},DP.cru));Z.cristallo.add(piatto(U3.mad(c,n,.0088),[0,0,1],e,w+.004,h+.004,{c:bk}).g)}
  manubrio(Z,O.pil.g,W,N,lo,sh?'#2c2e32':'#6d7277',1);
  if(!zip){const S=gruppi(),k=sh?1:.9;for(const s of[1,-1]){specchio(S,s,N);S.plast.add(tubo([[1.3,1.02,s*.2,.008],[1.305,1.08,s*.215,.0065],[1.315,1.15,s*.25,.006],[1.325,1.19,s*.3,.008]],N(8)),blk)}sposta(S,Z,X+.03-1.3,gy+.012-1.02,k)}
  return geoCache[key]={corpo:chiudi(A),sterzo:chiudi(Z)}}
