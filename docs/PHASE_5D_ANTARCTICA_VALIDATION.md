# Antarctica · Phase 5D-5E · Chapter 20 of 20

[Español (Latinoamérica)](PHASE_5D_ANTARCTICA_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md) · [Internal B2 exit](PHASE_5D_B2_EXIT_VALIDATION.md)

Branch `codex/phase-5d-5e-antarctica` starts at `43505f153edf5d10f7a6ec187169eb8877c2ae9d`, the merge of [Cape Town #53](https://github.com/togekk39/LingoQuest/pull/53). [Catalog 57](../apps/mobile/public/chapter-packs/catalog-v57.json) changes Antarctica only. [Core 7](../apps/mobile/public/chapter-packs/7/antarctica.json) keeps the original card, Inez dialogue and reference identity. [Voice 3](../apps/mobile/public/chapter-packs/voice/antarctica/3.json) retains the earlier aliases and assets. [Voice measurements](PHASE_5D_ANTARCTICA_VOICE_QUALITY.json) · [Coverage](PHASE_5D_VOICE_COVERAGE.json)

The 6,513,652-byte installation covers 343/343 voice requests, including 20/20 listening items, without system speech. The archive and exhibition recordings last 132.84 and 132.31 seconds. The associated pairs of documents contain 327 and 325 words.

## Review route

Follow the invitation from Cape Town or open stop 20. Interpret the protocol and listen to the field observation. Delay both plans, request clarification and answer your teammate. On March 7 select a simulated follow-up. The guide’s explicit clearance opens the revised visit at noon. Staying on board remains possible either way. Compare the saved radio message with the two-paragraph report. Edit after submission before continuing. Consider a different past, clarify the announcement and rehearse a school decision.

Choose **Evaluarme después** to finish with Sam and Luz. Only a completed earlier stop offers a memory. The optional personal message stays in device settings with explicit consent, outside course backups and scoring. Replay the ending to edit or erase it. Closing the log awards the destination stamp once. Only distinct route stamps count toward 20. The map shows the actual outcome. **Aprender → Cursos A1–A2 → Practicar las misiones de la Antártida** offers separate Study snapshots. The 15 timed challenges remain optional.

Teaching uses 14 instruction steps and 49 exercises including 18 guided, confirmation and delayed review activities across the six canonical lessons. The chapter’s teaching indicator uses receipts from both paths. Neither a stamp nor teaching progress establishes proficiency. The five-skill assessment has its own record. A synthetic observer verifies software behavior only.

## Engineering ledger

[Frozen cases at 0fbebb0a](../packages/offline-engine/test/antarctica-probes.ts) · [Execution](../packages/offline-engine/test/antarctica.test.ts) · [Browser journeys](../tests/e2e/antarctica.spec.ts)

- Initial pass on `540fa71e` · 23/24. After the targeted repair **24/24 passed**. P1–4, B1–4, R1–4, C1–4, A1–4 and E1–4.
- **3/3 passed on `540fa71e`** · A · 390 × 844, Cape Town, restored report and authorized visit with 19 prior stamps. B · 360 × 740, interrupted upgrade, pending route, onboard ending and replay. Study · offline isolation, saved draft, assisted listening and observed alternate after the delay.
- Round 1 · A4 tried to set stamps on a missing optional Home record. Initialized the test fixture with the two required stops. A4 passed on its own with unchanged assertions. Curriculum verification passed for 24 units, 83 lessons and 20 stops. Reused the passing 23 probes and three journeys.
- Round 2 of 2 · [PR #54](https://github.com/togekk39/LingoQuest/pull/54) raised three issues. E3 checks that a newer draft survives a restore with local assistance intact. The Study journey checks that erasing earlier work preserves the alternate result. Story A checks that displaying full answers for the plan, update and outcome records `answer_shown` even when the learner types. The budget remains 24 probes and three journeys across all revisions. Both corrective rounds are used.
- The focused reruns passed for E3, E4, Story A and Study. The engine type check, lint on the changed engine files and the offline web build also passed.
- [CI and development APK](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5e-antarctica) track the candidate. Physical Android listening, human language review, calibration, learner pilots and independent acceptance remain open. This evidence covers the chapter and exit.

## Asset reproduction

Use the pinned model files and Python requirements described in [Voice validation](PHASE_5D_VOICE_VALIDATION.md). Keep the models and candidate directory outside Git. Use the published packages for routine testing. For a clean build from catalog 56 with 57 selected, run the following commands at the repository root.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=antarctica --core-only
npx tsx scripts/audit-voice-coverage.ts --requirements --staged-antarctica=apps/mobile/public/chapter-packs/7/antarctica.json > ../inventory.json
python3 -B scripts/render-cape-town-voice.py ../inventory.json ../models ../candidate
npx tsx scripts/publish-antarctica-voice.ts ../inventory.json ../candidate
npm run voices:audit
```
