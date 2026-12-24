import type { Locator, Page } from '@playwright/test';
import { chapterRelease, openFromMap } from './adventure-helpers';
import {
  click,
  enterApp,
  exact,
  expect,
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
  await click(page, 'Guardar configuración de voz');
  await expect(page.getByText('Configuración de voz guardada en este dispositivo.')).toBeVisible();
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
  await expect(page.getByText('1× · Velocidad normal')).toHaveCount(0);
  await click(page, 'Comprobar mi comprensión');
  await expect(page.getByText('1× · Velocidad normal')).toBeVisible();
  await click(page, 'Configuración de voz');
  await expect(page.getByRole('radio', exact('Velocidad 0.6×'))).toBeChecked();
  await click(page, 'Guardar configuración de voz');
  await expect(page.getByText('Configuración de voz guardada en este dispositivo.')).toBeVisible();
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

test('a listening exercise uses the saved 0.9× without slowing it a second time', async ({
  page,
}) => {
  await openLessons(page);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await expect(control(page, 0.9)).toBeVisible();
  expect((await state(page)).travel.active?.guidedListening).toBeUndefined();
  await expectPlayback(page, page.getByRole('button', exact('Escuchar el saludo de Sam')), 0.9);
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({
      mode: 'supported',
      rate: 0.9,
    });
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
