import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Toronto inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'toronto',
    coreRevision: 8,
    voiceRevision: 4,
    catalogVersion: 28,
    qualityFile: 'PHASE_5D_TORONTO_ACCEPTANCE_VOICE_QUALITY.json',
    priorQualityFiles: [
      'PHASE_5D_TORONTO_VOICE_QUALITY.json',
      'PHASE_5D_MIAMI_VOICE_QUALITY.json',
      'PHASE_5D_HONG_KONG_VOICE_QUALITY.json',
    ],
    retainPreviousCore: true,
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
