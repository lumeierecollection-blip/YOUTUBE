# AIT-SHORT-20261230 evidence map

Retrieval date: 2026-12-30. Each spoken factual sentence is mapped below. The final sentence is explicitly an inference from the documented selection flow, not an observed performance result.

| ID | Spoken sentence/claim | Evidence excerpt or basis | Source |
|---|---|---|---|
| F1 | Chrome is rolling out automatic skill use; relevance depends on the page and what the user is trying to do. | Google says Gemini in Chrome can automatically apply saved skills “when they're relevant to the page you're viewing and what you're trying to get done”; article dated 10 Dec 2026 describes the update as rolling out. | https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/ |
| F2 | A user can invoke a skill manually and turn automatic use on/off per skill. | Google states a skill can be run via `/` or the `+` menu, and automatic use can be turned on or off for each skill. | https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/ ; https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop |
| F3 | Gemini first considers skill name and description, then reads full instructions if a skill fits. | Chrome Developers describes the three-stage process: sees only name and description; if one fits, reads the full SKILL.md; opens references when called for. | https://developer.chrome.com/blog/skills-in-gemini-in-chrome |
| F4 | Availability varies during rollout; no test-account availability is confirmed. | Google Help describes gradual rollout and eligibility variations by region, language, device, account, and administrator settings. | https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop |
| I1 | “The description is the first gate—not a promise Gemini will use it.” | Editorial inference from F3: description is used in the first selection stage, but the documentation does not guarantee selection or provide an accuracy rate. | https://developer.chrome.com/blog/skills-in-gemini-in-chrome |

## Important limitations

No live session was captured. No selection result, accuracy statistic, user behavior, or retention analytics is claimed. The official interface images used are documentation imagery, not this production's live account or a live test.