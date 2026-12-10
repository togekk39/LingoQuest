import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { z } from 'zod';
import { getVoiceCharacterId, getVoiceProfile } from '../../../content/voice/registry.ts';
import { travelListeningVoice } from '../../../content/voice/travel-voice.ts';
import {
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  findVoiceAsset,
  parseChapterPack,
  parseVoicePackManifest,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
} from '../src/index.ts';

function publishedMiami() {
  const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
  const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
  const { chapters } = chapterCatalogSchema.parse(JSON.parse(read(CHAPTER_CATALOG_FILE)));
  const { revision, voicePack } = chapters.miami;
  assert.ok(voicePack);
  const { story } = parseChapterPack(read(`${revision}/miami.json`), 'miami');
  assert.ok(story);
  const manifest = parseVoicePackManifest(read(voiceManifestPath(voicePack)), voicePack);
  return { story, manifest, root };
}

test('Miami finite scenario replies resolve the speaking character and shipped MP3', () => {
  const { story, manifest, root } = publishedMiami();
  const replies = story.chapter.missions.flatMap(({ scenario }) =>
    scenario && 'kind' in scenario && scenario.kind === 'experience'
      ? scenario.interactions.map(({ reply }) => reply)
      : [],
  );
  assert.ok(replies.length > 0);
  for (const { speaker, line } of replies) {
    const characterId = getVoiceCharacterId('miami', speaker);
    const profileId = getVoiceProfile(characterId)?.voiceProfileId;
    assert.ok(profileId);
    const selected = findVoiceAsset(manifest, 'miami', {
      phrase: line.en,
      purpose: 'npc-reply',
      characterId,
      profileId,
    });
    assert.ok(selected, `${speaker}: ${line.en}`);
    assert.equal(selected.asset.text, line.en);
    assert.equal(selected.asset.characterId, characterId);
    assert.ok(
      verifyVoiceAsset(readFileSync(new URL(voiceAssetPath(selected.asset), root)), selected.asset),
    );
  }
});

test('Miami Story and Review listening use distinct, versioned recordings', () => {
  const { story, manifest, root } = publishedMiami();
  const listeningStep = z.object({
    id: z.string(),
    type: z.literal('exercise'),
    audio: z.string(),
  });
  const auditions = [...story.chapter.missions.flatMap(({ steps }) => steps), ...story.practice]
    .flatMap((step) => {
      const parsed = listeningStep.safeParse(step);
      return parsed.success ? [parsed.data] : [];
    })
    .map(({ id, audio }) => {
      const designation = travelListeningVoice('miami', id);
      assert.ok(designation, id);
      const selected = findVoiceAsset(manifest, 'miami', {
        phrase: audio,
        purpose: 'assessment',
        ...designation,
      });
      assert.ok(selected, id);
      assert.equal(selected.asset.context, designation.context);
      assert.ok(
        verifyVoiceAsset(
          readFileSync(new URL(voiceAssetPath(selected.asset), root)),
          selected.asset,
        ),
      );
      return selected;
    });
  assert.ok(auditions.length > 3);
  assert.equal(new Set(auditions.map(({ assetId }) => assetId)).size, auditions.length);
  assert.equal(new Set(auditions.map(({ asset }) => asset.sha256)).size, auditions.length);
});
