type Recommendation = {
  traveler: string;
  transport: 'taxi' | 'ferry' | 'MTR';
  articles: readonly ('a' | 'the')[];
  allowImplicitTraveler: boolean;
  reasons: 'bags-and-access' | 'speed-and-access';
  form: 'recommend' | 'best';
};

const speedReasons = [
  'it is the fastest and it has step-free access',
  'it is the fastest and has step-free access',
  'it has step-free access and it is the fastest',
  'it has step-free access and is the fastest',
  'it is the fastest route and it has step-free access',
  'it is the fastest route and has step-free access',
];

const bagReasons = [
  ['room for two bags', 'step-free access'],
  ['step-free access', 'room for two bags'],
].flatMap(([first, second]) =>
  ['it has ', 'has ', ''].map((subjectAndVerb) => `it has ${first} and ${subjectAndVerb}${second}`),
);

function withReasons(openings: string[], reasons: string[]) {
  return openings.flatMap((opening) => reasons.map((reason) => `${opening} because ${reason}.`));
}

export function recommendationForms(spec: Recommendation) {
  const routes = spec.articles.map((article) => `${article} ${spec.transport}`);
  const named = routes.map((route) => `For ${spec.traveler}, I recommend ${route}`);
  // Direct route Study teaches taxi's and ferry's. MTR's belongs to the separate comparison lesson.
  // El estudio directo de rutas enseña taxi's y ferry's. MTR's se enseña en la lección de comparaciones.
  const verbs = spec.transport === 'MTR' ? [' is'] : [' is', "'s"];
  const openings =
    spec.form === 'best'
      ? routes.flatMap((route) =>
          verbs.map(
            (verb) =>
              `${route[0].toUpperCase()}${route.slice(1)}${verb} the best option for ${spec.traveler}`,
          ),
        )
      : [
          ...(spec.allowImplicitTraveler ? routes.map((route) => `I recommend ${route}`) : []),
          ...named,
        ];
  const speed = spec.reasons === 'speed-and-access';
  const reasons = speed ? speedReasons : bagReasons;
  const expected = withReasons(openings, reasons);
  const formErrorAnswers =
    speed && spec.form === 'recommend'
      ? withReasons(
          openings,
          reasons
            .slice(0, 4)
            .flatMap((reason) => [
              reason.replace('the fastest', 'the most fastest'),
              reason.replace('the fastest', 'more faster'),
            ]),
        )
      : !speed && spec.form === 'best'
        ? expected.map((answer) => answer.replace('the best', 'the most best'))
        : [];
  return { expected, formErrorAnswers, superlative: speed || spec.form === 'best' };
}

export const bagTrips = {
  Luz: { transport: 'taxi', articles: ['a', 'the'] },
  Riley: { transport: 'taxi', articles: ['a', 'the'] },
  Vera: { transport: 'ferry', articles: ['the', 'a'] },
} as const;

export function bagRecommendation(traveler: keyof typeof bagTrips, form: Recommendation['form']) {
  return recommendationForms({
    ...bagTrips[traveler],
    traveler,
    allowImplicitTraveler: true,
    reasons: 'bags-and-access',
    form,
  });
}

export function reviewRecommendations(traveler: 'Riley' | 'Vera'): [string, ...string[]] {
  const plain = bagRecommendation(traveler, 'recommend').expected;
  const best = bagRecommendation(traveler, 'best').expected;
  // Preserve the original model for the feedback screen. / Conserva el modelo original para los comentarios.
  const model = plain.find((answer) => answer.endsWith('two bags and step-free access.'))!;
  return [model, ...plain.filter((answer) => answer !== model), ...best];
}
