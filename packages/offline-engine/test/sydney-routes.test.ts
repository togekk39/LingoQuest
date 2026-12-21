import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { CHAPTER_CATALOG_FILE, parseChapterPack, type RiskState } from '@lingoquest/course-pack';
import { beginRisk, evaluateRisk } from '../src/risk';
import type { TravelExerciseStep, TravelMission } from '../src/travel-content';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const revision = JSON.parse(read(CHAPTER_CATALOG_FILE)).chapters.australia.revision;
const story = parseChapterPack(read(revision + '/australia.json'), 'australia').story!;
const missions = story.chapter.missions as unknown as TravelMission[];

test('Both inquiry orders preserve each Story decision and reject incompatible updates on 96 routes', () => {
  const facts = story.chapter.riskSources!;
  const propose: Record<string, string> = {
    ferry: "We could take the ferry if it's running.",
    shelter: 'We could use the sheltered trail because it has seats.',
    postpone: 'We could postpone the outing because the group is tired.',
  };
  const dispatch: Record<string, string> = {
    ten: "Is the ten o'clock ferry running?",
    eleven: "Could you check the eleven o'clock ferry?",
    noon: 'Is the noon ferry running?',
  };
  const service: Record<string, string> = { ten: 'running', eleven: 'suspended', noon: 'unknown' };
  const revise: Record<string, string> = {
    ferry: 'Now I recommend taking the ferry because it has seats.',
    postpone: 'Now I suggest postponing the outing because the group is tired.',
  };
  const defend: Record<string, string> = {
    ferry: 'We will postpone the outing if the service is suspended although the ferry is running.',
    postpone: 'Although the sky is clear, the south entrance is closed.',
  };
  const notify: Record<string, string> = {
    ferry:
      'The ferry is running.\n\nWe agreed to take the ferry. We should reassess the plan if the service changes.',
    postpone:
      'We are tired.\n\nWe agreed to put off the outing. We should reassess the plan if the service changes.',
  };
  const move: Record<string, string> = {
    sessions: 'We could book the hall for two sessions.',
    postpone: 'We could postpone the event so everyone can attend together.',
  };
  const objection: Record<string, string> = {
    sessions: 'Although Leo prefers one session, the hall only holds twelve people.',
    postpone: 'Leo prefers one session although two sessions are available.',
  };
  const amend: Record<string, string> = {
    library: 'I would suggest booking the library because it can take twenty people.',
    postpone: 'I suggest postponing the event so everyone can attend together.',
  };
  const announce: Record<string, string> = {
    library: 'Please meet at the library on the ground floor.',
    postpone: 'The event has been postponed. Please wait for a new date.',
  };
  const wrong = (data: Record<string, string>, good: string) =>
    data[Object.keys(data).find((key) => key !== good)!];
  let routes = 0,
    controls = 0;
  for (const reverseInquiries of [false, true])
    for (const proposal of Object.keys(propose))
      for (const sailing of Object.keys(dispatch))
        for (const revisionChoice of sailing === 'ten' ? ['ferry', 'postpone'] : ['postpone'])
          for (const workshop of Object.keys(move))
            for (const venue of Object.keys(amend)) {
              const route = {
                reverseInquiries,
                proposal,
                sailing,
                revisionChoice,
                workshop,
                venue,
              };
              const choices: Record<string, string> = {
                propose: propose[proposal],
                dispatch: dispatch[sailing],
                revise: revise[revisionChoice],
                defend: defend[revisionChoice],
                notify: notify[revisionChoice],
                move: move[workshop],
                objection: objection[workshop],
                amend: amend[venue],
                announce: announce[venue],
              };
              const forbidden: Record<string, string | undefined> = {
                defend: wrong(defend, revisionChoice),
                notify: wrong(notify, revisionChoice),
                objection: wrong(objection, workshop),
                amend: 'I suggest booking the hall for two sessions.',
                announce: wrong(announce, venue),
                revise: sailing === 'ten' ? undefined : revise.ferry,
              };
              let state: RiskState | undefined;
              for (const [index, mission] of missions.entries()) {
                state = beginRisk(mission, state, false);
                const turns = mission.steps.filter(
                  (x): x is TravelExerciseStep => x.type === 'exercise' && !!x.riskTurn,
                );
                if (index === 3 && reverseInquiries) [turns[0], turns[1]] = [turns[1], turns[0]];
                for (const step of turns) {
                  const turn = step.riskTurn!,
                    exercise = step.exercise,
                    snapshot: string = JSON.stringify(state);
                  if (forbidden[turn]) {
                    const blocked = evaluateRisk(
                      state,
                      facts,
                      step,
                      { text: forbidden[turn]! },
                      false,
                    );
                    controls++;
                    assert.equal(
                      blocked.state,
                      undefined,
                      'unexpectedly allowed ' + turn + ' ' + JSON.stringify(route),
                    );
                    assert.equal(JSON.stringify(state), snapshot);
                  }
                  const answer = exercise.options
                    ? { optionId: exercise.correctOptionId }
                    : { text: choices[turn] ?? exercise.acceptedAnswers![0] };
                  const next: ReturnType<typeof evaluateRisk> = evaluateRisk(
                    state,
                    facts,
                    step,
                    answer,
                    false,
                  );
                  assert.ok(
                    next.state,
                    'failed to advance ' + JSON.stringify([route, turn, answer, next.verdict]),
                  );
                  assert.equal(JSON.stringify(state), snapshot);
                  state = next.state;
                  if (choices[turn]) assert.equal(state.history.at(-1)!.answer, choices[turn]);
                  if (!state.sailing) assert.equal(state.service, 'unknown');
                  if (turn === 'dispatch')
                    assert.deepEqual([state.sailing, state.service], [sailing, service[sailing]]);
                  if (turn === 'brief')
                    assert.equal(
                      state.invalidated,
                      proposal === 'shelter'
                        ? 'shelter'
                        : proposal === 'ferry' && sailing !== 'ten'
                          ? 'ferry'
                          : undefined,
                    );
                  if (turn !== 'announce') assert.equal(state.invitation, false);
                }
              }
              assert.ok(state);
              assert.deepEqual(
                [
                  state.history.length,
                  new Set(state.history.map((h) => h.turn)).size,
                  state.proposed,
                  state.sailing,
                  state.service,
                  state.revised,
                  state.agreed,
                  state.eventPlan,
                  state.eventFinal,
                  state.invitation,
                ],
                [
                  36,
                  36,
                  proposal,
                  sailing,
                  service[sailing],
                  revisionChoice,
                  revisionChoice,
                  workshop,
                  venue,
                  true,
                ],
              );
              routes++;
            }
  assert.equal(routes, 96);
  assert.equal(controls, 528);
});

test('Historical fixed report models and the identity of each Sydney review prompt remain verifiable', () => {
  const models = (s: typeof story) =>
    (s.chapter.missions as unknown as TravelMission[])
      .flatMap((m) => m.steps)
      .filter(
        (t): t is TravelExerciseStep =>
          t.type === 'exercise' &&
          ['sydney-closure', 'sydney-gusts', 'sydney-unknown'].includes(t.id),
      )
      .map((t) => [t.id, t.exercise.acceptedAnswers[0]]);
  assert.equal(models(story).length, 3);
  for (const prior of [20, 21, 22, 23, 24, 25, 26, 27, 28, 29]) {
    const old = parseChapterPack(read(prior + '/australia.json'), 'australia').story!;
    assert.deepEqual(models(old), models(story));
    const prompts = (old.practice as TravelExerciseStep[]).filter(
      (t) => t.exercise.type === 'short_text',
    );
    assert.equal(prompts.length, 75);
    for (const t of prompts) {
      const current = (story.practice as TravelExerciseStep[]).find((next) => next.id === t.id)!;
      assert.equal(current.exercise.promptEs, t.exercise.promptEs);
      assert.equal(current.lessonId, t.lessonId);
      assert.equal(current.reviewMissionId, t.reviewMissionId);
      if (prior === 20 && t.id.startsWith('sydney-capacity-')) {
        assert.deepEqual(t.targets, [{ targetId: 'pattern.sydney.move', dimension: 'writing' }]);
        assert.deepEqual(current.targets, [
          { targetId: 'pattern.sydney.capacity', dimension: 'writing' },
        ]);
      } else assert.deepEqual(current.targets, t.targets);
    }
  }
});
