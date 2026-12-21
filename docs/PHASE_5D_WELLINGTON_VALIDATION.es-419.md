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

El [catálogo v52](../apps/mobile/public/chapter-packs/catalog-v52.json) solo cambia `new-zealand` del núcleo 6 y voz 2 al núcleo 7 y [voz 3](../apps/mobile/public/chapter-packs/voice/new-zealand/3.json). La ficha conserva su revisión de referencia. Se mantienen el catálogo anterior, Sídney 30/13 y las partidas guardadas.

- Los [24 casos fijos](../packages/offline-engine/test/wellington-probes.ts) se ejecutan en el [motor sin conexión](../packages/offline-engine/test/wellington.test.ts). Cada uno comprueba el resultado, el crédito y el avance del punto de control.
- Los [tres recorridos de Chromium](../tests/e2e/wellington.spec.ts) cubren la invitación guardada de Sídney y el plan A sin conexión a 390 × 844, la actualización interrumpida y el plan B a 360 × 740, y el estudio sin conexión con transcripción, confirmación independiente y repaso ocho días después.
- La [cobertura de voz](PHASE_5D_VOICE_COVERAGE.json) y las [mediciones de señal](PHASE_5D_WELLINGTON_VOICE_QUALITY.json) confirman que las 410 solicitudes tienen la voz del personaje y se reproducen sin depender de la síntesis del sistema. Incluyen las 22 evaluaciones de comprensión auditiva y las cuatro respuestas a las decisiones. Las siete partes de L1 suman 134,448 segundos. Durante la revisión independiente, escucha las grabaciones para evaluar la naturalidad, el ritmo y los controles de Android.

Usa las [herramientas de voz](THIRD_PARTY_VOICE_RESOURCES.es-419.md) en un directorio de preparación limpio basado en v51. Prepara el núcleo 7 con `CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=new-zealand --core-only`. Exporta el inventario con `npm run --silent voices:audit -- --requirements --staged-wellington=apps/mobile/public/chapter-packs/7/new-zealand.json`. Reutiliza las grabaciones que coincidan y genera las que falten, incluidas las evaluaciones. Ensambla una vez con `npx tsx scripts/publish-wellington-voice.ts <inventory> <candidate-directories...>` y actualiza la cobertura con `npm run voices:audit`. Conserva intactos los archivos existentes.

Pasaron los 24 casos fijos y los tres recorridos locales con una ronda de correcciones. El recorrido A pasó antes de ampliar L1. El recorrido B comprobó la grabación ampliada y ahora reproduce cada audio antes de consultar la transcripción. En el recorrido de estudio se vuelve a cargar la aplicación desde la ficha antes de abrir el repaso. Ambos recorridos corregidos pasaron. El paquete actualizado superó la verificación del currículo y de las voces. Consulta los resultados finales de CI y Android APK en la solicitud de integración.
