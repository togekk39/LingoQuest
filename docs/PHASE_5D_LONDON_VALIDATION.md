# Phase 5D-4A · London B1 validation

[Español (Latinoamérica)](PHASE_5D_LONDON_VALIDATION.es-419.md) · [170-item ledger](PHASE_5D_LONDON_VALIDATION.items.tsv) · [Draft PR and commit-specific build record](https://github.com/togekk39/LingoQuest/pull/44)

London is stop 10 of 20 and the first B1 adventure. It starts from Toronto #43 at `b2bfcb681957e3af0123ce137b51e3142ebb77e1`. The player joins Sam and Luz at a community photography exchange. Ellis needs help getting to an interview near Bank. Robin answers calls at the travel desk. The story has no timer, lives, A2 exam gate or B1 exit. Tokyo retains the B1 exit.

## Acceptance correction from Core 7

The baseline is [4d989b8](https://github.com/togekk39/LingoQuest/commit/4d989b8fcf40d26861e62173191622f0758889c8). Its separate lists of examples missed valid combinations. Its default error and journey verdict could apply one failure to every dimension of an item. Core 8 shares a scoped service matcher across assessment and reply selection. In a replacement service context, *the bus*, *the next bus*, *the replacement bus* and *the next replacement bus* refer to the same departure. The scheduled train can be *the train* or *the next train*. *Leaves* and *departs* retain their inflection. No rule exchanges train, bus or coach.

| Independent input | Core 7 | Core 8 |
| --- | --- | --- |
| The replacement bus leaves at 09:20. | Clock error | Correct timetable, writing and grammar |
| Could you tell me which exit the replacement bus leaves from? | Order error | Correct embedded clause, Robin reveals Exit Four only |
| The service is suspended between Holborn and Bank. Leave platform 2. | Access error on both dimensions | Access only, writing |
| The service are suspended between Holborn and Bank. Leave platform 1. | Access error | Passive agreement only, grammar |
| Could you tell me whether the north entrance is open? | Order error on the south entrance confirmation | Access only, writing |
| Could you tell me which exit to use for the bus? | Full grammar | Communication only, writing |

## Assessment decisions

| Task facts | Required structure | Result and effective evidence |
| --- | --- | --- |
| Match | Demonstrated | Complete the turn and record the demonstrated targets. Assistance still limits independence. |
| Match | Natural alternative | Record communication in writing. Leave the form pending. |
| Match | Recognizable form error | Reject and target grammar only. |
| Wrong | Well formed | Reject and target the task fact only. |
| Wrong | Recognizable form error | Reject. The single-error record prioritizes a proven form repair if the remaining discrepancy also matches a bounded fact comparison. |
| Unclear | Unclear | Ask for another attempt. No target, error or success. |

The [assessment rules](../packages/offline-engine/src/transport-assessment.ts) compare the entire answer with a reviewed sentence or a complete ordered frame for the saved branch. Diagnostic substitutions never turn an error into an accepted answer. The [ledger](PHASE_5D_LONDON_VALIDATION.items.tsv) records the policy per item. Recognition and listening keep their own dimensions. The optional embedded cloze checks the requested subject before assigning a grammar failure.

| Error | Dimension in a mixed task | What the next prompt checks |
| --- | --- | --- |
| `transport_access` | writing | Correct entrance, exit, platform or lift state. Read the platform instruction at Bank, Oxford Circus and Holborn and respond with the number. |
| `transport_fact` | writing | A different service, section, action, recipient or reason |
| `transport_clock` | writing | Published time, departure or arrival, including minutes and period |
| `transport_trigger` | writing | Which plan changes, under what condition and to which alternative |
| `transport_certainty` | writing | Separate confirmed, estimated and open information |
| `transport_relay` | writing | Restore a missing part of the update, including the next contact |
| `transport_passive` | grammar_production | Singular service, matching *be* and participle in a new notice |
| `transport_verb` | grammar_production | Finite verb agreement in the requested clause |
| `will_base` | grammar_production | Base verb after *will* |
| `transport_link` | grammar_production | Choice of *if*, *when*, *in case* or *because* and the dependent tense |
| `indirect_order` | grammar_production | Embedded subject and finite verb in a fresh request |

“Which exit should we use for the replacement bus?” and the infinitive request preserve communication. Robin waits for a finite question. The learner can immediately retry with a prompt for subject and verb. There is no early disclosure, independent grammar credit or duplicate reward. The question matrix checks 160 combinations of noun, verb, introduction and question word. A new request may reveal departure, exit or lift status. Check-back still needs both exit and lift.

The [migration](../packages/offline-engine/src/london-core7.ts) uses digest-checked Core 8 items with unchanged fixed facts, the original Core 7 material, context and item identities, a matching result and a round-tripped submission fingerprint. It preserves the raw attempt, text, time, material version and outcome. A false negative loses its burden without receiving a success. An incorrect diagnosis is retargeted. A prior infinitive success or overcredited direct request keeps communication only. The old targets and diagnostic fields remain in `previousIdentity`. Missing or inconsistent fingerprints and unsnapshotted branch choices stay unchanged. A fresh independent task is available. The tests repeat this process after export, import and restart.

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

The 17 assessed tasks have guided repair, independent confirmation and a delayed context. Tests check that guidance leaves the error pending, use a fresh unaided item and advance the clock eight days. The 23 optional items retain the 13-rank policy and the first chapter level. Completing a mission alone earns no independent success.

## Continuity and offline media

The source inventory and read event carry `toronto-london-invitation` and `toronto-london-invitation-read` into London. Map entry without them offers the welcome notice. Saving `london-paris-invitation` sets `london-paris-invitation-read` once. Paris opens the existing card. Toronto keeps six A2 forms, attempts, exposure, first pass, milestones and the seven-day follow-up.

**Un transbordo imprevisto** retains the full card, lesson, answer, examples, images and `referenceRevision: 6`. Catalog v30 changes London alone. Voice 4 supports Core 6, 7 and 8. It keeps all 148 Voice 3 identities, digests, aliases and distinct MP3s including the original eleven recordings. All five chunks are reused with zero new recordings. The 193 offline uses include ten replies and twelve designated listening contexts. [Voice quality](PHASE_5D_LONDON_VOICE_QUALITY.json) · [Profiles and review](PHASE_5D_VOICE_VALIDATION.md) · [Publication](CHAPTER_PACKS.md)

Sam and Luz retain their US profiles. Ellis, Robin and the station use British Kokoro profiles. A normal-speed completion must match the attempt, recording identity, revision, context and digest. Cancellation, incomplete playback, slow playback, transcript help and system speech cannot produce an independent listening success. An interrupted update leaves both 6/2 and 7/3 usable.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v30.json](../apps/mobile/public/chapter-packs/catalog-v30.json) | 7723 | `f4a733d367d6532289eb6086a8064eceb6f3a38851a1693c7bc4b4906cce3e25` |
| [8/london.json](../apps/mobile/public/chapter-packs/8/london.json) | 829014 | `5469bb16cbf47b838a77435a4cb6fc2062c0d276504e8511a8bfa8f0930026d9` |
| [voice/london/4.json](../apps/mobile/public/chapter-packs/voice/london/4.json) | 115276 | `c72cbbdd539a9a253fdd05aa24399e79597225bec95fdcb79d9133775c26bb12` |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

## Reproduction and sign-off

The curriculum audit covers 14 teaching steps, 73 exercise entries, 23 challenges and 506 grading checks. The ledger adds 704 answer checks. The [engine suite](../packages/offline-engine/test/london.test.ts) verifies identity, state, errors, time variations and recovery. [London](../tests/e2e/london.spec.ts) covers interrupted installation, direct Study and both offline routes at 390 × 844. [Toronto](../tests/e2e/toronto.spec.ts) checks the real handoff before A2 testing and revisits London after delayed success.

The local run passed all 332 Node tests, including 20 London cases, and all 10 Python voice tests. Web and Android bundles built successfully. The Core 8 OfflineEngine tests verify persisted dimensions, pending errors, support, independent counts, both routes and draft and hint recovery. Six London browser cases cover two interrupted upgrades, time and platform repair, Robin’s replies, check-back and both final messages. The PR build record lists results by commit.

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
