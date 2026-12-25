import { ImageResponse } from "next/og";
import { LOW_SAVINGS } from "@/components/results";
import { usd } from "@/lib/explain";
import { loadReport } from "@/lib/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LLM cost report: spend today, optimised spend and annual savings";

const INK = "#1c1a37";
const NEED = "#3f3bcb";
const WASTE = "#c81e6a";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const saved = await loadReport((await params).id);
  if (!saved) return new Response("Not found", { status: 404 });
  const { currentCost, optimisedCost, monthlySavings, annualSavings } = saved.report;
  const low = monthlySavings < LOW_SAVINGS;
  const needed = Math.max(1, (100 * optimisedCost) / currentCost);

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f1f3fb", color: INK, padding: 64 }}>
      <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>Overkill</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: low ? 92 : 150, fontWeight: 700, letterSpacing: -4, lineHeight: 1.05, color: low ? NEED : WASTE }}>
          {low ? "Already about right" : usd(annualSavings)}
        </div>
        <div style={{ display: "flex", fontSize: 44 }}>{low ? "No savings worth chasing in this LLM setup" : "a year of LLM overkill"}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", height: 56, width: "100%" }}>
          <div style={{ display: "flex", width: `${needed}%`, background: NEED }} />
          <div style={{ display: "flex", width: `${100 - needed}%`, background: WASTE }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, marginTop: 16 }}>
          <span>{`${usd(optimisedCost)} a month is enough`}</span>
          <span>{`${usd(currentCost)} a month today`}</span>
        </div>
      </div>
    </div>,
    size,
  );
}
