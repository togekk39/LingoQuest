import type { ChapterPack } from '@lingoquest/course-pack';
import { chapter, homeContentFromPack, installHomeContent } from '@lingoquest/offline-engine';
import { getInstalledChapter, removeAllInstalledChapters } from './chapterPacks';
import { restoreBundledCourse } from './coursePacks';

let homeReady = true;

export async function restoreDownloadedContent(manualDownload = false): Promise<boolean> {
  const pack = await getInstalledChapter('home');
  if (pack) await applyDownloadedContent(pack);
  homeReady = !!pack || !manualDownload;
  return homeReady;
}

export async function applyDownloadedContent(pack: ChapterPack): Promise<boolean> {
  const home = homeContentFromPack(pack);
  if (home?.audit && home.chapter.revision >= chapter.revision) installHomeContent(home);
  if (home) homeReady = true;
  return homeReady;
}

export async function removeDownloadedContent(_chapterId: string): Promise<boolean> {
  return homeReady;
}

export async function clearDownloadedContent() {
  await removeAllInstalledChapters();
  await restoreBundledCourse();
  installHomeContent();
  homeReady = false;
  return homeReady;
}
