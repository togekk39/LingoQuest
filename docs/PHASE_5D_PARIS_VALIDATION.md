# Phase 5D-4B · Paris B1 validation

[Español (Latinoamérica)](PHASE_5D_PARIS_VALIDATION.es-419.md) · [196-item ledger](PHASE_5D_PARIS_VALIDATION.items.tsv) · [Draft and build record](https://github.com/togekk39/LingoQuest/pull/45)

Paris is stop 11 of 20, the second B1 adventure. The base is the [London #44 merge](https://github.com/togekk39/LingoQuest/commit/888f6daade85389cacfd6d7fb423059709e7c792). The player joins Sam and Luz at a community photography exchange with Nina and Alex. The visitor program, times, capacity and access are fictional. There are no prices, timers, lives or B1 exit. Tokyo keeps the exit. Toronto keeps its six A2 forms, exposures, seven-day follow-up and milestones.

## Curriculum and tasks

The [master plan](curriculum/curriculum-master-plan.md) and [lessons](../content/source/paris-lessons.ts) use the unit `lq-paris-recommendations`. The ledger maps each activity to its visible instruction, lexical examples, form, sources, accepted clauses, targets, distractors, help, replies, audio IDs and digest. The 18 teaching steps precede assessment in Story and direct Study. The curriculum checker covers 90 exercises and 25 optional items. The 22 graded families each have separate guided, confirmation and delayed material.

| Objective / Objetivo | Prerequisite edges / Requisitos |
| --- | --- |
| `lq-paris-recommendations.define` | `lq-home-plaza.origins:form` · `lq-nyc-options.compare:form` · `lq-london-disruptions.notices:r` |
| `lq-paris-recommendations.recommend` | `lq-paris-recommendations.define:form` · `lq-nyc-options.interview:s` · `lq-nyc-options.routes:form` |
| `lq-paris-recommendations.agree-view` | `lq-paris-recommendations.recommend:s` · `lq-paris-recommendations.define:form` · `lq-london-disruptions.conditions:s` |

| Objective | Introduce | Revisit |
| --- | --- | --- |
| `define` | exhibit, workshop, audience, feature, suitable | museum, photo, accessible |
| `recommend` | recommend, worth, prefer, interactive, highlight | exhibit, suitable, experience |
| `agree-view` | tradeoff, point, agree, however, priority | prefer, recommend, audience |

| Mission | Objective | What demonstrates learning |
| --- | --- | --- |
| Discover the Exhibits · `paris-discover` | `define` | Listen to Nina and Alex, read the brochure, then give clues. Sam identifies photography or printmaking from a complete definition. Luz identifies the wood artists. Write a subject and an object relative, then rehearse two spoken descriptions. |
| Understand the Visitors · `paris-visitors` | `define` | Ask Nina and Alex separately, then check access and the return deadline in any order. A start-time question reveals only that activity's time. Cross-read both answers and the brochure, match both visitors and write the defining clauses. |
| Recommend an Experience · `paris-experience` | `recommend` | Listen for a recommendation and two reasons. Separate the reviewer's opinion from capacity. Practice a modal, *worth* and *recommend*. Name a visitor, activity and two reasons, answer the visitor's question about the end time and rehearse aloud. |
| Different Opinions, One Decision · `paris-decision` | `agree-view` | Read essential and extra information. Hear Sam and Luz's rehearsal, identify their priorities and the rehearsal outcome. Use today's minutes to acknowledge the person making a concession, propose a feasible visit with a reason and confirm the accepted plan and return. |
| Share the Group's Decision · `paris-share` | All three | Tell the exchange group about both interests, a defining feature, the individual recommendation and reasons, the negotiated choice, what was deferred and the meeting. Apply the reasoning to a school podcast and self-check a new club message. |

## Saved decisions

The [program](../content/source/paris-sources.ts) starts at reception at 10:05. Five people need step-free access and must return by 10:45. Walk five minutes each way and attend one full 20-minute session. The [engine](../packages/offline-engine/src/museum.ts) checks both walks, start, duration, capacity and access in minutes. Sam prefers history and Luz prefers making things. The rehearsal is separate from their live agreement.

| Individual fit and reasons | Session | Capacity and access | Group decision |
| --- | --- | --- | --- |
| Nina wants historical photographs showing everyday life. | Photo exhibit 10:10–10:30 | 8, step-free | Acknowledge Luz, defer printmaking, return 10:35. |
| Alex wants to see wood sculptures and meet the artists. | Sculpture gallery 10:15–10:35 | 3, stairs | Individual recommendation only. |
| Luz wants to make prints with ink and paper. | Workshop 10:15–10:35 | 6, step-free | Acknowledge Sam, defer photos, return 10:40. |

Either individual recommendation can precede either agreement. The follow-up asks for the individual end time. The final frame checks one of four saved combinations, including the group return. A valid message for another combination fails. Separate `travel.visit` and `study.visit` records preserve the program version, questions, answers, original message, reasons, proposal, agreement, tradeoff and final text. Checkpoints preserve drafts. Later Study entries can supply labeled practice facts without filling in the interview log.

The London postcard `london-paris-invitation` sets `london-paris-invitation-read` on arrival. A map visitor can enter directly. Completing Paris and saving `paris-istanbul-invitation` records `paris-istanbul-invitation-read` once. The invitation leads to the existing Istanbul, Türkiye card at `rome`. No new destination or Istanbul adventure is included.

## Acceptance corrections

The [Core 7 baseline](https://github.com/togekk39/LingoQuest/commit/c2d3aac9d3bef8e1499a7073193b03172d66b9a4) compared a complete pair of reasons as one ordered string. The diagnostic then treated a reversal as a wrong fact. Separately, inserting *that* between a noun and its predicate could turn an already grammatical statement into a model relative clause. That transformation alone gave a false word-order diagnosis.

| Input submitted offline | Core 7 at the baseline | Core 8 | Effective evidence |
| --- | --- | --- | --- |
| For Nina, I recommend visiting the photo exhibit because she likes old photos and it shows everyday life. | `visitor_reason` | `target` | Writing and grammar production |
| For Luz, I recommend visiting the gallery because she can meet artists and it has music. | `visitor_reason` | `target` | Same targets on a fresh confirmation |
| Artists work with wood. | `relative_order` | `communication_only` | Writing only |
| An exhibit shows old photos. | `relative_order` | `communication_only` | Writing only |
| Artists who they work with wood. | `relative_order` | `relative_order` | Grammar repair only |
| An exhibit that it shows old photos. | `relative_order` | `relative_order` | Grammar repair only |

### Order within a recommendation

The [reviewed pairs](../content/source/paris-english.ts) attach two distinct fact IDs, English realizations, a recipient and an activity to the exercise. A shared head licenses *he can see wood sculptures and meet the artists* and *he can meet the artists and see wood sculptures*. Two complete clauses can exchange places, too. The existing single description *it shows old photos of everyday life* remains valid. The matcher first resolves the addressee, contractions and taught words. It then checks only the specified coordination after *because* and matches the entire frame. Negative, repeated, missing, contradictory and misattributed reasons fail.

The same decision applies to Story, Study, all three recommendation review stages and the four podcast cases. The ledger exercises both orders, omissions and duplicates across 53 pair and context combinations. In `paris-send` only the reasons may move. Both preferences, the relative description, personal recommendation, decision, deferred option and time must still fit one saved frame. The three summary review prompts have a single defining clause and retain their order. The 25 challenge items include form selection and comprehension. None asks for an interchangeable pair. London conditions and Toronto sequences do not opt in.

### A required clue

*Artists work with wood* and *Wood artists* both communicate the clue. *An exhibit shows old photos* and *An exhibit with old photos* do the same. The reply acknowledges communication in Spanish and asks for *who* or *that* for people, *which* or *that* for things. The NPC waits. An answer such as *Artists who work with wood* on retry produces Luz’s gallery reply, records the carving activity once and counts as assisted. A replay of the same token adds nothing. A genuine embedded omission such as *It is an exhibit shows old photos* still signals `relative_order`. A correct relative about paper gives `relative_reference` for writing. Neither a correct statement nor an omitted object pronoun resolves an existing grammar error.

### Historical evidence

The [Core 7 correction](../packages/offline-engine/src/paris-core7.ts) checks the reviewed Core 8 item, source, lesson, context, version, exercise, target, attempt token, exact serialized fingerprint, submitted text and recorded outcome and diagnostic. A newly admitted statement must reproduce the old insertion. Reversed reasons must reproduce the old failure with the pair rule disabled and pass the corrected assessment. A final message also requires the matching open checkpoint, original recommendation and feasible saved agreement. Missing or inconsistent records and later visits cannot prove the branch.

The original attempt, text, timestamp, material, independence and outcome survive. `previousIdentity` retains the prior diagnostic and targets. Removing the disproved burden leaves the effective event ungraded, with no retroactive success. A matching open turn keeps the answer and uses a new supported retry token. [Captured Core 7 receipts](../packages/offline-engine/test/paris-core7.json), restart, export and two restores check idempotence. Another genuine error and any valid support remain.

## Evidence and repair

The [English matcher](../packages/contracts/src/answer-grading.ts) applies scoped alternatives to a whole reviewed answer or one ordered set of clauses. The [assessment](../packages/offline-engine/src/museum-assessment.ts) limits diagnostic substitutions to the current task and branch. They can identify an error but cannot pass the answer. In a mixed task, `answerEvidence` and `errorTargets` separate writing from grammar production. Listening and reading use their own dimensions.

| Facts and reference | Requested form | Outcome and evidence |
| --- | --- | --- |
| Right | Present | Record the demonstrated targets. Help limits independence. |
| Right | Natural alternative | `communication_only` gives writing evidence. A required turn offers a retry. Grammar mastery and any pending error stay unchanged. |
| Right | Recognizable error | Repair only the demonstrated form error. |
| Wrong | Well formed | Repair only the fact. A different saved branch gives `context_mismatch`. |
| Wrong | Recognizable error | Record one proven form error if the corrected sentence matches a bounded fact comparison. |
| Unclear | Unclear | `ungradable` offers support without an error, success or state change. |

| Independently written input | Expected behavior |
| --- | --- |
| Artists who work with wood. / Artists that carve wood. | Identifying people accepts *who* or *that*. *Artists which work with wood* triggers `relative_pronoun`. *Artists who they work with wood* triggers `relative_order`. |
| An exhibition which shows historical photos. / An exhibit that shows old photos. | Identifying things accepts *which* or *that* without commas. *An exhibit which shows maps* triggers `relative_reference` in the guessing task. |
| The exhibit Nina likes. | The object relative pronoun can be omitted. This communicates, while *The exhibit which Nina likes* also shows the requested pronoun. |
| The photo exhibit, which is on the ground floor, is accessible. | Extra information needs both commas and *which* for things or *who* for people. Missing a comma or using *that* triggers `relative_extra`. A natural paraphrase may communicate without earning this form. |
| I’d recommend the workshop. / You could try the workshop. / The workshop is worth visiting. | Noun, modal plus base and *worth* plus gerund demonstrate different forms. *Worth to visit* and *should visiting* trigger `worth_gerund` and `advice_base`. |
| For Nina, I’d recommend visiting the photography exhibit because it shows historical photographs and daily life. | Correct recommendation. *Recommend to visit* triggers `recommend_gerund`. Switching to Alex triggers `visitor_match`. An incompatible reason triggers `visitor_reason`. |
| Sam, that's a good point. However, I prefer the workshop because we can make prints. | Also accept *I understand your point, but* and agreement with the expressed preference. Check the speaker, concession and feasibility separately through `visit_view`, `visit_concession` and `visit_constraint`. |
| We chose the photo exhibit. We'll be back at 10:35. | Correct only for the photo agreement. In the final task, omitting the tradeoff or changing the agreement triggers `visit_summary`. |

The shared rule accepts *For Luz, I’d recommend visiting the gallery because it has music and she can meet artists* during confirmation and *Alex, I recommend visiting the exhibit because it shows history and you like old photos* at delayed review. The name binds *you* to the addressee. *I understand your point. However,* works when replying to the correct preference. *You should visit* may communicate the idea while leaving the gerund pending.

[OfflineEngine tests](../packages/offline-engine/test/paris.test.ts) follow seven real errors through guided repair, a new independent case and another case eight days later. The wrong visitor and infeasible visit affect writing only. Wrong pronoun, relative clause order, extra clause, *recommend* and *worth* errors affect grammar only. The pending error remains after guidance and clears at confirmation. Independent successes progress from 0 to 1 to 2. A modal does not clear gerund practice. *Artists who paint portraits* leads to *Musicians who play jazz* and later *Artists who make prints*. Reading practice distinguishes an opinion from a limit (`visit_review`). Optional cloze evidence covers only the tested form. The existing 13 ranks remain.

## Immutable publication

Core 8 retains **Una exposición para el grupo**, `lesson`, `additionalLessons`, `unit`, images, exercises, answers and `referenceRevision: 6`. All 19 other catalog entries are unchanged. Voice 4 supports cores 6, 7 and 8. All 179 identities, aliases, 178 distinct MP3 files, profiles, hashes and five chunks from Voice 3 are identical. There are zero new recordings or identities. Catalog v31, Core 7 and Voice 3 remain immutable. The audio total is 3533472 bytes. FFmpeg decoded all 178 MP3 files in full, totaling 588.91 seconds with a maximum peak of −2.28 dBFS. All five chunk hashes verified.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v32.json](../apps/mobile/public/chapter-packs/catalog-v32.json) | 7726 | `5023fc22631e622ff63e08b1c1b9eeef4d1f423364098fcb172ccdba8a360ec3` |
| [8/paris.json](../apps/mobile/public/chapter-packs/8/paris.json) | 862780 | `e0e729d239b60d48f0906c969100194c4a4baa14e08ae24736ebf367ad406992` |
| [voice/paris/4.json](../apps/mobile/public/chapter-packs/voice/paris/4.json) | 135259 | `4bb1de7d4a31c295b79696236158952542012ed1c93143e78f713e6ab358da50` |
| [Chunk / Bloque 1](../apps/mobile/public/chapter-packs/voice/chunks/185ec9b47ff5aded2730697fedaa322e5fb83db903e71f410db17350a55095e8.bin) | 183456 | `185ec9b47ff5aded2730697fedaa322e5fb83db903e71f410db17350a55095e8` |
| [Chunk / Bloque 2](../apps/mobile/public/chapter-packs/voice/chunks/dfac0de9b1e125e9c97fd0bbc5188a49d8e60d03a930d81b531982e9164593d8.bin) | 1042560 | `dfac0de9b1e125e9c97fd0bbc5188a49d8e60d03a930d81b531982e9164593d8` |
| [Chunk / Bloque 3](../apps/mobile/public/chapter-packs/voice/chunks/67243a985c01f940b43f2557c7e76846591904c6400cb9df2f6e3538245db089.bin) | 1043424 | `67243a985c01f940b43f2557c7e76846591904c6400cb9df2f6e3538245db089` |
| [Chunk / Bloque 4](../apps/mobile/public/chapter-packs/voice/chunks/9ce904e2b9f44062305f81e883426fe577c2048fbd2c766559d1ede56cbb8c4d.bin) | 1047456 | `9ce904e2b9f44062305f81e883426fe577c2048fbd2c766559d1ede56cbb8c4d` |
| [Chunk / Bloque 5](../apps/mobile/public/chapter-packs/voice/chunks/2db686e901f7569da8573513a02f31648fea7550516b0d8ab8cb10c5219ddb81.bin) | 216576 | `2db686e901f7569da8573513a02f31648fea7550516b0d8ab8cb10c5219ddb81` |

[Quality and reuse](PHASE_5D_PARIS_VOICE_QUALITY.json) · [Coverage](PHASE_5D_VOICE_COVERAGE.tsv) · [Staging](CHAPTER_PACKS.md#paris-rpg--catalog-v32)

All 229 Paris requests play from the pack, including 20 formal listening contexts. Across the course, packaged playback covers 6440/6440 requests without system TTS and 375/375 formal listening contexts. The five main recordings use `paris.nina.us.v1`, `paris.alex.us.v1`, `narrator.us.v1`, `sam.us.v1` and `luz.us.v1` in order. The production Kokoro profiles and the same packaged reply selection apply offline. Transcripts stay hidden before assessment. Completed playback, replay, slower speed, cancellation and help follow the shared listening evidence policy.

## Reproduction and acceptance

The curriculum and release checks cover 24 units, 83 lessons and 20 stops. Paris passes 422 curriculum checks, 1067 ledger checks and 22 dedicated engine tests. Toronto and London reproduce 312 and 170 entries. The [five mobile browser tests](../tests/e2e/paris.spec.ts) use 390 × 844 and check interrupted updates from 6/2 and 7/3, offline play, two routes, statement retries, reordered reasons, saved facts, Study remediation, receipts, pause, restart, backup and one-time rewards. London covers the incoming handoff. Run the browser command against the web export served with `PORT=3000 npm run preview`.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
node scripts/toronto-validation.mjs --verify
node scripts/london-validation.mjs --verify
node scripts/paris-validation.mjs --verify
python3 -B -m unittest discover -s tests/voice
npm run check
npm test
npm run build:web
npm run build:android
npm run test:e2e -- --workers=2
```

The [commit-specific build record](https://github.com/togekk39/LingoQuest/pull/45) is the final part of this report. It pairs the full head SHA with the Actions runs, test totals, native English voice tests, development APK download, size, SHA-256 and signature verification. These values are generated after commit creation. Use only artifacts from that head.

Independent review remains open for language, listening quality, real learner transfer, accessibility, and offline playback and installation on physical Android hardware. Speaking and open writing use self-checks. Recognition and constrained answers cannot establish fluency, pronunciation or free B1 writing. The official [Paris Musées](https://www.parismusees.paris.fr/) request returned HTTP 403 in this environment. External cultural verification remains open.
