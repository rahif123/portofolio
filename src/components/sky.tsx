"use client";
import { useEffect, useRef } from "react";
type RGB = [number, number, number];
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
const css = (c: RGB) => "rgb(" + c.join() + ")";
const clamp = (v: number) => Math.max(0, Math.min(1, v));
type Stop = [number, RGB, RGB];
const stop = (at: number, top: string, bottom: string): Stop => [at, rgb(top), rgb(bottom)];
// Sky color from the top of the page to the bottom: [scroll position, top color, horizon color]
const DAY = [
  stop(0, "#a9dccf", "#fbe89a"),
  stop(0.3, "#b9e4ef", "#e9f6ec"),
  stop(0.62, "#cfe6dc", "#fbf0c6"),
  stop(0.85, "#f6d9a4", "#fbe3ae"),
  stop(1, "#f3b98c", "#fde0a0"),
];
const NIGHT = [
  stop(0, "#10261f", "#235044"),
  stop(0.25, "#0c1830", "#173247"),
  stop(0.6, "#090a20", "#1d1740"),
  stop(1, "#04050d", "#100d24"),
];
function skyAt(stops: Stop[], p: number): [RGB, RGB] {
  const i = Math.max(1, stops.findIndex((s) => s[0] >= p));
  const [a, b] = [stops[i - 1], stops[i]];
  const t = clamp((p - a[0]) / (b[0] - a[0]));
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const STARS = Array.from({ length: 170 }, (_, i) => ({
  x: rand(i),
  y: rand(i + 500),
  depth: 0.25 + rand(i + 900) * 0.6,
  from: rand(i + 1300),
}));
const CLOUDS = [
  [0.1, 0.12, 24], [0.55, 0.22, 26], [0.86, 0.08, 30], [0.34, 0.46, 20],
  [0.7, 0.62, 28], [0.04, 0.78, 26], [0.48, 0.92, 22],
];

/** Fixed pixel-art sky. By day the sun crosses it; by night the page climbs into space. */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, px = 4, frame = 0;
    const isDark = () => (root.dataset.theme === "dark" ? 1 : 0);
    const scrolled = () =>
      calm.matches ? 0 : clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight));
    let dark: number = isDark(), p = scrolled();

    const rect = (x: number, y: number, w: number, h: number) =>
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    const disc = (cx: number, cy: number, r: number, color: string) => {
      g.fillStyle = color;
      const x = Math.round(cx), y = Math.round(cy);
      for (let i = -Math.floor(r); i <= r; i++) {
        const w = Math.round(Math.sqrt(r * r - i * i));
        g.fillRect(x - w, y + i, 2 * w + 1, 1);
      }
    };
    /** Paints on top of a disc without leaving its outline. */
    const inside = (cx: number, cy: number, r: number, paint: () => void) => {
      g.save();
      g.beginPath();
      const x = Math.round(cx), y = Math.round(cy);
      for (let i = -Math.floor(r); i <= r; i++) {
        const w = Math.round(Math.sqrt(r * r - i * i));
        g.rect(x - w, y + i, 2 * w + 1, 1);
      }
      g.clip();
      paint();
      g.restore();
    };
    const gradient = (top: RGB, bottom: RGB) => {
      const image = g.createImageData(W, H);
      const out = new Uint32Array(image.data.buffer);
      const steps = 7;
      const band = Array.from({ length: steps + 1 }, (_, i) => {
        const c = mix(top, bottom, i / steps);
        return (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
      });
      for (let y = 0; y < H; y++) {
        const t = (y / H) * steps;
        const i = Math.floor(t);
        const f = clamp((t - i - 0.3) / 0.4);
        for (let x = 0; x < W; x++)
          out[y * W + x] = band[f > BAYER[(y % 4) * 4 + (x % 4)] ? i + 1 : i];
      }
      g.putImageData(image, 0, 0);
    };

    const paint = () => {
      const a = skyAt(DAY, p), b = skyAt(NIGHT, p);
      const top = mix(a[0], b[0], dark), bottom = mix(a[1], b[1], dark);
      gradient(top, bottom);
      const wide = W > 200;
      const ground = H - 72 / px;

      // Stars: a few over the river, many in space, a handful at the end of the day
      const amount = Math.max(dark * (0.3 + 0.7 * clamp(p * 1.6)), (1 - dark) * clamp((p - 0.93) / 0.07) * 0.12);
      g.fillStyle = "#e6eef5";
      STARS.slice(0, wide ? 170 : 70).forEach((s, i) => {
        if (s.from > amount) return;
        g.globalAlpha = i % 23 ? 0.32 : 0.65;
        const y = ((s.y + p * s.depth) % 1) * H;
        rect(s.x * W, y, 1, 1);
        if (i % 23 === 0) {
          rect(s.x * W - 1, y, 3, 1);
          rect(s.x * W, y - 1, 1, 3);
        }
      });
      g.globalAlpha = 1;

      if (dark < 1) {
        // The sun rises behind the forest and sets behind the last one
        const x0 = W / 2 - (wide ? 50 : 34), x1 = Math.min(W / 2 + 110, W * 0.8);
        const y0 = H * 0.63, y1 = ground - 78;
        const arc = 4 * p * (1 - p);
        const y = y0 + (y1 - y0) * p - arc * (Math.min(y0, y1) - H * 0.14) + dark * H;
        const r = 20 - 5 * arc;
        const x = x0 + (x1 - x0) * p;
        disc(x, y, r + 4, css(mix(mix(top, bottom, clamp(y / H)), rgb("#fff3c0"), 0.5)));
        disc(x, y, r, css(mix(rgb("#fff6cf"), rgb("#ffcf7a"), clamp((p - 0.7) / 0.3))));
        g.globalAlpha = 1 - dark;
        CLOUDS.forEach(([cx, cy, w], i) => {
          const speed = 0.5 + 0.35 * (i % 3);
          const y = ((((cy - p * speed * 1.6) % 1) + 1) % 1) * (H + 20) - 8;
          const x = cx * W + p * 24 * (i % 2 ? 1 : -1) - w / 2;
          const c = mix(rgb("#f6fcee"), rgb("#fbe6c4"), clamp((p - 0.6) / 0.4));
          g.fillStyle = css(c);
          rect(x, y, w, 4);
          rect(x + 4, y - 3, w - 10, 3);
          rect(x + 8, y - 5, w - 18, 2);
          g.fillStyle = css(mix(c, bottom, 0.5));
          rect(x + 2, y + 4, w - 6, 1);
        });
        g.globalAlpha = 1;
      }

      if (dark > 0) {
        const drop = (1 - dark) * H;
        // Planets drift past on the way up. Dark tones keep the text above them readable.
        const saturn = (p - 0.3) * 3 * H - 10 + drop;
        const sx = W * (wide ? 0.46 : 0.85);
        disc(sx, saturn, 13, "#4a3925");
        inside(sx, saturn, 13, () => {
          g.fillStyle = "#574329";
          rect(sx - 14, saturn - 7, 28, 3);
          rect(sx - 14, saturn + 1, 28, 2);
          g.fillStyle = "#3f3123";
          rect(sx + 6, saturn - 14, 9, 28);
        });
        g.fillStyle = "#6a5940";
        for (let i = -23; i <= 23; i++)
          rect(sx + i, saturn + 3 - i * 0.22 + (Math.abs(i) < 13 ? 2 : 0), 1, 2);
        const mars = (p - 0.47) * 3.2 * H - 10 + drop;
        const mx = W * (wide ? 0.455 : 0.1);
        disc(mx, mars, 9, "#632a1f");
        inside(mx, mars, 9, () => {
          g.fillStyle = "#54231b";
          rect(mx + 3, mars - 10, 8, 20);
          rect(mx - 6, mars - 3, 4, 2);
          rect(mx - 2, mars + 4, 5, 2);
        });
        // The moon grows as the page climbs toward it
        const r = (wide ? 13 : 11) + 60 * p;
        const x = (wide ? W / 2 + 30 : W * 0.2) + p * W * 0.5;
        const y = H * (wide ? 0.2 : 0.21) + p * 2.6 * H + drop;
        if (y - r < H) {
          // Dims once text or the chart can pass in front of it
          const dim = wide ? 0.82 * clamp((p - 0.03) / 0.05) : clamp((p - 0.01) / 0.04);
          const tone = (h: string) => css(mix(rgb(h), rgb("#24343c"), dim * 0.9));
          disc(x, y, r, tone("#f2edd0"));
          inside(x, y, r, () => {
            g.fillStyle = tone("#cfc9ab");
            rect(x + r * 0.45, y - r, r, 2 * r);
            disc(x - r * 0.35, y - r * 0.3, r * 0.2, tone("#d8d2b4"));
            disc(x + r * 0.1, y + r * 0.4, r * 0.26, tone("#d8d2b4"));
            disc(x + r * 0.2, y - r * 0.45, r * 0.12, tone("#d8d2b4"));
          });
        }
        // Earth, seen from the surface of the moon at the end of the page
        const near = clamp((p - 0.8) / 0.2);
        if (near > 0) {
          const er = wide ? 25 : 14;
          const ex = W * (wide ? 0.8 : 0.17), ey = (wide ? ground - 122 : ground - 84) - (1 - near) * H * 0.8 + drop;
          disc(ex, ey, er + 1, "#17324f");
          disc(ex, ey, er, "#2f7fb0");
          inside(ex, ey, er, () => {
            g.fillStyle = "#5da24a";
            const u = er / 25;
            for (const [a, c, w, h] of [[-17, -12, 13, 5], [-13, -7, 8, 8], [-6, 3, 7, 3], [2, 1, 9, 6], [5, 7, 5, 4], [3, -17, 14, 5], [9, -12, 10, 4]])
              rect(ex + a * u, ey + c * u, w * u, h * u);
            g.fillStyle = "#eef6f4";
            for (const [a, c, w] of [[-20, 0, 12], [-4, -20, 10], [-10, 12, 16], [6, -5, 13]]) rect(ex + a * u, ey + c * u, w * u, 2);
            g.globalAlpha = 0.35;
            g.fillStyle = "#04050d";
            rect(ex + er * 0.4, ey - er, er, 2 * er);
          });
        }
      }
    };

    const tick = () => {
      frame = 0;
      const tp = scrolled(), td = isDark();
      const ease = calm.matches ? 1 : 0.14;
      p += (tp - p) * ease;
      dark += (td - dark) * (calm.matches ? 1 : 0.09);
      if (Math.abs(tp - p) < 0.0005) p = tp;
      if (Math.abs(td - dark) < 0.004) dark = td;
      paint();
      if (p !== tp || dark !== td) wake();
    };
    const wake = () => {
      if (!frame && W && H) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      px = innerWidth > 760 ? 4 : 3;
      const w = Math.ceil(canvas.clientWidth / px), h = Math.ceil(canvas.clientHeight / px);
      if (w !== W || h !== H) {
        canvas.width = W = w;
        canvas.height = H = h;
      }
      wake();
    };
    const sized = new ResizeObserver(resize);
    const themed = new MutationObserver(wake);
    sized.observe(canvas);
    sized.observe(document.body);
    themed.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("scroll", wake, { passive: true });
    calm.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      themed.disconnect();
      window.removeEventListener("scroll", wake);
      calm.removeEventListener("change", wake);
    };
  }, []);
  return <canvas className="sky" ref={ref} aria-hidden="true" />;
}
