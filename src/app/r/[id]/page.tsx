import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/lead-form";
import { HIGH_SAVINGS, LOW_SAVINGS, Results } from "@/components/results";
import { Share } from "@/components/share";
import { usd } from "@/lib/explain";
import { loadReport } from "@/lib/reports";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const saved = await loadReport(id);
  if (!saved) return { title: "Report not found" };
  const { monthlySavings, annualSavings, currentCost, optimisedCost } = saved.report;
  const title =
    monthlySavings < LOW_SAVINGS ? "This LLM setup is already about right" : `${usd(annualSavings)} a year of LLM overkill`;
  const description = `From ${usd(currentCost)} to ${usd(optimisedCost)} a month for the same jobs. Check your own setup, free.`;
  return {
    title,
    description,
    // Anyone with the link can read a report, but search engines shouldn't collect them.
    robots: { index: false },
    openGraph: { title, description, url: `/r/${id}`, type: "article", siteName: "Overkill" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: PageProps<"/r/[id]">) {
  const { id } = await params;
  const saved = await loadReport(id);
  if (!saved) notFound();
  const { workload, report, createdAt } = saved;
  const low = report.monthlySavings < LOW_SAVINGS;
  const shareText = low
    ? "I checked our LLM bill for overkill. Turns out it's about right."
    : `Our LLM bill was ${Math.round((100 * report.monthlySavings) / report.currentCost)}% overkill. Check yours:`;

  return (
    <div className="pb-20 pt-6">
      <Results workload={workload} report={report}>
        <section className="card flex flex-wrap items-center justify-between gap-4" aria-label="Share this report">
          <p className="max-w-md">
            <strong>This page has its own link.</strong> It shows models, volumes and savings, and nothing about who you are.
          </p>
          <Share url={`${SITE_URL}/r/${id}`} text={shareText} />
        </section>
        <LeadForm reportId={id} kind={low ? "price-alert" : "report"} offerCall={report.monthlySavings > HIGH_SAVINGS} />
      </Results>
      <section className="shell mt-6">
        <div className="card">
          <h2 className="heading text-2xl">Is yours overkill too?</h2>
          <p className="mt-1 text-muted">It takes about a minute, and you don&apos;t need an account.</p>
          <Link href="/" className="button button-primary mt-4">
            Check my setup
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">
          Prices as published on {createdAt.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}. This report doesn&apos;t change when prices do.
        </p>
      </section>
    </div>
  );
}
