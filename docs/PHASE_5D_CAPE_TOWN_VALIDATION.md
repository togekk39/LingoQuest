# Cape Town · Phase 5D-5D · Chapter 19 of 20

[Español (Latinoamérica)](PHASE_5D_CAPE_TOWN_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md)

**BLOCKED** · Branch `codex/phase-5d-5d-cape-town` starts at `f5bf6b5c18e6f2dcb5118e1da6966bf87f9055fa`. Nairobi [#52](https://github.com/togekk39/LingoQuest/pull/52) merged. Independent acceptance is separate.

[South Africa Core 8](../apps/mobile/public/chapter-packs/8/south-africa.json) preserves the Core 7 card and reference revision. Catalog v54 still serves Core 7 and Voice 2. The 343 requests include 20 listening tasks and six replies. The renderer cached 12 candidate identities and stopped because `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` are absent. Voice 3, catalog v55, installed playback, the final CI cycle and the APK are pending. No model was downloaded.

## Review route

Enter from Nairobi or use **Aprender → Cursos A1–A2 → Practicar las misiones de Ciudad del Cabo**. Follow the board and four original recordings, interview both witnesses, cross-check the notice, compare the headlines and defend a decision. At 3:30 Sofia saw boarding. Lebo’s impression stays attributed. Only the final fictional log verifies 3:38. Revise the two-paragraph report, check your speech, distinguish doors opening from a screening starting and save the invitation. Speech and open writing use self-checks. The 15 timed challenges are optional.

- [Frozen probes](../packages/offline-engine/test/cape-town-probes.ts) **24/24** · SQ1–6, SY1–6, MS1–6, AR1–6. Initial 23/24. **Round 1 of 2 used** across all commits and resumptions. MS1 was correctly marked assisted because the explainer supplied the exact headline. Changed the source and retained the grading rule. MS1–3 passed on retest. The focused check covered 18 teaching steps, 68 exercises and 15 challenges.
- [Browser journeys](../tests/e2e/cape-town.spec.ts) **0/3 run** · A at 390 × 844 covers offline installation from Nairobi, a restored draft and an updated report. B at 360 × 740 covers interrupted installation, recovery, premature certainty, restart and a first report. Both check the selected recordings and invitation. Offline Study covers transcript help, independent confirmation, delayed review and isolation.
- Manual review remains open for English and es-419, listening on physical Android, learning outcomes and independent acceptance. Antarctica and the B2 exit remain on hold.

## Reproduction

Use the [pinned tools](THIRD_PARTY_VOICE_RESOURCES.md) with the two local files in `models`. Reuse Core 8. Run publication only from v54 after rendering succeeds.

```sh
npm ci
npm run --silent voices:audit -- --requirements --staged-cape-town=apps/mobile/public/chapter-packs/8/south-africa.json > inventory.json
python -B scripts/render-cape-town-voice.py inventory.json models candidates
npx tsx scripts/publish-cape-town-voice.ts inventory.json candidates
```

Once v55 exists, select it in `packages/course-pack/src/chapter-catalog.ts` and run `npm run voices:audit`. The outstanding full CI cycle includes the [pack checks](../packages/offline-engine/test/cape-town-voice.test.ts) and browser suite. For scoped reproduction use `npx tsx --test packages/offline-engine/test/cape-town*.test.ts` or, with the web build served on port 3000, `npx playwright test tests/e2e/cape-town.spec.ts --workers=2`. Reuse passing evidence for unchanged checks.
