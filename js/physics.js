// Dinamica del giocatore, avversari e scooter remoti.
class Bike{
  constructor(info,sc){Object.assign(this,{info,sc,x:0,z:0,h:0,v:0,lean:0,lv:0,s:0,d:0,i:0,lap:0,best:0,last:0,t0:0,total:0,done:false,down:0,inv:0,rpm:1900,thr:0,brk:0,tuck:0,pitch:0,slip:0,st:0,half:false,temp:55,draft:0,kerb:0,grass:0,shake:0})}
  place(T,s,d){const p=T.at(s,d);this.x=p.x;this.z=p.z;this.h=p.h;this.s=s;this.d=d;this.i=p.i;this.v=0;this.lean=0;this.lap=s<0?0:1;this.raw=s;}
  progress(T,s,now,race){ // giri: s grezza 0..len
    const L=T.len;s=((s%L)+L)%L;const p=this.ps;this.ps=s;if(p==null){this.half=s>L*.5;return}
    if(s>L*.4&&s<L*.7)this.half=true;
    if(p>L*.8&&s<L*.2){if(this.back){this.back=false}else if(this.half||this.lap===0){this.half=false;race.onLap(this,now)}}
    else if(p<L*.2&&s>L*.8)this.back=true;
    this.pos=(this.lap+(this.back?-1:0))*L+s;
  }
  sync(dt){const c=this.sc,r=c.root;r.position.set(this.x,0,this.z);
    if(this.down>0){const k=Math.min(1,(this.downT-this.down)*3.2);r.rotation.set(0,-this.h-(this.spinY||0)*Math.min(1,(this.downT-this.down)),0);c.body.rotation.set(this.downS*(1.42)*k,0,0,'YZX');c.body.position.set(-WB/2,.12*k,0);
      if(c.rider){const t=this.downT-this.down;c.rider.position.set(-Math.min(2.4,t*2.6),-.55*k+Math.max(0,Math.sin(t*7))*.25*Math.max(0,1-t),this.downS*-.5*k);c.rider.rotation.set(-this.downS*.3*k,0,t<1?-t*5:-5+0)}return}
    if(c.rider){c.rider.position.set(0,0,0);c.rider.rotation.set(0,0,0)}
    r.rotation.set(0,-this.h-this.slip,0);c.body.rotation.order='YZX';c.body.rotation.set(this.lean,0,this.pitch+this.shake*(Math.random()-.5)*.02);
    c.body.position.set(-WB/2,Math.max(0,-this.pitch)*WB*.95+this.shake*Math.random()*.015,0);
    c.spin(this.v*dt);c.pose(this.tuck,this.lean,this.st);
  }
  crash(side){if(this.down>0||this.inv>0)return false;this.down=this.downT=2.6;this.downS=side||Math.sign(this.lean)||1;this.spinY=this.downS*2.2;this.crashes=(this.crashes||0)+1;return true}
}
class Player extends Bike{
  setup(c){this.c=c;this.temp=60;this.pow=1;this.cook=0;this.slide=0}
  step(dt,I,T,race){
    const c=this.c;let thr=I.thr,brk=I.brk;const as=race.assist;this.inv=Math.max(0,this.inv-dt);
    if(this.down>0){this.down-=dt;this.v=Math.max(0,this.v-9*dt);this.x+=Math.cos(this.h)*this.v*dt;this.z+=Math.sin(this.h)*this.v*dt;this.rpm=1900;this.thr=0;
      const q=T.locate(this.x,this.z,this.i);this.i=q.i;this.d=q.d;if(Math.abs(q.d)>T.off-1)this.v*=.7;
      if(this.down<=0)this.reset(T);return}
    const q=T.locate(this.x,this.z,this.i);this.i=q.i;this.d=q.d;this.s=q.s;const ad=Math.abs(q.d);
    this.kerb=ad>T.hw&&ad<T.hw+.95&&(T.kerb[q.i]&(q.d>0?1:2))?1:0;this.grass=ad>T.hw+.35&&!this.kerb?1:0;
    if(as===0&&!race.free){ // frenata assistita
      const k=(q.i+Math.round((2+this.v*.16)/T.ds))%T.N,lim=race.prof[k]*1.04;if(this.v>lim){const e=clamp((this.v-lim)/3,0,1);brk=Math.max(brk,e*.85);thr*=1-e}}
    this.thr+=clamp(thr-this.thr,-dt*9,dt*6);this.brk+=clamp(brk-this.brk,-dt*12,dt*7);thr=this.thr;brk=this.brk;
    const mu=c.grip*(this.grass?.46:this.kerb?.95:1),g=G;
    // piega
    const cap=Math.atan(mu*(as===2?1.05:as===1?.985:.955)),tgt=I.steer*cap;const kk=52*c.agile,cc=13.2;
    this.lv+=((tgt-this.lean)*kk-this.lv*cc)*dt;this.lean+=this.lv*dt;this.lean=clamp(this.lean,-1.08,1.08);
    const latA=g*Math.tan(this.lean),latU=Math.abs(latA)/(mu*g);
    // freni
    let bm=c.brake*9.6*Math.min(1,mu),b=brk*bm;const room=Math.sqrt(Math.max(.02,1-Math.min(1,latU*latU)));const maxB=mu*g*room*.98;
    if(b>maxB){if(as<2)b=lerp(b,maxB,as===0?1:.9);const ex=b/maxB-1;if(ex>.02)this.slide+=ex*dt*(1.6+(c.bb-70)*.03)}
    // motore
    this.rpm+=(rpmAt(c,this.v,thr)-this.rpm)*Math.min(1,dt*11);
    let F=driveForce(c,this.v,thr)*this.pow/c.mass;const tr=mu*g*room*lerp(.6+.5*Math.min(F,c.wl)/g,(.62+.05*F/5)*1.05,Math.min(1,Math.abs(this.lean)/.3));
    if(F>tr){if(as===2&&Math.abs(this.lean)>.35){this.slip+=Math.sign(this.lean)*(F-tr)*dt*.22;}F=tr*(as===2?.96:1)}
    const lim=c.wl;this.wheel=F>lim-1.2&&this.v>1?(Math.min(F,lim+.4)-lim+1.2)*.16:0;F=Math.min(F,lim);
    this.slip*=1-Math.min(1,dt*(this.thr>.3?1.6:3.2));if(Math.abs(this.slip)>.5&&as===2)this.fall(race,Math.sign(this.lean));
    const tk=thr>.85&&Math.abs(this.lean)<.3&&this.v>14&&brk<.1?1:0;this.tuck+=(tk-this.tuck)*Math.min(1,dt*4);
    const drag=(.5*1.2*(.52-.1*this.tuck)*c.cx*this.v*this.v*(1-.3*this.draft))/c.mass+.18+(this.grass?1.6+this.v*.09:0)+(thr<.05?.9:0);
    this.v=Math.max(0,this.v+(F-b-drag*(this.v>.2?1:0))*dt);
    // imbardata
    let yaw=latA/Math.max(this.v,2.2);yaw=clamp(yaw,-this.v/3.1,this.v/3.1);
    if(latU>1){yaw/=latU;this.slide+=(latU-1)*dt*(as===0?0:as===1?.35:1.5)}else this.slide=Math.max(0,this.slide-dt*.9);
    if(this.grass&&Math.abs(this.lean)>.62)this.slide+=dt*(as===0?.25:.9);
    if(this.slide>.34){this.slide=0;this.fall(race,Math.sign(this.lean))}
    this.h+=yaw*dt;this.st+=(clamp(yaw*WB/Math.max(this.v,2),-.5,.5)-this.st)*Math.min(1,dt*10);
    const hv=this.h-this.slip*.35;this.x+=Math.cos(hv)*this.v*dt;this.z+=Math.sin(hv)*this.v*dt;
    // barriere
    if(ad>T.off-.75){const rel=angD(this.h,q.h),vn=Math.abs(Math.sin(rel))*this.v,o=Math.sign(q.d);const p=T.at(q.s,o*(T.off-.8));this.x=p.x;this.z=p.z;
      if(Math.sin(rel)*o>0){if(vn>7)this.fall(race,o);else{this.v*=.55+.4*Math.cos(rel)**2;this.h-=rel*.6;if(vn>1.5)race.fx.hit=1}}}
    const pt=clamp(this.wheel-b*.012,-.13,.3);this.pitch+=(pt-this.pitch)*Math.min(1,dt*7);this.shake=(this.grass?1:this.kerb?.7:0)*Math.min(1,this.v/12);
    // temperatura
    const load=thr*(.35+.65*Math.min(1,this.rpm/c.peak)),tt=48+(c.heat-48)*(.45+.6*load)-Math.min(6,this.v*.12)+3;this.temp+=(tt-this.temp)*dt/16;
    if(this.temp>97&&!this.seized){this.cook+=dt;this.pow=Math.max(.8,this.pow-dt*.006);if(this.cook>14){this.seized=true;this.pow=.5;race.msg('Grippaggio! Motore danneggiato','bad')}}
    this.progress(T,q.s,race.t,race);
    this.wrong=Math.abs(angD(this.h,q.h))>2&&this.v>3;
  }
  fall(race,s){if(this.crash(s)){race.fx.crash=1;race.msg('Caduta!','bad')}}
  reset(T){const q=T.locate(this.x,this.z,this.i);const p=T.at(q.s,T.o[q.i]);this.x=p.x;this.z=p.z;this.h=p.h;this.i=q.i;this.v=3;this.lean=this.lv=this.slip=this.slide=0;this.pitch=0;this.down=0;this.inv=2.2}
}
class Rival extends Bike{
  setup(T,diff,rnd){const r=this.info;this.mu=diff.grip*(.93+.07*(r.skill-.94)/.06);this.P=diff.p*(.965+.07*(r.skill-.94)/.06)*(1+(rnd()-.5)*.025);this.mass=138;
    this.acc=(v,dr=0)=>Math.min(7.4,this.P*CV/Math.max(v,7)/this.mass)-(.5*1.2*.42*v*v*(1-.3*dr))/this.mass-.18;
    this.prof=T.profile(this.mu,8.2);this.ideal=T.lapTime(T.profile(this.mu,8.2,v=>this.acc(v)));this.off=0;this.form=1;this.nf=0;this.react=.12+rnd()*.35;this.oops=-1}
  step(dt,T,race){
    const N=T.N,L=T.len;this.inv=Math.max(0,this.inv-dt);
    if(this.down>0){this.down-=dt;this.v=Math.max(0,this.v-9*dt);this.x+=Math.cos(this.h)*this.v*dt;this.z+=Math.sin(this.h)*this.v*dt;this.rpm=1900;this.raw+=this.v*dt;if(this.down<=0){this.v=2;this.inv=2;this.lean=0}return}
    if(race.t<this.react)return;
    if((this.nf-=dt)<0){this.nf=5+race.rnd()*6;this.form=1-(1-this.info.cons)*race.rnd()*.55;if(race.t>12&&race.rnd()<(1-this.info.cons)*.09)this.oops=(this.i+20+race.rnd()*60|0)%N}
    const i=this.i,la=(i+Math.max(1,Math.round(this.v*.12/T.ds)))%N;let tv=this.prof[la]*this.form*(1-Math.min(.06,Math.abs(this.off)*.022));
    // traffico
    let want=0,near=null,ng=1e9;for(const o of race.bikes){if(o===this||o.down>0&&o.v<1&&0)continue;let g=o.s-this.s;g=((g%L)+L*1.5)%L-L/2;if(g>0&&g<11&&g<ng&&Math.abs(o.d-this.d)<1.35){ng=g;near=o}}
    this.draft=near&&ng>2?1-ng/12:0;
    if(near){const slow=near.v<this.v+1.2||near.down>0;if(slow){const side=this.side||(near.d>T.o[i]*.3?-1:1);this.side=side;want=near.d+side*1.75-T.o[i];if(Math.abs(near.d+side*1.75)>T.hw-.6){this.side=-side;want=near.d-side*1.75-T.o[i]}}if(ng<2.7&&Math.abs(near.d-this.d)<.95)tv=Math.min(tv,Math.max(2,near.v-.6))}else this.side=0;
    this.off+=clamp(want-this.off,-dt*1.9,dt*1.9);
    if(this.oops>=0&&Math.abs(i-this.oops)<2){this.oops=-1;if(Math.abs(T.lk[i])>.02&&this.v>12){this.crash(Math.sign(T.lk[i]));return}}
    const a=tv>this.v?Math.min((tv-this.v)*3.5,this.acc(this.v,this.draft)):Math.max((tv-this.v)*4,-9);this.v=Math.max(0,this.v+a*dt);this.thr=a>0?1:0;this.brk=a<-2?1:0;
    const kd=1-this.d*T.k[i],ds=this.v*dt/clamp(kd,.6,1.5);const o0=T.o[i];this.raw+=ds;this.s=((this.raw%L)+L)%L;const p0=T.at(this.s,0);this.i=p0.i;const od=T.o[p0.i]-o0;
    this.oS=(this.oS==null?this.d:this.oS);const frac=this.s/T.ds-p0.i,oo=lerp(T.o[p0.i],T.o[(p0.i+1)%N],frac);
    if(this.lo==null)this.lo=oo;const dl=oo-this.lo;this.lo=oo;const err=clamp(oo+this.off,-T.hw+.6,T.hw-.6)-this.d;const vd=clamp(err*1.6,-2.4,2.4);const nd=clamp(this.d+dl+vd*dt,-T.hw+.5,T.hw-.5);
    const yaw=ds>1e-4?Math.atan2(nd-this.d,ds):0;this.d=nd;this.x=p0.x-Math.sin(p0.h)*nd;this.z=p0.z+Math.cos(p0.h)*nd;const hT=p0.h+clamp(yaw,-.5,.5);this.h+=angD(hT,this.h)*Math.min(1,dt*10);
    const lk=T.lk[(p0.i+1)%N];this.lean+=(clamp(Math.atan(this.v*this.v*lk/G),-.95,.95)-this.lean)*Math.min(1,dt*7);this.st=lk*WB*.6;this.tuck+=((this.thr&&Math.abs(this.lean)<.3&&this.v>14?1:0)-this.tuck)*Math.min(1,dt*4);
    this.pitch+=((a>5?.07:a<-4?-.06:0)-this.pitch)*Math.min(1,dt*6);this.rpm=this.v<9?9000:clamp(10500+this.v*70,9000,13800)*(this.thr?1:.72);
    this.kerb=0;this.progress(T,this.s,race.t,race);
  }
}
class Remote extends Bike{ // scooter controllato da un altro giocatore online
  feed(p){const n=k=>Number.isFinite(p[k])?p[k]:0;this.tx=clamp(n('x'),-900,900);this.tz=clamp(n('z'),-900,900);this.th=n('h');this.v=clamp(n('v'),0,110);this.tl=clamp(n('l'),-1.1,1.1);this.pos=n('p');this.lap=n('n');this.thr=n('t')?1:0;if(p.dn&&this.down<=0){this.down=this.downT=2.6;this.downS=1}if(!p.dn)this.down=0;if(p.f>0&&!this.done){this.done=true;this.total=n('f')}this.best=n('b');this.age=0;if(this.fresh==null){this.x=this.tx;this.z=this.tz;this.h=this.th;this.fresh=1}}
  step(dt,T){if(this.tx==null)return;this.age+=dt;if(this.age<1.5){this.tx+=Math.cos(this.th)*this.v*dt;this.tz+=Math.sin(this.th)*this.v*dt}const k=Math.min(1,dt*8);this.x+=(this.tx-this.x)*k;this.z+=(this.tz-this.z)*k;this.h+=angD(this.th,this.h)*k;this.lean+=(this.tl-this.lean)*k;this.tuck+=((this.v>16&&Math.abs(this.lean)<.3?1:0)-this.tuck)*k;this.rpm=clamp(7000+this.v*180,2500,13500);if(this.down>0)this.down=Math.max(.05,this.down-dt);const q=T.locate(this.x,this.z);this.s=q.s;this.d=q.d;this.i=q.i}
}
