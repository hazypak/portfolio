/** The PBSMUN delegation, with its placard. */
import { Wallpaper } from "@/components/Wallpaper";
import { mun } from "@/data/portfolio";

export function Experience() {
  return (
    <section aria-labelledby="experience-heading" className="section" id="experience">
      <div className="wrap">
        <div className="section__head">
          <h2 id="experience-heading">Model United Nations</h2>
          <p>
            {mun.committee} at {mun.conference}, the {mun.conferenceFull}, in {mun.date}.
          </p>
        </div>

        <article aria-labelledby="mun-title" className="mun">
          <div className="mun__intro">
            <div aria-hidden="true" className="placard">
              <Wallpaper id="mun-wave" />
              <div className="placard__face">
                <span>Croatia</span>
                <small>{mun.committee}</small>
              </div>
            </div>
            <h3 id="mun-title">{mun.role}</h3>
          </div>
          <div className="mun__detail">
            <h4>On the agenda</h4>
            <ol>
              {mun.agendas.map(agenda => (
                <li key={agenda}>{agenda}</li>
              ))}
            </ol>
            <h4>What I did</h4>
            <ul>
              {mun.work.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
