import type { LearningError } from '@lingoquest/contracts';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  line,
  missionId,
  objective,
  requirements,
  unit,
  type Scene,
  type Topic,
} from './london-lessons';

export type Frame = string[][];
export type Item = {
  prompt: string;
  answers: string[];
  passage?: string;
  audio?: string;
  distractors?: [string, string];
  alternative?: string[];
  frames?: Frame[];
  times?: number[];
  wrong?: string;
};
// Each column names the only errors that can affect that dimension.
// Cada columna indica los únicos errores que pueden afectar esa dimensión.
const assessment: Record<string, { facts: LearningError[]; forms: LearningError[] }> = {
  report: { facts: ['transport_access', 'transport_fact'], forms: ['transport_passive'] },
  platform: { facts: ['transport_access'], forms: [] },
  timetable: { facts: ['transport_clock', 'transport_fact'], forms: ['transport_verb'] },
  choose: { facts: ['transport_clock', 'transport_fact'], forms: ['will_base'] },
  revise: {
    facts: ['transport_trigger', 'transport_clock', 'transport_fact'],
    forms: ['transport_link', 'will_base', 'transport_verb'],
  },
  when: { facts: ['transport_fact'], forms: ['transport_link', 'will_base', 'transport_verb'] },
  precaution: {
    facts: ['transport_trigger', 'transport_fact'],
    forms: ['transport_link', 'will_base', 'transport_verb'],
  },
  reason: { facts: ['transport_fact'], forms: ['transport_link', 'will_base', 'transport_verb'] },
  ask: {
    facts: ['transport_access', 'transport_fact'],
    forms: ['indirect_order', 'transport_verb'],
  },
  check: { facts: ['transport_access'], forms: ['transport_verb'] },
  'open-question': {
    facts: ['transport_certainty', 'transport_clock', 'transport_fact'],
    forms: ['indirect_order', 'transport_verb'],
  },
  send: {
    facts: [
      'transport_relay',
      'transport_clock',
      'transport_trigger',
      'transport_fact',
      'transport_certainty',
    ],
    forms: ['transport_link', 'will_base', 'transport_verb', 'transport_passive'],
  },
};
export const practice: TravelExerciseStep[] = [];
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice';
export function activity(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  error: LearningError,
  feedback: string,
  data: Item,
  stage: Stage = 'main',
): TravelExerciseStep {
  const { answers, audio, passage, distractors, alternative, frames, times } = data;
  const id = 'london-' + name + (stage === 'main' ? '' : '-' + stage);
  const skillId = unit(topic).forms[key].id;
  const review = stage !== 'main' && stage !== 'practice',
    guided = stage === 'guided' || stage === 'practice';
  const prompt = (review ? 'Otro caso · ' : '') + data.prompt;
  const skill = audio
    ? ('listening' as const)
    : distractors
      ? ('reading' as const)
      : ('writing' as const);
  const policy = assessment[name];
  const errors = policy ? [...policy.facts, ...policy.forms] : [error];
  const remediates = name === 'report' ? errors.filter((e) => e !== 'transport_access') : errors;
  const replacement =
    stage === 'main' &&
    ['timetable', 'choose', 'revise', 'ask', 'open-question', 'send'].includes(name);
  const transportForms = {
    ...(replacement
      ? { bus: 'replacement' as const }
      : ['timetable', 'open-question'].includes(name) && { bus: 'scheduled' as const }),
    ...(['timetable', 'ask', 'open-question'].includes(name) && { train: true as const }),
  };
  const position = (name.length + ['main', 'guided', 'confirm', 'later'].indexOf(stage)) % 3;
  const options = distractors?.slice();
  options?.splice(position, 0, answers[0]);
  const grammar = policy
    ? policy.forms.length > 0
    : !options && !['route', 'check', 'certainty', 'relay'].includes(key);
  const task = { targetId: skillId, dimension: skill };
  const form = { targetId: skillId, dimension: 'grammar_production' as const };
  return {
    id,
    type: 'exercise',
    lessonId: objective(topic),
    situation: prompt,
    hint: feedback,
    requires: requirements(scene, topic, key, [
      audio ?? '',
      passage ?? '',
      ...(!options ? [...answers, ...(alternative ?? []), ...(frames?.flat(2) ?? [])] : []),
    ]),
    targets: grammar ? [task, form] : [task],
    ...(policy && {
      errorTargets: Object.fromEntries(
        errors.map((e) => [e, [policy.forms.includes(e) ? form : task]]),
      ),
    }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && {
      reviewMissionId: missionId(scene),
      ...(!guided && { recommendUnverified: true as const }),
    }),
    exercise: {
      id,
      skillId,
      type: options ? 'meaning' : 'short_text',
      difficulty: 4,
      promptEs: prompt,
      feedbackEs: feedback,
      acceptedAnswers: answers,
      ...(!options && { transportEnglish: true as const }),
      ...(!options &&
        key !== 'confirm-info' &&
        key !== 'certainty' && { answerIntent: 'statement' as const }),
      ...(policy && { transportForms }),
      ...(times && { clockMinutes: times }),
      ...(frames && { messageFrames: frames }),
      ...(alternative && {
        communicationOnly: {
          answers: alternative,
          feedbackEs:
            'Comunicaste la idea. Para practicar la estructura indicada, vuelve a intentarlo. ' +
            feedback,
          writingOnly: true as const,
        },
      }),
      ...(passage && { passage }),
      ...(options && {
        options: options.map((text, i) => ({ id: String(i), text })),
        correctOptionId: String(position),
        optionsLanguage: 'es' as const,
      }),
      learning: {
        conceptId: skillId,
        contextId: 'london.' + id.slice(7),
        skill,
        evidence: stage === 'later' ? 'transfer' : options ? 'understanding' : 'production',
        errors,
        ...(review && { remediates }),
        ...(guided && { guided: true as const }),
        ...(data.wrong && { errorAnswers: { [error]: [data.wrong] } }),
        ...(options && {
          optionErrors: Object.fromEntries(
            options.flatMap((_, i) => (i === position ? [] : [[String(i), error]])),
          ),
        }),
      },
    },
  };
}
export function series(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  error: LearningError,
  feedback: string,
  items: Item[],
) {
  if (items.length !== 4) throw Error(name);
  const make = (data: Item, i: number) =>
    activity(
      scene,
      topic,
      key,
      name,
      error,
      feedback,
      data,
      (['main', 'guided', 'confirm', 'later'] as const)[i],
    );
  const [first, ...variants] = items.map(make);
  practice.push(...variants);
  return first;
}
type Reading = [string, string, string, string];
function meaning(
  scene: Scene,
  topic: Topic,
  name: string,
  mode: 'read' | 'listen',
  error: LearningError,
  prompt: string,
  feedback: string,
  rows: Reading[],
) {
  return series(
    scene,
    topic,
    topic,
    name + '-' + mode,
    error,
    feedback,
    rows.map(([source, right, a, b]) => ({
      prompt,
      answers: [right],
      distractors: [a, b],
      ...(mode === 'read' ? { passage: source } : { audio: source }),
    })),
  );
}
export function oral(topic: Topic, name: string, text: string, phrase: string): TravelStep {
  return {
    type: 'speak',
    id: 'london-' + name + '-speak',
    text,
    phrase,
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: objective(topic),
      contextId: 'london.' + name + '.oral',
      skill: 'speaking',
      evidence: 'production',
      guided: true,
    },
  };
}
export const talk = (
  id: string,
  speaker: string,
  text: string,
  en: string,
  es: string,
): TravelStep => ({ id: 'london-' + id, type: 'dialogue', speaker, text, line: line(en, es) });

export const alertListen = meaning(
  'alert',
  'notices',
  'alert',
  'listen',
  'transport_fact',
  '¿Qué ocurrió, en qué tramo y qué hay que hacer ahora? Distingue la previsión de una garantía.',
  'Relaciona la causa con el tramo sin servicio. May expresa posibilidad. Atiende a la última instrucción.',
  [
    [
      'This is a service update for passengers on the Central line. A signal fault has stopped trains between Holborn and Bank. The first train may run at nine forty. This is an estimate, not a promise. For now, please leave platform one and follow the signs to the replacement bus.',
      'Falla de señal entre Holborn y Bank. Sal del andén 1 y sigue los letreros del bus. Las 9:40 son tentativas.',
      'Falla de señal entre Holborn y Bank. Espera en el andén 1 el tren confirmado de las 9:40.',
      'Falla de señal entre Bank y Liverpool Street. Sal del andén 1 y busca el bus.',
    ],
    [
      'A signal fault has stopped trains between Bank and Liverpool Street. The service may run at nine thirty. For now, please leave platform five and use the north exit.',
      'Falla entre Bank y Liverpool Street. Sal del andén 5 por el norte. Las 9:30 son tentativas.',
      'Falla entre Bank y Liverpool Street. Espera en el andén 5 hasta las 9:30.',
      'Falla entre Holborn y Bank. Sal del andén 5 por el norte.',
    ],
    [
      'The station at Holborn is closed because of a signal fault. No service between Holborn and Oxford Circus. Trains may run at ten. Please follow the signs to the west entrance for the replacement bus.',
      'Falla entre Holborn y Oxford Circus. Busca el bus al oeste. Las diez son una posibilidad.',
      'Falla entre Holborn y Oxford Circus. Hay tren confirmado a las diez.',
      'Falla entre Holborn y Bank. Busca el bus al oeste.',
    ],
    [
      'This is a service update. A signal fault has stopped trains between Oxford Circus and Bond Street. No service until nine fifty. The first train may run at ten. Please leave platform six and use the east exit.',
      'Falla entre Oxford Circus y Bond Street. Sal del andén 6 hacia el este. El tren podría salir a las diez.',
      'Falla entre Oxford Circus y Bond Street. Se garantiza la salida a las 9:50.',
      'Falla entre Holborn y Bank. Usa la salida este del andén 6.',
    ],
  ],
);
export const routeRead = meaning(
  'routes',
  'notices',
  'routes',
  'read',
  'transport_clock',
  'Compara todas las fuentes. ¿Qué opciones permiten llegar a tiempo al registro?',
  'Suma los minutos de cada tramo hasta la oficina. El correo fija el límite y el aviso reemplaza el horario.',
  [
    [
      '09:10 · Normal timetable. Holborn to Bank at 09:15. Ride for five minutes and walk for five minutes.\n09:10 · Update. No service until at least 09:40. The first train may run later.\nReplacement service. Wait ten minutes, ride for ten minutes and walk for five minutes.\nOn foot. The path opens at 09:15. Walk for twenty-five minutes.\nOffice email. Please check in by 09:45 for your interview at 10:00.',
      'Bus a las 9:20 o a pie a las 9:15. Las dos rutas cumplen con el registro.',
      'Bus a las 9:20 o tren a las 9:40. El registro termina a las diez.',
      'Solo el bus a las 9:20. El camino abre a las 9:25.',
    ],
    [
      '08:10 · Timetable. Train at 08:15. Update. No service until 09:00. Replacement bus at 08:20. Ride for ten minutes and walk for five minutes. On foot, walk for thirty minutes. Office email. Check in by 08:35.',
      'Solo el bus llega al límite de las 8:35.',
      'Solo a pie a las 8:40.',
      'El tren de las 8:15 o el bus.',
    ],
    [
      '10:00 · Normal timetable. Train at 10:05. Update. No service until 11:00. Bus at 10:20. Ride for ten minutes and walk for five minutes. Walk for twenty minutes from 10:00. Office email. Check in by 10:30.',
      'Solo a pie, llegada 10:20.',
      'Solo el bus, llegada 10:30.',
      'Bus y tren, llegada antes de las 10:30.',
    ],
    [
      '14:00 · Timetable. The train leaves at 14:20. Ride for five minutes and walk for five minutes. Update. No replacement service. The path opens at 14:15. Walk for twenty minutes. Office email. Check in by 14:30.',
      'Solo el tren, llegada 14:30.',
      'Solo a pie, llegada 14:15.',
      'Solo el bus de reemplazo, llegada 14:20.',
    ],
  ],
);
export const backupListen = meaning(
  'backup',
  'conditions',
  'backup',
  'listen',
  'transport_trigger',
  'Escucha la nota completa. ¿Qué activa cada alternativa y qué hace el grupo en ambos casos?',
  'Une cada if con su acción y busca la indicación final que no depende del transporte.',
  [
    [
      'Here is the plan for today. The office opens at nine. Check the signs before you leave. If the bus is full, walk. If the path is closed, take the replacement bus. Either way, call the office when you arrive.',
      'Bus lleno → caminar. Camino cerrado → bus. Llamar al llegar.',
      'Bus lleno → taxi. Camino cerrado → bus. Llamar al salir.',
      'Bus lleno → esperar. Camino cerrado → caminar. Llamar al llegar.',
    ],
    [
      'The office opens at ten. If the bus is late, take a taxi. If the train is full, take the bus. Either way, call me when you arrive.',
      'Bus tarde → taxi. Tren lleno → bus. Llamar al llegar.',
      'Bus tarde → caminar. Tren lleno → taxi. Llamar al llegar.',
      'Bus tarde → taxi. Tren lleno → bus. Llamar al salir.',
    ],
    [
      'Check the signs before you leave. If the train is delayed, walk. If the path is closed, take a taxi. Either way, call me when you leave.',
      'Tren demorado → caminar. Camino cerrado → taxi. Llamar al salir.',
      'Tren demorado → caminar. Camino cerrado → taxi. Llamar al llegar.',
      'Tren demorado → bus. Camino cerrado → taxi. Llamar al salir.',
    ],
    [
      'The office opens at noon. If the train is full, take a taxi. If the bus is late, walk. Either way, check the signs before you leave.',
      'Tren lleno → taxi. Bus tarde → caminar. Ver los letreros antes de salir.',
      'Tren lleno → caminar. Bus tarde → taxi. Ver letreros al llegar.',
      'Tren lleno → taxi. Bus tarde → caminar. Llamar a mediodía.',
    ],
  ],
);
export const backupRead = meaning(
  'backup',
  'conditions',
  'backup',
  'read',
  'transport_link',
  '¿Qué es seguro y qué depende de una condición?',
  'Separa lo previsto de la posibilidad. In case introduce una precaución y because da el motivo.',
  [
    [
      'The bus leaves at 09:20. Check the signs at 09:15. The path may be closed. If the path is closed, take the bus. Keep the map in case you need it.',
      'La salida está programada. El cierre es posible y conviene guardar el mapa desde ahora.',
      'El camino ya cerró y el bus se canceló.',
      'El bus solo sale si cierran el camino.',
    ],
    [
      'The office opens at 10:00. If the bus is late, take a taxi. Leave early in case the train is full.',
      'La oficina abre a las diez. El taxi depende del retraso.',
      'El bus ya lleva demora.',
      'La oficina solo abre si el tren está lleno.',
    ],
    [
      'The train is delayed. We will walk because the train is late. When we arrive, we will call the office.',
      'La demora ya ocurrió. Se espera llamar al llegar.',
      'La demora aún es hipotética.',
      'La llamada depende de otro atraso.',
    ],
    [
      'The office opens at 14:20. Take a map in case the path is closed. If the train is late, take the bus.',
      'Guardar el mapa es preventivo y el bus depende de la demora.',
      'El camino ya se cerró y se perdió el tren.',
      'El bus sale a las 14:20 y el camino está abierto.',
    ],
  ],
);
export const deskRead = meaning(
  'desk',
  'confirm-info',
  'desk',
  'read',
  'transport_access',
  'Cruza las dos fuentes. ¿Qué salida del servicio sigue vigente y por dónde se puede entrar?',
  'Un cambio de acceso no modifica por sí solo la hora de salida. Aplica el aviso más reciente a cada dato.',
  [
    [
      '09:00 · Station notice. The replacement bus leaves at 09:20. Use the south entrance.\n09:12 · New update. The south entrance is closed. Use the north entrance for access. The departure time is confirmed.',
      'Bus 9:20. Entrar por el norte.',
      'Bus 9:12. Entrar por el norte.',
      'Bus 9:20. Entrar por el sur.',
    ],
    [
      '08:00 · Bus at 08:25. Use the north entrance.\n08:10 · The north entrance is closed. The south entrance is open. The departure time is confirmed.',
      'Bus 8:25. Entrada sur.',
      'Bus 8:10. Entrada sur.',
      'Bus 8:25. Entrada norte.',
    ],
    [
      '10:00 · Train at 10:30. Use the south entrance.\n10:10 · New departure at 10:45. The north entrance is closed.',
      'Tren 10:45. Entrada sur.',
      'Tren 10:30. Entrada sur.',
      'Tren 10:45. Entrada norte.',
    ],
    [
      '14:00 · Bus at 14:20. Use the north entrance.\n14:05 · The north entrance is open. The bus leaves at 14:35.',
      'Bus 14:35. Entrada norte.',
      'Bus 14:20. Entrada norte.',
      'Bus 14:35. Entrada sur.',
    ],
  ],
);
export const deskListen = meaning(
  'desk',
  'confirm-info',
  'desk',
  'listen',
  'transport_certainty',
  '¿Qué confirmó el personal en la llamada y qué sigue pendiente?',
  'Escucha qué dato sigue a confirm y cuál se presenta como estimate.',
  [
    [
      'Hello, this is the travel desk. I can confirm the replacement bus leaves at nine twenty. The sign says the train leaves at nine forty, but that is only an estimate. As far as I know, the connection is still uncertain.',
      'El bus sale a las 9:20. El tren de las 9:40 y la conexión siguen sin confirmarse.',
      'El tren sale seguro a las 9:40 y el bus es tentativo.',
      'El bus y la conexión están confirmados a las 9:20.',
    ],
    [
      'This is the travel desk. The sign says ten. I can confirm the train leaves at ten, but the bus time is only an estimate.',
      'Se confirma el tren de las diez. El horario del bus es tentativo.',
      'Se confirma el bus de las diez.',
      'Ambas salidas están confirmadas.',
    ],
    [
      'Hello, I can confirm the south entrance is open. The sign says the bus leaves at noon. As far as I know, that time is still uncertain.',
      'La entrada sur está abierta. El bus de mediodía no está confirmado.',
      'La entrada sur está cerrada. El bus está confirmado.',
      'Se confirma la entrada norte y el bus.',
    ],
    [
      'Hello, this is the travel desk. I can confirm the connection at nine thirty. The sign says the lift is working, but that is still uncertain.',
      'La conexión de las 9:30 está confirmada. Falta confirmar el ascensor.',
      'El ascensor funciona y se canceló la conexión.',
      'La conexión es tentativa y el ascensor funciona.',
    ],
  ],
);
