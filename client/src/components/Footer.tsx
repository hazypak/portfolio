/**
 * The page lifts off the footer: it waits underneath, fixed to the bottom of
 * the screen, and the last section slides up to show it. It stays unpainted until that
 * section is near, so it costs nothing while the page loads.
 */
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { links } from "@/components/NavMenu";
import { profile } from "@/data/portfolio";

export function Footer() {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry!.isIntersecting), {
      rootMargin: "300px",
    });
    observer.observe(document.querySelector("#contact")!);
    return () => observer.disconnect();
  }, []);
  return (
    <footer
      className="footer"
      data-near={near || undefined}
      // Tabbing here before scrolling would focus a link the page still covers.
      onFocus={() => window.scrollTo({ top: document.body.scrollHeight })}
    >
      <BrandMark className="footer__mark" />
      <div className="wrap footer__inner">
        <p className="footer__name">
          {profile.firstName} {profile.lastName}
        </p>
        <nav aria-label="Footer" className="footer__links">
          {links.map(({ href, label }) => (
            <a className="link" href={href} key={href}>
              {label}
            </a>
          ))}
          <a className="link" href={profile.github} rel="noopener noreferrer" target="_blank">
            GitHub
          </a>
        </nav>
        <div className="footer__foot">
          <p>
            © {profile.firstName} {profile.lastName} {profile.familyName}
          </p>
          <a className="link" href="#top">
            Back to the top
          </a>
        </div>
      </div>
    </footer>
  );
}
