"use client";
import { useEffect, useRef } from "react";
type Paint = (t: number, dt: number) => void;
/** One art pixel in CSS pixels. */
const CELL = 3;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Packs #rrggbb for a little-endian pixel buffer. */
const rgb = (s: string) => {
  const n = parseInt(s.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
const ramp = (s: string) => s.split(" ").map(rgb);
const hash = (x: number, y: number) => {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967296;
};
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y);
  const u = x - i, v = y - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (
    (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) +
    (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b
  );
};

const FIRE = ramp("#1a1530 #5a1420 #a8201c #e0451f #ff8a2a #ffd257 #fff3c4");
const DARK = ramp("#07040f #1a0b33 #3c1670 #6f2bb8 #b266f0 #f0ccff");
const LIGHT = ramp("#2a2036 #6b4a24 #b98222 #ffd257 #fff0b0 #ffffff");
const STORM = ramp("#0e1330 #16245a #2d5fd0 #7fc8ff #ffffff");
const pick = (list: number[], v: number) =>
  list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))];

/** Fire, lightning, darkness, and light take turns; each one dissolves into the next. */
function skills(g: CanvasRenderingContext2D, W: number, H: number, B: number): Paint {
  const image = g.createImageData(W, H);
  const out = new Uint32Array(image.data.buffer);
  const TURN = 3.4, MELT = 0.7;
  const cells: number[] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (x < B || y < B || x >= W - B || y >= H - B) cells.push(y * W + x);
  const loop = 2 * (W + H - 2 * B);
  /** A point on the middle line of the frame, clockwise from the top left. */
  const along = (s: number): [number, number, boolean] => {
    const h = B / 2, w = W - B, d = H - B;
    s = ((s % loop) + loop) % loop;
    if (s < w) return [h + s, h, true];
    if ((s -= w) < d) return [W - h, h + s, false];
    if ((s -= d) < w) return [W - h - s, H - h, true];
    return [h, H - h - (s - w), false];
  };
  const bolt = new Uint8Array(W * H);
  const strike = (t: number) => {
    bolt.fill(0);
    const beat = Math.floor(t * 14);
    const dot = (x: number, y: number, v: number) => {
      x = Math.round(x);
      y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (bolt[i] < v) bolt[i] = v;
    };
    for (let k = 0; k < 4; k++) {
      const head = t * loop * 0.32 + (k * loop) / 4;
      let last: [number, number] | null = null;
      for (let q = 0; q < 16; q++) {
        const [x, y, flat] = along(head - q * 5);
        const off = (hash(q + k * 50, beat) - 0.5) * (B - 3);
        const to: [number, number] = flat ? [x, y + off] : [x + off, y];
        if (last) {
          const n = Math.max(Math.abs(to[0] - last[0]), Math.abs(to[1] - last[1]), 1);
          // Around a corner the next point can sit far away, so that gap stays open.
          if (n < 14)
            for (let i = 0; i <= n; i++) {
              const px = last[0] + ((to[0] - last[0]) * i) / n;
              const py = last[1] + ((to[1] - last[1]) * i) / n;
              dot(px, py, 4);
              for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(px + a, py + b, q < 9 ? 3 : 2);
            }
        }
        last = to;
      }
    }
  };
  const field = [
    // Fire climbs from the lower edge of every side.
    (x: number, y: number, t: number) => {
      const side = x < B ? (B - x) / B : x >= W - B ? (x - W + B + 1) / B : 0;
      const base = y >= H - B ? (H - y) / B : y < B ? (B - y) / B : 1 - side;
      const v = 1.12 - base * 0.95 + (noise(x * 0.21, y * 0.17 + t * 5) - 0.5) * 1.25;
      return pick(FIRE, v * 0.82);
    },
    (x: number, y: number) => {
      const v = bolt[y * W + x];
      return STORM[v || (noise(x * 0.12, y * 0.12) > 0.55 ? 1 : 0)];
    },
    // Darkness curls inwards in two layers that move against each other.
    (x: number, y: number, t: number) => {
      const a = noise(x * 0.09 + t * 0.9, y * 0.13 - t * 0.6);
      const b = noise(x * 0.2 - t * 1.5, y * 0.2 + t * 1.1);
      return pick(DARK, Math.pow(Math.abs(a - b) * 1.5, 0.8));
    },
    // Slanted beams sweep past while small stars twinkle.
    (x: number, y: number, t: number) => {
      const beam = Math.abs((((x + y * 0.7 - t * 34) % 46) + 46) % 46 - 23) / 23;
      const gx = Math.floor(x / 9), gy = Math.floor(y / 9);
      const cx = Math.abs(x - gx * 9 - 4), cy = Math.abs(y - gy * 9 - 4);
      const shine = Math.sin(t * 4 + hash(gx, gy) * 40);
      if (hash(gy, gx) > 0.55 && shine > 0.2 && Math.min(cx, cy) === 0 && cx + cy <= shine * 3.4) return LIGHT[5];
      return pick(LIGHT, 0.08 + beam * beam * 0.72 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.16);
    },
  ];
  return (t) => {
    const turn = Math.floor(t / TURN), rest = t - turn * TURN;
    const now = turn % 4, next = (turn + 1) % 4;
    const melt = Math.max(0, (rest - TURN + MELT) / MELT);
    if (now === 1 || (melt && next === 1)) strike(t);
    for (const i of cells) {
      const x = i % W, y = (i / W) | 0;
      out[i] = field[BAYER[(y & 3) * 4 + (x & 3)] < melt ? next : now](x, y, t);
    }
    g.putImageData(image, 0, 0);
  };
}

const FLAT = [
  "......ooo",
  "....oollo",
  "..oollLlo",
  ".ollaLblo",
  ".olLclbo.",
  "olLllao..",
  "oLlloo...",
  "Looo.....",
];
const CURL = [
  "...ooo...",
  "..olLlo..",
  ".olo.olo.",
  ".oLo..oo.",
  ".olLoo...",
  "..olLlo..",
  "...oollo.",
  ".....ooL.",
];
/** Healthy, spotted, curled, yellowing, and white-coated leaves. a, b, c are the marks. */
const LEAVES: [string[], Record<string, string>][] = [
  [FLAT, { o: "#2f7a35", l: "#5fb548", L: "#c4ec86" }],
  [FLAT, { o: "#2f7a35", l: "#5fb548", L: "#c4ec86" }],
  [FLAT, { o: "#4d7a2c", l: "#8fb548", L: "#c9d76a", a: "#5a2a14", b: "#7a3a1a", c: "#5a2a14" }],
  [CURL, { o: "#2f7a35", l: "#6fbe4a", L: "#c4ec86" }],
  [FLAT, { o: "#b98a18", l: "#ffd83d", L: "#8cbf3f" }],
  [FLAT, { o: "#4b8f55", l: "#8fcf86", L: "#e9f7dc", a: "#ffffff", b: "#ffffff", c: "#ffffff" }],
];
/** Leaves fall behind the card and gather along its lower edge. */
function leaves(g: CanvasRenderingContext2D, W: number, H: number, B: number): Paint {
  const make = () => {
    const edge = Math.random() < 0.45;
    return {
      kind: Math.floor(Math.random() * LEAVES.length),
      x: edge ? (Math.random() < 0.5 ? 0 : W - B) + Math.random() * (B - 8) : Math.random() * (W - 8),
      y: -10 - Math.random() * H,
      speed: 13 + Math.random() * 13,
      phase: Math.random() * 6,
      sway: edge ? 1.5 : 5,
    };
  };
  const list = Array.from({ length: Math.round((W + H) / 13) }, () => {
    const l = make();
    return { ...l, y: l.y + H };
  });
  const pile = Array.from({ length: Math.ceil(W / 9) }, (_, i) => ({
    kind: Math.floor(Math.random() * LEAVES.length),
    x: i * 9 + Math.random() * 4 - 2,
    y: H - 5 + Math.random() * 2,
    flip: Math.floor(Math.random() * 4),
  }));
  const stamp = (kind: number, x: number, y: number, flip: number) => {
    const [art, colors] = LEAVES[kind];
    x = Math.round(x);
    y = Math.round(y);
    art.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        g.fillStyle = colors[c] ?? colors.l;
        g.fillRect(x + (flip & 1 ? 8 - i : i), y + (flip & 2 ? 7 - j : j), 1, 1);
      }
    });
  };
  return (t, dt) => {
    g.fillStyle = "#143524";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#1b4630";
    for (let x = -H; x < W; x += 34) {
      g.beginPath();
      g.moveTo(x + H * 0.5, 0);
      g.lineTo(x + H * 0.5 + 12, 0);
      g.lineTo(x + 12, H);
      g.lineTo(x, H);
      g.fill();
    }
    list.forEach((l, i) => {
      l.y += l.speed * dt;
      if (l.y > H) list[i] = l = { ...make(), y: -9 };
      const swing = Math.sin(t * 1.7 + l.phase);
      stamp(l.kind, l.x + swing * l.sway, l.y, (swing > 0 ? 1 : 0) + (Math.cos(t * 1.1 + l.phase) > 0.4 ? 2 : 0));
    });
    for (const p of pile) stamp(p.kind, p.x, p.y, p.flip);
  };
}

/** Fills the wide border of the element it sits in. Runs only on screen, and holds still for reduced motion. */
export function Aura({ kind }: { kind: "skills" | "leaves" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let paint: Paint | undefined;
    let frame = 0, last = 0, t = 0, seen = false;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Twenty drawings a second suit the pixel look and stay light.
      if (now - last < 48) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      paint?.((t += dt), dt);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (seen && !still) frame = requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth / CELL), h = Math.round(el.clientHeight / CELL);
      if (!w || !h) return;
      el.width = w;
      el.height = h;
      const band = Math.ceil(parseFloat(getComputedStyle(el.parentElement!).paddingLeft) / CELL) + 1;
      paint = (kind === "skills" ? skills : leaves)(g, w, h, band);
      paint(t || 1, 0);
    });
    const near = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      run();
    });
    size.observe(el);
    near.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      near.disconnect();
    };
  }, [kind]);
  return <canvas ref={canvas} className="aura" aria-hidden="true" />;
}
