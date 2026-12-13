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
];
