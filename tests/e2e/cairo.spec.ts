import { finalMessage } from '../../packages/offline-engine/test/cairo-probes';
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

const id = 'cairo';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '13. El Cairo', id);
const progress = async (page: Page) => ((await state(page)) as OfflineState).chapterProgress?.cairo;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'cairo-singapore-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [6, 2, 34],
  [7, 3, 35],
])
  test(
    'Cairo retains ' + core + '/' + voice + ' on interruption, then verifies 8/4 offline',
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
      const card = page.getByTestId('chapter-lesson-cairo');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.cairo.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'cairo:6',
        contextId: 'published.cairo.card-1',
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
      const corePath = '**/chapter-packs/8/cairo.json';
      await context.route(corePath, (r) =>
        r.fulfill({
          body: JSON.stringify({ ...current.pack, revision: 17 }),
          contentType: 'application/json',
        }),
      );
      const corrupt = page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/chapter-packs/8/cairo.json',
      );
      await page.reload();
      await corrupt;
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core === 7 ? 1 : 0);
      expect(await installation()).toEqual({ core, voice });
      await play();
      await context.unroute(corePath);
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
      expect((await progress(page))?.travel.stamps.cairo).toBeUndefined();
    },
  );

for (const [name, target, error, response, explanation, guided, confirm, later] of [
  [
    'relay',
    'lq-cairo-instructions.relay',
    'reported_form',
    'Tell Jules bring the event pass.',
    'Coloca a la persona justo después de tell',
    'Tell Luz to bring the equipment.',
    'Tell Sam to show the ticket.',
    'Tell Ana to wait inside.',
  ],
  [
    'sequence',
    'pattern.cairo.sequence',
    'reported_form',
    'Tell them check in first and then to join the group.',
    'Coloca a la persona justo después de tell',
    'Tell them to go inside after showing the ticket.',
    'Tell them to check in first and then to wait outside.',
    'Tell them to leave the equipment before joining the group.',
  ],
] as const)
  test(
    'Cairo direct Study repairs a reported instruction and confirms independently offline · ' +
      name,
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const { pack } = await chapterRelease(id, request);
      const mission = pack.story!.chapter.missions[2] as unknown as TravelMission;
      await explore(page);
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Cursos A1–A2');
      await click(page, 'Practicar las misiones de El Cairo');
      await expect(page.getByTestId('chapter-lesson-cairo')).toBeVisible({
        timeout: initialChapterTimeout,
      });
      await readyOfflineShell(page, context);
      await click(page, 'Practicar las misiones');
      await click(page, mission.title);
      for (const step of mission.steps) {
        if (step.id === 'cairo-' + name) break;
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        await answer(page, step, 'study');
      }
      const mastery = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      const stepId = 'cairo-' + name;
      const input = field(page, stepId);
      await expect(input).toBeEditable();
      const active = (await progress(page))!.study!.active!;
      expect(active.stepId).toBe(stepId);
      const token = active.token;
      await input.fill(response);
      await input.press('Enter');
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
      expect(saved?.study?.briefing).toMatchObject({
        snapshot: true,
        asked: [],
        known: {},
        relay: {},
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
      const base = 'cairo-' + name + '-';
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
      expect(await mastery()).toMatchObject({ pendingErrors: [], independentSuccesses: 2 });
    },
  );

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
  if (['cairo-both', 'cairo-sequence', 'cairo-ban'].includes(step.id))
    expect(evidence?.targets.map((t) => t.dimension)).toEqual(['writing', 'grammar_production']);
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
    'Cairo offline Story · 390 × 844 · ' + (reverse ? 'coordinator first' : 'participants first'),
    async ({ page, context, request }) => {
      test.setTimeout(540000);
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const heard = await traceVoiceMedia(page),
        system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '14. Singapur', 'singapore');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'cairo-walk-in');
      await expect(page.getByTestId('story-hotspot-cairo-incoming')).toHaveCount(0);
      await choice(page, 'close');
      const briefing = async () => (await progress(page))!.travel.briefing!;
      async function wrong(
        step: Exercise,
        text: string,
        outcome: string,
        dimension?: string,
        error?: string,
        explanation?: string,
      ) {
        const before = await briefing(),
          token = (await progress(page))!.travel.active!.token;
        await field(page, step.id).fill(text);
        await click(page, 'Comprobar respuesta');
        const receipt = async () =>
          (await state(page)).unifiedLearning.evidence.find((e) => e.id === token);
        await expect
          .poll(receipt)
          .toMatchObject({ outcome, targets: dimension ? [{ dimension }] : [] });
        const feedback = page.getByTestId('answer-feedback');
        await expect(feedback).toBeVisible();
        if (explanation) await expect(feedback).toContainText(explanation);
        if (error) expect((await receipt())?.error).toBe(error);
        expect((await progress(page))!.travel.active!.token).toBe(token);
        expect(await briefing()).toEqual(before);
        await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
        await retryStory(page, step.id, token);
      }
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        const steps = mission.steps.slice();
        const i = steps.findIndex((s) => s.type === 'exercise' && s.briefingTurn === 'people');
        if (reverse && i >= 0) [steps[i], steps[i + 1]] = [steps[i + 1], steps[i]];
        for (const step of steps) {
          if (reverse && step.type === 'exercise' && step.briefingTurn === 'coordinator') {
            await field(page, 'cairo-people').fill('Meet at two.');
            await click(page, 'Escribir primero a coordinación');
            await expect(field(page, step.id)).toHaveValue('');
          }
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          if (step.briefingTurn === 'ask') {
            const order = reverse ? [2, 1, 0] : [0, 1, 2];
            for (const [index, n] of order.entries()) {
              await answer(
                page,
                step,
                'story',
                voices,
                [
                  'Sam, do you need the ramp?',
                  'Do you need the ramp, Luz?',
                  'Where will the guide meet us?',
                ][n],
                index < 2,
              );
              expect((await briefing()).asked).toEqual(
                order.slice(0, index + 1).map((x) => ['sam', 'luz', 'guide'][x]),
              );
              if (index === 0 && reverse) {
                const saved = await briefing();
                await page.reload();
                await chapter(page);
                await click(page, adventure);
                await expect(field(page, step.id)).toBeEditable();
                expect(await briefing()).toEqual(saved);
              }
            }
            continue;
          }
          let retry = false;
          if (step.id === 'cairo-unless' && reverse) {
            await wrong(
              step,
              'Use the north gate if you need the ramp.',
              'context_mismatch',
              'writing',
            );
            await wrong(
              step,
              "If you don't need the ramp, use the north gate.",
              'communication_only',
              'writing',
            );
            retry = true;
          }
          if (step.briefingTurn === 'luz' && reverse) {
            await wrong(step, 'Luz, use the north gate.', 'context_mismatch', 'writing');
            expect((await briefing()).routes.sam?.place).toBe('north');
            retry = true;
          }
          if (step.briefingTurn === 'correct') {
            expect((await briefing()).misunderstanding).toContain('everyone');
            if (reverse) {
              await wrong(step, 'Yes.', 'ungradable');
              retry = true;
            }
          }
          if (reverse && step.briefingTurn === 'people') {
            await expect(field(page, step.id)).toHaveValue('Meet at two.');
            expect((await briefing()).audiences.people).toBeUndefined();
            expect((await briefing()).audiences.coordinator?.acknowledged).toBeTruthy();
          }
          if (step.briefingTurn === 'write' && reverse) {
            await wrong(step, finalMessage.replace('pass.', 'pass?'), 'ungradable');
            await wrong(
              step,
              finalMessage + ' Everyone should use the main entrance.',
              'ungradable',
            );
            retry = true;
          }
          if (step.id === 'cairo-both' && reverse) {
            await wrong(
              step,
              "If you need the ramp, use the north gate. If you don't need the ramp, use the main entrance.",
              'context_mismatch',
              'writing',
              'route_condition',
              'Comprueba si la condición',
            );
            await wrong(
              step,
              'Use the main entrance if you need the ramp.',
              'context_mismatch',
              'writing',
              'route_condition',
              'Comprueba si la condición',
            );
            retry = true;
          }
          if (step.id === 'cairo-sequence' && reverse) {
            await wrong(
              step,
              'Tell them to join the group before checking in.',
              'context_mismatch',
              'writing',
              'relay_order',
              'El orden cambió',
            );
            retry = true;
          }
          if (step.id === 'cairo-ban' && reverse) {
            await wrong(
              step,
              'Remind Sam not to enter the exhibition area before check-in.',
              'context_mismatch',
              'writing',
              'relay_recipient',
              'Verifica a quién',
            );
            await wrong(
              step,
              'Remind Jules to enter the exhibition area before check-in.',
              'context_mismatch',
              'writing',
              'relay_prohibition',
              'acción prohibida',
            );
            await wrong(
              step,
              "Tell Jules don't enter the exhibition area before check-in.",
              'incorrect',
              'grammar_production',
              'reported_negative',
              'Para transmitir una prohibición',
            );
            await wrong(
              step,
              'Remind Jules to not enter the exhibition area before check-in.',
              'communication_only',
              'writing',
              undefined,
              'La idea se entiende',
            );
            const learning = (await state(page)).unifiedLearning;
            expect(
              getUnifiedMastery(learning, 'pattern.cairo.ban', 'grammar_production').pendingErrors,
            ).toEqual(['reported_negative']);
            retry = true;
          }
          const variants: Record<string, string> = {
            'cairo-both':
              'Use the main entrance if you need the ramp. If you do not need the ramp, use the north gate.',
            'cairo-sequence': reverse
              ? 'Tell them to join the group after checking in.'
              : 'Tell them to check in first and then to join the group.',
            'cairo-ban': 'Please remind Jules not to enter the exhibition area before check-in.',
          };
          const text =
            step.briefingTurn === 'write'
              ? finalMessage
              : step.exercise.ungradable
                ? 'The workshop is in Room Seven at nine thirty. Ana, join online. Send your confirmation. Open the link. Wait for permission before you start. Is that clear?'
                : variants[step.id];
          await answer(page, step, 'story', voices, text, false, retry);
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-choice-' + mission.id + '-continue');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        await next.click();
      }
      await choice(page, 'cairo-singapore-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.story?.events[invitation + '-read']).toBe(true);
      expect(saved.story?.inventory['istanbul-cairo-invitation']).toBeUndefined();
      expect(saved.travel.stamps.cairo).toBeTruthy();
      expect(saved.travel.briefing).toMatchObject({
        routes: { sam: { place: 'north' }, luz: { place: 'main' } },
        relay: { acknowledged: true },
        correction: { acknowledged: true },
        clarification: { acknowledged: true },
        final: { text: finalMessage },
        workshop: true,
      });
      expect(saved.travel.briefing?.transfer).toContain('Ana');
      expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
      const xp = (await state(page)).xp;
      await hotspot(page, 'cairo-singapore-open');
      await expect(page.getByTestId('story-choice-cairo-singapore-save')).toHaveCount(0);
      await choice(page, 'close');
      await page.getByTestId('story-handoff-singapore').click();
      await expect(page.getByTestId('chapter-lesson-singapore')).toBeVisible();
      await click(page, adventure);
      await hotspot(page, 'singapore-incoming');
      await expect(page.getByTestId('story-hotspot-singapore-walk-in')).toHaveCount(0);
      await choice(page, 'close');
      expect(
        (await state(page)).chapterProgress?.singapore.story?.inventory[invitation],
      ).toBeTruthy();
      await close(page);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.cairo.travel.briefing).toEqual(saved.travel.briefing);
      expect((await progress(page))?.story?.inventory).toEqual(saved.story?.inventory);
      expect((await progress(page))?.travel.stamps).toEqual(saved.travel.stamps);
      expect((await state(page)).xp).toBe(xp);
    },
  );
}
