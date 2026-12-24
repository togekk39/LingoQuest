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

const id = 'rome';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '12. Estambul', id);
const progress = async (page: Page) => ((await state(page)) as OfflineState).chapterProgress?.rome;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'istanbul-cairo-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [19, 2, 32],
  [20, 3, 33],
])
  test(
    'Istanbul retains ' + core + '/' + voice + ' on interruption, then verifies 21/4 offline',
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
      const card = page.getByTestId('chapter-lesson-rome');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.rome.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'rome:19',
        contextId: 'published.rome.card-1.route-19',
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
      await expect(page.getByRole('button', exact(adventure))).toHaveCount(core === 19 ? 0 : 1);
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
        .toEqual({ core: 21, voice: 4 });
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      await play();
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
      expect((await progress(page))?.travel.stamps.rome).toBeUndefined();
    },
  );

for (const [error, response, explanation] of [
  ['past_be', 'I were unpacking when I noticed the leak.', 'Usa was con I'],
  [
    'ongoing_form',
    'I was unpack my luggage when I noticed the leak.',
    'Después de was o were, forma la acción en curso con el verbo en -ing.',
  ],
] as const)
  test(
    'Istanbul direct Study repairs the past continuous and confirms independently offline · ' +
      error,
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const { pack } = await chapterRelease(id, request);
      const mission = pack.story!.chapter.missions[0] as unknown as TravelMission;
      await explore(page);
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Cursos A1–A2');
      await click(page, 'Practicar las misiones de Estambul');
      await expect(page.getByTestId('chapter-lesson-rome')).toBeVisible({
        timeout: initialChapterTimeout,
      });
      await readyOfflineShell(page, context);
      await click(page, 'Practicar las misiones');
      await click(page, mission.title);
      for (const step of mission.steps) {
        if (step.id === 'istanbul-background') break;
        if (step.type === 'teach' && step.vocabularyTerms?.includes('unpack')) {
          await expect(
            page
              .getByTestId('illustrated-vocabulary')
              .getByText('deshacer el equipaje', { exact: true }),
          ).toHaveCount(1);
        }
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        await answer(page, step, 'study');
      }
      const target = 'lq-rome-problems.background';
      const mastery = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      const stepId = 'istanbul-background';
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
      const base = 'istanbul-background-';
      for (const [stage, text] of [
        ['guided', 'While I was reading, I heard a noise.'],
        ['confirm', 'When I saw the water, I was checking my luggage.'],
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
      await click(page, 'Volver al viaje');
      await page.clock.setFixedTime(events[1].timestamp + 8 * 86400000);
      await page.reload();
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Mis habilidades');
      await page
        .getByTestId('learning-review-grammar_production:' + target)
        .getByRole('button', { name: /^Abrir repaso rápido:/ })
        .click();
      await field(page, base + 'later').fill('While I was waiting, the phone rang.');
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

for (const branch of ['here', 'nearby'] as const)
  test('Istanbul offline Story at 390 × 844 · ' + branch, async ({ page, context, request }) => {
    test.setTimeout(540000);
    const { pack, voices } = await chapterRelease(id, request);
    const missions = pack.story!.chapter.missions as unknown as TravelMission[];
    const heard = await traceVoiceMedia(page),
      system = await traceUnexpectedSystemVoice(page);
    await explore(page);
    await openFromMap(page, '13. El Cairo', 'cairo');
    await close(page);
    await chapter(page);
    await readyOfflineShell(page, context);
    await page.reload();
    await chapter(page);
    await click(page, adventure);
    await hotspot(page, 'istanbul-walk-in');
    await choice(page, 'close');
    const lodging = async () => (await progress(page))?.travel.lodging;
    const notes = page.getByTestId('lodging-notes');
    const here = branch === 'here';
    const final = here
      ? 'We reported a leak. We agreed on the double room here at the original price for two nights. It will be ready at 15:50. Deniz agreed to store our bags by a quarter to four. The receipt is pending. Could you confirm when we will get the receipt? Thank you.'
      : 'We reported a leak. We agreed on the double room nearby for two nights at the original price. It will be ready at 15:40. You agreed to send us the address and directions by half past three. The receipt is still pending. Could you send it to us? I appreciate your help.';
    for (const mission of missions) {
      await hotspot(page, mission.id + '-object');
      await choice(page, 'close');
      await hotspot(page, mission.id + '-open');
      await choice(page, mission.id + '-start');
      for (const step of mission.steps) {
        if ('lodgingBranch' in step && step.lodgingBranch && step.lodgingBranch !== branch)
          continue;
        if (step.id === 'istanbul-arrival') {
          const speed = page.getByRole('button', { name: /^Velocidad de reproducción/ }).last();
          await speed.click();
          await page.getByRole('radio', exact('Lenta 0.75×')).click();
          await expect(speed).toHaveAccessibleName('Velocidad de reproducción 0.75×');
          await speed.click();
          await page.getByRole('radio', { name: /Normal 1×/ }).click();
        }
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        if (step.lodgingTurn === 'ask') {
          const order = here ? [0, 2, 1, 3] : [3, 1, 2, 0];
          for (const [i, n] of order.entries()) {
            await answer(page, step, 'story', voices, step.exercise.acceptedAnswers[n], i !== 3);
            const l = await lodging();
            expect(l?.asked.length).toBe(i + 1);
            expect(l?.unknown.length).toBe(3 - i);
            expect(Object.keys(l!.confirmed)).toHaveLength(i + 1);
            expect(l?.offered).toBeUndefined();
          }
          continue;
        }
        let retry = false;
        const confirmed =
          step.id === 'istanbul-complaint'
            ? 'We booked a double room for two nights. There is a leak. We cannot use the room. Would it be possible to arrange another room?'
            : step.id === 'istanbul-delivery'
              ? 'I was waiting when I received a delivery message. The order was missing. Could you check the order? If there is no extra fee, we could accept a replacement. You agreed to resend the order by four.'
              : undefined;
        if (confirmed) {
          const uncertain = confirmed.replace(
            step.id === 'istanbul-complaint' ? 'nights.' : 'four.',
            step.id === 'istanbul-complaint' ? 'nights?' : 'four?',
          );
          const token = (await progress(page))!.travel.active!.token;
          const previous = await lodging();
          const mastery = async () => {
            const learning = (await state(page)).unifiedLearning;
            return (['writing', 'grammar_production'] as const).map((dimension) =>
              getUnifiedMastery(learning, step.exercise.skillId, dimension),
            );
          };
          const before = await mastery();
          await field(page, step.id).fill(uncertain);
          await click(page, 'Comprobar respuesta');
          const events = async () =>
            (await state(page)).unifiedLearning.evidence.filter((e) => e.id === token);
          await expect.poll(events).toMatchObject([{ outcome: 'ungradable', targets: [] }]);
          const receipt = await events();
          expect(receipt[0].error).toBeUndefined();
          await expect(page.getByTestId('answer-feedback')).toContainText(
            'Escribe los hechos y acuerdos como afirmaciones.',
          );
          await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
          expect(await lodging()).toEqual(previous);
          expect(await mastery()).toEqual(before);
          if (step.id === 'istanbul-complaint') {
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(page.getByTestId('answer-feedback')).toContainText(
              'Escribe los hechos y acuerdos como afirmaciones.',
            );
            expect((await progress(page))?.travel.active?.token).toBe(token);
          }
          await retryStory(page, step.id, token);
          expect(await events()).toEqual(receipt);
          retry = true;
        }
        if (step.id === 'istanbul-background') {
          await click(page, 'Cronología');
          await expect(notes).toContainText('15:10');
          await expect(notes).toContainText('15:15');
          await click(page, 'Cerrar · Cronología');
          const token = (await progress(page))!.travel.active!.token;
          await field(page, step.id).fill('While unpacking my bags, I noticed a leak.');
          await click(page, 'Comprobar respuesta');
          await expect(page.getByTestId('answer-feedback')).toBeVisible();
          expect(
            (await state(page)).unifiedLearning.evidence.find((e) => e.id === token),
          ).toMatchObject({
            outcome: 'communication_only',
            targets: [{ targetId: step.exercise.skillId, dimension: 'writing' }],
          });
          await retryStory(page, step.id, token);
          retry = true;
        }
        if (
          step.id === 'istanbul-request' ||
          step.lodgingTurn === 'select' ||
          step.lodgingTurn === 'write'
        ) {
          const proposal = step.lodgingTurn === 'select',
            sending = step.lodgingTurn === 'write';
          const target = step.exercise.skillId;
          const grammar = async () =>
            getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
          const before = await grammar(),
            previous = await lodging();
          const token = (await progress(page))!.travel.active!.token;
          const wrong = proposal
            ? 'We prefer the single room here.'
            : sending
              ? final.replace('room ' + branch, 'room ' + (here ? 'nearby' : 'here'))
              : 'Could you arrange another room?';
          if (sending) {
            await click(page, 'Acuerdo confirmado');
            await expect(notes).toContainText('El recibo sigue pendiente.');
            await expect(notes).toContainText(here ? '15:45' : '15:30');
            await field(page, step.id).fill('We reported a leak.');
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe('We reported a leak.');
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(field(page, step.id)).toHaveValue('We reported a leak.');
          }
          await field(page, step.id).fill(wrong);
          await click(page, 'Comprobar respuesta');
          await expect(page.getByTestId('answer-feedback')).toBeVisible();
          const event = (await state(page)).unifiedLearning.evidence.filter((e) => e.id === token);
          expect(event).toHaveLength(1);
          expect(event[0]).toMatchObject({
            outcome: proposal || sending ? 'context_mismatch' : 'communication_only',
            targets: [{ targetId: target, dimension: 'writing' }],
          });
          expect(event[0].error).toBe(proposal ? 'room_type' : sending ? 'room_offer' : undefined);
          expect(await grammar()).toEqual(before);
          expect(await lodging()).toEqual(previous);
          await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
          await retryStory(page, step.id, token);
          retry = true;
          if (sending) {
            for (const [message, outcome] of [
              [final.replace(/Could you [^?]+\? /, ''), 'communication_only'],
              [
                final.replace(/The receipt is (still )?pending/, 'The receipt has already arrived'),
                'context_mismatch',
              ],
              [final.replace(/Could you [^?]+\?/, 'Could you cancel both nights?'), 'ungradable'],
            ]) {
              const retryToken = (await progress(page))!.travel.active!.token;
              await field(page, step.id).fill(message);
              await click(page, 'Comprobar respuesta');
              await expect(page.getByTestId('answer-feedback')).toBeVisible();
              const attempts = (await state(page)).unifiedLearning.evidence.filter(
                (e) => e.id === retryToken,
              );
              expect(attempts).toHaveLength(1);
              expect(attempts[0]).toMatchObject({
                outcome,
                independent: false,
                retry: true,
                targets:
                  outcome === 'ungradable' ? [] : [{ targetId: target, dimension: 'writing' }],
              });
              expect(attempts[0].error).toBe(
                outcome === 'context_mismatch' ? 'promise_status' : undefined,
              );
              expect(await lodging()).toEqual(previous);
              await retryStory(page, step.id, retryToken);
            }
          }
        }
        const text =
          step.lodgingTurn === 'select'
            ? step.exercise.acceptedAnswers[Number(!here)]
            : step.lodgingTurn === 'write'
              ? final
              : step.id === 'istanbul-background'
                ? 'When I noticed the leak, I was unpacking my luggage.'
                : step.id === 'istanbul-account'
                  ? 'We arrived at 15:00. At 15:10, I was unpacking my luggage when I noticed a leak. I reported it at 15:15.'
                  : step.id === 'istanbul-reason'
                    ? 'Because we booked two nights, could you arrange another room?'
                    : undefined;
        await answer(page, step, 'story', voices, confirmed ?? text, false, retry);
        if (step.lodgingTurn === 'condition') {
          expect((await lodging())?.proposal).toBe(branch);
          expect((await lodging())?.agreement).toBeUndefined();
        }
        if (step.lodgingTurn === 'accept')
          expect((await lodging())?.agreement).toMatchObject({
            branch,
            service: 'pending',
            pending: 'receipt',
            commitment: { owner: 'Deniz', by: here ? 945 : 930, status: 'promised' },
          });
      }
      const finish = page.getByTestId('story-encounter-finish');
      const next = page.getByTestId('story-choice-' + mission.id + '-continue');
      await expect(finish.or(next)).toBeVisible();
      if (await finish.isVisible()) await finish.click();
      await next.click();
    }
    await choice(page, 'istanbul-cairo-save');
    await click(page, 'Mochila');
    await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
    await click(page, 'Mochila');
    const saved = (await progress(page))!;
    expect(saved.story?.events[invitation + '-read']).toBe(true);
    expect(saved.story?.inventory['paris-istanbul-invitation']).toBeUndefined();
    expect(saved.travel.stamps.rome).toBeTruthy();
    expect(saved.travel.lodging).toMatchObject({
      written: final,
      booking: pack.story!.chapter.lodging!.booking,
      timeline: pack.story!.chapter.lodging!.timeline,
      agreement: { branch, service: 'pending' },
    });
    expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
    const events = (await state(page)).unifiedLearning.evidence.filter(
      (e) => e.materialVersion === 'rome:21' && e.activity === 'answer',
    );
    expect(events.filter((e) => e.listening && e.independent)).toHaveLength(4);
    expect(
      events.filter((e) => e.exerciseId === 'istanbul-write-' + branch && e.outcome === 'target'),
    ).toHaveLength(1);
    for (const [name, skill] of [
      ['account', 'sequence'],
      ['details-' + branch, here ? 'where' : 'modal'],
      ['reason', 'could'],
    ]) {
      const targetId = 'pattern.istanbul.' + skill;
      expect(events.find((e) => e.exerciseId === 'istanbul-' + name)).toMatchObject({
        outcome: 'target',
        independent: true,
        targets: [
          { targetId, dimension: 'writing' },
          { targetId, dimension: 'grammar_production' },
        ],
      });
    }
    expect(
      events
        .flatMap((e) => e.targets)
        .some(
          (t) =>
            t.dimension === 'grammar_production' &&
            ['pattern.istanbul.account', 'pattern.istanbul.ask'].includes(t.targetId),
        ),
    ).toBe(false);
    const received = events.filter((e) =>
      e.targets.some((t) => t.targetId === 'pattern.istanbul.receipt'),
    );
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ outcome: 'target', independent: false, retry: true });
    expect(
      getUnifiedMastery((await state(page)).unifiedLearning, 'pattern.istanbul.receipt', 'writing')
        .independentSuccesses,
    ).toBe(0);
    const xp = (await state(page)).xp;
    await hotspot(page, 'istanbul-cairo-open');
    await expect(page.getByTestId('story-choice-istanbul-cairo-save')).toHaveCount(0);
    await choice(page, 'close');
    expect((await state(page)).xp).toBe(xp);
    await page.getByTestId('story-handoff-cairo').click();
    await expect(page.getByTestId('chapter-lesson-cairo')).toBeVisible();
    await click(page, adventure);
    await hotspot(page, 'cairo-incoming');
    await expect(page.getByTestId('story-hotspot-cairo-walk-in')).toHaveCount(0);
    await choice(page, 'close');
    expect((await state(page)).chapterProgress?.cairo.story?.inventory[invitation]).toBeTruthy();
    await close(page);
    expect((await heard()).length).toBeGreaterThan(0);
    const backup = await backupRoundTrip(page);
    expect(backup.chapterProgress?.rome.travel.lodging).toEqual(saved.travel.lodging);
    expect((await progress(page))?.story?.inventory).toEqual(saved.story?.inventory);
    expect((await progress(page))?.travel.stamps).toEqual(saved.travel.stamps);
    expect((await state(page)).xp).toBe(xp);
    expect(await system()).toBe(0);
  });
