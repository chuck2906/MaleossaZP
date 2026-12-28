// Scia, contatti e traiettorie: la strada è tutta libera e chi sta dietro trova meno aria.
// Qui si decide solo quanta aria manca (X.scia, da 0 a SCIA.max): la toglie suStrada, moltiplicando
// la resistenza. Senza nessuno davanti X.scia vale zero e la fisica è quella di sempre.
// Aiuti: 0 pieni, 1 medi, 2 nessuno. d e s come in js/strade.js.
const SCIA = {
  max: 0.3, // parte dell'aria tolta al massimo, dietro a chi ne apre di più
  cx: 1.09, // il cx di chi ne apre di più: un SH con la carena completa
  pieno: 2, // metri dalla coda fino a cui è massima
  fine: 25, // e dove finisce
  forma: 1.5, // come cala: 1 dritta, di più cala prima
  centro: 0.4, // metri di lato entro cui è piena
  lato: 1.2, // e oltre cui non c'è
  tempo: 0.3, // secondi per entrare o uscire
  caldo: 0.3, // quanto scalda in più il motore, con meno aria addosso
  conta: 0.03, // sotto questa parte non si vede e non si segna
};

const CONTATTO = {
  largo: 0.65, // distanza di lato sotto cui due scooter si toccano
  caduta: 5, // m/s di differenza oltre cui chi tampona cade
  lato: 3.2, // m/s di lato oltre cui cade chi si butta addosso, come contro il bordo
  liberi: 60, // metri dal via senza cadute
  vicino: 3, // metri dietro entro cui chi è davanti non può chiudere
  chiude: 0.7, // m/s di lato che gli restano
  ritardo: 0.35, // secondi senza notizie, o di andata e ritorno, oltre cui la rete è lenta
};

const Scia = {
  // --- misure fra due scooter
  lungo: (a, b) => (a.sc.wb + b.sc.wb) / 2 + 0.55,
  // metri fra la coda di chi è davanti e il muso di chi è dietro
  spazio: (dietro, davanti) => davanti.s - dietro.s - Scia.lungo(dietro, davanti),
  inPista: b => !(b.down > 0) && !b.gone && b.sc.root.visible !== false,

  // aria tolta a chi sta a quei metri dalla coda, spostato di lato di dd, dietro a chi ha quel cx
  forza(spazio, dd, cx) {
    if (spazio > SCIA.fine || spazio < -0.6) {
      return 0;
    }

    const lungo =
      spazio < 0
        ? 1 + spazio / 0.6
        : clamp((SCIA.fine - spazio) / (SCIA.fine - SCIA.pieno), 0, 1) ** SCIA.forma;
    const lato = clamp((SCIA.lato - Math.abs(dd)) / (SCIA.lato - SCIA.centro), 0, 1);
    return SCIA.max * Math.min(1, cx / SCIA.cx) * lungo * lato;
  },

  // Quanta aria trova meno ognuno, da dove sono tutti in questo istante. Con due davanti conta solo
  // la scia più forte
  aggiorna(gara, dt) {
    for (const b of gara.bikes) {
      let forza = 0;

      if (this.inPista(b)) {
        for (const a of gara.bikes) {
          if (a !== b && a.s > b.s && this.inPista(a)) {
            const cx = (a === gara.P ? gara.c : a.c)?.cx ?? 1;
            forza = Math.max(forza, this.forza(this.spazio(b, a), a.d - b.d, cx));
          }
        }
      }

      this.segui(b, forza, dt);
    }

    const { P } = gara;

    if (P.scia > SCIA.conta && P.t0 != null && !P.done) {
      P.inScia = (P.inScia || 0) + dt;
    }
  },

  // entra ed esce poco a poco
  segui(X, forza, dt) {
    const passo = (SCIA.max / SCIA.tempo) * dt;
    X.scia = clamp((X.scia || 0) + clamp(forza - (X.scia || 0), -passo, passo), 0, SCIA.max);
  },

  // il tempo appena fatto è stato aiutato dalla scia
  aiutato: P => (P.inScia || 0) > 0.3,

  // --- chi è più vicino davanti, entro quei metri e spostato di lato al massimo di tanto
  davanti(gara, b, metri, lato = 99) {
    let vicino = null;
    let meno = metri;

    for (const a of gara.bikes) {
      if (a !== b && this.inPista(a) && a.s > b.s && Math.abs(a.d - b.d) < lato) {
        const spazio = this.spazio(b, a);

        if (spazio < meno) {
          vicino = a;
          meno = spazio;
        }
      }
    }

    return vicino && { a: vicino, spazio: meno, lato: vicino.d - b.d, passo: b.v - vicino.v };
  },

  // Da che parte si passa: dove si è già, altrimenti dove c'è più strada. libero: niente altri scooter
  // in mezzo. Rende la posizione da tenere, o null se non ci si sta
  varco(gara, b, a) {
    const bordo = gara.T.bor - 0.3;
    const largo = CONTATTO.largo + 0.4;
    const lati = [1, -1]
      .map(verso => ({ verso, d: a.d + verso * largo }))
      .filter(
        ({ d }) =>
          Math.abs(d) <= bordo &&
          !gara.bikes.some(
            x =>
              x !== a &&
              x !== b &&
              this.inPista(x) &&
              x.s - b.s < 9 &&
              b.s - x.s < 3.5 &&
              Math.abs(x.d - d) < CONTATTO.largo + 0.15,
          ),
      )
      .sort((x, y) => {
        const costo = ({ verso, d }) => Math.abs(d - b.d) - (bordo - verso * a.d) * 0.25;
        return costo(x) - costo(y);
      });
    return lati.length ? lati[0].d : null;
  },

  // Chi è davanti non può chiudere di colpo: verso chi ha dietro, a meno di tre metri, si sposta piano.
  // Rende la velocità di lato ammessa
  chiusura(gara, b, laterale) {
    for (const x of gara.bikes) {
      const lato = x.d - b.d;

      if (
        x !== b &&
        x.s < b.s &&
        this.inPista(x) &&
        lato * laterale > 0 &&
        Math.abs(lato) < 2.2 &&
        this.spazio(x, b) < CONTATTO.vicino
      ) {
        laterale = clamp(laterale, -CONTATTO.chiude, CONTATTO.chiude);
      }
    }

    return laterale;
  },

  // --- aiuti alla guida
  // Con gli aiuti pieni lo scooter tiene la linea dove lo si è lasciato. Vicino a chi sta davanti si
  // mette in scia, poi esce e lo passa. Con i medi si allinea appena, il resto è a mano.
  // Rende quanto correggere la direzione
  aiuta(gara, st, dt, assist) {
    const { P } = gara;

    if (st || assist) {
      P.linea = P.d;
    }

    if (st) {
      P.passa = null;
      return 0;
    }

    const vicino =
      assist < 2 && gara.t > 0 && P.v > 8 && !P.done && !gara.capo
        ? this.davanti(gara, P, 22, assist ? 1 : 1.7)
        : null;
    let meta = null;

    if (assist === 0 && P.passa) {
      const { a, d } = P.passa;
      const spazio = this.spazio(P, a);

      // finché non è passato tutto, o quello davanti non se ne va
      if (this.inPista(a) && a.s + this.lungo(P, a) > P.s && spazio < 7) {
        meta = d;
      } else {
        P.passa = null;
        P.linea = P.d;
      }
    }

    if (meta == null && vicino) {
      const { a, spazio, passo, lato } = vicino;

      if (assist === 0 && passo > 0.3 && spazio < 0.4 + passo * 1.1) {
        const d = this.varco(gara, P, a);

        if (d != null) {
          P.passa = { a, d };
          meta = d;
        }
      } else if (Math.abs(lato) > 0.1 && spazio > 0.5) {
        meta = a.d;
      }
    }

    if (meta != null) {
      const forza = assist ? 0.3 : 1;
      const laterale = clamp((meta - P.d) * 1.6, -1.8, 1.8) * forza;
      P.linea = P.d;
      return (laterale / Math.max(P.v, 8) - P.psi) * Math.min(1, dt * 7 * forza);
    }

    return assist ? 0 : clamp((P.linea - P.d) * 0.02, -0.03, 0.03) * dt * 4;
  },

  // con gli aiuti pieni non si arriva al bordo: più è vicino, più lo scooter si raddrizza
  lontanoDalBordo(gara, psi) {
    const { P, T } = gara;
    const bordo = T.bor - 0.35;
    const v = Math.max(P.v, 1);
    return clamp(psi, -Math.max(0, (bordo + P.d) * 1.8) / v, Math.max(0, (bordo - P.d) * 1.8) / v);
  },

  // Aiuti pieni: se sta per arrivare addosso a chi ha davanti chiude il gas, e frena se arriva forte.
  // Rende gas e freno
  comandi(gara, thr, brk) {
    const { P } = gara;
    const vicino =
      gara.assist === 0 && !gara.capo && !P.done && this.davanti(gara, P, 14, CONTATTO.largo + 0.1);

    if (!vicino || vicino.passo < 0.2) {
      return [thr, brk];
    }

    // Se lo sta già passando basta uscire in tempo, altrimenti servono i metri per arrivargli dietro
    // alla sua velocità
    const { spazio, passo, lato } = vicino;
    const manca = CONTATTO.largo + 0.1 - Math.abs(lato);
    const stretto = P.passa
      ? spazio / passo < manca / 1.5 + 0.15
      : spazio < 0.3 + passo * 0.25 + passo ** 2 / 14;
    return stretto ? [Math.min(thr, 0.2), passo > 2.5 ? Math.max(brk, 0.7) : brk] : [thr, brk];
  },

  // e di fianco a un altro non gli va addosso, neanche se si gira il manubrio
  lontanoDagliAltri(gara, psi) {
    const { P } = gara;
    const v = Math.max(P.v, 1);
    let laterale = v * Math.sin(psi);

    for (const b of gara.riv) {
      const lato = b.d - P.d;

      if (
        lato * laterale > 0 &&
        this.inPista(b) &&
        Math.abs(b.s - P.s) < this.lungo(b, P) + 0.4 + Math.abs(P.v - b.v) * 0.5
      ) {
        const resta = Math.max(0, (Math.abs(lato) - CONTATTO.largo - 0.1) * 2);
        laterale = clamp(laterale, -resta, resta);
      }
    }

    return laterale === v * Math.sin(psi) ? psi : Math.asin(clamp(laterale / v, -0.3, 0.3));
  },

  // --- rivali del computer
  // Quanto sono bravi con la scia, da 0 a 1
  arte(foe, livello) {
    const i = SFIDANTI.indexOf(foe);

    if (i >= 0) {
      return 0.15 + (0.85 * i) / (SFIDANTI.length - 1);
    }

    const base = { amatore: 0.2, esperto: 0.55, pro: 0.85 }[livello] ?? 0.6;
    return clamp(base + 0.15 * clamp((foe.skill - 0.94) / 0.06, 0, 1), 0, 1);
  },

  // Quanto si accorcia con la scia il distacco previsto fra due scooter (secondi, negativo se sono più
  // veloce io). Chi è dietro di poco lo riprende quasi tutto, chi è molto più lento perde la scia e non
  // guadagna niente. Misurato simulando le gare vere: serve alle quote
  accorcia(distacco, distanza, arte) {
    const presa = 0.00125 * Math.max(0, distanza - 200);
    const manca = Math.abs(distacco);
    const tiene = presa ? clamp((3 * presa - manca) / (1.6 * presa), 0, 1) : 0;
    const bravo = distacco < 0 ? 0.4 + 0.6 * arte : 0.8;
    return Math.sign(distacco) * (manca - Math.min(manca, presa) * tiene * bravo);
  },

  // Ogni tanto il pilota guarda la strada e decide: resta sulla sua linea, si mette in scia o passa.
  // I meno bravi guardano di rado, si allineano male ed escono tardi
  decidi(gara, b) {
    const { arte } = b;
    const R = gara.rnd;
    b.guarda = gara.t + 0.12 + (1 - arte) * 0.5 * R();
    const restano = gara.dist - b.s;

    if (b.passa) {
      const { a, d } = b.passa;

      if (this.inPista(a) && a.s + this.lungo(a, b) + 0.6 > b.s && this.spazio(b, a) < 8) {
        // quello davanti si è spostato: ci si sposta anche noi, se si può
        if (Math.abs(a.d - d) < CONTATTO.largo + 0.2) {
          b.passa.d = this.varco(gara, b, a) ?? d;
        }

        b.linea = b.passa.d;
        return;
      }

      b.passa = null;
      b.linea = b.d;
    }

    const vicino = this.davanti(gara, b, 14 + 10 * arte);

    if (!vicino || restano < 0) {
      return;
    }

    const { a, spazio, passo, lato } = vicino;
    const addosso = Math.abs(lato) < CONTATTO.largo + 0.25;
    const volata = arte > 0.4 && restano < b.v * 2.4 && spazio < 5 && passo > -0.5;

    if (addosso && ((passo > 0.25 && spazio < 0.35 + passo * (0.5 + 0.45 * arte)) || volata)) {
      // esce tardi: arriva a chiudere il gas o a toccare
      if (R() < (1 - arte) * 0.3) {
        b.guarda = gara.t + 0.7;
        return;
      }

      const d = this.varco(gara, b, a);

      if (d != null) {
        b.passa = { a, d };
        b.linea = d;
      }

      return;
    }

    // molto più lento: conviene girargli intorno, non mettersi dietro
    if (passo > 6 || spazio < 0.3) {
      return;
    }

    if (!(b.storto > gara.t)) {
      b.storto = gara.t + 1.5 + R() * 1.5;
      b.errore = (R() + R() - 1) * (1 - arte) * 1.3;
      b.distratto = R() > 0.45 + 0.55 * arte;
    }

    if (!b.distratto) {
      b.linea = a.d + b.errore;
    }
  },

  // movimento di lato di un rivale, dopo che è andato avanti
  guidaRivale(gara, b, dt) {
    const bordo = gara.T.bor - 0.4;

    if (gara.t > 0 && b.s > 25 && b.v > 9 && b.s < gara.dist + 20 && !(b.guarda > gara.t)) {
      this.decidi(gara, b);
    }

    let meta = clamp(b.linea, -bordo, bordo);

    // chi è di fianco non si stringe
    for (const x of gara.bikes) {
      if (x !== b && this.inPista(x) && Math.abs(x.s - b.s) < this.lungo(x, b) + 0.6) {
        const largo = CONTATTO.largo + 0.2;
        meta =
          x.d > b.d
            ? Math.min(meta, Math.max(x.d - largo, -bordo))
            : Math.max(meta, Math.min(x.d + largo, bordo));
      }
    }

    const svelto = 0.9 + 1.1 * b.arte;
    let laterale = b.v > 3 ? clamp((meta - b.d) * 1.5, -svelto, svelto) : 0;
    laterale = this.chiusura(gara, b, laterale);
    b.vl = (b.vl || 0) + clamp(laterale - (b.vl || 0), -dt * 5, dt * 5);
    b.d = clamp(b.d + b.vl * dt, -bordo, bordo);
    b.psi = b.v > 3 ? Math.atan(b.vl / b.v) : 0;
    b.lean += (clamp((laterale - b.vl) * 0.12, -0.2, 0.2) - b.lean) * Math.min(1, dt * 6);
  },

  // qualcuno a cui si sta per arrivare addosso: il rivale chiude il gas
  gasRivale(gara, b, thr) {
    const vicino = this.davanti(gara, b, 0.7 + 0.5 * b.arte, CONTATTO.largo + 0.1);
    return vicino && vicino.passo > 0.15 ? 0 : thr;
  },

  // --- contatti
  // Dopo che tutti si sono mossi: nessuno passa attraverso un altro. Chi tocca perde velocità, e se
  // arrivava molto più forte cade; chi viene toccato si scompone appena. Online ognuno decide solo
  // per sé
  contatti(gara) {
    const { bikes } = gara;

    for (let i = 0; i < bikes.length; i++) {
      for (let j = i + 1; j < bikes.length; j++) {
        const [a, b] = [bikes[i], bikes[j]];
        const mosso = !(a.remote && b.remote);

        if (mosso && this.inPista(a) && this.inPista(b) && !a.inv && !b.inv) {
          this.tocca(gara, ...(a.s < b.s ? [a, b] : [b, a]));
        }
      }
    }
  },

  tocca(gara, dietro, davanti) {
    const lungo = this.lungo(dietro, davanti);
    const dentro = lungo - (davanti.s - dietro.s);
    const lato = dietro.d - davanti.d;
    const stretto = CONTATTO.largo - Math.abs(lato);

    if (dentro <= 0 || stretto <= 0) {
      return;
    }

    const { P } = gara;
    const mio = dietro === P || davanti === P;
    const nuovo = !(dietro.urto > gara.t);
    dietro.urto = gara.t + 0.35;

    if (mio && nuovo) {
      gara.fx.hit = 1;
    }

    // da dietro: appena entrato di punta, mentre di lato era già allineato
    if (dentro < 0.45 && dentro < stretto * 2) {
      const passo = dietro.v - davanti.v;

      if (dietro.remote) {
        this.scomponi(gara, davanti, lato, nuovo);
        return;
      }

      if (dietro === P && gara.capo) {
        davanti.s = P.s + lungo;
        davanti.v = Math.max(davanti.v, P.v);
        return;
      }

      dietro.s -= dentro;

      if (passo > 0) {
        dietro.v = Math.max(0, davanti.v - 0.3 - passo * 0.2);

        if (dietro === P && passo > CONTATTO.caduta && this.puoCadere(gara, davanti)) {
          gara.fall('Contatto!');
        }
      }

      this.scomponi(gara, davanti, lato, nuovo);
      return;
    }

    // di fianco: ci si allontana, e perde un po' di velocità chi si è buttato addosso
    const verso = Math.sign(lato) || 1;
    const spinta = b => (b === P ? P.v * Math.sin(P.psi) : b.vl || 0);
    const chiude = b => -spinta(b) * (b === dietro ? verso : -verso);
    const colpevole = chiude(dietro) >= chiude(davanti) ? dietro : davanti;
    const mobili = [dietro, davanti].filter(b => !b.remote && !(b === P && gara.capo));

    if (
      nuovo &&
      colpevole === P &&
      chiude(P) > CONTATTO.lato &&
      !gara.capo &&
      this.puoCadere(gara, dietro === P ? davanti : dietro)
    ) {
      gara.fall('Contatto!');
      return;
    }

    for (const b of mobili) {
      const fuori = b === dietro ? verso : -verso;
      b.d += (fuori * stretto) / mobili.length;

      if (chiude(b) > 0) {
        b.vl = (b.vl || 0) * -0.25;

        if (b === P) {
          P.psi *= -0.25;
          P.linea = P.d;
        }
      }

      if (nuovo && b === colpevole) {
        b.v *= 0.985;
      }
    }
  },

  // vero se il contatto può far cadere: non nei primi metri, non dopo il traguardo, e online solo se si
  // sa bene dov'è l'altro
  puoCadere(gara, altro) {
    return gara.P.s > CONTATTO.liberi && !gara.P.done && !(altro.remote && this.lenta(gara, altro));
  },

  lenta(gara, b) {
    const ultimo = b.L.at(-1);
    return (
      !b.pari || !ultimo || gara.t - ultimo.t > CONTATTO.ritardo || !(b.rtt < CONTATTO.ritardo)
    );
  },

  scomponi(gara, b, lato, nuovo) {
    if (!nuovo || b.remote || (b === gara.P && gara.capo)) {
      return;
    }

    const verso = -Math.sign(lato) || 1;

    if (b === gara.P) {
      b.psi += verso * 0.012;
      b.lean += verso * 0.08;
    } else {
      b.vl = (b.vl || 0) + verso * 0.25;
    }
  },

  // piccola icona accanto ai tempi fatti con la scia
  icona:
    ' <svg class="iscia" viewBox="0 0 16 12" role="img" aria-label="Fatto in scia">' +
    '<title>Fatto in scia</title><path d="M1 2.5h9M4 6h11M1 9.5h7" fill="none" ' +
    'stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
};
