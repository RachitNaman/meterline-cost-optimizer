import { MODELS, PROVIDERS, type ProviderId } from "@/lib/catalog";
import type { DraftLine } from "@/lib/draft";
import { QUALITY_LABELS, TASK_LABELS } from "@/lib/explain";
import type { Field } from "@/lib/intake";
import { QUALITIES, TASKS } from "@/lib/workload";

interface Props {
  draft: DraftLine;
  number: number;
  invalid: string[];
  onChange: (draft: DraftLine) => void;
  onRemove?: () => void;
}

const NUMBERS = [
  { name: "requestsPerMonth", label: "Requests per month", hint: "Whole number, at least 1", placeholder: "40000" },
  { name: "inputTokens", label: "Input tokens per request", hint: "1,000 tokens is about 750 words", placeholder: "2500" },
  { name: "outputTokens", label: "Output tokens per request", hint: "As billed, including any reasoning", placeholder: "300" },
  { name: "repeatedPrefixShare", label: "Input that repeats every time (%)", hint: "System prompt and shared context", placeholder: "0" },
  { name: "batchableShare", label: "Requests that can wait 24 hours (%)", hint: "Nightly jobs are usually 100", placeholder: "0" },
] as const;

export function LineEditor({ draft, number, invalid, onChange, onRemove }: Props) {
  const id = (field: string) => `${draft.key}-${field}`;
  const set = <K extends Field>(field: K, value: DraftLine[K]) =>
    onChange({ ...draft, [field]: value, inferred: draft.inferred.filter((f) => f !== field) });

  const label = (field: Field, text: string) => (
    <span className="mb-1 flex items-center justify-between gap-2 text-sm font-semibold">
      <label htmlFor={id(field)}>{text}</label>
      {draft.inferred.includes(field) && (
        <span id={`${id(field)}-guess`} className="rounded bg-waste-soft px-1.5 text-xs font-semibold text-waste">
          Our guess
        </span>
      )}
    </span>
  );
  const describedBy = (field: Field, extra?: string) =>
    [draft.inferred.includes(field) && `${id(field)}-guess`, extra].filter(Boolean).join(" ") || undefined;

  return (
    <fieldset className="card">
      <legend className="sr-only">Workload {number}</legend>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="heading text-lg">Workload {number}</h3>
        {onRemove && (
          <button type="button" onClick={onRemove} className="min-h-11 px-2 text-sm font-semibold text-need underline">
            Remove<span className="sr-only"> workload {number}</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          {label("modelId", "Current model")}
          <select id={id("modelId")} className="field" value={draft.modelId} aria-describedby={describedBy("modelId")} onChange={(e) => set("modelId", e.target.value)}>
            {(Object.keys(PROVIDERS) as ProviderId[]).map((provider) => (
              <optgroup key={provider} label={PROVIDERS[provider].name}>
                {MODELS.filter((m) => m.provider === provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          {label("task", "Task")}
          <select id={id("task")} className="field" value={draft.task} aria-describedby={describedBy("task")} onChange={(e) => set("task", e.target.value)}>
            {TASKS.map((t) => (
              <option key={t} value={t}>
                {TASK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          {label("quality", "Quality you need")}
          <select id={id("quality")} className="field" value={draft.quality} aria-describedby={describedBy("quality")} onChange={(e) => set("quality", e.target.value)}>
            {QUALITIES.map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>

        {NUMBERS.map(({ name, label: text, hint, placeholder }) => (
          <div key={name}>
            {label(name, text)}
            <input
              id={id(name)}
              className="field tabular-nums"
              type="number"
              inputMode="numeric"
              min={0}
              max={name.endsWith("Share") ? 100 : undefined}
              placeholder={placeholder}
              value={draft[name]}
              aria-invalid={invalid.includes(name)}
              aria-describedby={describedBy(name, `${id(name)}-hint`)}
              onChange={(e) => set(name, e.target.value)}
            />
            <p id={`${id(name)}-hint`} className={`mt-1 text-xs ${invalid.includes(name) ? "font-semibold text-waste" : "text-muted"}`}>
              {invalid.includes(name) ? `Check this number. ${hint}.` : hint}
            </p>
          </div>
        ))}

        <div>
          <p className="mb-1 text-sm font-semibold">Discounts you already use</p>
          {(["usesCaching", "usesBatch"] as const).map((name) => (
            <label key={name} className="flex min-h-7 items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-need" checked={draft[name]} onChange={(e) => set(name, e.target.checked)} />
              {name === "usesCaching" ? "Prompt caching" : "Batch API"}
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
