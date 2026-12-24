/**
 * Channel 49 (Picture House) art-motion rebuild: why Spider-Man 5 has no date. Rebuilt from
 * data/research/49/spider-man-5-mcu-release-strategy(-shorts-script).json, which stays unchanged on main.
 * Written with Jakeschincariol/youtube-agent-skill yt-script: five hooks against hooks.json, scored with hookscore.py
 * (docs/ch49-art-motion/hooks-rebuild-scored.json); the winner (58, WORKABLE) is used.
 * Kept apart on screen: what Sony's CEO said (no date; usually a couple of years), the box-office figure as
 * ComicBookMovie.com reports it, the release dates Marvel and Sony have set (as The Direct lists them), and The Direct's
 * own claim that all six come before Spider-Man 5, which is labelled as The Direct's reading, not an announcement.
 */
export const SRC = {
  cbm: { id: "comicbookmovie-2026-09-09-spider-man-5-ahuja", url: "https://comicbookmovie.com/spider_man/spider_man-brand-new-day/spider-man-5-status-revealed-by-sony-pictures-ceo-as-he-celebrates-brand-new-days-success-a229802", page: "https://comicbookmovie.com/spider_man/spider_man-brand-new-day/spider-man-5-status-revealed-by-sony-pictures-ceo-as-he-celebrates-brand-new-days-success-a229802", soft: true, name: "ComicBookMovie.com, Spider-Man 5 status revealed by Sony Pictures CEO (9 Sep 2026)" },
  direct: { id: "thedirect-2026-10-13-spider-man-5-six-movies", url: "https://thedirect.com/article/spider-man-5-release-mcu-movies-marvel-upcoming", page: "https://thedirect.com/article/spider-man-5-release-mcu-movies-marvel-upcoming", soft: true, name: "The Direct, Marvel won't release Spider-Man 5 until after 6 big MCU movies (13 Oct 2026)" },
};
export const SOURCES = SRC;
const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SRC[srcKey].id, source_url: SRC[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });
const S = (scene, text, claims = []) => ({ scene, text, claims });
export const CLAIMS = [
  claim("C1", "Reporting: Spider-Man: Brand New Day took about $2.4 billion at the box office (ComicBookMovie.com).", "secondary_source", "cbm", "$2.4 billion box office haul"),
  claim("C2", "Official statement: Sony Pictures CEO Ravi Ahuja said there is no date for Spider-Man 5 yet, usually a couple of years, with a Spider-Verse movie coming next year (quoted by ComicBookMovie.com).", "secondary_source", "cbm", "have a date for it yet", "A couple years usually, but there", "Spider-Verse movie coming next year"),
  claim("C3", "Reporting (The Direct's reading): six big movies are expected before Spider-Man 5.", "secondary_source", "direct", "six crucial Marvel movies expected to be released before"),
  claim("C4", "Set release dates as The Direct lists them: Avengers: Doomsday December 18 (2026), Beyond the Spider-Verse June 18, 2027, Avengers: Secret Wars December 17, 2027.", "secondary_source", "direct", "which hits theaters on December 18", "set for release on June 18, 2027", "when it finally arrives on December 17, 2027"),
  claim("C5", "Set release dates as The Direct lists them: X-Men May 5, 2028, Ghost Rider July 28, 2028, Black Panther 3 December 15, 2028.", "secondary_source", "direct", "ahead of its release on May 5, 2028", "debut in theaters on July 28, 2028", "confirmed upcoming slate on December 15, 2028"),
];
export const MAX_NARRATION_SECONDS = 28;
export const MAX_VIDEO_SECONDS = 30;
export const VARIANTS = [
  [
    S("hook", "Before Spider-Man five, six other superhero movies may come out first.", ["C3"]),
    S("money", "Brand New Day made two point four billion dollars, but Sony's boss has no date yet.", ["C1", "C2"]),
    S("wait", "He says it's usually a couple of years, with a Spider-Verse movie next.", ["C2"]),
    S("list1", "The Direct lists Doomsday, Beyond the Spider-Verse and Secret Wars.", ["C4"]),
    S("list2", "Then X-Men, Ghost Rider and Black Panther three, through twenty twenty-eight.", ["C5"]),
    S("honest", "That order is The Direct's reading, not a Sony announcement.", ["C3", "C2"]),
  ],
  [
    S("hook", "Before Spider-Man five, six other superhero movies may come first.", ["C3"]),
    S("money", "Brand New Day made two point four billion dollars, and still no date.", ["C1", "C2"]),
    S("wait", "Sony says usually a couple of years, with a Spider-Verse movie next.", ["C2"]),
    S("list1", "The Direct lists Doomsday, Beyond the Spider-Verse and Secret Wars.", ["C4"]),
    S("list2", "Then X-Men, Ghost Rider and Black Panther three, through twenty twenty-eight.", ["C5"]),
    S("honest", "That order is The Direct's reading, not Sony's.", ["C3", "C2"]),
  ],
];
export const META = {
  title: "Why Spider-Man 5 Still Has No Release Date #Shorts",
  tags: ["Spider-Man 5", "Spider-Man Brand New Day", "Tom Holland", "Sony", "Beyond the Spider-Verse", "Avengers Secret Wars", "Marvel", "MCU", "Shorts"],
  description: "Sony Pictures CEO Ravi Ahuja said there is no date for Spider-Man 5 yet: \"A couple years usually, but there's a Spider-Verse movie coming next year\" (quoted by ComicBookMovie.com, which reports Brand New Day's $2.4 billion box office). The Direct lists six films it expects before Spider-Man 5: Avengers: Doomsday (Dec 18, 2026), Spider-Man: Beyond the Spider-Verse (Jun 18, 2027), Avengers: Secret Wars (Dec 17, 2027), X-Men (May 5, 2028), Ghost Rider (Jul 28, 2028) and Black Panther 3 (Dec 15, 2028). That order is The Direct's reading, not an announcement from Sony or Marvel. Pictures: Sony Pictures, Marvel Studios via Marvel.com and Disney. Comic-print effects drawn with art-motion (MIT).",
  sources: Object.keys(SRC),
};
