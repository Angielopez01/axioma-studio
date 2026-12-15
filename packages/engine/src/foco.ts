import { mkdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { envValue } from './env.ts';
import { radarProfile, type RadarPost, type RadarResult } from './radar.ts';
import { analyzeReference, type ReferenceReport } from './reference.ts';
import { downloadReference, spoken } from './refsource.ts';

/**
 * Puente con Foco (la app de estrategia de contenido en Notion).
 *
 * Foco deja pedidos en la base «Foco · Pedidos a Axioma» y Axioma los hace aquí, en este computador:
 * - «Radar de perfil»: lee el perfil, calcula el puntaje viral y guarda las mejores como referencias.
 * - «Desmontar referencia»: baja el video, lo desmonta plano a plano, lo transcribe y lo borra.
 *
 * Solo lee redes: nunca publica ni interactúa. Las claves y los ids viven en el .env
 * (NOTION_TOKEN, FOCO_PEDIDOS, FOCO_REFERENCIAS), nunca en el código ni en Notion.
 */

const API = 'https://api.notion.com/v1';
const VERSION = '2025-09-03';
export const FOCO_TIPOS = ['Radar de perfil', 'Desmontar referencia'] as const;
/** Cuántas publicaciones del perfil se guardan como referencias (las de más puntaje). */
export const RADAR_GUARDA = 10;
const TICK_MS = 2 * 60_000;

export interface FocoConfig { token: string; pedidos: string; referencias: string }

export async function focoConfig(): Promise<FocoConfig | null> {
  const token = await envValue('NOTION_TOKEN');
  const pedidos = await envValue('FOCO_PEDIDOS');
  const referencias = await envValue('FOCO_REFERENCIAS');
  return token && pedidos && referencias ? { token, pedidos: cleanId(pedidos), referencias: cleanId(referencias) } : null;
}

const cleanId = (s: string) => s.replace(/^collection:\/\//, '').trim();

/* ---------- Notion ---------- */

type Json = Record<string, any>;

export async function notion(cfg: FocoConfig, method: string, url: string, body?: unknown, tries = 3): Promise<Json> {
  const r = await fetch(API + url, {
    method,
    headers: { Authorization: `Bearer ${cfg.token}`, 'Notion-Version': VERSION, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (r.status === 429 && tries > 1) {
    const wait = Math.min(Number(r.headers.get('retry-after') ?? 2), 30) * 1000;
    await new Promise((res) => setTimeout(res, process.env.VITEST ? 1 : wait));
    return notion(cfg, method, url, body, tries - 1);
  }
  const data = (await r.json().catch(() => ({}))) as Json;
  if (!r.ok) {
    const msg = String(data.message ?? r.statusText).replaceAll(cfg.token, '***');
    throw new Error(r.status === 401 ? 'Notion rechazó la clave (NOTION_TOKEN). Revísala en el .env.'
      : r.status === 404 ? 'Notion no encuentra la base o la página. Comparte la página «Foco · Estrategia de contenido» con la integración de Axioma.'
      : `Notion respondió ${r.status}: ${msg.slice(0, 300)}`);
  }
  return data;
}

/** Texto para una propiedad de texto: Notion acepta trozos de hasta 2.000 caracteres y 100 trozos. */
export function rt(text: string): Json[] {
  const out: Json[] = [];
  for (let i = 0; i < text.length && out.length < 100; i += 2000) out.push({ type: 'text', text: { content: text.slice(i, i + 2000) } });
  return out;
}

/** Lee el valor plano de una propiedad de Notion. */
export function plain(prop: Json | undefined): any {
  if (!prop) return undefined;
  switch (prop.type) {
    case 'title': case 'rich_text': return (prop[prop.type] as Json[]).map((t) => t.plain_text ?? t.text?.content ?? '').join('');
    case 'url': return prop.url ?? undefined;
    case 'number': return prop.number ?? undefined;
    case 'select': return prop.select?.name;
    case 'relation': return (prop.relation as Json[]).map((x) => x.id);
    case 'date': return prop.date?.start;
    default: return undefined;
  }
}

const RED: Record<string, string> = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' };
const n1 = (x: number) => x.toLocaleString('es-CO', { maximumFractionDigits: 1 });
const n0 = (x?: number) => (x == null ? '—' : Math.round(x).toLocaleString('es-CO'));
const sec = (x: number) => `${n1(x)} s`;

/* ---------- radar ---------- */

/** Las publicaciones que se guardan: las de más puntaje (o más vistas si no hay base), sin fijadas. */
export function pickRadar(r: RadarResult, max = RADAR_GUARDA): RadarPost[] {
  const key = (p: RadarPost) => (r.base ? p.puntaje ?? -1 : p.vistas ?? -1);
  return r.posts.filter((p) => !p.fijado && p.url).sort((a, b) => key(b) - key(a)).slice(0, max);
}

export function radarRefProps(r: RadarResult, p: RadarPost, marca?: string): Json {
  const nombre = `@${r.perfil} · ${p.fecha ?? 'sin fecha'}${p.puntaje ? ` · ${n1(p.puntaje)}×` : ''}${p.titulo ? ` · ${p.titulo.slice(0, 60)}` : ''}`;
  const props: Json = {
    Nombre: { title: rt(nombre.slice(0, 200)) },
    Enlace: { url: p.url },
    Origen: { select: { name: 'Radar' } },
    Estado: { select: { name: 'Nueva' } },
    Perfil: { url: r.url },
    Notas: { rich_text: rt(p.titulo ? `Texto de la publicación: ${p.titulo.slice(0, 400)}` : '') },
  };
  if (RED[r.plataforma]) props.Red = { select: { name: RED[r.plataforma] } };
  if (marca) props.Marca = { relation: [{ id: marca }] };
  if (p.vistas != null) props.Vistas = { number: p.vistas };
  if (p.puntaje != null) props['Puntaje viral'] = { number: Math.round(p.puntaje * 100) / 100 };
  if (r.base != null) props['Mediana del creador'] = { number: Math.round(r.base) };
  if (p.fecha) props['Fecha del video'] = { date: { start: p.fecha } };
  return props;
}

async function existingLinks(cfg: FocoConfig, perfil: string): Promise<Set<string>> {
  const out = new Set<string>();
  let cursor: string | undefined;
  do {
    const q = await notion(cfg, 'POST', `/data_sources/${cfg.referencias}/query`, { filter: { property: 'Perfil', url: { equals: perfil } }, page_size: 100, start_cursor: cursor });
    for (const pg of q.results ?? []) { const u = plain(pg.properties?.Enlace); if (u) out.add(u); }
    cursor = q.has_more ? q.next_cursor : undefined;
  } while (cursor);
  return out;
}

async function doRadar(cfg: FocoConfig, pedido: Json): Promise<string> {
  const url = plain(pedido.properties?.Perfil);
  if (!url) throw new Error('El pedido no tiene el enlace del perfil.');
  const marca = (plain(pedido.properties?.Marca) as string[] | undefined)?.[0];
  const r = await radarProfile(url, { orden: 'puntaje', max: 40 });
  const ya = await existingLinks(cfg, r.url);
  const nuevas = pickRadar(r).filter((p) => !ya.has(p.url));
  for (const p of nuevas) await notion(cfg, 'POST', '/pages', { parent: { type: 'data_source_id', data_source_id: cfg.referencias }, properties: radarRefProps(r, p, marca) });
  const top = pickRadar(r, 1)[0];
  return [
    `Leí ${r.leidos} publicaciones de @${r.perfil} (${RED[r.plataforma] ?? r.plataforma}).`,
    r.base ? `Lo normal del creador (mediana): ${n0(r.base)} vistas.` : 'No se pudo calcular lo normal del creador: se ordenó por vistas.',
    top ? `La mejor: ${top.puntaje ? `${n1(top.puntaje)}× lo normal` : `${n0(top.vistas)} vistas`} (${top.url}).` : 'No encontré videos.',
    `Guardé ${nuevas.length} referencia${nuevas.length === 1 ? '' : 's'} nueva${nuevas.length === 1 ? '' : 's'}${ya.size ? ` (las demás ya estaban)` : ''}.`,
    r.aviso ?? '',
  ].filter(Boolean).join(' ');
}

/* ---------- desmontaje ---------- */

/** El desmontaje plano a plano, en texto para Notion y para la IA de Foco. */
export function desmontajeText(rep: ReferenceReport): string {
  const lines: string[] = [];
  lines.push(`Duración ${sec(rep.duration)} · ${rep.cuts.length} cortes · plano medio ${sec(rep.avgShot)} (${rep.suggested.ritmo})${rep.bpm ? ` · música ~${rep.bpm} BPM` : ''}`);
  const bounds = [0, ...rep.cuts.filter((c) => c > 0 && c < rep.duration), rep.duration];
  const shots = bounds.slice(1).map((end, i) => [bounds[i], end] as const);
  lines.push('', 'Planos:');
  shots.slice(0, 60).forEach(([a, b], i) => lines.push(`${i + 1}. ${n1(a)}–${n1(b)} s (${n1(b - a)} s)`));
  if (shots.length > 60) lines.push(`… y ${shots.length - 60} planos más.`);
  const u = rep.understanding;
  if (u) {
    lines.push('', `Tema: ${u.tema}`, `Formato: ${u.formato}`, `Gancho: ${u.gancho}`);
    if (u.estructura?.length) { lines.push('Estructura:'); u.estructura.forEach((e) => lines.push(`- ${n1(e.segundo)} s · ${e.parte}: ${e.que}`)); }
    if (u.porQueFunciona?.length) { lines.push('Por qué funciona:'); u.porQueFunciona.forEach((x) => lines.push(`- ${x}`)); }
  }
  if (rep.visual) lines.push('', `Lo que se ve: ${rep.visual}`);
  lines.push('', rep.captions
    ? `Subtítulos: al ${Math.round(rep.captions.y * 100)} % de alto, ~${rep.captions.wordsPerLine} palabras por línea, ${n1(rep.captions.rate)} cambios por segundo${rep.captions.highlight ? `, resaltado ${rep.captions.highlight}` : ''}.`
    : 'Subtítulos: no se detectaron en la imagen.');
  lines.push(`Imagen: ${rep.look}${rep.flashes ? ', destellos en los cortes' : ''} · paleta ${rep.palette.slice(0, 4).join(' ')}`);
  const s = rep.source;
  if (s) lines.push(`Cifras al desmontar: ${n0(s.views)} vistas · ${n0(s.likes)} likes · ${n0(s.comments)} comentarios${s.date ? ` · publicado ${s.date}` : ''}`);
  return lines.join('\n');
}

async function doDesmontar(cfg: FocoConfig, pedido: Json): Promise<string> {
  const refId = (plain(pedido.properties?.Referencia) as string[] | undefined)?.[0];
  if (!refId) throw new Error('El pedido no tiene la referencia.');
  const ref = await notion(cfg, 'GET', `/pages/${refId}`);
  const url = plain(ref.properties?.Enlace);
  if (!url) throw new Error('La referencia no tiene el enlace del video.');
  const marcaId = (plain(ref.properties?.Marca) as string[] | undefined)?.[0];
  let marca = 'foco';
  if (marcaId) { try { marca = plain((await notion(cfg, 'GET', `/pages/${marcaId}`)).properties?.Nombre) || marca; } catch { /* sin nombre: carpeta «foco» */ } }
  // El video de otra cuenta se baja solo para desmontarlo y se borra al terminar.
  const tmp = path.join(os.tmpdir(), `axioma-foco-${Date.now()}`);
  await mkdir(tmp, { recursive: true });
  try {
    const { file, source } = await downloadReference(url, tmp);
    const { report } = await analyzeReference(file, { client: marca, name: plain(ref.properties?.Nombre)?.slice(0, 60) || source.author, source });
    const texto = report.transcript ?? (await spoken(file, tmp).catch(() => undefined)) ?? '';
    const props: Json = { Desmontaje: { rich_text: rt(desmontajeText(report)) }, Transcripción: { rich_text: rt(texto || 'No se detectó voz en el video.') } };
    if (plain(ref.properties?.Vistas) == null && source.views != null) props.Vistas = { number: source.views };
    await notion(cfg, 'PATCH', `/pages/${refId}`, { properties: props });
    return `Desmontado: ${report.cuts.length + 1} planos en ${sec(report.duration)}${texto ? ', con transcripción' : ', sin voz'}.`;
  } finally {
    await rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

/* ---------- la fila de pedidos ---------- */

async function setPedido(cfg: FocoConfig, id: string, estado: string, resultado?: string) {
  const properties: Json = { Estado: { select: { name: estado } } };
  if (resultado !== undefined) properties.Resultado = { rich_text: rt(resultado.slice(0, 1900)) };
  await notion(cfg, 'PATCH', `/pages/${id}`, { properties });
}

export async function pendingPedidos(cfg: FocoConfig): Promise<Json[]> {
  const q = await notion(cfg, 'POST', `/data_sources/${cfg.pedidos}/query`, {
    filter: { and: [{ property: 'Estado', select: { equals: 'Pendiente' } }, { or: FOCO_TIPOS.map((t) => ({ property: 'Tipo', select: { equals: t } })) }] },
    sorts: [{ timestamp: 'created_time', direction: 'ascending' }],
    page_size: 10,
  });
  return q.results ?? [];
}

export interface FocoRun { hechos: number; errores: number; log: string[] }

/** Hace los pedidos pendientes, de a uno. Un pedido que falla queda en «Error» con el motivo. */
export async function runFoco(cfg?: FocoConfig | null): Promise<FocoRun> {
  cfg ??= await focoConfig();
  const out: FocoRun = { hechos: 0, errores: 0, log: [] };
  if (!cfg) { out.log.push('Falta configurar NOTION_TOKEN, FOCO_PEDIDOS y FOCO_REFERENCIAS en el .env.'); return out; }
  for (const p of await pendingPedidos(cfg)) {
    const tipo = plain(p.properties?.Tipo);
    await setPedido(cfg, p.id, 'En curso');
    try {
      const res = tipo === 'Radar de perfil' ? await doRadar(cfg, p) : await doDesmontar(cfg, p);
      await setPedido(cfg, p.id, 'Hecho', res);
      out.hechos++; out.log.push(`${tipo}: ${res}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await setPedido(cfg, p.id, 'Error', msg).catch(() => {});
      out.errores++; out.log.push(`${tipo}: error · ${msg}`);
    }
  }
  return out;
}

// Una vuelta a la vez.
let running: Promise<unknown> | null = null;

/** Revisa los pedidos de Foco cada 2 minutos mientras Axioma esté abierto (solo si está configurado). */
export async function startFocoWorker(log: (s: string) => void = console.log) {
  if (!(await focoConfig())) return false;
  const tick = () => {
    if (running) return;
    running = runFoco().then((r) => r.log.forEach((l) => log(`[Foco] ${l}`)), (e) => log(`[Foco] ${e instanceof Error ? e.message : e}`)).finally(() => { running = null; });
  };
  setTimeout(tick, 15_000).unref?.();
  setInterval(tick, TICK_MS).unref?.();
  return true;
}
