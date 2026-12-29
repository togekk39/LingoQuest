import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import {
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  chapterMaterialRevision,
  parseChapterPack,
  parseCoursePack,
  sha256Hex,
  utf8Bytes,
  type ChapterPack,
  type ChapterLessonSource,
  type CourseLesson,
} from '@lingoquest/course-pack';
import { route } from '@lingoquest/offline-engine';
import { judgeAnswer } from '@lingoquest/contracts';
import * as courseSource from '../content/source/curriculum';
import { easternChapterLessons } from '../content/source/chapter-lessons-east';
import { westernChapterLessons } from '../content/source/chapter-lessons-west';
import { travelChallengePools as unpublishedChallenges } from '../content/source/travel-challenges';
import { chapterStory } from '../packages/offline-engine/src/chapter-story';
import { travelChallengePools } from '../packages/offline-engine/src/travel-challenge-pools';
import {
  chapter,
  travelLesson,
  travelPracticeSteps,
  travelStepVocabulary,
} from '../packages/offline-engine/src/travel-content';
import {
  formalDefinitions,
  reviewedHomeInstruction,
  reviewedHomeRequirements,
  reviewPrerequisites,
  teachingReferenceKey,
  textbookFormalReferences,
} from '../packages/offline-engine/src/learning-prerequisites';
import { inspectLearningIdentityClaims } from './learning-identities';
import {
  exerciseEvidenceTargets,
  buildLearningRegistry,
  canonicalLearningId,
} from '../packages/offline-engine/src/learning-registry';
import type { StoryDefinition } from '../packages/offline-engine/src/story';
import {
  checkPrerequisites,
  prerequisiteFileSchema,
  type CurriculumLesson,
} from '../packages/course-pack/src/prerequisites';
import { verifyReleaseAudit } from './audit-release-items';
import { travelPlacementItems } from '../packages/offline-engine/src/travel-placement-items';
import { inspectPublishedPrerequisites } from './published-prerequisites';
import { inspectOptionalPrerequisites } from './published-optional-prerequisites';
import { chapterAdventures, reviewedAdventure } from './chapter-adventures';
import { inspectAdventurePrerequisites } from './published-adventure-prerequisites';
import { inspectAdventureChallenges } from './published-adventure-challenges';
import { evaluateScenarioTurn, startScenario } from '../packages/offline-engine/src/scenario';
import { salvadorScenarioPaths } from '../content/source/salvador-scenario-review';
import { advanceTeamTurn, teamTurnReady } from '../packages/offline-engine/src/team-scenario';
import { lisbonScenarioPaths } from '../content/source/lisbon-scenario-review';
import { planTurnReady } from '../packages/offline-engine/src/plan-scenario';
import { miamiScenarioPaths } from '../content/source/miami-scenario-review';
import {
  advancePreparationTurn,
  preparationTurnReady,
} from '../packages/offline-engine/src/preparation-scenario';
import { cuscoScenarioPaths } from '../content/source/cusco-scenario-review';
import { hongKongScenarioPaths } from '../content/source/hong-kong-scenario-review';
import { hongKongTargets } from '../content/source/hong-kong-assessments';
import { hkForms } from '../content/source/hong-kong-lessons';
import {
  continueRouteScenario,
  routeTurnReady,
  type RouteScenarioState,
} from '../packages/offline-engine/src/route-scenario';
import type {
  TravelExerciseStep,
  TravelMission,
} from '../packages/offline-engine/src/travel-content';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFile(new URL(path, root), 'utf8');
const bands = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
const unitPattern = /^### `(lq-[a-z-]+)` · .+ \(`([a-z-]+)`, (Pre-A1|[AB][12])\)$/;
const lessonPattern = /^#### `(lq-[a-z-]+\.[a-z0-9-]+)` · \S.+$/;
const prerequisitePattern = /^`(lq-[a-z-]+\.[a-z0-9-]+):(form|l|s|r|w)`$/;
const firstLessonPattern = /`(lq-[a-z-]+\.[a-z0-9-]+)`/;

function tableCells(line: string) {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim());
}

function entries(cell: string) {
  return cell === '—' ? [] : cell.split(',').map((phrase) => phrase.trim());
}

function lexicalKey(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
}

function unique<T>(items: readonly T[], label: string) {
  assert.equal(new Set(items).size, items.length, 'Duplicate / Duplicado: ' + label);
}

const planLabels = {
  en: {
    unit: ['Story', 'Transfer'],
    lesson: [
      'Prerequisites',
      'New',
      'Review',
      'Form and patterns',
      'Guided practice',
      'L',
      'S',
      'R',
      'W',
    ],
  },
  es: {
    unit: ['Historia', 'Transferencia'],
    lesson: [
      'Requisitos',
      'Nuevo',
      'Repaso',
      'Forma y estructuras',
      'Práctica guiada',
      'L',
      'S',
      'R',
      'W',
    ],
  },
};

function fieldValues(lines: string[], labels: string[], id: string, list = false) {
  assert.equal(lines.length, labels.length, 'Plan fields / Campos del plan: ' + id);
  return labels.map((label, index) => {
    const prefix = (list ? '- ' : '') + '**' + label + '** · ';
    const line = lines[index];
    const value = line.slice(prefix.length).trim();
    assert.ok(
      line.startsWith(prefix) && value && value !== '-',
      'Plan field / Campo del plan: ' + id + ' → ' + label,
    );
    return value;
  });
}

function readPlan(text: string, locale: keyof typeof planLabels) {
  const units: { id: string; stop: string; band: string; lessonIds: string[] }[] = [];
  const taught = new Set<string>();
  const lessons = new Map<
    string,
    { prerequisites: string[]; newWords: string[]; review: string[] }
  >();

  const sections = text.split(/(?=^#{3,4} `lq-)/m).slice(1);
  for (const section of sections) {
    const [heading, ...body] = section.trimEnd().split(/\r?\n/);
    const fields = body.filter((line) => line.trim());
    const labels = planLabels[locale];
    const header = unitPattern.exec(heading);
    if (header) {
      const [, id, stop, band] = header;
      assert.ok(
        fieldValues(fields, labels.unit, id).every((value) => value !== '—'),
        'Missing scenario / Falta escenario: ' + id,
      );
      units.push({ id, stop, band, lessonIds: [] });
      continue;
    }

    const lesson = lessonPattern.exec(heading);
    assert.ok(lesson, 'Plan heading / Encabezado del plan: ' + heading);
    const [, id] = lesson;
    const unit = units.at(-1);
    assert.ok(unit && id.startsWith(unit.id + '.'), 'Lesson unit / Unidad de lección: ' + id);
    assert.ok(!lessons.has(id), 'Duplicate lesson / Lección duplicada: ' + id);
    const [requirements, newLexicon, reviewLexicon, ...practiceAndGoals] = fieldValues(
      fields,
      labels.lesson,
      id,
      true,
    );
    assert.ok(
      practiceAndGoals.every((goal) => goal !== '—'),
      'Missing practice or goal / Falta práctica u objetivo: ' + id,
    );

    const prerequisites = entries(requirements);
    unique(prerequisites, id);
    assert.ok(
      prerequisites.length || lessons.size === 0,
      'Missing prerequisite / Falta requisito: ' + id,
    );
    for (const reference of prerequisites) {
      const target = prerequisitePattern.exec(reference);
      assert.ok(
        target && lessons.has(target[1]),
        'Forward or unknown prerequisite / Requisito posterior o desconocido: ' +
          id +
          ' → ' +
          reference,
      );
    }
    const newWords = entries(newLexicon).map(lexicalKey);
    const review = entries(reviewLexicon).map(lexicalKey);
    unique([...newWords, ...review], id);
    for (const word of review)
      assert.ok(
        word && taught.has(word),
        'Review before teaching / Repaso antes de enseñanza: ' + id + ' → ' + word,
      );
    for (const word of newWords) {
      assert.ok(
        word && !taught.has(word),
        'Repeated introduction / Introducción repetida: ' + id + ' → ' + word,
      );
      taught.add(word);
    }
    unit.lessonIds.push(id);
    lessons.set(id, { prerequisites, newWords, review });
  }

  unique(
    units.map((unit) => unit.id),
    'unit IDs / IDs de unidad',
  );
  assert.ok(
    units.every((unit) => unit.lessonIds.length),
    'Empty unit / Unidad vacía',
  );
  assert.deepEqual(
    units.map((unit) => unit.stop).filter((stop, i, stops) => i === 0 || stops[i - 1] !== stop),
    route.map(({ id }) => id),
    'Route order and coverage / Orden y cobertura de la ruta',
  );
  for (const [index, unit] of units.entries()) {
    const stop = route.find(({ id }) => id === unit.stop)!;
    const allowed = stop.band === 'Desde cero' ? ['Pre-A1', 'A1'] : [stop.band];
    assert.ok(allowed.includes(unit.band), 'Stop level / Nivel de parada: ' + unit.id);
    assert.ok(
      index === 0 || bands.indexOf(unit.band) >= bands.indexOf(units[index - 1].band),
      'Level order / Orden de niveles: ' + unit.id,
    );
  }

  for (const band of bands) {
    const bandUnits = units.filter((unit) => unit.band === band);
    const bandLessons = bandUnits.flatMap((unit) => unit.lessonIds);
    const summaries = text.split(/\r?\n/).filter((line) => {
      if (!line.startsWith('|')) return false;
      const cells = tableCells(line);
      return cells.length === 4 && cells[0] === band;
    });
    assert.equal(summaries.length, 1, 'Level summary / Resumen por nivel: ' + band);
    const summary = tableCells(summaries[0]);
    assert.deepEqual(
      [Number(summary[1]), Number(summary[2]), firstLessonPattern.exec(summary[3])?.[1]],
      [bandUnits.length, bandLessons.length, bandLessons[0]],
      'Level counts or first lesson / Totales o primera lección: ' + band,
    );
  }
  return { units, lessons };
}

function counts<T>(rows: readonly T[], key: (row: T) => string) {
  const totals: Record<string, number> = {};
  for (const row of rows) {
    const name = key(row);
    totals[name] = (totals[name] ?? 0) + 1;
  }
  return totals;
}

function verifyScenarioAnswers({ scenario, steps }: TravelMission) {
  if (!scenario) return 0;
  if ('kind' in scenario && scenario.kind === 'route') return 0;
  if ('kind' in scenario && scenario.kind === 'preparation') {
    const paths = miamiScenarioPaths[scenario.id];
    assert.ok(paths?.length >= 2, scenario.id);
    const turns = steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'preparation'
        ? [step.scenarioTurn]
        : [],
    );
    let probes = 0;
    for (const path of paths) {
      let state = startScenario(scenario);
      let index = 0;
      for (const { input, person, outcome = 'target', repeat, reply } of path) {
        const turn = turns[index];
        assert.ok(turn, input);
        const result = evaluateScenarioTurn(scenario, state, turn, input, person);
        assert.equal(result.verdict.outcome, outcome, `${scenario.id}: ${input}`);
        if (reply) assert.equal(result.reply?.line.en, reply, input);
        if (outcome === 'target' || outcome === 'communication_only') {
          assert.ok(result.state && 'kind' in result.state && result.state.kind === 'preparation');
          state = result.state;
          if (!repeat) {
            assert.ok(preparationTurnReady(turn, state), input);
            index++;
            state = advancePreparationTurn(state, turns[index]?.intent === 'complete');
          }
        } else assert.equal(result.state, undefined, input);
        probes++;
      }
      assert.equal(index, turns.length, scenario.id);
      if (turns.at(-1)?.intent === 'confirm') assert.equal(state.phase, 'complete', scenario.id);
    }
    return probes;
  }
  if ('kind' in scenario && scenario.kind === 'team') {
    const paths = salvadorScenarioPaths[scenario.id];
    assert.ok(paths?.length, scenario.id);
    const turns = steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'team' ? [step.scenarioTurn] : [],
    );
    let probes = 0;
    for (const path of paths) {
      let state = startScenario(scenario);
      let index = 0;
      for (const { input, person, expected = 'target', reply, advance } of path) {
        const turn = turns[index];
        assert.ok(turn, input);
        const result = evaluateScenarioTurn(scenario, state, turn, input, person);
        assert.equal(result.verdict.outcome, expected, `${scenario.id}: ${input}`);
        if (reply) assert.equal(result.reply?.line.en, reply, input);
        if (expected === 'target' || expected === 'communication_only') {
          assert.ok(result.state && 'kind' in result.state && result.state.kind === 'team', input);
          state = result.state;
        } else assert.equal(result.state, undefined, input);
        if (advance) {
          assert.ok(teamTurnReady(turn, state), input);
          const advanced = advanceTeamTurn(scenario, turn, state);
          assert.ok(advanced, input);
          state = advanced;
          index++;
        }
        probes++;
      }
      assert.equal(index, turns.length);
      assert.equal(state.phase, 'complete', scenario.id);
    }
    return probes;
  }
  if ('kind' in scenario && scenario.kind === 'plan') {
    const paths = lisbonScenarioPaths[scenario.id];
    assert.ok(paths?.length, scenario.id);
    const turns = steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'plan' ? [step.scenarioTurn] : [],
    );
    let count = 0;
    for (const path of paths) {
      let state = startScenario(scenario);
      let index = 0;
      for (const { input, person, outcome = 'target', repeat } of path) {
        const turn = turns[index];
        assert.ok(turn, input);
        const result = evaluateScenarioTurn(scenario, state, turn, input, person);
        assert.equal(
          result.verdict.outcome,
          outcome,
          `${scenario.id}: ${input} · ${result.verdict.feedbackEs}`,
        );
        if (result.state) {
          assert.ok('kind' in result.state && result.state.kind === 'plan');
          if (outcome === 'context_mismatch')
            assert.deepEqual(result.state.confirmed, state.confirmed);
          state = result.state;
        }
        if (outcome === 'target' || outcome === 'communication_only') {
          assert.equal(planTurnReady(turn, scenario, state), !repeat, input);
          if (!repeat) index++;
        }
        count++;
      }
      assert.equal(index, turns.length, scenario.id);
      if (turns.at(-1)?.intent === 'notify') assert.equal(state.phase, 'complete', scenario.id);
    }
    return count;
  }
  if ('kind' in scenario) {
    const paths = cuscoScenarioPaths[scenario.id];
    assert.ok(paths?.length >= 2, scenario.id);
    const turns = steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn ? [step.scenarioTurn] : [],
    );
    let probes = 0;
    for (const path of paths) {
      let state: ReturnType<typeof startScenario> = startScenario(scenario);
      for (const { input, person, expected, reply } of path) {
        const result = evaluateScenarioTurn(scenario, state, turns[person ? 0 : 1], input, person);
        assert.equal(result.verdict.outcome, expected, `${scenario.id}: ${input}`);
        if (reply) assert.equal(result.reply?.line.en, reply, input);
        if (expected === 'target' || expected === 'communication_only') {
          assert.ok(result.state, input);
          state = result.state;
        } else {
          assert.equal(result.state, undefined, input);
        }
        probes++;
      }
      assert.equal(state.phase, 'complete', scenario.id);
    }
    return probes;
  }
  let state: ReturnType<typeof startScenario> = startScenario(scenario);
  let probes = 0;
  for (const step of steps) {
    if (step.type !== 'exercise' || !step.scenarioTurn) continue;
    const { exercise, scenarioTurn } = step;
    const cases = [
      ['target', exercise.acceptedAnswers],
      ['communication_only', exercise.communicationOnly?.answers ?? []],
      ['context_mismatch', exercise.contextMismatch?.answers ?? []],
      ['ungradable', [':::?']],
    ] as const;
    assert.ok(exercise.acceptedAnswers[0], step.id);
    for (const [expected, samples] of cases) {
      for (const answer of samples) {
        const result = evaluateScenarioTurn(scenario, state, scenarioTurn, answer);
        assert.equal(result.verdict.outcome, expected, `${step.id}: ${answer}`);
        assert.equal(
          !!result.state,
          expected === 'target' || expected === 'communication_only',
          step.id,
        );
        probes++;
      }
    }
    const result = evaluateScenarioTurn(scenario, state, scenarioTurn, exercise.acceptedAnswers[0]);
    assert.ok(result.state, step.id);
    state = result.state;
  }
  assert.equal(state.phase, 'complete', scenario.id);
  return probes;
}

function verifyHongKongRoutePaths(missions: readonly TravelMission[]) {
  for (const path of hongKongScenarioPaths) {
    let state: RouteScenarioState | undefined;
    for (const probe of path.steps) {
      const mission = missions.find(({ id }) => id === probe.missionId);
      const scenario = mission?.scenario;
      const step = mission?.steps.find(({ id }) => id === probe.stepId);
      assert.ok(scenario && 'kind' in scenario && scenario.kind === 'route', probe.missionId);
      assert.ok(step?.type === 'exercise' && step.scenarioTurn?.action === 'route', probe.stepId);
      if (state?.scenarioId !== scenario.id) {
        const fresh = startScenario(scenario);
        assert.ok('kind' in fresh && fresh.kind === 'route');
        state = state ? continueRouteScenario(scenario, fresh, state) : fresh;
      }
      const result = evaluateScenarioTurn(
        scenario,
        state,
        step.scenarioTurn,
        probe.input,
        'personId' in probe ? probe.personId : undefined,
      );
      assert.equal(result.verdict.outcome, 'target', `${probe.stepId}: ${probe.input}`);
      assert.ok(result.reply, probe.stepId);
      assert.ok(result.state && 'kind' in result.state && result.state.kind === 'route');
      state = result.state;
      if (step.scenarioTurn.intent !== 'inquire')
        assert.ok(routeTurnReady(scenario, step.scenarioTurn, state), probe.stepId);
    }
    assert.equal(state?.phase, 'complete');
    assert.equal(state.travelerId, path.travelerId);
    assert.equal(state.original?.routeId, path.originalRouteId);
    assert.equal(state.confirmed?.routeId, path.revisedRouteId);
    assert.equal(state.confirmed?.arrival, path.arrival);
    assert.deepEqual(state.sent?.plan, state.confirmed);
  }
  return hongKongScenarioPaths.reduce((total, path) => total + path.steps.length, 0);
}

function verifyHongKongRouteRepairs(
  missions: readonly TravelMission[],
  practice: readonly TravelExerciseStep[],
) {
  const exercises = missions.flatMap(({ steps }) =>
    steps.filter((step) => step.type === 'exercise'),
  );
  const written = ['grammar_production', 'writing'] as const;
  const repairs = [
    ['hong-kong-recommend', 'hong_kong_rank_fact', hkForms.routeRecommendation.id, ['writing']],
    ['hong-kong-recommend', 'hong_kong_rank_form', hkForms.superlative.id, written],
    ['hong-kong-give-directions', 'hong_kong_notice_fact', hkForms.directions.id, written],
    ['hong-kong-send-update', 'hong_kong_reason_order', hkForms.because.id, written],
  ] as const;
  for (const [id, error, targetId, dimensions] of repairs) {
    const source = exercises.find((step) => step.id === id);
    assert.ok(source?.scenarioTurn?.action === 'route', id);
    const errorTargets = source.scenarioTurn.errorTargets?.[error];
    assert.deepEqual(
      errorTargets,
      dimensions.map((dimension) => ({ targetId, dimension })),
      `${id} · ${error}: exact error scope`,
    );
    for (const dimension of dimensions) {
      const matches = (target: { targetId: string; dimension: string }) =>
        target.targetId === targetId && target.dimension === dimension;
      const candidates = practice.filter(
        ({ exercise, targets }) =>
          exercise.learning?.remediates?.includes(error) && targets?.some(matches),
      );
      const guided = candidates.find(({ exercise }) => exercise.learning?.guided);
      const confirmation = candidates.find(
        ({ exercise }) =>
          !exercise.learning?.guided &&
          exercise.learning?.contextId !== guided?.exercise.learning?.contextId &&
          exercise.learning?.contextId !== source.exercise.learning?.contextId,
      );
      assert.ok(guided && confirmation, `${id} · ${error} · ${dimension}`);
    }
  }
}

function verifyAdventure(
  pack: ChapterPack,
  authored: NonNullable<ReturnType<typeof chapterAdventures.get>>,
  studyLessons: readonly CourseLesson[],
  priorTeaching: ReadonlySet<string>,
) {
  const story = reviewedAdventure(authored.story);
  const label = `chapter=${pack.chapterId}`;
  assert.deepEqual(pack.story, JSON.parse(JSON.stringify(authored.story)), label);
  const externalAudio = new Set(pack.voicePack?.audioKeys);
  if (authored.productionVoice) assert.ok(pack.voicePack, label);
  else
    for (const phrase of authored.phrases)
      assert.ok(
        Object.hasOwn(pack.audio, phrase) || externalAudio.has(phrase),
        `${label} Missing audio / Falta audio: ${phrase}`,
      );
  const isHome = 'runtime' in story;
  const lessons = Object.fromEntries(
    [
      ...studyLessons,
      ...(pack.unit?.lessons ?? []),
      ...(isHome ? [story.runtime.lesson] : story.supportingLessons),
    ].map((lesson) => [lesson.id, lesson]),
  );
  const content = { lessons };
  const definitions = formalDefinitions(content, [], story.audit.definitions);
  // Immutable A1 packets have already passed their release-specific audits. Apply the
  // declaration check to new packets before combining definitions into a first-wins map.
  // Los paquetes inmutables de A1 ya pasaron las auditorías de su publicación. Comprueba
  // las declaraciones nuevas antes de combinarlas en un registro que conserva la primera definición.
  if (authored.productionVoice || chapterMaterialRevision(pack) >= 21) {
    const prior = new Map(
      [...formalDefinitions(content)].filter(([id]) => canonicalLearningId(id) === id),
    );
    for (const [id, entry] of chapterAdventures) {
      if (
        route.findIndex((stop) => stop.id === id) >=
        route.findIndex((stop) => stop.id === pack.chapterId)
      )
        continue;
      for (const definition of entry.story.audit.definitions)
        if (canonicalLearningId(definition.id) === definition.id && !prior.has(definition.id))
          prior.set(definition.id, definition);
    }
    for (const [id, definition] of buildLearningRegistry())
      if (canonicalLearningId(id) === id && !prior.has(id) && definition.kind !== 'speech') {
        const { kind } = definition;
        prior.set(id, { ...definition, kind, forms: [...definition.forms], examples: [] });
      }

    const declarations = authored.identityDeclarations ?? story.audit.definitions;
    const claims = story.chapter.missions.flatMap(({ vocabulary }) =>
      vocabulary.flatMap(({ teaches }) => teaches ?? []),
    );
    const issues = inspectLearningIdentityClaims([...prior.values(), ...declarations], claims);
    for (const definition of declarations)
      if (definition.id.startsWith('published.') && !prior.has(definition.id))
        issues.push(`${definition.id}: unregistered published identity`);
    assert.deepEqual(issues, [], issues.join('\n'));
  }
  const properNames = [
    ...story.adventure.npcs.map(({ name }) => name),
    ...(authored.properNames ?? []),
  ];
  const independentEntries =
    isHome ||
    [
      'miami',
      'new-york',
      'toronto',
      'london',
      'paris',
      'rome',
      'cairo',
      'singapore',
      'tokyo',
      'australia',
      'new-zealand',
      'kenya',
      'south-africa',
      'antarctica',
    ].includes(pack.chapterId);
  const hongKongReviewEntries = new Map([
    [hongKongTargets.compare.id, 'hong-kong-compare'],
    [hongKongTargets.rank.id, 'hong-kong-best-route'],
    [hkForms.threshold.id, 'hong-kong-best-route'],
    [hkForms.routeRecommendation.id, 'hong-kong-best-route'],
    [hongKongTargets.change.id, 'hong-kong-route-change'],
    [hkForms.directions.id, 'hong-kong-route-change'],
    [hkForms.because.id, 'hong-kong-route-change'],
    [hkForms.frontReason.id, 'hong-kong-route-change'],
    [hkForms.so.id, 'hong-kong-route-change'],
    [hongKongTargets.interview.id, 'hong-kong-volunteer'],
    [hkForms.past.id, 'hong-kong-volunteer'],
  ]);
  const audit = inspectAdventurePrerequisites({
    chapter: story.chapter,
    audit: story.audit,
    practice: story.practice,
    definitions,
    priorTeaching: !isHome && independentEntries ? new Set() : priorTeaching,
    properNames,
    independentEntries,
    ...([
      'toronto',
      'london',
      'paris',
      'rome',
      'cairo',
      'singapore',
      'tokyo',
      'australia',
      'new-zealand',
      'kenya',
      'south-africa',
      'antarctica',
    ].includes(pack.chapterId) && {
      practiceMission: (step: TravelExerciseStep) => {
        assert.ok(step.reviewMissionId, step.id);
        return step.reviewMissionId;
      },
    }),
    ...(pack.chapterId === 'new-york' && {
      practiceMission: ({ exercise }) => {
        const mission = hongKongReviewEntries.get(exercise.skillId);
        assert.ok(mission, `${exercise.id}: no study entry for ${exercise.skillId}`);
        return mission;
      },
    }),
  });
  assert.deepEqual(audit.issues, [], audit.issues.join('\n'));
  if (pack.chapterId === 'new-york')
    verifyHongKongRouteRepairs(story.chapter.missions, story.practice);
  const challengePools = !isHome
    ? story.challenges
    : {
        grammar_rush: [],
        cloze_battle: [],
        reading_quest: [],
      };

  const taught = new Set(audit.taught);
  for (const lesson of studyLessons)
    for (const stage of ['grammar', 'vocabulary'] as const)
      for (const reference of textbookFormalReferences(lesson, stage))
        taught.add(teachingReferenceKey(reference));
  const study = studyLessons.flatMap((lesson) =>
    lesson.exercises.flatMap((exercise) => {
      const requirements = reviewPrerequisites(content, lesson, exercise, taught, definitions);
      return !exercise.ungradable &&
        exercise.type !== 'reorder' &&
        requirements?.missing.length === 0
        ? [{ exercise, targets: exerciseEvidenceTargets(exercise, lesson.id) }]
        : [];
    }),
  );
  const challenges = inspectAdventureChallenges({
    chapterId: story.chapter.id,
    pools: challengePools,
    reviews: story.audit.challenges ?? {},
    definitions,
    taught,
    practice: [
      ...study,
      ...audit.independent.map(({ exercise, targets }) => ({ exercise, targets: targets ?? [] })),
    ],
    properNames,
  });
  assert.deepEqual(challenges.issues, [], challenges.issues.join('\n'));
  const practice = [
    ...story.chapter.missions.flatMap(({ steps }) =>
      steps.flatMap((step) => (step.type === 'exercise' ? [step.exercise] : [])),
    ),
    ...story.practice.map(({ exercise }) => exercise),
    ...Object.values(challengePools).flat(),
  ];
  unique(
    practice.map(({ id }) => id),
    `${label} Exercise IDs / IDs de ejercicios`,
  );
  const scenarioItems = new Set(
    story.chapter.missions.flatMap(({ steps }) =>
      steps.flatMap((step) =>
        step.type === 'exercise' && step.scenarioTurn ? [step.exercise.id] : [],
      ),
    ),
  );
  let probes = story.chapter.missions.reduce(
    (count, mission) => count + verifyScenarioAnswers(mission),
    0,
  );
  if (pack.chapterId === 'new-york') probes += verifyHongKongRoutePaths(story.chapter.missions);
  for (const exercise of practice) {
    if (scenarioItems.has(exercise.id)) continue;
    if (exercise.ungradable) {
      assert.equal(
        judgeAnswer(exercise, { text: 'I work in the morning.' }),
        'ungradable',
        exercise.id,
      );
      probes++;
      continue;
    }
    if (exercise.options) {
      for (const { id } of exercise.options) {
        assert.equal(
          judgeAnswer(exercise, { optionId: id }),
          id === exercise.correctOptionId ? 'target' : 'incorrect',
          exercise.id,
        );
        probes++;
      }
      continue;
    }
    if (exercise.spelling) {
      const name = 'María-José de la Cruz';
      assert.equal(
        judgeAnswer(exercise, { text: 'M-A-R-I-A J-O-S-E D-E L-A C-R-U-Z' }, name),
        'target',
        exercise.id,
      );
      assert.equal(
        judgeAnswer(exercise, { text: 'M-A-R-I-A J-O-S-E D-E L-A C-R-U-S' }, name),
        'incorrect',
        exercise.id,
      );
      probes += 2;
      continue;
    }
    assert.ok(exercise.acceptedAnswers.length, exercise.id);
    for (const text of exercise.acceptedAnswers) {
      assert.equal(judgeAnswer(exercise, { text }), 'target', exercise.id);
      probes++;
    }
    for (const text of exercise.communicationOnly?.answers ?? []) {
      assert.equal(judgeAnswer(exercise, { text }), 'communication_only', exercise.id);
      probes++;
    }
    for (const text of exercise.contextMismatch?.answers ?? []) {
      assert.equal(judgeAnswer(exercise, { text }), 'context_mismatch', `${exercise.id}: ${text}`);
      probes++;
    }
    assert.equal(judgeAnswer(exercise, { text: ':::' }), 'incorrect', exercise.id);
    probes++;
    assert.equal(
      judgeAnswer(exercise, { text: ':::?' }),
      exercise.answerIntent === 'statement' ? 'ungradable' : 'incorrect',
      exercise.id,
    );
    probes++;
  }
  console.log(
    `${label}: ${audit.teaching} reviewed instruction steps/pasos, ${audit.assessments} assessments/evaluaciones, ${challenges.items} challenge items/retos, ${probes} grading checks/pruebas.`,
  );
  return new Set([...priorTeaching, ...audit.taught]);
}

async function verifyPublishedContent(
  inventory: boolean,
  unitsByDestination: ReturnType<typeof readPlan>['units'],
  homeOnly = false,
) {
  const bundled = parseCoursePack(await read('apps/mobile/src/content/bundled-course.json'));
  const { units, lessons, ...activities } = bundled.payload;
  assert.deepEqual(
    { units, lessons, ...activities },
    JSON.parse(
      JSON.stringify({
        units: courseSource.units,
        lessons: courseSource.lessons,
        challengePools: courseSource.challengePools,
        challengeLevels: courseSource.challengeLevels,
        missions: courseSource.missions,
        speechDrills: courseSource.speechDrills,
        placementQuestions: courseSource.placementQuestions,
        contentStatus: courseSource.contentStatus,
        assets: [],
      }),
    ),
    'Bundle differs from authored sources / El paquete incluido difiere de las fuentes',
  );

  const chapterRoot = 'apps/mobile/public/chapter-packs/';
  const catalog = chapterCatalogSchema.parse(
    JSON.parse(await read(chapterRoot + CHAPTER_CATALOG_FILE)),
  );
  const authored: Record<string, ChapterLessonSource> = {
    ...westernChapterLessons,
    ...easternChapterLessons,
  };
  const stopIds = route.map(({ id }) => id).sort();
  assert.deepEqual(
    Object.keys(catalog.chapters).sort(),
    stopIds,
    'Catalog route / Ruta del catálogo',
  );
  assert.deepEqual(Object.keys(authored).sort(), stopIds, 'Authored route / Ruta de autoría');

  if (inventory) {
    const vocabulary = Object.values(lessons).flatMap((lesson) => lesson.vocabulary);
    const exercises = Object.values(lessons).flatMap((lesson) => lesson.exercises);
    console.log({
      version: bundled.manifest.version,
      units: units.length,
      lessons: Object.keys(lessons).length,
      vocabulary: counts(vocabulary, (word) => word.status),
      exercises: counts(exercises, (exercise) => exercise.type),
      evidence: counts(exercises, (exercise) => exercise.dimension),
      challenges: Object.fromEntries(
        Object.entries(activities.challengePools).map(([type, pool]) => [type, pool.length]),
      ),
      additionalAuthoredChallenges: Object.values(unpublishedChallenges).flat().length,
      originalPlacement: activities.placementQuestions.length,
      originalSpeechDrills: activities.speechDrills.length,
      originalMissions: activities.missions.length,
    });
    for (const unit of units) {
      console.log(unit.id, unit.cefr, unit.title);
      for (const { id } of unit.lessons) {
        const lesson = lessons[id];
        console.log(id, lesson.title, lesson.grammar.skillId, lesson.exercises.length);
      }
    }
  }

  const activeChapters = new Map<string, ChapterPack>();
  let priorTeaching: ReadonlySet<string> = new Set();
  const studyLessons: CourseLesson[] = [];
  const destinations = homeOnly ? route.filter(({ id }) => id === 'home') : route;
  for (const { id, unitId, storyPublished } of destinations) {
    const entry = catalog.chapters[id];
    const bytes = await read(chapterRoot + entry.revision + '/' + id + '.json');
    const pack = parseChapterPack(bytes, id);
    activeChapters.set(id, pack);
    assert.equal(sha256Hex(bytes), entry.sha256, id);
    assert.equal(utf8Bytes(bytes).length, entry.sizeBytes, id);
    assert.equal(pack.revision, entry.revision, id);

    const cards = [pack.lesson, ...pack.additionalLessons];
    const expected = authored[id];
    assert.deepEqual(
      cards,
      Array.isArray(expected) ? expected : [expected],
      'Chapter source / Fuente del capítulo: ' + id,
    );
    for (const card of cards) unique(card.question.options.map(lexicalKey), id + '/' + card.title);

    assert.equal(pack.unit?.id, unitId, 'Chapter unit / Unidad del capítulo: ' + id);
    if (unitId) {
      const unit = units.find((unit) => unit.id === unitId);
      assert.ok(unit, 'Unknown legacy unit / Unidad anterior desconocida: ' + unitId);
      studyLessons.push(...unit.lessons.map(({ id }) => lessons[id]));
      assert.deepEqual(
        pack.unit,
        {
          id: unit.id,
          titleEs: unit.titleEs,
          lessons: unit.lessons.map(({ id }) => lessons[id]),
        },
        'Chapter textbook copy / Copia del curso por capítulo: ' + id,
      );
    }
    const adventure = chapterAdventures.get(id);
    if (id !== chapter.id) assert.equal(!!adventure, !!storyPublished, id);
    if (adventure) {
      priorTeaching = verifyAdventure(pack, adventure, studyLessons, priorTeaching);
      const missionObjectives = adventure.story.chapter.missions.flatMap(
        ({ objectiveId, additionalObjectiveIds }) =>
          objectiveId ? [objectiveId, ...(additionalObjectiveIds ?? [])] : [],
      );
      if (id === 'london') {
        const ids = ['notices', 'conditions', 'confirm-info'].map(
          (suffix) => 'lq-london-disruptions.' + suffix,
        );
        assert.deepEqual(
          adventure.story.chapter.missions.map((m) => [
            m.objectiveId,
            ...(m.additionalObjectiveIds ?? []),
          ]),
          [[ids[0]], [ids[0]], [ids[1]], [ids[2]], ids],
        );
      }
      if (missionObjectives.length)
        assert.deepEqual(
          ([
            'london',
            'paris',
            'rome',
            'cairo',
            'singapore',
            'tokyo',
            'australia',
            'new-zealand',
            'kenya',
            'south-africa',
            'antarctica',
          ].includes(id)
            ? [...new Set(missionObjectives)]
            : missionObjectives
          ).sort(),
          unitsByDestination
            .filter(({ stop }) => stop === id)
            .flatMap(({ lessonIds }) => lessonIds)
            .sort(),
          `Chapter objective coverage / Cobertura de objetivos del capítulo: ${id}`,
        );
      if (id === chapter.id) {
        const foundation = reviewedAdventure(adventure.story);
        for (const { steps } of foundation.chapter.missions)
          for (const step of steps)
            if (step.type === 'teach')
              unique(
                step.examples.map(({ en, es }) => JSON.stringify([en, es])),
                step.id,
              );
        assert.deepEqual(
          [
            ...new Set(
              foundation.chapter.missions.map(({ foundationObjectiveId }) => foundationObjectiveId),
            ),
          ].sort(),
          unitsByDestination
            .filter(({ stop }) => stop === id)
            .flatMap(({ lessonIds }) => lessonIds)
            .sort(),
          'Home foundation objective coverage / Cobertura de objetivos de bases',
        );
        const home = adventure.story;
        assert.ok(
          home.chapter.reviewedHomeCore,
          'Home core prerequisites / Requisitos centrales de Casa',
        );
        for (const mission of home.chapter.missions.filter(({ optional }) => !optional))
          for (const step of mission.steps)
            if (step.type === 'exercise') assert.ok(reviewedHomeRequirements(step), step.id);
        for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
          const targetId = 'lex.letter.' + letter;
          const items = foundation.practice.filter(({ targets }) =>
            targets?.some((target) => target.targetId === targetId),
          );
          assert.ok(
            items.some(
              ({ audio, targets, exercise }) =>
                audio &&
                !exercise.learning?.guided &&
                targets?.some((target) => target.dimension === 'listening'),
            ),
            targetId + ' listening',
          );
          assert.ok(
            items.some(({ targets }) => targets?.some((target) => target.dimension === 'reading')),
            targetId + ' case recognition',
          );
          assert.ok(
            items.some(
              ({ audio, targets }) =>
                audio && targets?.some((target) => target.dimension === 'writing'),
            ),
            targetId + ' dictation',
          );
        }
        const definition: StoryDefinition = foundation.adventure;
        const encounterEntrances = new Set(
          [
            ...definition.dialogues.flatMap(({ choices }) => choices),
            ...definition.scenes.flatMap(({ hotspots }) => hotspots),
          ].flatMap(({ effects }) =>
            effects.flatMap((effect) => (effect.type === 'encounter' ? [effect.id] : [])),
          ),
        );
        for (const { id, optional } of foundation.chapter.missions) {
          assert.equal(
            optional,
            true,
            'Required foundation module / Módulo de bases obligatorio: ' + id,
          );
          assert.ok(
            foundation.adventure.encounters.some(
              (encounter) => encounter.missionId === id && encounterEntrances.has(encounter.id),
            ),
            'Missing Story entry / Falta acceso por la historia: ' + id,
          );
        }
        const reviewed = chapter.missions.flatMap((mission) =>
          mission.steps.flatMap((step) => [
            ...reviewedHomeInstruction(step),
            ...(step.type === 'teach'
              ? travelStepVocabulary(mission, step).flatMap(({ term }) =>
                  reviewedHomeInstruction(step, term),
                )
              : []),
          ]),
        );
        priorTeaching = new Set([...priorTeaching, ...reviewed.map(teachingReferenceKey)]);
      }
    } else assert.equal(pack.story, undefined, id);
    if (inventory)
      console.log(
        id,
        entry.revision,
        entry.sizeBytes,
        cards.map((card) => card.title),
        new Set([...Object.keys(pack.audio), ...(pack.voicePack?.audioKeys ?? [])]).size,
      );
  }
  if (homeOnly) {
    assert.ok(activeChapters.get('home')?.story?.runtime);
    console.log('Home curriculum verified / Currículo de Casa verificado');
    return;
  }
  await verifyReleaseAudit(bundled.payload, activeChapters);
  const prerequisiteCoverage = inspectPublishedPrerequisites({
    chapters: authored,
    lessons: units.flatMap((unit) => unit.lessons.map(({ id }) => lessons[id])),
    missions: chapter.missions,
    encounters: chapterStory.encounters,
    dialogues: chapterStory.dialogues,
    reviewSteps: travelPracticeSteps,
    reviewStarter: travelLesson.exercises[0],
  });
  assert.deepEqual(
    prerequisiteCoverage.issues,
    [],
    'Published paths / Rutas publicadas:\n' + prerequisiteCoverage.issues.join('\n'),
  );
  console.log('Published prerequisites / Requisitos publicados:', prerequisiteCoverage.statistics);
  const optionalCoverage = inspectOptionalPrerequisites({
    ...bundled.payload,
    homeChallengePools: travelChallengePools,
    homePlacementItems: travelPlacementItems,
    homeMissionIds: chapter.missions.map(({ id }) => id),
    instructionTrace: prerequisiteCoverage.instructionTrace,
  });
  assert.deepEqual(
    optionalCoverage.issues,
    [],
    'Optional assessment dependencies / Requisitos de evaluaciones opcionales:\n' +
      optionalCoverage.issues.join('\n'),
  );
  console.log('Optional assessments / Evaluaciones opcionales:', optionalCoverage.stats);
  if (inventory)
    console.log({
      homeMissions: chapter.missions.map((mission) => ({
        id: mission.id,
        vocabulary: mission.vocabulary.length,
        steps: counts(mission.steps, (step) => step.type),
      })),
      homeEncounters: chapterStory.encounters.length,
      homeReview: travelPracticeSteps.length,
      homePlacement: travelPlacementItems.length,
      homeChallengeItems: Object.values(travelChallengePools).map((items) => items.length),
    });
}

async function verifyPrerequisiteAnnotations(plan: ReturnType<typeof readPlan>) {
  const directory = new URL('content/source/prerequisites/', root);
  const names = (await readdir(directory)).filter((name) => name.endsWith('.json')).sort();
  assert.ok(names.length, 'No prerequisite annotations / Faltan anotaciones de requisitos');
  const files = await Promise.all(
    names.map(async (name) => {
      const data = await readFile(new URL(name, directory), 'utf8');
      try {
        return prerequisiteFileSchema.parse(JSON.parse(data));
      } catch (error) {
        throw new Error('content/source/prerequisites/' + name + '\n' + String(error));
      }
    }),
  );
  const curriculum = new Map<string, CurriculumLesson>();
  for (const unit of plan.units) {
    for (const id of unit.lessonIds)
      curriculum.set(id, { chapterId: unit.stop, order: curriculum.size });
  }
  const issues = checkPrerequisites(files, curriculum);
  if (issues.length) throw new Error(issues.join('\n'));
  const annotated = files.flatMap((file) => file.lessons);
  assert.ok(annotated.length, 'No annotated lessons / Faltan lecciones anotadas');
  console.log(
    'Prerequisites checked / Requisitos verificados: ' +
      annotated.length +
      '/' +
      plan.lessons.size +
      ' annotated lessons/lecciones anotadas, ' +
      annotated.reduce((count, lesson) => count + lesson.paths.length, 0) +
      ' paths/rutas.',
  );
}

async function main() {
  const [english, spanish] = await Promise.all([
    read('docs/curriculum/curriculum-master-plan.md'),
    read('docs/curriculum/curriculum-master-plan.es-419.md'),
  ]);
  const plan = readPlan(english, 'en');
  assert.deepEqual(
    readPlan(spanish, 'es'),
    plan,
    'Plan structure differs by locale / La estructura del plan difiere por idioma',
  );
  const inventory = process.argv.includes('--inventory');
  if (process.argv.includes('--chapter=home'))
    return verifyPublishedContent(inventory, plan.units, true);
  if (inventory) {
    const focalEntries = Object.fromEntries(
      bands.map((band) => [
        band,
        plan.units
          .filter((unit) => unit.band === band)
          .flatMap((unit) => unit.lessonIds)
          .reduce((total, id) => total + plan.lessons.get(id)!.newWords.length, 0),
      ]),
    );
    console.log('Planned focal entries / Entradas clave previstas:', focalEntries);
  }
  await verifyPrerequisiteAnnotations(plan);
  for (const chapterId of [
    'toronto',
    'london',
    'paris',
    'rome',
    'cairo',
    'singapore',
    'tokyo',
    'australia',
    'new-zealand',
    'kenya',
    'south-africa',
    'antarctica',
  ]) {
    const story = chapterAdventures.get(chapterId)!.story;
    assert.ok('supportingLessons' in story);
    for (const lesson of story.supportingLessons) {
      assert.deepEqual(
        {
          prerequisites: lesson.grammar.prerequisiteSkillIds.map((id) => '`' + id + '`'),
          newWords: lesson.vocabulary
            .filter((w) => w.status === 'new')
            .map((w) => lexicalKey(w.en)),
          review: lesson.vocabulary
            .filter((w) => w.status === 'review')
            .map((w) => lexicalKey(w.en)),
        },
        plan.lessons.get(lesson.id),
        lesson.id,
      );
    }
  }
  await verifyPublishedContent(inventory, plan.units);
  console.log(
    'Curriculum verified / Currículo verificado: ' +
      plan.units.length +
      ' units/unidades, ' +
      plan.lessons.size +
      ' lessons/lecciones, ' +
      route.length +
      ' stops/paradas.',
  );
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
