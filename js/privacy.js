// Privacy e regole: che cosa il gioco salva, dove, chi lo vede e come si toglie. Se cambia qualcosa in
// conto.js, piazza.js, stats.js o p2p.js va aggiornata anche questa pagina.
Object.assign(UI, {
  privacy() {
    return (
      `<section class="panel">${intestazione('Privacy e regole')}<div class="scroller">` +
      `<p>Maleossa ZP è un gioco amatoriale e gratuito, senza pubblicità. Lo gestisce ` +
      `<b>chuck2906</b>, che trovi sul <a href="${CANALE}" target="_blank" rel="noopener">canale ` +
      `Telegram</a>.</p>` +
      (Porta.chiusa
        ? `<h3>Gioco privato</h3><p>Entra solo chi è stato ammesso. Senza account il gioco non si ` +
          `apre; quello che avevi già nel browser resta lì.</p>`
        : `<h3>Se non ti registri</h3><p>Garage, soldi e tempi restano nel tuo browser. Non serve ` +
          `dare nessun dato.</p>`) +
      `<h3>Se ti registri</h3><ul>` +
      `<li><b>Email e password</b>: servono per entrare e per recuperare la password. Gli altri ` +
      `giocatori non vedono l’email; chi gestisce il gioco sì. La password non la vede nessuno.</li>` +
      `<li><b>Nickname</b>: lo vedono tutti.</li>` +
      `<li><b>Progressi</b>: garage, soldi, ricambi e tempi, per ritrovarli su un altro telefono.</li>` +
      `<li><b>Richiesta di accesso</b>: quando il gioco è privato, nickname e quello che scrivi per ` +
      `farti riconoscere li legge solo chi gestisce il gioco. Si cancellano quando ti risponde; ` +
      `resta scritto se sei ammesso o no.</li>` +
      `<li><b>Il tuo team</b>: nome, colori e logo si salvano con i progressi.</li>` +
      `<li><b>Classifica</b>: nickname, scooter, tempo, velocità e data, visibili a ` +
      `${Porta.chiusa ? 'chi è ammesso' : 'tutti'}. In ` +
      `Nickname puoi scegliere di non partecipare.</li>` +
      `<li><b>Giocatori online e sfide</b>: gli altri registrati vedono che stai giocando.</li>` +
      `<li><b>Piazza</b>: i messaggi li leggono tutti i registrati e spariscono dopo 15 minuti. ` +
      `Quelli segnalati restano a chi gestisce il gioco finché non li archivia.</li></ul>` +
      `<h3>Dove finiscono i dati</h3><ul>` +
      `<li>Account, progressi, classifica e Piazza stanno su <b>Firebase</b>, un servizio di ` +
      `Google.</li>` +
      `<li>Le pagine arrivano da <b>GitHub</b>, i caratteri da <b>Google Fonts</b>.</li>` +
      `<li><b>GoatCounter</b> conta visite e gare avviate, senza cookie e senza nickname.</li>` +
      `<li>Nelle stanze i telefoni si collegano fra loro con <b>PeerJS</b> ed <b>ExpressTURN</b>. ` +
      `Chi è in stanza con te può risalire al tuo indirizzo IP: passa il codice solo a chi ` +
      `conosci. Vede anche nome e logo del tuo team. La chat della stanza non viene salvata.</li></ul>` +
      `<p>Come ogni sito, questi servizi ricevono il tuo indirizzo IP.</p>` +
      `<h3>Se hai meno di 14 anni</h3><p>Prima di registrarti chiedi a un genitore.` +
      `${Porta.chiusa ? '' : ' Per giocare da solo non serve registrarsi.'}</p>` +
      `<h3>In Piazza e nelle stanze</h3><ul>` +
      `<li>Niente insulti, minacce o contenuti per adulti.</li>` +
      `<li>Non scrivere nome vero, indirizzo, scuola, telefono o altri dati personali, tuoi o di ` +
      `altri.</li>` +
      `<li>Come logo del team usa solo immagini tue. Quelli degli altri si nascondono da Opzioni.</li>` +
      `<li>Se qualcuno esagera, in Piazza tocca il suo nome: puoi segnalarlo o nasconderlo. Chi ` +
      `gestisce il gioco può cancellare i messaggi e bloccare il giocatore.</li>` +
      `<li>Le corse sono solo nel gioco. Per strada si rispettano le regole.</li></ul>` +
      `<h3>Togliere i tuoi dati</h3><p>Apri Nickname e scegli <b>Elimina account</b>: si ` +
      `cancellano email, nickname, progressi online, tempi in classifica e messaggi. Quello che ` +
      `resta nel browser si cancella da Opzioni, con Ricomincia da zero.</p>` +
      `<div class="row">` +
      pulsante('go', Conto.nick ? 'Nickname' : 'Torna alla registrazione', 'main', 'nick') +
      `</div></div></section>`
    );
  },
});
