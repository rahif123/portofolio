"use client";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import prices from "../content/chili-prices.json";
import {
  achievementTypes,
  type Achievement,
  type Lang,
  type Copy,
} from "../content/portfolio";
import { NavIcon } from "./nav-icon";
type NavItem = { id: string; label: string };
export function Header({
  lang,
  base,
  items,
  slug,
  menu,
}: {
  lang: Lang;
  base: string;
  items: NavItem[];
  slug?: string;
  menu: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(slug ? "work" : "home");
  const toggle = useRef<HTMLButtonElement>(null);
  const destination = (l: Lang) =>
    (l === "id" ? "/id/" : "/") + (slug ? "projects/" + slug + "/" : "");
  useEffect(() => {
    if (slug) return;
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((s) => s !== null);
    let frame = 0;
    const update = () => {
      frame = 0;
      const current = sections
        .filter(
          (s) =>
            s.getBoundingClientRect().top <
            Math.min(window.innerHeight * 0.38, 300),
        )
        .at(-1);
      setActive(
        document.documentElement.scrollHeight - innerHeight - scrollY < 4
          ? "contact"
          : current?.id || "home",
      );
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
    };
  }, [items, slug]);
  useEffect(() => {
    if (!open) return;
    const close = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 761px)");
    const resize = () => {
      if (wide.matches) setOpen(false);
    };
    document.addEventListener("keydown", close);
    wide.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", close);
      wide.removeEventListener("change", resize);
    };
  }, [open]);
  return (
    <header className="mast">
      <div className="wrap mast-inner">
        <a href={base} className="brand">
          Radithia Fatir
        </a>
        <nav
          className={"main-nav " + (open ? "is-open" : "")}
          id="main-nav"
          aria-label={lang === "en" ? "Main navigation" : "Navigasi utama"}
        >
          {items.map((i) => (
            <a
              key={i.id}
              href={base + "#" + i.id}
              aria-current={active === i.id ? "location" : undefined}
              title={i.label}
              onClick={() => setOpen(false)}
            >
              <span className="tile">
                <NavIcon name={i.id} />
                <span className="tile-label">{i.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <div
          className="lang-select"
          aria-label={lang === "en" ? "Language" : "Bahasa"}
        >
          {(["en", "id"] as const).map((l) => (
            <a
              key={l}
              hrefLang={l}
              lang={l}
              href={destination(l)}
              aria-label={l === "en" ? "English" : "Bahasa Indonesia"}
              aria-current={lang === l ? "true" : undefined}
              onClick={(e) => {
                try {
                  localStorage.setItem("portfolio-language", l);
                } catch {}
                if (location.hash)
                  e.currentTarget.href = destination(l) + location.hash;
              }}
            >
              {l.toUpperCase()}
            </a>
          ))}
        </div>
        <button
          type="button"
          className="theme-toggle"
          aria-label={
            lang === "en" ? "Switch light or dark theme" : "Ganti tema terang atau gelap"
          }
          onClick={() => {
            const root = document.documentElement;
            const next = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = next;
            try {
              localStorage.setItem("portfolio-theme", next);
            } catch {}
          }}
        >
          <svg className="to-dark" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M4 1h3v1H6v1H5v3h1v1h1v1h3V7h1v2h-1v1H9v1H4v-1H3V9H2V8H1V4h1V3h1V2h1z" />
          </svg>
          <svg className="to-light" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M4 3h4v1h1v4H8v1H4V8H3V4h1zM5 0h2v2H5zM5 10h2v2H5zM0 5h2v2H0zM10 5h2v2h-2zM1 1h2v2H1zM9 1h2v2H9zM1 9h2v2H1zM9 9h2v2H9z" />
          </svg>
        </button>
        <button
          type="button"
          className="menu-toggle"
          ref={toggle}
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label={menu}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
const PRICES = prices as [string, number][];
const TOP = 130000;
const START = Date.parse(PRICES[0][0]);
const SPAN = Date.parse(PRICES[PRICES.length - 1][0]) - START;
const xs = PRICES.map(([d]) => ((Date.parse(d) - START) / SPAN) * 1000);
const PATH = PRICES.map(
  ([, p], i) =>
    (i ? "H" + xs[i].toFixed(1) + "V" : "M0 ") + (300 - (p / TOP) * 300).toFixed(1),
).join("");
const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
export function PriceChart({ lang }: { lang: Lang }) {
  const last = PRICES.length - 1;
  const [at, setAt] = useState(last);
  const en = lang === "en";
  const [day, price] = PRICES[at];
  const date = new Date(day + "T00:00:00Z").toLocaleDateString(
    en ? "en-GB" : "id-ID",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  );
  const amount = "Rp" + price.toLocaleString(en ? "en-US" : "id-ID");
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1000;
    let best = 0;
    xs.forEach((v, i) => {
      if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i;
    });
    setAt(best);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = {
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      PageDown: at - 13,
      PageUp: at + 13,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(last, to)));
  };
  return (
    <figure className="price">
      <figcaption>
        <span className="price-title">
          {en
            ? "Red bird’s-eye chili in Riau, price per kilogram"
            : "Cabai rawit merah di Riau, harga per kilogram"}
        </span>
        <span className="readout">
          <b>{amount}</b> {date}
        </span>
      </figcaption>
      <div
        className="price-plot"
        role="slider"
        tabIndex={0}
        aria-label={en ? "Weekly chili price" : "Harga cabai mingguan"}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at}
        aria-valuetext={amount + ", " + date}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setAt(last);
        }}
        onKeyDown={key}
      >
        {[40, 80, 120].map((v) => (
          <span
            className="gridline"
            key={v}
            style={{ bottom: (v * 100000) / TOP + "%" }}
          >
            {en ? v + "k" : v + " rb"}
          </span>
        ))}
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          <path d={PATH} vectorEffect="non-scaling-stroke" shapeRendering="crispEdges" />
        </svg>
        <i className="cursor" style={{ left: xs[at] / 10 + "%" }} />
        <i
          className="dot"
          style={{ left: xs[at] / 10 + "%", bottom: (price / TOP) * 100 + "%" }}
        />
      </div>
      <div className="years" aria-hidden="true">
        {YEARS.map((y) => (
          <span
            key={y}
            style={{ left: ((Date.UTC(y, 0, 1) - START) / SPAN) * 100 + "%" }}
          >
            {y}
          </span>
        ))}
      </div>
    </figure>
  );
}
export function Achievements({
  list,
  lang,
  title,
  all,
}: {
  list: Achievement[];
  lang: Lang;
  title: Copy;
  all: string;
}) {
  const [filter, setFilter] = useState("all");
  return (
    <section id="achievements" className="section wrap">
      <h2>{title[lang]}</h2>
      <div className="filters">
        {["all", ...Object.keys(achievementTypes)].map((k) => (
          <button
            key={k}
            aria-pressed={filter === k}
            onClick={() => setFilter(k)}
          >
            {k === "all"
              ? all
              : achievementTypes[k as keyof typeof achievementTypes][lang]}
          </button>
        ))}
      </div>
      <ul aria-live="polite">
        {list
          .filter((a) => filter === "all" || a.type === filter)
          .toSorted((a, b) => b.date.localeCompare(a.date))
          .map((a) => (
            <li key={a.date + a.title.en}>
              <time>{a.date}</time>{" "}
              {a.url ? <a href={a.url}>{a.title[lang]}</a> : a.title[lang]}, {a.issuer}
            </li>
          ))}
      </ul>
    </section>
  );
}
