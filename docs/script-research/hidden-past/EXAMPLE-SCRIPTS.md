# Hidden Past: worked examples and a test script

The formula is in [`SCRIPT-FORMULA.md`](SCRIPT-FORMULA.md). Every "original" line below is from our own scripts:
the Northwest Angle Short (`platform/channels/hidden-past/sat-stories.mjs`) and the long film "The Night Stalin and Churchill
Moved a Country" (`platform/four-channels/hidden-past/poland-moved-west/narration.md`). No line comes from a reference film.
"Better" means that it passes the checks in the formula and the original does not. Nothing here has been tested on an audience.

## Part A. Original and improved lines

### Openings

**1. Northwest Angle**

- **Original:** "This part of Minnesota sits north of the border, and a mapmaker's error put it there."
- **Improved:** "Look at the top of Minnesota. The border runs straight across. And this piece of the United States is on the other
  side of it." `[N1, N9]`
- **Why.** The original is question and answer in one breath. The rewrite gives the viewer something to find on the picture.
- **Visual.** The camera comes down on the lake. The line draws itself from the west, passes the land, and the land stays
  lit on the wrong side.
- **Viewer asks:** Who put it there?

**2. Poland, long film**

- **Original:** eight sentences that introduce the statue, two cities, three countries, 1897, 500 kilometres and 230 kilometres
  before the three matches appear.
- **Improved:** "This statue was made for a different city. Today that city is in another country. The statue did not cross the
  border on purpose. The border came first." `[S20, S09, S10]`
- **Why.** One object, one clash. The distances wait until the viewer wants to know how far.
- **Visual.** The real square in Wrocław. The camera pulls up from the statue until the ground becomes the map.
- **Viewer asks:** How does a border move past a statue?

### The bridge (our weakest measured part)

**3. Northwest Angle, second sentence**

- **Original:** "The 1783 treaty ran the line to the northwesternmost point of the Lake of the Woods."
- **Improved:** "It was not meant to be there. The treaty named one corner of a lake. And the map on the table had the shape of that
  lake wrong." `[N3, N4, N9]`
- **Why.** The original gives a date and a 7-syllable adjective. The rewrite removes a guess and gives the next event a cause.
- **Visual.** The mapmaker's round lake lies over the real one. The two outlines do not meet at the corner that matters.
- **Viewer asks:** So where does the line go?

### Escalation

**4. The transfer**

- **Original:** "By nineteen fifty, the number expelled was more than three million."
- **Improved:** "Stalin said they had all fled. About four and a half million Germans were still there. Five years later, more than
  three million had been expelled." `[S07, S14]`
- **Why.** The original is a total. The rewrite is a statement, then the count, then the result. Each sentence makes the previous
  one heavier.
- **Visual.** The claim stands beside Stalin's photograph. The camera leaves the photograph and goes to the ground it speaks
  about, where the dots are still lit.
- **Viewer asks:** Who came in their place?

### Introducing evidence

**5. Bohlen's map**

- **Original:** "That evening, an American diplomat, Charles Bohlen, put a map on the table. Stalin took a red pencil, and marked it
  himself."
- **Improved:** keep it. **It already works:** a person, a tool, an act. Add only "The American notes describe it" where the
  audience might take the scene for invention. `[S03]`
- **Visual.** The real map if the archive releases it for use. If not, our own map with the line drawn in red, labelled as our
  drawing.

**6. The disputed deaths**

- **Original:** "How many of them died is still argued over. A West German commission in the nineteen fifties said two million. The
  German Federal Archives, in nineteen seventy-four, said about four hundred thousand."
- **Improved:** the same content, with the gap made visible: "One count says two million. Another, twenty years later, says about
  four hundred thousand. Historians still argue about it." `[S14]`
- **Why.** The viewer needs the size of the disagreement first and the names of the offices second. Those go in the source line.

### Transitions

**7. From the table to the land**

- **Original:** "On a table, it takes a couple of seconds. On a table, nobody lives on the matches."
- **Keep.** An object carries the viewer from the room to the ground, and the second sentence opens the next part.
- **Visual.** The table becomes terrain without a cut. The matches lie across real rivers.

### Ending

**8. Northwest Angle**

- **Original:** "Today 149 people live there, and seventy percent of the land is held in trust by the Red Lake Indian Reservation.
  Would you have moved the line?"
- **Improved:** "One hundred and forty-nine people live there. Seventy percent of the land is held in trust by the Red Lake Indian
  Reservation. It is in the United States because a lake was drawn round." `[N10, N11, N3]` **Check before use:** "because" is
  stronger than our source, which describes the map error and the correction. The safe form is "after a lake was drawn round".
- **Why.** The question at the end asks the viewer to supply the ending. The rewrite returns to the drawing.

---

## Part B. Test script: "The statue that was made for another country"

A Short of about 45 seconds, 112 words. **Not rendered.** Facts and keys: `poland-moved-west/sources.json`.

**Central question:** how does a border move past a statue?

| Time | Narration | Purpose | Visual execution | Camera | Source |
|---|---|---|---|---|---|
| 0–5 | This statue was made for a different city. That city is now in another country. | **1.** The thing in the wrong place | Photograph of the Fredro monument in Wrocław (Commons), whole print, standing upright on satellite ground | starts near the print, already backing away | S20, S09 |
| 5–10 | Nobody took it across the border. The border went first. | **2.** Removes the guess (looting) | Print stays small on the ground; both cities light up; the 1938 outline is drawn round the older one | rises until both cities are in view | S10, S20 |
| 10–18 | November nineteen forty-three. Churchill picks up three matches. The Soviet Union. Poland. Germany. | **3.** The hand on the map | Three matches lie on the terrain at the scale of countries. Each is named as it lands. Tehran photograph stands beside them, whole | comes down to the height of the matches | S01 |
| 18–23 | He pushes them west. "Left close", like soldiers on a drill. | First reveal: this was the method | The matches slide. The outline of Poland slides with them and lets go of the first city | tracks sideways with the outline | S01 |
| 23–31 | On a table that takes seconds. On the ground, one point two million people leave the east. Officially, they are being repatriated. | **5.** Turning point: the abstract becomes people | Lines leave the old east, along the railway. Archive photograph of the transfer, whole, still, credited in the band | follows the line west, slower than the matches moved | S15 |
| 31–39 | The usual story says one city moved into another. It didn't. By nineteen forty-nine, only one in five of its Polish residents had come from the east. | **6.** The usual story, corrected | One hundred dots over Wrocław; twenty arrive on the line from the east, the others from the rest of Poland | looks straight down | S18 |
| 39–45 | But the playwright came. He has been sitting here since nineteen fifty-six. | **7.** Back to the thing | Dots thin out; the print of the statue stands where the film began | comes down to the first frame | S20 |

- **Hook:** a statue made for a city that is now abroad.
- **Next unanswered question after the hook:** if it was not stolen, how did it get here?
- **First meaningful reveal:** the border was moved with matches (18 s).
- **Strongest turning point:** seconds on a table against 1.2 million people (23 s).
- **Payoff:** the city did not simply move; the statue did (39 s).
- **Where viewers may leave:** second 10, when a date arrives. The matches must be visible before the date is spoken. Second 31,
  if the dots look like a statistics slide.

**Checks still needed before production:** the push of the matches is Churchill's own later account and the minutes carry a
similar one, so the caption names the source; "one in five" refers to refugees from the former east and must keep that wording; a
photograph of the transfer has to be found with a usable licence; Lwów's present name (Lviv) must appear on the map.

### Visual treatment

1. **Concept.** Two scales of the same movement: a hand on a table and people on the ground.
2. **Environment.** One continuous satellite landscape between two cities. The table is the landscape.
3. **Assets.** The monument (Commons), Tehran conference (public domain), one transfer photograph, OpenHistoricalMap borders for
   1938 and 1945 (CC0, already in `data/geo/phase-b/hp-geo-poland.json`).
4. **Techniques.** Real satellite ground, real borders, three physical objects with shadows, one travelling line, one dot count.
5. **Camera.** One flight: up from the statue, down to the matches, west with the people, straight down on the city, down to the
   statue.
6. **Transitions.** Distance over ground only.
7. **Captions.** The band under the picture window. Map labels are short, belong to the map and never cross a print.
