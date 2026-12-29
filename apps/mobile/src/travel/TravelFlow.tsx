import React, {
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Image,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { PlazaClue } from './PlazaClue';
import { ExpeditionLog } from './Antarctica';
import { CapeTownNotebook } from './CapeTownNotebook';
import { RiskBoard } from './RiskBoard';
import { GalleryBoard } from './GalleryBoard';
import { FollowupNotes } from './FollowupNotes';
import { BriefingNotes } from './BriefingNotes';
import { LodgingNotes } from './LodgingNotes';
import { clockLabel } from '@lingoquest/contracts';
import { BookOpen, Check, Compass, RotateCcw, Stamp, Volume2 } from 'lucide-react-native';
import {
  findVoiceAsset,
  npcVoiceKey,
  PRODUCTION_VOICE_PROFILE_VERSION,
} from '@lingoquest/course-pack';
import {
  chapter as homeChapter,
  eventScenarioReady,
  menuReplyAudio,
  teamTurnReady,
  planTurnReady,
  preparationCanSelect,
  preparationTurnReady,
  routeTurnReady,
  travelListeningItem,
  travelStepVocabulary,
  travelStoryReply,
  type TravelChapter,
  type TravelCheckpoint,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '@lingoquest/offline-engine';
import { api } from '../lib/api';
import { getInstalledChapter, getInstalledChapterVoice } from '../lib/chapterPacks';
import { getVoiceCharacterId } from '../../../../content/voice/registry';
import {
  travelVocabularyVoice,
  travelTeachingPurpose,
} from '../../../../content/voice/travel-voice';
import type { VoiceCue, AssessmentPlayback } from '../features/voicePlayback';
import { PlaybackSpeedControl } from '../features/PlaybackSpeedControl';
import { ListeningPlaybackControls } from '../features/ListeningPlaybackControls';
import type { PlaybackRate } from '../features/tts/playbackRates';
import {
  Action,
  ErrorCard,
  FlowFrame,
  InputViewportContext,
  useFeatureStyles,
} from '../features/FeatureUI';
import { ExerciseInput, hasAnswer, type ExerciseAnswer } from '../features/ExerciseInput';
import { AnswerFeedback } from '../features/LessonStages';
import { SpeakingPanel, type SpeakingPanelHandle } from '../features/SpeakingPractice';
import { Button, Heading, Label, ProgressBar } from '../ui';
import { QuestBuddy } from '../QuestBuddy';
import {
  AirmailCard,
  JournalArt,
  JournalLeaf,
  JournalPostmark,
  JournalStamp,
  JournalSpread,
  Notebook,
  PaperGrain,
  PlazaPhoto,
  PlazaPostcard,
} from '../Journal';
import { useTheme } from '../theme';
import { Celebration } from '../motion';
import { useChapterAudio } from './useChapterAudio';
import { EventJournal } from './EventJournal';
import { PreparationBoard } from './PreparationBoard';
import { PlanBoard } from './PlanBoard';
import { RouteBoard } from './RouteBoard';
import { TeamBoard } from './TeamBoard';
import { ScenarioBoard } from './ScenarioBoard';
import { illustrations, placeIllustration } from './illustrations';
import {
  GrammarWorkbench,
  PrerequisiteNotice,
  TravelScene,
  VocabularyCard,
} from './TravelAppearance';
import {
  StoryActivity,
  StoryPhrase,
  StorySpeaker,
  type StoryTranslation,
} from './StoryDialogueAppearance';
import {
  drillFeedback,
  introductionFeedback,
  matchesPersonalIntroduction,
} from './speakingFeedback';

const english = Platform.OS === 'web' ? { lang: 'en-US' } : { accessibilityLanguage: 'en-US' };

function Phrase({ en, es, play }: { en: string; es: string; play?: (phrase: string) => void }) {
  const s = useStyles();
  return (
    <JournalLeaf testID="travel-reference-phrase" style={s.phrase}>
      <PaperGrain opacity={0.18} />
      <Text {...english} style={s.phraseEnglish}>
        {en}
      </Text>
      <Text style={s.phraseSpanish}>{es}</Text>
      {play && (
        <Button variant="secondary" icon={Volume2} onPress={() => play(en)} style={s.listen}>
          Escuchar frase
        </Button>
      )}
    </JournalLeaf>
  );
}

function DialoguePostcard({
  mission,
  step,
  opening,
  play,
  portrait,
}: {
  mission: TravelMission;
  step: Extract<TravelMission['steps'][number], { type: 'dialogue' }>;
  opening: boolean;
  play: (phrase: string) => void;
  portrait?: ImageSourcePropType;
}) {
  const s = useStyles();
  const { colors: C } = useTheme();
  const plaza = mission.id === 'hello';
  const sam = step.speaker === 'Sam';
  const luz = step.speaker === 'Luz';
  const buddy = step.speaker === 'QuestBuddy';
  const samPostcard = plaza && sam;
  const avatar = portrait ?? (sam ? illustrations.sam : luz ? illustrations.luz : undefined);
  const role = sam
    ? 'Viajero'
    : luz
      ? 'Mesa de bienvenida'
      : buddy
        ? 'Tu compañero de viaje'
        : undefined;
  return (
    <View testID="travel-dialogue-postcard" style={s.dialogue}>
      {samPostcard ? (
        <PlazaPostcard />
      ) : (
        <View>
          {opening && (plaza ? <PlazaPhoto /> : <TravelScene place={mission.place} />)}
          <JournalLeaf style={[s.speakerCard, opening && s.overlappingSpeaker]}>
            <PaperGrain opacity={0.18} />
            <View style={s.speakerRow}>
              {avatar ? (
                <Image source={avatar} accessible={false} style={s.avatar} />
              ) : buddy ? (
                <QuestBuddy size={54} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Heading style={{ fontSize: 25 }}>{step.speaker}</Heading>
                {role && <Label>{role}</Label>}
              </View>
              <JournalStamp source={placeIllustration(mission.place)} size={46} />
            </View>
            <Label style={s.storyText}>{step.text}</Label>
          </JournalLeaf>
        </View>
      )}
      {step.line && <Phrase {...step.line} play={play} />}
      {opening && !step.line && (
        <JournalLeaf compact kind="notebook" style={s.missionBrief}>
          <Compass color={C.teal} size={23} />
          <View style={{ flex: 1 }}>
            <Text style={s.missionBriefTitle}>Tu misión</Text>
            <Label style={s.storyText}>{mission.objective}</Label>
          </View>
        </JournalLeaf>
      )}
    </View>
  );
}

export type TravelFlowHandle = {
  suspend: () => Promise<boolean>;
};

export function travelStoryCue(mission: TravelMission, checkpoint: TravelCheckpoint) {
  const step = mission.steps[checkpoint.step];
  if (checkpoint.finished || !step) return;
  if (step.type === 'dialogue') return { speaker: step.speaker };
  const word = step.type === 'teach' && travelStepVocabulary(mission, step)[checkpoint.word ?? 0];
  const prompt = word ? word.storyPrompt : step.storyPrompt;
  return {
    speaker: prompt?.speaker ?? (step.type === 'teach' ? step.speaker : undefined),
    text: prompt?.text,
  };
}

export function TravelFlow({
  chapter = homeChapter,
  portraits,
  sceneImage,
  initial,
  playerName,
  onEditName,
  onUpdate,
  onClose,
  onPassport,
  onVoiceSettings,
  onReview,
  embedded,
  ref,
}: {
  chapter?: TravelChapter;
  portraits?: Readonly<Record<string, ImageSourcePropType>>;
  sceneImage?: ImageSourcePropType;
  initial: TravelCheckpoint;
  playerName?: string;
  onEditName: () => void;
  onUpdate: (travel: TravelState) => void;
  onClose: () => void;
  onPassport: () => void;
  onVoiceSettings: () => void;
  onReview?: (missionId: string) => void;
  embedded?: StoryTranslation & { entryStepId?: string };
  ref?: React.Ref<TravelFlowHandle>;
}) {
  const [current, setCurrent] = useState(initial);
  const [answer, setAnswer] = useState<ExerciseAnswer>(initial.answer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [returning, setReturning] = useState(
    !initial.finished && initial.step > 0 && initial.stepId !== embedded?.entryStepId,
  );
  const { colors: C } = useTheme();
  const s = useStyles();
  const f = useFeatureStyles();
  const actionInFlight = useRef(false);
  const writes = useRef(Promise.resolve());
  const latestDraft = useRef(initial.answer);
  const savedDraft = useRef(initial.answer);
  const mission: TravelMission = chapter.missions.find((m) => m.id === current.missionId)!;
  const showStamp = mission.id === 'bag' && !chapter.studySnapshots;
  const step = useMemo(() => {
    const item = mission.steps[current.step];
    if (item.type !== 'exercise' || !/^travel_(bus|bag)_/.test(item.id)) return item;
    const { exercise } = item;
    if (
      item.id === 'travel_bus_direction' &&
      exercise.tokens?.includes('next to') &&
      current.answer.tokens?.some((token) => token === 'next' || token === 'to')
    )
      return {
        ...item,
        exercise: { ...exercise, tokens: exercise.tokens.flatMap((token) => token.split(' ')) },
      };
    const flip = Array.from(current.token).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2;
    return exercise.options && flip
      ? { ...item, exercise: { ...exercise, options: [...exercise.options].reverse() } }
      : item;
  }, [mission, current.step, current.token, current.answer.tokens]);
  const instruction = current.prerequisiteInstruction;
  const prerequisiteUnavailable = current.prerequisiteUnavailable;
  const prerequisiteBlocked = !!(instruction || prerequisiteUnavailable);
  const inline = !!embedded;
  const travelPath =
    chapter.id === 'home'
      ? inline
        ? '/v1/travel?source=story'
        : '/v1/travel'
      : `/v1/travel?chapter=${encodeURIComponent(chapter.id)}&source=${inline ? 'story' : 'study'}`;
  const briefing = inline && step.type === 'teach' && step.presentation === 'reply-briefing';
  const scenarioTurn = step.type === 'exercise' ? step.scenarioTurn : undefined;
  const requiredReply =
    step.type === 'exercise' &&
    (step.lodgingTurn ||
      step.requiredReply ||
      scenarioTurn ||
      step.response === 'personal-introduction');
  const selfCheck = step.type === 'exercise' && !!step.exercise.ungradable;
  const cue = inline ? travelStoryCue(mission, current) : undefined;
  const speaker = cue?.speaker;
  const storyPrompt = cue?.text;
  const personalResponse =
    (step.type === 'exercise' || step.type === 'speak') &&
    step.response === 'personal-introduction';
  const personalSpelling = step.type === 'exercise' && step.response === 'personal-spelling';
  const nameTile = step.type === 'exercise' && step.exercise.tokens?.includes('[tu nombre]');
  const personalModel = step.type === 'teach' && step.withName;
  const exampleName = playerName ?? 'Ana';
  const personalize = (text: string) => text.replace('[tu nombre]', () => exampleName);
  const tokenLabel = nameTile ? personalize : undefined;
  const responseContext = (personalResponse || personalSpelling || nameTile || personalModel) && (
    <View style={{ gap: 3 }}>
      <Text style={f.eyebrow}>Tu respuesta</Text>
      {!playerName && !personalSpelling && (
        <Label style={f.quiet}>Nombre de ejemplo: {exampleName}. Puedes usar el tuyo.</Label>
      )}
      {!!playerName && !personalSpelling && <Label style={f.quiet}>Tu nombre: {playerName}</Label>}
      <Button
        variant="ghost"
        disabled={busy}
        onPress={() => {
          stop();
          onEditName();
        }}
        style={{ alignSelf: 'flex-start' }}
      >
        {playerName ? 'Cambiar mi nombre' : 'Escribir mi nombre'}
      </Button>
    </View>
  );
  const Section = inline ? StoryActivity : Notebook;
  const playback = useChapterAudio(
    chapter.id,
    step.type === 'dialogue' ? mission.id : current.token,
  );
  const {
    play,
    playSequence,
    playCues,
    playAssessment,
    pause,
    stop,
    speechMessage,
    speed,
    state: voiceState,
  } = playback;
  const wordIndex = current.word ?? 0;
  const vocabulary = step.type === 'teach' ? travelStepVocabulary(mission, step) : [];
  const word = current.finished ? undefined : vocabulary[wordIndex];
  const translationKey = `${current.token}:${wordIndex}`;
  const lastTranslation = useRef('');
  const markTranslationShown = () => {
    lastTranslation.current = translationKey;
  };
  const translationShown = () =>
    lastTranslation.current === translationKey ||
    (step.type === 'teach' && (!!mission.optional || step.presentation === 'focus')) ||
    (embedded?.translationsVisible ?? (step.type === 'dialogue' || !!word));
  function toggleTeachingTranslation() {
    if (!embedded) return;
    if (!embedded.translationsVisible) markTranslationShown();
    embedded.onToggleTranslation();
  }
  const exhibition = step.id === 'wellington-exhibition-speak';
  const coverage = current.deskCoverage;
  const deskOral = step.id === 'nairobi-agreement-speak';
  const capeOral = step.id === 'cape-desk-speak' || step.id === 'cape-edition-speak';
  const capeBranch = current.notebook?.publication?.plan === 'B';
  const capeSecond =
    step.id === 'cape-again'
      ? current.notebook?.first === 'Lebo'
      : step.id === 'cape-ask'
        ? current.notebook?.first === 'Sofia'
        : capeBranch &&
          ['cape-decide', 'cape-rebut', 'cape-release', 'cape-edition-journal-free'].includes(
            step.id,
          );
  const iceSecond =
    !!current.expedition &&
    ((step.id === 'antarctica-reply' && current.expedition.plan === 'onboard') ||
      (step.id === 'antarctica-revision' && current.expedition.outcome === 'onboard') ||
      (step.id === 'antarctica-outcome' &&
        (current.expedition.update !== 'cleared' || current.expedition.outcome === 'onboard')) ||
      (step.id === 'antarctica-plan' && current.expedition.plan === 'onboard') ||
      (step.id === 'antarctica-update' && current.expedition.update === 'pending'));
  const modelIndex =
    iceSecond || capeSecond
      ? 1
      : coverage?.plan === 'B' &&
          ['nairobi-confirm', 'nairobi-handover', 'nairobi-agreement-journal-free'].includes(
            step.id,
          )
        ? 1
        : 0;
  const speakingReference =
    step.type === 'speak'
      ? (step.id === 'antarctica-audience-speak' && current.expedition?.outcome === 'onboard') ||
        (capeOral && capeBranch) ||
        (exhibition && current.exhibitionPlan === 'B') ||
        (deskOral && coverage?.plan === 'B')
        ? step.acceptedPhrases![1]
        : (current.riskModel ?? step.phrase)
      : '';
  const speakingText = personalResponse
    ? `${speakingReference} ${exampleName}.`
    : speakingReference;
  const openSpeech =
    step.type === 'speak' &&
    !step.response &&
    !step.acceptedPhrases?.length &&
    !step.learning.guided;
  const scenarioResultAccepted = current.result?.correct || current.result?.communicationOnly;
  const scenario = mission.scenario;
  const timeline =
    scenario && 'kind' in scenario && scenario.kind === 'timeline' ? scenario : undefined;
  const team = scenario && 'kind' in scenario && scenario.kind === 'team' ? scenario : undefined;
  const teamState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'team'
      ? current.scenario
      : undefined;
  const teamTurn = scenarioTurn?.action === 'team' ? scenarioTurn : undefined;
  const eventState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'timeline'
      ? current.scenario
      : undefined;
  const plan = scenario && 'kind' in scenario && scenario.kind === 'plan' ? scenario : undefined;
  const planTurn = scenarioTurn?.action === 'plan' ? scenarioTurn : undefined;
  const planState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'plan'
      ? current.scenario
      : undefined;
  const preparation =
    scenario && 'kind' in scenario && scenario.kind === 'preparation' ? scenario : undefined;
  const preparationTurn = scenarioTurn?.action === 'preparation' ? scenarioTurn : undefined;
  const preparationState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'preparation'
      ? current.scenario
      : undefined;
  const route = scenario && 'kind' in scenario && scenario.kind === 'route' ? scenario : undefined;
  const routeTurn = scenarioTurn?.action === 'route' ? scenarioTurn : undefined;
  const routeState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'route'
      ? current.scenario
      : undefined;
  const isInquiry = scenarioTurn?.action === 'inquire';
  const journeyTurn = step.type === 'exercise' ? step.journeyTurn : undefined;
  const journey = current.journey;
  const visit = current.visit;
  const [showBrochure, setShowBrochure] = useState(false);
  const visitTurn = step.type === 'exercise' ? step.visitTurn : undefined;
  const interview = mission.id === 'paris-visitors';
  const planning = mission.id === 'paris-decision' || mission.id === 'paris-share';
  const moreQuestions =
    (step.type === 'exercise' &&
      step.briefingTurn === 'ask' &&
      current.briefing?.asked.length !== 3) ||
    (step.type === 'exercise' && step.lodgingTurn === 'ask' && !!current.lodging?.unknown.length) ||
    (visitTurn === 'ask' && visit?.asked.length !== 4) ||
    (journeyTurn === 'ask' && (!journey?.exit || !journey.lift)) ||
    !!(isInquiry && timeline && !eventScenarioReady(timeline, eventState)) ||
    !!(teamTurn && !teamTurnReady(teamTurn, teamState)) ||
    !!(plan && planTurn && !planTurnReady(planTurn, plan, planState)) ||
    !!(preparationTurn && !preparationTurnReady(preparationTurn, preparationState)) ||
    !!(route && routeTurn && !routeTurnReady(route, routeTurn, routeState));
  const planningOrder = scenarioTurn?.action === 'request' && !scenarioResultAccepted;
  const showScenarioMenu =
    planningOrder ||
    (scenarioTurn?.action === 'replace' && !scenarioResultAccepted) ||
    (current.scenario?.phase === 'menu' && step.type === 'exercise' && !step.exercise.passage);
  const storyReply =
    step.type === 'exercise' &&
    (embedded ||
      step.storyReplies ||
      scenarioTurn ||
      ([
        'new-york',
        'toronto',
        'london',
        'paris',
        'rome',
        'cairo',
        'singapore',
        'tokyo',
        'australia',
        'new-zealand',
        'kenya',
        'south-africa',
        'antarctica',
      ].includes(chapter.id) &&
        step.storyReply))
      ? travelStoryReply(step, current)
      : undefined;
  const replyPhrase = storyReply?.line.en;
  const replyClips = useMemo(
    () =>
      replyPhrase
        ? menuReplyAudio(scenario, current.scenario, scenarioTurn, replyPhrase)
        : undefined,
    [current.scenario, replyPhrase, scenario, scenarioTurn],
  );
  const replyCharacter = storyReply && getVoiceCharacterId(chapter.id, storyReply.speaker);
  const [availableReply, setAvailableReply] = useState<{
    chapterId: string;
    clips: readonly string[];
    segmented: boolean;
  }>();
  useEffect(() => {
    if (!replyClips) return;
    let active = true;
    const select = (segmented: boolean) => {
      if (active) setAvailableReply({ chapterId: chapter.id, clips: replyClips, segmented });
    };
    void Promise.all([getInstalledChapter(chapter.id), getInstalledChapterVoice(chapter.id)])
      .then(([pack, manifest]) => {
        if (manifest?.profileVersion === PRODUCTION_VOICE_PROFILE_VERSION) {
          select(
            replyClips.every(
              (phrase) =>
                !!findVoiceAsset(manifest, chapter.id, {
                  phrase,
                  characterId: replyCharacter || undefined,
                  purpose: 'npc-reply',
                  context: step.id,
                }),
            ),
          );
          return;
        }
        const voiceKeys = new Set(pack?.voicePack?.audioKeys);
        select(
          replyClips.every((phrase) => {
            const key = npcVoiceKey(phrase);
            return !!pack && (Object.hasOwn(pack.audio, key) || voiceKeys.has(key));
          }),
        );
      })
      .catch(() => select(false));
    return () => {
      active = false;
    };
  }, [chapter.id, replyCharacter, replyClips, step.id]);
  const replyReady =
    !!replyPhrase &&
    availableReply?.clips === replyClips &&
    availableReply?.chapterId === chapter.id;
  const playReply = useCallback(
    (autoplay = false) => {
      if (!replyReady || !replyPhrase) return;
      const cue: Omit<VoiceCue, 'phrase'> = {
        purpose: 'npc-reply',
        characterId: replyCharacter,
        context: step.id,
      };
      const clips =
        availableReply?.segmented && replyClips
          ? replyClips.map((phrase) => ({ ...cue, phrase, key: npcVoiceKey(phrase) }))
          : [{ ...cue, phrase: replyPhrase }];
      void playCues(clips, { autoplay });
    },
    [
      availableReply?.segmented,
      playCues,
      replyCharacter,
      replyClips,
      replyPhrase,
      replyReady,
      step.id,
    ],
  );
  const dialogueAudio = !current.finished && step.type === 'dialogue' ? step.line?.en : undefined;
  const dialogueCharacter =
    step.type === 'dialogue'
      ? getVoiceCharacterId(chapter.id, step.speaker || 'narrator')
      : undefined;
  const dialogueReply = step.type === 'dialogue' ? step.reply : undefined;
  const playDialogue = useCallback(
    (phrase: string, autoplay = false) =>
      play(
        phrase,
        {
          purpose: dialogueReply ? travelTeachingPurpose(chapter.id, phrase) : 'lesson-dialogue',
          characterId: dialogueCharacter || undefined,
          context: step.id,
        },
        autoplay,
      ),
    [chapter.id, dialogueCharacter, dialogueReply, play, step.id],
  );
  const referenceAudio =
    word?.term ??
    dialogueAudio ??
    (!current.finished && !prerequisiteBlocked && step.type === 'exercise'
      ? step.audio
      : undefined);
  const activity = useRef<View>(null);
  const feedbackView = useRef<View>(null);
  const speaking = useRef<SpeakingPanelHandle>(null);
  const { revealItem } = useContext(InputViewportContext);
  const hasFeedback = !!current.result;
  const playWord = useCallback(
    (phrase: string, kind: 'term' | 'example') => {
      if (word) void play(phrase, travelVocabularyVoice(chapter.id, word, kind));
    },
    [chapter.id, play, word],
  );
  const teachingCharacter =
    step.type === 'teach' && step.speaker
      ? getVoiceCharacterId(chapter.id, step.speaker)
      : undefined;
  const playTeachingSequence = useCallback(
    (phrases: readonly string[], onSelect?: (index: number) => void) =>
      playSequence(phrases, onSelect, { characterId: teachingCharacter, context: step.id }),
    [playSequence, step.id, teachingCharacter],
  );
  useEffect(() => {
    if (word) playWord(word.term, 'term');
    else if (dialogueAudio) void playDialogue(dialogueAudio, true);
    else playReply(true);
    return stop;
  }, [current.token, dialogueAudio, playDialogue, playReply, playWord, stop, word]);
  useEffect(() => {
    if (embedded?.translationsVisible && (step.type === 'teach' || step.type === 'dialogue'))
      lastTranslation.current = translationKey;
  }, [embedded?.translationsVisible, step.type, translationKey]);
  const alignSpeaker =
    step.type === 'teach' && step.presentation === 'focus' && !prerequisiteBlocked;
  useEffect(() => {
    if (!inline) return;
    const target = hasFeedback ? feedbackView : activity;
    const frame = requestAnimationFrame(() => {
      const view = target.current;
      if (view) revealItem(view, () => target.current === view, alignSpeaker && !hasFeedback);
    });
    return () => cancelAnimationFrame(frame);
  }, [
    alignSpeaker,
    current.token,
    hasFeedback,
    inline,
    prerequisiteBlocked,
    revealItem,
    wordIndex,
  ]);

  function draft(next: ExerciseAnswer) {
    if (actionInFlight.current) return;
    if (next.text !== latestDraft.current.text) stop();
    latestDraft.current = next;
    setAnswer(next);
    saveDraft(next);
  }

  function saveDraft(next: ExerciseAnswer) {
    const token = current.token;
    writes.current = writes.current
      .then(() => {
        // Each edit is a full snapshot. Skip superseded edits still waiting to start.
        // Cada edición contiene el borrador completo. Omite las ediciones pendientes ya reemplazadas.
        if (next !== latestDraft.current) return;
        return api<TravelState>(travelPath, {
          action: 'draft',
          token,
          answer: next,
        } satisfies TravelOperation);
      })
      .then((travel) => {
        if (travel?.active?.token === token && !travel.active.result) {
          savedDraft.current = travel.active.answer;
          setError('');
        }
      })
      .catch((e) => setError(e.message));
    return writes.current;
  }

  async function flushDraft() {
    await writes.current;
    const unsaved = () =>
      JSON.stringify(latestDraft.current) !== JSON.stringify(savedDraft.current);
    if (!current.finished && unsaved()) await saveDraft(latestDraft.current);
    return current.finished || !unsaved();
  }

  async function act(operation: TravelOperation) {
    if (actionInFlight.current) return false;
    actionInFlight.current = true;
    setBusy(true);
    if (operation.action !== 'listenWithHelp' && operation.action !== 'listened')
      setReturning(false);
    setError('');
    try {
      if (!(await flushDraft())) return false;
      const travel = await api<TravelState>(travelPath, operation);
      onUpdate(travel);
      if (travel.active) {
        if (travel.active.token !== current.token || travel.active.word !== current.word) stop();
        setCurrent(travel.active);
        setAnswer(travel.active.answer);
        latestDraft.current = travel.active.answer;
        savedDraft.current = travel.active.answer;
      }
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      actionInFlight.current = false;
      setBusy(false);
    }
  }

  async function suspend() {
    if (actionInFlight.current) return false;
    actionInFlight.current = true;
    setBusy(true);
    try {
      if (speaking.current) speaking.current.stop();
      else stop();
      Keyboard.dismiss();
      return await flushDraft();
    } finally {
      actionInFlight.current = false;
      setBusy(false);
    }
  }

  useImperativeHandle(ref, () => ({ suspend }));

  async function close(exit = onClose) {
    if (!(await suspend())) return;
    if (!inline && current.finished && !(await act({ action: 'dismiss', token: current.token })))
      return;
    exit();
  }
  const advance = () =>
    void act({
      action: 'advance',
      token: current.token,
      translationShown: translationShown(),
    });
  function listenExercise(audio: string, rate?: PlaybackRate) {
    return playAssessment(
      { ...travelListeningItem(chapter.id, step.id, audio), attemptScope: current.token },
      rate,
    );
  }
  function recordListening(assessment: AssessmentPlayback) {
    if (!current.result)
      void act({
        action: 'listened',
        token: current.token,
        playback: assessment,
      });
  }
  const review = onReview ? () => void close(() => onReview(mission.id)) : undefined;
  const lastStep = current.step === mission.steps.length - 1;
  const canSubmit =
    !prerequisiteBlocked &&
    step.type === 'exercise' &&
    (!personalSpelling || !!playerName) &&
    (!step.audio || current.audioPlayed || current.transcript) &&
    (![
      'tokyo-progress-journal-free',
      'wellington-exhibition-journal-free',
      'nairobi-agreement-journal-free',
      'cape-edition-journal-free',
      'antarctica-report-final-journal-free',
    ].includes(step.id) ||
      /\S[\s\S]*\n\s*\n[\s\S]*\S/.test(answer.text ?? '')) &&
    hasAnswer(answer, step.exercise);
  function submitAnswer() {
    if (!canSubmit || current.finished || current.result || actionInFlight.current) return;
    Keyboard.dismiss();
    stop();
    void act({
      action: 'answer',
      token: current.token,
      answer: latestDraft.current,
      ...(step.type === 'exercise' &&
        step.audio &&
        step.transcript && { showTranscriptOnFeedback: true }),
    });
  }
  const footer = current.finished ? (
    <Action journal busy={busy} onPress={() => void close(showStamp ? onPassport : onClose)}>
      {showStamp ? 'Abrir pasaporte' : 'Volver al viaje'}
    </Action>
  ) : prerequisiteBlocked ? (
    <Action
      journal
      busy={busy}
      onPress={
        instruction
          ? () => void act({ action: 'prepare', token: current.token })
          : () => void close()
      }
    >
      {instruction
        ? 'Practicar con esta explicación'
        : inline
          ? 'Volver a la escena'
          : 'Volver al viaje'}
    </Action>
  ) : step.type === 'exercise' ? (
    current.result ? (
      <View style={{ gap: 8 }}>
        {!current.result.correct &&
          (!selfCheck || !!current.notebook || !!current.expedition) &&
          !(scenarioTurn && current.result.communicationOnly) && (
            <Action
              journal
              secondary
              disabled={busy}
              onPress={() => void act({ action: 'retry', token: current.token })}
            >
              {selfCheck ? 'Editar mi texto' : 'Intentar otra vez'}
            </Action>
          )}
        {!current.result.identityMismatch &&
          (!requiredReply ||
            current.result.correct ||
            (!journeyTurn &&
              !(
                step.type === 'exercise' &&
                (step.exercise.museumEnglish ||
                  step.exercise.projectEnglish ||
                  step.exercise.timelineEnglish ||
                  step.exercise.briefingEnglish ||
                  step.exercise.lodgingEnglish)
              ) &&
              current.result.communicationOnly)) && (
            <Action journal busy={busy} onPress={advance} style={inline && s.storyAction}>
              {current.result.correct || current.result.communicationOnly || selfCheck
                ? moreQuestions
                  ? teamTurn ||
                    (preparationTurn && !preparationCanSelect(preparationTurn)) ||
                    (planTurn && planTurn.intent !== 'availability')
                    ? 'Seguir conversando'
                    : 'Hacer otra pregunta'
                  : 'Seguir la historia'
                : mission.id === 'hello'
                  ? 'Seguir con ayuda de Luz'
                  : 'Usar la respuesta de QuestBuddy'}
            </Action>
          )}
      </View>
    ) : (
      <Action
        journal
        busy={busy}
        disabled={!canSubmit}
        style={inline && [s.storyAction, !canSubmit && s.inactiveStoryAction]}
        onPress={submitAnswer}
      >
        {selfCheck
          ? 'Revisar mi respuesta'
          : preparationTurn?.intent === 'complete'
            ? 'Registrar entrega'
            : planTurn?.intent === 'notify'
              ? 'Enviar aviso'
              : 'Comprobar respuesta'}
      </Action>
    )
  ) : word ? (
    <Action
      journal
      busy={busy}
      style={inline && s.storyAction}
      onPress={() =>
        void act({
          action: 'word',
          token: current.token,
          position: wordIndex + 1,
          translationShown: translationShown(),
        })
      }
    >
      {wordIndex + 1 < vocabulary.length ? 'Siguiente palabra' : 'Ver la explicación'}
    </Action>
  ) : step.type !== 'speak' ? (
    <Action journal busy={busy} onPress={advance} style={inline && s.storyAction}>
      {dialogueReply ??
        (lastStep
          ? 'Completar misión'
          : briefing
            ? chapter.id === 'home'
              ? 'Escuchar a Sam'
              : 'Escuchar la conversación'
            : step.type === 'teach'
              ? 'Probar en la historia'
              : 'Continuar')}
    </Action>
  ) : undefined;

  const inlineAdvance = current.finished || step.type === 'dialogue';
  const progress = current.finished ? 1 : (current.step + 1) / mission.steps.length;
  const guidedListening = current.guidedListening || current.listening?.mode === 'supported';
  const introductionAudio =
    step.type === 'exercise' && current.result?.correct
      ? nameTile
        ? personalize(step.exercise.acceptedAnswers[0])
        : personalResponse && current.answer.text?.trim()
      : undefined;
  const feedback = !prerequisiteBlocked && step.type === 'exercise' && current.result && (
    <View ref={feedbackView} collapsable={false} style={{ gap: 8 }}>
      <AnswerFeedback
        result={
          selfCheck
            ? { ...current.result, acceptedAnswer: step.exercise.acceptedAnswers[modelIndex] }
            : current.answerShown && current.riskModel
              ? { ...current.result, acceptedAnswer: current.riskModel }
              : (nameTile || personalResponse) && current.result.acceptedAnswer
                ? {
                    ...current.result,
                    acceptedAnswer: personalize(current.result.acceptedAnswer),
                  }
                : current.result
        }
        exercise={step.exercise}
        selfCheck={selfCheck}
        answer={
          tokenLabel
            ? { ...current.answer, tokens: current.answer.tokens?.map(tokenLabel) }
            : current.answer
        }
      />
      {!!introductionAudio && (
        <Button
          variant="secondary"
          icon={Volume2}
          disabled={busy}
          onPress={() => void play(introductionAudio, { purpose: 'personal-introduction' })}
        >
          Escuchar mi presentación
        </Button>
      )}
      {[
        'tokyo',
        'australia',
        'singapore',
        'new-zealand',
        'kenya',
        'south-africa',
        'antarctica',
      ].includes(chapter.id) &&
        (step.exercise.passage ||
          (step.exercise.projectEnglish && (!step.riskTurn || current.riskModel)) ||
          step.exercise.timelineEnglish ||
          step.exercise.ungradable) && (
          <Action
            journal
            secondary
            disabled={busy}
            onPress={async () => {
              const phrase =
                step.exercise.passage ??
                (step.riskTurn
                  ? current.riskModel
                  : step.id === 'wellington-objection' && current.exhibitionPlan === 'B'
                    ? step.exercise.acceptedAnswers[1]
                    : step.exercise.acceptedAnswers[modelIndex]);
              if (!phrase) return;
              if (
                current.riskModel &&
                !(await act({ action: 'revealModel', token: current.token }))
              )
                return;
              if (
                chapter.id === 'new-zealand' ||
                chapter.id === 'kenya' ||
                chapter.id === 'south-africa' ||
                chapter.id === 'antarctica'
              ) {
                void playSequence(phrase.split('\n\n'), undefined, {
                  purpose: 'grammar-example',
                  characterId: 'narrator',
                });
                return;
              }
              void play(phrase, { purpose: 'grammar-example', characterId: 'narrator' });
            }}
          >
            {step.exercise.passage ? 'Escuchar la lectura' : 'Escuchar un modelo'}
          </Action>
        )}
      {storyReply && (
        <View testID="travel-story-reply" style={s.dialogue}>
          <StorySpeaker name={storyReply.speaker} portrait={portraits?.[storyReply.speaker]} />
          {embedded ? (
            <StoryPhrase
              line={storyReply.line}
              showTranslation={embedded.translationsVisible}
              onToggleTranslation={embedded.onToggleTranslation}
              onListen={replyReady ? () => playReply() : undefined}
              disabled={busy}
            />
          ) : (
            <Phrase {...storyReply.line} play={replyReady ? () => playReply() : undefined} />
          )}
        </View>
      )}
      {current.result.correct && guidedListening && (
        <Label>
          Práctica con ayuda completada. En el repaso puedes comprobar tu comprensión con otro
          mensaje.
        </Label>
      )}
      {review &&
        !selfCheck &&
        !current.result.correct &&
        !current.result.identityMismatch &&
        !current.result.communicationOnly && (
          <Button variant="ghost" icon={RotateCcw} disabled={busy} onPress={review}>
            Repasar en otra escena
          </Button>
        )}
    </View>
  );
  const content = (
    <>
      {error && <ErrorCard message={error} />}
      {inline && !current.finished && (
        <View ref={activity} collapsable={false}>
          {!prerequisiteBlocked && speaker && (
            <StorySpeaker name={speaker} portrait={portraits?.[speaker]}>
              {storyPrompt && <Label style={s.storyText}>{storyPrompt}</Label>}
            </StorySpeaker>
          )}
          <ProgressBar
            value={progress}
            accessibilityLabel={`Paso ${current.step + 1} de ${mission.steps.length}`}
            color={C.accent}
            height={3}
          />
        </View>
      )}
      {!current.finished &&
        !prerequisiteBlocked &&
        (word || dialogueAudio || step.type === 'teach' || replyReady) && (
          <PlaybackSpeedControl speed={speed} disabled={busy} />
        )}
      {returning && (
        <JournalLeaf compact kind="notebook" style={s.recap}>
          <Compass size={19} color={C.teal} />
          <Label style={{ flex: 1 }}>Retomamos donde lo dejaste. {mission.objective}</Label>
        </JournalLeaf>
      )}
      {current.expedition &&
        step.type !== 'teach' &&
        step.type !== 'dialogue' &&
        current.missionId !== 'antarctica-b2-check' && (
          <ExpeditionLog book={current.expedition} study={!inline} step={step.id} />
        )}
      {current.notebook && <CapeTownNotebook current={current} mission={mission} study={!inline} />}
      {coverage && !current.finished && step.id !== 'nairobi-choose' && (
        <JournalLeaf compact kind="notebook" style={s.recap}>
          <Label style={{ flex: 1 }}>
            {coverage.status === 'proposed'
              ? 'Propuesta'
              : coverage.status === 'offered'
                ? 'Falta confirmar'
                : 'Turno confirmado'}
            {coverage.plan === 'A'
              ? ' A · Amina hasta las 10:30. Llevas sus apuntes.'
              : ' B · Amina hasta las 10:00 y Sam de 10:00 a 10:30. Llevas sus fotos.'}
            {' David toma el relevo a las 10:30. Si se retrasa, llama a Wanjiku.'}
          </Label>
        </JournalLeaf>
      )}
      {current.exhibitionPlan && !current.finished && step.id !== 'wellington-choose' && (
        <JournalLeaf compact kind="notebook" style={s.recap}>
          <Label style={{ flex: 1 }}>
            {current.exhibitionPlan === 'A'
              ? 'Plan A · Adelanto hoy a las cuatro'
              : 'Plan B · Apertura completa mañana a las diez'}
            {step.id === 'wellington-objection'
              ? current.exhibitionPlan === 'A'
                ? ' · Falta espacio.'
                : ' · Algunas personas se van esta noche.'
              : ''}
          </Label>
        </JournalLeaf>
      )}
      {current.risk &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        chapter.riskSources && (
          <RiskBoard
            sources={chapter.riskSources}
            state={current.risk}
            turn={step.riskTurn}
            onSwitch={
              !busy &&
              !current.result &&
              !current.hint &&
              !current.retry &&
              !current.prerequisitePrepared
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
          />
        )}
      {current.gallery &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        step.galleryTurn && (
          <GalleryBoard
            state={current.gallery}
            turn={step.galleryTurn}
            onSwitch={
              !busy &&
              !current.result &&
              !current.hint &&
              !current.retry &&
              !current.prerequisitePrepared
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
          />
        )}
      {current.followup &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        step.followupTurn && (
          <FollowupNotes
            state={current.followup}
            turn={step.followupTurn}
            onSwitch={
              !busy &&
              !current.result &&
              !current.hint &&
              !current.retry &&
              !current.prerequisitePrepared
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
          />
        )}
      {current.briefing &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        !step.audio &&
        !step.exercise.ungradable &&
        !step.exercise.learning?.guided &&
        !current.briefing.workshop && (
          <BriefingNotes
            state={current.briefing}
            turn={step.briefingTurn}
            onSwitch={
              !busy &&
              !current.result &&
              !current.hint &&
              !current.retry &&
              !current.prerequisitePrepared
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
          />
        )}
      {current.lodging &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        !step.audio &&
        !step.exercise.ungradable &&
        step.id !== 'istanbul-delivery' &&
        step.id !== 'istanbul-timeline-read' &&
        step.id !== 'istanbul-rehearse-practice' && (
          <LodgingNotes state={current.lodging} incident={mission.id === 'istanbul-incident'} />
        )}
      {visit &&
        !current.finished &&
        !prerequisiteBlocked &&
        step.type === 'exercise' &&
        !step.audio &&
        !step.exercise.ungradable &&
        step.id !== 'paris-podcast' && (
          <JournalLeaf compact kind="notebook" testID="visit-notes" style={{ gap: 5 }}>
            <Label style={s.missionBriefTitle}>
              {visit.snapshot ? 'Caso de práctica · Datos del organizador' : 'Libreta del museo'}
            </Label>
            {interview && (
              <>
                {chapter.museum?.visitors.map((v) => (
                  <Label key={v.name}>
                    {v.name} · {visit.interests[v.name] ?? 'Por preguntar'}
                  </Label>
                ))}
                {visit.starts.map((key) => (
                  <Label key={key}>
                    {visit.program.activities[key].title} ·{' '}
                    {clockLabel(visit.program.activities[key].start)}
                  </Label>
                ))}
                <Label>
                  Acceso · {visit.access ? 'Sin escalones' : 'Por confirmar'} · Regreso límite ·{' '}
                  {visit.deadline ? clockLabel(visit.deadline) : 'Por confirmar'}
                </Label>
              </>
            )}
            {mission.id === 'paris-experience' &&
              chapter.museum?.visitors.map((v) => (
                <Label key={v.name}>
                  {v.name} ·{' '}
                  {visit.interests[v.name] ?? (visit.snapshot ? v.interest : 'Por preguntar')}
                </Label>
              ))}
            {visit.original && (
              <Label>
                Propuesta para {visit.original.visitor} ·{' '}
                {visit.program.activities[visit.original.activity].title} ·{' '}
                {visit.original.reasons.join(' + ')}
              </Label>
            )}
            {planning && (
              <Label>
                Sam · Historia · Luz · Crear grabados{'\n'}
                {visit.program.group.size} personas · Sin escalones ·{' '}
                {clockLabel(visit.program.group.ready)}–{clockLabel(visit.program.group.deadline)}
              </Label>
            )}
            {visit.proposal && (
              <Label>
                {visit.decision ? 'Acuerdo' : 'Propuesta grupal'} ·{' '}
                {visit.program.activities[visit.proposal].title}
              </Label>
            )}
            {visit.decision && (
              <Label>
                Dejamos {visit.tradeoff} para después. Regreso ·{' '}
                {clockLabel(
                  visit.program.activities[visit.decision].start +
                    visit.program.activities[visit.decision].duration +
                    visit.program.activities[visit.decision].walk,
                )}
              </Label>
            )}
            <Action journal secondary onPress={() => setShowBrochure(!showBrochure)}>
              {showBrochure ? 'Cerrar folleto' : 'Consultar folleto'}
            </Action>
            {showBrochure && (
              <>
                <Label>Programa ficticio · Camina cinco minutos en cada sentido.</Label>
                {Object.values(visit.program.activities).map((a) => (
                  <View key={a.title}>
                    <Label style={s.missionBriefTitle}>
                      {a.title} · {clockLabel(a.start)}–{clockLabel(a.start + a.duration)}
                    </Label>
                    <Label>
                      {a.feature} {a.places} lugares ·{' '}
                      {a.accessible ? 'Sin escalones' : 'Solo escaleras'}
                    </Label>
                  </View>
                ))}
              </>
            )}
          </JournalLeaf>
        )}
      {journey &&
        !current.finished &&
        !prerequisiteBlocked &&
        journeyTurn &&
        journeyTurn !== 'choose' && (
          <JournalLeaf compact kind="notebook" testID="journey-notes" style={{ gap: 4 }}>
            <Label style={s.missionBriefTitle}>
              {journey.snapshot ? 'Caso de práctica' : 'Tu nota de viaje'}
            </Label>
            {journey.original && (
              <Label>
                Plan A · {journey.original.route === 'bus' ? 'Bus' : 'A pie'} ·{' '}
                {journey.original.departure} → {journey.original.arrival}
              </Label>
            )}
            {journey.revised && (
              <Label>
                Plan B ·{' '}
                {journey.revised.trigger === 'bus-full'
                  ? 'Si el bus está lleno, ir a pie'
                  : 'Si el camino está cerrado, tomar el bus'}{' '}
                · {journey.revised.backup.arrival}
              </Label>
            )}
            {(journeyTurn === 'ask' || journeyTurn === 'check') && (
              <>
                <Label>Salida al bus · {journey.exit ?? 'Por confirmar'}</Label>
                <Label>
                  Ascensor ·{' '}
                  {journey.lift
                    ? journey.lift === 'working'
                      ? 'Funciona'
                      : 'Cerrado'
                    : 'Por confirmar'}
                </Label>
                {journey.departure && <Label>Bus · {journey.departure}</Label>}
              </>
            )}
            {journeyTurn === 'send' && (
              <Label>
                Metro suspendido · Tren de las {chapter.transport?.train} cancelado. Posible regreso
                a las {journey.estimate}. Llamar al llegar.
              </Label>
            )}
          </JournalLeaf>
        )}
      {!prerequisiteBlocked && mission.scenario && !('kind' in mission.scenario) && (
        <ScenarioBoard
          key={mission.scenario.id}
          definition={mission.scenario}
          state={current.scenario && !('kind' in current.scenario) ? current.scenario : undefined}
          showMenu={showScenarioMenu}
          planning={planningOrder}
          disabled={busy || !!current.result}
        />
      )}
      {team &&
        teamState &&
        !prerequisiteBlocked &&
        (teamTurn || teamState.phase === 'complete') && (
          <TeamBoard
            definition={team}
            state={teamState}
            selectedId={current.scenarioSpeaker ?? team.participants[0].id}
            onSelect={
              teamTurn && !current.result && !teamTurn.sequence
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
            disabled={busy}
          />
        )}
      {plan && planState && !prerequisiteBlocked && (planTurn || current.finished) && (
        <PlanBoard
          definition={plan}
          state={planState}
          selectedId={current.scenarioSpeaker ?? plan.participants[0].id}
          onSelect={
            planTurn &&
            ['availability', 'invite', 'ask-plan'].includes(planTurn.intent) &&
            !current.result &&
            !busy
              ? (personId) =>
                  void act({ action: 'scenarioSpeaker', token: current.token, personId })
              : undefined
          }
        />
      )}
      {route && routeState && !prerequisiteBlocked && (routeTurn || current.finished) && (
        <RouteBoard
          definition={route}
          state={routeState}
          intent={current.finished ? undefined : routeTurn?.intent}
          selectedId={
            current.scenarioSpeaker ??
            route.travelers.find(({ id }) => !routeState.known.includes(id))?.id
          }
          onSelect={
            routeTurn?.intent === 'inquire'
              ? (personId) =>
                  void act({ action: 'scenarioSpeaker', token: current.token, personId })
              : undefined
          }
          disabled={busy || !!current.result}
        />
      )}
      {preparation &&
        preparationState &&
        !prerequisiteBlocked &&
        (preparationTurn || current.finished) && (
          <PreparationBoard
            definition={preparation}
            state={preparationState}
            selectedId={current.scenarioSpeaker ?? preparation.participants[0].id}
            onSelect={
              preparationTurn && preparationCanSelect(preparationTurn)
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
            disabled={busy || !!current.result}
          />
        )}
      {timeline &&
        !prerequisiteBlocked &&
        (scenarioTurn || eventState?.phase === 'complete') &&
        !current.finished && (
          <EventJournal
            definition={timeline}
            state={eventState}
            selectedId={current.scenarioSpeaker ?? timeline.participants[0].id}
            onSelect={
              isInquiry
                ? (personId) =>
                    void act({ action: 'scenarioSpeaker', token: current.token, personId })
                : undefined
            }
            disabled={busy || !!current.result}
          />
        )}
      <View
        key={current.token}
        nativeID={`travel-step-id-${step.id}`}
        testID={`travel-step-${step.type}`}
        style={{ gap: 14 }}
      >
        {current.finished ? (
          <JournalSpread
            source={
              sceneImage ?? (showStamp ? illustrations.passport : placeIllustration(mission.place))
            }
            title="¡Misión completada!"
            detail={
              chapter.id === 'home' && chapter.studySnapshots && mission.id === 'bag' && !inline
                ? mission.success +
                  ' Vuelve a la aventura para ayudar a Sam y completar el capítulo.'
                : mission.success
            }
          >
            <Celebration size={64}>
              <JournalLeaf compact kind="stamp" style={s.completionSeal}>
                {showStamp ? (
                  <Stamp size={28} color={C.teal} />
                ) : (
                  <Check size={28} color={C.teal} />
                )}
              </JournalLeaf>
            </Celebration>
            {showStamp && (
              <Label style={[s.storyText, s.completionText]}>
                Sello obtenido · {chapter.stamp}
              </Label>
            )}
            {review && (
              <Button variant="secondary" icon={RotateCcw} disabled={busy} onPress={review}>
                Hacer un repaso
              </Button>
            )}
          </JournalSpread>
        ) : prerequisiteBlocked ? (
          <PrerequisiteNotice
            instruction={instruction}
            inline={inline}
            updateRequired={current.prerequisiteUpdateRequired}
          />
        ) : step.type === 'dialogue' ? (
          embedded ? (
            <View testID="travel-dialogue-postcard" style={s.dialogue}>
              <Label style={s.storyText}>
                {step.id === 'bag_postcard'
                  ? 'Entrégale la mochila azul a Sam para recibir tu postal.'
                  : step.text}
              </Label>
              {step.line && (
                <StoryPhrase
                  line={step.line}
                  showTranslation={embedded.translationsVisible}
                  onToggleTranslation={toggleTeachingTranslation}
                  onListen={() => void playDialogue(step.line!.en)}
                  disabled={busy}
                  testID="travel-reference-phrase"
                />
              )}
            </View>
          ) : (
            <DialoguePostcard
              mission={mission}
              step={step}
              opening={current.step === 0}
              play={(phrase) => void playDialogue(phrase)}
              portrait={portraits?.[step.speaker]}
            />
          )
        ) : word && embedded && storyPrompt && chapter.id === 'home' ? (
          <>
            <Button variant="secondary" icon={Volume2} onPress={() => playWord(word.term, 'term')}>
              Escuchar: {word.term}
            </Button>
            <StoryPhrase
              line={word.example}
              showTranslation={embedded.translationsVisible}
              onToggleTranslation={toggleTeachingTranslation}
              onListen={() => playWord(word.example.en, 'example')}
              disabled={busy}
              testID="travel-reference-phrase"
            />
          </>
        ) : word ? (
          <>
            <View style={s.chapterHead}>
              <Heading style={{ flex: 1, fontSize: 26 }}>Palabras del viaje</Heading>
              <Label>
                {wordIndex + 1} / {vocabulary.length}
              </Label>
            </View>
            <VocabularyCard
              key={word.term}
              word={word}
              play={playWord}
              recall={chapter.id === 'home' && (!inline || mission.id !== 'hello')}
              inline={inline}
            />
          </>
        ) : step.type === 'teach' ? (
          <>
            <PlazaClue stepId={step.id} />
            <GrammarWorkbench
              key={step.id}
              step={step}
              playerName={exampleName}
              play={(phrase) => {
                const cue = {
                  purpose: travelTeachingPurpose(chapter.id, phrase),
                  characterId: teachingCharacter,
                  context: step.id,
                };
                if (personalModel) {
                  void play(`${phrase} ${exampleName}.`, {
                    purpose: 'personal-introduction',
                    starter: { phrase, ...cue },
                  });
                } else void play(phrase, cue);
              }}
              playSequence={playTeachingSequence}
              stop={stop}
              embedded={embedded}
              onTranslationShown={markTranslationShown}
              showExplanation={chapter.id !== 'home' || mission.optional ? true : undefined}
              showAll={step.presentation === 'focus' || chapter.id !== 'home' || mission.optional}
              showBilingual={step.presentation === 'focus' || mission.optional}
            />
            {personalModel && responseContext}
          </>
        ) : step.type === 'exercise' ? (
          <>
            <PlazaClue stepId={step.id} />
            {!!step.visual && step.id !== 'travel_bag_read' && (
              <JournalArt
                source={sceneImage ?? placeIllustration(mission.place)}
                aspectRatio={2.8}
              />
            )}
            {!!step.audio && !inline && (
              <JournalArt source={illustrations.review} aspectRatio={3.1} taped />
            )}
            <View testID="travel-workbook">
              <Section
                title={
                  step.activityTitle ??
                  (step.audio
                    ? 'Escucha el mensaje'
                    : step.exercise.passage
                      ? 'Lee el mensaje'
                      : 'Ahora te toca a ti')
                }
              >
                {step.situation !== step.exercise.promptEs &&
                  (!storyPrompt || chapter.id !== 'home') && (
                    <Label style={s.storyText}>{step.situation}</Label>
                  )}
                <PlazaClue stepId={step.id} />
                {!!step.visual && step.id !== 'travel_bag_read' && (
                  <Label style={f.quiet}>
                    {step.visualDescription ??
                      (step.visual === 'directions'
                        ? 'La parada está junto al parque.'
                        : 'En el mostrador hay una mochila azul y una mochila roja.')}
                  </Label>
                )}

                {step.audio && (
                  <AirmailCard>
                    <ListeningPlaybackControls
                      key={current.token}
                      autoplay={!current.result && !current.transcript}
                      label={
                        step.listeningButton ??
                        (chapter.id === 'home' ? 'Escuchar a Sam' : 'Escuchar el mensaje')
                      }
                      speed={speed}
                      stop={stop}
                      pause={
                        (chapter.id === 'new-zealand' ||
                          chapter.id === 'kenya' ||
                          chapter.id === 'south-africa' ||
                          chapter.id === 'antarctica') &&
                        voiceState.status === 'playing'
                          ? pause
                          : undefined
                      }
                      listen={(rate) => listenExercise(step.audio!, rate)}
                      onStartSupport={() =>
                        current.result
                          ? true
                          : act({ action: 'listenWithHelp', token: current.token })
                      }
                      onComplete={recordListening}
                      suggested={!!current.retry}
                      alreadySupported={guidedListening}
                      disabled={busy}
                    />
                    {current.transcript || current.result ? (
                      <Text {...english} style={f.body}>
                        {step.transcript}
                      </Text>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Button
                          variant="ghost"
                          icon={BookOpen}
                          style={{ flex: 1, paddingHorizontal: 8 }}
                          disabled={busy}
                          onPress={() => {
                            stop();
                            void act({ action: 'transcript', token: current.token });
                          }}
                        >
                          Leer la transcripción
                        </Button>
                        <JournalPostmark source={sceneImage ?? placeIllustration(mission.place)} />
                      </View>
                    )}
                  </AirmailCard>
                )}
                {responseContext}
                {current.expedition && step.storyReplies && !current.result && (
                  <View style={{ gap: 6 }}>
                    {step.exercise.acceptedAnswers.map((text, i) => (
                      <Button
                        key={text}
                        variant={answer.text === text ? 'primary' : 'secondary'}
                        disabled={
                          busy ||
                          (step.id === 'antarctica-outcome' &&
                            i === 0 &&
                            current.expedition?.update !== 'cleared')
                        }
                        onPress={() => draft({ text })}
                      >
                        {text}
                      </Button>
                    ))}
                  </View>
                )}
                <ExerciseInput
                  journal
                  inline={inline}
                  exercise={step.exercise}
                  tokenLabel={tokenLabel}
                  kindLabel={step.audio ? 'Comprensión auditiva' : undefined}
                  answer={answer}
                  setAnswer={draft}
                  onSubmit={submitAnswer}
                  disabled={busy || !!current.result}
                />
                {current.canSkipKnown && !current.result && (
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onPress={() => void act({ action: 'skipKnown', token: current.token })}
                  >
                    Omitir esta práctica que ya demostré
                  </Button>
                )}
                {step.hint &&
                  !current.result &&
                  (current.hint ? (
                    <Label style={s.storyText}>{step.hint}</Label>
                  ) : (
                    <Button
                      variant="ghost"
                      disabled={busy}
                      onPress={() => void act({ action: 'hint', token: current.token })}
                      style={s.hint}
                    >
                      {mission.id === 'hello' ? 'Pedir ayuda a Luz' : 'Pedir una pista'}
                    </Button>
                  ))}
              </Section>
            </View>
          </>
        ) : (
          <>
            {(!storyPrompt || chapter.id !== 'home') && (
              <Label style={s.storyText}>
                {step.id === 'bag_postcard'
                  ? 'Entrégale la mochila azul a Sam para recibir tu postal.'
                  : step.text}
              </Label>
            )}
            {responseContext}
            <SpeakingPanel
              ref={speaking}
              inline={inline}
              text={speakingText}
              chapterId={chapter.id}
              selfCheck={step.speech?.selfCheck ?? openSpeech}
              allowSystemRecognition={
                step.speech ? !!step.speech.allowSystemRecognition : openSpeech || undefined
              }
              introductionStarter={personalResponse ? speakingReference : undefined}
              referencePurpose={current.riskModel ? 'grammar-example' : 'pronunciation'}
              evidenceScope={{
                source: inline ? 'story' : 'study',
                materialId: mission.id,
                itemId: step.id,
              }}
              onDone={(practice) => {
                if (practice) void act({ action: 'speak', token: current.token, practice });
                else advance();
              }}
              playback={playback}
              acceptedPhrases={
                exhibition || deskOral || capeOral ? [speakingReference] : step.acceptedPhrases
              }
              exampleLabel={
                step.id === 'sydney-event-speak' && current.risk?.eventFinal === 'postpone'
                  ? 'Cómo empezar a defender el aplazamiento'
                  : step.exampleLabel
              }
              matchesTranscript={
                personalResponse
                  ? (text) => matchesPersonalIntroduction(text, playerName)
                  : undefined
              }
              story={{
                continueLabel:
                  personalResponse && inline
                    ? 'Responder a Sam'
                    : lastStep
                      ? 'Completar misión'
                      : 'Seguir la historia',
                saving: busy,
              }}
              feedback={
                step.learning.conceptId === 'introduction'
                  ? (transcript) => introductionFeedback(transcript, playerName)
                  : (transcript) => drillFeedback(transcript, speakingReference)
              }
            />
          </>
        )}
      </View>
      {inline && feedback}
      {(inline || inlineAdvance) && footer}
      {speechMessage && step.type !== 'speak' ? (
        <Text accessibilityRole="alert" style={f.quiet}>
          {speechMessage}
        </Text>
      ) : inline && (alignSpeaker || dialogueReply || word) ? (
        <View accessible={false} style={{ height: f.quiet.lineHeight }} />
      ) : null}
    </>
  );

  if (inline)
    return (
      <View testID="story-learning" style={s.lesson}>
        {content}
      </View>
    );

  return (
    <FlowFrame
      title={mission.title}
      eyebrow={`${mission.place} · ${mission.minutes.join('–')} min`}
      stepKey={`${current.token}-${wordIndex}`}
      onClose={() => void close()}
      journal={{
        onListen:
          referenceAudio && step.type !== 'exercise'
            ? () =>
                step.type === 'dialogue'
                  ? void playDialogue(referenceAudio)
                  : playWord(referenceAudio, 'term')
            : replyReady
              ? () => playReply()
              : undefined,
      }}
      onVoiceSettings={
        step.type !== 'speak'
          ? () => {
              stop();
              onVoiceSettings();
            }
          : undefined
      }
      progress={progress}
      footer={inlineAdvance ? undefined : footer}
      feedback={feedback}
    >
      {content}
    </FlowFrame>
  );
}
function useStyles() {
  const { colors: C, mode } = useTheme();
  return StyleSheet.create({
    lesson: { gap: 12 },
    storyAction: { backgroundColor: mode === 'light' ? C.ink : C.primary },
    inactiveStoryAction: { opacity: 0.54 },
    chapterHead: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    dialogue: { gap: 15 },
    speakerCard: { gap: 12, padding: 16, borderLeftWidth: 4, borderLeftColor: C.accent },
    overlappingSpeaker: { marginTop: -10, marginHorizontal: 6 },
    speakerRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    missionBrief: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 15,
      borderTopWidth: 1,
      borderColor: C.line,
    },
    missionBriefTitle: { fontFamily: 'ManropeBold', color: C.teal, fontSize: 13, marginBottom: 3 },
    phrase: {
      padding: 17,
      borderRadius: 20,
      gap: 2,
    },
    phraseEnglish: { fontFamily: 'LoraBold', fontSize: 25, lineHeight: 32, color: C.ink },
    phraseSpanish: { fontFamily: 'Manrope', fontSize: 16, lineHeight: 23, color: C.muted },
    listen: { alignSelf: 'stretch', marginTop: 11 },
    hint: { alignSelf: 'flex-start', paddingHorizontal: 3 },
    completionSeal: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 1,
      borderColor: C.accent,
      backgroundColor: C.mint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    completionText: { textAlign: 'center' },
    storyText: { color: C.ink, fontSize: 16, lineHeight: 24 },
    recap: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'center',
      borderRadius: 12,
      padding: 12,
      backgroundColor: C.mint,
    },
    avatar: {
      width: 54,
      height: 54,
      borderRadius: 27,
    },
  });
}
