import argparse
import hashlib
import importlib.metadata
import io
import json
import math
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import wave

import numpy as np

from voice_pronunciation import PronunciationLexicon


VOICE_ROOT = Path(__file__).resolve().parents[1] / 'content' / 'voice'
RATE = 24000
RENDERER_VERSION = 'v1'
IDENTITY = re.compile(r'[A-Za-z0-9][A-Za-z0-9._:-]{0,159}')


def load_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def checked_model_files(directory, model):
    if importlib.metadata.version(model['engine']) != model['runtimeVersion']:
        raise RuntimeError(f"Install {model['engine']}=={model['runtimeVersion']}")
    paths = []
    for entry in model['files']:
        path = directory / entry['path']
        with path.open('rb') as file:
            actual = hashlib.file_digest(file, 'sha256').hexdigest()
        if actual != entry['sha256']:
            raise RuntimeError(f'Model checksum mismatch for {path}')
        paths.append(path)
    return paths


def ffmpeg(arguments, data):
    command = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostdin',
               '-filter_threads', '1', *arguments]
    return subprocess.run(command, input=data, capture_output=True, check=True).stdout


def pcm_arguments(rate):
    return ['-f', 'f32le', '-ar', str(rate), '-ac', '1']


def condition_audio(samples, rate):
    if not np.isfinite(samples).all() or not samples.size:
        raise ValueError('Non-finite or empty waveform')
    if rate != RATE:
        data = ffmpeg([*pcm_arguments(rate), '-i', 'pipe:0', *pcm_arguments(RATE), 'pipe:1'],
                      samples.astype('<f4').tobytes())
        samples = np.frombuffer(data, dtype='<f4')
    magnitude = np.abs(samples)
    active = np.flatnonzero(magnitude > max(0.0004, float(magnitude.max()) * 0.025))
    if len(active) < RATE * 0.02 or samples.size < RATE * 0.12:
        raise ValueError('Silent or unexpectedly short waveform')
    begin, end = int(active[0]), int(active[-1]) + 1
    samples = samples[max(0, begin - 840):min(len(samples), end + 1320)].copy()
    rms = float(np.sqrt(np.mean(np.square(magnitude[begin:end]))))
    peak = float(magnitude.max())
    samples *= min(10**(-22 / 20) / rms, 10**(-2 / 20) / peak)
    fade = np.linspace(0, 1, 72, dtype=np.float32)
    samples[:len(fade)] *= fade
    samples[-len(fade):] *= fade[::-1]
    return samples.astype('<f4')


def isolate_word(samples, start_ms):
    if type(start_ms) is not int or not 0 < start_ms <= len(samples) * 1000 / RATE - 120:
        raise ValueError('Invalid word onset')
    word = samples[round(start_ms * RATE / 1000):].copy()
    fade = RATE // 100
    word[:fade] *= np.linspace(0, 1, fade)
    return condition_audio(np.pad(word, (RATE // 20, RATE // 16)), RATE)


def encode_mp3(samples, bitrate):
    data = ffmpeg([
        *pcm_arguments(RATE), '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', bitrate,
        '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', '-f', 'mp3', 'pipe:1',
    ], samples.tobytes())
    if len(data) > 1024 * 1024 or len(data) < 16 or data[0] != 0xff or data[1] & 0xe0 != 0xe0:
        raise ValueError('Invalid MP3 size or header')
    decoded = ffmpeg(['-f', 'mp3', '-i', 'pipe:0', *pcm_arguments(RATE), 'pipe:1'], data)
    waveform = np.frombuffer(decoded, dtype='<f4')
    if abs(len(waveform) - len(samples)) > RATE * 0.15:
        raise ValueError('Encoded duration differs from input')
    peak = float(np.max(np.abs(waveform)))
    rms = float(np.sqrt(np.mean(np.square(waveform))))
    if not np.isfinite(waveform).all() or peak >= 1 or rms < 0.003:
        raise ValueError('Encoded audio clipped or silent')
    return data, {
        'durationSeconds': round(len(waveform) / RATE, 3),
        'peakDbfs': round(20 * math.log10(peak), 2),
        'rmsDbfs': round(20 * math.log10(rms), 2),
        'sampleRateHz': RATE,
        'bitrate': bitrate,
    }


class VoiceRenderer:
    def __init__(self, directory, registry, lexicon):
        self.directory = directory
        self.registry = registry
        self.lexicon = lexicon
        self.models = {}

    def model(self, profile, basic=False):
        key = (profile['modelKey'], basic)
        if key in self.models:
            return self.models[key]
        model_path, config_path = checked_model_files(self.directory, self.registry['models'][key[0]])
        if profile['engine'] == 'kokoro-onnx':
            from kokoro_onnx import Kokoro
            import onnxruntime

            settings = onnxruntime.SessionOptions()
            settings.intra_op_num_threads = 1
            settings.inter_op_num_threads = 1
            if basic:
                settings.graph_optimization_level = onnxruntime.GraphOptimizationLevel.ORT_ENABLE_BASIC
            session = onnxruntime.InferenceSession(str(model_path), settings, ['CPUExecutionProvider'])
            model = Kokoro.from_session(session, str(config_path))
            for entry in [*self.lexicon.proper_names.values(), *self.lexicon.contexts.values()]:
                for name in ('phonemes', 'en-US', 'en-GB'):
                    if name in entry and set(entry[name]).difference(model.tokenizer.vocab):
                        raise RuntimeError(f'Unsupported model phonemes in {entry[name]!r}')
        else:
            from piper import PiperVoice

            model = PiperVoice.load(model_path, config_path=config_path)
        self.models[key] = model
        return model

    def pronunciation(self, profile, text, context):
        if profile['pronunciationLexiconVersion'] != self.lexicon.version:
            raise ValueError('Voice profile refers to a different pronunciation lexicon')
        if context and context not in self.lexicon.contexts and context not in ('spelling', 'phone-number'):
            raise ValueError(f'Unknown pronunciation context {context!r}')
        locale = profile['locale']
        normalized = self.lexicon.normalize(text, locale, context)
        if profile['engine'] == 'kokoro-onnx':
            model = self.model(profile)
            phonemes = self.lexicon.phonemes(normalized, locale, context, model.tokenizer.phonemize)
            if not phonemes or len(phonemes) >= 510:
                raise ValueError(f'Phoneme length requires an authored split: {len(phonemes)}')
            return normalized, phonemes
        return self.lexicon.for_piper(normalized, context), None

    def synthesize(self, profile, normalized, phonemes, uniform_rate=False):
        speed = 1 if uniform_rate else profile['defaultRate']
        model = self.model(profile)
        if phonemes is not None:
            samples, rate = model.create(phonemes, profile['voiceId'], speed=speed, is_phonemes=True)
            try:
                return condition_audio(samples, rate)
            except ValueError:
                # Retry the same model with unfused operators after an invalid signal.
                # Reintenta el mismo modelo sin fusionar operadores si la señal es inválida.
                samples, rate = self.model(profile, basic=True).create(
                    phonemes, profile['voiceId'], speed=speed, is_phonemes=True,
                )
        else:
            from piper import SynthesisConfig

            config = SynthesisConfig(noise_scale=0, noise_w_scale=0, length_scale=1 / speed)
            with io.BytesIO() as buffer:
                with wave.open(buffer, 'wb') as wav:
                    model.synthesize_wav(normalized, wav, config)
                buffer.seek(0)
                with wave.open(buffer, 'rb') as wav:
                    rate = wav.getframerate()
                    samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2') / 32768
        return condition_audio(samples, rate)

    def utterance(self, profile, text, context=None, uniform_rate=False):
        normalized, phonemes = self.pronunciation(profile, text, context)
        return self.synthesize(profile, normalized, phonemes, uniform_rate), normalized, phonemes


def comparison(renderer, output):
    corpus = load_json(VOICE_ROOT / 'comparison.v1.json')
    index = {'version': RENDERER_VERSION, 'corpusVersion': corpus['version'], 'tracks': []}
    gap = np.zeros(round(RATE * 0.36), dtype='<f4')
    for slug, profile_id in corpus['profiles'].items():
        print(f'Rendering {slug}', flush=True)
        profile = renderer.registry['profiles'][profile_id]
        clips = []
        lines = []
        position = 0
        for line in corpus['lines']:
            samples, normalized, phonemes = renderer.utterance(
                profile, line['text'], line.get('pronunciationContext'), uniform_rate=True,
            )
            lines.append({**line, 'normalizedText': normalized, 'phonemes': phonemes,
                          'startSeconds': round(position / RATE, 3)})
            clips.extend((samples, gap))
            position += len(samples) + len(gap)
        data, metrics = encode_mp3(np.concatenate(clips[:-1]), '64k')
        filename = f'{slug}.mp3'
        (output / filename).write_bytes(data)
        index['tracks'].append({
            'path': filename, 'voiceProfileId': profile_id, 'status': profile['status'],
            **({'voiceApproval': profile['approval']} if 'approval' in profile else {}),
            'engine': profile['engine'], 'modelVersion': profile['modelVersion'],
            'voiceId': profile['voiceId'], 'locale': profile['locale'], 'sha256': sha256(data),
            'sizeBytes': len(data), **metrics, 'lines': lines,
        })
        print(f'{filename}: {metrics["durationSeconds"]} seconds, {len(data)} bytes', flush=True)
    write_json(output / 'index.json', index)


def asset_identity(profile, request):
    text = request['text']
    character = request['characterId']
    purpose = request['purpose']
    context = request.get('context')
    pronunciation = request.get('pronunciationContext')
    if purpose == 'assessment':
        recording_context = request.get('recordingContext')
        if recording_context:
            context = recording_context
        else:
            chapter = request.get('chapterId')
            activity = request.get('activityId')
            material = request.get('materialRevision')
            if all(value is not None for value in (chapter, activity, material)):
                origin = f'{chapter}/{activity}@{material}'
                context = f'{origin} {context}' if context else origin
            elif not context:
                raise ValueError('Assessment candidate needs an explicit versioned context')
    metadata = {
        'text': text, 'profileId': profile['voiceProfileId'], 'characterId': character,
        'locale': profile['locale'], 'accent': profile['accent'], 'purpose': purpose,
        'modelVersion': profile['modelVersion'], 'lexiconVersion': profile['pronunciationLexiconVersion'],
        'engine': profile['engine'],
    }
    if not isinstance(text, str) or not text.strip() or len(text) > 3000:
        raise ValueError('Formal English text must contain 1–3000 characters')
    if context:
        if not isinstance(context, str) or len(context) > 3000:
            raise ValueError('Asset context must be at most 3000 characters')
        metadata['context'] = context
    identity = {**metadata, 'pronunciationContext': pronunciation, 'voiceId': profile['voiceId'],
                'defaultRate': profile['defaultRate'], 'rendererVersion': RENDERER_VERSION}
    digest = sha256(json.dumps(identity, ensure_ascii=False, sort_keys=True).encode('utf-8'))[:32]
    asset_id = f"voice.{profile['voiceProfileId']}.{purpose}.{digest}"
    if not all(isinstance(value, str) and IDENTITY.fullmatch(value)
               for value in (character, purpose, asset_id)):
        raise ValueError('Invalid character, purpose, or asset identity')
    return asset_id, metadata


def requirements(renderer, output, inventory):
    if not isinstance(inventory, list):
        raise ValueError('Expected a JSON array of audited voice requirements')
    report_path = output / 'candidate-manifest.json'
    previous = load_json(report_path)['assets'] if report_path.is_file() else {}
    assets = {}
    outcomes = []
    (output / 'assets').mkdir(exist_ok=True)
    def checkpoint():
        draft = report_path.with_suffix('.tmp')
        write_json(draft, {'version': RENDERER_VERSION, 'status': 'candidate',
                           'assets': assets, 'requirements': outcomes})
        draft.replace(report_path)

    with sqlite3.connect(output / 'render-cache.sqlite3', isolation_level=None) as cache:
        cache.execute('CREATE TABLE IF NOT EXISTS clips (identity TEXT PRIMARY KEY, record TEXT)')
        render_requirements(renderer, output, inventory, previous, assets, outcomes, cache, checkpoint)
    checkpoint()
    missing = sum('error' in outcome for outcome in outcomes)
    print(f'{len(assets)} candidate assets, {len(outcomes)} requests, {missing} unavailable')
    return int(missing > 0)


def render_requirements(renderer, output, inventory, previous, assets, outcomes, cache, checkpoint):
    for request in inventory:
        try:
            character = renderer.registry['characters'].get(request['characterId'])
            if not character:
                raise ValueError(f"No registered voice for {request['characterId']}")
            choices = [renderer.registry['profiles'][candidate] for candidate in character['profileIds']]
            locale = request.get('locale')
            profile = next((candidate for candidate in choices if not locale or candidate['locale'] == locale), None)
            if not profile:
                raise ValueError(f'No registered voice for {locale}')
            asset_id, metadata = asset_identity(profile, request)
            if asset_id not in assets:
                old = previous.get(asset_id)
                checksum = old['asset']['sha256'] if old else ''
                path = output / 'assets' / f'{checksum}.mp3'
                if old and re.fullmatch(r'[a-f0-9]{64}', checksum) and path.is_file() and (
                    path.stat().st_size == old['asset']['sizeBytes']
                    and all(old['asset'].get(key) == value for key, value in metadata.items())
                    and sha256(path.read_bytes()) == checksum
                ):
                    assets[asset_id] = old
                else:
                    normalized, phonemes = renderer.pronunciation(
                        profile, metadata['text'], request.get('pronunciationContext'),
                    )
                    entry = renderer.lexicon.contexts.get(request.get('pronunciationContext'), {})
                    lead_in = entry.get('leadIn')
                    identity = json.dumps([RENDERER_VERSION, profile['modelKey'], character['profileIds'],
                                           profile['voiceId'], profile['locale'], profile['defaultRate'],
                                           phonemes if phonemes is not None else normalized], ensure_ascii=False)
                    if lead_in:
                        identity += json.dumps([lead_in, entry['startMs']])
                    cached = cache.execute('SELECT record FROM clips WHERE identity = ?', (identity,)).fetchone()
                    clip = json.loads(cached[0]) if cached else None
                    if clip:
                        cached_path = output / 'assets' / f"{clip['sha256']}.mp3"
                        if not cached_path.is_file() or sha256(cached_path.read_bytes()) != clip['sha256']:
                            clip = None
                    if clip is None:
                        if lead_in:
                            if normalized.casefold() != entry['text'] or not phonemes:
                                raise ValueError('A lead-in requires the exact isolated word')
                            phrase = f'{lead_in} {normalized}.'
                            samples, _, spoken = renderer.utterance(profile, phrase, None)
                            if not spoken.endswith(f' {phonemes}.'):
                                raise ValueError('Unexpected pronunciation after lead-in')
                            samples = isolate_word(samples, entry['startMs'])
                        else:
                            samples = renderer.synthesize(profile, normalized, phonemes)
                        data, metrics = encode_mp3(samples, '48k')
                        checksum = sha256(data)
                        (output / 'assets' / f'{checksum}.mp3').write_bytes(data)
                        clip = {'sha256': checksum, 'sizeBytes': len(data), 'audio': metrics}
                        cache.execute('INSERT OR REPLACE INTO clips VALUES (?, ?)', (identity, json.dumps(clip)))
                    assets[asset_id] = {
                        'status': 'candidate',
                        'asset': {**metadata, 'sha256': clip['sha256'], 'sizeBytes': clip['sizeBytes']},
                        'normalizedText': normalized, 'phonemes': phonemes, 'audio': clip['audio'],
                    }
            outcomes.append({**request, 'assetId': asset_id})
        except (ValueError, subprocess.CalledProcessError) as error:
            print(f"{request['chapterId']}/{request['activityId']}: {error}", flush=True)
            outcomes.append({**request, 'error': str(error)})
        if len(outcomes) % 25 == 0:
            checkpoint()
            print(f'{len(outcomes)}/{len(inventory)} requirements processed', flush=True)


def main():
    parser = argparse.ArgumentParser(description='Render pinned offline voice evaluation assets.')
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--comparison', action='store_true')
    source.add_argument('--requirements', type=Path)
    parser.add_argument('--models-dir', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--production', action='store_true')
    parser.add_argument('--shard-index', type=int, default=0)
    parser.add_argument('--shard-count', type=int, default=1)
    parser.add_argument('--retry-manifest', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    registry = load_json(VOICE_ROOT / 'profiles.v1.json')
    lexicon = PronunciationLexicon(load_json(VOICE_ROOT / 'pronunciation.v1.json'))
    renderer = VoiceRenderer(args.models_dir, registry, lexicon)
    if args.comparison:
        comparison(renderer, args.output)
        return 0
    inventory = load_json(args.requirements)
    if args.production:
        if not 0 <= args.shard_index < args.shard_count:
            parser.error('Shard index must be within the configured shard count')
        inventory = [
            request for request in inventory if request['purpose'] != 'assessment'
            and int(sha256(json.dumps(
                [request['characterId'], request['text']], ensure_ascii=False,
            ).encode('utf-8'))[:8], 16) % args.shard_count == args.shard_index
        ]
        inventory.sort(key=lambda request: (
            bool(request.get('previousAssetSha256')), request['chapterId'] != 'home',
        ))
    if args.retry_manifest and args.retry_manifest.exists():
        def key(request):
            return tuple(request.get(field) for field in (
                'chapterId', 'activityId', 'text', 'characterId', 'purpose', 'context',
                'pronunciationContext', 'recordingContext',
            ))
        completed = {key(request) for request in load_json(args.retry_manifest)['requirements']
                     if request.get('assetId') and 'error' not in request}
        inventory = [request for request in inventory if key(request) not in completed]
    return requirements(renderer, args.output, inventory)


if __name__ == '__main__':
    sys.exit(main())
