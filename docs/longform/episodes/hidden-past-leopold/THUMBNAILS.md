# Thumbnail concepts: Leopold II: The King Who Owned the Congo

All three use the same honest ingredients: a real photograph of Leopold II cut out with BiRefNet (no generated face), a dark Natural Earth map of Africa with the Congo Free State's modern outline filled in the channel's red, two or three words, and the red Hidden Past mark. Rendered by the `hpthumb` scene (src/skills/remotion-render/channels/lf2/hpdoc.jsx) at 1280×720.

Scored 1 to 5 for clarity at phone size, relevance to the story, legibility, contrast and the single accent.

| Concept | Words | Portrait | Clarity | Relevance | Legibility | Contrast | Accent | Total /25 |
|---|---|---|---|---|---|---|---|---|
| 1 owned | HE OWNED / THE CONGO | Library of Congress portrait, old king | 5 | 5 | 5 | 5 | 5 | **25** |
| 2 never | NEVER / WENT THERE | same | 4 | 4 | 5 | 5 | 5 | 23 |
| 3 one man | ONE MAN'S / COUNTRY | Atelier Nadar, young king | 4 | 4 | 5 | 4 | 5 | 22 |

**Chosen: concept 1.** It states the film's central fact in four words, the red territory is the one accent, and the bearded portrait reads as Leopold II at small size. Concept 2 needs the title to make sense. Concept 3's younger portrait is less recognisable.

Reference check: the Hidden Past bible's thumbnail rules and the Epic History TV / RealLifeLore thumbnails already measured in the repo (portrait or map, one accent, two to four words).

Upload: Hidden Past has `skip_thumbnail_upload: true` in config/channels.json. The final thumbnail is delivered as a file only and is **not** uploaded; the upload approval entry carries no thumbnail field.
