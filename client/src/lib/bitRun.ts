/**
 * Bit Run: Bit jumps over software bugs. A small pixel game on one canvas,
 * with no React in it. Every game pixel is a whole number of screen pixels, so
 * the art stays crisp. It only runs while someone is playing.
 */
type Px = readonly [x: number, y: number, w: number, h: number];
type Phase = "ready" | "running" | "over";

interface Thing {
  kind: "bug" | "pair" | "flyer" | "spark";
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RunnerEvents {
  onScore: (score: number) => void;
  onOver: (score: number) => void;
  onJump: () => void;
  onSpark: () => void;
}

const BIT = { w: 16, h: 14, x: 18 };
const GRAVITY = 0.34;
const JUMP = -4.3;
const STEP = 1000 / 60;

const BIT_BODY: readonly Px[] = [
  [3, 3, 10, 1],
  [2, 4, 12, 7],
  [3, 11, 10, 1],
  [1, 7, 1, 2],
  [14, 7, 1, 2],
];
const BUG: readonly Px[] = [
  [2, 2, 6, 4],
  [3, 1, 4, 1],
  [0, 3, 1, 1],
  [9, 3, 1, 1],
  [1, 4, 1, 1],
  [8, 4, 1, 1],
];

export class BitRunner {
  private ctx: CanvasRenderingContext2D;
  private w = 160;
  private h = 72;
  private phase: Phase = "ready";
  private frame = 0;
  private last = 0;
  private owed = 0;
  private ticks = 0;
  private y = 0;
  private vy = 0;
  private speed = 0;
  private far = 0;
  private score = 0;
  private bonus = 0;
  private gap = 0;
  private things: Thing[] = [];
  private colors: Record<string, string> = {};

  constructor(
    private canvas: HTMLCanvasElement,
    private events: RunnerEvents,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  private get ground() {
    return this.h - 12;
  }

  /** Fits the canvas to its box and repaints; also call it when the theme changes. */
  resize() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.round((box.width < 420 ? 2.5 : 3) * dpr));
    this.w = Math.ceil((this.canvas.clientWidth * dpr) / scale);
    this.h = Math.ceil((this.canvas.clientHeight * dpr) / scale);
    this.canvas.width = this.w * scale;
    this.canvas.height = this.h * scale;
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const css = getComputedStyle(document.documentElement);
    for (const name of ["page", "arch-1-out", "arch-2-out", "arch-4-out", "arch-6-in", "text"])
      this.colors[name] = css.getPropertyValue(`--${name}`).trim();
    this.colors.leg = css.colorScheme === "dark" ? "#a29393" : "#332627";
    if (this.phase !== "running") this.y = this.ground - BIT.h;
    this.draw();
  }

  start() {
    this.phase = "running";
    this.y = this.ground - BIT.h;
    this.vy = 0;
    this.speed = 1.75;
    this.score = 0;
    this.bonus = 0;
    this.ticks = 0;
    this.gap = 60;
    this.things = [];
    this.resume();
  }

  /** Jumps, or starts a new run when none is going. */
  press() {
    if (this.phase !== "running") return this.start();
    if (this.y >= this.ground - BIT.h) {
      this.vy = JUMP;
      this.events.onJump();
    }
  }

  /** Letting go early makes a lower jump. */
  release() {
    if (this.phase === "running" && this.vy < -1.9) this.vy = -1.9;
  }

  pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  resume() {
    if (this.frame || this.phase !== "running") return;
    this.last = performance.now();
    this.owed = 0;
    this.frame = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    // A fixed step, so the game runs at one speed on every screen.
    this.owed = Math.min(this.owed + now - this.last, 100);
    this.last = now;
    while (this.owed >= STEP && this.phase === "running") {
      this.step();
      this.owed -= STEP;
    }
    this.draw();
    this.frame = this.phase === "running" ? requestAnimationFrame(this.loop) : 0;
  };

  private step() {
    this.ticks++;
    this.speed = Math.min(3.3, this.speed + 0.0007);
    this.far += this.speed;
    this.vy += GRAVITY;
    this.y = Math.min(this.ground - BIT.h, this.y + this.vy);
    for (const thing of this.things) thing.x -= this.speed + (thing.kind === "flyer" ? 0.35 : 0);
    this.things = this.things.filter(t => t.x > -24);
    this.gap -= this.speed;
    if (this.gap <= 0) this.spawn();

    const score = Math.floor(this.ticks / 10) + this.bonus;
    if (score !== this.score) {
      this.score = score;
      this.events.onScore(score);
    }

    for (const thing of this.things) {
      // Two forgiving pixels on every side.
      const hit =
        thing.x + 2 < BIT.x + BIT.w - 2 &&
        thing.x + thing.w - 2 > BIT.x + 2 &&
        thing.y + 2 < this.y + BIT.h &&
        thing.y + thing.h - 2 > this.y + 3;
      if (!hit) continue;
      if (thing.kind === "spark") {
        this.things = this.things.filter(t => t !== thing);
        this.bonus += 10;
        this.events.onSpark();
      } else {
        this.phase = "over";
        this.events.onOver(this.score);
      }
      return;
    }
  }

  private spawn() {
    const roll = Math.random();
    const x = this.w + 6;
    if (this.score > 45 && roll < 0.22)
      this.things.push({ kind: "flyer", x, y: this.ground - 27, w: 10, h: 7 });
    else if (this.score > 20 && roll < 0.5)
      this.things.push({ kind: "pair", x, y: this.ground - 7, w: 20, h: 7 });
    else this.things.push({ kind: "bug", x, y: this.ground - 7, w: 10, h: 7 });
    const jump = this.speed * 26;
    this.gap = jump + 38 + Math.random() * 70;
    if (Math.random() < 0.4)
      this.things.push({ kind: "spark", x: x + this.gap / 2, y: this.ground - 30, w: 6, h: 6 });
  }

  private rects(cells: readonly Px[], x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    for (const [cx, cy, w, h] of cells) this.ctx.fillRect(x + cx, y + cy, w, h);
  }

  private arch(cx: number, r: number, color: string) {
    const { ctx } = this;
    ctx.fillStyle = color;
    // Rows of a half circle on two straight legs, so the edge is made of pixels.
    const spring = this.ground - Math.round(r * 0.35);
    for (let i = 0; i < r; i++) {
      const half = Math.round(Math.sqrt(r * r - (r - i) * (r - i)));
      ctx.fillRect(cx - half, spring - r + i, half * 2, 1);
    }
    ctx.fillRect(cx - r, spring, r * 2, this.ground - spring);
  }

  private draw() {
    const { ctx, w, h, colors } = this;
    ctx.fillStyle = colors.page!;
    ctx.fillRect(0, 0, w, h);
    // The wallpaper's arches as hills, in two depths.
    for (const [every, r, rate, outer, inner] of [
      [104, 38, 0.16, "arch-1-out", "arch-2-out"],
      [76, 21, 0.34, "arch-2-out", "arch-4-out"],
    ] as const) {
      const shift = Math.floor((this.far * rate) % every);
      for (let x = -shift; x < w + every; x += every) {
        this.arch(x + 20, r, colors[outer]!);
        this.arch(x + 20, Math.round(r * 0.62), colors[inner]!);
      }
    }
    ctx.fillStyle = colors["arch-6-in"]!;
    ctx.fillRect(0, this.ground, w, h);
    ctx.fillStyle = "rgb(255 255 255 / 0.3)";
    ctx.fillRect(0, this.ground, w, 1);
    for (let x = -Math.floor(this.far % 26); x < w; x += 26) {
      ctx.fillRect(x, this.ground + 4, 7, 1);
      ctx.fillRect(x + 15, this.ground + 8, 4, 1);
    }
    for (const thing of this.things) this.drawThing(thing);
    this.drawBit();
  }

  private drawThing(thing: Thing) {
    const x = Math.round(thing.x);
    const y = Math.round(thing.y);
    const beat = this.ticks % 16 < 8;
    if (thing.kind === "spark") {
      this.rects([[2, 0, 2, 6], [0, 2, 6, 2], [1, 1, 4, 4]], x, y, "#a7626a");
      this.rects([[2, 2, 2, 2]], x, y, "#faf1f5");
      return;
    }
    for (const dx of thing.kind === "pair" ? [0, 10] : [0]) {
      this.rects(BUG, x + dx, y, "#c62f45");
      this.rects([[3, 3, 1, 1], [6, 3, 1, 1]], x + dx, y, "#ffffff");
      if (thing.kind === "flyer")
        this.rects(beat ? [[2, -2, 2, 3], [6, -2, 2, 3]] : [[0, 0, 3, 1], [7, 0, 3, 1]], x + dx, y, this.colors.text!);
      else this.rects(beat ? [[2, 6, 1, 1], [5, 6, 1, 1]] : [[4, 6, 1, 1], [7, 6, 1, 1]], x + dx, y, this.colors.text!);
    }
  }

  private drawBit() {
    const x = BIT.x;
    const y = Math.round(this.y);
    const air = this.y < this.ground - BIT.h;
    const over = this.phase === "over";
    const beat = this.phase === "running" && !air && this.ticks % 12 < 6;
    const leg = this.colors.leg!;
    this.rects(beat ? [[4, 12, 2, 1], [10, 12, 2, 2]] : [[4, 12, 2, 2], [10, 12, 2, air ? 1 : 2]], x, y, leg);
    this.rects([[7, 2, 2, 1]], x, y, leg);
    this.rects([[7, 0, 2, 2]], x, y, over ? "#c62f45" : "#c09092");
    this.rects(BIT_BODY, x, y, "#b35b67");
    this.rects([[3, 4, 3, 1], [2, 5, 1, 2]], x, y, "#dbb6b7");
    this.rects([[13, 5, 1, 6], [3, 11, 10, 1]], x, y, "#872539");
    this.rects([[4, 5, 8, 4]], x, y, "#1e1112");
    this.rects(over ? [[5, 7, 2, 1], [9, 7, 2, 1]] : [[6, 6, 2, 2], [10, 6, 2, 2]], x, y, "#f7eef1");
  }
}
