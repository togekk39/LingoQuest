import {
  CHAPTER_CATALOG_FILE,
  voiceManifestPath,
  findVoiceAsset,
  type VoicePackManifest,
  type ExitForm,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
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

const id = 'toronto';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '9. Toronto', id);
const progress = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.toronto;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const london = 'toronto-london-invitation';
const ms = 86_400_000;
type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice] of [
  [7, 3],
  [8, 4],
])
  test(`Toronto retains Core 6 and Voice 2 offline on interruption, then activates verified ${core}/${voice} together`, async ({
    page,
    request,
    context,
  }) => {
    test.setTimeout(240_000);
    const old = await chapterRelease(id, request, '/chapter-packs/catalog-v26.json');
    const current = await chapterRelease(
      id,
      request,
      core === 7 ? '/chapter-packs/catalog-v27.json' : undefined,
    );
    const heard = await traceVoiceMedia(page);
    const system = await traceUnexpectedSystemVoice(page);
    const catalog = '**/chapter-packs/' + CHAPTER_CATALOG_FILE;
    const manifest = '/chapter-packs/' + voiceManifestPath(current.entry.voicePack!);
    const installation = () => installedChapter(page, id);
    await context.route(catalog, (r) => r.fulfill({ json: old.catalog }));
    await explore(page);
    await chapter(page);
    const card = page.getByTestId('chapter-lesson-toronto');
    expect(await installation()).toEqual({ core: 6, voice: 2 });
    const q = old.pack.lesson.question;
    await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
    await card.getByRole('button', exact('Comprobar respuesta')).click();
    await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
    const receipt = (await state(page)).unifiedLearning.evidence.find(
      (e) => e.exerciseId === 'published.toronto.card-1.question' && e.activity === 'answer',
    );
    expect(receipt).toMatchObject({
      materialVersion: 'toronto:6',
      independent: false,
      outcome: 'target',
    });
    await context.unroute(catalog);
    if (core === 7) await context.route(catalog, (r) => r.fulfill({ json: current.catalog }));
    await context.route('**' + manifest, (r) => r.abort('failed'));
    const failed = page.waitForEvent(
      'requestfailed',
      (r) => new URL(r.url()).pathname === manifest,
    );
    await page.reload();
    await failed;
    await readyOfflineShell(page, context);
    await chapter(page);
    expect(await installation()).toEqual({ core: 6, voice: 2 });
    await expect(page.getByRole('button', exact(adventure))).toHaveCount(0);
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
    await expect.poll(installation, { timeout: initialChapterTimeout }).toEqual({ core, voice });
    await readyOfflineShell(page, context);
    await page.reload();
    await chapter(page);
    await expect(page.getByRole('button', exact(adventure))).toBeVisible();
    await play();
    expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
    expect((await progress(page))?.travel.stamps.toronto).toBeUndefined();
  });

test('Toronto direct Study repairs a wrong resource and confirms independently offline', async ({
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
  await click(page, 'Practicar las misiones de Toronto');
  await expect(page.getByTestId('chapter-lesson-toronto')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'toronto-ask-equipment') break;
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  const target = 'pattern.toronto.available';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'writing');
  const input = field(page, 'toronto-ask-equipment');
  await input.fill('Is there any equipment in Room D?');
  await input.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const saved = await progress(page);
  expect(saved?.study?.active?.result).toMatchObject({
    correct: false,
    errorType: 'toronto_facilities',
  });
  expect(saved?.travel.active).toBeUndefined();
  expect(saved?.story).toBeUndefined();
  const pending = { pendingErrors: ['toronto_facilities'], independentSuccesses: 0 };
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
  const base = 'toronto-ask-equipment-';
  for (const [stage, text] of [
    ['guided', 'Is there equipment available in Room C?'],
    ['confirm', 'Could you tell me if there is any equipment in Room A?'],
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
      targets: [{ targetId: target, dimension: 'writing' }],
    });
});

async function answer(
  page: Page,
  step: Exercise,
  source: 'story' | 'study',
  voices?: VoicePackManifest,
) {
  const checkpoint = async () => {
    const chapter = await progress(page);
    return (source === 'story' ? chapter?.travel : chapter?.study)?.active;
  };
  const item = page.getByTestId('exercise-' + step.id);
  await expect(item).toBeVisible();
  const token = (await checkpoint())?.token;
  if (step.audio) {
    await click(page, step.listeningButton!);
    await expect
      .poll(async () => (await checkpoint())?.listening?.activityId, { timeout: 30_000 })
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
    const custom: Record<string, string> = {
      'toronto-surname': 'M U N with a tilde O zed',
      'toronto-request': 'I’d like to reschedule booking T42 to 10:00 a.m. because I work.',
      'toronto-confirm-booking': 'I confirm booking T42 for 11:00 a.m. The fee is CAD 5.',
      'toronto-schedule': 'We’re meeting Sam at 14:00 and still meeting Luz at 15:00.',
      'toronto-reply':
        "Hi Taylor, I work, so I can't come at six p.m. Seven p.m. works for me. Thanks!",
      'toronto-exchange': 'Could I exchange the bag for a blue one on Friday, please?',
    };
    if (step.exercise.spelling) {
      await page.getByRole('button', { name: /^(Cambiar mi nombre|Escribir mi nombre)$/ }).click();
      await page.getByRole('textbox', exact('Tu nombre')).fill('Muñoz');
      await click(page, 'Guardar nombre');
    }
    const input = field(page, step.id);
    await input.fill(custom[step.id] ?? step.exercise.acceptedAnswers[0]);
    await input.press('Enter');
  }
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const evidence = (await state(page)).unifiedLearning.evidence.find((e) => e.id === token);
  expect(evidence, step.id).toMatchObject({
    source,
    outcome: 'target',
    independent: !step.exercise.learning?.guided,
  });
  await click(page, 'Seguir la historia');
}

async function transfer(page: Page, form: ExitForm, index: number, voices: VoicePackManifest) {
  if (index !== 1) await click(page, 'Ver mi evaluación A2');
  await click(page, 'Iniciar prueba independiente');
  const open = async () => (await progress(page))!.bandExit!;
  const expected = findVoiceAsset(voices, id, {
    assessment: true,
    phrase: form.audio,
    context: travelListeningItem(id, form.id, form.audio).context,
  })!;
  await expect(page.getByTestId('exit-form')).toContainText(form.setting);
  await click(page, 'Escuchar el aviso');
  await expect
    .poll(async () => (await open()).active?.playback?.digest, { timeout: 40_000 })
    .toBe(expected.asset.sha256);
  for (const q of [...form.listening, ...form.information]) {
    const row = page.getByText(new RegExp(q.prompt.replace(/[?]/g, '\\?') + '$')).locator('..');
    const option = index === 0 && q === form.information[0] ? (q.correct + 1) % 3 : q.correct;
    await row.getByRole('button', exact(q.options[option])).click();
  }
  const message =
    index === 1
      ? 'Please change ticket F28 to one adult and one child. My daughter is eight and travels free with me. Could we take the Bay Street boat on Tuesday at 10 a.m. at no extra cost?'
      : index
        ? 'Ren, I corrected the order to two adult bikes. Meet me at the shop at four on Sunday. We both need photo ID.'
        : 'Jo, I corrected the booking to four people. We’re meeting in the garden room on Wednesday from eleven to twelve. Bring your library card.';
  const input = page.getByRole('textbox', exact('Mensaje independiente'));
  await input.fill(message);
  if (!index) {
    await expect.poll(async () => (await open()).active?.writing).toBe(message);
    const before = (await open()).active!;
    await click(page, 'Pausar evaluación');
    await page.reload();
    await chapter(page);
    await click(page, 'Ver mi evaluación A2');
    await expect(input).toHaveValue(message);
    expect((await open()).active).toEqual(before);
  }
  await click(page, 'Entregar respuestas y pasar a la parte oral');
  await expect(input).toHaveCount(0);
  await click(page, 'Tengo un evaluador capacitado');
  await page.getByRole('textbox', exact('Código del evaluador')).fill('simulated-observer');
  for (const [i, key] of (['interaction', 'explanation', 'writing'] as const).entries()) {
    const label = ['Conversación', 'Explicación oral', 'Mensaje escrito'][i];
    await click(page, 'Evaluar · ' + label);
    for (const detail of form[key].conditions) await click(page, '○ ' + detail);
    for (const [j, dimension] of [
      'Cumplimiento de la tarea',
      'Claridad',
      'Control del lenguaje',
      'Organización o interacción',
    ].entries()) {
      await page.getByRole('radio', exact(label + ' · ' + dimension + ' · ' + (j ? 1 : 2))).click();
    }
  }
  await click(page, 'Confirmo que observé las tareas sin ayuda');
  await expect(page.getByTestId('exit-result')).toContainText(
    index ? 'Prueba superada' : 'Resultado de la prueba',
  );
  const results = await open();
  expect(results.attempts[index]).toMatchObject({
    passed: index > 0,
    stage: index === 2 ? 'delayed' : 'initial',
    formId: form.id,
    writing: message,
    interactionScore: 'passed',
    explanationScore: 'passed',
    writingScore: 'passed',
    listeningScore: 'passed',
    readingScore: index ? 'passed' : 'missed',
  });
  expect(new Set(results.attempts.map((a) => a.formId)).size).toBe(index + 1);
  expect(new Set(results.attempts.map((a) => a.digest)).size).toBe(index + 1);
  if (!index) {
    await expect(page.getByTestId('exit-repair')).toContainText('Refuerzo');
    await expect(page.getByRole('button', exact('Iniciar prueba independiente'))).toHaveCount(0);
    expect(results.attempts[0].needs).toEqual(['reading']);
    await click(page, 'Practiqué · Lectura');
    await expect.poll(async () => (await open()).attempts[0].repaired).toEqual(['reading']);
  } else if (index === 1) {
    expect(results.due).toBe(new Date(results.attempts[1].finishedAt + 7 * ms).toISOString());
    await expect(page.getByText(/^Próxima prueba/)).toBeVisible();
    await expect(page.getByRole('button', exact('Iniciar prueba independiente'))).toHaveCount(0);
    await page.clock.setFixedTime(new Date(results.attempts[1].finishedAt + 7 * ms + 1000));
    await page.reload();
    await chapter(page);
  } else
    await expect(page.getByText('Meta de aprendizaje A2 lograda', { exact: true })).toBeVisible();
}

test('Toronto offline Story resumes, saves London once and repairs a failed exit and passes fresh initial and delayed forms at 390 × 844', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(720_000);
  const { pack, voices } = await chapterRelease(id, request);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  expect(missions.map((m) => m.id)).toEqual([
    'toronto-exist',
    'toronto-rules',
    'toronto-book',
    'toronto-arrangement',
    'toronto-invite',
  ]);
  const heard = await traceVoiceMedia(page);
  const system = await traceUnexpectedSystemVoice(page);
  await explore(page);
  await openFromMap(page, '10. Londres', 'london');
  await close(page);
  await chapter(page);
  await readyOfflineShell(page, context);
  await page.reload();
  await chapter(page);
  await click(page, adventure);
  await hotspot(page, 'toronto-walk-in');
  await choice(page, 'close');
  for (const mission of missions) {
    await hotspot(page, mission.id + '-object');
    await choice(page, 'close');
    await hotspot(page, mission.id + '-open');
    await choice(page, mission.id + '-start');
    for (const step of mission.steps) {
      if (await teach(page, mission, step)) continue;
      if (step.type !== 'exercise') throw Error(step.id);
      if (step.id === 'toronto-ask-equipment') {
        const box = field(page, step.id);
        await expect(
          page.getByText('Yes, there is equipment in Room B.', { exact: true }),
        ).toHaveCount(0);
        await box.fill('Is there any equipment');
        await expect
          .poll(async () => (await progress(page))?.travel.active?.answer.text)
          .toBe('Is there any equipment');
        await close(page);
        await page.reload();
        await chapter(page);
        await click(page, adventure);
        await expect(box).toHaveValue('Is there any equipment');
      }
      await answer(page, step, 'story', voices);
    }
    const finish = page.getByTestId('story-encounter-finish');
    const next = page.getByTestId('story-choice-' + mission.id + '-continue');
    await expect(finish.or(next)).toBeVisible();
    if (await finish.isVisible()) await finish.click();
    await next.click();
  }
  await choice(page, 'toronto-london-save');
  await click(page, 'Mochila');
  await expect(page.getByTestId('story-inventory-' + london)).toBeVisible();
  await click(page, 'Mochila');
  const saved = (await progress(page))!;
  expect(saved.story?.events[london + '-read']).toBe(true);
  expect(saved.story?.inventory['hong-kong-toronto-invitation']).toBeUndefined();
  expect(saved.travel.stamps.toronto).toBeTruthy();
  expect(saved.travel.agreements?.['toronto-book']).toMatchObject({
    time: '11:00',
    feeCAD: 5,
    refundCAD: 0,
  });
  expect(saved.travel.agreements?.['toronto-arrangement']).toMatchObject({
    person: 'Sam',
    time: '14:00',
    fixedPerson: 'Luz',
    fixedTime: '15:00',
  });
  expect(saved.bandExit?.attempts ?? []).toHaveLength(0);
  expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
  const xp = (await state(page)).xp;
  await hotspot(page, 'toronto-london-open');
  await expect(page.getByTestId('story-choice-toronto-london-save')).toHaveCount(0);
  await choice(page, 'close');
  expect((await state(page)).xp).toBe(xp);
  await page.getByTestId('story-handoff-london').click();
  await expect(page.getByTestId('chapter-lesson-london')).toBeVisible();
  await click(page, adventure);
  await hotspot(page, 'london-incoming');
  await choice(page, 'close');
  const arrival = (await state(page)).chapterProgress!.london;
  expect(arrival.story?.inventory[london]).toEqual({ used: false });
  expect(arrival.story?.events[london + '-read']).toBe(true);
  expect(arrival.travel.completed).toEqual({});
  await close(page);
  await chapter(page);
  const receipts = (await state(page)).unifiedLearning.evidence.filter(
    (e) => e.materialVersion === 'toronto:8',
  );
  expect(
    receipts.filter((e) => e.activity === 'answer' && e.independent && e.listening),
  ).toHaveLength(6);
  expect(
    receipts.some((e) => e.independent && e.targets.some((t) => t.dimension === 'speaking')),
  ).toBe(false);
  const forms = pack.story!.chapter.exitForms!;
  for (const [i, form] of [forms[0], forms[2], forms[1]].entries())
    await transfer(page, form, i, voices);
  const history = (await progress(page))!.bandExit!.attempts;
  expect(history[2].startedAt - history[1].finishedAt).toBeGreaterThanOrEqual(7 * ms);
  expect(saved.travel.agreements?.['toronto-invite']).toMatchObject({ time: '19:00' });
  expect((await progress(page))?.story?.inventory).toEqual(saved.story?.inventory);
  expect(await system()).toBe(0);
  expect((await heard()).length).toBeGreaterThan(0);
  const historyBeforeLondon = (await progress(page))!.bandExit;
  await page.reload();
  await openFromMap(page, '10. Londres', 'london');
  await click(page, adventure);
  await hotspot(page, 'london-incoming');
  await choice(page, 'close');
  expect((await progress(page))!.bandExit).toEqual(historyBeforeLondon);
  expect(await system()).toBe(0);
});
