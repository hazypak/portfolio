/** A new-message window on the same wallpaper the page starts with. */
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bit } from "@/components/Bit";
import { MacWindow } from "@/components/MacWindow";
import { Wallpaper } from "@/components/Wallpaper";
import { contactEmail, profile } from "@/data/portfolio";
import { type Field, useContactForm } from "@/hooks/useContactForm";
import { useCopy } from "@/hooks/useCopy";

const starters = [
  ["Booking system", "I need an online booking system with payments for my business."],
  ["Website and SEO", "I need a fast website that ranks on Google, with analytics set up."],
  ["CRM", "I want a simple CRM to track customers, visits and follow-ups."],
  ["AI automation", "I'd like to automate a repetitive workflow with AI agents."],
  ["Domains and hosting", "I need help with domains, DNS and hosting for an existing site."],
] as const;

const BIT_LINES = [
  "Your message goes straight to his inbox.",
  "Say what the business does and where it's stuck.",
  "Not sure how to start? Use one of the buttons.",
];

function EmailRow() {
  const [email, setEmail] = useState("");
  const { copied, copy } = useCopy(() => {
    window.location.href = `mailto:${contactEmail()}`;
  });
  // Joined in the browser, so the address isn't in the HTML for scrapers.
  useEffect(() => setEmail(contactEmail()), []);

  return (
    <div className="compose__row">
      <span className="compose__label">To</span>
      <span className="compose__to">
        {email ? (
          <>
            {email.split("@")[0]}
            <wbr />@{email.split("@")[1]}
          </>
        ) : (
          profile.firstName
        )}
      </span>
      <button
        aria-label="Copy the email address"
        className="compose__copy"
        onClick={() => copy(contactEmail())}
        type="button"
      >
        {copied ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

export function Contact() {
  const { ready, enabled, phase, errors, status, submit, reset } = useContactForm();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const busy = phase === "sending";

  function start(text: string) {
    const field = messageRef.current;
    if (!field) return;
    const typed = field.value.trim();
    // Swap one starter for another, but never throw away what someone wrote.
    const replace = !typed || starters.some(([, t]) => t === typed);
    field.value = replace ? text : `${typed}\n\n${text}`;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }

  const field = (name: Field) => ({
    name,
    id: `contact-${name}`,
    required: true,
    readOnly: busy,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });
  const fieldError = (name: Field) =>
    errors[name] ? (
      <p className="compose__error" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <section aria-labelledby="contact-heading" className="contact" id="contact">
      <Wallpaper id="contact-arch" />
      <div className="wrap contact__grid">
        <div className="contact__text">
          <h2 id="contact-heading">
            Need a booking flow, a website or an AI system?
          </h2>
          <p>
            Tell me what the business does and where it&apos;s stuck. Pick a line to
            start with, or write your own.
          </p>
          <ul className="starters">
            {starters.map(([label, text]) => (
              <li key={label}>
                <button className="btn btn--glass" onClick={() => start(text)} type="button">
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="contact__form">
          <Bit lines={BIT_LINES} say={phase === "sent" ? "Off it goes. Thank you!" : null} />
          <MacWindow className="compose" title="New message">
            {/* The page is pre-rendered. Before the script runs, a plain GET would put
                the message in the address bar, so sending waits and the method is POST. */}
            <form
              method="post"
              onInput={phase === "sent" ? reset : undefined}
              onSubmit={submit}
            >
              <EmailRow />
              <div className="compose__row">
                <label className="compose__label" htmlFor="contact-name">
                  Name
                </label>
                <input
                  autoComplete="name"
                  maxLength={80}
                  minLength={2}
                  type="text"
                  {...field("name")}
                />
                {fieldError("name")}
              </div>
              <div className="compose__row">
                <label className="compose__label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  autoComplete="email"
                  maxLength={254}
                  type="email"
                  {...field("email")}
                />
                {fieldError("email")}
              </div>
              <div className="compose__message">
                <label className="sr-only" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  maxLength={4000}
                  minLength={20}
                  placeholder="What are you building, and where is it stuck?"
                  ref={messageRef}
                  rows={6}
                  {...field("message")}
                />
                {fieldError("message")}
              </div>
              <div aria-hidden="true" className="trap">
                <label htmlFor="contact-company">Company</label>
                <input
                  autoComplete="off"
                  id="contact-company"
                  name="company"
                  tabIndex={-1}
                  type="text"
                />
              </div>
              <div className="compose__foot">
                <button
                  aria-disabled={busy}
                  className="btn btn--primary send"
                  data-phase={phase}
                  disabled={!ready}
                  type="submit"
                >
                  <svg aria-hidden="true" className="send__tick" viewBox="0 0 24 24">
                    <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} />
                  </svg>
                  <span>
                    {phase === "sending"
                      ? "Sending"
                      : phase === "sent"
                        ? "Sent"
                        : enabled === false
                          ? "Open in mail app"
                          : "Send message"}
                  </span>
                </button>
                <p className="compose__status" data-phase={phase} role="status">
                  {status}
                </p>
              </div>
            </form>
          </MacWindow>
        </div>
      </div>

      <footer className="wrap footer">
        <p>
          © {profile.firstName} {profile.lastName} {profile.familyName}
        </p>
        <p className="footer__links">
          <a className="link" href={profile.github} rel="noopener noreferrer" target="_blank">
            GitHub
          </a>
          <a className="link" href="#top">
            Back to the top
          </a>
        </p>
      </footer>
    </section>
  );
}
