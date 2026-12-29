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
  travelListeningItem,
  travelStepVocabulary,
  type OfflineState,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import type { APIRequestContext, Page } from '@playwright/test';
import {
  capture,
  click,
  startSlowListening,
  exact,
  expect,
  initialChapterTimeout,
  readyOfflineShell,
  state,
  test,
  traceVoiceMedia,
} from './helpers';

const catalogPath = `/chapter-packs/${CHAPTER_CATALOG_FILE}`;
const chapterState = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.miami;
const choice = (page: Page, id: string) => page.getByTestId(`story-choice-${id}`).click();
const input = (page: Page, id: string) =>
  page.getByTestId(`exercise-${id}`).getByRole('textbox', exact('Tu respuesta en inglés'));
const wrapper = (page: Page, id: string) => page.locator(`[id="travel-step-id-${id}"]`);
const preparation = (page: Page) => page.getByTestId('travel-preparation-board');
const feedback = (page: Page) => page.getByTestId('answer-feedback');
const reply = (page: Page) => page.getByTestId('travel-story-reply');
type ExerciseStep = Extract<TravelStep, { type: 'exercise' }>;

const sampleWriting: Record<string, string> = {
  'miami-ever-personal-writing': "I've taken photos. I've never tried kayaking.",
  'miami-transfer-update':
    "Ana has brought a blanket to a picnic. She brought it last May. I've brought the blanket. Luis has just brought the water.",
};

async function readPublishedMiamiPack(request: APIRequestContext) {
  const catalog: ChapterCatalog = await (await request.get(catalogPath)).json();
  const entry = catalog.chapters.miami;
  const pack: ChapterPack = await (
    await request.get(`/chapter-packs/${entry.revision}/miami.json`)
  ).json();
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  return { missions, voiceReference: entry.voicePack };
}

async function installedMiamiRevision(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number | undefined>((resolve, reject) => {
        const database = indexedDB.open('lingoquest-chapter-packs');
        database.onerror = () => reject(database.error);
        database.onsuccess = () => {
          const db = database.result;
          const pack = db.transaction('packs').objectStore('packs').get('miami');
          pack.onsuccess = () => resolve(pack.result && JSON.parse(pack.result).revision);
          pack.onerror = () => reject(pack.error);
          db.close();
        };
      }),
  );
}

async function explore(page: Page) {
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

async function openStudyMission(page: Page, mission: TravelMission) {
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
}

async function teach(page: Page, mission: TravelMission, step: TravelStep) {
  await expect(wrapper(page, step.id)).toBeVisible();
  if (step.type === 'dialogue') {
    await page
      .getByRole('button', { name: /^(Continuar|Escuchar la conversación|Completar misión)$/ })
      .click();
    return true;
  }
  if (step.type === 'teach') {
    const words = travelStepVocabulary(mission, step);
    for (const [index, word] of words.entries()) {
      const wordButton = page.getByRole('button', exact(`Escuchar: ${word.term}`));
      const next = page.getByRole(
        'button',
        exact(index === words.length - 1 ? 'Ver la explicación' : 'Siguiente palabra'),
      );
      await expect(wordButton).toBeVisible();
      await expect(next).toBeEnabled();
      await next.press('Enter');
      await expect(wordButton).toBeHidden();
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

async function submitKeyed(page: Page, step: ExerciseStep) {
  const exercise = step.exercise;
  const item = page.getByTestId(`exercise-${step.id}`);
  if (exercise.options?.length) {
    const option = exercise.options.find(({ id }) => id === exercise.correctOptionId)!;
    await item.getByRole('radio', exact(option.text)).click();
    await click(page, 'Comprobar respuesta');
  } else if (exercise.type === 'reorder') {
    for (const word of exercise.acceptedAnswers[0].replace(/[.?!]$/, '').split(' '))
      await item.getByRole('button', exact(`Agregar palabra: ${word}`)).click();
    await click(page, 'Comprobar respuesta');
  } else if (exercise.ungradable) {
    const sample = sampleWriting[step.id];
    expect(sample, step.id).toBeTruthy();
    await expect(wrapper(page, step.id).getByText(sample, { exact: true })).toHaveCount(0);
    await input(page, step.id).fill(sample);
    await click(page, 'Revisar mi respuesta');
  } else {
    await input(page, step.id).fill(exercise.acceptedAnswers[0]);
    await input(page, step.id).press('Enter');
  }
  await expect(feedback(page)).toBeVisible();
  await click(page, 'Seguir la historia');
}

const branches = {
  meetup: {
    experience: [
      ['nico', 'Have you ever tried kayaking?'],
      ['kim', 'Have you ever taken a photo?'],
      ['nico', 'Have you ever been abroad?'],
      ['kim', 'Have you ever tried kayaking?'],
    ],
    detail: [
      ['kim', 'When did you take the photo?'],
      ['nico', 'When did you try kayaking?'],
    ],
    record: [
      ['', 'Last June, Kim took a photo.'],
      ['', 'Nico tried kayaking last July.'],
    ],
    check: [
      ['kim', 'Have you printed the tickets yet?'],
      ['nico', 'Have you brought your passport yet?'],
    ],
    commit: [
      ['', "I'll pack the bag."],
      ['', 'Sam will bring the water.'],
    ],
    adjust: [['', "I'll bring the water instead, and Sam will pack the bag."]],
    complete: [
      ['', "I've brought the water."],
      ['', 'Sam has just packed the bag.'],
    ],
    confirm: [['', "We're ready to go."]],
  },
  picnic: {
    experience: [
      ['ana', 'Have you ever brought a blanket?'],
      ['luis', 'Have you ever tried mango?'],
    ],
    detail: [['ana', 'When did you bring the blanket?']],
    record: [['', 'Ana brought a blanket last May.']],
    check: [
      ['ana', 'Have you packed the food yet?'],
      ['ana', 'Have you brought the blanket yet?'],
      ['luis', 'Have you brought the water yet?'],
    ],
    commit: [
      ['', "I'll bring the blanket."],
      ['', 'Luis will bring the water.'],
    ],
    adjust: [['', "I'll bring the water instead, and Luis will bring the blanket."]],
    complete: [
      ['', "I've brought the blanket."],
      ['', 'Luis has just brought the water.'],
    ],
    confirm: [['', "We're ready to go."]],
  },
};

async function backupRoundTrip(page: Page) {
  await page.getByRole('tab', exact('Perfil')).click();
  const exported = page.waitForEvent('download');
  await click(page, 'Exportar mis datos');
  const buffer = readFileSync((await (await exported).path())!);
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

test('Miami completes its exchange and a separate picnic without a network or system voice', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(420_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const { missions, voiceReference } = await readPublishedMiamiPack(request);
  const voices: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(voiceReference!)}`)
  ).json();
  const heard = await traceVoiceMedia(page);
  await page.addInitScript(() => {
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
  });
  await explore(page);
  await openMiami(page);
  await readyOfflineShell(page, context);
  await click(page, 'Explorar aventura de este capítulo');
  const checkpoint = async () => (await chapterState(page))?.travel.active;
  const answerHistory = async (exerciseId: string) =>
    (await state(page)).unifiedLearning.evidence.filter(
      (event) => event.activity === 'answer' && event.exerciseId === exerciseId,
    );
  const verifyRecordedReply = async (id: string, characterId: string, expected: string) => {
    const actual = await checkpoint();
    expect(actual?.scenarioReply?.line.en).toBe(expected);
    await expect(reply(page)).toContainText(expected);
    const recording = findVoiceAsset(voices, 'miami', {
      phrase: expected,
      characterId,
      purpose: 'npc-reply',
      context: id,
    });
    expect(recording?.asset.engine).toBe('kokoro-onnx');
    const firstPlayback = (await heard()).length;
    await reply(page).getByRole('button', exact('Escuchar frase')).click();
    await expect
      .poll(async () => (await heard()).slice(firstPlayback))
      .toContain(recording!.asset.sha256);
  };
  let restoredDraft = false;
  let verifiedReply = false;
  await expect(page.getByTestId('story-scene-miami-arrival-scene')).toBeVisible();
  await capture(page, '01-arrival');

  for (const mission of missions) {
    await page.getByTestId(`story-hotspot-${mission.id}-open`).click();
    await choice(page, `${mission.id}-start`);
    const progress: Record<string, number> = {};
    for (const step of mission.steps) {
      if (await teach(page, mission, step)) continue;
      if (step.type !== 'exercise') throw new Error(`Unhandled step ${step.id}`);
      if (step.scenarioTurn?.action === 'preparation') {
        const turn = step.scenarioTurn;
        await expect(preparation(page)).toBeVisible();
        const path = branches[mission.id === 'miami-transfer' ? 'picnic' : 'meetup'][turn.intent];
        for (;;) {
          const probe = progress[turn.intent] ?? 0;
          expect(path[probe], `${step.id}, turn ${probe + 1}`).toBeTruthy();
          const [person, answer] = path[probe];
          progress[turn.intent] = probe + 1;
          if (person) await page.getByTestId(`travel-preparation-talk-${person}`).click();
          if (!restoredDraft && turn.intent === 'check') {
            const draft = 'Have you printed';
            await input(page, step.id).fill(draft);
            await expect.poll(async () => (await checkpoint())?.answer.text).toBe(draft);
            const saved = await checkpoint();
            await page.reload();
            await openMiami(page);
            await click(page, 'Explorar aventura de este capítulo');
            await expect(input(page, step.id)).toHaveValue(draft);
            await click(page, 'Cerrar y volver');
            await page.getByRole('tab', exact('Aprender')).click();
            await click(page, 'Estudiar en Miami');
            await openStudyMission(page, mission);
            await expect(wrapper(page, mission.steps[0].id)).toBeVisible();
            const both = await chapterState(page);
            expect(both?.travel.active?.answer.text).toBe(draft);
            expect(both?.study?.active?.answer.text).toBeUndefined();
            await click(page, 'Cerrar y volver');
            await click(page, 'Cerrar y volver');
            const backedUp = await backupRoundTrip(page);
            expect(backedUp.chapterProgress?.miami?.travel.active).toMatchObject({
              answer: { text: draft },
              scenario: saved!.scenario,
              scenarioSpeaker: person,
            });
            await openMiami(page);
            await click(page, 'Explorar aventura de este capítulo');
            await expect(input(page, step.id)).toHaveValue(draft);
            expect((await checkpoint())?.scenario).toEqual(saved?.scenario);
            await capture(page, '04-checklist');
            restoredDraft = true;
          }
          if (step.id === 'miami-record-photo-details' && probe === 0) {
            const before = (await checkpoint())?.scenario;
            await input(page, step.id).fill('Last July, Kim took a photo.');
            await input(page, step.id).press('Enter');
            await expect(feedback(page)).toBeVisible();
            expect((await checkpoint())?.result?.outcome).toBe('context_mismatch');
            expect((await checkpoint())?.scenario).toEqual(before);
            await capture(page, '03-timeline-feedback');
            await click(page, 'Intentar otra vez');
          }
          if (step.id === 'miami-complete-preparations' && probe === 0) {
            const before = (await checkpoint())?.scenario;
            const evidenceCount = (await answerHistory(step.exercise.id)).length;
            await input(page, step.id).fill("I've brought the water?");
            await input(page, step.id).press('Enter');
            await expect(feedback(page)).toContainText('Escribe una afirmación para registrarla.');
            const asked = await checkpoint();
            expect(asked?.result?.outcome).toBe('ungradable');
            expect(asked?.result?.errorType).toBeUndefined();
            expect(asked?.scenario).toEqual(before);
            const attempts = (await answerHistory(step.exercise.id)).slice(evidenceCount);
            expect(attempts.some(({ independent, error }) => independent || error)).toBe(false);
            await click(page, 'Intentar otra vez');
          }
          await input(page, step.id).fill(answer);
          await input(page, step.id).press('Enter');
          await expect(feedback(page)).toBeVisible();
          expect((await checkpoint())?.result?.outcome, `${step.id}: ${answer}`).toBe('target');
          if (step.id === 'miami-record-photo-details' && probe === 0) {
            expect((await checkpoint())?.scenario).toMatchObject({ records: ['kim-photo'] });
            await expect(reply(page)).toContainText('I took it at the museum last June.');
            expect((await answerHistory(step.exercise.id)).at(-1)).toMatchObject({
              outcome: 'target',
              independent: false,
              retry: true,
              targets: expect.arrayContaining([
                { targetId: 'pattern.u07_l04.dated', dimension: 'writing' },
              ]),
            });
          }
          if (!verifiedReply && turn.intent === 'experience' && person === 'nico') {
            await verifyRecordedReply(
              step.id,
              'miami.nico',
              "Yes, I have. I've tried kayaking once.",
            );
            await capture(page, '02-experience');
            verifiedReply = true;
          }
          if (mission.id === 'miami-ready') {
            const bag = page.getByTestId('travel-preparation-item-bag');
            if (turn.intent === 'commit' && probe === 0) {
              await expect(bag).toContainText('Compromiso acordado · Tú');
              await verifyRecordedReply(step.id, 'sam', 'Thanks. You’re going to pack the bag.');
            }
            if (turn.intent === 'complete' && probe === 1) {
              await expect(bag).toContainText('Terminado · Sam');
              await verifyRecordedReply(step.id, 'sam', "Yes, I've just packed the bag.");
              await bag.scrollIntoViewIfNeeded();
              await capture(page, '04-confirmed-checklist');
            }
          }
          const anotherTurn = page.getByRole('button', {
            name: /^(Seguir conversando|Hacer otra pregunta)$/,
          });
          if (await anotherTurn.isVisible()) await anotherTurn.click();
          else {
            await click(page, 'Seguir la historia');
            break;
          }
        }
        continue;
      }
      if (step.audio) {
        const item = travelListeningItem('miami', step.id, step.audio);
        const designated = findVoiceAsset(voices, 'miami', {
          phrase: item.phrase,
          assessment: true,
          context: item.context,
        });
        expect(designated?.asset.engine, step.id).toBe('kokoro-onnx');
        const label = step.listeningButton ?? 'Escuchar el mensaje';
        const assisted = step.id === 'miami-ready-listen';
        const firstPlayback = (await heard()).length;
        if (assisted) await startSlowListening(page);
        await click(page, label);
        await expect
          .poll(async () => (await checkpoint())?.listening, { timeout: 30_000 })
          .toMatchObject({
            activityId: step.id,
            assetId: designated!.assetId,
            digest: designated!.asset.sha256,
            revision: voices.revision,
            mode: assisted ? 'supported' : 'independent',
            rate: assisted ? 0.75 : 1,
          });
        await expect
          .poll(async () => (await heard()).slice(firstPlayback))
          .toContain(designated!.asset.sha256);
        if (assisted) {
          const speed = page.getByRole('button', exact('Velocidad de reproducción 0.75×')).last();
          await speed.click();
          await page.getByRole('radio', exact('Normal 1×')).click();
          const replay = (await heard()).length;
          await click(page, label);
          await expect
            .poll(async () => (await heard()).length, { timeout: 30_000 })
            .toBeGreaterThan(replay);
        }
        const screenshot = {
          'miami-when-past-listen': '03-listening',
          'miami-transfer-listen': '05-picnic',
        }[step.id];
        if (screenshot) await capture(page, screenshot);
      }
      await submitKeyed(page, step);
      if (step.audio) {
        expect((await answerHistory(step.exercise.id)).at(-1)).toMatchObject({
          outcome: 'target',
          independent: step.id !== 'miami-ready-listen',
        });
      }
    }
    const done = page.getByTestId('story-encounter-finish');
    if (await done.isVisible()) await done.click();
    if (mission.id === 'miami-photo') {
      await choice(page, 'close');
      await page.getByTestId('story-hotspot-miami-photo-table-verified-open').click();
      await expect(page.getByText(/Pérez Art Museum Miami en junio pasado/)).toBeVisible();
      await expect(page.getByText(/Oleta River State Park en julio pasado/)).toBeVisible();
      await capture(page, '03-verified-album');
      await choice(page, 'close');
      await page.getByTestId('story-hotspot-miami-photo-next').click();
    } else await choice(page, `${mission.id}-continue`);
  }
  await choice(page, 'miami-save-hong-kong-invite');
  await click(page, 'Mochila');
  await expect(page.getByTestId('story-inventory-miami-exchange-badge')).toBeVisible();
  await expect(page.getByTestId('story-inventory-miami-hong-kong-invitation')).toBeVisible();
  await capture(page, '06-hong-kong-invitation');
  const final = await chapterState(page);
  expect(Object.keys(final!.travel.completed)).toEqual(missions.map(({ id }) => id));
  expect(final?.travel.stamps.miami).toBeTruthy();
  expect(final?.story?.events['miami-hong-kong-invitation-read']).toBe(true);
  expect(final?.travel.preparationHistory?.['miami-ready']).toMatchObject({
    phase: 'complete',
    adjusted: true,
    records: ['kim-photo', 'nico-kayak'],
    work: expect.arrayContaining([
      { itemId: 'digital-ticket', ownerId: 'kim', status: 'done' },
      { itemId: 'printed-ticket', ownerId: 'kim', status: 'pending' },
      { itemId: 'bag', ownerId: 'sam', status: 'done' },
      { itemId: 'water', ownerId: 'player', status: 'done' },
    ]),
  });
  expect(final?.travel.preparationHistory?.['miami-picnic']).toMatchObject({
    phase: 'complete',
    known: ['ana-blanket', 'luis-mango'],
    details: ['ana-blanket'],
    work: expect.arrayContaining([
      { itemId: 'blanket', ownerId: 'player', status: 'done' },
      { itemId: 'water', ownerId: 'luis', status: 'done' },
    ]),
  });
  await click(page, 'Mochila');
  await context.setOffline(false);
  await page.getByTestId('story-handoff-new-york').click();
  await expect(page.getByTestId('chapter-lesson-new-york')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await expect(page.getByRole('button', exact('Explorar aventura de este capítulo'))).toBeVisible();
});

test('Miami direct Study starts from authored instruction with its own offline snapshot', async ({
  page,
  context,
  request,
}) => {
  const { missions } = await readPublishedMiamiPack(request);
  const photo = missions.find(({ id }) => id === 'miami-photo')!;
  await page.setViewportSize({ width: 390, height: 844 });
  await explore(page);
  await openMiami(page);
  await click(page, 'Cerrar y volver');
  await readyOfflineShell(page, context);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Experiencias que compartimos');
  await click(page, 'Practicar las misiones de Miami');
  await expect(page.getByTestId('chapter-lesson-miami')).toBeVisible();
  await openStudyMission(page, photo);
  let hadInstruction = false;
  for (const step of photo.steps) {
    if (step.type === 'teach') hadInstruction = true;
    if (await teach(page, photo, step)) continue;
    if (step.type !== 'exercise') throw new Error(`Unhandled step ${step.id}`);
    expect(hadInstruction).toBe(true);
    const progress = await chapterState(page);
    expect(progress?.study?.active?.missionId).toBe(photo.id);
    expect(progress?.study?.active?.scenario).toMatchObject({
      kind: 'preparation',
      known: expect.arrayContaining(['kim-photo', 'nico-kayak']),
    });
    expect(progress?.travel.active).toBeUndefined();
    expect(progress?.story).toBeUndefined();
    await capture(page, '07-study');
    break;
  }
});

test('the old Miami card receipt and U07 completion keep their scope after installing the RPG', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const prior: ChapterCatalog = await (await request.get('/chapter-packs/catalog-v20.json')).json();
  const priorCard: ChapterPack = await (
    await request.get(`/chapter-packs/${prior.chapters.miami.revision}/miami.json`)
  ).json();
  expect(priorCard.story).toBeUndefined();
  const route = `**${catalogPath}`;
  await context.route(route, (request) => request.fulfill({ json: prior }));
  await explore(page);
  await openMiami(page);
  const card = page.getByTestId('chapter-lesson-miami');
  await expect(page.getByRole('button', exact('Explorar aventura de este capítulo'))).toHaveCount(
    0,
  );
  await card
    .getByRole(
      'radio',
      exact(priorCard.lesson.question.options[priorCard.lesson.question.answerIndex]),
    )
    .click();
  await card.getByRole('button', exact('Comprobar respuesta')).click();
  await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
  const receipt = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) =>
      exerciseId === 'published.miami.card-1.question' && activity === 'answer',
  );
  expect(receipt).toMatchObject({ outcome: 'target', independent: false });
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const existing = JSON.parse(localStorage.getItem(key)!);
    existing.completedLessons.push('u07_l01', 'u07_l03');
    localStorage.setItem(key, JSON.stringify(existing));
  });
  await context.unroute(route);
  const current: ChapterCatalog = await (await request.get(catalogPath)).json();
  const corruptPath = `**/chapter-packs/${current.chapters.miami.revision}/miami.json`;
  await context.route(corruptPath, (request) => request.fulfill({ body: '{}' }));
  const corrupt = page.waitForResponse((response) => response.url().endsWith(corruptPath.slice(2)));
  await page.reload();
  await corrupt;
  await openMiami(page);
  await expect(page.getByRole('heading', exact(priorCard.lesson.title))).toBeVisible();
  await expect(page.getByRole('button', exact('Explorar aventura de este capítulo'))).toHaveCount(
    0,
  );
  expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
  await context.unroute(corruptPath);
  const baseline: ChapterCatalog = await (
    await request.get('/chapter-packs/catalog-v21.json')
  ).json();
  await context.route(route, (request) => request.fulfill({ json: baseline }));
  await page.reload();
  await expect
    .poll(() => installedMiamiRevision(page), { timeout: initialChapterTimeout })
    .toBe(baseline.chapters.miami.revision);
  await openMiami(page);
  await click(page, 'Explorar aventura de este capítulo');
  await page.getByTestId('story-hotspot-miami-arrival-open').click();
  await choice(page, 'miami-arrival-start');
  await expect(wrapper(page, 'miami-arrival-sam')).toBeVisible();
  const baselineCheckpoint = (await chapterState(page))?.travel.active;
  expect(baselineCheckpoint).toMatchObject({ missionId: 'miami-arrival', contentRevision: 23 });
  const baselineStep = baselineCheckpoint!.stepId!;
  await expect(wrapper(page, baselineStep)).toBeVisible();

  await context.unroute(route);
  await page.reload();
  await expect
    .poll(() => installedMiamiRevision(page), { timeout: initialChapterTimeout })
    .toBe(current.chapters.miami.revision);
  await readyOfflineShell(page, context);
  await openMiami(page);
  await click(page, 'Explorar aventura de este capítulo');
  await expect(wrapper(page, baselineStep)).toBeVisible();
  expect((await chapterState(page))?.travel.active).toEqual(baselineCheckpoint);
  const upgraded = await state(page);
  expect(upgraded.completedLessons).toEqual(expect.arrayContaining(['u07_l01', 'u07_l03']));
  expect(upgraded.unifiedLearning.evidence).toContainEqual(receipt);
  expect(
    upgraded.unifiedLearning.evidence.filter(
      ({ exerciseId, independent }) => exerciseId.startsWith('miami-') && independent,
    ),
  ).toEqual([]);
  expect((await chapterState(page))?.travel.stamps.miami).toBeUndefined();
});
