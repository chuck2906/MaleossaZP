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

Finita una gara si riparte solo se la rivincita la vogliono tutti quelli rimasti ai risultati. Dalla stanza il direttore non può far partire chi li sta ancora guardando.

Il proprietario del gioco può essere imbattibile nelle gare contro qualcuno (`js/capo.js`): vale solo con il suo account, e in stanza compare "Imbattibile" accanto al suo nome. Gli altri giochi controllano una firma, quindi scriverselo da soli non basta.

## Scooter

Zip SP, Free, Scarabeo, Sfera e Runner a 2 tempi (`js/engine.js`); Honda SH 300i, Yamaha TMAX 500 del 2001 a carburatori e TMAX 560 a 4 tempi, con kit turbo (`js/maxi.js`). L’SH di serie è tarato sulla prova inSella (21,3 CV alla ruota, 132,8 km/h, 400 m in 17,8 s). Cilindrate, potenze e pesi di serie dei maxi vengono dalle schede tecniche, molti prezzi dai negozi; pressioni, rese e i prezzi mancanti sono stime.

I motori Cristofolini (TCR) per lo Zip SP sono in Officina, Motore, "Motori Cristofolini": 70, 80, 95,5 e 125 cc e bicilindrico 160. Codici, misure, fasature e prezzi dei kit KC vengono dai listini; cavalli, carter e prezzi dei motori finiti sono stimati. Il 4 cilindri è un esemplare unico su Malaguti Phantom F12 e nel gioco è uno scooter a sé (livrea e misure in `js/phantom.js`, forma in `parts/MalagutiPhantom`), in Garage, Concessionaria, a 90.000 €: il suo motore non si vende separato e non va su altri modelli. I motori completi portano con sé i loro pezzi (campo `suo` in `js/data.js`).

Ogni frizione ha i cavalli che regge (`cv` nel catalogo). Oltre slitta e si perde velocità; oltre 1,4 volte tanto (`BRUCIA` in `js/engine.js`) si brucia all’istante e la gara finisce. La più forte di ogni scooter regge con margine il motore più potente che ci si può montare. L’avviso è in Officina e nella pagina della gara.

Tutti i cavalli scritti nel gioco sono alla ruota, dopo una perdita fissa del 12% (`PERDITA` in `js/engine.js`): catalogo, Garage, Officina, classifica e avvisi. Quanta potenza arriva davvero a terra con variatore, rulli, cinghia, rapporti e frizione montati è la resa della trasmissione (`resaTrasmissione`), che l’Officina mostra dove si lavora sulla trasmissione. I rapporti contano così: con quelli lunghi la cinghia resta più a lungo stretta sulla puleggia motrice, dove perde di più, e la spinta in partenza cala; con quelli corti il variatore finisce prima la corsa e in alto manca velocità. Il migliore quindi si allunga con la distanza.

I TMAX 500 e 560 hanno un tetto di 150 CV (`TETTO_CV` in `js/maxi.js`), lo stesso in `potenza` di `strumenti/firestore.rules`: se si cambia, vanno cambiati insieme. Il numero di CV è uno solo, `picco()`: Garage, Officina, tempi e classifica usano quello. Online ognuno ricalcola i CV degli altri dai pezzi dichiarati (`Previsione.cavalli`). I tempi fatti prima del tetto restano in `salvataggio.oltre` e si vedono in fondo a Migliori tempi. Chi gestisce il gioco ha un TMAX fuori regolamento da 160 CV (`fuoriRegola`): vale solo con il suo account, gli altri lo leggono in stanza e nei risultati, e i suoi tempi non fanno né record né classifica.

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

### Altri ricambi degli scooter a marce

Ogni pezzo si monta solo sul suo telaio e sul cilindro giusto. Prezzi pieni, IVA compresa, presi dai risultati di ricerca: le pagine dei negozi possono essere cambiate.

| Pezzo                               | Telaio      | Regge         | Prezzo        | Fonte                                                                                                                                                                                                                                                                |
| ----------------------------------- | ----------- | ------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SIP Evo                             | Smallframe  |               | 563 €         | [Avotecnica](https://avotecnica.com/en/spare-parts/wasp/motor/crankcase-and-miscellaneous/3100-sip-evo-crankcase-for-vespa-50-125-et3-pk50-125-24301000)                                                                                                             |
| Quattrini C1                        | Smallframe  |               | 560 €         | [Officina Tonazzo](https://en.officinatonazzo.it/complete-crankcase-crankcase-quattrini-competition-c1-for-vespa-50-primavera-et3.3.15.713.gp.6488.uw)                                                                                                               |
| Pinasco Slave X8                    | Smallframe  |               | 850 € stimato | [VE UK](https://ve-uk.com/?p=15402)                                                                                                                                                                                                                                  |
| Pinasco Master 2.0 125/150          | Largeframe  |               | 834 €         | [Officina Tonazzo](https://www.officinatonazzo.it/carter-completi-pinasco-master-2-0-engine-casing-with-valve-intake-for-vespa-px-125-150.2.15.644.gp.6633.uw)                                                                                                       |
| Pinasco Master 2.0 200              | Largeframe  |               | 834 €         | [Officina Tonazzo](https://www.officinatonazzo.it/carter-completi-pinasco-master-engine-casing-with-valve-intake-for-vespa-px-200cc-version-2-0.2.15.644.gp.6634.uw)                                                                                                 |
| Malossi VR-One 125/150              | Largeframe  |               | 1.125 €       | [Malossi Store](https://www.malossistore.com/en/it/vr-one-crankcase-reed-valve-5718382-P)                                                                                                                                                                            |
| Malossi VR-One 200                  | Largeframe  |               | 1.174 €       | [Maxiscoot](https://www.maxiscoot.com/en/product/crankcase-malossi-vr-one-with-reed-valve-vespa-px-e-200-287157)                                                                                                                                                     |
| Tameni anticipato, corsa 51         | Smallframe  | 18 CV stimato | 142 €         | [Vespatime](https://www.vespatime.it/de/ersatzteile-vespa/klassische-vespa/motorteile/kurbelwellen/kurbelwellen-vespa-smallframe/kurbelwelle-einlassoptimiert-vespa-125-primavera-et3-pk-hub-51-konus-20-tameni.5.20.228.gp.6484.uw)                                 |
| DRT spalle piene, corsa 51          | Smallframe  | 30 CV stimato | 220 €         | [Officina Tonazzo](https://www.officinatonazzo.it/crankshafts-drt-crankshaft-with-solid-shoulders-stroke-51-cone-20-connecting-rod-centre-distance-97-00mm.2.16.42.gp.93288.uw)                                                                                      |
| Polini anticipato, corsa 57         | Largeframe  | 26 CV stimato | 192 €         | [InSella](https://www.insella.it/accessori/polini-scooter-alberi-motore-il-vespone-149308)                                                                                                                                                                           |
| Polini anticipato, corsa 60         | Largeframe  | 30 CV stimato | 218 €         | [InSella](https://www.insella.it/accessori/polini-scooter-alberi-motore-il-vespone-149308)                                                                                                                                                                           |
| Tameni anticipato, corsa 60         | Largeframe  | 30 CV stimato | 150 €         | [Vespatime](https://www.vespatime.it/de/ersatzteile-vespa/klassik-vespa-ersatzteile/motor/kurbelwellen/products.5.20.100.sp.uw)                                                                                                                                      |
| Quattrini, corsa 60                 | Largeframe  | 48 CV stimato | 360 €         | [Officina Tonazzo](https://www.officinatonazzo.it/crankshafts-quattrini-competition-crankshaft-for-m244-aluminium-cylinder-for-vespa-px-200-pe-200.2.15.42.gp.8133.uw)                                                                                               |
| Kingwelle, corsa 60                 | Largeframe  | 45 CV stimato | 569 €         | [Scooter Center](https://www.scooter-center.com/scooter/p-29707.html)                                                                                                                                                                                                |
| Kingwelle, corsa 62                 | Largeframe  | 55 CV stimato | 599 €         | [Scooter Center](https://www.scooter-center.com/en/crankshaft-kingwelle-reed-valve-con-rod-primatist-62mm-stroke-128mm-con-rod-vespa-for-quattrini-m232m244/p-29714.html)                                                                                            |
| Kingwelle, corsa 64                 | Largeframe  | 60 CV stimato | 649 €         | [Scooter Center](https://www.scooter-center.com/kurbelwelle-kingwelle-vollwange-membraneinlass-pleuel-primatist-64mm-hub-128mm-pleuel-vespa-passend-fuer-quattrini-m232m244/p-42253.html)                                                                            |
| Fabbri FB24                         | Smallframe  | 24 CV         | 190 €         | [SIP](https://www.sip-scootershop.com/it/product/frizione-fabbri-racing-sport-fb24_93493900), [Vespatime](https://www.vespatime.it/en/9-disc-complete-clutch-fabbri-racing-fb24-per-vespa-50-special-90-125-et3-primavera-pk-ape-50.2.23.313.gp.7441.uw)             |
| Fabbri FB24 Evo                     | Smallframe  | 30 CV         | 210 €         | [Ferro](https://www.ferrofrt.it/home/400-frizione-fabbri-fb24evo-30-cv.html)                                                                                                                                                                                         |
| Quattrini M2, 4 dischi              | Smallframe  | 32 CV stimato | 237 €         | [Marco Rover](https://www.marcorover.com/smallframe-frizione-quattrini-2-molle-4-dischi-oltre-30-cv.1.1.253.gp.1021.uw), [Ponzi Racing](https://www.ponziracing.it/dettaglio-prodotto/vespa-e-ape/quattrini/quattrini-vespa-small-frame-frizione-m2-4-dischi/42993/) |
| Crimaz CM4                          | Smallframe  | 34 CV stimato | 300 €         | [Officina Tonazzo](https://www.officinatonazzo.it/clutches-crimaz-cm4-complete-clutch-assembly-for-vespa-smallframe-and-ape-50.2.15.849.gp.8729.uw), [360 Project Garage](https://360projectgarage.it/162-kit-frizioni-complete)                                     |
| MMW Hartz4                          | Smallframe  | 40 CV stimato | 479 €         | [TD-Customs](https://td-customs.com/Clutch-MMW-Hartz4-complete-for-Vespa-Smallframe-PX-magnet-wheel-puller-ESC-version)                                                                                                                                              |
| Fabbri FB36 rinforzata              | Smallframe  | 45 CV         | 340 € stimato | [Falan Parts](https://falanparts.com/products/clutch-fabbri-racing-race-fb36-vespa-50-125-pv-et3-pk50-125-s-xl-xl2)                                                                                                                                                  |
| Crimaz CMX Easy Five                | Largeframe  | 38 CV stimato | 459 €         | [Marco Rover](https://www.marcorover.com/largeframe-frizione-crimaz-cmx-easy-five-5-dischi-per-vespa-largeframe.1.1.254.gp.8002.uw)                                                                                                                                  |
| Crimaz CMX                          | Largeframe  | 50 CV stimato | 475 €         | [Officina Tonazzo](https://www.officinatonazzo.it/clutches-crimaz-cmx-complete-clutch-with-8-spider-steel-springs.2.15.849.gp.9924.uw)                                                                                                                               |
| Quarta corta VMC                    | Smallframe  | 31 CV         | 164 €         | [Officina Tonazzo](https://www.officinatonazzo.it/ingranaggi-multiplo-parastrappi-multiple-gear-benelli-vespa-small-10-14-18-21-short-fourth-gear-compatible-with-original-gearbox-short-4th-gear.2.15.12.gp.10484.uw)                                               |
| Crimaz Gran Turismo completo        | Smallframe  | 60 CV stimato | 1.000 €       | [Officina Tonazzo](https://www.officinatonazzo.it/gears-and-mechanical-parts-gears-kit-exchange-crimaz-4-full-reports-and-mounted-for-smallframe-wasp-version-grand-tour-10-55-14-53-18-50-21-47.2.0.87.gp.9708.uw)                                                  |
| Quarta corta DRT                    | Largeframe  | 34 CV         | 248 € stimato | [Vespatime](https://www.vespatime.it/en/body-parts/stands/en/gearbox-gears/products.2.20.308.sp.uw), [Officina Tonazzo](https://www.officinatonazzo.it/gears-multiple-gear-pinasco-four-drive-vespa-lg-z-12-13-17-20-gran-turismo-fourth-short-.2.15.47.gp.4898.uw)  |
| Vespatronic, volano 1 kg            | Smallframe  |               | 330 €         | [Vespa Italia Racing](https://vespaitaliaracing.net/prodotto/accensione-vespatronic-vespa-small-frame-cono-19-1kg/), [SIP](https://www.sip-scootershop.com/en/product/ignition-vespatronic_50007000)                                                                 |
| Parmakit, volano 1 kg               | Smallframe  |               | 400 €         | [Marco Rover](https://www.marcorover.com/kit-accensioni-vespa-smallframe)                                                                                                                                                                                            |
| Vespatronic, volano 1,8 kg          | Largeframe  |               | 409 €         | [SIP](https://www.sip-scootershop.com/en/product/ignition-vespatronic_50005000)                                                                                                                                                                                      |
| Parmakit, volano 2,4 kg             | Largeframe  |               | 370 €         | [eBay](https://www.ebay.de/itm/124024937580)                                                                                                                                                                                                                         |
| Polini analogica, volano 1,4 kg     | Largeframe  |               | 304 €         | [Officina Tonazzo](https://www.officinatonazzo.it/cdi-and-flywheels-polini-ignition-with-variable-advance-cone-20-1-4-kg-vespa-px-pe-black-fan-.2.0.45.gp.5465.uw)                                                                                                   |
| PHBL 22                             | Tutti e due |               | 131 €         | [10Pollici](https://www.10pollici.com/it/homepage/vespa-classica/motore/carburatori/carburatore-dell-orto-22-phbl-as.1.1.22.gp.16433.uw)                                                                                                                             |
| PHBL 25                             | Tutti e due |               | 129 €         | [360 Project Garage](https://360projectgarage.it/brand/202-dell-orto)                                                                                                                                                                                                |
| PHBH 26                             | Tutti e due |               | 149 €         | [360 Project Garage](https://360projectgarage.it/brand/202-dell-orto)                                                                                                                                                                                                |
| PHBH 28                             | Tutti e due |               | 135 €         | [SIP](https://sip-scootershop.com/en/product/carburettor-dell-orto-phbh-28bs_MA03311)                                                                                                                                                                                |
| VHST 28                             | Tutti e due |               | 172 €         | [SIP](https://www.sip-scootershop.com/en/product/carburettor-dell-orto-vhst-28-bs-flat-slider-09357_40044000)                                                                                                                                                        |
| VHSB 36                             | Tutti e due |               | 250 €         | [Vespa Italia Racing](https://vespaitaliaracing.net/prodotto/carburatore-vhsb-36-rd-dellorto/)                                                                                                                                                                       |
| VHSB 38                             | Tutti e due |               | 280 €         | [10Pollici](https://www.10pollici.com/it/homepage/vespa-classica/motore/carburatori/carburatore-dell-orto-vhsb-38-dd-racing.1.1.22.gp.13271.uw)                                                                                                                      |
| VMC Evo Racer 52                    | Smallframe  |               | 210 €         | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-vmc-evo-racer-52-stamped-racing-muffler-s-for-vespa-small-frame-125-et3-primavera-50-special-.2.16.53.gp.93423.uw)                                                                                        |
| Falc Racing                         | Smallframe  |               | 537 €         | [10Pollici](https://www.10pollici.com/it/homepage/vespa-classica/motore/marmitte/smallframe/espansione-racing-falc-racing-per-vespa-90-125-et3-primavera.1.1.44.gp.9220.uw)                                                                                          |
| Quattrini M3RR 53                   | Smallframe  |               | 629 € stimato | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-quattrini-competizione-m3rr-53-expansion-silencer-for-vespa-50-primavera-et3.2.15.482.gp.11153.uw)                                                                                                        |
| BGM BigBox Touring V2 125/150       | Largeframe  |               | 153 €         | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-bgm-pro-bigbox-touring-v2-exhaust-for-vespa-px125-px150.2.15.53.gp.93369.uw)                                                                                                                              |
| SIP Road 3.0 125/150                | Largeframe  |               | 190 € stimato | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-sip-road-3-0-black-racing-exhaust-for-vespa-px-125-150.2.15.482.gp.51403.uw)                                                                                                                              |
| BGM BigBox Touring V2 200           | Largeframe  |               | 168 €         | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-bgm-pro-bigbox-touring-v2-exhaust-for-vespa-px200-rally200.2.15.53.gp.8150.uw)                                                                                                                            |
| Malossi Power Classic 200           | Largeframe  |               | 184 €         | [Vespatime](https://www.vespatime.it/de/homepage/ersatzteile-fur-vespa/motorteile/auspuff-und-rennauspuff/rennauspuff/largeframe/products.5.28.747.sp.uw)                                                                                                            |
| SIP Road 3.0 200                    | Largeframe  |               | 190 €         | [Officina Tonazzo](https://www.officinatonazzo.it/exhausts-sip-road-3-0-black-racing-exhaust-for-vespa-px-pe-200-rally-200.2.15.482.gp.10601.uw)                                                                                                                     |
| Scooter & Service M244              | Largeframe  |               | 499 €         | [Scooter & Service](https://scooter-and-service.de/products/auspuff-scooter-and-service-m244-righthand)                                                                                                                                                              |
| Posch Nessi                         | Largeframe  |               | 539 €         | [Scooter Center](https://www.scooter-center.com/en/exhaust-posch-performance-nessi-vespa-px200-rally200-flange-45mm-for-quattrini-m232-and-m244/p-33687.html)                                                                                                        |
| Crimaz idraulico, disco perimetrale | Smallframe  |               | 575 €         | [Officina Tonazzo](https://www.officinatonazzo.it/disc-brakes-freno-a-disco-anteriore-idraulico-crimaz-disco-perimetrale-con-tamburo-tipo-originale-per-vespa-50-primavera-et3.2.15.11.gp.10783.uw)                                                                  |
| Grimeca semidraulico, perno 20      | Largeframe  |               | 479 €         | [Officina Tonazzo](https://www.officinatonazzo.it/disc-brakes-grimeca-semi-hydraulic-front-disc-brake-20-mm-pin-with-original-hub-for-vespa-px-pk-with-px-type-fork-.2.15.11.gp.2825.uw)                                                                             |
| YSS anteriore                       | Smallframe  |               | 58 € stimato  | [eBay](https://www.ebay.de/p/1824750939)                                                                                                                                                                                                                             |
| Bitubo anteriore a gas              | Smallframe  |               | 281 €         | [Avotecnica](https://avotecnica.com/en/front-shock-absorbers/2120-bitubo-front-shock-absorber-piaggio-vespa-50-125-pk-special-et.html)                                                                                                                               |
| BGM Pro SC F16 anteriore            | Smallframe  |               | 280 € stimato | [Vespatime](https://www.vespatime.it/en/front-shock-absorber-bgm-pro-sc-f16-competition-200mm-vespa-50-90-125-primavera-et3-black.2.20.561.gp.6009.uw)                                                                                                               |
| YSS anteriore                       | Largeframe  |               | 91 €          | [Brixia Moto](https://www.brixiamoto.com/en/yss-front-shock-absorber-x-654784.html)                                                                                                                                                                                  |
| Bitubo anteriore a gas              | Largeframe  |               | 259 €         | [Officina Tonazzo](https://www.officinatonazzo.it/special-shock-absorbers-bitubo-adjustable-front-gas-shock-absorber-for-vespa-px-models-without-disc-brakes-pe-125-150-200.2.0.3.gp.2643.uw)                                                                        |
| BGM Pro SC F16 anteriore            | Largeframe  |               | 280 €         | [Vespatime](https://www.vespatime.it/en/front-shock-absorber-bgm-pro-sc-f16-competition-240mm-vespa-px80-px125-px150-px200-t5-125cc-grey.2.0.561.gp.4538.uw)                                                                                                         |
| YSS posteriore                      | Smallframe  |               | 57 € stimato  | [eBay](https://www.ebay.de/itm/224212433481)                                                                                                                                                                                                                         |
| YSS posteriore                      | Largeframe  |               | 177 €         | [Parts Europe](https://www.partseurope.eu/en/product/rear-shock/13102240)                                                                                                                                                                                            |
| Bitubo posteriore a gas             | Tutti e due |               | 292 €         | [Officina Tonazzo](https://www.officinatonazzo.it/ammortizzatori-speciali-pv013ylv01-ammortizzatore-posteriore-a-gas-regolabile-bitubo-per-vespa-px-et3-primavera-50.1.15.3.gp.2646.uw)                                                                              |
| BGM Pro SC R12 posteriore           | Smallframe  |               | 290 € stimato | [Vespatime](https://www.vespatime.it/en/front-shock-absorber-bgm-pro-sc-f16-competition-240mm-vespa-px80-px125-px150-px200-t5-125cc-grey.2.0.561.gp.4538.uw)                                                                                                         |
| BGM Pro SC R12 posteriore           | Largeframe  |               | 295 €         | [Officina Tonazzo](https://www.officinatonazzo.it/shock-absorbers-bgm-pro-sc-r12-competition-adjustable-rear-shock-absorber-330-mm-for-vespa.2.15.19.gp.10238.uw)                                                                                                    |

Rese, giri massimi, masse volaniche, frenata e tenuta sono stime. Il volano delle accensioni e i rapporti delle marce vengono dalle schede.

La quarta di serie della Smallframe è 22/46, [2,09](https://www.getriebesalat.de/getriebe/sf/132): prima il gioco usava 21/47. Le primarie 31/66 e 33/64 della Smallframe sono stimate, non c'è prova che esistano.

Con le corse lunghe Kingwelle il cilindro resta lo stesso e cresce la cilindrata: M1X da 172 a 181 cc, M244 da 244 a 252 o 261 cc. In catalogo sono cilindri a parte, con potenza stimata.

Oltre 120 km/h chi ha freni e ammortizzatori di serie serpeggia: di un terzo per ogni pezzo ancora di serie, al massimo da 155 km/h. Non toglie velocità, ma lo scooter va tenuto dritto. L’avviso è nella pagina della gara.

## Scia, sorpassi e contatti

Si parte affiancati e dopo il verde la strada è tutta libera. Restano bordi, guardrail e partenza anticipata.

Chi sta dietro trova meno aria: fino al 30% in meno a 2 m dalla coda, poi cala fino a zero a 25 m. Di lato è piena entro 0,4 m e finisce a 1,2 m. Conta il cx di chi sta davanti, e con due davanti solo la scia più forte. Entra ed esce in 0,3 secondi. In scia il motore scalda un po’ di più. Senza nessuno davanti la fisica non cambia.

Chi tocca un altro perde velocità, e dopo i primi 60 m cade se la differenza è molta (18 km/h). Chi è davanti non può chiudere di colpo su chi ha a meno di 3 m. Gli aiuti pieni mettono in scia, fanno passare ed evitano il contatto; i medi allineano appena.

I numeri sono in cima a `js/scia.js` (`SCIA` e `CONTATTO`). `Scia` decide solo quanta aria manca, e `suStrada` in `js/drag.js` moltiplica la resistenza.

Online ogni telefono manda la sua posizione vera (`d`) e la scia, e tutti contano lo stesso verde (`Semaforo` in `js/previsione.js`). Ognuno decide solo delle proprie cadute, e con la rete lenta il contatto rallenta e basta. I tempi fatti in scia hanno il campo `sc` e una piccola icona accanto.

## Strade

Due sono ad Altofonte (PA), ricostruite dal luogo reale:

- **Ponte a Ponte**: SS624, svincolo di Pioppo. Quasi dritta, in salita al 5%, fino a 605 m.
- **Linea**: Via Ferrovia Est, la vecchia ferrovia nella pineta. Larga 6 m, in salita, con due curve vere: chi arriva troppo forte si allarga. Fino a 497 m.

Le condizioni di ogni strada non cambiano mai: temperatura, pressione, umidità, asfalto e vento sono uguali per tutti, in ogni gara, da soli e online (`meteoDi` in `js/drag.js`), così i record si possono confrontare. Anche motore e aderenza di chi gioca rendono sempre uguale: solo gli avversari del computer variano un po’ (`variazioneRivale`). Si scelgono nel file della pista: `temp`, `alt`, `um`, `vento`, `mu`.

Sono chiuse al traffico solo nel gioco: su quelle vere si rispettano i limiti.

Dati di Ponte a Ponte: quote AWS Terrain Tiles (Mapzen); alberi, case e tracciato ricavati da foto aeree Esri.

Dati di Linea: tracciato, gallerie, case e strade © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), via Overture Maps; quote AWS Terrain Tiles (Mapzen); vegetazione, casello e spiazzo ricavati da foto aeree Esri; larghezza dalla relazione della Città Metropolitana di Palermo. Sono stime: la salita media del 2,8%, l’altezza degli edifici, gli imbocchi delle gallerie, il guardrail e la riga in mezzo.

Dati di Via Corleone: tracciato, edifici, incroci e ferrovia © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL); quote Copernicus DEM GLO-30; montagne AWS Terrain Tiles (Mapzen); alberi e colori dei tetti ricavati da foto aeree Esri. Sono stime: la larghezza della strada (10 m), l’altezza degli edifici, muretti, guardrail, lampioni e pali della ferrovia. Rotonda e strade laterali non ci sono: al loro posto un tratto diritto prima della partenza e i varchi nei muretti.

Dati de La Montagna (Via Piana degli Albanesi, da Palermo verso Altofonte): tracciato, edifici e incroci © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL); quote dalla media di EU-DEM (Copernicus) e SRTM (NASA), lisciate; montagne AWS Terrain Tiles (Mapzen); alberi, pineta e case mancanti ricavati da foto aeree Esri. Sono stime: la larghezza della strada (7 m), l’altezza delle case, la pendenza dei fianchi, muretti, guardrail e lampioni. Le strade laterali non ci sono: al loro posto i varchi nei muretti.

Dati di Bellolampo (SP1, da Via Castellana alla cima): tracciato, edifici e incroci © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), con un tornante ridisegnato dalle foto aeree Esri; rilievo attorno alla strada dalla media di EU-DEM (Copernicus) e SRTM (NASA), raccordato alla carreggiata; panorama su Palermo e sul mare SRTM; alberi contati sulle foto aeree Esri. Sono stime: la larghezza della strada (7 m), l’altezza delle case, muretti, guardrail e lampioni. Le strade laterali non ci sono.

Dati di Viale Regione (Viale Regione Siciliana Sud Est, dal Baby Luna al Bar Coccinella): carreggiate, strade laterali, edifici e cavalcavia © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL); rilievo dalla media di EU-DEM (Copernicus) e SRTM (NASA), lisciata lungo la strada; panorama SRTM; alberi degli spartitraffico e dei campi ricavati dalle foto aeree Esri. Si corre sulla carreggiata centrale verso Catania. Sono stime: la larghezza delle carreggiate (10 m, 7 m le laterali), l’altezza degli edifici, i raccordi con le laterali, guardrail, lampioni e forma dei cavalcavia. Il Ponte Corleone è un tratto in piano sopra il vallone dell’Oreto, senza le arcate; svincoli e strade che si staccano non ci sono.

Foto delle superfici: [Poly Haven](https://polyhaven.com), licenza CC0, ridotte in `foto/`. Asfalto: `clean_asphalt`, `asphalt_01`, `road_damaged_clean`. Muri, terreno e alberi: `white_plaster_02`, `concrete_wall_007`, `dry_ground_rocks`, `forrest_ground_01`, `pine_bark`, `white_sandstone_bricks_03`, `ceramic_roof_01`. Garage e tuta: `garage_floor`, `leather_white`.

## Creare una pista

Serve [Node.js](https://nodejs.org). Doppio clic su `editor.cmd`, oppure `node strumenti/editor.js`, e l’editor si apre su `http://localhost:8770`. Funziona solo sul proprio computer: la pagina `editor/` sul sito pubblico resta vuota.

1. **Nuova** parte da una pista corta, **Copia** da quella aperta.
2. **Punti strada**: si clicca oltre la fine per allungarla, sopra la strada per aggiungere un punto in mezzo. I punti si trascinano. Raggio minimo delle curve 12 m, traguardi fino a 6500 m.
3. Sotto la mappa c’è il profilo delle quote: doppio clic per un punto nuovo, poi si trascina. Pendenza massima 18%.
4. Guardrail, muretti, balle, lampioni e binari vogliono due clic, inizio e fine. Alberi, case, capannoni e cartelloni uno solo.
5. A destra c’è l’anteprima, fatta con lo stesso codice della gara.
6. **Prova in gara** salva e apre il gioco vero su quella pista.
7. **Mettila nel gioco** toglie la pista dalle bozze. **Aggiorna il gioco** rigenera `gioco.js` con la versione successiva. Poi commit e push.

Ogni pista è un file in `piste/`. Il nome del file è l’`id`, che finisce nei record dei giocatori: dopo la pubblicazione non va cambiato. Se si cambia il percorso di una pista già pubblicata, i record vecchi restano.

Ponte a Ponte e Linea hanno paesaggio e tracciato scritti a mano: nell’editor si cambiano solo testi, traguardi, clima e asfalto.

Dietro le piste si vedono le montagne vere attorno a Palermo. `monti`, nel `terreno` del file, dice da dove: metri a est e a sud della partenza di Ponte a Ponte, poi la quota sul mare. Si scrive a mano, l’editor lo conserva.

Una strada con i tornanti ha bisogno del terreno vero, altrimenti i suoi tratti vicini si coprono a vicenda. Bellolampo lo porta nel `terreno` del file: `rilievo` (griglia di quote attorno alla strada), `panorama` (griglia larga per l’orizzonte) e `alberi` (quanti alberi in ogni quadretto lungo la strada). Sono dati calcolati: l’editor li conserva ma non li modifica, quindi spostando la strada il rilievo resta dov’era.

Una strada a più carreggiate, come Viale Regione, ha tre campi in più, anche questi solo nel file: `accanto`, nella `strada` (carreggiate parallele, dove nessuno corre), `cavalcavia`, sempre nella `strada`, e `filari`, nel `terreno` (alberi in fila). Le posizioni sono coppie di metri dalla partenza e metri dal centro della strada, negativi a sinistra. Il terreno resta in piano fino all’ultima carreggiata.

La classifica di tutti accetta solo le strade scritte in `strumenti/firestore.rules`: sulle altre valgono i record sul dispositivo e le gare online. Per aggiungerne una servono i suoi tempi minimi in una funzione come `minimiBellolampo`, richiamata da `minimi`, le regole pubblicate su Firestore e l’id in `SUL_SERVER` (`js/classifica.js`). Via Corleone, La Montagna, Bellolampo e Viale Regione sono anche in `DA_PUBBLICARE`: il gioco le accende da solo quando sul server trova le regole nuove (le riconosce da `regole/piste`, e per Viale Regione da `regole/regione`), quindi si può mettere online prima di pubblicarle.

## Modelli 3D

Scooter, pilota, garage, strade e paesaggio sono file `.glb` in `parts/`: una cartella per scooter (`PiaggioZip`, `PiaggioFree`, `ApriliaScarabeo`, `PiaggioSfera`, `GileraRunner`, `HondaSH300`, `YamahaTMAX500`, `YamahaTMAX560`, `MalagutiPhantom`) e poi:

- `Pilota`: il corpo, diviso nelle 14 parti che si muovono.
- `Accessori`: MyChron e zavorra.
- `Scarichi`: uno scarico per ogni voce dell’Officina. Il nome del file è l’`id` nel catalogo, `kit-<id del cilindro>` se è compreso nel motore. Il gioco lo monta al posto della marmitta dello scooter; gli scarichi di serie senza file tengono la sua. Qui valgono solo i materiali già noti (`metallo`, `plastica`…).
- `Garage`: pareti, soffitto, pavimento, saracinesca, banco, armadio, scaffale, gomme, cavalletto e il resto dell’officina.
- `PonteAPonte` e `Linea`: terreno, asfalto, righe, guardrail, montagne, case, cavalcavia, gallerie.
- `Paesaggio`: quello che si ripete o si usa su tutte le strade, come alberi, spettatori, lampioni, semaforo, striscione, righe di partenza e traguardo, cielo.

I pezzi di `PiaggioFree` li scrive `node strumenti/free.js`: le modifiche fatte in Blender si perdono se lo si rilancia. La sua livrea è `livreaFree()` in `js/scooter.js`, con le stesse misure della `MAPPA` dello script. Con lo scarico di serie tiene la sua marmitta e non quella di `Scarichi`. I pezzi di prima sono in `copie/PiaggioFree-originale`.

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

Per ogni strada e distanza restano i 5 tempi migliori di ogni cilindrata. Sono salvati nel browser e, per chi ha un nickname, anche online.

Sotto c’è la “Classifica di tutti” (`js/classifica.js`), su Firestore: i dieci più veloci per strada, distanza e modello, con il tempo migliore di ognuno. La leggono tutti, o solo gli ammessi quando il gioco è privato; ci entra chi ha registrato un nickname. Montaggio e regolazioni non viaggiano. Chi sceglie “Non partecipo” viene tolto.

## Nickname e progressi online

Ci si registra con nickname, email e password (`js/conto.js`, Firebase Authentication) e si rientra con email e password. Il nickname è unico e non si cambia. L’email serve solo per entrare e per recuperare la password: resta in Authentication, non finisce nei dati che i giocatori possono leggere.

Si accettano solo fornitori di posta veri, elencati in `js/email.js` e in `emailBuona()` di `strumenti/firestore.rules`: i due elenchi vanno cambiati insieme. Il nickname si prende solo dopo aver toccato il collegamento mandato da Firebase. Chi si era registrato prima con un altro indirizzo resta fuori da classifica, Piazza e giocatori online finché non lo cambia; i progressi continuano a salvarsi.

Gestione (`js/gestione.js`): l’account che gestisce il gioco ha nel menu un pannello per bloccare e sbloccare un giocatore (`gestione/bloccati`), toglierne i tempi o tutti i dati, regalargli soldi (`doni`, li ritira alla prossima apertura), scrivere un avviso a tutti (`gestione/avviso`) e accendere “Imbattibile”. In Piazza, toccando un nome, cancella il messaggio o blocca chi l’ha scritto. La voce si vede solo con quell’account, ma a decidere sono le regole di Firestore (`gestore()`).

Gioco privato: in Gestione, “Chi può giocare” (`js/amici.js`) chiude e riapre il gioco e decide chi entra. Da chiuso gioca solo chi è stato ammesso, riconosciuto dal codice utente e non dal nickname; gli altri si fermano alla pagina `porta` (`js/porta.js`), dove accedono, si registrano e mandano una richiesta. Chi gestisce entra sempre e le regole gli impediscono di escludersi. Su Firestore: `gestione/porta` (`c` vale `si` quando è chiuso), `amici/{utente}` (`si` ammesso, `no` escluso, `rif` richiesta rifiutata) e `richieste/{utente}`, una sola per account e con l’email confermata. Chi è nuovo riceve il nickname insieme all’accesso.

A decidere sono le regole di Firestore (`ammesso()`): da chiuso classifica, Piazza, sfide, giocatori online, salvataggi e stanze li legge e li scrive solo chi è ammesso. Gli altri vedono solo la propria richiesta, la risposta e il proprio nickname, e possono eliminare il proprio account. Finché il gioco è aperto, o `gestione/porta` non esiste, le regole si comportano come prima.

Escludere non elimina: nickname, garage e soldi restano e tornano con la riammissione. Tempi e messaggi degli esclusi si cancellano a parte, dallo stesso pannello, solo dopo averne scaricato una copia. La copia contiene nickname e messaggi: non va messa nel repository. Chi viene riammesso manda in classifica solo i tempi fatti da quel momento (campo `da`).

Da chiuso le stanze non stanno più all’indirizzo ricavabile dal codice: il codice di quattro lettere porta a un indirizzo lungo e a caso in `stanze/{codice}`, che legge solo chi è ammesso (`js/stanze.js`).

L’accesso si ricontrolla ogni 5 minuti e prima di ogni stanza, mai durante una gara. Se il server non risponde, chi era entrato su quel dispositivo gioca ancora per 7 giorni. Il codice è pubblico e gira sul dispositivo di chi gioca: una copia modificata si può sempre aprire da soli, ma non arriva ai dati, alla classifica e alle stanze degli amici.

Account da eliminare: in Gestione, Controllo account si incolla la tabella di Authentication copiata dalla console: trova i domini inesistenti e cancella nickname, progressi e tempi. L’account si elimina poi dalla console.

Con il nickname si salvano online anche garage, motori, ricambi, soldi, tempi e record (`js/nuvola.js`). Li legge e li scrive solo il loro giocatore. Chi giocava già non perde niente: alla registrazione parte quello che ha nel browser, e una copia resta sempre lì. Se due dispositivi hanno progressi diversi il gioco chiede quali tenere, o li unisce. Un garage appena iniziato non sostituisce mai da solo quello online.

Le regole del database sono in `strumenti/firestore.rules` e vanno incollate a mano nella console di Firebase (Firestore Database > Regole > Pubblica). Modelli, potenze, cilindrate e tempo minimo di ogni tabella (`minimo`) sono scritti anche lì: un modello, una strada o una distanza che mancano vengono rifiutati, quindi prima si aggiornano le regole e poi si pubblica il gioco.

L’account che gestisce il gioco vede nella classifica il tasto “Togli” accanto ai tempi degli altri. Password dimenticata: “Password dimenticata” nel gioco manda l’email per sceglierne un’altra. Per liberare un nickname si cancellano l’utente in Authentication e i documenti in `nick`, `utenti` e `salvataggi`.

Ogni giocatore può eliminare da solo il proprio account dalla pagina Nickname, con la password: spariscono nickname, progressi online, tempi, messaggi e utente di Authentication. Quello che è nel browser resta. Per registrarsi bisogna confermare di avere almeno 14 anni o il consenso di un genitore; dati, servizi usati e regole di comportamento sono in “Privacy e regole” (`js/privacy.js`), da aggiornare se cambia quello che il gioco salva.

## Giocatori online e sfide

Nella pagina Online chi è registrato vede chi altro ha il gioco aperto, con lo scooter e se è libero, e lo sfida con un tocco (`js/sfide.js`). Il gioco apre una stanza e ne manda il codice all’altro, che ha un minuto per accettare; la gara passa dalla stanza come sempre. Chi dirige una stanza può invitare allo stesso modo altri giocatori. “Non disturbare” toglie dall’elenco.

Le schede di chi è online scadono da sole dopo poco più di due minuti e spariscono subito se si lascia il gioco. Letture e scritture sono distanziate per restare nei limiti gratuiti di Firestore.

## Piazza

La chat di tutti i giocatori registrati (`js/piazza.js`). I messaggi durano 15 minuti e non c’è un archivio: ogni giocatore ha 5 posti che riusa, e chi apre la Piazza cancella quelli scaduti. Toccando un nome si nascondono i suoi messaggi o si segnala quello scelto: la segnalazione (`segnalazioni`) la legge solo chi gestisce il gioco, in Gestione, e resta finché non la archivia. Un nickname messo in `gestione/bloccati` non può scrivere né comparire.

## Anteprima del collegamento

`foto/anteprima.jpg` (1200×630) è l’immagine che WhatsApp e Telegram mostrano accanto al link. Il gioco non la carica.

## Statistiche

Il sito conta visite e gare avviate con [GoatCounter](https://www.goatcounter.com), senza cookie. A GoatCounter non arrivano nomi dei giocatori né codici delle stanze.

## Pubblicazione

È un sito statico, senza compilazione. Settings > Pages > Deploy from a branch > `main`, cartella `/ (root)`.

Librerie: [three.js](https://threejs.org) e [PeerJS](https://peerjs.com), entrambe con licenza MIT.

Officina: `js/officina.js` ha quattro pagine. Ispezione mostra lo scooter di fianco con la condizione di ogni pezzo (`Garage.vetrina` in `js/game.js`, posizioni in `PUNTI`) e il tagliando con il suo costo. Componenti confronta il pezzo montato con i ricambi e apre la scheda tecnica (testi in `js/ricambi.js`). Poi Regolazioni ed Estetica. L’effetto di ogni ricambio (`Stima`) è il tempo previsto sulla strada e sulla distanza scelte, con le regolazioni rifatte dal meccanico; sulle strade con curve vale il tratto più lungo che lo scooter montato fa a gas pieno, senza frenare (`trattoPieno` in `js/engine.js`). Sullo stesso tratto il meccanico sceglie i rapporti.

Usura: `js/usura.js`. La condizione di ogni pezzo sta in `salvataggio.usura` e cala a fine gara, solo contro avversari. Toglie potenza, rendimento, presa e tenuta dentro `calc`, tramite il campo `us` del montaggio. Regolazioni automatiche, limiti dell’antitrucco e dati mandati online usano invece lo scooter senza usura. Sotto il 75% il pezzo entra nel tagliando, sotto il 20% può cedere in gara. La lucidatura vale solo per i cilindri e riporta al 90%.

Team corsa: `js/team.js` disegna stemma, livrea dello Zip e toppa del pilota, e dà il nome al meccanico. C’è il Team Beep Beep, e ogni giocatore può creare il suo (`js/squadra.js`): nome, colori, disegno e logo caricato da un file, ridotto sul dispositivo a 256 pixel e 30.000 caratteri. Sta in `salvataggio.sq`. In stanza il team viaggia nello stato (`te` e `sq`) e il logo a parte, una volta sola e mai durante una gara. I punti squadra li tiene il direttore di gara (`tp`), per nome: con lo stesso nome si corre per la stessa squadra.

In tre: `Drag` accetta due avversari (`foe` come lista, poi `riv`), fa partire tutti più vicini e mette il semaforo su un portale. Online `dividiInBatterie` in `js/net.js` divide i piloti in gare da tre e da due. Corre solo chi ha la stessa versione delle regole (`vg`).

Pubblicazione: la pagina carica solo `gioco.js`, generato dai sorgenti in `js/`. Dopo ogni modifica va rigenerato con `node strumenti/pacchetto.js <versione>`, che aggiorna anche i `?v=` di `index.html`.

Piste: `strumenti/piste.js` controlla i file di `piste/` e `strumenti/pacchetto.js` li mette in `gioco.js`, tranne le bozze. Se una pista ha errori il pacchetto non si genera. `js/libera.js` ricava il tracciato dai punti (lo usano gioco, editor e controlli), `js/paesaggio.js` costruisce la scena, `js/foto.js` carica le foto di asfalto e superfici.

Aggiornamento: `js/aggiorna.js` ricarica da sola una pagina rimasta aperta quando è uscita una versione nuova. Controlla all’avvio, quando si torna sul gioco dopo mezzo minuto e prima di entrare in una stanza; mai durante una gara o dentro una stanza.

Modelli 3D: `strumenti/modelli.js` legge i `.glb` di `parts/` (`strumenti/glb.js`), li compatta in `modelli/<Cartella>.bin` e prepara una versione leggera per gli avversari (`strumenti/alleggerisci.js`). `js/modelli.js` carica solo le cartelle che servono e mette gli oggetti sulla strada. Se un file ha errori il pacchetto non si genera. `strumenti/blender.py` è la parte che gira dentro Blender.

Stile del codice: lo decide [Prettier](https://prettier.io), con le regole in `.prettierrc.json`. Prima di rigenerare `gioco.js` si lancia `npx prettier@3 --write .`, che salta `gioco.js`, `lib/`, `piste/`, `parts/` e `modelli/`.

Avversari online: `js/previsione.js`. Ogni pacchetto porta, oltre a posizione e velocità, i comandi del pilota e lo stato del motore (`mo`). Fra un pacchetto e l'altro ogni browser continua a simulare lo scooter dichiarato dall'avversario, con la stessa fisica e l'usura dei suoi pezzi (`uz`), tenendo gas e freno dov'erano. Quando arriva il pacchetto nuovo l'errore si recupera un po' per volta. Le regolazioni mai toccate a mano si rifanno per la strada e la distanza scelte dal direttore di gara (`regolazioniOnline` in `js/ui.js`).

Sicurezza: `js/guardia.js` riporta nei limiti pezzi e regolazioni, scarta tempi e velocità impossibili e blocca catalogo e regole a fine caricamento. Online ogni pilota dichiara il suo scooter (`cf`) e gli altri ricalcolano il tempo migliore possibile: chi va più forte è squalificato. Chi arriva manda prima l’impronta del suo risultato e svela il tempo solo quando anche gli altri sono arrivati o fuori gara (`js/arrivo.js`): il primo risultato non si cambia più, e non può arrivare prima di quando è passato davvero. La posta la perde chi esce o resta senza rete per più di 45 secondi (`stanzaFinita` in `js/net.js`). `VERSIONE_REGOLE` va alzato quando cambiano fisica o catalogo, perché chi ha regole diverse non può correre insieme. In una stanza si entra solo con la stessa versione del gioco (`VERSIONE_GIOCO`, il numero passato a `strumenti/pacchetto.js`): chi ne ha una vecchia legge di riavviarlo. Il salvataggio ha un sigillo e una copia di riserva; il vecchio formato `zip26`, senza sigillo, si recupera una volta sola con un tetto ai soldi (`js/recupero.js`). `js/blinda.js` va per primo nel pacchetto e blocca le funzioni di base del browser (`JSON`, `Math`, array, `crypto`), che dalla console si potevano sostituire per cambiare i dati. Con il gioco aperto in due schede salva solo l’ultima (`Scheda` in `js/ui.js`). Un tempo fatto al rallentatore, sotto le 10 immagini al secondo, non entra in classifica. Puntata, quota e avversari si fissano alla partenza (`biglietto` in `js/drag.js`). Il codice gira sul dispositivo di chi gioca, quindi senza un server i soldi in cassa si possono solo proteggere, non garantire.

Telegram: l'invito al canale con gli annunci delle uscite è nella home (`CANALE` in `js/ui.js`) e nell'avviso iniziale (`index.html`).

Codici: `js/codici.js` riconosce i buoni dalla loro impronta SHA-256. Le impronte sono pubbliche, quindi i codici devono essere lunghi e a caso. Senza server ogni buono vale dieci volte per browser (`VOLTE`). Lì c’è anche il bonus dato una volta a tutti (`BONUS`).

Impennata: `leva()` in `js/engine.js` calcola il baricentro con pilota e zavorra, `player()` in `js/drag.js` fa salire l’anteriore quando la spinta supera la soglia. Geometrie e masse sono stime.

Strumentazione: `js/mychron.js` è l'AiM MyChron6 2T, con misure, tasti, LED e colori dalla scheda tecnica AiM. Si compra in Officina, Componenti. Sugli scooter 50, sul Runner 125 e sul Phantom prende il posto dello strumento originale, che non viene disegnato (pezzo `sterzo-sede-mychron` di `parts/`); su SH e TMAX sta su una staffa. Nella visuale dal manubrio (`MyChron.visuale`) il cruscotto disegnato resta sotto lo strumento, ridotto a una riga in orizzontale. Il distacco dal record usa 40 rilievi per gara, in `salvataggio.tracce`. Non cambia le prestazioni e resta fuori dai dati dichiarati online (`Guardia.tipiGara`).
