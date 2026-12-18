import type { GalleryTurn } from '@lingoquest/course-pack';
import { series } from './tokyo-activities';
import { topics, type Scene } from './tokyo-lessons';

type Source = [string, string, string, string];
function input(
  scene: Scene,
  key: string,
  turn: GalleryTurn,
  prompt: string,
  feedback: string,
  rows: Source[],
  reading = false,
) {
  return series(
    scene,
    topics[scene][0],
    key,
    turn,
    feedback,
    ['briefing_detail'],
    [],
    rows.map(([source, answer, a, b]) => ({
      prompt,
      answers: [answer],
      other: [a, b],
      ...(reading ? { passage: source } : { audio: source }),
    })),
  );
}
export const rules = input(
  'arrival',
  'permission',
  'rules',
  'Distingue la regla obligatoria de la petición cortés.',
  'No indica una prohibición. Would you mind permite pedir algo con tacto.',
  [
    [
      'Workshop. No flash. Please ask before you photograph the display. Would you mind waiting outside?',
      'El flash está prohibido. Esperar afuera es una petición.',
      'Se permite el flash al esperar.',
      'Está prohibido fotografiar la exhibición.',
    ],
    [
      'No photos. Would you mind waiting outside?',
      'Se prohíben las fotos. Se pide esperar afuera.',
      'Se prohíbe esperar.',
      'Se pueden tomar fotos afuera y adentro.',
    ],
    [
      'No pictures of people. Please ask before you photograph the model.',
      'Se prohíben los retratos. Pregunta por la maqueta.',
      'La maqueta está prohibida.',
      'Se permiten los retratos sin flash.',
    ],
    [
      'No flash. Would you mind waiting until the workshop is over?',
      'No uses flash. Te piden esperar al final.',
      'El flash se permite después.',
      'Es obligatorio irse.',
    ],
  ],
  true,
);
export const scope = input(
  'limits',
  'scope',
  'scope',
  '¿Qué permite el mensaje y con qué límites?',
  'Escucha el uso y las dos condiciones. Un permiso limitado no autoriza otros usos.',
  [
    [
      'Yes, you may photograph the origami display for your private journal. Please turn off the flash and make sure no visitors are in the picture.',
      'Solo el origami para el diario, sin flash ni visitantes.',
      'Cualquier retrato sin flash para el diario.',
      'La exposición pública del origami con flash.',
    ],
    [
      'You can take a photo of the poster. Keep it private and do not use the flash.',
      'Cartel en privado y sin flash.',
      'Cartel en internet sin flash.',
      'Cualquier foto privada.',
    ],
    [
      'You may photograph the model for your report. No people and no flash, please.',
      'Maqueta para el informe sin personas ni flash.',
      'Maqueta para internet.',
      'Retratos para el informe.',
    ],
    [
      'You can record the class for your notes. Do not share it or post it online.',
      'Grabar para uso propio sin compartir ni publicar.',
      'Compartir con el público en internet.',
      'No se permite grabar.',
    ],
  ],
);
export const guest = input(
  'limits',
  'refusal',
  'guest',
  '¿Qué decide la participante?',
  'Distingue una negativa personal de las reglas del lugar.',
  [
    [
      "No, please don't take a photo of me. You can show my drawing at the exhibition, but please don't post it online.",
      'Eva rechaza el retrato y permite exhibir su dibujo sin publicarlo en internet.',
      'Eva permite un retrato privado.',
      'Eva prohíbe mostrar el dibujo.',
    ],
    [
      'Please do not photograph me. You may show my poster at the workshop.',
      'Sin retrato. Se permite mostrar el cartel en el taller.',
      'Se permite un retrato en el taller.',
      'No permite mostrar el cartel.',
    ],
    [
      "Don't take my picture. Please keep the drawing private.",
      'No quiere foto ni difusión del dibujo.',
      'Se permite mostrar el dibujo al público.',
      'Acepta una foto sin flash.',
    ],
    [
      'No, please do not record me. You can take notes.',
      'No grabes a la persona. Puedes tomar apuntes.',
      'Acepta una grabación privada.',
      'Prohíbe tomar apuntes.',
    ],
  ],
);
export const wait = input(
  'choice',
  'preference',
  'wait',
  '¿Qué prefiere Luz y por qué?',
  'Distingue la preferencia de una obligación.',
  [
    [
      "I'd rather wait until the room is empty because I feel uncomfortable in pictures.",
      'Esperar a que se vacíe la sala porque le incomoda salir en fotos.',
      'Aparecer en el retrato ahora.',
      'Terminar el tablero ahora.',
    ],
    [
      "I'd rather come back later because the room is busy.",
      'Volver después porque hay gente.',
      'Volver ahora porque está vacía.',
      'Salir en la foto.',
    ],
    [
      'I prefer taking photos after the workshop because the studio is full.',
      'Tomar fotos después porque el estudio está lleno.',
      'No tomar fotos nunca.',
      'Terminar el taller antes.',
    ],
    [
      "I'd rather not appear in the photo because I feel uncomfortable.",
      'Evitar salir en la foto por incomodidad.',
      'Salir solo en la foto privada.',
      'Terminar primero el tablero.',
    ],
  ],
);
export const early = input(
  'choice',
  'offer',
  'early',
  '¿Qué propone Sam y qué acordaron ya?',
  'Distingue el trabajo que pueden adelantar de la decisión pendiente.',
  [
    [
      'I prefer finishing early. We agreed to prepare the board now. We could use the approved drawing or come back later.',
      'Adelantar el tablero. Todavía hay dos opciones para la visita.',
      'Ya eligieron volver más tarde.',
      'Decidieron esperar para preparar el tablero.',
    ],
    [
      'We agreed to come back after the workshop. I prefer finishing the board now.',
      'Volver después y avanzar ahora con el tablero.',
      'Volver de inmediato.',
      'Terminar después de la visita.',
    ],
    [
      'I prefer taking photos now. We agreed to wait until the room is empty.',
      'Prefiere ahora pero acordaron esperar.',
      'Acordaron tomar fotos ahora.',
      'Prefiere no tomar fotos.',
    ],
    [
      'I prefer waiting. We agreed to use the drawing instead.',
      'Prefiere esperar pero acordaron usar el dibujo.',
      'Prefiere salir en la foto.',
      'No llegaron a un acuerdo.',
    ],
  ],
);
export const fit = input(
  'choice',
  'offer',
  'fit',
  '¿Qué solución respeta todas las condiciones?',
  'Revisa a quién pertenece el material y dónde puede usarse.',
  [
    [
      'Prepare the board now. The display photo is private. Eva is not comfortable in photos. Only her approved drawing can be in the exhibition.',
      'Preparar el tablero sin retratos y usar solo el dibujo autorizado en la exposición.',
      'Exponer la foto del diario.',
      'Hacer un retrato de Eva para el tablero.',
    ],
    [
      'Keep the picture private. Use the approved drawing.',
      'Mostrar el dibujo sin difundir la foto.',
      'Exhibir ambas cosas.',
      'Publicar la foto.',
    ],
    [
      'Avoid taking photos of people. We can return later.',
      'Volver cuando la sala esté vacía.',
      'Tomar un retrato de lejos.',
      'Incluir a la gente sin flash.',
    ],
    [
      'Only the empty display. Wait until the workshop is over.',
      'Esperar al final y fotografiar solo la exhibición vacía.',
      'Retratar a los participantes al final.',
      'Fotografiar ahora el taller.',
    ],
  ],
  true,
);
export const progress = input(
  'progress',
  'summarize-project',
  'progress',
  'Primer turno del informe. ¿Cuál es el mensaje general?',
  'Identifica el avance principal aunque haya un obstáculo.',
  [
    [
      'Here is an overview of our progress. The exhibition is on track. Luz finished the photos. Last year we used the hall, but this year the team chose the gallery. We still need approval for the captions.',
      'La exposición sigue en marcha. Las fotos están listas y queda una aprobación.',
      'Se canceló la muestra.',
      'Aprobaron todo y falta tomar fotos.',
    ],
    [
      'The team finished the signs. However, we still need approval for the labels.',
      'Letreros listos, etiquetas pendientes.',
      'Etiquetas listas y letreros pendientes.',
      'Falta todo.',
    ],
    [
      'The notes are ready. However, the printer is broken.',
      'Apuntes listos, impresora averiada.',
      'Falló el informe.',
      'Impresora lista.',
    ],
    [
      'Our report is ready. The captions are still outstanding.',
      'Informe listo, pies pendientes.',
      'Todo aprobado.',
      'Falta el informe.',
    ],
  ],
);
export const milestones = input(
  'progress',
  'milestone',
  'milestones',
  'Segundo turno. ¿Cuáles son las dos fechas clave?',
  'Asocia cada día a una acción concreta.',
  [
    [
      'Our next milestone is the review. We will check the captions on Friday and open the exhibit on Saturday. The team will meet in the gallery.',
      'Revisión el viernes y apertura el sábado.',
      'Apertura el viernes y revisión el sábado.',
      'Ambas cosas el sábado.',
    ],
    [
      'We will check the signs on Monday and open on Tuesday.',
      'Revisión el lunes y apertura el martes.',
      'Primero abren el lunes.',
      'Todo el martes.',
    ],
    [
      'We will check the labels on Wednesday. The gallery will open on Thursday.',
      'Revisión el miércoles y apertura el jueves.',
      'Apertura el miércoles.',
      'Ambas el jueves.',
    ],
    [
      'We will check the photos on Saturday and open on Sunday.',
      'Revisión el sábado y apertura el domingo.',
      'Revisión el viernes.',
      'Apertura el sábado.',
    ],
  ],
);
export const obstacle = input(
  'progress',
  'reason',
  'obstacle',
  'Último turno. ¿Por qué queda trabajo pendiente?',
  'Identifica la causa, no solo la tarea.',
  [
    [
      'The photos are ready because we finished early. However, the captions are still outstanding because we need approval.',
      'Falta aprobar los pies de foto.',
      'Faltan las fotos.',
      'Rechazaron las fechas.',
    ],
    [
      'We decided to wait because the printer is broken.',
      'Falló la impresora.',
      'Faltan fotos.',
      'Cerró la galería.',
    ],
    [
      'The signs are outstanding because we still need approval.',
      'Falta aprobación para los letreros.',
      'Se acabó el papel.',
      'No hay letreros planeados.',
    ],
    [
      'The team will meet on Sunday because the hall is closed on Saturday.',
      'El salón cierra el sábado.',
      'El equipo no está de acuerdo.',
      'La muestra terminó.',
    ],
  ],
);
export const decision = input(
  'progress',
  'milestone',
  'decision',
  '¿Qué se decidió y qué es solo un antecedente?',
  'Last year ubica un antecedente. This year indica el ciclo actual.',
  [
    [
      'Last year the team used the hall for the exhibition. The pictures were ready early. This year we decided to use the gallery because the hall is closed. The team will check the captions on Friday and open the exhibit on Saturday. However, we still need approval.',
      'Este año se eligió la galería. El salón se usó antes.',
      'La apertura será en el salón.',
      'Ya aprobaron todo para el viernes.',
    ],
    [
      'Last year we used the gallery. This year we chose the hall.',
      'Ahora el salón.',
      'Ahora la galería.',
      'Ambos.',
    ],
    [
      'Last year we opened on Monday. This year we will open on Tuesday.',
      'Ahora el martes.',
      'Ahora el lunes.',
      'No hay fecha.',
    ],
    [
      'Last year we used the pictures. This year we decided to use the signs instead.',
      'Ahora los letreros.',
      'Ahora las fotos.',
      'No se decidió.',
    ],
  ],
  true,
);
export const board = input(
  'investigate',
  'status',
  'board',
  '¿Qué dice el plan anterior, antes de verificarlo?',
  'No confundas el plan inicial con el estado actual.',
  [
    [
      'First plan. Luz finished the photos. Eva will finish the captions. Haru will print the labels if we receive approval.',
      'Eva tenía los pies de foto y Haru dependía de una aprobación.',
      'Sam ya imprimió.',
      'Luz debe aprobar el trabajo.',
    ],
    [
      'First plan. Sam will check the signs.',
      'Sam revisaría letreros.',
      'Sam ya terminó.',
      'Haru revisaría.',
    ],
    [
      'First plan. Haru will finish the report.',
      'Haru terminaría el informe.',
      'Ya está aprobado.',
      'Luz lo terminó.',
    ],
    [
      'First plan. Eva will print the poster.',
      'Eva imprimiría el cartel.',
      'Ya lo imprimió.',
      'Sam lo rechazó.',
    ],
  ],
  true,
);
export const absence = input(
  'investigate',
  'owner',
  'absence',
  '¿Qué cambió según la persona responsable?',
  'Distingue ausencia de rechazo y reconoce si cambió el permiso.',
  [
    [
      "I'm away and can't come today. The captions are incomplete. Please keep my drawing private now. Do not use it in the exhibition.",
      'Eva no está disponible, faltan pies y retiró el permiso de exhibir el dibujo.',
      'Eva rechazó el proyecto y terminó los pies.',
      'El dibujo sigue autorizado para la muestra.',
    ],
    [
      'I cannot come. The labels are incomplete.',
      'Ausencia y etiquetas pendientes.',
      'Etiquetas terminadas.',
      'Rechazo del proyecto.',
    ],
    [
      'I finished the report. However, I cannot come today.',
      'Informe listo y ausencia.',
      'Informe pendiente.',
      'Canceló el informe.',
    ],
    [
      'I cannot finish the signs today. Sam will take over.',
      'Sam se hará cargo de los letreros.',
      'Rechazó los letreros.',
      'Ya están impresos.',
    ],
  ],
);
export const status = input(
  'handover',
  'status',
  'status',
  '¿Qué está terminado, pendiente y bloqueado?',
  'Separa los tres estados y la dependencia.',
  [
    [
      'Luz finished the photos. Sam will finish the captions. Printing is blocked until we receive approval. Keep the journal and the drawing private.',
      'Fotos listas, pies pendientes e impresión bloqueada.',
      'Todo impreso y aprobado.',
      'Luz aún está tomando las fotos.',
    ],
    [
      'The report is ready. The labels are pending. Printing is blocked.',
      'Informe listo, etiquetas pendientes e impresión bloqueada.',
      'Etiquetas listas.',
      'Informe pendiente.',
    ],
    [
      'The signs are ready. The photos are pending. Printing is blocked.',
      'Letreros listos, fotos pendientes e impresión bloqueada.',
      'Todo listo.',
      'Fotos listas.',
    ],
    [
      'The labels are ready. The report is pending. Printing is blocked.',
      'Etiquetas listas, informe pendiente e impresión bloqueada.',
      'Todo bloqueado.',
      'Informe listo.',
    ],
  ],
);
export const plan = input(
  'handover',
  'handover',
  'plan',
  '¿Qué versión coincide con el traspaso vigente?',
  'Busca la última asignación. Una propuesta anterior puede haber cambiado.',
  [
    [
      'First plan. Eva will finish the captions. New board. Sam will finish them. Haru asked us not to share the draft.',
      'Sam termina los pies y el borrador queda en privado.',
      'Eva termina los pies.',
      'Haru pidió difundir el borrador.',
    ],
    [
      'First plan. Luz will print the signs. New board. Eva will print them.',
      'Imprime Eva.',
      'Imprime Luz.',
      'Imprime Sam.',
    ],
    [
      'First plan. Sam will check the folder. New board. Haru will check it.',
      'Revisa Haru.',
      'Revisa Sam.',
      'Ya se revisó.',
    ],
    [
      'First plan. Eva will finish the draft. New board. Luz will finish it.',
      'Termina Luz.',
      'Termina Eva.',
      'Termina Haru.',
    ],
  ],
  true,
);
export const venue = input(
  'change',
  'b1-check',
  'venue',
  'Escucha a la persona responsable. ¿Qué confirma?',
  'Distingue una actualización oficial de una suposición.',
  [
    [
      'The gallery is closed for repairs. We could use the studio instead. I will confirm whether the side door is open.',
      'La galería está cerrada. El estudio es una opción y falta saber si abre la puerta lateral.',
      'Se mantiene la galería.',
      'Ya confirmó la puerta.',
    ],
    [
      'The studio is full. We could use the garden.',
      'El estudio está lleno.',
      'El jardín está cerrado.',
      'El estudio está vacío.',
    ],
    [
      'The library is closed for repairs.',
      'La biblioteca está cerrada.',
      'El estudio está cerrado.',
      'Todo está abierto.',
    ],
    [
      'The main hall is closed. We could meet outside instead.',
      'El salón principal está cerrado.',
      'Se aprobó una reunión en el salón.',
      'La sala está libre.',
    ],
  ],
);
export const rumor = input(
  'change',
  'negotiate',
  'rumor',
  'Compara la versión de Sam con la primera grabación. ¿Qué supone Sam?',
  'I thought indica una creencia previa. Sam no decide el acceso.',
  [
    [
      'I thought we were meeting in the gallery. The email said to bring the signs there. Is the studio available?',
      'Sigue pensando en la galería y pregunta por el estudio.',
      'Confirma que la galería cerró.',
      'Decide abrir el estudio.',
    ],
    [
      'I thought the studio was available.',
      'Cree que el estudio estaba disponible.',
      'Confirma que el estudio está lleno.',
      'Cancela el jardín.',
    ],
    [
      'I thought the library was open.',
      'Creía que la biblioteca estaba abierta.',
      'Sabe que cerró.',
      'Confirma una reparación.',
    ],
    [
      'I thought we were meeting in the main hall.',
      'Esperaba reunirse en el salón principal.',
      'Acuerda reunirse afuera.',
      'Ya revisó el acceso.',
    ],
  ],
);
export const change = input(
  'change',
  'indirect',
  'change',
  '¿Qué cambia y qué falta preguntar?',
  'El aviso vigente reemplaza al correo solo en lo que confirma.',
  [
    [
      'Email. Meet in the gallery on Saturday. Bring the signs. Latest notice. The gallery is closed for repairs. The studio is available on Saturday.',
      'Cambia la sala. Falta confirmar el acceso lateral.',
      'Cambia el día y está confirmado el acceso.',
      'Se cancela la exposición.',
    ],
    [
      'Email. Use the studio. Notice. The studio is full.',
      'Hay que buscar otro lugar.',
      'Hay espacio.',
      'Cambia el día.',
    ],
    [
      'Email. Meet in the library. Notice. The library is closed.',
      'Hace falta otra sede.',
      'La biblioteca está disponible.',
      'Ya hay una sede nueva.',
    ],
    [
      'Email. Use the hall. Notice. The hall is closed.',
      'Hay que confirmar otro lugar.',
      'Se mantiene el salón.',
      'Se confirma el jardín.',
    ],
  ],
  true,
);
