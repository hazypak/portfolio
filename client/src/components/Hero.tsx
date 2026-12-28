import { Desktop } from "@/components/Desktop";
import { Wallpaper } from "@/components/Wallpaper";
import { profile } from "@/data/portfolio";
import { ringAt } from "@/lib/arches";
import { goToSite } from "@/lib/cascade";

/** The things he says he builds, each leading to one he built. */
const PROOF: Record<string, string> = {
  "booking portals": "shabab-al-khor",
  "web infrastructure": "virgo-lubes",
  "AI systems": "#systems",
  "Roblox games": "#studio",
};
const LINKED = new RegExp(`(${Object.keys(PROOF).join("|")})`);

function Linked({ text }: { text: string }) {
  return text.split(LINKED).map(part => {
    const to = PROOF[part];
    if (!to) return part;
    const isSection = to.startsWith("#");
    return (
      <a
        className="hero__proof"
        href={isSection ? to : "#work"}
        key={part}
        onClick={event => {
          if (isSection) return;
          event.preventDefault();
          goToSite(to);
        }}
      >
        {part}
      </a>
    );
  });
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="hero"
      id="top"
      onClick={event => {
        const on = event.target as Element;
        if (!on.closest("a, button, p, h1, .desk-window, .dock")) ringAt(event.clientX, event.clientY);
      }}
    >
      <Wallpaper id="hero-arch" />
      <div className="hero__text">
        <h1 className="hero__name" id="hero-title">
          {profile.firstName} {profile.lastName}{" "}
          <span className="hero__family">{profile.familyName}</span>
        </h1>
        <p className="hero__role">
          {profile.role} in the {profile.location}
        </p>
        <p className="hero__intro">
          <Linked text={profile.intro} />{" "}
          <span className="hero__also">
            <Linked text={profile.introAlso} />
          </span>
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#work">
            See the work
          </a>
          <a className="btn btn--glass" href="#contact">
            Start a project
          </a>
        </div>
      </div>
      <Desktop />
    </section>
  );
}
