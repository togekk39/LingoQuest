import { readFileSync } from 'node:fs';
import { test, expect, click, exact, enterApp, readyOfflineShell, state } from './helpers';

test('older course history survives in a format 2 backup', async ({ page }) => {
  await enterApp(page);
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const s = JSON.parse(localStorage.getItem(key)!);
    s.completedLessons = ['u01_l01'];
    s.xp = 25;
    localStorage.setItem(key, JSON.stringify(s));
  });
  await page.reload();
  await page.getByRole('tab', exact('Perfil')).click();
  await expect(page.getByText('Misiones completadas', { exact: true })).toBeVisible();
  await expect(page.getByText('Contenido sin conexión', { exact: true })).toHaveCount(0);
  const download = page.waitForEvent('download');
  await click(page, 'Exportar mis datos');
  const output = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(output.state.completedLessons).toEqual(['u01_l01']);
  expect(output.state.xp).toBe(25);
  expect((await state(page)).travel.completed).toEqual({});
});

test('an offline backup restores all courses after a confirmed progress reset', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await enterApp(page);
  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, '2. Ciudad de México');
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId('chapter-lesson-mexico')).toBeVisible();
  await click(page, 'Cerrar y volver');
  await readyOfflineShell(page, context);
  await page.evaluate(() => {
    const key = 'lq_offline_state_v1';
    const saved = JSON.parse(localStorage.getItem(key)!);
    const date = new Date().toISOString();
    saved.user.name = 'María';
    saved.user.goalMinutes = 15;
    saved.xp = 25;
    saved.completedLessons = ['u01_l01'];
    saved.travel.note = 'A postcard';
    saved.chapterProgress = {
      mexico: { travel: { completed: {}, stamps: { mexico: date } } },
    };
    localStorage.setItem(key, JSON.stringify(saved));
    localStorage.setItem('lq_setting:storyGuideStage', '"done"');
    localStorage.setItem('lq_setting:speech', '{"rate":0.75}');
  });
  await page.reload();
  await page.getByRole('tab', exact('Perfil')).click();
  const download = page.waitForEvent('download');
  await click(page, 'Exportar mis datos');
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^lingoquest-respaldo-\d{4}-\d\d-\d\dT.*\.json$/);
  const backup = readFileSync(await file.path());
  const before = await state(page);
  expect(JSON.parse(backup.toString())).toMatchObject({
    format: 'lingoquest-backup',
    formatVersion: 2,
    state: before,
  });
  const reset = 'Borrar progreso de todos los cursos';
  await click(page, reset);
  await click(page, 'Cancelar');
  expect(await state(page)).toEqual(before);
  await click(page, reset);
  await click(page, 'Borrar todo el progreso');
  await expect(page.getByText('Progreso borrado. Conservas tu perfil y tus cursos.')).toBeVisible();
  const cleared = await state(page);
  expect(cleared.user).toEqual(before.user);
  expect(cleared).toMatchObject({
    xp: 0,
    completedLessons: [],
    unifiedLearning: { evidence: [] },
    travel: { country: 'HN', stamps: {}, completed: {} },
  });
  expect(cleared).not.toHaveProperty('chapterProgress');
  expect(cleared.travel).not.toHaveProperty('note');
  expect(await page.evaluate(() => localStorage.getItem('lq_setting:storyGuideStage'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('lq_setting:speech'))).toBe(
    '{"rate":0.75}',
  );
  await page.reload();
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible();
  await page.getByRole('tab', exact('Perfil')).click();
  const picker = page.waitForEvent('filechooser');
  await click(page, 'Restaurar respaldo');
  await (
    await picker
  ).setFiles({ name: file.suggestedFilename(), mimeType: 'application/json', buffer: backup });
  await click(page, 'Reemplazar con este respaldo');
  await expect(page.getByText('Respaldo restaurado en este dispositivo.')).toBeVisible();
  expect(await state(page)).toMatchObject(before);
  await page.getByRole('tab', exact('Mapa')).click();
  await click(page, '2. Ciudad de México');
  await click(page, 'Abrir capítulo');
  await expect(page.getByTestId('chapter-lesson-mexico')).toBeVisible();
});

test('startup recovery can save unreadable data and remove downloads independently', async ({
  page,
}) => {
  await enterApp(page);
  const original = '{"formatVersion":2,"truncated"';
  await page.evaluate((text) => localStorage.setItem('lq_offline_state_v1', text), original);
  await page.reload();
  const download = page.waitForEvent('download');
  await click(page, 'Guardar copia de los datos anteriores');
  expect(readFileSync(await (await download).path(), 'utf8')).toBe(original);
  await click(page, 'Borrar todos los cursos descargados');
  await click(page, 'Borrar todas las descargas');
  await expect(page.getByText(/^Cursos eliminados\./)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('lq_offline_state_v1'))).toBe(original);
  await click(page, 'Restablecer datos locales');
  await click(page, 'Borrar progreso de este dispositivo');
  await expect(page.getByRole('button', exact('Preparar la aventura'))).toBeVisible();
  expect((await state(page)).xp).toBe(0);
});
