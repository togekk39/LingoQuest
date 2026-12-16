# Phase 5D-4C.2 · Istanbul B1 RPG

[Español (Latinoamérica)](PHASE_5D_ISTANBUL_VALIDATION.es-419.md) · [Item ledger](PHASE_5D_ISTANBUL_VALIDATION.items.tsv) · [Build and test results](https://github.com/togekk39/LingoQuest/pull/46)

Istanbul, Türkiye, is stop 12 and the third accepted B1 adventure. [PR #46](https://github.com/togekk39/LingoQuest/pull/46) merged at `453c48ea226dfe2a11b198e24dd7cb38fc842cf8` after [Paris #45](https://github.com/togekk39/LingoQuest/pull/45). The stable chapter and pack ID remains `rome`. Twelve chapters have passed independent review. [Cairo](PHASE_5D_CAIRO_VALIDATION.md) is candidate 13.

## Teaching and evidence

The three objectives retain all eight edges from the [master plan](curriculum/curriculum-master-plan.md). These are curriculum links. Travel remains open without a delayed Toronto pass. The six A2 forms, exposure history and seven-day follow-up stay in Toronto. Tokyo owns the B1 exit.

| Objective | Prerequisites | New | Review |
| --- | --- | --- | --- |
| `lq-rome-problems.background` | `lq-cusco-past.past-ask:form`, `lq-salvador-actions.habit-now:form`, `lq-toronto-messages.a2-check:s` | unpack, leak, notice, report, while | happen, arrive, yesterday |
| `lq-rome-problems.negotiate` | `lq-rome-problems.background:s`, `lq-toronto-messages.book:form`, `lq-london-disruptions.confirm-info:s` | available room, replacement, resolve, inconvenience, alternative arrangement | refund, report, unfortunately |
| `lq-rome-problems.followup` | `lq-rome-problems.negotiate:s`, `lq-toronto-messages.invite:w` | follow-up, reference, pending, resolved, appreciate | replacement, confirm, fee |

Each row below uses the `istanbul-` prefix. The [source](../content/source/istanbul-missions.ts) and the ledger connect the teaching references, evidence dimensions, variants, counterexamples, audio identities, feedback and content digests. Direct Study includes the local teaching pages before assessment.

| Mission | Objectives | Instruction and evidence |
| --- | --- | --- |
| What Happened? · `incident` | background | `incident-teach-1…3` models an ongoing action, agreement and a completed interruption. Listen to Maya, order three notes, contrast singular and plural, submit a three-sentence account and retell it to Luz. |
| Check the Booking · `booking` | background, negotiate | `booking-teach-1…4` covers the booking, fault, policy and inquiries. Read across three sources, ask four separate questions in any order and rehearse asking reception. |
| Ask for a Solution · `solution` | negotiate | `solution-teach-1…4` contrasts possibility with a reasoned request. Write the booking, fault, impact and polite request. Practice the complaint aloud, listen for two remedies and a limit, then compare room terms. |
| Negotiate the Agreement · `agreement` | negotiate | `agreement-teach-1…5` covers proposals, conditions and acceptance. Select a room, hear its counteroffer, request details, respond with *if*, rehearse aloud and explicitly accept location, room type, nights, price and availability. |
| Confirm It in Writing · `followup` | background, negotiate, followup | `followup-teach-1…8` covers reference, commitments, deadlines and status. Use *it* for the key and *this* for the agreement, listen to the selected voicemail, compare the claim and reply, summarize aloud and write to Deniz with a practical receipt question. |

The transfer case concerns a missing order despite a delivery notice. The controlled `delivery` task combines the waiting background, notice, missing item, inquiry, conditional replacement and provider's resend deadline. The open `parcel-free` task asks the learner to check those points, the receipt question and a courteous ending. A person can assess the full text. Recording, comparison with a model and optional offline recognition support speaking. Recognition cannot establish pronunciation, fluency or spontaneous ability and never blocks the route.

## Booking and branch checks

The player travels with Sam and Luz and joins Maya after the ferry from the European to the Asian side of the Bosphorus. Alex's photo exchange appears with `paris-istanbul-invitation` and `paris-istanbul-invitation-read` from `paris`. Direct arrival has a separate opening. The [route reference](PHASE_5D_GLOBAL_ROUTE_REBALANCE.md) cites [Şehir Hatları](https://sehirhatlari.istanbul/en/seferler). This environment returned HTTP 403 for the operator, so independent external verification is open. The lodging, times, policy, incident and charges are fictional.

Version 1 retains [booking BQ-27 and the timeline](../content/source/istanbul-case.ts). Maya and the player have one confirmed double for two guests and two nights at the original price. They arrive at 15:00. The player notices the ceiling leak while unpacking at 15:10 and reports it at 15:15. The room is unusable. They need a replacement before 16:00. Each question reveals just one fact about today's repair, another double here, two nights nearby or a surcharge. Deniz cannot finish repairs today. Both doubles are available for both nights at the original price. The 15:20 single fits only one guest for one night.

| Proposal | Counteroffer and inquiry | Accepted terms | Follow-up still due |
| --- | --- | --- | --- |
| `here` | Wait in the lobby. Ask where to wait and leave bags. | Double here for two nights, original price, ready at 15:50. | Deniz promises bag storage by 15:45. Receipt pending. |
| `nearby` | Walk ten minutes. Request the address and directions. | Double nearby for two nights, original price, ready at 15:40. | Deniz promises the address and directions by 15:30. Receipt pending. |

A proposal stays open through the counteroffer, details and conditional response. Explicit acceptance creates the agreement. Only the matching voicemail, written reply and stored terms can support the final message. It must describe the problem, agreed terms, future availability, person, action, deadline and pending receipt, then ask when the receipt will arrive or request it and close politely. Sending leaves the service pending. Story and Study share valid learning while keeping separate inquiries, proposals, drafts and commitments. A labeled Study brief can supply an example agreement with an empty inquiry history. The single stamp and `rome` → `cairo` invitation use `istanbul-cairo-invitation` and `istanbul-cairo-invitation-read`. Retry, resume and restore preserve the reward.

## Bounded English grading

[Independent examples](../packages/offline-engine/test/istanbul.test.ts) run against the installed release. [Assessment](../packages/offline-engine/src/lodging-assessment.ts) reuses whole-message frames, the minute clock and answer-specific evidence. It applies reviewed local substitutions only. Event order, cause, recipient and deadline keep their roles.

| Facts and form | Example or contrast | Evidence and repair |
| --- | --- | --- |
| Both demonstrated | *I was unpacking when I noticed the leak.* Also *While I was unpacking, I noticed the leak.*, *I noticed the leak while I was unpacking.* and *When I noticed the leak, I was unpacking.* | `target` for the demonstrated writing and grammar. *While* frames an ongoing action here. *When* can introduce a point or a period. |
| Correct alternative | *I unpacked my luggage and noticed a leak.* or *Could you arrange another room?* in the possibility task | `communication_only` counts communication. The requested form stays open without a new error. |
| Clear form error | *I were unpacking*, *I was unpack*, *when I notice*, *when while*, *Would it be possible to moving…*, *Could you arranged…* or *send them* for a single key | Targeted grammar support. The two request structures have separate repair targets. |
| Wrong facts with good grammar | Maya discovers the leak, two rooms, two days, a refund, free lodging, a swapped branch, different sender, changed deadline or a sent receipt | `context_mismatch` on the relevant contextual skill. No grammar debit. Missing required clauses keep the agreement open. |
| Both wrong | *I were unpacking when Maya noticed the leak.* | Address a recognized form error only when correction leads to an identifiable model or factual mismatch. No transaction. |
| Uncertain | *I need help with something.* or an unrecognized denial | `ungradable` offers clarification and practice without a diagnosis or a change of state. |

The reservation and fault may trade places before impact and request. *For two nights at the original price* and *at the original price for two nights* have equal value. For this afternoon only, 15:30, *three thirty p.m.* and *half past three* agree. *A quarter to four* belongs to bag storage. *By* sets a deadline. *At* marks availability. Neither branch implies a repair or refund.

Each of 29 main graded activities has guided repair, independent confirmation and delayed transfer. Thirty-three extra short items isolate facts in mixed tasks. The engine tests check pending errors, guidance, communication and independent successes, then advance eight days. A natural alternative leaves a real grammar error pending. Optional pools include 12 grammar, 12 cloze and five reading items under the existing 13-rank policy. A cloze records only its tested fragment.

## Assessment correction · 5D-4C.1

The reviewed head and PR #46 both pointed to [5589259](https://github.com/togekk39/LingoQuest/commit/5589259627dac9ed55cd245f4f06f03f3c652e97). The [independent examples](../packages/offline-engine/test/istanbul-alignment.test.ts) failed in 20 groups before the fix, ten against the source and ten against installed Core 20. The [engine checks](../packages/offline-engine/test/istanbul.test.ts) inspect the persisted attempt and recalculate mastery after reopening. The ledger additionally checks the form and target of each accepted model, frame option, communication alternative and negative control.

### Before and after

Each row describes a first independent attempt on a fresh device. W and G mean one independent success in `writing` and `grammar_production` respectively. C means one writing communication success with no independent success. The suffixes name `pattern.istanbul.*` targets except for `background` and `followup`, which name `lq-rome-problems.*`. Only the two error outcomes carry a category. An `ungradable` answer has no error, target or mastery change. Each listed error adds one incorrect attempt and a pending error on its stated dimension.

| Probe | Core 20 result and persisted effect | Core 21 result and persisted effect |
| --- | --- | --- |
| Three-sentence report with *I was unpacking when I noticed a leak* and no *after* | `target` W+G account | `target` W+G sequence |
| *Could you confirm where we can wait and leave our bags?* | `target` W+G ask | `target` W+G where |
| *Could you send us the address and directions?* | `target` W+G ask | `target` W+G modal |
| *Could you arranged another room?* in the possibility task | `incorrect` · `could_request` on G could | `incorrect` · `could_request` on G modal |
| *I was unpacking when I noticed the leak.* | `target` W+G background | `target` W+G background |
| Add *my bags* or *my luggage* with *when* or *while* in either reviewed order | `ungradable` | `target` W+G background |
| Report with *my luggage* and either spelled or digital times | `ungradable` | `target` W+G sequence |
| *I noticed a leak while unpacking.* | `communication_only` C background | `communication_only` C background |
| *While unpacking, I noticed a leak.* or *I was unpacking and noticed a leak.* | `ungradable` | `communication_only` C background |
| *Because we booked two nights, could you arrange another room?* | `ungradable` | `target` W+G could |
| Fronted reason with *a replacement room* or final reason with either noun phrase | `target` W+G could | `target` W+G could |
| *Could you arrange another room?* when a reason is requested | `ungradable` | `communication_only` C could |
| Full saved *here* or *nearby* message with *Could you confirm when we will get the receipt?* | `ungradable` | `target` W followup + W receipt |
| Same facts and closing without a question | `target` W followup | `communication_only` C followup, no receipt credit or booking transition |
| *The receipt has already arrived.* in the otherwise complete statement | `ungradable` | `context_mismatch` · `promise_status` on W followup |
| Availability and deadline exchanged in the same statement | `context_mismatch` · `room_offer` on W followup | `context_mismatch` · `promise_deadline` on W followup |

The three-time report requires a full ongoing action, a simple past event joined by *when* or *while*, and a later result. The original *after* and *whether* definitions keep their examples and identifiers. The four booking inquiries earn writing under `inquiry`. Requesting information with *where* requires subject before verb. Inversion triggers `indirect_order`. The optional *arrange* cloze uses the modal prerequisite and keeps its fragment identity. The reason exercise pairs complete clauses in either order, including guided repair, new confirmation and delayed transfer.

The final frames bind the pending receipt to the next question. *When will we receive the receipt?* asks for timing. *Could you send it to us?* requests the document. The mixed-message rule below now protects all reviewed question boundaries. The promise can precede availability if the room is named again. A question on the agreed terms, a different commitment or trailing cancellation cannot produce a transaction. Unknown additions receive clarification. Clear conflicts affect writing alone. Guided answers, shown models and retries cannot establish independent grammar or clear a pending error.

### Core 20 history

`rome:20` receipts retain their exercise, version, source, outcome and original targets in the event and its `previousIdentity`. The projection removes the unreliable grammar dimension for `account`, `details-here`, `details-nearby` and their three practice stages. For `request` and `complaint` it removes only the misplaced `could` diagnosis. Models for the old exercises did not reliably require those forms. The engine applies the same rule on load, import and new attempts with an installed old pack. No history is reassigned to a new pattern. Writing, listening, reading, genuine reasons, completed messages, pending commitments, stamps and XP survive. Repeated imports and duplicate submissions preserve the same receipts. Fresh independent work establishes the new skills.

## Mixed messages and diagnosis · 5D-4C.2

Four test groups failed on the [reviewed commit](https://github.com/togekk39/LingoQuest/commit/42fd3f6b9f35de33c24b6b919f3f11e5e5a5028e) before the fix. The source and installed data both credited questioned facts. OfflineEngine persisted the two unsupported targets and failed to open a grammar review for *I was unpack my luggage when I noticed a leak.*

The [210 independent contrasts](PHASE_5D_ISTANBUL_VALIDATION.contrasts.tsv) record the full learner text, expected and observed result, diagnostic category, targets, mastery change and booking effect. [OfflineEngine tests](../packages/offline-engine/test/istanbul.test.ts) submit every row from the same pre-answer snapshot per task, then read the saved answer, evidence, mastery and lodging state. The tests also check duplicate submissions, export, import and restart. The [form matrix](../packages/offline-engine/test/istanbul-probes.ts) checks 109 additional single-error cases across nine diagnoses in main, guided, independent and delayed tasks where the form is taught. Both sets run on source activities and Core 21.

| Change in a complete response | At `42fd3f6` | Expected and observed now | Persisted effect |
| --- | --- | --- | --- |
| Question the booking, leak or impact, either reference premise, delivery background, missing item, condition or commitment (12 contrasts including order and punctuation) | `target` | `ungradable` | No targets, pending errors or mastery changes. No complaint saved or transfer completed. |
| State the facts and ask the reviewed question, including an omitted final mark on a clear request | Valid plain requests accepted | `target` | Writing and grammar on the relevant complaint, reference or delivery target. Only a complete complaint is saved. |
| *I was unpack my bags when I noticed the leak.* and the other object, noun, order and clock combinations (48) | `ungradable` | `incorrect` · `ongoing_form` | Grammar error only on `background` or `sequence`. No account saved. |
| *We were waiting when while Maya arrived.* and four related interruptions | `ungradable` | `incorrect` · `time_clause` | Only the assigned grammar target needs repair. |
| *While unpacking my bags, I noticed a leak.* | `communication_only` | `communication_only` | Writing communication only. The auxiliary remains unproven. |
| Replace the agreed price with *at the higher price* in either position on either route (4) | `ungradable` | `context_mismatch` · `room_fee` | Writing error on `followup`. No message sent. |
| Assert receipt or append a completed receipt to a valid confirmation (18 newly recognized conflicts) | `ungradable` | `context_mismatch` · `promise_status` | Writing error on `followup`. The promise stays pending. |
| *We have not received the receipt.* or *The receipt has not arrived yet.* with a request and closing | `ungradable` | `target` | Writing on `followup` and `receipt`. Save the original message with service pending. |
| Omit the whole receipt question | `communication_only` | `communication_only` | Writing communication on `followup` only. No send. |

### Review procedure

- The [ledger](PHASE_5D_ISTANBUL_VALIDATION.items.tsv) records the roles of the reviewed clauses in order. The grader keeps explicit question boundaries through normalization. A reviewed request or follow-up may omit its mark. An explicit question on a required statement, acceptance, commitment or pending status blocks credit. The same rule covers complete models, ordered frames and communication alternatives. The 4,695 boundary checks change one mark per example. Pure statement tasks retain their existing rule.
- Compare a single reviewed repair with the same clock, contraction and noun equivalences as the original task. Recheck the entire frame. Only the diagnostic candidate changes. A correct progressive with *my luggage* or *my bags* gives the same evidence as the reviewed shorter form. Guided repair and a reduced clause leave the error open. A new independent answer clears it. Another prompt checks transfer eight days later.
- Only complete, reviewed status expressions count. *The receipt is already received* is awkward but asserts completion in this slot. *We are still waiting for the receipt* is pending. A qualified guess, a question about completion or an unknown suffix earns no target. The same price or no extra fee preserves the agreed rate. Free accommodation, a refund and a higher price conflict with it. The checks preserve the number of nights, the promised deadline and room availability on both branches.
- [Replay](../packages/offline-engine/src/istanbul-core21.ts) requires the installed, audited `rome:21` task for complaint, reference or delivery, including its practice stages. It checks the original fingerprint, identifiers, context, version, result and targets. Only a prior success that now fails on an explicit question boundary and reproduces its original outcome without the mark loses those targets. The raw attempt, original outcome, progress and rewards remain. The projection keeps the old targets in `previousIdentity` and sets `languageOutcome` to `ungradable`. Missing or conflicting data and existing provenance stay untouched. Earlier ungraded work gains no retroactive error or success.

This pass changes the offline runtime. Core 21 already supplies the clause order, punctuation, references and branch facts. The 268 item digests and all published bytes remain identical. Catalog v34, reference 19 and Voice 4 retain all 196 MP3s, aliases and six chunks. No recordings were generated. Formal listening still requires packaged audio.

## Distribution and compatibility

Catalog v33 changes one of 20 entries. Core 20 preserves the complete Core 19 card *Resolver un problema durante el viaje*, answers, images, lesson, additional lessons and unit. With `referenceRevision: 19`, the card retains the `.route-19` context. Historical Rome Core 6 keeps its original context. The engine exports and restores both histories. The browser tests interrupt upgrades from 19/2 and 20/3, retry, then reboot offline with 21/4.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v33.json](../apps/mobile/public/chapter-packs/catalog-v33.json) | 7730 | `e8d387628da79224ed5a93de4fcf4064407e0a53a4c509fffb0edea170f6b39e` |
| [20/rome.json](../apps/mobile/public/chapter-packs/20/rome.json) | 1109567 | `be1dcf12986f58133c7992dfd39f0e8e9474ba05ce47d452a063662eea6de0d4` |
| [voice/rome/3.json](../apps/mobile/public/chapter-packs/voice/rome/3.json) | 142615 | `cf77cbf9099f55133a88ffff4ab3417a35edfd1a21c15ed6f911c9c1d8ac72b9` |
| 1 · Voice 2 / Voz 2 | 231696 | `e05ea731b11339cfcfb3746bb5ebe315e0a1bf71481caf930a576ee5423ced77` |
| 2 | 1036368 | `be1dded6af280652ac83e74c65e10800ad884cf1951a93fb2005cce618d48403` |
| 3 | 1038960 | `ec1872878271fcf16692451d8924655e4b074bb1b344bb1204f89121f4d8995d` |
| 4 | 1041120 | `77fc504b9b5b5963472b3a86867ed19b234c3a944964b9982f84d671a22c5ae2` |
| 5 | 242352 | `9e5520444e9cc6af2d87dc9304f6e0cd80b219b89d50f1175ab68b6d701f5717` |
| 6 | 282528 | `c937cf06850df1505253567fcd50fc67459ee95c533f025f92a0886a79b7e1ae` |

### Corrected publication · Catalog v34

Only `rome` advances. Core 21 retains the Core 19 card, Core 20 mission IDs, saved agreements and rewards. Voice 3 lacks the new lessons and lists only Cores 19 and 20. Voice 4 adds Core 21, ten new recordings and one chunk. It preserves the 186 previous files, hashes, identities, aliases and five chunks. Both upgrade paths keep the installed pair until the new pair verifies.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v34.json](../apps/mobile/public/chapter-packs/catalog-v34.json) | 7730 | `731f9af1405261d9af694a2951f367e2dbe127dfcd947760a02ca148941a84ae` |
| [21/rome.json](../apps/mobile/public/chapter-packs/21/rome.json) | 1211508 | `4bab64a5a51c80083baa90dd841e8920ccf4ca185b9d6a481df49b7109ae881e` |
| [voice/rome/4.json](../apps/mobile/public/chapter-packs/voice/rome/4.json) | 150698 | `0101b5ee0c734c1029029faf103d8d1deedfc4acbd0b360ba2738ced32a454b4` |

[Voice 4](PHASE_5D_ISTANBUL_VOICE_QUALITY.json) covers all 319 [requests](PHASE_5D_VOICE_COVERAGE.tsv) including 24 formal listening prompts and 15 NPC replies. The 196 files total 3,873,024 bytes. The sixth chunk adds 282,528 bytes of `kokoro-production-v1` examples, including a complete follow-up from another trip. The quality report retains 173 measured identities and adds ten. The complete current catalog provides packaged playback for 6,673 of 6,673 requirements and 399 of 399 formal listening prompts. [Reproduce the release](CHAPTER_PACKS.md).

## Reproducible results

Curriculum verification checks 24 teaching steps, 151 assessment records and 29 challenges for Istanbul. The ledger checks 268 rows and 1,652 grading probes. The [mobile suite](../tests/e2e/istanbul.spec.ts) exercises both offline routes at 390 × 844, direct Study, both interrupted upgrades, playback, saved evidence, restart and backup. The Paris suite tests the incoming handoff.

```sh
git rev-parse HEAD
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
node scripts/toronto-validation.mjs --verify
node scripts/london-validation.mjs --verify
node scripts/paris-validation.mjs --verify
node scripts/istanbul-validation.mjs --verify
python3 -B -m unittest discover -s tests/voice
npm run check
npm test
npm run build:web
npm run build:android
# Serve the exported web app in another terminal / Sirve la aplicación web en otra terminal
PORT=3000 npm run preview
# Test against that server / Ejecuta las pruebas contra ese servidor
npm run test:e2e -- --workers=2
```

The [commit-specific build record](https://github.com/togekk39/LingoQuest/pull/46) completes this report with the full head SHA, CI and browser results, native English voice tests, APK link, size, SHA-256 and signature check. These are generated after the commit exists. Match the checkout and APK metadata to that head. [Android Actions](../.github/workflows/android-apk.yml) runs `:offline-tts:testReleaseUnitTest` and `apksigner verify --verbose --print-certs` on the development build.

Independent language review, human listening at normal and reduced speed, learner retention and transfer, accessibility, and installation, recording and offline playback on physical Android devices remain open. Constrained writing provides evidence only for the tested components.
