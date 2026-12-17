# Phase 5D-4E.1 · Singapore B1 RPG

[Español (Latinoamérica)](PHASE_5D_SINGAPORE_VALIDATION.es-419.md) · [Item ledger](PHASE_5D_SINGAPORE_VALIDATION.items.tsv) · [Independent contrasts](PHASE_5D_SINGAPORE_VALIDATION.contrasts.tsv) · [Listening inventory](PHASE_5D_SINGAPORE_VALIDATION.voice.tsv) · [Acoustic checks](PHASE_5D_SINGAPORE_VOICE_QUALITY.json) · [Corrections](PHASE_5D_SINGAPORE_VALIDATION.corrections.tsv)

**Candidate 14.** Independent acceptance remains at 13 of 20 through [Cairo #47](https://github.com/togekk39/LingoQuest/pull/47), merged at `b67cee6595863922d89e695ba78943025f156ff9`. The existing B1 unit `lq-singapore-followup`, **Timelines and check-back**, retains its three lesson IDs. The route still has 24 units and 83 lessons. Tokyo owns the B1 exit. Tokyo and B2 remain pending.

## What the traveler learns

The table counts [teaching steps](../content/source/singapore-lessons.ts) by their declared lesson, including review in the camera mission. Exercises include the guided, confirmation and later variants. Grammar counts overlap with writing. Each row uses the lesson suffix after `lq-singapore-followup.`.

| Lesson    | New expressions                                               | Review                                | Prerequisites                                                                                                   | Teach | Listen | Read | Write | Grammar production targets | Oral self-checks |
| --------- | ------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----: | -----: | ---: | ----: | -------------------------: | ---------------: |
| duration  | headache, symptom, since, for, get better                     | yesterday, tired, last night          | `lq-miami-experiences.ever:form`, `lq-cusco-past.past-be:form`, `lq-rome-problems.background:s`                 |     4 |      8 |    5 |    17 |                         12 |                1 |
| ongoing   | cough, sleep poorly, recently, on and off, improve            | symptom, since, for                   | `lq-singapore-followup.duration:form`, `lq-rome-problems.background:form`, `lq-salvador-actions.habit-now:form` |     4 |      4 |    5 |    25 |                         24 |                2 |
| checkback | follow-up appointment, check with, monitor, just to make sure | front desk, instructions, appointment | `lq-singapore-followup.ongoing:s`, `lq-cairo-instructions.relay:s`, `lq-london-disruptions.confirm-info:s`      |    13 |     12 |   15 |    34 |                         16 |                2 |

Each mission introduces its own language before the first assessment. Direct Study can start at any mission. It uses a separate practice case and restores its own paused work. The teaching references include complete example sentences, word senses, question order, frequency and time phrases. The [audit](../scripts/singapore-validation.ts) checks every English frame, model and reviewed alternative against local references. It removes, postpones or changes the meaning, form or examples of a teaching step in each mission and expects all 25 mutations to fail. The three supporting lesson entries also supply vocabulary checks. Reading a rule, hearing a model, and completing a guided turn do not establish independent production.

## Following the evidence in the story

The player travels with Sam and Luz and helps Noah, a friend from the exchange. Aisha coordinates a fictional appointment. Only game notes are used. No personal health details or clinical decisions enter the activity. The [original revision 6 card](../apps/mobile/public/chapter-packs/6/singapore.json) and its four dialogue lines remain available. The [case](../content/source/singapore-case.ts) takes place on Thursday, June 11, 2026, regardless of the device clock. Day counts measure elapsed calendar days. An unknown hour stays unknown.

| Mission                   | Source, choice and result                                                                                                                                                                                                                                                                                                                                 | Teach / exercises |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------: |
| ¿Cuándo empezó?           | Ask Noah how long, then distinguish two recordings and a note. His sore throat began Tuesday, two days ago. The headache began Wednesday, one day ago. Both continue. Quote him in first person and write a third-person entry.                                                                                                                           |             3 / 8 |
| ¿Qué ha estado pasando?   | Ask about onset or frequency or read the provisional log first. Return to an unfinished question without losing its draft. The log claims all-day coughing on Wednesday and leaves sleep unknown. Noah denies the all-day claim. He has been coughing intermittently at night since Tuesday. He coughed last night and has been sleeping better recently. |             3 / 9 |
| En recepción              | Aisha’s original booking says Friday morning, front desk, symptom notes. Check with reception if the notes are missing. Her later notice moves check-in to the east desk. The date and materials stay the same. Confirm what to bring.                                                                                                                    |             4 / 5 |
| Solo para confirmar       | Noah still thinks he checks in at the front desk. Identify and correct that error. Report two instructions and ask Aisha whether to call the front desk if the notes are missing. Her reply authorizes the call. Tell Noah and write a reminder with a precise question.                                                                                  |             4 / 8 |
| Un problema con la cámara | The log records a fault since Monday, three days of intermittent shutdowns and one stopped recording at Wednesday’s workshop. Support requests a recording sample on Saturday afternoon. A later notice moves handover and collection from support to the studio. Ask about uploading an oversized file and send the written confirmation.                |             7 / 8 |

The [state machine](../packages/offline-engine/src/followup.ts) records the source, traveler’s response, NPC reply, open questions, corrections and messages. It keeps original and updated instructions separately. It distinguishes unknown, yes and no. Repeated answers, missing replies and attempts to report a future fact cannot advance the case. A completed mission cannot reset the notebook. Story saves the invitation in the existing inventory and event ledger. The incoming pair is `cairo-singapore-invitation` and `cairo-singapore-invitation-read`. The outgoing pair is `singapore-tokyo-invitation` and `singapore-tokyo-invitation-read`. The Tokyo workshop asks visitors to request permission before taking or sharing photographs. The postcard gives no Tokyo lesson or exit credit.

## Grading, repair and retention

The main route contains 38 exercises, including nine guided exercises and 29 case turns. Its six listening, ten reading and 22 writing exercises include 13 writing tasks with an explicit grammar target. The 87 review variants add 18 listening, 15 reading and 54 writing exercises, including 39 grammar targets. Five oral self-checks use the existing recording and comparison interface. Neither typing nor oral self-checks count as independent speaking. Supported listening retains its assistance flag. A completed independent recording is required for independent listening.

The [offline grader](../packages/offline-engine/src/timeline-assessment.ts) matches whole responses against [composable frames](../content/source/singapore-english.ts). It checks perspective, question boundaries, polarity, time, action and material. A reviewed single repair has to recover the requested frame before the grader attributes a form error. The same grader runs on the main and review steps. The [independent fixture](../packages/offline-engine/test/singapore-probes.ts) authors expectations separately. The ledger contains 623 distinct responses and 662 task-response pairs. The 894 relationships cover Story (232), Study (232), guided practice (135), confirmation (133) and delayed review (162). Before path expansion there are 241 target, 114 incorrect, 189 context mismatch, 56 communication-only and 62 ungradable results.

| Example and context                                                                | Decision                                                                                                                       |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| “Since Tuesday, I’ve had a sore throat.” as Noah’s direct words                    | Correct. “For two days” also fits the authored Thursday.                                                                       |
| “I’ve had a sore throat since two days.”                                           | Repair since versus for. “Since Friday” instead changes the fact and receives a time correction.                               |
| “I have been cough for two days.”                                                  | Repair the -ing form. Missing been, agreement, auxiliaries, participles and completed-time expressions have separate feedback. |
| “I’ve coughed several times recently.”                                             | A count can communicate part of the situation. It supplies no progressive evidence.                                            |
| “Could you confirm whether I need to bring the notes?”                             | Communication only when the task asks for Should I. A vague question cannot trigger Aisha’s reply.                             |
| A correct opening followed by a contradictory instruction or an unsupported ending | The whole message fails verification. No invented grammar diagnosis or NPC acknowledgement.                                    |

The [engine tests](../packages/offline-engine/test/singapore.test.ts) inspect stored attempts, dimensions, duplicates, replies and backups. Grammar errors affect production and fact errors affect writing. Guided support leaves the original error pending. A different independent question can clear it. A later transfer changes the facts again. Same-day camera use can verify transfer. Retention requires prior demonstration, another prompt and sufficient elapsed time. Practice snapshots do not grant Story events. The 29 optional challenge items use 12 grammar, 12 cloze and five reading items, including a recorded change notice with accessible text. Challenge admission requires taught material. The normal route is untimed and does not consume hearts.

### Review corrections in 5D-4E.1

The [correction ledger](PHASE_5D_SINGAPORE_VALIDATION.corrections.tsv) compares `3050527124f42a12b56db74ee2e14b2663dc49cb` with Core 8. The [original attempts](../packages/offline-engine/test/singapore-core7.json) came from direct Study on that revision’s engine and Core 7. Each submission is replayed in Story and Study. The last two rows compare the published hints with their replacements. Their error codes describe what happens when following the old hints.

- **Cases 1–5.** Short-only frames let a diagnostic substitution mistake a shorter label for a different object. Full and short forms of _symptom notes_ and _recording sample_ now occupy the same role-specific slots with the appropriate article or owner. The questions to Aisha and support earn writing and grammar production. Informing Noah, sending a reminder and confirming the handover in writing earn writing.
- **Cases 6–10.** The frames lacked combinations of known facts. Noah’s report can include _since Tuesday_ or _for two days_ alongside the nighttime pattern and last night’s event. The question can combine material, east desk and Friday morning. The front desk remains the contact for missing notes. Those three submissions earn writing and grammar production. Both headache entries earn writing. Thursday, June 11, 2026 establishes Wednesday as _yesterday_. The entry still requires both onset and duration, with _one day_ or _a day_. Other scenes keep their own calendars.
- **Cases 11–12.** Fixed Story guidance had survived a change of subject. All three entry reviews now name Ben. One camera takes _has had_ and multiple cameras take _have had_. The [guidance audit](../packages/offline-engine/test/singapore-guidance.ts) checks prompts, models and support across stages, including changes of person in reports, questions and shutdowns.

The [additional probes](../packages/offline-engine/test/singapore-corrections.ts) add 253 pairs and 366 relationships. All 528 earlier relationships retain their inputs, outcomes and dimensions. Eight reported instructions (ten relationships) named the right object but reversed the instruction with _not to bring_. Only their diagnostic changes, from `followup_material` to `followup_polarity`. They still receive a context mismatch.

### History and recovery

On open or import with Core 8, the [migration](../packages/offline-engine/src/singapore-core7.ts) checks the Core 7 version, exercise, writing target, diagnostic, attempt identity and original submission. It neutralizes a material penalty only when the full name appears in a complete response recognized by the new reviewed frame. It preserves the attempt and previous diagnostic, leaves the evidence ungraded and awards no retroactive mastery or progress. A pending turn keeps its draft for an assisted retry. Submission and acknowledgement are still required. Cases 6–10 were already ungraded. Real errors and records without reliable attribution remain unchanged. Tests cover both inquiry orders, restart, repeated import, a previously completed adventure and a mismatched attempt ID.

## Offline distribution and listening review

[Publication instructions](CHAPTER_PACKS.md#singapore--catalog-v38) preserve the Noah, Aisha, Sam, Luz and narrator profiles. Voice 4 extends compatibility to Core 8. It reuses all 289 identities, 289 MP3 files and six chunks from Voice 3. No audio was generated. All 432 requirements are covered, including 24 formal listening prompts. Cores 6, 7 and 8 are supported. The other 19 entries are unchanged and reference 6 stays guided.

Audio totals 4,873,104 bytes. Excluding the catalog and transport overhead, a fresh download needs 6,168,103 bytes. An upgrade from 6/2 needs 6,000,343 bytes (nine recordings and one chunk reused). An upgrade from 7/3 needs 1,294,999 bytes (core and manifest only).

| File                                                                                 |   Bytes | SHA-256                                                            |
| ------------------------------------------------------------------------------------ | ------: | ------------------------------------------------------------------ |
| [catalog-v38.json](../apps/mobile/public/chapter-packs/catalog-v38.json)             |    7738 | `80928c246d8aae3df58a4bb0d42451c85c808676c41ec8dbe6ff9b5b8e6f4b7d` |
| [8/singapore.json](../apps/mobile/public/chapter-packs/8/singapore.json)             | 1080585 | `7540292aed004c747961a6b19ccee5208298c7f92d24264c922698df1b107074` |
| [voice/singapore/4.json](../apps/mobile/public/chapter-packs/voice/singapore/4.json) |  214414 | `42bcedc30b5ef69b64ab49c8bed7ed8eb4a5251d714accc7c1c41b0023c37be8` |

Automated checks cover file digests, chunk sizes, aliases, signal, speaker profile and context. Review the inventory at normal and reduced speed. Check since, cough, coughing, sore throat, symptom, follow-up, recently, appointment, equipment, recording, check-in, I’ve had, I’ve been, he’s been, for two days and since Tuesday. Listen for sentence breaks, question intonation and character consistency. Human listening and physical Android checks of recording, pitch and the keyboard remain pending. Open-ended wording outside the bounded frames can be ungradable.

## Reproduction

Run the following commands from the repository root after `npm ci`. Omit `--verify` on the Singapore validator to regenerate the four TSV ledgers. The [browser scenarios](../tests/e2e/singapore.spec.ts) use an exported web build served by `PORT=3000 npm run preview` in another terminal.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
npx tsx scripts/singapore-validation.ts --verify
npm run check
npm test
npm run build:web
npm run build:android
npm run test:e2e -- --workers=2
```

## Local verification before independent review

- All nine Singapore Chromium scenarios passed across targeted runs. At 390 × 844 the traveler asked Noah first, used the expanded names, the report with duration and a single question with place and schedule, corrected the obsolete location and retried a vague question. At 360 × 740 the traveler read the log first, changed questions, and recovered a draft after reloading offline. Both paths completed the camera transfer, saved the postcard exactly once, opened the Tokyo reference, and restored the backup through the UI.
- Three direct Study runs repaired since/for, the progressive and agreement, confirmed independently and returned after eight simulated days. Requesting the plural hint during the camera review marked that response as assisted and left the independent count unchanged. The slow-playback case persisted supported listening at 0.75× and restored normal speed. The transcript case advanced Story with an ungradable listening record. Neither earned independent listening.
- Both 6/2 and 7/3 kept the installed material and playback after a manifest interruption and a corrupt core. The 6/2 path also corrupted the last new chunk. The 7/3 path requested zero chunks. A successful 8/4 retry preserved the guided receipt. No system speech calls were observed.
- The curriculum, chapter, voice and earlier chapter validators passed. All 434 workspace tests, 11 Python tests and five Android voice unit tests passed. SQL isolation and both production exports passed. The changed code passed targeted formatting. The repository-wide formatting check still reports historical files and the generated manifest. See the draft PR for final commit, CI, browser regression and APK results.
