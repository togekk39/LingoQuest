# Phase 5D Voice validation

[Español (Latinoamérica)](PHASE_5D_VOICE_VALIDATION.es-419.md)

Use the [per-requirement TSV](PHASE_5D_VOICE_COVERAGE.tsv) and [JSON summary](PHASE_5D_VOICE_COVERAGE.json) to review playback coverage. Requirements are counted by the places learners can actually use voice, including the speaker, purpose and reviewable state-dependent outcome. File counts describe media size and provenance. Approval requires all necessary entries, successful playback in the regular app, reviewed audio quality and offline device checks.

## Integration and baseline

PR [#38](https://github.com/togekk39/LingoQuest/pull/38) merged at `7365271b41b9f544cba0f24e46e3147fa3df9953`. PR [#37](https://github.com/togekk39/LingoQuest/pull/37) followed at `a18d66323b09fb97077e1affc4e4990782f02261`, the starting point for this work. Catalog v16 already combines Lisbon revision 21 with the five revision 20 voice updates. Its core material includes the corrected vocabulary identities, Plan Scenario, Story and Study state separation and targeted remediation.

The PR #37 preview at `8c10e59` had its own commit-pinned v15 catalog with Lisbon content. The v15 catalog on main came from PR #38 and kept the prior Lisbon card. The v16 catalog on main serves Lisbon revision 21. GitHub lists `v2.1.0` and `v1.0.0` as stable app releases. Development APKs can still read their exact historical catalogs at the pinned commits. Catalog v17 uses new revision 22 core packages and revision 1 voice manifests for the six adventures. The other 14 chapter entries retain their v16 contents. [Stable releases](https://github.com/togekk39/LingoQuest/releases) · [Chapter packs](CHAPTER_PACKS.md)

The starting v16 rows describe embedded audio keys and packaged bytes. Multiple keys can identify the same recording. The NPC column describes the recently added Piper reply keys. The rest include Flite, authored recordings and other earlier packaged clips. The starting app used system speech first in some Story and Study entry points, even when a recording existed.

| Chapter                | Revision | Package bytes | Embedded audio keys | Piper NPC reply keys |
| ---------------------- | -------: | ------------: | ------------------: | -------------------: |
| Home (`home`)          |       20 |     8,175,382 |                 341 |                    1 |
| Mexico City (`mexico`) |       20 |     4,475,580 |                 298 |                    7 |
| Cartagena (`colombia`) |       20 |     6,533,072 |                 518 |                  281 |
| Cusco (`peru`)         |       20 |     3,830,612 |                 208 |                   28 |
| Salvador (`brazil`)    |       20 |     5,235,758 |                 416 |                  127 |
| Lisbon (`chile`)       |       21 |     4,631,019 |                 216 |                    0 |

The audit reports separate rates for an existing asset, a neural recording, availability in the regular playback path, supported dynamic replies, and assets playable without system speech. Review the missing rows by chapter and purpose before accepting coverage. Distinguish compatibility recordings from the final candidate voices when reading the results. [Historical NPC media](PHASE_5D_NPC_VOICE.md) · [Voice architecture](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.md)

## Historical catalog v17 coverage audit

The static inventory includes all 20 published travel cards, 32 Study lessons, RPG Story, Review, placement and pronunciation. It excludes text-only activities and arbitrary learner text. Team and Plan use their actual evaluators over bounded supported cases. The 285 observed Team replies still require regular app acceptance.

| Requirement measure                                                    |  Baseline v16 |   Current v17 |
| ---------------------------------------------------------------------- | ------------: | ------------: |
| Six RPG chapters with a packaged asset                                 | 3,795 / 3,897 | 3,795 / 3,897 |
| Six RPG chapters with known neural audio                               |   653 / 3,897 |   653 / 3,897 |
| Six RPG chapters with profile-matched neural audio                     |     0 / 3,897 |     0 / 3,897 |
| Six RPG chapters on the packaged playback path without system speech   | 2,713 / 3,897 | 3,795 / 3,897 |
| Supported dynamic replies with media                                   |     695 / 745 |     695 / 745 |
| Formal listening entries with the exact recording in the playback path |     277 / 284 |     284 / 284 |
| Entire inventory on the packaged playback path without system speech   | 3,072 / 4,386 | 4,284 / 4,386 |

The 102 missing rows comprise 40 pronunciation drill entries and 12 original course mission dialogue entries in Home, and 50 dynamic speaker-and-text combinations in Lisbon. Resolve these gaps before accepting complete offline audio. The migrated neural audio contributes to resource availability. The candidate character profiles and their samples are awaiting approval and are separate from the migrated catalog. [Per-item coverage](PHASE_5D_VOICE_COVERAGE.tsv) · [Coverage totals](PHASE_5D_VOICE_COVERAGE.json)

## Catalog v17 media sizes

| Chapter     | Core bytes | Voice manifest bytes | MP3 bytes | Distinct MP3s in pack |
| ----------- | ---------: | -------------------: | --------: | --------------------: |
| Home        |  5,446,887 |              231,010 | 1,968,508 |                   326 |
| Mexico City |  1,145,689 |              173,194 | 2,479,576 |                   296 |
| Cartagena   |  1,464,611 |              309,146 | 3,780,196 |                   517 |
| Cusco       |  1,572,103 |              126,524 | 1,687,352 |                   208 |
| Salvador    |  1,491,635 |              244,824 | 2,768,134 |                   413 |
| Lisbon      |  1,463,043 |              132,557 | 2,369,208 |                   216 |

The v17 migration copies the released audio bytes into separate files. There are 1,760 distinct MP3s totaling 13,873,129 bytes across the six packs. Storing each pack's files separately would use 15,052,974 media bytes. The migration adds zero newly synthesized teaching recordings. Core revision 22 carries the prior `voicePack.materialRevision` of 20 or 21 so voice delivery can advance while existing evidence and challenge requirements continue to use the same formal version. [Catalog v17](../apps/mobile/public/chapter-packs/catalog-v17.json)

## Initial v17 checks and release records

Run this set on the candidate revision and record its commit and actual results. The audio integrity command checks the recorded inventory and media while the strict command also checks coverage. A suite run from an earlier PR validates that earlier revision.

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
npm run build:android
npm run build:apk
npm run test:e2e
```

Use `npm run --silent voices:audit -- --requirements` to export the structured requirements for profile and audio preparation.

Run `npm run preview` before Playwright and use the default localhost origin or the configured `E2E_BASE_URL`. Record Push CI, Pull Request CI and Android APK run URLs for the same changes, the Android APK signature result, its SHA-256 and whether the APK reads the corresponding v17 catalog and voice assets. Candidate profiles and samples have their own review and release record. [Third-party voice resources](THIRD_PARTY_VOICE_RESOURCES.md)

The migration was reproduced from v16 and matched the committed v17 bytes. The curriculum, course-pack release, chapter packs, type checking, lint and voice integrity checks passed. A targeted suite passed 57 tests on review, scenario progression, learning evidence and challenge eligibility. The voice check verified the bytes of all 284 formal listening requirements. The strict coverage check failed on the remaining audio and profile coverage targets listed above.

Web and Android Expo exports completed. The native APK prebuild verified the standalone configuration, offline backup setting and the pinned preview certificate. The commit's [GitHub Actions checks](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-unified-voice) record the full suites and the signed APK artifact when the build succeeds.

## Candidate voice review

The comparison uses Kokoro v1.0 for the provisional US and UK voices and the US narration candidate, and the published Piper LJSpeech medium model as a reference. Kokoro offers multiple voices within the same accent through a pinned offline rendering workflow. Compare each track on the same dialogue and instructional phrases. Confirm the characters and teaching voice through listening and complete the source review before using these profiles across the curriculum. [Listen to the comparison](THIRD_PARTY_VOICE_RESOURCES.md#evaluation-files) · [Candidate profile registry](../content/voice/profiles.v1.json)

## Listening and device acceptance

| Area               | Observe and record                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source and speaker | Play fixed Story lines, Home self-introduction replies, Study vocabulary and grammar, Review, Pronunciation, placement and challenges with system speech unavailable. Repeat with system speech enabled and verify the actual source. Compare Sam and Luz across chapters and between fixed lines and replies. Compare equivalent lines from distinct speakers and US and UK candidates.                                                                                   |
| Scenario replies   | Check current orders, quantities, recipients, added or removed ingredients, substitutions and the final bill in Cartagena. Exercise witness knowledge and uncertainty in Cusco, then assignment, availability, ability, progress and completion in Salvador. Exercise confirmed and unconfirmed schedules, availability responses, venue alternatives, offers and notices in Lisbon. Use the actual state and check the complete sequence after editing an earlier answer. |
| Listening evidence | Play the exact approved asset to the end, then submit an independent response. Repeat with missing media, an interrupted or failed play, the transcript, a hint or a fallback request and inspect the resulting evidence. Check archived evidence, challenge eligibility and backups after installing and removing a voice pack.                                                                                                                                           |
| Audio quality      | Listen to each candidate on the same corpus. Review clear letter names, numeric values and times, names and place names, contractions, `can` and `can't`, and the three regular `-ed` endings. Review loudness, silence, clipping, stitching and intelligibility at normal and slow speeds. Record reviewer, profile, sample and disposition.                                                                                                                              |
| Physical Android   | Complete Home through Lisbon with downloads installed and English system speech unavailable. Restart in airplane mode. Exercise a cancelled or corrupt transfer, retry, retention of the old compatible version and removal of one chapter with shared media in use. Check playback cancellation on navigation, backgrounding and the start of a recording, and check replay from a new character after cancellation.                                                      |
| Integration        | Exercise a previous chapter installation and backup, Lisbon Revision 21 material and checkpoint continuation, the first five adventures' dynamic replies, and the canonical 20 chapters and 83 goals. Confirm Miami still opens its existing card.                                                                                                                                                                                                                         |

Human voice selection, language and pronunciation review, and physical Android acceptance require separate results. Keep the final mass voice publication pending until the role voices and key teaching samples are approved. [Chapter standard](PHASE_5D_CHAPTER_STANDARD.md)

## Production batch and how to read the reports

The December 4, 2026 approval covers the five auditioned Kokoro styles and the general NPC batch direction. The profile registry records the exact locale, voice ID, generation rate and scope for each character. The production batch uses Kokoro-82M 1.0 INT8 and the pinned styles. Piper remains a historical reference.

The quality report lists normalized English, phonemes, decoded duration, peak and RMS in dBFS, sample rate, checksums and review state. Checks validate signal presence, sample format, duration and clipping. Isolated heteronyms use explicit pronunciation contexts. A voice approval and an automated audio check leave the individual listening review pending.

The 284 historical formal listening occurrences retain their audio digests. The exceptions in the quality report have a chapter, activity, source, assigned recording ID and checksum. A newer assessment would require a separately reviewed recording, identity and digest. The coverage report counts these exact listening clips in packaged playback and separately reports raw Kokoro and approved-or-historical coverage. The latter describes the applicable release target. [Catalog v18](../apps/mobile/public/chapter-packs/catalog-v18.json) · [Quality and exceptions](PHASE_5D_VOICE_QUALITY.json) · [Voice profiles](../content/voice/profiles.v1.json)

### Browser regressions

| Journey            | Regression check                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 5C progress  | Guided listening explains the practice state. The evidence ledger asserts that writing and dialogue playback never add independent listening evidence.               |
| Salvador           | Advance after the expected vocabulary step is rendered. Exercise the normal team journey and streamed chapter download within the existing 360-second budget.        |
| Brazil catalog v10 | Start with the original embedded listening. Confirm submission is disabled until the clip finishes, then verify the guided answer evidence survives the update.      |
| STT                | Start from idle, release a playing reference before recognition, exercise a failed media pause and confirm the audio-preparation error leaves recognition retryable. |
| Home origin        | Complete the real origin and story entry after the first-chapter initialization. Let the chapter download and save before taking the browser offline.                |

Review actual Home first-use, Cartagena's replaced order and final bill, and Lisbon plan replies at both playback speeds. On a physical Android device, check startup with English system TTS unavailable, airplane-mode playback after a restart, recording after an active clip, and interruptions from Home through Lisbon. Browser and Android build runs, individual listening, and physical-device trials are distinct results.

## Catalog v18 production coverage

The inventory covers 4,676 playback occurrences, including 4,113 in the six adventures and 745 state-dependent replies. The 4,392 Kokoro production occurrences use 2,340 distinct MP3s. All 284 historical listening occurrences retain their exact recording. The inventory adds 290 existing Study vocabulary-example playback locations.

The 2,786 distinct MP3s across the 20 manifests total 28,427,440 bytes. Home delivers 562 files in 4 chunk requests. Revision 1 used up to 326 individual MP3 requests on a cold download. The chapter breakdown gives the total cold download and voice media size. [Chapter breakdown](PHASE_5D_VOICE_COVERAGE.json)

### Samples from the distributed recordings

- Home · Sam · Hi! My name is Sam. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1b6eb39459ac72413088c27d0c2bebbd028d3cedfdcefb5b22431087f4dcc673.mp3)
- Home · Luz · Hello! I’m Luz. Welcome! [MP3](../apps/mobile/public/chapter-packs/voice/assets/87ab11fbe938f01b5dfc43d6badd2fba007c218199405541fbaa0be62884fe2f.mp3)
- Home · Luz · Nice to meet you, too! [MP3](../apps/mobile/public/chapter-packs/voice/assets/a90cf9f1642855274f56f7369cf96b5105b92bf8a68a7f75bc0dc2aca48ac4e7.mp3)
- Home · narrator · The ship is near the sheep. [MP3](../apps/mobile/public/chapter-packs/voice/assets/e940ab6de41d5ffa52f1707f9af6f9224863961dc9748f4e843f34ae26fc16f2.mp3)
- Cartagena · Alba’s order recap · And a bottle of water. [MP3](../apps/mobile/public/chapter-packs/voice/assets/2e494142c2e313a7ec479735711f2810e4364d5acbeb1007a407f6a1df08765c.mp3)
- Cartagena · Alba’s bill · Your total is COP 31,000. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1d3de1faa12f83e4875f7ceb359ba972349485fa68c6dd5d9a6ee77074ca3af0.mp3)
- Lisbon · Inês’s proposal reply · That works for us. I can check the venue. [MP3](../apps/mobile/public/chapter-packs/voice/assets/f21d2927c01c1409ebc0ee704adad5a66c7a7b7cf528b3d91a3569fdf2d85a43.mp3)

Catalog v19 pins Home Voice Pack revision 3. Both Luz greetings use the new `af_bella` recording with an audible final /t/ in “meet.” The playback regression checks the exact MP3 in both dialogues while offline. [Catalog v19](../apps/mobile/public/chapter-packs/catalog-v19.json) · [Home manifest](../apps/mobile/public/chapter-packs/voice/home/3.json)

## Catalog v20 playback audit

The Home bus-number exercise played a historical MP3. Luz’s “I am” button played a Kokoro narration clip. Catalog v20 gives the exercise a versioned Sam recording and uses Luz for the vocabulary she introduces. The grammar guide uses the authored speaker for single clips and sequences. The audit now includes the three voice previews and 85 course examples that the chapter cards already offered to play.

Eighteen Home listening activities select versioned Sam or Luz recordings by activity and phrase. The original 284 listening recordings remain addressable through their historical aliases with the same checksums. The active stimulus is listed in the coverage inventory and the original is listed in the quality report. The lesson text, answers, and learning evidence use the existing material revisions.

The browser tests observe the actual media digests for the bus number, Luz’s “I am,” and a chapter-card example with the device-voice preference enabled and the browser offline. They also check that the device speech engine receives zero calls. Physical Android playback and individual listening review remain pending. [Catalog v20](../apps/mobile/public/chapter-packs/catalog-v20.json) · [Coverage inventory](PHASE_5D_VOICE_COVERAGE.tsv) · [Recording quality and historical checksums](PHASE_5D_VOICE_QUALITY.json)

## Phase 5D-Voice D · Catalog v20

The current baseline is catalog v20 with Home Voice Pack revision 4. The strict inventory covers 4,764 playback entries and 745 bounded NPC replies. The 284 original listening occurrences retain their exact digests. Rate control uses the installed recording and the approved voice profile.

At 390 px, the compact control opens five choices and closes after selection. A local selection applies to all words, examples and sequences in the activity. Changing activities or saving voice settings restores the saved rate. A rate change during an adjustable clip cancels the current run and restarts that recording. The Story repair ladder is 1.25 → 0.90, 1.00 or 0.90 → 0.75, and 0.75 or 0.60 → 0.60.

Starting supported playback marks the answer as guided. Cancelling that playback leaves only earlier completed runs available as playback evidence for the same question.

The Chromium tests observe actual media speed, pitch-preservation configuration, cancellation and saved preferences. They cover a supported answer with a 0.60× completion and no independent credit, plus independent listening at 1.00×. A separate Chromium run completed a 24-second MP3 at 0.60× in 46.8 seconds of wall-clock time, including startup and headless browser load. The native player test simulates the expected 40 seconds of playback and confirms that a stalled clip is paused. Checksum verification and the playback evidence tests run alongside curriculum and challenge regressions.

[Story speed control](screenshots/phase-5d-d-speed-control.jpg) · [Supported listening](screenshots/phase-5d-d-supported-listening.jpg) · [Independent listening](screenshots/phase-5d-d-independent-listening.jpg)

### Recorded automation

The Chromium results above come from real browser media playback. The browser asserted the media element's pitch-correction setting and saved preference, and observed playback completion, cancellation and learning evidence. The native runner exercised the player with a simulated clock. A passing player simulation and a successful Android build cover software behavior in their respective environments. The sound of the recordings and their behavior on physical Android remain pending.

### Listening confirmation follow-up

On baseline `08b7bee`, Chromium completed the bus-ticket recording at 1.00×, started supported playback at 0.75×, and cancelled it before completion. The answer stayed guided. The regression detected that the answer event lacked a separate `assistedListening` field, even though its retained completion came from the earlier normal-rate play.

The new playback proof binds the requested chapter, activity and phrase to the completed recording's asset ID, voice revision and SHA-256 and to the active request. This applies to Story and Study, Quick Review, chapter card questions and the Home diagnostic. Chapter card listening stays guided, and the general exercise endpoint cannot grade a Home listening question. Existing graded evidence remains valid. On the same installation, an in-progress question keeps its verified completion after restart if the designated recording still matches. Legacy or mismatched completions and unfinished completions brought in by a portable backup require a fresh play. The answer draft and any explicit support carry over.

The focused browser regression passed on the revised Web build. It detected both designated recordings, confirmed that opening the help menu left the attempt unchanged, and observed that cancelling a slow playback preserved only the earlier completion. The bus-ticket answer was assisted. The separate seat-number recording finished at 1.00× and its unaided answer cleared the pending confirmation. The 17 focused offline-engine tests passed for the playback contract, compatibility and review evidence. The Web and Android Expo exports also completed. See PR #39 for the same-commit CI and APK. [Acceptance pull request](https://github.com/togekk39/LingoQuest/pull/39)

```sh
npm run test:e2e -- tests/e2e/home-foundation.spec.ts -g 'cancelled listening help still requires a different independent recording'
npx tsx --test packages/offline-engine/test/formal-listening.test.ts packages/offline-engine/test/learning-evidence.test.ts
```

### Listening remediation and confirmation

A wrong listening answer can leave an error to repair. A correct answer after slower or otherwise assisted playback can also leave listening confirmation pending. When both are pending, selecting and crediting a follow-up must satisfy both requirements. A follow-up must address the original error, use a different activity from the incorrect and guided attempts, and use a different situation from the guided correction. Independent listening requires unaided completion of the assigned 1.00× recording and a correct response for the same learning target. Its activity, context, normalized spoken text, recording ID and SHA-256 must differ from each applicable assisted listening origin. A recording of the same spoken text remains ineligible even when its voice or bytes differ.

For Home's `lex.letter.e` listening target, finish teaching in the alphabet lesson and leave before the Study quiz. Open the E listening review in **Mis habilidades** and play `foundation-bank-letter-e-listen` at 1.00×. Choose `a` to reproduce the error. Reopen the same skill to get `foundation-bank-letter-e-support`. Use **Practicar con ayuda** at 0.75× and answer `E` after the clip ends. The next published remediation candidate, `foundation-bank-letter-e-confirm`, says “E” again. The browser reproduced the unusable confirmation on `ac1cac6`. An engine regression also isolates the wording rule by assigning the same spoken text a different recording ID and checksum in the test. When a new error needs support, the guided question remains available.

When there is no eligible confirmation, **Comprobación pendiente** explains the wait for a different listening situation. **Ver comprobación pendiente** reopens this status from the skill list. Other eligible activities remain available from the global review. On resume and before applying a submission, a saved confirmation is checked against the current exercise, learning target, remediation and recording. A replacement starts with a fresh token and an empty answer. A waiting view accepts no listening or answer submission. The earlier evidence, error and guided correction stay recorded.

The corrected Web journey reached the waiting view, reopened it after an offline reload and found another activity in global Quick Review. The focused engine checks exercised the authored E journey, stale submissions, selection of a valid replacement, and completion with distinct verified playback. The valid independent answer closed only the relevant obligations. See the pull request for the same-commit CI and APK. [Acceptance pull request](https://github.com/togekk39/LingoQuest/pull/39)

```sh
npx tsx --test packages/offline-engine/test/listening-remediation.test.ts packages/offline-engine/test/learning-evidence.test.ts
npm run test:e2e -- tests/e2e/home-foundation.spec.ts -g 'an assisted letter review waits for another recording without blocking other reviews'
```

### Physical Android acceptance · Pending

Record the device model, Android version, APK commit, catalog and installed voice-pack revisions, and audio output route. Install the packs under test while connected and allow downloads to finish. In **Configuración → Voces de LingoQuest**, save a 1.00× default and turn off **Permitir voz del sistema como respaldo**. Use a device or test profile without an offline English system voice. Record the actual playback source where the app displays it. Use the same audio output and volume when comparing rates.

| Check                                         | Steps                                                                                                                                                                                                                                                                                                                                                        | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sam and Luz at both slow rates                | In Home Story, play Sam's “Hi! My name is Sam.” and Luz's “Hello! I’m Luz. Welcome!” at 1.00×, 0.75× and 0.60×. Also replay Luz's “Nice to meet you, too!” at those rates.                                                                                                                                                                                   | Each voice is recognizable as the same person across rates, with stable pitch, intelligible words, and no audible warble, stutter, clipping or missing ending. Listen for the final /t/ in Luz's “meet” and the first and last word of each clip.                                                                                                                                                                                                                                                          |
| Pronunciation at slow rates                   | Use Home Pronunciation for “The ship is near the sheep” and Home alphabet practice for A–Z, using 1.00× as the baseline. Compare `can` and `can't` in Salvador, present-tense `read` in Mexico City, and regular `-ed` examples in Cusco. Replay at 0.75× and 0.60×.                                                                                         | The vowel contrast, letter names and spelling order, negative form, the /riːd/ pronunciation of present-tense `read`, and /t/, /d/ and /ɪd/ endings stay intelligible. Word stress and consonant boundaries remain audible. Record the phrase and rate of any issue.                                                                                                                                                                                                                                       |
| Long clip and sequence                        | Open the Cape Town travel card from **Mapa**, select 0.60×, tap **Ver un modelo**, and play the example beginning “Amara’s video shows the ferry next to the dock.” Time from the first sound to the end. Change a Cartagena order and replay the resulting full recap. Also play a Lisbon plan reply.                                                       | The Cape Town clip reaches its last word and takes about 29 seconds for its 17.328-second source, exclusive of startup. The recap reflects the updated order and correct character, stays in sequence and plays at the selected rate. Lisbon uses the actual reply for the current plan.                                                                                                                                                                                                                   |
| Cancel, replay and switch                     | During a long clip, switch from 1.00× to 0.60×. Use a listening activity's **Detener el mensaje**, then replay. During a Cartagena sequence, leave the activity or move to another speaking character. In Home use **Pedir ayuda en inglés → Pedir que hable más despacio** until the rate reaches 0.60×.                                                    | A rate change starts one new run of the current clip from its beginning. Stop and navigation silence the previous run and its queued clips. Replay starts cleanly. The repair ladder stops at 0.60× and keeps the current character. The next activity starts with its own applicable rate and leaves the saved default intact.                                                                                                                                                                            |
| Background and return                         | While a long clip is still playing, send the app to the background and return while that clip would still be active. Start playback again manually.                                                                                                                                                                                                          | The old clip stops, stays stopped on return and plays from the beginning on an explicit replay.                                                                                                                                                                                                                                                                                                                                                                                                            |
| Recording after slow speech                   | In a speaking activity with **Grabar sin conexión**, pick 0.60× and start **Escuchar ejemplo**. While the example is playing, start a local recording, say a short phrase, stop and play the captured recording.                                                                                                                                             | The example is released before the microphone starts. Recording starts successfully and playback contains the spoken phrase without overlap from the example. Replay of the model still works afterward.                                                                                                                                                                                                                                                                                                   |
| Airplane-mode restart                         | With the packs installed, turn on airplane mode, fully exit the app and reopen it. Open Home from its saved checkpoint and replay both voices. Repeat a downloaded practice or Story reply from Cartagena or Lisbon.                                                                                                                                         | The saved checkpoint, recordings and speed controls work offline with the installed assets. The source remains the chapter's recorded voice.                                                                                                                                                                                                                                                                                                                                                               |
| Completed supported listening                 | On a fresh listening activity choose **Practicar con ayuda**, start at 0.60×, stop before the end and check that the attempt has no completed playback. Replay through completion at 0.75× and answer correctly.                                                                                                                                             | The finished clip enables an answer. The answer records supported practice at 0.75× and leaves independent confirmation pending.                                                                                                                                                                                                                                                                                                                                                                           |
| Independent confirmation after cancelled help | In **Aprender → Inglés desde cero → Los números de tu boleto**, play Sam's “Eight” at 1.00× to completion. Choose **Practicar con ayuda**, start at 0.75×, stop midway and answer `8`. Then open **Aprender → Mis habilidades → Abrir repaso rápido** for the listening skill for `8`. Play “Number eight.” to the end at 1.00× and answer `8` without help. | The first response stays guided despite the earlier 1.00× completion. The stopped slow clip adds no completion. In Review, the separate seat-number question remains ineligible for submission until its own assigned recording finishes. The completed playback and correct answer provide independent evidence for the same skill and clear pending confirmation. The question, context, spoken text, recording ID and checksum all differ from the assisted item. The bus-ticket response stays guided. |

For the isolated present and past `read` contrast, use the timed excerpts in the comparison tracks and record that review with the sample results. [Comparison track index](../content/voice/samples/index.json)

For the Home letter E follow-up on Android, open **Aprender → Inglés desde cero → Tu gafete: A, E, I, H, Y, W** and finish teaching before the quiz. Follow the E review journey above from **Mis habilidades**. After submitting `E` in the guided task, tap **Probar otra escena**. Verify that **Comprobación pendiente** appears and that **Ver comprobación pendiente** reopens it after an offline restart. The E independent success count stays at its pre-repair value and **Inicio → Repaso rápido** opens other available work. Record the activity and evidence for each step.

For each Android check, record pass, fail, or pending, the activity or phrase, selected rate, actual result and repeatability. For listening evidence, include the separate activity IDs and the observed completion mode, rate and source or recording ID where available. Keep assessor notes on pitch, accent and clarity alongside the device run. [Story speed control](screenshots/phase-5d-d-speed-control.jpg) · [Supported listening](screenshots/phase-5d-d-supported-listening.jpg) · [Independent listening](screenshots/phase-5d-d-independent-listening.jpg)

## Miami RPG · Catalog v21

Miami voice revision 4 uses the existing Sam and Luz profiles and the registered Miami profiles for Kim, Nico, Ana and Luis. The pinned Kokoro model and pronunciation lexicon render the English material. An explicit pronunciation context preserves the middle-syllable stress in Oleta. The new assessments resolve by exact activity recording, including the separate guided and confirmation messages in Review. The production manifest retains compatibility audio for the prior Miami core, and catalog v20 remains available with its original files. [Miami pack instructions](CHAPTER_PACKS.md#miami-rpg-delivery) · [Miami recording measurements](PHASE_5D_MIAMI_VOICE_QUALITY.json) · [Per-requirement coverage](PHASE_5D_VOICE_COVERAGE.tsv)

The static audit found 590 of 590 playback occurrences using matching neural audio in the packaged path. The total includes 45 bounded NPC replies and 13 designated assessment occurrences, all with recordings present. The manifest has 320 asset identities and stores 243 distinct MP3s in 3 chunks, totaling 2,751,696 media bytes. The automated quality report adds measurements for 187 new asset identities. Shared identities retain their existing recording and measurements. [Coverage totals](PHASE_5D_VOICE_COVERAGE.json) · [Miami voice revision 4](../apps/mobile/public/chapter-packs/voice/miami/4.json)

Physical Android operation and human listening remain pending for Miami, alongside the earlier Android checks above. Audition Kim and Nico's alternate check-and-assignment replies, Ana and Luis's transfer lines, completed and incomplete forms, local names, and the designated independent messages. Confirm the assigned recording and the selected speed at 1.00× and during supported playback, then repeat representative replies off network after restart. [Miami validation](PHASE_5D_MIAMI_VALIDATION.md)

### Miami acceptance fixes · Catalog v22

Voice revision 5 adds compatibility with core revision 24. It carries forward all 320 original asset identities and aliases, including the 13 designated listening activity recordings. The 243 MP3s and three download chunks retain their SHA-256 digests and byte lengths. The accepted-answer variants are used by the grader, and the clarification appears as on-screen text. Coverage is 590 of 590 with the same 45 bounded character replies. [Voice revision 5](../apps/mobile/public/chapter-packs/voice/miami/5.json) · [Coverage totals](PHASE_5D_VOICE_COVERAGE.json)

Committed learning evidence retains its original recording reference. If an unfinished activity saved a playback completion on voice revision 4, replay its designated clip after installing revision 5. The existing playback check verifies the completion against the installed manifest revision and digest before using it for evidence. Human listening and physical Android checks remain pending. [Miami validation](PHASE_5D_MIAMI_VALIDATION.md)

## Hong Kong acceptance fixes · Catalog v24

Hong Kong voice revision 5 serves cores 19, 20 and 21 under `new-york`. The compatibility publisher resolved all 836 playback requirements, including the 18 NPC replies and 16 designated listening recordings. The voice asset IDs, aliases, digests and five download chunks carry forward from revision 4. [Catalog v24](../apps/mobile/public/chapter-packs/catalog-v24.json) · [Voice revision 5](../apps/mobile/public/chapter-packs/voice/new-york/5.json) · [Coverage totals](PHASE_5D_VOICE_COVERAGE.json)

After upgrading an unfinished listening attempt from voice revision 4, replay the assigned recording before sending the answer. Check that the answer draft and explicit aids are still present. Earlier scored attempts retain their original recording reference. Human listening and physical Android checks remain pending. [Hong Kong validation](PHASE_5D_HONG_KONG_VALIDATION.md)

The Study engine regression used playback receipts bound to the published manifests and verified MP3 bytes. It reopened the same attempt, rejected a late revision 4 receipt and recorded one supported success after revision 5 playback. A repeat submission left the evidence unchanged. [Voice upgrade regression](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

### Hong Kong final acceptance · Catalog v25

Voice revision 6 adds core revision 22 to the compatible cores 19, 20 and 21. The compatibility publisher resolved all 836 playback requirements, including the 18 NPC replies and 16 designated listening recordings. The manifest carries forward the recording IDs, aliases, SHA-256 digests and five download chunks from revision 5. [Catalog v25](../apps/mobile/public/chapter-packs/catalog-v25.json) · [Voice revision 6](../apps/mobile/public/chapter-packs/voice/new-york/6.json) · [Coverage totals](PHASE_5D_VOICE_COVERAGE.json)

The Study engine regression reopened a v24 listening attempt on v25, preserved its draft and explicit aids, and rejected a late revision 5 receipt. The replay matched the same recording ID and digest under revision 6 and earned one supported success. Earlier scored attempts keep their original recording references. Human listening review and testing on a physical Android device remain pending. [Voice upgrade regression](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

### Hong Kong recommendations · Catalog v26

Voice 7 adds core 23 to the existing compatibility list for 19–22. The [manifest comparison and playback tests](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts) require exact equality with voice 6 except for revision and compatibility. All 432 asset identities, aliases, 382 MP3s, digests and five chunks are unchanged. The existing Kokoro voices, pronunciation and 5,183,136 media bytes carry forward without rendering. [Package hashes](CHAPTER_PACKS.md#hong-kong-recommendations--catalog-v26)

The playback audit covers 836/836 requests for Hong Kong, including 18 NPC replies and 16 designated listening activities. Across the app it covers 5,732 requests and 313/313 formal listening requirements with zero missing recordings. The v25 → v26 test retains the draft and assistance, rejects a late voice 6 receipt and requires completed playback on voice 7 even for the same MP3. Human listening and offline physical Android checks remain open.

## Toronto · Catalog v28

[Voice 4 additions](PHASE_5D_TORONTO_ACCEPTANCE_VOICE_QUALITY.json) contain the four new Kokoro listening recordings. [Voice 3](PHASE_5D_TORONTO_VOICE_QUALITY.json) and earlier checks still apply. All 327 occurrences resolve offline. The six exit recordings have individual activity contexts. Verify the token, asset, revision, digest and normal-speed completion. Listen for intelligible times and deadlines, speaker consistency and clipping, then test offline on a physical Android device. Automated signal checks leave listening review pending. [Inventory and digests](PHASE_5D_TORONTO_VALIDATION.md)

## London · Catalog v29

[Voice 3 quality report](PHASE_5D_LONDON_VOICE_QUALITY.json) covers 134 newly verified identities. The manifest also contains the eleven original recordings and three shared repair phrases. Content addressing adds 129 MP3 files to the repository. All 148 identities resolve to distinct files across five chunks. The 193 London uses include ten NPC replies and twelve separate assessment contexts. Across the app, 6,222/6,222 uses, 833/833 dynamic uses and 355/355 designated listening uses have offline audio.

Kokoro runs at the production rate. Sam uses `am_michael` and Luz uses `af_bella`. The station uses `bf_isabella`, Ellis uses `bm_george` and Robin uses `bf_emma`. Test the 24 kHz mono recordings at normal and supported speeds. Listen for Holborn, Bank, relative times, contrasts between minutes, phrasing around conditions and the difference between a confirmed departure and an estimate. Signal checks and browser playback are automated. Human listening and physical Android checks remain open. [London evidence](PHASE_5D_LONDON_VALIDATION.md)

## London · Catalog v30

Voice 4 adds compatibility with Core 8. The [reuse check](PHASE_5D_LONDON_VOICE_QUALITY.json) compares every identity, hash, alias and chunk with Voice 3. It retains all 148 distinct MP3s, including the original eleven, in the same five chunks. Zero recordings were added. The 134 earlier signal reviews still apply to those exact files. All 193 uses, including 12 designated listening recordings, resolve offline. The existing US and UK profiles and playback proof requirements remain in effect. Human listening and device checks remain pending.

## Paris · Catalog v31

[Voice 3](PHASE_5D_PARIS_VOICE_QUALITY.json) covers 229 of 229 requests, including 20 formal listening prompts and every character reply. It retains 11 Paris identities and shares three identities with other chapters. The pipeline verified 165 new identities. Of the 178 distinct MP3 files, 19 already existed and 159 are new. See the [ledger](PHASE_5D_PARIS_VALIDATION.items.tsv) and [validation](PHASE_5D_PARIS_VALIDATION.md).

Kokoro keeps American English for Nina (`af_nova`), Alex (`am_echo`), Sam (`am_michael`), Luz (`af_bella`) and narration (`af_heart`). Checks cover the lexicon, phonemes, audio levels and local playback. Listen to names, art terms, times, pauses and naturalness at normal and slow speed and test cancellation on a physical Android device offline.

## Paris · Catalog v32

[Voice 4](PHASE_5D_PARIS_VOICE_QUALITY.json) adds compatibility with Core 8 alongside 6 and 7. Voice 3 and Voice 4 have identical assets, aliases, hashes and chunks. All 179 identities, 178 distinct MP3s, 3533472 audio bytes and five chunks carry over. No new recordings or identities were needed. The 165 existing Paris quality records remain tied to their original hashes. All 229 requests play offline, including 20 formal listening contexts. Full decoding gives 588.91 seconds and a maximum peak of −2.28 dBFS. Nina, Alex, Sam, Luz and the narrator keep their profiles. Formal listening still requires a completed playback receipt. [Results and remaining listening checks](PHASE_5D_PARIS_VALIDATION.md#immutable-publication)

## Istanbul · Catalog v33

[Voice 3](PHASE_5D_ISTANBUL_VOICE_QUALITY.json) covers all 287 `rome` requests in the [inventory](PHASE_5D_VOICE_COVERAGE.tsv). All 24 formal listening prompts and 15 character replies play independently of system speech. Separate contexts distinguish bag storage from sending directions. Maya, Deniz, Sam, Luz and narration retain their profiles. The 186 MP3s include ten from Voice 2, eight reused from other chapters and 168 new files. Five chunks total 3,590,496 bytes.

During [Istanbul review](PHASE_5D_ISTANBUL_VALIDATION.md), check stress, pauses, times and the words _Istanbul_, _Bosphorus_, _Deniz_, _accommodation_, _inconvenience_ and _alternative arrangement_ at normal and reduced speed. Lexicon and signal checks are automated. Human listening and Android device checks remain open.

## Istanbul · Catalog v34

Only `rome` advances. Core 21 retains the Core 19 card, Core 20 mission IDs, saved agreements and rewards. Voice 3 lacks the new lessons and lists only Cores 19 and 20. Voice 4 adds Core 21, ten new recordings and one chunk. It preserves the 186 previous files, hashes, identities, aliases and five chunks. Both upgrade paths keep the installed pair until the new pair verifies.

[Voice 4](PHASE_5D_ISTANBUL_VOICE_QUALITY.json) covers all 319 [requests](PHASE_5D_VOICE_COVERAGE.tsv) including 24 formal listening prompts and 15 NPC replies. The 196 files total 3,873,024 bytes. The sixth chunk adds 282,528 bytes of `kokoro-production-v1` examples, including a complete follow-up from another trip. The quality report retains 173 measured identities and adds ten. The complete current catalog provides packaged playback for 6,673 of 6,673 requirements and 399 of 399 formal listening prompts.

Listen for a clear difference between asking when the receipt will arrive and requesting that it be sent. Review of timing, intonation and naturalness remains pending. [Istanbul validation](PHASE_5D_ISTANBUL_VALIDATION.md)

### Cairo RPG · Catalog v35

[Core 7](PHASE_5D_CAIRO_VALIDATION.md) · [Voice 3](../apps/mobile/public/chapter-packs/voice/cairo/3.json)

The 348 playback requests include 28 listening assessments and 13 NPC replies. The 190 asset identities use 184 MP3 files (3,143,088 bytes) in four chunks. Nine original files and their aliases survive verbatim. Eight additional files are shared, and 167 files are new. FFmpeg decoded every file at 24 kHz mono. Durations ranged from 0.576 to 18.912 seconds. RMS ranged from −24.70 to −22.46 dBFS. The validator checks the text, assigned profile, SHA-256 and size against the shipped assets.

Human listening remains pending. Check Salma, Jules, Sam, Luz and the narrator at normal and reduced speeds. Review Cairo, Egypt, unless, exception, shaded, gathering point, check in, entrance, equipment and meeting times wherever spoken. Check that pauses keep the exception and the prohibition clear.

### Cairo · Catalog v36

[Voice 4](PHASE_5D_CAIRO_VOICE_QUALITY.json) keeps all 190 identities, 184 files, aliases, speaker profiles and four chunks from Voice 3. This includes all nine card identities. Spoken examples for conditions, order and objects add 14 requests. Eight `kokoro-production-v1` recordings add a 176,976-byte chunk. The report retains 178 measured identities and adds eight. Grading alternatives alone need no recordings.

The [inventory](PHASE_5D_VOICE_COVERAGE.tsv) covers 362 of 362 Cairo requests, including 28 formal listening prompts and 13 NPC replies. The 198 identities use 192 distinct MP3s totaling 3,320,064 bytes. FFmpeg decoded them all in mono at 24 kHz. Duration ranges from 0.576 to 18.912 s and RMS from −24.70 to −22.46 dBFS. Human review remains open. Check the pause around _otherwise_ and the order conveyed by _before_ and _after_ at different speeds. Independent listening and support requirements are unchanged.

### Singapore · Catalog v37

[Voice 3](PHASE_5D_SINGAPORE_VOICE_QUALITY.json) preserves all nine reference identities, aliases and the original chunk. [Coverage](PHASE_5D_VOICE_COVERAGE.tsv) includes 432 of 432 Singapore requests, including 24 formal listening prompts, 14 replies and five challenge passages. Its 289 distinct recordings span six chunks. Nine recordings come from Singapore Voice 2, eight from other chapters and 272 are new to the catalog. The quality report records 276 newly verified identities. Four of those resolve to files that also occur in other chapters.

Use the [listening inventory](PHASE_5D_SINGAPORE_VALIDATION.voice.tsv) to check the established Noah, Aisha, Sam, Luz and narrator profiles. The [Singapore validation](PHASE_5D_SINGAPORE_VALIDATION.md) lists the target sounds and contractions. Phoneme and file checks are automated. Human review of voices, pauses, intonation and playback speed remains pending.

### Singapore · Catalog v38

Voice 4 changes compatibility for Core 8. The [validator](../scripts/singapore-validation.ts) compares the entire manifest with Voice 3 after accounting for revision and compatibility. All 289 recordings, aliases, profiles and six chunks are unchanged. Coverage remains 432/432 with 24 formal prompts. The [listening inventory](PHASE_5D_SINGAPORE_VALIDATION.voice.tsv) still requires human review.
