/** A group of projects as a calm two-up grid of cards. */
import { ArrowUpRight, Lock } from "lucide-react";
import { Reveal } from "@/components/portfolio/Reveal";
import { SectionHeading } from "@/components/portfolio/SectionHeading";
import type {
  PortfolioProject,
  ProjectGroup,
  ProjectSize,
} from "@/data/portfolio";

const spans: Record<ProjectSize, string> = {
  wide: "md:col-span-7",
  narrow: "md:col-span-5",
  full: "md:col-span-12",
};

function hostname(href: string) {
  return new URL(href).hostname.replace(/^www\./, "");
}

function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <article
      aria-labelledby={`${project.id}-title`}
      className="surface surface-link flex h-full flex-col p-7 sm:p-8"
    >
      <p className="eyebrow">{project.kind}</p>
      <h3
        className="card-title mt-3 text-balance text-2xl sm:text-[1.65rem]"
        id={`${project.id}-title`}
      >
        {project.title}
      </h3>
      <p className="mt-1 text-sm text-mist">{project.role}</p>
      <p className="mt-5 max-w-2xl text-pretty leading-relaxed text-frost/80">
        {project.summary}
      </p>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
        <ul aria-label="Scope" className="flex flex-wrap gap-1.5">
          {project.tags.map(tag => (
            <li className="chip" key={tag}>
              {tag}
            </li>
          ))}
        </ul>
        {project.href ? (
          <a
            aria-label={`Visit ${project.title} (opens in a new tab)`}
            className="text-link inline-flex items-center gap-1 text-sm font-medium"
            href={project.href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {hostname(project.href)}
            <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-sm text-mist">
            <Lock aria-hidden="true" size={13} /> Private
          </p>
        )}
      </div>
    </article>
  );
}

export function ProjectSection({ group }: { group: ProjectGroup }) {
  const headingId = `${group.id}-heading`;

  return (
    <section
      aria-labelledby={headingId}
      className="scroll-mt-20 pt-24 sm:pt-32"
      id={group.anchor}
    >
      <SectionHeading
        eyebrow={group.eyebrow}
        id={headingId}
        title={group.title}
      >
        {group.description}
      </SectionHeading>
      <div className="grid gap-4 md:grid-cols-12 md:gap-5">
        {group.projects.map((project, index) => (
          <Reveal
            className={spans[project.size]}
            delay={index * 0.05}
            key={project.id}
          >
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
