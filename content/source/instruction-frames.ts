// A frame stores alternatives per slot. Only its first combination becomes a model.
// Cada marco guarda opciones por segmento. Solo la primera combinación se usa como modelo.
export type Frame = string[][];
export function message(
  prompt: string,
  targets: Frame[],
  mismatch?: string[],
  partial?: Frame[],
  reversed: Frame[] = [],
) {
  const model = (f: Frame) =>
    f
      .map((slot) => slot[0])
      .filter(Boolean)
      .join(' ');
  const rejected = [...(mismatch ?? []), ...reversed.map(model)];
  return {
    prompt,
    frames: [...targets, ...(partial ?? []), ...reversed],
    answers: targets.map(model),
    ...(rejected.length && { mismatch: rejected }),
    ...(partial?.length && { alternatives: partial.map(model) }),
  };
}
const initial = (s: string) => s[0].toUpperCase() + s.slice(1);
const eitherOrder = (a: string[], b: string[]): Frame[] => [
  [a, b],
  [b, a],
];

// Bind each condition to its action before allowing the two blocks to move.
// Vincula cada condición con su acción antes de permitir el intercambio de bloques.
export function conditions(
  prompt: string,
  predicate: string,
  negative: string[],
  positive: string[],
  mismatch?: string[],
) {
  const clauses = (condition: string, actions: string[]) =>
    actions.flatMap((a) => [
      'If ' + condition + ', ' + a + '.',
      initial(a) + ' if ' + condition + '.',
    ]);
  const no = clauses("you don't " + predicate, negative);
  const yes = clauses('you ' + predicate, positive);
  const otherNo = negative.flatMap((a) => [
    initial(a) + ' unless you ' + predicate + '.',
    'Unless you ' + predicate + ', ' + a + '.',
    'People who do not ' + predicate + ' should ' + a + '.',
  ]);
  const otherYes = positive.map((a) => 'Visitors who ' + predicate + ' should ' + a + '.');
  const otherwise = (actions: string[]) => actions.map((a) => 'Otherwise, ' + a + '.');
  return message(prompt, eitherOrder(no, yes), mismatch, [
    ...eitherOrder(otherNo, [...yes, ...otherYes]),
    ...eitherOrder(no, otherYes),
    [yes, otherwise(negative)],
    [no, otherwise(positive)],
  ]);
}

export type Action = readonly [base: string, gerund: string];
export function ordered(prompt: string, recipient: string, first: Action, second: Action) {
  const report = 'Tell ' + recipient + ' to ';
  function forms([a, ingA]: Action, [b, ingB]: Action): Frame[] {
    return [
      [
        [
          report + a + ' first and then',
          report + a + ' and then',
          report + a + ' first, then',
          report + 'first ' + a + ' and then',
        ],
        [b + '.', 'to ' + b + '.'],
      ],
      [[report + a + ' first and'], [b + ' afterward.', 'to ' + b + ' afterward.']],
      [[report + a + ' before ' + ingB + '.', report + b + ' after ' + ingA + '.']],
    ];
  }
  const [a, ingA] = first,
    [b, ingB] = second;
  const direct = [
    initial(a) + ' first and then ' + b + '.',
    initial(a) + ' and then ' + b + '.',
    initial(a) + ' before ' + ingB + '.',
    initial(b) + ' after ' + ingA + '.',
  ];
  return message(prompt, forms(first, second), undefined, [[direct]], forms(second, first));
}

export function negativeReport(recipient: string) {
  const conventional = 'Remind ' + recipient + ' not to';
  const alternatives = [
    'Remind ' + recipient + ' to not',
    ...['Tell', 'Ask'].flatMap((v) => [
      v + ' ' + recipient + ' not to',
      v + ' ' + recipient + ' to not',
    ]),
  ];
  return { conventional, alternatives };
}
export function prohibition(
  prompt: string,
  recipient: string,
  action: string,
  object: string,
  deadline: string,
) {
  const { conventional, alternatives } = negativeReport(recipient);
  const complement = [[action, action + ' ' + object], ['before ' + deadline + '.']];
  const direct = recipient === 'the group' ? ["Don't"] : [recipient + ", don't", "Don't"];
  return message(prompt, [[[conventional], ...complement]], undefined, [
    [[...alternatives, ...direct], ...complement],
  ]);
}
