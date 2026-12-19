export const TITLE = "Red Space Facts: On Venus a day lasts longer than a year";

export const SCENE_PLAN = [
  { id: "hook", visual: "Venus mesh turning, red marker on its surface, headline built word by word", camera: "slow push-in from wide to close", engine: "open-solar-system Venus mesh and procedural texture inside the explainer-video stage" },
  { id: "numbers", visual: "Sun, orbit ellipse and Venus moving on it; two live gauges, ORBIT 0 to 224.7 d and SPIN 0 to 243.0 d", camera: "fixed top-down; an inset shows Venus turning at a fixed camera angle", engine: "open-solar-system meshes (Sun, Venus); one stage clock drives both gauges" },
  { id: "backwards", visual: "Earth and Venus with rings of arrows showing spin direction (Earth counter-clockwise, Venus clockwise, seen from above the north pole)", camera: "pull-back to a high overhead view", engine: "open-solar-system Earth and Venus meshes and textures" },
  { id: "solarday", visual: "Venus close-up with a marker returning to the sunlit side; bar of one 224.7 d year; counter SUNRISES THIS YEAR 0, 1, 2", camera: "co-rotates with the orbit so the planet shows its day-night cycle", engine: "open-solar-system Venus mesh lit by the scene Sun; model windows computed from the orbit and spin constants" },
  { id: "clouds", visual: "descent into the cloud deck, whiteout with moving cloud banks, SURFACE 464 C", camera: "dive through the atmosphere shell into the cloud layers", engine: "open-solar-system Venus mesh and atmosphere shell" },
  { id: "cta", visual: "Venus returns small with DAY 243.0 d and YEAR 224.7 d and the closing question", camera: "slow pull-out", engine: "open-solar-system Venus mesh" },
];

export const INTEGRATION = {
  invocation: "`node platform/nrp/run-channel.mjs red-space-facts --out <dir>` clones both repos at their pinned commits, runs `npm ci` in explainer-video, copies open-solar-system's `js/` folder into the explainer stage, then calls explainer-video's own `core/render/render-video.mjs --aspect 9:16 --fps 30 --duration D --audio <mix>` against `nrp/red-space-facts/scene.html`. The scene imports `createPlanets()` from open-solar-system's `js/planets.js`.",
  produced: "- open-solar-system `createPlanets()` built 8 planet meshes in the page, including Venus (radius 4.5, orbit distance 120, 1024x512 procedural texture, atmosphere on) and Earth. This is logged in engine-evidence.json.\n- explainer-video's `render-video.mjs` drove headless Chrome frame by frame (`window.seekTo(t)`) and wrote the 1080x1920 30 fps MP4. The log is render.log.",
  scenes: "All six scenes. Every planet, the Sun and the atmosphere shell on screen is an open-solar-system mesh; the timeline, camera rig and frame capture are explainer-video.",
  inVideo: "contact-sheet.png shows the open-solar-system Venus and Earth textures in the scenes. Frames are sampled from the final MP4, not from a preview.",
  licence: "Both repos are MIT. Their code is cloned at render time and is not copied into this repo.",
  limits: "- Planet sizes and distances are artistic; the on-screen tags say ARTISTIC / NOT TO SCALE where that applies.\n- The solar-day window (116.75 d, 1.92 sunrises per year) is a MODEL computed from the orbit and spin figures, and is tagged MODEL on screen.\n- Venus's texture is procedural from open-solar-system, not a radar map of the real surface, and is not presented as one.\n- Scene text is set by the stage, not by the engine.",
  notUsed: "solar-system-threejs, three.js examples, remotion and remotion skills (explainer-video was the stage instead).",
};

export const IDENTITY = {
  palette: "near-black #03050A, signal red #FF4B3A, cream #F2E9DC, amber #FFB23E, dim grey #9A8F86; the values sit in the scene's palette block",
  type: "wide-tracked uppercase sans for headings, monospace for gauges and provenance chips",
  composition: "one subject per scene, centred in the middle band, headline above, gauge or stat below, captions in the bottom third, provenance chips top-left",
  animation: "gauges and rings driven by simulated time, a camera rig per scene, word-by-word headline builds, cloud-bank gradients",
  camera: "push-in, fixed top-down, overhead pull-back, co-rotating orbit camera, atmospheric descent",
  transitions: "short darkened flash on scene change, camera continuity into the next rig",
  sound: "suspense bed, a riser into each scene, an impact at each scene start, orbit and spin chimes at gauge milestones, a sunrise swell at each model sunrise, a hiss in the cloud descent",
  thumbnail: "Venus close-up, red marker, the line A DAY > A YEAR",
  different: "the only one of the eight that flies a camera through a lit 3D scene; the others are maps, a product screen, a pitch, a magazine layout, a brain, a subjective sequence",
};

export const SOUND = "Palette `space` in lib/sfx.py: synthesised with numpy, no samples. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years spoken as words. Mix: voice, music ducked by the voice (sidechain), SFX, then loudnorm to -18 LUFS.";

export const QA_NOTES = "- Headlines, gauges, rings and captions no longer collide in this render (third CI render, run 50494715834).\n- Captions keep numbers with units (FOUR HUNDRED SIXTY-FOUR DEGREES).\n- The ending is present and holds for the full run.\n- Known flaw: during the fade into the clouds scene the title SURFACE: 464 C briefly sits over the planet limb at low contrast (contact sheet tile 14).\n- The cloud whiteout is a tan field with moving bands. It reads as cloud but is not volumetric.\n- The orbit diagram in the numbers scene is on the small side.";

export const SCORE = { parts: { "Real engine execution and evidence": 18, "Motion in every scene": 16, "Visual quality and legibility": 13, "Factual grounding and honest labelling": 18, "Sound design and mix": 12, "Deliverable completeness": 8 }, note: "Own estimate from the contact sheet and metrics; no external reviewer has scored it." };
