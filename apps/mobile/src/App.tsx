import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookOpen, House, MapPinned, Settings2, Trophy, UserRound, X } from 'lucide-react-native';
import type { ChapterPack } from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  playerIntroductionName,
  chapter,
  nextTravelMission,
  route,
  type StoryOperation,
  type StoryResponse,
  type TravelChapter,
  type TravelCheckpoint,
  type TravelOperation,
  type TravelState,
} from '@lingoquest/offline-engine';
import { ThemeButton } from './ThemePicker';
import { useTheme } from './theme';
import { api, bootstrap, localSettings, type Progress } from './lib/api';
import { Button, Card, Heading, Label } from './ui';
import { ReviewsFlow } from './features/ReviewsFlow';
import { TextbookFlow } from './features/TextbookFlow';
import { ChallengesScreen } from './challenges/ChallengesScreen';
import { OfflineProfile as Profile } from './content-manager/OfflineProfile';
import { getRaw } from './lib/storage';
import { saveTextFile } from './lib/localFiles';
import { CountryPicker, Passport, TravelHome, TravelRoute } from './travel/TravelHome';
import { ChapterPackView } from './travel/ChapterPackView';
import {
  ChapterTransferBackdrop,
  ChapterTransferScreen,
  type ChapterTransferFailure,
} from './travel/ChapterTransferScreen';
import {
  ChapterDownloadError,
  downloadChapter,
  firstChapter,
  getCurrentChapter,
  getInstalledChapter,
  refreshInstalledChapters,
  removeInstalledChapter,
  setCurrentChapter,
  type ChapterDownloadProgress,
} from './lib/chapterPacks';
import { chapterMediaUri, clearCurrentChapter } from './lib/chapterStorage';
import {
  applyDownloadedContent,
  clearDownloadedContent,
  removeDownloadedContent,
  restoreDownloadedContent,
} from './lib/downloadedContent';
import { TravelFlow } from './travel/TravelFlow';
import { StoryAdventure } from './travel/StoryAdventure';
import { storyGuideKey, type StoryGuideStage } from './travel/StoryGuide';
import { QuickReview } from './travel/QuickReview';
import { TravelWelcome } from './travel/TravelWelcome';
import { TravelPlacementFlow } from './travel/TravelPlacementFlow';
import { TravelGrammar, TravelGuide, TravelPronunciation } from './travel/TravelGuide';
import { JournalBrand, JournalLeaf, PaperEdge, PaperGrain, PaperInput } from './Journal';
import { SpeechSettings } from './features/SpeechSettings';
import { getSpeechPreferences } from './features/usePlaybackSpeed';
import { MotionProvider, useReducedMotion } from './motion';

const tabs = [
  { id: 'Inicio', icon: House },
  { id: 'Mapa', icon: MapPinned },
  { id: 'Aprender', icon: BookOpen },
  { id: 'Desafíos', icon: Trophy },
  { id: 'Perfil', icon: UserRound },
] as const;
const resets = {
  progress: {
    title: '¿Borrar el progreso de todos los cursos?',
    detail:
      'Se borrarán las respuestas, los borradores, los repasos, los XP, la racha, el pasaporte, el diario y los resultados de desafíos. Conservarás tu perfil, tus preferencias y los cursos instalados. Solo podrás recuperar el progreso con un respaldo.',
    confirm: 'Borrar todo el progreso',
    success: 'Progreso borrado. Conservas tu perfil y tus cursos.',
  },
  courses: {
    title: '¿Borrar todos los cursos descargados?',
    detail:
      'Se quitarán los cursos importados y todos los capítulos descargados, incluso La primera postal, con sus imágenes y audios. Conservarás tu perfil y tu progreso. Necesitarás internet para volver a descargar los capítulos.',
    confirm: 'Borrar todas las descargas',
    success: 'Cursos eliminados. Puedes volver a descargarlos desde el mapa.',
  },
  recovery: {
    title: '¿Restablecer los datos locales?',
    detail:
      'Se borrarán tu perfil y el progreso de todos tus cursos en este dispositivo. Las descargas se conservan. Guarda una copia desde la pantalla anterior antes de continuar.',
    confirm: 'Borrar progreso de este dispositivo',
    success: 'Datos locales restablecidos.',
  },
};
type ResetAction = keyof typeof resets;
type Tab = (typeof tabs)[number]['id'];
type Flow = 'placement' | 'speech' | 'reviews' | 'skills' | 'quick' | 'grammar' | 'textbook';
type WelcomeChoice = 'adventure' | 'placement' | 'explore';
type AfterOrigin = (journey: TravelState) => Promise<void> | void;
type ChapterTransfer = {
  id: string;
  open: boolean;
  progress?: ChapterDownloadProgress;
  error?: ChapterTransferFailure;
};
type AdventureContent = {
  chapter: TravelChapter;
  images: Readonly<Record<string, ImageSourcePropType>>;
  portraits: Readonly<Record<string, ImageSourcePropType>>;
};

function storyPath(chapterId?: string, encounter = false) {
  return `/v1/story${encounter ? '/encounter' : ''}${
    chapterId ? `?chapter=${encodeURIComponent(chapterId)}` : ''
  }`;
}

function homeReviewChapter(missionId?: string) {
  return chapter.missions.find(({ id }) => id === missionId)?.optional ? chapter.id : undefined;
}

function restoreStoryGuideStage(saved: unknown, firstVisit?: boolean): StoryGuideStage {
  if (firstVisit) return 'sam';
  switch (saved) {
    case 'postcard-dialogue':
    case 'object-dialogue':
    case 'quests':
      return 'postcard-dialogue';
    case 'sam':
    case 'npc':
    case 'npc-dialogue':
    case 'object':
      return 'sam';
    default:
      return 'done';
  }
}

export default function App() {
  const [reducedMotion, setReducedMotion] = useState(true);
  return (
    <MotionProvider reducedMotion={reducedMotion}>
      <AppContent onMotionPreference={setReducedMotion} />
    </MotionProvider>
  );
}

function AppContent({ onMotionPreference }: { onMotionPreference: (value: boolean) => void }) {
  const { colors: C } = useTheme();
  const reducedMotion = useReducedMotion();
  const s = useStyles();
  const { width, fontScale } = useWindowDimensions();
  const desktop = width >= 1080 && fontScale < 1.4;
  const scroll = useRef<ScrollView>(null);
  const storySession = useRef(0);
  const [tab, setTab] = useState<Tab>('Inicio');
  const [travel, setTravel] = useState<TravelState>({ completed: {}, stamps: {} });
  const [mission, setMission] = useState<TravelCheckpoint | null>(null);
  const [chapterMission, setChapterMission] = useState<{
    chapter: TravelChapter;
    checkpoint: TravelCheckpoint;
  }>();
  const [adventure, setAdventure] = useState<{
    response: StoryResponse;
    content?: AdventureContent;
  } | null>(null);
  const story = adventure?.response.story;
  const [storyGuideStage, setStoryGuideStage] = useState<StoryGuideStage>('done');
  const [storyError, setStoryError] = useState('');
  const [finishingEncounter, setFinishingEncounter] = useState(false);
  const [destination, setDestination] = useState('home');
  const [homeReady, setHomeReady] = useState(Platform.OS === 'web');
  const [currentChapterId, setCurrentChapterId] = useState(firstChapter.id);
  const chapterIndex = route.findIndex(({ id }) => id === currentChapterId);
  const currentChapter = route[chapterIndex] ?? firstChapter;
  const [chapterTransfer, setChapterTransfer] = useState<ChapterTransfer>();
  const transferring = useRef(false);
  const [openedChapter, setOpenedChapter] = useState<string>();
  const [textbookUnit, setTextbookUnit] = useState<string>();
  const [originPicker, setOriginPicker] = useState<{ afterSave?: AfterOrigin } | null>(null);
  const [namePicker, setNamePicker] = useState<{ afterSave?: () => Promise<void> } | null>(null);
  const [passport, setPassport] = useState(false);
  const [starting, setStarting] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [flow, setFlow] = useState<Flow | null>(null);
  const [review, setReview] = useState<{ missionId?: string; chapterId?: string }>();
  const [settings, setSettings] = useState<'general' | 'voice' | null>(null);
  const [pendingReset, setPendingReset] = useState<ResetAction>();
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState('');
  const [welcome, setWelcome] = useState(false);

  const refresh = useCallback(async () => {
    const [p, journey, review] = await Promise.all([
      api<Progress>('/v1/me/progress'),
      api<TravelState>('/v1/travel'),
      api<{ total: number }>('/v1/reviews/today?source=unified'),
    ]);
    setProgress({ ...p, reviewCount: review.total });
    setTravel(journey);
    onMotionPreference(!!p.user.reducedMotion);
    setError('');
  }, [onMotionPreference]);

  const prepareChapter = useCallback(async (id: string, open: boolean) => {
    if (transferring.current) return;
    transferring.current = true;
    setChapterTransfer({ id, open });
    try {
      const installed = await getInstalledChapter(id);
      const needsAdventure = open && route.some((entry) => entry.id === id && entry.storyPublished);
      const pack =
        installed &&
        (id !== firstChapter.id || installed.story?.runtime) &&
        (!needsAdventure || installed.story)
          ? installed
          : await downloadChapter(id, (progress) =>
              setChapterTransfer({ id, open, progress }),
            ).catch((error) => {
              if (installed && id !== firstChapter.id) return installed;
              throw error;
            });
      if (id === firstChapter.id && !pack.story?.runtime)
        throw new ChapterDownloadError('La aventura todavía no está disponible. Vuelve más tarde.');

      const ready = await applyDownloadedContent(pack);
      if (open && id !== firstChapter.id && pack.story) {
        await setCurrentChapter(id);
        setCurrentChapterId(id);
      }
      setHomeReady(ready);
      if (open) {
        storySession.current++;
        setAdventure(null);
        setStoryError('');
        setPassport(false);
        setTab('Mapa');
        setDestination(id);
        setOpenedChapter(id);
      } else if (id === firstChapter.id && !(await localSettings.get('onboarded', false))) {
        setWelcome(true);
      }
      setChapterTransfer(undefined);
    } catch (failure) {
      setChapterTransfer({
        id,
        open,
        error:
          failure instanceof ChapterDownloadError
            ? { title: 'No se pudo descargar', detail: failure.message }
            : {
                title: 'No se pudo preparar el capítulo',
                detail: 'Ocurrió un problema al guardar o abrir los recursos en este dispositivo.',
              },
      });
    } finally {
      transferring.current = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [current] = await Promise.all([getCurrentChapter(), getSpeechPreferences()]);
        const manualDownload = await localSettings.get('manualHomeDownload', false);
        const ready = await restoreDownloadedContent(manualDownload);
        if (active) {
          setHomeReady(ready);
          setCurrentChapterId(current.id);
          setDestination(current.id);
        }
        await bootstrap();
        await refresh();
        if (active) {
          const currentInstalled =
            current.id === firstChapter.id
              ? ready || !manualDownload
              : !!(await getInstalledChapter(current.id));
          if (!active) return;
          if (currentInstalled) await prepareChapter(current.id, false);
          // Save an update for the next launch so an active lesson keeps its content.
          // Guarda la actualización para el próximo inicio y conserva el contenido de la lección activa.
          void refreshInstalledChapters().catch(() => {});
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [prepareChapter, refresh]);
  useEffect(() => {
    if (
      Platform.OS === 'web' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    )
      void navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab, passport]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function updateTravel(action: TravelOperation) {
    const value = await api<TravelState>('/v1/travel', action);
    setTravel(value);
    return value;
  }
  function showStory(response: StoryResponse, content?: AdventureContent) {
    if (!content) setTravel(response.travel);
    setAdventure({ response, content });
    setStoryError('');
  }
  async function refreshStory(opening = false, content = opening ? undefined : adventure?.content) {
    const session = storySession.current;
    const response = await api<StoryResponse>(storyPath(content?.chapter.id));
    if (opening && !content) {
      const saved = await localSettings.get<unknown>(storyGuideKey, null);
      const stage = restoreStoryGuideStage(saved, response.firstVisit);
      if (response.firstVisit || (saved !== null && saved !== stage))
        await localSettings.set(storyGuideKey, stage);
      if (session === storySession.current) setStoryGuideStage(stage);
    }
    if (session !== storySession.current) return false;
    showStory(response, content);
    return true;
  }
  async function showAdventure() {
    if (!(await refreshStory(true))) return;
    setPassport(false);
    setFlow(null);
  }
  async function preparePlayerName(journey: TravelState, afterSave: () => Promise<void>) {
    const user = progress?.user;
    const skipped = user && (await localSettings.get('skipPlayerNameFor', '')) === user.id;
    if (
      journey.practiceName ||
      playerIntroductionName(user?.name) ||
      journey.introductionName ||
      skipped
    )
      await afterSave();
    else setNamePicker({ afterSave });
  }
  async function openStory(journey = travel) {
    if (askForOrigin(journey, openStory)) return;
    await showAdventure();
  }
  function openChapter(id: string) {
    void prepareChapter(id, true);
  }

  async function startChapterMission(travelChapter: TravelChapter, missionId: string) {
    const journey = await api<TravelState>(
      `/v1/travel?chapter=${encodeURIComponent(travelChapter.id)}&source=study`,
      { action: 'start', missionId },
    );
    if (journey.active?.missionId !== missionId)
      throw new Error('Completa la misión anterior para continuar.');
    setChapterMission({ chapter: travelChapter, checkpoint: journey.active });
  }

  async function discardChapterDownload(id: string) {
    await removeInstalledChapter(id);
    setHomeReady(await removeDownloadedContent(id));
    setOpenedChapter(undefined);
    setNotice('Recursos descargados eliminados. Tu progreso sigue guardado.');
    await refresh().catch((error) => setNotice(error.message));
  }

  function closeReset() {
    if (resetBusy) return;
    setPendingReset(undefined);
    setResetError('');
  }

  async function confirmReset(action: ResetAction) {
    if (resetBusy) return;
    setResetBusy(true);
    setResetError('');
    try {
      if (action === 'courses') {
        await localSettings.set('manualHomeDownload', true);
        setHomeReady(await clearDownloadedContent());
      } else {
        await clearCurrentChapter();
        await localSettings.remove(storyGuideKey, 'skipPlayerNameFor');
        await api(action === 'progress' ? '/v1/me/progress' : '/v1/me', undefined, 'DELETE');
        setStoryGuideStage('done');
      }
      setCurrentChapterId(firstChapter.id);
      setDestination(firstChapter.id);
      await refresh().catch((failure) => setError(failure.message));
      setPendingReset(undefined);
      setNotice(resets[action].success);
      if (action === 'recovery' && homeReady) setWelcome(true);
    } catch {
      setResetError('No pudimos completar el borrado. Vuelve a intentarlo.');
    } finally {
      setResetBusy(false);
    }
  }

  function showChapterMap(id = firstChapter.id) {
    setDestination(id);
    go('Mapa');
  }

  function startStory() {
    if (!homeReady) return showChapterMap();
    if (starting) return;
    setStarting(true);
    void openStory()
      .catch((e) => setNotice(e.message))
      .finally(() => setStarting(false));
  }
  async function startChapterStory(pack: ChapterPack) {
    if (starting) return;
    if (pack.chapterId === firstChapter.id) {
      setOpenedChapter(undefined);
      startStory();
      return;
    }
    if (!pack.story) return;
    const session = ++storySession.current;
    setStarting(true);
    setStoryError('');
    try {
      const images: Record<string, ImageSourcePropType> = {};
      for (const [key, image] of Object.entries(pack.images)) {
        images[key] = {
          uri: await chapterMediaUri(pack.chapterId, image.mimeType, image.dataBase64),
        };
      }
      const portraits = Object.fromEntries(
        pack.story.adventure.npcs.flatMap(({ id, name }) =>
          typeof name === 'string' && images[`portrait-${id}`]
            ? [[name, images[`portrait-${id}`]]]
            : [],
        ),
      );
      if (session !== storySession.current) return;
      if (
        !(await refreshStory(true, {
          chapter: pack.story.chapter as unknown as TravelChapter,
          images,
          portraits,
        }))
      )
        return;
      setOpenedChapter(undefined);
      setPassport(false);
      setFlow(null);
    } catch (error) {
      if (session === storySession.current) setStoryError((error as Error).message);
    } finally {
      setStarting(false);
    }
  }
  async function actStory(operation: StoryOperation) {
    const session = storySession.current;
    const content = adventure?.content;
    const response = await api<StoryResponse>(storyPath(content?.chapter.id), operation);
    if (session !== storySession.current) return;
    showStory(response, content);
  }
  async function resumeStoryLesson() {
    if (!story) return;
    const session = storySession.current;
    const content = adventure?.content;
    const response = await api<StoryResponse>(storyPath(content?.chapter.id, true), {
      turn: story.turn,
    });
    if (session !== storySession.current) return;
    showStory(response, content);
  }
  function updateStoryLesson(journey: TravelState) {
    if (!adventure?.content) setTravel(journey);
    setAdventure(
      (current) => current && { ...current, response: { ...current.response, travel: journey } },
    );
    if (!story?.encounter) return;
    const { encounter, turn } = story;
    if (
      journey.active?.missionId !== encounter.missionId ||
      (!journey.active.finished &&
        (!encounter.endBeforeStepId || journey.active.stepId !== encounter.endBeforeStepId))
    )
      return;
    setFinishingEncounter(true);
    void actStory({ action: 'finishEncounter', turn })
      .catch(async (e) => {
        await refreshStory().catch(() => {});
        setStoryError(e.message);
      })
      .finally(() => setFinishingEncounter(false));
  }
  function askForOrigin(journey: TravelState, afterSave: AfterOrigin) {
    if (
      journey.country ||
      journey.active ||
      Object.keys(journey.completed).length ||
      Object.keys(journey.paused ?? {}).length
    ) {
      return false;
    }
    setOriginPicker({ afterSave });
    return true;
  }
  async function openMission(id: string, journey = travel, askName = false) {
    if (askForOrigin(journey, (saved) => openMission(id, saved, askName))) return;
    if (
      askName &&
      id !== 'hello' &&
      !journey.active &&
      !Object.keys(journey.completed).length &&
      !Object.keys(journey.paused ?? {}).length
    ) {
      await preparePlayerName(journey, () => openMission(id, journey));
      return;
    }
    const value = await updateTravel({ action: 'start', missionId: id });
    if (value.active?.missionId !== id)
      throw new Error('Completa la misión anterior para continuar.');
    setPassport(false);
    setFlow(null);
    setMission(value.active);
  }
  function startMission(id: string, askName = false) {
    if (starting) return;
    setStarting(true);
    void openMission(id, travel, askName)
      .catch((e) => setNotice(e.message))
      .finally(() => setStarting(false));
  }
  async function finishWelcome(choice: WelcomeChoice, journey: TravelState, name?: string) {
    if (name && name !== playerName) journey = await updateTravel({ action: 'practiceName', name });
    await localSettings.set('onboarded', true);
    if (choice === 'adventure') await openStory(journey);
    if (choice === 'placement') setFlow('placement');
    setWelcome(false);
  }
  async function chooseWelcome(choice: WelcomeChoice, name?: string) {
    if (starting) return;
    if (
      choice !== 'explore' &&
      askForOrigin(travel, (saved) => finishWelcome(choice, saved, name))
    ) {
      return;
    }
    setStarting(true);
    try {
      await finishWelcome(choice, travel, name);
    } catch (e) {
      setNotice((e as Error).message);
      setWelcome(false);
    } finally {
      setStarting(false);
    }
  }
  function startPlacement() {
    if (!homeReady) return showChapterMap();
    const open = () => setFlow('placement');
    if (!askForOrigin(travel, open)) open();
  }
  const finishFlow = () => {
    setFlow(null);
    setTextbookUnit(undefined);
    setReview(undefined);
    void refresh().catch((e) => setNotice(e.message));
    if (story) void refreshStory().catch((e) => setStoryError(e.message));
  };
  const closeMission = () => {
    setMission(null);
    void refresh().catch((e) => setNotice(e.message));
  };
  const openQuickReview = (missionId?: string, chapterId?: string) => {
    setReview({ missionId, chapterId });
    setFlow('quick');
  };
  const openVoiceSettings = () => setSettings('voice');
  const closeSettings = () => setSettings(null);
  const openOriginPicker = () => setOriginPicker({});
  const closeOriginPicker = () => setOriginPicker(null);
  const originSheet = originPicker && (
    <Sheet visible close={closeOriginPicker} reduced={reducedMotion}>
      <CountryPicker
        selected={travel.country}
        beforeLesson={!!originPicker.afterSave}
        onClose={closeOriginPicker}
        onSelect={async (country) => {
          const saved = await updateTravel({ action: 'country', country });
          await originPicker.afterSave?.(saved);
          closeOriginPicker();
        }}
      />
    </Sheet>
  );
  const settingsSheet = (
    <Sheet visible={settings !== null} close={closeSettings} reduced={reducedMotion}>
      <View style={s.sheetTitle}>
        <Heading style={{ flex: 1 }}>
          {settings === 'voice' ? 'Configuración de voz' : 'Configuración'}
        </Heading>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar configuración"
          style={s.iconButton}
          onPress={closeSettings}
        >
          <X size={22} color={C.ink} />
        </Pressable>
      </View>
      <JournalLeaf tint="mint">
        <SpeechSettings chapterId={currentChapter.id} chapterName={currentChapter.name} />
      </JournalLeaf>
      {settings === 'general' && (
        <>
          <Heading style={{ fontSize: 22 }}>Privacidad</Heading>
          <Label>
            La grabación local se elimina al salir. Si eliges reconocimiento en la práctica de
            pronunciación, el servicio del sistema o del navegador puede procesar el audio en línea.
            El reconocimiento no se guarda ni se usa para dar una nota de pronunciación.
          </Label>
          <Button
            variant="secondary"
            onPress={() => {
              closeSettings();
              go('Perfil');
            }}
          >
            Ver mi perfil y mis datos
          </Button>
        </>
      )}
    </Sheet>
  );
  const playerName =
    travel.practiceName ?? playerIntroductionName(progress?.user.name) ?? travel.introductionName;
  const editPlayerName = () => setNamePicker({});
  const nameSheet = namePicker && (
    <PlayerNameSheet
      initialName={playerName}
      beforeAdventure={!!namePicker.afterSave}
      reduced={reducedMotion}
      onClose={() => setNamePicker(null)}
      onSave={async (name) => {
        if (name) {
          await updateTravel({ action: 'practiceName', name });
        } else if (namePicker.afterSave && progress?.user.id) {
          await localSettings.set('skipPlayerNameFor', progress.user.id);
        }
        await namePicker.afterSave?.();
        setNamePicker(null);
      }}
    />
  );
  const withSheets = (content: React.ReactNode) => (
    <>
      {content}
      {settingsSheet}
      {originSheet}
      {nameSheet}
    </>
  );
  if (chapterMission) {
    const { chapter: travelChapter, checkpoint } = chapterMission;
    const close = () => {
      setChapterMission(undefined);
      void refresh().catch((error) => setNotice(error.message));
    };
    return withSheets(
      <TravelFlow
        key={`${travelChapter.id}:${checkpoint.missionId}`}
        chapter={travelChapter}
        initial={checkpoint}
        playerName={playerName}
        onEditName={editPlayerName}
        onUpdate={() => {}}
        onClose={close}
        onVoiceSettings={openVoiceSettings}
        onReview={(missionId) => {
          close();
          openQuickReview(missionId, travelChapter.id);
        }}
        onPassport={() => {
          close();
          setOpenedChapter(undefined);
          setPassport(true);
        }}
      />,
    );
  }
  if (mission)
    return withSheets(
      <TravelFlow
        key={mission.missionId}
        initial={mission}
        playerName={playerName}
        onEditName={editPlayerName}
        onUpdate={setTravel}
        onClose={closeMission}
        onVoiceSettings={openVoiceSettings}
        onReview={(missionId) => {
          closeMission();
          openQuickReview(missionId, homeReviewChapter(missionId));
        }}
        onPassport={() => {
          closeMission();
          setPassport(true);
        }}
      />,
    );
  if (flow === 'placement')
    return withSheets(
      <TravelPlacementFlow
        onClose={finishFlow}
        onStart={openMission}
        onVoiceSettings={openVoiceSettings}
      />,
    );
  if (flow === 'speech')
    return withSheets(
      <TravelPronunciation onClose={finishFlow} onVoiceSettings={openVoiceSettings} />,
    );
  if (flow === 'reviews' || flow === 'skills')
    return withSheets(
      <ReviewsFlow
        showAll={flow === 'skills'}
        onClose={finishFlow}
        onVoiceSettings={openVoiceSettings}
      />,
    );
  if (flow === 'quick')
    return withSheets(
      <QuickReview
        missionId={review?.missionId}
        chapterId={review?.chapterId}
        onClose={finishFlow}
        onVoiceSettings={openVoiceSettings}
      />,
    );
  if (flow === 'grammar')
    return withSheets(<TravelGrammar onClose={finishFlow} onVoiceSettings={openVoiceSettings} />);
  if (flow === 'textbook')
    return withSheets(
      <TextbookFlow
        completed={progress?.completedLessons ?? []}
        initialUnitId={textbookUnit}
        onClose={finishFlow}
        onFindChapters={() => {
          finishFlow();
          showChapterMap(currentChapterId);
        }}
        onPracticeChapter={(chapterId) => {
          finishFlow();
          openChapter(chapterId);
        }}
        onRefresh={() => void refresh().catch((e) => setNotice(e.message))}
        onVoiceSettings={openVoiceSettings}
      />,
    );
  if (openedChapter)
    return withSheets(
      <ChapterPackView
        key={openedChapter}
        chapterId={openedChapter}
        onClose={() => {
          storySession.current++;
          setStoryError('');
          setOpenedChapter(undefined);
        }}
        adventureError={storyError}
        adventureBusy={starting}
        onAdventure={
          homeReady || openedChapter !== chapter.id
            ? (pack) => void startChapterStory(pack)
            : undefined
        }
        onStudyMission={startChapterMission}
        onRemoveDownload={openedChapter === firstChapter.id ? undefined : discardChapterDownload}
        onUpdate={async (pack) => setHomeReady(await applyDownloadedContent(pack))}
        onOpenTextbookUnit={(unitId) => {
          setTextbookUnit(unitId);
          setFlow('textbook');
        }}
      />,
    );
  if (adventure && !passport)
    return withSheets(
      <StoryAdventure
        key={adventure.content?.chapter.id ?? firstChapter.id}
        chapter={adventure.content?.chapter ?? chapter}
        images={adventure.content?.images}
        portraits={adventure.content?.portraits}
        story={adventure.response.story}
        guideStage={storyGuideStage}
        onGuideStageChange={async (stage) => {
          await localSettings.set(storyGuideKey, stage);
          setStoryGuideStage(stage);
        }}
        checkpoint={adventure.response.travel.active}
        playerName={playerName}
        onEditName={editPlayerName}
        error={storyError}
        finishing={finishingEncounter}
        onAction={actStory}
        onClose={() => {
          storySession.current++;
          if (adventure.content?.chapter.id === 'antarctica') {
            setTab('Mapa');
            setDestination('antarctica');
          }
          setAdventure(null);
          void refresh().catch((e) => setNotice(e.message));
        }}
        onLessonUpdate={updateStoryLesson}
        onResumeEncounter={resumeStoryLesson}
        onReview={(missionId) =>
          openQuickReview(missionId, adventure.content?.chapter.id ?? homeReviewChapter(missionId))
        }
        onPassport={() => setPassport(true)}
        onHandoff={openChapter}
        onVoiceSettings={openVoiceSettings}
      />,
    );
  if (welcome && !loading && !error && !chapterTransfer)
    return withSheets(
      <TravelWelcome
        initialName={playerName}
        busy={starting}
        onAdventure={(name) => void chooseWelcome('adventure', name)}
        onAssessment={(name) => void chooseWelcome('placement', name)}
        onClose={(name) => void chooseWelcome('explore', name)}
      />,
    );

  function go(next: Tab) {
    setTab(next);
    setOpenedChapter(undefined);
    setPassport(false);
    storySession.current++;
    setAdventure(null);
  }
  const shellBackground = chapterTransfer ? `${C.white}EB` : C.white;
  const shellSurface = { backgroundColor: shellBackground };
  const navigationUnavailable = loading || !!chapterTransfer;
  const nav = (
    <View style={desktop ? s.desktopNav : [s.mobileNav, shellSurface]}>
      {!desktop && <PaperEdge edge="top" tint={shellBackground} />}
      {tabs.map(({ id, icon: Icon }) => (
        <Pressable
          key={id}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === id, disabled: navigationUnavailable }}
          accessibilityLabel={id}
          disabled={navigationUnavailable}
          onPress={() => go(id)}
          style={({ pressed }) => [
            desktop ? s.desktopTab : s.mobileTab,
            tab === id && s.tabActive,
            pressed && { opacity: 0.65 },
          ]}
        >
          <Icon size={desktop ? 19 : 18} color={tab === id ? C.accent : C.teal} />
          <Text
            style={[
              s.navText,
              !desktop && { fontSize: width < 350 ? 9 : 10 },
              tab === id && { color: C.accent },
            ]}
          >
            {id}
          </Text>
        </Pressable>
      ))}
    </View>
  );
  return (
    <SafeAreaView style={s.safe}>
      {chapterTransfer ? (
        <ChapterTransferBackdrop failed={!!chapterTransfer.error} />
      ) : (
        <PaperGrain />
      )}
      <View style={s.layout}>
        {desktop && (
          <View style={[s.sidebar, shellSurface]}>
            <PaperEdge edge="right" tint={shellBackground} />
            <View style={s.sidebarBrand}>
              <JournalBrand />
            </View>
            {nav}
            <View style={{ flex: 1 }} />
            <Button variant="ghost" icon={Settings2} onPress={() => setSettings('general')}>
              Configuración
            </Button>
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={[s.topbar, shellSurface]}>
            <PaperEdge edge="bottom" tint={shellBackground} />
            {desktop ? (
              <Text style={[s.sectionLabel, { color: C.accent }]}>{tab}</Text>
            ) : (
              <View style={s.mobileBrand}>
                <JournalBrand small />
              </View>
            )}
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <ThemeButton />
              {!desktop && (
                <Pressable
                  style={s.iconButton}
                  accessibilityRole="button"
                  accessibilityLabel="Configuración"
                  onPress={() => setSettings('general')}
                >
                  <Settings2 color={C.teal} size={19} />
                </Pressable>
              )}
            </View>
          </View>
          <ScrollView
            key={chapterTransfer ? 'chapter-transfer' : 'content'}
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              s.content,
              { padding: desktop ? 31 : 15 },
              chapterTransfer && s.transferContent,
            ]}
          >
            {chapterTransfer ? (
              <ChapterTransferScreen
                title={
                  chapterTransfer.id === firstChapter.id
                    ? chapter.title
                    : (route.find(({ id }) => id === chapterTransfer.id)?.name ?? 'Capítulo')
                }
                progress={chapterTransfer.progress}
                error={chapterTransfer.error}
                onRetry={() => void prepareChapter(chapterTransfer.id, chapterTransfer.open)}
                onBack={() => setChapterTransfer(undefined)}
              />
            ) : loading ? (
              <View style={s.loading}>
                <ActivityIndicator color={C.accent} />
                <Label>Preparando el viaje…</Label>
              </View>
            ) : error ? (
              <Card style={{ gap: 12 }}>
                <Heading>No pudimos abrir tus datos</Heading>
                <Label>{error}</Label>
                <Button
                  variant="secondary"
                  onPress={() => {
                    void getRaw(OFFLINE_STATE_KEY)
                      .then(async (original) => {
                        if (!original) throw new Error('No hay datos guardados para conservar.');
                        const result = await saveTextFile('lingoquest-datos-anteriores', original);
                        if (result) setNotice(result);
                      })
                      .catch((e) => setNotice(e.message));
                  }}
                >
                  Guardar copia de los datos anteriores
                </Button>
                <Button onPress={() => void refresh().catch((e) => setError(e.message))}>
                  Intentar de nuevo
                </Button>
                <Button variant="danger" onPress={() => setPendingReset('courses')}>
                  Borrar todos los cursos descargados
                </Button>
                <Button variant="ghost" onPress={() => setPendingReset('recovery')}>
                  Restablecer datos locales
                </Button>
              </Card>
            ) : passport ? (
              <View style={{ gap: 12 }}>
                <Button
                  variant="ghost"
                  style={{ alignSelf: 'flex-start' }}
                  onPress={() => {
                    if (story)
                      void refreshStory()
                        .then(() => setPassport(false))
                        .catch((e) => setNotice(e.message));
                    else setPassport(false);
                  }}
                >
                  Volver al viaje
                </Button>
                <Passport
                  travel={travel}
                  stamps={{
                    ...progress?.travelStamps,
                    ...travel.stamps,
                    ...adventure?.response.travel.stamps,
                  }}
                  onContinue={startStory}
                  onNextChapter={openChapter}
                  onNote={async (text) => {
                    await updateTravel({ action: 'note', text });
                  }}
                />
              </View>
            ) : chapterIndex > 0 && (tab === 'Inicio' || (tab === 'Aprender' && !homeReady)) ? (
              <JournalLeaf style={{ gap: 12 }}>
                <Heading>{currentChapter.name}</Heading>
                <Button icon={BookOpen} onPress={() => openChapter(currentChapter.id)}>
                  {`Continuar capítulo ${chapterIndex + 1}`}
                </Button>
                {!homeReady && (
                  <Button variant="secondary" onPress={() => openChapter(firstChapter.id)}>
                    Descargar La primera postal
                  </Button>
                )}
                {tab === 'Aprender' ? (
                  <Button variant="secondary" onPress={() => setFlow('textbook')}>
                    Cursos A1–A2
                  </Button>
                ) : (
                  <>
                    {homeReady && (
                      <Button variant="secondary" loading={starting} onPress={startStory}>
                        Volver a La primera postal
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      onPress={() => openQuickReview(undefined, currentChapter.id)}
                    >
                      Repaso rápido
                    </Button>
                    <Button variant="secondary" onPress={() => setPassport(true)}>
                      Abrir pasaporte
                    </Button>
                  </>
                )}
              </JournalLeaf>
            ) : !homeReady && (tab === 'Inicio' || tab === 'Aprender') ? (
              <JournalLeaf style={{ gap: 12 }}>
                <Heading>{chapter.title}</Heading>
                <Button onPress={() => void prepareChapter(firstChapter.id, false)}>
                  Preparar la aventura
                </Button>
                {tab === 'Aprender' && (
                  <Button variant="ghost" onPress={() => setFlow('textbook')}>
                    Cursos A1–A2
                  </Button>
                )}
              </JournalLeaf>
            ) : tab === 'Inicio' && progress ? (
              <TravelHome
                travel={travel}
                progress={progress}
                starting={starting}
                onMission={startMission}
                onAdventure={startStory}
                onReview={() => openQuickReview()}
                onRoute={() => go('Mapa')}
                onGuide={() => go('Aprender')}
                onCountry={openOriginPicker}
                onPassport={() => setPassport(true)}
                onSpeech={() => setFlow('speech')}
                onFullReview={() => setFlow('reviews')}
                onOpenChapter={openChapter}
              />
            ) : tab === 'Mapa' ? (
              <TravelRoute
                travel={travel}
                stamps={progress?.travelStamps}
                outcome={progress?.antarcticaOutcome}
                selected={route.find((item) => item.id === destination) ?? route[0]}
                onSelect={(id) => {
                  setDestination(id);
                  scroll.current?.scrollTo({ y: 0, animated: false });
                }}
                onStart={startMission}
                onAdventure={homeReady ? startStory : undefined}
                onCountry={openOriginPicker}
                onPassport={() => setPassport(true)}
                onOpenChapter={openChapter}
              />
            ) : tab === 'Aprender' ? (
              <>
                {chapterIndex > 0 && (
                  <JournalLeaf style={{ gap: 12 }}>
                    <Heading>{currentChapter.name}</Heading>
                    <Button
                      icon={BookOpen}
                      variant="secondary"
                      onPress={() => openChapter(currentChapter.id)}
                    >
                      {`Estudiar en ${currentChapter.name}`}
                    </Button>
                  </JournalLeaf>
                )}
                <TravelGuide
                  travel={travel}
                  onLessons={() =>
                    startMission(nextTravelMission(travel)?.id ?? chapter.missions[0].id, true)
                  }
                  onMission={startMission}
                  onAssessment={startPlacement}
                  onVoiceSettings={openVoiceSettings}
                  onSpeech={() => setFlow('speech')}
                  onGrammar={() => setFlow('grammar')}
                  onReview={() => setFlow('skills')}
                  onFoundationReview={(id) => openQuickReview(id, chapter.id)}
                  onLegacy={() => setFlow('textbook')}
                />
              </>
            ) : tab === 'Desafíos' ? (
              <ChallengesScreen
                onLearn={(chapterId) => (chapterId ? openChapter(chapterId) : go('Aprender'))}
                onRefresh={() => {
                  void refresh();
                }}
              />
            ) : progress ? (
              <Profile
                key={progress.user.id}
                progress={progress}
                missionsCompleted={Object.keys(travel.completed).length}
                onRefresh={refresh}
                onReset={setPendingReset}
                onNotice={setNotice}
                onPlacement={startPlacement}
                onLearningEvidence={() => setFlow('skills')}
              />
            ) : null}
          </ScrollView>
          {!!notice && (
            <Text accessibilityLiveRegion="polite" style={s.notice}>
              {notice}
            </Text>
          )}
          {!desktop && nav}
        </View>
      </View>
      {originSheet}
      {pendingReset && (
        <Sheet visible close={closeReset} reduced={reducedMotion}>
          <Heading>{resets[pendingReset].title}</Heading>
          <Label>{resets[pendingReset].detail}</Label>
          {!!resetError && (
            <Text accessibilityRole="alert" style={{ color: C.red }}>
              {resetError}
            </Text>
          )}
          <Button
            variant="danger"
            loading={resetBusy}
            onPress={() => void confirmReset(pendingReset)}
          >
            {resets[pendingReset].confirm}
          </Button>
          <Button variant="ghost" disabled={resetBusy} onPress={closeReset}>
            Cancelar
          </Button>
        </Sheet>
      )}
      {settingsSheet}
      {nameSheet}
    </SafeAreaView>
  );
}

function Sheet({
  visible,
  close,
  reduced,
  children,
}: {
  visible: boolean;
  close: () => void;
  reduced: boolean;
  children: React.ReactNode;
}) {
  const s = useStyles();
  if (!visible) return null;
  return (
    <Modal visible transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={close}>
      <SafeAreaView style={s.shade}>
        <JournalLeaf compact kind="notebook" style={s.sheet}>
          <ScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={{ padding: 20, gap: 14 }}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
          >
            {children}
          </ScrollView>
        </JournalLeaf>
      </SafeAreaView>
    </Modal>
  );
}

function PlayerNameSheet({
  initialName,
  beforeAdventure,
  reduced,
  onClose,
  onSave,
}: {
  initialName?: string;
  beforeAdventure: boolean;
  reduced: boolean;
  onClose: () => void;
  onSave: (name?: string) => Promise<void>;
}) {
  const { colors } = useTheme();
  const [name, setName] = useState(initialName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const saving = useRef(false);
  const normalized = playerIntroductionName(name);

  async function submit(value?: string) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    Keyboard.dismiss();
    try {
      await onSave(value);
    } catch {
      setError('No pudimos continuar. Inténtalo de nuevo.');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  const close = () => {
    if (!saving.current) onClose();
  };

  return (
    <Sheet visible close={close} reduced={reduced}>
      <Text
        accessibilityRole="header"
        style={{ fontFamily: 'LoraBold', fontSize: 25, color: colors.ink }}
      >
        ¿Cómo te llamas?
      </Text>
      <Label>Puedes usar tu nombre o elegir uno de práctica para el viaje.</Label>
      <PaperInput
        accessibilityLabel="Tu nombre"
        placeholder="Escribe tu nombre"
        autoCapitalize="words"
        autoCorrect={false}
        editable={!busy}
        maxLength={60}
        style={{ minHeight: 48, paddingHorizontal: 12, fontSize: 18, color: colors.ink }}
        returnKeyType="done"
        value={name}
        onChangeText={setName}
        onSubmitEditing={() => {
          if (normalized) void submit(normalized);
        }}
      />
      {!!name.trim() && !normalized && (
        <Label>Escribe el nombre que quieres usar en tu presentación.</Label>
      )}
      {!!error && <Text accessibilityRole="alert">{error}</Text>}
      <Button
        disabled={!normalized}
        loading={busy}
        onPress={() => normalized && void submit(normalized)}
      >
        {beforeAdventure ? 'Guardar y continuar' : 'Guardar nombre'}
      </Button>
      <Button
        variant="ghost"
        disabled={busy}
        onPress={beforeAdventure ? () => void submit() : close}
      >
        {beforeAdventure ? 'Continuar sin nombre' : 'Cancelar'}
      </Button>
    </Sheet>
  );
}

function useStyles() {
  const { colors: C } = useTheme();
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.paper },
    layout: { flex: 1, flexDirection: 'row' },
    sidebar: {
      width: 218,
      paddingHorizontal: 16,
      paddingBottom: 18,
      zIndex: 1,
    },
    sidebarBrand: {
      gap: 9,
      padding: 13,
      marginHorizontal: -16,
      alignItems: 'center',
      flexDirection: 'row',
    },
    mobileBrand: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 1 },
    desktopNav: { gap: 7, paddingTop: 25 },
    desktopTab: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 49,
      gap: 12,
      paddingHorizontal: 12,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    mobileNav: {
      flexDirection: 'row',
      padding: 4,
      gap: 3,
      zIndex: 1,
    },
    mobileTab: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      minHeight: 51,
      paddingVertical: 5,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    tabActive: { backgroundColor: C.mint, borderColor: C.line },
    navText: { fontFamily: 'ManropeBold', color: C.ink, fontSize: 14, textAlign: 'center' },
    sectionLabel: {
      fontFamily: 'ManropeBold',
      fontSize: 13,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
    },
    topbar: {
      minHeight: 61,
      zIndex: 1,
      paddingHorizontal: 14,
      paddingVertical: 6,
      flexDirection: 'row',
      gap: 6,
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    content: { flexGrow: 1, width: '100%', maxWidth: 1350, alignSelf: 'center' },
    transferContent: { justifyContent: 'flex-end' },
    loading: { gap: 14, minHeight: 170, alignItems: 'center', justifyContent: 'center' },
    notice: { padding: 10, color: C.ink, backgroundColor: C.mint, fontFamily: 'Manrope' },
    shade: {
      flex: 1,
      backgroundColor: '#17291EB8',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 18,
    },
    sheet: {
      flexShrink: 1,
      maxHeight: '93%',
      maxWidth: 510,
      width: '100%',
    },
    sheetTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  });
}
