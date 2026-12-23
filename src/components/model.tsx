"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ModelKind } from "./models";
import { storm } from "./storm";
/** Shows a still image first, then swaps in the live 3D model near the viewport. */
export function Model({ kind, alt }: { kind: ModelKind; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let gone = false;
    let glow: ((flash: number, night: boolean) => void) | undefined;
    let now: [number, boolean] = [0, false];
    const clear =
      back.current && front.current
        ? storm(back.current, front.current, kind.length * 31 + kind.charCodeAt(0), (...v) => {
            now = v;
            glow?.(...v);
          })
        : undefined;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./models")
          .then(({ mount }) => {
            if (gone) return;
            const model = mount(el, kind, matchMedia("(prefers-reduced-motion: reduce)").matches);
            stop = model.stop;
            glow = model.light;
            glow(...now);
            setLive(true);
          })
          .catch(() => {
            // Without WebGL the still image stays in place.
          });
      },
      { rootMargin: "300px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      clear?.();
      stop?.();
    };
  }, [kind]);
  return (
    <div className={"model stage-" + kind + (live ? " is-live" : "")}>
      <canvas className="storm" ref={back} aria-hidden="true" />
      <Image src={"/art/" + kind + ".png"} width={140} height={112} alt={alt} />
      <canvas ref={canvas} aria-hidden="true" />
      <canvas className="storm" ref={front} aria-hidden="true" />
    </div>
  );
}
