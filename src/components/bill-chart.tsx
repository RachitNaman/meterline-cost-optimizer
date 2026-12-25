import { LEVERS, type Lever, type Report } from "@/lib/engine";
import { usd } from "@/lib/explain";

const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Right-sized model",
  routing: "Routing easy requests",
  batch: "Batch pricing",
  caching: "Prompt caching",
};

interface Row {
  label: string;
  amount: number;
  start: number;
  waste: boolean;
}

/** Your bill, cut down lever by lever. A real table, so it reads without the bars. */
export function BillChart({ report }: { report: Report }) {
  const cuts = LEVERS.map((lever, i): Row => {
    const amount = report.savingsByLever[lever];
    const cutSoFar = LEVERS.slice(0, i + 1).reduce((total, l) => total + report.savingsByLever[l], 0);
    return { label: LEVER_LABELS[lever], amount, start: report.currentCost - cutSoFar, waste: true };
  });
  const rows: Row[] = [
    { label: "You pay today", amount: report.currentCost, start: 0, waste: false },
    ...cuts,
    { label: "What the job needs", amount: report.optimisedCost, start: 0, waste: false },
  ];
  const percent = (n: number) => `${(100 * Math.max(0, n)) / report.currentCost}%`;

  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">Monthly bill, and how much each lever takes off it</caption>
      <thead className="sr-only">
        <tr>
          <th>Step</th>
          <th>Bar</th>
          <th>Per month</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ label, amount, start, waste }, i) => (
          <tr key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-1.5 sm:grid-cols-[11rem_1fr_6rem]">
            <th scope="row" className={`text-left text-sm ${waste ? "font-medium" : "font-bold"}`}>
              {label}
            </th>
            <td aria-hidden className="order-last col-span-2 h-6 border-l border-line sm:order-none sm:col-span-1">
              <span
                className={`bar block h-full rounded-r ${waste ? "bg-waste" : "bg-need"}`}
                style={{ marginLeft: percent(start), width: percent(amount), minWidth: amount > 0 ? 2 : 0, animationDelay: `${i * 90}ms` }}
              />
            </td>
            <td className={`text-right tabular-nums ${waste ? "" : "font-bold"}`}>
              {waste && amount > 0 && "−"}
              {usd(amount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
