// "Prova in gara" dell'editor: il gioco vero si apre già sulla pista scelta, anche se è una bozza.
{
  const id = new URLSearchParams(location.search).get('pista');

  // il gioco parte quando i caratteri sono caricati, e allora crea il garage
  const attesa = setInterval(() => {
    if (!garage) {
      return;
    }

    clearInterval(attesa);

    if (RETTI.some(r => r.id === id)) {
      UI.scelteGara.modo = 'solo';
      AZIONI.dst(id);
      AZIONI.ddist(strada(id).dist.at(-1));
      UI.go('drag');
    }
  }, 100);
}
