import { useTheme } from '../theme';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Button, Heading, Label } from '../ui';
import {
  getOfflineVoices,
  getSpeechPreferences,
  saveSpeechPreferences,
  previewSystemVoice,
  stopOfflineSpeech,
  OFFLINE_AUDIO_NOTICE,
} from './offlineSpeech';
import { openDeviceSpeechSettings } from './tts/deviceSpeech';
import { useVoicePlayback } from './voicePlayback';
import { DEFAULT_SPEECH_PREFERENCES, type OfflineVoice, type SpeechPreferences } from './tts/types';
import {
  cancelChapterDownload,
  ChapterDownloadCancelled,
  downloadChapter,
  getInstalledChapter,
  getInstalledChapterVoice,
  type ChapterDownloadProgress,
} from '../lib/chapterPacks';

export function SpeechSettings({
  chapterId,
  chapterName,
}: {
  chapterId: string;
  chapterName: string;
}) {
  const { colors: C } = useTheme();
  const [preferences, setPreferences] = useState<SpeechPreferences>(DEFAULT_SPEECH_PREFERENCES);
  const [voices, setVoices] = useState<OfflineVoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [voicePack, setVoicePack] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<ChapterDownloadProgress>();
  const { play: playReference, speechMessage, state: playback, stop } = useVoicePlayback('home');
  const diagnosticSource = 'source' in playback ? playback.source : undefined;
  const diagnostic =
    diagnosticSource?.kind === 'system'
      ? [playback.status, diagnosticSource.kind, diagnosticSource.reason]
      : [
          playback.status,
          diagnosticSource?.kind,
          diagnosticSource?.profileId,
          diagnosticSource?.id,
          diagnosticSource?.revision,
        ];

  const describePack = useCallback(async () => {
    const manifest = await getInstalledChapterVoice(chapterId);
    if (manifest) {
      const files = new Map(
        Object.values(manifest.assets).map(({ sha256, sizeBytes }) => [sha256, sizeBytes]),
      );
      const size = [...files.values()].reduce((sum, bytes) => sum + bytes, 0);
      return `${chapterName} · Paquete de voz ${manifest.revision} · ${(size / 1024 / 1024).toFixed(1)} MiB`;
    }
    const chapter = await getInstalledChapter(chapterId);
    return chapter && !chapter.voicePack && Object.keys(chapter.audio).length
      ? `${chapterName} · Audio incluido en el capítulo`
      : `${chapterName} · Audio no disponible`;
  }, [chapterId, chapterName]);

  const playPreview = (
    phrase: string,
    characterId: string,
    purpose: 'story-dialogue' | 'vocabulary',
  ) => playReference([{ phrase, characterId, purpose }], { preferences });

  const refreshVoices = useCallback(async () => {
    try {
      setVoices(await getOfflineVoices());
      setError('');
    } catch {
      setError(OFFLINE_AUDIO_NOTICE);
    }
  }, []);
  useEffect(() => {
    let active = true;
    void Promise.allSettled([getSpeechPreferences(), getOfflineVoices(), describePack()]).then(
      ([saved, available, pack]) => {
        if (!active) return;
        if (saved.status === 'fulfilled') setPreferences(saved.value);
        if (available.status === 'fulfilled') setVoices(available.value);
        if (pack.status === 'fulfilled') setVoicePack(pack.value);
        setLoading(false);
      },
    );
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshVoices();
      else void stopOfflineSpeech();
    });
    return () => {
      active = false;
      subscription.remove();
      void stopOfflineSpeech();
    };
  }, [describePack, refreshVoices]);
  async function save() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await stopOfflineSpeech();
      await saveSpeechPreferences(preferences);
      setMessage('Configuración de voz guardada en este dispositivo.');
    } catch {
      setError('No pudimos guardar la configuración. Vuelve a intentarlo.');
    } finally {
      setBusy(false);
    }
  }
  async function preview() {
    setPreviewing(true);
    setError('');
    setMessage('');
    stop();
    try {
      const result = await previewSystemVoice(
        'Hello! Let’s practice English together.',
        preferences,
      );
      if (!result.played && !result.cancelled) setError(OFFLINE_AUDIO_NOTICE);
      if (result.played) setMessage('Voz del sistema');
    } finally {
      setPreviewing(false);
    }
  }
  async function reinstall() {
    setDownloading(true);
    setProgress(undefined);
    setError('');
    setMessage('');
    try {
      await downloadChapter(chapterId, setProgress);
      setVoicePack(await describePack());
      setMessage('Los archivos del capítulo están actualizados.');
    } catch (error) {
      if (error instanceof ChapterDownloadCancelled) setMessage('Descarga cancelada.');
      else setError(error instanceof Error ? error.message : 'No pudimos actualizar la voz.');
    } finally {
      setDownloading(false);
    }
  }
  function choose(change: Partial<SpeechPreferences>) {
    void stopOfflineSpeech();
    setPreferences((current) => ({ ...current, ...change }));
    setMessage('');
    setError('');
  }
  if (loading) return <ActivityIndicator color={C.teal} accessibilityLabel="Cargando voces" />;
  const missingVoice =
    !!preferences.voice && !voices.some((voice) => voice.identifier === preferences.voice);
  return (
    <View style={{ gap: 12 }}>
      <Heading style={{ fontSize: 22 }}>Voces de LingoQuest</Heading>
      <Label>
        Las voces del capítulo se reproducen sin conexión. Las preguntas de comprensión auditiva
        usan el audio indicado en la actividad a velocidad normal.
      </Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button
          variant="secondary"
          onPress={() => void playPreview('Hi! My name is Sam.', 'sam', 'story-dialogue')}
        >
          Escuchar a Sam
        </Button>
        <Button
          variant="secondary"
          onPress={() => void playPreview('Hello! I’m Luz. Welcome!', 'luz', 'story-dialogue')}
        >
          Escuchar a Luz
        </Button>
        <Button
          variant="secondary"
          onPress={() => void playPreview('hello', 'narrator', 'vocabulary')}
        >
          Escuchar la narración
        </Button>
      </View>
      {!!speechMessage && (
        <View accessibilityLiveRegion="polite">
          <Label>{speechMessage}</Label>
        </View>
      )}
      {__DEV__ && playback.status !== 'ready' && (
        <Label>{diagnostic.filter(Boolean).join(' · ')}</Label>
      )}
      {!!voicePack && <Label>{voicePack}</Label>}
      <Button
        variant="ghost"
        onPress={() => (downloading ? cancelChapterDownload(chapterId) : void reinstall())}
      >
        {downloading
          ? `Cancelar descarga${progress && progress.totalBytes > 0 ? ` (${Math.floor((100 * progress.receivedBytes) / progress.totalBytes)}%)` : ''}`
          : 'Actualizar o volver a descargar el audio'}
      </Button>
      <Label>Velocidad de pronunciación</Label>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Velocidad de pronunciación"
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
      >
        {[0.75, 1, 1.25].map((rate) => (
          <Pressable
            key={rate}
            accessibilityRole="radio"
            accessibilityLabel={`Velocidad ${rate}×`}
            accessibilityState={{ checked: preferences.rate === rate, disabled: busy }}
            aria-checked={preferences.rate === rate}
            disabled={busy}
            onPress={() => choose({ rate })}
            style={{
              padding: 12,
              borderRadius: 10,
              backgroundColor: preferences.rate === rate ? C.mint : C.paper,
            }}
          >
            <Text style={{ color: C.teal, fontFamily: 'ManropeBold', fontSize: 12 }}>{rate}×</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Reproducir automáticamente las voces de personajes"
          accessibilityState={{ checked: preferences.npcAutoplay, disabled: busy }}
          aria-checked={preferences.npcAutoplay}
          disabled={busy}
          onPress={() => choose({ npcAutoplay: !preferences.npcAutoplay })}
          style={{
            backgroundColor: preferences.npcAutoplay ? C.mint : C.paper,
            padding: 12,
            borderRadius: 10,
          }}
        >
          <Label>
            Reproducción automática de personajes ·{' '}
            {preferences.npcAutoplay ? 'Activada' : 'Desactivada'}
          </Label>
        </Pressable>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Permitir voz del sistema como respaldo"
          accessibilityState={{ checked: preferences.systemFallback, disabled: busy }}
          aria-checked={preferences.systemFallback}
          disabled={busy}
          onPress={() => choose({ systemFallback: !preferences.systemFallback })}
          style={{
            backgroundColor: preferences.systemFallback ? C.mint : C.paper,
            padding: 12,
            borderRadius: 10,
          }}
        >
          <Label>
            Voz del sistema como respaldo ·{' '}
            {preferences.systemFallback ? 'Activada' : 'Desactivada'}
          </Label>
        </Pressable>
      </View>
      <Label>El respaldo se usa en las prácticas que admiten una voz alternativa.</Label>
      <Button onPress={() => void save()} loading={busy}>
        Guardar configuración de voz
      </Button>
      <Label>Voz del sistema</Label>
      <ScrollView style={{ maxHeight: 190 }} nestedScrollEnabled>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Voz de pronunciación del sistema"
          style={{ gap: 8 }}
        >
          {[{ identifier: null, name: 'Predeterminada del sistema', language: '' }, ...voices].map(
            (voice) => {
              const selected = preferences.voice === voice.identifier;
              return (
                <Pressable
                  key={voice.identifier ?? 'system'}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: busy }}
                  aria-checked={selected}
                  disabled={busy}
                  onPress={() => choose({ voice: voice.identifier })}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    backgroundColor: selected ? C.mint : C.paper,
                    borderWidth: 1,
                    borderColor: selected ? C.teal : C.line,
                  }}
                >
                  <Text style={{ color: C.ink, fontFamily: 'ManropeBold', fontSize: 12 }}>
                    {voice.name}
                    {voice.language ? ` · ${voice.language}` : ''}
                  </Text>
                </Pressable>
              );
            },
          )}
        </View>
      </ScrollView>
      {(!voices.length || missingVoice) && (
        <Text style={{ color: C.muted, fontSize: 12 }}>
          {missingVoice
            ? 'La voz guardada ya no está disponible. Elige otra voz o vuelve a la predeterminada.'
            : 'No hay voces de inglés del sistema instaladas para uso sin conexión.'}
        </Text>
      )}
      <Button
        variant="secondary"
        disabled={busy || !voices.length || missingVoice}
        onPress={() => void (previewing ? stopOfflineSpeech() : preview())}
      >
        {previewing ? 'Detener prueba de voz' : 'Probar voz del sistema'}
      </Button>
      <Button variant="ghost" disabled={busy} onPress={() => void refreshVoices()}>
        Actualizar voces instaladas
      </Button>
      {Platform.OS === 'android' && (
        <Button
          variant="ghost"
          onPress={() =>
            void openDeviceSpeechSettings().catch(() =>
              setError(
                'No pudimos abrir los ajustes TTS. Ábrelos desde los ajustes de tu dispositivo.',
              ),
            )
          }
        >
          Abrir ajustes TTS del sistema
        </Button>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: C.red }}>
          {error}
        </Text>
      )}
      {!!message && (
        <View accessibilityLiveRegion="polite">
          <Label>{message}</Label>
        </View>
      )}
    </View>
  );
}
