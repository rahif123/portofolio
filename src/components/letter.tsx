"use client";
import { useEffect, useRef, useState } from "react";
import Picture from "next/image";
import { LEAF, samples } from "../content/leaf";
import { game, home, type Lang } from "../content/portfolio";
import { Aura } from "./aura";
type Step = "" | "fly" | "ask" | "open" | "show";
const KEY = "portfolio-letter";
const ART = "/game/latar/";
const PARTS = [
  "letter-back",
  "letter-flap-open",
  "letter-sheet second",
  "letter-sheet",
  "letter-front",
  "letter-flap",
  "seal-left",
  "seal-right",
];
const COLORS = [
  "#ffd257",
  "#ffd257",
  "#fff3dc",
  "#ff8a4a",
  "#d8322c",
  "#ffb3c4",
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const remember = (v: string) => {
  try {
    sessionStorage.setItem(KEY, v);
  } catch {}
};
type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  drag: number;
  fall: number;
};

/** Square sparks around the letter. They follow real time, so every screen gets the same speed. */
function Sparks({
  step,
  target,
}: {
  step: Step;
  target: React.RefObject<HTMLDivElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef(step);
  useEffect(() => {
    now.current = step;
  }, [step]);
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g || calm()) return;
    const bits: Bit[] = [];
    let seen: Step = "";
    let since = 0;
    let owed = 0;
    let burst = false;
    let last = performance.now();
    let frame = 0;
    const size = () => {
      el.width = innerWidth;
      el.height = innerHeight;
    };
    const add = (
      x: number,
      y: number,
      angle: number,
      speed: number,
      life: number,
      drag = 1.6,
      fall = 60,
    ) =>
      bits.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: life * (0.6 + Math.random() * 0.7),
        size: 3 + Math.floor(Math.random() * 3) * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        drag,
        fall,
      });
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (seen !== now.current) {
        seen = now.current;
        since = 0;
        burst = false;
      }
      since += dt;
      const r = target.current?.getBoundingClientRect();
      if (r && r.width) {
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const turn = Math.random() * Math.PI * 2;
        const wide = Math.max(r.width, r.height) / 2;
        if (seen === "fly" && since < 1.35) {
          for (owed += dt * 85; owed >= 1; owed--) {
            const a = Math.random() * Math.PI * 2;
            add(
              x + Math.cos(a) * wide,
              y + Math.sin(a) * wide * 0.7,
              a + 1.3,
              60 + Math.random() * 130,
              0.8,
            );
          }
        }
        if (seen === "ask") {
          for (owed += dt * 9; owed >= 1; owed--)
            add(
              r.left + Math.random() * r.width,
              r.bottom,
              -Math.PI / 2 + (Math.random() - 0.5),
              30 + Math.random() * 40,
              2.2,
              0.2,
              -14,
            );
        }
        if (
          !burst &&
          ((seen === "fly" && since > 1.2) || (seen === "open" && since > 0.72))
        ) {
          burst = true;
          const n = seen === "open" ? 110 : 60;
          for (let i = 0; i < n; i++)
            add(
              x,
              y,
              turn + (i / n) * Math.PI * 2,
              (seen === "open" ? 260 : 220) + Math.random() * 520,
              1.15,
              2.6,
              260,
            );
        }
      }
      g.clearRect(0, 0, el.width, el.height);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.age += dt;
        if (b.age >= b.life) {
          bits.splice(i, 1);
          continue;
        }
        const slow = Math.exp(-b.drag * dt);
        b.vx *= slow;
        b.vy = b.vy * slow + b.fall * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const k = b.age / b.life;
        const s = b.size * Math.min(1, k * 12) * (1 - k * k);
        g.globalAlpha = 1 - k * k * k;
        g.fillStyle = b.color;
        g.fillRect(b.x - s / 2, b.y - s / 2, s, s);
      }
      frame = requestAnimationFrame(draw);
    };
    size();
    addEventListener("resize", size);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", size);
    };
  }, [target]);
  return <canvas ref={canvas} className="mail-sparks" aria-hidden="true" />;
}

/** A sealed letter flips into view once per visit. It holds two letters: the game in front, the leaf check tucked behind it. */
export function Letter({ lang: l }: { lang: Lang }) {
  const [step, setStep] = useState<Step>("");
  const [kept, setKept] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const leaving = useRef(false);
  const deck = useRef<HTMLDivElement>(null);
  /** Which letter lies in front, and whether the two have traded places yet. */
  const [front, setFront] = useState(0);
  const [traded, setTraded] = useState(false);
  const copy = game.letter;
  const arrive = async () => {
    // Decoding first keeps the opening frames free of pop-in.
    await Promise.allSettled(
      [...PARTS, "letter-address"].map((p) => {
        const img = new Image();
        img.src = ART + p.split(" ")[0] + ".png";
        return img.decode();
      }),
    );
    leaving.current = false;
    setFront(0);
    setTraded(false);
    setKept(false);
    setStep(calm() ? "ask" : "fly");
  };
  useEffect(() => {
    let past: string | null = null;
    try {
      past = sessionStorage.getItem(KEY);
    } catch {}
    // A link to one section means the visitor already knows where to go.
    const wait = setTimeout(() => {
      if (past === "later") setKept(true);
      else if (!past && !location.hash) arrive();
    }, 900);
    return () => clearTimeout(wait);
  }, []);
  useEffect(() => {
    if (step && !box.current?.open) box.current?.showModal();
    const next: Partial<Record<Step, [Step, number]>> = {
      fly: ["ask", 1900],
      open: ["show", 1950],
    };
    const to = next[step];
    if (!to) return;
    const wait = setTimeout(() => setStep(to[0]), to[1]);
    return () => clearTimeout(wait);
  }, [step]);
  const open = () => {
    if (leaving.current) return;
    remember("opened");
    setStep(calm() ? "show" : "open");
  };
  const trade = () => {
    const next = 1 - front;
    setFront(next);
    setTraded(true);
    if (next) video.current?.pause();
    else if (!calm()) video.current?.play().catch(() => {});
  };
  useEffect(() => {
    if (traded)
      deck.current
        ?.querySelector<HTMLElement>(".is-front .trade")
        ?.focus({ preventScroll: true });
  }, [front, traded]);
  const shut = async () => {
    const el = box.current;
    if (!el || leaving.current) return;
    leaving.current = true;
    if (!calm()) {
      const how = {
        duration: 420,
        easing: "cubic-bezier(.5,0,.2,1)",
        fill: "forwards",
      } as const;
      const moves = [
        el.animate({ opacity: 0 }, { ...how, pseudoElement: "::backdrop" }),
      ];
      const card = envelope.current;
      if (card && step !== "open") {
        // The unopened letter shrinks into the corner where it stays available.
        const r = card.getBoundingClientRect();
        const x = 58 - r.left - r.width / 2;
        const y = innerHeight - 46 - r.top - r.height / 2;
        moves.push(
          card.animate(
            {
              translate: x + "px " + y + "px",
              scale: 84 / card.offsetWidth,
              rotate: "0deg",
            },
            how,
          ),
        );
        el.querySelector(".mail-ask")?.animate(
          { opacity: 0 },
          { duration: 160, fill: "forwards" },
        );
      } else {
        moves.push(
          el.animate({ opacity: 0, scale: 0.94 }, { ...how, duration: 260 }),
        );
      }
      await Promise.allSettled(moves.map((m) => m.finished));
    }
    el.close();
  };
  const go = async () => {
    await shut();
    document.getElementById("game")?.scrollIntoView();
    document.getElementById("game-title")?.focus({ preventScroll: true });
  };
  return (
    <>
      {step && (
        <dialog
          ref={box}
          className={"mail is-" + step}
          aria-labelledby="mail-title"
          onCancel={(e) => {
            e.preventDefault();
            shut();
          }}
          onClose={() => {
            if (step === "fly" || step === "ask") {
              remember("later");
              setKept(true);
            }
            setStep("");
          }}
        >
          {/* Mounted while the letter still waits, so starting the video never stalls the opening. */}
          {step !== "fly" && (
            <div ref={deck} className={"deck" + (traded ? " is-traded" : "")}>
              {(["skills", "leaves"] as const).map((kind, i) => (
                <article
                  key={kind}
                  className={
                    "note framed is-" + kind + (i === front ? " is-front" : " is-behind")
                  }
                  onClick={i === front ? undefined : trade}
                  onAnimationEnd={(e) => {
                    if (e.animationName === "unfold" && !i)
                      video.current?.play().catch(() => {});
                  }}
                >
                  <Aura kind={kind} />
                  <div inert={i !== front}>
                    <h2 id={step === "show" && i === front ? "mail-title" : undefined}>
                      {i ? copy.leaf[l] : game.title}
                    </h2>
                    {i ? (
                      <div className="slides" aria-hidden="true">
                        {samples.map((s, n) => (
                          <figure key={s.file} style={{ animationDelay: n * 2.2 - 11 + "s" }}>
                            <Picture
                              src={"/daun/contoh/" + s.file + ".jpg"}
                              width={320}
                              height={320}
                              alt=""
                            />
                            <figcaption className={s.file === "sehat" ? "is-well" : ""}>
                              {s.name[l]}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <video
                        ref={video}
                        preload="metadata"
                        src="/game/klip/trailer.mp4"
                        poster="/game/klip/trailer.png"
                        width={960}
                        height={540}
                        controls={calm()}
                        muted
                        loop
                        playsInline
                        aria-label={copy.clip[l]}
                      />
                    )}
                    <p>{(i ? copy.leafInside : copy.inside)[l]}</p>
                    {step === "show" && (
                      <div className="actions">
                        {i ? (
                          <a
                            className="btn primary"
                            href={home(l) + "projects/" + LEAF + "/#try"}
                          >
                            {copy.leafGo[l]}
                          </a>
                        ) : (
                          <button type="button" className="btn primary" onClick={go} autoFocus>
                            {copy.go[l]}
                          </button>
                        )}
                        <button type="button" className="btn trade" onClick={trade}>
                          {(i ? copy.previous : copy.next)[l]}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {step === "show" && (
                <button type="button" className="btn deck-close" onClick={shut}>
                  {copy.close[l]}
                </button>
              )}
            </div>
          )}
          {step !== "show" && (
            <>
              <div className="mail-stage" aria-hidden="true">
                <div
                  ref={envelope}
                  className="envelope"
                  onClick={step === "ask" ? open : undefined}
                >
                  <div className="face">
                    {PARTS.map((p) => (
                      <i
                        key={p}
                        className={p}
                        style={{ backgroundImage: "url(" + ART + p.split(" ")[0] + ".png)" }}
                      />
                    ))}
                  </div>
                  <div
                    className="face reverse"
                    style={{
                      backgroundImage: "url(" + ART + "letter-address.png)",
                    }}
                  />
                </div>
              </div>
              <div className="mail-ask">
                <h2 id="mail-title">{copy.title[l]}</h2>
                <p>{copy.body[l]}</p>
                {step === "ask" && (
                  <div className="actions">
                    <button
                      type="button"
                      className="btn primary"
                      onClick={open}
                      autoFocus
                    >
                      {copy.open[l]}
                    </button>
                    <button type="button" className="btn" onClick={shut}>
                      {copy.later[l]}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          <Sparks step={step} target={envelope} />
        </dialog>
      )}
      {kept && !step && (
        <button
          type="button"
          className="mail-kept"
          aria-label={copy.title[l] + ". " + copy.open[l]}
          onClick={arrive}
        >
          <i aria-hidden="true" />
        </button>
      )}
    </>
  );
}
