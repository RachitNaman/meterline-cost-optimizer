import type { ReactNode } from "react";
import { getModel } from "@/lib/catalog";
import { COMMITTED_DISCOUNT, MIN_REASONING_TOKENS, type LineResult, type Report } from "@/lib/engine";
import { TASK_LABELS, changes, reason, tradeOff, usd } from "@/lib/explain";
import type { WorkloadLine } from "@/lib/workload";
import { BillChart } from "./bill-chart";

/** Under this, we say the setup is fine instead of selling anything. */
export const LOW_SAVINGS = 50;
/** Over this, Meterline is worth a conversation. */
export const HIGH_SAVINGS = 1_000;

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Props {
  workload: WorkloadLine[];
  report: Report;
  /** Share buttons and lead form. Left out when the report has no public link. */
  children?: ReactNode;
}

export function Results({ workload, report, children }: Props) {
  const { currentCost, optimisedCost, monthlySavings, annualSavings, committedSavings } = report;
  const low = monthlySavings < LOW_SAVINGS;

  return (
    <article className="shell grid grid-cols-1 gap-6">
      <header>
        <h1 className="heading text-[clamp(2.2rem,7vw,4.2rem)] font-extrabold">
          {low ? "This setup is already about right." : <>This bill is <span className="text-waste">{Math.round((100 * monthlySavings) / currentCost)}% overkill.</span></>}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          {low
            ? monthlySavings < 1
              ? "We looked at cheaper models and discounts, and found nothing worth changing."
              : `We found ${usd(monthlySavings)} a month, which probably isn't worth an engineer's time.`
            : "Same jobs, at the quality asked for, priced from published rates."}
        </p>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Spend today", currentCost, "a month", ""],
            ["Optimised spend", optimisedCost, "a month", "text-need"],
            ["Savings", annualSavings, "a year", low ? "" : "text-waste"],
          ].map(([label, amount, period, color]) => (
            <div key={label} className="card">
              <dt className="font-semibold">{label}</dt>
              <dd className={`heading mt-1 text-4xl ${color}`}>
                {usd(amount as number)} <span className="font-sans text-base font-medium tracking-normal text-muted">{period}</span>
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="card" aria-labelledby="levers">
        <h2 id="levers" className="heading text-2xl">
          Where the savings come from
        </h2>
        <p className="mb-4 mt-1 text-muted">Each step is priced on what the one above it left, so nothing is counted twice.</p>
        <BillChart report={report} />
      </section>

      {monthlySavings > HIGH_SAVINGS && (
        <section className="rounded-2xl bg-need p-6 text-white sm:p-8" aria-labelledby="meterline">
          <h2 id="meterline" className="heading text-2xl">
            Meterline could take off another {usd(committedSavings * 12)} a year
          </h2>
          <p className="mt-2 max-w-2xl">
            Meterline sells committed API capacity and routes each request to the cheapest model that can handle it. This assumes
            a flat {COMMITTED_DISCOUNT * 100}% off list price on your optimised bill of {usd(optimisedCost)} a month. It is not included in
            the savings above.
          </p>
          {children && (
            <a href="#save" className="button mt-4 bg-white text-need">
              Ask for a call
            </a>
          )}
        </section>
      )}

      {report.lines.map((result, i) => (
        <LineCard key={i} result={result} line={workload[i]} />
      ))}

      {children}

      <Assumptions />
    </article>
  );
}

function LineCard({ result, line }: { result: LineResult; line: WorkloadLine }) {
  const current = getModel(line.modelId);
  const { best, currentCost, options } = result;
  const todo = changes(best, line);

  return (
    <section className="card" aria-label={`${TASK_LABELS[line.task]} on ${current.name}`}>
      <h2 className="heading text-2xl">
        {TASK_LABELS[line.task]} on {current.name}
      </h2>
      <p className="mt-1 text-muted">
        {line.requestsPerMonth.toLocaleString("en-US")} requests a month, {line.inputTokens.toLocaleString("en-US")} tokens in and{" "}
        {line.outputTokens.toLocaleString("en-US")} out
      </p>
      <p className="mt-4 text-lg font-semibold">
        {todo.length ? `${capitalise(todo.join(", then "))}.` : "Leave it as it is."}{" "}
        <span className="tabular-nums">
          {usd(currentCost)} → {usd(best.monthlyCost)} a month
          {currentCost - best.monthlyCost > 0.5 && <span className="text-waste">, saving {usd(currentCost - best.monthlyCost)}</span>}
        </span>
      </p>
      <p className="mt-1">{reason(result, line, current)}</p>

      <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Model options compared">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pr-4 font-semibold">Option</th>
              <th className="py-2 pr-4 font-semibold">Per month</th>
              <th className="py-2 pr-4 font-semibold">Quality score</th>
              <th className="py-2 font-semibold">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {options.map((option, i) => (
              <tr key={option.model.id} className="border-b border-line align-top last:border-0">
                <th scope="row" className="py-3 pr-4 font-semibold">
                  {option.model.name}
                  {option.router && ` + ${option.router.name}`}
                  {i === 0 && <span className="block text-xs text-need">Our pick</span>}
                </th>
                <td className="py-3 pr-4 tabular-nums">{usd(option.monthlyCost)}</td>
                <td className="py-3 pr-4">
                  {option.model.rating ? (
                    <a className="underline" href={option.model.rating.url}>
                      {option.model.rating.score} at {option.model.rating.effort} effort
                    </a>
                  ) : (
                    "No current score"
                  )}
                </td>
                <td className="py-3">{tradeOff(option, current)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {options.length < 3 && (
        <p className="mt-3 text-sm text-muted">Only {options.length === 1 ? "one option meets" : "two options meet"} the quality you asked for at a worthwhile price.</p>
      )}
    </section>
  );
}

function Assumptions() {
  return (
    <details className="card">
      <summary className="cursor-pointer font-semibold">What we assumed</summary>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>
          Levers apply in this order: model, routing, batch, caching. The model comes first because it sets the prices the
          others work on.
        </li>
        <li>
          Newer models think before they answer, and that is billed as output. We add each model&apos;s measured overhead, and at
          least {MIN_REASONING_TOKENS} tokens per request.
        </li>
        <li>OpenAI, Google, DeepSeek and Groq cache automatically, so we count that discount in today&apos;s bill and not as a saving.</li>
        <li>Routing sends 30% of requests to a small model (20% for code, none for agents). That split is our estimate, so test yours.</li>
        <li>A new model has to cut the bill by at least 10%, or we don&apos;t suggest it.</li>
        <li>Traffic is spread evenly over the month. Different tokenizers can shift token counts by up to about 30%.</li>
      </ul>
    </details>
  );
}
