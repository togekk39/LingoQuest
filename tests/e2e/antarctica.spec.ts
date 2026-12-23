import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  voiceManifestPath,
  type B2Form,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  route,
  travelStepVocabulary,
  travelListeningItem,
  type OfflineState,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import type { Page } from '@playwright/test';
import {
  test,
  expect,
  exact,
  click,
  initialChapterTimeout,
  state,
  readyOfflineShell,
  traceVoiceMedia,
  traceUnexpectedSystemVoice,
} from './helpers';
import { explore, chapterRelease, installedChapter, openFromMap, teach } from './adventure-helpers';

const id = 'antarctica';
const now = Date.UTC(2027, 2, 7, 15);
const open = (p: Page) => openFromMap(p, '20. Antártida', id);
const adventure = 'Explorar aventura de este capítulo';
const enter = (p: Page) => click(p, adventure);
const progress = async (p: Page) => ((await state(p)) as OfflineState).chapterProgress?.antarctica;
const choice = (p: Page, key: string) => p.getByTestId('story-choice-' + key).click();
const hotspot = (p: Page, key: string) => p.getByTestId('story-hotspot-' + key).click();
const exercise = (p: Page, key: string) => p.getByTestId('exercise-' + key);
const field = (p: Page, key: string) =>
  exercise(p, key).getByRole('textbox', exact('Tu respuesta en inglés'));
type Exercise = Extract<TravelStep, { type: 'exercise' }>;
test.use({ viewport: { width: 390, height: 844 }, actionTimeout: 30000 });
test.describe.configure({ mode: 'parallel', timeout: 600000 });

async function fromCape(page: Page) {
  const cape = () => openFromMap(page, '19. Ciudad del Cabo', 'south-africa');
  await cape();
  await enter(page);
  await expect(page.getByTestId('story-hotspot-cape-walk-in')).toBeVisible();
  await page.evaluate(
    ({ ids, now }) => {
      const key = 'lq_offline_state_v1',
        data: OfflineState = JSON.parse(localStorage.getItem(key)!);
      const { story } = data.chapterProgress!['south-africa'];
      story!.events['cape-antarctica-invitation-read'] = true;
      story!.inventory['cape-antarctica-invitation'] = { used: false };
      data.travel!.stamps = Object.fromEntries(ids.map((x) => [x, new Date(now).toISOString()]));
      data.travel!.completed.hello = new Date(now).toISOString();
      localStorage.setItem(key, JSON.stringify(data));
    },
    { ids: route.slice(0, 19).map((r) => r.id), now },
  );
  await page.reload();
  await cape();
  await enter(page);
  await page.getByTestId('story-handoff-antarctica').click();
  await expect(page.getByTestId('chapter-lesson-antarctica')).toBeVisible({
    timeout: initialChapterTimeout,
  });
}
async function respond(page: Page, step: Exercise, text: string) {
  const e = step.exercise;
  if (e.options)
    await exercise(page, step.id)
      .getByRole('radio', exact(e.options.find((o) => o.id === e.correctOptionId)!.text))
      .click();
  else await field(page, step.id).fill(text);
  await click(page, e.ungradable ? 'Revisar mi respuesta' : 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
}
async function listen(page: Page, step: Exercise, voices: VoicePackManifest) {
  const item = travelListeningItem(id, step.id, step.audio!);
  const asset = findVoiceAsset(voices, id, {
    assessment: true,
    phrase: item.phrase,
    context: item.context,
  })!;
  await click(page, 'Escuchar el mensaje');
  await expect
    .poll(async () => (await progress(page))?.travel.active?.listening, { timeout: 70000 })
    .toMatchObject({
      activityId: step.id,
      digest: asset.asset.sha256,
      mode: 'independent',
      revision: 3,
    });
}
async function ending(page: Page, ship: boolean) {
  await choice(page, ship ? 'ice-deck-memory' : 'ice-shore-memory');
  if (!ship) {
    await click(page, 'Elegir un destino que completé');
    await page
      .getByTestId('story-dialogue-ice-memory')
      .getByRole('button', exact('Ciudad del Cabo'))
      .click();
    await choice(page, 'ice-intro');
    await choice(page, 'ice-listen');
    await page
      .getByRole('textbox', exact('Mensaje para mi yo de antes'))
      .fill('I can give a briefing now.');
    await click(page, 'Guardar solo en este dispositivo');
    await expect(page.getByText('Mensaje guardado en este dispositivo.')).toBeVisible();
  } else await choice(page, 'ice-present');
  await choice(page, 'ice-skip');
  await choice(page, 'ice-finish');
  const finish = page.getByTestId('world-finish');
  await expect(finish).toContainText((ship ? '1' : '20') + ' de 20 destinos completados');
  await expect(finish).not.toContainText('Objetivo interno alcanzado');
}
for (const ship of [false, true])
  test(
    'Antarctica · ' + (ship ? 'B · recovery and onboard' : 'A · revised visit and journey finale'),
    async ({ page, context, request }) => {
      if (ship) await page.setViewportSize({ width: 360, height: 740 });
      await page.clock.setFixedTime(now);
      const { pack, voices, entry } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const heard = await traceVoiceMedia(page);
      const system = await traceUnexpectedSystemVoice(page);
      if (ship) {
        const old = await chapterRelease(id, request, '/chapter-packs/catalog-v56.json');
        const catalog = '**/chapter-packs/' + CHAPTER_CATALOG_FILE;
        await context.route(catalog, (r) => r.fulfill({ json: old.catalog }));
        await explore(page);
        await open(page);
        await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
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
        await context.unroute('**' + manifest);
        await context.setOffline(false);
        await page.reload();
        await expect
          .poll(() => installedChapter(page, id), { timeout: initialChapterTimeout })
          .toEqual({ core: 7, voice: 3 });
      } else {
        await explore(page);
        await fromCape(page);
      }
      await readyOfflineShell(page, context);
      await page.reload();
      await open(page);
      await enter(page);
      if (!ship) {
        await hotspot(page, 'ice-invite');
        await choice(page, 'close');
      }
      for (const m of missions) {
        await hotspot(page, m.id + '-open');
        await choice(page, m.id + '-start');
        for (const s of m.steps) {
          if (await teach(page, m, s)) continue;
          if (s.type !== 'exercise') throw Error(s.id);
          if (s.audio) await listen(page, s, voices);
          let text =
            s.exercise.acceptedAnswers[
              Number(
                ship &&
                  [
                    'antarctica-plan',
                    'antarctica-reply',
                    'antarctica-update',
                    'antarctica-outcome',
                    'antarctica-revision',
                  ].includes(s.id),
              )
            ];
          if (ship && s.id === 'antarctica-outcome') {
            await expect(page.getByRole('button', exact('Plan the revised visit.'))).toBeDisabled();
            await respond(page, s, 'Plan the revised visit.');
            await expect(page.getByTestId('answer-feedback')).toContainText('Sin confirmación');
            await click(page, 'Intentar otra vez');
          }
          if (s.id === 'antarctica-report-final-journal-free') {
            const first =
              'On March sixth the field team reported snow. Sam recommended a delay. Inez asked for an update.';
            await field(page, s.id).fill(first);
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe(first);
            if (!ship) {
              await page.reload();
              await open(page);
              await enter(page);
              await expect(field(page, s.id)).toHaveValue(first);
              await expect(page.getByTestId('expedition-log')).toContainText('Visita autorizada');
            }
            text =
              first +
              '\n\n' +
              (ship
                ? 'The guide has not confirmed the route. We will meet on board at noon.'
                : 'The guide cleared the route on March seventh. We will visit at noon and keep the ship as a backup.');
          }
          await respond(page, s, text);
          if (!ship && s.storyReplies) {
            const evidence = (await state(page)).unifiedLearning.evidence.findLast(
              (e) => e.exerciseId === s.exercise.id && e.activity === 'answer',
            );
            expect(evidence).toMatchObject({
              outcome: 'target',
              independent: false,
              aids: expect.arrayContaining(['answer_shown']),
            });
          }
          if (s.id === 'antarctica-outcome') {
            const line = s.storyReplies![Number(ship)].line.en;
            const reply = page.getByTestId('travel-story-reply');
            await expect(reply).toContainText(line);
            const clip = findVoiceAsset(voices, id, {
              phrase: line,
              characterId: ship ? 'luz' : 'sam',
              purpose: 'npc-reply',
              context: s.id,
            })!;
            await reply.getByRole('button', exact('Escuchar frase')).click();
            await expect.poll(heard, { timeout: 25000 }).toContain(clip.asset.sha256);
          }
          await click(page, 'Seguir la historia');
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-dialogue-' + m.id + '-finished');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        if (m !== missions.at(-1)) await choice(page, m.id + '-continue');
      }
      await click(page, 'Evaluarme después');
      await choice(page, ship ? 'ice-end-ship' : 'ice-end-visit');
      const scene = ship ? 'ice-deck' : 'ice-shore';
      const farewell = pack.story!.adventure.dialogues.find((d) => d.id === scene)!;
      const clip = findVoiceAsset(voices, id, {
        phrase: farewell.line!.en,
        characterId: 'sam',
        purpose: 'story-dialogue',
        context: scene,
      })!;
      await page
        .getByTestId('story-dialogue-' + scene)
        .getByRole('button', exact('Escuchar frase'))
        .click();
      await expect.poll(heard, { timeout: 25000 }).toContain(clip.asset.sha256);
      await ending(page, ship);
      const saved = (await progress(page))!;
      expect(saved.travel.expedition).toMatchObject({
        update: ship ? 'pending' : 'cleared',
        outcome: ship ? 'onboard' : 'visit',
      });
      expect(saved.b2Exit?.attempts ?? []).toEqual([]);
      if (ship) {
        const xp = (await state(page)).xp;
        await page.reload();
        await open(page);
        await enter(page);
        await choice(page, 'ice-replay-ship');
        await ending(page, true);
        expect((await state(page)).xp).toBe(xp);
      }
      await click(page, 'Volver al mapa');
      await expect(page.getByTestId('world-atlas')).toBeVisible();
      expect(await system()).toBe(0);
    },
  );

async function grids(page: Page, form: B2Form, key: string) {
  for (const [i, q] of [...form.listening, ...form.information].entries()) {
    const group = page.getByTestId('b2-' + (i < 5 ? 'listening' : 'reading') + '-' + (i % 5));
    await group.getByRole('button', exact(q.options[Number(key[i])])).click();
  }
}
test('Antarctica · Study and independent exit offline', async ({ page, context, request }) => {
  await page.clock.setFixedTime(now);
  const system = await traceUnexpectedSystemVoice(page);
  const { pack, voices } = await chapterRelease(id, request);
  const chapter = pack.story!.chapter;
  const missions = chapter.missions as unknown as TravelMission[];
  const [first, second] = chapter.b2Forms!;
  await explore(page);
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, 'Practicar las misiones de la Antártida');
  await expect(page.getByTestId('chapter-lesson-antarctica')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  // Preload only teaching receipts and a separate Story decision. Precarga solo la enseñanza y una decisión independiente de Historia.
  const receipts = missions.flatMap((m) =>
    m.steps.flatMap((s) =>
      s.type === 'teach'
        ? [
            {
              id: 'fixture-' + s.id,
              source: 'study' as const,
              materialId: m.objectiveId!,
              materialVersion: 'antarctica:7',
              exerciseId: s.id,
              contextId: s.id,
              timestamp: now - 1,
              format: 'instruction' as const,
              activity: 'introduced' as const,
              independent: false,
              retry: false,
              targets: [],
              aids: [],
              teaches: [
                ...s.instruction!.references!,
                ...travelStepVocabulary(m, s).flatMap((w) => w.teaches ?? []),
              ],
            },
          ]
        : [],
    ),
  );
  await page.evaluate((receipts) => {
    const k = 'lq_offline_state_v1';
    const data: OfflineState = JSON.parse(localStorage.getItem(k)!);
    (data.chapterProgress ??= {}).antarctica = {
      travel: { completed: {}, stamps: {}, expedition: { plan: 'visit' } },
    };
    data.unifiedLearning.evidence.push(...receipts);
    localStorage.setItem(k, JSON.stringify(data));
  }, receipts);
  const before = (await progress(page))!.travel;
  await page.reload();
  await open(page);
  await click(page, 'Practicar las misiones');
  await click(page, missions[4].title);
  await teach(page, missions[4], missions[4].steps[0]);
  await expect
    .poll(async () => (await progress(page))?.study?.active?.expedition?.outcome)
    .toBe('onboard');
  await click(page, 'Cerrar y volver');
  await page.reload();
  await open(page);
  await click(page, 'Ver mi evaluación B2');
  await click(page, 'Empezar la evaluación B2');
  const form = page.getByTestId('b2-form');
  await expect(form).not.toContainText(first.partner);
  await click(page, 'Ver transcripción y pasar la escucha a práctica');
  await expect(form).toContainText(first.audio[0]);
  await grids(page, first, '1202101201');
  const writing = page.getByRole('textbox', exact('Informe para el equipo'));
  await writing.fill('We should offer two sittings.');
  await click(page, 'Guardar y pausar');
  await expect(form).toHaveCount(0);
  await page.reload();
  await open(page);
  await click(page, 'Ver mi evaluación B2');
  await expect(writing).toHaveValue('We should offer two sittings.');
  await expect(form).toContainText('Escucha con apoyo');
  await click(page, 'Entregar y pasar a la conversación');
  await click(page, 'Finalizar sin evaluación externa');
  const result = page.getByTestId('b2-result-0');
  await expect(result).toContainText('Escucha · Pendiente de revisión');
  await expect(result).toContainText('Escritura · Pendiente de revisión');
  for (const s of ['Escucha', 'Escritura', 'Producción oral', 'Interacción y mediación'])
    await click(page, 'Ya practiqué · ' + s);
  await expect(result.getByRole('button', { name: /Ya practiqué/ })).toHaveCount(0);
  await page.clock.setFixedTime(now + 8 * 86400000);
  await page.reload();
  await open(page);
  await click(page, 'Ver mi evaluación B2');
  await click(page, 'Empezar la versión alternativa');
  await expect(form).toContainText(second.setting);
  await expect(form).not.toContainText(second.partner);
  await click(page, 'Escuchar el informe completo');
  await expect(form).toContainText('6 de 6 partes escuchadas', { timeout: 240000 });
  const digests = second.audio.map(
    (phrase, i) =>
      findVoiceAsset(voices, id, {
        assessment: true,
        phrase,
        context: travelListeningItem(id, second.id + '-' + i, phrase).context,
      })!.asset.sha256,
  );
  expect((await progress(page))!.b2Exit!.active!.recordings.map((r) => r.playback.digest)).toEqual(
    digests,
  );
  await grids(page, second, '2010220120');
  await writing.fill(
    'The gallery memo supersedes the proposal. Display drawings on wall panels. Although some teams would wait, all teams can show sketches. Delivery remains uncertain.\n\nVisitors, please join us Friday at noon for a discussion.',
  );
  await click(page, 'Entregar y pasar a la conversación');
  await expect(form).not.toContainText(second.partner);
  await click(page, 'Ya presenté mi propuesta inicial');
  await click(page, 'Vista privada de la otra persona');
  await expect(form).toContainText(second.partner);
  await click(page, 'Ocultar instrucciones privadas');
  await click(page, 'Abrir rúbrica para quien evalúa');
  await page.getByRole('textbox', exact('Código de quien evalúa')).fill('synthetic-only');
  for (const [s, key] of [
    ['Escritura', 'writing'],
    ['Producción oral', 'explanation'],
    ['Interacción y mediación', 'interaction'],
  ]) {
    await click(page, 'Observé sin ayuda · ' + s);
    await page.getByRole('button', exact('Cumplió todas las condiciones')).last().click();
    for (let i = 0; i < 4; i++)
      await page
        .getByTestId('b2-' + key + '-' + i)
        .getByRole('button', exact('2'))
        .click();
    await page
      .getByRole('textbox', exact('Evidencia observada · ' + s))
      .fill('Observación simulada para la prueba de software.');
  }
  await click(page, 'Confirmo mi capacitación y la observación independiente');
  await expect(page.getByTestId('b2-result-1')).toContainText(
    'Objetivo interno alcanzado en las cinco habilidades',
  );
  const after = (await progress(page))!;
  expect(after.b2Exit!.attempts).toHaveLength(2);
  expect(after.travel).toEqual(before);
  await result.getByRole('button', exact('Borrar trabajo de este intento')).click();
  await click(page, 'Confirmar borrado local');
  await expect(result).toContainText('Trabajo eliminado');
  await expect(result).toContainText('Lectura · Pendiente de revisión');
  await expect(page.getByTestId('b2-result-1')).toContainText(
    'Objetivo interno alcanzado en las cinco habilidades',
  );
  expect(await system()).toBe(0);
});
