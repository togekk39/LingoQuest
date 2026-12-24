# Antártida · Fase 5D-5E · Capítulo 20 de 20

[English](PHASE_5D_ANTARCTICA_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md) · [Evaluación interna B2](PHASE_5D_B2_EXIT_VALIDATION.es-419.md)

La rama `codex/phase-5d-5e-antarctica` parte de `43505f153edf5d10f7a6ec187169eb8877c2ae9d`, la integración de [Ciudad del Cabo #53](https://github.com/togekk39/LingoQuest/pull/53). El [catálogo 57](../apps/mobile/public/chapter-packs/catalog-v57.json) cambia solo la Antártida. El [núcleo 7](../apps/mobile/public/chapter-packs/7/antarctica.json) conserva la tarjeta, el diálogo con Inez y la identidad de referencia originales. La [voz 3](../apps/mobile/public/chapter-packs/voice/antarctica/3.json) conserva los alias y recursos anteriores. [Mediciones de voz](PHASE_5D_ANTARCTICA_VOICE_QUALITY.json) · [Cobertura](PHASE_5D_VOICE_COVERAGE.json)

La instalación de 6 513 652 bytes cubre 343/343 solicitudes de voz, incluidas 20/20 de escucha, sin depender de la voz del sistema. Las grabaciones del archivo y de la exposición duran 132,84 y 132,31 segundos. Los pares de documentos correspondientes tienen 327 y 325 palabras.

## Recorrido de revisión

Sigue la invitación desde Ciudad del Cabo o abre la parada 20. Interpreta el protocolo y escucha la observación del equipo de campo. Aplaza ambos planes, pide una aclaración y contesta la objeción. El 7 de marzo elige un seguimiento simulado. La autorización expresa de la guía habilita la visita modificada al mediodía. Siempre puedes quedarte a bordo. Compara el mensaje de radio guardado con el informe de dos párrafos. Edítalo después de entregarlo y antes de continuar. Imagina otro pasado, aclara el anuncio y ensaya una decisión escolar.

Elige **Evaluarme después** para terminar con Sam y Luz. Solo las paradas anteriores completadas ofrecen un recuerdo. El mensaje personal opcional se guarda con consentimiento explícito en los ajustes del dispositivo, fuera de los respaldos del curso y de la calificación. Repite el final para editarlo o borrarlo. Cerrar la bitácora otorga el sello una sola vez. Solo los sellos distintos de la ruta cuentan para llegar a 20. El mapa muestra el desenlace real. **Aprender → Cursos A1–A2 → Practicar las misiones de la Antártida** ofrece situaciones independientes de Estudio. Los 15 desafíos cronometrados siguen siendo opcionales.

Las seis lecciones canónicas incluyen 14 pasos de enseñanza y 49 ejercicios, entre ellos 18 actividades de guía, confirmación y repaso diferido. El indicador de enseñanza del capítulo usa registros de ambos recorridos. El sello y el avance de enseñanza no acreditan competencia. La evaluación de cinco habilidades tiene su propio registro. La observación simulada solo verifica el software.

## Registro técnico

[Casos fijados en 0fbebb0a](../packages/offline-engine/test/antarctica-probes.ts) · [Ejecución](../packages/offline-engine/test/antarctica.test.ts) · [Recorridos en navegador](../tests/e2e/antarctica.spec.ts)

- Primera ejecución en `540fa71e` · 23/24. Con la corrección puntual **pasaron 24/24**. P1–4, B1–4, R1–4, C1–4, A1–4 y E1–4.
- **3/3 pasaron en `540fa71e`** · A · 390 × 844, Ciudad del Cabo, informe restaurado y visita autorizada con 19 sellos previos. B · 360 × 740, actualización interrumpida, ruta pendiente, cierre a bordo y repetición. Estudio · aislamiento sin conexión, borrador guardado, escucha con ayuda y versión alternativa observada tras el plazo.
- Ronda 1 · A4 intentó guardar sellos sin el registro opcional de Inicio. Se inicializó el caso de prueba con las dos paradas requeridas. A4 pasó por separado sin cambiar los criterios. La verificación curricular pasó para 24 unidades, 83 lecciones y 20 paradas. Se conservaron los resultados de los otros 23 casos y los tres recorridos.
- Ronda 2 de 2 · La revisión de la [PR #54](https://github.com/togekk39/LingoQuest/pull/54) detectó tres problemas. E3 comprueba que al restaurar se conserva el borrador más reciente junto con las ayudas locales. El recorrido de Estudio verifica que borrar el trabajo anterior conserva el resultado de la versión alternativa. Historia A comprueba que mostrar respuestas completas para el plan, la actualización y el desenlace registra `answer_shown` incluso si la persona escribe. El límite de 24 casos y tres recorridos abarca todas las revisiones. Se usaron ambas rondas de corrección.
- Pasaron las repeticiones puntuales de E3, E4, Historia A y Estudio. También pasaron la verificación de tipos del motor, el análisis estático de sus archivos modificados y la compilación web sin conexión.
- [CI y APK de desarrollo](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5e-antarctica) siguen la propuesta. Quedan pendientes la escucha en Android físico, la revisión lingüística humana, la calibración, los pilotos y la aceptación independiente. Esta evidencia cubre el capítulo y la evaluación.

## Reproducción de recursos

Usa los modelos fijados y los requisitos de Python de [Validación de voz](PHASE_5D_VOICE_VALIDATION.es-419.md). Conserva los modelos y la carpeta de candidatos fuera de Git. Para las pruebas habituales usa los paquetes publicados. Para compilar desde el catálogo 56 con el 57 seleccionado, ejecuta los siguientes comandos en la raíz del repositorio.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=antarctica --core-only
npx tsx scripts/audit-voice-coverage.ts --requirements --staged-antarctica=apps/mobile/public/chapter-packs/7/antarctica.json > ../inventory.json
python3 -B scripts/render-cape-town-voice.py ../inventory.json ../models ../candidate
npx tsx scripts/publish-antarctica-voice.ts ../inventory.json ../candidate
npm run voices:audit
```
