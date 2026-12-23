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
  pil:{h:[.47,.93],g:[1.02,1.06,.34],f:[.98,.43,.21]},
  sh:[[.21,1.25,1.14,.1],[.3,1.285,1.15,.17],[.42,1.31,1.17,.205],[.52,1.36,1.19,.22],[.61,1.45,1.2,.225],[.69,1.555,1.21,.228],[.75,1.605,1.2,.23],[.8,1.615,1.18,.232],[.88,1.57,1.15,.228],[.95,1.5,1.12,.215],[1,1.43,1.11,.195],[1.05,1.33,1.12,.155],[1.085,1.23,1.14,.09]],
  corpi:[[[-.19,.93,.905,.03],[-.1,.945,.84,.07],[.04,.945,.775,.105],[.18,.935,.7,.128],[.3,.89,.655,.146],[.42,.81,.6,.158],[.54,.76,.55,.166],[.66,.745,.46,.165],[.78,.715,.42,.155],[.9,.68,.41,.145],[1,.68,.41,.145],[1.12,.76,.42,.155],[1.2,.82,.44,.165]],
   [[.54,.4,.3,.14],[.7,.41,.27,.225],[.88,.405,.235,.24],[1.06,.4,.21,.225],[1.24,.36,.205,.16],[1.3,.32,.22,.1]]],
  scuri:[[[.2,.62,.5,.08],[.34,.6,.38,.12],[.5,.55,.3,.14],[.62,.46,.26,.13]]],
  sella:[[.03,.962,.935,.05],[.12,.968,.92,.105],[.26,.945,.87,.135],[.35,.895,.83,.15],[.41,.838,.79,.158],[.52,.818,.755,.164],[.66,.822,.75,.155],[.76,.808,.73,.13],[.86,.76,.69,.105],[.95,.7,.665,.065]],
  stop:[[-.195,.925,.905,.04],[-.15,.918,.86,.078],[-.1,.905,.832,.085],[-.07,.89,.835,.08]],
  man:null,scr:[1.4,1.03,1.17,1.29,.17,.12],par:[.3,46,118,.07],mari:[[.5,.33,.08,.024],[.38,.38,.14,.026],[.27,.45,.175,.042],[.17,.55,.19,.062],[.03,.67,.2,.066],[-.07,.755,.205,.05],[-.09,.77,.205,.03]],
  forc:[1.4,.66,.088,.026,'#c9962c'],disc:2}};
const LATO=[-.3,1.75,0,1.12]; // porzione di fiancata coperta dalla texture: x0, x1, y0, y1
function geoMaxi(mo,lo,tb){
  const key=mo+(lo?'l':'')+(tb?'t':'');if(geoCache[key])return geoCache[key];
  const O=MAXI[mo],paint=new Geo(),solid=new Geo(),metal=new Geo(),vetro=new Geo(),stP=new Geo(),stS=new Geo(),stM=new Geo(),q=lo?.5:1,N=n=>Math.max(6,Math.round(n*q)),blk='#151618',dk='#26282c',sh=mo==='sh300',m5=mo==='tmax560';
  const mezzo=(S,s,n)=>{const T=S.map((r,i)=>[i,...r]),L=S.length-1;return(u,v)=>{const i=u*L,a=v*Math.PI,x=tab(T,i,1),t=tab(T,i,2),b=tab(T,i,3),w=Math.max(.002,tab(T,i,4));return[x,(t+b)/2+(t-b)/2*sp(Math.cos(a),2/n),s*w*sp(Math.sin(a),2/n)]}};
  const lato=p=>{const u=(p[0]-LATO[0])/(LATO[1]-LATO[0]);return[clamp(u,.002,.998),clamp(1-(p[1]-LATO[2])/(LATO[3]-LATO[2]),.002,.998)]};
  for(const S of O.corpi)for(const s of[1,-1]){const f=mezzo(S,s,sh?2.5:3);paint.add(surf(N(40),N(20),(u,v)=>{const k=s>0?u:1-u,p=f(k,v),[a,b]=lato(p);p[3]=s>0?a:1-a;p[4]=b;return p},s>0?AT.br:AT.bl));}
  for(const S of O.scuri)solid.add(loft(S,3,N(16),N(16)),blk);
  // scudo e muso: parte alta verniciata, sotto plastica scura nella texture
  const T=O.sh,y0=T[0][0],y1=T.at(-1)[0],muso=sh?.9:1.05;
  const shp=(t,y,d)=>{const a=t*Math.PI/2,w=tab(T,y,3)*(d?.965:1),cx=tab(T,y,1),ex=tab(T,y,2);return d?[ex-.012-.03*Math.cos(a),y,w*Math.sin(a)]:[ex+(cx-ex)*Math.pow(Math.max(0,Math.cos(a)),muso),y,w*Math.sin(a)]};
  paint.add(surf(N(40),N(46),(u,v)=>{const p=shp(u*2-1,y1+(y0-y1)*v);p[3]=1-u;p[4]=v;return p},AT.sh));
  solid.add(surf(N(20),N(20),(u,v)=>shp(u*2-1,y1+(y0-y1)*v,1)),blk);
  const r1=T.at(-1);solid.add(loft([[r1[2]-.05,y1-.05,y1-.09,r1[3]],[r1[2],y1+.012,y1-.06,r1[3]*1.1],[r1[1]-.03,y1+.012,y1-.05,r1[3]*.75],[r1[1]+.005,y1-.01,y1-.03,.02]],3,N(14),8),blk);
  // sella con gradino e cuscino
  solid.add(loft(O.sella,2.8,N(20),N(34)),'#1a1b1e');
  solid.add(loft(O.stop,3,N(14),8),'#b0141a');
  if(!lo)solid.add(loft(O.stop.map(r=>[r[0]-.004,r[1]-.018,r[2]+.018,r[3]*.82]),3,10,6),'#ff4a3a');
  // parafango posteriore e portatarga
  const C=O.stop[0];rod(solid,[C[0]+.1,C[2]-.06,0],[C[0]-.12,C[2]-.33,0],.022,blk);solid.add(box(.012,.2,.17),blk,M(C[0]-.12,C[2]-.31,0,0,0,-.42));if(!lo)solid.add(box(.006,.15,.15),'#e8e8e4',M(C[0]-.13,C[2]-.31,0,0,0,-.42));
  // maniglie
  for(const s of[-1,1]){rod(metal,[.02,O.sella[1][1]-.02,s*.13],[-.12,O.sella[1][1]+(sh?.02:.01),s*.1],.011,sh?'#c9cdd1':'#5b5f64');}
  if(sh)rod(metal,[-.12,O.sella[1][1]+.02,-.1],[-.12,O.sella[1][1]+.02,.1],.011,'#c9cdd1');
  // meccanica
  if(sh){
    solid.add(loft([[-.07,.36,.26,.03],[.02,.4,.21,.045],[.2,.4,.205,.05],[.36,.385,.215,.05],[.5,.37,.235,.035]],3.4,N(16),12),O.sc,M(0,0,-.135));
    metal.add(cyl(.068,.068,.02,N(24)),'#3a3d41',M(.42,.3,-.19,Math.PI/2));metal.add(cyl(.09,.09,.012,N(24)),'#a4a8ac',M(.06,.3,-.186,Math.PI/2));
    solid.add(loft([[.03,.53,.44,.03],[.12,.565,.42,.045],[.28,.56,.415,.045],[.42,.51,.41,.03]],3,N(14),8),dk,M(0,0,-.12));
    metal.add(cyl(.085,.085,.1,N(20)),'#85898e',M(.4,.3,.08,Math.PI/2));solid.add(cyl(.05,.05,.02,16),dk,M(.4,.3,.135,Math.PI/2));
    metal.add(box(.2,.13,.14),'#8f9398',M(.52,.31,0));
    for(const s of[-1,1]){rod(metal,[.06,.67,s*.13],[-.05,.33,s*.13],.012,'#c9cdd1');for(let i=0;i<(lo?5:10);i++)metal.add(new THREE.TorusGeometry(.027,.006,5,N(12)),'#2a2c30',M(.052-i*.0085,.645-i*.0262,s*.13,Math.PI/2,.3,0))}
  }else{
    for(const s of[-1,1]){solid.add(loft([[-.05,.31,.25,.018],[.06,.345,.26,.022],[.26,.4,.31,.024],[.48,.43,.33,.026]],3.4,N(12),8),m5?'#2f3236':'#a7abaf',M(0,0,s*.125));
      metal.add(cyl(.088,.088,.035,N(28)),m5?'#5d6267':'#9da1a5',M(.545,.425,s*.17,Math.PI/2));metal.add(cyl(.062,.062,.04,N(24)),'#24262a',M(.545,.425,s*.172,Math.PI/2));if(!lo)for(let i=0;i<3;i++)metal.add(box(.075,.022,.01),'#8d9297',M(.545+Math.cos(i*2.094+.5)*.04,.425+Math.sin(i*2.094+.5)*.04,s*.194,0,0,i*2.094+.5))}
    metal.add(cyl(.1,.1,.02,N(30)),m5?'#3a3d41':'#8a8e92',M(0,O.R[1],-.095,Math.PI/2));
    metal.add(box(.34,.16,.26),'#7e8388',M(.56,.33,0));metal.add(cyl(.055,.055,.2,N(14)),'#92979b',M(.78,.32,0,0,0,Math.PI/2-.12));
    rod(solid,[.5,.27,-.08],[.44,.05,-.19],.012,dk);
  }
  // scarico
  const SC=O.mari,tt=N(14);metal.add(tube(SC,tt),m5?'#34373b':sh?'#3c3f43':'#b7bbbf');rod(metal,[SC.at(-2)[0],SC.at(-2)[1],SC.at(-2)[2]],[SC.at(-1)[0]-.03,SC.at(-1)[1]+.02,SC.at(-1)[2]],SC.at(-1)[3]*.7,'#d2d5d8',N(14));
  if(!lo){const a=SC.at(-3),b=SC.at(-4);rod(metal,[a[0],a[1]+.012,a[2]+a[3]*.35],[b[0],b[1]+.012,b[2]+b[3]*.35],a[3]*.82,m5?'#4b4f54':'#c9cdd1',N(14))}
  if(tb){ // turbina a lato del motore, tubazioni e intercooler dietro la ruota anteriore
    const X=sh?.62:.72,Y=sh?.24:.27,Z=.2;metal.add(new THREE.TorusGeometry(.05,.03,N(10),N(20)),'#c4c8cc',M(X,Y,Z));metal.add(cyl(.03,.045,.05,N(16)),'#e2e5e7',M(X,Y,Z+.04,Math.PI/2));metal.add(new THREE.TorusGeometry(.046,.027,N(10),N(20)),'#7a5a42',M(X,Y,Z-.075));
    metal.add(tube([[X,Y+.05,Z-.01,.021],[X+.14,Y+.05,Z+.01,.021],[X+.3,Y+.02,.16,.021],[O.sh[1][1]+.02,.3,.1,.021]],N(10)),'#b9bec3');metal.add(tube([[SC[0][0],SC[0][1],SC[0][2],.022],[X-.08,Y-.02,.1,.022],[X,Y-.03,Z-.08,.024]],N(10)),'#8a6a50');
    metal.add(box(.045,.15,.24),'#aeb4b9',M(O.sh[1][1]+.035,.31,0,0,0,-.08));if(!lo)for(let i=0;i<8;i++)metal.add(box(.05,.004,.225),'#6d7378',M(O.sh[1][1]+.037,.25+i*.017,0,0,0,-.08));
  }
  if(O.scr){const[xb,yb,xt,yt,wb,wt]=O.scr;vetro.add(surf(N(16),N(8),(u,v)=>{const a=u*2-1,w=wb+(wt-wb)*v*v;return[xb+(xt-xb)*v-.1*a*a*(1-.3*v),yb+(yt-yb)*Math.pow(v,.9)-.05*a*a*v,w*a]}));}
  // --- sterzo, origine sul perno anteriore a terra
  const W=O.wb,R0=O.R[0],[pr,a0,a1,pw]=O.par,St=M(-W,0,0);
  stP.add(surf(N(26),N(16),(u,v)=>{const th=(a0+(a1-a0)*u)*Math.PI/180,a=(v*2-1)*Math.PI/2,k=Math.sin(Math.PI*Math.min(1,.18+u*.9)),r=pr+(sh?.028:.02)*k-.045*Math.pow(Math.abs(Math.sin(a)),3);return[Math.cos(th)*r,R0+Math.sin(th)*r,pw*(.72+.28*k)*sp(Math.sin(a),.8),v>.5?1-u:u,v]},AT.ff));
  const[fx,fy,fz,fr,fc]=O.forc;for(const s of[-1,1]){const A=[-.012,R0,s*fz],B=[fx-W,fy,s*fz],mid=[A[0]+(B[0]-A[0])*.46,A[1]+(B[1]-A[1])*.46,s*fz];rod(stM,A,m5?mid:mid,m5?fr*.62:fr*1.15,m5?'#d9dcdf':sh?'#2c2e32':'#9ea2a6',N(12));rod(stM,mid,B,m5?fr:fr*.75,fc,N(12));rod(stS,[-.03,R0+.05,s*fz],[-.09,R0+.06,s*(fz-.02)],.022,O.disc>1||s<0?(m5?'#b98a22':'#c0a040'):blk);
    if(!lo&&pr)rod(stS,[-.02,R0+.06,s*fz],[Math.cos(1.6)*pr,R0+Math.sin(1.6)*(pr-.02),s*pw*.8],.008,blk)}
  stM.add(cyl(.011,.011,fz*2+.05,8),'#cfd3d6',M(0,R0,0,Math.PI/2));
  const[gx,gy,gz]=O.pil.g;rod(stS,[gx-W+.03,gy-.01,-gz],[gx-W+.09,gy-.005,-.05],.012,'#1a1b1d');rod(stS,[gx-W+.03,gy-.01,gz],[gx-W+.09,gy-.005,.05],.012,'#1a1b1d');rod(stS,[gx-W+.09,gy-.005,-.06],[gx-W+.09,gy-.005,.06],.02,dk);
  for(const s of[-1,1]){stS.add(cyl(.0175,.0175,.13,10),'#0f1012',M(gx-W,gy,s*gz,Math.PI/2));stS.add(box(.05,.035,.05),blk,M(gx-W+.035,gy,s*(gz-.1)));rod(stS,[gx-W+.05,gy+.005,s*(gz-.08)],[gx-W+.055,gy,s*(gz+.06)],.0055,'#2a2b2e')}
  if(O.man){const H=O.man;for(const s of[1,-1]){const f=mezzo(H,s,2.4);stP.add(surf(N(16),N(14),(u,v)=>{const p=f(s>0?u:1-u,v);p[3]=.3;p[4]=.3;return p},AT.hb),null,St)}
    stS.add(loft([[1.165,1.085,1.0,.075],[1.195,1.07,1.005,.066],[1.212,1.055,1.015,.04]],3.5,N(14),6),'#e9eef0',St);stS.add(loft([[.96,1.09,1.03,.07],[1.02,1.135,1.05,.1],[1.09,1.142,1.08,.08]],3,N(12),6),blk,St)}
  else stS.add(box(.05,.05,.2),blk,M(gx-W+.12,gy+.02,0));
  return geoCache[key]={paint:paint.build(),solid:solid.build(),metal:metal.build(),vetro:vetro.p.length?vetro.build():null,stP:stP.build(),stS:stS.build(),stM:stM.build()};
}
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
