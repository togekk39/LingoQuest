import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Istanbul inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'rome',
    coreRevision: 21,
    voiceRevision: 4,
    catalogVersion: 34,
    qualityFile: 'PHASE_5D_ISTANBUL_VOICE_QUALITY.json',
    extendQualityReport: true,
    priorQualityFiles: [
      'PHASE_5D_PARIS_VOICE_QUALITY.json',
      'PHASE_5D_LONDON_VOICE_QUALITY.json',
      'PHASE_5D_TORONTO_ACCEPTANCE_VOICE_QUALITY.json',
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
