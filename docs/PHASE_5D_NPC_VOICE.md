# Offline NPC voice for Chapters 1–5

[Español (Latinoamérica)](PHASE_5D_NPC_VOICE.es-419.md)

Catalog v15 provides revision 20 for the five completed adventures. NPC replies use a packaged American English neural voice. Replay and rate settings work offline after the new pack is installed.

| Chapter | Spoken replies |
| --- | --- |
| Home | Sam’s response after the learner introduces themself. |
| Mexico City | Responses selected by the learner’s answers about routines and market or library arrangements. |
| Cartagena | Menu, confirmations, item quantities, units, ingredients, recipients, substitutions and the bill. The recap uses standalone item phrases and asks for confirmation. |
| Cusco | Witness replies for the available facts, uncertainty, clarification and the journal’s completion. |
| Salvador | Questions and replies about team assignments, current work, availability, ability, offers, accepted requests and next steps. |

Each clip uses an `NPC reply: ` key in the existing audio map. The display text, scenario results, formal activities, original assessment audio, learning evidence and saved checkpoint revisions stay in their existing scope. The APK and Web client read revisions 20 through catalog v15. Earlier clients retain their catalogs and immutable package paths. New clients can still use old downloads until the update finishes. [Chapter packs](CHAPTER_PACKS.md) · [Travel architecture](TRAVEL_ARCHITECTURE.md)

## Render or verify the media

Use Python with `piper-tts==1.4.2` and FFmpeg with `libmp3lame`. Supply the LJSpeech medium `.onnx` file beside its matching `.onnx.json`. The archive SHA-256 used for this release is `3dfb4b759d8be032a4903a9538d128b0fda2a06ab1de6cbc2d93a97e2dd83dba`. Only the rendered MP3s ship in the chapter packs. [Model archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-en_US-ljspeech-medium.tar.bz2) · [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/) · [Piper](https://github.com/OHF-Voice/piper1-gpl)

Set `NPC_VOICE_MODEL` to the model path and, if needed, `NPC_VOICE_PYTHON` to the interpreter in your Piper environment. Use a new revision when changing published media. The builder keeps verified clips when rebuilding and renders the missing phrases. Verification uses committed package bytes and runs without Piper.

```sh
NPC_VOICE_MODEL=/path/to/en_US-ljspeech-medium.onnx CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=brazil
npm run packs:chapters -- --verify
```

## Published revision 20

| Chapter | Reply clips | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| `home` | 1 | 8,175,382 | `bfa35c8049d979e1a176f86235d2cf35358e7622acd572beebbbec6da0014ab4` |
| `mexico` | 7 | 4,475,580 | `2cd0cc799c2ae83d924b5d443b02da5f6088e2f2d942737fab30888474364c20` |
| `colombia` | 281 | 6,533,072 | `f8cbf82f51d9ea2bb7e336ace596ac1d773717ec164482c14639e26fe622ea20` |
| `peru` | 28 | 3,830,612 | `ddcfbfdc1799eba13a5e77220d25e38b6c4aa14e3eb1b0a5c5b574312908a52d` |
| `brazil` | 127 | 5,235,758 | `1c0fb713810c649cc9e13363d9dc0acc3124a69d2cd8aa76c6b4ac195235234b` |

## Verification

The chapter pack verifier checks the catalog checksums, audio format and reply inventory. Regression coverage uses actual Cartagena orders and substitutions, Cusco witnesses, Salvador’s state-dependent dialogue and an earlier Salvador backup with earned evidence. GitHub Actions records the Web, Android and APK results for each development commit.
