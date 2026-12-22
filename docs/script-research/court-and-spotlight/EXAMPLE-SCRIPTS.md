# Court & Spotlight: worked examples and the test script

The formula is in [`SCRIPT-FORMULA.md`](SCRIPT-FORMULA.md). This file applies it to **our own earlier Shorts**. Every
"original" line below is from a script in `platform/nrp/five/topics/*/script.json` on `claude/court-spotlight-five`. The
rewrites use only facts already in that topic's `research.md`. No line comes from a reference film.

Nothing here has been tested on an audience. "Better" means that it passes the formula's checks and the original does not.

## Part A. Original and improved lines

### Openings

**1. Johnny Cash and Coca-Cola**

- **Original:** "Can you own the sound of a voice?"
- **Improved:** "The voice in this Coca-Cola ad sounds like Johnny Cash. He had been dead for almost twenty-two years."
- **Why.** The original is a school question. It names nobody, and the viewer owes it no answer. The rewrite gives two facts
  that do not fit and leaves the question to the viewer. (Cash died in September 2003; the ad ran in August 2025. Check the
  arithmetic against a source before using the line.)
- **Visual.** The empty singer's place on a lit stage, with a real photograph of Cash standing at the back. The camera walks
  towards the microphone and finds no one behind it.
- **Viewer asks:** Then who is singing?

**2. Top Gun**

- **Original:** "In nineteen eighty-three, a magazine story called Top Guns followed pilots at the Navy's fighter weapons
  school."
- **Improved:** "Top Gun: Maverick earned about one and a half billion dollars. A family says the story underneath it was
  theirs again."
- **Why.** The original starts at the oldest date, which is where the writer started, not where the interest is. The rewrite
  starts at what is at stake. "Says" keeps the claim with the family.
- **Visual.** The film's poster stands in front. The camera passes its edge and shows the 1983 magazine page holding it up.
- **Viewer asks:** How can a film studio lose a story it already bought?

### Transitions

**3. From the claim to the ad (Cash)**

- **Original:** "It wasn't Cash. It was a tribute singer." Next section: "Cash's estate sued under Tennessee's ELVIS Act."
- **Improved:** "It was a tribute singer. A real man, with a real voice. And that is the problem for the estate, because the
  law it is using is best known for stopping machines."
- **Why.** The original puts two finished facts side by side. The rewrite makes the first fact cause a difficulty in the
  second. **Not usable yet:** "best known for stopping machines" is our own reading and needs a source.
- **Visual.** The singer's silhouette stays in place while the statute's page slides in behind it. The camera moves through
  the figure to the page.
- **Viewer asks:** Does the law cover a person?

**4. From the insult to the numbers (Doja Cat)**

- **Original:** "And the name was one they had picked, in her own poll. Within days, two hundred and thirty-seven thousand
  people unfollowed her."
- **Improved:** the poll moves to the turn (see Part B). The insult is followed by "Then somebody asked her to say she loved
  her fans."
- **Why.** The original gives away its best fact as the third sentence and then moves to a number. The viewer has no time to
  believe the wrong thing first.

### Evidence introductions

**5. Baby Reindeer**

- **Original:** "The show portrays Martha as a convicted stalker. Harvey was never convicted. The judge wrote: there is a
  major difference between stalking and being convicted of stalking in a court of law."
- **Improved:** "On screen, Martha goes to prison. Harvey was never convicted. A judge read both and wrote that there is a
  major difference." **Check before use:** the first sentence needs a source for what the episode shows.
- **Why.** Twenty-two quoted words become the four that matter. The judge is shown doing something (reading both), so the
  quotation arrives as a result.
- **Visual.** The scene from the programme and the court order stand on two sides of one room. The camera crosses the space
  between them as the sentence crosses from one to the other.
- **Viewer asks:** So can she win?

**6. Doja Cat's deleted posts**

- **Original:** "The posts are deleted now, but Billboard printed them."
- **Improved:** the words stay on screen as plain type with "deleted post, printed by the Los Angeles Times" under them, and
  the narration does not stop to explain.
- **Why.** The limit is still stated, in the place where the viewer checks it, and the story keeps its pace.

### Escalation

**7. Gotye and Doechii**

- **Original:** "His side asked for an eighty percent share. Hers offered fifty. The song came out with no final deal."
- **Improved:** "Two days before release, they start talking. His side wants eighty percent. Hers offers fifty. Then the song
  comes out anyway. Nobody has signed." (The complaint's account. The narration must say so.)
- **Why.** The facts are the same but each now leaves less time than the one before. Present tense puts the viewer before the
  outcome.
- **Visual.** Two sides of a table; the unsigned page slides further towards the release date with each sentence, and passes it.
- **Viewer asks:** Who let it out unsigned?

### Turning points

**8. Doja Cat**

- **Original:** "And the name was one they had picked, in her own poll." (sentence three of eight)
- **Improved:** "So who named them? Go back three years." … "The name she mocked came out of her own poll." (62% to 80%)
- **Why.** By then the viewer has heard the name mocked, heard that fans do not name themselves, and has probably accepted
  that the name was the fans' idea. The poll now removes something.
- **Visual.** The camera has passed the front of the name. It walks round to the back, where the ballot is.

### Endings

**9. Gotye and Doechii**

- **Original:** "No court has ruled yet."
- **Improved:** "In February she thanked him for clearing it. The record company now says it wants to put that right. The
  court has not said anything yet."
- **Why.** The original is true and stops. The rewrite sets the first image beside the last known position. **Check:** the
  record company's exact words before use.

**10. Doja Cat**

- **Original:** "We looked for an apology for the first message. We didn't find one."
- **Improved:** "And this December, after a hard year, she wrote: I couldn't have made it through without my fans."
- **Why.** The original ends on our search. The rewrite ends on her words, and the words lean on the opening, where "her
  fans, she wrote, don't name themselves anything". What we did not find stays in the description.

---

## Part B. The test script: "Kittenz"

Slug `doja-kittenz-vote`. It replaces the earlier `doja-get-a-job` script as an idea, and shares its researched sources. It
does not reuse its sentences, its phone idea or its scenes.

### Narration (149 words)

> Three big Doja Cat fan pages switched themselves off. Days earlier, she had told fans who call themselves Kittenz to get a
> job. Her fans, she wrote, don't name themselves anything.
>
> She did have one fair point. One account was using her full legal name. She called it creepy.
>
> Then somebody asked her to say she loved her fans. I don't though, she wrote, because I don't even know y'all.
>
> So who named them? Go back three years. Doja Cat says picking a name for them wouldn't feel right, so she puts it to a vote.
> Cubs, or Kittens. Seventy-four percent pick Kittens. The name she mocked came out of her own poll.
>
> About two hundred and thirty-seven thousand people unfollowed her. Twenty-five point seven million stayed.
>
> And this December, after a hard year, she wrote: I couldn't have made it through without my fans.

### Structure

| | |
|---|---|
| Hook | Three fan pages switch themselves off. Fans leaving a star is the reverse of the usual story |
| Central question | Whose name was Kittenz? The viewer only learns that this is the question at 60% |
| Next unanswered question after the hook | What did she say? → was she right about any of it? → does she care about them? → who named them? → what did it cost? |
| First meaningful reveal | "I don't though, because I don't even know y'all" (about 40%) |
| Strongest turning point | "The name she mocked came out of her own poll" (about 75%). Changes: the name was the fans' own silly idea → it came from her |
| Payoff | "without my fans", against "her fans don't name themselves anything" |
| Where viewers may leave | the concession at 17 s (a slower beat, so it lasts only three short sentences and changes the view); the poll's reason at 30 s (a quotation: kept to nine spoken words) |

### Visual treatment

1. **Central concept.** The word KITTENZ is an object with two sides. We pass the front, where it is mocked. Later we walk
   round it, and the vote is on the back.
2. **Environment.** One large sheet of warm paper used as a floor. Everything stands on it as printed boards and photographs
   on posts, like a stage model. This is the established paper world of the approved Short, but the camera is now inside it
   and not above it. The red thread of the approved Short lies on the floor and joins the places.
3. **Photographs and evidence.** Six real photographs of Doja Cat (2019, 2023, 2024, 2026), whole, uncut and unfiltered; one
   capture of Billboard's headline of 16 December 2026. Her deleted posts are plain type with the publisher named. No imitation
   of an app, no invented post.
4. **Motion graphics.** Fan pages that fold flat; a sign that is struck out, walked round and turned; one hundred small paper
   figures, one for each percent of the vote, that walk to the side they chose; then one hundred and nine figures of about
   237,000 people each, of which one leaves.
5. **Camera.** Inherited from the approved Short: one continuous world, no cuts, arrival on the spoken word, 0.4 to 0.6 s
   travel with the same in-out cubic easing and geometric distance change, then a hold. New: real perspective, so near and far
   things move at different speeds; the camera keeps turning slowly in the holds, always in the same direction, and by the end
   has gone once round the story.
6. **Transitions.** No wipes and no fades to another scene. Every change of place is a walk along the thread. Two sides of the
   same object do the rest: the photograph above the sign is 2023 from the front and 2019 from the back.
7. **Captions.** The picture ends at y 1380. Below a thin rule there is only paper: a row of years with the current one in
   red, the spoken words in the dark box of the approved Short, and the photograph's credit. Nothing in that band ever covers
   a picture, and an automatic check fails the build if any words cross a photograph.

**Would it fit another story by changing names?** No. It needs an object that was named by a vote its owner held.

### Plan by section

Times are estimates at about 2.8 words per second. The render uses the measured word times.

| Time | Narration | Purpose | Visual execution | Camera | Technique | Into the next | Evidence |
|---|---|---|---|---|---|---|---|
| 0–3 s | Three big Doja Cat fan pages switched themselves off. | Hook | Three boards with the pages' handles stand before a photograph of her above a sea of phones. They fall flat, one per beat | Starts close on the first board as it falls, backs out to find the photograph | partial Vox: photograph and paper boards | thread runs right to the sign | NBC News, 27 July 2023; photo The O2, 2024 |
| 3–8 s | Days earlier, she had told fans who call themselves Kittenz to get a job. | What she did | She points, in a real photograph; under her stands the sign KITTENZ; the exact words stand below it, "get a job" is marked as it is spoken | arrives on "Kittenz", turns slowly to the right | photograph, paper sign, quotation | the quotation board turns over | LA Times; TIME; NBC |
| 8–11 s | Her fans, she wrote, don't name themselves anything. | Sets the wrong belief | her sentence on the turned board; a red line crosses out KITTENZ | closer, still turning | Vox mark drawn by hand | thread to the right | LA Times |
| 11–17 s | She did have one fair point. One account was using her full legal name. She called it creepy. | Concession | an account board writes her full name; a red ring closes round it; photograph with a stadium of lights behind her | view from the other side, lower | photograph, type drawn on | thread goes on to the open floor | LA Times; photo Austin, Nov 2023 |
| 17–24 s | Then somebody asked her to say she loved her fans. I don't though… because I don't even know y'all. | First reveal, heaviest step | she stands with her back to the crowd in a real photograph. As the camera backs away her words appear on the floor between her and rows of small paper figures | long retreat, rising: the distance is the meaning | motion graphic built around a photograph | the camera swings round behind the sign | TIME; NBC; photo The O2, 2024 |
| 24–27 s | So who named them? Go back three years. | The question; turn begins | the year marker runs from 2023 to 2020 | the longest move, round to the back of the sign | camera | same object, other side | |
| 27–35 s | Doja Cat says picking a name… Cubs, or Kittens. Seventy-four percent pick Kittens. | The vote | the back of the sign is the ballot; above it her in cat ears, 2019; one hundred figures walk to a side; the counts run to 26 and 74 | from above, so the two groups can be compared | animated diagram | the sign itself turns | LA Times (poll of 2020, from screenshots); photo BET Awards 2019 |
| 35–38 s | The name she mocked came out of her own poll. | Turning point | the board turns: KITTENZ, struck out; turns again: her poll | holds still, so that the turn is the only movement | object | the figures regroup | |
| 38–45 s | About two hundred and thirty-seven thousand… Twenty-five point seven million stayed. | Price and denominator | one figure of 109 walks away; the numbers lie on the floor beside each | rises and backs off until all are in view | true-scale diagram | those who stayed walk with the camera | Billboard, from CrowdTangle |
| 45–52 s | And this December… without my fans. | What we now see | back to the first place, seen from the front again (the camera has gone once round the story): the pages still flat, a 2026 photograph, Billboard's headline with "my fans" marked | arrives, comes in slowly, rests | photograph and evidence | loops: the pages stand up again at 0:00 | Billboard, 16 Dec 2026; photo June 2026 |

### Self-check against the formula

- Opening: two facts, one person, no biography. **Pass.**
- Ladder: told to get a job → the name denied → the fans themselves denied. The last cannot come first. **Pass.**
- The turn changes what the viewer believed. **Pass.** Numbers: the loss stands next to its total. **Pass.**
- The other side: her fair point is in the script. Her later statement ("You'll never see a direct quote of me saying I hate my
  fans", December 2023) is only in the description. **Partly.** There was no room in 50 seconds.
- **Causes.** NBC quotes one account owner who also named another reason for leaving. The script therefore says "days earlier"
  and never "because".
- "Three big": NBC calls them "major presences". "Days earlier": NBC, 27 July 2023, says "last weekend".
- "Kittenz" and "Kittens": the poll said "Kittens (Litter)". The Los Angeles Times connects the two. Both spellings are shown.
- The poll result comes from screenshots of a deleted poll, as reported by the Los Angeles Times.
- We do not claim that she avoided the word Kittenz in December 2026. That was not checked.
- The last quotation is taken from Billboard's headline block; the full article was behind a barrier when we looked.
