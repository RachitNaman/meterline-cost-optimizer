# Landing copy

The live page reads the headline, subheadline and FAQ from `src/lib/landing-copy.ts`.

## Hero

**Headline:** Is your LLM overkill for the job?

**Subheadline:** Describe what you run. See what it should cost, which model would do, and where every number comes from.

## Primary CTA

**Show my savings**

The button before it, on the description box, is "Fill in the form".

## Social proof (MOCKED)

> **Mocked for this assignment. Not real people, and not shown on the live site.**
>
> "We'd been tagging tickets with a frontier model for a year. Nobody had asked why."
> Engineering lead, 30-person SaaS company
>
> "It told me my setup was fine. That's why I believed it about the other one."
> Solo founder

We left this off the live page. A tool that asks people to trust its numbers shouldn't open with invented quotes.

## FAQ

**How accurate is this?**
Prices come from each provider's official page and carry the date we checked them. The estimate is only as good as your token counts, and it assumes steady traffic. Treat it as a reason to run a test, not as a quote.

**Is my data stored?**
Your report is stored so its link works: models, volumes and savings. If you ask for an email, we store your address and anything else you add to that form, and none of it appears on the public page. The description you type is sent to Anthropic to fill in the form. We don't store it.

**How do you know the cheaper model is good enough?**
We use a public benchmark score and set a minimum for each task and quality level. That tells you which model to test first. It can't tell you how it handles your prompts, so try it on real examples before you switch.

**Why does a cheap model sometimes cost more than you'd expect?**
Many small models think at length before answering, and you pay for that as output. We add each model's measured overhead, so our numbers can be higher than a calculator that only compares token prices.

**What's in it for Meterline?**
Meterline sells discounted API capacity, so teams with big bills are potential customers. The recommendations are plain arithmetic and never favour Meterline. If your setup is already fine, we'll tell you.
