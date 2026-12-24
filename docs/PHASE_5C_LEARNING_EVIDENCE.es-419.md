# Evidencia de aprendizaje de la fase 5C

[English](PHASE_5C_LEARNING_EVIDENCE.md)

Un evento de evidencia registra un identificador estable de envío, el objetivo canónico y su dimensión, el origen, los identificadores del material y el ejercicio, la versión, el contexto, el formato, la actividad, el resultado cuando corresponde, los apoyos usados, si fue un reintento, si fue autónomo y el momento. Un evento puede describir varios objetivos previstos en el material. Reenviar el mismo identificador conserva el evento original y su efecto. Si se vuelve a usar un ejercicio en menos de 24 horas, queda marcado que la respuesta estuvo disponible. [Modelo y cálculo](../packages/offline-engine/src/learning-evidence.ts)

## Desempeño, retención y transferencia

Cada objetivo y dimensión tiene tres medidas de evidencia. La etapa de desempeño resume la práctica y los aciertos. La retención y la transferencia guardan su propio estado de verificación, cantidad de aciertos y momento de la última verificación. La programación indica cuándo volver a practicar. Un error puede adelantar el repaso mientras se conservan la etapa de desempeño y las verificaciones previas.

| Estado             | Evidencia mínima                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Sin presentar      | Aún falta evidencia que cuente para ese objetivo y dimensión. También es el punto de partida si el dato migrado solo incluye fecha de repaso. |
| Presentado         | Se mostró una actividad de enseñanza prevista en el material.                                                                                 |
| Práctica guiada    | El estudiante respondió con apoyo, intentó una actividad que dio evidencia utilizable o practicó la expresión oral con un modelo visible.     |
| Respuesta autónoma | Una respuesta correcta en la forma objetivo, sin apoyos registrados, en una tarea que puede medir esa dimensión.                              |
| Dominio inicial    | Respuestas correctas en la forma objetivo en dos actividades distintas como mínimo, en esa dimensión.                                         |

| Medida        | Regla de verificación                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retención     | Un acierto autónomo en la forma objetivo con una consigna distinta, al menos 24 horas después del acierto autónomo anterior y tras demostrar el desempeño.                       |
| Transferencia | Un acierto autónomo en la forma objetivo en una tarea de transferencia con una consigna y un contexto nuevos, con al menos un acierto autónomo previo que cumple los requisitos. |

Una persona puede escribir una presentación sin apoyo y, ese mismo día, presentarse con éxito en una tarea diseñada para inscribirse en una foto. La segunda respuesta puede demostrar el desempeño y verificar la transferencia. La retención queda sin verificar hasta que otro acierto posterior cumpla su regla.

La comprensión auditiva, la lectura, la escritura, la expresión oral, el reconocimiento y recuerdo de vocabulario, y la comprensión y producción de gramática tienen registros separados. Por ejemplo, escribir `My name is Ana.` puede aportar evidencia de escritura para `home.introduce`. La expresión oral queda sin verificar hasta que tenga su propia evidencia. Una pregunta evaluada de opción múltiple puede aportar evidencia en la dimensión que mide, como máximo un paso en una primera respuesta correcta. Ver un modelo, leer una escena, elegir diálogos preparados, completar una misión y ganar una recompensa son actividades de exposición o de avance. [Relación de objetivos](PHASE_5C_LEARNING_ARCHITECTURE.es-419.md)

## Evaluación y apoyos

| Resultado            | Efecto sobre la evidencia                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `target`             | La respuesta cumple con la forma objetivo. Los apoyos o las repeticiones pueden hacer que cuente como práctica guiada. |
| `communication_only` | La idea se entiende. Se registra un éxito de comunicación y se conserva la forma objetivo para el repaso.              |
| `incorrect`          | El intento puede adelantar el repaso y registrar un error específico. Se conserva el historial previo verificado.      |
| `ungradable`         | La evidencia registra la actividad que se intentó. Aún falta una evaluación justa de la habilidad.                     |

Las pistas, traducciones, transcripciones, modelos, apoyos, palabras para ordenar y reintentos influyen en la autonomía. El cálculo también comprueba si una práctica reciente ya mostró la respuesta a la misma consigna. En una presentación, se puede registrar el resultado de inglés por separado de una discrepancia con el nombre confirmado por el estudiante. El diagnóstico toma una muestra del punto de partida del estudiante para recomendarle una ruta. El cálculo de dominio deja la evidencia diagnóstica fuera de las tres medidas. Las partidas repetidas de desafíos conservan su historial. Cada ejercicio de desafío da crédito de respuesta autónoma como máximo una vez por objetivo y dimensión. [Evaluación compartida](../packages/contracts/src/answer-grading.ts) · [Reglas de repaso](PHASE_5C_ADAPTIVE_REVIEW.es-419.md)

## Práctica oral

Android permite grabar una frase en el dispositivo para escucharla y compararla. El servicio opcional de voz de Android o del navegador devuelve las palabras reconocidas. La app compara esas palabras con el ejemplo visible o con el criterio previsto para la presentación. El registro distingue el resultado sobre el contenido reconocido de la existencia de una grabación. El texto y el audio quedan fuera del registro. La interfaz muestra la transcripción y los comentarios sobre el contenido por separado de la reproducción. La calidad de la pronunciación y la comunicación espontánea quedan sin verificar y requieren una evaluación adecuada. [Interfaz oral](../apps/mobile/src/features/SpeakingPractice.tsx) · [Evidencia oral local](../packages/offline-engine/src/speech-learning.ts)

## Alcance de una respuesta y una salida

Usa `answerEvidence` cuando las alternativas correctas demuestren objetivos distintos. Limita `communication_only` a comunicación escrita si el objetivo requiere ambas estructuras. El error gramatical sigue pendiente hasta una demostración independiente en otro caso. Al ajustar objetivos sin sustento conserva intento, fecha, material, resultado original y `previousIdentity`. Registra exposición, primer éxito, reevaluación con otra versión y retención diferida aparte de los ensayos. Repetir una tarea expuesta no acredita independencia. [Ejemplos de Toronto](PHASE_5D_TORONTO_VALIDATION.es-419.md)

## Evidencia de una tarea mixta

Evalúa por separado los hechos, la forma solicitada y el resultado comunicativo. Usa combinaciones compartidas de palabras y estructuras enseñadas según su contexto. Compara la respuesta completa con la ruta guardada. Un error de forma comprobado afecta el objetivo gramatical correspondiente. Un dato equivocado afecta la dimensión pertinente de la tarea. Ninguno acredita la tarea completa. Si se comprueban ambos, registra solo hallazgos respaldados. El evento actual admite un solo error y prioriza una corrección de forma demostrable. Si el mensaje no se reconoce, solicita una aclaración sin asignar un diagnóstico.

Usa el mismo mecanismo para seleccionar objetivos en respuestas comunes, repasos y viajes. Distingue la comunicación escrita de la producción independiente. Por ejemplo, preguntar qué salida usar cumple una función útil sin demostrar el orden del sujeto y el verbo conjugado en una interrogativa indirecta. Comprueba el resultado efectivo guardado y la respuesta visible.

Para una revisión inmutable, corrige únicamente contextos recuperables con huella de envío, actividad, material, versión y resultado coincidentes. Conserva el intento y el resultado original. Guarda los objetivos anteriores y los campos diagnósticos modificados en `previousIdentity`. Retira las cargas refutadas sin otorgar aciertos independientes. Comprueba que repetir la migración e importar la copia sean operaciones idempotentes. Conserva el historial ambiguo para una nueva confirmación.

## Evidencia de respuestas equivalentes y formas no demostradas

En todos los capítulos posteriores de B1 y B2, aplica la **equivalencia semántica** al evaluar. Dos componentes revisados en distinto orden reciben los mismos objetivos y resultados cuando conservan sus hechos, referentes, función y sentido. Aplica los mismos criterios de independencia en ambos órdenes. Guarda las palabras que escribió el estudiante. El orden por sí solo nunca debe aumentar el contador de errores.

**No demostrar una forma no es un error gramatical.** Una oración válida como *Artists work with wood* puede aportar evidencia de escritura mediante `communication_only`. No aporta el objetivo `grammar_production`. Conserva el dominio gramatical adquirido, los errores pendientes y el apoyo recibido. Exige un defecto observable para diagnosticar un error de orden o flexión. *Artists who they work with wood* sí aporta esa evidencia. Mantén las respuestas inciertas como `ungradable`. Si la reconstrucción demuestra que un diagnóstico anterior era falso, conserva el resultado original y su identidad previa sin conceder aciertos retroactivos.

## El Cairo, instrucciones en orden y evidencia histórica

El núcleo 8 conserva `pattern.cairo.sequence` para transmitir dos acciones en orden con *tell*. El núcleo 7 ya acreditaba acciones coordinadas y paráfrasis cronológicas. Ambas demuestran la habilidad general. Un acierto guardado no identifica qué conector específico puede usar la persona sin apoyo. No se necesita migrar, volver a calificar ni crear aciertos. Conserva el material original, el contexto, las ayudas y la respuesta. Exige una nueva producción independiente para acreditar una forma más específica en el futuro. Se mantienen las protecciones de Estambul.

Una ruta, un destinatario, un orden o una prohibición incorrectos afectan solo la escritura. Un error comprobado de infinitivo o concordancia afecta solo la gramática. Un infinitivo separado puede comunicar sin resolver la forma convencional pendiente. La práctica guiada apoya una corrección específica. La confirmación independiente usa otra tarea. Consulta los [registros de antes y después](PHASE_5D_CAIRO_VALIDATION.corrections.tsv).
