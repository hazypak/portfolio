/** Original drawings for the Studio panels. Each rests on a finished frame. */
import type { studio } from "@/data/portfolio";

const step = (i: number) => ({ "--step": i }) as React.CSSProperties;

/** A block in an isometric world: x runs right, y runs left, z is up. */
function Block({ at, size, tone }: { at: readonly number[]; size: readonly number[]; tone: string }) {
  const [x = 0, y = 0, z = 0] = at;
  const [w = 1, d = 1, h = 1] = size;
  const p = (a: number, b: number, c: number) =>
    `${((a - b) * 26).toFixed(1)},${((a + b) * 15 - c * 30).toFixed(1)}`;
  return (
    <g className={`block block--${tone}`}>
      <polygon points={[p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)].join(" ")} />
      <polygon points={[p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)].join(" ")} />
      <polygon points={[p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)].join(" ")} />
    </g>
  );
}

/** An obstacle course: Bit, as a block, hops up the platforms to the flag. */
function Course() {
  return (
    <svg
      aria-label="Bit on a course of floating blocks that climbs to a flag"
      className="art art--course"
      role="img"
      viewBox="-215 -244 430 364"
    >
      <g className="bob" style={step(3)}>
        <Block at={[0.4, -6.4, 3.7]} size={[2.4, 2.4, 0.5]} tone="ice" />
        <path className="pole" d="M176.8 -180.0v-52" />
        <path className="flag" d="M176.8 -233.0l32 11-32 11z" />
      </g>
      <g className="bob" style={step(2)}>
        <Block at={[-0.4, -3.3, 2.6]} size={[1.8, 1.8, 0.5]} tone="mid" />
      </g>
      <g className="bob" style={step(1)}>
        <Block at={[-0.6, -0.1, 1.3]} size={[1.8, 1.8, 0.5]} tone="ice" />
      </g>
      <g className="bob" style={step(0)}>
        <Block at={[-1.9, 3.1, 0]} size={[3.2, 3.2, 0.9]} tone="mid" />
        <g className="hop">
          <Block at={[-1.0, 4.0, 0.9]} size={[1.4, 1.4, 1.3]} tone="bit" />
          <path className="face" d="M-161.2 10.5L-135.2 25.5L-135.2 45.0L-161.2 30.0z" />
          <path className="eye" d="M-154.7 18.8L-154.7 29.3M-141.7 26.3L-141.7 36.8" />
          <path className="pole" d="M-130.0 0.0v-14" />
          <circle className="tip" cx="-130.0" cy="-17.0" r="4.5" />
        </g>
      </g>
    </svg>
  );
}

/** A game screen: health, a small map and a row of slots. */
function Hud() {
  return (
    <svg
      aria-label="A game screen with a health bar, a small map and five item slots"
      className="art art--hud"
      role="img"
      viewBox="0 0 480 320"
    >
      <rect className="hud__sky" height="320" rx="16" width="480" />
      <path className="hud__far" d="M0 214 78 150l60 46 74-82 92 96 58-44 118 86v68H0z" />
      <path className="hud__near" d="M0 262c90-34 170-26 248-6s160 14 232-14v62a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16z" />
      <rect className="hud__glass" height="46" rx="12" width="196" x="20" y="20" />
      <path className="hud__heart" d="M46 53c-9-7-13-11-13-16a6.5 6.5 0 0 1 13-2.500A6.5 6.5 0 0 1 59 37c0 5-4 9-13 16z" />
      <rect className="hud__track" height="12" rx="6" width="130" x="70" y="37" />
      <rect className="hud__health" height="12" rx="6" width="130" x="70" y="37" />
      <circle className="hud__glass" cx="422" cy="58" r="38" />
      <path className="hud__road" d="M394 72c18-4 14-24 30-28s16 10 28 6" />
      <circle className="hud__you" cx="424" cy="44" r="5" />
      <rect className="hud__glass" height="62" rx="14" width="286" x="97" y="242" />
      {[0, 1, 2, 3, 4].map(i => (
        <rect className="hud__slot" height="46" key={i} rx="9" width="46" x={105 + i * 56} y="250" />
      ))}
      <rect className="hud__pick" height="46" rx="9" width="46" x="105" y="250" />
      <g className="hud__items">
        <path d="m117 284 20-20m-17 10 7 7" />
        <path d="M186 262l-10 13h8l-3 11 11-14h-8z" />
        <path d="M240 262l11 4v7c0 7-5 11-11 13-6-2-11-6-11-13v-7z" />
        <path d="M288 266h16v14h-16zM288 273h16M296 266v14" />
        <path d="M344 268a5 5 0 1 0 .1 0M348 272h16M359 272v6" />
      </g>
    </svg>
  );
}

const SHARDS = Array.from({ length: 16 }, (_, i) => ({
  turn: i * 22.5 + (i % 3) * 5,
  from: 50 + (i % 3) * 14,
  length: 34 + ((i * 7) % 5) * 10,
}));

/** One hit, frozen as its rings and shards fly out. */
function Burst() {
  return (
    <svg
      aria-label="A burst of light with rings and shards flying outwards"
      className="art art--burst"
      role="img"
      viewBox="-200 -160 400 320"
    >
      <defs>
        <radialGradient id="burst-core">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#e9d1d2" />
          <stop offset="1" stopColor="#9b3c4c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="burst__ring burst__ring--broken" pathLength={100} r="134" style={step(1)} />
      <circle className="burst__ring" r="84" style={step(0)} />
      {SHARDS.map(({ turn, from, length }, i) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <path className="burst__shard" d={`M${from} 0l${length * 0.7}-4.5 ${length * 0.3} 4.5-${length * 0.3} 4.500z`} style={step(i % 4)} />
          <rect className="burst__bit" height="5" style={step(i % 4)} width="5" x={from + length + 16} y="-2.5" />
        </g>
      ))}
      <circle className="burst__core" fill="url(#burst-core)" r="70" />
    </svg>
  );
}

/** A video editor: the prompt, the picture it makes and the timeline. */
function Edit() {
  return (
    <svg
      aria-label="A video editor with a prompt, the picture made from it and a timeline"
      className="art art--edit"
      role="img"
      viewBox="0 0 480 320"
    >
      <clipPath id="edit-frame">
        <rect height="176" rx="12" width="480" />
      </clipPath>
      <g clipPath="url(#edit-frame)">
        <rect fill="#f3e9d2" height="176" width="480" />
        <g className="edit__pan">
          <circle cx="306" cy="84" fill="#fffaf0" r="34" />
          <path d="M-40 128 60 74l78 46 96-70 110 78 86-38 120 50v40H-40z" fill="#8fc0c2" />
          <path d="M-40 142c80-22 150-12 230-6s190 6 330-14v60H-40z" fill="#2f7f87" />
          <path d="M150 130h52l-9 13h-34zM175 128V92l22 30z" fill="#fff" />
        </g>
      </g>
      <rect fill="#0a3f46" height="32" rx="16" width="292" x="14" y="130" />
      <text className="edit__prompt" x="30" y="151">
        A small boat at sunrise, slow pan
      </text>
      <g className="edit__clips">
        <rect height="34" width="136" x="0" y="196" />
        <rect height="34" width="196" x="142" y="196" />
        <rect height="34" width="136" x="344" y="196" />
        <rect className="edit__text" height="22" width="150" x="60" y="240" />
        <rect className="edit__text" height="22" width="120" x="260" y="240" />
      </g>
      <path
        className="edit__sound"
        d={Array.from({ length: 60 }, (_, i) => {
          const h = 4 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 13;
          return `M${4 + i * 8} ${(292 - h).toFixed(1)}v${(h * 2).toFixed(1)}`;
        }).join("")}
      />
      <g className="edit__head">
        <path d="M300 190v124" />
        <path className="edit__grip" d="M292 184h16v9l-8 8-8-8z" />
      </g>
    </svg>
  );
}

export const drawings: Record<(typeof studio)[number]["id"], () => React.JSX.Element> = {
  "roblox-games": Course,
  "game-ui": Hud,
  vfx: Burst,
  "ai-videos": Edit,
};
