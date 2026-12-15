#!/usr/bin/env node
/**
 * Formato «mentalidad» (pensamientos, reflexiones, consejos): el video horizontal entre dos barras
 * negras (con un recorte suave que lo acerca y deja fuera la parte de abajo), un título fijo arriba
 * en 1 o 2 líneas con letra fina, los subtítulos en la barra negra de abajo, y un numerito sutil
 * (1, 2, 3…) con una campanilla suave cada vez que cambia el consejo.
 *
 * Uso:
 *   node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> [--titulo "Texto"] [--acento palabra]
 *        [--numeros s02=1,s03=1,s04=2,...] [--recorte 1.22]
 *
 * Es idempotente: se puede correr de nuevo después de rehacer los cortes. Guarda una copia del
 * proyecto en project.antes-mentalidad.json la primera vez. Después renderiza con
 *   npm run se -- render <carpeta-del-proyecto>
 */
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : null;
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
if (!dir) {
  console.error('Uso: node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> [--titulo "Texto"] [--acento palabra] [--numeros s02=1,s03=1,...] [--recorte 1.22]');
  process.exit(1);
}

const file = path.join(dir, 'project.json');
const project = JSON.parse(await readFile(file, 'utf8'));
const backup = path.join(dir, 'project.antes-mentalidad.json');
if (!existsSync(backup)) await copyFile(file, backup);

// --- Imagen: video entero entre barras negras, con un recorte suave anclado arriba ---
// (1,22 deja fuera el 18 % de abajo y un poco de los lados: sirve para tapar el borde inferior de un selfi).
const recorte = Number(opt('recorte') ?? 1.22);
const numeros = Object.fromEntries((opt('numeros') ?? '').split(',').filter(Boolean).map((p) => p.split('=')));
let numerados = 0;
let anterior;
for (const scene of project.scenes) {
  scene.videoFit = 'barras';
  scene.onScreenText = ''; // el título es uno solo y fijo arriba
  scene.camera = 'ninguno';
  scene.zoom = false;
  scene.punchZoom = false;
  scene.videoScale = recorte;
  delete scene.captionX; delete scene.captionW;
  // Numerito: se ve en todas las escenas de ese consejo y suena una campanilla solo en la primera.
  scene.sfx = (scene.sfx ?? []).filter((e) => e.id !== 'tilin');
  const n = numeros[scene.id];
  if (n) {
    scene.numero = n;
    if (n !== anterior) { scene.sfx.push({ id: 'tilin', offset: 0.05, volume: 0.55 }); numerados++; }
    anterior = n;
  } else { delete scene.numero; anterior = undefined; }
}

// --- Subtítulos pequeños, blancos, en la barra negra de abajo (Reels tapa el 27 % de abajo: no más abajo) ---
project.captions = {
  ...project.captions,
  mode: 'word',
  wordsPerLine: 3,
  fontFamily: 'Outfit',
  fontWeight: 600,
  fontSize: 46,
  color: '#FFFFFF',
  highlightColor: '#F8E4C4',
  uppercase: false,
  y: 0.70, // justo debajo de la imagen (la imagen va de 0,34 a 0,66)
  stroke: false,
  strokeScale: 0,
  effect: 'color',
  emphasis: false,
  design: 'clasico',
  lineAnim: 'ninguna',
  emojis: false,
  plate: false,
};
delete project.captions.x; delete project.captions.width;

// --- Título fijo arriba (solo si se pide; si ya hay uno, se deja como está) ---
const titulo = opt('titulo');
project.finish = { ...project.finish, keywordZoom: false, numberStyle: project.finish?.numberStyle ?? { x: 0.76, y: 0.45, size: 1, font: 'Cormorant Garamond', weight: 500, opacity: 0.9 } };
if (titulo) {
  project.finish.topTitle = { text: titulo, keyword: opt('acento'), size: 1, y: 0.255, font: 'Outfit', weight: 500 };
}

// Sin efectos automáticos (barridos, pops): aquí solo suena la campanilla del numerito.
project.audio = { ...project.audio, sfxAuto: false };
project.export = { ...project.export, quality: 'maxima' };
await writeFile(file, JSON.stringify(project, null, 2));
console.log(`Formato mentalidad aplicado a ${project.scenes.length} escenas (recorte ${recorte}). Consejos numerados: ${numerados}.`);
console.log(`Título: ${project.finish?.topTitle?.text ?? '(sin título fijo; pásalo con --titulo)'}`);
