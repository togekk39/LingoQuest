import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Miami inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'miami',
    coreRevision: 23,
    voiceRevision: 4,
    catalogVersion: 21,
    qualityFile: 'PHASE_5D_MIAMI_VOICE_QUALITY.json',
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
