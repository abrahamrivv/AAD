/**
 * ADOPTA UN ÁRBOL — GOOGLE APPS SCRIPT
 *
 * DESPLIEGUE:
 * 1. Configura SHEET_ID, NOMBRE_HOJA, DRIVE_FOLDER_ID y CORREO_EQUIPO.
 * 2. En Apps Script: Implementar > Nueva implementación > Aplicación web.
 * 3. Ejecutar como: yo. Quién tiene acceso: cualquier usuario.
 * 4. Autoriza Sheets, Drive y Mail (solo si ENVIAR_CORREOS es true).
 * 5. Copia la URL terminada en /exec a NEXT_PUBLIC_APPS_SCRIPT_URL.
 */
const SHEET_ID = "REEMPLAZAR_CON_ID_DE_HOJA";
const NOMBRE_HOJA = "Solicitudes";
const DRIVE_FOLDER_ID = "REEMPLAZAR_CON_ID_DE_CARPETA";
const CORREO_EQUIPO = "REEMPLAZAR@digitalizados.co";
const ENVIAR_CORREOS = false;

const ENCABEZADOS = [
  "Folio", "Fecha y hora", "Nombre completo", "WhatsApp", "Correo electrónico",
  "Dirección y colonia", "Situación de la vivienda", "Detalle \"otra situación\"",
  "Tiene espacio de tierra", "Largo (m)", "Ancho (m)", "Área estimada (m²)",
  "Instalaciones cercanas", "Detalle de instalaciones",
  "Distancia a bardas y construcciones", "Enlaces a fotografías", "Carpeta de Drive",
  "Acceso a agua y compromiso de riego", "Motivación", "Acepta visita de validación",
  "Autorización de imagen", "Acepta aviso de privacidad", "Estatus", "Notas internas"
];

/**
 * Ejecuta esta función UNA VEZ desde el editor de Apps Script.
 * Crea la pestaña, escribe los encabezados y verifica el acceso a Drive.
 */
function configurarHoja() {
  const libro = SpreadsheetApp.openById(SHEET_ID);
  let hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    const primera = libro.getSheets()[0];
    if (libro.getSheets().length === 1 && primera.getLastRow() === 0) {
      primera.setName(NOMBRE_HOJA);
      hoja = primera;
    } else {
      hoja = libro.insertSheet(NOMBRE_HOJA);
    }
  }
  hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]).setFontWeight("bold");
  hoja.setFrozenRows(1);
  hoja.autoResizeColumns(1, ENCABEZADOS.length);
  const carpeta = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  Logger.log("Hoja lista: " + hoja.getName() + " | Carpeta: " + carpeta.getName());
  return "OK";
}

/** Permite comprobar en el navegador que la implementación responde. */
function doGet() {
  return respuesta_({ ok: true, servicio: "Adopta un árbol", metodo: "Usa POST para enviar solicitudes." });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const d = JSON.parse(e.postData.contents);
    validar_(d);
    const hoja = SpreadsheetApp.openById(SHEET_ID).getSheetByName(NOMBRE_HOJA);
    if (!hoja) throw new Error("No existe la hoja configurada.");
    const folio = siguienteFolio_(hoja);
    const carpeta = DriveApp.getFolderById(DRIVE_FOLDER_ID).createFolder(
      folio + " - " + limpiarNombre_(d.nombre)
    );
    carpeta.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const enlaces = (d.fotos || []).map(function(f, i) {
      const blob = Utilities.newBlob(
        Utilities.base64Decode(f.data),
        f.type || "image/jpeg",
        String(i + 1).padStart(2, "0") + " - " + limpiarNombre_(f.name || "foto.jpg")
      );
      const archivo = carpeta.createFile(blob);
      archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return archivo.getUrl();
    });
    hoja.appendRow([
      folio, new Date(), d.nombre, d.whatsapp, d.correo, d.direccion,
      d.vivienda, d.otraVivienda || "", d.tierra, Number(d.largo), Number(d.ancho),
      Number(d.largo) * Number(d.ancho), d.instalaciones, d.detalleInstalaciones || "",
      d.distancias, enlaces.join("\n"), carpeta.getUrl(), d.agua, d.motivacion,
      d.visita, d.imagen, d.privacidad === true, "", ""
    ]);
    if (ENVIAR_CORREOS) enviarCorreos_(d, folio, carpeta.getUrl());
    return respuesta_({ ok: true, folio: folio });
  } catch (err) {
    console.error(err);
    return respuesta_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function siguienteFolio_(hoja) {
  const year = new Date().getFullYear();
  const prefix = "ADA-" + year + "-";
  const last = hoja.getLastRow();
  let max = 0;
  if (last > 1) {
    hoja.getRange(2, 1, last - 1, 1).getDisplayValues().forEach(function(row) {
      if (row[0].indexOf(prefix) === 0) max = Math.max(max, Number(row[0].slice(prefix.length)) || 0);
    });
  }
  return prefix + String(max + 1).padStart(3, "0");
}

function validar_(d) {
  const obligatorios = ["nombre","whatsapp","correo","direccion","vivienda","tierra","largo","ancho","instalaciones","distancias","agua","motivacion","visita","imagen"];
  obligatorios.forEach(function(k) { if (!d[k]) throw new Error("Falta el campo: " + k); });
  if (!/^\d{10}$/.test(String(d.whatsapp))) throw new Error("WhatsApp inválido.");
  if (!d.fotos || d.fotos.length < 3 || d.fotos.length > 6) throw new Error("Se requieren entre 3 y 6 fotografías.");
  if (d.privacidad !== true) throw new Error("No se aceptó el aviso de privacidad.");
}

function limpiarNombre_(s) {
  return String(s).replace(/[\\/:*?"<>|#%{}]/g, "-").slice(0, 100);
}

function enviarCorreos_(d, folio, carpetaUrl) {
  MailApp.sendEmail({
    to: d.correo,
    subject: "Recibimos tu solicitud " + folio,
    htmlBody: "<p>Hola " + escapar_(d.nombre) + ".</p><p>Recibimos tu solicitud para adoptar un árbol.</p><p>Folio: <strong>" + folio + "</strong></p><p>El equipo revisará tu espacio y te contactará.</p>"
  });
  MailApp.sendEmail({
    to: CORREO_EQUIPO,
    subject: "Nueva solicitud de adopción " + folio,
    htmlBody: "<p>Nueva solicitud de " + escapar_(d.nombre) + ".</p><p><a href='" + carpetaUrl + "'>Ver fotografías</a></p>"
  });
}

function escapar_(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
