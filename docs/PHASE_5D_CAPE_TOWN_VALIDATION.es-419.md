# Ciudad del Cabo · Fase 5D-5D · Capítulo 19 de 20

[English](PHASE_5D_CAPE_TOWN_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md)

La rama `codex/phase-5d-5d-cape-town` parte de `f5bf6b5c18e6f2dcb5118e1da6966bf87f9055fa`. Se integró Nairobi en [#52](https://github.com/togekk39/LingoQuest/pull/52). La aceptación independiente se registra por separado.

El [catálogo v55](../apps/mobile/public/chapter-packs/catalog-v55.json) actualiza solo Sudáfrica. El [núcleo 8](../apps/mobile/public/chapter-packs/8/south-africa.json) conserva la ficha y la revisión de referencia del núcleo 7. La [voz 3](../apps/mobile/public/chapter-packs/voice/south-africa/3.json) mantiene el bloque de la voz 2 y las grabaciones originales. La descarga suma 5,526,334 bytes. La [cobertura](PHASE_5D_VOICE_COVERAGE.json) confirma 343/343 solicitudes independientes de la voz del sistema, incluidas 20/20 actividades de comprensión auditiva y 6/6 respuestas. Pasaron las dos pruebas de los bloques instalados. [Mediciones de audio](PHASE_5D_CAPE_TOWN_VOICE_QUALITY.json)

## Ruta de revisión

Entra desde Nairobi o usa **Aprender → Cursos A1–A2 → Practicar las misiones de Ciudad del Cabo**. Consulta el tablero y las cuatro grabaciones originales, entrevista a ambos testigos, contrasta el aviso, compara los titulares y defiende una decisión. A las 3:30 Sofia vio el abordaje. La impresión de Lebo se le sigue atribuyendo. Solo la bitácora ficticia final verifica las 3:38. Revisa el informe de dos párrafos, evalúa tu respuesta oral, distingue la apertura de puertas del inicio de una proyección y guarda la invitación. La expresión oral y la escritura libre incluyen autoevaluación. Los 15 desafíos cronometrados son opcionales. Estudio guarda sus propias notas. Si abres la última misión sin haber decidido en Estudio, se usa la petición interna de verificación (B).

- [Pruebas fijas](../packages/offline-engine/test/cape-town-probes.ts) **24/24** · SQ1–6, SY1–6, MS1–6, AR1–6. Resultado inicial de 23/24. **Se usó 1 de 2 rondas** entre todos los commits y las reanudaciones. El sistema detectó ayuda en MS1 porque el texto informativo mostraba el titular exacto. Se cambió la fuente y se conservó la regla de evaluación. MS1–3 pasaron al repetirlas. La revisión enfocada abarcó 18 pasos de enseñanza, 68 ejercicios y 15 desafíos.
- [Recorridos en navegador](../tests/e2e/cape-town.spec.ts) **3/3 aprobados** · A en 390 × 844 cubre la instalación desde Nairobi, el uso sin conexión, la recuperación del borrador y la actualización. B en 360 × 740 cubre la instalación interrumpida, la recuperación, la certeza prematura, el reinicio y el primer informe. Ambos verifican las grabaciones elegidas y la invitación. Estudio sin conexión cubre la transcripción, la confirmación independiente, el repaso diferido y el aislamiento.
- [CI y APK de Android](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5d-cape-town) registran la revisión de la rama. Falta revisar el inglés y el es-419, escuchar el audio en un dispositivo Android físico, medir el aprendizaje y obtener la aceptación independiente. La Antártida y la evaluación final de B2 siguen en pausa.

## Reproducción

Los dos archivos del [registro de Kokoro](../content/voice/profiles.v1.json) pasaron la verificación SHA-256 tras una descarga única autorizada. Consérvalos fuera del repositorio. La generación desde el catálogo v54 utiliza las [herramientas fijadas](THIRD_PARTY_VOICE_RESOURCES.es-419.md), el núcleo 8 y estos archivos en `models`. Para la revisión usa los paquetes existentes.

```sh
npm ci
npm run --silent voices:audit -- --requirements --staged-cape-town=apps/mobile/public/chapter-packs/8/south-africa.json > inventory.json
python -B scripts/render-cape-town-voice.py inventory.json models candidates
npx tsx scripts/publish-cape-town-voice.ts inventory.json candidates
```

Después de la generación, selecciona v55 en `packages/course-pack/src/chapter-catalog.ts` y ejecuta `npm run voices:audit`. La CI incluye las [pruebas del paquete](../packages/offline-engine/test/cape-town-voice.test.ts) y los recorridos en navegador. Para reproducir solo una parte, usa `npx tsx --test packages/offline-engine/test/cape-town*.test.ts` o, con la compilación web en el puerto 3000, `npx playwright test tests/e2e/cape-town.spec.ts --workers=2`. Reutiliza los resultados correctos de las pruebas sin cambios.
