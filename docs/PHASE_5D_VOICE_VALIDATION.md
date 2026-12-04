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

At 390 px, the compact control opens five choices and closes after selection. A local selection applies to the current clip or sequence and resets when the activity changes. A rate change during an adjustable clip cancels the current run and restarts that recording. The Story repair ladder is 1.25 → 0.90, 1.00 or 0.90 → 0.75, and 0.75 or 0.60 → 0.60.

Starting supported playback marks the answer as guided. Cancelling that playback leaves only earlier completed runs available as playback evidence for the same question.

The Chromium tests observe actual media speed, pitch-preservation configuration, cancellation and saved preferences. They cover a supported answer with a 0.60× completion and no independent credit, plus independent listening at 1.00×. A separate Chromium run completed a 24-second MP3 at 0.60× in 46.8 seconds of wall-clock time, including startup and headless browser load. The native player test simulates the expected 40 seconds of playback and confirms that a stalled clip is paused. Checksum verification and the playback evidence tests run alongside curriculum and challenge regressions.

[Story speed control](screenshots/phase-5d-d-speed-control.jpg) · [Supported listening](screenshots/phase-5d-d-supported-listening.jpg) · [Independent listening](screenshots/phase-5d-d-independent-listening.jpg)

### Physical Android acceptance · Pending

| Check | Observe |
| --- | --- |
| Character and pitch | Compare Sam at 1.00× and 0.60× and Luz at 0.75×. Listen for vowel contrast, consonant endings, stress, contractions, A–Z, `read` and regular `-ed`. |
| Sequences and repair | Ask an NPC to slow down repeatedly. Replay a modified Cartagena order and a Lisbon plan reply. Verify expected speakers, order, speed and cancellation between clips. |
| Recording and background | Start local recording after a slow clip, change activity and send the app to the background during playback. Confirm playback stops and can be retried. |
| Offline update | Restart in airplane mode after the existing pack is installed. Disable English system voice and fallback. Complete supported listening and verify the next independent item uses its designated normal-rate recording. |
| Longer recordings | Play the longest available recording at 0.60×. In the native test harness also use a 24-second source and check successful playback at about 40 seconds. |

Physical Android playback and human comparison of pitch, accents and intelligibility are pending. The browser evidence and the Android APK build cover their own environments.
