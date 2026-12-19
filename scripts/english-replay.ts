import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { judgeAnswer } from '@lingoquest/contracts';
import { CHAPTER_CATALOG_FILE, parseChapterPack } from '@lingoquest/course-pack';
import type { TravelStep, TravelExerciseStep } from '../packages/offline-engine/src/travel-content';
import { assessRisk } from '../packages/offline-engine/src/risk-assessment';
import { assessGallery } from '../packages/offline-engine/src/gallery-assessment';
import { assessTransport } from '../packages/offline-engine/src/transport-assessment';
import { rpgAnswerTargets } from '../packages/offline-engine/src/rpg-answer-evidence';
import { storyReplyIndex } from '../packages/offline-engine/src/transport';
const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, root), 'utf8');
const catalog = JSON.parse(read(CHAPTER_CATALOG_FILE)).chapters;
function tasks(id: string) {
  const story = parseChapterPack(read(catalog[id].revision + '/' + id + '.json'), id).story!;
  return (
    [...story.chapter.missions.flatMap((m) => m.steps), ...story.practice] as TravelStep[]
  ).filter((s): s is TravelExerciseStep => s.type === 'exercise');
}
function compare(id: string) {
  const rows = [];
  for (const step of tasks(id)) {
    const ex = step.exercise;
    if (ex.options || ex.type !== 'short_text' || ex.ungradable) continue;
    const examples = new Set([
      ...ex.acceptedAnswers,
      ...(ex.communicationOnly?.answers ?? []),
      ...(ex.contextMismatch?.answers ?? []),
      'I need more information.',
      ex.acceptedAnswers[0] + ' That is not true.',
    ]);
    for (const text of examples) {
      const answer = { text };
      const verdict = step.galleryTurn
        ? assessGallery(step, answer)
        : step.journeyTurn
          ? assessTransport(step, answer)
          : step.riskTurn
            ? assessRisk(step, answer)
            : undefined;
      const outcome = verdict?.outcome ?? judgeAnswer(ex, answer);
      const targets = verdict?.targets ?? rpgAnswerTargets(step, answer, outcome, verdict?.error);
      rows.push([step.id, text, outcome, verdict?.error, targets, storyReplyIndex(step, text)]);
    }
  }
  const digest = createHash('sha256').update(JSON.stringify(rows)).digest('hex');
  console.log(id, rows.length, digest);
  if (process.argv.includes('--verbose')) for (const row of rows) console.log(JSON.stringify(row));
}
for (const id of ['mexico', 'chile', 'london', 'tokyo', 'australia']) compare(id);
if (process.argv.includes('--bench')) {
  const items = new Map(tasks('australia').map((s) => [s.id, s]));
  const rows = read('../../../../packages/offline-engine/test/sydney-foundation.tsv')
    .trimEnd()
    .split('\n')
    .slice(1)
    .filter((row) => !row.startsWith('H'))
    .map((row) => {
      const [id, , key, , , , raw] = row.split('\t');
      return { id, step: items.get(key)!, answer: { text: JSON.parse(raw) as string } };
    });
  const sample: number[] = [],
    large: number[] = [];
  for (let pass = 0; pass < 4; pass++)
    for (const { step, answer } of rows) {
      const start = performance.now();
      assessRisk(step, answer);
      const ms = performance.now() - start;
      if (pass) sample.push(ms);
    }
  for (let pass = 0; pass < 60; pass++)
    for (const { step, answer } of rows.slice(-2)) {
      const start = performance.now();
      assessRisk(step, answer);
      large.push(performance.now() - start);
    }
  for (const values of [sample, large]) {
    values.sort((a, b) => a - b);
    console.log('assessRisk (ms)', {
      n: values.length,
      median: values[Math.ceil(values.length / 2) - 1],
      p95: values[Math.ceil(values.length * 0.95) - 1],
    });
  }
}
