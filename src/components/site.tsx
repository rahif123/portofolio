import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  profile,
  projects,
  archive,
  achievements,
  skills,
  home,
  ui,
  type Lang,
  type Project,
} from "../content/portfolio";
import { Achievements, Header, PriceChart } from "./interactive";
import { BANGKIT } from "../content/bangkit";
import { CATS } from "../content/cats";
import { LEAF } from "../content/leaf";
import { Cat } from "./cat";
import { Game } from "./game";
import { LeafDemo, LeafResults, LeafSources } from "./leaf";
import { Letter } from "./letter";
import { Model } from "./model";
import { Sky } from "./sky";
import { TsumiiMischief, TsumiiPlay, TsumiiVideo, TsumiiWorld } from "./tsumii";
import { BangkitDemo, BangkitVideo } from "./bangkit";
import { CatsDemo, CatsResults } from "./walkers";
import { ChiliResults, Forecast, Patterns } from "./chili";
import { DownloadIcon, SocialIcon } from "./icons";
const TSUMII = "tsumii-desktop-companion";
export function metadata(lang: Lang, p?: Project): Metadata {
  const path = p ? "projects/" + p.slug + "/" : "";
  const title =
    p
    ? p.title[lang] + " | " + profile.name
    : profile.name + (lang === "en" ? " | Portfolio" : " | Portofolio");
  const description = p ? p.summary[lang] : ui.intro[lang];
  return {
    metadataBase: new URL(profile.origin),
    title,
    description,
    alternates: {
      canonical: home(lang) + path,
      languages: { en: "/" + path, id: "/id/" + path, "x-default": "/" + path },
    },
    openGraph: {
      title,
      description,
      url: home(lang) + path,
      type: p ? "article" : "website",
      locale: lang === "en" ? "en_US" : "id_ID",
      images: ["/art/social.png"],
    },
    icons: { icon: "/favicon.svg" },
  };
}
function Frame({
  lang,
  children,
  slug,
}: {
  lang: Lang;
  children: ReactNode;
  slug?: string;
}) {
  const items = [
    "home",
    "work",
    "game",
    ...(archive.some((a) => a.published) ? ["archive"] : []),
    "about",
    ...(achievements.length ? ["credentials"] : []),
    "skills",
    "contact",
  ] as const;
  return (
    <>
      <a className="skip" href="#main">
        {ui.skip[lang]}
      </a>
      <Header
        lang={lang}
        base={home(lang)}
        items={items.map((id) => ({
          id: id === "credentials" ? "achievements" : id,
          label: ui[id as keyof typeof ui][lang],
        }))}
        slug={slug}
        menu={ui.menu[lang]}
      />
      {children}
      <footer>
        <div className="wrap foot">
          <span>{profile.name}</span>
          <a href="#top">{ui.top[lang]}</a>
        </div>
      </footer>
    </>
  );
}
function Social() {
  return (
    <div className="social">
      {[...profile.links, { name: "Email", url: "mailto:" + profile.email }].map(
        (s) => (
          <a key={s.name} href={s.url}>
            <SocialIcon name={s.name} />
            {s.name}
          </a>
        ),
      )}
    </div>
  );
}
const CHILI = "chili-price-forecast";
const href = (l: Lang, slug: string) => home(l) + "projects/" + slug + "/";
export function Homepage({ lang: l }: { lang: Lang }) {
  const shown = archive.filter((a) => a.published);
  return (
    <Frame lang={l}>
      <Sky />
      <Letter lang={l} />
      <main id="main">
        <section className="hero" id="home">
          <div className="wrap hero-top">
            <div>
              <h1>{profile.name}</h1>
              <p className="intro">{ui.intro[l]}</p>
              <div className="actions">
                <a className="btn primary" href="#work">
                  {ui.explore[l]}
                </a>
                <a className="btn" href={profile.cv} download>
                  <DownloadIcon />
                  {ui.cv[l]}
                </a>
              </div>
            </div>
            <Cat label={l === "en" ? "Pet the cat" : "Elus kucingnya"} />
          </div>
          <i className="boat" aria-hidden="true" />
          <nav className="wrap signs" aria-label={ui.selected[l]}>
            {projects.map((p) => (
              <a key={p.slug} href={href(l, p.slug)}>
                <Image
                  src={"/art/sprite-" + p.model + ".png"}
                  width={46}
                  height={48}
                  alt=""
                  priority
                />
                <span>{p.sign[l]}</span>
              </a>
            ))}
          </nav>
        </section>
        <section className="wrap section prices">
          <PriceChart lang={l} />
          <p className="price-note">
            {l === "en"
              ? "This is the series behind my price forecast. The model’s average error 20 market days ahead is 11.4% lower than guessing the price will not move."
              : "Inilah data di balik proyek prediksi harga saya. Untuk 20 hari pasar ke depan, rata-rata kesalahan modelnya 11,4% lebih rendah daripada menebak harga tidak bergerak."}{" "}
            <a href={href(l, CHILI)}>
              {l === "en" ? "See how it works" : "Lihat cara kerjanya"}
            </a>
          </p>
        </section>
        <section className="wrap section" id="work">
          <h2>{ui.selected[l]}</h2>
          <p className="hint">{ui.rotate[l]}</p>
          {projects.map((p) => (
            <article className="project" key={p.slug}>
              <div>
                <h3>
                  <a href={href(l, p.slug)}>{p.title[l]}</a>
                </h3>
                <p className="topic">{p.topic[l]}</p>
                <p>{p.summary[l]}</p>
                {p.highlight && (
                  <p className="highlight">
                    <strong>{p.highlight.value[l]}</strong>
                    {p.highlight.label[l]}
                  </p>
                )}
                <span className="read" aria-hidden="true">
                  {ui.read[l]}
                </span>
              </div>
              <Model kind={p.model} alt={p.modelAlt[l]} />
            </article>
          ))}
        </section>
        <section id="game" className="game-land">
          <Game lang={l} />
        </section>
        {shown.length > 0 && (
          <section id="archive" className="wrap section">
            <h2>{ui.archive[l]}</h2>
            {shown.map((a) => (
              <article className="skill-row" key={a.title.en}>
                <h3>{a.url ? <a href={a.url}>{a.title[l]}</a> : a.title[l]}</h3>
                <p>{a.detail[l]}</p>
              </article>
            ))}
          </section>
        )}
        <section className="wrap section about" id="about">
          <h2>{ui.aboutHeading[l]}</h2>
          <div>
            <p className="lead">{ui.about1[l]}</p>
            <p>{ui.about2[l]}</p>
            <h3>{ui.education[l]}</h3>
            <p>
              {profile.university}
              <br />
              {ui.degree[l]}
            </p>
          </div>
        </section>
        {achievements.length > 0 && (
          <Achievements
            lang={l}
            list={achievements}
            title={ui.credentials}
            all={l === "en" ? "All" : "Semua"}
          />
        )}
        <section className="wrap section" id="skills">
          <h2>{ui.tools[l]}</h2>
          {skills.map((s) => {
            const p = projects.find((x) => x.slug === s.project);
            return (
              <div className="skill-row" key={s.area.en}>
                <h3>{s.area[l]}</h3>
                <p>{typeof s.items === "string" ? s.items : s.items[l]}</p>
                {p && <a href={href(l, p.slug)}>{p.title[l]}</a>}
              </div>
            );
          })}
        </section>
        <section className="contact" id="contact">
          <div className="wrap">
            <h2>{ui.contactHeading[l]}</h2>
            <p>{ui.contactBody[l]}</p>
            <a className="email" href={"mailto:" + profile.email}>
              {profile.email}
            </a>
            <Social />
          </div>
        </section>
      </main>
    </Frame>
  );
}
export function CaseStudy({ lang: l, slug }: { lang: Lang; slug: string }) {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const chili = p.slug === CHILI;
  const isLeaf = p.slug === LEAF;
  const isCats = p.slug === CATS;
  const near = [
    [projects[(index + projects.length - 1) % projects.length], ui.previous[l]],
    [projects[(index + 1) % projects.length], ui.next[l]],
  ] as [Project, string][];
  return (
    <Frame lang={l} slug={slug}>
      <main id="main" className="wrap article">
        <a className="back" href={home(l) + "#work"}>
          {ui.allWork[l]}
        </a>
        <header className="article-head">
          <div>
            <h1>{p.title[l]}</h1>
            <p className="topic">{p.topic[l]}</p>
            <p>{p.summary[l]}</p>
          </div>
          <Model kind={p.model} alt={p.modelAlt[l]} />
        </header>
        {isLeaf && <LeafDemo lang={l} />}
        {isCats && <CatsDemo lang={l} />}
        {p.slug === BANGKIT && (
          <>
            <BangkitVideo lang={l} />
            <BangkitDemo lang={l} />
          </>
        )}
        {p.slug === TSUMII && (
          <>
            <TsumiiWorld lang={l} />
            <TsumiiMischief lang={l} />
            <TsumiiPlay lang={l} />
            <TsumiiVideo lang={l} />
          </>
        )}
        {chili && <PriceChart lang={l} />}
        <div className="article-grid">
          <aside>
            <p>
              {p.category[l]}
              <br />
              {p.kind === "competition"
                ? l === "en"
                  ? "Competition"
                  : "Kompetisi"
                : l === "en"
                  ? "Personal project"
                  : "Proyek pribadi"}
            </p>
            <nav aria-label={l === "en" ? "Article contents" : "Isi artikel"}>
              {(
                ["data", "method", "experiments", "results", "learned"] as const
              ).map((k) => (
                <a href={"#" + k} key={k}>
                  {ui[k][l]}
                </a>
              ))}
            </nav>
            {p.repo && <a href={p.repo}>{ui.source[l]}</a>}
          </aside>
          <div className="article-body">
            <section id="data">
              <h2>{ui.data[l]}</h2>
              <p>{p.dataset[l]}</p>
              {isLeaf && <LeafSources lang={l} />}
            </section>
            <section id="method">
              <h2>{ui.method[l]}</h2>
              <p>{p.method[l]}</p>
              <ol className="steps">
                {p.steps.map((s) => (
                  <li key={s.en}>{s[l]}</li>
                ))}
              </ol>
            </section>
            <section id="experiments">
              <h2>{ui.experiments[l]}</h2>
              {p.notes.map((n) => (
                <p key={n.en}>{n[l]}</p>
              ))}
              {chili && <Patterns lang={l} />}
              {p.figures.map((f) => (
                <figure className="evidence" key={f.src}>
                  <Image
                    width={f.width}
                    height={f.height}
                    src={f.src}
                    alt={f.caption[l]}
                    sizes="(max-width:760px) 100vw, 55vw"
                  />
                  <figcaption>{f.caption[l]}</figcaption>
                </figure>
              ))}
            </section>
            <section id="results">
              <h2>{ui.results[l]}</h2>
              {p.publicScore && (
                <div className="score">
                  <strong>{p.publicScore}</strong>
                  <span>{p.scoreLabel?.[l]}</span>
                </div>
              )}
              {chili && <ChiliResults lang={l} />}
              {isLeaf && <LeafResults lang={l} />}
              {isCats && <CatsResults lang={l} />}
              <p>{p.results[l]}</p>
              {chili && <Forecast lang={l} />}
              {p.earlier && (
                <p>
                  {ui.earlier[l]}: {p.earlier.join(", ")}
                </p>
              )}
            </section>
            <section id="learned">
              <h2>{ui.learned[l]}</h2>
              <p>{p.lesson[l]}</p>
            </section>
          </div>
        </div>
        <nav
          className="project-pagination"
          aria-label={l === "en" ? "Other case studies" : "Studi kasus lain"}
        >
          {near.map(([q, t]) => (
            <a key={t} href={href(l, q.slug)}>
              <small>{t}</small>
              {q.title[l]}
            </a>
          ))}
        </nav>
      </main>
    </Frame>
  );
}
