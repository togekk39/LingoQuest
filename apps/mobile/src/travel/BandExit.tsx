import React, { useState } from 'react';
import { View, TextInput, Pressable, Text } from 'react-native';
import type { ExitForm } from '@lingoquest/course-pack';
import {
  travelListeningItem,
  type ExitCommand,
  type ExitResponse,
  type ExitView,
  type Rating,
  type Ratings,
} from '@lingoquest/offline-engine';
import { api } from '../lib/api';
import { Button, Heading, Label } from '../ui';
import { useTheme } from '../theme';
import { JournalLeaf } from '../Journal';
import { useChapterAudio } from './useChapterAudio';
import { ErrorCard } from '../features/FeatureUI';

const layout = { gap: 14 };
const title = { fontSize: 21 };
const labels = { passed: 'Logrado', missed: 'Por reforzar', unobserved: 'Sin observar' };
const tasks = ['interaction', 'explanation', 'writing'] as const;
const headings = {
  interaction: 'Conversación',
  explanation: 'Explicación oral',
  writing: 'Mensaje escrito',
};
const dimensions = ['fulfillment', 'comprehensibility', 'control', 'organization'] as const;
const criteria = [
  'Cumplimiento de la tarea',
  'Claridad',
  'Control del lenguaje',
  'Organización o interacción',
];
const repairs = {
  listening: [
    'Escucha',
    'Vuelve al aviso de la reserva en Estudio. Escucha sin leer y anota la hora anterior, la nueva y el cargo. Luego compara con la transcripción.',
  ],
  reading: [
    'Lectura',
    'Lee «Delivery on Monday only. Pick up any day. Bring your receipt.» ¿Puedes pedir envío el martes? No. Only limita el envío al lunes. Explica qué otra opción tienes.',
  ],
  interaction: [
    'Conversación',
    'Practica en voz alta con otra persona. Te ofrecen un horario imposible. Recházalo con cortesía, propón otro y confirma el acuerdo. Modelo: Could we meet at five instead?',
  ],
  explanation: [
    'Explicación oral',
    'Compara dos horarios con una razón. Modelo: I work until five, so six works better. Ahora explica por qué te conviene otro horario.',
  ],
  writing: [
    'Mensaje escrito',
    'Escribe una nota para cambiar una cita. Incluye qué cambió, día, hora y acción. Compárala con «Hi Sam, the shop is closed. Let’s meet on Monday at ten. Please bring the receipt.»',
  ],
};
const path = '/v1/band-exit?chapter=toronto';

function Observer({
  form,
  submit,
  busy,
}: {
  form: ExitForm;
  submit: (ratings: Ratings) => void;
  busy: boolean;
}) {
  const [observer, setObserver] = useState('');
  const [scores, setScores] = useState<Partial<Record<(typeof tasks)[number], Rating>>>({});
  const { colors } = useTheme();
  return (
    <View style={layout}>
      <Heading style={title}>Evaluación presencial</Heading>
      <Label>
        Solo para quien evalúa. Califica lo que observaste sin ayuda. Deja las demás tareas sin
        observar. 0 indica que no se logró, 1 que se entiende con errores y 2 que se logró con
        claridad. Marca cada condición que se cumplió. Verifica día, hora, período y plazo según el
        contexto. Acepta formatos equivalentes de 12 o 24 horas. Pide aclaración si hay ambigüedad.
        El código solo identifica el registro local. No acredita identidad ni capacitación. La
        autoevaluación es práctica y no cuenta como observación externa.
      </Label>
      <TextInput
        accessibilityLabel="Código del evaluador"
        placeholder="Código del evaluador"
        placeholderTextColor={colors.muted}
        maxLength={60}
        value={observer}
        onChangeText={setObserver}
        style={{
          color: colors.ink,
          fontSize: 17,
          padding: 12,
          borderColor: colors.line,
          borderWidth: 1,
          borderRadius: 10,
        }}
      />
      {tasks.map((key) => {
        const task = form[key],
          rating = scores[key];
        const change = (value?: Rating) => setScores({ ...scores, [key]: value });
        return (
          <View key={key} style={{ ...layout, paddingVertical: 8 }}>
            <Button
              variant={rating ? 'secondary' : 'ghost'}
              onPress={() =>
                change(
                  rating
                    ? undefined
                    : {
                        fulfillment: 0,
                        comprehensibility: 0,
                        control: 0,
                        organization: 0,
                        conditions: task.conditions.map(() => false),
                      },
                )
              }
            >
              {(rating ? '✓ ' : 'Evaluar · ') + headings[key]}
            </Button>
            {rating && (
              <>
                {task.conditions.map((condition, i) => (
                  <Button
                    key={condition}
                    variant={rating.conditions[i] ? 'secondary' : 'ghost'}
                    onPress={() =>
                      change({
                        ...rating,
                        conditions: rating.conditions.map((x, j) => (i === j ? !x : x)),
                      })
                    }
                  >
                    {(rating.conditions[i] ? '✓ ' : '○ ') + condition}
                  </Button>
                ))}
                {dimensions.map((dimension, i) => (
                  <View key={dimension} style={{ gap: 5 }}>
                    <Label>{criteria[i]}</Label>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {[0, 1, 2].map((value) => (
                        <Pressable
                          key={value}
                          accessibilityRole="radio"
                          accessibilityLabel={headings[key] + ' · ' + criteria[i] + ' · ' + value}
                          accessibilityState={{ checked: rating[dimension] === value }}
                          onPress={() => change({ ...rating, [dimension]: value })}
                          style={{
                            flex: 1,
                            borderRadius: 10,
                            padding: 12,
                            backgroundColor:
                              rating[dimension] === value ? colors.teal : colors.mint,
                          }}
                        >
                          <Text
                            style={{
                              textAlign: 'center',
                              color: rating[dimension] === value ? colors.paper : colors.ink,
                              fontWeight: '700',
                              fontSize: 17,
                            }}
                          >
                            {value}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ))}
              </>
            )}
          </View>
        );
      })}
      <Button
        disabled={!observer.trim() || !tasks.some((t) => !!scores[t])}
        loading={busy}
        onPress={() =>
          submit({ ...scores, observer: observer.trim(), observedIndependently: true })
        }
      >
        Confirmo que observé las tareas sin ayuda
      </Button>
    </View>
  );
}

export function BandExit({ forms }: { forms: ExitForm[] }) {
  const [view, setView] = useState<ExitView>();
  const [draft, setDraft] = useState<ExitResponse>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [abandon, setAbandon] = useState(false);
  const [partner, setPartner] = useState(false);
  const [rating, setRating] = useState(false);
  const { colors } = useTheme();
  const active = view?.active,
    latest = view?.attempts.at(-1);
  const { playAssessment, speechMessage, stop } = useChapterAudio('toronto', active?.token);
  const form = forms.find((item) => item.id === active?.formId);
  async function refresh(op?: ExitCommand) {
    setBusy(true);
    setError('');
    try {
      const data = await api<ExitView>(path, op);
      setView(data);
      const current = data.active;
      if (op?.action !== 'listened')
        setDraft(
          current && {
            listening: current.listening,
            information: current.information,
            writing: current.writing,
          },
        );
      setAbandon(false);
      setPartner(false);
      setRating(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function save(response: ExitResponse) {
    if (!active || active.sealed) return;
    setDraft(response);
    void api(path, { action: 'draft', token: active.token, response }).catch((e) =>
      setError(e.message),
    );
  }
  return (
    <JournalLeaf kind="notebook" style={layout}>
      <Heading style={title}>Reto de salida A2</Heading>
      <Label>
        Dos situaciones nuevas, con al menos siete días entre el primer logro y la segunda prueba.
        Es una meta de aprendizaje. No otorga certificación ni condiciona tu viaje.
      </Label>
      {!!error && <ErrorCard message={error} />}
      {!view ? (
        <Button variant="secondary" loading={busy} onPress={() => void refresh()}>
          Ver mi evaluación A2
        </Button>
      ) : (
        <>
          {!active && (
            <>
              {latest && (
                <View style={layout} testID="exit-result">
                  <Label>
                    {latest.disposition === 'abandoned'
                      ? 'Prueba abandonada'
                      : latest.disposition === 'retired'
                        ? 'Prueba anterior archivada'
                        : latest.passed && !view.credited.includes(latest.token)
                          ? 'Resultado histórico sin verificar. Necesitas otra situación.'
                          : latest.passed
                            ? 'Prueba superada'
                            : latest.prepared
                              ? 'Resultado de la prueba'
                              : 'Práctica inicial'}
                  </Label>
                  <Label>
                    Escucha · {labels[latest.listeningScore]}
                    {'\n'}Lectura · {labels[latest.readingScore]}
                    {'\n'}Conversación · {labels[latest.interactionScore]}
                    {'\n'}Explicación · {labels[latest.explanationScore]}
                    {'\n'}Mensaje · {labels[latest.writingScore]}
                  </Label>
                </View>
              )}
              {view.exhausted && (
                <Label>
                  No quedan situaciones nuevas para esta etapa. Conservas tu progreso. Puedes
                  repetir las misiones de práctica y seguir viajando.
                </Label>
              )}
              {view.remediation && (
                <View style={layout} testID="exit-repair">
                  <Heading style={title}>Refuerzo antes de otra situación</Heading>
                  <Label>
                    Practica cada punto pendiente. Esta autoevaluación no otorga evidencia
                    independiente.
                  </Label>
                  {view.remediation.skills.map((skill) => (
                    <View key={skill} style={layout}>
                      <Label>{repairs[skill][1]}</Label>
                      <Button
                        variant="secondary"
                        loading={busy}
                        onPress={() =>
                          void refresh({
                            action: 'remediate',
                            token: view.remediation!.token,
                            skill,
                          })
                        }
                      >
                        {'Practiqué · ' + repairs[skill][0]}
                      </Button>
                    </View>
                  ))}
                </View>
              )}
              {view.milestone ? (
                <Heading style={title}>Meta de aprendizaje A2 lograda</Heading>
              ) : view.next ? (
                <>
                  {!view.prepared ? (
                    <Label>
                      Antes de abrir la primera prueba, revisa la enseñanza de las cinco misiones en
                      Historia o Estudio. Puedes seguir viajando cuando quieras.
                    </Label>
                  ) : (
                    <Button loading={busy} onPress={() => void refresh({ action: 'start' })}>
                      Iniciar prueba independiente
                    </Button>
                  )}
                </>
              ) : (
                view.due &&
                !view.exhausted &&
                !view.remediation && (
                  <Label>Próxima prueba · {new Date(view.due).toLocaleString('es-419')}</Label>
                )
              )}
            </>
          )}
          {form && active && draft && (
            <View testID="exit-form" style={layout}>
              <Label>
                {view.stage === 'initial' ? 'Evaluación inicial' : 'Evaluación diferida'} ·{' '}
                {view.attempts.length + 1}
              </Label>
              <Heading style={title}>{form.setting}</Heading>
              <Label>{form.brief}</Label>
              {!active.prepared && <Label>Práctica inicial · sin acreditación</Label>}
              {!active.sealed && (
                <>
                  <Label>
                    Escucha sin apoyo. Puedes dejar una tarea sin responder si no tienes acceso a
                    esa modalidad.
                  </Label>
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onPress={async () => {
                      const playback = await playAssessment({
                        ...travelListeningItem('toronto', form.id, form.audio),
                        attemptScope: active.token,
                      });
                      if (playback)
                        await refresh({ action: 'listened', token: active.token, playback });
                    }}
                  >
                    {active.playback ? 'Volver a escuchar el aviso' : 'Escuchar el aviso'}
                  </Button>
                  {!!speechMessage && <Label>{speechMessage}</Label>}
                  {(['listening', 'information'] as const).map((mode) => (
                    <View style={layout} key={mode}>
                      {mode === 'information' && (
                        <>
                          <Heading style={title}>Confirmación</Heading>
                          <Label
                            style={{ padding: 14, backgroundColor: colors.mint, borderRadius: 10 }}
                          >
                            {form.reading}
                          </Label>
                        </>
                      )}
                      {form[mode].map((q, i) => (
                        <View key={i} style={{ gap: 5 }}>
                          <Label>
                            {i + 1}. {q.prompt}
                          </Label>
                          {q.options.map((answer, j) => (
                            <Button
                              key={answer}
                              disabled={mode === 'listening' && !active.playback}
                              variant={draft[mode][i] === j ? 'primary' : 'ghost'}
                              onPress={() =>
                                save({
                                  ...draft,
                                  [mode]: draft[mode].map((v, k) => (k === i ? j : v)),
                                })
                              }
                            >
                              {answer}
                            </Button>
                          ))}
                        </View>
                      ))}
                    </View>
                  ))}
                  <Heading style={title}>Mensaje escrito</Heading>
                  <Label>{form.writing.prompt}</Label>
                  <TextInput
                    accessibilityLabel="Mensaje independiente"
                    multiline
                    value={draft.writing}
                    onChangeText={(writing) => save({ ...draft, writing })}
                    maxLength={2000}
                    autoCapitalize="sentences"
                    autoCorrect={false}
                    style={{
                      fontSize: 17,
                      minHeight: 120,
                      color: colors.ink,
                      borderWidth: 1,
                      borderColor: colors.teal,
                      padding: 12,
                      borderRadius: 10,
                      textAlignVertical: 'top',
                    }}
                  />
                  <Button
                    loading={busy}
                    onPress={() => {
                      stop();
                      void refresh({ action: 'seal', token: active.token, response: draft });
                    }}
                  >
                    Entregar respuestas y pasar a la parte oral
                  </Button>
                </>
              )}
              {active.sealed && (
                <>
                  <Label>{form.reading}</Label>
                  <Heading style={title}>Conversación</Heading>
                  <Label>{form.interaction.prompt}</Label>
                  <Label>
                    Responde en inglés sin leer un modelo. Si no tienes a alguien que pueda evaluar
                    la conversación, practica en voz alta y deja el resultado sin observar.
                  </Label>
                  <Button variant="ghost" onPress={() => setPartner(!partner)}>
                    Instrucciones para el interlocutor
                  </Button>
                  {partner && <Label>{form.partner}</Label>}
                  <Heading style={title}>Explicación oral</Heading>
                  <Label>{form.explanation.prompt}</Label>
                  <Label>Mensaje entregado · {active.writing || 'Sin respuesta'}</Label>
                  <Button variant="secondary" onPress={() => setRating(!rating)}>
                    Tengo un evaluador capacitado
                  </Button>
                  {rating && (
                    <Observer
                      form={form}
                      busy={busy}
                      submit={(ratings) =>
                        void refresh({ action: 'finish', token: active.token, ratings })
                      }
                    />
                  )}
                  <Button
                    disabled={busy}
                    variant="ghost"
                    onPress={() => void refresh({ action: 'finish', token: active.token })}
                  >
                    Finalizar sin evaluación externa
                  </Button>
                </>
              )}
            </View>
          )}
          {active && (
            <View style={layout}>
              {abandon && (
                <Label>
                  Si abandonas, esta situación quedará en el historial y no se podrá volver a usar
                  como prueba independiente. Para continuar después, pausa la evaluación.
                </Label>
              )}
              <Button
                variant="ghost"
                disabled={busy}
                onPress={() => {
                  if (!abandon) {
                    setAbandon(true);
                    return;
                  }
                  stop();
                  void refresh({ action: 'abandon', token: active.token });
                }}
              >
                {abandon ? 'Confirmar abandono' : 'Abandonar evaluación'}
              </Button>
              {abandon && (
                <Button variant="ghost" onPress={() => setAbandon(false)}>
                  Seguir con la prueba
                </Button>
              )}
            </View>
          )}
          <Button
            disabled={busy}
            variant="ghost"
            onPress={() => {
              stop();
              setView(undefined);
            }}
          >
            {active ? 'Pausar evaluación' : 'Cerrar evaluación'}
          </Button>
        </>
      )}
    </JournalLeaf>
  );
}
