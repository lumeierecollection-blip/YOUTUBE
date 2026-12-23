// Shared pieces for the five Dopamine Loop long-form episodes (owner's brief, 23 Dec 2026): the research register format, the cast
// (one recurring lead per video, all drawn with the same film character system), and small scene builders.
// Research rule: every research sentence lists claims whose `excerpt` is copied from the PubMed abstract fetched by the dl-longform
// workflow (sources job -> dopamine-loop-longform-out/sources/<run>/<pmid>.txt). verify-claims.mjs fails the render if one does not match.
export const PM = (pmid, o) => ({ pmid, url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`, efetch: `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${pmid}&retmode=text&rettype=abstract`, ...o });
/** a research claim: status is one of experiment | correlation | review | meta-analysis | theory | interpretation | comment */
export const C = (src, excerpt, status, note = "") => ({ src, excerpt, status, note });
export const LOOKS = {
  maya: { skin: "#b07a58", hair: { style: "curly", color: "dark" }, top: "#b08a3e", bottom: "#3b3f4a", shoes: "#2a2220", seed: 11 },
  theo: { skin: "#d9a987", hair: { style: "short", color: "brown" }, top: "#4b5866", bottom: "#5e4231", shoes: "#2b2420", seed: 23 },
  jordan: { skin: "#8d5a3e", hair: { style: "short", color: "black" }, top: "#6c6a46", layer: "#4a4a32", bottom: "#2f3440", shoes: "#1f1a18", seed: 31, build: 1.05 },
  sam: { skin: "#e0b391", hair: { style: "bun", color: "auburn" }, top: "#8e4b33", bottom: "#3b3f4a", shoes: "#2a2220", seed: 37 },
  nia: { skin: "#6e4430", hair: { style: "braids", color: "black" }, top: "#8e4b33", bottom: "#4b5866", shoes: "#2a2220", seed: 41 },
  dev: { skin: "#c08f6a", hair: { style: "short", color: "black" }, top: "#36514f", bottom: "#3a3530", shoes: "#2a2220", seed: 43 },
  leo: { skin: "#dcae8e", hair: { style: "beanie", color: "brown" }, hat: "#5b3d45", top: "#3f4a5c", layer: "#2e3646", bottom: "#4a3b30", shoes: "#241e1b", seed: 53 },
  ava: { skin: "#e3b897", hair: { style: "long", color: "auburn" }, top: "#7f8a6a", bottom: "#3b3f4a", shoes: "#2a2220", seed: 61 },
  chris: { skin: "#c99a78", hair: { style: "short", color: "dark" }, top: "#2e2a2c", bottom: "#2a2a30", shoes: "#1c1a1a", seed: 67, build: 1.08 },
  // extras for study reconstructions and crowds (muted so the lead stays the focus)
  x1: { skin: "#a87456", hair: { style: "long", color: "black" }, top: "#5b3d45", bottom: "#3a3530", seed: 71 },
  x2: { skin: "#d6a684", hair: { style: "short", color: "blond" }, top: "#6c6a46", bottom: "#3b3f4a", seed: 73 },
  x3: { skin: "#7a4b35", hair: { style: "short", color: "black" }, top: "#8a7a5a", bottom: "#2f3440", seed: 79 },
  x4: { skin: "#e8c2a2", hair: { style: "bun", color: "brown" }, top: "#4b5866", bottom: "#4a3b30", seed: 83 },
  x5: { skin: "#b98a66", hair: { style: "curly", color: "brown" }, top: "#7a5537", bottom: "#2f3440", seed: 89 },
  x6: { skin: "#93603f", hair: { style: "braids", color: "dark" }, top: "#36514f", bottom: "#3a3530", seed: 97 },
};
// a person standing or sitting at x on the set's floor; extra keys merged
export const at = (x, y, o = {}) => ({ t: 0, x, y, ...o });
export const shot = (x, y, z, t = 0) => ({ t, x, y, z });
export const push = (a, b) => [{ t: 0, ...a }, { t: 1, ...b }];
// sound cues: amb = looping ambience id from platform/channels/dopamine-loop/charcoal/audio (CC0 motion-pack); sfx at a fraction of the beat
export const S = (amb, sfx = [], o = {}) => ({ amb, sfx, ...o });
