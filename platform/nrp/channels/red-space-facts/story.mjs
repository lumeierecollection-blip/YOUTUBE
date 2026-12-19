/**
 * Red Space Facts, new reference production Short: "A day on Venus is longer than its year".
 * Facts: NASA Goddard Venus Fact Sheet and the English Wikipedia article "Venus", both re-fetched on every run.
 * Each claim carries exact phrases (musts) that the run must find in the fetched source text before anything renders.
 * Provenance classes follow config/channel-registry.json: observation, scientific_model, hypothetical, artistic_interpretation.
 * Limits stated plainly: planet sizes and distances in the scene are the reference engine's artistic scale, not physical scale;
 * the surface sunrise is a geometric model, the Sun has never been observed from Venus's surface because the clouds are opaque.
 */
export const SRC = {
  nasa: { id: "nasa-venus-factsheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html" },
  wp: { id: "wikipedia-venus", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Venus", page: "https://en.wikipedia.org/wiki/Venus" },
};

const claim = (id, text, klass, src, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SRC[src].id, source_url: SRC[src].page || SRC[src].url, musts: musts.map((m) => ({ from: src, text: m })) });

export const CLAIMS = [
  claim("V1", "Venus's sidereal rotation period is about 243 Earth days, longer than its 224.7-day year.", "observation", "wp",
    "Venusian sidereal day, 243 Earth days, lasts longer than a Venusian year, 224.7 Earth days"),
  claim("V1n", "NASA lists Venus's sidereal orbit period as 224.701 days and its sidereal rotation period as -5832.6 hours (negative means retrograde).", "observation", "nasa",
    "Sidereal orbit period (days)", "224.701", "Sidereal rotation period (hrs)", "-5832.6"),
  claim("V2", "Venus rotates in the opposite direction to most planets, a very slow retrograde rotation.", "observation", "wp",
    "a very slow retrograde rotation about its axis", "it rotates clockwise around its own axis, opposite to its anticlockwise rotation around the Sun"),
  claim("V3", "A solar day on Venus (sunrise to sunrise) is 116.75 Earth days, and one Venusian year is about 1.92 Venusian solar days.", "scientific_model", "wp",
    "a solar day on Venus is significantly shorter than the sidereal day, at 116.75 Earth days", "One Venusian year is about 1.92 Venusian solar days"),
  claim("V3n", "NASA lists Venus's length of day as 2802.0 hours.", "observation", "nasa", "Length of day (hrs)", "2802.0"),
  claim("V4", "To an observer on the surface the Sun would rise in the west, but opaque clouds prevent observing the Sun from the surface.", "scientific_model", "wp",
    "the Sun would rise in the west and set in the east", "Venus's opaque clouds prevent observing the Sun from the planet's surface"),
  claim("V5", "The mean surface temperature of Venus is 737 K (464 C).", "observation", "nasa", "Average temperature: 737 K (464 C)"),
];

// Narration variants, longest first. The runner keeps the first whose Kokoro audio is at most MAX_NARRATION_SECONDS.
// Each sentence lists the scene it drives and the claims it states. Numbers are written the way they are spoken.
export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
export const VARIANTS = [
  [
    S("hook", "On Venus, a day lasts longer than a year.", ["V1"]),
    S("numbers", "The planet turns once in two hundred forty-three Earth days, but circles the Sun in just two hundred twenty-five.", ["V1", "V1n"]),
    S("backwards", "It spins backwards, so the Sun would rise in the west.", ["V2", "V4"]),
    S("solarday", "Sunrise to sunrise takes one hundred seventeen days, nearly two a year.", ["V3", "V3n"]),
    S("clouds", "Yet opaque clouds hide the Sun from the surface, which sits at four hundred sixty-four degrees.", ["V4", "V5"]),
    S("cta", "Which clock would you keep?", [], { editorial: true }),
  ],
  [
    S("hook", "On Venus, a day lasts longer than a year.", ["V1"]),
    S("numbers", "It turns once in two hundred forty-three Earth days, but circles the Sun in two hundred twenty-five.", ["V1", "V1n"]),
    S("backwards", "It spins backwards, so the Sun would rise in the west.", ["V2", "V4"]),
    S("solarday", "Sunrise to sunrise takes one hundred seventeen days.", ["V3", "V3n"]),
    S("clouds", "But opaque clouds hide the Sun from the surface.", ["V4"]),
    S("cta", "Which clock would you keep?", [], { editorial: true }),
  ],
];

export const META = {
  title: "On Venus a Day Lasts Longer Than a Year #Shorts",
  description: "Venus turns once every 243 Earth days but circles the Sun in 224.7. It spins backwards, so a sunrise-to-sunrise day is 116.75 Earth days and the Sun would rise in the west, though opaque clouds hide it from the surface.\n\nSources: NASA Venus Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html) and Wikipedia, Venus (https://en.wikipedia.org/wiki/Venus). Planet sizes and distances in the animation are artistic scale, not physical scale. The surface sunrise is a geometric model; the Sun cannot be seen from the surface.\n\n#Shorts #space #Venus",
};
