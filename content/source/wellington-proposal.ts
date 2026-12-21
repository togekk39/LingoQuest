import { line } from './wellington-lessons';
import { choice, dialogue, journal, oral, series, task, type Task } from './wellington-activities';
import { plans, notice, prompts, log } from './wellington-sources';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';

const feedback =
  'Compara el evento, el día y el cupo de V2. Usa because para explicar a cuántas personas puedes invitar.';
const objection =
  'Ofrece una solución a la limitación que señaló Sam. Usa although para reconocer la dificultad.';
const measure = 'Elige una cantidad observable, un plazo y un punto de referencia.';
const recommend = (event: string, count: string): Task => ({
  prompt:
    'Otro caso · Recomienda ' +
    event +
    ' con I recommend. Justifica la elección con because we can invite y el cupo de ' +
    count +
    ' personas.',
  answers: ['I recommend ' + event + ' because we can invite ' + count + ' people.'],
  form: 'risk_recommend',
  fact: 'risk_alternative',
  feedback: 'Usa el nombre del evento, because y el número de personas antes de people.',
});
const reply =
  (speaker: string, a: [string, string], b: [string, string]) => (step: TravelExerciseStep) => {
    step.storyReplies = [a, b].map(([en, es], i) => ({
      answers: [step.exercise.acceptedAnswers[i]],
      speaker,
      line: line(en, es),
    }));
    step.agreements = step.storyReplies.map(({ answers }, i) => ({
      answers,
      record: { kind: 'exhibition', plan: i === 0 ? 'A' : 'B' },
    }));
    return step;
  };
const select = reply(
  'Sam',
  [
    'A preview today? Some people will have to wait outside.',
    '¿Un adelanto hoy? Algunas personas tendrán que esperar afuera.',
  ],
  ['Tomorrow? Some visitors leave tonight.', '¿Mañana? Algunas personas se van esta noche.'],
);
const revise = reply(
  'Luz',
  [
    'I will save twelve places for the preview today at four.',
    'Reservaré doce lugares para el adelanto de hoy a las cuatro.',
  ],
  [
    'I will save thirty places for the full opening tomorrow at ten.',
    'Reservaré treinta lugares para la apertura completa de mañana a las diez.',
  ],
);
const handover = [
  'We will hold a preview today at four.',
  'We will hold a full opening tomorrow at ten.',
];
export const exhibition = [
  task(
    'exhibition',
    'indicator',
    choice(
      'Práctica · ¿Qué indicador permite comparar resultados?',
      'Count sets of footprints after each walk for a week. Compare the count with the baseline.',
      [
        'Grupos de huellas por caminata durante una semana.',
        'Que el lugar se vea mejor.',
        'El nombre del parque.',
      ],
      measure,
    ),
    'coach',
  ),
  series(
    'exhibition',
    'brief-listen',
    choice(
      'B1 · Sam · 09:35 · ¿Qué propone, qué dificultad anticipa y qué medirá?',
      '',
      [
        'Probar la señalización pese a la lluvia y comparar las huellas por caminata.',
        'Cambiar la ruta y contar visitantes.',
        'Cancelar la prueba por la lluvia.',
      ],
      measure,
      'New signage might help. Although rain could affect the count, a trial would enable us to compare sets of footprints after each walk.',
    ),
    [
      choice(
        '¿Qué se propone probar?',
        '',
        ['Un letrero.', 'Otro camino.', 'Un mapa.'],
        measure,
        'A new sign might help.',
      ),
      choice(
        '¿Qué permitiría la prueba?',
        '',
        ['Comparar conteos.', 'Cerrar el parque.', 'Invitar al grupo.'],
        measure,
        'A trial would enable us to compare counts.',
      ),
      choice(
        '¿Qué objeción escuchas?',
        '',
        ['Hay poco espacio.', 'No hay fotos.', 'Se desconoce el horario.'],
        measure,
        'Although space is limited, we can share photos.',
      ),
    ],
  ),
  select(
    task('exhibition', 'choose', {
      prompt:
        'P1 · Elige el adelanto con I recommend a preview today o la muestra completa con I recommend a full opening tomorrow. Escucha la objeción de Sam.',
      passage: plans,
      answers: ['I recommend a preview today.', 'I recommend a full opening tomorrow.'],
      feedback: 'Elige un solo evento y añade el día. Escucha a Sam para responderle.',
      fact: 'risk_alternative',
    }),
  ),
  task('exhibition', 'objection', {
    prompt:
      'Responde a Sam con although. Si falta espacio, usa space is limited y we can send photos. Si algunos se van, usa some visitors leave tonight y we can send photos. Escribe una oración.',
    answers: [
      'Although space is limited, we can send photos.',
      'Although some visitors leave tonight, we can send photos.',
      'We can send photos although space is limited.',
      'We can send photos although some visitors leave tonight.',
    ],
    feedback: objection,
    form: 'risk_concession',
    fact: 'risk_counter',
  }),
  dialogue(
    'update',
    'Luz',
    'V2 · 10:00 · La sede acaba de cambiar el cupo. Puedes conservar tu opción o cambiarla. El nuevo límite reemplaza al de P1.',
    'Please check the final limits before you decide.',
    'Revisa los cupos definitivos antes de decidir.',
  ),
  revise(
    series(
      'exhibition',
      'revise',
      {
        prompt: prompts.revise,
        passage: notice,
        feedback,
        form: 'risk_recommend',
        fact: 'risk_alternative',
        answers: [
          'I recommend a preview today because we can invite twelve people.',
          'I recommend a full opening tomorrow because we can invite thirty people.',
        ],
        partial: ['I recommend a preview today.', 'I recommend a full opening tomorrow.'],
        conflicts: [
          'I recommend a preview today because we can invite twenty people.',
          'I recommend a full opening tomorrow because we can invite twelve people.',
          'I recommend a preview today because we can invite thirty people.',
        ],
      },
      [recommend('a walk', 'ten'), recommend('a meeting', 'six'), recommend('a trial', 'four')],
    ),
  ),
  oral(
    'exhibition',
    'Anuncia tu decisión, reconoce el inconveniente y ofrece fotos. ¿Conservaste el horario y el cupo correctos?',
    'We will hold a preview today at four for twelve people. Although space is limited, we can send photos.',
    'We will hold a full opening tomorrow at ten for thirty people. Although some visitors leave tonight, we can send photos.',
  ),
  task('exhibition', 'handover', {
    prompt: prompts.handover,
    passage: notice,
    answers: handover,
    feedback:
      'Respeta el evento, el día y la hora de tu decisión final. Usa will hold para anunciarla.',
    fact: 'risk_alternative',
  }),
  journal(
    'exhibition',
    'Redacta una propuesta de dos o más párrafos separados por una línea en blanco. Primero reconstruye la entrega con dos fuentes y un límite. Después justifica tu decisión de V2, responde a la objeción y ofrece una alternativa. Propón una prueba de señalización con might help o would enable, un indicador y un plazo.',
    '¿Citaste la secuencia sin culpar a nadie? ¿Tu plan respeta el cupo? ¿Respondiste a Sam, ofreciste una alternativa y definiste cómo medir el cambio?',
    'The logs show a delay, but the cause is unknown.\n\nA sign at the fork might help. We could compare counts after each walk for a week. If the count stays high, we could try a larger sign.',
    log + '\n\n' + notice,
  ),
];
export const transfer = [
  task(
    'transfer',
    'test',
    choice(
      'Práctica · Identifica la propuesta frente al dato observado.',
      'The team counted four wrappers. A bin near the lookout might help.',
      ['Probar un bote de basura.', 'Contar cuatro envoltorios.', 'Cerrar el parque.'],
      measure,
    ),
    'coach',
  ),
  series(
    'transfer',
    'waste',
    choice(
      '¿Qué conclusión respeta ambos registros?',
      'R1 · Luz · 11:00 · Park log. I counted six wrappers near the lookout.\nR2 · Sam · 11:10 · Park log. The nearest bin is at the end of the path. I did not see who left the wrappers.',
      [
        'Se puede probar otro lugar para el bote y volver a contar.',
        'Sam sabe quién dejó la basura.',
        'Los registros demuestran la causa.',
      ],
      measure,
    ),
    [
      choice(
        '¿Qué se puede contar?',
        'Count wrappers after each walk.',
        ['Envoltorios.', 'Avisos.', 'Visitantes.'],
        measure,
      ),
      choice(
        '¿Qué falta para comparar?',
        'We have one count. We need a baseline.',
        ['Un punto de referencia.', 'Un letrero.', 'Una cuerda.'],
        measure,
      ),
      choice(
        '¿Qué muestra el indicador?',
        'The count went down from six to two.',
        ['Bajó el conteo.', 'Se probó la causa.', 'Hubo más basura.'],
        measure,
      ),
    ],
  ),
  journal(
    'transfer',
    'Escribe un informe breve para el parque. Cita los registros de Luz y Sam, propone mover el bote, define cómo comparar el resultado y señala qué no se sabe.',
    '¿Separaste observación y causa? ¿Incluiste una meta medible y un plazo?',
    'Luz counted six wrappers. Sam noted that the nearest bin was at the end of the path. Moving it might help. Count wrappers again next week and aim for fewer than three. We do not know who left them.',
    'R1 · Luz · 11:00 · Six wrappers near the lookout. R2 · Sam · 11:10 · Nearest bin at the end of the path.',
  ),
];
