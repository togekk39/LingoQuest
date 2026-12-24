# Nairobi · Phase 5D-5C · Chapter 18 of 20

[Español (Latinoamérica)](PHASE_5D_NAIROBI_VALIDATION.es-419.md) · [Roadmap](PHASE_5D_ROADMAP.md) · [Pack rules](CHAPTER_PACKS.md)

Base `7ef8a55a473de47a4c424562cd786fabb8c74590` includes [Wellington #51](https://github.com/togekk39/LingoQuest/pull/51). Merges and independent acceptance are separate. Only Nairobi is authorized. No B2 exit is awarded.

## Review route

Save the Nairobi invitation in Wellington, open Kenya and download the chapter. For direct Study use **Aprender → Cursos A1–A2 → Practicar las misiones de Nairobi**. Each mission presents its own context and teaching. Study keeps separate decisions. Both paths share evidence, guided repair, independent confirmation and later transfer. The 15 timed challenge items are optional.

| [B2 lesson](curriculum/curriculum-master-plan.md#lq-nairobi-agreements--negotiate-responsibilities-and-summarize-commitments-kenya-b2) | What to check                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `deadline`                                                                                                                             | Missions 1–2 replay the four original turns in sequence. Compare the roster and email. Opening at 08:20 meets the 08:30 deadline. David initially takes over at 10:00.                                                                                                 |
| `passive`                                                                                                                              | Mission 3 distinguishes an announcement from a named assignment. David promised to email Amina the sign-in sheet by Friday afternoon. Delivery remains unverified.                                                                                                     |
| `participation`                                                                                                                        | Mission 4 introduces a fictional June 11 update. David now arrives at 10:30. Ask both volunteers. An unresolved gap can be reported while seeking clarification.                                                                                                       |
| `mediate`                                                                                                                              | Missions 5–6 require consent before closing the gap. Take Amina’s notes so she can stay, or take Sam’s photos so he can cover 10:00–10:30. Check the named shifts, fallback call, two paragraphs, spoken model and cleanup transfer. Stop at the Cape Town invitation. |

Open writing and speech use self-assessment. Review the message for continuous coverage, named duties, explicit consent, the condition, the deadline and a fallback. Only constrained tasks receive automatic grading. Human listening and physical Android testing remain pending.

## Reproduction

[Catalog 54](../apps/mobile/public/chapter-packs/catalog-v54.json) updates Kenya alone. Core 7 retains the Core 6 card and prior credit. Voice 3 keeps the Voice 2 chunk, including the original Wanjiku, David and Amina clips. [Coverage](PHASE_5D_VOICE_COVERAGE.json) · [Signal checks](PHASE_5D_NAIROBI_VOICE_QUALITY.json)

- Run `npm ci` and `npx tsx --test packages/offline-engine/test/nairobi*.test.ts` for the [fixed sample](../packages/offline-engine/test/nairobi-probes.ts) and installed audio.
- Run `npm run build:web`, start `PORT=3000 npm run preview` and run `npx playwright test tests/e2e/nairobi.spec.ts --workers=2`. The [journeys](../tests/e2e/nairobi.spec.ts) cover A at 390 × 844 with draft recovery, B at 360 × 740 with an interrupted update and rejected gap, and offline Study with a transcript and an eight-day clock advance.
- For publication from v53 only, build `CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=kenya --core-only`. Export `npm run --silent voices:audit -- --requirements --staged-nairobi=apps/mobile/public/chapter-packs/7/kenya.json > inventory.json`. Use the [pinned tools](THIRD_PARTY_VOICE_RESOURCES.md) with `python -B scripts/render-nairobi-voice.py inventory.json models candidates`, then `npx tsx scripts/publish-nairobi-voice.ts inventory.json candidates` and `npm run voices:audit`. Use the existing assets for review.

Local checks and targeted retests covered 24/24 probes and 3/3 journeys. `npm run curriculum:verify` and `npm run voices:verify` passed. The inventory covers 349/349 requests without system speech, including 19/19 listening tasks and 8/8 replies. The package totals 4,505,786 bytes. See [branch CI and APK](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5c-nairobi) for the final revision.

## Corrective rounds

1. Corrected the sender for the active response in P3. The preservation check pins both original files, the Core 1 English conversation and the complete Core 6 card with its prior Spanish edits. Both targeted retests passed without regenerating audio.
2. NA-01. Core 7 displays both proposals in `nairobi-choose`. The engine now records `answer_shown`. The existing Story A and B journeys check that each choice saves its plan, triggers the corresponding spoken reply and adds one assisted writing success without increasing independent successes.
