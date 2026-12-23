// Stanze online: ogni pagina simula il proprio scooter e ne trasmette lo stato assoluto.
const Net={room:null,r:null,rid:0,host:false,peers:[],
  async avail(){if(this.room)return true;if(WEB){this.room=P2P;return true}try{this.room=await Promise.race([window.claude?.use?.('room')??null,new Promise(r=>setTimeout(()=>r(null),9000))])}catch(e){}return!!this.room},
  look(){return{...playerLook(),name:S.name,cc:classe()}},
  async join(code,host){if(!await this.avail())throw Error('no');await this.leave();this.r=await this.room.join('zip-'+code,host);this.code=code;this.host=host;this.rid=0;const L=this.look();
    await this.r.presence({k:S.name.slice(0,16),lk:{cc:L.cc,f:L.f,r:L.r,c:L.c,num:L.num,rim:L.rim||null},ho:host?Date.now():0,rid:0,f:0});this.off=this.r.onPeers(c=>this.change(c),()=>{UI.netLost()});},
  clean(p){const q=p.presence||{},l=q.lk||{},col=(x,d)=>/^#[0-9a-f]{6}$/i.test(x)?x:d,c=Array.isArray(l.c)?l.c:[];return{id:p.peer,me:p.sameTab,ho:+q.ho||0,look:{cc:[94,100,115].includes(l.cc)?l.cc:70,f:l.f===2?2:1,r:l.r===2?2:1,c:[col(c[0],'#e1121b'),col(c[1],'#ffffff'),col(c[2],'#111111')],rim:col(l.rim,undefined),num:clamp(Math.round(+l.num)||0,0,999),name:String(q.k||'Pilota').slice(0,16)},raw:q}},
  change(c){this.peers=c.peers.filter(p=>p.kind==='viewer').map(p=>this.clean(p));const h=this.peers.filter(p=>p.ho).sort((a,b)=>a.ho-b.ho)[0];this.isHost=h?h.me:false;this.hostP=h;
    if(h&&h.raw.rid&&h.raw.rid!==this.rid){this.rid=h.raw.rid;const g=Array.isArray(h.raw.gr)?h.raw.gr.slice(0,12):[];const list=g.map(id=>this.peers.find(p=>p.id===id)).filter(Boolean);const tk=TRACKS.find(t=>t.id===h.raw.tk);if(tk&&list.some(p=>p.me))UI.startOnline(tk.id,clamp(Math.round(+h.raw.lp)||3,1,15),list)}
    if(race&&race.mode==='online')for(const b of race.bikes)if(b.peer){const p=this.peers.find(p=>p.id===b.peer);if(p&&p.raw.rr===this.rid)b.feed(p.raw);else if(!p&&!b.done){b.gone=true;b.sc.root.visible=false;b.x=9999;b.pos=-1e6}}
    UI.netChange()},
  start(tk,lp){this.r.presence({rid:(Date.now()%1e9)|0||1,tk,lp,gr:this.peers.slice(0,12).map(p=>p.id)}).catch(()=>{})},
  send(P,now){if(!this.r||now-(this.ls||0)<70)return;this.ls=now;const r=(x,k)=>Math.round(x*k)/k;this.r.presence({rr:this.rid,x:r(P.x,100),z:r(P.z,100),h:r(P.h%(Math.PI*2),1e3),v:r(P.v,100),l:r(P.lean,100),p:r(P.pos||-50,10),n:P.lap,t:P.thr>.1?1:0,dn:P.down>0?1:0,f:P.done?r(P.total,1e3):0,b:r(P.best||0,1e3)}).catch(()=>{})},
  async leave(){if(this.off)this.off();this.off=null;const r=this.r;this.r=null;this.peers=[];if(r)try{await r.leave()}catch(e){}}
};
