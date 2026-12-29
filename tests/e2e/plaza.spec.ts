import { CHAPTER_CATALOG_FILE, type VoicePackManifest } from '@lingoquest/course-pack';
import type { BrowserContext, Page } from '@playwright/test';
import {
  test,
  expect,
  click,
  startSlowListening,
  exact,
  state,
  enterApp,
  openLessons,
  answerTravelText,
  readPlazaExample,
  initialChapterTimeout,
  readyOfflineShell,
  traceVoiceMedia,
  finishGreetingPractice,
  completeNameCard,
} from './helpers';

test.use({ viewport: { width: 360, height: 568 }, permissions: [] });

async function openFirstIntroduction(page: Page, context: BrowserContext) {
  await page.goto('/');
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await click(page, 'Comenzar mi aventura');
  await click(page, 'Honduras');
  await expect(page.getByTestId('story-scene-plaza')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await page.getByTestId('story-guide-target').click();
  await page.getByTestId('story-choice-introduce-yourself').click();
  await readPlazaExample(page, 'Hi');
  await click(page, 'Leer la transcripción');
  await finishGreetingPractice(page);
}

test('a description is not saved as a name and a lowercase correction works offline', async ({
  page,
  context,
}, info) => {
  await openFirstIntroduction(page, context);
  const input = page.getByRole('textbox', exact('Tu respuesta en inglés'));
  await input.fill('Hi, I am twenty years old.');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('Dijiste tu edad');
  const rejected = (await state(page)).travel;
  expect(rejected.active?.result?.correct).toBe(false);
  expect(rejected.active?.answer.text).toBe('Hi, I am twenty years old.');
  expect(rejected.introductionName).toBeUndefined();
  await page.screenshot({ path: info.outputPath('invalid-age.png') });
  await click(page, 'Intentar otra vez');
  await input.fill('hi i am irving');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  expect((await state(page)).travel.introductionName).toBe('irving');
  await click(page, 'Seguir la historia');
  await click(page, 'Ahora no puedo hablar');
  await expect(page.getByTestId('grammar-workbench')).toContainText('I am irving.');
});

test('a first introduction accepts a lowercase name without a profile and reuses the spelling offline', async ({
  page,
  context,
}) => {
  await openFirstIntroduction(page, context);
  const input = page.getByRole('textbox', exact('Tu respuesta en inglés'));
  await input.fill('hi i am ana');
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  const saved = (await state(page)).travel;
  expect(saved.introductionName).toBe('ana');
  expect(saved.active?.answer.text).toBe('hi i am ana');
  await click(page, 'Seguir la historia');
  await click(page, 'Ahora no puedo hablar');
  await expect(page.getByTestId('grammar-workbench')).toContainText('I am ana.');
});

test('a declared nickname survives an offline restart and works with Sam and Luz', async ({
  page,
  context,
}) => {
  await openFirstIntroduction(page, context);
  await answerTravelText(page, 'travel_hello_write', 'Hi! My name is Happy.');
  await click(page, 'Ahora no puedo hablar');
  const lesson = page.getByTestId('grammar-workbench');
  await expect(lesson).toContainText('I am Happy.');
  await page.reload();
  const adventure = page.getByRole('button', exact('Comenzar mi aventura'));
  await expect(lesson.or(adventure).first()).toBeVisible();
  if (await adventure.isVisible()) await adventure.click();
  await completeNameCard(page, 'Happy');
  await answerTravelText(page, 'travel_hello_transfer', "I'm Happy.");
  await expect(page.getByTestId('story-dialogue-sam-after-introduction')).toBeVisible();
  const saved = await state(page);
  expect(saved.travel.introductionName).toBe('Happy');
  expect(saved.travel.practiceName).toBeUndefined();
  expect(saved.user.name).toBe('Explorador');
});

test('the installed plaza works offline on a short screen without microphone or electives', async ({
  page,
  context,
  request,
}, info) => {
  const completed = await traceVoiceMedia(page);
  const catalog = await (await request.get('/chapter-packs/' + CHAPTER_CATALOG_FILE)).json();
  const { revision } = catalog.chapters.home.voicePack;
  const voice: VoicePackManifest = await (
    await request.get(`/chapter-packs/voice/home/${revision}.json`)
  ).json();
  const hi = Object.values(voice.assets).find(
    (a) =>
      a.context === 'home/foundation-greetings-listen@voice-1' &&
      a.characterId === 'sam' &&
      a.text === 'Hi',
  )!;
  expect(hi).toBeTruthy();
  const meeting = Object.values(voice.assets).find(
    (a) =>
      a.purpose === 'grammar-example' &&
      a.characterId === 'sam' &&
      a.locale === 'en-US' &&
      a.text === 'Nice to meet you.',
  )!;
  expect(meeting).toBeTruthy();
  await page.addInitScript(() => {
    if (navigator.mediaDevices)
      navigator.mediaDevices.getUserMedia = async () => {
        document.body.dataset.micRequested = 'true';
        throw new DOMException('Denied', 'NotAllowedError');
      };
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
  });
  await page.goto('/');
  await expect(page.getByRole('heading', exact('Empieza tu viaje en inglés'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await click(page, 'Comenzar mi aventura');
  await click(page, 'Honduras');
  await expect(page.getByTestId('story-scene-plaza')).toBeVisible({
    timeout: initialChapterTimeout,
  });
  await readyOfflineShell(page, context);
  await expect(page.getByText(/Toca a Sam para saludarlo/)).toBeInViewport();
  await page.screenshot({ path: info.outputPath('plaza.png') });
  await page.getByTestId('story-guide-target').click();
  const sam = page.getByTestId('story-dialogue-sam-introduction');
  await expect(sam).toContainText('Saludar a Sam');
  await expect(sam).not.toContainText('My name is');
  await page.getByTestId('story-choice-introduce-yourself').click();
  const story = page.getByTestId('story-learning');
  await expect(story).toContainText('Vamos a saludar a Sam');
  await expect(story).toContainText('Hola');
  await click(page, 'Escuchar: Hi');
  await expect.poll(async () => (await completed()).includes(hi.sha256)).toBe(true);
  await expect(story.getByRole('heading', exact('Luz'))).toBeInViewport({ ratio: 0.95 });
  await expect(story.getByRole('button', exact('Probar en la historia'))).toBeInViewport({
    ratio: 0.95,
  });
  await page.screenshot({ path: info.outputPath('hi.png') });
  await readPlazaExample(page, 'Hi');
  await startSlowListening(page);
  await click(page, 'Escuchar el saludo de Sam');
  await expect.poll(async () => (await state(page)).travel.active?.listening?.rate).toBe(0.75);
  await finishGreetingPractice(page, 'María José');
  await expect(story.getByTestId('grammar-workbench')).toHaveCount(0);
  const input = story.getByRole('textbox', exact('Tu respuesta en inglés'));
  await input.focus();
  await page.setViewportSize({ width: 360, height: 334 });
  await input.fill('Hi! I am María José.');
  await input.scrollIntoViewIfNeeded();
  await expect(input).toBeInViewport({ ratio: 0.95 });
  await page.screenshot({ path: info.outputPath('keyboard.png') });
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  await page.setViewportSize({ width: 360, height: 568 });
  await click(page, 'Seguir la historia');
  await click(page, 'Ahora no puedo hablar');
  await completeNameCard(page, 'María José', async () => {
    await click(page, 'Escuchar: Nice to meet you.');
    await expect.poll(async () => (await completed()).includes(meeting.sha256)).toBe(true);
    await story.getByRole('button', { name: /^Velocidad de reproducción / }).click();
    await page.getByRole('radio', exact('Lenta 0.75×')).click();
    await expect(story.getByRole('button', exact('Velocidad de reproducción 0.75×'))).toBeVisible();
    await click(page, 'Escuchar: Nice to meet you.');
    await expect
      .poll(async () => (await completed()).filter((hash) => hash === meeting.sha256).length)
      .toBeGreaterThanOrEqual(2);
    await page.screenshot({ path: info.outputPath('meeting.png') });
  });
  await expect(story.getByTestId('grammar-workbench')).toHaveCount(0);
  await answerTravelText(page, 'travel_hello_transfer', 'My name is María José.');
  await expect(page.getByTestId('story-dialogue-sam-after-introduction')).toBeVisible();
  await expect(page.locator('body')).not.toHaveAttribute('data-mic-requested', 'true');
  await page.screenshot({ path: info.outputPath('ticket.png') });
});

test('offline direct Study can resume with only the text of the greeting', async ({
  page,
  context,
}) => {
  await enterApp(page);
  await openLessons(page);
  await readyOfflineShell(page, context);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await click(page, 'Leer la transcripción');
  await expect.poll(async () => (await state(page)).travel.active?.transcript).toBe(true);
  const checkpoint = (await state(page)).travel.active;
  await click(page, 'Cerrar y volver');
  await openLessons(page);
  await expect(page.getByTestId('exercise-travel_hello_recognize')).toBeVisible();
  expect((await state(page)).travel.active).toEqual(checkpoint);
  await finishGreetingPractice(page);
  const event = (await state(page)).unifiedLearning.evidence.find(
    (e) => e.id === checkpoint!.token,
  )!;
  expect(event.independent).toBe(false);
  expect(event.targets.map((t) => t.dimension)).toEqual([
    'vocabulary_recognition',
    'vocabulary_recognition',
  ]);
  await expect(page.getByTestId('exercise-travel_hello_write')).toBeVisible();
});
