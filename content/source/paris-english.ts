import { clockLabel, type LearningError, type MuseumReasonPair } from '@lingoquest/contracts';
import type { VisitTurn } from '@lingoquest/course-pack';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import { series, type Frame, type Item } from './paris-activities';
import { line, type Scene, type Topic } from './paris-lessons';
import { museum } from './paris-sources';

const frame = (
  prompt: string,
  frames: Frame[],
  rest: Partial<Item> = {},
  targetCount = frames.length,
): Item => ({
  prompt,
  frames,
  answers: frames.slice(0, targetCount).map((f) => f.map((words) => words[0]).join(' ')),
  ...rest,
});
const simple = (prompt: string, answer: string, rest: Partial<Item> = {}): Item => ({
  prompt,
  answers: [answer],
  ...rest,
});
function sequence(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  error: LearningError,
  tip: string,
  items: Item[],
) {
  return series(scene, topic, key, name, error, tip, items);
}
type Reply = [string, string, string];
function exchange(step: TravelExerciseStep, turn: VisitTurn, ...replies: Reply[]) {
  step.visitTurn = turn;
  if (replies.length) {
    if (replies.length !== step.exercise.acceptedAnswers.length) throw Error(turn);
    step.storyReplies = replies.map(([speaker, en, es], i) => ({
      speaker,
      line: line(en, es),
      answers: [step.exercise.acceptedAnswers[i]],
    }));
  }
  return step;
}
const descriptionFeedback = (person: boolean) =>
  'La pista se entiende. Ahora practica la cláusula que identifica ' +
  (person ? 'a la persona con who o that.' : 'la actividad con which o that.');
const describe = (noun: string, action: string, es: string) =>
  simple('Da una pista con un relativo. ' + es, noun + ' that ' + action + '.', {
    alternative: [noun + ' ' + action + '.'],
    alternativeFeedback: descriptionFeedback(['Artists', 'Musicians'].includes(noun)),
  });
export const guess = exchange(
  sequence(
    'discover',
    'define',
    'define',
    'guess',
    'relative_reference',
    'Empieza con An exhibit that shows … o A workshop which teaches … Usa un rasgo que permita adivinar la sala.',
    [
      frame(
        'Sin decir el nombre de la sala, describe la exposición que muestra fotos antiguas o el taller que enseña grabado. Incluye that o which.',
        [
          [
            ['An exhibit', 'The exhibit', 'It is an exhibit', 'I mean the exhibit'],
            [
              'that shows old photos.',
              'that shows everyday life.',
              'that shows old photos of everyday life.',
              'that features old photos.',
            ],
          ],
          [
            ['A workshop', 'The workshop', 'It is a workshop', 'I mean the workshop'],
            ['that teaches printing.', 'that teaches visitors to make prints.'],
          ],
        ],
        {
          alternative: [
            'An exhibit with old photos.',
            'A workshop where you can make prints.',
            ...['An exhibit', 'The exhibit'].flatMap((noun) =>
              [
                'shows old photos.',
                'shows everyday life.',
                'shows old photos of everyday life.',
                'features old photos.',
              ].map((action) => noun + ' ' + action),
            ),
            ...['A workshop', 'The workshop'].flatMap((noun) =>
              ['teaches printing.', 'teaches visitors to make prints.'].map(
                (action) => noun + ' ' + action,
              ),
            ),
          ],
          alternativeFeedback: descriptionFeedback(false),
          mismatch: ['An exhibit that shows wood sculptures.'],
        },
      ),
      describe('An exhibit', 'shows maps', 'Una exposición que muestra mapas.'),
      describe('A workshop', 'teaches painting', 'Un taller que enseña pintura.'),
      describe('An exhibit', 'shows portraits', 'Una exposición que muestra retratos.'),
    ],
  ),
  'guess',
  [
    'Sam',
    'You mean the photo exhibit. Those pictures tell us how people lived.',
    'Te refieres a la exposición de fotos. Esas imágenes nos cuentan cómo vivía la gente.',
  ],
  [
    'Sam',
    'That must be the interactive workshop. We can make our own prints there.',
    'Debe ser el taller interactivo. Allí podemos hacer nuestros propios grabados.',
  ],
);
export const artists = exchange(
  sequence(
    'discover',
    'define',
    'people',
    'artists',
    'relative_pronoun',
    'Empieza con Artists who … o Artists that … Añade la acción y el material.',
    [
      frame(
        'Alex busca a quienes tallan. Describe a los artistas que trabajan con madera para que Luz ubique la otra actividad.',
        [
          [
            ['Artists', 'The artists', 'I mean the artists'],
            ['that work with wood.', 'that carve wood.', 'that make wood sculptures.'],
          ],
        ],
        {
          alternative: [
            'Wood artists.',
            ...['Artists', 'The artists'].flatMap((noun) =>
              ['work with wood.', 'carve wood.', 'make wood sculptures.'].map(
                (action) => noun + ' ' + action,
              ),
            ),
          ],
          alternativeFeedback: descriptionFeedback(true),
          mismatch: ['Artists who work with paper.'],
        },
      ),
      describe('Artists', 'paint portraits', 'Artistas que pintan retratos.'),
      describe('Musicians', 'play jazz', 'Músicos que tocan jazz.'),
      describe('Artists', 'make prints', 'Artistas que hacen grabados.'),
    ],
  ),
  'artists',
  [
    'Luz',
    'I know where to go! Those artists are at the sculpture gallery.',
    '¡Ya sé adónde ir! Esos artistas están en la galería de esculturas.',
  ],
);
export const object = sequence(
  'discover',
  'define',
  'object',
  'object',
  'relative_order',
  'Escribe The … that + nombre + likes. El nombre ya es el sujeto. Omitir that es natural, pero aquí queremos verlo.',
  [
    ['exhibit', 'Nina', 'exposición'],
    ['workshop', 'Alex', 'taller'],
    ['gallery', 'Sam', 'galería'],
    ['museum', 'Luz', 'museo'],
  ].map(([place, name, es]) =>
    simple(
      'Ejercicio de forma independiente de las preferencias reales. Identifica con pronombre la actividad o el lugar que le gusta a ' +
        name +
        ' (' +
        es +
        ').',
      'The ' + place + ' that ' + name + ' likes.',
      { alternative: ['The ' + place + ' ' + name + ' likes.'] },
    ),
  ),
);

const interview = (name: string) => [
  name + ', what do you like?',
  name + ', what are you interested in?',
  name + ', what do you prefer?',
  name + ', could you tell me what you like?',
  'What do you like, ' + name + '?',
  'What are you interested in, ' + name + '?',
  name + ', what kind of art do you like?',
  name + ', what would you like to see?',
  name + ', what are your interests?',
  'What do you prefer, ' + name + '?',
];
export const ask = exchange(
  sequence(
    'visitors',
    'define',
    'questions',
    'ask',
    'visitor_match',
    'Para cada visitante usa el nombre y what do you like? Pregunta también Do we need step-free access? y When do we have to be back?',
    [
      frame(
        'Pregunta en inglés por separado a Nina y Alex qué les gusta. Nombra a la persona. Averigua también si el grupo necesita acceso sin escalones y cuándo debe regresar. También puedes preguntar a qué hora empieza cada actividad. Una pregunta por turno.',
        [
          [interview('Nina')],
          [interview('Alex')],
          [
            [
              'Do we need step-free access?',
              'Do we need an accessible entrance?',
              'Does the group need step-free access?',
              'Do we need an accessible activity?',
            ],
          ],
          [
            [
              'When do we have to be back?',
              'What time do we have to be back?',
              'When do we need to be back?',
              'What time do we need to be back?',
              'When is the group meeting?',
              'When must we return?',
            ],
          ],
          [
            [
              'What time does the workshop start?',
              'When does the workshop start?',
              'Could you tell me when the workshop starts?',
            ],
          ],
          [['What time does the photo exhibit start?', 'When does the photo exhibit start?']],
          [
            [
              'What time does the sculpture gallery visit start?',
              'When does the sculpture gallery visit start?',
            ],
          ],
        ],
      ),
      simple('Pregunta a Sam qué le gusta. Usa el nombre.', 'Sam, what do you like?'),
      simple('Pregunta a Luz qué le interesa. Usa el nombre.', 'Luz, what are you interested in?'),
      simple('Averigua qué prefiere Sam. Usa el nombre.', 'Sam, what do you prefer?'),
    ],
  ),
  'ask',
  [
    'Nina',
    'I love old photos that show everyday life in Paris.',
    'Me encantan las fotos antiguas de la vida cotidiana en París.',
  ],
  [
    'Alex',
    'I like wood sculptures. I would love to meet the artists.',
    'Me gustan las esculturas de madera. Me encantaría conocer a los artistas.',
  ],
  [
    'Luz',
    'Yes, we need step-free access for the whole group.',
    'Sí, para todo el grupo necesitamos acceso sin escalones.',
  ],
  [
    'Sam',
    'We have to be back at the desk by ten forty-five.',
    'Debemos regresar a la recepción a más tardar a las diez y cuarenta y cinco.',
  ],
  ['Sam', 'The workshop starts at ten fifteen.', 'El taller empieza a las diez y cuarto.'],
  [
    'Sam',
    'The photo exhibit starts at ten ten.',
    'La exposición de fotos empieza a las diez y diez.',
  ],
  [
    'Sam',
    'The sculpture gallery visit starts at ten fifteen.',
    'La visita a la galería empieza a las diez y cuarto.',
  ],
);
export const match = exchange(
  sequence(
    'visitors',
    'define',
    'define',
    'match',
    'visitor_match',
    'Usa dos frases. Nina likes the exhibit that shows … Alex likes artists who … Revisa el material y los intereses anotados.',
    [
      frame(
        'Explica las dos coincidencias a Sam. Primero Nina y la exposición, luego Alex y los artistas. Usa dos relativas especificativas.',
        [
          [
            [
              'Nina likes the exhibit that shows everyday life.',
              'Nina likes the exhibit that shows old photos.',
              'Nina likes the exhibit that shows old photos of everyday life.',
            ],
            [
              'Alex likes artists who work with wood.',
              'Alex likes the artists who carve wood.',
              'Alex likes artists who carve wood.',
            ],
          ],
        ],
      ),
      simple(
        'Sam prefiere mapas. Identifica la exposición que muestra mapas. Empieza con Sam likes.',
        'Sam likes the exhibit that shows maps.',
      ),
      simple(
        'Luz prefiere crear. Identifica el taller que enseña pintura. Empieza con Luz likes.',
        'Luz likes the workshop that teaches painting.',
      ),
      simple(
        'Alex busca fotos. Identifica la exposición que muestra fotos antiguas. Empieza con Alex likes.',
        'Alex likes the exhibit that shows old photos.',
      ),
    ],
  ),
  'match',
);

type Fact = [id: string, text: string];
function pair(
  recipient: string,
  activity: string,
  [a, left]: Fact,
  [b, right]: Fact,
  shared?: string,
): MuseumReasonPair {
  return {
    recipient,
    activity,
    first: { id: a, text: left },
    second: { id: b, text: right },
    ...(shared && { shared }),
  };
}
const activities = ['the photo exhibit', 'the sculpture gallery'];
const photo = (a: Fact, b: Fact, shared?: string) =>
  pair(museum.visitors[0].name, activities[0], a, b, shared);
const carving = (a: Fact, b: Fact, shared?: string) =>
  pair(museum.visitors[1].name, activities[1], a, b, shared);
const oldPhotos: Fact = ['historical-photos', 'it shows old photos'];
const meet: Fact = ['meet-artists', 'he can meet the artists'];
const visitReasons = [
  photo(oldPhotos, ['everyday-life', 'it tells stories about everyday life']),
  photo(['historical-photos', 'old photos'], ['everyday-life', 'everyday life'], 'it shows'),
  photo(oldPhotos, ['history-interest', 'she likes history']),
  photo(oldPhotos, ['everyday-life', 'she can learn about everyday life']),
  photo(['everyday-life', 'it shows everyday life'], ['historical-photos', 'she likes old photos']),
  carving(['wood-sculptures', 'it features wood sculptures'], meet),
  carving(
    ['wood-sculptures', 'it shows wood sculptures'],
    ['meet-artists', 'he can talk to the artists'],
  ),
  carving(
    ['wood-sculptures', 'see wood sculptures'],
    ['meet-artists', 'meet the artists'],
    'he can',
  ),
  carving(['wood-sculptures', 'it has wood sculptures'], meet),
];
const reasons = [
  [
    'it shows old photos and it tells stories about everyday life.',
    'it shows old photos and everyday life.',
    'it shows old photos and she likes history.',
    'it shows old photos and it shows everyday life.',
    'it shows old photos of everyday life.',
    'it shows old photos and she can learn about everyday life.',
    'it shows everyday life and she likes old photos.',
  ],
  [
    'it features wood sculptures and he can meet the artists.',
    'it shows wood sculptures and he can talk to the artists.',
    'he can see wood sculptures and meet the artists.',
    'it has wood sculptures and he can meet the artists.',
    'he can meet the artists and see wood sculptures.',
  ],
];
const recommendFrames = museum.visitors.map(({ name }, i) => {
  const place = activities[i];
  const audience = (verb: string) => [
    verb + ' ' + place + ' for ' + name,
    'For ' + name + ', ' + verb.toLowerCase().replace(/^i /, 'I ') + ' ' + place,
    name + ', ' + verb.toLowerCase().replace(/^i /, 'I ') + ' ' + place,
  ];
  return [
    ['I recommend visiting', 'I would recommend visiting'].flatMap(audience),
    ['because'],
    reasons[i],
  ];
});
function recommendation(name: string, place: string, first: Fact, second: Fact, es: string): Item {
  const suffix = place + ' for ' + name + ' because ' + first[1] + ' and ' + second[1] + '.';
  return simple(
    es + ' Recomienda la visita para ' + name + ' y explica ambos motivos con because.',
    'I recommend visiting ' + suffix,
    {
      alternative: ['I recommend ' + suffix, 'You could visit ' + suffix],
      reasons: [pair(name, place, first, second)],
    },
  );
}
export const recommendVisit = exchange(
  sequence(
    'experience',
    'recommend',
    'recommend',
    'recommend',
    'recommend_gerund',
    'Usa I recommend visiting the … for … because … and … Para Nina, fotos antiguas y vida diaria. Para Alex, esculturas de madera y conocer a los artistas.',
    [
      frame(
        'Elige a Nina o Alex para una visita individual. Escribe una recomendación con recommend + visiting, la actividad, el nombre y dos motivos unidos con because y and. Puedes empezar con For Nina, o For Alex,.',
        [
          ...recommendFrames,
          ...museum.visitors.map(({ name }, i) => [
            [
              ...[
                'I recommend',
                'I would recommend',
                'You should visit',
                'You could visit',
                'You could try',
                'You should try',
              ].flatMap((v) => [
                v + ' ' + activities[i] + ' for ' + name,
                'For ' + name + ', ' + v + ' ' + activities[i],
                name + ', ' + v + ' ' + activities[i],
              ]),
              activities[i] + ' is worth visiting for ' + name,
            ],
            ['because'],
            reasons[i],
          ]),
        ],
        {
          reasons: visitReasons,
          alternative: [
            'I recommend the photo exhibit for Nina because ' + reasons[0][0],
            'You should visit the sculpture gallery for Alex because ' + reasons[1][0],
          ],
          mismatch: [
            'I recommend visiting the workshop for Nina because it shows old photos and everyday life.',
          ],
        },
        2,
      ),
      recommendation(
        'Sam',
        'the workshop',
        ['interactive-experience', 'it is interactive'],
        ['make-prints', 'he can make prints'],
        'Taller interactivo donde Sam puede hacer grabados.',
      ),
      recommendation(
        'Luz',
        'the gallery',
        ['music', 'it has music'],
        ['meet-artists', 'she can meet artists'],
        'Galería con música donde Luz puede conocer artistas.',
      ),
      recommendation(
        'Alex',
        'the exhibit',
        ['history', 'it shows history'],
        ['historical-photos', 'he likes old photos'],
        'Exposición que muestra historia. A Alex le gustan las fotos antiguas.',
      ),
    ],
  ),
  'recommend',
  [
    'Nina',
    'That sounds like my kind of exhibit. What time does it end?',
    'Esa exposición me interesa. ¿A qué hora termina?',
  ],
  [
    'Alex',
    'I would like to talk to the artists. What time does the gallery visit end?',
    'Quisiera hablar con los artistas. ¿A qué hora termina la visita a la galería?',
  ],
);
const ends = (end: number) => [
  'It ends at ' + clockLabel(end) + '.',
  'It finishes at ' + clockLabel(end) + '.',
  'The visit ends at ' + clockLabel(end) + '.',
];
export const follow = exchange(
  sequence(
    'experience',
    'recommend',
    'follow',
    'follow',
    'visit_constraint',
    'Escribe It ends at … Usa el final de la visita recomendada, sin sumar el regreso.',
    [
      frame(
        'Contesta la pregunta de tu visitante. ¿Cuándo termina la visita que le recomendaste?',
        museum.visitors.map(({ choice }) => {
          const a = museum.activities[choice];
          return [ends(a.start + a.duration)];
        }),
        { times: [630, 635] },
      ),
      ...[620, 640, 615].map((n) =>
        frame(
          'Otro grupo. La clase termina a las ' + clockLabel(n) + '. Contesta con It ends at …',
          [[ends(n)]],
          { times: [n] },
        ),
      ),
    ],
  ),
  'follow',
  ['Nina', 'Ten thirty works for me. Thank you!', 'Las diez y media me quedan bien. ¡Gracias!'],
  [
    'Alex',
    'Great, I can stay until ten thirty-five.',
    'Genial, puedo quedarme hasta las diez y treinta y cinco.',
  ],
);
export const advice = sequence(
  'experience',
  'recommend',
  'advice',
  'advice',
  'advice_base',
  'Usa You could try … o You should visit … con verbo base.',
  [
    ['workshop', 'taller'],
    ['gallery', 'galería'],
    ['museum', 'museo'],
    ['photo exhibit', 'exposición de fotos'],
  ].map(([p, es]) =>
    frame(
      'Dale un consejo al visitante con should o could. Sugiere el siguiente lugar · ' + es + '.',
      [
        [
          ['You should visit', 'You could try', 'You could visit', 'You should try'],
          ['the ' + p + '.'],
        ],
      ],
      {
        alternative: [
          'I recommend the ' + p + '.',
          'I recommend visiting the ' + p + '.',
          'The ' + p + ' is worth visiting.',
        ],
      },
    ),
  ),
);
export const worth = sequence(
  'experience',
  'recommend',
  'worth',
  'worth',
  'worth_gerund',
  'Usa The … is worth visiting. Para valorar la visita, escribe visiting en lugar de to visit.',
  [
    ['workshop', 'taller'],
    ['gallery', 'galería'],
    ['photo exhibit', 'exposición de fotos'],
    ['museum', 'museo'],
  ].map(([place, es]) =>
    simple(
      'Expresa que vale la pena visitar el lugar con worth. Lugar elegido para este ensayo individual · ' +
        es +
        '.',
      'The ' + place + ' is worth visiting.',
      {
        alternative: [
          'You could visit the ' + place + '.',
          'You should visit the ' + place + '.',
          'I recommend the ' + place + '.',
          'I recommend visiting the ' + place + '.',
        ],
      },
    ),
  ),
);
export const extra = sequence(
  'decision',
  'agree-view',
  'extra',
  'extra',
  'relative_extra',
  'Encierra la información extra entre dos comas. The …, which …, is …',
  [
    [
      'photo exhibit',
      'on the ground floor',
      'accessible',
      'exposición de fotos · en planta baja · accesible',
    ],
    ['workshop', 'nearby', 'full', 'taller · cerca · lleno'],
    ['gallery', 'upstairs', 'free', 'galería · arriba · gratis'],
    ['park', 'close', 'accessible', 'parque · cerca · accesible'],
  ].map(([place, where, property, es]) =>
    simple(
      'Caso de práctica. Añade la ubicación como información extra con which. ' + es + '.',
      'The ' + place + ', which is ' + where + ', is ' + property + '.',
      { alternative: ['The ' + place + ' is ' + where + ' and ' + property + '.'] },
    ),
  ),
);

const plans = ['the photo exhibit', 'the workshop'];
function proposal(person: string, other: string, choice: string, why: string): Frame {
  return [
    [person + ','],
    [
      'I see your point, but',
      'I understand your point, but',
      'That is a good point. However,',
      'I understand why you prefer ' + other + ', but',
      'I agree that ' + other + ' sounds interesting, but',
      'I agree that ' + other + ' sounds good, but',
      'I agree that ' + other + ' is interesting, but',
      'I see your point. However,',
    ],
    [
      'I recommend ' + choice,
      'I prefer ' + choice,
      'we could try ' + choice,
      'we should visit ' + choice,
    ],
    ['because'],
    [why + '.'],
  ];
}
export const propose = exchange(
  sequence(
    'decision',
    'agree-view',
    'agree-view',
    'propose',
    'visit_view',
    'Dirígete a quien cede. Usa Luz, I see your point, but I prefer the photo exhibit because it shows old photos. O responde a Sam con el taller y la posibilidad de crear grabados.',
    [
      frame(
        'Sam prefiere historia. Luz quiere crear. Responde por nombre a quien cede. Reconoce su punto y usa but o however. Recomienda las fotos porque muestran el pasado o el taller porque pueden hacer grabados.',
        [
          proposal('Luz', plans[1], plans[0], 'it shows old photos'),
          proposal('Sam', plans[0], plans[1], 'we can make prints'),
        ].map((f, i) => {
          f[4].push(
            ...(i
              ? ['it is interactive.', 'we can make our own prints.', 'everyone can make prints.']
              : ['it shows everyday life.', 'we can see old photos.', 'it shows history.']),
          );
          return f;
        }),
      ),
      ...[
        [
          'Sam',
          'the park',
          'the gallery',
          'we can meet artists',
          'parque · galería · conocer artistas',
        ],
        ['Luz', 'the workshop', 'the park', 'we can walk', 'taller · parque · caminar'],
        [
          'Nina',
          'the gallery',
          'the workshop',
          'it is interactive',
          'galería · taller · es interactivo',
        ],
      ].map(([p, a, b, r, es]) =>
        frame(
          'Responde a ' +
            p +
            ' por nombre. Reconoce su preferencia y contrasta tu propuesta con el motivo. ' +
            es +
            '.',
          [proposal(p, a, b, r)],
        ),
      ),
    ],
  ),
  'propose',
  [
    'Luz',
    'All right. Let us see the photos and skip the workshop. Can you confirm when we will be back?',
    'De acuerdo. Veamos las fotos y dejemos el taller para después. ¿A qué hora regresamos?',
  ],
  [
    'Sam',
    'All right. Let us make prints and skip the photo exhibit. When will we be back?',
    'De acuerdo. Hagamos grabados y dejemos las fotos para después. ¿A qué hora regresamos?',
  ],
);
function confirmation(place: string, time: number): Frame {
  return [
    ['We agreed on ' + place + '.', 'We chose ' + place + '.'],
    ['We will be back at ' + clockLabel(time) + '.', 'We will return at ' + clockLabel(time) + '.'],
  ];
}
export const confirm = exchange(
  sequence(
    'decision',
    'agree-view',
    'confirm',
    'confirm',
    'visit_constraint',
    'Usa We agreed on the … We will be back at … Suma cinco minutos al final. No confundas el regreso con el límite.',
    [
      frame(
        'Confirma lo que aceptó el grupo y la hora exacta de regreso al escritorio. Escribe dos frases.',
        plans.map((p, i) => confirmation(p, i ? 640 : 635)),
        { times: [635, 640] },
      ),
      ...[620, 645, 630].map((n, i) =>
        frame(
          'Otro acuerdo. ' +
            ['Galería', 'Parque', 'Taller'][i] +
            '. Regreso a las ' +
            clockLabel(n) +
            '. Confirma en dos frases.',
          [confirmation(['the gallery', 'the park', 'the workshop'][i], n)],
          { times: [n] },
        ),
      ),
    ],
  ),
  'confirm',
  [
    'Sam',
    'We all agree. See you back here at ten thirty-five.',
    'Todos de acuerdo. Nos vemos aquí a las diez y treinta y cinco.',
  ],
  [
    'Luz',
    'We all agree. See you back here at ten forty.',
    'Todos de acuerdo. Nos vemos aquí a las diez y cuarenta.',
  ],
);
const summaries = museum.visitors.flatMap(({ name }, i) =>
  plans.map((p, j): Frame => [
    [
      'Sam prefers the photo exhibit and Luz prefers the workshop.',
      'Sam prefers the photo exhibit, but Luz prefers the workshop.',
      'Luz prefers the workshop and Sam prefers the photo exhibit.',
    ],
    [
      'The photo exhibit is the one that shows old photos.',
      'The workshop is the activity that teaches printing.',
      'The photo exhibit is the one that shows everyday life.',
      'The photo exhibit is an exhibit that shows everyday life.',
      'The workshop is a class that teaches printing.',
      'The workshop is the one that teaches printing.',
    ],
    [
      'I recommended ' + activities[i] + ' for ' + name + ' because',
      'I recommended visiting ' + activities[i] + ' for ' + name + ' because',
    ],
    reasons[i],
    ['We chose ' + p + '.', 'We agreed on ' + p + '.'],
    ['We will skip ' + plans[1 - j] + '.', 'We decided to skip ' + plans[1 - j] + '.'],
    [
      'We will meet at ' + clockLabel(j ? 640 : 635) + '.',
      'We will be back at ' + clockLabel(j ? 640 : 635) + '.',
    ],
  ]),
);
export const send = exchange(
  sequence(
    'share',
    'agree-view',
    'summary',
    'send',
    'visit_summary',
    'Guía para seis frases. Sam prefers … and Luz prefers … The workshop is the activity that teaches printing. I recommended … for … because … and … We chose … We will skip … We will meet at … Sigue tus notas.',
    [
      frame(
        'Al grupo del museo. Escribe seis frases en orden. Preferencias de Sam y Luz, descripción con relativo, recomendación individual original con dos motivos, decisión, lo que dejan y próxima reunión al regresar. Revisa el destinatario y las horas.',
        summaries,
        { times: [635, 640], reasons: visitReasons },
      ),
      ...[
        ['Sam', 'Luz', 'photos', 'music', 'the gallery', 'art', 'the park', 'the gallery', 'ten'],
        [
          'Nina',
          'Sam',
          'music',
          'art',
          'the workshop',
          'printing',
          'the gallery',
          'the workshop',
          'ten twenty',
        ],
        [
          'Luz',
          'Alex',
          'art',
          'photos',
          'the exhibit',
          'history',
          'the workshop',
          'the exhibit',
          'ten forty',
        ],
      ].map(([a, b, x, y, p, r, q, skip, time]) =>
        frame(
          'Otro grupo. Cuenta las dos preferencias, identifica la propuesta con that y su tema, y resume el acuerdo, la renuncia y la reunión. ' +
            a +
            ' / ' +
            x +
            ' · ' +
            b +
            ' / ' +
            y +
            ' · ' +
            p +
            ' / ' +
            r +
            ' · ' +
            q +
            ' · ' +
            skip +
            ' · ' +
            time +
            '.',
          [
            [
              [a + ' prefers ' + x + ' and ' + b + ' prefers ' + y + '.'],
              ['I recommended ' + p + ' that features ' + r + '.'],
              ['We chose ' + q + '.'],
              ['We will skip ' + skip + '.'],
              ['We will meet at ' + time + '.'],
            ],
          ],
        ),
      ),
    ],
  ),
  'send',
);

export const podcast = sequence(
  'share',
  'recommend',
  'recommend',
  'podcast',
  'recommend_gerund',
  'Empieza con I recommend listening to the … podcast because the students like … and it is short. Revisa tema y duración.',
  [
    ['music', 'songs', 'canciones', 'history'],
    ['history', 'stories', 'historias', 'art'],
    ['art', 'painting', 'pintura', 'sports'],
    ['sports', 'sports', 'deportes', 'music'],
  ].map(([topic, interest, es, other]) =>
    simple(
      'Club escolar. Tienen diez minutos. Les encanta escuchar sobre ' +
        es +
        '. El episodio de ' +
        topic +
        ' dura ocho minutos y el de ' +
        other +
        ' dura veinte. Recomienda escuchar el pódcast adecuado, explica el interés de los estudiantes y que es corto.',
      'I recommend listening to the ' +
        topic +
        ' podcast because the students like ' +
        interest +
        ' and it is short.',
      {
        reasons: [
          pair(
            'students',
            topic + ' podcast',
            ['interest-' + interest, 'the students like ' + interest],
            ['under-ten-minutes', 'it is short'],
          ),
        ],
        alternative: [
          'You could listen to the ' +
            topic +
            ' podcast because the students like ' +
            interest +
            ' and it is short.',
        ],
      },
    ),
  ),
);
