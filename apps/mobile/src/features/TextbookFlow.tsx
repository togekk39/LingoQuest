import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ArrowRight, BookOpen } from 'lucide-react-native';
import { JournalLeaf } from '../Journal';
import { api, type Unit } from '../lib/api';
import { useTheme } from '../theme';
import { Button, Heading, Label } from '../ui';
import { ErrorCard, FlowFrame } from './FeatureUI';
import { LearningFlow } from './LearningFlow';
import { LessonReference } from './LessonReference';
import PlacementFlow from './PlacementFlow';

const adventurePractice = new Map([
  ['u07', { chapterId: 'miami', label: 'Practicar las misiones de Miami' }],
  ['u08', { chapterId: 'new-york', label: 'Practicar las misiones de Hong Kong' }],
]);

export function TextbookFlow({
  completed,
  initialUnitId,
  onClose,
  onFindChapters,
  onPracticeChapter,
  onRefresh,
  onVoiceSettings,
}: {
  completed: string[];
  initialUnitId?: string;
  onClose: () => void;
  onFindChapters: () => void;
  onPracticeChapter: (chapterId: string) => void;
  onRefresh: () => void;
  onVoiceSettings: () => void;
}) {
  const { colors } = useTheme();
  const [catalog, setCatalog] = useState<{
    units: Unit[];
    draftIds: string[];
    placementAvailable: boolean;
  }>();
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [unitId, setUnitId] = useState(initialUnitId);
  const [lesson, setLesson] = useState<{ id: string; mode: 'learn' | 'reference' }>();
  const [placement, setPlacement] = useState(false);

  useEffect(() => {
    if (lesson) return;
    let current = true;
    void Promise.all([
      api<{ units: Unit[]; placementAvailable: boolean }>('/v1/catalog'),
      api<string[]>('/v1/lessons/resume?all=true'),
    ])
      .then(([{ units, placementAvailable }, draftIds]) => {
        if (current) setCatalog({ units, draftIds, placementAvailable });
      })
      .catch((failure: Error) => {
        if (current) setError(failure.message);
      });
    return () => {
      current = false;
    };
  }, [lesson, reload]);

  const unit = catalog?.units.find((item) => item.id === unitId);
  const practice = unit && adventurePractice.get(unit.id);
  const resume = catalog?.units
    .flatMap((item) => item.lessons)
    .find((item) => item.id === catalog.draftIds[0]);
  const open = (id: string, mode: 'learn' | 'reference' = 'learn') => setLesson({ id, mode });
  const closeLesson = () => {
    if (lesson?.mode === 'learn') onRefresh();
    setLesson(undefined);
  };
  if (placement)
    return (
      <PlacementFlow
        onClose={() => setPlacement(false)}
        onComplete={({ level }) => {
          setUnitId(catalog?.units.find((item) => item.cefr === level)?.id);
          setPlacement(false);
        }}
      />
    );
  if (lesson?.mode === 'reference') return <LessonReference id={lesson.id} onClose={closeLesson} />;
  if (lesson)
    return (
      <LearningFlow
        key={lesson.id}
        lessonId={lesson.id}
        onClose={closeLesson}
        onComplete={closeLesson}
        onSettings={onVoiceSettings}
      />
    );

  return (
    <FlowFrame
      title={unit?.titleEs ?? 'Cursos A1–A2'}
      eyebrow={unit ? `${unit.cefr} · Cursos A1–A2` : 'Aprender'}
      onClose={unit ? () => setUnitId(undefined) : onClose}
      journal={{}}
      stepKey={unitId}
    >
      {error ? (
        <ErrorCard
          message={error}
          onRetry={() => {
            setError('');
            setReload((value) => value + 1);
          }}
        />
      ) : !catalog ? (
        <ActivityIndicator color={colors.teal} accessibilityLabel="Cargando cursos" />
      ) : !catalog.units.length ? (
        <JournalLeaf style={{ gap: 12 }}>
          <Label>Abre un capítulo con lecciones de Cursos A1–A2.</Label>
          <Button onPress={onFindChapters}>Ver capítulos</Button>
        </JournalLeaf>
      ) : unit ? (
        <View style={{ gap: 16 }}>
          <Label>{unit.description}</Label>
          {practice && (
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter(practice.chapterId)}
            >
              {practice.label}
            </Button>
          )}
          {unit.lessons.map((item) => (
            <JournalLeaf
              key={item.id}
              testID={`textbook-lesson-${item.id}`}
              kind="notebook"
              style={{ gap: 10 }}
            >
              <Heading style={{ fontSize: 22 }}>{item.title}</Heading>
              <Label>
                {item.estimatedMinutes} min{completed.includes(item.id) ? ' · Completada' : ''}
              </Label>
              <Button icon={ArrowRight} onPress={() => open(item.id)}>
                {catalog.draftIds.includes(item.id)
                  ? 'Continuar lección'
                  : completed.includes(item.id)
                    ? 'Practicar lección'
                    : 'Empezar lección'}
              </Button>
              <Button variant="ghost" icon={BookOpen} onPress={() => open(item.id, 'reference')}>
                Consultar vocabulario y gramática
              </Button>
            </JournalLeaf>
          ))}
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {resume && (
            <JournalLeaf tint="mint" style={{ gap: 8 }}>
              <Heading style={{ fontSize: 22 }}>{resume.title}</Heading>
              <Button icon={ArrowRight} onPress={() => open(resume.id)}>
                Continuar lección
              </Button>
            </JournalLeaf>
          )}
          {catalog.units.map((item) => (
            <JournalLeaf key={item.id} style={{ gap: 8 }}>
              <Label>
                {item.cefr} · {item.lessons.filter((entry) => completed.includes(entry.id)).length}{' '}
                de {item.lessons.length} lecciones completas
              </Label>
              <Button variant="secondary" icon={BookOpen} onPress={() => setUnitId(item.id)}>
                {item.titleEs}
              </Button>
            </JournalLeaf>
          ))}
          <JournalLeaf style={{ gap: 8 }}>
            <Label>A2 · Servicios, reservas y acuerdos</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('toronto')}
            >
              Practicar las misiones de Toronto
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Avisos de transporte y planes alternativos</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('london')}>
              Practicar las misiones de Londres
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Descripciones, recomendaciones y acuerdos</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('paris')}>
              Practicar las misiones de París
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Incidentes, solicitudes y acuerdos por escrito</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('rome')}>
              Practicar las misiones de Estambul
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Instrucciones, excepciones y mensajes para el grupo</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('cairo')}>
              Practicar las misiones de El Cairo
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Líneas de tiempo y confirmación de cambios</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('singapore')}
            >
              Practicar las misiones de Singapur
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B1 · Permisos, preferencias y entrega de proyectos</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('tokyo')}>
              Practicar las misiones de Tokio
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B2 · Fuentes, riesgos y decisiones</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('australia')}
            >
              Practicar las misiones de Sídney
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B2 · Testimonios, registros y propuestas</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('new-zealand')}
            >
              Practicar las misiones de Wellington
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B2 · Turnos, plazos y acuerdos</Label>
            <Button variant="secondary" icon={BookOpen} onPress={() => onPracticeChapter('kenya')}>
              Practicar las misiones de Nairobi
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B2 · Fuentes y argumentos</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('south-africa')}
            >
              Practicar las misiones de Ciudad del Cabo
            </Button>
          </JournalLeaf>
          <JournalLeaf style={{ gap: 8 }}>
            <Label>B2 · Protocolos, informes y cambio de público</Label>
            <Button
              variant="secondary"
              icon={BookOpen}
              onPress={() => onPracticeChapter('antarctica')}
            >
              Practicar las misiones de la Antártida
            </Button>
          </JournalLeaf>
          {catalog.placementAvailable && (
            <Button variant="ghost" onPress={() => setPlacement(true)}>
              Encuentra tu punto de partida
            </Button>
          )}
        </View>
      )}
    </FlowFrame>
  );
}
