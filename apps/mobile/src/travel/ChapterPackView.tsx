import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { BookOpen, Compass, Square, Volume2 } from 'lucide-react-native';
import { chapterReferenceRevision, type ChapterPack } from '@lingoquest/course-pack';
import {
  canStartTravelMission,
  cardListeningItem,
  type FormalListeningPlayback,
  route,
  routeCardUpdate,
  type TravelChapter,
  type TravelState,
} from '@lingoquest/offline-engine';
import { ErrorCard, FlowFrame, useFeatureStyles } from '../features/FeatureUI';
import {
  type AssessmentPlayback,
  type PlaybackSpeed,
  type VoiceCue,
} from '../features/voicePlayback';
import { PlaybackSpeedControl } from '../features/PlaybackSpeedControl';
import { ListeningPlaybackControls } from '../features/ListeningPlaybackControls';
import type { SupportedListeningRate } from '../features/tts/playbackRates';
import { getVoiceCharacterId } from '../../../../content/voice/registry';
import { JournalLeaf, JournalPostcardFrame } from '../Journal';
import { api, newId } from '../lib/api';
import { downloadChapter, getInstalledChapter } from '../lib/chapterPacks';
import { chapterMediaUri } from '../lib/chapterStorage';
import { useTheme } from '../theme';
import { Button, Heading, Label } from '../ui';
import { useChapterAudio } from './useChapterAudio';
import { B2Exit } from './B2Exit';
import { BandExit } from './BandExit';
import { chapterReaderSections } from './chapterReaderSections';

type SpokenPhrase = { en: string; es: string; speaker?: string };
type PlayPhrase = (phrase: string) => void;
type CardActivity =
  | { stage: 'grammar' | 'practice' }
  | { stage: 'vocabulary'; word: string }
  | {
      stage: 'question';
      selected: number;
      transcript: boolean;
      retry: boolean;
      listening?: FormalListeningPlayback;
      assistedListening?: true;
    };
const sectionLayout = { gap: 14 };

export function ChapterPackView({
  chapterId,
  onClose,
  onAdventure,
  adventureError,
  adventureBusy,
  onOpenTextbookUnit,
  onStudyMission,
  onRemoveDownload,
  onUpdate,
}: {
  chapterId: string;
  onClose: () => void;
  onAdventure?: (pack: ChapterPack) => void;
  adventureError?: string;
  adventureBusy?: boolean;
  onOpenTextbookUnit?: (unitId: string) => void;
  onStudyMission?: (chapter: TravelChapter, missionId: string) => Promise<void>;
  onRemoveDownload?: (chapterId: string) => Promise<void>;
  onUpdate: (pack: ChapterPack) => Promise<void>;
}) {
  const { colors } = useTheme();
  const request = useRef(0);
  const [content, setContent] = useState<{ pack: ChapterPack; cover?: string }>();
  const [failure, setFailure] = useState('');
  const [playing, setPlaying] = useState<string>();
  const [reload, setReload] = useState(0);
  const [lessonIndex, setLessonIndex] = useState(0);
  const { playCues, playAssessment, speechMessage, stop, speed } = useChapterAudio(
    chapterId,
    lessonIndex,
  );
  const [study, setStudy] = useState<TravelState>();
  const [studyBusy, setStudyBusy] = useState(false);
  const [studyError, setStudyError] = useState('');
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');

  useEffect(() => {
    let current = true;
    setFailure('');
    setContent(undefined);
    setPlaying(undefined);
    setLessonIndex(0);
    void (async () => {
      try {
        const pack = await getInstalledChapter(chapterId);
        if (!pack) throw new Error('Descarga el capítulo para abrirlo sin conexión.');
        const image = pack.images.cover;
        const cover = await chapterMediaUri(chapterId, image.mimeType, image.dataBase64).catch(
          () => undefined,
        );
        if (current) setContent({ pack, cover });
      } catch (error) {
        if (current) {
          setFailure(
            error instanceof Error ? error.message : 'No pudimos abrir el capítulo descargado.',
          );
        }
      }
    })();
    return () => {
      current = false;
      request.current++;
      stop();
    };
  }, [chapterId, reload, stop]);

  async function play(phrase: string, cue: Omit<VoiceCue, 'phrase'>) {
    const ticket = ++request.current;
    if (playing === phrase) {
      stop();
      setPlaying(undefined);
      return false;
    }
    setPlaying(phrase);
    try {
      const result = await playCues([{ phrase, ...cue }]);
      return result?.status === 'completed';
    } finally {
      if (request.current === ticket) setPlaying(undefined);
    }
  }

  const pack = content?.pack;
  const destination = route.find(({ id }) => id === chapterId);
  const routeUpdate = routeCardUpdate(chapterId);
  const archived = pack && routeUpdate && pack.revision < routeUpdate.revision;
  const travelChapter = pack?.story?.chapter as unknown as TravelChapter | undefined;
  const lessons = pack ? [pack.lesson, ...pack.additionalLessons] : [];
  const lesson = lessons[lessonIndex] ?? pack?.lesson;
  useEffect(() => {
    if (!pack) return;
    void api('/v1/learning/chapter-card', {
      id: `${chapterId}-${chapterReferenceRevision(pack)}-card-${lessonIndex + 1}-grammar`,
      chapterId,
      revision: pack.revision,
      cardNumber: lessonIndex + 1,
      stage: 'grammar',
    }).catch(() => {});
  }, [chapterId, lessonIndex, pack]);

  async function recordActivity(activity: CardActivity, id: string = newId()) {
    if (!pack) return { recorded: false };
    return api<{ recorded: boolean }>('/v1/learning/chapter-card', {
      ...activity,
      id,
      chapterId,
      revision: pack.revision,
      cardNumber: lessonIndex + 1,
    });
  }

  async function openStudy() {
    setStudyBusy(true);
    setStudyError('');
    try {
      setStudy(await api<TravelState>(`/v1/travel?chapter=${encodeURIComponent(chapterId)}`));
    } catch (error) {
      setStudyError((error as Error).message);
    } finally {
      setStudyBusy(false);
    }
  }

  const renderLine = (
    line: SpokenPhrase,
    purpose: VoiceCue['purpose'],
    context: string,
    options?: Pick<VoiceCue, 'allowSystemFallback'>,
  ) => (
    <ChapterPhrase
      key={`${context}-${line.en}`}
      phrase={line}
      playing={playing === line.en}
      onPlay={(phrase) =>
        void play(phrase, {
          purpose,
          characterId: line.speaker ? getVoiceCharacterId(chapterId, line.speaker) : undefined,
          context,
          ...options,
        })
      }
    />
  );
  function switchLesson(index: number) {
    request.current++;
    stop();
    setPlaying(undefined);
    setLessonIndex(index);
  }

  async function updateRouteCard() {
    if (!routeUpdate || updating) return;
    setUpdating(true);
    setUpdateError('');
    try {
      const next = await downloadChapter(chapterId);
      if (next.revision < routeUpdate.revision)
        throw new Error('La nueva tarjeta todavía no está disponible.');
      await onUpdate(next);
      setReload((value) => value + 1);
    } catch (error) {
      setUpdateError((error as Error).message);
    } finally {
      setUpdating(false);
    }
  }

  function renderSections(card: ChapterPack['lesson']) {
    const sections = {
      dialogue: card.dialogue.map((line, index) =>
        renderLine(line, 'lesson-dialogue', `card-${lessonIndex + 1}:dialogue:${index + 1}`),
      ),
      vocabulary: card.vocabulary.map((line, index) => (
        <ChapterPhrase
          key={line.en}
          phrase={line}
          playing={playing === line.en}
          onPlay={(word) => {
            void play(word, {
              purpose: 'travel-vocabulary',
              context: `card-${lessonIndex + 1}:vocabulary:${index + 1}`,
            });
            void recordActivity({ stage: 'vocabulary', word }).catch(() => {});
          }}
        />
      )),
      grammar: <Label>{card.grammarEs}</Label>,
      question: (
        <ChapterQuestion
          question={card.question}
          speed={speed}
          onPlay={(phrase, attemptScope, rate) =>
            playAssessment(
              { ...cardListeningItem(chapterId, lessonIndex + 1, phrase), attemptScope },
              rate,
            )
          }
          onStop={stop}
          onSubmit={(answer, id) => recordActivity({ stage: 'question', ...answer }, id)}
        />
      ),
      practice: (
        <>
          <Label>{card.practiceEs}</Label>
          <ChapterPracticeModel
            model={renderLine(card.model, 'pronunciation', `card-${lessonIndex + 1}:model:1`)}
            onReveal={() => void recordActivity({ stage: 'practice' }).catch(() => {})}
          />
        </>
      ),
    };
    return chapterReaderSections.map(({ id, heading }) => (
      <JournalLeaf key={`${chapterId}-${lessonIndex}-${id}`} kind="notebook" style={sectionLayout}>
        <Heading style={{ fontSize: 23 }}>{heading}</Heading>
        {sections[id]}
      </JournalLeaf>
    ));
  }

  return (
    <FlowFrame
      title={lesson?.title ?? 'Capítulo descargado'}
      eyebrow={
        archived
          ? `Tarjeta archivada · ${routeUpdate.previousName}`
          : routeUpdate && destination
            ? `Paquete sin conexión · ${destination.name}`
            : 'Paquete sin conexión'
      }
      onClose={onClose}
      stepKey={String(lessonIndex)}
      journal={{}}
      footer={
        speechMessage ? (
          <Text accessibilityRole="alert" style={{ color: colors.red }}>
            {speechMessage}
          </Text>
        ) : undefined
      }
    >
      {failure ? (
        <ErrorCard message={failure} onRetry={() => setReload((value) => value + 1)} />
      ) : !content || !pack || !lesson ? (
        <ActivityIndicator color={colors.teal} accessibilityLabel="Abriendo capítulo" />
      ) : (
        <View testID={`chapter-lesson-${chapterId}`} style={sectionLayout}>
          <PlaybackSpeedControl key={lessonIndex} speed={speed} />
          {archived && destination && (
            <JournalLeaf style={sectionLayout}>
              <Label>
                La nueva parada es {destination.name}. Puedes seguir practicando con esta tarjeta
                guardada sin conexión.
              </Label>
              <Button variant="secondary" loading={updating} onPress={updateRouteCard}>
                {`Descargar tarjeta de ${destination.name}`}
              </Button>
              {!!updateError && <ErrorCard message={updateError} />}
            </JournalLeaf>
          )}
          {content.cover && (
            <JournalPostcardFrame taped>
              <Image
                testID={`chapter-cover-${chapterId}`}
                accessible
                accessibilityLabel={`Ilustración de ${lesson.title}`}
                accessibilityRole="image"
                resizeMode="cover"
                source={{ uri: content.cover }}
                style={{ width: '100%', aspectRatio: 2.35, borderRadius: 10 }}
              />
            </JournalPostcardFrame>
          )}
          {lessons.length > 1 && (
            <JournalLeaf kind="notebook" style={sectionLayout}>
              <Heading style={{ fontSize: 23 }}>Lecciones del capítulo</Heading>
              {lessons.map((item, index) => (
                <Button
                  key={`${index}-${item.title}`}
                  icon={BookOpen}
                  variant={index === lessonIndex ? 'secondary' : 'ghost'}
                  onPress={() => switchLesson(index)}
                >
                  {item.title}
                </Button>
              ))}
            </JournalLeaf>
          )}
          <Label style={{ fontSize: 17 }}>{lesson.objectiveEs}</Label>
          {pack.story && onAdventure && (
            <>
              <Button
                icon={Compass}
                variant="secondary"
                loading={adventureBusy}
                onPress={() => onAdventure(pack)}
              >
                Explorar aventura de este capítulo
              </Button>
              {!!adventureError && <ErrorCard message={adventureError} />}
            </>
          )}
          {travelChapter && chapterId !== 'home' && onStudyMission && (
            <JournalLeaf kind="notebook" style={sectionLayout}>
              <Button icon={BookOpen} variant="secondary" loading={studyBusy} onPress={openStudy}>
                Practicar las misiones
              </Button>
              {study &&
                travelChapter.missions.map((mission) => (
                  <Button
                    key={mission.id}
                    variant="ghost"
                    disabled={!canStartTravelMission(study, mission.id, travelChapter, true)}
                    onPress={() => {
                      setStudyError('');
                      void onStudyMission(travelChapter, mission.id).catch((error) =>
                        setStudyError(error.message),
                      );
                    }}
                  >
                    {mission.title}
                  </Button>
                ))}
              {!!studyError && <ErrorCard message={studyError} />}
            </JournalLeaf>
          )}
          {travelChapter?.b2Forms && <B2Exit forms={travelChapter.b2Forms} />}
          {travelChapter?.exitForms && (
            <BandExit
              key={travelChapter.id}
              chapterId={travelChapter.id}
              forms={travelChapter.exitForms}
            />
          )}
          {renderSections(lesson)}
          {pack.unit && (
            <ChapterUnit
              key={pack.unit.id}
              unit={pack.unit}
              renderLine={renderLine}
              onOpen={onOpenTextbookUnit}
            />
          )}
          {onRemoveDownload && (
            <JournalLeaf kind="notebook" style={sectionLayout}>
              <Button variant="ghost" onPress={() => setConfirmRemoval(!confirmRemoval)}>
                {confirmRemoval ? 'Cancelar' : 'Quitar descarga'}
              </Button>
              {confirmRemoval && (
                <>
                  <Label>
                    Libera espacio en este dispositivo. Tu progreso y el repaso de texto seguirán
                    disponibles.
                  </Label>
                  <Button
                    variant="danger"
                    loading={removing}
                    onPress={() => {
                      setRemoving(true);
                      setRemoveError('');
                      void onRemoveDownload(chapterId)
                        .catch((error) => setRemoveError(error.message))
                        .finally(() => setRemoving(false));
                    }}
                  >
                    Quitar recursos del dispositivo
                  </Button>
                  {!!removeError && <ErrorCard message={removeError} />}
                </>
              )}
            </JournalLeaf>
          )}
        </View>
      )}
    </FlowFrame>
  );
}

function ChapterPhrase({
  phrase,
  playing,
  onPlay,
}: {
  phrase: SpokenPhrase;
  playing: boolean;
  onPlay: PlayPhrase;
}) {
  const { colors } = useTheme();
  const f = useFeatureStyles();
  const Icon = playing ? Square : Volume2;
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 12 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {!!phrase.speaker && <Text style={f.quiet}>{phrase.speaker}</Text>}
        <Text accessibilityLanguage="en-US" style={f.cardTitle}>
          {phrase.en}
        </Text>
        {!!phrase.es && <Text style={f.quiet}>{phrase.es}</Text>}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? `Detener ${phrase.en}` : `Escuchar ${phrase.en}`}
        onPress={() => onPlay(phrase.en)}
        style={({ pressed }) => [
          {
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 44,
            minWidth: 44,
            padding: 8,
            backgroundColor: colors.mint,
            borderRadius: 12,
          },
          pressed && { opacity: 0.7 },
        ]}
      >
        <Icon size={20} color={colors.teal} />
      </Pressable>
    </View>
  );
}

function ChapterPracticeModel({
  model,
  onReveal,
}: {
  model: React.ReactNode;
  onReveal: () => void;
}) {
  const [showModel, setShowModel] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        onPress={() => {
          if (!showModel) onReveal();
          setShowModel(!showModel);
        }}
      >
        {showModel ? 'Ocultar el modelo' : 'Ver un modelo'}
      </Button>
      {showModel && model}
    </>
  );
}

function ChapterQuestion({
  question,
  speed,
  onPlay,
  onStop,
  onSubmit,
}: {
  question: ChapterPack['lesson']['question'];
  speed: PlaybackSpeed;
  onPlay: (
    phrase: string,
    attemptScope: string,
    rate?: SupportedListeningRate,
  ) => Promise<AssessmentPlayback | undefined>;
  onStop: () => void;
  onSubmit: (
    answer: {
      selected: number;
      transcript: boolean;
      retry: boolean;
      listening?: FormalListeningPlayback;
      assistedListening?: true;
    },
    id: string,
  ) => Promise<{ recorded: boolean }>;
}) {
  const { colors } = useTheme();
  const f = useFeatureStyles();
  const [selected, setSelected] = useState<number>();
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const attempt = useRef(newId());
  const pending = useRef(false);
  const [transcript, setTranscript] = useState(false);
  const [playback, setPlayback] = useState<FormalListeningPlayback>();
  const [guidedListening, setGuidedListening] = useState<true>();
  const tried = useRef(false);
  const correct = selected === question.answerIndex;
  const listening = question.listening;
  const canSubmit = selected !== undefined && (!listening || !!playback || transcript);
  async function submit() {
    if (!canSubmit || pending.current || submitted) return;
    onStop();
    pending.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const { recorded } = await onSubmit(
        {
          selected,
          transcript,
          retry: tried.current,
          listening: playback,
          assistedListening: guidedListening,
        },
        attempt.current,
      );
      if (listening && !transcript && !recorded) {
        setPlayback(undefined);
        setSaveError(
          'No se pudo comprobar el audio. Escucha el mensaje completo o lee la transcripción.',
        );
        return;
      }
      tried.current = true;
      setSubmitted(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'No pudimos guardar tu respuesta.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <Label>{question.promptEs}</Label>
      {listening && (
        <>
          <ListeningPlaybackControls
            key={attempt.current}
            label="Escuchar el mensaje"
            speed={speed}
            stop={onStop}
            listen={(rate) => onPlay(listening.en, attempt.current, rate)}
            onStartSupport={() => {
              setGuidedListening(true);
              return true;
            }}
            onComplete={setPlayback}
            disabled={saving || submitted}
            alreadySupported={guidedListening || playback?.mode === 'supported'}
          />
          <Button
            variant="ghost"
            onPress={() => {
              if (!showTranscript) {
                onStop();
                setTranscript(true);
              }
              setShowTranscript(!showTranscript);
            }}
          >
            {showTranscript ? 'Ocultar la transcripción' : 'Ver la transcripción'}
          </Button>
          {showTranscript && (
            <View style={sectionLayout}>
              <Text accessibilityLanguage="en-US" style={f.cardTitle}>
                {listening.en}
              </Text>
              <Text style={f.quiet}>{listening.es}</Text>
            </View>
          )}
        </>
      )}
      <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
        {question.options.map((option, index) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === index }}
            disabled={saving}
            onPress={() => {
              if (submitted && index !== selected) {
                onStop();
                attempt.current = newId();
                setPlayback(undefined);
                setSubmitted(false);
              }
              setSelected(index);
            }}
            style={({ pressed }) => [
              {
                padding: 12,
                borderWidth: 1,
                borderColor: selected === index ? colors.teal : colors.line,
                borderRadius: 10,
                backgroundColor: selected === index ? colors.mint : colors.white,
              },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={f.body}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <Button
        variant="secondary"
        disabled={!canSubmit || saving || submitted}
        onPress={() => void submit()}
      >
        Comprobar respuesta
      </Button>
      {saveError && (
        <Text accessibilityRole="alert" style={{ color: colors.red }}>
          {saveError}
        </Text>
      )}
      {submitted && (
        <Text
          accessibilityLiveRegion="polite"
          style={[f.body, { color: correct ? colors.teal : colors.red }]}
        >
          {correct ? '¡Muy bien!' : 'Intenta de nuevo.'} {question.feedbackEs}
        </Text>
      )}
    </>
  );
}

function ChapterUnit({
  unit,
  renderLine,
  onOpen,
}: {
  unit: NonNullable<ChapterPack['unit']>;
  renderLine: (
    line: SpokenPhrase,
    purpose: VoiceCue['purpose'],
    context: string,
    options?: Pick<VoiceCue, 'allowSystemFallback'>,
  ) => React.ReactNode;
  onOpen?: (unitId: string) => void;
}) {
  const [expanded, setExpanded] = useState<string>();
  const exampleVoice = { allowSystemFallback: true };
  return (
    <JournalLeaf kind="notebook" style={sectionLayout}>
      <Heading style={{ fontSize: 23 }}>{unit.titleEs}</Heading>
      {unit.lessons.map((lesson) => (
        <View key={lesson.id} style={sectionLayout}>
          <Button
            variant="ghost"
            icon={BookOpen}
            onPress={() => setExpanded((id) => (id === lesson.id ? undefined : lesson.id))}
          >
            {lesson.title}
          </Button>
          {expanded === lesson.id && (
            <View style={sectionLayout}>
              <Label>{lesson.objectiveEs}</Label>
              {lesson.examples.map((example, index) =>
                renderLine(example, 'reference', `${lesson.id}:example:${index + 1}`, exampleVoice),
              )}
              <Heading style={{ fontSize: 19 }}>Vocabulario</Heading>
              {lesson.vocabulary.map((word) => (
                <View key={word.id} style={sectionLayout}>
                  {renderLine(word, 'vocabulary', word.id)}
                  {renderLine(word.example, 'vocabulary-example', word.id, exampleVoice)}
                </View>
              ))}
              <Heading style={{ fontSize: 19 }}>Gramática</Heading>
              <Label>{lesson.grammar.explanationEs}</Label>
              {lesson.grammar.examples.map((example, index) =>
                renderLine(
                  example,
                  'grammar-example',
                  `${lesson.id}:grammar:${index + 1}`,
                  exampleVoice,
                ),
              )}
              <Heading style={{ fontSize: 19 }}>Conversación</Heading>
              {lesson.dialogue.map((turn, index) =>
                renderLine(turn, 'lesson-dialogue', `${lesson.id}:dialogue:${index + 1}`),
              )}
              <Heading style={{ fontSize: 19 }}>Modelo para hablar</Heading>
              {renderLine(
                { en: lesson.speakingText, es: '' },
                'pronunciation',
                `${lesson.id}:speaking`,
              )}
            </View>
          )}
        </View>
      ))}
      {onOpen && (
        <Button icon={BookOpen} variant="secondary" onPress={() => onOpen(unit.id)}>
          Hacer las lecciones del curso
        </Button>
      )}
    </JournalLeaf>
  );
}
