import type { ExitForm } from '../../packages/course-pack/src/band-exit';
const q = (prompt: string, correct: number, options: string[], critical = true) => ({
  prompt,
  options,
  correct,
  critical,
});
export const exitForms: ExitForm[] = [
  {
    id: 'toronto-exit-library',
    stage: 'initial',
    setting: 'Biblioteca del canal',
    brief:
      'Pediste una sala para cuatro personas el miércoles a las diez. Jo puede asistir hasta las doce y media. Escucha el aviso y revisa el correo.',
    audio:
      'This is Kim at the library. The quiet room is closed for repairs on Wednesday morning. We can offer the garden room at eleven or the music room at one. Please call before nine.',
    reading:
      'Library confirmation L81 · Quiet room · Wednesday 10:00 · Two people. Changes by phone only. Garden room: four seats, one hour. Music room: six seats, two hours. Bring your library card.',
    listening: [
      q(
        '¿Por qué llaman?',
        1,
        ['Para pedir un pago', 'Por el cierre de una sala', 'Para cambiar el día de una clase'],
        false,
      ),
      q('¿Cuándo está disponible la sala del jardín?', 2, ['A las diez', 'A la una', 'A las once']),
      q('¿A qué hora ofrecen la de música?', 0, ['A la una', 'A las once', 'A las doce']),
      q('¿Hasta cuándo debes llamar?', 1, [
        'Antes de las ocho',
        'Antes de las nueve',
        'Antes de las diez',
      ]),
    ],
    information: [
      q('¿Qué dato de la confirmación es erróneo?', 0, [
        'El número de personas',
        'El día',
        'La hora',
      ]),
      q('¿Cómo puedes cambiarla?', 2, ['En persona', 'Por correo', 'Por teléfono']),
      q('¿Qué debes llevar?', 1, ['Recibo', 'Tarjeta de biblioteca', 'Dinero']),
      q('¿Cuánto dura el turno del jardín?', 0, ['Una hora', 'Media hora', 'Dos horas'], false),
    ],
    interaction: {
      prompt:
        'Llama a Kim, aclara la diferencia, pide una solución y acuerda una sala que funcione para todos. Confirma el paso siguiente.',
      conditions: [
        'Identificó L81 y corrigió de dos a cuatro personas.',
        'Reaccionó a la propuesta y eligió la sala del jardín a las once.',
        'Confirmó el siguiente paso con Kim.',
      ],
    },
    explanation: {
      prompt: 'Explica a Jo por qué cambió el plan y compara las dos alternativas.',
      conditions: [
        'Explicó el cierre y el límite de Jo.',
        'Comparó los horarios y justificó la opción viable.',
      ],
    },
    writing: {
      prompt:
        'Escribe a Jo en inglés. Explica el error, confirma dónde y cuándo se reunirán e indica qué llevar.',
      conditions: [
        'Corrigió la cantidad a cuatro.',
        'Indicó jardín, miércoles de once a doce.',
        'Pidió llevar la tarjeta de biblioteca.',
      ],
    },
    partner:
      'Haz el papel de Kim. Ofrece primero la sala de música. Espera una contrapropuesta. Si el horario y el cupo son viables, pide confirmar qué llevarán.',
  },
  {
    id: 'toronto-exit-bikes',
    stage: 'delayed',
    setting: 'Alquiler de bicicletas del río',
    brief:
      'Reservaste dos bicicletas para adultos el domingo a las tres. Ren y tú solo pueden llegar después de las dos. Escucha el mensaje y revisa el comprobante.',
    audio:
      'Pat here from River Bikes. The shop opens late this Sunday. We can meet you at the park at noon or at the shop at four. Please send us a message by two.',
    reading:
      'Rental B36 · Sunday 3:00 · One adult bike and one child bike. Park: adult bikes only. Shop: all sizes. Show a photo ID for each adult. Changes by message are free. No changes at pickup.',
    listening: [
      q(
        '¿Qué cambió?',
        2,
        ['La cantidad de bicicletas', 'El precio', 'La hora de apertura'],
        false,
      ),
      q('¿Qué hora ofrecen en el parque?', 0, ['Mediodía', 'Las dos', 'Las cuatro']),
      q('¿Cuándo se puede ir a la tienda?', 1, ['A las tres', 'A las cuatro', 'A las cinco']),
      q('¿Hasta qué hora puedes escribir?', 0, ['Las dos', 'Las tres', 'Las cuatro']),
    ],
    information: [
      q('¿Cuál es el error de la reserva?', 2, [
        'El día',
        'La cantidad total',
        'El tipo de una bicicleta',
      ]),
      q('¿Qué exige la tienda?', 1, [
        'Solo una identificación para los dos',
        'Una identificación con foto por adulto',
        'Un recibo en papel',
      ]),
      q('¿Cuánto cuesta el cambio por mensaje?', 0, ['Es gratis', 'Dos dólares', 'No se permite']),
      q(
        '¿Dónde hay todos los tamaños?',
        1,
        ['En el parque', 'En la tienda', 'En ambos lugares'],
        false,
      ),
    ],
    interaction: {
      prompt:
        'Habla con Pat, aclara el error, solicita el cambio y negocia otra hora y lugar. Confirma cómo cerrarán el acuerdo.',
      conditions: [
        'Identificó B36 y pidió dos bicicletas de adulto.',
        'Respondió a la oferta y acordó la tienda a las cuatro.',
        'Confirmó un mensaje a más tardar a las dos.',
      ],
    },
    explanation: {
      prompt: 'Cuéntale a Ren por qué se modificó la recogida y compara las dos opciones.',
      conditions: [
        'Explicó que la tienda abre tarde.',
        'Comparó parque y tienda y respetó la disponibilidad de Ren.',
      ],
    },
    writing: {
      prompt:
        'Escribe un mensaje breve a Ren en inglés. Indica la corrección, cuándo y dónde recogerán las bicicletas y qué deben presentar.',
      conditions: [
        'Pidió dos bicicletas para adultos.',
        'Indicó tienda, domingo a las cuatro.',
        'Recordó una identificación con foto por adulto.',
      ],
    },
    partner:
      'Haz el papel de Pat. Propón primero el parque al mediodía. Espera que te expliquen la dificultad y pidan otra opción. Pregunta cómo confirmarán el cambio.',
  },
  {
    id: 'toronto-exit-ferry',
    stage: 'initial',
    setting: 'Cruce a la isla',
    brief:
      'Compraste pasajes de ida y vuelta para ti y tu hija. El martes tienen una cita en la isla a las once de la mañana. Desde el muelle de llegada se tarda media hora a pie. No pueden pagar un suplemento.',
    audio:
      'Hello, this is Beth from Island Ferry. The early boat is full on Tuesday. You can leave from Bay Street at ten in the morning, or take the express boat from King Street at nine. Please email us before six this evening.',
    reading:
      'Ticket F28 · Tuesday · Two adults · Return trip. Children under twelve travel free with an adult. Bay Street: twenty minutes to the island, no extra cost. King Street express: ten minutes, eight dollars extra. Show your ticket on your phone.',
    listening: [
      q(
        '¿Qué pasa con el primer barco?',
        0,
        ['Está lleno', 'Sale tarde', 'Cambió de muelle'],
        false,
      ),
      q('¿Cuándo sale el barco de Bay Street?', 1, [
        'A las nueve',
        'A las diez de la mañana',
        'A las diez de la noche',
      ]),
      q('¿De dónde sale el expreso?', 2, ['Bay Street', 'La isla', 'King Street']),
      q('¿Cuándo hay que enviar el correo?', 0, [
        'Antes de las seis de esta tarde',
        'Mañana a las seis',
        'Hoy antes del mediodía',
      ]),
    ],
    information: [
      q('Tu hija tiene ocho años. ¿Qué dato está mal?', 1, [
        'El día',
        'El tipo de pasajero',
        'El tipo de viaje',
      ]),
      q('¿Qué cruce no exige un pago extra?', 0, ['El de Bay Street', 'El expreso', 'Ambos']),
      q('¿Cómo muestras el pasaje?', 2, [
        'Con una foto de tu hija',
        'Con una tarjeta',
        'En tu teléfono',
      ]),
      q(
        '¿Cuánto tarda el cruce desde Bay Street?',
        1,
        ['Diez minutos', 'Veinte minutos', 'Media hora'],
        false,
      ),
    ],
    interaction: {
      prompt:
        'Tu hija tiene ocho años. Habla con Beth sobre los pasajes. Responde a su oferta, pide una salida viable y acuerda cómo confirmarla.',
      conditions: [
        'Identificó F28 y corrigió a un adulto y una niña de ocho años.',
        'Rechazó el suplemento y acordó Bay Street a las diez de la mañana.',
        'Confirmó el correo antes de las seis de esta tarde.',
      ],
    },
    explanation: {
      prompt:
        'Explica a tu hija por qué tienen que cambiar de barco. Compara el costo y explica si llegarán a tiempo.',
      conditions: [
        'Explicó la falta de cupo y el costo del expreso.',
        'Incluyó el cruce de veinte minutos y la caminata para llegar antes de las once.',
      ],
    },
    writing: {
      prompt:
        'Envía un correo en inglés a la empresa. Identifica el pasaje, corrige la tarifa de tu hija y solicita la nueva salida sin suplemento.',
      conditions: [
        'Incluyó F28 y la tarifa gratuita para la niña acompañada.',
        'Pidió Bay Street el martes a las diez de la mañana.',
        'Solicitó el cambio sin cargo adicional.',
      ],
    },
    partner:
      'Representa a Beth. Sugiere el expreso por ser más rápido. Pregunta la edad de la niña y pide que te indiquen cuándo enviarán la solicitud.',
  },
  {
    id: 'toronto-exit-repair',
    stage: 'initial',
    setting: 'Reparación de un abrigo',
    brief:
      'Dejaste tu abrigo para cambiarle el cierre. Lo necesitas para un viaje el sábado al amanecer. Trabajas hasta las cinco de la tarde del viernes y tu hermano Max puede recogerlo al mediodía.',
    audio:
      'It is Lee from Park Repairs. Your coat will be ready on Friday at noon. Our front desk closes at four that afternoon. A friend can collect it for you, or we can deliver it on Saturday after lunch. Call by ten on Friday morning.',
    reading:
      'Order R15 · Blue coat · Replace two buttons · Paid. Pickup by another person: send their name by email and give them the order number. Delivery costs six dollars. We cannot leave a coat outside.',
    listening: [
      q('¿Cuándo estará listo el abrigo?', 2, [
        'El sábado al mediodía',
        'El viernes a las cuatro',
        'El viernes al mediodía',
      ]),
      q('¿A qué hora cierra la recepción?', 0, [
        'A las cuatro de la tarde',
        'A las cinco de la tarde',
        'A las diez de la mañana',
      ]),
      q(
        '¿Cuándo pueden entregar a domicilio?',
        1,
        ['El viernes por la noche', 'El sábado después de almorzar', 'El sábado al amanecer'],
        false,
      ),
      q('¿Hasta cuándo puedes llamar?', 2, [
        'El jueves a las diez',
        'El viernes a las diez de la noche',
        'El viernes a las diez de la mañana',
      ]),
    ],
    information: [
      q('¿Qué trabajo figura por error?', 0, [
        'Cambiar dos botones',
        'Cambiar el cierre',
        'Cambiar el color',
      ]),
      q('¿Cómo se autoriza a otra persona?', 2, [
        'Con una llamada de Max',
        'Con una foto',
        'Por correo con su nombre',
      ]),
      q('¿Qué necesita Max en la tienda?', 1, ['El dinero', 'El número de orden', 'El abrigo']),
      q('¿Cuánto cuesta el envío?', 0, ['Seis dólares', 'Es gratis', 'Quince dólares'], false),
    ],
    interaction: {
      prompt:
        'Llama a Lee. Identifica y corrige la orden. Responde a su propuesta, autoriza una alternativa y confirma cuándo lo harás.',
      conditions: [
        'Identificó R15 y corrigió botones por cierre.',
        'Descartó el envío y acordó que Max lo recogerá el viernes al mediodía.',
        'Confirmó la llamada a más tardar a las diez de la mañana del viernes y el envío del nombre por correo.',
      ],
    },
    explanation: {
      prompt:
        'Cuéntale a Max por qué necesitas su ayuda. Explica las dos opciones y cómo influyen tu trabajo y el viaje.',
      conditions: [
        'Relacionó el cierre a las cuatro con el trabajo hasta las cinco.',
        'Explicó por qué el envío del sábado llega tarde y la recogida del viernes sí sirve.',
      ],
    },
    writing: {
      prompt:
        'Escribe a Max en inglés. Identifica el abrigo y la reparación, explica cuándo ir y dale los datos para retirarlo.',
      conditions: [
        'Describió el abrigo azul y el cambio de cierre.',
        'Indicó viernes al mediodía y R15.',
        'Avisó que enviará el nombre de Max por correo.',
      ],
    },
    partner:
      'Eres Lee. Ofrece el envío a domicilio. Si lo rechazan, pregunta quién vendrá y cómo vas a recibir la autorización. Pide confirmar el plazo de la llamada.',
  },
  {
    id: 'toronto-exit-museum',
    stage: 'delayed',
    setting: 'Visita al museo de ciencias',
    brief:
      'Tu grupo de tres personas necesita una visita en inglés este sábado. Una persona usa silla de ruedas. Tienen que salir del museo a más tardar a las cuatro de la tarde.',
    audio:
      'This is Amy at the Science Museum. The lift in the old building is broken. The space tour starts at two in the afternoon upstairs. The ocean tour starts at three on the ground floor. Please tell us your choice before noon on Saturday.',
    reading:
      'Group M54 · Saturday · Three visitors · Spanish guide. Space: stairs only, forty minutes. Ocean: step-free entrance, fifty minutes. Both tours are available in English. Exchange your ticket at the blue desk ten minutes before the tour.',
    listening: [
      q('¿Qué dejó de funcionar?', 1, ['La pantalla', 'El ascensor', 'La puerta'], false),
      q('¿Cuándo comienza la visita sobre el espacio?', 2, [
        'A las dos de la mañana',
        'A las tres',
        'A las dos de la tarde',
      ]),
      q('¿Dónde comienza la visita del océano?', 0, [
        'En la planta baja',
        'En el piso superior',
        'Fuera del museo',
      ]),
      q('¿Hasta cuándo debes avisar?', 2, [
        'Hasta la medianoche',
        'Hasta las tres',
        'Antes del mediodía del sábado',
      ]),
    ],
    information: [
      q('¿Qué hay que corregir en el pase?', 2, ['El día', 'El número de personas', 'El idioma']),
      q('¿Cuál es la entrada sin escalones?', 1, ['La del espacio', 'La del océano', 'Ninguna']),
      q('¿Dónde se cambia el pase?', 0, [
        'En la mesa azul',
        'En la sala del océano',
        'En el ascensor',
      ]),
      q(
        '¿Con cuánta anticipación se cambia?',
        1,
        ['Cinco minutos', 'Diez minutos', 'Cincuenta minutos'],
        false,
      ),
    ],
    interaction: {
      prompt:
        'Habla con Amy, corrige el idioma y negocia una visita accesible. Acuerda el plazo para responder.',
      conditions: [
        'Identificó M54 y pidió guía en inglés para tres.',
        'Reaccionó a las escaleras y acordó océano a las tres de la tarde.',
        'Se comprometió a avisar antes del mediodía del sábado.',
      ],
    },
    explanation: {
      prompt:
        'Compara las rutas para el grupo. Explica qué pasó con el acceso y si podrán salir a tiempo.',
      conditions: [
        'Explicó la falla del ascensor y descartó las escaleras.',
        'Justificó la entrada sin escalones y el fin antes de las cuatro.',
      ],
    },
    writing: {
      prompt:
        'Escribe al grupo en inglés. Confirma el idioma, el recorrido, el día y la hora. Da instrucciones para cambiar el pase.',
      conditions: [
        'Confirmó océano en inglés.',
        'Indicó sábado a las tres de la tarde.',
        'Indicó mesa azul diez minutos antes o a las 14:50.',
      ],
    },
    partner:
      'Eres Amy. Recomienda la visita del espacio porque termina antes. Pregunta por el acceso y solicita una decisión con plazo.',
  },
  {
    id: 'toronto-exit-tools',
    stage: 'delayed',
    setting: 'Préstamo de herramientas',
    brief:
      'Reservaste una escalera para pintar una pared de tres metros el lunes. Puedes pasar por la mañana. Necesitas la escalera hasta las cinco de la tarde y tienes una camioneta.',
    audio:
      'Hi, this is Dan at the tool desk. The large ladder is back early. Collect it at eight on Monday morning or take a small one at noon. Please return the large one by six that evening. Text us before five today.',
    reading:
      'Loan T93 · Small ladder · One day. Small: for walls up to two meters, fits in a car. Large: for walls up to four meters, van required. Leave a twenty-dollar deposit in cash. We give it back when you return the ladder.',
    listening: [
      q(
        '¿Qué novedad comunica Dan?',
        0,
        ['Devolvieron antes la grande', 'No hay escaleras', 'El lunes no abren'],
        false,
      ),
      q('¿Cuándo puedes retirar la grande?', 1, [
        'A las ocho de la noche',
        'A las ocho de la mañana',
        'Al mediodía',
      ]),
      q('¿Hasta cuándo debes devolver la grande?', 2, [
        'El martes a las seis',
        'El lunes a las cinco',
        'El lunes a las seis de la tarde',
      ]),
      q('¿Cuál es el plazo para enviar el mensaje?', 1, [
        'Mañana a las cinco',
        'Hoy antes de las cinco de la tarde',
        'Hoy antes del mediodía',
      ]),
    ],
    information: [
      q('¿Qué tamaño figura en la reserva?', 1, ['Grande', 'Pequeño', 'Mediano']),
      q('¿Cómo se transporta la grande?', 0, [
        'En camioneta',
        'En cualquier auto',
        'Solo a domicilio',
      ]),
      q('¿Qué hay que dejar?', 2, ['Un documento', 'Una tarjeta', 'Veinte dólares en efectivo']),
      q(
        '¿Cuándo recuperas el dinero?',
        0,
        ['Al devolverla', 'El mes siguiente', 'No se devuelve'],
        false,
      ),
    ],
    interaction: {
      prompt:
        'Habla con Dan. Pide cambiar la herramienta, justifica el tamaño y acuerda el retiro y la devolución. Confirma el plazo del mensaje.',
      conditions: [
        'Identificó T93 y pidió la grande para una pared de tres metros.',
        'Acordó el lunes a las ocho de la mañana y la devolución a más tardar a las seis de la tarde.',
        'Confirmó el mensaje antes de las cinco de hoy.',
      ],
    },
    explanation: {
      prompt:
        'Explica a tu ayudante las dos opciones. Compara el alcance, el transporte y el tiempo disponible para terminar.',
      conditions: [
        'Contrastó el límite de dos metros con los cuatro de la grande y mencionó la camioneta.',
        'Explicó que pueden terminar a las cinco y devolver la grande antes de las seis.',
      ],
    },
    writing: {
      prompt:
        'Escribe en inglés a tu ayudante. Confirma la herramienta, cuándo recogerla, el transporte y cómo recuperar el depósito.',
      conditions: [
        'Indicó escalera grande el lunes a las ocho de la mañana.',
        'Pidió la camioneta.',
        'Explicó los veinte dólares en efectivo y la devolución del dinero al entregar la escalera.',
      ],
    },
    partner:
      'Interpreta a Dan. Sugiere mantener la escalera pequeña porque cabe en un auto. Pregunta por el vehículo, la devolución y cuándo recibirás el mensaje.',
  },
];
