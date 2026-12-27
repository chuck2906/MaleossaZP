// Testi e dati delle schede tecniche dei ricambi, e punti da toccare sullo scooter in officina

// a cosa serve ogni tipo di pezzo. extra: cosa cambia quando il tempo resta uguale
const FUNZIONE = {
  car: {
    fa: 'È la base del motore: tiene albero, cilindro e trasmissione. I carter da corsa hanno travasi più grandi e accettano cilindri di cilindrata maggiore.',
    extra: 'Permette di montare altri cilindri',
  },
  cil: {
    fa: 'È il cuore del motore: cilindro, pistone, fasce e testa. Decide cilindrata, potenza e regime di rotazione.',
  },
  alb: {
    fa: 'Trasforma il moto del pistone in rotazione. Uno più robusto regge più giri senza cedere.',
    extra: 'Regge più giri: motore più affidabile',
  },
  carb: {
    fa: 'Dosa aria e benzina. Un diametro maggiore alimenta più cavalli, ma oltre il necessario non porta vantaggi.',
    extra: 'La portata attuale è già sufficiente',
  },
  lam: {
    fa: 'Le lamelle fanno entrare la miscela nel motore e le impediscono di tornare indietro. Più sono pronte, meglio respira agli alti regimi.',
  },
  mar: {
    fa: 'L’espansione sfrutta le onde di pressione dei gas per riempire meglio il cilindro. Rende al massimo se il suo regime è vicino a quello del cilindro.',
  },
  acc: {
    fa: 'Fa scoccare la scintilla al momento giusto e stabilisce il regime massimo del motore.',
    extra: 'Cambiano regime massimo e anticipo regolabile',
  },
  ela: {
    fa: 'Lavorazioni eseguite dal preparatore su travasi, testa e condotti, per ricavare più potenza dallo stesso cilindro.',
  },
  rin: {
    fa: 'Cuscinetti, gabbie e bielle rinforzati: il motore sopporta più giri e più pressione.',
    extra: 'Motore più affidabile agli alti regimi',
  },
  oil: {
    fa: 'Lubrifica pistone, fasce e cuscinetti. Un olio migliore protegge a temperature più alte.',
    extra: 'Protegge meglio alle alte temperature',
  },
  ben: {
    fa: 'Il numero di ottani indica quanta compressione regge prima di detonare.',
    extra: 'Più margine contro la detonazione',
  },
  raf: {
    fa: 'Smaltisce il calore del motore. Più resta fresco, minore è il rischio di grippaggio.',
    extra: 'Motore più fresco e meno a rischio',
  },
  var: {
    fa: 'Regola il rapporto di trasmissione. Un’escursione più ampia dà più spinta in partenza e più velocità massima a parità di motore.',
  },
  fri: {
    fa: 'Collega il motore alla ruota in partenza. Ognuna regge una certa potenza: oltre slitta e si perde velocità, molto oltre si brucia.',
    extra: 'Regge più cavalli',
  },
  gom: {
    fa: 'Trasmettono la potenza all’asfalto. Con molti cavalli una mescola più morbida limita il pattinamento.',
    extra: 'Migliora la tenuta in partenza e in curva',
  },
  fre: {
    fa: 'Dischi, pinze e pastiglie: riducono lo spazio di arresto e aiutano a tenere fermo lo scooter al via.',
    extra: 'Riduce lo spazio di frenata',
  },
  forc: {
    fa: 'Guida la ruota anteriore e assorbe le irregolarità dell’asfalto.',
    extra: 'Migliora la tenuta',
  },
  amm: {
    fa: 'Tiene la ruota posteriore a contatto con l’asfalto, soprattutto in partenza.',
    extra: 'Migliora la tenuta',
  },
  aer: {
    fa: 'Riduce la resistenza dell’aria. Il vantaggio cresce con la velocità e con la distanza.',
  },
  peso: {
    fa: 'Rimuove o sostituisce componenti per ridurre la massa: lo scooter accelera meglio a parità di potenza.',
  },
  zav: {
    fa: 'Peso fissato davanti per ridurre le impennate in partenza. Serve solo con molta potenza.',
    extra: 'Tiene più bassa la ruota anteriore',
  },
  cam: {
    fa: 'Comanda l’apertura delle valvole. Un profilo più spinto fa respirare meglio il motore.',
  },
  tur: {
    fa: 'Comprime l’aria in ingresso: più aria, più benzina, più coppia. Richiede bielle, alimentazione e frizione adeguate.',
  },
  ic: {
    fa: 'Raffredda l’aria compressa dal turbo: più densa e meno soggetta a detonazione.',
    extra: 'Aria più fresca: meno detonazione',
  },
  rul: {
    fa: 'Con la forza centrifuga spostano il variatore. Se scorrono bene la cambiata resta regolare.',
  },
  cin: {
    fa: 'Trasmette la potenza dal variatore alla ruota. Va scelta in base ai cavalli del motore.',
    extra: 'Regge più cavalli',
  },
  cor: {
    fa: 'Tiene in tensione la cinghia e regola il ritorno dei rapporti quando serve più spinta.',
  },
  cpa: {
    fa: 'La superficie su cui fanno presa le masse della frizione. Se si raffredda bene, la frizione non slitta.',
    extra: 'La frizione regge più cavalli',
  },
  rid: { fa: 'Gli ingranaggi finali: meno attrito significa più potenza alla ruota.' },
  cro: {
    fa: 'Mostra velocità, giri, temperatura e tempo. La barra a destra indica il distacco dal tuo record nello stesso punto: se il cursore sale stai migliorando.',
  },
};

// Marche dei ricambi per scooter a marce, lette dal nome. "Quarta corta VMC e crociera DRT" è VMC
const MARCHE =
  /BFA|BGM|Bitubo|Crimaz|Dell’Orto|DEA|Fabbri|Falc|Grimeca|Kingwelle|Malossi|MMW|Parmakit|Pinasco|Polini|Posch|Primatist|Quattrini|Scooter & Service|SIP|Tameni|TM|Vape\b|Vespatronic|VMC|YSS|Zirri|DRT/;
const marcaDi = i => i.name.match(MARCHE)?.[0] || '';

// Dati tecnici mostrati nella scheda: campo del catalogo, nome, come si scrive
const piuPercento = v => (v >= 1 ? '+' : '−') + virg(Math.abs(v - 1) * 100, 1) + '%';
const DATI_TECNICI = {
  cc: ['Cilindrata', v => v + ' cc'],
  p: ['Potenza base', v => virg(v, 1) + ' CV'],
  rpm: ['Regime di potenza', v => v + ' giri/min'],
  rc: ['Compressione', v => virg(v, 1) + ':1'],
  cool: ['Raffreddamento', v => '−' + v + ' °C'],
  max: ['Regime massimo', v => v + ' giri/min'],
  m: ['Resa', piuPercento],
  cap: ['Alimenta fino a', v => virg(v, 1) + ' CV'],
  jet: ['Getto di partenza', v => v],
  lim: ['Limitatore', v => (v > 20000 ? 'Assente' : v + ' giri/min')],
  heat: ['Temperatura', v => (v > 0 ? '+' : '−') + Math.abs(v) + ' °C'],
  giri: ['Regime massimo', v => '+' + v + ' giri/min'],
  mix: ['Percentuale ideale', v => virg(v, 1) + '%'],
  ott: ['Margine di compressione', v => '+' + virg(v, 1)],
  eff: ['Rendimento', v => Math.round(v * 100) + '%'],
  lo: ['Rapporto più corto', v => virg(v)],
  hi: ['Rapporto più lungo', v => virg(v)],
  bite: ['Presa', v => Math.round(v * 100) + '%'],
  mu: ['Aderenza', v => Math.round(v * 100) + '%'],
  br: ['Frenata', piuPercento],
  g: ['Tenuta', piuPercento],
  cx: ['Resistenza all’aria', piuPercento],
  bar: ['Pressione massima', v => virg(v, 1) + ' bar'],
  on: ['Inizia a spingere a', v => v + ' giri/min'],
  pieno: ['Pressione piena a', v => v + ' giri/min'],
  e: ['Rendimento', piuPercento],
  k: ['Tenuta alla coppia', piuPercento],
  // la cinghia dei maxi regge di più sul TMAX che sull'SH
  cv: ['Regge fino a', v => Math.round(v[famiglia(salvataggio.mount.m)] ?? v) + ' CV'],
  rap: ['Marce', v => v.map(r => virg(r)).join(', ')],
  corsa: ['Corsa', v => virg(v, v % 1 ? 1 : 0) + ' mm'],
  inn: ['Innesto', v => virg(v * 1000, 0) + ' ms'],
  vol: ['Inerzia del volano', v => virg(v * 1e4, 0) + ' kg·cm²'],
};
// campi con un significato diverso, o senza senso per chi legge, in alcuni tipi di pezzo
const DATI_DIVERSI = {
  car: { max: ['Cilindrata massima', v => v + ' cc'] },
  cil: { max: 0, k: 0, m: 0, bar: 0, cv: 0 },
  mar: { rpm: ['Regime di accordo', v => v + ' giri/min'] },
  oil: { m: 0 },
  fri: {
    cv: ['Regge fino a', v => `${Math.round(v)} CV, si brucia oltre ${Math.round(v * BRUCIA)}`],
  },
  acc: { cv: ['Potenza in più', v => '+' + virg(v, 1) + ' CV'] },
  ic: { e: ['Efficienza', v => Math.round(v * 100) + '%'] },
  peso: { kg: ['Massa a vuoto', v => v + ' kg'] },
  zav: { kg: ['Peso', v => v + ' kg'] },
  tur: { kg: ['Peso', v => '+' + v + ' kg'] },
  rin: { bar: ['Pressione sopportata', v => virg(v, 1) + ' bar'] },
};

// Punti sullo scooter visto di fianco: lato, metri dal mozzo posteriore, metri da terra
const PUNTI = {
  z: {
    mar: ['dx', -0.12, 0.2],
    alb: ['dx', 0.12, 0.17],
    cil: ['dx', 0.32, 0.36],
    lam: ['dx', 0.12, 0.44],
    gom: ['dx', 1, 0.24],
    fri: ['sx', -0.04, 0.17],
    cin: ['sx', 0.16, 0.34],
    rul: ['sx', 0.36, 0.2],
    amm: ['sx', -0.06, 0.56],
  },
  // motore a destra, come nella realtà
  marce: {
    mar: ['dx', -0.02, 0.17],
    alb: ['dx', 0.1, 0.24],
    cil: ['dx', 0.22, 0.42],
    fri: ['dx', -0.06, 0.32],
    var: ['sx', 0.02, 0.24],
    gom: ['sx', 1, 0.22],
    amm: ['sx', -0.04, 0.5],
  },
  t4: {
    mar: ['dx', -0.1, 0.32],
    cil: ['dx', 0.45, 0.4],
    gom: ['dx', 1, 0.3],
    fri: ['sx', 0, 0.3],
    cin: ['sx', 0.24, 0.42],
    rul: ['sx', 0.46, 0.26],
    amm: ['sx', -0.06, 0.62],
  },
};
