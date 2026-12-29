import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { judgeAnswer, type Answer, type AnswerOutcome } from '@lingoquest/contracts';
import {
  canonicalStringify,
  chapterCatalogSchema,
  parseChapterPack,
  parseCoursePack,
  sha256Hex,
  type ChapterPack,
  type CoursePayload,
} from '@lingoquest/course-pack';
import {
  emptyStory,
  readStory,
  updateStory,
  upgradeStory,
  type StoryDefinition,
} from '../packages/offline-engine/src/story';
import { upgradeTravelCheckpoints, type TravelState } from '../packages/offline-engine/src/travel';
import type {
  TravelChapter,
  TravelExerciseStep,
} from '../packages/offline-engine/src/travel-content';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFile(new URL(path, root), 'utf8');
const legacyCatalog = 'apps/mobile/public/chapter-packs/catalog.json';
const phase5bCatalog = 'apps/mobile/public/chapter-packs/catalog-v2.json';
const legacyCourse = 'content/releases/lingoquest-es419-enus-a1a2-2.1.0.lqp.json';
const auditIndex = new URL('docs/PHASE_5B_CONTENT_AUDIT.items.tsv', root);

function verifyAnswerKeys(course: CoursePayload, home: ChapterPack) {
  const runtime = home.story?.runtime;
  assert.ok(runtime, 'Missing Home runtime / Falta el contenido de Home');
  const homeExercises = [
    ...runtime.lesson.exercises,
    ...runtime.placement.map(({ exercise }) => exercise),
    ...Object.values(runtime.challenges).flat(),
  ].map((exercise) => exercise as ChapterPackExercise);
  const all = [
    ...Object.values(course.lessons).flatMap(({ exercises }) => exercises),
    ...Object.values(course.challengePools).flat(),
    ...course.placementQuestions,
    ...homeExercises,
  ];
  let probes = 0;
  for (const exercise of all) {
    const check = (answer: Answer, expected: AnswerOutcome) => {
      assert.equal(
        judgeAnswer(exercise, answer),
        expected,
        exercise.id + ' ' + JSON.stringify(answer),
      );
      probes++;
    };
    if (exercise.ungradable) {
      check({ text: 'A guess.' }, 'ungradable');
      continue;
    }
    if (exercise.introduction) {
      check({ text: 'Hi! I’m María-José de la Cruz.' }, 'target');
      check({ text: 'Hi! I are María-José de la Cruz.' }, 'incorrect');
      continue;
    }
    if (exercise.type === 'matching') {
      const matches = Object.fromEntries(exercise.matchingPairs!.map(({ id }) => [id, id]));
      check({ matches }, 'target');
      check({ matches: {} }, 'incorrect');
      continue;
    }
    if (exercise.options) {
      for (const { id } of exercise.options)
        check({ optionId: id }, id === exercise.correctOptionId ? 'target' : 'incorrect');
      continue;
    }
    for (const text of exercise.acceptedAnswers) check({ text }, 'target');
    for (const text of exercise.communicationOnly?.answers ?? [])
      check({ text }, 'communication_only');
    check({ text: ':::?' }, 'incorrect');
  }
  console.log(
    `Answer keys / Claves de respuesta: ${all.length} items/ítems, ${probes} checks/pruebas.`,
  );
}

type ChapterPackExercise = Parameters<typeof judgeAnswer>[0] & { id: string };

function auditItems(course: CoursePayload, chapters: Map<string, ChapterPack>) {
  const items = new Map<string, { section: string; id: string; serialized: string }>();
  const add = (section: string, id: string, value: unknown) => {
    const key = `${section}\t${id}`;
    assert.ok(!items.has(key), 'Duplicate audit item / Ítem de auditoría duplicado: ' + key);
    items.set(key, { section, id, serialized: canonicalStringify(value) });
  };

  for (const unit of course.units) {
    add('course-unit', unit.id, unit);
    for (const { id } of unit.lessons) {
      const { exercises, ...lesson } = course.lessons[id];
      add('course-lesson', id, lesson);
      exercises.forEach((exercise) => add('course-exercise', exercise.id, exercise));
    }
  }
  for (const [mode, exercises] of Object.entries(course.challengePools))
    exercises.forEach((exercise) => add('course-challenge', `${mode}/${exercise.id}`, exercise));
  for (const level of course.challengeLevels) add('challenge-level', String(level.level), level);
  for (const exercise of course.placementQuestions) add('course-placement', exercise.id, exercise);
  for (const drill of course.speechDrills) add('course-speaking', drill.id, drill);
  for (const mission of course.missions)
    for (const step of mission.steps) add('course-mission', `${mission.id}/${step.id}`, step);

  for (const [id, chapter] of chapters) {
    // The additional Mexico cards are audited in Phase 5D.
    // Las fichas adicionales de México se auditan en la fase 5D.
    const cards =
      id === 'mexico' ? [chapter.lesson] : [chapter.lesson, ...chapter.additionalLessons];
    for (const [offset, card] of cards.entries()) {
      const ref = `${id}/${offset + 1}`;
      const { question, model, practiceEs, ...teaching } = card;
      add('travel-card', ref, teaching);
      add('travel-question', ref, question);
      add('travel-practice-model', ref, { practiceEs, model });
    }
    if (!chapter.story?.runtime) continue;

    const home = chapter.story.chapter as unknown as TravelChapter;
    for (const mission of home.missions) {
      const { steps, ...teaching } = mission;
      add('home-mission', mission.id, teaching);
      for (const step of steps) add('home-step', `${mission.id}/${step.id}`, step);
    }
    const adventure = chapter.story.adventure as unknown as StoryDefinition;
    for (const dialogue of adventure.dialogues) {
      const { choices, ...line } = dialogue;
      add('home-dialogue', dialogue.id, line);
      for (const choice of choices) add('home-choice', `${dialogue.id}/${choice.id}`, choice);
    }
    for (const scene of adventure.scenes) {
      add('home-scene', scene.id, scene);
      assert.equal(
        new Set(scene.hotspots.map(({ id }) => id)).size,
        scene.hotspots.length,
        scene.id,
      );
    }
    for (const encounter of adventure.encounters) add('home-encounter', encounter.id, encounter);
    for (const quest of adventure.quests) add('home-quest', quest.id, quest);
    for (const npc of adventure.npcs) add('home-character', npc.id, npc);
    for (const item of adventure.items) add('home-item', item.id, item);
    for (const step of chapter.story.practice as TravelExerciseStep[])
      add('home-adaptive-review', step.exercise.id, step);
    const { placement, challenges, lesson } = chapter.story.runtime;
    const runtimeExerciseIds = new Set(lesson.exercises.map(({ id }) => id));
    assert.equal(runtimeExerciseIds.size, lesson.exercises.length, 'Duplicate Home exercise IDs');
    const starter = lesson.exercises.find(({ id }) => id === 'travel_quick_hello');
    assert.ok(starter, 'Missing guided Home starter / Falta el inicio guiado');
    add('home-review-starter', starter.id, starter);
    for (const item of placement) add('home-placement', item.exercise.id, item);
    for (const [mode, exercises] of Object.entries(challenges))
      exercises.forEach((exercise) => add('home-challenge', `${mode}/${exercise.id}`, exercise));
  }
  return items;
}

async function readCatalogChapters(path: string) {
  const catalog = chapterCatalogSchema.parse(JSON.parse(await read(path)));
  const chapters = new Map<string, ChapterPack>();
  for (const [id, { revision, sha256 }] of Object.entries(catalog.chapters)) {
    const bytes = await read(`apps/mobile/public/chapter-packs/${revision}/${id}.json`);
    assert.equal(
      sha256Hex(bytes),
      sha256,
      'Historical chapter checksum / Suma del capítulo histórico: ' + id,
    );
    chapters.set(id, parseChapterPack(bytes, id));
  }
  return chapters;
}

// Replay the released opening. Each old checkpoint must reach the lesson with its history intact.
// Recorre el inicio publicado. Cada punto guardado debe abrir la lección y conservar el historial.
function verifyPlazaMigration(previous: StoryDefinition, current: StoryDefinition) {
  const successors = new Map<string, string>();
  const context = { completedMissions: [], clearedMissions: [] };
  const saved = emptyStory(previous);
  updateStory(previous, saved, context, {
    action: 'interact',
    hotspotId: 'plaza-sam',
    turn: saved.turn,
  });
  for (const [dialogueId, choiceId] of [
    ['sam-introduction', 'greet-sam-in-english'],
    ['sam-introduces-luz', 'greet-luz-in-english'],
    ['luz-meets-traveler', 'reply-to-luz'],
    ['luz-replies-to-traveler', 'continue-opening-with-sam'],
    ['sam-asks-name', 'introduce-yourself'],
  ]) {
    assert.equal(saved.dialogueId, dialogueId);
    const resumed = structuredClone(saved);
    upgradeStory(current, resumed);
    assert.deepEqual(resumed.choices, saved.choices);
    const entry = dialogueId === 'sam-introduction' ? dialogueId : 'sam-asks-name';
    const { dialogue } = readStory(current, resumed, context);
    assert.equal(dialogue?.id, entry, dialogueId);
    assert.ok(
      dialogue.choices.some(({ id }) => id === 'introduce-yourself'),
      dialogueId,
    );
    updateStory(current, resumed, context, {
      action: 'choose',
      turn: resumed.turn,
      choiceId: 'introduce-yourself',
    });
    assert.equal(resumed.encounterId, 'greet-sam');
    assert.equal(resumed.quests['meet-sam']?.status, 'active');
    assert.equal(resumed.inventory['bus-ticket'], undefined);
    assert.equal(resumed.events['greeted-sam'], undefined);
    updateStory(previous, saved, context, { action: 'choose', turn: saved.turn, choiceId });
    assert.deepEqual(saved.choices.at(-1), { dialogueId, choiceId });
    if (dialogueId !== entry)
      successors.set('home-dialogue\t' + dialogueId, 'home-dialogue\t' + entry);
    if (choiceId !== 'introduce-yourself')
      successors.set(
        `home-choice\t${dialogueId}/${choiceId}`,
        `home-choice\t${entry}/introduce-yourself`,
      );
  }
  assert.equal(saved.encounterId, 'greet-sam');
  return successors;
}

// Resolve split instruction through the real checkpoint upgrader before accepting a successor ID.
// Verifica la migración real de cada lección dividida antes de aceptar su nuevo identificador.
function verifyRouteMigration(previous: TravelChapter, current: TravelChapter) {
  const successors = new Map<string, string>();
  for (const [missionId, oldId, entry] of [
    ['bus', 'bus_teach', 'bus_vehicle'],
    ['bag', 'bag_teach', 'bag_object'],
  ] as const) {
    const old = previous.missions.find((m) => m.id === missionId);
    const mission = current.missions.find((m) => m.id === missionId);
    assert.ok(old && mission);
    const step = old.steps.findIndex((s) => s.id === oldId);
    assert.equal(old.steps[step]?.type, 'teach', oldId);
    const start = mission.steps.findIndex((s) => s.id === entry);
    assert.equal(mission.steps[start]?.type, 'teach', entry);
    for (const { term } of old.vocabulary)
      assert.ok(
        mission.steps
          .slice(start)
          .some((s) => s.type === 'teach' && s.examples.some((e) => e.en === term)),
        term,
      );
    for (const stepId of [undefined, oldId]) {
      const saved: TravelState = {
        completed: { hello: '2026-01-01T00:00:00.000Z' },
        stamps: {},
        active: {
          missionId,
          step,
          stepId,
          token: 'saved-route',
          contentRevision: previous.revision,
          answer: { text: 'old' },
          hint: true,
          transcript: false,
          finished: false,
        },
      };
      upgradeTravelCheckpoints(saved, current, () => 'resumed-route');
      assert.equal(saved.active?.contentRevision, current.revision);
      assert.equal(saved.active?.stepId, entry);
      assert.equal(saved.active?.step, start);
      assert.deepEqual(saved.active?.answer, {});
      assert.equal(saved.active?.hint, false);
      assert.deepEqual(saved.completed, { hello: '2026-01-01T00:00:00.000Z' });
    }
    successors.set(
      'home-step\t' + missionId + '/' + oldId,
      'home-step\t' + missionId + '/' + entry,
    );
  }
  return successors;
}

export async function verifyReleaseAudit(course: CoursePayload, current: Map<string, ChapterPack>) {
  const [legacyChapters, phase5bChapters] = await Promise.all([
    readCatalogChapters(legacyCatalog),
    readCatalogChapters(phase5bCatalog),
  ]);
  const baseline = auditItems(parseCoursePack(await read(legacyCourse)).payload, legacyChapters);
  const phase5b = auditItems(course, phase5bChapters);
  const active = auditItems(course, current);
  const home = current.get('home');
  assert.ok(home, 'Missing Home chapter / Falta el capítulo inicial');
  verifyAnswerKeys(course, home);
  for (const key of baseline.keys()) {
    assert.ok(phase5b.has(key), 'Archived ID was removed / Se eliminó un ID histórico: ' + key);
  }
  const previousStory = phase5bChapters.get('home')?.story?.adventure;
  assert.ok(previousStory && home.story);
  const successors = verifyPlazaMigration(
    previousStory as unknown as StoryDefinition,
    home.story.adventure as unknown as StoryDefinition,
  );
  const previousChapter = phase5bChapters.get('home')?.story?.chapter;
  assert.ok(previousChapter);
  for (const [key, successor] of verifyRouteMigration(
    previousChapter as unknown as TravelChapter,
    home.story.chapter as unknown as TravelChapter,
  ))
    successors.set(key, successor);
  for (const key of phase5b.keys()) {
    assert.ok(
      active.has(successors.get(key) ?? key),
      'Released ID was removed / Se eliminó un ID publicado: ' + key,
    );
  }
  const audited = new Map([...baseline, ...phase5b]);
  const rows = [
    'section\tid\tchange\tbaseline_sha256\tphase_5b_sha256\tbaseline_content\tphase_5b_content',
  ];
  let changed = 0;
  for (const [key, { section, id }] of audited) {
    const before = baseline.get(key)?.serialized;
    const after = phase5b.get(key)!.serialized;
    const change = before === after ? 'retained' : !before ? 'added' : 'revised';
    if (change !== 'retained') changed++;
    rows.push(
      [
        section,
        id,
        change,
        before ? sha256Hex(before) : '',
        sha256Hex(after),
        change === 'revised' ? before : 'null',
        change === 'retained' ? 'null' : after,
      ].join('\t'),
    );
  }
  const expected = rows.join('\n') + '\n';
  if (process.argv.includes('--write-audit-index')) await writeFile(auditIndex, expected);
  assert.ok(
    (await readFile(auditIndex, 'utf8')) === expected,
    'Stale item audit index / Índice de auditoría desactualizado. npm run curriculum:verify -- --write-audit-index',
  );
  console.log(
    `Phase 5B release audit / Auditoría de publicación de fase 5B: ${phase5b.size} tracked items/ítems, ${changed} changes/cambios.`,
  );
}
