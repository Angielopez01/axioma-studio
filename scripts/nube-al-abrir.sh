#!/usr/bin/env bash
# Al abrir una sesión de Claude Code en la web (SessionStart): revisa que Axioma esté instalado en
# la máquina y le recuerda a Claude cómo se trabaja en la nube. Lo normal es que el «setup script»
# del entorno ya lo haya instalado (ver docs/NUBE-PASO-A-PASO.md); si no, lo instala aquí.
# En un computador propio no hace nada.
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/..}" || exit 0

listo() {
  [ -f node_modules/.axioma-lock ] && cmp -s package-lock.json node_modules/.axioma-lock \
    && [ -f packages/studio/dist/index.html ] && [ -f packages/mcp/dist/server.mjs ] \
    && ls .whisper/*/build/bin/whisper-cli >/dev/null 2>&1
}

if listo; then
  echo "Axioma Studio está instalado en esta máquina en la nube; sus herramientas son las del servidor «axioma-nube»."
else
  echo "Axioma Studio no estaba instalado al abrir la sesión: lo instalé ahora (registro en workspace/instalacion-nube.log)." >&2
  mkdir -p workspace
  if bash scripts/setup-nube.sh > workspace/instalacion-nube.log 2>&1; then
    echo "Axioma Studio se instaló al abrir esta sesión, después de que Claude arrancara: las herramientas «axioma-nube» pueden no estar conectadas. Si no aparecen, pide a la persona abrir una sesión nueva y recuérdale poner «bash scripts/setup-nube.sh» como setup script del entorno (docs/NUBE-PASO-A-PASO.md)."
  else
    echo "La instalación de Axioma Studio falló (ver workspace/instalacion-nube.log). Revisa el registro y díselo a la persona con palabras simples."
  fi
fi
cat <<'TXT'
Cómo se trabaja en la nube:
- Los videos entran con traer_de_enlace (enlace público de Google Drive —un archivo— o Dropbox —archivo o carpeta—). Aquí no se pueden arrastrar archivos.
- El MP4 terminado se entrega como archivo adjunto en el chat. La máquina es temporal: lo que no se entregue se pierde al cerrar la sesión.
- No hay IA local (Ollama), avatares ni voces IA locales; los guiones y textos los escribes tú.
TXT
