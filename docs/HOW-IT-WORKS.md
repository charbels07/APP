# How it works — one simple sentence per feature

This file grows as each feature is built. Each line says **what** was made, **how**, in
**which language**, and **which infrastructure** (where it runs).

## The big picture

- **The app** is written in **TypeScript** (JavaScript with types, so mistakes are caught before
  running) using **React Native + Expo**: one code base gives the iPad/iPhone app, the Android app
  and the web demo.
- **The screens** are React components: small functions that describe what to draw from the
  current data; when the data changes, React redraws only what changed.
- **The child's board works without internet**: everything the child needs is saved on the
  tablet itself (AsyncStorage, a small database inside the app).
- **The server** (accounts, team, sharing) is **Supabase**: a ready-made online service that gives
  a **PostgreSQL** database (tables, written in **SQL**), logins, and file storage. We don't run
  our own machine: Supabase hosts it in Europe.
- **Two servers, one contract**: `src/backend/Backend.ts` lists everything the app can ask a
  server. A **demo server** (`local.ts`) fakes it on the device, the **real server**
  (`supabase.ts`) talks to Supabase. `src/backend/index.ts` picks one: the real one if the `.env`
  file gives its address, otherwise the demo. Screens never know the difference.

## Phase 1 — Foundations (data, permissions, server)

| Feature | How it was built |
|---|---|
| Data shapes | `src/backend/types.ts` (TypeScript) describes an account, a child profile, a team member, an invitation, a proposal… like a form template every part of the app must follow. |
| Who can do what | `src/lib/permissions.ts` (TypeScript) gives each role a preset (parent = everything, therapist = can prepare changes, teacher = use only) and sorts any change into "allowed now", "needs the parent's approval" or "not allowed". |
| Core words are protected | The same file marks any change to the core board (the fixed word positions = the child's motor plan) as "always needs approval" unless you are the parent. |
| Proposals, undo, conflicts | `src/lib/profileDiff.ts` (TypeScript) compares two versions of a profile and writes the differences as a list of small changes `{where, before, after}`. That list is a proposal, can be undone (swap before/after), and tells us if two people changed the same thing. |
| Demo server | `src/backend/local.ts` (TypeScript) stores fake accounts, profiles and invitations in the device's storage, one change at a time (a queue), and shows codes on screen instead of sending emails. |
| Real database | `supabase/migrations/…_init.sql` (**SQL**) creates 13 tables in PostgreSQL. |
| Security in the database | **Row-level security** (SQL rules on each table): the database itself checks, for every row, "is this person on this child's team?", so even a modified app cannot read another family's data. |
| Safe actions | Sensitive actions (save a profile, accept an invitation, approve a request…) are **SQL functions** run inside the database: they check the permission, the version number (to avoid overwriting someone's newer work) and the core-word rule in one step. |
| Files | `…_storage.sql` (SQL) creates two private folders in Supabase Storage: diplomas (only their owner) and a child's photos (only the child's team). |
| Logins | Supabase Auth handles passwords (stored scrambled, never readable), one-time codes by e-mail or SMS, Google and Apple; the app talks to it through `supabase-js`, the official TypeScript library. |
| Real server client | `src/backend/supabase.ts` (TypeScript) translates between the app and the database (names, dates, error codes) and calls the safe SQL functions. |
| Security test | `npm run test:db` (a **bash** script) starts a throw-away PostgreSQL on this computer, creates the tables, and plays a story (parent, therapist, teacher, stranger, tablet) checking 34 times that everyone sees and changes only what they should. |
| App tests | `npm test` runs **Jest** (TypeScript tests) on the logic: permissions, changes, the demo server with several people. |
| Secrets | The server address and its public key go in a `.env` file that is never sent to GitHub; the all-powerful "service_role" key is never put in the app. |
| Tablets can't do more than they should | A tablet linked with a code logs in without email ("anonymous"). A **trigger** (a small SQL rule the database runs by itself before saving) refuses anything new coming from such an account: no new profile, invitation, proposal or resource. |
| Live test | `npm run test:live` (TypeScript, **Jest**) uses the app's real connection code against the real Supabase project: a parent, a therapist, a teacher, a stranger and a tablet play the whole story on the internet, then their test accounts delete themselves. It found one real bug (creating a profile was refused), now fixed by a 4th SQL file. |
| Database changes | Each change to the database is a new numbered SQL file in `supabase/migrations/` ("migration"). Files already run on the project are never edited, so every copy of the database can be rebuilt in the same order. |

## Phase 2 — Before the board: welcome, preview, who are you, sign-in

| Feature | How it was built |
|---|---|
| The journey | `src/state/Session.tsx` (TypeScript + **React context**, a shared box every screen can read) remembers who is signed in and which step they are on: welcome → preview → parent/pro → sign-in → board. `src/ui/Stages.tsx` shows the screen of the current step. |
| Remembered on the tablet | The interface language, the last account and the open child are kept in **AsyncStorage** (a small storage space inside the app), so a tablet without Wi-Fi still opens the child's board. |
| Welcome page | `src/ui/start/Welcome.tsx` (React Native): logo drawn in **SVG** (shapes described with code), one sentence, three points, *Continue*. |
| Board preview | The real board is shown with a sample profile and an "on change" that does nothing: everything can be tried, nothing is saved. |
| Parent or professional | `RoleChoice.tsx`: two big cards; the choice is saved with the account and decides the journey. |
| Sign-in | `AuthScreen.tsx`: Apple and Google buttons (drawn following each company's rules), e-mail or phone + password. Supabase Auth checks the password and e-mails the code (sent through the app's own Gmail account, with our template in `supabase/email-templates/`); the demo server shows the code on screen instead. Forgotten password = code + new password. |
| Tablet linked with a code | `PairScreen.tsx`: the 6-digit code from the parent's device links the tablet with a nameless account limited to that child (the database rule from Phase 1). |
| Offline is not "signed out" | When the internet is down, the real-server code answers "offline" instead of "nobody is signed in", so the board stays. |
| Languages of the menus | Each person chooses their own navigation language (FR / EN / عربي at the top). It is kept with their account, not in the child's profile, so a therapist in French and a parent in Arabic can share the same child. Arabic menus read right to left. |
| Errors in plain words | Server error codes (wrong password, expired code, no internet…) are turned into one sentence in the person's language (`src/i18n/account.ts`). |

## Phase 3 — The child's profile and the set-up journey

| Feature | How it was built |
|---|---|
| Questionnaire | `src/ui/onboarding/Onboarding.tsx` (React Native): 12 steps with a progress bar. Answers are saved on the tablet after each step, so closing the app does not lose them. |
| First board adapted to the child | `src/lib/onboarding.ts` (TypeScript, tested with Jest) turns the answers into settings. "Communication today" chooses how many words are shown first (about 25, 60 or 81): hidden words keep their place, so nothing ever moves when more are shown. |
| Languages and voice | Several communication languages (the first is the main one); female / male, adult / child voice with a *Listen* button (the device's text-to-speech). |
| Favourite activities | Chosen from pictures, or typed: a typed activity gets a pictogram from the offline library when one matches. They go in the « mes mots » folder, in free slots only. |
| Presentation | Standard, larger text, or high contrast (dark cards, bright borders), drawn by the card component (`Grid.tsx`). |
| Sounds and animation | Standard, or reduced (no wiggle, silent timer; the voice stays). |
| Starting vocabulary | Our core vocabulary, the board already on this tablet (from before accounts), a sibling's board, or a profile file. |
| Access method | Select when the finger lifts, as soon as it touches, or by holding it (0.5–2 s) — handled by the touch events of each card. |
| Try the board | The full app with the chosen settings; *Finish* creates the child's profile on the server. |
| Tailored guide | `src/data/guideTailored.ts` writes a "Your board" chapter from the child's real settings and opens it on the new board. |
| Sync | `src/state/profileSync.ts`: the board works from the copy on the tablet; changes are sent a moment later; if someone else saved in between, both changes are merged (tested with Jest). An open board looks for someone else's changes every 30 s by reading only the profile's version number (`profileVersion`); the whole profile is downloaded only when the server has a newer one. |

## Phase 4 — Settings in three pages: Board, Team, Account

| Feature | How it was built |
|---|---|
| Three pages | `src/ui/settings/SettingsScreen.tsx` (React Native): tabs *Tableau / Équipe / Compte*; the Team tab shows how many things wait for the parent. In the preview only *Tableau* exists. |
| The child's team | `TeamTab.tsx` asks the server (through the `Backend` contract) for members, invitations, proposals and history, and shows who can do what. |
| Inviting | Name, optional e-mail, role, level (1 Use / 2 Contribute / 3 Edit) and each permission are chosen **before** the invitation exists. The server makes an 8-character code; the parent shares it (phone's share sheet or copy). Only the person who accepts with their own account gets access. |
| Joining | `InvitationsScreen.tsx`: invitations sent to your e-mail appear after sign-up; or type the code. |
| Professionals asking to join | The family code for professionals: a request appears in the Team tab, the parent sets the rights, then accepts or declines. |
| Changing or removing someone | Role, level, permissions, an end date (1 week, 1 month, 3 months); *Remove access* cuts server access at once (the database rule from Phase 1). |
| Proposals | Before / after list with pictures, written in the reader's language (`src/lib/describeOps.ts`). A change touching core words needs an extra confirmation. Approve applies it; *Ask for a change* and *Decline* send a note back. |
| History with undo | Every change that reaches the server is recorded by the sync engine (who, when, what — never what the child said). *Undo* applies the opposite change; if part of it was changed again since, only the rest is undone. |
| Account | Name, sign-in method, password change, sign out; children (open, add another child); devices and sync (this device's state, last sync, last online backup, other devices, remove a lost device, link a new tablet with a 6-digit code); privacy statements and export; delete the child's profile or the account after typing a confirmation word; menu language and notification types; guide and version. |
| Subscription | Shown as "later": billing is deferred, and the child's communication will never be blocked by it. |
| A removed device | When a parent removes a tablet, the next time it opens it is signed out. |

## Phase 5 — The professional side

| Feature | How it was built |
|---|---|
| Verification in 4 steps | `src/ui/pro/Verification.tsx` (React Native): practice → licence or diploma → identity document → status, with a progress bar. Files are picked with `expo-document-picker` and stored in the private Supabase Storage folder `verification-docs` (only their owner and the review team can read them). The status is set by the review team (back-office, later); the demo has buttons to simulate it. |
| Workspace | `src/ui/pro/Workspace.tsx`: a side menu (or a top bar on phones) with Dashboard, My AAC users, Create materials, My library, Collaborations, Learning center, Account & licence. |
| Interactive tour | First visit: "Welcome to your Professional Workspace!" with *Launch the guide* or *Maybe later*. The tour moves through each section with *Skip* / *Next*; it is remembered in the account preferences and can be replayed with *Help*. One-time tips appear in three sections. |
| Connecting to a child | The professional types the family's code, picks a role and the rights they ask for, and sends a request; or accepts an invitation. No child is visible before the family agrees (enforced by the database). |
| Working on a child's board | `SandboxBoard.tsx`: the professional opens the child's real board, but every change stays in a **draft**. *Send for approval* compares the draft with the child's profile (`profileDiff.ts`) and sorts each change with the family's rules (`permissions.ts`): applied directly (editing rights), sent as a proposal, or not allowed. Core-word positions always go through the family. |
| Revisions | When the family asks for a change, *Resume* reopens the draft with the proposal; sending again updates the same proposal. |
| Materials | `src/lib/resources.ts` (TypeScript, tested): a material is a small piece of a profile. A TLA or schedule is made in a "sandbox" profile with the normal editors, then taken back out. First–Then, timers and picture cards (from words or photos, printable) have small forms. |
| Library | My templates (no child's data), Shared with me, and each child's materials; duplicate, personalise for a child (a copy, the template stays unchanged), share with a colleague or a child's team (view / edit), propose to a child's profile (the family decides), export, delete. |
| Guide (first called "Learning center") | Opens a demonstration board (nothing saved) directly on a tutorial: search ("Show me where"), the guide, modelling, a new TLA, access settings, languages. |
| Account & licence | Verified status ("free access"), connected users, credentials, account details, preferences; billing stays for later. |
| Tested | A browser walkthrough plays the whole story: a parent creates a child, a therapist signs up, verifies, connects with the family code, the parent accepts, the therapist drafts a new TLA and sends it, the parent reviews and approves, and the TLA appears on the child's board. |

## Round 7 — Lock mode, timer, week and month plans

| Feature | How it was built |
|---|---|
| Child lock | *Replaced in round 40 by "Lock the screen".* Settings → Board → Child lock, remembered per device: Android back button ignored, other apps no longer opened from a picture, screen kept on; in a browser, full screen. No app can block the iPad's Home gesture by itself: Apple reserves that for **Guided Access** (Android: **screen pinning**). |
| Timer that hides nothing | The timer is now a strip above the board (`TimerCard.tsx`, placed in the page layout instead of floating on top): the board measures the space left and its cards get a little smaller. |
| Picture of what the child waits for | The timer remembers a word (`timer.concept` in `AppState.tsx`), shown next to it; touching it says the word, and « C’est fini ! piscine » is said at the end. A schedule step's timer uses that step's picture. |
| Week and month plans | `src/ui/screens/PlansViews.tsx` (React Native): seven columns Monday–Sunday, and a month calendar (`src/data/calendar.ts` builds the weeks; Lebanese month names in Arabic). They are optional (`settings.plans`), chosen at set-up or in Settings. They are stored in the child's profile and added to the change sets (`profileDiff.ts`: one change per weekday or per event), so they sync, merge, can be proposed by a professional, and appear in the history with undo — tested with Jest. |

*(This round also completed the ARASAAC library and added its logo. ARASAAC did not authorise
commercial use, so both were removed in Round 9 below.)*

## Round 8 — Communication data (Suivi), quick gestures, Photo → activity board

| Feature | How it was built |
|---|---|
| Consent first | A setting `dataCollection` in the child's profile: off (default) / use / use + words / use + words + sentences. Asked during set-up with nothing pre-chosen (no answer = off), changed in Settings → Suivi by the parent only (the permission check in `src/lib/permissions.ts` refuses it from anyone else). Anonymous statistics are a second, separate yes/no (`shareStats`, off by default). |
| Recording | `src/state/usageTracker.ts` (TypeScript) receives small events from the board (word touched, sentence spoken, page opened, search, keyboard) and keeps one summary per day and per device: sessions (a new one after 5 minutes without a touch), active time, hours, pages, places, offline time, errors. Words are kept only at the "words" level, sentences only at the "sentences" level. Nothing is recorded while an adult edits the board or a demonstration plays. |
| Storage | Days stay on the tablet (120 days, for offline viewing) and are sent once a minute to a new table `usage_days` (**SQL**, `…_usage_data.sql`). A database function `save_usage_day` removes anything the consent does not allow before saving, and refuses everything when the follow-up is off — so even a modified app cannot store more. |
| Who sees it | Row-level security: the parent, a team manager, and members the parent gave "See the progress data" (`viewData`). Everyone else, including other professionals of the team, sees nothing (checked by `npm run test:db`). |
| The four domains | `src/lib/analytics.ts` (TypeScript, 13 Jest tests) turns the days into: **use** (days, sessions per day/week, session length, active time, morning/midday/afternoon/evening/night, pages, activity boards opened/created, devices, breaks, offline time, errors), **vocabulary** (each word's count, different words, new words, words used on several days, core vs specific, word categories, words added for the child, searches), **language** (lengths 1/2/3+, mean length, combinations, meaning relations such as agent-action or action-object, structures, pronouns, verbs, negation, questions, connectors, telling), **functions** (the 19 functions of the specification, guessed from the sentence's words by simple rules, plus the adults' observations, which always win). |
| Observations | A table `observations` (SQL): when, what the child said or did, function, context, partner, autonomy, result, note, author. Written by parents and allowed professionals (never from the child's tablet). Select several to export them as a spreadsheet file (**CSV**) or give them a common context. A recorded sentence can be annotated in one tap. |
| The Suivi page | `src/ui/data/DataDashboard.tsx` (React Native): period 7 days / 30 days / 3 months, tabs Use / Vocabulary / Language / Functions / Observations. Charts are drawn with plain views (`src/ui/data/Charts.tsx`): number tiles, a column per day (tap to read a day, or switch to a table), bars with the value at the tip, a split bar for core / specific; one blue for single series, blue + orange for two, checked for colour-blind safety. *Export (CSV)* writes the whole period. Parents: Settings → Suivi; professionals: their workspace → the child → *See the progress data*. |
| Us (the company) | A database **view** `research_usage` gives anonymous daily numbers (scrambled child id, age, sessions, active minutes, touches, sentence lengths, places, hours — no name, no words, no sentences) only for families who said yes to anonymous statistics. The app cannot read it; we open it in the Supabase dashboard (Table Editor or SQL Editor) until the back-office exists. |
| Erasing | Turning the follow-up off erases what the tablet kept; *Erase the recorded data* deletes every day on the server (a database rule allows it only to the family or a manager). |
| Double tap (caregiver mode) | `src/ui/Grid.tsx` waits 0.32 s after a tap: a second tap opens the card's menu (`src/ui/panels/EditMenus.tsx`): edit, replace the picture, record the pronunciation, add to favourites (the « mes mots » folder), duplicate, select several, delete. On an activity board tab: edit the title, duplicate, share, print. |
| Long press and slide (caregiver mode) | `src/ui/Grid.tsx` (React Native): a long press "arms" the card, then a **PanResponder** (React Native's tool to follow a finger) moves it with the finger; on release `moveCell` puts it in the slot under it (two cards swap) and an *Undo* button shows for 7 seconds. Near the left or right edge a wide board scrolls by itself. In a browser, a small listener stops the page from scrolling during the drag and hides the browser's long-press menu. Released without sliding, the long press still opens the card. |
| Sharing an activity board | Send it to someone with an account (it becomes a shared item in their library) or save it as a small file (**JSON**) to send by message; *New activity board → Import a file* (or *Shared with me*) adds it to another child without replacing anything. |
| Multi-selection | A selection bar: copy / paste into empty slots, size 60/80/100 %, send to an activity board, print as picture cards, delete. Cards taken from the main board are copied, never moved (the motor plan stays). A full activity board or folder grows by one row (up to 8). Logic in `src/lib/cellActions.ts`, 6 Jest tests. |
| Folder peek (use mode) | A long press on a folder shows its 6 most requested words (from this tablet's recorded days, if the family allows words), or its first words; touching one says it without opening the folder. A slow touch on a word now says it instead of doing nothing. |
| Photo → activity board | *New activity board → Create from a photo*: the photo is made smaller and kept in memory only; Claude (Anthropic's AI) lists what it sees that is useful (e.g. a menu's dishes) plus words to act, comment, ask, refuse and say preferences. The proposal goes through the same screen as the topic suggestions: remove or add words, then *Create*. |
| AI on phones and tablets | `supabase/functions/caa-ai` (TypeScript for **Deno**, a Supabase **Edge Function** — a small program that runs on Supabase's servers): it checks the person is signed in, counts their calls (40 a day, table `ai_calls`), sends only the topic, photo or drawing to Claude (model `claude-opus-5-5`, answers forced into the expected **JSON** shape), and returns the words. The Anthropic key is a Supabase secret, never inside the app. The prompts are shared with the browser demo (`supabase/functions/_shared/aiPrompts.ts`). |

## Round 9 — A pictogram library that can be sold (no more ARASAAC)

ARASAAC did not allow commercial use, so every ARASAAC pictogram was removed and replaced by ten
open libraries whose licence allows a paid app. Full report: `docs/PICTOGRAM-LICENSES.md`.

| Feature | How it was built |
|---|---|
| Licence check first | Before downloading anything, each library's licence was read at its official source (its own website or GitHub repository). Result: 10 libraries accepted, ARASAAC, Tawasol (its website contradicts itself), Sclera and others refused. Written in **Markdown** in `docs/PICTOGRAM-LICENSES.md`. |
| The list of libraries | `pictograms/libraries.json` (**JSON**, a simple text list): name, author, website, exact version, licence, copyright line and attribution sentence of each library. Everything else is generated from this file. |
| Downloading the originals | `scripts/fetch-pictogram-sources.sh` (**Bash**, a command-line script): downloads each library from its official source at a fixed version (npm packages and Git commits), into a folder next to the project. Originals are never changed. |
| Building the library | `scripts/build-pictograms.ts` (**TypeScript**, run with Node.js on the computer, not in the app): reads the 10 libraries, turns each SVG drawing into a small 160-pixel **WebP** image with the **sharp** tool, and packs them in 161 text files. 24,128 pictograms, 61 MB (ARASAAC was 81 MB). Company logos and skin-tone duplicates are left out. |
| One database | The same script writes `pictograms/database/pictograms.csv` (a spreadsheet file): one line per pictogram with its id, library, original file name, original label, concept, English / French / Arabic words, licence, author, links, attribution and whether it was modified (never). |
| Same idea, several drawings | Each pictogram gets a **concept** (its English name, normalised). 3,525 concepts have several drawings, so a search shows the Mulberry symbol, the emoji and the line icons side by side. |
| Three languages | Emoji words come from **Unicode CLDR** (Unicode's official word lists in French, English and Arabic). The app's own vocabulary and two word lists written for the project (`pictograms/translations/*.tsv`, tab-separated text) add French and Arabic to the other libraries. A word added automatically is marked "to review" (`*` in the app); an English word with several meanings is marked ambiguous instead of being translated blindly. |
| Pictures of the built-in words | `scripts/build-default-symbols.ts` (TypeScript) chooses one picture for each of the app's 254 words: the Mulberry symbol with the same name, else a choice made by hand (`pictograms/default-overrides.json`), else the OpenMoji emoji. Stored as 256-pixel images in `assets/symbols/`, bundled in the app so the board works offline. |
| In the app | A pictogram is now identified by a stable name such as `mulberry/apple` (`SymbolRef` in `src/model/types.ts`) instead of an ARASAAC number. `src/ui/SymbolView.tsx` (React Native) draws it; `src/lib/pictoSearch.ts` (TypeScript, tested) searches the three languages at once. |
| Choosing a picture | `src/ui/PictoPicker.tsx` (React Native): search box, one chip per library to filter (All, Mulberry, OpenMoji…), and under each result the word found and the library it comes from. The source and licence are saved with the word. Everything works offline. |
| Credits & licences page | `src/ui/PictoCredits.tsx` (React Native), opened from **Settings → About**, the welcome page, the guide and the professional workspace. It lists only the libraries really in the app, with author, website, licence and link, copyright line, attribution, "not modified", and the full licence text where the licence asks for it. The list is generated by the build script (`src/data/pictoLibraries.ts`), so it updates by itself when a library is added or removed. Available in French, English and Arabic. |
| Printed boards | `src/lib/printHtml.ts` adds a short credit line at the bottom of every printed page. |
| Pictures from the internet | The online search then only showed collections whose licence was verified (Mulberry, OpenMoji). It was removed in Round 21: a picture now comes from the app's library or from your own pictures. |
| Old boards | When an older profile is opened, `migrate` in `src/lib/storage.ts` sends words that pointed to an ARASAAC pictogram back to the app's own picture; photos and personal pictures are kept. |
| Tested | 14 new Jest tests: only verified libraries and licences, no logo, the same symbol found with « manger », "eat" and « يأكل », the library filter, the "to review" marks, the credits list matching what is really in the app, licence texts present, old profiles converted. A browser walkthrough checked the board, the picker and the credits page (no request leaves the device). |

Infrastructure: nothing new on the server. The whole library is inside the app (offline); Supabase
is not involved. `sharp` is only a development tool (it is not shipped in the app).

## Round 10 — Small fixes after testing on a phone

| Feature | How it was built |
|---|---|
| Language button removed from the bar | The globe button was taken out of `src/ui/UniversalBar.tsx`. Languages are chosen in Settings (caregiver mode): *Communication language* and *Navigation language*. Consequence: the child can no longer change language alone. |
| Keyboard → pictograms | `src/lib/typedWords.ts` (TypeScript, 8 Jest tests): each typed word becomes a card with a picture — the word of the child's boards when it exists (« veux » → vouloir, « brosse à dents » on one card, « l'école » → école), else a pictogram of the offline library, else no picture (little words such as « une »). The card keeps exactly what was typed and is said as written. The keyboard panel shows the cards before they are added. Words kept away from children (alcohol…) never get a picture. |
| Guide brought up to date | `src/data/guide.ts` (TypeScript text in French, English and Arabic): two new chapters (*Where the pictograms come from*, *Professionals: proposing changes*) and updated ones (settings pages, languages in Settings, keyboard pictures, new-board options, week and month plans, picture sources, printing). A Jest test checks that the guide quotes the real names of the buttons, so it cannot drift silently. |
| New board always visible | The *New board* button of the boards page (`src/ui/screens/TlaScreen.tsx`) is now shown all the time. Outside caregiver mode it first asks for the caregiver code, then opens the creation panel (the code panel takes a `then` step, `src/state/AppState.tsx`). Before, it only appeared once caregiver mode was on. |
| Schedule on a phone | `src/ui/screens/ScheduleScreen.tsx`: the *Now* and *Next* cards measure the room they have (React Native `onLayout`) and size the picture and the word to fit, so nothing overlaps; on a short screen the day plan scrolls instead of squeezing. |
| Progress page in the preview | Settings shows Board, Team, Progress and Account even before an account exists; the last three explain what they will hold and offer *Create my account*. |
| Phone width | On a narrow screen the *New board* button keeps only its « + » so the board tabs stay visible, and the caregiver banner no longer cuts its *Done* button. |

## Round 11 — Arabic dialects (for the Middle East), or no Arabic

Arabic is not the same in Beirut, Cairo or Riyadh, so the family now chooses which Arabic the
app uses — or none.

| Feature | How it was built |
|---|---|
| The question at set-up | A new step in `src/ui/onboarding/Onboarding.tsx` (React Native), right after the child's name: Lebanese, Syrian, Jordanian / Palestinian, Egyptian, Saudi, Gulf, Iraqi, Modern Standard Arabic, or **None**. Nothing is chosen in advance and the family cannot continue without answering. The answer is saved in the child's profile as `settings.arabic` (`src/model/types.ts`). |
| The words of each dialect | `src/data/dialectWords.ts` (TypeScript, data only): for each dialect, only the words that differ from the Lebanese list — Syrian 17, Jordanian / Palestinian 43, Egyptian 117, Saudi 112, Gulf 113, Iraqi 123, Standard Arabic 182 (of 254 words). A word can have a masculine and a feminine form (« عايز / عايزة »). **First version: each list must be checked by a native speaker of that country.** |
| How the board changes | `conceptsFor(dialect)` in `src/data/dialects.ts` gives the vocabulary with its Arabic words in the chosen dialect, and `getConcept` in `src/lib/lexicon.ts` uses it — so the board, the sentence, the search, the keyboard and the printed pages all follow, with no other change. Words never move: only what is written and said changes. Words the family typed themselves stay as they are. |
| "None" | `availableLangs` (`src/lib/lexicon.ts`) removes Arabic from the child's languages: it disappears from the language choices, from the label fields of a word, from the recorded voice, the voice settings, the Help message and the word search. Menus in Arabic (the navigation language) remain a separate choice. |
| Changing it later | Settings → Board → Communication → *Arabic used in the app* (`src/ui/panels/CaregiverPanels.tsx`). The change appears in the team's history like any other setting. |
| The voice | Tablets rarely have a voice per dialect. `src/lib/voices.ts` picks the device voice of the same country when there is one (for example an Egyptian voice), otherwise the standard Arabic voice. For a real dialect accent, the recorded voice (word editor) stays the best. Speech recognition asks for the same country on Android and in browsers. |
| Calendar | `src/data/calendar.ts`: كانون الثاني، شباط… for the Levant and Iraq, يناير، فبراير… for Egypt, Saudi Arabia, the Gulf and Standard Arabic. |
| AI suggestions | The prompts (`supabase/functions/_shared/aiPrompts.ts`) ask for the chosen Arabic, or for no Arabic. The app only sends a short code (`eg`, `sa`…), never free text. The server function must be deployed again for this (`supabase functions deploy caa-ai`). |
| Finding pictures | The pictogram library's search index now contains every dialect's word for the app's vocabulary (`npm run build:picto`), so « أبغى », « عايز », « أريد » and « بدّي » all find the "want" pictogram. |
| Tested | 12 Jest tests (`src/__tests__/dialects.test.ts`): the words per dialect and gender, "none", the set-up answer, old profiles (they stay Lebanese), months, AI prompts, voices, search. A browser walkthrough: Saudi → « أبغى », then Egyptian → « عايز », then None → no Arabic left. |

Infrastructure: nothing new in the database (the choice is one more setting inside the profile).

## Round 12 — Dialect voices (so the app does not speak every dialect with one standard accent)

Tablets ship one Arabic voice (Standard Arabic). Recording each dialect ourselves is not possible,
so the clips are generated once by a speech service and shipped inside the app.

| Feature | How it was built |
|---|---|
| Which service | Microsoft **Azure AI Speech**: the only one found with a synthetic voice per Arab country (Lebanon, Syria, Jordan, Egypt, Saudi Arabia, Iraq, Kuwait…). Amazon has Gulf and Standard Arabic only; Google has Standard Arabic only. |
| Generating the clips | `scripts/build-voice-packs.ts` (**TypeScript**, run on a computer with `npm run build:voices`): asks the service which voices exist, picks a woman's and a man's voice for each dialect, and has every Arabic word of the built-in vocabulary said once (about 270 words per dialect, 21,500 characters in total). Only the app's own word list is sent — nothing about any child. `--dry` shows the numbers without sending anything, `--sample 20` makes a few MP3 files to listen to first. |
| Where the clips live | `assets/voice/<dialect>.<f|m>.pack` (the **MP3** clips one after the other, stored as text like the pictogram packs) and `src/data/voicePackIndex.ts` (which word is where, and the voice's name). Inside the app: no internet needed to speak. |
| Playing them | `src/lib/dialectVoice.ts` (TypeScript, 6 Jest tests) decides, for each Arabic word, whether the dialect pack has it; `src/lib/speech.ts` then plays the clip (`expo-audio`) instead of asking the tablet's voice. Woman / man follows Settings → Voice; the child voice plays the clip slightly faster and higher. |
| What is not covered | Words the family adds, typed text and anything not in the pack keep the tablet's standard voice — in one sentence the two voices can follow each other. A word the family recorded themselves always comes first. |
| Turning it off | No switch (owner's decision, 18 December 2026): the family chooses the language and Woman / Man / Girl / Boy, never between the device's voice and the generated one. |
| Telling people | Settings → About says the dialect voices are synthetic and which service made them. |

December 2026: the same mechanism now covers French, English and every Arabic dialect, with four voices each (woman, man, girl, boy) and two services (Azure and ElevenLabs). Packs are named `<language>.<voice>` (`fr.girl`, `lb.woman`), the voice of each is one line of `voices/plan.json`, and the French sentence strip has its verb forms in the packs (« veux », « n'aime », « j'aime » as one clip). Nothing is generated yet; the steps are in `docs/runbooks/VOICE-PACKS.md`. 20 December 2026: Arabic has a woman's and a man's voice in every dialect, and a girl's and a boy's in Lebanese only; its voice is chosen beside the dialect (`settings.arabicVoice`, Settings → Languages).
| State today | **Decided not to use them (November 2026).** 320 sample clips were generated and a native speaker listened: the dialect voices were judged bad. No pack is shipped, so the app speaks Arabic with the device's standard Arabic voice whatever the dialect (the dialect still changes the *words*). The generator and the playing code stay in the project, switched off by the empty index, in case better voices appear. |

To generate the packs (once, then again only when words change):

1. Create an Azure account and an **AI Speech** resource on the **paid** tier ("Standard S0"). The free
   tier does not give the right to ship the audio in a product. The cost is tiny: about 21,500
   characters, billed per million.
2. In your own terminal (never in a file, never in a chat): `export AZURE_SPEECH_KEY=…` and
   `export AZURE_SPEECH_REGION=…` (for example `westeurope`).
3. `npm run build:voices -- --sample 20`, and have a native speaker of each dialect listen to the
   files in `voice-samples/`. Drop a dialect whose voice reads the words badly (`--only eg,sa`).
4. `npm run build:voices`, then commit the new files in `assets/voice/` and `src/data/`.

Before selling: ask Microsoft in writing that audio generated with a paid Speech resource may be
shipped inside a paid app and used offline (their public answers say commercial use needs the paid
tier, but none covers bundled audio precisely).

## Round 13 — The back office (our own side of the app)

The back office is where **we** (the app's team) accept the therapists and read the figures that help
improve the app. It is not a second program: it is a hidden page inside the same app, opened only for
the accounts the database lists as "team".

| Feature | How it was built |
|---|---|
| Who gets in | A table `admins` in the database (**SQL**, `supabase/migrations/20261113000000_backoffice.sql`). It is filled by hand in Supabase's SQL editor, never from the app. A function `is_admin()` answers "is the signed-in person in that table?", and every back-office function starts by asking it. Hiding the page is not the lock: the database itself refuses everybody else. |
| Where it is | `src/ui/admin/BackOffice.tsx` (**TypeScript + React Native**, the same code on tablet, phone and web). After sign-in, `src/state/Session.tsx` asks the server `is_admin()`; if yes the person lands on the back office, with a button *Open the app* to use the app normally, and a button *Open the back office* in their account page to come back. |
| The team looks at the app | *Open the app* never asks the set-up questions: the first time, a ready-made test profile ("Test") is created for that team account and the board opens at once. It is a normal profile: it can be renamed or deleted in Settings → Account, and it is counted as one child in the figures. |
| Certificates | The list shows every request sent, the ones waiting first. Opening one shows who it is and the files sent. **Accept** sets the request to "verified": from that second the therapist can join a child's team. **Ask for more information** and **Refuse** need a message that the therapist reads. All of this is one database function, `admin_decide_verification`. |
| "She can start working" is a real lock | Two database **triggers** (small rules the database runs by itself before saving) refuse a professional account that is not accepted when it tries to join a team or to ask a family for a connection (error `pro_not_verified`, shown as a sentence). If an acceptance is withdrawn later, the access is suspended, not erased: accepting again gives it back. |
| Looking at a certificate | The files stay in the private storage folder `verification-docs`. A storage rule lets the team read them; the app asks for an address that stops working after 5 minutes. Just before, `admin_open_document` writes who opened which file in the history. |
| The identity document is deleted | The therapist is told at sign-up that her identity document is deleted once the check is done. So when a request is accepted or refused, the back office deletes that file and removes it from the request. |
| The therapist is told | A notification is written in the language she chose for the menus (French, English or Arabic): accepted, something missing, or refused, with our message. |
| Figures: Overview | One database function, `admin_overview`, returns every number at once as **JSON** (a text format for data). Counts only: accounts and new accounts per week, where families stop (account → child profile → linked device → use this week), devices by system and by **version of the app** (devices now tell their version, so we know when an old version can be dropped), therapists by state / profession / country and how long we take to decide, teamwork (invitations, proposals, materials), and AI calls per day (cost). |
| Figures: Use of the app | Only the families who turned on *share anonymous statistics*. Minutes and touches per day, sentence length, where the child touches (main board, folders, activity boards…), hours of the day, by age group, and how these families set the app up (Arabic dialect, languages, options). **Never a name, a word or a sentence.** |
| Nobody can be recognised | The use figures appear only from **5 children** up, and an age group only with 5 children or more. Below that the page just says how many families share. The consent sentence in the app now also mentions "the settings chosen, such as the language". |
| Messages | New: *Account → Write to the team* (idea / problem / other) for families and professionals. Stored in a table `feedback`, read only in the back office, where a message can be marked as dealt with. Limited to 10 messages a day per account. |
| History | A table `admin_log`: every decision and every certificate opened, with who and when. The app has no way to erase it. |
| Charts | The same small chart pieces as the Suivi pages (`src/ui/data/Charts.tsx`): no chart library. |
| Demo | The demo has no real users, so *Back office (demonstration)* on the first screen opens it with **invented** therapists and example figures, and says so in a banner. A request really sent on that device by a professional account appears there too, so the whole path can be tried: send a certificate → accept it → the therapist can work. |
| Tests | 63 database checks (`npm run test:db`): nobody outside the team reads or decides anything, the lock on professionals, the identity document, figures hidden under 5 children, a family that did not agree is never counted. 3 new Jest tests on the demo server and one browser walkthrough of the whole path. |

To use it on the real server: run the new migration, then add yourself to the team
(`supabase/README.md`, section 8).

**Guide checked again after this round.** Every button and setting name of the screens was compared
with the guide's text by a small script; what was missing was added in French, English and Arabic
(`src/data/guide.ts`, now 30 chapters): *Your account, children and devices*, *Professionals: your
workspace* (verification, connecting to a family, sharing materials, collaborations), ending or
removing someone's access in *The child's team*, and the optional anonymous statistics in *Data and
privacy*. The back office is not in the guide on purpose: it is for our team only. The guide test now
checks 23 more button names in the three languages.

**Where the real app can be opened in a browser.** The web version is the same code turned into a
folder of plain files (`npm run build:web`, output in `dist`: one **HTML** page, one **JavaScript**
file and the pictogram packs). A hosting service (Cloudflare) can rebuild and publish that folder
each time the code changes on GitHub; `wrangler.jsonc` is its settings file. The page talks straight
to Supabase, so the hosting service stores no data and holds no secret.

## Round 14 — Voices: standard Arabic, a better man's voice, your own recordings

| Feature | How it was built |
|---|---|
| Arabic voice | `src/lib/speech.ts` no longer asks for the voice of the family's country: Arabic is always read by the device's standard Arabic voice. Choosing a dialect only changes the words (`src/data/dialectWords.ts`). |
| A man's voice that sounds like a man | Devices do not say whether a voice is a man's or a woman's, so the app recognises voices by their names (`src/lib/voices.ts`, **TypeScript**). Among a man's voices it used to take the first by alphabetical order, and on Apple devices that was "Eddy" or "Albert": machine-like or joke voices. They are now put last (a list of about 30 such names), natural voices first ("Enhanced", "Premium", Microsoft "Natural"), then the right country. Result on an iPad: "Thomas" in French, "Daniel" in English. |
| When the device has no man's voice | The default voice is played lower. For French and English the pitch went from 0.8 to 0.7 (clearly lower); Arabic and a boy's voice did not change. Settings → Voice → *Voice used* says "approximate voice" in that case: installing a man's voice in the device's own settings is the real fix. |
| Your own recording of a word | Already there, for each language: the word editor has *Recorded voice* with one recording per language (stored in the profile as `audio.fr / audio.en / audio.ar`), and tapping a card twice offers *Record the pronunciation*. New: a tick shows which languages already have a recording, and a line says what the recording does. The recording replaces the device's voice whenever the word is touched or said in a sentence, except when grammar changes the word's form. |
| Limit | A recording stays on the device where it was made (like photos): it is not yet copied to the family's other devices. |
| Tests | 4 new Jest tests on the choice of voice (169 → 173). Nobody has listened to the result yet: a program cannot hear. |

## Round 15 — Accessibility check (WCAG 2.2 level AA)

The full report is in `docs/ACCESSIBILITY.md`. In short:

| What | How it was done |
|---|---|
| The scan | A program, **axe-core**, reads each screen like an assistive tool would and lists what breaks a WCAG rule. **Playwright** (a browser driven by a script, **JavaScript**) opens 43 screens at four sizes and in Arabic: `scripts/a11y/`, run with `npm run test:a11y`. |
| Main finding | The app told screen readers "this switch is on" the React Native way (`accessibilityState`). The web layer (react-native-web) ignores that and wants `aria-checked`. So in a browser no switch, tab or choice said its state. `src/ui/a11y.ts` (**TypeScript**) now gives both. |
| Keyboard | Panels are real dialogs in a browser (`useDialog` in `src/ui/common.tsx`): the focus goes in, Escape closes, the board behind is set aside with the browser's `inert` attribute, and the focus comes back afterwards. |
| Colours | Nine colour pairs were under the contrast rule. The blue, red and green are a little darker; fields and switches have a darker edge. A Jest test computes the contrast of 22 pairs and fails if one drops. |
| Languages | The page declares the language of the menus; each card of the board declares the language of its word, so a screen reader pronounces Arabic words as Arabic even with English menus. |
| Not done | Listening with a real screen reader, and any test on a tablet. A program finds roughly a third of accessibility problems; the rest needs people. |

## Round 16 — One magnifying glass instead of three buttons

Search, Keyboard and Model were three buttons of the bar. They are now one button (the magnifying glass)
that opens one panel with three tabs. Nothing was removed.

| What | How it was done |
|---|---|
| One panel, three tabs | `src/ui/panels/ToolsPanel.tsx` (**React Native**, **TypeScript**) draws the window, its title and the three tabs. The content of each tab is the same code as before: `SearchBody` and `KeyboardBody` in `CommPanels.tsx`, `ModelBody` in `ModelPanel.tsx`. Only the frame around them changed. |
| Which tab is open | The app already remembered "which panel is open" as one of three words: `search`, `keyboard`, `model`. Those words are kept. So the guide's "Try it" buttons and the therapist's shortcuts still open the right tab, without changing them. |
| The bar | `src/ui/UniversalBar.tsx` now lists three tools (Search, Guide, Caregiver) instead of five. With fewer buttons their names fit on shorter screens too. While a demonstration is being recorded, the magnifying glass opens directly on the Model tab. |
| The guide | `src/data/guide.ts`: the chapters about the screen, search, the keyboard and modelling now say "Search (the magnifying glass), then the tab", in French, English and Arabic. |

## Round 17 — Security review

The full story, the list of what you must do yourself and what is still open are in
`docs/SECURITY.md`. In short:

| What | How it was done |
|---|---|
| The review | Two separate readings (one of the database rules, one of the app's code), plus trying the real server as a stranger. Every finding was confirmed before being fixed: read in the code, or replayed on a throw-away copy of the database. |
| Database fixes | One new file, `supabase/migrations/20261114000000_security.sql` (**SQL**, PostgreSQL). It replaces the functions that trusted what the app sent (rights in an invitation, the type of an account, the code of a tablet) by versions that decide themselves, and uses "column permissions": the app may write a profile's name but not its owner, a request's text but not its status. |
| Limits | A small table, `rate_log`, notes who did what recently. A function refuses when someone repeats an action too often (5 wrong codes in 15 minutes, 30 invitations a day…). |
| Guards in the app | `src/lib/safety.ts` (**TypeScript**): one place that decides what a link may be (https or a known app), cleans identifiers, numbers and file names. Every profile that enters the app goes through it (`migrate` in `src/lib/storage.ts`). |
| Leaving a device | `src/lib/deviceData.ts`: signing out first sends what is not sent, then erases the children's copies, and remembers they were erased so an open board cannot write them back. |
| Caregiver code | `PinPanel` in `src/ui/panels/CommPanels.tsx` counts wrong tries on the device (30 s, then 1, 2 and 5 minutes) and makes the family choose its own code the first time. |
| Website | `public/_headers`: a text file that Cloudflare reads and turns into "browser protections" (a Content-Security-Policy and a few others). Expo copies the `public` folder into the built site. |
| Tests | `supabase/tests/security_scenario.sql` plays each attack and expects a refusal; `src/__tests__/security.test.ts` does the same for the app's guards. |

## Round 18 — Ten requests after testing on an iPad

| What | How it was done |
|---|---|
| Caregiver code | `PinPanel` (`src/ui/panels/CommPanels.tsx`): a new profile starts with the value 1234, which now only means "not chosen yet". The first time, the panel opens directly on "choose your code" (typed twice); 1234 and codes like 0000 are refused. |
| Select mode | `src/ui/Grid.tsx` and `SelectionBar` (`src/ui/panels/EditMenus.tsx`): a + case opens the word picker even while cards are being selected; the bin now works on the main board (it asks to confirm there); "Deselect all" was added. |
| Sequences | The step lists of the Schedule screen are called sequences. "New sequence" (`src/ui/panels/NewSequencePanel.tsx`) asks for a topic and proposes the steps with the same planner as a new board (`src/lib/tlaPlanner.ts`: situation library first, the AI helper if allowed). |
| Hold and slide | `src/ui/Reorderable.tsx` (**React Native**: `PanResponder` + `Animated`): a long press picks a step up, sliding shows where it will land, letting go moves it. Two small arrows do the same for people who cannot hold and slide. Used for the steps of a new board and of a new sequence. |
| Week and month | Called "schedule" instead of "plan" in English, and their two switches sit under "Schedule" in Settings → Universal bar (no separate "Plans" section, which could be mistaken for subscription plans). |
| Settings: Save | `useSettingsDraft` (`src/ui/panels/CaregiverPanels.tsx`): the page works on a copy of the settings. "Save" writes the copy into the profile, "Cancel changes" throws it away, and closing with changes waiting asks what to do. The bar with these buttons stays at the bottom of the window (`footer` of `Panel`). |
| Child voices | `src/lib/voices.ts`: tablets have no children's voices, and a man's voice made higher still sounds like a man. A boy's and a girl's voice now both start from a woman's voice, raised a little (the boy's less). "Voice height" in Settings lets the family tune any voice by ear. |
| AI on the website | `src/lib/aiPlanner.web.ts`: outside the online demo, the website now asks the app's own server function, like tablets do. One key (see `docs/API-KEYS.md`) then turns the AI on everywhere. |

## Round 19 — Professionals create a child's profile; one library page; notices in your language

**The idea in one sentence:** a therapist can now prepare a child's board *before* the family has
an account, then give the parents a code; the profile becomes the parents' as soon as they use it.

How the hand-over works (think of handing over the keys of a flat):

1. The therapist (certificate accepted) answers the same set-up questions as a parent. The profile
   is created with the therapist as "owner".
2. On the child's page the therapist presses **Create the parents' code**. Behind it, this is an
   ordinary invitation with the role "parent".
3. The parents create their account, choose "I have an invitation code" and type the code. The
   **database** (not the app) sees: "a parent is accepting the parent-invitation written by the
   professional who owns this profile" and swaps the roles: the parent becomes the owner, the
   therapist becomes a team member who can still edit.

What protects the child while the therapist holds the profile: nothing about the child's use is
recorded or shared (those two choices are locked off until the parents arrive), and the caregiver
code is reset at the hand-over so the parents choose their own.

| What | How it was done |
|---|---|
| Rules of the hand-over | `supabase/migrations/20261115000000_pro_profiles.sql` (**SQL**, to run once): a trigger refuses a profile created by a professional who is not verified and forces recording / sharing off; `save_profile` refuses a professional-owner who tries to turn them on; `join_profile` does the swap. `supabase/tests/pro_profiles_scenario.sql` plays the whole story and the ways to cheat (21 checks). |
| The demo server does the same | `src/backend/local.ts` mirrors those rules so the demo behaves like the real server; `src/__tests__/proProfiles.test.ts` tells the same story through the app's code. |
| The therapist's screens | `src/ui/pro/Workspace.tsx`: the button "Create a child's profile", the child's page with the card "Connect the parents" (`ParentsCard`), and deleting a profile created by mistake. The set-up journey is the parents' one (`src/ui/onboarding/Onboarding.tsx`) with two differences: it says "the child" instead of "your child" (`forProfessional` in `src/i18n/onboarding.ts`) and it skips the question about recording. |
| Saving on a profile you created | `ChildDraftBoard` (`src/ui/pro/SandboxBoard.tsx`): for other children a therapist's changes are a draft "sent for approval"; on a profile they created there is nobody to ask, so the banner simply says "Save". |
| No family code on the therapist's own device | `freeEdit` in `src/state/AppState.tsx`: the caregiver code exists to keep the *child* out of the tools on the child's tablet. In the therapist's workspace, on their own account, it is no longer asked (their changes are checked by the database anyway). |
| Notices in the language of the menus | `src/lib/notices.ts`: the server stores a notice as one finished sentence, in the language you had at that moment. The app now recognises each kind of sentence (a list of patterns in French, English and Arabic) and rewrites it in the language you read now, keeping the names. An unknown sentence is shown as it was written. |
| One library page | `src/ui/pro/Materials.tsx`: "Create materials" is no longer a separate page. "My library" has a search bar (by name), one tile per kind of material (one tap starts it) and the lists. No "Title" field and no "reusable template" choice. |
| Names instead of "Untitled" | `src/lib/resourceNames.ts`: a material is called by what it contains (the activity board's own name, the sequence's name, "First → Then", the first cards). Items saved earlier as "Untitled" are renamed the first time the library opens. |
| No stand-alone "Visual timer" | It could be saved but not used with a child (timers live in the child's board and inside the steps of a sequence), so it is no longer offered as a material. |
| No sentence about the AI | When the AI helper is not installed, the app asks the server once (`aiReady` in `src/backend/supabase.ts`) and simply hides the AI buttons; the automatic suggestions work as before, with no message. |

## Round 20 — Activity boards in the order of the main board; "Guide" instead of "Learning center"

**The idea:** a child finds a word faster when it is always in the same kind of place. On the main
board the words are grouped in columns: people, actions, little words, describing words,
questions, social words, then the folders of things. A new activity board now follows the same
order, by itself.

| What | How it was done |
|---|---|
| The order | `src/lib/boardOrder.ts` (**TypeScript**, no screen in it): it reads the child's own main board column by column (and each folder at the place of its card) and gives every word a number. Then it sorts: first by kind of word (the kinds in the order they first appear on the main board), then by that number; words that are new for the child come after the known ones of the same kind. |
| Creating a board | `src/ui/panels/NewTlaPanel.tsx`: the list of "Suggested words" is shown in that order, so what you see is what the board will be; a word you add jumps to its place. `tlaLayout` builds the board: the block of core words on the left and the four communication words first (same place on every activity board), then the topic words. |
| A board already made | Caregiver mode → tap the board's tab twice → **Arrange like the main board** (`arrangeTla`): the topic words exchange their places between themselves; the core words on the left, the empty places and the cards you made bigger stay as they are. It is a button, not automatic, on purpose: moving words under a child who already knows where they are should be your decision. |
| A word the child already has | `existingConcept` (same file as the panel): when a pictogram belongs both to a word ("dentist", the person) and to the name of a board, the word wins, so it is placed with the people like on the main board. |
| Tests | `src/__tests__/boardOrder.test.ts`: mixed words come back in the main board's order, new words go after the known ones, a family that changed its main board gets its own order, and arranging does not touch the fixed words. |
| "Guide" | The professional menu entry "Learning center" is now called "Guide" (French "Guide", Arabic "الدليل"): only the name changed (`src/i18n/pro.ts`). |

## Round 21 — The professional's settings, a quieter board, two picture libraries

| What | How it was done |
|---|---|
| Why Settings said "these pages open once the account is created" | The Settings panel asks "which child's board is this, and who am I on it?" through a small shared box of information called a *context* (**React**). A parent's board fills that box (`BoardContext`). A professional's board is a draft copy and did not fill it, so the panel believed nobody was signed in. A second box, `ProBoardContext` (`src/state/BoardContext.tsx`), is now filled by the professional's board. |
| Team, Follow-up, Account for a professional | `src/ui/pro/ProSettings.tsx`: **Team** shows who has access (and, on a profile the professional created, the card "Connect the parents"); **Follow-up** shows the child's Suivi page, where observations can be written (if the family has not allowed it, the page says so); **Account** shows the professional's own account and preferences. |
| Recording on a profile created by a professional | Unchanged: the Follow-up page opens and observations can be written, but the automatic recording of what the child does starts only when the parents choose it. It is their consent to give. |
| Settings shortcut | `UsersList` in `src/ui/pro/Workspace.tsx`: a "Settings" button beside each child opens that child's board directly on its settings (`openSettings` on `ChildDraftBoard`). The same button is on the child's page. |
| A quieter board | `ChildDraftBoard` (`src/ui/pro/SandboxBoard.tsx`): while nothing was changed, only the child's name and "Close" are shown. The coloured sentence (with Save, or Send for approval) appears with the first change. |
| Two picture libraries | `PictureSources` in `src/ui/panels/CaregiverPanels.tsx`: a word's picture comes from **App's library** (the pictograms inside the app) or **Your library** (a picture saved on the device, or a photo). Searching pictures on the internet was removed with its code (`webPictures`, `WebPictures`, pasting a picture), and the website no longer needs permission to contact those two outside sites (`public/_headers`). |

## Round 22 — Log in or sign up, and "Keep me logged in"

| What | How it was done |
|---|---|
| The first screen | `src/ui/start/Welcome.tsx`: two buttons, **Log in** and **Sign up**, then "Link this tablet with a code" and a small "Try it first, without an account". |
| What "being logged in" is | After your password is checked, the server gives the app a *session*: a long secret text that proves who you are for the next requests, so the password is not asked again. Where the app keeps that text decides how long you stay logged in. |
| Keep me logged in | A tick on the log-in and sign-up forms, ticked by default (`AuthScreen.tsx`). The choice is remembered on the device (`src/lib/keepSignedIn.ts`). **Ticked**: the session is written on the device, so the app opens directly next time. **Not ticked** (a computer that is not yours): the session only lives for the visit, in a store the browser empties when the tab is closed (`src/lib/visit.web.ts`; on a tablet, in memory until the app is closed), and if anything was left the app signs out when it is opened again (`Session.tsx`). |
| The child's tablet | A tablet linked with a code always stays connected, whatever was chosen before (`PairScreen.tsx`): a child must never meet a log-in page. |
| Tests | `src/__tests__/keepSignedIn.test.ts`; and a browser run that signs up both ways, closes the tab and comes back. |

## Round 23 — Codes by e-mail: junk reminder, a calm "send again", and invitations that reach people

| What | How it was done |
|---|---|
| Why a red error appeared on "send the code again" | The app let you ask again after 30 seconds, but the server (Supabase) refuses a second code to the same address before 60 seconds, with a sentence the app did not know, so it showed its general red error. The countdown is now 60 seconds, and that sentence has its own meaning in the app (`wait`, in `src/backend/supabase.ts`): no error, the countdown simply starts again (`AuthScreen.tsx`). |
| Junk reminder | Under "We sent a code to…", one line says to look in the junk (spam) folder. |
| "Do not record any data" | The first choice of the follow-up (`levels.off` in `src/i18n/data.ts`), in the three languages. |
| Why the therapist received no e-mail | The app has only ever sent one kind of e-mail: sign-in codes, through Supabase's own sender, which cannot be used for other messages. An invitation was stored in the app and shown as a code; the button "Send again" only repeated a notice inside the app. Sending invitation e-mails automatically needs an e-mail service of our own (see `docs/API-KEYS.md`, section 7). |
| What changed for invitations | `InvitedView` in `src/ui/settings/TeamTab.tsx`: **Send by email** opens your own mail app with the address, the subject and the whole message ready (`src/lib/inviteMail.ts` builds that link, a `mailto:` link). The text says plainly that the app does not send it by itself, and "Send again" is now called "Remind in the app". |
| A therapist can type the invitation code | Before, "Connect a user" only understood the family's permanent code, so an invitation code was refused there. `ConnectUser` in `src/ui/pro/Workspace.tsx` now tries the code as an invitation first (joined at once, with the rights the family chose), then as the family's code (a request). |

## Round 24 — Settings and the child lock, straight from the board

| What | How it was done |
|---|---|
| Two new buttons in the board's bar | `src/ui/UniversalBar.tsx`: **Settings** and **Lock** (the child lock of this device; shown on a real child's board, lit while the lock is on). |
| Both ask the caregiver code | The bar does not open them itself: it opens the code keypad with a note saying what comes next (`{ kind: 'pin', then: … }` in `src/state/AppState.tsx`). When the code is right, `PinPanel` (`src/ui/panels/CommPanels.tsx`) opens the settings or the lock **without** switching the board to caregiver mode, so the child's board stays as it was when the panel is closed. In caregiver mode the code was already typed, so they open at once. |
| The lock in two places, written once | `ChildLock` in `src/ui/panels/CaregiverPanels.tsx` is the switch and its explanations; the settings page and the new `LockPanel` both show it. |
| The first time | If the family has not chosen a caregiver code yet, the keypad asks to choose one (typed twice), as it does for caregiver mode. |

## Round 25 — Activity boards in columns, a search bar in Settings, vibrations, codes that paste

| What | How it was done |
|---|---|
| Activity boards laid out like the main board | The first version sorted the words but still filled the board line by line. `src/lib/boardOrder.ts` now fills it **column by column, one kind per column** (pronouns, verbs, little words, describing words, questions, social words, names), exactly as the main board does; the fixed words (`src/data/tlaCore.ts`) come first in their column. Words of the situation library are given their real kind (`src/data/situationKinds.ts`), so a verb is green and goes with the verbs. |
| A search bar in Settings | `src/ui/settings/SettingsScreen.tsx` and `CaregiverPanels.tsx`: typing a word ("voice", "code", "language"…) keeps only the settings whose name contains it, and offers the other tabs where it is found. Accents and capitals do not matter (`normalize` in `src/lib/search.ts`). |
| "Vibrations are not working" | Three causes, all fixed in `src/state/AppState.tsx` and the settings page: the buzz only worked when the wiggle was also on; "fewer animations" silently switched the wiggle off (they now exclude each other); and a change in Settings only counts after **Save**. A "Try it" button shows the wiggle at once. An iPad has no vibration motor: there the picture moves, it cannot buzz. |
| The code in the e-mail was copied as a link | Mail apps turned the 8 digits into a phone number link. The two templates (`supabase/email-templates/`) now write the code in two halves with an invisible separator, so it is plain text; and the app accepts a pasted link and keeps only the digits (`src/lib/codeInput.ts`), with a "Paste the code" button. **The templates must be pasted again in Supabase.** |
| "Your library": asking for access to the photos | `src/lib/photos.ts`: on a tablet the system asks "selected photos / all photos / none" the first time, and the page says which one is in force. In a browser there is no such question: the browser only ever gives the app the one picture you choose. |
| The parents' code by e-mail | `ParentsCard` (`src/ui/pro/ProSettings.tsx`): a field for the parents' address and "Send by email" with the whole explanation written. |

## Round 26 — Arabic only if you tick it, two different child voices, a board without holes, e-mails to the team

| What | How it was done |
|---|---|
| Set-up: the languages first | `src/ui/onboarding/Onboarding.tsx`: the step "Communication languages" (French, English, Arabic) now comes before the Arabic question. "Which Arabic?" is only asked when Arabic is ticked, and it then needs an answer; it lists the dialects only (no more "None"). Arabic not ticked → `applyAnswers` (`src/lib/onboarding.ts`) writes "no Arabic" in the profile, so no Arabic appears anywhere in the app. The list of steps is computed from the answers, which is why the counter says "step 3 of 8" or "of 9". |
| A boy's and a girl's voice that differ | Tablets have no children's voices: the app raises a woman's voice (`src/lib/voices.ts`, TypeScript). Before, girl ×1.25 and boy ×1.1 of the same voice: almost the same. Now girl ×1.4 and boy ×1.1; and when the device has **two** women's voices of the same country, the boy gets the other one (another timbre, ×1.2), never another accent and never a robot-like voice. Real children's voices will need a paid voice service (API): this is the best the device's own voices can do. |
| 25 words shown without holes | `compactPlaces` in `src/lib/boardOps.ts`: while only part of the words is shown, each word **stays in its own column and slides up** until there is no hole above it. It is only the picture on screen: the stored places do not change (caregiver mode still shows them, with the level badges). `src/ui/Grid.tsx` draws it, `src/lib/printHtml.ts` prints the same, and the small preview of the set-up shows the same. |
| The price of "no holes", and the switch | When you later show more words, some words move down in their column (the child has to find them again). Settings → "Place of the words shown" offers **No gaps** (default, what you asked) or **Final places** (holes, but nothing ever moves). The guide and the set-up say so plainly. |
| "Send by email" asks which mail to use | `src/ui/MailChoice.tsx` + `src/lib/inviteMail.ts`: Gmail, Outlook / Hotmail, Yahoo Mail or the device's mail app. Each opens **a new message already written** (address, subject, text) in that service; the person presses Send there. The app still sends nothing itself, and the wording says so. Only four fixed addresses can ever be opened, and what is typed is encoded before it is put in the link (tested). |
| An e-mail to the team when a professional applies | New on the server (`supabase/migrations/20261116000000_team_mail.sql`, **SQL**): when a request becomes "waiting", the database writes a short message (the professional's name, profession, country, how many are waiting — **no document, no address**) in a table, `team_mail`. The name was added on request (`20261116000100_team_mail_name.sql`); it is in the text, never in the subject. One e-mail a day at most for the same person. If writing it fails, the professional's request is sent all the same. |
| The figures of the week, every Monday | The same file plans a weekly job (`pg_cron`, the database's own alarm clock): new accounts, profiles, tablets, requests waiting and decided, messages, AI requests, and the use of the boards. **Counts only**; the use of the boards only covers families who share anonymous statistics and only appears from 5 children, like the back office. |
| Who really sends the e-mail | A small server function, `supabase/functions/caa-mail/index.ts` (**TypeScript on Deno**, Supabase's "Edge Functions"). The database calls it (`pg_net`), showing a key the database made itself; the function asks the database for the waiting messages, sends them with the Gmail account that already sends the codes (`nodemailer`, an SMTP library), and reports back. It is a postman: it cannot write a message or choose the address (a secret, `MAIL_TO`). Nobody can reach any of this from the app. |
| To switch it on | Four steps in `supabase/README.md`, section 10 (deploy the function, three secrets, run the SQL file, one "connect" line), and `select * from public.team_mail_check();` says in plain words what is missing. |
| Tests | Database: 24 new checks (`supabase/tests/team_mail_scenario.sql`) — nobody reads or redirects the messages, the wrong key gets nothing, no document or address in the text, no name in the weekly figures, nothing about usage under 5 children. App: `teamMail.test.ts` plays the function with a pretend mailbox, `wordPlaces.test.ts`, more cases in `voices`, `onboarding` and `inviteMail` tests. The real sending was tried by the owner on 15 November 2026: the test e-mail arrived. **Not tried yet:** a real request from a professional and the first Monday e-mail on the real project, and Outlook / Yahoo with a signed-in mailbox. |

## Round 27 — A "Back office" button for the team, and the team e-mails switched on

| What | How it was done |
|---|---|
| Why there was "no way back" | There was one, but hidden: Settings → Account → "Open the back office", and Settings is behind the caregiver code. |
| The button on the board | `src/ui/UniversalBar.tsx` adds **Back office** at the bottom of the bar, only when the session says the account is in the team (`isAdmin`, which is the database's own answer, `is_admin()`). A parent's or a therapist's account never gets the button. |
| No caregiver code for the team | Asked by the owner. A board opened by a team account is started with `freeEdit` (`src/ui/Stages.tsx`), the same switch a professional's draft board uses: Caregiver mode, Settings, Lock and Back office all open at once, the keypad never shows. Everybody else is still asked the code. What it costs: on a tablet signed in with a team account, nothing stops a child from opening the settings or the back office, so such a tablet should not be handed to a child. |
| In the professional workspace | A team account that is also a professional gets the same button in the top row of the workspace (`src/ui/pro/Workspace.tsx`). No code there: the workspace is an adult's space. |
| The team e-mails | Switched on by the owner on 15 November 2026 (function deployed, three secrets, two SQL files, test e-mail received). The request e-mail now gives the professional's name. The function reads Supabase's new server key first and the old one as a second try (the old keys retire in early 2027). |
| Tests | Browser runs at computer and phone sizes: a team account sees the button and is never asked the code (Settings, Lock, Caregiver, Back office); a parent is asked the code for each and never sees the button; an ordinary professional never sees it. The accessibility walk now scans the code keypad on the try-it board (the demo's team account no longer shows it). |

## Round 28 — A "?" beside each question of the set-up

| What | How it was done |
|---|---|
| The "?" | In `src/ui/onboarding/Onboarding.tsx`, the title of each of the 14 set-up questions has a small round "?" (36 px, so a finger finds it; a screen reader says "Explain: " and the question). |
| What it opens | A panel over the page (`Panel`, the same component as every other panel: Escape closes it, the focus comes back on the "?"). First "what this choice does" in two or three plain lines, with where to change it later; then, in a grey box, the part of the in-app guide that goes with the question. |
| Where the texts are | `src/data/setupHelp.ts` (TypeScript, data only): one entry per question, in French, English and Arabic, written about "the child" so that parents and professionals read the same text. The guide parts are not copied: each entry names a chapter of `src/data/guide.ts` and which of its steps to show, so a change in the guide shows here too. |
| Tests | `src/__tests__/setupHelp.test.ts`: every question has its "?", the three languages have the same lines, the guide chapters and steps exist, and the names of settings and buttons are the ones written on screen. A browser run pressed every "?" in English and Arabic at three sizes; the accessibility walk now scans the panel. |

## Round 29 — Three tabs with clearer names, the code before the guide, the guide brought up to date

| What | How it was done |
|---|---|
| The three tabs of the magnifying glass | `src/ui/panels/ToolsPanel.tsx` now names them by what they are for: "Trouver dans le tableau" / "Find on the board", "Un nouveau mot" / "A new word", "Écrire pour modéliser" / "Write to model" (and Arabic). The button of the bar and the title of the panel stay "Chercher / Search". The names are longer, so they may take two lines, and on a phone or a small tablet they go under the icon. |
| Was the drawing search removed? | No. The "Draw" button is still in the code, but it only shows when the AI helper answers (`aiAvailable()`), because it is the AI that recognises a drawing. On the real site the AI helper is not switched on, so the button is hidden; it comes back by itself the day it is. |
| The caregiver code before the guide | Before, a new family landed on the guide, and the "choose your code" keypad popped up in the middle of it, at the first "Try it" that needed caregiver mode. Now `OpenGuideOnStart` (`src/ui/Stages.tsx`) opens the choice of the code first, and the guide after it. It waits a moment for the server to say who the person is: only the family chooses the code (a tablet linked with a code, a team member or the app's team go straight to the guide). |
| The keypad explains itself | Whenever a code is being chosen, `PinPanel` (`src/ui/panels/CommPanels.tsx`) shows three lines first: what the code protects (the adults' tools; the child never needs it to talk), that it will be typed each time, and where to change it. Closing the panel without choosing still opens the guide; the explanation shows again the day the code is chosen. |
| The guide, brought up to date | `src/data/guide.ts`, in the three languages: the bar's Settings and Lock buttons, the three new tab names, "Draw" only with the AI helper, the Arabic question asked only when Arabic is ticked, activity boards with one kind of word per column (the old text said "the two left columns"), which photos the app may see, the search field of the settings, the wiggle and "fewer animations", how a child's voice is made, "Keep me logged in", the "?" of the set-up questions, the parents' code by e-mail, and when the caregiver code is chosen. |
| The child lock in a browser (the video) | On the iPad, in lock mode, a swipe down left full screen and a second pull made Safari reload the page ("pull to refresh"). `src/lib/childLock.web.ts` now, while the lock is on: tells the browser the page never bounces (`overscroll-behavior: none`); stops any finger move that scrolls nothing before the browser turns it into a pull of the whole page (lists and a wide board still scroll); and asks for full screen again at the next touch on the board. |
| What a website cannot do | Safari on iPad always lets a swipe down leave full screen: no site can block that gesture, only come back afterwards. To really keep a child inside, the iPad's own Guided Access is needed (the lock panel explains how), or later the real iPad app. The lock panel now says this plainly. |
| Tests | `guide.test.ts` checks that the guide names the three tabs as written on screen; `childLock.test.ts` checks which finger moves are stopped; a browser run checked the tabs at five sizes and three languages, the first opening of a new board (code, then guide; a too-easy code refused; closing without choosing), and the lock with a simulated touch screen (pulls stopped, no reload, full screen back, words still work, everything undone when the lock is taken off). **Not tried on a real iPad from here.** |

## Round 30 — A "Back" button, saying the word everywhere, silent folders, recordings without silence

| What | How it was done |
|---|---|
| A "Back" button (the video) | In the video: Edit sequence → Add a step → "Choose a word" only had the cross, and the cross closes *everything*, so the sequence had to be opened again. The app shows one panel at a time (`overlay` in `src/state/AppState.tsx`). A panel opened *from another panel* now remembers it in a field called `back`. `Panel` (`src/ui/common.tsx`) then shows "Back" at the start of its title bar (`onBack`), and `useBack()` gives a panel its way back. Back, the Escape key and a touch beside the panel return to the panel before; the cross still closes everything. |
| Where "Back" is | Choose a word (opened from a sequence, from "Replace with another word", from "+ cases"); inside it, "Create a new word" goes back to the list first; the editors opened from a card's menu (twice on a card); rename / share / print opened from a board's menu; the guide opened from the settings. In Arabic the button is on the right and its arrow points right. |
| Saying the word, everywhere | Before, only the home search had the "Say the word" button. There is now one search field for the whole app, `src/ui/SearchBox.tsx`: say the word, draw it (only while the AI helper answers), or type it. It is used by the home search, by "Choose a word", by the pictogram library (so also: the picture of a word, the words of a new activity board, the steps of a new sequence) and by the word search of a professional's materials. A new way to search is added in that one file and appears everywhere. |
| Saying a new word | "Create a new word" and the "A new word" tab have the same button: what is heard is written in the field (in the board's language), and can be corrected by hand. |
| Several microphones on one screen | The speech recogniser tells *every* microphone button what it hears. Each `VoiceButton` now only listens to the session it started itself (`mine`), otherwise the word said for the search would also fill the new-word field. |
| Folder names are never said | A folder ("body", "food"…) is a door to its words, not a word. Touching a folder on the board already said nothing. What did: (1) "Write to model" and replayed demonstrations said the folder's name while the hand opened it — the hand still opens it and the banner still writes "Opening folder « food »", but nothing is said; (2) in the home search a folder had the speaker and "+" buttons — it now only has "Show me where"; (3) "Choose a word" offered folders when you searched, so a folder could become a card or a step that says its name — `searchWords` (`src/lib/search.ts`) leaves them out; (4) as a last guard, `touchConcept` ignores a folder's name (`isFolderName` in `src/lib/lexicon.ts`). |
| Recordings without silence (website) | When a recording stops, `src/lib/recordingTrim.web.ts` opens it as sound, and `src/lib/trimSilence.ts` looks at its loudness 10 ms at a time: the voice starts where the sound stays clearly above the room's noise for at least 30 ms (so the click of the finger on the button is not taken for the voice). It keeps 0.06 s before and 0.14 s after (so a soft "f" or "s" is not eaten), fades the two cuts so they do not click, and saves the word again as a small WAV file. A pause *inside* the word is never cut. If nothing was said, or the browser cannot open the recording, it is kept as it was. |
| Recordings without silence (tablet app) | The tablet app cannot open a recording as sound. There, the recorder measures the loudness while recording (`isMeteringEnabled`), the same rule finds the two moments, and they are written in the file's name (`…t120-980.m4a`); the player starts and stops there (`playOne` in `src/lib/speech.ts`). The clean-up that removes a child's files from a device knows these names (`mediaNamesIn`). **This path has not run on a real tablet yet** (there is no tablet build yet); the website path was tried in a browser. |
| Old recordings | Recordings made before this change keep their silence: record the word again to get the short one. |
| The guide | `src/data/guide.ts`, three languages: folders (their name is never said), finding a word (the same search everywhere; a folder only has "Show me where"), the keyboard and adding a word ("Say the word", "Back"), editing a word (the silence is removed), sequences ("Add a step", then "Back"), modelling (folders are opened without their name being said). |
| Tests | `trimSilence.test.ts` (9 tests on made-up sounds: quiet room, noisy room, soft voice, a click before the word, a word in two parts, nothing said, the WAV file, the tablet's loudness measures, the names); `search.test.ts` (a folder is found by the home search and never offered as a word); `guide.test.ts`. In a browser: the video's path with Back / Escape / the cross, at three sizes and in Arabic; a 3-second recording through a fake microphone (1 s of quiet, a 0.6 s word, quiet) was saved as 0.8 s with the word whole; "I want apple" replayed says "I", "want", "apple" and no longer "food". **Speech recognition itself cannot be tried in this test browser** (it has no recogniser): the buttons are there and wired like the home search's button, which you already use. |

## Round 31 — The back office rebuilt around your aunt's list (the essential)

Your aunt's list has 41 sections. This round builds what the app can really measure today, and
leaves out what needs things that do not exist yet (payments, shops, costs). The rule behind
everything: **the app should know its features very well, and the families' lives as little as
possible.**

### The back office now has seven pages

| Page | What you see there |
|---|---|
| **Professionals** | The verification requests, as before (accept, ask for more, refuse). |
| **Administration** | Accounts, children's profiles, devices, professionals, teamwork. Numbers only. |
| **Product** | For each feature, how many children use it **regularly / now and then / gave it up / never** (the chart of your aunt's screenshot), then "what to look at to decide": searches without a result, activity boards started and finished, the time to create one, suggestions kept as they were, pictograms swapped by hand, prints that are schedules. Then the languages and settings chosen, and how the board is used. |
| **Requests** | What parents and professionals wrote, sorted by subject, and the ideas they vote for (with the votes of families and of professionals apart). You add an idea and choose where it stands: open to votes, planned, done, hidden. |
| **Bugs** | The tab you asked for. Technical problems counted by the app (by day, kind, screen, version, system, and the most frequent ones with their place in the code), devices waiting to send, and the problems people wrote themselves. |
| **Content** | What ships with the app: pictograms per library with their licence, words per category, languages and dialects, guide chapters. Read-only: content comes with each version of the app. |
| **Security** | What the families agreed to share, what the team never receives, how long things are kept, and the history of what the team did. |

### How it works

| What | How it was done |
|---|---|
| "Help us improve Daleth AAC" | The form of your aunt's screenshot, on the account page of parents and of professionals (`src/ui/admin/WriteTeam.tsx`): six subjects to write about, or "Vote for upcoming features". The text field reminds people not to write personal or medical information. A message is sent on purpose by an adult, so it does not need the "Help improve the app" switch. |
| Votes | The team writes ideas (in three languages) in the Requests page; people vote once per account (a child's tablet does not vote). Tables `roadmap` and `roadmap_votes`. |
| Feature counters | A fixed list of 30 names in `src/lib/product.ts` (16 features such as `timer`, `print`, and 14 "inside a task" counters such as `searchNone`). Any screen says `countFeature('print')`. The device adds them up **per day**: "timer: 3". No word, no sentence, no text, no time of day. `src/state/productCounters.ts` keeps the day on the device and sends it. |
| Technical problems | The app listens for errors nobody caught, and a few known failures (microphone, printing, AI, pictogram library). What is sent is only: the kind, the error's type (`TypeError`), the place in the code as "line:column", the kind of screen, the system, the app's version. **Never the error's message**, because a message can quote what somebody typed. In the database a problem is a counter that belongs to nobody: no child, no account, no device. |
| Who is counted | Only the families who turned on "Help improve the app" **and** agreed to today's list (see below). Never from a professional's account (her way of working is not measured), never from the team's own test accounts. |
| The database decides | `supabase/migrations/20261117000000_product.sql` (**SQL**). It checks the family's agreement again, keeps only the known names with whole numbers, drops everything else, and answers the back office only with **sums over at least 5 children of 5 families**. A group of 1 to 4 children is never a number: the page then says "fewer than 5 children use it". |
| The agreement, version 2 | Families who agreed before had agreed to a shorter list (durations, touches, settings). Counting features and problems is new, so the profile now remembers which list was agreed to (`settings.shareTerms`). An "old" agreement sends nothing new: the app shows "What is shared has changed" with a button to agree. Only the family can change it (the database refuses anyone else). |
| The switch is now its own choice | Before, "Help improve the app" only appeared when the child's follow-up was on. It is now separate (Settings → Progress, always visible to the family) and also offered at the end of the set-up, **off unless the family turns it on**. |
| Stopping | When the family turns the switch off, the device forgets what it counted and the database erases that child's counters at once (a trigger). Everything is erased after 180 days anyway. |
| The demonstration | The demo has no real families: its back office shows invented figures (it says so on every page). A problem met on the demo device, a message sent or a vote given there do appear. |

### What is not there, and why

| From the list | Why not now |
|---|---|
| Subscriptions, payments, invoices, revenue, costs, profitability (parts 4, 24, 26) | Billing does not exist in the app yet. |
| Downloads, installs, shop conversion (part 7) | Needs the App Store / Google Play accounts and their own figures. |
| Onboarding abandoned step by step (part 8) | It happens **before** the family has an account or has agreed to anything: counting it would be counting without consent. |
| Retention after 1 / 7 / 30 / 90 days per person, discovery-to-first-use delays (parts 9, 41) | They need each person to be followed over time. The adoption chart gives the useful part (regular / gave up / never) from daily counters, without a history per person being shown to anyone. |
| Scanning, switches, eye gaze figures (part 15) | Those access methods are not in the app yet. The access settings that exist are already in Product (settings chosen). |
| AI figures beyond the number of calls (part 17) | The AI helper is not switched on on the real project. |
| Satisfaction ratings before / after an update (parts 23, 27) | Needs a small survey in the app: not built. Votes and messages are the first step. |
| Support tickets, data-request register, administrator roles with two-step sign-in (parts 36–38) | Messages serve as tickets for now; the team's history exists; the rest is organisation work as much as code. |
| Editing pictograms, words or languages from the back office (parts 29–35) | Content ships inside the app (it works offline). The Content page shows what is there; changing it means a new version. |

### Privacy: what was checked, and what a lawyer must confirm

Built on the rules of the GDPR as I understand them. **I am not a lawyer and this is not a
legal certificate.** Before real families use these figures, a lawyer (or a data-protection
officer) should confirm the list at the end of `docs/SECURITY.md`, section "Figures for the team".

| Rule | How the app follows it |
|---|---|
| Ask first, and freely | Off by default; asked in the set-up and in Settings; the app works exactly the same without it. |
| Say exactly what | The switch lists what is counted and what never is. When the list grows, the app asks again. |
| As little as possible | Names from a fixed list and numbers. No word, sentence, photo, recording, message, location, device address. |
| Only the family decides | A professional or an editor cannot turn it on (the database refuses). |
| Easy to stop, and erased | Turning it off erases the child's counters on the device and on the server. |
| Not kept for ever | 180 days at most. |
| Nobody recognisable | The team only sees sums over 5 children of 5 families; small groups are hidden. Problems are stored with no link to anyone. |
| Nothing sold, no advertising | No advertising or tracking service is used; figures only help improve the app. |

### What you must do

1. Supabase → SQL Editor → paste and run `supabase/migrations/20261117000000_product.sql` (once).
   Until then the pages Product, Requests (votes) and Bugs of the real back office say which file
   to run, the other pages work as before, and a message written in the new form still arrives
   (filed under the nearest older subject, with its real subject written first).
2. Nothing else: the website rebuilds by itself.

| Tests | |
|---|---|
| `product.test.ts` | 15 tests: the app's lists are the same as the database's; a problem never carries a message; nothing is counted or sent without the agreement; the device forgets when the family stops; votes; the demo server follows the same rules. |
| `supabase/tests/product_scenario.sql` | 36 checks on a real PostgreSQL: who is refused (stranger, old agreement, professional, unknown device), only known names and numbers are kept, nothing shown under 5 children, small groups hidden, withdrawal erases, problems hold nothing that says who, votes. |
| In a browser | The seven pages at two sizes with the accessibility scan; a parent going through the set-up switch, the form, a vote, and the consent card. |
| Found on the way | On a phone, the 30 thin bars of a daily chart were each too small to touch (an older fault the scan had not seen, because those charts were lower on the page). `ColumnChart` (`src/ui/data/Charts.tsx`) now becomes one picture that reads all its values, and a touch anywhere reads the day under the finger. |

## Round 32 — A therapist's account is asked a code too

Your aunt, testing with a therapist's account, could open the settings without a code and
without being in caregiver mode.

| What | How it was done |
|---|---|
| Why it happened | It was a rule of the app, not an accident: on a professional's board the code was skipped (`freeEdit`), because the caregiver code belongs to the family and a therapist does not know it. But a child is often in front of the therapist's tablet, so the adults' tools must be protected there too. |
| The fix | A professional now has **her own code**. She chooses it the first time she opens the adults' tools (the keypad explains: "This code is yours… it is not the families' code"). After that it is asked for Caregiver mode and for Settings on every board she opens, and for the "Settings" shortcut beside a child's name in her workspace. `src/state/ownCode.ts`, `PinPanel` in `src/ui/panels/CommPanels.tsx`. |
| Where her code lives | With her account (`prefs.pin`), which only she can read, so it follows her on every device. A family's code stays in the child's profile. |
| The family's code stays the family's | In the settings of a board she opens, "Security" now shows **her** code (to change it), not the family's: before, the family's code was shown there. |
| Who is still never asked | Only the accounts of the app's own team (your decision). |
| Tested | In a browser, with a therapist's account from sign-up to the workspace, at computer and phone size: choosing the code (a code too easy is refused), then Settings, Caregiver mode and the shortcut each ask it; a wrong code is refused. |

## Round 33 — Four voices: Woman, Man, Girl, Boy; no paid voice service

| What | How |
|---|---|
| The choice | Settings → Voice and the set-up offer four voices, in French, English and Arabic: Woman, Man, Girl, Boy (`voiceOption`, `optionParts` in `src/lib/voices.ts`), plus the speed. "Device voice", the voice height and "a specific voice" are gone from the screens: the owner found them too many. A board left on "device voice" follows the child's gender. |
| What speaks | Always a voice of the device. Girl: a woman's voice raised (unchanged, judged good). Boy: a man's voice raised by 50 %, aimed a little above a young voice the owner liked (measured: 160–190 Hz against 100–140 Hz for men; then raised once more at his request, to sound more like a child); in Edge each man's voice is raised by what it needs; a woman's voice barely raised when the device has no man's. Android's voices are recognised by their code. |
| A limit | Chrome's "Google" voices on a computer cannot be made higher or lower: Girl and Boy then sound like adults. A child's voice uses another voice of the device when there is one, and the screen says so. |
| New words | With Girl or Boy, "Create a new word" asks for a recording in the board's language before "Save" (`PickerPanel`). A recording is copied to the child's other devices through the account. Words added in bulk (a new activity board, the names of the set-up) are not asked one. |
| Children's voices from a service | Tried (Microsoft Azure AI Speech) and removed the same day at the owner's request: billed per character. |

## Round 34 — Settings tidied into ten groups

The Board page of the settings was one long page where "Communication" held fifteen unrelated things.
It is now ten groups, closed at first, opened by a touch (`Group` in `src/ui/panels/CaregiverPanels.tsx`):
Languages, Words and pictures, Display, Touch, Sentence, Voice, Universal bar, Help button, Code and data,
About. Searching still works: only the groups that hold the word are shown, already open.

| Removed because it was there twice | Where it stays |
|---|---|
| "Open the guide" at the top | The Guide button of the bar |
| Child lock | The Lock button of the bar (since round 40: "Lock the screen") |
| Export profile (with an account) | Account → Privacy |
| Menus' language on a family's Account page | Settings → Board → Languages |

Labels were shortened and most explaining sentences removed (Arabic, word places, repeat delay, wiggle,
week and month schedules, the bar). The guide and the set-up help name the new groups, in three languages.

## Round 35 — Languages and agreement shown only when they apply; no more vibration

| What | How it was done |
|---|---|
| Which Arabic | Settings → Languages: the dialects only show while Arabic is ticked among the child's languages; unticking Arabic means no Arabic in the app (as at set-up), so "None" is gone. |
| Agreement: boy / girl | Settings → Sentence: only shown when French or Arabic is one of the child's languages (English words have no feminine form). |
| Vibration removed (owner's decision) | No vibration anywhere: the "Small vibration on touch" switch, the timer's "Vibration" button, the buzz when a card or a list item is held, and the `expo-haptics` package are gone (Round 25 is history). |

## Round 36 — Lighter checks for others' changes; "Forgot the code?"

| What | How it was done |
|---|---|
| Looking for someone else's change | An open board looked every 30 seconds by downloading the child's **whole profile** from the server, even when nothing had changed. That was most of the server's traffic and the main cost that grows with families. Now it asks only the profile's **version number** (`profileVersion` in `src/backend/Backend.ts`, one small answer) and downloads the profile only when that number is newer than the copy on the device (`pull` in `src/state/profileSync.ts`). Same delay (30 s, and when the app comes back to the front), same merges; a change made on the board while the newer profile downloads is kept and merged; about 99% less data. No database change. |
| "Forgot the code?" | Before, the caregiver code was changed in Settings, which is itself behind the code: a family that forgot it had no way back. The keypad now has **Forgot the code?** under the digits (`PinPanel` in `src/ui/panels/CommPanels.tsx`). On a parent's signed-in device (the family, or a team manager) the app sends a code to the account's e-mail or phone (the same code as a password reset, `requestPasswordReset`), the parent types it, the app checks it **without changing the password** (`checkResetCode`), and the parent chooses a new code (typed twice, with the usual explanation). A professional does the same for her own code. A linked tablet has no mailbox: the keypad says to do it from a parent's phone or computer. Back and Escape return to the digits. |
| The e-mail | `supabase/email-templates/reset-password.html` now says the code is for "a new password or a new caregiver code" (three languages). **It must be pasted again** in Supabase → Emails → Templates → Reset password. Until then the e-mail still speaks only of a password; the code works all the same. |
| Guide | `src/data/guide.ts`, three languages: the caregiver step now names "Forgot the code?" (`guide.test.ts` checks it). |
| Tests | `profileSync.test.ts`: nothing new → only the version is read; after someone saves, one download; unsent changes go first; a change made during the download is kept; the version follows the same reading rule as the profile. `localBackend.test.ts`: the e-mailed code is checked once, a wrong one is refused, the password stays the same. A browser run (computer, phone, Arabic menus): sign up, set up, choose a code, forget it, receive the code, wrong code refused, new code chosen, old code refused, new code opens Settings; accessibility scan of each new screen: no violation. |

## Round 37 — "Forgot the code?": the account's password too

| What | How it was done |
|---|---|
| The password | On the "Forgot the code?" page, an account created with a password (e-mail or phone) can type it instead of waiting for an e-mail: `checkPassword` (`src/backend/Backend.ts`) signs in again as the same account, with its own address, and changes nothing. A wrong one says "Wrong password." The e-mailed code (Round 36) stays below, and the password field goes away once a code was asked for. Google / Apple accounts have no password in the app: only the code. |
| Who | One rule, tested, in `forgotCodeWays` (`src/lib/forgotCode.ts`): the family (owner, or a co-parent managing the profile), or a professional for her own code; never a linked tablet (told to do it from a parent's device). Both servers also refuse a password check from a tablet. |
| After the proof | The keypad says "It is you. Choose the new code." above the digits, with the usual explanation (`t.pinWhy`); the pauses after wrong codes start again from zero. The "type it again" step is now only reached from the first typing (it was the fallback of any other step). |
| Words | "You can change it later in Settings → Security" (keypad explanation, guide) now names the group shown on screen: **Code and data**. Three languages. |
| Phone screens | The password field (shared with the sign-in screen) no longer pushes its eye button out of the box in a narrow panel. |
| Tests | `forgotCode.test.ts`: who is offered it; the password checked without change; a Google account and a tablet refused; the new family code saved by the family and refused from an editor. `forgotCodeServer.test.ts` (real-server requests, faked): the password goes with the account's own address; the e-mailed code is checked as a reset code without choosing a new password; a tablet is refused before anything is sent. `npm run test:a11y` now goes through the family's set-up and scans "Forgot the code?" and the new-code keypad. |

## Round 38 — Security and data protection, second round; never locked in, never lost (18 November 2026)

Everything in the launch plan that is development work and does not need the store accounts, billing
or a lawyer. Database changes are six files dated 2026-11-18 (the owner runs them: `supabase/README.md` §11).

| What | How it was done |
|---|---|
| Two-step sign-in | Settings → Account → My account: **Turn on**, scan the code with an authenticator app, type the first code (`TwoStepCard`, `src/ui/TwoStep.tsx`; Supabase MFA). At each sign-in the code is asked before anything else (stage `twoStep`). The database refuses the children's data until it is typed (`mfa_ok`). Required for the back office (`is_admin()` needs "aal2"; `BackOfficeGate` shows the set-up first). The demo server plays real authenticator codes (`src/lib/totp.ts`, RFC 6238) and shows the current one. |
| Confirm it is you | Deleting the account or a child's profile, a full-access device code, "Download all my data": the database asks a proof from the last 10 minutes (`fresh_proof`); the screen shows it in place — password, a code by e-mail, or the authenticator code — and tries again (`useProof`, `ProveItsYou`). "Forgot the code?" on the keypad uses the same component. |
| Team members' addresses | Only the family, the managers and each person themself see an address in the team (`list_members`); the family code only through its function. |
| The session in the Keychain / Keystore | `src/lib/deviceVault.ts` (expo-secure-store, pieces of 1,800 characters, a session from the older storage moved once); the browser keeps its storage. |
| Server errors | A server that answers with an error (down, paused, overloaded) is "offline": the board keeps working; only "this session does not exist" signs out (`serverUnavailable`). Before, the child's copy could be erased. |
| Files erased by the server | `storage_purge` queue + function `caa-purge` (`supabase/functions/caa-purge`). |
| The bins | A deleted child's profile: 30 days in **Deleted profiles** (Settings → Account; the professional's account page; the first set-up step), **Put back**, then erased with its files. Deleted words and activity boards: 30 days in **Deleted words and boards** (Settings → Board → Words and pictures), back to their place or the first empty place, never moving another word (`src/lib/wordBin.ts`). |
| Earlier versions | The server keeps a copy of the board weekly, before a big change (a tenth of the words or a board gone at once) and on **Keep a copy now**; 10 per child. **Put back** keeps the current board first and never changes the code, follow-up or sharing; the history says "Board put back as it was on …". |
| The parent's consent | On the set-up's follow-up step (and when parents take over a profile a professional prepared), **Your agreement** with a box to tick; the database keeps who, when and which text (`consents`) and refuses the profile without it (`src/lib/consent.ts`, `ConsentBox`). |
| Retention | Every night: follow-up 24 months (sentences 12), history 24 months, notices 12 months, messages to the team 3 years, the team's log 5 years, finished invitations 12 months (`retention_daily`). Back office → Security → **Retention and protections**: two-step in the team, accounts without a sign-in for 24 months (counted, not deleted), profiles in the bin, files waiting. |
| Sealed sentences | The children's sentences and the observations' texts are encrypted in the database with a key in Supabase Vault, read back only through `usage_of` / `list_observations`. |
| Download all my data | Settings → Account → Privacy and data (and the professional's account page): one JSON file (`export_my_data`). |
| Dictation | On the device when the language is installed for it; otherwise "Apple's or Google's service hears the sentence" under the button. |
| A message to every family | `select public.admin_broadcast('…', '…', '…');` (team or SQL editor): each account gets it in its menu language (incident runbook). |
| Photos and recordings on every device | `src/state/mediaSync.ts` (planning in `src/lib/mediaPlan.ts`): a word's photo, a board's picture or a family's recording is sent in the background to the child's private folder (`profile-media/<profile id>/<name>`, the same name everywhere) and fetched by the child's other devices. Sent by people who may change the board, received by the whole team (a use-only tablet too). A photo over ~200 KB travels at 1024 px JPEG; a recording as it is. Offline or refused, nothing blocks the board: it waits and tries again (30 s, doubling, at most 1 h); the account's list is read every 12 h. A manager's device removes a replaced picture and, weekly, files no word has used for 7 days. Settings → Account → Devices and sync says "copied to the account" or how many wait. Limits in the database: 2 MB per photo, 3 MB per recording, 1,500 files and 150 MB per child, 1,000 files per person per day. |
| Choosing without pointing | Settings → Touch, all off at first. **Switch scanning** (`src/lib/scanning.ts`, `src/ui/Scanner.tsx`): automatic or step by step, row then card or card by card, time per step, turns before it waits, the lit word said quietly (`speakPreview`); the switch is Space / Enter (switch interfaces type them; listened to in a browser) or the whole screen. Delete, Speak and a folder's Back come first; it never covers the bar and pauses under any panel; Escape stops it. **Choose by resting the pointer** (`src/lib/dwell.ts`): a mouse, head or eye-gaze pointer rests, the card fills, then it is chosen (iPadOS eye tracking makes real taps: leave it off there). **Touch that counts — Where it first lands** and **Bigger touch area** for a hand that shakes; cards keep their places and sizes. Settings `scan`, `dwell`, `touchPoint`, `bigTouch`, migrated for older profiles. |
| Never locked in | **Export for another AAC app (.obz)** writes the Open Board Format (`src/lib/zip.ts`, `src/lib/obz.ts`): stored places, folders open their boards without being said, pictograms with their licence, family recordings; app links are not exported. |
| Core words never move | `src/__tests__/coreLayout.test.ts` compares every starter-board word place (and `TLA_CORE` / `TLA_FUNCTIONS`) with a committed fixture, and checks that `migrate` never moves a card of a saved profile (`fixtures/oldProfile.json`). Changing a place on purpose: `UPDATE_CORE_LAYOUT=1`, after the speech therapist's validation. |
| No voice for a language | The set-up's voice step and Settings → Voice say so and explain where to install one (`NoVoiceWarning`). |
| Links out behind the code | On the tablet apps, a pictogram that opens another app first asks the caregiver code ("The board is about to open another app"); no switch to turn it off (store rules for children's apps). |
| Permission sentences | iOS microphone, camera, photos, speech recognition: English in `app.json`, French / English / Arabic in `locales/`. |
| Figures for the team, list 3 | "Seen" next to "used" for each feature (`useSeen`), the app version of each day, speed in five steps (start-up, sync, voice; `countSpeed`). Families are asked to agree again (`SHARE_TERMS` 3). Product page: "Seen, then used?", "Use by version"; Bugs page: "Speed". |
| Documents | `docs/runbooks/` (release checklist, backup and restore, incident response, data breach, contingency and risk register), `docs/ACCESS-LIST.md`, `docs/ARCHITECTURE.md`, `docs/legal/` (drafts for the lawyer), store pages `public/support/` and `public/delete-account/`, `scripts/backup-offsite.sh`, `.github/` (Dependabot, checks on every change). |

## Round 39 — The child keeps their voice and their board (22 November 2026)

Batch 1 of the gap review (`docs/GAP-REVIEW-2026-11.md`): every place where a child could be left
without their board or without a word being said. No database change.

| What | How it was done |
|---|---|
| A tablet that may only use the board keeps receiving the family's changes | It used to stop for good: opening an activity board or ticking a step was sent like a change, refused, and nothing was received after. Now these small things stay on each device and are never sent (`src/lib/deviceOnly.ts`: last activity board, ticked steps and the sequence shown, welcome card, guide progress). And whatever the reason of a refusal, the device goes on receiving: theirs is taken, what could not be sent is put back on top and tried again when the board opens (`src/state/profileSync.ts`). |
| A server that answers badly is not "signed out" | Only the login server's clear "this session / this account is no more" signs out and erases the children's copies (`noSession`). A server error, "too many requests", a time-out, a page from a network filter: "offline", the board stays. The login library is also kept from erasing its stored session on such an answer (`keepSessionFetch`). |
| The board opens without waiting | A device that knows who is signed in waits 2 seconds for the server, then opens the board from its own copy and handles the answer when it comes (`whoIsSignedIn`). It opens the board that was open last, else the first one it keeps (`localBoard`): people who joined by invitation had none remembered. |
| "Back" never erases | "Back" on the first step of "Add a child" returns to the board (or the invitations page) it was opened from. |
| A damaged board still opens | `src/lib/profileShape.ts`: a saved profile whose part is not what the app expects (a list that is not a list, a card that is not a card, an unknown kind of word…) gets a safe value for that part only; no word moves. Around the board, a page "The board could not be shown" offers **Try again** and the earlier versions (`src/ui/BoardRescue.tsx`). A device copy that cannot be read is kept aside, not written over. An activity board the family deleted no longer comes back. |
| A silent board says why | One line above the board when the device has no voice for the board's language, with where to install one (Settings → Voice). |
| A recording that cannot be played | The device's voice says the word instead, at once on an error and after 1.5 seconds without sound (it waited 15 seconds, silent). The browser always saves recordings as WAV: every device can play them. |
| Help within reach | Help is the last step of switch scanning (the only button of the bar in the scan). The pictogram credits no longer take the whole screen on a board: they open beside the bar. |
| Small ones | "As soon as it touches": a finger that stays no longer says the word twice. The follow-up recorder can no longer stop a touch. The family's code field in Settings is shown only to who may choose the code. |
| Tests | `syncNeverBlocked.test.ts` (23), `damagedBoard.test.ts` (17), `speechFallback.test.ts` (11), `sessionStart.test.ts` (13), `serverDown.test.ts` (15), three more in `scanning.test.ts`. A browser run on the demo build: 20 checks, three of them accessibility scans of the new screens (see the review file). |

## Round 40 — "Lock the screen" instead of the in-app lock (26 November 2026)

Tried on a phone, the web app added to the home screen: the child lock did not keep the child in (a swipe up
always leaves). No app or website can stop that gesture; only the device can. So the in-app lock was removed
and the bar's Lock button leads to the device's own lock.

| What | How it was done |
|---|---|
| Removed | The "Lock this device for the child" switch, the browser's full screen and its "no pull" guard, the blocked Android Back button, the screen kept on, the hidden status bar, pictograms that no longer opened other apps while locked (`src/lib/childLock(.web).ts`, `LockEffects`, `childLock` of the device, `locked` of `AppProvider`). A device that had the lock on simply opens normally. |
| Lock → "Lock the screen" | Still behind the caregiver code. One sentence (only the device can keep the child in), the steps for this device (Guided Access on iPad / iPhone, app pinning on Android; both in a browser) and, in the tablet apps, **Open the device's settings** (`src/lib/lockSettings.ts`). |
| Where the button goes | Android: the Security page, where app pinning is (Android has no public address for the pinning page itself; some makers put it under "More security settings"). iPad / iPhone: Settings, on Daleth AAC's own page: Apple lets a store app open nothing else, so the steps say to go back to the first page, then Accessibility → Guided Access. |
| In a browser | A web page cannot open the device's settings: no button, one sentence saying to open the Settings app. |
| Guide | "Caregiver mode" and "Settings" chapters, three languages. |
| Tests | `lockSettings.test.ts` (which page opens, a refusal never throws, the browser has no button, nothing of the old lock left); `guide.test.ts` checks the guide names "Lock the screen" and "Open the device's settings". **Not tried on a real iPad or Android tablet from here.** |

## Round 41 — Two tabs in the magnifying glass; a new folder (1 December 2026)

| What | How |
|---|---|
| The magnifying glass | Two tabs: "Trouver / Find" and "Écrire pour modéliser / Write to model". The "A new word" tab (a keyboard that wrote into the sentence) was removed at the owner's request, with its guide chapter. A new word is made from an empty card in caregiver mode, or with "Add to « board »" in Find. |
| Create a new folder | In caregiver mode, an empty card of the main board offers "Create a new folder" under "Create a new word" (`NewFolderPanel.tsx`). The family writes the name; words that go with it are suggested: a hand-written list for 25 usual kinds of folder (`src/data/folderTopics.ts`: animals, fruits, clothes…, recognised in French, English and Arabic), else the activity boards' situations, else pictures found for the name (`src/lib/folderPlan.ts`). A tap removes a word; "Add a word" takes a word written by hand (no search on that page, on purpose). Saving puts the folder in the empty place: no other card moves. Words the child already has are reused. |
| Deleting it | A folder the family made can be deleted from its card's menu (two quick taps); the app's own folders cannot. |
| Tests | `folderPlan.test.ts` (every list has its pictures, each word once, nothing sensitive), `guide.test.ts` (the guide names the two tabs and the new buttons). The word lists are a first version: to be read by the speech therapist. |

## Round 42 — Folders of boards, core words in every folder, the bar where the family wants it (1 December 2026)

| What | How |
|---|---|
| Core words in every folder | A folder of words shows, beside its own cards, the fourteen words every activity board carries (I, want, you, like, more, not, all done, stop, help me, what, look!, my turn, I like it, where): two columns on the left, two lines above on a narrow screen (`src/ui/CoreBlock.tsx`, `src/lib/coreWords.ts`). Drawn only: nothing is written in the folder, none of its cards moves. Switch scanning does not light them yet. |
| Boards and sequences open on a list | "Boards" and the Schedule's sequences first show folders and names, nothing open; a touch opens a folder, then a board or a sequence; "Back" returns to the list (`src/ui/BoardFolders.tsx`). |
| Folders for boards and sequences | In caregiver mode: "New folder", "Rename", delete (what it held stays), "Put in a folder" under each item; a board or a sequence made from inside a folder goes into it. Kept in `settings.boardFolders` (`src/lib/boardFolders.ts`), so it is saved, sent and merged like any setting. |
| Where the bar is | Settings → Universal bar → "Bar position": Left (as before), Right, Top, Bottom (`settings.barPlace`). On an upright screen a side bar still goes under the board. |
| Settings | No longer on the bar: they open from the banner of caregiver mode. The payment reminder's dot is on "Caregiver" only. |
| The magnifying glass | One window, no tabs, no title: say or write a sentence, then "Show the whole sentence" (the animated hand, as before) or "One word at a time" (each word is lit and waits for the child's own touch, which puts it in the sentence; `startGuided` in `AppState.tsx`). "Find" (search a word, "Show me where", "Add to « board »") was removed with its tab. |
| Tests | `boardFolders.test.ts`, `damagedBoard.test.ts` (folders and bar place of a wrong shape), `guide.test.ts`; the whole path tried in a browser on the demo build. |

## Round 43 — Same-size cards in folders, pictures for folders, sliding boards into folders (1 December 2026)

| What | How |
|---|---|
| Same size | In a folder of words the core words are drawn exactly as big as the folder's own cards: they take as many lines as the folder, and the width is shared (`BoardScreen.tsx`, `CoreBlock.tsx`). "be" joins them, after "want" (`FOLDER_CORE`); the activity boards' own core block is unchanged. |
| A picture for a folder | A new folder of words chooses its picture when it is made (suggested pictogram, another one, or a photo); "Folder name and picture" in the open folder changes it later. A folder of boards or of sequences is offered a picture as soon as it is created, and "Picture" in the open folder changes it (`BoardFolder.image`, `FolderPicturePanel`). |
| Sliding into a folder | Caregiver mode, list of boards or of sequences: hold a card, slide it onto a folder (`BoardFolders.tsx`, same gesture as moving a card on a board). "Put in a folder" stays under each card. |
| A full folder or activity board | In caregiver mode a banner offers "Add a line" or "Add a column": empty places appear, the pictograms get a little smaller, every word keeps its line and column (`FullBoard.tsx`, `growBoard`). The main board does not grow. Not tried in a browser, only by its test. |
| Tests | `boardFolders.test.ts`; a browser run with a mouse and with simulated touches. Not tried on a real iPad from here. |

## How everything is checked

| Check | What it does |
|---|---|
| `npm run typecheck` | TypeScript reads the whole code and refuses mistakes such as a missing field or a wrong type. |
| `npm test` | About 600 automatic tests in 62 files (Jest, November 2026): grammar, search, permissions, change sets, demo server, sync and merges, set-up answers, materials, guide, communication data and consent, the four domains, card actions, the pictogram library and its licences, the back office, colour contrast. |
| `npm run test:db` | The database and its security rules on a throw-away PostgreSQL: a parent, a therapist, a teacher, a stranger, a tablet and a member of our team; then every attack found by the security review, which must fail; then a professional who prepares a profile and hands it to the parents; then the e-mails to the team; then the figures for the team, the problems and the votes; then the second round of 18 November (two-step sign-in, fresh proofs, the purge queue, the bin and the copies, consent, retention, sealed sentences, photos and recordings), the notifications and the gap review's batches 3 to 5; 16 scenarios, 493 checks on 23 November 2026. The same runs on GitHub at every change. |
| `npm run test:live` | The same story on a second, empty Supabase project (never the one families use), through the app's own code: 13 steps, including devices, history undo, invitation codes, revisions and materials (needs "Confirm email" off while it runs). Last full run: before the back office (all 13 passed); **to run again once the back-office migration is on the real project**. |
| `npm run test:a11y` | Accessibility: 232 scans of 64 screens against WCAG 2.2 AA (four sizes, Arabic), then a keyboard-only run. Last run: 0 rule break. |
| Browser walkthroughs | Playwright drives the web version like a person: the parent journey, the team (invite, undo, join with a code), the professional journey (verification, tour, request, draft, proposal, approval), and the Arabic screens. |

## Not done yet (honest list)

- **Billing** (deferred).
- **Back office**: built and tested on a local database, but **not yet run on the real Supabase
  project** (the new migration must be run there, and an account added to `admins`). It lives inside
  the app. Since Round 38 it needs two-step sign-in (each team account turns it on the first time).
  Certificates that are PDF files open in a new tab, pictures open in the page.
- **The database files of 18 November 2026** (Round 38) and the function `caa-purge` must be run /
  deployed in Supabase by the owner (`supabase/README.md` §11); until then the app works with the
  older rules.
- **Native store apps**: never built yet (by choice: billing and the store accounts come first). The
  session in the Keychain / Keystore, on-device dictation, the permission sentences, switch access and
  the link gate are written for them and must be tried on real devices.
- **Robot check (CAPTCHA)** on sign-up: needs a Cloudflare Turnstile key and the store builds.
- **Adult-user mode** ("this board is for me") and an **offline-only mode** without an account:
  not built (first six months).
- **Google, Apple and phone sign-in** need settings in Supabase (Google OAuth client, Apple
  Developer account, an SMS provider): the steps are in `supabase/README.md`, section 9. The code is
  written (the browser goes to Google and comes back signed in; the iPad shows Apple's own sheet)
  but **has never run against a real Google or Apple set-up**. Apple is offered in the iPhone / iPad
  app only. Until they are turned on there, the app does not show those
  choices: at the sign-in screen it asks the server what is turned on (`signInMethods`) and offers
  e-mail and password only. E-mail sign-in works now: codes are sent through the app's
  Gmail account (tested: the e-mail arrived in the inbox and its code confirmed the account).
  Gmail limits how many e-mails can be sent per day; a domain and an e-mail service are better
  once many families sign up.
- **Notifications** inside the app: the server writes each one as a sentence; the app shows it in
  the language of the menus (`src/lib/notices.ts`). A free text inside a notice (the reason typed
  by our team, a proposal's title) stays as it was typed.
- **Notifications outside the app** are browser notifications (web version only; the store apps
  have none yet). The person is asked once after signing in ("Turn on notifications?") and can
  change it in the account's preferences. Two things are sent: a reminder at 12:00 (the device's
  own time) to parents whose child's board was not opened that day, and a new idea put to the vote
  (to the parents, the professionals or both, as chosen in Back office → Requests). Never a
  child's name, word or sentence. On iPhone and iPad they only work once Daleth AAC was added to the
  Home Screen (Apple's rule). A board used without internet all morning looks "not opened" to the
  server: the parent may then get the reminder anyway. Not tried on real phones yet
  (`docs/runbooks/NOTIFICATIONS.md` says how to turn it on and check it).
- **A profile created by a professional** can only be handed to a *parent* account, with the code.
  If the parents never connect, the profile stays with the professional (who can delete it).
- **Communication data on several devices**: each tablet records its own days; the Suivi page adds
  them up. Days recorded while the follow-up was off are never recorded later.
- **Function recognition** is a set of simple word rules: a guide for the speech therapist, to be
  checked against observations, not an assessment.
- **AI**: switched off by the owner's decision (November 2026). The `caa-ai` function stays in the
  code, not deployed; the app uses the situation library. Turning it on later needs the ceiling in
  the database, the consent text and the documents saying what is sent, and families asked again.
- **The team's own accounts are counted in the figures** (as a parent account, and its test profile as
  a child). Negligible once real families arrive; to be excluded in the database if exact numbers matter.
- **Accessibility**: checked by a program against WCAG 2.2 AA on the web version (`docs/ACCESSIBILITY.md`);
  not yet listened to with a real screen reader, and not tested on a tablet.
- **Switch scanning and eye gaze**: built (Settings → Touch). Tablets have no in-app key switch (use the whole screen as the switch, or the device's Switch Control / Switch Access). Not yet tried with real switches or eye-gaze devices.
- **Arabic texts** are a first version: to be reviewed by a native speaker.
- **Arabic dialects**: the seven dialect word lists (Syrian, Jordanian / Palestinian, Egyptian, Saudi,
  Gulf, Iraqi, Standard Arabic) were written without a native reviewer. Before selling in a country,
  have its list read by a speech therapist or a parent from there (`src/data/dialectWords.ts`).
  North African dialects (Moroccan, Algerian, Tunisian) are not included.
- **Dialect voices**: tried and dropped for now (the generated voices were judged bad by a native
  listener). Arabic is read by the device's standard Arabic voice; families record the words that do not
  sound right.
- **Pictogram words**: about 11,900 line icons (Material, Tabler, Lucide, Phosphor, Health Icons)
  are found in English only; the French and Arabic words added by our lists are marked "to review"
  and must be checked by the speech therapist and a native Arabic speaker.
- **Pictogram licences**: the check was done from the published licences, not by a lawyer. Seven
  points to show a lawyer are listed in `docs/PICTOGRAM-LICENSES.md` (app stores and CC BY-SA,
  Tawasol's contradictory licence, trademarks…). **Tawasol** (Arabic symbols) can be added once
  Mada confirms its licence in writing.

