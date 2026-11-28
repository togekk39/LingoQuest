# Phase 5D-3A Lisbon validation

[Español (Latinoamérica)](PHASE_5D_LISBON_VALIDATION.es-419.md) · [Item ledger](PHASE_5D_LISBON_VALIDATION.items.tsv)

Lisbon is the first European stop. Sam, Luz and the player arrive from Salvador with Bia’s postcard. Inês invites the group to a cultural exchange in Belém. The story uses English as a shared language and introduces Portuguese in the arrival narrative. Lisbon’s yellow trams, azulejos and the Tagus provide local context. The venues, schedules and weather in the exercises are fictional. [Lisbon tram](https://www.visitlisboa.com/en/places/no-15-tram) · [Alfama](https://www.visitlisboa.com/en/places/alfama)

## Objectives and teaching

| Core objective | Formal instruction and checks | Study correspondence |
| --- | --- | --- |
| `lq-valparaiso-plans.plans` | Recall do/does and present-progressive be. Teach affirmative, negative, yes/no and information questions with be going to, subject agreement, the base verb and prediction from present evidence. Listen for the plan, ask about it, read schedules, invite somebody, compare the venue’s hours with every person’s availability and confirm the original meeting. | `u06_l01` intentions, `u06_l02` questions. The RPG extends these with negatives, predictions, invitations and agreement. |
| `lq-valparaiso-plans.offer` | Teach will and won’t, the base verb, positive contractions, inability with can’t, decisions and commitments. Listen for two offers and the meaning of won’t, distinguish a cancellation from a venue change and make a commitment. | `u06_l03` immediate offers and `u06_l04` negative will. |
| `lq-valparaiso-plans.reschedule` | Teach Let’s, How about with a noun or -ing, because, instead and instead of. Compare context-sensitive uses of going to and will. Listen for the old and new arrangements and a final confirmation. Negotiate two venues, accept an option and notify the group in English. | `u06` supplies future forms. The RPG adds negotiation, reasons, changes and notification. |

Focal language includes tomorrow, next week, venue, forecast, plan, cancel, text, carry, rain, indoors, backup, be free, instead of, later and meeting point. Reused language includes meet, afternoon, now, help, change, available, time intervals and existing numbers. The pack shares textbook IDs for forms such as going to and will and preserves the published card IDs for forecast, inside, library, tram and text the group. The ledger lists each exact form and evidence dimension. [Instruction source](../content/source/lisbon-lessons.ts)

The entry refresher practices Mexico City questions and Salvador’s be forms. Formal prerequisites use audited teaching and item-level evidence. The Cartagena request, Lisbon plan question and Salvador handover have oral rehearsal and model comparison. Optional recordings and recognition remain guided. Verifying independent speech requires an observed interaction with a listener. The app provides the existing repair phrases, English sound playback, slower playback, transcripts and recording comparison.

## Five missions

| Mission | Player task and world state |
| --- | --- |
| Al otro lado del Atlántico | Meet Inês, understand the cross-Atlantic invitation and ask about tomorrow’s draft plan. |
| ¿Cuándo nos vemos? | Ask Inês, Luz and Sam about their schedules. Compare the hours with the venue, send an invitation, propose the river meeting, accept the proposal and confirm the activity, place, date and time. |
| Un cambio de planes | The story applies a forecast event to the confirmed outdoor meeting. The cultural exchange stays on. Offer to send the simulated notification. The notice stays pending. |
| Busquemos otro plan | Compare indoor sites. A viable path keeps 4:00 p.m. at the cultural center with Luz as venue contact. Another path uses the reading room at 5:00 p.m. with Sam as venue contact. Accept, confirm and send the notice with the reason. The plan and notification stay in the notebook. |
| Un encuentro diferente | Reschedule Rita and Joel’s Saturday book club when its garden is closed. Compare the art studio and community hall and confirm a 45-minute slot. Offer help and send the notice to Eva and Leo. Write a two-to-four sentence account and record a self-check. Collect the Lisbon stamp and Miami postcard. |

## State, evidence and review

The typed parser recognizes taught forms, contractions and supported word orders. Inquiry, invitation, proposal, acceptance, confirmation, commitment and delivery have separate actions. The engine checks the full interval against every required participant and the venue. A valid proposal gets participant responses. User acceptance selects one proposal. The confirmation matches its details, and the notice matches the confirmed plan and event. Conflicting time, date or venue information prompts clarification. Natural alternatives can travel through the story with evidence for the language actually used.

The state keeps the immutable original and current proposals, responses, event, before/after change, help and notice recipients. Checkpoints preserve the selected NPC and unsubmitted draft. Story carries the Belém state across missions and maintains the earlier snapshots. Direct Study initializes its own reproducible snapshot and shares the learning registry. Backup/export includes both. A text review prompt has its own passage and can be recovered from the archive after removing chapter media.

The review bank separates be omission/agreement, base forms, question order, negatives, will polarity, future intent, suggestions, reasons and plan constraints. A guided correction and a fresh independent task use distinct prompts. Listening polarity has its own audio and evidence. The delayed review uses the common learning clock and a distinct prompt. Same-day club transfer is recorded separately. Nine challenge items span Grammar Rush, Cloze Battle and Reading Quest, with exact audited dependencies and normal independent practice to qualify. [Review and challenge source](../content/source/lisbon-practice.ts) · [Scenario cases](../content/source/lisbon-scenario-review.ts)

## Release and verification

Catalog v15 adds immutable revision 20 for `chile`. Catalog v14 and its Lisbon card remain available. Old Valparaíso backups keep their original card evidence and Salvador’s existing postcard ID continues to resolve to Lisbon. The chapter packs 21 US English clips rendered with Kokoro plus locally rendered and reused English clips. Dynamic replies use authored audio where a clip exists. [Pack versioning](CHAPTER_PACKS.md) · [Audio sources](../content/media/lisbon/index.json)

Revision 20 is **4,565,943 bytes** with SHA-256 `950a66631ba7eab0fdd450965f8c3201d4e3d416ac159869f036a1509410b613`. The audit ledger records teaching, assessment, challenge and scenario digests. Automated checks cover the installed pack, both Belém paths, the club transfer, historical card upgrades, offline mobile-width web play, progress and the save/restore paths. [Catalog v15](../apps/mobile/public/chapter-packs/catalog-v15.json) · [Engine tests](../packages/offline-engine/test/lisbon-curriculum.test.ts) · [Playwright scenario](../tests/e2e/lisbon.spec.ts)

Manual acceptance still covers physical Android keyboard and audio playback, the clarity of contractions and local names, small-screen reading load, spontaneous oral interaction, and delayed learner outcomes. The current acceptance scope is Lisbon.
