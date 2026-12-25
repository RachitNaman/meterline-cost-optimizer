import "server-only";
import type { Lead } from "./lead";
import { SITE_URL } from "./site";

/** Returns whether the email was accepted. Contains no user-supplied text, so nothing can be injected. */
export async function sendReportEmail({ email, reportId, kind }: Lead): Promise<boolean> {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) return false;
  const link = `${SITE_URL}/r/${reportId}`;
  const body =
    kind === "report"
      ? `Here is your LLM cost report:\n${link}\n\nThe link is public, so you can forward it. It doesn't show your email or company.`
      : `You're on the list. We'll email you when a price change would lower the cost of this setup:\n${link}`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: email,
        subject: kind === "report" ? "Your LLM cost report" : "Price alerts are on for your LLM setup",
        text: `${body}\n\nDidn't ask for this? Ignore it and you won't hear from us again.`,
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) console.error("report email rejected", response.status);
    return response.ok;
  } catch {
    console.error("report email failed to send");
    return false;
  }
}
