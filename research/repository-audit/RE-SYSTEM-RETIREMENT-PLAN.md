# Retirement plan: old reverse-engineering system

Replace, not repair. Status on 2026-12-17: the replacement toolchain exists on this branch; nothing on `main` was changed.

## What the old system is

- `reverse-engineering/` (scripts: acquire, align, analyze_item, audio, auto_roi, aggregate, build_catalogue; benchmark folder; registry and catalogue JSON; README, CANDIDATES, LIMITATIONS, BENCHMARK-RESULTS).
- Workflows: `.github/workflows/re-pipeline.yml`, `channel-studies-check.yml`, `clone-research.yml`.
- A derived output, `config/clone-grammar.json`, produced by `scripts/derive-clone-grammar.mjs`.

## What the replacement is

| Need | Replacement |
|---|---|
| Shot, audio, caption and SFX breakdown of a reference | rea-video `decompose` (pinned commit `5a36ddad`) |
| Transcript | rea-video `asr` |
| Cuts inside picture-in-picture layouts | PySceneDetect |
| One command per reference | `tools/reference-analysis/analyse.sh` |
| Runner proof | `.github/workflows/reference-analysis.yml` |
| Per-channel, per-format library and playbooks | `research/reference-library/` |

Benchmark evidence for the choice is in `research/tool-benchmarks/`. The old system's own benchmark did not measure whether its output matched real references.

## Coupling that blocks deletion

`config/clone-grammar.json` is read by production code, so deleting the old system outright would break rendering:

| Consumer | Role |
|---|---|
| `src/skills/remotion-render/clone/clone-plan.js`, `render.js` | Renderer layout plan |
| `scripts/gate-clone-cadence.mjs` | Cadence gate |
| `scripts/lib/novelty.mjs`, `scripts/lib/clone-ground.mjs` | Novelty and grounding checks |
| `scripts/qa-canvas-render.mjs`, `scripts/local-audit.cjs` | QA |
| `scripts/__tests__/clone-layout.test.js` | Tests |
| `.github/workflows/layout-proof.yml` | Workflow using the cadence gate |
| `CLAUDE.md`, `CHECK-REGISTER.md` | Instructions that name the old files |

`reverse-engineering/scripts/*` is referenced only by `re-pipeline.yml`, `channel-studies-check.yml` and `docs/channel-studies/README.md`, so that part can go first.

## Staged retirement (each step on a branch, reviewed, none on `main` without owner approval)

1. Done: new toolchain and library on `rebuild/reference-first`.
2. Mark the old system retired: add `reverse-engineering/RETIRED.md` and disable `re-pipeline.yml`, `channel-studies-check.yml` and `clone-research.yml` (change the trigger to `workflow_dispatch` only, then delete after step 4).
3. Break the coupling: replace `config/clone-grammar.json` with per-channel, per-format playbook files generated from `research/reference-library/`, and change the consumers above to read them. The cadence gate must then check against the playbook range for the channel and format, not one global grammar.
4. Delete `reverse-engineering/`, `scripts/derive-clone-grammar.mjs`, the three workflows and their docs once step 3 passes the render tests.
5. Remove the old files from `CLAUDE.md` and `CHECK-REGISTER.md`.

## Risks

- Step 3 changes the renderer's inputs. It needs render tests before and after. Remotion stays the renderer until the OpenFilm test proves otherwise.
- The playbooks currently hold 1 to 4 references per cell. Switching the gate to them before the library grows would trade a poorly measured grammar for a thinly measured one. Gate on playbook ranges only after at least 5 Shorts and 3 long-form references per channel.
