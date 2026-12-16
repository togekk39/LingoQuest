import type { LodgingBranch } from '@lingoquest/course-pack';
import { meaning, exchange, type Source } from './istanbul-activities';
import {
  bookingLetter,
  notice,
  policy,
  originalComplaint,
  writtenReply,
  availability,
} from './istanbul-case';

export const maya = meaning(
  'incident',
  'background',
  'maya',
  'listen',
  'incident_order',
  'Escucha a Maya. ¿Qué sucedió durante la acción en curso y qué faltaba al final?',
  'Identifica el fondo, el hecho puntual y lo que aún necesitan.',
  [
    [
      'We arrived at three. At three ten, you were unpacking when you noticed a leak in the ceiling. You reported it to reception at three fifteen. We still need another room.',
      'Al desempacar notaste una gotera. Falta otra habitación.',
      'Al llegar notaste agua. Falta avisar a recepción.',
      'Mientras llamabas oíste un ruido. Falta otra habitación.',
    ],
    [
      'I was reading when I heard a noise. I called reception. I still need another room.',
      'Leyendo, oyó un ruido. Falta otra habitación.',
      'Al llegar oyó un ruido. Falta llamar.',
      'Leyendo, vio agua. Falta otra habitación.',
    ],
    [
      'We were waiting when we saw water. We reported the problem. We still need to call Maya.',
      'Mientras esperaban vieron agua. Falta llamar a Maya.',
      'Mientras esperaban oyeron un ruido. Falta reportarlo.',
      'Mientras leían vieron agua. Falta llamar a recepción.',
    ],
    [
      'I was checking my luggage when the phone rang. I received a message. I still need to report the problem.',
      'Revisaba el equipaje cuando sonó el teléfono. Falta reportar el problema.',
      'Leyó un mensaje mientras llamaba. Falta revisar el equipaje.',
      'Revisaba el equipaje al recibir agua. Falta llamar a Maya.',
    ],
  ],
);
export const timeline = meaning(
  'incident',
  'background',
  'timeline',
  'read',
  'incident_time',
  'Ordena los tres hechos. Las notas están mezcladas.',
  'Ubica cada acción en la hora correspondiente.',
  [
    [
      '15:15 · You reported the leak to reception. 15:00 · We arrived. 15:10 · You noticed the leak while you were unpacking.',
      '15:00 llegada · 15:10 gotera · 15:15 aviso',
      '15:00 llegada · 15:10 aviso · 15:15 gotera',
      '15:00 gotera · 15:10 llegada · 15:15 aviso',
    ],
    [
      'At three twenty I called Maya. At three I arrived. At three ten I noticed water.',
      'Llegada, agua, llamada.',
      'Agua, llegada, llamada.',
      'Llegada, llamada, agua.',
    ],
    [
      'I reported the noise at three thirty. I heard it at three fifteen. I arrived at three ten.',
      'Llegada, ruido, aviso.',
      'Aviso, ruido, llegada.',
      'Llegada, aviso, ruido.',
    ],
    [
      'At four I saw a boat. At three forty we received a message. At three fifty we arrived at the bridge.',
      'Mensaje, llegada, barco.',
      'Barco, mensaje, llegada.',
      'Mensaje, barco, llegada.',
    ],
  ],
);
export const rules = meaning(
  'booking',
  'negotiate',
  'policy',
  'read',
  'room_offer',
  'Cruza la reserva, el aviso de recepción y la política ficticia. ¿Qué corresponde en este caso?',
  'Aplica solo la cláusula que corresponde al daño, el cupo y la duración.',
  [
    [
      [bookingLetter, notice, policy].join('\n\n'),
      'Reemplazo para dos por dos noches sin recargo antes de las 16:00.',
      'Reembolso inmediato para dos por ambas noches antes de las 16:00.',
      'Habitación para dos por una noche sin recargo antes de las 16:00.',
    ],
    [
      'One guest for one night. The key is missing. Policy for a missing key. Send a key. For a wet room, offer a replacement room.',
      'Enviar otra llave para una persona.',
      'Ofrecer otra habitación para una persona.',
      'Enviar otra llave para dos.',
    ],
    [
      'Two guests for one night. A leak was reported. Policy for a wet room. Offer all guests another room for all nights.',
      'Cambiar a dos huéspedes por una noche.',
      'Cambiar a un huésped por dos noches.',
      'Cambiar a dos huéspedes por dos noches.',
    ],
    [
      'One guest for two nights. We cannot use the room today. Policy for a wet room. Offer another room at no extra cost.',
      'Una persona, dos noches, sin recargo.',
      'Una persona, dos noches, sin pagar nada.',
      'Dos personas, una noche, sin recargo.',
    ],
  ],
);
export const offers = exchange(
  meaning(
    'solution',
    'negotiate',
    'offers',
    'listen',
    'room_offer',
    '¿Qué dos opciones se ofrecen y cuál es la limitación?',
    'Compara capacidad, duración y momento de disponibilidad.',
    [
      [
        'We can offer another double room here or a double room at the hotel nearby. Both are available for two nights at the original price. Only the single room is available now, and only for one night.',
        'Doble aquí o cerca. Solo la individual está lista ahora, por una noche.',
        'Doble aquí o cerca. Solo la cercana está lista ahora, por una noche.',
        'Individual aquí o doble cerca. Ambas están listas por dos noches.',
      ],
      [
        'I can offer a single here now or a double nearby at four. Only the single is available for both nights.',
        'Individual aquí o doble cerca. Solo la individual cubre ambas noches.',
        'Individual cerca o doble aquí. Solo la doble cubre ambas noches.',
        'Individual aquí o doble cerca. Solo la doble cubre ambas noches.',
      ],
      [
        'We have a double here and a single nearby. You can move now, but only the double is available at the original price.',
        'Doble aquí e individual cerca. Solo la doble mantiene el precio.',
        'Doble cerca e individual aquí. Solo la doble mantiene el precio.',
        'Doble aquí e individual cerca. Solo la individual mantiene el precio.',
      ],
      [
        'We can send a key now or arrange a room nearby. The room will only be ready after four.',
        'Llave ahora o habitación cercana después de las cuatro.',
        'Habitación ahora o llave después de las cuatro.',
        'Llave ahora o habitación aquí antes de las cuatro.',
      ],
    ],
  ),
  'offers',
);
export const compare = meaning(
  'solution',
  'negotiate',
  'compare',
  'read',
  'room_type',
  'Elige la opción que cubre la necesidad completa.',
  'Cuenta noches y personas antes de comparar horarios.',
  [
    [
      availability + ' We need a double room for two nights before four.',
      'Las dos dobles funcionan. La cercana se entrega primero.',
      'Solo la individual funciona porque se entrega primero.',
      'Las dos dobles funcionan. La de aquí se entrega primero.',
    ],
    [
      'I need one night now. The single is ready now. The double will be ready at four.',
      'La individual ahora.',
      'La doble a las cuatro.',
      'Las dos ahora.',
    ],
    [
      'We need a double room for two nights. Here we have one night. Nearby we have two.',
      'La doble cercana.',
      'La doble de aquí.',
      'Cualquiera de las dos.',
    ],
    [
      'We need the key before four. We can send a key at three thirty or a replacement key after four.',
      'La primera llave.',
      'La llave de reemplazo.',
      'Cualquiera de las dos.',
    ],
  ],
);
const counters: Record<LodgingBranch, Source[]> = {
  here: [
    [
      'I can offer you the double here at three fifty, but you need to wait in the lobby. We can keep your bags here. Can you wait?',
      'Esperar en el vestíbulo hasta las 15:50 y aclarar el equipaje.',
      'Esperar en el vestíbulo hasta las 15:40 y pedir la dirección.',
      'Caminar al otro hotel a las 15:50 y pedir la llave.',
    ],
    [
      'You can wait here until four. You need to keep your luggage.',
      'Esperar hasta las cuatro y conservar tus maletas.',
      'Esperar hasta las tres y dejar las maletas.',
      'Caminar a las cuatro sin maletas.',
    ],
    [
      'The key will be ready at three forty. Please wait in the lobby.',
      'Esperar la llave en el vestíbulo hasta las 15:40.',
      'Caminar por la llave a las 15:40.',
      'Esperar la llave hasta las 15:50.',
    ],
    [
      'We can store your luggage until three thirty. After three thirty, you need to keep it.',
      'Guardan el equipaje hasta las 15:30.',
      'Reciben el equipaje después de las 15:30.',
      'Guardan el equipaje hasta las 15:50.',
    ],
  ],
  nearby: [
    [
      'The double nearby will be ready at three forty, but you need to walk there. The walk takes ten minutes. Can you do that?',
      'Caminar diez minutos para recibir la habitación a las 15:40.',
      'Esperar diez minutos en recepción hasta las 15:40.',
      'Caminar hasta el hotel para recibir la habitación a las 15:50.',
    ],
    [
      'We can walk together, but I need to wait until four. We can leave at four.',
      'Ir a pie juntos a las cuatro.',
      'Regresar juntos antes de las cuatro.',
      'Ir a pie juntos a las tres.',
    ],
    [
      'I can send directions at three ten. You need to walk for twenty minutes.',
      'Indicaciones a las 15:10 y veinte minutos a pie.',
      'Indicaciones a las 15:20 y diez minutos a pie.',
      'Veinte minutos a pie antes de las 15:10.',
    ],
    [
      'You can leave the bags here. You need to walk to the hotel before three fifty.',
      'Dejar las maletas aquí e ir a pie antes de las 15:50.',
      'Llevar las maletas e ir a pie después de las 15:50.',
      'Dejar las maletas en el otro hotel a las 15:40.',
    ],
  ],
};
export const counter = (b: LodgingBranch) =>
  exchange(
    meaning(
      'agreement',
      'negotiate',
      'counter-' + b,
      'listen',
      'room_offer',
      '¿Qué condición agrega Deniz a la oferta?',
      'Separa la hora de la entrega de lo que debes hacer.',
      counters[b],
      'terms',
    ),
    'counter',
    [],
    b,
  );
const messages: Record<LodgingBranch, Source[]> = {
  here: [
    [
      'This is Deniz. Your double room here is confirmed for both nights at the original price. I will store your bags by a quarter to four. The room will be ready at three fifty. The receipt is still pending.',
      'Deniz guardará las maletas a más tardar a las 15:45. Falta el recibo.',
      'Deniz guardará las maletas a más tardar a las 15:50. Ya envió el recibo.',
      'Maya guardará las maletas a más tardar a las 15:45. Falta el recibo.',
    ],
    [
      'This is Maya. I will send the key by four. The address is still pending.',
      'Maya enviará la llave a más tardar a las cuatro. Falta la dirección.',
      'Deniz enviará la llave a las cuatro. Falta el recibo.',
      'Maya enviará la dirección a las cuatro. Falta la llave.',
    ],
    [
      'This is Sam. I will send the receipt by three twenty. The repair is still pending.',
      'Sam enviará el recibo a más tardar a las 15:20. Falta reparar.',
      'Sam reparará antes de las 15:20. Falta el recibo.',
      'Deniz enviará el recibo antes de las 15:20. Falta reparar.',
    ],
    [
      'This is Luz. I will resend your package by three fifty. The receipt is pending.',
      'Luz reenviará el paquete a más tardar a las 15:50. Falta el recibo.',
      'Luz envió el paquete a las 15:50. Falta el recibo.',
      'Luz enviará el recibo antes de las 15:50. Falta el paquete.',
    ],
  ],
  nearby: [
    [
      'This is Deniz. Your double room nearby is confirmed for two nights at the original price. I will send the address and directions by half past three. The room will be ready at three forty. The receipt is still pending.',
      'Deniz enviará dirección e indicaciones a más tardar a las 15:30. Falta el recibo.',
      'Deniz ya envió las indicaciones. El recibo llegará a las 15:40.',
      'Maya enviará dirección e indicaciones a más tardar a las 15:40. Falta el recibo.',
    ],
    [
      'This is Luz. I will send the address by four. The key is still pending.',
      'Luz enviará la dirección a más tardar a las cuatro. Falta la llave.',
      'Luz enviará la llave a las cuatro. Falta la dirección.',
      'Deniz enviará la dirección a las cuatro. Falta la llave.',
    ],
    [
      'This is Maya. I will store the key by three fifteen. The receipt is pending.',
      'Maya guardará la llave a más tardar a las 15:15. Falta el recibo.',
      'Maya guardará el recibo a las 15:15. Falta la llave.',
      'Deniz guardará la llave a las 15:50. Falta el recibo.',
    ],
    [
      'This is Sam. I will check the order by three ten. The delivery is still pending.',
      'Sam revisará el pedido a más tardar a las 15:10. Falta la entrega.',
      'Sam completó la entrega a las 15:10. Falta el pedido.',
      'Maya revisará el pedido a las 15:10. Falta la entrega.',
    ],
  ],
};
export const message = (b: LodgingBranch) =>
  exchange(
    meaning(
      'followup',
      'followup',
      'message-' + b,
      'listen',
      'promise_deadline',
      '¿Quién se compromete a qué, para cuándo y qué queda pendiente?',
      'Identifica la voz, la acción futura, by y still pending.',
      messages[b],
    ),
    'message',
    [],
    b,
  );
export const reply = (b: LodgingBranch) =>
  exchange(
    meaning(
      'followup',
      'followup',
      'reply-' + b,
      'read',
      'promise_status',
      'Compara el resumen del reclamo con la respuesta. ¿Qué se acordó y qué falta?',
      'Comprueba que se respete el pedido y que no se dé por hecha la gestión.',
      [
        [
          originalComplaint + '\n\n' + writtenReply(b),
          b === 'here'
            ? 'Aceptan la doble aquí por ambas noches sin recargo. Falta guardar las maletas.'
            : 'Aceptan la doble cercana por ambas noches sin recargo. Faltan dirección e indicaciones.',
          'Aceptan la doble por una noche. El recibo y la reparación ya están listos.',
          'Aceptan dos habitaciones gratis. Ya completaron el cambio y enviaron el recibo.',
        ],
        [
          'We need a key. I will send it by ' +
            (b === 'here' ? 'three' : 'four') +
            '. The receipt is pending.',
          'Prometen enviar la llave. Falta el recibo.',
          'Ya enviaron la llave y el recibo.',
          'Prometen el recibo. Falta confirmar la llave.',
        ],
        [
          'We need the address. I sent it at ' +
            (b === 'here' ? 'three' : 'four') +
            '. The room is still wet.',
          'Enviaron la dirección. Falta secar la habitación.',
          'Falta enviar la dirección. La habitación está lista.',
          'Ya se resolvieron ambos problemas.',
        ],
        [
          'We did not receive the package. I will resend it by ' +
            (b === 'here' ? 'three' : 'four') +
            '. The receipt is pending.',
          'Prometen reenviar el paquete. Falta el recibo.',
          'El paquete llegó. Falta confirmar la tarifa.',
          'Enviaron el recibo. Falta acordar el reenvío.',
        ],
      ],
    ),
    'reply',
    [],
    b,
  );
