import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const updates = new Map([
  ['--pronunciation', { coreRevision: 24, voiceRevision: 7, catalogVersion: 60 }],
  ['--place', { coreRevision: 25, voiceRevision: 8, catalogVersion: 61 }],
  ['--goodbye', { coreRevision: 27, voiceRevision: 11, catalogVersion: 64 }],
]);
const update = updates.get(process.argv[2]);
const review = process.argv[2] === '--route-review';
const route = review || process.argv[2] === '--route';
const corrections = !!update;
const [inventory, ...directories] = process.argv.slice(corrections || route ? 3 : 2);
assert.ok(inventory && directories.length, 'Provide the Home inventory and candidate directories.');
void publishAdventureVoice(
  {
    chapterId: 'home',
    ...(route
      ? {
          coreRevision: review ? 27 : 26,
          voiceRevision: review ? 10 : 9,
          catalogVersion: review ? 63 : 62,
          priorQualityFiles: ['PHASE_6B_HOME_VOICE_QUALITY.json'],
        }
      : (update ?? { coreRevision: 24, voiceRevision: 6, catalogVersion: 59 })),
    replaceTeachingExamples: corrections,
    extendQualityReport: corrections || review,
    retainPreviousCore: true,
    qualityFile: route ? 'PHASE_6C_HOME_VOICE_QUALITY.json' : 'PHASE_6B_HOME_VOICE_QUALITY.json',
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
