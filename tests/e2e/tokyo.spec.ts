import { readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
  voiceManifestPath,
  voiceChunkPath,
  findVoiceAsset,
  type VoicePackManifest,
  type ExitForm,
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

const id = 'tokyo';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '15. Tokio', id);
const progress = async (page: Page) => ((await state(page)) as OfflineState).chapterProgress?.tokyo;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'tokyo-sydney-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [6, 2, 38],
  [7, 3, 39],
])
  test(
    'Tokyo retains ' + core + '/' + voice + ' on interruption, then verifies 8/4 offline',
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
      const card = page.getByTestId('chapter-lesson-tokyo');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.tokyo.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'tokyo:6',
        contextId: 'published.tokyo.card-1',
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
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core === 7 ? 1 : 0);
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
      const corePath = '**/chapter-packs/8/tokyo.json';
      await context.route(corePath, (r) =>
        r.fulfill({
          body: JSON.stringify({ ...current.pack, revision: 17 }),
          contentType: 'application/json',
        }),
      );
      const corrupt = page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/chapter-packs/8/tokyo.json',
      );
      await page.reload();
      await corrupt;
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core === 7 ? 1 : 0);
      expect(await installation()).toEqual({ core, voice });
      await play();
      await context.unroute(corePath);
      if (core === 6) {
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
        .toEqual({ core: 8, voice: 4 });
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      if (core === 7) expect(fetchedChunks).toEqual([]);
      else expect(fetchedChunks.length).toBeGreaterThan(0);
      await play();
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
      expect((await progress(page))?.travel.stamps.tokyo).toBeUndefined();
    },
  );

for (const [name, target, error, response, explanation, guided, confirm, later] of [
  [
    'offer',
    'lq-tokyo-permission.preference',
    'gallery_rather',
    "I'd rather to wait because the room is crowded. We could return after the workshop.",
    'Usa would rather',
    "I'd rather come back later because the studio is full. We could use the drawing.",
    "I'd rather not appear in the photo because I feel uncomfortable. We could prepare the board now.",
    "I'd rather wait until the room is empty because the room is busy. We could use the approved image.",
  ],
  [
    'report',
    'pattern.tokyo.report',
    'reported_form',
    'Haru asked us not share the draft.',
    'Coloca a la persona',
    'Eva asked us not to use the flash.',
    'Sam asked us not to share the photos.',
    'Luz asked us not to use the folder.',
  ],
] as const)
  test(
    'Tokyo direct Study repairs the message and confirms independently offline · ' + name,
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const { pack } = await chapterRelease(id, request);
      const mission = pack.story!.chapter.missions[
        name === 'offer' ? 2 : 5
      ] as unknown as TravelMission;
      await explore(page);
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Cursos A1–A2');
      await click(page, 'Practicar las misiones de Tokio');
      await expect(page.getByTestId('chapter-lesson-tokyo')).toBeVisible({
        timeout: initialChapterTimeout,
      });
      await readyOfflineShell(page, context);
      await click(page, 'Practicar las misiones');
      await click(page, mission.title);
      for (const step of mission.steps) {
        if (step.id === 'tokyo-' + name) break;
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        await answer(page, step, 'study');
      }
      const mastery = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      const stepId = 'tokyo-' + name;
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
      expect(saved?.study?.gallery).toMatchObject({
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
      const base = 'tokyo-' + name + '-';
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
          .toEqual(['target']);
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
      await click(page, 'Volver al viaje');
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

const openTasks = ['Conversación', 'Explicación oral', 'Mensaje escrito', 'Mediación escrita'];
const messages = [
  "We're moving the market because of the rain. The school only has room for children's books. Leave everything else at the library until tomorrow.\n\nOur lead is making decisions today. The school says to use the side door from eleven. We still don't know where to put the coats.",
  "They got your payment but the photo didn't arrive. The afternoon team can't take pictures, so ask today for a morning appointment. They'll take a new one for free before noon.\n\nYou need an email from the building manager. Take your old pass if you can. We may need another ticket if the new pass isn't ready that day.",
  "Wait by the front gate because a tree is blocking the back entrance. We don't know when they'll remove it. The storm made the water unsafe, so wash the vegetables in the kitchen across the street.\n\nOnly three people can go at once. The two lunch volunteers can go first with me. The other three can put the boxes away here while they wait.",
];
async function transfer(
  page: Page,
  form: ExitForm,
  index: number,
  voices: VoicePackManifest,
  assisted = false,
) {
  if (index !== 1) await click(page, 'Ver mi evaluación B1');
  await click(page, 'Iniciar prueba independiente');
  const open = async () => (await progress(page))!.bandExit!;
  const panel = page.getByTestId('exit-form');
  await expect(panel).toContainText(form.setting);
  await expect(panel).not.toContainText(form.partner!);
  await expect(panel).not.toContainText(form.audio);
  await expect(panel).not.toContainText(form.writing.conditions[0]);
  if (assisted) {
    await click(page, 'Ver transcripción y pasar la escucha a práctica');
    await expect(panel).toContainText(form.audio);
  } else {
    const expected = findVoiceAsset(voices, id, {
      assessment: true,
      phrase: form.audio,
      context: travelListeningItem(id, form.id, form.audio).context,
    })!;
    await click(page, 'Escuchar el aviso');
    await expect
      .poll(async () => (await open()).active?.playback?.digest, { timeout: 75000 })
      .toBe(expected.asset.sha256);
  }
  const key = ['12012010', '02101202', '01212012'][index];
  for (const [i, q] of [...form.listening, ...form.information].entries()) {
    const row = page
      .getByText(new RegExp(q.prompt.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&') + '$'))
      .locator('..');
    await row.getByRole('button', exact(q.options[Number(key[i])])).click();
  }
  const input = page.getByRole('textbox', exact('Mensaje independiente'));
  const message = messages[index];
  await input.fill(message);
  await expect.poll(async () => (await open()).active?.writing).toBe(message);
  if (!index) {
    const before = (await open()).active!;
    await click(page, 'Pausar evaluación');
    await page.reload();
    await chapter(page);
    await click(page, 'Ver mi evaluación B1');
    await expect(input).toHaveValue(message);
    expect((await open()).active).toEqual(before);
  }
  await click(page, 'Entregar respuestas y pasar a la parte oral');
  await expect(input).toHaveCount(0);
  await expect(panel).not.toContainText(form.writing.conditions[0]);
  if (index === 0) await click(page, 'Finalizar sin evaluación externa');
  else {
    await click(page, 'Tengo un evaluador capacitado');
    await page.getByRole('textbox', exact('Código del evaluador')).fill('simulated-observer');
    await click(page, 'Observé el intercambio en vivo');
    for (const [i, k] of (
      ['interaction', 'explanation', 'writing', 'mediation'] as const
    ).entries()) {
      const label = openTasks[i];
      await click(page, 'Evaluar · ' + label);
      for (const detail of form[k]!.conditions) await click(page, '○ ' + detail);
      for (const [j, dimension] of [
        'Cumplimiento de la tarea',
        'Claridad',
        'Control del lenguaje',
        'Organización o interacción',
        'Vocabulario adecuado',
      ].entries()) {
        await page
          .getByRole('radio', exact(label + ' · ' + dimension + ' · ' + (j ? 1 : 2)))
          .click();
      }
    }
    await click(page, 'Confirmo que observé las tareas sin ayuda');
  }
  const result = page.getByTestId('exit-result');
  await expect(result).toContainText(
    index ? 'Perfil completado con observación declarada' : 'Sin observar',
  );
  const results = await open();
  expect(results.attempts[index]).toMatchObject({
    passed: index > 0,
    stage: index === 2 ? 'delayed' : 'initial',
    formId: form.id,
    writing: message,
    interactionScore: index ? 'passed' : 'unobserved',
    explanationScore: index ? 'passed' : 'unobserved',
    writingScore: index ? 'passed' : 'unobserved',
    mediationScore: index ? 'passed' : 'unobserved',
    listeningScore: assisted ? 'unobserved' : 'passed',
    readingScore: 'passed',
  });
  expect(new Set(results.attempts.map((a) => a.digest)).size).toBe(index + 1);
  await expect(page.getByRole('button', exact('Iniciar prueba independiente'))).toHaveCount(0);
  if (!index) {
    expect(results.due).toBeUndefined();
    if (assisted) {
      await expect(result).toContainText('Escucha con texto de apoyo');
      return;
    }
    for (const label of openTasks) await click(page, 'Practiqué · ' + label);
  } else if (index === 1) {
    const due = results.attempts[1].finishedAt + 7 * 86400000;
    expect(results.due).toBe(new Date(due).toISOString());
    await expect(page.getByText(/^Próxima prueba/)).toBeVisible();
    await page.clock.setFixedTime(new Date(due + 1000));
    await page.reload();
    await chapter(page);
  } else
    await expect(
      page.getByText('Retención demostrada con observación declarada · sin certificación', {
        exact: true,
      }),
    ).toBeVisible();
}
for (const reverse of [false, true]) {
  test(
    'Tokyo offline Story and B1 · ' +
      (reverse
        ? '360 × 740 · drawing and assisted listening'
        : '390 × 844 · return, repair and delayed'),
    async ({ page, request, context }) => {
      test.setTimeout(840000);
      if (reverse) await page.setViewportSize({ width: 360, height: 740 });
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const heard = await traceVoiceMedia(page),
        system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '16. Sídney', 'australia');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'tokyo-walk-in');
      await choice(page, 'close');
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        const steps = mission.steps.slice();
        const index = steps.findIndex((s) => s.type === 'exercise' && s.galleryTurn === 'board');
        if (reverse && index >= 0)
          steps.splice(index, 3, ...steps.slice(index, index + 3).reverse());
        for (const step of steps) {
          const turn = step.type === 'exercise' ? step.galleryTurn : undefined;
          if (reverse && (turn === 'approval' || turn === 'absence')) {
            await expect(page.getByTestId('gallery-board')).toBeVisible();
            await click(page, turn === 'approval' ? 'Preguntar a Haru' : 'Escuchar a Eva');
          }
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          if (turn) await expect(page.getByTestId('gallery-board')).toBeVisible();
          let retry = false;
          let text: string | undefined;
          if (turn === 'conditional') text = "We'll use the signs unless we get approval.";
          if (turn === 'delivery')
            text =
              'First, Luz finished the photos. Next, Sam has to finish the captions. Finally, if we get approval, Haru will print the labels. Keep the journal private.';
          if (turn === 'summary') {
            const input = field(page, step.id);
            await input.fill(
              'The exhibition is on track. Luz finished the photos. However, approval is still pending.',
            );
            await input.press('Enter');
            await input.press('Enter');
            await input.pressSequentially(
              'The team will check the captions on Friday and open the exhibit on Saturday.',
            );
            text = await input.inputValue();
            expect(text).toContain('\n\n');
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe(text);
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(input).toHaveValue(text);
          }
          if (turn === 'offer')
            text = reverse
              ? "I'd rather wait because the room is crowded. We could use the drawing."
              : 'I would rather wait because the room is crowded. We could return after the workshop.';
          if (step.id === 'tokyo-progress-journal-free') {
            const input = field(page, step.id);
            await input.fill('The photos are ready. However, we still need approval.');
            await input.press('Enter');
            await input.press('Enter');
            await input.pressSequentially('We will review the captions on Friday.');
            text = await input.inputValue();
            expect(text).toContain('\n\n');
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe(text);
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(input).toHaveValue(text);
            text += ' We will open on Saturday.';
          }
          if (turn === 'assign') {
            await click(page, 'Ver tablero · Tokio');
            await expect(page.getByTestId('gallery-board')).toContainText('Retiró el permiso');
            const token = (await progress(page))!.travel.active!.token;
            await field(page, step.id).fill('Luz will finish the captions.');
            await click(page, 'Comprobar respuesta');
            await expect(page.getByTestId('answer-feedback')).toBeVisible();
            expect((await progress(page))?.travel.active?.result?.errorType).toBe('gallery_owner');
            await retryStory(page, step.id, token);
            retry = true;
            text = 'Sam will finish the captions instead.';
          }
          await answer(
            page,
            step,
            'story',
            step.audio || turn === 'offer' || turn === 'decline' || turn === 'notify'
              ? voices
              : undefined,
            text,
            retry,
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
      await choice(page, 'tokyo-sydney-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.travel.stamps.tokyo).toBeTruthy();
      expect(saved.travel.gallery).toMatchObject({
        agreed: reverse ? 'drawing' : 'return',
        alternative: 'signs',
        approval: 'pending',
        handover: 'confirmed',
      });
      expect(saved.bandExit?.attempts ?? []).toHaveLength(0);
      expect(saved.story?.events[invitation + '-read']).toBe(true);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      await expect(page.getByText(/Puedes viajar a Sídney sin completar/)).toBeVisible();
      await hotspot(page, 'tokyo-sydney-open');
      await expect(page.getByTestId('story-choice-tokyo-sydney-save')).toHaveCount(0);
      await choice(page, 'close');
      await page.getByTestId('story-handoff-australia').click();
      await expect(page.getByTestId('chapter-lesson-australia')).toBeVisible();
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      await click(page, adventure);
      await expect(page.getByTestId('story-hotspot-sydney-incoming')).toBeVisible();
      await expect(page.getByTestId('story-hotspot-sydney-walk-in')).toHaveCount(0);
      await close(page);
      await expect(page.getByRole('tab', exact('Mapa'))).toBeVisible();
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.tokyo.travel.gallery).toEqual(saved.travel.gallery);
      expect((await progress(page))?.story?.events[invitation + '-read']).toBe(true);
      expect(
        (await state(page)).chapterProgress?.australia?.travel.stamps.australia,
      ).toBeUndefined();
      await chapter(page);
      const forms = pack.story!.chapter.exitForms!;
      await transfer(page, forms[0], 0, voices, reverse);
      if (!reverse) {
        await transfer(page, forms[1], 1, voices);
        await transfer(page, forms[3], 2, voices);
        expect((await heard()).length).toBeGreaterThan(0);
      } else {
        expect(await heard()).toEqual([]);
      }
      expect(await system()).toBe(0);
    },
  );
}
