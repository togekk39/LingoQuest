# Fase 5D-4A · Validación de Londres B1

[English](PHASE_5D_LONDON_VALIDATION.md) · [Registro de 170 elementos](PHASE_5D_LONDON_VALIDATION.items.tsv) · [PR en borrador e informe de compilación por commit](https://github.com/togekk39/LingoQuest/pull/44)

Londres es la parada 10 de 20 y la primera aventura B1. Parte de Toronto #43 en `b2bfcb681957e3af0123ce137b51e3142ebb77e1`. Quien juega acompaña a Sam y Luz a un intercambio comunitario de fotografía. Ellis necesita ayuda para llegar a una entrevista cerca de Bank. Robin atiende las llamadas de información. La historia no exige tiempo límite, vidas, una prueba A2 ni una evaluación final B1. La evaluación de B1 corresponde a Tokio.

## Corrección de aceptación desde Core 7

La base es [4d989b8](https://github.com/togekk39/LingoQuest/commit/4d989b8fcf40d26861e62173191622f0758889c8). Las listas de ejemplos separadas omitían combinaciones válidas. El error predeterminado y el resultado del viaje podían extender un fallo a todas las dimensiones de la actividad. Core 8 comparte las reglas de servicio entre la evaluación y la selección de la respuesta. Para un servicio de reemplazo, *the bus*, *the next bus*, *the replacement bus* y *the next replacement bus* se refieren a la misma salida. El tren programado admite *the train* y *the next train*. *Leaves* y *departs* conservan la flexión. Ninguna regla intercambia tren, bus y autobús interurbano.

| Respuesta independiente | Core 7 | Core 8 |
| --- | --- | --- |
| The replacement bus leaves at 09:20. | Error de hora | Horario correcto, escritura y gramática |
| Could you tell me which exit the replacement bus leaves from? | Error de orden | Subordinada correcta, Robin revela solo la salida cuatro |
| The service is suspended between Holborn and Bank. Leave platform 2. | Error de acceso en ambas dimensiones | Solo acceso, escritura |
| The service are suspended between Holborn and Bank. Leave platform 1. | Error de acceso | Solo concordancia de la pasiva, gramática |
| Could you tell me whether the north entrance is open? | Error de orden al confirmar la entrada sur | Solo acceso, escritura |
| Could you tell me which exit to use for the bus? | Gramática completa | Solo comunicación escrita |

## Decisiones de evaluación

| Datos de la tarea | Estructura solicitada | Resultado y evidencia efectiva |
| --- | --- | --- |
| Coinciden | Demostrada | Completar el turno y registrar los objetivos demostrados. La ayuda limita la independencia. |
| Coinciden | Alternativa natural | Registrar comunicación escrita. Dejar la forma pendiente. |
| Coinciden | Error de forma reconocible | Rechazar y evaluar solo gramática. |
| Incorrectos | Bien formada | Rechazar y evaluar solo el dato de la tarea. |
| Incorrectos | Error de forma reconocible | Rechazar. El registro admite un error y prioriza una corrección de forma comprobada si la discrepancia restante también corresponde a una comparación acotada de datos. |
| Dudosos | Dudosa | Pedir otro intento. Sin objetivo, error ni acierto. |

Las [reglas de evaluación](../packages/offline-engine/src/transport-assessment.ts) comparan toda la respuesta con una oración revisada o una secuencia completa y ordenada para la ruta guardada. Las sustituciones diagnósticas nunca convierten un error en acierto. El [registro](PHASE_5D_LONDON_VALIDATION.items.tsv) detalla la política por actividad. La comprensión y la escucha mantienen sus dimensiones. El reto opcional de completar la interrogativa comprueba el sujeto pedido antes de atribuir un error gramatical.

| Error | Dimensión en tarea mixta | Qué comprueba la siguiente consigna |
| --- | --- | --- |
| `transport_access` | writing | Entrada, salida, andén o estado del ascensor. Leer la indicación de andén en Bank, Oxford Circus y Holborn y responder con el número. |
| `transport_fact` | writing | Otro servicio, tramo, acción, destinatario o motivo |
| `transport_clock` | writing | Horario, salida o llegada con minutos y período |
| `transport_trigger` | writing | Qué plan cambia, bajo qué condición y cuál es la alternativa |
| `transport_certainty` | writing | Distinguir información confirmada, estimada y pendiente |
| `transport_relay` | writing | Reponer la parte que falta en el mensaje, incluido el siguiente contacto |
| `transport_passive` | grammar_production | Servicio en singular, concordancia de *be* y participio en otro aviso |
| `transport_verb` | grammar_production | Concordancia del verbo conjugado en la cláusula pedida |
| `will_base` | grammar_production | Verbo base después de *will* |
| `transport_link` | grammar_production | Elección de *if*, *when*, *in case* o *because* y tiempo de la subordinada |
| `indirect_order` | grammar_production | Sujeto y verbo conjugado en una nueva interrogativa indirecta |

“Which exit should we use for the replacement bus?” y la pregunta con infinitivo conservan el logro comunicativo. Robin espera una pregunta con verbo conjugado. Se puede reintentar de inmediato con una pista sobre sujeto y verbo. No se adelantan datos ni se otorga crédito gramatical independiente o recompensa duplicada. La matriz comprueba 160 combinaciones de sustantivo, verbo, introducción e interrogativo. Cada pregunta puede revelar la hora, la salida o el estado del ascensor. La confirmación sigue exigiendo la salida y el ascensor.

La [migración](../packages/offline-engine/src/london-core7.ts) usa actividades de Core 8 con huella verificada y datos fijos sin cambios, las identidades de material, contexto y actividad de Core 7, el resultado coincidente y la huella de envío reconstruida. Conserva el intento, el texto, la fecha, la versión y el resultado original. Un falso negativo pierde la carga sin recibir un acierto. Se corrige el objetivo de un diagnóstico equivocado. Un acierto previo con infinitivo o una pregunta directa con crédito excesivo conservan solo comunicación. Los objetivos y campos diagnósticos previos quedan en `previousIdentity`. No se modifican huellas ausentes o inconsistentes ni rutas sin constancia del estado original. Se ofrece otra tarea independiente. Las pruebas repiten el proceso tras exportar, importar y reiniciar.

## Qué hace quien aprende

Toronto evalúa acuerdos cotidianos y respuestas breves. En Londres hay que identificar la fuente vigente, conciliar horarios, distinguir una estimación de un compromiso y explicar el plan a otra persona. La decisión cambia la conversación y el mensaje final. La transferencia al grupo de estudio cambia el destinatario, el propósito y el momento del día.

Todos los sufijos corresponden a [`lq-london-disruptions`](curriculum/curriculum-master-plan.es-419.md#lq-london-disruptions--interrupciones-y-planes-alternativos-london-b1). Las tres lecciones de apoyo conservan las ocho relaciones de prerrequisitos. El [registro](PHASE_5D_LONDON_VALIDATION.items.tsv) identifica la lección, las formas enseñadas, las dimensiones de habilidad, las fuentes, las consignas, las cláusulas modelo, los distractores, las ayudas, las familias de errores, los identificadores de audio y sus huellas. Historia y Estudio directo comparten las referencias de enseñanza y evaluación.

| Misión | Objetivo | Enseñanza y desempeño observable |
| --- | --- | --- |
| 1 · Un viaje interrumpido | `notices` | Completar avisos abreviados en pasiva presente. Escuchar el anuncio de la línea Central y comprobar el tramo, la causa, la posible reanudación y el andén. Escribir el aviso y practicar cómo transmitirlo de forma oral. |
| 2 · Camino a la entrevista | `notices` | Usar el presente simple para horarios. Comparar el horario habitual, la actualización y las indicaciones del bus y la caminata con el correo de la entrevista. Escribir salida, medio y llegada. |
| 3 · Plan A y plan B | `conditions` | Leer una alerta y escuchar a Ellis. Distinguir posibilidad con *if*, momento previsto con *when*, precaución con *in case* y causa con *because*. Negociar ambas llegadas, el cambio y la llamada. Usar presente en la subordinada y *will* en el resultado. |
| 4 · Aclara antes de salir | `confirm-info` | Comparar dos avisos de acceso y una llamada. Hacerle a Robin dos preguntas indirectas en cualquier orden, repetir lo entendido y escribir un hecho confirmado y una pregunta pendiente. |
| 5 · Envía la actualización final | Los tres | Escribir a la oficina de entrevistas. Explicar la suspensión, el tren perdido, el plan, la hora prevista, la alternativa, la incertidumbre y el próximo contacto. Aplicar estos objetivos a un grupo de estudio. |

## Viaje y continuidad

A las 09:10 ya se canceló el tren habitual de las 09:15. Una falla de señal afecta el tramo Holborn–Bank. Aun si el servicio se reanudara a las 09:40, cinco minutos en tren y cinco a pie darían una llegada a las 09:50. El registro cierra a las 09:45 para la entrevista de las 10:00. La alerta de las 09:12 exige revisar la situación a las 09:15. Solo uno de los dos riesgos puede ocurrir en este ejercicio.

| Plan original | Tiempo desde las 09:10 | Cambio a las 09:15 | Respuesta y próximo contacto |
| --- | --- | --- | --- |
| Bus de reemplazo | Esperar 10 min, salir a las 09:20, viajar 10 min, caminar 5 min y llegar a las 09:35 | Si el bus está lleno, caminar y llegar a las 09:40. | Ellis confirma la alternativa. Luz transmite la previsión de las 09:35. Llamar al llegar. |
| A pie | Esperar 5 min, salir a las 09:15, caminar 25 min y llegar a las 09:40 | Si el camino está cerrado, tomar el bus de las 09:20 y llegar a las 09:35. | Ellis confirma los diez minutos de margen en bus. Luz transmite la llegada condicional de las 09:40. Llamar al llegar. |

A las 09:13 preguntar por el horario revela solo las 09:20. La pregunta por la salida revela la salida cuatro. La del ascensor revela que funciona. Ambos datos son necesarios para repetir el acuerdo. La reanudación a las 09:40 sigue siendo tentativa. A las 09:14 el mensaje debe coincidir con el plan original y su revisión. El texto correcto de la otra ruta falla. Al entrar directamente en Estudio se presenta un caso de práctica identificado cuando hace falta. Las respuestas pendientes siguen ocultas.

El motor separa `travel.journey` de `study.journey` y conserva el trayecto original, el plan revisado, las respuestas, la confirmación y el mensaje enviado. Cada actividad pausada en Estudio guarda su propio contexto y borrador. Los envíos repetidos usan el mismo identificador de intento. Las pruebas de navegador consultan el estado guardado, los comprobantes, el sello y los puntos tras exportar y restaurar el respaldo.

## Alcance de la corrección y de la evidencia

| Se acepta | Se rechaza o se limita |
| --- | --- |
| The Underground is suspended between Holborn and Bank. Please leave platform one. | Un tramo o andén incorrecto falla. Una descripción precisa en activa puede demostrar comunicación sin acreditar la pasiva. |
| The next bus leaves at nine twenty. | “The bus will leave at 09:20” comunica el dato sin demostrar el presente del horario. Las 21:20 fallan. |
| If the bus is full, we will walk. When we arrive, we will call the office. | *When the bus is full* cambia la condición. *When we will arrive* falla en la cláusula temporal. El itinerario también requiere ambas horas de llegada. |
| We’ll take a map in case the path is closed. | *Because* presenta el cierre como un hecho. |
| Could you tell me when the next bus leaves? | “When does the next bus leave?” solo acredita comunicación. “Could you tell me when does the next bus leave?” falla. |
| The train may run at 09:40. | “The train will run at 09:40” convierte una estimación en una promesa. También falla un mensaje incompleto. |

Un mensaje válido para el bus es “The Underground is suspended. We cannot take the train at 9:15 a.m. We will take the bus and expect to arrive at 09:35. We will walk if the bus is full. The train may run at nine forty. When we arrive, we will call the office.”

La tarea califica una secuencia de cláusulas completas con alternativas, contracciones y usos locales. Mide la transmisión de información con requisitos definidos. Otras redacciones coherentes pueden quedar fuera de estos patrones. El mensaje abierto al grupo de estudio no tiene puntaje e incluye una lista de revisión y un modelo para evaluación humana. La grabación, la comparación y el reconocimiento opcional sin conexión apoyan la práctica oral. No acreditan la calidad de la pronunciación, la fluidez, la producción espontánea ni el dominio de un nivel del MCER.

Los ejercicios con minutos usan la hora local en minutos desde la medianoche en [clock-times.ts](../packages/contracts/src/clock-times.ts). En contexto matutino coinciden 09:25, 9:25 a.m. y *nine twenty-five*. *Half past nine* equivale a 09:30, *quarter to ten* a 09:45 y *quarter past ten* a 10:15. Por la tarde, 14:20 coincide con *two twenty p.m.*. Sin período explícito debe existir una sola lectura posible. Fallan los períodos, minutos y unidades incorrectos. Llegada, límite y estimación mantienen sus propias cláusulas. Toronto conserva la evaluación de horas en punto. El curso enseña inglés estadounidense e introduce en contexto Tube/subway, lift/elevator, queue/line, return/round-trip ticket, timetable/schedule, city centre/downtown y coach/intercity bus.

Las 17 tareas evaluadas tienen refuerzo guiado, confirmación independiente y un contexto diferido. Las pruebas comprueban que la guía deja pendiente el error, evalúan un caso nuevo sin ayuda y adelantan el reloj ocho días. Los 23 ejercicios opcionales mantienen la política de 13 rangos y el primer nivel del capítulo. Terminar una misión por sí solo no acredita un acierto independiente.

## Continuidad y audio sin conexión

El inventario y el evento de lectura de origen trasladan `toronto-london-invitation` y `toronto-london-invitation-read` a Londres. Desde el mapa, sin esos datos, aparece el aviso de bienvenida. Guardar `london-paris-invitation` registra `london-paris-invitation-read` una sola vez. París abre la ficha existente. Toronto conserva sus seis pruebas A2, intentos, exposición, primer éxito, hitos y seguimiento a los siete días.

**Un transbordo imprevisto** conserva la ficha, la lección, la respuesta, los ejemplos, las imágenes y `referenceRevision: 6`. Solo cambia Londres en el catálogo v30. Voz 4 admite Core 6, 7 y 8. Conserva las 148 identidades, huellas, alias y archivos MP3 distintos de Voz 3, incluidas las once grabaciones históricas. Se reutilizan los cinco bloques sin generar grabaciones. Los 193 usos funcionan sin conexión, incluidas diez respuestas y doce contextos de escucha designada. [Calidad de audio](PHASE_5D_LONDON_VOICE_QUALITY.json) · [Perfiles y revisión](PHASE_5D_VOICE_VALIDATION.es-419.md) · [Publicación](CHAPTER_PACKS.es-419.md)

Sam y Luz conservan sus perfiles estadounidenses. Ellis, Robin y la estación usan perfiles británicos de Kokoro. La reproducción completa a velocidad normal debe coincidir con el intento, el identificador, la revisión, el contexto y la huella de la grabación. Las cancelaciones, las reproducciones parciales o lentas, el apoyo con transcripción y la voz del sistema no acreditan una escucha independiente. Si se interrumpe la actualización, siguen disponibles tanto 6/2 como 7/3.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v30.json](../apps/mobile/public/chapter-packs/catalog-v30.json) | 7723 | `f4a733d367d6532289eb6086a8064eceb6f3a38851a1693c7bc4b4906cce3e25` |
| [8/london.json](../apps/mobile/public/chapter-packs/8/london.json) | 829014 | `5469bb16cbf47b838a77435a4cb6fc2062c0d276504e8511a8bfa8f0930026d9` |
| [voice/london/4.json](../apps/mobile/public/chapter-packs/voice/london/4.json) | 115276 | `c72cbbdd539a9a253fdd05aa24399e79597225bec95fdcb79d9133775c26bb12` |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

## Reproducción y aceptación

La auditoría curricular cubre 14 pasos de enseñanza, 73 entradas de ejercicios, 23 retos y 506 pruebas de calificación. El registro agrega 704 comprobaciones de respuestas. Las [pruebas del motor](../packages/offline-engine/test/london.test.ts) revisan identidad, estado, errores, variantes horarias y recuperación. [Londres](../tests/e2e/london.spec.ts) cubre la interrupción de la instalación, Estudio directo y ambas rutas sin conexión a 390 × 844. [Toronto](../tests/e2e/toronto.spec.ts) revisa la transición real antes de la prueba A2 y vuelve a Londres después del éxito diferido.

En la ejecución local pasaron las 332 pruebas de Node, incluidos 20 casos de Londres, y las 10 pruebas de voz de Python. Se compilaron los paquetes web y Android. En Core 8 las pruebas de OfflineEngine verifican las dimensiones guardadas, los errores pendientes, el apoyo, los conteos independientes, las dos rutas y la recuperación de borradores y pistas. Las seis pruebas de navegador de Londres cubren las dos actualizaciones interrumpidas, la corrección de hora y andén, las respuestas de Robin, la confirmación y los dos envíos finales. El registro del PR incluye los resultados por commit.

```sh
npm ci
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
node scripts/london-validation.mjs --verify
node scripts/toronto-validation.mjs --verify
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
npm run check
npm test
npm run build:web
npm run build:android
PORT=3000 npm run preview &
npm run test:e2e -- --workers=2
```

El [informe de compilación del borrador #44](https://github.com/togekk39/LingoQuest/pull/44) completa este documento con el SHA final de la rama, los resultados de Node, Python y navegador, las ejecuciones de CI, la prueba nativa de inglés para Android, la firma, el enlace de descarga, el tamaño y el SHA-256 del APK. Estos valores se conocen después del commit. Comparar el SHA de la rama y la huella del catálogo en `build-info.json`. Extraer el APK antes de calcular su huella. El certificado de desarrollo es público. El flujo de Android conserva los archivos por 30 días.

La [página de la línea Central de TfL](https://tfl.gov.uk/tube/route/central/) devolvió HTTP 403 en este entorno. Queda pendiente la verificación externa. La alerta de servicio, los horarios, las obras, los accesos, las restricciones, la oficina y la entrevista son ficticios. No se ofrecen indicaciones en vivo ni importes en GBP. La aceptación independiente aún requiere revisión geográfica y lingüística, escucha humana del ritmo y los nombres, pruebas de transferencia y resultados con estudiantes, además de instalación, audio sin conexión, grabación y recuperación en un dispositivo Android físico.
