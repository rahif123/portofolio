const COLORS: Record<string, string> = {
  k: "#14101a",
  r: "#e0352b",
  w: "#fff8e4",
  b: "#58b7e8",
  d: "#8a4f38",
  o: "#d98a3d",
  O: "#a85f28",
  y: "#ffd257",
  Y: "#e09a2a",
  p: "#8a6be0",
  h: "#4a2c22",
  s: "#f3bf92",
  g: "#4f9a4a",
  e: "#f6e3bd",
  E: "#d9b57c",
};
/** One character per pixel, 12 by 12. */
const ICONS: Record<string, string[]> = {
  home: [
    ".....kk.....",
    "....krrk....",
    "...krrrrk...",
    "..krrrrrrk..",
    ".krrrrrrrrk.",
    "kkkwwwwwwkkk",
    "..kwwwwwwk..",
    "..kwbbwddk..",
    "..kwbbwddk..",
    "..kwwwwddk..",
    "..kwwwwddk..",
    "..kkkkkkkk..",
  ],
  work: [
    "............",
    "....kkkk....",
    "...kk..kk...",
    ".kkkkkkkkkk.",
    "koooooooooOk",
    "koooooooooOk",
    "kooooyyoooOk",
    "kkkkkyykkkkk",
    "koooooooooOk",
    "koooooooooOk",
    "kOOOOOOOOOOk",
    ".kkkkkkkkkk.",
  ],
  game: [
    "............",
    "............",
    ".kkkk..kkkk.",
    "kppppkkppppk",
    "kpwppppppypk",
    "kwwwppppyprk",
    "kpwppppppbpk",
    "kppppppppppk",
    "kpppkkkkpppk",
    "kppk....kppk",
    ".kk......kk.",
    "............",
  ],
  about: [
    "...kkkkkk...",
    "..khhhhhhk..",
    ".khhhhhhhhk.",
    ".khhsssshhk.",
    ".khsksskshk.",
    ".kssssssssk.",
    "..kssrrssk..",
    "...kssssk...",
    "..kggssggk..",
    ".kggggggggk.",
    "kggggggggggk",
    "kkkkkkkkkkkk",
  ],
  skills: [
    ".....kk.....",
    "....kyyk....",
    "....kyyk....",
    "kkkkyyyykkkk",
    "kyyywyyyyyyk",
    ".kyywyyyyyk.",
    "..kyyyyyyk..",
    "..kyyyyyyk..",
    ".kyyyYYyyyk.",
    ".kyyYkkYyyk.",
    "kyYkk..kkYyk",
    "kkk......kkk",
  ],
  contact: [
    "............",
    "kkkkkkkkkkkk",
    "kkeeeeeeeekk",
    "kekeeeeeekek",
    "keekeeeekeek",
    "keeekrrkeeek",
    "keeeerreeeek",
    "keeeeeeeeeek",
    "keeeeeeeeeek",
    "kEEEEEEEEEEk",
    "kkkkkkkkkkkk",
    "............",
  ],
  archive: [
    "............",
    "kkkkkkkkkkkk",
    "koooooooooOk",
    "koooooooooOk",
    "kkkkkkkkkkkk",
    ".kooowwoook.",
    ".kooowwoook.",
    ".koooooooOk.",
    ".koooooooOk.",
    ".kOOOOOOOOk.",
    ".kkkkkkkkkk.",
    "............",
  ],
  achievements: [
    "..kkkkkkkk..",
    "kkkyyyyyYkkk",
    "k.kyywyyYk.k",
    "k.kyywyyYk.k",
    ".kkyywyyYkk.",
    "..kyyyyyYk..",
    "...kyyyYk...",
    "....kyYk....",
    ".....kk.....",
    "....kyYk....",
    "...kyyyYk...",
    "...kkkkkk...",
  ],
};
export function NavIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {};
  ICONS[name]?.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g))
      paths[run[1]] =
        (paths[run[1]] ?? "") +
        `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`;
  });
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" shapeRendering="crispEdges">
      {Object.entries(paths).map(([c, d]) => (
        <path key={c} fill={COLORS[c]} d={d} />
      ))}
    </svg>
  );
}
