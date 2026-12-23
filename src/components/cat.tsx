"use client";
import { useEffect, useRef } from "react";
const W = 72, H = 90;
const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
/** A pixel cat on a branch. It watches the pointer, blinks, and can be petted. */
export function Cat({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const petted = useRef(-9999);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const [body, head] = ["body", "head"].map((n) => {
      const i = new window.Image();
      i.src = "/art/cat-" + n + ".png";
      return i;
    });
    let frame = 0, visible = true, ready = false, last = 0, gone = false;
    let look = [0, 0], blink = 2500;
    const paint = (now: number) => {
      const still = calm.matches;
      const time = still ? 0 : now / 1000;
      const happy = now - petted.current < 1600;
      const night = document.documentElement.dataset.theme === "dark";
      g.clearRect(0, 0, W, H);
      // Tail, hanging behind the branch
      const tail = Array.from({ length: 27 }, (_, i) => {
        const swing = Math.sin(time * (happy ? 5 : 1.9) - i * 0.13) * i * 0.24;
        return [Math.round(49 + swing + i * 0.08), 58 + i];
      });
      g.fillStyle = "#2a1a16";
      for (const [x, y] of tail) g.fillRect(x - 3, y - 1, 7, 3);
      tail.forEach(([x, y], i) => {
        g.fillStyle = i > 21 ? "#fdebcb" : i % 6 < 2 ? "#c4691f" : "#ec9a3e";
        g.fillRect(x - 2, y, 5, 1);
      });
      g.drawImage(body, 0, 0);
      const bob = !still && Math.sin(time * 2.1) > 0.3 ? 1 : 0;
      const hx = Math.round(look[0]), hy = bob + (look[1] > 0.6 ? 1 : 0);
      g.drawImage(head, hx, hy);
      const shut = !still && now % 4300 > blink && now % 4300 < blink + 150;
      for (const x of [23, 40]) {
        const ex = x + hx, ey = 17 + hy;
        g.fillStyle = "#2a1a16";
        if (happy) {
          g.fillRect(ex, ey + 3, 1, 1);
          g.fillRect(ex + 1, ey + 2, 1, 1);
          g.fillRect(ex + 2, ey + 1, 2, 1);
          g.fillRect(ex + 4, ey + 2, 1, 1);
          g.fillRect(ex + 5, ey + 3, 1, 1);
        } else if (shut) g.fillRect(ex, ey + 3, 6, 1);
        else {
          g.fillRect(ex, ey - 1, 6, 8);
          g.fillRect(ex - 1, ey, 8, 6);
          g.fillStyle = night ? "#ffe066" : "#a9d65c";
          g.fillRect(ex, ey, 6, 6);
          g.fillStyle = "#14261c";
          const wide = night ? 4 : 2;
          const px = Math.round(ex + 3 - wide / 2 + look[0] * (night ? 1 : 2));
          const py = Math.round(ey + 1 + look[1]);
          g.fillRect(px, py, wide, 4);
          g.fillStyle = "#fff";
          g.fillRect(px, py, 1, 1);
        }
      }
      if (happy) {
        const t = (now - petted.current) / 1600;
        g.fillStyle = "#d42a1c";
        [[53, 14, 0], [6, 20, 0.2]].forEach(([x, y, wait]) => {
          if (t < wait) return;
          const up = still ? 0 : Math.round((t - wait) * 14);
          HEART.forEach((row, j) =>
            [...row].forEach((c, i) => c === "#" && g.fillRect(x + i, y + j - up, 1, 1)),
          );
        });
      }
    };
    const tick = (now: number) => {
      frame = 0;
      // Sprite animation needs no more than about 20 frames a second
      if (now - last > 48) {
        last = now;
        if (now % 4300 < 60) blink = 1200 + Math.random() * 2600;
        paint(now);
      }
      if (!calm.matches || now - petted.current < 1700) wake();
    };
    const wake = () => {
      if (ready && visible && !frame) frame = requestAnimationFrame(tick);
    };
    const follow = (e: PointerEvent) => {
      if (!visible) return;
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * 0.47), dy = e.clientY - (r.top + r.height * 0.24);
      const far = Math.max(140, Math.hypot(dx, dy));
      look = [dx / far, dy / far];
      wake();
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    const themed = new MutationObserver(wake);
    Promise.all([body.decode(), head.decode()])
      .then(() => {
        if (gone) return;
        ready = true;
        paint(performance.now());
        canvas.parentElement?.classList.add("is-live");
        wake();
      })
      .catch(() => {
        // The still cat behind the canvas stays visible.
      });
    redraw.current = wake;
    seen.observe(canvas);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", follow, { passive: true });
    calm.addEventListener("change", wake);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      themed.disconnect();
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
      calm.removeEventListener("change", wake);
    };
  }, []);
  return (
    <button
      type="button"
      className="cat"
      aria-label={label}
      onClick={() => {
        petted.current = performance.now();
        redraw.current();
      }}
    >
      <canvas ref={ref} width={W} height={H} aria-hidden="true" />
    </button>
  );
}
