# Phase 5D-3B Miami validation

[Español (Latinoamérica)](PHASE_5D_MIAMI_VALIDATION.es-419.md) · [Item checklist](PHASE_5D_MIAMI_VALIDATION.items.tsv)

Miami is the seventh stop at the A2 target level. Its stable chapter ID is `miami`, its core unit is `lq-miami-experiences`, and its Study unit is `u07`. The development baseline is `4150b6a6cf9468dedafedd2b8a3575de64b814a9`, the merge of the unified voice and listening follow-up work. The Miami stamp tracks chapter progress. Independent speech, pronunciation, retention and other A2 outcomes are tracked through their own evidence and acceptance checks. [Roadmap](PHASE_5D_ROADMAP.md) · [Baseline PR #39](https://github.com/togekk39/LingoQuest/pull/39)

## Five missions

| Mission and stable ID                           | Playable route and saved result                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una postal desde Lisboa · `miami-postcard`      | Open Inês’s Lisbon postcard and share it with Kim. Sam and Luz accompany the player. Kim coordinates activities and Nico manages tickets and transport. Recall how to ask about the past, suggest a change and offer to help. Begin a notebook for the meeting.                     |
| ¿Alguna vez lo has hecho? · `miami-experiences` | Hear the two travelers’ experiences, examine their profile cards and ask Kim and Nico in either order. Use the verified experiences to identify who can discuss the museum and who can explain taking the train. Write and self-check two undated statements, including a negative. |
| La historia detrás de la foto · `miami-photo`   | Open the bay photograph and ask for dates and details. Record the speaker, event and finished time in the timeline. Practice pairing an undated experience with a dated past detail.                                                                                                |
| Antes de salir · `miami-ready`                  | Hear the status of four items, check preparations with the travelers, then agree on a pending job and record its completion. Write a three-item update. A phone ticket counts as valid in this simulated outing and printing remains optional.                                      |
| Otro grupo, otra salida · `miami-picnic`        | Use a separate world state for Maya and Leo’s club picnic. Ask about an experience, follow up on a past detail and check the club’s food, water and blanket. Record a progress update and save Mei’s invitation.                                                                    |

The gathering takes place at Bayfront Park on Biscayne Bay. The photograph is set near Pérez Art Museum Miami, and the club meets in Coconut Grove’s Peacock Park. Miami’s airport rail link gives the ticket conversation a local reference. The chapter uses original illustrations of the waterfront settings. The characters, gatherings, travel dates, photograph and ticket conditions belong to the simulated story. [Bayfront Park](https://www.miami.gov/Parks-Public-Places/Find-a-Park/Bayfront-Park) · [Pérez Art Museum Miami](https://www.pamm.org/en/visit/) · [Miami International Airport ground transportation](https://www.miami-airport.com/public-transportation.asp) · [Peacock Park](https://www.miami.gov/Parks-Public-Places/Find-a-Park/Peacock-Park)

The Miami-Dade County GIS records place Bayfront Park at 301 Biscayne Blvd, Peacock / K. Myers Park at 2820 McFarland Rd, Pérez Art Museum Miami at 1103 Biscayne Blvd, and Miami Airport Station at 3800 NW 25th St. The County’s 2014 GIS records were checked from pinned public GeoJSON copies after the operator sites returned HTTP 403 in the development environment. [Municipal parks](https://github.com/youanden/miami-dade-recreation-and-culture-gis/blob/2cfeb07ee284c36355fc6dbee9320d5e38389f79/RECREATIONAL/MUNICIPALPARK.geojson) · [Cultural venues](https://github.com/youanden/miami-dade-recreation-and-culture-gis/blob/2cfeb07ee284c36355fc6dbee9320d5e38389f79/RECREATIONAL/CULTUREVENUE.geojson) · [Metrorail stations](https://github.com/youanden/miami-dade-transportation-gis/blob/5c5472da503b5d30662804f176bf232fab50fd45/RAILROAD%20AND%20METRORAIL/METRORAILSTATIONS.geojson)

The park and museum coordinates are near the NOAA marine zone for Biscayne Bay. The neighborhood map places Peacock Park in Coconut Grove. [NOAA marine zone AMZ630](https://github.com/KDE/foss-public-alert-server/blob/4a33da43dc19b12906112055ce3bd3a96d88982a/foss_public_alert_server/alertHandler/data/UGC/AMZ630.geojson) · [Miami neighborhood boundaries](https://github.com/districtr/districtr/blob/76ef70836cc27b7c6f36573e9f5a9b971c5d9da7/assets/boundaries/miami/neighborhoods.geojson)

The preceding handoff uses `lisbon-miami-postcard` and `lisbon-miami-postcard-read`. Direct Story starts from a copy that Luz can share when the historical souvenir is absent. Miami’s `miami-hong-kong-invitation` names an exchange in Central and asks the travelers to compare ways across Victoria Harbour. The next stop keeps `new-york` as its stable ID and opens the published Hong Kong card. [Lisbon handoff](../content/source/lisbon-story.ts) · [Miami story](../content/source/miami-story.ts) · [Hong Kong card](../content/source/chapter-lessons-west.ts)

## Instruction and assessment

| Core objective                   | Study lessons        | Instructions and evidence                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lq-miami-experiences.ever`      | `u07_l01`, `u07_l02` | Use `have` and `has` with a past participle, place `ever` in a question and `never` in an affirmative form with negative meaning, and distinguish past and participle. Teach `once`, `abroad` and `have been to` with `be → was/were → been`. Listen for the travelers’ experiences, read the two profiles, type questions in an information gap and practice speaking and writing undated experiences. |
| `lq-miami-experiences.when-past` | `u07_l04`            | Contrast `Have you ever taken…?` and `When did you take…?`. Teach `museum`, `photo`, `ticket`, `first time`, `last year` and the past forms needed by the timeline. Listen and read for dated details, ask and record who did what and when, and rehearse the two forms aloud.                                                                                                                          |
| `lq-miami-experiences.ready`     | `u07_l03`            | Read and listen to affirmative, interrogative and negative status updates with `already`, `just` and `yet`. Teach the meanings of `pack` and `passport`, the preparation participles and `will` with a base verb for commitments. Ask about two preparations, compare the replies with the checklist, rehearse an oral update and write a three-item report.                                            |

Reused learning IDs retain their original meanings and forms. Instruction separates `take → took → taken`, `buy → bought → bought`, `bring → brought → brought` and `try → tried → tried`. The item checklist identifies the reviewed teaching cards, exact references, acceptable and incorrect responses and relevant recordings. Direct Study uses the same activity definitions with a reproducible scenario snapshot. [Teaching](../content/source/miami-lessons.ts) · [Assessment](../content/source/miami-assessments.ts)

| Mission | First teaching and focal vocabulary                                                                                                                                                   | Forms recalled in that route                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1       | `miami-teach-recall` and `miami-teach-experiences` introduce `postcard`, `group`, `outing`, `try`, `once`, `never`, `abroad` and `been to`.                                           | `go/went`, `did + base`, `last weekend`, `market`, `going to` and `will`.                                                        |
| 2       | `miami-teach-ever` introduces `ever`, `before`, `train` and `airport` for the information gap. It teaches the subject–auxiliary order change and brief positive and negative replies. | `tried`, `taken`, `been to`, `museum`, and both auxiliaries on a direct Study start.                                             |
| 3       | `miami-teach-dated` introduces the dated uses of `photo`, `first time`, `last year`, `last May`, and `last June`.                                                                     | `ever`, the base `take`, its past `took` and participle `taken`, `did`, and `yesterday`.                                         |
| 4       | `miami-teach-ready` introduces `already`, `just`, `yet`, `pack`, `passport`, `travel folder`, `print` and `check` with `packed`, `printed`, `checked`, `bought` and `brought`.        | `ticket`, `bag`, `have/has`, `will + base`, and `I'll`.                                                                          |
| 5       | `miami-teach-transfer` introduces `picnic`, `club` and `picnic blanket` in the club's alternate scenario.                                                                             | Experience questions, dated follow-ups, `food`, `water`, `blanket`, `brought`, `bought`, `packed`, and status versus commitment. |

Optional speaking activities support listening to a model, repetition and local recording comparison. Learners can skip recording. Self-assessed writing and speaking use a task, an audience and observable rubric criteria. Device recording or a recognition transcript supplies practice evidence. Independent oral interaction and intelligibility await observation.

## Scenario checks

The experience and dated turns expose fixed event facts. Asking supplies information in the notebook. A valid dated record has the right person, action and time. The open scene, selected interlocutor, known facts, checklist, draft and submitted result use the adventure checkpoint. The picnic’s roster, task keys and saved history are separate from the first group’s. [Scenario definitions](../content/source/miami-scenarios.ts) · [Engine](../packages/offline-engine/src/experience-scenario.ts)

| Example                                                                                              | Expected state and evidence                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An experience question uses the correct interlocutor, verb and object.                               | The reply reveals the authored fact in either supported inquiry order. The question is assessed against the construction it uses.                                                                            |
| A past detail says `I took it last June` where the speaker and event support it.                     | The finished time can be recorded. `I have taken it last June` triggers guidance about using simple past with this completed time.                                                                           |
| `Have you packed the bag yet?`, `I haven’t packed it yet` and `I’ll pack it`.                        | A question checks status. A negative reports pending work. A valid commitment records an owner and the promised state. The corresponding completion requires a valid action with the correct owner and item. |
| An accepted reassignment, repeated submission or assertion with a mismatched person, date or object. | A permitted change updates the active commitment. Duplicate submissions retain the existing result and reward. A mismatched fact leaves the valid notebook and checklist entries intact.                     |

Kim's photo is from last May, and Nico took the airport train last June. The experience questions can lead with either traveler. The first preparation path assigns passport checks to the player and the travel folder to Nico, then transfers the folder to Kim. The second gives the folder to the player and the passports to Kim, then transfers the passports to Nico. Both paths require matching completed work before departure. Kim’s bag check plays “I’ve just packed my bag.” Checking printed tickets with Nico plays “I haven’t printed them yet, but I have them on my phone.” In the club scene, Maya's experience with the picnic blanket is from last April. The food and water start ready, and completing the blanket task satisfies the club's remaining condition. [Scenario test paths](../content/source/miami-scenario-review.ts)

## Adaptive practice and challenges

Review uses the same canonical targets and distinguishes guided repair, independent confirmation and delayed retention. A listening error can leave remediation pending alongside an assisted-listening confirmation. The independent follow-up has its own context, text, asset ID and digest. It uses the designated recording at 1× in the active attempt. Starting a slower play or using a transcript or hint marks the supported attempt. Cancelled and expired runs are bound to their original attempt. Unavailable or exhausted listening confirmations remain pending while other review is available. Same-day transfer and delayed retention use distinct records. [Practice bank](../content/source/miami-practice.ts) · [Voice validation](PHASE_5D_VOICE_VALIDATION.md#listening-remediation-and-confirmation)

Miami supplies 10 Grammar Rush, 5 Cloze Battle and 4 Reading Quest candidates. An audited candidate requires prior instruction for its exact language and successful unaided normal practice in the relevant ability. The existing journey run selects eligible chapter variants within its normal question count and timing. Story completion uses untimed missions. [Challenge candidates](../content/source/miami-challenges.ts) · [Evidence gate](../packages/offline-engine/src/challenge-learning.ts)

The first independent listening item, guided repair and two distinct confirmation candidates for each objective are listed below. A confirmation can be used only while it remains eligible for the current pending review.

| Objective   | Story and Study listening | Guided repair               | Candidate confirmations                                      |
| ----------- | ------------------------- | --------------------------- | ------------------------------------------------------------ |
| `ever`      | `miami-ever-listen`       | `miami-repair-ever-listen`  | `miami-confirm-ever-listen`, `miami-confirm-ever-listen-2`   |
| `when-past` | `miami-dated-listen`      | `miami-repair-dated-listen` | `miami-confirm-dated-listen`, `miami-confirm-dated-listen-2` |
| `ready`     | `miami-ready-listen`      | `miami-repair-ready-listen` | `miami-confirm-ready-listen`, `miami-confirm-ready-listen-2` |

## Package, media and verification

The catalog associates the immutable Miami core with a verified voice manifest. The core carries instructional and scenario material, voiced activity references and review metadata. Voice installation verifies the manifest and media before activation and keeps the previously usable installation if interrupted or corrupt. The historical Miami card and U07 work retain their original scope. Completed eligible text practice can remain available through the review archive after removing chapter media. [Pack format](CHAPTER_PACKS.md) · [Voice architecture](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.md)

Catalog v20 stays at Miami core revision 7 and voice revision 3. The candidate is catalog v21 with core revision 8 and voice revision 4. Sam (`am_michael`) and Luz (`af_bella`) use their existing profiles. Kim (`af_sarah`) and Nico (`am_puck`) use their Miami profiles. Maya (`af_nova`) and Leo (`am_echo`) use chapter-scoped profiles. Required new listening has an activity-specific `@voice-1` recording. [Earlier catalog](../apps/mobile/public/chapter-packs/catalog-v20.json) · [Candidate catalog](../apps/mobile/public/chapter-packs/catalog-v21.json) · [Voice profiles](../content/voice/profiles.v1.json)

| Artifact                                                                                  |     Bytes | SHA-256                                                            |
| ----------------------------------------------------------------------------------------- | --------: | ------------------------------------------------------------------ |
| [Miami core revision 8](../apps/mobile/public/chapter-packs/8/miami.json)                 | 1,467,477 | `e5a55bb4834ffc166787060b014e751e75d970abef5039ba036388dc10483c81` |
| [Miami voice manifest revision 4](../apps/mobile/public/chapter-packs/voice/miami/4.json) |   329,067 | `2e21a99a5527988c3085bce14debf5bd735573431846021e664bab8e0a5d82a0` |

Miami voice revision 4 maps 1,026 playback occurrences to 522 asset identities and 322 distinct MP3s. The MP3s total 3,323,520 bytes across four verified delivery chunks. Coverage found the designated packaged recording at all 1,026 Miami playback points, including 44 state-dependent replies and 12 distinct assessment recordings, with zero missing. Catalog-wide verification covered 5,564 playback points, 789 state-dependent replies and 296 formal listening recordings. The 284 historical listening digests were preserved. The item checklist pins each designated listening recording by asset ID, revision and digest. Catalog v21 changes only Miami’s entry and keeps card evidence at `cardRevision: 7`. [Voice inventory and coverage](PHASE_5D_VOICE_COVERAGE.json) · [Item checklist](PHASE_5D_MIAMI_VALIDATION.items.tsv)

### Automated checks

The curriculum verifier accepted 6 teaching steps, 87 assessments, 19 challenge items, and 251 grading checks for Miami. The checklist records 116 teaching, assessment, speaking and challenge entries. The focused scenario, assessment and evidence suites passed 24 tests. The course release check and seven pronunciation tests passed. The packed challenge, archive and formal listening verification passed six focused tests. `npm run check` passed type checking and lint.

The focused engine suites exercise the two experience orders, the two preparation assignments, a reassignment, invalid updates, checkpoint restoration, natural answers, and the listening repair and confirmation inventories. The challenge tests check all 19 keys and their distractors, obtain qualifying skill evidence through direct Study and submit actual journey runs of 10, 5 and 4 questions. The same regression removes the installed Miami pack and answers a delayed archived writing item without relying on media. [Scenario tests](../packages/offline-engine/test/miami-scenario.test.ts) · [Assessment tests](../packages/offline-engine/test/miami-assessments.test.ts) · [Challenge runs](../packages/offline-engine/test/miami-challenges.test.ts)

The browser suite covers the Miami Study and Story entry points, offline listening, pack upgrade from core 7, resumable state and the five missions at phone width. It includes checks for guided and independent audio and a separate picnic. [Miami browser tests](../tests/e2e/miami.spec.ts) · [Lisbon browser handoff](../tests/e2e/lisbon.spec.ts)

`npm test` passed all 243 tests, including 8 native speech recognition, 17 API, 57 course-pack and 161 offline-engine tests. The chapter package verifier passed across all 21 catalogs. Voice coverage and integrity verification passed. The browser upgrade regression preserved legacy Miami and U07 records after checking the downloaded package. Direct Study passed the real offline playback check, including wrong answer, retry and transcript support, guided review and a distinct independent confirmation.

The Web export bundled 3,034 modules and 93 offline shell files. The Android Expo export bundled 3,344 modules and produced the Hermes bundle. The standalone signed APK and commit-bound CI are tracked with the Draft PR build results.

Run the release-candidate checks against the catalog and media pinned to the Draft PR commit.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run check
npm test
npm run build:web
npm run test:e2e
npm run build:android
npm run build:apk
```

### Phone-size browser captures

The 390 × 844 captures show the installed chapter in the browser. The checklist shows the resumed checkpoint, and the commitment screen shows a promise with its owner. [Postcard](screenshots/miami-postcard.jpg) · [Experience notebook](screenshots/miami-experiences.jpg) · [Timeline](screenshots/miami-timeline.jpg) · [Checklist](screenshots/miami-checklist.jpg) · [Commitment](screenshots/miami-commitment.jpg) · [Club picnic](screenshots/miami-picnic.jpg) · [Passport and Hong Kong card](screenshots/miami-passport.jpg)

The Study captures show the first listening task and a separate independent confirmation. [Study listening](screenshots/miami-study-listening.jpg) · [Independent confirmation](screenshots/miami-listening-confirmation.jpg)

### Open acceptance

- Review the en-US task wording, keys, contextual alternatives and rubrics with a qualified language reviewer. Review the es-419 explanations, feedback and translations separately.
- Listen to the rendered recordings on a physical Android phone, including Kim and Nico’s statements, Sam and Luz’s cross-chapter consistency, each state reply and the exact formal listening and confirmation recordings. Check intelligibility, pacing, names, contractions and meaning at the supported rates. The earlier Home through Lisbon physical listening checks remain open.
- Verify on a physical Android phone with system speech unavailable. Review first install, airplane mode, interrupted updates, backgrounding, soft keyboard, screen reader, microphone permissions and voice recording comparison.
- Observe learners in independent spoken interactions and measure delayed retention before accepting those outcomes. The development build and Draft PR are for acceptance review.
