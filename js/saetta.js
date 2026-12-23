// Livrea "Team Beep Beep" per lo Zip. Saetta è una mascotte originale: una coturnice siciliana col casco, che corre lasciando una scia di fumo.
// Si disegna in piano, nelle misure della fiancata, e poi si adatta alla forma della prima o della seconda serie.
function saetta(x,c){ // rivolta a destra, larga circa 150, centrata sul corpo
  const O='#1a1210',pel=(f,col,w=4)=>{x.beginPath();f();if(col){x.fillStyle=col;x.fill()}if(w){x.strokeStyle=O;x.lineWidth=w;x.stroke()}};x.save();x.lineJoin=x.lineCap='round';
  // zampe corte con stivaletti, in piena falcata
  const gamba=(P,rot,a)=>{x.strokeStyle=O;x.lineWidth=13;x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.strokeStyle=a;x.lineWidth=7;x.stroke();const e=P.at(-1);x.save();x.translate(...e);x.rotate(rot);pel(()=>{x.moveTo(-9,-12);x.lineTo(8,-12);x.lineTo(9,-3);x.quadraticCurveTo(27,-3,27,9);x.lineTo(-10,9);x.closePath()},'#f4f4f0',4);x.fillStyle=c[2];x.fillRect(-8,-10,15,5);x.restore()};
  gamba([[-14,34],[-40,48],[-62,40]],1.15,'#c94a35');
  // coda corta a ventaglio
  for(const[a,k]of[[-.5,'#6b4a36'],[-.18,'#8a6045'],[.14,'#6b4a36']]){x.save();x.translate(-44,-4);x.rotate(a);pel(()=>{x.moveTo(6,-9);x.quadraticCurveTo(-26,-15,-38,-3);x.quadraticCurveTo(-28,9,6,9);x.closePath()},k,3.5);x.restore()}
  // corpo tondo
  pel(()=>x.ellipse(0,4,54,43,.12,0,7),'#a8643f');
  x.save();x.beginPath();x.ellipse(0,4,52,41,.12,0,7);x.clip();x.fillStyle='#ffe3b5';x.beginPath();x.ellipse(22,34,52,30,-.25,0,7);x.fill();
  // fianchi a barre bianche e nere
  for(let i=0;i<6;i++){x.save();x.translate(-30+i*13,28-i*1.5);x.rotate(.35);x.fillStyle='#fff';x.fillRect(-5,-15,10,32);x.fillStyle='#1a1210';x.fillRect(-1,-15,5,32);x.restore()}x.restore();
  gamba([[12,38],[40,44],[50,62]],-.25,'#e2583f');
  // ala stretta al corpo
  pel(()=>{x.moveTo(18,-14);x.quadraticCurveTo(-18,-30,-58,-20);x.quadraticCurveTo(-46,-10,-52,-6);x.quadraticCurveTo(-36,-2,-38,5);x.quadraticCurveTo(-4,18,18,-14)},'#7d4a30',4);
  // gola bianca col collare nero, testa grande e casco
  pel(()=>x.ellipse(44,-26,24,22,.3,0,7),'#fff',4);x.strokeStyle=O;x.lineWidth=7;x.beginPath();x.arc(42,-28,23,.35,2.2);x.stroke();
  pel(()=>{x.moveTo(70,-44);x.quadraticCurveTo(92,-42,96,-31);x.quadraticCurveTo(82,-25,68,-28);x.closePath()},'#e2402c',3.5);pel(()=>{x.moveTo(70,-28);x.quadraticCurveTo(82,-25,86,-24);x.quadraticCurveTo(78,-16,66,-20);x.closePath()},'#b52a1c',3);
  pel(()=>{x.moveTo(18,-30);x.quadraticCurveTo(12,-72,48,-74);x.quadraticCurveTo(76,-74,78,-48);x.lineTo(44,-46);x.quadraticCurveTo(40,-30,18,-30)},c[2],4);
  x.fillStyle='#fff';x.beginPath();x.moveTo(30,-70);x.quadraticCurveTo(20,-55,21,-34);x.lineTo(29,-34);x.quadraticCurveTo(28,-56,40,-73);x.fill();
  // occhialoni e occhio deciso
  x.strokeStyle=O;x.lineWidth=6;x.beginPath();x.moveTo(22,-46);x.lineTo(54,-44);x.stroke();pel(()=>x.ellipse(63,-44,15,13,.05,0,7),'#fff',5);x.fillStyle=O;x.beginPath();x.ellipse(68,-42,5,7,0,0,7);x.fill();x.lineWidth=5;x.beginPath();x.moveTo(51,-56);x.lineTo(75,-49);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(70,-45,1.8,0,7);x.fill();
  x.restore()}
// La scia: nuvole che si gonfiano verso la coda dello scooter
function scia(x,x0,y0,x1,y1,r0,r1,n=9){const P=Array.from({length:n},(_,i)=>{const t=i/(n-1);return[lerp(x0,x1,t),lerp(y0,y1,t),lerp(r0,r1,t)]});
  const B=P.flatMap(([a,b,r],i)=>[[a,b-r*.5,r*(i%2?.62:.74)],[a+r*.2,b+r*.5,r*(i%2?.76:.6)],[a,b,r*.8]]);for(const[g,col]of[[5,'#1a1210'],[0,'#c9c4ba']]){x.fillStyle=col;x.beginPath();for(const[a,b,r]of B){x.moveTo(a+r+g,b);x.arc(a,b,r+g,0,7)}x.fill()}
  x.fillStyle='#fffdf6';x.beginPath();for(const[a,b,r]of B){x.moveTo(a+r*.92,b-r*.12);x.arc(a,b-r*.12,r*.9,0,7)}x.fill()}
// Altezza lungo la fiancata: la curva vera del pannello, spezzata negli stessi punti in cui geoPic la divide in facce
const alt=(()=>{const f=v=>{const e=Math.cos(clamp(v,0,1)*Math.PI);return .5-.5*Math.sign(e)*Math.pow(Math.abs(e),2/3.2)},T=[...[0,1,2,3,4,5,6,7,7.2,7.92,9,10,11,12].map(j=>j/12*.6),...[1,2,3,4,5,6,7,8].map(j=>.6+j/8*.4)].map(v=>[v,f(v)]);return v=>lineare(T,v)})();
function fiancoTeam(X,reg,look){const mir=reg==='bl',B=BODY[look.r],S=X.canvas.width,k=S/512,ox=215,oy=292,w=445,h=332,c=look.c,cv=document.createElement('canvas');cv.width=Math.ceil(w*k);cv.height=Math.ceil(h*k);const x=cv.getContext('2d',{willReadFrequently:true});
  const flip=f=>{x.save();x.scale(k,k);if(mir){x.translate(w,0);x.scale(-1,1)}x.translate(-ox,-oy);f();x.restore()},testo=(t,a,b,H,col,o)=>{x.save();x.scale(k,k);pathText(x,t,mir?w-(a-ox):a-ox,b-oy,H,col,{...o,rot:mir?-o.rot:o.rot});x.restore()};
  flip(()=>{x.fillStyle=c[0];x.fillRect(ox,oy,w,h);
    // fascia bassa e linee di velocità
    x.fillStyle=c[2];x.beginPath();x.moveTo(ox,410);x.quadraticCurveTo(400,528,670,556);x.lineTo(670,640);x.lineTo(ox,640);x.fill();x.strokeStyle=c[1];x.lineWidth=5;x.beginPath();x.moveTo(ox,404);x.quadraticCurveTo(400,522,670,550);x.stroke();
    x.lineCap='round';x.lineWidth=4;for(const[a,b,l]of[[455,372,60],[588,388,50],[596,470,40]]){x.beginPath();x.moveTo(a,b);x.lineTo(a+l,b+5);x.stroke()}
    scia(x,470,486,250,340,30,74);x.translate(519,470);x.rotate(.06);x.scale(.86,.86);saetta(x,c)});
  testo('TEAM',366,386,36,c[0],{rot:.24,sx:1.2});testo('BEEP BEEP',378,425,48,'#d3151d',{rot:.24,sx:1.05,max:140,st:'#fff'});testo('MALOSSI',560,580,24,inkOn(c[2]),{rot:.06,sx:1.3});
  // dal piano alla texture: per ogni punto (s, q) della carrozzeria si legge il disegno dove quel punto sta davvero
  const s=x.getImageData(0,0,cv.width,cv.height).data,W=cv.width,H=cv.height,a=AT[reg],n=Math.round(a[2]*S),D=new ImageData(n,n),d=D.data,top=[],bot=[];for(let i=0;i<n;i++){const u=mir?1-(i+.5)/n:(i+.5)/n;top[i]=tab(B.top,u,1);bot[i]=tab(B.bot,u,1)}
  for(let j=0;j<n;j++){const v=(j+.5)/n,r=tab(B.rear,v,1),f=tab(B.front,v,1),q=alt(v);for(let i=0;i<n;i++){const u=mir?1-(i+.5)/n:(i+.5)/n,px=lerp(r,f,u)-ox,X1=clamp((mir?w-px:px)*k-.5,0,W-1.01),Y1=clamp((lerp(top[i],bot[i],q)-oy)*k-.5,0,H-1.01),xi=X1|0,yi=Y1|0,e=X1-xi,g=Y1-yi,p=(yi*W+xi)*4,o=(j*n+i)*4;for(let m=0;m<3;m++)d[o+m]=(s[p+m]*(1-e)+s[p+4+m]*e)*(1-g)+(s[p+W*4+m]*(1-e)+s[p+W*4+4+m]*e)*g;d[o+3]=255}}
  X.putImageData(D,Math.round(a[0]*S),Math.round(a[1]*S))}
