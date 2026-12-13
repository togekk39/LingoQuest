# Phase 5D-3D · Toronto A2 validation

[Español (Latinoamérica)](PHASE_5D_TORONTO_VALIDATION.es-419.md) · [268-item ledger](PHASE_5D_TORONTO_VALIDATION.items.tsv) · [Draft PR and build record](https://github.com/togekk39/LingoQuest/pull/43)

Toronto remains stop 9 of 20 at `[-79, 44]`. The starting point is `d05dd3175755704c37051781558714aab6d992b4`, the merge of PR #42. The chapter is implemented and awaits independent acceptance. All venues, policies, schedules and prices in the missions are fictional.

## Playable paths

Open Toronto from the map and choose `Explorar aventura de este capítulo`. Alternatively, open `Aprender → Cursos A1–A2 → Practicar las misiones de Toronto`, then `Practicar las misiones`. Story and Study keep separate checkpoints, drafts and agreements. Both use the same reviewed tasks. Vocabulary cards and worked examples precede the independent questions. In the first scene Taylor supplies the equipment and chair count only after the learner asks. Study contains the same exchange. Sam and Luz accompany the learner.

| Mission / Misión      | Objective / Objetivo              | Task and facts / Tarea y datos                                                                                                                                                                        |
| --------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toronto-exist`       | `lq-toronto-signup.exist`         | Find the Right Place. Read the accessible entrance schedule, ask Taylor for missing details and compare rooms. Room B has six chairs, equipment and an accessible restroom.                           |
| `toronto-rules`       | `lq-toronto-signup.rules`         | Registration and Requirements. Identify two requirements, enter a practice surname and send the two-part confirmation. Food is prohibited, a notebook optional and photo ID required.                 |
| `toronto-book`        | `lq-toronto-messages.book`        | Change a Booking. Recover the old time, request a change with a reason, ask the price and confirm one available slot. T42 moves from Saturday 12 at 09:00 to 10:00 or 11:00, CAD 5 fee, CAD 0 refund. |
| `toronto-arrangement` | `lq-toronto-messages.arrangement` | Keep the Arrangement. Recognize timetables, intentions and fixed plans. Move the photo meeting with Sam to 14:00 and keep the 15:00 handover with Luz.                                                |
| `toronto-invite`      | `lq-toronto-messages.invite`      | Reply and Resolve. Match invitations and availability. Work ends at 18:30. Decline 18:00 and propose 19:00 with a reason and closing.                                                                 |
| `toronto-invite`      | `lq-toronto-messages.a2-check`    | In the same mission, rehearse a separate store mix-up. Check two calls and a receipt. Exchange the red bag for blue on Friday with the receipt. No refund. Update Luz. Reuse existing grammar.        |

## Teaching and evidence

| Objective / Objetivo              | Prerequisites / Requisitos                                                                                                                            | New / Nuevo                                             | Review / Repaso                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------- |
| `lq-toronto-signup.exist`         | `lq-home-plaza.place:form`, `lq-cartagena-food.quantity:form`, `lq-nyc-options.compare:r`                                                             | community center, spot, equipment, restroom, front desk | accessible, entrance, open                   |
| `lq-toronto-signup.rules`         | `lq-toronto-signup.exist:s`, `lq-home-start.repair:s`, `lq-cartagena-food.order:form`                                                                 | have to, photo ID, sign up, attend, requirement         | spell, available, equipment                  |
| `lq-toronto-messages.book`        | `lq-toronto-signup.rules:form`, `lq-valparaiso-plans.reschedule:s`, `lq-mexico-routines.time:l`                                                       | booking, appointment, fee, refund, reschedule           | sign up, spot, on time                       |
| `lq-toronto-messages.arrangement` | `lq-toronto-messages.book:s`, `lq-salvador-actions.now:form`, `lq-valparaiso-plans.plans:form`                                                        | schedule clash, move up, due, be booked                 | appointment, meeting point, later            |
| `lq-toronto-messages.invite`      | `lq-toronto-messages.book:w`, `lq-toronto-messages.arrangement:s`, `lq-nyc-options.routes:form`                                                       | invite, reply, confirm, unfortunately, works for me     | appointment, venue, later                    |
| `lq-toronto-messages.a2-check`    | `lq-toronto-messages.invite:w`, `lq-toronto-signup.rules:r`, `lq-toronto-messages.book:s`, `lq-nyc-options.compare:r`, `lq-miami-experiences.ready:l` | wrong item, receipt, exchange                           | refund, confirm, requirement, out of service |

The [master plan](curriculum/curriculum-master-plan.md) specifies the 20 edges. The verifier checks each ordered list, including the skill suffix. The six lessons live under `story.supportingLessons`. The retained `lesson`, `additionalLessons` and `unit` keep their exact prior values. No U08 or U09 objective is assigned to Toronto. A review example is distinct from the facts in the live transaction.

The [ledger](PHASE_5D_TORONTO_VALIDATION.items.tsv) identifies item, source, target, dimension, required form, model, contrast, error family, audio and digest. Its classroom text preserves the learner’s Spanish prompts and target English. The engine checks formal teaching receipts against reviewed digests. An unseen form requires preparation. A textbook visit, hint, revealed answer, assisted retry or self-check cannot supply independent grammar or speech evidence. Story and Study share canonical evidence. A missed item can lead to a guided repair, a new confirmation and later transfer. Optional challenges check the teaching and practice for the relevant skill.

[Answer generators](../content/source/toronto-english.ts) produce alternatives from the task facts. The shared grader compares complete responses. It handles contractions and punctuation. Object number distinguishes `change it` from `change them`. The surname check supports written or spelled forms such as `Muñoz`, `M U N with a tilde O zed`, `O apostrophe N E I L L` and `D Í A Z space P A Z`. Both `zed` and `zee` are taught. The chosen practice name is independent of Cruz and Taylor.

| Accept / Aceptar                                                       | Reject / Rechazar                                                          |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Is there any equipment in Room B?                                      | Are there equipment in Room B?                                             |
| How many chairs does Room B have?                                      | How much chairs are there in Room B?                                       |
| I have to bring photo ID but I don’t have to bring a notebook.         | I have to bring photo ID but I must not bring a notebook.                  |
| I can bring my notebook, but I can’t bring food.                       | I have to bring my notebook. I can’t bring food.                           |
| I’d like to move my booking T42 to 10:00 because I work.               | Could I change booking T24 to ten because I work?                          |
| I confirm booking T42 for eleven. The fee is CAD 5.                    | I confirm booking T42 for eleven. The fee is CAD 4.                        |
| We’re meeting Sam at two and still meeting Luz at three.               | We’re meeting Sam at two and still meeting Luz at four.                    |
| Hi Taylor, I work, so I can’t come at six. Seven works for me. Thanks! | Hi Taylor, I can’t come at seven because I work. Six works for me. Thanks! |
| Could I exchange the bag for a blue one on Friday, please?             | Could I exchange it for a blue bag on Saturday?                            |

## Independent A2 transfer

The store exchange is rehearsal. The first form opens after the learner has received the reviewed instruction in either path. Opening the chapter or completing the story supplies no exit score. Entry without evidence leaves the relevant modalities unobserved. `Ver mi evaluación A2` shows the learner’s current status. The separate `chapterProgress.toronto.bandExit` record keeps the version, form digest, attempt token, responses, playback, timing, observer code and results. Pausing preserves the draft. Submission seals the written response before the conversation. Invalid digests cannot satisfy the milestone.

1. **Library L81.** Kim announces a closure. Correct the party size, compare the garden and music rooms, negotiate Wednesday 11:00–12:00 within Jo’s limit and remind Jo to bring a library card.
2. **Bike rental B36.** The existing review schedule opens this form at least seven full days after the first success. Pat changes the pickup. Correct the bike types, negotiate Sunday 16:00 at the shop, confirm by message by 14:00 and tell Ren about photo ID.

Each form requires at least three of four meaning points and every critical condition in listening and reading separately. Listening requires the designated recording at normal speed and a verified completion for this attempt. A trained observer rates spontaneous interaction, spoken explanation and writing separately. Each needs task fulfillment 2, comprehensibility ≥1, control ≥1, organization or interaction ≥1 and every listed condition. A 0 means the aim was missed, 1 means understandable despite errors and 2 means consistently clear. For example, a clear message about the wrong pickup location misses a critical condition. A blank message or missing observation stays unobserved. The observer code is a local attestation. The app cannot authenticate a rater or independently establish inter-rater agreement. Automated tests simulate observations and elapsed time. Human calibration, double scoring and pilot thresholds remain pending. The result is a learning milestone with no CEFR certification or travel lock.

## Continuity and immutable publication

`new-york` passes Ana’s `hong-kong-toronto-invitation` and `hong-kong-toronto-invitation-read` into Toronto when the source has both entries. Direct entry offers a welcome notice and creates no invitation. After mission five Taylor introduces the London partner. Saving `toronto-london-invitation` sets `toronto-london-invitation-read` once. The passport survives restart. London opens its existing card.

The original **Inscripción en el centro comunitario** remains accessible under `toronto:6`, including the Cruz and Taylor dialogue, spelling glossary, question, model, images and recordings. Voice 3 uses `kokoro-production-v1` and supports both cores. All 19 historical asset records, aliases and the first chunk survive. Five chunks total 3,577,536 bytes. The manifest holds 231 records for 230 distinct media files. The [voice inventory](PHASE_5D_VOICE_COVERAGE.tsv) maps all 323 Toronto playback occurrences to packaged audio. The [quality report](PHASE_5D_TORONTO_VOICE_QUALITY.json) covers 209 newly verified identities. System speech is unnecessary for authored content.

| File / Archivo                                                                   | Bytes   | SHA-256                                                            |
| -------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| [catalog-v27.json](../apps/mobile/public/chapter-packs/catalog-v27.json)         | 7720    | `3230a0a85e2ff1b675686330ccc9d62cc1560ac3d6bfdd7538e620a82aa8c6b6` |
| [7/toronto.json](../apps/mobile/public/chapter-packs/7/toronto.json)             | 1063630 | `a5b43b1cf45eada75d8160b87fbd695a9c7c432f73e51f3f4026e49d2fc2327f` |
| [voice/toronto/3.json](../apps/mobile/public/chapter-packs/voice/toronto/3.json) | 169319  | `35ab750094a9c535e83cc348bb466c9afaf6282baa86d315b854be11566c9561` |
| [catalog-v26.json](../apps/mobile/public/chapter-packs/catalog-v26.json)         | 7717    | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [6/toronto.json](../apps/mobile/public/chapter-packs/6/toronto.json)             | 430770  | `4579f6077da943e8a7384685b3a3b81d930150e646f61f21bdbe180efef4af9a` |
| [voice/toronto/2.json](../apps/mobile/public/chapter-packs/voice/toronto/2.json) | 13615   | `0661c7c0cb5de7f8d0217f96f978302397520a9a331ec6642296cd4a3b888d91` |

## Verification and acceptance

The curriculum audit covered 19 teaching steps, 127 assessed or guided items, 21 optional questions and 3,261 grading checks. The strict inventory covered 6,036 occurrences across the app with zero missing. All nine pronunciation tests passed. The [engine tests](../packages/offline-engine/test/toronto.test.ts) cover real published packs, card history, backup, challenge eligibility, grading, delayed retention and missing modalities. The [three mobile browser tests](../tests/e2e/toronto.spec.ts) passed at 390 × 844 with offline reload, playback, interrupted activation, guided repair, independent confirmation, five missions, both exit forms and the London handoff.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
node scripts/toronto-validation.mjs --verify
npm run check
npm test
npm run build:web
npm run build:android
# With the preview serving the export / Con la vista previa del sitio exportado en ejecución
npm run test:e2e -- --workers=2
```

The [draft PR](https://github.com/togekk39/LingoQuest/pull/43) is the commit-specific validation record for the complete test counts, CI and Android run links, signed development APK, size and SHA-256. Compare the commit and catalog digest in `build-info.json` with that record. Extract the artifact ZIP before checking the APK checksum. The Android job runs the native English voice tests and `apksigner verify --verbose --print-certs`. The public development key is for testing. Physical Android installation, offline playback, human language and listening checks, learner trials and independent acceptance remain open. Do not start the London RPG until Toronto is accepted.
