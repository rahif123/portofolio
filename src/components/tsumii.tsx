"use client";
import Image from "next/image";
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

const world = {
  heading: bi("Visit her world", "Mampir ke dunianya"),
  intro: bi(
    "In the app, Tsumii can leave the desktop and go home to a small 3D world, which she fills with things she draws herself. This is that world. Ask her to build something and watch her draw it, or place something of your own and see how long she leaves it alone.",
    "Di aplikasinya, Tsumii bisa meninggalkan desktop dan pulang ke dunia 3D kecil yang dia isi dengan gambarnya sendiri. Inilah dunianya. Minta dia membangun sesuatu dan lihat dia menggambarnya, atau taruh barangmu sendiri dan lihat berapa lama dia tahan tidak mengusiknya.",
  ),
  start: bi("Enter her world", "Masuk ke dunianya"),
  size: bi("Downloads about 1.7 MB. Everything runs on your device.", "Mengunduh sekitar 1,7 MB. Semuanya berjalan di perangkatmu."),
  poster: bi(
    "Tsumii as a small 3D character with purple hair, standing between a teacup with a garden inside and a bed of tall flowers she drew",
    "Tsumii sebagai karakter 3D kecil berambut ungu, berdiri di antara cangkir berisi taman dan petak bunga tinggi buatannya",
  ),
  frame: bi("Tsumii’s 3D world", "Dunia 3D Tsumii"),
  how: bi(
    "Drag to look around. Click her to poke her, hold to pet her, or click the ground to make her curious. Place a lamp or a mushroom and she may erase or move it: click her in the act, or ask for it back. You can also hide her book, her cat plush, or her teacup while she isn’t looking. She’ll notice, search, and suspect you.",
    "Seret untuk melihat sekeliling. Klik Tsumii untuk mencoleknya, tahan untuk mengelus, atau klik tanah supaya dia penasaran. Taruh lampu atau jamur, dan dia bisa menghapus atau memindahkannya: klik dia selagi beraksi, atau minta barangnya kembali. Kamu juga bisa menyembunyikan buku, boneka kucing, atau cangkirnya selagi dia tidak melihat. Dia akan sadar, mencari, dan mencurigaimu.",
  ),
  full: bi("Open in a new tab", "Buka di tab baru"),
  note: bi(
    "In the app, Claude invents each building as she wants it. There is no Claude on this page, so she draws five designs Claude made earlier, in a fixed order, and speaks recorded lines. Her mischief comes sooner here than in the app, and nothing you do is saved. Voice: AivisSpeech 花音.",
    "Di aplikasinya, Claude mengarang tiap bangunan saat dia menginginkannya. Di halaman ini tidak ada Claude, jadi dia menggambar lima rancangan yang sudah dibuat Claude sebelumnya, dengan urutan tetap, dan berbicara lewat rekaman. Di sini dia lebih cepat jahil daripada di aplikasinya, dan yang kamu lakukan tidak disimpan. Suara: AivisSpeech 花音.",
  ),
};
/** Her 3D world, a copy of web/dunia.html in her repository. It loads on request because it is large. */
export function TsumiiWorld({ lang: l }: { lang: Lang }) {
  const [on, setOn] = useState(false);
  const page = "/tsumii/dunia.html?demo&lang=" + l;
  return (
    <section className="leaf-demo tsumii-world" id="world" aria-labelledby="world-title">
      <h2 id="world-title">{world.heading[l]}</h2>
      <p>{world.intro[l]}</p>
      {on ? (
        <>
          <iframe
            className="tsumii-frame"
            src={page}
            title={world.frame[l]}
            allow="autoplay"
            onLoad={(e) => e.currentTarget.focus({ preventScroll: true })}
          />
          <p>{world.how[l]}</p>
          <p className="hint">
            {world.note[l]}{" "}
            <a href={page} target="_blank" rel="noopener">
              {world.full[l]}
            </a>
          </p>
        </>
      ) : (
        <div className="cats-poster">
          <Image src="/tsumii/dunia-poster.webp" width={1160} height={652} alt={world.poster[l]} />
          <button type="button" className="btn primary" onClick={() => setOn(true)}>
            {world.start[l]}
          </button>
          <p className="hint">{world.size[l]}</p>
        </div>
      )}
    </section>
  );
}

const mischief = {
  heading: bi("She messes with what you build", "Dia mengusik buatanmu"),
  intro: bi(
    "In the app you can build in her world too, by drawing something or placing a ready-made piece. She keeps you company while you draw. Later, when her simulated mischief builds up, she may erase one of your things or carry it off to a spot she prefers.",
    "Di aplikasinya, kamu juga bisa ikut membangun dunianya dengan menggambar sesuatu atau menaruh benda jadi. Dia menemani selagi kamu menggambar. Nanti, saat rasa jahilnya, yang merupakan simulasi, sudah menumpuk, dia bisa menghapus salah satu barangmu atau menggotongnya ke tempat yang dia suka.",
  ),
  how: bi(
    "Nothing is gone for good. Click her while she’s at it and she stops, ask for a thing back and it returns to where it was, or lock it so she can’t touch it.",
    "Tidak ada yang hilang selamanya. Klik dia selagi beraksi dan dia berhenti, minta barangnya kembali dan barang itu pulang ke tempat semula, atau kunci supaya tidak bisa dia sentuh.",
  ),
  video: bi(
    "The user draws an orange cat in Tsumii’s 3D world and places a lamp and a house. Tsumii erases the lamp and pretends not to know, then brings it back when asked. She starts erasing the cat, gets clicked, and hides her face. The user locks the cat, so she calls them stingy, lifts the house over her head, and puts it down somewhere else.",
    "Pengguna menggambar kucing oranye di dunia 3D Tsumii, lalu menaruh lampu dan rumah. Tsumii menghapus lampunya dan pura-pura tidak tahu, lalu mengembalikannya saat diminta. Dia mulai menghapus kucingnya, diklik, dan menutupi mukanya. Pengguna mengunci kucing itu, jadi dia menyebutnya pelit, mengangkat rumahnya di atas kepala, dan menaruhnya di tempat lain.",
  ),
  note: bi(
    "82 seconds with sound, subtitles in Indonesian. Recorded from the app’s own world and code; a script moved the mouse, and the dialogue was written for the video. The world above has a shorter version, without the drawing and the lock. Voice: AivisSpeech 花音.",
    "82 detik dengan suara dan subtitle bahasa Indonesia. Direkam dari dunia dan kode aplikasinya sendiri; mouse-nya digerakkan skrip, dan dialognya ditulis untuk video ini. Dunia di atas punya versi yang lebih singkat, tanpa menggambar dan mengunci. Suara: AivisSpeech 花音.",
  ),
};
/** A film of her erasing and moving things the user built, as it happens in the app. */
export function TsumiiMischief({ lang: l }: { lang: Lang }) {
  return (
    <section className="leaf-demo tsumii-mischief" id="mischief" aria-labelledby="mischief-title">
      <h2 id="mischief-title">{mischief.heading[l]}</h2>
      <p>{mischief.intro[l]}</p>
      <p>{mischief.how[l]}</p>
      <video
        className="tsumii-video"
        src="/tsumii/jahil.mp4"
        poster="/tsumii/jahil-poster.jpg"
        width={1280}
        height={720}
        controls
        playsInline
        preload="none"
        aria-label={mischief.video[l]}
      />
      <p className="hint">{mischief.note[l]}</p>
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
    let seen = 0;
    const watch = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        seen = e.intersectionRatio;
        if (e.intersectionRatio > 0.35 && first) {
          first = false;
          latest.current();
        }
      },
      { threshold: [0, 0.35, 0.4] },
    );
    watch.observe(el);
    const check = setInterval(() => {
      setBall(!!chibi.current?.adaBola());
      // While the visitor is in her 3D world she goes home, so she never stands on its buttons. She comes back with this section.
      const world = document.querySelector(".tsumii-frame")?.getBoundingClientRect();
      if (!chibi.current || !world || seen > 0.35) return;
      const shown = Math.min(world.bottom, innerHeight) - Math.max(world.top, 0);
      if (shown < world.height * 0.7) return;
      chibi.current.pulang();
      first = true;
    }, 500);
    return () => {
      gone.current = true;
      watch.disconnect();
      clearInterval(check);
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
