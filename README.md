# Adopta un árbol con Digitalizados

Landing y formulario de solicitudes para Monterrey. El sitio envía la información y las fotografías a Google Sheets y Google Drive mediante Google Apps Script.

Sitio en producción: <https://arbol.digitalizados.co> (Next.js 16 en Vercel).

## Configurar Google Sheets y Drive

1. Crea una hoja de cálculo nueva en Google Sheets.
2. Copia el ID de la hoja desde su URL: es el texto entre `/d/` y `/edit`.
3. Crea en Google Drive una carpeta para las fotografías.
4. Copia el ID de la carpeta desde su URL: es el texto que aparece después de `/folders/`.

No hace falta escribir los encabezados a mano: la función `configurarHoja()` del Apps Script crea la pestaña `Solicitudes` y sus 24 columnas.

## Configurar Apps Script

1. Abre [script.google.com](https://script.google.com) y crea un proyecto.
2. Abre `apps-script/Codigo.gs`, copia todo su contenido y reemplaza el contenido del archivo `Código.gs` del proyecto.
3. En la parte superior del script reemplaza:
   - `SHEET_ID` por el ID de la hoja.
   - `NOMBRE_HOJA` por `Solicitudes` si conservaste ese nombre.
   - `DRIVE_FOLDER_ID` por el ID de la carpeta.
   - `CORREO_EQUIPO` por el correo que recibirá notificaciones.
   - `ENVIAR_CORREOS` por `true` si quieres activar confirmaciones y notificaciones.
4. Guarda el proyecto.
5. Selecciona la función `configurarHoja` y pulsa **Ejecutar**. Autoriza los permisos de Sheets y Drive. Esto prepara la pestaña con sus encabezados.
6. Selecciona **Implementar → Nueva implementación**.
7. Elige **Aplicación web**.
8. En **Ejecutar como**, elige **Yo**.
9. En **Quién tiene acceso**, elige **Cualquier usuario**.
10. Pulsa **Implementar** y copia la URL de la aplicación web que termina en `/exec`.
11. Abre esa URL en el navegador: debe responder `{"ok":true,...}`.

> Cada vez que cambies el código, usa **Implementar → Gestionar implementaciones → Editar → Versión: nueva** para que la misma URL sirva la versión actualizada.

## Conectar el sitio

1. Copia `.env.example` como `.env.local`.
2. Coloca la URL en:

   `NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/TU_ID/exec`

3. Reinicia el sitio si ya estaba abierto.
4. Envía una solicitud de prueba con al menos una fotografía y confirma que:
   - se creó una fila en la hoja;
   - se creó una subcarpeta `Folio - Nombre`;
   - los enlaces de fotografías abren correctamente;
   - el folio devuelto aparece en `/gracias`.

## Desarrollo

Requiere Node.js 20.9 o superior.

- `npm install`: instala dependencias.
- `npm run dev`: abre el sitio local en <http://localhost:3000>.
- `npm run build`: valida la versión de producción.
- `npm run lint`: revisa el código.

## Despliegue en Vercel

La variable `NEXT_PUBLIC_APPS_SCRIPT_URL` se inyecta en el bundle del navegador durante el build, así que debe existir en Vercel **antes** de compilar y cualquier cambio exige un nuevo despliegue.

1. `vercel link` para asociar la carpeta al proyecto.
2. Carga la variable en los tres entornos:

   ```bash
   vercel env add NEXT_PUBLIC_APPS_SCRIPT_URL production
   ```

3. `vercel --prod` para publicar.
4. El dominio `arbol.digitalizados.co` se administra desde **Settings → Domains** del proyecto.

## Antes de publicar

Busca `TODO(Digitalizados)` en el proyecto. Esos comentarios marcan textos, políticas, plazos, enlaces y contenido legal que requieren confirmación del equipo.
