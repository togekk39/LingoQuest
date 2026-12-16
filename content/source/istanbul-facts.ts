type Fact = [prompt: string, answer: string];
const events: Fact[] = [
  [
    'Primero llegó Maya. Después yo reporté la gotera. Escribe las dos frases en ese orden.',
    'Maya arrived. I reported the leak.',
  ],
  [
    'Primero llegamos. Después Maya notó el agua. Escribe dos frases.',
    'We arrived. Maya noticed the water.',
  ],
  [
    'Primero noté la gotera. Luego llamé a Maya. Escribe dos frases.',
    'I noticed the leak. I called Maya.',
  ],
];
const room: Fact[] = [
  [
    'Anota solo el tipo que necesitan dos huéspedes que comparten habitación. Empieza con A.',
    'A double room.',
  ],
  ['Anota la habitación para una sola persona aquí. Empieza con A.', 'A single room here.'],
  ['Anota la habitación doble del hotel cercano. Usa nearby.', 'A double room nearby.'],
];
const nights: Fact[] = [
  ['Anota una doble por una noche. Empieza con A.', 'A double room for one night.'],
  ['Anota una individual por dos noches. Empieza con A.', 'A single room for two nights.'],
  ['Anota una doble por dos noches. Empieza con A.', 'A double room for two nights.'],
];
const location: Fact[] = [
  ['Anota dónde se puede esperar. En el vestíbulo.', 'In the lobby.'],
  [
    'Anota qué debes recibir para poder caminar al hotel. La dirección y las indicaciones.',
    'The address and directions.',
  ],
  ['Anota qué dejarás en recepción. Nuestras maletas.', 'Our bags.'],
];
export const factPrompts: Record<string, Fact[]> = {
  background: events,
  plural: [
    [
      'Primero llegamos. Luego vimos el barco. Escribe dos frases con we.',
      'We arrived. We saw the boat.',
    ],
    [
      'Primero llamó Maya. Luego recibimos un mensaje. Escribe dos frases.',
      'Maya called. We received a message.',
    ],
    ['Llegamos. Luego llamamos a Maya. Escribe dos frases con we.', 'We arrived. We called Maya.'],
  ],
  sequence: [
    [
      'Llegamos a las 15:10. Llamé a las 15:15. Escribe dos frases.',
      'We arrived at three ten. I called at three fifteen.',
    ],
    [
      'Maya llegó a las 15:20. Llamamos a las 15:30. Escribe dos frases.',
      'Maya arrived at three twenty. We called at three thirty.',
    ],
    [
      'Llegué a las 15:30. Maya llamó a las 15:40. Escribe dos frases.',
      'I arrived at three thirty. Maya called at three forty.',
    ],
  ],
  negotiate: room,
  could: nights,
  complaint: [
    [
      'Anota una doble por una noche al precio original. Empieza con A.',
      'A double room for one night at the original price.',
    ],
    [
      'Anota una individual por dos noches al precio original.',
      'A single room for two nights at the original price.',
    ],
    [
      'Anota una doble por dos noches al precio original. Empieza con A.',
      'A double room for two nights at the original price.',
    ],
  ],
  where: location,
  modal: [
    ['Anota qué se debe enviar. La dirección y las indicaciones.', 'The address and directions.'],
    ['Anota qué necesitas para entrar. La llave.', 'The key.'],
    ['Anota dónde se deben dejar las maletas. En el vestíbulo.', 'In the lobby.'],
  ],
  condition: [
    [
      'Anota la condición para quedarse. Una doble aquí al precio original.',
      'A double room here at the original price.',
    ],
    [
      'Anota la condición para ir al otro hotel. Una doble cercana sin recargo.',
      'A double room nearby at the original price.',
    ],
    [
      'Anota la oferta para una persona. Una individual aquí al precio original.',
      'A single room here at the original price.',
    ],
  ],
  reference: [
    ['Falta el recibo. Indica su estado con pending.', 'The receipt is pending.'],
    ['Todavía falta la dirección. Usa still pending.', 'The address is still pending.'],
    ['Falta la llave. Indica su estado con pending.', 'The key is pending.'],
  ],
  delivery: [
    [
      'Maya acordó enviar la llave a más tardar a las 15:20. Usa agreed y by.',
      'Maya agreed to send the key by three twenty.',
    ],
    [
      'Deniz acordó enviar el recibo a más tardar a las 15:30. Usa agreed y by.',
      'Deniz agreed to send the receipt by three thirty.',
    ],
    [
      'Tú acordaste reenviar el paquete a más tardar a las 15:50. Usa agreed y by.',
      'You agreed to resend the package by three fifty.',
    ],
  ],
};
