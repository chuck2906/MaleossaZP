// Stanze online fuori da Claude: collegamento diretto fra i browser (WebRTC, libreria PeerJS).
// Chi crea la stanza fa da ripetitore. Stesso contratto delle stanze di Claude, usato da net.js.
const WEB=!window.claude&&!/claude/.test(location.hostname);
const P2P={
  opt:{}, max:12,
  lib(){return window.Peer?Promise.resolve():this.l||(this.l=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=()=>{this.l=null;no(Error('rete'))};document.head.append(s)}))},
  err(t){const e=Error(t);e.msg=t;return e},
  async join(name,host){
    await this.lib();const HID='trofeozip26-'+name,peer=host?new Peer(HID,this.opt):new Peer(this.opt),T0=20000;
    const data=new Map(),conns=new Map();let me=null,cb=null,lost=null,open=true,up=null,timer=0,mine=false,seen=Date.now();
    const small=d=>d&&typeof d==='object'&&!Array.isArray(d)&&JSON.stringify(d).length<4096;
    const fire=()=>{if(cb&&open)cb({peers:[...data].map(([id,d])=>({peer:id,isMe:id===me,sameTab:id===me,kind:'viewer',presence:d}))})};
    const close=()=>{open=false;clearInterval(timer);removeEventListener('pagehide',close);peer.destroy()};
    const fail=()=>{if(!open)return;close();if(lost)lost()};
    const drop=id=>{const c=conns.get(id);if(!c)return;conns.delete(id);data.delete(id);for(const o of conns.values()){o.dirty.delete(id);o.gone.push(id)}try{c.c.close()}catch(e){}fire()};
    const mark=id=>{for(const[k,o]of conns)if(k!==id)o.dirty.add(id)};
    addEventListener('pagehide',close);
    try{await new Promise((ok,no)=>{
      const to=setTimeout(()=>no(this.err('Il collegamento non riesce. Controlla la rete, o prova dai dati del telefono.')),T0);
      peer.on('error',e=>{const t=e.type;no(this.err(t==='unavailable-id'?'Codice già in uso. Crea un’altra stanza.':t==='peer-unavailable'?'Nessuna stanza con questo codice. Chi l’ha creata deve tenerla aperta.':t==='browser-incompatible'?'Questo browser non permette il gioco online.':'Il server di collegamento non risponde. Riprova tra poco.'))});
      peer.on('disconnected',()=>{if(open&&!peer.destroyed)setTimeout(()=>{if(open&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch(e){}},1500)});
      peer.on('open',id=>{if(me)return;me=id;data.set(me,{});
        if(host){clearTimeout(to);ok();return}
        up=peer.connect(HID,{serialization:'json',reliable:true});
        up.on('open',()=>{up.send({d:data.get(me)})});
        up.on('data',m=>{seen=Date.now();if(!m||typeof m!=='object')return;if(m.full){no(this.err('La stanza è piena: si corre al massimo in dodici.'));return}
          for(const x of Array.isArray(m.x)?m.x:[])if(x!==me)data.delete(x);
          for(const e of Array.isArray(m.u)?m.u:[])if(Array.isArray(e)&&typeof e[0]==='string'&&e[0]!==me&&small(e[1])&&(data.has(e[0])||data.size<this.max))data.set(e[0],e[1]);
          clearTimeout(to);ok();fire()});
        up.on('close',fail)});
      if(host)peer.on('connection',c=>{c.on('open',()=>{
          if(conns.size>=this.max-1){c.send({full:1});setTimeout(()=>c.close(),800);return}
          conns.set(c.peer,{c,dirty:new Set(data.keys()),gone:[],seen:Date.now()})});
        c.on('data',m=>{const o=conns.get(c.peer);if(!o||o.c!==c)return;o.seen=Date.now();if(m&&small(m.d)){data.set(c.peer,m.d);mark(c.peer);fire()}});
        c.on('close',()=>{if(conns.get(c.peer)?.c===c)drop(c.peer)})});
    })}catch(e){close();throw e}
    let beat=0;
    timer=setInterval(()=>{const now=Date.now(),b=now-beat>2500;if(b)beat=now;
      if(host)for(const[id,o]of conns){if(now-o.seen>15000){drop(id);continue}
        if((o.c.dataChannel?.bufferedAmount||0)>60000)continue;
        if(o.dirty.size||o.gone.length||b){const m={u:[...o.dirty].filter(k=>data.has(k)).map(k=>[k,data.get(k)]),x:o.gone};o.dirty.clear();o.gone=[];try{o.c.send(m)}catch(e){}}}
      else{if(now-seen>15000){fail();return}if((mine||b)&&up.open){mine=false;up.send({d:data.get(me)})}}},60);
    return{presence:async d=>{const n={...data.get(me),...d};if(!small(n))throw Error('grande');data.set(me,n);mine=true;if(host)mark(me);setTimeout(fire,0)},
      onPeers:(f,e)=>{cb=f;lost=e;setTimeout(fire,0);return()=>{cb=lost=null}},leave:async()=>close()};
  }
};
