import type { Locator, Page } from '@playwright/test';
import { chapterRelease, openFromMap } from './adventure-helpers';
import {
  capture,
  click,
  enterApp,
  exact,
  expect,
  openHomeFoundationStudy,
  openLessons,
  readPlazaExample,
  readyOfflineShell,
  state,
  test,
} from './helpers';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('lq_setting:speech', JSON.stringify({ rate: 0.9 }));
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const { dataset } = document.body;
      dataset.playCount = String(Number(dataset.playCount ?? 0) + 1);
      this.addEventListener(
        'ended',
        () => {
          document.body.dataset.finishedRate = String(this.playbackRate);
        },
        { once: true },
      );
      return play.call(this);
    };
  });
  await enterApp(page);
});

function control(page: Page, rate: number) {
  return page.getByRole('button', exact(`Velocidad de reproducción ${rate}×`));
}

async function selectSlow(page: Page) {
  await control(page, 0.9).click();
  await page.getByRole('radio', exact('Lenta 0.75×')).click();
  await expect(control(page, 0.75)).toBeVisible();
}

async function expectPlayback(page: Page, trigger: Locator, rate = 0.75) {
  const body = page.locator('body');
  await body.evaluate((element) => element.removeAttribute('data-finished-rate'));
  await trigger.click();
  await expect(body).toHaveAttribute('data-finished-rate', String(rate));
  await expect(control(page, rate)).toBeVisible();
}

test('quick review opens at the saved 0.6× and records slow listening only after playback', async ({
  page,
  context,
}) => {
  await readyOfflineShell(page, context);
  await click(page, 'Configuración');
  await page.getByRole('radio', exact('Velocidad 0.6×')).click();
  await click(page, 'Cerrar configuración');
  await openLessons(page);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await click(page, 'Cerrar y volver');
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Mis habilidades');
  await page
    .getByTestId('learning-review-listening:lex.u01_l01_v02')
    .getByRole('button', { name: /^Abrir repaso rápido:/ })
    .click();
  const question = page.getByTestId('exercise-travel_hello_recognize');
  await expect(question).toContainText('¿Qué significa el saludo?');
  await expect(control(page, 0.6)).toBeVisible();
  await control(page, 0.6).click();
  await page.getByRole('radio', exact('Normal 1×')).click();
  await expect(control(page, 1)).toBeVisible();
  await expect(page.getByText('Práctica sin ayuda', { exact: true })).toBeVisible();
  await click(page, 'Configuración de voz');
  await expect(page.getByRole('radio', exact('Velocidad 0.6×'))).toBeChecked();
  await page.getByRole('radio', exact('Velocidad 0.6×')).click();
  await click(page, 'Cerrar configuración');
  await expect(control(page, 0.6)).toBeVisible();
  await question.getByRole('radio', exact('Hola')).click();
  const submit = page.getByRole('button', exact('Comprobar respuesta'));
  await expect(submit).toBeDisabled();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el mensaje')), 0.6);
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  expect(
    (await state(page)).unifiedLearning.evidence.find(
      (event) => event.source === 'review' && event.exerciseId === 'travel_hello_recognize',
    ),
  ).toMatchObject({ independent: false, listening: { mode: 'supported', rate: 0.6 } });
});

test('a listening exercise autoplays once at the saved 0.9× and can be replayed', async ({
  page,
}) => {
  await openLessons(page);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await expect(control(page, 0.9)).toBeVisible();
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({ mode: 'supported', rate: 0.9 });
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-finished-rate', '0.9');
  const count = Number(await body.getAttribute('data-play-count'));
  await page
    .getByTestId('exercise-travel_hello_recognize')
    .getByRole('radio', exact('Hola'))
    .click();
  await click(page, 'Configuración de voz');
  await click(page, 'Cerrar configuración');
  await expect(control(page, 0.9)).toBeVisible();
  await expect(body).toHaveAttribute('data-play-count', String(count));
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el saludo de Sam')), 0.9);
  await expect(body).toHaveAttribute('data-play-count', String(count + 1));
});

test('turning off autoplay keeps a new listening exercise silent until manual playback', async ({
  page,
}) => {
  await click(page, 'Configuración');
  await page
    .getByRole('switch', exact('Reproducir automáticamente diálogos y ejercicios de escucha'))
    .click();
  await click(page, 'Cerrar configuración');
  await openHomeFoundationStudy(page, 'foundation-greetings');
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-finished-rate', '0.9');
  const before = await body.getAttribute('data-play-count');
  await click(page, 'Probar en la historia');
  await control(page, 0.9).click();
  await page.getByRole('radio', exact('Un poco más lenta 0.9×')).click();
  await page.getByRole('radio', exact('Saluda')).click();
  await expect(page.getByRole('button', exact('Comprobar respuesta'))).toBeDisabled();
  expect(await body.getAttribute('data-play-count')).toBe(before);
  expect((await state(page)).travel.active?.guidedListening).toBeUndefined();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el mensaje')), 0.9);
  await expect(page.getByRole('button', exact('Comprobar respuesta'))).toBeEnabled();
});

test('guided listening follows 1× and 1.25× immediately and its menu floats over the lesson', async ({
  page,
}) => {
  await openHomeFoundationStudy(page, 'foundation-greetings');
  await click(page, 'Probar en la historia');
  const hear = page.getByRole('button', exact('Escuchar el mensaje'));
  const listening = async () => (await state(page)).travel.active?.listening;
  await expect.poll(listening).toMatchObject({ mode: 'supported', rate: 0.9 });
  await expect(page.locator('body')).toHaveAttribute('data-finished-rate', '0.9');
  for (const rate of [1, 1.25]) {
    await click(page, 'Configuración de voz');
    const option = page.getByRole('radio', exact(`Velocidad ${rate}×`));
    await option.click();
    await expect(option).toBeChecked();
    await expect(page.getByRole('button', exact('Guardar configuración de voz'))).toHaveCount(0);
    if (rate === 1.25) await capture(page, 'voice-settings');
    await click(page, 'Cerrar configuración');
    await expect(control(page, rate)).toBeVisible();
    await expectPlayback(page, hear, rate);
    await expect.poll(listening).toMatchObject({ mode: 'supported', rate });
  }
  const speed = control(page, 1.25);
  const transcript = page.getByRole('button', exact('Leer la transcripción'));
  const menu = page.getByRole('radiogroup', exact('Velocidad de reproducción'));
  await speed.evaluate((button) => button.scrollIntoView({ block: 'center' }));
  const positions = () =>
    Promise.all([hear.boundingBox(), speed.boundingBox(), transcript.boundingBox()]);
  const before = await positions();
  await speed.click();
  await expect(menu.getByRole('radio', exact('Rápida 1.25×'))).toBeChecked();
  await expect(menu).toBeInViewport({ ratio: 1 });
  expect(await positions()).toEqual(before);
  await capture(page, 'floating-speed-menu');
  await page.mouse.click(5, 5);
  await expect(menu).toBeHidden();
  expect(await positions()).toEqual(before);
  await speed.click();
  await menu.getByRole('radio', exact('Normal 1×')).click();
  await expect(menu).toBeHidden();
  await expectPlayback(page, hear, 1);
  await click(page, 'Configuración de voz');
  await expect(page.getByRole('radio', exact('Velocidad 1.25×'))).toBeChecked();
});

test('a short screen keeps the speed menu reachable in dark mode', async ({ page }) => {
  await click(page, 'Cambiar tema');
  await page.getByRole('radio', exact('Oscuro')).click();
  await click(page, 'Cerrar apariencia');
  await click(page, 'Configuración');
  const normal = page.getByRole('radio', exact('Velocidad 1×'));
  await normal.click();
  await expect(normal).toBeChecked();
  await capture(page, 'voice-settings-dark');
  await click(page, 'Cerrar configuración');
  await openHomeFoundationStudy(page, 'foundation-greetings');
  await click(page, 'Probar en la historia');
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({ mode: 'independent', rate: 1 });
  await page.setViewportSize({ width: 320, height: 420 });
  const trigger = control(page, 1);
  const menu = page.getByRole('radiogroup', exact('Velocidad de reproducción'));
  await trigger.evaluate((button) => button.scrollIntoView({ block: 'center' }));
  await trigger.click();
  await expect(menu.getByRole('radio', exact('Normal 1×'))).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await trigger.click();
  await menu.getByRole('radio', exact('Rápida 1.25×')).click();
  await expect(control(page, 1.25)).toBeInViewport();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el mensaje')), 1.25);
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({ mode: 'supported', rate: 1.25 });
});

test('a chapter listening question inherits the chapter speed and keeps its guided status', async ({
  page,
  context,
  request,
}) => {
  const { pack } = await chapterRelease('brazil', request);
  await openFromMap(page, '5. Salvador', 'brazil');
  await readyOfflineShell(page, context);
  const { options, answerIndex } = pack.lesson.question;
  await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
  await control(page, 0.9).first().click();
  await page.getByRole('radio', exact('Lenta 0.75×')).click();
  await expect(control(page, 0.75)).toHaveCount(2);
  await click(page, 'Escuchar el mensaje');
  await expect(page.locator('body')).toHaveAttribute('data-finished-rate', '0.75');
  await control(page, 0.75).last().click();
  await page.getByRole('radio', exact('Normal 1×')).click();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el mensaje')), 1);
  await page.getByRole('radio', exact(options[answerIndex])).click();
  await click(page, 'Comprobar respuesta');
  await expect(page.getByText(/^¡Muy bien!/)).toBeVisible();
  expect(
    (await state(page)).unifiedLearning.evidence.find(
      (event) => event.exerciseId === 'published.brazil.card-1.question',
    ),
  ).toMatchObject({ independent: false, listening: { mode: 'supported', rate: 1 } });
});

test('travel vocabulary and grammar keep the speed across examples offline', async ({
  page,
  context,
}) => {
  await readyOfflineShell(page, context);
  await click(page, 'Palabras del viaje');
  await selectSlow(page);
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: Hi')));
  await expectPlayback(page, page.getByRole('button', exact('Escuchar ejemplo')).first());
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: I am')));
  await page.getByRole('tab', exact('Objetos perdidos')).click();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: blue')), 0.9);

  await click(page, 'Manual de gramática');
  const grammar = page.getByTestId('grammar-workbench');
  await grammar.getByRole('tab', exact('Ejemplo 1')).click();
  await selectSlow(page);
  await expectPlayback(page, grammar.getByRole('button', exact('Escuchar frase')));
  await grammar.getByRole('tab', exact('Ejemplo 2')).click();
  await expectPlayback(page, grammar.getByRole('button', exact('Escuchar frase')));
});

test('pronunciation shares speed between the list, practice panel and the next drill', async ({
  page,
}) => {
  await click(page, 'Practicar pronunciación');
  await selectSlow(page);
  const drills = page.getByRole('button', { name: /^Practicar: / });
  await drills.first().click();
  const example = page.getByRole('button', exact('Escuchar ejemplo'));
  await expectPlayback(page, example);
  await control(page, 0.75).click();
  await page.getByRole('radio', exact('Rápida 1.25×')).click();
  await click(page, 'Ahora no puedo hablar');
  await expect(control(page, 1.25)).toBeVisible();
  await drills.nth(1).click();
  await expectPlayback(page, example, 1.25);
  await click(page, 'Cerrar y volver');
  await click(page, 'Cerrar y volver');
  await click(page, 'Practicar pronunciación');
  await expect(control(page, 0.9)).toBeVisible();
});

test('textbook vocabulary carries the selected rate into autoplay and manual examples', async ({
  page,
}) => {
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Cursos A1–A2');
  await click(page, '¡Hola! Mucho gusto');
  await page
    .getByTestId('textbook-lesson-u01_l01')
    .getByRole('button', exact('Empezar lección'))
    .click();
  await expectPlayback(page, page.getByRole('button', exact('Conocer las palabras')), 0.9);
  await selectSlow(page);
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: Hello, Ana.')));
  await expectPlayback(page, page.getByRole('button', exact('Siguiente palabra')));
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: Hi, Luis.')));
});

test('a travel lesson keeps the same speed for the next word and its example', async ({
  page,
  context,
}) => {
  await openFromMap(page, '2. Ciudad de México', 'mexico');
  await readyOfflineShell(page, context);
  await click(page, 'Practicar las misiones');
  await expectPlayback(page, page.getByRole('button', exact('Tu día en la agenda')), 0.9);
  await selectSlow(page);
  await expectPlayback(page, page.getByRole('button', exact('Escuchar: work')));
  await expectPlayback(page, page.getByRole('button', exact('Siguiente palabra')));
  await expect(page.getByRole('button', exact('Escuchar: study'))).toBeVisible();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar ejemplo')));
});

test('a downloaded chapter uses the same speed for dialogue, vocabulary and the model', async ({
  page,
  request,
  context,
}) => {
  const { pack } = await chapterRelease('london', request);
  await openFromMap(page, '10. Londres', 'london');
  await readyOfflineShell(page, context);
  const chapter = page.getByTestId('chapter-lesson-london');
  const hear = (phrase: string) => chapter.getByRole('button', exact(`Escuchar ${phrase}`)).first();
  const line = pack.lesson.dialogue[0].en;
  const clips = await page.evaluateHandle(() => {
    const play = HTMLMediaElement.prototype.play;
    const held: HTMLMediaElement[] = [];
    HTMLMediaElement.prototype.play = function () {
      if (held.length < 2) {
        this.loop = true;
        held.push(this);
      }
      return play.call(this);
    };
    return held;
  });
  const playingRates = () =>
    clips.evaluate((held) =>
      held.filter((clip) => !clip.paused && clip.currentTime > 0).map((clip) => clip.playbackRate),
    );
  await hear(line).click();
  await expect.poll(playingRates).toEqual([0.9]);
  await selectSlow(page);
  await expect.poll(playingRates).toEqual([0.75]);
  await chapter
    .getByRole('button', exact(`Detener ${line}`))
    .first()
    .click();
  await expect.poll(playingRates).toEqual([]);
  expect(await clips.evaluate((held) => held.map((clip) => clip.getAttribute('src')))).toEqual([
    null,
    null,
  ]);
  await expectPlayback(page, hear(line));
  await expectPlayback(page, hear(pack.lesson.vocabulary[0].en));
  await click(page, 'Ver un modelo');
  await expectPlayback(page, hear(pack.lesson.model.en));
});

test('the floating menu stays open when the automatic 1.25× message finishes', async ({ page }) => {
  await click(page, 'Configuración');
  await page.getByRole('radio', exact('Velocidad 1.25×')).click();
  await click(page, 'Cerrar configuración');
  await openHomeFoundationStudy(page, 'foundation-greetings');
  await expect(page.locator('body')).toHaveAttribute('data-finished-rate', '1.25');
  const clip = await page.evaluateHandle(() => {
    const play = HTMLMediaElement.prototype.play;
    const held: HTMLMediaElement[] = [];
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = play;
      this.loop = true;
      held.push(this);
      return play.call(this);
    };
    return held;
  });
  await click(page, 'Probar en la historia');
  await expect.poll(() => clip.evaluate(([message]) => message?.playbackRate)).toBe(1.25);
  await control(page, 1.25).click();
  const selected = page.getByRole('radio', exact('Rápida 1.25×'));
  await expect(selected).toBeChecked();
  await clip.evaluate(([message]) => {
    message.loop = false;
  });
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({ rate: 1.25, mode: 'supported' });
  await expect(selected).toBeChecked();
  await page.getByRole('radio', exact('Normal 1×')).click();
  await expect(control(page, 1)).toBeVisible();
});
