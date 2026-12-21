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

[Catalog v52](../apps/mobile/public/chapter-packs/catalog-v52.json) changes only `new-zealand` from Core 6 / Voice 2 to Core 7 / [Voice 3](../apps/mobile/public/chapter-packs/voice/new-zealand/3.json). The card retains its reference revision. The prior catalog, Sydney 30/13 and existing saves stay in place.

- [24 frozen cases](../packages/offline-engine/test/wellington-probes.ts) run in the [offline engine](../packages/offline-engine/test/wellington.test.ts). Each checks outcome, credit and whether the checkpoint advances.
- [Three Chromium journeys](../tests/e2e/wellington.spec.ts) cover the saved Sydney invitation and offline plan A at 390 × 844, interrupted upgrade and plan B at 360 × 740, and offline Study with transcript assistance, fresh confirmation and review eight days later.
- [Voice coverage](PHASE_5D_VOICE_COVERAGE.json) and [signal measurements](PHASE_5D_WELLINGTON_VOICE_QUALITY.json) show 410/410 role-matched requests available without system speech, including 22/22 listening assessments and 4/4 branch replies. The seven parts of L1 total 134.448 seconds. Check naturalness, pacing and Android controls by ear during independent review.

Use the existing [voice tools](THIRD_PARTY_VOICE_RESOURCES.md) in a clean staging directory based on v51. Stage Core 7 with `CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=new-zealand --core-only`. Export the inventory with `npm run --silent voices:audit -- --requirements --staged-wellington=apps/mobile/public/chapter-packs/7/new-zealand.json`. Reuse matching recordings and render missing requests including assessments. Assemble once with `npx tsx scripts/publish-wellington-voice.ts <inventory> <candidate-directories...>` and refresh coverage with `npm run voices:audit`. Keep existing artifacts immutable.

Local results were 24/24 frozen probes and 3/3 journeys across one corrective round. Story A passed before L1 was extended. Story B verified the longer recording and now plays each clip before using its transcript. Study reloads from the chapter card before opening the review queue. Both targeted retests passed. Curriculum and voice verification passed with the revised pack. See the pull request for final CI and Android APK results.
