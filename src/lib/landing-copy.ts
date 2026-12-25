/** Mirrored in LANDING_COPY.md. */
export const HERO = {
  headline: "Is your LLM overkill for the job?",
  subheadline: "Describe what you run. See what it should cost, which model would do, and where every number comes from.",
};

export const FAQ = [
  {
    question: "How accurate is this?",
    answer:
      "Prices come from each provider's official page and carry the date we checked them. The estimate is only as good as your token counts, and it assumes steady traffic. Treat it as a reason to run a test, not as a quote.",
  },
  {
    question: "Is my data stored?",
    answer:
      "Your report is stored so its link works: models, volumes and savings. If you ask for an email, we store your address and anything else you add to that form, and none of it appears on the public page. The description you type is sent to Anthropic to fill in the form. We don't store it.",
  },
  {
    question: "How do you know the cheaper model is good enough?",
    answer:
      "We use a public benchmark score and set a minimum for each task and quality level. That tells you which model to test first. It can't tell you how it handles your prompts, so try it on real examples before you switch.",
  },
  {
    question: "Why does a cheap model sometimes cost more than you'd expect?",
    answer:
      "Many small models think at length before answering, and you pay for that as output. We add each model's measured overhead, so our numbers can be higher than a calculator that only compares token prices.",
  },
  {
    question: "What's in it for Meterline?",
    answer:
      "Meterline sells discounted API capacity, so teams with big bills are potential customers. The recommendations are plain arithmetic and never favour Meterline. If your setup is already fine, we'll tell you.",
  },
];
