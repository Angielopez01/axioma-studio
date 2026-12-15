# Axioma en la nube, paso a paso

Para trabajar con Axioma **sin que procese nada en tu computador**: Claude Code en la web abre una
máquina Linux en la nube (4 núcleos, 16 GB de RAM, 30 GB de disco), instala Axioma ahí, edita y te
entrega el MP4 en el chat. Tu computador solo muestra la conversación.

## Qué hace el repositorio solo

| Archivo | Para qué |
|---|---|
| `.mcp.json` → `scripts/mcp-nube.sh` | Conecta las herramientas de Axioma (servidor «axioma-nube») en la sesión en la nube. En un computador propio no hace nada. |
| `.claude/skills` → `plugin/skills` | Las habilidades de Axioma (crear-video, editar-reel, guion, brief…) viajan con el repositorio. |
| `.claude/settings.json` → `scripts/nube-al-abrir.sh` | Al abrir la sesión revisa que Axioma esté instalado (si no, lo instala) y le recuerda a Claude cómo se trabaja en la nube. |
| `scripts/setup-nube.sh` | Instala todo en la máquina (~3 min la primera vez; luego queda en caché unos 2 días). |

## Lo que haces una sola vez (en claude.ai)

1. **GitHub:** usa la copia `Angielopez01/axioma-studio` (fork del original de Sergio), con tu cuenta
   de GitHub conectada en [claude.ai/code](https://claude.ai/code). Para traer las mejoras que Sergio
   publique: `gh repo sync Angielopez01/axioma-studio` (o el botón «Sync fork» en GitHub).
2. **Crear el entorno:** en claude.ai/code, elige el repositorio y abre la configuración del entorno.
   - **Setup script** (pégalo tal cual):
     ```bash
     repo=$(find / -maxdepth 5 -type f -path '*/scripts/setup-nube.sh' 2>/dev/null | head -1)
     if [ -n "$repo" ]; then bash "$repo"; else echo "Axioma se instalará al abrir la sesión"; fi
     ```
   - **Acceso a la red:** «Limitado» con gestores de paquetes, y en **Dominios permitidos** agrega
     (uno por línea):
     ```
     drive.google.com
     drive.usercontent.google.com
     *.googleusercontent.com
     www.dropbox.com
     *.dropbox.com
     *.dropboxusercontent.com
     ```
     Si también vas a traer referencias de Instagram/TikTok/YouTube con enlace, agrega
     `*.instagram.com`, `*.cdninstagram.com`, `*.tiktok.com`, `*.tiktokcdn.com`, `*.youtube.com`,
     `*.googlevideo.com`, o elige «Completo».
   - **Tiempo de los comandos** (variables de entorno), para que exportar no se corte:
     ```
     BASH_DEFAULT_TIMEOUT_MS=600000
     BASH_MAX_TIMEOUT_MS=1800000
     ```

## Cómo se trabaja cada vez

1. Sube tus videos en crudo a **Google Drive** (compartir → «Cualquier persona con el enlace»; un
   enlace por video) o a **Dropbox** (sirve una carpeta entera).
2. Abre una sesión nueva en claude.ai/code con el repositorio y escribe, por ejemplo:
   «hazme un reel con este video: ‹enlace›».
3. Claude trae el material (`traer_de_enlace`), edita y **te envía el MP4 como archivo adjunto en el
   chat**. Descárgalo ahí: la máquina es temporal y lo que no bajes se pierde.

## Qué no hay en la nube

IA local (Ollama), avatares, voces IA locales y el generador de imágenes del Mac. Los guiones y
textos los escribe Claude; la voz en off usa la voz del sistema (más robótica) o ElevenLabs si pones
su clave como variable del entorno.

## Por verificar en la primera sesión real

- Si el setup script encuentra el repositorio (depende de si la nube lo clona antes o después del
  script). Si no lo encuentra, el aviso de inicio lo instala, pero las herramientas pueden no
  aparecer en esa primera sesión: abre una sesión nueva y ya estarán.
- Una bajada real desde Drive y Dropbox con un video tuyo.

Probado en un Mac simulando la nube (`CLAUDE_CODE_REMOTE=true`): el servidor arranca con 138
herramientas y el aviso de inicio responde; en el computador propio ninguno de los dos hace nada.
