# Ciudad del Cabo · Fase 5D-5D · Capítulo 19 de 20

[English](PHASE_5D_CAPE_TOWN_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md)

La rama `codex/phase-5d-5d-cape-town` parte de `f5bf6b5c18e6f2dcb5118e1da6966bf87f9055fa`. Se integró Nairobi en [#52](https://github.com/togekk39/LingoQuest/pull/52). La aceptación independiente se registra por separado.

El [catálogo v56](../apps/mobile/public/chapter-packs/catalog-v56.json) actualiza solo Sudáfrica. El [núcleo 9](../apps/mobile/public/chapter-packs/9/south-africa.json) conserva la ficha y la revisión de referencia del núcleo 7. La [voz 4](../apps/mobile/public/chapter-packs/voice/south-africa/4.json) mantiene el bloque de la voz 2 y las grabaciones originales. La descarga suma 5,526,339 bytes. La [cobertura](PHASE_5D_VOICE_COVERAGE.json) confirma 343/343 solicitudes independientes de la voz del sistema, incluidas 20/20 actividades de comprensión auditiva y 6/6 respuestas. Pasaron las dos pruebas de los bloques instalados. [Mediciones de audio](PHASE_5D_CAPE_TOWN_VOICE_QUALITY.json)

## Ruta de revisión

Entra desde Nairobi o usa **Aprender → Cursos A1–A2 → Practicar las misiones de Ciudad del Cabo**. Consulta el tablero y las cuatro grabaciones originales, entrevista a ambos testigos, contrasta el aviso, compara los titulares y defiende una decisión. A las 3:30 Sofia vio el abordaje. La impresión de Lebo se le sigue atribuyendo. Solo la bitácora ficticia final verifica las 3:38. Revisa el informe de dos párrafos, evalúa tu respuesta oral, distingue la apertura de puertas del inicio de una proyección y guarda la invitación. La expresión oral y la escritura libre incluyen autoevaluación. Los 15 desafíos cronometrados son opcionales. Estudio guarda sus propias notas. Si abres la última misión sin haber decidido en Estudio, se usa la petición interna de verificación (B).

- [Pruebas fijas](../packages/offline-engine/test/cape-town-probes.ts) **24/24** · SQ1–6, SY1–6, MS1–6, AR1–6. Resultado inicial de 23/24. **Se usaron las 2 rondas** entre todos los commits y las reanudaciones. En la primera ronda, el sistema detectó ayuda en MS1 porque el texto informativo mostraba el titular exacto. Se cambió la fuente y se conservó la regla de evaluación. MS1–3 pasaron al repetirlas. La revisión enfocada abarcó 18 pasos de enseñanza, 68 ejercicios y 15 desafíos.
- La segunda ronda corrigió [el error de CI](https://github.com/togekk39/LingoQuest/actions/runs/51295359353). Las dos primeras lecciones vuelven a requerir `lq-nairobi-agreements.passive:form` y `lq-nairobi-agreements.mediate:s`, respectivamente. La verificación curricular ya pasa. El núcleo 8 y la voz 3 se mantienen intactos. El núcleo 9 conserva las misiones, la práctica y las sumas de verificación de las evaluaciones. La voz 4 amplía la compatibilidad con las mismas grabaciones y bloques. La revisión corregida pasa por la CI obligatoria.
- [Recorridos en navegador](../tests/e2e/cape-town.spec.ts) **3/3 aprobados en `ad75d89c`** · A en 390 × 844 cubre la instalación desde Nairobi, el uso sin conexión, la recuperación del borrador y la actualización. B en 360 × 740 cubre la instalación interrumpida, la recuperación, la certeza prematura, el reinicio y el primer informe. Ambos verifican las grabaciones elegidas y la invitación. Estudio sin conexión cubre la transcripción, la confirmación independiente, el repaso diferido y el aislamiento.
- [CI y APK de Android](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5d-cape-town) registran la revisión de la rama. Falta revisar el inglés y el es-419, escuchar el audio en un dispositivo Android físico, medir el aprendizaje y obtener la aceptación independiente. La Antártida y la evaluación final de B2 siguen en pausa.

## Reproducción

Los dos archivos del [registro de Kokoro](../content/voice/profiles.v1.json) pasaron la verificación SHA-256 tras una descarga única autorizada. Consérvalos fuera del repositorio. Para la revisión usa los paquetes existentes. Para reproducir la corrección desde el catálogo v55 con v56 seleccionado no hace falta generar audio.

```sh
npm ci
CHAPTER_PACK_REVISION=9 npm run packs:chapters -- --chapter=south-africa --core-only
npx tsx scripts/publish-compatible-voice.ts south-africa 9 4
npm run voices:audit
npm run curriculum:verify
```

La CI incluye las [pruebas del paquete](../packages/offline-engine/test/cape-town-voice.test.ts) y los recorridos en navegador. Para reproducir solo una parte, usa `npx tsx --test packages/offline-engine/test/cape-town*.test.ts` o, con la compilación web en el puerto 3000, `npx playwright test tests/e2e/cape-town.spec.ts --workers=2`. Reutiliza los resultados correctos de las pruebas sin cambios.
