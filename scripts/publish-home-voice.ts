import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const updates = new Map([
  ['--pronunciation', { coreRevision: 24, voiceRevision: 7, catalogVersion: 60 }],
  ['--place', { coreRevision: 25, voiceRevision: 8, catalogVersion: 61 }],
]);
const update = updates.get(process.argv[2]);
const corrections = !!update;
const [inventory, ...directories] = process.argv.slice(corrections ? 3 : 2);
assert.ok(inventory && directories.length, 'Provide the Home inventory and candidate directories.');
void publishAdventureVoice(
  {
    chapterId: 'home',
    ...(update ?? { coreRevision: 24, voiceRevision: 6, catalogVersion: 59 }),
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
