import { routeAnswers } from './hong-kong-scenarios';

const samVariants: Readonly<Record<string, string>> = {
  'ask-needs': 'What matters most to you: time, cost, or step-free access?',
  recommend: 'I recommend the MTR because it is the fastest and has step-free access.',
  'send-update':
    "We'll take the Star Ferry to the South Entrance because the elevator is out of service. We'll arrive at 10:20.",
};

const experience = (who: 'sam' | 'luz', inquiryOrder: readonly ('sam' | 'luz')[]) => {
  const passenger = who === 'sam' ? 0 : 1;
  const response = (step: string, fallback: string) =>
    (who === 'sam' ? samVariants[step] : undefined) ?? fallback;
  return [
    ...inquiryOrder.map((personId) => ({
      missionId: 'hong-kong-arrival',
      stepId: 'hong-kong-ask-needs',
      input: response('ask-needs', 'What do you need?'),
      personId,
    })),
    {
      missionId: 'hong-kong-best-route',
      stepId: 'hong-kong-choose-traveler',
      input: routeAnswers['choose-traveler'][passenger].expected[0],
    },
    {
      missionId: 'hong-kong-best-route',
      stepId: 'hong-kong-recommend',
      input: response('recommend', routeAnswers.recommend[passenger].expected[passenger]),
    },
    ...(
      [
        ['propose', 'propose'],
        ['directions', 'give-directions'],
        ['confirm', 'confirm-route'],
        ['notify', 'send-update'],
      ] as const
    ).map(([intent, step], index) => ({
      missionId: 'hong-kong-route-change',
      stepId: `hong-kong-${step}`,
      input: response(step, routeAnswers[intent][passenger].expected[index ? passenger : 0]),
    })),
  ];
};

export const hongKongScenarioPaths = [
  {
    travelerId: 'sam',
    originalRouteId: 'mtr',
    revisedRouteId: 'ferry',
    arrival: 620,
    steps: experience('sam', ['sam', 'luz']),
  },
  {
    travelerId: 'luz',
    originalRouteId: 'taxi',
    revisedRouteId: 'taxi',
    arrival: 622,
    steps: experience('luz', ['luz', 'sam']),
  },
] as const;
