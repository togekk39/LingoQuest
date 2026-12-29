# Phase 5D unified offline voice

[Español (Latinoamérica)](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.es-419.md)

Story, Study, Review, Pronunciation, placement and challenges use the same asset selection and playback policy in `apps/mobile/src/features/voicePlayback.ts`. The app plays recordings from the installed chapter or voice pack. It can use bundled recordings where the content already defines them. Model inference runs during media preparation. Android and Web need the recordings and their indexes for offline playback.

## Playback and evidence

1. Resolve the assigned resource using the chapter, English line, stable speaker ID, usage and pronunciation context available at the entry point. Prefer the verified recording for that role and purpose. Keep historical package aliases addressable for content that refers to them.
2. Use approved bundled or historical recordings where the request permits them. `Voces de LingoQuest` is the default. The voice controls offer Sam, Luz and narrator previews from their assigned recordings, pronunciation speed, autoplay for dialogue and listening practice, downloaded audio status and a chapter download or retry.
3. When a recording is missing or playback fails, report the result and offer retry or chapter download. The written route remains available where the activity includes text support. The app reports the actual source and distinguishes a cancelled run from a completed run.

In **Cursos A1–A2 → Consultar vocabulario y gramática** and in the chapter reader's expandable course reference, optional examples without a designated speaker may use an installed offline English system voice. The compatible recording must be missing and the learner must have enabled **Permitir voz del sistema como respaldo**. Assigned recordings take priority. Graded listening, required lesson and Story audio, named dialogue and pronunciation with an assigned mapping each retain their recording requirements. Corrupt audio and playback errors use the existing error and retry path.

Formal listening requires the assigned recording at normal speed and tracks completion separately from response grading. A system voice, a substitute recording, early cancellation and playback errors cannot satisfy the audio prerequisite. A transcript or hint can support practice and remains subject to the activity's support policy. The session result carries the asset ID, revision, source and rate. Successful playback updates the activity's existing `listened` or `audioPlayed` state and keeps its existing evidence format. Keep the assessment version and digest tied to the exact reviewed stimulus. A voice-only update can keep the story checkpoint and canonical skill IDs. [Learning evidence](PHASE_5C_LEARNING_EVIDENCE.md)

A playback run owns its current clip and any subsequent clips in the sequence. A new request cancels the previous run. Stop playback on route changes, before recording and when the app leaves the foreground. The caller uses the final result and source for the currently requested item. Cartagena menu recap sequences reuse item and qualifier phrases selected from the current order and place the confirmation at the end. Event, Team and Plan replies use the facts and transitions visible in the current encounter.

## Character profiles and pronunciation

A versioned profile carries the character ID, voice ID, locale and accent, normal rate, engine, model and lexicon version. Sam and Luz have global character IDs. Destination-specific characters have chapter-scoped IDs. Dialogue for a new chapter reuses the profile of an existing character. A change to the character's voice gets a new profile version while historical aliases and assets keep their identities. [Profile registry](../content/voice/profiles.v1.json)

Voice asset identity includes the profile, model version, purpose, authored wording and any context that affects stress, meaning or pronunciation. The two pronunciations of `read` require distinct contexts. An isolated letter and an English word require separate references even when their spellings match. Stable learning IDs continue to identify what the learner practices or demonstrates.

The pronunciation lexicon records spoken forms and the authored text they represent. It covers letter names and spelling, numbers and prices, times and dates, names and places, and important contractions. Review the displayed and spoken text together for high-impact distinctions such as `can` and `can't`, currency and bill totals, and the three regular `-ed` endings. [Pronunciation entries](../content/voice/pronunciation.v1.json)

Clear American English is the core accent for Pre-A1 and A1. Introduce intelligible varieties at A2 when the scene and teaching support them. B1 and B2 can add more accents, speeds and multiple speakers as suitable reviewed resources become available. British English is represented in the candidate comparison. Canadian, Australian and other accent recordings require their own verified models and teaching review before they enter the curriculum. [Third-party voice resources](THIRD_PARTY_VOICE_RESOURCES.md)

## Pack lifecycle

The core chapter package keeps the story, lesson and assessment definitions and references the required voice assets. The versioned catalog identifies compatible voice manifests. Each manifest lists its supported core revisions and each MP3's byte length and SHA-256. In a voice-only migration, `voicePack.materialRevision` retains the formal material revision. Retrying that material after installing the delivery revision uses the same challenge eligibility and evidence rules. Voice asset IDs preserve character and assessment distinctions. Equal media bytes may share a single file at the SHA-256 path. Previous core packs retain their embedded audio and can continue playing offline.

Installation stages compatible voice media before switching the active manifest. A failed transfer or checksum keeps the previously verified installation. Reference tracking protects media shared by installed chapters. Report text and voice availability from their actual installation state. Keep released catalog, core and voice manifest revisions immutable. [Chapter packs](CHAPTER_PACKS.md)

## Prepare and verify media

1. Inventory authored playback requirements and enumerate the supported state-dependent replies using the scenario engine. Preserve speaker and purpose as part of each requirement. An arbitrary typed name or unsupported question can use an authored generic reply or a text clarification.
2. Apply the versioned lexicon and use the pinned model and profile to render audio. Verify format, duration, audible signal and checksums. Use the same sentences to compare model candidates. Record changes in stress, sound clarity, breath and silence, names, letters, numbers, contrastive forms and sequencing in the listening review.
3. Build compatible manifests and run `npm run voices:audit`, `npm run voices:verify` and `npm run packs:chapters -- --verify`. Review the asset, neural, normal-entry playback, dynamic and system-independent counts. The strict check can identify incomplete coverage while profiles and recordings are in review. Daily verification uses existing assets without model downloads.
4. Confirm actual received media, cancellation, correct audio, offline independent listening and supporting text paths from the app. Record physical Android and human listening results separately. [Coverage summary](PHASE_5D_VOICE_COVERAGE.json) · [Voice validation](PHASE_5D_VOICE_VALIDATION.md) · [Chapter standard](PHASE_5D_CHAPTER_STANDARD.md)

## Production voice delivery

Catalog v18 points all 20 destinations to voice revision 2. It reuses the identical v17 core artifacts. The production resolver requires the requested character and purpose and uses context to distinguish pronunciations. A context-free match is valid only when the matching recordings have the same digest. Legacy indexes remain available for installed historical chapters. Formal content with a missing production clip uses the resource error and retry path.

Each manifest lists the durable MP3 addresses and checksummed chunks. A chunk concatenates a declared ordered list of MP3s with each boundary determined by the declared file size. It is at most 1 MiB. Download verifies the chunk and each newly stored recording. It can skip a chunk when all its recordings are already installed. An incomplete transfer preserves the prior installation. [Pack format](CHAPTER_PACKS.md)

## Adaptive playback and listening evidence

`usePlaybackSpeed` manages the saved rate and the temporary selection for each activity. Give `useChapterAudio` or `useOfflineSpeech` a stable activity ID across words, examples and dialogue turns. Pass the same player to nested speaking panels. When a question changes within an activity, stop the previous recording and keep the player mounted. Voice settings apply and save on selection. Changing activities or saving the default clears the temporary selection. Settings and the floating `PlaybackSpeedControl` menu share `PlaybackSpeedOptions`.

The playback coordinator resolves the assessment policy first, then a rate selected for the clip, a temporary activity rate, the saved preference and the normal rate. An adjustable clip restarts as one cancellable run when its rate changes. The same selected rate is applied to every segment of a scenario reply. Android sets Expo Audio’s `shouldCorrectPitch` before setting the rate, so Media3 uses pitch 1. Web sets `HTMLMediaElement.preservesPitch`. The same startup, stall and duration budget guards both platforms, using metadata time divided by playback rate plus a finish buffer.

`ListeningPlaybackControls` shows the same five speeds in Quick Review, lessons and chapter questions from first use. It starts at the current activity rate, which defaults to 1×. Playback at 1× counts as **Práctica sin ayuda** until a learner plays the question at another rate. That attempt stays in **Práctica con ayuda** even after returning to 1×. Placement and exit assessments remain at 1×.

Story and Study play the assigned recording once on entry to a listening exercise with no feedback or transcript open. Learners can stop or replay it. The voice setting for automatic dialogue and listening playback controls this behavior. Answer edits and settings changes do not trigger another play. Quick Review and chapter cards keep manual playback.

Listening uses the designated recording in both modes. A completed answer records its activity, asset, revision, run, effective rate and mode alongside the existing material and aid evidence. Playback with help marks the current answer as guided. Returning to the same question at normal speed does not supply the distinct stimulus needed for an independent confirmation. Review uses a separate authored message, objective and context matching, and the existing Phase 5C rules for transfer and retention. [Validation](PHASE_5D_VOICE_VALIDATION.md#phase-5d-voice-d--catalog-v20)
