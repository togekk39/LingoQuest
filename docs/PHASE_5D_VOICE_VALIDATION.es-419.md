# Validación de voz de la fase 5D

[English](PHASE_5D_VOICE_VALIDATION.md)

Usa el [TSV por requisito](PHASE_5D_VOICE_COVERAGE.tsv) y el [resumen JSON](PHASE_5D_VOICE_COVERAGE.json) para revisar la cobertura. Cada requisito corresponde a un punto donde el estudiante puede usar la voz e incluye el hablante, el uso y la respuesta verificable que depende del estado. El recuento de archivos describe el tamaño y el origen de los recursos. Para aceptar la fase deben estar disponibles todos los audios necesarios, reproducirse desde la app habitual, pasar la revisión de calidad y funcionar sin conexión en un dispositivo.

## Integración y punto de partida

El PR [#38](https://github.com/togekk39/LingoQuest/pull/38) se integró en `7365271b41b9f544cba0f24e46e3147fa3df9953`. El PR [#37](https://github.com/togekk39/LingoQuest/pull/37) se integró después en `a18d66323b09fb97077e1affc4e4990782f02261`, el punto de partida de este trabajo. El catálogo v16 ya combina Lisboa revisión 21 con las cinco actualizaciones de voz de la revisión 20. El material base incluye los ID de vocabulario corregidos, el escenario de planificación, la separación entre Historia y Aprender y el refuerzo específico.

La vista previa del PR #37 en `8c10e59` tenía su propio catálogo v15 con contenido de Lisboa y estaba fijada a un commit. El catálogo v15 en main venía del PR #38 y conservaba la tarjeta anterior de Lisboa. El catálogo v16 en main sirve Lisboa revisión 21. GitHub registra `v2.1.0` y `v1.0.0` como versiones estables de la app. Los APK de desarrollo siguen pudiendo leer sus respectivos catálogos históricos en sus commits fijados. El catálogo v17 usa capítulos base de revisión 22 y manifiestos de voz de revisión 1 para las seis aventuras. Las otras 14 entradas conservan su contenido de v16. [Versiones estables](https://github.com/togekk39/LingoQuest/releases) · [Paquetes de capítulos](CHAPTER_PACKS.es-419.md)

Las filas iniciales de v16 describen las claves de audio integradas y el tamaño del paquete. Varias claves pueden apuntar a la misma grabación. La columna de personajes indica las claves de respuestas de Piper añadidas recientemente. El resto incluye Flite, grabaciones preparadas para el curso y otros clips ya empaquetados. La app inicial priorizaba la voz del sistema en algunos puntos de Historia y Aprender, incluso con grabaciones disponibles.

| Capítulo                    | Revisión | Bytes del paquete | Claves de audio integradas | Claves de respuesta de Piper |
| --------------------------- | -------: | ----------------: | -------------------------: | ---------------------------: |
| Mi lugar de origen (`home`) |       20 |         8,175,382 |                        341 |                            1 |
| Ciudad de México (`mexico`) |       20 |         4,475,580 |                        298 |                            7 |
| Cartagena (`colombia`)      |       20 |         6,533,072 |                        518 |                          281 |
| Cusco (`peru`)              |       20 |         3,830,612 |                        208 |                           28 |
| Salvador (`brazil`)         |       20 |         5,235,758 |                        416 |                          127 |
| Lisboa (`chile`)            |       21 |         4,631,019 |                        216 |                            0 |

La auditoría informa por separado de la existencia de un recurso, la disponibilidad de una grabación neuronal, su disponibilidad en los puntos de reproducción habituales, las respuestas dinámicas admitidas y los recursos que se pueden reproducir sin voz del sistema. Revisa las filas pendientes por capítulo y uso antes de aceptar la cobertura. Distingue las grabaciones de compatibilidad de las voces candidatas finales al leer los resultados. [Audio histórico de personajes](PHASE_5D_NPC_VOICE.es-419.md) · [Arquitectura de voz](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.es-419.md)

## Auditoría histórica del catálogo v17

El inventario estático incluye las 20 tarjetas de viaje publicadas, 32 lecciones de Aprender, Historia de los RPG, Repaso, la prueba de orientación y Pronunciación. Excluye las actividades de solo texto y el texto libre del estudiante. Los escenarios de equipo y planificación usan sus evaluadores reales sobre casos admitidos y acotados. Las 285 respuestas de equipo observadas siguen pendientes de aceptación en la app habitual.

| Medida de requisitos                                                            |      Base v16 |    Actual v17 |
| ------------------------------------------------------------------------------- | ------------: | ------------: |
| Seis capítulos RPG con recurso empaquetado                                      | 3,795 / 3,897 | 3,795 / 3,897 |
| Seis capítulos RPG con audio neuronal identificado                              |   653 / 3,897 |   653 / 3,897 |
| Seis capítulos RPG con audio neuronal del perfil asignado                       |     0 / 3,897 |     0 / 3,897 |
| Seis capítulos RPG en el recorrido con audio empaquetado y sin voz del sistema  | 2,713 / 3,897 | 3,795 / 3,897 |
| Respuestas dinámicas admitidas con audio                                        |     695 / 745 |     695 / 745 |
| Escucha formal con la grabación exacta en el recorrido de reproducción          |     277 / 284 |     284 / 284 |
| Inventario completo en el recorrido con audio empaquetado y sin voz del sistema | 3,072 / 4,386 | 4,284 / 4,386 |

Las 102 filas pendientes incluyen 40 ejercicios de pronunciación y 12 diálogos de misiones del curso original en Mi lugar de origen, y 50 combinaciones dinámicas de hablante y texto en Lisboa. Resuelve estos faltantes antes de aceptar el audio sin conexión como completo. El audio neuronal migrado contribuye a la disponibilidad de los recursos. Los perfiles de personajes candidatos y sus muestras están pendientes de aprobación y se conservan aparte del catálogo migrado. [Cobertura por actividad](PHASE_5D_VOICE_COVERAGE.tsv) · [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json)

## Tamaños de recursos del catálogo v17

| Capítulo           | Bytes del capítulo base | Bytes del manifiesto | Bytes de MP3 | MP3 distintos por paquete |
| ------------------ | ----------------------: | -------------------: | -----------: | ------------------------: |
| Mi lugar de origen |               5,446,887 |              231,010 |    1,968,508 |                       326 |
| Ciudad de México   |               1,145,689 |              173,194 |    2,479,576 |                       296 |
| Cartagena          |               1,464,611 |              309,146 |    3,780,196 |                       517 |
| Cusco              |               1,572,103 |              126,524 |    1,687,352 |                       208 |
| Salvador           |               1,491,635 |              244,824 |    2,768,134 |                       413 |
| Lisboa             |               1,463,043 |              132,557 |    2,369,208 |                       216 |

La migración a v17 copia los bytes de los audios publicados en archivos independientes. Los seis paquetes contienen 1,760 MP3 distintos que suman 13,873,129 bytes. Guardar los archivos de cada paquete por separado ocuparía 15,052,974 bytes de audio. La migración agrega cero grabaciones didácticas sintetizadas nuevas. La revisión base 22 conserva en `voicePack.materialRevision` el valor anterior, 20 o 21, para que avance la entrega de audio mientras la evidencia existente y los requisitos de los desafíos siguen usando la misma versión formal. [Catálogo v17](../apps/mobile/public/chapter-packs/catalog-v17.json)

## Pruebas iniciales y publicación de v17

Ejecuta este conjunto sobre la revisión candidata y registra el commit y los resultados observados. El comando de integridad comprueba el inventario y los audios. El comando estricto comprueba también la cobertura. Una ejecución de un PR anterior valida esa revisión anterior.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run check
npm test
npm run build:web
npm run build:android
npm run build:apk
npm run test:e2e
```

Usa `npm run --silent voices:audit -- --requirements` para exportar los requisitos estructurados para la preparación de perfiles y audio.

Inicia `npm run preview` antes de Playwright y usa el origen predeterminado en localhost o el `E2E_BASE_URL` configurado. Registra los enlaces de Push CI, Pull Request CI y Android APK para los mismos cambios, la verificación de la firma y el SHA-256 del APK, y si el APK consulta el catálogo v17 y los audios correspondientes. Los perfiles candidatos y las muestras tienen su propio registro de revisión y publicación. [Recursos de voz de terceros](THIRD_PARTY_VOICE_RESOURCES.es-419.md)

La migración se reprodujo desde v16 y coincidió con los bytes del catálogo v17 entregado. Pasaron las verificaciones de currículo, publicación del curso, paquetes de capítulos, tipos, lint e integridad de voz. Pasaron 57 pruebas específicas de repaso, avance de escenarios, evidencia de aprendizaje y requisitos de desafíos. La verificación de voz comprobó los bytes de los 284 requisitos de escucha formal. La verificación estricta señaló las metas pendientes de audio y perfiles que se indican arriba.

Se completaron las exportaciones de Expo para Web y Android. La preparación nativa del APK comprobó la configuración independiente, el ajuste de respaldo sin conexión y el certificado de vista previa fijado. Las [comprobaciones de GitHub Actions](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-unified-voice) del commit registran las pruebas completas y el APK firmado cuando la compilación termina correctamente.

## Revisión de voces candidatas

La comparación usa Kokoro v1.0 para las voces provisionales de EE. UU. y Reino Unido y la narración estadounidense, y el modelo publicado Piper LJSpeech medio como referencia. Kokoro ofrece varias voces de un mismo acento en un flujo de generación sin conexión con versiones fijadas. Compara cada pista con las mismas frases de diálogo y enseñanza. Confirma las voces de los personajes y de la enseñanza mediante escuchas y completa la revisión de fuentes antes de usar los perfiles en todo el currículo. [Escuchar la comparación](THIRD_PARTY_VOICE_RESOURCES.es-419.md) · [Registro de perfiles candidatos](../content/voice/profiles.v1.json)

## Aceptación auditiva y en dispositivos

| Área                     | Observaciones que se deben registrar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fuente y hablante        | Reproduce líneas fijas de Historia, respuestas a la presentación en Mi lugar de origen, vocabulario y gramática de Aprender, Repaso, Pronunciación, la prueba de orientación y los desafíos sin voz del sistema. Repite con la voz del sistema activada y comprueba la fuente real. Compara a Sam y Luz entre capítulos y entre líneas fijas y respuestas. Compara las mismas frases con distintos hablantes y con voces candidatas de EE. UU. y Reino Unido.                                                                                                        |
| Respuestas de escenarios | Comprueba el pedido actual, las cantidades, a quién corresponde cada plato, los ingredientes añadidos o retirados, las sustituciones y la cuenta final en Cartagena. Prueba el conocimiento y las dudas de testigos en Cusco y el reparto, disponibilidad, capacidad, avance y finalización de tareas en Salvador. Prueba los horarios confirmados y sin confirmar, las respuestas de disponibilidad, los lugares alternativos, los ofrecimientos y los avisos en Lisboa. Usa el estado real y comprueba toda la secuencia después de editar una respuesta anterior. |
| Evidencia de escucha     | Reproduce completo el audio exacto aprobado y envía una respuesta autónoma. Repite si falta el audio, se interrumpe o falla la reproducción, se consulta la transcripción, se usa una pista o se solicita una voz alternativa. Revisa la evidencia que genera cada caso. Tras instalar y retirar un paquete de voz, revisa la evidencia archivada, los requisitos de desafíos y los respaldos.                                                                                                                                                                       |
| Calidad de audio         | Escucha cada candidato con los mismos enunciados. Revisa los nombres de las letras, valores numéricos y horarios, nombres de personas y lugares, contracciones, `can` y `can't`, y las tres terminaciones regulares de `-ed`. Revisa volumen, silencios, saturación, encadenamiento y comprensión a velocidad normal y lenta. Registra la persona que revisó, el perfil, la muestra y la evaluación.                                                                                                                                                                 |
| Android físico           | Completa desde Mi lugar de origen hasta Lisboa con las descargas instaladas y sin voz del sistema en inglés. Reinicia en modo avión. Prueba la cancelación o corrupción de una transferencia, el reintento, la conservación de la versión compatible anterior y el retiro de un capítulo mientras otro usa audio compartido. Comprueba la cancelación al navegar, al pasar a segundo plano y al empezar a grabar, y luego reproduce el audio de otro personaje.                                                                                                      |
| Integración              | Prueba con una instalación y un respaldo anteriores, el material de Lisboa revisión 21 y la continuación desde un punto guardado, las respuestas dinámicas de las primeras cinco aventuras y los 20 capítulos y 83 objetivos canónicos. Comprueba que Miami siga abriendo la tarjeta existente.                                                                                                                                                                                                                                                                      |

La elección humana de las voces, la revisión de lengua y pronunciación y la aceptación en Android físico se registran por separado. La publicación de las voces en todo el material queda pendiente hasta aprobar las de cada papel y las muestras didácticas clave. [Estándar de capítulos](PHASE_5D_CHAPTER_STANDARD.es-419.md)

## Lote de producción y lectura de los informes

La aprobación del 4 de diciembre de 2026 abarca las cinco muestras de Kokoro y la selección general de voces para el lote de personajes. El registro indica la variedad, el ID de la voz, la velocidad de generación y el alcance para cada personaje. El lote usa Kokoro-82M 1.0 INT8 y los estilos fijados. Piper sigue como referencia histórica.

El informe de calidad enumera el inglés normalizado, los fonemas, la duración decodificada, el pico y nivel RMS en dBFS, la frecuencia de muestreo, las sumas y el estado de revisión. Las comprobaciones verifican señal audible, formato, duración y saturación. Los heterónimos aislados usan contextos de pronunciación explícitos. La aprobación de una voz y una comprobación automatizada mantienen pendiente la revisión auditiva de cada archivo.

Las 284 apariciones de escucha formal histórica conservan sus sumas de audio. Las excepciones del informe de calidad incluyen capítulo, actividad, fuente, grabación asignada y suma. Una evaluación nueva requeriría una grabación, identidad y suma revisadas por separado. El informe cuenta los audios exactos al medir la reproducción empaquetada e informa por separado la cobertura de Kokoro y la de producción o excepción histórica. Esta última corresponde a la meta aplicable. [Catálogo v18](../apps/mobile/public/chapter-packs/catalog-v18.json) · [Calidad y excepciones](PHASE_5D_VOICE_QUALITY.json) · [Perfiles de voz](../content/voice/profiles.v1.json)

### Regresiones en el navegador

| Recorrido               | Comprobación                                                                                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Progreso de la fase 5C  | La escucha guiada explica el estado de práctica. El registro verifica que escribir o reproducir un diálogo deje intacta la evidencia de escucha independiente.                                        |
| Salvador                | Avanza una vez que se muestra el paso de vocabulario esperado. Recorre la experiencia habitual del equipo y la descarga del capítulo dentro del límite de 360 segundos.                               |
| Brasil con catálogo v10 | Empieza con la escucha integrada original. Confirma que el envío se habilita al terminar el audio y verifica que la evidencia guiada persista después de actualizar.                                  |
| Reconocimiento          | Inicia sin reproducción activa, libera una referencia en reproducción antes de iniciar el reconocimiento, provoca un fallo al pausar y confirma que el error al preparar el audio permite reintentar. |
| Lugar de origen         | Completa la selección de origen y la entrada a la historia tras la inicialización del primer capítulo. Deja que el capítulo termine de descargar y guardar antes de desconectar el navegador.         |

Revisa el primer uso de Mi lugar de origen, el reemplazo del pedido y la cuenta final de Cartagena, y las respuestas de planificación de Lisboa a ambas velocidades. En Android físico, prueba el inicio sin voz del sistema en inglés, la reproducción en modo avión después de reiniciar, la grabación tras un audio activo y las interrupciones desde Mi lugar de origen hasta Lisboa. Los resultados del navegador, la compilación de Android, la revisión auditiva y las pruebas en dispositivos físicos se registran por separado.

## Cobertura de producción de v18

El inventario cubre 4 676 apariciones, incluidas 4 113 en las seis aventuras y 745 respuestas dinámicas. Las 4 392 apariciones de producción de Kokoro usan 2 340 MP3 distintos. Las 284 apariciones de escucha histórica conservan su grabación exacta. Se agregaron 290 ubicaciones de ejemplos de vocabulario de Aprender que ya existían en el currículo.

Los 2 786 MP3 distintos de los 20 manifiestos ocupan 28 427 440 bytes en total. En Mi lugar de origen, los 562 archivos se entregan en 4 solicitudes de bloque. La revisión 1 usaba hasta 326 solicitudes de MP3 al descargar desde cero. El registro por capítulo incluye el total de la descarga en frío y el tamaño del paquete de voz. [Datos por capítulo](PHASE_5D_VOICE_COVERAGE.json)

### Muestras de las grabaciones distribuidas

- Mi lugar de origen · Sam · Hi! My name is Sam. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1b6eb39459ac72413088c27d0c2bebbd028d3cedfdcefb5b22431087f4dcc673.mp3)
- Mi lugar de origen · Luz · Hello! I’m Luz. Welcome! [MP3](../apps/mobile/public/chapter-packs/voice/assets/87ab11fbe938f01b5dfc43d6badd2fba007c218199405541fbaa0be62884fe2f.mp3)
- Mi lugar de origen · Luz · Nice to meet you, too! [MP3](../apps/mobile/public/chapter-packs/voice/assets/a90cf9f1642855274f56f7369cf96b5105b92bf8a68a7f75bc0dc2aca48ac4e7.mp3)
- Mi lugar de origen · narración · The ship is near the sheep. [MP3](../apps/mobile/public/chapter-packs/voice/assets/e940ab6de41d5ffa52f1707f9af6f9224863961dc9748f4e843f34ae26fc16f2.mp3)
- Cartagena · resumen del pedido de Alba · And a bottle of water. [MP3](../apps/mobile/public/chapter-packs/voice/assets/2e494142c2e313a7ec479735711f2810e4364d5acbeb1007a407f6a1df08765c.mp3)
- Cartagena · la cuenta de Alba · Your total is COP 31,000. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1d3de1faa12f83e4875f7ceb359ba972349485fa68c6dd5d9a6ee77074ca3af0.mp3)
- Lisboa · respuesta de Inês a una propuesta · That works for us. I can check the venue. [MP3](../apps/mobile/public/chapter-packs/voice/assets/f21d2927c01c1409ebc0ee704adad5a66c7a7b7cf528b3d91a3569fdf2d85a43.mp3)

El catálogo v19 fija la revisión 3 del paquete de voz de Mi lugar de origen. Los dos saludos de Luz usan la nueva grabación de `af_bella`, con una /t/ final audible en «meet». La prueba de reproducción comprueba el MP3 exacto en ambos diálogos sin conexión. [Catálogo v19](../apps/mobile/public/chapter-packs/catalog-v19.json) · [Manifiesto de Mi lugar de origen](../apps/mobile/public/chapter-packs/voice/home/3.json)

## Auditoría de reproducción del catálogo v20

El ejercicio del número del bus de Mi lugar de origen reproducía un MP3 histórico. El botón «I am» de Luz reproducía una voz de narración de Kokoro. El catálogo v20 asigna al ejercicio una grabación versionada de Sam y usa la voz de Luz para el vocabulario que ella presenta. El manual de gramática usa la voz de la persona indicada para audios individuales y secuencias. El inventario ahora incluye las tres muestras de Configuración y 85 ejemplos de los cursos que las tarjetas de capítulo ya ofrecían para escuchar.

Dieciocho actividades de escucha de Mi lugar de origen seleccionan grabaciones versionadas de Sam o Luz por actividad y frase. Las 284 grabaciones de escucha originales conservan sus alias históricos y sus sumas de verificación. El inventario de cobertura registra el audio activo y el informe de calidad registra el original. El texto, las respuestas y la evidencia de aprendizaje mantienen sus revisiones de material.

Las pruebas del navegador verifican las sumas del audio reproducido para el número del bus, «I am» de Luz y un ejemplo de una tarjeta de capítulo, con la preferencia de voz del dispositivo habilitada y el navegador sin conexión. También comprueban que el motor de voz del dispositivo reciba cero llamadas. Quedan pendientes la reproducción en un Android físico y la revisión auditiva individual. [Catálogo v20](../apps/mobile/public/chapter-packs/catalog-v20.json) · [Inventario de cobertura](PHASE_5D_VOICE_COVERAGE.tsv) · [Calidad de grabaciones y sumas históricas](PHASE_5D_VOICE_QUALITY.json)

## Fase 5D-Voice D · Catálogo v20

La base actual es el catálogo v20 con la revisión 4 del paquete de voz de Mi lugar de origen. El inventario estricto cubre 4,764 entradas y 745 respuestas acotadas de personajes. Las 284 apariciones originales de escucha conservan sus sumas exactas. El control usa la grabación instalada y el perfil aprobado.

En 390 px, el control compacto abre cinco opciones y se cierra al seleccionar. La selección local se aplica a todas las palabras, ejemplos y secuencias de la actividad. Al cambiar de actividad o guardar la configuración de voz, se restablece la velocidad guardada. Cambiar la velocidad durante un audio ajustable cancela la reproducción y vuelve a iniciar la grabación. La escala de reparación en Historia es 1.25 → 0.90, 1.00 o 0.90 → 0.75 y 0.75 o 0.60 → 0.60.

Al iniciar la reproducción con ayuda, la respuesta queda marcada como guiada. Si se cancela, solo las reproducciones anteriores que terminaron cuentan como evidencia de escucha para esa misma pregunta.

Las pruebas en Chromium observan la velocidad real del medio, la configuración de tono, la cancelación y la preferencia guardada. Verifican una respuesta con ayuda después de escuchar a 0.60×, sin crédito independiente, y una escucha independiente a 1.00×. En una prueba separada, Chromium reprodujo un MP3 de 24 segundos a 0.60× en 46.8 segundos de tiempo real, incluidos el inicio y la carga del navegador sin interfaz. La prueba del reproductor nativo simula los 40 segundos de reproducción esperados y confirma que un audio detenido se pausa al vencer el plazo. La verificación de sumas y las pruebas de evidencia se ejecutan junto con las regresiones del currículo y los desafíos.

[Control de velocidad en Historia](screenshots/phase-5d-d-speed-control.jpg) · [Escucha con ayuda](screenshots/phase-5d-d-supported-listening.jpg) · [Escucha independiente](screenshots/phase-5d-d-independent-listening.jpg)

### Automatización registrada

Los resultados de Chromium indicados arriba provienen de reproducciones reales en el navegador. La prueba comprobó el ajuste de corrección de tono del elemento de audio, la preferencia guardada, el final de la reproducción, la cancelación y la evidencia de aprendizaje. La prueba nativa ejercitó el reproductor con un reloj simulado. La simulación del reproductor y la compilación de Android cubren el funcionamiento del software en sus propios entornos. Quedan pendientes el sonido de las grabaciones y su comportamiento en dispositivos Android físicos.

### Seguimiento de la confirmación de escucha

En la versión de referencia `08b7bee`, Chromium terminó de reproducir el audio del boleto a 1.00×, inició una reproducción con ayuda a 0.75× y la canceló antes del final. La respuesta siguió siendo guiada. La prueba detectó que el evento de respuesta carecía de un campo `assistedListening` separado, aunque la reproducción completa registrada provenía del audio anterior a velocidad normal.

La nueva constancia de reproducción vincula el capítulo, la actividad y la frase solicitados con el ID, la revisión de voz y el SHA-256 de la grabación completada y con la solicitud activa. Se aplica a Historia y Aprender, Repaso rápido, las preguntas de las tarjetas de capítulo y la prueba inicial de Mi lugar de origen. La escucha de las tarjetas sigue siendo guiada y la ruta general de ejercicios no puede calificar una pregunta de escucha de Mi lugar de origen. La evidencia ya calificada sigue vigente. En la misma instalación, una pregunta en curso conserva la reproducción verificada al reiniciar si aún corresponde a la grabación asignada. Las constancias anteriores o incompatibles y las de preguntas en curso recuperadas de un respaldo portable requieren volver a reproducir el audio. El borrador y los apoyos usados de forma explícita se conservan.

La regresión del navegador pasó en la compilación web corregida. Detectó las dos grabaciones asignadas, confirmó que abrir el menú de ayuda dejó intacto el intento y observó que cancelar una reproducción lenta conservó solo la reproducción anterior. La respuesta del boleto fue asistida. La grabación distinta del número de asiento terminó a 1.00× y la respuesta sin ayuda cerró la confirmación pendiente. Pasaron las 17 pruebas específicas del motor sin conexión sobre el contrato de reproducción, la compatibilidad y la evidencia de repaso. También terminaron las exportaciones de Expo para Web y Android. Consulta el PR #39 para ver el CI y el APK del mismo commit. [Pull request de aceptación](https://github.com/togekk39/LingoQuest/pull/39)

```sh
npm run test:e2e -- tests/e2e/home-foundation.spec.ts -g 'cancelled listening help still requires a different independent recording'
npx tsx --test packages/offline-engine/test/formal-listening.test.ts packages/offline-engine/test/learning-evidence.test.ts
```

### Refuerzo y confirmación de escucha

Una respuesta de escucha incorrecta puede dejar un error pendiente de corregir. Una respuesta correcta tras escuchar más despacio o con otro apoyo también puede dejar pendiente la confirmación de escucha. Cuando ambas están pendientes, la selección y la evaluación del ejercicio de seguimiento deben cumplir los dos requisitos. El ejercicio de seguimiento debe abordar el error original, usar una actividad distinta de los intentos incorrecto y guiado y ofrecer una situación distinta de la del refuerzo guiado. La escucha independiente exige terminar sin ayuda la grabación asignada a 1.00× y responder correctamente para la misma habilidad. La actividad, el contexto, el texto hablado normalizado, el ID de la grabación y su SHA-256 deben diferir de cada intento guiado pertinente. Una grabación del mismo texto hablado sigue sin cumplir el requisito aunque cambien la voz o los bytes del audio.

Para la habilidad de escucha `lex.letter.e` de Mi lugar de origen, completa la enseñanza del alfabeto y sal antes del ejercicio de Aprender. Abre el repaso de escucha de E en **Mis habilidades** y reproduce `foundation-bank-letter-e-listen` a 1.00×. Elige `a` para reproducir el error. Vuelve a abrir la misma habilidad para llegar a `foundation-bank-letter-e-support`. Usa **Practicar con ayuda** a 0.75× y responde `E` al terminar el audio. La siguiente pregunta publicada de refuerzo, `foundation-bank-letter-e-confirm`, vuelve a decir «E». El navegador reprodujo la confirmación inservible en `ac1cac6`. Una prueba del motor también aísla la regla del texto al asignar, dentro de la prueba, otro ID y otra suma a las mismas palabras. El ejercicio guiado sigue disponible cuando un nuevo error requiere apoyo.

Si no hay una confirmación válida, **Comprobación pendiente** explica la espera hasta que haya otra situación de escucha. **Ver comprobación pendiente** abre el estado desde la lista de habilidades. El repaso general mantiene disponibles las otras actividades. Al retomar o antes de aplicar un envío, se comprueba la confirmación guardada con la actividad, la habilidad, el refuerzo y la grabación vigentes. Un reemplazo comienza con un identificador de intento nuevo y la respuesta en blanco. La pantalla de espera bloquea los envíos de escucha y de respuesta. Se conservan la evidencia previa, el error y el refuerzo guiado.

El recorrido web corregido llegó al estado de espera, volvió a abrirlo tras recargar sin conexión y encontró otro ejercicio en Repaso rápido general. Las pruebas específicas del motor recorrieron la E del material publicado, los envíos de intentos anteriores, la selección de un reemplazo válido y la confirmación con otra grabación verificada. La respuesta independiente válida cerró solo las obligaciones correspondientes. Consulta el pull request para ver el CI y el APK del mismo commit. [Pull request de aceptación](https://github.com/togekk39/LingoQuest/pull/39)

```sh
npx tsx --test packages/offline-engine/test/listening-remediation.test.ts packages/offline-engine/test/learning-evidence.test.ts
npm run test:e2e -- tests/e2e/home-foundation.spec.ts -g 'an assisted letter review waits for another recording without blocking other reviews'
```

### Aceptación en Android físico · Pendiente

Registra el modelo del dispositivo, la versión de Android, el commit del APK, el catálogo, las revisiones instaladas de los paquetes de voz y la salida de audio. Instala los paquetes que vas a probar con conexión y espera a que terminen todas las descargas. En **Configuración → Voces de LingoQuest**, guarda 1.00× como velocidad predeterminada y desactiva **Permitir voz del sistema como respaldo**. Usa un dispositivo o perfil de prueba sin voz del sistema en inglés que funcione sin conexión. Registra la fuente cuando la app la muestre. Usa la misma salida de audio y el mismo volumen al comparar velocidades.

| Comprobación                                      | Pasos                                                                                                                                                                                                                                                                                                                                                                             | Resultado esperado                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sam y Luz a ambas velocidades lentas              | En Historia de Mi lugar de origen, reproduce «Hi! My name is Sam.» de Sam y «Hello! I’m Luz. Welcome!» de Luz a 1.00×, 0.75× y 0.60×. Repite también «Nice to meet you, too!» de Luz a esas velocidades.                                                                                                                                                                          | Cada voz se reconoce como la misma persona a todas las velocidades, con tono estable, palabras claras y sin vibración, saltos, saturación ni finales cortados. Escucha la /t/ final de «meet» y la primera y última palabra de cada clip.                                                                                                                                                                                                                                     |
| Pronunciación a velocidades lentas                | Usa Pronunciación de Mi lugar de origen para «The ship is near the sheep» y la práctica de alfabeto para A–Z a 1.00× como referencia. Compara `can` y `can't` en Salvador, `read` en presente en Ciudad de México y terminaciones regulares `-ed` en Cusco. Repite a 0.75× y 0.60×.                                                                                               | Siguen siendo claros el contraste vocálico, los nombres y el orden de las letras, la negación, la pronunciación /riːd/ de `read` en presente y las terminaciones /t/, /d/ y /ɪd/. Se oyen la sílaba tónica y las consonantes en los límites de palabra. Registra la frase y la velocidad de cualquier problema.                                                                                                                                                               |
| Audio largo y secuencia                           | Abre la tarjeta de Ciudad del Cabo desde **Mapa**, selecciona 0.60×, pulsa **Ver un modelo** y reproduce el ejemplo que empieza con «Amara’s video shows the ferry next to the dock.». Cronometra desde el primer sonido hasta el final. Cambia un pedido en Cartagena y reproduce todo el resumen actualizado. Reproduce también una respuesta de planificación de Lisboa.       | El audio de Ciudad del Cabo llega a su última palabra y dura unos 29 segundos a partir de un archivo de 17.328 segundos, sin contar la espera inicial. El resumen incluye el pedido actualizado con la voz del personaje correcto, en orden y a la velocidad seleccionada. Lisboa reproduce la respuesta que corresponde al plan actual.                                                                                                                                      |
| Cancelar, repetir y cambiar                       | Durante un audio largo, pasa de 1.00× a 0.60×. Usa **Detener el mensaje** en una actividad de escucha y vuelve a reproducirla. Durante una secuencia de Cartagena, sal de la actividad o cambia de personaje. En Mi lugar de origen usa **Pedir ayuda en inglés → Pedir que hable más despacio** hasta llegar a 0.60×.                                                            | El cambio de velocidad inicia una nueva reproducción del audio actual desde el principio. Detener o salir silencia el audio anterior y los clips pendientes. El audio vuelve a empezar al pedir que lo repita. La ayuda llega hasta 0.60× y conserva la voz del personaje. La actividad siguiente usa su velocidad correspondiente y la preferencia guardada se conserva.                                                                                                     |
| Segundo plano y regreso                           | Envía la app a segundo plano mientras suena un audio largo y vuelve antes de que hubiera terminado. Inicia la reproducción de nuevo manualmente.                                                                                                                                                                                                                                  | El audio anterior se detiene, sigue detenido al regresar y vuelve a empezar desde el principio cuando se solicita.                                                                                                                                                                                                                                                                                                                                                            |
| Grabación después de audio lento                  | En una actividad oral que tenga **Grabar sin conexión**, selecciona 0.60× y pulsa **Escuchar ejemplo**. Inicia una grabación local mientras suena el ejemplo, di una frase breve, termina la grabación y escúchala.                                                                                                                                                               | El ejemplo se detiene y libera el audio antes de que empiece el micrófono. La grabación empieza correctamente y se oye la frase sin que se superponga el ejemplo. Al volver a pedir el modelo, se reproduce.                                                                                                                                                                                                                                                                  |
| Reinicio en modo avión                            | Tras instalar los paquetes, activa el modo avión, cierra la app por completo y vuelve a abrirla. Entra a Mi lugar de origen desde el punto guardado y reproduce ambas voces. Repite una práctica o respuesta de Historia descargada de Cartagena o Lisboa.                                                                                                                        | El punto guardado, las grabaciones y los controles de velocidad funcionan sin conexión con los recursos instalados. La fuente sigue siendo la voz grabada del capítulo.                                                                                                                                                                                                                                                                                                       |
| Escucha completada con ayuda                      | En una actividad de escucha nueva, elige **Practicar con ayuda**, reproduce a 0.60×, detén el audio antes del final y comprueba que el intento siga sin una reproducción completa. Reproduce a 0.75× hasta el final y contesta correctamente.                                                                                                                                     | El audio terminado habilita la respuesta. La respuesta registra práctica guiada a 0.75× y mantiene pendiente la confirmación independiente.                                                                                                                                                                                                                                                                                                                                   |
| Confirmación independiente tras cancelar la ayuda | En **Aprender → Inglés desde cero → Los números de tu boleto**, reproduce «Eight» de Sam a 1.00× hasta el final. Elige **Practicar con ayuda**, inicia a 0.75×, detén el audio a la mitad y responde `8`. En **Aprender → Mis habilidades → Abrir repaso rápido**, elige la habilidad de escuchar `8`. Reproduce «Number eight.» hasta el final a 1.00× y responde `8` sin ayuda. | La primera respuesta sigue siendo guiada pese a haber terminado antes una reproducción a 1.00×. El audio lento detenido queda incompleto. En Repaso, la pregunta del asiento solo permite enviar después de reproducir por completo su propia grabación. La pregunta, el contexto, el texto hablado, el ID y la suma distintos generan evidencia independiente de la misma habilidad y resuelven la confirmación pendiente. La respuesta sobre el boleto sigue siendo guiada. |

Para el contraste aislado de `read` en presente y pasado, usa los fragmentos con marcas de tiempo de las pistas de comparación y registra esa revisión con los resultados de las muestras. [Índice de pistas de comparación](../content/voice/samples/index.json)

Para el seguimiento de la letra E en Android, abre **Aprender → Inglés desde cero → Tu gafete: A, E, I, H, Y, W** y completa la enseñanza antes del ejercicio. Sigue desde **Mis habilidades** el recorrido de repaso de E de arriba. Tras responder `E` en el refuerzo guiado, toca **Probar otra escena**. Comprueba que aparezca **Comprobación pendiente** y que **Ver comprobación pendiente** vuelva a abrir el estado después de reiniciar sin conexión. Los aciertos independientes de E siguen iguales y **Inicio → Repaso rápido** abre otros ejercicios disponibles. Registra la actividad y la evidencia de cada paso.

Por cada comprobación en Android, registra el estado aprobado, fallido o pendiente, la actividad o frase, la velocidad seleccionada, el resultado observado y si se pudo repetir. Para la evidencia de escucha, incluye los ID de las actividades y el modo, velocidad y fuente o ID de la grabación que se observó, cuando estén disponibles. Conserva junto a la prueba del dispositivo las notas de la persona que revisó el tono, los acentos y la claridad. [Control de velocidad en Historia](screenshots/phase-5d-d-speed-control.jpg) · [Escucha con ayuda](screenshots/phase-5d-d-supported-listening.jpg) · [Escucha independiente](screenshots/phase-5d-d-independent-listening.jpg)

## Aventura de Miami · Catálogo v21

La revisión de voz 4 de Miami usa los perfiles existentes de Sam y Luz y los perfiles de Miami registrados para Kim, Nico, Ana y Luis. El modelo fijado de Kokoro y el léxico de pronunciación generan el material en inglés. Un contexto de pronunciación explícito conserva el acento en la sílaba central de Oleta. Cada evaluación nueva usa la grabación exacta de su actividad, incluidos los mensajes diferentes de apoyo y confirmación en Repaso. El manifiesto de producción conserva audios de compatibilidad del paquete anterior de Miami y el catálogo v20 sigue disponible con sus archivos originales. [Instrucciones del paquete de Miami](CHAPTER_PACKS.es-419.md#distribución-de-la-aventura-de-miami) · [Mediciones del audio de Miami](PHASE_5D_MIAMI_VOICE_QUALITY.json) · [Cobertura por requisito](PHASE_5D_VOICE_COVERAGE.tsv)

La auditoría estática encontró que 590 de 590 usos de reproducción tenían audio neuronal correspondiente en el paquete, incluidos 45 casos acotados de respuestas de personajes y 13 usos de grabaciones asignadas a evaluaciones. El manifiesto tiene 320 identidades de recursos y guarda 243 MP3 distintos en 3 bloques, por un total de 2,751,696 bytes de audio. El informe automatizado añade mediciones para 187 identidades nuevas. Las identidades compartidas conservan su grabación y sus mediciones. [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json) · [Revisión de voz 4 de Miami](../apps/mobile/public/chapter-packs/voice/miami/4.json)

Siguen pendientes la prueba en un Android físico y la revisión auditiva humana de Miami, además de las comprobaciones anteriores de Android. Escucha las respuestas alternativas de Kim y Nico al revisar y asignar tareas, los mensajes de transferencia de Ana y Luis, las formas de tareas listas y pendientes, los nombres locales y los mensajes asignados de escucha independiente. Confirma la grabación asignada y la velocidad seleccionada a 1.00× y durante la práctica con apoyo. Luego, vuelve a escuchar respuestas representativas después de reiniciar sin conexión. [Validación de Miami](PHASE_5D_MIAMI_VALIDATION.es-419.md)

### Correcciones de la validación de Miami · Catálogo v22

La revisión de voz 5 añade compatibilidad con la revisión 24 del paquete base. Conserva las 320 identidades de recursos y los alias originales, incluidas las 13 grabaciones asignadas a actividades de escucha. Los 243 MP3 y los tres bloques de descarga conservan sus sumas SHA-256 y tamaños en bytes. El evaluador usa las variantes de respuestas aceptadas y la aclaración aparece como texto en pantalla. La cobertura es de 590 de 590 usos, incluidas las mismas 45 respuestas acotadas de los personajes. [Revisión de voz 5](../apps/mobile/public/chapter-packs/voice/miami/5.json) · [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json)

La evidencia de aprendizaje registrada conserva la referencia original de su grabación. Si una actividad pendiente guardó una reproducción completa en la revisión de voz 4, vuelve a reproducir su grabación asignada después de instalar la revisión 5. La comprobación de reproducción verifica el resultado contra la revisión y la suma del manifiesto instalado antes de usarlo como evidencia. La revisión auditiva humana y las comprobaciones en un Android físico siguen pendientes. [Validación de Miami](PHASE_5D_MIAMI_VALIDATION.es-419.md)

## Correcciones de la validación de Hong Kong · Catálogo v24

La revisión de voz 5 de Hong Kong es compatible con las revisiones 19, 20 y 21 del paquete base con el ID `new-york`. El publicador de compatibilidad resolvió los 836 requisitos de reproducción, incluidas las 18 respuestas de personajes y las 16 grabaciones asignadas a actividades de escucha. Los ID de audio, los alias, las sumas de verificación y los cinco bloques de descarga se conservan desde la revisión 4. [Catálogo v24](../apps/mobile/public/chapter-packs/catalog-v24.json) · [Revisión de voz 5](../apps/mobile/public/chapter-packs/voice/new-york/5.json) · [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json)

Si actualizas un intento de escucha pendiente desde la revisión de voz 4, vuelve a reproducir la grabación asignada antes de enviar la respuesta. Comprueba que se conserven el borrador de la respuesta y los apoyos que activaste. Los intentos ya evaluados conservan la referencia original de su grabación. La revisión auditiva humana y las comprobaciones en un Android físico siguen pendientes. [Validación de Hong Kong](PHASE_5D_HONG_KONG_VALIDATION.es-419.md)

La prueba de regresión del motor de Aprender usó comprobantes de reproducción vinculados a los manifiestos publicados y verificó los bytes del MP3. Reabrió el mismo intento, rechazó un comprobante tardío de la revisión 4 y registró un solo acierto con apoyo después de reproducir la revisión 5. Un envío repetido mantuvo la evidencia sin cambios. [Regresión de actualización de voz](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

### Aceptación final de Hong Kong · Catálogo v25

La revisión de voz 6 agrega la revisión 22 del paquete base a las revisiones compatibles 19, 20 y 21. El publicador de compatibilidad resolvió los 836 requisitos de reproducción, incluidas las 18 respuestas de personajes y las 16 grabaciones asignadas a actividades de escucha. El manifiesto conserva los ID de las grabaciones, los alias, las sumas SHA-256 y los cinco bloques de descarga de la revisión 5. [Catálogo v25](../apps/mobile/public/chapter-packs/catalog-v25.json) · [Revisión de voz 6](../apps/mobile/public/chapter-packs/voice/new-york/6.json) · [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json)

La prueba de regresión del motor de Aprender reabrió en el catálogo v25 un intento de escucha de v24, conservó el borrador y los apoyos activados y rechazó un comprobante tardío de la revisión 5. La nueva reproducción coincidió con el ID y la suma de verificación de la grabación en la revisión 6 y registró un solo acierto con apoyo. Los intentos ya evaluados conservan las referencias originales a sus grabaciones. La revisión auditiva humana y las comprobaciones en un Android físico siguen pendientes. [Regresión de actualización de voz](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

### Recomendaciones de Hong Kong · Catálogo v26

La voz 7 agrega el núcleo 23 a la lista de compatibilidad con 19–22. Las [pruebas de comparación y reproducción](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts) exigen igualdad exacta con la voz 6 salvo la revisión y la compatibilidad. Se conservan las 432 identidades de audio, los alias, los 382 MP3, las huellas y los cinco bloques. Se reutilizan las voces de Kokoro, la pronunciación y los 5 183 136 bytes de audio sin generar grabaciones. [Huellas del paquete](CHAPTER_PACKS.es-419.md#recomendaciones-de-hong-kong--catálogo-v26)

La auditoría cubre las 836 solicitudes de Hong Kong, incluidas 18 respuestas de personajes y 16 actividades con audio designado. En la app abarca 5732 solicitudes y 313/313 requisitos de escucha formal, sin grabaciones faltantes. La prueba v25 → v26 conserva el borrador y los apoyos, rechaza una constancia tardía de la voz 6 y exige completar la reproducción con la voz 7 incluso para el mismo MP3. Quedan pendientes la escucha humana y las pruebas sin conexión en Android físico.

## Toronto · Catálogo v28

Las [adiciones de voz 4](PHASE_5D_TORONTO_ACCEPTANCE_VOICE_QUALITY.json) contienen las cuatro grabaciones de escucha nuevas de Kokoro. Siguen vigentes los controles de [voz 3](PHASE_5D_TORONTO_VOICE_QUALITY.json) y anteriores. Las 327 necesidades se resuelven sin conexión. Cada una de las seis grabaciones de salida tiene su contexto. Verifica token, recurso, revisión, resumen y reproducción completa a velocidad normal. Comprueba claridad de horas y plazos, consistencia de la voz y ausencia de saturación. Prueba sin conexión en un dispositivo Android físico. La escucha humana sigue pendiente tras los controles automáticos. [Inventario y resúmenes](PHASE_5D_TORONTO_VALIDATION.es-419.md)

## Londres · Catálogo v29

El [informe de calidad de Voz 3](PHASE_5D_LONDON_VOICE_QUALITY.json) cubre 134 identidades recién verificadas. El manifiesto incluye además las once grabaciones originales y tres frases de apoyo compartidas. Al identificar los archivos por contenido se agregan 129 MP3 al repositorio. Las 148 identidades corresponden a archivos distintos en cinco bloques. Los 193 usos en Londres incluyen diez respuestas de personajes y doce contextos de evaluación. En toda la app hay audio sin conexión para 6222/6222 usos, 833/833 usos dinámicos y 355/355 escuchas designadas.

Kokoro usa la velocidad de producción. Sam conserva `am_michael` y Luz conserva `af_bella`. La estación usa `bf_isabella`, Ellis usa `bm_george` y Robin usa `bf_emma`. Probar las grabaciones mono de 24 kHz a velocidad normal y con apoyo. Revisar Holborn, Bank, horas relativas, diferencias entre minutos, pausas en las condiciones y la distinción entre salida confirmada y estimación. La señal y la reproducción en navegador se verifican automáticamente. Faltan la escucha humana y las pruebas en Android físico. [Evidencia de Londres](PHASE_5D_LONDON_VALIDATION.es-419.md)

## Londres · Catálogo v30

Voz 4 agrega compatibilidad con Core 8. La [comprobación de reutilización](PHASE_5D_LONDON_VOICE_QUALITY.json) compara cada identidad, huella, alias y bloque con Voz 3. Conserva los 148 MP3 distintos, incluidos los once originales, en los mismos cinco bloques. Se agregaron cero grabaciones. Las 134 revisiones de señal previas corresponden a esos mismos archivos. Los 193 usos, incluidas las 12 grabaciones de escucha designada, funcionan sin conexión. Se mantienen los perfiles estadounidenses y británicos y los requisitos de comprobación de la reproducción. Quedan pendientes la escucha humana y las pruebas en dispositivos.

## París · Catálogo v31

[Voz 3](PHASE_5D_PARIS_VOICE_QUALITY.json) cubre 229 de 229 solicitudes, incluidas 20 escuchas formales y cada respuesta de los personajes. Se conservan 11 identidades de París y se comparten tres de otros capítulos. Se verificaron 165 identidades nuevas. De los 178 MP3 distintos, 19 ya existían y se agregaron 159. Consulta el [registro](PHASE_5D_PARIS_VALIDATION.items.tsv) y la [validación](PHASE_5D_PARIS_VALIDATION.es-419.md).

Kokoro mantiene el inglés estadounidense de Nina (`af_nova`), Alex (`am_echo`), Sam (`am_michael`), Luz (`af_bella`) y la narración (`af_heart`). Las pruebas comprueban el léxico, los fonemas, el nivel y la reproducción local. Falta escuchar nombres, términos de arte, horarios, pausas y naturalidad a velocidad normal y lenta, y comprobar la cancelación en un Android físico sin conexión.

## París · Catálogo v32

[Voz 4](PHASE_5D_PARIS_VOICE_QUALITY.json) añade compatibilidad con Core 8 y mantiene 6 y 7. Voz 3 y Voz 4 tienen los mismos recursos, alias, hashes y bloques. Se conservan las 179 identidades, 178 MP3 distintos, 3533472 bytes de audio y cinco bloques. No hicieron falta grabaciones ni identidades nuevas. Los 165 registros de calidad de París conservan sus hashes originales. Las 229 solicitudes se reproducen sin conexión, incluidos 20 contextos de escucha formal. La decodificación completa da 588.91 segundos y un pico máximo de −2.28 dBFS. Nina, Alex, Sam, Luz y la narración mantienen sus perfiles. La escucha formal sigue exigiendo un comprobante de reproducción completa. [Resultados y revisiones de escucha pendientes](PHASE_5D_PARIS_VALIDATION.es-419.md#publicación-inmutable)

## Estambul · Catálogo v33

[Voz 3](PHASE_5D_ISTANBUL_VOICE_QUALITY.json) cubre las 287 solicitudes de `rome` en [el inventario](PHASE_5D_VOICE_COVERAGE.tsv). Se verifican las 24 escuchas formales y las 15 respuestas de personajes sin depender del sistema. Los contextos distinguen la promesa de guardar las maletas de la de enviar la dirección. Se conservan los perfiles de Maya, Deniz, Sam, Luz y la narración. De los 186 MP3, diez provienen de Voz 2, ocho se reutilizan de otros capítulos y 168 son nuevos. Los cinco bloques ocupan 3 590 496 bytes.

En la [revisión de Estambul](PHASE_5D_ISTANBUL_VALIDATION.es-419.md), comprobar a velocidad normal y reducida el acento, las pausas, las horas y las palabras _Istanbul_, _Bosphorus_, _Deniz_, _accommodation_, _inconvenience_ y _alternative arrangement_. Las comprobaciones del léxico y la señal son automáticas. Faltan escucha humana y pruebas en dispositivos Android.

## Estambul · Catálogo v34

Solo avanza `rome`. El núcleo 21 conserva la ficha del núcleo 19, los identificadores de misiones del núcleo 20, los acuerdos guardados y los premios. Voz 3 carece de los ejemplos nuevos y solo admite los núcleos 19 y 20. Voz 4 agrega el núcleo 21, diez grabaciones y un bloque. Conserva los 186 archivos anteriores, hashes, identidades, alias y cinco bloques. Ambas rutas conservan el par instalado hasta verificar el nuevo.

[Voz 4](PHASE_5D_ISTANBUL_VOICE_QUALITY.json) cubre las 319 [solicitudes](PHASE_5D_VOICE_COVERAGE.tsv), incluidas 24 consignas de escucha formal y 15 respuestas de personajes. Los 196 archivos suman 3 873 024 bytes. El sexto bloque agrega 282 528 bytes de ejemplos de `kokoro-production-v1`, incluido un mensaje completo de seguimiento de otro viaje. El informe conserva 173 identidades medidas y agrega diez. El catálogo actual incluye reproducción empaquetada para 6673 de 6673 solicitudes y 399 de 399 consignas de escucha formal.

Escucha si se distingue con claridad la pregunta sobre cuándo llegará el recibo de la solicitud de envío. Sigue pendiente la revisión de ritmo, entonación y naturalidad. [Validación de Estambul](PHASE_5D_ISTANBUL_VALIDATION.es-419.md)

### RPG de El Cairo · Catálogo v35

[Núcleo 7](PHASE_5D_CAIRO_VALIDATION.es-419.md) · [Voz 3](../apps/mobile/public/chapter-packs/voice/cairo/3.json)

Las 348 solicitudes de reproducción incluyen 28 evaluaciones de escucha y 13 respuestas de personajes. Las 190 identidades usan 184 archivos MP3 (3 143 088 bytes) en cuatro bloques. Se conservan los nueve archivos originales y sus alias. Se comparten otros ocho archivos y se agregan 167 nuevos. FFmpeg decodificó cada archivo a 24 kHz en mono. Las duraciones van de 0,576 a 18,912 segundos. El nivel RMS va de −24,70 a −22,46 dBFS. El validador comprueba texto, perfil asignado, SHA-256 y tamaño con los recursos publicados.

Falta la escucha humana. Revisa a Salma, Jules, Sam, Luz y la narración a velocidad normal y reducida. Comprueba Cairo, Egypt, unless, exception, shaded, gathering point, check in, entrance, equipment y las horas donde se pronuncien. Verifica que las pausas aclaren la excepción y la prohibición.

### El Cairo · Catálogo v36

[Voz 4](PHASE_5D_CAIRO_VOICE_QUALITY.json) conserva las 190 identidades, los 184 archivos, los alias, los perfiles de voz y los cuatro bloques de Voz 3. Esto incluye las nueve identidades de la ficha. Los ejemplos hablados sobre condiciones, orden y objetos generan 14 solicitudes más. Ocho grabaciones de `kokoro-production-v1` agregan un bloque de 176 976 bytes. El informe conserva 178 mediciones e incorpora ocho. Las alternativas que solo se califican no requieren audio.

El [inventario](PHASE_5D_VOICE_COVERAGE.tsv) cubre 362 de 362 solicitudes en El Cairo, incluidas 28 escuchas formales y 13 respuestas de personajes. Hay 198 identidades y 192 MP3 distintos que suman 3 320 064 bytes. FFmpeg decodificó todos en mono a 24 kHz, con duraciones de 0.576 a 18.912 s y niveles RMS de −24.70 a −22.46 dBFS. En la revisión humana pendiente, comprueba a distintas velocidades las pausas de _otherwise_ y el orden indicado por _before_ y _after_. Se conservan los requisitos de escucha independiente y las ayudas.

### Singapur · Catálogo v37

La [Voz 3](PHASE_5D_SINGAPORE_VOICE_QUALITY.json) conserva las nueve identidades de la ficha, sus alias y el bloque original. La [cobertura](PHASE_5D_VOICE_COVERAGE.tsv) incluye las 432 solicitudes de Singapur, con 24 consignas de escucha formal, 14 respuestas y cinco lecturas de desafíos. Las 289 grabaciones distintas se distribuyen en seis bloques. Nueve provienen de la Voz 2 de Singapur, ocho de otros capítulos y 272 son nuevas en el catálogo. El informe de calidad registra 276 identidades recién verificadas. Cuatro corresponden a archivos que también aparecen en otros capítulos.

Usa el [inventario para escuchar](PHASE_5D_SINGAPORE_VALIDATION.voice.tsv) para comprobar los perfiles existentes de Noah, Aisha, Sam, Luz y la narración. La [validación de Singapur](PHASE_5D_SINGAPORE_VALIDATION.es-419.md) enumera los sonidos y las contracciones de interés. La comprobación de fonemas y archivos es automática. Sigue pendiente la revisión humana de voces, pausas, entonación y velocidad de reproducción.

### Singapur · Catálogo v38

La Voz 4 añade compatibilidad con el Núcleo 8. El [validador](../scripts/singapore-validation.ts) compara el manifiesto completo con el de la Voz 3 y solo admite diferencias de revisión y compatibilidad. Las 289 grabaciones, los alias, los perfiles y los seis bloques se mantienen iguales. Hay cobertura para las 432 solicitudes, incluidas 24 consignas de escucha formal. Sigue pendiente la revisión humana del [inventario de escucha](PHASE_5D_SINGAPORE_VALIDATION.voice.tsv).
