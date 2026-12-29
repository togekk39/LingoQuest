import {
  resumeBagReturn,
  test,
  expect,
  click,
  enterApp,
  exact,
  playRouteTo,
  readyOfflineShell,
  state,
  traceVoiceMedia,
  traceUnexpectedSystemVoice,
  answerTravelText,
} from './helpers';

test.use({
  viewport: { width: 360, height: 568 },
  isMobile: true,
  hasTouch: true,
  permissions: [],
});

test('installed Home route on a short screen without network or microphone', async ({
  page,
  context,
  networkGuard,
}, info) => {
  test.setTimeout(180000);
  const completed = await traceVoiceMedia(page);
  const system = await traceUnexpectedSystemVoice(page);
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        'ended',
        () => {
          document.body.dataset.finishedRate = String(this.playbackRate);
        },
        { once: true },
      );
      return original.call(this);
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  await page.reload();
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible();
  expect(await page.evaluate(() => navigator.onLine)).toBe(false);
  async function study(place: string) {
    await page.getByRole('tab', exact('Aprender')).click();
    await page.getByRole('tab', exact(place)).click();
    await click(page, 'Abrir misión');
    await click(page, 'Continuar');
  }
  async function typeAnswer(id: string, text: string) {
    const exercise = page.getByTestId('exercise-' + id);
    const input = exercise.getByRole('textbox', exact('Tu respuesta en inglés'));
    const submit = page.getByRole('button', exact('Comprobar respuesta'));
    await input.focus();
    await page.setViewportSize({ width: 360, height: 350 });
    await input.fill(text);
    await input.scrollIntoViewIfNeeded();
    await expect(input).toBeInViewport({ ratio: 0.9 });
    await expect(submit).toBeInViewport({ ratio: 0.9 });
    await page.screenshot({ path: info.outputPath(id + '.png') });
    await submit.click();
    await expect(page.getByTestId('answer-feedback')).toBeVisible();
    await page.setViewportSize({ width: 360, height: 568 });
    await click(page, 'Seguir la historia');
    await expect(exercise).toBeHidden();
  }
  await study('La parada');
  await playRouteTo(page, 'bus_stop');
  const replay = page
    .getByTestId('grammar-workbench')
    .getByRole('button', exact('Escuchar: bus stop'));
  const speed = page.getByRole('button', { name: /^Velocidad de reproducción / });
  for (const [rate, label] of [
    [1, 'Normal'],
    [0.75, 'Lenta'],
  ] as const) {
    if ((await speed.getAttribute('aria-label')) !== 'Velocidad de reproducción ' + rate + '×') {
      await speed.click();
      await page.getByRole('radio', exact(label + ' ' + rate + '×')).click();
    }
    const before = (await completed()).length;
    await replay.click();
    await expect.poll(async () => (await completed()).length).toBeGreaterThan(before);
    await expect(page.locator('body')).toHaveAttribute('data-finished-rate', String(rate));
  }
  const clips = await completed();
  expect(clips.at(-1)).toEqual(clips.at(-2));
  await page.screenshot({ path: info.outputPath('bus-stop.png') });
  await playRouteTo(page, 'travel_bus_listen');
  await click(page, 'Leer la transcripción');
  await playRouteTo(page, 'travel_bus_dictation');
  await click(page, 'Leer la transcripción');
  await answerTravelText(page, 'travel_bus_dictation', 'It is next to the park.');
  await typeAnswer('travel_bus_ask', 'Where is the bus stop?');
  await playRouteTo(page, 'bus_lost');
  await click(page, 'Completar misión');
  await click(page, 'Volver al viaje');
  await study('Objetos perdidos');
  await playRouteTo(page, 'bag_blue');
  await expect(page.getByRole('button', exact('Probar en la historia'))).toBeEnabled();
  await page.screenshot({ path: info.outputPath('bag-blue.png'), animations: 'disabled' });
  await playRouteTo(page, 'travel_bag_write');
  await typeAnswer('travel_bag_write', 'It’s blue.');
  await answerTravelText(page, 'travel_bag_transfer', 'It is red.');
  await click(page, 'Ahora no puedo hablar');
  await click(page, 'Completar misión');
  await expect(page.getByText('¡Misión completada!')).toBeVisible();
  const saved = await state(page);
  expect(Object.keys(saved.homeStudy!.completed).sort()).toEqual(['bag', 'bus']);
  expect(saved.travel.stamps).toEqual({});
  expect(saved.story?.inventory ?? {}).toEqual({});
  await click(page, 'Volver al viaje');
  await resumeBagReturn(page);
  await expect(page.getByText('Sello obtenido · Primer encuentro')).toBeVisible();
  const next = page.getByRole('button', exact('Continuar a Ciudad de México'));
  await expect(next).toBeEnabled();
  await page.screenshot({ path: info.outputPath('chapter-complete.png') });
  expect((await state(page)).story?.inventory['sam-postcard']).toBeTruthy();
  expect(await system()).toBe(0);
  expect(networkGuard.attempted.filter((url) => url.includes('/mexico.json'))).toEqual([]);
});
