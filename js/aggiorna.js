// Versione della pagina: online corre solo chi ha le stesse regole, quindi una pagina rimasta aperta da giorni si ricarica da sola.
// Il numero è il ?v= di gioco.js. L'indirizzo con ?v= evita la copia vecchia tenuta dal browser, poi viene ripulito
const Aggiorna={mia:+(/\?v=(\d+)/.exec(document.currentScript?.src||'')||[])[1]||0,ult:0,
  pulisci(){if(/^\?v=\d+$/.test(location.search)){this.da=+location.search.slice(3);history.replaceState(null,'',location.pathname+location.hash)}},
  // vero se sta ricaricando. Mai durante una gara o dentro una stanza
  async guarda(dove=location.hash){if(!this.mia||!WEB||race||Net.r)return false;try{const h=await(await fetch('index.html?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(5000)})).text(),n=+(/gioco\.js\?v=(\d+)/.exec(h)||[])[1]||0;
    if(!(n>this.mia)||this.da===n||race||Net.r)return false;save();location.replace(location.pathname+'?v='+n+dove);return true}catch(e){return false}},
  avvia(){if(this.da)UI.toast('Gioco aggiornato');this.guarda();document.addEventListener('visibilitychange',()=>{if(document.hidden)this.ult=Date.now();else if(this.ult&&Date.now()-this.ult>3e4)this.guarda()})}
};
Aggiorna.pulisci();
