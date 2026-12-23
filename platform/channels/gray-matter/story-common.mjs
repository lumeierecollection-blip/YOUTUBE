/** Shared pieces for the story samples. Every excerpt is copied from a file under sources/round2 (fetched on GitHub Actions). */
export const PROVISIONAL = "hand-planned sample, not from the script engine";
const EPMC = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";
export const SRC = {
  blakemore1998: { source_id: "blakemore1998", file: "sources/round2/tickle-1998.raw", url: `${EPMC}?query=TITLE:%22Central%20cancellation%20of%20self-produced%20tickle%20sensation%22&format=json&resultType=core`, published: "1998", doi: "10.1038/2870", title: "Central cancellation of self-produced tickle sensation", journal: "Nature Neuroscience", authors: "Blakemore, Wolpert and Frith", licence: "abstract only, facts only" },
  blakemore1999: { source_id: "blakemore1999", file: "sources/round2/tickle-1999.raw", url: `${EPMC}?query=TITLE:%22Spatio-temporal%20prediction%20modulates%20the%20perception%20of%20self-produced%20stimuli%22&format=json&resultType=core`, published: "1999", doi: "10.1162/089892999563607", title: "Spatio-temporal prediction modulates the perception of self-produced stimuli", journal: "Journal of Cognitive Neuroscience", authors: "Blakemore, Frith and Wolpert", licence: "abstract only, facts only" },
  blakemore2000: { source_id: "blakemore2000", file: "sources/round2/tickle-2000.raw", url: `${EPMC}?query=TITLE:%22Why%20can%27t%20you%20tickle%20yourself%22&format=json&resultType=core`, published: "2000", doi: "10.1097/00001756-200008030-00002", title: "Why can't you tickle yourself?", journal: "NeuroReport", authors: "Blakemore, Wolpert and Frith", licence: "abstract only, facts only" },
  blakemore2001: { source_id: "blakemore2001", file: "sources/round2/tickle-cerebellum.raw", url: `${EPMC}?query=TITLE:%22The%20cerebellum%20is%20involved%20in%20predicting%20the%20sensory%20consequences%20of%20action%22&format=json&resultType=core`, published: "2001", doi: "10.1097/00001756-200107030-00023", title: "The cerebellum is involved in predicting the sensory consequences of action", journal: "NeuroReport", authors: "Blakemore, Frith and Wolpert", licence: "abstract only, facts only" },
  boyke2008: { source_id: "boyke2008", file: "sources/round2/juggle-elderly.raw", url: `${EPMC}?query=TITLE:%22Training-induced%20brain%20structure%20changes%20in%20the%20elderly%22&format=json&resultType=core`, published: "2008", doi: "10.1523/JNEUROSCI.0742-08.2008", title: "Training-induced brain structure changes in the elderly", journal: "The Journal of Neuroscience", authors: "Boyke, Driemeyer, Gaser, Büchel and May", licence: "abstract only, facts only" },
  anand2012: { source_id: "anand2012", file: "sources/round2/anand-search.raw", url: `${EPMC}?query=PMCID:PMC3548359&format=json&resultType=core`, published: "2012-10-01", doi: "10.4103/0972-2327.104323", title: "Hippocampus in health and disease: An overview", journal: "Annals of Indian Academy of Neurology", authors: "Anand and Dhikav", licence: "CC BY-NC-SA, facts only, no text or figure reused" },
  rama1992: { source_id: "ramachandran1992", file: "sources/round2/phantom-rama-1992.raw", url: `${EPMC}?query=TITLE:%22Perceptual%20correlates%20of%20massive%20cortical%20reorganization%22&format=json&resultType=core`, published: "1992", doi: "10.1097/00001756-199207000-00009", title: "Perceptual correlates of massive cortical reorganization", journal: "NeuroReport", authors: "Ramachandran, Stewart and Rogers-Ramachandran", licence: "abstract only, facts only" },
  rama1996: { source_id: "ramachandran1996", file: "sources/round2/phantom-rama-1996.raw", url: `${EPMC}?query=TITLE:%22Synaesthesia%20in%20phantom%20limbs%20induced%20with%20mirrors%22&format=json&resultType=core`, published: "1996", doi: "10.1098/rspb.1996.0058", title: "Synaesthesia in phantom limbs induced with mirrors", journal: "Proceedings of the Royal Society B", authors: "Ramachandran and Rogers-Ramachandran", licence: "abstract only, facts only" },
  flor1995: { source_id: "flor1995", file: "sources/round2/phantom-flor-1995.raw", url: `${EPMC}?query=TITLE:%22Phantom-limb%20pain%20as%20a%20perceptual%20correlate%20of%20cortical%20reorganization%22&format=json&resultType=core`, published: "1995", doi: "10.1038/375482a0", title: "Phantom-limb pain as a perceptual correlate of cortical reorganization following arm amputation", journal: "Nature", authors: "Flor et al.", licence: "abstract only, facts only" },
  root2022: { source_id: "root2022", file: "sources/round2/phantom-facehand2.raw", url: `${EPMC}?query=ABSTRACT:%22adjacent%22%20AND%20ABSTRACT:%22face%22%20AND%20ABSTRACT:%22hand%22%20AND%20ABSTRACT:%22phantom%22%20AND%20ABSTRACT:%22cortex%22&format=json&resultType=core&pageSize=10`, published: "2022", doi: "10.7554/eLife.76158", title: "Complex pattern of facial remapping in somatosensory cortex following congenital but not acquired hand loss", journal: "eLife", authors: "Root et al.", licence: "CC BY 4.0" },
};

export const claim = (claim_id, source, claimText, excerpt, confidence, editorial_status, context, contradictory_evidence = []) => ({
  claim_id, claim: claimText, source_id: source.source_id, source_url: source.url, published: source.published, excerpt, confidence, context, contradictory_evidence, editorial_status,
});

const commons = (n, what) => ({ id: `gray${n}`, origin: `Gray's Anatomy (1918), Henry Vandyke Carter: ${what}`, licence: "Public domain", source_url: `https://commons.wikimedia.org/wiki/File:Gray${n}.png` });
export const PLATES = {
  gray720: { id: "gray720", file: "assets/Gray720.png", asset: commons(720, "median sagittal section of the brain") },
  gray728: { id: "gray728", file: "assets/Gray728.png", asset: commons(728, "principal fissures and lobes of the cerebrum, viewed laterally") },
  gray739: { id: "gray739", file: "assets/Gray739-emphasizing-hippocampus.png", mask: "cyan", asset: { id: "gray739-emphasizing-hippocampus", origin: "Gray's Anatomy (1918), Henry Vandyke Carter, hippocampus emphasis by a Wikimedia Commons editor", licence: "Public domain", source_url: "https://commons.wikimedia.org/wiki/File:Gray739-emphasizing-hippocampus.png" } },
};
export const DRAWN = { id: "drawn-schematic", origin: "Drawn for this channel in stories/compositions.jsx; schematic, not from a source figure", licence: "Own work", source_url: "https://github.com/lumeierecollection-blip/youtube" };

/** Builds the exports every story sample needs from its parts. */
export function story({ topic, sources, claims, sentences, blueprint, scenePlan, plates, hook, rejectedHook, payoff, ending, seo }) {
  const sourceFiles = Object.fromEntries(sources.map((s) => [s.source_id, s.file]));
  const scriptPackage = {
    provisional: PROVISIONAL, channel: "gray-matter", topic, format: "short", target_seconds: 28, blueprint,
    hook_options: [{ text: hook, family: "plain consequence", honest: true }, { text: rejectedHook.text, family: "direct claim", honest: false, note: rejectedHook.note }],
    selected_hook: hook, sentences, payoff, ending, cta: null,
    sources: sources.map(({ file, authors, ...s }) => s), claims,
    quality_report: { provisional: PROVISIONAL, checks: "Every sentence carries claim_ids. Every claim excerpt is checked against its fetched file in sources/round2 before rendering." },
  };
  const credits = sources.map((s) => `${s.authors} ${s.published.slice(0, 4)}, ${s.journal}. doi:${s.doi}`);
  return { kind: "story", PROVISIONAL, claims, sentences, blueprint, scenePlan, plates: plates.map((p) => PLATES[p]), sourceFiles, scriptPackage, seo: { title: seo.title, description: [seo.description, "", "Sources:", ...credits, ...(plates.length ? ["Brain plates: Gray's Anatomy (1918), public domain, via Wikimedia Commons."] : []), "Narration is generated speech.", "", seo.tags].join("\n") } };
}
