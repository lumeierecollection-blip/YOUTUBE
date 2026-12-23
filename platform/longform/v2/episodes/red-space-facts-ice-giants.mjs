// Red Space Facts long-form 1: "We Got Uranus and Neptune Wrong" (what is really inside the ice giants).
// Why this subject: owner's pick, 23 Dec 2026 ("Ice giants ... long form only"), from the competitor review
// reverse-engineering/competitor-window/red-space-facts_2026-11-23_2026-12-23/REVIEW.md (branch claude/rsf-longform-competitors): the only topic class above
// baseline on two channels (Kurzgesagt "Something Is Very Wrong Inside Neptune" 1.36x; Astrum "Jupiter's Moon Europa Is Nothing Like We Expected" 1.13x).
// The review says not to repeat Neptune or Europa directly, so this covers BOTH ice giants and the evidence about their interiors, and does not reuse the
// earlier Uranus sample (red-space-facts.mjs, which is about the tilt).
// Rules kept: every claim traces to SOURCES (retrieved 23 Dec 2026); interiors are drawn as MODELS with that badge, lab results are labelled as lab
// results and predictions as predictions; real images carry their credits (ATTRIBUTIONS.json, Wikimedia Commons, licence checked).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/red-space-facts/ATTRIBUTIONS.json"), "utf8"));
const A = (id) => `lf2/red-space-facts/${att[id].file}`, C = (id) => att[id].credit_line;
const has = (id) => Boolean(att[id]?.file);
const URANUS = { light: "#C4F1EE", dark: "#2F6F78" }, NEPTUNE = { light: "#B5E0EE", dark: "#2B5A86" }, EARTH = { light: "#9CC9FF", dark: "#1F4E8C" };
const ROCK = "#7a5a45", ICE = "#3b7fa8", GAS = "#9fd6e0", SUPER = "#1d2f52", CNH = "#4b3f63";

export const SOURCES = {
  OX24: { title: "University of Oxford, 'New images reveal what Neptune and Uranus really look like' (Irwin et al., MNRAS), 5 Jan 2024", url: "https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0", retrieved: "2026-12-23" },
  NFN: { title: "NASA NSSDCA, Neptune Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html", retrieved: "2026-12-23" },
  NFU: { title: "NASA NSSDCA, Uranus Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html", retrieved: "2026-12-23" },
  NFE: { title: "NASA NSSDCA, Earth Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html", retrieved: "2026-12-23" },
  NSN: { title: "NASA Science, Neptune: Facts", url: "https://science.nasa.gov/neptune/facts", retrieved: "2026-12-23" },
  NSU: { title: "NASA Science, Uranus: Facts", url: "https://science.nasa.gov/uranus/facts", retrieved: "2026-12-23" },
  JPL30: { title: "NASA JPL, '30 Years Ago: Voyager 2's Historic Neptune Flyby'", url: "https://www.jpl.nasa.gov/news/30-years-ago-voyager-2s-historic-neptune-flyby/", retrieved: "2026-12-23" },
  QM19: { title: "Quanta Magazine, 'Black, Hot Superionic Ice May Be Nature's Most Common Form of Water' (Millot, Coppari et al., Nature), 8 May 2019", url: "https://www.quantamagazine.org/black-hot-superionic-ice-may-be-natures-most-common-form-of-water-20190508", retrieved: "2026-12-23" },
  ANL21: { title: "Argonne National Laboratory, 'Scientists find strange black superionic ice that could exist inside other planets', 28 Oct 2021", url: "https://www.anl.gov/article/scientists-find-strange-black-superionic-ice-that-could-exist-inside-other-planets", retrieved: "2026-12-23" },
  SLAC17: { title: "SLAC, 'Scientists create diamond rain that forms in the interior of icy giant planets' (Kraus et al., Nature Astronomy), 21 Aug 2017", url: "https://www6.slac.stanford.edu/news/2017-08-21-scientists-create-diamond-rain-forms-interior-icy-giant-planets", retrieved: "2026-12-23" },
  UCB24: { title: "UC Berkeley Earth and Planetary Science, 'Magnetic disorder of Uranus and Neptune explained' (Militzer, PNAS), 26 Nov 2024", url: "https://eps.berkeley.edu/news/magnetic-disorder-uranus-and-neptune-explained", retrieved: "2026-12-23" },
  UZH25: { title: "University of Zurich, 'Uranus and Neptune' (Morf and Helled), 2025", url: "https://news.uzh.ch/en/articles/media/2025/Uranus-Neptune.html", retrieved: "2026-12-23" },
  NASA25: { title: "NASA, 'NASA, Oxford Discover Warmer Uranus Than Once Thought', 17 Jul 2025", url: "https://science.nasa.gov/missions/hubble/nasa-oxford-discover-warmer-uranus-than-once-thought/", retrieved: "2026-12-23" },
  WN: { title: "Wikipedia: Neptune (internal heat 2.61 times the sunlight received)", url: "https://en.wikipedia.org/wiki/Neptune", retrieved: "2026-12-23" },
  JPL24: { title: "NASA JPL, 'Mining Old Data From NASA's Voyager 2 Solves Several Uranus Mysteries' (Jasinski et al., Nature Astronomy), 11 Nov 2024", url: "https://www.jpl.nasa.gov/news/mining-old-data-from-nasas-voyager-2-solves-several-uranus-mysteries/", retrieved: "2026-12-23" },
  WEBB22: { title: "NASA, 'New Webb Image Captures Clearest View of Neptune's Rings in Decades', 21 Sep 2022", url: "https://science.nasa.gov/missions/webb/new-webb-image-captures-clearest-view-of-neptunes-rings-in-decades/", retrieved: "2026-12-23" },
  EXO: { title: "NASA Science, Exoplanets: Neptune-like", url: "https://science.nasa.gov/exoplanets/neptune-like/", retrieved: "2026-12-23" },
  WV: { title: "Wikipedia: Voyager 2", url: "https://en.wikipedia.org/wiki/Voyager_2", retrieved: "2026-12-23" },
  WP: { title: "Wikipedia: Uranus Orbiter and Probe", url: "https://en.wikipedia.org/wiki/Uranus_Orbiter_and_Probe", retrieved: "2026-12-23" },
  SCIAM: { title: "Scientific American, 'NASA's Uranus Mission Is Running Out of Time'", url: "https://www.scientificamerican.com/article/nasas-uranus-mission-is-running-out-of-time/", retrieved: "2026-12-23" },
  IMG: { title: "NASA / JPL / STScI images via Wikimedia Commons (public domain or CC BY); textures Solar System Scope (CC BY 4.0)", url: "https://commons.wikimedia.org/", retrieved: "2026-12-23" },
};

const NEP_TEX = "lf2/red-space-facts/sss-2k_neptune.jpg", URA_TEX = "lf2/red-space-facts/sss-2k_uranus.jpg";
const icy = (name, cx, cy, r, col, extra = {}) => ({ name, cx, cy, r, ...col, ...extra, layers: [
  { label: "Hydrogen and helium", note: "the atmosphere we see", frac: 1, color: GAS },
  { label: "Hot, dense 'icy' fluid", note: "water, methane, ammonia; 80%+ of mass", frac: 0.84, color: ICE },
  { label: "Small rocky core", note: "about one Earth mass (Neptune)", frac: 0.25, color: ROCK },
] });

export const EPISODE = {
  channel: "red-space-facts", slug: "ice-giants", title: "We Got Uranus and Neptune Wrong", target_minutes: 10,
  title_options: ["We Got Uranus and Neptune Wrong", "The Ice Giants Aren't Made of Ice", "What's Really Inside Uranus and Neptune"],
  blurb: ["Uranus and Neptune are called ice giants. Forty years after Voyager 2's only visits, lab experiments, new models and re-read spacecraft data say that name, and much of what we assumed about them, may be wrong.", "Interiors in this video are scientific models, labelled as such. Lab results are labelled as lab results, and predictions as predictions."],
  sound: { bed: "MUSIC_DOC_HEART", bed_rel_db: -24, dip_scenes: [] },
  beats: [
    // ---- cold open
    { id: "N01", part: "cold open", ref: "ElderFox: the famous real image first, its authenticity stated; then the reversal", src: ["JPL30", "OX24", "IMG"], frames: [10, 120],
      vo: "For more than thirty years, this was Neptune. A deep, almost royal blue world, photographed by Voyager 2 in August 1989. It is one of the most famous pictures in astronomy. And the colour is wrong.",
      scene: { type: "image", image: A("nep-voyager-full"), kind: "observation", credit: C("nep-voyager-full"), date: "AUGUST 1989", caption: "Neptune, Voyager 2, as the image was released" } },
    { id: "N02", part: "cold open", ref: "Astrum: real image panels side by side with column titles", src: ["OX24", "IMG"], frames: [60],
      vo: "In January 2024, a team led by Patrick Irwin at the University of Oxford rebalanced the old images, using data from the Hubble Space Telescope and the Very Large Telescope in Chile. The early pictures of Neptune had been strongly contrast-enhanced to bring out its clouds, and that made them too blue.",
      scene: { type: "pair", title: "Neptune, then and now", left: { image: A("nep-voyager-full"), title: "As released, 1989", note: "contrast-enhanced to show the clouds" }, right: { image: A("nep-irwin-2024"), title: "Rebalanced, 2024", note: "estimated true colour, Irwin et al." }, credit: `${C("nep-voyager-full")}; ${C("nep-irwin-2024")}` } },
    { id: "N02b", part: "cold open", ref: "Same panel device: the two planets in true colour", src: ["OX24", "IMG"], frames: [60],
      vo: "In true colour, Neptune and Uranus are almost the same shade: a pale, greenish blue, with just a slight hint of extra blue on Neptune.",
      scene: { type: "pair", title: "The same shade", left: { image: A("ura-irwin-2024"), title: "Uranus", note: "estimated true colour" }, right: { image: A("nep-irwin-2024"), title: "Neptune", note: "estimated true colour" }, credit: C("nep-irwin-2024") } },
    { id: "N03", part: "cold open", ref: "Astrum: the 3D planet turning, the question stated over it", src: ["NSN", "NSU"], frames: [90],
      vo: "The colour turned out to be the easy part. These two planets are called the ice giants. But the closer scientists look, the less that name seems to fit. Whatever is inside Uranus and Neptune, it is nothing like the ice in your freezer.",
      scene: { type: "planet", texture: NEP_TEX, tilt: 28.32, axis: null, ringsOn: false, title: "The ice giants", sub: "Uranus and Neptune", facts: [], credit: "Visualisation: texture Solar System Scope (CC BY 4.0); tilt 28.32° from the NASA Neptune fact sheet" } },

    // ---- what "ice" means
    { id: "N04", part: "what ice really means", ref: "SEA/Kurzgesagt scale device: true relative sizes", src: ["NFU", "NFN", "NFE"], frames: [90],
      vo: "Start with what we can measure. Uranus is about four times as wide as Earth, and Neptune is only a little smaller. But Neptune is the heavier of the two: about seventeen times Earth's mass, against fourteen and a half for Uranus.",
      scene: { type: "scale", title: "Earth, Uranus, Neptune, to scale", bodies: [{ name: "Earth", radius_km: 6371, ...EARTH }, { name: "Uranus", radius_km: 25362, ...URANUS }, { name: "Neptune", radius_km: 24622, ...NEPTUNE }], unitPx: 0.0115, credit: "Mean radii: NASA NSSDCA fact sheets (Earth 6,371 km, Uranus 25,362 km, Neptune 24,622 km). Drawn to scale with each other." } },
    { id: "N05", part: "what ice really means", ref: "Astrum: data card, fact-sheet values side by side", src: ["NFU", "NFN", "NFE", "NSU", "NSN"], frames: [120],
      vo: "Divide that mass by the volume and you get the first clue. Earth's average density is about five and a half thousand kilograms per cubic metre. Uranus comes in at about twelve hundred and seventy, and Neptune at about sixteen hundred. NASA's summary of what fills them: more than eighty percent of each planet's mass is a hot, dense fluid of water, methane and ammonia, wrapped around a small, rocky core.",
      scene: { type: "facts", names: ["Uranus", "Neptune"], title: "Uranus against Neptune", rows: [{ label: "Mass (Earth = 1)", a: 14.54, b: 17.15, unit: "×" }, { label: "Mean density (Earth 5,513)", a: 1270, b: 1638, unit: "kg/m³" }, { label: "Gravity at the cloud tops", a: 9.01, b: 11.27, unit: "m/s²" }], credit: "NASA NSSDCA Uranus, Neptune and Earth fact sheets" } },
    { id: "N06", part: "what ice really means", ref: "Astrum pZh5BWCNmmE: cutaway interior with labelled layers", src: ["NSU", "NSN", "NFU"], frames: [60, 150],
      vo: "So here, ice is a label for a group of substances: water, methane and ammonia. It says nothing about whether they are frozen. And inside these planets, they are not. NASA describes this layer as a hot, dense fluid. Near Uranus's core, the temperature is thought to reach about nine thousand degrees Fahrenheit, almost five thousand degrees Celsius.",
      scene: { type: "interior", title: "The textbook picture", sub: "NASA's summary; layer thicknesses not to scale", bodies: [icy("Uranus", 470, 560, 260, URANUS, { labels: "none" }), icy("Neptune", 1130, 560, 260, NEPTUNE)], credit: "Model after NASA Science 'Uranus: Facts' and 'Neptune: Facts'. Layer sizes are illustrative." } },

    // ---- the fields that made no sense
    { id: "N07", part: "the fields that made no sense", ref: "The Space Race: mission explained as a dated sequence", src: ["WV", "JPL30"], frames: [80],
      vo: "Most of what we know about these planets up close comes from one spacecraft. Voyager 2 flew past Uranus in January 1986, and Neptune on the twenty-fifth of August 1989. No probe has been back to either planet since. And at both of them, it measured something nobody expected.",
      scene: { type: "timeline", title: "Voyager 2's grand tour", active: 4, credit: "Dates: NASA JPL; Wikipedia (Voyager 2)", events: [{ date: "Aug 1977", text: "Launch", up: true }, { date: "1979", text: "Jupiter", up: false }, { date: "1981", text: "Saturn", up: true }, { date: "Jan 1986", text: "Uranus", image: A("uranus-voyager2-1986"), up: true }, { date: "Aug 1989", text: "Neptune", image: A("nep-voyager-full"), up: true }] } },
    { id: "N08", part: "the fields that made no sense", ref: "Our model scene, values from the fact sheets", src: ["NFE", "NFU", "NFN"], frames: [120],
      vo: "Earth's magnetic field lines up fairly well with its spin. Its magnetic axis is tilted by around ten degrees and sits close to the centre. At Uranus, Voyager found a field tilted by almost sixty degrees, and shifted a third of the way from the centre towards the cloud tops. Three and a half years later, Neptune turned out to be just as strange: tilted by about forty-seven degrees, and shifted almost halfway out.",
      scene: { type: "fields", title: "Spin against magnetism", bodies: [{ name: "Earth", tilt: 9.4, offset: 0.076, ...EARTH, note: "centre shifted 0.08 of a radius" }, { name: "Uranus", tilt: 58.6, offset: 0.352, ...URANUS, note: "centre shifted 0.35 of a radius" }, { name: "Neptune", tilt: 46.9, offset: 0.485, ...NEPTUNE, note: "centre shifted 0.49 of a radius" }], credit: "Dipole tilt and offset: NASA NSSDCA fact sheets (Earth's tilt from its dipole pole at 80.65° N). Field loops schematic." } },
    { id: "N09", part: "the fields that made no sense", ref: "SVS visualisation frame, labelled as a visualisation", src: ["UCB24", "QM19", "IMG"], frames: [60],
      vo: "These are not the neat, bar-magnet field we have on Earth. Scientists describe them as disordered, lumpy, with more than two magnetic poles. Whatever makes them has to work very differently from the churning iron deep inside our own planet.",
      scene: { type: "image", image: A("svs4666-flyby-f2"), kind: "visualisation", credit: "NASA/GSFC Scientific Visualization Studio, item 4666", caption: "Uranus's magnetosphere in the Voyager 2 flyby geometry (visualisation from data)", fit: "cover" } },

    // ---- what the lab found
    { id: "N10", part: "what the lab found", ref: "Study card: the real result on screen with its team and date", src: ["QM19"], frames: [60],
      vo: "Part of the answer came from a laboratory. In 2019, a team led by Marius Millot and Federica Coppari of Lawrence Livermore National Laboratory hit water with a powerful laser. For an instant, it was squeezed to millions of atmospheres and heated to thousands of degrees. X-rays showed that the water had not turned into a superhot gas. It had frozen into a crystal.",
      scene: { type: "paper", journal: "Nature", date: "8 May 2019", title: "Superionic water ice seen in a laser shock experiment", who: "Marius Millot, Federica Coppari and colleagues · Lawrence Livermore National Laboratory", finding: "Water at millions of atmospheres and thousands of degrees froze into a crystal: superionic ice.", credit: "Source: Quanta Magazine, 8 May 2019, reporting Millot, Coppari et al., Nature" } },
    { id: "N11", part: "what the lab found", ref: "Our model: atoms drawn, labelled MODEL", src: ["QM19", "ANL21"], frames: [90],
      vo: "This is superionic ice. The oxygen atoms lock into a solid lattice, while the hydrogen nuclei flow straight through it, like a liquid. It is black, it is hot, and a cube of it would weigh four times as much as an ordinary ice cube. A computer simulation had predicted it as far back as 1988.",
      scene: { type: "lattice", title: "Superionic ice", sub: "solid and liquid at the same time", labels: [{ dot: "o", text: "oxygen: locked in a crystal" }, { dot: "h", text: "hydrogen: flowing through it" }], credit: "Model after Quanta Magazine (2019) and Argonne National Laboratory (2021) descriptions. Not to scale." } },
    { id: "N12", part: "what the lab found", ref: "Cutaway with the new layer, marked as a possibility", src: ["QM19"], frames: [90],
      vo: "If a deep layer inside Uranus and Neptune is made of this, it could help explain those strange fields. Solid superionic ice would not churn the way a liquid does. The magnetic field might then be made only in a thinner, shallower layer of fluid above it. That is still an idea being tested, not a measurement.",
      scene: { type: "interior", title: "One possibility", sub: "a solid superionic layer under a thin fluid shell", bodies: [{ name: "Neptune", cx: 760, cy: 560, r: 330, ...NEPTUNE, layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Fluid ices: the field forms here?", note: "thin, convecting", frac: 0.84, color: ICE }, { label: "Superionic ice?", note: "solid, does not churn", frac: 0.62, color: SUPER, dashed: true }, { label: "Rocky core", frac: 0.25, color: ROCK }] }], q: true, credit: "Hypothesis as reported by Quanta Magazine (2019). Layer sizes illustrative." } },
    { id: "N13", part: "what the lab found", ref: "Study card", src: ["SLAC17"], frames: [60],
      vo: "Another experiment went after the carbon. In 2017, a team led by Dominik Kraus used an intense laser at the SLAC National Accelerator Laboratory to send shock waves through polystyrene, a plastic made of carbon and hydrogen. X-ray pulses lasting just fifty femtoseconds caught tiny diamonds, a few nanometres wide, forming inside it.",
      scene: { type: "paper", journal: "Nature Astronomy", date: "21 August 2017", title: "Diamonds made from plastic under ice-giant conditions", who: "Dominik Kraus and colleagues · SLAC Linac Coherent Light Source", finding: "Shock-compressed polystyrene formed diamonds up to a few nanometres wide.", credit: "Source: SLAC news release, 21 Aug 2017" } },
    { id: "N14", part: "what the lab found", ref: "Cutaway with falling specks, marked PREDICTION", src: ["SLAC17"], frames: [100],
      vo: "From that, the team predicts that more than five thousand miles down inside Uranus and Neptune, about eight thousand kilometres, the same process could make diamonds that slowly sink towards the core over thousands of years. Some might weigh millions of carats. That is a prediction from the lab. Nobody has seen it happen on the planets.",
      scene: { type: "interior", title: "Diamond rain", sub: "a prediction from the 2017 experiment", rain: 1, kind: "hypothesis", bodies: [{ name: "Uranus", cx: 760, cy: 560, r: 330, ...URANUS, layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Carbon from methane -> diamond", note: "predicted below about 8,000 km", frac: 0.84, color: ICE }, { label: "Rocky core", frac: 0.25, color: ROCK }] }], credit: "Prediction in Kraus et al. 2017 as reported by SLAC. Not observed. Sizes illustrative." } },

    // ---- two layers that won't mix
    { id: "N15", part: "two layers that won't mix", ref: "Study card with the paper's own title", src: ["UCB24"], frames: [60],
      vo: "In November 2024, Burkhard Militzer of the University of California, Berkeley, offered another explanation. His computer simulations of water, methane and ammonia at high pressure showed them separating into two different fluids, a bit like oil and water.",
      scene: { type: "paper", journal: "PNAS", date: "November 2024", title: "Phase separation of planetary ices explains nondipolar magnetic fields of Uranus and Neptune", who: "Burkhard Militzer · University of California, Berkeley", finding: "At high pressure the ices split into two liquid layers, a bit like oil and water.", credit: "Source: UC Berkeley Earth and Planetary Science, 26 Nov 2024" } },
    { id: "N16", part: "two layers that won't mix", ref: "Cutaway, two layers, both planets", src: ["UCB24", "JPL30"], frames: [60, 150],
      vo: "In this model there are two separate liquid layers. On top, a thin, convecting layer rich in water, where the disordered magnetic field is made. Underneath, a layer of carbon, nitrogen and hydrogen that produces no field at all. According to the study, that arrangement explains why the fields Voyager measured in 1986 and 1989 look so disordered.",
      scene: { type: "interior", title: "Oil and water, inside a planet", sub: "Militzer's model, PNAS 2024", bodies: [{ name: "Uranus", cx: 470, cy: 560, r: 260, ...URANUS, labels: "none", layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Water-rich layer", note: "thin, convecting: makes the field", frac: 0.84, color: ICE }, { label: "Carbon, nitrogen, hydrogen", note: "magnetically inactive", frac: 0.6, color: CNH }, { label: "Rocky core", frac: 0.25, color: ROCK }] }, { name: "Neptune", cx: 1130, cy: 560, r: 260, ...NEPTUNE, layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Water-rich layer", note: "thin, convecting: makes the field", frac: 0.84, color: ICE }, { label: "Carbon, nitrogen, hydrogen", note: "magnetically inactive", frac: 0.6, color: CNH }, { label: "Rocky core", frac: 0.25, color: ROCK }] }], credit: "Model after Militzer, PNAS 2024, as described by UC Berkeley. Layer sizes illustrative." } },

    // ---- or are they rock giants
    { id: "N17", part: "or are they rock giants?", ref: "Two cutaways side by side, both marked with a question", src: ["UZH25"], frames: [100],
      vo: "There is an even bigger question underneath all this. In 2025, researchers at the University of Zurich built new models of both planets that start with fewer assumptions and match how each one pulls on its moons and passing spacecraft. Their result: Uranus and Neptune could be water-rich, or rock-rich. The data we have cannot yet tell which.",
      scene: { type: "interior", title: "Ice giants, or rock giants?", sub: "both fit the gravity data (University of Zurich, 2025)", q: true, kind: "hypothesis", bodies: [{ name: "Water-rich", cx: 300, cy: 560, r: 200, ...URANUS, layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Mostly water", frac: 0.84, color: ICE }, { label: "Rock", frac: 0.3, color: ROCK }] }, { name: "Rock-rich", cx: 1250, cy: 560, r: 200, ...URANUS, layers: [{ label: "Hydrogen and helium", frac: 1, color: GAS }, { label: "Some water", frac: 0.84, color: ICE }, { label: "Mostly rock", frac: 0.66, color: ROCK }] }], credit: "After Morf and Helled, University of Zurich 2025. Proportions illustrative, not their numbers." } },
    { id: "N18", part: "or are they rock giants?", ref: "Study card carrying the lead author's own words", src: ["UZH25"], frames: [60],
      vo: "The lead author, Luca Morf, put it plainly: the ice giant classification is oversimplified, because Uranus and Neptune are still poorly understood. The project's leader, Ravit Helled, says only dedicated missions to the two planets can reveal what they really are.",
      scene: { type: "paper", status: "disputed", journal: "University of Zurich", date: "2025", title: "\u201CThe ice giant classification is oversimplified as Uranus and Neptune are still poorly understood.\u201D", who: "Luca Morf, lead author · project led by Ravit Helled", finding: "Water-rich or rock-rich: current data cannot tell them apart.", credit: "Source: University of Zurich news, 2025" } },

    // ---- the heat problem
    { id: "N19", part: "the heat problem", ref: "Astrum: data card", src: ["NASA25", "WN"], frames: [90],
      vo: "Then there is the heat. Neptune gives off more than twice as much energy as it receives from the Sun, so something deep inside it is still warm. For decades, Uranus looked almost dead by comparison, unusually cold inside. But that conclusion rested on just one up-close measurement of its heat, made by Voyager 2 in 1986.",
      scene: { type: "facts", names: ["Uranus", "Neptune"], title: "Energy out ÷ sunlight in", rows: [{ label: "Uranus: 2025 estimate / Neptune", a: 1.15, b: 2.61, unit: "×" }], credit: "Uranus: about 15% more than it receives (NASA, Jul 2025). Neptune: 2.61 times (Wikipedia, 'Neptune'); 'more than twice' (NASA)." } },
    { id: "N20", part: "the heat problem", ref: "Study card", src: ["NASA25"], frames: [60],
      vo: "In 2025, two separate studies, one again led by Patrick Irwin at Oxford, found that Uranus does give off more heat than it gets: about fifteen percent more. That is still far less than Neptune. The two near twins really are different inside, and nobody can yet say why.",
      scene: { type: "paper", journal: "Monthly Notices of the Royal Astronomical Society", date: "May 2025", title: "Uranus is warmer inside than once thought", who: "Patrick Irwin, University of Oxford, with NASA Goddard · a second study in Geophysical Research Letters agrees", finding: "Uranus releases about 15% more energy than it receives from the Sun.", credit: "Source: NASA, 17 Jul 2025" } },
    { id: "N21", part: "the heat problem", ref: "SVS visualisation, a dated re-reading of old data", src: ["JPL24"], frames: [60],
      vo: "Even Voyager's magnetic readings at Uranus came with a catch. In November 2024, a team led by Jamie Jasinski at NASA's Jet Propulsion Laboratory showed that a burst of solar wind had hit Uranus in the days just before the flyby, squashing its magnetic bubble. Conditions like that happen only about four percent of the time. Our one close look came on an unusual day.",
      scene: { type: "image", image: A("svs4666-flyby-f3"), kind: "visualisation", credit: "NASA/GSFC Scientific Visualization Studio, item 4666", date: "JANUARY 1986", caption: "Uranus's magnetosphere at the time of the flyby (visualisation from data)", fit: "cover" } },

    // ---- Neptune now
    { id: "N22", part: "the windiest planet", ref: "Real Voyager image with a labelled callout", src: ["NSN"], frames: [80],
      vo: "Neptune's sky is just as restless. It is the windiest world in the Solar System, with winds of more than two thousand kilometres an hour, about twelve hundred miles an hour. When Voyager arrived, a huge dark storm, nicknamed the Great Dark Spot, sat in the southern hemisphere. It has since disappeared.",
      scene: has("nep-gds")
        ? { type: "image", image: A("nep-gds"), kind: "observation", credit: C("nep-gds"), date: "AUGUST 1989", caption: "Neptune's Great Dark Spot, Voyager 2" }
        : { type: "image", image: A("nep-voyager-full"), kind: "observation", credit: C("nep-voyager-full"), date: "AUGUST 1989", caption: "Neptune, Voyager 2: the dark storm in the southern hemisphere" } },
    { id: "N23", part: "the windiest planet", ref: "Real Webb image with labelled callouts", src: ["WEBB22"], frames: [80],
      vo: "In July 2022, the James Webb Space Telescope photographed Neptune in infrared, the clearest view of its rings in more than thirty years. Methane absorbs red and infrared light so strongly that the planet looks dark, except where high clouds catch the sunlight. The bright point with spikes is not a star. It is Neptune's largest moon, Triton.",
      scene: has("nep-webb-2022")
        ? { type: "image", image: A("nep-webb-2022"), kind: "observation", credit: C("nep-webb-2022"), date: "JULY 2022", caption: "Neptune and its rings, James Webb Space Telescope NIRCam" }
        : { type: "image", image: A("triton-voyager"), kind: "observation", credit: C("triton-voyager"), date: "AUGUST 1989", caption: "Triton, Neptune's largest moon, Voyager 2 mosaic" } },

    // ---- why it matters
    { id: "N24", part: "why it matters", ref: "The 3D planet with labelled facts beside it", src: ["EXO"], frames: [100],
      vo: "Why does any of this matter beyond two distant planets? Because around other stars, astronomers keep finding planets bigger than Earth and smaller than Neptune. As NASA puts it, no planets like these exist in our Solar System. And one 2016 study suggested that Neptune-mass worlds may be the most common type of planet to form in the cold outer parts of planetary systems.",
      scene: { type: "planet", texture: NEP_TEX, tilt: 28.32, axis: null, ringsOn: false, kind: "visualisation", facts: [{ label: "Mini-Neptunes", value: "None here", note: "'No planets like these exist in our solar system' (NASA)" }, { label: "Neptune-mass worlds", value: "~10× Jupiters", note: "in outer orbits, 2016 microlensing study (via NASA)" }], credit: "Visualisation: texture Solar System Scope (CC BY 4.0). Facts: NASA Science, 'Neptune-like' exoplanets." } },
    { id: "N25", part: "why it matters", ref: "Real images closing the argument", src: ["IMG"], frames: [60],
      vo: "Uranus and Neptune are the only examples of that whole family we can study close up. And after forty years, we still cannot say for sure what they are made of.",
      scene: { type: "pair", title: "Our nearest examples", left: { image: A("uranus-webb-nircam-2023"), title: "Uranus, Webb, 2023", note: "NIRCam, infrared" }, right: has("nep-webb-2022") ? { image: A("nep-webb-2022"), title: "Neptune, Webb, 2022", note: "NIRCam, infrared" } : { image: A("nep-voyager-full"), title: "Neptune, Voyager 2, 1989", note: "as released" }, credit: "NASA, ESA, CSA, STScI; NASA/JPL. Via Wikimedia Commons." } },

    // ---- going back
    { id: "N26", part: "going back", ref: "Timeline with a proposed, unfunded mission marked as such", src: ["WP", "SCIAM"], frames: [70],
      vo: "Scientists want to go back. In 2022, the US National Academies' survey of planetary science ranked a Uranus orbiter and atmospheric probe as NASA's next flagship mission. It would measure the planet's gravity and magnetism from orbit for years, and drop a probe into its atmosphere. It has not flown yet.",
      scene: { type: "timeline", title: "The next visit", active: 3, credit: "National Academies decadal survey (2022), via Wikipedia 'Uranus Orbiter and Probe' and Scientific American", events: [{ date: "1986", text: "Voyager 2 at Uranus", image: A("uranus-voyager2-1986"), up: true }, { date: "1989", text: "Voyager 2 at Neptune", image: A("nep-voyager-full"), up: true }, { date: "2022", text: "Survey ranks a Uranus orbiter and probe first", up: false }, { date: "2030s", text: "Launch, if funded", plan: true, up: true }] } },
    { id: "N27", part: "going back", ref: "The real image again (Astrum closes on the planet)", src: ["IMG", "WV"], frames: [60],
      vo: "Until then, we have two planets, each seen up close for a few days, nearly forty years ago, by a single spacecraft built in the 1970s. We called them ice giants before we knew what was inside them. That name may turn out to be the biggest thing we got wrong.",
      scene: { type: "image", image: A("uranus-webb-closeup-2023"), kind: "observation", credit: C("uranus-webb-closeup-2023"), date: "2023", caption: "Uranus, James Webb Space Telescope" } },
  ],
  transitions: [],
  thumbs: [
    { name: "thumb1-not-ice", big: "NOT ICE?", small: "What's inside Neptune and Uranus", image: A("nep-voyager-full"), kind: "observation" },
    { name: "thumb2-wrong", big: "WE GOT\nTHEM WRONG", small: "The ice giants", image: has("nep-webb-2022") ? A("nep-webb-2022") : A("nep-voyager-full"), kind: "observation" },
    { name: "thumb3-colour", big: "WRONG\nCOLOUR", small: "Neptune isn't that blue", image: A("nep-voyager-full"), kind: "observation" },
  ],
};
