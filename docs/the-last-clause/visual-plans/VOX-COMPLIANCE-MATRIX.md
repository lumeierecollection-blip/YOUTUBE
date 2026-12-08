# Scene-level Vox compliance matrix

Status: derived mechanically from the ten visual plans in this folder, one row per scene that states a type and a level. It records what each scene is built from, which energy level the plan gives it, which missing extension it depends on, and whether it is built. It does not say a scene is compliant, because nothing in the plans has been rendered and inspected. A row becomes compliant only when a rendered clip has been compared with the plan.

The rubrics this matrix is checked against are the ones already in the repository, not a new scale: scene-director energy 1 to 10 with one dominant element and at most three; mograph-critic (no hold over 0.5 s without movement, near-constant velocity is a defect); MOTION-GRAPHICS-MANUAL Part D frame tokens; the no-text-only-screen rule recorded in project memory. See `../creative-system/VOX-STYLE-SYSTEM-DISCOVERY.md`.

Extensions: E1 tone per highlight on `source`; E2 tag rail on `source`; E3 COUNT (a number that builds); E4 portrait port of `world`, `chapter`, `reel`.

| Video | Scene | Type | Level | Built from | Needs | Build status | Risk |
|---|---|---|---|---|---|---|---|
| LONGFORM-01 | K01 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | built in the motion test (unseen) | - |
| LONGFORM-01 | K02 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-01 | K03 | source | 5 | `court.jsx` source (real page, push, markers) | E1 | plan | - |
| LONGFORM-01 | K04 | reel | 6 | `world.jsx` WORLD.reel (footage shots, glitch / defocus / whip joins) | - | built in the motion test (unseen) | - |
| LONGFORM-01 | K05 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | built in the motion test (unseen) | - |
| LONGFORM-01 | K06 | quote | 4 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-01 | K07 | source | 5 | `court.jsx` source (real page, push, markers) | - | built in the motion test (unseen) | - |
| LONGFORM-01 | K08 | source | 5 | `court.jsx` source (real page, push, markers) | E2 | plan | - |
| LONGFORM-01 | K09 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-01 | K10 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-01 | K11 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L01 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L02 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L03 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-02 | L04 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L05 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L06 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-02 | L07 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L08 | source | 6 | `court.jsx` source (real page, push, markers) | E2 | plan | - |
| LONGFORM-02 | L09 | source | 6 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L10 | amount/world | 7 | `court.jsx` amount | E3 | plan | - |
| LONGFORM-02 | L11 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L12 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L13 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-02 | L14 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L15 | quote | 4 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-02 | L16 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L17 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L18 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| LONGFORM-02 | L19 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L20 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-02 | L21 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-03 | T01 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-03 | T02 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-03 | T03 | quote | 4 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-03 | T04 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-03 | T05 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-03 | T06 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-03 | T07 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-03 | T08 | quote | 4 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-03 | T09 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-03 | T10 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-03 | T11 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M01 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-04 | M02 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M03 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-04 | M04 | quote | 5 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-04 | M05 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M06 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-04 | M07 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M08 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-04 | M09 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M10 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-04 | M11 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-05 | A01 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-05 | A02 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-05 | A03 | quote | 5 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-05 | A04 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-05 | A05 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-05 | A06 | world | 8 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-05 | A07 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| LONGFORM-05 | A08 | quote | 5 | `court.jsx` quote (white card) | - | plan | text card; breaks the no-text-only-screen rule unless the source page sits behind it. Fix before build. |
| LONGFORM-05 | A09 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| LONGFORM-05 | A10 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| LONGFORM-05 | A11 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-01 | 0 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-01 | 1 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-01 | 2 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-01 | 3 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-01 | 4 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-02 | 0 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| SHORT-02 | 1 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-02 | 2 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-02 | 3 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-03 | 0 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| SHORT-03 | 1 | chapter | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| SHORT-03 | 2 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-03 | 3 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-03 | 4 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-04 | 0 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| SHORT-04 | 1 | source | 5 | `court.jsx` source (real page, push, markers) | - | plan | - |
| SHORT-04 | 2 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-04 | 3 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-05 | 0 | world | 7 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | E3 | plan | - |
| SHORT-05 | 1 | chapter/source | 5 | `world.jsx` WORLD.chapter (typed heading, dated rule, black beat) | - | plan | - |
| SHORT-05 | 2 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |
| SHORT-05 | 3 | world | 6 | `world.jsx` WORLD.world (camera world: nodes, edges, title, footage window) | - | plan | - |

Rows: 87. Scenes that rest on an extension that does not exist: 15. Quote cards flagged as text-only risk: 7.
