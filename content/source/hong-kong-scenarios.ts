import type { RouteScenarioDefinition, RouteScenarioTurn } from '@lingoquest/course-pack';
import { hongKongWritingTargets } from './hong-kong-assessments';
import { hkForms as f } from './hong-kong-lessons';

export const hongKongLine = (en: string, es: string) => ({ en, es });

const travelers: RouteScenarioDefinition['travelers'] = [
  {
    id: 'sam',
    name: 'Sam',
    budget: 18,
    deadline: 622,
    bags: 1,
    stepFree: true,
    priority: 'time',
    needs: hongKongLine(
      'I need step-free access and the fastest route I can afford. My budget is eighteen Hong Kong dollars. I need to arrive by ten twenty-two, and I have one bag.',
      'Necesito acceso sin escalones y la ruta más rápida que pueda pagar. Mi presupuesto es de 18 dólares de Hong Kong. Debo llegar a más tardar a las 10:22 y llevo una maleta.',
    ),
  },
  {
    id: 'luz',
    name: 'Luz',
    budget: 65,
    deadline: 625,
    bags: 2,
    stepFree: true,
    priority: 'bags',
    needs: hongKongLine(
      'I need step-free access and room for two bags. I can spend sixty-five Hong Kong dollars. I need to arrive by ten twenty-five.',
      'Necesito acceso sin escalones y espacio para dos maletas. Puedo gastar 65 dólares de Hong Kong. Debo llegar a más tardar a las 10:25.',
    ),
  },
];
const routes: RouteScenarioDefinition['routes'] = [
  {
    id: 'mtr',
    name: hongKongLine('MTR', 'MTR'),
    label: 'MTR',
    fare: 12,
    duration: 10,
    distance: 5,
    bags: 1,
    entrance: 'north',
    stepFree: true,
  },
  {
    id: 'ferry',
    name: hongKongLine('Star Ferry', 'Star Ferry'),
    label: 'Star Ferry',
    fare: 5,
    duration: 20,
    distance: 3,
    bags: 1,
    entrance: 'south',
    stepFree: true,
    directions: hongKongLine(
      'Ticket booth: waterfront path on the left. Waterfront path: ramp to the South Entrance.',
      'Taquilla: camino junto al agua a la izquierda. Camino junto al agua: rampa a la entrada sur.',
    ),
  },
  {
    id: 'taxi',
    name: hongKongLine('Taxi', 'Taxi'),
    label: 'Taxi',
    fare: 60,
    duration: 15,
    distance: 6,
    bags: 2,
    entrance: 'north',
    stepFree: true,
    revised: { duration: 22, entrance: 'south', stepFree: true },
    directions: hongKongLine(
      'South taxi stop: marked crosswalk ahead. Across the street: ramp to the South Entrance.',
      'Parada sur de taxis: cruce peatonal al frente. Al otro lado de la calle: rampa a la entrada sur.',
    ),
  },
];
const base: RouteScenarioDefinition = {
  kind: 'route',
  id: 'hong-kong-arrival',
  title: hongKongLine('Victoria Harbour route notebook', 'Libreta de rutas del puerto Victoria'),
  start: 'Kowloon',
  destination: 'Centro del intercambio · Central',
  speaker: 'Mei',
  departure: 600,
  travelers,
  routes,
};

export const hongKongNeeds = base;
const reasons = {
  mtr: hongKongLine(
    'It is the fastest and has step-free access.',
    'Es la ruta más rápida y tiene acceso sin escalones.',
  ),
  taxi: hongKongLine(
    'It has room for two bags and step-free access.',
    'Tiene espacio para dos maletas y acceso sin escalones.',
  ),
  changed: hongKongLine(
    'The North Entrance elevator is out of service.',
    'El elevador de la entrada norte está fuera de servicio.',
  ),
};
export const hongKongRanking: RouteScenarioDefinition = {
  ...base,
  id: 'hong-kong-best-route',
  carryFrom: hongKongNeeds.id,
  snapshot: { known: ['sam', 'luz'] },
};
export const hongKongDisruption: RouteScenarioDefinition = {
  ...base,
  id: 'hong-kong-route-change',
  carryFrom: hongKongRanking.id,
  announcement: {
    id: 'north-elevator-closed',
    entrance: 'north',
    message: hongKongLine(
      'The elevator at the North Entrance is out of service. The South Entrance has a ramp.',
      'El elevador de la entrada norte está fuera de servicio. La entrada sur tiene una rampa.',
    ),
  },
  snapshot: {
    known: ['sam', 'luz'],
    original: { travelerId: 'sam', routeId: 'mtr', reason: reasons.mtr },
  },
};

type Cases = RouteScenarioTurn['answers'];
const withReasons = (recommendations: string[], reasons: string[]) =>
  recommendations.flatMap((recommendation) =>
    reasons.map((reason) => `${recommendation} because ${reason}.`),
  );
const samReasons = [
  'it is the fastest and it has step-free access',
  'it is the fastest and has step-free access',
  'it has step-free access and it is the fastest',
  'it has step-free access and is the fastest',
  'it is the fastest route and it has step-free access',
  'it is the fastest route and has step-free access',
];
const luzReasons = [
  'it has room for two bags and it has step-free access',
  'it has room for two bags and has step-free access',
  'it has room for two bags and step-free access',
  'it has step-free access and it has room for two bags',
  'it has step-free access and has room for two bags',
  'it has step-free access and room for two bags',
];
const recommendationFact = { targetId: f.routeRecommendation.id, dimension: 'writing' as const };
const recommendTargets = [...hongKongWritingTargets(f.because), recommendationFact];
const rankedRecommendTargets = [...hongKongWritingTargets(f.superlative), ...recommendTargets];
const taxiRecommendation = {
  travelerId: 'luz',
  routeId: 'taxi',
  reason: reasons.taxi,
  reply: hongKongLine(
    'For Luz, we will take a taxi. It fits both bags, has step-free access, and gets us there at ten fifteen.',
    'Para Luz tomaremos un taxi. Caben las dos maletas, hay acceso sin escalones y llegaremos a las 10:15.',
  ),
};
export const routeAnswers = {
  inquire: travelers.map(({ id: travelerId }) => ({
    travelerId,
    expected: [
      'What do you need?',
      'What do you need for the trip?',
      'What do you need for this trip?',
      'What are your travel needs?',
      'What matters most to you?',
      'What matters most to you: time, cost, or step-free access?',
      'What matters most to you for this trip?',
    ],
  })),
  'choose-traveler': travelers.map(({ id: travelerId, name }) => ({
    travelerId,
    expected: [`I'll help ${name}.`, `I would like to help ${name}.`, `Let's help ${name}.`],
    reply: hongKongLine(`Let's look at the routes for ${name}.`, `Veamos las rutas para ${name}.`),
  })),
  recommend: [
    {
      travelerId: 'sam',
      routeId: 'mtr',
      reason: reasons.mtr,
      expected: withReasons(
        [
          'I recommend the MTR',
          'For Sam, I recommend the MTR',
          'The MTR is the best option for Sam',
        ],
        samReasons,
      ),
      formErrorAnswers: withReasons(
        ['I recommend the MTR', 'For Sam, I recommend the MTR'],
        samReasons
          .slice(0, 4)
          .flatMap((reason) => [
            reason.replace('the fastest', 'the most fastest'),
            reason.replace('the fastest', 'more faster'),
          ]),
      ),
      targets: rankedRecommendTargets,
      reply: hongKongLine(
        'For Sam, we will take the MTR. It is the fastest step-free route, and we will arrive at ten ten.',
        'Para Sam tomaremos el MTR. Es la ruta más rápida sin escalones y llegaremos a las 10:10.',
      ),
    },
    {
      ...taxiRecommendation,
      expected: withReasons(
        [
          'I recommend a taxi',
          'I recommend the taxi',
          'For Luz, I recommend a taxi',
          'For Luz, I recommend the taxi',
        ],
        luzReasons,
      ),
      targets: recommendTargets,
    },
    {
      ...taxiRecommendation,
      expected: withReasons(
        ['A taxi is the best option for Luz', 'The taxi is the best option for Luz'],
        luzReasons,
      ),
      formErrorAnswers: withReasons(
        ['A taxi is the most best option for Luz', 'The taxi is the most best option for Luz'],
        luzReasons,
      ),
      targets: rankedRecommendTargets,
    },
  ],
  propose: [
    {
      routeId: 'ferry',
      expected: [
        "Let's take the Star Ferry to the South Entrance.",
        'I suggest taking the Star Ferry to the South Entrance.',
        'We can take the ferry to the South Entrance.',
      ],
      reason: reasons.changed,
      reply: hongKongLine(
        'The Star Ferry to the South Entrance works for Sam. Can you give me two directions?',
        'El Star Ferry hasta la entrada sur es una opción para Sam. ¿Puedes darme dos indicaciones?',
      ),
    },
    {
      routeId: 'taxi',
      expected: [
        "Let's take a taxi to the South Entrance.",
        'I suggest taking a taxi to the South Entrance.',
        'We can take the taxi to the South Entrance.',
      ],
      reason: reasons.changed,
      reply: hongKongLine(
        'A taxi to the South Entrance works for Luz. Can you give me two directions?',
        'Un taxi hasta la entrada sur es una opción para Luz. ¿Puedes darme dos indicaciones?',
      ),
    },
  ],
  directions: [
    {
      routeId: 'ferry',
      expected: [
        'Turn left at the ticket booth. Then follow the waterfront path to the South Entrance.',
        'Turn left at the ticket booth, then follow the waterfront path to the South Entrance.',
        'To get to the South Entrance, turn left at the ticket booth and follow the waterfront path.',
        'Turn left at the ticket booth and then follow the waterfront path to the South Entrance.',
      ],
      reply: hongKongLine(
        'Left at the ticket booth, then along the waterfront. We will use the South Entrance ramp.',
        'A la izquierda en la taquilla y luego por el camino junto al agua. Usaremos la rampa de la entrada sur.',
      ),
    },
    {
      routeId: 'taxi',
      expected: [
        'Cross at the marked crosswalk. Then take the ramp to the South Entrance.',
        'Cross at the marked crosswalk, then take the ramp to the South Entrance.',
        'To get to the South Entrance, cross at the marked crosswalk and take the ramp.',
        'Cross at the marked crosswalk and then take the ramp to the South Entrance.',
      ],
      reply: hongKongLine(
        'Use the marked crosswalk, then take the ramp to the South Entrance.',
        'Usa el cruce peatonal y luego toma la rampa hacia la entrada sur.',
      ),
    },
  ],
  confirm: [
    {
      routeId: 'ferry',
      expected: timeVariants(
        "We'll take the Star Ferry to the South Entrance and arrive at",
        '10:20',
        'ten twenty',
      ),
      reply: hongKongLine(
        "Confirmed. We'll take the Star Ferry to the South Entrance and arrive at ten twenty.",
        'Confirmado. Tomaremos el Star Ferry a la entrada sur y llegaremos a las 10:20.',
      ),
    },
    {
      routeId: 'taxi',
      expected: timeVariants(
        "We'll take a taxi to the South Entrance and arrive at",
        '10:22',
        'ten twenty-two',
      ),
      reply: hongKongLine(
        "Confirmed. We'll take a taxi to the South Entrance and arrive at ten twenty-two.",
        'Confirmado. Tomaremos un taxi a la entrada sur y llegaremos a las 10:22.',
      ),
    },
  ],
  notify: [
    {
      routeId: 'ferry',
      expected: [
        ...updates("We'll take the Star Ferry", '10:20', 'ten twenty'),
        ...updates("We'll take the Star Ferry to the South Entrance", '10:20', 'ten twenty'),
      ],
      reply: hongKongLine(
        'I got your message. Star Ferry, South Entrance, ten twenty.',
        'Recibí tu mensaje. Star Ferry, entrada sur, 10:20.',
      ),
    },
    {
      routeId: 'taxi',
      expected: updates("We'll take a taxi to the South Entrance", '10:22', 'ten twenty-two'),
      reply: hongKongLine(
        'I got your message. Taxi, South Entrance, ten twenty-two.',
        'Recibí tu mensaje. Taxi, entrada sur, 10:22.',
      ),
    },
  ],
} satisfies Record<RouteScenarioTurn['intent'], Cases>;

function timeVariants(prefix: string, clock: string, spoken: string) {
  return [clock, `${clock} a.m.`, spoken, `${spoken} in the morning`].map(
    (time) => `${prefix} ${time.replace(/\.$/, '')}.`,
  );
}

function updates(route: string, clock: string, spoken: string) {
  const reason = 'the elevator is out of service';
  return [clock, `${clock} a.m.`, spoken].flatMap((time) => {
    const arrival = time.replace(/\.$/, '');
    return [
      `${route} because ${reason}. We'll arrive at ${arrival}.`,
      `Because ${reason}, ${route.charAt(0).toLowerCase()}${route.slice(1)}. We'll arrive at ${arrival}.`,
      `${route} because ${reason}. At ${time}, we'll arrive.`,
    ];
  });
}
