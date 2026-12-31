"use client";
import Image from "next/image";
import { useState } from "react";
import { bangkit } from "../content/bangkit";
import type { Lang } from "../content/portfolio";

/** The app in public/bangkit, running on sample data. It loads on request. */
export function BangkitDemo({ lang: l }: { lang: Lang }) {
  const [on, setOn] = useState(false);
  return (
    <section className="leaf-demo" id="try" aria-labelledby="try-title">
      <h2 id="try-title">{bangkit.heading[l]}</h2>
      <p className="hint">{bangkit.hint[l]}</p>
      {on ? (
        <iframe
          className="bangkit-frame"
          src="/bangkit/index.html"
          title={bangkit.frame[l]}
          onLoad={(e) => e.currentTarget.focus({ preventScroll: true })}
        />
      ) : (
        <div className="cats-poster">
          <Image src="/bangkit-poster.webp" width={1160} height={620} alt={bangkit.poster[l]} />
          <button type="button" className="btn primary" onClick={() => setOn(true)}>
            {bangkit.start[l]}
          </button>
          <p className="hint">{bangkit.size[l]}</p>
        </div>
      )}
    </section>
  );
}
