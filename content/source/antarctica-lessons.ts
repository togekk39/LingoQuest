import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const scenes = [
  'protocol',
  'brief',
  'report-final',
  'counterfactual',
  'audience',
  'b2-check',
] as const;
export type Scene = (typeof scenes)[number];
export const missionId = (scene: Scene) => 'antarctica-' + scene;
const group = (scene: Scene) =>
  'lq-antarctica-' + (scene === 'protocol' || scene === 'brief' ? 'protocol' : 'capstone');
export const objective = (scene: Scene) => group(scene) + '.' + scene;
type Pair = [string, string];
type Word = [string, string, string, string];
interface Module {
  title: string;
  prerequisites: string[];
  words: Word[];
  review: Word[];
  explanation: string;
  form: string;
  examples: Pair[];
  conversation: Pair[];
  language: Pair[];
}
const modules: Record<Scene, Module> = {
  protocol: {
    title: 'Permiso y obligación en el hielo',
    prerequisites: [
      'lq-nairobi-agreements.passive:form',
      'lq-cairo-instructions.unless:form',
      'lq-cape-town-sources.source-quality:r',
    ],
    words: [
      [
        'protocol',
        'protocolo',
        'The protocol has two sections.',
        'El protocolo tiene dos secciones.',
      ],
      [
        'landing',
        'desembarco',
        'We need permission for a landing.',
        'Necesitamos permiso para desembarcar.',
      ],
      [
        'authorization',
        'autorización',
        'Who can give authorization?',
        '¿Quién puede dar autorización?',
      ],
      [
        'only after',
        'solo después de que',
        'Enter only after the bell.',
        'Entra solo después de la campana.',
      ],
      ['on hold', 'en espera', 'The visit is on hold.', 'La visita está en espera.'],
    ],
    review: [
      [
        'restriction',
        'restricción',
        'The restriction applies to visitors.',
        'La restricción se aplica a los visitantes.',
      ],
      ['advisory', 'aviso preventivo', 'Read the weather advisory.', 'Lee el aviso meteorológico.'],
      ['proceed', 'seguir adelante', 'When may we proceed?', '¿Cuándo podemos seguir?'],
    ],
    explanation:
      'Must impone una obligación. May permite una acción. Only after introduce el requisito previo. Until marca hasta cuándo hay que esperar. Should be delayed recomienda aplazar algo sin decir quién lo hará. Ninguna recomendación concede permiso.',
    form: 'only after',
    examples: [
      ['Visitors must stay on the path.', 'Los visitantes deben permanecer en el sendero.'],
      [
        'The tour may go ahead only after the lead guide has confirmed that the path is clear.',
        'El recorrido puede realizarse solo después de que la guía responsable confirme que el sendero está despejado.',
      ],
      [
        'The trip should be delayed until the next briefing.',
        'Se debería aplazar el viaje hasta la próxima reunión.',
      ],
    ],
    conversation: [
      ['May we leave now?', '¿Podemos salir ahora?'],
      ['We must wait for confirmation.', 'Debemos esperar la confirmación.'],
    ],
    language: [
      [
        'The sign says the visit is on hold until the guide calls. We need confirmation of the time.',
        'El letrero indica que la visita está en espera hasta que llame la guía. Necesitamos confirmación de la hora.',
      ],
      [
        'Follow the marked route. Look for route markers.',
        'Sigue la ruta señalizada. Busca las señales de la ruta.',
      ],
      [
        'The field team reports that the morning’s snowfall has covered some steps.',
        'El equipo de campo informa que la nevada de la mañana cubrió algunos escalones.',
      ],
      [
        'Snowfall covered the road. We should wait.',
        'La nevada cubrió la carretera. Deberíamos esperar.',
      ],
      [
        'A request is not permission. The gate is closed.',
        'Una solicitud no es un permiso. La puerta está cerrada.',
      ],
      [
        'The guide must check the trail. We can stay here.',
        'La guía debe revisar el sendero. Podemos quedarnos aquí.',
      ],
    ],
  },
  brief: {
    title: 'Una reunión sin respuesta todavía',
    prerequisites: [
      'lq-antarctica-protocol.protocol:w',
      'lq-nairobi-agreements.mediate:s',
      'lq-wellington-reporting.attribute:s',
      'lq-hobart-risk.certainty:l',
    ],
    words: [
      [
        'field team',
        'equipo de campo',
        'The field team reported a change.',
        'El equipo de campo informó de un cambio.',
      ],
      [
        'clear the route',
        'habilitar la ruta',
        'Can the lead guide clear the route?',
        '¿Puede la guía responsable habilitar la ruta?',
      ],
      [
        'given that',
        'dado que',
        'Given that it is late, we should wait.',
        'Dado que es tarde, deberíamos esperar.',
      ],
      [
        'authorize',
        'autorizar',
        'Who can authorize a visit?',
        '¿Quién puede autorizar una visita?',
      ],
      ['defer', 'aplazar', 'We should defer the decision.', 'Deberíamos aplazar la decisión.'],
    ],
    review: [
      ['on hold', 'en espera', 'The landing is on hold.', 'El desembarco está en espera.'],
      [
        'unresolved',
        'sin resolver',
        'One concern is unresolved.',
        'Queda una inquietud por resolver.',
      ],
      [
        'contingency',
        'plan alternativo',
        'Do we have a contingency plan?',
        '¿Tenemos un plan alternativo?',
      ],
    ],
    explanation:
      'Vincula la evidencia con la decisión usando given that o given + sustantivo. Has requested indica que se pidió algo. Has received confirma la recepción. Pide precisión con Could you confirm…? Must y has to expresan obligación. Explica quién verifica y cuándo.',
    form: 'given that',
    examples: [
      [
        'Given that report, the visit should be delayed.',
        'Dado ese informe, se debería aplazar la visita.',
      ],
      ['Could you confirm the time?', '¿Podrías confirmar la hora?'],
      ['The lead guide has to check the route.', 'La guía responsable tiene que revisar la ruta.'],
    ],
    conversation: [
      ['Did we get an update?', '¿Llegó alguna novedad?'],
      ['We asked for one before the briefing.', 'La solicitamos para antes de la reunión.'],
    ],
    language: [
      ['We asked for a landing time.', 'Preguntamos por la hora del desembarco.'],
      [
        'If the lead guide clears the route, we can review the plan at the next briefing.',
        'Si la guía responsable habilita la ruta, podemos revisar el plan en la próxima reunión.',
      ],
      [
        'I’ll record the decision and ask the team to update us before lunch.',
        'Registraré la decisión y le pediré al equipo que nos informe antes del almuerzo.',
      ],
      [
        'You must confirm that the trail is clear. Could you confirm the route?',
        'Debes confirmar que el sendero está despejado. ¿Podrías confirmar la ruta?',
      ],
      [
        'Prepare a revised visit or an onboard session.',
        'Prepara una visita modificada o una sesión a bordo.',
      ],
      [
        'Keep a backup. We can still visit later.',
        'Mantén una alternativa. Aún podemos hacer la visita después.',
      ],
      [
        'Snow covered the markers. We will wait for the guide.',
        'La nieve cubrió las señales. Esperaremos a la guía.',
      ],
    ],
  },
  'report-final': {
    title: 'La bitácora cambia de fecha',
    prerequisites: [
      'lq-antarctica-protocol.brief:s',
      'lq-cape-town-sources.synthesis:w',
      'lq-wellington-reporting.proposal:w',
      'lq-nairobi-agreements.passive:w',
    ],
    words: [
      [
        'findings',
        'hallazgos',
        'Our findings come from two checks.',
        'Nuestros hallazgos provienen de dos revisiones.',
      ],
      [
        'limitation',
        'limitación',
        'State one limitation of the evidence.',
        'Indica una limitación de la evidencia.',
      ],
      [
        'recommendation',
        'recomendación',
        'Her recommendation was a delay.',
        'Su recomendación fue un aplazamiento.',
      ],
      [
        'implications',
        'consecuencias',
        'Consider the implications for visitors.',
        'Considera las consecuencias para los visitantes.',
      ],
    ],
    review: [
      [
        'outcome',
        'resultado',
        'The outcome depends on the guide.',
        'El resultado depende de la guía.',
      ],
      ['evidence', 'evidencia', 'We compared the evidence.', 'Comparamos la evidencia.'],
      [
        'action item',
        'tarea pendiente',
        'Assign each action item.',
        'Asigna cada tarea pendiente.',
      ],
    ],
    explanation:
      'Organiza el informe con Method (fuentes y método), Findings (hechos atribuidos), Limitations (qué sigue en duda) y Recommendation (acción y responsable). Ordena lo ocurrido con first, then y later. Un pronóstico no confirma el estado de la ruta. Usa may para una posibilidad y responde a una objeción con although.',
    form: 'although',
    examples: [
      [
        'First we checked the log. Then we called the team.',
        'Primero revisamos la bitácora. Luego llamamos al equipo.',
      ],
      [
        'Although the forecast is good, the route may change.',
        'Aunque el pronóstico es bueno, la ruta puede cambiar.',
      ],
      ['The guide recommended a delay.', 'La guía recomendó un aplazamiento.'],
    ],
    conversation: [
      ['Is this a finding or an inference?', '¿Es un hallazgo o una deducción?'],
      ['It is an inference from the forecast.', 'Es una deducción a partir del pronóstico.'],
    ],
    language: [
      [
        'Read the later message. Choose the first or second file.',
        'Lee el mensaje posterior. Elige el primer o el segundo archivo.',
      ],
      [
        'Snowfall covered some markers. The field team reported snow.',
        'La nevada cubrió algunas señales. El equipo de campo informó de nieve.',
      ],
      [
        'The protocol requires visitors to stay on the marked route.',
        'El protocolo exige que los visitantes permanezcan en la ruta señalizada.',
      ],
      [
        'We checked the radio before the briefing and recorded a request for an update.',
        'Revisamos la radio antes de la reunión y registramos una solicitud de actualización.',
      ],
      [
        'Only the lead guide can confirm that it is clear.',
        'Solo la guía responsable puede confirmar que está despejada.',
      ],
      [
        'A landing should be delayed until then. We have no reply yet.',
        'Se debería aplazar el desembarco hasta entonces. Aún no tenemos respuesta.',
      ],
      [
        'The forecast suggests better weather but cannot give permission.',
        'El pronóstico sugiere mejor clima pero no puede dar permiso.',
      ],
      [
        'Keep the onboard session as a backup. Plan the revised visit.',
        'Mantén la sesión a bordo como alternativa. Planifica la visita modificada.',
      ],
      [
        'If conditions change, we will wait. This does not mean the trip can start now.',
        'Si cambian las condiciones, esperaremos. Esto no significa que el viaje pueda empezar ahora.',
      ],
      [
        'Our second check found two messages from the ship. One was a copy of the other.',
        'En la segunda revisión hallamos dos mensajes del barco. Uno era copia del otro.',
      ],
    ],
  },
  counterfactual: {
    title: 'Lo que pudo haber pasado',
    prerequisites: [
      'lq-wellington-reporting.prior-past:form',
      'lq-cape-town-sources.argument:form',
      'lq-antarctica-capstone.report-final:l',
    ],
    words: [
      [
        'in hindsight',
        'en retrospectiva',
        'In hindsight, we needed more time.',
        'En retrospectiva, necesitábamos más tiempo.',
      ],
      ['would have', 'habría', 'I would have waited.', 'Yo habría esperado.'],
      [
        'missed opportunity',
        'oportunidad perdida',
        'Was it a missed opportunity?',
        '¿Fue una oportunidad perdida?',
      ],
      ['preventable', 'evitable', 'The delay was preventable.', 'El retraso era evitable.'],
      [
        'consequence',
        'consecuencia',
        'A delay was one possible consequence.',
        'Una posible consecuencia era un retraso.',
      ],
    ],
    review: [
      ['limitation', 'limitación', 'Describe the limitation.', 'Describe la limitación.'],
      ['plausible', 'plausible', 'That seems plausible.', 'Eso parece plausible.'],
      ['inference', 'deducción', 'Check the inference.', 'Revisa la deducción.'],
    ],
    explanation:
      'Para una posibilidad futura usa if + presente y can o will. Para imaginar otro pasado usa if + had + participio y would, might o could + have + participio. Might deja más duda. Puedes invertir las cláusulas. La hipótesis nunca modifica la bitácora.',
    form: 'might have',
    examples: [
      ['If the guide calls, we can reconsider.', 'Si llama la guía, podemos reconsiderarlo.'],
      [
        'If the markers had remained visible, the team might have considered an earlier landing.',
        'Si las señales hubieran seguido visibles, el equipo podría haber considerado desembarcar antes.',
      ],
      [
        'We could have left sooner if the bus had arrived.',
        'Podríamos haber salido antes si hubiera llegado el autobús.',
      ],
    ],
    conversation: [
      ['Would that have changed the rule?', '¿Eso habría cambiado la regla?'],
      ['No. We still needed permission.', 'No. Aún necesitábamos permiso.'],
    ],
    language: [
      ['We still needed permission.', 'Aún necesitábamos permiso.'],
      ['Snow covered the path. We waited.', 'La nieve cubrió el sendero. Esperamos.'],
      [
        'If we had called, we might have heard earlier.',
        'Si hubiéramos llamado, quizá nos habríamos enterado antes.',
      ],
      ['The team could have changed the plan.', 'El equipo podría haber cambiado el plan.'],
      [
        'We would have seen the ship if the fog had lifted.',
        'Habríamos visto el barco si se hubiera despejado la niebla.',
      ],
    ],
  },
  audience: {
    title: 'Una decisión para dos públicos',
    prerequisites: [
      'lq-antarctica-capstone.report-final:w',
      'lq-cape-town-sources.media-stance:w',
      'lq-nairobi-agreements.mediate:s',
    ],
    words: [
      [
        'executive summary',
        'resumen ejecutivo',
        'Write a concise executive summary.',
        'Escribe un resumen ejecutivo breve.',
      ],
      [
        'stakeholder',
        'parte interesada',
        'Ask each stakeholder.',
        'Consulta a cada parte interesada.',
      ],
      [
        'plain language',
        'lenguaje sencillo',
        'Use plain language for visitors.',
        'Usa lenguaje sencillo para los visitantes.',
      ],
      ['takeaway', 'idea principal', 'What is the main takeaway?', '¿Cuál es la idea principal?'],
      [
        'actionable',
        'que se puede poner en práctica',
        'Make the advice actionable.',
        'Da un consejo que se pueda seguir.',
      ],
    ],
    review: [
      ['findings', 'hallazgos', 'Summarize the findings.', 'Resume los hallazgos.'],
      [
        'limitation',
        'limitación',
        'Keep the limitation clear.',
        'Expresa la limitación con claridad.',
      ],
      [
        'recommendation',
        'recomendación',
        'Explain your recommendation.',
        'Explica tu recomendación.',
      ],
    ],
    explanation:
      'Para el personal usa authorization y proceed. Para los visitantes, usa says y go ashore. Mantén la condición, el momento, la acción y quién decide. Lee primero el ejemplo de la mañana y después adapta el plan real de tu equipo.',
    form: 'go ashore',
    examples: [
      ['Staff must await authorization.', 'El personal debe esperar autorización.'],
      [
        'Please wait until the guide says we can go.',
        'Esperen hasta que la guía diga que podemos ir.',
      ],
    ],
    conversation: [
      ['What does proceed mean here?', '¿Qué significa proceed aquí?'],
      ['It means go ashore.', 'Significa ir a tierra.'],
    ],
    language: [
      [
        'Landing may proceed only after the lead guide confirms the route is clear.',
        'El desembarco puede realizarse solo después de que la guía responsable confirme que la ruta está despejada.',
      ],
      [
        'We can go ashore at noon. Stay on the marked route.',
        'Podemos desembarcar al mediodía. Permanezcan en la ruta señalizada.',
      ],
      [
        'Join the onboard session at noon. The visit is on hold.',
        'Únanse a la sesión a bordo al mediodía. La visita está en espera.',
      ],
      [
        'The lead guide says that the path is clear.',
        'La guía responsable dice que el sendero está despejado.',
      ],
      [
        'Staff will meet visitors on the ship. Please meet us here.',
        'El personal recibirá a los visitantes en el barco. Reúnanse aquí con nosotros.',
      ],
    ],
  },
  'b2-check': {
    title: 'Defender una propuesta y revisarla',
    prerequisites: [
      'lq-antarctica-capstone.counterfactual:w',
      'lq-antarctica-capstone.audience:w',
      'lq-antarctica-capstone.report-final:s',
      'lq-antarctica-protocol.protocol:r',
      'lq-cape-town-sources.argument:w',
      'lq-tokyo-collaboration.b1-check:s',
    ],
    words: [
      ['viable', 'viable', 'Is the new plan viable?', '¿Es viable el nuevo plan?'],
      [
        'substantiate',
        'respaldar con pruebas',
        'Substantiate your claim.',
        'Respalda tu afirmación con pruebas.',
      ],
      [
        'revise in light of',
        'revisar a la luz de',
        'Revise in light of the new evidence.',
        'Revisa a la luz de la nueva evidencia.',
      ],
    ],
    review: [
      [
        'counterargument',
        'argumento en contra',
        'Answer the counterargument.',
        'Responde al argumento en contra.',
      ],
      [
        'corroborate',
        'corroborar',
        'Can we corroborate the report?',
        '¿Podemos corroborar el informe?',
      ],
      ['recommendation', 'recomendación', 'Revise the recommendation.', 'Revisa la recomendación.'],
      [
        'equitable',
        'equitativo',
        'Offer an equitable solution.',
        'Ofrece una solución equitativa.',
      ],
    ],
    explanation:
      'Ensayo con apoyo. Busca la postura y su evidencia, compara fuentes, explica una limitación y negocia una alternativa. Revisa tu propuesta y confirma el acuerdo con palabras sencillas. Esta práctica no cuenta como evidencia de salida.',
    form: 'in light of',
    examples: [
      [
        'In light of the survey, I recommend a trial.',
        'A la luz de la encuesta, recomiendo una prueba.',
      ],
      [
        'Although space is limited, we can share the room.',
        'Aunque el espacio es limitado, podemos compartir la sala.',
      ],
    ],
    conversation: [
      ['Could we meet in shifts?', '¿Podríamos reunirnos por turnos?'],
      ['Yes. Can we confirm both times?', 'Sí. ¿Confirmamos ambos horarios?'],
    ],
    language: [
      [
        'The school needs a quiet room for study.',
        'La escuela necesita una sala silenciosa para estudiar.',
      ],
      ['The club wants music after lunch.', 'El club quiere música después del almuerzo.'],
      [
        'I support the club because students need a break.',
        'Apoyo al club porque los estudiantes necesitan un descanso.',
      ],
      [
        'The survey shows that most students want quiet.',
        'La encuesta indica que la mayoría de los estudiantes quiere silencio.',
      ],
      [
        'The room is free only before lunch. The notice says so.',
        'La sala queda libre solo antes del almuerzo. Así lo dice el aviso.',
      ],
      [
        'We can offer two shifts. The club can meet later.',
        'Podemos ofrecer dos turnos. El club puede reunirse después.',
      ],
    ],
  },
};
const definitions = new Map<string, RpgFormalDefinition>();
function define(
  id: string,
  kind: RpgFormalDefinition['kind'],
  labelEs: string,
  examples: Translation[],
  form?: string,
): Ref {
  if (!definitions.has(id))
    definitions.set(id, { id, kind, labelEs, examples, forms: form ? [form] : [] });
  return form ? { id, form } : { id };
}
const slug = (term: string) => term.toLowerCase().replace(/ +/g, '-');
const sceneKey = (topic: Scene, term: string) => topic + '.' + slug(term);
function prepare(topic: Scene, index: number) {
  const m = modules[topic],
    id = objective(topic),
    examples = m.examples.map(([en, es]) => line(en, es));
  const rule = define('grammar.ice.' + topic, 'grammar', m.explanation, examples);
  const pattern = define(id, 'pattern', m.title, examples, m.form);
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [
        define('lex.ice.' + sceneKey(topic, term), 'lexical', meaning, [line(en, es)], term),
      ],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'ice.' + slug(term),
    en: term,
    es: meaning,
    example,
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId: group(topic),
    title: m.title,
    objectiveEs: m.title,
    contextEs: 'Antártida · ' + m.title,
    cefr: 'B2',
    order: 78 + index,
    introEs: m.explanation,
    examples,
    estimatedMinutes: 15,
    grammar: {
      skillId: rule.id,
      prerequisiteSkillIds: m.prerequisites,
      explanationEs: m.explanation,
      examples,
    },
    vocabulary: items,
    dialogue: m.conversation.map(([en, es], i) => ({
      speaker: i ? 'Luz' : 'Sam',
      en,
      es,
      glosses: [],
    })),
    speakingText: examples[0].en,
    exercises: [
      {
        id: exerciseId,
        type: 'meaning',
        skillId: id,
        dimension: 'vocabulary_recognition',
        vocabularyIds: [items[0].id],
        promptEs: '¿Qué significa «' + items[0].en + '»?',
        optionsLanguage: 'es',
        options: items.slice(0, 3).map((w, i) => ({ id: String(i), text: w.es })),
        correctOptionId: '0',
        acceptedAnswers: [items[0].es],
        feedbackEs: items[0].example.es,
        difficulty: 4,
      },
    ],
    stages: [
      { type: 'goal' },
      { type: 'vocabulary' },
      { type: 'grammar' },
      { type: 'dialogue' },
      { type: 'practice', exerciseIds: [exerciseId] },
      { type: 'speaking' },
      { type: 'recap' },
    ],
    review: { vocabularyIds: items.map((w) => w.id), skillIds: [rule.id] },
  };
  return { lesson, rule, pattern, vocabulary };
}
export const units = (Object.keys(modules) as Scene[]).map(prepare);
export const unit = (topic: Scene) => units.find((u) => u.lesson.id === objective(topic))!;
const visible = new Map<Scene, Ref[]>();
function teach(scene: Scene): TravelStep[] {
  const u = unit(scene);
  const cards = u.vocabulary;
  const refs = cards.flatMap((w) => w.teaches ?? []);
  visible.set(scene, refs);
  const pages: TravelStep[] = [];
  function page(title: string, text: string, examples: Translation[]) {
    const first = pages.length === 0;
    const id = missionId(scene) + '-teach-' + (pages.length + 1);
    const phrases = examples.map((e, i) =>
      define('lex.' + id + '.' + i, 'lexical', e.es, [e], e.en),
    );
    refs.push(...phrases);
    pages.push({
      id,
      type: 'teach',
      title,
      text,
      examples,
      vocabularyTerms: first ? cards.map((w) => w.term) : [],
      instruction: {
        lessonId: u.lesson.id,
        stage: first ? 'both' : 'grammar',
        references: first ? [u.rule, u.pattern, ...phrases] : phrases,
      },
    });
  }
  page(u.lesson.title, u.lesson.introEs, u.lesson.examples);
  const pairs = modules[scene].language;
  for (let i = 0; i < pairs.length; i += 6)
    page(
      'En contexto · ' + (1 + i / 6),
      'Escucha y compara estas expresiones de práctica. Los datos del caso vienen después.',
      pairs.slice(i, i + 6).map(([en, es]) => line(en, es)),
    );
  return pages;
}
export const introductions = Object.fromEntries(
  (scenes.slice() as Scene[]).map((scene) => [scene, teach(scene)]),
);
export const definitionsForReview = [...definitions.values()];
export function requirements(scene: Scene, texts: string[]) {
  const { rule, pattern } = unit(scene);
  const words = (s: string) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const remaining = new Set(words(texts.join(' ')));
  const used = visible.get(scene)!.filter((r) => {
    const tokens = words(r.form!);
    if (!tokens.some((t) => remaining.has(t))) return false;
    tokens.forEach((t) => remaining.delete(t));
    return true;
  });
  return [rule, pattern, ...used];
}
