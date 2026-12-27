# User interviews

The three conversations behind [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md), kept here under the filename the submission form asks for.

Three conversations in December 2026, each ten to fifteen minutes, with people who pay for LLM capacity. Names used with permission.

## 1. Vaibhav, Software Engineer Intern at Hiver, previously an AI intern at KonnectU

Vaibhav works on company code with a Claude Max 5x seat that Hiver pays for: $100 a month per seat, roughly 12,000 rupees, plus occasional extra API usage on top, which puts his effective monthly spend somewhere between $100 and $150 depending on how heavy the sprint is. Hiver pays for API usage separately from the team subscriptions, so the company carries a per-seat subscription budget and a metered bill at the same time.

The pain is not the cost, it is the interruption. "honestly the worst part is hitting the limit mid-debug." When the cap lands the session resets and the working context goes with it: "once it kicks you to a new chat, all that context is just gone and you waste like 20 mins re-explaining the whole codebase."

What surprised me: the limit rarely bites. He was clear that hitting it is uncommon. The problem is where it lands, mid debug, and what it costs, twenty minutes of re-explaining at the moment flow matters most.

What it changed in the product: context reuse stopped being an optimisation and became the first lever. The waste he described is not tokens spent on work, it is tokens spent re-establishing work already done. Prompt caching, and keeping a session alive across a model switch, now lead the recommendations ahead of model downgrades.

## 2. Zaid, computer science student and open source contributor

He runs a Claude Max 20x seat he received through the student open source program, so he pays nothing for it today, and he would not pay list: "if the program ended tomorrow tho, zero chance i'm paying $200/mo on a student budget lol. i'd drop back to $20 Pro, maybe $40 to $50 max if there was a middle tier." The seat covers 70 to 80 percent of his coding week, a session open all day for scaffolding and debugging, and it includes API credits he uses directly for Python and FastAPI backends and agent pipelines that need structured JSON and tool calling.

What the upgrade actually bought was the end of rationing. On Pro he was "constantly rationing prompts and getting locked out right in the middle of a feature". On Max he has hit a limit once, during a hackathon weekend of back-to-back agentic loops on Opus. No code lost, but he was locked out until the reset window and lost his momentum.

What surprised me: he values the seat at a fifth of its list price. He uses it all day and still puts his own willingness to pay at 40 to 50 dollars. The gap between what he consumes and what he would spend is the thesis of the tool.

What it changed in the product: it set the target. "honestly i'd just want a real breakdown of where my tokens are actually going, like how much is getting burned on bloated context windows and stuck debug loops vs actual shipped code." That is the report this tool produces, and it is why context waste and debug loops lead the results rather than sitting in a footnote.

## 3. Rohan, AI Intern, seed-stage applied-AI startup

Rohan works at a seed-stage applied-AI company of ten to twelve people. Half his week is document-processing and automation pipelines for an offshore client, the other half is research for a paper his founder and two senior devs are chasing. They pay twice over: Claude Team seats at roughly $400 to $500 a month, and metered API on top that normally runs $300 to $600 but spiked to almost $1,100 in the month the paper benchmarks ran. Spend is up two to three times in six months.

He does not see the card statement, he sees the Anthropic Console, which is how he knows the numbers. The founder watches the billing alerts.

The waste is specific and self-inflicted. "I ran an ablation study for the paper on Opus, forgot to use the Batch API for the 50% discount, and didn't cap the retries on a broken JSON parser. Burned like $140 in three hours before I noticed." Caching is on for the client pipeline and off everywhere else, so paper drafts and eval rubrics get re-sent from scratch on every run.

What surprised me: the fix is not a better model, it is three switches. Asked what he would cut to take 40 percent off the bill without losing quality, he named the Batch API for non-urgent runs, forcing Haiku on simple extraction, and turning caching on for the research scripts. He could do all three himself this week and has not.

What it changed in the product: attribution. "on the API side, we share keys across stuff, so it's super annoying not knowing which script randomly burned $80 overnight." A per-project breakdown, plus flagging the obvious mistakes, is the whole product. His buying rule is the pricing test: "if it saves the founder more than it costs, he'll buy it instantly."
