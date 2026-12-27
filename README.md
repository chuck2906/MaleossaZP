# Maleossa ZP

Drag race 3D tra scooter elaborati, per browser, su PC e smartphone. Progetto amatoriale tra amici, senza scopo di lucro.

**Non è un prodotto ufficiale** e non ha legami con Malossi, Piaggio, Honda, Yamaha o gli altri marchi citati: i marchi appartengono ai rispettivi proprietari. I nomi dei piloti sono reali, ma abilità, colori e numeri di gara sono inventati (tranne il 46).

## Comandi

- Tastiera: frecce o WASD, Q peso indietro, E peso avanti, C cambia visuale, P pausa. Scooter a marce: X o K marcia più, Z o J marcia meno, F o L frizione
- Gamepad: levetta (di lato piega, su e giù sposta il peso) e grilletti. Scooter a marce: RB marcia più, LB marcia meno, X frizione
- Telefono: joystick (di lato piega, su peso avanti, giù peso indietro), pulsanti per gas e freno, sopra il joystick quelli delle marce

Dopo la partenza il gas resta aperto anche se si lascia il comando. Il freno lo chiude, e per riaprirlo si preme di nuovo il gas (`tieniGas` in `js/drag.js`). Con il grilletto del gamepad resta al punto più alto raggiunto.

## Online

Online > Crea una stanza, poi "Invita con un link". I browser si collegano direttamente fra loro (WebRTC), con il server pubblico di PeerJS per trovarsi. Se due reti non si parlano, i dati passano cifrati da un ripetitore gratuito, [ExpressTURN](https://www.expressturn.com). Chi crea la stanza deve tenere la pagina aperta. Chi partecipa può vedere l'indirizzo IP degli altri collegati direttamente.

Si gioca qui: https://chuck2906.github.io/MaleossaZP/

## Scooter

Zip SP, Free, Scarabeo, Sfera e Runner a 2 tempi (`js/engine.js`); Honda SH 300i, Yamaha TMAX 500 del 2001 a carburatori e TMAX 560 a 4 tempi, con kit turbo (`js/maxi.js`). L’SH di serie è tarato sulla prova inSella (21,3 CV alla ruota, 132,8 km/h, 400 m in 17,8 s). Cilindrate, potenze e pesi di serie dei maxi vengono dalle schede tecniche, molti prezzi dai negozi; pressioni, rese e i prezzi mancanti sono stime.

I motori Cristofolini (TCR) per lo Zip SP sono in Officina, Motore, "Motori Cristofolini": 70, 80, 95,5 e 125 cc e bicilindrico 160. Codici, misure, fasature e prezzi dei kit KC vengono dai listini; cavalli, carter e prezzi dei motori finiti sono stimati. Il 4 cilindri è un esemplare unico su Malaguti Phantom F12 e nel gioco è uno scooter a sé (livrea e misure in `js/phantom.js`, forma in `parts/MalagutiPhantom`), in Garage, Concessionaria, a 90.000 €: il suo motore non si vende separato e non va su altri modelli. I motori completi portano con sé i loro pezzi (campo `suo` in `js/data.js`).

Ogni frizione ha i cavalli che regge (`cv` nel catalogo). Oltre slitta e si perde velocità; oltre 1,4 volte tanto (`BRUCIA` in `js/engine.js`) si brucia all’istante e la gara finisce. La più forte di ogni scooter regge con margine il motore più potente che ci si può montare. L’avviso è in Officina e nella pagina della gara.

Tutti i cavalli scritti nel gioco sono alla ruota, dopo una perdita fissa del 12% (`PERDITA` in `js/engine.js`): catalogo, Garage, Officina, classifica e avvisi. Quanta potenza arriva davvero a terra con variatore, rulli, cinghia, rapporti e frizione montati è la resa della trasmissione (`resaTrasmissione`), che l’Officina mostra dove si lavora sulla trasmissione.

## Scooter a marce

Smallframe 50 e Largeframe 125 (`js/marce.js`) hanno primaria, 4 rapporti e frizione, separati dal variatore degli altri scooter. Il gioco simula ogni passo della cambiata: leva tirata, marcia che entra, dischi che si chiudono, giri che calano. Quanto aiuta lo decide l'opzione "Aiuti alla guida":

- **Pieni**: cambia da solo, senza fretta.
- **Medi**: le marce le metti tu, la frizione lavora da sola.
- **Nessuno**: il pulsante della marcia è anche la leva della frizione. Tienilo premuto finché la marcia entra e lascialo subito dopo; se lo lasci troppo presto resti in folle. Al via si parte in folle: tieni premuto, porta i giri sulla tacca e lascia al verde. Con pochi giri il motore si siede o si spegne, con troppi i dischi slittano e scaldano.

Il numero della marcia diventa giallo quando il momento si avvicina, verde quando è ora, rosso quando è tardi. Con cambiate perfette e una buona partenza si può battere il cambio automatico. I rivali guidano lo stesso scooter con lo stesso motore: cambia la loro mano, più svelta ai livelli alti.

### Motori della Smallframe

Ogni cilindro ha un gruppo (`gr`): dice quali carter e scarichi accetta. L’albero deve avere la stessa corsa. Chi compra un cilindro vede il prezzo totale con i pezzi obbligatori che mancano; "Motori completi" aggiunge anche carburatore, accensione, frizione e cambio.

Ogni pezzo ha i cavalli che regge (`cv`). Oltre, la frizione slitta, la crociera salta e l’albero si rompe: l’avviso è in Officina e nella pagina della gara.

CV alla ruota con il motore completo. "Stimato": nessuna misura affidabile trovata.

| Motore                           | CV  | Fonte                                                                                                                                                                                                                                                   |
| -------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Polini 75, 47 × 43               | 7   | [Scooter Center](https://www.scooter-center.com/de/zylinder-polini-grauguss-75-ccm-sport-vespa-v50-pk50-1010002)                                                                                                                                        |
| Polini 102, 55 × 43              | 8   | [GSF](https://www.germanscooterforum.de/topic/281960-pinasco-102ccm-oder-polini-102ccm/)                                                                                                                                                                |
| 125 di serie, 55 × 51            | 6   | stimato, prezzo compreso                                                                                                                                                                                                                                |
| Polini 130, 57 × 51              | 11  | stimato, [12,2 CV al motore](https://sip-scootershop.com/en/product/racing-cylinder-polini-mono-130-cc_14000500)                                                                                                                                        |
| Zirri 130                        | 13  | stimato, [prezzo](https://www.vespaonline.com/topic/6869-130-zirri-o-malossi/)                                                                                                                                                                          |
| Falc 130, 57 × 51                | 21  | stimato, [20-24 CV al motore](https://www.germanscooterforum.de/topic/102976-falc-racing-zylinder-direktansauger/)                                                                                                                                      |
| Parmakit SP09 Evo 144, 60 × 51   | 24  | stimato, [28 CV al motore](https://www.maxiscoot.com/en/product/parmakit-cylinder-sp09-evo-144cc-d-60mm-51mm-stroke-97mm-conrod-vespa-smallframe-76752)                                                                                                 |
| Parmakit W-Force 144, 60 × 51    | 25  | stimato, [circa 28 CV](https://sip-scootershop.com/en/product/racing-cylinder-parmakit-w-force-ac-144-cc_75044400)                                                                                                                                      |
| Polini Evolution 152, 60 × 54    | 26  | stimato, [scheda](https://catalogue.polini.com/dep/140_0227.pdf)                                                                                                                                                                                        |
| Quattrini M1L-60 GTR, 60 × 51    | 27  | [Ponzi Racing](https://www.ponziracing.com/product-information/prova/motore/gruppo-termico/gruppi-termici/quattrini/cilindro-quattrini-m1l-60-gtr-144ccm-vespa-v50-pv125-et3-pk50-pk80-pk125-sc-8000068/156444/)                                        |
| Falc 144, 60 × 51                | 27  | [banco](https://www.germanscooterforum.de/topic/348622-verkaufe-falc-motor-27-ps-einbaufertig/)                                                                                                                                                         |
| Falc 153, 60 × 54                | 30  | stimato, [misure](https://www.md-racing.it/catalogo/articoli-per-marchio/vespa-smallframe/cilindri/cilindro-60x54-detail.html)                                                                                                                          |
| Falc 175, 64 × 54, solo completo | 34  | [33 CV](https://www.et3.it/topic/23846-falc-175-finalmente-arrivato/), [costo e 37 CV](https://www.vesparesources.com/topic/7096-vespa-falc-175/)                                                                                                       |
| DEA 135, 58 × 51                 | 34  | stimato, [scheda](https://www.sip-scootershop.com/en/products/racing+cylinder+dea+acstd+_40442500)                                                                                                                                                      |
| Zirri M1L H2O                    | 30  | stimato, [prezzo](https://lnx.vespaforever.net/forum/viewtopic.php?t=35)                                                                                                                                                                                |
| Quattrini M200, 67 × 56,5        | 37  | [banco](https://www.germanscooterforum.de/topic/363166-quattrini-200-cc-smallframe/page/379/)                                                                                                                                                           |
| BFA 288, 78 × 60                 | 45  | [cilindro](https://www.sip-scootershop.com/en/product/racing-cylinder-bfa-motori-288_24398100), [circa 55 CV dichiarati](https://www.germanscooterforum.de/topic/391490-bfa-motori-288ccm/)                                                             |
| TM KZ-R2, 54 × 54,4, 6 marce     | 44  | stimato, [misure](https://tkart.it/en/magazine/under-review/kz-r2-evolution-homologation-cik-fia-2023-karting-shifter-kz-kz2-kz-r1-kz-10c-tm-racing-franco-drudi-pesaro), [prezzo](https://mora-racing.de/en-us/products/kart-motor-tm-kz-r2-125ccm-kz) |

### Motori della Largeframe

Stesse regole. Gruppi: `a` carter 125/150, `b` carter 200 con biella di serie, `q` carter 200 con biella lunga, `b225` e `b306` carter BFA. Il BFA 244 non ha un carter dedicato: si monta sul 200.

| Motore                        | CV   | Fonte                                                                                                                                                                                                                                                                                              |
| ----------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Polini 177 ghisa, 63 × 57     | 15,5 | [dichiarati](https://www.vespamagazine.com/Gruppo-Termico-177-Polini-in-ghisa.htm), [prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-polini-177-cc-1400080_14000800)                                                                                                            |
| Polini 177 alluminio, 63 × 57 | 17   | stimato, [prezzo](https://sip-scootershop.com/en/product/racing-cylinder-polini-177-cc_14000811)                                                                                                                                                                                                   |
| Polini 187, 63 × 60           | 20   | stimato, [misure](https://www.scooter-center.com/en/cylinder-polini-187-ports-alloy-s60mm-b63mm-vespa-px125-150-gtr125-vnl2t-ts125-vnl3t-sprint150-veloce-vlb1t-0150001/p-32576.html), [prezzo](https://www.germanscooterforum.de/topic/318142-neuer-alu-zylinder-in-der-177er-klasse-von-polini/) |
| Quattrini M1X, 62 × 57        | 22   | [forum](https://www.germanscooterforum.de/topic/131685-quattrini-px-125-150-zylinder-m1x-bzw-millemiglia/page/140/), [prezzo](https://www.scooter-center.com/en/cylinder-quattrini-m1x-172-ccm-channel-vespa-px125-px150-cosa125-cosa150-lml-star-125150-stella-125150/p-8610.html)                |
| Quattrini M1XL, 62 × 57       | 24   | [dichiarati](https://www.scooter-center.com/de/zylinder-quattrini-m1xl-172-ccm-3-kanal-vespa-px125-px150-cosa125-cosa150-lml-star-125/150-stella-125/150-7670371), [prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-quattrini-m1xl-11-172-cc_15046100)                          |
| Malossi 210 MHR, 68,5 × 57    | 25   | stimato, prezzo compreso                                                                                                                                                                                                                                                                           |
| Malossi 221 MHR, 68,5 × 60    | 29   | [banco](https://www.germanscooterforum.de/topic/290197-malossi-mhr-2-221-ccm-1-ringversion/), [prezzo](https://www.malossistore.com/en/si/vespa-px-e-200-2t-vepx200-M)                                                                                                                             |
| Quattrini M232, 72 × 57       | 33   | [forum](https://www.germanscooterforum.de/topic/305012-quattrini-m232m244-f%C3%BCr-largeframes/page/270/), [prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-quattrini-m-232-232-cc_15059000)                                                                                    |
| Quattrini M244, 72 × 60       | 38   | [32 da turismo](https://scooter-and-service.de/products/motor-vespa-px-200-quattrini-244), 40-42 nello stesso forum, [prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-quattrini-m-244-244-cc_15060000)                                                                          |
| BFA 244, 72 × 60              | 39   | stimato, [misure](https://www.sip-scootershop.com/en/product/racing-cylinder-bfa-motori-244-200-244-cc_15066100)                                                                                                                                                                                   |
| BFA 225, 69 × 60              | 40   | stimato, [misure e prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-sip-bfa-225-cc_78245640)                                                                                                                                                                                     |
| BFA 306, 78 × 64              | 50   | [banco](https://www.vespmoto.de/2018/12/27/bfa-motori-306/), [prezzo](https://www.sip-scootershop.com/en/product/racing-cylinder-sip-bfa-306-cc_78245600)                                                                                                                                          |

Prezzi di alberi, frizioni, accensioni, scarichi BFA, Polini e Quattrini, carter BFA e Quattrini: SIP Scootershop, Scooter Center, maxiscoot, motoscoot e Vespatime. Dove la nota del pezzo dice "stimato" il prezzo non è stato trovato. Regimi massimi, CV sopportati da alberi e crociere e raffreddamento sono stime.

## Strade

Due sono ad Altofonte (PA), ricostruite dal luogo reale:

- **Ponte a Ponte**: SS624, svincolo di Pioppo. Quasi dritta, in salita al 5%, fino a 605 m.
- **Linea**: Via Ferrovia Est, la vecchia ferrovia nella pineta. Larga 6 m, in salita, con due curve vere: chi arriva troppo forte si allarga. Fino a 497 m.

Sono chiuse al traffico solo nel gioco: su quelle vere si rispettano i limiti.

Dati di Ponte a Ponte: quote AWS Terrain Tiles (Mapzen); alberi, case e tracciato ricavati da foto aeree Esri.

Dati di Linea: tracciato, gallerie, case e strade © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), via Overture Maps; quote AWS Terrain Tiles (Mapzen); vegetazione, casello e spiazzo ricavati da foto aeree Esri; larghezza dalla relazione della Città Metropolitana di Palermo. Sono stime: la salita media del 2,8%, l’altezza degli edifici, gli imbocchi delle gallerie, il guardrail e la riga in mezzo.

Foto delle superfici: [Poly Haven](https://polyhaven.com), licenza CC0, ridotte in `foto/`. Asfalto: `clean_asphalt`, `asphalt_01`, `road_damaged_clean`. Muri, terreno e alberi: `white_plaster_02`, `concrete_wall_007`, `dry_ground_rocks`, `forrest_ground_01`, `pine_bark`, `white_sandstone_bricks_03`, `ceramic_roof_01`. Garage e tuta: `garage_floor`, `leather_white`.

## Creare una pista

Serve [Node.js](https://nodejs.org). Doppio clic su `editor.cmd`, oppure `node strumenti/editor.js`, e l’editor si apre su `http://localhost:8770`. Funziona solo sul proprio computer: la pagina `editor/` sul sito pubblico resta vuota.

1. **Nuova** parte da una pista corta, **Copia** da quella aperta.
2. **Punti strada**: si clicca oltre la fine per allungarla, sopra la strada per aggiungere un punto in mezzo. I punti si trascinano. Raggio minimo delle curve 25 m.
3. Sotto la mappa c’è il profilo delle quote: doppio clic per un punto nuovo, poi si trascina. Pendenza massima 18%.
4. Guardrail, muretti, balle e lampioni vogliono due clic, inizio e fine. Alberi, case e cartelloni uno solo.
5. A destra c’è l’anteprima, fatta con lo stesso codice della gara.
6. **Prova in gara** salva e apre il gioco vero su quella pista.
7. **Mettila nel gioco** toglie la pista dalle bozze. **Aggiorna il gioco** rigenera `gioco.js` con la versione successiva. Poi commit e push.

Ogni pista è un file in `piste/`. Il nome del file è l’`id`, che finisce nei record dei giocatori: dopo la pubblicazione non va cambiato. Se si cambia il percorso di una pista già pubblicata, i record vecchi restano.

Ponte a Ponte e Linea hanno paesaggio e tracciato scritti a mano: nell’editor si cambiano solo testi, traguardi, clima e asfalto.

## Modelli 3D

Scooter, pilota, garage, strade e paesaggio sono file `.glb` in `parts/`: una cartella per scooter (`PiaggioZip`, `PiaggioFree`, `ApriliaScarabeo`, `PiaggioSfera`, `GileraRunner`, `HondaSH300`, `YamahaTMAX500`, `YamahaTMAX560`, `MalagutiPhantom`) e poi:

- `Pilota`: il corpo, diviso nelle 14 parti che si muovono.
- `Accessori`: MyChron e zavorra.
- `Scarichi`: uno scarico per ogni voce dell’Officina. Il nome del file è l’`id` nel catalogo, `kit-<id del cilindro>` se è compreso nel motore. Il gioco lo monta al posto della marmitta dello scooter; gli scarichi di serie senza file tengono la sua. Qui valgono solo i materiali già noti (`metallo`, `plastica`…).
- `Garage`: pareti, soffitto, pavimento, saracinesca, banco, armadio, scaffale, gomme, cavalletto e il resto dell’officina.
- `PonteAPonte` e `Linea`: terreno, asfalto, righe, guardrail, montagne, case, cavalcavia, gallerie.
- `Paesaggio`: quello che si ripete o si usa su tutte le strade, come alberi, spettatori, lampioni, semaforo, striscione, righe di partenza e traguardo, cielo.

Si modificano con [Blender](https://www.blender.org).

1. Doppio clic su `blender.cmd` e si sceglie la cartella, oppure `node strumenti/blender.js PiaggioFree`. Si apre tutta la cartella: ogni raccolta è un file.
2. Si modificano i pezzi. Una raccolta nuova diventa un pezzo nuovo, con il nome della raccolta.
3. **Salva i pezzi cambiati**, nella barra sopra la vista 3D, riscrive solo i file toccati. Il normale Salva di Blender (Ctrl+S) crea un `.blend` che il gioco non legge.
4. Con `editor.cmd` aperto, si guarda il risultato su `http://localhost:8770/prova.html`. Dopo un altro salvataggio basta ricaricare la pagina.
5. Per pubblicare: doppio clic su `build_meshes.cmd`, oppure **Aggiorna il gioco** nell’editor. Poi commit e push, compresa la cartella `modelli/`. Se un file ha un errore dice quale e non cambia niente. Il numero di versione sale da solo, una volta per commit.

Per togliere un pezzo si cancella il suo file. Svuotare la raccolta in Blender non basta.

Il nome del file dice come si comporta il pezzo:

| Nome                                      | Effetto                                      |
| ----------------------------------------- | -------------------------------------------- |
| `sterzo-…`                                | gira con il manubrio                         |
| `ruota-anteriore-…`, `ruota-posteriore-…` | gira con la ruota                            |
| `…__turbo`, `…__senza-turbo`              | si vede solo con o senza il kit turbo        |
| `…__targa`, `…__senza-targa`              | si vede solo con o senza la targa            |
| `…__davanti1`, `…__davanti2`              | frontale 1 o 2 dello Zip                     |
| `…__dietro1`, `…__dietro2`                | posteriore 1 o 2 dello Zip                   |
| `…__mychron`, `…__senza-mychron`          | si vede solo con o senza il MyChron          |
| `…__bicilindrico`, `…__monocilindrico`    | Zip con o senza il bicilindrico Cristofolini |
| `…__squadra`                              | sul pilota, se ha un team o la livrea Ottica |

In `Pilota` il nome comincia con la parte del corpo a cui il pezzo va dietro: `busto`, `casco`, `braccio-destro`, `avambraccio-destro`, `guanto-destro`, `coscia-destra`, `gamba-destra`, `stivale-destro` e gli stessi a sinistra. Ogni parte è una mesh rigida, senza scheletro: il gioco la muove intorno a spalle, gomiti, fianchi, ginocchia e caviglie. Un `casco-cresta` nuovo gira con il casco. Il pilota nei file è già seduto: conviene lasciare le articolazioni dove sono.

In `Accessori` i nomi `mychron-led-1`…`mychron-led-7` sono le luci del MyChron, da sinistra.

Le condizioni si sommano con `_`: `presa__turbo_targa`. In Blender le varianti che si sovrappongono partono nascoste, come tutti gli oggetti di `Paesaggio` tranne il primo: si accendono con l’occhio accanto al nome.

La prima parola del nome del materiale dice quale materiale del gioco usare, il resto è libero (`metallo (grigio 2)`). Il colore resta quello scelto in Blender.

- **Scooter**: `livrea` e `decalcomanie` prendono i disegni del gioco e vogliono la mappa UV originale; `vernice1`, `vernice2` e `vernice3` i colori scelti dal giocatore; `cerchio` il colore dei cerchi. Poi `plastica`, `gomma`, `battistrada`, `sella`, `metallo`, `luce`, `lente`, `cristallo`, `vetro`.
- **Pilota**: `tuta1` e `casco1` prendono il primo colore del giocatore, `tuta2` e `casco2` il secondo, `toppa` lo stemma del team o dell’Ottica Vaccaro. `tuta` e `casco` tengono il colore di Blender.
- **Accessori**: `corpo`, `tasti`, `staffa`, `schermo`, `marchio`, `led`, `zavorra`.
- **Strade**: `terreno`, `terreno2` (sfuma ai bordi), `montagne`, `asfalto`, `asfalto2`, `strada`, `rappezzi`, `righe`, `zebratura`, `aghi`, `guardrail`, `buio` e `ombra` (gallerie). Terreno e montagne hanno i colori dipinti sui vertici.
- **Paesaggio**: `scacchi`, `cielo`, `foglie`, `tinta`, `lucido`, `metallo`, `calcestruzzo`, `facciata`, `tegole`, `pietra`, `intonaco`, `zinco`, `giunto`, `scritta`, `lampada`. `roccia` è la pietra dei sassi. Il gioco colora a caso `variabile1`, `variabile2` e `variabile3`: negli spettatori sono maglia, pelle e pantaloni.
- **Garage**: `muro` e `pavimento` prendono le foto, `insegna` la scritta del gioco. Tutti gli altri tengono colore, metallo e ruvidità di Blender.
- **Altri nomi**: il pezzo resta come in Blender, con colore, metallo, ruvidità, trasparenza, luce propria e immagine del colore.

Le immagini in `parts/*/immagini/` sono anteprime per Blender: cambiarle non cambia il gioco. Unità in metri, origine a terra sotto il perno della ruota posteriore. Spostare una ruota non sposta il suo perno, che sta nelle misure `R`, `wb` e `fx` del codice.

Asfalto e terreno sono solo l’aspetto: dove passano gli scooter e quanto sale la strada lo decidono le misure in `js/strade.js`. Spostando l’asfalto gli scooter correrebbero nel vuoto.

Il codice crea ancora le forme delle piste fatte con l’editor, perché cambiano mentre si disegnano, e gli effetti come fumo, scintille e ombre. Livree, adesivi e scritte sono immagini, non forme. Le prestazioni non cambiano con la forma dei pezzi.

Anche le carrozzerie dei due TMAX nascono da uno script: `node strumenti/tmax500.js` e `node strumenti/tmax560.js` riscrivono muso, fari, scudo, fiancate, sella, codone, marmitta e parafango in `parts/YamahaTMAX500` e `parts/YamahaTMAX560`, e lasciano com'erano ruote, freni, forcella, manubrio, strumenti e turbo. Gli attrezzi in comune per stendere i pannelli stanno in `strumenti/carena.js`.

I due scooter a marce in lamiera (`parts/Smallframe` e `parts/Largeframe`) nascono da uno script: `node strumenti/smallframe.js` e `node strumenti/largeframe.js` riscrivono tutti i loro `.glb`. Le misure e la carrozzeria di ogni telaio stanno in quei due file, le forme in comune in `strumenti/lamiera.js` e `strumenti/meccanica.js`, gli attrezzi di modellazione in `strumenti/forme.js`. Chi ritocca un pezzo con Blender non deve più lanciare lo script, che lo riscriverebbe.

Gli scarichi li riscrive `node strumenti/scarichi.js`: un pezzo nuovo del catalogo vuole una riga in più in quel file.

Nascono da uno script anche questi pezzi, e vale la stessa regola: `node strumenti/scenario.js` per alberi, sassi e spettatori (in tre pose: `spettatore`, `spettatore-esulta`, `spettatore-telefono`), `node strumenti/garage.js` per il garage, tranne il cavalletto, e `node strumenti/tuta.js` per busto, braccia e gambe del pilota.

## Foto delle superfici

Ogni superficie ha due file in `foto/`: `nome.jpg` è il colore, `nome-rilievo.jpg` il rilievo (normal map). Per cambiarne una si sostituiscono i due file con lo stesso nome, quadrati, con lato potenza di 2 e ripetibili senza bordi visibili, poi si rigenera il pacchetto. I nomi sono `intonaco`, `calcestruzzo`, `pietra`, `tegole`, `terra`, `erba`, `corteccia` e `pavimento`. La tuta usa solo `pelle-rilievo.jpg`, perché il colore lo sceglie il giocatore.

Il gioco moltiplica la foto per il colore del pezzo: una foto chiara e poco satura tiene i colori giusti, una scura scurisce tutto. Quanti metri copre ogni foto è scritto in `js/modelli.js`. Con la grafica bassa i rilievi non si usano. Se una foto manca resta la superficie disegnata dal codice.

## Migliori tempi

Per ogni strada e distanza restano i 5 tempi migliori di ogni cilindrata. Sono salvati solo nel browser di chi gioca.

Sotto c’è la sezione “Tempi dei giocatori” (`js/classifica.js`): i giochi aperti nello stesso momento si passano i tempi direttamente, senza server né database, e ognuno ne conserva una copia. Le schede sono firmate con una chiave che resta sul dispositivo di chi gioca; montaggio e regolazioni non viaggiano. Chi non vuole comparire sceglie “Non partecipo”.

## Statistiche

Il sito conta visite e gare avviate con [GoatCounter](https://www.goatcounter.com), senza cookie. Nomi dei giocatori e codici delle stanze non vengono inviati.

## Pubblicazione

È un sito statico, senza compilazione. Settings > Pages > Deploy from a branch > `main`, cartella `/ (root)`.

Librerie: [three.js](https://threejs.org) e [PeerJS](https://peerjs.com), entrambe con licenza MIT.

Officina: `js/officina.js` ha quattro pagine. Ispezione mostra lo scooter di fianco con la condizione di ogni pezzo (`Garage.vetrina` in `js/game.js`, posizioni in `PUNTI`) e il tagliando con il suo costo. Componenti confronta il pezzo montato con i ricambi e apre la scheda tecnica (testi in `js/ricambi.js`). Poi Regolazioni ed Estetica. L’effetto di ogni ricambio (`Stima`) è il tempo previsto sulla strada e sulla distanza scelte, con le regolazioni rifatte dal meccanico; sulle strade con curve vale il tratto più corto.

Usura: `js/usura.js`. La condizione di ogni pezzo sta in `salvataggio.usura` e cala a fine gara, solo contro avversari. Toglie potenza, rendimento, presa e tenuta dentro `calc`, tramite il campo `us` del montaggio. Regolazioni automatiche, limiti dell’antitrucco e dati mandati online usano invece lo scooter senza usura. Sotto il 75% il pezzo entra nel tagliando, sotto il 20% può cedere in gara. La lucidatura vale solo per i cilindri e riporta al 90%.

Team corsa: `js/team.js` disegna stemmi, livree dello Zip e toppa del pilota, e dà il nome al meccanico. Il team viaggia nello stato della stanza (`te`), i punti squadra li tiene il direttore di gara (`tp`).

In tre: `Drag` accetta due avversari (`foe` come lista, poi `riv`), stringe le corsie e mette il semaforo su un portale. Online `dividiInBatterie` in `js/net.js` divide i piloti in gare da tre e da due. Corre solo chi ha la stessa versione delle regole (`vg`).

Pubblicazione: la pagina carica solo `gioco.js`, generato dai sorgenti in `js/`. Dopo ogni modifica va rigenerato con `node strumenti/pacchetto.js <versione>`, che aggiorna anche i `?v=` di `index.html`.

Piste: `strumenti/piste.js` controlla i file di `piste/` e `strumenti/pacchetto.js` li mette in `gioco.js`, tranne le bozze. Se una pista ha errori il pacchetto non si genera. `js/libera.js` ricava il tracciato dai punti (lo usano gioco, editor e controlli), `js/paesaggio.js` costruisce la scena, `js/foto.js` carica le foto di asfalto e superfici.

Aggiornamento: `js/aggiorna.js` ricarica da sola una pagina rimasta aperta quando è uscita una versione nuova. Controlla all’avvio, quando si torna sul gioco dopo mezzo minuto e prima di entrare in una stanza; mai durante una gara o dentro una stanza.

Modelli 3D: `strumenti/modelli.js` legge i `.glb` di `parts/` (`strumenti/glb.js`), li compatta in `modelli/<Cartella>.bin` e prepara una versione leggera per gli avversari (`strumenti/alleggerisci.js`). `js/modelli.js` carica solo le cartelle che servono e mette gli oggetti sulla strada. Se un file ha errori il pacchetto non si genera. `strumenti/blender.py` è la parte che gira dentro Blender.

Stile del codice: lo decide [Prettier](https://prettier.io), con le regole in `.prettierrc.json`. Prima di rigenerare `gioco.js` si lancia `npx prettier@3 --write .`, che salta `gioco.js`, `lib/`, `piste/`, `parts/` e `modelli/`.

Avversari online: `js/previsione.js`. Ogni pacchetto porta, oltre a posizione e velocità, i comandi del pilota e lo stato del motore (`mo`). Fra un pacchetto e l'altro ogni browser continua a simulare lo scooter dichiarato dall'avversario, con la stessa fisica, lo stesso vento e l'usura dei suoi pezzi (`uz`), tenendo gas e freno dov'erano. Quando arriva il pacchetto nuovo l'errore si recupera un po' per volta. Le regolazioni mai toccate a mano si rifanno per la strada e la distanza scelte dal direttore di gara (`regolazioniOnline` in `js/ui.js`).

Sicurezza: `js/guardia.js` riporta nei limiti pezzi e regolazioni, scarta tempi e velocità impossibili e blocca catalogo e regole a fine caricamento. Online ogni pilota dichiara il suo scooter (`cf`) e gli altri ricalcolano il tempo migliore possibile: chi va più forte è squalificato. `VERSIONE_REGOLE` va alzato quando cambiano fisica o catalogo, perché chi ha regole diverse non può correre insieme. In una stanza si entra solo con la stessa versione del gioco (`VERSIONE_GIOCO`, il numero passato a `strumenti/pacchetto.js`): chi ne ha una vecchia legge di riavviarlo. Il salvataggio ha un sigillo e una copia di riserva; il vecchio formato `zip26`, senza sigillo, si recupera una volta sola con un tetto ai soldi (`js/recupero.js`). `js/blinda.js` va per primo nel pacchetto e blocca le funzioni di base del browser (`JSON`, `Math`, array, `crypto`), che dalla console si potevano sostituire per cambiare i dati. Puntata, quota e avversari si fissano alla partenza (`biglietto` in `js/drag.js`). Il codice gira sul dispositivo di chi gioca, quindi senza un server i soldi in cassa si possono solo proteggere, non garantire.

Telegram: l'invito al canale con gli annunci delle uscite è nella home (`CANALE` in `js/ui.js`) e nell'avviso iniziale (`index.html`).

Codici: `js/codici.js` riconosce i buoni dalla loro impronta SHA-256. Senza server ogni buono vale dieci volte per browser (`VOLTE`). Lì c’è anche il bonus dato una volta a tutti (`BONUS`).

Impennata: `leva()` in `js/engine.js` calcola il baricentro con pilota e zavorra, `player()` in `js/drag.js` fa salire l’anteriore quando la spinta supera la soglia. Geometrie e masse sono stime.

Strumentazione: `js/mychron.js` è l'AiM MyChron6 2T, con misure, tasti, LED e colori dalla scheda tecnica AiM. Si compra in Officina, Componenti. Sugli scooter 50, sul Runner 125 e sul Phantom prende il posto dello strumento originale, che non viene disegnato (pezzo `sterzo-sede-mychron` di `parts/`); su SH e TMAX sta su una staffa. Nella visuale dal manubrio (`MyChron.visuale`) il cruscotto disegnato resta sotto lo strumento, ridotto a una riga in orizzontale. Il distacco dal record usa 40 rilievi per gara, in `salvataggio.tracce`. Non cambia le prestazioni e resta fuori dai dati dichiarati online (`Guardia.tipiGara`).
