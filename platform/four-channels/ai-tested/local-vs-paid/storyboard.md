# Storyboard: We Tried to Replace $62 a Month of AI With Free Tools

One white workbench seen from above in daylight, drawn in black line, always the same bench: a small plain computer in the middle and a blue network cable that has been pulled out and lies beside it. Two signal colours with one meaning each: BLUE is anything that travels over the internet, ORANGE is time spent waiting. Five monthly bills lie along the edge and move onto or off the bench as each job is tested. Real recordings, real outputs and real price pages run full frame, never inside a drawn window. No glow, no robot, no circuit-board background, no grid of cards.

135 shots, about 9.6 minutes, 4.3 s a shot on average. Times are estimates from word counts until the narration is recorded. Asset keys refer to `assets.json`, which holds the address, credit and rights of each one.


## Opening

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 0:00 | This computer has no internet connection. No account. No graphics card. And somebody has just asked it to read an invoice. | diagram | The white bench from above. A hand's shadow has just left; the blue cable lies unplugged beside the small computer, its little light going out |  | the camera is already dropping toward the computer |  |
| 0:05 | … And somebody | screen | The invoice is pasted in and sent; the first words of the answer appear | our recording, 22 December 2026 | full frame, real speed | `session` |
| 0:09 | It found the amount. It found the date. And it found the trap: an old balance printed at the bottom, that must not be paid twice. | screen | The answer: pay £309.96 by 13 April | £309.96 · 13 April | a black line is drawn under the amount, then the date | `inv-answer` |
| 0:12 | … And it found | document | The last two lines of the invoice text | "Please do not pay it again." | the lines above fade to grey | `inv-typed` |
| 0:19 | Then we asked it something simpler, about a swimming pool. What broke in the small pool? | screen | The pool question is typed and sent |  | full frame, real speed, second excerpt | `session` |
| 0:24 | … What broke | diagram | A drained small pool seen from above, drawn on the bench in black line; its floor is empty | What broke in the small pool? | the camera stops above the empty floor |  |
| 0:26 | We put that question to five AI models. Two of them made up an answer. | diagram | Five identical sheets of paper slide in round the pool, one per model; two of them grow a drawing of a machine part, three stay blank |  | sheets land one by one |  |
| 0:32 | This is a test of one idea: that you can stop paying for AI, and run free tools at home instead. Part of it is true. And part of it says thank you to an empty room. | diagram | The bench pulls back; the five bills lie along its edge in a row | $62.33 a month | slow pull back |  |
| 0:37 | … and run free | diagram | The bills slide away from the computer until the bench round it is empty |  | five short pushes |  |
| 0:40 | … Part of it is true | result | A painted figure stands clear of its background, cut out by a free tool |  | the background is wiped away once | `c-shawl` |
| 0:42 | … And part | result | The words written for a recording of silence | "Thank you. Thank you." | black type appears on an empty white frame | `r-speech` |

## 1. The Bill

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 0:46 | Here is an ordinary stack, at the prices on the companies' own pages on the twenty-second of December. ChatGPT Plus. Twenty dollars a month. | card | Chapter card over the real invoice text, very close | 1 · THE BILL | the type sits on the bench edge under it | `inv-typed` |
| 0:50 | … at the prices | diagram | The five bills slide forward to the front edge of the bench, face up | 22 December 2026 | the first one is picked up |  |
| 0:55 | … ChatGPT | document | The Plus column | $20 / month | crop closes on the price | `p-chatgpt` |
| 0:58 | Otter, which turns meetings into text. Eight dollars thirty-three, if you pay by the year. ElevenLabs, for a voice. Six. | document | The Pro column | $8.33, billed yearly | crop closes on the price | `p-otter` |
| 1:04 | … ElevenLabs | document | The Starter column | $6 a month after the first | crop closes on the price | `p-eleven` |
| 1:05 | Canva Pro, which can cut out a background. Eighteen. Midjourney, for pictures. Ten. Sixty-two dollars a month. About seven hundred and fifty a year. | document | The Pro column | US$18 / month | crop closes on the price | `p-canva` |
| 1:09 | … Midjourney | document | The Basic column of the table | $10 | crop closes on the price | `p-mid` |
| 1:11 | … Sixty-two | diagram | The five bills are stacked on one pin in the bench, a total written on the top one | $62.33 a month · $748 a year | each bill drops onto the pin |  |
| 1:15 | That is close to what people say they spend. In a survey of two thousand American users in twenty twenty-five, the average was four tools, and about sixty-six dollars a month. | chart | Two piles of dollar coins side by side on the bench: ours and the survey's, one coin for one dollar | ours $62 · survey average $66 (Bango, October 2025) | the coins fall into both piles together |  |
| 1:22 | … the average was | diagram | Four tool bills beside our five, the same paper, the same size | survey: 4 tools on average | they are laid edge to edge |  |
| 1:26 | For every one of them, we took a free tool that anybody can download. And we gave those tools a bad computer on purpose. | document | A free tool's project page | faster-whisper · free | held | `p-whisper` |
| 1:32 | … And we gave | diagram | The lid comes off the computer: four small processor blocks, one memory strip, and an empty slot where a graphics card would sit |  | the lid slides away |  |
| 1:35 | Four processor threads. Sixteen gigabytes of memory. No graphics card. It is a rented machine in a data centre, so your own computer may be faster, or slower. Nothing about it is special. | diagram | Close over the open computer; each part is named as it is spoken, and the empty slot stays empty | 4 threads · 16 GB · no graphics card | the camera moves from part to part |  |
| 1:40 | … It is a rented | document | The hardware lines at the top of our result file | the machine is written into every result file | the light finds the lines | `r-qwen` |
| 1:48 | Two rules. We did not test the paid products, so nobody here will tell you that a free tool beats one. And each result comes from one run, by us. The files are public. | diagram | The pinned bills are turned face down, unopened | not tested: the paid versions | they turn together |  |
| 1:51 | … so nobody | diagram | A judge's scale stands on the bench with one pan empty: nothing of the paid side was weighed | nothing weighed here | the pan stays level and empty |  |
| 1:56 | … And each result | screen | The public results folder, scrolling | every answer, every time, every failure | real scroll | `r-gemma` |

## 2. Twenty-Six Questions

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 2:01 | First, the chatbot. Twenty-six questions, each with an answer that a program can check. Reading a document. Working out a sum. Following an exact order. Writing a small piece of code. | card | Chapter card over the real list of questions and answers | 2 · TWENTY-SIX QUESTIONS | the ChatGPT bill slides onto the bench | `r-qwen` |
| 2:04 | … Twenty-six questions | diagram | The slips are dealt into five short rows by kind | reading 6 · missing facts 4 · maths 6 · exact orders 6 · code 4 | dealt fast, one row per phrase |  |
| 2:11 | … Following | screen | One real question with its answer and its mark | the exact-orders group | held | `r-gemma` |
| 2:15 | Google's small model, Gemma, is one file of five gigabytes. It got twenty-three. | document | The model page | gemma-4-E4B · 4.98 GB | held | `p-gemma` |
| 2:19 | … It got | diagram | Twenty-three slips turn face up black, three stay grey | 23 of 26 | they flip in a wave |  |
| 2:20 | Then, the strange one. Qwen four is a file of twenty-one gigabytes. And this machine has sixteen gigabytes of memory. | document | The model page, name and size | Qwen4-35B-A3B · 21.27 GB | held | `p-qwen` |
| 2:24 | … And this machine | diagram | A long black bar is lowered over the memory strip and sticks out at one end by a third | 21 GB into 16 GB | the bar stops, too long |  |
| 2:28 | It should not fit. One guide from August says a computer like this should stay with models of about eight to twelve billion parameters. This one has thirty-five. | diagram | Three bars laid beside the memory strip: eight, twelve, thirty-five; only the first two are shorter than it | guide, August 2026 | bars laid down one at a time |  |
| 2:34 | … eight to twelve | diagram | The camera drops to the end of the strip: both short bars stop before its edge | 8–12 billion parameters | short drop |  |
| 2:37 | … This one has | diagram | The third bar is laid down and runs off the end of the bench | this model: 35 billion | the camera has to slide to find its end |  |
| 2:39 | The download page explains the trick. Part of the model is a huge lookup table, and it can wait on the disk until it is needed. | document | The sentence about offloading to the disk | "offloads to SSD, reducing RAM/VRAM use" | marker stroke behind the words | `p-qwen` |
| 2:41 | … Part of | diagram | The part of the long bar that sticks out folds down into the disk; the rest slides into the memory strip and fits |  | one fold, one slide |  |
| 2:48 | It ran. And it got twenty-six out of twenty-six. | diagram | The same twenty-six slips, all turning face up; none stays grey | 26 of 26 | the wave runs to the end without stopping |  |
| 2:49 | … And it got | screen | Our result file, the last lines | "asked": 26, "correct": 26 | held | `r-qwen` |
| 2:52 | We sent the same questions over the internet to a much larger open model from OpenAI. More than a hundred billion parameters, on somebody else's computer. It got twenty-five. | diagram | The blue cable lifts off the bench and runs out of the frame; the slips go down it and come back marked | gpt-oss-120b, online | blue pulses go out and return |  |
| 2:58 | … More than a | document | The two sizes described on OpenAI's page | gpt-oss-120b: 117B parameters | the line is marked | `p-oss` |
| 3:02 | … It got twenty-five | result | The last lines of the result file | "asked": 26, "correct": 25 | held | `r-oss120` |
| 3:03 | Careful with that. One question is one question. It means they are in the same class on these jobs. It does not tell you which one is best. | chart | Three short rows of slips: twenty-three, twenty-five, twenty-six, almost the same length | 23 · 25 · 26 | the rows line up |  |
| 3:07 | … It means | diagram | One slip is lifted out of the longest row, and it is the length of the whole gap between two models | one slip = the difference between 25 and 26 | one slip up, one slip back |  |
| 3:14 | What it does tell you is this. The one online finished all twenty-six in a minute and a half. Ours took twenty-four minutes. | chart | Two orange lines start together on the bench. One stops almost at once. The other keeps going past the edge and the camera has to follow it | 1 min 36 s · 24 min 7 s | same speed for both lines, no jump |  |
| 3:21 | … Ours took | diagram | The camera is still following the second line, past the bills, past the cable |  | the line finally stops |  |
| 3:23 | You remember the invoice. This is that answer at its real speed. It read for nineteen seconds. Then it wrote for almost two minutes. That is what free costs. You pay for it in waiting. | screen | The invoice answer being written, word by word | real speed | full frame, third excerpt | `session` |
| 3:30 | … Then it wrote | screen | The small line under the answer with its own time count | 1 min 54 s · 625 tokens | the light finds the line | `inv-answer` |
| 3:33 | … That is what | diagram | An orange coil of the waiting line is laid on the bench where the first bill was | $20 → 2 minutes a question | the bill is lifted off, the coil put down |  |

## 3. What Broke in the Small Pool?

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 3:36 | Now, the pool. This is everything the notice says about it. The small pool is closed for repairs until the ninth of February. It never says why. | card | Chapter card over the real notice in the chat page | 3 · WHAT BROKE IN THE SMALL POOL? | the notice goes grey behind the type | `pool-typed` |
| 3:40 | … This is everything | document | The notice in our chat page, one sentence lit | "The small pool is closed for repairs until 9 February." | the rest goes grey | `pool-typed` |
| 3:44 | … closed for repairs | document | Very close on the words of that one sentence | closed for repairs | a black line is drawn under them | `pool-typed` |
| 3:48 | … It never says | diagram | The empty pool on the bench with a small paper sign and nothing else | closed for repairs | the sign swings once and hangs still |  |
| 3:49 | A smaller model from OpenAI, running on our machine, thought about it for six minutes. Then it answered. The small pool's filter broke. | document | The model page | gpt-oss-20b, local | held | `p-oss` |
| 3:55 | … Then it answered | result | The answer line in our file | "The small pool's filter broke." · 368.8 s | the line is typed out | `r-oss20` |
| 3:58 | The big one, online, needed less than a second. The small pool's pump broke. | result | The answer line in our file | "The small pool's pump broke." · 0.7 s | the line is typed out | `r-oss120` |
| 4:04 | Filter. Pump. There is no filter in that notice, and there is no pump. Both were invented, and both were written down like facts. | diagram | In the empty pool a drawn filter appears, then a drawn pump; drawn as neatly as if somebody had seen them | filter · pump | each is drawn on its word |  |
| 4:09 | … Both were | diagram | Both drawings are rubbed out and the pool floor is bare again | not in the notice | one wipe each |  |
| 4:13 | The other three said that the text does not say. And two of those three were running on a computer with no graphics card. | result | Three answer lines, one above the other | gemma: "does not specify what broke" · gemini lite: "does not state" · Qwen4: "It isn't stated" | they appear one by one | `r-gemma` `r-lite` `r-qwen` |
| 4:17 | … And two of | diagram | Two of the three blank sheets sit beside the small computer, the third at the end of the blue cable | local · local · online | the sheets move to their places |  |
| 4:23 | So a bigger model did not save you here. And being online did not save you either. The only thing that saves you is checking whether the answer is in the text at all. | chart | The four open models stand in order of size; the two invented answers are second and last. The fifth stands apart, its size is not published | small → large · gemini lite: size not published | sheets line up by size |  |
| 4:29 | … The only thing | document | The whole notice; a black line runs down it, sentence by sentence, and finds nothing |  | the line goes to the end and stops | `pool-typed` |
| 4:35 | And we have a confession. Our own marking program made a mistake too. It failed a correct answer about ticket prices, because it picked up the wrong number in the sentence. We found it by reading the failures by hand. Twenty-two became twenty-three. | screen | The answer that we marked wrong | "They pay £14.80 in total…" | held | `r-oss20` |
| 4:43 | … because it picked | diagram | A mechanical arm runs along the sentence, passes the right number and grips the last one | it took the last number, not the answer | one pass, one wrong grip |  |
| 4:47 | … We found it | diagram | A grey slip is turned over by hand and becomes black | gpt-oss-20b: 22 → 23 of 26 | one slip turns |  |

## 4. Fourteen Minutes

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 4:52 | Pictures. We asked a free image model for a bakery window at dawn, with a hand painted sign that says fresh bread. | card | Chapter card over the soup dish and the wine glass on plain green | 4 · FOURTEEN MINUTES | the Midjourney bill slides onto the bench | `c-glass` |
| 4:55 | … We asked | diagram | The prompt is typed on a paper strip that feeds into the computer; the picture frame stays empty | "a bakery shop window at dawn…" | the timer starts to turn |  |
| 5:02 | With no graphics card, it took thirteen minutes and forty-six seconds. And the sign is spelled correctly. | diagram | The orange line runs round the empty frame again and again like thread round a reel | 13 min 46 s | fourteen turns, one per minute |  |
| 5:07 | … And the sign | result | The generated picture | made by FLUX.1-schnell on our machine | cut in, held still | `bread` |
| 5:09 | Exactly five red apples. Fourteen minutes. Count them. Five. | result | The generated picture | 14 min 16 s | cut in, held; a small tick lands under each apple | `apples` |
| 5:14 | Two hands on a piano. The hands are fine. The sheet music is nonsense. | result | The generated picture, both hands in view | 13 min 44 s | held | `piano` |
| 5:17 | … The sheet music | result | Close crop on the printed page behind the keys | not words | crop only, no zoom | `piano` |
| 5:20 | One picture, while you make lunch, is fine. But most people do not keep the first one. Twenty tries would take more than four and a half hours. | photo | The same bakery picture, alone on the bench as a small print | one try | held | `bread` |
| 5:23 | … But most | chart | Twenty empty frames in a row on the bench, an orange turn round each one, running into the evening shadow | 20 × 14 min = 4 h 40 min | the camera runs along the row |  |
| 5:28 | … more than four | diagram | The same bench in evening light, the timer still turning, the last frame still empty | 4 h 40 min | the shadow of the computer grows long |  |
| 5:30 | Cutting out a background is a different story. This free tool needs about eighteen seconds. It kept the whole shawl. It kept the wine glass. It kept the bicycle, with its spokes. | document | The project page | BiRefNet · free · about 18 s a picture | the Canva bill slides onto the bench edge below it | `p-biref` |
| 5:36 | … It kept the whole | result | The painting, then the figure alone |  | the background is wiped away once | `c-shawl` |
| 5:38 | … It kept the wine | result | The soup dish and glass, then without the table |  | the background is wiped away once | `c-glass` |
| 5:40 | … It kept the bicycle | result | The red wall is wiped away and the bicycle stays |  | the background is wiped away once | `c-bike` |
| 5:42 | It also kept the window behind the bicycle. And in this old photograph, it saved the people, and threw away the empty chairs. So look at the edges before you use it. | result | Close crop: the window floating above the bicycle | nobody asked for the window | held | `c-bike` |
| 5:46 | … And in this | result | The terrace photograph, then the cutout | before · after | held still, no movement on the photograph | `c-chair` |
| 5:52 | … So look | result | Close crop on the edge of the red shawl, thread by thread |  | held | `c-shawl` |

## 5. Thank You

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 5:55 | Next, turning speech into text. Whisper is free, and it comes in sizes. We played it sixteen minutes of audiobooks, where every word is already known. | card | Chapter card over the waveform of the first recording | 5 · THANK YOU | the Otter bill slides onto the bench | `a-clean` |
| 6:02 | … We played it | footage | The real sample plays; its waveform is drawn as it is heard | LibriSpeech · 120 recordings · 2,556 words | word by word under the wave | `a-clean` |
| 6:07 | The biggest one got one word in sixty-four wrong. But on this machine, an hour of talk would take an hour and twenty minutes to write down. | diagram | A page of sixty-four words; one of them turns orange | large-v3-turbo · 1.6% wrong | the page fills, one word turns |  |
| 6:10 | … But on this | chart | A one-hour tape is unrolled; the orange line below it runs past its end | 1 h of talk · 1 h 21 min of work | both lines grow at once |  |
| 6:17 | The small one gets one word in thirty-six wrong, and does that hour in twenty-three minutes. | chart | The same tape; the orange line is now short, stopping well before the middle | small.en · 2.7% wrong · 23 min | the line stops early |  |
| 6:23 | Then we put a crowd behind the voice. Now the small one gets one word in seven wrong. The big one, one in twelve. | footage | The same sample with the crowd; the waveform thickens until the voice is lost in it | the same voice, in a crowd | the real audio plays under the narration | `a-babble` |
| 6:26 | … Now the small | diagram | Two pages of text side by side, one word in seven orange on the left, one in twelve on the right | 14.8% · 8.2% | orange words appear across both pages |  |
| 6:32 | And then we played it nothing. Sixty seconds of digital silence. The biggest model wrote: Thank you. Thank you. | diagram | The microphone stands alone on the bench. The waveform is a flat line | 60 s of silence | nothing moves except the timer |  |
| 6:37 | … The biggest | result | The text the model wrote, under a flat waveform | "Thank you. Thank you." | typed onto the empty line | `r-speech` |
| 6:40 | We tried the hum of a room. Thank you. We tried white noise. Thank you. There was nobody there. | diagram | Two more recordings on the bench: a soft wave, a grey hiss. The same words appear on both | hum · noise | the words land on the beat |  |
| 6:46 | … There was nobody | diagram | An empty meeting room seen from above, twelve chairs, one microphone |  | slow drop towards the microphone |  |
| 6:48 | Now think about where text like that goes. Into the notes of a meeting. Under somebody's name. | diagram | A page of meeting notes; the two words settle at the bottom, and a name label attaches itself to them |  | the label slides down and clicks on |  |
| 6:55 | The fix is one switch: a filter that listens for a human voice first. With it on, every size wrote nothing at all. Which is correct. | diagram | A small gate is placed on the cable of the microphone; the flat line reaches the gate and stops, the page stays empty | voice filter: on | the gate closes with one click |  |
| 7:00 | … With it on | screen | The four empty results in our file | "" · "" · "" · "" | held | `r-speech` |
| 7:05 | What we did not test is the rest of what Otter sells. Joining the call for you. Naming each speaker. Asking questions about the meeting. If that is what you pay for, this does not replace it. | document | The feature list under the plans | "Speaker identification" · "AI Chat within and across meetings" | each line is marked as it is named | `p-otter` |
| 7:12 | … Asking questions | diagram | The Otter bill is laid down with three empty hooks on it: join, name, ask | not tested | one hook per job |  |
| 7:15 | … If that is | diagram | Our free transcript is held up to the bill and covers only a quarter of it | text only | it is laid on, and slides back |  |

## 6. The Voice

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 7:19 | Then, the voice. Kokoro is a free model with eighty-two million parameters. The chatbot you met has thirty-five billion. | card | Chapter card over the waveform of a sentence we have not heard yet | 6 · THE VOICE | the ElevenLabs bill slides onto the bench | `v-bass` |
| 7:22 | … Kokoro is | document | The model page | 82 million parameters | held | `p-kokoro` |
| 7:26 | … The chatbot | diagram | A grain of rice beside a loaf of bread, true to the ratio in area | 82 million · 35 billion | the camera has to come very close to see the grain |  |
| 7:28 | It had no trouble with prices, or with version numbers. It even got through this. | diagram | A line of type runs across the bench: a price, a version number, each ticked as it is read | $16.99 · version 3.10 | ticks land |  |
| 7:34 | … bite | result | The sentence, each pair of twin words marked | "The bass player caught a bass, then took a bow and put down the bow." | words light up as they are spoken | `v-bass` |
| 7:40 | Then we gave it an address. | diagram | An envelope on the bench with the address in plain type | Dr. Adams · St. John's Dr. | the envelope slides in |  |
| 7:42 | … bite | result | The same address; the second "Dr." is ringed when it is read | it read: "St. John's Doctor" | the ring lands on the word | `v-address` |
| 7:47 | And the speed of a disk. | diagram | A disk on the bench with a label | 480 MB/s | the label turns to face us |  |
| 7:49 | … bite | result | The line of text, with the slash growing larger as it is read out | it read: "M B slash S" | the slash pushes the letters apart | `v-speed` |
| 7:55 | You can repair both, by writing the words the way you want them said. It is a job, though, and now it is your job. | diagram | A pencil corrects the two lines by hand | Drive · megabytes per second | two strokes, two words |  |
| 8:00 | … It is a job | diagram | The pencil is put down on our side of the bench, next to a pile of lines still to check |  | the pencil rolls and stops |  |
| 8:04 | So how good does it sound? You can judge that better than we can. | diagram | The small speaker on the bench; the waveform of this very sentence comes out of it as it is spoken |  | live waveform of the narration |  |
| 8:09 | You have been listening to it since the first second of this video. | screen | The first shot of the film again, with the waveform of its narration underneath | narration: Kokoro-82M, voice "am_michael" | the opening plays again, small wave below | `session` |
| 8:14 | ElevenLabs sells more than that. A copy of your own voice, for one. We did not test it. But for reading a script aloud, you now know what free sounds like. | document | The Starter feature list | "Instant Voice Cloning" | the line is marked | `p-eleven` |
| 8:21 | … But for reading | diagram | The ElevenLabs bill is turned face down and pushed to the bench edge, not off it |  | it stops at the edge |  |

## 7. The New Bill

| Time | Narration | Kind | Picture | On screen | Movement | Assets |
|---|---|---|---|---|---|---|
| 8:26 | So, would we cancel? Going only by what we measured, and only for one person who can wait. | card | Chapter card over the finished invoice answer | 7 · THE NEW BILL | the answer stays readable beside the type | `inv-answer` |
| 8:30 | … Going only | diagram | A line is drawn down the middle of the bench: one side for bills that can go, one for bills that stay |  | one stroke |  |
| 8:35 | Cutting out backgrounds: yes, if you check the edges. Transcripts: yes, with the switch on. A voice for scripts: you heard it. | diagram | The Canva bill crosses the line, a small bicycle drawn on it | Canva | one push |  |
| 8:39 | … Transcripts | diagram | The Otter bill crosses the line with a small gate drawn on it | Otter, for the text only | one push |  |
| 8:42 | … A voice | diagram | The ElevenLabs bill crosses the line with a slash drawn on it | ElevenLabs, for reading aloud | one push |  |
| 8:44 | Pictures: not on a machine like this. The chatbot can do the work. It just cannot do it quickly. | result | The three pictures side by side with their times | 13:46 · 14:16 · 13:44 | held | `bread` `apples` `piano` |
| 8:47 | … The chatbot | screen | The invoice answer, still writing | real speed | full frame, fourth excerpt | `session` |
| 8:51 | And be honest about the money. Four of those five companies also have a plan that costs nothing, with limits. So price is not the best reason to do this. | document | The Free column, beside the Plus column | $0 · "Limited messages with uploads" | crop on the left column | `p-chatgpt` |
| 8:53 | … Four of those | document | The Free column of a second company, then a third | US$0 | quick, level cuts between the real pages | `p-canva` |
| 8:59 | … So price | diagram | The four free plans appear as blank slips at the end of the blue cable | ChatGPT · Otter · ElevenLabs · Canva: $0 plans | four slips along the cable |  |
| 9:02 | The best reason is this cable. We removed the network before we asked the question. The invoice never left the machine, because there was no way out. | diagram | The unplugged blue cable from the first shot, very close now; the invoice slides to the edge of the socket and stops |  | the paper stops at the empty socket |  |
| 9:04 | … We removed | screen | The terminal text | "Could not resolve host: example.com" | the line is marked | `nonet` |
| 9:08 | … The invoice never | diagram | Seen from the socket's side: the paper is on one side, the whole blue network on the other, with a gap of bare bench between |  | nothing crosses |  |
| 9:13 | If your documents are private, that may be worth a two minute wait. If they are not, you will probably get bored first. | diagram | A locked folder and a postcard lie side by side; the orange coil is put on the folder and stays |  | one stays |  |
| 9:17 | … If they are not | diagram | The orange coil is put on the postcard and slides off onto the floor |  | one slide |  |
| 9:21 | And the small pool? We asked the machine with no internet, on camera. It says the passage does not say. No cause is given. | diagram | The empty pool again, evening light, the unplugged cable lying beside it | What broke in the small pool? | the camera comes back to where it stopped in the opening |  |
| 9:27 | … It says | screen | The finished answer | "The passage doesn't say." | held, full frame | `pool-answer` |
| 9:31 | That is the right answer. And it is worth more than a fast one, whatever you pay. | diagram | From above: the small computer, the unplugged blue cable, a bench with two bills left on it, and an empty pool. The computer's light stays on |  | the camera rises to the opening position and stops |  |
