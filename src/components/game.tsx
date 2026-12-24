"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import cues from "../content/game-cues.json";
import { game, type Lang } from "../content/portfolio";
type Cue = [number, string];
const HD = 960;
/** Mosaic columns for a moment in the clip: chunky at both ends, sharp in between. */
const columns = (t: number, left: number) => {
  const steps = [20, 32, 48, 80, 120, 200];
  const i = Math.min(Math.floor(t / 0.13), Math.floor(left / 0.07));
  return steps[Math.max(0, i)] ?? HD;
};
/** Gameplay clips on a pixel screen, a sprite cast to choose from, and keys that light up on cue. */
export function Game({ lang: l }: { lang: Lang }) {
  const [at, setAt] = useState(0);
  const [lit, setLit] = useState("");
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const mosaic = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const seen = useRef(false);
  const clip = game.clips[at];
  const start = () => {
    // Autoplay can be refused, for example in battery saver. The button still works.
    video.current?.play().catch(() => {});
  };
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    paused.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver(
      ([e]) => {
        seen.current = e.isIntersecting;
        if (!e.isIntersecting) video.current?.pause();
        else if (!paused.current) start();
      },
      { threshold: 0.35 },
    );
    near.observe(el);
    return () => near.disconnect();
  }, []);
  useEffect(() => {
    const v = video.current;
    const c = mosaic.current;
    const g = c?.getContext("2d");
    if (!v || !c || !g) return;
    const list = cues[clip.id as keyof typeof cues] as Cue[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    c.hidden = true;
    if (seen.current && !paused.current) start();
    let frame = 0;
    let key = "";
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (v.readyState < 2) return;
      const t = v.currentTime;
      const n = still ? HD : columns(t, v.duration - t);
      c.hidden = n === HD;
      if (n !== HD) {
        c.width = n;
        c.height = Math.round((n * 9) / 16);
        g.drawImage(v, 0, 0, c.width, c.height);
      }
      const now = list.findLast(
        ([s, k]) => t >= s && t < s + (k === "R" ? 1.5 : 0.4),
      );
      const next = now?.[1] ?? "";
      if (next !== key) setLit((key = next));
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [clip.id]);
  return (
    <>
      <i className="petals" aria-hidden="true" />
      <article className="wrap game">
        <div className="game-text">
          <h2 id="game-title" tabIndex={-1}>
            {game.title}
          </h2>
          <p className="topic">{game.topic[l]}</p>
          <p>{game.summary[l]}</p>
          <p>{game.made[l]}</p>
          <div className="actions">
            <a className="btn primary game-play" href={game.url}>
              <i aria-hidden="true" />
              {game.play[l]}
            </a>
          </div>
          <p className="hint">{game.note[l]}</p>
        </div>
        <div className="game-side">
          <div
            className="tv"
            ref={screen}
            style={{ backgroundImage: "url(/game/klip/" + clip.id + ".png)" }}
          >
            <video
              key={clip.id}
              ref={video}
              src={"/game/klip/" + clip.id + ".mp4"}
              width={960}
              height={540}
              muted
              loop
              playsInline
              preload="none"
              aria-label={clip.alt[l]}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
            <canvas ref={mosaic} hidden aria-hidden="true" />
            <button
              type="button"
              aria-label={playing ? game.pause[l] : game.resume[l]}
              onClick={() => {
                paused.current = playing;
                if (playing) video.current?.pause();
                else start();
              }}
            >
              <i className={playing ? "is-on" : ""} aria-hidden="true" />
            </button>
          </div>
          <ul className="caps">
            {clip.keys.map(([k, name]) => (
              <li key={k} className={lit === k ? "is-lit" : ""}>
                <kbd>{k === "Space" ? game.space[l] : k}</kbd>
                {name[l]}
              </li>
            ))}
          </ul>
        </div>
      </article>
      <div className="ledge">
        <div className="wrap cast" role="group" aria-label={game.choose[l]}>
          {game.clips.map((c, i) => (
            <button
              type="button"
              key={c.id}
              aria-pressed={i === at}
              onClick={() => {
                if (i === at) return;
                paused.current = false;
                setLit("");
                setAt(i);
              }}
            >
              <i
                className="sprite"
                style={
                  {
                    "--sheet": "url(/game/klip/sprite-" + c.sprite + ".png)",
                  } as CSSProperties
                }
                aria-hidden="true"
              />
              <span>{c.name[l]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="road" aria-hidden="true">
        {[
          "kroco",
          "kroco",
          "kroco",
          clip.sprite === "kroco" ? "ren" : clip.sprite,
        ].map((s, i) => (
          <i
            key={i}
            className="sprite runner"
            style={
              {
                "--sheet": "url(/game/klip/sprite-" + s + ".png)",
                "--i": i,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
