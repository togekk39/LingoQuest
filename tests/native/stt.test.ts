import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chapter } from '@lingoquest/offline-engine';
import { systemRecognitionOptions } from '../../apps/mobile/src/features/recognitionService';
import { pausePracticePlayback } from '../../apps/mobile/src/features/pausePracticePlayback';
import { playPracticeClip } from '../../apps/mobile/src/features/playPracticeClip';
import {
  drillFeedback,
  introductionFeedback,
  matchesPersonalIntroduction,
  matchesSpeechTarget,
} from '../../apps/mobile/src/travel/speakingFeedback';

test('Android requests the system recognizer without choosing a provider and prefers offline input', () => {
  assert.deepEqual(systemRecognitionOptions('android'), {
    lang: 'en-US',
    androidIntentOptions: { EXTRA_PREFER_OFFLINE: true },
  });
  assert.deepEqual(systemRecognitionOptions('ios'), { lang: 'en-US' });
  assert.deepEqual(systemRecognitionOptions('web'), { lang: 'en-US' });
});

test('travel speaking feedback accepts personal names and separates the greeting from the grammar', () => {
  const complete = introductionFeedback('Hi! I’m Marisol.');
  assert.match(complete.content, /saludo y una presentación/);
  assert.match(complete.grammar, /usa una forma de presentación/);

  const noGreeting = introductionFeedback('My name is Marisol.');
  assert.match(noGreeting.content, /Empieza con Hi o Hello/);
  assert.equal(noGreeting.grammar, complete.grammar);

  const noName = introductionFeedback('Hi, I am.');
  assert.match(noName.content, /Agrega tu nombre/);
  assert.match(noName.grammar, /Coloca tu nombre después/);

  const noStructure = introductionFeedback('Hi, Marisol.');
  assert.match(noStructure.grammar, /usa I am/);
  assert.deepEqual(introductionFeedback('Hi, my name’s Marisol.'), complete);
  assert.equal(introductionFeedback('Hi, Marisol here.').content, complete.content);
  assert.match(introductionFeedback('Hi, Marisol here.').grammar, /usa I am/);
  assert.match(drillFeedback('It is blue', 'It’s red.').content, /Usa red/);
  assert.match(drillFeedback('It is blue', 'It’s red.').grammar, /incluye la estructura/);
  assert.match(drillFeedback('Red', 'It’s red.').content, /incluye la idea/);
  assert.match(drillFeedback('Red', 'It’s red.').grammar, /Practica la estructura/);
  assert.match(drillFeedback('Her backpack’s red', 'It’s red.').grammar, /incluye la estructura/);
  assert.match(drillFeedback('My backpack is red', 'It’s red.').content, /Usa red/);
  assert.match(
    drillFeedback('Where’s the bus stop?', 'Where is the bus stop?').grammar,
    /incluye la estructura/,
  );
});

test('travel speaking targets require complete phrases and accept the chapter variants', () => {
  const tasks = chapter.missions.flatMap((mission) =>
    mission.steps.filter((step) => step.type === 'speak'),
  );
  const bag = tasks.find((step) => step.id === 'bag_speak')!;
  const matchesIntro = matchesPersonalIntroduction;
  const matchesBag = (text: string) => matchesSpeechTarget(text, bag.phrase, bag.acceptedPhrases);
  assert.equal(matchesIntro(''), false);
  assert.equal(matchesIntro('Hi, I am Luz.', 'Ana'), false);
  assert.equal(matchesIntro("Hi, I'm Ana.", 'Ana'), true);
  assert.equal(matchesIntro('Hi, my name is Mai Linh Nguyen.', 'Mai-Linh Nguyễn'), true);
  const mismatch = introductionFeedback('Hi, I am Luz.', 'Ana');
  assert.match(mismatch.content, /otro nombre/);
  assert.match(mismatch.grammar, /forma de presentación practicada/);
  assert.equal(matchesIntro('Hi!'), false);
  assert.equal(matchesIntro('Hi, my name’s Ana Pérez!'), true);
  assert.equal(matchesIntro('hi my name is young'), true);
  assert.equal(matchesIntro('hi my names happy'), true);
  assert.equal(matchesIntro('hi i am happy'), false);
  assert.equal(matchesIntro('hi my name is happy', 'Ana'), false);
  assert.equal(matchesIntro('Hi, I’m Jean-Luc.'), true);
  assert.equal(matchesIntro('Hello, my name is Mei Lin.'), true);
  assert.equal(matchesIntro("Hi Sam, I'm Niamh O’Connor."), true);
  assert.equal(matchesIntro('Hi im Marisol'), true);
  assert.equal(matchesIntro('Hello, my name is Ái Añez.'), true);
  assert.equal(matchesIntro('My name is Marisol.'), false);
  assert.equal(matchesIntro('Hi, Marisol.'), false);
  assert.equal(matchesIntro('Hi, I is Marisol.'), false);
  assert.match(introductionFeedback('Hi, I is Marisol.').grammar, /Con I usa am/);
  assert.equal(matchesIntro('Hi, Marisol here.'), false);
  assert.equal(matchesIntro('Hi, I am very happy.'), false);
  assert.equal(matchesIntro('Hi I am twenty years old'), false);
  assert.equal(matchesIntro("Hi I'm Excited", 'Ana'), false);
  assert.equal(matchesIntro('Hi I am irving', 'Irving'), true);
  assert.equal(matchesIntro('Hi, I am Marisol. I am happy.'), false);
  assert.equal(matchesBag('It is red.'), true);
  assert.equal(matchesBag('Her backpack’s red.'), true);
  assert.equal(matchesBag('Red.'), false);
  assert.equal(matchesBag('It is blue.'), false);
});

test('comparison playback waits for the example end and removes the listener on cancellation', async () => {
  const played: unknown[] = [];
  let emit: ((status: { didJustFinish: boolean }) => void) | undefined;
  const player = {
    addListener: (_name: string, listener: NonNullable<typeof emit>) => {
      emit = listener;
      return {
        remove: () => {
          emit = undefined;
        },
      };
    },
    replace: (source: unknown) => played.push(source),
    setPlaybackRate: () => {},
    play: () => {},
  } as Parameters<typeof playPracticeClip>[0];
  const recording = { uri: 'file:///practice.wav' };
  const controller = new AbortController();
  const comparison = playPracticeClip(player, 1, 1, controller.signal).then(
    (ended) => ended && playPracticeClip(player, recording, 1, controller.signal),
  );
  assert.deepEqual(played, [1]);
  emit?.({ didJustFinish: false });
  await Promise.resolve();
  assert.deepEqual(played, [1]);
  emit?.({ didJustFinish: true });
  await Promise.resolve();
  assert.deepEqual(played, [1, recording]);
  controller.abort();
  assert.equal(await comparison, false);
  assert.equal(emit, undefined);
});

test('native playback never passes null to Android AudioPlayer.replace', () => {
  let pauses = 0;
  let replacements = 0;
  const player = {
    pause: () => {
      pauses++;
    },
    replace: () => {
      replacements++;
      throw new Error('Android requires AudioSource');
    },
  };
  pausePracticePlayback(player, 'android');
  pausePracticePlayback(player, 'ios');
  assert.equal(pauses, 2);
  assert.equal(replacements, 0);
  pausePracticePlayback({ pause() {}, replace: (source) => assert.equal(source, null) }, 'web');
});
test('generated Android manifest makes installed recognition services visible', () => {
  const config = JSON.parse(
    execFileSync('node', ['../../scripts/expo.mjs', 'config', '--type', 'introspect', '--json'], {
      cwd: 'apps/mobile',
      encoding: 'utf8',
    }),
  );
  const queries = config._internal.modResults.android.manifest.manifest.queries;
  assert.ok(
    queries.some((query: { intent?: { action?: { $: Record<string, string> }[] }[] }) =>
      query.intent?.some((intent) =>
        intent.action?.some(
          (action) => action.$['android:name'] === 'android.speech.RecognitionService',
        ),
      ),
    ),
  );
});

test('pitch-corrected slow playback finishes a 24-second clip after 40 seconds', async ({
  mock,
}) => {
  mock.timers.enable({ apis: ['setTimeout'] });
  let status:
    | ((value: { currentTime: number; duration: number; didJustFinish: boolean }) => void)
    | undefined;
  const player = {
    shouldCorrectPitch: false,
    addListener: (_name: string, listener: NonNullable<typeof status>) => {
      status = listener;
      return {
        remove: () => {
          status = undefined;
        },
      };
    },
    replace: () => {},
    setPlaybackRate: (rate: number, quality: string) => {
      assert.equal(rate, 0.6);
      assert.equal(quality, 'high');
      assert.equal(player.shouldCorrectPitch, true);
    },
    play: () => {},
    pause: () => assert.fail('A progressing clip must not time out'),
  };
  const clip = playPracticeClip(
    player as Parameters<typeof playPracticeClip>[0],
    1,
    0.6,
    new AbortController().signal,
  );
  status?.({ currentTime: 0, duration: 24, didJustFinish: false });
  for (let time = 5; time <= 40; time += 5) {
    mock.timers.tick(5_000);
    status?.({ currentTime: time * 0.6, duration: 24, didJustFinish: time === 40 });
  }
  assert.equal(await clip, true);
  assert.equal(status, undefined);
});

test('a stalled clip rejects and pauses before its duration-based deadline', async ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] });
  let status:
    | ((value: { currentTime: number; duration: number; didJustFinish: boolean }) => void)
    | undefined;
  let paused = 0;
  const player = {
    shouldCorrectPitch: false,
    addListener: (_name: string, listener: NonNullable<typeof status>) => {
      status = listener;
      return {
        remove: () => {
          status = undefined;
        },
      };
    },
    replace: () => {},
    setPlaybackRate: () => {},
    play: () => {},
    pause: () => {
      paused++;
    },
  };
  const abort = new AbortController();
  const clip = playPracticeClip(
    player as Parameters<typeof playPracticeClip>[0],
    1,
    0.6,
    abort.signal,
  );
  status?.({ currentTime: 2, duration: 60, didJustFinish: false });
  mock.timers.tick(8_000);
  await assert.rejects(clip, /did not finish/);
  assert.equal(paused, 1);
  assert.equal(status, undefined);
});
