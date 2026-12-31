import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HalfFloatType,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  NearestFilter,
  NeutralToneMapping,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Curve,
  type Material,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { nyaGlyphs } from "../content/nya-glyphs";

export type ModelKind = "chili" | "bottle" | "leaf" | "script" | "sick" | "cat" | "bubble" | "dumbbell";

/** A tube whose radius varies along the curve, with smooth analytic normals. */
function taper(
  curve: Curve<Vector3>,
  radius: (t: number, angle: number) => number,
  rows = 160,
  sides = 64,
) {
  const { normals, binormals, tangents } = curve.computeFrenetFrames(rows);
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const length = curve.getLength();
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const center = curve.getPointAt(t);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const r = radius(t, a);
      const slope =
        (radius(Math.min(1, t + 0.004), a) - radius(Math.max(0, t - 0.004), a)) /
        (0.008 * length);
      const out = normals[i]
        .clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(binormals[i], Math.sin(a));
      const p = center.clone().addScaledVector(out, r);
      const n = out.addScaledVector(tangents[i], -slope).normalize();
      position.push(p.x, p.y, p.z);
      normal.push(n.x, n.y, n.z);
      if (i < rows && j < sides) {
        const k = i * (sides + 1) + j;
        index.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  g.setIndex(index);
  return g;
}
const path = (...p: [number, number, number][]) =>
  new CatmullRomCurve3(p.map((v) => new Vector3(...v)));

function chili() {
  const g = new Group();
  const skin = new MeshPhysicalMaterial({
    color: "#c60d08",
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    side: DoubleSide,
  });
  const green = new MeshPhysicalMaterial({
    color: "#3f7a2a",
    roughness: 0.55,
    clearcoat: 0.3,
    side: DoubleSide,
  });
  const body = path([0, 1.35, 0], [0.05, 0.6, 0.02], [0.02, -0.4, 0.06], [-0.22, -1.3, 0.05], [-0.68, -2, -0.05]);
  g.add(
    new Mesh(
      taper(body, (t, a) => {
        const shoulder = Math.pow(Math.sin((Math.min(1, t / 0.24) * Math.PI) / 2), 0.7);
        const tip = Math.pow(Math.max(0, 1 - t), 0.62);
        const dents = 1 + 0.025 * Math.sin(a * 3 + t * 5) + 0.012 * Math.sin(a * 5 - t * 11);
        return 0.52 * (0.3 + 0.7 * shoulder) * tip * (1 + 0.16 * Math.sin(t * 3)) * dents;
      }, 220, 80),
      skin,
    ),
  );
  const cap = path([0, 1.54, 0], [0, 1.42, 0], [0.01, 1.22, 0]);
  g.add(
    new Mesh(
      taper(cap, (t, a) => 0.09 + 0.31 * Math.pow(t, 0.55) * (1 + 0.1 * t * t * Math.cos(a * 5)), 40, 80),
      green,
    ),
  );
  const stem = path([0, 1.5, 0], [0.02, 1.85, 0], [0.14, 2.2, 0.04], [0.4, 2.48, 0.06]);
  g.add(new Mesh(taper(stem, (t) => 0.085 + 0.045 * Math.pow(t, 6) + 0.05 * Math.pow(1 - t, 8), 60, 24), green));
  const end = new Mesh(new CylinderGeometry(0.128, 0.128, 0.02, 24), green);
  end.position.set(0.4, 2.48, 0.06);
  end.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), stem.getTangentAt(1));
  g.add(end);
  g.rotation.z = -0.62;
  return g;
}

function bottle() {
  const g = new Group();
  const pts: Vector2[] = [new Vector2(0, -1.86), new Vector2(0.5, -1.94), new Vector2(0.66, -1.92), new Vector2(0.75, -1.8)];
  for (let i = 0; i <= 120; i++) {
    const h = -1.7 + (i / 120) * 2.2;
    const label = h > -0.75 && h < 0.05;
    pts.push(new Vector2(label ? 0.73 : 0.76 - 0.045 * Math.pow(Math.sin((h + 1.7) * 9.5), 2), h));
  }
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    pts.push(new Vector2(0.25 + 0.5 * Math.pow(Math.cos((t * Math.PI) / 2), 1.1), 0.5 + t * 0.95));
  }
  pts.push(new Vector2(0.25, 1.52), new Vector2(0.33, 1.54), new Vector2(0.33, 1.6), new Vector2(0.25, 1.62), new Vector2(0.25, 1.75));
  const shell = new LatheGeometry(pts, 96);
  const pet = { color: "#7fb9c9", roughness: 0.08, clearcoat: 1, transparent: true, depthWrite: false } as const;
  const back = new Mesh(shell, new MeshPhysicalMaterial({ ...pet, opacity: 0.45, side: 1 }));
  const front = new Mesh(shell, new MeshPhysicalMaterial({ ...pet, opacity: 0.42, side: 0 }));
  back.renderOrder = 1;
  front.renderOrder = 3;
  const label = new Mesh(
    new CylinderGeometry(0.745, 0.745, 0.78, 96, 1, true),
    new MeshPhysicalMaterial({ color: "#17402b", roughness: 0.45, side: DoubleSide }),
  );
  label.position.y = -0.35;
  const stripe = new Mesh(
    new CylinderGeometry(0.75, 0.75, 0.13, 96, 1, true),
    new MeshPhysicalMaterial({ color: "#f3f5f1", roughness: 0.45, side: DoubleSide }),
  );
  stripe.position.y = -0.35;
  label.renderOrder = stripe.renderOrder = 2;
  const capShape: Vector2[] = [];
  for (const [x, z] of [[0, 2.02], [0.29, 2.02], [0.33, 1.98], [0.34, 1.64], [0, 1.64]]) capShape.push(new Vector2(x, z));
  const red = new MeshPhysicalMaterial({ color: "#c3201b", roughness: 0.4, clearcoat: 0.4, side: DoubleSide });
  g.add(back, front, label, stripe, new Mesh(new LatheGeometry(capShape, 64), red));
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const rib = new Mesh(new CylinderGeometry(0.014, 0.014, 0.28, 6), red);
    rib.position.set(Math.cos(a) * 0.338, 1.81, Math.sin(a) * 0.338);
    g.add(rib);
  }
  g.rotation.z = -0.38;
  return g;
}

const YELLOW = new Color("#d9b62e"), BROWN = new Color("#5a2a12"), PALE = new Color("#b98a5a");
/** Where the sick leaf is spotted: along, across, size. */
const SPOTS = [[0.3, 0.42, 0.24], [0.45, -0.5, 0.3], [0.58, 0.38, 0.27], [0.72, -0.3, 0.2], [0.2, -0.35, 0.16], [0.42, 0.72, 0.15], [0.8, 0.25, 0.15], [0.62, -0.75, 0.17]];
function leaf(sick = false) {
  const g = new Group();
  const L = 4.3;
  const half = (u: number) => 1.12 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.78)), 0.85) * (1 - 0.25 * u);
  const at = (u: number, v: number) => {
    const w = half(u) * v;
    const s = Math.abs(v);
    const vein = Math.cos((u * 1.12 - s * 0.16) * Math.PI * 2 * 9);
    return new Vector3(
      (u - 0.5) * L,
      0.5 * Math.sin(u * Math.PI) + 0.34 * s * s * half(u) * 1.2 - 0.05 * vein * s * (1.15 - s) - 0.35 * u * u,
      w,
    );
  };
  const R = 260, S = 90;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const dark = new Color("#1d5c33"), light = new Color("#6fa544"), c = new Color();
  for (let i = 0; i <= R; i++)
    for (let j = 0; j <= S; j++) {
      const u = i / R, v = (j / S) * 2 - 1, s = Math.abs(v);
      const p = at(u, v);
      pos.push(p.x, p.y, p.z);
      const vein = Math.pow(0.5 - 0.5 * Math.cos((u * 1.12 - s * 0.16) * Math.PI * 2 * 9 + Math.PI), 14);
      c.copy(dark).lerp(light, Math.min(1, 0.75 * vein * (1 - 0.5 * s) + 0.9 * Math.exp(-s * 26) + 0.12 * s));
      if (sick) {
        c.lerp(YELLOW, 0.35 * Math.max(0, Math.sin(u * 7 + v * 2.5)) * (1 - vein));
        for (const [a, b, r] of SPOTS) {
          const d = Math.hypot((u - a) * L, (v - b) * half(u)) / r;
          if (d < 1.35) c.copy(d < 0.45 ? PALE : d < 1 ? BROWN : YELLOW);
        }
      }
      col.push(c.r, c.g, c.b);
      if (i < R && j < S) {
        const k = i * (S + 1) + j;
        idx.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1);
      }
    }
  const blade = new BufferGeometry();
  blade.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  blade.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  blade.setIndex(idx);
  blade.computeVertexNormals();
  g.add(
    new Mesh(blade, new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, side: DoubleSide })),
  );
  const rib: [number, number, number][] = [[-L / 2 - 0.75, -0.28, 0.1], [-L / 2 - 0.35, -0.1, 0.03]];
  for (let i = 0; i <= 14; i++) {
    const p = at(i / 14, 0);
    rib.push([p.x, p.y, p.z]);
  }
  g.add(
    new Mesh(
      taper(path(...rib), (t) => 0.062 * (1 - t) + 0.008, 160, 16),
      new MeshPhysicalMaterial({ color: "#8fb85a", roughness: 0.5 }),
    ),
  );
  // The sick leaf turns its face to the viewer, so the spots stay readable.
  if (sick) g.rotation.set(1.25, 0, 0.8, "ZYX");
  else g.rotation.set(0.95, 0, 0.42);
  return g;
}

function script() {
  const g = new Group();
  const face = new MeshPhysicalMaterial({ color: "#d9962b", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const side = new MeshPhysicalMaterial({ color: "#7a4a12", roughness: 0.6 });
  const loader = new SVGLoader();
  nyaGlyphs.forEach((d, i) => {
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    const geo = new ExtrudeGeometry(
      paths.flatMap((p) => SVGLoader.createShapes(p)),
      { depth: 190, bevelEnabled: true, bevelSize: 9, bevelThickness: 14, bevelSegments: 4, curveSegments: 14 },
    );
    geo.computeBoundingBox();
    const size = geo.boundingBox!.getSize(new Vector3());
    geo.center();
    const m = new Mesh(geo, [face, side]);
    m.scale.setScalar(Math.min(1.95 / size.x, 1.2 / size.y));
    m.position.set(i % 2 ? 1.2 : -1.2, i < 2 ? 1 : -1, 0);
    g.add(m);
  });
  return g;
}

const ORANGE = new Color("#e08a34"), STRIPE = new Color("#a5501c"), CREAM = new Color("#fbeed2");
/** An orange cat in mid-step, facing right. */
function cat() {
  const g = new Group();
  const fur = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.75 });
  const dark = new MeshPhysicalMaterial({ color: "#1c1512", roughness: 0.25 });
  const pink = new MeshPhysicalMaterial({ color: "#d9807a", roughness: 0.6 });
  const add = (geo: BufferGeometry, tint: (p: Vector3) => Color) => {
    const at = geo.getAttribute("position"), c = new Float32Array(at.count * 3), p = new Vector3();
    for (let i = 0; i < at.count; i++) tint(p.fromBufferAttribute(at, i)).toArray(c, i * 3);
    geo.setAttribute("color", new BufferAttribute(c, 3));
    g.add(new Mesh(geo, fur));
  };
  const round = (t: number) => Math.pow(Math.max(0, 1 - Math.pow(2 * t - 1, 6)), 0.5);
  add(
    taper(path([-1.55, 0.42, 0], [-0.8, 0.52, 0], [0.2, 0.4, 0], [1, 0.52, 0], [1.4, 0.75, 0], [1.75, 1.15, 0]), (t) => (0.55 - 0.09 * Math.sin(t * Math.PI)) * round(t)),
    (p) => (p.y < 0.13 || p.x > 1.32 - 0.5 * (0.5 - p.y) ? CREAM : Math.sin(p.x * 7.5 + p.y) > 0.55 ? STRIPE : ORANGE),
  );
  add(
    taper(path([-1.4, 0.6, 0], [-1.95, 0.95, 0], [-2.1, 1.6, 0], [-1.85, 2.2, 0], [-1.45, 2.4, 0]), (t) => (0.17 - 0.03 * t) * Math.sqrt(Math.min(1, (1 - t) * 14))),
    (p) => (Math.sin(p.y * 11) > 0.3 ? STRIPE : ORANGE),
  );
  const leg = (z: number, ...p: [number, number][]) => {
    const thick = p.length === 5;
    add(
      taper(path(...p.map(([x, y]): [number, number, number] => [x, y, z])), (t) => (thick ? 0.36 - 0.42 * Math.min(t, 0.5) : 0.27 - 0.2 * Math.min(t, 0.5)) * Math.sqrt(Math.min(1, t * 12, (1 - t) * 14))),
      (v) => (v.y < -0.42 ? CREAM : ORANGE),
    );
  };
  leg(0.27, [-1.1, 0.35], [-0.95, -0.2], [-1.4, -0.62], [-1.5, -1.12], [-1.2, -1.2]);
  leg(-0.27, [-1.1, 0.35], [-0.65, -0.2], [-0.9, -0.65], [-0.75, -1.12], [-0.42, -1.2]);
  leg(0.25, [1, 0.35], [1.1, -0.3], [1.5, -0.8], [1.78, -0.88]);
  leg(-0.25, [1, 0.35], [0.9, -0.35], [0.72, -1.1], [0.98, -1.2]);
  const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) =>
    new SphereGeometry(r, 48, 32).scale(sx, sy, sz).translate(x, y, z);
  add(ball(0.56, 1.85, 1.32, 0, 1, 0.92, 1), (p) =>
    p.x > 2.05 && p.y < 1.25 ? CREAM : p.y > 1.5 && Math.sin(p.z * 17 + 1.57) > 0.45 ? STRIPE : ORANGE,
  );
  add(ball(0.24, 2.27, 1.14, 0, 1, 0.75, 1.25), () => CREAM);
  for (const s of [-1, 1]) {
    add(new ConeGeometry(0.23, 0.46, 24).rotateX(s * 0.32).translate(1.72, 1.92, s * 0.32), () => ORANGE);
    g.add(new Mesh(new ConeGeometry(0.13, 0.32, 24).rotateX(s * 0.32).translate(1.84, 1.88, s * 0.32), pink));
    g.add(new Mesh(ball(0.1, 2.3, 1.42, s * 0.25, 0.7, 1.15, 0.9), dark));
  }
  g.add(new Mesh(ball(0.07, 2.5, 1.24, 0, 0.8, 0.7, 1.3), pink));
  return g;
}

/** Tsumii's speech bubble: three waiting dots and an annoyed mark. */
function bubble() {
  const g = new Group();
  const shell = new MeshPhysicalMaterial({ color: "#8d6fd6", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const white = new MeshPhysicalMaterial({ color: "#fff6e6", roughness: 0.5 });
  const red = new MeshPhysicalMaterial({ color: "#d8262c", roughness: 0.45, clearcoat: 0.4 });
  const w = 1.75, h = 1.05, r = 0.55;
  const s = new Shape();
  s.moveTo(-w + r, h);
  s.lineTo(w - r, h).quadraticCurveTo(w, h, w, h - r);
  s.lineTo(w, -h + r).quadraticCurveTo(w, -h, w - r, -h);
  s.lineTo(-0.1, -h).lineTo(-0.95, -h - 0.85).lineTo(-0.85, -h);
  s.lineTo(-w + r, -h).quadraticCurveTo(-w, -h, -w, -h + r);
  s.lineTo(-w, h - r).quadraticCurveTo(-w, h, -w + r, h);
  const body = new ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 5, curveSegments: 16 });
  g.add(new Mesh(body.translate(0, 0, -0.22), shell));
  for (const x of [-0.85, 0, 0.85])
    g.add(new Mesh(new SphereGeometry(0.27, 32, 24).scale(1, 1, 0.6).translate(x, 0, 0.42), white));
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const corner = path([x * 0.5, y * 0.16, 0], [x * 0.2, y * 0.2, 0], [x * 0.16, y * 0.5, 0]);
      const mark = new Mesh(taper(corner, (t) => 0.1 * Math.sqrt(Math.min(1, t * 12, (1 - t) * 12)), 40, 20), red);
      mark.position.set(1.95, 1.2, 0.35);
      g.add(mark);
    }
  return g;
}

/** A blue dumbbell with hexagonal heads, for the training app. */
function dumbbell() {
  const g = new Group();
  const head = new MeshPhysicalMaterial({ color: "#1f63ff", roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const rim = new MeshPhysicalMaterial({ color: "#152a5c", roughness: 0.5, clearcoat: 0.4 });
  const steel = new MeshPhysicalMaterial({ color: "#d5deee", roughness: 0.3, metalness: 0.75 });
  const across = (r: number, long: number, x: number, sides: number) =>
    new CylinderGeometry(r, r, long, sides).rotateZ(Math.PI / 2).translate(x, 0, 0);
  g.add(new Mesh(across(0.2, 2.4, 0, 32), steel));
  for (const s of [-1, 1]) {
    g.add(new Mesh(across(0.42, 0.2, s * 0.86, 32), steel));
    g.add(new Mesh(across(1.16, 0.62, s * 1.3, 6), head));
    g.add(new Mesh(across(0.9, 0.42, s * 1.8, 6), rim));
    g.add(new Mesh(across(0.3, 0.16, s * 2.06, 32), steel));
  }
  g.rotation.z = 0.42;
  return g;
}

const build = { bubble, dumbbell, cat,  chili, bottle, leaf: () => leaf(), script, sick: () => leaf(true) };
const view: Record<ModelKind, { yaw: number; pitch: number; swing: number; zoom: number }> = {
  bubble: { yaw: -0.35, pitch: 0.08, swing: 0.8, zoom: 8.2 },
  dumbbell: { yaw: -0.6, pitch: 0.22, swing: 0.9, zoom: 7.6 },
  cat: { yaw: -0.5, pitch: 0.1, swing: 0.7, zoom: 8.6 },
  chili: { yaw: -0.35, pitch: 0.12, swing: 1.5, zoom: 7.6 },
  bottle: { yaw: 0.3, pitch: 0.16, swing: 0.9, zoom: 8 },
  leaf: { yaw: -0.3, pitch: 0.1, swing: 0.8, zoom: 9 },
  sick: { yaw: -0.15, pitch: 0.05, swing: 0.9, zoom: 7.8 },
  script: { yaw: -0.42, pitch: 0.16, swing: 0.75, zoom: 8.3 },
};

/** Turns the small render into a sprite: few tones, hard edges, dark outline. */
const spriteShader = {
  vertexShader: "varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `
    uniform sampler2D image;
    uniform vec2 size;
    varying vec2 at;
    float solid(vec2 o) { return step(0.3, texture2D(image, at + o / size).a); }
    void main() {
      vec4 c = texture2D(image, at);
      if (c.a < 0.3) {
        float edge = max(max(solid(vec2(1.0, 0.0)), solid(vec2(-1.0, 0.0))), max(solid(vec2(0.0, 1.0)), solid(vec2(0.0, -1.0))));
        gl_FragColor = vec4(0.07, 0.15, 0.1, 1.0) * edge;
        return;
      }
      gl_FragColor = vec4(c.rgb / c.a, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float light = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
      float checker = mod(floor(at.x * size.x) + floor(at.y * size.y), 2.0) - 0.5;
      float tone = floor(light * 6.0 + 0.5 + checker * 0.3) / 6.0;
      gl_FragColor.rgb *= max(tone, 0.12) / max(light, 0.01);
    }`,
};

/** Draws one model. Scrolling turns it slightly; dragging turns it freely. */
export function mount(canvas: HTMLCanvasElement, kind: ModelKind, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(1);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.7;
  const key = new DirectionalLight("#ffffff", 2.2);
  key.position.set(3, 5, 6);
  scene.add(key);
  const turn = new Group();
  const model = build[kind]();
  const holder = new Group();
  holder.add(model);
  holder.position.copy(new Box3().setFromObject(model).getCenter(new Vector3())).negate();
  turn.add(holder);
  scene.add(turn);
  const camera = new PerspectiveCamera(33, 1, 0.1, 50);
  const v = view[kind];
  const small = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  const sprite = new ShaderMaterial({
    ...spriteShader,
    uniforms: { image: { value: small.texture }, size: { value: new Vector2(1, 1) } },
  });
  const screen = new Scene();
  screen.add(new Mesh(new PlaneGeometry(2, 2), sprite));
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let dragYaw = 0, dragPitch = 0, yaw = v.yaw, pitch = v.pitch;
  let frame = 0, visible = true;
  const target = () => {
    if (still) return v.yaw + dragYaw;
    const r = canvas.getBoundingClientRect();
    const across = (r.top + r.height / 2) / window.innerHeight - 0.5;
    return v.yaw + dragYaw - Math.max(-1, Math.min(1, across)) * v.swing;
  };
  const draw = () => {
    frame = 0;
    const ty = target(), tp = v.pitch + dragPitch;
    yaw += (ty - yaw) * (still ? 1 : 0.16);
    pitch += (tp - pitch) * (still ? 1 : 0.16);
    turn.rotation.set(pitch, yaw, 0);
    renderer.setRenderTarget(small);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, flat);
    if (Math.abs(ty - yaw) + Math.abs(tp - pitch) > 0.001) wake();
  };
  const wake = () => {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    // One art pixel covers 4 CSS pixels, or 3 on phones, like the scenery.
    const px = window.innerWidth > 760 ? 4 : 3;
    const across = Math.round(w / px), down = Math.round(h / px);
    renderer.setSize(across, down, false);
    small.setSize(across, down);
    sprite.uniforms.size.value.set(across, down);
    camera.aspect = w / h;
    camera.position.z = v.zoom * Math.max(1, 1.25 / camera.aspect);
    camera.updateProjectionMatrix();
    wake();
  };
  let from: [number, number] | null = null;
  const down = (e: PointerEvent) => {
    from = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!from) return;
    dragYaw += (e.clientX - from[0]) * 0.011;
    dragPitch = Math.max(-0.9, Math.min(0.9, dragPitch + (e.clientY - from[1]) * 0.007));
    from = [e.clientX, e.clientY];
    wake();
  };
  const up = () => {
    from = null;
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  const sized = new ResizeObserver(resize);
  seen.observe(canvas);
  sized.observe(canvas);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  if (!still) window.addEventListener("scroll", wake, { passive: true });
  resize();
  yaw = target();
  draw();
  /** Dims the scene for a stormy night and brightens it when lightning strikes. */
  const light = (flash: number, night: boolean) => {
    key.intensity = night ? 1.5 + 4 * flash : 2.2;
    scene.environmentIntensity = night ? 0.5 + 0.9 * flash : 0.7;
    wake();
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    seen.disconnect();
    sized.disconnect();
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    window.removeEventListener("scroll", wake);
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      ([] as Material[]).concat(o.material).forEach((m) => m.dispose());
    });
    env.dispose();
    small.dispose();
    sprite.dispose();
    renderer.dispose();
  };
  return { light, stop };
}
