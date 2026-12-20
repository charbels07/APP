# Voice packs: generating the app's spoken words

The app can say its own words with synthetic voices made once and shipped inside the app (they work
offline). Today nothing is generated: the app speaks with the device's voices. Everything below is
ready for the day the paid accounts are open.

## What was decided (December 2026)

- French and English: Microsoft Azure for the four voices (it costs less). The Girl is a real child's
  voice (Eloise, Ana); no boy's voice exists, so the Boy is the Girl's voice lowered 15 % (20 December 2026;
  before: a man's voice raised 30 %, Rémy and Kai).
- Arabic, every dialect: ElevenLabs for the four voices (Sarah, Brian, Jessica raised 10 % for
  the Girl, Jessica lowered 10 % for the Boy; before 20 December 2026: Liam raised 30 %). These are voices of its standard set, the ones the owner listened to. Native
  voices of each country exist in its library (paid plan): they are kept under "alternatives" in
  `voices/plan.json`, never heard yet.
- The choice of every voice is one line in `voices/plan.json`. **Each one must be listened to by a
  native speaker before its pack is published.**
- A family's own recording of a word always wins. Words the family adds, typed text and anything a
  pack does not have keep the device's voice.

## What is sent, and what it costs

Only the app's own word list (about 270 words per language, more in French because of the verb
forms). Nothing about any child. `npm run build:voices -- --dry` gives the figures without sending
anything; in December 2026: 40 packs, about 24,000 characters for Azure (under $1) and about 43,000
for ElevenLabs (about 22,000 credits: within one month of its smallest paid plan). About 45 MB
added to the app.

Both services ask for a paid account before the audio may be shipped in a product. Check their terms
(keeping the audio, a children's app) before the first publication.

## The day the accounts are paid

On a computer with the project, Node and ffmpeg (or in a Claude session, where the keys are saved in
the environment's settings):

1. Keys, in the terminal only, never in a file:
   `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` (for example `northeurope`), `ELEVENLABS_API_KEY`
   (the key needs the "Text to Speech" permission).
2. `npm run build:voices -- --check` — says, pack by pack, whether its voice answers. A library voice
   answers "needs a paid plan" on a free ElevenLabs account.
3. `npm run build:voices -- --sample 12` — makes `voice-samples/index.html`: one page to send to the
   native listeners. Add `--only lb` or `--voices girl,boy` to make part of it.
4. Change in `voices/plan.json` the voices they did not like, and listen again.
5. `npm run build:voices` — makes the packs (`assets/voice/`) and their index. It can be stopped and
   run again: a clip already made is kept in `voice-cache/` and is not paid twice. `--only fr,en`
   builds some languages and leaves the others as they are.
6. Read what it prints: a word whose clip came back silent three times is left to the device's
   voice and named.
7. `npm run typecheck`, `npm test`, then publish as usual. The app starts using a pack as soon as it
   is in the index; Settings → About then names the services.

## If something goes wrong

- "refuses the key": the key was regenerated or belongs to another region.
- "the voice … no longer exists": an ElevenLabs library voice belongs to the person who shared it and
  can be withdrawn. The packs already made keep working; choose another voice in the plan before
  building that language again.
- To go back to the device's voices for one language: delete its `.pack` files in `assets/voice/` and
  run `npm run build:voices -- --only <another language>` (the index is rewritten without them), or
  for everything: delete `assets/voice/` and run the same command.
