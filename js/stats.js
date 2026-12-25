// Statistiche anonime con GoatCounter: visite e gare avviate. Attive solo sul sito GitHub Pages.
const Stats = {
  on: /\.github\.io$/.test(location.hostname),
  q: [],

  init() {
    if (!this.on) {
      return;
    }

    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = 'https://chuck2906.goatcounter.com/count';
    s.src = 'https://gc.zgo.at/count.js';
    s.onload = () => {
      this.ok = true;

      for (const e of this.q.splice(0)) {
        this.send(e);
      }
    };
    s.onerror = () => {
      this.on = false;
      this.q = [];
    };
    document.head.append(s);
  },

  send(e) {
    try {
      window.goatcounter?.count?.(e);
    } catch (x) {}
  },

  gara(o) {
    if (!this.on) {
      return;
    }

    const m = o.net ? 'drag-online' : 'drag';

    const e = {
      path: 'gara/' + m + '/' + o.track,
      title: 'Gara: ' + m + ', ' + o.track,
      event: true,
    };

    if (this.ok) {
      this.send(e);
    } else {
      this.q.push(e);
    }
  },
};

Stats.init();
