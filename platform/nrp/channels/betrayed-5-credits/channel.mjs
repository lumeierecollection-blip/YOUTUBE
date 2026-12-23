// betrayed Short 5 (v3): what plays after Avengers: Doomsday ends. Set: a credits scrubber with a marker for each moment,
// in the order they play. The songs are drawn discs with typed labels (no album art); Patrick Stewart is a cut-out from
// the Looper still; the post-credits scene has no released still, so it is set in type and says so. Battleworld is
// Den of Geek's reading and is tagged as theirs, over Marvel's Doom still.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "v3 directed: a credits scrubber across the top with a playhead jumping marker to marker; drawn vinyl discs with typed labels, Stewart cut-out with the salute as kinetic type, the post-credits scene in type (no still exists), Doom still for Den of Geek's Battleworld reading",
  MEDIA: {
    titleS: vstill(HDV.FT, 84.5, "Doctor Doom in his castle hall"),
    doomMaskS: vstill(HDV.SL, 85, "Doctor Doom's mask, close"),
    stewartS: vstill(HDV.TR, 78, "Patrick Stewart as Charles Xavier"),
    doomArmsS: vstill(HDV.FT, 138.5, "Doctor Doom, arms out, on the battlefield"),
    keyart: { src: "images/disney-doomsday-01.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday key art from Disney's film page", subject: "Avengers: Doomsday key art poster" },
    stewartB: { layer: "layers/stewartB.webp", src: "images/looper-postcredits-02.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Patrick Stewart as Charles Xavier, cut from the still (BiRefNet matte)" },
    doomCastle: { src: "images/wrap-postcredits-02.jpg", credit: `${MS} VIA THEWRAP`, rights: "Marvel Studios still, credited 'Marvel' by TheWrap", subject: "Robert Downey Jr. as Doctor Doom in Avengers: Doomsday" },
  },
  SCENE_PICS: [["titleS"], ["titleS"], ["titleS"], ["doomMaskS"], ["stewartS"], [], ["doomArmsS"]],
  BEATS: [
    { pl: ["^plays", 0.5], en: ["^ends", 2.0] },
    { ba: ["^back", 0.4], ac: ["^acdc", 1.6] },
    { al: ["^all", 0.3], ma: ["^madvillain", 1.0], mf: ["^mf", 1.8] },
    { pe: ["^persona", 1.4], do: ["^doctor", 1.9] },
    { sa: ["^salutes", 1.0], pa: ["^patrick", 1.6], pr: ["^professor", 2.6], ca: ["^captain", 3.2] },
    { hu: ["^hulk", 1.4], di: ["^dinosaur", 2.4], fi: ["^field", 3.4] },
    { de: ["^den", 0.05], ba: ["^battleworld", 1.4], se: ["^secret", 2.2] },
  ],
  CUES: [
    { kind: "snap", i: 1, key: "ba", off: -0.1, label: "playhead to the first song", visual: "the first disc spins up", level: 0.35 },
    { kind: "snap", i: 2, key: "al", off: -0.1, label: "playhead to the second song", visual: "the second disc slides in", level: 0.35 },
    { kind: "ink", i: 3, key: "pe", dur: 0.6, label: "the link draws", visual: "a line draws from the disc to Doom" },
    { kind: "paper", i: 4, key: "sa", off: -0.3, label: "mid-credits", visual: "Stewart and the salute", level: 0.3 },
    { kind: "snap", i: 5, key: "hu", off: -0.1, label: "post-credits", visual: "the scene in type", level: 0.35 },
    { kind: "lowhit", i: 6, key: "ba", off: -0.05, label: "Battleworld", visual: "Doom's still with Den of Geek's reading", level: 0.4 },
  ],
});
