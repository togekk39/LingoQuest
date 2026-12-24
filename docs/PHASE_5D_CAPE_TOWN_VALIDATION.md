# Cape Town · Phase 5D-5D · Chapter 19 of 20

[Español (Latinoamérica)](PHASE_5D_CAPE_TOWN_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md)

Branch `codex/phase-5d-5d-cape-town` starts at `f5bf6b5c18e6f2dcb5118e1da6966bf87f9055fa`. Nairobi [#52](https://github.com/togekk39/LingoQuest/pull/52) merged. Independent acceptance is separate.

[Catalog v56](../apps/mobile/public/chapter-packs/catalog-v56.json) updates South Africa alone. [Core 9](../apps/mobile/public/chapter-packs/9/south-africa.json) keeps the Core 7 card and reference revision. [Voice 4](../apps/mobile/public/chapter-packs/voice/south-africa/4.json) retains the Voice 2 chunk and original recordings. The download totals 5,526,339 bytes. [Coverage](PHASE_5D_VOICE_COVERAGE.json) confirms 343/343 requests independent of system speech, including 20/20 listening tasks and 6/6 replies. Both installed-chunk tests passed. [Audio measurements](PHASE_5D_CAPE_TOWN_VOICE_QUALITY.json)

## Review route

Enter from Nairobi or use **Aprender → Cursos A1–A2 → Practicar las misiones de Ciudad del Cabo**. Follow the board and four original recordings, interview both witnesses, cross-check the notice, compare the headlines and defend a decision. At 3:30 Sofia saw boarding. Lebo’s impression stays attributed. Only the final fictional log verifies 3:38. Revise the two-paragraph report, check your speech, distinguish doors opening from a screening starting and save the invitation. Speech and open writing use self-checks. The 15 timed challenges are optional. Direct Study keeps separate notes. Opening the final mission without a prior Study decision uses the internal request for verification (B).

- [Frozen probes](../packages/offline-engine/test/cape-town-probes.ts) **24/24** · SQ1–6, SY1–6, MS1–6, AR1–6. Initial 23/24. **2 of 2 rounds used** across all commits and resumptions. In round 1, MS1 was correctly marked assisted because the explainer supplied the exact headline. Changed the source and retained the grading rule. MS1–3 passed on retest. The focused check covered 18 teaching steps, 68 exercises and 15 challenges.
- Round 2 corrected the [CI failure](https://github.com/togekk39/LingoQuest/actions/runs/51295359353). The first two lessons again require `lq-nairobi-agreements.passive:form` and `lq-nairobi-agreements.mediate:s`, respectively. The curriculum check now passes. Core 8 and Voice 3 stay immutable. Core 9 keeps the same missions, practice and assessment digests. Voice 4 extends compatibility with identical recordings and chunks. The corrected revision goes through mandatory CI.
- [Browser journeys](../tests/e2e/cape-town.spec.ts) **3/3 passed on `ad75d89c`** · A at 390 × 844 covers offline installation from Nairobi, a restored draft and an updated report. B at 360 × 740 covers interrupted installation, recovery, premature certainty, restart and a first report. Both check the selected recordings and invitation. Offline Study covers transcript help, independent confirmation, delayed review and isolation.
- [CI and Android APK](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5d-cape-town) track the branch revision. Manual review remains open for English and es-419, listening on physical Android, learning outcomes and independent acceptance. Antarctica and the B2 exit remain on hold.

## Reproduction

The two files in the [Kokoro registry](../content/voice/profiles.v1.json) passed SHA-256 verification after a one-time authorized download. Keep them outside the repository. Use the existing packs for review. Reproducing the correction from catalog v55 with v56 selected requires no rendering.

```sh
npm ci
CHAPTER_PACK_REVISION=9 npm run packs:chapters -- --chapter=south-africa --core-only
npx tsx scripts/publish-compatible-voice.ts south-africa 9 4
npm run voices:audit
npm run curriculum:verify
```

CI covers the [pack checks](../packages/offline-engine/test/cape-town-voice.test.ts) and browser suite. For scoped reproduction use `npx tsx --test packages/offline-engine/test/cape-town*.test.ts` or, with the web build served on port 3000, `npx playwright test tests/e2e/cape-town.spec.ts --workers=2`. Reuse passing evidence for unchanged checks.
