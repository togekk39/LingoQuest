# Chapter packs

[Español (Latinoamérica)](CHAPTER_PACKS.es-419.md)

On first launch, the app downloads **La primera postal** and shows its progress. After the first chapter, **Continuar a Ciudad de México** downloads and verifies chapter 2. Both packs stay available offline. From **Inicio** you can return to the first adventure and open **Repaso rápido**. **Aprender** keeps the first chapter's lessons. If the chapter 2 transfer fails, **Reintentar** tries again with the first pack still available.

Select a destination in **Mapa** and choose **Abrir capítulo** to use its saved pack or download it automatically. Packs contain lessons, illustrations, and English audio. The first eight packs also supply their corresponding A1–A2 units. Packs use IndexedDB on Web and SQLite on Android. The Web app shell also provides the starter adventure and original course. Learner progress and backups use their existing local storage and IDs.

In Mexico revision 10, choose **Explorar aventura de este capítulo** to open the five story missions. The same installed pack contains the guide, the U02 Study lessons and the activities for later practice.

Home revision 11 includes short foundation activities in Story and **Aprender**. Both platforms load the same reviewed instruction, exercises and recordings from the installed pack.

Cartagena revision 12 adds five RPG missions, shared learning activities, optional challenges and the chapter's market and restaurant media. An installed pack supplies the English audio and scenes for both platforms. Eligible archived text review can continue after chapter media is removed. [Cartagena validation](PHASE_5D_CARTAGENA_VALIDATION.md)

## Author and publish a content update

1. Edit the destination in `content/source/chapter-lessons-west.ts` or `content/source/chapter-lessons-east.ts`. A destination can define one lesson or an array of lessons. The app uses the array order for navigation and plays the audio packaged for each English dialogue turn, word, and model answer. Destination cover sources live in `content/media/chapters/`. The first chapter uses the original artwork files as pack sources.
2. Install FFmpeg with Flite and libmp3lame enabled when rebuilding older generated audio. Build the changed pack with a higher integer revision and a new catalog version. For a chapter with a separate voice manifest, advance the voice revision when changing the manifest or its media. For example, a subsequent Cartagena update can use core revision 23 and voice revision 2 after reserving the next catalog version.

   ```sh
   CHAPTER_PACK_REVISION=23 VOICE_PACK_REVISION=2 npm run packs:chapters -- --chapter=colombia
   npm run packs:chapters -- --verify
   ```

3. Publish the new revision file and its matching versioned catalog together from `apps/mobile/public/chapter-packs/`. Keep revision paths such as `7/toronto.json` immutable. Serve the catalogs with cache revalidation. Web reads that directory from its own origin. Android uses GitHub Raw and reads `main` for release builds started on `main`. CI development APKs read the exact repository and commit checked out by the workflow, including builds from a fork or a manually selected branch. Keep `catalog.json` and its revisions available for Android 2.1.0, and keep `catalog-v2.json` and its revisions available for Phase 5B and 5C builds. The v2 catalog serves Mexico revision 7 to those builds. Keep `catalog-v3.json` available for builds using Mexico revision 8. Keep `catalog-v4.json` available for builds using Home revision 7 and Mexico revision 9. Keep v5 for both revision 10 packs. The v6 catalog serves Home 11 and Mexico 10 to builds that support the added Home teaching and assessment records. Keep v6 and its revision 7 Cartagena file for compatible builds. The v7 catalog serves Colombia 12 with Home 11 and Mexico 10. Catalog v8 serves Cartagena 13 to builds that support conversation state. Keep catalog v7 and revision 12 available to earlier builds. Catalog v9 continues to serve Peru revision 14. Catalog v10 supplies Peru revision 15 with finer inquiry and remediation records. Catalog v11 retains Brazil 16. Catalog v12 retains Brazil 17. Catalog v13 provides Brazil 18 with direct Study instruction for the optional note. When the app starts, it compares its catalog with every installed pack and downloads newer revisions in the background. Verified updates are picked up on a subsequent launch. Installed content and progress stay available if the app is offline or a transfer fails.

The catalog keeps a revision, byte size, and file SHA-256 for every destination. Each file also has its own schema version and content checksum. Keep `schemaVersion` at `1` for compatible changes, including new lessons, replacement art, and additional audio. App changes are needed when using a new package schema or adding destinations to the map.

Catalog v9 serves Peru 14 to clients that understand event timelines. Catalog v8 continues to serve the previous Peru guide and Cartagena 13. [Cusco validation](PHASE_5D_CUSCO_VALIDATION.md)

Catalog v14 serves revision 19 for Salvador and four replacement cards under the existing IDs. Keep catalog v13 and its revisions. The reader labels older downloaded cards and keeps them playable offline until the learner downloads their replacement. Evidence retains its original version. [Global route validation](PHASE_5D_GLOBAL_ROUTE_REBALANCE.md)

Catalog v15 serves revision 20 for the five adventures from Home to Salvador. NPC voice assets use separate audio keys. Update the installed chapter to get its voice clips. Catalogs v14 and earlier keep their existing bytes. See the build instructions and checksum register. [NPC voice validation](PHASE_5D_NPC_VOICE.md)

Catalog v16 serves Lisbon 21 with corrected learning identities and plan parsing. It also serves the five earlier adventures with their offline NPC voices. Keep the published v15 catalog and all existing pack revisions immutable. The earlier Lisbon preview catalog remains at its pinned build commit. [Lisbon validation](PHASE_5D_LISBON_VALIDATION.md)

## Voice packs

Catalog v17 introduces a separate voice pack reference. Publish the core chapter, voice manifest and referenced MP3s with their catalog. The catalog pins the manifest by ID, revision, byte size and SHA-256 and reports the total media size. The manifest declares the exact core revisions it serves and maps their published audio keys to voice asset IDs. For a voice-only migration, the core's `voicePack.materialRevision` records the existing formal material revision and the core revision identifies the download. Audio stored in older chapter packs remains accessible through the legacy keys.

The voice manifest is at `voice/<id>/<revision>.json`, and an MP3 is at `voice/assets/<sha256>.mp3`, both relative to `apps/mobile/public/chapter-packs/`. Distinct character, accent and assessment requirements keep their own identities even when the underlying recording is identical. Verify the full download before activating its manifest. Updates retain the last verified compatible installation if a transfer or integrity check fails. Remove shared media only when no installed voice manifest references it. Treat a chapter as fully downloaded only once its required voice is installed.

Run the chapter pack verifier and the voice audit before creating the APK. Preserve old catalog and revision URLs and use the explicit development commit for each APK and its matching resources. Keep reviewed listening stimuli on their assigned recording. [Voice architecture](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.md) · [Voice validation](PHASE_5D_VOICE_VALIDATION.md)

To reproduce the v17 migration from v16, use `npm run packs:chapters -- --split-voice`. It preserves the original audio bytes and moves them out of the six core packages while retaining the reviewed content. [Voice validation](PHASE_5D_VOICE_VALIDATION.md)

### Production voice revision

Catalog v18 retains the v17 core bytes and ships voice revision 2 for all destinations. Clients fetch the MP3 sequence listed in each chunk at `voice/chunks/<sha256>.bin`. The manifest pins each chunk and each MP3 by digest and length. Older catalogs continue to use their published delivery format. The MP3 URLs also support inspection and representative samples.

Export the current inventory with `npm run --silent voices:audit -- --requirements`. Use the pinned renderer with `--production` to render the non-assessment requests, or download the shard artifacts from the **Render pinned chapter voices** workflow. To assemble v18, run `npm run voices:publish -- <inventory.json> <candidate-directories...>`. The assembler checks the exact requests, PCM-derived measurements and media checksums, preserves historical assessment bytes and writes immutable manifests and chunks. After updating the catalog pointer, refresh and verify the coverage reports. [Voice validation](PHASE_5D_VOICE_VALIDATION.md)

### Miami RPG delivery

Catalog v21 pairs Miami core revision 23 with voice revision 4. The other destination entries carry forward from v20. Miami's existing card and Study IDs remain addressable. The RPG uses its own activity and material revisions. Its listening recordings each have an activity-specific alias tied to the designated character and exact English text. The legacy voice index remains available to older clients. [Miami validation](PHASE_5D_MIAMI_VALIDATION.md)

To reproduce the original RPG package, use the repository revision pinned to catalog v21 and the [voice environment and models](THIRD_PARTY_VOICE_RESOURCES.md#reproduce-the-comparison). The staged audit reads the new core and v20 media so it can export the inventory before v21 exists. Render the full Miami inventory to include its new assessments. The publisher reuses valid previous recordings where available and writes the new manifest, chunks, quality data and catalog.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=miami --core-only
npm run --silent voices:audit -- --requirements \
  --staged-miami=apps/mobile/public/chapter-packs/23/miami.json > work/miami-voice.json
work/voice-env/bin/python -B scripts/render-voice.py --requirements work/miami-voice.json \
  --models-dir work/voice-models --output work/miami-voice-render
npx tsx scripts/publish-miami-voice.ts work/miami-voice.json work/miami-voice-render
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```

### Miami acceptance fixes

Catalog v22 pairs Miami core revision 24 with voice revision 5. Voice revision 5 keeps the asset IDs, aliases, MP3 bytes and download chunks from revision 4. Its compatibility list includes core revisions 23 and 24. The app can reuse verified voice media already present on the device. [Catalog v22](../apps/mobile/public/chapter-packs/catalog-v22.json) · [Miami voice revision 5](../apps/mobile/public/chapter-packs/voice/miami/5.json)

With the active catalog pointer set to v22, build the updated core and carry forward its verified recordings. The publisher checks the prior media and resolves the updated chapter's authored playback requirements before writing the new manifest and catalog.

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=miami --core-only
npx tsx scripts/publish-compatible-voice.ts miami 24 5
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Hong Kong RPG delivery

Catalog v23 selects Hong Kong core revision 20 and voice revision 4 under `new-york`. The original card keeps its revision 19 identity and U08 retains its published IDs and material. Voice revision 4 supports core revisions 19 and 20. The publisher checks the two cores, confirms the same card and U08 material, retains the previous asset records and aliases, and adds the verified recordings for the RPG. Older clients keep using catalog v22 and voice revision 3. [Catalog v23](../apps/mobile/public/chapter-packs/catalog-v23.json) · [Voice revision 4](../apps/mobile/public/chapter-packs/voice/new-york/4.json) · [Hong Kong validation](PHASE_5D_HONG_KONG_VALIDATION.md)

Use the Phase 5D-3C source, the checked-in catalog v22 artifacts and the pinned voice environment and models. The staged audit reads the new core with the catalog v22 media to generate the inventory before the new manifest exists. Render the full chapter inventory, including fixed and conditional NPC replies and the designated listening recordings. [Pinned voice setup](THIRD_PARTY_VOICE_RESOURCES.md#reproduce-the-comparison)

```sh
mkdir -p work
CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=new-york --core-only
npm run --silent voices:audit -- --requirements \
  --staged-hong-kong=apps/mobile/public/chapter-packs/20/new-york.json > work/hong-kong-voice.json
work/voice-env/bin/python -B scripts/render-voice.py --requirements work/hong-kong-voice.json \
  --models-dir work/voice-models --output work/hong-kong-voice-render
npx tsx scripts/publish-hong-kong-voice.ts work/hong-kong-voice.json work/hong-kong-voice-render
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Hong Kong acceptance corrections

Catalog v24 pairs Hong Kong core revision 21 with voice revision 5. Core 21 carries the revised answers, learning targets and review items with the original `new-york:19` card and U08 material. The publisher checks each required recording against the voice 4 manifest before publishing the compatibility extension for core revisions 19, 20 and 21. The asset IDs, digests, aliases and chunks carry forward from voice 4. Catalog v23 still points to core 20 and voice 4. [Catalog v24](../apps/mobile/public/chapter-packs/catalog-v24.json) · [Hong Kong acceptance corrections](PHASE_5D_HONG_KONG_VALIDATION.md#pr-42-acceptance-corrections)

With the active catalog pointer set to v24, build the updated core and publish the verified compatibility manifest. The new manifest revision gives the player a new playback receipt scope. When playback must be repeated, preserve the unfinished answer and its aids.

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 21 5
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Hong Kong final acceptance fix

Catalog v25 pairs Hong Kong core revision 22 with voice revision 6. Core 22 carries the taxi and MTR recommendation variants, the scoped evidence targets and the matching recommendation repair. The original card retains `new-york:19` and U08 retains its published material. Catalog v24 continues to identify core 21 and voice 5. [Catalog v25](../apps/mobile/public/chapter-packs/catalog-v25.json) · [Final acceptance fix](PHASE_5D_HONG_KONG_VALIDATION.md#pr-42-final-acceptance-fix)

With the active catalog pointer set to v25, build core 22 and publish the compatibility manifest. The publisher verifies each required recording against voice 5 before extending compatibility to cores 19, 20, 21 and 22. The asset IDs, digests, aliases and download chunks carry forward. The active manifest revision governs the listening receipt, and an unfinished listening answer and its aids can resume when playback needs to be repeated. [Voice 6](../apps/mobile/public/chapter-packs/voice/new-york/6.json) · [Voice upgrade test](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

```sh
CHAPTER_PACK_REVISION=22 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 22 6
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Hong Kong recommendations · Catalog v26

The new Hong Kong core shares the same recommendation forms across the adventure and adaptive review. The other 19 chapters keep their entries. The full Hong Kong download is 6,388,120 bytes, including the unchanged 5,183,136 media bytes. Core 19 remains the reference for the original card. Catalog v25 and earlier releases remain immutable. [Validation](PHASE_5D_HONG_KONG_VALIDATION.md)

| File / Archivo                                                       |  Bytes | SHA-256                                                            |
| -------------------------------------------------------------------- | -----: | ------------------------------------------------------------------ |
| [Catalog v26](../apps/mobile/public/chapter-packs/catalog-v26.json)  |   7717 | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [Core 23](../apps/mobile/public/chapter-packs/23/new-york.json)      | 906216 | `e842fe855a5378edd162df8fee246ea3bce4f51c3adb797bb61c97847a2a944c` |
| [Voice 7](../apps/mobile/public/chapter-packs/voice/new-york/7.json) | 298768 | `9dfcd9d3185b7bc9fcc02c5781ac63c3f7318bd06128173eb2a31975332ea5d3` |

To reproduce the publication from v25 in a clean staging directory, use the v26 catalog pointer and the following commands. The publisher verifies the existing recordings and extends compatibility to cores 19 through 23.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 23 7
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Toronto RPG · Catalog v27

Only Toronto changes from v26. Core 7 preserves the reference card and its revision 6 scope. It contains five missions, six supporting lessons, optional challenges and both A2 forms. Voice 3 supports cores 6 and 7. The first of five chunks is the original Voice 2 chunk. The full download uses 4,810,485 bytes including 3,577,536 bytes of media. Interrupted activation leaves the verified pair available offline. [Toronto](PHASE_5D_TORONTO_VALIDATION.md)

| File / Archivo                                                                   | Bytes   | SHA-256                                                            |
| -------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| [catalog-v27.json](../apps/mobile/public/chapter-packs/catalog-v27.json)         | 7720    | `3230a0a85e2ff1b675686330ccc9d62cc1560ac3d6bfdd7538e620a82aa8c6b6` |
| [7/toronto.json](../apps/mobile/public/chapter-packs/7/toronto.json)             | 1063630 | `a5b43b1cf45eada75d8160b87fbd695a9c7c432f73e51f3f4026e49d2fc2327f` |
| [voice/toronto/3.json](../apps/mobile/public/chapter-packs/voice/toronto/3.json) | 169319  | `35ab750094a9c535e83cc348bb466c9afaf6282baa86d315b854be11566c9561` |
| [catalog-v26.json](../apps/mobile/public/chapter-packs/catalog-v26.json)         | 7717    | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [6/toronto.json](../apps/mobile/public/chapter-packs/6/toronto.json)             | 430770  | `4579f6077da943e8a7384685b3a3b81d930150e646f61f21bdbe180efef4af9a` |
| [voice/toronto/2.json](../apps/mobile/public/chapter-packs/voice/toronto/2.json) | 13615   | `0661c7c0cb5de7f8d0217f96f978302397520a9a331ec6642296cd4a3b888d91` |

### Toronto · Catalog v28

Core 8 preserves reference revision 6 and expands the bank to six assessments. Voice 4 supports cores 6, 7 and 8. It retains all five earlier chunks and adds one 346,608-byte chunk for four recordings. The full download is 5,212,187 bytes. All 19 other chapters retain their entries. [Validation](PHASE_5D_TORONTO_VALIDATION.md)

| File / Archivo                                                                                                                                                                                             |   Bytes | SHA-256                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------: | ------------------------------------------------------------------ |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json)                                                                                                                                   |    7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [8/toronto.json](../apps/mobile/public/chapter-packs/8/toronto.json)                                                                                                                                       | 1113856 | `9534e70578de23293880d3ef972fdcc9da3249692b9cd0fde8d568d303b07533` |
| [voice/toronto/4.json](../apps/mobile/public/chapter-packs/voice/toronto/4.json)                                                                                                                           |  174187 | `70022ad0ede541dd5592a0dd6d1edfac65f9a1e45b67c38088b6e55fa4ed1865` |
| [voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin](../apps/mobile/public/chapter-packs/voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin) |  346608 | `824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf` |

To reproduce the release, use a clean staging copy with the v27 pointer for the first two commands. Compare the inventory to Voice 3 and render only new requests with the pinned Kokoro pipeline. Include the assessment candidates. Select v28 after publication for verification. Never overwrite a published file.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=toronto --core-only
npm run --silent voices:audit -- --requirements --staged-toronto=apps/mobile/public/chapter-packs/8/toronto.json > work/toronto-inventory.json
npx tsx scripts/publish-toronto-voice.ts work/toronto-inventory.json work/toronto-candidates/*
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
node scripts/toronto-validation.mjs --verify
```

### London RPG · Catalog v29

London alone advances from 6/2 to 7/3. Core 7 keeps `referenceRevision: 6` for **Un transbordo imprevisto**. Voice 3 supports both cores and preserves the full 227,808-byte historical chunk, all eleven identities, aliases and media. The four new chunks bring the total to 3,475,584 audio bytes. The full installation is 4,391,900 bytes including both JSON files. An interrupted update leaves the verified installation active. [Validation](PHASE_5D_LONDON_VALIDATION.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

Reproduce in a clean staging tree based on v28. Render the new requests with the pinned Kokoro model and production profiles, including the twelve assessment contexts. Keep the historical files immutable.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=london --core-only
npm run --silent voices:audit -- --requirements --staged-london=apps/mobile/public/chapter-packs/7/london.json > work/london-inventory.json
npx tsx scripts/publish-london-voice.ts work/london-inventory.json work/london-candidates/*
npm run voices:audit
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/london-validation.mjs --verify
```

### London assessment correction · Catalog v30

Only London changes. Core 8 carries the scoped answer combinations, separate error targets and an extra three-step platform review. The original card still refers to revision 6. Voice 4 retains every Voice 3 asset, alias and chunk. It supports Core 6, 7 and 8. A fresh install needs 4,419,874 bytes including 3,475,584 audio bytes. Both 6/2 and 7/3 remain usable after interruption. Switch to 8/4 after verifying the complete pair.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v30.json](../apps/mobile/public/chapter-packs/catalog-v30.json) | 7723 | `f4a733d367d6532289eb6086a8064eceb6f3a38851a1693c7bc4b4906cce3e25` |
| [8/london.json](../apps/mobile/public/chapter-packs/8/london.json) | 829014 | `5469bb16cbf47b838a77435a4cb6fc2062c0d276504e8511a8bfa8f0930026d9` |
| [voice/london/4.json](../apps/mobile/public/chapter-packs/voice/london/4.json) | 115276 | `c72cbbdd539a9a253fdd05aa24399e79597225bec95fdcb79d9133775c26bb12` |

Reproduce in a clean staging tree with v29 as the last published catalog. Use the reviewed v30 sources, keep prior files immutable and reuse the existing voice files. [Assessment and upgrade evidence](PHASE_5D_LONDON_VALIDATION.md)

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=london --core-only
npx tsx scripts/publish-compatible-voice.ts london 8 4
npm run voices:audit
node scripts/london-validation.mjs --verify
npm run packs:chapters -- --verify
```

### Paris RPG · Catalog v31

Only Paris changes. Core 7 preserves the card from `6/paris.json`, its images and its learning identity through `referenceRevision: 6`. Voice 3 supports both cores and retains all 11 assets, aliases and the 183456-byte chunk. A fresh install takes 4525178 bytes including 3533472 audio bytes. An interrupted download leaves 6/2 in place until the entire 7/3 pair verifies. [Checks and chunks](PHASE_5D_PARIS_VALIDATION.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v31.json](../apps/mobile/public/chapter-packs/catalog-v31.json) | 7726 | `033bde70aedc7365268ea343bff6c144b49166ebc98d14575e8895936bbb576d` |
| [7/paris.json](../apps/mobile/public/chapter-packs/7/paris.json) | 856456 | `9ef3b4720e9f410871440a38daf8bbcba6ca876ff063b0d70e348b097010eb67` |
| [voice/paris/3.json](../apps/mobile/public/chapter-packs/voice/paris/3.json) | 135250 | `e7abf935c4b6267639ddf1bad199e9496ea4c998cde314223685ac06709212df` |

To reproduce the pack, use the reviewed Paris sources in a clean staging tree with v30 as the last catalog. Between inventory and publication, render requests without `previousAssetSha256` through production Kokoro. Put verified candidate directories under `work/paris-candidates/`. On an existing immutable release run only the verification commands.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=paris --core-only
npm run --silent voices:audit -- --requirements --staged-paris=apps/mobile/public/chapter-packs/7/paris.json > work/paris-inventory.json
npx tsx scripts/publish-paris-voice.ts work/paris-inventory.json work/paris-candidates/*
npm run voices:audit
node scripts/paris-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/paris-validation.mjs --verify
```

### Paris RPG · Catalog v32

Only Paris changes. Core 8 keeps the Core 6 card, images and identity (`referenceRevision: 6`). It adds reviewed reason pairs and communication alternatives. Voice 4 supports cores 6, 7 and 8. It reuses all 179 identities, aliases, 178 MP3s and five chunks from Voice 3. A full download takes 4531511 bytes, including 3533472 audio bytes. An interruption leaves 6/2 or 7/3 available until 8/4 verifies. See the [validation and chunks](PHASE_5D_PARIS_VALIDATION.md).

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v32.json](../apps/mobile/public/chapter-packs/catalog-v32.json) | 7726 | `5023fc22631e622ff63e08b1c1b9eeef4d1f423364098fcb172ccdba8a360ec3` |
| [8/paris.json](../apps/mobile/public/chapter-packs/8/paris.json) | 862780 | `e0e729d239b60d48f0906c969100194c4a4baa14e08ae24736ebf367ad406992` |
| [voice/paris/4.json](../apps/mobile/public/chapter-packs/voice/paris/4.json) | 135259 | `4bb1de7d4a31c295b79696236158952542012ed1c93143e78f713e6ab358da50` |

Reproduce in a staging copy with the Core 8 sources and v31 as the last catalog. Keep v31, 7/3 and every earlier release intact. The compatibility publisher checks each request without rendering audio. The v31 instructions above apply at commit `c2d3aac9`.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=paris --core-only
npx tsx scripts/publish-compatible-voice.ts paris 8 4
npm run voices:audit
node scripts/paris-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/paris-validation.mjs --verify
```

### Istanbul RPG · Catalog v33

Only `rome` changes. Core 20 keeps the Istanbul card from Core 19, its answers, images and identity through `referenceRevision: 19`. Core 6 remains Rome. Voice 3 serves both 19 and 20 and preserves the ten files, aliases and first chunk from Voice 2. [Validation and chunks](PHASE_5D_ISTANBUL_VALIDATION.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v33.json](../apps/mobile/public/chapter-packs/catalog-v33.json) | 7730 | `e8d387628da79224ed5a93de4fcf4064407e0a53a4c509fffb0edea170f6b39e` |
| [20/rome.json](../apps/mobile/public/chapter-packs/20/rome.json) | 1109567 | `be1dcf12986f58133c7992dfd39f0e8e9474ba05ce47d452a063662eea6de0d4` |
| [voice/rome/3.json](../apps/mobile/public/chapter-packs/voice/rome/3.json) | 142615 | `cf77cbf9099f55133a88ffff4ab3417a35edfd1a21c15ed6f911c9c1d8ac72b9` |

### Istanbul assessment correction · Catalog v34

Phase 5D-4C.2 updates the offline grader and evidence replay for the existing reviewed frames. The [validation ledger](PHASE_5D_ISTANBUL_VALIDATION.md) adds clause roles and contrast checks. All item digests, Core 21 data, Voice 4 assets and compatibility metadata remain identical to `42fd3f6`. Use catalog v34 for this correction.

Only `rome` advances. Core 21 retains the Core 19 card, Core 20 mission IDs, saved agreements and rewards. Voice 3 lacks the new lessons and lists only Cores 19 and 20. Voice 4 adds Core 21, ten new recordings and one chunk. It preserves the 186 previous files, hashes, identities, aliases and five chunks. Both upgrade paths keep the installed pair until the new pair verifies. [Istanbul validation](PHASE_5D_ISTANBUL_VALIDATION.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v34.json](../apps/mobile/public/chapter-packs/catalog-v34.json) | 7730 | `731f9af1405261d9af694a2951f367e2dbe127dfcd947760a02ca148941a84ae` |
| [21/rome.json](../apps/mobile/public/chapter-packs/21/rome.json) | 1211508 | `4bab64a5a51c80083baa90dd841e8920ccf4ca185b9d6a481df49b7109ae881e` |
| [voice/rome/4.json](../apps/mobile/public/chapter-packs/voice/rome/4.json) | 150698 | `0101b5ee0c734c1029029faf103d8d1deedfc4acbd0b360ba2738ced32a454b4` |

For v33 use the publisher at [5589259](https://github.com/togekk39/LingoQuest/commit/5589259627dac9ed55cd245f4f06f03f3c652e97). To reproduce v34, start with v33 as the last catalog in a clean staging copy. Use its original `PHASE_5D_ISTANBUL_VOICE_QUALITY.json` and the corrected sources and scripts. Keep the [pinned models](THIRD_PARTY_VOICE_RESOURCES.md) in `work/models`. Render only missing recordings. Publication carries forward matching quality records. Run only verification commands in the published tree.

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=rome --core-only
npm run --silent voices:audit -- --requirements --staged-istanbul=apps/mobile/public/chapter-packs/21/rome.json > work/istanbul-inventory.json
node -e 'console.log(JSON.stringify(require("./work/istanbul-inventory.json").filter(r => !r.previousAssetSha256)))' > work/istanbul-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/istanbul-requests.json --output work/istanbul-voices
npx tsx scripts/publish-istanbul-voice.ts work/istanbul-inventory.json work/istanbul-voices
npm run voices:audit
node scripts/istanbul-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/istanbul-validation.mjs --verify
```

### Cairo RPG · Catalog v35

Only `cairo` changes. Core 7 keeps the original card, additional lessons, images, progress and `referenceRevision: 6`. Voice 3 supports Core 6 and 7. Keep the verified 6/2 pair until the new pair passes verification. The interrupted manifest and corrupt core tests reopen the old card and play its recording before retrying. The old answer stays guided. See [Cairo](PHASE_5D_CAIRO_VALIDATION.md).

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v35.json](../apps/mobile/public/chapter-packs/catalog-v35.json) | 7734 | `11aa5919eebd7e0981af8c9f601259263c0b47d9425e35375bf0078b67f10b3c` |
| [7/cairo.json](../apps/mobile/public/chapter-packs/7/cairo.json) | 1006372 | `60c5bc764e81bed63fcb08d9a9d3a496f06ace06285062777181ea45d1e10f45` |
| [voice/cairo/3.json](../apps/mobile/public/chapter-packs/voice/cairo/3.json) | 140796 | `aea22fdd5eea67c4ff8a6a695cadfa9e819446fddd7f3505d8947d2145ea9c96` |

Use the v34 assets and the source at `c030960` to reproduce v35 in a separate checkout.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=cairo --core-only
npm run --silent voices:audit -- --requirements --staged-cairo=apps/mobile/public/chapter-packs/7/cairo.json > work/cairo-inventory.json
node -e 'console.log(JSON.stringify(require("./work/cairo-inventory.json").filter(r => !r.previousAssetSha256)))' > work/cairo-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/cairo-requests.json --output work/cairo-voices
npx tsx scripts/publish-cairo-voice.ts work/cairo-inventory.json work/cairo-voices
npm run voices:audit
node scripts/cairo-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/cairo-validation.mjs --verify
```

### Cairo · Catalog v36

Only `cairo` changes. Core 8 keeps the revision 6 reference and Core 7 mission IDs. Teaching, the sequence definition, assessment frames and associated digests change. The 132 serialized exercises grow from 141,901 to 175,868 bytes. Voice 3 lacks the additional teaching examples and support for Core 8. Voice 4 supports Cores 6, 7 and 8. Keep the verified 6/2 or 7/3 installation available until 8/4 verifies. See the [correction matrix](PHASE_5D_CAIRO_VALIDATION.corrections.tsv).

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v36.json](../apps/mobile/public/chapter-packs/catalog-v36.json) | 7734 | `23bcd7d55faf082b9a988b1f1fa8339199de47bc2923baa99e5a07624f41ddb4` |
| [8/cairo.json](../apps/mobile/public/chapter-packs/8/cairo.json) | 1068216 | `1663222e961930cdc015704cf8c3a29b231ca6b14dcd75d92203879c48710d7e` |
| [voice/cairo/4.json](../apps/mobile/public/chapter-packs/voice/cairo/4.json) | 146992 | `647085ef96d57663e333efd3df8e42988738660551a2f9b1b0fcb0169607afe1` |

Reproduce v36 in a separate staging checkout with the v35 packages and quality report and the 5D-4D.1 sources. Place the pinned models in `work/models`. Only 14 requests lack a previous digest and they share eight new recordings. Keep distributed revisions immutable.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=cairo --core-only
npm run --silent voices:audit -- --requirements --staged-cairo=apps/mobile/public/chapter-packs/8/cairo.json > work/cairo-inventory.json
node -e 'console.log(JSON.stringify(require("./work/cairo-inventory.json").filter(r => !r.previousAssetSha256)))' > work/cairo-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/cairo-requests.json --output work/cairo-voices
npx tsx scripts/publish-cairo-voice.ts work/cairo-inventory.json work/cairo-voices
npm run voices:audit
node scripts/cairo-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/cairo-validation.mjs --verify
```

### Singapore · Catalog v37

Only `singapore` changes. Core 7 preserves reference 6. Voice 3 supports both cores and keeps the Voice 2 chunk. The device can continue using 6/2 until it has verified and installed 7/3. The upgrade needs 5,960,378 bytes with Voice 2 cached, excluding the catalog. See the [validation record](PHASE_5D_SINGAPORE_VALIDATION.md).

To reproduce publication, use a separate staging checkout with the v36 catalog, the 5D-4E sources and the pinned models under `work/models`. Keep published revisions immutable.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=singapore --core-only
npm run --silent voices:audit -- --requirements --staged-singapore=apps/mobile/public/chapter-packs/7/singapore.json > work/singapore-inventory.json
node -e 'console.log(JSON.stringify(require("./work/singapore-inventory.json").filter(r => !r.previousAssetSha256)))' > work/singapore-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/singapore-requests.json --output work/singapore-voices
npx tsx scripts/publish-singapore-voice.ts work/singapore-inventory.json work/singapore-voices
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npx tsx scripts/singapore-validation.ts --verify
```

### Singapore · Catalog v38

Core 8 updates the answer frames and guidance while keeping reference 6. Voice 4 extends compatibility to Cores 6, 7 and 8. It reuses the entire Voice 3 recording set. The other 19 entries match v37. Keep all prior versions available. The download is 1,294,999 bytes from 7/3 or 6,000,343 from 6/2, excluding the catalog and transport overhead. See [checksums and migration behavior](PHASE_5D_SINGAPORE_VALIDATION.md).

To reproduce this publication from the reviewed source, keep the historical files and use the compatible voice publisher. It checks every requirement before writing an immutable manifest.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=singapore --core-only
npx tsx scripts/publish-compatible-voice.ts singapore 8 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npx tsx scripts/singapore-validation.ts --verify
```

### Tokyo · Catalog v39

Reproduce this pack in a clean staging tree with v38 as the last catalog. Use the pinned Kokoro environment. Preserve reference revision 6. Skip entries with `previousAssetSha256` when rendering candidates. Keep each protected recording context intact. The publisher accepts multiple candidate directories. See [Tokyo review](PHASE_5D_TOKYO_VALIDATION.md) and [B1 forms](PHASE_5D_B1_EXIT_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=tokyo --core-only
npm run --silent voices:audit -- --requirements --staged-tokyo=apps/mobile/public/chapter-packs/7/tokyo.json > work/tokyo.json
node -e "console.log(JSON.stringify(require('./work/tokyo.json').filter(r=>!r.previousAssetSha256)))" > work/render-tokyo.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/render-tokyo.json --output work/tokyo-candidates
npx tsx scripts/publish-tokyo-voice.ts work/tokyo.json work/tokyo-candidates
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run tokyo:verify
```

### Tokyo · Catalog v40

In a staging tree with v39 as the last catalog and this revision of the code, generate only the core and compatible manifest. The publisher applies Prettier before computing size and hash. The compact compatibility array avoids the Voice 3 formatting warning. Leave historical revisions intact. See [Tokyo validation](PHASE_5D_TOKYO_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=tokyo --core-only
npx tsx scripts/publish-compatible-voice.ts tokyo 8 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run tokyo:verify
```

### Sydney · Catalog v41

Use the candidate code and pinned Kokoro environment in a staging tree with v40 as its last catalog. Keep Australia reference 19 and Voice 2 records. Render only requests without a compatible recording. For a split render, supply the candidate directories together to the publisher. See [Sydney validation](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=australia --core-only
npm run --silent voices:audit -- --requirements --staged-sydney=apps/mobile/public/chapter-packs/20/australia.json > work/sydney.json
node -e "console.log(JSON.stringify(require('./work/sydney.json').filter(r=>!r.previousAssetSha256)))" > work/render-sydney.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/render-sydney.json --output work/sydney-candidates
npx tsx scripts/publish-sydney-voice.ts work/sydney.json work/sydney-candidates
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v42

Use `e81794c2` to reproduce v41. For v42, stage the published assets through v41 with the Phase 5D-5A.1 code. The publisher checks all 649 requests before reusing the 11 audio chunks. Only the core, manifest and Australia catalog entry change. The reference card stays at revision 19. See [Sydney validation](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 21 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v43

Use `85cd9cef` to reproduce v42. For v43, stage the published assets through v42 with the Phase 5D-5A.2 code. Core 22 keeps the revision 19 card. Voice 5 validates 650 requests and reuses the 11 Voice 4 chunks. The spoken ferry update uses the existing recording of the agreement. Only the Australia catalog entry changes. See [Sydney validation](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=22 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 22 5
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v44

Use `cd308421` to reproduce v43. For v44, stage the published assets through v43 with the Phase 5D-5A.3 code. Core 23 keeps the revision 19 card. Voice 6 validates 651 requests and reuses all 11 Voice 5 chunks. The event speaking exercise uses the recorded postponement proposal when appropriate. Only the Australia catalog entry changes. See [Sydney validation](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 23 6
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v45

Use `6205d607` to reproduce v44. For v45 stage the assets through v44 with Phase 5D-5A.5 code. Only Australia changes. Core 24 adds supporting clauses to answer frames. Voice 7 extends compatibility with identical audio files and aliases. Reference 19 remains the original card. Keep all earlier files. See [validation](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 24 7
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v46

Commit `66224f62` reproduces v45. To build v46, use Phase 5D-5A.7 code with the published files through v45. Core 25 retains reference card 19. Voice 8 supports cores 19 through 25 using the same 11 audio chunks. Only the Australia entry changes. Keep all published versions. See [verification](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=25 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 25 8
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v47

Commit `6ce89970` reproduces v46. Use Phase 5D-5A.8 with the published files through v46 to build v47. Only the Australia entry changes. Core 26 retains reference card 19. Voice 9 reuses all 11 chunks across cores 19 through 26. Keep all earlier files. See [verification](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=26 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 26 9
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v48

Commit `606c7ef1` reproduces v47. Use Phase 5D-5A.9 with the published files through v47 to build v48. Only the Australia entry changes. Core 27 retains reference card 19. Voice 10 reuses all 11 chunks across cores 19 through 27. Keep all earlier files. See [verification](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=27 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 27 10
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v49

Commit `9793dcbd` reproduces v48. Use Phase 5D-5A.10 with the published files through v48 to build v49. Only the Australia entry changes. Core 28 retains reference card 19. Voice 11 reuses all 11 chunks across cores 19 through 28. Keep all earlier files. See [verification](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=28 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 28 11
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v50

Commit `f935df4b` reproduces v49. To generate v50, use Phase 5D-5A.11 code with published packs through v49 and the `PHASE_5D_SYDNEY_VOICE_QUALITY.json` report from that commit. Retain reference card 19 and all previous files. Set `MODELS` to the pinned production model directory and `CANDIDATES` to an empty directory. Voice 12 adds one grammar example and reuses all 11 Voice 11 chunks. Only the Australia entry changes. See [verification](PHASE_5D_SYDNEY_VALIDATION.md).

```sh
CHAPTER_PACK_REVISION=29 npm run packs:chapters -- --chapter=australia --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/sydney-core29.json --output "$CANDIDATES"
npx tsx scripts/publish-sydney-voice.ts --core29 content/voice/sydney-core29.json "$CANDIDATES"
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sydney · Catalog v51

Use Phase 5D-5A.12 code with the published packs through v50 from `c6cfd911`. Reference 19 stays fixed. Voice 13 adds Core 30 compatibility and reuses all Voice 12 chunks.

```sh
CHAPTER_PACK_REVISION=30 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 30 13
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Home · Catalog v58

Use the v58 sources and the packs through v57 to reproduce this version.

Home core 23 carries the plaza lesson in chapter revision 12 and story revision 6. Voice 5 reuses the files and chunks from Voice 4. Sam’s isolated “Hi” for listening uses the assessment context `home/foundation-greetings-listen@voice-1`. Reading the transcript records supported recognition. Personal names appear on screen after the recorded phrase. “Nice to meet you” appears in text, and Sam models the separate recorded phrase “It's nice to meet you.”

The app adapts the previously reviewed chapter 11 and story 5 in memory. The installed files retain their contents and checksums. The old full-sentence greeting cannot satisfy the new playback check. A compatible draft returns after the short greeting lesson.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=home --core-only
npx tsx scripts/publish-compatible-voice.ts home 23 5
npm run packs:chapters -- --verify
```

### Home · Catalog v59

Core 24 keeps the same plaza checkpoints. It adds separate reviews for writing “I am”, reading “Hi” and recalling each of “Hi” and “Hello”. The app also supplies those reviews in memory for installed cores 22 and 23. Each review requires the corresponding instruction. Using a different introduction leaves the “I am” writing record unchanged.

Voice 6 supports cores 22, 23 and 24. It retains all previous chunks and adds one Sam recording of “Nice to meet you.” Core 24 plays that example. Cores 22 and 23 keep the previous example and its recording. The audit checks the original full greeting against the historical listening files and the new one-word task against Sam’s isolated “Hi”. The [quality report](PHASE_6B_HOME_VOICE_QUALITY.json) records automated checks. Listening review is pending.

Use the packs through v58, the pinned models in `$MODELS` and an empty output directory in `$CANDIDATES`.

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-core24.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts content/voice/home-core24.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Home · Catalog v60

Voice 7 keeps cores 22–24 compatible. Sam reads “Three books.”, “two” and “six”. Luz reads “seat”. The bag-count question uses the same audio as Sam’s “two” example under a separate assessment key. Earlier packs keep their original listening clip. The renderer isolates “six” from “Number six.” and “seat” from “Take a seat.” using the word onsets in the pronunciation lexicon.

Start from catalog v59 with the pinned models and an empty candidate directory. Include the versioned assessment in this render.

```sh
python3 -B scripts/render-voice.py --models-dir "$MODELS" --requirements content/voice/home-voice7.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --pronunciation content/voice/home-voice7.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```

### Home · Catalog v61

Core 25 shows and plays “next to” once in **Dónde está la parada**. The example still teaches both `lex.home.next-to` and `home.adjacency`. Keep “Where is the bus stop?” and “Where’s the bus stop?” together so learners can compare the two forms.

Voice 8 supports cores 22–25. It replaces only Sam’s isolated “Where’s” and “It is near the library.” Start with the v61 sources, the packs through v60, the pinned models and an empty candidate directory.

```sh
CHAPTER_PACK_REVISION=25 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-voice8.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --place content/voice/home-voice8.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Home · Catalog v62

[Home 26](../apps/mobile/public/chapter-packs/26/home.json) uses lesson revision 13 and story revision 7. The plaza greeting and ticket handoff come from the merged PR #55 on base commit `01c13bcf41d9159a0333754e8b1f3ec2e9eae725`. [Voice 9](../apps/mobile/public/chapter-packs/voice/home/9.json) supports cores 22–26. It retains the earlier aliases and chunks and adds 16 verified character recordings.

| Previous checkpoint                          | Current behavior                                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `bus_teach`                                  | Resume at `bus_vehicle`. The ticket, landmarks and question lead to listening. The map then introduces adjacency and pronouns.              |
| `bag_teach`                                  | Resume at `bag_object`. Both search routes cover the speaker, colors and word order. Formal receipts allow brief refreshers to be skipped.  |
| Saved exercises, `bag_speak`, `bag_postcard` | Resolve the old step by ID or the released revision's index. Keep compatible answers and hints. Prepare missing words before a new attempt. |

Study keeps a separate checkpoint for the two missions and shares learning evidence. In the adventure, identification stops before `bag_postcard`. Picking up the blue bag and showing it to Sam enables the handoff and postcard. A successful bag review after the return earns the passport stamp. The library remains optional.

To reproduce the artifacts locally, use the v62 sources with the releases through v61, the pinned models and an empty candidate directory. The last two commands check the installed Home curriculum and the short offline Web flow. Run the Web test against a local build served with `npm run preview`.

```sh
CHAPTER_PACK_REVISION=26 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-core26.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --route content/voice/home-core26.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npx tsx --test packages/offline-engine/test/plaza-route.test.ts packages/course-pack/test/published-prerequisites.test.ts
npm run curriculum:verify -- --chapter=home
npm run test:e2e -- tests/e2e/plaza-route.spec.ts
```

### Home · Catalog v63

[Home 27](../apps/mobile/public/chapter-packs/27/home.json) uses lesson revision 14 and keeps story revision 7. [Voice 10](../apps/mobile/public/chapter-packs/voice/home/10.json) supports cores 22–27 and reuses all 587 MP3s and six Voice 9 chunks. Ana's and Emma's new notes are reading material.

Cross-mission reviews check for formal teaching of `bus` or `bag`. Ownership requires naming the writer. Both choices in the `the` question refer to a park. The color prompt accepts a pronoun or the object's name. Compatible drafts carry forward. Answers to the two questions that changed meaning do not carry over. Revision 13 attempts stay in the history, and those two old questions no longer count as independent performance.

To generate v63 locally, start with v62 and reuse the verified Voice 9 candidate directory. No new recordings are required.

```sh
CHAPTER_PACK_REVISION=27 npm run packs:chapters -- --chapter=home --core-only
npx tsx scripts/publish-home-voice.ts --route-review content/voice/home-core26.json "$CANDIDATES"
npm run voices:audit
npx tsx --test packages/offline-engine/test/plaza-route.test.ts packages/course-pack/test/published-prerequisites.test.ts
npm run curriculum:verify
```

### Home · Catalog v64

[Voice 11](../apps/mobile/public/chapter-packs/voice/home/11.json) supports cores 22–27 and changes only Sam’s standalone “Goodbye” in `foundation-greetings-teach/example/2`. The [pronunciation entry](../content/voice/pronunciation.v1.json) separates the syllables and keeps primary stress on “bye”. Sam retains the approved `sam.us.v1` profile (`am_michael`, en-US, 1×). The narrator’s lowercase “goodbye”, full sentences and assessments keep their recordings.

Start with v63, the pinned Kokoro files in `$MODELS` and an empty directory in `$CANDIDATES`.

```sh
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-voice11.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --goodbye content/voice/home-voice11.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```
