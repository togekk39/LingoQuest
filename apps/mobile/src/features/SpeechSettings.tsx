import { useTheme } from '../theme';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Platform, ScrollView, Text, View } from 'react-native';
import { Button, Heading, Label } from '../ui';
import { JournalPostmark } from '../Journal';
import { illustrations } from '../travel/illustrations';
import { voicePreviews } from '../../../../content/voice/registry';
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
import { VoiceOption } from './VoiceOption';
import { PlaybackSpeedOptions } from './PlaybackSpeedControl';
import { DEFAULT_PLAYBACK_RATE } from './tts/playbackRates';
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
  const latest = useRef(preferences);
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
        if (saved.status === 'fulfilled') {
          latest.current = saved.value;
          setPreferences(saved.value);
        }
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
    const next = { ...latest.current, ...change };
    latest.current = next;
    setPreferences(next);
    setMessage('');
    setError('');
    void saveSpeechPreferences(next).catch(async () => {
      const saved = await getSpeechPreferences();
      if (latest.current !== next) return;
      latest.current = saved;
      setPreferences(saved);
      setError('No pudimos guardar la configuración. Vuelve a intentarlo.');
    });
  }
  if (loading) return <ActivityIndicator color={C.teal} accessibilityLabel="Cargando voces" />;
  const missingVoice =
    !!preferences.voice && !voices.some((voice) => voice.identifier === preferences.voice);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Heading style={{ fontSize: 22, flex: 1 }}>Voces de LingoQuest</Heading>
        <JournalPostmark source={illustrations.review} />
      </View>
      <Label>
        Los cambios se guardan automáticamente. Si escuchas a una velocidad distinta de 1×, la
        pregunta cuenta como práctica con ayuda.
      </Label>
      <Heading style={{ fontSize: 18 }}>Velocidad de pronunciación</Heading>
      <PlaybackSpeedOptions
        layout="settings"
        value={preferences.rate ?? DEFAULT_PLAYBACK_RATE}
        onSelect={(rate) => choose({ rate })}
      />
      <VoiceOption
        variant="switch"
        accessibilityLabel="Reproducir automáticamente diálogos y ejercicios de escucha"
        label={`Reproducción automática de diálogos y ejercicios de escucha · ${preferences.npcAutoplay ? 'Activada' : 'Desactivada'}`}
        checked={preferences.npcAutoplay}
        onPress={() => choose({ npcAutoplay: !latest.current.npcAutoplay })}
      />
      <Heading style={{ fontSize: 18 }}>Audio del capítulo</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {voicePreviews.map(({ label, ...cue }) => (
          <Button
            key={cue.characterId}
            style={{ flexGrow: 1 }}
            variant="secondary"
            onPress={() => void playReference([cue], { preferences })}
          >
            {label}
          </Button>
        ))}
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
      <Heading style={{ fontSize: 18 }}>Voz del sistema</Heading>
      <VoiceOption
        variant="switch"
        accessibilityLabel="Permitir voz del sistema como respaldo"
        label={`Voz del sistema como respaldo · ${preferences.systemFallback ? 'Activada' : 'Desactivada'}`}
        checked={preferences.systemFallback}
        onPress={() => choose({ systemFallback: !latest.current.systemFallback })}
      />
      <Label>
        Si falta una grabación en los ejemplos de consulta de los cursos, el respaldo usa una voz de
        inglés instalada en tu dispositivo.
      </Label>
      <ScrollView style={{ maxHeight: 190 }} nestedScrollEnabled>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Voz de pronunciación del sistema"
          style={{ gap: 8 }}
        >
          {[{ identifier: null, name: 'Predeterminada del sistema', language: '' }, ...voices].map(
            (voice) => (
              <VoiceOption
                key={voice.identifier ?? 'system'}
                label={voice.language ? `${voice.name} · ${voice.language}` : voice.name}
                checked={preferences.voice === voice.identifier}
                onPress={() => choose({ voice: voice.identifier })}
              />
            ),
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
        disabled={!voices.length || missingVoice}
        onPress={() => void (previewing ? stopOfflineSpeech() : preview())}
      >
        {previewing ? 'Detener prueba de voz' : 'Probar voz del sistema'}
      </Button>
      <Button variant="ghost" onPress={() => void refreshVoices()}>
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
