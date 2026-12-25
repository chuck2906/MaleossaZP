// Le strade della drag race. "drag" (SS624) e "regione" vengono dai luoghi reali, le altre tre sono inventate ma con condizioni fisiche plausibili.
// temp: media in °C (dt: escursione), alt: quota in metri, um: umidità minima e massima, vento: [medio, variazione] in m/s, tra: vento di traverso, mu: aderenza del fondo, dist: traguardi
const DRAGDEF={id:'drag',name:'Ponte a Ponte',breve:'Ponte a Ponte',place:'Altofonte (PA)',temp:24,dt:10,alt:250,bump:.25,um:[35,85],vento:[0,4.2],tra:1,mu:1,dist:[150,201,402,605],sky:['#2a66b4','#e9d9bf'],sunC:'#ffdcae',sun:[-.75,.36,.45],hemi:'#8f8166',
  // luce del nuovo motore grafico: cielo a mezza altezza, forza del sole, del cielo e della mappa dei riflessi, colori di terra e alberi che si riflettono
  luce:{medio:'#9dbbd8',sole:3.9,cielo:1.75,env:1.1,esp:1.06,terra:'#8d7a52',bosco:'#4c5836',foschia:[30,2300]},
  d:'Salita vera, verso il viadotto. Si parte sotto il cavalcavia.',f:'Quote: Mapzen/AWS Terrain Tiles. Case, vegetazione e tracciato ricavati da foto aeree Esri.'};
const RETTI=[DRAGDEF,
  {id:'regione',name:'Viale Regione Siciliana',breve:'Viale Regione, Palermo',place:'Palermo',temp:25,dt:9,alt:74,bump:.4,um:[45,85],vento:[0,3.4],tra:.8,mu:.99,dist:[150,201,402,1000,3640],sky:['#3480d2','#d3e2ec'],sunC:'#fff1d8',sun:[-.35,.72,.6],hemi:'#9a917e',
   d:'Dal ponte Corleone, al Baby Luna, fino a La Coccinella. Scende di 39 metri, con due curve larghe: è la strada vera.',f:'Strade ed edifici: © OpenStreetMap contributors e Overture Maps. Quote: Mapzen/AWS Terrain Tiles. Alberi ricavati da foto aeree Esri. Altezze delle case in parte stimate.'},
  {id:'saline',name:'Litoranea delle Saline',breve:'Litoranea delle Saline',place:'Inventata, costa ovest',temp:22,dt:7,alt:2,bump:.15,um:[65,92],vento:[6,3],tra:3,mu:.975,dist:[150,201,402,1000,2000],len:2000,sky:['#3c97dc','#f4e3cb'],sunC:'#ffe9c4',sun:[-.7,.45,-.5],hemi:'#b8ab98',
   d:'Piatta, a livello del mare: aria densa, il motore respira. Ma il vento è forte e il sale sull’asfalto toglie presa.'},
  {id:'aquile',name:'Piano delle Aquile',breve:'Piano delle Aquile',place:'Inventato, montagna',temp:8,dt:7,alt:1480,bump:.3,um:[40,80],vento:[1,3.5],tra:1.4,mu:.985,dist:[150,201,402,1000,1500],len:1500,sky:['#1f62b8','#c9dcec'],sunC:'#fffaf0',sun:[.6,.7,.4],hemi:'#7f8a72',
   d:'A 1480 metri, in salita: l’aria rarefatta toglie circa il 12% di cavalli e l’asfalto è freddo.'},
  {id:'volo',name:'Aviosuperficie Contrada Grano',breve:'Aviosuperficie Contrada Grano',place:'Inventata, entroterra',temp:32,dt:6,alt:320,bump:.45,um:[20,45],vento:[0,3],tra:1.6,mu:1.03,dist:[150,201,402,1000,1800],len:1800,sky:['#4b93d6','#efe6cf'],sunC:'#fff0cc',sun:[.3,.85,-.4],hemi:'#c2a868',lar:9,
   d:'Vecchia pista di volo in cemento: presa ottima e quasi piana, ma il caldo mette alla prova il motore.'}];
const DRAGLEN={150:'150 m',201:'1/8 di miglio',402:'1/4 di miglio',1000:'1 km'};
const distN=d=>DRAGLEN[d]||'Tutto, '+String(d).replace(/(\d)(\d{3})$/,'$1.$2')+' m';
const strada=id=>RETTI.find(r=>r.id===id)||DRAGDEF;
// Distanza scelta, se quella strada ce l'ha; altrimenti la più vicina
const distPer=(D,d)=>D.dist.includes(d)?d:D.dist.reduce((a,b)=>Math.abs(b-d)<Math.abs(a-d)?b:a);
const vie={},via3d=D=>vie[D.id]||(vie[D.id]=new DragRoad(D)); // tracciati già calcolati
const pendenza=(D,d)=>via3d(D).Y(d)/d;
const u16=b=>{const s=atob(b),a=new Uint16Array(s.length/2);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8;return a};
// d positivo = lato destro nel senso di marcia (corsia del giocatore). s = 0 alla partenza
class DragRoad{
  constructor(def=DRAGDEF){this.def=def;this.ds=5;this.hw=5.6;this.x=[];this.z=[];this.y=[];this.h=[];
    if(def.id==='drag')this.punti(PIOPPO);else if(def.id==='regione')this.punti(REGIONE);else this.libera(def);
    const n=this.N=this.x.length;for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);this.h.push(Math.atan2(this.z[b]-this.z[a],this.x[b]-this.x[a]))}
    if(def.id==='drag'){this.impalcato();const D=PIOPPO,g=(o,cl)=>{const d=u16(o.b),h=Math.round(d.length/o.w),x0=o.r?-o.r:o.x,z0=o.r?-o.r:o.z;return(x,z)=>{const u=(x-x0)/o.d,v=(z-z0)/o.d;if(cl&&(u<0||v<0||u>o.w-1||v>h-1))return null;const U=clamp(u,0,o.w-1.001),V=clamp(v,0,h-1.001),i=U|0,j=V|0,a=U-i,b=V-j,q=j*o.w+i;return((d[q]*(1-a)+d[q+1]*a)*(1-b)+(d[q+o.w]*(1-a)+d[q+o.w+1]*a)*b)/o.k+o.o}};
      this.near=g(D.near,true);this.far=g(D.far)}}
  punti(D){const n=(D.x.length-1)*2+1;this.A=D.a;for(let i=0;i<n;i++){const k=i>>1,f=(i&1)/2,g=a=>f?(a[k]+a[k+1])/2:a[k];this.x.push(g(D.x));this.z.push(g(D.z));this.y.push(g(D.y))}}
  // SS624 oltre l'arrivo: le quote del terreno scendono nel vallone, ma il viadotto vero sale con pendenza costante. Si tocca solo dopo i 620 m
  impalcato(){const i0=(620+this.A)/5,i1=(1105+this.A)/5,y0=this.y[i0],g0=(this.y[i0]-this.y[i0-2])/10,g=(this.y[i1]-y0-g0*40)/(1105-620-40),d=[];let y=y0;for(let i=i0+1;i<this.N0();i++){const s=(i-i0)*5;if(i<=i1){y+=5*lerp(g0,g,clamp(s/80,0,1));d.push(y)}else d.push(this.y[i]+y-this.y[i1])}d.forEach((v,k)=>this.y[i0+1+k]=v)}
  N0(){return this.x.length}
  // trincea prima dell'arrivo: altezza dei muri ai lati (misurata sulle foto aeree)
  taglio(s){const k=(a,b)=>{const t=clamp((s-a)/(b-a),0,1);return t*t*(3-2*t)};return this.def.id==='drag'?5.35*(.5*k(536,548)+.5*k(548,574))*(1-k(612,654)):0}
  // strade inventate: rettilineo con una deriva appena percettibile, altimetria da formula
  libera(D){this.A=150;const q={saline:s=>.18*Math.sin(s/210)-.18*Math.sin(0),aquile:s=>s<0?s*.026:.026*s+.012*Math.max(0,Math.min(s,900)-120)-.016*Math.max(0,s-1050),volo:s=>-.0045*s+.35*Math.sin(s/330)}[D.id];
    const c={saline:900,aquile:620,volo:1e9}[D.id];let x=0,z=0;for(let s=-150;s<=D.len+700;s+=5){this.x.push(x);this.z.push(z);this.y.push(q(s));const h=Math.sin(s/c)*(c>1e8?0:.03);x+=Math.cos(h)*5;z+=Math.sin(h)*5}
    const i=30,X=this.x[i],Z=this.z[i],Y=this.y[i];this.x=this.x.map(v=>v-X);this.z=this.z.map(v=>v-Z);this.y=this.y.map(v=>v-Y)}
  ix(s){const u=clamp((s+this.A)/this.ds,0,this.N-1.001);return[u|0,u%1]}
  Y(s){const[i,t]=this.ix(s);return lerp(this.y[i],this.y[i+1],t)}
  grade(s){return(this.Y(s+6)-this.Y(s-6))/12}
  curv(s){const[i]=this.ix(s),a=Math.max(0,i-3),b=Math.min(this.N-1,i+3);return angD(this.h[b],this.h[a])/((b-a)*this.ds)}
  at(s,d=0){const[i,t]=this.ix(s),h=this.h[i]+angD(this.h[i+1],this.h[i])*t;return{x:lerp(this.x[i],this.x[i+1],t)-Math.sin(h)*d,z:lerp(this.z[i],this.z[i+1],t)+Math.cos(h)*d,h,y:this.Y(s)}}
  loc(x,z){let b=0,m=1e9;for(let i=0;i<this.N;i+=3){const q=(x-this.x[i])**2+(z-this.z[i])**2;if(q<m){m=q;b=i}}const h=this.h[b],dx=x-this.x[b],dz=z-this.z[b];return{s:b*this.ds-this.A+dx*Math.cos(h)+dz*Math.sin(h),d:-dx*Math.sin(h)+dz*Math.cos(h)}}
  via(s){const k=(a,b,c,d)=>clamp((s-a)/b,0,1)*clamp((c-s)/d,0,1);return this.def.id==='drag'?k(661,8,1190,20):this.def.id==='regione'?k(22,12,190,12):0} // tratto in viadotto
  dem(x,z){const n=this.near(x,z);return n==null?this.far(x,z)-PIOPPO.quota:n}
  ground(x,z,q){q=q||this.loc(x,z);const y=this.Y(q.s),a=Math.abs(q.d),id=this.def.id,sm=k=>k*k*(3-2*k);
    if(id==='drag'){const e=this.dem(x,z),H=this.taglio(q.s),n=H>.02&&a>7.35?lerp(y+H,e,sm(clamp((a-16)/34,0,1))):lerp(y-.12,e,sm(clamp((a-7.5)/30,0,1))),v=this.via(q.s);return v?lerp(n,Math.min(e,y-9-5*clamp((q.s-690)/70,0,1)*clamp((980-q.s)/90,0,1)+Math.min(8,Math.max(0,a-35)*.15)),v):n}
    if(id==='regione'){const D=REGIONE,w=D.of.length,n=D.prof.length/w,u=clamp((q.s+D.a)/40,0,n-1.001),i=u|0,e=k=>lerp(D.prof[i*w+k],D.prof[(i+1)*w+k],u-i)/5,d=clamp(q.d,D.of[0],D.of[w-1]);let k=0;while(k<w-2&&D.of[k+1]<d)k++;const p=y+lerp(e(k),e(k+1),(d-D.of[k])/(D.of[k+1]-D.of[k]));return lerp(lerp(y-.12,p,sm(clamp((a-30)/45,0,1))),Math.min(p-3,y-7),this.via(q.s))}
    if(id==='saline')return y-.12-.55*sm(clamp((a-7.5)/3,0,1));
    if(id==='volo')return y-.12+sm(clamp((a-40)/260,0,1))*(5*Math.sin(x/190)+4*Math.sin(z/130+1)+3);
    return y-.12+sm(clamp((a-9)/70,0,1))*(q.d<0?a*.13:-a*.1)+sm(clamp((a-12)/60,0,1))*(2.6*Math.sin(x/47+z/31)+2*Math.sin(z/23-x/61))}
}
