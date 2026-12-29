import { readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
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
import type { Page } from '@playwright/test';
import { corrections } from '../../packages/offline-engine/test/singapore-corrections';
import { getVoiceCharacterId } from '../../content/voice/registry';
import {
  test,
  expect,
  readyOfflineShell,
  click,
  startSlowListening,
  exact,
  state,
  initialChapterTimeout,
  traceVoiceMedia,
  traceUnexpectedSystemVoice,
} from './helpers';
import { chapterRelease, installedChapter, explore, openFromMap, teach } from './adventure-helpers';

const id = 'singapore';
const adventure = 'Explorar aventura de este capítulo';
const chapter = (page: Page) => openFromMap(page, '14. Singapur', id);
const progress = async (page: Page) =>
  ((await state(page)) as OfflineState).chapterProgress?.singapore;
const field = (page: Page, name: string) =>
  page.getByTestId('exercise-' + name).getByRole('textbox', exact('Tu respuesta en inglés'));
const choice = (page: Page, name: string) => page.getByTestId('story-choice-' + name).click();
const hotspot = (page: Page, name: string) => page.getByTestId('story-hotspot-' + name).click();
const close = (page: Page) => click(page, 'Cerrar y volver');
const invitation = 'singapore-tokyo-invitation';

type Exercise = Extract<TravelStep, { type: 'exercise' }>;

test.use({ viewport: { width: 390, height: 844 } });

for (const [core, voice, version] of [
  [6, 2, 36],
  [7, 3, 37],
])
  test(
    'Singapore retains ' + core + '/' + voice + ' on interruption, then verifies 8/4 offline',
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
      const card = page.getByTestId('chapter-lesson-singapore');
      expect(await installation()).toEqual({ core, voice });
      const q = old.pack.lesson.question;
      await card.getByRole('radio', exact(q.options[q.answerIndex])).click();
      await card.getByRole('button', exact('Comprobar respuesta')).click();
      await expect(card.getByText(/^¡Muy bien!/)).toBeVisible();
      const receipt = (await state(page)).unifiedLearning.evidence.find(
        (e) => e.exerciseId === 'published.singapore.card-1.question' && e.activity === 'answer',
      );
      expect(receipt).toMatchObject({
        materialVersion: 'singapore:6',
        contextId: 'published.singapore.card-1',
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
      const corePath = '**/chapter-packs/8/singapore.json';
      await context.route(corePath, (r) =>
        r.fulfill({
          body: JSON.stringify({ ...current.pack, revision: 17 }),
          contentType: 'application/json',
        }),
      );
      const corrupt = page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/chapter-packs/8/singapore.json',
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
      await play();
      expect((await state(page)).unifiedLearning.evidence).toContainEqual(receipt);
      expect((await progress(page))?.travel.stamps.singapore).toBeUndefined();
    },
  );

for (const [name, target, error, response, explanation, guided, confirm, later] of [
  [
    'quote',
    'lq-singapore-followup.duration',
    'since_for',
    "I've had a sore throat since two days.",
    'Usa since con el inicio',
    "I've had a headache for one day.",
    'Since Friday, I have had this problem.',
    "I've had this camera for four days.",
  ],
  [
    'activity',
    'lq-singapore-followup.ongoing',
    'progressive_ing',
    'I have been cough for two days.',
    'Después de have been o has been',
    "I've been sleeping poorly for one day.",
    "For three days, I've been coughing.",
    "I've been sleeping poorly for four days.",
  ],
  [
    'fault',
    'lq-singapore-followup.duration',
    'perfect_agreement',
    'The camera have had a problem since Monday.',
    'Usa have con I',
    'The camera has had a problem since Thursday.',
    'Since Sunday, the camera has had a problem.',
    'The cameras have had a problem since Tuesday.',
  ],
] as const)
  test(
    'Singapore direct Study repairs the timeline and confirms independently offline · ' + name,
    async ({ page, request, context }) => {
      test.setTimeout(240_000);
      const { pack } = await chapterRelease(id, request);
      const mission = pack.story!.chapter.missions[
        name === 'fault' ? 4 : name === 'quote' ? 0 : 1
      ] as unknown as TravelMission;
      await explore(page);
      await page.getByRole('tab', exact('Aprender')).click();
      await click(page, 'Cursos A1–A2');
      await click(page, 'Practicar las misiones de Singapur');
      await expect(page.getByTestId('chapter-lesson-singapore')).toBeVisible({
        timeout: initialChapterTimeout,
      });
      await readyOfflineShell(page, context);
      await click(page, 'Practicar las misiones');
      await click(page, mission.title);
      for (const step of mission.steps) {
        if (step.id === 'singapore-' + name) break;
        if (await teach(page, mission, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        await answer(page, step, 'study');
      }
      const mastery = async () =>
        getUnifiedMastery((await state(page)).unifiedLearning, target, 'grammar_production');
      const stepId = 'singapore-' + name;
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
      expect(saved?.study?.followup).toMatchObject({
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
      const base = 'singapore-' + name + '-';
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
      const hint = name === 'fault';
      if (hint) {
        await click(page, 'Pedir una pista');
        await expect(
          page.getByText(
            'Usa have had con the cameras o they. Indica el día de inicio con since.',
            { exact: true },
          ),
        ).toBeVisible();
        await expect(page.getByText(/Usa has had/)).toHaveCount(0);
      }
      await field(page, base + 'later').fill(later);
      await click(page, 'Comprobar respuesta');
      await expect(page.getByTestId('answer-feedback')).toBeVisible();
      const transfer = (await state(page)).unifiedLearning.evidence.filter(
        (e) => e.exerciseId === base + 'later' && e.activity === 'answer',
      );
      expect(transfer).toHaveLength(1);
      expect(transfer[0]).toMatchObject({ independent: !hint, outcome: 'target', transfer: true });
      expect(await mastery()).toMatchObject({
        pendingErrors: [],
        independentSuccesses: hint ? 1 : 2,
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
  if (
    ['quote', 'activity', 'report', 'check', 'relay', 'condition', 'shutdown'].includes(
      step.followupTurn ?? '',
    )
  )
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

const expanded: Record<string, string> = Object.fromEntries(
  corrections.filter((_, i) => i !== 7 && i !== 9).map(([turn, text]) => [turn, text]),
);
for (const reverse of [false, true]) {
  test(
    'Singapore offline Story · ' + (reverse ? '360 × 740 · log first' : '390 × 844 · Noah first'),
    async ({ page, context, request }) => {
      test.setTimeout(540000);
      if (reverse) await page.setViewportSize({ width: 360, height: 740 });
      const { pack, voices } = await chapterRelease(id, request);
      const missions = pack.story!.chapter.missions as unknown as TravelMission[];
      const heard = await traceVoiceMedia(page),
        system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await openFromMap(page, '15. Tokio', 'tokyo');
      await close(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await page.reload();
      await chapter(page);
      await click(page, adventure);
      await hotspot(page, 'singapore-walk-in');
      await expect(page.getByTestId('story-hotspot-singapore-incoming')).toHaveCount(0);
      await choice(page, 'close');
      const followup = async () => (await progress(page))!.travel.followup!;
      async function wrong(
        step: Exercise,
        text: string,
        outcome: string,
        dimension?: string,
        error?: string,
        explanation?: string,
      ) {
        await expect(field(page, step.id)).toBeEditable();
        expect((await progress(page))!.travel.active!.stepId).toBe(step.id);
        const before = await followup(),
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
        expect(await followup()).toEqual(before);
        await expect(page.getByRole('button', exact('Seguir la historia'))).toHaveCount(0);
        await retryStory(page, step.id, token);
      }
      for (const mission of missions) {
        await hotspot(page, mission.id + '-object');
        await choice(page, 'close');
        await hotspot(page, mission.id + '-open');
        await choice(page, mission.id + '-start');
        const steps = mission.steps.slice();

        const index = steps.findIndex((s) => s.type === 'exercise' && s.followupTurn === 'onset');
        if (reverse && index >= 0)
          steps.splice(index, 3, ...steps.slice(index, index + 3).reverse());
        for (const step of steps) {
          if (reverse && step.type === 'exercise') {
            if (step.followupTurn === 'log') {
              await field(page, 'singapore-onset').fill('How long have');
              await click(page, 'Leer el registro provisional');
            }
            if (step.followupTurn === 'frequency')
              await click(page, 'Preguntar con qué frecuencia');
            if (step.followupTurn === 'onset') {
              await expect(field(page, step.id)).toHaveValue('How long have');
              await page.reload();
              await chapter(page);
              await click(page, adventure);
              await expect(field(page, step.id)).toHaveValue('How long have');
            }
          }
          if (await teach(page, mission, step)) continue;
          if (step.type !== 'exercise') throw Error(step.id);
          const turn = step.followupTurn;
          if (turn) {
            const notes = page.getByTestId('followup-notes');
            await expect(notes).toBeVisible();
            if (
              turn === 'howLong' ||
              turn === 'timeline' ||
              turn === 'relay' ||
              turn === 'ticket'
            ) {
              await notes.getByText(/^Ver línea de tiempo/).click();
              await expect(notes).toContainText('Caso ficticio');
              if (turn === 'howLong') await expect(notes).not.toContainText('Martes');
              if (turn === 'timeline') await expect(notes).toContainText('Miércoles');
              if (turn === 'relay') await expect(notes).toContainText('mostrador este');
              if (turn === 'ticket') await expect(notes).toContainText('estudio');
              await expect
                .poll(() =>
                  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
                )
                .toBe(true);
              await notes.getByText(/^Cerrar línea de tiempo/).click();
            }
          }
          let retry = false;
          if (!reverse && (turn === 'correct' || turn === 'condition')) {
            const question = turn === 'condition';
            await wrong(
              step,
              question ? 'Is that right?' : 'Check in at the front desk.',
              'context_mismatch',
              'writing',
              question ? 'followup_condition' : 'followup_update',
            );
            retry = true;
          }
          const alternatives: Record<string, string> = {
            quote: "Since Tuesday, I've had a sore throat.",
            activity: "For two days, I've been coughing on and off at night.",
            report: "Noah coughed last night. He's been coughing at night.",
            condition: 'If the notes are missing, should I call the front desk?',
            ticket:
              "I'll bring the sample to the studio on Saturday afternoon. Should I upload the sample if the file is too large?",
          };
          await answer(
            page,
            step,
            'story',
            voices,
            (reverse ? alternatives : expanded)[turn ?? ''],
            retry,
          );
          if (!reverse && turn && expanded[turn]) {
            const history = (await followup()).history.at(-1);
            expect(history).toMatchObject({ turn, text: expanded[turn] });
            if (turn === 'condition') {
              expect((await followup()).callIfMissing).toBe('yes');
              expect(history?.reply).toContain('Yes. Call the front desk');
            }
            if (turn === 'sample') expect(history?.reply).toContain('Support says yes');
          }
        }
        const finish = page.getByTestId('story-encounter-finish');
        const next = page.getByTestId('story-choice-' + mission.id + '-continue');
        await expect(finish.or(next)).toBeVisible();
        if (await finish.isVisible()) await finish.click();
        await next.click();
      }
      await choice(page, 'singapore-tokyo-save');
      await click(page, 'Mochila');
      await expect(page.getByTestId('story-inventory-' + invitation)).toBeVisible();
      await click(page, 'Mochila');
      const saved = (await progress(page))!;
      expect(saved.story?.events[invitation + '-read']).toBe(true);
      expect(saved.story?.inventory['cairo-singapore-invitation']).toBeUndefined();
      expect(saved.travel.stamps.singapore).toBeTruthy();

      expect(saved.travel.followup).toMatchObject({
        snapshot: false,
        continuous: 'no',
        callIfMissing: 'yes',
        corrected: true,
        informed: true,
        original: { place: 'front desk' },
        current: { place: 'east desk' },
        collection: { place: 'studio' },
      });
      expect(saved.travel.followup?.history.slice(6, 9).map((h) => h.turn)).toEqual(
        reverse ? ['log', 'frequency', 'onset'] : ['onset', 'frequency', 'log'],
      );
      expect(saved.travel.followup?.confirmation).toContain('Friday morning');
      expect(saved.travel.followup?.transfer).toContain('Saturday afternoon');
      expect(Object.keys(saved.travel.completed)).toEqual(missions.map((m) => m.id));
      const xp = (await state(page)).xp;
      await hotspot(page, 'singapore-tokyo-open');
      await expect(page.getByTestId('story-choice-singapore-tokyo-save')).toHaveCount(0);
      await choice(page, 'close');
      await page.getByTestId('story-handoff-tokyo').click();
      await expect(page.getByTestId('chapter-lesson-tokyo')).toBeVisible();
      await expect(page.getByRole('button', exact(adventure))).toBeVisible();
      await expect(page.getByRole('button', exact('Ver mi evaluación B1'))).toBeVisible();
      expect((await state(page)).chapterProgress?.tokyo?.bandExit?.active).toBeUndefined();
      await close(page);
      expect((await heard()).length).toBeGreaterThan(0);
      expect(await system()).toBe(0);
      const backup = await backupRoundTrip(page);
      expect(backup.chapterProgress?.singapore.travel.followup).toEqual(saved.travel.followup);
      expect((await progress(page))?.story?.inventory).toEqual(saved.story?.inventory);

      expect((await progress(page))?.story?.events[invitation + '-read']).toBe(true);
      expect((await state(page)).chapterProgress?.tokyo?.travel.stamps.tokyo).toBeUndefined();
      expect((await progress(page))?.travel.stamps).toEqual(saved.travel.stamps);
      expect((await state(page)).xp).toBe(xp);
    },
  );
}

for (const transcript of [false, true])
  test(
    'Singapore assisted listening · ' + (transcript ? 'transcript' : 'slow playback'),
    async ({ page, context, request }) => {
      test.setTimeout(180000);
      const { pack, voices } = await chapterRelease(id, request);
      const m = pack.story!.chapter.missions[0] as unknown as TravelMission;
      const system = await traceUnexpectedSystemVoice(page);
      await explore(page);
      await chapter(page);
      await readyOfflineShell(page, context);
      await click(page, adventure);
      await hotspot(page, m.id + '-open');
      await choice(page, m.id + '-start');
      for (const step of m.steps) {
        if (await teach(page, m, step)) continue;
        if (step.type !== 'exercise') throw Error(step.id);
        if (!step.audio) {
          await answer(page, step, 'story');
          continue;
        }
        const checkpoint = async () => (await progress(page))!.travel.active!;
        const token = (await checkpoint()).token;
        await expect(page.getByText(step.audio, { exact: true })).toHaveCount(0);
        if (transcript) {
          await click(page, 'Leer la transcripción');
          await expect(page.getByText(step.audio, { exact: true })).toBeVisible();
        } else {
          const recording = travelListeningItem(id, step.id, step.audio);
          const expected = findVoiceAsset(voices, id, {
            phrase: recording.phrase,
            assessment: true,
            context: recording.context,
          })!;
          await startSlowListening(page);
          await click(page, step.listeningButton!);
          await expect
            .poll(async () => (await checkpoint()).listening, { timeout: 55000 })
            .toMatchObject({
              revision: 4,
              rate: 0.75,
              mode: 'supported',
              digest: expected.asset.sha256,
            });
          const speed = page.getByRole('button', exact('Velocidad de reproducción 0.75×')).last();
          await speed.click();
          await page.getByRole('radio', exact('Normal 1×')).click();
        }
        await page.getByRole('radio', exact('Desde el martes, dos días.')).click();
        await click(page, 'Comprobar respuesta');
        await expect
          .poll(async () =>
            (await state(page)).unifiedLearning.evidence.find((e) => e.id === token),
          )
          .toMatchObject({
            outcome: transcript ? 'ungradable' : 'target',
            independent: false,
            targets: [{ dimension: 'listening' }],
          });
        expect((await checkpoint()).result?.correct).toBe(true);
        expect((await progress(page))?.travel.followup?.throat).toMatchObject({
          onset: 'Tuesday',
          days: 2,
        });
        expect(await system()).toBe(0);
        return;
      }
      throw Error('Missing first recording / Falta la primera grabación');
    },
  );
