# Phase 5D Curriculum Roadmap

[Español (Latinoamérica)](PHASE_5D_ROADMAP.es-419.md)

Phase 5D starts from `cf1b763`, the merge of Phase 5C into `main`. The catalog at that commit has 20 downloadable chapter cards. The first eight packs also include the 32 published Study lessons. Home is the only fully implemented RPG at that baseline. Phase 5D covers the 24 planned units and 83 objectives across the existing route. Phase 5D-2A starts from the merged Phase 5D-1 correction. [Phase 5C merge](https://github.com/togekk39/LingoQuest/pull/30) · [Master plan](curriculum/curriculum-master-plan.md) · [Baseline chapter catalog](https://github.com/togekk39/LingoQuest/blob/cf1b76369557736ca0b573f2f2618a5641101c43/apps/mobile/public/chapter-packs/catalog-v2.json)

Home revision 11 adds one contextual recommendation at a time, individual letter and number review, and reviewed prerequisite enforcement in the three original missions. Human acceptance follows the current PR checks. [Home validation](PHASE_5D_HOME_FOUNDATION_VALIDATION.md)

Brazil revision 18 adds Salvador’s five missions with saved kitchen and display activities, practice in U05 and U03, and twelve optional challenges. [Salvador validation](PHASE_5D_SALVADOR_VALIDATION.md) · [A1 coverage](PHASE_5D_A1_COVERAGE.md) · [Global route validation](PHASE_5D_GLOBAL_ROUTE_REBALANCE.md)

## Baseline inventory

In the objectives column, combine each unit ID with its listed suffixes. **Needs extension** identifies usable integrated or Study materials with gaps in instruction, assessment or transfer. **Card only** identifies a published travel card for the destination. **Pending** identifies work beyond the baseline. **Accepted** requires the chapter's quality review, including its named limits. At this baseline the Phase 5D acceptance column is pending for all stops. Previous releases and Home's existing evidence remain valid within their original scope.

| Stop                            | Core objectives by unit ID                                                                                                                   | Baseline at Phase 5C                                                                                                   | Milestone |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------- |
| 01 · Home (`home`)              | `lq-home-start`: `greet`, `name`, `spell`, `repair`. `lq-home-plaza`: `origins`, `people-things`, `place`, `direction`, `objects-map`, `bag` | RPG implemented, U01 and one card. Needs extension for complete Pre-A1/A1 objective coverage.                          | 5D-2A     |
| 02 · Mexico City (`mexico`)     | `lq-mexico-routines`: `routine`, `others`, `time`, `routine-ask`                                                                             | U02 and one card need extension. Full RPG pending at baseline.                                                         | 5D-1      |
| 03 · Cartagena (`colombia`)     | `lq-cartagena-food`. `likes`, `quantity`, `prices`, `order`                                                                                  | Five RPG missions and shared Study and review activities in revision 13. Acceptance tracked in the chapter validation. | 5D-2B     |
| 04 · Cusco (`peru`)             | `lq-cusco-past`: `past-be`, `past-ed`, `past-irreg`, `past-ask`                                                                              | Five missions and two journals in validation.                                                                          | 5D-2C     |
| 05 · Salvador (`brazil`)        | `lq-salvador-actions`: `now`, `habit-now`, `can-do`, `coordinate`                                                                            | Five RPG missions in revision 18. Revision 19 updates the postcard.                                                    | 5D-2D     |
| 06 · Lisbon (`chile`)           | `lq-valparaiso-plans`: `plans`, `offer`, `reschedule`                                                                                        | Revision 21 corrects learning identities and conversation grading in the five-mission RPG. Lisbon acceptance pending.  | 5D-3A     |
| 07 · Miami (`miami`)            | `lq-miami-experiences`: `ever`, `when-past`, `ready`                                                                                         | Five RPG missions in core 24 with U07 and the original reference card. Miami manual acceptance pending.                       | 5D-3B     |
| 08 · Hong Kong (`new-york`)     | `lq-nyc-options`: `compare`, `best-route`, `routes`, `interview`                                                                             | Five RPG missions, U08 reference and a Toronto handoff. See Hong Kong validation for automated and manual results.                                                                          | 5D-3C     |
| 09 · Toronto (`toronto`)        | `lq-toronto-signup`: `exist`, `rules`. `lq-toronto-messages`: `book`, `arrangement`, `invite`, `a2-check`                                    | Five missions and six A2 forms accepted in #43. | 5D-3D |
| 10 · London (`london`)          | `lq-london-disruptions`: `notices`, `conditions`, `confirm-info`                                                                             | Five missions and three B1 objectives accepted in #44. | 5D-4A |
| 11 · Paris (`paris`)            | `lq-paris-recommendations`: `define`, `recommend`, `agree-view`                                                                              | Five missions and three B1 objectives accepted in [#45](https://github.com/togekk39/LingoQuest/pull/45). | 5D-4B |
| 12 · Istanbul (`rome`)          | `lq-rome-problems`: `background`, `negotiate`, `followup`                                                                                    | Five missions and three B1 objectives accepted in #46. | 5D-4C |
| 13 · Cairo (`cairo`)            | `lq-cairo-instructions`: `unless`, `relay`, `adapt`                                                                                          | Five missions and three B1 objectives accepted in #47. | 5D-4D.1 |
| 14 · Singapore (`singapore`)    | `lq-singapore-followup`: `duration`, `ongoing`, `checkback`                                                                                   | Accepted in #48 with five missions and three B1 objectives. | 5D-4E.1 |
| 15 · Tokyo (`tokyo`)            | `lq-tokyo-permission`: `permission`, `preference`. `lq-tokyo-collaboration`: `summarize-project`, `handover`, `b1-check`                      | Accepted in #49 with seven missions and five B1 objectives. | 5D-4F.1 |
| 16 · Sydney (`australia`)       | `lq-hobart-risk`: `certainty`, `concede`, `recommend-risk`                                                                                   | Merged in #50 with seven missions and three B2 objectives. | 5D-5A |
| 17 · Wellington (`new-zealand`) | `lq-wellington-reporting`: `prior-past`, `attribute`, `long-input`, `proposal` | Merged in #51 with six missions and four B2 objectives. | 5D-5B |
| 18 · Nairobi (`kenya`)          | `lq-nairobi-agreements`: `deadline`, `passive`, `participation`, `mediate` | Merged in #52 with six missions and four B2 objectives. | 5D-5C |
| 19 · Cape Town (`south-africa`) | `lq-cape-town-sources`: `source-quality`, `synthesis`, `media-stance`, `argument`                                                            | Six missions and four B2 objectives. Independent review pending. | 5D-5D |
| 20 · Antarctica (`antarctica`)  | `lq-antarctica-protocol`: `protocol`, `brief`. `lq-antarctica-capstone`: `report-final`, `counterfactual`, `audience`, `b2-check`            | Card only. Core instruction and RPG pending.                                                                           | 5D-5      |

## Current milestone progress

Mexico City opened with five RPG missions and four new guide cards in revision 8. Revision 9 applies the Phase 5D-1 correction with reviewed prior instruction, contextual assessment and shared offline learning. Phase 5D-2A adds short from-zero lessons to the existing Home adventure and Study. Its ten objective mappings, item-level checks and remaining acceptance work are recorded in the Home validation. Phase 5D-2B builds the market, menu and restaurant adventure on the Phase 5D-2A merge through PR #32. Cartagena revision 13 uses catalog v8 and adds persistent orders, order changes and evidence for the forms used in each response. [Cartagena validation](PHASE_5D_CARTAGENA_VALIDATION.md) [Home validation](PHASE_5D_HOME_FOUNDATION_VALIDATION.md) · [Mexico City validation](PHASE_5D_MEXICO_VALIDATION.md) · [Chapter standard](PHASE_5D_CHAPTER_STANDARD.md)

Cusco revision 15 extends all four U04 objectives in five missions. Catalog v10 supplies the offline pack. The journals allow more than one inquiry order, while optional Review fills individual evidence gaps. The validation records evidence and open acceptance work. [Cusco validation](PHASE_5D_CUSCO_VALIDATION.md)

Miami core revision 24 and voice revision 5 in catalog v22 preserve the five-mission adventure, U07 and the original reference card. PR #41 adds the accepted response, timeline and evidence corrections. The Lisbon postcard opens the Miami route, and the exchange invitation opens Hong Kong. [Miami validation](PHASE_5D_MIAMI_VALIDATION.md)

Hong Kong adds five A2 missions, shared Story and Study activities, review, and a Toronto invitation. The chapter validation records the automated checks and their results. Human language and listening review, physical Android and learner outcomes remain pending. [Hong Kong validation](PHASE_5D_HONG_KONG_VALIDATION.md)

Toronto closes the A2 route with six independent forms, including a follow-up at least seven days after the first pass. [Toronto](PHASE_5D_TORONTO_VALIDATION.md)

London opens B1. Learners reconcile a notice with a timetable and an email, ask for two missing facts and relay a conditional plan. The B1 exit remains with Tokyo. [London](PHASE_5D_LONDON_VALIDATION.md)

Paris extends B1 with descriptions, individual recommendations, two group agreements and a podcast transfer. [Paris](PHASE_5D_PARIS_VALIDATION.md) Accepted in [#45](https://github.com/togekk39/LingoQuest/pull/45) · [828a4d4](https://github.com/togekk39/LingoQuest/commit/828a4d4ff88438028a516bf1a10017cd9675f81e) · [CI push](https://github.com/togekk39/LingoQuest/actions/runs/49319137116) · [CI PR](https://github.com/togekk39/LingoQuest/actions/runs/49319150496) · [APK](https://github.com/togekk39/LingoQuest/actions/runs/49319137252/artifacts/16772001098)

Independent review has accepted 15 of the 20 RPG chapters through [Tokyo](PHASE_5D_TOKYO_VALIDATION.md), merged in [#49](https://github.com/togekk39/LingoQuest/pull/49). [Sydney](PHASE_5D_SYDNEY_VALIDATION.md) merged in [#50](https://github.com/togekk39/LingoQuest/pull/50). Independent acceptance and device listening are tracked separately. [Wellington](PHASE_5D_WELLINGTON_VALIDATION.md) merged in [#51](https://github.com/togekk39/LingoQuest/pull/51). [Nairobi](PHASE_5D_NAIROBI_VALIDATION.md) merged in [#52](https://github.com/togekk39/LingoQuest/pull/52). Independent acceptance is pending. [Cape Town](PHASE_5D_CAPE_TOWN_VALIDATION.md) merged in [#53](https://github.com/togekk39/LingoQuest/pull/53). [Antarctica](PHASE_5D_ANTARCTICA_VALIDATION.md) is candidate 20 with a separate [B2 exit](PHASE_5D_B2_EXIT_VALIDATION.md). Tokyo chapter acceptance retains the [B1 exit](PHASE_5D_B1_EXIT_VALIDATION.md) limits, including human listening, calibration and pilot testing.

## Reuse of published Study lessons

These are editorial mappings to the approved objectives. They identify materials to retain or adapt and leave the existing lesson, item and learning IDs addressable. Check the construction, vocabulary sense, task dimension and prerequisites before treating any individual item as equivalent. Every row gives partial or supporting coverage. The remaining planned objectives need new material or a reviewed reuse mapping. [Published lesson inventory](curriculum/curriculum-audit.md#textbook-inventory-and-reuse-all-32-lessons) · [Learning registry](PHASE_5C_LEARNING_ARCHITECTURE.md#canonical-registry)

| Published lesson | Approved objective(s)                                             | Material available for reuse                                    |
| ---------------- | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| `u01_l01`        | `lq-home-start.greet`, `lq-home-start.name`                       | Opening dialogue and name patterns                              |
| `u01_l02`        | `lq-home-plaza.origins`, `lq-home-plaza.people-things`            | Family words and third-person descriptions                      |
| `u01_l03`        | `lq-home-plaza.people-things`, `lq-home-plaza.bag`                | Descriptions with `it` and `they`                               |
| `u01_l04`        | `lq-home-plaza.origins`                                           | Questions with `be` and origin replies                          |
| `u02_l01`        | `lq-mexico-routines.routine`                                      | Present-simple routine language                                 |
| `u02_l02`        | `lq-mexico-routines.others`                                       | Third-person agreement and family routines                      |
| `u02_l03`        | `lq-mexico-routines.others`                                       | Frequency and placement of adverbs                              |
| `u02_l04`        | `lq-mexico-routines.time`                                         | Daily scheduling and `at` plus time                             |
| `u03_l01`        | `lq-mexico-routines.routine-ask`, `lq-cartagena-food.likes`       | `do` and `does` questions in routine and food contexts          |
| `u03_l02`        | `lq-mexico-routines.routine-ask`, `lq-cartagena-food.likes`       | `don't` and `doesn't` with the base form                        |
| `u03_l03`        | `lq-home-start.repair`, `lq-salvador-actions.can-do`              | Simple requests and requests for repetition                     |
| `u03_l04`        | `lq-home-plaza.place`, `lq-toronto-signup.exist`                  | Location and existence phrases                                  |
| `u04_l01`        | `lq-cusco-past.past-be`                                           | `was` and `were` with past-time anchors in ¿Dónde estabas ayer? |
| `u04_l02`        | `lq-cusco-past.past-ed`                                           | Regular past forms and -ed sounds in Lo que hicimos ayer        |
| `u04_l03`        | `lq-cusco-past.past-irreg`                                        | Recuerdos del mercado with individual forms and event order     |
| `u04_l04`        | `lq-cusco-past.past-ask`                                          | `did` with the base verb in El detalle que falta                |
| `u05_l01`        | `lq-salvador-actions.now`, `lq-salvador-actions.habit-now`        | First-person descriptions of current actions                    |
| `u05_l02`        | `lq-salvador-actions.now`, `lq-salvador-actions.coordinate`       | Kitchen actions and third-person agreement                      |
| `u05_l03`        | `lq-salvador-actions.habit-now`, `lq-salvador-actions.coordinate` | Negative progressive forms                                      |
| `u05_l04`        | `lq-salvador-actions.coordinate`                                  | Questions about current actions                                 |
| `u06_l01`        | `lq-valparaiso-plans.plans`                                       | Intentions with `going to`                                      |
| `u06_l02`        | `lq-valparaiso-plans.plans`, `lq-valparaiso-plans.reschedule`     | Questions about plans                                           |
| `u06_l03`        | `lq-valparaiso-plans.offer`                                       | Offers with `will`                                              |
| `u06_l04`        | `lq-valparaiso-plans.reschedule`                                  | `won't` and alternatives                                        |
| `u07_l01`        | `lq-miami-experiences.ever`                                       | Experience questions and past participles                       |
| `u07_l02`        | `lq-miami-experiences.ever`                                       | Experience exchanges with `ever`                                |
| `u07_l03`        | `lq-miami-experiences.ready`                                      | Preparation checks with `yet`                                   |
| `u07_l04`        | `lq-miami-experiences.when-past`                                  | Dated past follow-ups                                           |
| `u08_l01`        | `lq-cartagena-food.order`, `lq-toronto-messages.book`             | Polite requests with `would like`                               |
| `u08_l02`        | `lq-home-plaza.direction`, `lq-nyc-options.routes`                | Directions and imperatives                                      |
| `u08_l03`        | `lq-nyc-options.compare`, `lq-nyc-options.best-route`             | Comparatives and route choices                                  |
| `u08_l04`        | `lq-nyc-options.routes`, `lq-nyc-options.interview`               | Reasons with `because` and job examples                         |

## Home foundation and existing material

| Home objective                | Retained material                            | Foundation extension                                                                           |
| ----------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `lq-home-start.greet`         | `hello`, `u01_l01`                           | Arrival, departure and politeness cues with audio.                                             |
| `lq-home-start.name`          | `hello`, `u01_l01`, `u01_l04`                | Beginner examples for pronouns and name patterns before a new name task.                       |
| `lq-home-start.spell`         | Personal name from the existing introduction | A–Z, letter names and sound contrasts, registration and digit practice.                        |
| `lq-home-start.repair`        | Request model in `u03_l03`                   | Instruction words, fixed repair phrases and repeat, slow-down and meaning options in dialogue. |
| `lq-home-plaza.origins`       | `u01_l01`, `u01_l02`, `u01_l04`              | Choice of person and origin in short travel exchanges.                                         |
| `lq-home-plaza.people-things` | `u01_l02`, `u01_l03`                         | Person, object, description and quantity contrasts.                                            |
| `lq-home-plaza.place`         | `bus`, `u03_l04`                             | Where questions, places and bus number information.                                            |
| `lq-home-plaza.direction`     | `bus`, `u08_l02`                             | Ordered route commands with distinct starts and destinations.                                  |
| `lq-home-plaza.objects-map`   | Adjacency in `bus` and `bag`                 | More position words and concrete object arrangements.                                          |
| `lq-home-plaza.bag`           | `bag`, `u01_l03`                             | Color, ownership questions and descriptions for another lost item.                             |

The goals are unchanged. Story and Study open the same reviewed foundation material, and the old lesson and mission IDs remain addressable. Home and Mexico City share the canonical IDs for equivalent number words. [Home validation](PHASE_5D_HOME_FOUNDATION_VALIDATION.md) · [Vocabulary plan](curriculum/vocabulary-coverage-plan.md)

## Milestones and acceptance

| Milestone                         | Deliverable and acceptance evidence                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5D-1 · Mexico City and correction | Deliver the A1 market adventure and apply the chapter standard to each reviewed prerequisite, assessment, remediation path and challenge. Complete revision 9 verification and record the results in the Mexico validation.                                                                                                                                                                                                     |
| 5D-2A · Home Pre-A1 foundation    | After accepting the Mexico correction, strengthen Chapter 1 with A–Z and name spelling, basic digits, listening and pronunciation, common instructions, requests for repetition and everyday vocabulary. Practice across the ten existing `lq-home-start` and `lq-home-plaza` objectives. Record uncovered modes and remaining trials before starting Cartagena.                                                                |
| 5D-2B · Cartagena                 | Review the five missions, verified prior teaching, contextual English responses, remediation and compatible offline packs. Record the device and learner checks before starting Cusco.                                                                                                                                                                                                                                          |
| 5D-2C · Cusco                     | Verify both journals, exact evidence and error repair, challenge eligibility, delayed retention, and offline handoff. Record physical Android and learner checks.                                                                                                                                                                                                                                                               |
| 5D-2D · Salvador                  | Five missions, a shared kitchen and a photo display in Brazil 18. Chapter acceptance is in progress.                                                                                                                                                                                                                                                                                                                            |
| 5D-2E · Global route rebalance    | Release the Lisbon, Hong Kong, Istanbul and Sydney cards and the Salvador handoff in catalog v14. Accept this phase before developing the Lisbon RPG.                                                                                                                                                                                                                                                                           |
| 5D-3A · A2 · Lisbon               | Validate the Lisbon plan, invitation, offer and two backup paths in revision 21. [Validation](PHASE_5D_LISBON_VALIDATION.md)                                                                                                                                                                                                                                                                                                    |
| 5D-Voice · Unified offline voice  | Verify voice inventory, exact listening assets, character consistency, downloads and playback without system speech from Home through Lisbon. Use the approved Kokoro character profiles and retain the exact historical listening stimuli. Record automated results, listening review and physical Android checks. Physical device and listening checks remain open for acceptance. [Validation](PHASE_5D_VOICE_VALIDATION.md) |
| 5D-3B · A2 · Miami                | Deliver the five Miami missions and the PR #41 corrections in core revision 24 and voice revision 5 through catalog v22. Cover experiences, past details and preparation in Story, Study and review. Track content acceptance and physical Android listening separately. [Validation](PHASE_5D_MIAMI_VALIDATION.md)                                                                                                                                                 |
| 5D-3C · A2 · Hong Kong            | Interview travelers, compare and revise accessible routes, and apply the language in a volunteer interview. Track automated checks and the pending human, physical Android and learner acceptance. [Validation](PHASE_5D_HONG_KONG_VALIDATION.md)                                                                                                                                                                                                                                                                                                                                                          |
| 5D-3D · A2 · Toronto | Catalog v28. Core 8 and Voice 4 preserve the reference card and support six forms. Accepted in #43. |
| 5D-4A · B1 · London | Catalog v30. Core 8 and Voice 4 accepted in #44. |
| 5D-4B · B1 · Paris | Catalog v32. Core 8 and Voice 4 accepted in #45. |
| 5D-4C · B1 · Istanbul | Catalog v33 · Core 20 and Voice 3 supplied the review baseline. |
| 5D-4C.1 · B1 · Istanbul | Catalog v34 · Core 21 and Voice 4 separate evidence for reports, requests and receipt questions. |
| 5D-4C.2 · B1 · Istanbul | Accepted in #46. Core 21 preserves statement intent in mixed requests and diagnoses reviewed repairs. |
| 5D-4D · B1 · Cairo | Catalog v35 · Core 7 and Voice 3. Baseline for the assessment corrections. |
| 5D-4D.1 · B1 · Cairo | Catalog v36 · Core 8 and Voice 4. Cross-stage grading and ordered instructions corrected. Accepted in #47. |
| 5D-4E.1 · B1 · Singapore | Catalog v38 · Core 8 and Voice 4. Accepted in #48. |
| 5D-4F.1 · B1 · Tokyo | Catalog v40 · Core 8 and Voice 4. Accepted chapter 15 with six independent B1 forms. |
| 5D-5A · B2 · Sydney | Catalog v41 · Core 20 and Voice 3 supplied the review baseline. |
| 5D-5A.1 · B2 · Sydney | Catalog v42 · Core 21 and Voice 4. Baseline for the second review. |
| 5D-5A.2 · B2 · Sydney | Catalog v43 · Core 22 and Voice 5. Baseline for the third review. |
| 5D-5A.3 · B2 · Sydney | Catalog v44 · Core 23 and Voice 6. Candidate 16 awaits independent acceptance. |
| 5D-5A.4 · B2 · Sydney | [Audit complete and matrix frozen](PHASE_5D_ENGLISH_AUDIT.md). |
| 5D-5A.5 · B2 · Sydney | [Implemented shared clause matching and review continuity](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v45, Core 24 and Voice 7. |
| 5D-5A.6 · B2 · Sydney | Compatibility checks passed on `66224f62`. The subsequent review identified five defects. |
| 5D-5A.7 · B2 · Sydney | [Grading and evidence corrections](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v46, Core 25 and Voice 8. Independent acceptance remains pending. |
| 5D-5A.8 · B2 · Sydney | [Fact boundaries, conditionals and review evidence](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v47, Core 26 and Voice 9. Independent review pending. |
| 5D-5A.9 · B2 · Sydney | [Paragraphs, advisory facts, transcripts and transfer](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v48, Core 27 and Voice 10. Independent review pending. |
| 5D-5A.10 · B2 · Sydney | [Attribution, conditions, credit and drafts](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v49, Core 28 and Voice 11. Review found five blockers. |
| 5D-5A.11 · B2 · Sydney | [Reports, decisions, hints and diagnoses](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v50, Core 29 and Voice 12. Review found five blockers. |
| 5D-5A.12 · B2 · Sydney | [Confirmation history, transcript exposure and clause composition](PHASE_5D_SYDNEY_VALIDATION.md). Catalog v51, Core 30 and Voice 13. Independent review pending. |
| 5D-5B · B2 · Wellington | [Field reports and a measurable proposal](PHASE_5D_WELLINGTON_VALIDATION.md). Catalog v53, Core 7 and Voice 4. Independent review pending. |
| 5D-5C · B2 · Nairobi | [Shifts, consent and a handover](PHASE_5D_NAIROBI_VALIDATION.md). Catalog v54, Core 7 and Voice 3. Only Nairobi was authorized. Independent review pending. |
| 5D-5D · B2 · Cape Town | [Two accounts of a ferry departure](PHASE_5D_CAPE_TOWN_VALIDATION.md). Catalog v56, Core 9 and Voice 4. Ends at the Antarctica invitation. |
| 5D-5E · B2 · Antarctica | [The last message home](PHASE_5D_ANTARCTICA_VALIDATION.md). Catalog v57, Core 7 and Voice 3. Independent acceptance pending. |
| 5D-6 · Final verification         | Reconcile the matrix against implementation and evidence for all 83 goals. Check route continuity, pack compatibility and each CEFR band's claims against its assessed Can-do descriptors.                                                                                                                                                                                                                                      |

Develop and review each chapter before beginning formal content for the next chapter. For each chapter, record source and translation checks, instructional prerequisites, accepted and rejected answers, audio and art coverage, story continuity, modality coverage, alternate assessments, remediation and optional challenge gates. Reuse canonical learning IDs, keep independent evidence distinct from practice and self-checks, and check pause/resume, versioned offline install and prior progress. Verify the curriculum and packs, run unit and browser tests, and build Web, Android and APK. Record device checks and human review separately from automated results. [Chapter standard](PHASE_5D_CHAPTER_STANDARD.md) · [Quality criteria](PHASE_5B_CONTENT_AUDIT.md) · [Learning evidence](PHASE_5C_LEARNING_EVIDENCE.md) · [Adaptive review](PHASE_5C_ADAPTIVE_REVIEW.md)

### 5D-Voice D · Playback and listening accessibility

The catalog v20 integration adds five pitch-preserving playback speeds, a compact local control, guided listening alongside normal-rate independent listening, and a duration-based playback watchdog. Physical Android listening is a separate acceptance gate before the next chapter. [Acceptance checks](PHASE_5D_VOICE_VALIDATION.md#phase-5d-voice-d--catalog-v20)
