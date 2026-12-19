/**
 * Dopamine Loop, new reference production Short: the pull-to-refresh gesture, told as the felt experience of the pull.
 * Source: English Wikipedia, "Pull-to-refresh", re-fetched on every run. Each claim carries exact phrases (musts) that must be found
 * in the fetched text before anything renders.
 * Plain limits:
 *  - The Short is about a gesture and a criticism of it. It says nothing about dopamine, the brain, or what any viewer feels. The
 *    source does not support such claims and none are made.
 *  - "Resembles a gambling machine lever, supporting social media addiction" is a criticism the source reports having been raised,
 *    not a finding. The script says "critics say" and the picture carries a stamp saying so.
 *  - The quote is Brichter as quoted in a 2013 Co.Design article, which the source reports; this Short does not cite the article itself.
 */
export const SOURCES = {
  wp: { id: "wikipedia-pull-to-refresh", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Pull-to-refresh", page: "https://en.wikipedia.org/wiki/Pull-to-refresh" },
};

const claim = (id, text, klass, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES.wp.id, source_url: SOURCES.wp.page, musts: musts.map((m) => ({ from: "wp", text: m })) });

export const CLAIMS = [
  claim("D1", "Loren Brichter developed Tweetie, an iOS application for Twitter, in 2008, and the pull-to-refresh gesture first appeared in it.", "established_fact",
    "touchscreen gesture developed by Loren Brichter",
    "The pull-to-refresh gesture first appeared in the Tweetie mobile application developed by Loren Brichter",
    "Brichter developed Tweetie, an iOS application for Twitter, as a personal project in 2008"),
  claim("D2", "Two iterations of pull-to-refresh were created in a single afternoon with no user testing.", "established_fact",
    "These two iterations of pull to refresh were created in a single afternoon with no user testing"),
  claim("D3", "The first iteration gave no visual feedback; the original version showed a down arrow with the text Pull down to Refresh, then an up arrow with Release to Refresh.", "established_fact",
    "there was no visual feedback that signaled to users that a refresh was occurring",
    "showing a down arrow and text displaying the message \"Pull down to Refresh\"",
    "showing an up arrow and text displaying the message \"Release to Refresh\""),
  claim("D4", "Criticism has been raised that pull-to-refresh resembles a lever on gambling machines and thus supports social media addiction.", "later_interpretation",
    "Criticism has been raised at pull-to-refresh",
    "for resembling a lever on gambling machines and thus supporting social media addiction"),
  claim("D5", "The gesture was added as an option to mobile Google Chrome in version 41, 2015, and is mandatory since version 75, 2019.", "established_fact",
    "The gesture was added as an option to the mobile edition of Google Chrome",
    "in version 41, 2015, and is mandatory since version 75, 2019"),
  claim("D6", "Brichter is quoted saying he likes the idea of 'pull-to-do-action'.", "primary_source",
    "I like the idea of 'pull-to-do-action'"),
];

export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
export const VARIANTS = [
  [
    S("hook", "In two thousand eight, Loren Brichter built pull-to-refresh into Tweetie, a Twitter app.", ["D1"]),
    S("afternoon", "He made two versions in a single afternoon, with no user testing.", ["D2"]),
    S("mechanism", "A down arrow said pull down to refresh, then an up arrow said release to refresh.", ["D3"]),
    S("critics", "Critics say it resembles a gambling machine lever, supporting social media addiction.", ["D4"]),
    S("spread", "Mobile Chrome added it in twenty fifteen, and made it mandatory from twenty nineteen.", ["D5"]),
    S("close", "Brichter was quoted saying: I like the idea of pull-to-do-action.", ["D6"]),
  ],
  [
    S("hook", "In two thousand eight, Loren Brichter built pull-to-refresh into Tweetie.", ["D1"]),
    S("afternoon", "He made two versions in one afternoon, with no user testing.", ["D2"]),
    S("mechanism", "An arrow said pull down to refresh, then release to refresh.", ["D3"]),
    S("critics", "Critics say it resembles a gambling machine lever.", ["D4"]),
    S("spread", "Mobile Chrome added it in twenty fifteen, and made it mandatory from twenty nineteen.", ["D5"]),
    S("close", "Brichter was quoted: I like the idea of pull-to-do-action.", ["D6"]),
  ],
];

export const META = {
  title: "The Pull That Felt Like a Slot Machine #Shorts",
  description: "In 2008 Loren Brichter built pull-to-refresh into the Twitter app Tweetie, making two versions in a single afternoon with no user testing. Critics say the gesture resembles a lever on a gambling machine and so supports social media addiction; that is a criticism, not a finding. Mobile Chrome added it as an option in 2015 and made it mandatory from 2019.\n\nSource: English Wikipedia, Pull-to-refresh. Illustration by Dopamine Loop; not medical advice and not a claim about any viewer's brain.",
};
