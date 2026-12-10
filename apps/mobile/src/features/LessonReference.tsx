import { PlaybackSpeedControl } from './PlaybackSpeedControl';
import { JournalLeaf } from '../Journal';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Volume2 } from 'lucide-react-native';
import { api } from '../lib/api';
import { chapterForUnit } from '../lib/chapterPacks';
import { useTheme } from '../theme';
import { Button } from '../ui';
import { ErrorCard, FlowFrame, useFeatureStyles } from './FeatureUI';
import { GrammarStage, DialogueStage, type IntegratedLesson } from './LessonStages';
import type { VoiceCue } from './voicePlayback';
import { useOfflineSpeech } from './offlineSpeech';

export function LessonReference({ id, onClose }: { id: string; onClose: () => void }) {
  const { colors } = useTheme();
  const f = useFeatureStyles();
  const [lesson, setLesson] = useState<IntegratedLesson | null>(null);
  const [error, setError] = useState('');
  const chapterId = lesson ? chapterForUnit(lesson.unitId) : undefined;
  const { playOffline, speechMessage, stop, speed } = useOfflineSpeech(chapterId, 'reference', id);
  const playReferenceExample = (text: string, cue?: Omit<VoiceCue, 'phrase'>) =>
    playOffline(text, { ...cue, allowSystemFallback: true });
  const load = () => {
    setError('');
    void api<IntegratedLesson>(`/v1/lessons/${id}`)
      .then((next) => {
        setLesson(next);
        void api(`/v1/lessons/${id}/study-events`, { action: 'reference' }).catch(() => {});
      })
      .catch((e) => setError(e.message));
  };
  useEffect(() => {
    load();
    return stop;
  }, [id, stop]);

  return (
    <FlowFrame
      title={lesson?.title ?? 'Material de consulta'}
      eyebrow="Vocabulario y gramática"
      onClose={onClose}
    >
      {error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : !lesson ? (
        <ActivityIndicator color={colors.teal} />
      ) : (
        <View style={{ gap: 15 }}>
          <PlaybackSpeedControl speed={speed} />
          <Text style={f.title}>Vocabulario</Text>
          {lesson.vocabulary.map((item) => (
            <JournalLeaf compact kind="postcard" key={item.id} style={f.card}>
              <Text style={f.cardTitle} accessibilityLanguage="en-US">
                {item.en}
              </Text>
              <Text style={f.body}>
                {item.es} · {item.partOfSpeech}
              </Text>
              <Text style={f.body} accessibilityLanguage="en-US">
                {item.example.en}
              </Text>
              <Text style={f.quiet}>{item.example.es}</Text>
              <Button
                variant="secondary"
                icon={Volume2}
                onPress={() =>
                  void playReferenceExample(item.example.en, {
                    purpose: 'vocabulary-example',
                    context: item.id,
                  })
                }
              >
                Escuchar ejemplo
              </Button>
            </JournalLeaf>
          ))}
          {!!speechMessage && (
            <Text accessibilityRole="alert" style={f.quiet}>
              {speechMessage}
            </Text>
          )}
          <GrammarStage lesson={lesson} playOffline={playReferenceExample} />
          <DialogueStage lesson={lesson} playOffline={playOffline} chapterId={chapterId} />
        </View>
      )}
    </FlowFrame>
  );
}
