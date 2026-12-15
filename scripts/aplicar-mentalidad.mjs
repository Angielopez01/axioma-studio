#!/usr/bin/env node
/**
 * Formato «mentalidad» (pensamientos, reflexiones, consejos): el video horizontal entero y quieto
 * entre dos barras negras, un título fijo arriba en 1 o 2 líneas con letra fina, y los subtítulos
 * pequeños, en frases de 1 a 3 líneas, en el lado libre junto a la cara (como el reel de referencia).
 *
 * Uso:  node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> [--titulo "Texto"] [--acento palabra]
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
  console.error('Uso: node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> [--titulo "Texto"] [--acento palabra]');
  process.exit(1);
}

const file = path.join(dir, 'project.json');
const project = JSON.parse(await readFile(file, 'utf8'));
const backup = path.join(dir, 'project.antes-mentalidad.json');
if (!existsSync(backup)) await copyFile(file, backup);
const faces = await readFile(path.join(dir, 'faces.json'), 'utf8').then(JSON.parse).catch(() => []);

// --- Zonas libres (fracciones del ancho del cuadro) ---
const SAFE_LEFT = 0.06;
const SAFE_RIGHT = 0.87; // Reels tapa los botones de la derecha
const FACE_HALF = 0.14; // medio ancho de la cara con el pelo
const MAX_W = 0.38;
const MIN_W = 0.22;
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : undefined; };

let left = 0, right = 0, centered = 0;
for (const scene of project.scenes) {
  scene.videoFit = 'barras';
  scene.onScreenText = ''; // el título es uno solo y fijo arriba
  scene.camera = 'ninguno';
  scene.zoom = false;
  scene.punchZoom = false;
  scene.videoScale = 1;
  delete scene.captionX; delete scene.captionW;
  const xs = faces.filter((f) => (scene.ranges ?? []).some((r) => f.t >= r.start && f.t <= r.end)).map((f) => f.x);
  const fx = median(xs);
  if (fx === undefined) { centered++; continue; }
  const zl = { from: SAFE_LEFT, to: fx - FACE_HALF };
  const zr = { from: fx + FACE_HALF, to: SAFE_RIGHT };
  const wl = zl.to - zl.from, wr = zr.to - zr.from;
  const z = wr >= wl ? zr : zl;
  const w = Math.min(MAX_W, Math.max(wl, wr) - 0.02);
  if (w < MIN_W) { centered++; continue; }
  scene.captionW = Number(w.toFixed(3));
  scene.captionX = Number(((z.from + z.to) / 2).toFixed(3));
  if (z === zr) right++; else left++;
}

// --- Subtítulos pequeños, en frase, blancos, con sombra suave ---
project.captions = {
  ...project.captions,
  mode: 'phrase',
  wordsPerLine: 6,
  fontFamily: 'Outfit',
  fontWeight: 600,
  fontSize: 36,
  color: '#FFFFFF',
  uppercase: false,
  y: 0.44, // un poco por encima del centro de la imagen (la imagen va de 0,34 a 0,66)
  x: 0.5,
  width: 0.7, // solo se usa en las escenas donde no se pudo medir la cara
  stroke: false,
  strokeScale: 0,
  emphasis: false,
  design: 'clasico',
  lineAnim: 'ninguna',
  emojis: false,
  plate: false,
};

// --- Título fijo arriba (solo si se pide; si ya hay uno, se deja como está) ---
const titulo = opt('titulo');
if (titulo) {
  project.finish = { ...project.finish, topTitle: { text: titulo, keyword: opt('acento'), size: 1, y: 0.255, font: 'Outfit', weight: 500 } };
}

project.export = { ...project.export, quality: 'maxima' };
await writeFile(file, JSON.stringify(project, null, 2));
console.log(`Formato mentalidad aplicado a ${project.scenes.length} escenas: subtítulos a la izquierda en ${left}, a la derecha en ${right}, centrados en ${centered}.`);
console.log(`Título: ${project.finish?.topTitle?.text ?? '(sin título fijo; pásalo con --titulo)'}`);
