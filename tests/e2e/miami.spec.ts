import { readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  voiceManifestPath,
  type ChapterCatalog,
  type ChapterPack,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  travelStepVocabulary,
  type OfflineState,
  type TravelMission,
} from '@lingoquest/offline-engine';
import type { APIRequestContext, Page } from '@playwright/test';
import {
  miamiAlternateExperiencePath,
  miamiScenarioPaths,
} from '../../content/source/miami-scenario-review';
import { getVoiceCharacterId } from '../../content/voice/registry';
import {
  capture,
  click,
  exact,
  expect,
  initialChapterTimeout,
  readyOfflineShell,
  state,
  test,
  traceUnexpectedSystemVoice,
  traceVoiceMedia,
} from './helpers';

const catalogUrl = `/chapter-packs/${CHAPTER_CATALOG_FILE}`;
const adventureLabel = 'Explorar aventura de este capítulo';
const continueStory = 'Seguir la historia';
const fullClip = { timeout: 30_000 };
const exerciseInput = (page: Page, id: string) =>
  page.getByTestId(`exercise-${id}`).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, id: string) => page.getByTestId(`story-choice-${id}`).click();
const getProgress = async (page: Page) => ((await state(page)) as OfflineState).chapterProgress;
const storyCheckpoint = async (page: Page) => (await getProgress(page))?.miami?.travel.active;
const studyCheckpoint = async (page: Page) => (await getProgress(page))?.miami?.study?.active;
const stateProbes = {
  'miami-save-photo-details': 'Kim took the photo last June.',
  'miami-report-preparations': "I haven't checked the passports yet.",
};

type Exercise = Extract<TravelMission['steps'][number], { type: 'exercise' }>;
type Instruction = Exclude<TravelMission['steps'][number], Exercise>;

declare global {
  interface Window {
    finishedListeningRates: { rate: number; pitch: boolean }[];
  }
}

async function readPack(request: APIRequestContext, catalog: ChapterCatalog, chapterId: string) {
  const response = await request.get(
    `/chapter-packs/${catalog.chapters[chapterId].revision}/${chapterId}.json`,
  );
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as ChapterPack;
}

async function readMiami(request: APIRequestContext) {
  const response = await request.get(catalogUrl);
  expect(response.ok()).toBeTruthy();
  const catalog: ChapterCatalog = await response.json();
  const pack = await readPack(request, catalog, 'miami');
  if (!pack.story) throw new Error('Miami Story is missing from the current catalog.');
  const voicePack = catalog.chapters.miami.voicePack;
  if (!voicePack) throw new Error('Miami voice pack is missing from the current catalog.');
  const voiceResponse = await request.get(`/chapter-packs/${voiceManifestPath(voicePack)}`);
  expect(voiceResponse.ok()).toBeTruthy();
  return {
    pack,
    missions: pack.story.chapter.missions as unknown as TravelMission[],
    voices: (await voiceResponse.json()) as VoicePackManifest,
  };
}

async function enterExplorer(page: Page) {
  await page.goto('/');
  await page
    .getByRole('button', exact('Explorar primero'))
    .click({ timeout: initialChapterTimeout });
}

async function openMiami(page: Page) {
  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, '7. Miami');
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId('chapter-lesson-miami')).toBeVisible({
    timeout: initialChapterTimeout,
  });
}

async function advanceInstruction(page: Page, mission: TravelMission, step: Instruction) {
  const pane = page.locator(`[id="travel-step-id-${step.id}"]`);
  await expect(pane).toBeVisible();
  if (step.type === 'dialogue') {
    await page
      .getByRole('button', { name: /^(Continuar|Escuchar la conversación|Completar misión)$/ })
      .click();
  } else if (step.type === 'speak') {
    await click(page, 'Ahora no puedo hablar');
  } else {
    const words = travelStepVocabulary(mission, step);
    for (const [index, word] of words.entries()) {
      await expect(pane.getByRole('button', exact(`Escuchar: ${word.term}`))).toBeVisible();
      await click(page, index === words.length - 1 ? 'Ver la explicación' : 'Siguiente palabra');
    }
    await expect(pane.getByTestId('grammar-workbench')).toBeVisible();
    await click(page, 'Probar en la historia');
  }
}

async function chooseAnswer(page: Page, step: Exercise, correct = true) {
  const option = step.exercise.options?.find(
    ({ id }) => (id === step.exercise.correctOptionId) === correct,
  );
  if (!option) throw new Error(`Missing choice for ${step.id}.`);
  await page.getByTestId(`exercise-${step.id}`).getByRole('radio', exact(option.text)).click();
  await click(page, 'Comprobar respuesta');
}

async function answerExercise(page: Page, step: Exercise) {
  if (step.exercise.options?.length) {
    await chooseAnswer(page, step);
    return;
  }
  const answer =
    step.id === 'miami-personal-experiences'
      ? "I've tried Cuban coffee. I've never taken the train to the airport."
      : step.exercise.acceptedAnswers[0];
  if (!answer) throw new Error(`No reviewed sample for ${step.id}`);
  if (step.exercise.type === 'reorder') {
    const item = page.getByTestId(`exercise-${step.id}`);
    for (const token of answer.split(' '))
      await item.getByRole('button', exact(`Agregar palabra: ${token}`)).click();
    await click(page, 'Comprobar respuesta');
    return;
  }
  const input = exerciseInput(page, step.id);
  await input.fill(answer);
  if (step.exercise.ungradable) await click(page, 'Revisar mi respuesta');
  else await input.press('Enter');
}

async function exportAndRestore(page: Page) {
  await page.getByRole('tab', exact('Perfil')).click();
  const download = page.waitForEvent('download');
  await click(page, 'Exportar mis datos');
  const path = await (await download).path();
  if (!path) throw new Error('Miami backup did not download.');
  const buffer = readFileSync(path);
  const backup: { state: OfflineState } = JSON.parse(buffer.toString());
  const picker = page.waitForEvent('filechooser');
  await click(page, 'Restaurar respaldo');
  await (await picker).setFiles({ name: 'miami.json', mimeType: 'application/json', buffer });
  await click(page, 'Reemplazar con este respaldo');
  await expect(page.getByText('Respaldo restaurado en este dispositivo.')).toBeVisible();
  return backup.state;
}

async function traceListeningRates(page: Page) {
  await page.addInitScript(() => {
    window.finishedListeningRates = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (this.src.startsWith('blob:')) {
        this.addEventListener(
          'ended',
          () => {
            window.finishedListeningRates.push({
              rate: this.playbackRate,
              pitch: this.preservesPitch,
            });
          },
          { once: true },
        );
      }
      return play.call(this);
    };
  });
  return () => page.evaluate(() => window.finishedListeningRates);
}

async function playListening(page: Page, step: Exercise) {
  await click(page, step.listeningButton ?? 'Escuchar el mensaje');
}

function listeningAsset(voices: VoicePackManifest, step: Exercise) {
  const clip = findVoiceAsset(voices, 'miami', {
    purpose: 'assessment',
    phrase: step.audio,
    context: `miami/${step.id}@voice-1`,
  });
  if (!clip) throw new Error(`Missing formal recording for ${step.id}.`);
  return clip;
}

test('direct U07 Study keeps slow listening supported and clears dual review pending with a new recording', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const { pack, missions, voices } = await readMiami(request);
  const mission = missions.find(({ id }) => id === 'miami-experiences');
  if (!mission) throw new Error('Miami experience mission is missing.');
  const heard = await traceVoiceMedia(page);
  const rates = await traceListeningRates(page);
  const systemVoiceCalls = await traceUnexpectedSystemVoice(page);
  await enterExplorer(page);
  await openMiami(page);
  await readyOfflineShell(page, context);
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Experiencias que compartimos');
  for (const id of ['u07_l01', 'u07_l02', 'u07_l03', 'u07_l04'])
    await expect(page.getByTestId(`textbook-lesson-${id}`)).toBeVisible();
  await click(page, 'Ver misiones de Miami');
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  await expect.poll(async () => (await studyCheckpoint(page))?.missionId).toBe(mission.id);
  expect((await getProgress(page))?.miami?.travel.completed).toEqual({});

  let reachedListening = false;
  const instructionIds: string[] = [];
  for (const step of mission.steps) {
    if (step.type !== 'exercise') {
      await advanceInstruction(page, mission, step);
      if (step.type === 'teach') instructionIds.push(step.id);
      continue;
    }
    if (!step.audio) throw new Error(`${step.id} precedes the first experience listening item.`);
    expect(step.id).toBe('miami-ever-listen');
    expect(instructionIds).toContain('miami-teach-ever');
    reachedListening = true;
    const clip = listeningAsset(voices, step);
    await capture(page, 'miami-study-listening');

    await playListening(page, step);
    await click(page, 'Detener el mensaje');
    expect((await studyCheckpoint(page))?.audioPlayed).toBeUndefined();
    expect((await studyCheckpoint(page))?.listening).toBeUndefined();
    await expect(page.getByRole('button', exact('Comprobar respuesta'))).toBeDisabled();

    await click(page, 'Practicar con ayuda');
    const heardBeforeHelp = (await heard()).length;
    const ratesBeforeHelp = (await rates()).length;
    await playListening(page, step);
    await expect
      .poll(async () => (await heard()).slice(heardBeforeHelp), fullClip)
      .toContain(clip.asset.sha256);
    await expect
      .poll(async () => (await rates()).slice(ratesBeforeHelp), fullClip)
      .toContainEqual({
        rate: 0.75,
        pitch: true,
      });
    await expect
      .poll(async () => (await studyCheckpoint(page))?.listening)
      .toMatchObject({
        activityId: step.id,
        assetId: clip.assetId,
        chapterId: 'miami',
        digest: clip.asset.sha256,
        mode: 'supported',
        rate: 0.75,
        revision: voices.revision,
      });

    await click(page, 'Velocidad de reproducción 0.75×');
    await page.getByRole('radio', exact('Normal 1×')).click();
    const ratesBeforeNormal = (await rates()).length;
    await playListening(page, step);
    await expect
      .poll(async () => (await rates()).slice(ratesBeforeNormal), fullClip)
      .toContainEqual({
        rate: 1,
        pitch: true,
      });
    await chooseAnswer(page, step, false);
    await expect
      .poll(async () => (await studyCheckpoint(page))?.result)
      .toMatchObject({ outcome: 'incorrect', errorType: 'miami_fact' });
    await click(page, 'Intentar otra vez');
    await click(page, 'Leer la transcripción');
    await chooseAnswer(page, step);
    await expect.poll(async () => (await studyCheckpoint(page))?.result?.outcome).toBe('target');
    const answers = (await state(page)).unifiedLearning.evidence.filter(
      ({ activity, exerciseId }) => activity === 'answer' && exerciseId === step.id,
    );
    expect(answers).toEqual([
      expect.objectContaining({ source: 'study', independent: false, outcome: 'incorrect' }),
      expect.objectContaining({
        source: 'study',
        independent: false,
        aids: expect.arrayContaining(['guided', 'retry', 'transcript']),
        targets: expect.arrayContaining([
          expect.objectContaining({
            targetId: 'lq-miami-experiences.ever',
            dimension: 'listening',
          }),
        ]),
      }),
    ]);
    break;
  }
  expect(reachedListening).toBe(true);
  await click(page, continueStory);
  const noteBoard = page.getByTestId('travel-experience-board');
  for (const [index, id] of [
    'miami-ask-experiences',
    'miami-choose-experience-activity',
  ].entries()) {
    for (const probe of miamiAlternateExperiencePath[index]) {
      if (probe.person) {
        const name = probe.person[0].toUpperCase() + probe.person.slice(1);
        await noteBoard.getByRole('button', exact(`Hablar con ${name}`)).click();
      }
      await exerciseInput(page, id).fill(probe.input);
      await exerciseInput(page, id).press('Enter');
      await expect
        .poll(async () => (await studyCheckpoint(page))?.result?.outcome)
        .toBe(probe.outcome ?? 'target');
      await click(page, probe.repeat ? 'Hacer otra pregunta' : continueStory);
    }
  }
  expect((await state(page)).unifiedLearning.evidence).toContainEqual(
    expect.objectContaining({
      exerciseId: 'miami-ask-experiences',
      source: 'study',
      outcome: 'communication_only',
      targets: [],
    }),
  );
  expect(await systemVoiceCalls()).toBe(0);
  expect((await getProgress(page))?.miami?.travel.active).toBeUndefined();
  const targetId = 'lq-miami-experiences.ever';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, targetId, 'listening');
  expect(await mastery()).toMatchObject({
    pendingErrors: ['miami_fact'],
    pendingListeningConfirmation: [expect.objectContaining({ exerciseId: 'miami-ever-listen' })],
  });
  await click(page, 'Cerrar y volver');
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId(`learning-review-listening:${targetId}`)
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  const activities = pack.story!.practice as Exercise[];
  const guided = activities.find(({ id }) => id === 'miami-repair-ever-listen');
  if (!guided?.audio) throw new Error('Miami listening repair is missing.');
  await expect(page.getByTestId(`exercise-${guided.id}`)).toBeVisible();
  const guidedClip = listeningAsset(voices, guided);
  const beforeRepair = (await heard()).length;
  await playListening(page, guided);
  await expect
    .poll(async () => (await heard()).slice(beforeRepair), fullClip)
    .toContain(guidedClip.asset.sha256);
  await chooseAnswer(page, guided);
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await click(page, 'Probar otra escena');
  const confirmation = activities.find(({ id }) => id === 'miami-confirm-ever-listen');
  if (!confirmation?.audio) throw new Error('Miami independent listening confirmation is missing.');
  await expect(page.getByTestId(`exercise-${confirmation.id}`)).toBeVisible();
  await expect(
    page.getByText('Comprueba tu comprensión con otro mensaje a velocidad normal.'),
  ).toBeVisible();
  const confirmedClip = listeningAsset(voices, confirmation);
  expect(confirmedClip.asset.sha256).not.toBe(guidedClip.asset.sha256);
  expect(confirmation.audio).not.toBe(guided.audio);
  await capture(page, 'miami-listening-confirmation');
  const beforeConfirmation = (await heard()).length;
  await playListening(page, confirmation);
  await expect
    .poll(async () => (await heard()).slice(beforeConfirmation), fullClip)
    .toContain(confirmedClip.asset.sha256);
  await chooseAnswer(page, confirmation);
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await expect.poll(mastery).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
  expect((await mastery()).pendingListeningConfirmation).toBeUndefined();
  expect(
    (await state(page)).unifiedLearning.evidence.find(
      ({ exerciseId, activity }) => activity === 'answer' && exerciseId === confirmation.id,
    ),
  ).toMatchObject({
    source: 'remediation',
    independent: true,
    listening: {
      activityId: confirmation.id,
      assetId: confirmedClip.assetId,
      digest: confirmedClip.asset.sha256,
      mode: 'independent',
      rate: 1,
    },
  });
  expect(await systemVoiceCalls()).toBe(0);
});

test('installed Miami card and legacy U07 records survive the adventure upgrade', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(150_000);
  const legacyResponse = await request.get('/chapter-packs/catalog-v20.json');
  expect(legacyResponse.ok()).toBeTruthy();
  const legacy: ChapterCatalog = await legacyResponse.json();
  const guide = await readPack(request, legacy, 'miami');
  const voice = legacy.chapters.miami.voicePack;
  if (!voice) throw new Error('Miami guide has no compatible voice pack.');
  const guideVoices: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(voice)}`)
  ).json();
  const phrase = guide.lesson.dialogue[0];
  const guideClip = findVoiceAsset(guideVoices, 'miami', {
    phrase: phrase.en,
    characterId: getVoiceCharacterId('miami', phrase.speaker!),
    purpose: 'lesson-dialogue',
    context: 'card-1:dialogue:1',
  });
  if (!guideClip) throw new Error('The legacy Miami dialogue clip is missing.');
  const heard = await traceVoiceMedia(page);
  const { pack: current } = await readMiami(request);
  expect(guide.story).toBeUndefined();
  expect(current.revision).toBeGreaterThan(guide.revision);
  expect(current.lesson).toEqual(guide.lesson);
  const legacyRoute = `**${catalogUrl}`;
  await context.route(legacyRoute, (route) => route.fulfill({ json: legacy }));
  await enterExplorer(page);
  await openMiami(page);
  const card = page.getByTestId('chapter-lesson-miami');
  const adventure = card.getByRole('button', exact(adventureLabel));
  await expect(adventure).toHaveCount(0);
  const { answerIndex, options } = guide.lesson.question;
  await card.getByRole('radio', exact(options[answerIndex])).click();
  await card.getByRole('button', exact('Comprobar respuesta')).click();
  await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
  const oldAnswer = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) =>
      exerciseId === 'published.miami.card-1.question' && activity === 'answer',
  );
  expect(oldAnswer).toMatchObject({ independent: false, source: 'study' });

  // Seed a historical U07 completion without issuing any new RPG evidence.
  // Carga una lección histórica de U07 sin otorgar evidencia nueva de la aventura.
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const data = JSON.parse(localStorage.getItem(key)!);
    data.completedLessons = [...new Set([...data.completedLessons, 'u07_l01'])];
    localStorage.setItem(key, JSON.stringify(data));
  });
  await context.unroute(legacyRoute);
  await readyOfflineShell(page, context);
  await page.reload();
  await openMiami(page);
  await expect(adventure).toHaveCount(0);
  expect((await state(page)).completedLessons).toContain('u07_l01');
  await card.getByRole('button', exact(`Escuchar ${phrase.en}`)).click();
  await expect.poll(heard, fullClip).toContain(guideClip.asset.sha256);

  await context.setOffline(false);
  const currentPackRoute = `**/chapter-packs/${current.revision}/miami.json`;
  const corrupted = currentPackRoute.replace('**', '');
  const validResponse = await request.get(corrupted);
  const tampered = Buffer.from(await validResponse.body());
  tampered[tampered.length - 2] ^= 1;
  await context.route(currentPackRoute, (route) =>
    route.fulfill({ body: tampered, contentType: 'application/json' }),
  );
  await click(page, 'Cerrar y volver');
  await openMiami(page);
  await expect(adventure).toHaveCount(0);
  await expect(card.getByText(guide.lesson.dialogue[0].en, { exact: true })).toBeVisible();
  expect((await state(page)).unifiedLearning.evidence).toContainEqual(oldAnswer);

  await context.unroute(currentPackRoute);
  await click(page, 'Cerrar y volver');
  await openMiami(page);
  await expect(adventure).toBeVisible({ timeout: initialChapterTimeout });
  await context.setOffline(true);
  await adventure.click();
  await expect(page.getByTestId('story-scene-miami-postcard-scene')).toBeVisible();
  const upgraded = (await state(page)) as OfflineState;
  expect(upgraded.completedLessons).toContain('u07_l01');
  expect(upgraded.unifiedLearning.evidence).toContainEqual(oldAnswer);
  expect(upgraded.chapterProgress?.miami?.travel.completed).toEqual({});
  expect(
    upgraded.unifiedLearning.evidence.filter(
      ({ exerciseId }) => exerciseId === 'published.miami.card-1.grammar',
    ),
  ).toEqual([
    expect.objectContaining({
      activity: 'introduced',
      independent: false,
      materialVersion: 'miami:7',
    }),
  ]);
  expect(
    upgraded.unifiedLearning.evidence.filter(
      ({ independent, targets }) =>
        independent && targets.some(({ targetId }) => targetId.startsWith('lq-miami-experiences.')),
    ),
  ).toEqual([]);
});

test('Miami completes five mobile RPG missions and the picnic offline while keeping scenario state across entry points', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(480_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const { missions, voices } = await readMiami(request);
  expect(missions.map(({ id }) => id)).toEqual([
    'miami-postcard',
    'miami-experiences',
    'miami-photo',
    'miami-ready',
    'miami-picnic',
  ]);
  const heard = await traceVoiceMedia(page);
  const systemVoiceCalls = await traceUnexpectedSystemVoice(page);
  await enterExplorer(page);
  await openMiami(page);
  await readyOfflineShell(page, context);
  await click(page, adventureLabel);
  await expect(page.getByTestId('story-scene-miami-postcard-scene')).toBeVisible();
  await capture(page, 'miami-postcard');
  await page.getByTestId('story-hotspot-miami-lisbon-postcard-copy-open').click();
  await choice(page, 'miami-share-postcard');

  let restoredDraft = false;
  const checkedReplies = new Set<string>();
  const scenarioIds = new Set<string>();
  for (const mission of missions) {
    if (mission.id !== 'miami-postcard')
      await page.getByTestId(`story-hotspot-${mission.id}-open`).click();
    await choice(page, `${mission.id}-start`);
    const path = mission.scenario && miamiScenarioPaths[mission.scenario.id]?.flat();
    if (mission.scenario && !path)
      throw new Error(`Missing reviewed path for ${mission.scenario.id}.`);
    if (mission.scenario) scenarioIds.add(mission.scenario.id);
    let probeIndex = 0;
    for (const step of mission.steps) {
      if (step.type !== 'exercise') {
        await advanceInstruction(page, mission, step);
        continue;
      }
      await expect(page.getByTestId(`exercise-${step.id}`)).toBeVisible();
      if (step.scenarioTurn) {
        const board = page.getByTestId('travel-experience-board');
        await expect(board).toBeVisible();
        const rejected = stateProbes[step.id as keyof typeof stateProbes];
        if (rejected) {
          const before = (await storyCheckpoint(page))?.scenario;
          await exerciseInput(page, step.id).fill(rejected);
          await exerciseInput(page, step.id).press('Enter');
          await expect
            .poll(async () => (await storyCheckpoint(page))?.result?.outcome)
            .toBe('context_mismatch');
          expect((await storyCheckpoint(page))?.scenario).toEqual(before);
          await click(page, 'Intentar otra vez');
        }
        for (;;) {
          const probe = path && path[probeIndex++];
          if (!probe)
            throw new Error(`Missing review input for ${step.id} after ${probeIndex} turns.`);
          if (probe.person) {
            const name = probe.person[0].toUpperCase() + probe.person.slice(1);
            await board.getByRole('button', exact(`Hablar con ${name}`)).click();
            await expect
              .poll(async () => (await storyCheckpoint(page))?.scenarioSpeaker)
              .toBe(probe.person);
          }
          const old = await storyCheckpoint(page);
          if (!old?.scenario) throw new Error(`No saved scenario for ${step.id}.`);
          const input = exerciseInput(page, step.id);
          if (mission.id === 'miami-ready' && !restoredDraft) {
            const draft = probe.input.slice(0, Math.floor(probe.input.length / 2));
            await input.fill(draft);
            await expect.poll(async () => (await storyCheckpoint(page))?.answer.text).toBe(draft);
            await click(page, 'Cerrar y volver');
            await page.getByRole('tab', exact('Aprender')).click();
            await click(page, 'Estudiar en Miami');
            await click(page, 'Practicar las misiones');
            await click(page, mission.title);
            await expect
              .poll(async () => (await studyCheckpoint(page))?.missionId)
              .toBe(mission.id);
            expect((await studyCheckpoint(page))?.answer.text).toBeUndefined();
            await click(page, 'Cerrar y volver');
            await click(page, 'Cerrar y volver');
            await page.reload();
            const backedUp = await exportAndRestore(page);
            expect(backedUp.chapterProgress?.miami?.travel.active).toMatchObject({
              scenario: old.scenario,
              scenarioSpeaker: old.scenarioSpeaker,
              answer: { text: draft },
            });
            await openMiami(page);
            await click(page, adventureLabel);
            await expect(input).toHaveValue(draft);
            expect((await storyCheckpoint(page))?.scenario).toEqual(old.scenario);
            await board.scrollIntoViewIfNeeded();
            await capture(page, 'miami-checklist');
            await click(page, 'Pedir una pista');
            restoredDraft = true;
          }
          const beforeAudio = (await heard()).length;
          const answerCount = (await state(page)).unifiedLearning.evidence.filter(
            ({ activity, exerciseId }) => activity === 'answer' && exerciseId === step.id,
          ).length;
          await input.fill(probe.input);
          if (step.id === 'miami-assign-preparations') {
            const submit = page.getByRole('button', exact('Comprobar respuesta'));
            await expect(submit).toBeEnabled();
            await submit.evaluate((button: HTMLElement) => {
              button.click();
              button.click();
            });
          } else {
            await input.press('Enter');
          }
          const outcome = probe.outcome ?? 'target';
          await expect
            .poll(async () => (await storyCheckpoint(page))?.result?.outcome)
            .toBe(outcome);
          const result = await storyCheckpoint(page);
          expect(
            (await state(page)).unifiedLearning.evidence.filter(
              ({ activity, exerciseId }) => activity === 'answer' && exerciseId === step.id,
            ),
          ).toHaveLength(answerCount + 1);
          if (outcome !== 'target' && outcome !== 'communication_only') {
            expect(result?.scenario).toEqual(old.scenario);
            await click(page, 'Intentar otra vez');
            continue;
          }
          if (probe.reply) expect(result?.scenarioReply?.line.en).toBe(probe.reply);
          if (step.id === 'miami-assign-preparations') {
            const passports = board.getByTestId('travel-experience-work-passports');
            await expect(passports).toContainText('Tú · Compromiso');
            if (probe.repeat) {
              await passports.scrollIntoViewIfNeeded();
              await capture(page, 'miami-commitment');
            }
          }
          if (step.id === 'miami-change-preparation-owner')
            await expect(board.getByTestId('travel-experience-work-folder')).toContainText(
              'Kim · Compromiso',
            );
          if (step.id === 'miami-ask-experiences' && !probe.repeat) {
            const note = board.getByTestId('travel-experience-note-nico-train');
            await note.scrollIntoViewIfNeeded();
            await capture(page, 'miami-experiences');
          }
          if (step.id === 'miami-save-photo-details' && !probe.repeat) {
            const note = board.getByTestId('travel-experience-note-record-kim-photo');
            await note.scrollIntoViewIfNeeded();
            await capture(page, 'miami-timeline');
          }
          if (
            result?.scenarioReply &&
            /^(miami-check-preparations|miami-report-preparations)$/.test(step.id) &&
            !checkedReplies.has(step.id)
          ) {
            const { line, speaker } = result.scenarioReply;
            const reply = page.getByTestId('travel-story-reply');
            await expect(reply).toContainText(line.en);
            await expect(reply).toContainText(speaker);
            const clip = findVoiceAsset(voices, 'miami', {
              characterId: getVoiceCharacterId('miami', speaker),
              phrase: line.en,
              purpose: 'npc-reply',
              context: step.id,
            });
            if (!clip) throw new Error(`Missing ${speaker} reply recording for ${step.id}.`);
            await reply.getByRole('button', exact('Escuchar frase')).click();
            await expect
              .poll(async () => (await heard()).slice(beforeAudio), fullClip)
              .toContain(clip.asset.sha256);
            checkedReplies.add(step.id);
          }
          if (mission.id === 'miami-picnic' && probeIndex === 1) {
            await board.scrollIntoViewIfNeeded();
            await capture(page, 'miami-picnic');
          }
          if (probe.repeat) {
            await page
              .getByRole('button', { name: /^(Hacer otra pregunta|Seguir conversando)$/ })
              .click();
          } else {
            await click(page, continueStory);
            break;
          }
        }
        continue;
      }
      if (step.audio) {
        if (step.id === 'miami-dated-listen') {
          await click(page, 'Leer la transcripción');
        } else {
          const beforeAudio = (await heard()).length;
          const clip = listeningAsset(voices, step);
          await playListening(page, step);
          await expect
            .poll(async () => (await heard()).slice(beforeAudio), fullClip)
            .toContain(clip.asset.sha256);
          await expect
            .poll(async () => (await storyCheckpoint(page))?.listening)
            .toMatchObject({
              activityId: step.id,
              assetId: clip.assetId,
              digest: clip.asset.sha256,
              mode: 'independent',
              rate: 1,
              revision: voices.revision,
            });
        }
      }
      await answerExercise(page, step);
      await click(page, continueStory);
    }
    expect(probeIndex).toBe(path ? path.length : 0);
    const finish = page.getByTestId('story-encounter-finish');
    const next = page.getByTestId(`story-choice-${mission.id}-continue`);
    await expect(finish.or(next)).toBeVisible();
    if (await finish.isVisible()) await finish.click();
    await next.click();
  }
  expect(scenarioIds.size).toBe(4);
  expect(restoredDraft).toBe(true);
  expect(checkedReplies).toEqual(
    new Set(['miami-check-preparations', 'miami-report-preparations']),
  );
  expect(await systemVoiceCalls()).toBe(0);
  await choice(page, 'miami-save-hong-kong-invitation');
  await click(page, 'Mochila');
  await expect(page.getByTestId('story-inventory-miami-hong-kong-invitation')).toBeVisible();
  await page.getByTestId('story-passport').click();
  await expect(page.getByText(/^Miami · /)).toBeVisible();
  await expect(page.getByRole('button', exact('Continuar a Hong Kong'))).toHaveCount(0);
  await capture(page, 'miami-passport');
  const saved = (await state(page)) as OfflineState;
  expect(Object.keys(saved.chapterProgress?.miami?.travel.completed ?? {})).toEqual(
    missions.map(({ id }) => id),
  );
  expect(saved.chapterProgress?.miami?.travel.stamps.miami).toBeTruthy();
  expect(saved.chapterProgress?.miami?.story?.events['miami-hong-kong-invitation-read']).toBe(true);
  const history = saved.chapterProgress?.miami?.travel.experienceHistory;
  expect(history?.['miami-preparation']?.work).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ taskId: 'passports', owner: 'player', status: 'done' }),
      expect.objectContaining({ taskId: 'folder', owner: 'kim', status: 'done' }),
      expect.objectContaining({ taskId: 'printed-tickets', status: 'pending' }),
    ]),
  );
  expect(history?.['miami-transfer']?.work).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ taskId: 'blanket', owner: 'maya', status: 'done' }),
    ]),
  );
  expect(saved.unifiedLearning.evidence).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        exerciseId: 'miami-ever-listen',
        outcome: 'target',
        independent: true,
      }),
      expect.objectContaining({
        exerciseId: 'miami-dated-listen',
        outcome: 'ungradable',
        independent: false,
        aids: expect.arrayContaining(['transcript']),
      }),
      expect.objectContaining({
        exerciseId: 'miami-check-preparations',
        outcome: 'target',
        independent: false,
        aids: expect.arrayContaining(['hint']),
      }),
      expect.objectContaining({
        source: 'story',
        transfer: true,
        outcome: 'target',
        independent: true,
      }),
    ]),
  );
  for (const target of ['ever', 'when-past', 'ready']) {
    const targetId = `lq-miami-experiences.${target}`;
    const speaking = getUnifiedMastery(saved.unifiedLearning, targetId, 'speaking');
    expect(speaking.independentSuccesses).toBe(0);
    expect(speaking.retention).toBe('unverified');
    expect(getUnifiedMastery(saved.unifiedLearning, targetId, 'writing').retention).toBe(
      'unverified',
    );
  }
  expect(
    getUnifiedMastery(saved.unifiedLearning, 'lq-miami-experiences.ever', 'writing').transfer,
  ).toBe('verified');
  await context.setOffline(false);
  await click(page, 'Ver ficha de Hong Kong');
  await expect(page.getByTestId('chapter-lesson-new-york')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await expect(page.getByRole('button', exact(adventureLabel))).toHaveCount(0);
});
