"use client";

import { useState, type FormEvent } from "react";
import { SPEND_BANDS } from "@/lib/lead";

interface Props {
  reportId: string;
  kind: "report" | "price-alert";
  offerCall: boolean;
}

export function LeadForm({ reportId, kind, offerCall }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [message, setMessage] = useState("");
  const alert = kind === "price-alert";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    setState("sending");
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          kind,
          email: text("email"),
          company: text("company"),
          role: text("role"),
          spendBand: text("spendBand"),
          wantsCall: data.has("wantsCall"),
          website: text("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      const saved = alert ? "You're on the list for price drops." : "Saved.";
      setMessage(
        result.emailed ? `${saved} Check your inbox for the link.` : `${saved} We couldn't send the email, so copy this page's link to keep it.`,
      );
      setState("sent");
    } catch (error) {
      setMessage(error instanceof Error && error.message ? error.message : "We couldn't save that. Try again in a minute.");
      setState("idle");
    }
  }

  return (
    <section id="save" className="card scroll-mt-6" aria-labelledby="save-heading">
      <h2 id="save-heading" className="heading text-2xl">
        {alert ? "Tell me when prices drop for my stack" : "Email me this report"}
      </h2>
      <p className="mt-1 text-muted">Your email and company never appear on the public page.</p>
      {state !== "sent" && (
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">
            Work email
            <input className="field mt-1 font-normal" type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
          <label className="text-sm font-semibold">
            Company (optional)
            <input className="field mt-1 font-normal" name="company" autoComplete="organization" maxLength={120} />
          </label>
          <label className="text-sm font-semibold">
            Role (optional)
            <input className="field mt-1 font-normal" name="role" autoComplete="organization-title" maxLength={120} />
          </label>
          <label className="text-sm font-semibold">
            Monthly LLM spend (optional)
            <select className="field mt-1 font-normal" name="spendBand" defaultValue="">
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((band) => (
                <option key={band}>{band}</option>
              ))}
            </select>
          </label>
          {offerCall && (
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold">
              <input type="checkbox" name="wantsCall" className="size-5 accent-need" />
              I&apos;d like a call with Meterline
            </label>
          )}
          <label className="hidden" aria-hidden>
            Leave this empty
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <div className="sm:col-span-2">
            <button className="button button-primary" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : alert ? "Tell me when prices drop" : "Email me this report"}
            </button>
          </div>
        </form>
      )}
      <p role="status" className="mt-3 font-medium empty:hidden">
        {message}
      </p>
    </section>
  );
}
