// Motore grafico, officina 3D, gara.
const isTouch=matchMedia('(pointer:coarse)').matches;
const GFX={q:1,
  init(cv){this.r=new THREE.WebGLRenderer({canvas:cv,antialias:!isTouch,powerPreference:'high-performance'});this.r.toneMapping=THREE.ACESFilmicToneMapping;this.r.toneMappingExposure=1.06;this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;this.cam=new THREE.PerspectiveCamera(55,1,.12,1900);this.quality(S.opt.gfx);addEventListener('resize',()=>this.size());},
  quality(q){this.q=q==='bassa'?0:q==='alta'?2:isTouch?0:1;this.size()},
  size(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.5,2][this.q]));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}};
class Garage{
  constructor(){const s=this.scene=new THREE.Scene();s.background=C3('#8f9aa0');s.fog=new THREE.Fog('#8f9aa0',9,20);this.a=.8;this.y=1.2;this.dist=3.5;this.auto=true;
    s.add(new THREE.HemisphereLight('#ffffff','#55606a',1.7));const d=new THREE.DirectionalLight('#fff6e6',3.1);d.position.set(3,5,3.5);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-2.5,right:2.5,top:2.5,bottom:-2.5});d.shadow.bias=-.0006;d.shadow.normalBias=.02;s.add(d);const b=new THREE.DirectionalLight('#cfe3ff',1.5);b.position.set(-3,2.5,-4);s.add(b);
    const W=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),add=(g,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;s.add(o);return o};
    const f=add(new THREE.PlaneGeometry(40,40),W('#65727d',.38,.1),0,0,0);f.rotation.x=-Math.PI/2;f.castShadow=false;
    for(const z of[-1.5,1.5]){const l=add(new THREE.PlaneGeometry(40,.1),W('#f2c200',.6),0,.003,z);l.rotation.x=-Math.PI/2;l.castShadow=false}
    for(let k=0;k<4;k++){const a=k*Math.PI/2,x=Math.cos(a)*6.5,z=Math.sin(a)*6.5,g=(gm,m,dx,y,dz=0)=>add(gm,m,x-Math.sin(a)*dx-Math.cos(a)*dz,y,z+Math.cos(a)*dx-Math.sin(a)*dz,-a+Math.PI/2);
      g(new THREE.BoxGeometry(13,4.4,.2),W('#c9d0d3'),0,2.2);g(new THREE.BoxGeometry(13,.35,.24),W('#d3151d'),0,3.1);
      g(new THREE.BoxGeometry(1.1,1.5,.6),W('#1f6b3c',.5),-3.2,.75,.5);g(new THREE.BoxGeometry(1.3,.95,.6),W('#d3151d',.45),-1.7,.48,.5);for(let i=0;i<4;i++)g(new THREE.BoxGeometry(1.2,.02,.02),W('#e8e8e8',.3,.6),-1.7,.22+i*.21,.81);
      g(new THREE.BoxGeometry(2.4,.08,.75),W('#9b7a50'),1.6,.9,.5);for(const q of[-1,1])g(new THREE.BoxGeometry(.08,.9,.6),W('#33373b'),1.6+q*1.1,.45,.5);g(new THREE.CylinderGeometry(.3,.3,.8,20),W('#2a55a8',.5),3.9,.4,.5);
      for(let i=0;i<5;i++)g(new THREE.TorusGeometry(.17,.06,8,20),W('#151515'),.7+i*.42,1.95,.2)}
    // cavalletto rosso da box
    const st=new Geo(),R='#c0121a';for(const z of[-.17,.17]){rod(st,[-.12,.1,z],[-.02,.33,z*.6],.013,R);rod(st,[.16,.1,z],[.05,.33,z*.6],.013,R);st.add(cyl(.045,.045,.04,16),'#ecebe6',M(.17,.045,z*1.15,Math.PI/2))}rod(st,[-.12,.1,-.17],[-.12,.1,.17],.013,R);rod(st,[.16,.1,-.17],[.16,.1,.17],.013,R);rod(st,[-.02,.33,-.1],[.05,.33,.1],.013,R);
    const m=new THREE.Mesh(st.build(),mats().solid);m.castShadow=true;s.add(m);
    this.sc=new Scooter(playerLook(),{tex:2048});this.sc.body.position.set(-WB/2,.06,0);s.add(this.sc.root);
    const env=new THREE.Scene();env.add(new THREE.HemisphereLight('#fff','#667',3));const bx=(c,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c}));o.position.set(x,y,z);env.add(o)};env.background=C3('#8a949b');bx('#ffffff',0,6,0,6,.1,2);bx('#ffffff',6,3,0,.1,3,4);bx('#dfe9ff',-6,3,2,.1,3,4);bx('#4a5258',0,-3,0,20,.1,20);const pm=new THREE.PMREMGenerator(GFX.r);s.environment=this.env=pm.fromScene(env,.03).texture;pm.dispose();
  }
  refresh(){this.sc.build(playerLook());}
  frame(dt){if(this.auto&&!matchMedia('(prefers-reduced-motion:reduce)').matches)this.a+=dt*.14;const c=GFX.cam,w=innerWidth,h=innerHeight,p=document.querySelector('.panel'),r=p&&p.getBoundingClientRect();
    let ox=0,oy=0,k=1;if(r&&r.width){if(r.width<w*.8)ox=-(r.right)/2*(r.right<w*.75?1:.96),k=clamp((w-r.right)/h/1.05,.45,1);else{oy=(h-r.top)/2;k=clamp(r.top/h*1.25*Math.min(1.2,1),.35,1)}}
    const z=ox?1/k:Math.max(1/k,.78*h/w*Math.min(1,1)),D=this.dist;c.fov=Math.min(88,2*Math.atan(Math.tan(.28)*z)*180/Math.PI);c.position.set(Math.cos(this.a)*D,this.y,Math.sin(this.a)*D);c.lookAt(0,.58,0);c.setViewOffset(w,h,ox,oy,w,h);c.updateProjectionMatrix();GFX.r.render(this.scene,c)}
}
const fmt=t=>{if(!t||!isFinite(t))return'–';const m=Math.floor(t/60),s=t-m*60;return(m?m+':':'')+(m&&s<10?'0':'')+s.toFixed(3).replace('.',',')};
class Race{
  constructor(o){Object.assign(this,{mode:'race',laps:5,assist:S.opt.assist,t:-9,ended:false,fx:{},bikes:[],msgs:[]},o);
    this.rnd=mulberry((Math.random()*1e9)|0);const D=this.def=trk(this.track),T=this.T=new Track(D),q=GFX.q;
    const s=this.scene=new THREE.Scene();s.fog=new THREE.Fog(D.sky[1],180,900);const sun=new THREE.Vector3(...D.sun).normalize();this.sunV=sun;
    s.add(new THREE.HemisphereLight(D.sky[1],D.grass[1],1.55));const l=this.sun=new THREE.DirectionalLight(D.sunC,3);l.castShadow=true;const ms=[1024,2048,2048][q];l.shadow.mapSize.set(ms,ms);const e=q?34:20;Object.assign(l.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:170});l.shadow.bias=-.0008;l.shadow.normalBias=.04;s.add(l,l.target);s.environment=garage.env;T.build(s,q);
    for(const m of Object.values(mats()))m.envMapIntensity=.55;
    const mk=(look,me)=>{const c=new Scooter(look,{tex:me?2048:q?1024:512,lo:!me,rider:1});s.add(c.root);return c};
    this.setup=getAdj(this.track);this.c=calc(S.mount,this.setup,D);const P=this.P=new Player({id:'me',name:S.name,num:S.num},mk(playerLook(),1));P.setup(this.c);
    this.prof=T.profile(this.c.grip*(this.assist===0?.87:.94),this.c.brake*8.2,null,5);
    const df=rivali(DIFF[this.diff||S.diff]);
    if(this.mode==='race'){for(const id of this.grid){if(id==='me'){this.bikes.push(P);continue}const r=RIDERS.find(r=>r.id===id),b=new Rival(r,mk({f:r.f,r:r.r,c:r.c,num:r.num,name:r.name}));b.setup(T,df,this.rnd);this.bikes.push(b)}this.bikes.forEach((b,i)=>b.place(T,-9-i*4.5,i%2?2:-2))}
    else if(this.mode==='online'){this.peers.forEach((p,i)=>{let b;if(p.me)b=P;else{b=new Remote({id:p.id,name:p.look.name,num:p.look.num},mk(p.look));b.peer=p.id;b.cc=p.look.cc}b.place(T,-9-i*4.5,i%2?2:-2);if(!p.me){b.tx=b.x;b.tz=b.z;b.th=b.h;b.tl=0;b.age=0;b.fresh=1}this.bikes.push(b)})}
    else{this.bikes=[P];P.place(T,-70,0);P.v=11}
    this.roll=this.mode==='qual'||this.mode==='free';if(this.roll)this.t=0;else this.t=this.mode==='online'?-6.5:-5.2;
    this.camP=new THREE.Vector3();this.camH=P.h;this.first=true;this.L=0;this.cm=S.opt.cam;this.record=S.best[this.track];HUD.start(this);Snd.init();Snd.tipo(voce());
  }
  msg(t,k=''){this.msgs.push([t,k,performance.now()]);HUD.msg(t,k)}
  onLap(b,now){
    if(b.lap===0){b.lap=1;b.t0=now;return}const lt=now-b.t0;b.t0=now;b.last=lt;if(!b.best||lt<b.best)b.best=lt;b.lap++;
    if(b===this.P&&!b.done){HUD.lap(lt);if(!S.best[this.track]||lt<S.best[this.track]){S.best[this.track]=lt;save();this.msg('Nuovo record personale: '+fmt(lt),'good')}else this.msg('Giro '+fmt(lt));}
    if(b.lap>this.laps&&!b.done&&this.mode!=='free'){b.done=true;b.total=now;if(b===this.P){this.endT=now+3.2;this.msg(this.mode==='qual'?'Fine qualifica':'Bandiera a scacchi: '+(this.rank().indexOf(b)+1)+'º','good')}}
    else if(b===this.P&&b.lap===this.laps&&this.mode!=='free')this.msg('Ultimo giro')
  }
  rank(){return this.bikes.slice().sort((a,b)=>a.done&&b.done?a.total-b.total:a.done?-1:b.done?1:(b.pos||-1e5+b.s-(b.s>this.T.len/2?this.T.len:0))-(a.pos||-1e5+a.s-(a.s>this.T.len/2?this.T.len:0)))}
  auto(){const P=this.P,T=this.T,L=4.5+P.v*.42,k=(P.i+Math.round(L/T.ds))%T.N,p=T.at(k*T.ds,T.o[k]),e=angD(Math.atan2(p.z-P.z,p.x-P.x),P.h),yaw=2*P.v*Math.sin(e)/L,cap=Math.atan(this.c.grip*.955),tv=this.prof[(P.i+Math.round(P.v*.16/T.ds))%T.N]*.94;
    return{steer:clamp(Math.atan(yaw*P.v/G)/cap,-1,1),thr:P.v<tv?1:0,brk:P.v>tv+1?clamp((P.v-tv)/3,0,1):0}}
  tick(dt){
    const P=this.P,was=this.t;this.t+=dt;
    if(this.t<0){const n=clamp(Math.floor(this.t+5.2),0,5);if(n!==this.L){this.L=n;this.T.setLights(n);if(n>0)Snd.beep(520)}const I=Input.read();P.thr=I.thr;P.rpm+=((I.thr>.05?3000+I.thr*6500:1900+Math.sin(this.t*20)*80)-P.rpm)*dt*6;for(const b of this.bikes)if(b!==P)b.rpm=6500+Math.sin(this.t*5+b.info.num)*2500;return}
    if(was<0){this.T.setLights(0,true);Snd.beep(1040,.5);this.msg('Via!','good');for(const b of this.bikes)b.ps=null}
    if(P.rotto&&!P.done&&!this.endT)this.endT=this.t+(this.mode==='online'?3:4.5);
    // scia per il giocatore
    P.draft=0;for(const b of this.bikes)if(b!==P){const dx=b.x-P.x,dz=b.z-P.z,f=dx*Math.cos(P.h)+dz*Math.sin(P.h),l=-dx*Math.sin(P.h)+dz*Math.cos(P.h);if(f>1.5&&f<12&&Math.abs(l)<1)P.draft=Math.max(P.draft,1-f/13)}
    P.step(dt,this.test||P.done?this.auto():Input.read(),this.T,this);
    for(const b of this.bikes)if(b!==P)b.step(dt,this.T,this);
    // contatti
    if(P.down<=0)for(const b of this.bikes){if(b===P||b.inv>0||P.inv>0)continue;const dx=b.x-P.x,dz=b.z-P.z,f=dx*Math.cos(P.h)+dz*Math.sin(P.h),l=-dx*Math.sin(P.h)+dz*Math.cos(P.h);
      if(Math.abs(f)<1.55&&Math.abs(l)<.62){const rv=(P.v-b.v)*Math.sign(f||1),o=(.62-Math.abs(l))*Math.sign(l||1);P.x+=Math.sin(P.h)*o*.6;P.z-=Math.cos(P.h)*o*.6;if(b.off!=null)b.off+=o*.5;
        if(rv>0&&Math.abs(f)>.8&&f>0){if(b.down>0||rv>9){P.fall(this,-Math.sign(l)||1)}else{P.v=Math.max(0,b.v-.5);b.v+=rv*.2}}this.fx.hit=1}}
    if(this.fx.crash){Snd.thud(1.3)}else if(this.fx.hit&&!(this.hitT>this.t)){Snd.thud(.5);this.hitT=this.t+.35}this.fx={};
    if(this.def.prova&&P.down<=0){const v=P.v*3.6;if(v>(this.vm||0))this.vm=v;else if(v<this.vm-2&&this.vm>(S.vmax?.v||0)+.1){S.vmax={v:+this.vm.toFixed(1),n:nomeSc(S.garage[S.sc])};save();this.msg('Nuovo record: '+S.vmax.v.toFixed(1).replace('.',',')+' km/h','good')}}
    if(this.endT&&this.t>this.endT&&!this.ended){this.ended=true;this.finish()}
  }
  finish(){ // stima i tempi di chi è ancora in pista
    const R=this.rank();let k=0;const res=R.map(b=>{let tot=b.total;if(!b.done&&this.mode==='race'){const rem=(this.laps+1)*this.T.len-(b.pos||0);tot=this.t+rem/(this.T.len/(b.best||b.ideal||70));tot=Math.max(tot,this.t+.2+k++*.1)}return{id:b.info.id,name:b.info.name,num:b.info.num,total:b.rotto?0:tot,out:!!b.rotto,best:b.best,done:b.done}});
    if(this.mode==='race')res.sort((a,b)=>a.out-b.out||a.total-b.total);this.onEnd(res,this.P);if(this.mode==='free')UI.fermo(this.back||'veloce')}
  frame(dt){
    if(!this.paused){this.acc=(this.acc||0)+Math.min(dt,.1);while(this.acc>1/120){this.tick(1/120);this.acc-=1/120}}
    const P=this.P;for(const b of this.bikes)b.sync(this.paused?0:dt);
    const c=GFX.cam;c.clearViewOffset();if(innerWidth<innerHeight)c.setViewOffset(innerWidth,innerHeight,0,innerHeight*.13,innerWidth,innerHeight);const v=P.v;let fov=58+Math.min(22,v*.55);
    if(this.cm===1&&P.down<=0){P.sc.rider&&(P.sc.rider.visible=false);const r=P.lean*.95,hx=-.36,hy=1.43-P.tuck*.05;c.position.set(P.x+Math.cos(P.h)*hx+Math.sin(P.h)*-Math.sin(r)*hy,Math.cos(r)*hy,P.z+Math.sin(P.h)*hx+Math.cos(P.h)*Math.sin(r)*hy);const a=P.h+P.st*.8;_v1.set(c.position.x+Math.cos(a)*10,c.position.y-2.1+P.pitch*6,c.position.z+Math.sin(a)*10);c.up.set(-Math.sin(P.h)*Math.sin(r*.72),Math.cos(r*.72),Math.cos(P.h)*Math.sin(r*.72));c.lookAt(_v1);fov+=10}
    else{if(P.sc.rider)P.sc.rider.visible=true;this.camH+=angD(P.h,this.camH)*Math.min(1,dt*(P.down>0?1:6.5));const D=this.cm===2?6.2:3.7,H=this.cm===2?2.6:1.72;const h=this.camH;c.position.set(P.x-Math.cos(h)*D,H+(P.shake?Math.random()*.03:0),P.z-Math.sin(h)*D);_v1.set(P.x+Math.cos(h)*3.4,.82,P.z+Math.sin(h)*3.4);const r=P.lean*.17;c.up.set(-Math.sin(h)*Math.sin(r),Math.cos(r),Math.cos(h)*Math.sin(r));c.lookAt(_v1)}
    if(innerWidth<innerHeight)fov+=14;this.fov=this.fov?this.fov+(fov-this.fov)*Math.min(1,dt*4):fov;c.fov=this.fov;c.far=this.def.big?4800:1900;c.updateProjectionMatrix();
    this.sun.position.set(P.x+this.sunV.x*80,this.sunV.y*80,P.z+this.sunV.z*80);this.sun.target.position.set(P.x+Math.cos(P.h)*8,0,P.z+Math.sin(P.h)*8);
    GFX.r.render(this.scene,c);if(this.paused||this.ended)Snd.silence();else Snd.frame(P,this.bikes,c);HUD.frame(this)}
  dispose(){GFX.cam.far=1900;this.T.dispose();for(const b of this.bikes)b.sc.dispose();GFX.cam.up.set(0,1,0);for(const m of Object.values(mats()))m.envMapIntensity=1;Snd.silence();HUD.stop();if(this.sun.shadow.map)this.sun.shadow.map.dispose()}
}
const Input={k:{},t:{s:0,g:0,b:0},s:0,
  init(){const map={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'g',KeyW:'g',ArrowDown:'b',KeyS:'b',Space:'b'};
    addEventListener('keydown',e=>{const g=e.target,tg=g.tagName;if(!(tg==='TEXTAREA'||tg==='INPUT'&&!/^(range|color|file)$/.test(g.type))&&!e.repeat)UI.cheatKey(e.key||'');if(/INPUT|SELECT|TEXTAREA/.test(tg))return;if(!race)return;if(map[e.code]){this.k[map[e.code]]=1;e.preventDefault()}if(e.repeat)return;if(e.code==='KeyC')this.cam();if(e.code==='KeyR'&&race.P.down<=0&&race.t>0){race.P.reset(race.T)}if(e.code==='Escape'||e.code==='KeyP')UI.pause()});
    addEventListener('keyup',e=>{if(map[e.code])this.k[map[e.code]]=0});addEventListener('blur',()=>{this.k={}});
    const pad=document.getElementById('steer'),nub=pad.firstElementChild;const mv=e=>{const r=pad.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width*2-1,-1,1);this.t.s=Math.sign(x)*Math.pow(Math.abs(x),1.25);nub.style.transform=`translateX(${x*r.width*.36}px)`};
    pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);mv(e)});pad.addEventListener('pointermove',e=>{if(e.pressure>0||e.buttons)mv(e)});for(const n of['pointerup','pointercancel'])pad.addEventListener(n,()=>{this.t.s=0;nub.style.transform=''});
    for(const[id,k]of[['gas','g'],['brake','b']]){const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);this.t[k]=1});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>this.t[k]=0)}},
  cam(){race.cm=(race.cm+1)%3;S.opt.cam=race.cm;save()},
  read(){const now=performance.now(),dt=Math.min(.05,(now-(this.last||now))/1000);this.last=now;let s=(this.k.r?1:0)-(this.k.l?1:0),g=this.k.g?1:0,b=this.k.b?1:0;const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);
    // rampa della tastiera: tocchi brevi = piccole correzioni
    this.s+=clamp(s-this.s,-dt*(s?4.2:7),dt*(s?4.2:7));let st=this.s;if(this.t.s)st=this.t.s;g=Math.max(g,this.t.g);b=Math.max(b,this.t.b);
    if(gp){const a=gp.axes[0]||0;if(Math.abs(a)>.09)st=Math.sign(a)*Math.pow((Math.abs(a)-.09)/.91,1.35);g=Math.max(g,gp.buttons[7]?.value||0,gp.buttons[0]?.pressed?1:0);b=Math.max(b,gp.buttons[6]?.value||0,gp.buttons[1]?.pressed?1:0);const c=gp.buttons[3]?.pressed,p=gp.buttons[9]?.pressed;if(c&&!this.gc)this.cam();if(p&&!this.gp)UI.pause();this.gc=c;this.gp=p}
    return{steer:st,thr:g,brk:b}}
};
const HUD={el:id=>document.getElementById(id),
  start(r){this.r=r;document.body.classList.add('racing');const T=r.T,c=this.el('map'),D=2;let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let i=0;i<T.N;i++){a=Math.min(a,T.x[i]);b=Math.max(b,T.x[i]);e=Math.min(e,T.z[i]);f=Math.max(f,T.z[i])}const k=Math.min(132/(b-a),84/(f-e));c.width=150*D;c.height=100*D;this.m={k:k*D,x:75*D-(a+b)/2*k*D,z:50*D-(e+f)/2*k*D};this.el('msgs').textContent='';this.n=0;this.el('laps').textContent='';
    this.el('leds').innerHTML=Array.from({length:28},(_,i)=>`<i class="${i>23?'r':i>18?'y':''}"></i>`).join('');this.leds=[...this.el('leds').children];this.el('peak').style.left=clamp((r.c.shift/1000-6)/9*100,0,100)+'%'},
  stop(){document.body.classList.remove('racing')},
  msg(t,k){const d=document.createElement('p');d.textContent=t;d.className=k;const m=this.el('msgs');m.append(d);while(m.children.length>2)m.firstChild.remove();setTimeout(()=>d.remove(),2600)},
  lap(t){},
  frame(r){if(this.n++%4)return;const P=r.P,q=r.rank(),set=(i,t)=>{const e=this.el(i);if(e.textContent!==t)e.textContent=t};
    set('spd',String(Math.round(P.v*3.6)));set('rpmn',(Math.round(P.rpm/100)/10).toFixed(1).replace('.',','));const on=clamp((P.rpm/1000-6)/9,0,1)*28;this.leds.forEach((l,i)=>l.classList.toggle('on',i<on));
    set('tmp',Math.round(P.temp)+' °C');this.el('tmp').classList.toggle('hot',P.temp>(r.c.tmax||97)-2);
    const solo=r.bikes.length<2;set('posn',solo?(r.def.prova?Math.round(r.vm||0)+' km/h':r.mode==='qual'?'Qualifica':'Prove'):(q.indexOf(P)+1)+'º');set('posd',solo?(r.def.prova?'di punta':''):'su '+r.bikes.length);
    set('lapn',r.mode==='free'?'Giro '+Math.max(1,P.lap):'Giro '+clamp(P.lap,1,r.laps)+' di '+r.laps);set('cur',P.lap&&r.t>0?fmt(r.t-P.t0).slice(0,-2):'0,0');set('lst',fmt(P.last));set('bst',fmt(S.best[r.track]));
    const w=r.t<0?'Attendi il verde':P.wrong?'Contromano! Premi R':P.grass&&P.v>4?'Fuori pista':P.draft>.3?'In scia':'';set('warn',w);
    if(!solo){const i=q.indexOf(P),nr=Math.min(innerWidth,innerHeight)<500?3:5,a=clamp(i-(nr>>1),0,Math.max(0,q.length-nr));const H=q.slice(a,a+nr).map((b,j)=>{const g=b===P?'':((b.pos||0)-(P.pos||0)),t=b===P||r.t<0?'':(g>0?'−':'+')+(Math.abs(g)/Math.max(9,P.v)).toFixed(1).replace('.',',');return`<li class="${b===P?'me':''}"><b>${a+j+1}</b><span>${esc(b.info.name.split(' ').pop())}</span><em>${t}</em></li>`}).join('');if(H!==this.lh){this.el('rank').innerHTML=H;this.lh=H}}else if(this.lh!==''){this.el('rank').innerHTML='';this.lh=''}
    const c=this.el('map').getContext('2d'),m=this.m,T=r.T;c.clearRect(0,0,300,200);c.beginPath();for(let i=0;i<T.N;i+=2)c.lineTo(T.x[i]*m.k+m.x,T.z[i]*m.k+m.z);c.closePath();c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=11;c.stroke();c.strokeStyle='#fff';c.lineWidth=5;c.stroke();for(const b of q.slice().reverse()){c.beginPath();c.arc(b.x*m.k+m.x,b.z*m.k+m.z,b===P?8:5.5,0,7);c.fillStyle=b===P?'#b9e51e':'#ff3b12';c.fill();c.lineWidth=2;c.strokeStyle='#111';c.stroke()}}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
