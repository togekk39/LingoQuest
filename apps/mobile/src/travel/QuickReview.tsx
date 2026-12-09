import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Text, View } from 'react-native';
import type { FormalListeningPlayback, QuickReviewState } from '@lingoquest/offline-engine';
import { api } from '../lib/api';
import { useTheme } from '../theme';
import { Action, ErrorCard, FlowFrame, useFeatureStyles } from '../features/FeatureUI';
import { ExerciseInput, hasAnswer, type ExerciseAnswer } from '../features/ExerciseInput';
import { JournalArt, Notebook } from '../Journal';
import { ListeningPlaybackControls } from '../features/ListeningPlaybackControls';
import { Button } from '../ui';
import { illustrations } from './illustrations';
import { AnswerFeedback } from '../features/LessonStages';
import { useChapterAudio } from './useChapterAudio';
import { PrerequisiteNotice } from './TravelAppearance';
import { starterGreetingInstruction } from './starterGreeting';

export function QuickReview({
  onClose,
  onVoiceSettings,
  target,
  missionId,
  chapterId,
}: {
  onClose: () => void;
  onVoiceSettings?: () => void;
  target?: string;
  missionId?: string;
  chapterId?: string;
}) {
  const path =
    '/v1/reviews/quick?source=unified' +
    (chapterId ? `&chapter=${encodeURIComponent(chapterId)}` : '') +
    (target ? `&target=${encodeURIComponent(target)}` : '') +
    (missionId ? `&mission=${encodeURIComponent(missionId)}` : '');
  const { colors } = useTheme();
  const f = useFeatureStyles();
  const [review, setReview] = useState<QuickReviewState | null>(null);
  const voiceChapterId =
    review?.listeningItem?.chapterId ?? review?.chapterId ?? chapterId ?? 'home';
  const { playAssessment, stop, speechMessage, speed } = useChapterAudio(
    voiceChapterId,
    review?.token,
  );
  const [answer, setAnswer] = useState<ExerciseAnswer>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const writes = useRef(Promise.resolve());
  const pending = useRef(false);
  const load = useCallback(async () => {
    setError('');
    try {
      const next = await api<QuickReviewState>(path);
      setReview(next);
      setAnswer(next.answer);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [path]);
  useEffect(() => {
    void load();
  }, [load]);
  function draft(next: ExerciseAnswer) {
    if (next.text !== answer.text) stop();
    setAnswer(next);
    if (!review) return;
    const token = review.token;
    // Enqueue immediately so the local write can begin before the app is backgrounded.
    // Encola de inmediato para empezar a guardar antes de pasar a segundo plano.
    const write = api(path, { action: 'draft', token, answer: next });
    writes.current = write.then(() => setError('')).catch((e) => setError(e.message));
  }
  async function act(
    action:
      | 'answer'
      | 'hint'
      | 'transcript'
      | 'listenWithHelp'
      | 'listened'
      | 'prepare'
      | 'continue'
      | 'retry'
      | 'close',
    playback?: FormalListeningPlayback,
  ) {
    if (pending.current) return;
    if (action !== 'listened' && action !== 'listenWithHelp') stop();
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await writes.current;
      if (!review) {
        stop();
        onClose();
        return;
      }
      if (action === 'close') {
        if (!review.result) await api(path, { action: 'draft', token: review.token, answer });
        else if (review.remediation?.phase !== 'support')
          await api(path, { action: 'dismiss', token: review.token });
        stop();
        onClose();
        return;
      }
      if (action === 'answer') Keyboard.dismiss();
      const next = await api<QuickReviewState | null>(path, {
        action,
        token: review.token,
        ...(action === 'answer' ? { answer } : {}),
        ...(playback && { playback }),
      });
      if (
        !next ||
        (missionId && action === 'continue' && next.remediation?.phase === 'confirmation')
      ) {
        stop();
        onClose();
        return;
      }
      setReview(next);
      setAnswer(next.answer);
      return true;
    } catch (e) {
      setError((e as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const exercise = review?.exercise;
  const audio = review?.audio;
  const guided = review?.remediation?.phase === 'support';
  const waiting = review?.waitingForConfirmation;
  const instruction = review?.prerequisiteInstruction;
  const unavailable = review?.prerequisiteUnavailable;
  const supportFailed = guided && review?.result && !review.guidedSuccess;
  const submitAction =
    waiting || unavailable || (review?.result && !guided)
      ? 'close'
      : instruction
        ? 'prepare'
        : supportFailed
          ? 'retry'
          : review?.result
            ? 'continue'
            : 'answer';
  const submitLabel =
    submitAction === 'answer'
      ? 'Comprobar respuesta'
      : submitAction === 'prepare'
        ? 'Practicar con esta explicación'
        : submitAction === 'retry'
          ? 'Intentar otra vez'
          : submitAction === 'continue' && !missionId
            ? 'Probar otra escena'
            : 'Volver al viaje';
  const answerBlocked =
    submitAction === 'answer' &&
    (!exercise ||
      !hasAnswer(answer, exercise) ||
      (!!audio && !review?.listened && !review?.transcript));
  function submit() {
    if (answerBlocked) return;
    void act(submitAction);
  }
  return (
    <FlowFrame
      journal={{}}
      title="Repaso rápido"
      eyebrow={
        review?.reason === 'remediation'
          ? 'Refuerza una idea · 1 min'
          : review?.reason === 'due'
            ? 'Recuerda lo aprendido · 1 min'
            : 'Una situación · 1 min'
      }
      onClose={() => void act('close')}
      stepKey={review?.token}
      onVoiceSettings={
        audio && onVoiceSettings
          ? () => {
              stop();
              onVoiceSettings();
            }
          : undefined
      }
      feedback={
        !waiting && review?.result && exercise ? (
          <AnswerFeedback result={review.result} exercise={exercise} answer={answer} />
        ) : undefined
      }
      footer={
        exercise ? (
          <Action journal busy={busy} disabled={answerBlocked} onPress={submit}>
            {submitLabel}
          </Action>
        ) : undefined
      }
    >
      {!!error && <ErrorCard message={error} onRetry={review ? undefined : () => void load()} />}
      {!exercise && !error && <ActivityIndicator color={colors.teal} />}
      {exercise && review && (
        <View style={{ gap: 15 }}>
          <JournalArt source={illustrations.review} aspectRatio={2.9} taped />
          {waiting ? (
            <Notebook title="Comprobación pendiente">
              <Text style={f.body}>
                Ya completaste la práctica guiada. La comprobación sin ayuda estará disponible
                cuando haya otra situación para practicar.
              </Text>
            </Notebook>
          ) : unavailable || instruction ? (
            <PrerequisiteNotice instruction={instruction} />
          ) : (
            review.explanation && (
              <Notebook title="Revisa esta idea">
                <Text style={f.body}>{review.explanation}</Text>
              </Notebook>
            )
          )}
          {!waiting && !instruction && !unavailable && (
            <Notebook title="Ponlo en práctica">
              {review.situation ? (
                <Text style={f.body}>{review.situation}</Text>
              ) : review.starter ? (
                <Text style={f.body}>{starterGreetingInstruction}</Text>
              ) : null}
              {review.listeningConfirmation && (
                <Text style={f.quiet}>
                  Comprueba tu comprensión con otro mensaje a velocidad normal.
                </Text>
              )}
              {audio && (
                <ListeningPlaybackControls
                  key={review.token}
                  label="Escuchar el mensaje"
                  speed={speed}
                  stop={stop}
                  listen={(rate) =>
                    review.listeningItem
                      ? playAssessment(
                          { ...review.listeningItem, attemptScope: review.token },
                          rate,
                        )
                      : Promise.resolve(undefined)
                  }
                  onStartSupport={async () => !!review.result || !!(await act('listenWithHelp'))}
                  onComplete={(assessment) => {
                    if (!review.result) void act('listened', assessment);
                  }}
                  suggested={guided || !!review.retry}
                  suggestNormal={review.normalListeningSuggested && !review.listeningConfirmation}
                  alreadySupported={
                    review.guidedListening || review.listening?.mode === 'supported'
                  }
                  disabled={busy}
                />
              )}
              {review.transcriptText &&
                (review.transcript || review.result ? (
                  <Text accessibilityLanguage="en-US" style={f.body}>
                    {review.transcriptText}
                  </Text>
                ) : (
                  <Button variant="ghost" disabled={busy} onPress={() => void act('transcript')}>
                    Leer la transcripción
                  </Button>
                ))}
              <ExerciseInput
                journal
                exercise={exercise}
                kindLabel={audio ? 'Comprensión auditiva' : undefined}
                answer={answer}
                setAnswer={draft}
                onSubmit={submitAction === 'answer' ? submit : undefined}
                disabled={busy || !!review.result}
              />
              {review.hintText &&
                !review.result &&
                (review.hint ? (
                  <Text accessibilityLiveRegion="polite" style={f.body}>
                    {review.hintText}
                  </Text>
                ) : (
                  <Button variant="ghost" disabled={busy} onPress={() => void act('hint')}>
                    Pedir una pista
                  </Button>
                ))}
              {!!speechMessage && (
                <Text accessibilityRole="alert" style={f.quiet}>
                  {speechMessage}
                </Text>
              )}
            </Notebook>
          )}
        </View>
      )}
    </FlowFrame>
  );
}
