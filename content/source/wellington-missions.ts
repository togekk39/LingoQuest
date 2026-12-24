import type {
  TravelChapter,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  introductions,
  missionId,
  topics,
  objective,
  unit,
  type Scene,
} from './wellington-lessons';
import {
  choice,
  dialogue,
  journal,
  oral,
  practice,
  series,
  task,
  type Task,
} from './wellington-activities';
import { account, bulletin, log, prompts, report } from './wellington-sources';
import { exhibition, transfer } from './wellington-proposal';

function mission(
  scene: Scene,
  title: string,
  place: string,
  goal: string,
  success: string,
  opening: TravelStep,
  steps: TravelStep[],
): TravelMission {
  const topic = topics[scene];
  return {
    id: missionId(scene),
    title,
    place: 'Wellington · ' + place,
    objective: goal,
    success,
    minutes: [12, 25],
    objectiveId: objective(topic),
    authoredAudio: true,
    vocabulary: unit(topic).vocabulary,
    steps: [opening, ...introductions[scene], ...steps],
  };
}
const chronology =
  'Marca la acción anterior con had y el participio. Conserva el orden de los hechos.';
const attribution =
  'Mantén la fuente y la negación. Usa said that o reported that y had not seen. Una sospecha no confirma la causa.';
const synthesis =
  'Combina el conteo que escuchaste con el horario vigente que leíste. Separa la observación de lo que aún se desconoce.';
const first = (speaker: string, item: string, later: string): Task => ({
  prompt:
    'Antes del hecho «' +
    later +
    '», ' +
    speaker +
    ' envió «' +
    item +
    '». Une los hechos con had sent y before. Usa los fragmentos en inglés tal como aparecen.',
  answers: [
    speaker + ' had sent ' + item + ' before ' + later + '.',
    'Before ' + later + ', ' + speaker + ' had sent ' + item + '.',
  ],
  feedback: chronology,
  form: 'perfect_participle',
  fact: 'past_order',
});
const tell = (speaker: string, pronoun: string, item: string): Task => ({
  prompt:
    speaker +
    ' dice “I did not see ' +
    item +
    '.” Cuéntalo con said that o reported that y pasado perfecto.',
  answers: [
    speaker + ' said that ' + pronoun + ' had not seen ' + item + '.',
    speaker + ' reported that ' + pronoun + ' had not seen ' + item + '.',
  ],
  feedback: attribution,
  form: 'reported_form',
  fact: 'risk_source',
});
const compare = (speaker: string, count: string, place: string, time: string): Task => ({
  prompt:
    'Combina el conteo de ' +
    speaker +
    ' con la hora de apertura que leíste. Usa counted y will open at. Agrega que se desconoce la causa del retraso.',
  audio:
    'This is ' +
    speaker +
    '. I counted ' +
    count +
    ' sets of footprints. I do not know what caused the delay.',
  passage: 'Updated notice. The ' + place + ' will open at ' + time + '.',
  answers: [
    speaker +
      ' counted ' +
      count +
      ' sets of footprints. The ' +
      place +
      ' will open at ' +
      time +
      '. The cause of the delay is unknown.',
    'The ' +
      place +
      ' will open at ' +
      time +
      '. ' +
      speaker +
      ' counted ' +
      count +
      ' sets of footprints. The cause of the delay is unknown.',
  ],
  feedback: synthesis,
});
const notes: [string, string, string, string, string][] = [
  [
    '¿Qué postura defiende Luz?',
    'Vale la pena probar el cambio y evaluar el resultado.',
    'Ya se demostró que el cambio funciona.',
    'Conviene suspender las caminatas.',
    'Distingue la razón para probar algo de la evidencia de que funciona.',
  ],
  [
    'Anota el método y el primer ejemplo. ¿Qué mide?',
    'Grupos de huellas en el mismo lugar.',
    'Visitantes que cruzaron la cuerda.',
    'Letreros visibles desde la costa.',
    'La foto fija un punto de referencia. Varias marcas pueden ser de una sola persona.',
  ],
  [
    '¿Qué aporta el segundo ejemplo?',
    'Un testimonio sobre visibilidad, con una muestra pequeña.',
    'Una confesión de que alguien cruzó.',
    'Una tendencia confirmada en varias caminatas.',
    'Distingue el comentario de la visitante de una conclusión sobre el grupo.',
  ],
  [
    '¿Qué idea retoma Luz después del comentario sobre la entrega?',
    'Mantener la ruta para aislar el efecto del letrero.',
    'Buscar a otro conductor.',
    'Usar el rumor como segundo testimonio.',
    'By the way abre el paréntesis. Back to the trial retoma el argumento.',
  ],
  [
    '¿Por qué compara Luz una semana de lluvia con el día de la primera foto?',
    'La lluvia podría explicar un conteo menor.',
    'La lluvia hizo que llegaran más visitantes.',
    'Quiere cambiar el recorrido cada día.',
    'What if introduce una posibilidad. Luz no afirma que haya llovido.',
  ],
  [
    '¿Qué propone hacer con el pie de foto?',
    'Invitar al público a comparar la evidencia con una pregunta.',
    'Publicar la cantidad de visitantes como un hecho.',
    'Quitar las fotos y conservar el texto.',
    'La pregunta abre la discusión sin dar por hecho quién dejó las huellas.',
  ],
];
const finding = 'Luz counted three sets of footprints.';
const opening = 'The hall will open at four.';
const limit = 'The cause of the delay is unknown.';
const reading =
  'El método cuenta marcas. La explicación distingue la propuesta de lo que se puede comprobar.';
const reason =
  'Compara la hora de envío con la hora de lectura. Recibir y leer son hechos distintos.';
export const wellingtonChapter: TravelChapter = {
  id: 'new-zealand',
  revision: 7,
  studySnapshots: true,
  title: 'Las huellas del mirador',
  stamp: 'Wellington',
  postcard: 'Invitación para Nairobi',
  collectible: 'Invitación para Nairobi',
  message:
    'El equipo de conservación comparte tu propuesta con un grupo de Nairobi, en Kenia. Te invitan a preparar una jornada comunitaria con Sam y Luz.',
  missions: [
    mission(
      'arrival',
      'Una muestra en la costa',
      'Mirador',
      'Reconstruye tres observaciones de la mañana.',
      'Ya tienes una secuencia. Ahora revisa qué pasó con la entrega.',
      dialogue(
        'welcome',
        'Sam',
        '8 de junio de 2042 · Simulación en Wellington. Desde Sídney traes fotos para una muestra de conservación. Aún falta el letrero. Todos los datos y horarios son ficticios.',
        'We need your help at the lookout.',
        'Necesitamos tu ayuda en el mirador.',
      ),
      [
        task(
          'arrival',
          'order',
          choice(
            'Práctica · Ordena las dos notas.',
            'Luz arrived at nine. Sam had found a wrapper before she arrived.',
            [
              'Sam encontró el envoltorio y luego llegó Luz.',
              'Luz llegó primero.',
              'Ocurrió al mismo tiempo.',
            ],
            chronology,
          ),
          'coach',
        ),
        series(
          'arrival',
          'walk-listen',
          choice(
            'I1 · Sam · 08:55 · Entrevista sobre la caminata. ¿Qué pasó primero, después y al final?',
            '',
            [
              'Luz tomó la foto, Sam vio el envoltorio y luego llegó el equipo.',
              'Sam vio el envoltorio antes de la foto.',
              'El equipo llegó antes que Sam.',
            ],
            'Fíjate en had taken y en qué ocurrió después del hallazgo.',
            'I noticed a wrapper at the lookout. Luz had already taken a photo by then. The team arrived after I found it.',
          ),
          [
            choice(
              'Práctica · ¿Qué pasó primero?',
              '',
              ['El envío.', 'La llamada.', 'No se sabe.'],
              chronology,
              'I had sent the map before I called.',
            ),
            choice(
              '¿Qué ocurrió antes de la foto?',
              '',
              ['Llegó el equipo.', 'Empezó la caminata.', 'Se envió el mapa.'],
              chronology,
              'The team had arrived before I took a photo. Then the walk started.',
            ),
            choice(
              '¿Qué seguía pendiente al llegar Luz?',
              '',
              ['La llamada.', 'El envío del informe.', 'La llegada de Sam.'],
              chronology,
              'By the time Luz arrived, Sam had sent the report. He had not called yet.',
            ),
          ],
        ),
        oral(
          'arrival',
          'Repite la secuencia a tu compañero. ¿Marcaste qué había pasado antes y qué sigue sin saberse?',
          'Luz had taken a photo before Sam noticed the wrapper. We do not know who left it.',
        ),
      ],
    ),
    mission(
      'timeline',
      'Tres horas, tres hechos',
      'Mesa de registro',
      'Ordena envío, llegada y lectura sin inventar la hora de recepción.',
      'Ya separaste el envío de la lectura. Sam tiene una versión de lo ocurrido.',
      dialogue(
        'delivery',
        'Luz',
        '8 de junio · La muestra necesita un letrero. El conductor encontró la entrada original cerrada. Consulta los tres registros de la entrega.',
        'Can you put these notes in order?',
        '¿Puedes ordenar estas notas?',
      ),
      [
        task(
          'timeline',
          'sort',
          choice(
            'Práctica · Reconstruye la secuencia.',
            log,
            ['Envío, llegada, lectura.', 'Llegada, envío, lectura.', 'Lectura, envío, llegada.'],
            reason,
          ),
          'coach',
        ),
        series(
          'timeline',
          'receipt',
          choice(
            '¿Qué se puede afirmar al comparar C1 y T1?',
            log,
            [
              'La lectura fue posterior a la llegada. Se desconoce la hora de recepción.',
              'El equipo recibió el mensaje a las 08:10.',
              'El equipo lo leyó antes de la entrega.',
            ],
            reason,
          ),
          [
            choice(
              '¿Qué fue primero?',
              'The team had read the note before Sam called.',
              ['La lectura.', 'La llamada.', 'No se sabe.'],
              chronology,
            ),
            choice(
              '¿Qué falta por saber?',
              'I sent the report at nine. The team read it at ten.',
              ['Cuándo lo recibieron.', 'Cuándo lo enviaron.', 'Cuándo lo leyeron.'],
              reason,
            ),
            choice(
              '¿Qué seguía pendiente?',
              'Luz had sent the map. Sam had not read it yet.',
              ['La lectura.', 'El envío.', 'Ambos.'],
              reason,
            ),
          ],
        ),
        series(
          'timeline',
          'earlier',
          {
            prompt: prompts.earlier,
            passage: log,
            feedback: chronology,
            form: 'perfect_participle',
            fact: 'past_order',
            answers: [
              'The coordinator had sent the instructions before the driver arrived.',
              'Before the driver arrived, the coordinator had sent the instructions.',
              'By the time the driver arrived, the coordinator had sent the instructions.',
              'The coordinator had sent the instructions by the time the driver arrived.',
            ].flatMap((s) => [s, s.replace('had sent', 'had already sent')]),
            partial: [
              'The coordinator sent the instructions before the driver arrived.',
              'Before the driver arrived, the coordinator sent the instructions.',
            ],
            conflicts: [
              'The driver had arrived before the coordinator sent the instructions.',
              'By the time the driver arrived, the coordinator had not yet sent the instructions.',
              'The coordinator had not sent the instructions before the driver arrived.',
              'Sam had sent the instructions before the driver arrived.',
            ],
          },
          [
            first('Sam', 'the map', 'the team arrived'),
            first('Luz', 'the note', 'the driver called'),
            first('Sam', 'the report', 'the walk started'),
          ],
        ),
        journal(
          'timeline',
          'Escribe tres hechos de C1, D1 y T1 en orden, con una acción anterior explícita.',
          '¿Separaste envío, llegada y lectura sin atribuir una causa?',
          'The coordinator had sent a message at eight ten. The driver arrived at eight thirty-five. The team read it at eight fifty.',
          log,
        ),
      ],
    ),
    mission(
      'accounts',
      'Dos versiones del retraso',
      'Puesto de información',
      'Compara el testimonio de Sam con el registro de la coordinadora.',
      'Ya distingues la hipótesis del dato comprobado. Luz envió un informe más largo.',
      dialogue(
        'witness',
        'Sam',
        '8 de junio · Una entrega para la muestra de conservación se retrasó. El conductor informó que la entrada estaba cerrada. Sam comenta el caso.',
        'I heard about the delay.',
        'Me enteré del retraso.',
      ),
      [
        task(
          'accounts',
          'tag',
          choice(
            'Práctica · ¿Qué fuente documenta únicamente el envío?',
            account,
            ['C2, la coordinadora.', 'S1, Sam.', 'Las dos confirman la recepción.'],
            attribution,
          ),
          'coach',
        ),
        series(
          'accounts',
          'sam-listen',
          choice(
            'S2 · Sam · 09:08 · ¿Qué oyó Sam de primera mano?',
            '',
            [
              'La coordinadora confirmó el envío. La causa sigue siendo una hipótesis.',
              'Sam vio al conductor ignorar el mensaje.',
              'La coordinadora confirmó la lectura.',
            ],
            attribution,
            'I asked the coordinator if she had sent the instructions. She said she had. I think the driver might have missed them, but I did not see the driver.',
          ),
          [
            choice(
              '¿Quién vio la entrada?',
              '',
              ['Luz.', 'Sam.', 'Nadie.'],
              attribution,
              'Luz saw the entrance. Sam did not see it.',
            ),
            choice(
              '¿Qué quedó sin confirmar?',
              '',
              ['La lectura.', 'El envío.', 'Ambos.'],
              attribution,
              'Sam confirmed the time he sent the message. He could not confirm delivery.',
            ),
            choice(
              '¿Qué es una suposición?',
              '',
              [
                'Que el conductor se perdió el mensaje.',
                'Que Luz vio el letrero.',
                'Que el equipo llegó.',
              ],
              attribution,
              'I saw the sign when the team arrived. The driver might have missed the message.',
            ),
          ],
        ),
        series(
          'accounts',
          'trace',
          choice(
            '¿Qué relación hay entre S1 y C2?',
            account,
            [
              'La coordinadora documenta el envío. Sam plantea una posibilidad.',
              'La coordinadora confirmó quién causó el retraso.',
              'Sam vio al conductor.',
            ],
            attribution,
          ),
          [
            choice(
              '¿Quién observó el hecho?',
              'Luz saw the driver. Sam heard about it.',
              ['Luz.', 'Sam.', 'Ambos.'],
              attribution,
            ),
            choice(
              '¿Qué se sabe?',
              'Sam said that the driver might be late.',
              ['Existe una posibilidad.', 'El retraso es seguro.', 'Ya llegó.'],
              attribution,
            ),
            choice(
              '¿Qué se confirmó?',
              'Luz reported that the team had not seen the sign.',
              ['El equipo no vio el letrero.', 'Luz lo movió.', 'El equipo lo vio.'],
              attribution,
            ),
          ],
        ),
        series(
          'accounts',
          'report',
          {
            ...tell('Sam', 'he', 'the driver'),
            prompt: prompts.report,
            passage: account,
            conflicts: [
              'The coordinator said that she had not seen the driver.',
              'Sam said that he had seen the driver.',
              'Sam confirmed that the driver had missed the message.',
              'Sam reported that he had seen the driver.',
            ],
          },
          [
            tell('Luz', 'she', 'the gate'),
            tell('Sam', 'he', 'the sign'),
            tell('Luz', 'she', 'the driver'),
          ],
        ),
        oral(
          'accounts',
          'Explica qué dijo cada fuente y contesta cuál respalda el envío. ¿Mantuviste might para la hipótesis?',
          'According to the coordinator, she sent the instructions. Sam thought the driver might have missed them. Only the coordinator can confirm the dispatch.',
        ),
        journal(
          'accounts',
          'Resume S1 y C2. Atribuye dos afirmaciones, incluye la pregunta de Sam y señala una limitación.',
          '¿Mantuviste la negación, el orden después de if y el grado de certeza?',
          'Sam asked if the coordinator had sent the message. She confirmed the dispatch. Sam had not seen the driver, so his explanation was only a possibility.',
          account,
        ),
      ],
    ),
    mission(
      'field',
      'Lo que muestran las huellas',
      'Sala de edición',
      'Escucha el mensaje de Luz y contrástalo con el aviso de la sede.',
      'Ya tienes el conteo y el horario actualizado. Falta decidir a quién invitar.',
      dialogue(
        'voice',
        'Luz',
        '8 de junio · L1 · 09:15 · Informe de campo en siete partes. Toma notas de los ejemplos y la conclusión. V1, de las 09:30, actualiza el horario de la muestra.',
        'Can you check my notes against the update?',
        '¿Puedes comparar mis notas con el aviso?',
      ),
      [
        task(
          'field',
          'outline',
          choice(
            'Práctica · Anota fuente, dato y límite. ¿Qué resumen conserva los tres?',
            'Sam counted two marks. One person can leave several marks.',
            [
              'Sam contó dos marcas. Se desconoce cuántas personas pasaron.',
              'Sam vio a dos personas.',
              'Una persona cruzó dos veces.',
            ],
            reading,
          ),
          'coach',
        ),
        ...notes.map(([prompt, right, a, b, feedback], i) =>
          task(
            'field',
            'part-' + (i + 1) + '-listen',
            choice('L1 · ' + (i + 1) + '/7 · ' + prompt, '', [right, a, b], feedback, report[i]),
            'coach',
          ),
        ),
        series(
          'field',
          'synthesis',
          {
            prompt: 'L1 · 7/7 · ' + prompts.synthesis,
            passage: bulletin,
            audio: report[6],
            feedback: synthesis,
            answers: [finding + ' ' + opening, opening + ' ' + finding].flatMap((pair) => [
              pair + ' ' + limit,
              pair + ' We do not know what caused the delay.',
            ]),
            partial: [finding, opening, finding + ' ' + opening],
            conflicts: [
              finding + ' The hall will open at two. ' + limit,
              finding + ' ' + opening + ' ' + limit + ' The driver caused the delay.',
            ],
          },
          [
            compare('Sam', 'two', 'hall', 'six'),
            compare('Luz', 'four', 'store', 'ten'),
            compare('Sam', 'three', 'store', 'nine'),
          ],
        ),
        series(
          'field',
          'method',
          choice(
            'V1 · ¿Qué dato pondrías en la ficha de la muestra y con qué límite?',
            bulletin,
            [
              'Comparar marcas en recorridos equivalentes. El clima también puede influir.',
              'Contar a cada visitante por las huellas.',
              'Atribuir todo cambio al letrero.',
            ],
            reading,
          ),
          [
            choice(
              '¿Qué se midió?',
              'Our method counts marks after each walk.',
              ['Marcas.', 'Personas.', 'Fotos.'],
              reading,
            ),
            choice(
              '¿Qué limita el resultado?',
              'Rain could affect the count.',
              ['La lluvia.', 'La hora de apertura.', 'El letrero.'],
              reading,
            ),
            choice(
              '¿Qué falta?',
              'One sample cannot establish a trend.',
              ['Más muestras.', 'Una cuerda.', 'Otro conductor.'],
              reading,
            ),
          ],
        ),
        oral(
          'field',
          'Explica la propuesta de Luz. Tu compañero cree que pasaron tres personas. ¿Cómo comprobarías su interpretación?',
          'Luz wants to test the sign. Did you mean three people or three sets of footprints?',
        ),
        journal(
          'field',
          'Resume la idea central, los dos ejemplos de L1 y una salvedad de V1. Distingue el horario previsto de la apertura vigente.',
          '¿Relacionaste fotos y testimonio con el método? ¿Dejaste abierta la causa?',
          'Luz proposed a trial. The photo and the comment about the sign suggest a problem, but they do not prove a trend. The venue moved the opening to four.',
          bulletin,
        ),
      ],
    ),
    mission(
      'exhibition',
      'Una propuesta para la muestra',
      'Sala comunitaria',
      'Elige un plan, responde a la objeción y revisa el cupo.',
      'Tu decisión y tu propuesta quedan en el registro del equipo.',
      dialogue(
        'booking',
        'Sam',
        '8 de junio · Luz contó tres grupos de huellas. La sede abre a las cuatro. La entrega llegó tarde y se desconoce la causa. Decide cómo mostrar las fotos y medir si mejora la señalización.',
        'Which plan would you recommend?',
        '¿Qué plan recomendarías?',
      ),
      exhibition,
    ),
    mission(
      'transfer',
      'Otro parque, otra prueba',
      'Parque vecinal',
      'Aplica el método a un problema de residuos en otro lugar.',
      'Tu informe está listo. Sam tiene una invitación para Nairobi.',
      dialogue(
        'park',
        'Luz',
        '9 de junio · Simulación independiente en otro parque. Al equipo le preocupan los envoltorios cerca del mirador.',
        'What should we measure here?',
        '¿Qué deberíamos medir aquí?',
      ),
      transfer,
    ),
  ],
};
export const wellingtonPractice = practice;
