import { afterEach, describe, expect, it, vi } from 'vitest';
import { desmontajeText, pickRadar, plain, radarRefProps, rt, runFoco, type FocoConfig } from '../src/foco.ts';
import type { RadarResult } from '../src/radar.ts';
import type { ReferenceReport } from '../src/reference.ts';

const radar: RadarResult = {
  perfil: 'cuenta', plataforma: 'tiktok', url: 'https://www.tiktok.com/@cuenta', leidos: 5, base: 1000, orden: 'puntaje', creado: '2026-12-07',
  posts: [
    { url: 'https://t/1', vistas: 900, puntaje: 0.9, fecha: '2026-11-01' },
    { url: 'https://t/2', vistas: 5000, puntaje: 5, fecha: '2026-11-02', titulo: 'El error' },
    { url: 'https://t/3', vistas: 90000, puntaje: 90, fijado: true },
    { url: 'https://t/4', vistas: 2500, puntaje: 2.5 },
  ],
};

describe('Foco · radar', () => {
  it('guarda las de más puntaje y deja fuera las fijadas', () => {
    expect(pickRadar(radar, 2).map((p) => p.url)).toEqual(['https://t/2', 'https://t/4']);
  });
  it('sin base ordena por vistas', () => {
    expect(pickRadar({ ...radar, base: undefined }, 1)[0].url).toBe('https://t/2');
  });
  it('arma las propiedades de la referencia', () => {
    const p = radarRefProps(radar, radar.posts[1], 'marca-id');
    expect(p.Red).toEqual({ select: { name: 'TikTok' } });
    expect(p['Puntaje viral']).toEqual({ number: 5 });
    expect(p['Mediana del creador']).toEqual({ number: 1000 });
    expect(p.Marca).toEqual({ relation: [{ id: 'marca-id' }] });
    expect(plain({ type: 'title', ...p.Nombre })).toBe('@cuenta · 2026-11-02 · 5× · El error');
  });
  it('parte el texto largo en trozos de 2.000', () => {
    expect(rt('a'.repeat(4500)).map((t) => t.text.content.length)).toEqual([2000, 2000, 500]);
  });
});

describe('Foco · desmontaje', () => {
  it('lista los planos con sus tiempos', () => {
    const rep = { duration: 6, cuts: [2, 4.5], avgShot: 2, bpm: null, palette: ['#000'], captions: null, look: 'normal', flashes: false, suggested: { ritmo: 'con-ritmo' } } as unknown as ReferenceReport;
    const t = desmontajeText(rep);
    expect(t).toContain('1. 0–2 s (2 s)');
    expect(t).toContain('3. 4,5–6 s (1,5 s)');
  });
});

describe('Foco · pedidos', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('un pedido que falla queda en Error con el motivo, sin tocar otros', async () => {
    const calls: { url: string; body: any }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
      const body = init.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ url, body });
      if (url.endsWith('/query')) return new Response(JSON.stringify({ results: [{ id: 'p1', properties: { Tipo: { type: 'select', select: { name: 'Radar de perfil' } }, Perfil: { type: 'url', url: null } } }] }));
      return new Response('{}');
    }));
    const cfg: FocoConfig = { token: 't', pedidos: 'ds-p', referencias: 'ds-r' };
    const r = await runFoco(cfg);
    expect(r.errores).toBe(1);
    const last = calls.at(-1)!;
    expect(last.url).toContain('/pages/p1');
    expect(last.body.properties.Estado.select.name).toBe('Error');
    expect(plain({ type: 'rich_text', ...last.body.properties.Resultado })).toContain('enlace del perfil');
  });
});
