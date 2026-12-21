# Wellington · Fase 5D-5B · Capítulo 17 de 20

[English](PHASE_5D_WELLINGTON_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md) · [Reglas de paquetes](CHAPTER_PACKS.es-419.md)

La base `f8aaf12e72f43a24f5bc35259e3bf54679b42e4d` incluye [Sídney #50](https://github.com/togekk39/LingoQuest/pull/50). La integración quedó registrada en ese cambio. La aceptación independiente y la escucha en dispositivos físicos se evalúan por separado.

## Recorrido y revisión

Desde Sídney, guarda la invitación y continúa a Wellington. Para estudiar directamente, abre **Aprender → Cursos A1–A2 → Practicar las misiones de Wellington**. Cada entrada incluye su propia enseñanza y sus registros. El estudio usa un punto de control y un acuerdo separados. Todas las fechas y horarios son ficticios.

| Lección de `lq-wellington-reporting` | Evidencia que se debe observar |
| --- | --- |
| `prior-past` | Las misiones 1 y 2 distinguen el envío, la llegada y la lectura. Se desconoce la hora de recepción. El pasado simple con *before* comunica el orden. La comprobación gramatical exige el pasado perfecto. |
| `attribute` | La misión 3 conserva la negación de Sam y diferencia su hipótesis del registro de envío de la coordinadora. |
| `long-input` | La misión 4 combina el mensaje de campo L1 de Luz, en siete partes, con V1. Tres grupos de huellas no identifican a tres visitantes. La sede cambia la apertura prevista para las dos a las cuatro. |
| `proposal` | Las misiones 5 y 6 conectan la objeción, la reserva revisada, el modelo oral y el aviso al equipo. V2 reduce el cupo de A a 12 hoy a las cuatro. B mantiene 30 lugares mañana a las diez. Revisa el borrador de dos párrafos y aplica el método al problema de residuos del parque. |

La expresión oral y la escritura libre usan autoevaluación. Revisa la cronología, las fuentes, la justificación, la objeción, la prueba medible y la alternativa. Los 15 ejercicios de desafío son opcionales y se ofrecen por separado. La ruta termina con la invitación para Nairobi. No se acredita la salida de B2.

## Evidencia de la propuesta

El [catálogo v53](../apps/mobile/public/chapter-packs/catalog-v53.json) conserva el núcleo 7 y solo actualiza Wellington a [voz 4](../apps/mobile/public/chapter-packs/voice/new-zealand/4.json). Se reutilizan los seis bloques de voz 3 y se añade un bloque de 95 616 bytes de audio. Se conservan el catálogo v52, la referencia de la ficha original, Sídney 30/13 y las partidas guardadas.

- Los [24 casos fijos](../packages/offline-engine/test/wellington-probes.ts) se ejecutan en el [motor sin conexión](../packages/offline-engine/test/wellington.test.ts). Cada uno comprueba el resultado, el crédito y el avance del punto de control.
- Los [tres recorridos de Chromium](../tests/e2e/wellington.spec.ts) cubren la invitación guardada de Sídney y el plan A sin conexión a 390 × 844, la actualización interrumpida y el plan B a 360 × 740, y el estudio sin conexión con transcripción, confirmación independiente y repaso ocho días después.
- La [cobertura de voz](PHASE_5D_VOICE_COVERAGE.json) y las [mediciones de señal](PHASE_5D_WELLINGTON_VOICE_QUALITY.json) confirman que las 410 solicitudes tienen la voz del personaje y se reproducen sin depender de la síntesis del sistema. Incluyen las 22 evaluaciones de comprensión auditiva y las cuatro respuestas a las decisiones. Las siete partes de L1 suman 134,448 segundos. Durante la revisión independiente, escucha las grabaciones para evaluar la naturalidad, el ritmo y los controles de Android.

## Historial de verificación

En la primera ronda de correcciones se amplió L1 y se ajustaron los pasos de reproducción y navegación de las pruebas del navegador. Pasaron los 24 casos fijos y los tres recorridos locales. La [CI de v52](https://github.com/togekk39/LingoQuest/actions/runs/50900499001) pasó en `79f6112`.

En la segunda ronda se corrigieron los tres repasos de síntesis. Sam habla en la práctica guiada y el repaso diferido. Luz habla en la confirmación. La [prueba de grabaciones](../packages/offline-engine/test/wellington-voice.test.ts) lee cada presentación del núcleo 7, comprueba el personaje y el perfil que se reproducen sin conexión, verifica los archivos MP3 y confirma que se reutilizan los bloques anteriores. La prueba y la auditoría de cobertura pasaron con voz 4. Consulta la [solicitud de integración #51](https://github.com/togekk39/LingoQuest/pull/51) para ver la CI y la compilación de Android de la revisión corregida.

Para reproducir v53, parte de los archivos de v52 y del informe de calidad de `79f6112`. En una copia de preparación con las voces corregidas y el catálogo aún en v52, ejecuta `npm run --silent voices:audit -- --requirements`. Conserva solo las tres filas de evaluación de `new-zealand` para `wellington-synthesis-guided`, `wellington-synthesis-confirm` y `wellington-synthesis-later`. Genera esas grabaciones con las [herramientas de voz especificadas](THIRD_PARTY_VOICE_RESOURCES.es-419.md) y ejecuta `npx tsx scripts/publish-wellington-voice.ts <three-row-inventory> <candidate-directory>`. Selecciona v53 y ejecuta `npm run voices:audit` y `npm run voices:verify`.
