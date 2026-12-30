/* The shelf cat (D43), ported from the "Hopbu redesign variations" option A.
   A chain of soft springs: b[0] is the head, b[1..5] the body, b[6..7] the paws;
   t[] is the tail. Each frame the body is drawn as one blob (marching squares
   over a metaball field), so it stretches when it hops and settles when it sits. */

type Point = { x: number; y: number; vx: number; vy: number };

/** Where the cat can sit, in the stage's own coordinates. */
export type Ledge = { x0: number; x1: number; y: number; tuck: boolean };

export type CatParts = {
  body: SVGPathElement;
  tail: SVGPathElement;
  gloss: SVGEllipseElement;
  head: SVGGElement;
  earL: SVGPathElement;
  earR: SVGPathElement;
  face: SVGGElement;
  pupils: SVGGElement;
  open: SVGGElement;
  sleep: SVGGElement;
  glad: SVGGElement;
};

const point = (): Point => ({ x: 0, y: 0, vx: 0, vy: 0 });

export class LiquidCat {
  ledge: Ledge | null = null;
  idle = 0;
  blink = 2;
  private r = [25, 19, 21, 19, 15, 10, 6, 4.5];
  private b: Point[] = this.r.map(point);
  private t: Point[] = [0, 1, 2, 3].map(point);
  private px = 0;
  private py = 0;
  private s = 1;
  private tilt = 0;
  private lx = 0;
  private ly = 0;
  private clock = 0;
  private happy = 0;

  constructor(
    private el: CatParts,
    private k = 1,
  ) {}

  /** True once it has been still long enough to doze; the caller can lower the frame rate. */
  get asleep() {
    return this.idle > 3 && this.happy <= 0;
  }

  point(x: number, y: number) {
    if (Math.hypot(x - this.px, y - this.py) > 1) this.idle = 0;
    this.px = x;
    this.py = y;
  }

  squish() {
    this.idle = 0;
    this.happy = 0.9;
    this.b.forEach((p, i) => {
      p.vx += (i % 2 ? 1 : -1) * (120 + i * 40);
      p.vy += i > 5 ? -520 : i ? -60 : 330;
    });
  }

  private pose(): number[][] {
    const s = this.s;
    const zz = this.idle > 3;
    const flip = (pts: number[][]) => pts.map(([x, y]) => [x * s, y]);
    if (this.ledge && this.ledge.tuck)
      return flip([[0, 0], [-19, 5], [-39, 7], [-58, 8], [-71, 10], [-54, 9], [-60, 8], [-44, 8]]);
    if (this.ledge)
      return zz
        ? flip([[0, 0], [-22, 5], [-45, 8], [-65, 10], [-80, 13], [-50, 29], [-62, 24], [-40, 26]])
        : flip([[0, 0], [-19, 10], [-39, 13], [-58, 15], [-72, 18], [-47, 36], [-58, 30], [-40, 32]]);
    return zz
      ? flip([[0, 0], [-17, 10], [-32, 13], [-8, 19], [-38, 17], [13, 18], [-20, 20], [-10, 22]])
      : flip([[0, 0], [-3, 21], [-6, 38], [-7, 53], [-5, 64], [1, 72], [-4, 78], [-2, 82]]);
  }

  private goal(): [number, number] {
    const k = this.k;
    const e = this.ledge;
    const h = this.b[0];
    if (!e) {
      if (Math.abs(h.vx) > 140) this.s = h.vx > 0 ? 1 : -1;
      return [this.px + 24 * k, this.py + 36 * k];
    }
    const mid = (e.x0 + e.x1) / 2;
    if (this.px > mid + 24 * k) this.s = 1;
    else if (this.px < mid - 24 * k) this.s = -1;
    const lead = 30 * k;
    const back = 94 * k;
    const lo = e.x0 + (this.s > 0 ? back : lead);
    const hi = e.x1 - (this.s > 0 ? lead : back);
    return [Math.min(Math.max(this.px, lo), Math.max(lo, hi)), e.y - (e.tuck ? 31 : this.idle > 3 ? 19 : 27) * k];
  }

  private pull(p: Point, x: number, y: number, k: number, c: number, dt: number) {
    p.vx += ((x - p.x) * k - p.vx * c) * dt;
    p.vy += ((y - p.y) * k - p.vy * c) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  private leash(p: Point, a: Point, max: number, give: number) {
    const dx = p.x - a.x;
    const dy = p.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d <= max) return;
    const ux = dx / d;
    const uy = dy / d;
    const out = (p.vx - a.vx) * ux + (p.vy - a.vy) * uy;
    p.x = a.x + ux * max;
    p.y = a.y + uy * max;
    if (out > 0) {
      p.vx -= ux * out * (1 - give);
      p.vy -= uy * out * (1 - give);
    }
  }

  step(dt: number) {
    const k = this.k;
    const b = this.b;
    this.clock += dt;
    this.idle += dt;
    this.happy = Math.max(0, this.happy - dt);
    this.blink -= dt;
    if (this.blink < -0.14) this.blink = 1.6 + Math.random() * 3;
    const [gx, gy] = this.goal();
    const o = this.pose();
    this.pull(b[0], gx, gy, 150, 17, dt);
    const v = Math.hypot(b[0].vx, b[0].vy);
    const cap = 2600 * k;
    if (v > cap) {
      b[0].vx *= cap / v;
      b[0].vy *= cap / v;
    }
    const stiff = [0, 210, 180, 150, 125, 105, 70, 48];
    const damp = [0, 15, 13.5, 12, 11, 10, 7.5, 6.5];
    for (let i = 1; i < b.length; i++) {
      const a = i < 6 ? b[i - 1] : b[4];
      const ao = i < 6 ? o[i - 1] : o[4];
      const m = this.ledge ? 0.35 : 0.72;
      const x = m * (a.x + (o[i][0] - ao[0]) * k) + (1 - m) * (b[0].x + o[i][0] * k);
      const y = m * (a.y + (o[i][1] - ao[1]) * k) + (1 - m) * ((this.ledge ? gy : b[0].y) + o[i][1] * k);
      this.pull(b[i], x, y, stiff[i], damp[i], dt);
      if (i < 6) this.leash(b[i], a, (this.r[i] + this.r[i - 1]) * 0.98 * k, 0.12);
      else this.leash(b[i], a, 58 * k, 0.3);
    }
    const w = Math.sin(this.clock * 2.1);
    const rest =
      this.ledge && this.ledge.tuck
        ? [[-10, 1], [-21 + w, -5], [-25 + w * 4, -18], [-17 + w * 7, -28]]
        : this.ledge
          ? [[-9, 7], [-13 + w * 2, 19], [-12 + w * 6, 32], [-5 + w * 10, 42]]
          : [[7, 8], [16, 13 + w * 2], [25 + w * 2, 9 + w * 4], [29 + w * 4, -2 + w * 5]];
    this.t.forEach((p, i) => {
      const a = i ? this.t[i - 1] : b[4];
      const r = rest[i];
      const q = i ? rest[i - 1] : [0, 0];
      this.pull(p, a.x + (r[0] - q[0]) * this.s * k, a.y + (r[1] - q[1]) * k, 190 - i * 28, 13 - i, dt);
      this.leash(p, a, 17 * k, 0.3);
    });
    this.tilt += (Math.max(-0.42, Math.min(0.42, b[0].vx * 0.00075)) - this.tilt) * Math.min(1, dt * 11);
    const lx = this.px - b[0].x;
    const ly = this.py - b[0].y;
    const l = Math.hypot(lx, ly) || 1;
    const g = Math.min(1, l / 40);
    this.lx += ((lx / l) * g - this.lx) * Math.min(1, dt * 12);
    this.ly += ((ly / l) * g - this.ly) * Math.min(1, dt * 12);
  }

  private outline() {
    const k = this.k;
    const breath = 1 + Math.sin(this.clock * 2) * (this.idle > 3 ? 0.035 : 0.012);
    type Ball = { x: number; y: number; R: number; w?: number };
    const n: Ball[] = this.b.map((p, i) => {
      const a = i ? this.b[i < 6 ? i - 1 : 4] : p;
      const d = Math.hypot(p.x - a.x, p.y - a.y) / k;
      const thin = i && i < 6 ? Math.max(0.78, 1.12 - Math.max(0, d - 14) * 0.012) : 1;
      return { x: p.x, y: p.y, R: this.r[i] * k * 2 * Math.min(1, thin) * (i ? breath : 1) };
    });
    for (let i = 1; i < 6; i++) {
      const p = n[i];
      const a = n[i - 1];
      const w = Math.min(1, Math.max(0, (Math.hypot(p.x - a.x, p.y - a.y) / k - 20) / 16));
      if (w) n.push({ x: (p.x + a.x) / 2, y: (p.y + a.y) / 2, R: ((p.R + a.R) / 2) * (0.55 + 0.35 * w), w });
    }
    const c = 5 * k;
    const x0 = Math.min(...n.map((p) => p.x - p.R));
    const y0 = Math.min(...n.map((p) => p.y - p.R));
    const W = Math.min(150, Math.ceil((Math.max(...n.map((p) => p.x + p.R)) - x0) / c) + 2);
    const H = Math.min(150, Math.ceil((Math.max(...n.map((p) => p.y + p.R)) - y0) / c) + 2);
    const f = new Float32Array(W * H);
    for (const p of n) {
      const i0 = Math.max(0, Math.floor((p.x - p.R - x0) / c));
      const i1 = Math.min(W - 1, Math.ceil((p.x + p.R - x0) / c));
      const j0 = Math.max(0, Math.floor((p.y - p.R - y0) / c));
      const j1 = Math.min(H - 1, Math.ceil((p.y + p.R - y0) / c));
      const R2 = p.R * p.R;
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const dx = x0 + i * c - p.x;
          const dy = y0 + j * c - p.y;
          const q = 1 - (dx * dx + dy * dy) / R2;
          if (q > 0) f[j * W + i] += q * q * q * (p.w || 1);
        }
    }
    const iso = 0.42;
    const next = new Map<number, number>();
    const at = (e: number): [number, number] => {
      const v = e >> 1;
      const i = v % W;
      const j = (v - i) / W;
      const a = f[v];
      const z = f[e & 1 ? v + W : v + 1];
      const u = (iso - a) / (z - a);
      return e & 1 ? [x0 + i * c, y0 + (j + u) * c] : [x0 + (i + u) * c, y0 + j * c];
    };
    const T: Record<number, string[]> = {
      1: ["T", "L"], 14: ["L", "T"], 2: ["R", "T"], 13: ["T", "R"], 4: ["B", "R"], 11: ["R", "B"], 8: ["L", "B"],
      7: ["B", "L"], 3: ["R", "L"], 12: ["L", "R"], 6: ["B", "T"], 9: ["T", "B"], 5: ["T", "L", "B", "R"], 10: ["R", "T", "L", "B"],
    };
    for (let j = 0; j < H - 1; j++)
      for (let i = 0; i < W - 1; i++) {
        const v = j * W + i;
        const t = T[(f[v] > iso ? 1 : 0) | (f[v + 1] > iso ? 2 : 0) | (f[v + W + 1] > iso ? 4 : 0) | (f[v + W] > iso ? 8 : 0)];
        if (!t) continue;
        const e: Record<string, number> = { T: v * 2, L: v * 2 + 1, B: (v + W) * 2, R: (v + 1) * 2 + 1 };
        for (let q = 0; q < t.length; q += 2) next.set(e[t[q]], e[t[q + 1]]);
      }
    let d = "";
    while (next.size) {
      const pts: [number, number][] = [];
      let e = next.keys().next().value as number;
      while (next.has(e)) {
        const z = next.get(e) as number;
        next.delete(e);
        pts.push(at(e));
        e = z;
      }
      if (pts.length < 3) continue;
      const m = (a: number[], z: number[]) => ((a[0] + z[0]) / 2).toFixed(1) + " " + ((a[1] + z[1]) / 2).toFixed(1);
      d += "M" + m(pts[pts.length - 1], pts[0]);
      pts.forEach((p, i) => {
        d += "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + m(p, pts[(i + 1) % pts.length]);
      });
      d += "Z";
    }
    return d;
  }

  draw() {
    const el = this.el;
    const k = this.k;
    const h = this.b[0];
    const a = this.b[4];
    const t = this.t;
    const zz = this.idle > 3;
    const glad = this.happy > 0;
    el.body.setAttribute("d", this.outline());
    const mid = (p: Point, q: Point) => ((p.x + q.x) / 2).toFixed(1) + " " + ((p.y + q.y) / 2).toFixed(1);
    const P = (p: Point) => p.x.toFixed(1) + " " + p.y.toFixed(1);
    el.tail.setAttribute(
      "d",
      "M" + P(a) + "Q" + P(t[0]) + " " + mid(t[0], t[1]) + "Q" + P(t[1]) + " " + mid(t[1], t[2]) + "Q" + P(t[2]) + " " + P(t[3]),
    );
    el.tail.setAttribute("stroke-width", String(9 * k));
    el.gloss.setAttribute(
      "transform",
      "translate(" +
        ((this.b[2].x + this.b[1].x) / 2).toFixed(1) +
        " " +
        ((this.b[2].y + this.b[1].y) / 2 - 10 * k).toFixed(1) +
        ") scale(" +
        k +
        ")",
    );
    const deg = this.tilt * 57.3;
    el.head.setAttribute("transform", "translate(" + P(h) + ") rotate(" + deg.toFixed(1) + ") scale(" + k + ")");
    const flap = Math.max(-16, Math.min(16, h.vy * 0.022));
    el.earL.setAttribute("transform", "rotate(" + (-flap - deg * 0.3).toFixed(1) + " -14 -16)");
    el.earR.setAttribute("transform", "rotate(" + (flap - deg * 0.3).toFixed(1) + " 14 -16)");
    el.face.setAttribute("transform", "translate(" + (this.lx * 4.5).toFixed(1) + " " + (this.ly * 3.5).toFixed(1) + ")");
    el.pupils.setAttribute("transform", "translate(" + (this.lx * 1.9).toFixed(1) + " " + (this.ly * 1.9).toFixed(1) + ")");
    const wide = Math.min(1.16, 1 + Math.hypot(h.vx, h.vy) * 0.00016);
    const shut = this.blink < 0 && !zz && !glad;
    el.open.setAttribute("transform", "translate(0 1) scale(" + wide.toFixed(2) + " " + (shut ? 0.1 : wide).toFixed(2) + ")");
    el.open.style.display = zz || glad ? "none" : "";
    el.sleep.style.display = zz && !glad ? "" : "none";
    el.glad.style.display = glad ? "" : "none";
  }

  /** Runs the springs until they rest, so the first frame already shows the cat sitting. */
  settle() {
    for (let i = 0; i < 700; i++) this.step(1 / 120);
    this.idle = Math.min(this.idle, 1);
  }
}
