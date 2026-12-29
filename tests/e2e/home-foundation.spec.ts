import type { APIRequestContext, Page } from '@playwright/test';
import {
  CHAPTER_CATALOG_FILE,
  assessmentVoiceKey,
  findVoiceAsset,
  voiceManifestPath,
  type ChapterCatalog,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import { getUnifiedMastery } from '@lingoquest/offline-engine';
import {
  answerTravelChoice,
  click,
  enterApp,
  enterPracticeName,
  exact,
  expect,
  homeMission,
  initialChapterTimeout,
  labelFirstChapterAudio,
  openHomeFoundationStudy,
  readTravelInstruction,
  readyOfflineShell,
  state,
  test,
  traceUnexpectedSystemVoice,
  traceVoiceMedia,
} from './helpers';

const studyOrStoryAnswer = (page: Page, exerciseId: string) =>
  page.getByTestId(`exercise-${exerciseId}`);
const storyChoice = (page: Page, choice: string) => page.getByTestId(`story-choice-${choice}`);
const listen = async (page: Page, button = 'Escuchar el mensaje') => {
  await click(page, button);
  await expect.poll(async () => (await state(page)).travel.active?.audioPlayed).toBe(true);
};

async function removeHomePack(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('lingoquest-chapter-packs');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction('packs', 'readwrite');
          transaction.objectStore('packs').delete('home');
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onerror = () => {
            db.close();
            reject(transaction.error);
          };
        };
      }),
  );
}

async function openFirstNameConversation(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', exact('Empieza tu viaje en inglés'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await click(page, 'Comenzar mi aventura');
  await click(page, 'Honduras');
  await expect(page.getByTestId('story-scene-plaza')).toBeVisible();
  await click(page, 'Omitir guía');
  await page.getByTestId('story-hotspot-plaza-sam').click();
  await expect(page.getByTestId('story-dialogue-sam-introduction')).toBeVisible();
}

async function observeAudio(
  page: Page,
  request: APIRequestContext,
  phrases: Record<string, string>,
) {
  await labelFirstChapterAudio(page, request, phrases);
  await page.addInitScript(() => {
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        'ended',
        async () => {
          const label = await window.chapterAudioLabel(this.currentSrc);
          if (label) {
            document.body.dataset.completedAudio = label;
            document.body.dataset.completedAudioRate = String(this.playbackRate);
          }
        },
        { once: true },
      );
      return play.call(this);
    };
  });
}

async function supplyTestMicrophone(page: Page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const audio = new AudioContext();
      const output = audio.createMediaStreamDestination();
      const signal = audio.createOscillator();
      signal.connect(output);
      signal.start();
      const track = output.stream.getAudioTracks()[0];
      const stop = track.stop.bind(track);
      track.stop = () => {
        if (track.readyState === 'ended') return;
        stop();
        signal.stop();
        void audio.close();
      };
      await audio.resume();
      return output.stream;
    };
    const recordingTypes = new Set<string>();
    const start = MediaRecorder.prototype.start;
    MediaRecorder.prototype.start = function () {
      let encodedSamples = 0;
      this.addEventListener('dataavailable', ({ data }) => {
        if (!data.size) return;
        recordingTypes.add(this.mimeType.toLowerCase());
        if (++encodedSamples === 2) document.body.dataset.encodedRecording = 'true';
      });
      start.call(this, 200);
    };
    const recordings = new Set<string>();
    const createObjectURL = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (media) => {
      const uri = createObjectURL(media);
      if (media instanceof Blob && recordingTypes.has(media.type)) recordings.add(uri);
      return uri;
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (recordings.has(this.src)) {
        this.addEventListener(
          'ended',
          () => {
            document.body.dataset.playedRecording = 'true';
          },
          { once: true },
        );
      }
      return play.call(this);
    };
  });
}

test('Sam offers one beginner activity and Study resumes that same checkpoint', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  await openFirstNameConversation(page);
  const suggestion = page.getByTestId('story-learning-recommendation');
  await expect(suggestion).toHaveCount(1);
  await expect(suggestion).toContainText('hola y adiós');
  await suggestion.getByRole('button', exact('Practicar ahora')).click();
  await readTravelInstruction(page, await homeMission(request, 'foundation-greetings'));
  const stepId = 'foundation-greetings-listen';
  const exercise = page.getByTestId(`exercise-${stepId}`);
  await expect(exercise).toBeVisible();
  const checkpoint = (await state(page)).travel.active;
  expect(checkpoint?.missionId).toBe('foundation-greetings');
  expect(checkpoint?.stepId).toBe(stepId);
  expect(checkpoint?.token).toBeTruthy();
  await click(page, 'Cerrar y volver');
  await openHomeFoundationStudy(page, 'foundation-greetings');
  await expect(exercise).toBeVisible();
  const resumed = (await state(page)).travel.active;
  expect(resumed?.stepId).toBe(stepId);
  expect(resumed?.token).toBe(checkpoint?.token);
  await listen(page);
  await answerTravelChoice(page, 'foundation-greetings-listen', 'Saluda');
  await answerTravelChoice(page, 'foundation-greetings-read', 'Saluda');
  await studyOrStoryAnswer(page, 'foundation-greetings-write')
    .getByRole('textbox', exact('Tu respuesta en inglés'))
    .fill('Goodbye.');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await click(page, 'Seguir la historia');
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Inicio')).click();
  await click(page, 'Comenzar mi aventura');
  await expect(page.getByTestId('speaking-studio')).toBeVisible();
  await click(page, 'Cerrar diálogo');
  await expect(suggestion).toContainText('Voy a anotar tu nombre');
  expect((await state(page)).travel.completed['foundation-greetings']).toBeUndefined();
});

test('the optional route diagnostic uses heard audio to skip familiar preparation', async ({
  page,
  request,
}) => {
  await observeAudio(page, request, { diagnosticBus: 'Where is the bus stop?' });
  await page.goto('/');
  await expect(page.getByRole('heading', exact('Empieza tu viaje en inglés'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await click(page, 'Ya sé algo de inglés');
  await click(page, 'Honduras');
  await click(page, 'Empezar la prueba');
  await page.getByRole('radio', exact('Se está presentando.')).click();
  await click(page, 'Siguiente pregunta');
  await page.getByRole('textbox', exact('Tu respuesta en inglés')).fill('My name is Ana.');
  await click(page, 'Siguiente pregunta');

  await page.getByRole('radio', exact('La parada de autobús.')).click();
  const next = page.getByRole('button', exact('Siguiente pregunta'));
  await expect(next).toBeDisabled();
  await click(page, 'Escuchar a Sam');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'diagnosticBus');
  await expect(next).toBeEnabled();
  await next.click();
  for (const word of ['It’s', 'next', 'to', 'the', 'park'])
    await click(page, `Agregar palabra: ${word}`);
  await next.click();
  await click(page, 'No lo sé todavía');
  await click(page, 'No lo sé todavía');

  await expect(page.getByText('4 de 6 respuestas acertadas sin ayuda.')).toBeVisible();
  const { travel, unifiedLearning } = await state(page);
  expect(travel.placement?.missionId).toBe('bag');
  expect(travel.completed).toEqual({});
  expect(travel.stamps).toEqual({});
  expect(unifiedLearning.evidence).toHaveLength(4);
  expect(unifiedLearning.evidence.find(({ listening }) => listening)).toMatchObject({
    source: 'placement',
    listening: {
      chapterId: 'home',
      phrase: 'Where is the bus stop?',
      mode: 'independent',
      rate: 1,
      digest: expect.stringMatching(/^[a-f0-9]{64}$/),
    },
  });
  expect(
    unifiedLearning.evidence.every(
      ({ source, teaches }) => source === 'placement' && !teaches?.length,
    ),
  ).toBe(true);
});

test('the first Home conversation teaches sound and print before offline letter assessment', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await observeAudio(page, request, {
    letterA: 'A',
    letterE: 'E',
    luzGreeting: 'Hello! I’m Luz. Welcome!',
  });
  await openFirstNameConversation(page);
  expect((await state(page)).travel.practiceName).toBeUndefined();
  await page.getByTestId('story-hotspot-plaza-luz').click();
  const dialogue = page.getByTestId('story-dialogue-luz-welcome');
  await expect(dialogue.getByRole('heading', exact('Luz'))).toBeVisible();
  await readyOfflineShell(page, context);

  await click(page, 'Velocidad de reproducción 1×');
  await page.getByRole('radio', exact('Un poco más lenta 0.9×')).click();
  await page.getByTestId('story-hotspot-plaza-sam').click();
  await expect(page.getByTestId('story-dialogue-sam-introduction')).toBeVisible();
  await page.getByTestId('story-hotspot-plaza-luz').click();
  await expect(page.getByRole('button', exact('Velocidad de reproducción 0.9×'))).toBeVisible();
  await page.getByTestId('story-repair-toggle').click();
  await page.getByTestId('story-repair-repeat').click();
  await expect(page.getByTestId('story-repair-response')).toContainText(
    'Can you repeat that, please?',
  );
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'luzGreeting');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio-rate', '0.9');
  await page.getByTestId('story-repair-slower').click();
  await expect(page.getByTestId('story-repair-response')).toContainText(
    'Can you speak more slowly, please?',
  );
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'luzGreeting');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio-rate', '0.75');
  await page.getByTestId('story-repair-meaning').click();
  await expect(page.getByTestId('story-repair-response')).toContainText('¡Hola! Soy Luz.');
  expect((await state(page)).unifiedLearning.evidence.some(({ independent }) => independent)).toBe(
    false,
  );

  const id = 'foundation-letters-a';
  const mission = await homeMission(request, id);
  await storyChoice(page, 'open-name-foundation').click();
  await storyChoice(page, 'open-letter-foundation').click();
  await storyChoice(page, `practice-${id}`).click();
  const quizId = 'foundation-letters-a-listen';
  const quiz = studyOrStoryAnswer(page, quizId);
  await expect(quiz).toHaveCount(0);
  await readTravelInstruction(page, mission);
  await expect(quiz).toBeVisible();
  await quiz.getByRole('radio', exact('e')).click();
  const check = page.getByRole('button', exact('Comprobar respuesta'));
  await expect(check).toBeDisabled();
  await listen(page);
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'letterE');
  await expect(check).toBeEnabled();
  await check.click();
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  const learned = (await state(page)).unifiedLearning.evidence;
  const letterTargets = learned
    .filter(({ independent, outcome }) => independent && outcome === 'target')
    .flatMap(({ targets }) => targets.filter(({ targetId }) => targetId.startsWith('lex.letter.')));
  expect(letterTargets).toEqual([{ targetId: 'lex.letter.e', dimension: 'listening' }]);
  expect(learned).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        exerciseId: quizId,
        source: 'story',
        independent: true,
        outcome: 'target',
        targets: expect.arrayContaining([expect.objectContaining({ dimension: 'listening' })]),
      }),
    ]),
  );
  expect(
    learned.some(
      ({ activity, teaches }) => activity === 'introduced' && (teaches?.length ?? 0) > 0,
    ),
  ).toBe(true);

  await click(page, 'Seguir la historia');
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  const row = page.getByTestId('learning-review-writing:lex.letter.a');
  await row.getByRole('button', { name: /^Abrir repaso rápido/ }).click();
  const dictation = studyOrStoryAnswer(page, 'foundation-bank-letter-a-dictate');
  await dictation.getByRole('textbox', exact('Tu respuesta en inglés')).fill('a');
  await expect(check).toBeDisabled();
  await click(page, 'Escuchar el mensaje');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'letterA');
  await expect(check).toBeEnabled();
  await check.click();
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
});

test('Story and Study share the personal spelling draft and distinguish support from assessment', async ({
  page,
  context,
  request,
}) => {
  const id = 'foundation-names';
  const name = 'Ana María López-García';
  const spelling = 'A-N-A / M-A-R-I-A / L-O-P-E-Z / G-A-R-C-I-A';
  await supplyTestMicrophone(page);
  await openFirstNameConversation(page);
  await readyOfflineShell(page, context);
  await storyChoice(page, 'open-name-foundation').click();
  await storyChoice(page, `practice-${id}`).click();
  const mission = await homeMission(request, id);
  await readTravelInstruction(page, mission);
  await answerTravelChoice(page, 'foundation-names-read', 'Ana');
  await readTravelInstruction(page, mission, 2);
  await click(page, 'Leer la transcripción');
  await answerTravelChoice(page, 'foundation-names-order-listen', 'L · U · Z');
  await listen(page, 'Escuchar a Sam');
  await studyOrStoryAnswer(page, 'foundation-names-letters-write')
    .getByRole('textbox', exact('Tu respuesta en inglés'))
    .fill('U L Z');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await click(page, 'Seguir la historia');

  const quizId = 'foundation-names-spell';
  await enterPracticeName(page, name);
  const input = studyOrStoryAnswer(page, quizId).getByRole(
    'textbox',
    exact('Tu respuesta en inglés'),
  );
  await input.fill(spelling);
  await expect.poll(async () => (await state(page)).travel.active?.answer.text).toBe(spelling);
  await click(page, 'Cerrar y volver');
  await page.reload();
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await openHomeFoundationStudy(page, id);
  await expect(input).toHaveValue(spelling);
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await click(page, 'Seguir la historia');
  await expect(page.getByTestId('speaking-studio')).toContainText('Modelo para comparar');
  await click(page, 'Grabar sin conexión');
  await expect(page.locator('body')).toHaveAttribute('data-encoded-recording', 'true');
  await click(page, 'Terminar grabación');
  await click(page, 'Escuchar ejemplo y mi grabación');
  await expect(page.locator('body')).toHaveAttribute('data-played-recording', 'true');
  await click(page, 'Ya revisé mi respuesta');
  const { user, travel, unifiedLearning } = await state(page);
  expect(user.name).toBe('Explorador');
  expect(travel.practiceName).toBe(name);
  expect(unifiedLearning.evidence).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        exerciseId: 'foundation-names-read',
        source: 'story',
        independent: true,
      }),
      expect.objectContaining({
        exerciseId: 'foundation-names-order-listen',
        source: 'story',
        independent: false,
        outcome: 'target',
        aids: expect.arrayContaining(['transcript']),
      }),
      expect.objectContaining({
        exerciseId: quizId,
        source: 'study',
        independent: false,
        outcome: 'target',
        aids: expect.arrayContaining(['guided']),
      }),
      expect.objectContaining({
        exerciseId: 'foundation-names-letters-write',
        source: 'story',
        independent: true,
        outcome: 'target',
      }),
      expect.objectContaining({
        exerciseId: 'foundation-names-say',
        activity: 'recording',
        source: 'study',
        independent: false,
        aids: expect.arrayContaining(['guided']),
      }),
    ]),
  );
  expect(
    unifiedLearning.evidence.some(
      ({ independent, targets }) =>
        independent && targets.some(({ dimension }) => dimension === 'speaking'),
    ),
  ).toBe(false);
  expect(travel.stamps).toEqual({});
});

for (const [lesson, speaker] of [
  ['foundation-greetings', 'sam'],
  ['foundation-digits', 'sam'],
  ['foundation-teens', 'luz'],
  ['foundation-place', 'sam'],
] as const) {
  test(`offline ${lesson} examples play the assigned ${speaker} recordings`, async ({
    page,
    context,
    request,
  }) => {
    const played = await traceVoiceMedia(page);
    const catalog: ChapterCatalog = await (
      await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
    ).json();
    const manifest: VoicePackManifest = await (
      await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.home.voicePack!)}`)
    ).json();
    await enterApp(page);
    await readyOfflineShell(page, context);
    await openHomeFoundationStudy(page, lesson);
    const play = async (phrase: string) => {
      const clip = findVoiceAsset(manifest, 'home', {
        phrase,
        purpose: 'grammar-example',
        characterId: speaker,
      })?.asset;
      expect(clip?.profileId).toBe(speaker + '.us.v1');
      const row = page
        .getByTestId('grammar-workbench')
        .getByText(phrase, { exact: true })
        .locator('..');
      await row.getByRole('button', exact('Escuchar frase')).click();
      await expect.poll(played).toContain(clip!.sha256);
      return clip!.sha256;
    };
    if (lesson === 'foundation-greetings') {
      const goodbye = await play('Goodbye');
      expect(goodbye).not.toBe(await play('Bye'));
      expect(goodbye).not.toBe(await play('Goodbye, Sam.'));
      return;
    }
    if (speaker === 'luz') {
      await play('seat');
      return;
    }
    if (lesson === 'foundation-place') {
      await click(page, 'Probar en la historia');
      const examples = page.getByTestId('grammar-workbench');
      await expect(examples.getByText('next to', { exact: true })).toHaveCount(1);
      await expect(examples.getByText('Where is the bus stop?', { exact: true })).toBeVisible();
      await expect(examples.getByText("Where's the bus stop?", { exact: true })).toBeVisible();
      await play("Where's");
      await play('It is near the library.');
      await click(page, 'Probar en la historia');
      await listen(page);
      await answerTravelChoice(page, 'foundation-place-listen', 'Parada A');
      return;
    }
    await play('Three books.');
    const two = await play('two');
    await click(page, 'Probar en la historia');
    await listen(page);
    await expect
      .poll(async () => (await played()).filter((digest) => digest === two).length)
      .toBe(2);
    await answerTravelChoice(page, 'foundation-digits-quantity', '2');
    await play('six');
  });
}

test('a missed bus number offers specific listening reinforcement offline', async ({
  page,
  context,
  request,
}) => {
  const played = await traceVoiceMedia(page);
  const systemCalls = await traceUnexpectedSystemVoice(page);
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const voice: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.home.voicePack!)}`)
  ).json();
  const busNumber = findVoiceAsset(voice, 'home', {
    phrase: 'Eight',
    context: 'home/foundation-digits-listen@voice-1',
    purpose: 'assessment',
  })?.asset;
  expect(busNumber).toMatchObject({ engine: 'kokoro-onnx', profileId: 'sam.us.v1' });
  expect(busNumber!.sha256).not.toBe(
    voice.assets[voice.aliases.home[assessmentVoiceKey('Eight')]].sha256,
  );
  await enterApp(page);
  await readyOfflineShell(page, context);
  const id = 'foundation-digits';
  const mission = await homeMission(request, id);
  await openHomeFoundationStudy(page, id);
  await readTravelInstruction(page, mission);
  await listen(page);
  await answerTravelChoice(page, 'foundation-digits-quantity', '2');
  await readTravelInstruction(page, mission, 2);
  await listen(page);
  await expect.poll(played).toContain(busNumber!.sha256);
  const quizId = 'foundation-digits-listen';
  await studyOrStoryAnswer(page, quizId).getByRole('radio', exact('9')).click();
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('Eight significa ocho.');
  await click(page, 'Repasar en otra escena');
  await expect(page.getByText('Refuerza una idea · 1 min', { exact: true })).toBeVisible();
  const reinforcementId = 'foundation-review-eight-guided';
  const reinforcement = studyOrStoryAnswer(page, reinforcementId);
  await expect(reinforcement).toContainText('Nine significa 9.');
  await click(page, 'Escuchar el mensaje');
  await reinforcement.getByRole('radio', exact('8')).click();
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  expect(await systemCalls()).toBe(0);
  expect((await state(page)).unifiedLearning.evidence).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        exerciseId: quizId,
        outcome: 'incorrect',
        error: 'vocabulary_sense',
      }),
      expect.objectContaining({
        exerciseId: reinforcementId,
        source: 'remediation',
        independent: false,
        outcome: 'target',
      }),
    ]),
  );
});

test('an assisted letter review waits for another recording without blocking other reviews', async ({
  page,
  context,
  request,
}) => {
  const target = { targetId: 'lex.letter.e', dimension: 'listening' } as const;
  const initialId = 'foundation-bank-letter-e-listen';
  const reviewId = 'foundation-bank-letter-e-support';
  const letterCard = page.getByTestId('learning-review-listening:lex.letter.e');
  const reviewButton = letterCard.getByRole('button', { name: /^Abrir repaso rápido:/ });
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  const feedback = page.getByTestId('answer-feedback');
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target.targetId, target.dimension);

  await observeAudio(page, request, { letterE: 'E' });
  await enterApp(page);
  await readyOfflineShell(page, context);
  const mission = await homeMission(request, 'foundation-letters-a');
  await openHomeFoundationStudy(page, mission.id);
  await readTravelInstruction(page, mission);
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await reviewButton.click();
  await click(page, 'Escuchar el mensaje');
  await studyOrStoryAnswer(page, initialId).getByRole('radio', exact('a')).click();
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'letterE');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio-rate', '1');
  await submit.click();
  await expect(feedback).toContainText('Escuchaste el nombre de E.');
  const incorrect = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) => exerciseId === initialId && activity === 'answer',
  );
  expect(incorrect).toMatchObject({
    contextId: 'home-check-in-initial',
    outcome: 'incorrect',
    error: 'vocabulary_sense',
    independent: true,
    targets: expect.arrayContaining([target]),
    listening: { activityId: initialId, phrase: 'E', mode: 'independent', rate: 1 },
  });

  await click(page, 'Volver al viaje');
  await reviewButton.click();
  const review = studyOrStoryAnswer(page, reviewId);
  await expect(review).toBeVisible();
  await click(page, 'Practicar con ayuda');
  await click(page, 'Escuchar el mensaje');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio', 'letterE');
  await expect(page.locator('body')).toHaveAttribute('data-completed-audio-rate', '0.75');
  await review.getByRole('radio', exact('E')).click();
  await submit.click();
  await expect(feedback).toContainText('¡Muy bien!');
  const assisted = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) => exerciseId === reviewId && activity === 'answer',
  );
  expect(assisted).toMatchObject({
    contextId: 'home-letter-coaching',
    outcome: 'target',
    source: 'remediation',
    independent: false,
    assistedListening: true,
    targets: expect.arrayContaining([target]),
    listening: {
      activityId: reviewId,
      phrase: 'E',
      mode: 'supported',
      rate: 0.75,
      digest: expect.stringMatching(/^[a-f0-9]{64}$/),
    },
  });
  expect(assisted!.listening!.digest).toBe(incorrect!.listening!.digest);
  expect(await mastery()).toMatchObject({
    independentSuccesses: 0,
    assistedListeningSuccesses: 1,
    pendingErrors: ['vocabulary_sense'],
    pendingListeningConfirmation: [
      { exerciseId: reviewId, contextId: 'home-letter-coaching', phrase: 'E' },
    ],
  });

  await click(page, 'Probar otra escena');
  await expect(page.getByText('Comprobación pendiente', { exact: true })).toBeVisible();
  await expect(page.getByText(/Puedes seguir con otros repasos\./)).toBeVisible();
  await expect(page.getByTestId(/^exercise-/)).toHaveCount(0);
  await expect(feedback).toHaveCount(0);
  await expect(page.getByRole('button', exact('Escuchar el mensaje'))).toHaveCount(0);
  await expect(submit).toHaveCount(0);
  await click(page, 'Volver al viaje');
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  const reopen = letterCard.getByRole('button', { name: /^Ver comprobación pendiente:/ });
  await expect(reopen).toBeVisible();
  await expect(reviewButton).toHaveCount(0);
  await reopen.click();
  await expect(page.getByText('Comprobación pendiente', { exact: true })).toBeVisible();
  await click(page, 'Volver al viaje');
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Inicio')).click();
  await click(page, 'Repaso rápido');
  await expect(submit).toBeVisible();
  await expect(page.getByText('Comprobación pendiente', { exact: true })).toHaveCount(0);
  await expect(studyOrStoryAnswer(page, 'foundation-bank-letter-e-confirm')).toHaveCount(0);
  expect(await mastery()).toMatchObject({
    independentSuccesses: 0,
    pendingErrors: ['vocabulary_sense'],
    pendingListeningConfirmation: [{ exerciseId: reviewId, phrase: 'E' }],
  });
});

test('cancelled listening help still requires a different independent recording', async ({
  page,
  context,
  request,
}) => {
  const firstId = 'foundation-digits-listen';
  const reviewId = 'foundation-review-eight';
  const target = { targetId: 'lex.number.8', dimension: 'listening' } as const;
  const systemCalls = await traceUnexpectedSystemVoice(page);
  const completedDigests = await traceVoiceMedia(page);
  await labelFirstChapterAudio(page, request, { ticket: 'Eight', seat: 'Number eight.' });
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const voice: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.home.voicePack!)}`)
  ).json();

  type MediaEvent = { clip: string; event: 'playing' | 'ended'; rate: number };
  type MediaProbe = Window & { listeningEvents: MediaEvent[]; heldHelp?: HTMLMediaElement };
  await page.addInitScript(() => {
    const probe = window as MediaProbe;
    probe.listeningEvents = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const rate = this.playbackRate;
      const clip = window.chapterAudioLabel(this.src);
      if (rate < 1) {
        this.loop = true;
        probe.heldHelp = this;
      }
      for (const event of ['playing', 'ended'] as const) {
        this.addEventListener(
          event,
          () => {
            void clip.then((label) => {
              if (label) probe.listeningEvents.push({ clip: label, event, rate });
            });
          },
          { once: true },
        );
      }
      return play.call(this);
    };
  });
  const mediaEvents = () => page.evaluate(() => (window as MediaProbe).listeningEvents);
  const currentListening = async () => (await state(page)).travel.active?.listening;
  const answerFor = async (id: string) =>
    (await state(page)).unifiedLearning.evidence.find(
      ({ exerciseId, activity }) => exerciseId === id && activity === 'answer',
    );
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target.targetId, target.dimension);

  await enterApp(page);
  await readyOfflineShell(page, context);
  const mission = await homeMission(request, 'foundation-digits');
  await openHomeFoundationStudy(page, mission.id);
  await readTravelInstruction(page, mission);
  await listen(page);
  await answerTravelChoice(page, 'foundation-digits-quantity', '2');
  await readTravelInstruction(page, mission, 2);
  await expect(studyOrStoryAnswer(page, firstId)).toBeVisible();

  await click(page, 'Escuchar el mensaje');
  await expect.poll(mediaEvents).toContainEqual({ clip: 'ticket', event: 'ended', rate: 1 });
  await expect.poll(currentListening).toMatchObject({
    activityId: firstId,
    chapterId: 'home',
    mode: 'independent',
    rate: 1,
  });
  const normal = (await currentListening())!;
  const ticket = voice.assets[normal.assetId];
  expect(ticket.text).toBe('Eight');
  expect(normal.digest).toBe(ticket.sha256);

  await click(page, 'Practicar con ayuda');
  await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
  expect((await state(page)).travel.active?.guidedListening).toBeUndefined();
  await click(page, 'Escuchar el mensaje');
  await expect.poll(mediaEvents).toContainEqual({ clip: 'ticket', event: 'playing', rate: 0.75 });
  await click(page, 'Detener el mensaje');
  await expect
    .poll(() => page.evaluate(() => (window as MediaProbe).heldHelp?.getAttribute('src')))
    .toBeNull();
  expect(await mediaEvents()).not.toContainEqual({ clip: 'ticket', event: 'ended', rate: 0.75 });
  expect((await state(page)).travel.active?.guidedListening).toBe(true);
  expect(await currentListening()).toEqual(normal);

  await studyOrStoryAnswer(page, firstId).getByRole('radio', exact('8')).click();
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await expect(page.getByText(/^Práctica con ayuda completada\./)).toBeVisible();
  await expect
    .poll(() => answerFor(firstId))
    .toMatchObject({
      source: 'study',
      outcome: 'target',
      contextId: 'home-bus-ticket',
      targets: expect.arrayContaining([target]),
      assistedListening: true,
      independent: false,
      aids: expect.arrayContaining(['guided']),
      listening: normal,
    });
  expect(await mastery()).toMatchObject({
    state: 'guided_practice',
    independentSuccesses: 0,
    assistedSuccesses: 1,
    assistedListeningSuccesses: 1,
    pendingListeningConfirmation: [
      {
        exerciseId: firstId,
        contextId: 'home-bus-ticket',
        phrase: 'Eight',
        assetId: normal.assetId,
        digest: ticket.sha256,
      },
    ],
  });

  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  const reviewCard = page.getByTestId('learning-review-listening:lex.number.8');
  await expect(reviewCard).toContainText('Aciertos del objetivo con ayuda: 1');
  await reviewCard.getByRole('button', { name: /^Abrir repaso rápido:/ }).click();
  const confirmation = studyOrStoryAnswer(page, reviewId);
  await expect(
    page.getByText('Comprueba tu comprensión con otro mensaje a velocidad normal.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('radio', exact('8')).click();
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  await expect(submit).toBeDisabled();
  await click(page, 'Escuchar el mensaje');
  await expect.poll(mediaEvents).toContainEqual({ clip: 'seat', event: 'ended', rate: 1 });
  await submit.click();
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');

  const independent = await answerFor(reviewId);
  expect(independent).toMatchObject({
    source: 'review',
    outcome: 'target',
    contextId: 'home-boarding-seat-number',
    targets: expect.arrayContaining([target]),
    independent: true,
    aids: [],
    listening: {
      activityId: reviewId,
      chapterId: 'home',
      phrase: 'Number eight.',
      mode: 'independent',
      rate: 1,
    },
  });
  const { assetId: confirmedAssetId, digest } = independent!.listening!;
  expect(confirmedAssetId).not.toBe(normal.assetId);
  const seat = voice.assets[confirmedAssetId];
  expect(seat.text).toBe('Number eight.');
  expect(digest).toBe(seat.sha256);
  expect(seat.sha256).not.toBe(ticket.sha256);
  await expect.poll(completedDigests).toEqual(expect.arrayContaining([ticket.sha256, seat.sha256]));
  expect(await mastery()).toMatchObject({
    state: 'independent_performance',
    independentSuccesses: 1,
    assistedSuccesses: 1,
    assistedListeningSuccesses: 1,
  });
  expect((await mastery()).pendingListeningConfirmation).toBeUndefined();
  expect(await systemCalls()).toBe(0);
});

test('Sam keeps the selected speed across repair phrases and restores the saved speed on the next activity', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await observeAudio(page, request, {
    first: "I don't understand.",
    second: 'Can you repeat that, please?',
  });
  await enterApp(page);
  await click(page, 'Configuración');
  await page.getByRole('radio', exact('Velocidad 0.9×')).click();
  await click(page, 'Guardar configuración de voz');
  await expect(page.getByText('Configuración de voz guardada en este dispositivo.')).toBeVisible();
  await click(page, 'Cerrar configuración');
  await openHomeFoundationStudy(page, 'foundation-repair');
  await readTravelInstruction(page, await homeMission(request, 'foundation-repair'));
  await listen(page);
  await answerTravelChoice(page, 'foundation-repair-command', 'Leer');

  const examples = page.getByTestId('grammar-workbench');
  await expect(examples).toContainText('Si necesitas oírlo otra vez');
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-completed-audio', 'first');
  await expect(body).toHaveAttribute('data-completed-audio-rate', '0.9');
  await click(page, 'Velocidad de reproducción 0.9×');
  await page.getByRole('radio', exact('Muy lenta 0.6×')).click();
  const phrases = examples.getByRole('button', exact('Escuchar frase'));
  for (const [index, label] of [
    [1, 'second'],
    [0, 'first'],
  ] as const) {
    await phrases.nth(index).click();
    await expect(body).toHaveAttribute('data-completed-audio', label);
    await expect(body).toHaveAttribute('data-completed-audio-rate', '0.6');
    await expect(page.getByRole('button', exact('Velocidad de reproducción 0.6×'))).toBeVisible();
  }
  await click(page, 'Probar en la historia');
  await expect(examples).toContainText('Si una palabra no se entiende');
  await expect(page.getByRole('button', exact('Velocidad de reproducción 0.9×'))).toBeVisible();
});

test('Home repair stays reviewable offline from Mexico after removing the Home media pack', async ({
  page,
  context,
  request,
  networkGuard,
}) => {
  const start = Date.UTC(2026, 10, 20, 18);
  await page.clock.setFixedTime(start);
  await enterApp(page);
  const id = 'foundation-repair';
  const mission = await homeMission(request, id);
  await openHomeFoundationStudy(page, id);
  await readTravelInstruction(page, mission);
  await listen(page);
  await answerTravelChoice(page, 'foundation-repair-command', 'Leer');
  await readTravelInstruction(page, mission, 3);
  await answerTravelChoice(page, 'foundation-repair-meaning', 'La primera');
  const taughtCheck = studyOrStoryAnswer(page, 'foundation-repair-repeat').getByRole(
    'textbox',
    exact('Tu respuesta en inglés'),
  );
  await taughtCheck.fill('Can you repeat that, please?');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await click(page, 'Seguir la historia');
  await click(page, 'Ahora no puedo hablar');
  await click(page, 'Volver al viaje');

  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, '2. Ciudad de México');
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId('chapter-lesson-mexico')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await removeHomePack(page);
  const requestsBefore = networkGuard.attempted.filter((url) =>
    url.includes('/chapter-packs/'),
  ).length;
  await page.clock.setFixedTime(start + 8 * 86_400_000);
  await page.reload();
  await expect(page.getByRole('button', exact('Continuar capítulo 2'))).toBeVisible();
  await page.getByRole('tab', exact('Perfil')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId('learning-review-writing:lex.home.can-you-repeat-that-please')
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  const archived = studyOrStoryAnswer(page, 'foundation-review-repeat').getByRole(
    'textbox',
    exact('Tu respuesta en inglés'),
  );
  await expect(archived).toBeVisible();
  await expect(page.getByRole('button', exact('Escuchar el mensaje'))).toHaveCount(0);
  await archived.fill('Again, please.');
  await archived.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  expect((await state(page)).unifiedLearning.evidence).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        exerciseId: 'foundation-repair-repeat',
        source: 'study',
        independent: true,
      }),
      expect.objectContaining({
        exerciseId: 'foundation-review-repeat',
        source: 'review',
        independent: true,
        materialVersion: expect.stringMatching(/^home:/),
      }),
    ]),
  );
  expect(networkGuard.attempted.filter((url) => url.includes('/chapter-packs/'))).toHaveLength(
    requestsBefore,
  );
});
