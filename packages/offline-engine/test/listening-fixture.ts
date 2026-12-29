import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  travelListeningItem,
  type FormalListeningPlayback,
  type ListeningItem,
  type ListeningRecording,
} from '../src/listening-playback';
import type {
  OfflineEngine,
  QuickReviewState,
  TravelChapter,
  TravelOperation,
  TravelPlacementQuestion,
  TravelPlacementResponse,
  TravelState,
} from '../src';

function fixtureRecording(item: Omit<ListeningItem, 'attemptScope'>): ListeningRecording {
  const digest = createHash('sha256')
    .update(JSON.stringify([item.chapterId, item.activityId, item.phrase, item.context]))
    .digest('hex');
  return { assetId: `fixture-listening:${digest}`, revision: 1, digest };
}

export function listeningFixture(revision = () => 1) {
  const recording = (item: Omit<ListeningItem, 'attemptScope'>) => ({
    ...fixtureRecording(item),
    revision: revision(),
  });
  const completed = new Map<string, { item: ListeningItem; playback: FormalListeningPlayback }>();
  let sequence = 0;

  function complete(
    item: ListeningItem,
    rate: FormalListeningPlayback['rate'] = 1,
  ): FormalListeningPlayback {
    const { chapterId, activityId, phrase } = item;
    const playback = {
      ...recording(item),
      chapterId,
      activityId,
      phrase,
      mode: rate === 1 ? 'independent' : 'supported',
      rate,
      runId: `fixture-playback-${++sequence}`,
    } satisfies FormalListeningPlayback;
    completed.set(playback.runId, { item: { ...item }, playback: { ...playback } });
    return playback;
  }

  return {
    verify: {
      resolveListeningRecording: async (item: Omit<ListeningItem, 'attemptScope'>) =>
        recording(item),
      verifyListeningPlayback: async (item: ListeningItem, playback: FormalListeningPlayback) => {
        const proof = completed.get(playback.runId);
        if (
          !proof ||
          proof.item.context !== item.context ||
          proof.item.attemptScope !== item.attemptScope ||
          proof.playback.chapterId !== item.chapterId ||
          proof.playback.activityId !== item.activityId ||
          proof.playback.phrase !== item.phrase ||
          Object.entries(proof.playback).some(
            ([key, value]) => playback[key as keyof FormalListeningPlayback] !== value,
          )
        )
          return false;
        return true;
      },
    },
    complete,
    travel(chapterId: string, step: { id: string; audio?: string }, token: string) {
      assert.ok(step.audio, step.id);
      const playback = complete({
        ...travelListeningItem(chapterId, step.id, step.audio),
        attemptScope: token,
      });
      return { action: 'listened' as const, token, playback };
    },
    review(review: QuickReviewState, rate: FormalListeningPlayback['rate'] = 1) {
      const { listeningItem, token } = review;
      assert.ok(listeningItem, review.exerciseId);
      const playback = complete({ ...listeningItem, attemptScope: token }, rate);
      return { action: 'listened' as const, token, playback };
    },
    placement(
      questions: readonly TravelPlacementQuestion[],
      answers: readonly TravelPlacementResponse[],
      assessmentId: string,
    ) {
      return {
        assessmentId,
        answers: answers.map((answer, index) => {
          const { exercise, audio } = questions[index];
          if (!answer.answer || answer.transcript || !audio) return answer;
          return {
            ...answer,
            listening: complete({
              ...travelListeningItem('home', exercise.id, audio),
              attemptScope: assessmentId,
            }),
          };
        }),
      };
    },
  };
}

async function openHomeListening(
  engine: OfflineEngine,
  chapter: TravelChapter,
  missionId: 'hello' | 'bus',
) {
  if (missionId === 'bus') {
    await engine.request('/v1/travel/placement', {
      answers: [
        { answer: { optionId: 'name' }, transcript: false },
        { answer: { text: 'My name is Ana.' }, transcript: false },
        ...Array.from({ length: 4 }, () => ({ answer: null, transcript: false })),
      ],
    });
  }
  const travel = (operation: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?source=story', operation);
  let state = await travel({ action: 'start', missionId });
  const mission = chapter.missions.find(({ id }) => id === missionId);
  assert.ok(mission);
  for (const step of mission.steps) {
    assert.equal(state.active?.stepId, step.id);
    const token = state.active!.token;
    if (step.type === 'teach') {
      for (const [position] of mission.vocabulary.entries())
        await travel({ action: 'word', token, position: position + 1 });
    }
    if (step.type === 'exercise') {
      if (step.audio) return { step, token, travel };
      const { correctOptionId, acceptedAnswers, tokens } = step.exercise;
      const answer = correctOptionId
        ? { optionId: correctOptionId }
        : tokens
          ? {
              tokens: [...tokens].sort(
                (a, b) => acceptedAnswers[0].indexOf(a) - acceptedAnswers[0].indexOf(b),
              ),
            }
          : { text: acceptedAnswers[0] };
      const checked = await travel({ action: 'answer', token, answer });
      assert.ok(checked.active?.result?.correct, step.id);
    }
    state = await travel({ action: 'advance', token });
  }
  throw new Error(`The ${missionId} mission did not reach a listening exercise.`);
}

export const openHomeBusListening = (engine: OfflineEngine, chapter: TravelChapter) =>
  openHomeListening(engine, chapter, 'bus');

export async function completeHomeListening(
  engine: OfflineEngine,
  chapter: TravelChapter,
  voice: ReturnType<typeof listeningFixture>,
  missionId: 'hello' | 'bus',
) {
  const { step, token, travel } = await openHomeListening(engine, chapter, missionId);
  assert.ok(step.exercise.correctOptionId);
  await travel(voice.travel('home', step, token));
  const scored = await travel({
    action: 'answer',
    token,
    answer: { optionId: step.exercise.correctOptionId },
  });
  assert.equal(scored.active?.result?.outcome, 'target');
}
