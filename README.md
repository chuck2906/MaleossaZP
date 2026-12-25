# Maleossa ZP

Drag race 3D tra scooter elaborati, per browser, su PC e smartphone. Progetto amatoriale tra amici, senza scopo di lucro.

**Non è un prodotto ufficiale** e non ha legami con Malossi, Piaggio, Honda, Yamaha o gli altri marchi citati: i marchi appartengono ai rispettivi proprietari. I nomi dei piloti sono reali, ma abilità, colori e numeri di gara sono inventati (tranne il 46).

## Comandi

- Tastiera: frecce o WASD, Q peso indietro, E peso avanti, C cambia visuale, P pausa
- Gamepad: levetta (di lato piega, su e giù sposta il peso) e grilletti
- Telefono: joystick (di lato piega, su peso avanti, giù peso indietro), pulsanti per gas e freno

## Online

Online > Crea una stanza, poi "Invita con un link". I browser si collegano direttamente fra loro (WebRTC), con il server pubblico di PeerJS per trovarsi. Se due reti non si parlano, i dati passano cifrati da un ripetitore gratuito, [ExpressTURN](https://www.expressturn.com). Chi crea la stanza deve tenere la pagina aperta. Chi partecipa può vedere l'indirizzo IP degli altri collegati direttamente.

Si gioca qui: https://chuck2906.github.io/MaleossaZP/

## Scooter

Zip SP, Free, Scarabeo, Sfera e Runner a 2 tempi (`js/engine.js`); Honda SH 300i, Yamaha TMAX 500 del 2001 a carburatori e TMAX 560 a 4 tempi, con kit turbo (`js/maxi.js`, 3D in `js/maxi3d.js`). L’SH di serie è tarato sulla prova inSella (21,3 CV alla ruota, 132,8 km/h, 400 m in 17,8 s). Cilindrate, potenze e pesi di serie dei maxi vengono dalle schede tecniche, molti prezzi dai negozi; pressioni, rese e i prezzi mancanti sono stime.

## Strade

Tutte e due ad Altofonte (PA), ricostruite dal luogo reale:

- **Ponte a Ponte**: SS624, svincolo di Pioppo. Quasi dritta, in salita al 5%, fino a 605 m.
- **Linea**: Via Ferrovia Est, la vecchia ferrovia nella pineta. Larga 6 m, in salita, con due curve vere: chi arriva troppo forte si allarga. Fino a 497 m.

Sono chiuse al traffico solo nel gioco: su quelle vere si rispettano i limiti.

Dati di Ponte a Ponte: quote AWS Terrain Tiles (Mapzen); alberi, case e tracciato ricavati da foto aeree Esri.

Dati di Linea: tracciato, gallerie, case e strade © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), via Overture Maps; quote AWS Terrain Tiles (Mapzen); vegetazione, casello e spiazzo ricavati da foto aeree Esri; larghezza dalla relazione della Città Metropolitana di Palermo. Sono stime: la salita media del 2,8%, l’altezza degli edifici, gli imbocchi delle gallerie, il guardrail e la riga in mezzo.

## Migliori tempi

Per ogni strada e distanza restano i 5 tempi migliori di ogni cilindrata. Sono salvati solo nel browser di chi gioca.

## Statistiche

Il sito conta visite e gare avviate con [GoatCounter](https://www.goatcounter.com), senza cookie. Nomi dei giocatori e codici delle stanze non vengono inviati.

## Pubblicazione

È un sito statico, senza compilazione. Settings > Pages > Deploy from a branch > `main`, cartella `/ (root)`.

Librerie: [three.js](https://threejs.org) e [PeerJS](https://peerjs.com), entrambe con licenza MIT.

Officina: `js/officina.js` mostra un riepilogo con i consigli, le zone dello scooter e una scheda per pezzo. L’effetto di ogni ricambio (`Stima`) è il tempo previsto sulla strada e sulla distanza scelte, con le regolazioni rifatte dal meccanico; sulle strade con curve vale il tratto più corto.

Team corsa: `js/team.js` disegna stemmi, livree dello Zip e toppa del pilota, e dà il nome al meccanico. Il team viaggia nello stato della stanza (`te`), i punti squadra li tiene il direttore di gara (`tp`).

In tre: `Drag` accetta due avversari (`foe` come lista, poi `riv`), stringe le corsie e mette il semaforo su un portale. Online `dividiInBatterie` in `js/net.js` divide i piloti in gare da tre e da due. Corre solo chi ha la stessa versione delle regole (`vg`).

Pubblicazione: la pagina carica solo `gioco.js`, generato dai sorgenti in `js/`. Dopo ogni modifica va rigenerato con `node strumenti/pacchetto.js <versione>`, che aggiorna anche i `?v=` di `index.html`.

Stile del codice: lo decide [Prettier](https://prettier.io), con le regole in `.prettierrc.json`. Prima di rigenerare `gioco.js` si lancia `npx prettier@3 --write .`, che salta `gioco.js` e `lib/`.

Sicurezza: `js/guardia.js` riporta nei limiti pezzi e regolazioni, scarta tempi e velocità impossibili e blocca catalogo e regole a fine caricamento. Online ogni pilota dichiara il suo scooter (`cf`) e gli altri ricalcolano il tempo migliore possibile: chi va più forte è squalificato. `VERSIONE_REGOLE` va alzato quando cambiano fisica o catalogo, perché chi ha regole diverse non può correre insieme. In una stanza si entra solo con la stessa versione del gioco (`VERSIONE_GIOCO`, il numero passato a `strumenti/pacchetto.js`): chi ne ha una vecchia legge di riavviarlo. Il salvataggio ha un sigillo e una copia di riserva; il vecchio formato `zip26`, senza sigillo, non si legge più. `js/blinda.js` va per primo nel pacchetto e blocca le funzioni di base del browser (`JSON`, `Math`, array, `crypto`), che dalla console si potevano sostituire per cambiare i dati. Puntata, quota e avversari si fissano alla partenza (`biglietto` in `js/drag.js`). Il codice gira sul dispositivo di chi gioca, quindi senza un server i soldi in cassa si possono solo proteggere, non garantire.

Codici: `js/codici.js` riconosce trucchi e buoni dalla loro impronta SHA-256. Senza server ogni buono vale dieci volte per browser (`VOLTE`). Lì c’è anche il bonus dato una volta a tutti (`BONUS`).

Impennata: `leva()` in `js/engine.js` calcola il baricentro con pilota e zavorra, `player()` in `js/drag.js` fa salire l’anteriore quando la spinta supera la soglia. Geometrie e masse sono stime.
