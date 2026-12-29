import { getVoiceCharacterId } from '../../content/voice/registry';
import type { Page } from '@playwright/test';
import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  voiceManifestPath,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  travelListeningItem,
  type OfflineState,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import {
  test,
  expect,
  state,
  click,
  startSlowListening,
  exact,
  initialChapterTimeout,
  readyOfflineShell,
  traceVoiceMedia,
  traceUnexpectedSystemVoice,
} from './helpers';
import { chapterRelease, explore, openFromMap, installedChapter, teach } from './adventure-helpers';

const id = 'south-africa';
const adventure = 'Explorar aventura de este capítulo';
const open = (p: Page) => openFromMap(p, '19. Ciudad del Cabo', id);
const choice = (p: Page, key: string) => p.getByTestId('story-choice-' + key).click();
const hotspot = (p: Page, key: string) => p.getByTestId('story-hotspot-' + key).click();
const progress = async (p: Page) => ((await state(p)) as OfflineState).chapterProgress?.[id];
const exercise = (p: Page, key: string) => p.getByTestId('exercise-' + key);
const field = (p: Page, key: string) =>
  exercise(p, key).getByRole('textbox', exact('Tu respuesta en inglés'));
const receipt = async (p: Page, key: string) =>
  (await state(p)).unifiedLearning.evidence.findLast(
    (e) => e.activity === 'answer' && e.exerciseId === key,
  );
type Exercise = Extract<TravelStep, { type: 'exercise' }>;
test.use({ viewport: { width: 390, height: 844 }, actionTimeout: 25000 });
test.describe.configure({ mode: 'parallel', timeout: 600000 });

async function fromNairobi(page: Page) {
  const nairobi = () => openFromMap(page, '18. Nairobi', 'kenya');
  await nairobi();
  await click(page, adventure);
  await expect(page.getByTestId('story-hotspot-nairobi-walk-in')).toBeVisible();
  // Resume from the saved invitation, leaving Cape Town uninstalled.
  // Retoma desde la invitación guardada, con Ciudad del Cabo aún sin instalar.
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const data = JSON.parse(localStorage.getItem(key)!) as OfflineState;
    const { story, travel } = data.chapterProgress!['kenya'];
    travel.stamps['kenya'] = new Date().toISOString();
    story!.events['nairobi-cape-town-invitation-read'] = true;
    story!.inventory['nairobi-cape-town-invitation'] = { used: false };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await nairobi();
  await click(page, adventure);
  expect(await installedChapter(page, id)).toBeUndefined();
  await page.getByTestId('story-handoff-south-africa').click();
  await expect(page.getByTestId('chapter-lesson-' + id)).toBeVisible({
    timeout: initialChapterTimeout,
  });
}

async function listen(page: Page, step: Exercise, voices: VoicePackManifest, assisted = false) {
  const source = assisted ? 'study' : 'travel';
  if (assisted) await startSlowListening(page);
  await click(page, 'Escuchar el mensaje');
  if (step.id === 'cape-sofia-listen') {
    await click(page, 'Pausar el mensaje');
    expect((await progress(page))?.travel.active?.listening).toBeUndefined();
    await click(page, 'Reanudar el mensaje');
  }
  const audio = travelListeningItem(id, step.id, step.audio!);
  const asset = findVoiceAsset(voices, id, {
    assessment: true,
    phrase: audio.phrase,
    context: audio.context,
  })!;
  await expect
    .poll(async () => (await progress(page))?.[source]?.active?.listening, { timeout: 65000 })
    .toMatchObject({
      activityId: step.id,
      assetId: asset.assetId,
      digest: asset.asset.sha256,
      mode: assisted ? 'supported' : 'independent',
      revision: 4,
    });
}

async function respond(page: Page, step: Exercise, text?: string) {
  const e = step.exercise;
  if (e.options)
    await exercise(page, step.id)
      .getByRole('radio', exact(e.options.find((o) => o.id === e.correctOptionId)!.text))
      .click();
  else await field(page, step.id).fill(text ?? e.acceptedAnswers[0]);
  await click(page, e.ungradable ? 'Revisar mi respuesta' : 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
}
for (const plan of ['A', 'B'] as const)
  test('Cape Town · Story ' + plan + ' offline', async ({ page, context, request }) => {
    const second = plan === 'B';
    if (second) await page.setViewportSize({ width: 360, height: 740 });
    const { pack, voices, entry } = await chapterRelease(id, request);
    const missions = pack.story!.chapter.missions as unknown as TravelMission[];
    const heard = await traceVoiceMedia(page);
    const system = await traceUnexpectedSystemVoice(page);
    if (second) {
      const old = await chapterRelease(id, request, '/chapter-packs/catalog-v54.json');
      const catalog = '**/chapter-packs/' + CHAPTER_CATALOG_FILE;
      await context.route(catalog, (r) => r.fulfill({ json: old.catalog }));
      await explore(page);
      await open(page);
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
      const card = page.getByTestId('chapter-lesson-' + id);
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const history = await receipt(page, 'published.south-africa.card-1.question');
      expect(history?.outcome).toBe('target');
      await context.unroute(catalog);
      const manifest = '/chapter-packs/' + voiceManifestPath(entry.voicePack!);
      await context.route('**' + manifest, (r) => r.abort('failed'));
      const failed = page.waitForEvent(
        'requestfailed',
        (r) => new URL(r.url()).pathname === manifest,
      );
      await page.reload();
      await failed;
      await readyOfflineShell(page, context);
      await open(page);
      expect(await installedChapter(page, id)).toEqual({ core: 7, voice: 2 });
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
      await context.unroute('**' + manifest);
      await context.setOffline(false);
      await page.reload();
      await expect
        .poll(() => installedChapter(page, id), { timeout: initialChapterTimeout })
        .toEqual({ core: 9, voice: 4 });
      await page.reload();
      await open(page);
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(history);
    } else {
      await explore(page);
      await fromNairobi(page);
    }
    expect(await installedChapter(page, id)).toEqual({ core: 9, voice: 4 });
    await readyOfflineShell(page, context);
    await page.reload();
    await open(page);
    await click(page, adventure);
    await hotspot(page, second ? 'cape-walk-in' : 'cape-incoming');
    await choice(page, 'close');
    for (const m of missions) {
      await hotspot(page, m.id + '-open');
      await choice(page, m.id + '-start');
      for (const step of m.steps) {
        if (step.type === 'speak' && step.acceptedPhrases) {
          const phrase = step.acceptedPhrases![Number(second)];
          const panel = page.getByTestId('speaking-studio');
          await expect(panel).toContainText(phrase);
          const before = (await heard()).length;
          await click(page, 'Escuchar ejemplo');
          const model = findVoiceAsset(voices, id, {
            phrase,
            characterId: 'narrator',
            purpose: 'pronunciation',
          })!;
          await expect
            .poll(async () => (await heard()).slice(before), { timeout: 30000 })
            .toContain(model.asset.sha256);
          await expect(panel).toContainText(phrase);
        }
        if (await teach(page, m, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        const item = exercise(page, step.id);
        await expect(item).toBeVisible();
        if (step.audio) {
          await listen(page, step, voices);
          if (second) await click(page, 'Leer la transcripción');
        }
        const notebook = page.getByTestId('cape-notebook');
        await expect(notebook).toBeVisible();
        if (m.id !== 'cape-edition') await expect(notebook).not.toContainText('3:38');
        if (second && step.id === 'cape-decide') {
          await respond(
            page,
            step,
            'Share an update now because the log confirms departure at three thirty-eight.',
          );
          expect((await receipt(page, step.id))?.outcome).toBe('context_mismatch');
          await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
          await expect(notebook).not.toContainText('3:38');
          await click(page, 'Intentar otra vez');
          await expect(page.getByTestId('answer-feedback')).toBeHidden();
        }
        if (step.id === 'cape-rebut') {
          if (second) {
            await page.reload();
            await open(page);
            await click(page, adventure);
          }
          await expect(notebook).toContainText(
            second ? 'Travelers need news now' : 'What if readers worry',
          );
          await expect(notebook).toContainText(second ? 'Hold the report' : 'Share an update');
        }
        if (step.id === 'cape-release') {
          await expect(notebook).toContainText('3:38');
          await expect(notebook).toContainText(
            second ? 'we need the log' : 'we can report boarding',
          );
        }
        const alternate =
          step.id === 'cape-again'
            ? !second
            : second && ['cape-ask', 'cape-decide', 'cape-rebut', 'cape-release'].includes(step.id);
        let text = step.exercise.acceptedAnswers[Number(alternate)];
        if (step.id === 'cape-edition-journal-free') {
          text = second
            ? 'First report. Although the group needed news, I asked for the log because boarding is not departure.'
            : 'Update. Although readers might worry, I shared what Sofia saw and left the time open.';
          const input = field(page, step.id);
          await input.fill(text);
          await expect
            .poll(async () => (await progress(page))?.travel.active?.answer.text)
            .toBe(text);
          await expect(page.getByRole('button', exact('Revisar mi respuesta'))).toBeDisabled();
          if (!second) {
            await page.reload();
            await open(page);
            await click(page, adventure);
            await expect(input).toHaveValue(text);
          }
          text +=
            '\n\nThe log shows a departure at three thirty-eight. Lebo thought it was early, but we now have a verified time. The reason is unknown.';
        }
        await respond(page, step, text);
        const answer = await receipt(page, step.id);
        expect(answer, step.id).toMatchObject({
          source: 'story',
          outcome: step.exercise.ungradable ? 'ungradable' : 'target',
        });
        if (step.id === 'cape-edition-journal-free') {
          const model = step.exercise.acceptedAnswers[Number(second)];
          await expect(page.getByTestId('answer-feedback')).toContainText(
            second ? 'We waited because' : 'We shared a cautious notice',
          );
          const start = (await heard()).length;
          await click(page, 'Escuchar un modelo');
          for (const phrase of model.split('\n\n')) {
            const asset = findVoiceAsset(voices, id, {
              phrase,
              characterId: 'narrator',
              purpose: 'grammar-example',
            })!;
            await expect
              .poll(async () => (await heard()).slice(start), { timeout: 65000 })
              .toContain(asset.asset.sha256);
          }
        }
        if (step.id === 'cape-again') {
          await click(page, 'Ver libreta de fuentes · Viaje ficticio');
          await expect(notebook).toContainText(
            second ? 'Sofia y después a Lebo' : 'Lebo y después a Sofia',
          );
          await click(page, 'Cerrar libreta · Viaje ficticio');
        }
        if (step.storyReplies) {
          const reply = step.storyReplies[Number(alternate)];
          const panel = page.getByTestId('travel-story-reply');
          await expect(panel).toContainText(reply.line.en);
          const asset = findVoiceAsset(voices, id, {
            phrase: reply.line.en,
            characterId: getVoiceCharacterId(id, reply.speaker),
            purpose: 'npc-reply',
            context: step.id,
          })!;
          await panel.getByRole('button', exact('Escuchar frase')).click();
          await expect.poll(heard, { timeout: 25000 }).toContain(asset.asset.sha256);
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
        await click(page, 'Seguir la historia');
      }
      const finish = page.getByTestId('story-encounter-finish');
      const next = page.getByTestId('story-choice-' + m.id + '-continue');
      await expect(finish.or(next)).toBeVisible();
      if (await finish.isVisible()) await finish.click();
      await next.click();
    }
    await choice(page, 'cape-antarctica-save');
    await expect(page.getByTestId('story-handoff-antarctica')).toBeVisible();
    const saved = (await progress(page))!;
    expect(saved.travel.stamps[id]).toBeTruthy();
    expect(saved.travel.agreements?.['cape-desk']).toEqual({ kind: 'publication', plan });
    expect(saved.travel.fieldNotes?.['cape-edition-journal-free']).toContain(
      'The reason is unknown.',
    );
    expect(saved.travel.fieldNotes?.['cape-release']).toMatch(second ? /^First report/ : /^Update/);
    expect(saved.story?.events['cape-antarctica-invitation-read']).toBe(true);
    expect(saved.story?.inventory['cape-antarctica-invitation']).toBeDefined();
    expect(await installedChapter(page, 'antarctica')).toBeUndefined();
    expect(await system()).toBe(0);
  });

test('Cape Town · Direct Study, assisted listening and delayed confirmation offline', async ({
  page,
  context,
  request,
}) => {
  const { pack, voices } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[0] as unknown as TravelMission;
  const system = await traceUnexpectedSystemVoice(page);
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Ciudad del Cabo');
  await expect(page.getByTestId('chapter-lesson-' + id)).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  // Seed an existing Story decision so isolation cannot pass with an empty save.
  // Guarda una decisión previa de Historia para comprobar el aislamiento con datos reales.
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const data = JSON.parse(localStorage.getItem(key)!) as OfflineState;
    data.chapterProgress ??= {};
    data.chapterProgress['south-africa'] ??= { travel: { completed: {}, stamps: {} } };
    data.chapterProgress['south-africa'].travel.agreements = {
      'cape-desk': { kind: 'publication', plan: 'B' },
    };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Ciudad del Cabo');
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  const before = await progress(page);
  expect(before?.travel.agreements?.['cape-desk']).toMatchObject({ plan: 'B' });
  await click(page, 'Ver libreta de fuentes · Práctica');
  const notebook = page.getByTestId('cape-notebook');
  await expect(notebook).toContainText('Tablero');
  await expect(notebook).not.toContainText(/3:38|Lebo|Sofia|Petición interna/);
  await click(page, 'Cerrar libreta · Práctica');
  for (const step of mission.steps) {
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    if (step.audio) {
      await listen(page, step, voices, true);
      await click(page, 'Leer la transcripción');
      await expect(page.getByText(step.audio, exact(step.audio))).toBeVisible();
    }
    await respond(page, step);
    if (step.audio) {
      expect(await receipt(page, step.id)).toMatchObject({
        source: 'study',
        independent: false,
        aids: expect.arrayContaining(['transcript']),
        outcome: 'target',
      });
      break;
    }
    await click(page, 'Seguir la historia');
  }
  const target = 'lq-cape-town-sources.source-quality';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'listening');
  expect(await mastery()).toMatchObject({ independentSuccesses: 0, assistedListeningSuccesses: 1 });
  await click(page, 'Cerrar y volver');
  for (const suffix of ['confirm', 'later']) {
    if (suffix === 'later') {
      await click(page, 'Volver al viaje');
      await page.clock.setFixedTime(
        (await state(page)).unifiedLearning.evidence.at(-1)!.timestamp + 8 * 86400000,
      );
    }
    await page.reload();
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Mis habilidades');
    await page.getByRole('tab', exact('Todas mis habilidades')).click();
    const row = page.getByTestId('learning-review-listening:' + target);
    await row.getByRole('button', { name: /^Abrir repaso rápido:/ }).click();
    const key = 'cape-lebo-listen-' + suffix;
    const step = pack.story!.practice.find((s) => s.id === key) as unknown as Exercise;
    await expect(exercise(page, key)).toBeVisible();
    await click(page, 'Escuchar el mensaje');
    await expect(page.getByRole('button', exact('Detener el mensaje'))).toBeVisible();
    await expect(page.getByRole('button', exact('Detener el mensaje'))).toBeHidden({
      timeout: 25000,
    });
    await respond(page, step);
    expect(await receipt(page, key)).toMatchObject({
      source: 'review',
      outcome: 'target',
      independent: true,
      listening: { mode: 'independent', rate: 1 },
    });
    expect((await mastery()).pendingListeningConfirmation).toBeUndefined();
  }
  expect(await mastery()).toMatchObject({ independentSuccesses: 2, transfer: 'verified' });
  const after = await progress(page);
  expect(after?.travel).toEqual(before?.travel);
  expect(after?.story).toEqual(before?.story);
  expect(await system()).toBe(0);
});
