import { Desktop } from "@/components/Desktop";
import { Wallpaper } from "@/components/Wallpaper";
import { profile } from "@/data/portfolio";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero" id="top">
      <Wallpaper id="hero-arch" />
      <div className="hero__text">
        <h1 className="hero__name" id="hero-title">
          {profile.firstName} {profile.lastName}{" "}
          <span className="hero__family">{profile.familyName}</span>
        </h1>
        <p className="hero__role">
          {profile.role} in the {profile.location}
        </p>
        <p className="hero__intro">{profile.intro}</p>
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
