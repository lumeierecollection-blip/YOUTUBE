# Channel studies and next-video pre-production

Entry point for the next production run. Everything here is **pre-production**: no render, no upload.

| Read | File |
|---|---|
| What evidence we really have (and don't) | `EVIDENCE-REGISTER.md` |
| Media ↔ channel mapping, slot 03 = The Last Clause | `CHANNEL-MEDIA-MAP.md` |
| Per-channel dossiers | `dossiers/*.md` |
| Per-channel production bibles (19 sections) | `bibles/*.md` |
| Next-video packages (19 sections each) | `next-video/<channel>/PACKAGE.md` |
| Per-channel readiness | `READINESS-REPORT.md` |

## Next video per channel
- Hidden Past: Kaliningrad — `next-video/hidden-past/PACKAGE.md` (facts need re-fetch first)
- AI Tested: "4 AIs, 10 tries, 8.8 − 8.11" — `next-video/ai-tested/PACKAGE.md`
- The Last Clause: two proposed FTC ticket orders — `next-video/the-last-clause/PACKAGE.md`
- Rival Lines: two Clásicos, 11 goals from 5.04 xG — `next-video/rival-lines/PACKAGE.md`

Validate: `python3 reverse-engineering/scripts/validate_studies.py` (also run by `.github/workflows/channel-studies-check.yml`).
Production config (`config/*.json`), upload code and workflows are **not** changed by this work.
