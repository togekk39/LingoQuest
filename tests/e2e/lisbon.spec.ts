import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  voiceManifestPath,
  type ChapterCatalog,
  type ChapterPack,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  travelStepVocabulary,
  type OfflineState,
  type TravelMission,
} from '@lingoquest/offline-engine';
import { lisbonScenarioPaths } from '../../content/source/lisbon-scenario-review';
import {
  click,
  exact,
  expect,
  initialChapterTimeout,
  readyOfflineShell,
  state,
  test,
  traceVoiceMedia,
} from './helpers';

test('Lisbon uses mobile English turns to keep a changed plan and send the simulated notice offline', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(480_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const pack: ChapterPack = await (
    await request.get(`/chapter-packs/${catalog.chapters.chile.revision}/chile.json`)
  ).json();
  const voices: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.chile.voicePack!)}`)
  ).json();
  const heard = await traceVoiceMedia(page);
  await page.addInitScript(() => {
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
  });
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const checkpoint = async () =>
    ((await state(page)) as OfflineState).chapterProgress?.chile?.travel.active;
  const board = page.getByTestId('travel-plan-board');
  const names: Record<string, string> = {
    ines: 'Inês',
    sam: 'Sam',
    luz: 'Luz',
    rita: 'Rita',
    joel: 'Joel',
  };
  const openChapter = async () => {
    await page.getByRole('tab', exact('Mapa')).click();
    await click(page, '6. Lisboa');
    await click(page, 'Abrir capítulo');
    await expect(page.getByTestId('chapter-lesson-chile')).toBeVisible({
      timeout: initialChapterTimeout,
    });
  };
  await page.goto('/');
  await page
    .getByRole('button', exact('Explorar primero'))
    .click({ timeout: initialChapterTimeout });
  await openChapter();
  await click(page, 'Cerrar y volver');
  await readyOfflineShell(page, context);
  await openChapter();
  await click(page, 'Explorar aventura de este capítulo');

  for (const mission of missions) {
    await page.getByTestId(`story-hotspot-${mission.id}-open`).click();
    await page.getByTestId(`story-choice-${mission.id}-start`).click();
    const path = lisbonScenarioPaths[mission.scenario!.id][mission.id === 'lisbon-backup' ? 1 : 0];
    let probe = 0;
    for (const step of mission.steps) {
      const wrapper = page.locator(`[id="travel-step-id-${step.id}"]`);
      await expect(wrapper).toBeVisible();
      if (step.type === 'dialogue') {
        await page.getByRole('button', { name: /^(Continuar|Escuchar la conversación)$/ }).click();
        continue;
      }
      if (step.type === 'teach') {
        const words = travelStepVocabulary(mission, step);
        for (const [index, word] of words.entries()) {
          await expect(wrapper.getByRole('button', exact(`Escuchar: ${word.term}`))).toBeVisible();
          await click(
            page,
            index === words.length - 1 ? 'Ver la explicación' : 'Siguiente palabra',
          );
        }
        await expect(wrapper.getByTestId('grammar-workbench')).toBeVisible();
        const apply = page.getByRole('button', exact('Probar en la historia'));
        await expect(apply).toBeEnabled();
        await apply.click();
        continue;
      }
      if (step.type === 'speak') {
        await click(page, 'Ahora no puedo hablar');
        continue;
      }
      const item = page.getByTestId(`exercise-${step.id}`);
      const input = item.getByRole('textbox', exact('Tu respuesta en inglés'));
      if (step.scenarioTurn?.action === 'plan') {
        for (;;) {
          const { input: text, person, outcome = 'target', repeat } = path[probe++];
          if (person) await board.getByRole('button', exact(`Hablar con ${names[person]}`)).click();
          await input.fill(text);
          await input.press('Enter');
          await expect.poll(async () => (await checkpoint())?.result?.outcome).toBe(outcome);
          if (
            outcome === 'context_mismatch' ||
            outcome === 'incorrect' ||
            outcome === 'ungradable'
          ) {
            await click(page, 'Intentar otra vez');
            continue;
          }
          if (step.id === 'lisbon-original-proposal') {
            const reply = page.getByTestId('travel-story-reply');
            await expect(reply).toContainText('That works for us. I can check the venue.');
            const clip = findVoiceAsset(voices, 'chile', {
              phrase: 'That works for us. I can check the venue.',
              characterId: 'chile.ines',
              purpose: 'npc-reply',
            })?.asset;
            expect(clip?.engine).toBe('kokoro-onnx');
            const before = (await heard()).length;
            await reply.getByRole('button', exact('Escuchar frase')).click();
            await expect.poll(async () => (await heard()).slice(before)).toContain(clip!.sha256);
          }
          if (step.id === 'lisbon-offer-text') await expect(board).toContainText('Aviso pendiente');
          if (step.id === 'lisbon-backup-confirm')
            await expect(board).toContainText('5:00 PM · Reading room');
          if (step.id === 'lisbon-backup-notify')
            await expect(board).toContainText('Avisaste a Noah, Mia.');
          await click(
            page,
            repeat
              ? step.scenarioTurn.intent === 'proposal'
                ? 'Seguir conversando'
                : 'Hacer otra pregunta'
              : 'Seguir la historia',
          );
          if (!repeat) break;
        }
        continue;
      }
      if (step.audio) {
        await click(page, 'Escuchar el mensaje');
        await expect.poll(async () => (await checkpoint())?.audioPlayed).toBeTruthy();
      }
      if (step.exercise.options?.length) {
        const option = step.exercise.options.find(
          ({ id }) => id === step.exercise.correctOptionId,
        )!;
        await item.getByRole('radio', exact(option.text)).click();
        await click(page, 'Comprobar respuesta');
      } else if (step.exercise.ungradable) {
        await input.fill(
          'The garden is closed. We are going to meet at the art studio. I will text the team.',
        );
        await click(page, 'Revisar mi respuesta');
      } else {
        await input.fill(step.exercise.acceptedAnswers[0]);
        await input.press('Enter');
      }
      await click(page, 'Seguir la historia');
    }
    expect(probe).toBe(path.length);
    const finish = page.getByTestId('story-encounter-finish');
    if (await finish.isVisible()) await finish.click();
    await page.getByTestId(`story-choice-${mission.id}-continue`).click();
  }
  await page.getByTestId('story-choice-lisbon-save-postcard').click();
  await click(page, 'Mochila');
  await expect(page.getByTestId('story-inventory-lisbon-miami-postcard')).toContainText(
    'Postal para Miami',
  );
  const saved = ((await state(page)) as OfflineState).chapterProgress!.chile;
  expect(saved.travel.stamps.chile).toBeTruthy();
  expect(saved.travel.planHistory?.['lisbon-belem-backups'].change).toMatchObject({
    before: { venueId: 'river', start: 960 },
    after: { venueId: 'reading', start: 1020 },
  });
  expect(saved.story?.events['lisbon-miami-postcard-read']).toBe(true);
  await page.getByTestId('story-passport').click();
  await expect(page.getByText(/^Lisboa · /)).toBeVisible();
  await context.setOffline(false);
  await click(page, 'Continuar a Miami');
  await expect(page.getByTestId('chapter-lesson-miami')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await context.setOffline(true);
  await click(page, 'Explorar aventura de este capítulo');
  await expect(page.getByTestId('story-scene-miami-postcard-scene')).toBeVisible();
  await page.getByTestId('story-hotspot-miami-lisbon-postcard-open').click();
  await page.getByTestId('story-choice-miami-share-postcard').click();
  await expect(page.getByTestId('story-choice-miami-postcard-start')).toBeVisible();
  const extended = (await state(page)) as OfflineState;
  expect(extended.chapterProgress?.miami?.story?.events['miami-lisbon-postcard-shared']).toBe(true);
  expect(extended.chapterProgress?.miami?.story?.flags['miami-arrived-with-postcard']).toBe(
    'carried',
  );
  expect(extended.chapterProgress?.chile).toEqual(saved);
});
