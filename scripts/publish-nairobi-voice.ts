import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [inventory, ...directories] = process.argv.slice(2);
assert.ok(
  inventory && directories.length,
  'Provide the Nairobi inventory and candidate directory.',
);
void publishAdventureVoice(
  {
    chapterId: 'kenya',
    coreRevision: 7,
    voiceRevision: 3,
    catalogVersion: 54,
    qualityFile: 'PHASE_5D_NAIROBI_VOICE_QUALITY.json',
    retainPreviousCore: true,
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
