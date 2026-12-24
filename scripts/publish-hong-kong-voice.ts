import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Hong Kong inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'new-york',
    coreRevision: 20,
    voiceRevision: 4,
    catalogVersion: 23,
    qualityFile: 'PHASE_5D_HONG_KONG_VOICE_QUALITY.json',
    priorQualityFiles: ['PHASE_5D_MIAMI_VOICE_QUALITY.json'],
    retainPreviousCore: true,
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
