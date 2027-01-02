import { chooseHook } from "../../../../platform/script-engine/hooks.mjs";
const claims = [{ claim: "Alexandr Wang Meta AI chief called humans stupid on tape, a recording The New York Times obtained; he apologised", excerpt: "Meta's AI boss warned we should not hand society to AI. AI chief, humans are stupid, slur, apology" }];
const H = ["Before you trust AI, hear what Meta's AI chief called you.", "Hear what Meta's AI chief called you before he apologised.", "Meta's AI chief called humans stupid. It was on tape.", "Why did Meta's AI chief call humans stupid on tape?", "Your boss of AI? Meta's chief called you stupid.",
  "Meta's AI chief warned you about AI. Then this tape came out.", "Before you trust AI bosses, hear what Meta's chief called you.", "What does Meta's AI chief really think about you?"];
const r = chooseHook(H.map((text) => ({ text })), { claims, payoff: "what Meta's AI chief really thinks about humans: he called them stupid on tape, then apologised", central_question: "What does Meta's AI chief really think about you and AI?" });
for (const h of [...r.options].sort((a, b) => b.score - a.score)) console.log(h.score, h.honest ? "ok " : "NO ", h.text, h.dishonest_reasons.join("; "));
console.log("PICK:", r.selected?.text);
