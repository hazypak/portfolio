/**
 * The systems with no public page to show: two diagrams drawn from their own
 * descriptions, and this site's security headers as a terminal prints them.
 */
import { MacWindow } from "@/components/MacWindow";
import { groups, type PortfolioProject } from "@/data/portfolio";
import { siteHeaders } from "@/data/siteHeaders";
import { useInView } from "@/hooks/useInView";

const LANES = [70, 170, 270] as const;

function AgentDiagram() {
  const [ref, inView] = useInView<SVGSVGElement>();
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
      data-run={inView || undefined}
      ref={ref}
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

const STEPS = [
  ["Schedule", "starts in the cloud"],
  ["Generate", "short-form video"],
  ["Render", "no manual step"],
  ["Publish", "straight from the pipeline"],
] as const;

function PipelineRun() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div className="run" data-run={inView || undefined} ref={ref}>
      <ol>
        {STEPS.map(([step, note], i) => (
          <li key={step} style={{ "--step": i } as React.CSSProperties}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="12" pathLength={1} r="10" />
              <path d="m7.5 12.5 3 3 6-6.5" pathLength={1} />
            </svg>
            <span className="run__step">{step}</span>
            <span className="run__note">{note}</span>
          </li>
        ))}
      </ol>
      <p className="run__aside">
        Alongside it: automated e-commerce order processing
      </p>
    </div>
  );
}

/** Keeps words such as "open-weight" on one line. */
const unbroken = (text: string) =>
  text.split(/(\w+-\w+)/).map((part, i) =>
    i % 2 ? (
      <span className="nowrap" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );

function Description({ project }: { project: PortfolioProject }) {
  return (
    <div className="system__text">
      <h3>{project.title}</h3>
      <p>{unbroken(project.summary)}</p>
      <p className="system__meta">
        {project.kind}. My role: {project.role.toLowerCase()}.
        {project.href ? "" : " It runs privately, so there is no page to open."}
      </p>
    </div>
  );
}

export function Systems() {
  const group = groups[0]!;
  const [site, agents, content] = group.projects as readonly [
    PortfolioProject,
    PortfolioProject,
    PortfolioProject,
  ];

  return (
    <section aria-labelledby="systems-heading" className="systems" id="systems">
      <div className="wrap">
        <div className="section__head">
          <h2 id="systems-heading">{group.title}</h2>
          <p>{group.description}</p>
        </div>
        <div className="systems__pair">
          <article className="system">
            <MacWindow title="Agent network">
              <AgentDiagram />
            </MacWindow>
            <Description project={agents} />
          </article>
          <article className="system">
            <MacWindow title="Content pipeline">
              <PipelineRun />
            </MacWindow>
            <Description project={content} />
          </article>
        </div>
        <article className="system system--wide">
          <Description project={site} />
          <MacWindow className="terminal" title="hazqeel, zsh">
            {/* Scrolls sideways on small screens, so it must be focusable. */}
            <pre aria-label="Security headers of this site" role="region" tabIndex={0}>
              <code>
                <span className="terminal__prompt">$</span> curl -I https://hazqeel.vercel.app
                {siteHeaders.map(([name, value]) => (
                  <span className="terminal__line" key={name}>
                    <span className="terminal__key">{name}:</span> {value}
                  </span>
                ))}
                <span className="terminal__line">
                  <span className="terminal__prompt">$</span>{" "}
                  <span aria-hidden="true" className="terminal__caret" />
                </span>
              </code>
            </pre>
          </MacWindow>
        </article>
      </div>
    </section>
  );
}
