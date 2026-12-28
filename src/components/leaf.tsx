"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { dataSources, leaf, photoSources, samples, symptoms, unseen } from "../content/leaf";
import type { Copy, Lang } from "../content/portfolio";

type Session = { run(feeds: object): Promise<{ skor: { data: Float32Array } }> };
type Ort = {
  env: { wasm: { wasmPaths: string; numThreads: number; proxy: boolean } };
  Tensor: new (type: "float32", data: Float32Array, dims: number[]) => object;
  InferenceSession: { create(bytes: Uint8Array, options: object): Promise<Session> };
};
/** In tests on six unseen photo sources, a limit of 85% answers 75% of photos and gets 85% of those right. */
const SURE = 0.85;
const LEAFY = 0.03;
const N = 280;
const GRID = 7;
const BYTES = 23.31e6;
const ZOOM = 5;
const HOME = "/daun/";

let ort: Ort | undefined;
let model: Promise<Session> | undefined;
let report: (part: number | null) => void = () => {};
const loadRuntime = () =>
  new Promise<Ort>((done, fail) => {
    const s = document.createElement("script");
    s.src = HOME + "ort/ort.wasm.min.js";
    s.onload = () => {
      const o = (window as unknown as { ort: Ort }).ort;
      o.env.wasm.wasmPaths = new URL(HOME + "ort/", location.origin).href;
      o.env.wasm.numThreads = window.crossOriginIsolated
        ? Math.min(4, Math.max(1, navigator.hardwareConcurrency >> 1))
        : 1;
      // The work happens in a worker, so the page keeps responding.
      o.env.wasm.proxy = true;
      done(o);
    };
    s.onerror = () => {
      s.remove();
      fail(new Error("runtime"));
    };
    document.head.append(s);
  });
async function fetchModel() {
  ort ??= await loadRuntime();
  const r = await fetch(HOME + "model/daun.onnx");
  if (!r.ok || !r.body) throw new Error("model " + r.status);
  const reader = r.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    size += value.length;
    report(Math.min(size / BYTES, 1));
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return ort.InferenceSession.create(all, { executionProviders: ["wasm"] });
}
const ready = () => {
  if (!model) {
    report(0);
    model = fetchModel().finally(() => report(null));
    // A failed download may be tried again.
    model.catch(() => (model = undefined));
  }
  return model;
};
const score = async (m: Session, t: Float32Array) =>
  Array.from(
    // The worker takes over the buffer it receives, so it gets a copy.
    (await m.run({ foto: new ort!.Tensor("float32", t.slice(), [1, 3, N, N]) })).skor.data,
  );
/** Halves the photo step by step so small spots survive. */
function shrink(source: OffscreenCanvas) {
  let from = source;
  for (;;) {
    const s = Math.max(N, from.width >> 1);
    const c = new OffscreenCanvas(s, s);
    const g = c.getContext("2d", { willReadFrequently: s === N })!;
    g.imageSmoothingQuality = "high";
    g.drawImage(from, 0, 0, s, s);
    if (s === N) return g.getImageData(0, 0, N, N).data;
    from = c;
  }
}
function leafShare(d: Uint8ClampedArray) {
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const high = Math.max(r, g, b), c = high - Math.min(r, g, b);
    if (high < 31 || c / high < 0.15) continue;
    const hue = high === r ? (60 * (g - b)) / c : high === g ? 120 + (60 * (b - r)) / c : 240 + (60 * (r - g)) / c;
    if (hue > 40 && hue < 176) n++;
  }
  return n / (N * N);
}
const tensor = (d: Uint8ClampedArray) => {
  const t = new Float32Array(3 * N * N);
  for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) t[c * N * N + i] = d[i * 4 + c] / 255;
  return t;
};
const mirror = (t: Float32Array) => {
  const u = new Float32Array(t.length);
  for (let i = 0; i < t.length; i += N) for (let x = 0; x < N; x++) u[i + x] = t[i + N - 1 - x];
  return u;
};
/** Three box blurs in each direction: colors stay, but no symptom is readable. */
function blur(t: Float32Array) {
  const R = 14;
  let from = t.slice();
  let to = new Float32Array(t.length);
  for (let pass = 0; pass < 6; pass++) {
    const step = pass % 2 ? N : 1, line = pass % 2 ? 1 : N;
    for (let c = 0; c < 3; c++)
      for (let j = 0; j < N; j++) {
        const start = c * N * N + j * line;
        const at = (i: number) => from[start + Math.max(0, Math.min(N - 1, i)) * step];
        let sum = 0;
        for (let i = -R; i <= R; i++) sum += at(i);
        for (let i = 0; i < N; i++) {
          to[start + i * step] = sum / (2 * R + 1);
          sum += at(i + R + 1) - at(i - R);
        }
      }
    [from, to] = [to, from];
  }
  return from;
}
/** The blurred photo with one square and its neighbors left sharp. */
function reveal(sharp: Float32Array, soft: Float32Array, col: number, row: number) {
  const cell = N / GRID;
  const x0 = Math.max(0, col - 1) * cell, x1 = Math.min(GRID, col + 2) * cell;
  const y0 = Math.max(0, row - 1) * cell, y1 = Math.min(GRID, row + 2) * cell;
  const u = soft.slice();
  for (let c = 0; c < 3; c++)
    for (let y = y0; y < y1; y++) {
      const at = (c * N + y) * N;
      u.set(sharp.subarray(at + x0, at + x1), at + x0);
    }
  return u;
}
const logit = (p: number) => Math.log(p / (1 - p));
const fill = (s: string, a: string | number, b: string | number = "") =>
  s.replace("{a}", String(a)).replace("{b}", String(b));

const ranked = (p: number[]) => [0, 1, 2, 3].sort((a, b) => p[b] - p[a]);
function verdict(p: number[], l: Lang): [string, string] {
  const order = ranked(p);
  const [first, second] = order;
  const shown = order.filter((k) => p[k] >= 0.5);
  const clear = 1 - p[first];
  if (Math.max(p[first], clear) < SURE) {
    const [a, b] = (
      [
        [p[first], symptoms[first].short[l]],
        [p[second], symptoms[second].short[l]],
        [clear, leaf.clear[l]],
      ] as [number, string][]
    ).sort((x, y) => y[0] - x[0]);
    return [
      leaf.unsure[l],
      fill((shown.length > 1 ? leaf.two : leaf.either)[l], a[1], b[1]) + " " + leaf.closer[l],
    ];
  }
  if (!shown.length) return [leaf.none[0][l], leaf.none[1][l]];
  const rest = shown.slice(1).map((k) => symptoms[k].short[l]);
  return [
    symptoms[first].name[l],
    symptoms[first].text[l] + (rest.length ? " " + fill(leaf.also[l], rest.join(leaf.and[l])) : ""),
  ];
}

type State = "idle" | "busy" | "unreadable" | "noLeaf" | "failed" | number[];
/** Checks a leaf photo in the browser and, on request, uncovers it area by area to find where the symptom shows. */
export function LeafDemo({ lang: l }: { lang: Lang }) {
  const [state, setState] = useState<State>("idle");
  const [sample, setSample] = useState(-1);
  const [part, setPart] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [search, setSearch] = useState<"off" | "run" | "done" | "stopped">("off");
  const [over, setOver] = useState(false);
  const photo = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  const last = useRef<Float32Array | null>(null);
  const image = useRef<ImageBitmap | null>(null);
  /** The square being checked: its center as a share of the photo, and how far it is zoomed in. */
  const frame = useRef({ x: 0.5, y: 0.5, zoom: 1 });
  const grip = useRef<{ x: number; y: number } | null>(null);
  const wait = useRef(0);
  const [zoom, setZoom] = useState(1);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const calls = turn;
    report = setPart;
    return () => {
      report = () => {};
      calls.current++;
      clearTimeout(wait.current);
      image.current?.close();
      image.current = null;
    };
  }, []);
  const check = async (source: Blob | Promise<Blob>, from = -1) => {
    const me = ++turn.current;
    const stale = () => me !== turn.current;
    clearTimeout(wait.current);
    setSample(from);
    setSearch("off");
    setNote("");
    let blob: Blob;
    let img: ImageBitmap;
    try {
      // An example still has to download. Saying so at once keeps the old answer from lingering.
      if (source instanceof Promise) setState("busy");
      blob = await source;
    } catch {
      if (!stale()) setState("failed");
      return;
    }
    try {
      img = await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch {
      if (!stale()) setState("unreadable");
      return;
    }
    if (stale()) return img.close();
    image.current?.close();
    image.current = img;
    frame.current = { x: 0.5, y: 0.5, zoom: 1 };
    setZoom(1);
    setLoaded(true);
    draw();
    await analyse();
  };
  /** Keeps the square inside the photo and returns it in photo pixels. */
  const area = (img: ImageBitmap) => {
    const f = frame.current;
    const s = Math.max(1, Math.round(Math.min(img.width, img.height) / f.zoom));
    const keep = (v: number, size: number) => Math.min(1 - s / size / 2, Math.max(s / size / 2, v));
    f.x = keep(f.x, img.width);
    f.y = keep(f.y, img.height);
    return { s, x: Math.round(f.x * img.width - s / 2), y: Math.round(f.y * img.height - s / 2) };
  };
  const draw = () => {
    const img = image.current, view = photo.current;
    if (!img || !view) return;
    const { s, x, y } = area(img);
    const g = view.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.clearRect(0, 0, view.width, view.height);
    g.drawImage(img, x, y, s, s, 0, 0, view.width, view.height);
  };
  /** Shows the new square at once, and checks it when the hand has come to rest. */
  const reframe = (change: Partial<{ x: number; y: number; zoom: number }>) => {
    if (!image.current) return;
    turn.current++;
    Object.assign(frame.current, change);
    setZoom(frame.current.zoom);
    setSearch("off");
    setNote("");
    setState("busy");
    draw();
    clearTimeout(wait.current);
    wait.current = window.setTimeout(analyse, 450);
  };
  /** Moves the square by a share of its own width. */
  const pan = (dx: number, dy: number) => {
    const img = image.current;
    if (!img) return;
    const { s } = area(img);
    reframe({ x: frame.current.x + (dx * s) / img.width, y: frame.current.y + (dy * s) / img.height });
  };
  const analyse = async () => {
    const img = image.current;
    if (!img) return;
    const me = ++turn.current;
    const stale = () => me !== turn.current;
    // The model sees the same square that appears on screen.
    const { s, x, y } = area(img);
    const square = new OffscreenCanvas(s, s);
    square.getContext("2d")!.drawImage(img, x, y, s, s, 0, 0, s, s);
    const d = shrink(square);
    if (leafShare(d) < LEAFY) return setState("noLeaf");
    setState("busy");
    try {
      const m = await ready();
      if (stale()) return;
      const t = tensor(d);
      const a = await score(m, t);
      if (stale()) return;
      // The photo and its mirror image are averaged, as in the tests.
      const b = await score(m, mirror(t));
      if (stale()) return;
      last.current = t;
      setState(a.map((v, i) => (v + b[i]) / 2));
    } catch (e) {
      console.error(e);
      if (!stale()) setState("failed");
    }
  };
  const top = Array.isArray(state) ? ranked(state)[0] : 0;
  const find = async () => {
    const me = turn.current;
    const t = last.current;
    const g = map.current?.getContext("2d");
    if (!t || !g) return;
    setSearch("run");
    const gain: number[] = [];
    try {
      const m = await ready();
      const soft = blur(t);
      for (let i = 0; i < GRID * GRID; i++) {
        if (me !== turn.current) return;
        const x = i % GRID, y = Math.floor(i / GRID);
        setNote(fill(leaf.covering[l], i + 1, GRID * GRID));
        g.clearRect(0, 0, GRID, GRID);
        g.fillStyle = "rgba(5,13,10,.75)";
        g.fillRect(0, 0, GRID, GRID);
        g.clearRect(x - 1, y - 1, 3, 3);
        gain.push(logit((await score(m, reveal(t, soft, x, y)))[top]));
      }
      if (me !== turn.current) return;
      // A square counts by how clearly the symptom showed, on average, whenever it was sharp.
      const pull = gain.map((_, i) => {
        const near = gain.filter(
          (_, j) =>
            Math.abs((i % GRID) - (j % GRID)) < 2 && Math.abs(Math.floor(i / GRID) - Math.floor(j / GRID)) < 2,
        );
        return near.reduce((a, b) => a + b, 0) / near.length;
      });
      const high = Math.max(...pull), low = Math.min(...pull);
      g.clearRect(0, 0, GRID, GRID);
      pull.forEach((v, i) => {
        const k = (v - low) / (high - low || 1);
        g.fillStyle = `rgba(5,13,10,${0.75 * (1 - k ** 1.5)})`;
        g.fillRect(i % GRID, Math.floor(i / GRID), 1, 1);
      });
      setNote(fill(leaf.found[l], symptoms[top].short[l]));
      setSearch("done");
    } catch (e) {
      console.error(e);
      if (me !== turn.current) return;
      setNote(leaf.stopped[l]);
      setSearch("stopped");
    }
  };
  const [title, text] = Array.isArray(state) ? verdict(state, l) : leaf[state].map((c: Copy) => c[l]);
  const input = (label: Copy, camera: boolean) => (
    <label className={"btn" + (camera ? " only-touch" : " primary")}>
      <input
        type="file"
        accept="image/*"
        capture={camera ? "environment" : undefined}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) check(f);
        }}
      />
      {label[l]}
    </label>
  );
  return (
    <section className="leaf-demo" id="try" aria-labelledby="try-title">
      <h2 id="try-title">{leaf.heading[l]}</h2>
      <p className="hint">{leaf.privacy[l]}</p>
      <div className="leaf-work">
        <div>
          <div
            className={"leaf-photo" + (over ? " is-over" : "")}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const f = e.dataTransfer.files[0];
              if (f) check(f);
            }}
          >
            <canvas
              ref={photo}
              width={560}
              height={560}
              role="img"
              aria-label={leaf.photo[l]}
              hidden={!loaded}
              className={zoom > 1 ? "is-zoomed" : ""}
              onPointerDown={(e) => {
                if (zoom === 1 && e.pointerType !== "mouse") return;
                e.currentTarget.setPointerCapture(e.pointerId);
                grip.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                const from = grip.current;
                if (!from) return;
                const wide = e.currentTarget.clientWidth;
                const dx = (from.x - e.clientX) / wide, dy = (from.y - e.clientY) / wide;
                if (Math.hypot(dx, dy) < 0.008) return;
                grip.current = { x: e.clientX, y: e.clientY };
                pan(dx, dy);
              }}
              onPointerUp={() => (grip.current = null)}
              onPointerCancel={() => (grip.current = null)}
            />
            <canvas ref={map} width={GRID} height={GRID} aria-hidden="true" hidden={search === "off" || search === "stopped"} />
            {!loaded && <p>{leaf.drop[l]}</p>}
          </div>
          {loaded && (
            <div className="leaf-frame">
              <label>
                <span>{leaf.zoom[l]}</span>
                <input
                  type="range"
                  min={1}
                  max={ZOOM}
                  step={0.1}
                  value={zoom}
                  aria-valuetext={zoom.toFixed(1) + "×"}
                  onChange={(e) => reframe({ zoom: Number(e.target.value) })}
                />
              </label>
              <div role="group" aria-label={leaf.move[l]}>
                {([[-1, 0], [1, 0], [0, -1], [0, 1]] as const).map(([dx, dy], i) => (
                  <button
                    type="button"
                    key={i}
                    aria-label={leaf.moves[i][l]}
                    disabled={zoom === 1}
                    onClick={() => pan(dx / 5, dy / 5)}
                  >
                    <svg viewBox="0 0 12 12" aria-hidden="true" style={{ rotate: [180, 0, 270, 90][i] + "deg" }}>
                      <path d="M4 1h2v2h2v2h2v2H8v2H6v2H4z" />
                    </svg>
                  </button>
                ))}
              </div>
              <p className="hint">{leaf.frame[l]}</p>
            </div>
          )}
          <div className="actions">
            {input(leaf.choose, false)}
            {input(leaf.camera, true)}
            {Array.isArray(state) && state[top] >= 0.5 && search !== "done" && (
              <button type="button" className="btn" disabled={search === "run"} onClick={find}>
                {leaf.find[l]}
              </button>
            )}
          </div>
          <p className="hint" aria-live={search === "run" ? "off" : "polite"}>
            {note}
          </p>
        </div>
        <div>
          <div className="leaf-answer" aria-live="polite">
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
          {part !== null && <progress max={1} value={part} aria-label={leaf.loading[l]} />}
          {Array.isArray(state) && (
            <dl className="leaf-scores">
              {ranked(state).map((k) => (
                <div key={k} className={state[k] >= 0.5 ? "is-top" : ""}>
                  <dt>{symptoms[k].name[l]}</dt>
                  <dd>{Math.round(state[k] * 100)}%</dd>
                  <dd className="bar" aria-hidden="true">
                    <i style={{ transform: `scaleX(${state[k]})` }} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <h3 className="leaf-try">{leaf.examples[l]}</h3>
          <div className="leaf-samples">
            {samples.map((s, i) => (
              <button
                type="button"
                key={s.file}
                aria-pressed={i === sample}
                onClick={() =>
                  check(
                    fetch(HOME + "contoh/" + s.file + ".jpg").then((r) => {
                      if (!r.ok) throw new Error("sample " + r.status);
                      return r.blob();
                    }),
                    i,
                  )
                }
              >
                <Image src={HOME + "contoh/" + s.file + ".jpg"} width={180} height={180} alt="" />
                <span>{s.name[l]}</span>
              </button>
            ))}
          </div>
          <p className="hint">{leaf.seen[l]}</p>
        </div>
      </div>
      <p className="leaf-advice">{leaf.advice[l]}</p>
    </section>
  );
}
export function LeafResults({ lang: l }: { lang: Lang }) {
  return (
    <div className="table-scroll">
      <table>
        <caption>{leaf.caption[l]}</caption>
        <thead>
          <tr>
            <th scope="col">{leaf.source[l]}</th>
            <th scope="col">{leaf.right[l]}</th>
          </tr>
        </thead>
        <tbody>
          {unseen.map(([name, v]) => (
            <tr key={name.en}>
              <th scope="row">{name[l]}</th>
              <td className="key">{v}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function LeafSources({ lang: l }: { lang: Lang }) {
  const list = (all: typeof dataSources) =>
    all.map((s, i) => (
      <span key={s.url}>
        {i > 0 && ", "}
        <a href={s.url}>{s.name}</a>
        {s.license && " (" + s.license + ")"}
      </span>
    ));
  return (
    <details className="leaf-credits">
      <summary>{leaf.credits[l]}</summary>
      <p>
        {leaf.creditPhotos[l]}
        {list(photoSources)}.
      </p>
      <p>
        {leaf.creditData[l]}
        {list(dataSources)}. {leaf.creditBase[l]}
      </p>
    </details>
  );
}
