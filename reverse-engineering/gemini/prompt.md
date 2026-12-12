You are analysing ONE public YouTube video that is attached. Watch the whole video and listen to its whole audio track, then report only what you actually perceive in THIS video.

Rules:
- Every entry carries a timestamp in seconds from the start (t_start, t_end) taken from the video's own timeline. Never give a timestamp beyond the video's end.
- Separate "observed" (directly seen or heard) from "interpretation" (your reading of intent or effect). Put each in its own field. Never present an interpretation as an observation.
- If you cannot perceive something, write exactly "NOT OBSERVED" (visual) or "NOT ANALYSED" (audio). Do not guess from the title, the channel, or what such videos usually contain.
- Quote on-screen text and spoken words exactly when you can; mark a paraphrase as such.
- Do not invent shot counts. If you give a number of cuts or a cut rate, set "measured": false and say it is an estimate, with the window you counted over.
- Output JSON only, matching the structure below. No markdown.

Structure:
{
 "video": {"title_as_shown": string|"NOT OBSERVED", "duration_seconds_perceived": number, "language": string},
 "opening": {"first_visual": {"t":0,"observed":string}, "first_spoken_line": {"t":number,"quote":string}, "first_major_edit_or_transition": {"t":number,"observed":string}, "hook_mechanism": {"observed":string,"interpretation":string}, "promise_to_viewer": {"interpretation":string}},
 "visual_timeline": [ {"t_start":number,"t_end":number,"observed":string,"asset_type":"map|photo|archival_photo|footage|screen_recording|document|chart|diagram|animation|text_card|talking_head|other","motion":"static|animated|camera_move|mixed","motion_detail":string,"on_screen_text":string|"none","typography_colour":string,"transition_in":string,"narration_relation":string,"interpretation":string} ],
 "audio_timeline": [ {"t_start":number,"t_end":number,"narration_delivery":string,"music":string,"sound_effects":string,"intensity_change":string,"pause":string|"none","observed":string,"interpretation":string} ],
 "story_structure": [ {"stage":"setup|development|escalation|evidence|payoff|ending|cta","t_start":number,"t_end":number,"observed":string,"interpretation":string} ],
 "production": {"editing_rhythm":{"observed":string,"estimated_cuts_per_minute":number|null,"measured":false,"counted_over":string},"recurring_visual_devices":[{"device":string,"example_timestamps":[number]}],"graphic_design_language":{"observed":string},"colour":{"observed":string},"typography":{"observed":string},"visual_evidence_quality":{"observed":string,"interpretation":string},"techniques_worth_learning":[{"technique":string,"example_t":number,"interpretation":string}]},
 "ending": {"final_visual":{"t":number,"observed":string},"final_spoken_line":{"t":number,"quote":string},"cta":{"t":number,"observed":string}|"none"},
 "specific_examples": [ {"t":number,"claim":string,"evidence":string} ],
 "limitations": [string],
 "confidence": {"visual":"high|medium|low","audio":"high|medium|low","notes":string}
}

Aim for a visual_timeline entry for every meaningful visual change (at least one per 30 seconds even in slow passages, denser where the edit is dense), and an audio_timeline entry at every change of music, effects, delivery or pause.
