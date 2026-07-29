# Adopta un árbol con Digitalizados

Landing y formulario de solicitudes para Monterrey. El sitio envía la información y las fotografías a Google Sheets y Google Drive mediante Google Apps Script.

## Configurar Google Sheets y Drive

1. Crea una hoja de cálculo nueva en Google Sheets.
2. Renombra la primera pestaña como `Solicitudes`.
3. En la fila 1 pega, en este orden, los encabezados:

   `Folio`, `Fecha y hora`, `Nombre completo`, `WhatsApp`, `Correo electrónico`, `Dirección y colonia`, `Situación de la vivienda`, `Detalle "otra situación"`, `Tiene espacio de tierra`, `Largo (m)`, `Ancho (m)`, `Área estimada (m²)`, `Instalaciones cercanas`, `Detalle de instalaciones`, `Distancia a bardas y construcciones`, `Enlaces a fotografías`, `Carpeta de Drive`, `Acceso a agua y compromiso de riego`, `Motivación`, `Acepta visita de validación`, `Autorización de imagen`, `Acepta aviso de privacidad`, `Estatus`, `Notas internas`.
4. Copia el ID de la hoja desde su URL: es el texto entre `/d/` y `/edit`.
5. Crea en Google Drive una carpeta para las fotografías.
6. Copia el ID de la carpeta desde su URL: es el texto que aparece después de `/folders/`.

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
5. Selecciona **Implementar → Nueva implementación**.
6. Elige **Aplicación web**.
7. En **Ejecutar como**, elige **Yo**.
8. En **Quién tiene acceso**, elige **Cualquier usuario**.
9. Pulsa **Implementar** y autoriza los permisos solicitados.
10. Copia la URL de la aplicación web que termina en `/exec`.

## Conectar el sitio

1. Copia `.env.example` como `.env.local`.
2. Coloca la URL en:

   `NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/TU_ID/exec`

3. Reinicia el sitio si ya estaba abierto.
4. Envía una solicitud de prueba con tres fotografías y confirma que:
   - se creó una fila en la hoja;
   - se creó una subcarpeta `Folio - Nombre`;
   - los enlaces de fotografías abren correctamente;
   - el folio devuelto aparece en `/gracias`.

## Desarrollo

- `npm run dev`: abre el sitio local.
- `npm run build`: valida la versión de producción.

## Antes de publicar

Busca `TODO(Digitalizados)` en el proyecto. Esos comentarios marcan textos, políticas, plazos, enlaces y contenido legal que requieren confirmación del equipo.
