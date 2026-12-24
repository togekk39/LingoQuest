import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const corrections = process.argv[2] === '--pronunciation';
const [inventory, ...directories] = process.argv.slice(corrections ? 3 : 2);
assert.ok(inventory && directories.length, 'Provide the Home inventory and candidate directories.');
void publishAdventureVoice(
  {
    chapterId: 'home',
    coreRevision: 24,
    voiceRevision: corrections ? 7 : 6,
    catalogVersion: corrections ? 60 : 59,
    replaceTeachingExamples: corrections,
    extendQualityReport: corrections,
    retainPreviousCore: true,
    qualityFile: 'PHASE_6B_HOME_VOICE_QUALITY.json',
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
