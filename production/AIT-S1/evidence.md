# AIT-S1 evidence list

Source: Jason Wei et al. (Google Research, Brain Team), *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models*, arXiv:2201.11903v6 (10 Jan 2023), https://arxiv.org/abs/2201.11903. Licence: CC BY 4.0, read on the arXiv abstract page on 2026-12-18. Pages and figures are shown with attribution.

| # | Sentence | Source text | Where |
|---|---|---|---|
| F1 | Google more than tripled an AI's math score without retraining it. | The authors are at Google Research. Figure 2 gives the PaLM 540B GSM8K solve rate as 18 % with standard prompting and 57 % with chain-of-thought prompting (57/18 = 3.2). The method is prompting only: "a few chain of thought demonstrations are provided as exemplars in prompting". | p.1 abstract, p.2 Fig. 2 |
| F2 | They only changed the examples in the prompt. | Same abstract sentence. | p.1 |
| F3 | This paper is called chain-of-thought prompting. | Title. | p.1 |
| F4 | Instead of questions with bare answers, they showed eight examples that write out every step. | Fig. 1 contrasts "A: The answer is 11." (standard) with a worked chain of thought. The abstract says "prompting a PaLM 540B with just eight chain-of-thought exemplars". | p.1 abstract, Fig. 1 |
| F5 | On grade-school math word problems, PaLM, a 540 billion parameter model, went from 18 percent to 57 percent. | GSM8K is a "benchmark of math word problems". Fig. 2 values are 18 and 57. GSM8K is a grade-school math dataset (Cobbe et al. 2021, cited in the paper). | p.2 Fig. 2 |
| F6 | That beat the previous best, a fine-tuned GPT-3 with a verifier. | "surpassing even finetuned GPT-3 with a verifier"; Fig. 2 "Prior best" 55. | p.1, p.2 |
| F7 | But it did not help small models. | "chain-of-thought prompting does not positively impact performance for small models" | p.5 |
| F8 | The gains only showed up around 100 billion parameters. | "only yields performance gains when used with models of ~100B parameters" | p.5, Fig. 4 |
| F9 | The paper's conclusion: step-by-step reasoning emerges with scale. | "such reasoning abilities emerge naturally in sufficiently large language models"; "chain-of-thought prompting is an emergent ability of model scale" | p.1 abstract, p.5 |
