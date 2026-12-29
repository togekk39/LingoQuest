import { mkdirSync, readFileSync } from 'node:fs';
import {
  CHAPTER_CATALOG_FILE,
  type ChapterCatalog,
  type ChapterPack,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import type {
  OfflineState,
  TravelLearningState,
  TravelMission,
  TravelState,
} from '@lingoquest/offline-engine';
import {
  expect,
  test as base,
  type APIRequestContext,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test';
import { travelStepVocabulary } from '../../packages/offline-engine/src/travel-vocabulary';

export interface LocalState {
  user: { name: string; goalMinutes: number; reducedMotion: boolean };
  xp: number;
  completedLessons: string[];
  formatVersion: number;
  mastery: {
    skillId: string;
    targetId: string;
    dimension: string;
    value: number;
    evidenceCount: number;
  }[];
  attempts: Record<string, unknown>;
  runs: Record<string, any>;
  challengeProgress: unknown[];
  travel: TravelState;
  homeStudy?: TravelState;
  story?: OfflineState['story'];
  travelLearning?: TravelLearningState;
  unifiedLearning: OfflineState['unifiedLearning'];
  lessonCheckpoints?: OfflineState['lessonCheckpoints'];
}
interface NetworkGuard {
  attempted: string[];
  forbidden: string[];
  allow: (url: string) => void;
}
export const test = base.extend<{ networkGuard: NetworkGuard }>({
  networkGuard: [
    async ({ context, baseURL }, use) => {
      const allowed = new Set<string>();
      const guard: NetworkGuard = {
        attempted: [],
        forbidden: [],
        allow: (url) => allowed.add(url),
      };
      const origin = new URL(baseURL ?? 'http://127.0.0.1:3000').origin;
      const forbiddenUrl = (url: string) => {
        const parsed = new URL(url);
        return (
          parsed.pathname.startsWith('/v1/') ||
          parsed.pathname.startsWith('/api/') ||
          (parsed.origin !== origin && !['data:', 'blob:'].includes(parsed.protocol))
        );
      };
      context.on('request', (request) => {
        const url = request.url();
        guard.attempted.push(url);
        if (forbiddenUrl(url) && !allowed.has(url)) guard.forbidden.push(url);
      });
      await context.route(
        (url) => forbiddenUrl(url.href) && !allowed.has(url.href),
        (route) => route.abort('blockedbyclient'),
      );
      await use(guard);
      expect(guard.forbidden, 'The offline app must never contact a service API').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const initialChapterTimeout = 65_000;

export async function enterApp(page: Page, { chooseOrigin = true } = {}) {
  await page.addInitScript(() => localStorage.setItem('lq_setting:onboarded', 'true'));
  await page.goto('/');
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible({
    timeout: initialChapterTimeout,
  });
  if (chooseOrigin) {
    await click(page, 'Elegir lugar de origen');
    await click(page, 'Honduras');
    await expect(page.getByRole('textbox', exact('Buscar lugar de origen'))).toBeHidden();
  }
}
export async function state(page: Page): Promise<LocalState> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('lq_offline_state_v1') ?? 'null'));
}
export function learningProgress(s: LocalState) {
  return { xp: s.xp, completedLessons: s.completedLessons, mastery: s.mastery };
}
export const exact = (name: string) => ({ name, exact: true });
export const click = (page: Page, name: string) => page.getByRole('button', exact(name)).click();

export async function startSlowListening(page: Page) {
  await page.getByRole('button', exact('Velocidad de reproducción 1×')).last().click();
  await page.getByRole('radio', exact('Lenta 0.75×')).click();
}

export async function openLessons(page: Page) {
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Lecciones');
  const skipName = page.getByRole('button', exact('Continuar sin nombre'));
  const closeLesson = page.getByRole('button', exact('Cerrar y volver'));
  await expect(skipName.or(closeLesson)).toBeVisible();
  if (await skipName.isVisible()) await skipName.click();
  await expect(closeLesson).toBeVisible();
}

export async function finishVocabulary(page: Page) {
  for (const label of ['Siguiente palabra', 'Siguiente palabra', 'Ver la explicación']) {
    const action = page.getByRole('button', exact(label));
    await expect(action).toBeEnabled();
    await action.press('Enter');
  }
  await expect(page.getByTestId('grammar-workbench')).toBeVisible();
  const practice = page.getByRole('button', exact('Probar en la historia'));
  await expect(practice).toBeEnabled();
  await practice.press('Enter');
}

async function checkTravelAnswer(page: Page, exercise: Locator) {
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  const audio = page.getByTestId('travel-workbook').getByRole('button', { name: /^Escuchar / });
  if ((await audio.isVisible()) && (await submit.isDisabled())) await audio.click();
  await submit.click();
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  const advance = page.getByRole('button', exact('Seguir la historia'));
  await expect(advance).toBeEnabled();
  await advance.press('Enter');
  await expect(exercise).toBeHidden();
}

export async function answerTravelChoice(page: Page, id: string, option: string) {
  const exercise = page.getByTestId(`exercise-${id}`);
  await exercise.getByRole('radio', exact(option)).click();
  await checkTravelAnswer(page, exercise);
}

export async function answerTravelReorder(page: Page, id: string, words: string[]) {
  const exercise = page.getByTestId(`exercise-${id}`);
  for (const word of words)
    await exercise.getByRole('button', exact(`Agregar palabra: ${word}`)).click();
  await checkTravelAnswer(page, exercise);
}

export async function answerTravelText(page: Page, id: string, answer: string) {
  const exercise = page.getByTestId(`exercise-${id}`);
  await exercise.getByRole('textbox', exact('Tu respuesta en inglés')).fill(answer);
  await checkTravelAnswer(page, exercise);
}

export async function readPlazaExample(page: Page, phrase: string) {
  await expect(
    page.getByTestId('grammar-workbench').getByRole('button', exact(`Escuchar: ${phrase}`)),
  ).toBeVisible();
  await click(page, 'Probar en la historia');
}

export async function enterPracticeName(page: Page, name: string) {
  await click(page, 'Escribir mi nombre');
  const input = page.getByRole('textbox', exact('Tu nombre'));
  await input.fill(name);
  await click(page, 'Guardar nombre');
  await expect(input).toBeHidden();
  await expect.poll(async () => (await state(page)).travel.practiceName).toBe(name);
}

export async function learnFirstPerson(page: Page, name?: string) {
  await answerTravelChoice(page, 'travel_hello_recognize', 'Hola');
  await click(page, 'Hi!');
  await readPlazaExample(page, 'Hello');
  await answerTravelText(page, 'travel_hello_recall', 'Hi');
  await readPlazaExample(page, 'I');
  await answerTravelChoice(page, 'travel_hello_i', 'A Sam');
  await readPlazaExample(page, 'am');
  await answerTravelText(page, 'travel_hello_am', 'am');
  if (name && !(await state(page)).travel.practiceName) await enterPracticeName(page, name);
}

export async function finishGreetingPractice(page: Page, name?: string) {
  await learnFirstPerson(page, name);
  await readPlazaExample(page, 'I am');
  await answerTravelReorder(page, 'travel_hello_build', ['I', 'am', name ?? 'Ana']);
}

export async function completeNameCard(
  page: Page,
  name: string,
  onMeeting?: () => Promise<void>,
  meetingPhrase = 'Nice to meet you.',
) {
  await expect(page.getByTestId('grammar-workbench')).toContainText(`I am ${name}`);
  await readPlazaExample(page, "I'm");
  await answerTravelChoice(page, 'travel_hello_short', 'No, se presentó las dos veces');
  await readPlazaExample(page, 'my');
  await answerTravelChoice(page, 'travel_hello_my', 'my');
  await readPlazaExample(page, 'name');
  await answerTravelChoice(page, 'travel_hello_name', 'Tu nombre');
  await readPlazaExample(page, 'my name');
  await answerTravelReorder(page, 'travel_hello_label', ['my', 'name']);
  await readPlazaExample(page, 'is');
  await answerTravelText(page, 'travel_hello_is', 'is');
  await readPlazaExample(page, 'My name is');
  await answerTravelReorder(page, 'travel_hello_card', ['My', 'name', 'is', name]);
  await answerTravelText(page, 'travel_hello_card_recall', 'My name is');
  await readPlazaExample(page, "My name's");
  await answerTravelChoice(page, 'travel_hello_card_short', 'Me llamo Sam');
  await readPlazaExample(page, 'your');
  await answerTravelChoice(page, 'travel_hello_your', 'Tuyo');
  await readPlazaExample(page, "What's your name?");
  await answerTravelChoice(page, 'travel_hello_question', 'Cómo te llamas');
  await onMeeting?.();
  await readPlazaExample(page, meetingPhrase);
  await answerTravelChoice(page, 'travel_hello_meet', 'Que le da gusto conocerte');
}

export async function openTravelWriting(page: Page) {
  await openLessons(page);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await finishGreetingPractice(page);
  await expect(page.getByTestId('exercise-travel_hello_write')).toBeVisible();
}

export async function openPlacement(page: Page) {
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Encontrar mi punto de partida');
  await click(page, 'Empezar la prueba');
}

export async function homeMission(request: APIRequestContext, missionId: string) {
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const home: ChapterPack = await (
    await request.get(`/chapter-packs/${catalog.chapters.home.revision}/home.json`)
  ).json();
  const mission = home.story?.chapter.missions.find(({ id }) => id === missionId);
  if (!mission) throw new Error(`Missing Home lesson ${missionId}`);
  return mission as unknown as TravelMission;
}

export async function openHomeFoundationStudy(page: Page, missionId: string) {
  await page.getByRole('tab', exact('Aprender')).click();
  const group = page.getByTestId('home-foundation-toggle');
  const mission = page.getByTestId(`home-study-${missionId}`);
  await expect(group).toBeVisible();
  if (!(await mission.isVisible())) await group.click();
  await mission.click();
}

export async function readTravelInstruction(page: Page, mission: TravelMission, from = 0) {
  for (const step of mission.steps.slice(from)) {
    if (step.type !== 'dialogue' && step.type !== 'teach') return;
    await expect(page.locator(`[id="travel-step-id-${step.id}"]`)).toBeVisible();
    if (step.type === 'dialogue') {
      await click(page, 'Continuar');
      continue;
    }
    const vocabulary = travelStepVocabulary(mission, step);
    for (const [index, word] of vocabulary.entries()) {
      await expect(page.getByRole('button', exact(`Escuchar: ${word.term}`))).toBeVisible();
      await click(
        page,
        index === vocabulary.length - 1 ? 'Ver la explicación' : 'Siguiente palabra',
      );
    }
    await expect(page.getByTestId('grammar-workbench')).toContainText(step.text);
    await click(page, 'Probar en la historia');
  }
}

export async function readyOfflineShell(page: Page, context: BrowserContext) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
}

declare global {
  interface Window {
    completedVoiceDigests: string[];
    systemVoiceCalls: number;
    chapterAudioLabel: (uri: string) => Promise<string | undefined>;
  }
}

export async function labelFirstChapterAudio(
  page: Page,
  request: APIRequestContext,
  phrases: Record<string, string>,
  legacyChapterRevision?: number,
) {
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const entry = catalog.chapters.home;
  const path = `/chapter-packs/${entry.revision}/home.json`;
  const { audio }: ChapterPack = await (await request.get(path)).json();
  const reference = entry.voicePack;
  const manifest: VoicePackManifest | undefined =
    reference &&
    (await (
      await request.get(`/chapter-packs/voice/${reference.id}/${reference.revision}.json`)
    ).json());
  const legacy: ChapterPack | undefined = legacyChapterRevision
    ? await (await request.get(`/chapter-packs/${legacyChapterRevision}/home.json`)).json()
    : undefined;
  const sources = Object.fromEntries(
    (
      await Promise.all(
        Object.entries(phrases).map(async ([label, phrase]) => {
          const digests = new Set(
            Object.values(manifest?.assets ?? {})
              .filter((asset) => asset.text === phrase)
              .map((asset) => asset.sha256),
          );
          const embedded = [audio[phrase], legacy?.audio[phrase]].flatMap((asset) =>
            asset ? [[`data:${asset.mimeType};base64,${asset.dataBase64}`, label]] : [],
          );
          if (!embedded.length && !digests.size)
            throw new Error(`Home voice file missing for ${phrase}.`);
          const packaged = await Promise.all(
            [...digests].map(async (sha256) => {
              const response = await request.get(`/chapter-packs/voice/assets/${sha256}.mp3`);
              expect(response.ok()).toBeTruthy();
              return [
                `data:audio/mpeg;base64,${(await response.body()).toString('base64')}`,
                label,
              ];
            }),
          );
          return [...embedded, ...packaged];
        }),
      )
    ).flat(),
  );
  await page.addInitScript((sources) => {
    const labels = new Map<string, Promise<string | undefined>>();
    const createObjectURL = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (media) => {
      const uri = createObjectURL(media);
      if (media instanceof Blob && media.type === 'audio/mpeg') {
        labels.set(
          uri,
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(sources[String(reader.result)]);
            reader.onerror = () => resolve(undefined);
            reader.readAsDataURL(media);
          }),
        );
      }
      return uri;
    };
    window.chapterAudioLabel = async (uri) => labels.get(uri) ?? sources[uri];
  }, sources);
}

export async function traceVoiceMedia(page: Page) {
  await page.addInitScript(() => {
    const session = window;
    session.completedVoiceDigests = [];
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.startsWith('blob:')) {
        const checksum = fetch(this.src)
          .then((source) => source.arrayBuffer())
          .then((buffer) => crypto.subtle.digest('SHA-256', buffer))
          .then((buffer) =>
            Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join(
              '',
            ),
          )
          .catch(() => undefined);
        this.addEventListener(
          'ended',
          () => {
            void checksum.then((digest) => {
              if (digest) session.completedVoiceDigests.push(digest);
            });
          },
          { once: true },
        );
      }
      return original.call(this);
    };
  });
  return () => page.evaluate(() => window.completedVoiceDigests);
}

export async function traceUnexpectedSystemVoice(page: Page) {
  await page.addInitScript(() => {
    const session = window;
    session.systemVoiceCalls = 0;
    localStorage.setItem('lq_setting:speech', JSON.stringify({ systemFallback: true }));
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices = () => [
        { name: 'English test', lang: 'en-US', localService: true, default: true, voiceURI: 'en' },
      ];
      window.speechSynthesis.speak = () => {
        session.systemVoiceCalls++;
      };
    }
  });
  return () => page.evaluate(() => window.systemVoiceCalls);
}

export async function capture(page: Page, name: string) {
  const dir = process.env.SCREENSHOTS_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.screenshot({
    path: `${dir}/${name}.jpg`,
    type: 'jpeg',
    quality: 89,
    animations: 'disabled',
  });
}

function installedHome() {
  const root = 'apps/mobile/public/chapter-packs/';
  const catalog: ChapterCatalog = JSON.parse(readFileSync(root + CHAPTER_CATALOG_FILE, 'utf8'));
  const pack: ChapterPack = JSON.parse(
    readFileSync(root + catalog.chapters.home.revision + '/home.json', 'utf8'),
  );
  return pack.story!;
}

export async function playRouteTo(page: Page, end: string) {
  const mission = installedHome().chapter.missions.find((m) =>
    m.steps.some((s) => s.id === end),
  )! as TravelMission;
  const panel = page.locator('[id^="travel-step-id-"]');
  for (let position = 0; position < mission.steps.length; position++) {
    await expect(panel).toBeVisible();
    const id = (await panel.getAttribute('id'))!.slice('travel-step-id-'.length);
    if (id === end) return;
    const step = mission.steps.find((s) => s.id === id);
    if (!step) throw new Error('Unknown step: ' + id);
    if (step.type === 'teach') await readPlazaExample(page, step.examples[0].en);
    else if (step.type === 'exercise') {
      const ex = step.exercise;
      if (ex.options)
        await answerTravelChoice(
          page,
          id,
          ex.options.find((o) => o.id === ex.correctOptionId)!.text,
        );
      else if (ex.tokens) {
        const model = ex.acceptedAnswers[0].replace("It's", 'It’s');
        await answerTravelReorder(
          page,
          id,
          [...ex.tokens].sort((a, b) => model.indexOf(a) - model.indexOf(b)),
        );
      } else await answerTravelText(page, id, ex.acceptedAnswers[0]);
    } else throw new Error('Expected instruction or practice: ' + id);
    await expect(page.locator('#travel-step-id-' + id)).toHaveCount(0);
  }
  throw new Error('Unreachable step: ' + end);
}

export async function finishBagReview(page: Page) {
  await page.getByTestId('story-dialogue-close').click();
  expect((await state(page)).travel.stamps.home).toBeUndefined();
  await page.getByTestId('story-bag-review').click();
  const panel = page.locator('[data-testid^="exercise-travel_"]');
  await expect(panel).toBeVisible();
  const id = (await panel.getAttribute('data-testid'))!.slice('exercise-'.length);
  const ex = installedHome().runtime!.lesson.exercises.find((ex) => ex.id === id)!;
  if (ex.options)
    await panel
      .getByRole('radio', exact(ex.options.find((o) => o.id === ex.correctOptionId)!.text))
      .click();
  else if (ex.tokens) {
    for (const word of [...ex.tokens].sort(
      (a, b) => ex.acceptedAnswers[0].indexOf(a) - ex.acceptedAnswers[0].indexOf(b),
    ))
      await panel.getByRole('button', exact('Agregar palabra: ' + word)).click();
  } else await panel.getByRole('textbox').fill(ex.acceptedAnswers[0]);
  await click(page, 'Comprobar respuesta');
  await expect.poll(async () => (await state(page)).travel.stamps.home).toBeTruthy();
  await click(page, 'Volver al viaje');
}

// Resume an older save just after recognition, before either object has been picked up.
// Retoma una partida anterior después de identificar la mochila, antes de recoger un objeto.
export async function resumeBagReturn(page: Page) {
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const saved = JSON.parse(localStorage.getItem(key)!) as OfflineState;
    const time = new Date().toISOString();
    saved.travel = {
      ...saved.travel,
      stamps: {},
      completed: { hello: time, bus: time },
      active: {
        contentRevision: 12,
        missionId: 'bag',
        step: 7,
        stepId: 'bag_postcard',
        token: 'old-bag-postcard',
        answer: {},
        hint: false,
        transcript: false,
        finished: false,
      },
    };
    saved.story = {
      version: 1,
      storyId: 'home',
      revision: 6,
      turn: 25,
      sceneId: 'lost-property',
      npcs: {},
      choices: [],
      flags: { 'bag-search-path': 'bench' },
      events: {
        'greeted-sam': true,
        'read-bus-ticket': true,
        'found-bus-stop': true,
        'guided-sam': true,
        'found-bag-clue': true,
        'identified-bag': true,
      },
      quests: {
        'meet-sam': { status: 'completed', goals: { introduction: true } },
        'catch-the-bus': {
          status: 'completed',
          goals: { 'ticket-read': true, 'stop-found': true, directions: true },
        },
        'find-the-bag': {
          status: 'active',
          goals: { 'search-route': true, 'search-clue': true, 'bag-description': true },
        },
      },
      inventory: { 'bus-ticket': { used: false } },
    };
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await click(page, 'Comenzar mi aventura');
  await page.getByTestId('story-hotspot-lost-blue-bag').click();
  await page.getByTestId('story-choice-take-blue-bag').click();
  await page.getByTestId('story-dialogue-close').click();
  await page.getByTestId('story-hotspot-lost-sam-return').click();
  await page.getByTestId('story-choice-show-blue-bag').click();
  await click(page, 'Completar misión');
  await finishBagReview(page);
  await click(page, 'Cerrar y volver');
}
