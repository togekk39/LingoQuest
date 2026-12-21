# Sydney · Phase 5D-5A.12 review

[Español (Latinoamérica)](PHASE_5D_SYDNEY_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md) · [Publication](CHAPTER_PACKS.md#sydney--catalog-v51)

Sydney is the first B2 adventure and candidate chapter 16. Fifteen chapters have independent acceptance through [Tokyo #49](https://github.com/togekk39/LingoQuest/pull/49). Main at `ef619b4a6a2664101441774f1da578708a724597` contains accepted head `214a783955d0f340e5e8fd252237745f39e1f4e8`. The route retains 20 destinations, 24 units and 83 lessons. The six B2 units span 21 lessons. Wellington, Nairobi, Cape Town and Antarctica remain pending. Antarctica owns the independent B2 exit.

## Phase 5D-5A.12 verification

[Core 29](https://github.com/togekk39/LingoQuest/commit/c6cfd911) reproduced five blockers. [The regression commit](https://github.com/togekk39/LingoQuest/commit/6e63408) fixes the inputs before [the implementation](https://github.com/togekk39/LingoQuest/commit/898da6b). Run the [303 contrasts](../packages/offline-engine/test/sydney-core29-review.json) with the Sydney stabilization tests. The 165 main inputs run in both Story and Study. The rest exercise guided practice, confirmation and later review.

| Check                   | Core 29 | Core 30 |
| ----------------------- | ------- | ------- |
| Valid answers accepted  | 99/152  | 152/152 |
| Invalid answers blocked | 151/151 | 151/151 |
| Expected diagnoses      | 69/79   | 79/79   |
| Valid advances          | 96/172  | 172/172 |
| Invalid advances        | 0/158   | 0/158   |

1. [Saved confirmations](../packages/offline-engine/test/sydney-core29-history.json) can originate with a Core 24 failure and guided work on 24 or 25. A verified duplicate from 27 with a matching hinted draft retains zero independent successes and pending `risk_location`. The unassisted control keeps one. Two imports preserve the original text, token, attempts and XP. An unfinished Core 29 contrast stays editable. A previously rejected correct contrast reopens for resubmission without retroactive credit.
2. Reopening visible listening feedback renews the transcript receipt. The offline browser checks a verbatim copy after reopening at 25 hours. Listening stays independent and copied writing receives `answer_shown`. Background reads and playback alone do not renew exposure. Historical displays without receipts cannot be reconstructed.
3. The fallback condition uses the same named services and negative predicates as the standalone conditional. The confirmed sailing carries through the concession.
4. Place qualifiers stay with the correct subject in comparisons and concessions. Either fact can introduce a fronted _whereas_ clause. Defenses retain the duration of a confirmed closure. The pack reader allows up to 128 alternatives per slot to keep existing branch and recording indices stable.
5. Workshop proposals retain the booking deadline. Capacity contrasts support _holds_ and _can take_. A wrong quantity still triggers `risk_access`.

All 7,118 existing comparisons and 30 controls across Mexico, Lisbon, London, Tokyo and Sydney kept their results. Eight additional fronted contrasts changed from ungradable to target against both earlier Sydney baselines. The 24 route simulations advanced 864 times and blocked 336 invalid choices. The historical validator returned zero mismatches over 1,322 cases and 830 transitions.

Catalog v51 retains the 12 chunks and 425 distinct recordings for 662 playback requirements. If distribution pauses, keep new installations on v50, retain Core 30 readers and drafts and ship any correction forward. Physical Android checks, human listening and independent acceptance remain pending. Wellington stays on hold.

## Phase 5D-5A.11 verification

[Core 28](https://github.com/togekk39/LingoQuest/commit/f935df4b) reproduced all five problems. The [first test commit](https://github.com/togekk39/LingoQuest/commit/a5bc60d) preserves [495 distinct inputs](../packages/offline-engine/test/sydney-core28-review.json) and [receipts and drafts](../packages/offline-engine/test/sydney-core28-history.json). The [regression test](../packages/offline-engine/test/sydney-stabilization.test.ts) checks the corpus digest and runs all 297 main inputs in both Story and Study with the corresponding prior decisions. The other 198 cover guided practice, confirmation and later review.

| Check                   | Core 28 | Core 29 |
| ----------------------- | ------: | ------: |
| Valid answers accepted  | 184/274 | 274/274 |
| Invalid answers blocked | 221/221 | 221/221 |
| Expected diagnoses      |  81/125 | 125/125 |
| Valid advances          | 230/356 | 356/356 |
| Invalid advances        |   0/238 |   0/238 |

1. **Sources and places.** The pending fact lacked a source slot. Each report fact now retains its own source, status and place. The shared matcher accepts a place before _remains_ or _yet_. The 13-slot maximum accommodates three such facts plus four optional detail boundaries. Source, place, time and certainty checks still apply.
2. **Decisions and workshop.** Questions, recommendations and notices compose facts available on each branch. Only the confirmed ten o'clock sailing can be named. Capacity per session, access, booking deadline and Leo's preference depend on the case. Three prerequisite explanations were expanded. All 162 assessment IDs and their model answers are unchanged.
3. **Text exposure.** The UI records automatic transcript display after grading listening. Copying a complete supporting sentence from a visible reading, transcript or shown answer within 24 hours marks subsequent writing with `answer_shown`. Listening credit stays intact. Audio alone, partial word overlap and incidental vocabulary examples do not suffice. Old audio records cannot establish whether text appeared.
4. **Duplicate confirmation.** In the 25 → 26 → 27 sequence, a submitted duplicate could clear `risk_location` despite a hinted parked draft. Repair requires verifiable failure and guided practice, a hinted draft for the same task, lesson and target, and the corresponding first confirmation. Text, token, hint, attempts, XP and previous identity survive. After two imports the hinted case remains pending with zero independent successes and the no-hint control keeps one. Unsubmitted duplicates resume the original draft.
5. **Diagnostics.** Repairs now evaluate the full message with the same sentence boundaries and attribution rules used for grading. A conditional subject can include multiple words. A proposed correction must validate the entire message before the error is assigned.

Browser tests wait for Study to save the current task before reading its receipt. On leaving Quick Review, they wait for feedback to close and check that the prior confirmation has been dismissed before reloading. Each memo edit holds a full draft. An in-flight write finishes normally. A queued snapshot is skipped if a newer edit has replaced it before the write begins. Submission and exit still wait for the final text to be saved. Both routes compare the exact three paragraphs in the editor, storage and after reload under the original timeout.

The cross-chapter comparison preserved all 4,915 results and 30 controls. Route simulation confirmed 864 expected advances and blocked 336 incorrect choices. Another 88 variants advanced on the intended branch. On Node 24, after one warm-up and three interleaved rounds per version (1,485 assessments each), the median went from 3.00 to 3.13 ms and the 95th percentile from 12.88 to 11.60 ms. Over 80 repeats per input the 95th percentile for P25 rose from 8.42 to 9.52 ms and P26 stayed below 0.01 ms. These are local measurements. Phone timing and listening to the new example remain pending.

If distribution pauses, hold new installations at v49. Retain Core 29 readers and saved data. Ship corrections as a forward revision. Independent acceptance remains pending and Wellington is on hold.

## Phase 5D-5A.10 verification

[Core 27](https://github.com/togekk39/LingoQuest/commit/9793dcbd) reproduced the five blockers. The [first checkpoint](https://github.com/togekk39/LingoQuest/commit/d0c54b9) freezes [199 distinct inputs](../packages/offline-engine/test/sydney-core27-review.json). The [second checkpoint](https://github.com/togekk39/LingoQuest/commit/5cdfb2c) preserves [historical evidence and drafts](../packages/offline-engine/test/sydney-core27-history.json). The [runner](../packages/offline-engine/test/sydney-stabilization.test.ts) checks the input hash, verdicts and dimensions. It replays 73 main pairs separately in Story and Study. The remaining 126 pairs cover support, confirmation and later review.

| Check                 | Core 27 | Core 28 |
| --------------------- | ------: | ------: |
| Valid pairs accepted  |  68/116 | 116/116 |
| Invalid pairs blocked |   83/83 |   83/83 |
| Expected diagnoses    |   38/54 |   54/54 |
| Valid advances        |   52/88 |   88/88 |
| Invalid advances      |    0/58 |    0/58 |

1. A report lost its place when the place preceded its source (C031). The [shared matcher](../packages/contracts/src/answer-grading.ts) now consumes the place once within the same claim. A [museum case](../packages/offline-engine/test/answer-grading.test.ts) checks that rule outside Sydney. The [Sydney frames](../content/source/sydney-english.ts) keep the guide, radio, forecast and local advisory tied to the facts they can establish (C025, C044, C053).
2. Taught wording worked in isolation but failed in combinations. Status, service and condition builders now preserve the perfect passive (C003), an explicit threshold, both access requirements, fatigue and a named antecedent for “it” (Minimal002, Minimal005, Minimal008, Minimal011). The [lessons](../content/source/sydney-lessons.ts) reuse six recorded examples in three refresher cards. The 162 assessment IDs, model answers and associated replies stay stable.
3. An unfinished reading, a copied trigger inside a handover and feedback reused between a fact and a report could earn independent credit. [Exposure tracking](../packages/offline-engine/src/sydney-history.ts) records visible readings before submission, verifies feedback against saved receipts and matches complete claims across modes. A correct quotation can advance the story with assistance. Fresh wording stays independent. Passive reads leave the 24-hour expiry intact.
4. A location correction could leave a guided or confirmation draft in practice after a staged upgrade. [Restore tests](../packages/offline-engine/test/sydney.test.ts) check the pending error, saved attempt and phase before moving the draft. A newer edit stays active and the original text remains saved. Hints stay attached. Repeated imports preserve attempts and XP. Only proven errors or excess credit are corrected. An old draft cannot earn a pass.
5. Polite endings and reversed conditions used separate recognition and correction paths (D009, D017, D019). The same frames now support both orders and reject the wrong service or an unresolved pronoun. [Feedback](../packages/offline-engine/src/risk-assessment.ts) preserves “should” in the recommendation, including guided practice. [Browser checks](../tests/e2e/sydney.spec.ts) cover copied text, persisted answers and interrupted upgrades.

On a Core 20 → 27 → 28 upgrade, an earlier prerequisite receipt blocked the new lesson on polite requests. [Preparation IDs](../packages/offline-engine/src/learning-prerequisites.ts) now distinguish material revisions when the same draft needs another lesson. Both [staged tests](https://github.com/togekk39/LingoQuest/commit/28d67b7) retain the exact text, token and two distinct lessons in Study and Quick Review. Repeated preparation and import keep one receipt per revision. The submitted answer remains guided.

A further Quick Review check found that “The bulletin confirms the beach is closed” required “that”. The matcher now accepts its omission after “says” or “confirms” before an authored statement. Source, subject, negation and contradiction checks remain in place across all four stages. Attributing a copied claim still counts as assistance. For service requests, “is operating” earns writing credit. The grammar exercise also requires “is running”.

Previously assessed Core 20 and 21 reports can be resubmitted unchanged after a penalty correction. The engine checks the stored attempt, fingerprint, exact text and lexical prerequisites. An unused optional example leaves the assisted retry available. An edit naming the guide still requires preparation. The engine records no teaching for an unseen example.

The previous 385 pairs and 434 transitions still match expectations. These suites overlap. Across Mexico City, Lisbon, London, Tokyo and Sydney, all 4,117 sampled results and 30 controls retained their verdict, diagnosis, targets and reply index. Historical exposure without a verifiable receipt remains unknown. Physical Android use, human listening and independent acceptance remain pending.

If distribution must pause, hold new installs at catalog 48. Keep Core 28 readers and saved evidence on upgraded devices. Ship any rollback as a forward revision and recheck export, repeated restore and offline restart.

## Phase 5D-5A.9 verification

[Core 26](https://github.com/togekk39/LingoQuest/commit/606c7ef1) reproduced the five blockers. [The failing checkpoint](https://github.com/togekk39/LingoQuest/commit/cbf0a11) freezes the [385 task and answer pairs](../packages/offline-engine/test/sydney-reports.json) before the production changes. The [runner](../packages/offline-engine/test/sydney-stabilization.test.ts) verifies 281 distinct texts and exercises Story and Study separately on 217 main pairs. The other 168 pairs cover guided practice, fresh confirmation and delayed review. The historical suites remain separate.

| Check                 | Core 26 | Core 27 |
| --------------------- | ------: | ------: |
| Valid pairs accepted  | 148/217 | 217/217 |
| Invalid pairs blocked | 144/168 | 168/168 |
| Expected diagnoses    |   54/78 |   78/78 |
| Valid advances        | 164/230 | 230/230 |
| Invalid advances      |  48/204 |   0/204 |

1. The [shared matcher](../packages/contracts/src/answer-grading.ts) preserves blank lines as claim boundaries in exercises with supporting details. Single line wrapping still works. A place can precede an authored duration. The museum test checks the same boundary outside Sydney. In Q020 a closure at Circular Quay stays wrong even when a ferry paragraph follows it.
2. [Transcript exposure](../packages/offline-engine/src/sydney-history.ts) records the actual reveal before submission, with a time, a digest and no learning targets. An exact quote within 24 hours counts as assisted across modes. Listening alone leaves the writing independent. Historical flags without a known reveal time cannot establish when a learner saw a transcript.
3. After a documented indirect question error, a successful confirmation clears the pending repair. A later direct question can demonstrate writing. Only an indirect question can verify transfer of that construction, whichever queue opened the review. Ordinary direct questions retain their original credit before any such error.
4. The [report frames](../content/source/sydney-english.ts) accept the official sheltered route and operator wording. Q028 accepts “closed at Bondi until further notice” and preserves the place. The same statement about Circular Quay produces location feedback.
5. Proposals, exceptions and defenses share the service names and pronouns for each situation. Contrasts allow “is still”. The trigger and handover use the same set of service references. The first answer, recorded reply and task identities remain stable.

[Upgrade tests](../packages/offline-engine/test/sydney.test.ts) replay [report records](../packages/offline-engine/test/sydney-core26-reports.json) and [indirect questions](../packages/offline-engine/test/sydney-core26-follow.json) through repeated imports. Recover a cleared location error only when the original answer, original diagnosis and current assessment agree. Remove proven excess credit while preserving the raw attempt, prior attribution, XP, decisions and edited drafts. A draft can never earn a retroactive pass. [Offline browser tests](../tests/e2e/sydney.spec.ts) exercise the saved results after reload.

The comparison with earlier versions preserved all 2,810 sampled outcomes, errors, credit dimensions and reply indices across Mexico City, Lisbon, London, Tokyo and Sydney, plus 30 controls. Automated checks leave human listening, physical Android use and independent acceptance pending.

If distribution must pause, hold new installs at catalog 47. Keep Core 27 readers and saved evidence on upgraded devices. Use a forward update and verify export, repeated restore and offline restart before resuming.

## Phase 5D-5A.8 verification

[Core 25](https://github.com/togekk39/LingoQuest/commit/6ce899709578c0ceb6b689af314e9e457ea88dd2) reproduced the failures. [Commit 85a1e49](https://github.com/togekk39/LingoQuest/commit/85a1e49) added the failing tests before the fixes. The [298 independent cases](../packages/offline-engine/test/sydney-boundaries.json) cover 256 distinct texts. The [runner](../packages/offline-engine/test/sydney-stabilization.test.ts) verifies their original digest and evaluates 154 main task and text pairs in both Story and Study. The 60 diagnostics are a subset. The earlier 624 pairs, 768 frozen pairs and 1,322 published contrasts remain separate.

| Check                   | Core 25 | Core 26 |
| ----------------------- | ------: | ------: |
| Valid answers accepted  | 109/149 | 149/149 |
| Invalid answers blocked | 129/149 | 149/149 |
| Expected diagnoses      |   24/60 |   60/60 |
| Valid advances          | 128/154 | 154/154 |
| Invalid advances        |  40/154 |   0/154 |

1. The review queue selected the grammar requirement. Switching to Writing let two direct questions clear `question_order` and verify indirect grammar. The [evidence recorder](../packages/offline-engine/src/index.ts) now consults the pending error across queues. “Is the beach still closed?” can earn writing credit. “Could you tell me if the beach is still closed?” can confirm the repair. After an eight-day delay, two direct questions give two independent writing successes and zero grammar successes.
2. [Sentence matching](../packages/contracts/src/answer-grading.ts) discarded punctuation before assigning locations. In “The ferry might still be running. At Circular Quay, the exposed section is closed.” the place belongs to the second claim. Only exercises with complete supporting facts retain separators until a fact has matched. The misplaced location blocks the turn and produces writing feedback.
3. The same matcher reset the set of used details at each boundary. Each path now carries that set through the whole report. The sheltered trail may appear once on either side of the main facts. A second mention cannot advance the turn. Museum and guide examples test the rule outside Sydney.
4. [Sydney’s frames](../content/source/sydney-english.ts) lacked the advisory’s duration. “The exposed section is closed until further notice.” advances the report and counts as assisted when copied from the displayed reading. A distinct paraphrase can still supply independent evidence.
5. Follow-up questions now combine the reviewed requests with both _if_ and _whether_. Short and full service names share the conditions for _unless_ and _in case_. A defense supports either order of condition and action before or after the concession. The reply indices, models and audio remain stable.
6. [Diagnostics](../packages/offline-engine/src/risk-assessment.ts) validate the complete repaired message before identifying inverted order, a reversed exception or a precaution expressed as a condition. Only the word-order error affects grammar production. The other two affect writing.

[Migration](../packages/offline-engine/src/sydney-history.ts) checks the original attempt and lesson before correcting evidence. The [saved attempts](../packages/offline-engine/test/sydney-core25.json) retain their writing credit. A verified Core 25 report that relied on an invalid location or duplicate detail retains its original outcome and previous identity, with unsupported mastery excluded. A missing attempt leaves the record unchanged. No retroactive pass, XP or story decision is created. [Engine tests](../packages/offline-engine/test/sydney.test.ts) cover repeated imports and simultaneous guided and journal drafts, including whitespace, tokens, risk history and XP. [Browser tests](../tests/e2e/sydney.spec.ts) check switching queues, the reading, location errors and interrupted updates.

The five-chapter comparison preserved 2,184 existing outcomes, errors, targets and reply indices plus 30 controls. The new cases cover gaps in that sample.

Four complete Story runs preserved 36 turns and a 1,492-character journal each. The runs covered both inquiry orders, all three sailings and voluntary postponement. Twenty-eight saved submissions across Story and Study retained their verdicts after import. Eighteen draft checks covered cores 20–25 at upgrade, after two imports of the old backup and after two imports of the updated backup. Cores 20 and 21 needed the older _whether_ prompt to reproduce the original order error.

Profiling found repeated normalization and unnecessary location variants. Each comparison now reuses normalized phrases and only generates placements for locations present in the answer. The complete clause still has to match. On Linux x64 with Node 24.22.1, alternate the old and new versions of `assessRisk` for each input after a warm-up pass. Three passes over the 298 cases gave 894 calls per version. Median and p95 elapsed times in milliseconds changed from 0.92 and 9.90 to 0.91 and 7.97. Across 60 passes over P25 and P26, the 120 long or malformed inputs went from 0.05 and 11.45 to 0.09 and 5.17. These measurements exclude physical Android devices.

For rollback, pause distribution at v46 for devices awaiting the update. Preserve the Core 26 reader, original attempts, drafts and compatible voice files on upgraded devices. Deliver a forward correction and verify offline restart and repeated import. Sydney remains a candidate for independent review.

## Phase 5D-5A.7 verification

The [independent review inputs](../packages/offline-engine/test/sydney-stabilization.test.ts) came from `66224f62`. Commit `5ddcb2f` reproduced all five issues before the corrections. The generator checks the original JSON digest `de20fd5875037e78b08e1f40035a648a09bd102b765bfcb349d7a3bd6eb01e07`. Its 320 texts make 624 task and response pairs. The earlier 768 pairs remain a separate suite.

| Check                               | Core 24 | Core 25 |
| ----------------------------------- | ------: | ------: |
| Supported answers accepted          | 190/322 | 322/322 |
| Negative controls blocked           | 302/302 | 302/302 |
| Valid advances in Story and Study   | 296/500 | 500/500 |
| Invalid advances in Story and Study |   0/466 |   0/466 |
| Named precautions diagnosed         |     0/8 |     8/8 |

1. A visible feedback example and explicit playback both record exposure. After a certainty error, retry in fresh words and reuse the displayed sentence inside a new report. The report advances as assisted writing. Distinct wording and audio alone remain eligible for independent credit. Historical automatic exposure requires the recorded example and a verified retry marked as shown.
2. A direct question still communicates successfully. When confirmation requires _if_ or _whether_, “Is the beach still closed?” earns writing credit and keeps the word-order repair open. A complete matching indirect question can confirm grammar. [Historical attempts](../packages/offline-engine/test/sydney-core24.json) cover the eight-day follow-up. Corrections retain the original evidence identity and preserve the attempts and XP.
3. Complete supporting facts may occupy the same boundary in either order. Each kind is consumed at most once there. The pack bounds the search to eight kinds. Moving a true sheltered-trail detail beside the ferry status no longer blocks a closure report. A contradictory detail still blocks it.
4. Uncertainty and two-paragraph handovers use the same full and abbreviated service subjects as requests. The largest slot contains 67 choices. The pack reader permits up to 80. Agreement, current status and paragraph grouping still apply.
5. The precaution diagnosis substitutes only the connector, then validates the entire message against the same frames. A named service and a pronoun now receive the same writing repair for _if_ in place of _in case_.

The five-chapter comparison retained all 2,184 verdict, error, evidence and reply rows. The [offline tests](../packages/offline-engine/test/sydney.test.ts) cover retries, the 24-hour window, incomplete historical evidence and repeated imports. All 32 draft checks across cores 20–24 preserved the text, token, attempt history and XP. [Browser tests](../tests/e2e/sydney.spec.ts) exercise the rendered feedback, confirmation, delayed review and interrupted updates.

On Linux with Node 24, the same cases alternated between versions after warm-up. Across 2,256 calls to `assessRisk` per version, median and p95 thread CPU time moved from 4.26 and 22.17 ms to 4.00 and 14.09 ms. Across 120 calls on P25 and P26, p95 moved from 14.39 to 12.93 ms. Normalization is reused within a single comparison. Phone performance remains unmeasured.

For rollback, pause distribution and keep catalog 45 for installations that have not upgraded. On existing Core 25 devices retain the reader, model records and original evidence. Deliver corrections through a forward update and verify export, repeated import and offline restart. Sydney remains a candidate pending independent acceptance.

## Phase 5D-5A.6 verification

[PR 50](https://github.com/togekk39/LingoQuest/pull/50) keeps Sydney as candidate 16. The [frozen ledger](../packages/offline-engine/test/sydney-foundation.tsv) and [runner](../packages/offline-engine/test/sydney-foundation.test.ts) are unchanged since the [audit](PHASE_5D_ENGLISH_AUDIT.md). The review, contrast and held-out groups have 736 distinct texts across 768 task/text pairs. Running each of 567 main pairs in both Story and Study plus 201 single-stage review pairs gives 1,335 evaluations.

| Group | Pairs | Pairs missing expectations, 23 → 24 | Checks, 23 → 24 | Advances, 23 → 24 | Blocked, 23 → 24 |
| ----- | ----: | ----------------------------------: | --------------: | ----------------: | ---------------: |
| M     |   726 |                             364 → 0 | 10,203 → 12,095 |         374 → 674 |        688 → 388 |
| P     |    26 |                               1 → 0 |       464 → 474 |           18 → 20 |          34 → 32 |
| H     |    16 |                               9 → 0 |       191 → 234 |            4 → 10 |          16 → 10 |

The runner counts comparison fields, including extra checks on each credited target and successful state change. A wrong verdict, error, dimension or transition flags the pair once. The 1,134 transition attempts stayed fixed. On Core 24, 704 advance and 430 remain blocked. The earlier inventories below run separately. The [Story replay](../packages/offline-engine/test/sydney-routes.test.ts) takes 96 routes through all 36 decisions and rejects 528 incompatible updates without mutating history. It also verifies the three historical report models and all 75 short review prompts against each of Cores 20–23.

The [cross-chapter replay](../scripts/english-replay.ts) gives identical rows for Mexico City (784), Lisbon (257), London (377), Tokyo (251) and Sydney (515). It compares outcomes, errors, targets and reply indices. The new cases cover omissions in that sample. For example, a pending ferry at Circular Quay now accompanies a gust forecast without a location penalty. A definite sailing remains blocked. Combining revealed examples gives assisted practice. An indirect request about the ferry service earns writing and grammar credit when it uses the taught form.

The [persistence tests](../packages/offline-engine/test/sydney.test.ts) cover model receipts, exhausted practice, cross-skill drafts and repeated imports. During verification, opening both skills after a Core 20 upgrade erased a capacity draft. Core 20 grouped that prompt under the workshop plan. Commit `f0a7a8e` moves the unfinished checkpoint to its corrected skill while keeping both drafts, attempts and XP. The [browser suite](../tests/e2e/sydney.spec.ts) checks interrupted upgrades from 19–23, voice digests, offline restarts and the pending review screen. Chromium emulation cannot establish physical Android behavior or listening quality.

On the same Linux host with Node 24, `assessRisk` took 4.590/28.855 ms before and 3.066/15.515 ms after (median/p95, 2,256 calls after warm-up). P25 and P26 alone took 0.061/7.799 and 0.144/9.587 ms (120 calls). A separate CPU profile of 100 calls per case localized the higher tail to checking complete clauses during diagnosis of P25's long unmatched suffix. The median for initial judgment stayed near 3.9 ms. Punctuation alone still exits early. These are desktop measurements.

Run the audit commands and the checks below. Compare formatting with the original 88 warnings. Use the matching commit's [CI jobs](https://github.com/togekk39/LingoQuest/actions/workflows/ci.yml) and [Android jobs](https://github.com/togekk39/LingoQuest/actions/workflows/android-apk.yml) for full results and the development APK. Keep human review separate.

### Rollback

Stop distributing the affected build and pin new installs to catalog 44. For devices that already have Core 24 or new receipts, ship a forward maintenance build that retains the pack reader, optional model digest and saved history. Disable the new matching path only with compatible older content. Retest export, repeated import and restart before distribution. Never overwrite published versions, erase drafts or infer past exposure from audio.

## Phase 5D-5A.5 changes

The [audit](PHASE_5D_ENGLISH_AUDIT.md) at `f2065b7` froze the matrix and receipts before production changes. Core 24 retains the recorded examples. The optional `messageDetails` list declares complete supporting frames. Each `['']` boundary accepts at most one of these frames without recursion. An adjacent slot with an empty option and places beginning with _at_, _from_, _in_ or _on_ permits the place after the subject, before the final time or at the end of that same claim. Each place is consumed once. Earlier frames retain their semantics.

Requests, conditions, exceptions, precautions and defenses share the service names of each stage. Assessment and diagnostics check the complete message. Question remediation still requires _is running_ for form credit. The skill list and review use the same 24-hour freshness rule. An unfinished response resumes on the same reviewed exercise, lesson and objective. Explicit model playback records the example digest. Migration reconstructs only prior fixed examples with a verified reveal and attempt. It grants no successes.

## Phase 5D-5A.3 corrections

The [independent cases from cd308421](../packages/offline-engine/test/sydney-composition.test.ts) add 988 task and answer pairs across 956 texts. They include 500 controls. Each of Story and Study runs 712 transitions against the same expectations. Only the 392 supported responses should advance, each adding the original answer once while keeping the ferry status unknown.

1. The grader binds a location to its own fact when it comes before the verb or time. Reports allow all six fact orders. The sheltered trail can be open at Bondi while the exposed section is closed. The three review stages accept _bus service_, _train service_ and _lift service_ in either clause order.
2. The event speaking exercise follows the revised plan. After a postponement the recorded proposal starts the learner's defense. After a library booking the recording explains the ramp condition. The [offline tests](../tests/e2e/sydney.spec.ts) check the displayed example against the actual audio digest on both paths.
3. A copied answer from a reading or visible transcript remains assisted when other facts or paragraphs surround it. The 24-hour limit still applies. Listening alone and a distinct paraphrase remain eligible for independent credit.
4. A different question can communicate the message and earn writing credit. Grammar confirmation still requires the requested form. If a new question is available, Quick Review offers it. Otherwise the queue shows a pending check until a question becomes eligible again.
5. The [saved drafts](../packages/offline-engine/test/sydney-drafts.json) from cores 20–22 and [copied answers](../packages/offline-engine/test/sydney-copies.json) from Core 22 exercise the [migration](../packages/offline-engine/test/sydney.test.ts). Verified false penalties clear without awarding a pass. Open the same writing skill to finish an earlier guided draft as assisted practice. Direct upgrades and repeated imports preserve text, original prompts, attempts, XP, decisions and genuine corrections.

## Phase 5D-5A.2 corrections

The [composition tests](../packages/offline-engine/test/sydney-composition.test.ts) exercise 1,673 cases with 1,649 distinct submissions, including 1,069 negative controls. They also check 64 diagnoses across the original, guided, confirmation and delayed tasks. The 504 earlier cases and the original ledger still run separately.

1. Bind each location to its claim. A reported closure, a forecast and an unresolved service can appear in any order. Additional supported details such as an open sheltered trail are compatible with a closure on the exposed section. Incorrect locations, conflicting statuses and unsupported certainty still block progress.
2. Diagnose inverted indirect questions with either _if_ or _whether_. Check service claims with _operating_ as well as _running_. Give a specific correction for each requested question form.
3. Match the spoken handover to the agreed plan. The ferry route uses the recorded ferry message. The postponement route keeps its own message. [Browser tests](../tests/e2e/sydney.spec.ts) compare the displayed text and the digest of the audio actually played offline.
4. Attribute a copied sentence to the reading or displayed transcript for 24 hours across Study, Story and restored sessions. Hearing the audio alone does not establish that the learner saw the transcript. A distinct paraphrase remains eligible for independent credit.
5. Keep guided grammar review editable when a short request or a different question conveys the message. Preserve writing credit and the pending grammar error. Test a retry after reload, an independent confirmation and a delayed return for both _is running_ and _Does … have_.

[Nine additional saved attempts](../packages/offline-engine/test/sydney-upgrade.json) from cores 20 and 21 test the upgrade to Core 22. A verified false error loses its pending penalty. A verified copy becomes assisted. The original submission and result, earned credit, real errors, decisions and XP survive repeated imports. An unfinished answer reopens for editing without an automatic pass. Ambiguous records remain unchanged.

## Phase 5D-5A.1 corrections

The [independent matrix](../packages/offline-engine/test/sydney-recheck.test.ts) reproduces all 504 review cases across 501 distinct texts. Core 20 failed 97 cases. The matrix runs under `npm test` alongside the original 1,322 ledger checks. It also checks all six report orders and contradictory controls at each of the four stages.

1. Source attribution and time placement combine with the correct closure. Unrecognized additions stay ungraded. Provable contradictions still block progress.
2. Revision, defense, handover, objection and announcement models follow the saved decision. [Browser tests](../tests/e2e/sydney.spec.ts) compare the recording digests actually played after ungraded answers with the expected postponement models.
3. Requesting a model records the exposure time. Repeating the task in Study or Story within 24 hours counts as assisted, including after restart or restore. Copying an example from recent instruction or the guidance reading also counts as assisted. Submitting an ungraded answer alone leaves the model unseen.
4. Short requests earn writing credit. Only questions using the requested construction earn grammar production credit for _is running_ or _Does … have_. Splitting the group and proposing the venue now have separate writing objectives.
5. Supported combinations include modal variants, direct and indirect questions, trailing _please_, either order for concessions and backup conditions, and the south entrance closure. A habitual conditional without _will_ counts as communication only. Recommending the trail on outdated access information receives feedback about the change.

The [upgrade tests](../packages/offline-engine/test/sydney.test.ts) use [15 Core 20 records](../packages/offline-engine/test/sydney-core20.json) captured on `e81794c2`. The engine cross-checks submission, result, activity and version before correcting evidence. It keeps the original attempt and previous attribution, removes false penalties and unsupported credit, retains genuine errors and reopens the pending draft for assisted resubmission. Migration never completes a turn or adds points. Earlier records cannot identify unlogged audio playback.

## What to inspect

The [item ledger](PHASE_5D_SYDNEY_VALIDATION.items.tsv) identifies the lesson, skill, exact prerequisite forms, source, prompt, examples, feedback and digest. Its `criteria_json` preserves the input, alternative frames and checks for each exercise. The [source ledger](PHASE_5D_SYDNEY_VALIDATION.sources.tsv) lists the 27 propositions. The [contrast ledger](PHASE_5D_SYDNEY_VALIDATION.contrasts.tsv) pairs submissions with expected evidence and progression. Use the [listening inventory](PHASE_5D_SYDNEY_VALIDATION.voice.tsv) with the [signal report](PHASE_5D_SYDNEY_VOICE_QUALITY.json).

### Curriculum

The published Sydney card remains Australia reference 19, including its original radio, guide, Sam and Luz lines. The stable unit for `australia` is `lq-hobart-risk`, “Interpret risk and defend a decision”. The interface shows Sídney.

| Canonical lesson                | Independent practice                                                                                   | Three prerequisite edges                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `lq-hobart-risk.certainty`      | Calibrate a claim, compare sources, write an update                                                    | `lq-london-disruptions.conditions:form`, `lq-london-disruptions.confirm-info:l`, `lq-london-disruptions.notices:r` |
| `lq-hobart-risk.concede`        | Acknowledge an objection, compare options, ask a question and distinguish real and imagined conditions | `lq-hobart-risk.certainty:form`, `lq-paris-recommendations.agree-view:s`, `lq-cairo-instructions.unless:form`      |
| `lq-hobart-risk.recommend-risk` | Give a reason, revise the proposal, respond to a challenge and explain when to reconsider              | `lq-hobart-risk.certainty:r`, `lq-hobart-risk.concede:s`, `lq-cairo-instructions.adapt:w`                          |

Every mission has an opening, short teaching sections and guided comprehension and production. Direct Study can enter any mission. Its local vocabulary, examples and form references support that entry. The validator checks every independent path and 56 mutations covering omitted or late instruction, missing vocabulary, changed senses, explanations, forms, translations and examples. A separate scan checks the words in every answer slot. The curriculum validator runs 744 Sydney grading checks.

| Mission          | Teaching | Listen |   Read |  Write | Oral self-check |
| ---------------- | -------: | -----: | -----: | -----: | --------------: |
| Morning forecast |        3 |      1 |      1 |      1 |               1 |
| Advisory         |        5 |      1 |      2 |      6 |               1 |
| Perspectives     |        6 |      2 |      1 |      5 |               1 |
| Alternatives     |        6 |      1 |      2 |      2 |               1 |
| Changing plans   |        6 |      0 |      1 |      8 |               1 |
| Defense          |        9 |      1 |      2 |      6 |               2 |
| Workshop         |        6 |      1 |      2 |      8 |               1 |
| **Total**        |   **41** |  **7** | **11** | **36** |           **8** |

The 54 main exercises include 14 guided tasks, 36 required decisions or responses and four open journals. Each required turn has a guided, confirmation and later variant, adding 21 listening, 12 reading and 75 writing tasks. That makes 162 exercises and 247 ledger entries including dialogue, teaching, oral practice and 29 optional challenges. The optional destination track follows the existing single-stage chapter format with 12 grammar, 12 cloze and five reading items, including a listen-first forecast. The shared 13 ranks, hearts and timers are unchanged. Ordinary learning has no timer.

## Fictional decision record

All dates and operating information belong to the exercise. The notebook displays consulted sources, their authors and times, with earlier versions available separately. It compares conditions for the intended activity. A service inquiry, a personal impression and an official confirmation have different effects. Forecast language has no numeric scale.

1. **May 16, 2042, 07:00.** The original plan is to photograph the Bondi coast after nine. The radio expects light winds and likely showers after noon. Learners classify a prediction before seeing the stored observations.
2. **08:00.** The park advisory relayed by the guide adds possible gusts at eleven. The exposed part is closed, the sheltered trail is open and the operator has yet to answer. The general forecast remains relevant. The learner assembles a three-claim risk update.
3. **08:10–08:15.** Sam worries about the wind. Luz prefers a seated alternative if available. The guide answers a follow-up. Learners distinguish a factual concession, a contrast and a hypothetical concession.
4. **08:20–08:22.** Consult the map or the group first. The south entrance offers eight minutes, a ramp and seats. Photos are allowed without a tripod. The north access takes fifteen minutes. The group needs seats, step-free access and at most ten minutes on foot. The sheltered trail, a conditional ferry or postponement for fatigue are defensible proposals.
5. **08:35–08:40.** A request leaves the service unknown. Choose one sailing. Only the operator reply establishes the 10:00 sailing with seats and a ramp, the suspended 11:00 sailing or the still unresolved noon sailing. The last two block taking that ferry. Practice covers both conditional orders, formal _If I were_, _unless_ and _in case_.
6. **08:45–09:00.** At 08:50 the guide relays a park notice effective at nine. The south entrance closes. The north walk exceeds the limit. Sam's clear sky cannot reopen the exposed section. Recommend the confirmed ferry or postpone for fatigue. Sam asks about a backup or the shorter trail, depending on the decision. The reply must address that objection. Luz acknowledges the agreement after a service-change trigger. A two-paragraph handover separates the reason from the action and trigger.
7. **May 17.** The outlook predicts possible rain. Mia requires step-free access for twenty and Leo prefers one group. The 09:00 venue notice closes the courtyard from 13:00 for repairs. The learner checks the ramp at 09:20 and can split the group into two sessions of ten in a hall holding twelve or postpone to stay together. After a challenge the 10:00 update removes one session. Book the accessible library for twenty before noon or postpone. Notify the families. Save the invitation to help Wellington conservation volunteers log observations and propose improvements. The `new-zealand` card and `lq-wellington-reporting` remain unchanged.

The engine stores each original answer, reply, received source IDs, proposal, invalidation, revision, objection, defense, agreement, trigger, handover and event outcome. Only an applicable authority can supersede an earlier claim for the same topic and place. The service reply resolves the inquiry for a specific sailing. Tests vary effective time, topic, place, source type, author and scope. They block premature and repeated inquiries. Study uses an isolated snapshot with a confirmed 10:00 example for the defense mission.

## Language and evidence

Seven connected recordings contain 39, 40, 37, 39, 34, 80 and 78 space-delimited words. The two viewpoints are separate voices. Four independent readings combine the timed notices, map, group constraints and venue information. Learners compare sources aloud, defend a decision for roughly one or two minutes and adapt the update for an absent listener. Skipping speech or practicing with a model cannot certify spontaneous speech.

Open journals cover a risk update, a comparison, a three-paragraph memo and a letter to families. The memo calls for sources and uncertainty, action and counterargument, then an alternative, contingency and reconsideration trigger. The multiline editor allows revision before submission and preserves drafts up to the existing 2,000-character input limit. Open work remains `ungradable` with a self-review rubric. The engine verifies specific facts and grouping only in bounded tasks. Unrecognized free formulations can remain unverified. A successful chapter does not measure overall B2 proficiency or confer CEFR certification.

[Independent cases](../packages/offline-engine/test/sydney-probes.ts) use separate assertions for grammar, facts, communicative alternatives and blocked transitions. No production frame generator supplies their expected results. The 894 distinct original texts have 912 task and route relationships. These comprise 410 default cases, five suspended and five unconfirmed cases and 164 per review stage. Running the 410 default cases in Study produces 1,322 checks. This includes 830 Story or Study transitions and 492 review checks.

| Expected outcome   | Before Study replay | Including Study |
| ------------------ | ------------------: | --------------: |
| Target             |                 515 |             742 |
| Communication only |                  24 |              33 |
| Context mismatch   |                 301 |             439 |
| Incorrect form     |                  70 |             104 |
| Unverified         |                   2 |               4 |

The 543 expanded factual and form controls include wrong sources, times, places, certainty, conditions, consequences, current status and contradictory endings. Four unverified controls also block advancement. Read each TSV line by splitting on literal tabs, then JSON-decode `original_json` exactly once. The validator compares the raw string, replays the assessment and checks the outcome, error, target IDs, dimensions and state. There are 44 multi-paragraph cases across 28 distinct texts, including CRLF, tabs and Unicode. All comparisons must have zero mismatches.

The [engine tests](../packages/offline-engine/test/sydney.test.ts) inspect persisted attempts and mastery. Unsupported certainty and an understated closure affect writing. Conditional and double-conjunction errors affect grammar production. Guided correction keeps the error pending. Fresh confirmation clears it, then a different review eight simulated days later records a second independent success. Transcript use and assisted listening remain supported. Repeated submission, restart and repeated import preserve a single receipt. The Toronto A2 and Tokyo B1 suites retain their own attempt, delay, sealed writing and exposure checks. No protected B2 material is present.

## Pack and voice audit

| File                      |     Bytes | SHA-256                                                            |
| ------------------------- | --------: | ------------------------------------------------------------------ |
| `catalog-v50.json`        |     7,747 | `a197559bb355c91384cfc2d96a8a498727385ac98ba33a6baeeed4ed0a8894a6` |
| `29/australia.json`       | 1,618,698 | `0e65afc3daf1e4a9eb0c936aed8112468e1aeea8edba43514806deed11d43fdf` |
| `voice/australia/12.json` |   327,352 | `4ffc1f558e4ced5043685ddaaa588f4118c78b0c7e989c563f638ac751c8cc14` |

Every other entry matches v49. Voice 12 supports cores 19 through 29. All 660 requests, including 28 assessment recordings, resolve locally with 427 identities and 425 files in 12 chunks totaling 9,575,136 audio bytes. A fresh download is 11,521,186 bytes. The upgrade from Core 28 with Voice 11 downloads 1,964,194 bytes. It reuses all 11 prior chunks and adds one 18,144-byte chunk. These figures exclude catalog and transport overhead.

The pinned Kokoro render keeps the existing British English guide and radio voices and American English narrator, Sam and Luz. Automated checks cover phonemes, 24 kHz, 48 kbps MP3, duration, peak, RMS, digests, aliases and playable coverage without system TTS. The longest signal lasts 26.28 seconds. Playback speed reuses the same recording. These checks leave human listening pending.

## Reproduction and independent review

From a clean checkout with Node 24, run the commands below. To regenerate the four ledgers after an intentional content change, run `npx tsx scripts/sydney-validation.ts` before verification. Run the browser suite against `PORT=3000 npm run preview` in another shell. The Android workflow supplies the pinned native toolchain and runs the native tests, build and signature checks.

```sh
npm ci
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
git diff --exit-code -- docs/PHASE_5D_VOICE_COVERAGE.json docs/PHASE_5D_VOICE_COVERAGE.tsv
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
for city in toronto london paris istanbul cairo; do node "scripts/$city-validation.mjs" --verify; done
npx tsx scripts/singapore-validation.ts --verify
npm run check
npm test
npm run test:sql
npm run format:check
npm run build:web
npm run build:android
npm run test:e2e -- --workers=2
npm run build:apk
```

- [ ] Replay the two complete mobile routes at 390 × 844 and 360 × 740. Check both inquiry orders, the unsupported claim, guided correction, offline playback, a restored memo, the workshop and the saved invitation. Test the third operator response separately.
- [ ] Inspect the v13 archived route card and upgrades from Core 19 / Voice 2, Core 20 / Voice 3, Core 21 / Voice 4, Core 22 / Voice 5, Core 23 / Voice 6, Core 24 / Voice 7, Core 25 / Voice 8, Core 26 / Voice 9, Core 27 / Voice 10 and Core 28 / Voice 11. Interrupt installation, damage the core and last chunk, verify the previous audio and receipt, then retry. Confirm the Tokyo invitation and existing Singapore, Toronto and Tokyo records after backup restore.
- [ ] Listen to each inventory row on speakers and headphones. Check Bondi, Sydney, Circular Quay, final consonants in _gusts_, modal contractions, word stress, speaker continuity, pacing, pauses and pitch at each speed.
- [ ] On an ARM Android phone, check background interruption, storage pressure, offline relaunch, keyboard clearance, long drafts, scrolling, screen reader labels, skipped speech and audio without a system voice.
- [ ] Independently review source authority, both defensible plans, accessible alternatives, learner feedback and unobserved oral and written quality. Record acceptance separately.
