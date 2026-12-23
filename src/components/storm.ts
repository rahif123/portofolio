const rand = (n: number) => {
  const v = Math.sin(n * 91.7 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const CYCLE = 7000;
/** Every panel shares one clock, so lightning never strikes in more than one rhythm. */
function flash(now: number) {
  const t = now % CYCLE;
  if (t < 2200) return 0;
  const first = Math.exp(-(t - 2200) / 130);
  const second = t < 2620 ? 0 : 0.6 * Math.exp(-(t - 2620) / 260);
  return Math.max(first, second);
}

/** Night-time rain and lightning around a 3D model, drawn behind and in front of it. */
export function storm(
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  seed: number,
  light: (flash: number, night: boolean) => void,
) {
  const b = back.getContext("2d"), f = front.getContext("2d");
  if (!b || !f) return () => {};
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 0, H = 0, frame = 0, last = 0, visible = false, lit = -1;
  const night = () => root.dataset.theme === "dark";

  const rain = (g: CanvasRenderingContext2D, time: number, count: number, speed: number, long: number, color: string, from: number) => {
    g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const fall = (rand(i + from) + time * speed * (0.85 + 0.3 * rand(i + from + 300))) % 1;
      const y = Math.round(fall * (H + 14)) - 8;
      const x = Math.round(rand(i + from + 600) * (W + 30) - fall * 22);
      g.fillRect(x, y, 1, long);
      g.fillRect(x + 1, y - long, 1, long);
    }
  };
  const clouds = (time: number, f0: number) => {
    const tone = (v: number[]) => "rgb(" + v.map((c) => Math.round(c + f0 * 85)).join() + ")";
    for (const [layer, color, base] of [[0, [38, 50, 76], 13], [1, [24, 32, 54], 7]] as const) {
      b.fillStyle = tone([...color]);
      b.fillRect(0, 0, W, base);
      for (let i = 0; i < 9; i++) {
        const span = W + 50;
        const w = 20 + Math.round(rand(i + layer * 40 + seed) * 20);
        const x = Math.round((rand(i + layer * 70 + seed) * span + time * (2 + layer * 2)) % span) - 40;
        const h = 3 + Math.round(rand(i + layer * 90) * 5);
        b.fillRect(x, base, w, h);
        b.fillRect(x + 4, base + h, w - 9, 2);
      }
    }
  };
  const bolt = (cycle: number) => {
    let x = Math.round(W * (0.12 + 0.76 * rand(cycle * 3 + seed)));
    const ground = Math.round(H * 0.75);
    const strand = (sx: number, sy: number, end: number, thick: number, key: number) => {
      let px = sx, y = sy, i = 0;
      while (y < end) {
        const step = 4 + Math.round(rand(key + i) * 6);
        const side = rand(key + i + 50) > 0.5 ? 1 : -1;
        const slope = 1 + Math.round(rand(key + i + 90));
        for (let k = 0; k < step && y < end; k++, y++) {
          if (k % 2 === 0) px += side * slope;
          b.fillStyle = "#fff3b0";
          b.fillRect(px - 1, y, thick + 2, 1);
          b.fillStyle = "#ffffff";
          b.fillRect(px, y, thick, 1);
        }
        if (thick > 1 && i === 2) x = px;
        i++;
      }
    };
    strand(x, 12, ground, 2, cycle * 17 + seed);
    strand(x, Math.round(H * 0.32), Math.round(H * 0.55), 1, cycle * 29 + seed + 7);
  };
  const paint = (now: number) => {
    const moving = !calm.matches;
    const time = moving ? now / 1000 : 0;
    const f0 = moving ? flash(now) : 0;
    b.clearRect(0, 0, W, H);
    f.clearRect(0, 0, W, H);
    b.fillStyle = "rgba(10,16,38,0.35)";
    b.fillRect(0, 0, W, H);
    if (f0 > 0.02) {
      b.fillStyle = "rgba(178,200,255," + (0.42 * f0).toFixed(3) + ")";
      b.fillRect(0, 0, W, H);
    }
    if (f0 > 0.3) bolt(Math.floor(now / CYCLE) % 97);
    clouds(time, f0);
    const area = (W * H) / 15680;
    rain(b, time, Math.round(60 * area), 1.25, 2, "rgba(150,178,220,0.5)", seed);
    rain(f, time, Math.round(26 * area), 1.9, 3, "rgba(208,226,250,0.75)", seed + 1000);
    // Drops bursting on the ground
    f.fillStyle = "rgba(214,230,250,0.8)";
    for (let i = 0; moving && i < 14; i++) {
      const beat = time * 2.2 + rand(i + seed);
      const age = beat % 1, n = Math.floor(beat);
      if (age > 0.5) continue;
      const x = Math.round(rand(n * 13 + i) * W), y = Math.round(H * (0.8 + 0.19 * rand(n * 7 + i + 40)));
      const out = age < 0.2 ? 1 : 2;
      f.fillRect(x - out, y - (out === 1 ? 1 : 2), 1, 1);
      f.fillRect(x + out, y - (out === 1 ? 1 : 2), 1, 1);
      if (out === 1) f.fillRect(x, y, 1, 1);
    }
    // Light the model in a few steps rather than redrawing it every frame
    const step = Math.round(f0 * 8) / 8;
    if (step !== lit) light((lit = step), true);
  };
  const tick = (now: number) => {
    frame = 0;
    if (!night()) return;
    if (now - last > 45) {
      last = now;
      paint(now);
    }
    if (!calm.matches) wake();
  };
  const wake = () => {
    if (visible && W && !frame) frame = requestAnimationFrame(tick);
  };
  const themed = () => {
    if (night()) {
      last = 0;
      wake();
      return;
    }
    b.clearRect(0, 0, W, H);
    f.clearRect(0, 0, W, H);
    lit = -1;
    light(0, false);
  };
  const resize = () => {
    const px = innerWidth > 760 ? 4 : 3;
    const w = Math.round(back.clientWidth / px), h = Math.round(back.clientHeight / px);
    if (!w || !h || (w === W && h === H)) return;
    back.width = front.width = W = w;
    back.height = front.height = H = h;
    last = 0;
    wake();
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  const sized = new ResizeObserver(resize);
  const observer = new MutationObserver(themed);
  seen.observe(back);
  sized.observe(back);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  calm.addEventListener("change", wake);
  resize();
  themed();
  return () => {
    cancelAnimationFrame(frame);
    seen.disconnect();
    sized.disconnect();
    observer.disconnect();
    calm.removeEventListener("change", wake);
  };
}
