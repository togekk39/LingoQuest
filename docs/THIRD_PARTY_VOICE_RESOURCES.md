# Third-party voice resources

[Español (Latinoamérica)](THIRD_PARTY_VOICE_RESOURCES.es-419.md)

| Resource                                        | Version and use                                                                                                           | License and provenance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kokoro-82M (`kokoro-v1.0`)                      | 1.0 INT8 ONNX export and matching voice styles. English production and comparison voices.                                 | The author publishes the model and styles under Apache 2.0 and explicitly permits commercial deployments. Keep upstream attribution and the license with any distribution of model files, including relevant notices and indications of modifications. [Model card](https://huggingface.co/hexgrad/Kokoro-82M) · [Voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) · [ONNX release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)                                                                                                                                                     |
| Piper LJSpeech medium (`piper-ljspeech-medium`) | Single US English voice from the SHA-256-pinned Sherpa-ONNX archive. Historical Chapter 1–5 clips and a comparison track. | The upstream collection lists MIT. The individual model card identifies Bryce Beattie as the trainer and LJ Speech 1.1 as the dataset. Keith Ito's dataset contains LibriVox recordings and public-domain texts and identifies both as public domain in the United States. Preserve the upstream model and dataset notices. [Voice repository](https://huggingface.co/rhasspy/piper-voices) · [Model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD) · [Dataset](https://keithito.com/LJ-Speech-Dataset/) · [Archive source](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models) |
| Flite `cmu_us_slt`                              | Historical US English clips.                                                                                              | Carnegie Mellon University's BSD-like terms permit commercial use and require preserving applicable notices for the software. Review the source notices when redistributing the software or voice library. [Flite license](https://github.com/festvox/flite/blob/master/COPYING) · [Voice source](https://github.com/festvox/flite/tree/master/lang/cmu_us_slt)                                                                                                                                                                                                                                                                              |
| Lisbon revision 21 curated MP3s                 | Historical assets preserved with their exact byte checksums.                                                              | The project records the text-to-file mapping. Confirm the original generator, model, profile, and production terms before assigning more detailed provenance or reproducing these clips. [Original audio index](../content/media/lisbon/index.json)                                                                                                                                                                                                                                                                                                                                                                                          |

Kokoro credits audio from the public domain, permissively licensed sources, and synthetic speech. Its model card provides a partial source list. The training corpus and synthetic voice terms for individual English profiles still need review. Keep the published training attribution with these samples. The comparison uses only the upstream voice styles. [Kokoro training details](https://huggingface.co/hexgrad/Kokoro-82M#training-details)

- The **Koniwa Project `tnc`** corpus is credited under **CC BY 3.0**. [Dataset project](https://github.com/koniwa) · [License](https://creativecommons.org/licenses/by/3.0/)
- **The SIWIS French Speech Synthesis Database, 2016**, by Junichi Yamagishi, Pierre-Edouard Honnet, Philip Garner, and Alexandros Lazaridis, is credited under **CC BY 4.0**. The University of Edinburgh School of Informatics, Centre for Speech Technology Research, published the dataset. [Dataset and citation](https://doi.org/10.7488/ds/1705) · [License](https://creativecommons.org/licenses/by/4.0/)

The build environment uses the Kokoro ONNX wrapper (MIT), ONNX Runtime (MIT), Piper 1.4.2 (GPL-3.0), and eSpeak NG (GPL-3.0-or-later). FFmpeg's license depends on its build configuration. The comparison contains newly synthesized speech from LingoQuest text. Voice packs deliver MP3s. When distributing inference tools or models separately, include their terms and meet the corresponding redistribution requirements. [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx/blob/main/LICENSE) · [ONNX Runtime](https://pypi.org/project/onnxruntime/1.22.1/) · [Piper](https://github.com/OHF-Voice/piper1-gpl/blob/v1.4.2/COPYING) · [eSpeak NG](https://github.com/espeak-ng/espeak-ng/blob/master/COPYING) · [FFmpeg](https://ffmpeg.org/legal.html)

## Evaluation files

Kokoro is the primary production engine. Its US and UK voice families can provide contrasting voices through a single pinned CPU inference path. The reference Piper profile has established offline integration and training provenance, and supplies a baseline for comparison. MeloTTS also advertises American and British English and an MIT license. Its documented English examples use accent speaker IDs such as `EN-US` and `EN-BR`. The 5D comparison uses the Kokoro roster for more same-accent character choices. [Kokoro voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) · [MeloTTS voice examples and license](https://github.com/myshell-ai/MeloTTS)

| Track                                                                      | Profile                 | Use                      |
| -------------------------------------------------------------------------- | ----------------------- | ------------------------ |
| [US male](../content/voice/samples/us-male.mp3)                            | `am_michael`            | Approved Sam sample      |
| [US female](../content/voice/samples/us-female.mp3)                        | `af_bella`              | Approved Luz sample      |
| [UK male](../content/voice/samples/uk-male.mp3)                            | `bm_george`             | Accent comparison        |
| [UK female](../content/voice/samples/uk-female.mp3)                        | `bf_emma`               | Accent comparison        |
| [US narrator](../content/voice/samples/us-narrator.mp3)                    | `af_heart`              | Approved narrator sample |
| [Historical Piper reference](../content/voice/samples/piper-reference.mp3) | `en_US-ljspeech-medium` | Comparison reference     |

Every track uses the same authored corpus, a synthesis rate of 1, 24 kHz mono MP3, and matching level targets. The corpus includes a single word, both pronunciations of `read`, letters, contractions, three final `-ed` sounds, prices, room numbers, questions, and place names. English regional differences such as `zee` and `zed` follow the lexicon. The sample index reports source profiles, normalized text, timestamps, sizes, SHA-256, decoded duration, peak, and level. The build validates decodability, duration, clipping, and non-silence. Human review covers intelligibility, question intonation, negative contrasts, place names, natural transitions, and short prompts. The proposed NPC profiles require the same listening review before release. [Comparison script and lines](../content/voice/comparison.v1.json) · [Measurements and checksums](../content/voice/samples/index.json) · [Pronunciation lexicon](../content/voice/pronunciation.v1.json)

## Reproduce the comparison

Use Python 3.12, FFmpeg with `libmp3lame`, `jq`, `curl`, `sha256sum`, and `tar`. The checked-in samples were rendered with FFmpeg 7.1.5. Use the exact pinned model files and dependencies. Build-tool or architecture differences may affect encoded bytes. `python3 -B -m unittest discover -s tests/voice` checks the lexicon without loading any models.

```sh
python3.12 -m venv work/voice-env
work/voice-env/bin/python -m pip install -r scripts/requirements-voice.txt
mkdir -p work/voice-models
jq -r '.models["kokoro-v1.0-int8"].files[].url, .models["piper-ljspeech-medium"].archive.url' \
  content/voice/profiles.v1.json | while IFS= read -r url; do
  curl -fL "$url" --output "work/voice-models/${url##*/}" || exit 1
done
printf '%s  %s\n' \
  '3dfb4b759d8be032a4903a9538d128b0fda2a06ab1de6cbc2d93a97e2dd83dba' \
  'work/voice-models/vits-piper-en_US-ljspeech-medium.tar.bz2' | sha256sum -c -
tar -xjf work/voice-models/vits-piper-en_US-ljspeech-medium.tar.bz2 -C work/voice-models \
  vits-piper-en_US-ljspeech-medium/en_US-ljspeech-medium.onnx \
  vits-piper-en_US-ljspeech-medium/en_US-ljspeech-medium.onnx.json
work/voice-env/bin/python -B scripts/render-voice.py --comparison \
  --models-dir work/voice-models --output work/voice-samples
```

For an audited batch, save the JSON array from `npm run --silent voices:audit -- --requirements`. Each entry supplies `text`, `characterId`, and `purpose`, plus an optional `context`, `locale`, or `pronunciationContext`. Supply an explicit pronunciation context for isolated heteronyms, for example `read.past`. Use `spelling` for letter sequences and `phone-number` for standalone numbers that should be spoken digit by digit. Assessment candidates use the audit's chapter, activity, and material revision to identify their stimulus. Assign an explicit versioned `context` for assessment inputs outside the audit. The renderer preserves the original text, identifies unresolved requests, and writes MP3s to `assets/<sha256>.mp3`. `candidate-manifest.json` holds the source and verification data, with `assets[id].asset` matching the voice-pack asset schema. It reuses matching files after validating their checksums. A candidate file needs review before inclusion in a published voice manifest.

```sh
npm run --silent voices:audit -- --requirements > work/voice-requirements.json
work/voice-env/bin/python -B scripts/render-voice.py --requirements work/voice-requirements.json \
  --models-dir work/voice-models --output work/voice-candidates
```

## Production authorization

On December 4, 2026, the product owner approved the auditioned Kokoro styles `am_michael` for Sam, `af_bella` for Luz, `af_heart` for educational narration, and `bm_george` and `bf_emma` for British English. The authorization also covers generating the other NPCs from the registered voice direction. The registry records these distinct approval scopes. Distribution uses newly generated MP3s from the pinned model and style archive. It relies on the upstream Apache 2.0 release and keeps the upstream training attributions above. Upstream publishes a partial training inventory. [Production profiles](../content/voice/profiles.v1.json) · [Model and notices](https://huggingface.co/hexgrad/Kokoro-82M)
