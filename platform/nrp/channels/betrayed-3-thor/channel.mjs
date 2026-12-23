// betrayed Short 3 (v3): why Thor lost to Doom. Set: one split second, stretched on a time ruler. Thor and Doom are
// cut-outs from official stills; the unmasking has no released still, so Doom's masked still and Tony Stark's face from
// Endgame footage stand side by side, each labelled, with no morph. The hesitation becomes a gap on the ruler.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "hard hits: full-frame footage, short phrase captions on their own strip, flash on the mask, red flash and shake on the blast",
  MEDIA: {
    fightW: vclip(HDV.SL, 80.8, 2.2, 0.5, "Thor's lightning and Doctor Doom on the battlefield"),
    thorEyes: vclip(HDV.SL, 77.4, 2.6, 0.3, "Thor, eyes alight"),
    doomMaskS: vstill(HDV.SL, 85, "Doctor Doom's mask, close"),
    tonyC: { clip: true, hd: true, src: HDV.RET, ss: 10.7, t: 0.8, vf: "crop=ih*1.2:ih:iw*0.5-ih*0.6:0", credit: "MARVEL STUDIOS · THE RETURN FEATURETTE VIA DISNEY", rights: "Avengers: Endgame (2019) footage inside Disney's Avengers: Doomsday featurette (1080p); muted", subject: "Tony Stark in Avengers: Endgame (2019)" },
    blastS: vstill(HDV.SL, 83, "Thor's lightning at Doom's mask"),
    loveS: vstill(HDV.SL, 62, "A girl at Thor's side (Special Look)"),
    thorTank: vstill(HDV.SL, 63, "Thor at home (Special Look)"),
    wideS: vstill(HDV.SL, 81, "Thor and Doctor Doom, wide"),
  },
  SCENE_PICS: [["fightW"], ["thorEyes"], ["doomMaskS", "tonyC"], ["blastS"], ["thorTank"], ["loveS", "thorTank"], ["wideS", "doomMaskS", "tonyC"]],
  BEATS: [
    { be: ["^beating", 1.0] },
    { od: ["^odin", 0.3], ki: ["^killed", 2.8] },
    { ma: ["^mask", 0.9], to: ["^tony", 1.7], fa: ["^face", 2.2] },
    { he: ["^hesitated", 0.2], bl: ["^blasted", 1.3], ch: ["^chest", 2.1] },
    { de: ["^death", 1.2], bl: ["^bloody", 0.9] },
    { pr: ["^promised", 0.4], lo: ["^love", 1.3], ho: ["^home", 2.2] },
    { lo: ["^lost", 0.2], fa: ["^face", 0.9], kn: ["^knew", 1.4] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "be", label: "this close", visual: "the word lands", level: 0.3 },
    { kind: "lowhit", i: 1, key: "od", off: -0.1, label: "the charge rises", visual: "Odin's power fills a column", level: 0.4 },
    { kind: "snap", i: 2, key: "to", label: "the face", visual: "Tony Stark's face beside Doom's mask", level: 0.4 },
    { kind: "impact", i: 3, key: "bl", off: 0.05, label: "the blast", visual: "the frame flashes red and shakes", level: 0.55 },
    { kind: "lowhit", i: 6, key: "lo", off: -0.1, label: "the loss", visual: "the wide shot, then the two faces", level: 0.3 },
  ],
});
