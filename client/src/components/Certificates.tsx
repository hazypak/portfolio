/**
 * All eight certificates in one Finder-style gallery: a large preview, its
 * details, and a strip of thumbnails. The strip is a tab list, so arrow keys
 * move through it. Each entry shows only what the document itself prints.
 */
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MacWindow } from "@/components/MacWindow";
import { SkeletonImg } from "@/components/SkeletonImg";
import {
  type Certificate,
  certificates,
  claudeBadges,
  credentials,
} from "@/data/portfolio";
import { useCopy } from "@/hooks/useCopy";
import { formatDate } from "@/lib/format";

const all = [...certificates, ...claudeBadges];

const altText = (cert: Certificate) =>
  `${cert.badge}: ${cert.title}, issued by ${cert.issuer} to ${cert.holder}${cert.issued ? ` on ${formatDate(cert.issued)}` : ""}.`;

function CredentialId({ value }: { value: string }) {
  const { copied, copy } = useCopy();
  return (
    <span className="cred-id">
      <code>{value}</code>
      <button
        aria-label={copied ? "Credential ID copied" : "Copy credential ID"}
        className="icon-btn"
        onClick={() => copy(value)}
        type="button"
      >
        {copied ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
      </button>
    </span>
  );
}

/** Says "Valid" only after checking the visitor's date. */
function Validity({ until }: { until: string }) {
  const [valid, setValid] = useState<boolean | null>(null);
  useEffect(() => {
    setValid(Date.now() < new Date(`${until}T23:59:59Z`).getTime());
  }, [until]);
  return (
    <>
      {formatDate(until)}
      {valid === null ? null : valid ? " (still valid)" : " (expired)"}
    </>
  );
}

function Details({ cert }: { cert: Certificate }) {
  const rows: [string, React.ReactNode][] = [
    ["Issued by", cert.issuer],
    ["Awarded to", cert.holder],
    ["Type", cert.badge],
    ...(cert.details ?? []).map(([k, v]): [string, string] => [k, v]),
  ];
  if (cert.issued) rows.push(["Issued", formatDate(cert.issued)]);
  if (cert.validUntil)
    rows.push(["Valid until", <Validity key="v" until={cert.validUntil} />]);
  if (cert.credentialId)
    rows.push(["Credential ID", <CredentialId key="c" value={cert.credentialId} />]);

  return (
    <div className="cert__info">
      <h3>{cert.title}</h3>
      {cert.note ? <p className="cert__note">{cert.note}</p> : null}
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="cert__actions">
        {cert.verifyUrl ? (
          <a
            aria-label={`Verify ${cert.title} on Claude Academy (new tab)`}
            className="btn btn--primary"
            href={cert.verifyUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Verify
          </a>
        ) : null}
        <a
          aria-label={`Download ${cert.title} as a PDF`}
          className={`btn ${cert.verifyUrl ? "btn--plain" : "btn--primary"}`}
          download={cert.downloadName}
          href={cert.pdf}
        >
          Download PDF
        </a>
      </div>
    </div>
  );
}

export function Certificates() {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);

  function select(i: number, focus = false) {
    const index = (i + all.length) % all.length;
    setActive(index);
    const strip = stripRef.current;
    const tab = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !tab) return;
    if (focus) tab.focus({ preventScroll: true });
    strip.scrollTo({
      left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const to = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: all.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    select(to, true);
  }

  return (
    <section aria-labelledby="credentials-heading" className="section" id="credentials">
      <div className="wrap">
        <div className="section__head">
          <h2 id="credentials-heading">Certificates you can check</h2>
          <p>
            Oracle-certified in cloud AI, trained through Dubai&apos;s One Million
            Prompters initiative, and six courses at Claude Academy.
          </p>
        </div>

        <MacWindow
          accessory={
            <span className="window__count">
              {active + 1} of {all.length}
            </span>
          }
          className="gallery"
          title="Certificates"
        >
          {all.map((cert, i) => (
            <div
              aria-labelledby={`tab-${cert.id}`}
              className="cert"
              hidden={i !== active}
              id={`panel-${cert.id}`}
              key={cert.id}
              role="tabpanel"
            >
              <a
                aria-label={`Open the full-size ${cert.title} image (new tab)`}
                className="cert__preview"
                href={cert.image}
                rel="noopener noreferrer"
                target="_blank"
              >
                <SkeletonImg
                  alt={altText(cert)}
                  height={cert.imageHeight}
                  loading="lazy"
                  sizes="(min-width: 1000px) 720px, 90vw"
                  src={cert.imageSmall}
                  srcSet={`${cert.imageSmall} 900w, ${cert.image} ${cert.imageWidth}w`}
                  width={cert.imageWidth}
                />
              </a>
              <Details cert={cert} />
            </div>
          ))}
          <div
            aria-label="Choose a certificate"
            className="strip"
            onKeyDown={onKeyDown}
            ref={stripRef}
            role="tablist"
          >
            {all.map((cert, i) => (
              <button
                aria-controls={`panel-${cert.id}`}
                aria-selected={i === active}
                className="strip__item"
                id={`tab-${cert.id}`}
                key={cert.id}
                onClick={() => select(i)}
                role="tab"
                tabIndex={i === active ? 0 : -1}
                type="button"
              >
                <SkeletonImg
                  height={cert.imageHeight}
                  loading="lazy"
                  sizes="150px"
                  src={cert.imageSmall}
                  width={cert.imageWidth}
                />
                <span>{cert.title.replace("Oracle Cloud Infrastructure 2025 Certified ", "Oracle ")}</span>
              </button>
            ))}
          </div>
        </MacWindow>

        <div className="education">
          <h3>{credentials.track}</h3>
          <p>{credentials.goal}</p>
        </div>
      </div>
    </section>
  );
}
