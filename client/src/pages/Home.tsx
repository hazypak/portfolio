import { ContactSection } from "@/components/portfolio/ContactSection";
import { CredentialsSection } from "@/components/portfolio/CredentialsSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { ProjectSection } from "@/components/portfolio/ProjectSection";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import WorkWindows from "@/components/portfolio/WorkWindows";
import { groups } from "@/data/portfolio";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        className="sr-only z-[60] rounded-full bg-frost px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#work"
      >
        Skip to work
      </a>
      <SiteHeader />
      <main>
        <HeroSection />
        <WorkWindows />
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          {groups.map(group => (
            <ProjectSection group={group} key={group.id} />
          ))}
          <ExperienceSection />
          <CredentialsSection />
          <ContactSection />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
