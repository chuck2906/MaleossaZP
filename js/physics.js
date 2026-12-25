// Lo scooter in gara. La dinamica è in js/drag.js.
class Bike {
  constructor(info, sc) {
    Object.assign(this, {
      info,
      sc,
      x: 0,
      z: 0,
      h: 0,
      v: 0,
      lean: 0,
      lv: 0,
      s: 0,
      d: 0,
      i: 0,
      lap: 0,
      best: 0,
      last: 0,
      t0: 0,
      total: 0,
      done: false,
      down: 0,
      inv: 0,
      rpm: 1900,
      thr: 0,
      brk: 0,
      tuck: 0,
      pitch: 0,
      slip: 0,
      st: 0,
      half: false,
      temp: 55,
      draft: 0,
      kerb: 0,
      grass: 0,
      shake: 0,
    });
  }

  sync(dt) {
    const c = this.sc;
    const r = c.root;
    r.position.set(this.x, 0, this.z);

    if (this.down > 0) {
      const k = Math.min(1, (this.downT - this.down) * 3.2);
      r.rotation.set(0, -this.h - (this.spinY || 0) * Math.min(1, this.downT - this.down), 0);
      c.body.rotation.set(this.downS * 1.42 * k, 0, 0, 'YZX');
      c.body.position.set(-c.wb / 2, 0.12 * k, 0);

      if (c.rider) {
        const t = this.downT - this.down;
        c.rider.position.set(
          -Math.min(2.4, t * 2.6),
          -0.55 * k + Math.max(0, Math.sin(t * 7)) * 0.25 * Math.max(0, 1 - t),
          this.downS * -0.5 * k,
        );
        c.rider.rotation.set(-this.downS * 0.3 * k, 0, t < 1 ? -t * 5 : -5 + 0);
      }

      return;
    }

    if (c.rider) {
      c.rider.position.set(0, 0, 0);
      c.rider.rotation.set(0, 0, 0);
    }

    r.rotation.set(0, -this.h - this.slip, 0);
    c.body.rotation.order = 'YZX';
    c.body.rotation.set(
      this.lean,
      0,
      this.pitch + (this.mus || 0) + this.shake * (Math.random() - 0.5) * 0.02,
    );
    c.body.position.set(
      -c.wb / 2,
      Math.max(0, -this.pitch - (this.mus || 0)) * c.wb * 0.95 + this.shake * Math.random() * 0.015,
      0,
    );
    c.spin(this.v * dt);
    c.pose(this.tuck, this.lean, this.st, this.peso || 0);
  }

  crash(side) {
    if (this.down > 0 || this.inv > 0) {
      return false;
    }

    this.down = this.downT = 2.6;
    this.downS = side || Math.sign(this.lean) || 1;
    this.spinY = this.downS * 2.2;
    this.crashes = (this.crashes || 0) + 1;
    return true;
  }
}
