import type {
  TravelChapter,
  TravelExerciseStep,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { easternChapterLessons } from './chapter-lessons-east';
import { activities } from './b2-activities';
import {
  scenes,
  missionId,
  objective,
  requirements,
  unit,
  line,
  introductions,
  type Scene,
} from './antarctica-lessons';
import { b2Forms } from './antarctica-exit';
const { task, series, choice, journal, oral, dialogue, practice } = activities<Scene>(
  'antarctica-',
  missionId,
  objective,
  requirements,
  line,
);
const original = easternChapterLessons.antarctica.dialogue;
const rule =
  'Must obliga, may permite y should recomienda. Solo la guía responsable puede confirmar que la ruta está despejada.';
const wait =
  'Distingue el pedido de Inez de la respuesta de la guía. El desembarco sigue en espera.';
const log =
  'Ordena las fuentes por fecha. Atribuye la observación al equipo de campo, la recomendación a Sam y el pedido a Inez.';
const past =
  'En una hipótesis pasada usa had + participio y might have + participio. No cambia los hechos.';
const publicRule =
  'Conserva la condición, quién verifica y la hora. Evita dar permiso antes de tiempo.';
const workshop =
  'Contrasta la opinión con el aviso. Mantén la restricción horaria y explica qué queda por acordar.';
function listen(
  scene: Scene,
  id: string,
  audio: string,
  prompt: string,
  answers: [string, string, string],
  feedback: string,
) {
  return task(scene, id, choice(prompt, '', answers, feedback, audio));
}
type Check = [string, string, string, string, string];
function reading(
  scene: Scene,
  name: string,
  feedback: string,
  items: [Check, Check, Check, Check],
) {
  const [first, a, b, c] = items.map(([passage, prompt, right, d1, d2]) =>
    choice(prompt, passage, [right, d1, d2], feedback),
  );
  return series(scene, name, first, [a, b, c]);
}
function write(
  scene: Scene,
  name: string,
  prompt: string,
  answers: string[],
  feedback: string,
  conflicts?: string[],
) {
  return task(scene, name, { prompt, answers, feedback, conflicts, form: 'risk_concession' });
}
function replies(step: TravelExerciseStep, lines: [string, string, string][]) {
  step.storyReplies = lines.map(([speaker, en, es], i) => ({
    speaker,
    line: line(en, es),
    answers: [step.exercise.acceptedAnswers[i]],
  }));
  return step;
}
const protocol: TravelStep[] = [
  reading('protocol', 'rule', rule, [
    [
      original[0].en,
      'Read both clauses. ¿Qué permite desembarcar?',
      'La guía responsable debe confirmar que la ruta está despejada.',
      'Basta con que la nevada termine.',
      'Basta pedir autorización.',
    ],
    [
      'Visitors must stay on the marked route.',
      '¿Qué indica must?',
      'Obligación.',
      'Sugerencia.',
      'Posibilidad.',
    ],
    [
      'The visit may proceed only after confirmation.',
      '¿Cuándo se permite la visita?',
      'Después de la confirmación.',
      'Cuando se solicita.',
      'En todo momento.',
    ],
    [
      'The gate is closed until the guide calls.',
      'En otro lugar, ¿qué se debe esperar?',
      'La llamada de la guía.',
      'El cierre de la puerta.',
      'La salida del grupo.',
    ],
  ]),
  listen(
    'protocol',
    'field',
    original[1].en,
    'What changed? Identifica el alcance del informe de Inez.',
    ['La nevada cubrió algunas señales.', 'Se perdió toda la ruta.', 'Se autorizó el desembarco.'],
    rule,
  ),
  write(
    'protocol',
    'must',
    'State the rule. Empieza con Visitors. Usa must, stay on y the marked route.',
    ['Visitors must stay on the marked route.'],
    rule,
    ['Visitors may stay on the marked route.'],
  ),
  oral(
    'protocol',
    'Explain the rule to a visitor. ¿Qué puede hacer y qué debe esperar?',
    'Visitors must stay on the marked route. We need confirmation before landing.',
  ),
  journal(
    'protocol',
    'Write one instruction for a visitor. Conserva el permiso y el requisito.',
    '¿Se entiende a quién esperar?',
    'We may proceed only after the lead guide has confirmed that the route is clear.',
  ),
];
const brief: TravelStep[] = [
  listen(
    'brief',
    'delay',
    original[2].en,
    'What does Sam recommend?',
    [
      'Aplazar el desembarco y revisar el plan si llega autorización.',
      'Desembarcar en la próxima reunión pase lo que pase.',
      'Cancelar para siempre la visita.',
    ],
    wait,
  ),
  listen(
    'brief',
    'request',
    original[3].en,
    'What will Inez do?',
    [
      'Registrar la decisión y pedir una actualización antes de la reunión.',
      'Certificar que la ruta ya está despejada.',
      'Sustituir a la guía.',
    ],
    wait,
  ),
  reading('brief', 'status', wait, [
    [
      'Snow covered the markers. We asked for an update.',
      'Has permission arrived?',
      'No consta una respuesta.',
      'Sí, la solicitud da permiso.',
      'Sí, porque se ve la nieve.',
    ],
    [
      'We asked for an update.',
      '¿Qué se hizo?',
      'Se pidió información.',
      'Llegó la respuesta.',
      'Se habilitó la ruta.',
    ],
    [
      'The lead guide has to clear the route.',
      '¿Quién habilita la ruta?',
      'La guía responsable.',
      'Sam.',
      'Inez.',
    ],
    [
      'The visit is on hold. We will wait for the guide.',
      'En otra visita, ¿qué procede?',
      'Esperar la verificación.',
      'Empezar la visita.',
      'Partir sin guía.',
    ],
  ]),
  write(
    'brief',
    'owner',
    'Assign verification. Usa The lead guide + must o has to + confirm (that) the route is clear.',
    [
      'The lead guide must confirm the route is clear.',
      'The lead guide has to confirm that the route is clear.',
      'The lead guide must confirm that the route is clear.',
      'The lead guide has to confirm the route is clear.',
    ],
    wait,
    ['Sam must confirm the route is clear.'],
  ),
  write(
    'brief',
    'clarify',
    'Ask for clarification. Pregunta «¿Podrías confirmar la ruta?» con Could you…?',
    ['Could you confirm the route?'],
    wait,
  ),
  replies(
    write(
      'brief',
      'plan',
      'Keep the delay. Elige qué preparar mientras esperan. A · Prepara una visita modificada y condicionada. B · Prepara una sesión a bordo.',
      ['Prepare a revised visit.', 'Prepare an onboard session.'],
      wait,
    ),
    [
      ['Sam', 'What if the route stays closed?', '¿Y si la ruta sigue cerrada?'],
      [
        'Luz',
        'Are we giving up our chance to visit?',
        '¿Estamos renunciando a la posibilidad de hacer la visita?',
      ],
    ],
  ),
  write(
    'brief',
    'reply',
    'Answer your teammate. A · Conserva una alternativa con Keep a backup. B · Explica que aún podemos hacer la visita después con We can still…',
    ['Keep a backup.', 'We can still visit later.'],
    'Responde a la objeción de tu plan sin prometer un desembarco.',
  ),
  oral(
    'brief',
    'Brief the group. Explica la nieve, la espera, quién verificará y cuándo. Responde a dos dudas. ¿Por qué esperar si mejora el clima? ¿Qué haremos mientras tanto?',
    'Snow covered some markers. The landing is on hold. We need the lead guide’s update before the briefing.',
  ),
  journal(
    'brief',
    'Write the situation update. Anota la decisión, el motivo y la próxima verificación.',
    'Comprueba que el pedido sigue pendiente.',
    'Snow covered the markers. The landing is on hold. We will wait for the lead guide.',
  ),
];
const report: TravelStep[] = [
  listen(
    'report-final',
    'dispatch',
    'Our first check was the protocol. It requires visitors to stay on the marked route. The field team reported that snowfall covered some markers. Our second check found two messages from the ship. One was a copy of the other. Sam recommended a delay. Inez recorded a request for an update before the briefing. The forecast suggests better weather but cannot give permission. Only the lead guide can confirm that the route is clear. We have no reply yet.',
    'March 6 · Inez. Which two findings and limitation can you report?',
    [
      'Hay señales cubiertas y un mensaje duplicado. El pronóstico no confirma el paso.',
      'Hay dos confirmaciones y permiso inmediato.',
      'Sam verificó las señales y concedió permiso.',
    ],
    log,
  ),
  write(
    'report-final',
    'attribution',
    'Who advised waiting? Escribe el nombre + recommended a delay.',
    ['Sam recommended a delay.'],
    log,
    ['Inez recommended a delay.'],
  ),
  replies(
    write(
      'report-final',
      'update',
      'March 7 · Abre uno de dos seguimientos ficticios de la radio. En el primer archivo hay una respuesta directa de la guía. En el segundo sigue pendiente. Escucha a Inez antes de decidir.',
      ['Read the first file.', 'Read the second file.'],
      log,
    ),
    [
      [
        'Inez',
        'March seventh, ten in the morning. The lead guide confirms the marked route is clear. A revised landing is authorized at noon.',
        '7 de marzo, diez de la mañana. La guía responsable confirma que la ruta señalizada está despejada. Autoriza el desembarco modificado al mediodía.',
      ],
      [
        'Inez',
        'March seventh, ten in the morning. The lead guide has not confirmed the route. The landing is still on hold.',
        '7 de marzo, diez de la mañana. La guía responsable aún no confirma la ruta. El desembarco sigue en espera.',
      ],
    ],
  ),
  reading('report-final', 'chronology', log, [
    [
      'First the field team reported snow. Then Inez recorded a request. Later we checked the radio.',
      'Reconstruct the log. Compara el registro con lo que acabas de escuchar.',
      'Nevada, aplazamiento, solicitud, actualización.',
      'Actualización, aplazamiento, nevada, solicitud.',
      'Autorización antes de la nevada.',
    ],
    [
      'The field team reported snow.',
      '¿Quién observó la nieve?',
      'El equipo de campo.',
      'Sam.',
      'Los visitantes.',
    ],
    [
      'The forecast suggests better weather.',
      '¿Qué demuestra el pronóstico?',
      'Solo una posibilidad de mejora.',
      'Autorización.',
      'Nieve confirmada.',
    ],
    [
      'We checked the log. One message was a copy of the other.',
      '¿Son fuentes independientes?',
      'No, es el mismo mensaje.',
      'Sí, son dos.',
      'Sí, hay dos testigos.',
    ],
  ]),
  replies(
    write(
      'report-final',
      'outcome',
      'Decide for noon. Solo con autorización expresa puedes elegir la visita modificada. Siempre puedes elegir la sesión a bordo.',
      ['Plan the revised visit.', 'Keep the onboard session.'],
      publicRule,
    ),
    [
      [
        'Sam',
        'At noon we will go ashore and stay on the marked route.',
        'Al mediodía iremos a tierra y seguiremos la ruta señalizada.',
      ],
      [
        'Luz',
        'At noon we will meet on the ship and compare our field notes.',
        'Al mediodía nos reuniremos en el barco para comparar nuestras notas.',
      ],
    ],
  ),
  journal(
    'report-final',
    'Write your report in two paragraphs. Method and findings · ordena los dos días, el protocolo, el informe oral y la actualización. Limitations and recommendation · explica qué sigue en duda, la decisión, una objeción y tu respuesta, el plan alternativo y quién se hará cargo.',
    'Contrasta tu informe con la bitácora. Identifica cada fuente y limita la conclusión a la evidencia disponible.',
    'First the field team reported snow. Then Sam recommended a delay. Inez recorded a request for an update.\n\nAlthough the forecast suggests better weather, conditions may change. The guide will check the route.',
  ),
  oral(
    'report-final',
    'Present your report. Sam asks, “Why trust the second message?” Explica qué fuente tiene autoridad y qué limitación persiste.',
    'The forecast cannot give permission. Only the lead guide can confirm the route.',
  ),
];
const alternate: TravelStep[] = [
  listen(
    'counterfactual',
    'hindsight',
    'Snow covered the path. We waited. If we had called, we might have heard earlier. The team could have changed the plan.',
    'Which event is established?',
    ['Esperaron por la nieve.', 'Llamaron antes.', 'Cambiaron el plan.'],
    past,
  ),
  reading('counterfactual', 'future', past, [
    [
      'If the guide calls, we can reconsider. If we had called, we might have heard earlier.',
      'Which idea is still possible?',
      'Reconsiderar si llama la guía.',
      'Haber llamado antes.',
      'Cambiar el pasado.',
    ],
    [
      'If we had called, we might have heard earlier.',
      '¿Qué sitúa la llamada imaginaria en el pasado?',
      'Had called.',
      'Earlier.',
      'We.',
    ],
    [
      'We would have seen the ship if the fog had lifted.',
      '¿Cuál es la condición imaginada?',
      'Que se despejara la niebla.',
      'Que el barco saliera.',
      'Que llegara el grupo.',
    ],
    [
      'We could have left sooner if the bus had arrived.',
      '¿Qué es hipotético?',
      'Una salida anterior.',
      'Una autorización.',
      'Un desembarco confirmado.',
    ],
  ]),
  write(
    'counterfactual',
    'alternative',
    'Imagine a different past. Usa the markers, had remained visible, the team y might have considered an earlier landing. Puedes invertir el orden de las cláusulas.',
    [
      unit('counterfactual').lesson.examples[1].en,
      'The team might have considered an earlier landing if the markers had remained visible.',
    ],
    past,
  ),
  oral(
    'counterfactual',
    'Compare a real future condition with a missed opportunity. Explica qué sigue incierto.',
    'If the guide calls, we can reconsider. We might have heard earlier if we had called.',
  ),
  journal(
    'counterfactual',
    'Write a retrospective. Incluye una hipótesis pasada y un límite de la evidencia.',
    'Comprueba que tu hipótesis no cambie los hechos.',
    'If we had called, we might have heard earlier. We still needed permission.',
  ),
];
const audience: TravelStep[] = [
  listen(
    'audience',
    'tone',
    'Staff must await authorization. Please wait until the guide says we can go.',
    'Which message is for visitors?',
    [
      'El segundo, más directo y sin tecnicismos.',
      'El primero, por su tono formal.',
      'Ambos conceden permiso.',
    ],
    publicRule,
  ),
  reading('audience', 'handover', publicRule, [
    [
      'Landing may proceed only after the lead guide confirms the route is clear.',
      'Morning handover. What must survive a rewrite?',
      'La condición y la persona responsable.',
      'Solo el destino.',
      'Una promesa de salida.',
    ],
    [
      'Staff must await authorization.',
      '¿Qué debe hacer el personal?',
      'Esperar.',
      'Salir.',
      'Autorizar.',
    ],
    [
      'Please wait until the guide says we can go.',
      '¿A quién se espera?',
      'A la guía.',
      'A los visitantes.',
      'A Sam.',
    ],
    [
      'Staff will meet visitors on the ship.',
      '¿Qué lugar debes comunicar?',
      'El barco.',
      'La costa.',
      'La terminal.',
    ],
  ]),
  write(
    'audience',
    'plain',
    'Rephrase the morning rule. Usa We can go ashore + only after + the lead guide says (that) the route is clear.',
    [
      'We can go ashore only after the lead guide says the route is clear.',
      'We can go ashore only after the lead guide says that the route is clear.',
    ],
    publicRule,
    ['We can go ashore now.'],
  ),
  journal(
    'audience',
    'Now use the actual decision. Redacta el relevo formal y un primer aviso al público. Conserva autorización, lugar y hora.',
    'Revisa ambos mensajes con tu bitácora.',
    'Staff will meet visitors at noon. Please meet us here at noon.',
  ),
  dialogue(
    'question',
    'Luz',
    'Luz lee tu borrador. Revisa la expresión ambigua en su pregunta.',
    'When you say we can proceed, where should we go, and when?',
    'Cuando dices que podemos seguir, ¿adónde vamos y a qué hora?',
  ),
  write(
    'audience',
    'revision',
    'Clarify for Luz. Según el plan, indica que podemos desembarcar al mediodía y seguir la ruta señalizada o invita a la sesión a bordo al mediodía.',
    ['We can go ashore at noon. Stay on the marked route.', 'Join the onboard session at noon.'],
    publicRule,
  ),
  oral(
    'audience',
    'Give the final announcement. Aclara la autorización para el personal y explica la acción a los visitantes.',
    'We can go ashore at noon. Stay on the marked route.',
    'Join the onboard session at noon.',
  ),
];
const rehearsal: TravelStep[] = [
  listen(
    'b2-check',
    'club',
    'I support the club because students need a break. The club wants music after lunch.',
    'What is the case for music?',
    [
      'Los estudiantes necesitan un descanso.',
      'No hay sala disponible.',
      'La encuesta pide silencio.',
    ],
    workshop,
  ),
  listen(
    'b2-check',
    'school',
    'The school needs a quiet room for study. The survey shows that most students want quiet.',
    'What supports the other position?',
    ['Una encuesta sobre el silencio.', 'El horario de música.', 'Una opinión sin fuente.'],
    workshop,
  ),
  reading('b2-check', 'transfer', workshop, [
    [
      'The club wants music after lunch. The notice says the room is free only before lunch.',
      'What assumption fails?',
      'Que la sala esté libre después del almuerzo.',
      'Que exista el club.',
      'Que haya un aviso.',
    ],
    [
      'The school needs a quiet room.',
      '¿Qué se necesita?',
      'Una sala silenciosa.',
      'Música.',
      'Almuerzo.',
    ],
    [
      'The survey shows that most students want quiet.',
      '¿Qué fuente apoya el estudio?',
      'La encuesta.',
      'El club.',
      'El horario.',
    ],
    [
      'The room is free only before lunch.',
      '¿Qué hora podrías proponer en otro taller?',
      'Antes del almuerzo.',
      'Después del almuerzo.',
      'Cualquier hora.',
    ],
  ]),
  oral(
    'b2-check',
    'Defend a proposal. Pide a otra persona que objete o ensaya ambos papeles. Nuevo dato del club: “We need the entire hour.” Aclara, negocia y confirma un acuerdo.',
    'Could we meet in shifts? Can we confirm both times?',
  ),
  journal(
    'b2-check',
    'Revise your proposal for the school. Cita el aviso y la encuesta. Contesta una objeción, plantea una alternativa pasada y escribe un aviso breve para estudiantes.',
    'Autoevaluación. ¿Distingues evidencia y postura? ¿Tu argumento es claro, preciso, variado y coherente? ¿Negociaste una solución y la confirmaste?',
    'Although space is limited, we can offer two shifts before lunch. The club can meet later.',
  ),
];
const stops: [string, string, string, string, TravelStep[]][] = [
  [
    'Puente de mando',
    'Compara el protocolo simulado con la radio.',
    'Inez',
    'We have a field report. Check the protocol with me.',
    protocol,
  ],
  [
    'Mesa de cartas',
    'Aplaza el desembarco y responde a tu equipo.',
    'Sam',
    'What can we do while we wait?',
    brief,
  ],
  [
    'Cabina de radio',
    'Compara el informe del 6 de marzo con el seguimiento del día siguiente.',
    'Inez',
    'Listen to the full report before you open the next file.',
    report,
  ],
  [
    'Cubierta de popa',
    'Distingue una posibilidad futura de un pasado imaginario.',
    'Luz',
    'Could things have gone differently?',
    alternate,
  ],
  [
    'Salón del barco',
    'Adapta el relevo al público y aclara una duda.',
    'Luz',
    'What should we tell our visitors?',
    audience,
  ],
  [
    'Última guardia',
    'Ensayo guiado en otro ámbito. La evaluación independiente es opcional.',
    'Sam',
    'One last rehearsal. Can you help a school share a room?',
    rehearsal,
  ],
];
const translations = [
  'Tenemos un informe de campo. Revisa conmigo el protocolo.',
  '¿Qué podemos hacer mientras esperamos?',
  'Escucha el informe completo antes de abrir el siguiente archivo.',
  '¿Podrían haber salido las cosas de otra manera?',
  '¿Qué les decimos a los visitantes?',
  'Un último ensayo. ¿Puedes ayudar a una escuela a compartir una sala?',
];
const success = [
  'Ya distingues la regla de la recomendación.',
  'Se aplazó el desembarco. Guardamos tu plan y tu respuesta.',
  'El equipo recibió tu informe y conservó la decisión.',
  'La hipótesis quedó separada de la bitácora.',
  'El equipo tiene un aviso claro para el mediodía.',
  'Terminó la práctica. Sam y Luz te esperan junto a la ventana.',
];
function mission(scene: Scene, i: number): TravelMission {
  const [place, goal, speaker, en, steps] = stops[i];
  return {
    id: missionId(scene),
    title: unit(scene).lesson.title,
    place: 'Antártida · ' + place,
    objective: goal,
    success: success[i],
    minutes: [8, 18],
    objectiveId: objective(scene),
    authoredAudio: true,
    vocabulary: unit(scene).vocabulary,
    steps: [
      dialogue(scene + '-intro', speaker, goal, en, translations[i]),
      ...introductions[scene],
      ...steps,
    ],
  };
}
export const antarcticaChapter: TravelChapter = {
  id: 'antarctica',
  revision: 7,
  studySnapshots: true,
  title: 'El último mensaje a casa',
  stamp: 'Antártida',
  postcard: 'Una ventana al hielo',
  collectible: 'Bitácora del viaje',
  message: 'Sam y Luz se quedan contigo para ver pasar el hielo. La última página es tuya.',
  missions: scenes.map(mission),
  b2Forms,
};
export const antarcticaPractice = practice;
