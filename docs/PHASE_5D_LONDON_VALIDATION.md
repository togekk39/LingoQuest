# Phase 5D-4A · London B1 validation

[Español (Latinoamérica)](PHASE_5D_LONDON_VALIDATION.es-419.md) · [167-item ledger](PHASE_5D_LONDON_VALIDATION.items.tsv) · [Draft PR and commit-specific build record](https://github.com/togekk39/LingoQuest/pull/44)

London is stop 10 of 20 and the first B1 adventure. It starts from Toronto #43 at `b2bfcb681957e3af0123ce137b51e3142ebb77e1`. The player joins Sam and Luz at a community photography exchange. Ellis needs help getting to an interview near Bank. Robin answers calls at the travel desk. The story has no timer, lives, A2 exam gate or B1 exit. Tokyo retains the B1 exit.

## What the learner does

Toronto assesses routine agreements and short replies. London asks the learner to decide which source is current, reconcile times, keep an estimate separate from a commitment and explain a plan to another person. The choice changes the follow-up and the final message. The optional study group transfer changes the recipient, purpose and time of day.

All suffixes below belong to [`lq-london-disruptions`](curriculum/curriculum-master-plan.md#lq-london-disruptions--disruptions-and-contingencies-london-b1). The three supporting lessons preserve all eight prerequisite edges. The [ledger](PHASE_5D_LONDON_VALIDATION.items.tsv) identifies the exact lesson, taught forms, skill dimensions, sources, prompts, model clauses, distractors, help, error families, recording identities and digests. Story and direct Study use the same teaching and assessment references.

| Mission | Objective | Instruction and observable work |
| --- | --- | --- |
| 1 · A Disrupted Journey | `notices` | Expand reduced signs into present passives. Listen to the Central line announcement, check the section, cause, possible restart and platform. Write the notice and rehearse a spoken relay. |
| 2 · Find a Way to the Interview | `notices` | Use the present simple for schedules. Compare the normal timetable, update, bus and walking instructions with the interview email. Write departure, mode and arrival. |
| 3 · Plan A and Plan B | `conditions` | Read a warning and listen to Ellis. Distinguish possibility with *if*, expected time with *when*, precaution with *in case* and cause with *because*. Negotiate both arrivals, a switch and a call. Use present tense in the dependent clause and *will* for the result. |
| 4 · Clarify Before You Travel | `confirm-info` | Compare two access notices and a call. Ask Robin two indirect questions in either order, check back and write a confirmed fact plus an open question. |
| 5 · Send the Final Update | All three | Write to the interview office. Explain the suspension, lost train, plan, ETA, contingency, uncertainty and next contact. Apply the same communication goals to a study group. |

## Journey and replay

At 09:10 the ordinary 09:15 train is cancelled. A signal fault affects Holborn–Bank. Even the earliest possible restart at 09:40 plus five minutes on the train and five on foot gives 09:50. Registration closes at 09:45 for the 10:00 interview. The 09:12 warning calls for a check at 09:15. Only one of the two risks can materialize in this exercise.

| Original plan | Time budget from 09:10 | Switch at 09:15 | Reply and next contact |
| --- | --- | --- | --- |
| Replacement bus | Wait 10 min, leave 09:20, ride 10 min, walk 5 min, arrive 09:35 | If the bus is full, walk and arrive at 09:40. | Ellis confirms the fallback. Luz relays the 09:35 expectation. Call on arrival. |
| Walk | Wait 5 min, leave 09:15, walk 25 min, arrive 09:40 | If the path is closed, take the 09:20 bus and arrive at 09:35. | Ellis confirms the ten-minute margin on the bus. Luz relays the conditional 09:40 arrival. Call on arrival. |

At 09:13 asking for the departure reveals only 09:20. The exit question reveals Exit Four. The lift question reveals that it works. Both are required before check-back. The 09:40 restart remains tentative. At 09:14 the message must agree with the saved original and revision. The correct message for the other route fails. A standalone Study entry supplies a labeled practice plan where needed. It leaves unanswered questions hidden.

The engine keeps `travel.journey` and `study.journey` separate, including the original leg, revised plan, answers, check-back and sent text. Paused Study entries keep their own snapshot and draft. Repeated submissions reuse the attempt token. The browser tests inspect the stored state, receipts, stamp and XP after backup and restoration.

## Answer and evidence boundaries

| Accept | Reject or limit |
| --- | --- |
| The Underground is suspended between Holborn and Bank. Please leave platform one. | A wrong section or platform fails. An accurate active description can show communication without passive evidence. |
| The next bus leaves at nine twenty. | “The bus will leave at 09:20” conveys the fact without demonstrating a timetable present. 21:20 fails. |
| If the bus is full, we will walk. When we arrive, we will call the office. | *When the bus is full* changes the condition. *When we will arrive* fails the time clause. The itinerary also requires both ETAs. |
| We’ll take a map in case the path is closed. | *Because* treats the closure as a fact. |
| Could you tell me when the next bus leaves? | “When does the next bus leave?” earns communication only. “Could you tell me when does the next bus leave?” fails. |
| The train may run at 09:40. | “The train will run at 09:40” turns an estimate into a promise. An incomplete message also fails. |

A valid bus message is “The Underground is suspended. We cannot take the train at 9:15 a.m. We will take the bus and expect to arrive at 09:35. We will walk if the bus is full. The train may run at nine forty. When we arrive, we will call the office.”

The message task grades an ordered set of complete clauses with alternatives, contractions and local usage. It measures a constrained relay. Other coherent prose can fall outside these patterns. The open study group message is unscored and includes a checklist and a model for human review. Recording, comparison and optional offline recognition support speaking practice. They cannot establish pronunciation quality, fluency, spontaneous speaking or CEFR attainment.

Minute-aware tasks use local minutes since midnight in [clock-times.ts](../packages/contracts/src/clock-times.ts). In a morning context 09:25, 9:25 a.m. and *nine twenty-five* agree. *Half past nine* means 09:30, *quarter to ten* means 09:45 and *quarter past ten* means 10:15. In the afternoon 14:20 matches *two twenty p.m.*. A bare reading requires one possible period. Wrong periods, minutes and units fail. Arrival, deadline and estimate retain their own clauses. Toronto keeps its whole-hour checks. The course teaches US English and introduces Tube/subway, lift/elevator, queue/line, return/round-trip ticket, timetable/schedule, city centre/downtown and coach/intercity bus in context.

The 17 assessed tasks each have a separate guided repair, independent confirmation and delayed context. Eight error families cover facts, access, clocks, triggers, linking words, indirect word order, certainty and incomplete relays. The tests produce a wrong answer in every family, confirm that guidance leaves the error pending and answer a fresh item independently before advancing the test clock eight days. The 23 optional items use the existing 13-rank policy and the chapter track's first level. Completing a mission alone earns no independent language evidence.

## Continuity and offline media

The source inventory and read event carry `toronto-london-invitation` and `toronto-london-invitation-read` into London. Map entry without them offers the welcome notice. Saving `london-paris-invitation` sets `london-paris-invitation-read` once. Paris opens the existing card. Toronto keeps six A2 forms, attempts, exposure, first pass, milestones and the seven-day follow-up.

**Un transbordo imprevisto** keeps its full card, lesson, answer, examples, images and `referenceRevision: 6`. Catalog v29 changes only London. Voice 3 supports Core 6 and 7. It retains all eleven Voice 2 identities, aliases, bytes and the original chunk. Three shared repair recordings and 134 newly verified identities bring the total to 148 distinct MP3s in five chunks. Deduplication adds 129 MP3 files. All 193 uses resolve offline, including ten replies and twelve designated listening contexts. [Voice quality](PHASE_5D_LONDON_VOICE_QUALITY.json) · [Profiles and review](PHASE_5D_VOICE_VALIDATION.md) · [Publication](CHAPTER_PACKS.md)

Sam and Luz retain their US profiles. Ellis, Robin and the station use British Kokoro profiles. A normal-speed completion must match the attempt, recording identity, revision, context and digest. Cancellation, incomplete playback, slow playback, transcript help and system speech cannot produce an independent listening success. An interrupted update leaves Core 6 and Voice 2 usable.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

## Reproduction and sign-off

The curriculum audit covers 14 teaching steps, 70 exercise entries, 23 challenges and 483 grading checks. The ledger adds 714 answer checks. The [engine suite](../packages/offline-engine/test/london.test.ts) verifies identity, state, errors, time variations and recovery. [London](../tests/e2e/london.spec.ts) covers interrupted installation, direct Study and both offline routes at 390 × 844. [Toronto](../tests/e2e/toronto.spec.ts) checks the real handoff before A2 testing and revisits London after delayed success.

```sh
npm ci
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
node scripts/london-validation.mjs --verify
node scripts/toronto-validation.mjs --verify
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
npm run check
npm test
npm run build:web
npm run build:android
PORT=3000 npm run preview &
npm run test:e2e -- --workers=2
```

The [build record on Draft #44](https://github.com/togekk39/LingoQuest/pull/44) completes this report with the final head SHA, pass counts for the Node, Python and browser suites, CI runs, Android native English test, signature result, artifact link, byte count and APK SHA-256. These values become available after the commit. Match the head SHA and catalog hash in `build-info.json`. Extract the APK before hashing. The development certificate is public. The Android workflow retains artifacts for 30 days.

The [TfL Central line page](https://tfl.gov.uk/tube/route/central/) returned HTTP 403 in this environment. External verification remains open. The service alert, times, works, access, route constraints, office and interview are fictional. No live advice or GBP amounts appear. Independent acceptance still requires a geography and language review, human listening for pacing and names, learner trials of transfer and actual outcomes, and installation, offline audio, recording and recovery on a physical Android device.
