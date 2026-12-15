#!/usr/bin/env bash
# Servidor MCP de Axioma para sesiones de Claude Code en la web (lo lanza .mcp.json).
# En un computador propio no hace nada: ahí las herramientas vienen del plugin (npm run se -- instalar-claude).
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "$(dirname "$0")/.."
SE_FFMPEG="$(command -v ffmpeg)"; SE_FFPROBE="$(command -v ffprobe)"
export SE_FFMPEG SE_FFPROBE
exec node packages/mcp/bin/server.mjs
