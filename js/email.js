// Indirizzi email accettati per registrarsi. Si parte dai fornitori veri invece che da un elenco di
// caselle usa e getta, che cambia ogni giorno. Lo stesso elenco è in emailBuona(), in
// strumenti/firestore.rules: se si cambia, vanno cambiati insieme.
const Email = {
  DOMINI: [
    ...['gmail.com', 'googlemail.com', 'icloud.com', 'me.com', 'mac.com'],
    ...['outlook.com', 'outlook.it', 'hotmail.com', 'hotmail.it', 'live.com', 'live.it', 'msn.com'],
    ...['yahoo.com', 'yahoo.it', 'ymail.com', 'rocketmail.com', 'aol.com'],
    ...['libero.it', 'virgilio.it', 'inwind.it', 'iol.it', 'blu.it', 'giallo.it'],
    ...['tim.it', 'alice.it', 'tin.it', 'tiscali.it', 'fastwebnet.it', 'vodafone.it', 'teletu.it'],
    ...['aruba.it', 'email.it', 'poste.it'],
    ...['proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.net', 'gmx.de', 'web.de'],
    ...['hotmail.fr', 'hotmail.es', 'hotmail.de', 'hotmail.co.uk', 'outlook.fr', 'outlook.es'],
    ...['outlook.de', 'live.fr', 'live.co.uk', 'yahoo.fr', 'yahoo.es', 'yahoo.de', 'yahoo.co.uk'],
    ...['orange.fr', 'free.fr', 't-online.de', 'bluewin.ch'],
  ],

  dominio: email => String(email).split('@').pop().trim().toLowerCase(),
  scritta: email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  accettata: email => Email.scritta(email) && Email.DOMINI.includes(Email.dominio(email)),

  // lettere da cambiare per passare da una parola all'altra
  distanza(a, b) {
    let riga = Array.from({ length: b.length + 1 }, (_, i) => i);

    for (let i = 1; i <= a.length; i++) {
      const nuova = [i];

      for (let j = 1; j <= b.length; j++) {
        nuova[j] = Math.min(
          riga[j] + 1,
          nuova[j - 1] + 1,
          riga[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
      }

      riga = nuova;
    }

    return riga[b.length];
  },

  // "gmial.com" → "gmail.com", o niente
  simile(dominio) {
    const [vicino, scarto] = this.DOMINI.map(d => [d, this.distanza(dominio, d)]).sort(
      (a, b) => a[1] - b[1],
    )[0];
    return scarto > 0 && scarto <= (vicino.length > 7 ? 2 : 1) ? vicino : '';
  },

  // perché non va bene, o niente
  problema(email) {
    if (!this.scritta(email)) {
      return 'Controlla l’email: non sembra scritta bene.';
    }

    if (this.accettata(email)) {
      return '';
    }

    const dominio = this.dominio(email);
    const simile = this.simile(dominio);
    return simile
      ? `Controlla l’email: forse volevi scrivere @${simile}, non @${dominio}.`
      : `Gli indirizzi @${dominio} non sono accettati. Usa la tua email vera, per esempio Gmail, ` +
          `Outlook, iCloud, Libero o Yahoo. Le caselle temporanee non valgono.`;
  },
};
