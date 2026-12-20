# Voice packs: generating the app's spoken words

The app can say its own words with synthetic voices made once and shipped inside the app (they work
offline). Today nothing is generated: the app speaks with the device's voices. Everything below is
ready for the day the paid accounts are open.

## What was decided (December 2026)

- French and English: Microsoft Azure for the four voices (it costs less). The Girl is a real child's
  voice (Eloise, Ana); no boy's voice exists, so the Boy is the Girl's voice lowered 15 % (20 December 2026;
  before: a man's voice raised 30 %, Rémy and Kai).
- Arabic (final choice, 20 December 2026), with ElevenLabs: a Woman and a Man of its own country in every dialect
  (below), except Standard Arabic, which has no pack (the device's own Arabic voice is a standard one); a Girl and a Boy in Lebanese only (the Girl is Jessica raised 10 %). The Lebanese Boy will be a
  clone of a real boy's voice, the owner's brother ("The Lebanese boy" below); until his line is in the
  plan the device says him. In the app, Arabic has its own voice choice beside the dialect (Settings →
  Languages, and the set-up's voice step): Woman or Man, plus Girl and Boy when the dialect is Lebanese.
  The owner found that the same two voices (Sarah, Brian) sounded the same in every dialect, so each
  dialect now has voices of its country from the ElevenLabs library, chosen from their descriptions and
  how much they are used: Lebanese Mimi / Fadi, Syrian Ghaida / Yazan, Jordanian Naya / Samir, Egyptian
  Fatima / Masry, Saudi Jumana / Jeddawi, Gulf Dana / Sultan, Iraqi Zahraa Nazar / Ali Al-Bazzaz.
  **Nobody has heard them yet**: the library is refused to a free account (`"plan": "paid"`). Once the
  plan is paid, `--sample 15` first; a voice judged wrong is replaced by another of the same country.
- The choice of every voice is one line in `voices/plan.json`. **Each one must be listened to by a
  native speaker before its pack is published.**
- A family's own recording of a word always wins. Words the family adds, typed text and anything a
  pack does not have keep the device's voice.

## What is sent, and what it costs

Only the app's own word list (about 270 words per language, more in French because of the verb
forms). Nothing about any child. `npm run build:voices -- --dry` gives the figures without sending
anything; in December 2026: 23 packs (24 with the Lebanese boy), about 24,000 characters for Azure
(under $1) and about 23,000 for ElevenLabs (about 11,500 credits: within one month of its smallest
paid plan). About 30 MB added to the app.

Both services ask for a paid account before the audio may be shipped in a product. Check their terms
(keeping the audio, a children's app) before the first publication.

## The Lebanese boy (a cloned voice)

1. A signed note: the boy's parents (or he, if adult) agree that his voice is used to make a synthetic
   voice for the app, which is sold. Check ElevenLabs' rules on cloning a child's voice first.
2. Record him 2 to 3 minutes: quiet room, the phone's recorder (not WhatsApp), calm full sentences in
   Lebanese Arabic.
3. With a paid ElevenLabs plan: Voices → Add a new voice → Instant Voice Clone, upload, save, copy the
   voice's id (an id is not a secret).
4. In `voices/plan.json`, under `"lb"`, add
   `"boy": { "service": "elevenlabs", "voice": "<the id>", "name": "<a name>" }`
   then `npm run build:voices -- --sample 15 --only lb --voices boy` and have it listened to.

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
