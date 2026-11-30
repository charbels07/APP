# Security of Daleth AAC

Written in plain words, for someone who is not a security specialist. It says what the app
protects, what was checked in November 2026, what was fixed, **what only you can do in the
dashboards**, and what is still to do before families use it for real.

## 1. What "security" means here

Only the right person can see or change each thing.

| What we protect | Why it matters |
|---|---|
| A child's profile (name, age, words, photos, how the child uses the app) | It is about a child, and about a disability. |
| Therapists' diplomas and identity papers | Identity documents are what thieves look for. |
| Accounts | Nobody should be able to enter someone else's. |
| The back office | It opens certificates and shows figures: your team only. |
| Your keys | Someone using your key reaches the data or spends your money (the AI key, if the AI is ever turned on: it is switched off today). |

An attacker has five doors to try: **the database**, **the sign-in**, **the keys**, **the app on
the tablet**, **the website and its libraries**. The review went through each one.

## 2. What protects the app (and where)

| Protection | In simple words | Where |
|---|---|---|
| Row-level security | The database checks every row: "is this person the parent, on the team, or nobody?" | `supabase/migrations/` |
| Functions with their own checks | Anything delicate (join a team, link a tablet, decide a certificate) goes through a function that checks the caller first | same |
| Nothing for visitors | Someone who is not signed in cannot call any function or read any table | `…_security.sql` §13 |
| Private files | Documents and photos are in private folders, one per person or per child | `…_storage.sql`, `…_security.sql` §10 |
| Keys | The app only holds the public key. The powerful keys are never in the code (checked: nothing in the whole history) | `.env` (not on GitHub) |
| Browser protections | The website (support pages and the testers' web version) only runs its own code and only talks to its own server (Supabase) | `public/_headers` |
| Guards in the app | Links, imported boards and other people's changes are cleaned before the app uses them | `src/lib/safety.ts` |

## 3. What the review found and what was done

Each line was confirmed (read in the code, or replayed on a throw-away copy of the database),
then fixed, then covered by an automatic test.

### Serious

| Problem | Fix |
|---|---|
| The code to link a tablet was 6 digits with unlimited tries: a program could guess one and get parent rights. | 8 letters and digits from a strong random source; one code at a time; 5 wrong tries then a pause; the family gets a notice each time a device is linked. |
| Someone with only the "invite" right could invite themselves as a parent. A connection request could carry a hidden "acts as a parent" right. A removed member could come back with an old invitation. | An invitation gives at most what its author holds. A request never carries the family's rights and approving it never makes someone a parent. Removing someone cancels their invitations. Invitations last 30 days. |
| A professional could skip the verification by changing the account from "professional" to "parent". | Nobody can change their own account type any more. |
| A link on a card could be anything, including a link that runs code in the website. Links arrived with boards shared by other people. | Only web pages (https) and known apps. A link never travels with a shared board, an imported file or a proposal. The banner shows where a link goes. |
| After "Sign out", the child's whole copy (name, words, caregiver code) stayed in the browser. | Signing out sends what was not sent, then really erases it; an open board can no longer write it back. A choice also erases photos and recordings (shared computer). |
| Caregiver code: 1234 for everyone, shown on the keypad of the real app, unlimited tries. | No hint anywhere and no code to know beforehand: the first time, the person chooses the code (typed twice). 3 wrong tries without waiting, then a pause that grows step by step (10 s, 30 s, 1, 2, 5 minutes); the count starts again 10 minutes after the last wrong code. |
| A team member with editing rights could turn on "record sentences" or "share statistics". | These two choices and the caregiver code can only be changed by the family, in the database and in the app. |
| Any throw-away sign-in could use the AI helper (40 calls a day each) at your cost. | The helper is for people who look after a child here, with a ceiling for the whole service each day. (The AI is switched off: `caa-ai` is not deployed, owner's decision of November 2026.) |

### Medium

| Problem | Fix |
|---|---|
| The website sent no browser protections. | `public/_headers` (Cloudflare adds them): own scripts only, cannot be shown inside another site, camera and microphone for the app only. Since pictures searched on the internet were removed (November 2026), the website only talks to its own server: two outside sites were taken off the list of allowed addresses. |
| Uploaded documents had no size or type limit; a tablet sign-in could upload. | Pictures or PDF, 10 MB, 20 files, real accounts only. A document removed from the list, and all documents when an account is deleted, are deleted from the storage too. |
| Back-office figures could show groups of fewer than 5 (one week, one platform, one choice), counted children instead of families, and included a setting of families who did not agree to share. | Every figure from children needs 5 children **of 5 families**; a week, platform or choice under 5 is left out; sharing families only. |
| A use-only tablet could write the history or overwrite figures; one odd value broke the back-office page; free text could travel inside figures. | History is written by people who can edit. Figures keep numbers and six known places only; an odd value counts as 0. |
| Notes could be rewritten or deleted by anyone allowed to see the data; signatures came from the app. | A note is changed by its author or the family; the database writes the signature. |
| A material shared "to edit" could be taken by the other person. | Content can change, the owner cannot. |
| Signing out without internet did not sign out. | The device forgets the session even offline. |
| A build made without the server's address silently became the demo. | Such a build shows "not connected" instead. The demo is asked for on purpose (`EXPO_PUBLIC_APP_MODE=demo`). |
| The print page was built from the profile without cleaning two values. | Cleaned, and the print page cannot run scripts. |
| The instructions said to turn "Confirm email" off on the real project to run a test. | Tests run on a second project. Never turn it off on the real one. |

### Small

Functions that answered a caller with no account; proposals reopened after a decision; device
names overwritten; no limits on sizes and numbers; a table export that could become a
spreadsheet formula; picture links that were not https; Android copying the app's data into
device backups. All fixed.

### Added later: a professional prepares a child's profile (November 2026)

A therapist can create a child's profile before the family has an account, then hand it over with
a code. The rules, all decided by the database (`20261115000000_pro_profiles.sql`):

| Risk | Rule |
|---|---|
| Anyone could call themselves a therapist and create children's profiles. | Only a professional whose certificate was accepted; one who is no longer accepted loses the profiles they created too (suspended, not erased). |
| A professional could record or share a child's use without the parents. | Recording and sharing are forced off at creation and cannot be turned on while a professional owns the profile. They are the parents' choices, after the hand-over. |
| The profile could be handed to the wrong person. | Only with the code the owner wrote for the parents, only to a *parent* account (not another professional, not a tablet). A team member cannot write that code. The app warns the therapist to give it to the parents only; a new code cancels the old one. |
| The therapist would keep the parents' rights or the caregiver code. | After the hand-over the therapist is an ordinary team member (edits the board, does not see the progress data unless the family allows it, cannot delete the profile), their other invitations are cancelled, and the caregiver code goes back to "not chosen" so the family chooses its own. |

One deliberate relaxation: in the professional workspace, on the professional's own account, the
family's caregiver code is no longer asked to prepare changes. That code keeps the *child* out of
the tools on the child's tablet; a signed-in professional's changes are still checked one by one
by the database (proposal, direct edit or refusal, according to the rights the family gave).

### Added later: a forgotten caregiver code (November 2026)

"Forgot the code?" on the keypad lets the family choose a new code only after proving it is the
account's owner: with the account's password (checked by signing in again as that same account,
with its own address: `checkPassword`), or by holding the account's mailbox or phone: a code is
sent there (the password-reset code) and checked by Supabase without changing the password. The rule for who may change the code does not move: only the family
or a team manager, as before (`save_profile` refuses anyone else); a linked tablet has no mailbox and
is told to do it from a parent's device. A child cannot use it: it needs the parent's password or e-mail. The proof is checked on the device
(the database cannot tell who holds the tablet); that is enough, because the code only ever kept
the adults' tools from a child's hands, and the account itself downloads the profile the code is in.

### Added later: what a child can reach (gap review, batch 2, 22 November 2026)

Found by the review of 21–22 November, corrected in the app (no database change):

| Problem | Fix |
|---|---|
| The first "choose a code" keypad could be closed, and was skipped when the person's rights took more than 4 seconds: a family's board could stay without a code, and the first person to press "Caregiver" (the child) chose it. | At the first opening after the set-up the keypad comes by itself for who decides for the child and cannot be closed (no cross, no Escape); it waits for the rights, which are asked again until they arrive. The bar and Help stay usable. On a board already in use that still has no code, nothing covers the board (the child may be the one opening it); "Caregiver" then asks the account's password or an e-mailed code before a code can be chosen, and a tablet linked with a code never chooses it. |
| While no code was chosen, "1234" opened caregiver mode on every device that may not choose the code (a linked tablet, a team member). | No code opens anything while none is chosen. Those devices get a sentence instead of a keypad: the code is chosen on a parent's device. |
| A professional whose access was "use" only was asked the family's code (which is in the profile she received), saw it in Settings → Code and data, and "Settings" beside the child opened with no code. | She is always asked her own code, whatever the family lets her do; the family's code is never shown on a board opened from a professional's workspace. "Forgot the code?" chooses again without proof only on the try-it preview. (The server still sends the code inside the profile: batch 3.) |
| Timer → "Add a picture" → "Create a new word" gave the camera, the photo library and the recorder without the code. | Choosing an existing word stays open to the child; creating one asks the code. |
| "Write to model": anyone could record a demonstration or delete one. | Both ask the code; showing a sentence on the board stays open. |
| Caregiver mode stayed on until someone turned it off. | It turns itself off after 5 minutes without a touch and when the app goes to the background (the tab is hidden); the adults' panels close with it and the board is directly usable. Settings changed and not saved are kept and found again in Settings. |
| During the pause after wrong codes, "Wrong code" hid the countdown. | The countdown is shown for the whole pause. |

Tried in a real browser on the demonstration build (a family's board, a linked "use only" tablet, a
professional with "use" access, a board already in use without a code). Not tried on a tablet: see the hand-test list of the gap review.

### Added later: holes in the database's rules (gap review, batch 3, 22 November 2026)

Found by the same review; each is closed in the database (`20261122000000_gap_batch3.sql`) and
replayed as its attack by `supabase/tests/gap3_scenario.sql`:

| Problem | Fix |
|---|---|
| While a professional owned a profile, a tablet she linked with full access could turn recording and sharing on: days were stored with no parent's consent. | While a professional owns a profile nobody turns them on and nothing is stored, whoever asks. What had been stored for such profiles is erased by the file. |
| When the parents took a profile over, the tablets the professional had linked, her waiting codes and invitations, and the rights she had given stayed. | The hand-over ends them: codes, waiting invitations and requests, linked tablets; nobody keeps a right that is the family's; the parents get a notice naming who is on the team. |
| Someone removed from a team came back with an invitation that was still waiting (written for them, or by them), or with a tablet code they had made. | One way out for everybody (`remove_from_team`): those invitations and codes end with the access. Nobody answers their own invitation; an access with an end date is not made longer by an invitation that already waited; a tablet cannot accept an invitation; a request cannot ask to be a parent or a tablet. |
| A tablet linked with full access was a full parent for the database: it could remove the other parent, change rights, approve requests, read the team's addresses, erase the follow-up, renew the family's connection code. | The team is run by the family signed in as itself (`manages_team`). Such a tablet keeps what its screens show: the board, its settings, the devices (it removes other tablets only) and "use only" codes. |
| The family's caregiver code travelled inside the profile to every team member, professionals included. | The profile is read through `read_profile`, which leaves the code out for a professional (a "pro" account, a therapist or teacher on the team); the content can no longer be read from the table directly; a code she sends is ignored. She is asked her own code. |
| A professional whose acceptance was withdrawn still downloaded the profiles she had created; a removed member's download still held what the child said. | "Download all my data" gives a professional's profiles only while her acceptance stands, and an observation only while the person may still read that child's follow-up. |
| Two-step sign-in did not cover a professional's own documents. | Reading, adding and deleting them need the code typed, like everything else. |
| Figures: the weekly e-mail tested 5 children, not 5 families, and wrote the exact number below 5; "boards used", "devices seen" and the like were counted over all families; "3 children share" was shown as a number. | Plain totals (accounts, profiles, linked devices, teams) for all families. Everything about use: consenting families only, from 5 children of 5 families; a group of 1 to 4 is never a number (the screens write "fewer than 5"). |
| A team member could save a day of follow-up under the child's tablet's name, replacing the tablet's day. | A day is saved by the device it belongs to; the device's name inside the day is the server's. |
| Reading the follow-up without the right gave "nothing" (empty charts) instead of "no"; an observation could be moved to another child, or changed by any member who sees the follow-up; three of its free texts were not sealed. | "forbidden" is said; an observation stays with its child and is changed by its author or the family; the situation, the partner and the result are sealed like the child's words and the note. |
| A person without a name was shown to the team by their e-mail address. | "—". |
| A tablet's code typed from a person's account made that person a manager; a tablet could take over a parent's device row; a professional who may invite could invite an account that receives the code. | A tablet's code works on a tablet's own sign-in only; a device passes between people, never to or from a tablet; a professional invites therapists and teachers only and links no tablet on a family's profile. |
| Missing ceilings: materials per person, the size of an account's preferences and name, changes written to the history, revisions of a proposal, devices saying "I am here". A material could be tied to any child's profile. Old counters were cleaned only now and then; unanswered invitations never. | Ceilings added; a material is tied to a child of one's own teams; the nightly job cleans the counters and erases an unanswered invitation after 60 days. |

Not changed: the daily ceiling of the AI helper waits until the AI is turned on.

### Added later: people and rights (gap review, batch 4, 22 November 2026)

Closed in the database (`20261122000100_gap_batch4.sql`), replayed as attacks by
`supabase/tests/gap4_scenario.sql`, mirrored by the demo server (`gapBatch4.test.ts`):

| Problem | Fix |
|---|---|
| Any co-manager could give the family's rights ("manager") to anyone, and change their own access; nothing in the app set it, so a second parent did not exist. | "Acts as a parent" is the owner's switch only (`update_member`), after a fresh proof, for a family's account only; nobody changes their own access; someone who acts as a parent is changed or removed by the owner only (also through `cancel_invitation`). An invitation never carries it. |
| "Manage devices and rights" was read by no rule. | Wired (`manages_devices`): the person sees the child's devices and removes the child's tablets; linking a tablet stays the family's (a tablet she linked would outlive her access). A person's own phone is removed by that person or the owner, never by a co-parent. |
| Deleting the owner's account erased every child's profile it owned at once, for the whole team, with no word. | `delete_account(p_erase)` refuses (`profiles_left`) while the account owns a profile the person did not see named and agree to erase; the screen offers to hand the child to the other parent first (`offer_profile`, accepted with that parent's consent); the rest of the team is told. The person's files are deleted by the purge queue, after the proof (no longer by the app before it). |
| A therapist or a teacher could be on a team with a family's account, or with a professional account not yet accepted. | Both roles need a professional account accepted by the app's team (`member_cleared`, `cleared_to_join`); those already on a team wait (the family sees it, and may give another role); a family's address is refused when invited as such. A place for "has paid" is ready (`pro_paid`, open for everyone today). |
| Nobody could leave a team; a professional refused once could not ask again (no way back from the refusal). | `leave_team`; `ask_again` (a week after the refusal at the earliest, no more after three refusals in six months). |
| The child's name and age could not be changed from the app. | `update_child`: the account that owns the profile, signed in as itself; the waiting invitations show the new name. |

An independent review of the first version found three holes, closed before it went live: another
co-parent could take a profile offered to someone else (he can read the offer's code); a "parent"
invitation left waiting from an earlier version made its taker the owner; a request left waiting could be
approved over someone who acts as a parent, changing their place. Also corrected: a member who manages
devices could link a tablet that outlived her removal (she links none now); "Ask again" could be repeated
for ever by cancelling one's own requests (every request counts now); a co-parent could remove the owner's
own phone; an offer stayed alive after its person stopped acting as a parent; taking a profile did not
need the two-step code; old rows holding the family's rights without being a parent are corrected by the
file.

### Added later: "Keep me logged in" (November 2026)

On the log-in and sign-up forms. Ticked (the default, right for the family's own tablet or
phone), the session is kept on the device. Not ticked (a shared or borrowed computer), the
session is never written on the device: it lives for the visit only and is gone when the tab or
the app is closed; the children's copies kept on that device are erased the next time the app
opens. A tablet linked with a code always stays connected.

### Added later: Settings and the child lock in the board's bar (November 2026)

Both buttons open the caregiver code keypad first (same code, same pauses after wrong tries);
nothing of the settings is shown before the code is right, and the board does not switch to
caregiver mode behind them.

The accounts of the app's team also get a "Back office" button there (and in the professional
workspace). The button is only shown to accounts the database lists as team; showing or hiding it
changes nothing to who may read the back office (`is_admin()` decides).

**The team is never asked the caregiver code** (the owner's decision, November 2026): on a board
opened with a team account, caregiver mode, the settings, "Lock the screen" and the back office open
at once. The caregiver code only ever protected against a child's hands, not against a person with
the account, so nothing new can be read by someone who is not in the team. But a tablet signed in
with a team account must not be handed to a child: one tap opens the back office, where the
professionals' certificates are. Use an ordinary family account on any tablet a child uses.

### Added later: e-mails to the app's team (November 2026)

The database writes the messages (a professional applied; the figures of the week) and a server
function sends them. What keeps it safe:

- the tables `team_mail` and `team_mail_config`, and every `team_mail_*` function, are closed to
  the app (signed in or not): they cannot be read, written, sent or pointed somewhere else;
- the function is called by the database only, which shows a key it made itself; the key is
  checked **by the database** (`team_mail_take`), and it can only ever be shown to the project's
  own `…supabase.co/functions/v1/caa-mail` address;
- the function cannot choose what is sent or to whom: subject and text come from the database,
  the address is a secret of the function;
- the request e-mail gives the professional's name, profession and country (the owner asked for
  the name: it sits in the team's mailbox, so that mailbox needs two-step sign-in); never a
  document, an address or a phone number, and no name in the subject;
- the weekly figures hold counts only: no name, no word, no sentence; the use of the boards
  follows the back-office rule (consenting families, 5 children or more);
- one e-mail a day for the same professional, 30 a day in all; a failure never blocks the request.

`supabase/tests/team_mail_scenario.sql` plays each of these.

### Added later: figures for the team, technical problems, requests (November 2026)

The back office can now show how the features are used and which technical problems happen
(`supabase/migrations/20261117000000_product.sql`, `src/lib/product.ts`). What keeps it safe:

- **the family's agreement, checked by the database**: `save_feature_day` and `report_problems`
  refuse a child whose family did not turn on "Help improve the app" *and* agree to the list that
  mentions these counters (`shareTerms` 2 at first, 3 since the "seen" and speed counters of
  18 November: `product_terms()`). An older agreement is not enough. Only the family can
  change it (`guard_share_terms`), and a new profile cannot arrive "already agreed";
- **known names and numbers only**: a counter has one of 61 names (30 at first; 31 "seen" and speed
  counters added on 18 November) and a whole number; a problem
  has a kind, an error type, a screen and a system from fixed lists, a version, and a place in
  the code as digits. Anything else is dropped by the database, so no text can travel
  (the error's message is never even read by the app);
- **not from professionals or the team**: their accounts are refused;
- **problems belong to nobody**: the table `error_counts` has no column for a child, an account
  or a device;
- **nothing shown under 5 children of 5 families**, and a group of 1 to 4 children is never given
  as a number (`admin_product`);
- **withdrawal erases**: turning sharing off deletes the child's counters (trigger
  `forget_product`); everything is deleted after 180 days;
- **votes**: one per account, not from a child's tablet; only the team adds or hides an idea, and
  that is written in the team's history;
- the tables are closed to the app; every `admin_` function checks `is_admin()`.

`supabase/tests/product_scenario.sql` plays each of these.

**To confirm with a lawyer or a data-protection officer** (this review is technical, not legal):

1. A written privacy policy that lists these counters, the technical problems and the messages,
   why they are collected, for how long, where they are stored, and how to ask for access or
   deletion. The texts in the app are explanations, not a legal policy.
2. The wording of the agreement. A child's use of a communication aid can be read as
   information about a disability (a "special category" under the GDPR): the consent may need to
   be explicit in a stricter sense, and it must come from a parent.
3. Whether an impact assessment (DPIA) is required: children plus health-related data usually
   means yes.
4. Where the data lives: the region of the Supabase project, and the contracts with the
   services used (Supabase, Cloudflare, the mailbox that sends the codes).
5. The laws of the countries where families live outside the EU (Lebanon, Saudi Arabia, Jordan…).
6. Until they are added up, the counters are personal data (they are stored per child): the
   "5 children" rule protects what the team sees, it is not a legal proof of anonymity.
7. Messages written to the team carry a name and an e-mail address: who answers access and
   deletion requests, and how long they are kept.

### Added later: second round (18 November 2026)

The items of the honest list below (§5) that could be built without a store build or a key are
built, each with its attack replayed by `npm run test:db`:

| What | How it protects | Where |
|---|---|---|
| **Two-step sign-in** (a 6-digit code from an authenticator app) | Offered to everyone (Settings → Account → My account), **required for the back office**: `is_admin()` now also needs the code typed in this session ("aal2"). Once a person turns it on, the database shows nothing of the children until the code is typed (`mfa_ok` in `access_of`, `owns_profile`, `list_profiles`, plus a "restrictive" rule on every table). A stolen password alone opens nothing. | `…20261118000000_security_2.sql`, `src/ui/TwoStep.tsx` |
| **A fresh proof before what cannot be undone** | Deleting the account or a child's profile, linking a device with **full access**, downloading all the data: the database asks for a sign-in, a password, an e-mailed code or an authenticator code from the last 10 minutes (`fresh_proof`). A borrowed, unlocked phone cannot do these. A linked tablet never can. | same, `src/ui/ProveItsYou.tsx` |
| **Team members no longer read each other's e-mail, nor the family's connection code** | Column rights: the address only for the family, the team's managers and the person themself (`list_members`); the family code only through `connection_code()` (managers). | same |
| **The session in the iOS Keychain / Android Keystore** | On phones and tablets the sign-in session is in the system's secure storage, readable after the first unlock, never copied to another device. A copy of the app's files holds no usable session. | `src/lib/deviceVault.ts` |
| **Files deleted by the server** | When an account, a child's profile or a professional's document is erased, the database queues its files and the server function `caa-purge` deletes them with the server's key, whatever the device did. | `…20261118000100_storage_purge.sql`, `supabase/functions/caa-purge` |
| **Nothing disappears by one mistake** | A deleted child's profile stays 30 days in the family's bin (hidden from everybody), then is erased with its files. The server keeps copies of the board (weekly, before a big change, by hand; 10 per child) that the family puts back in one touch. | `…20261118000200_bin_snapshots.sql` |
| **The parent's consent kept as a record** | Before a family creates a child's profile, or takes over one a professional prepared, the parent ticks a statement; the database keeps who, when and which text version, and refuses the profile without it. | `…20261118000500_privacy.sql`, `src/lib/consent.ts` |
| **Data kept no longer than needed** | Every night: follow-up 24 months (the children's sentences 12), history 24 months, notices 12 months, messages to the team 3 years, the team's log 5 years. Inactive accounts are counted for the team (Back office → Security), not deleted. | same |
| **The children's sentences and the adults' notes sealed** | The sentences a child said (follow-up level "sentences") and the observations' texts are encrypted in the database (pgcrypto) with a key kept in Supabase Vault: a dump or a backup file holds them unreadable. They are read back only through `usage_of` and `list_observations`, which check who may see them; the sealed columns cannot be read or written from the app. | `…20261118000500_privacy.sql` §0 |
| **"Download all my data"** | One file with everything the server keeps about the account and its children (GDPR access and portability), after a fresh proof. | same, `src/ui/settings/DownloadMyData.tsx` |
| **Dictation on the device** | When the language is installed for it, dictation runs on the device and no audio leaves it; otherwise a line says that Apple's or Google's service hears the sentence. | `src/ui/VoiceButton.tsx` |
| **A server error is not a sign-out** | A server that cannot answer (down, paused, overloaded) no longer makes the app erase the child's copy: only a clear "this session does not exist" signs out. | `src/backend/supabase.ts`, `src/state/Session.tsx` |
| **A child's photos and recordings copied through the account** | Private bucket `profile-media`, one folder per child, read only by the child's team through a 5-minute download address (never the back office). Only people who may change the board send, and since batch 5 someone who may only propose (100 files and 20 MB per child in 30 days at most); a use-only tablet, a stranger, a removed member, an unverified professional are refused; only the names the app makes, only pictures and sounds of the type the name says (checked again after the storage server measured the file), 2 MB per picture, 3 MB per sound, 1,500 files and 150 MB per child (a per-child lock), 1,000 files per person per day; removing stays with the managers, and a file no board uses is removed only 30 days after it was sent and when nothing points to it (`media_in_use`, batch 5). Files of an erased profile or account are deleted by `caa-purge`. | `…20261118000300_media_sync.sql`, `supabase/tests/media_scenario.sql`, `src/state/mediaSync.ts` |
| **Notifications outside the app** | The database decides who is told what and words it (never a child's name, word or sentence); the server function `caa-push` only delivers, and only to the browsers' own notification services (an address anywhere else is refused twice: database and function). Each message is encrypted for one browser; the signing key's private half is sealed. The app can read neither the devices, the queue nor the "last opened" moment; a child's tablet cannot register. | `…20261120000000_push.sql`, `supabase/functions/caa-push`, attacks in `supabase/tests/push_scenario.sql` |
| **Links out of the app behind the code** | On the tablet apps, a pictogram that opens another app (YouTube…) first asks the caregiver code (store rules for children's apps). | `src/lib/appLinks.ts` |

What these need on the server is in §4 ("After the update of 18 November 2026").

### Added later: payment (26 November 2026)

| What | How it protects | Where |
|---|---|---|
| **Who paid is the stores' word, never the app's** | Purchases are written only by the server function `caa-billing` (with the server's key: `billing_record`), from RevenueCat's own records: its webhook (checked by a shared secret, compared in constant time) or the app's "read me again", which only looks up the signed-in person's own account (a tablet, a stranger's token: refused). The app can neither call `billing_record` nor read `billing_entitlements`. | `…20261126000000_billing.sql`, `supabase/functions/caa-billing`, attacks in `supabase/tests/billing_scenario.sql` |
| **An unpaid board is refused by the database** | While paused or frozen, triggers refuse a person's changes to the board, follow-up, observations, invitations, new members, tablet codes and copies by hand, and `can_send_media` refuses photos and recordings. Never reading, the child's voice, leaving, deleting, "Download all my data" or handing the child to the other parent. Only the owner switches payment on or off (`billing_go_live`, `billing_stop`: not callable from the app). | same |

## 4. What only you can do

### After the update of 22 November 2026 (5 minutes)

Once the new version of the app is published, run `20261122000000_gap_batch3.sql` in Supabase →
SQL Editor ("Success"), then `20261122000100_gap_batch4.sql` (people and rights) and
`20261122000200_gap_batch5.sql` (files kept 30 days). `supabase/check-migrations.sql` says which
files are still to run. Until
it runs the app works as before, with the holes listed in §3 (batch 3) still open. Run it after
the app is published, not before: an app that was not updated reads the profile the old way,
which this file closes (a page left open on the old version shows the board from the device
until it is reloaded).

### After the update of 18 November 2026 (about 20 minutes)

1. **Run the new database files**, in this order, in Supabase → SQL Editor (each answers "Success"):
   `20261118000000_security_2.sql`, `20261118000100_storage_purge.sql`,
   `20261118000200_bin_snapshots.sql`, then the other `20261118…` files in the order of their
   names. Until they run, the app keeps working with the older rules (it falls back), but the new
   protections are not active on the server.
2. **Deploy the function `caa-purge`** exactly like `caa-mail` (supabase/README.md §11), with
   *Verify JWT* turned **off** (`supabase/config.toml` says it for the command line). It uses the
   connection already made for the team's e-mails.
3. **Turn on two-step sign-in for every team account**: sign in to the app with it; the back
   office now shows "Turn on" first (Settings → Account → My account works too). Keep the
   authenticator on a phone that is not shared. A lost phone: Supabase → Authentication → Users →
   the person → remove the factor, after checking it is them.
4. Check that **TOTP** is enabled in Authentication → Multi-Factor (it is by default).


### Now (10 minutes)

1. **Wait for Cloudflare** to rebuild the site after this change (Workers & Pages → your
   project → Deployments: the last one is green).
2. **Run the new database file.** Supabase → SQL Editor → New query → paste the whole content of
   `supabase/migrations/20261114000000_security.sql` → Run. It answers "Success. No rows
   returned". Do it right after step 1: the new app and the new rules go together.
3. **Turn on 2-step verification** on the four accounts that can open everything: Supabase,
   GitHub, Cloudflare, and the Google account that owns the Google sign-in project. This is the
   most useful thing on this page: whoever enters your Supabase account sees every child.

### This week (Supabase dashboard)

Names move a little between versions of the dashboard; look for the nearest wording.

| Where | What | Why |
|---|---|---|
| Authentication → Sign In / Providers → Email | Minimum password length **8** (the app already asks for 8). "Confirm email" stays **on**. Turn on "Secure email change" and "Secure password change" if shown. | The server is the one that really enforces it. |
| same page | "Prevent use of leaked passwords", if your plan shows it | Refuses passwords known from leaks. |
| Authentication → URL Configuration | Site URL = your site's address. Redirect URLs: only your site's address and `empowercommunication://**`. Remove anything else (old `caa://` lines, wide `*`). | A sign-in can only come back to your app. |
| Authentication → Rate Limits | Leave the defaults; do not raise "anonymous sign-ins". | Limits robots creating sessions. |
| Advisors → Security Advisor | Open it and send me what it lists. | Supabase's own checklist for your project. |
| Project Settings → Database → backups | Before real families: a plan with daily backups. | The free plan keeps none. |

### GitHub and Google

- GitHub → the repository → Settings → Code security: turn on **secret scanning**, **push
  protection** and **Dependabot alerts**.
- Google Cloud → the sign-in project → "Audience": publish it before real families sign in
  (already on your list).

### Habits

- A key or password pasted in a chat, an e-mail or a screenshot is considered lost: make a new one.
- Team accounts for the back office: one per person, never shared, removed when someone leaves
  (`delete from admins where …`).
- When a therapist's certificate is refused or withdrawn, their access stops by itself.

## 5. Not done yet (honest list)

| What | Why it waits |
|---|---|
| A robot check (CAPTCHA) on sign-up and on tablet sign-ins | Needs a Cloudflare Turnstile key, and on the store apps a web view (native module) or the stores' own checks (App Attest, Play Integrity): to do with the first store builds. Supabase's rate limits and the confirmed e-mail hold meanwhile. |
| "Has this e-mail an account?" can still be learned by inviting or sharing | Limited to 30 invitations and 40 shares a day; hiding it fully changes how sharing answers. |
| A full-access device is active as soon as its code is typed | Making the code now asks a fresh proof of the parent (above), which removes the main risk (a borrowed phone). A confirmation on the parent's screen remains possible later. |
| A test by a security professional, and the legal side (privacy policy, DPIA, contracts) | Before selling: drafts are in `docs/legal/`, to be completed by a lawyer; an outside test is worth its price for an app about children. |

## 6. How it stays checked

| Command | What it proves |
|---|---|
| `npm run test:db` | 16 scenarios, 493 checks on 23 November 2026, on a throw-away database with the 23 migration files: the normal story, then **every attack of this review, which must fail**, then the hand-over of a profile created by a professional, the e-mails to the team, the figures for the team, the problems and the votes, then the second round: two-step sign-in, fresh proofs, hidden addresses, the purge queue, the bin and the copies, consent, retention, sealed sentences, the full export, photos and recordings, notifications, and the holes of the gap review (batches 3, 4 and 5). The same runs on GitHub at every change (`.github/workflows/checks.yml`). |
| `npm test` | About 600 tests in 62 files (23 November 2026); `security.test.ts` covers links, other people's changes, what stays on the device, the print page, the website protections. |
| `npm audit` | Known flaws in libraries. On 23 November 2026: none in what ships to families; `npm audit --omit=dev` lists 4 medium ones, all in Expo's build tools (`@expo/cli`, `@expo/fingerprint`, `glob`, `minimatch`); 22 medium in all with the development tools. |
| `npm run test:a11y` | The screens still pass the accessibility scan after these changes. |

When a database rule changes, add the attack to `supabase/tests/security_scenario.sql` first,
see it succeed, then fix it and see it fail.
