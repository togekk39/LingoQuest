# Phase 5D-4D · Cairo B1 RPG

[Español (Latinoamérica)](PHASE_5D_CAIRO_VALIDATION.es-419.md) · [Item ledger](PHASE_5D_CAIRO_VALIDATION.items.tsv) · [Independent contrasts](PHASE_5D_CAIRO_VALIDATION.contrasts.tsv) · [Audio quality](PHASE_5D_CAIRO_VOICE_QUALITY.json)

Twelve of twenty adventures have passed independent review. Cairo is **candidate 13**. [Istanbul #46](https://github.com/togekk39/LingoQuest/pull/46) was accepted at `25db1fd62099478123fcc7e2c3ce67b19946817c` and merged at `453c48ea226dfe2a11b198e24dd7cb38fc842cf8`. The route still has 24 units and 83 lessons. Singapore keeps its existing reference card. The B1 exit belongs to Tokyo.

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
- The [validator](../scripts/cairo-validation.mjs) reproduces 258 ledger rows, 942 distinct grading checks and 206 additional question-boundary checks. The 160 independently written contrasts cover 40 targets, 22 communication-only responses, 42 contextual mismatches, 20 form errors and 36 ungradable responses. Tests apply them to source and installed content. The curriculum verifier checks all 34 teaching digests, 132 assessment digests, 29 challenges and 616 grading cases.

## Offline delivery and review

[Catalog v35](CHAPTER_PACKS.md) changes only Cairo. Core 7 retains `referenceRevision: 6`. Voice 3 supports Cores 6 and 7. The nine original identities, files, aliases and chunk survive unchanged. Eight additional files are shared and 167 recordings are new. All 348 playback requests resolve to packaged resources, including 28 formal listening prompts and 13 replies. The 184 distinct MP3s total 3,143,088 bytes. [Audio checks](PHASE_5D_VOICE_VALIDATION.md) include complete decoding, speaker and digest checks. Only completed playback for the current item and attempt can supply listening evidence. Transcript help remains supported practice.

The [390 × 844 browser tests](../tests/e2e/cairo.spec.ts) cover interrupted and corrupt downloads, retry, offline restart, both audience orders, evidence after assistance, export, restoration and the Singapore invitation. The [Istanbul flow](../tests/e2e/istanbul.spec.ts) enters through Maya's invitation. Repeated import preserves the chapter record. The Core 6 reference answer remains guided. Local checks passed all 413 Node tests, 11 Python voice tests and the earlier Toronto, London, Paris and Istanbul validators. Focused browser checks confirmed both orders, upgrade recovery and Study remediation. Review final CI and Android results on the draft PR for the specific commit.

Run `node scripts/cairo-validation.mjs --verify` after `npm run voices:audit`. Regenerate the ledgers with the same script without `--verify` only when reviewing changes. [Pack reproduction](CHAPTER_PACKS.md) includes the render and publication commands. Independent acceptance, listening for naturalness, physical Android checks and human assessment of spontaneous language remain open.
