# Phase 5D-3D · Toronto A2 validation

[Español (Latinoamérica)](PHASE_5D_TORONTO_VALIDATION.es-419.md) · [312-item ledger](PHASE_5D_TORONTO_VALIDATION.items.tsv) · [Draft PR and build record](https://github.com/togekk39/LingoQuest/pull/43)

Toronto remains stop 9 of 20 at `[-79, 44]`. The starting point is `306a76fdf5b10afded505fd9b9b77b8a460fd797`, the independent acceptance baseline for PR #43. The chapter is implemented and awaits independent acceptance. All venues, policies, schedules and prices in the missions are fictional.

## Playable paths

Open Toronto from the map and choose `Explorar aventura de este capítulo`. Alternatively, open `Aprender → Cursos A1–A2 → Practicar las misiones de Toronto`, then `Practicar las misiones`. Story and Study keep separate checkpoints, drafts and agreements. Both use the same reviewed tasks. Vocabulary cards and worked examples precede the independent questions. In the first scene Taylor supplies the equipment and chair count only after the learner asks. Study contains the same exchange. Sam and Luz accompany the learner.

| Mission / Misión      | Objective / Objetivo              | Task and facts / Tarea y datos                                                                                                                                                                        |
| --------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toronto-exist`       | `lq-toronto-signup.exist`         | Find the Right Place. Read the accessible entrance schedule, ask Taylor for missing details and compare rooms. Room B has six chairs, equipment and an accessible restroom.                           |
| `toronto-rules`       | `lq-toronto-signup.rules`         | Registration and Requirements. Identify two requirements, enter a practice surname and send the two-part confirmation. Food is prohibited, a notebook optional and photo ID required.                 |
| `toronto-book`        | `lq-toronto-messages.book`        | Change a Booking. Recover the old time, request a change with a reason, ask the price and confirm one available slot. T42 moves from Saturday 12 at 09:00 to 10:00 or 11:00, CAD 5 fee, CAD 0 refund. |
| `toronto-arrangement` | `lq-toronto-messages.arrangement` | Keep the Arrangement. Recognize timetables, intentions and fixed plans. Move the photo meeting with Sam to 14:00 and keep the 15:00 handover with Luz.                                                |
| `toronto-invite`      | `lq-toronto-messages.invite`      | Reply and Resolve. Match invitations and availability. Work ends at 18:30. Decline 18:00 and propose 19:00 with a reason and closing.                                                                 |
| `toronto-invite`      | `lq-toronto-messages.a2-check`    | In the same mission, rehearse a separate store mix-up. Check two calls and a receipt. Exchange the red bag for blue on Friday with the receipt. No refund. Update Luz. Reuse existing grammar.        |

## Teaching and evidence

| Objective / Objetivo              | Prerequisites / Requisitos                                                                                                                            | New / Nuevo                                             | Review / Repaso                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------- |
| `lq-toronto-signup.exist`         | `lq-home-plaza.place:form`, `lq-cartagena-food.quantity:form`, `lq-nyc-options.compare:r`                                                             | community center, spot, equipment, restroom, front desk | accessible, entrance, open                   |
| `lq-toronto-signup.rules`         | `lq-toronto-signup.exist:s`, `lq-home-start.repair:s`, `lq-cartagena-food.order:form`                                                                 | have to, photo ID, sign up, attend, requirement         | spell, available, equipment                  |
| `lq-toronto-messages.book`        | `lq-toronto-signup.rules:form`, `lq-valparaiso-plans.reschedule:s`, `lq-mexico-routines.time:l`                                                       | booking, appointment, fee, refund, reschedule           | sign up, spot, on time                       |
| `lq-toronto-messages.arrangement` | `lq-toronto-messages.book:s`, `lq-salvador-actions.now:form`, `lq-valparaiso-plans.plans:form`                                                        | schedule clash, move up, due, be booked                 | appointment, meeting point, later            |
| `lq-toronto-messages.invite`      | `lq-toronto-messages.book:w`, `lq-toronto-messages.arrangement:s`, `lq-nyc-options.routes:form`                                                       | invite, reply, confirm, unfortunately, works for me     | appointment, venue, later                    |
| `lq-toronto-messages.a2-check`    | `lq-toronto-messages.invite:w`, `lq-toronto-signup.rules:r`, `lq-toronto-messages.book:s`, `lq-nyc-options.compare:r`, `lq-miami-experiences.ready:l` | wrong item, receipt, exchange                           | refund, confirm, requirement, out of service |

The [master plan](curriculum/curriculum-master-plan.md) specifies the 20 edges. The verifier checks each ordered list, including the skill suffix. The six lessons live under `story.supportingLessons`. The retained `lesson`, `additionalLessons` and `unit` keep their exact prior values. No U08 or U09 objective is assigned to Toronto. A review example is distinct from the facts in the live transaction.

The [ledger](PHASE_5D_TORONTO_VALIDATION.items.tsv) identifies item, source, target, dimension, required form, model, contrast, error family, audio and digest. Its classroom text preserves the learner’s Spanish prompts and target English. The engine checks formal teaching receipts against reviewed digests. An unseen form requires preparation. A textbook visit, hint, revealed answer, assisted retry or self-check cannot supply independent grammar or speech evidence. Story and Study share canonical evidence. A missed item can lead to a guided repair, a new confirmation and later transfer. Optional challenges check the teaching and practice for the relevant skill.

[Answer generators](../content/source/toronto-english.ts) produce alternatives from the task facts. The shared grader compares complete responses. It handles contractions and punctuation. Object number distinguishes `change it` from `change them`. The surname check supports written or spelled forms such as `Muñoz`, `M U N with a tilde O zed`, `O apostrophe N E I L L` and `D Í A Z space P A Z`. Both `zed` and `zee` are taught. The chosen practice name is independent of Cruz and Taylor.

| Accept / Aceptar                                                       | Reject / Rechazar                                                          |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Is there any equipment in Room B?                                      | Are there equipment in Room B?                                             |
| How many chairs does Room B have?                                      | How much chairs are there in Room B?                                       |
| I have to bring photo ID but I don’t have to bring a notebook.         | I have to bring photo ID but I must not bring a notebook.                  |
| I can bring my notebook, but I can’t bring food.                       | I have to bring my notebook. I can’t bring food.                           |
| I’d like to move my booking T42 to 10:00 because I work.               | Could I change booking T24 to ten because I work?                          |
| I confirm booking T42 for eleven. The fee is CAD 5.                    | I confirm booking T42 for eleven. The fee is CAD 4.                        |
| We’re meeting Sam at two and still meeting Luz at three.               | We’re meeting Sam at two and still meeting Luz at four.                    |
| Hi Taylor, I work, so I can’t come at six. Seven works for me. Thanks! | Hi Taylor, I can’t come at seven because I work. Six works for me. Thanks! |
| Could I exchange the bag for a blue one on Friday, please?             | Could I exchange it for a blue bag on Saturday?                            |

## Acceptance corrections

| Failure in Core 7                                       | Reproduction                                                                            | Core 8 decision and effective evidence                                                                                                               |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| All facility descriptions shared two production targets | Room B has six chairs. There is an accessible restroom and there is equipment.          | `target` → `communication_only`. A communication success under writing. No grammar production, independent writing success or grammar repair.        |
| The same broad list accepted a plural alone             | There are six chairs, equipment and an accessible restroom in Room B.                   | `target` → `communication_only`. The same rule covers an accurate description using only `has`.                                                      |
| Control with both forms                                 | There is an accessible restroom in Room B. There are six chairs and there is equipment. | `target` → `target`. Grammar production and writing after preparation, with independence recorded separately. A wrong room or count stays incorrect. |
| Short hours had no period                               | We are meeting Sam at 14:00 and still meeting Luz at 15:00.                             | `incorrect` → `target`. Progressive arrangement and writing. The fixed appointment stays at 15:00.                                                   |
| The forms list omitted periods                          | We are meeting Sam at two p.m. and still meeting Luz at three p.m.                      | `incorrect` → `target`. The same stored agreement as 14:00 and 15:00.                                                                                |
| The booking matcher only knew three short formats       | I confirm booking T42 for 10:00 a.m. The fee is CAD 5.                                  | `incorrect` → `target`. Writing for the confirmed slot. Saturday 12, 09:00 → 10:00, CAD 5 fee, CAD 0 refund. No request grammar.                     |
| The spelling fallback discarded stated acutes           | `P E R É Z` or `P E R E accent mark Z` for Pérez, or `P É R E Z` for Perez              | `target` → `incorrect`. No spelling success.                                                                                                         |
| The scheduler selected the same form after failure      | Miss a critical library fact, then try again                                            | The former library retry now requires targeted practice and an unseen initial task. No repeated credit.                                              |

The [item register](PHASE_5D_TORONTO_VALIDATION.items.tsv) includes the main, guided, confirmation and later variants. After an error, only a fresh independent confirmation with both structures can clear the grammar requirement. Guided work remains assisted. A cloze on `is` or `are` assesses that fragment alone. Rules require both `have to` and `do not have to`, permission requires `can` and `cannot`. A change request uses `Could I` or `I’d like to` with the reference, time and reason. Pronoun work checks the selected object number. Invitations require the causal connection with `because` or `so`. A negotiation with `Can we meet` or an exchange naming the bag earns writing only. `Could we move` and `Could I exchange it for` show the corresponding requested patterns. Reading, spelling and price checks cannot establish these forms.

### Clock and name boundaries

The [clock resolver](../packages/contracts/src/clock-times.ts) binds times to the hours on each exercise before comparing the whole answer. A short time needs one possible interpretation. T42 allows 10:00 or 11:00 in the morning. Sam and Luz meet in the afternoon. Dinner moves from 18:00 to 19:00. The same comparison selects replies, saves agreements and grades reviews. A price, reference, weekday, changed minute or reversed appointment cannot substitute for the required fact.

- At 10:00 use `ten`, `ten o’clock`, `10`, `10:00`, `ten a.m.`, `10 a.m.`, `10:00 AM` or `ten in the morning`. Reject 22:00.
- At 14:00 use `two`, `two o’clock`, `2`, `2:00`, `14:00`, `two p.m.`, `2 p.m.`, `2:00 PM` or `two in the afternoon`. Reject 02:00 and 2 a.m. Noon is 12 p.m. Midnight is 12 a.m. or 00:00. Raters check periods and deadlines in the open tasks and request clarification when necessary.
- The [surname check](../packages/contracts/src/answer-grading.ts) compares direct names in NFC with case and typographic punctuation equivalents. Spelled letters may omit acute marks. An explicit acute or `accent mark` requires the correct accent pattern. Ñ is distinct from N. `N with a tilde`, `zed`, `zee` and named `space`, `hyphen` and `apostrophe` retain their positions. Repeated interletter dashes can separate a sequence. The score is writing for the selected surname. There is no separate accent mastery award.

## Independent A2 transfer

The store exchange is rehearsal. The first form opens after the learner has received the reviewed instruction in either path. Opening the chapter or completing the story supplies no exit score. Entry without evidence leaves the relevant modalities unobserved. `Ver mi evaluación A2` shows the learner’s current status. The separate `chapterProgress.toronto.bandExit` record keeps the version, form digest, attempt token, responses, playback, timing, observer code and results. Pausing preserves the draft. Submission seals the written response before the conversation. Invalid digests cannot satisfy the milestone.

### Authored parallel forms

| First exposure      | Task                     | Facts the rater checks                                                                                                                   |
| ------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Initial · `library` | L81, closed library room | Correct two to four, call before 09:00, choose the garden room on Wednesday 11:00–12:00 and bring a library card.                        |
| Initial · `ferry`   | F28, full boat           | Replace an adult fare with a free child fare, decline the supplement, choose Tuesday 10:00 from Bay Street and email before 18:00 today. |
| Initial · `repair`  | R15, wrong repair        | Correct the zipper job, call by Friday 10:00, authorize Max by email for noon pickup and rule out late delivery.                         |
| Delayed · `bikes`   | B36, delayed opening     | Correct both bike types, text by 14:00 and meet at the shop on Sunday at 16:00 with photo ID for each adult.                             |
| Delayed · `museum`  | M54, broken lift         | Switch guide language, reply before noon on Saturday, exchange tickets at 14:50 and select an accessible 15:00 tour.                     |
| Delayed · `tools`   | T93, short ladder        | Request the large ladder, text before 17:00 today, bring a van and a cash deposit, collect Monday at 08:00 and return by 18:00.          |

The [six scripts](../content/source/toronto-transfer.ts) use the prefix `toronto-exit-`. Each includes four meaning questions per input, an interlocutor response, three performance prompts and separate critical conditions. The two original tasks retain their identities. The four additions change constraints, documents, recorded messages, alternatives and requested actions. Editorial checks cover the viable solution and distractors. Comparable difficulty and rating consistency still require human trials.

### Exposure, repair and migration

1. Opening a task records its phase, ID, digest, version, first exposure time and token. Reopening, switching paths and pausing resume the same draft. The playback binding covers the token, material, task and exact playback. The engine rechecks the recording and retains sealed writing. The digest protects consistency and provides no identity authentication.
2. A missed or unobserved mode opens a specific rehearsal. The learner practices that mode and marks the work complete. Self-checks unlock a different task and add no exit score. An explicit abandonment consumes the task. Ordinary restore merges exposures and keeps terminal records ahead of stale drafts. A full intentional data reset or an unrelated device without that history cannot recover unsynced exposures.
3. The first verified success schedules the delayed bank with `reviewDate(finishedAt, 2)`. A controlled clock denies entry at seven days minus one millisecond and permits it exactly at seven days. A delayed failure preserves the initial pass. With no eligible tasks, the UI reports exhaustion. Missions, passport, other practice and onward travel remain available.
4. Core 7 attempts stay in history with the original responses, timestamps, outcomes and versions. The [migration](../packages/offline-engine/src/toronto-core7.ts) checks the matching attempt fingerprint. It preserves writing for accurate descriptions and alternate requests while removing unsupported grammar. Fixed Core 7 cloze IDs map to their individual fragments. The migration removes a proven false time penalty without awarding a new success. `previousIdentity` keeps the old targets. A mutable practice surname cannot identify the historical choice reliably. Missing or inconsistent records stay untouched.
5. Earlier instruction receipts still need the same reviewed references. A legacy result counts only on its first exposure with matching form, valid timing, all scores and verifiable playback in that token’s scope. An unverified pass or a pass after a failure on the same form stays historical. Use an unseen alternative. An unsealed draft can replay a recording whose proof is no longer valid.

Each form requires at least three of four meaning points and every critical condition in listening and reading separately. Listening requires the designated recording at normal speed and a verified completion for this attempt. A trained observer rates spontaneous interaction, spoken explanation and writing separately. Each needs task fulfillment 2, comprehensibility ≥1, control ≥1, organization or interaction ≥1 and every listed condition. A 0 means the aim was missed, 1 means understandable despite errors and 2 means consistently clear. For example, a clear message about the wrong pickup location misses a critical condition. A blank message or missing observation stays unobserved. The observer code is a local attestation. The app cannot authenticate a rater or independently establish inter-rater agreement. Automated tests simulate observations and elapsed time. Human calibration, double scoring and pilot thresholds remain pending. The result is a learning milestone with no CEFR certification or travel lock.

## Continuity and immutable publication

`new-york` passes Ana’s `hong-kong-toronto-invitation` and `hong-kong-toronto-invitation-read` into Toronto when the source has both entries. Direct entry offers a welcome notice and creates no invitation. After mission five Taylor introduces the London partner. Saving `toronto-london-invitation` sets `toronto-london-invitation-read` once. The passport survives restart. London opens its existing card.

The original **Inscripción en el centro comunitario** remains accessible as `toronto:6` with its dialogue, glossary, question, model, images and audio. Catalog v28 changes only Toronto. Voice 4 (`kokoro-production-v1`) supports cores 6, 7 and 8. All 231 prior identities, 230 distinct MP3 files, aliases and five chunks survive, including Voice 2. Only the four new listening tasks were rendered. Six chunks contain 235 identities and 234 distinct MP3 files totaling 3,924,144 bytes. Core, manifest and media total 5,212,187 bytes. All 327 Toronto requirements use packaged audio. Each exit has its own recording context and requires a verified completion. System TTS cannot earn listening credit.

[Playback inventory](PHASE_5D_VOICE_COVERAGE.tsv) · [Voice 3 checks](PHASE_5D_TORONTO_VOICE_QUALITY.json) · [Voice 4 additions](PHASE_5D_TORONTO_ACCEPTANCE_VOICE_QUALITY.json) · [Reproduction](CHAPTER_PACKS.md)

| File / Archivo                                                                                                                                                                                             | Bytes   | SHA-256                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json)                                                                                                                                   | 7720    | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [8/toronto.json](../apps/mobile/public/chapter-packs/8/toronto.json)                                                                                                                                       | 1113856 | `9534e70578de23293880d3ef972fdcc9da3249692b9cd0fde8d568d303b07533` |
| [voice/toronto/4.json](../apps/mobile/public/chapter-packs/voice/toronto/4.json)                                                                                                                           | 174187  | `70022ad0ede541dd5592a0dd6d1edfac65f9a1e45b67c38088b6e55fa4ed1865` |
| [voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin](../apps/mobile/public/chapter-packs/voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin) | 346608  | `824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf` |
| [catalog-v27.json](../apps/mobile/public/chapter-packs/catalog-v27.json)                                                                                                                                   | 7720    | `3230a0a85e2ff1b675686330ccc9d62cc1560ac3d6bfdd7538e620a82aa8c6b6` |
| [7/toronto.json](../apps/mobile/public/chapter-packs/7/toronto.json)                                                                                                                                       | 1063630 | `a5b43b1cf45eada75d8160b87fbd695a9c7c432f73e51f3f4026e49d2fc2327f` |
| [voice/toronto/3.json](../apps/mobile/public/chapter-packs/voice/toronto/3.json)                                                                                                                           | 169319  | `35ab750094a9c535e83cc348bb466c9afaf6282baa86d315b854be11566c9561` |
| [catalog-v26.json](../apps/mobile/public/chapter-packs/catalog-v26.json)                                                                                                                                   | 7717    | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [6/toronto.json](../apps/mobile/public/chapter-packs/6/toronto.json)                                                                                                                                       | 430770  | `4579f6077da943e8a7384685b3a3b81d930150e646f61f21bdbe180efef4af9a` |
| [voice/toronto/2.json](../apps/mobile/public/chapter-packs/voice/toronto/2.json)                                                                                                                           | 13615   | `0661c7c0cb5de7f8d0217f96f978302397520a9a331ec6642296cd4a3b888d91` |

## Verification and acceptance

The curriculum audit covers 19 instruction steps, 127 assessed or guided items, 21 optional questions and 3,301 grading probes. All 6,040 playback occurrences are covered, including 5,932 in the RPG scope. Nine pronunciation tests passed. [OfflineEngine tests](../packages/offline-engine/test/toronto.test.ts) use immutable packs, controlled time, real backups and invalid playback cases. [Four mobile browser cases](../tests/e2e/toronto.spec.ts) cover interrupted activation of both pairs, Study repair, offline Story and the London handoff. The assessment path fails the library reading, practices reading, passes the ferry task and waits seven days for bike rental. The browser inspects stored attempts and simulates observer scores.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
node scripts/toronto-validation.mjs --verify
npm run check
npm test
npm run build:web
npm run build:android
# With the preview serving the export / Con la vista previa del sitio exportado en ejecución
npm run test:e2e -- --workers=2
```

The automated suite has 312 Node tests (8 speech configuration, 17 API, 55 course pack and 232 offline engine), 9 Python pronunciation tests and 108 browser cases. Check both Expo exports, the Android native English test task and the package signature separately. The [draft PR](https://github.com/togekk39/LingoQuest/pull/43) is the commit-specific validation record for the complete test counts, CI and Android run links, signed development APK, size and SHA-256. Compare the commit and catalog digest in `build-info.json` with that record. Extract the artifact ZIP before checking the APK checksum. The Android job runs the native English voice tests and `apksigner verify --verbose --print-certs`. The public development key is for testing. Physical Android installation, offline playback, human language and listening checks, learner trials and independent acceptance remain open. Do not start the London RPG until Toronto is accepted.
