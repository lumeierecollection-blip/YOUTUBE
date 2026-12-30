# Gemini in Chrome saved Skills — research record

Retrieved 2026-12-30. The subject is distinct from the earlier AI letter-count experiment, Uber-crash Short, and ICML prompt-injection draft; it continues the already researched topic.

## Central question
What does Gemini in Chrome inspect before it selects a saved Skill, and does a match guarantee use?

## Verified findings
- Automatic use is described as relevant to the active page and the user's request; availability is rolling out gradually. [G1][G3]
- Manual invocation and per-Skill automatic-use controls are documented. [G3]
- Chrome Developers documents a first gate using the Skill name and description; if it fits, Gemini reads the full SKILL.md. [G2]
- Reference files are opened only when the Skill instructions call for them. [G2]
- ‘First gate, not a guarantee’ is an editorial inference. No selection accuracy, activation rate, account availability, or model-performance statistic is claimed. [G2]

## Visual and rights record
Four original white-background code-rendered diagrams: page/request relevance gate; manual and per-Skill controls; numbered selection flow; conditional references branch. All are labelled as illustrative, not Chrome UI. No screenshots, live capture, or third-party visual assets.

## Sources
[G1] Google product announcement, 2026-12-10: https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/
[G2] Chrome for Developers, 2026-11-17, CC BY 4.0 per page: https://developer.chrome.com/blog/skills-in-gemini-in-chrome
[G3] Google Chrome Help: https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop

No live feature test or private/account-specific result was performed.