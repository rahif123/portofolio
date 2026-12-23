"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ModelKind } from "./models";
/** Shows a still image first, then swaps in the live 3D model near the viewport. */
export function Model({ kind, alt }: { kind: ModelKind; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./models")
          .then(({ mount }) => {
            if (gone) return;
            stop = mount(el, kind, matchMedia("(prefers-reduced-motion: reduce)").matches);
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
      stop?.();
    };
  }, [kind]);
  return (
    <div className={"model stage-" + kind + (live ? " is-live" : "")}>
      <Image src={"/art/" + kind + ".png"} width={140} height={112} alt={alt} />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
