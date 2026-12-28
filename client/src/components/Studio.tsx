/**
 * What he makes besides websites, as big coloured windows that slide in from
 * the left and the right and pile up. Sticking is CSS; the slide follows the
 * scroll in browsers that support it, and elsewhere the windows just stack.
 */
import { TrafficLights } from "@/components/MacWindow";
import { drawings } from "@/components/StudioDrawings";
import { studio } from "@/data/portfolio";
import { useReplay } from "@/hooks/useReplay";

function Panel({ item }: { item: (typeof studio)[number] }) {
  const replay = useReplay<HTMLElement>();
  const Drawing = drawings[item.id];
  return (
    <article aria-labelledby={`${item.id}-title`} className="panel" data-tone={item.id} {...replay}>
      <div className="panel__bar">
        <TrafficLights />
      </div>
      <div className="panel__body">
        <div className="panel__text">
          <h3 id={`${item.id}-title`}>{item.title}</h3>
          <p>{item.text}</p>
        </div>
        <Drawing />
      </div>
    </article>
  );
}

export function Studio() {
  return (
    <section aria-labelledby="studio-heading" className="section studio" id="studio">
      <div className="wrap section__head">
        <h2 id="studio-heading">Games, effects and videos</h2>
        <p>
          I&apos;m also a Roblox developer, a VFX artist and an interface designer, and
          I make videos with AI.{" "}
          <a className="link" href="#contact">
            Ask me for one
          </a>
          .
        </p>
      </div>
      <ol className="wrap stack">
        {studio.map((item, i) => (
          <li data-site={item.id} key={item.id} style={{ "--i": i } as React.CSSProperties}>
            <Panel item={item} />
          </li>
        ))}
      </ol>
    </section>
  );
}
