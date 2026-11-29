/** Client roles as a quiet ledger, then the PBSMUN delegation beneath. */
import { Reveal } from "@/components/portfolio/Reveal";
import { SectionHeading } from "@/components/portfolio/SectionHeading";
import { engagements, mun } from "@/data/portfolio";

export function ExperienceSection() {
  return (
    <section
      aria-labelledby="experience-heading"
      className="scroll-mt-20 pt-24 sm:pt-32"
      id="experience"
    >
      <SectionHeading
        eyebrow="Experience"
        id="experience-heading"
        title="Who I build for"
      >
        The businesses and communities that run on systems I designed and still
        maintain.
      </SectionHeading>

      <ol className="surface divide-y divide-line">
        {engagements.map((item, index) => (
          <Reveal
            as="li"
            className="grid gap-1 px-6 py-6 sm:px-8 md:grid-cols-12 md:gap-8"
            delay={index * 0.05}
            key={item.org}
          >
            <div className="md:col-span-5">
              <p className="text-lg font-semibold tracking-[-0.015em]">
                {item.org}
              </p>
              <p className="mt-0.5 text-sm text-mist">
                {item.role}
                {item.location ? ` · ${item.location}` : ""}
              </p>
            </div>
            <p className="mt-2 text-pretty leading-relaxed text-frost/75 md:col-span-7 md:mt-0">
              {item.scope}
            </p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="mt-16 sm:mt-20">
        <article
          aria-labelledby="mun-title"
          className="surface grid gap-10 p-7 sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="eyebrow">
              Beyond code · {mun.conference} · {mun.date}
            </p>
            <h3
              className="mt-3 font-serif text-[2rem] font-normal leading-[1.08] tracking-[-0.02em] sm:text-[2.4rem]"
              id="mun-title"
            >
              {mun.role}
            </h3>
            <p className="mt-3 text-mist">
              {mun.committee}, {mun.conferenceFull}
            </p>
          </div>

          <div className="space-y-8 lg:col-span-7">
            <div>
              <h4 className="text-sm font-semibold">Agendas</h4>
              <ol className="mt-3 space-y-2 text-pretty leading-relaxed text-frost/80">
                {mun.agendas.map((agenda, i) => (
                  <li className="flex gap-3" key={agenda}>
                    <span className="w-4 shrink-0 text-sm font-medium tabular-nums text-glacier">
                      {i + 1}
                    </span>
                    {agenda}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4 className="text-sm font-semibold">What I did</h4>
              <ul className="mt-3 space-y-2 text-pretty leading-relaxed text-frost/80">
                {mun.work.map(item => (
                  <li className="flex gap-3" key={item}>
                    <span
                      aria-hidden="true"
                      className="mt-[0.7rem] h-1 w-1 shrink-0 rounded-full bg-glacier"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </Reveal>
    </section>
  );
}
