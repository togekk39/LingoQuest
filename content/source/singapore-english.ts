import type { LearningError } from '@lingoquest/contracts';
import { message, type Frame } from './instruction-frames';
import { followup } from './singapore-case';
import { series, type Task } from './singapore-activities';

const facts: LearningError[] = [
  'timeline_subject',
  'timeline_time',
  'timeline_status',
  'timeline_frequency',
  'briefing_detail',
];
const stateErrors: LearningError[] = [
  'since_for',
  'perfect_auxiliary',
  'perfect_agreement',
  'perfect_participle',
  'continuing_state',
  'perfect_finished_time',
];
const activityErrors: LearningError[] = [
  'since_for',
  'perfect_auxiliary',
  'perfect_agreement',
  'progressive_been',
  'progressive_ing',
  'perfect_finished_time',
];
const admin: LearningError[] = [
  'timeline_subject',
  'timeline_time',
  'followup_material',
  'followup_polarity',
  'followup_place',
  'followup_update',
  'followup_condition',
  'briefing_detail',
];
const one = (prompt: string, forms: string[], other?: string[]) =>
  message(prompt, [[forms]], undefined, other ? [[other]] : undefined);
const both = (a: string[], b: string[]): Frame[] => [
  [a, b],
  [b, a],
];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const days = [followup.throat.onset, 'Monday', 'Friday', 'Wednesday'];
const dates = ['martes', 'lunes', 'viernes', 'miércoles'];
const spans = ['two days', 'one day', 'three days', 'four days'];
const lengths = ['dos días', 'un día', 'tres días', 'cuatro días'];
const contexts = (build: (n: number) => Task) => [0, 1, 2, 3].map(build);
// Only the story has a dated calendar. Standalone cases use the times in their prompt.
// Solo la historia tiene calendario. Los casos independientes usan los tiempos de su consigna.
const durations = (length: string) =>
  /^one (day|week)$/.test(length) ? [length, 'a ' + length.slice(4)] : [length];
const elapsed = (n: number) => ['one day', 'two days', 'three days', 'four days'][n - 1];
const referenceDay = new Date(followup.date + 'T00:00:00Z').getUTCDay();
const yesterday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
  (referenceDay + 6) % 7
];
function timed(clause: string, times: string[]) {
  return times.flatMap((time) => [cap(clause) + ' ' + time + '.', cap(time) + ', ' + clause + '.']);
}
function interval(clauses: string[], day: string | undefined, length: string) {
  const times = [...(day ? ['since ' + day] : []), ...durations(length).map((s) => 'for ' + s)];
  return clauses.flatMap((c) => timed(c, times));
}
const lowerPronoun = (s: string) => (['He', 'She', 'They', 'It'].includes(s) ? s.toLowerCase() : s);
const how = ['a sore throat', 'a headache', 'this problem', 'the camera'];
const askAbout = ['el dolor de garganta', 'el dolor de cabeza', 'este problema', 'la cámara'];
export const howLong = series(
  'start',
  'duration',
  'length',
  'howLong',
  'Empieza con How long y coloca have antes de you.',
  facts,
  ['how_long', 'perfect_agreement', 'perfect_participle'],
  contexts((i) =>
    one(
      'Pregunta directamente ' +
        (i ? 'a tu acompañante' : 'a Noah') +
        ' cuánto tiempo lleva con ' +
        askAbout[i] +
        '. Usa How long y el perfecto simple.',
      ['How long have you had ' + how[i] + '?'],
    ),
  ),
  ['Noah', 'Let me check my notes.', 'Déjame revisar mis notas.'],
);
export const quote = series(
  'start',
  'duration',
  'duration',
  'quote',
  'Usa have had. Elige since para el inicio o for para la duración.',
  facts,
  stateErrors,
  contexts((i) => {
    const noun = ['a sore throat', 'a headache', 'this problem', 'this camera'][i];
    return one(
      i
        ? 'Cita a la persona en primera persona. Expresa con el perfecto simple que sigue con ' +
            askAbout[i] +
            ' desde el ' +
            dates[i] +
            ' (' +
            lengths[i] +
            ').'
        : 'Cita las palabras de Noah en primera persona sobre el dolor de garganta. Expresa el inicio o la duración con el perfecto simple.',
      interval(['I have had ' + noun], days[i], spans[i]),
      ['I still have ' + noun + '. It started on ' + days[i] + '.'],
    );
  }),
);
const patient = (i: number) => (i ? 'Ben' : followup.head.subject);
export const entry = series(
  'start',
  'duration',
  'entry',
  'entry',
  (i) =>
    'Usa started para indicar el inicio. Con ' +
    patient(i) +
    ' o he, usa has had y for para expresar cuánto tiempo lleva así.',
  facts,
  [],
  contexts((i) => {
    const day = [followup.head.onset, 'Tuesday', 'Friday', 'Monday'][i],
      length = [elapsed(followup.head.days), 'two days', 'three days', 'four days'][i];
    const noun = i % 2 ? 'sore throat' : 'headache';
    const label = i
      ? 'Ficha de ' +
        (noun === 'headache' ? 'dolor de cabeza' : 'dolor de garganta') +
        ' de ' +
        patient(i) +
        '. Inicio el ' +
        ['miércoles', 'martes', 'viernes', 'lunes'][i] +
        ', lleva ' +
        ['un día', 'dos días', 'tres días', 'cuatro días'][i] +
        '. Sigue igual.'
      : 'Escribe la ficha del dolor de cabeza de Noah para Aisha.';
    const subject = patient(i);
    const starts = ['on ' + day];
    if (!i && followup.head.days === 1 && day === yesterday) starts.push('yesterday');
    return message(
      label +
        ' Indica cuándo empezó y cuánto lleva con ese dolor. Usa dos frases, con he o su nombre.',
      both(
        ['the ' + noun, 'it', subject + "'s " + noun].flatMap((s) => timed(s + ' started', starts)),
        ['he', subject].flatMap((s) =>
          ['a ' + noun, 'it'].flatMap((object) =>
            interval([s + ' has had ' + object], undefined, length),
          ),
        ),
      ),
    );
  }),
  ['Noah', 'That helps. Can we check the log now?', 'Eso me ayuda. ¿Revisamos ahora el registro?'],
);
export const onset = series(
  'pattern',
  'ongoing',
  'span',
  'onset',
  'Pregunta por el tiempo transcurrido con How long + have + you + been.',
  facts,
  ['how_long', 'progressive_been', 'progressive_ing', 'perfect_agreement'],
  contexts((i) => {
    const activity = ['coughing', 'sleeping poorly', 'feeling better', 'sleeping better'][i];
    return one(
      'Pregunta directamente con How long y el perfecto progresivo cuánto tiempo lleva ' +
        [
          'tosiendo Noah',
          'durmiendo mal tu acompañante',
          'sintiéndose mejor tu acompañante',
          'durmiendo mejor tu acompañante',
        ][i] +
        '.',
      ['How long have you been ' + activity + '?'],
    );
  }),
  ['Noah', 'Since Tuesday. I still cough.', 'Desde el martes. Todavía toso.'],
);
export const frequency = series(
  'pattern',
  'ongoing',
  'frequency',
  'frequency',
  'Pregunta por la frecuencia, no solo por el último episodio.',
  facts,
  ['question_order'],
  contexts((i) =>
    one(
      'Pregunta directamente con How often y el presente simple con qué frecuencia ' +
        [
          'tose Noah',
          'duerme mal tu acompañante',
          'tose tu acompañante de noche',
          'duerme bien tu acompañante',
        ][i] +
        '.',
      ['How often do you ' + ['cough', 'sleep poorly', 'cough at night', 'sleep well'][i] + '?'],
    ),
  ),
  ['Noah', 'On and off at night.', 'De forma intermitente por la noche.'],
);
export const clarify = series(
  'pattern',
  'ongoing',
  'compare',
  'clarify',
  'Usa Did you y el verbo base. Pregunta por el período preciso.',
  facts,
  ['did_base', 'question_order'],
  contexts((i) =>
    one(
      [
        'Comprueba el dato en duda. Pregúntale a Noah si tosió todo el día.',
        'Pregunta si durmió mal anoche.',
        'Pregunta si tosió ayer.',
        'Pregunta si durmió mal el martes.',
      ][i] + ' Empieza con Did.',
      [
        'Did you ' +
          [
            'cough all day',
            'sleep poorly last night',
            'cough yesterday',
            'sleep poorly on Tuesday',
          ][i] +
          '?',
        ...(i === 0
          ? ['Did you cough all day yesterday?', 'Did you cough all day on Wednesday?']
          : []),
      ],
    ),
  ),
  ['Noah', 'No, only at night. I wrote that down wrong.', 'No, solo de noche. Lo anoté mal.'],
);
export const activity = series(
  'pattern',
  'ongoing',
  'ongoing',
  'activity',
  'Usa have been con la actividad en -ing. Un recuento de eventos no expresa por sí solo este patrón.',
  facts,
  activityErrors,
  contexts((i) => {
    const activity = i % 2 ? 'sleeping poorly' : 'coughing';
    const prompt = i
      ? 'Cita en primera persona. ' +
        (i % 2 ? 'Duerme mal' : 'Tiene tos') +
        ' desde el ' +
        dates[i] +
        ' (' +
        lengths[i] +
        ').'
      : 'Cita a Noah en primera persona. Indica que ha estado tosiendo y añade inicio o duración. Puedes mencionar el patrón.';
    const forms = interval(
      [
        'I have been ' + activity,
        ...(i % 2
          ? []
          : [
              'I have been coughing at night',
              'I have been coughing on and off',
              'I have been coughing on and off at night',
            ]),
      ],
      days[i],
      spans[i],
    );
    return one(
      prompt + ' Usa el perfecto progresivo.',
      forms,
      i % 2
        ? durations(spans[i]).map((d) => 'I have slept poorly for ' + d + '.')
        : [
            'I have coughed several times recently.',
            'I have coughed on and off for ' + spans[i] + '.',
          ],
    );
  }),
);
function pair(
  subjects: string[],
  activity: string,
  event: string,
  when: string,
  known?: typeof followup.cough,
) {
  return both(
    subjects.flatMap((s) => {
      const phrase = lowerPronoun(s) + (s === 'They' ? ' have' : ' has') + ' been ' + activity;
      return [
        cap(phrase) + '.',
        ...(known ? interval([phrase], known.onset, elapsed(known.days)) : []),
      ];
    }),
    subjects.flatMap((s) => timed(lowerPronoun(s) + ' ' + event, [when])),
  );
}
const reporters = [[followup.cough.subject, 'He'], ['Ana', 'She'], ['Ben', 'He'], ['They']];
export const report = series(
  'pattern',
  'ongoing',
  'report',
  'report',
  (i) =>
    'Para el patrón usa ' +
    lowerPronoun(reporters[i].at(-1)!) +
    (i === 3 ? ' have been' : ' has been') +
    ' y el verbo en -ing. Para el hecho puntual usa el pasado simple.',
  facts,
  activityErrors,
  contexts((i) => {
    const subject = reporters[i];
    const period = ['last night', 'yesterday', 'last night', 'yesterday'][i];
    const prompt = [
      'Informa a Aisha sobre Noah en tercera persona. Indica el patrón nocturno y que tosió anoche.',
      'Ana lleva tiempo durmiendo mal. Ayer durmió mal. Usa Ana o she.',
      'Ben lleva tiempo tosiendo a ratos. Anoche tosió. Usa Ben o he.',
      'Los dos han estado tosiendo de noche. Ayer tosieron. Usa they.',
    ][i];
    const forms = pair(
      subject,
      ['coughing at night', 'sleeping poorly', 'coughing on and off', 'coughing at night'][i],
      i === 1 ? 'slept poorly' : 'coughed',
      period,
      !i ? followup.cough : undefined,
    );
    if (!i)
      forms.push(
        ...pair(subject, 'coughing on and off at night', 'coughed', period, followup.cough),
      );
    return message(
      prompt + ' Escribe dos frases, una en perfecto progresivo y otra en pasado simple.',
      forms,
    );
  }),
  ['Aisha', 'Thank you. I can help with the appointment.', 'Gracias. Puedo ayudar con la cita.'],
);

// Collecting an item and calling about it have different destinations.
// El lugar para llevar el material y el de contacto cumplen funciones distintas.
const schedule = [followup.update.when.split(' ')[0], 'Tuesday', 'Wednesday', 'Saturday'];
const weekdays = ['viernes', 'martes', 'miércoles', 'sábado'];
const objects = [followup.update.material, 'pass', 'ticket', followup.update.material];
const items = [
  'las notas sobre los síntomas',
  'el pase',
  'el boleto',
  'las notas sobre los síntomas',
];
const places = [followup.update.place, 'front desk', 'west desk', 'support desk'];
const where = [
  'mostrador este',
  'mostrador de recepción',
  'mostrador oeste',
  'mostrador de soporte',
];
const moment = (i: number) => 'on ' + schedule[i] + ' morning';
type Owner = 'my' | 'his' | 'your';
// The role fixes the determiner. Keep the recorded short model first.
// El rol determina el posesivo. Se mantiene primero el modelo breve grabado.
function names(material: string, ...determiners: ('the' | Owner)[]) {
  const short =
    material === followup.update.material
      ? 'notes'
      : material === followup.service.material
        ? 'sample'
        : undefined;
  const nouns = short ? [short, material] : [material];
  return nouns.flatMap((noun) => determiners.map((det) => det + ' ' + noun));
}
function checkFrames(i: number, indirect = false): Frame[] {
  const subjects = i === 2 ? ['Noah', 'he'] : ['I'];
  const actions = subjects.flatMap((who) => {
    const prefix = indirect
      ? 'Could you confirm whether ' + who + (i === 2 ? ' needs' : ' need') + ' to '
      : 'Should ' + who + ' ';
    return ['bring', 'take'].flatMap((v) =>
      names(objects[i], 'the', i === 2 ? 'his' : 'my').map((obj) => prefix + v + ' ' + obj),
    );
  });
  const place = 'to the ' + places[i];
  const times = [moment(i), 'on ' + schedule[i]];
  return [
    [actions, [...times, place, ...times.map((t) => place + ' ' + t)].map((end) => end + '?')],
    [actions.map((a) => a + '?')],
    [times.map((t) => cap(t) + ','), actions.flatMap((a) => [a + '?', a + ' ' + place + '?'])],
  ];
}
export const check = series(
  'desk',
  'checkback',
  'checkback',
  'check',
  (i) =>
    i === 2
      ? 'Usa Should Noah o Should he y el verbo base. Para referirte a su material, usa his.'
      : 'Cita a Noah con Should I y el verbo base. Para sus propias cosas, usa my.',
  admin,
  ['checkback_order'],
  contexts((i) => {
    return message(
      (i === 2
        ? 'Pregunta por Noah en tercera persona.'
        : 'Cita una pregunta de Noah en primera persona.') +
        ' Confirma con should si debe llevar ' +
        items[i] +
        '. La cita es el ' +
        weekdays[i] +
        ' por la mañana.' +
        (i ? ' El registro es en el ' + where[i] + '.' : ''),
      checkFrames(i),
      undefined,
      checkFrames(i, true),
    );
  }),
  [
    'Aisha',
    'Yes, the notes and the time are the same.',
    'Sí, tanto las notas como el horario siguen igual.',
  ],
);
export const correct = series(
  'confirm',
  'checkback',
  'location',
  'correct',
  'Usa check in at para indicar dónde registrarse según el aviso más reciente.',
  admin,
  [],
  contexts((i) =>
    one(
      (i ? 'Cambio al ' + where[i] + '. ' : 'Corrige la confusión de Noah. ') +
        'Dile directamente dónde registrarse.',
      [
        'Check in at the ' + places[i] + '.',
        'You should check in at the ' + places[i] + '.',
        'You need to check in at the ' + places[i] + '.',
        'Check in at the ' + places[i] + ' instead.',
      ],
    ),
  ),
  [
    'Noah',
    'I see. Where do I go, and what do I take?',
    'Ya entendí el cambio. Recuérdame dónde ir y qué llevar.',
  ],
);
export const relay = series(
  'confirm',
  'checkback',
  'relay',
  'relay',
  'Usa Aisha told you to o Aisha asked you to. Puedes repetir to antes de la segunda acción.',
  admin,
  ['reported_form'],
  contexts((i) => {
    const place = 'check in at the ' + places[i],
      bring = names(objects[i], 'your', 'the').map((obj) => 'bring ' + obj);
    return message(
      (i ? 'Aisha indica el ' + where[i] + ' y pide ' + items[i] + '. ' : '') +
        'Transmite a Noah las dos indicaciones de Aisha sobre registro y material. Usa told o asked con you y une las acciones con and.',
      [['Aisha told you to', 'Aisha asked you to', 'She told you to', 'She asked you to']].flatMap(
        (prefix) => [
          [prefix, bring.map((b) => b + ' and'), [place + '.', 'to ' + place + '.']],
          [prefix, [place + ' and'], bring.flatMap((b) => [b + '.', 'to ' + b + '.'])],
        ],
      ),
      undefined,
      both(
        [cap(place) + '.'],
        bring.map((b) => cap(b) + '.'),
      ),
    );
  }),
  ['Noah', 'What if the notes are missing?', '¿Y si faltan las notas?'],
);
function condition(i: number, owner: Owner) {
  const missing = names(objects[i], 'the', owner).map(
    (obj) => 'if ' + obj + (objects[i] === followup.update.material ? ' are' : ' is') + ' missing',
  );
  const call = 'call the ' + (i === 3 ? 'west desk' : followup.original.place);
  return { missing, call };
}
const conditional = (action: string, conditions: string[], mark = '?') =>
  conditions.flatMap((condition) => [
    cap(action) + ' ' + condition + mark,
    cap(condition) + ', ' + action + mark,
  ]);
export const checkCondition = series(
  'confirm',
  'checkback',
  'condition',
  'condition',
  'Usa Should I para preguntar si debes llamar. Con if, indica qué le falta a tu amigo. Distingue el lugar de contacto del de registro.',
  admin,
  ['checkback_order'],
  contexts((i) => {
    const { missing, call } = condition(i, 'his');
    return one(
      'Pregunta en tu propio nombre ' +
        (i ? 'a recepción por el caso de un amigo' : 'a Aisha') +
        ' si debes llamar al ' +
        (i === 3 ? 'mostrador oeste' : 'mostrador de recepción') +
        (objects[i] === followup.update.material ? ' si faltan ' : ' si falta ') +
        items[i] +
        '. Usa should I e if.',
      conditional('should I ' + call, missing),
      conditional('could you confirm whether I should ' + call, missing),
    );
  }),
  [
    'Aisha',
    'Yes. Call the front desk if the notes are missing. Ask for me when you arrive.',
    'Sí. Si faltan las notas, llama a recepción. Pregunta por mí al llegar.',
  ],
);
export const inform = series(
  'confirm',
  'checkback',
  'inform',
  'inform',
  'Mantén la condición que confirmó recepción. Afirma la acción, sin volver a preguntar.',
  admin,
  [],
  contexts((i) => {
    const { missing, call } = condition(i, 'your');
    return one(
      (i
        ? (objects[i] === followup.update.material ? 'Si faltan ' : 'Si falta ') +
          items[i] +
          ', hay que llamar al ' +
          (i === 3 ? 'mostrador oeste' : 'mostrador de recepción') +
          '. '
        : '') + 'Comunícale a Noah la acción confirmada y en qué caso corresponde.',
      [...conditional(call, missing, '.'), ...conditional('you should ' + call, missing, '.')],
    );
  }),
  [
    'Noah',
    'Got it. Please send me a short reminder.',
    'Entendido. Mándame un recordatorio corto, por favor.',
  ],
);
export const reminder = series(
  'confirm',
  'checkback',
  'message',
  'message',
  'Combina una indicación afirmativa y una pregunta sobre qué hacer si falta el material.',
  admin,
  [],
  contexts((i) => {
    const { missing, call } = condition(i, 'your');
    return message(
      (i
        ? 'La cita es el ' +
          weekdays[i] +
          ' en la mañana con ' +
          items[i] +
          '. Pregunta si debes llamar al ' +
          (i === 3 ? 'mostrador oeste' : 'mostrador de recepción') +
          ' si falta el material. '
        : '') +
        'Escribe a Noah. Recuérdale qué llevar y cuándo. Pregúntale si debes llamar tú si falta ese material. Dos frases.',
      both(
        names(objects[i], 'the', 'your').flatMap((obj) => timed('bring ' + obj, [moment(i)])),
        [
          ...conditional('should I ' + call, missing),
          ...conditional('could you confirm whether I should ' + call, missing),
        ],
      ),
    );
  }),
  [
    'Noah',
    'Yes, please. Thanks for helping me put it all together!',
    'Sí, por favor. ¡Gracias por ayudarme a ordenar todo!',
  ],
);
const faults = [followup.camera.onset, 'Thursday', 'Sunday', 'Tuesday'];
const starts = ['lunes', 'jueves', 'domingo', 'martes'];
export const fault = series(
  'camera',
  'duration',
  'duration',
  'fault',
  (i) =>
    (i === 3 ? 'Usa have had con the cameras o they.' : 'Usa has had con the camera o it.') +
    ' Indica el día de inicio con since.',
  facts,
  stateErrors,
  contexts((i) => {
    const subjects = i === 3 ? ['the cameras have', 'they have'] : ['the camera has', 'it has'];
    return one(
      (i ? 'Inicio el ' + starts[i] + '. ' : '') +
        'Informa a soporte en perfecto simple desde qué día ' +
        (i === 3 ? 'las cámaras tienen' : 'la cámara tiene') +
        ' una falla. Usa since.',
      subjects.flatMap((s) => [
        cap(s) + ' had a problem since ' + faults[i] + '.',
        'Since ' + faults[i] + ', ' + s + ' had a problem.',
      ]),
      [
        'The problem started on ' + faults[i] + '.',
        ...(!i
          ? subjects.flatMap((s) =>
              timed(s + ' had a problem', ['for ' + elapsed(followup.camera.days)]),
            )
          : []),
      ],
    );
  }),
);
export const shutdown = series(
  'camera',
  'ongoing',
  'report',
  'shutdown',
  (i) =>
    (i === 2 ? 'Con las cámaras usa have been.' : 'Con una cámara usa has been.') +
    ' Añade shutting down, la frecuencia y la duración con for. Usa el pasado simple para la interrupción de la grabación.',
  facts,
  activityErrors,
  contexts((i) => {
    const who = i === 2 ? ['The cameras', 'They'] : ['The camera', 'It'];
    const length = [elapsed(followup.camera.days), 'two days', 'four days', 'one day'][i],
      past = i % 2 ? 'last night' : 'yesterday';
    const pattern = who.map(
      (w) => w.toLowerCase() + (i === 2 ? ' have' : ' has') + ' been shutting down on and off',
    );
    const repeated = interval(pattern, undefined, length);
    const done = who.flatMap((s) =>
      (i ? [past] : ['yesterday', 'on ' + yesterday]).flatMap((time) => [
        ...timed(s.toLowerCase() + ' stopped recording', [time]),
        s + ' stopped recording during the workshop ' + time + '.',
      ]),
    );
    return message(
      (i
        ? 'Apagones intermitentes por ' +
          ['tres días', 'dos días', 'cuatro días', 'un día'][i] +
          '. ' +
          (i === 2 ? 'Las cámaras dejaron' : 'La cámara dejó') +
          ' de grabar ' +
          (i % 2 ? 'anoche' : 'ayer') +
          '. '
        : '') +
        'Describe el patrón intermitente con su duración y el hecho puntual con su momento. Usa el perfecto progresivo y el pasado simple en dos frases.',
      both(repeated, done),
      undefined,
      !i
        ? both(
            pattern.flatMap((clause) => timed(clause, ['since ' + followup.camera.onset])),
            done,
          )
        : undefined,
    );
  }),
);
const serviceDays = [followup.collection.when.split(' ')[0], 'Friday', 'Tuesday', 'Monday'];
const serviceWhen = ['sábado', 'viernes', 'martes', 'lunes'];
const servicePlace = [followup.collection.place, 'support desk', 'east desk', 'west desk'];
const serviceWhere = ['estudio', 'mostrador de soporte', 'mostrador este', 'mostrador oeste'];
const upload = (i: number, indirect = false) =>
  names(i % 2 ? 'file' : followup.service.material, 'the').flatMap((obj) =>
    conditional((indirect ? 'could you confirm whether I should' : 'should I') + ' upload ' + obj, [
      'if the ' + (i % 2 ? 'recording' : 'file') + ' is too large',
    ]),
  );
const size = (i: number) =>
  i % 2
    ? 'subir el archivo si la grabación es demasiado grande'
    : 'subir la muestra si el archivo es demasiado grande';
export const sample = series(
  'camera',
  'checkback',
  'condition',
  'sample',
  'Incluye la condición y pregunta por la acción con should I.',
  admin,
  ['checkback_order'],
  contexts((i) =>
    one(
      (i
        ? 'Consulta si debes ' + size(i) + '. '
        : 'Consulta a soporte qué hacer con la muestra si el archivo es demasiado grande. ') +
        'Usa should I e if.',
      upload(i),
      upload(i, true),
    ),
  ),
  [
    'Sam',
    'Support says yes. Can you confirm the handover in writing?',
    'Soporte dice que sí. ¿Puedes confirmar la entrega por escrito?',
  ],
);
export const ticket = series(
  'camera',
  'checkback',
  'ticket',
  'ticket',
  'Confirma con una afirmación el material, el lugar vigente y el horario. Añade la pregunta con su condición.',
  admin,
  [],
  contexts((i) => {
    const when = 'on ' + serviceDays[i] + ' afternoon',
      place = 'to the ' + servicePlace[i];
    return message(
      (i
        ? 'Entrega en el ' +
          serviceWhere[i] +
          ' el ' +
          serviceWhen[i] +
          ' en la tarde. Pregunta por ' +
          size(i) +
          '. '
        : '') +
        'Escribe a soporte. Confirma en primera persona que llevarás la muestra al lugar vigente, con día y momento del día. Incluye por escrito tu pregunta sobre el tamaño. Dos frases.',
      both(
        [
          'a ' + followup.collection.material,
          ...names(followup.collection.material, 'the'),
        ].flatMap((obj) => [
          'I will bring ' + obj + ' ' + place + ' ' + when + '.',
          cap(when) + ', I will bring ' + obj + ' ' + place + '.',
        ]),
        [...upload(i), ...upload(i, true)],
      ),
    );
  }),
  [
    'Sam',
    'They have your message. We’re ready for Tokyo!',
    'Ya recibieron tu mensaje. ¡Todo listo para Tokio!',
  ],
);
