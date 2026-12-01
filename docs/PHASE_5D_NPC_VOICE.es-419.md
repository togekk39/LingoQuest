# Voz de personajes sin conexión para los capítulos 1–5

[English](PHASE_5D_NPC_VOICE.md)

El catálogo v15 ofrece la revisión 20 para las cinco aventuras terminadas. Las respuestas de los personajes usan una voz neuronal en inglés estadounidense incluida en cada paquete. La repetición y el control de velocidad funcionan sin conexión después de instalar el paquete nuevo.

| Capítulo | Respuestas con audio |
| --- | --- |
| Mi lugar de origen | La respuesta de Sam después de que la persona se presenta. |
| Ciudad de México | Respuestas según lo que contesta el estudiante sobre rutinas y acuerdos en el mercado o la biblioteca. |
| Cartagena | Menú, confirmaciones, cantidades, unidades, ingredientes, destinatarios, sustituciones y cuenta. El resumen reproduce las frases de los productos y pide confirmación. |
| Cusco | Respuestas de testigos sobre los datos disponibles, dudas, aclaraciones y cierre del diario. |
| Salvador | Preguntas y respuestas sobre encargos, tareas en curso, disponibilidad, habilidades, ofrecimientos, peticiones aceptadas y próximos pasos. |

Cada clip usa una clave `NPC reply: ` en el registro de audio existente. El texto, los resultados del escenario, las actividades formales, el audio de evaluación, la evidencia y la revisión de los puntos de guardado conservan su alcance. El APK y Web leen la revisión 20 a través del catálogo v15. Los clientes anteriores conservan sus catálogos y rutas de paquetes inmutables. Los clientes nuevos pueden usar descargas anteriores hasta que termine la actualización. [Paquetes de capítulos](CHAPTER_PACKS.es-419.md) · [Arquitectura de viaje](TRAVEL_ARCHITECTURE.es-419.md)

## Generar o verificar el audio

Usa Python con `piper-tts==1.4.2` y FFmpeg con `libmp3lame`. Usa el archivo `.onnx` de LJSpeech medio junto a su archivo `.onnx.json`. La suma SHA-256 del archivo de origen es `3dfb4b759d8be032a4903a9538d128b0fda2a06ab1de6cbc2d93a97e2dd83dba`. Los paquetes de capítulos incluyen solo los MP3 generados. [Archivo del modelo](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-en_US-ljspeech-medium.tar.bz2) · [Datos de LJ Speech](https://keithito.com/LJ-Speech-Dataset/) · [Piper](https://github.com/OHF-Voice/piper1-gpl)

Define `NPC_VOICE_MODEL` con la ruta del modelo y, si hace falta, `NPC_VOICE_PYTHON` con el intérprete del entorno de Piper. Usa una revisión nueva al cambiar recursos publicados. El generador conserva los clips verificados y crea las frases que faltan. La verificación usa los bytes publicados en el repositorio y funciona sin Piper.

```sh
NPC_VOICE_MODEL=/path/to/en_US-ljspeech-medium.onnx CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=brazil
npm run packs:chapters -- --verify
```

## Revisión 20 publicada

| Capítulo | Clips de respuestas | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| `home` | 1 | 8,175,382 | `bfa35c8049d979e1a176f86235d2cf35358e7622acd572beebbbec6da0014ab4` |
| `mexico` | 7 | 4,475,580 | `2cd0cc799c2ae83d924b5d443b02da5f6088e2f2d942737fab30888474364c20` |
| `colombia` | 281 | 6,533,072 | `f8cbf82f51d9ea2bb7e336ace596ac1d773717ec164482c14639e26fe622ea20` |
| `peru` | 28 | 3,830,612 | `ddcfbfdc1799eba13a5e77220d25e38b6c4aa14e3eb1b0a5c5b574312908a52d` |
| `brazil` | 127 | 5,235,758 | `1c0fb713810c649cc9e13363d9dc0acc3124a69d2cd8aa76c6b4ac195235234b` |

## Verificación

El verificador de paquetes comprueba las sumas del catálogo, el formato del audio y el inventario de respuestas. Las pruebas de regresión recorren pedidos y sustituciones reales de Cartagena, respuestas de testigos de Cusco, diálogos de Salvador ligados al estado y un respaldo anterior de Salvador con evidencia obtenida. GitHub Actions registra los resultados de Web, Android y APK para cada commit de desarrollo.
