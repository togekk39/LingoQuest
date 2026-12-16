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

const id = 'paris';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '11. París', id);
const progress = async (page: Page) => ((await state(page)) as OfflineState).chapterProgress?.paris;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'paris-istanbul-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [6, 2, 30],
  [7, 3, 31],
])
  test(
    'Paris keeps ' +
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
      const card = page.getByTestId('chapter-lesson-paris');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.paris.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'paris:6',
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
      expect((await progress(page))?.travel.stamps.paris).toBeUndefined();
    },
  );

test('Paris direct Study repairs a relative pronoun error and confirms independently offline', async ({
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
  await click(page, 'Practicar las misiones de París');
  await expect(page.getByTestId('chapter-lesson-paris')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await click(page, mission.title);
  for (const step of mission.steps) {
    if (step.id === 'paris-artists') break;
    if (step.type === 'teach' && step.vocabularyTerms?.includes('exhibit')) {
      await expect(
        page.getByTestId('illustrated-vocabulary').getByText('exposición', { exact: true }),
      ).toHaveCount(1);
    }
    if (await teach(page, mission, step)) continue;
    if (step.type !== 'exercise') throw Error(step.id);
    await answer(page, step, 'study');
  }
  const target = 'pattern.paris.people';
  const mastery = async () =>
    getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
  const input = field(page, 'paris-artists');
  await input.fill('Artists which carve wood.');
  await input.press('Enter');
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const saved = await progress(page);
  expect(saved?.study?.active?.result).toMatchObject({
    correct: false,
    errorType: 'relative_pronoun',
  });
  expect(saved?.travel.active).toBeUndefined();
  expect(saved?.story).toBeUndefined();
  const pending = { pendingErrors: ['relative_pronoun'], independentSuccesses: 0 };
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
  const base = 'paris-artists-';
  for (const [stage, text] of [
    ['guided', 'Artists who paint portraits.'],
    ['confirm', 'Musicians who play jazz.'],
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
    'Paris offline Story at 390 × 844 saves ' +
      (branch
        ? 'an individual gallery visit and group photos'
        : 'an individual photo visit and group workshop') +
      ' through Istanbul',
    async ({ page, context, request }) => {
      test.setTimeout(480_000);
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];

      const heard = await traceVoiceMedia(page);
      const system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '12. Estambul', 'rome');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'paris-walk-in');
      await choice(page, 'close');
      const notes = page.getByTestId('visit-notes');
      const visit = async () => (await progress(page))?.travel.visit;
      const finalText = branch
        ? 'Luz prefers the workshop and Sam prefers the photo exhibit. The workshop is the one which teaches printing. I recommended the sculpture gallery for Alex because he can meet the artists and it features wood sculptures. We chose the photo exhibit. We’ll skip the interactive workshop. We’ll meet at ten thirty-five.'
        : 'Sam prefers the photo exhibit and Luz prefers the workshop. The photo exhibit is the one that shows everyday life. I recommended the photo exhibit for Nina because she likes old photos and it shows everyday life. We agreed on the workshop. We will skip the photo exhibit. We will meet at 10:40.';
      const inputs: Record<string, string> = {
        'paris-guess': branch
          ? 'I mean the workshop which teaches printing.'
          : 'An exhibition which shows historical photos.',
        'paris-artists': branch ? 'The artists who carve wood.' : 'Artists that work with wood.',
        'paris-object': 'The exhibit which Nina likes.',
        'paris-recommend': branch
          ? 'Alex, I’d recommend visiting the sculpture gallery because you can meet the artists and it features wooden sculptures.'
          : 'For Nina, I’d recommend visiting the photography exhibit because she likes historical photographs and it shows daily life.',
        'paris-follow': branch ? 'It finishes at ten thirty-five.' : 'It ends at half past ten.',
        'paris-propose': branch
          ? 'Luz, I understand why you prefer the workshop, but I prefer the photo exhibit because it shows history.'
          : 'Sam, I understand your point. However, I prefer the interactive workshop because we can make prints.',
        'paris-confirm': branch
          ? 'We chose the photo exhibit. We’ll be back at 10:35.'
          : 'We agreed on the workshop. We will return at ten forty.',
        'paris-send': finalText,
        'paris-club-message':
          'We prefer different topics. The music episode is short, so we agreed to play it today. We will discuss it after class.',
      };
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        for (const step of mission.steps) {
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          if (step.visitTurn === 'ask') {
            await expect(notes).toContainText('Nina · Por preguntar');
            await expect(notes).toContainText('Alex · Por preguntar');
            await click(page, 'Consultar folleto');
            await expect(notes).toContainText('Solo escaleras');
            await click(page, 'Cerrar folleto');
            await answer(page, step, 'story', voices, 'When does the workshop start?', true);
            expect((await visit())?.interests).toEqual({});
            const first = branch ? 'Alex' : 'Nina';
            await answer(
              page,
              step,
              'story',
              voices,
              first + ', what are you interested in?',
              true,
            );
            expect(Object.keys((await visit())!.interests)).toEqual([first]);
            expect((await visit())?.access).toBeUndefined();
            const box = field(page, step.id);
            await box.fill('Do we need');
            await expect
              .poll(async () => (await progress(page))?.travel.active?.answer.text)
              .toBe('Do we need');
            await close(page);
            await page.reload();
            await chapter(page);
            await click(page, adventure);
            await expect(box).toHaveValue('Do we need');
            expect((await visit())?.asked).toEqual([first]);
            await answer(page, step, 'story', voices, 'Do we need step-free access?', true);
            await answer(
              page,
              step,
              'story',
              voices,
              branch ? 'What do you like, Nina?' : 'Alex, what do you prefer?',
              true,
            );
            await answer(page, step, 'story', voices, 'When do we need to be back?');
            continue;
          }
          let retry = false;
          if (step.visitTurn === 'artists') {
            const token = (await progress(page))!.travel.active!.token;
            const grammar = async () =>
              getUnifiedMastery(
                (await state(page)).unifiedLearning,
                step.exercise.skillId,
                'grammar_production',
              );
            const before = await grammar();
            await field(page, step.id).fill('Artists work with wood.');
            await click(page, 'Comprobar respuesta');
            const feedback = page.getByTestId('answer-feedback');
            await expect(feedback).toContainText('Lograste comunicarte');
            await expect(feedback).toContainText('La pista se entiende.');
            await expect(feedback).toContainText('who o that');
            await expect(page.getByTestId('travel-story-reply')).toHaveCount(0);
            await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
            const entries = (await state(page)).unifiedLearning.evidence.filter(
              (e) => e.id === token,
            );
            expect(entries).toHaveLength(1);
            expect(entries[0]).toMatchObject({
              outcome: 'communication_only',
              targets: [{ targetId: step.exercise.skillId, dimension: 'writing' }],
            });
            expect(entries[0].error).toBeUndefined();
            expect(await grammar()).toEqual(before);
            expect((await visit())?.guesses).toEqual([branch ? 'workshop' : 'photos']);
            await click(page, 'Intentar otra vez');
            retry = true;
          }
          if (step.visitTurn === 'recommend' || step.visitTurn === 'send') {
            const token = (await progress(page))!.travel.active!.token;
            const wrong =
              step.visitTurn === 'send'
                ? step.exercise.acceptedAnswers[branch ? 3 : 0]
                : branch
                  ? 'I recommend visiting the photo exhibit for Alex because it shows old photos and everyday life.'
                  : 'For Nina, you should visit the photo exhibit because it shows old photos and everyday life.';
            await field(page, step.id).fill(wrong);
            await click(page, 'Comprobar respuesta');
            await expect(page.getByTestId('answer-feedback')).toBeVisible();
            const e = (await state(page)).unifiedLearning.evidence.find((e) => e.id === token);
            expect(e?.targets.map((t) => t.dimension)).toEqual(['writing']);
            if (step.visitTurn === 'recommend') {
              expect(e?.outcome).toBe(branch ? 'incorrect' : 'communication_only');
              expect(e?.error).toBe(branch ? 'visitor_match' : undefined);
              expect((await visit())?.original).toBeUndefined();
            } else {
              expect(e?.error).toBe('visit_summary');
              expect((await visit())?.sent).toBeUndefined();
            }
            await click(page, 'Intentar otra vez');
            retry = true;
          }
          await answer(page, step, 'story', voices, inputs[step.id], false, retry);
          if (step.visitTurn === 'artists')
            expect((await visit())?.guesses).toEqual([branch ? 'workshop' : 'photos', 'carving']);
          if (step.visitTurn === 'recommend')
            expect((await visit())?.original).toMatchObject({
              visitor: branch ? 'Alex' : 'Nina',
              activity: branch ? 'carving' : 'photos',
              message: inputs[step.id],
            });
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-choice-' + mission.id + '-continue');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        await next.click();
      }
      await choice(page, 'paris-istanbul-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.story?.events[invitation + '-read']).toBe(true);
      expect(saved.story?.inventory['london-paris-invitation']).toBeUndefined();
      expect(saved.travel.stamps.paris).toBeTruthy();
      expect(saved.bandExit).toBeUndefined();
      expect(saved.study?.active).toBeUndefined();
      expect(saved.travel.visit).toMatchObject({
        decision: branch ? 'photos' : 'workshop',
        deferred: branch ? 'workshop' : 'photos',
        sent: finalText,
        deadline: 645,
        access: true,
        original: { visitor: branch ? 'Alex' : 'Nina', message: inputs['paris-recommend'] },
      });
      expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
      const records = (await state(page)).unifiedLearning.evidence.filter(
        (e) => e.materialVersion === 'paris:8' && e.activity === 'answer',
      );
      expect(
        records.some((e) => e.error === 'visitor_reason' || e.error === 'relative_order'),
      ).toBe(false);
      expect(records.filter((e) => e.listening && e.independent)).toHaveLength(5);
      expect(
        records.some((e) => e.independent && e.targets.some((t) => t.dimension === 'speaking')),
      ).toBe(false);
      expect(
        records.filter((e) => e.exerciseId === 'paris-send' && e.outcome === 'target'),
      ).toHaveLength(1);
      const xp = (await state(page)).xp;
      await hotspot(page, 'paris-istanbul-open');
      await expect(page.getByTestId('story-choice-paris-istanbul-save')).toHaveCount(0);
      await choice(page, 'close');
      expect((await state(page)).xp).toBe(xp);
      await page.getByTestId('story-handoff-rome').click();
      await expect(page.getByTestId('chapter-lesson-rome')).toBeVisible();
      await click(page, adventure);
      await hotspot(page, 'istanbul-incoming');
      await expect(page.getByTestId('story-hotspot-istanbul-walk-in')).toHaveCount(0);
      await choice(page, 'close');
      expect((await state(page)).chapterProgress?.rome.story?.inventory[invitation]).toBeTruthy();
      await close(page);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.paris.travel.visit).toEqual(saved.travel.visit);
      expect((await progress(page))!.story?.inventory).toEqual(saved.story?.inventory);
      expect((await progress(page))!.travel.stamps).toEqual(saved.travel.stamps);
      expect((await state(page)).xp).toBe(xp);
      expect(await system()).toBe(0);
    },
  );
