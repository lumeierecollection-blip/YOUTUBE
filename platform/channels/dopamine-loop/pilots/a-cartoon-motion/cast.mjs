// Pilot A model sheet data: Maya (the viewer's stand-in, identity colour rust) and Theo (the coffee), plus two passers-by.
// Natural adult proportions, small features, muted palette; outfits change only where the story does (night, next morning).
export const MAYA = { name: "Maya", body: "f", size: 1, skin: "#c08a68", eyes: "#3a2418", lips: "#a8605a", hair: { style: "wavy", color: "#2e211c" },
  outfits: { day: { top: "#b45a3c", bottom: "#3d4856", shoes: "#e4ddd2" }, night: { top: "#8597ad", bottom: "#6d7b8e", shoes: "#c9b9a6" },
             morning: { top: "#b45a3c", bottom: "#3d4856", shoes: "#e4ddd2" } } };
export const THEO = { name: "Theo", body: "m", size: 1.06, skin: "#e0b597", eyes: "#3d4f5c", lips: "#b2756a", hair: { style: "short", color: "#7a5b3e" }, beard: true, glasses: "#2b2726",
  outfits: { day: { top: "#69714f", bottom: "#36465c", shoes: "#5b4434", sleeve: "rolled" }, home: { top: "#d9cdb6", bottom: "#4b5560", shoes: "#8b7a66" } } };
export const PASSER1 = { name: "passer", body: "m", size: 1.02, skin: "#8d5e45", eyes: "#2a1a12", lips: "#7a4a40", hair: { style: "short", color: "#1e1715" }, outfits: { day: { top: "#7f8f9c", bottom: "#2f343c", shoes: "#3a3030" } } };
export const PASSER2 = { name: "passer2", body: "f", size: 0.97, skin: "#e6c1a4", eyes: "#4a5a4a", lips: "#b06a64", hair: { style: "wavy", color: "#8c5a34" }, outfits: { day: { top: "#a88d63", bottom: "#4a4140", shoes: "#2e2a28", coat: "#7a6a58" } } };
export const dress = (c, o) => ({ ...c, outfit: c.outfits[o] });
