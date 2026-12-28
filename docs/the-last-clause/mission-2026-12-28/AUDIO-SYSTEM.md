# Audio production system
Pipeline: TOPIC → ARGUMENT → EMOTIONAL PROGRESSION → MUSICAL CHARACTER → OWNER-APPROVED TRACK → TIMED AUDIO PLAN (per scene).

## Emotional taxonomy (shared catalogue)
| Emotion | Genres | Instrumentation | Tempo | Intensity | Texture | Melodic/atmos. | Suits | Avoid for |
|---|---|---|---|---|---|---|---|---|
| Suspicion | dark ambient, minimal electronic | low synth, muted pulses | 70-90 | low-mid | dry, close | atmospheric | corporate incentives, hidden fees | grief |
| Distrust | cinematic tension | detuned pads, sparse percussion | 60-80 | mid | grainy | atmospheric | broken promises, cover-ups | wonder |
| Unease | drone ambient | sustained low strings/synth | free | low | wide, dark | atmospheric | surveillance, data | triumph |
| Paranoia | experimental electronic | ticking, irregular pulses | 90-110 | mid | thin, nervous | atmospheric | tracking, manipulation (use sparingly) | factual explainers |
| Curiosity | light electronic, plucked | marimba, pizzicato, soft synth arps | 90-110 | low | clean | melodic-light | openings, mechanisms | tragedy |
| Mystery | ambient cinematic | celesta, reversed textures | 60-80 | low | airy | atmospheric | unknown causes | comedy |
| Tension | cinematic | ostinato strings, low brass swells | 80-100 | mid-high | dense | rhythmic | escalation | reflection |
| Anticipation | cinematic build | rising pads, risers | 90-120 | rising | layered | rhythmic | pre-reveal | aftermath |
| Authority | orchestral minimal | low strings, timpani rolls | 60-80 | mid | full | melodic | institutions, courts | intimacy |
| Intimidation | dark cinematic | sub drones, metallic hits | 50-70 | high | heavy | atmospheric | market power | human stories |
| Discomfort | dissonant ambient | clusters, bowed metal | free | low-mid | rough | atmospheric | harms, contradictions | celebration |
| Empathy | piano/strings | solo piano, soft cello | 60-80 | low | warm | melodic | personal impact | corporate data |
| Sadness | neo-classical | piano, strings | 50-70 | low | warm | melodic | loss, isolation | mechanism |
| Grief | neo-classical sparse | solo instrument, long rests | 40-60 | very low | bare | melodic | deaths (rare, careful) | anything else |
| Isolation | sparse ambient | single piano notes, room tone | slow | very low | empty | atmospheric | loneliness economy | crowds |
| Reflection | ambient/piano | pad + piano | 60-80 | low | soft | either | counterweight, verdict | openings |
| Hope | uplifting ambient | warm pads, gentle piano | 80-100 | low-mid | bright | melodic | solutions, reforms | harms |
| Wonder | cinematic ambient | wide pads, bells | 60-90 | mid | expansive | atmospheric | cities, scale | fees |
| Discovery | light cinematic | plucks over pads | 90-110 | mid | clear | melodic | "here's how it works" | grief |
| Urgency | electronic/cinematic | fast pulse, percussion | 110-130 | high | driving | rhythmic | deadlines (rare) | reflection |
| Triumph | orchestral | brass, full strings | 90-120 | high | full | melodic | rarely fits TLC | most TLC topics |
| Calm investigation | minimal electronic/ambient | soft pulse, light keys | 80-100 | low | clean | rhythmic-light | default under explanation | climaxes |

## Topic → progression (TLC)
Attention economy: curiosity → unease → suspicion → reflection (restrained electronic pulse, dark ambient). Loneliness economy:
isolation → empathy → discomfort → reflection (sparse piano, soft strings). Corporate influence: suspicion → tension → revelation
(low cinematic tones). Consumerism/subscriptions: recognition → discomfort → reflection (repetitive minimal electronics). City and
society: wonder → contrast → unease → contemplation. Work and productivity: recognition → frustration → reflection (subtle pulses,
restrained piano). Media influence: curiosity → distrust → tension → resolution. These are directions, not assignments.

## Music source and approval
YouTube Audio Library only, chosen by the owner in YouTube Studio (sign-in required; the planner could not open it, so no track is
named anywhere in this plan). Catalogue row per track: title, artist, genre, mood, duration, attribution requirement, licence line,
emotion categories, narration suitability, intended use, verified-by, date. Nothing is downloaded or mixed until a row is marked
approved by the owner. Until then, renders use a generated placeholder bed and say so. Other channels' rules are unchanged (Rival
Lines and Red Space Facts stay voice only).

## Layers
Narration (always dominant, -18.5 LUFS stem), music (-40 LUFS stem, ducked under speech, can drop out for a reveal), SFX (-30 LUFS
stem, only on visible events, ≤ 1 per 1.5 s), ambience (only for real, shown locations), designed silence (0.3-0.5 s before a
document reveal; music out for the hardest line). Mixer: `tools/audio-mix/mix_stems.sh`, final -18 LUFS, TP ≤ -1.5 dBTP. Per-scene
audio plan fields: emotional intent, music role, track id, start/end, fade, duck, SFX events, ambience, silence, transition reason.
The Moon study did not listen to Moon's audio; nothing here claims to copy or measure Moon's sound.
