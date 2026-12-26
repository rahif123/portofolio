"use client";
import { useEffect, useRef, useState } from "react";
import { bi, type Lang } from "../content/portfolio";

const text = {
  heading: bi("Meet her in 80 seconds", "Kenalan dalam 80 detik"),
  hint: bi(
    "With sound. She speaks Japanese, and the subtitles are in Indonesian.",
    "Dengan suara. Dia berbicara bahasa Jepang dengan subtitle bahasa Indonesia.",
  ),
  video: bi(
    "Tsumii scolds the user for watching videos, explains a division by zero error, then turns into a small version of herself. That one reads on top of a window, answers to her name, hangs from the edge, hides and peeks, falls when the window is yanked away, sulks after being thrown, complains about the unplugged charger, plays ball, and catches the user reading her diary before she falls asleep.",
    "Tsumii menegur pengguna yang menonton video, menjelaskan galat pembagian dengan nol, lalu berubah jadi versi kecil. Versi ini membaca di atas jendela, menyahut saat dipanggil, bergelantungan di tepinya, bersembunyi sambil mengintip, jatuh saat jendelanya disentak, ngambek setelah dilempar, protes saat charger dicabut, main bola, dan memergoki pengguna membaca buku hariannya sebelum tertidur.",
  ),
  note: bi(
    "The desktop and dialogue were written for this video. Her body, movement, and speech bubble are drawn by the same code as the app. Voice: AivisSpeech 花音.",
    "Layar dan dialognya ditulis untuk video ini. Badan, gerak, dan balon ucapannya digambar oleh kode yang sama dengan aplikasinya. Suara: AivisSpeech 花音.",
  ),
};
export function TsumiiVideo({ lang: l }: { lang: Lang }) {
  return (
    <section className="leaf-demo" id="try" aria-labelledby="try-title">
      <h2 id="try-title">{text.heading[l]}</h2>
      <p className="hint">{text.hint[l]}</p>
      <video
        className="tsumii-video"
        src="/tsumii/tsumii.mp4"
        poster="/tsumii/poster.jpg"
        width={1280}
        height={720}
        controls
        playsInline
        preload="none"
        aria-label={text.video[l]}
      />
      <p className="hint">{text.note[l]}</p>
    </section>
  );
}

const play = {
  heading: bi("Play with her here", "Main dengannya di sini"),
  intro: bi(
    "This is the small version from the app, running in your browser. She treats the boxes on this page as windows, so she climbs them and hides behind them. Scroll one away and she falls.",
    "Ini versi kecilnya dari aplikasi, berjalan di browser kamu. Kotak-kotak di halaman ini dia anggap jendela, jadi dia naik ke atasnya dan bersembunyi di baliknya. Kalau kotaknya kamu gulir sampai hilang, dia jatuh.",
  ),
  tips: [
    [bi("Pet her", "Elus"), bi("Rub her head with the mouse, or tap it.", "Gosok kepalanya dengan mouse, atau ketuk.")],
    [bi("Pick her up", "Angkat"), bi("Drag her anywhere. Throw her sideways and she gets dizzy.", "Seret ke mana saja. Kalau dilempar ke samping, dia pusing.")],
    [bi("Poke her", "Colek"), bi("Click four times quickly. She will hold it against you for a while.", "Klik empat kali dengan cepat. Dia akan sebal cukup lama.")],
  ],
  call: bi("Call Tsumii", "Panggil Tsumii"),
  loading: bi("Calling…", "Memanggil…"),
  pet: bi("Pet her", "Elus dia"),
  hide: bi("Play hide and seek", "Main petak umpet"),
  ball: bi("Throw a ball", "Lempar bola"),
  noBall: bi("Put the ball away", "Simpan bolanya"),
  sound: bi("Turn sound on", "Nyalakan suara"),
  mute: bi("Turn sound off", "Matikan suara"),
  home: bi("Send Tsumii home", "Pulangkan Tsumii"),
  voice: bi("Voice: AivisSpeech 花音, recorded ahead of time.", "Suara: AivisSpeech 花音, direkam lebih dulu."),
  failed: bi(
    "She couldn’t come out in this browser, which may have WebGL turned off. The video below shows her instead.",
    "Dia tidak bisa muncul di browser ini, mungkin karena WebGL dimatikan. Video di bawah memperlihatkannya.",
  ),
};
type Chibi = {
  elus(): void;
  sembunyi(): void;
  lemparBola(): void;
  adaBola(): boolean;
  suara(on: boolean): void;
  pulang(): void;
};
type State = "away" | "loading" | "here" | "failed";
const BOXES = ".tsumii-tip, .leaf-demo, .tsumii-video, .project-pagination a";
/** The small Tsumii from the desktop app, loose on this page. The code is a copy of web/chibi.js in her repository. */
export function TsumiiPlay({ lang: l }: { lang: Lang }) {
  const section = useRef<HTMLElement>(null);
  const chibi = useRef<Chibi | null>(null);
  const gone = useRef(false);
  const busy = useRef(false);
  const [state, setState] = useState<State>("away");
  const [sound, setSound] = useState(false);
  const [ball, setBall] = useState(false);
  const [inView, setInView] = useState(true);
  const call = async () => {
    if (busy.current || chibi.current) return;
    busy.current = true;
    setState("loading");
    try {
      const url = "/tsumii/chibi.js";
      const { pasangChibi } = await import(/* webpackIgnore: true */ url);
      const made: Chibi = await pasangChibi({
        dasar: "/tsumii/",
        bahasa: l,
        atas: 96,
        tenang: matchMedia("(prefers-reduced-motion: reduce)").matches,
        pijakan: () => document.querySelectorAll(BOXES),
        saatPulang: () => {
          chibi.current = null;
          setState("away");
          setBall(false);
          setSound(false);
        },
      });
      if (gone.current) made.pulang();
      else {
        chibi.current = made;
        setState("here");
      }
    } catch {
      setState("failed");
    }
    busy.current = false;
  };
  const latest = useRef(call);
  useEffect(() => {
    gone.current = false;
    const el = section.current;
    if (!el) return;
    // She comes out by herself the first time the section is seen, unless the visitor asked for less motion.
    let first = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.intersectionRatio > 0.35 && first) {
          first = false;
          latest.current();
        }
      },
      { threshold: [0, 0.35, 0.4] },
    );
    watch.observe(el);
    const ballCheck = setInterval(() => setBall(!!chibi.current?.adaBola()), 500);
    return () => {
      gone.current = true;
      watch.disconnect();
      clearInterval(ballCheck);
      chibi.current?.pulang();
    };
  }, []);
  const here = state === "here";
  return (
    <section className="leaf-demo tsumii-play" id="play" aria-labelledby="play-title" ref={section}>
      <h2 id="play-title">{play.heading[l]}</h2>
      <p>{play.intro[l]}</p>
      <ul className="tsumii-tips">
        {play.tips.map(([name, how]) => (
          <li className="tsumii-tip" key={name.en}>
            <strong>{name[l]}</strong>
            {how[l]}
          </li>
        ))}
      </ul>
      <div className="actions">
        {here ? (
          <>
            <button type="button" className="btn primary" onClick={() => (chibi.current?.lemparBola(), setBall(!!chibi.current?.adaBola()))}>
              {(ball ? play.noBall : play.ball)[l]}
            </button>
            <button type="button" className="btn" onClick={() => chibi.current?.elus()}>
              {play.pet[l]}
            </button>
            <button type="button" className="btn" onClick={() => chibi.current?.sembunyi()}>
              {play.hide[l]}
            </button>
            <button type="button" className="btn" onClick={() => (chibi.current?.suara(!sound), setSound(!sound))}>
              {(sound ? play.mute : play.sound)[l]}
            </button>
            <button type="button" className="btn" onClick={() => chibi.current?.pulang()}>
              {play.home[l]}
            </button>
          </>
        ) : (
          <button type="button" className="btn primary" disabled={state === "loading"} onClick={call}>
            {(state === "loading" ? play.loading : play.call)[l]}
          </button>
        )}
      </div>
      {here && <p className="hint">{play.voice[l]}</p>}
      {state === "failed" && <p role="alert">{play.failed[l]}</p>}
      {here && !inView && (
        <button type="button" className="btn tsumii-home" onClick={() => chibi.current?.pulang()}>
          {play.home[l]}
        </button>
      )}
    </section>
  );
}
