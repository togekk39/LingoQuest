import { readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
  sha256Hex,
  voiceManifestPath,
  voiceChunkPath,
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
import type { BrowserContext, Page } from '@playwright/test';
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

const id = 'australia';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '16. Sídney', id);
const progress = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.australia;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'sydney-wellington-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [19, 2, 40],
  [20, 3, 41],
  [21, 4, 42],
  [22, 5, 43],
  [23, 6, 44],
  [24, 7, 45],
  [25, 8, 46],
  [26, 9, 47],
  [27, 10, 48],
  [28, 11, 49],
  [29, 12, 50],
])
  test(
    'Sydney retains ' + core + '/' + voice + ' on interruption, then verifies 30/13 offline',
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
      const card = page.getByTestId('chapter-lesson-australia');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.australia.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'australia:19',
        contextId: 'published.australia.card-1.route-19',
        independent: false,
        outcome: 'target',
      });
      const fetchedChunks: string[] = [];
      const paths = current.voices.chunks!.map((c) => '/chapter-packs/' + voiceChunkPath(c));
      page.on('request', (r) => {
        const path = new URL(r.url()).pathname;
        if (paths.includes(path)) fetchedChunks.push(path);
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
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core >= 20 ? 1 : 0);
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
      const corePath = '**/chapter-packs/30/australia.json';
      await context.route(corePath, (r) =>
        r.fulfill({
          body: JSON.stringify({ ...current.pack, revision: 17 }),
          contentType: 'application/json',
        }),
      );
      const corrupt = page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/chapter-packs/30/australia.json',
      );
      await page.reload();
      await corrupt;
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core >= 20 ? 1 : 0);
      expect(await installation()).toEqual({ core, voice });
      await play();
      await context.unroute(corePath);
      if (core === 19) {
        const last = '/chapter-packs/' + voiceChunkPath(current.voices.chunks!.at(-1)!);
        const damaged = await (await request.get(last)).body();
        damaged[damaged.length - 1] ^= 1;
        await context.route('**' + last, (r) =>
          r.fulfill({ body: damaged, contentType: 'application/octet-stream' }),
        );
        const badChunk = page.waitForResponse((r) => new URL(r.url()).pathname === last, {
          timeout: initialChapterTimeout,
        });
        await page.reload();
        await badChunk;
        await readyOfflineShell(page, context);
        await page.reload();
        await chapter(page);
        expect(await installation()).toEqual({ core, voice });
        await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
        await play();
        await context.unroute('**' + last);
        await context.setOffline(false);
      }
      await page.reload();
      await expect
        .poll(installation, { timeout: initialChapterTimeout })
        .toEqual({ core: 30, voice: 13 });
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      if (core >= 20) {
        expect(current.voices.chunks!.slice(0, -1)).toEqual(old.voices.chunks);
        expect(fetchedChunks).toEqual([paths.at(-1)]);
      } else expect(fetchedChunks.length).toBeGreaterThan(0);
      await play();
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
      expect((await progress(page))?.travel.stamps.australia).toBeUndefined();
    },
  );

// Closing Quick Review persists the dismissal before the feedback screen exits.
// Al cerrar Repaso rápido se guarda el cierre antes de salir de la pantalla de comentarios.
async function dismissReview(page: Page) {
  const feedback = page.getByTestId('answer-feedback');
  await expect(feedback).toBeVisible();
  await click(page, 'Volver al viaje');
  await expect(feedback).toBeHidden();
}

async function openStudyTask(
  page: Page,
  context: BrowserContext,
  mission: TravelMission,
  name: string,
) {
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Sídney');
  await expect(page.getByTestId('chapter-lesson-australia')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'sydney-' + name) break;
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  const target = 'sydney-' + name;
  await expect(page.getByTestId('exercise-' + target)).toBeVisible();
  await expect.poll(async () => (await progress(page))?.study?.active?.stepId).toBe(target);
}

test('Sydney retains an unfinished writing response across grammar practice and an offline upgrade', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240000);
  const old = await chapterRelease(id, request, '/chapter-packs/catalog-v43.json');
  const catalog = '**/chapter-packs/' + CHAPTER_CATALOG_FILE;
  const install = () => installedChapter(page, id);
  await context.route(catalog, (r) => r.fulfill({ json: old.catalog }));
  await openStudyTask(
    page,
    context,
    old.pack.story!.chapter.missions[4] as unknown as TravelMission,
    'first',
  );
  await field(page, 'sydney-first').fill('If the ferry is suspended, we will postpone the outing.');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await close(page);
  await page.reload();
  expect(await install()).toEqual({ core: 22, voice: 5 });
  const review = async (dimension: 'writing' | 'grammar_production') => {
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Mis habilidades');
    await page.getByRole('tab', exact('Todas mis habilidades')).click();
    const row = page.getByTestId('learning-review-' + dimension + ':pattern.sydney.first');
    await row.getByRole('button', { name: /^Abrir repaso rápido:/ }).click();
    const box = field(page, 'sydney-first-confirm');
    await expect(box).toBeEditable();
    return box;
  };
  const draft = "We'll put off the walk if the train isn't ";
  await (await review('writing')).fill(draft);
  await expect.poll(async () => JSON.stringify(await state(page)).includes(draft)).toBe(true);
  await page.reload();
  const grammar = await review('grammar_production');
  await expect(grammar).toHaveValue('');
  await grammar.fill('If the train is suspended, we will postpone the walk.');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  await dismissReview(page);
  await page.reload();
  await expect(await review('writing')).toHaveValue(draft);
  await context.unroute(catalog);
  await context.setOffline(false);
  await page.reload();
  await expect.poll(install, { timeout: initialChapterTimeout }).toEqual({ core: 30, voice: 13 });
  await readyOfflineShell(page, context);
  for (let restart = 0; restart < 2; restart++) {
    await page.reload();
    await expect(await review('writing')).toHaveValue(draft);
  }
});

for (const [task, missionIndex, error, bad, support, one, two, confirmation] of [
  [
    'askRoom',
    6,
    'question_order',
    'Does the hall has a ramp?',
    'Does the studio have a lift?',
    'Are there seats in the library?',
    'Is there a ground floor entrance in the school?',
    'Does the library have seats?',
  ],
  [
    'first',
    4,
    'risk_first',
    'If the ferry will be suspended, we will postpone the outing.',
    "We'll put off the trip if the bus service isn't operating.",
    'Unless the train is running, we will postpone the walk.',
    "Unless the lift is running, we'll put off the workshop.",
    "If the train service isn't operating, we'll postpone the walk.",
  ],
  [
    'follow',
    2,
    'question_order',
    'Could you tell me whether is the exposed section still closed?',
    'Could you tell me whether the bridge is still closed?',
    'Is the beach still closed?',
    'Is the park still closed?',
    'Could you confirm if the beach is still closed?',
  ],
] as const)
  test(
    'Sydney keeps a fresh grammar check pending offline when both messages earn only writing credit · ' +
      task,
    async ({ page, context, request }) => {
      test.setTimeout(240000);
      const { pack } = await chapterRelease(id, request);
      const target = 'pattern.sydney.' + task;
      await openStudyTask(
        page,
        context,
        pack.story!.chapter.missions[missionIndex] as unknown as TravelMission,
        task,
      );
      const submit = async (suffix: string, text: string) => {
        await field(page, 'sydney-' + task + suffix).fill(text);
        await click(page, 'Comprobar respuesta');
        await expect(page.getByTestId('answer-feedback')).toBeVisible();
      };
      const row = page.getByTestId('learning-review-grammar_production:' + target);
      const open = async (waiting = false) => {
        await page.reload();
        await page.getByRole('tab', exact('Aprender')).click();
        await click(page, 'Mis habilidades');
        await row
          .getByRole('button', {
            name: waiting ? /^Ver comprobación pendiente/ : /^Abrir repaso rápido:/,
          })
          .click();
      };
      const grammar = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      await submit('', bad);
      await close(page);
      await open();
      await submit('-guided', support);
      await click(page, 'Probar otra escena');
      for (const [suffix, text] of [
        ['-confirm', one],
        ['-later', two],
      ]) {
        if (suffix === '-later') await open();
        if (task === 'follow') {
          const item = page.getByTestId('exercise-sydney-follow' + suffix);
          await expect(item).toContainText('Usa una pregunta indirecta con if o whether.');
          await expect(item).not.toContainText('Puedes hacer una pregunta directa');
        }
        await submit(suffix, text);
        const feedback = page.getByTestId('answer-feedback');
        await expect(feedback).toContainText('Lograste comunicarte');
        await expect(feedback).toContainText(
          task === 'first' ? 'Usa if con presente' : 'Aún falta comprobar',
        );
        await expect(feedback).not.toContainText('¡Muy bien!');
        expect(await grammar()).toMatchObject({
          pendingErrors: [error],
          independentSuccesses: 0,
        });
        await dismissReview(page);
        const saved = ((await state(page)) as OfflineState).travelReviewCheckpoints;
        expect(saved?.['remediation:grammar_production:' + target]).toBeUndefined();
      }
      await open(true);
      await expect(page.getByText('Comprobación pendiente', { exact: true })).toBeVisible();
      await expect(page.getByText(/No pudimos conectar/)).toHaveCount(0);
      const last = (await state(page)).unifiedLearning.evidence.at(-1)!;
      await page.clock.setFixedTime(last.timestamp + 2 * 86400000);
      await open();
      await submit('-confirm', confirmation);
      expect(await grammar()).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
    },
  );

for (const [name, target, error, response, explanation, guided, confirm, later, writingOnly] of [
  [
    'first',
    'pattern.sydney.first',
    'risk_first',
    "If the ferry will be suspended, we'll postpone the outing.",
    'Para esta condición futura',
    "We'll put off the trip if the bus is not running.",
    "If the train isn't running, we will postpone the walk.",
    "We'll put off the workshop if the lift is suspended.",
    undefined,
  ],
  [
    'request',
    'pattern.sydney.request',
    'question_order',
    'Could you check whether is the ferry running?',
    'Después de check if',
    'Could you check whether the bus is running?',
    'Could you check whether the train is running?',
    'Can you check if the lift is running?',
    'Could you check whether the bus is operating?',
  ],
  [
    'askRoom',
    'pattern.sydney.askRoom',
    'question_order',
    'Does the hall has a ramp?',
    'Usa Does',
    'Does the studio have a lift?',
    'Does the library have seats?',
    'Does the school have a ground floor entrance?',
    'Is there a lift in the studio?',
  ],
] as const)
  test(
    'Sydney direct Study repairs the message and confirms independently offline · ' + name,
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const { pack } = await chapterRelease(id, request);
      const mission = pack.story!.chapter.missions[
        name === 'askRoom' ? 6 : 4
      ] as unknown as TravelMission;
      await openStudyTask(page, context, mission, name);
      const mastery = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      const stepId = 'sydney-' + name;
      const input = field(page, stepId);
      await expect(input).toBeEditable();
      const active = (await progress(page))!.study!.active!;
      expect(active.stepId).toBe(stepId);
      const token = active.token;
      await input.fill(response);
      await click(page, 'Comprobar respuesta');
      await expect
        .poll(
          async () =>
            (await state(page)).unifiedLearning.evidence.find((e) => e.id === token)?.error,
        )
        .toBe(error);
      await expect(page.getByTestId('answer-feedback')).toContainText(explanation);
      const saved = await progress(page);
      expect(saved?.study?.active?.result).toMatchObject({
        correct: false,
        errorType: error,
      });
      expect(saved?.study?.risk).toMatchObject({
        snapshot: true,
      });
      expect(saved?.travel.active).toBeUndefined();
      expect(saved?.story).toBeUndefined();
      const pending = { pendingErrors: [error], independentSuccesses: 0 };
      expect(await mastery()).toMatchObject(pending);
      await close(page);
      await page.reload();
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Mis habilidades');
      await page
        .getByTestId('learning-review-grammar_production:' + target)
        .getByRole('button', { name: /^Abrir repaso rápido:/ })
        .click();
      await expect(page.getByText('Revisa esta idea', { exact: true })).toBeVisible();
      const base = 'sydney-' + name + '-';
      if (writingOnly) {
        await field(page, base + 'guided').fill(writingOnly);
        await click(page, 'Comprobar respuesta');
        await expect(page.getByTestId('answer-feedback')).toContainText('Lograste comunicarte');
        const receipt = (await state(page)).unifiedLearning.evidence.find(
          (e) => e.exerciseId === base + 'guided' && e.activity === 'answer',
        );
        expect(receipt).toMatchObject({
          independent: false,
          targets: [{ targetId: target, dimension: 'writing' }],
        });
        expect(await mastery()).toMatchObject(pending);
        await page.reload();
        await page.getByRole('tab', exact('Aprender')).click();
        await click(page, 'Mis habilidades');
        await page
          .getByTestId('learning-review-grammar_production:' + target)
          .getByRole('button', { name: /^Abrir repaso rápido:/ })
          .click();
        await click(page, 'Intentar otra vez');
        await expect(field(page, base + 'guided')).toBeEditable();
      }
      for (const [stage, text] of [
        ['guided', guided],
        ['confirm', confirm],
      ]) {
        await field(page, base + stage).fill(text);
        await click(page, 'Comprobar respuesta');
        await expect
          .poll(async () =>
            (await state(page)).unifiedLearning.evidence
              .filter((e) => e.exerciseId === base + stage && e.activity === 'answer')
              .map((e) => e.outcome),
          )
          .toEqual(writingOnly && stage === 'guided' ? ['target', 'target'] : ['target']);
        await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
        if (stage === 'guided') {
          expect(await mastery()).toMatchObject(pending);
          await click(page, 'Probar otra escena');
        }
      }
      expect(await mastery()).toMatchObject({ pendingErrors: [], independentSuccesses: 1 });
      const events = (await state(page)).unifiedLearning.evidence.filter(
        (e) =>
          [base + 'guided', base + 'confirm'].includes(e.exerciseId) && e.activity === 'answer',
      );
      expect(events).toHaveLength(writingOnly ? 3 : 2);
      for (const [i, event] of events.slice(-2).entries())
        expect(event).toMatchObject({
          source: 'remediation',
          outcome: 'target',
          independent: i === 1,
          targets: [
            { targetId: target, dimension: 'writing' },
            { targetId: target, dimension: 'grammar_production' },
          ],
        });
      await dismissReview(page);
      await page.clock.setFixedTime(events[1].timestamp + 8 * 86400000);
      await page.reload();
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Mis habilidades');
      await page
        .getByTestId('learning-review-grammar_production:' + target)
        .getByRole('button', { name: /^Abrir repaso rápido:/ })
        .click();
      await field(page, base + 'later').fill(later);
      await click(page, 'Comprobar respuesta');
      await expect(page.getByTestId('answer-feedback')).toBeVisible();
      const transfer = (await state(page)).unifiedLearning.evidence.filter(
        (e) => e.exerciseId === base + 'later' && e.activity === 'answer',
      );
      expect(transfer).toHaveLength(1);
      expect(transfer[0]).toMatchObject({ independent: true, outcome: 'target', transfer: true });
      expect(await mastery()).toMatchObject({
        pendingErrors: [],
        independentSuccesses: 2,
      });
    },
  );

async function answer(
  page: Page,
  step: Exercise,
  source: 'story' | 'study',
  voices?: VoicePackManifest,
  text?: string,
  retry = false,
  assisted = false,
  copied = false,
) {
  const checkpoint = async () => {
    const chapter = await progress(page);
    return (source === 'story' ? chapter?.travel : chapter?.study)?.active;
  };
  const item = page.getByTestId('exercise-' + step.id);
  await expect(item).toBeVisible();
  const token = (await checkpoint())?.token;
  if (step.audio) {
    await expect(page.getByText(step.audio, { exact: true })).toHaveCount(0);
    if (assisted) {
      await click(page, 'Practicar con ayuda');
      await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
    }
    await click(page, step.listeningButton!);
    await expect
      .poll(async () => (await checkpoint())?.listening?.activityId, { timeout: 70_000 })
      .toBe(step.id);
    if (assisted) {
      await click(page, 'Leer la transcripción');
      await expect(page.getByText(step.audio, { exact: true })).toBeVisible();
    }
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
        mode: assisted ? 'supported' : 'independent',
        revision: 13,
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
  });
  if (!step.exercise.ungradable)
    expect(evidence?.independent, step.id).toBe(
      !step.exercise.learning?.guided && !retry && !assisted && !copied,
    );
  if (copied) expect(evidence?.aids).toContain('answer_shown');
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
  await click(page, 'Seguir la historia');
}

async function retryStory(page: Page, stepId: string, previousToken: string) {
  await click(page, 'Intentar otra vez');
  await expect
    .poll(
      async () => {
        const active = (await progress(page))?.travel.active;
        return (
          active?.stepId === stepId &&
          active.token !== previousToken &&
          active.retry === true &&
          !active.result
        );
      },
      { message: 'Wait for the next stored attempt on ' + stepId },
    )
    .toBe(true);
  await expect(page.getByTestId('answer-feedback')).toBeHidden();
  await expect(field(page, stepId)).toBeEditable();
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

for (const reverse of [false, true]) {
  test(
    'Sydney offline Story · ' +
      (reverse
        ? '360 × 740 · postponement and assisted listening'
        : '390 × 844 · confirmed ferry and library'),
    async ({ page, request, context }) => {
      test.setTimeout(840000);
      if (reverse) await page.setViewportSize({ width: 360, height: 740 });
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const heard = await traceVoiceMedia(page),
        system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '17. Wellington', 'new-zealand');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'sydney-walk-in');
      await choice(page, 'close');
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        const steps = mission.steps.slice();
        const index = steps.findIndex((s) => s.type === 'exercise' && s.riskTurn === 'map');
        if (reverse && index >= 0)
          steps.splice(index, 2, ...steps.slice(index, index + 2).reverse());
        for (const step of steps) {
          const turn = step.type === 'exercise' ? step.riskTurn : undefined;

          if (reverse && turn === 'needs') await click(page, 'Escuchar al equipo');
          if (step.id === 'sydney-absent-speak' || step.id === 'sydney-event-speak') {
            const report = (await progress(page))!.travel.risk!;
            const event = step.id === 'sydney-event-speak';
            const decision = event
              ? reverse
                ? 'postponing the event'
                : 'in the library'
              : reverse
                ? 'We agreed to postpone the outing.'
                : 'We agreed to take the ferry.';
            if (event) expect(report.eventFinal).toBe(reverse ? 'postpone' : 'library');
            else {
              expect(report.agreed).toBe(reverse ? 'postpone' : 'ferry');
              expect(report.handover).toContain(decision);
            }
            const panel = page.getByTestId('speaking-studio');
            await expect(panel).toContainText(decision);
            const before = (await heard()).length;
            await click(page, 'Escuchar ejemplo');
            await expect
              .poll(async () => (await heard()).length, { timeout: 30000 })
              .toBeGreaterThan(before);
            const digest = (await heard()).at(-1);
            const played = Object.values(voices.assets).find((a) => a.sha256 === digest)!;
            expect(played.text).toContain(decision);
            await expect(panel).toContainText(played.text.replace(/\s+/g, ' '));
            expect(await system()).toBe(0);
          }
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          const board = page.getByTestId('risk-board');
          if (turn) await expect(board).toBeVisible();
          const model =
            reverse && turn
              ? (
                  {
                    propose: 1,
                    dispatch: 2,
                    revise: 1,
                    defend: 2,
                    notify: 2,
                    move: 1,
                    objection: 1,
                    amend: 1,
                    announce: 1,
                  } as Record<string, number>
                )[turn]
              : undefined;
          let text = model === undefined ? undefined : step.exercise.acceptedAnswers[model];
          let retry = false;
          if (
            reverse &&
            turn &&
            ['revise', 'defend', 'notify', 'objection', 'announce'].includes(turn)
          ) {
            const previous = (await progress(page))!.travel;
            await field(page, step.id).fill('I am not sure.');
            await click(page, 'Comprobar respuesta');
            const feedback = page.getByTestId('answer-feedback');
            await expect(feedback).toBeVisible();
            expect((await progress(page))!.travel.active?.result?.outcome).toBe('ungradable');
            await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
            const before = (await heard()).length;
            const asset = findVoiceAsset(voices, id, {
              phrase: text!,
              characterId: 'narrator',
              purpose: 'grammar-example',
            })!;
            await click(page, 'Escuchar un modelo');
            await expect
              .poll(async () => (await heard()).slice(before), { timeout: 40000 })
              .toContain(asset.asset.sha256);
            await expect(feedback).toContainText(text!.replace(/\s+/g, ' '));
            expect((await progress(page))!.travel.risk).toEqual(previous.risk);
            await retryStory(page, step.id, previous.active!.token);
            retry = true;
          }
          if (turn === 'compare')
            await expect(page.getByText(/Gusts may occur at eleven\./).first()).toBeVisible();
          if (turn === 'gusts')
            text = reverse
              ? 'The latest advisory says gusts could hit the coast at eleven. The sheltered trail is still open.'
              : 'The ferry has not been confirmed.\n\nGusts may occur at eleven.';
          if (turn === 'closure') text = 'The exposed section at Bondi is closed.';
          if (turn === 'unknown') {
            await board.getByRole('button', { name: /Comparar fuentes/ }).click();
            await expect(board).toContainText('07:00 · Radio');
            await expect(board).toContainText('08:00 · Guía');
            await board.getByRole('button', { name: /Cerrar libreta/ }).click();
            const token = (await progress(page))!.travel.active!.token;
            await field(page, step.id).fill('The ferry is definitely running.');
            await click(page, 'Comprobar respuesta');
            await expect(page.getByTestId('answer-feedback')).toBeVisible();
            const failed = (await progress(page))!.travel;
            const shown = 'The ferry might still be running.';
            await expect(page.getByTestId('answer-feedback')).toContainText(
              'Una respuesta posible: ' + shown,
            );
            const receipt = (await state(page)).unifiedLearning.evidence.find(
              (e) => e.id === token,
            )!;
            expect(receipt.modelShownDigest).toBe(sha256Hex(shown));
            expect(receipt.modelShownAt).toBe(receipt.timestamp);
            expect(failed.active?.result?.errorType).toBe('risk_inference');
            expect(failed.risk?.service).toBe('unknown');
            await retryStory(page, step.id, token);
            retry = true;
            text = reverse
              ? 'We need to confirm whether the ferry is operating.'
              : 'The ferry might still be running at Circular Quay.';
          }
          if (turn === 'first')
            text = "We'll put off the outing if the harbour ferry isn’t running.";
          if (turn === 'defend')
            await expect(board).toContainText(reverse ? 'sky is clear' : 'ferry stops');
          if (step.id === 'sydney-decision-journal-free') {
            const input = field(page, step.id);
            const opening =
              'The park says the south entrance will close. The whole group needs seats and a short walk.\n\n' +
              (reverse
                ? 'Although the sky is clear, I recommend postponing our outing. The eleven o’clock ferry is suspended.'
                : 'Although we wanted to walk, I recommend taking the ferry. The operator confirmed the ten o’clock sailing.');
            const ending = 'We could meet inside if the plan changes.';
            await input.fill(opening);
            await input.press('Enter');
            await input.press('Enter');
            await input.pressSequentially(ending);
            text = await input.inputValue();
            expect(text).toBe(opening + '\n\n' + ending);
            expect(text.split('\n\n')).toHaveLength(3);
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe(text);
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(input).toHaveValue(text);
            text += ' We should reassess the plan if the service changes.';
          }
          await answer(
            page,
            step,
            'story',
            step.audio || turn === 'revise' || turn === 'move' ? voices : undefined,
            text,
            retry,
            reverse && (turn === 'forecast' || turn === 'advisory'),
            // The update repeats the displayed ferry sentence even without playing the model.
            // El informe repite el ejemplo visible del ferry incluso sin escuchar el modelo.
            turn === 'gusts' || turn === 'update',
          );
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          ).toBe(true);
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-choice-' + mission.id + '-continue');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        await next.click();
      }
      await choice(page, 'sydney-wellington-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.travel.stamps.australia).toBeTruthy();

      expect(saved.travel.risk).toMatchObject({
        agreed: reverse ? 'postpone' : 'ferry',
        eventFinal: reverse ? 'postpone' : 'library',
        invitation: true,
      });
      expect(saved.bandExit).toBeUndefined();
      expect(saved.story?.events[invitation + '-read']).toBe(true);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      await hotspot(page, 'sydney-wellington-open');
      await expect(page.getByTestId('story-choice-sydney-wellington-save')).toHaveCount(0);
      await choice(page, 'close');
      await page.getByTestId('story-handoff-new-zealand').click();
      await expect(page.getByTestId('chapter-lesson-new-zealand')).toBeVisible();
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
      await close(page);
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.australia.travel.risk).toEqual(saved.travel.risk);
      expect((await progress(page))?.story?.events[invitation + '-read']).toBe(true);
      expect(
        (await state(page)).chapterProgress?.['new-zealand']?.travel.stamps['new-zealand'],
      ).toBeUndefined();
    },
  );
}

test('Sydney model playback in Study survives an offline restart before Story', async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(300000);
  const { pack, voices } = await chapterRelease(id, request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const heard = await traceVoiceMedia(page),
    system = await traceUnexpectedSystemVoice(page);
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Sídney');
  await expect(page.getByTestId('chapter-lesson-australia')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, missions[1].title);
  const name = 'sydney-closure';
  for (const step of missions[1].steps) {
    if (step.id === name) break;
    if (await teach(page, missions[1], step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  await field(page, name).fill('I am not sure.');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const receipts = async () =>
    (await state(page)).unifiedLearning.evidence.filter(
      (e) => e.exerciseId === name && e.activity === 'answer',
    );
  expect((await receipts())[0]).toMatchObject({
    source: 'study',
    outcome: 'ungradable',
    targets: [],
  });
  expect((await receipts())[0].modelShownAt).toBeUndefined();
  const model = 'The exposed section is closed.';
  const asset = findVoiceAsset(voices, id, {
    phrase: model,
    characterId: 'narrator',
    purpose: 'grammar-example',
  })!;
  const before = (await heard()).length;
  await click(page, 'Escuchar un modelo');
  await expect
    .poll(async () => (await heard()).slice(before), { timeout: 30000 })
    .toContain(asset.asset.sha256);
  expect((await receipts())[0].modelShownAt).toBeTruthy();
  expect((await receipts())[0].modelShownDigest).toBe(sha256Hex(model));
  await close(page);
  await page.reload();
  await chapter(page);
  await click(page, adventure);
  await hotspot(page, 'sydney-walk-in');
  await choice(page, 'close');
  for (const mission of missions.slice(0, 2)) {
    await hotspot(page, mission.id + '-open');
    await choice(page, mission.id + '-start');
    for (const step of mission.steps) {
      if (step.id === name) {
        await field(page, name).fill(model);
        await click(page, 'Comprobar respuesta');
        await expect(page.getByTestId('answer-feedback')).toBeVisible();
        const log = await receipts();
        expect(log).toHaveLength(2);
        expect(log[1]).toMatchObject({
          source: 'story',
          outcome: 'target',
          independent: false,
          aids: ['answer_shown'],
        });
        expect(await system()).toBe(0);
        return;
      }
      if (await teach(page, mission, step)) continue;
      if (step.type !== 'exercise') throw Error(step.id);
      const repeated = mission === missions[1];
      await answer(page, step, 'story', undefined, undefined, repeated);
    }
    const finish = page.getByTestId('story-encounter-finish');
    const next = page.getByTestId('story-choice-' + mission.id + '-continue');
    await expect(finish.or(next)).toBeVisible();
    if (await finish.isVisible()) await finish.click();
    await next.click();
  }
  throw Error(name);
});

test('Feedback alone exposes the example but leaves an original Sydney report independent', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  const task = (name: string) => mission.steps.find((s) => s.id === 'sydney-' + name) as Exercise;
  await openStudyTask(page, context, mission, 'closure');
  const step = task('closure');
  await field(page, step.id).fill('The exposed section might be closed.');
  await click(page, 'Comprobar respuesta');
  const feedback = page.getByTestId('answer-feedback');
  await expect(feedback).toContainText('Una respuesta posible: The exposed section is closed.');
  const first = (await progress(page))!.study!.active!.token;
  const event = (await state(page)).unifiedLearning.evidence.find((e) => e.id === first)!;
  expect(event.modelShownDigest).toBe(sha256Hex('The exposed section is closed.'));
  await click(page, 'Intentar otra vez');
  await expect(feedback).toBeHidden();
  const closure = 'The exposed part of the trail has been closed.';
  const gusts = 'At eleven, gusts may occur in Sydney.';
  const service = 'The harbor ferry service from Circular Quay could be operating.';
  await answer(page, step, 'study', undefined, closure, true);
  await answer(page, task('gusts'), 'study', undefined, gusts);
  await answer(page, task('unknown'), 'study', undefined, service);
  const raw = [closure, gusts, service, 'The sheltered trail is open.'].join(' ');
  await answer(page, task('update'), 'study', undefined, raw);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const saved = await state(page);
  expect(
    getUnifiedMastery(saved.unifiedLearning, 'pattern.sydney.update', 'writing'),
  ).toMatchObject({ independentSuccesses: 1, assistedSuccesses: 0 });
  expect(saved.chapterProgress?.australia.study?.risk?.history.at(-1)?.answer).toBe(raw);
});

async function submitSydneyText(page: Page, step: string, text: string) {
  await field(page, 'sydney-' + step).fill(text);
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
}

test('Sydney keeps indirect order pending after switching to writing and restarting', async ({
  page,
  context,
  request,
}) => {
  const { pack } = await chapterRelease(id, request);
  await openStudyTask(
    page,
    context,
    pack.story!.chapter.missions[2] as unknown as TravelMission,
    'follow',
  );
  const target = 'pattern.sydney.follow';
  const open = async (dim: string) => {
    await page.reload();
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Mis habilidades');
    await page.getByRole('tab', exact('Todas mis habilidades')).click();
    const row = page.getByTestId('learning-review-' + dim + ':' + target);
    await row.getByRole('button', { name: /^Abrir repaso rápido:/ }).click();
  };
  await submitSydneyText(
    page,
    'follow',
    'Could you confirm if is the exposed section still closed?',
  );
  await close(page);
  await open('grammar_production');
  await submitSydneyText(
    page,
    'follow-guided',
    'Can you confirm whether the bridge is still closed?',
  );
  await click(page, 'Probar otra escena');
  const item = page.getByTestId('exercise-sydney-follow-confirm');
  await expect(item).toContainText('Usa una pregunta indirecta con if o whether.');
  await open('writing');
  await expect(item).toContainText('Puedes hacer una pregunta directa');
  await expect(item).toContainText('la playa sigue cerrada');
  await submitSydneyText(page, 'follow-confirm', 'Is the beach still closed?');
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const saved = (await state(page)).unifiedLearning;
  expect(getUnifiedMastery(saved, target, 'grammar_production')).toMatchObject({
    pendingErrors: ['question_order'],
    independentSuccesses: 0,
    transfer: 'unverified',
  });
  expect(getUnifiedMastery(saved, target, 'writing').independentSuccesses).toBe(1);
});

for (const [name, text, accept] of [
  [
    'misbound place',
    'The ferry might still be running. At Circular Quay, the exposed section is closed. Gusts could occur at eleven.',
    false,
  ],
  ['quoted report', 'The exposed section is closed until further notice.', true],
] as const)
  test('Sydney closure in independent Study · ' + name, async ({ page, context, request }) => {
    const { pack } = await chapterRelease(id, request);
    await openStudyTask(
      page,
      context,
      pack.story!.chapter.missions[1] as unknown as TravelMission,
      'closure',
    );
    const before = (await progress(page))!.study!;
    await submitSydneyText(page, 'closure', text);
    const current = (await progress(page))!.study!;
    const record = (await state(page)).unifiedLearning;
    const receipt = record.evidence.find((e) => e.id === before.active!.token)!;
    expect(receipt).toMatchObject({
      exerciseId: 'sydney-closure',
      source: 'study',
      activity: 'answer',
    });
    expect(current.active?.answer.text).toBe(text);
    expect(receipt.outcome).toBe(accept ? 'target' : 'context_mismatch');
    if (accept) {
      expect(receipt.independent).toBe(false);
      expect(receipt.aids).toContain('answer_shown');
      expect(current.risk!.history.at(-1)?.answer).toBe(text);
    } else {
      expect(receipt.error).toBe('risk_location');
      expect(current.risk).toEqual(before.risk);
    }
    expect(
      getUnifiedMastery(record, 'pattern.sydney.closure', 'writing').independentSuccesses,
    ).toBe(0);
  });

test('Sydney keeps the closure location in its paragraph and accepts a place before the duration', async ({
  page,
  context,
  request,
}) => {
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  const step = mission.steps.find((s) => s.id === 'sydney-closure') as Exercise;
  await openStudyTask(page, context, mission, 'closure');
  await expect(field(page, step.id)).toBeEditable();
  const before = (await progress(page))!.study!;
  const wrong =
    'The exposed section is closed at Circular Quay\n\nThe ferry might still be running. Gusts could occur at eleven.';
  await submitSydneyText(page, 'closure', wrong);
  const failed = (await progress(page))!.study!;
  expect(failed.active!.answer.text).toBe(wrong);
  expect(failed.risk).toEqual(before.risk);
  await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
  const targetId = 'pattern.sydney.closure';
  const record = (await state(page)).unifiedLearning;
  expect(record.evidence.find((e) => e.id === before.active!.token)).toMatchObject({
    outcome: 'context_mismatch',
    error: 'risk_location',
    targets: [{ targetId, dimension: 'writing' }],
  });
  expect(getUnifiedMastery(record, targetId, 'writing')).toMatchObject({
    pendingErrors: ['risk_location'],
    independentSuccesses: 0,
  });
  await click(page, 'Intentar otra vez');
  await expect(page.getByTestId('answer-feedback')).toBeHidden();
  const correct = 'The exposed section is closed at Bondi until further notice.';
  await answer(page, step, 'study', undefined, correct, true);
  await expect(page.getByTestId('exercise-sydney-gusts')).toBeVisible();
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  expect((await progress(page))!.study!.risk!.history.at(-1)).toMatchObject({
    turn: 'closure',
    answer: correct,
  });
  expect(getUnifiedMastery((await state(page)).unifiedLearning, targetId, 'writing')).toMatchObject(
    {
      independentSuccesses: 0,
      assistedSuccesses: getUnifiedMastery(record, targetId, 'writing').assistedSuccesses + 1,
    },
  );
});

test('Sydney remembers an unanswered Study transcript when the learner copies it in Story', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(360_000);
  const { pack, voices } = await chapterRelease(id, request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const heard = await traceVoiceMedia(page);
  const system = await traceUnexpectedSystemVoice(page);
  await openStudyTask(page, context, missions[1], 'advisory-listen');
  const advisory = missions[1].steps.find((s) => s.id === 'sydney-advisory-listen') as Exercise;
  const quote = 'The latest advisory says gusts could hit the coast at eleven.';
  expect(advisory.audio).toContain(quote);
  await click(page, 'Practicar con ayuda');
  await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
  await click(page, advisory.listeningButton!);
  await expect
    .poll(async () => (await progress(page))?.study?.active?.listening?.activityId, {
      timeout: 70_000,
    })
    .toBe(advisory.id);
  await click(page, 'Leer la transcripción');
  await expect(page.getByText(advisory.audio!, { exact: true })).toBeVisible();
  const shown = (await progress(page))!.study!.active!;
  expect(shown.transcript).toBe(true);
  expect(shown.result).toBeUndefined();
  const digest = shown.listening!.digest;
  await expect.poll(heard).toContain(digest);
  expect(await system()).toBe(0);
  await close(page);
  await page.reload();
  await chapter(page);
  await click(page, adventure);
  await hotspot(page, 'sydney-walk-in');
  await choice(page, 'close');
  for (const mission of missions.slice(0, 2)) {
    await hotspot(page, mission.id + '-open');
    await choice(page, mission.id + '-start');
    for (const step of mission.steps) {
      if (await teach(page, mission, step)) continue;
      if (step.type !== 'exercise') throw Error(step.id);
      if (step.id === 'sydney-gusts') {
        await answer(page, step, 'story', undefined, quote, false, false, true);
        await expect(page.getByTestId('exercise-sydney-unknown')).toBeVisible();
        expect(await system()).toBe(0);
        await page.reload();
        await page.getByRole('tab', exact('Aprender')).click();
        const saved = (await progress(page))!;
        expect(saved.study!.active).toMatchObject({ token: shown.token, transcript: true });
        expect(saved.study!.active!.result).toBeUndefined();
        expect(saved.travel.risk!.history.at(-1)).toMatchObject({ turn: 'gusts', answer: quote });
        const record = (await state(page)).unifiedLearning;
        expect(
          getUnifiedMastery(record, 'pattern.sydney.gusts', 'writing').independentSuccesses,
        ).toBe(0);
        return;
      }
      const text =
        step.id === 'sydney-closure' ? 'At Bondi, the exposed section is closed.' : undefined;
      if (step.id === advisory.id) {
        await answer(page, step, 'story', voices, undefined, false, false, true);
        await expect.poll(heard).toContain(digest);
      } else await answer(page, step, 'story', undefined, text);
    }
    const finish = page.getByTestId('story-encounter-finish');
    const next = page.getByTestId('story-choice-' + mission.id + '-continue');
    await expect(finish.or(next)).toBeVisible();
    if (await finish.isVisible()) await finish.click();
    await next.click();
  }
  throw Error('sydney-gusts');
});

test('Sydney delayed Writing verifies a direct question without verifying indirect transfer', async ({
  page,
  context,
  request,
}) => {
  const { pack } = await chapterRelease(id, request);
  await openStudyTask(
    page,
    context,
    pack.story!.chapter.missions[2] as unknown as TravelMission,
    'follow',
  );
  const targetId = 'pattern.sydney.follow';
  const open = async (dim: string) => {
    await page.reload();
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Mis habilidades');
    await page.getByRole('tab', exact('Todas mis habilidades')).click();
    await page
      .getByTestId('learning-review-' + dim + ':' + targetId)
      .getByRole('button', { name: /^Abrir repaso rápido:/ })
      .click();
  };
  await submitSydneyText(
    page,
    'follow',
    'Could you tell me whether is the exposed section still closed?',
  );
  await close(page);
  await open('grammar_production');
  await submitSydneyText(
    page,
    'follow-guided',
    'Can you confirm whether the bridge is still closed?',
  );
  await click(page, 'Probar otra escena');
  await expect(page.getByTestId('exercise-sydney-follow-confirm')).toContainText(
    'Usa una pregunta indirecta con if o whether.',
  );
  await submitSydneyText(
    page,
    'follow-confirm',
    'Could you tell me whether the beach is still closed?',
  );
  const confirmed = (await state(page)).unifiedLearning;
  const grammar = { pendingErrors: [], independentSuccesses: 1, transfer: 'unverified' };
  expect(getUnifiedMastery(confirmed, targetId, 'grammar_production')).toMatchObject(grammar);
  await page.clock.setFixedTime(confirmed.evidence.at(-1)!.timestamp + 8 * 86400000);
  await open('writing');
  await expect(page.getByTestId('exercise-sydney-follow-later')).toContainText(
    'Puedes hacer una pregunta directa',
  );
  await submitSydneyText(page, 'follow-later', 'Is the park still closed?');
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const record = (await state(page)).unifiedLearning;
  expect(
    record.evidence.find((e) => e.exerciseId === 'sydney-follow-later' && e.activity === 'answer'),
  ).toMatchObject({
    source: 'review',
    outcome: 'target',
    independent: true,
    targets: [{ targetId, dimension: 'writing' }],
  });
  expect(getUnifiedMastery(record, targetId, 'writing')).toMatchObject({
    independentSuccesses: 2,
    transfer: 'verified',
  });
  expect(getUnifiedMastery(record, targetId, 'grammar_production')).toMatchObject(grammar);
});

test('Sydney accepts the taught contrast and a polite indirect question in Study', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240_000);
  const { pack } = await chapterRelease(id, request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const example = 'The exposed section has been closed, whereas the sheltered path is open.';
  const lesson = missions[1].steps.find((s) => s.id === 'sydney-notice-teach-3');
  expect(lesson).toMatchObject({
    examples: expect.arrayContaining([expect.objectContaining({ en: example })]),
  });
  const mission = missions[2];
  const task = (name: string) => mission.steps.find((s) => s.id === 'sydney-' + name) as Exercise;
  await openStudyTask(page, context, mission, 'follow');
  await answer(
    page,
    task('follow'),
    'study',
    undefined,
    'Could you confirm whether the exposed section is still closed, please?',
  );
  await answer(page, task('although'), 'study');
  await answer(page, task('whereas'), 'study', undefined, example, false, false, true);
  await expect(page.getByTestId('exercise-sydney-even')).toBeVisible();
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  expect((await progress(page))!.study!.risk!.history.at(-1)).toMatchObject({
    turn: 'whereas',
    answer: example,
  });
});

test('Sydney accepts the guide and preserves Quick Review assistance across writing skills', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(300_000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  const task = (name: string) => mission.steps.find((s) => s.id === 'sydney-' + name) as Exercise;
  await openStudyTask(page, context, mission, 'closure');
  const feedback = page.getByTestId('answer-feedback');
  await submitSydneyText(page, 'closure', 'The exposed section might be closed.');
  await click(page, 'Intentar otra vez');
  await expect(feedback).toBeHidden();
  await answer(
    page,
    task('closure'),
    'study',
    undefined,
    'At Bondi, the current advisory says the exposed section is closed.',
    true,
  );
  await answer(
    page,
    task('gusts'),
    'study',
    undefined,
    'The guide says gusts could occur at eleven.',
  );
  await answer(page, task('unknown'), 'study', undefined, 'The ferry may be operating.');
  await submitSydneyText(
    page,
    'update',
    'The exposed section might be closed. There could be gusts at eleven. The ferry might still be running.',
  );
  await close(page);
  const guided = async (skill: string, response: string) => {
    await page.reload();
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Mis habilidades');
    await page
      .getByTestId('learning-review-writing:pattern.sydney.' + skill)
      .getByRole('button', { name: /^Abrir repaso rápido:/ })
      .click();
    await submitSydneyText(page, skill + '-guided', response);
    await click(page, 'Probar otra escena');
    await expect(field(page, 'sydney-' + skill + '-confirm')).toBeEditable();
  };
  await guided(
    'update',
    'The bridge is closed. There could be gusts at ten. The bus might still be running.',
  );
  await submitSydneyText(
    page,
    'update-confirm',
    'The beach might be closed. There could be gusts at two. The train might still be running.',
  );
  const quote = 'The beach is closed.';
  const shown = quote + ' There could be gusts at two. The train might still be running.';
  await expect(feedback).toContainText('Una respuesta posible: ' + shown);
  await dismissReview(page);
  await guided('closure', 'The bridge is closed.');
  await submitSydneyText(page, 'closure-confirm', quote);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const record = (await state(page)).unifiedLearning;
  expect(
    record.evidence.find(
      (e) => e.exerciseId === 'sydney-update-confirm' && e.activity === 'answer',
    ),
  ).toMatchObject({
    modelShownDigest: sha256Hex(shown),
    source: 'remediation',
  });
  expect(
    record.evidence.find(
      (e) => e.exerciseId === 'sydney-closure-confirm' && e.activity === 'answer',
    ),
  ).toMatchObject({
    outcome: 'target',
    aids: ['answer_shown'],
    independent: false,
  });
  expect(getUnifiedMastery(record, 'pattern.sydney.closure', 'writing')).toMatchObject({
    pendingErrors: ['risk_probability'],
    independentSuccesses: 0,
  });
  expect(getUnifiedMastery(record, 'pattern.sydney.gusts', 'writing')).toMatchObject({
    pendingErrors: [],
    independentSuccesses: 1,
  });
});

test('Sydney automatic listening feedback and quoted reading details affect later writing only', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  const get = (name: string) => mission.steps.find((s) => s.id === 'sydney-' + name) as Exercise;
  const listening = get('advisory-listen');
  await openStudyTask(page, context, mission, 'advisory-listen');
  const token = (await progress(page))!.study!.active!.token;
  const transcript = page.getByText(listening.transcript!, { exact: true });
  await expect(transcript).toHaveCount(0);
  await click(page, listening.listeningButton!);
  await expect
    .poll(async () => (await progress(page))!.study!.active!.listening?.activityId, {
      timeout: 70000,
    })
    .toBe(listening.id);
  await expect(transcript).toHaveCount(0);
  const option = listening.exercise.options!.find(
    (o) => o.id === listening.exercise.correctOptionId,
  )!;
  await page
    .getByTestId('exercise-' + listening.id)
    .getByRole('radio', exact(option.text))
    .click();
  await click(page, 'Comprobar respuesta');
  await expect(transcript).toBeVisible();
  await click(page, 'Seguir la historia');
  await answer(page, get('compare-read'), 'study');
  const quote = 'Ferry service is subject to confirmation by the operator.';
  expect(get('compare-read').exercise.passage).toContain(quote);
  await answer(
    page,
    get('closure'),
    'study',
    undefined,
    'The exposed section at Bondi remains closed. ' + quote,
    false,
    false,
    true,
  );
  await submitSydneyText(page, 'gusts', listening.transcript!.split('. ')[0] + '.');
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const record = (await state(page)).unifiedLearning;
  expect(record.evidence.find((e) => e.id === token)).toMatchObject({
    outcome: 'target',
    independent: true,
    aids: [],
  });
  for (const turn of ['closure', 'gusts']) {
    expect(
      record.evidence.find((e) => e.exerciseId === 'sydney-' + turn && e.activity === 'answer'),
    ).toMatchObject({ outcome: 'target', independent: false, aids: ['answer_shown'] });
    expect(getUnifiedMastery(record, 'pattern.sydney.' + turn, 'writing')).toMatchObject({
      independentSuccesses: 0,
      pendingErrors: [],
    });
  }
});

test('Reopening saved Sydney feedback after a day renews visible transcript assistance', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(240000);
  const { pack } = await chapterRelease(id, request);
  const mission = pack.story!.chapter.missions[1] as unknown as TravelMission;
  const get = (name: string) => mission.steps.find((s) => s.id === 'sydney-' + name) as Exercise;
  const listening = get('advisory-listen');
  await openStudyTask(page, context, mission, 'advisory-listen');
  const token = (await progress(page))!.study!.active!.token;
  const transcript = page.getByText(listening.transcript!, { exact: true });
  await expect(transcript).toHaveCount(0);
  await click(page, listening.listeningButton!);
  await expect
    .poll(async () => (await progress(page))!.study!.active!.listening?.activityId, {
      timeout: 70000,
    })
    .toBe(listening.id);
  await expect(transcript).toHaveCount(0);
  const option = listening.exercise.options!.find(
    (o) => o.id === listening.exercise.correctOptionId,
  )!;
  await page
    .getByTestId('exercise-' + listening.id)
    .getByRole('radio', exact(option.text))
    .click();
  await click(page, 'Comprobar respuesta');
  await expect(transcript).toBeVisible();

  const first = (await state(page)).unifiedLearning.evidence.find((e) => e.id === token)!;
  await close(page);
  await expect(transcript).toBeHidden();
  await page.clock.setFixedTime(first.timestamp + 25 * 3600000);
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de Sídney');
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  await expect(transcript).toBeVisible();
  expect((await progress(page))!.study!.active!.token).toBe(token);
  await click(page, 'Seguir la historia');
  await answer(page, get('compare-read'), 'study');
  await answer(
    page,
    get('closure'),
    'study',
    undefined,
    'At Bondi, the exposed section remains closed.',
  );
  await submitSydneyText(page, 'gusts', listening.transcript!.split('. ')[0] + '.');
  await page.reload();
  await page.getByRole('tab', exact('Aprender')).click();
  const record = (await state(page)).unifiedLearning;
  expect(record.evidence.find((e) => e.id === token)).toMatchObject({
    outcome: 'target',
    independent: true,
    aids: [],
  });
  for (const turn of ['gusts']) {
    expect(
      record.evidence.find((e) => e.exerciseId === 'sydney-' + turn && e.activity === 'answer'),
    ).toMatchObject({ outcome: 'target', independent: false, aids: ['answer_shown'] });
    expect(getUnifiedMastery(record, 'pattern.sydney.' + turn, 'writing')).toMatchObject({
      independentSuccesses: 0,
      pendingErrors: [],
    });
  }
});
