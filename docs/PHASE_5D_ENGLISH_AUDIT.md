# 5D-5A.4 · English grading audit

[Español (Latinoamérica)](PHASE_5D_ENGLISH_AUDIT.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md) · [Sydney](PHASE_5D_SYDNEY_VALIDATION.md)

## Reproduce the baseline

[PR 50](https://github.com/togekk39/LingoQuest/pull/50) on `codex/phase-5d-5a-sydney` matched clean head `6205d6070262c9050edcb6ec9c43dff68fadc5a9` and main base `ef619b4a6a2664101441774f1da578708a724597`. Catalog 44 selects Australia 23 and Voice 6. Use Node 24, npm ci with the v3 lock and the audit checkpoint for the following commands. Its production files equal the baseline. The new tests intentionally expose failures at this checkpoint.

```sh
npm run sydney:verify
npx tsx --test packages/offline-engine/test/sydney*.test.ts
npx tsx scripts/english-replay.ts --bench --verbose
sha256sum packages/offline-engine/test/sydney-foundation.tsv
```

All 37 pre-existing Sydney tests passed. The [ledger](PHASE_5D_SYDNEY_VALIDATION.contrasts.tsv) replayed 1,322 cases and 830 transitions without a mismatch. Historical replay with each revision's engine, contracts and authored pack gave these separate results.

| Revision | Group                                                                            | Historical misses | At 6205d607 |
| -------- | -------------------------------------------------------------------------------- | ----------------: | ----------: |
| e81794c2 | [504 review cases](../packages/offline-engine/test/sydney-recheck.test.ts)       |                97 |           0 |
| 85cd9cef | [1,673 combinations](../packages/offline-engine/test/sydney-composition.test.ts) |                81 |           0 |
| 85cd9cef | 64 diagnoses from the same suite                                                 |                24 |           0 |
| cd308421 | 988 later pairs from the same suite                                              |               192 |           0 |

These inventories overlap. Replay used the saved independent inputs and expectations for each revision. The committed suites preserve their generators. Unlogged historical audio and actual human comprehension cannot be reconstructed.

## Frozen scope

The [matrix](../packages/offline-engine/test/sydney-foundation.tsv) has SHA-256 `04f41c9293392ee023c322ce1cb2e0fd4e0296e3da64eb8493947a0aa4365967`. Split on tabs and JSON-decode the original once. Its [runner](../packages/offline-engine/test/sydney-foundation.test.ts) uses the pack only for task lookup and setup. The [item prompts](PHASE_5D_SYDNEY_VALIDATION.items.tsv), [source records](PHASE_5D_SYDNEY_VALIDATION.sources.tsv) and saved decisions define the expected facts. M freezes the 726 review pairs over 694 texts. P adds 26 minimal contrasts. H reserves 16 cases for baseline and final replay only. There are 768 distinct task/text pairs and 736 texts. Main cases run in both Story and isolated Study. Review rows check the verdict and credited or affected dimensions. Separate [state tests](../packages/offline-engine/test/sydney.test.ts) check actual mastery and scheduling. A target in guided practice grants no independent success.

M blocked 204 valid answers and advanced no invalid ones. Its stricter diagnostic assertions also caught 160 missing diagnoses on blocked controls. P06 failed. H had nine failing pairs. All six new state tests and the museum clause API probe failed. The pre-existing formatting check flagged 88 files.

| Evidence                                 | Root cause and decision                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M003, M065, M089, M090, P06              | Sydney `withDetails` flattens a complete claim to a short list. Shared `matchMessageFrame` can consume a phrase per slot but cannot opt into a complete optional clause. The independent museum example proves the limitation at the shared API. Add a bounded optional clause at declared boundaries and keep place choices with each authored fact. |
| M467–M530, including M468, M484 and M510 | `stopped` names the service, but request, defense, exception and precaution build separate subsets. Reuse the local noun forms. Verify one diagnostic substitution against the same accepted frame. Preserve writing-only alternatives.                                                                                                               |
| Model exposure and Core 23 fixtures      | `hasRecentGradableAnswer` checks one exercise. `copiedSydneyExample` checks passages and visible transcripts but misses a model shown on a related task. Follow actual logged exposure across tasks within 24 hours.                                                                                                                                  |
| Exhausted first, gusts and unknown       | `unifiedReviewPlans` checks availability for listening and one question error, while Quick Review dispatch uses `planRemediation` for every repair. Use the same readiness and freshness rules at both boundaries.                                                                                                                                    |
| Revised assessment draft                 | Quick Review removes the old slot before ranking a replacement. Completing the same exercise under another dimension changes the rank. Resume a verified unfinished task before ranking. Never transfer text to another prompt.                                                                                                                       |

## Decision and persistence trace

`travel.ts` calls `evaluateRisk` for Story or Study. `assessRisk` calls `judgeAnswer` with normalized keys from `exercisePhraseKey`. It checks original paragraph breaks separately. `diagnose` and `riskFailure` choose the affected objective and Spanish feedback. `rpgAnswerTargets` and `storyReplyIndex` compare the same frame keys. `evaluateRisk` alone commits a permitted branch. `OfflineEngine` stores the raw attempt fingerprint, result, aids and targets. Review calls the same assessor. The ledger drives mastery and follow-up selection. Model playback in `TravelFlow` records the reveal before playing the recorded example.

- “There could be gusts at eleven. The ferry has not been confirmed.” advanced gusts with one independent writing success and unknown service. Adding “at Circular Quay” to the second sentence wrongly queued `risk_location`. Removing a place to obtain a match did not prove it was wrong.
- Replacing the second sentence with “The ferry is definitely operating.” correctly left the turn blocked with `risk_inference` and zero successes. Both penalties survived repeated import.
- Revealing closure, gusts and unknown correctly assisted same-task retries. Combining the three models in a different order advanced update and incorrectly added one independent writing success. [Core 23 records](../packages/offline-engine/test/sydney-core23.json) preserve the original fingerprints and exposure times.

Mexico City (A1) and Lisbon (A2) use `judgeAnswer` and target mapping for ordinary short responses. London uses `assessTransport` and `evaluateJourney`. Tokyo uses `assessGallery`, its own repair checks and paragraph groups. Both B1 cities use authored alternatives and shared answer keys, with city-specific facts. Cross-chapter comparisons include short responses, unsupported endings, dimensions and reply indices. There is no evidence to replace their rubrics, the base normalizer or the decision engine. Keep the shared clause extension opt-in. Version changed content separately, retain historical packs and audio, and reclassify only verified receipts without awarding retroactive progress.
