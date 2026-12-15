// Bun's hop, as in the iOS game (Home/TapMotion.swift): every tap lifts him one point, up to the
// 100-point peak; the last few taps before it are the rush (double zen). At the peak he gets tired:
// hangs 0.3 s, flops down in 0.5 s and rests 10 s (taps then give 1). If tapping stops before the
// peak he floats back down 0.6 s after the last tap. A pure function of time: `t` in seconds.

export const PEAK = 100, RUSH = 5, HANG = 0.3, FLOP = 0.5, REST = 10, WAIT = 0.6;

const easeInOut = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const easeIn = (u) => u * u * u;

export class TapMotion {
  constructor() {
    this.n = 0;            // taps in this climb
    this.from = 0;         // where he was when the last tap came
    this.lastTap = -1e9;
    this.tiredAt = null;   // when he reached the peak
    this.landedAt = -1e9;  // for the landing squash
    this.bigLanding = false;
  }

  /** He's resting after the peak (eyes closed, sweat drop). */
  tired(t) { return this.tiredAt != null && t < this.tiredAt + HANG + FLOP + REST; }

  /** 0…1 how much of the rest is left, for the shrinking sweat drop. */
  restLeft(t) {
    if (!this.tired(t)) return 0;
    const into = t - this.tiredAt - HANG - FLOP;
    return into < 0 ? 1 : 1 - into / REST;
  }

  /** A tap at `t`. Returns { tired, rush, peak }. */
  tap(t) {
    if (this.tired(t)) return { tired: true, rush: false, peak: false };
    if (this.tiredAt != null) this.tiredAt = null;
    const now = this.lift(t);
    // A tap while floating down catches him where he is.
    if (t - this.lastTap > WAIT) this.n = Math.round(now);
    this.from = now;
    this.n = Math.min(PEAK, this.n + 1);
    this.lastTap = t;
    const peak = this.n >= PEAK;
    if (peak) this.tiredAt = t;
    return { tired: false, rush: this.n > PEAK - RUSH, peak };
  }

  /** How high above his resting height he is, in design points. */
  lift(t) {
    if (this.tiredAt != null) {
      const dt = t - this.tiredAt;
      if (dt < HANG) return PEAK;
      if (dt < HANG + FLOP) return PEAK * (1 - easeIn((dt - HANG) / FLOP));
      if (this.landedAt < this.tiredAt) { this.landedAt = this.tiredAt + HANG + FLOP; this.bigLanding = true; this.n = 0; }
      return 0;
    }
    const since = t - this.lastTap;
    if (since < WAIT) {
      // Up to the new height quickly.
      const u = Math.min(1, since / 0.12);
      return this.from + (this.n - this.from) * (1 - (1 - u) ** 3);
    }
    if (this.n <= 0) return 0;
    const dur = 0.8 + 0.8 * (this.n / PEAK);
    const u = (since - WAIT) / dur;
    if (u >= 1) {
      if (this.landedAt < this.lastTap) { this.landedAt = this.lastTap + WAIT + dur; this.bigLanding = false; }
      return 0;
    }
    return this.n * (1 - easeInOut(u));
  }

  /** Vertical squash at `t` (1 = none): a soft one on landing, a big funny one after the flop. */
  squash(t) {
    const dt = t - this.landedAt;
    if (dt < 0 || dt > 0.35) return 1;
    const depth = this.bigLanding ? 0.08 : 0.03;
    return 1 - depth * Math.sin(Math.PI * dt / 0.35);
  }

  /** Whether anything is still moving (so the animation loop can stop). */
  moving(t) {
    return this.tired(t) || t - this.lastTap < WAIT + 1.7 || t - this.landedAt < 0.4;
  }
}
