import React, { useState, useRef } from 'react';
import { View, TextInput } from 'react-native';
import type { B2Form } from '@lingoquest/course-pack';
import {
  b2Skills,
  travelListeningItem,
  type B2View,
  type B2Command,
  type B2Response,
  type B2Review,
  type B2Skill,
} from '@lingoquest/offline-engine';
import { api } from '../lib/api';
import { Button, Label, Heading } from '../ui';
import { useTheme } from '../theme';
import { JournalLeaf } from '../Journal';
import { useChapterAudio } from './useChapterAudio';
import { ErrorCard } from '../features/FeatureUI';

const path = '/v1/band-exit?chapter=antarctica';
const stack = { gap: 12 };
const names = {
  listening: 'Escucha',
  reading: 'Lectura',
  writing: 'Escritura',
  explanation: 'Producción oral',
  interaction: 'Interacción y mediación',
};
const tasks = ['writing', 'explanation', 'interaction'] as const;
type Open = (typeof tasks)[number];
const rows = {
  writing: ['Evidencia y cumplimiento', 'Organización', 'Variedad de recursos', 'Precisión'],
  explanation: ['Argumentación', 'Coherencia', 'Inteligibilidad', 'Control del idioma'],
  interaction: ['Aclaración', 'Respuesta y negociación', 'Mediación', 'Acuerdo confirmado'],
};
const repair: Record<B2Skill, string> = {
  listening:
    'Escucha el informe de Inez en Estudio sin leer. Distingue una opinión, el dato que sí se comprobó y una condición indispensable. Compara tus notas con la transcripción.',
  reading:
    'Contrasta “The room is available daily” con “Update: closed on Mondays”. Explica qué fuente usarías para planear el lunes y qué dato falta.',
  writing:
    'Escribe dos párrafos sobre una sala compartida. Atribuye dos fuentes, concede una objeción y concluye con una recomendación limitada. Adapta una frase para el público.',
  explanation:
    'Compara en voz alta dos horarios de estudio. Conecta razones, una consecuencia hipotética y una alternativa. Pide que te digan dónde costó seguir el hilo.',
  interaction:
    'Con otra persona, negocia una sala más pequeña. Pregunta cuántas personas caben, explica las necesidades de ambos grupos y confirma quién va a avisarles. A solas ensaya ambos turnos.',
};
const status = {
  pending: 'Pendiente de revisión',
  practice: 'Necesita práctica',
  met: 'Objetivo interno alcanzado',
};
function Field({
  label,
  value,
  change,
  max = 600,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  max?: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 5 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        multiline={max > 160}
        onChangeText={change}
        maxLength={max}
        style={{
          fontSize: 16,
          lineHeight: 23,
          minHeight: max > 1500 ? 175 : max > 160 ? 74 : 46,
          borderRadius: 12,
          borderWidth: 1,
          padding: 11,
          borderColor: colors.teal,
          color: colors.ink,
          textAlignVertical: 'top',
        }}
      />
    </View>
  );
}
type Active = NonNullable<B2View['active']>;
function Reviewer({
  active,
  form,
  submit,
  busy,
}: {
  active: Active;
  form: B2Form;
  submit: (r: B2Review) => void;
  busy: boolean;
}) {
  const [observer, setObserver] = useState('');
  const [marks, setMarks] = useState<Partial<Record<Open, number[]>>>({});
  const [samples, setSamples] = useState<Partial<Record<Open, string>>>({});
  const [conditions, setConditions] = useState<Partial<Record<Open, boolean>>>({});
  const selected = tasks.filter((s) => marks[s]);
  const valid =
    !!observer.trim() &&
    selected.length > 0 &&
    selected.every(
      (s) => marks[s]!.every((x) => x >= 0) && samples[s]?.trim() && conditions[s] !== undefined,
    );
  function commit() {
    if (!valid) return;
    const review: B2Review = { observer, trained: true, observed: true };
    for (const s of selected) {
      review[s] = {
        scores: marks[s] as [number, number, number, number],
        independent: true,
        conditionsMet: conditions[s]!,
        sample: samples[s]!,
      };
      if (s === 'interaction') review.liveExchange = true;
    }
    submit(review);
  }
  return (
    <View style={stack} testID="b2-review">
      <Heading>Evaluación por observación</Heading>
      <Label>
        Solo para una persona capacitada. Marca únicamente lo que observaste sin ayuda. Para
        conversación se requiere un intercambio en vivo. Deja lo demás pendiente.
      </Label>
      <Label>
        0 · No cumple, por ejemplo inventa un permiso. 1 · Parcial, menciona un problema sin
        resolverlo. 2 · Cumple, conecta evidencia y acción y aclara una duda. 3 · Supera la meta de
        forma constante, matiza y adapta el acuerdo con precisión.
      </Label>
      <Field label="Código de quien evalúa" max={60} value={observer} change={setObserver} />
      {tasks.map((s) => {
        const scores = marks[s];
        if (
          active.assisted.includes(s) ||
          (s === 'writing'
            ? !active.response.writing.trim()
            : s === 'interaction'
              ? active.partnerAt === undefined
              : active.proposedAt === undefined)
        )
          return <Label key={s}>{names[s]} · Sin evidencia independiente disponible</Label>;
        return (
          <View style={stack} key={s}>
            <Button
              variant="secondary"
              onPress={() => setMarks({ ...marks, [s]: scores ? undefined : [-1, -1, -1, -1] })}
            >
              {(scores ? 'Dejar pendiente · ' : 'Observé sin ayuda · ') + names[s]}
            </Button>
            {scores && (
              <>
                {form[s].conditions.map((c) => (
                  <Label key={c}>• {c}</Label>
                ))}
                {[true, false].map((v) => (
                  <Button
                    key={String(v)}
                    variant={conditions[s] === v ? 'primary' : 'ghost'}
                    onPress={() => setConditions({ ...conditions, [s]: v })}
                  >
                    {v ? 'Cumplió todas las condiciones' : 'Faltó una condición esencial'}
                  </Button>
                ))}
                {rows[s].map((label, i) => (
                  <View key={label} testID={'b2-' + s + '-' + i}>
                    <Label>{label}</Label>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                      {[0, 1, 2, 3].map((n) => (
                        <Button
                          key={n}
                          variant={scores[i] === n ? 'primary' : 'secondary'}
                          style={{ minWidth: 46 }}
                          onPress={() =>
                            setMarks({ ...marks, [s]: scores.map((x, j) => (j === i ? n : x)) })
                          }
                        >
                          {String(n)}
                        </Button>
                      ))}
                    </View>
                  </View>
                ))}
                <Field
                  label={'Evidencia observada · ' + names[s]}
                  value={samples[s] ?? ''}
                  change={(v) => setSamples({ ...samples, [s]: v })}
                />
              </>
            )}
          </View>
        );
      })}
      <Button disabled={!valid || busy} onPress={commit}>
        Confirmo mi capacitación y la observación independiente
      </Button>
    </View>
  );
}
export function B2Exit({ forms }: { forms: B2Form[] }) {
  const [view, setView] = useState<B2View>();
  const [draft, setDraft] = useState<B2Response>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [role, setRole] = useState(false);
  const [review, setReview] = useState(false);
  const [erase, setErase] = useState('');
  const [solo, setSolo] = useState(false);
  const [pending, setPending] = useState(0);
  const active = view?.active;
  const form = forms.find((f) => f.id === active?.formId);
  const { playAssessment, play, stop, speechMessage } = useChapterAudio(
    'antarctica',
    active?.token,
  );
  const audioRun = useRef(0);
  function interrupt() {
    audioRun.current++;
    stop();
    setPlaying(false);
  }
  async function send(op?: B2Command) {
    setBusy(true);
    setError('');
    try {
      const data = await api<B2View>(path, op);
      setView(data);
      if (op?.action !== 'listened' && op?.action !== 'assist') setDraft(data.active?.response);
      if (!data.active) {
        setRole(false);
        setReview(false);
        setSolo(false);
      }
      setErase('');
      return data;
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function save(response: B2Response) {
    if (!active) return;
    setDraft(response);
    setPending((n) => n + 1);
    void api(path, { action: 'save', token: active.token, response })
      .catch((e) => setError(e.message))
      .finally(() => setPending((n) => n - 1));
  }
  async function listen(from: number) {
    if (!active || !form) return;
    const run = ++audioRun.current;
    setPlaying(true);
    try {
      for (let i = from; i < form.audio.length; i++) {
        const playback = await playAssessment({
          ...travelListeningItem('antarctica', form.id + '-' + i, form.audio[i]),
          attemptScope: active.token,
        });
        if (run !== audioRun.current || !playback) break;
        if (i >= active.recordings.length) {
          const saved = await send({ action: 'listened', token: active.token, playback });
          if (!saved?.active || saved.active.recordings.length <= i || run !== audioRun.current)
            break;
        }
      }
    } finally {
      if (run === audioRun.current) setPlaying(false);
    }
  }
  function deletion(token: string) {
    return erase === token ? (
      <View style={stack}>
        <Label>
          Se borrarán respuestas, notas y evaluación de este intento. Quedará pendiente y la versión
          seguirá usada. Las copias de seguridad anteriores permanecen en tus manos.
        </Label>
        <Button
          variant="danger"
          disabled={busy}
          onPress={() => void send({ action: 'delete', token })}
        >
          Confirmar borrado local
        </Button>
        <Button variant="ghost" onPress={() => setErase('')}>
          Cancelar
        </Button>
      </View>
    ) : (
      <Button variant="ghost" disabled={busy || playing} onPress={() => setErase(token)}>
        Borrar trabajo de este intento
      </Button>
    );
  }
  const assist = (s: B2Skill) =>
    active && (
      <Button
        variant="ghost"
        disabled={busy || active.assisted.includes(s)}
        onPress={() => void send({ action: 'assist', token: active.token, skill: s })}
      >
        {active.assisted.includes(s)
          ? 'Con apoyo · ' + names[s]
          : 'Usé una pista o un modelo · ' + names[s]}
      </Button>
    );
  const blocked = busy || playing || pending > 0;
  const last = view?.results.at(-1);
  const panel = active && draft && form && (
    <View testID="b2-form" style={stack}>
      <Heading>{form.setting}</Heading>
      <Label>{form.brief}</Label>
      {active.sealedAt === undefined ? (
        <>
          <Heading>1 · Escucha</Heading>
          <Label>
            Un informe continuo en seis partes. Se guarda cada parte completa. Puedes repetirlo a
            velocidad normal.
          </Label>
          {playing ? (
            <Button onPress={interrupt}>Pausar el informe</Button>
          ) : (
            <Button disabled={busy} onPress={() => void listen(active.recordings.length % 6)}>
              {active.recordings.length === 6
                ? 'Volver a escuchar el informe'
                : active.recordings.length
                  ? 'Continuar el informe'
                  : 'Escuchar el informe completo'}
            </Button>
          )}
          <Label>{active.recordings.length} de 6 partes escuchadas</Label>
          {!!speechMessage && <Label>{speechMessage}</Label>}
          {active.assisted.includes('listening') ? (
            <>
              <Label>Escucha con apoyo · solo práctica</Label>
              {form.audio.map((p) => (
                <Label key={p}>{p}</Label>
              ))}
            </>
          ) : (
            <Button
              variant="ghost"
              disabled={busy || playing}
              onPress={() =>
                void send({ action: 'assist', skill: 'listening', token: active.token })
              }
            >
              Ver transcripción y pasar la escucha a práctica
            </Button>
          )}
          {(['listening', 'reading'] as const).map((s) => (
            <View key={s} style={stack}>
              {s === 'reading' && (
                <>
                  <Heading>2 · Lectura</Heading>
                  {form.documents.map((d) => (
                    <Label key={d}>{d}</Label>
                  ))}
                </>
              )}
              {(s === 'listening' ? form.listening : form.information).map((q, i) => (
                <View key={q.prompt} style={{ gap: 6 }} testID={'b2-' + s + '-' + i}>
                  <Label>
                    {i + 1}. {q.prompt}
                  </Label>
                  {q.options.map((text, j) => (
                    <Button
                      key={text}
                      disabled={
                        s === 'listening' &&
                        active.recordings.length !== 6 &&
                        !active.assisted.includes(s)
                      }
                      variant={draft[s][i] === j ? 'primary' : 'secondary'}
                      onPress={() =>
                        save({ ...draft, [s]: draft[s].map((n, k) => (k === i ? j : n)) })
                      }
                    >
                      {text}
                    </Button>
                  ))}
                </View>
              ))}
              {assist(s)}
            </View>
          ))}
          <Heading>3 · Informe y adaptación</Heading>
          <Label>Se sugieren entre 180 y 250 palabras. La extensión no decide el resultado.</Label>
          {tasks.map((s) => (
            <View key={s} style={stack}>
              <Label>
                {names[s]} · {form[s].prompt}
              </Label>
              <Button
                variant="ghost"
                disabled={playing}
                onPress={() =>
                  void play(form[s].prompt, {
                    purpose: 'grammar-example',
                    characterId: 'narrator',
                    allowSystemFallback: false,
                  })
                }
              >
                {'Escuchar consigna · ' + names[s]}
              </Button>
              {s === 'writing' && (
                <Field
                  label="Informe para el equipo"
                  value={draft.writing}
                  change={(writing) => save({ ...draft, writing })}
                  max={6000}
                />
              )}
              {s === 'explanation' && (
                <Field
                  label="Notas para hablar (opcionales)"
                  value={draft.plan}
                  change={(plan) => save({ ...draft, plan })}
                  max={1200}
                />
              )}
              {assist(s)}
            </View>
          ))}
          <Label>
            {pending
              ? 'Guardando…'
              : error
                ? 'No se pudo confirmar el guardado.'
                : 'Borrador guardado en este dispositivo.'}
          </Label>
          <Label>
            Al entregar se cierran las respuestas. Lo que dejes en blanco queda pendiente.
          </Label>
          <Button
            disabled={blocked}
            onPress={() => void send({ action: 'seal', token: active.token, response: draft })}
          >
            Entregar y pasar a la conversación
          </Button>
          <Button
            disabled={blocked}
            variant="secondary"
            onPress={async () => {
              if (await send({ action: 'save', token: active.token, response: draft }))
                setView(undefined);
            }}
          >
            Guardar y pausar
          </Button>
        </>
      ) : (
        <>
          <Label>Entrega cerrada · {active.response.writing || 'Sin informe'}</Label>
          <Heading>4 · Recomendación oral</Heading>
          <Label>{form.explanation.prompt}</Label>
          <Label>
            Habla unos dos minutos con quien observa. Puedes hacer pausas. No se usa el micrófono.
          </Label>
          {!!draft.plan && <Label>{draft.plan}</Label>}
          <Heading>5 · Conversación y mediación</Heading>
          <Label>{form.interaction.prompt}</Label>
          {active.proposedAt === undefined ? (
            <Button
              disabled={busy}
              onPress={() => void send({ action: 'proposal', token: active.token })}
            >
              Ya presenté mi propuesta inicial
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                disabled={busy}
                onPress={async () => {
                  if (
                    !role &&
                    (await send({ action: 'partner', token: active.token }))?.active?.partnerAt !==
                      undefined
                  )
                    setRole(true);
                  else setRole(false);
                }}
              >
                {role ? 'Ocultar instrucciones privadas' : 'Vista privada de la otra persona'}
              </Button>
              {role && (
                <JournalLeaf style={stack}>
                  <Heading>Solo para tu interlocutor</Heading>
                  <Label>{form.partner}</Label>
                </JournalLeaf>
              )}
              {!role && !solo && (
                <Button
                  variant="ghost"
                  disabled={busy}
                  onPress={async () => {
                    if (await send({ action: 'assist', token: active.token, skill: 'interaction' }))
                      setSolo(true);
                  }}
                >
                  Ensayar a solas · interacción pendiente
                </Button>
              )}
              {solo && <Label>Practica ambos papeles. {form.partner}</Label>}
            </>
          )}
          {!role && (
            <>
              <Button variant="secondary" disabled={busy} onPress={() => setReview(!review)}>
                {review ? 'Cerrar rúbrica' : 'Abrir rúbrica para quien evalúa'}
              </Button>
              {review ? (
                <Reviewer
                  form={form}
                  active={active}
                  busy={busy}
                  submit={(review) => void send({ action: 'finish', token: active.token, review })}
                />
              ) : (
                <Button
                  variant="ghost"
                  disabled={busy}
                  onPress={() => void send({ action: 'finish', token: active.token })}
                >
                  Finalizar sin evaluación externa
                </Button>
              )}
            </>
          )}
          <Label>
            Puedes volver más tarde antes de finalizar. Solo se guarda la rúbrica al confirmar. Al
            finalizar, lo que no se haya observado quedará pendiente.
          </Label>
        </>
      )}
      {deletion(active.token)}
    </View>
  );
  return (
    <JournalLeaf kind="notebook" style={stack} testID="b2-exit">
      <Heading>Evaluación interna B2</Heading>
      <Label>
        Esta evaluación es orientativa y no equivale a una certificación oficial del MCER.
      </Label>
      {!!error && <ErrorCard message={error} />}
      {!view ? (
        <Button variant="secondary" loading={busy} onPress={() => void send()}>
          Ver mi evaluación B2
        </Button>
      ) : (
        panel || (
          <>
            <Label>
              Defiende una decisión fuera del viaje. Escucha un informe, compara dos documentos,
              escribe y adapta un texto, presenta tu propuesta y negocia un cambio. Sin reloj.
              Puedes pausar y repetir el audio. Declara las ayudas. Solo la habilidad afectada pasa
              a práctica.
            </Label>
            <Label>
              Meta provisional por versión. Escucha y lectura requieren 4 de 5, con el dato crítico
              de cada una. Las otras tres habilidades requieren observación independiente y al menos
              2 de 3 en cada criterio. No se combinan versiones. No se otorga crédito por XP ni por
              ensayar.
            </Label>
            <Label>
              El trabajo y las observaciones quedan en este dispositivo y en tus copias de seguridad
              privadas. No se graba ni se envía audio. Sin una persona capacitada puedes practicar y
              dejar tareas pendientes.
            </Label>
            <Label>
              Enseñanza de la Antártida · {view.taught} de 6 misiones. La enseñanza y los sellos del
              mapa se registran por separado.
            </Label>
            {!view.prepared && (
              <Label>
                Completa la enseñanza de las seis misiones en la aventura o en Estudio para empezar.
              </Label>
            )}
            {view.results.map((a, i) => (
              <JournalLeaf key={a.token} style={stack} testID={'b2-result-' + i}>
                <Heading>
                  {i === 0 ? 'Primera versión' : 'Versión alternativa'} ·{' '}
                  {new Date(a.finishedAt).toLocaleDateString('es-419')}
                </Heading>
                {a.met && <Label>Objetivo interno alcanzado en las cinco habilidades</Label>}
                {a.deletedAt !== undefined && <Label>Trabajo eliminado. Versión utilizada.</Label>}
                {b2Skills.map((s) => (
                  <View key={s} style={{ gap: 6 }}>
                    <Label>
                      {names[s]} · {status[a.skills[s]]}
                      {a.assisted.includes(s) ? ' · Con apoyo' : ''}
                      {(s === 'listening' || s === 'reading') && a.skills[s] !== 'pending'
                        ? ' · ' + a.counts[s] + '/5'
                        : ''}
                    </Label>
                    {a.skills[s] === 'practice' &&
                      (s === 'listening' || s === 'reading') &&
                      a.counts[s] === 4 && <Label>Faltó el dato crítico.</Label>}
                    {s !== 'listening' && s !== 'reading' && a.review?.[s] && (
                      <Label>
                        {rows[s]
                          .map((label, j) => label + ' ' + a.review![s]!.scores[j])
                          .join(' · ')}
                        {'. '}
                        {a.review[s]!.sample}
                      </Label>
                    )}
                    {a.skills[s] !== 'met' && <Label>{repair[s]}</Label>}
                    {last?.token === a.token && view.needs.includes(s) && (
                      <Button
                        variant="secondary"
                        disabled={busy}
                        onPress={() => void send({ action: 'practice', skill: s, token: a.token })}
                      >
                        {'Ya practiqué · ' + names[s]}
                      </Button>
                    )}
                  </View>
                ))}
                {a.deletedAt === undefined && deletion(a.token)}
              </JournalLeaf>
            ))}
            {view.exhausted ? (
              <Label>
                Ya conoces las dos versiones. Continúa en Estudio. Las habilidades pendientes siguen
                visibles.
              </Label>
            ) : view.canStart ? (
              <Button disabled={busy} onPress={() => void send({ action: 'start' })}>
                {last ? 'Empezar la versión alternativa' : 'Empezar la evaluación B2'}
              </Button>
            ) : (
              view.due && (
                <Label>
                  Practica cada habilidad pendiente. La otra versión se habilita después de siete
                  días, a partir del {new Date(view.due).toLocaleString('es-419')}.
                </Label>
              )
            )}
            <Button variant="ghost" onPress={() => setView(undefined)}>
              Cerrar evaluación
            </Button>
          </>
        )
      )}
    </JournalLeaf>
  );
}
