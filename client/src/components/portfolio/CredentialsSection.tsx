/**
 * Credentials: the two certificates as feature cards, the Claude Academy
 * badges as a grid, then education. Each card shows only what the document
 * itself prints, plus its official verify link where one exists.
 */
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  GraduationCap,
  Maximize2,
} from "lucide-react";
import { useState } from "react";
import { SkeletonImg } from "@/components/portfolio/SkeletonImg";
import { Reveal } from "@/components/portfolio/Reveal";
import { SectionHeading } from "@/components/portfolio/SectionHeading";
import {
  type Certificate,
  certificates,
  claudeBadges,
  credentials,
} from "@/data/portfolio";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

function altText(cert: Certificate) {
  return `${cert.badge}: ${cert.title}, issued by ${cert.issuer} to ${cert.holder}${cert.issued ? ` on ${formatDate(cert.issued)}` : ""}.`;
}

function CredentialId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the ID is still visible to select by hand.
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <code className="select-all rounded-md bg-sand px-2 py-0.5 font-mono text-[0.78rem]">
        {value}
      </code>
      <button
        aria-label={copied ? "Credential ID copied" : "Copy credential ID"}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-mist transition-colors hover:bg-sand hover:text-frost"
        onClick={copy}
        type="button"
      >
        {copied ? (
          <Check aria-hidden="true" size={13} />
        ) : (
          <Copy aria-hidden="true" size={13} />
        )}
      </button>
    </span>
  );
}

function ValidityBadge({ validUntil }: { validUntil: string }) {
  const valid = Date.now() < new Date(`${validUntil}T23:59:59Z`).getTime();
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mist">
      <span
        aria-hidden="true"
        className={valid ? "status-dot" : "h-1.5 w-1.5 rounded-full bg-mist"}
      />
      {valid ? "Valid" : "Expired"}
    </span>
  );
}

function CertImage({ cert, sizes }: { cert: Certificate; sizes: string }) {
  return (
    <a
      aria-label={`Open the full-size ${cert.title} image (new tab)`}
      className="cert-frame"
      href={cert.image}
      rel="noopener noreferrer"
      target="_blank"
    >
      <SkeletonImg
        alt={altText(cert)}
        decoding="async"
        height={cert.imageHeight}
        loading="lazy"
        sizes={sizes}
        src={cert.imageSmall}
        srcSet={`${cert.imageSmall} 900w, ${cert.image} ${cert.imageWidth}w`}
        width={cert.imageWidth}
      />
    </a>
  );
}

function FeatureCertificate({ cert }: { cert: Certificate }) {
  const titleId = `${cert.id}-title`;
  const rows: [string, string][] = [
    ["Issued by", cert.issuer],
    ["Awarded to", cert.holder],
    ...(cert.details ?? []).map(([k, v]): [string, string] => [k, v]),
  ];
  if (cert.issued) rows.push(["Issued", formatDate(cert.issued)]);
  if (cert.validUntil) rows.push(["Valid until", formatDate(cert.validUntil)]);

  return (
    <article
      aria-labelledby={titleId}
      className="surface flex h-full flex-col p-5 sm:p-6"
    >
      <CertImage cert={cert} sizes="(min-width: 1024px) 560px, 92vw" />
      <div className="flex flex-1 flex-col px-1 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="chip">{cert.badge}</span>
          {cert.validUntil ? (
            <ValidityBadge validUntil={cert.validUntil} />
          ) : null}
        </div>
        <h3
          className="card-title mt-4 text-balance text-xl sm:text-2xl"
          id={titleId}
        >
          {cert.title}
        </h3>
        {cert.note ? (
          <p className="mt-2 text-pretty text-sm leading-relaxed text-mist">
            {cert.note}
          </p>
        ) : null}

        <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
          {rows.map(([label, value]) => (
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-2.5" key={label}>
              <dt className="text-mist">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          {cert.credentialId ? (
            <div className="grid grid-cols-[7rem_1fr] items-center gap-4 py-2">
              <dt className="text-mist">Credential ID</dt>
              <dd>
                <CredentialId value={cert.credentialId} />
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
          <a
            className="btn btn-primary"
            href={cert.image}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Maximize2 aria-hidden="true" size={15} /> View
          </a>
          <a
            className="btn btn-ghost"
            download={cert.downloadName}
            href={cert.pdf}
          >
            <Download aria-hidden="true" size={15} /> PDF
          </a>
        </div>
      </div>
    </article>
  );
}

function BadgeCard({ cert }: { cert: Certificate }) {
  return (
    <article
      aria-labelledby={`${cert.id}-title`}
      className="surface flex h-full flex-col p-3.5"
    >
      <CertImage
        cert={cert}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
      />
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <h4 className="card-title text-base" id={`${cert.id}-title`}>
          {cert.title}
        </h4>
        {cert.issued ? (
          <p className="mt-1 text-sm text-mist">
            Issued {formatDate(cert.issued)}
          </p>
        ) : null}
        <div className="mt-auto flex items-center gap-4 pt-4 text-sm font-medium">
          {cert.verifyUrl ? (
            <a
              aria-label={`Verify ${cert.title} on Claude Academy (opens in a new tab)`}
              className="text-link inline-flex items-center gap-1"
              href={cert.verifyUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Verify <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          ) : null}
          <a
            aria-label={`Download the ${cert.title} badge as PDF`}
            className="text-link inline-flex items-center gap-1 text-mist"
            download={cert.downloadName}
            href={cert.pdf}
          >
            PDF <Download aria-hidden="true" size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}

export function CredentialsSection() {
  return (
    <section
      aria-labelledby="credentials-heading"
      className="scroll-mt-20 pt-24 sm:pt-32"
      id="credentials"
    >
      <SectionHeading
        eyebrow="Credentials"
        id="credentials-heading"
        title="Certified, and still learning"
      >
        Oracle-certified in cloud AI, trained through Dubai&apos;s One Million
        Prompters initiative, and six courses deep at Claude Academy.
      </SectionHeading>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-2">
        {certificates.map((cert, i) => (
          <Reveal delay={i * 0.06} key={cert.id}>
            <FeatureCertificate cert={cert} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16 flex flex-wrap items-end justify-between gap-3 sm:mt-20">
        <div>
          <p className="eyebrow">Claude Academy · Anthropic</p>
          <h3 className="mt-2 font-serif text-[1.9rem] font-normal leading-tight tracking-[-0.02em]">
            {claudeBadges.length} course badges
          </h3>
        </div>
        <p className="text-sm text-mist">
          Each one links to its record on academy.claude.com.
        </p>
      </Reveal>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {claudeBadges.map((cert, i) => (
          <Reveal delay={(i % 3) * 0.05} key={cert.id}>
            <BadgeCard cert={cert} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16 sm:mt-20">
        <article className="surface flex flex-col gap-5 p-7 sm:flex-row sm:items-start sm:gap-8 sm:p-8">
          <div className="flex items-center gap-2.5 sm:w-44 sm:shrink-0">
            <GraduationCap
              aria-hidden="true"
              className="text-glacier"
              size={19}
              strokeWidth={1.7}
            />
            <p className="eyebrow">Education</p>
          </div>
          <div>
            <h3 className="card-title text-balance text-2xl">
              {credentials.track}
            </h3>
            <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-mist">
              {credentials.goal}
            </p>
          </div>
        </article>
      </Reveal>
    </section>
  );
}
