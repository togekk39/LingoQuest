import {
  CHAPTER_CATALOG_FILE,
  voiceManifestPath,
  type ChapterCatalog,
  type ChapterPack,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import {
  travelStepVocabulary,
  type TravelMission,
  type TravelStep,
} from '@lingoquest/offline-engine';
import type { APIRequestContext, Page } from '@playwright/test';
import { click, exact, expect, initialChapterTimeout } from './helpers';
const catalogPath = '/chapter-packs/' + CHAPTER_CATALOG_FILE;
const wrapper = (page: Page, name: string) => page.locator(`[id="travel-step-id-${name}"]`);
export async function chapterRelease(id: string, request: APIRequestContext, path = catalogPath) {
  const response = await request.get(path);
  expect(response.ok(), path).toBe(true);
  const catalog: ChapterCatalog = await response.json();
  const entry = catalog.chapters[id];
  const core = await request.get(`/chapter-packs/${entry.revision}/${id}.json`);
  expect(core.ok()).toBe(true);
  const pack: ChapterPack = await core.json();
  expect(entry.voicePack).toBeDefined();
  const voice = await request.get(`/chapter-packs/${voiceManifestPath(entry.voicePack!)}`);
  expect(voice.ok()).toBe(true);
  const voices: VoicePackManifest = await voice.json();
  return { catalog, entry, pack, voices };
}

export async function explore(page: Page) {
  await page.goto('/');
  await page
    .getByRole('button', exact('Explorar primero'))
    .click({ timeout: initialChapterTimeout });
}

export async function openFromMap(page: Page, label: string, chapterId: string) {
  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, label);
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId(`chapter-lesson-${chapterId}`)).toBeVisible({
    timeout: initialChapterTimeout,
  });
}

export async function installedChapter(page: Page, id: string) {
  return page.evaluate(async (id) => {
    const get = (database: string, storeName: string, key: string) =>
      new Promise<string | undefined>((resolve, reject) => {
        const open = indexedDB.open(database);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains(storeName)) {
            db.close();
            resolve(undefined);
            return;
          }
          const item = db.transaction(storeName).objectStore(storeName).get(key);
          item.onsuccess = () => resolve(item.result);
          item.onerror = () => reject(item.error);
          db.close();
        };
      });
    const pack = await get('lingoquest-chapter-packs', 'packs', id);
    if (!pack) return undefined;
    const { revision } = JSON.parse(pack);
    const voice = await get(
      'lingoquest-voice-assets',
      'manifests',
      `lq_chapter_voice:${id}:${revision}`,
    );
    return { core: revision, voice: voice ? JSON.parse(voice).reference.revision : undefined };
  }, id);
}

export async function teach(page: Page, mission: TravelMission, step: TravelStep) {
  await expect(wrapper(page, step.id)).toBeVisible();
  if (step.type === 'dialogue') {
    await page
      .getByRole('button', { name: /^(Continuar|Escuchar la conversación|Completar misión)$/ })
      .click();
    return true;
  }
  if (step.type === 'teach') {
    const vocabulary = travelStepVocabulary(mission, step);
    for (const [index, word] of vocabulary.entries()) {
      await expect(page.getByRole('button', exact(`Escuchar: ${word.term}`))).toBeVisible();
      await click(
        page,
        index === vocabulary.length - 1 ? 'Ver la explicación' : 'Siguiente palabra',
      );
    }
    await expect(wrapper(page, step.id).getByTestId('grammar-workbench')).toBeVisible();
    await click(page, 'Probar en la historia');
    return true;
  }
  if (step.type === 'speak') {
    await click(page, 'Ahora no puedo hablar');
    return true;
  }
  return false;
}
