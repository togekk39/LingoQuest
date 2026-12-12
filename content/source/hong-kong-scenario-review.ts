import { routeAnswers } from './hong-kong-scenarios';

const experience = (who: 'sam' | 'luz', inquiryOrder: readonly ('sam' | 'luz')[]) => {
  const passenger = who === 'sam' ? 0 : 1;
  return [
    ...inquiryOrder.map((personId) => ({
      missionId: 'hong-kong-arrival',
      stepId: 'hong-kong-ask-needs',
      input: 'What do you need?',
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
      input: routeAnswers.recommend[passenger].expected[passenger],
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
      input: routeAnswers[intent][passenger].expected[index ? passenger : 0],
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
