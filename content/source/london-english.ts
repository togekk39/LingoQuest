import { clockLabel } from '@lingoquest/contracts';
import type { TransportDefinition } from '@lingoquest/course-pack';
import type { Frame, Item } from './london-activities';

const train = 555,
  restoration = 580,
  deadline = 585;
function leg(route: 'bus' | 'walk', departure: number, arrival: number) {
  return { route, departure: clockLabel(departure), arrival: clockLabel(arrival) };
}
const bus = leg('bus', 560, 575),
  walk = leg('walk', 555, 580);
export const transport: TransportDefinition = {
  train: clockLabel(train),
  estimate: clockLabel(restoration),
  deadline: clockLabel(deadline),
  platform: 1,
  plans: [
    {
      primary: bus,
      backup: walk,
      trigger: 'bus-full',
      checkAt: walk.departure,
      call: 'on-arrival',
    },
    {
      primary: walk,
      backup: bus,
      trigger: 'path-closed',
      checkAt: walk.departure,
      call: 'on-arrival',
    },
  ],
  exit: 4,
  lift: 'working',
};
export const framed = (prompt: string, times: number[], ...frames: Frame[]): Item => ({
  prompt,
  times: [...new Set(times)],
  frames,
  answers: frames.map((frame) => frame.map((variants) => variants[0]).join(' ')),
});
export const indirect = (...clauses: string[]) =>
  clauses.flatMap((clause) =>
    ['Could you tell me', 'Do you know', 'Could you confirm', 'Can you tell me'].map(
      (start) => start + ' ' + clause + '?',
    ),
  );
export const ask = [
  indirect(
    'which exit leads to the bus stop',
    'which exit we need for the bus',
    'where the bus leaves from',
    'where the bus stop is',
    'which exit we should use for the bus',
    'which exit the bus leaves from',
  ),
  indirect(
    'whether the lift is working',
    'if the lift is working',
    'whether the lift works',
    'if the lift works',
    'if the lift is open',
    'whether the lift is open',
  ),
  indirect('when the bus leaves', 'what time the bus leaves'),
];
export const direct = [
  'Which exit leads to the bus stop?',
  'Where is the bus stop?',
  'Is the lift working?',
  'Does the lift work?',
  ...indirect('which exit to use for the bus', 'which exit to take for the bus'),
  'Which exit should we use for the bus?',
  'Which exit do we need for the bus?',
  'Which exit does the bus leave from?',
  'Where does the bus leave from?',
  'What time does the bus leave?',
  'When does the bus leave?',
];
export function timetable(vehicle: string, time: number) {
  return ['leaves', 'departs'].flatMap((v) =>
    ['The ', 'The next '].map(
      (article) => article + vehicle + ' ' + v + ' at ' + clockLabel(time) + '.',
    ),
  );
}
export function passive(from: string, to: string, platform: number): Item {
  const section = 'between ' + from + ' and ' + to;
  return {
    prompt:
      'Avisa a un pasajero. Se suspendió el servicio de metro entre ' +
      from +
      ' y ' +
      to +
      '. Indica en pasiva el tramo y pídele salir del andén ' +
      platform +
      '.',
    answers: ['The service', 'The Tube', 'Tube service', 'The Tube service', 'Service'].flatMap(
      (subject) =>
        ['Leave', 'Please leave'].map(
          (action) =>
            subject + ' is suspended ' + section + '. ' + action + ' platform ' + platform + '.',
        ),
    ),
    alternative: [
      'They have suspended the service ' + section + '. Leave platform ' + platform + '.',
      'No service ' + section + '. Leave platform ' + platform + '.',
      'A signal fault has stopped trains ' + section + '. Leave platform ' + platform + '.',
    ],
    wrong: 'The service is suspended ' + section + '. Leave platform ' + (platform + 1) + '.',
  };
}
type Leg = typeof bus;
function action(route: Leg['route']) {
  return route === 'bus' ? ['take the bus', 'catch the bus'] : ['walk', 'go on foot'];
}
function arrival(route: Leg, departure: boolean) {
  return action(route.route).flatMap((verb) =>
    ['arrive', 'get there'].map(
      (arrive) =>
        'We will ' +
        verb +
        (departure ? ' at ' + route.departure : '') +
        ' and ' +
        arrive +
        ' at ' +
        route.arrival +
        '.',
    ),
  );
}
export function choose(): Item[] {
  return [
    framed(
      'Envía tu plan a Ellis con We will. Escoge una opción que cumpla el registro. Incluye el medio, la hora de salida y la de llegada con at. El camino abre a las 09:15 y toma 25 minutos. El bus sale a las 09:20, tarda 10 minutos y faltan 5 a pie. Registro hasta las 09:45.',
      [555, 560, 575, 580],
      [arrival(bus, true)],
      [arrival(walk, true)],
    ),
    ...(
      [
        ['walk', 495, 515],
        ['bus', 610, 625],
        ['walk', 860, 885],
      ] as const
    ).map(([mode, d, a]) =>
      framed(
        'Escribe a tu grupo con We will. Van ' +
          (mode === 'bus' ? 'en bus' : 'a pie') +
          '. Salida ' +
          clockLabel(d) +
          ', llegada ' +
          clockLabel(a) +
          '. Incluye ambas horas.',
        [d, a],
        [arrival(leg(mode, d, a), true)],
      ),
    ),
  ];
}
function condition(plan: Leg, backup: Leg, withTime: boolean) {
  const trigger = plan.route === 'bus' ? 'the bus is full' : 'the path is closed';
  return action(backup.route).flatMap((verb) => {
    const result = 'we will ' + verb + (withTime ? ' and arrive at ' + backup.arrival : '');
    return ['If ' + trigger + ', ' + result + '.', 'W' + result.slice(1) + ' if ' + trigger + '.'];
  });
}
const call = [
  'When we arrive, we will call the office.',
  'We will call the office when we arrive.',
  'When we get there, we will call the office.',
  'We will call the office when we get there.',
];
const changeFrame = (a: Leg, b: Leg): Frame => [arrival(a, false), condition(a, b, true), call];
const messageFrame = (a: Leg, b: Leg, original: number, estimate: number): Frame => [
  [
    'Hello, the Tube is suspended.',
    'The Tube is suspended.',
    'Tube service is suspended.',
    'The Tube service is suspended.',
    'The service is suspended.',
    'The train service is suspended.',
  ],
  [
    'We cannot take the train at ' + clockLabel(original) + '.',
    'So we cannot take the train at ' + clockLabel(original) + '.',
  ],
  action(a.route).flatMap((verb) => [
    'We will ' + verb + ' and expect to arrive at ' + a.arrival + '.',
    'We will ' + verb + '. We expect to arrive at ' + a.arrival + '.',
    'We will ' + verb + '. We should get there at ' + a.arrival + '.',
    'We will ' + verb + ' and expect to get there at ' + a.arrival + '.',
    'We will ' + verb + ' and should arrive at ' + a.arrival + '.',
  ]),
  condition(a, b, false),
  [
    'The train may run at ' + clockLabel(estimate) + '.',
    'The train may leave at ' + clockLabel(estimate) + '.',
    'The train time is only an estimate.',
    'The train time is not confirmed.',
    'The train may run at ' + clockLabel(estimate) + ', but that time is not confirmed.',
  ],
  [...call, 'We will call you when we arrive.', 'When we arrive, we will call you.'],
];
export function plans(final: boolean): Item[] {
  const prompt = final
    ? 'Escribe a la oficina de entrevistas en inglés. Usa este orden para el envío guiado por datos. 1. Suspensión del metro. 2. Tren original que no podemos tomar. 3. Plan elegido y llegada prevista con expect to arrive. 4. Condición y alternativa con if. 5. Hora del tren aún incierta. 6. Llamada al llegar con when. Revisa que las horas coincidan con tu nota.'
    : 'Negocia con Ellis en tres oraciones. 1. We will, plan original y llegada. 2. If, riesgo que lo impediría, alternativa y su llegada. 3. When y llamada a la oficina al llegar. A las 09:15 se sabrá si el bus está lleno o el camino está cerrado. Bus → 09:35. A pie → 09:40.';
  const frame = (a: Leg, b: Leg, t: number, e: number) =>
    final ? messageFrame(a, b, t, e) : changeFrame(a, b);
  return [
    framed(
      prompt,
      [train, 575, 580],
      ...transport.plans.map((p) => frame(p.primary, p.backup, train, restoration)),
    ),
    ...(
      [
        ['walk', 490, 520, 515, 530],
        ['bus', 605, 625, 635, 645],
        ['walk', 845, 885, 875, 895],
      ] as const
    ).map(([route, t, a, b, e]) => {
      const primary = leg(route, t, a),
        backup = leg(route === 'bus' ? 'walk' : 'bus', t, b);
      return framed(
        (final
          ? 'Escribe al equipo sobre el metro suspendido y el tren perdido de las ' +
            clockLabel(t) +
            '. '
          : 'Negocia con tu grupo. ') +
          (route === 'bus'
            ? 'Plan A en bus. Si está lleno, irán a pie.'
            : 'Plan A a pie. Si el camino está cerrado, irán en bus.') +
          ' Llegada A ' +
          clockLabel(a) +
          (final
            ? '. Usa expect to arrive. Indica la condición y el plan B. El tren podría circular a las ' +
              clockLabel(e) +
              '.'
            : '. Indica la condición y la llegada B ' + clockLabel(b) + '.') +
          ' Cierra con la llamada a la oficina al llegar.',
        [t, a, b, e],
        frame(primary, backup, t, e),
      );
    }),
  ];
}
export function checkBack(exit: number, working: boolean): Item {
  const state = working ? 'working' : 'closed';
  const parts = ['we use', 'we need to use', 'we should use'].map(
    (v) => v + ' Exit ' + exit + ' and the lift is ' + state + '.',
  );
  return {
    prompt:
      'Repite la salida y el estado del ascensor con So, if I understand correctly.' +
      (exit === transport.exit
        ? ' Usa lo que te dijo Robin.'
        : ' Salida ' + exit + '. Ascensor ' + (working ? 'en funcionamiento.' : 'cerrado.')),
    answers: ['So, if I understand correctly, ', 'If I understand correctly, '].flatMap((start) =>
      parts.map((part) => start + part),
    ),
    wrong:
      'So, if I understand correctly, we use Exit ' +
      (exit + 1) +
      ' and the lift is ' +
      state +
      '.',
  };
}
