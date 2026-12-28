import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Experience } from "@/components/Experience";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Systems } from "@/components/Systems";
import { Work } from "@/components/Work";

export function Home() {
  return (
    <>
      <a className="skip-link" href="#work">
        Skip to the work
      </a>
      <Header />
      <main>
        <ErrorBoundary>
          <Hero />
        </ErrorBoundary>
        <ErrorBoundary>
          <Work />
          <Systems />
          <Experience />
        </ErrorBoundary>
        <ErrorBoundary>
          <Certificates />
        </ErrorBoundary>
        <ErrorBoundary>
          <Contact />
        </ErrorBoundary>
      </main>
    </>
  );
}
