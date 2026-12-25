"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { emptyLine, fromIntake, setDraft, toLine, useDraft, type DraftLine } from "@/lib/draft";
import { optimise } from "@/lib/engine";
import { MAX_DESCRIPTION_CHARS, MAX_LINES, type IntakeLine } from "@/lib/intake";
import type { WorkloadLine } from "@/lib/workload";
import { LineEditor } from "./line-editor";
import { Results } from "./results";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

async function post<T>(url: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; message?: string }> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
    });
    const data = await response.json();
    return response.ok ? { ok: true, data } : { ok: false, message: data.message };
  } catch {
    return { ok: false };
  }
}

export function Planner() {
  const router = useRouter();
  const drafts = useDraft();
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);
  const [notice, setNotice] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  /** Only used when the report could not be saved. */
  const [unsaved, setUnsaved] = useState<WorkloadLine[] | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const update = (next: DraftLine[]) => {
    setUnsaved(null);
    setDraft(next);
  };

  async function readDescription(event: FormEvent) {
    event.preventDefault();
    setBusy("reading");
    setNotice("");
    const result = await post<{ lines: IntakeLine[] }>("/api/intake", { description });
    setBusy(null);
    if (result.ok) {
      update(result.data.lines.map(fromIntake));
      setNotice("Check these before you continue. Anything marked “Our guess” wasn't in your description.");
    } else {
      setNotice(result.message ?? "The description box isn't responding. Fill in the form below instead.");
    }
    form.current?.scrollIntoView({ block: "start" });
  }

  async function calculate(event: FormEvent) {
    event.preventDefault();
    const workload = drafts.map(toLine).flatMap((r) => ("line" in r ? [r.line] : []));
    if (workload.length < drafts.length) {
      setShowErrors(true);
      setNotice("Some numbers are missing or out of range. They're marked below.");
      return;
    }
    setShowErrors(false);
    setNotice("");
    setBusy("saving");
    const result = await post<{ id: string }>("/api/reports", { workload });
    if (result.ok) {
      router.push(`/r/${result.data.id}`);
      return;
    }
    setBusy(null);
    setUnsaved(workload);
  }

  return (
    <>
      <section className="shell" aria-labelledby="describe">
        <form onSubmit={readDescription} className="card">
          <h2 id="describe" className="heading text-2xl">
            Describe what you run
          </h2>
          <label htmlFor="description" className="mt-1 block text-muted">
            Mention the model, the job and the volume. We&apos;ll fill in the form, and you check it.
          </label>
          <textarea
            id="description"
            className="field mt-3"
            rows={3}
            required
            minLength={10}
            maxLength={MAX_DESCRIPTION_CHARS}
            placeholder={EXAMPLE}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button className="button button-primary" disabled={busy !== null}>
              {busy === "reading" ? "Reading…" : "Fill in the form"}
            </button>
            <button type="button" className="button button-quiet" onClick={() => setDescription(EXAMPLE)}>
              Use an example
            </button>
          </div>
        </form>
      </section>

      <form ref={form} onSubmit={calculate} noValidate className="shell mt-10 scroll-mt-6">
        <h2 className="heading text-2xl">Check the numbers</h2>
        <p role="status" className={notice ? "mt-2 rounded-lg bg-waste-soft px-4 py-3 font-medium" : "mt-1 text-muted"}>
          {notice || "Or start here if you already know them. Your answers stay in this browser if you reload."}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4">
          {drafts.map((draft, i) => {
            const result = toLine(draft);
            return (
              <LineEditor
                key={draft.key}
                draft={draft}
                number={i + 1}
                invalid={showErrors && "invalid" in result ? result.invalid : []}
                onChange={(next) => update(drafts.map((d) => (d.key === draft.key ? next : d)))}
                onRemove={drafts.length > 1 ? () => update(drafts.filter((d) => d.key !== draft.key)) : undefined}
              />
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="button button-primary" disabled={busy !== null}>
            {busy === "saving" ? "Working it out…" : "Show my savings"}
          </button>
          {drafts.length < MAX_LINES && (
            <button type="button" className="button button-quiet" onClick={() => update([...drafts, emptyLine(crypto.randomUUID())])}>
              Add another workload
            </button>
          )}
        </div>
      </form>

      {unsaved && (
        <div className="mt-10">
          <p role="status" className="shell mb-6 font-medium">
            Here are your results. We couldn&apos;t save them, so there is no link to share. Try again in a few minutes to get one.
          </p>
          <Results workload={unsaved} report={optimise(unsaved)} />
        </div>
      )}
    </>
  );
}
