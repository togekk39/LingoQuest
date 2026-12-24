# Wellington · Phase 5D-5B · Chapter 17 of 20

[Español (Latinoamérica)](PHASE_5D_WELLINGTON_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md) · [Pack rules](CHAPTER_PACKS.md)

Base `f8aaf12e72f43a24f5bc35259e3bf54679b42e4d` includes [Sydney #50](https://github.com/togekk39/LingoQuest/pull/50). The merge records integration. Independent acceptance and listening on physical devices remain separate.

## Play and review

From Sydney, save the invitation and continue to Wellington. Direct Study opens from **Aprender → Cursos A1–A2 → Practicar las misiones de Wellington**. Each entry includes its own teaching and records. Study uses a separate checkpoint and agreement. All dates and operating hours are fictional.

| Lesson in `lq-wellington-reporting` | Evidence to look for |
| --- | --- |
| `prior-past` | Missions 1–2 distinguish sending, arrival and reading. Reception time remains unknown. Simple past with *before* communicates the order. The form check requires past perfect. |
| `attribute` | Mission 3 preserves Sam’s negative statement and distinguishes his hypothesis from the coordinator’s dispatch record. |
| `long-input` | Mission 4 pairs Luz’s seven-part field message L1 with V1. Three sets of prints do not identify three visitors. The venue replaces the proposed two o’clock opening with four. |
| `proposal` | Missions 5–6 link the objection, revised booking, spoken model and handover. V2 cuts A to 12 today at four. B still fits 30 tomorrow at ten. Check the two-paragraph draft and transfer the method to park waste. |

Speaking and open writing use self-checks. Assess the proposal for chronology, sources, rationale, objection, measurable trial and fallback. The 15 optional challenge items are separate. The route ends with the Nairobi invitation. No B2 exit is awarded.

## Candidate evidence

[Catalog v53](../apps/mobile/public/chapter-packs/catalog-v53.json) keeps Core 7 and advances only Wellington to [Voice 4](../apps/mobile/public/chapter-packs/voice/new-zealand/4.json). The six Voice 3 chunks remain usable. One additional chunk contains 95,616 bytes of new audio. Catalog v52, the original card reference, Sydney 30/13 and existing saves remain intact.

- [24 frozen cases](../packages/offline-engine/test/wellington-probes.ts) run in the [offline engine](../packages/offline-engine/test/wellington.test.ts). Each checks outcome, credit and whether the checkpoint advances.
- [Three Chromium journeys](../tests/e2e/wellington.spec.ts) cover the saved Sydney invitation and offline plan A at 390 × 844, interrupted upgrade and plan B at 360 × 740, and offline Study with transcript assistance, fresh confirmation and review eight days later.
- [Voice coverage](PHASE_5D_VOICE_COVERAGE.json) and [signal measurements](PHASE_5D_WELLINGTON_VOICE_QUALITY.json) show 410/410 role-matched requests available without system speech, including 22/22 listening assessments and 4/4 branch replies. The seven parts of L1 total 134.448 seconds. Check naturalness, pacing and Android controls by ear during independent review.

## Verification history

The first corrective round extended L1 and corrected the playback and navigation steps in the browser tests. All 24 frozen probes and three journeys passed across the local runs. [CI for v52](https://github.com/togekk39/LingoQuest/actions/runs/50900499001) passed on `79f6112`.

The second round corrected the three synthesis reviews. Sam speaks in guided practice and delayed review. Luz speaks in confirmation. The [recording test](../packages/offline-engine/test/wellington-voice.test.ts) reads each introduction from Core 7, checks the speaker and profile selected by offline playback, verifies the MP3 bytes and checks reuse of the previous chunks. It passed with Voice 4, as did the coverage audit. See [PR #51](https://github.com/togekk39/LingoQuest/pull/51) for CI and the Android build on the corrected revision.

To reproduce v53, start with the v52 assets and quality report from `79f6112`. In a staging checkout with the corrected speaker mapping and the catalog pointer still on v52, run `npm run --silent voices:audit -- --requirements`. Keep just the three `new-zealand` assessment rows for `wellington-synthesis-guided`, `wellington-synthesis-confirm` and `wellington-synthesis-later`. Use the [pinned voice tools](THIRD_PARTY_VOICE_RESOURCES.md) to render those rows, then run `npx tsx scripts/publish-wellington-voice.ts <three-row-inventory> <candidate-directory>`. Select v53 and run `npm run voices:audit` and `npm run voices:verify`.
