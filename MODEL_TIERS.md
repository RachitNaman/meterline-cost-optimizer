# Model tiers

Generated from `src/lib/catalog.ts` and `src/lib/tiers.ts` by `src/lib/tiers.test.ts`; CI fails if they differ.

## Evidence

Scores are the Artificial Analysis Intelligence Index v5.1.1, checked 2026-12-24. It combines nine evaluations, including Terminal-Bench 4.1, FrontierCode-AA 2.0 and AutomationBench-AA v1.5. "Output ratio" is billed output per token of visible answer, from the reasoning/answer cost split on each model's page.

| Model | Score | Measured at effort | Output ratio | Source |
|---|---|---|---|---|
| Claude Opus 5.6 | 65 | max | 2.4x | https://artificialanalysis.ai/models/claude-opus-5-6 |
| Claude Fable 5.2 | 62 | max | 3x | https://artificialanalysis.ai/models/claude-fable-5-2 |
| GPT-6.3 Astra | 61 | max | 2x | https://artificialanalysis.ai/models/gpt-6-3-astra |
| Claude Sonnet 5.6 | 59 | max | 2.7x | https://artificialanalysis.ai/models/claude-sonnet-5-6 |
| Gemini 4 Neon | 59 | xhigh | 2.1x | https://artificialanalysis.ai/models/gemini-4-neon |
| Gemini 4 Carbon | 55 | high | 2.2x | https://artificialanalysis.ai/models/gemini-4-carbon |
| Gemini Helium | 55 | xhigh | 2x | https://artificialanalysis.ai/models/gemini-helium |
| GPT-6.2 Sol | 54 | max | 2.1x | https://artificialanalysis.ai/models/gpt-6-2-sol |
| Gemini 4 Hydrogen | 51 | xhigh | 3.9x | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| GPT-6.1 Terra | 47 | max | 2.7x | https://artificialanalysis.ai/models/gpt-6-1-terra |
| DeepSeek V4.1 Flash | 40 | max | 3.3x | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| Mistral 5 Flash (preview) | 37 | max | 2.6x | https://artificialanalysis.ai/models/mistral-5-flash |
| Claude Haiku 5.5 | 34 | max | 3.7x | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Mistral 5 Nano (preview) | 34 | max | 3.9x | https://artificialanalysis.ai/models/mistral-5-nano |
| GPT-6 Luna | 24 | max | 3.9x | https://artificialanalysis.ai/models/gpt-6-luna |
| Mistral Large 4 | 24 | high | 3.9x | https://artificialanalysis.ai/models/mistral-large-4 |

## Tiers by task

A model sits in the best tier it reaches. A lower requirement also accepts every tier above it.

### chat
Customers see every answer, so even the bottom tier needs a mid-range score.

- **Frontier ("must stay frontier")**, score 54+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59), Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54)
- **Good ("good enough is fine")**, score 40+: Gemini 4 Hydrogen (51), GPT-6.1 Terra (47), DeepSeek V4.1 Flash (40)
- **Works ("cheapest that works")**, score 34+: Claude Haiku 5.5 (34)

### classification
Errors are cheap and easy to spot-check, so the bar is lowest here.

- **Frontier ("must stay frontier")**, score 54+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59), Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54)
- **Good ("good enough is fine")**, score 34+: Gemini 4 Hydrogen (51), GPT-6.1 Terra (47), DeepSeek V4.1 Flash (40), Claude Haiku 5.5 (34)
- **Works ("cheapest that works")**, score 24+: GPT-6 Luna (24), Mistral Large 4 (24)

### summarisation
A weak summary misleads quietly, so "good" sits slightly above classification.

- **Frontier ("must stay frontier")**, score 54+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59), Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54)
- **Good ("good enough is fine")**, score 37+: Gemini 4 Hydrogen (51), GPT-6.1 Terra (47), DeepSeek V4.1 Flash (40)
- **Works ("cheapest that works")**, score 24+: Claude Haiku 5.5 (34), GPT-6 Luna (24), Mistral Large 4 (24)

### code
Wrong code costs an engineer's time, and coding tasks weigh heavily in the index.

- **Frontier ("must stay frontier")**, score 59+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59)
- **Good ("good enough is fine")**, score 47+: Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54), Gemini 4 Hydrogen (51), GPT-6.1 Terra (47)
- **Works ("cheapest that works")**, score 37+: DeepSeek V4.1 Flash (40)

### rag
Same bar as chat: the answer is customer-facing and has to stay true to its sources.

- **Frontier ("must stay frontier")**, score 54+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59), Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54)
- **Good ("good enough is fine")**, score 40+: Gemini 4 Hydrogen (51), GPT-6.1 Terra (47), DeepSeek V4.1 Flash (40)
- **Works ("cheapest that works")**, score 34+: Claude Haiku 5.5 (34)

### agentic
One bad step spoils every step after it, so this has the highest bar.

- **Frontier ("must stay frontier")**, score 59+: Claude Opus 5.6 (65), Claude Fable 5.2 (62), GPT-6.3 Astra (61), Claude Sonnet 5.6 (59), Gemini 4 Neon (59)
- **Good ("good enough is fine")**, score 51+: Gemini 4 Carbon (55), Gemini Helium (55), GPT-6.2 Sol (54), Gemini 4 Hydrogen (51)
- **Works ("cheapest that works")**, score 47+: GPT-6.1 Terra (47)

## Where we used judgment

- **The cut-offs are ours; the scores are not.** No public source says "chat needs 40 points". We set the bars by how costly a wrong answer is for each task, and they live in one table in `tiers.ts` so they are easy to challenge.
- **One general index stands in for six task types.** We found no current per-task score that covers all these models, so the task changes the bar and not the score. The index leans towards hard agentic work, which probably undersells small models on simple tagging.
- **Scores were earned at high reasoning effort.** The index gives GPT-6 Luna 24 at max effort and 16 at medium. So we recommend a model at the effort it was scored at, and charge for the extra reasoning tokens.
- **Missing ratios.** No reasoning split was found for Gemini 4 Hydrogen, Mistral Large 4 or Mistral 5 Nano. They use 3.9x, the worst ratio we measured.
- **No score, no recommendation.** GPT-5.6 Sol, GPT-5.4, GPT-4.1, GPT-4.1 mini, GPT-4o, GPT-4o mini, Claude Opus 4.8, Claude Sonnet 4.6, Claude Haiku 4.5, Gemini 3.8 Flash, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4 Pro, GPT-OSS 120B on Groq, Qwen3.8 27B on Groq, GPT-OSS 20B on Groq have no score on this index version. They can be entered as a current model but are never recommended.
- **Preview models are never recommended** for production work, even when they score well.
