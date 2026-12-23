"""Seed the pinned renderer with verified clips. Reutiliza clips verificados en el motor fijado."""
import argparse
from pathlib import Path
import runpy
import shutil
from kokoro_onnx.tokenizer import Tokenizer

render = runpy.run_path(str(Path(__file__).with_name('render-voice.py')))
load = render['load_json']
root = Path(__file__).resolve().parents[1]
voice = root / 'apps/mobile/public/chapter-packs/voice'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('inventory', type=Path)
    parser.add_argument('models', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    registry = load(render['VOICE_ROOT'] / 'profiles.v1.json')
    lexicon = render['PronunciationLexicon'](load(render['VOICE_ROOT'] / 'pronunciation.v1.json'))
    renderer = render['VoiceRenderer'](args.models, registry, lexicon)
    requests = load(args.inventory)
    assert requests and all(row['chapterId'] in ('south-africa', 'antarctica') for row in requests)
    requests = [row for row in requests if not row.get('previousAssetSha256')]
    tokenizer = Tokenizer()
    prior = {}
    for path in sorted((root / 'docs').glob('PHASE_5D*VOICE_QUALITY.json')):
        for item in load(path)['quality'].values():
            prior.setdefault((item['voiceProfileId'], item['normalizedText'], item['phonemes']), item)

    assets = args.output / 'assets'
    assets.mkdir(exist_ok=True, parents=True)
    candidate = args.output / 'candidate-manifest.json'
    saved = load(candidate)['assets'] if candidate.exists() else {}
    for row in requests:
        profile_id = registry['characters'][row['characterId']]['profileIds'][0]
        profile = registry['profiles'][profile_id]
        key, metadata = render['asset_identity'](profile, row)
        if key in saved:
            continue
        context = row.get('pronunciationContext')
        locale = profile['locale']
        text = lexicon.normalize(row['text'], locale, context)
        sounds = lexicon.phonemes(text, locale, context, tokenizer.phonemize)
        item = prior.get((profile_id, text, sounds))
        if not item or item['voiceId'] != profile['voiceId']:
            continue
        digest = item['sha256']
        clip = voice / 'assets' / (digest + '.mp3')
        assert render['sha256'](clip.read_bytes()) == digest
        shutil.copyfile(clip, assets / clip.name)
        saved[key] = {
            'status': 'candidate', 'normalizedText': text, 'phonemes': sounds,
            'asset': {**metadata, 'sha256': digest, 'sizeBytes': clip.stat().st_size},
            'audio': item['audio'],
        }
    render['write_json'](candidate, {'assets': saved})
    print(f'{len(saved)} cached identities', flush=True)
    files = registry['models']['kokoro-v1.0-int8']['files']
    missing = [f['path'] for f in files if not (args.models / f['path']).is_file()]
    if missing:
        raise SystemExit('Missing pinned files / Faltan archivos fijados: ' + ', '.join(missing))
    return render['requirements'](renderer, args.output, requests)


if __name__ == '__main__':
    raise SystemExit(main())
