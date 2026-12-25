// Zip SP in 3D. Profili ricalcati in pixel da foto laterali e frontali, poi portati in metri (passo reale 1,205 m).
// Assi: x avanti, y su, z a destra. Origine: a terra sotto il perno posteriore.
const PX=p=>(p-286)*.001644, PY=p=>.207+(650-p)*.001644;
const WB=1.205;
const C3=h=>new THREE.Color(h);
const FONT='"Saira Extra Condensed","Arial Narrow",Impact,sans-serif';
function tab(T,p,k){ // interpolazione morbida in tabella [py,...]
  if(p<=T[0][0])return T[0][k]; const n=T.length-1; if(p>=T[n][0])return T[n][k];
  let i=0; while(p>T[i+1][0])i++; let t=(p-T[i][0])/(T[i+1][0]-T[i][0]);
  const p0=T[Math.max(0,i-1)][k],p1=T[i][k],p2=T[i+1][k],p3=T[Math.min(n,i+2)][k];
  return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)));
}
class Geo{ // accumula triangoli in una sola geometria
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
  add(g,color,m){
    if(g.index)g=g.toNonIndexed(); else g=g.clone(); if(m)g.applyMatrix4(m);
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,c=color?C3(color):null;
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));
      this.u.push(U?U.getX(i):0,U?U.getY(i):0); if(c)this.c.push(c.r,c.g,c.b);}
    return this;}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2)); if(this.c.length)g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); return g;}
}
function surf(nu,nv,f,uv){ // superficie parametrica; uv=[x,y,w,h] nell'atlante (0..1, y dall'alto)
  const pos=[],uvs=[],idx=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v);pos.push(p[0],p[1],p[2]);
    const a=p[3]===undefined?u:p[3],b=p[4]===undefined?v:p[4]; if(uv)uvs.push(uv[0]+uv[2]*a,1-(uv[1]+uv[3]*b));else uvs.push(a,b);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const sp=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
function loft(S,n,seg=20,nv=24){ // S: [x,yTop,yBot,halfW] in metri; sezioni a superellisse
  const T=S.map((s,i)=>[i,...s]);
  return surf(seg,nv,(u,v)=>{const i=v*(S.length-1),a=u*Math.PI*2,x=tab(T,i,1),t=tab(T,i,2),b=tab(T,i,3),w=Math.max(.001,tab(T,i,4));
    return [x,(t+b)/2+(t-b)/2*sp(Math.cos(a),2/n),w*sp(Math.sin(a),2/n)]});
}
const pxS=a=>a.map(s=>[PX(s[0]),PY(s[1]),PY(s[2]),s[3]]);
function tube(pts,seg=10){ // tubo a raggio variabile [x,y,z,r]
  const T=pts.map((p,i)=>[i,...p]),L=pts.length-1,V=(i,k)=>tab(T,i,k);
  return surf(seg,L*5,(u,v)=>{const i=v*L,e=.02,d=new THREE.Vector3(V(i+e,1)-V(i-e,1),V(i+e,2)-V(i-e,2),V(i+e,3)-V(i-e,3)).normalize();
    const a=new THREE.Vector3(0,0,1).cross(d).normalize(),b=d.clone().cross(a),r=V(i,4),q=u*Math.PI*2;
    return [V(i,1)+(a.x*Math.cos(q)+b.x*Math.sin(q))*r,V(i,2)+(a.y*Math.cos(q)+b.y*Math.sin(q))*r,V(i,3)+(a.z*Math.cos(q)+b.z*Math.sin(q))*r]});
}
const M=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const cyl=(r1,r2,h,s=16)=>new THREE.CylinderGeometry(r1,r2,h,s), box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
function rod(g,a,b,r,col,s=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
  g.add(cyl(r,r,d.length(),s),col,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)));}

// Scudo: [py, centro x, bordo x, mezza larghezza m, retroscudo x, incavo ruota px]
const SHIELD={1:[[206,890,868,.112,822,0],[225,925,870,.135,822,0],[255,960,880,.158,826,0],[300,990,895,.182,833,0],[340,1014,908,.194,840,0],[390,1042,935,.203,852,0],[430,1058,943,.207,866,0],[455,1062,944,.207,868,4],[475,1046,941,.207,858,18],[490,1008,932,.206,852,34],[520,972,915,.202,838,58],[575,928,882,.192,800,72],[605,892,862,.18,780,62],[634,852,842,.168,770,30]],
 2:[[206,888,866,.1,822,0],[225,918,868,.125,822,0],[255,955,876,.15,826,0],[300,992,888,.176,833,0],[340,1018,900,.19,840,0],[390,1040,922,.2,852,0],[430,1046,934,.2,866,0],[455,1040,936,.196,868,8],[475,1022,934,.192,858,20],[490,1000,928,.19,852,34],[520,966,912,.188,838,56],[575,922,880,.182,800,68],[605,888,860,.175,780,60],[634,850,842,.166,770,30]]};
const BULGE={1:.82,2:1.12};
// Atlante carrozzeria
const AT={sh:[0,0,.5,.5],hb:[.5,0,.25,.25],ff:[.75,0,.25,.25],fl:[.5,.25,.5,.25],br:[0,.5,.5,.5],bl:[.5,.5,.5,.5]};
const BODY={ // fiancata: sopra e sotto in funzione di s (0 coda, 1 anteriore), bordi x in funzione di q
 1:{top:[[0,346],[.12,300],[.3,326],[.5,350],[.7,360],[.85,350],[1,338]],bot:[[0,412],[.17,441],[.32,490],[.5,545],[.7,582],[.85,602],[1,615]],w:[[0,.075],[.1,.115],[.25,.145],[.45,.17],[.7,.178],[1,.172]],rear:[[0,222],[.35,226],[1,246]],front:[[0,650],[.18,622],[.45,604],[.7,612],[1,652]]},
 2:{top:[[0,312],[.12,298],[.3,316],[.5,342],[.7,352],[.85,346],[1,332]],bot:[[0,372],[.17,440],[.32,498],[.5,552],[.7,584],[.85,604],[1,617]],w:[[0,.06],[.1,.11],[.25,.152],[.45,.176],[.7,.172],[1,.16]],rear:[[0,250],[.35,232],[1,240]],front:[[0,652],[.18,628],[.45,612],[.7,618],[1,650]]}};
const SEAT={1:[[255,250,264,.045],[275,234,280,.1],[310,232,300,.13],[360,240,328,.142],[420,251,345,.146],[500,272,358,.15],[560,276,356,.15],[615,273,346,.142],[646,290,338,.115],[664,314,330,.055]],
 2:[[252,262,274,.045],[275,238,284,.1],[310,232,302,.13],[370,236,326,.145],[440,250,342,.15],[495,276,352,.155],[555,280,352,.155],[612,276,344,.145],[646,292,336,.115],[664,314,328,.055]]};
// Altri scooter: stessi profili in pixel dello Zip, ridisegnati a occhio sulle forme dei modelli veri.
// R raggio e largo mezza larghezza delle ruote, fx avanzamento della ruota anteriore, hb coprimanubrio, fen parafango, tl fanale posteriore
const FORME={
 sfera:{R:[.207,.211],w:[.05,.055],fx:0,raz:3,bul:1.35,
  sh:[[206,884,866,.11,822,0],[255,918,874,.155,826,0],[300,940,882,.185,833,0],[340,952,888,.2,840,0],[390,972,898,.213,852,0],[430,984,905,.217,866,0],[475,990,908,.215,862,12],[520,970,902,.209,838,34],[575,930,880,.2,800,60],[605,898,862,.188,780,60],[634,854,842,.172,770,30]],
  bo:{top:[[0,330],[.12,310],[.3,320],[.5,340],[.7,348],[.85,345],[1,338]],bot:[[0,424],[.17,470],[.32,514],[.5,556],[.7,588],[.85,604],[1,615]],w:[[0,.09],[.1,.14],[.25,.17],[.45,.187],[.7,.186],[1,.172]],rear:[[0,234],[.35,216],[1,238]],front:[[0,650],[.18,622],[.45,604],[.7,612],[1,652]]},
  se:[[250,262,280,.05],[272,240,296,.11],[320,238,318,.14],[380,244,334,.15],[470,264,350,.155],[560,276,352,.152],[620,280,344,.14],[648,294,336,.11],[664,314,328,.05]],
  hb:[[108,814,854,.09],[118,792,872,.125],[135,786,886,.132],[160,796,892,.122],[185,806,890,.095],[205,815,884,.07],[236,824,866,.058]],
  fen:[[930,560,590,.05],[948,505,570,.09],[985,478,552,.108],[1030,470,545,.11],[1070,484,550,.1],[1098,512,560,.075],[1115,545,566,.02]],
  tl:[[212,340,392,.08],[218,330,404,.112],[246,326,410,.135],[286,336,408,.15]]},
 free:{R:[.242,.242],w:[.038,.042],fx:.05,raz:5,bul:1.1,
  sh:[[206,872,862,.1,824,0],[240,888,868,.14,826,0],[300,908,876,.165,832,0],[380,930,888,.18,846,0],[440,940,895,.182,856,0],[490,936,894,.18,850,14],[540,916,884,.176,830,26],[590,888,864,.168,790,30],[634,848,838,.155,770,12]],
  bo:{top:[[0,334],[.2,326],[.5,338],[.8,344],[1,340]],bot:[[0,396],[.17,425],[.32,452],[.5,518],[.7,578],[.85,602],[1,615]],w:[[0,.075],[.1,.105],[.3,.13],[.5,.142],[.75,.146],[1,.142]],rear:[[0,256],[.35,246],[1,256]],front:[[0,650],[.18,626],[.45,612],[.7,618],[1,650]]},
  se:[[285,264,300,.06],[310,248,325,.12],[380,250,338,.135],[480,268,346,.14],[580,274,346,.138],[640,290,340,.11],[660,312,332,.05]],
  hb:[[108,812,848,.075],[118,798,862,.105],[135,793,872,.112],[160,800,874,.1],[185,808,872,.075],[205,815,866,.058],[236,824,858,.052]],
  fen:[[925,540,575,.03],[950,502,550,.058],[990,478,536,.066],[1035,474,534,.066],[1070,492,540,.058],[1092,520,550,.03]],
  tl:[[242,342,384,.05],[249,334,392,.075],[270,332,394,.09],[290,336,394,.095]],rack:[300,216,300,.075]},
 scarabeo:{R:[.267,.267],w:[.038,.042],fx:.085,raz:6,bul:1.05,
  sh:[[206,868,858,.12,826,0],[240,890,866,.165,830,0],[300,918,878,.2,838,0],[380,945,892,.218,850,0],[440,952,898,.222,858,0],[490,942,896,.218,852,10],[540,916,884,.208,832,18],[590,888,866,.195,795,20],[634,846,836,.178,770,10]],
  bo:{top:[[0,356],[.12,326],[.3,324],[.6,338],[1,338]],bot:[[0,396],[.17,424],[.32,442],[.5,508],[.7,574],[.85,602],[1,615]],w:[[0,.07],[.1,.125],[.25,.16],[.45,.17],[.7,.164],[1,.155]],rear:[[0,240],[.35,224],[1,250]],front:[[0,650],[.18,624],[.45,608],[.7,614],[1,652]]},
  se:[[262,270,302,.06],[290,250,324,.125],[380,250,336,.147],[480,268,344,.15],[580,276,346,.148],[640,292,340,.115],[662,314,332,.05]],
  hb:[[108,812,846,.06],[118,800,858,.09],[135,794,866,.1],[160,800,868,.09],[185,808,866,.07],[205,815,862,.055],[236,824,856,.05]],
  fen:[[905,590,615,.04],[925,535,585,.07],[960,494,552,.08],[1010,474,540,.083],[1060,480,545,.08],[1100,508,560,.065],[1125,545,572,.03]],
  tl:[[222,352,384,.06],[229,344,392,.08],[250,342,394,.092],[270,344,392,.1]],rack:[292,196,300,.08]},
 runner:{R:[.236,.243],w:[.06,.066],fx:.07,raz:3,bul:1.35,
  sh:[[206,930,888,.07,846,0],[235,965,900,.115,848,0],[270,1000,915,.155,852,0],[310,1035,930,.182,856,0],[350,1062,942,.2,862,0],[390,1080,950,.207,870,0],[420,1084,952,.206,874,0],[450,1062,948,.202,868,8],[490,1010,935,.196,856,24],[530,966,916,.192,838,34],[575,922,893,.188,808,42],[605,890,870,.18,786,36],[634,852,845,.168,775,15]],
  bo:{top:[[0,262],[.12,268],[.3,296],[.5,326],[.7,344],[.85,346],[1,340]],bot:[[0,320],[.17,392],[.32,450],[.5,522],[.7,578],[.85,602],[1,615]],w:[[0,.05],[.1,.095],[.25,.145],[.45,.178],[.7,.18],[1,.17]],rear:[[0,212],[.35,236],[1,266]],front:[[0,652],[.18,630],[.45,614],[.7,618],[1,650]]},
  se:[[258,240,256,.04],[285,226,272,.09],[330,226,302,.12],[400,246,326,.14],[480,276,346,.15],[560,284,350,.15],[620,280,344,.14],[650,294,336,.11],[666,314,328,.05]],
  hb:[[108,815,840,.05],[118,805,850,.08],[135,798,858,.09],[160,802,864,.08],[185,810,870,.07],[205,815,876,.06],[236,824,868,.05]],
  fen:[[940,540,560,.05],[958,500,540,.085],[990,480,534,.1],[1045,470,531,.1],[1085,488,531,.085],[1112,522,536,.04]],
  tl:[[206,268,312,.05],[213,262,320,.075],[240,262,326,.1],[262,270,330,.11]]}};
for(const k in FORME){SHIELD[k]=FORME[k].sh;BULGE[k]=FORME[k].bul;BODY[k]=FORME[k].bo;SEAT[k]=FORME[k].se}
function pathText(x,t,px,py,h,col,o={}){x.save();x.translate(px,py);if(o.rot)x.rotate(o.rot);if(o.sx)x.scale(o.sx,1);x.font=`italic 800 ${h}px ${FONT}`;x.textAlign=o.al||'center';x.textBaseline='middle';x.fillStyle=col;if(o.st){x.strokeStyle=o.st;x.lineWidth=h*.14;x.lineJoin='round';x.strokeText(t,0,0)}x.fillText(t,0,0,o.max);x.restore();}
const lum=h=>{const c=C3(h);return c.r*.3+c.g*.6+c.b*.1}, inkOn=h=>lum(h)>.22?'#111':'#fff';
function drawAtlas(look,size){ // look:{f,r,c:[c1,c2,c3],num,name}
  const cv=document.createElement('canvas');cv.width=cv.height=size;const x=cv.getContext('2d'),[c1,c2,c3]=look.c,K=size/1024;x.scale(K,K);
  const reg=(k,fn)=>{const r=AT[k];x.save();x.beginPath();x.rect(r[0]*1024,r[1]*1024,r[2]*1024,r[3]*1024);x.clip();x.translate(r[0]*1024,r[1]*1024);fn(r[2]*1024,r[3]*1024);x.restore();};
  const plate=lum(c1)>.7&&lum(c2)>.7?'#ffd400':'#ffffff';
  const team=!FORME[look.f]&&okTeam(look.l),te=okTeam(look.te);
  if(FORME[look.f]){ // livrea degli altri modelli: niente sponsor dello Zip, nome del modello e tabelle
    const mo=look.f,ik=inkOn(c1),i2=inkOn(c2),i3=inkOn(c3),nome={sfera:'SFERA',free:'FREE',scarabeo:'SCARABEO',runner:'RUNNER'}[mo];
    reg('sh',(W,H)=>{const T=SHIELD[mo],m=(z,py)=>[W*(.5+Math.asin(clamp(z/tab(T,py,3),-1,1))/Math.PI),(py-206)/428*H];
      const curve=(P,col,mir)=>{for(const s of mir?[1,-1]:[1]){x.fillStyle=col;x.beginPath();const Q=P.map(p=>m(p[0]*s,p[1])),n=Q.length;let a=Q[n-1],b=Q[0];x.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const p=Q[i],q=Q[(i+1)%n];x.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}x.fill()}};
      x.fillStyle=c1;x.fillRect(0,0,W,H);
      const tav=(z,py,w,h)=>{const q=m(z,py);x.fillStyle=plate;x.beginPath();x.ellipse(q[0],q[1],w,h,0,0,7);x.fill();pathText(x,String(look.num),q[0],q[1]+3,h*1.35,'#111',{max:w*1.7})};
      if(mo==='runner'){
        curve([[0,470],[.08,455],[.2,420],[.21,640],[0,640],[-.21,640],[-.2,420],[-.08,455]],c2);curve([[.012,392],[.05,356],[.11,322],[.165,318],[.17,342],[.13,376],[.07,404],[.02,414]],'#0c0e11',1);curve([[.03,388],[.06,362],[.11,334],[.152,328],[.152,342],[.115,368],[.06,394]],'#eef3f5',1);curve([[.11,342],[.15,332],[.148,342],[.115,360]],'#ff8a1f',1);
        curve([[0,425],[.06,424],[.1,436],[.06,456],[0,462],[-.06,456],[-.1,436],[-.06,424]],'#0a0a0a');{const q=m(0,284);tav(0,284,44,34)}pathText(x,'GILERA',...m(0,238),30,ik,{sx:1.4});
      }else if(mo==='scarabeo'){curve([[0,560],[.12,548],[.23,500],[.23,640],[0,645],[-.23,640],[-.23,500],[-.12,548]],c2);x.strokeStyle=c2;x.lineWidth=7;x.beginPath();x.moveTo(...m(0,214));x.lineTo(...m(0,545));x.stroke();tav(0,360,62,50);pathText(x,'aprilia',...m(0,262),30,ik,{sx:1.2});for(const s of[-1,1])curve([[.12*s,300],[.15*s,292],[.165*s,304],[.14*s,314]],'#ff8a1f')
      }else if(mo==='sfera'){curve([[0,500],[.12,486],[.22,440],[.22,640],[0,645],[-.22,640],[-.22,440],[-.12,486]],c2);tav(0,372,64,52);curve([[.1,268],[.15,262],[.165,284],[.13,300],[.1,290]],'#ff8a1f',1);x.fillStyle='rgba(0,0,0,.75)';for(let i=0;i<4;i++){const a=m(-.09+i*.006,452+i*10),b=m(.09-i*.006,452+i*10);x.fillRect(a[0],a[1],b[0]-a[0],5)}pathText(x,'PIAGGIO',...m(0,246),28,ik,{sx:1.3})
      }else{curve([[0,520],[.08,512],[.19,470],[.19,640],[0,645],[-.19,640],[-.19,470],[-.08,512]],c2);tav(0,390,58,48);x.fillStyle=c3;const a=m(-.17,452),b=m(.17,452);x.fillRect(a[0],a[1],b[0]-a[0],14);pathText(x,'PIAGGIO',...m(0,262),28,ik,{sx:1.3})}
      for(const u of[.09,.91])pathText(x,'MALOSSI',W*u,H*.62,22,i2,{max:86})});
    reg('hb',(W,H)=>{x.fillStyle=mo==='runner'?'#17191c':c1;x.fillRect(0,0,W,H)});
    reg('ff',(W,H)=>{x.fillStyle=mo==='scarabeo'||mo==='sfera'?c1:c2;x.fillRect(0,0,W,H)});
    reg('fl',(W,H)=>{x.fillStyle=c3;x.fillRect(0,0,W,H);pathText(x,mo==='runner'?(look.m==='runner125'?'FX 125':'FXR 180'):'MALOSSI',W*.46,H*.52,66,i3,{sx:1.4,max:240})});
    const lato=(k,mir)=>reg(k,(W,H)=>{const X=s=>mir?W*(1-s):W*s;x.fillStyle=mo==='runner'?c2:c1;x.fillRect(0,0,W,H);
      x.fillStyle=mo==='runner'?c1:c2;x.beginPath();if(mo==='runner'){x.moveTo(X(0),0);x.lineTo(X(.62),0);x.lineTo(X(.34),H*.58);x.lineTo(X(0),H*.42)}else{x.moveTo(X(0),H);x.lineTo(X(0),H*.74);x.quadraticCurveTo(X(.45),H*.6,X(1),H*.72);x.lineTo(X(1),H)}x.fill();
      x.fillStyle=c3;x.beginPath();if(mo==='runner'){x.moveTo(X(.62),0);x.lineTo(X(.69),0);x.lineTo(X(.37),H*.68);x.lineTo(X(.34),H*.58)}else{x.moveTo(X(0),H*.74);x.quadraticCurveTo(X(.45),H*.6,X(1),H*.72);x.lineTo(X(1),H*.76);x.quadraticCurveTo(X(.45),H*.64,X(0),H*.78)}x.fill();
      const px=mo==='runner'?.25:.3,py=.43;x.fillStyle=plate;x.beginPath();x.ellipse(X(px),H*py,W*.125,H*.17,0,0,7);x.fill();pathText(x,String(look.num),X(px),H*(py+.01),112,'#111',{max:105});
      pathText(x,nome,X(.73),H*.4,mo==='scarabeo'?52:66,mo==='runner'?i2:ik,{sx:1.15,max:210});pathText(x,'MALOSSI',X(.72),H*.88,34,i2,{sx:1.2,max:180});if(te)stemma(x,te,X(.73),H*.555,45)});
    lato('br',false);lato('bl',true);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
  // --- scudo: coordinate (z in metri, py) proiettate sul parametro di sezione
  reg('sh',(W,H)=>{
    const T=SHIELD[look.f], m=(z,py)=>{const w=tab(T,py,3);return [W*(.5+Math.asin(clamp(z/w,-1,1))/Math.PI),(py-206)/428*H]};
    const poly=(P,col)=>{x.fillStyle=col;x.beginPath();P.forEach((p,i)=>{const q=m(...p);i?x.lineTo(...q):x.moveTo(...q)});x.closePath();x.fill();};
    const both=(P,col)=>{poly(P,col);poly(P.map(p=>[-p[0],p[1]]),col)};
    const curve=(P,col,mir)=>{const go=s=>{x.fillStyle=col;x.beginPath();const Q=P.map(p=>m(p[0]*s,p[1])),n=Q.length;let a=Q[n-1],b=Q[0];x.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const p=Q[i],q=Q[(i+1)%n];x.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}x.fill()};go(1);if(mir)go(-1)};
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(.52,c1);g.addColorStop(.66,c2);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,W,H);
    if(look.f===1){
      // forature di raffreddamento
      x.fillStyle='rgba(0,0,0,.88)';
      const dot=(z,py,r=4.4)=>{const q=m(z,py),q2=m(-z,py);x.beginPath();x.ellipse(q[0],q[1],r*1.05,r*.95,0,0,7);x.ellipse(q2[0],q2[1],r*1.05,r*.95,0,0,7);x.fill()};
      for(let r=0;r<2;r++)for(let i=0;i<14;i++)dot(.006+i*.0105,262+r*8+i*i*.05);
      for(let r=0;r<4;r++)for(let i=0;i<9-r;i++)dot(.05+i*.0105+r*.004,358-i*6.4+r*8.5);
      for(let r=0;r<2;r++)for(let i=0;i<3;i++)dot(.008+i*.011,352+r*8);
      for(let r=0;r<3;r++)for(let i=0;i<13-r;i++)dot(.006+i*.0108,452+r*7.5-i*i*.13);
      // narici triangolari con rete
      const nar=[[.014,286],[.03,281],[.07,281],[.116,284],[.108,300],[.06,342],[.032,349],[.012,345],[.02,315]];
      curve(nar,'#0a0a0a',1);
      // faro oscurato a mascherina
      curve([[0,392],[.03,390],[.075,374],[.125,376],[.14,392],[.132,418],[.1,440],[.05,446],[0,447],[-.05,446],[-.1,440],[-.132,418],[-.14,392],[-.125,376],[-.075,374],[-.03,390]],'#101214');
      curve([[.02,398],[.075,384],[.115,386],[.12,394],[.07,396],[.03,408]],'rgba(255,255,255,.16)',1);
      curve([[.168,378],[.185,378],[.187,400],[.17,404]],'#0a0a0a',1);
    } else {
      // seconda serie: feritoie alte, bocca centrale alettata, gruppi ottici laterali
      curve([[.03,252],[.07,238],[.095,236],[.09,250],[.06,262],[.035,266]],'#0a0a0a',1);
      curve([[0,312],[.03,308],[.075,284],[.1,286],[.105,310],[.085,350],[.05,392],[.02,412],[0,415],[-.02,412],[-.05,392],[-.085,350],[-.105,310],[-.1,286],[-.075,284],[-.03,308]],'#0c0d0f');
      x.strokeStyle='#3a3d42';x.lineWidth=4;for(let i=0;i<5;i++){const y=328+i*17,w=.088-i*.013;x.beginPath();x.moveTo(...m(-w,y-14));x.lineTo(...m(0,y));x.lineTo(...m(w,y-14));x.stroke();}
      curve([[.1,372],[.14,336],[.178,316],[.186,330],[.172,362],[.13,396],[.085,410],[.078,398]],'#e9edf0',1);
      curve([[.13,352],[.16,332],[.172,336],[.16,356],[.135,372]],'#ff8a1f',1);
      both([[.112,300],[.19,268],[.19,276],[.115,312]],c3);both([[.05,428],[.19,392],[.19,402],[.05,440]],c3);
    }
    const ik=inkOn(c1),i2=inkOn(c2);
    for(const s of [1,-1]){const q=m(.062*s,240);}
    {const q=m(0,look.f===1?236:228);pathText(x,team?TEAM[team].n.toUpperCase():'MALOSSI',q[0],q[1],look.f===1?34:24,ik,{sx:1.5,max:team?150:undefined});}
    if(look.f===2){const q=m(0,292);x.fillStyle='#0b57d0';x.beginPath();x.arc(q[0],q[1],8,0,7);x.fill();}
    // scritte laterali
    pathText(x,'DUNLOP',W*.085,H*.24,26,ik,{rot:-1.35});pathText(x,'DUNLOP',W*.915,H*.24,26,ik,{rot:1.35});
    pathText(x,(look.name||'').split(' ').pop().toUpperCase(),W*.1,H*.42,19,'#ffd400',{st:'#111',max:92});pathText(x,(look.name||'').split(' ').pop().toUpperCase(),W*.9,H*.42,19,'#ffd400',{st:'#111',max:92});
    for(const u of [.085,.915]){x.fillStyle='#fff';x.fillRect(W*u-40,H*.585,80,30);pathText(x,'7.1 MALOSSI',W*u,H*.615,19,'#c4122a',{max:76});
      x.fillStyle='#fff';x.fillRect(W*u-34,H*.67,68,22);x.fillStyle='#1f8a3b';x.fillRect(W*u-34,H*.67,68,5);x.fillStyle='#d3202c';x.fillRect(W*u-34,H*.67+17,68,5);pathText(x,"DELL'ORTO",W*u,H*.692,13,'#111',{max:62});
      pathText(x,'MHR',W*u,H*.775,24,i2);}
  });
  reg('hb',(W,H)=>{x.fillStyle=c1;x.fillRect(0,0,W,H);x.fillStyle=plate;x.beginPath();x.moveTo(W*.2,0);x.lineTo(W*.8,0);x.quadraticCurveTo(W*.82,H*.4,W*.5,H*.64);x.quadraticCurveTo(W*.18,H*.4,W*.2,0);x.fill();
    pathText(x,String(look.num),W*.5,H*.3,118,'#111',{max:128,sx:.92});});
  reg('ff',(W,H)=>{const g=x.createLinearGradient(0,0,0,H);const fc=look.f===2&&look.c[2]?c3:c2;g.addColorStop(0,fc);g.addColorStop(1,fc);x.fillStyle=g;x.fillRect(0,0,W,H);
    pathText(x,'MHR',W*.25,H*.45,40,inkOn(fc));pathText(x,'MHR',W*.75,H*.45,40,inkOn(fc));});
  reg('fl',(W,H)=>{x.fillStyle=c3;x.fillRect(0,0,W,H);pathText(x,'MALOSSI',W*.46,H*.52,74,inkOn(c3),{sx:1.5,max:250});});
  const side=(k,mir)=>reg(k,(W,H)=>{ // s: 0 coda .. 1 anteriore
    const X=s=>mir?W*(1-s):W*s;
    x.fillStyle=c2;x.fillRect(0,0,W,H);
    if(look.r===1){x.fillStyle=c3;x.beginPath();x.moveTo(X(0),H);x.lineTo(X(0),H*.8);x.lineTo(X(.17),H*.74);x.quadraticCurveTo(X(.34),H*.52,X(.6),H*.53);x.lineTo(X(1),H*.6);x.lineTo(X(1),H);x.fill();}
    else{ // seconda serie: guscio posteriore a foglia, zona centrale scura
      x.fillStyle=c3;x.fillRect(0,0,W,H);x.fillStyle=c2;x.beginPath();x.moveTo(X(-.02),0);x.lineTo(X(.42),0);x.quadraticCurveTo(X(.72),H*.02,X(.7),H*.2);x.quadraticCurveTo(X(.62),H*.62,X(.4),H*.92);x.quadraticCurveTo(X(.25),H*1.02,X(.12),H*.96);x.lineTo(X(-.02),H*.9);x.fill();
      x.fillStyle=c1;x.beginPath();x.moveTo(X(.3),H*.86);x.quadraticCurveTo(X(.58),H*.5,X(.68),H*.12);x.quadraticCurveTo(X(.7),H*.5,X(.4),H*.92);x.fill();}
    // tabella portanumero
    x.fillStyle=plate;x.beginPath();x.moveTo(X(.13),H*.1);x.lineTo(X(.47),H*.17);x.lineTo(X(.47),H*.7);x.lineTo(X(.36),H*.74);x.lineTo(X(.16),H*.66);x.closePath();x.fill();
    pathText(x,String(look.num),X(.305),H*.4,176,'#111',{max:150});
    const ik=look.r===1?inkOn(c2):inkOn(c3);
    if(te)stemma(x,te,X(look.r===1?.74:.84),H*(look.r===1?.4:.42),look.r===1?66:54);else pathText(x,'MALOSSI',X(look.r===1?.73:.84),look.r===1?H*.42:H*.46,look.r===1?64:38,ik,{sx:1.25,max:look.r===1?200:112,rot:mir?-.12:.12});
    pathText(x,'RS24',X(.62),H*.22,40,'#e1121b',{st:'#fff'});pathText(x,'MHR',X(.27),H*.07,24,inkOn(c2));
    if(look.r===1)pathText(x,'DUNLOP',X(.72),H*.645,50,inkOn(c3),{sx:1.25,rot:mir?-.08:.08,max:170});else pathText(x,'SP',X(.55),H*.62,96,'#e1121b',{st:'#fff',sx:1.2});
    if(look.r===1){x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;x.beginPath();x.moveTo(X(0),H*.5);x.lineTo(X(.95),H*.52);x.stroke();}
  });
  if(team){fiancoTeam(x,'br',look);fiancoTeam(x,'bl',look)}else{side('br',false);side('bl',true)}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const geoCache={};
const wheelG={};
let MAT;
function mats(){return MAT||(MAT={solid:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.05,side:THREE.DoubleSide}),metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.85,side:THREE.DoubleSide}),vetro:new THREE.MeshStandardMaterial({color:'#39434b',roughness:.08,metalness:.3,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false})})}
class Scooter{
  constructor(look,o={}){this.wb=WB;this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);this.o=o;this.steer=new THREE.Group();this.steer.position.set(WB,0,0);this.build(look);if(o.rider)this.buildRider(look);}
  build(l){const fm=l.m==='runner125'?'runner':l.m,mx=MAXI[fm],mo=mx||FORME[fm]?fm:null;this.buildFine(mx||PIC[mo||'zip'],mo||'zip',mo?{...l,f:mo,r:mo}:l)}
  buildFine(mx,mo,look){ // geometrie in js/maxi3d.js: un materiale per tipo di superficie
    const lo=!!this.o.lo,m=matF(),P=!!mx.pic,G=P?geoPic(look,lo,!!look.tb):geoFine(mo,lo,!!look.tb,!!look.np),C=look.c;this.R=mx.R;this.wb=mx.wb;this.mx=mx;this.look=look;this.steer.position.x=this.wb;
    if(this.tex)this.tex.dispose();this.tex=(P?atlasPic:atlasFine)(look,this.o.tex||1024);
    const vern=()=>new THREE.MeshPhysicalMaterial({roughness:.3,metalness:0,clearcoat:.75,clearcoatRoughness:.1,side:THREE.DoubleSide});
    if(!this.pm)this.pm=vern();if(!this.pd)this.pd=vern();if(this.pd.map)this.pd.map.dispose();if(P)Object.assign(this.pm,{map:this.tex,transparent:false,alphaTest:.5,depthWrite:true,polygonOffset:false,needsUpdate:true});
    Object.assign(P?this.pd:this.pm,{map:P?atlasTarga(look):this.tex,alphaTest:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,needsUpdate:true});
    this.pv=this.pv||[vern(),vern(),vern()];this.pv.forEach((p,i)=>p.color.set(C[i]));const mt={...m,v1:this.pv[0],v2:this.pv[1],v3:this.pv[2],ver:this.pm,dec:P?this.pd:this.pm};
    this.body.clear();this.steer.clear();const add=(p,g,t,k)=>{const x=new THREE.Mesh(g,t),tr=/dec|luce|lente|cristallo|vetro/.test(k||'');x.castShadow=!tr;x.receiveShadow=!lo&&!tr;if(k==='dec')x.renderOrder=1;if(/lente|cristallo|vetro/.test(k||''))x.renderOrder=2;p.add(x);return x};
    for(const k in G.corpo)add(this.body,G.corpo[k],mt[k],k);for(const k in G.sterzo)add(this.steer,G.sterzo[k],mt[k],k);this.body.add(this.steer);
    const rim=this.rimM=this.rimM||new THREE.MeshStandardMaterial({roughness:.34,metalness:.45,side:THREE.DoubleSide});rim.color.set(look.rim||(look.f===2?'#e9e9e9':'#17181a'));
    const wh=fr=>{const w=new THREE.Group(),g=ruotaFine(fr,lo,mo);add(w,g.tyre,m.gommaT);add(w,g.fianco,m.gomma);add(w,g.rim,rim);add(w,g.met,m.metal);return w};
    this.wf=wh(true);this.wf.position.set(mx.pic?mx.fx:0,mx.R[0],0);this.steer.add(this.wf);this.wr=wh(false);this.wr.position.y=mx.R[1];this.body.add(this.wr);
    // zavorra: piastre impilate davanti alla pedana, appoggiate dove c'è la carrozzeria
    if(look.zv){this.body.updateMatrixWorld(true);const X=this.wb-.43,o=new THREE.Vector3(X,.62,0).applyMatrix4(this.body.matrixWorld),h=new THREE.Raycaster(o,new THREE.Vector3(0,-1,0)).intersectObjects(this.body.children.filter(x=>x.isMesh))[0],y=h?.62-h.distance:.3,n=Math.max(1,Math.round(look.zv/4));this.zm=this.zm||new THREE.MeshStandardMaterial({color:'#8b9198',roughness:.55,metalness:.7});this.zg=this.zg||new THREE.BoxGeometry(.15,.017,.2);for(let i=0;i<n;i++){const p=add(this.body,this.zg,this.zm);p.position.set(X,y+.011+i*.019,0);p.scale.z=1-i*.03}}
    if(this.rider){this.body.add(this.rider);this.pose(0,0,0)}
  }
  buildRider(look){pilotaFine(this,look)}
  pose(tuck,lean,steer,peso=0){this.steer.rotation.y=-steer;if(this.PF)posaFine(this,tuck,lean,steer,peso)} // tuck 0..1, lean rad (destra positiva)
  spin(d){this.wf.rotation.z-=d/this.R[0];this.wr.rotation.z-=d/this.R[1];}
  dispose(){this.tex.dispose();this.pm.dispose();if(this.pd){this.pd.map?.dispose();this.pd.dispose()}for(const p of this.pv||[])p.dispose();this.rimM?.dispose();this.zm?.dispose();this.zg?.dispose();for(const g of this.geoP||[])g.dispose();}
}
const _up=new THREE.Vector3(0,1,0);
