import { registerHooks } from 'node:module';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { listeningFixture } from './listening-fixture';
import { CHAPTER_CATALOG_FILE } from '@lingoquest/course-pack';
import type {
  CourseData,
  HomeContent,
  OfflineState,
  QuickReviewState,
  StoryResponse,
  TravelPlacementQuestion,
  TravelPlacementResponse,
  TravelState,
} from '../src/index';

test('Android starts with a local shell and opens the installed adventure and course', async () => {
  const resolution = registerHooks({
    resolve(specifier, context, next) {
      const path =
        specifier === './home-content' && context.parentURL?.includes('/offline-engine/src/')
          ? './home-content.native.ts'
          : specifier;
      return next(path, context);
    },
  });
  try {
    const { OfflineEngine, chapter, installHomeContent } = await import('../src/index');
    const voice = listeningFixture();
    const directory = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
    const catalog = JSON.parse(await readFile(new URL(CHAPTER_CATALOG_FILE, directory), 'utf8'));
    const { story, unit } = JSON.parse(
      await readFile(new URL(`${catalog.chapters.home.revision}/home.json`, directory), 'utf8'),
    );
    let snapshot: string | null = null;
    let content: CourseData = {
      units: [],
      lessons: {},
      challengePools: { grammar_rush: [], cloze_battle: [], reading_quest: [] },
      challengeLevels: [],
      placementQuestions: [],
      missions: [],
      speechDrills: [],
    };
    const engine = new OfflineEngine({
      ...voice.verify,
      store: {
        getItem: async () => snapshot,
        setItem: async (_key, text) => {
          snapshot = text;
        },
      },
      getContent: () => content,
    });
    assert.equal(chapter.missions.length, 0);
    await engine.initialize();
    assert.equal(
      (await engine.request<{ total: number }>('/v1/reviews/today?source=travel')).total,
      0,
    );
    await assert.rejects(engine.request('/v1/story'), /Descarga La primera postal/);
    assert.equal(JSON.parse(snapshot!).story, undefined);

    installHomeContent({ ...story, ...story.runtime } as HomeContent);
    content = {
      ...story.runtime.course,
      units: [],
      lessons: Object.fromEntries(
        unit.lessons.map((lesson: { id: string }) => [lesson.id, lesson]),
      ),
    };
    const placementPath = '/v1/travel/placement';
    const { questions: placementQuestions } = await engine.request<{
      questions: TravelPlacementQuestion[];
    }>(placementPath);
    assert.equal(placementQuestions.length, 6);
    const { story: adventure } = await engine.request<{ story: { scene: { id: string } } }>(
      '/v1/story',
    );
    assert.equal(adventure.scene.id, 'plaza');
    assert.equal((await engine.request<{ id: string }>('/v1/lessons/u01_l01')).id, 'u01_l01');
    const review = await engine.request<{ exercise: { id: string } }>(
      '/v1/reviews/quick?source=travel',
    );
    assert.equal(review.exercise.id, 'travel_quick_hello');

    const previous = JSON.parse(await readFile(new URL('2/home.json', directory), 'utf8')).story;
    const before = snapshot;
    installHomeContent({ ...previous, ...previous.runtime } as HomeContent);
    await assert.rejects(engine.request('/v1/story'), /Actualiza La primera postal/);
    assert.equal(snapshot, before);
    installHomeContent({ ...story, ...story.runtime } as HomeContent);
    assert.equal(
      (await engine.request<{ story: { scene: { id: string } } }>('/v1/story')).story.scene.id,
      'plaza',
    );

    const placement = await engine.request<{ placement: { correct: number } }>(
      '/v1/travel/placement',
      {
        answers: story.runtime.placement.map(({ exercise }: { exercise: { id: string } }) => ({
          answer:
            exercise.id === 'route_intro_write' ? { text: 'My name’s María-José O’Connor.' } : null,
          transcript: false,
        })),
      },
    );
    assert.equal(placement.placement.correct, 1);
    const placementAnswers: TravelPlacementResponse[] = story.runtime.placement.map(
      ({ exercise }: { exercise: { id: string } }) => ({
        answer: exercise.id === 'route_bus_listen' ? { optionId: 'stop' } : null,
        transcript: false,
      }),
    );
    const unheard = await engine.request<typeof placement>('/v1/travel/placement', {
      assessmentId: 'unheard-route-check',
      answers: placementAnswers,
    });
    assert.equal(unheard.placement.correct, 0);
    await assert.rejects(
      engine.request(placementPath, {
        assessmentId: 'boolean-route-check',
        answers: placementAnswers.map((answer) => ({ ...answer, audioPlayed: !!answer.answer })),
      }),
      /formato no es válido/,
    );
    const valid = voice.placement(placementQuestions, placementAnswers, 'heard-route-check');
    const reused = await engine.request<typeof placement>(placementPath, {
      ...valid,
      assessmentId: 'different-route-check',
    });
    assert.equal(reused.placement.correct, 0);
    const heard = await engine.request<typeof placement>(placementPath, valid);
    assert.equal(heard.placement.correct, 1);

    const priorHome = JSON.parse(await readFile(new URL('4/home.json', directory), 'utf8')).story;
    assert.equal(
      priorHome.adventure.encounters.find(({ id }: { id: string }) => id === 'greet-sam')
        .freshEntryStepId,
      'travel_hello_write',
    );
    snapshot = null;
    const priorContent = { ...priorHome, ...priorHome.runtime } as HomeContent;
    installHomeContent(priorContent);
    let greeting = await engine.request<StoryResponse>('/v1/story');
    greeting = await engine.request<StoryResponse>('/v1/story', {
      action: 'interact',
      hotspotId: 'plaza-sam',
      turn: greeting.story.turn,
    });
    for (const choiceId of [
      'greet-sam-in-english',
      'greet-luz-in-english',
      'reply-to-luz',
      'continue-opening-with-sam',
      'introduce-yourself',
    ]) {
      greeting = await engine.request<StoryResponse>('/v1/story', {
        action: 'choose',
        choiceId,
        turn: greeting.story.turn,
      });
    }
    assert.equal(greeting.travel.active?.stepId, 'hello_teach');

    const oldState = JSON.parse(snapshot!) as OfflineState;
    const draft = {
      ...greeting.travel.active!,
      step: priorContent.chapter.missions[0].steps.findIndex(
        ({ id }) => id === 'travel_hello_write',
      ),
      stepId: 'travel_hello_write',
      answer: { text: 'Hi! My name is' },
    };
    oldState.travel = { ...greeting.travel, active: draft };
    snapshot = JSON.stringify(oldState);
    installHomeContent({ ...story, ...story.runtime } as HomeContent);
    const restored = await engine.request<StoryResponse>('/v1/story');
    const { prerequisiteInstruction, ...restoredDraft } = restored.travel.active!;
    assert.deepEqual(restoredDraft, {
      ...draft,
      contentRevision: story.chapter.revision,
      step: story.chapter.missions[0].steps.findIndex(
        ({ id }: { id: string }) => id === draft.stepId,
      ),
    });
    assert.ok(prerequisiteInstruction?.sections.length);
    const gated = await engine.request<TravelState>('/v1/travel?source=story', {
      action: 'answer',
      token: restoredDraft.token,
      answer: { text: 'Hello! My name is Mei Lin.' },
    });
    assert.equal(gated.active?.result, undefined);
    await engine.request('/v1/travel?source=story', {
      action: 'prepare',
      token: restoredDraft.token,
    });

    const reply = await engine.request<TravelState>('/v1/travel?source=story', {
      action: 'answer',
      token: restored.travel.active!.token,
      answer: { text: 'Hello! My name is Mei Lin.' },
    });
    assert.equal(reply.active?.result?.correct, true);
    const saved = JSON.parse(snapshot!) as OfflineState;
    assert.ok(
      saved.reviewArchive?.travel_home.lesson.exercises.some(
        ({ id }) => id === 'travel_hello_write',
      ),
    );
    assert.ok(
      saved.reviewArchive?.travel_home.lesson.exercises.every(
        ({ learning }) => learning?.skill !== 'listening',
      ),
    );
    installHomeContent();
    content = { ...content, lessons: {} };
    const path = '/v1/reviews/quick?source=unified&target=writing%3Ahome.introduce';
    const writing = await engine.request<QuickReviewState>(path);
    assert.equal(writing.lessonId, 'travel_home');
    assert.equal(writing.audio, undefined);
    if (writing.prerequisiteInstruction) {
      const premature = await engine.request<QuickReviewState>(path, {
        action: 'answer',
        token: writing.token,
        answer: { text: 'Hello! My name is Mei Lin.' },
      });
      assert.equal(premature.result, undefined);
      await engine.request(path, { action: 'prepare', token: writing.token });
    }
    const prepared = await engine.request<QuickReviewState>(path);
    assert.equal(prepared.token, writing.token);
    assert.equal(prepared.prerequisiteInstruction, undefined);
    const reviewed = await engine.request<QuickReviewState>(path, {
      action: 'answer',
      token: writing.token,
      answer: { text: 'Hello! My name is Mei Lin.' },
    });
    assert.equal(reviewed.result?.correct, true);
    const reviewEvent = (JSON.parse(snapshot!) as OfflineState).unifiedLearning.evidence.find(
      ({ id }) => id === writing.token,
    );
    assert.equal(reviewEvent?.source, 'review');
    assert.equal(reviewEvent?.materialVersion, `home:${story.chapter.revision}`);
    assert.equal(reviewEvent?.independent, !writing.prerequisiteInstruction);
  } finally {
    resolution.deregister();
  }
});
