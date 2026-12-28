/**
 * A dark band that rises into the page as a soft, glowing curve. It holds a
 * plain grid of tiles: a name, one sentence and one small drawing that moves
 * when the tile comes on screen or the pointer enters it.
 */
import type { ReactNode } from "react";
import { groups, lighthouse } from "@/data/portfolio";
import { useReplay } from "@/hooks/useReplay";
import { formatDate } from "@/lib/format";
import { runInTerminal } from "@/lib/terminalEvent";

const LANES = [70, 170, 270] as const;

function AgentDiagram() {
  const paths = LANES.flatMap(y => [
    `M196 170C232 170 226 ${y} 262 ${y}`,
    `M366 ${y}C402 ${y} 396 170 432 170`,
  ]);
  const node = (x: number, y: number, w: number, label: string, tone = "") => (
    <g className={`node ${tone}`} key={`${x}-${y}`}>
      <rect height="44" rx="11" width={w} x={x} y={y - 22} />
      <text textAnchor="middle" x={x + w / 2} y={y + 5}>
        {label}
      </text>
    </g>
  );
  return (
    <svg
      aria-label="A task goes to a router, which shares it between agents. The agents call open-weight models through Ollama."
      className="diagram"
      role="img"
      viewBox="0 0 560 340"
    >
      {["M82 170H110", ...paths].map(d => (
        <path className="diagram__wire" d={d} key={d} />
      ))}
      {["M82 170H110", ...paths].map((d, i) => (
        <path
          className="diagram__pulse"
          d={d}
          key={d}
          pathLength={100}
          style={{ "--step": i === 0 ? 0 : i % 2 === 1 ? 1 : 2 } as React.CSSProperties}
        />
      ))}
      {node(10, 170, 72, "Task")}
      {node(110, 170, 86, "Router", "node--accent")}
      {LANES.map(y => node(262, y, 104, "Agent"))}
      {node(432, 170, 118, "Ollama")}
      <text className="diagram__note" textAnchor="middle" x="491" y="216">
        open-weight
      </text>
      <text className="diagram__note" textAnchor="middle" x="491" y="234">
        models
      </text>
    </svg>
  );
}

const STEPS = ["Schedule", "Generate", "Render", "Publish"] as const;

function Pipeline() {
  return (
    <ol className="pipe">
      {STEPS.map((step, i) => (
        <li key={step} style={{ "--step": i } as React.CSSProperties}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" pathLength={1} r="10" />
            <path d="m7.5 12.5 3 3 6-6.5" pathLength={1} />
          </svg>
          {step}
        </li>
      ))}
    </ol>
  );
}

/** Three orders slide along; each gets its tick. */
function Orders() {
  return (
    <svg aria-hidden="true" className="orders" viewBox="0 0 200 84">
      <path className="orders__belt" d="M0 70h200" />
      {[0, 1, 2].map(i => (
        <g className="orders__box" key={i} style={{ "--step": 2 - i } as React.CSSProperties}>
          <rect height="42" rx="7" width="46" x={12 + i * 65} y="26" />
          <path d={`M${26 + i * 65} 47l7 7 12-13`} pathLength={1} />
        </g>
      ))}
    </svg>
  );
}

/** A request without a pass bounces off; the shackle clicks shut. */
function Lock() {
  return (
    <svg aria-hidden="true" className="lock" viewBox="0 0 200 84">
      <path className="lock__shackle" d="M84 40V26a16 16 0 0 1 32 0v14" />
      <rect height="42" rx="9" width="56" x="72" y="38" />
      <path className="lock__key" d="M100 54v10" />
    </svg>
  );
}

function Scores() {
  return (
    <div className="scores">
      <dl>
        {lighthouse.scores.map(([label, score]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <svg aria-hidden="true" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="35" />
                <circle
                  cx="40"
                  cy="40"
                  pathLength={100}
                  r="35"
                  strokeDasharray={`${score} 100`}
                />
              </svg>
              {score}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

interface TileProps {
  id?: string;
  title: string;
  text: ReactNode;
  size: string;
  children: ReactNode;
}

function Tile({ id, title, text, size, children }: TileProps) {
  return (
    <li className={`tile tile--${size}`} id={id} {...useReplay<HTMLLIElement>()}>
      <div className="tile__text">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {children}
    </li>
  );
}

export function Systems() {
  const group = groups[0]!;
  return (
    <section aria-labelledby="systems-heading" className="systems" id="systems">
      <div className="wrap">
        <div className="section__head">
          <h2 id="systems-heading">{group.title}</h2>
          <p>{group.description}</p>
        </div>
        <ul className="bento">
          <Tile
            id="agents"
            size="big"
            text="Local agents share out repetitive work and call open-weight models through Ollama."
            title="Agent networks"
          >
            <AgentDiagram />
          </Tile>
          <Tile
            id="pipelines"
            size="wide"
            text="Short videos made and posted by scheduled cloud jobs, with no manual step."
            title="Content pipelines"
          >
            <Pipeline />
          </Tile>
          <Tile size="small" text="E-commerce orders, processed automatically." title="Order processing">
            <Orders />
          </Tile>
          <Tile
            size="small"
            text={
              <button className="link" onClick={() => runInTerminal("headers")} type="button">
                Show this site&apos;s security headers
              </button>
            }
            title="Locked down"
          >
            <Lock />
          </Tile>
          <Tile
            id="this-site"
            size="full"
            text={
              <>
                Pre-rendered React on Vercel, with no animation or game library. These are
                its Google Lighthouse scores out of 100 on a computer, measured on{" "}
                {formatDate(lighthouse.measured)}. Speed on a phone scored{" "}
                {lighthouse.phoneSpeed}.
              </>
            }
            title="This portfolio"
          >
            <Scores />
          </Tile>
        </ul>
      </div>
    </section>
  );
}
