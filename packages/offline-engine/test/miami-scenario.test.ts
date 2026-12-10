import assert from 'node:assert/strict';
import test from 'node:test';
import type { ExperienceScenarioDefinition, ExperienceScenarioTurn } from '@lingoquest/course-pack';
import { scenarioDefinitionSchema, validExperienceTurns } from '@lingoquest/course-pack';
import {
  miamiAlternateExperiencePath,
  miamiAlternatePreparationPath,
  miamiScenarioPaths,
  type MiamiScenarioProbe,
} from '../../../content/source/miami-scenario-review';
import {
  experienceTurn,
  miamiExperiences,
  miamiPhoto,
  miamiPreparation,
  miamiScenarioGroups as groups,
  miamiTransfer,
} from '../../../content/source/miami-scenarios';
import {
  continueExperienceScenario,
  experienceScenarioPhrases,
  experienceScenarioStateSchema,
  experienceTurnReady,
  type ExperienceScenarioState,
} from '../src/experience-scenario';
import { evaluateScenarioTurn, startScenario, type ScenarioEvaluation } from '../src/scenario';
import { emptyTravel, travelStateSchema, updateTravel, type TravelOperation } from '../src/travel';
import type { TravelChapter } from '../src/travel-content';

const experienceTurns = [
  experienceTurn(groups.experiences, 'ever'),
  experienceTurn(groups.experienceActivity),
];
const photoTurns = [
  experienceTurn(groups.photoAsk, 'when-past'),
  experienceTurn(groups.photoRecord, 'when-past', 'writing'),
];
const preparationTurns = [
  experienceTurn(groups.prepCheck, 'ready'),
  experienceTurn(groups.prepCommit),
  experienceTurn(groups.prepAdjust),
  experienceTurn(groups.prepComplete, 'ready', 'writing'),
  experienceTurn(groups.prepConfirm),
];
const transferTurns = [
  experienceTurn(groups.transferExperience, 'ever'),
  experienceTurn(groups.transferDetail, 'when-past'),
  experienceTurn(groups.transferCheck, 'ready'),
  experienceTurn(groups.transferCommit),
  experienceTurn(groups.transferComplete, 'ready', 'writing'),
  experienceTurn(groups.transferConfirm),
];

function play(
  definition: ExperienceScenarioDefinition,
  turns: ExperienceScenarioTurn[],
  path = miamiScenarioPaths[definition.id],
) {
  assert.deepEqual(scenarioDefinitionSchema.parse(definition), definition);
  assert.ok(validExperienceTurns(definition, turns), definition.id);
  assert.equal(turns.length, path.length);
  let state = startScenario(definition);
  const recordingCues = experienceScenarioPhrases(definition);
  for (const [index, probes] of path.entries()) {
    const turn = turns[index];
    for (const { input, person, outcome, repeat, reply } of probes) {
      const result = evaluateScenarioTurn(definition, state, turn, input, person);
      assert.equal(result.verdict.outcome, outcome ?? 'target', input);
      if (outcome === 'communication_only') assert.deepEqual(result.verdict.targets, []);
      assert.equal(result.reply?.line.en, reply);
      assert.ok(
        recordingCues.some(
          ({ speaker, line }) => speaker === result.reply?.speaker && line.en === reply,
        ),
      );
      assert.ok(result.state, input);
      state = experienceScenarioStateSchema.parse(JSON.parse(JSON.stringify(result.state)));
      assert.equal(experienceTurnReady(turn, state), !repeat, input);
    }
  }
  return state;
}

test('Miami reveals fixed facts in either order and remembers the two exchange choices', () => {
  const kimFirst = play(miamiExperiences, experienceTurns);
  const nicoFirst = play(miamiExperiences, experienceTurns, miamiAlternateExperiencePath);
  assert.deepEqual(
    kimFirst.notes.map(({ id }) => id),
    ['kim-museum', 'nico-train', 'choose-kim-photo'],
  );
  assert.deepEqual(
    nicoFirst.notes.map(({ id }) => id),
    ['nico-train', 'kim-museum', 'choose-nico-train'],
  );
  assert.equal(
    continueExperienceScenario(miamiPhoto, startScenario(miamiPhoto), {
      [miamiExperiences.id]: nicoFirst,
    }).notes.at(-1)?.id,
    'choose-nico-train',
  );
  const photo = play(miamiPhoto, photoTurns);
  assert.deepEqual(
    photo.notes.filter(({ kind }) => kind === 'record').map(({ label }) => label.en),
    ['Last May · Kim · photo of Biscayne Bay', 'Last June · Nico · airport train'],
  );
});

test('Miami preparation preserves optional printing and supports alternative confirmed assignments', () => {
  const first = play(miamiPreparation, preparationTurns);
  const second = play(miamiPreparation, preparationTurns, miamiAlternatePreparationPath);
  assert.equal(first.phase, 'complete');
  assert.equal(second.phase, 'complete');
  assert.deepEqual(first.work, [
    { taskId: 'bag', owner: 'kim', status: 'done' },
    { taskId: 'mobile-tickets', owner: 'nico', status: 'done' },
    { taskId: 'printed-tickets', owner: 'nico', status: 'pending' },
    { taskId: 'passports', owner: 'player', status: 'done' },
    { taskId: 'folder', owner: 'kim', status: 'done' },
  ]);
  assert.deepEqual(second.work.slice(-2), [
    { taskId: 'passports', owner: 'nico', status: 'done' },
    { taskId: 'folder', owner: 'player', status: 'done' },
  ]);
  const transfer = play(miamiTransfer, transferTurns);
  assert.equal(transfer.phase, 'complete');
  assert.deepEqual(
    transfer.work.map(({ taskId }) => taskId),
    ['food', 'water', 'blanket'],
  );
  assert.match(transfer.notes[1].label.en, /last April/);
});

test('Miami rejects wrong context or complete-looking text without changing previous facts', () => {
  const evergreen = startScenario(miamiExperiences);
  const wrongContact = evaluateScenarioTurn(
    miamiExperiences,
    evergreen,
    experienceTurns[0],
    'Have you ever taken the train to the airport?',
    'kim',
  );
  assert.equal(wrongContact.verdict.error, 'miami_fact');
  assert.equal(wrongContact.state, undefined);
  const formError = evaluateScenarioTurn(
    miamiExperiences,
    evergreen,
    experienceTurns[0],
    'Have you ever took the train to the airport?',
    'nico',
  );
  assert.equal(formError.verdict.error, 'perfect_participle');
  assert.equal(formError.state, undefined);
  assert.deepEqual(formError.verdict.targets, experienceTurns[0].targets);

  const photos = startScenario(miamiPhoto);
  const asked = evaluateScenarioTurn(
    miamiPhoto,
    photos,
    photoTurns[0],
    'When did you take it?',
    'kim',
  );
  assert.match(asked.reply!.line.en, /last May/);
  assert.ok(asked.state);
  for (const [input, error] of [
    ['Kim took the photo last June.', 'miami_fact'],
    ['Nico took the photo last May.', 'miami_fact'],
    ['Kim has taken the photo last May.', 'perfect_finished_time'],
    ["Kim took the photo last May. She didn't take it.", 'miami_fact'],
  ]) {
    const result: ScenarioEvaluation<ExperienceScenarioState> = evaluateScenarioTurn(
      miamiPhoto,
      asked.state,
      photoTurns[1],
      input,
    );
    assert.equal(result.verdict.error, error, input);
    assert.equal(result.state, undefined, input);
  }
  const ready = startScenario(miamiPreparation);
  const checked = evaluateScenarioTurn(
    miamiPreparation,
    ready,
    preparationTurns[0],
    'Have you checked the passports yet?',
    'kim',
  );
  assert.ok(checked.state);
  assert.deepEqual(checked.state.work, ready.work);
  assert.match(checked.reply!.line.en, /haven't checked/);
  const promised = evaluateScenarioTurn(
    miamiPreparation,
    checked.state,
    preparationTurns[1],
    "I'll check the passports.",
  );
  assert.ok(promised.state);
  assert.deepEqual(promised.state.work.at(-2), {
    taskId: 'passports',
    owner: 'player',
    status: 'promised',
  });
  const duplicate = evaluateScenarioTurn(
    miamiPreparation,
    promised.state,
    preparationTurns[1],
    'I will check the passports.',
  );
  assert.equal(duplicate.state, undefined);
  assert.equal(duplicate.verdict.outcome, 'communication_only');
  assert.equal(duplicate.verdict.duplicate, true);
  assert.equal(duplicate.verdict.targets, undefined);
  for (const input of [
    "I haven't checked the passports yet.",
    "I'll check the passports.",
    'I have checked the tickets.',
    'Kim has checked the passports.',
    "I've checked the passports, but I haven't checked them yet.",
  ]) {
    const result: ScenarioEvaluation<ExperienceScenarioState> = evaluateScenarioTurn(
      miamiPreparation,
      promised.state,
      preparationTurns[3],
      input,
    );
    assert.equal(result.verdict.error, 'miami_preparation', input);
    assert.equal(result.state, undefined);
  }
  const tooSoon = evaluateScenarioTurn(
    miamiPreparation,
    promised.state,
    preparationTurns[4],
    'We are ready to go.',
  );
  assert.equal(tooSoon.verdict.error, 'miami_preparation');
  assert.equal(tooSoon.state, undefined);
});

test('Miami checkpoints restore the selected NPC, draft, submitted action and stamp without duplicate attempts', () => {
  const chapter: TravelChapter = {
    id: 'miami',
    title: 'Miami',
    revision: 2,
    stamp: 'Miami',
    postcard: 'Miami',
    message: 'Conoce al grupo.',
    collectible: 'Miami',
    studySnapshots: true,
    missions: [
      {
        id: miamiExperiences.id,
        title: 'Experiencias',
        place: 'Miami',
        objective: 'Pregunta por experiencias.',
        success: 'Intercambio listo.',
        minutes: [5, 10],
        vocabulary: [],
        scenario: miamiExperiences,
        steps: experienceTurns.map((scenarioTurn, index) => ({
          id: `miami-fixture-${index}`,
          type: 'exercise',
          situation: 'Intercambio de viaje',
          exercise: {
            id: `miami-fixture-exercise-${index}`,
            skillId: 'lq-miami-experiences.ever',
            type: 'short_text',
            difficulty: 2,
            promptEs: 'Habla con el grupo.',
            acceptedAnswers: ['Have you ever been to a museum?'],
            feedbackEs: 'Revisa las notas.',
          },
          scenarioTurn,
        })),
      },
    ],
  };
  let saved = emptyTravel();
  let calls = 0;
  let counter = 0;
  const submit = (operation: TravelOperation) =>
    updateTravel(
      saved,
      operation,
      Date.UTC(2026, 11, 9),
      () => `miami-${++counter}-token`,
      (_, __, conditions) => {
        ++calls;
        const verdict = conditions.scenarioVerdict;
        return {
          correct: verdict?.outcome === 'target',
          ...(verdict?.outcome === 'communication_only' && { communicationOnly: true }),
          feedbackEs: verdict?.feedbackEs ?? '',
          xpAwarded: 0,
          pending: false,
        };
      },
      () => {},
      undefined,
      undefined,
      chapter,
    );
  const token = () => saved.active!.token;
  const answer = ({ input }: MiamiScenarioProbe) => ({
    action: 'answer' as const,
    token: token(),
    answer: { text: input },
  });
  submit({ action: 'start', missionId: miamiExperiences.id });
  const first = miamiAlternateExperiencePath[0][0];
  submit({ action: 'scenarioSpeaker', token: token(), personId: first.person! });
  submit({ action: 'draft', token: token(), answer: { text: first.input } });
  saved = travelStateSchema.parse(JSON.parse(JSON.stringify(saved)));
  assert.equal(saved.active?.scenarioSpeaker, 'nico');
  assert.equal(saved.active?.answer.text, first.input);
  const firstAnswer = answer(first);
  submit(firstAnswer);
  submit(firstAnswer);
  saved = travelStateSchema.parse(JSON.parse(JSON.stringify(saved)));
  assert.equal(saved.active?.scenarioReply?.speaker, 'Nico');
  assert.equal(calls, 1);
  submit({ action: 'advance', token: token() });
  assert.equal(saved.active?.step, 0);
  const next = miamiAlternateExperiencePath[0][1];
  submit({ action: 'scenarioSpeaker', token: token(), personId: next.person! });
  submit(answer(next));
  submit({ action: 'advance', token: token() });
  assert.equal(saved.active?.step, 1);
  submit(answer(miamiAlternateExperiencePath[1][0]));
  submit({ action: 'advance', token: token() });
  assert.ok(saved.stamps.miami);
  assert.equal(saved.experienceHistory?.[miamiExperiences.id].submitted.length, 3);
  assert.equal(calls, 3);
});
