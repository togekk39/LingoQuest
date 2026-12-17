import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Cairo inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'cairo',
    coreRevision: 8,
    voiceRevision: 4,
    catalogVersion: 36,
    extendQualityReport: true,
    qualityFile: 'PHASE_5D_CAIRO_VOICE_QUALITY.json',
    priorQualityFiles: [
      'PHASE_5D_ISTANBUL_VOICE_QUALITY.json',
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
