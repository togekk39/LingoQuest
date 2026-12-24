import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [inventory, ...directories] = process.argv.slice(2);
assert.ok(inventory && directories.length, 'Provide the Home inventory and candidate directories.');
void publishAdventureVoice(
  {
    chapterId: 'home',
    coreRevision: 24,
    voiceRevision: 6,
    catalogVersion: 59,
    retainPreviousCore: true,
    qualityFile: 'PHASE_6B_HOME_VOICE_QUALITY.json',
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
