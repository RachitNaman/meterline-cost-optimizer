import { Planner } from "@/components/planner";
import { getModel } from "@/lib/catalog";
import { optimiseLine } from "@/lib/engine";
import { usd } from "@/lib/explain";
import { FAQ, HERO } from "@/lib/landing-copy";
import type { WorkloadLine } from "@/lib/workload";

/** Run through the real engine, so the hero can never quote a stale number. */
const EXAMPLE: WorkloadLine = {
  modelId: "claude-opus-5-6",
  requestsPerMonth: 200_000,
  inputTokens: 1_200,
  outputTokens: 150,
  task: "classification",
  quality: "good",
  repeatedPrefixShare: 0,
  batchableShare: 1,
  usesCaching: false,
  usesBatch: false,
};

export default function Home() {
  const { currentCost, best } = optimiseLine(EXAMPLE);
  const bars = [
    { name: getModel(EXAMPLE.modelId).name, cost: currentCost, color: "bg-waste" },
    { name: `${best.model.name}, batched`, cost: best.monthlyCost, color: "bg-need" },
  ];

  return (
    <div className="pb-20">
      <section className="shell pb-12 pt-10 sm:pt-16">
        <h1 className="heading max-w-3xl text-[clamp(2.8rem,9vw,5.5rem)] font-extrabold">{HERO.headline}</h1>
        <p className="mt-5 max-w-xl text-xl text-muted">{HERO.subheadline}</p>
        <figure className="mt-10">
          <figcaption className="mb-3 font-semibold">Tagging 200,000 support tickets a month</figcaption>
          {bars.map(({ name, cost, color }) => (
            <div key={name} className="mb-3">
              <div className="flex justify-between text-sm">
                <span>{name}</span>
                <span className="font-bold tabular-nums">{usd(cost)}</span>
              </div>
              <div className={`bar mt-1 h-9 rounded-r-lg ${color}`} style={{ width: `${(100 * cost) / currentCost}%` }} />
            </div>
          ))}
        </figure>
      </section>

      <Planner />

      <section className="shell mt-20" aria-labelledby="faq">
        <h2 id="faq" className="heading text-3xl">
          Questions
        </h2>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {FAQ.map(({ question, answer }) => (
            <details key={question} className="py-4">
              <summary className="cursor-pointer text-lg font-semibold">{question}</summary>
              <p className="mt-2 max-w-2xl text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
