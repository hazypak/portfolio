/**
 * State of the contact form. The server re-validates everything; "sent" only
 * appears once the API confirms delivery. When delivery isn't configured the
 * form still works: it opens the visitor's mail app with the message in it.
 */
import { type FormEvent, useEffect, useState } from "react";
import { contactEmail } from "@/data/portfolio";

export type Field = "name" | "email" | "message";
export type Phase = "idle" | "sending" | "sent" | "error";

export function useContactForm() {
  // Until the script runs, the browser would send the form itself.
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState("");

  useEffect(() => {
    setReady(true);
    const controller = new AbortController();
    fetch("/api/contact", {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(res => (res.ok ? res.json() : { enabled: false }))
      .then((data: { enabled?: unknown }) => setEnabled(data.enabled === true))
      .catch(() => {
        if (!controller.signal.aborted) setEnabled(false);
      });
    return () => controller.abort();
  }, []);

  function fail(message: string) {
    setPhase("error");
    setStatus(message);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "sending") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setErrors({});

    if (enabled === false) {
      const body = `${data.message}\n\n${data.name}\n${data.email}`;
      window.location.href = `mailto:${contactEmail()}?subject=${encodeURIComponent(`Message from ${data.name}`)}&body=${encodeURIComponent(body)}`;
      setStatus("Your mail app should open with the message ready to send.");
      return;
    }

    setPhase("sending");
    setStatus("Sending your message.");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await res.json().catch(() => ({}))) as {
        error?: string;
        /** No more emails today: the visitor's mail app takes over. */
        full?: boolean;
        fieldErrors?: Partial<Record<Field, string>>;
      };
      if (!res.ok) {
        if (result.full) setEnabled(false);
        const fieldErrors = result.fieldErrors ?? {};
        setErrors(fieldErrors);
        const first = Object.keys(fieldErrors)[0];
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        fail(result.error ?? "The message didn't go through. Try again shortly.");
        return;
      }
      setPhase("sent");
      setStatus(`Sent. My reply will go to ${data.email}.`);
      form.reset();
    } catch {
      fail("No connection. Your message is still here, so try again in a moment.");
    }
  }

  return { ready, enabled, phase, errors, status, submit, reset: () => setPhase("idle") };
}
