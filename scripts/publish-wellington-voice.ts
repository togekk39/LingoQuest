import assert from 'node:assert/strict';
import { publishAdventureVoice } from './publish-adventure-voice';

const [inventory, ...directories] = process.argv.slice(2);
assert.ok(
  inventory && directories.length,
  'Provide the Wellington inventory and candidate directories.',
);
void publishAdventureVoice(
  {
    chapterId: 'new-zealand',
    coreRevision: 7,
    voiceRevision: 4,
    catalogVersion: 53,
    qualityFile: 'PHASE_5D_WELLINGTON_VOICE_QUALITY.json',
    narratorCorrections: {
      'wellington-synthesis-guided': 'sam',
      'wellington-synthesis-confirm': 'luz',
      'wellington-synthesis-later': 'sam',
    },
    extendQualityReport: true,
    retainPreviousCore: true,
  },
  inventory,
  directories,
).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
