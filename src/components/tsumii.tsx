import { bi, type Lang } from "../content/portfolio";

export const TSUMII = "tsumii-desktop-companion";
const text = {
  heading: bi("Meet her in 54 seconds", "Kenalan dalam 54 detik"),
  hint: bi(
    "With sound. She speaks Japanese, and the subtitles are in Indonesian.",
    "Dengan suara. Dia berbicara bahasa Jepang dengan subtitle bahasa Indonesia.",
  ),
  video: bi(
    "Tsumii scolds the user for watching videos, explains a division by zero error, then turns into a small version of herself who jumps onto a window, falls off when it is yanked away, blushes when petted, gets dizzy when thrown, and sums up the day before falling asleep.",
    "Tsumii menegur pengguna yang menonton video, menjelaskan galat pembagian dengan nol, lalu berubah jadi versi kecil yang melompat ke atas jendela, jatuh saat jendelanya disentak, tersipu saat dielus, pusing saat dilempar, dan merangkum hari itu sebelum tertidur.",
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
