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

const id = 'kenya';
const adventure = 'Explorar aventura de este capítulo';
const open = (p: Page) => openFromMap(p, '18. Nairobi', id);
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
const mediationWriting = async (p: Page) =>
  getUnifiedMastery((await state(p)).unifiedLearning, 'lq-nairobi-agreements.mediate', 'writing');
type Exercise = Extract<TravelStep, { type: 'exercise' }>;
test.use({ viewport: { width: 390, height: 844 }, actionTimeout: 25000 });
test.describe.configure({ mode: 'parallel', timeout: 600000 });

async function fromWellington(page: Page) {
  const wellington = () => openFromMap(page, '17. Wellington', 'new-zealand');
  await wellington();
  await click(page, adventure);
  await expect(page.getByTestId('story-hotspot-wellington-walk-in')).toBeVisible();
  // Resume from the saved invitation, leaving Nairobi uninstalled.
  // Retoma desde la invitación guardada, con Nairobi aún sin instalar.
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const data = JSON.parse(localStorage.getItem(key)!) as OfflineState;
    const { story, travel } = data.chapterProgress!['new-zealand'];
    travel.stamps['new-zealand'] = new Date().toISOString();
    story!.events['wellington-nairobi-invitation-read'] = true;
    story!.inventory['wellington-nairobi-invitation'] = { used: false };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await wellington();
  await click(page, adventure);
  expect(await installedChapter(page, id)).toBeUndefined();
  await page.getByTestId('story-handoff-kenya').click();
  await expect(page.getByTestId('chapter-lesson-' + id)).toBeVisible({
    timeout: initialChapterTimeout,
  });
}

async function listen(page: Page, step: Exercise, voices: VoicePackManifest, assisted = false) {
  const source = assisted ? 'study' : 'travel';
  if (assisted) await startSlowListening(page);
  await click(page, 'Escuchar el mensaje');
  if (step.id === 'nairobi-david-listen') {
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
      revision: 3,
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
  test('Nairobi · Story ' + plan + ' offline', async ({ page, context, request }) => {
    const second = plan === 'B';
    if (second) await page.setViewportSize({ width: 360, height: 740 });
    const { pack, voices, entry } = await chapterRelease(id, request);
    const missions = pack.story!.chapter.missions as unknown as TravelMission[];
    const heard = await traceVoiceMedia(page);
    const system = await traceUnexpectedSystemVoice(page);
    if (second) {
      const old = await chapterRelease(id, request, '/chapter-packs/catalog-v53.json');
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
      const history = await receipt(page, 'published.kenya.card-1.question');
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
      expect(await installedChapter(page, id)).toEqual({ core: 6, voice: 2 });
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
      await context.unroute('**' + manifest);
      await context.setOffline(false);
      await page.reload();
      await expect
        .poll(() => installedChapter(page, id), { timeout: initialChapterTimeout })
        .toEqual({ core: 7, voice: 3 });
      await page.reload();
      await open(page);
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(history);
    } else {
      await explore(page);
      await fromWellington(page);
    }
    expect(await installedChapter(page, id)).toEqual({ core: 7, voice: 3 });
    await readyOfflineShell(page, context);
    await page.reload();
    await open(page);
    await click(page, adventure);
    await hotspot(page, second ? 'nairobi-walk-in' : 'nairobi-incoming');
    await choice(page, 'close');
    for (const m of missions) {
      await hotspot(page, m.id + '-open');
      await choice(page, m.id + '-start');
      for (const step of m.steps) {
        if (step.id === 'nairobi-agreement-speak' && step.type === 'speak') {
          const phrase = step.acceptedPhrases![Number(second)];
          const panel = page.getByTestId('speaking-studio');
          await expect(panel).toContainText(
            second ? 'Sam will cover the desk' : 'Amina will cover the desk until ten thirty',
          );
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
        if (second && step.id === 'nairobi-handover') {
          await respond(
            page,
            step,
            'Amina will cover the desk until ten. David will take over at ten thirty. If David is late, call Wanjiku.',
          );
          expect((await receipt(page, step.id))?.outcome).toBe('context_mismatch');
          await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
          await page.reload();
          await open(page);
          await click(page, adventure);
          expect((await progress(page))?.travel.agreements?.[m.id]).toEqual({
            kind: 'coverage',
            update: 'June 11',
            status: 'confirmed',
            plan,
          });
          await click(page, 'Intentar otra vez');
          await expect(page.getByTestId('answer-feedback')).toBeHidden();
        }
        const alternate =
          second &&
          ['nairobi-choose', 'nairobi-offer', 'nairobi-confirm', 'nairobi-handover'].includes(
            step.id,
          );
        let text = step.exercise.acceptedAnswers[Number(alternate)];
        if (step.id === 'nairobi-agreement-journal-free') {
          text =
            'Amina will open by eight thirty. ' +
            (second
              ? 'Sam will relieve her at ten and David will take over at ten thirty. I will take the photos.'
              : 'David will relieve her at ten thirty. I will take the notes.') +
            '\n\nDavid will email the sign-in sheet to Amina by Friday afternoon.';
          const input = field(page, step.id);
          await input.fill(text);
          await expect
            .poll(async () => (await progress(page))?.travel.active?.answer.text)
            .toBe(text);
          if (!second) {
            await page.reload();
            await open(page);
            await click(page, adventure);
            await expect(input).toHaveValue(text);
          }
          text += ' If the sheet is missing or David is late, call Wanjiku.';
        }
        const beforeProposal =
          step.id === 'nairobi-choose' ? await mediationWriting(page) : undefined;
        if (beforeProposal) await expect(item).toContainText(text.replace(/\.$/, ''));
        await respond(page, step, text);
        const answer = await receipt(page, step.id);
        expect(answer, step.id).toMatchObject({
          source: 'story',
          outcome: step.exercise.ungradable ? 'ungradable' : 'target',
        });
        if (beforeProposal) {
          expect(answer).toMatchObject({
            independent: false,
            aids: expect.arrayContaining(['answer_shown']),
          });
          expect(await mediationWriting(page)).toMatchObject({
            assistedSuccesses: beforeProposal.assistedSuccesses + 1,
            independentSuccesses: beforeProposal.independentSuccesses,
          });
          expect((await progress(page))?.travel.agreements?.[m.id]).toMatchObject({
            kind: 'coverage',
            status: 'proposed',
            plan,
          });
        }
        if (step.audio && second)
          expect(answer).toMatchObject({
            independent: false,
            aids: expect.arrayContaining(['transcript']),
          });
        if (step.id === 'nairobi-agreement-journal-free') {
          await expect(page.getByTestId('answer-feedback')).toContainText(
            second ? 'Sam will cover the desk' : 'Amina will cover the desk until ten thirty',
          );
        }
        if (step.storyReplies) {
          const reply = step.storyReplies[Number(second)];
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
    await choice(page, 'nairobi-cape-town-save');
    await expect(page.getByTestId('story-handoff-south-africa')).toBeVisible();
    const saved = (await progress(page))!;
    expect(saved.travel.stamps[id]).toBeTruthy();
    expect(saved.travel.agreements?.['nairobi-discussion']).toEqual({
      kind: 'consultation',
      update: 'June 11',
      asked: 'both',
    });
    expect(await installedChapter(page, 'south-africa')).toBeUndefined();
    expect(saved.travel.agreements?.['nairobi-agreement']).toEqual({
      kind: 'coverage',
      update: 'June 11',
      status: 'final',
      plan,
    });
    expect(saved.travel.fieldNotes?.['nairobi-agreement-journal-free']).toContain('call Wanjiku');
    expect(saved.story?.events['nairobi-cape-town-invitation-read']).toBe(true);
    expect(saved.story?.inventory['nairobi-cape-town-invitation']).toBeDefined();
    expect(await system()).toBe(0);
  });

test('Nairobi · Direct Study, assisted listening and delayed confirmation offline', async ({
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
  await click(page, 'Practicar las misiones de Nairobi');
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
    data.chapterProgress.kenya ??= { travel: { completed: {}, stamps: {} } };
    data.chapterProgress.kenya.travel.agreements = {
      'nairobi-agreement': { kind: 'coverage', plan: 'B', status: 'final', update: 'June 11' },
    };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Nairobi');
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  const before = await progress(page);
  expect(before?.travel.agreements?.['nairobi-agreement']).toMatchObject({ plan: 'B' });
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
  const target = 'lq-nairobi-agreements.deadline';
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
    const key = 'nairobi-meeting-listen-' + suffix;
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
