# AI Tested Short research record — AIT-SHORT-20261230

Status: research verified; production is in progress on branch `hermes/shorts-20261230`.

## Topic
Gemini in Chrome’s saved Skills: how automatic selection uses the page and request, and what the first selection gate actually sees.

Central question: When Gemini in Chrome chooses a saved skill automatically, what information is considered before its full instructions are read—and does the documentation promise that a skill will be used?

Why it is interesting: It changes how a user invokes a reusable workflow. Google documents both automatic selection and user controls, while Chrome’s developer documentation describes a lightweight first-stage filter. The distinction between a relevance decision and a guaranteed activation is an evidence-led explanatory angle. No audience-interest or analytics claims are made.

## Verified facts

| ID | Verified statement | Source |
|---|---|---|
| F1 | On 2026-12-10 Google announced three Chrome Skills updates: reference files, creating a skill through conversation, and automatic application of a saved skill when Google’s system considers it relevant to the page and request. | [1] |
| F2 | Google says users can still invoke skills manually and turn automatic use on or off for each skill. | [1], [3] |
| F3 | Chrome Developers documents a three-stage process: Gemini first considers skill names and descriptions, reads the selected skill instructions if one fits, and opens references only when the instructions call for them. The documentation also says Chrome uses at most one skill per request and supports up to 100 active skills. | [2] |
| F4 | Google Help says the updated experience is rolling out and availability depends on supported region, language, device, account and, for some managed accounts, administrator settings. No test-account availability has been verified. | [3] |

## Sources read

[1] Google, “Get more done in Chrome with 3 updates to skills,” 10 Dec 2026: https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/

[2] Chrome for Developers, Milica Mihajlija, “Build and import agent skills in Gemini in Chrome,” published 17 Nov 2026; page states content is CC BY 4.0 except otherwise noted: https://developer.chrome.com/blog/skills-in-gemini-in-chrome

[3] Google Chrome Help, “Customize your Gemini in Chrome experience”: https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop

Supplementary coverage reviewed: The Verge announcement coverage, 10 Dec 2026: https://www.theverge.com/tech/1053515/google-now-lets-you-ask-gemini-to-make-ai-skills-in-chrome

A static third-party compatibility check reported unsupported script files in some public skills, but did not test Chrome’s importer or selection behavior; not used as a performance claim: https://news.sulat.com/2026/12/17/gemini-chrome-skills/

## Topic novelty check

The numeric AI Tested topic log contains 136 entries, but is stale and includes unrelated legal topics. No Chrome Skills / automatic skill-selection topic appears in the log. Cross-checks included the recent prepared channel records: AIT-S1 chain-of-thought prompting, AIT-S2 Uber NTSB crash, the Tesla Autopilot crash plan, and the `seven/e8-ait` ICML reviewer prompt-injection video. This topic is distinct from those records and from the logged Gemini connected-apps preview, AI search comparisons, model benchmarks, and pricing rundowns.

## Visual and asset direction

Use genuine Chrome Skills interface screenshots from the cited Chrome Developers page where they directly support the narration, with CC BY 4.0 attribution. Candidate files: `https://developer.chrome.com/static/blog/skills-in-gemini-in-chrome/image/skills-library.png` and `https://developer.chrome.com/static/blog/skills-in-gemini-in-chrome/image/upload-skill.png`. Do not use the `download-skill.png` screenshot because it exposes a sample personal email address. Do not portray screenshots as a live test. Any explanatory decision-flow graphic must be clearly identified as illustrative, not as Chrome UI.

## Risks and unresolved questions

- No live interaction was captured; do not claim a test, accuracy result, or observed selection.
- Account availability remains unverified; rollout is gradual.
- Google provides no selection-accuracy or false-trigger rate in the reviewed sources.
- A Reddit thread search result could not be retrieved; it is not treated as evidence of audience sentiment.
- No actual performance analytics were consulted.