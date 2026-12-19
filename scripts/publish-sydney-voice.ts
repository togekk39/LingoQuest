import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Sydney inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'australia',
    coreRevision: 20,
    voiceRevision: 3,
    catalogVersion: 41,
    qualityFile: 'PHASE_5D_SYDNEY_VOICE_QUALITY.json',
    priorQualityFiles: [
      'PHASE_5D_TOKYO_VOICE_QUALITY.json',
      'PHASE_5D_SINGAPORE_VOICE_QUALITY.json',
      'PHASE_5D_CAIRO_VOICE_QUALITY.json',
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
