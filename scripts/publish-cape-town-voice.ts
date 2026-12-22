import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [inventory, ...directories] = process.argv.slice(2);
assert.ok(
  inventory && directories.length,
  'Provide the Cape Town inventory and candidate directory.',
);
void publishAdventureVoice(
  {
    chapterId: 'south-africa',
    coreRevision: 8,
    voiceRevision: 3,
    catalogVersion: 55,
    qualityFile: 'PHASE_5D_CAPE_TOWN_VOICE_QUALITY.json',
    retainPreviousCore: true,
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
