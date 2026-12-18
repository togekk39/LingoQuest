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
const tasks = ['interaction', 'explanation', 'writing', 'mediation'] as const;
const headings = {
  interaction: 'Conversación',
  explanation: 'Explicación oral',
  writing: 'Mensaje escrito',
  mediation: 'Mediación escrita',
};
const dimensions = [
  'fulfillment',
  'comprehensibility',
  'control',
  'organization',
  'vocabulary',
] as const;
const criteria = [
  'Cumplimiento de la tarea',
  'Claridad',
  'Control del lenguaje',
  'Organización o interacción',
  'Vocabulario adecuado',
];
const repairs = {
  mediation: ['Mediación', 'Practica transmitir las condiciones.'],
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
const b1Repairs = {
  listening: [
    'Escucha',
    'En Estudio, escucha el informe del equipo en Preparamos la exposición. Anota el tema, dos fechas y un obstáculo. Vuelve a escuchar y comprueba con el texto.',
  ],
  reading: [
    'Lectura',
    'Compara el correo y el aviso de Cambio de planes. Marca quién puede cambiar la instrucción y qué pregunta sigue sin respuesta.',
  ],
  interaction: [
    'Conversación',
    'Ensaya con otra persona. Pide permiso para usar una sala, recibe una negativa y negocia un lugar distinto. Confirmen juntos la decisión.',
  ],
  explanation: [
    'Explicación oral',
    'Habla un minuto sobre un cambio en un taller. Conecta la situación anterior, el problema y la solución. Grábate o explícaselo a otra persona.',
  ],
  writing: [
    'Mensaje escrito',
    'Redacta dos párrafos para un equipo que prepara un mural. Resume el trabajo de ayer y explica quién hará qué si llueve. Revisa los conectores.',
  ],
  mediation: [
    'Mediación escrita',
    'Tu grupo puede mostrar el mural en clase, pero la publicación sigue sin autorización. Explícaselo en inglés a alguien que no estuvo. Revisa que no hayas convertido la espera en una negativa.',
  ],
};

function Observer({
  form,
  submit,
  busy,
}: {
  form: ExitForm;
  submit: (ratings: Ratings) => void;
  busy: boolean;
}) {
  const [live, setLive] = useState(false);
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
      {form.mediation && (
        <>
          <Label>
            Para B1, evalúa también el vocabulario. En conversación observa cómo responde al cambio.
            En mediación compara el mensaje con las dos fuentes. No basta copiar. Registra una
            conversación solo si respondiste en vivo y escuchaste la negociación completa.
          </Label>
          <Label>
            Criterios provisionales. Para lograr la tarea se deben cumplir todas las condiciones,
            con 2 en cumplimiento y al menos 1 en cada criterio restante. Acepta soluciones
            equivalentes que respeten las fuentes. Una lista de frases sin conexión no demuestra una
            explicación sostenida. En mediación verifica también a quién va dirigido el mensaje.
          </Label>
          <Button variant={live ? 'secondary' : 'ghost'} onPress={() => setLive(!live)}>
            {(live ? '✓ ' : '') + 'Observé el intercambio en vivo'}
          </Button>
        </>
      )}
      {tasks.map((key) => {
        const task = form[key],
          rating = scores[key];
        if (!task) return null;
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
                        ...(form.mediation && { vocabulary: 0 }),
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
                {dimensions.map(
                  (dimension, i) =>
                    (dimension !== 'vocabulary' || form.mediation) && (
                      <View key={dimension} style={{ gap: 5 }}>
                        <Label>{criteria[i]}</Label>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {[0, 1, 2].map((value) => (
                            <Pressable
                              key={value}
                              accessibilityRole="radio"
                              accessibilityLabel={
                                headings[key] + ' · ' + criteria[i] + ' · ' + value
                              }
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
                    ),
                )}
              </>
            )}
          </View>
        );
      })}
      <Button
        disabled={
          !observer.trim() ||
          !!(form.mediation && scores.interaction && !live) ||
          !tasks.some((t) => !!scores[t])
        }
        loading={busy}
        onPress={() =>
          submit({
            ...scores,
            ...(live && { liveExchange: true as const }),
            observer: observer.trim(),
            observedIndependently: true,
          })
        }
      >
        Confirmo que observé las tareas sin ayuda
      </Button>
    </View>
  );
}

export function BandExit({ forms, chapterId }: { forms: ExitForm[]; chapterId: string }) {
  const b1 = chapterId === 'tokyo';
  const level = b1 ? 'B1' : 'A2';
  const path = '/v1/band-exit?chapter=' + chapterId;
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
  const { playAssessment, speechMessage, stop } = useChapterAudio(chapterId, active?.token);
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
      <Heading style={title}>Reto de salida {level}</Heading>
      <Label>
        Dos situaciones nuevas, con al menos siete días entre el primer logro y la segunda prueba.
        Es una meta de aprendizaje. No otorga certificación ni condiciona tu viaje.
      </Label>
      {b1 && (
        <Label>
          Escucha un informe, compara dos textos y escribe para alguien que no recibió toda la
          información. Luego conversa y explica tu decisión. Puedes practicar sin compañía. Solo una
          persona capacitada puede evaluar las tareas abiertas. Su registro se guarda en la copia de
          seguridad y no verifica sus credenciales.
        </Label>
      )}
      {!!error && <ErrorCard message={error} />}
      {!view ? (
        <Button variant="secondary" loading={busy} onPress={() => void refresh()}>
          {'Ver mi evaluación ' + level}
        </Button>
      ) : (
        <>
          {!active && (
            <>
              {b1 && view.stage === 'delayed' && !view.milestone && (
                <Label>
                  Perfil inicial completado con observación declarada. Falta demostrar la retención
                  en otra situación.
                </Label>
              )}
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
                            ? b1
                              ? 'Perfil completado con observación declarada'
                              : 'Prueba superada'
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
                    {b1 && '\nMediación · ' + labels[latest.mediationScore ?? 'unobserved']}
                    {latest.transcriptUsed && '\nEscucha con texto de apoyo · solo práctica'}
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
                      <Label>{(b1 ? b1Repairs : repairs)[skill][1]}</Label>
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
                        {'Practiqué · ' + (b1 ? b1Repairs : repairs)[skill][0]}
                      </Button>
                    </View>
                  ))}
                </View>
              )}
              {view.milestone ? (
                <Heading style={title}>
                  {b1
                    ? 'Retención demostrada con observación declarada · sin certificación'
                    : 'Meta de aprendizaje A2 lograda'}
                </Heading>
              ) : view.next ? (
                <>
                  {!view.prepared ? (
                    <Label>
                      Antes de abrir la primera prueba, revisa la enseñanza de las{' '}
                      {b1 ? 'siete' : 'cinco'} misiones en Historia o Estudio. Puedes seguir
                      viajando cuando quieras.
                    </Label>
                  ) : (
                    <>
                      {b1 && (
                        <Label>
                          {view.stage === 'delayed' ? 'Evaluación diferida disponible. ' : ''}Al
                          comenzar se registra la situación. Puedes pausarla y continuarla. Si la
                          abandonas, no podrás volver a usarla para obtener evidencia independiente.
                        </Label>
                      )}
                      <Button loading={busy} onPress={() => void refresh({ action: 'start' })}>
                        Iniciar prueba independiente
                      </Button>
                    </>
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
                        ...travelListeningItem(chapterId, form.id, form.audio),
                        attemptScope: active.token,
                      });
                      if (playback)
                        await refresh({ action: 'listened', token: active.token, playback });
                    }}
                  >
                    {active.playback ? 'Volver a escuchar el aviso' : 'Escuchar el aviso'}
                  </Button>
                  {b1 &&
                    (active.transcriptUsed ? (
                      <>
                        <Label>Escucha con apoyo · solo práctica</Label>
                        <Label>{form.audio}</Label>
                      </>
                    ) : (
                      <Button
                        variant="ghost"
                        disabled={busy}
                        onPress={() => void refresh({ action: 'transcript', token: active.token })}
                      >
                        Ver transcripción y pasar la escucha a práctica
                      </Button>
                    ))}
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
                              disabled={
                                mode === 'listening' && !active.playback && !active.transcriptUsed
                              }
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
                  {form.mediation && (
                    <Label>
                      {form.mediation.prompt} Escribe en inglés. Puedes editar hasta entregar.
                      Después se conservará el texto sin cambios.
                    </Label>
                  )}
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
                  {form.mediation && (
                    <Label>
                      La mediación se evalúa por separado en el mismo mensaje. Guarda una copia
                      desde Perfil para conservar las respuestas y las observaciones.
                    </Label>
                  )}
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
