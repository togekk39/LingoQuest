# Phase 5D-4D.1 · Cairo B1 RPG

[Español (Latinoamérica)](PHASE_5D_CAIRO_VALIDATION.es-419.md) · [Item ledger](PHASE_5D_CAIRO_VALIDATION.items.tsv) · [Independent contrasts](PHASE_5D_CAIRO_VALIDATION.contrasts.tsv) · [Audio quality](PHASE_5D_CAIRO_VOICE_QUALITY.json) · [Before and after](PHASE_5D_CAIRO_VALIDATION.corrections.tsv)

Thirteen of twenty adventures have passed independent review through [Cairo #47](https://github.com/togekk39/LingoQuest/pull/47). Head `3899a8e649d0f7299e602829c15942c94aae16c9` merged at `b67cee6595863922d89e695ba78943025f156ff9`. [Istanbul #46](https://github.com/togekk39/LingoQuest/pull/46) was accepted at `25db1fd62099478123fcc7e2c3ce67b19946817c` and merged at `453c48ea226dfe2a11b198e24dd7cb38fc842cf8`. The route still has 24 units and 83 lessons. Singapore keeps its existing reference card. The B1 exit belongs to Tokyo.

## The photography exchange

Maya's `istanbul-cairo-invitation` opens a conversation about photos from the Bosphorus. Visitors entering through the map see a welcome sign. Both paths join Salma, Sam, Luz and Jules at the same event. The [route](../packages/offline-engine/src/travel-route.ts) and [original card](../apps/mobile/public/chapter-packs/6/cairo.json) establish Cairo, Egypt and the access theme. The [Cairo Governorate portal](https://www.cairo.gov.eg/en/Pages/default.aspx) was inaccessible from the build environment (HTTP 403). No specific landmark, real accessibility policy or institution is assumed. The event, venue, weather, entrances, staffing, hours and rules are fictional.

The [missions](../content/source/cairo-missions.ts) use unit `lq-cairo-instructions`. The table uses lesson suffixes and step IDs without the `cairo-` prefix. The last column counts teaching steps and in-mission exercise records, including rehearsals.

| Mission | Objective | What the learner does | Teaching / exercises |
| --- | --- | --- | --- |
| `change` | `unless` | Read `original-read`, listen to `notice-listen` and say why the meeting point changed. | 5 / 3 |
| `exception` | `unless` | Reconcile a policy with profiles, produce `unless` and `both`, ask three questions and advise Sam and Luz separately. | 5 / 9 |
| `relay` | `relay` | Read and listen, use `request`, `relay`, `sequence` and `ban`, then correct Jules's recorded misunderstanding. | 6 / 9 |
| `audiences` | `adapt` | Order actions, write `people` and `coordinator` in either order, listen to a question and clarify it. | 7 / 6 |
| `briefing` | `adapt` and `relay` | Listen again, compare notices, send `write`, then complete `workshop-listen`, `online`, a journal and an oral self-check. | 11 / 6 |

### Teaching and prerequisites

[The master plan](curriculum/curriculum-master-plan.md) supplies all eight links. The [lesson definitions](../content/source/cairo-lessons.ts) introduce 14 expressions and assign nine reviews. The ledger records the examples, prior teaching and exact forms for each activity. Practice supplies the same local instruction without locking ordinary travel behind a separate exam.

| Lesson | New | Review | Prerequisites |
| --- | --- | --- | --- |
| `unless` | unless, exception, gate, shaded, proceed | entrance, ramp, forecast | `lq-london-disruptions.conditions:form`, `lq-toronto-signup.rules:form`, `lq-nyc-options.routes:r` |
| `relay` | tell, remind, meet up, instructions, bring along | gate, exception, equipment | `lq-cairo-instructions.unless:form`, `lq-london-disruptions.confirm-info:s` |
| `adapt` | in other words, check in, applies to, gathering point | instructions, shaded, requirement | `lq-cairo-instructions.relay:s`, `lq-cairo-instructions.unless:r`, `lq-rome-problems.followup:w` |

## Which instruction applies?

The [versioned state](../packages/course-pack/src/briefing.ts) keeps the old bulletin apart from the current notice. Only completed listening and the correct interpretation activate Salma's change. The [engine](../packages/offline-engine/src/briefing.ts) evaluates a visitor's answer before recording advice. The notebook opens on demand.

| Information available | Required action | State after success |
| --- | --- | --- |
| Original bulletin only | Check the new announcement. The old meeting point is the main entrance at 14:00. | Original preserved. Heat moves the default meeting point into the shade. |
| Need unknown | Ask the named visitor. Ask Salma separately where the guide will meet the group. | Each reply reveals one fact. A repeated question adds no evidence. |
| Ramp unnecessary | Use the north gate at 14:00. | Only that visitor acknowledges the route. |
| Ramp needed | Confirm the guide is inside. Use the main entrance at 14:00. | The visitor gets the alternative route at the same time. |
| Wrong person or entrance | Ask again or correct that person's advice. | Previously confirmed routes stay intact. |
| Jules thinks everyone uses the north gate | Explain who uses the main entrance. | The correction follows the positive instructions and the prohibition. A bare “yes” leaves the question open. |

The short message gives the participants both routes, the time and the guide's location. Coordination needs the change, unchanged time, default, exception, guide, pass, check-in sequence, prohibition and a comprehension check. Drafts and acknowledgments are separate. The group then asks about entering the exhibition. The learner must resolve that question before the final Story briefing. A labeled Study case uses its own facts and conversations. It creates no Story reply, stamp or invitation.

The [final message](../content/source/cairo-english.ts) requires the time, both routes and their condition, bringing the pass, showing it at check-in, joining the group, staying out of the exhibition until check-in and checking understanding. A separate community workshop moves from Room Four to Room Seven at 09:30. Ana registered online. Explain remote participation, relay the request to send the registration confirmation, simplify the link instructions and require the coordinator's permission before starting. The five-to-seven-sentence journal and six oral activities support reflection. Silent completion establishes no speaking or free-writing mastery.

## Evidence and reproducible checks

- [Grading](../packages/offline-engine/src/briefing-assessment.ts) uses complete reviewed phrases and ordered clause choices. It preserves polarity, recipient, chronology and question boundaries. “Use the north gate unless you need the ramp” demonstrates the form. “If you don't need the ramp, use the north gate” communicates the rule and leaves `unless` production open. Both routes must be supplied where requested.
- “Use the north gate if you need the ramp” reverses the condition. It affects writing. “Unless you needs” in an otherwise recognizable rule affects agreement. `tell`, `ask` and `remind` distinguish functions. Both shared and repeated infinitives work in the reviewed sequence. A split infinitive can communicate the prohibition. A missing `to` can trigger a form repair with either `pass` or `event pass`.
- A questioned assertion, contradiction or unverifiable response earns no unsupported success. The saved answer retains the learner's wording. The [engine tests](../packages/offline-engine/test/cairo.test.ts) inspect persisted evidence, retries, supported audio, pending errors and recovery. Guided success leaves independent work pending. A fresh confirmation and a different transfer eight simulated days later use the existing review clock.
- Of 132 audited assessment records, 33 are in missions (27 independent activities, five rehearsals, one journal) and 99 are for practice and review. The optional track uses 12 grammar items, 12 cloze items and five readings. Existing teaching and independent evidence gates apply. Cloze evidence covers only the requested fragment. The shared 13-rank system and normal travel rules are unchanged.
- The [validator](../scripts/cairo-validation.mjs) checks 258 ledger rows, 1,448 grading cases and 206 further question boundaries. Curriculum verification checks 34 teaching digests, 132 assessments, 29 challenges and 686 grading cases. A compatibility check compares the outcome and target dimensions for 709 Core 7 models and clause variations. These checks overlap and should be reported separately.

## Corrections against Core 7

The [19-row comparison](PHASE_5D_CAIRO_VALIDATION.corrections.tsv) preserves submissions observed at `c030960b7f042cfb2aae561ffcad5776fc0f5982`. Each row gives the exact activity, stage, text, old and current outcome, errors, dimensions, effect on mastery and regression test. Replaying a correction for diagnosis never replaces a learner's text or score.

| Finding | Core 7 | Core 8 |
| --- | --- | --- |
| P2-1 · `both` | Correct reversed blocks in confirmation and transfer went ungraded. | Each consequence stays with its condition in either order. Two *if* clauses earn writing and form credit. *Otherwise* earns communication credit. The delayed gate is south. Reversing the rule affects writing through `route_condition`. |
| P2-1 · `sequence` | Confirmation rejected a repeated *to* and *wait outside after checking in*. | Shared and repeated *to*, *afterward* and chronological paraphrases work in every stage. Reversed chronology triggers `relay_order`. |
| P2-2 · `pattern.cairo.sequence` | *Join the group after checking in* received credit under a definition specific to *and then*. | Option A credits a single skill, reporting ordered actions. No extra connector-specific success is inferred. |
| P3-1 · `ban` | Adding *the exhibition area* could invalidate *to not*. A positive instruction could wrongly implicate Jules as the recipient. | *Remind … not to* earns the form. Direct speech, other reviewed verbs and *to not* communicate. A missing restriction triggers `briefing_detail`, reversed timing `relay_order`, reversed permission `relay_prohibition`, wrong recipient `relay_recipient` and a malformed negative report `reported_negative`. |

[Shared frames](../content/source/instruction-frames.ts) store clause choices and one representative per frame. [Local facts](../content/source/cairo-instructions.ts) vary across Story, Study and both review paths. A complete response must match a single frame. The workshop accepts *start the workshop* with the coordinator's permission and gives writing credit only. Exhibition language cannot substitute for the workshop.

### Why one ordered-instruction target

The curriculum asks the learner to relay a sequence to someone else. The definition, Spanish explanation, examples, task and hint teach *tell + person + to*, with coordinated actions (including repeated *to*), *before + -ing* or *after + -ing*. The first action remains first in time, even when it comes second in the sentence. Direct instructions communicate without showing the report. A missing infinitive marker in a recognizable report can trigger `reported_form`. A correct report earns one writing and one grammar target. The same definition is required by practice, confirmation, changed transfer and the two applicable challenge prerequisites. Optional fragment scores stay separate.

**No evidence migration.** All reviewed Core 7 sequence successes already demonstrate this broader skill. Retain their original material version, response, context and assistance. Do not infer which connective was used, retroactively reward an ungraded answer or create another success. Any future narrower skill will need new independent evidence. A completed Core 7 Story using *after checking in* is reopened under Core 8 and imported twice. Evidence, listening and reading history, mastery, completion, XP and stamps remain identical. Reference answers from cores 6, 7 and 8 remain guided under `cairo:6`.

### Audit of the 15 targets

The first three IDs have prefix `lq-cairo-instructions.`, the rest `pattern.cairo.`. Activities omit `cairo-`. W means independent writing, G grammar production, R reading and L listening with verified playback. P marks guided reading practice. Independent scores require a fresh unassisted attempt. Every scored main activity also has guided, fresh confirmation and delayed versions. The six W+G families have additional `-facts-` reviews for writing alone. The [item ledger](PHASE_5D_CAIRO_VALIDATION.items.tsv) gives the exact stage, source, prerequisites, answer and error targets for each version.

| Target | Activities and dimensions | Fact or performance checked |
| --- | --- | --- |
| `unless` | time, sort, profiles (P), policy-read (R), unless (W+G) | Default and excluded case with *unless*. |
| `relay` | transform (P), reference-read (R), relay-listen, jules-listen (L), relay (W+G) | *Tell* a named person to perform an action. |
| `adapt` | simple (P), compare-read (R), final-listen (L), write (W) | Deliver the current briefing and check understanding. |
| `negative` | both (W+G) | Pair both routes with affirmative and negative *if*. |
| `ask` | ask (W) | Ask each visitor and the guide separately. |
| `route` | profiles-listen (L), route-sam, route-luz (W) | Route each visitor using the confirmed need. |
| `change` | original-read (R), notice-listen (L) | Identify which meeting details changed. |
| `request` | request (W+G) | *Ask* the correct recipient to act. |
| `ban` | ban (W+G) | *Remind* the recipient *not to* act before the stated limit. |
| `sequence` | sequence (W+G) | Report both actions to the group in chronological order. |
| `correction` | correction (W) | Correct Jules's assumption about the entrance. |
| `check` | clarification-listen (L), clarify (W) | Answer the question and check understanding. |
| `audience` | order, people (W) | Preserve sequence and explain the visitor routes. |
| `coordinator` | coordinator (W) | Report the change and operational details to staff. |
| `transfer` | workshop-listen (L), online (W), journal-free (self-check) | Adapt to remote attendance and explicit permission. |

The other 14 definitions retain their scope. A taught pattern used as a reference for comprehension or writing does not confer a grammar receipt. Communication-only credit leaves the requested form open and does not complete a required NPC turn.

## Reproducing the evidence

The [independent fixtures](../packages/offline-engine/test/cairo-stage-probes.ts) cover 12 relationships. A swaps complete rules, B moves the result, C expands a contraction, D repeats *to*, E changes *before* to equivalent *after*, F contrasts direct and reported bans, G adds the object, H keeps a form error visible, I reverses the condition, J reverses chronology, K changes the recipient and L questions a required fact. Cases include omissions, contradictory routes, stale gates and wrong objects.

There are **492 unique activity and response pairs**. The 160 inherited cases and 337 stage cases overlap in five pairs. Two inherited diagnoses now distinguish permission and missing timing. Stage cases cover 58 main, 92 guided, 92 confirmation and 95 delayed submissions. The combined set contains 153 targets, 93 communication-only responses, 135 contextual mismatches, 41 form errors and 70 ungradable responses. Expected results are authored separately from the grader. Source and installed assessments use the same fixtures. Engine tests restore a common attempt before each variant and inspect the persisted original text, dimensions, counters and pending errors. Repeated tokens leave receipts, character state and rewards unchanged.

## Offline delivery and review

[Catalog v36](CHAPTER_PACKS.md) changes Cairo alone. Core 7 to 8 grows from 1,006,372 to 1,068,216 bytes. The canonical UTF-8 array of 132 exercise objects grows from 141,901 to 175,868 bytes. Including the surrounding steps it grows from 350,653 to 397,215 bytes. Voice 4 retains the 190 identities, 184 files, aliases and four chunks of Voice 3. Eight additional teaching recordings cover 14 new requests. All 362 requests resolve, including 28 formal listening prompts and 13 NPC replies. See [voice verification](PHASE_5D_VOICE_VALIDATION.md).

The [390 × 844 browser scenarios](../tests/e2e/cairo.spec.ts) cover a fresh installation, both 6/2 and 7/3 through interrupted and corrupt updates, retry, offline restart, both inquiry and audience orders, Spanish feedback tied to the attempt, direct Study, review, export and restoration. [Istanbul](../tests/e2e/istanbul.spec.ts) supplies the incoming invitation. Check the [draft PR](https://github.com/togekk39/LingoQuest/pull/47) for results and the development APK for the tested commit.

Run `npm run voices:audit` followed by `node scripts/cairo-validation.mjs --verify`. Omit `--verify` only to regenerate the reviewed ledgers. Independent acceptance, physical Android testing, human listening, spontaneous language assessment and long-term retention remain open.
