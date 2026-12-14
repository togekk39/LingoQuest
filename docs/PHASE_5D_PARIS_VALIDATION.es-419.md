# Fase 5D-4B · Validación de París B1

[English](PHASE_5D_PARIS_VALIDATION.md) · [Registro de 196 elementos](PHASE_5D_PARIS_VALIDATION.items.tsv) · [Borrador y registro de compilación](https://github.com/togekk39/LingoQuest/pull/45)

París es la parada 11 de 20 y la segunda aventura B1. La base es la [integración de Londres #44](https://github.com/togekk39/LingoQuest/commit/888f6daade85389cacfd6d7fb423059709e7c792). El jugador acompaña a Sam y Luz a un intercambio de fotografía comunitaria con Nina y Alex. El programa de visitas, los horarios, el cupo y el acceso son ficticios. No hay precios, cronómetros, vidas ni evaluación final de B1. Esa evaluación sigue en Tokio. Toronto conserva sus seis formas de A2, el historial de exposición, el seguimiento a los siete días y los hitos.

## Currículo y tareas

El [plan maestro](curriculum/curriculum-master-plan.es-419.md) y las [lecciones](../content/source/paris-lessons.ts) usan la unidad `lq-paris-recommendations`. El registro vincula cada actividad con la explicación visible, los ejemplos léxicos, las formas, las fuentes, las cláusulas aceptadas, los objetivos, los distractores, la ayuda, las respuestas, los audios y el hash. Los 18 pasos de enseñanza preceden a la evaluación en Historia y en el acceso directo a Estudio. La verificación curricular abarca 90 ejercicios y 25 retos opcionales. Cada una de las 22 familias evaluadas tiene material distinto para guía, confirmación y repaso diferido.

| Objective / Objetivo | Prerequisite edges / Requisitos |
| --- | --- |
| `lq-paris-recommendations.define` | `lq-home-plaza.origins:form` · `lq-nyc-options.compare:form` · `lq-london-disruptions.notices:r` |
| `lq-paris-recommendations.recommend` | `lq-paris-recommendations.define:form` · `lq-nyc-options.interview:s` · `lq-nyc-options.routes:form` |
| `lq-paris-recommendations.agree-view` | `lq-paris-recommendations.recommend:s` · `lq-paris-recommendations.define:form` · `lq-london-disruptions.conditions:s` |

| Objetivo | Presentación | Repaso |
| --- | --- | --- |
| `define` | exhibit, workshop, audience, feature, suitable | museum, photo, accessible |
| `recommend` | recommend, worth, prefer, interactive, highlight | exhibit, suitable, experience |
| `agree-view` | tradeoff, point, agree, however, priority | prefer, recommend, audience |

| Misión | Objetivo | Evidencia observable |
| --- | --- | --- |
| Descubre las exposiciones · `paris-discover` | `define` | Escucha a Nina y Alex, lee el folleto y da pistas. Sam identifica la exposición de fotos o el taller de grabado a partir de una definición completa. Luz identifica a los artistas que tallan madera. Escribe dos relativas, una de sujeto y otra de objeto, y practica dos descripciones orales. |
| Conoce a los visitantes · `paris-visitors` | `define` | Pregunta a Nina y a Alex por separado y confirma el acceso y la hora límite en cualquier orden. Preguntar por un horario solo revela el inicio de esa actividad. Cruza ambas respuestas con el folleto, vincula a los dos visitantes con sus actividades y escribe las cláusulas especificativas. |
| Recomienda una experiencia · `paris-experience` | `recommend` | Identifica la recomendación y dos motivos en el audio. Distingue la opinión del cupo. Practica un modal, *worth* y *recommend*. Indica visitante, actividad y dos motivos, responde la pregunta sobre la hora de finalización y ensaya en voz alta. |
| Opiniones distintas, una decisión · `paris-decision` | `agree-view` | Lee información esencial y adicional. Escucha el ensayo de Sam y Luz e identifica sus prioridades y el resultado. Usa el acta de hoy para reconocer el punto de vista de quien cede, justificar una visita viable y confirmar el acuerdo y el regreso. |
| Comparte la decisión · `paris-share` | Los tres | Informa al grupo sobre ambos intereses, una característica identificadora, la recomendación individual y sus razones, el acuerdo, la actividad aplazada y la reunión. Aplica el razonamiento a un pódcast escolar y revisa tu propio mensaje para el club. |

## Decisiones guardadas

El [programa](../content/source/paris-sources.ts) empieza en recepción a las 10:05. Cinco personas necesitan acceso sin escalones y deben volver a más tardar a las 10:45. Caminan cinco minutos por trayecto y asisten a una sola sesión completa de 20 minutos. El [motor](../packages/offline-engine/src/museum.ts) comprueba ambos trayectos, inicio, duración, cupo y acceso con precisión de minutos. Sam prefiere la historia y Luz quiere crear algo. El ensayo es independiente del acuerdo real del grupo.

| Interés individual y motivos | Sesión | Cupo y acceso | Decisión grupal |
| --- | --- | --- | --- |
| Nina quiere ver fotos antiguas de la vida cotidiana. | Exposición de fotos 10:10–10:30 | 8, sin escalones | Reconocer la opinión de Luz, aplazar el grabado y volver a las 10:35. |
| Alex quiere ver esculturas de madera y conocer a los artistas. | Galería de esculturas 10:15–10:35 | 3, solo escaleras | Solo para la recomendación individual. |
| Luz quiere hacer grabados con tinta y papel. | Taller 10:15–10:35 | 6, sin escalones | Reconocer la opinión de Sam, aplazar las fotos y volver a las 10:40. |

Ambas recomendaciones individuales admiten cualquiera de los dos acuerdos. La pregunta de seguimiento pide la hora de finalización individual. El mensaje final debe coincidir con una de las cuatro combinaciones guardadas, incluido el regreso grupal. Un mensaje válido para otra combinación falla. Los registros independientes `travel.visit` y `study.visit` conservan versión del programa, preguntas, respuestas, mensaje original, motivos, propuesta, acuerdo, concesión y texto final. Los puntos de control guardan borradores. Al entrar directamente a una misión posterior de Estudio se pueden proporcionar datos de práctica identificados sin completar el registro de la entrevista.

La postal de Londres `london-paris-invitation` activa `london-paris-invitation-read` al llegar. Se puede entrar directamente desde el mapa. Al terminar París y guardar `paris-istanbul-invitation` se registra `paris-istanbul-invitation-read` una sola vez. La invitación lleva a la ficha existente de Estambul, Turquía, con ID `rome`. No se incluye un destino nuevo ni la aventura de Estambul.


## Evidencia y refuerzo

El [comparador de inglés](../packages/contracts/src/answer-grading.ts) aplica alternativas acotadas a una respuesta completa revisada o a una secuencia de cláusulas. La [evaluación](../packages/offline-engine/src/museum-assessment.ts) restringe las sustituciones de diagnóstico a la tarea y la rama actuales. Sirven para identificar un error y nunca para aprobar. En tareas mixtas, `answerEvidence` y `errorTargets` separan la escritura de la producción gramatical. La comprensión auditiva y la lectura tienen dimensiones propias.

| Hechos y referencia | Forma solicitada | Resultado y evidencia |
| --- | --- | --- |
| Correctos | Presente | Registra los objetivos demostrados. La ayuda limita la independencia. |
| Correctos | Alternativa natural | `communication_only` aporta evidencia de escritura. Un turno obligatorio ofrece otro intento. La gramática sigue pendiente. |
| Correctos | Error reconocible | Refuerza únicamente el error de forma demostrado. |
| Incorrectos | Bien formada | Refuerza solo el hecho. Otra rama guardada produce `context_mismatch`. |
| Incorrectos | Error reconocible | Registra un error de forma comprobado si la frase corregida permite una comparación acotada de los hechos. |
| Inciertos | Incierta | `ungradable` ofrece apoyo sin error, éxito ni cambio de estado. |

| Ejemplo escrito de manera independiente | Comportamiento esperado |
| --- | --- |
| Artists who work with wood. / Artists that carve wood. | Para identificar personas se acepta *who* o *that*. *Artists which work with wood* activa `relative_pronoun`. Omitir el relativo de sujeto en la definición solicitada activa `relative_order`. |
| An exhibition which shows historical photos. / An exhibit that shows old photos. | Para cosas se acepta *which* o *that* sin comas. *An exhibit which shows maps* activa `relative_reference` en el juego de pistas. |
| The exhibit Nina likes. | Se puede omitir el relativo de objeto. La frase comunica la idea. *The exhibit which Nina likes* también demuestra el pronombre solicitado. |
| The photo exhibit, which is on the ground floor, is accessible. | La información adicional requiere dos comas y *which* para cosas o *who* para personas. Si falta una coma o aparece *that* se activa `relative_extra`. Una paráfrasis natural puede comunicar sin acreditar esta forma. |
| I’d recommend the workshop. / You could try the workshop. / The workshop is worth visiting. | El sustantivo, el modal con verbo base y *worth* con gerundio demuestran formas distintas. *Worth to visit* y *should visiting* activan `worth_gerund` y `advice_base`. |
| For Nina, I’d recommend visiting the photography exhibit because it shows historical photographs and daily life. | Recomendación correcta. *Recommend to visit* activa `recommend_gerund`. Cambiar a Alex activa `visitor_match`. Un motivo incompatible activa `visitor_reason`. |
| Sam, that's a good point. However, I prefer the workshop because we can make prints. | También se acepta *I understand your point, but* y reconocer la preferencia expresada. Se revisan por separado interlocutor, concesión y viabilidad mediante `visit_view`, `visit_concession` y `visit_constraint`. |
| We chose the photo exhibit. We'll be back at 10:35. | Solo vale para el acuerdo de las fotos. En la tarea final, omitir la concesión o cambiar el acuerdo activa `visit_summary`. |

La misma regla admite *For Luz, I’d recommend visiting the gallery because it has music and she can meet artists* en la confirmación y *Alex, I recommend visiting the exhibit because it shows history and you like old photos* en el repaso diferido. El nombre vincula *you* con el destinatario. Se acepta *I understand your point. However,* al responder a la preferencia correcta. *You should visit* puede comunicar la idea sin resolver el gerundio pendiente.

Las [pruebas de OfflineEngine](../packages/offline-engine/test/paris.test.ts) siguen seis errores reales desde la guía hasta un caso independiente y otro ocho días después. Equivocarse de visitante o proponer una visita inviable solo afecta la escritura. Los errores de pronombre, cláusula explicativa, *recommend* y *worth* solo afectan la gramática. La guía conserva el error pendiente y la confirmación lo resuelve. Los aciertos independientes pasan de 0 a 1 y luego a 2. Un modal no resuelve el refuerzo de gerundio. *Artists who paint portraits* lleva a *Musicians who play jazz* y después a *Artists who make prints*. La lectura distingue una opinión de un límite (`visit_review`). Completar un espacio solo acredita la forma evaluada. Se conservan los 13 rangos.

## Publicación inmutable

Core 7 conserva **Una exposición para el grupo**, `lesson`, `additionalLessons`, `unit`, imágenes, ejercicios, respuestas y `referenceRevision: 6`. Las otras 19 entradas del catálogo siguen intactas. Voz 3 admite los materiales 6 y 7. Conserva 11 identidades con todos sus alias, hashes y el primer bloque. Se comparten tres identidades y se verificaron 165 nuevas. De los 178 MP3 distintos, se reutilizan 19 y se agregan 159. Los audios suman 3533472 bytes. FFmpeg decodificó los 178 MP3 completos. La duración total es de 588.91 s con un pico máximo de −2.28 dBFS. Se verificaron los hashes de los cinco bloques.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v31.json](../apps/mobile/public/chapter-packs/catalog-v31.json) | 7726 | `033bde70aedc7365268ea343bff6c144b49166ebc98d14575e8895936bbb576d` |
| [7/paris.json](../apps/mobile/public/chapter-packs/7/paris.json) | 856456 | `9ef3b4720e9f410871440a38daf8bbcba6ca876ff063b0d70e348b097010eb67` |
| [voice/paris/3.json](../apps/mobile/public/chapter-packs/voice/paris/3.json) | 135250 | `e7abf935c4b6267639ddf1bad199e9496ea4c998cde314223685ac06709212df` |
| [Chunk / Bloque 1](../apps/mobile/public/chapter-packs/voice/chunks/185ec9b47ff5aded2730697fedaa322e5fb83db903e71f410db17350a55095e8.bin) | 183456 | `185ec9b47ff5aded2730697fedaa322e5fb83db903e71f410db17350a55095e8` |
| [Chunk / Bloque 2](../apps/mobile/public/chapter-packs/voice/chunks/dfac0de9b1e125e9c97fd0bbc5188a49d8e60d03a930d81b531982e9164593d8.bin) | 1042560 | `dfac0de9b1e125e9c97fd0bbc5188a49d8e60d03a930d81b531982e9164593d8` |
| [Chunk / Bloque 3](../apps/mobile/public/chapter-packs/voice/chunks/67243a985c01f940b43f2557c7e76846591904c6400cb9df2f6e3538245db089.bin) | 1043424 | `67243a985c01f940b43f2557c7e76846591904c6400cb9df2f6e3538245db089` |
| [Chunk / Bloque 4](../apps/mobile/public/chapter-packs/voice/chunks/9ce904e2b9f44062305f81e883426fe577c2048fbd2c766559d1ede56cbb8c4d.bin) | 1047456 | `9ce904e2b9f44062305f81e883426fe577c2048fbd2c766559d1ede56cbb8c4d` |
| [Chunk / Bloque 5](../apps/mobile/public/chapter-packs/voice/chunks/2db686e901f7569da8573513a02f31648fea7550516b0d8ab8cb10c5219ddb81.bin) | 216576 | `2db686e901f7569da8573513a02f31648fea7550516b0d8ab8cb10c5219ddb81` |

[Calidad y reutilización](PHASE_5D_PARIS_VOICE_QUALITY.json) · [Cobertura](PHASE_5D_VOICE_COVERAGE.tsv) · [Preparación](CHAPTER_PACKS.es-419.md#rpg-de-parís--catálogo-v31)

Las 229 solicitudes se reproducen desde el paquete, incluidos 20 contextos de escucha formal. Las cinco grabaciones principales usan `paris.nina.us.v1`, `paris.alex.us.v1`, `narrator.us.v1`, `sam.us.v1` y `luz.us.v1` en ese orden. Se mantienen los perfiles de producción de Kokoro y la selección de respuestas empaquetadas sin conexión. La transcripción permanece oculta antes de la evaluación. La reproducción completa, las repeticiones, la velocidad lenta, la cancelación y la ayuda siguen la política compartida de evidencia auditiva.

## Reproducción y aceptación

Las verificaciones curriculares y de publicación cubren 24 unidades, 83 lecciones y 20 paradas. París supera 398 comprobaciones curriculares, 725 del registro y 14 pruebas específicas del motor. Toronto y Londres reproducen 312 y 170 elementos. Las [pruebas de navegador móvil](../tests/e2e/paris.spec.ts) a 390 × 844 comprueban interrupciones, uso sin conexión, dos recorridos, datos guardados, refuerzo en Estudio, comprobantes, pausa, reinicio, respaldo y premios únicos. Londres cubre la invitación de llegada. Ejecuta la prueba del navegador con la exportación web servida mediante `PORT=3000 npm run preview`.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
node scripts/toronto-validation.mjs --verify
node scripts/london-validation.mjs --verify
node scripts/paris-validation.mjs --verify
python3 -B -m unittest discover -s tests/voice
npm run check
npm test
npm run build:web
npm run build:android
npm run test:e2e -- --workers=2
```

El [registro de compilación del commit](https://github.com/togekk39/LingoQuest/pull/45) completa este informe. Vincula el SHA completo de la rama con las ejecuciones de Actions, el total de pruebas, la voz nativa en inglés y la descarga, el tamaño, el SHA-256 y la verificación de firma del APK de desarrollo. Estos datos se generan después de crear el commit. Usa solo los archivos de ese commit.

Queda pendiente la revisión independiente del idioma, la escucha, la transferencia con estudiantes reales, la accesibilidad y la instalación y reproducción sin conexión en un Android físico. El habla y la escritura abierta usan autoevaluación. El reconocimiento y las respuestas acotadas no demuestran fluidez, pronunciación ni escritura libre B1. La consulta al sitio oficial de [Paris Musées](https://www.parismusees.paris.fr/) devolvió HTTP 403 en este entorno. Queda pendiente la verificación cultural externa.
