import { BrandMark } from "@/components/BrandMark";
import { profile, projectCount, specSheet } from "@/data/portfolio";

/** The "About this Mac" card, about a person. */
export function AboutCard() {
  return (
    <div className="about">
      <BrandMark className="about__mark" />
      <p className="about__name">
        {profile.firstName} {profile.lastName} {profile.familyName}
      </p>
      <p className="about__sub">{projectCount} systems shipped and running</p>
      <dl className="about__rows">
        {specSheet.map(row => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              {row.href ? (
                <a
                  className="link"
                  href={row.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {row.value}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
