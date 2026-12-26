import { readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
  voiceManifestPath,
  findVoiceAsset,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  travelStoryReply,
  travelListeningItem,
  type OfflineState,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import type { Page } from '@playwright/test';
import { getVoiceCharacterId } from '../../content/voice/registry';
import {
  test,
  expect,
  readyOfflineShell,
  click,
  exact,
  state,
  initialChapterTimeout,
  traceVoiceMedia,
  traceUnexpectedSystemVoice,
} from './helpers';
import { chapterRelease, installedChapter, explore, openFromMap, teach } from './adventure-helpers';

const id = 'london';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '10. Londres', id);
const progress = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.london;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const paris = 'london-paris-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [6, 2, 28],
  [7, 3, 29],
])
  test(
    'London keeps ' +
      core +
      '/' +
      voice +
      ' offline after interruption, then switches to verified 8/4',
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const old = await chapterRelease(id, request, '/chapter-packs/catalog-v' + version + '.json');
      const current = await chapterRelease(id, request);
      const heard = await traceVoiceMedia(page);
      const system = await traceUnexpectedSystemVoice(page);
      const catalog = '**/chapter-packs/' + CHAPTER_CATALOG_FILE;
      const manifest = '/chapter-packs/' + voiceManifestPath(current.entry.voicePack!);
      const installation = () => installedChapter(page, id);
      await context.route(catalog, (r) => r.fulfill({ json: old.catalog }));
      await explore(page);
      await chapter(page);
      const card = page.getByTestId('chapter-lesson-london');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.london.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'london:6',
        independent: false,
        outcome: 'target',
      });
      await context.unroute(catalog);

      await context.route('**' + manifest, (r) => r.abort('failed'));
      const failed = page.waitForEvent(
        'requestfailed',
        (r) => new URL(r.url()).pathname === manifest,
      );
      await page.reload();
      await failed;
      await readyOfflineShell(page, context);
      await chapter(page);
      expect(await installation()).toEqual({ core, voice });
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core === 6 ? 0 : 1);
      const { speaker, en } = old.pack.lesson.dialogue[0];
      const media = findVoiceAsset(old.voices, id, {
        phrase: en,
        characterId: getVoiceCharacterId(id, speaker),
        purpose: 'lesson-dialogue',
        context: 'card-1:dialogue:1',
      })!;
      const play = async () => {
        const before = (await heard()).length;
        await card.getByRole('button', exact('Escuchar ' + en)).click();
        await expect.poll(async () => (await heard()).slice(before)).toContain(media.asset.sha256);
        expect(await system()).toBe(0);
      };
      await play();
      await context.unroute('**' + manifest);
      await context.setOffline(false);
      await page.reload();
      await expect
        .poll(installation, { timeout: initialChapterTimeout })
        .toEqual({ core: 8, voice: 4 });
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      await play();
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
      expect((await progress(page))?.travel.stamps.london).toBeUndefined();
    },
  );

test('London direct Study repairs a wrong departure and confirms independently offline', async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(240_000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Londres');
  await expect(page.getByTestId('chapter-lesson-london')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'london-timetable') break;
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  const target = 'pattern.london.timetable';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'writing');
  const input = field(page, 'london-timetable');
  await input.fill('The bus leaves at 21:20.');
  await input.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const saved = await progress(page);
  expect(saved?.study?.active?.result).toMatchObject({
    correct: false,
    errorType: 'transport_clock',
  });
  expect(saved?.travel.active).toBeUndefined();
  expect(saved?.story).toBeUndefined();
  const pending = { pendingErrors: ['transport_clock'], independentSuccesses: 0 };
  expect(await mastery()).toMatchObject(pending);
  await close(page);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId('learning-review-writing:' + target)
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  await expect(page.getByText('Revisa esta idea', { exact: true })).toBeVisible();
  const base = 'london-timetable-';
  for (const [stage, text] of [
    ['guided', 'The train leaves at eight twenty-five.'],
    ['confirm', 'The bus departs at quarter to eleven.'],
  ]) {
    await field(page, base + stage).fill(text);
    await click(page, 'Comprobar respuesta');
    await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
    if (stage === 'guided') {
      expect(await mastery()).toMatchObject(pending);
      await click(page, 'Probar otra escena');
    }
  }
  expect(await mastery()).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
  const events = (await state(page)).unifiedLearning.evidence.filter(
    (e) => e.exerciseId.startsWith(base) && e.activity === 'answer',
  );
  expect(events).toHaveLength(2);
  for (const [i, event] of events.entries())
    expect(event).toMatchObject({
      source: 'remediation',
      outcome: 'target',
      independent: i === 1,
      targets: [
        { targetId: target, dimension: 'writing' },
        { targetId: target, dimension: 'grammar_production' },
      ],
    });
});

test('London Study isolates a wrong platform and confirms without redoing the passive', async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(240_000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[0] as unknown as TravelMission;
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Londres');
  await expect(page.getByTestId('chapter-lesson-london')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'london-report') break;
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  const target = 'lq-london-disruptions.notices';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'writing');
  const input = field(page, 'london-report');
  await input.fill('The service is suspended between Holborn and Bank. Leave platform 2.');
  await input.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const saved = await progress(page);
  expect(saved?.study?.active?.result).toMatchObject({
    correct: false,
    errorType: 'transport_access',
  });
  expect(saved?.travel.active).toBeUndefined();
  expect(saved?.story).toBeUndefined();
  const pending = { pendingErrors: ['transport_access'], independentSuccesses: 0 };
  expect(await mastery()).toMatchObject(pending);
  const grammar = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
  const unaffected = { pendingErrors: [], incorrectAttempts: 0, independentSuccesses: 0 };
  expect(await grammar()).toMatchObject(unaffected);
  await close(page);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId('learning-review-writing:' + target)
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  await expect(page.getByText('Revisa esta idea', { exact: true })).toBeVisible();
  const base = 'london-platform-';
  for (const [stage, text] of [
    ['guided', 'Platform 3.'],
    ['confirm', 'Platform 5.'],
  ]) {
    await field(page, base + stage).fill(text);
    await click(page, 'Comprobar respuesta');
    await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
    if (stage === 'guided') {
      expect(await mastery()).toMatchObject(pending);
      await click(page, 'Probar otra escena');
    }
  }
  expect(await mastery()).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
  expect(await grammar()).toMatchObject(unaffected);
  const events = (await state(page)).unifiedLearning.evidence.filter(
    (e) => e.exerciseId.startsWith(base) && e.activity === 'answer',
  );
  expect(events).toHaveLength(2);
  for (const [i, event] of events.entries())
    expect(event).toMatchObject({
      source: 'remediation',
      outcome: 'target',
      independent: i === 1,
      targets: [{ targetId: target, dimension: 'writing' }],
    });
});

async function answer(
  page: Page,
  step: Exercise,
  source: 'story' | 'study',
  voices?: VoicePackManifest,
  text?: string,
  more = false,
  retry = false,
) {
  const checkpoint = async () => {
    const chapter = await progress(page);
    return (source === 'story' ? chapter?.travel : chapter?.study)?.active;
  };
  const item = page.getByTestId('exercise-' + step.id);
  await expect(item).toBeVisible();
  if (step.journeyTurn === 'ask') {
    await expect(page.getByTestId('answer-feedback')).toBeHidden();
    await expect(field(page, step.id)).toBeEditable();
  }
  const token = (await checkpoint())?.token;
  if (step.audio) {
    await expect(page.getByText(step.audio, { exact: true })).toHaveCount(0);
    await click(page, step.listeningButton!);
    await expect
      .poll(async () => (await checkpoint())?.listening?.activityId, { timeout: 55_000 })
      .toBe(step.id);
    if (voices) {
      const audio = travelListeningItem(id, step.id, step.audio);
      const asset = findVoiceAsset(voices, id, {
        phrase: audio.phrase,
        assessment: true,
        context: audio.context,
      })!;
      expect((await checkpoint())?.listening).toMatchObject({
        assetId: asset.assetId,
        digest: asset.asset.sha256,
        mode: 'independent',
        revision: 4,
      });
    }
  }
  if (step.exercise.options) {
    const option = step.exercise.options.find((o) => o.id === step.exercise.correctOptionId)!;
    await item.getByRole('radio', exact(option.text)).click();
    await click(page, 'Comprobar respuesta');
  } else {
    await field(page, step.id).fill(text ?? step.exercise.acceptedAnswers[0]);
    await click(page, step.exercise.ungradable ? 'Revisar mi respuesta' : 'Comprobar respuesta');
  }
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const evidence = (await state(page)).unifiedLearning.evidence.find((e) => e.id === token);
  expect(evidence, step.id).toMatchObject({
    source,
    outcome: step.exercise.ungradable ? 'ungradable' : 'target',
    ...(retry && { retry: true }),
  });
  if (!step.exercise.ungradable)
    expect(evidence?.independent, step.id).toBe(!step.exercise.learning?.guided && !retry);
  if (voices && (step.storyReplies || step.storyReply)) {
    const reply = travelStoryReply(step, (await checkpoint())!)!;
    const view = page.getByTestId('travel-story-reply');
    await expect(view).toContainText(reply.line.en);
    const found = findVoiceAsset(voices, id, {
      phrase: reply.line.en,
      characterId: getVoiceCharacterId(id, reply.speaker),
      purpose: 'npc-reply',
      context: step.id,
    })!;
    await view.getByRole('button', exact('Escuchar frase')).click();
    await expect
      .poll(() => page.evaluate(() => window.completedVoiceDigests), {
        timeout: 25000,
        message: reply.line.en,
      })
      .toContain(found.asset.sha256);
    expect(await page.evaluate(() => window.systemVoiceCalls)).toBe(0);
  }
  await click(page, more ? 'Hacer otra pregunta' : 'Seguir la historia');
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

for (const branch of [0, 1])
  test(
    'London offline Story at 390 × 844 saves ' +
      (branch ? 'a walk with a bus backup' : 'a bus with a walking backup') +
      ' through Paris',
    async ({ page, context, request }) => {
      test.setTimeout(480_000);
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const plan = pack.story!.chapter.transport!.plans[branch];
      const heard = await traceVoiceMedia(page);
      const system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '11. París', 'paris');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'london-walk-in');
      await choice(page, 'close');
      const notes = page.getByTestId('journey-notes');
      const journey = async () => (await progress(page))!.travel.journey;
      const finalText = branch
        ? 'The subway is suspended. We cannot take the train at quarter past nine. We’ll walk and expect to arrive at nine forty. If the path is closed, we’ll take the bus. The train time is not confirmed. We’ll call you when we arrive.'
        : 'The Underground is suspended. We cannot take the train at 9:15 a.m. We will take the bus and expect to arrive at 09:35. We will walk if the bus is full. The train may run at nine forty. When we arrive, we will call the office.';
      const inputs: Record<string, string> = {
        'london-timetable': branch
          ? 'The replacement bus leaves at nine twenty.'
          : 'The next replacement bus departs at 9:20 a.m.',
        'london-choose': branch
          ? 'We’ll go on foot at quarter past nine and arrive at nine forty.'
          : 'We’ll take the bus at nine twenty and arrive at nine thirty-five.',
        'london-revise': branch
          ? 'We’ll walk and arrive at nine forty. If the path is closed, we’ll take the bus and arrive at nine thirty-five. We’ll call the office when we arrive.'
          : 'We will take the bus and arrive at nine thirty-five. We will walk and arrive at nine forty if the bus is full. When we arrive, we will call the office.',
        'london-check':
          'So, if I understand correctly, we need to use Exit Four and the elevator is working.',
        'london-send': finalText,
        'london-study-group':
          'Hi, I may miss our study group because the station is closed. I expect to arrive by 14:45. If I miss the bus, I will join online. Do you know which room we are in? I will text when I arrive.',
      };
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        for (const step of mission.steps) {
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          if (step.journeyTurn === 'ask') {
            await expect(notes).toContainText('Salida al bus · Por confirmar');
            await expect(notes).toContainText('Ascensor · Por confirmar');
            for (const r of step.storyReplies!.slice(0, 2))
              await expect(page.getByText(r.line.en, { exact: true })).toHaveCount(0);
            const box = field(page, step.id);
            await box.fill('Could you tell me when');
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe('Could you tell me when');
            expect((await heard()).length).toBeGreaterThan(0);
            expect(await system()).toBe(0);
            await close(page);
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(box).toHaveValue('Could you tell me when');
            if (branch) {
              const token = (await progress(page))!.travel.active!.token;
              await box.fill('When does the next bus leave?');
              await click(page, 'Comprobar respuesta');
              await expect(page.getByTestId('answer-feedback')).toBeVisible();
              const receipt = (await state(page)).unifiedLearning.evidence.find(
                (e) => e.id === token,
              );
              expect(receipt?.outcome).toBe('communication_only');
              expect(receipt?.targets.map((t) => t.dimension)).toEqual(['writing']);
              expect((await journey())?.departure).toBeUndefined();
              await click(page, 'Intentar otra vez');
            }
            await answer(
              page,
              step,
              'story',
              voices,
              branch
                ? 'Could you tell me when the next bus leaves?'
                : 'Could you tell me what time the replacement bus leaves?',
              true,
              !!branch,
            );
            expect((await journey())?.departure).toBe('09:20');
            expect((await journey())?.lift).toBeUndefined();
            expect((await journey())?.exit).toBeUndefined();
            const questions = [
              branch
                ? 'Do you know which exit leads to the bus stop?'
                : 'Could you tell me which exit the replacement bus leaves from?',
              'Could you confirm whether the elevator is working?',
            ];
            await answer(page, step, 'story', voices, questions[branch], true);
            expect((await journey())?.lift).toBe(branch ? 'working' : undefined);
            expect((await journey())?.exit).toBe(branch ? undefined : 4);
            await answer(page, step, 'story', voices, questions[1 - branch]);
            continue;
          }
          if (step.journeyTurn === 'send') {
            expect(await journey()).toMatchObject({
              original: plan.primary,
              revised: plan,
              checked: true,
              lift: 'working',
              exit: 4,
            });
            await expect(notes).toContainText(plan.primary.arrival);
            await expect(notes).toContainText(plan.backup.arrival);
          }
          await answer(page, step, 'story', voices, inputs[step.id]);
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-choice-' + mission.id + '-continue');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        await next.click();
      }
      await choice(page, 'london-paris-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + paris)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.story?.events[paris + '-read']).toBe(true);
      expect(saved.story?.inventory['toronto-london-invitation']).toBeUndefined();
      expect(saved.travel.stamps.london).toBeTruthy();
      expect(saved.bandExit).toBeUndefined();
      expect(saved.study?.active).toBeUndefined();
      expect(saved.travel.journey).toEqual({
        original: plan.primary,
        revised: plan,
        departure: '09:20',
        exit: 4,
        lift: 'working',
        checked: true,
        estimate: '09:40',
        sent: finalText,
      });
      expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
      const records = (await state(page)).unifiedLearning.evidence.filter(
        (e) => e.materialVersion === 'london:8' && e.activity === 'answer',
      );
      expect(records.filter((e) => e.listening && e.independent)).toHaveLength(3);
      expect(
        records.some((e) => e.independent && e.targets.some((t) => t.dimension === 'speaking')),
      ).toBe(false);
      expect(
        records.filter((e) => e.exerciseId === 'london-send' && e.outcome === 'target'),
      ).toHaveLength(1);
      const xp = (await state(page)).xp;
      await hotspot(page, 'london-paris-open');
      await expect(page.getByTestId('story-choice-london-paris-save')).toHaveCount(0);
      await choice(page, 'close');
      expect((await state(page)).xp).toBe(xp);
      await page.getByTestId('story-handoff-paris').click();
      await expect(page.getByTestId('chapter-lesson-paris')).toBeVisible();
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      await click(page, adventure);
      await hotspot(page, 'paris-incoming');
      await choice(page, 'close');
      const arrival = (await state(page)).chapterProgress!.paris.story!;
      expect(arrival.inventory[paris]).toEqual({ used: false });
      expect(arrival.events[paris + '-read']).toBe(true);
      await close(page);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.london.travel.journey).toEqual(saved.travel.journey);
      expect((await progress(page))!.story?.inventory).toEqual(saved.story?.inventory);
      expect((await progress(page))!.travel.stamps).toEqual(saved.travel.stamps);
      expect((await state(page)).xp).toBe(xp);
      expect(await system()).toBe(0);
    },
  );
