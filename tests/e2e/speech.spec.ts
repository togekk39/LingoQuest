import {
  test,
  expect,
  enterApp,
  labelFirstChapterAudio,
  openLessons,
  openHomeFoundationStudy,
  answerTravelText,
  finishGreetingPractice,
  readPlazaExample,
  state,
  readyOfflineShell,
  click,
  exact,
  traceVoiceMedia,
  capture,
} from './helpers';
import type { APIRequestContext, Page } from '@playwright/test';
import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  voiceManifestPath,
  type ChapterCatalog,
  type VoicePackManifest,
} from '@lingoquest/course-pack';

async function installSpeechFixture(page: Page, noVoices = false) {
  await page.addInitScript((noVoices) => {
    const fixture = window as any;
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        text: string;
        voice = null;
        rate = 1;
        constructor(text: string) {
          this.text = text;
        }
      },
    });
    fixture.__speechCalls = [];
    fixture.__voiceReads = 0;
    fixture.__speechCancels = 0;
    fixture.__speechFailure = false;
    fixture.__speechVoices = noVoices
      ? []
      : [
          {
            name: 'English US local',
            lang: 'en-US',
            voiceURI: 'local-us',
            localService: true,
            default: false,
          },
          {
            name: 'English UK system',
            lang: 'en-GB',
            voiceURI: 'local-gb',
            localService: true,
            default: true,
          },
          {
            name: 'Remote English',
            lang: 'en-US',
            voiceURI: 'cloud-us',
            localService: false,
            default: false,
          },
          {
            name: 'Español local',
            lang: 'es-MX',
            voiceURI: 'local-es',
            localService: true,
            default: false,
          },
        ];
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => {
          fixture.__voiceReads++;
          return fixture.__speechVoices;
        },
        speak: (utterance: SpeechSynthesisUtterance) => {
          fixture.__speechCalls.push({
            text: utterance.text,
            voice: utterance.voice?.voiceURI,
            language: utterance.lang,
            rate: utterance.rate,
          });
          const finish = () =>
            fixture.__speechFailure
              ? utterance.onerror?.({} as SpeechSynthesisErrorEvent)
              : utterance.onend?.({} as SpeechSynthesisEvent);
          if (fixture.__holdSpeech) fixture.__finishSpeech = finish;
          else setTimeout(finish, 30);
        },
        cancel: () => fixture.__speechCancels++,
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  }, noVoices);
}
test('travel sentences and words use downloaded audio with zero system TTS calls', async ({
  page,
  context,
  request,
}) => {
  await installSpeechFixture(page, true);
  await labelFirstChapterAudio(page, request, {
    hi: 'Hi',
    full: 'I am',
    short: "I'm",
  });
  await page.addInitScript(() => {
    const playback: { event: 'start' | 'end'; clip?: string }[] = [];
    Object.assign(window, { playback });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const record = async (event: 'start' | 'end') => {
        const clip = await window.chapterAudioLabel(this.currentSrc);
        playback.push({ event, clip });
      };
      this.addEventListener('ended', () => void record('end'), { once: true });
      const result = play.call(this);
      void result.then(() => record('start')).catch(() => {});
      return result;
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  const playback = () =>
    page.evaluate(() => (window as any).playback as { event: string; clip?: string }[]);
  const clipPlays = (clip: string) =>
    playback().then(
      (events) =>
        events.filter(({ event, clip: played }) => event === 'start' && played === clip).length,
    );
  await openLessons(page);
  await click(page, 'Continuar');
  await expect.poll(() => clipPlays('hi')).toBe(1);
  await expect(page.getByText('Hola', { exact: true })).toBeVisible();
  await expect(page.getByText(/Audio descargado/)).toBeVisible();
  await click(page, 'Escuchar: Hi');
  await expect.poll(() => clipPlays('hi')).toBe(2);
  await readPlazaExample(page, 'Hi');
  await finishGreetingPractice(page, 'Ana');
  await answerTravelText(page, 'travel_hello_write', 'Hi, I am Ana.');
  const beforeGrammar = (await playback()).length;
  await click(page, 'Ahora no puedo hablar');
  await expect
    .poll(async () => {
      const events = (await playback()).slice(beforeGrammar);
      const start = events.findIndex(({ event, clip }) => event === 'start' && clip === 'full');
      return start < 0
        ? []
        : events
            .slice(start)
            .flatMap(({ event, clip }) =>
              clip === 'full' || clip === 'short' ? [`${clip} ${event}`] : [],
            );
    })
    .toEqual(['full start', 'full end', 'short start', 'short end']);
  await expect(page.getByRole('button', exact("Escuchar: I'm"))).toBeVisible();
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
  expect(await page.evaluate(() => (window as any).__voiceReads)).toBe(0);
});

test('selecting a grammar example unloads the prior clip when pausing fails', async ({
  page,
  request,
}) => {
  const uncaught: string[] = [];
  page.on('pageerror', (error) => uncaught.push(error.message));
  await installSpeechFixture(page);
  await labelFirstChapterAudio(page, request, { first: 'I am', next: 'My name is' });
  await page.addInitScript(() => {
    const session = window as any;
    session.__voiceEvents = [];
    session.__holdVoice = true;
    session.__pauseFailures = 0;
    const play = HTMLMediaElement.prototype.play;
    const pause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.play = function () {
      const source = this.src;
      if (session.__holdVoice) {
        this.loop = true;
        session.__heldAudio = this;
        session.__heldSource = source;
      }
      return play.call(this).then(async () => {
        const label = await window.chapterAudioLabel(source);
        if (label) session.__voiceEvents.push(label);
      });
    };
    HTMLMediaElement.prototype.pause = function () {
      if (session.__holdVoice && session.__heldAudio === this) {
        session.__pauseFailures++;
        throw new Error('Could not pause the active clip');
      }
      pause.call(this);
    };
  });
  await enterApp(page);
  const events = () => page.evaluate(() => (window as any).__voiceEvents as string[]);
  const sourceIsPlayable = () =>
    page.evaluate(async () => {
      const source = (window as any).__heldSource as string;
      return (
        source.startsWith('blob:') &&
        (await fetch(source).then(
          (r) => r.ok,
          () => false,
        ))
      );
    });
  await page.getByRole('tab', exact('Aprender')).click();
  await click(page, 'Manual de gramática');
  await expect.poll(events).toEqual(['first']);
  expect(await sourceIsPlayable()).toBe(true);
  await page.getByRole('tab', exact('Ejemplo 2')).click();
  await expect.poll(sourceIsPlayable).toBe(false);
  expect(
    await page.evaluate(() => {
      const session = window as any;
      return { failures: session.__pauseFailures, source: session.__heldAudio.getAttribute('src') };
    }),
  ).toEqual({ failures: 1, source: null });
  await page.evaluate(() => ((window as any).__holdVoice = false));
  expect(await events()).toEqual(['first']);
  await click(page, 'Escuchar frase');
  await expect.poll(events).toEqual(['first', 'next']);
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
  expect(uncaught).toEqual([]);
});

async function previewVoice(page: Page) {
  await click(page, 'Configuración');
  await click(page, 'Probar voz del sistema');
}

async function homeVoiceManifest(request: APIRequestContext): Promise<VoicePackManifest> {
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  return (
    await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.home.voicePack!)}`)
  ).json();
}

async function removeDownloadedVoiceAssets(page: Page, digests: string[]) {
  await page.evaluate(
    (digests) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('lingoquest-voice-assets');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const database = open.result;
          const transaction = database.transaction('audio', 'readwrite');
          const audio = transaction.objectStore('audio');
          for (const digest of digests) audio.delete(digest);
          transaction.oncomplete = () => {
            database.close();
            resolve();
          };
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    digests,
  );
}

test('the system fallback is opt-in and packaged examples still use the saved playback rate', async ({
  page,
  context,
  request,
}) => {
  await installSpeechFixture(page);
  await labelFirstChapterAudio(page, request, { example: 'Hi' });
  await page.addInitScript(() => {
    const session = window as any;
    session.__exampleRates = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const rate = this.playbackRate;
      const source = this.src;
      return play.call(this).then(async () => {
        if ((await window.chapterAudioLabel(source)) === 'example')
          session.__exampleRates.push(rate);
      });
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  const speechCalls = () => page.evaluate(() => (window as any).__speechCalls);
  const lastRate = () => page.evaluate(() => (window as any).__exampleRates.at(-1));
  await openLessons(page);
  await click(page, 'Continuar');
  expect(await speechCalls()).toEqual([]);
  await click(page, 'Velocidad de reproducción 1×');
  await page.getByRole('radio', exact('Muy lenta 0.6×')).click();
  await click(page, 'Escuchar: Hi');
  await expect.poll(lastRate).toBe(0.6);
  await click(page, 'Configuración de voz');
  const fallback = page.getByRole('switch', exact('Permitir voz del sistema como respaldo'));
  await expect(fallback).not.toBeChecked();
  await fallback.click();
  await expect(fallback).toBeChecked();
  await expect(page.getByRole('radio', exact('Predeterminada del sistema'))).toBeChecked();
  await expect(page.getByRole('radio', { name: /Remote English|Español local/ })).toHaveCount(0);
  await page.getByRole('radio', { name: /English US local/ }).click();
  await page.getByRole('radio', exact('Velocidad 0.75×')).click();
  await click(page, 'Probar voz del sistema');
  await expect
    .poll(async () => (await speechCalls()).at(-1))
    .toMatchObject({
      voice: 'local-us',
      language: 'en-US',
      rate: 0.75,
    });
  await click(page, 'Cerrar configuración');
  await click(page, 'Escuchar: Hi');
  await expect.poll(lastRate).toBe(0.75);
  expect(await speechCalls()).toHaveLength(1);
  await page.reload();
  await click(page, 'Palabras del viaje');
  await click(page, 'Configuración de voz');
  await expect(page.getByRole('radio', { name: /English US local/ })).toBeChecked();
  await expect(page.getByRole('radio', exact('Velocidad 0.75×'))).toBeChecked();
  await expect(fallback).toBeChecked();
});

test('optional textbook references prefer recordings and use only opted-in local English fallback', async ({
  page,
  context,
  request,
}) => {
  const vocabulary = 'Hello, Ana.';
  const grammar = 'You are my friend.';
  const recorded = 'I am Ana.';
  await installSpeechFixture(page);
  const completedDigests = await traceVoiceMedia(page);
  const manifest = await homeVoiceManifest(request);
  const vocabularyClip = findVoiceAsset(manifest, 'home', {
    phrase: vocabulary,
    purpose: 'vocabulary-example',
  })?.asset;
  const grammarClip = findVoiceAsset(manifest, 'home', {
    phrase: grammar,
    purpose: 'grammar-example',
  })?.asset;
  const recordedClip = findVoiceAsset(manifest, 'home', {
    phrase: recorded,
    purpose: 'grammar-example',
  })?.asset;
  expect(vocabularyClip).toBeDefined();
  expect(grammarClip).toBeDefined();
  expect(recordedClip).toMatchObject({ engine: 'kokoro-onnx', profileId: 'narrator.us.v1' });
  const speechCalls = () => page.evaluate(() => (window as any).__speechCalls);
  const missing = page.getByText(/^Audio no disponible/);
  const openReference = async () => {
    await page.getByRole('tab', exact('Aprender')).click();
    await click(page, 'Cursos A1–A2');
    await click(page, '¡Hola! Mucho gusto');
    await page
      .getByTestId('textbook-lesson-u01_l01')
      .getByRole('button', exact('Consultar vocabulario y gramática'))
      .click();
  };

  await enterApp(page);
  await readyOfflineShell(page, context);
  await removeDownloadedVoiceAssets(page, [grammarClip!.sha256, vocabularyClip!.sha256]);
  await openReference();
  await click(page, `Escuchar: ${grammar}`);
  await expect(missing).toBeVisible();
  expect(await speechCalls()).toEqual([]);

  await page.reload();
  await click(page, 'Configuración');
  const fallback = page.getByRole('switch', exact('Permitir voz del sistema como respaldo'));
  await expect(fallback).not.toBeChecked();
  await fallback.click();
  await page.getByRole('radio', { name: /English US local/ }).click();
  await page.getByRole('radio', exact('Velocidad 0.75×')).click();
  await click(page, 'Cerrar configuración');
  await openReference();

  await click(page, `Escuchar: ${recorded}`);
  await expect.poll(completedDigests).toContain(recordedClip!.sha256);
  await expect(
    page.getByText('Voz de LingoQuest · Audio descargado', { exact: true }),
  ).toBeVisible();
  expect(await speechCalls()).toEqual([]);

  await click(page, 'Velocidad de reproducción 0.75×');
  await page.getByRole('radio', exact('Muy lenta 0.6×')).click();
  await click(page, `Escuchar: ${grammar}`);
  await expect(page.getByText('Voz del sistema', { exact: true })).toBeVisible();
  await expect
    .poll(speechCalls)
    .toEqual([{ text: grammar, voice: 'local-us', language: 'en-US', rate: 0.6 }]);
  await page
    .getByText(vocabulary, { exact: true })
    .locator('..')
    .getByRole('button', exact('Escuchar ejemplo'))
    .click();
  await expect.poll(speechCalls).toEqual([
    { text: grammar, voice: 'local-us', language: 'en-US', rate: 0.6 },
    { text: vocabulary, voice: 'local-us', language: 'en-US', rate: 0.6 },
  ]);

  await page.evaluate(() => {
    const fixture = window as any;
    fixture.__speechVoices = fixture.__speechVoices.filter(
      (voice: SpeechSynthesisVoice) => !voice.localService || !voice.lang.startsWith('en'),
    );
  });
  await click(page, `Escuchar: ${grammar}`);
  await expect(page.getByText(/^No pudimos usar una voz de inglés sin conexión/)).toBeVisible();
  expect(await speechCalls()).toHaveLength(2);
});

test('a missing formal grammar clip stays unavailable when system fallback is enabled', async ({
  page,
  context,
  request,
}) => {
  await installSpeechFixture(page);
  const manifest = await homeVoiceManifest(request);
  const asset =
    findVoiceAsset(manifest, 'home', {
      phrase: 'Hello',
      purpose: 'grammar-example',
      characterId: 'narrator',
    })?.asset ?? manifest.assets[manifest.aliases.home.Hello];
  expect(asset).toBeDefined();
  const assessment = findVoiceAsset(manifest, 'home', {
    phrase: 'Hi',
    purpose: 'assessment',
    context: 'home/foundation-greetings-listen@voice-1',
  })?.asset;
  expect(assessment).toBeDefined();
  await enterApp(page);
  await readyOfflineShell(page, context);
  await removeDownloadedVoiceAssets(page, [asset.sha256, assessment!.sha256]);
  await openHomeFoundationStudy(page, 'foundation-greetings');
  const grammar = page.getByTestId('grammar-workbench');
  const hello = grammar.getByRole('button', exact('Escuchar frase')).nth(1);
  await hello.click();
  await expect(page.getByText(/Audio no disponible/)).toBeVisible();
  const calls = () => page.evaluate(() => (window as any).__speechCalls);
  expect(await calls()).toEqual([]);
  await click(page, 'Configuración de voz');
  await page.getByRole('switch', exact('Permitir voz del sistema como respaldo')).click();
  await click(page, 'Cerrar configuración');
  await hello.click();
  await expect(page.getByText(/Audio no disponible/)).toBeVisible();
  expect(await calls()).toEqual([]);

  await click(page, 'Probar en la historia');
  await page
    .getByTestId('exercise-foundation-greetings-listen')
    .getByRole('radio', exact('Saluda'))
    .click();
  await click(page, 'Escuchar el mensaje');
  await expect(page.getByText(/Audio no disponible/)).toBeVisible();
  await expect(page.getByRole('button', exact('Comprobar respuesta'))).toBeDisabled();
  expect((await state(page)).travel.active?.listening).toBeUndefined();
  expect(await calls()).toEqual([]);
});

test('Home settings play the released Sam, Luz and narrator recordings offline', async ({
  page,
  context,
  request,
}) => {
  await installSpeechFixture(page, true);
  const digests = await traceVoiceMedia(page);
  const catalog: ChapterCatalog = await (
    await request.get(`/chapter-packs/${CHAPTER_CATALOG_FILE}`)
  ).json();
  const manifest: VoicePackManifest = await (
    await request.get(`/chapter-packs/${voiceManifestPath(catalog.chapters.home.voicePack!)}`)
  ).json();
  await enterApp(page);
  await readyOfflineShell(page, context);
  await click(page, 'Configuración');
  for (const item of [
    {
      button: 'Escuchar a Sam',
      phrase: 'Hi! My name is Sam.',
      characterId: 'sam',
      purpose: 'story-dialogue',
      profileId: 'sam.us.v1',
    },
    {
      button: 'Escuchar a Luz',
      phrase: 'Hello! I’m Luz. Welcome!',
      characterId: 'luz',
      purpose: 'story-dialogue',
      profileId: 'luz.us.v1',
    },
    {
      button: 'Escuchar la narración',
      phrase: 'hello',
      characterId: 'narrator',
      purpose: 'vocabulary',
      profileId: 'narrator.us.v1',
    },
  ]) {
    const clip = findVoiceAsset(manifest, 'home', item)?.asset;
    expect(clip?.engine).toBe('kokoro-onnx');
    const before = (await digests()).length;
    await click(page, item.button);
    await expect.poll(async () => (await digests()).slice(before)).toEqual([clip!.sha256]);
  }
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
});

test('failed or cancelled assessment playback never records listening', async ({
  page,
  context,
  request,
}) => {
  await installSpeechFixture(page, true);
  await labelFirstChapterAudio(page, request, {
    stimulus: 'Hi',
  });
  await page.addInitScript(() => {
    const session = window as any;
    session.__stimulusEvents = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const mode = session.__stimulusMode;
      const source = this.src;
      return window.chapterAudioLabel(source).then(async (label) => {
        if (mode === 'fail' && label === 'stimulus') throw new Error('Playback failed');
        await play.call(this);
        if (label === 'stimulus') {
          const rate = this.playbackRate;
          session.__stimulusEvents.push({ status: 'started', rate });
          if (mode === 'hold') this.pause();
          this.addEventListener(
            'ended',
            () => session.__stimulusEvents.push({ status: 'ended', rate }),
            { once: true },
          );
        }
      });
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  await openLessons(page);
  await click(page, 'Continuar');
  await page.evaluate(() => ((window as any).__stimulusMode = 'fail'));
  await readPlazaExample(page, 'Hi');
  const heard = async () => !!(await state(page)).travel.active?.audioPlayed;
  await expect(page.getByText(/^No pudimos reproducir el audio/)).toBeVisible();
  expect(await heard()).toBe(false);
  const events = () => page.evaluate(() => (window as any).__stimulusEvents);
  await page.evaluate(() => ((window as any).__stimulusMode = 'hold'));
  await click(page, 'Escuchar el saludo de Sam');
  await expect.poll(async () => (await events()).at(-1)).toEqual({ status: 'started', rate: 1 });
  await click(page, 'Configuración de voz');
  await page.getByRole('radio', exact('Velocidad 0.75×')).click();
  await page.getByRole('switch', exact('Permitir voz del sistema como respaldo')).click();
  await click(page, 'Cerrar configuración');
  await expect(page.getByRole('button', exact('Velocidad de reproducción 0.75×'))).toBeVisible();
  expect(await heard()).toBe(false);
  await page.evaluate(() => {
    (window as any).__stimulusMode = 'play';
  });
  await click(page, 'Velocidad de reproducción 0.75×');
  await page.getByRole('radio', exact('Normal 1×')).click();
  await expect(page.getByText('Práctica sin ayuda', { exact: true })).toBeVisible();
  await capture(page, 'phase-5d-d-independent-listening');
  await click(page, 'Escuchar el saludo de Sam');
  await expect.poll(heard).toBe(true);
  await expect.poll(async () => (await events()).at(-1)).toEqual({ status: 'ended', rate: 1 });
  expect((await state(page)).travel.active?.listening).toMatchObject({
    mode: 'independent',
    rate: 1,
  });
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
});

test('Spanish system defaults cannot change English playback or enable Spanish-only voices', async ({
  page,
}) => {
  await installSpeechFixture(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'language', { value: 'es-MX', configurable: true });
    Object.defineProperty(navigator, 'languages', { value: ['es-MX'], configurable: true });
    for (const voice of (window as any).__speechVoices) voice.default = voice.lang === 'es-MX';
  });
  await enterApp(page);
  await previewVoice(page);
  await expect
    .poll(() => page.evaluate(() => (window as any).__speechCalls.at(-1)))
    .toMatchObject({ voice: 'local-us', language: 'en-US' });
  await page.evaluate(() => {
    const fixture = window as any;
    fixture.__speechVoices = fixture.__speechVoices.filter((voice: any) => voice.lang === 'es-MX');
  });
  await click(page, 'Actualizar voces instaladas');
  await expect(page.getByRole('button', exact('Probar voz del sistema'))).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__speechCalls.length)).toBe(1);
});

test('removed or network-only saved voices are not silently replaced; playback errors have feedback', async ({
  page,
}) => {
  await installSpeechFixture(page);
  await page.addInitScript(() =>
    localStorage.setItem('lq_setting:speech', JSON.stringify({ voice: 'cloud-us', rate: 1 })),
  );
  await enterApp(page);
  await click(page, 'Configuración');
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
  await expect(page.getByText(/La voz guardada ya no está disponible/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Probar voz del sistema', exact: true }),
  ).toBeDisabled();
  await page.getByRole('radio', { name: 'Predeterminada del sistema', exact: true }).click();
  await page.evaluate(() => {
    (window as any).__speechFailure = true;
  });
  await page.getByRole('button', { name: 'Probar voz del sistema', exact: true }).click();
  await expect(page.getByText(/No pudimos usar una voz de inglés sin conexión/)).toBeVisible();
  await click(page, 'Cerrar configuración');
  await click(page, 'Palabras del viaje');
  await click(page, 'Escuchar: Hi');
  await expect(page.getByText(/Audio descargado/)).toBeVisible();
  expect(await page.evaluate(() => (window as any).__speechCalls.length)).toBe(1);
});

test('voice settings are reachable and scrollable on a phone without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSpeechFixture(page);
  await enterApp(page);
  await page.getByRole('button', { name: 'Configuración', exact: true }).click();
  await page.getByRole('radio', { name: 'Velocidad 1.25×', exact: true }).click();
  await expect(page.getByRole('radio', exact('Velocidad 1.25×'))).toBeChecked();
  const autoplay = page.getByRole(
    'switch',
    exact('Reproducir automáticamente diálogos y ejercicios de escucha'),
  );
  await autoplay.click();
  await expect(autoplay).not.toBeChecked();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('lq_setting:speech')!)))
    .toMatchObject({ rate: 1.25, npcAutoplay: false });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy();
  await page.getByRole('button', { name: 'Cerrar configuración', exact: true }).click();
  await expect(page.getByRole('button', exact('Comenzar mi aventura'))).toBeVisible();
});

test('mobile Story changes playback speed, restarts the current clip and keeps the saved default', async ({
  page,
  context,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSpeechFixture(page, true);
  await labelFirstChapterAudio(page, request, { sam: 'Hi' });
  await page.addInitScript(() => {
    const session = window as any;
    session.__voiceStarts = [];
    session.__voiceEnds = [];
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const source = this.src;
      const details = {
        rate: this.playbackRate,
        pitch: this.preservesPitch,
      };
      if (session.__holdNormalSam && details.rate === 1) {
        this.loop = true;
        session.__heldSam = this;
      }
      this.addEventListener(
        'ended',
        () => {
          void window.chapterAudioLabel(source).then((name) => {
            if (name === 'sam') session.__voiceEnds.push(details);
          });
        },
        { once: true },
      );
      return original.call(this).then(async () => {
        if ((await window.chapterAudioLabel(source)) === 'sam') session.__voiceStarts.push(details);
      });
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  await click(page, 'Comenzar mi aventura');
  const noName = page.getByRole('button', exact('Continuar sin nombre'));
  const plaza = page.getByTestId('story-scene-plaza');
  await expect(noName.or(plaza)).toBeVisible();
  if (await noName.isVisible()) await noName.click();
  await expect(plaza).toBeVisible();
  const guide = page.getByRole('button', exact('Omitir guía'));
  if (await guide.isVisible()) await guide.click();
  await page.getByTestId('story-hotspot-plaza-sam').click();
  await page.getByTestId('story-choice-introduce-yourself').click();
  const panel = page.getByTestId('story-learning');
  const hear = panel.getByRole('button', exact('Escuchar: Hi'));
  const control = panel.getByRole('button', { name: /^Velocidad de reproducción/ });
  const ended = () => page.evaluate(() => (window as any).__voiceEnds);
  const started = () => page.evaluate(() => (window as any).__voiceStarts);
  await expect.poll(ended).toContainEqual({ rate: 1, pitch: true });
  await page.evaluate(() => {
    (window as any).__holdNormalSam = true;
  });
  await hear.click();
  await expect.poll(async () => (await started()).length).toBe(2);
  await control.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (process.env.SCREENSHOTS_DIR) {
    await page.getByRole('radio', exact('Rápida 1.25×')).scrollIntoViewIfNeeded();
  }
  await capture(page, 'phase-5d-d-speed-control');
  await page.getByRole('radio', exact('Muy lenta 0.6×')).click();
  await page.evaluate(() => {
    (window as any).__holdNormalSam = false;
  });
  await expect.poll(async () => (await ended()).at(-1)).toEqual({ rate: 0.6, pitch: true });
  expect(await page.evaluate(() => (window as any).__heldSam.getAttribute('src'))).toBeNull();

  for (const [label, rate] of [
    ['Un poco más lenta 0.9×', 0.9],
    ['Lenta 0.75×', 0.75],
    ['Rápida 1.25×', 1.25],
  ] as const) {
    await control.click();
    await page.getByRole('radio', exact(label)).click();
    await hear.click();
    await expect.poll(async () => (await ended()).at(-1)).toEqual({ rate, pitch: true });
  }
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('lq_setting:speech') || '{}').rate ?? 1,
    ),
  ).toBe(1);
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
});

test('slow listening completes normal practice with supported evidence', async ({
  page,
  context,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSpeechFixture(page, true);
  await labelFirstChapterAudio(page, request, {
    stimulus: 'Hi',
  });
  await page.addInitScript(() => {
    const session = window as any;
    session.__listeningEnds = [];
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const source = this.src;
      const details = { rate: this.playbackRate, pitch: this.preservesPitch };
      this.addEventListener(
        'ended',
        () => {
          void window.chapterAudioLabel(source).then((label) => {
            if (label === 'stimulus') session.__listeningEnds.push(details);
          });
        },
        { once: true },
      );
      return original.call(this);
    };
  });
  await enterApp(page);
  await readyOfflineShell(page, context);
  await openLessons(page);
  await click(page, 'Continuar');
  await readPlazaExample(page, 'Hi');
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({ mode: 'independent', rate: 1 });
  await expect
    .poll(() => page.evaluate(() => (window as any).__listeningEnds.at(-1)))
    .toEqual({ rate: 1, pitch: true });
  await page.evaluate(() => {
    (window as any).__listeningEnds = [];
  });
  expect(await page.evaluate(() => localStorage.getItem('lq_setting:speech'))).toBeNull();
  await expect(page.getByRole('button', exact('Practicar con ayuda'))).toHaveCount(0);
  await expect(page.getByText('1× · Velocidad normal')).toHaveCount(0);
  await expect(page.getByText('Práctica sin ayuda', { exact: true })).toBeVisible();
  await capture(page, 'first-listening');
  await click(page, 'Velocidad de reproducción 1×');
  const speeds = page.getByRole('radiogroup', exact('Velocidad de reproducción'));
  await expect(speeds.getByRole('radio')).toHaveCount(5);
  await expect(speeds.getByRole('radio', exact('Normal 1×'))).toBeChecked();
  await speeds.getByRole('radio', exact('Muy lenta 0.6×')).click();
  await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
  expect((await state(page)).travel.active?.guidedListening).toBeUndefined();
  await capture(page, 'phase-5d-d-supported-listening');
  await click(page, 'Escuchar el saludo de Sam');
  await expect.poll(async () => (await state(page)).travel.active?.guidedListening).toBe(true);
  await expect
    .poll(() => page.evaluate(() => (window as any).__listeningEnds))
    .toEqual([{ rate: 0.6, pitch: true }]);
  await expect
    .poll(async () => (await state(page)).travel.active?.listening)
    .toMatchObject({
      activityId: 'travel_hello_recognize',
      mode: 'supported',
      rate: 0.6,
    });
  await click(page, 'Velocidad de reproducción 0.6×');
  await page.getByRole('radio', exact('Normal 1×')).click();
  await expect(page.getByText('Práctica con ayuda', { exact: true })).toBeVisible();
  await page
    .getByTestId('exercise-travel_hello_recognize')
    .getByRole('radio', exact('Hola'))
    .click();
  await click(page, 'Comprobar respuesta');
  await expect(page.getByTestId('answer-feedback')).toContainText('¡Muy bien!');
  const answer = (await state(page)).unifiedLearning.evidence.find(
    ({ exerciseId, activity }) => exerciseId === 'travel_hello_recognize' && activity === 'answer',
  );
  expect(answer).toMatchObject({
    independent: false,
    aids: expect.arrayContaining(['guided']),
    listening: { mode: 'supported', rate: 0.6 },
  });
  await page.getByRole('button', exact('Seguir la historia')).press('Enter');
  await expect(page.getByRole('button', exact('Hi!'))).toBeVisible();
  expect((await state(page)).travel.active?.listening).toBeUndefined();
  expect(await page.evaluate(() => (window as any).__speechCalls)).toEqual([]);
});
