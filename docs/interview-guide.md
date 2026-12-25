# Customer conversation guide (10-15 minutes)

Who: someone who sees the LLM API bill. Aim for three different situations, for
example a solo founder, an engineer at a funded startup, and a lead at a larger company.

## Message to send
> Hey [name], I'm building a free tool that works out whether a team is overpaying
> for LLM APIs. I'm not selling anything. Could I ask you about how you picked your
> model and what your bill looks like? 15 minutes, any time before Sunday.

## Ask about what happened, not what they would do
1. What do you use LLM APIs for, and which model is each part on?
2. How did you pick that model? When did you last reconsider it?
3. Roughly what do you spend a month? Who looks at that number?
4. Tell me about the last time the bill surprised you. What did you do next?
5. Have you tried a cheaper model? What happened? What stopped you?
6. Do you know your average tokens per request? Where would you look it up?
7. Do you use caching or batch? If not, why not?
8. (Show the tool or a sketch.) What here do you not believe?

## Write down during the call
- Exact words, at least 3 quotes. Ask permission to quote, and whether to use a name or initials.
- Role, company stage, approximate monthly spend.
- The most surprising thing. If nothing surprised you, ask "why?" once more.
- One thing this changes in the product. "Nothing" is not an answer.

## What each answer could change
| If they say | Then reconsider |
|---|---|
| "We can't send data to provider X" | A provider exclusion filter |
| "Switching isn't worth it for that much" | The 10% minimum gain in `engine.ts` |
| "I don't know my token counts" | How much weight the plain-English box gets |
| "I'd never trust a benchmark for my task" | How the results page presents quality tiers |
