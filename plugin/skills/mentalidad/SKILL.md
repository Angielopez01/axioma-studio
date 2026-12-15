---
name: mentalidad
description: Formato «mentalidad» (pensamientos, reflexiones, consejos, frases) con el video horizontal entre dos barras negras, título fijo arriba y subtítulos pequeños al lado de la cara. Úsala cuando el contenido sea de mentalidad o reflexión, o cuando pidan «formato mentalidad», «barras negras» o «los subtítulos como la referencia».
---

# Formato mentalidad

Es el formato del reel de referencia de Angie (barras negras, título arriba, subtítulos pequeños junto a la cara). Sigue también `editar-reel` y `reglas-edicion`.

## Cómo se ve

- **Imagen:** el video horizontal entero y quieto, centrado, entre dos barras negras lisas (sin fondo desenfocado). Sin zoom ni movimientos de cámara: invadirían las barras.
- **Título:** uno solo, fijo durante todo el video, sobre la barra de arriba. Lo más horizontal posible: 1 línea si es corto, 2 líneas parejas si es largo. Letra fina (Outfit 500), blanca, una palabra en amarillo mantequilla `#F8E4C4`, sin caja ni contorno. No hay textos con caja por consejo o escena.
- **Subtítulos:** pequeños (36 px en 1080 de ancho), Outfit 600, blancos, sombra suave y ajustada, sin caja ni contorno. Salen en frase completa (no palabra por palabra), de 1 a 3 líneas, en el lado libre junto a la cara y al alto de los ojos, no centrados abajo. La app elige el lado y el ancho en cada escena con `faces.json`.
- **Zona de Instagram:** Reels tapa el 27 % de abajo, así que no se ponen subtítulos en la barra de abajo.
- **Color y calidad:** exportar en calidad máxima. Los crudos de iPhone son HDR (HLG): se convierten a SDR con mapeo de tonos (`hdrToSdr` en `packages/engine/src/media.ts`). Si un proyecto es anterior a ese cambio, hay que rehacer `media/master.mp4` desde el original.
- **Música:** de ambiente, hipnótica (ver «Musica Hipnotica» en el documento de referencias). La app no baja canciones con derechos; hay que pedir el archivo y su licencia.

## Pasos

1. Crea el proyecto y arma el storyboard como siempre, **sin** `texto_en_pantalla` en las escenas.
2. Aplica el formato: `node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> --titulo "Título corto" --acento palabra`. Se puede repetir después de rehacer los cortes. Deja una copia en `project.antes-mentalidad.json`.
3. Renderiza con `npm run se -- render <carpeta-del-proyecto>`. La herramienta `renderizar` del servidor usa una versión compilada que todavía no conoce `barras`, `topTitle` ni la posición lateral de los subtítulos; hasta que se corra `npm run build:mcp` y se vuelva a conectar, no la uses para este formato.
4. Revisa cuadros del video final y el `.srt` que queda al lado. Los subtítulos salen de la transcripción automática y pueden traer palabras mal oídas: léelos y avisa de las dudosas antes de entregar.

## Pendiente de confirmar con Angie

- La tipografía exacta de la referencia (la captura no permite saber su nombre; Outfit es una aproximación).
- Los videos de YouTube de colorimetría: no se pudieron abrir desde la nube. Hace falta una grabación o capturas subidas a Drive.
