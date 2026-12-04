import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import {
  assessmentVoiceKey,
  chapterMaterialRevision,
  findVoiceAsset,
  parseVoicePackManifest,
  verifyVoiceAsset,
  voicePackFiles,
  voicePackManifestSchema,
  type VoiceAsset,
  type VoicePackManifest,
} from '../src/index.ts';

const hash = (bytes: string | Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const mp3 = Uint8Array.from([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0, 0xff, 0xe0, 0, 0, 0, 0]);
const media: VoiceAsset = {
  text: 'I read the notice.',
  profileId: 'sam.v1',
  characterId: 'sam',
  locale: 'en-US',
  accent: 'american',
  purpose: 'dialogue',
  context: 'present',
  modelVersion: '1.0',
  lexiconVersion: '1',
  engine: 'kokoro',
  sha256: hash(mp3),
  sizeBytes: mp3.length,
};
const manifest: VoicePackManifest = {
  format: 'lingoquest-voice-pack',
  schemaVersion: 1,
  id: 'home',
  revision: 2,
  profileVersion: '1',
  compatibleChapters: { home: [22] },
  assets: {
    'sam-present': media,
    'sam-past': { ...media, context: 'past' },
    'luz-dialogue': { ...media, profileId: 'luz.v1', characterId: 'luz' },
    'sam-uk': { ...media, locale: 'en-GB', accent: 'british' },
    'approved-listening': { ...media, purpose: 'assessment', context: undefined },
    'unlisted-listening': { ...media, purpose: 'assessment', context: undefined },
  },
  aliases: { home: { [assessmentVoiceKey(media.text)]: 'approved-listening' } },
};

test('voice manifests verify immutable bytes and count shared media only once', () => {
  const source = JSON.stringify(manifest);
  const reference = {
    id: 'home',
    revision: 2,
    sizeBytes: Buffer.byteLength(source),
    totalAssetBytes: mp3.length,
    sha256: hash(source),
  };
  const pack = parseVoicePackManifest(source, reference);
  assert.equal(voicePackFiles(pack).size, 1);
  assert.throws(() => parseVoicePackManifest(source.replace('present', 'unknown'), reference));
  assert.throws(() =>
    parseVoicePackManifest(source, { ...reference, totalAssetBytes: mp3.length * 5 }),
  );
  assert.throws(() => parseVoicePackManifest(source, { ...reference, revision: 3 }));
  assert.equal(verifyVoiceAsset(mp3, media), true);
  const changed = mp3.slice();
  changed[changed.length - 1] = 7;
  assert.equal(verifyVoiceAsset(changed, media), false);
  assert.equal(verifyVoiceAsset(mp3.slice(0, -1), media), false);
  assert.equal(verifyVoiceAsset(new Uint8Array(mp3.length), media), false);
  assert.equal(
    voicePackManifestSchema.safeParse({
      ...manifest,
      aliases: { home: { 'Unknown audio': 'missing-asset' } },
    }).success,
    false,
  );
});

test('voice lookup requires context to disambiguate roles, meaning, and accents', () => {
  const request = { phrase: media.text, purpose: 'dialogue' };
  assert.equal(findVoiceAsset(manifest, 'home', request), undefined);
  assert.equal(findVoiceAsset(manifest, 'mexico', { assetId: 'sam-past' }), undefined);
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, characterId: 'luz' })?.assetId,
    'luz-dialogue',
  );
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, characterId: 'sam', context: 'past' })?.assetId,
    'sam-past',
  );
  assert.equal(
    findVoiceAsset(manifest, 'home', {
      ...request,
      key: 'Historical dialogue alias',
      characterId: 'sam',
      context: 'past',
    })?.assetId,
    'sam-past',
  );
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, accent: 'british' })?.assetId,
    'sam-uk',
  );
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, assetId: 'luz-dialogue', characterId: 'sam' }),
    undefined,
  );
});

test('formal listening only resolves its designated media and retains material revisions', () => {
  const request = { phrase: media.text, context: 'historical-item', assessment: true };
  assert.equal(findVoiceAsset(manifest, 'home', request)?.assetId, 'approved-listening');
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, assetId: 'approved-listening' })?.assetId,
    'approved-listening',
  );
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, assetId: 'unlisted-listening' }),
    undefined,
  );
  assert.equal(findVoiceAsset(manifest, 'home', { ...request, assetId: 'sam-present' }), undefined);
  assert.equal(
    findVoiceAsset(manifest, 'home', { ...request, phrase: 'I read the note.' }),
    undefined,
  );
  assert.equal(findVoiceAsset(manifest, 'home', { assetId: 'approved-listening' }), undefined);
  const mismatchedKey = assessmentVoiceKey('This recording used different words.');
  assert.equal(
    findVoiceAsset(
      {
        ...manifest,
        aliases: { home: { [mismatchedKey]: 'approved-listening' } },
      },
      'home',
      { key: mismatchedKey, assessment: true },
    ),
    undefined,
  );
  assert.equal(
    findVoiceAsset(
      {
        ...manifest,
        compatibleChapters: { ...manifest.compatibleChapters, mexico: [22] },
        aliases: { ...manifest.aliases, mexico: { [media.text]: 'approved-listening' } },
      },
      'mexico',
      { ...request, assetId: 'approved-listening' },
    ),
    undefined,
  );
  assert.equal(chapterMaterialRevision({ revision: 22, voicePack: { materialRevision: 20 } }), 20);
  assert.equal(chapterMaterialRevision({ revision: 21 }), 21);
});
