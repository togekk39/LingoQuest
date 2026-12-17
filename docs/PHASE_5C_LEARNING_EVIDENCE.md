# Phase 5C Learning Evidence

[Español (Latinoamérica)](PHASE_5C_LEARNING_EVIDENCE.es-419.md)

An evidence event records a stable submission ID, canonical target and dimension, source, material and item IDs, material version, context, format, activity, outcome when applicable, support used, retry status, independence, and time. One event can describe multiple authored targets. A resubmission with the same ID leaves the original event and its effect intact. An exercise seen again within 24 hours carries an answer exposure marker. [Schema and projection](../packages/offline-engine/src/learning-evidence.ts)

## Performance, retention and transfer

Each target and dimension has three evidence measures. The performance stage summarizes practice and successful responses. Retention and transfer each keep a separate verification status, success count and latest verification time. The review schedule reflects when to ask again. A mistake can make review due while preserving the earlier performance stage and verified results.

| State                   | Minimum basis                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Not introduced          | No qualifying evidence has reached this target and dimension. This is also the starting state after migration of an aggregate with only a review date. |
| Introduced              | An authored teaching activity was presented.                                                                                                           |
| Guided practice         | The learner responded with support, tried an activity that yielded usable evidence, or practiced with a visible speech reference.                      |
| Independent performance | A target-form success with no recorded support on a task that can measure that dimension.                                                              |
| Demonstrated            | Target-form successes on at least two distinct prompts in that dimension.                                                                              |

| Measure   | Verification rule                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retention | An independent target-form success on a different prompt, at least 24 hours after the previous independent success and after performance was demonstrated. |
| Transfer  | An independent target-form success on an authored transfer task with a new prompt and context, with at least one earlier qualifying independent success.   |

A learner can write an introduction independently, then successfully introduce themself on an authored photo-signup task later the same day. That later answer can demonstrate performance and verify transfer. Retention stays unverified until a separate delayed success meets its rule.

Listening, reading, writing, speaking, vocabulary recognition and recall, and grammar understanding and production use separate records. For example, writing `My name is Ana.` can support `home.introduce` writing evidence. The oral record stays unverified until it gets its own evidence. A graded multiple-choice question can contribute to the dimension it tests, at most one step on a first correct response. Viewing a model, reading a scene, choosing prewritten dialogue, completing a mission and earning a reward are exposure or progression activities. [Canonical mapping](PHASE_5C_LEARNING_ARCHITECTURE.md)

## Grading and support

| Result               | Evidence effect                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `target`             | The response meets the target form. Aids or repetitions can make it guided.                                    |
| `communication_only` | The idea is clear. The result records a communication success and leaves the target form available for review. |
| `incorrect`          | The attempt can bring review forward and record a specific error. Prior verified history is retained.          |
| `ungradable`         | The evidence records the attempted activity. A fair competency decision remains unavailable.                   |

Hints, translation, transcript, answer models, scaffolds, reorder tokens, and retries influence independence. The reducer also tracks whether the answer to the same prompt was recently revealed through previous practice. An introduction can record the language outcome separately from a mismatch with the learner's confirmed name. Placement records sample the learner's starting point and inform a recommendation. The mastery projection leaves diagnostic records outside all three measures. Optional challenge replays retain their history. Each challenge item earns independent credit at most once per target and dimension. [Shared grading](../packages/contracts/src/answer-grading.ts) · [Review rules](PHASE_5C_ADAPTIVE_REVIEW.md)

## Spoken practice

Android can record a phrase locally for playback and comparison. The optional Android or browser speech service returns recognized words. The app compares those words with the visible reference or the authored introduction check. The activity ledger distinguishes recognized-content dispositions and the occurrence of a recording. It stores neither spoken words nor audio. The UI presents the transcript and content feedback separately from recording playback. Pronunciation quality and spontaneous communication remain unverified and need an appropriate assessment. [Practice UI](../apps/mobile/src/features/SpeakingPractice.tsx) · [Local speech evidence](../packages/offline-engine/src/speech-learning.ts)

## Scope of an answer and an exit

Use `answerEvidence` when correct alternatives demonstrate different targets. Restrict `communication_only` to writing communication when the form needs both structures. A grammar error stays pending until a fresh independent demonstration. Keep the raw attempt, timestamp, material, original outcome and `previousIdentity` when adjusting unsupported targets. Record exposure, first success, new-form reassessment and delayed retention apart from rehearsals. Repeating exposed tasks cannot establish independence. [Toronto examples](PHASE_5D_TORONTO_VALIDATION.md)

## Evidence for a mixed task

Grade facts, the required form and the communication outcome separately. Use shared contextual combinations of taught words and structures. Consider the full response against the actual saved branch. A recognized form error affects the specified grammar target. A recognized fact error affects the relevant task dimension. Neither failure credits completion. Where both errors can be established, record only supported findings. The current single-error event gives a demonstrable form repair priority. An unrecognized message receives clarification and no diagnostic target.

Use the same target resolver for an ordinary answer, a review and a journey verdict. Keep communication-only writing evidence separate from independent production. For example, asking which exit to use shows a useful request without demonstrating embedded subject and finite verb order. Verify the stored effective outcome as well as the response shown to the learner.

For an immutable revision, correct only recoverable contexts with a matching submission fingerprint, item, material, version and result. Keep the attempt and original outcome. Save the prior targets and changed diagnostic fields in `previousIdentity`. Remove disproved burdens without awarding new independent successes. Prove replay and backup import are idempotent. Keep ambiguous history available for fresh confirmation.

## Evidence for equivalent answers and missing forms

For every subsequent B1 and B2 chapter, enforce **semantic equivalence** at the point of assessment. Two reviewed components in a different order earn identical targets and outcomes when their facts, referents, function and meaning survive the exchange. Apply the same independence checks to either order. Save the actual submitted wording. Order alone must never increment an error count.

**Missing form is not a grammar error.** A valid statement such as *Artists work with wood* can support writing through `communication_only`. It supplies no `grammar_production` target. Preserve earned grammar, pending errors and remediation support. Require an observed defect to diagnose order or inflection. *Artists who they work with wood* supplies that evidence. Keep uncertain answers `ungradable`. When replay proves a historical diagnosis false, retain the raw result and its prior identity without retroactive success.

## Cairo ordered instructions and historical evidence

Core 8 keeps `pattern.cairo.sequence` for reporting two ordered actions with *tell*. Core 7 already credited coordinated actions and chronological paraphrases. Both demonstrate the broader skill. A stored success says nothing about which specific connective a learner can use independently. No migration, retroactive regrading or new success is needed. Retain the original material, context, aid flags and response. Require fresh independent production for any future narrower claim. This leaves the Istanbul protections intact.

A wrong route, recipient, order or prohibition affects writing alone. A verified malformed infinitive or agreement error affects grammar alone. A split infinitive can communicate without clearing a pending conventional form. Guided work supports a specific repair. Independent confirmation uses a different task. See the [before and after records](PHASE_5D_CAIRO_VALIDATION.corrections.tsv).
