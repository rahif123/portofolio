"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cats } from "../content/cats";
import type { Lang } from "../content/portfolio";

/** The simulation in public/kucing. It loads on request because it is large. */
export function CatsDemo({ lang: l }: { lang: Lang }) {
  const [on, setOn] = useState(false);
  const [height, setHeight] = useState<number>();
  const frame = useRef<HTMLIFrameElement>(null);
  const sized = useRef<ResizeObserver>(undefined);
  useEffect(() => () => sized.current?.disconnect(), []);
  // The frame grows with its content, so the page keeps a single scrollbar.
  const fit = () => {
    const main = frame.current?.contentDocument?.querySelector("main");
    if (!main) return;
    sized.current?.disconnect();
    sized.current = new ResizeObserver(() => setHeight(Math.ceil(main.getBoundingClientRect().height)));
    sized.current.observe(main);
    frame.current?.focus({ preventScroll: true });
  };
  return (
    <section className="leaf-demo" id="try" aria-labelledby="try-title">
      <h2 id="try-title">{cats.heading[l]}</h2>
      <p className="hint">{cats.hint[l]}</p>
      {on ? (
        <iframe
          ref={frame}
          className="cats-frame"
          src={"/kucing/index.html?sematan&lang=" + l}
          title={cats.frame[l]}
          style={{ height }}
          onLoad={fit}
        />
      ) : (
        <div className="cats-poster">
          <Image src="/kucing/poster.webp" width={1160} height={522} alt={cats.poster[l]} />
          <button type="button" className="btn primary" onClick={() => setOn(true)}>
            {cats.start[l]}
          </button>
          <p className="hint">{cats.size[l]}</p>
        </div>
      )}
    </section>
  );
}
export function CatsResults({ lang: l }: { lang: Lang }) {
  const number = new Intl.NumberFormat(l, { minimumFractionDigits: 1 });
  return (
    <div className="table-scroll">
      <table>
        <caption>{cats.caption[l]}</caption>
        <thead>
          <tr>
            <th scope="col">{cats.terrain[l]}</th>
            {cats.columns.map((c) => (
              <th scope="col" key={c.en}>
                {c[l]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cats.rows.map(([name, ...v]) => (
            <tr key={name.en}>
              <th scope="row">{name[l]}</th>
              {v.map((x, i) => (
                <td key={i} className={x === Math.max(...v) ? "key" : undefined}>
                  {number.format(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
