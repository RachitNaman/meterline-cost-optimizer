# Retro

TODO: write each answer in your own words, 150 to 400 words each. The notes under each question are facts from the build to work from. Delete them before submitting.

## 1. The hardest bug, and how it was found

TODO

Notes:
- Symptom: a test for "already efficient" setups failed. It expected $0 in savings and got $1.66.
- Cause: the engine recommended moving from Claude Haiku 5.5 to GPT-6 Luna. Both have the same token prices, but OpenAI's longer cache lifetime made it slightly cheaper. The arithmetic was right and the advice was useless.
- Fix: a new model must cut the bill by at least 10% (`MIN_GAIN_FOR_NEW_MODEL` in `engine.ts`), with a test.
- Another candidate: the mobile report was 633px wide on a 375px screen. The automated check passed because it compared against a viewport that had stretched too. A screenshot showed it.

## 2. A decision that was reversed

TODO

Notes:
- First version: compare models on published token prices. A $998 GPT-4o bill became $52.
- What changed it: the benchmark's own cost data. Claude Haiku 5.5 costs $2.28 a task at max effort and GPT-6.2 Sol costs $1.14, although Sol's token price is 20 times higher.
- Now: each replacement is charged for its measured reasoning tokens.

## 3. How the intake prompt evolved

TODO: needs real runs with an API key. Show one input that broke an early version, and the fix. See the list at the end of PROMPTS.md.

## 4. How AI coding tools were used

TODO

Notes:
- Claude Code wrote most of the code and first drafts of the documents, and collected prices from the official pages. Say so plainly, because the brief asks for it.
- Say what you checked yourself, what you changed, and what you didn't trust it with.
- A time it was wrong: Gemini Helium was left out of the first catalog, although it became the top pick for several frontier workloads. Also use one that you caught yourself.

## 5. Self-rating

TODO: a score from 1 to 10 and one sentence each.

- Discipline:
- Code quality:
- Design sense:
- Problem-solving:
- Product thinking:
