# Pricing sources

Generated from `src/lib/catalog.ts` by `src/lib/catalog.test.ts`; CI fails if they differ. After a price change, run `npm test -- -u`.

When a provider has announced a price rise, we list and use the higher price.

## OpenAI
- GPT-6.3 Astra (`gpt-6.3-astra`): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.3 Astra, prompts over 272,000 tokens: input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.3 Astra prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.3 Astra prompt caching (long prompts): write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.2 Sol, prompts over 272,000 tokens: input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.2 Sol prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.2 Sol prompt caching (long prompts): write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.1 Terra, prompts over 272,000 tokens: input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.1 Terra prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6.1 Terra prompt caching (long prompts): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6 Luna (`gpt-6-luna`): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6 Luna, prompts over 272,000 tokens: input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6 Luna prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-6 Luna prompt caching (long prompts): write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.6 Sol (`gpt-5.6-sol`): input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.6 Sol, prompts over 272,000 tokens: input $10 / output $45 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.6 Sol prompt caching: write $6.25 / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.6 Sol prompt caching (long prompts): write $12.5 / read $1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.4 (`gpt-5.4`): input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.4, prompts over 272,000 tokens: input $5 / output $22.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.4 prompt caching: write $2.5 / read $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-5.4 prompt caching (long prompts): write $5 / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4.1 (`gpt-4.1`): input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4.1 prompt caching: write $2 / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4.1 mini (`gpt-4.1-mini`): input $0.4 / output $1.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4.1 mini prompt caching: write $0.4 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4o (`gpt-4o`): input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4o prompt caching: write $2.5 / read $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4o mini (`gpt-4o-mini`): input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- GPT-4o mini prompt caching: write $0.15 / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- Caching rules: automatic; 30-minute default lifetime — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-24
- Batch: 50% off; batch prices are half of standard, including cached input — checked 2026-12-24

## Anthropic
- Claude Fable 5.2 (`claude-fable-5-2`): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Fable 5.2 prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Opus 5.6 (`claude-opus-5-6`): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Opus 5.6 prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Sonnet 5.6 (`claude-sonnet-5-6`): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Sonnet 5.6 prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 5.5, prompts over 100,000 tokens: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 5.5 prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 5.5 prompt caching (long prompts): write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Opus 4.8 (`claude-opus-4-8`): input $5 / output $25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Opus 4.8 prompt caching: write $6.25 / read $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Sonnet 4.6 (`claude-sonnet-4-6`): input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Sonnet 4.6 prompt caching: write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 4.5 (`claude-haiku-4-5`): input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Claude Haiku 4.5 prompt caching: write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Caching rules: opt-in; 5-minute cache, the cheaper of the two write options — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-24
- Batch: 50% off; documented to stack with prompt caching — checked 2026-12-24

## Google
- Gemini 4 Carbon (`gemini-4-carbon`): input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini 4 Carbon prompt caching: write $5 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then
- Gemini 4 Neon (`gemini-4-neon`): input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini 4 Neon prompt caching: write $3.75 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then
- Gemini Helium (`gemini-helium`): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini Helium prompt caching: write $1.875 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: ASSUMPTION: treated as a Gemini 4 model, so cache write is the 1.25x rate effective 2027-01-12
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini 4 Hydrogen prompt caching: write $1.875 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: cache write is the 1.25x rate effective 2027-01-12; free of surcharge until then
- Gemini 3.8 Flash (`gemini-3.8-flash`): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini 3.8 Flash prompt caching: write $1.5 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: price effective 2027-01-01; half this until 2026-12-31
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
- Gemini 3.5 Flash-Lite prompt caching: write $0.3 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-24
  - Note: ASSUMPTION: cache minimum is not listed for this model; 4,096 matches its siblings
- Caching rules: automatic; 5-minute minimum that applies to Gemini 4 from 2027-01-12 — https://aistudio.google.com/docs/caching — checked 2026-12-24
- Batch: 50% off; batch prices are half of standard, including cached input — checked 2026-12-24

## Mistral
- Mistral Large 4 (`mistral-large-4-0`): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral Large 4 prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral 5 Flash (`mistral-5-flash`): input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral 5 Flash prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral 5 Nano (`mistral-5-nano`): input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral 5 Nano prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Mistral Small 4 (`mistral-small-2603`): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- Caching rules: opt-in; ASSUMPTION: no lifetime is published, so we use the shortest seen elsewhere — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-24
- Batch: 50% off; ASSUMPTION: stacking with caching is undocumented, so we assume it does not — checked 2026-12-24

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
- DeepSeek V4 Pro prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Note: peak price; off-peak is half. ASSUMPTION: 1,024-token cache minimum, none published
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
- DeepSeek V4.1 Flash prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Note: peak price; off-peak is half. ASSUMPTION: 1,024-token cache minimum, none published
- Caching rules: automatic; docs say 'a few hours to a few days'; we use 1 hour — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-24
- Batch: 0% off; no batch API is documented — checked 2026-12-24

## Groq
- GPT-OSS 120B on Groq (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24
- GPT-OSS 120B on Groq prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24
- Qwen3.8 27B on Groq (`qwen/qwen3.8-27b`): input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24
- GPT-OSS 20B on Groq (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24
- GPT-OSS 20B on Groq prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-24
- Caching rules: automatic; cached data expires after 2 hours without use — https://console.groq.com/docs/prompt-caching — checked 2026-12-24
- Batch: 50% off; documented not to stack with caching — checked 2026-12-24
