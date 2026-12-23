// Stanze online: ogni pagina simula il proprio scooter e ne trasmette lo stato assoluto.
const Net={room:null,r:null,rid:0,host:false,peers:[],
  async avail(){if(this.room)return true;if(WEB){this.room=P2P;return true}try{this.room=await Promise.race([window.claude?.use?.('room')??null,new Promise(r=>setTimeout(()=>r(null),9000))])}catch(e){}return!!this.room},
  look(){return{...playerLook(),name:S.name,cc:classe()}},
  async join(code,host){if(!await this.avail())throw Error('no');await this.leave();this.r=await this.room.join('zip-'+code,host);this.code=code;this.host=host;this.rid=0;this.db=null;const L=this.look();
    await this.r.presence({k:S.name.slice(0,16),lk:{cc:L.cc,m:L.m,f:L.f,r:L.r,c:L.c,num:L.num,rim:L.rim||null},bo:S.boss&&S.bossOn!==false?1:0,ho:host?Date.now():0,rid:0,f:0});this.off=this.r.onPeers(c=>this.change(c),()=>{UI.netLost()});Chat.apri();},
  clean(p){const q=p.presence||{},l=q.lk||{},col=(x,d)=>/^#[0-9a-f]{6}$/i.test(x)?x:d,c=Array.isArray(l.c)?l.c:[];return{id:p.peer,me:p.sameTab,ho:+q.ho||0,boss:q.bo===1,look:{cc:[94,100,115,125,180].includes(l.cc)?l.cc:70,m:Object.keys(MODELLI).includes(l.m)?l.m:'zip',f:l.f===2?2:1,r:l.r===2?2:1,c:[col(c[0],'#e1121b'),col(c[1],'#ffffff'),col(c[2],'#111111')],rim:col(l.rim,undefined),num:clamp(Math.round(+l.num)||0,0,999),name:String(q.k||'Pilota').slice(0,16)},raw:q}},
  change(c){this.peers=c.peers.filter(p=>p.kind==='viewer').map(p=>this.clean(p));const h=this.peers.filter(p=>p.ho).sort((a,b)=>a.ho-b.ho)[0];this.isHost=h?h.me:false;this.hostP=h;Chat.leggi(this.peers);
    if(!h&&this.rimborsa())UI.toast('Direttore di gara uscito: posta restituita');
    if(h&&h.raw.rid&&h.raw.rid!==this.rid){const prima=this.rid;this.rid=h.raw.rid;const g=Array.isArray(h.raw.gr)?h.raw.gr.slice(0,12):[];const list=g.map(id=>this.peers.find(p=>p.id===id)).filter(Boolean);const tk=TRACKS.find(t=>t.id===h.raw.tk);if(tk&&list.some(p=>p.me))UI.startOnline(tk.id,clamp(Math.round(+h.raw.lp)||3,1,15),list);
      if(h.raw.tk==='drag'&&g.length){this.db={rid:this.rid,ds:DRAGLEN[h.raw.ds]?+h.raw.ds:605,rd:clamp(Math.round(+h.raw.rd)||1,1,9),gr:g.map(id=>{const p=this.peers.find(p=>p.id===id);return p?{id,me:p.me,boss:p.boss,name:p.look.name,cc:p.look.cc,look:p.look}:null}).filter(Boolean)};this.versa(prima,+h.raw.bg||0);UI.startDrag()}else if(tk){this.db=null;this.rimborsa()}}
    if(this.db&&h&&h.raw.fo===this.db.rid)this.db.force=1;
    if(race&&race.net&&race.R){const p=this.peers.find(p=>p.id===race.R.peer);if(p)race.feed(p.raw);else race.R.gone=true}
    if(race&&race.mode==='online')for(const b of race.bikes)if(b.peer){const p=this.peers.find(p=>p.id===b.peer);if(p&&p.raw.rr===this.rid)b.feed(p.raw);else if(!p&&!b.done){b.gone=true;b.sc.root.visible=false;b.x=9999;b.pos=-1e6}}
    this.salda();UI.netChange()},
  // posta: la decide il direttore di gara, corre solo chi l'accetta, e ognuno muove soltanto i propri soldi. pk è la cifra accettata, pr il tabellone precedente
  bt(){const v=+this.hostP?.raw.bt||0;return[50,100,250,500,1000].includes(v)?v:0},
  accetta(p){return p.raw.pk===this.bt()&&p.raw.pr===this.rid},
  punta(v){if(!this.r)return;this.ac=v?{v,r:this.rid}:null;this.r.presence({pk:v||0,pr:this.rid}).catch(()=>{})},
  versa(prima,v){if(this.db.rd>1)return;this.rimborsa();const a=this.ac;this.ac=null;if(!v||!a||a.v!==v||a.r!==prima||S.money<v||!this.db.gr.some(p=>p.me))return;S.money-=v;S.posta={v,tot:v*this.db.gr.length};save()},
  rimborsa(){if(!S.posta)return 0;S.money+=S.posta.v;S.posta=null;save();return 1},
  salda(){const P=S.posta;if(!P||!this.db)return;const d=this.duels().find(d=>d.a.me||d.b?.me);if(!d||!d.ok)return;if(!d.w){this.rimborsa();UI.toast('Nessun vincitore: posta restituita');return}
    if(!d.w.me){S.posta=null;save();UI.toast('Hai perso la posta di '+eur(P.v))}else if(this.champ()?.me){S.money+=P.tot;S.posta=null;save();UI.toast('Incassi il piatto: '+eur(P.tot))}},
  // drag: esito di ogni sfida, calcolato allo stesso modo da tutti sui dati della stanza
  raw(id){return this.peers.find(p=>p.id===id)?.raw},
  score(p,force){const r=this.raw(p.id);if(!r)return-1;if(r.rr!==this.db.rid)return force?0:null;const s=clamp(+r.s||0,0,999)/1e3;return r.f>0?(p.boss?2000:1000)-r.f:r.f<0||force?s:null},
  duels(force){const D=this.db,o=[];force=force||D.force;for(let i=0;i<D.gr.length;i+=2){const a=D.gr[i],b=D.gr[i+1],x=this.score(a,force),y=b?this.score(b,force):-1;let ok=true,w=null;if(!b)w=x===-1?null:a;else if(x===-1&&y===-1)w=null;else if(x===-1)w=b;else if(y===-1)w=a;else if(x==null||y==null)ok=false;else w=x>=y?a:b;o.push({a,b,ok,w})}return o},
  champ(){const D=this.db;if(!D)return null;const L=this.duels();return L.length===1&&L[0].ok&&L[0].w||null},
  dragGo(ids,ds,rd,bg=0){let r=(Date.now()%1e9)|0||1;if(r===this.rid)r++;this.r.presence({rid:r,tk:'drag',ds,rd,bg,gr:ids}).catch(()=>{})},
  dragNew(ds){const v=this.bt(),a=this.peers.filter(p=>!v||this.accetta(p)).slice(0,12).map(p=>p.id);if(a.length<2){UI.toast(v&&this.peers.length>1?'Servono almeno due piloti che accettano la posta':'Serve almeno un altro pilota nella stanza');return}for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}this.dragGo(a,ds,1,v)},
  dragNext(){const L=this.duels(true),w=L.filter(d=>d.w&&!d.b).concat(L.filter(d=>d.w&&d.b)).map(d=>d.w.id);if(w.length>1)this.dragGo(w,this.db.ds,this.db.rd+1);else{this.db.force=1;this.r.presence({fo:this.rid}).catch(()=>{});UI.netChange()}},
  start(tk,lp){this.r.presence({rid:(Date.now()%1e9)|0||1,tk,lp,gr:this.peers.slice(0,12).map(p=>p.id)}).catch(()=>{})},
  send(P,now){if(!this.r||now-(this.ls||0)<70)return;this.ls=now>1e11?0:now;if(P.packet){this.r.presence(P.packet()).catch(()=>{});return}const r=(x,k)=>Math.round(x*k)/k;this.r.presence({rr:this.rid,x:r(P.x,100),z:r(P.z,100),h:r(P.h%(Math.PI*2),1e3),v:r(P.v,100),l:r(P.lean,100),p:r(P.pos||-50,10),n:P.lap,t:P.thr>.1?1:0,dn:P.down>0?1:0,f:P.done?r(P.total,1e3):0,b:r(P.best||0,1e3)}).catch(()=>{})},
  async leave(){Chat.via();if(S.posta){S.posta=null;save()}this.ac=null;this.hostP=null;if(this.off)this.off();this.off=null;const r=this.r;this.r=null;this.peers=[];this.db=null;if(r)try{await r.leave()}catch(e){}}
};
