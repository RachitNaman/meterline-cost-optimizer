import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const body = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Overkill: is your LLM too big for the job?", template: "%s | Overkill" },
  description: "Describe your LLM workload and see what it should cost, with a source for every price. Free, no login.",
  openGraph: { type: "website", siteName: "Overkill" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <header className="shell flex items-center justify-between py-5">
          <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
            Overkill
          </Link>
          <p className="text-sm text-muted">A free tool by Meterline</p>
        </header>
        <main id="main">{children}</main>
        <footer className="shell border-t border-line py-8 text-sm text-muted">
          <p>
            Meterline is a fictional company. Estimates use published list prices and are not a quote.
          </p>
        </footer>
      </body>
    </html>
  );
}
