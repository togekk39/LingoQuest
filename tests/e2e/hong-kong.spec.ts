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
  OFFLINE_STATE_KEY,
  getUnifiedMastery,
  travelListeningItem,
  travelStepVocabulary,
  type OfflineState,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import type { APIRequestContext, Page } from '@playwright/test';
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

const id = 'new-york';
const invitation = 'miami-hong-kong-invitation';
const torontoInvitation = 'hong-kong-toronto-invitation';
const catalogPath = `/chapter-packs/${CHAPTER_CATALOG_FILE}`;
const historicalCatalogPath = '/chapter-packs/catalog-v22.json';
const previousRpgCatalogPath = '/chapter-packs/catalog-v23.json';
const releaseRevisions = { core: 23, voice: 7 };
const routeFit = {
  targetId: 'pattern.hong-kong.route-recommendation',
  dimension: 'writing',
} as const;
const card = (page: Page) => page.getByTestId(`chapter-lesson-${id}`);
const adventureButton = 'Explorar aventura de este capítulo';
const choice = (page: Page, name: string) => page.getByTestId(`story-choice-${name}`).click();
const activity = (page: Page, name: string) => page.getByTestId(`exercise-${name}`);
const field = (page: Page, name: string) =>
  activity(page, name).getByRole('textbox', exact('Tu respuesta en inglés'));
const wrapper = (page: Page, name: string) => page.locator(`[id="travel-step-id-${name}"]`);
const feedback = (page: Page) => page.getByTestId('answer-feedback');
const chapterState = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.[id];
const active = async (page: Page) => (await chapterState(page))?.travel.active;
const activeStudy = async (page: Page) => (await chapterState(page))?.study?.active;

async function release(request: APIRequestContext, path = catalogPath) {
  const response = await request.get(path);
  expect(response.ok(), path).toBe(true);
  const catalog: ChapterCatalog = await response.json();
  const entry = catalog.chapters[id];
  const core = await request.get(`/chapter-packs/${entry.revision}/${id}.json`);
  expect(core.ok()).toBe(true);
  const pack: ChapterPack = await core.json();
  expect(entry.voicePack).toBeDefined();
  const voice = await request.get(`/chapter-packs/${voiceManifestPath(entry.voicePack!)}`);
  expect(voice.ok()).toBe(true);
  const voices: VoicePackManifest = await voice.json();
  return { catalog, entry, pack, voices };
}

async function explore(page: Page) {
  await page.goto('/');
  await page
    .getByRole('button', exact('Explorar primero'))
    .click({ timeout: initialChapterTimeout });
}

async function openFromMap(page: Page, label: string, chapterId: string) {
  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, label);
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId(`chapter-lesson-${chapterId}`)).toBeVisible({
    timeout: initialChapterTimeout,
  });
}

const openHongKong = (page: Page) => openFromMap(page, '8. Hong Kong', id);
const close = (page: Page) => click(page, 'Cerrar y volver');

async function openMiamiInvitation(page: Page) {
  await openFromMap(page, '7. Miami', 'miami');
  await click(page, adventureButton);
  await expect(page.getByTestId('story-scene-miami-arrival-scene')).toBeVisible();

  // The Miami E2E covers the preceding missions. Resume the old adventure at its final invitation.
  // La prueba de Miami cubre las misiones previas. Retoma esa aventura en su invitación final.
  await page.evaluate((key) => {
    const saved: OfflineState = JSON.parse(localStorage.getItem(key)!);
    const miami = saved.chapterProgress!.miami;
    const story = miami.story!;
    story.sceneId = 'miami-transfer-scene';
    story.dialogueId = 'miami-hong-kong-invite';
    story.quests['miami-transfer-quest'] = { status: 'active', goals: { activity: true } };
    miami.travel.completed['miami-transfer'] = new Date().toISOString();
    localStorage.setItem(key, JSON.stringify(saved));
  }, OFFLINE_STATE_KEY);
  await page.reload();
  await openFromMap(page, '7. Miami', 'miami');
  await click(page, adventureButton);
  await choice(page, 'miami-save-hong-kong-invite');
  await page.getByTestId('story-handoff-new-york').click();
  await expect(card(page)).toBeVisible({ timeout: initialChapterTimeout });
}

async function backupRoundTrip(page: Page) {
  await page.getByRole('tab', exact('Perfil')).click();
  const downloaded = page.waitForEvent('download');
  await click(page, 'Exportar mis datos');
  const buffer = readFileSync((await (await downloaded).path())!);
  const backup = JSON.parse(buffer.toString()) as { state: OfflineState };
  const picker = page.waitForEvent('filechooser');
  await click(page, 'Restaurar respaldo');
  await (
    await picker
  ).setFiles({
    name: 'lingoquest-respaldo.json',
    mimeType: 'application/json',
    buffer,
  });
  await click(page, 'Reemplazar con este respaldo');
  await expect(page.getByText('Respaldo restaurado en este dispositivo.')).toBeVisible();
  return backup.state;
}

async function installedRelease(page: Page) {
  return page.evaluate(async () => {
    const get = (database: string, storeName: string, key: string) =>
      new Promise<string | undefined>((resolve, reject) => {
        const open = indexedDB.open(database);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains(storeName)) {
            db.close();
            resolve(undefined);
            return;
          }
          const item = db.transaction(storeName).objectStore(storeName).get(key);
          item.onsuccess = () => resolve(item.result);
          item.onerror = () => reject(item.error);
          db.close();
        };
      });
    const pack = await get('lingoquest-chapter-packs', 'packs', 'new-york');
    if (!pack) return undefined;
    const { revision } = JSON.parse(pack);
    const voice = await get(
      'lingoquest-voice-assets',
      'manifests',
      `lq_chapter_voice:new-york:${revision}`,
    );
    return { core: revision, voice: voice ? JSON.parse(voice).reference.revision : undefined };
  });
}

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

async function teach(page: Page, mission: TravelMission, step: TravelStep) {
  await expect(wrapper(page, step.id)).toBeVisible();
  if (step.type === 'dialogue') {
    await page
      .getByRole('button', { name: /^(Continuar|Escuchar la conversación|Completar misión)$/ })
      .click();
    return true;
  }
  if (step.type === 'teach') {
    const vocabulary = travelStepVocabulary(mission, step);
    for (const [index, word] of vocabulary.entries()) {
      await expect(page.getByRole('button', exact(`Escuchar: ${word.term}`))).toBeVisible();
      await click(
        page,
        index === vocabulary.length - 1 ? 'Ver la explicación' : 'Siguiente palabra',
      );
    }
    await expect(wrapper(page, step.id).getByTestId('grammar-workbench')).toBeVisible();
    await click(page, 'Probar en la historia');
    return true;
  }
  if (step.type === 'speak') {
    await click(page, 'Ahora no puedo hablar');
    return true;
  }
  return false;
}

async function sendText(page: Page, name: string, answer: string) {
  await field(page, name).fill(answer);
  await field(page, name).press('Enter');
  await expect(feedback(page)).toBeVisible();
}

async function submitItem(page: Page, step: Exercise, answer?: string, checkpoint = active) {
  const exercise = step.exercise;
  const item = activity(page, step.id);
  if (exercise.options?.length) {
    const correct = exercise.options.find(({ id }) => id === exercise.correctOptionId);
    expect(correct, step.id).toBeDefined();
    await item.getByRole('radio', exact(correct!.text)).click();
    await click(page, 'Comprobar respuesta');
  } else if (exercise.type === 'reorder') {
    for (const word of exercise.acceptedAnswers[0].replace(/[.?!]$/, '').split(' '))
      await item.getByRole('button', exact(`Agregar palabra: ${word}`)).click();
    await click(page, 'Comprobar respuesta');
  } else if (exercise.ungradable) {
    const sample = answer ?? exercise.acceptedAnswers[0];
    expect(sample, step.id).toBeTruthy();
    await field(page, step.id).fill(sample);
    await click(page, 'Revisar mi respuesta');
  } else {
    await sendText(page, step.id, answer ?? exercise.acceptedAnswers[0]);
  }
  await expect(feedback(page)).toBeVisible();
  const saved = await checkpoint(page);
  expect(saved?.stepId).toBe(step.id);
  expect(saved?.result?.outcome, step.id).toBe(exercise.ungradable ? 'ungradable' : 'target');
  const advance = page.getByRole('button', exact('Seguir la historia'));
  if (exercise.ungradable) {
    await advance.scrollIntoViewIfNeeded();
    await expect(advance).toBeInViewport();
  }
  await advance.click();
}

function designatedRecording(step: Exercise, voices: VoicePackManifest) {
  const listening = travelListeningItem(id, step.id, step.audio!);
  const recording = findVoiceAsset(voices, id, {
    phrase: listening.phrase,
    assessment: true,
    context: listening.context,
  });
  expect(recording?.asset.engine, step.id).toBe('kokoro-onnx');
  return recording!;
}

async function playDesignatedRecording(
  page: Page,
  step: Exercise,
  voices: VoicePackManifest,
  heard: () => Promise<string[]>,
) {
  const recording = designatedRecording(step, voices);
  expect((await active(page))?.listening).toBeUndefined();
  const option = step.exercise.options?.find(({ id }) => id === step.exercise.correctOptionId);
  if (option) {
    await activity(page, step.id).getByRole('radio', exact(option.text)).click();
    await expect(page.getByRole('button', exact('Comprobar respuesta'))).toBeDisabled();
  }
  const alreadyHeard = (await heard()).length;
  await click(page, step.listeningButton ?? 'Escuchar el mensaje');
  await expect
    .poll(async () => (await active(page))?.listening, { timeout: 30_000 })
    .toMatchObject({
      activityId: step.id,
      assetId: recording!.assetId,
      digest: recording!.asset.sha256,
      revision: voices.revision,
      mode: 'independent',
      rate: 1,
    });
  await expect
    .poll(async () => (await heard()).slice(alreadyHeard))
    .toContain(recording!.asset.sha256);
}

test('Hong Kong direct Study teaches the new comparison with U08 still available', async ({
  page,
  context,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { pack } = await release(request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const compare = missions.find((mission) => mission.id === 'hong-kong-compare')!;
  await explore(page);
  await openHongKong(page);
  await close(page);
  await readyOfflineShell(page, context);
  await page.getByRole('tab', exact('Desafíos')).click();
  await click(page, 'Ver los desafíos de Hong Kong');
  await expect(page.getByRole('button', { name: /^Nivel 1:/ })).toBeDisabled();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Viajo y trabajo con confianza');
  await click(page, 'Practicar las misiones de Hong Kong');
  await expect(card(page)).toBeVisible();
  await click(page, 'Practicar las misiones');
  await click(page, compare.title);

  let reachedTeaching = false;
  for (const step of compare.steps) {
    if (step.type === 'teach') reachedTeaching = true;
    if (await teach(page, compare, step)) continue;
    if (step.type !== 'exercise') throw new Error(`Unexpected instruction step ${step.id}`);
    expect(reachedTeaching).toBe(true);
    await expect(activity(page, step.id)).toBeVisible();
    const checkpoint = await chapterState(page);
    expect(checkpoint?.study?.active?.missionId).toBe(compare.id);
    expect(checkpoint?.travel.active).toBeUndefined();
    expect(checkpoint?.story).toBeUndefined();
    return;
  }
  throw new Error('Hong Kong direct Study has no comparison exercise');
});

test('Hong Kong keeps core 19 and voice 3 through a failed update and preserves their learning after upgrading', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const [old, next] = await Promise.all([
    release(request, historicalCatalogPath),
    release(request),
  ]);
  expect(old.entry.revision).toBe(19);
  expect(old.voices.revision).toBe(3);
  expect(old.pack.story).toBeUndefined();
  expect(next.entry.revision).toBe(releaseRevisions.core);
  expect(next.voices.revision).toBe(releaseRevisions.voice);
  expect(next.pack.referenceRevision).toBe(19);
  expect(next.pack.unit).toEqual(old.pack.unit);
  expect(next.pack.lesson).toEqual(old.pack.lesson);

  const heard = await traceVoiceMedia(page);
  const systemVoiceCalls = await traceUnexpectedSystemVoice(page);
  const catalogRoute = `**${catalogPath}`;
  await context.route(catalogRoute, (route) => route.fulfill({ json: old.catalog }));
  await explore(page);
  await openMiamiInvitation(page);
  await expect(page.getByRole('button', exact(adventureButton))).toHaveCount(0);
  expect(await installedRelease(page)).toEqual({ core: 19, voice: 3 });

  const question = old.pack.lesson.question;
  await card(page).getByRole('radio', exact(question.options[question.answerIndex])).click();
  await card(page).getByRole('button', exact('Comprobar respuesta')).click();
  await expect(card(page).getByText(/^¡Muy bien!/)).toBeVisible();
  const receipt = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) =>
      exerciseId === 'published.new-york.card-1.question' && activity === 'answer',
  )!;
  expect(receipt).toMatchObject({
    materialVersion: 'new-york:19',
    independent: false,
    outcome: 'target',
  });
  const nextReview = new Date(Date.now() + 86_400_000).toISOString();
  await page.evaluate(
    ({ key, nextReview, target }) => {
      const saved: OfflineState = JSON.parse(localStorage.getItem(key)!);
      saved.completedLessons.push('u08_l02', 'u08_l03');
      saved.unifiedLearning.legacySchedules.push({ ...target, nextReviewAt: nextReview });
      localStorage.setItem(key, JSON.stringify(saved));
    },
    { key: OFFLINE_STATE_KEY, nextReview, target: receipt.targets[0] },
  );
  const before = (await state(page)) as OfflineState;
  await context.unroute(catalogRoute);
  const newVoicePath = `/chapter-packs/${voiceManifestPath(next.entry.voicePack!)}`;
  await context.route(`**${newVoicePath}`, (route) => route.abort('failed'));
  const failedUpdate = page.waitForEvent(
    'requestfailed',
    (request) => new URL(request.url()).pathname === newVoicePath,
  );
  await page.reload();
  await failedUpdate;
  await readyOfflineShell(page, context);
  await openHongKong(page);
  await expect(page.getByRole('button', exact(adventureButton))).toHaveCount(0);
  expect(await installedRelease(page)).toEqual({ core: 19, voice: 3 });
  const { en: oldLine, speaker } = old.pack.lesson.dialogue[0];
  const characterId = getVoiceCharacterId(id, speaker);
  const oldAudio = findVoiceAsset(old.voices, id, {
    phrase: oldLine,
    characterId,
    purpose: 'lesson-dialogue',
    context: 'card-1:dialogue:1',
  });
  expect(oldAudio?.asset.engine).toBe('kokoro-onnx');
  await card(page)
    .getByRole('button', exact(`Escuchar ${oldLine}`))
    .click();
  await expect.poll(heard).toContain(oldAudio!.asset.sha256);
  expect(await systemVoiceCalls()).toBe(0);
  expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);

  await context.unroute(`**${newVoicePath}`);
  await context.setOffline(false);
  await page.reload();
  const newest = { core: next.entry.revision, voice: next.voices.revision };
  await expect
    .poll(() => installedRelease(page), { timeout: initialChapterTimeout })
    .toEqual(newest);
  await openHongKong(page);
  await expect(page.getByRole('button', exact(adventureButton))).toBeVisible();
  await close(page);
  const restored = await backupRoundTrip(page);
  expect(restored.completedLessons).toEqual(expect.arrayContaining(['u08_l02', 'u08_l03']));
  expect(restored.unifiedLearning.evidence).toContainEqual(receipt);
  expect(restored.unifiedLearning.legacySchedules).toEqual(before.unifiedLearning.legacySchedules);
  expect(restored.chapterProgress?.miami.story).toEqual(before.chapterProgress?.miami.story);
  expect(restored.chapterProgress?.miami.story?.inventory[invitation]).toBeDefined();
  expect(restored.chapterProgress?.[id]?.travel.stamps[id]).toBeUndefined();
  expect(Object.keys(restored.chapterProgress?.[id]?.travel.completed ?? {})).toEqual([]);
  expect(
    restored.unifiedLearning.evidence.filter(
      ({ exerciseId, independent }) => exerciseId.startsWith('hong-kong-') && independent,
    ),
  ).toEqual([]);

  await openHongKong(page);
  await click(page, 'Quitar descarga');
  await click(page, 'Quitar recursos del dispositivo');
  await expect(card(page)).toHaveCount(0);
  expect(await installedRelease(page)).toBeUndefined();
  expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
  await openHongKong(page);
  expect(await installedRelease(page)).toEqual(newest);
  await card(page)
    .getByRole('button', exact(`Escuchar ${oldLine}`))
    .click();
  const newAudio = findVoiceAsset(next.voices, id, {
    phrase: oldLine,
    characterId,
    purpose: 'lesson-dialogue',
    context: 'card-1:dialogue:1',
  });
  expect(newAudio?.asset.engine).toBe('kokoro-onnx');
  await expect.poll(heard).toContain(newAudio!.asset.sha256);
});

test('Hong Kong replays unfinished Study listening after the voice update and keeps the draft and help', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const [previous, next] = await Promise.all([
    release(request, previousRpgCatalogPath),
    release(request),
  ]);
  expect(previous.entry.revision).toBe(20);
  expect(previous.voices.revision).toBe(4);
  expect(next.entry.revision).toBe(releaseRevisions.core);
  expect(next.voices.revision).toBe(releaseRevisions.voice);

  const missions = previous.pack.story!.chapter.missions as unknown as TravelMission[];
  const mission = missions.find(({ id }) => id === 'hong-kong-compare')!;
  const listenId = 'hong-kong-compare-listen';
  const step = mission.steps.find(
    (step): step is Exercise => step.id === listenId && step.type === 'exercise',
  )!;
  const oldAudio = designatedRecording(step, previous.voices);
  const newAudio = designatedRecording(step, next.voices);
  expect(newAudio.assetId).toBe(oldAudio.assetId);
  expect(newAudio.asset.sha256).toBe(oldAudio.asset.sha256);
  const option = step.exercise.options!.find(({ id }) => id === step.exercise.correctOptionId)!;
  const radio = activity(page, listenId).getByRole('radio', exact(option.text));
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  const openStudy = async () => {
    await openHongKong(page);
    await click(page, 'Practicar las misiones');
    await click(page, mission.title);
  };
  const heard = await traceVoiceMedia(page);
  const systemVoiceCalls = await traceNoEnglishSystemVoice(page);
  const catalogRoute = `**${catalogPath}`;
  await context.route(catalogRoute, (route) => route.fulfill({ json: previous.catalog }));
  await explore(page);
  await openStudy();
  expect(await installedRelease(page)).toEqual({ core: 20, voice: 4 });
  for (const teaching of mission.steps) {
    if (teaching.id === listenId) break;
    if (await teach(page, mission, teaching)) continue;
    if (teaching.type !== 'exercise') throw new Error(`Unhandled step ${teaching.id}`);
    await submitItem(page, teaching, undefined, activeStudy);
  }
  await radio.click();
  await expect(submit).toBeDisabled();
  await click(page, 'Practicar con ayuda');
  await click(page, 'Escuchar el mensaje');
  await expect
    .poll(() => activeStudy(page), { timeout: 40_000 })
    .toMatchObject({
      contentRevision: 20,
      stepId: listenId,
      answer: { optionId: option.id },
      guidedListening: true,
      listening: { revision: 4, rate: 0.75, mode: 'supported', digest: oldAudio.asset.sha256 },
    });
  await expect.poll(heard).toContain(oldAudio.asset.sha256);
  const before = (await activeStudy(page))!;

  await context.unroute(catalogRoute);
  const newManifestPath = `/chapter-packs/${voiceManifestPath(next.entry.voicePack!)}`;
  await context.route(`**${newManifestPath}`, (route) => route.abort('failed'));
  const failedUpdate = page.waitForEvent(
    'requestfailed',
    (request) => new URL(request.url()).pathname === newManifestPath,
  );
  await page.reload();
  await failedUpdate;
  await readyOfflineShell(page, context);
  await openStudy();
  await expect(radio).toBeChecked();
  await expect(submit).toBeEnabled();
  expect(await installedRelease(page)).toEqual({ core: 20, voice: 4 });
  expect((await activeStudy(page))?.listening).toEqual(before.listening);

  await context.unroute(`**${newManifestPath}`);
  await context.setOffline(false);
  await page.reload();
  await expect
    .poll(() => installedRelease(page), { timeout: initialChapterTimeout })
    .toEqual(releaseRevisions);
  await readyOfflineShell(page, context);
  await openStudy();
  await expect(radio).toBeChecked();
  await expect(submit).toBeDisabled();
  const migrated = await activeStudy(page);
  expect(migrated).toMatchObject({
    contentRevision: releaseRevisions.core,
    stepId: listenId,
    answer: before.answer,
    guidedListening: true,
  });
  expect(migrated?.listening).toBeUndefined();
  expect(migrated?.audioPlayed).toBeUndefined();

  await wrapper(page, listenId)
    .getByRole('button', exact('Velocidad de reproducción 0.75×'))
    .click();
  await page.getByRole('radio', exact('Normal 1×')).click();
  await click(page, 'Escuchar el mensaje');
  await expect
    .poll(async () => (await activeStudy(page))?.listening, { timeout: 30_000 })
    .toMatchObject({
      activityId: listenId,
      revision: releaseRevisions.voice,
      assetId: newAudio.assetId,
      digest: newAudio.asset.sha256,
      mode: 'supported',
      rate: 1,
    });
  expect((await activeStudy(page))?.listening?.runId).not.toBe(before.listening?.runId);
  await expect.poll(heard).toContain(newAudio.asset.sha256);
  await submit.click();
  await expect(feedback(page)).toBeVisible();
  const receipt = (await answerEvidence(page, step)).at(-1);
  expect(receipt).toMatchObject({
    source: 'study',
    outcome: 'target',
    independent: false,
    aids: expect.arrayContaining(['guided']),
    listening: { revision: releaseRevisions.voice, mode: 'supported' },
  });
  expect(await systemVoiceCalls()).toBe(0);
});

const branches = {
  sam: {
    order: ['sam', 'luz'],
    traveler: "I'll help Sam.",
    original: { routeId: 'mtr', entrance: 'north', arrival: 610 },
    recommend: 'I recommend the MTR because it is the fastest and has step-free access.',
    propose: "Let's take the Star Ferry to the South Entrance.",
    directions:
      'Turn left at the ticket booth. Then follow the waterfront path to the South Entrance.',
    wrongDirections:
      'Turn right at the ticket booth. Then follow the waterfront path to the South Entrance.',
    confirm: "We'll take the Star Ferry to the South Entrance and arrive at 10:20.",
    notify:
      "We'll take the Star Ferry to the South Entrance because the elevator is out of service. We'll arrive at 10:20.",
    revised: { routeId: 'ferry', entrance: 'south', arrival: 620 },
  },
  luz: {
    order: ['luz', 'sam'],
    traveler: 'I would like to help Luz.',
    original: { routeId: 'taxi', entrance: 'north', arrival: 615 },
    recommend: 'I recommend a taxi because it has room for two bags and step-free access.',
    propose: "Let's take a taxi to the South Entrance.",
    directions: 'Cross at the marked crosswalk. Then take the ramp to the South Entrance.',
    wrongDirections: 'Cross at the marked crosswalk. Then take the ramp to the North Entrance.',
    confirm: "We'll take a taxi to the South Entrance and arrive at 10:22.",
    notify:
      "Because the elevator is out of service, we'll take a taxi to the South Entrance. We'll arrive at 10:22.",
    revised: { routeId: 'taxi', entrance: 'south', arrival: 622 },
  },
} as const;

type Branch = keyof typeof branches;

async function traceNoEnglishSystemVoice(page: Page) {
  await page.addInitScript(() => {
    const session = window as Window & { disabledEnglishVoiceCalls?: number };
    session.disabledEnglishVoiceCalls = 0;
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices = () => [];
      window.speechSynthesis.speak = () => {
        session.disabledEnglishVoiceCalls = (session.disabledEnglishVoiceCalls ?? 0) + 1;
      };
    }
  });
  return () =>
    page.evaluate(
      () => (window as Window & { disabledEnglishVoiceCalls?: number }).disabledEnglishVoiceCalls,
    );
}

async function verifyReply(
  page: Page,
  step: Exercise,
  manifest: VoicePackManifest,
  heard: () => Promise<string[]>,
  characterId: string,
) {
  const result = (await active(page))?.scenarioReply;
  expect(result).toBeDefined();
  const reply = page.getByTestId('travel-story-reply');
  await expect(reply).toContainText(result!.line.en);
  const audio = findVoiceAsset(manifest, id, {
    phrase: result!.line.en,
    purpose: 'npc-reply',
    context: step.id,
    characterId,
  });
  expect(audio?.asset.engine).toBe('kokoro-onnx');
  const alreadyHeard = (await heard()).length;
  await reply.getByRole('button', exact('Escuchar frase')).click();
  await expect
    .poll(async () => (await heard()).slice(alreadyHeard), { timeout: 30_000 })
    .toContain(audio!.asset.sha256);
}

async function rejectRouteAnswer(
  page: Page,
  step: Exercise,
  answer: string,
  expected: 'context_mismatch' | 'ungradable' | 'incorrect' = 'context_mismatch',
) {
  const before = (await active(page))?.scenario;
  const evidence = await state(page);
  await sendText(page, step.id, answer);
  const after = await active(page);
  expect(after?.scenario).toEqual(before);
  expect(after?.result?.outcome, answer).toBe(expected);
  const added = (await state(page)).unifiedLearning.evidence.slice(
    evidence.unifiedLearning.evidence.length,
  );
  expect(added.some(({ independent, outcome }) => independent && outcome === 'target')).toBe(false);
  if (expected === 'ungradable') {
    await expect(feedback(page)).toContainText(/Escribe una afirmación completa/);
    expect(added.some(({ error, independent }) => error || independent)).toBe(false);
  }
  await click(page, 'Intentar otra vez');
}

async function answerEvidence(page: Page, step: Exercise) {
  return (await state(page)).unifiedLearning.evidence.filter(
    (event) => event.activity === 'answer' && event.exerciseId === step.exercise.id,
  );
}

async function expectAcceptedRouteForms(page: Page, step: Exercise, targetIds: string[]) {
  const event = (await answerEvidence(page, step)).at(-1);
  expect(event).toMatchObject({
    outcome: 'target',
    materialVersion: `${id}:${releaseRevisions.core}`,
  });
  expect(event?.error).toBeUndefined();
  expect(event?.targets).toEqual(
    expect.arrayContaining(
      targetIds.flatMap((targetId) => [
        { targetId, dimension: 'grammar_production' },
        { targetId, dimension: 'writing' },
      ]),
    ),
  );
}

async function scenario(
  page: Page,
  step: Exercise,
  branch: Branch,
  voices: VoicePackManifest,
  heard: () => Promise<string[]>,
) {
  const turn = step.scenarioTurn;
  if (turn?.action !== 'route') throw new Error(`Expected a route turn at ${step.id}`);
  const path = branches[branch];
  if (turn.intent === 'inquire') {
    for (const [index, traveler] of path.order.entries()) {
      await page.getByTestId(`travel-route-talk-${traveler}`).click();
      if (branch === 'sam' && index === 1) {
        const message = 'What matters most to you';
        await field(page, step.id).fill(message);
        await expect.poll(async () => (await active(page))?.answer.text).toBe(message);
        const saved = await active(page);
        expect(saved?.scenarioSpeaker).toBe(traveler);
        expect(saved?.scenario).toMatchObject({ known: [path.order[0]] });
        await page.reload();
        await openHongKong(page);
        await click(page, adventureButton);
        await expect(field(page, step.id)).toHaveValue(message);
        expect(await active(page)).toMatchObject({
          scenario: saved!.scenario,
          scenarioSpeaker: traveler,
          stepId: step.id,
        });
      }
      const count = (await answerEvidence(page, step)).length;
      await sendText(
        page,
        step.id,
        index === 0
          ? 'What matters most to you: time, cost, or step-free access?'
          : 'What matters most to you?',
      );
      const updated = await active(page);
      expect(updated?.result?.outcome).toBe('target');
      expect(updated?.scenario).toMatchObject({
        kind: 'route',
        known: path.order.slice(0, index + 1),
      });
      expect(updated?.scenarioReply).toMatchObject({
        speaker: traveler === 'sam' ? 'Sam' : 'Luz',
        line: { en: expect.stringContaining(traveler === 'sam' ? 'eighteen' : 'sixty-five') },
      });
      await expectAcceptedRouteForms(page, step, ['pattern.hong-kong.needs']);
      expect(await answerEvidence(page, step)).toHaveLength(count + 1);
      if (branch === 'sam' && index === 0) {
        await verifyReply(page, step, voices, heard, 'sam');
        await page.getByTestId('travel-route-needs-sam').scrollIntoViewIfNeeded();
        await capture(page, '01-traveler-needs');
      }
      await click(
        page,
        index === path.order.length - 1 ? 'Seguir la historia' : 'Hacer otra pregunta',
      );
    }
    return;
  }

  let answer: string;
  switch (turn.intent) {
    case 'choose-traveler':
      answer = path.traveler;
      break;
    case 'recommend':
      if (branch === 'sam') {
        await rejectRouteAnswer(page, step, path.recommend.replace('fastest', 'cheapest'));
        const wrongFact = (await answerEvidence(page, step)).at(-1);
        expect(wrongFact?.error).toBe('hong_kong_rank_fact');
        expect(wrongFact?.targets).toEqual([routeFit]);
        for (const invalid of [
          branches.luz.recommend,
          path.recommend.replace('it is', 'it is not'),
          `${path.recommend} I do not recommend the MTR.`,
        ])
          await rejectRouteAnswer(page, step, invalid);
      }
      answer = path.recommend;
      break;
    case 'propose':
      await rejectRouteAnswer(page, step, 'Let’s take the MTR to the North Entrance.');
      if (branch === 'luz')
        await rejectRouteAnswer(page, step, "Let's take the Star Ferry to the South Entrance.");
      answer = path.propose;
      break;
    case 'directions':
      await rejectRouteAnswer(page, step, path.wrongDirections);
      if (branch === 'sam') {
        await rejectRouteAnswer(
          page,
          step,
          'Follow the waterfront path to the South Entrance. Then turn left at the ticket booth.',
        );
      }
      answer = path.directions;
      break;
    case 'confirm':
      await rejectRouteAnswer(page, step, path.confirm.replace(/\.$/, '?!'), 'ungradable');
      answer = path.confirm;
      break;
    case 'notify':
      if (branch === 'sam') {
        await rejectRouteAnswer(page, step, path.notify.replace('South', 'North'));
        await rejectRouteAnswer(page, step, path.notify.replace('10:20', '10:22'));
        await rejectRouteAnswer(
          page,
          step,
          "The elevator is out of service because we'll take the Star Ferry. We'll arrive at 10:20.",
          'incorrect',
        );
      }
      answer = path.notify;
      break;
  }
  const beforeLuzRecommendation =
    turn.intent === 'recommend' && branch === 'luz'
      ? (await state(page)).unifiedLearning
      : undefined;
  await sendText(page, step.id, answer);
  const result = await active(page);
  expect(result?.result?.outcome, `${step.id}: ${answer}`).toBe('target');
  if (turn.intent === 'choose-traveler')
    expect(result?.scenario).toMatchObject({ travelerId: branch });
  if (turn.intent === 'recommend') {
    expect(result?.scenario).toMatchObject({ original: { travelerId: branch, ...path.original } });
    const plannedRoute = page.getByTestId('travel-route-original');
    await expect(plannedRoute).toContainText(branch === 'sam' ? 'MTR' : 'Taxi');
    if (branch === 'sam') {
      expect(result?.scenarioReply).toMatchObject({
        speaker: 'Mei',
        line: { en: expect.stringContaining('For Sam, we will take the MTR.') },
      });
      await expectAcceptedRouteForms(page, step, [
        'grammar.hong_kong_superlatives',
        'pattern.u08_l04.reason',
      ]);
      await plannedRoute.scrollIntoViewIfNeeded();
      await capture(page, '03-route-ranking');
    } else {
      expect(result?.answer.text).toBe(path.recommend);
      expect(result?.scenarioReply).toMatchObject({
        speaker: 'Mei',
        line: { en: expect.stringContaining('For Luz, we will take a taxi.') },
      });
      await expectAcceptedRouteForms(page, step, ['pattern.u08_l04.reason']);
      const receipts = await answerEvidence(page, step);
      expect(receipts).toHaveLength(1);
      expect(receipts[0]).toMatchObject({ independent: true });
      const rank = 'grammar.hong_kong_superlatives';
      expect(receipts[0].targets).toContainEqual(routeFit);
      expect(receipts[0].targets).not.toContainEqual(expect.objectContaining({ targetId: rank }));
      const after = (await state(page)).unifiedLearning;
      expect(getUnifiedMastery(after, routeFit.targetId, routeFit.dimension).pendingErrors).toEqual(
        [],
      );
      for (const dimension of ['grammar_production', 'writing'] as const) {
        const priorRank = getUnifiedMastery(beforeLuzRecommendation!, rank, dimension);
        expect(getUnifiedMastery(after, rank, dimension)).toMatchObject({
          independentSuccesses: priorRank.independentSuccesses,
          pendingErrors: [],
        });
      }
      await verifyReply(page, step, voices, heard, 'new-york.mei');
    }
  }
  if (turn.intent === 'propose') {
    expect(result?.scenario).toMatchObject({
      announcementId: 'north-elevator-closed',
      original: path.original,
      proposal: path.revised,
    });
    expect(result?.scenario).not.toHaveProperty('confirmed');
    await expect(page.getByTestId('travel-route-notice')).toContainText('out of service');
    const map = page.getByTestId('travel-route-map');
    await expect(map).toContainText('Kowloon');
    await expect(map).toContainText('Central');
    if (branch === 'sam') {
      await map.scrollIntoViewIfNeeded();
      await capture(page, '04-route-detour');
    }
  }
  if (turn.intent === 'confirm') {
    expect(result?.scenario).toMatchObject({
      original: path.original,
      directions: path.revised.routeId,
      confirmed: path.revised,
    });
    expect(result?.scenario).not.toHaveProperty('sent');
  }
  if (turn.intent === 'notify') {
    expect(result?.scenario).toMatchObject({
      original: path.original,
      confirmed: path.revised,
      sent: { plan: path.revised, message: path.notify },
      phase: 'complete',
    });
    const saved = result?.scenario;
    if (!saved || !('kind' in saved) || saved.kind !== 'route')
      throw new Error('Missing route notification');
    expect(saved.sent?.plan).toEqual(saved.confirmed);
    await expect(page.getByTestId('travel-route-sent')).toContainText(path.notify);
    const reasonForm = branch === 'sam' ? 'pattern.u08_l04.reason' : 'pattern.u08_l04.front-reason';
    const otherForm = branch === 'sam' ? 'pattern.u08_l04.front-reason' : 'pattern.u08_l04.reason';
    await expectAcceptedRouteForms(page, step, [reasonForm, 'pattern.hong-kong.route-update']);
    expect((await answerEvidence(page, step)).at(-1)?.targets).not.toContainEqual(
      expect.objectContaining({ targetId: otherForm }),
    );
    if (branch === 'sam') {
      expect(result?.scenarioReply).toMatchObject({
        speaker: 'Mei',
        line: { en: 'I got your message. Star Ferry, South Entrance, ten twenty.' },
      });
      await verifyReply(page, step, voices, heard, 'new-york.mei');
    }
  }
  await click(page, 'Seguir la historia');
}

for (const branch of ['sam', 'luz'] as const) {
  test(`Hong Kong completes every mission offline with the ${branch} route`, async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(420_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const { pack, voices } = await release(request);
    const missions = pack.story!.chapter.missions as unknown as TravelMission[];
    expect(missions.map(({ id }) => id)).toEqual([
      'hong-kong-arrival',
      'hong-kong-compare',
      'hong-kong-best-route',
      'hong-kong-route-change',
      'hong-kong-volunteer',
    ]);
    expect(
      missions.flatMap(({ steps }) =>
        steps.flatMap((step) => (step.type === 'exercise' && step.audio ? [step.id] : [])),
      ),
    ).toEqual([
      'hong-kong-compare-listen',
      'hong-kong-best-route-listen',
      'hong-kong-routes-listen',
      'hong-kong-interview-listen',
    ]);
    const heard = await traceVoiceMedia(page);
    const systemVoiceCalls = await traceNoEnglishSystemVoice(page);
    await explore(page);
    await openFromMap(page, '9. Toronto', 'toronto');
    await close(page);
    if (branch === 'sam') await openMiamiInvitation(page);
    else await openHongKong(page);
    await readyOfflineShell(page, context);
    await click(page, adventureButton);
    if (branch === 'sam') {
      const saved = await chapterState(page);
      expect(saved?.story?.inventory[invitation]).toBeDefined();
      expect(saved?.story?.events[`${invitation}-read`]).toBe(true);
      await page.getByTestId('story-hotspot-hong-kong-miami-invitation-open').click();
      await choice(page, 'close');
    } else {
      await page.getByTestId('story-hotspot-hong-kong-miami-invitation-copy').click();
      await choice(page, 'close');
    }

    for (const mission of missions) {
      await page.getByTestId(`story-hotspot-${mission.id}-open`).click();
      await choice(page, `${mission.id}-start`);
      for (const step of mission.steps) {
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw new Error(`Unhandled step ${step.id}`);
        if (step.scenarioTurn?.action === 'route') {
          await scenario(page, step, branch, voices, heard);
          continue;
        }
        if (step.audio) await playDesignatedRecording(page, step, voices, heard);
        const natural = {
          'hong-kong-compare-write-price':
            branch === 'sam'
              ? 'The ferry’s cheaper than the taxi.'
              : 'The taxi’s more expensive than the ferry.',
          'hong-kong-interview-write':
            'I’d like to volunteer. I can help at 2:00 p.m. Last week, I helped at a photo event.',
          'hong-kong-interview-personal':
            'I would like to welcome visitors because I enjoy helping people. I can help on Saturday. What time does the shift start?',
        }[step.id];
        if (branch === 'sam' && step.id === 'hong-kong-compare-write-price') {
          await activity(page, step.id).scrollIntoViewIfNeeded();
          await capture(page, '02-comparison');
        }
        if (branch === 'sam' && step.id === 'hong-kong-interview-write') {
          await activity(page, step.id).scrollIntoViewIfNeeded();
          await capture(page, '05-volunteer-interview');
        }
        await submitItem(page, step, natural);
        if (step.audio || step.id === 'hong-kong-compare-write-price') {
          const evidence = (await state(page)).unifiedLearning.evidence.findLast(
            (event) => event.activity === 'answer' && event.exerciseId === step.exercise.id,
          );
          expect(evidence, step.id).toMatchObject({ outcome: 'target', independent: true });
          if (step.audio) {
            expect(evidence?.listening).toMatchObject({
              activityId: step.id,
              revision: voices.revision,
            });
          } else {
            const form =
              branch === 'sam' ? 'pattern.u08_l03.compare' : 'pattern.hong-kong.comparative-more';
            const otherForm =
              branch === 'sam' ? 'pattern.hong-kong.comparative-more' : 'pattern.u08_l03.compare';
            expect(evidence?.targets).toContainEqual({
              targetId: form,
              dimension: 'grammar_production',
            });
            expect(evidence?.targets.some(({ targetId }) => targetId === otherForm)).toBe(false);
          }
        }
      }
      const finish = page.getByTestId('story-encounter-finish');
      const next = page.getByTestId(`story-choice-${mission.id}-continue`);
      // Wait through the save before deciding whether the encounter needs a manual return.
      // Espera a que termine el guardado antes de decidir si hace falta volver manualmente.
      await expect(finish.or(next)).toBeVisible();
      if (await finish.isVisible()) await finish.click();
      await expect(next).toBeVisible();
      await next.click();
    }

    await choice(page, 'hong-kong-toronto-save');
    await click(page, 'Mochila');
    const prize = page.getByTestId(`story-inventory-${torontoInvitation}`);
    await expect(prize).toBeVisible();
    if (branch === 'sam') {
      await prize.scrollIntoViewIfNeeded();
      await capture(page, '06-toronto-invitation');
    }
    await click(page, 'Mochila');
    const complete = await chapterState(page);
    expect(Object.keys(complete!.travel.completed)).toEqual(missions.map(({ id }) => id));
    expect(complete?.travel.stamps[id]).toBeTruthy();
    expect(complete?.story?.events[`${torontoInvitation}-read`]).toBe(true);
    expect(complete?.travel.routeHistory?.['hong-kong-route-change']).toMatchObject({
      phase: 'complete',
      original: branches[branch].original,
      confirmed: branches[branch].revised,
    });
    const final = await state(page);
    const xp = final.xp;
    expect(
      final.unifiedLearning.evidence.some(
        (event) =>
          event.materialVersion === `new-york:${pack.revision}` &&
          event.independent &&
          event.targets.some(({ dimension }) => dimension === 'speaking'),
      ),
    ).toBe(false);
    await page.getByTestId('story-hotspot-hong-kong-toronto-open').click();
    await expect(page.getByTestId('story-choice-hong-kong-toronto-save')).toHaveCount(0);
    await choice(page, 'close');
    expect((await chapterState(page))?.story?.inventory).toEqual(complete?.story?.inventory);
    expect((await state(page)).xp).toBe(xp);
    expect(await systemVoiceCalls()).toBe(0);
    await page.getByTestId('story-handoff-toronto').click();
    await expect(page.getByTestId('chapter-lesson-toronto')).toBeVisible({
      timeout: initialChapterTimeout,
    });
    await expect(page.getByRole('button', exact(adventureButton))).toHaveCount(0);

    if (branch === 'sam') {
      await close(page);
      await openHongKong(page);
      await click(page, 'Quitar descarga');
      await click(page, 'Quitar recursos del dispositivo');
      await expect(card(page)).toHaveCount(0);
      expect(await installedRelease(page)).toBeUndefined();
      await page.getByRole('tab', exact('Inicio')).click();
      await click(page, 'Repaso rápido');
      await expect(page.getByTestId(/^exercise-hong-kong-/)).toBeVisible();
      await expect(page.getByRole('button', exact('Escuchar el mensaje'))).toHaveCount(0);
    }
  });
}

test('Hong Kong offline recommendation repair and confirmation accept natural clauses', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const { pack } = await release(request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const mission = missions.find(({ id }) => id === 'hong-kong-best-route')!;
  await explore(page);
  await openHongKong(page);
  await close(page);
  await readyOfflineShell(page, context);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Viajo y trabajo con confianza');
  await click(page, 'Practicar las misiones de Hong Kong');
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'hong-kong-recommend') break;
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw new Error(step.id);
    if (step.audio) {
      await click(page, step.listeningButton ?? 'Escuchar el mensaje');
      await expect
        .poll(async () => (await activeStudy(page))?.listening?.activityId, { timeout: 30_000 })
        .toBe(step.id);
    }
    await submitItem(
      page,
      step,
      step.id === 'hong-kong-choose-traveler' ? 'I would like to help Luz.' : undefined,
      activeStudy,
    );
  }
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, routeFit.targetId, 'writing');
  const pending = { pendingErrors: ['hong_kong_rank_fact'], independentSuccesses: 0 };
  await sendText(
    page,
    'hong-kong-recommend',
    'I recommend the ferry because it has room for two bags and step-free access.',
  );
  expect((await activeStudy(page))?.result).toMatchObject({
    outcome: 'context_mismatch',
    errorType: 'hong_kong_rank_fact',
  });
  expect(await mastery()).toMatchObject(pending);
  await close(page);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId(`learning-review-writing:${routeFit.targetId}`)
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  await expect(page.getByText('Revisa esta idea', { exact: true })).toBeVisible();
  const guided = 'hong-kong-repair-recommendation-fact';
  const confirm = 'hong-kong-confirm-recommendation-fact';
  await field(page, guided).fill(
    'I recommend a taxi because it has room for two bags and it has step-free access.',
  );
  await click(page, 'Comprobar respuesta');
  await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
  expect(await mastery()).toMatchObject(pending);
  await click(page, 'Probar otra escena');
  await field(page, confirm).fill(
    'I recommend the ferry because it has room for two bags and it has step-free access.',
  );
  await click(page, 'Comprobar respuesta');
  await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
  expect(await mastery()).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
  const events = (await state(page)).unifiedLearning.evidence.filter(({ exerciseId }) =>
    [guided, confirm].includes(exerciseId),
  );
  expect(events).toHaveLength(2);
  for (const [index, exerciseId] of [guided, confirm].entries()) {
    expect(events[index]).toMatchObject({
      exerciseId,
      source: 'remediation',
      outcome: 'target',
      independent: index === 1,
    });
    expect(events[index].targets).toEqual([routeFit]);
  }
});
