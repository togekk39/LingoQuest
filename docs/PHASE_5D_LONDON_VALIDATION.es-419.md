# Fase 5D-4A · Validación de Londres B1

[English](PHASE_5D_LONDON_VALIDATION.md) · [Registro de 167 elementos](PHASE_5D_LONDON_VALIDATION.items.tsv) · [PR en borrador e informe de compilación por commit](https://github.com/togekk39/LingoQuest/pull/44)

Londres es la parada 10 de 20 y la primera aventura B1. Parte de Toronto #43 en `b2bfcb681957e3af0123ce137b51e3142ebb77e1`. Quien juega acompaña a Sam y Luz a un intercambio comunitario de fotografía. Ellis necesita ayuda para llegar a una entrevista cerca de Bank. Robin atiende las llamadas de información. La historia no exige tiempo límite, vidas, una prueba A2 ni una evaluación final B1. La evaluación de B1 corresponde a Tokio.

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

Cada una de las 17 tareas evaluadas tiene un refuerzo guiado, una confirmación independiente y un contexto diferido distintos. Ocho familias de errores cubren hechos, acceso, horas, condiciones de cambio, conectores, orden indirecto, certeza y transmisión incompleta. Las pruebas provocan un error de cada familia, comprueban que la guía deja el error pendiente y resuelven un ejercicio nuevo sin ayuda antes de adelantar ocho días el reloj de prueba. Los 23 ejercicios opcionales siguen la política de 13 rangos y el primer nivel del capítulo. Completar una misión por sí solo no acredita desempeño lingüístico independiente.

## Continuidad y audio sin conexión

El inventario y el evento de lectura de origen trasladan `toronto-london-invitation` y `toronto-london-invitation-read` a Londres. Desde el mapa, sin esos datos, aparece el aviso de bienvenida. Guardar `london-paris-invitation` registra `london-paris-invitation-read` una sola vez. París abre la ficha existente. Toronto conserva sus seis pruebas A2, intentos, exposición, primer éxito, hitos y seguimiento a los siete días.

**Un transbordo imprevisto** conserva la ficha completa, la lección, la respuesta, los ejemplos, las imágenes y `referenceRevision: 6`. Solo cambia Londres en el catálogo v29. Voz 3 admite Core 6 y 7. Mantiene las once identidades de Voz 2, los alias, los bytes y el bloque original. Tres grabaciones de apoyo compartidas y 134 identidades recién verificadas completan 148 MP3 distintos en cinco bloques. Tras eliminar duplicados se agregan 129 archivos MP3. Los 193 usos funcionan sin conexión, incluidas diez respuestas y doce contextos de escucha designada. [Calidad de audio](PHASE_5D_LONDON_VOICE_QUALITY.json) · [Perfiles y revisión](PHASE_5D_VOICE_VALIDATION.es-419.md) · [Publicación](CHAPTER_PACKS.es-419.md)

Sam y Luz conservan sus perfiles estadounidenses. Ellis, Robin y la estación usan perfiles británicos de Kokoro. La reproducción completa a velocidad normal debe coincidir con el intento, el identificador, la revisión, el contexto y la huella de la grabación. Las cancelaciones, las reproducciones parciales o lentas, el apoyo con transcripción y la voz del sistema no acreditan una escucha independiente. Si se interrumpe la actualización, Core 6 y Voz 2 siguen disponibles.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

## Reproducción y aceptación

La auditoría curricular cubre 14 pasos de enseñanza, 70 entradas de ejercicios, 23 retos y 483 pruebas de calificación. El registro agrega 714 comprobaciones de respuestas. Las [pruebas del motor](../packages/offline-engine/test/london.test.ts) revisan identidad, estado, errores, variantes horarias y recuperación. [Londres](../tests/e2e/london.spec.ts) cubre la interrupción de la instalación, Estudio directo y ambas rutas sin conexión a 390 × 844. [Toronto](../tests/e2e/toronto.spec.ts) revisa la transición real antes de la prueba A2 y vuelve a Londres después del éxito diferido.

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
